import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
export async function film(page, name, actions) {
  await page.evaluate(() => {
    const stream = document.querySelector("canvas:not(#map)").captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType: "video/webm;codecs=vp8",
      videoBitsPerSecond: 5000000,
    });
    const chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    window.finish = () =>
      new Promise((resolve) => {
        recorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop());
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(",")[1]);
          reader.readAsDataURL(new Blob(chunks));
        };
        recorder.stop();
      });
    recorder.start(500);
  });
  await actions();
  const bytes = Buffer.from(
    await page.evaluate(() => window.finish()),
    "base64",
  );
  writeFileSync("data/" + (process.argv[2] || "") + name + ".webm", bytes);
  const playback = await page.evaluate(
    async (name) => {
      const v = document.createElement("video");
      v.muted = true;
      v.src = "/data/" + name + ".webm";
      await v.play();
      await new Promise((ok, bad) => {
        v.onended = ok;
        v.onerror = bad;
        setTimeout(() => bad(Error("Playback timeout")), 30000);
      });
      return [v.currentTime, v.getVideoPlaybackQuality().totalVideoFrames];
    },
    (process.argv[2] || "") + name,
  );
  console.log(name, bytes.length, playback);
  assert(playback[0] > 3 && playback[1] > 20);
}
