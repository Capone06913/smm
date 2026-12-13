/* Проверка: 15 с, каждые 250 мс, 1440 и 390.
   Пересечения видимых подписей и облачков, и больше двух человек в круге 50 px. */
import { createRequire } from "module";
import fs from "fs";

const require = createRequire(import.meta.url);
const { chromium } = require("/tmp/node_modules/playwright-core");

const URL = process.env.OFFICE_URL || "http://127.0.0.1:8765/office/index.html";
const MS = 15000;
const STEP = 250;

function shown(el) {
  const cs = getComputedStyle(el);
  if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return false;
  const r = el.getBoundingClientRect();
  return r.width > 1 && r.height > 1;
}

function box(el) {
  const r = el.getBoundingClientRect();
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, t: (el.textContent || "").trim() };
}

function overlap(a, b) {
  return a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
}

async function run(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".ko-person");
  await page.waitForTimeout(400);
  let labelHits = 0;
  let crowdHits = 0;
  let samples = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < MS) {
    const snap = await page.evaluate(() => {
      const visible = (el) => {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return false;
        const r = el.getBoundingClientRect();
        return r.width > 1 && r.height > 1;
      };
      const pack = (el) => {
        const r = el.getBoundingClientRect();
        return { l: r.left, r: r.right, t: r.top, b: r.bottom, name: (el.textContent || "").trim().slice(0, 24) };
      };
      const labels = [...document.querySelectorAll(".ko-zone, .ko-say, .ko-money")].filter(visible).map(pack);
      const people = [...document.querySelectorAll(".ko-person")].map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      return { labels, people };
    });
    samples += 1;
    for (let i = 0; i < snap.labels.length; i++) {
      for (let j = i + 1; j < snap.labels.length; j++) {
        const a = snap.labels[i];
        const b = snap.labels[j];
        const hit = a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1;
        if (hit) labelHits += 1;
      }
    }
    for (let i = 0; i < snap.people.length; i++) {
      let near = 0;
      for (let j = 0; j < snap.people.length; j++) {
        if (i === j) continue;
        const dx = snap.people[i].x - snap.people[j].x;
        const dy = snap.people[i].y - snap.people[j].y;
        if (Math.hypot(dx, dy) < 50) near += 1;
      }
      if (near >= 2) crowdHits += 1;
    }
    await page.waitForTimeout(STEP);
  }
  await page.close();
  return { width, samples, labelHits, crowdHits, errors };
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"]
});
const out = [];
out.push(await run(browser, 1440, 900));
out.push(await run(browser, 390, 844));
await browser.close();
const fails = out.some((r) => r.labelHits || r.crowdHits || r.errors.length);
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync("/tmp/office-overlap-report.json", JSON.stringify(out, null, 2));
process.exit(fails ? 1 : 0);
