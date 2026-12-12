// PX-45 Sanctuary 3, the aerial sanctuary (Berón, 2026-11-18; docs/design/santuario3-estructura.md), on an iPhone 13
// with visible taps only. The start screen's «Jugar» on 3 puts Doménica on the campus's helipad, walking (gravity: the
// left stick moves her, the right one the camera). Since D62 the 3 is over the clouds (no hollow mountain, no gates):
// Tareas' «Ir» walks her to the take-off apron and flies her up to post 2 on the special floor's cloud (never a
// teleport: the journey bar with «Parar»); a task on another island (the launch, on the crew pad's cloud) flies her
// there by herself; the Mapa flies her back to the campus's helipad, whose navigation machine opens the island window
// and «Volar», with the flight programmed on the sheet («Por reto»), flies her in sight to the launch cap; there the Mapa's «Ir» takes her to the Electron's slab over its cloud
// (D74: no tree nor lift), from where she sees the Electron and the crew pad's Falcon 9 ~1,1 km away. Captures in
// docs/screenshots/s3-<paso>-movil.png.
import { mkdirSync } from "node:fs";
import { stickTo } from "./s3-detalle.mjs";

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

/** Turn the camera with its stick (visible drags) until it looks at a prop of the layout. */
async function face(j, kind) {
  const p = j.page;
  for (let i = 0; i < 14; i++) {
    const diff = await p.evaluate((k) => {
      const c = window.codeshipS3;
      const t = c.layout.props.find((x) => x.kind === k);
      const want = Math.atan2(-(t.x - c.body.x), -(t.z - c.body.z));
      return Math.atan2(Math.sin(want - c.yaw), Math.cos(want - c.yaw));
    }, kind);
    if (Math.abs(diff) < 0.12) return;
    await j.stick(".vstick.s3-look", diff > 0 ? -40 : 40, 0, Math.min(1200, 200 + Math.abs(diff) * 450));
  }
}

export async function s3Recorrido(j) {
  const p = j.page;
  // 1. The start screen: «Jugar» on 3.
  await j.tap('.start-screen .mw-pick[data-pick="aereo"]', "Tarjeta: Santuario Aéreo");
  await j.tap('.start-screen .mw-go[data-go="aereo"]', "Jugar: Santuario Aéreo");
  await p.waitForFunction(() => window.codeshipS3, null, { timeout: 120000 });
  await p.waitForFunction(() => performance.getEntriesByName("codeship-primer-fotograma").length > 0, null, { timeout: 60000 }).catch(() => {});
  await j.detectGpu();
  await p.waitForTimeout(1500);
  await j.resetPerf();
  const s0 = await s3(p);
  j.check("«Jugar» en el 3 empieza el santuario aéreo: Doménica en el helipuerto de la isla de entrenamiento, andando", s0?.island === "entrenamiento" && s0.body.area === "entrenamiento:helipuerto" && s0.body.motion === "gravedad", JSON.stringify(s0?.body));
  j.check("con gravedad hay dos joysticks: «Moverse» la mueve a ella y «Mirar» la cámara", s0.move && s0.look, JSON.stringify({ move: s0.move, look: s0.look }));
  j.check("no queda la pantalla de inicio ni la partida del espacio", await p.evaluate(() => !document.querySelector(".start-screen:not(.hidden)") && !window.codeship));
  await capture(j, "inicio", "Santuario 3: el helipuerto de la isla de entrenamiento");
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
  j.check("el joystick «Moverse» la hace andar por la isla", walked > 1 && s1.body.motion === "gravedad", `${walked.toFixed(2)} m`);
  await j.stick(".vstick.s3-look", 40, 0, 900);
  const s1b = await p.evaluate(() => window.codeshipS3.yaw);
  j.check("el joystick «Mirar» gira la cámara", Math.abs(s1b - Math.PI) > 0.05, String(s1b));
  await j.tap(".s3-view", "Vista: 3ª persona");
  await capture(j, "tercera", "Santuario 3: en tercera persona en la isla de entrenamiento");
  await j.tap(".s3-view", "Vista: 1ª persona");

  // 3. The task list: the initiation's posts of this island, each with «Ir»; she walks to post 2, the medical centre (the centrifuge seats her in its gondola on arrival).
  // (With s3-iniciacion-2 every post here has its challenge: the «En construcción» card is checked by PX-47's posts 10
  // and 13; post 6 went to the glacier.)
  // T74 (D90): the list is the guide's «Misiones» view, from the pad's «+» Tareas (the view last seen: Misiones).
  const goOf = (id) => p.evaluate((x) => window.codeshipS3.tasks.findIndex((t) => t.id === x), id);
  await j.tap(".switch-pad .ap-plus", "+ Tareas");
  const rows = await p.evaluate(() => [...document.querySelectorAll(".guide-window .mm-list [data-go]")].length);
  j.check("Tareas › Misiones lista los puestos de la iniciación, cada uno con «Ir»", rows >= 8, String(rows));
  await capture(j, "tareas", "Santuario 3: Tareas, vista Misiones");
  await j.tap(`.guide-window [data-go="${await goOf("s3-puesto-2")}"]`, "Ir: Centro médico");
  const s2 = await until(j, (s) => s.mode !== "ruta" || s.bar, 3000);
  j.check("«Ir» la lleva andando (barra del viaje con «Parar»; sin joystick de moverse)", s2.mode === "ruta" && s2.stop && !s2.move, JSON.stringify({ mode: s2.mode, bar: s2.bar, move: s2.move }));
  const w1 = await track(j, (s) => s.mode === "libre", 330000, 3);
  const post2 = await p.evaluate(() => window.codeshipS3.layout.machines.filter((m) => m.post === 2).map((m) => m.id));
  j.check("llega al puesto 2 sin saltos (nunca más rápido que andando o volando)", post2.includes(w1.s.near) && w1.ok, `${w1.s.near} · ${w1.worst.toFixed(2)} m/s ${w1.at}`);
  // D62: no gates nor hollow mountain; the special floor is on its cloud: she walks to the take-off apron and flies up.
  j.check("el camino al puesto 2 anda y vuela sola a la nube del piso especial, sin compuertas (D62)", w1.modes.includes("ruta") && w1.modes.includes("volando") && w1.gates.length === 0, JSON.stringify({ modes: w1.modes, gates: w1.gates }));
  await capture(j, "puesto", "Santuario 3: el puesto 2 y su tarjeta");
  const act = await j.interactionLabel();
  j.check("junto al puesto, el botón naranja del santuario 1: «Reto: <puesto>» (ui/interaction.ts)", /^Reto: /.test(act), act);

  // 4. A task on another island (D62: «se vuela entre todas»): «Ir» takes her there by herself, flying, with no
  // stop at the navigation machine (before D62 she walked to it and a notice said to fly first, reglas §3.5). The
  // launch's task: the crew pad's tower, on its colossal cloud. (Post 6, the glacier's Il-76, is not used: from there
  // the walk to the glacier's helipad goes into the sea since D74; see the PR of this change.)
  await j.tap(".switch-pad .ap-plus", "+ Tareas");
  await j.tap(`.guide-window [data-go="${await goOf("s3-lanzamiento")}"]`, "Ir: Lanzamiento (otra isla: la plataforma de tripulación)");
  const w2 = await track(j, (s) => s.mode === "libre", 330000, 3);
  j.check("una tarea de otra isla (la plataforma de tripulación) la lleva sola, volando, sin pasar por la máquina de navegación (D62)", w2.s.island === "plataforma" && w2.s.near === "plataforma-acceso" && w2.modes.includes("volando") && w2.ok, `${w2.s.island} · ${w2.s.near} · ${JSON.stringify(w2.modes)} · ${w2.worst.toFixed(1)} m/s`);

  // 5. Back to the campus's helipad with the Mapa's «Ir» (she flies by herself), the last metres to its navigation
  // machine with the move stick, Panel › «Abrir navegación», the island window, «Volar» to the launch cap.
  await j.tap(".areas-btn", "Mapa");
  await j.tap('.areas-window [data-pick="entrenamiento:helipuerto"]', "Helipuerto del campus en el mapa");
  await j.tap('.areas-window [data-area="entrenamiento:helipuerto"]', "Ir: Helipuerto del campus");
  const back = await track(j, (s) => s.mode === "libre", 330000, 3);
  j.check("el Mapa la lleva volando sola de vuelta al helipuerto del campus", back.s.body.area?.startsWith("entrenamiento:helipuerto") && back.modes.includes("volando") && back.ok, `${back.s.body.area} · ${JSON.stringify(back.modes)} · ${back.worst.toFixed(1)} m/s`);
  j.check("andando llega a la máquina de navegación del helipuerto", (await stickTo(j, "nav-entrenamiento")) === "nav-entrenamiento");
  await j.showPanel(".s3-ui .cm-acts [data-act='nav']");
  await j.tap('.s3-ui .cm-acts [data-act="nav"]', "Abrir navegación");
  const nav = await p.evaluate(() => [...document.querySelectorAll(".island-nav .mw-row")].map((r) => ({ id: r.dataset.row, go: !r.querySelector(".mw-go").disabled, sub: r.querySelector(".mw-pick small")?.textContent ?? "" })));
  j.check("la ventana de navegación lista las siete islas (con la de las alturas); la suya «Aquí», sin vuelo", nav.length === 7 && nav.find((r) => r.id === "entrenamiento")?.go === false && nav.filter((r) => r.go).length === 6, JSON.stringify(nav));
  j.check("cada vuelo dice el aparato y su tiempo", nav.filter((r) => r.go).every((r) => /(Helicóptero|Alfombra).*\d+ (s|min)/.test(r.sub)), JSON.stringify(nav.map((r) => r.sub)));
  await capture(j, "navegacion", "Santuario 3: la máquina de navegación");
  await j.tap('.island-nav .mw-pick[data-pick="lanzadera"]', "Lanzadera en la lista");
  await j.tap('.island-nav .mw-go[data-fly="lanzadera"]', "Volar a la Lanzadera");
  // «Por reto» (the navigation's gear; reglas §3.6): the flight is programmed on the sheet, then flown in sight (PX-46).
  await j.untilArrived(() => s3(p), (s) => s.mode === "reto" || s.mode === "vuelo", 60000);
  if ((await s3(p)).mode === "reto") {
    await j.waitDuel(30000);
    for (let i = 0; i < 3 && (await p.evaluate(() => window.codeshipS3.exercise ?? window.codeshipS3.trace?.state)); i++) {
      await j.answer(() => window.codeshipS3.exercise ?? window.codeshipS3.trace?.state, true);
      await p.waitForTimeout(500);
    }
    // The sheet of options closes with «Continuar»; the drawing (retos-trazos.md) closes by itself.
    if (await p.locator(".duel:not(.hidden) button.end").count()) await j.tap(".duel button.end", "Continuar");
  }
  const f0 = await until(j, (s) => s.mode === "vuelo", 30000);
  j.check("camina al helipuerto y despega: se ve el vuelo (sin teletransporte)", f0.mode === "vuelo", f0.mode);
  const f1 = await until(j, (s) => s.mode === "vuelo" && s.craftY > 40, 40000);
  j.check("el helicóptero sube a su altura de crucero", f1.craftY > 40, String(f1.craftY));
  await capture(j, "vuelo", "Santuario 3: en vuelo a la lanzadera");
  // At most twice the S-92's cruise (78 m/s, facts.ts), the margin the walks have (1,4 m/s against 3): the samples are
  // taken between frames and a frame late or early makes one look up to ×1,7 faster (131 m/s locally); the island hop
  // is ~1 km, so a teleport still shows.
  const f2 = await track(j, (s) => s.mode === "libre", 150000, 160);
  j.check("aterriza en la lanzadera, andando, sin saltos mayores que el vuelo", f2.s.island === "lanzadera" && f2.s.body.motion === "gravedad" && f2.ok, `${f2.s.island} · ${f2.worst.toFixed(1)} m/s ${f2.at}`);
  await capture(j, "lanzadera", "Santuario 3: en la lanzadera");

  // 6. Mapa: «Ir» to the Electron's pad. D74: the trees dismantled, the Electron stands on the cap's slab over its cloud,
  // where the trunk was: no lift nor crown at 182 m any more.
  await j.tap(".areas-btn", "Mapa");
  // Sanctuary 3 has no repeated services (areas.md, 2026-11-28): the gear holds only Viaje/Teletransporte, and the list
  // shows every area of every island, with its category chips.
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
  const isles = new Set(all.isles);
  j.check("la lista enseña todo el santuario (varias islas) con sus chips de categoría", isles.size >= 3 && all.chips > 1 && all.areas.includes("lanzadera-arbol:plataforma"), `${isles.size} islas · ${all.areas.length} áreas · ${all.chips} chips`);
  await j.tap('.areas-window [data-pick="lanzadera-arbol:plataforma"]', "Plataforma de lanzamiento en el mapa");
  await capture(j, "areas", "Santuario 3: las áreas de la lanzadera");
  await j.tap('.areas-window [data-area="lanzadera-arbol:plataforma"]', "Ir: Plataforma de lanzamiento");
  const r3 = await j.untilArrived(() => s3(p), (s) => s.mode === "libre" && s.body.area === "lanzadera-arbol:plataforma", 240000);
  j.check("el Mapa la lleva a la losa del Electron, en el casquete sobre su nube (D74: sin árbol ni ascensor)", r3.mode === "libre" && r3.body.area === "lanzadera-arbol:plataforma", JSON.stringify(r3.body));

  // 7. The Electron at hand and, to the south-east, the sea pad with the Falcon 9 ~1,1 km away.
  await j.tap(".s3-view", "Vista: 3ª persona");
  const view = await p.evaluate(() => {
    const c = window.codeshipS3;
    const f9 = c.layout.props.find((x) => x.kind === "falcon9");
    return { d: Math.hypot(f9.x - c.layout.crown.x, f9.z - c.layout.crown.z), f9 };
  });
  j.check("el Falcon 9 de la plataforma está a ~1,1 km o más", view.d > 1000, `${view.d.toFixed(0)} m`);
  await face(j, "electron");
  await j.stick(".vstick.s3-look", 0, -40, 700);
  await capture(j, "electron", "Santuario 3: el Electron en su losa");
  await j.stick(".vstick.s3-look", 0, 40, 700);
  await face(j, "falcon9");
  await capture(j, "plataforma-mar", "Santuario 3: la plataforma del Falcon 9 vista desde la losa del Electron");
  j.check("sin errores en la página", j.errors.length === 0, j.errors.slice(0, 3).join(" | "));
}
