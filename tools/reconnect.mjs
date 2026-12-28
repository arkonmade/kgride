import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { roomPort } from "../src/protocol.ts";
const local = "http://127.0.0.1:" + roomPort;
let server;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function up() {
  server = spawn(process.execPath, ["tools/rooms.mjs", "--lan"], {
    stdio: "inherit",
  });
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) throw Error("Test service failed");
    try {
      const status = await (await fetch(local + "/health")).json();
      if (status.lan && (await fetch(status.lan + "/health")).ok) return status;
    } catch {}
    await wait(250);
  }
  throw Error("Startup timeout");
}
async function down() {
  if (server?.exitCode === null && server.signalCode === null) {
    const ended = once(server, "exit");
    server.kill();
    await ended;
  }
}
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const shot = (p, n) => p.screenshot({ path: "data/restore-" + n + ".png" });
try {
  const { lan } = await up();
  const a = await b.newPage({ viewport: { width: 980, height: 600 } });
  const peer = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await a.goto(lan + "/health");
  await shot(a, "health");
  await a.goto(local + "/?meet=online");
  await a.fill("#alias", "Host");
  await shot(a, "entry");
  await a.click("#connect");
  await a.waitForSelector("#peopleBtn:visible");
  await peer.goto(lan + "/?meet=online");
  await peer.fill("#alias", "Friend");
  await peer.tap("#connect");
  for (const p of [a, peer])
    await p.waitForFunction(() =>
      document.querySelector("#online b").textContent.includes("2 online"),
    );
  assert.equal(
    await a.innerText("#shareRoom strong"),
    await peer.innerText("#shareRoom strong"),
  );
  await a.click("#peopleBtn");
  await shot(a, "public");
  await shot(peer, "mobile");
  await down();
  await a.waitForFunction(() =>
    document.querySelector("#notice").textContent.includes("Disconnected"),
  );
  await shot(a, "interrupted");
  await a.click("#connect");
  await a.waitForFunction(() =>
    document.querySelector("#notice").textContent.includes("unreachable"),
  );
  await shot(a, "retry");
  await up();
  await a.click("#connect");
  await a.waitForFunction(() =>
    document.querySelector("#notice").textContent.includes("Room unavailable"),
  );
  await a.click("#connect");
  await a.waitForSelector("#peopleBtn:visible");
  await shot(a, "rejoined");
  await peer.goto(lan + "/?meet=join");
  await peer.fill("#code", "bad");
  await peer.tap("#connect");
  assert.match(await peer.innerText("#notice"), /Invalid invitation/);
  await peer.routeWebSocket("**/meet", (ws) =>
    ws.onMessage(() =>
      ws.send(JSON.stringify({ key: "AAAAAAAAAAAAAAAAAA", protocol: -1 })),
    ),
  );
  await peer.fill("#code", "AAAAAAAAAAAAAAAAAA");
  await peer.tap("#connect");
  await peer.waitForFunction(() =>
    document
      .querySelector("#notice")
      .textContent.includes("Protocol incompatibility"),
  );
  console.log("recovery passed");
} finally {
  await down();
  await b.close();
}
