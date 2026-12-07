// Performance check of the hall inside the mountain (sanctuary 3) on the iPhone 13 view (docs/design/rendimiento-nave.md):
// opens the built game (npx vite build --base=./ && npx vite preview --port 4173), enters sanctuary 3, goes into the
// hall and, at four fixed views, counts the draw calls, triangles, shader programs and textures, the frames per second
// and the CPU time of the frame's parts (render, fauna, the trainers). With --shots it also saves a picture of each view.
// Usage: node tools/rendimiento-nave.mjs [--url http://localhost:4173/] [--shots]
// In the cloud it runs on SwiftShader: its fps and times are only comparable with themselves (before and after a
// change), never with a phone's; the calls and triangles are the phone's.
import { chromium, devices } from "playwright";

const args = process.argv.slice(2);
const url = args.includes("--url") ? args[args.indexOf("--url") + 1] : "http://localhost:4173/";
const shots = args.includes("--shots");
/** What the hall should not pass at any view (2026-12-07, T17: at most 305 calls and 897 000 triangles, from a wall floor). */
const MAX_CALLS = 400;
const MAX_TRIANGLES = 1_000_000;

/** Where she stands and where she looks (yaw, or a world point [x, z] to look at). */
const VIEWS = [
  { name: "isla", at: "entrenamiento:isla:estacion", yaw: 3.14, pitch: 0.15 },
  { name: "muelle-sur", at: "entrenamiento:compuerta-sur:muelle:estacion", yaw: 3.14, pitch: 0.12 },
  { name: "arbol", put: [9071, 0, 8545], yaw: [9071, 8598], pitch: 0.55 },
  { name: "piso-muro", at: "campos:piso-1:estacion", yaw: [9000, 9000], pitch: 0.1 },
];

const browser = await chromium.launch({
  executablePath: process.env.CHROME ?? "/usr/bin/google-chrome",
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ ...devices["iPhone 13"] });
await page.goto(`${url}?prueba`);
await page.click('.start-screen .mw-pick[data-pick="aereo"]');
await page.click('.start-screen .mw-go[data-go="aereo"]');
await page.waitForFunction(() => window.codeshipS3 && performance.getEntriesByName("codeship-primer-fotograma").length, null, { timeout: 300_000 });
const load = await page.evaluate(() => performance.getEntriesByName("codeship-primer-fotograma")[0].startTime - (performance.getEntriesByName("codeship-inicio-elegido")[0]?.startTime ?? 0));
// The CPU time of the frame's parts.
await page.evaluate(() => {
  const c = window.codeshipS3;
  const T = (window.__t = {});
  const wrap = (name, o, k) => {
    const f = o[k].bind(o);
    o[k] = (...a) => {
      const s = performance.now();
      const r = f(...a);
      T[name] = (T[name] ?? 0) + performance.now() - s;
      return r;
    };
  };
  wrap("render", c.renderer, "render");
  wrap("fauna", c.biome, "update");
  wrap("abeja", c.abeja, "update");
  wrap("entrenadores", c.crowd, "update");
});
const rows = [];
let worst = 0;
let worstTri = 0;
for (const v of VIEWS) {
  await page.evaluate((v) => {
    const c = window.codeshipS3;
    if (v.at) c.placeAt(v.at);
    else c.putAt(...v.put);
    window.__v = v;
  }, v);
  // A few looks while the scene change ends and the camera settles.
  for (let i = 0; i < 4; i++) {
    await page.waitForTimeout(2500);
    await page.evaluate(() => {
      const c = window.codeshipS3;
      const v = window.__v;
      c.look(Array.isArray(v.yaw) ? Math.atan2(-(v.yaw[0] - c.body.x), -(v.yaw[1] - c.body.z)) : v.yaw, v.pitch);
    });
  }
  const r = await page.evaluate(
    () =>
      new Promise((done) => {
        for (const k of Object.keys(window.__t)) window.__t[k] = 0;
        let n = 0;
        const t0 = performance.now();
        const tick = () => {
          n++;
          if (performance.now() - t0 < 6000) requestAnimationFrame(tick);
          else {
            const c = window.codeshipS3;
            const f = window.__codeshipFrame;
            const i = c.renderer.info;
            const per = Object.fromEntries(Object.entries(window.__t).map(([k, t]) => [k, +(t / n).toFixed(1)]));
            done({ place: c.place, fps: (n * 1000) / (performance.now() - t0), calls: f.calls, triangles: f.triangles, programs: i.programs.length, textures: i.memory.textures, per });
          }
        };
        requestAnimationFrame(tick);
      }),
  );
  worst = Math.max(worst, r.calls);
  worstTri = Math.max(worstTri, r.triangles);
  rows.push({ vista: v.name, lugar: r.place, fps: r.fps.toFixed(1), llamadas: r.calls, triangulos: r.triangles, programas: r.programs, texturas: r.textures, "render ms": r.per.render, "fauna ms": r.per.fauna, "entrenadores ms": r.per.entrenadores });
  if (shots) await page.screenshot({ path: `/tmp/nave-${v.name}.png` });
}
console.log(`Carga hasta el primer fotograma: ${(load / 1000).toFixed(1)} s`);
console.table(rows);
await browser.close();
if (worst > MAX_CALLS || worstTri > MAX_TRIANGLES) {
  console.error(`Pasa el presupuesto de la nave (${worst} llamadas de ${MAX_CALLS}, ${worstTri} triángulos de ${MAX_TRIANGLES}): revisar antes de publicar.`);
  process.exit(1);
}
