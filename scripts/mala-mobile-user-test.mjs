/**
 * Closest to real phone use: Playwright iPhone + locator.tap() / dragTo().
 */
import { chromium, devices } from "playwright";

const URL = process.argv[2] || "https://sadhna-sanctum.vercel.app/";

async function readCounter(page) {
  const text = await page.locator("section .tabular-nums").first().innerText();
  return Number.parseInt(text, 10);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ ...devices["iPhone 13"] });

  console.log(`\n=== Real user simulation (iPhone) @ ${URL} ===\n`);
  await page.goto(URL, { waitUntil: "networkidle" });
  const bead = page.getByRole("button", { name: /Count japa/i });
  await bead.waitFor();

  const check = async (name, wantDelta, run) => {
    const before = await readCounter(page);
    await run();
    await page.waitForTimeout(650);
    const after = await readCounter(page);
    const d = after - before;
    const ok = d === wantDelta;
    console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${before}→${after} (Δ${d}, want Δ${wantDelta})`);
    return ok;
  };

  const box = await bead.boundingBox();
  if (!box) throw new Error("no bead box");
  const cx = box.width / 2;
  const cy = box.height / 2;

  const results = [];

  results.push(
    await check("Thumb tap (center)", 1, async () => {
      await bead.tap({ position: { x: cx, y: cy } });
    }),
  );

  results.push(
    await check("Second thumb tap", 1, async () => {
      await bead.tap({ position: { x: cx, y: cy } });
    }),
  );

  results.push(
    await check("Small drag ~22px (should not count)", 0, async () => {
      await bead.hover({ position: { x: cx, y: cy } });
      await page.mouse.down();
      await page.mouse.move(box.x + cx, box.y + cy + 22, { steps: 6 });
      await page.mouse.up();
    }),
  );

  results.push(
    await check("Full pull ~68px (should count)", 1, async () => {
      await bead.hover({ position: { x: cx, y: cy } });
      await page.mouse.down();
      await page.mouse.move(box.x + cx, box.y + cy + 68, { steps: 14 });
      await page.waitForTimeout(80);
      await page.mouse.up();
    }),
  );

  results.push(
    await check("Half pull ~42px (should not count)", 0, async () => {
      await bead.hover({ position: { x: cx, y: cy } });
      await page.mouse.down();
      await page.mouse.move(box.x + cx, box.y + cy + 42, { steps: 10 });
      await page.mouse.up();
    }),
  );

  await browser.close();
  const bad = results.filter((r) => !r).length;
  console.log(bad ? `\n${bad} failed` : "\nAll realistic user checks passed");
  process.exit(bad ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});