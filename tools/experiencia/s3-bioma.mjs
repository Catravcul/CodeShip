// PX-51 Sanctuary 3, the biome of the air and the heights (docs/design/bioma-s3.md, pupa-abeja.md, larvas-lago.md,
// carbonifero.md), on an iPhone 13 with visible taps only. The «Isla de las alturas» is a mountain of the Karakoram from
// the river to the snows with its real fauna (Khunjerab: ibex, markhor, snow leopard…); inside the mountain (another
// scene, through its gates: montana-hueca.md) live its giant insects of Gilgit-Baltistán (×400), and the hall holds at its
// middle the bee's comb (Berón 2026-11-26: it took the cloud globe's place; T25, D3 and D13, 2026-12-09: a real comb of
// translucent wax floating 90 m over the lake, seen from the gates), whose brood cell holds an Asian honeybee living its
// metamorphosis, nothing under it but the lake (D7, 2026-12-08: the hall's only giant insects are its maestros: no chain
// of insects, no larvae in its lake; T35, 2026-12-09: the hall is a rhombus, its lower half of clear water with
// Sagittarius A* at its point, no island; T43, D32–D34: bare cedars, no Carboniferous flora, no deck at the middle: the
// maestros sleep on the branches; T53, D45–D46: they eat, do the yoga, train and give class in the human floors, at human
// size, each hour in the area the rotation gives them (never all in one); T44, D34: the bee is born
// a sorceress of level 3 and does her jornada, at the posts in her human form (1,85 m, D41), her grimorio on her card). On the breeding floor
// (sanctuary 1's cría floor adapted: baits, the concentrate's kitchen, the education pen), the census board counts the
// maestros, and only them; at the research hut the orange button opens its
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
  // ── The bee's comb seen from the entrance (D13, Berón 2026-12-09: «lo que quiero es que sea visible desde la entrada»):
  // «Ir» to the south gate's tunnel, out to its edge over the lake, looking at the hall's middle.
  let went = await goArea(j, "entrenamiento:compuerta-sur:tunel", "Túnel de la compuerta sur");
  // Out to the edge as a setup, not walked: the walk down the tunnel took over 30 s on CI's slow frames, and while she
  // walks the menu hides (in-journey), so «Mapa» could not be tapped (CI 2026-12-11).
  await j.setup("la llevamos al borde del túnel, de donde se sale volando", () => window.codeshipS3.placeAt("entrenamiento:compuerta-sur:tunel:borde"));
  await p.waitForTimeout(800);
  await p.evaluate(() => (window.codeshipS3.abeja.k = 12 / 19));
  const mid = await p.evaluate(() => ({ x: window.codeshipS3.abeja.plan.x, z: window.codeshipS3.abeja.plan.z }));
  await lookAt(j, mid.x, mid.z);
  await tilt(j, 0.3);
  await p.waitForTimeout(1200);
  const seen = await p.evaluate(() => {
    const c = window.codeshipS3;
    const C = c.abeja.plan.cell;
    // The brood cell's mouth, on the screen, and what is drawn there.
    const v = new c.camera.position.constructor(C.x, C.y + C.h * Math.tan(C.tilt), C.z - C.h).project(c.camera);
    const px = ((v.x + 1) / 2) * window.innerWidth;
    const py = ((1 - v.y) / 2) * window.innerHeight;
    const on = Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1;
    return { on, px: Math.round(px), py: Math.round(py), names: on ? c.pick(px, py).names : [], body: c.body };
  });
  j.check("desde el borde del túnel de la compuerta sur se ve el agujero negro del que nace la abeja, con su celda dentro (D55; antes, el panal: D13)", went && seen.body.area?.startsWith("entrenamiento:compuerta-sur") && seen.on && seen.names.some((n) => /^panal-|^pupa-abeja|^sgra-/.test(n)), JSON.stringify(seen));
  await capture(j, "panal-entrada", "El agujero negro (la cuna de la abeja) desde la compuerta sur");

  // ── The bee's comb at the hall's middle: «Ir» from the Map takes her to its lookout, the south tunnel's edge (D34: no
  // deck nor perch under it).
  went = await goArea(j, "entrenamiento:pupa", "La abeja: nace del agujero negro");
  const mirador = await p.evaluate(() => ({ body: window.codeshipS3.body, pt: window.codeshipS3.layout.graph.points.find((q) => q.id === "entrenamiento:pupa:mirador") }));
  j.check("«Ir» la lleva al mirador del panal: el borde del túnel de la compuerta sur", went && Math.hypot(mirador.body.x - mirador.pt.x, mirador.body.z - mirador.pt.z) < 2 && mirador.body.motion !== "agua", JSON.stringify(mirador));
  // Swimming in the lake under the comb: the young larva curled on the cell's bottom (day ~4 of 19), up in its brood cell.
  const P = await p.evaluate(() => window.codeshipS3.biome.pupaAt);
  await p.evaluate(([x, z]) => window.codeshipS3.putAt(x, 0, z), [P.x, P.z - 220]);
  await p.evaluate(() => (window.codeshipS3.abeja.k = 0.22));
  await lookAt(j, P.x, P.z);
  await tilt(j, 1.0);
  await p.waitForTimeout(1500);
  let tag = await p.evaluate(() => document.querySelector(".s3-pupa-etapa:not(.hidden)")?.textContent ?? "");
  j.check("bajo el panal, la etiqueta dice la etapa de la abeja: la larva en el fondo de la celda", /(Celda de la abeja, [^·]+|La abeja, dentro del agujero negro) · .*[Ll]arva/.test(tag), tag);
  const bajo = await p.evaluate(() => {
    const c = window.codeshipS3;
    const P = c.biome.pupaAt;
    return c.layout.world.floors.filter((f) => Math.hypot((f.x0 + f.x1) / 2 - P.x, (f.z0 + f.z1) / 2 - P.z) < 200 && Math.abs(f.y) < 5).map((f) => f.area);
  });
  j.check("D34: bajo el panal no hay tarima ni posadero ni escuela: solo el lago", bajo.length === 0, bajo.join(", "));
  maxCalls = Math.max(maxCalls, await p.evaluate(() => window.__codeshipFrame?.calls ?? 0));
  await capture(j, "pupa-larva", "La pupa: la larva");
  await p.evaluate(() => (window.codeshipS3.abeja.k = 12 / 19));
  await p.waitForTimeout(800);
  j.check("desde el lago se ve el panal flotando, con la pupa dentro de su celda de cría", await p.evaluate(() => window.codeshipS3.abeja.cellView.root.visible && window.codeshipS3.abeja.cellView.bee.count > 10));
  await capture(j, "pupa", "La pupa de la abeja desde el lago");
  tag = await p.evaluate(() => document.querySelector(".s3-pupa-etapa:not(.hidden)")?.textContent ?? "");
  j.check("bajo el panal, la etiqueta sigue la etapa de la abeja", /(Celda de la abeja, [^·]+|La abeja, dentro del agujero negro) · \S|Abeja n\.º \d+: \S/.test(tag), tag);

  // ── D34 (T44, Berón 2026-12-09): the bee is born a sorceress of level 3, knowing every task and spell of sanctuary 3,
  // with no lessons; she does a member's jornada: at a post (they rotate), in her human form, 1,85 m like the maestros (D41; the maestros' spell
  // of human form). Near her, the orange button shows her card with her grimorio.
  await p.evaluate(() => {
    const c = window.codeshipS3;
    c.abeja.abejas = [{ n: 1, nacido: 0 }];
    c.setHour(9.3);
  });
  await p.waitForTimeout(1500);
  const ab = await p.evaluate(() => window.codeshipS3.abeja.vivas.last[0]);
  j.check("D34, D41: la abeja, hechicera de nivel 3, cumple su jornada sin lecciones: en su puesto, en su forma humana, a 1,85 m como los maestros", ab?.forma === "humana" && ab.que === "puesto" && Math.abs(ab.talla - 1.85) < 1e-6 && /puesto \d+/.test(ab.label), JSON.stringify(ab));
  await p.evaluate(() => {
    const c = window.codeshipS3;
    const s = c.abeja.vivas.last[0];
    c.putAt(s.x + Math.sin(s.yaw) * 3, s.y + 0.05, s.z + Math.cos(s.yaw) * 3);
    c.look(s.yaw, -0.2);
  });
  await p.waitForTimeout(1200);
  await j.showPanel(".s3-abeja-card");
  const ac = await p.evaluate(() => {
    const el = document.querySelector(".s3-abeja-card");
    return { open: !!el?.checkVisibility() && document.body.classList.contains("panel-on"), text: el?.innerText ?? "", spells: [...(el?.querySelectorAll("li[data-hechizo]") ?? [])].map((li) => li.dataset.hechizo) };
  });
  j.check("junto a ella, el botón naranja abre su tarjeta: hechicera de nivel 3 y su grimorio con sus hechizos enteros (el cambio de forma incluido, T54; T56: 10, Rastrear y el Elemental con todas sus opciones)", ac.open && /nivel 3/.test(ac.text) && ac.spells.length >= 10 && ac.spells.includes("cambio-de-forma") && ac.spells.includes("elemental") && ac.spells.includes("rastrear"), `${ac.spells.length}: ${ac.text.slice(0, 160)}`);
  await capture(j, "abeja-hechicera", "La abeja hechicera en su puesto, con su grimorio");
  await j.tapInteraction("Cerrar la tarjeta de la abeja");
  const foot = "entrenamiento:pupa";

  // EXPERIENCIA_TRAMO=pupa-tablones: only the pupa and the two census boards (a short run while they change).
  const only = process.env.EXPERIENCIA_TRAMO === "pupa-tablones";
  if (!only) {
  // ── D7 (Berón 2026-12-08: «en el santuario 3 solo existen los insectos gigantes maestros»): no other insects in the
  // hall: neither the giant insects' chain (drawn before when the maestros were off) nor the lake's larvae.
  await goArea(j, foot, "La abeja: nace del agujero negro");
  const solo = await p.evaluate(() => {
    const c = window.codeshipS3;
    const nave = c.biome.maestros.root.parent;
    return { carbonifero: !!nave.getObjectByName("carbonifero"), cadena: !!nave.getObjectByName("insectos-gigantes"), vida: "life" in c.biome || "carbon" in c.biome };
  });
  j.check("D7 y D33: en la nave solo viven los maestros: ni la cadena de insectos gigantes, ni larvas, ni la flora del Carbonífero", !solo.carbonifero && !solo.cadena && !solo.vida, JSON.stringify(solo));

  }
  // ── The breeding room inside the mountain: its census board (D7: the maestros, the plants and the Carboniferous).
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
  j.check("D7 y D33: el tablón del criadero cuenta a los 17 maestros (los únicos de la nave) y qué hacen, sin la cadena de insectos, las larvas, plantas que no se ven ni el Carbonífero", c.open && /Censo de la nave/.test(c.text) && c.rows.filter((r) => r.id.startsWith("maestro-")).length === 17 && c.rows.every((r) => r.id.startsWith("maestro-")) && !/Carbonífero/.test(c.text), `${c.rows.length} filas: ${c.rows.map((r) => r.id).join(", ")}`);
  j.check("cada maestro dice qué hace ahora", /maestr[oa] de/.test(row("maestro-abeja")), row("maestro-abeja"));
  const floor = await p.evaluate(() => [...new Set(window.codeshipS3.layout.hollow.s1.instances.filter((q) => q.area === "servicios:piso-4").map((q) => q.model))]);
  j.check("el criadero es el piso de cría del santuario 1 adaptado: cebos, cocina del concentrado, recinto de la educación y gigantes que llegan; ni oseznos ni focas", ["criadero-recinto-nectar", "criadero-cocina-concentrado", "criadero-recinto-educacion", "abeja", "mosca"].every((m) => floor.includes(m)) && !floor.includes("osezno") && !floor.includes("cria-foca"), floor.join(", "));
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

  // ── D36 (T46): the hall is a sphere: under the clear lake its lower half (the Sun's night), over it the upper one with
  // Sagittarius A*, both round the lake's middle. T35 (D18): no island. D33: no Carboniferous forest. D32: the cedars bare.
  const esfera = await p.evaluate(() => {
    const c = window.codeshipS3;
    let scene = c.rig;
    while (scene.parent) scene = scene.parent;
    const low = scene.getObjectByName("nave-esfera-abajo");
    const sky = scene.getObjectByName("nave-cielo-via-lactea");
    const radius = (o) => {
      if (!o) return [0, 0];
      const p = o.geometry.getAttribute("position");
      let lo = Infinity;
      let hi = -Infinity;
      for (let i = 0; i < p.count; i += 97) {
        const r = Math.hypot(p.getX(i) - 9000, p.getY(i), p.getZ(i) - 9000);
        lo = Math.min(lo, r);
        hi = Math.max(hi, r);
      }
      return [lo, hi];
    };
    return { abajo: !!low && low.children.length >= 3, arriba: radius(sky), suelo: radius(low?.getObjectByName("nave-abajo-noche")), bosque: c.layout.areas.some((a) => a.id === "entrenamiento:bosque-carbonifero"), isla: c.layout.areas.some((a) => a.id === "entrenamiento:isla"), carbonifero: !!scene.getObjectByName("carbonifero"), follaje: !!scene.getObjectByName("arbol-follaje") };
  });
  const round = (r) => r[0] > 1025 && r[1] < 1028;
  j.check("la nave es una esfera (D36): su mitad de abajo, bajo el agua clara, y la de arriba con Sagitario A*, a 1025 m del centro; sin isla, sin bosque del Carbonífero (D33) y cedros sin placas del follaje (D32)", esfera.abajo && round(esfera.arriba) && round(esfera.suelo) && !esfera.bosque && !esfera.isla && !esfera.carbonifero && !esfera.follaje, JSON.stringify(esfera));
  // ── D43, D48 (T50): Sagittarius A* in the sphere's middle, the Sun and the planets in glass spheres with their statues,
  // turning and going round (the Sun round the black hole, the planets round the Sun); no murals on the wall.
  const centro = await p.evaluate(async () => {
    const c = window.codeshipS3;
    let scene = c.rig;
    while (scene.parent) scene = scene.parent;
    const bh = scene.getObjectByName("sagitario-a");
    const sol = scene.getObjectByName("esfera-sol");
    const tierra = scene.getObjectByName("esfera-tierra");
    const at = (o) => ({ x: o.position.x, y: o.position.y, z: o.position.z });
    // Its clock runs only inside the hall: she goes to the south tunnel's edge for a moment, then back.
    const back = { x: c.body.x, y: c.body.y, z: c.body.z };
    c.putAt(9000, 0, 7977);
    await new Promise((r) => setTimeout(r, 1500));
    const a = { sol: at(sol), tierra: at(tierra), q: tierra.quaternion.clone() };
    await new Promise((r) => setTimeout(r, 2500));
    const after = { sol: at(sol), tierra: at(tierra) };
    c.putAt(back.x, back.y, back.z);
    const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
    const esferas = ["sol", "mercurio", "venus", "tierra", "marte", "jupiter", "saturno", "urano", "neptuno"].filter((id) => scene.getObjectByName(`esfera-${id}`)?.getObjectByName(`estatuas-${id}`)?.geometry.getAttribute("position").count > 100).length;
    return {
      enElCentro: !!bh && Math.hypot(bh.position.x - 9000, bh.position.y, bh.position.z - 9000) < 1,
      esferas,
      solSeMueve: d(after.sol, a.sol) > 0.5,
      tierraOrbita: d(after.tierra, a.tierra) > 2,
      tierraGira: tierra.quaternion.angleTo(a.q) > 0.05,
      murales: !!scene.getObjectByName("nave-murales-planetas"),
    };
  });
  j.check("D43 (T50): Sagitario A* en el centro; el Sol y los 8 planetas en esferas de vidrio con sus estatuas (D48), que giran y orbitan; sin murales en la pared", centro.enElCentro && centro.esferas === 9 && centro.solSeMueve && centro.tierraOrbita && centro.tierraGira && !centro.murales, JSON.stringify(centro));
  // ── D44 (T52): the colossal trees are born from the wall, a frame round the hall: one mesh per side it faces (at most 6
  // draw calls), all their wood far from the middle (the black hole's, the solar system's and the floors' spheres').
  const marco = await p.evaluate(() => {
    const c = window.codeshipS3;
    let scene = c.rig;
    while (scene.parent) scene = scene.parent;
    const g = scene.getObjectByName("arboles-colosales");
    const meshes = g ? g.children.filter((o) => o.isMesh) : [];
    let near = Infinity;
    let far = 0;
    for (const m of meshes) {
      const pos = m.geometry.getAttribute("position");
      for (let i = 0; i < pos.count; i += 7) {
        // (The roots afloat of the buildings, until T51: at the lake's surface, 512,5 m from the middle.)
        if (Math.abs(pos.getY(i) + 3.1) < 3.2 && Math.hypot(pos.getX(i) - 9000, pos.getZ(i) - 9000) < 560) continue;
        const r = Math.hypot(pos.getX(i) - 9000, pos.getY(i), pos.getZ(i) - 9000);
        near = Math.min(near, r);
        far = Math.max(far, r);
      }
    }
    return { meshes: meshes.length, names: meshes.map((m) => m.name), near: Math.round(near), far: Math.round(far), viejos: !!scene.getObjectByName("arbol-colosal:ciencias") };
  });
  j.check("los árboles colosales nacen de la pared como un marco (D44): a más de 760 m del centro y hasta la pared (sus pies y raíces, hundidos en la roca), en 6 mallas como mucho, sin los cedros de pie en el lago", (marco.meshes === 0 || (marco.meshes >= 4 && marco.meshes <= 6 && marco.near > 760)) && marco.far < 1085 && !marco.viejos, JSON.stringify(marco));
  // The giant insects of the hall are its MAESTROS (T11, data/maestros.ts): insect-humans with their jornada. D34: no
  // school. D45, D46 (T53, Berón 2026-12-10: «en lugar de ser horas estáticas para todo el mundo se pueden juntar a la
  // rotación de tareas»; «usan las mismas construcciones humanas»): at 7 each does the yoga, trains or gives class in the
  // area the rotation gives him (the yoga room, the gym, the calisthenics or the classroom), at human size; never all in
  // the same one.
  await goArea(j, "entrenamiento:compuerta-sur:tunel", "Túnel de la compuerta sur");
  await p.evaluate(() => window.codeshipS3.setHour(7.1));
  let ms;
  // (A jump of the clock puts each where his day puts him; a few seconds to draw them.)
  for (let k = 0; k < 90; k++) {
    await p.waitForTimeout(k ? 1000 : 1500);
    ms = await p.evaluate(() => {
      const m = window.codeshipS3.biome.maestros;
      const por = {};
      for (const h of m.last) if (["yoga", "entrenar", "clase"].includes(h.que) && h.talla < 2) por[h.label.match(/le toca (.*?) \(/)?.[1] ?? "?"] = (por[h.label.match(/le toca (.*?) \(/)?.[1] ?? "?"] ?? 0) + 1;
      return { n: m.last.length, drawn: m.pool.cerca, enArea: m.last.filter((h) => ["yoga", "entrenar", "clase"].includes(h.que) && h.talla < 2 && h.y < 100 && /le toca/.test(h.label)).length, por, alto: m.last.filter((h) => h.y > 100).length, otros: m.last.filter((h) => !/le toca/.test(h.label)).map((h) => h.label), mantis: m.vida.puesto("mantis").est, mosca: m.vida.puesto("drosophila").est, calls: window.__codeshipFrame?.calls ?? 0 };
    });
    if (ms.n === 17 && ms.enArea === 17) break;
  }
  maxCalls = Math.max(maxCalls, ms.calls);
  const AFORO = { "la sala de yoga": 9, "el gimnasio": 30, "la calistenia, el parkour y el crossfit": 20, "el aula": 25 };
  j.check("D45, D46: los 17 maestros insecto-humanos, dibujados con su esqueleto, a las 7 en el área que les da la rotación, a talla humana en los pisos humanos (no en las ramas), en tres áreas o más y ninguna por encima de su aforo", ms.n === 17 && ms.drawn === 17 && ms.enArea === 17 && ms.alto === 0 && Object.keys(ms.por).length >= 3 && Object.entries(ms.por).every(([a, v]) => v <= (AFORO[a] ?? 0)), JSON.stringify(ms));
  j.check("a su tamaño ×400: la mosca de la fruta de pie ≈ 1,2 m, la mantis ≈ 30 m", ms.mosca > 1 && ms.mosca < 1.6 && ms.mantis > 25, JSON.stringify(ms));
  // D34, D45: the class floor, the campus's classroom on the crown of Ciencias, at human size: at 16 only the group the
  // rotation gives it (before, all 17 at once: «¿el aula es muy pequeña?»).
  await p.evaluate(() => window.codeshipS3.setHour(16.2));
  let enAula = 0;
  let aula;
  for (let k = 0; k < 60; k++) {
    await p.waitForTimeout(1000);
    aula = await p.evaluate(() => {
      const c = window.codeshipS3;
      const A = c.layout.areas.find((a) => a.id === "entrenamiento:aulas");
      const hs = c.biome.maestros.last;
      return { en: hs.filter((h) => /el aula/.test(h.label) && h.talla < 2 && Math.hypot(h.x - A.centre.x, h.z - A.centre.z) < 9 && Math.abs(h.y - A.floorY) < 0.5).length, tocaAula: hs.filter((h) => /le toca el aula/.test(h.label)).length, otros: hs.filter((h) => !/el aula/.test(h.label)).map((h) => h.label) };
    });
    enAula = aula.en;
    if (enAula > 0 && enAula === aula.tocaAula) break;
  }
  j.check("D34, D45: en la hora de clase van al aula del campus (el piso de clase) a talla humana solo los que les toca, un grupo: nunca se llena", enAula > 0 && enAula === aula.tocaAula && enAula <= 8, JSON.stringify(aula));
  await goArea(j, "entrenamiento:aulas", "Aulas");
  // In the classroom, by its blackboard, looking at them (the classroom is small: they stand close).
  await p.evaluate(() => {
    const c = window.codeshipS3;
    const A = c.layout.areas.find((a) => a.id === "entrenamiento:aulas");
    c.putAt(A.centre.x, A.floorY, A.centre.z);
    c.look(2.74, -0.35);
  });
  await capture(j, "maestros-aula", "Los maestros a quienes toca el aula, a talla humana");
  // At night they sleep on the colossal trees' branches (the social ones in a nest under a fork).
  await p.evaluate(() => window.codeshipS3.setHour(23));
  let perched = 0;
  for (let k = 0; k < 90 && perched < 17; k++) {
    await p.waitForTimeout(1000);
    perched = await p.evaluate(() => window.codeshipS3.biome.maestros.last.filter((h) => h.tarea === "dormir" && h.y > 60).length);
  }
  const awake = await p.evaluate(() => window.codeshipS3.biome.maestros.last.filter((h) => !(h.tarea === "dormir" && h.y > 60)).map((h) => `${h.label} (${Math.round(h.x)}, ${Math.round(h.y)}, ${Math.round(h.z)})`));
  j.check("de noche los maestros duermen en las ramas de los árboles colosales (las sociales, en su nido) o, sin árboles (D56), en los rellanos de las esferas-piso", perched === 17, `${perched}${awake.length ? `; ${awake.join("; ")}` : ""}`);
  await capture(j, "insectos-posados", "Los maestros duermen en las ramas de los cedros de la pared");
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
