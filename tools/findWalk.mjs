import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const base = "http://127.0.0.1:4182/";
const recovery = process.argv.includes("--recovery");
const output = recovery ? "data/review31" : "data/find";
const errors = [];
async function open() {
  const p = await browser.newPage({ viewport: { width: 800, height: 530 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(60000);
  await p.goto(base);
  await p.waitForSelector("#entry");
  return p;
}
const shot = (p, n) => p.screenshot({ path: output + "-" + n + ".png" });
const snap = (p) => p.screenshot({ type: "jpeg", quality: 78 });
try {
  const [a, b] = await Promise.all([open(), open()]);
  await a.waitForSelector("#land:enabled");
  await shot(a, "entry");
  const screen = await browser.newPage();
  await screen.setContent('<canvas width="1600" height="530"></canvas>');
  await screen.evaluate(() => {
    const canvas = document.querySelector("canvas");
    window.draw = async (pair) =>
      Promise.all(
        pair.map(async (s, i) => {
          const im = new Image();
          im.src = "data:image/jpeg;base64," + s;
          await im.decode();
          canvas.getContext("2d").drawImage(im, 800 * i, 0);
        }),
      );
    window.rec = new MediaRecorder(canvas.captureStream(18), {
      mimeType: "video/webm;codecs=vp8",
      videoBitsPerSecond: 4500000,
    });
    window.parts = [];
    rec.ondataavailable = (e) => parts.push(e.data);
  });
  const capture = async () => {
    const pair = await Promise.all([snap(a), snap(b)]);
    await screen.evaluate(
      (pair) => window.draw(pair),
      pair.map((x) => x.toString("base64")),
    );
  };
  await capture();
  await screen.evaluate(() => rec.start(500));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let running = true,
    interval = 250;
  const recording = (async () => {
    while (running) {
      await capture().catch((error) =>
        console.warn("Frame skipped", error.message),
      );
      await wait(interval);
    }
  })();
  if (recovery) {
    const health = await (await fetch(base + "health")).json();
    await a.goto(base + "health");
    await b.goto(health.lan + "/health");
    await wait(1600);
    await b.addInitScript(() => {
      const W = window.WebSocket;
      window.WebSocket = class extends W {
        constructor(...args) {
          super(...args);
          if (args[0].endsWith("/meet")) window.testSocket = this;
        }
      };
    });
    await Promise.all([
      a.goto(base + "?meet=online"),
      b.goto(health.lan + "/?meet=online"),
    ]);
    await a.fill("#alias", "Aline");
    await b.fill("#alias", "Kato");
    await wait(1000);
    await Promise.all([a.click("#connect"), b.click("#connect")]);
    for (const p of [a, b])
      await p.waitForFunction(() =>
        document.querySelector("#online b").innerText.includes("online"),
      );
    assert.equal(
      await a.innerText("#shareRoom strong"),
      await b.innerText("#shareRoom strong"),
    );
    await a.click("#peopleBtn");
    await a.waitForFunction(() =>
      document.querySelector("#rows").textContent.includes("Kato"),
    );
    await wait(1600);
    await b.evaluate(() => testSocket.close());
    await b.waitForSelector("#meet:visible");
    await wait(1600);
    await b.click("#connect");
    await b.waitForSelector("#peopleBtn:visible");
    await wait(1800);
    await a.goto(base);
    await a.waitForSelector("#entry");
  }
  await a.click('a[href="/?meet=private"]');
  await a.selectOption("#modeChoice", "find");
  await shot(a, "mode");
  await a.fill("#alias", "Aline");
  await a.click("#connect");
  await a.waitForSelector("#round:visible");
  await a.click("#inviteMatch");
  const link = await a.inputValue("#shareRoom input");
  await a.click("#closeShare");
  await b.goto(link);
  await b.fill("#alias", "Kato");
  await b.click("#connect");
  await b.waitForSelector("#round:visible");
  await shot(a, "lobby");
  const start = async () => {
    await a.click("#ready");
    await b.click("#ready");
    await a.waitForSelector("#begin:enabled");
    await shot(a, round === 1 ? "ready" : "rematch");
    await a.click("#begin");
    await a.waitForSelector("#hunt:visible");
    await shot(a, "roles" + round);
  };
  let round = 1;
  const phase = async (p, name) =>
    p.waitForFunction((n) => document.body.dataset.hunt === n, name, {
      timeout: 370000,
    });
  await start();
  await phase(a, "Hiding");
  await shot(b, "locked");
  await a.keyboard.down("w");
  await wait(900);
  await a.keyboard.up("w");
  await a.keyboard.down("s");
  await wait(900);
  await a.keyboard.up("s");
  await shot(a, "hide");
  console.log("hiding");
  await phase(b, "Searching");
  await shot(b, "clue");
  await b.keyboard.down("w");
  await wait(1050);
  await b.keyboard.up("w");
  await b.keyboard.down("s");
  await wait(500);
  await b.keyboard.up("s");
  await b.waitForSelector("#hunt progress:visible");
  await shot(b, "capture");
  await phase(a, "Results");
  await shot(a, "results");
  console.log(await a.innerText("#round"));
  assert.match(await a.innerText("#round"), /Seekers win/);
  round++;
  await start();
  await phase(b, "Hiding");
  await b.keyboard.down("w");
  await wait(2300);
  await b.keyboard.up("w");
  await b.keyboard.down("s");
  await wait(1300);
  await b.keyboard.up("s");
  await shot(b, "rotate");
  await phase(a, "Searching");
  await a.setViewportSize({ width: 390, height: 844 });
  await shot(a, "mobile");
  await a.setViewportSize({ width: 800, height: 530 });
  console.log("survival");
  interval = 1800;
  await phase(a, "Results");
  interval = 250;
  await shot(a, "survival");
  await wait(2200);
  assert.match(await a.innerText("#round"), /Hider wins/);
  console.log(await a.innerText("#round"));
  await a.click("#toLobby");
  await a.click("#toFree");
  await b.waitForSelector("#peopleBtn:visible");
  running = false;
  await recording;
  const movie = await screen.evaluate(async () => {
    await new Promise((ok) => {
      rec.onstop = ok;
      rec.stop();
    });
    const blob = new Blob(parts, { type: "video/webm" });
    const vid = document.createElement("video");
    vid.src = URL.createObjectURL(blob);
    vid.muted = true;
    vid.playbackRate = 12;
    await vid.play();
    await new Promise((ok, fail) => {
      vid.onended = ok;
      vid.onerror = fail;
    });
    return [
      vid.currentTime,
      vid.getVideoPlaybackQuality().totalVideoFrames,
      await new Promise((ok) => {
        const reader = new FileReader();
        reader.onload = () => ok(reader.result.split(",")[1]);
        reader.readAsDataURL(blob);
      }),
    ];
  });
  console.log("video", movie[0], movie[1]);
  writeFileSync(output + ".webm", Buffer.from(movie[2], "base64"));
  assert(movie[1] > 10);
  assert.deepEqual(errors, []);
  console.log("walk passed");
} finally {
  await browser.close();
}
