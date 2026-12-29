import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
const token = () => randomBytes(32).toString("base64url");
const digest = (s) => createHash("sha256").update(s).digest("hex");
const day = 86400000;
const code = /^[a-zA-Z][a-zA-Z0-9_]{2,15}$/;
function requireValue(condition, message = "Invalid request") {
  if (!condition) throw new RangeError(message);
}
export function profiles(path, port) {
  const db = new DatabaseSync(path);
  db.exec(
    "PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;PRAGMA journal_mode=WAL",
  );
  if (db.prepare("PRAGMA user_version").get().user_version === 0)
    db.exec(`
BEGIN;
CREATE TABLE player(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE COLLATE NOCASE,salt TEXT,hash BLOB,recovery TEXT);
CREATE TABLE session(id TEXT PRIMARY KEY,player INTEGER REFERENCES player ON DELETE CASCADE,expires INTEGER NOT NULL);
CREATE TABLE relation(owner INTEGER REFERENCES player ON DELETE CASCADE,peer INTEGER REFERENCES player ON DELETE CASCADE,status TEXT NOT NULL,PRIMARY KEY(owner,peer));
CREATE TABLE result(player INTEGER REFERENCES player ON DELETE CASCADE,round TEXT,mode TEXT,course TEXT,vehicle TEXT,ms INTEGER,metres INTEGER,points INTEGER,created INTEGER,PRIMARY KEY(player,round));
CREATE TABLE ledger(player INTEGER REFERENCES player ON DELETE CASCADE,ref TEXT,kind TEXT,xp INTEGER,coins INTEGER,created INTEGER,PRIMARY KEY(player,ref));
CREATE INDEX score ON result(mode,course,vehicle,ms);
CREATE INDEX awards ON ledger(player,created);
PRAGMA user_version=1;
COMMIT;`);
  if (db.prepare("PRAGMA user_version").get().user_version === 1)
    db.exec(`
  BEGIN;
  CREATE TABLE ticket(id INTEGER PRIMARY KEY AUTOINCREMENT,player INTEGER REFERENCES player ON DELETE CASCADE,category TEXT,details TEXT,state TEXT DEFAULT 'Open',created INTEGER);
  CREATE INDEX inbox ON ticket(player,created);
  CREATE TABLE review(id INTEGER PRIMARY KEY,ticket INTEGER REFERENCES ticket ON DELETE CASCADE,state TEXT,created INTEGER);
  PRAGMA user_version=2;
  COMMIT;`);
  requireValue(
    db.prepare("PRAGMA user_version").get().user_version === 2,
    "Unsupported database version",
  );
  const run = (sql, ...p) => db.prepare(sql).run(...p);
  const one = (sql, ...p) => db.prepare(sql).get(...p);
  const all = (sql, ...p) => db.prepare(sql).all(...p);
  const transaction = (fn) => {
    db.exec("BEGIN IMMEDIATE");
    try {
      const value = fn();
      db.exec("COMMIT");
      return value;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  };
  const cookie = "kg" + port;
  const sid = (req) =>
    digest(
      (req.headers.cookie || "")
        .split(";")
        .map((v) => v.trim())
        .find((v) => v.startsWith(cookie + "="))
        ?.slice(cookie.length + 1) || "",
    );
  const identify = (req) =>
    one(
      "SELECT player FROM session WHERE id=? AND expires>?",
      sid(req),
      Date.now(),
    )?.player;
  function login(req, res, id) {
    const key = token();
    run("DELETE FROM session WHERE id=? OR expires<=?", sid(req), Date.now());
    if (id)
      run(
        "INSERT INTO session VALUES(?,?,?)",
        digest(key),
        id,
        Date.now() + day * 7,
      );
    res.setHeader(
      "Set-Cookie",
      cookie +
        "=" +
        (id ? key : "") +
        "; HttpOnly; Path=/; SameSite=Strict; Max-Age=" +
        (id ? 604800 : 0),
    );
  }
  function profile(id) {
    if (!id) return {};
    const user = one("SELECT name FROM player WHERE id=?", id);
    if (!user) return {};
    const { xp, coins } = one(
      "SELECT coalesce(sum(xp),0) xp,coalesce(sum(coins),0) coins FROM ledger WHERE player=?",
      id,
    );
    return {
      ...user,
      id,
      xp,
      coins,
      level: 1 + Math.floor(xp / 500),
      badges: all(
        "SELECT DISTINCT kind FROM ledger WHERE player=? AND kind IN ('First finish','Daily ride','Weekly five','Gold trim')",
        id,
      ).map((x) => x.kind),
      tickets: all(
        "SELECT id,category,state FROM ticket WHERE player=? ORDER BY id DESC LIMIT 10",
        id,
      ),
      runs: all(
        "SELECT mode,ms,metres,points,vehicle FROM result WHERE player=? ORDER BY created DESC LIMIT 6",
        id,
      ),
      leaders: all(
        "SELECT name,min(ms) ms,vehicle FROM result JOIN player ON player.id=result.player WHERE mode='trial' AND course='295-326' AND name IS NOT NULL GROUP BY player,vehicle ORDER BY ms LIMIT 10",
      ),
      friends: all(
        "SELECT name,status FROM relation JOIN player ON player.id=peer WHERE owner=?",
        id,
      ),
    };
  }
  function record(id, g, p, now = Date.now()) {
    if (
      !id ||
      g.phase !== "Results" ||
      !g.round ||
      !p.ws ||
      !p.points ||
      p.pose.distance < 10 ||
      !one("SELECT id FROM player WHERE id=?", id)
    )
      return false;
    const ms = Math.round(p.time ?? g.duration);
    if (ms < 3000) return false;
    return transaction(() => {
      const course = g.track ? g.track.a + "-" + g.track.b : "arena";
      if (
        !run(
          "INSERT OR IGNORE INTO result VALUES(?,?,?,?,?,?,?,?,?)",
          id,
          g.round,
          g.mode,
          course,
          p.bike,
          ms,
          Math.floor(p.pose.distance),
          p.points,
          now,
        ).changes
      )
        return false;
      const award = (ref, kind, xp, coins) =>
        run(
          "INSERT OR IGNORE INTO ledger VALUES(?,?,?,?,?,?)",
          id,
          ref,
          kind,
          xp,
          coins,
          now,
        );
      const today = Math.floor(now / day),
        week = Math.floor((today + 3) / 7);
      if (
        one(
          "SELECT count(*) n FROM ledger WHERE player=? AND kind='Finish' AND created>?",
          id,
          now - 60000,
        ).n
      )
        return false;
      award(
        g.round,
        "Finish",
        p.points,
        g.mode === "trial" ? 15 : p.points === 100 ? 100 : 20,
      );
      award("first", "First finish", 0, 0);
      award("day" + today, "Daily ride", 0, 50);
      if (
        one(
          "SELECT count(*) n FROM ledger WHERE player=? AND kind='Finish' AND created>=?",
          id,
          (week * 7 - 3) * day,
        ).n >= 5
      )
        award("week" + week, "Weekly five", 0, 250);
      return true;
    });
  }
  const attempts = [];
  async function api(req, res, next) {
    if (req.url !== "/api/profile") return next();
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    try {
      const host = req.headers.host;
      requireValue(
        ["127.0.0.1:" + port, "localhost:" + port].includes(host) &&
          req.headers.origin === "http://" + host &&
          req.method === "POST" &&
          req.headers["content-type"] === "application/json",
        "Profiles are local to the host",
      );
      let buf = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        buf += chunk;
        requireValue(buf.length <= 2048);
      }
      const { action, name, password, recovery, details, category } =
        JSON.parse(buf);
      let id = identify(req),
        key;
      if (["register", "login", "recover", "delete"].includes(action)) {
        while (attempts.length && attempts[0] < Date.now() - 60000)
          attempts.shift();
        requireValue(attempts.length < 15, "Wait a minute before trying again");
        attempts.push(Date.now());
        requireValue(
          typeof name === "string" && code.test(name),
          "Use 3-16 letters, numbers or underscores, beginning with a letter",
        );
        requireValue(
          typeof password === "string" &&
            password.length >= 12 &&
            password.length <= 128,
          "Use a password of 12-128 characters",
        );
        const user = one("SELECT * FROM player WHERE name=?", name);
        const salt =
          action === "login" || action === "delete"
            ? user?.salt || token()
            : token();
        const hash = await derive(password, salt, 64);
        if (action === "register") {
          requireValue(
            id && id === identify(req) && !user,
            "Start a guest profile and choose an unused name",
          );
          key = token();
          requireValue(
            run(
              "UPDATE player SET name=?,salt=?,hash=?,recovery=? WHERE id=? AND name IS NULL",
              name,
              salt,
              hash,
              digest(key),
              id,
            ).changes,
          );
        } else if (action === "recover") {
          requireValue(
            user &&
              typeof recovery === "string" &&
              user.recovery === digest(recovery),
            "Invalid recovery details",
          );
          id = user.id;
          key = token();
          requireValue(
            run(
              "UPDATE player SET salt=?,hash=?,recovery=? WHERE id=? AND recovery=?",
              salt,
              hash,
              digest(key),
              id,
              user.recovery,
            ).changes,
          );
          run("DELETE FROM session WHERE player=?", id);
        } else {
          requireValue(
            user &&
              timingSafeEqual(user.hash, hash) &&
              one("SELECT id FROM player WHERE id=? AND salt=?", user.id, salt),
            "Invalid login",
          );
          if (action === "delete") {
            requireValue(user.id === id && id === identify(req));
            run("DELETE FROM player WHERE id=?", id);
            id = undefined;
          } else id = user.id;
        }
        login(req, res, id);
      } else if (action === "guest" && !id) {
        id = run("INSERT INTO player DEFAULT VALUES").lastInsertRowid;
        login(req, res, id);
      } else if (action === "logout") {
        id = undefined;
        login(req, res, id);
      } else if (action === "report") {
        requireValue(
          id &&
            ["Feedback", "Player", "Bug", "Support"].includes(category) &&
            typeof details === "string" &&
            details.trim().length >= 8 &&
            details.length <= 600,
          "Enter 8 to 600 characters",
        );
        requireValue(
          one(
            "SELECT count(*) n FROM ticket WHERE player=? AND created>?",
            id,
            Date.now() - 3600000,
          ).n < 5,
          "Limit of five reports per hour",
        );
        run(
          "INSERT INTO ticket(player,category,details,created) VALUES(?,?,?,?)",
          id,
          category,
          details.trim(),
          Date.now(),
        );
      } else if (action === "trim") {
        requireValue(id);
        transaction(() => {
          requireValue(profile(id).coins >= 150, "Earn 150 coins first");
          requireValue(
            run(
              "INSERT OR IGNORE INTO ledger VALUES(?, 'trim','Gold trim',0,-150,?)",
              id,
              Date.now(),
            ).changes,
            "Already owned",
          );
        });
      } else if (["request", "accept", "remove", "block"].includes(action)) {
        const peer = one("SELECT id FROM player WHERE name=?", name)?.id;
        requireValue(
          id && peer && peer !== id && profile(id).name,
          "Registered players only",
        );
        transaction(() => {
          const status = (a, b) =>
            one("SELECT status FROM relation WHERE owner=? AND peer=?", a, b)
              ?.status;
          const set = (a, b, s) =>
            run("INSERT OR REPLACE INTO relation VALUES(?,?,?)", a, b, s);
          if (action === "remove" || action === "block") {
            run(
              "DELETE FROM relation WHERE (owner=? AND peer=?) OR (owner=? AND peer=? AND status!='blocked')",
              id,
              peer,
              peer,
              id,
            );
            if (action === "block") set(id, peer, "blocked");
          } else if (action === "request") {
            requireValue(
              !status(peer, id) && !status(id, peer),
              "Request unavailable",
            );
            set(id, peer, "sent");
            set(peer, id, "received");
          } else {
            requireValue(
              status(id, peer) === "received" && status(peer, id) === "sent",
            );
            set(id, peer, "friends");
            set(peer, id, "friends");
          }
        });
      } else requireValue(action === "profile");
      res.end(JSON.stringify({ ...profile(id), recovery: key }));
    } catch (e) {
      res.statusCode = 400;
      res.end(
        JSON.stringify({
          error: e instanceof RangeError ? e.message : "Request failed",
        }),
      );
    }
  }
  return { api, record, profile, identify, close: () => db.close() };
}
