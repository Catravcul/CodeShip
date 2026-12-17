import type { VistaFauna } from "../escena-propia";
import { onCloseRequest, windowState } from "./hud-windows";
import { MapWindow } from "./map-window";
import { nearestPick, orbitProjector, type MapPoint, type MapVec } from "./map-window-model";
import "./fauna-window.css";

/**
 * LA VENTANA «FAUNA» (Berón 2026-12-17 15:44 y 16:32: «sería ideal que se pareciera más al mapa mundi, de modo que pueda
 * ver nombres sobre los punteros… se podría escalar y si lo haces en esfera… se puede girar… en la parte baja se retira
 * el listado actual y en su lugar se agregan los filtros por animal… en el tooltip… el botón de info»). La misma ventana
 * de mapa que el mapamundi y el Mapa (map-window.ts): un dedo gira, el pellizco o la rueda acercan. El escenario es su
 * esfera (la barrera) con el suelo dentro, muestreado una vez; encima, cada hogar (cuadrado, con su nombre) y cada animal
 * donde está ahora (círculo; el grupo del padre que va de un sitio a otro, con borde discontinuo; sus nombres al
 * acercarse o al filtrar) y ella (triángulo naranja). Abajo, los filtros por especie. Tocar un punto abre su globo con
 * «Ir», «Seguir» (los animales) e «Info».
 *
 * 16:53 («la idea era que el mapa se convirtiera en una esfera… un punto por cada animal»): el disco del escenario se
 * envuelve sobre un globo (su centro en el polo de arriba, su borde a 135°), que gira entero como el mapamundi; los
 * puntos que caen juntos (la osa y sus oseznos en la guarida) se apartan en pantalla con una línea a su sitio real, y
 * al elegir un punto o un filtro el globo gira hasta ponerlo delante.
 */
const COLOR: Readonly<Record<string, string>> = {
  "oso-polar": "#f4f1e6",
  "foca-anillada": "#9aa3ad",
  morsa: "#b0703f",
  beluga: "#ffffff",
  ballena: "#3b4a5c",
  orca: "#111111",
  arao: "#454545",
  "gaviota-marfil": "#fff6c8",
  "zorro-artico": "#d8d2c4",
  reno: "#8a6440",
};
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const DONDE = { casa: "en casa", cerca: "fuera, cerca", nomada: "nómada" } as const;
/** The ground's sampling (px a side) and from what zoom the animals carry their names. */
const N = 120;
const NOMBRES_ZOOM = 2.6;
/** How far round the globe the escenario's disc wraps (its rim at 135° from the top). */
const ENVUELTA = 0.75 * Math.PI;
/** The escenario's ground point (x, z) of a disc of radius `R` on the globe of radius `r` (azimuthal, equidistant). */
export function enEsfera(x: number, z: number, R: number, r: number): MapVec {
  const c = (Math.hypot(x, z) / R) * ENVUELTA;
  const th = Math.atan2(z, x);
  return { x: r * Math.sin(c) * Math.cos(th), y: r * Math.cos(c), z: r * Math.sin(c) * Math.sin(th) };
}
/** Screen separation (px) of points that fall together: homes, animals. */
const APARTE = { hogar: 16, animal: 12 } as const;
type Box = { l: number; r: number; t: number; b: number };
const choca = (a: Box, o: Box) => a.l < o.r && o.l < a.r && a.t < o.b && o.t < a.b;

interface Punto {
  readonly id: string;
  readonly especie: string;
  readonly nombre: string;
  readonly hogar: boolean;
  readonly donde: "casa" | "cerca" | "nomada";
  readonly p: MapPoint;
  /** Where it is drawn: its real spot pushed apart from its neighbours. */
  x: number;
  y: number;
}
type Celda = { readonly v: MapVec; readonly color: string };

export class FaunaWindow {
  private readonly win: MapWindow;
  private readonly globo: HTMLDivElement;
  private readonly info: HTMLDivElement;
  private suelo: Celda[] | undefined;
  private giro: number | undefined;
  private elegido: string | undefined;
  private filtro: string | undefined;
  private puntos: Punto[] = [];
  private timer: number | undefined;

  constructor(
    root: HTMLElement,
    private readonly v: () => VistaFauna,
  ) {
    this.win = new MapWindow(root, {
      className: "fauna-map",
      label: "Fauna",
      title: "Fauna",
      canvasLabel: "El escenario en su esfera, con los hogares y los animales",
      hint: "Arrastra para girar · pellizca para acercar · toca un punto",
      view: { yaw: 0, elevation: 1.1, zoom: 1 },
      limits: { turnPerPx: 0.01, minElevation: -1.5, minZoom: 0.7, maxZoom: 14 },
      closeLabel: "Cerrar la fauna",
      side: `<div class="fw-filtros" role="toolbar" aria-label="Filtrar por animal"></div>`,
      draw: (g, w, h) => this.dibujar(g, w, h),
      tap: (x, y) => this.tocar(x, y),
      click: (t) => this.clic(t),
      onClose: () => this.close(),
    });
    const lienzo = this.win.el.querySelector(".nav-canvas")!;
    this.globo = document.createElement("div");
    this.globo.className = "fw-globo";
    this.globo.hidden = true;
    this.info = document.createElement("div");
    this.info.className = "fw-info";
    this.info.hidden = true;
    lienzo.append(this.globo, this.info);
    onCloseRequest("fauna", () => this.close());
  }

  get visible(): boolean {
    return this.win.visible;
  }

  open(): void {
    const v = this.v();
    this.win.el.querySelector(".mw-title")!.textContent = `Fauna · ${v.titulo}`;
    if (!this.suelo) this.suelo = this.pintarSuelo(v);
    this.filtros(v);
    this.win.show(true);
    windowState("fauna", true);
    this.win.draw();
    this.timer = window.setInterval(() => this.win.draw(), 400);
  }

  close(): void {
    if (!this.win.visible) return;
    this.win.show(false);
    window.clearInterval(this.timer);
    if (this.giro) cancelAnimationFrame(this.giro);
    this.elegido = undefined;
    this.globo.hidden = true;
    this.info.hidden = true;
    windowState("fauna", false);
  }

  /** The ground, once: a grid of the escenario's colours, each cell already placed on the unit globe. */
  private pintarSuelo(v: VistaFauna): Celda[] {
    const R = v.radio;
    const out: Celda[] = [];
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x = -R + ((i + 0.5) / N) * 2 * R;
        const z = -R + ((j + 0.5) / N) * 2 * R;
        if (Math.hypot(x, z) > R) continue;
        out.push({ v: enEsfera(x, z, R, 1), color: v.fondo(x, z) });
      }
    return out;
  }

  /** Under the map: «Todos» and one chip per kind, with its colour and how many there are. */
  private filtros(v: VistaFauna): void {
    const an = v.animales();
    const chip = (id: string | undefined, nombre: string, n: number, color?: string) =>
      `<button class="fw-chip${this.filtro === id ? " on" : ""}" data-filtro="${id ?? ""}" aria-pressed="${this.filtro === id}">${color ? `<i style="background:${color}"></i>` : ""}${esc(nombre)} <small>${n}</small></button>`;
    this.win.side.querySelector(".fw-filtros")!.innerHTML =
      chip(undefined, "Todos", an.length) + v.hogares().map((h) => chip(h.especie, h.nombreEspecie, an.filter((a) => a.especie === h.especie).length, COLOR[h.especie])).join("");
  }

  private dibujar(g: CanvasRenderingContext2D, w: number, h: number): void {
    const v = this.v();
    const R = v.radio;
    const view = this.win.view;
    // A globe as big as the canvas allows, turning round its middle like the world map.
    const r = 0.45 * Math.min(w, h) * view.zoom;
    const P = orbitProjector(view, 1, w / 2, h / 2);
    const E = (x: number, z: number, alto = 0) => {
      const u = enEsfera(x, z, R, r + alto);
      return P(u);
    };
    const c = { x: w / 2, y: h / 2 };
    // The sea round it: a deep blue ball, lit from the top left.
    const mar = g.createRadialGradient(c.x - r * 0.35, c.y - r * 0.4, r * 0.1, c.x, c.y, r);
    mar.addColorStop(0, "#2c6f96");
    mar.addColorStop(1, "#071c2b");
    g.beginPath();
    g.arc(c.x, c.y, r, 0, Math.PI * 2);
    g.fillStyle = mar;
    g.fill();
    // The ground: each cell on the near side, darker towards the edge of the ball.
    const lado = Math.max(1.4, ((2 * ENVUELTA) / N) * r * 1.25);
    for (const q of this.suelo ?? []) {
      const p = P({ x: q.v.x * r, y: q.v.y * r, z: q.v.z * r });
      if (p.depth <= 0) continue;
      g.globalAlpha = 0.35 + 0.65 * Math.min(1, p.depth / r);
      g.fillStyle = q.color;
      g.fillRect(p.x - lado / 2, p.y - lado / 2, lado, lado);
    }
    g.globalAlpha = 1;
    // Parallels and meridians (near side only), and the escenario's edge, dashed.
    const linea = (f: (t: number) => MapVec) => {
      g.beginPath();
      let dentro = false;
      for (let i = 0; i <= 96; i++) {
        const p = P(f(i / 96));
        if (p.depth <= 0) dentro = false;
        else if (dentro) g.lineTo(p.x, p.y);
        else {
          g.moveTo(p.x, p.y);
          dentro = true;
        }
      }
      g.stroke();
    };
    g.lineWidth = 1;
    g.strokeStyle = "#7fdcff26";
    for (let k = 1; k < 6; k++) {
      const a = (k / 6) * Math.PI;
      linea((t) => ({ x: r * Math.sin(a) * Math.cos(t * Math.PI * 2), y: r * Math.cos(a), z: r * Math.sin(a) * Math.sin(t * Math.PI * 2) }));
    }
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI;
      linea((t) => ({ x: r * Math.cos(t * Math.PI * 2) * Math.cos(a), y: r * Math.sin(t * Math.PI * 2), z: r * Math.cos(t * Math.PI * 2) * Math.sin(a) }));
    }
    g.strokeStyle = "#ffd23f99";
    g.setLineDash([5, 4]);
    linea((t) => enEsfera(R * Math.cos(t * Math.PI * 2), R * Math.sin(t * Math.PI * 2), R, r));
    g.setLineDash([]);
    g.beginPath();
    g.arc(c.x, c.y, r, 0, Math.PI * 2);
    g.strokeStyle = "#7fdcff88";
    g.stroke();
    // The points on the near side: homes and animals of the chosen kind (or all).
    const ok = (e: string) => !this.filtro || this.filtro === e;
    const punto = (q: Omit<Punto, "x" | "y">): Punto => ({ ...q, x: q.p.x, y: q.p.y });
    const pts: Punto[] = [
      ...v
        .hogares()
        .filter((q) => ok(q.especie))
        .map((q) => punto({ id: q.id, especie: q.especie, nombre: q.manada.familias > 1 ? `${q.nombre} (${q.manada.familias} familias)` : q.nombre, hogar: true, donde: "casa", p: E(q.x, q.z, 2) })),
      ...v
        .animales()
        .filter((q) => ok(q.especie))
        .map((q) => punto({ id: q.id, especie: q.especie, nombre: `${q.nombreEspecie}: ${q.rol}`, hogar: false, donde: q.donde, p: E(q.x, q.z, 4) })),
    ]
      .filter((q) => q.p.depth > 0)
      .sort((a, b) => a.p.depth - b.p.depth);
    enCorro(pts);
    apartar(pts);
    this.puntos = pts;
    // Leader lines from where a point is drawn to where it really is.
    g.strokeStyle = "#ffffffaa";
    g.lineWidth = 1;
    for (const q of pts)
      if (Math.hypot(q.x - q.p.x, q.y - q.p.y) > 2) {
        g.beginPath();
        g.moveTo(q.p.x, q.p.y);
        g.lineTo(q.x, q.y);
        g.stroke();
        g.fillStyle = "#ffffff";
        g.fillRect(q.p.x - 1.5, q.p.y - 1.5, 3, 3);
      }
    // The names under the points, so no point hides under a name.
    this.nombres(g, w, view.zoom >= NOMBRES_ZOOM || !!this.filtro);
    for (const q of pts) {
      const on = q.id === this.elegido;
      g.fillStyle = COLOR[q.especie] ?? "#ccc";
      g.strokeStyle = on ? "#ff8a00" : "#02060a";
      g.lineWidth = on ? 3 : 1.2;
      g.setLineDash(q.donde === "nomada" ? [3, 2] : []);
      g.beginPath();
      if (q.hogar) g.rect(q.x - 6, q.y - 6, 12, 12);
      else g.arc(q.x, q.y, on ? 6 : 4.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.setLineDash([]);
    const e = E(v.ella().x, v.ella().z, 4);
    if (e.depth > 0) {
      g.beginPath();
      g.moveTo(e.x, e.y - 9);
      g.lineTo(e.x + 7, e.y + 6);
      g.lineTo(e.x - 7, e.y + 6);
      g.closePath();
      g.fillStyle = "#ff8a00";
      g.strokeStyle = "#02060a";
      g.lineWidth = 1.5;
      g.fill();
      g.stroke();
    }
    if (this.elegido) this.ponerGlobo();
  }

  /** Turns the globe (in about half a second) until the escenario's point (x, z) faces the eye. */
  private mirarA(x: number, z: number): void {
    this.mirarHacia([enEsfera(x, z, this.v().radio, 1)]);
  }

  /** Turns the globe until the middle of these directions (unit vectors) faces the eye. */
  private mirarHacia(us: readonly MapVec[]): void {
    const m = us.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }), { x: 0, y: 0, z: 0 });
    const l = Math.hypot(m.x, m.y, m.z) || 1;
    const u = { x: m.x / l, y: m.y / l, z: m.z / l };
    const view = this.win.view;
    const y0 = view.yaw;
    const e0 = view.elevation;
    let dy = Math.atan2(u.x, u.z) - y0;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const e1 = Math.max(-1.5, Math.asin(Math.max(-1, Math.min(1, u.y))));
    const t0 = performance.now();
    if (this.giro) cancelAnimationFrame(this.giro);
    const paso = () => {
      const t = Math.min(1, (performance.now() - t0) / 450);
      const k = t * t * (3 - 2 * t);
      view.yaw = y0 + dy * k;
      view.elevation = e0 + (e1 - e0) * k;
      this.win.draw();
      this.giro = t < 1 ? requestAnimationFrame(paso) : undefined;
    };
    this.giro = requestAnimationFrame(paso);
  }

  /** The names over the points, like the world map's: the chosen one first, then the homes, then (near) the animals. */
  private nombres(g: CanvasRenderingContext2D, w: number, animales: boolean): void {
    const tomado: Box[] = [];
    const rango = (q: Punto) => (q.id === this.elegido ? 3 : q.hogar ? 2 : 1);
    g.textBaseline = "bottom";
    g.textAlign = "center";
    for (const q of [...this.puntos].sort((a, b) => rango(b) - rango(a) || b.p.depth - a.p.depth)) {
      if (!q.hogar && !animales && q.id !== this.elegido) continue;
      const on = q.id === this.elegido;
      g.font = `${on || q.hogar ? "700 " : ""}${q.hogar ? 12 : 11}px system-ui, sans-serif`;
      const ancho = g.measureText(q.nombre).width;
      const x = Math.min(w - ancho / 2 - 4, Math.max(ancho / 2 + 4, q.x));
      const y = q.y - (q.hogar ? 9 : 7);
      const caja = { l: x - ancho / 2 - 2, r: x + ancho / 2 + 2, t: y - 14, b: y };
      if (!on && tomado.some((o) => choca(caja, o))) continue;
      tomado.push(caja);
      g.lineWidth = 3;
      g.strokeStyle = "#02060acc";
      g.strokeText(q.nombre, x, y);
      g.fillStyle = on ? "#ffd23f" : q.hogar ? "#ffffff" : "#d8f6ff";
      g.fillText(q.nombre, x, y);
    }
    g.textBaseline = "alphabetic";
  }

  private tocar(x: number, y: number): void {
    const q = nearestPick(
      this.puntos.map((p) => ({ id: p.id, x: p.x, y: p.y })),
      x,
      y,
      22,
    );
    this.elegir(q?.id);
  }

  private clic(t: HTMLElement): void {
    const b = t.closest<HTMLElement>("[data-filtro], [data-ir], [data-seguir], [data-info], [data-cerrar-info]");
    if (!b) return;
    const d = b.dataset;
    if (d.filtro !== undefined) {
      this.filtro = d.filtro || undefined;
      this.elegido = undefined;
      this.globo.hidden = true;
      const v = this.v();
      this.filtros(v);
      // Turn to the middle (on the globe) of every home and animal of that kind, so they all show together.
      const sitios = [...v.hogares(), ...v.animales()].filter((q) => q.especie === this.filtro);
      // Each spot once: a family at home weighs as much as its father far away.
      const unicos = [...new Map(sitios.map((q) => [`${Math.round(q.x / 10)},${Math.round(q.z / 10)}`, q])).values()];
      if (unicos.length) this.mirarHacia(unicos.map((q) => enEsfera(q.x, q.z, v.radio, 1)));
      else this.win.draw();
    } else if (d.ir) {
      this.v().ir(d.ir);
      this.close();
    } else if (d.seguir) {
      this.v().seguir(d.seguir);
      this.close();
    } else if (d.info) this.mostrarInfo(d.info);
    else if (d.cerrarInfo !== undefined) this.info.hidden = true;
  }

  private elegir(id: string | undefined): void {
    this.elegido = id;
    if (!id) this.globo.hidden = true;
    this.win.draw();
    if (!id) return;
    this.ponerGlobo(true);
    const v = this.v();
    const q = v.animales().find((a) => a.id === id) ?? v.hogares().find((a) => a.id === id);
    if (q) this.mirarA(q.x, q.z);
  }

  /** The tooltip over the chosen point: its name, where it is, «Ir», «Seguir» (an animal) and «Info». */
  private ponerGlobo(nuevo = false): void {
    const q = this.puntos.find((p) => p.id === this.elegido);
    if (!q) return void (this.globo.hidden = true);
    const w = this.win.canvas.clientWidth;
    this.globo.style.left = `${Math.min(w - 120, Math.max(120, q.x))}px`;
    this.globo.style.top = `${q.y}px`;
    this.globo.classList.toggle("abajo", q.y < 120);
    if (nuevo || this.globo.hidden)
      this.globo.innerHTML = `<b>${esc(q.nombre)}</b><small>${q.hogar ? "su hogar" : DONDE[q.donde]}</small><div><button data-ir="${q.id}">Ir</button>${q.hogar ? "" : `<button data-seguir="${q.id}">Seguir</button>`}<button data-info="${q.id}">Info</button></div>`;
    this.globo.hidden = false;
  }

  /** «Info»: what there is to read about it (its kind, its family, its home and why it chose it, the pack, its father). */
  private mostrarInfo(id: string): void {
    const v = this.v();
    const a = v.animales().find((q) => q.id === id);
    const h = v.hogares().find((q) => q.id === id || q.especie === a?.especie);
    if (!h) return;
    const familia = a ? v.animales().filter((q) => q.especie === a.especie && q.familia === a.familia && q.donde === a.donde) : [];
    const con = a && familia.length > 1 ? ` Con ${familia.filter((q) => q.id !== a.id).map((q) => esc(q.rol)).join(", ")}.` : "";
    // Its father, wherever he is (at home, near, or a nomad): «padre», or «padre (familia N)» in a pack.
    const suPadre = a && a.donde === "casa" && !/^padre/.test(a.rol) ? v.animales().find((q) => q.especie === a.especie && (q.rol === `padre (familia ${a.familia + 1})` || (q.rol.startsWith("padre") && !q.rol.includes("(familia") && (q.donde !== "casa" || q.familia === a.familia)))) : undefined;
    const padreTxt = suPadre ? ` El padre de su familia: ${esc(suPadre.rol)}, ${suPadre.donde === "casa" ? "en casa" : DONDE[suPadre.donde]}.` : "";
    this.info.innerHTML = `<button class="fw-x" data-cerrar-info aria-label="Cerrar la información">×</button>
      <h3>${esc(a ? `${a.nombreEspecie}: ${a.rol}` : `${h.nombreEspecie}: ${h.nombre}`)}</h3>
      ${a ? `<p><b>Dónde está:</b> ${DONDE[a.donde]}${a.donde === "casa" ? ` (familia ${a.familia + 1} de ${h.manada.familias})` : ""}.${con}${padreTxt}</p>` : ""}
      <p><b>Su hogar:</b> ${esc(h.nombre)}. ${esc(h.desc)}.</p>
      <p><b>Por qué aquí:</b> ${esc(h.seguridad)}.</p>
      <p><b>${h.manada.familias > 1 ? `En manada (${h.manada.familias} familias)` : "Sin manada"}:</b> ${esc(h.manada.porque)}.</p>
      <p><b>El padre:</b> ${esc(h.padre)}.</p>
      <p><b>Cabe:</b> hasta ${h.caben} en su hogar.</p>
      <p class="fw-fuente">${esc(h.fuente)}</p>`;
    this.info.hidden = false;
    this.info.scrollTop = 0;
  }
}

/** Pushes apart, on screen, the points that fall together (a mother and her cubs in the den), a few rounds. */
export function apartar(pts: { x: number; y: number; hogar: boolean }[]): void {
  for (let it = 0; it < 14; it++)
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i]!;
        const b = pts[j]!;
        const min = a.hogar || b.hogar ? APARTE.hogar : APARTE.animal;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let d = Math.hypot(dx, dy);
        if (d >= min) continue;
        if (d < 0.01) {
          // Exactly on top: a different direction for each pair.
          const ang = (i * 7 + j * 3) * 0.9;
          dx = Math.cos(ang);
          dy = Math.sin(ang);
          d = 1;
        }
        const m = (min - Math.min(d, min)) / 2;
        const ux = dx / d;
        const uy = dy / d;
        a.x -= ux * m;
        a.y -= uy * m;
        b.x += ux * m;
        b.y += uy * m;
      }
}

/**
 * Points on the very same spot (a family not yet out of its den: mother and cubs are all at home) are laid in a ring
 * round it, the home in the middle, so each one is a point of its own.
 */
export function enCorro(pts: { x: number; y: number; hogar: boolean }[]): void {
  const hechos = new Set<number>();
  for (let i = 0; i < pts.length; i++) {
    if (hechos.has(i)) continue;
    const a = pts[i]!;
    const grupo = pts.map((q, j) => ({ q, j })).filter(({ q, j }) => !hechos.has(j) && Math.hypot(q.x - a.x, q.y - a.y) < 3);
    for (const { j } of grupo) hechos.add(j);
    const anillo = grupo.filter(({ q }) => !q.hogar).map(({ q }) => q);
    if (grupo.length < 2 || !anillo.length) continue;
    const r = Math.max(16, anillo.length * 5);
    anillo.forEach((q, k) => {
      const ang = -Math.PI / 2 + (k / anillo.length) * Math.PI * 2;
      q.x = a.x + r * Math.cos(ang);
      q.y = a.y + r * Math.sin(ang);
    });
  }
}
