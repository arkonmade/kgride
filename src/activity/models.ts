import * as T from "three";
import { precinct } from "../arenaDistrict";
import type { Point, Edge } from "./graph";
export const lengths = [4.1, 2, 5.4, 8.6];
export const widths = [1.75, 0.65, 1.93, 2.25];
const paints = [0xd4e0e6, 0x216586, 0x8c3627, 0xfaf4e3, 0x405469];
// One shared falloff mask for tyre and foot contact on graded roads.
function contactMaterial() {
  const pixels = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < 1024; i++) {
    const r = Math.hypot((i % 32) - 15.5, Math.floor(i / 32) - 15.5) / 16;
    pixels[i * 4 + 3] = Math.round(135 * Math.max(0, 1 - r * r) ** 2);
  }
  const map = new T.DataTexture(pixels, 32, 32);
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
}
export class Models {
  shade = contactMaterial();
  shadows = new T.InstancedMesh(
    new T.PlaneGeometry().rotateX(-Math.PI / 2),
    this.shade,
    56,
  );
  curves = new T.InstancedMesh(
    new T.SphereGeometry(0.5, 10, 7),
    this.materialForTrim(),
    160,
  );
  private materialForTrim() {
    return new T.MeshLambertMaterial();
  }
  contact(w: number, l: number) {
    const m = this.shadows;
    this.part.matrix
      .makeScale(w, 1, l)
      .setPosition(0, 0.04, 0)
      .premultiply(this.root.matrix);
    m.geometry.attributes.coverage.setX(m.count, this.visibility);
    m.setMatrixAt(m.count, this.part.matrix);
    m.setColorAt(m.count++, this.color.setHex(0xffffff));
  }
  round(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    c: number,
  ) {
    const m = this.curves;
    this.part.matrix
      .makeScale(w, h, l)
      .setPosition(x, y, z)
      .premultiply(this.root.matrix);
    m.geometry.attributes.coverage.setX(m.count, this.visibility);
    m.setMatrixAt(m.count, this.part.matrix);
    m.setColorAt(m.count++, this.color.setHex(c));
  }

  material = new T.MeshLambertMaterial();
  boxes = new T.InstancedMesh(new T.BoxGeometry(), this.material, 1600);
  wheels = new T.InstancedMesh(
    new T.CylinderGeometry(1, 1, 1, 10),
    this.material,
    240,
  );
  visibility = 1;
  root = new T.Object3D();
  part = new T.Object3D();
  color = new T.Color();
  constructor(private scene: T.Scene) {
    for (const m of [this.boxes, this.wheels, this.shadows, this.curves]) {
      const coverage = new T.InstancedBufferAttribute(
        new Float32Array(m.instanceMatrix.count),
        1,
      );
      coverage.setUsage(T.DynamicDrawUsage);
      m.geometry.setAttribute("coverage", coverage);
      m.material.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "attribute float coverage; varying float kgCoverage;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n kgCoverage=coverage;",
          );
        shader.fragmentShader =
          "varying float kgCoverage;\n" +
          shader.fragmentShader.replace(
            "#include <alphatest_fragment>",
            "#include <alphatest_fragment>\n if(kgCoverage < 1.0 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>=kgCoverage)discard;",
          );
      };
      m.count = 0;
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      scene.add(m);
    }
  }
  private assets?: Awaited<ReturnType<typeof import("./fleet").fleet>>;
  private fetching = false;
  private disposed = false;
  private active = false;
  private retryAt = 0;
  begin(rider?: Point) {
    this.active = !!rider && precinct(rider.x, rider.z);
    if (
      this.active &&
      !this.fetching &&
      !this.assets &&
      performance.now() > this.retryAt
    ) {
      this.fetching = true;
      import("./fleet")
        .then((m) => m.fleet(this.scene))
        .then((pool) => {
          if (this.disposed) pool.dispose();
          else this.assets = pool;
        })
        .catch((e) => {
          console.warn("Street models unavailable", e);
          this.retryAt = performance.now() + 5000;
        })
        .finally(() => (this.fetching = false));
    }
    this.assets?.begin();
    this.visibility = 1;
    this.shadows.count =
      this.curves.count =
      this.boxes.count =
      this.wheels.count =
        0;
  }
  place(p: Point, e: Edge, height: (x: number, z: number) => number) {
    this.root.position.set(p.x, height(p.x, p.z), p.z);
    this.root.rotation.set(
      -Math.atan(
        (height(p.x + e.dx, p.z + e.dz) - height(p.x - e.dx, p.z - e.dz)) / 2,
      ),
      Math.atan2(e.dx, e.dz),
      Math.atan(
        (height(p.x + e.dz, p.z - e.dx) - height(p.x - e.dz, p.z + e.dx)) / 2,
      ),
      "YXZ",
    );
    this.root.updateMatrix();
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    c: number,
    angle = 0,
    wheel = false,
  ) {
    const m = wheel ? this.wheels : this.boxes;
    if (m.count >= m.instanceMatrix.count) return;
    this.part.position.set(x, y, z);
    this.part.scale.set(w, h, l);
    this.part.rotation.set(angle, 0, wheel ? Math.PI / 2 : 0);
    this.part.updateMatrix();
    this.part.matrix.premultiply(this.root.matrix);
    m.geometry.attributes.coverage.setX(m.count, this.visibility);
    m.setMatrixAt(m.count, this.part.matrix);
    m.setColorAt(m.count++, this.color.setHex(c));
  }
  person(id: number, swing: number, near: boolean) {
    if (this.active && near && this.assets && this.visibility > 0.25) {
      this.contact(1.04, 0.85);
      this.assets.person(this.root, Math.abs(id), swing);
      return;
    }
    const skin = [0x563323, 0x855339, 0x41281f][id % 3];
    const shirt = [0xebb643, 0x4ba2a6, 0x903d5c, 0x4372b4, 0xe6ebd8, 0x37764f][
      (id >>> 6) % 6
    ];
    const trousers = id % 2 ? 0x28374a : 0x51413b;
    this.box(0, 1.13, 0, 0.42, 0.64, 0.26, shirt);
    this.contact(1.04, 0.85);
    this.round(0, 1.59, 0, 0.29, 0.36, 0.29, skin);
    if (!near) {
      this.box(0, 0.41, 0, 0.34, 0.82, 0.23, trousers);
      return;
    }
    this.round(
      0,
      1.71,
      -0.025,
      0.31,
      0.19,
      0.32,
      id % 4 === 0 ? shirt : 0x221b17,
    );
    if (id % 3 === 0) this.box(0, 1.15, -0.18, 0.31, 0.42, 0.17, 0x374655);
    if (id % 5 === 0) this.box(0, 0.77, 0, 0.45, 0.43, 0.29, shirt);
    for (const b of [-1, 1]) {
      this.box(
        0.108 * b,
        0.44,
        0.39 * Math.sin(swing * b),
        0.165,
        0.8,
        0.19,
        trousers,
        -swing * b,
      );
      this.box(
        0.11 * b,
        0.085,
        0.75 * Math.sin(swing * b) + 0.05,
        0.18,
        0.14,
        0.27,
        0x16181a,
      );
      this.box(
        0.258 * b,
        1.12,
        -0.28 * Math.sin(swing * b),
        0.104,
        0.55,
        0.135,
        skin,
        swing * b,
      );
      this.box(
        0.255 * b,
        1.34,
        -0.08 * Math.sin(swing * b),
        0.135,
        0.24,
        0.17,
        shirt,
        swing * b,
      );
    }
  }
  vehicle(kind: number, id: number, near: boolean) {
    const w = widths[kind],
      l = lengths[kind],
      bus = kind >= 2,
      bike = kind === 1;
    const paint = bus ? 0xf4f1dd : bike ? 0xcc3321 : paints[id % paints.length];
    const r = bike ? 0.31 : bus ? 0.39 : 0.32;
    const h = bike ? 0.88 : bus ? (kind === 3 ? 2.98 : 2.38) : 1.45;
    this.contact(w * 1.65, l * 1.4);
    if (this.active && near && this.assets && this.visibility > 0.25) {
      this.assets.vehicle(this.root, Math.abs(id), kind);
      return;
    }
    if (!bike) this.box(0, h * 0.45, 0, w, h * 0.52, l, paint);
    if (bike) {
      this.box(0, 0.52, 0, 0.34, 0.36, 1.15, 0x232730);
      this.round(0, 0.74, 0.28, 0.48, 0.38, 0.63, paint);
      this.box(0, 0.75, -0.31, 0.44, 0.14, 0.82, 0x1b2023);
      this.box(0, 1.08, 0, 0.45, 0.56, 0.36, 0xe69731, 0.13);
      for (const b of [-1, 1])
        this.box(b * 0.1, 0.62, 0.65, 0.046, 0.72, 0.05, 0xb1b3aa, -0.2);
      this.round(0, 0.93, 0.73, 0.27, 0.27, 0.15, 0xffefbb);
      this.round(0, 1.55, 0.12, 0.43, 0.44, 0.46, 0xd22921);
      this.round(0, 1.55, 0.24, 0.425, 0.19, 0.265, 0x152632);
      if (near) {
        this.box(0, 1.09, 0, 0.47, 0.085, 0.395, 0xe8ea99);
        this.box(0, 0.96, 0.66, 0.83, 0.08, 0.12, 0x202226);
      }
    } else {
      const roof = bus ? l * 0.98 : l * 0.62;
      this.box(0, h * 0.83, -0.08, w * 0.94, h * 0.32, roof, 0x203949);
      this.box(0, h, -0.08, w * 0.96, 0.1, roof, paint);
      if (bus) {
        this.box(
          0,
          h * 0.52,
          0,
          w + 0.03,
          0.21,
          l + 0.02,
          kind === 2 ? 0x399acf : 0x19744e,
        );
        if (near)
          for (let j = 1; j < Math.floor(l); j++)
            this.box(
              0,
              h * 0.83,
              -l / 2 + j,
              w * 0.96,
              h * 0.32,
              0.07,
              0x162d37,
            );
      }
    }
    if (!near) return;
    if (!bike && !bus) {
      this.box(0, 1.19, 1.23, 1.58, 0.11, 0.72, 0x345463, 0.62);
      this.box(0, 1.18, -1.36, 1.58, 0.11, 0.56, 0x345463, -0.7);
    }
    if (bus) {
      this.box(0, h * 0.94, l * 0.483, w * 0.79, 0.2, 0.07, 0x192228);
      this.box(0, h * 0.945, l * 0.49, w * 0.36, 0.07, 0.05, 0xffcc5d);
    }
    if (!bike) {
      this.box(0, 0.38, 0, w + 0.04, 0.16, l + 0.09, 0x232d31);
      this.box(0, 0.57, l * 0.5, 0.68, 0.19, 0.06, 0xf9f3d4);
      this.box(0, 0.59, -l * 0.5, 0.62, 0.18, 0.06, 0xf3bf34);
      this.box(0, bus ? 1.01 : 0.76, l * 0.5, 0.67, 0.14, 0.07, 0x1e303b);
      for (const b of [-1, 1]) {
        this.box(
          b * w * 0.52,
          h * 0.72,
          l * (bus ? 0.39 : 0.21),
          0.18,
          0.15,
          0.17,
          0x18232d,
        );
        this.box(
          b * w * 0.49,
          h * 0.81,
          -l * 0.08,
          0.07,
          h * 0.34,
          0.09,
          0x19272e,
        );
      }
    } else {
      for (const b of [-1, 1]) {
        this.box(0.29 * b, 0.57, 0.08, 0.15, 0.6, 0.24, 0x243647);
        this.box(0.27 * b, 1.08, 0.38, 0.12, 0.14, 0.49, 0xe69f35);
      }
      this.box(0, 0.66, -0.98, 0.22, 0.12, 0.12, 0xe22c19);
    }
    for (const a of [-1, 1]) {
      for (const b of bike ? [0] : [-1, 1])
        this.box(b * w * 0.47, r, a * l * 0.34, r, 0.19, r, 0x161a20, 0, true);
      if (!bike)
        this.box(
          a * w * 0.32,
          h * 0.53,
          -l * 0.502,
          0.33,
          0.16,
          0.06,
          0xbb291b,
        );
      if (!bike)
        this.box(
          a * w * 0.32,
          h * 0.56,
          l * 0.502,
          bike ? 0.12 : 0.36,
          0.16,
          0.06,
          0xffedbc,
        );
    }
  }
  end() {
    this.assets?.end();
    for (const m of [this.boxes, this.wheels, this.shadows, this.curves]) {
      m.visible = m.count > 0;
      if (!m.visible) continue;
      for (const a of [
        m.instanceMatrix,
        m.instanceColor!,
        m.geometry.attributes.coverage as T.InstancedBufferAttribute,
      ]) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, m.count * a.itemSize);
        a.needsUpdate = true;
      }
    }
  }
  dispose() {
    this.disposed = true;
    this.assets?.dispose();
    for (const m of [this.boxes, this.wheels, this.shadows, this.curves]) {
      this.scene.remove(m);
      m.dispose();
      m.geometry.dispose();
    }
    this.shade.map!.dispose();
    this.shade.dispose();
    this.curves.material.dispose();
    this.material.dispose();
  }
}
