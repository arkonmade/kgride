import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import WS from "ws";
import { once } from "node:events";
const base = "http://127.0.0.1:4182/";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const peers = [],
  errors = [];
const shot = (p, n) => p.screenshot({ path: "data/discover-" + n + ".png" });
async function page(phone = false) {
  const p = await browser.newPage({
    viewport: phone ? { width: 390, height: 844 } : { width: 980, height: 600 },
    isMobile: phone,
    hasTouch: phone,
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(25000);
  await p.addInitScript(() => {
    const Original = WebSocket;
    window.WebSocket = class extends Original {
      constructor(...args) {
        super(...args);
        if (args[0].endsWith("/meet")) window.sessionSocket = this;
      }
    };
  });
  return p;
}
async function go(p, url, name) {
  await p.goto(url);
  await p.fill("#alias", name);
  if (name === "Mia") await p.check("#traffic");
  await p.click("#connect");
  await p.waitForFunction(() =>
    document.querySelector("#online b").innerText.includes("online"),
  );
}
async function measure(p) {
  return p.evaluate(async () => {
    const ms = [];
    let last = performance.now();
    for (let i = 0; i < 120; i++) {
      await new Promise(requestAnimationFrame);
      const n = performance.now();
      ms.push(n - last);
      last = n;
    }
    ms.sort((a, b) => a - b);
    return [ms[59], ms[113], ms[118]];
  });
}
try {
  const a = await page(),
    b = await page(true);
  await go(a, base + "?meet=private", "Mia");
  const invite = await a.inputValue("#shareRoom input");
  const key = await a.innerText("#shareRoom strong");
  assert(/http:\/\/(192\.168\.|10\.|172\.)/.test(invite));
  await go(b, invite, "Sam");
  await b.waitForFunction(
    () => document.querySelectorAll("#rows>div").length === 2,
  );
  assert.equal(await b.inputValue("#activity"), "Normal");
  await b.tap("#peopleBtn");
  await shot(b, "mobile-list");
  await b.tap("#rows button");
  await b.waitForSelector("#guide:not([hidden])");
  await shot(b, "mobile");
  console.log(
    "LAN invite opened on same host, camera + roster",
    await measure(a),
  );
  await b.tap("#guide button");
  assert(await b.isHidden("#guide"));
  await b.evaluate(() => sessionSocket.close());
  await b.waitForFunction(() =>
    document.querySelector("#notice").innerText.includes("Disconnected"),
  );
  await shot(b, "disconnected");
  await b.tap("#connect");
  await b.waitForSelector("#online:visible");
  await a.waitForFunction(
    () => document.querySelectorAll(".guest").length === 1,
  );
  await b.goto(base + "?meet=join#bad");
  await b.tap("#connect");
  assert.match(await b.innerText("#notice"), /Invalid invitation/);
  await b.fill("#code", "AB1234567890123456");
  await b.tap("#connect");
  await b.waitForFunction(() =>
    document.querySelector("#notice").innerText.includes("not found"),
  );
  await shot(b, "error");
  await go(b, base + "?meet=private", "Private");
  await a.waitForFunction(
    () => document.querySelectorAll("#rows>div").length === 1,
  );
  assert.equal(await a.locator(".guest").count(), 0);
  assert.equal(await b.locator(".guest").count(), 0);
  await go(a, base + "?meet=online", "PublicA");
  await go(b, base + "?meet=online", "PublicB");
  await a.waitForFunction(() =>
    document.querySelector("#rows").textContent.includes("PublicB"),
  );
  assert.equal(await b.inputValue("#activity"), "Off");
  assert.equal(
    await a.innerText("#shareRoom strong"),
    await b.innerText("#shareRoom strong"),
  );
  await go(a, base + "?meet=private", "Host");
  const pub = await a.innerText("#shareRoom strong");
  assert.notEqual(pub, key);
  await go(b, base + "?meet=join#" + pub, "Guest");
  for (let i = 0; i < 6; i++) {
    const s = new WS("ws://127.0.0.1:4182/meet", { origin: base.slice(0, -1) });
    peers.push(s);
    await once(s, "open");
    s.send(JSON.stringify([pub, "Sim" + i, i % 2 ? "cycle" : "moto"]));
    const hello = JSON.parse((await once(s, "message"))[0]);
    let seq = 0;
    const timer = setInterval(() => {
      if (s.readyState === 1)
        s.send(
          JSON.stringify([
            i % 2 ? "cycle" : "moto",
            hello.spawn[0],
            hello.spawn[1] + 0.25 * Math.sin(seq++ * 0.2),
            hello.spawn[2],
            0,
            0,
          ]),
        );
    }, 100);
    s.once("close", () => clearInterval(timer));
  }
  await a.waitForFunction(
    () => document.querySelectorAll(".guest").length === 7,
  );
  await a.click("#peopleBtn");
  assert.equal(await a.locator("#rows button").count(), 7);
  await shot(a, "eight");
  await a.locator("#rows button").last().click();
  await a.waitForSelector("#guide:not([hidden])");
  console.log("eight total", await measure(a));
  const ninth = await page();
  await ninth.goto(base + "?meet=join#" + pub);
  await ninth.click("#connect");
  await ninth.waitForFunction(() =>
    document.querySelector("#notice").textContent.includes("Room full"),
  );
  await ninth.close();
  await b.reload();
  await a.waitForFunction(
    () => document.querySelectorAll(".guest").length === 6,
  );
  await b.click("#connect");
  await b.waitForSelector("#online:visible");
  await a.goto(base);
  await a.waitForSelector("#land:enabled");
  await shot(a, "entry-ready");
  await a.click("#land:enabled");
  await a.waitForSelector("#soloTag:visible");
  assert.equal(await a.locator("#online").count(), 0);
  assert.deepEqual(errors, []);
  console.log("discovery passed");
} finally {
  for (const s of peers) s.close();
  await browser.close();
}
