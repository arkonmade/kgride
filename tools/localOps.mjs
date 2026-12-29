import { DatabaseSync, backup } from "node:sqlite";
import { join } from "node:path";
import { homedir } from "node:os";
import { existsSync } from "node:fs";
const [action, target, state] = process.argv.slice(2);
const file = join(
  homedir(),
  ".kgride-" + (process.argv.includes("--review") ? 4183 : 4182) + ".sqlite",
);
if (!existsSync(file)) throw Error("Start this local host first");
const db = new DatabaseSync(file, { readOnly: action !== "review" });
db.exec("PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON");
try {
  if (action === "backup") {
    const snapshot = file + "." + Date.now() + ".backup";
    if (existsSync(snapshot)) throw Error("Choose a new backup");
    await backup(db, snapshot);
    const copy = new DatabaseSync(snapshot, { readOnly: true });
    try {
      if (copy.prepare("PRAGMA integrity_check").get().integrity_check !== "ok")
        throw Error("Integrity check failed");
      console.log("Verified local backup", snapshot);
    } finally {
      copy.close();
    }
  } else if (action === "inbox") {
    for (const t of db
      .prepare(
        "SELECT id,category,state,details,created FROM ticket WHERE state!='Closed' ORDER BY id LIMIT 50",
      )
      .all())
      console.log(JSON.stringify(t));
  } else if (
    action === "review" &&
    Number.isSafeInteger(+target) &&
    ["Investigating", "Closed"].includes(state)
  ) {
    db.exec("BEGIN IMMEDIATE");
    if (
      db.prepare("UPDATE ticket SET state=? WHERE id=?").run(state, +target)
        .changes !== 1
    )
      throw Error("Unknown ticket");
    db.prepare("INSERT INTO review(ticket,state,created) VALUES(?,?,?)").run(
      +target,
      state,
      Date.now(),
    );
    db.exec("COMMIT");
    console.log("Updated", target, state);
  } else
    throw Error(
      "Use backup, inbox or review ID Investigating|Closed. Append --review for port 4183.",
    );
} finally {
  db.close();
}
