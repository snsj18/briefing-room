async (page) => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const ROOT = path.join(process.cwd(), "docs/gifs");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clear = (dir) => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
  };
  const shotEl = async (locator, dir, idx) => {
    await locator.screenshot({
      path: path.join(dir, `f${String(idx).padStart(3, "0")}.png`),
    });
  };

  await page.setViewportSize({ width: 1280, height: 800 });
  fs.mkdirSync(ROOT, { recursive: true });
  const results = {};

  // 01 briefing cards
  {
    const dir = path.join(ROOT, "frames-01-briefing-el");
    clear(dir);
    await page.goto("http://127.0.0.1:3000/", { waitUntil: "networkidle" });
    await page.getByText("종합 시그널").first().scrollIntoViewIfNeeded();
    await sleep(400);
    const cards = page
      .locator("div")
      .filter({ hasText: "종합 시그널" })
      .filter({ hasText: "모멘텀 레이더" })
      .first();
    for (let i = 0; i < 10; i++) {
      await page.evaluate((n) => {
        const m = document.querySelector("main");
        if (m) m.scrollBy(0, n === 0 ? 0 : n < 5 ? 12 : -12);
      }, i);
      await sleep(160);
      await shotEl(cards, dir, i);
    }
    results.briefing = fs.readdirSync(dir).length;
  }

  // 02 evidence filter clicks
  {
    const dir = path.join(ROOT, "frames-02-evidence");
    clear(dir);
    await page.getByText("근거 하이라이트").first().scrollIntoViewIfNeeded();
    await sleep(300);
    const block = page
      .locator("div")
      .filter({ hasText: "근거 하이라이트" })
      .filter({ hasText: "호재 근거" })
      .first();
    let idx = 0;
    for (const label of ["전체", "호재", "악재", "호재", "전체"]) {
      await page.getByRole("button", { name: label, exact: true }).click();
      await sleep(280);
      for (let j = 0; j < 3; j++) {
        await shotEl(block, dir, idx++);
        await sleep(140);
      }
    }
    results.evidence = fs.readdirSync(dir).length;
  }

  // 03 scenario slider
  {
    const dir = path.join(ROOT, "frames-03-scenario");
    clear(dir);
    await page
      .getByText("비중 / 시나리오 시뮬")
      .first()
      .scrollIntoViewIfNeeded();
    await sleep(300);
    const block = page
      .locator("div")
      .filter({ hasText: "비중 / 시나리오 시뮬" })
      .filter({ hasText: "투입 금액" })
      .first();
    const slider = page.locator('input[type="range"]').first();
    let idx = 0;
    for (const v of [18, 25, 32, 40, 35, 30]) {
      await slider.evaluate((el, val) => {
        const proto = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          "value"
        );
        proto.set.call(el, String(val));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }, v);
      await sleep(220);
      for (let j = 0; j < 2; j++) {
        await shotEl(block, dir, idx++);
        await sleep(120);
      }
    }
    results.scenario = fs.readdirSync(dir).length;
  }

  // 04 factbot chat
  {
    const dir = path.join(ROOT, "frames-04-factbot");
    clear(dir);
    await page.evaluate(() => window.scrollTo(0, 0));
    const aside = page.locator("aside").filter({ hasText: "T-Bot" }).last();
    let idx = 0;
    for (let i = 0; i < 3; i++) {
      await shotEl(aside, dir, idx++);
      await sleep(180);
    }
    await page.getByRole("button", { name: "지금 들어가면 고점이야?" }).click();
    for (let i = 0; i < 12; i++) {
      await shotEl(aside, dir, idx++);
      await sleep(170);
    }
    results.factbot = fs.readdirSync(dir).length;
  }

  // 05 portfolio rebalance
  {
    const dir = path.join(ROOT, "frames-05-portfolio");
    clear(dir);
    await page.goto("http://127.0.0.1:3000/portfolio", {
      waitUntil: "networkidle",
    });
    await sleep(500);
    const main = page.getByRole("main");
    let idx = 0;
    for (let i = 0; i < 3; i++) {
      await shotEl(main, dir, idx++);
      await sleep(200);
    }
    await page.getByRole("button", { name: "AI 리밸런싱 추천 받기" }).click();
    for (let i = 0; i < 18; i++) {
      await shotEl(main, dir, idx++);
      await sleep(240);
      if (i > 5 && (await page.getByText("건강").count()) > 0) break;
    }
    for (let i = 0; i < 4; i++) {
      await shotEl(main, dir, idx++);
      await sleep(200);
    }
    results.portfolio = fs.readdirSync(dir).length;
  }

  return results;
}
