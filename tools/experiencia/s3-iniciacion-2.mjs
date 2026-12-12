// PX-47 Sanctuary 3, initiation phase 5 (docs/design/santuario3-iniciacion.md §5.3, s3-iniciacion-2), on an iPhone
// 13 with visible taps only. At 9:00 the trainers on shift give posts 5, 6, 8, 9, 11 and 12. She goes (teleport, chosen
// in the Mapa's gear) to each: the centrifuge spins up to 4–5 g with her reclined in the gondola; the Il-76MDK
// takes off from the glacier's blue-ice runway, climbs to 6000 m, pulls 2 g and floats her; the Dragon simulator's screen shows each
// rehearsal; she docks Dragon by hand inside the IDSS limits and, in the LM simulator's hall, lands the LM by hand inside its gear's; the robotics
// trainer's screens show the Canadarm2 capturing the Cygnus; the meteorite search and the cold-survival school are
// acted on the glacier with their things. At lunch the post waits for the next shift, and a trainer sets off early to
// be at her next place on time; after lunch she waits for each midday trainer at her post (11, 12, 9, 8), and the hand
// practices come last (their walks move the clock on). Captures in docs/screenshots/s3i2-<paso>-movil.png.
import { mkdirSync } from "node:fs";
import { goArea, walkTo } from "./s3-detalle.mjs";

async function capture(j, label, title, overlaps = true) {
  await j.page.waitForTimeout(400);
  mkdirSync("docs/screenshots", { recursive: true });
  await j.page.screenshot({ path: `docs/screenshots/s3i2-${label}-movil.png`, timeout: 120000 });
  await j.shot(label);
  if (!overlaps) return;
  const over = await j.overlaps();
  j.check(`${title}: ningún botón se solapa con otro`, over.length === 0, over.slice(0, 4).join("; "));
}

const s3 = (p) =>
  p.evaluate(() => {
    const c = window.codeshipS3;
    return { mode: c.mode, island: c.island, near: c.near, hour: c.hour, passed: c.passed, busy: c.stage.busy, readout: c.rigs.readout, rig: c.rig.position.toArray() };
  });

async function until(j, ok, ms) {
  const t0 = Date.now();
  let s = await s3(j.page);
  while (!ok(s) && Date.now() - t0 < ms) {
    await j.page.waitForTimeout(300);
    s = await s3(j.page);
  }
  return s;
}

const oracle = () => window.codeshipS3.exercise ?? window.codeshipS3.trace?.state;

/** What the post's scene shows now: the things out, the caption, the machine's reading and state. */
const scene = (p) =>
  p.evaluate(() => {
    const c = window.codeshipS3;
    const st = c.stage;
    const r = c.rigs;
    return {
      shown: [...st.things.entries()].filter(([, o]) => o.visible).map(([k]) => k),
      caption: st.caption,
      readout: r.readout,
      g: r.g,
      arm: r.arm?.rotation.y ?? 0,
      phase: r.phase ?? "",
      planeY: r.plane?.group.position.y ?? 0,
      show: r.show ?? "",
      armOn: r.armScreens.some((m) => m.visible),
      armPlaying: r.armShow.playing,
      herY: c.rig.position.y,
    };
  });

/**
 * Waits, as she would, for the midday trainer of post `n` to be at her post: the clock goes to 11:57, and those who
 * already walked there stay; the rest are still on their way (they walk at walking pace on the board clock).
 */
/** D1: the posts rotate every day (application/rotacion.ts): who has post `n`'s shift at hour `h` today. */
const quien = (j, n, h) => j.page.evaluate(([n, h]) => window.codeshipS3.turnoHoy(n, h), [n, h]);

async function onShift(j, n) {
  await j.page.evaluate(() => window.codeshipS3.setHour(11.95));
  const w = await quien(j, n, 12.5);
  const id = w.persona;
  // She walks (and flies the campus's carpets) at her pace on the board's frames: on a slow runner it takes longer, so
  // it waits while she is still on her way (untilArrived), not a fixed time.
  const where = () => j.page.evaluate((id) => {
    const c = window.codeshipS3.crowd.positions().find((q) => q.id === id);
    return c && { body: { x: c.x, y: 0, z: c.z }, key: c.key, there: c.there };
  }, id);
  const at = await j.untilArrived(where, (c) => !!c && c.key === `puesto:${n}` && c.there, 240000);
  if (!(at && at.key === `puesto:${n}` && at.there)) throw new Error(`${id} no llega al puesto ${n}: ${JSON.stringify(at)}`);
  // Her walk in moved the clock on (a board hour is a minute): back to the start of the shift, so that she does not
  // set off for the 14:00 training while the challenge is being played.
  await j.page.evaluate(() => window.codeshipS3.setHour(12.05));
  return w;
}

/**
 * Drawing a compound takes a while of the board clock (a board hour is a real minute, retos-trazos.md): past 9:30 a
 * morning post is played the next morning. The clock goes to 7:30 and she waits, as a player does, for the trainer to
 * come from the campus to her post (to the glacier, a long way: a jump to 9:12 left her on the way until she set off
 * for lunch, PX-47 locally); once there, the clock goes on to her shift.
 */
async function morning(j, n) {
  await j.page.evaluate(() => {
    const c = window.codeshipS3;
    if (c.hour > 9.5 || c.hour < 7) c.setHour(7.5);
  });
  // Maybe another day (D1: the posts rotate): whoever has the morning shift today.
  const w = await quien(j, n, 9.5);
  const id = w.persona;
  const where = () => j.page.evaluate((id) => {
    const c = window.codeshipS3.crowd.positions().find((q) => q.id === id);
    return c && { body: { x: c.x, y: 0, z: c.z }, key: c.key, there: c.there };
  }, id);
  await j.untilArrived(where, (c) => !!c && c.key === `puesto:${n}` && c.there, 240000);
  await j.page.evaluate(() => {
    const c = window.codeshipS3;
    if (c.hour < 9) c.setHour(9.05);
  });
  return w;
}

async function goPost(j, n, title) {
  await j.s3Ir(`s3-puesto-${n}`, `Ir: ${title}`);
  // D74: the glacier's Il-76MDK is on its roll cloud, a flight away: wait for her at this post's own machine, not at
  // any machine she passes (its point went up with the cloud: layout.ts, PX-47 2026-12-11).
  // (A post may have more than one machine: the centrifuge's console and its gondola, post 5.)
  const ids = await j.page.evaluate((n) => window.codeshipS3.layout.machines.filter((m) => m.kind === "puesto" && m.post === n).map((m) => m.id), n);
  await j.untilArrived(async () => { const s = await s3(j.page); return { ...s, body: { x: s.rig[0], y: s.rig[1], z: s.rig[2] } }; }, (s) => s.mode === "libre" && ids.includes(s.near), 300000);
  await j.showPanel(".s3-ui .cm-who");
}

/** The post's challenge answered right; returns what was seen while its beats played. */
async function doPost(j, n, title, label, who, expectThings) {
  const p = j.page;
  const card = (await j.texts(".s3-ui .cab-machine:not(.hidden) .cm-who"))[0] ?? "";
  j.check(`${title}: la tarjeta dice quién da el reto: ${who}, de turno`, new RegExp(`${who}, de turno`).test(card) && !/camino/.test(card), card);
  await j.tap('.s3-ui .cab-machine:not(.hidden) [data-act="reto"]', `Empezar el reto: ${title}`);
  await j.waitDuel();
  // The shared reto focus (reto-focus.ts): her at the post, in the strip above the sheet.
  await p.waitForTimeout(800);
  const framed = await j.herFramed("codeshipS3");
  j.check(`${title}: el reto la enfoca en el puesto, encima de la hoja (reto-focus.ts)`, !!framed?.ok, JSON.stringify(framed));
  // The drawing (retos-trazos.md) closes by itself when done: what else is on screen is looked at while it is open.
  const drawing = await j.tracing();
  if (drawing) {
    const only = await j.outsideChallenge().catch(() => null);
    if (only) j.check(`${title}: con el reto abierto solo se ven el dibujo y la escena (reglas §4.3)`, only.length === 0, JSON.stringify(only).slice(0, 200));
  }
  const seen = { things: new Set(), reads: new Set(), phases: new Set(), shows: new Set(), maxG: 1, armTurn: 0, maxPlaneY: 0, armOn: false, armPlaying: false, herYs: [] };
  const look = async () => {
    const sc = await scene(p);
    for (const t of sc.shown) seen.things.add(t);
    if (sc.readout) seen.reads.add(sc.readout);
    if (sc.phase) seen.phases.add(sc.phase);
    if (sc.show) seen.shows.add(sc.show);
    seen.maxG = Math.max(seen.maxG, sc.g);
    seen.armTurn = Math.max(seen.armTurn, sc.arm);
    seen.maxPlaneY = Math.max(seen.maxPlaneY, sc.planeY);
    seen.armOn ||= sc.armOn;
    seen.armPlaying ||= sc.armPlaying;
    seen.herYs.push(sc.herY);
  };
  // What is out (things, the simulator's screen, the plane's phase) is also gathered in the page every 150 ms: a
  // capture can take longer than a beat (2,2 s) and polling from here alone missed some.
  await p.evaluate(() => {
    const seen = (window.__s3seen = { things: new Set(), shows: new Set(), phases: new Set(), reads: new Set(), armOn: false, armPlaying: false, maxG: 1 });
    window.__s3timer = setInterval(() => {
      const c = window.codeshipS3;
      const r = c.rigs;
      for (const [k, o] of c.stage.things.entries()) if (o.visible) seen.things.add(k);
      if (r.show) seen.shows.add(r.show);
      if (r.phase) seen.phases.add(r.phase);
      if (r.readout) seen.reads.add(r.readout);
      seen.maxG = Math.max(seen.maxG, r.g ?? 1);
      seen.armOn ||= r.armScreens.some((m) => m.visible);
      seen.armPlaying ||= !!r.armShow.playing;
    }, 150);
  });
  let shot = false;
  for (let i = 0; i < 4; i++) {
    const ex = await p.evaluate(oracle);
    if (!ex) break;
    await j.answer(oracle, true);
    for (let k = 0; k < 8; k++) {
      await p.waitForTimeout(800);
      await look();
      if (!shot && k === 3) {
        await capture(j, `${label}-paso`, `${title}: un paso a la vista`, false);
        shot = true;
      }
    }
  }
  for (let k = 0; k < 40; k++) {
    await look();
    if (!(await s3(p)).busy) break;
    await p.waitForTimeout(600);
  }
  const inPage = await p.evaluate(() => {
    clearInterval(window.__s3timer);
    const w = window.__s3seen;
    return { things: [...w.things], shows: [...w.shows], phases: [...w.phases], reads: [...w.reads], armOn: w.armOn, armPlaying: w.armPlaying, maxG: w.maxG };
  });
  for (const k of ["things", "shows", "phases", "reads"]) for (const t of inPage[k]) seen[k].add(t);
  seen.armOn ||= inPage.armOn;
  seen.armPlaying ||= inPage.armPlaying;
  seen.maxG = Math.max(seen.maxG, inPage.maxG);
  // The sheet of options says «Conseguido»; the drawing ends on its molecule and closes by itself.
  const drawn = !(await j.page.locator(".duel:not(.hidden)").count());
  const result = drawn ? "Conseguido" : ((await j.texts(".duel .result"))[0] ?? "");
  j.check(`${title}: el reto se completa («Conseguido»)`, /Conseguido/.test(result), result);
  if (expectThings.length) j.check(`${title}: cada paso se ve en el sitio, con los objetos (${expectThings.join(", ")})`, expectThings.every((t) => seen.things.has(t)), [...seen.things].join(", "));
  await capture(j, `${label}-reto`, `${title}: la hoja del reto y la escena`, false);
  const only = drawn ? null : await j.outsideChallenge().catch(() => null);
  if (only) j.check(`${title}: con el reto abierto solo se ven la hoja y la escena (reglas §4.3)`, only.length === 0, JSON.stringify(only).slice(0, 200));
  await j.endSheet();
  const after = await until(j, (s) => s.mode === "libre", 40000);
  j.check(`${title}: el puesto queda superado y ella vuelve a andar`, after.passed.includes(n) && after.mode === "libre", JSON.stringify({ passed: after.passed, mode: after.mode }));
  return seen;
}

/** Pad buttons already checked once (visible, not overlapped): later presses are a finger's tap, not the full check. */
const padChecked = new Set();
/**
 * A tap on a pad of the hand practices. The first press of each button goes through `j.tap` (its overlap checks);
 * the next ones are a plain tap, as quick as a pilot's finger. With the full check every press took ~2 s on CI, so
 * the shortest correction (a translation tap, then «Anular» one press later) moved Dragon ~0,2 m: more than the
 * IDSS's 0,10 m off the axis, and the docking failed now and then (CI runs 44952767116, 44997439276, 45055879960…).
 */
async function tapPad(j, label) {
  const sel = `.rcs-pad:not(.hidden) [aria-label="${label}"]`;
  if (!padChecked.has(label)) {
    padChecked.add(label);
    return j.tap(sel, label);
  }
  const loc = j.page.locator(sel).first();
  try {
    if (j.opts.mobile === false) await loc.click({ timeout: 15000 });
    else await loc.tap({ timeout: 15000 });
  } catch (e) {
    j.check(`se puede tocar «${label}»`, false, e.message.split("\n")[0]);
  }
}

export async function s3Iniciacion2(j) {
  const p = j.page;
  padChecked.clear();
  await j.tap('.start-screen .mw-pick[data-pick="aereo"]', "Tarjeta: Santuario Aéreo");
  await j.tap('.start-screen .mw-go[data-go="aereo"]', "Jugar: Santuario Aéreo");
  await p.waitForFunction(() => window.codeshipS3, null, { timeout: 120000 });
  await p.waitForFunction(() => performance.getEntriesByName("codeship-primer-fotograma").length > 0, null, { timeout: 60000 }).catch(() => {});
  await j.detectGpu();
  await p.waitForTimeout(1200);
  await j.resetPerf();

  // 1. At 9:00, who gives each phase-5 post.
  const start = await p.evaluate(() => {
    const c = window.codeshipS3;
    return { hour: c.hour, of: [5, 6, 8, 9, 11, 12].map((n) => c.trainerOf(n)), crowd: c.crowd.positions() };
  });
  j.check("a las 9 dan los retos 5, 6, 8, 9, 11 y 12 Fausto, Ivelyna, David, Adonis, Amykhuz y Gohageneis", start.of.join() === "fausto,ivelyna,david,adonis,amykhuz,gohageneis", start.of.join());
  j.check("la gente del glaciar empieza en sus puestos del glaciar", ["ivelyna", "amykhuz", "gohageneis"].every((id) => start.crowd.find((c) => c.id === id)?.there), JSON.stringify(start.crowd.filter((c) => ["ivelyna", "amykhuz", "gohageneis"].includes(c.id))));
  await j.s3Travel("teletransporte");

  // 2. Post 5: the centrifuge (Fausto on day 0; D1: the posts rotate every day, so whoever has it today).
  const w5 = await morning(j, 5);
  await goPost(j, 5, "Centrífuga");
  const c5 = await doPost(j, 5, "Puesto 5, centrífuga", "centrifuga", w5.nombre, ["sensores", "boton"]);
  j.check("la centrífuga gira con ella en la góndola y sube a 4–5 g", c5.maxG >= 4 && c5.armTurn > 3, JSON.stringify({ maxG: c5.maxG, armTurn: c5.armTurn, reads: [...c5.reads] }));

  // 3. Post 6: the parabolic flight from the glacier (Ivelyna on day 0).
  const w6 = await morning(j, 6);
  await goPost(j, 6, "Vuelo parabólico");
  const isl6 = (await s3(p)).island;
  j.check("el puesto 6 está en el glaciar, junto al Il-76MDK de la pista de hielo azul", isl6 === "glaciar", isl6);
  const c6 = await doPost(j, 6, "Puesto 6, vuelo parabólico", "parabolico", w6.nombre, []);
  j.check("el Il-76MDK despega, sube a 6000 m, entra a 2 g, flota en ingravidez y aterriza, con ella dentro", ["despegue", "subida", "ingravidez", "salida", "aterrizaje"].every((f) => c6.phases.has(f)) && c6.maxPlaneY >= 5800 && Math.max(...c6.herYs) >= 5800 && c6.reads.has("2,0 g") && c6.reads.has("0,0 g"), JSON.stringify({ phases: [...c6.phases], maxPlaneY: c6.maxPlaneY, herMaxY: Math.max(...c6.herYs), reads: [...c6.reads] }));

  // 4. Lunch: nobody on shift at post 6; the card says when the next shift starts. A trainer sets off early (at most a
  // quarter of an hour from her post) and, D47 (T53, Berón 2026-12-10: «deben correr a sus puestos de trabajo a máxima
  // velocidad»), runs: she is at the camp by 11.
  await p.evaluate(() => window.codeshipS3.setHour(10.75));
  await p.waitForTimeout(1500);
  const early = await p.evaluate((id) => ({ hour: window.codeshipS3.hour, ella: window.codeshipS3.crowd.positions().find((c) => c.id === id) }), w6.persona);
  let llega = early;
  for (let k = 0; k < 120 && !(llega.ella?.key === "cruce" && llega.ella.there); k++) {
    await p.waitForTimeout(250);
    llega = await p.evaluate((id) => ({ hour: window.codeshipS3.hour, ella: window.codeshipS3.crowd.positions().find((c) => c.id === id) }), w6.persona);
  }
  j.check(`antes de las 11 ${w6.nombre} ya sale hacia el campamento para comer y llega corriendo a su hora`, early.hour < 11 && early.ella?.key === "cruce" && !!llega.ella?.there && llega.hour < 11.02, JSON.stringify({ early, llega }));
  await p.evaluate(() => window.codeshipS3.setHour(11.3));
  await j.showPanel(".s3-ui .cm-why");
  const lunch = await p.evaluate(() => ({ who: window.codeshipS3.trainerOf(6) ?? null, card: document.querySelector(".s3-ui .cab-machine:not(.hidden) .cm-why")?.textContent ?? "", off: !!document.querySelector('.s3-ui .cab-machine:not(.hidden) [data-act="reto"][disabled]') }));
  // Since T21 the post is run by its insect in charge and a person, equals since D1: «con la mosca y Malena».
  const w6b = await quien(j, 6, 12.5);
  j.check(`a la hora de comer el puesto 6 espera: la tarjeta dice que el siguiente turno empieza a las 12:00, con su insecto y ${w6b.nombre}`, lunch.who === null && lunch.off && new RegExp(`el siguiente empieza a las 12:00, con [^.]*${w6b.nombre}`).test(lunch.card), JSON.stringify(lunch));
  await capture(j, "pausa", "Puesto 6 a la hora de comer");
  // 5. After lunch, post 11: meteorites on the blue ice (Amykhuz).
  const w11 = await onShift(j, 11);
  await goPost(j, 11, "Geología");
  await doPost(j, 11, "Puesto 11, meteoritos en el hielo azul", "meteoritos", w11.nombre, ["moto-nieve", "meteorito", "gps", "etiqueta", "contador", "camara-foto", "libro", "pinzas", "bolsa", "cinta", "bandera"]);

  // 6. Post 12: cold survival (Nesvitor at midday).
  const w12 = await onShift(j, 12);
  await goPost(j, 12, "Supervivencia en frío");
  await doPost(j, 12, "Puesto 12, supervivencia en frío", "frio", w12.nombre, ["tienda-scott", "muro-nieve", "zanja-techo", "hornillo", "olla", "radio-hf", "antena"]);

  // 7. Post 9: robotics (Adonis) — the Canadarm2 capture on the trainer's screens.
  const w9 = await onShift(j, 9);
  await goPost(j, 9, "Robótica");
  const c9 = await doPost(j, 9, "Puesto 9, robótica", "robotica", w9.nombre, ["mandos"]);
  j.check("las pantallas del simulador del brazo se encienden y el brazo se mueve con cada bloque", c9.armOn && c9.armPlaying, JSON.stringify({ armOn: c9.armOn, armPlaying: c9.armPlaying }));


  // 8. Post 8: the Dragon simulator (David), then the hand practices.
  const w8 = await onShift(j, 8);
  await goPost(j, 8, "Simuladores");
  const c8 = await doPost(j, 8, "Puesto 8, simulador de Dragon", "simulador", w8.nombre, ["casco-vuelo"]);
  j.check("la pantalla del simulador muestra lanzamiento, aborto, acople, fallo y reentrada", ["lanzamiento", "aborto", "acople", "fallo", "reentrada"].every((s) => c8.shows.has(s)), [...c8.shows].join(", "));
  // It starts only while she walks free (aerial-sanctuary.ts): after the post she may still be standing up from it.
  await until(j, (q) => q.mode === "libre", 30000);
  const dockOn = () => p.waitForFunction(() => !!window.codeshipS3.sims.dock, null, { timeout: 20000 }).then(() => true, () => false);
  let started = false;
  // `tap` reaches it as a player does: the orange button, then its option in the choice of challenge. No `showPanel`
  // first: since T21 the card also has «Duelo amistoso», so `showPanel` itself would go through the choice and start
  // the practice, and the tap after it found the button gone under the simulator (PX-47, CI run 47889530684).
  for (let k = 0; k < 2 && !started; k++) {
    await j.tap('.s3-ui .cm-acts [data-act="sim:acople"]', "Practicar el acople");
    started = await dockOn();
  }
  j.check("«Practicar el acople» empieza el simulador de acople", started, JSON.stringify(await s3(p).then((q) => ({ mode: q.mode, near: q.near }))));
  await capture(j, "acople", "El acople a mano en el simulador de Dragon");
  // As a pilot does with a slow hand (a tap here takes ~2 s): first the yaw, as the translations go where Dragon
  // points; then onto the axis, each step stopped a tap's time early; then in at 0,1 m/s. The display's own numbers.
  // The practice ends 4 s of simulator time after the contact (s3-simulators.ts): on a slow runner that can be between
  // two looks, so once it is over she reads the simulator's verdict instead of the display.
  const g = () => p.evaluate(() => {
    const sims = window.codeshipS3.sims;
    const d = sims.dock;
    if (!d) return { gone: true, yaw: 0, yawRate: 0, right: 0, up: 0, z: 0, contact: sims.lastDockOk === undefined ? null : { ok: sims.lastDockOk }, v: { x: 0, y: 0, z: 0 } };
    const r = d.run;
    const q = r.orientation;
    return { yaw: (2 * Math.atan2(q.y, q.w) * 180) / Math.PI, yawRate: r.ratesDegS.y, right: r.position.x, up: r.position.y, z: r.position.z, contact: d.contact ?? null, v: r.velocity };
  });
  let lat = 2;
  const timed = async (label) => {
    const t0 = Date.now();
    await tapPad(j, label);
    lat = 0.5 * lat + 0.5 * ((Date.now() - t0) / 1000 + 0.2);
  };
  /** A step towards zero on `key` (rate `rate`), then «Parar» a tap's time before it gets there. */
  const settle = async (key, rate, neg, pos, tol) => {
    let s = await g();
    if (Math.abs(s[key]) < tol) return;
    await timed(s[key] > 0 ? neg : pos);
    for (let k = 0; k < 300; k++) {
      s = await g();
      if (Math.abs(s[key]) <= Math.abs(rate(s)) * lat + tol / 3 || Math.sign(s[key]) === Math.sign(rate(s))) break;
      await p.waitForTimeout(100);
    }
    await timed("Anular giros y velocidad");
  };
  // Round after round until Dragon is turned square and on the axis (a pilot checks before going in), not a set
  // number of rounds: on a slow runner one round can stop short or past.
  const TOL = { yaw: 0.1, right: 0.03, up: 0.03 };
  for (let round = 0; round < 8; round++) {
    await settle("yaw", (s) => s.yawRate, "Guiñada a la derecha", "Guiñada a la izquierda", TOL.yaw);
    await settle("right", (s) => s.v.x, "Trasladar a la izquierda", "Trasladar a la derecha", TOL.right);
    await settle("up", (s) => s.v.y, "Trasladar abajo", "Trasladar arriba", TOL.up);
    const s = await g();
    if (Math.abs(s.yaw) < TOL.yaw && Math.abs(s.right) < TOL.right && Math.abs(s.up) < TOL.up && Math.hypot(s.v.x, s.v.y, s.v.z) < 1e-3) break;
  }
  await tapPad(j, "Trasladar adelante");
  // In at 0,1 m/s until contact: ~2 min of simulator time, more on a loaded runner (its frames, and so the simulator,
  // go slower than the clock). It waits while Dragon is still closing, not a fixed time.
  let s = await g();
  for (let seen = { z: s.z, at: Date.now() }; !s.contact && Date.now() - seen.at < 30000; ) {
    await p.waitForTimeout(500);
    s = await g();
    if (s.z < seen.z - 0.05) seen = { z: s.z, at: Date.now() };
  }
  const toast = (await j.texts(".s3-ui .cab-toast.on"))[0] ?? "";
  j.check("el acople a mano toca dentro de los límites del IDSS y acopla", !!s.contact?.ok && (/acoplada/.test(toast) || !!s.gone), JSON.stringify({ contact: s.contact, toast, ended: !!s.gone }));
  await until(j, (q) => q.mode === "libre", 15000);
  // The LM's landing from 150 m, in the LM simulator's own hall (as the LMS of Building 5): Áreas, then a few steps
  // to the cabin with «Moverse»; the descent engine's throttle, the drift nulled with the RCS.
  await goArea(j, "entrenamiento:simulador-lm", "Simulador del módulo lunar (LMS)");
  const lmAt = await p.evaluate(() => window.codeshipS3.layout.machines.find((q) => q.id === "lm-simulador"));
  await walkTo(j, lmAt.x, lmAt.z, 0.4);
  await j.showPanel('.s3-ui .cm-acts [data-act="sim:alunizaje"]');
  await j.tap('.s3-ui .cm-acts [data-act="sim:alunizaje"]', "Practicar el alunizaje (LM)");
  await capture(j, "alunizaje", "El alunizaje a mano en la maqueta del LM");
  await tapPad(j, "Anular giros y velocidad");
  // Down at about a fifteenth of the height a second (2,5 m/s at most, 0,6 at the end): the 400 kg of the trainer's
  // propellant last about 100 s of hover, so a slow CI runner must not dawdle (11-19). Until it touches down (the
  // simulator's own clock runs slower than the wall's on a loaded runner), not for a set number of looks.
  const lm = () => p.evaluate(() => window.codeshipS3.sims.land ?? null);
  let m = await lm();
  for (let k = 0; k < 2000 && m && !m.landed; k++) {
    await p.waitForTimeout(300);
    const m2 = await lm();
    if (!m2 || m2.landed) {
      m = m2;
      break;
    }
    // Each throttle tap changes the acceleration by ~0,3 m/s² and takes a second or two on a slow runner: it tracks
    // an acceleration that brings the descent rate to its target over ~3 s, tapping only when off by more than half a
    // tap (no hunting near the ground), and never below the engine's 10 % (a tap there cuts it). Chasing the rate a
    // tap late made it bounce near the ground and touch at 5,1 and 5,6 m/s (CI runs 45238233908, 45331168037).
    const acc = (m2.vzMs - m.vzMs) / Math.max(0.05, m2.t - m.t);
    // The last 37 m at a fifteenth of the height a second: at a tenth, with three runs sharing the machine, the taps
    // came late and it touched at 3,06 m/s.
    const want = -Math.max(0.6, Math.min(2.5, m2.altM / 15));
    const aim = Math.max(-0.5, Math.min(0.5, (want - m2.vzMs) / 3));
    if (acc < aim - 0.17) await tapPad(j, "Subir el empuje del motor de descenso");
    else if (acc > aim + 0.17 && m2.throttle - 0.05 >= 0.1 + 1e-6) await tapPad(j, "Bajar el empuje del motor de descenso");
    m = await lm();
  }
  const toastL = (await j.texts(".s3-ui .cab-toast.on"))[0] ?? "";
  j.check("el LM toca dentro de los límites del tren (3,05 m/s y 1,22 m/s): posada", !!m?.landed?.ok && /Posada/.test(toastL), JSON.stringify({ landed: m?.landed, toastL }));
  await until(j, (q) => q.mode === "libre", 15000);

  j.check("sin errores en la página", j.errors.length === 0, j.errors.slice(0, 3).join(" | "));
}
