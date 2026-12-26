// PX-44 The way in (Berón 2026-11-18, rehecho el 2026-12-26: «una portada principal que lleve a los catálogos,
// simulaciones, historia y guerras»; docs/design/portada.md), on an iPhone 13 with taps. Every load opens the main
// cover (src/ui/portada.ts); «Simulación» opens the sanctuaries' page (src/ui/start-screen.ts): the world map with
// only the points of the element picked in the horizontal carousel (tierra, agua, aire, fuego, núcleo, espacio, sol).
// A tap on a point turns the map to it, comes a little closer and opens its card with «Entrar» and «Cancelar»
// (src/ui/ficha-santuario.ts); «Cancelar» goes back to the view before. A finger turns the
// map, a pinch zooms. With a kept game, the card's «Continuar» continues it and «Nueva» starts over (the saved games
// themselves are in Historia: PX-50). Captures in docs/screenshots/inicio-<pantalla>-movil.png.
import { mkdirSync } from "node:fs";

async function capture(j, label, title) {
  await j.page.waitForTimeout(400);
  mkdirSync("docs/screenshots", { recursive: true });
  await j.page.screenshot({ path: `docs/screenshots/inicio-${label}-movil.png`, timeout: 120000 });
  await j.shot(label);
  const over = await j.overlaps();
  j.check(`${title}: ningún botón se solapa con otro`, over.length === 0, over.slice(0, 4).join("; "));
}

/** The main cover: its entries (modes and catalogues) and whether the game is running. */
const portada = (p) =>
  p.evaluate(() => {
    const w = document.querySelector(".portada:not(.hidden)");
    if (!w) return null;
    return {
      entradas: [...w.querySelectorAll(".pt-entrada")].map((b) => { const r = b.getBoundingClientRect(); return { ir: b.dataset.ir ?? b.getAttribute("href"), texto: b.textContent.replace(/\s+/g, " ").trim(), w: r.width, h: r.height }; }),
      game: !!window.codeship,
      menu: [...document.querySelectorAll(".root-menu")].some((m) => m.checkVisibility()),
    };
  });

/** The sanctuaries' page: the map's view and nodes, the carousel, the focus and its buttons. */
const start = (p) =>
  p.evaluate(() => {
    const w = document.querySelector(".start-screen:not(.hidden)");
    if (!w) return null;
    const s = window.codeshipInicio.state;
    const c = w.querySelector(".nav-canvas canvas").getBoundingClientRect();
    const box = (el) => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; };
    return {
      ...s,
      canvas: { w: Math.round(c.width), h: Math.round(c.height), bottom: Math.round(c.bottom) },
      chips: [...w.querySelectorAll(".ss-elemento")].map((b) => ({ id: b.dataset.elemento, on: b.getAttribute("aria-pressed") === "true", texto: b.textContent.replace(/\s+/g, " ").trim(), ...box(b) })),
      ficha: w.querySelector(".ss-ficha:not([hidden]) h2")?.textContent.trim() ?? "",
      datos: w.querySelectorAll(".ss-ficha:not([hidden]) .ss-datos li").length,
      botones: [...w.querySelectorAll(".ss-ficha:not([hidden]) [data-mf]")].map((b) => ({ id: b.dataset.mf, off: b.disabled, ...box(b) })),
      bloqueo: w.querySelector(".ss-ficha:not([hidden]) .ss-candado")?.textContent.trim() ?? "",
      tools: [...w.querySelectorAll(".nav-tools button")].map((b) => ({ label: b.getAttribute("aria-label") ?? b.textContent, ...box(b) })),
      viejos: w.querySelectorAll(".mw-row, .ss-partidas, .ss-saves .ss-save").length,
    };
  });

/** One finger dragging sideways across the canvas. */
async function dragAcross(p, box) {
  const cdp = await p.context().newCDPSession(p);
  const y = box.y + box.height / 2;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + box.width * 0.3, y, id: 1 }] });
  for (const f of [0.4, 0.5, 0.6, 0.7]) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: box.x + box.width * f, y: y + 20 * f, id: 1 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

/** Two fingers on the canvas moving apart (a pinch out). */
async function pinchOut(p, box) {
  const cdp = await p.context().newCDPSession(p);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const pts = (d) => [{ x: cx - d, y: cy, id: 1 }, { x: cx + d, y: cy, id: 2 }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pts(30) });
  for (const d of [45, 60, 75, 90]) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pts(d) });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

/** Two fingers on the canvas moving together (a pinch in). */
async function pinchIn(p, box) {
  const cdp = await p.context().newCDPSession(p);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const pts = (d) => [{ x: cx - d, y: cy, id: 1 }, { x: cx + d, y: cy, id: 2 }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pts(90) });
  for (const d of [75, 60, 45, 30]) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pts(d) });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

const nodeAt = (s, id) => s.nodes.find((n) => n.id === id);
const tapNode = async (p, s, id) => {
  const n = nodeAt(s, id);
  if (n) await p.touchscreen.tap(n.x, n.y);
  else await p.evaluate((x) => window.codeshipInicio.probar.enfocar(x), id);
  await p.waitForTimeout(900); // the zoom onto the point
};

export async function inicio(j) {
  const p = j.page;
  // 1. Before the game: the main cover, with the three modes and the catalogues, no game and no tree menu.
  await p.waitForSelector(".portada:not(.hidden)", { timeout: 120000 });
  const c0 = await portada(p);
  j.check("al cargar sale la portada principal, antes de la partida y sin menú árbol", !!c0 && !c0.game && !c0.menu, JSON.stringify(c0 && { game: c0.game, menu: c0.menu }));
  if (!c0) return;
  const modos = c0.entradas.filter((e) => ["simulacion", "historia", "guerras"].includes(e.ir));
  j.check("la portada lleva a Simulación, Historia y Guerras, y a los catálogos, con entradas de 44 px", modos.length === 3 && c0.entradas.some((e) => e.ir === "?morfologia") && c0.entradas.every((e) => e.w >= 44 && e.h >= 44), JSON.stringify(c0.entradas));
  await capture(j, "portada", "La portada principal");

  // 1b. The phone's bar goes from page to page, and the arrow comes back.
  await j.tap('.portada .mc-barra [data-nav="guerras"]', "Barra: Guerras");
  await p.waitForSelector(".guerras:not(.hidden) .gr-mapa canvas", { timeout: 15000 });
  await j.tap(".guerras .gr-hueco", "Añadir jugador");
  const g = await p.evaluate(() => ({ n: document.querySelectorAll(".guerras .gr-bando").length, crear: document.querySelector(".guerras [data-crear]").disabled }));
  j.check("la barra de abajo abre Guerras; «Añadir jugador» deja tres y la partida se puede crear", g.n === 3 && !g.crear, JSON.stringify(g));
  await capture(j, "guerras", "Guerras");
  await j.tap(".guerras [data-volver]", "Volver");
  await p.waitForSelector(".portada:not(.hidden)", { timeout: 15000 });
  await j.tap('.portada [data-elige="agua"]', "Filtrar por agua");
  await j.tap(".portada [data-explorar]", "Explorar el mundo");
  await p.waitForSelector(".start-screen:not(.hidden)", { timeout: 15000 });
  const agua = await start(p);
  j.check("«Explorar el mundo» abre el mapa en el elemento elegido", agua?.elemento === "agua", agua?.elemento);
  await j.setup("se recarga, para empezar en el elemento de la partida nueva", () => (history.replaceState(null, "", location.pathname + location.search), location.reload()));
  await p.waitForSelector(".portada:not(.hidden)", { timeout: 120000 });

  // 2. «Simulación»: the sanctuaries' page, its carousel and only the picked element's points.
  await j.tap('.portada .pt-entrada[data-ir="simulacion"]', "Simulación");
  await p.waitForSelector(".start-screen:not(.hidden)", { timeout: 30000 });
  await p.waitForTimeout(600);
  const s0 = await start(p);
  j.check("Simulación abre la página de santuarios con el mapa (al menos 300×150)", !!s0 && s0.canvas.w >= 300 && s0.canvas.h >= 150, JSON.stringify(s0?.canvas));
  if (!s0) return;
  j.check("ya no hay lista de santuarios, ni botón de partidas ni enlaces a catálogos", s0.viejos === 0 && !s0.tools.some((t) => /Partidas/.test(t.label)), JSON.stringify(s0.tools));
  const orden = s0.chips.map((c) => c.id);
  j.check("el carrusel tiene los elementos en orden: tierra, agua, aire, fuego, núcleo, espacio y sol, de 44 px", orden.join(",") === "tierra,agua,aire,fuego,nucleo,espacio,sol" && s0.chips.every((c) => c.w >= 44 && c.h >= 44), orden.join(","));
  const delSol = await p.evaluate((ids) => ids.every((id) => window.codeshipInicio.probar.elementoDe(id) === "sol"), s0.nodes.map((n) => n.id));
  j.check("empieza en el Sol (D168: la partida nueva empieza en el Sol), y el mapa solo dibuja sus puntos", s0.elemento === "sol" && s0.chips.find((c) => c.on)?.id === "sol" && s0.nodes.some((n) => n.id === "fotosfera") && delSol, JSON.stringify(s0.nodes.map((n) => n.id)));
  await j.tap('.start-screen .ss-elemento[data-elemento="tierra"]', "Elemento: tierra");
  await p.waitForTimeout(900);
  const s1 = await start(p);
  const deTierra = await p.evaluate((ids) => ids.every((id) => window.codeshipInicio.probar.elementoDe(id) === "tierra"), s1.nodes.map((n) => n.id));
  j.check("tocar Tierra en el carrusel deja en el mapa solo los santuarios de tierra (varios)", s1.elemento === "tierra" && s1.nodes.length >= 2 && deTierra, JSON.stringify(s1.nodes.map((n) => n.id)));
  await capture(j, "tierra", "Santuarios: el elemento tierra");

  // 3. A finger turns the map, a pinch zooms it in and out.
  const canvas = await p.locator(".start-screen .nav-canvas canvas").boundingBox();
  await dragAcross(p, canvas);
  await p.waitForTimeout(200);
  const s2 = await start(p);
  j.check("arrastrar el dedo por el mapa lo gira", Math.abs(s2.yaw - s1.yaw) > 0.05, `${s1.yaw} → ${s2.yaw}`);
  await pinchOut(p, canvas);
  await p.waitForTimeout(200);
  const s3 = await start(p);
  j.check("pellizcar hacia fuera lo amplía", s3.zoom > s2.zoom * 1.3, `${s2.zoom} → ${s3.zoom}`);
  await pinchIn(p, canvas);
  await p.waitForTimeout(200);
  const s4 = await start(p);
  j.check("pellizcar hacia dentro lo aleja", s4.zoom < s3.zoom, `${s3.zoom} → ${s4.zoom}`);

  // 4. A tap on a point: the map turns to it and its card opens, with «Entrar» and «Cancelar».
  await j.tap('.start-screen .ss-elemento[data-elemento="tierra"]', "Elemento: tierra");
  await p.waitForTimeout(900);
  const s5 = await start(p);
  await tapNode(p, s5, "sabana");
  const f1 = await start(p);
  const lienzo = await p.locator(".start-screen .nav-canvas canvas").boundingBox();
  const suyo = nodeAt(f1, "sabana");
  const centro = suyo && { dx: Math.abs(suyo.x - (lienzo.x + lienzo.width / 2)), dy: Math.abs(suyo.y - (lienzo.y + lienzo.height / 2)) };
  j.check("tocar la sabana gira el mapa hasta ella, lo acerca y deja a la vista las demás", f1.foco === "sabana" && f1.zoom > s5.zoom * 1.05 && f1.nodes.length === s5.nodes.length && centro && centro.dx < 30 && centro.dy < 30, JSON.stringify({ foco: f1.foco, zoom: [s5.zoom, f1.zoom], nodes: f1.nodes.map((n) => n.id), centro }));
  j.check("su ficha dice su nombre, dónde está, su santuario y su clima, con «Entrar» y «Cancelar» de 44 px", f1.ficha === "La Sabana" && f1.datos === 3 && f1.botones.map((b) => b.id).join("/") === "ir/cancelar" && f1.botones.every((b) => b.w >= 44 && b.h >= 44 && !b.off), JSON.stringify({ ficha: f1.ficha, datos: f1.datos, botones: f1.botones }));
  await capture(j, "foco", "Mapa del mundo: la ficha de la sabana");
  await j.tap('.start-screen [data-mf="cancelar"]', "Cancelar");
  await p.waitForTimeout(900);
  const s6 = await start(p);
  j.check("«Cancelar» cierra la ficha y el mapa vuelve a su vista", !s6.foco && Math.abs(s6.zoom - s5.zoom) < 0.01 && s6.botones.length === 0, JSON.stringify({ foco: s6.foco, zoom: [s5.zoom, s6.zoom] }));

  // 5. One that comes later (fire, 4): its focus says why and «Ir» is off.
  await j.tap('.start-screen .ss-elemento[data-elemento="fuego"]', "Elemento: fuego");
  await p.waitForTimeout(900);
  const s7 = await start(p);
  await tapNode(p, s7, "subterraneo");
  const f2 = await start(p);
  const ir2 = f2.botones.find((b) => b.id === "ir");
  j.check("el fuego (4) abre su ficha, pero «Entrar» está apagado y dice por qué (⊘)", f2.foco === "subterraneo" && !!ir2 && ir2.off && /⊘/.test(f2.bloqueo), JSON.stringify({ foco: f2.foco, botones: f2.botones, bloqueo: f2.bloqueo }));
  await j.tap('.start-screen [data-mf="cancelar"]', "Cancelar");
  await p.waitForTimeout(700);

  // 6. «Ir» on the space: the game of now starts, and the start pages are gone.
  for (const cual of ["núcleo", "espacio"]) await j.tap('.start-screen .ss-paso[data-paso="1"]', `Elemento siguiente: ${cual}`);
  await p.waitForTimeout(900);
  await tapNode(p, await start(p), "espacio");
  await j.tap('.start-screen [data-mf="ir"]', "Ir: el espacio");
  await p.waitForFunction(() => window.codeship, null, { timeout: 120000 }).catch(() => {});
  await p.waitForFunction(() => performance.getEntriesByName("codeship-primer-fotograma").length > 0, null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const inGame = await p.evaluate(() => ({ game: !!window.codeship, start: !!document.querySelector(".start-screen:not(.hidden), .pg-pagina:not(.hidden)"), menu: [...document.querySelectorAll(".root-menu")].some((m) => m.checkVisibility()), first: performance.getEntriesByName("codeship-primer-fotograma").length > 0 }));
  j.check("«Ir» en el espacio empieza la partida de ahora y las páginas de inicio desaparecen", inGame.game && inGame.first && !inGame.start, JSON.stringify(inGame));
  j.check("en la partida vuelve el menú árbol", inGame.menu, JSON.stringify(inGame));
  await capture(j, "partida", "La partida tras el inicio");

  // 7. A kept game (docs/design/partidas.md; PX-50 plays it whole): the reload saved it, so the space's focus
  // offers «Ir» (continue) and «Nueva»; other sanctuaries keep only «Ir».
  await p.reload();
  await p.waitForSelector(".portada:not(.hidden)", { timeout: 120000 });
  await j.tap('.portada .pt-entrada[data-ir="simulacion"]', "Simulación");
  await p.waitForSelector(".start-screen:not(.hidden)", { timeout: 30000 });
  await p.waitForTimeout(600);
  await p.evaluate(() => window.codeshipInicio.probar.elemento("espacio"));
  await p.waitForTimeout(900);
  await tapNode(p, await start(p), "espacio");
  const f3 = await start(p);
  j.check("con una partida guardada, la ficha del espacio ofrece «Continuar», «Nueva» y «Cancelar»", f3.botones.map((b) => b.id).join("/") === "ir/nueva/cancelar", JSON.stringify(f3.botones));
  await capture(j, "continuar", "El foco con una partida guardada");
  await j.tap('.start-screen [data-mf="ir"]', "Ir (sigue la partida)");
  await p.waitForFunction(() => window.codeship, null, { timeout: 120000 }).catch(() => {});
  j.check("«Ir» entra en la partida", await p.evaluate(() => !!window.codeship && !document.querySelector(".start-screen:not(.hidden)")));
}
