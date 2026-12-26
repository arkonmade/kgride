import { spawnSync } from "node:child_process";
const stage = process.argv[2];
if (
  spawnSync(process.execPath, ["tools/junctions.mjs"], { stdio: "inherit" })
    .status !== 0
)
  throw Error("junctions");
for (const name of ["check46", "check_city", "check_world", "check_corridor"]) {
  const r = spawnSync(
    process.platform === "win32" ? "py" : "python3",
    ["tools/" + name + ".py"],
    { stdio: "inherit" },
  );
  if (r.status !== 0) throw Error(name);
}
for (const [test, arg] of [
  ["activity", stage],
  ["smoke", "phase" + stage],
  ["district", "east"],
  ["recovery"],
  ["ride"],
  ["avenue"],
]) {
  const r = spawnSync(
    process.execPath,
    ["tools/" + test + ".mjs", ...(arg ? [arg] : [])],
    { stdio: "inherit" },
  );
  if (r.status !== 0) throw Error(test);
}
console.log(stage, "passed");
