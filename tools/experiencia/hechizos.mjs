// PX-52 The spells set free (T48; Berón 2026-12-10, D38–D40; docs/design/grimorio.md), on an iPhone 13 with visible taps:
// «Volar» from the grimorio takes her off the floor by herself and closes the grimorio; in the air A held climbs, X held
// goes down, the «Moverse» stick carries her, ZR «Posarse» lands her (no gravity change, no walls to walk on: D40); on
// land, inside the mountain, the elementals are cast (D38: no rule of the sea) and the rock rests on the floor, not
// through it; «Seis manos» gives her four arms of light, seen, and lets her climb higher (D39). T55 (D50): the spells
// mode hides the sticks and fills the pad's area with the spells and their filters; a state spell (Volar) is lit while
// it lasts and a tap puts it out. Captures in the report.

const S = (letter) => `.switch-pad [data-letter="${letter}"]`;
const spell = (name) => `.switch-pad .hz-btn[aria-label^="Hechizo «${name}»"]`;
const pad = (p) =>
  p.evaluate(() => Object.fromEntries(["A", "X", "ZR", "B"].map((k) => [k, document.querySelector(`.switch-pad [data-letter="${k}"]`)?.getAttribute("aria-label") ?? ""])));
const state = (p) => p.evaluate(() => ({ body: window.codeshipS3.body, flying: window.codeshipS3.vuelo.flying, grimorio: document.body.classList.contains("in-grimorio") }));

async function capture(j, label, title) {
  await j.page.waitForTimeout(400);
  await j.shot(label);
  const over = await j.overlaps();
  j.check(`${title}: ningún botón se solapa con otro`, over.length === 0, over.slice(0, 4).join("; "));
}

/** To the spells mode (T55: the switch between the sticks) and taps a spell; back to moving if the mode stays. */
async function cast(j, name) {
  const p = j.page;
  if (!(await p.evaluate(() => document.body.classList.contains("in-grimorio")))) await j.tap(".ap-toggle", "Hechizos");
  const ok = await j.tap(spell(name), `Hechizo «${name}»`);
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
    spells: [...document.querySelectorAll(".switch-pad .hz-btn[data-v]")].filter((e) => e.checkVisibility()).map((e) => ({ id: e.dataset.v, on: e.classList.contains("on"), pressed: e.getAttribute("aria-pressed") })),
    filters: [...document.querySelectorAll(".switch-pad .hz-f")].filter((e) => e.checkVisibility()).map((e) => e.dataset.v),
    filtro: document.querySelector(".switch-pad .hz-f.on")?.dataset.v ?? "",
    toggle: document.querySelector(".ap-toggle")?.textContent ?? "",
  }));

export async function hechizos(j) {
  const p = j.page;
  await j.tap('.start-screen .mw-pick[data-pick="aereo"]', "Tarjeta: Santuario Aéreo");
  await j.tap('.start-screen .mw-go[data-go="aereo"]', "Jugar: Santuario Aéreo");
  await p.waitForFunction(() => window.codeshipS3, null, { timeout: 120000 });
  await p.waitForFunction(() => performance.getEntriesByName("codeship-primer-fotograma").length > 0, null, { timeout: 60000 }).catch(() => {});
  await j.detectGpu();
  await p.waitForTimeout(1500);
  await j.resetPerf();

  // Seen from behind (3rd person), at the foot of Ciencias inside the mountain, on its carpet station: a floor of land.
  await j.tap(S("capture"), "Vista");
  await j.setup("la llevamos al pie de Ciencias, dentro de la montaña (tierra, no mar)", () => window.codeshipS3.placeAt("ciencias:tronco:estacion"));
  await j.setup("le enseñan fuego, tierra y «Seis manos» (los maestros y el asílido) y descansa (energía mágica llena)", () => {
    const g = window.codeshipS3.grimorio;
    for (const id of ["fuego", "tierra", "seis-manos"]) g.aprender(id);
    g.recargar();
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
  j.check("en el aire: A «Subir», X «Bajar» (mantener), ZR «Posarse», B «Acelerar»", /^Subir/.test(air.A) && /^Bajar/.test(air.X) && /^Posarse/.test(air.ZR) && /^Acelerar/.test(air.B), JSON.stringify(air));
  const y1 = s.body.y;
  await j.hold(S("A"), 1800);
  s = await state(p);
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
  // (Bajando puede tocar ya algo debajo: entonces se posa ahí sola.)
  j.check("X mantenida baja (y si toca algo, se posa sola)", s.body.y < y2 - 0.3, `${y2.toFixed(1)} → ${s.body.y.toFixed(1)} m${s.flying ? "" : ", posada"}`);
  if (!s.flying) {
    await j.setup("vuelve a despegar para probar ZR", () => {
      window.codeshipS3.grimorio.recargar();
      return window.codeshipS3.grimorio.lanzar("volar");
    });
    await p.waitForTimeout(1800);
  }
  await capture(j, "volar", "Volando con el mando nuevo");
  await j.tap(S("ZR"), "ZR «Posarse»");
  for (let i = 0; i < 40 && (await state(p)).flying; i++) await p.waitForTimeout(400);
  s = await state(p);
  const landed = await pad(p);
  j.check("ZR la posa: baja hasta tocar el suelo (o el agua) y vuelve a andar o nadar (A «Saltar»)", !s.flying && /^Saltar/.test(landed.A), `y ${s.body.y.toFixed(2)} · ${s.body.motion} · ${landed.A}`);

  // ── An elemental on land (D38: they are cast anywhere): the rock opens before what it meets and rests on the floor.
  await j.setup("de vuelta en la estación al pie de Ciencias (en tierra), mirando al suelo de delante, con la energía llena", () => {
    const c = window.codeshipS3;
    c.placeAt("ciencias:tronco:estacion");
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
  const saidRock = await cast(j, "Tierra");
  await p.waitForTimeout(2500);
  const rocks = await p.evaluate(() => window.__t48.filter((q) => q.e === "tierra"));
  const rest = rocks.filter((q) => q.fase === "abierto").at(-1);
  j.check(
    "en tierra, dentro de la montaña, «Tierra» se lanza: su roca cae y queda apoyada en el suelo, sin atravesarlo",
    !!rest && rest.y - rest.caida - 1.5 >= rest.suelo - 0.05 && rest.y - rest.caida - 1.5 <= rest.suelo + 0.3,
    rest ? `roca a ${(rest.y - rest.caida).toFixed(2)} m, suelo ${rest.suelo.toFixed(2)}` : `no se vio abierta (${rocks.length} fotogramas): ${saidRock}`,
  );
  await capture(j, "elemental-en-tierra", "La roca de «Tierra» en el suelo");
  await j.setup("recupera la energía", () => window.codeshipS3.grimorio.recargar());
  const saidFire = await cast(j, "Fuego");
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
  // pad's area with their filters; «Estado» shows Talla and Volar; Volar is lit while she flies and a tap puts it out.
  await j.setup("recupera la energía", () => window.codeshipS3.grimorio.recargar());
  await j.tap(".ap-toggle", "Hechizos");
  await p.waitForTimeout(300);
  let m5 = await modo(p);
  j.check(
    "«Hechizos» oculta los joysticks y los botones del mando y llena su sitio con los hechizos (todos los que conoce, a mano), con sus filtros",
    m5.on && m5.sticks === 0 && m5.rings === 0 && m5.spells.length >= 5 && m5.filters.includes("estado") && m5.filtro === "todos" && /Mover/.test(m5.toggle),
    JSON.stringify(m5),
  );
  await capture(j, "modo-hechizos", "El modo «hechizos»");
  await j.tap('.switch-pad .hz-f[data-v="estado"]', "Filtro «Estado»");
  m5 = await modo(p);
  j.check("el filtro «Estado» deja solo los de estado (Talla, Volar)", m5.filtro === "estado" && m5.spells.length >= 2 && m5.spells.every((x) => ["talla", "volar", "forma-humana", "cambio-de-forma"].includes(x.id)), JSON.stringify(m5.spells));
  await j.tap(spell("Volar"), "Hechizo «Volar»");
  await p.waitForTimeout(1800);
  if (!(await p.evaluate(() => document.body.classList.contains("in-grimorio")))) await j.tap(".ap-toggle", "Hechizos");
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
}
