// Jumping in sanctuary 1, seen from behind (Berón 2026-11-28: the jump must really carry her): enters the level, walks
// and jumps, runs and jumps, and saves a strip of pictures and how far each jump took her. Dev server: npx vite.
// Usage: node tools/figuras/salto-s1.mjs [url] [outdir]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("/opt/node-tools/node_modules/playwright");
const url = process.argv[2] ?? "http://localhost:5199/";
const out = process.argv[3] ?? "/tmp";
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ ...devices["iPhone 13"], isMobile: false, hasTouch: false });
p.on("pageerror", (e) => console.log("PAGEERR", e.message));
await p.goto(`${url}?prueba`);
await p.locator("button", { hasText: "1 · Santuario Terrestre" }).locator("xpath=following-sibling::button[1]").click();
await p.waitForFunction(() => !!window.codeshipS1, null, { timeout: 180_000 });
await p.waitForTimeout(5000);
const pos = () => p.evaluate(() => ({ ...window.codeshipS1.body, jumpT: window.codeshipS1.jumpT }));
await p.evaluate(() => window.codeshipS1.setView(0, 0.15, true, 4.5));
console.log("start", await pos());
for (const [name, run] of [["andando", false], ["corriendo", true]]) {
  const a = await pos();
  await p.keyboard.down("KeyW");
  if (run) await p.keyboard.down("ShiftLeft");
  await p.waitForTimeout(600);
  const before = await pos();
  await p.keyboard.press("Space");
  for (let i = 0; i < 5; i++) {
    await p.waitForTimeout(150);
    await p.screenshot({ path: `${out}/salto-${name}-${i}.png` });
  }
  await p.keyboard.up("KeyW");
  if (run) await p.keyboard.up("ShiftLeft");
  await p.waitForTimeout(800);
  const after = await pos();
  console.log(name, "from", a.z.toFixed(2), "take-off", before.z.toFixed(2), "landed", after.z.toFixed(2), "y", before.y, after.y);
}
await b.close();
