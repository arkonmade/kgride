import { west, north, east, south } from "./city";
const W = (east - west) * 10 + 1,
  H = (south - north) * 10 + 1,
  C = (W + 1) / 2;
import * as T from "three";
export function sampler(grid: number[]) {
  function height(x: number, z: number) {
    const u = T.MathUtils.clamp(x / 25 - west * 10, 0, W - 1.000001),
      v = T.MathUtils.clamp(z / 25 - north * 10, 0, H - 1.000001),
      i = Math.floor(u) + W * Math.floor(v),
      a = u % 1,
      b = v % 1,
      g = grid;
    return a > b
      ? g[i] * (1 - a) + g[i + 1] * (a - b) + g[i + W + 1] * b
      : g[i] * (1 - b) + g[i + W] * (b - a) + g[i + W + 1] * a;
  }
  return height;
}

// Keep exact shared borders even when the neighbor is a distant fallback.
export function baseGrid(coarse: number[], edges: number[]) {
  let cursor = 0;
  return Array.from({ length: W * H }, (_, k) => {
    const x = k % W,
      z = Math.floor(k / W);
    if (x % 10 === 0 || z % 10 === 0) return 1400 + edges[cursor++] / 100;
    const i = Math.floor(z / 2) * C + Math.floor(x / 2);
    return (
      1400 +
      (coarse[i] +
        coarse[i + (x % 2)] +
        coarse[i + C * (z % 2)] +
        coarse[i + C * (z % 2) + (x % 2)]) /
        400
    );
  });
}
export function refine(grid: number[], x: number, z: number, relief: number[]) {
  const start = x / 25 - west * 10 + (z / 25 - north * 10) * W;
  relief.forEach((value, k) => {
    grid[start + Math.floor(k / 11) * W + (k % 11)] = 1400 + value / 100;
  });
}
