import { chromium } from "playwright";

const URL = process.argv[2] || "http://127.0.0.1:3000";

async function readCounter(page) {
  const text = await page.locator("section span.text-\\[42px\\]").innerText();
  return Number.parseInt(text, 10);
}

async function waitSettled(page, ms = 400) {
  await page.waitForTimeout(ms);
}

/** Dispatch real PointerEvents on the mala button (touch-type). */
async function pointerGesture(page, pullPx) {
  await page.evaluate(async (pullPx) => {
    const el = document.querySelector('button[aria-label*="Count japa"]');
    if (!el) throw new Error("Mala button not found");
    const rect = el.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const fire = (type, clientX, clientY) => {
      el.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          pointerType: "touch",
          isPrimary: true,
          clientX,
          clientY,
          buttons: type === "pointerup" || type === "pointercancel" ? 0 : 1,
        }),
      );
    };

    fire("pointerdown", x, y);
    const steps = Math.max(1, Math.round(pullPx / 6));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      fire("pointermove", x, y + pullPx * t);
      await new Promise((r) => setTimeout(r, 16));
    }
    fire("pointerup", x, y + pullPx);
  }, pullPx);
}

async function mouseGesture(page, pullPx) {
  const button = page.getByRole("button", { name: /Count japa/i });
  const box = await button.boundingBox();
  if (!box) throw new Error("Mala button has no box");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  if (pullPx > 0) await page.mouse.move(x, y + pullPx, { steps: Math.max(4, Math.round(pullPx / 6)) });
  await page.waitForTimeout(50);
  await page.mouse.up();
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });

  console.log(`\n=== Mala gesture test @ ${URL} ===\n`);
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForSelector('button[aria-label*="Count japa"]', { timeout: 20000 });

  const hint = await page.locator("text=Tap the bead").first().textContent().catch(() => "(missing)");
  console.log("Hint:", hint?.trim());
  console.log("Initial counter:", await readCounter(page));

  const cases = [
    { label: "wiggle 28px", pull: 28, expectDelta: 0 },
    { label: "tap 0px", pull: 0, expectDelta: 1 },
    { label: "pull 72px", pull: 72, expectDelta: 1 },
    { label: "wiggle 20px", pull: 20, expectDelta: 0 },
  ];

  const inputs = [
    { name: "mouse", run: (p, pull) => mouseGesture(p, pull) },
    { name: "touch-pointer", run: (p, pull) => pointerGesture(p, pull) },
  ];

  const failures = [];

  for (const input of inputs) {
    console.log(`\n-- ${input.name} --`);
    for (const c of cases) {
      const before = await readCounter(page);
      await input.run(page, c.pull);
      await waitSettled(page, 550);
      const after = await readCounter(page);
      const delta = after - before;
      const ok = delta === c.expectDelta;
      console.log(`${ok ? "PASS" : "FAIL"} ${c.label}: ${before} -> ${after} (Δ${delta}, want Δ${c.expectDelta})`);
      if (!ok) failures.push({ input: input.name, ...c, before, after, delta });
    }
  }

  await browser.close();
  console.log(failures.length ? `\n${failures.length} failure(s)` : "\nAll gesture checks passed");
  process.exit(failures.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});