import { inside } from "../src/city.ts";
import { meetingPoint } from "../src/protocol.ts";
import { map as raceMap } from "./courses.mjs";
import { profiles } from "./profiles.mjs";
import { homedir } from "node:os";
import { join } from "node:path";
import { Match } from "./match.mjs";
import { build, preview } from "vite";
import { WebSocket, WebSocketServer } from "ws";
import { randomBytes } from "node:crypto";
import { networkInterfaces } from "node:os";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { roomPort, roomPath, protocolVersion } from "../src/protocol.ts";
import { createServer as probe } from "node:net";
import { once } from "node:events";
const port = process.argv.includes("--review") ? 4183 : roomPort;
const local = Object.values(networkInterfaces())
  .flat()
  .filter(
    (x) =>
      x.family === "IPv4" &&
      !x.internal &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address),
  );
const flag = process.argv.indexOf("--lan");
const choice = process.argv[flag + 1];
const lan =
  flag < 0
    ? undefined
    : choice
      ? local.find((x) => x.address === choice)
      : local.length === 1
        ? local[0]
        : undefined;
if (flag >= 0 && !lan)
  throw Error(
    "Specify --lan followed by one of these private interface addresses: " +
      local.map((x) => x.address),
  );
const addresses = ["127.0.0.1", ...(lan ? [lan.address] : [])];
const url = (host) => "http://" + host + ":" + port;
for (const address of addresses) {
  const test = probe();
  try {
    test.listen(port, address);
    await once(test, "listening");
  } catch (err) {
    console.error(
      "Cannot bind " +
        url(address) +
        " (" +
        err.code +
        "). Check the existing service at " +
        url(address) +
        "/health. Stop only your old game terminal before restarting.",
    );
    process.exit(1);
  }
  await new Promise((resolve) => test.close(resolve));
}
const output = port === 4183 ? { build: { outDir: "data/review-dist" } } : {};
if (process.argv.includes("--build")) await build(output);
const accounts = profiles(join(homedir(), ".kgride-" + port + ".sqlite"), port);
const app = await preview({
  ...output,
  plugins: [
    {
      name: "room-health",
      configurePreviewServer(server) {
        server.middlewares.use(accounts.api);
        server.middlewares.use((req, res, next) => {
          if (req.url !== "/health") return next();
          res.writeHead(200, {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
          });
          res.end(
            JSON.stringify({
              service: "KGRide",
              protocol: protocolVersion,
              local: url(addresses[0]),
              lan: lan && url(lan.address),
              socket: roomPath,
            }),
          );
        });
      },
    },
  ],
  preview: { host: "127.0.0.1", port, strictPort: true },
});
const servers = [app.httpServer];
if (lan) {
  const http = createServer(app.middlewares);
  servers.push(http);
  http.listen(port, lan.address);
  await once(http, "listening");
}
const rooms = new Map();
const allowed = ["127.0.0.1", "localhost", lan?.address].filter(Boolean);
const wss = new WebSocketServer({ noServer: true, maxPayload: 512 });
for (const server of servers)
  server.on("upgrade", (req, socket, head) => {
    const host = req.headers.host?.split(":")[0];
    if (
      req.url !== roomPath ||
      !allowed.includes(host) ||
      ![String(port), "5173"].some(
        (p) => req.headers.origin === "http://" + host + ":" + p,
      )
    )
      return socket.destroy();
    wss.handleUpgrade(req, socket, head, (ws) =>
      wss.emit("connection", ws, req),
    );
  });
// Sample both lane centres along the mapped six-metre KG 2 carriageway.
const roads = JSON.parse(readFileSync("public/world/-1_0.json")).roads.filter(
  (r) => r[5] === "KG 2 Avenue" && r[4] >= 6,
);
const spawns = [];
for (const t of [10, 14, 18, 22, 26, 30, 34, 38])
  for (const sign of [-1, 1]) {
    const z = 22.365 + sign * t;
    let [a, b, c, d] = roads.find(([x, y, u, v]) => y <= z && z <= v);
    const angle = Math.atan2(c - a, d - b);
    spawns.push([
      a + ((c - a) * (z - b)) / (d - b) + sign * 1.14,
      z,
      sign > 0 ? angle : angle - Math.PI,
    ]);
  }
const meeting = Array.from({ length: rules.limit }, (_, i) => meetingPoint(i));
function available(room) {
  return meeting.find(([x, z]) =>
    [...room.values()].every((p) => Math.hypot(p[3] - x, p[4] - z) > 3),
  );
}
import { bike as vehicle, rules, entry } from "../src/protocol.ts";
const token = () => randomBytes(9).toString("hex").toUpperCase();
let bytes = 0,
  messages = 0,
  serial = 0;
wss.on("connection", (ws, req) => {
  const identity = () =>
    ["127.0.0.1:" + port, "localhost:" + port].includes(req.headers.host) &&
    req.headers.origin === "http://" + req.headers.host
      ? accounts.identify(req)
      : undefined;

  let room,
    key,
    id,
    spawn,
    last,
    credit = 1,
    quota = 30,
    stamp = performance.now(),
    resetAt = 0,
    alive = true;
  const timeout = setTimeout(() => ws.close(1008, "Join timeout"), 8000);
  const heartbeat = setInterval(() => {
    if (!alive) return ws.terminate();
    alive = false;
    ws.ping();
  }, 10000);
  ws.on("pong", () => (alive = true));
  ws.on("error", () => ws.terminate());
  ws.on("close", () => {
    clearInterval(heartbeat);
    clearTimeout(timeout);
    if (room?.game) {
      const p = room.game.players.find((p) => p.ws === ws);
      if (p) {
        p.cached = undefined;
        room.game.drop(p, performance.now());
      }
      room.delete(ws);
    } else if (room && room.delete(ws) && !room.size) rooms.delete(key);
  });
  ws.on("message", (buf, binary) => {
    const now = performance.now();
    quota = Math.min(30, quota + (now - stamp) * 0.02) - 1;
    stamp = now;
    const reject = () => ws.close(1008, "Invalid update or invite");
    if (binary || quota < 0) return reject();
    let m;
    try {
      m = JSON.parse(buf.toString());
    } catch {
      return reject();
    }
    if (ws.readyState !== 1) return;
    if (!Array.isArray(m)) return reject();
    if (!room) {
      if (!entry(m)) return reject();
      const [invite, name, v] = m;
      const online = invite === "online";
      const existing = online
        ? [...rooms].find(
            ([, r]) => r.public && r.size < rules.limit && available(r),
          )?.[0]
        : invite;
      key = existing || token();
      if (!existing) {
        if (rooms.size >= 32) return ws.close(1008, "Server full");
        const group = new Map();
        group.public = online;
        if (!invite && m[4]) group.game = new Match(spawns, now, m[4]);
        group.ai = !group.game && !!m[3];
        rooms.set(key, group);
      }
      room = rooms.get(key);
      if (!room) return ws.close(1008, "Room not found or expired");
      if (room.size >= rules.limit) return ws.close(1008, "Room full");
      let resume;
      if (room.game) {
        const g = room.game;
        const playerId = identity();
        const prior =
          invite && m[4] ? g.players.find((q) => q.token === m[4]) : undefined;
        if (prior && prior.playerId !== playerId)
          return ws.close(1008, "Profile changed");
        const p = g.connect(
          ws,
          ++serial,
          name.trim(),
          v,
          invite ? m[4] : undefined,
          now,
        );
        if (!p) return ws.close(1008, "Match locked or session expired");
        p.playerId = playerId;
        p.identity = identity;
        id = p.id;
        resume = p.token;
        spawn = [p.pose.x, p.pose.z, p.pose.yaw];
      } else {
        spawn = available(room);
        if (!spawn) return ws.close(1008, "Meeting lanes busy. Try again");
        id = ++serial;
      }
      room.set(ws, room.game ? null : [id, name.trim(), v, ...spawn, 0, 0]);
      clearTimeout(timeout);
      last = now;
      ws.send(
        JSON.stringify({
          id,
          protocol: protocolVersion,
          courseMap: room.game?.track ? raceMap : undefined,
          resume,
          key,
          spawn,
          online: room.public,
          ai: room.ai,
          lan: lan?.address,
        }),
      );
      return;
    }
    if (room.game) {
      const g = room.game,
        p = g.players.find((p) => p.ws === ws);
      if (!p) return reject();
      if (m.length === 1 && m[0] === "free" && p.id === g.host && !g.live) {
        for (const q of g.players)
          if (q.ws) {
            const at = meeting[g.players.indexOf(q)];
            room.set(q.ws, [q.id, q.name, q.bike, ...at, 0, 0]);
            q.ws.send(JSON.stringify({ free: at, bike: q.bike }));
          }
        delete room.game;
        return;
      }
      if (g.saveError && m[0] !== "leave") return;
      if (!g.act(p, m, now)) return;
      if (!p.ws) ws.close();
      return;
    }
    if (m[0] === "drive") return;
    if (m.length === 1 && m[0] === "return") {
      if (now - resetAt < 1200) return;
      const old = room.get(ws);
      room.delete(ws);
      const where = available(room);
      if (!where) {
        room.set(ws, old);
        ws.send(JSON.stringify({ busy: true }));
        return;
      }
      spawn = where;
      resetAt = last = now;
      credit = 1;
      room.set(ws, [id, old[1], old[2], ...spawn, 0, 0]);
      ws.send(JSON.stringify({ returned: spawn }));
      return;
    }
    const [v, x, z, yaw, steering, lean] = m,
      prev = room.get(ws);
    if (
      m.length !== 6 ||
      !vehicle(v) ||
      !m.slice(1).every(Number.isFinite) ||
      Math.abs(yaw) > 10000 ||
      Math.abs(steering) > 1 ||
      Math.abs(lean) > 1.3 ||
      !inside(x, z)
    )
      return reject();
    const delta = Math.hypot(x - prev[3], z - prev[4]);
    credit = Math.min(
      5,
      credit + (now - last) * (prev[2] === "cycle" ? 0.019 : 0.027),
    );
    if (delta > credit) {
      if (now - resetAt < 500 && resetAt > 0) return;
      return reject();
    }
    credit -= delta;
    last = now;
    room.set(ws, [id, prev[1], ...m]);
  });
});
setInterval(() => {
  for (const [key, room] of rooms) {
    if (room.game) {
      const now = performance.now(),
        g = room.game;
      g.tick(now);
      if (g.phase === "Results" && g.persisted !== g.round) {
        try {
          for (const p of g.players)
            if (p.playerId && p.identity() === p.playerId)
              accounts.record(p.playerId, g, p);
          g.persisted = g.round;
          g.saveError = false;
        } catch {
          g.saveError = true;
        }
      }
      if (!g.players.length) rooms.delete(key);
      for (const p of g.players)
        if (p.ws?.readyState === 1 && p.ws.bufferedAmount < 4096) {
          const payload = JSON.stringify({ match: g.view(p, now) });
          if (!g.live && p.cached === payload) continue;
          p.cached = g.live ? undefined : payload;
          p.ws.send(payload);
          bytes += Buffer.byteLength(payload);
          messages++;
        }
      continue;
    }
    const payload = JSON.stringify([...room.values()]);
    for (const client of room.keys())
      if (client.readyState === 1 && client.bufferedAmount < 4096) {
        client.send(payload);
        bytes += Buffer.byteLength(payload);
        messages++;
      }
  }
}, 100);
let cpu = process.cpuUsage();
setInterval(() => {
  const used = process.cpuUsage(cpu);
  cpu = process.cpuUsage();
  if (messages)
    console.log({
      peers: wss.clients.size,
      bytes,
      messages,
      cpuMs: (used.system + used.user) / 1000,
      rss: process.memoryUsage().rss,
    });
  messages = bytes = 0;
}, 5000);
for (const host of addresses) {
  const base = url(host);
  const res = await fetch(base + "/health", {
    signal: AbortSignal.timeout(4000),
  });
  if ((await res.json()).protocol !== protocolVersion)
    throw Error("Health check failed " + base);
  const ws = new WebSocket(base.replace("http:", "ws:") + roomPath, {
    origin: base,
    handshakeTimeout: 4000,
  });
  await once(ws, "open");
  ws.close();
  console.log("READY HTTP + WebSocket", base + "/");
}
console.log(
  lan
    ? "Open the LAN address on both devices on the same trusted Wi-Fi. Keep this window open."
    : "Local only. For a phone use npm.cmd start.",
);
