type Stop = (x: number, z: number) => string | undefined;
// Keep clearance for the longest current forward probe in either direction.
// Callers decide which solids are relevant for a given mode.
export function landingIssue(x: number, z: number, yaw: number, stop: Stop) {
  const dx = Math.sin(yaw),
    dz = Math.cos(yaw);
  for (const offset of [0, -0.2, 0.2, -0.4, 0.4]) {
    const issue = stop(x + offset * dx, z + offset * dz);
    if (issue) return issue;
  }
}
export function alternateStart(
  x: number,
  z: number,
  yaw: number,
  width: number,
  stop: Stop,
) {
  const reason = landingIssue(x, z, yaw, stop);
  if (!reason) return [x, z] as const;
  // Never snap around explicit access, streaming or boundary failures.
  if (!["Building", "Wall or fence", "Tree or fixture"].includes(reason))
    return;
  for (let lateral = 0.25; lateral <= width / 2 - 0.55; lateral += 0.25) {
    for (const side of [1, -1]) {
      const a = x + side * lateral * Math.cos(yaw),
        b = z - side * lateral * Math.sin(yaw);
      if (!landingIssue(a, b, yaw, stop)) return [a, b] as const;
    }
  }
}
