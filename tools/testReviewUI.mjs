import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(45000);
  await p.goto("http://127.0.0.1:4183/");
  await p.waitForSelector("#land:enabled");
  await p.screenshot({ path: "data/review-home.png" });
  await p.getByText("My profile", { exact: true }).tap();
  await p.getByText("Start guest profile").tap();
  await p.locator("#profile summary").tap();
  await p
    .getByLabel("Report details")
    .fill("Automated local UI check. No action required.");
  await p.getByText("Submit report").tap();
  const receipt = await p.getByText(/Feedback .* Open/).textContent();
  console.log(receipt);
  await p.screenshot({ path: "data/review-ticket.png" });
  await p.tap("#closeProfile");
  await p.tap("#quickTrial");
  await p.waitForSelector("#modeChoice");
  assert.equal(await p.inputValue("#modeChoice"), "trial");
  await p.tap("#connect");
  await p.waitForSelector("#round[open]");
  await p.screenshot({ path: "data/review-mobile.png" });
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log("Touch support and trial launch passed");
} finally {
  await browser.close();
}
