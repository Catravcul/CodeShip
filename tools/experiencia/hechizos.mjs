// PX-52 The spells set free (T48; Berón 2026-12-10, D38–D40; docs/design/grimorio.md), on an iPhone 13 with visible taps:
// «Volar» from the grimorio takes her off the floor by herself and closes the grimorio; in the air A held climbs, X held
// goes down, the «Moverse» stick carries her (no gravity change, no walls to walk on: D40); on land, inside the
// mountain, the elementals are cast (D38: no rule of the sea) and the rock rests on the floor, not through it; «Seis
// manos» gives her four arms of light, seen, and lets her climb higher (D39). T54 (D49): Volar, Talla and Cambio de
// forma are state spells: on until tapped again in the grimorio (which marks them ✓); touching the floor does not land
// her (until T56 ZR «Al suelo» did; now only cancelling it); Cambio de forma opens a selector of forms
// and she takes the bee's with her hair, face and shirt. T55 (D50): the spells mode hides the sticks and fills the pad's
// area with the spells and their filters; a state spell is lit while it lasts and a tap puts it out; Cambio de forma
// opens its selector of forms on the pad. T56 (D51–D54): no ZR in the air (she stops flying by cancelling «Volar»); Talla
// opens a selector of sizes; the spells that shared a base are one with a selector («Elemental»: fire, earth…;
// «Rastrear»: the orca's echo, the walrus's whiskers); the magic energy's bar goes down when she casts and fills again.
// Captures in the report.

const S = (letter) => `.switch-pad [data-letter="${letter}"]`;
// T54: a state spell that is on is named «✓ Volar» (the Cambio de forma, «✓ <la forma>»).
// T55: the spells' buttons of the spells mode.
const spell = (name) => `.switch-pad .hz-btn[aria-label^="Hechizo «${name}»"], .switch-pad .hz-btn[aria-label^="Hechizo «✓ ${name}»"]`;
/**
 * T66 (D72): a unique event (the bee born in the comb while she plays) is a cinematic that hides the whole interface but
 * «Saltar»: the journey skips it, as a player would, and checks that it hid everything.
 */
async function saltarCine(j) {
  const p = j.page;
  if (!(await p.evaluate(() => document.body.classList.contains("en-cinematica")))) return;
  const hid = await p.evaluate(() => getComputedStyle(document.querySelector(".ap-toggle")).visibility === "hidden" && !!document.querySelector(".cine-saltar")?.checkVisibility());
  j.check("T66 (D72): una cinemática (nace la abeja) oculta toda la interfaz y deja solo «Saltar»", hid, String(hid));
  await j.tap(".cine-saltar", "Saltar la cinemática");
  await p.waitForTimeout(300);
}
/**
 * T66 (D69): the grimorio is a tree menu: no «Todos»; the catalogue that holds the spell is opened (back to the root with
 * «Volver», then each catalogue until it shows up).
 */
async function abrirCon(j, name) {
  const p = j.page;
  await saltarCine(j);
  const vis = () => p.evaluate((sel) => !!document.querySelector(sel)?.checkVisibility(), spell(name));
  if (await vis()) return true;
  if (!(await p.evaluate(() => document.body.classList.contains("in-grimorio")))) await j.tap(".ap-toggle", "Hechizos");
  await p.waitForTimeout(250);
  for (let i = 0; i < 4 && (await p.evaluate(() => !!document.querySelector(".switch-pad .hz-volver"))); i++) await j.tap(".switch-pad .hz-volver", "Volver");
  for (const c of ["estado", "mundo", "cuerpo", "elementos"]) {
    await p.waitForTimeout(200);
    await j.tap(`.switch-pad .hz-cat[data-hz="cat"][data-v="${c}"]`, `Catálogo «${c}»`);
    await p.waitForTimeout(200);
    if (await vis()) return true;
    await j.tap(".switch-pad .hz-volver", "Volver");
  }
  return false;
}
/** T54: the button of a spell in the spells mode (opened and closed again): its accessible name. */
async function spellLabel(j, name) {
  const p = j.page;
  await j.tap(".ap-toggle", "Hechizos");
  await p.waitForTimeout(250);
  await abrirCon(j, name);
  const l = await p.evaluate((sel) => document.querySelector(sel)?.getAttribute("aria-label") ?? "", spell(name));
  await j.tap(".ap-toggle", "Mover");
  return l;
}
const pad = (p) =>
  p.evaluate(() => Object.fromEntries(["A", "X", "ZR", "B"].map((k) => [k, document.querySelector(`.switch-pad [data-letter="${k}"]`)?.getAttribute("aria-label") ?? ""])));
const state = (p) => p.evaluate(() => ({ body: window.codeshipS3.body, flying: window.codeshipS3.vuelo.flying, grimorio: document.body.classList.contains("in-grimorio"), activos: window.codeshipS3.grimorio.activos, forma: window.codeshipS3.grimorio.forma, talla: window.codeshipS3.grimorio.talla }));

async function capture(j, label, title) {
  await j.page.waitForTimeout(400);
  await j.shot(label);
  const over = await j.overlaps();
  j.check(`${title}: ningún botón se solapa con otro`, over.length === 0, over.slice(0, 4).join("; "));
}

/**
 * To the spells mode (T55: the switch between the sticks) and taps a spell (T56: and, if it opens a selector, the choice
 * `opcion`); back to moving if the mode stays.
 */
async function cast(j, name, opcion) {
  const p = j.page;
  await saltarCine(j);
  if (!(await p.evaluate(() => document.body.classList.contains("in-grimorio")))) await j.tap(".ap-toggle", "Hechizos");
  // T66: the catalogue that holds it.
  await abrirCon(j, name);
  let ok = await j.tap(spell(name), `Hechizo «${name}»`);
  // T82 (D107): a spell with options and ranges (Talla, Rastrear, Impulso, Cuidar, Elemental): only that option marked
  // («Todas» off first), then its run button.
  const ajustes = () => p.evaluate(() => !!document.querySelector('.switch-pad .hz[data-nivel="ajustes"]'));
  if (ok && opcion && (await ajustes())) {
    if (await p.evaluate(() => !!document.querySelector(".switch-pad .hz-todas"))) {
      if (!(await p.evaluate(() => !!document.querySelector(".switch-pad .hz-todas.on")))) await j.tap(".switch-pad .hz-todas", "Todas");
      await j.tap(".switch-pad .hz-todas", "Todas: ninguna");
    }
    ok = await j.tap(`.switch-pad .hz-aj[data-v="${opcion}"]`, `${name}: ${opcion}`);
    if (ok && opcion !== "humana") ok = await j.tap(".switch-pad .hz-ejecutar", `${name}: ejecutar`);
  } else if (ok && opcion) ok = await j.tap(`.switch-pad .hz-op[data-v="${opcion}"]`, `${name}: ${opcion}`);
  else if (ok && (await ajustes())) ok = await j.tap(".switch-pad .hz-ejecutar", `${name}: ejecutar`);
  await p.waitForTimeout(150);
  const said = await p.evaluate(() => document.querySelector(".cab-toast")?.textContent ?? "");
  if (await p.evaluate(() => document.body.classList.contains("in-grimorio"))) await j.tap(".ap-toggle", "Mover");
  return ok ? said : "";
}

/** What the spells mode shows (T55): the sticks and rings seen, the spells, the filters and which is on. */
const modo = (p) =>
  p.evaluate(() => ({
    on: document.body.classList.contains("in-grimorio"),
    sticks: [...document.querySelectorAll(".vstick")].filter((e) => e.checkVisibility()).length,
    rings: [...document.querySelectorAll(".switch-pad .ap-btn")].filter((e) => e.checkVisibility()).length,
    spells: [...document.querySelectorAll(".switch-pad .hz-btn[data-v]:not(.hz-cat)")].filter((e) => e.checkVisibility()).map((e) => ({ id: e.dataset.v, on: e.classList.contains("on"), pressed: e.getAttribute("aria-pressed") })),
    // T74: the catalogs are in the slots (no row of their own); inside one, slot 0 is «Volver» with its name.
    filters: [...document.querySelectorAll('.switch-pad .hz-cat[data-hz="cat"]')].filter((e) => e.checkVisibility()).map((e) => e.dataset.v),
    filtro: document.querySelector(".switch-pad .hz-volver")?.dataset.cat ?? "",
    libres: [...document.querySelectorAll(".switch-pad .hz-libre")].length,
    toggle: document.querySelector(".ap-toggle")?.textContent ?? "",
  }));
/** T82 (D107): a spell's settings level (its option buttons, the ones marked, its ranges). */
const ajustesSel = (p) =>
  p.evaluate(() => {
    const el = document.querySelector('.switch-pad .hz[data-nivel="ajustes"]');
    const bs = [...(el?.querySelectorAll(".hz-aj") ?? [])];
    return { open: !!el?.checkVisibility(), formas: bs.map((b) => b.dataset.v), ahora: bs.filter((b) => b.classList.contains("on")).map((b) => b.dataset.v), ranges: document.querySelectorAll('.switch-pad input[type="range"]').length };
  });
/** T55: the selector of the spells mode (the forms of «Cambio de forma»). */
const selector = (p) =>
  p.evaluate(() => {
    // T66 (D69): a spell's choices fill the slots (the tree's last level).
    const el = document.querySelector('.switch-pad .hz[data-nivel="opciones"]');
    return { open: !!el?.checkVisibility(), formas: [...(el?.querySelectorAll('[data-hz="opcion"]') ?? [])].map((b) => b.dataset.v), ahora: el?.querySelector(".hz-op.on")?.dataset.v ?? "" };
  });

export async function hechizos(j) {
  const p = j.page;
  await j.tap('.start-screen .mw-pick[data-pick="reino"]', "Escenario: el reino de las nubes");
  await j.tap('.start-screen .mw-go[data-go="reino"]', "Entrar: el reino de las nubes");
  await p.waitForFunction(() => window.codeshipS3, null, { timeout: 120000 });
  await p.waitForFunction(() => performance.getEntriesByName("codeship-primer-fotograma").length > 0, null, { timeout: 60000 }).catch(() => {});
  await j.detectGpu();
  await p.waitForTimeout(1500);
  await j.resetPerf();

  // Seen from behind (3rd person), inside the mountain on the landing of the Campos' first floor in its glass sphere (D43,
  // T51; the roots afloat at the lake went with the carpets, D42): a floor, not the sea.
  await j.tap(S("capture"), "Vista");
  await j.setup("la llevamos al rellano del piso 1 de los Campos, en su esfera, dentro de la montaña (suelo, no mar)", () => window.codeshipS3.placeAt("campos:piso-1:rellano"));
  await j.setup("le enseñan fuego, tierra y «Seis manos» (los maestros y el asílido) y descansa (energía mágica llena)", () => {
    const g = window.codeshipS3.grimorio;
    for (const id of ["fuego", "tierra", "seis-manos"]) g.aprender(id);
    g.recargar();
    // T66 (D72): the bee's egg back to its start, so that her birth (a cinematic) does not fall in the middle of this.
    window.codeshipS3.abeja.k = 0.2;
    window.codeshipS3.look(0.5, -0.2);
  });
  await p.waitForTimeout(2500);
  const y0 = (await state(p)).body.y;
  const before = await pad(p);
  j.check("en el suelo: A «Saltar», X «Trepar» y ZR libre (sin «Volar» ni control gravitatorio en el mando)", /^Saltar/.test(before.A) && /^Trepar/.test(before.X) && /sin asignar/.test(before.ZR), JSON.stringify(before));

  // ── Volar (D40): from the grimorio, she takes off by herself and the grimorio closes; A / X / ZR are the flight's.
  await cast(j, "Volar");
  await p.waitForTimeout(1800);
  let s = await state(p);
  const air = await pad(p);
  j.check("«Volar» del grimorio la despega sola (unos 2 m) y cierra el grimorio", s.flying && !s.grimorio && s.body.y - y0 > 1.2, `y ${s.body.y.toFixed(2)} (desde ${y0.toFixed(2)}) · grimorio ${s.grimorio}`);
  j.check("en el aire: A «Subir», X «Bajar» (mantener); T56 (D51): ZR libre, como en el suelo (sin «Al suelo»); T74: B libre (las marchas aceleran)", /^Subir/.test(air.A) && /^Bajar/.test(air.X) && /sin asignar/.test(air.ZR) && /sin asignar/.test(air.B), JSON.stringify(air));
  const lv = await spellLabel(j, "Volar");
  j.check("T54: «Volar» queda activo (hechizo de estado) y el grimorio lo marca: «✓ Volar», «ACTIVO: púlsalo para cancelarlo»", s.activos.includes("volar") && /«✓ Volar»/.test(lv) && /ACTIVO/.test(lv), lv.slice(0, 90));
  const y1 = s.body.y;
  // The climb is per simulated second and a frame counts 0,25 s at most: on a slow machine (CI, ~2 fps) 1,8 s held
  // climbs less, so it holds A again (up to 4 times) until she rises or it is clear she does not.
  for (let i = 0; i < 4; i++) {
    await j.hold(S("A"), 1800);
    s = await state(p);
    if (!s.flying || s.body.y - y1 > 3) break;
  }
  j.check("A mantenida sube", s.flying && s.body.y - y1 > 3, `${y1.toFixed(1)} → ${s.body.y.toFixed(1)} m`);
  const from = s.body;
  await j.stick(".vstick.s3-move", 0, -45, 1500);
  await p.waitForTimeout(400);
  s = await state(p);
  j.check("el joystick «Moverse» la lleva en horizontal", s.flying && Math.hypot(s.body.x - from.x, s.body.z - from.z) > 3, `${Math.hypot(s.body.x - from.x, s.body.z - from.z).toFixed(1)} m`);
  const y2 = s.body.y;
  await j.hold(S("X"), 900);
  await p.waitForTimeout(600);
  s = await state(p);
  j.check("X mantenida baja", s.body.y < y2 - 0.3, `${y2.toFixed(1)} → ${s.body.y.toFixed(1)} m`);
  await capture(j, "volar", "Volando con el mando nuevo");
  // Back over the land she took off from (the joystick took her ~7 m on, over the hall's lake; D49 and grimorio.md:
  // over water «lo de debajo» is the water, and the Talla does not grow in it): the joystick back the same.
  await j.stick(".vstick.s3-move", 0, 45, 1500);
  await p.waitForTimeout(400);
  // T54 (D49: «no deja de volar ni aunque toque suelo»): X held all the way down, she touches the floor and keeps flying.
  // (On a slow runner 7 s of frames may not take her all the way down: held again, up to twice, while still above.)
  let under = 0;
  for (let k = 0; k < 3; k++) {
    await j.hold(S("X"), 7000);
    await p.waitForTimeout(400);
    s = await state(p);
    // What is under her (the floor, or the top of something she flies over).
    under = await p.evaluate((b) => window.codeshipS3.grimorio.sueloEn(b.x, b.z, b.y + 0.5), s.body);
    if (!s.flying || s.body.y - under < 0.6) break;
  }
  j.check("T54: bajando hasta tocar lo de debajo no se posa sola: sigue volando a ras (el hechizo sigue activo)", s.flying && s.activos.includes("volar") && Math.abs(s.body.y - under) < 0.6, `y ${s.body.y.toFixed(2)} (debajo ${under.toFixed(2)}) · ${s.flying ? "volando" : "posada"}`);
  await cast(j, "Volar");
  for (let i = 0; i < 40 && (await state(p)).flying; i++) await p.waitForTimeout(400);
  s = await state(p);
  const off = await pad(p);
  j.check("T54, T56 (D51): pulsar «Volar» otra vez en los hechizos lo cancela (así se deja de volar): baja hasta posarse y A vuelve a «Saltar»", !s.flying && !s.activos.includes("volar") && /^Saltar/.test(off.A), `${s.activos} · ${off.A}`);

  // ── T54: Talla, a state spell too: on until cancelled. T56 (D52): it opens a selector of sizes, from insect to colossal.
  await j.setup("recupera la energía", () => window.codeshipS3.grimorio.recargar());
  await j.tap(".ap-toggle", "Hechizos");
  await abrirCon(j, "Talla");
  await j.tap(spell("Talla"), "Hechizo «Talla»");
  await p.waitForTimeout(300);
  // T82 (D107): la Talla es un hechizo con ajustes: un botón por talla (marca la de ahora), el range del alto y «ejecutar».
  const tallas = await ajustesSel(p);
  j.check("T56 (D52), T82 (D107): «Talla» abre sus ajustes: Insecto, Humana (la suya), Gigante y Colosal, con el range del alto", tallas.open && [...tallas.formas].sort().join() === "colosal,gigante,humana,insecto" && tallas.ranges > 0, JSON.stringify(tallas));
  await capture(j, "selector-tallas", "Los ajustes de la Talla");
  await j.tap('.switch-pad .hz-aj[data-v="gigante"]', "Talla: Gigante");
  await j.tap(".switch-pad .hz-ejecutar", "Talla: ejecutar");
  if (await p.evaluate(() => document.body.classList.contains("in-grimorio"))) await j.tap(".ap-toggle", "Mover");
  await p.waitForTimeout(2000);
  s = await state(p);
  j.check("T54, T56: «Gigante» la crece (4,4 m, ×2,75) y queda activa", s.talla > 2.7 && s.activos.includes("talla"), `talla ${s.talla} · ${s.activos}`);
  // Activa, su botón lleva el nombre de la talla tomada («✓ Gigante»).
  await cast(j, "Gigante", "humana");
  await p.waitForTimeout(2000);
  s = await state(p);
  j.check("elegir «Humana» la cancela: vuelve a su tamaño", s.talla === 1 && !s.activos.includes("talla"), `talla ${s.talla} · ${s.activos}`);

  // ── T54: Cambio de forma (D49: «al hacerle clic debería servir como un selector, mostrando las formas posibles»).
  await j.setup("aprende el Cambio de forma (lo saben los maestros y la abeja) y recupera la energía; se mira de frente", () => {
    const c = window.codeshipS3;
    c.grimorio.aprender("cambio-de-forma");
    c.grimorio.recargar();
    // The bee's egg back to its start again (T78: the forms take longer now; her birth, a cinematic, would fall here).
    c.abeja.k = 0.2;
    c.look(c.yaw + Math.PI * 0.75, -0.2);
  });
  // T55: in the spells mode its button opens the selector there, where the filters were.
  await j.tap(".ap-toggle", "Hechizos");
  await abrirCon(j, "Cambio de forma");
  await j.tap(spell("Cambio de forma"), "Hechizo «Cambio de forma»");
  await p.waitForTimeout(400);
  // T78 (D99): every species of the morphology library is a form (~90), in groups (one more level of the tree): her own
  // form first, then Insectos, Tierra, Agua and Alturas.
  const grupos = await p.evaluate(() => [...document.querySelectorAll('.switch-pad .hz-grupo[data-hz="grupo"]')].map((b) => b.dataset.v));
  const sel0 = await selector(p);
  j.check("T78 (D99): «Cambio de forma» abre su forma (humana) y los grupos de formas: Insectos, Tierra, Agua, Alturas", sel0.open && sel0.formas.join() === "humana" && grupos.join() === "insectos,tierra,agua,alturas", `${sel0.formas} · ${grupos}`);
  await j.tap('.switch-pad .hz-grupo[data-v="insectos"]', "Grupo: Insectos");
  const sel = await selector(p);
  sel.formas.unshift("humana");
  // T66 (D69): the choices fill the slots page by page («Más»).
  const primera = [...sel.formas];
  for (let i = 0; i < 4 && (await p.evaluate(() => !!document.querySelector(".switch-pad .hz-mas"))); i++) {
    await j.tap(".switch-pad .hz-mas", "Más");
    const f = (await selector(p)).formas;
    if (f[0] === primera[0]) break;
    sel.formas.push(...f);
  }
  j.check("«Cambio de forma» abre sus opciones en los casilleros (página a página con «Más»): su forma (humana) primero y los 17 insectos de la nave", sel.open && sel.formas.length === 18 && sel.formas[0] === "humana" && sel.formas.includes("abeja") && sel.formas.includes("mantis"), sel.formas.join(", "));
  await capture(j, "selector-formas", "El selector de formas");
  await j.tap('.switch-pad .hz-op[data-v="abeja"]', "Forma: Abeja");
  await p.waitForTimeout(300);
  const lit = await modo(p);
  // T78 (D100: «a veces cierra el selector»): choosing keeps the choices on the slots, the one taken lit.
  j.check("T78: el selector sigue abierto (para cambiar otra vez) con la abeja encendida", (await selector(p)).open && (await selector(p)).ahora === "abeja", JSON.stringify(lit.spells.filter((x) => x.on)));
  await j.tap(".ap-toggle", "Mover");
  await p.waitForTimeout(2500);
  s = await state(p);
  const fig = await p.evaluate(() => ({ abeja: !!window.codeshipS3.rig.getObjectByName("forma-abeja")?.visible }));
  const lf = await spellLabel(j, "Abeja");
  j.check("toma la forma de abeja (con su pelo, su cara y su camiseta) y el grimorio la marca «✓ Abeja»", s.forma === "abeja" && fig.abeja && s.activos.includes("cambio-de-forma") && /«✓ Abeja»/.test(lf), `${s.forma} · ${JSON.stringify(fig)} · ${lf.slice(0, 50)}`);
  await capture(j, "forma-abeja", "En forma de abeja con sus rasgos");
  await j.tap(".ap-toggle", "Hechizos");
  await abrirCon(j, "Abeja");
  await j.tap(spell("Abeja"), "Hechizo «✓ Abeja» (el Cambio de forma)");
  const sel2 = await selector(p);
  const g2 = await p.evaluate(() => document.querySelector(".switch-pad .hz-grupo.on")?.dataset.v ?? "");
  j.check("con la forma tomada, el selector enciende su grupo (Insectos)", sel2.open && g2 === "insectos", `${JSON.stringify(sel2)} · ${g2}`);
  await j.tap('.switch-pad .hz-op[data-v="humana"]', "Forma: Humana (vuelve a su forma)");
  await j.tap(".ap-toggle", "Mover");
  await p.waitForTimeout(1500);
  s = await state(p);
  j.check("elegir «Humana» cancela el hechizo: vuelve a su forma", s.forma === "humana" && !s.activos.includes("cambio-de-forma"), `${s.forma} · ${s.activos}`);

  // ── An elemental on land (D38: they are cast anywhere): the rock opens before what it meets and rests on the floor.
  await j.setup("de vuelta en el rellano del piso 1 de los Campos (en suelo), mirando al suelo de delante, con la energía llena", () => {
    const c = window.codeshipS3;
    c.placeAt("campos:piso-1:rellano");
    c.look(0.5, -0.3);
    c.grimorio.recargar();
    // What the elementals do, frame by frame (a phone's frame can be long: a poll from outside could miss it).
    window.__t48 = [];
    const watch = () => {
      for (const v of c.grimorio.elementales) {
        const solid = c.grimorio.sueloEn(v.pos.x, v.pos.z, v.pos.y);
        window.__t48.push({ e: v.elemento, fase: v.fase, y: v.pos.y, caida: v.caida, suelo: solid });
      }
      if (window.__t48.length < 4000) requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  });
  await p.waitForTimeout(800);
  const saidRock = await cast(j, "Elemental", "tierra");
  await p.waitForTimeout(2500);
  const rocks = await p.evaluate(() => window.__t48.filter((q) => q.e === "tierra"));
  const rest = rocks.filter((q) => q.fase === "abierto").at(-1);
  j.check(
    "en tierra, dentro de la montaña, «Tierra» se lanza: su roca cae y queda apoyada en el suelo, sin atravesarlo",
    !!rest && rest.y - rest.caida - 1.5 >= rest.suelo - 0.05 && rest.y - rest.caida - 1.5 <= rest.suelo + 0.3,
    rest ? `roca a ${(rest.y - rest.caida).toFixed(2)} m, suelo ${rest.suelo.toFixed(2)}` : `no se vio abierta (${rocks.length} fotogramas): ${saidRock}`,
  );
  await capture(j, "elemental-en-tierra", "La roca de «Tierra» en el suelo");
  await j.setup("recupera la energía", () => {
    window.codeshipS3.grimorio.recargar();
    // T78: the bee's birth (a cinematic) kept off this part too.
    window.codeshipS3.abeja.k = 0.2;
  });
  const saidFire = await cast(j, "Elemental", "fuego");
  await p.waitForTimeout(1500);
  const fires = await p.evaluate(() => window.__t48.filter((q) => q.e === "fuego").length);
  j.check("«Fuego» también se lanza en tierra (sin «solo sobre el mar»)", fires > 0 && !/sobre el mar/.test(saidFire), `${fires} fotogramas · ${saidFire.slice(0, 120)}`);

  // ── Seis manos (D39): four arms of light, seen; with them she climbs higher.
  await p.waitForTimeout(3000);
  await j.setup("recupera la energía y mira a su espalda", () => {
    window.codeshipS3.grimorio.recargar();
    window.codeshipS3.look(0.5, -0.05);
  });
  await cast(j, "Seis manos");
  await p.waitForTimeout(800);
  const m = await p.evaluate(() => window.codeshipS3.grimorio.manos);
  j.check("«Seis manos»: le salen cuatro brazos de luz, a la vista, y trepa hasta 5,2 m (antes 2,6) el doble de rápido", m.visibles && m.activo?.brazos === 4 && m.trepa?.maxM > 5 && m.trepa?.rapidez === 2, JSON.stringify(m));
  await p.waitForTimeout(4500);
  await capture(j, "seis-manos", "«Seis manos» con sus brazos de luz");

  // ── T55 (D50): the spells at hand. The switch goes to «Hechizos»: the sticks and the rings hide, the spells fill the
  // pad's area with their filters; «Estado» shows the state spells; Volar is lit while she flies and a tap puts it out.
  await j.setup("recupera la energía", () => {
    window.codeshipS3.grimorio.recargar();
    window.codeshipS3.abeja.k = 0.2;
  });
  await j.tap(".ap-toggle", "Hechizos");
  await p.waitForTimeout(300);
  for (let i = 0; i < 4 && (await p.evaluate(() => !!document.querySelector(".switch-pad .hz-volver"))); i++) await j.tap(".switch-pad .hz-volver", "Volver");
  let m5 = await modo(p);
  j.check(
    "T74: «Hechizos» oculta los joysticks y los botones del mando; en la raíz del menú árbol, los catálogos (T116: con «Pasivos») en los primeros casilleros (sin «Todos» ni área propia) y los demás, libres",
    m5.on && m5.sticks === 0 && m5.rings === 0 && m5.spells.length === 0 && m5.filters.join() === "estado,pasivos,mundo,cuerpo,elementos" && m5.libres >= 6 && /Mover/.test(m5.toggle),
    JSON.stringify(m5),
  );
  await capture(j, "modo-hechizos", "El modo «hechizos»");
  await j.tap('.switch-pad .hz-cat[data-hz="cat"][data-v="estado"]', "Catálogo «Estado»");
  m5 = await modo(p);
  j.check("T74: el catálogo «Estado» ocupa los casilleros: el primero es «Volver» con su nombre y los demás solo los de estado (Talla, Volar, Cambio de forma); sin catálogos aparte", m5.filtro === "estado" && m5.filters.length === 0 && m5.spells.length === 3 && m5.spells.every((x) => ["talla", "volar", "cambio-de-forma"].includes(x.id)), JSON.stringify(m5.spells));
  await j.tap(spell("Volar"), "Hechizo «Volar»");
  await p.waitForTimeout(1800);
  const back = await modo(p);
  j.check("al despegar con «Volar» vuelve sola a «Mover» (joysticks, A «Subir», X «Bajar»)", !back.on && back.sticks >= 2 && (await state(p)).flying, JSON.stringify({ on: back.on, sticks: back.sticks }));
  await j.tap(".ap-toggle", "Hechizos");
  await p.waitForTimeout(300);
  m5 = await modo(p);
  const volar = m5.spells.find((x) => x.id === "volar");
  j.check("volando, «Volar» se ve encendido en su botón", (await state(p)).flying && volar?.on && volar.pressed === "true", JSON.stringify(volar));
  await capture(j, "volar-encendido", "«Volar» encendido");
  await j.tap(spell("Volar"), "Hechizo «Volar» (apagar)");
  for (let i = 0; i < 40 && (await state(p)).flying; i++) await p.waitForTimeout(400);
  m5 = await modo(p);
  j.check("pulsarlo otra vez lo apaga: se posa y el botón se apaga", !(await state(p)).flying && !m5.spells.find((x) => x.id === "volar")?.on, JSON.stringify(m5.spells));
  await j.tap(".ap-toggle", "Mover");
  m5 = await modo(p);
  j.check("«Mover» devuelve los joysticks y el mando", !m5.on && m5.sticks >= 2 && m5.rings >= 16, JSON.stringify({ sticks: m5.sticks, rings: m5.rings }));

  // ── T56 (D53): «Rastrear», one spell for those that shared a base: the orca's echo and the walrus's whiskers, each an
  // option of its selector. D54: the magic energy's bar, over the filters, goes down when she casts and fills again.
  await j.setup("le enseñan el eco de la orca y los bigotes de la morsa (los ids de antes) y recupera la energía", () => {
    const g = window.codeshipS3.grimorio;
    g.aprender("eco-de-orca");
    g.aprender("bigotes-de-morsa");
    g.recargar();
  });
  // Rastrear necesita a alguien a su alcance: la partida ya no arranca siempre entre gente (#249), así que la llevamos
  // junto a una entrenadora (a 3 m).
  await j.setup("la llevamos junto a una entrenadora", () => {
    const S = window.codeshipS3;
    const t = S.crowd.positions()[0];
    if (t) S.ponerEn(t.x + 3, t.y, t.z);
  });
  await p.waitForTimeout(600);
  await j.tap(".ap-toggle", "Hechizos");
  await p.waitForTimeout(300);
  await abrirCon(j, "Rastrear");
  const ids = (await modo(p)).spells.map((x) => x.id);
  j.check("T56: los dos son un hechizo, «Rastrear» (ni «Eco de orca» ni «Bigotes de morsa» sueltos)", ids.includes("rastrear") && !ids.includes("eco-de-orca") && !ids.includes("bigotes-de-morsa"), ids.join(", "));
  const en0 = await p.evaluate(() => ({ t: document.querySelector(".hud-magia")?.textContent ?? "", v: +(document.querySelector(".hud-magia")?.getAttribute("aria-valuenow") ?? -1) }));
  await j.tap(spell("Rastrear"), "Hechizo «Rastrear»");
  await p.waitForTimeout(300);
  // T82 (D107): sus ajustes: a quién rastrea (personas y cada especie de alrededor), «Todas», el range y «ejecutar».
  const ras = await ajustesSel(p);
  j.check("T82 (D107): «Rastrear» abre sus ajustes: personas y cada especie de alrededor, con su range", ras.open && ras.formas.includes("personas") && ras.formas.some((f) => f.startsWith("animal:")) && ras.ranges > 0, JSON.stringify(ras).slice(0, 200));
  await capture(j, "selector-rastrear", "Los ajustes de «Rastrear»");
  if (!(await p.evaluate(() => !!document.querySelector(".switch-pad .hz-todas.on")))) await j.tap(".switch-pad .hz-todas", "Todas");
  await j.tap(".switch-pad .hz-ejecutar", "Rastrear: ejecutar");
  await p.waitForTimeout(400);
  const said = await p.evaluate(() => document.querySelector(".cab-toast")?.textContent ?? "");
  const en1 = await p.evaluate(() => ({ t: document.querySelector(".hud-magia")?.textContent ?? "", v: +(document.querySelector(".hud-magia")?.getAttribute("aria-valuenow") ?? -1), cd: document.querySelector('.switch-pad .hz-btn[data-v="rastrear"] .ap-cd')?.textContent ?? "" }));
  j.check("lanza «Rastrear»; T66 (D71): la línea «Magia» de la esquina baja un 30 % y su botón se enfría con sus segundos", /Rastrear/.test(said) && /Magia/.test(en0.t) && en0.v - en1.v >= 25 && +en1.cd > 0, `${said.slice(0, 60)} · ${en0.v} → ${en1.v} % · ${en1.cd} s`);
  await capture(j, "energia-enfriando", "La energía mágica y «Rastrear» enfriándose");
  await p.waitForTimeout(3000);
  const en2 = await p.evaluate(() => ({ t: document.querySelector(".hud-magia")?.textContent ?? "", v: +(document.querySelector(".hud-magia")?.getAttribute("aria-valuenow") ?? -1) }));
  j.check("la barra se recarga sola y dice en cuánto se llena y que comer la acelera", en2.v > en1.v && /llena en \d+ s/.test(en2.t) && /com/.test(en2.t), `${en1.v} → ${en2.v} % · ${en2.t}`);
  await j.tap(".ap-toggle", "Mover");
}
