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
  let coverHits = 0;
  let crowdHits = 0;
  let samples = 0;
  let incomeAt4 = null;
  let leadsAt15 = null;
  let sawWorkZone = false;
  const t0 = Date.now();
  while (Date.now() - t0 < MS) {
    const elapsed = Date.now() - t0;
    const snap = await page.evaluate(() => {
      const visible = (el) => {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return false;
        const r = el.getBoundingClientRect();
        return r.width > 1 && r.height > 1;
      };
      const pack = (el) => {
        const r = el.getBoundingClientRect();
        return { l: r.left, r: r.right, t: r.top, b: r.bottom, name: (el.textContent || "").trim().slice(0, 24), money: el.classList.contains("ko-money"), zone: el.classList.contains("ko-zone") };
      };
      const labels = [...document.querySelectorAll(".ko-zone, .ko-say, .ko-money")].filter(visible).map(pack);
      const scene = [...document.querySelectorAll(".ko-furn, .ko-person")].filter(visible).map(pack);
      const people = [...document.querySelectorAll(".ko-person")].map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      const income = parseInt((document.querySelector("[data-income]").textContent || "0").replace(/\D/g, ""), 10) || 0;
      const leads = parseInt(document.querySelector("[data-leads]").textContent || "0", 10) || 0;
      const zones = [...document.querySelectorAll(".ko-zone")].filter(visible).map((el) => el.textContent.trim());
      return { labels, scene, people, income, leads, zones };
    });
    samples += 1;
    if (elapsed >= 4000 && incomeAt4 == null) incomeAt4 = snap.income;
    if (elapsed >= 14500) leadsAt15 = snap.leads;
    if (snap.zones.indexOf("Рабочая зона") >= 0) sawWorkZone = true;
    const hit = (a, b) => a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1;
    for (let i = 0; i < snap.labels.length; i++) {
      for (let j = i + 1; j < snap.labels.length; j++) {
        if (hit(snap.labels[i], snap.labels[j])) labelHits += 1;
      }
      if (!snap.labels[i].zone) continue;
      for (let k = 0; k < snap.scene.length; k++) {
        if (hit(snap.labels[i], snap.scene[k])) coverHits += 1;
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
  return { width, samples, labelHits, coverHits, crowdHits, incomeAt4, leadsAt15, sawWorkZone, errors };
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"]
});
const out = [];
out.push(await run(browser, 1440, 900));
out.push(await run(browser, 390, 844));
await browser.close();
const fails = out.some((r) => r.labelHits || r.coverHits || r.crowdHits || r.errors.length || !(r.incomeAt4 > 0) || !(r.leadsAt15 >= 3) || (r.width === 390 && !r.sawWorkZone));
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync("/tmp/office-overlap-report.json", JSON.stringify(out, null, 2));
process.exit(fails ? 1 : 0);
