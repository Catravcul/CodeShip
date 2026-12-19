// PX-45 Sanctuary 3, the aerial sanctuary (Berón, 2026-11-18; docs/design/santuario3-estructura.md), on an iPhone 13
// with visible taps only. Since the plan of 2026-12-12 (D110–D119) the 3 is two scenes: the kingdom of the clouds at
// 40 km and, under the sea of clouds, the island; the training went to the 2 and its only transport is the rocket. The
// start screen's «Jugar» on 3 puts Doménica on the Sciences' top in the kingdom, walking (gravity: the left stick moves
// her, the right one the camera). Tareas' «Ir» flies and walks her to post 13, the suits' room (never a teleport: the
// journey bar with «Parar»); a task on the island (post 11, the glacier's meteorites) takes her through the cloud layer
// to the other scene; the Mapa's «Ir» to the crew pad brings her back up to the kingdom, where the Mapa shows every area
// of the 3 with its category chips. Captures in docs/screenshots/s3-<paso>-movil.png.
import { mkdirSync } from "node:fs";

async function capture(j, label, title) {
  await j.page.waitForTimeout(500);
  mkdirSync("docs/screenshots", { recursive: true });
  await j.page.screenshot({ path: `docs/screenshots/s3-${label}-movil.png`, timeout: 120000 });
  await j.shot(label);
  const over = await j.overlaps();
  j.check(`${title}: ningún botón se solapa con otro`, over.length === 0, over.slice(0, 4).join("; "));
}

/** What the scene says of her: where, how she moves, what she is doing by herself. */
const s3 = (p) =>
  p.evaluate(() => {
    const c = window.codeshipS3;
    if (!c) return null;
    const bar = document.querySelector(".s3-bar");
    return { body: c.body, mode: c.mode, place: c.place, island: c.island, near: c.near, third: c.thirdPerson, bar: bar && !bar.classList.contains("hidden") ? bar.textContent : "", stop: !!bar?.querySelector(".jb-stop:not([hidden])"), toast: document.querySelector(".s3-ui .cab-toast.on")?.textContent ?? "", craftY: c.craftY(), cabY: c.cabY("lanzadera-arbol"), move: !!document.querySelector(".vstick.s3-move")?.checkVisibility(), look: !!document.querySelector(".vstick.s3-look")?.checkVisibility() };
  });

/** Wait (polling the scene) until `ok(state)`, at most `ms`; returns the last state. */
async function until(j, ok, ms) {
  const t0 = Date.now();
  let s = await s3(j.page);
  while (!ok(s) && Date.now() - t0 < ms) {
    await j.page.waitForTimeout(400);
    s = await s3(j.page);
  }
  return s;
}

/**
 * Every look on the way: she never jumps further than she could walk, swim or fly in that time (no teleport). Past
 * `ms` it keeps watching while she is still on her way (she moved in the last minute), up to 25 min: the walks of the
 * hollow mountain are long (~400 m and flights between the floors' spheres, montana-hueca.md) and a slow runner's few frames a second, each
 * step capped, make them several times longer (PX-45 on CI run 45720318612 was still walking at 330 s).
 */
async function track(j, ok, ms, maxMs) {
  const t0 = Date.now();
  // Her speed frame by frame, in the page, over the game's own clock (each step at most 0,25 s; __codeshipFrame.clock,
  // with the body as that frame left it): sampled from outside every 300 ms of wall time, a slow runner's long frames
  // made the carpet's 12 m/s read as 20 (CI run 46197058241, PX-45).
  await j.page.evaluate(() => {
    const c = window.codeshipS3;
    const T = (window.__s3Track = { worst: 0, at: "", on: true });
    let last;
    const f = () => {
      if (!T.on) return;
      const b = c.body;
      const now = { x: b.x, y: b.y, z: b.z, t: window.__codeshipFrame.clock, place: c.place, mode: c.mode };
      // Through a gate she goes from one scene to the other (outside ↔ the hall): a legitimate jump, the only one.
      if (last && last.place === now.place) {
        const dt = now.t - last.t;
        const d = Math.hypot(now.x - last.x, now.y - last.y, now.z - last.z);
        const v0 = dt > 0 ? d / dt : d > 0.05 ? Infinity : 0;
        // Flying by herself in the hollow mountain (D42, T51: no carpets) she goes at the trainers' 48 m/s
        // (montana-hueca.md): faster than 60 is a jump.
        const v = (last.mode === "volando" || now.mode === "volando") && v0 <= 60 ? 0 : v0;
        if (v > T.worst) {
          T.worst = v;
          T.at = `de (${last.x.toFixed(1)}, ${last.y.toFixed(2)}, ${last.z.toFixed(1)}) a (${now.x.toFixed(1)}, ${now.y.toFixed(2)}, ${now.z.toFixed(1)}) en ${Math.round((now.t - last.t) * 1000)} ms de juego (${last.mode} → ${now.mode})`;
        }
      }
      last = now;
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  let s = await s3(j.page);
  let moved = Date.now();
  /** Gates passed walking (her «Ir» through a gate of the mountain: the scene changes, montana-hueca.md E14). */
  const gates = [];
  /** How she went (D62: walking on the clouds and flying between them). */
  const modes = new Set([s.mode]);
  while (!ok(s) && (Date.now() - t0 < ms || (Date.now() - moved < 60000 && Date.now() - t0 < 1500000))) {
    const a = s;
    await j.page.waitForTimeout(300);
    s = await s3(j.page);
    const d = Math.hypot(s.body.x - a.body.x, s.body.y - a.body.y, s.body.z - a.body.z);
    if (d > 0.05) moved = Date.now();
    modes.add(s.mode);
    if (a.place && s.place && a.place !== s.place) gates.push({ from: a.place, to: s.place, walking: a.mode === "ruta" || s.mode === "ruta" });
  }
  const { worst, at } = await j.page.evaluate(() => {
    window.__s3Track.on = false;
    return window.__s3Track;
  });
  return { s, worst, at, gates, modes: [...modes], ok: worst <= maxMs };
}

export async function s3Recorrido(j) {
  const p = j.page;
  // 1. The start screen: «Jugar» on 3.
  await j.tap('.start-screen .mw-pick[data-pick="reino"]', "Escenario: el reino de las nubes");
  await j.tap('.start-screen .mw-go[data-go="reino"]', "Entrar: el reino de las nubes");
  await p.waitForFunction(() => window.codeshipS3, null, { timeout: 120000 });
  await p.waitForFunction(() => performance.getEntriesByName("codeship-primer-fotograma").length > 0, null, { timeout: 60000 }).catch(() => {});
  await j.detectGpu();
  await p.waitForTimeout(1500);
  await j.resetPerf();
  const s0 = await s3(p);
  const zona0 = await p.evaluate(() => window.codeshipS3.zona);
  j.check("«Jugar» en el 3 empieza el santuario aéreo: Doménica en la cima de Ciencias del reino de las nubes, andando (D110)", zona0 === "reino" && s0?.body.area === "ciencias:cima" && s0.body.motion === "gravedad", JSON.stringify({ zona0, ...s0?.body }));
  j.check("con gravedad hay dos joysticks: «Moverse» la mueve a ella y «Mirar» la cámara", s0.move && s0.look, JSON.stringify({ move: s0.move, look: s0.look }));
  j.check("no queda la pantalla de inicio ni la partida del espacio", await p.evaluate(() => !document.querySelector(".start-screen:not(.hidden)") && !window.codeship));
  await capture(j, "inicio", "Santuario 3: la cima de Ciencias del reino");
  // The same Switch controls as sanctuary 1 (ui/game-pad.ts, reglas.md §5.7): every button there, the general ones on −, +, capture and home.
  const pad = await p.evaluate(() => {
    const on = [...document.querySelectorAll(".switch-pad:not(.hidden) .ap-btn:not(.free)")].map((b) => b.getAttribute("aria-label"));
    const all = document.querySelectorAll(".switch-pad .ap-btn").length;
    const gear = [...document.querySelectorAll(".rm-root")].some((g) => g.checkVisibility());
    return { on, all, gear };
  });
  j.check("los mandos de la Switch del santuario 1: los 16 botones; Saltar, Trepar, zoom, + Tareas, − Mapa, captura Vista, inicio Ajustes, sin «Correr» (T74: las marchas)", pad.all === 16 && ["Saltar", "Trepar", "Acercar", "Alejar", "Tareas", "Mapa", "Vista", "Ajustes"].every((l) => pad.on.some((o) => o.startsWith(l))) && !pad.on.some((o) => /^(Correr|Acelerar)/.test(o)), JSON.stringify(pad.on));
  // T74: Tareas is the pad's «+» (Misiones | Jornada): no task list in the gear menu.
  j.check("Tareas está en el mando, no en el engranaje", (await p.locator(".s3-tasks").count()) === 0);
  await j.tap(".switch-pad .ap-plus", "+ Tareas");
  const g1 = await p.evaluate(() => ({ title: document.querySelector(".guide-window:not(.hidden) .mm-head b")?.textContent ?? "", tabs: [...document.querySelectorAll(".guide-window .mm-vistas button")].map((b) => `${b.textContent}${b.classList.contains("on") ? "*" : ""}`), rows: document.querySelectorAll(".guide-window .mm-list li").length }));
  j.check("«+» abre la Jornada (el día con sus turnos) y el conmutador Misiones | Jornada", g1.title.startsWith("Jornada") && g1.tabs.join() === "Misiones,Jornada*" && g1.rows > 3, JSON.stringify(g1));
  await j.tap('.guide-window .mm-vistas [data-vista="0"]', "Misiones");
  const g2 = await p.evaluate(() => document.querySelector(".guide-window:not(.hidden) .mm-head b")?.textContent ?? "");
  j.check("el conmutador cambia a las Misiones (la iniciación) en la misma ventana", g2.startsWith("Misiones"), g2);
  await j.tap(".guide-window [data-close]", "Cerrar");
  const jump0 = await p.evaluate(() => window.codeshipS3.body.y);
  await j.tap(".switch-pad .ap-a", "A: Saltar");
  const jumped = await p.evaluate(() => new Promise((r) => { let top = 0; const t0 = performance.now(); const f = () => { top = Math.max(top, window.codeshipS3.rig.position.y); if (performance.now() - t0 < 1500) requestAnimationFrame(f); else r(top); }; f(); }));
  j.check("A la hace saltar (los pies suben del suelo, como en el santuario 1)", jumped - jump0 > 0.2, `${(jumped - jump0).toFixed(2)} m`);

  // 2. She walks with the stick (a finger on «Moverse»).
  await j.stick(".vstick.s3-move", 0, -45, 2500);
  const s1 = await s3(p);
  const walked = Math.hypot(s1.body.x - s0.body.x, s1.body.z - s0.body.z);
  j.check("el joystick «Moverse» la hace andar por el reino", walked > 1 && s1.body.motion === "gravedad", `${walked.toFixed(2)} m`);
  await j.stick(".vstick.s3-look", 40, 0, 900);
  const s1b = await p.evaluate(() => window.codeshipS3.yaw);
  j.check("el joystick «Mirar» gira la cámara", Math.abs(s1b - Math.PI) > 0.05, String(s1b));
  await j.tap(".s3-view", "Vista: 3ª persona");
  await capture(j, "tercera", "Santuario 3: en tercera persona en el reino");
  await j.tap(".s3-view", "Vista: 1ª persona");

  // 3. The task list: the 3's missions, each with «Ir» (D119: the training's posts went to the 2; here the meteorites,
  // the cold survival, the suits and the launch). «Ir» to post 13, the suits' room: she flies to its floor and walks in.
  // T74 (D90): the list is the guide's «Misiones» view, from the pad's «+» Tareas (the view last seen: Misiones).
  const goOf = (id) => p.evaluate((x) => window.codeshipS3.tasks.findIndex((t) => t.id === x), id);
  await j.tap(".switch-pad .ap-plus", "+ Tareas");
  const rows = await p.evaluate(() => ({ rows: document.querySelectorAll(".guide-window .mm-list [data-go]").length, tasks: window.codeshipS3.tasks.length }));
  j.check("Tareas › Misiones lista las misiones del 3, cada una con «Ir»", rows.rows >= 4 && rows.rows === rows.tasks, JSON.stringify(rows));
  await capture(j, "tareas", "Santuario 3: Tareas, vista Misiones");
  await j.tap(`.guide-window [data-go="${await goOf("s3-puesto-13")}"]`, "Ir: Integración y lanzamiento (la sala de trajes)");
  const s2 = await until(j, (s) => s.bar, 5000);
  j.check("«Ir» la lleva sola (barra del viaje con «Parar»; sin joystick de moverse)", ["ruta", "volando"].includes(s2.mode) && s2.stop && !s2.move, JSON.stringify({ mode: s2.mode, bar: s2.bar, move: s2.move }));
  const w1 = await track(j, (s) => s.mode === "libre", 330000, 3);
  j.check("llega a la sala de trajes sin saltos (nunca más rápido que andando o volando), volando y andando", w1.s.near === "trajes-puesto" && w1.ok && w1.modes.includes("ruta") && w1.modes.includes("volando"), `${w1.s.near} · ${w1.worst.toFixed(2)} m/s ${w1.at} · ${JSON.stringify(w1.modes)}`);
  await capture(j, "puesto", "Santuario 3: el puesto 13 y su tarjeta");
  const act = await j.interactionLabel();
  j.check("junto al puesto, el botón naranja del santuario 1: «Reto: <puesto>» (ui/interaction.ts)", /^Reto: /.test(act), act);

  // 4. A task on the island (D110, D112): «Ir» says she crosses the cloud layer and takes her to the other scene.
  const zone = async (want) => {
    await p.waitForFunction((z) => window.codeshipS3?.zona === z, want, { timeout: 120000 }).catch(() => {});
    await p.waitForTimeout(1500);
    return s3(p);
  };
  await j.tap(".switch-pad .ap-plus", "+ Tareas");
  await j.tap(`.guide-window [data-go="${await goOf("s3-puesto-11")}"]`, "Ir: Meteoritos en hielo azul (en la isla)");
  const cross = await until(j, (s) => /capa de nubes/.test(s.toast), 5000);
  j.check("una tarea de la isla dice que cruza la capa de nubes", /capa de nubes/.test(cross?.toast ?? ""), cross?.toast);
  const i1 = await zone("isla");
  j.check("y la deja en la isla, junto al puesto 11 del glaciar", i1?.island === "glaciar" && i1.near === "glaciar-meteoritos", JSON.stringify(i1 && { island: i1.island, near: i1.near, area: i1.body.area }));
  await capture(j, "isla", "Santuario 3: la isla, en el glaciar");

  // 5. The Mapa's «Ir» to the crew pad, in the kingdom: back up through the clouds.
  await j.tap(".areas-btn", "Mapa");
  await j.tap('.areas-window [data-pick="plataforma:cubierta"]', "Plataforma de tripulación en el mapa");
  await j.tap('.areas-window [data-area="plataforma:cubierta"]', "Ir: Plataforma de tripulación");
  const r1 = await zone("reino");
  const r2 = r1 && (await j.untilArrived(() => s3(p), (s) => s?.mode === "libre" && s.body.area === "plataforma:cubierta", 120000));
  j.check("el Mapa la sube al reino, a la plataforma de tripulación", r2?.body.area === "plataforma:cubierta", JSON.stringify(r2?.body));

  // 6. Mapa: the 3 has no repeated services (areas.md, 2026-11-28): the gear holds only Viaje/Teletransporte, and the
  // list shows every area of both scenes, with its category chips.
  await j.tap(".areas-btn", "Mapa");
  await j.tap(".areas-window .ar-view", "Ajustes del mapa");
  const gear = await p.evaluate(() => ({ travel: document.querySelectorAll(".areas-window [data-travel]").length, isle: document.querySelectorAll(".areas-window [data-vehicle]").length, scope: document.querySelectorAll(".areas-window [data-scope-kind]").length }));
  j.check("Áreas del santuario 3: el engranaje solo tiene Viaje/Teletransporte (sin isla ni edificio)", gear.travel === 2 && gear.isle === 0 && gear.scope === 0, JSON.stringify(gear));
  await capture(j, "areas-alcance", "Santuario 3: los ajustes de Áreas (solo viaje o teletransporte)");
  await j.tap(".areas-window .ar-view", "Volver al mapa");
  const all = await p.evaluate(() => {
    const isle = new Map(window.codeshipS3.layout.areas.map((a) => [a.id, a.island]));
    const areas = [...document.querySelectorAll(".areas-window [data-area]")].map((b) => b.dataset.area);
    return { areas, isles: [...new Set(areas.map((a) => isle.get(a)))], chips: document.querySelectorAll(".areas-window [data-cat]").length };
  });
  j.check("la lista enseña los lugares de su zona y la otra zona como fila (H1–H3), con sus chips de categoría", all.isles.length >= 3 && all.chips > 1 && all.areas.includes("plataforma:cubierta") && all.areas.includes("zona:isla"), `${all.isles.length} islas · ${all.areas.length} áreas · ${all.chips} chips`);
  await capture(j, "areas", "Santuario 3: el Mapa");
  j.check("sin errores en la página", j.errors.length === 0, j.errors.slice(0, 3).join(" | "));
}
