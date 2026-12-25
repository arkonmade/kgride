import city from "./city.json";
export { city };
if (city.version !== 1) throw Error("Unsupported world version");
const boxes = city.regions.map((r) => r.box);
export const [west, north, east, south] = city.terrain;
export const source = (i: number, j: number) =>
  city.regions.find(
    ({ box: [a, b, c, d] }) => a <= i && i < c && b <= j && j < d,
  )?.id;
export function inside(x: number, z: number) {
  return boxes.some(
    ([a, b, c, d]) =>
      x >= a * 250 + 20 &&
      x <= c * 250 - 20 &&
      z >= b * 250 + 20 &&
      z <= d * 250 - 20,
  );
}
export function clamp(x: number, z: number): [number, number] {
  let best = Infinity,
    X = 0,
    Z = 0;
  for (const [a, b, c, d] of boxes) {
    const u = Math.max(a * 250 + 20, Math.min(c * 250 - 20, x)),
      v = Math.max(b * 250 + 20, Math.min(d * 250 - 20, z)),
      dist = Math.hypot(x - u, z - v);
    if (dist < best) {
      X = u;
      Z = v;
      best = dist;
    }
  }
  return [X, Z];
}
export function project(lon: number, lat: number) {
  return [
    (lon - city.origin[0]) * city.scale[0],
    (city.origin[1] - lat) * city.scale[1],
  ];
}
export class Index<T> {
  private cells = new Map<string, Set<T>>();
  private keys(a: number, b: number, c: number, d: number) {
    const keys = [];
    for (let i = Math.floor(a / 100); i <= Math.floor(c / 100); i++)
      for (let j = Math.floor(b / 100); j <= Math.floor(d / 100); j++)
        keys.push(i + ":" + j);
    return keys;
  }
  add(item: T, a: number, b: number, c = a, d = b) {
    for (const k of this.keys(a, b, c, d)) {
      if (!this.cells.has(k)) this.cells.set(k, new Set());
      this.cells.get(k)!.add(item);
    }
  }
  near(x: number, z: number, r: number) {
    const out = new Set<T>();
    for (const k of this.keys(x - r, z - r, x + r, z + r))
      for (const v of this.cells.get(k) ?? []) out.add(v);
    return [...out];
  }
}
