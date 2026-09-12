/**
 * Capture short UI clips as PNG frame sequences for BriefingRoom presentation GIFs.
 * Run: node docs/scripts/capture-gifs.mjs
 * Requires: npx playwright (browsers), app on http://127.0.0.1:3000
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../gifs");
const BASE = "http://127.0.0.1:3000";
const VIEW = { width: 1280, height: 800 };

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function clearDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

async function shootFrames(page, dir, count, intervalMs, shot) {
  await clearDir(dir);
  for (let i = 0; i < count; i += 1) {
    await shot(page, i);
    const file = path.join(dir, `f${String(i).padStart(3, "0")}.png`);
    await page.screenshot({ path: file, type: "png" });
    if (i < count - 1) await sleep(intervalMs);
  }
}

async function captureBriefing(page) {
  const dir = path.join(ROOT, "frames-01-briefing");
  await page.goto(BASE + "/");
  await page.waitForSelector("text=종합 시그널");
  // Focus main cards area via scroll
  await page.locator("text=종합 시그널").scrollIntoViewIfNeeded();
  await shootFrames(page, dir, 12, 180, async (p, i) => {
    // subtle pan: scroll main a bit
    await p.evaluate((n) => {
      const main = document.querySelector("main");
      if (main) main.scrollTop = 80 + n * 18;
    }, i);
  });
  // Crop-friendly: also save element-only sequence
  const elDir = path.join(ROOT, "frames-01-briefing-el");
  await clearDir(elDir);
  const cards = page.locator("text=종합 시그널").locator("xpath=ancestor::div[contains(@class,'grid')][1]");
  for (let i = 0; i < 8; i += 1) {
    await cards.screenshot({
      path: path.join(elDir, `f${String(i).padStart(3, "0")}.png`),
    });
    await sleep(200);
  }
}

async function captureEvidence(page) {
  const dir = path.join(ROOT, "frames-02-evidence");
  await page.goto(BASE + "/");
  await page.waitForSelector("text=근거 하이라이트");
  await page.locator("text=근거 하이라이트").scrollIntoViewIfNeeded();
  await sleep(300);
  const block = page.locator("text=근거 하이라이트").locator("xpath=ancestor::div[contains(@class,'rounded')][1]");
  await clearDir(dir);
  const clicks = ["전체", "호재", "악재", "호재", "전체"];
  let idx = 0;
  for (const label of clicks) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await sleep(250);
    for (let j = 0; j < 3; j += 1) {
      await block.screenshot({
        path: path.join(dir, `f${String(idx).padStart(3, "0")}.png`),
      });
      idx += 1;
      await sleep(160);
    }
  }
}

async function captureScenario(page) {
  const dir = path.join(ROOT, "frames-03-scenario");
  await page.goto(BASE + "/");
  await page.waitForSelector("text=비중 / 시나리오 시뮬");
  await page.locator("text=비중 / 시나리오 시뮬").scrollIntoViewIfNeeded();
  await sleep(300);
  const block = page.locator("text=비중 / 시나리오 시뮬").locator("xpath=ancestor::div[contains(@class,'rounded')][1]");
  await clearDir(dir);
  const slider = page.getByRole("slider").nth(0); // allocation
  const values = [20, 28, 35, 42, 35, 30];
  let idx = 0;
  for (const v of values) {
    await slider.fill(String(v));
    await sleep(200);
    for (let j = 0; j < 2; j += 1) {
      await block.screenshot({
        path: path.join(dir, `f${String(idx).padStart(3, "0")}.png`),
      });
      idx += 1;
      await sleep(120);
    }
  }
}

async function captureFactbot(page) {
  const dir = path.join(ROOT, "frames-04-factbot");
  await page.goto(BASE + "/");
  await page.waitForSelector("text=T-Bot");
  const aside = page.locator("text=팩트폭격").locator("xpath=ancestor::aside[1]");
  await clearDir(dir);
  // idle frames
  for (let i = 0; i < 3; i += 1) {
    await aside.screenshot({
      path: path.join(dir, `f${String(i).padStart(3, "0")}.png`),
    });
    await sleep(200);
  }
  await page.getByRole("button", { name: "지금 들어가면 고점이야?" }).click();
  // capture typing / reply
  for (let i = 3; i < 14; i += 1) {
    await aside.screenshot({
      path: path.join(dir, `f${String(i).padStart(3, "0")}.png`),
    });
    await sleep(180);
  }
}

async function capturePortfolio(page) {
  const dir = path.join(ROOT, "frames-05-portfolio");
  await page.goto(BASE + "/portfolio");
  await page.waitForSelector("text=내 AI 포트폴리오");
  await sleep(400);
  const main = page.getByRole("main");
  await clearDir(dir);
  let idx = 0;
  for (let i = 0; i < 4; i += 1) {
    await main.screenshot({
      path: path.join(dir, `f${String(idx).padStart(3, "0")}.png`),
    });
    idx += 1;
    await sleep(200);
  }
  await page.getByRole("button", { name: "AI 리밸런싱 추천 받기" }).click();
  // wait for result while capturing
  for (let i = 0; i < 16; i += 1) {
    await main.screenshot({
      path: path.join(dir, `f${String(idx).padStart(3, "0")}.png`),
    });
    idx += 1;
    await sleep(250);
    const ready = await page.getByText("건강").count();
    if (ready > 0 && i > 6) break;
  }
  // hold on result
  for (let i = 0; i < 4; i += 1) {
    await main.screenshot({
      path: path.join(dir, `f${String(idx).padStart(3, "0")}.png`),
    });
    idx += 1;
    await sleep(220);
  }
}

async function main() {
  fs.mkdirSync(ROOT, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: 1 });

  console.log("01 briefing…");
  await captureBriefing(page);
  console.log("02 evidence…");
  await captureEvidence(page);
  console.log("03 scenario…");
  await captureScenario(page);
  console.log("04 factbot…");
  await captureFactbot(page);
  console.log("05 portfolio…");
  await capturePortfolio(page);

  await browser.close();
  console.log("Frames ready under", ROOT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
