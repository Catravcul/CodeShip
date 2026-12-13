// PX-46 Sanctuary 2's cuartel, initiation phase 4 (D119, T95, T91: the training's posts 1–10 are the 2's Cuartel de
// entrenamiento; docs/design/santuario3-puestos.md), on an iPhone 13 with visible taps only. A new game of the 2 starts
// at 9:00 with Cold Sanctuary's trainers at their posts (WorkRoster's working day). She goes (teleport, chosen in the
// Mapa's gear) to posts 1, 2, 3, 4 and 7; at each the card says who gives the challenge (the trainer on shift), and the
// challenge's steps are acted out at the post: the folder before the tribunal, the cuff and the ECG on the couch, the
// lengths of the survival pool, the raft and the hoist, the mask in the hypobaric chamber, the EMU and the divers' lead
// at the bottom of the NBL. At lunch nobody is on shift and the post waits: the card says when the next shift starts.
// (The island flights by helicopter went with D118: everyone flies.) Captures in docs/screenshots/s3i-<paso>-movil.png.
import { mkdirSync } from "node:fs";

async function capture(j, label, title, overlaps = true) {
  await j.page.waitForTimeout(400);
  mkdirSync("docs/screenshots", { recursive: true });
  await j.page.screenshot({ path: `docs/screenshots/s3i-${label}-movil.png`, timeout: 120000 });
  await j.shot(label);
  if (!overlaps) return;
  const over = await j.overlaps();
  j.check(`${title}: ningún botón se solapa con otro`, over.length === 0, over.slice(0, 4).join("; "));
}

const s3 = (p) =>
  p.evaluate(() => {
    const c = window.codeshipS3;
    return { body: c.body, mode: c.mode, island: c.island, near: c.near, hour: c.hour, passed: c.passed, caption: c.stage.caption, active: c.stage.active, busy: c.stage.busy, rig: { x: c.stage.her?.rig.position.x, y: c.stage.her?.rig.position.y, z: c.stage.her?.rig.position.z }, hand: c.hand, toast: document.querySelector(".s3-ui .cab-toast.on")?.textContent ?? "", craftY: c.craftY() };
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

/** What is out in the post's scene now: the things shown and where her rig is. */
const scene = (p) =>
  p.evaluate(() => {
    const st = window.codeshipS3.stage;
    const shown = [...st.things.entries()].filter(([, o]) => o.visible).map(([k]) => k);
    return { shown, caption: st.caption };
  });

/** «Ir» from Tareas to a post (teleport, chosen in the settings), then Panel. */
/**
 * Each trainer leaves her post a quarter of an hour before lunch, and drawing a compound takes a while of the board clock:
 * past 9:30 she plays on the next morning, at
 * 9:12, while the trainers are still at their posts (a post takes about half an hour of the board clock).
 */
async function morning(j) {
  // Always the jump (the next 9:12 if past it): a jump of the clock settles every trainer where her day puts her, at
  // her post; without it, a trainer still crossing the hall (its walks are long: montana-hueca.md) kept the post waiting
  // until lunch on a slow runner (PX-46 on CI run 46137612853).
  await j.page.evaluate(() => window.codeshipS3.setHour(9.2));
}

async function goPost(j, n, title, keepHour = false) {
  if (!keepHour) await morning(j);
  await j.s3Ir(`s3-puesto-${n}`, `Ir: ${title}`);
  await until(j, (s) => s.mode === "libre" && s.near, 20000);
  // After a jump of the clock the trainer may still be walking to her post: a player waits for her.
  if (!keepHour) await j.trainerAtPost(n);
  await j.showPanel(".s3-ui .cm-who");
}

/**
 * The post's challenge, answered right with visible taps («Paso a paso»: each block placed right is acted at once).
 * Checks that each answered step shows something at the post, then «Continuar».
 */
async function doPost(j, n, title, label, expectThings) {
  const p = j.page;
  // The board clock runs about an hour a minute: on a slow runner the way here can eat the morning, and from 10:45 the
  // trainer leaves for lunch. Late, she plays on the next 9:12 (the jump puts the trainer back at her post).
  if ((await p.evaluate(() => window.codeshipS3.hour)) > 10.3) {
    await morning(j);
    await j.trainerAtPost(n);
    await j.showPanel(".s3-ui .cm-who");
  }
  const who = (await j.texts(".s3-ui .cab-machine:not(.hidden) .cm-who"))[0] ?? "";
  await j.tap('.s3-ui .cab-machine:not(.hidden) [data-act="reto"]', `Empezar el reto: ${title}`);
  await j.waitDuel();
  // The shared reto focus (reto-focus.ts): her at the post, in the strip above the sheet.
  await p.waitForTimeout(800);
  const framed = await j.herFramed("codeshipS3");
  j.check(`${title}: el reto la enfoca en el puesto, encima de la hoja (reto-focus.ts)`, !!framed?.ok, JSON.stringify(framed));
  const seen = new Set();
  // What is out is also gathered in the page every 150 ms: on a slow machine a capture can take longer than a beat
  // (2,2 s), and polling from here alone missed the mask of post 4 on CI.
  await p.evaluate(() => {
    const out = (window.__s3seen = new Set());
    window.__s3timer = setInterval(() => {
      for (const [k, o] of window.codeshipS3.stage.things.entries()) if (o.visible) out.add(k);
    }, 150);
  });
  let shot = false;
  for (let i = 0; i < 4; i++) {
    const ex = await p.evaluate(oracle);
    if (!ex) break;
    await j.answer(oracle, true);
    // Let the beats play, looking at what is out.
    for (let k = 0; k < 8; k++) {
      await p.waitForTimeout(900);
      for (const t of (await scene(p)).shown) seen.add(t);
      if (!shot && k === 2) {
        await capture(j, `${label}-paso`, `${title}: un paso a la vista`, false);
        shot = true;
      }
    }
  }
  // The last beats may still be playing: watch them to the end.
  for (let k = 0; k < 30; k++) {
    const sc = await scene(p);
    for (const t of sc.shown) seen.add(t);
    if (!(await s3(p)).busy) break;
    await p.waitForTimeout(700);
  }
  for (const t of await p.evaluate(() => (clearInterval(window.__s3timer), [...window.__s3seen]))) seen.add(t);
  // The sheet of options says «Conseguido»; the drawing ends on its molecule and closes (its pass is checked below).
  const drawn = !(await p.locator(".duel:not(.hidden)").count());
  const result = drawn ? "" : ((await j.texts(".duel .result"))[0] ?? "");
  if (!drawn) j.check(`${title}: el reto se completa («Conseguido»)`, /Conseguido/.test(result), result);
  j.check(`${title}: cada paso se ve en el sitio, con los objetos (${expectThings.join(", ")})`, expectThings.every((t) => seen.has(t)), [...seen].join(", "));
  await capture(j, `${label}-reto`, `${title}: la hoja del reto y la escena`, false);
  const only = await j.outsideChallenge().catch(() => null);
  if (only && !drawn) j.check(`${title}: con el reto abierto solo se ven la hoja y la escena (reglas §4.3)`, only.length === 0, JSON.stringify(only).slice(0, 200));
  await j.endSheet();
  const after = await until(j, (s) => s.mode === "libre", 30000);
  j.check(`${title}: el puesto queda superado y ella vuelve a andar`, after.passed.includes(n) && after.mode === "libre", JSON.stringify({ passed: after.passed, mode: after.mode }));
  return who;
}

export async function s3Iniciacion(j) {
  const p = j.page;
  // D119 (T95): the training's posts are the 2's cuartel.
  await j.tap('.start-screen .mw-pick[data-pick="marino"]', "Tarjeta: Santuario Marino");
  await j.tap('.start-screen .mw-go[data-go="marino"]', "Jugar: Santuario Marino");
  await p.waitForFunction(() => window.codeshipS3, null, { timeout: 120000 });
  await p.waitForFunction(() => performance.getEntriesByName("codeship-primer-fotograma").length > 0, null, { timeout: 60000 }).catch(() => {});
  await j.detectGpu();
  await p.waitForTimeout(1200);
  await j.resetPerf();

  // 1. A new game starts at 9:00, with each trainer on shift already at her post.
  const start = await p.evaluate(() => {
    const c = window.codeshipS3;
    return { hour: c.hour, where: document.querySelector(".cab-where")?.textContent ?? "", crowd: c.crowd.positions(), of: [1, 2, 3, 4, 7].map((n) => c.trainerOf(n)) };
  });
  j.check("la partida empieza a las 9:00 y la hora se ve arriba", start.hour >= 9 && start.hour < 9.2 && /^9:0\d · /.test(start.where), start.where);
  j.check("a las 9 da cada reto quien está de turno en él: Karen, Linduarda, Andrea, Lizmibet y Adaguchi", start.of.join() === "karen,linduarda,andrea,lizmibet,adaguchi", start.of.join());
  j.check("cada entrenadora de turno ya está en su puesto", ["karen", "linduarda", "andrea", "lizmibet", "adaguchi"].every((id) => start.crowd.find((c) => c.id === id && c.key.startsWith("puesto:"))?.there), JSON.stringify(start.crowd.filter((c) => ["karen", "linduarda", "andrea", "lizmibet", "adaguchi"].includes(c.id))));

  // 2. «Ir» by teleport: it is set in the Mapa's gear (T74).
  await j.s3Travel("teletransporte");

  // 3. Post 1: the tribunal (Karen).
  await goPost(j, 1, "Llegada y selección");
  const card1 = (await j.texts(".s3-ui .cab-machine:not(.hidden) .cm-who"))[0] ?? "";
  // Karen on day 0; the posts rotate every day (D1), and the jump to 9:12 may be the next day's on a slow runner.
  const de1 = await p.evaluate(() => window.codeshipS3.trainerOf(1) ?? "");
  const nombre1 = de1.charAt(0).toUpperCase() + de1.slice(1);
  j.check(`la tarjeta del puesto 1 dice quién da el reto: ${nombre1 || "Karen"}, de turno`, !!de1 && new RegExp(`${nombre1}, de turno`).test(card1) && !/camino/.test(card1), `${card1} (${de1})`);
  await capture(j, "tribunal", "Puesto 1: la tarjeta del tribunal");
  // «Paso a paso»: each block placed right is acted at once.
  await j.tap('.s3-ui .cab-machine:not(.hidden) [data-act="reto"]', "Empezar el reto: Selección");
  await j.waitDuel();
  await j.firstStep(oracle);
  await p.waitForTimeout(1200);
  const b1 = await scene(p);
  j.check("paso a paso, el primer bloque bien se ve al momento: la solicitud sobre la mesa del tribunal", b1.shown.includes("carpeta"), JSON.stringify(b1));
  await capture(j, "tribunal-paso", "Puesto 1: la carpeta sobre la mesa", false);
  await j.closeChallenge();
  await until(j, (s) => s.mode === "libre", 15000);
  await j.showPanel(".s3-ui .cm-who");
  await doPost(j, 1, "Puesto 1, selección", "tribunal", ["carpeta", "acreditacion", "sello"]);

  // 4. Post 2: the medical (Linduarda).
  await goPost(j, 2, "Reconocimiento médico");
  await doPost(j, 2, "Puesto 2, reconocimiento médico", "medico", ["manguito", "electrodos", "lista"]);

  // 5. Post 4: the hypobaric chamber (Lizmibet, inside as the observer).
  await goPost(j, 4, "Cámara hipobárica");
  await doPost(j, 4, "Puesto 4, cámara hipobárica", "hipobarica", ["mascara", "lista"]);

  // 6. Post 3: the swim test and water survival (Andrea) — in the survival pool (METS, raft, hoist), not the NBL.
  await goPost(j, 3, "Natación y supervivencia");
  const where3 = await p.evaluate(() => document.querySelector(".cab-where")?.textContent ?? "");
  j.check("el puesto 3 está en la piscina de supervivencia, la del METS, la balsa y el izado", /Supervivencia en el agua/.test(where3), where3);
  await j.tap('.s3-ui .cab-machine:not(.hidden) [data-act="reto"]', "Empezar el reto: Natación");
  await j.waitDuel();
  await j.firstStep(oracle);
  const xs = [];
  for (let k = 0; k < 10; k++) {
    await p.waitForTimeout(500);
    xs.push((await s3(p)).rig.x);
  }
  const span = Math.max(...xs) - Math.min(...xs);
  j.check("los largos se nadan: ella va de un extremo al otro de la piscina", span > 10, xs.map((x) => x.toFixed(1)).join(" "));
  await capture(j, "natacion-largo", "Puesto 3: un largo de la piscina", false);
  await j.closeChallenge();
  await until(j, (s) => s.mode === "libre", 20000);
  await j.showPanel(".s3-ui .cm-who");
  await doPost(j, 3, "Puesto 3, natación y supervivencia", "natacion", ["balsa", "arnes"]);

  // 7. Post 7: the NBL (Adaguchi) — the EMU's steps of the spacewalk, then the lead at the bottom.
  await goPost(j, 7, "Piscina de flotabilidad neutra");
  await doPost(j, 7, "Puesto 7, flotabilidad neutra", "nbl", ["casco", "plomo"]);
  const fondo = await s3(p);
  void fondo;

  // 8. At lunch (11–12) nobody is on shift: the post waits for the next shift (no stand-in), and the card says when.
  await p.evaluate(() => window.codeshipS3.setHour(11.3));
  await goPost(j, 2, "Reconocimiento médico", true);
  await p.waitForTimeout(800);
  const lunch = await p.evaluate(() => ({ who: window.codeshipS3.trainerOf(2) ?? null, card: document.querySelector(".s3-ui .cab-machine:not(.hidden) .cm-why")?.textContent ?? "", off: !!document.querySelector('.s3-ui .cab-machine:not(.hidden) [data-act="reto"][disabled]') }));
  j.check("a la hora de comer nadie está de turno: el puesto espera y la tarjeta dice cuándo empieza el siguiente turno y con quién", lunch.who === null && lunch.off && /Sin turno a las 11:\d\d: el siguiente empieza a las 12:00, con \S+/.test(lunch.card), JSON.stringify(lunch));
  await capture(j, "pausa", "El puesto 2 a la hora de comer: espera al siguiente turno");

  j.check("sin errores en la página", j.errors.length === 0, j.errors.slice(0, 3).join(" | "));
}
