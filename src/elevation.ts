import * as T from "three";
export function sampler(grid: number[]) {
  function height(x: number, z: number) {
    const u = T.MathUtils.clamp(x / 25 + 60, 0, 119.999999),
      v = T.MathUtils.clamp(z / 25 + 60, 0, 119.999999),
      i = Math.floor(u) + 121 * Math.floor(v),
      a = u % 1,
      b = v % 1,
      g = grid;
    return a > b
      ? g[i] * (1 - a) + g[i + 1] * (a - b) + g[i + 122] * b
      : g[i] * (1 - b) + g[i + 121] * (b - a) + g[i + 122] * a;
  }
  return height;
}

// Keep exact shared borders even when the neighbor is a distant fallback.
export function baseGrid(coarse: number[], edges: number[]) {
  let cursor = 0;
  return Array.from({ length: 121 * 121 }, (_, k) => {
    const x = k % 121,
      z = Math.floor(k / 121);
    if (x % 10 === 0 || z % 10 === 0) return 1400 + edges[cursor++] / 100;
    const i = Math.floor(z / 2) * 61 + Math.floor(x / 2);
    return (
      1400 +
      (coarse[i] +
        coarse[i + (x % 2)] +
        coarse[i + 61 * (z % 2)] +
        coarse[i + 61 * (z % 2) + (x % 2)]) /
        400
    );
  });
}
export function refine(grid: number[], x: number, z: number, relief: number[]) {
  const start = 60 + x / 25 + (60 + z / 25) * 121;
  relief.forEach((value, k) => {
    grid[start + Math.floor(k / 11) * 121 + (k % 11)] = 1400 + value / 100;
  });
}
