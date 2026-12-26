import { chromium } from "playwright-core";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
const python =
  process.platform === "win32"
    ? spawnSync("py", ["-c", "import sys;print(sys.executable)"], {
        encoding: "utf8",
      }).stdout.trim()
    : "python3";
const script = "tools/private_preview.py";
for (const args of [
  ["--bind", "0.0.0.0"],
  ["--bind", "192.168.1.20"],
  ["--bind", "192.168.1.20", "--allow", "8.8.8.8"],
  ["--bind","127.0.0.1","--allow","192.168.1.2"],
]) {
  const test = spawnSync(python, [script, ...args], { timeout: 5000 });
  assert(test.status > 0);
}
for (const diagnostic of [false, true]) {
  const port = diagnostic ? 4191 : 4189;
  const url = "http://127.0.0.1:" + port + "/";
  const host = spawn(
    python,
    [
      script,
      "--port",
      String(port),
      ...(diagnostic ? ["--review"] : []),
    ],
    { windowsHide: true, stdio: ["ignore", "pipe", "inherit"] },
  );
  try {
    await Promise.race([
      once(host.stdout, "data"),
      once(host, "exit").then(() => {
        throw Error("preview unavailable");
      }),
    ]);
    assert.equal((await fetch(url + "docs/PROJECT_STATUS.md")).status, 404);
    assert.equal((await fetch(url + "data/")).status, 404);
    for (const channel of ["msedge", "chrome"]) {
      const b = await chromium.launch({
        channel,
        args: ["--enable-unsafe-swiftshader"],
      });
      try {
        const p = await b.newPage({ viewport: { width: 980, height: 640 } });
        const errors = [],
          outbound = [];
        p.on("pageerror", (e) => errors.push(e.message));
        p.on("request", (r) => {
          if (r.method() !== "GET" || !r.url().startsWith(url))
            outbound.push(r.url());
        });
        const start = async () => {
          await p.waitForSelector("#land:enabled");
          await p.click("#land");
          await p.waitForSelector('#activity[data-ready="true"]', {
            state: "attached",
          });
          await p.keyboard.down("w");
          await p.waitForTimeout(3000);
          await p.keyboard.up("w");
          assert(Number(await p.innerText("#speed")) > 0);
          await p.keyboard.press("Escape");
          await p.waitForSelector("#menu:visible");
        };
        if (!diagnostic) {
          await p.goto(url);
          await start();
          assert.equal(await p.locator("#exportDiagnostics").count(), 0);
        }
        if (diagnostic) {
          await p.goto(url + "?diagnose=1");
          await p.waitForSelector("#land:enabled");
          await p.waitForTimeout(500);
          await p.reload();
          await start();
          await p.selectOption("#quality", "adaptive");
          await p.screenshot({ path: "data/68-" + channel + ".png" });
          const download = p.waitForEvent("download");
          await p.click("#exportDiagnostics");
          const raw = readFileSync(await (await download).path(), "utf8");
          const d = JSON.parse(raw);
          assert(
            !/https?:|127\.0|userAgent|location|@|center|street|latitude/i.test(
              raw,
            ),
          );
          assert.equal(d.loading.kind, "reload");
          assert.equal(d.tiles.errors, 0);
          assert(
            d.loading.previousReadyMs > 0 &&
              d.loading.readyMs > 0 &&
              d.loading.rideMs > 0,
          );
          assert(
            d.framesMs.n > 50 &&
              d.peak.cars > 0 &&
              d.activityMs.n > 0 &&
              d.current.textures > 0,
          );
          assert.equal(d.graphics, "adaptive");
          assert(d.browser.startsWith(channel === "chrome" ? "Chrome" : "Edg"));
          writeFileSync("data/68-" + channel + ".json", raw);
          console.log(JSON.stringify(d));
        }
        if (diagnostic) {
          let tries = 0;
          await p.route("**/world/-1_0.json", (r) =>
            ++tries === 1 ? r.fulfill({ status: 503 }) : r.continue(),
          );
          await p.goto(url + "?diagnose=1");
          await p.getByText(/Retrying/).waitFor();
          await start();
          const retryFile = p.waitForEvent("download");
          await p.click("#exportDiagnostics");
          const recovered = JSON.parse(
            readFileSync(await (await retryFile).path(), "utf8"),
          );
          assert(recovered.tiles.errors >= 1 && recovered.tiles.retrying === 0);
          console.log("Recovered tile failures", recovered.tiles.errors);
          await p.goto(url);
          await start();
          assert.equal(await p.locator("#exportDiagnostics").count(), 0);
        }
        assert.deepEqual(errors, []);
        assert.deepEqual(outbound, []);
        console.log(
          diagnostic ? "review" : "RC2",
          channel,
          b.version(),
          "passed",
        );
      } finally {
        await b.close();
      }
    }
  } finally {
    host.kill();
  }
}
