import { profiles } from "./profiles.mjs";
import { createServer } from "node:http";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { DatabaseSync, backup } from "node:sqlite";
const file = join(tmpdir(), "kg-test-" + randomUUID() + ".db");
let db;
const server = createServer((req, res) => db.api(req, res));
server.listen(0, "127.0.0.1");
await once(server, "listening");
const port = server.address().port,
  origin = "http://127.0.0.1:" + port;
db = profiles(file, port);
function client() {
  let cookie = "";
  return async (
    action,
    name,
    password,
    recovery,
    source = origin,
    details,
    category,
  ) => {
    const r = await fetch(origin + "/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin: source, cookie },
      body: JSON.stringify({
        action,
        name,
        password,
        recovery,
        details,
        category,
      }),
    });
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    return r.json();
  };
}
try {
  const a = client(),
    b = client(),
    c = client();
  const pass = randomUUID(),
    newPass = randomUUID();
  assert((await a("guest", null, null, null, "https://other.invalid")).error);
  const { id } = await a("guest");
  const g = {
    round: randomUUID(),
    mode: "trial",
    phase: "Results",
    track: { a: 295, b: 326 },
  };
  const p = {
    ws: {},
    bike: "cycle",
    points: 100,
    time: 16600,
    pose: { distance: 144 },
  };
  assert(db.record(id, g, p));
  assert(!db.record(id, g, p));
  const u = await a("register", "Alpha", pass);
  assert.equal(u.coins, 65);
  const report = await a(
    "report",
    null,
    null,
    null,
    origin,
    "Reproduce on a steep hill",
    "Bug",
  );
  assert.equal(report.tickets[0].state, "Open");
  assert(!JSON.stringify(report).includes("steep hill"));
  assert.equal(u.leaders[0].ms, 16600);
  assert((await a("trim")).error);
  await b("guest");
  assert((await b("register", "alpha", pass)).error);
  await b("register", "Bravo", pass);
  await b("request", "Alpha");
  assert.equal((await a("accept", "Bravo")).friends[0].status, "friends");
  await a("block", "Bravo");
  assert((await b("request", "Alpha")).error);
  db.close();
  db = profiles(file, port);
  assert.equal((await a("profile")).id, id);
  await a("logout");
  assert(!(await a("profile")).id);
  assert.equal((await c("login", "Alpha", pass)).id, id);
  const fresh = await a("recover", "Alpha", newPass, u.recovery);
  assert.equal(fresh.id, id);
  assert(!(await c("profile")).id);
  assert((await c("recover", "Alpha", pass, u.recovery)).error);
  const now = Date.now();
  for (let i = 0; i < 5; i++)
    db.record(id, { ...g, round: randomUUID() }, p, now + i * 61000);
  const balance = (await a("profile")).coins;
  assert(balance >= 375);
  assert.equal((await a("trim")).coins, balance - 150);
  assert((await a("trim")).error);
  const copy = file + ".backup";
  const src = new DatabaseSync(file);
  await backup(src, copy);
  src.close();
  const restored = profiles(copy, port);
  assert.equal(restored.profile(id).coins, balance - 150);
  restored.close();
  assert(!(await a("delete", "Alpha", newPass)).id);
  assert((await a("login", "Alpha", newPass)).error);
  console.log(
    "Temporary SQLite profile, recovery, session revocation, friendship, ledger, backup and deletion passed",
  );
} finally {
  db.close();
  server.close();
}
