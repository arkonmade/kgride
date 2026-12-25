import * as T from "three";
type Site = {
  name: string;
  lat: number;
  lon: number;
  rotation: number;
  scale: number;
  radius: number;
  range: number;
  create?: () => T.Object3D;
  model?: string;
};
function embassy() {
  const g = new T.Group();
  const pole = new T.Mesh(
    new T.CylinderGeometry(0.048, 0.09, 9, 10),
    new T.MeshStandardMaterial({ color: 0xd9d6cb }),
  );
  pole.position.y = 4.5;
  g.add(pole);
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 256;
  const c = canvas.getContext("2d")!;
  const red = "#df142c";
  c.fillStyle = red;
  c.fillRect(0, 0, 384, 256);
  for (const [x, r, color] of [
    [128, 64, "white"],
    [144, 51, red],
  ] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, 128, r, 0, 2 * Math.PI);
    c.fill();
  }
  c.fillStyle = "white";
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 12 : 32;
    c.lineTo(208 - r * Math.cos(a), 128 + r * Math.sin(a));
  }
  c.closePath();
  c.fill();
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const geo = new T.PlaneGeometry(3.6, 2.4, 24, 1),
    pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setZ(i, 0.16 * Math.sin(3 * (pos.getX(i) + 1.8)));
  geo.computeVertexNormals();
  const flag = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ map, side: T.DoubleSide }),
  );
  flag.position.set(1.8, 7.7, 0);
  g.add(flag);
  return g;
}
export const registry: Site[] = [
  {
    name: "Embassy of T?rkiye",
    lat: -1.955235044,
    lon: 30.083162824,
    rotation: 1.61,
    scale: 1,
    radius: 0,
    range: 340,
    create: embassy,
  },
];
export function landmarks(
  scene: T.Scene,
  height: (x: number, z: number) => number,
) {
  const entries = registry.map((site) => {
    const x = (site.lon - 30.084) * 111255,
      z = (-1.955 - site.lat) * 110575;
    if (Math.max(Math.abs(x), Math.abs(z)) > 730)
      throw Error("Landmark outside pilot");
    const lod = new T.LOD();
    lod.name = site.name;
    lod.rotation.y = site.rotation;
    lod.scale.setScalar(site.scale);
    lod.position.set(x, height(x, z), z);
    scene.add(lod);
    const mount = (object: T.Object3D) => {
      lod.addLevel(object, 0);
      lod.addLevel(new T.Group(), site.range, 0.08);
    };
    if (site.create) mount(site.create());
    else if (site.model)
      import("three/examples/jsm/loaders/GLTFLoader.js")
        .then(async ({ GLTFLoader }) =>
          mount((await new GLTFLoader().loadAsync(site.model!)).scene),
        )
        .catch(() => console.warn("Unavailable landmark", site.name));
    return { lod, x, z, site };
  });
  return {
    update() {
      for (const { lod, x, z } of entries) lod.position.y = height(x, z);
    },
    blocked(a: number, b: number) {
      return entries.some(
        ({ site, x, z }) =>
          site.radius > 0 &&
          Math.hypot(a - x, b - z) < site.radius * site.scale + 0.35,
      );
    },
  };
}
