import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const base = "http://127.0.0.1:4182/?meet&ride&activity=off";
const errors = [];
async function open(name, url, vehicle) {
  const p = await browser.newPage({ viewport: { width: 800, height: 530 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().split("#")[0].slice(0, 100));
  });
  p.setDefaultTimeout(18000);
  await p.goto(url);
  await p.fill("#meet input", name);
  await p.selectOption("#meet select", vehicle);
  await p.click("#meet button");
  await p.waitForSelector("#online b:not(:empty)");
  await p.waitForFunction(() =>
    document.querySelector("#online b").textContent.includes("online"),
  );
  await p.keyboard.press("c");
  return p;
}
const snap = async (p) => p.screenshot({ type: "jpeg", quality: 78 });
try {
  const a = await open("Aline", base, "cycle");
  const link = await a.inputValue("#online input");
  const b = await open("Kato", link, "moto");
  await a.waitForSelector(".guest[data-vehicle=moto]");
  await b.waitForSelector(".guest[data-vehicle=cycle]");
  await a.waitForTimeout(1200);
  const tag = await a.innerText(".guest");
  assert(tag.startsWith("Kato #"));
  const pos = (p) => p.getAttribute(".guest", "data-z").then(Number);
  const initial = await pos(a);
  const dots = (p) =>
    p.evaluate(() => {
      const data = document
        .querySelector("#map")
        .getContext("2d")
        .getImageData(0, 0, 360, 360).data;
      let count = 0,
        z = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i] === 250 && data[i + 1] === 70 && data[i + 2] === 218) {
          count++;
          z += Math.floor((i % 1440) / 4);
        }
      return [count, z / count];
    });
  const first = await dots(a);
  console.log("pair", tag, initial, first);
  assert(first[0] > 0);
  const frames = await a.evaluate(async () => {
    let last = performance.now(),
      ms = [];
    for (let i = 0; i < 120; i++) {
      await new Promise(requestAnimationFrame);
      const t = performance.now();
      ms.push(t - last);
      last = t;
    }
    ms.sort((x, y) => x - y);
    return [ms[59], ms[113], ms[118]];
  });
  console.log("pair frames", frames);
  await Promise.all([
    a.screenshot({ path: "data/pair-a.png" }),
    b.screenshot({ path: "data/pair-b.png" }),
  ]);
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
  const film = async (ms) => {
    const end = Date.now() + ms;
    do {
      await capture();
    } while (Date.now() < end);
  };
  await film(800);
  const start = Date.now();
  await b.keyboard.down("d");
  await b.keyboard.down("w");
  await a.waitForFunction(
    (z) => Math.abs(+document.querySelector(".guest").dataset.z - z) > 0.015,
    initial,
  );
  console.log("input to remote ms", Date.now() - start);
  await film(250);
  await b.keyboard.up("d");
  await film(400);
  await b.keyboard.up("w");
  await b.keyboard.down("s");
  await film(850);
  await b.keyboard.up("s");
  const next = await dots(a);
  console.log("marker", next, await pos(a));
  assert(
    Math.abs(next[1] - first[1]) > 0.2 && (await a.innerText(".guest")) === tag,
  );
  await a.keyboard.down("w");
  await film(900);
  await a.keyboard.up("w");
  await a.keyboard.down("s");
  await film(600);
  await a.keyboard.up("s");
  await b.keyboard.down("d");
  await film(2150);
  await b.keyboard.up("d");
  await b.keyboard.down("w");
  await a.keyboard.down("w");
  await film(1750);
  await b.keyboard.up("w");
  await a.keyboard.up("w");
  await film(700);
  const movie = await screen.evaluate(async () => {
    await new Promise((ok) => {
      rec.onstop = ok;
      rec.stop();
    });
    const blob = new Blob(parts, { type: "video/webm" });
    const vid = document.createElement("video");
    vid.src = URL.createObjectURL(blob);
    vid.muted = true;
    vid.playbackRate = 4;
    await vid.play();
    await new Promise((ok) => (vid.onended = ok));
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
  writeFileSync("data/pair.webm", Buffer.from(movie[2], "base64"));
  assert(movie[1] > 10);
  const c = await open("Solo", base, "cycle");
  assert.equal(await c.locator(".guest").count(), 0);
  assert.match(await a.innerText("#online b"), /^2 online/);
  await b.close();
  await a.waitForFunction(
    () =>
      document.querySelector("#online b").textContent.startsWith("1 online") &&
      !document.querySelector(".guest"),
  );
  assert.deepEqual(errors, []);
  console.log("pair passed");
} finally {
  await browser.close();
}
