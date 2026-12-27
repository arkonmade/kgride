import { preview } from "vite";
import { WebSocketServer } from "ws";
import { randomBytes } from "node:crypto";
const host = process.argv.includes("--lan") ? "0.0.0.0" : "127.0.0.1";
const app = await preview({ preview: { host, port: 4182, strictPort: true } });
const rooms = new Map();
const wss = new WebSocketServer({
  server: app.httpServer,
  path: "/meet",
  maxPayload: 512,
  verifyClient: ({ req }) =>
    req.headers.origin === "http://" + req.headers.host,
});
const vehicle = (v) => v === "cycle" || v === "moto";
const token = () => randomBytes(16).toString("hex");
let bytes = 0,
  messages = 0,
  serial = 0;
wss.on("connection", (ws) => {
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
    if (room && room.delete(ws) && !room.size) rooms.delete(key);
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
    if (!Array.isArray(m)) return reject();
    if (!room) {
      const [invite, name, v] = m;
      if (
        m.length !== 3 ||
        typeof name !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9 _-]{0,13}$/.test(name) ||
        !vehicle(v) ||
        typeof invite !== "string"
      )
        return reject();
      key = invite || token();
      if (!invite && rooms.size < 32) rooms.set(key, new Map());
      room = rooms.get(key);
      if (!room || room.size >= 8) return reject();
      const slots = new Set([...room.values()].map((p) => p[0] % 8));
      while (slots.has(serial % 8)) serial++;
      id = serial++;
      const i = id % 8,
        s = i % 2 ? 1 : -1,
        t = s * (5 + Math.floor(i / 2) * 3);
      spawn = [
        -129.55 + 0.171 * t,
        22.365 + 0.985 * t,
        s > 0 ? 0.172 : 0.172 - Math.PI,
      ];
      room.set(ws, [id, name.trim(), v, ...spawn, 0, 0]);
      clearTimeout(timeout);
      last = now;
      ws.send(JSON.stringify({ id, key, spawn }));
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
      Math.hypot(x + 129.55, z - 22.365) > 185
    )
      return reject();
    const delta = Math.hypot(x - prev[3], z - prev[4]);
    credit = Math.min(
      5,
      credit + (now - last) * (prev[2] === "cycle" ? 0.019 : 0.027),
    );
    if (delta > credit) {
      if (Math.hypot(x - spawn[0], z - spawn[1]) > 0.1 || now - resetAt < 1200)
        return reject();
      resetAt = now;
      credit = 1;
    } else credit -= delta;
    last = now;
    room.set(ws, [id, prev[1], ...m]);
  });
});
setInterval(() => {
  for (const room of rooms.values()) {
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
app.printUrls();
