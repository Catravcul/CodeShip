// PX-51 Sanctuary 3, the biome of the air and the heights (docs/design/bioma-s3.md, pupa-abeja.md, larvas-lago.md,
// carbonifero.md), on an iPhone 13 with visible taps only. The «Isla de las alturas» is a mountain of the Karakoram from
// the river to the snows with its real fauna (Galápagos since T81); since D62 no inside of the mountain (before, another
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
  // D110 (T88): an area in the other zone of the 3 (the kingdom or the island) reloads the page through the cloud layer.
  const mode = () => j.page.evaluate(() => window.codeshipS3?.mode ?? null).catch(() => null);
  const settle = async () => {
    await j.page.waitForTimeout(800);
    for (let i = 0; i < 240 && (await mode()) !== "libre"; i++) await j.page.waitForTimeout(500);
    await j.page.waitForTimeout(1200);
  };
  // H1–H3 (2026-12-15): the Mapa lists the places of interest of her zone, and each zone as a row: a place that is not
  // listed (the research station) is reached through its zone's row and then, «Ir» being a teleport here, at its point.
  if (!(await j.page.locator(`.areas-window [data-pick="${id}"]`).count())) {
    const zona = ["bioma", "glaciar"].includes(island) ? "isla" : "reino";
    let ok = true;
    if ((await j.page.evaluate(() => window.codeshipS3.zona)) !== zona) {
      await j.tap(`.areas-window [data-pick="zona:${zona}"]`, `${zona === "isla" ? "La isla" : "El reino"} en el mapa`);
      ok = await j.tap(`.areas-window [data-area="zona:${zona}"]`, `Ir: ${zona === "isla" ? "la isla" : "el reino"}`);
      await settle();
    } else await j.tap(".areas-window .x", "Cerrar el mapa");
    const at = await j.page.evaluate((a) => {
      const c = window.codeshipS3;
      const pt = c.layout.areas.find((q) => q.id === a)?.point;
      return !!pt && c.placeAt(pt);
    }, id);
    await settle();
    return ok && at && (await mode()) === "libre";
  }
  await j.tap(`.areas-window [data-pick="${id}"]`, `${title} en el mapa`);
  const ok = await j.tap(`.areas-window [data-area="${id}"]`, `Ir: ${title}`);
  await settle();
  return ok && (await mode()) === "libre";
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
  await j.tap('.start-screen .mw-pick[data-pick="reino"]', "Escenario: el reino de las nubes");
  await j.tap('.start-screen .mw-go[data-go="reino"]', "Entrar: el reino de las nubes");
  await p.waitForFunction(() => window.codeshipS3, null, { timeout: 120000 });
  await p.waitForFunction(() => performance.getEntriesByName("codeship-primer-fotograma").length > 0, null, { timeout: 60000 }).catch(() => {});
  await j.detectGpu();
  await p.waitForTimeout(1200);
  await j.resetPerf();

  // «Ir» by teleport: in the 3 it is set in the Mapa's gear (T74).
  await j.s3Travel("teletransporte");

  const zones = ["estacion", "estepa", "rio", "bosque", "enebral", "garganta", "pradera", "pedrera", "farallon", "cresta", "nieves"].map((z) => `bioma:${z}`);
  const isl = await p.evaluate(() => {
    const c = window.codeshipS3;
    return { name: c.layout.islands.find((i) => i.id === "bioma")?.name, areas: c.layout.areas.filter((a) => a.island === "bioma").map((a) => ({ id: a.id, belt: a.belt?.id })), pupa: c.layout.areas.find((a) => a.id === "entrenamiento:pupa"), globe: c.layout.areas.some((a) => a.id.includes("globo")) };
  });
  j.check("la Isla de las alturas tiene sus zonas del río a las nieves (sin interior de montaña, D62)", isl.name === "Isla de las alturas" && zones.every((z) => isl.areas.some((a) => a.id === z)), isl.areas.map((a) => a.id).join(", "));
  j.check("el Mapa tiene la abeja en su nube (D64), y ya no el globo de nubes", !!isl.pupa && !isl.globe, JSON.stringify(isl.pupa?.label));

  let maxCalls = 0;
  // ── D64 (T65): the bee is born of her cloud, by the crown of the summit (since D62 there is no hall, no gates, no
  // black hole in the 3). «Ir» from the Map takes her to its lookout; from there she sees the cloud with the brood cell.
  let went = await goArea(j, "entrenamiento:pupa", "La abeja: nace en su nube");
  const mirador = await p.evaluate(() => ({ body: window.codeshipS3.body, sigue: window.codeshipS3.siguiendo, pt: window.codeshipS3.layout.graph.points.find((q) => q.id === "entrenamiento:pupa:mirador") }));
  // O16: the bee's place is the bee (before she is born, her sphere), and she keeps by her; else its lookout.
  j.check("«Ir» la lleva junto a la abeja en su esfera (O16) o al mirador de su nube (D64)", went && !!mirador.pt && (!!mirador.sigue || Math.hypot(mirador.body.x - mirador.pt.x, mirador.body.z - mirador.pt.z) < 2) && mirador.body.motion !== "agua", JSON.stringify(mirador));
  // The young larva curled on the cell's bottom (day ~4 of 19).
  await p.evaluate(() => (window.codeshipS3.abeja.k = 0.22));
  const cuna = await p.evaluate(() => {
    const C = window.codeshipS3.abeja.plan.cell;
    const q = C.cuna ?? C;
    return { x: q.x, y: q.y ?? C.midY, z: q.z };
  });
  await lookAt(j, cuna.x, cuna.z);
  // T109 (D142): the sphere is no longer at her eye height: tilt to it (up or down) from where the camera is.
  const up = await p.evaluate(([x, y, z]) => {
    const e = window.codeshipS3.camera.position;
    return Math.atan2(y - e.y, Math.hypot(x - e.x, z - e.z));
  }, [cuna.x, cuna.y, cuna.z]);
  await tilt(j, Math.max(-1.2, Math.min(1.2, up)));
  await p.waitForTimeout(1500);
  const seen = await p.evaluate(([x, y, z]) => {
    const c = window.codeshipS3;
    const v = new c.camera.position.constructor(x, y, z).project(c.camera);
    const px = ((v.x + 1) / 2) * window.innerWidth;
    const py = ((1 - v.y) / 2) * window.innerHeight;
    const on = Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1;
    return { on, px: Math.round(px), py: Math.round(py), names: on ? c.pick(px, py).names : [] };
  }, [cuna.x, cuna.y, cuna.z]);
  j.check("desde el mirador se ve la nube de la abeja, donde está su celda (D64; antes el agujero negro, D55, y el panal, D13)", seen.on && seen.names.length > 0, JSON.stringify(seen));
  // At the lookout the label says the cell's stage (s3-abeja.ts: her area or her lookout).
  // (The same label names a maestro passing closer, now that they walk the floors by the lookout: wait for him to go.)
  const etiqueta = () => p.evaluate(() => document.querySelector(".s3-pupa-etapa:not(.hidden)")?.textContent ?? "");
  let tag = await etiqueta();
  for (let i = 0; i < 20 && !/^La abeja/.test(tag); i++) {
    await p.waitForTimeout(1000);
    tag = await etiqueta();
  }
  j.check("en el mirador, la etiqueta dice la etapa de la abeja: la larva en el fondo de la celda", /La abeja, (dentro de su nube|en su esfera) · .*[Ll]arva/.test(tag), tag);
  maxCalls = Math.max(maxCalls, await p.evaluate(() => window.__codeshipFrame?.calls ?? 0));
  await capture(j, "pupa-larva", "La nube de la abeja: la larva");
  await p.evaluate(() => (window.codeshipS3.abeja.k = 12 / 19));
  await p.waitForTimeout(800);
  tag = await p.evaluate(() => document.querySelector(".s3-pupa-etapa:not(.hidden)")?.textContent ?? "");
  j.check("la etiqueta sigue la etapa de la abeja", /La abeja, (dentro de su nube|en su esfera) · \S|Su nube · otra abeja|Abeja n\.º \d+: \S/.test(tag), tag);
  await capture(j, "pupa", "La nube de la abeja con la pupa");

  // ── D34 (T44, Berón 2026-12-09): the bee is born a sorceress of level 3, knowing every task and spell of sanctuary 3.
  // O1/O4 (Berón 2026-12-16 17:37: «retira [la forma humana y las jornadas], de momento pasarán en su forma animal jugando
  // con el guardián de su área»): no jornada nor human form; she flies in the dragon's wake, playing. Near her, the orange
  // button shows her card with her grimorio (she flies fast: the run keeps her beside her while it opens it).
  await p.evaluate(() => {
    const c = window.codeshipS3;
    c.abeja.abejas = [{ n: 1, nacido: 0 }];
    c.setHour(9.3);
  });
  await p.waitForTimeout(1500);
  const ab = await p.evaluate(() => window.codeshipS3.abeja.vivas.last[0]);
  j.check("O1, O4: la abeja, hechicera de nivel 3, en su forma de abeja, vuela en la estela del dragón jugando (sin jornada ni forma humana)", ab?.forma === "abeja" && ab.que === "bailar" && ab.vuela && /dragón/.test(ab.label), JSON.stringify(ab));
  // O16: as a player, «Personajes» → the bee: beside her, and with her (the same gap) until the stick moves.
  const sigo = await p.evaluate(() => {
    window.codeshipS3.goToTrainer("abeja:1");
    return window.codeshipS3.siguiendo;
  });
  j.check("O16: «Personajes» la deja junto a la abeja y va con ella", /Abeja/.test(sigo ?? ""), String(sigo));
  await p.waitForTimeout(300);
  await j.showPanel(".s3-abeja-card");
  const ac = await p.evaluate(() => {
    const el = document.querySelector(".s3-abeja-card");
    return { open: !!el?.checkVisibility() && document.body.classList.contains("panel-on"), text: el?.innerText ?? "", spells: [...(el?.querySelectorAll("li[data-hechizo]") ?? [])].map((li) => li.dataset.hechizo) };
  });
  // Done with her: let go of her (as the stick does), or following her up to the kingdom would reload the page (CI).
  await p.evaluate(() => window.codeshipS3.dejarDeSeguir());
  j.check("junto a ella, el botón naranja abre su tarjeta: hechicera de nivel 3 y su grimorio con sus hechizos enteros (el cambio de forma incluido, T54; T56: 10, Rastrear y el Elemental con todas sus opciones)", ac.open && /nivel 3/.test(ac.text) && ac.spells.length >= 10 && ac.spells.includes("cambio-de-forma") && ac.spells.includes("elemental") && ac.spells.includes("rastrear"), `${ac.spells.length}: ${ac.text.slice(0, 160)}`);
  await capture(j, "abeja-hechicera", "La abeja hechicera con el dragón, con su grimorio");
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
    // Since the windmill floors (T109) the education pen's 1,2 m rail stands between where «Ir» leaves her and the
    // board: she walks the floor's own way (its graph, as «Ir» does) to its point nearest the board, then the last
    // steps with the stick.
    const via = await p.evaluate((hb) => {
      const c = window.codeshipS3;
      const q = c.layout.graph.points.filter((p) => Math.abs(p.y - hb.y) < 2).sort((a, b) => Math.hypot(a.x - hb.x, a.z - hb.z) - Math.hypot(b.x - hb.x, b.z - hb.z))[0];
      if (q) c.walkTo(q.id, "Al tablón del censo");
      return q?.id;
    }, hb);
    if (via) await j.untilArrived(async () => { const b = await p.evaluate(() => ({ body: window.codeshipS3.body, mode: window.codeshipS3.mode })); return b; }, (s) => s.mode === "libre", 60000);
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
  j.check("el botón naranja abre el censo de la isla (T81)", c.open && /Censo de la isla/.test(c.text), String(c.rows.length));
  j.check("el tablón de la cabaña cuenta la fauna real de fuera, la de Galápagos desde T81 (tortuga gigante, iguanas, gavilán…), y sus plantas, sin los insectos gigantes", c.rows.length >= 15 && !!row("tortuga") && !!row("gavilan") && !!row("opuntia") && !row("abeja") && !row("meganeuropsis"), `${c.rows.length} filas: ${c.rows.map((r) => r.id).join(", ")}`);
  wide = await fits();
  j.check("cada fila del censo cabe en el móvil de 390 px", wide.over.length === 0 && wide.card <= wide.vw, JSON.stringify(wide));
  await capture(j, "censo", "Censo de la isla");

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

  // (The ship's checks, D36 sphere, D43 Sagittarius A* with the solar system and D44 colossal trees, went with the ship
  // to sanctuary 2, D61: none of it is in the 3 since D62.)
  // The giant insects of the hall are its MAESTROS (T11, data/maestros.ts): insect-humans with their jornada. D34: no
  // school. D45, D46 (T53, Berón 2026-12-10: «en lugar de ser horas estáticas para todo el mundo se pueden juntar a la
  // rotación de tareas»; «usan las mismas construcciones humanas»): at 7 each does the yoga, trains or gives class in the
  // area the rotation gives him (the yoga room, the gym, the calisthenics or the classroom), at human size; never all in
  // the same one.
  await goArea(j, "entrenamiento:aulas", "Aulas"); // (D118: no take-off apron; the crown's «Ir» row is the residence's, «aquí» in A6's Mapa)
  await p.evaluate(() => window.codeshipS3.setHour(7.1));
  let ms;
  // (A jump of the clock puts each where his day puts him; a few seconds to draw them.)
  for (let k = 0; k < 90; k++) {
    await p.waitForTimeout(k ? 1000 : 1500);
    ms = await p.evaluate(() => {
      const m = window.codeshipS3.biome.maestros;
      const por = {};
      for (const h of m.last) if (["yoga", "entrenar", "clase"].includes(h.que) && h.talla < 2) por[h.label.match(/le da (.*?), a talla humana/)?.[1] ?? "?"] = (por[h.label.match(/le da (.*?), a talla humana/)?.[1] ?? "?"] ?? 0) + 1;
      return { n: m.last.length, drawn: m.pool.cerca, enArea: m.last.filter((h) => ["yoga", "entrenar", "clase"].includes(h.que) && h.talla < 2 && /su jornada de hoy le da/.test(h.label)).length, por, alto: m.last.filter((h) => h.talla >= 2).length, otros: m.last.filter((h) => !/su jornada de hoy le da/.test(h.label)).map((h) => h.label), mantis: m.vida.puesto("mantis").est, mosca: m.vida.puesto("drosophila").est, calls: window.__codeshipFrame?.calls ?? 0 };
    });
    if (ms.n === 17 && ms.enArea === 17) break;
  }
  maxCalls = Math.max(maxCalls, ms.calls);
  const AFORO = { "la sala de yoga": 9, "el gimnasio": 30, "la calistenia, el parkour y el crossfit": 20, "el aula": 25 };
  j.check("D45, D46: los 17 maestros insecto-humanos, dibujados con su esqueleto, a las 7 en el área que les da la rotación, a talla humana en los pisos humanos, en tres áreas o más y ninguna por encima de su aforo", ms.n === 17 && ms.drawn === 17 && ms.enArea === 17 && ms.alto === 0 && Object.keys(ms.por).length >= 3 && Object.entries(ms.por).every(([a, v]) => v <= (AFORO[a] ?? 0)), JSON.stringify(ms));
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
      return { en: hs.filter((h) => /el aula/.test(h.label) && h.talla < 2 && Math.hypot(h.x - A.centre.x, h.z - A.centre.z) < 9 && Math.abs(h.y - A.floorY) < 0.5).length, tocaAula: hs.filter((h) => /le da el aula/.test(h.label)).length, otros: hs.filter((h) => !/el aula/.test(h.label)).map((h) => h.label) };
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
  // At night they sleep (in the 3 there are no colossal trees: D56, D62; on their floors' clouds).
  await p.evaluate(() => window.codeshipS3.setHour(23));
  let perched = 0;
  for (let k = 0; k < 90 && perched < 17; k++) {
    await p.waitForTimeout(1000);
    perched = await p.evaluate(() => window.codeshipS3.biome.maestros.last.filter((h) => h.tarea === "dormir").length);
  }
  const awake = await p.evaluate(() => window.codeshipS3.biome.maestros.last.filter((h) => !(h.tarea === "dormir")).map((h) => `${h.label} (${Math.round(h.x)}, ${Math.round(h.y)}, ${Math.round(h.z)})`));
  j.check("de noche los 17 maestros duermen (sin árboles colosales en el 3: D56, D62)", perched === 17, `${perched}${awake.length ? `; ${awake.join("; ")}` : ""}`);
  await capture(j, "insectos-posados", "Los maestros duermen");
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
