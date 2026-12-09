// Performance check of the hall inside the mountain (sanctuary 3) on the iPhone 13 view (docs/design/rendimiento-nave.md):
// opens the built game (npx vite build --base=./ && npx vite preview --port 4173), enters sanctuary 3, goes into the
// hall and, at four fixed views, counts the draw calls, triangles, shader programs and textures, the frames per second,
// the CPU time of the frame's parts (render, fauna, the trainers) and the GPU time of a frame (a timer query, where the
// browser has one). With --shots it also saves a picture of each view.
// --partes: at each view, each part hidden by itself (the deck at the middle, the trainers, the colossal trees, the maestros) and
// what that saves, and the CPU of the hall's natural insects' chain (T32, D11).
// --ab: each part hidden, pixel ratios 1,5 and 1 and the old logarithmic depth buffer against the view as it is, GPU and
// render CPU interleaved (the machine's load weighs the same on all). --pr <n>: the pixel ratio drawn (2 by default, the
// phone's sharpest). --profundidad log|normal: the depth buffer as before T32 (logarithmic) or plain. --vista <name>: one view.
// Usage: node tools/rendimiento-nave.mjs [--url http://localhost:4173/] [--shots] [--partes] [--ab] [--pr 1] [--profundidad log]
// In the cloud it runs on SwiftShader: its fps and times are only comparable with themselves (before and after a
// change), never with a phone's; the calls and triangles are the phone's.
import { chromium, devices } from "playwright";

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const url = opt("--url", "http://localhost:4173/");
const shots = args.includes("--shots");
const partes = args.includes("--partes");
const pr = Number(opt("--pr", "2"));
const prof = opt("--profundidad", "");
const only = opt("--vista", "");
/** What the hall should not pass at any view (2026-12-07, T17: at most 295 calls and 926 000 triangles, from a wall floor). */
const MAX_CALLS = 400;
const MAX_TRIANGLES = 1_000_000;

/** Where she stands and where she looks (yaw, or a world point [x, z] to look at). */
const VIEWS = [
  // T35 (D18, D14): no island nor docks; the deck at the middle and the south tunnel's edge stand where they were seen from.
  { name: "centro", at: "entrenamiento:centro:estacion", yaw: 3.14, pitch: 0.15 },
  { name: "borde-tunel", at: "entrenamiento:compuerta-sur:tunel:estacion", yaw: 3.14, pitch: 0.12 },
  // T37: Ciencias' cedar at half the base's radius (data/montana.ts TREE_SPOTS), from its root at the water.
  { name: "arbol", put: [9126, 0, 8742], yaw: [9140, 8712], pitch: 0.55 },
  { name: "piso-muro", at: "campos:piso-1:estacion", yaw: [9000, 9000], pitch: 0.1 },
].filter((v) => !only || v.name === only);

/** The parts hidden one at a time (--partes). */
const PARTS = ["centro", "humanos", "arboles", "maestros"];

const browser = await chromium.launch({
  executablePath: process.env.CHROME ?? "/usr/bin/google-chrome",
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
/** Opens the game in a page (with or without the logarithmic depth buffer), in the hall, with the timers and switches. */
async function open(prof) {
const page = await browser.newPage({ ...devices["iPhone 13"] });
// The main thread's CPU per frame: every animation-frame callback timed (the game's frame is one).
await page.addInitScript(() => {
  window.__cpu = { ms: 0 };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) =>
    raf((t) => {
      const s = performance.now();
      f(t);
      window.__cpu.ms += performance.now() - s;
    });
});
await page.goto(`${url}?prueba${prof ? `&profundidad=${prof}` : ""}`);
await page.click('.start-screen .mw-pick[data-pick="aereo"]');
await page.click('.start-screen .mw-go[data-go="aereo"]');
await page.waitForFunction(() => window.codeshipS3 && performance.getEntriesByName("codeship-primer-fotograma").length, null, { timeout: 300_000 });
page.load = await page.evaluate(() => performance.getEntriesByName("codeship-primer-fotograma")[0].startTime - (performance.getEntriesByName("codeship-inicio-elegido")[0]?.startTime ?? 0));
// The CPU time of the frame's parts, the GPU time of the render (EXT_disjoint_timer_query_webgl2) and the parts' switches.
await page.evaluate((pr) => {
  const c = window.codeshipS3;
  c.renderer.setPixelRatio(pr);
  window.__pr = pr;
  const T = (window.__t = {});
  const off = (window.__off = new Set());
  const wrap = (name, o, k, skip) => {
    const f = o[k].bind(o);
    o[k] = (...a) => {
      if (skip && off.has(skip)) return undefined;
      const s = performance.now();
      const r = f(...a);
      T[name] = (T[name] ?? 0) + performance.now() - s;
      return r;
    };
  };
  const gl = c.renderer.getContext();
  const ext = gl.getExtension("EXT_disjoint_timer_query_webgl2");
  const pending = [];
  window.__gpu = { ms: 0, n: 0 };
  const render = c.renderer.render.bind(c.renderer);
  window.__scene = null;
  window.__paused = false;
  c.renderer.render = (...a) => {
    window.__scene = a;
    if (window.__paused) return;
    const q = ext && gl.createQuery();
    if (q) gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
    const s = performance.now();
    render(...a);
    T.render = (T.render ?? 0) + performance.now() - s;
    if (q) {
      gl.endQuery(ext.TIME_ELAPSED_EXT);
      pending.push(q);
    }
    while (pending.length && gl.getQueryParameter(pending[0], gl.QUERY_RESULT_AVAILABLE)) {
      const p = pending.shift();
      if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) {
        window.__gpu.ms += gl.getQueryParameter(p, gl.QUERY_RESULT) / 1e6;
        window.__gpu.n++;
      }
      gl.deleteQuery(p);
    }
  };
  /** The GPU time of the view alone: the game's drawing paused, `k` renders of the last frame's scene, their median (ms). */
  window.__bench = async (k) => {
    window.__paused = true;
    const ts = [];
    for (let i = 0; i < k; i++) ts.push((await window.__once()).gpu);
    c.renderer.info.reset();
    window.__paused = false;
    ts.sort((a, b) => a - b);
    return ts.length ? +ts[ts.length >> 1].toFixed(0) : null;
  };
  /** One render of the last frame's scene, the game's drawing paused by the caller: its GPU and CPU (JS) time, ms. */
  window.__once = async () => {
    const q = gl.createQuery();
    gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
    const s = performance.now();
    render(...window.__scene);
    const cpu = performance.now() - s;
    gl.endQuery(ext.TIME_ELAPSED_EXT);
    while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) await new Promise((r) => setTimeout(r, 20));
    const gpu = gl.getParameter(ext.GPU_DISJOINT_EXT) ? NaN : gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
    gl.deleteQuery(q);
    return { gpu, cpu };
  };
  wrap("fauna", c.biome, "update");
  wrap("insectos", c.biome.life, "tick", "insectos");
  wrap("maestros", c.biome.maestros, "update", "maestros");
  wrap("abeja", c.abeja, "update");
  wrap("entrenadores", c.crowd, "update", "humanos");
  // The parts: what to hide for each (the deck at the middle; the trainers; the colossal trees; the maestros).
  let scene = c.rig;
  while (scene.parent) scene = scene.parent;
  const inside = scene.children.find((o) => o.name === "dentro");
  inside.updateMatrixWorld(true);
  const isle = [];
  for (const o of inside.children) {
    if (o.name === "carbonifero") isle.push(o);
  }
  inside.traverse((o) => {
    if (!o.isMesh || o.parent?.name === "carbonifero") return;
    const g = o.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    const s = g.boundingSphere.clone().applyMatrix4(o.matrixWorld);
    // The deck at the middle (the bee's perch, its boards, the maestros' school: data/montana.ts CENTRE_DECK; the island's
    // grass before T35), at the lake.
    if (Math.hypot(s.center.x - 9000, s.center.z - 9000) < 120 && s.radius > 30 && s.radius < 300 && Math.abs(s.center.y) < 30) isle.push(o);
  });
  const find = (n) => inside.getObjectByName(n);
  window.__parts = { centro: isle, humanos: [c.crowd.root], arboles: [find("arboles-colosales")], maestros: [find("maestros")] };
  window.__hide = (part, on) => {
    for (const o of window.__parts[part] ?? []) {
      // The trees' own LOD sets their parts' visibility every frame: hide the root of each.
      o.visible = !on;
    }
    if (on) off.add(part);
    else off.delete(part);
  };
}, pr);
return page;
}
const page = await open(prof);
const load = page.load;

/** Measures `ms` of frames where she is now. */
const measure = (ms) =>
  page.evaluate(
    (ms) =>
      new Promise((done) => {
        for (const k of Object.keys(window.__t)) window.__t[k] = 0;
        window.__gpu.ms = window.__gpu.n = 0;
        window.__cpu.ms = 0;
        let n = 0;
        const t0 = performance.now();
        const tick = () => {
          n++;
          if (performance.now() - t0 < ms) requestAnimationFrame(tick);
          else {
            const c = window.codeshipS3;
            const f = window.__codeshipFrame;
            const i = c.renderer.info;
            const per = Object.fromEntries(Object.entries(window.__t).map(([k, t]) => [k, +(t / n).toFixed(1)]));
            const g = window.__gpu;
            const cpu = +(window.__cpu.ms / n).toFixed(1);
            const el = performance.now() - t0;
            const calls = window.__codeshipFrame.calls;
            const triangles = window.__codeshipFrame.triangles;
            window.__bench(9).then((bench) => done({ cpu, bench, place: c.place, fps: (n * 1000) / el, frameMs: el / n, calls, triangles, programs: i.programs.length, textures: i.memory.textures, per, gpu: g.n ? +(g.ms / g.n).toFixed(1) : null }));
          }
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );

const rows = [];
const partRows = [];
let worst = 0;
let worstTri = 0;
/** Puts her at view `v` in `pg` and lets the scene change end and the camera settle. */
async function place(pg, v) {
  await pg.evaluate((v) => {
    const c = window.codeshipS3;
    if (v.at) c.placeAt(v.at);
    else c.putAt(...v.put);
    window.__v = v;
  }, v);
  for (let i = 0; i < 4; i++) {
    await pg.waitForTimeout(2500);
    await pg.evaluate(() => {
      const c = window.codeshipS3;
      const v = window.__v;
      c.look(Array.isArray(v.yaw) ? Math.atan2(-(v.yaw[0] - c.body.x), -(v.yaw[1] - c.body.z)) : v.yaw, v.pitch);
    });
  }
}

/**
 * --ab: the GPU and render-CPU time of each change against the view as it is, interleaved (one render of each, round
 * after round, the game's drawing paused), so the machine's load (other agents) weighs the same on all; medians.
 */
const ab = args.includes("--ab");
const pageB = ab ? await open("log") : null;
const AB = [
  { id: "tal cual" },
  ...PARTS.map((p) => ({ id: `sin ${p}`, part: p })),
  { id: "pixelRatio 1,5", pr: 1.5 },
  { id: "pixelRatio 1", pr: 1 },
  { id: "profundidad logarítmica (antes)", other: true },
];
const abRows = [];
async function abView(v) {
  for (const pg of [page, pageB]) await pg.evaluate(() => (window.__paused = true));
  const got = Object.fromEntries(AB.map((a) => [a.id, { gpu: [], cpu: [] }]));
  for (let round = 0; round < 7; round++)
    // Each round starts at another change: none always first after the pause.
    for (const a of AB.map((_, i) => AB[(i + round) % AB.length])) {
      const pg = a.other ? pageB : page;
      const t = await pg.evaluate(
        async ({ part, pr }) => {
          const c = window.codeshipS3;
          if (part) window.__hide(part, true);
          if (pr) c.renderer.setPixelRatio(pr);
          const t = await window.__once();
          if (part) window.__hide(part, false);
          if (pr) c.renderer.setPixelRatio(window.__pr);
          c.renderer.info.reset();
          return t;
        },
        { part: a.part, pr: a.pr },
      );
      got[a.id].gpu.push(t.gpu);
      got[a.id].cpu.push(t.cpu);
    }
  for (const pg of [page, pageB]) await pg.evaluate(() => (window.__paused = false));
  const med = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
  const base = got["tal cual"];
  for (const a of AB) {
    const g = med(got[a.id].gpu);
    const cp = med(got[a.id].cpu);
    abRows.push({ vista: v.name, cambio: a.id, "gpu ms": +g.toFixed(0), "gpu %": a.id === "tal cual" ? "" : `${(((g - med(base.gpu)) / med(base.gpu)) * 100).toFixed(0)} %`, "render cpu ms": +cp.toFixed(1), "render cpu %": a.id === "tal cual" ? "" : `${(((cp - med(base.cpu)) / med(base.cpu)) * 100).toFixed(0)} %` });
  }
}

for (const v of VIEWS) {
  await place(page, v);
  if (pageB) {
    await place(pageB, v);
    await abView(v);
    continue;
  }
  const r = await measure(6000);
  worst = Math.max(worst, r.calls);
  worstTri = Math.max(worstTri, r.triangles);
  rows.push({ vista: v.name, lugar: r.place, fps: r.fps.toFixed(1), llamadas: r.calls, triangulos: r.triangles, programas: r.programs, texturas: r.textures, "cpu ms": r.cpu, "render ms": r.per.render, "gpu ms": r.bench, "fauna ms": r.per.fauna, "insectos ms": r.per.insectos, "maestros ms": r.per.maestros, "entrenadores ms": r.per.entrenadores });
  if (shots) await page.screenshot({ path: `/tmp/nave-${v.name}${prof ? `-${prof}` : ""}-pr${pr}.png` });
  if (!partes) continue;
  const base = r;
  for (const part of PARTS) {
    await page.evaluate((p) => window.__hide(p, true), part);
    await page.waitForTimeout(800);
    const q = await measure(6000);
    await page.evaluate((p) => window.__hide(p, false), part);
    // What hiding it saves: the part's cost from this view.
    partRows.push({ vista: v.name, sin: part, "llamadas -": base.calls - q.calls, "triangulos -": base.triangles - q.triangles, "cpu ms -": +(base.cpu - q.cpu).toFixed(1), "render ms -": +(base.per.render - q.per.render).toFixed(1), "gpu ms -": base.bench !== null && q.bench !== null ? base.bench - q.bench : null, "cpu propia ms": part === "humanos" ? base.per.entrenadores : part === "maestros" ? base.per.maestros : null });
  }
}
console.log(`Carga hasta el primer fotograma: ${(load / 1000).toFixed(1)} s · pixelRatio ${pr}${prof ? ` · profundidad ${prof}` : ""} · ${await page.evaluate(() => (window.codeshipS3.renderer.capabilities.reversedDepthBuffer ? "invertida" : window.codeshipS3.renderer.capabilities.logarithmicDepthBuffer ? "logarítmica" : "normal"))}`);
console.table(rows);
if (partes) console.table(partRows);
if (ab) console.table(abRows);
await browser.close();
if (worst > MAX_CALLS || worstTri > MAX_TRIANGLES) {
  console.error(`Pasa el presupuesto de la nave (${worst} llamadas de ${MAX_CALLS}, ${worstTri} triángulos de ${MAX_TRIANGLES}): revisar antes de publicar.`);
  process.exit(1);
}
