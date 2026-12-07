// PX-51 Sanctuary 3, the biome of the air and the heights (docs/design/bioma-s3.md, pupa-abeja.md, larvas-lago.md,
// carbonifero.md), on an iPhone 13 with visible taps only. The «Isla de las alturas» is a mountain of the Karakoram from
// the river to the snows with its real fauna (Khunjerab: ibex, markhor, snow leopard…); inside the mountain (another
// scene, through its gates: montana-hueca.md) live its giant insects of Gilgit-Baltistán (×400), and the hall holds at its
// middle the bee's pupa (Berón 2026-11-26: it takes the cloud globe's place), a translucent wax cell where an Asian
// honeybee lives its metamorphosis, reached walking along the pier from a tree's foot; its lake holds the larvae of
// the island's insects (dragonfly nymphs, mayflies, caddisflies, midges), seen diving; at the pyramid's north-east
// foot, the Carboniferous forest (Lepidodendron, Sigillaria, Calamites, Psaronius, Cordaites; its giants retired
// 2026-11-28), where the giant insects fly and perch (×400 from their real length; the hall's season is late May when
// she arrives). On the breeding floor (sanctuary 1's cría floor adapted: baits, the concentrate's kitchen, the
// education pen), the census board counts the giant insects and the lake's larvae; at the research hut the orange button opens its
// census of the real fauna outside, and the field table offers the field methods (hive
// inspection, butterfly transect, pitfall traps): she does one. The draw calls stay ≤ 600. Captures in
// docs/screenshots/s3b-<sitio>-movil.png.
import { mkdirSync } from "node:fs";
import { lookAt, tilt, walkTo } from "./s3-detalle.mjs";

/** Áreas on the area's own island (the gear's island list: the pupa is on the training island, the zones on the air island), then «Ir». */
async function goArea(j, id, title) {
  const island = id.split(":")[0];
  await j.tap(".areas-btn", "Mapa");
  await j.tap(".areas-window .ar-view", "Ajustes del mapa");
  const isl = `.areas-window [data-vehicle="${island}"]`;
  if (await j.page.locator(isl).count()) await j.tap(isl, `Isla: ${island}`);
  const all = '.areas-window [data-scope-kind=""][data-scope-id=""]';
  if (await j.page.locator(all).count()) await j.tap(all, "Todo: la isla");
  await j.tap(".areas-window .ar-view", "Volver al mapa");
  await j.tap(`.areas-window [data-pick="${id}"]`, `${title} en el mapa`);
  const ok = await j.tap(`.areas-window [data-area="${id}"]`, `Ir: ${title}`);
  for (let i = 0; i < 40 && (await j.page.evaluate(() => window.codeshipS3.mode)) !== "libre"; i++) await j.page.waitForTimeout(500);
  await j.page.waitForTimeout(600);
  return ok && (await j.page.evaluate(() => window.codeshipS3.mode)) === "libre";
}

async function capture(j, label, title) {
  await j.page.waitForTimeout(600);
  mkdirSync("docs/screenshots", { recursive: true });
  await j.page.screenshot({ path: `docs/screenshots/s3b-${label}-movil.png`, timeout: 120000 });
  await j.shot(label);
  const over = await j.overlaps();
  j.check(`${title}: ningún botón se solapa con otro`, over.length === 0, over.slice(0, 4).join("; "));
}

/** The animals of a chain (`life`: "life" the island's, "carbon" the Carboniferous) near her, by species; flying apart. */
const around = (p, r, life = "life") =>
  p.evaluate(
    ([r, life]) => {
      const c = window.codeshipS3;
      const b = c.body;
      const near = {};
      const flying = {};
      for (const q of c.biome[life].poses()) {
        if (q.hidden || Math.hypot(q.x - b.x, q.z - b.z) >= r) continue;
        near[q.species] = (near[q.species] ?? 0) + 1;
        if (q.flying) flying[q.species] = (flying[q.species] ?? 0) + 1;
      }
      return { near, flying, calls: window.__codeshipFrame?.calls ?? 0 };
    },
    [r, life],
  );

export async function s3Bioma(j) {
  const p = j.page;
  await j.tap('.start-screen .mw-pick[data-pick="aereo"]', "Tarjeta: Santuario Aéreo");
  await j.tap('.start-screen .mw-go[data-go="aereo"]', "Jugar: Santuario Aéreo");
  await p.waitForFunction(() => window.codeshipS3, null, { timeout: 120000 });
  await p.waitForFunction(() => performance.getEntriesByName("codeship-primer-fotograma").length > 0, null, { timeout: 60000 }).catch(() => {});
  await j.detectGpu();
  await p.waitForTimeout(1200);
  await j.resetPerf();

  await j.tap(".s3-tasks", "Tareas");
  await j.taskSettings({ travel: "teletransporte", vehicle: "bioma" });
  await j.tap(".task-board .tb-close, .task-board [aria-label='Cerrar tareas']", "Cerrar tareas").catch(() => {});

  const zones = ["estacion", "estepa", "rio", "bosque", "enebral", "garganta", "pradera", "pedrera", "farallon", "cresta", "nieves"].map((z) => `bioma:${z}`);
  const isl = await p.evaluate(() => {
    const c = window.codeshipS3;
    return { name: c.layout.islands.find((i) => i.id === "bioma")?.name, areas: c.layout.areas.filter((a) => a.island === "bioma").map((a) => ({ id: a.id, belt: a.belt?.id })), pupa: c.layout.areas.find((a) => a.id === "entrenamiento:pupa"), globe: c.layout.areas.some((a) => a.id.includes("globo")) };
  });
  j.check("la Isla de las alturas tiene sus zonas del río a las nieves (el bosque del Carbonífero está dentro de la montaña)", isl.name === "Isla de las alturas" && zones.every((z) => isl.areas.some((a) => a.id === z)), isl.areas.map((a) => a.id).join(", "));
  j.check("Áreas tiene la pupa de la abeja en la montaña hueca, y ya no el globo de nubes", !!isl.pupa && !isl.globe, JSON.stringify(isl.pupa?.label));

  let maxCalls = 0;
  // ── The bee's pupa at the hollow pyramid's middle: «Ir» from Áreas, then walked from a tree's foot along the pier.
  let went = await goArea(j, "entrenamiento:pupa", "La abeja: su posadero y su celda");
  const P = await p.evaluate(() => window.codeshipS3.biome.pupaAt);
  j.check("«Ir» la lleva al mirador de la pupa, en el centro de la pirámide", went && (await p.evaluate(() => window.codeshipS3.body.area)) === "entrenamiento:pupa", await p.evaluate(() => JSON.stringify(window.codeshipS3.body)));
  await walkTo(j, P.x, P.gallery.z0 + 1.5, 1);
  await lookAt(j, P.x, P.z);
  // On the perch: the young larva curled on the cell's bottom (day ~4 of 19), up in the cell under the apex (T8).
  await p.evaluate(() => (window.codeshipS3.abeja.k = 0.22));
  await tilt(j, 1.3);
  await p.waitForTimeout(1200);
  let tag = await p.evaluate(() => document.querySelector(".s3-pupa-etapa:not(.hidden)")?.textContent ?? "");
  j.check("junto a la pupa, la etiqueta dice la etapa de la abeja: la larva en el fondo de la celda", /Celda de la abeja, en la punta · .*[Ll]arva/.test(tag), tag);
  maxCalls = Math.max(maxCalls, await p.evaluate(() => window.__codeshipFrame?.calls ?? 0));
  await capture(j, "pupa-larva", "La pupa: la larva");

  // Walking as a player: from the island's carpet station across its grass to the pupa's tarima (no pier: Berón
  // 2026-11-28), «Ir» with «Viaje: el camino real» in the gear (the game's own route); never into the lake on the way.
  const foot = "entrenamiento:isla";
  went = await goArea(j, foot, "Estación de la isla");
  await j.tap(".s3-tasks", "Tareas");
  await j.taskSettings({ travel: "viaje" });
  await j.tap(".task-board .tb-close, .task-board [aria-label='Cerrar tareas']", "Cerrar tareas").catch(() => {});
  await j.tap(".areas-btn", "Mapa");
  await j.tap('.areas-window [data-pick="entrenamiento:pupa"]', "La pupa en el mapa");
  went = (await j.tap('.areas-window [data-area="entrenamiento:pupa"]', "Ir: la pupa, andando")) && went;
  const pierEnd = await p.evaluate(() => window.codeshipS3.layout.graph.points.find((q) => q.id === "entrenamiento:isla:estacion"));
  let wet = "";
  let shotPier = false;
  for (let i = 0; i < 400; i++) {
    const s = await p.evaluate(() => ({ mode: window.codeshipS3.mode, body: window.codeshipS3.body }));
    if (s.body.motion === "agua" && !wet) wet = JSON.stringify(s.body);
    if (s.mode !== "ruta") break;
    // Halfway across the island: the whole cell standing on its tarima among the trees, the pupa inside it.
    if (!shotPier && Math.hypot(s.body.x - pierEnd.x, s.body.z - pierEnd.z) > 120) {
      shotPier = true;
      await p.evaluate(() => (window.codeshipS3.abeja.k = 12 / 19));
      await p.waitForTimeout(800);
      j.check("desde la isla se ve la celda colgada bajo la punta, con la pupa dentro", await p.evaluate(() => window.codeshipS3.abeja.cellView.root.visible && window.codeshipS3.abeja.cellView.bee.count > 10));
      await capture(j, "pupa", "La pupa de la abeja desde la isla");
    }
    await p.waitForTimeout(1500);
  }
  const atPupa = await p.evaluate(() => window.codeshipS3.body);
  j.check("con «Ir» andando desde la estación de la isla llega a la pupa por la hierba, sin caer al lago", went && atPupa.area === "entrenamiento:pupa" && !wet, `${foot}; ${JSON.stringify(atPupa)}${wet ? `; cayó al agua en ${wet}` : ""}`);
  tag = await p.evaluate(() => document.querySelector(".s3-pupa-etapa:not(.hidden)")?.textContent ?? "");
  // (The bee goes on with its clock while she walks: by now a pupa or the adult.)
  j.check("en la galería, la etiqueta dice la etapa de la abeja", /Abeja de la pupa · /.test(tag), tag);
  await j.tap(".s3-tasks", "Tareas");
  await j.taskSettings({ travel: "teletransporte" });
  await j.tap(".task-board .tb-close, .task-board [aria-label='Cerrar tareas']", "Cerrar tareas").catch(() => {});

  // EXPERIENCIA_TRAMO=pupa-tablones: only the pupa and the two census boards (a short run while they change).
  const only = process.env.EXPERIENCIA_TRAMO === "pupa-tablones";
  if (!only) {
  // ── The lake's larvae: from the island's shore into the lake, down to the bottom where the nymphs and larvae live.
  // The island is 280 m across its middle (montana.ts ISLE, PR #42) and the larvae live past its shore (larvas-lago.ts
  // naveLake): first «Ir» to its carpet station by the south shore, then off it into the water.
  await goArea(j, foot, "Estación de la isla");
  // Of the larvae near the shore, the one with most neighbours (the check wants three in sight, of two kinds).
  const larva = await p.evaluate(() => {
    const c = window.codeshipS3;
    const b = c.body;
    const all = c.biome.carbonView.lastLarvae;
    const crowd = (q) => all.filter((r) => Math.hypot(r.x - q.x, r.z - q.z) < 40).length;
    const near = all.filter((q) => q.stage === "ninfa" || q.stage === "larva").sort((a, q) => Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z)).slice(0, 6);
    return near.sort((a, q) => crowd(q) - crowd(a))[0];
  });
  // It crawls (its home's circle): follow it where it is now; swimming is slow: short strokes, diving when near.
  const now = () => p.evaluate(([sp, i]) => window.codeshipS3.biome.carbonView.lastLarvae.find((q) => q.species === sp && q.i === i), [larva.species, larva.i]);
  for (let i = 0; i < 90; i++) {
    const q = await now();
    const s = await p.evaluate(([x, z]) => ({ d: Math.hypot(x - window.codeshipS3.body.x, z - window.codeshipS3.body.z), y: window.codeshipS3.camera.position.y }), [q.x, q.z]);
    if (s.d < 8 && s.y < -3) break;
    await lookAt(j, q.x, q.z);
    await tilt(j, s.d < 12 ? -0.9 : -0.4);
    await j.stick(".vstick.s3-move", 0, -40, 1200);
  }
  const q = await now();
  await lookAt(j, q.x, q.z);
  await tilt(j, await p.evaluate(([x, y, z]) => { const C = window.codeshipS3.camera.position; return Math.atan2(y - C.y, Math.hypot(x - C.x, z - C.z)); }, [q.x, q.y, q.z]));
  await p.waitForTimeout(1200);
  const under = await p.evaluate(() => {
    const c = window.codeshipS3;
    const cam = c.camera.position;
    const near = c.biome.carbonView.lastLarvae.filter((q) => Math.hypot(q.x - cam.x, q.z - cam.z) < 60);
    return { y: cam.y, motion: c.body.motion, n: near.length, kinds: [...new Set(near.map((q) => q.species))], stages: [...new Set(near.map((q) => q.stage))], tag: document.querySelector(".s3-pupa-etapa:not(.hidden)")?.textContent ?? "" };
  });
  j.check("bucea en el lago de la pirámide (la cámara bajo el agua)", under.motion === "agua" && under.y < 0, JSON.stringify(under));
  j.check("en el fondo viven larvas de los insectos: al menos 3 a la vista y de 2 especies, en distintas etapas", under.n >= 3 && under.kinds.length >= 2, JSON.stringify(under));
  j.check("buceando, la etiqueta dice la larva más cercana y su etapa", /·/.test(under.tag) && !/Abeja/.test(under.tag), under.tag);
  await capture(j, "lago-larvas", "Larvas del lago");

  }
  // ── The breeding room inside the mountain: its census board (the giant insects, the Carboniferous, the lake's larvae).
  const card = () =>
    p.evaluate(() => {
      const el = document.querySelector(".s3-censo");
      const rows = [...el.querySelectorAll("li[data-especie]")].map((li) => ({ id: li.dataset.especie, text: li.innerText }));
      return { open: !!el.checkVisibility() && document.body.classList.contains("panel-on"), rows, events: [...el.querySelectorAll(".cz-events li")].map((li) => li.innerText), text: el.innerText };
    });
  const fits = () =>
    p.evaluate(() => {
      const el = document.querySelector(".s3-censo");
      const over = [...el.querySelectorAll("li")].filter((li) => li.scrollWidth > li.clientWidth + 1 || li.getBoundingClientRect().right > window.innerWidth + 1).map((li) => li.dataset.especie ?? li.innerText.slice(0, 20));
      return { over, card: Math.round(el.getBoundingClientRect().width), vw: window.innerWidth };
    });
  let c;
  const row = (id) => c.rows.find((r) => r.id === id)?.text ?? "";
  went = await goArea(j, "entrenamiento:crianza", "Criadero de insectos gigantes");
  const hb = await p.evaluate(() => window.codeshipS3.biome.hallBoard);
  if (hb) {
    // «Ir» leaves her at the concentrate's kitchen, behind its counter (x 9413–9414, z 9626–9634): first out past
    // its south end, then across the room's middle (the insectaries and the hive stand along its walls), then before
    // the board. Straight at the board she slid along the counter and stopped 16 m away (CI, 2026-11-29).
    const b0 = await p.evaluate(() => window.codeshipS3.body);
    await walkTo(j, b0.x, hb.z + 4, 0.6);
    await walkTo(j, hb.x, hb.z + 4, 0.6);
    await walkTo(j, hb.x, hb.z + 1.6, 0.5);
  }
  const nearHall = await p.waitForFunction(() => window.codeshipS3.biome.at === "nave", null, { timeout: 8000 }).then(() => true).catch(() => false);
  j.check("en el criadero de la nave está el tablón del censo de dentro", went && nearHall, await p.evaluate(() => JSON.stringify({ body: window.codeshipS3.body, board: window.codeshipS3.biome.hallBoard })));
  await j.showPanel(".s3-censo");
  c = await card();
  j.check("el tablón del criadero cuenta los insectos gigantes (mosca común y cucaracha incluidas) y las larvas del lago, sin el Carbonífero", c.open && /Censo de la nave/.test(c.text) && !!row("abeja") && !!row("mosca") && !!row("cucaracha") && !row("meganeuropsis") && c.rows.filter((r) => r.id.startsWith("larva-")).length >= 4, `${c.rows.length} filas: ${c.rows.map((r) => r.id).join(", ")}`);
  j.check("las colonias de abeja asiática salen con sus obreras y sus colmenas", /abeja/i.test(row("abeja")) && /colmena/i.test(row("abeja")), row("abeja"));
  const floor = await p.evaluate(() => [...new Set(window.codeshipS3.layout.hollow.s1.instances.filter((q) => q.area === "servicios:piso-4").map((q) => q.model))]);
  j.check("el criadero es el piso de cría del santuario 1 adaptado: cebos, cocina del concentrado, recinto de la educación y gigantes que llegan; ni oseznos ni focas", ["criadero-recinto-nectar", "criadero-cocina-concentrado", "criadero-recinto-educacion", "abeja", "mosca"].every((m) => floor.includes(m)) && !floor.includes("osezno") && !floor.includes("cria-foca"), floor.join(", "));
  j.check("las larvas del lago con sus etapas de ahora (huevos, ninfas, larvas, pupas)", /ninfas \d+/.test(row("larva-libelula")) || /huevos \d+/.test(row("larva-libelula")), row("larva-libelula"));
  let wide = await fits();
  j.check("cada fila del censo de la nave cabe en el móvil de 390 px", wide.over.length === 0 && wide.card <= wide.vw, JSON.stringify(wide));
  await capture(j, "censo-nave", "Censo de la nave");
  await j.tapInteraction("Cerrar el censo (botón naranja)");

  // ── The research hut outside: its census through the orange button (the mountain's real fauna and flora).
  went = await goArea(j, "bioma:estacion", "Estación de investigación");
  const near = await p.waitForFunction(() => window.codeshipS3.biome.at === "fuera", null, { timeout: 8000 }).then(() => true).catch(() => false);
  j.check("«Ir» la deja ante el tablón del censo, dentro de la cabaña", went && near, await p.evaluate(() => JSON.stringify(window.codeshipS3.body)));
  const shownAlone = await p.evaluate(() => document.body.classList.contains("panel-on") && !!document.querySelector(".s3-censo:not(.hidden)")?.checkVisibility());
  j.check("el censo no se abre solo: espera al botón naranja (reglas §5.8)", !shownAlone);
  await j.showPanel(".s3-censo");
  c = await card();
  j.check("el botón naranja abre el censo de la montaña", c.open && /Censo de la montaña/.test(c.text), String(c.rows.length));
  j.check("el tablón de la cabaña cuenta la fauna real de fuera (íbice, markhor, leopardo de las nieves…) y sus plantas, sin los insectos gigantes", c.rows.length >= 30 && !!row("ibice") && !!row("leopardo") && !!row("pino") && !row("abeja") && !row("meganeuropsis"), `${c.rows.length} filas: ${c.rows.map((r) => r.id).join(", ")}`);
  wide = await fits();
  j.check("cada fila del censo cabe en el móvil de 390 px", wide.over.length === 0 && wide.card <= wide.vw, JSON.stringify(wide));
  await capture(j, "censo", "Censo de la montaña");

  if (only) {
    maxCalls = Math.max(maxCalls, await p.evaluate(() => window.__codeshipFrame?.calls ?? 0));
    j.check("las llamadas de dibujo quedan en el presupuesto (≤ 600)", maxCalls > 0 && maxCalls <= 600, String(maxCalls));
    return;
  }
  // ── The field table: the field methods; she does the first one open now.
  await j.tapInteraction("Cerrar el censo (botón naranja)");
  const desk = await p.evaluate(() => window.codeshipS3.biome.view.deskAt);
  await walkTo(j, desk.x, desk.z - 0.9, 0.5);
  const atDesk = await p.waitForFunction(() => window.codeshipS3.biome.nearDesk, null, { timeout: 8000 }).then(() => true).catch(() => false);
  j.check("en la cabaña está la mesa de campo, a más de 2 m del tablón", atDesk, await p.evaluate(() => JSON.stringify(window.codeshipS3.body)));
  const label = await j.interactionLabel();
  j.check("en la mesa, el botón naranja dice «Mesa de campo» y nada se abre solo", /Mesa de campo/.test(label) && !(await p.evaluate(() => document.body.classList.contains("in-reto-picker"))), label);
  await j.tapInteraction("Mesa de campo (Y del mando)");
  const jobs = await p.evaluate(() => [...document.querySelectorAll(".reto-picker .rp-opt")].map((b, i) => ({ i, open: !b.disabled, text: b.innerText })));
  j.check("los métodos de campo: colmenas, transecto de mariposas y trampas de caída", jobs.length === 3 && /colmenas/i.test(jobs[0].text) && /Transecto/i.test(jobs[1].text) && /Trampas/i.test(jobs[2].text), jobs.map((x) => `${x.text.split("\n")[0]}:${x.open}`).join(", "));
  await capture(j, "mesa", "Mesa de campo");
  const job = jobs.find((x) => x.open);
  if (job) {
    await j.tap(`.reto-picker .rp-opt[data-i="${job.i}"]`, job.text.split("\n")[0]);
    await j.waitDuel();
    const oracle = () => window.codeshipS3.exercise ?? window.codeshipS3.trace?.state;
    let steps = 0;
    for (let i = 0; i < 12; i++) {
      const ex = await p.evaluate(oracle);
      if (!ex) break;
      await j.answer(oracle, true);
      await p.waitForTimeout(900);
      steps++;
    }
    const drawn = !(await j.page.locator(".duel:not(.hidden)").count());
    const result = drawn ? "Conseguido" : ((await j.texts(".duel .result"))[0] ?? "");
    j.check(`${job.text.split("\n")[0]}: se completa`, /Conseguido/.test(result), `${steps} pasos · ${result}`);
    await j.endSheet();
    await p.waitForTimeout(800);
  } else {
    // The game's clock may be past November (December–January): every method then says why it waits, by its season.
    j.check("fuera de temporada, cada método de campo dice por qué espera", jobs.every((x) => x.text.split("\n")[1]?.length > 10), JSON.stringify(jobs));
    await j.tap(".reto-picker .rp-close, .reto-picker [aria-label='Cerrar']", "Cerrar la mesa de campo").catch(() => {});
  }

  // ── The Carboniferous forest at the pyramid's north-east foot: its five trees, its giants walking.
  went = await goArea(j, "entrenamiento:bosque-carbonifero", "Bosque del Carbonífero");
  j.check("«Ir» la lleva al bosque del Carbonífero, en la isla central de la nave dentro de la montaña", went, await p.evaluate(() => window.codeshipS3.body.area));
  const forest = await p.evaluate(() => {
    const c = window.codeshipS3;
    const b = c.body;
    const t = c.biome.carbonView.trees.filter((q) => Math.hypot(q.x - b.x, q.z - b.z) < 120);
    return { kinds: [...new Set(t.map((q) => q.species))], n: t.length };
  });
  j.check("el bosque tiene sus cinco árboles del Carbonífero (Lepidodendron, Sigillaria, Calamites, Psaronius, Cordaites)", forest.kinds.length === 5 && forest.n >= 40, JSON.stringify(forest));
  // The giant insects of the hall, ×400 (the hall's season: late May in November), flying round her or perched.
  let a = await around(p, 200);
  for (let k = 0; k < 10 && !Object.keys(a.near).length; k++) {
    await p.waitForTimeout(500);
    a = await around(p, 200);
  }
  maxCalls = Math.max(maxCalls, a.calls);
  j.check("en noviembre se ven insectos gigantes a su alrededor en la isla (la nave va seis meses adelantada)", Object.values(a.near).reduce((t, n) => t + n, 0) >= 3, JSON.stringify(a.near));
  const big = await p.evaluate(() => {
    const c = window.codeshipS3;
    const b = c.body;
    const q = c.biome.life.poses().filter((x) => !x.hidden).sort((x, y) => Math.hypot(x.x - b.x, x.z - b.z) - Math.hypot(y.x - b.x, y.z - b.z))[0];
    if (!q) return undefined;
    // Its herd is one InstancedMesh of unit cubes (adapters/three/animal-bodies.ts, merged: one draw call a species):
    // its size is that of the copy drawn nearest to it, its cubes' corners through their matrices.
    let size = 0;
    let best = Infinity;
    c.biome.insectView.root.traverse((o) => {
      if (o.name !== `animal-${q.species}` || !o.isInstancedMesh) return;
      const n = o.userData.parts ?? 1;
      const M = new o.matrix.constructor();
      const P = o.instanceMatrix.array;
      for (let i = 0; i * n < o.count; i++) {
        let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
        for (let k = 0; k < n; k++) {
          M.fromArray(P, (i * n + k) * 16);
          for (const cx of [-0.5, 0.5]) for (const cy of [-0.5, 0.5]) for (const cz of [-0.5, 0.5]) {
            const e = M.elements;
            const wx = e[0] * cx + e[4] * cy + e[8] * cz + e[12];
            const wz = e[2] * cx + e[6] * cy + e[10] * cz + e[14];
            x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); z0 = Math.min(z0, wz); z1 = Math.max(z1, wz);
          }
        }
        const d = Math.hypot((x0 + x1) / 2 - q.x, (z0 + z1) / 2 - q.z);
        if (d < best) {
          best = d;
          size = Math.max(x1 - x0, z1 - z0);
        }
      }
    });
    return { q, len: c.biome.life.lengthOf(q.species), size };
  });
  j.check("se dibujan ×400 (la mosca de la fruta 1 m): el más cercano mide lo que dice su largo real × 400", !!big && big.len >= 1 && big.size >= big.len * 0.5, JSON.stringify(big && { species: big.q.species, len: big.len, size: big.size }));
  if (big) {
    const b = await p.evaluate(() => window.codeshipS3.body);
    await lookAt(j, big.q.x, big.q.z);
    await tilt(j, Math.max(-0.4, Math.min(0.8, Math.atan2(big.q.y - b.y - 1.6, Math.hypot(big.q.x - b.x, big.q.z - b.z)))));
  }
  await capture(j, "insectos-isla", "Insectos gigantes en la isla");
  // At night they perch on the crowns of the plants (data/plantas-nave.ts perchOf).
  await p.evaluate(() => window.codeshipS3.setHour(23));
  let perched = 0;
  for (let k = 0; k < 16 && perched < 3; k++) {
    await p.waitForTimeout(500);
    perched = await p.evaluate(() => window.codeshipS3.biome.life.poses().filter((q) => !q.hidden && /posado en una planta/.test(q.label) && q.y > 4).length);
  }
  j.check("de noche los insectos voladores se posan en la copa de las plantas", perched >= 3, String(perched));
  await capture(j, "insectos-posados", "Insectos posados de noche");
  await p.evaluate(() => {
    window.codeshipS3.setHour(12);
    window.codeshipS3.biome.skip(15.8);
  });
  await p.waitForTimeout(1500);
  await goArea(j, "bioma:estacion", "Estación de investigación");
  await j.showPanel(".s3-censo");
  c = await card();
  j.check("al pasar el tiempo el censo cuenta nacimientos o muertes", c.events.some((e) => /nace|muere|caza|pone|crías nuevas/i.test(e)), c.events.slice(0, 5).join(" / "));
  await j.tapInteraction("Cerrar el censo (botón naranja)");
  j.check("las llamadas de dibujo quedan en el presupuesto (≤ 600)", maxCalls > 0 && maxCalls <= 600, String(maxCalls));
}
