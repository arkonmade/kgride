import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const base = "http://127.0.0.1:4182/";
const errors = [];
async function open() {
  const p = await browser.newPage({ viewport: { width: 800, height: 530 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(25000);
  await p.goto(base);
  await p.waitForSelector("#entry");
  return p;
}
const shot = (p, n) => p.screenshot({ path: "data/discover-" + n + ".png" });
const join = async (p, name, v) => {
  await p.fill("#alias", name);
  await p.selectOption("#rideChoice", v);
  await p.click("#connect");
  await p.waitForFunction(() =>
    document.querySelector("#online b").innerText.includes("online"),
  );
  await p.keyboard.press("c");
};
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
  const film = async (ms) => {
    const end = Date.now() + ms;
    do {
      await capture();
    } while (Date.now() < end);
  };
  await film(750);
  await a.click('a[href="/?meet=private"]');
  await a.waitForSelector("#alias");
  await film(550);
  await join(a, "Aline", "cycle");
  await a.click("#inviteBtn");
  const link = await a.inputValue("#shareRoom input");
  if (link) assert(!/localhost|127\.0\.0\.1/.test(link));
  await shot(a, "invite");
  await film(800);
  await b.click('a[href="/?meet=join"]');
  await b.fill("#code", link || (await a.innerText("#shareRoom strong")));
  await film(650);
  await a.click("#closeShare");
  const t0 = Date.now();
  await join(b, "Kato", "moto");
  await film(1400);
  const dots = (p) =>
    p.evaluate(() => {
      const data = document
        .querySelector("#map")
        .getContext("2d")
        .getImageData(0, 0, 360, 360).data;
      let sx = 0,
        sz = 0,
        count = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i] === 255 && data[i + 1] === 229 && data[i + 2] === 114) {
          sx += (i / 4) % 360;
          sz += Math.floor(i / 1440);
          count++;
        }
      return count ? [sx / count, sz / count] : null;
    });
  for (const [p, v] of [
    [a, "moto"],
    [b, "cycle"],
  ]) {
    await p.waitForSelector(".guest[data-vehicle=" + v + "]");
    assert.match(await p.innerText("#online b"), /2 online/);
    await shot(p, v);
    await p.click("#peopleBtn");
    await p.waitForSelector("#rows small:not(:empty)");
    await shot(p, v + "-roster");
    await film(500);
    await p.click("#rows button");
    await p.waitForSelector("#guide:not([hidden])");
  }
  console.log("locate ms", Date.now() - t0, await a.innerText("#guide"));
  await film(800);
  await shot(a, "guide");
  const initial = await a.getAttribute(".guest", "data-z");
  const markers = await Promise.all([dots(a), dots(b)]);
  assert(markers.every(Boolean));
  const stamp = Date.now();
  await b.keyboard.down("w");
  await a.waitForFunction(
    (z) => document.querySelector(".guest").dataset.z !== z,
    initial,
  );
  console.log("delay", Date.now() - stamp);
  await film(500);
  await b.keyboard.up("w");
  await b.keyboard.down("s");
  await film(500);
  await b.keyboard.up("s");
  await b.keyboard.down("d");
  await film(2170);
  await b.keyboard.up("d");
  await b.keyboard.down("w");
  await film(550);
  await b.keyboard.up("w");
  await a.keyboard.down("w");
  await film(2550);
  await a.keyboard.up("w");
  await shot(a, "follow");
  await a.keyboard.down("s");
  await b.keyboard.down("s");
  await film(950);
  await a.keyboard.up("s");
  await b.keyboard.up("s");
  console.log("tracking", await a.innerText("#guide"));
  for (const [i, p] of [a, b].entries()) {
    assert.notDeepEqual(await dots(p), markers[i]);
    assert.match(await p.innerText("#online b"), /2 online/);
  }
  await b.click("#peopleBtn");
  await b.click("#returnPoint");
  await film(850);
  await b.click("#peopleBtn");
  await b.click("#roster a");
  await a.waitForFunction(
    () =>
      document.querySelector("#online b").innerText.includes("1 online") &&
      !document.querySelector(".guest") &&
      document.querySelector("#guide").hidden,
  );
  await film(1000);
  await shot(a, "departure");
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
  writeFileSync("data/discover.webm", Buffer.from(movie[2], "base64"));
  assert(movie[1] > 10);
  assert.deepEqual(errors, []);
  console.log("pair passed");
} finally {
  await browser.close();
}
