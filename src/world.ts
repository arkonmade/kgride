import * as T from "three";
type Point = [number, number];
type Building = [Point[], number, number];
export interface MapData {
  grid: number[];
  roads: [number, number, number, number, number, string][];
  spawn: [number, number, number];
  trees: Point[];
  places: [number, number, string][];
}
const material = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
class Batch {
  vertices: number[] = [];
  colors: number[] = [];
  tri(color: number, ...points: number[][]) {
    const c = new T.Color(color);
    for (const p of points) {
      this.vertices.push(...p);
      this.colors.push(c.r, c.g, c.b);
    }
  }
  quad(c: number, a: number[], b: number[], d: number[], e: number[]) {
    this.tri(c, a, b, d, a, d, e);
  }
  mesh() {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.vertices, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(this.colors, 3));
    g.computeVertexNormals();
    return new T.Mesh(g, material);
  }
}
export function world(scene: T.Scene, data: MapData) {
  function height(x: number, z: number) {
    const u = T.MathUtils.clamp(x / 25 + 60, 0, 119.999999),
      v = T.MathUtils.clamp(z / 25 + 60, 0, 119.999999),
      i = Math.floor(u) + 121 * Math.floor(v),
      a = u % 1,
      b = v % 1,
      g = data.grid;
    return a > b
      ? g[i] * (1 - a) + g[i + 1] * (a - b) + g[i + 122] * b
      : g[i] * (1 - b) + g[i + 121] * (b - a) + g[i + 122] * a;
  }
  const ground = (x: number, z: number, h = 0) => [x, height(x, z) + h, z];
  const land = new Batch();
  for (let x = -1500; x < 1500; x += 25)
    for (let z = -1500; z < 1500; z += 25)
      land.quad(
        0x849a56,
        ground(x, z),
        ground(x, z + 25),
        ground(x + 25, z + 25),
        ground(x + 25, z),
      );
  for (const [x, z, X, Z, w] of data.roads) {
    const len = Math.hypot(X - x, Z - z),
      dx = (X - x) / len,
      dz = (Z - z) / len;
    const point = (s: number, t: number, h: number) =>
      ground(x + s * dx - t * dz, z + s * dz + t * dx, h);
    function stripe(a: number, b: number, r: number, h: number, c: number) {
      land.quad(
        c,
        point(a, -r, h),
        point(a, r, h),
        point(b, r, h),
        point(b, -r, h),
      );
    }
    if (w >= 6) {
      for (let s = 9; s < len - 5; s += 19)
        for (const side of [-1, 1]) {
          const [tx, , tz] = point(s, side * (w / 2 + 2.4), 0);
          if (
            data.roads.some(([a, b, c, d, r]) => {
              const u = c - a,
                v = d - b,
                t = T.MathUtils.clamp(
                  ((tx - a) * u + (tz - b) * v) / (u * u + v * v),
                  0,
                  1,
                );
              return Math.hypot(tx - a - u * t, tz - b - v * t) < r / 2 + 1;
            })
          )
            continue;
          data.trees.push([tx, tz]);
        }
    }
    for (let a = -0.5; a < len; a += 4) {
      const b = Math.min(a + 4, len + 0.5);
      stripe(a, b, w / 2 + 0.6, 0.065, 0xbb8056);
      stripe(a, b, w / 2, 0.12, w < 3 ? 0xd3b18a : 0x50535a);
      if (w >= 8 && a + 2 < len) stripe(a, a + 2, 0.075, 0.16, 0xfff3cf);
    }
  }
  scene.add(land.mesh());
  const trees = new T.InstancedMesh(
    new T.IcosahedronGeometry(2.6, 1),
    new T.MeshLambertMaterial({ color: 0x347040, flatShading: true }),
    data.trees.length,
  );
  const trunks = new T.InstancedMesh(
    new T.CylinderGeometry(0.14, 0.27, 4, 6),
    new T.MeshLambertMaterial({ color: 0x714832 }),
    data.trees.length,
  );
  data.trees.forEach(([x, z], i) => {
    const y = height(x, z);
    trunks.setMatrixAt(i, new T.Matrix4().makeTranslation(x, y + 1.9, z));
    trees.setColorAt(i, new T.Color([0xc2e584, 0x92bd74, 0xffffff][i % 3]));
  });
  scene.add(trunks);
  data.trees.forEach(([x, z], i) =>
    trees.setMatrixAt(
      i,
      new T.Matrix4().makeTranslation(
        x,
        height(x, z) + 4.6 + (i % 3) * 0.45,
        z,
      ),
    ),
  );
  scene.add(trees);
  function block(buildings: Building[], detail: boolean) {
    const batch = new Batch();
    for (const [pts, h, seed] of buildings) {
      const ys = pts.map(([x, z]) => height(x, z)),
        base = Math.min(...ys) - 1,
        top = Math.max(...ys) + h;
      const wall = [0xffedcf, 0xe1aa78, 0xf5d9bb, 0xe6e4d9, 0xcf926d][seed % 5];
      const roof = [0xa9442b, 0x727777, 0x963d29, 0xb76140][seed % 4];
      for (const face of T.ShapeUtils.triangulateShape(
        pts.map((p) => new T.Vector2(...p)),
        [],
      ))
        batch.tri(roof, ...face.map((i) => [pts[i][0], top, pts[i][1]]));
      pts.forEach(([x, z], i) => {
        const [X, Z] = pts[(i + 1) % pts.length],
          len = Math.hypot(X - x, Z - z);
        if (!len) return;
        function panel(
          a: number,
          b: number,
          y: number,
          Y: number,
          c: number,
          offset = 0,
        ) {
          const p = (s: number, t: number) => [
            x + ((X - x) * s + (Z - z) * offset) / len,
            t,
            z + ((Z - z) * s - (X - x) * offset) / len,
          ];
          batch.quad(c, p(a, y), p(a, Y), p(b, Y), p(b, y));
        }
        panel(0, len, base, top, wall);
        if (detail) {
          panel(0, len, top - 0.35, top, roof, 0.025);
          for (let y = top - 2.4; y > top - h; y -= 3.3)
            for (let s = 1; s + 1.4 < len; s += 3.4)
              for (const side of [-0.04, 0.04])
                panel(s, s + 1.35, y, y + 1.45, 0x38505b, side);
        }
      });
    }
    return batch.mesh();
  }
  const worker = new Worker(new URL("./tiles.worker.ts", import.meta.url), {
    type: "module",
  });
  const loaded = new Map<
    string,
    { mesh: T.Mesh; buildings: Building[]; detail: boolean }
  >();
  let wanted = new Map<string, boolean>();
  const pending = new Set<string>();
  function show(key: string, buildings: Building[], detail: boolean) {
    const mesh = block(buildings, detail);
    scene.add(mesh);
    loaded.set(key, { mesh, buildings, detail });
  }
  worker.onmessage = ({ data: { key, buildings, error } }) => {
    pending.delete(key);
    if (error) {
      document.querySelector("#street")!.textContent =
        "Tile unavailable · reload";
      return;
    }
    if (wanted.has(key)) show(key, buildings, wanted.get(key)!);
  };
  let last = "";
  function stream(x: number, z: number) {
    const a = Math.floor(x / 250),
      b = Math.floor(z / 250);
    if (last === a + "_" + b) return;
    last = a + "_" + b;
    wanted = new Map();
    for (let i = -3; i < 3; i++)
      for (let j = -3; j < 3; j++) {
        const d = Math.max(Math.abs(i - a), Math.abs(j - b));
        if (d <= 2) wanted.set(i + "_" + j, d <= 1);
      }
    for (const [key, t] of [...loaded])
      if (wanted.get(key) !== t.detail) {
        scene.remove(t.mesh);
        t.mesh.geometry.dispose();
        loaded.delete(key);
        if (wanted.has(key)) show(key, t.buildings, !t.detail);
      }
    for (const key of wanted.keys())
      if (!loaded.has(key) && !pending.has(key)) {
        pending.add(key);
        worker.postMessage(key);
      }
  }
  function blocked(x: number, z: number) {
    if (
      Math.max(Math.abs(x), Math.abs(z)) > 730 ||
      !loaded.has(Math.floor(x / 250) + "_" + Math.floor(z / 250))
    )
      return true;
    for (const t of loaded.values())
      if (t.detail)
        for (const [pts] of t.buildings) {
          let inside = false;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [a, b] = pts[i],
              [c, d] = pts[j];
            if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a)
              inside = !inside;
          }
          if (inside) return true;
        }
    return false;
  }
  return { height, stream, blocked };
}
