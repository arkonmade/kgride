import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const stage = process.argv[2];
assert(["north", "east", "west"].includes(stage));
for (const script of [
  "check46",
  "check_city",
  "check_world",
  "check_corridor",
]) {
  const result = spawnSync(
    process.platform === "win32" ? "py" : "python3",
    ["tools/" + script + ".py"],
    { stdio: "inherit" },
  );
  assert.equal(result.status, 0, script);
}
for (const [script, ...args] of [
  ["district", stage],
  ["city"],
  ["preview_city"],
  ["explore", "46"],
  ["smoke", "phase46" + stage],
  ["ride"],
  ["avenue"],
  ["recovery"],
  ["sweep", stage],
]) {
  const result = spawnSync(
    process.execPath,
    ["tools/" + script + ".mjs", ...args],
    { stdio: "inherit" },
  );
  assert.equal(result.status, 0, script);
}
