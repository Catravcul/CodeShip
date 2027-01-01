import type { VistaFauna } from "../escena-propia";
import { onCloseRequest, windowState } from "./hud-windows";
import { MapWindow } from "./map-window";
import { MapFocus, girarVista } from "./map-focus";
import { nearestPick, orbitProjector, vistaHacia, type MapLimits, type MapPoint, type MapVec } from "./map-window-model";
import "./fauna-window.css";

/**
 * LA VENTANA «FAUNA» (Berón 2026-12-17 15:44 y 16:32: «sería ideal que se pareciera más al mapa mundi, de modo que pueda
 * ver nombres sobre los punteros… se podría escalar y si lo haces en esfera… se puede girar… en la parte baja se retira
 * el listado actual y en su lugar se agregan los filtros por animal… en el tooltip… el botón de info»). La misma ventana
 * de mapa que el mapamundi y el Mapa (map-window.ts): un dedo gira, el pellizco o la rueda acercan. El escenario es su
 * esfera (la barrera) con el suelo dentro, muestreado una vez; encima, cada hogar (cuadrado, con su nombre) y cada animal
 * donde está ahora (círculo; el grupo del padre que va de un sitio a otro, con borde discontinuo; sus nombres al
 * acercarse o al filtrar) y ella (triángulo naranja). Abajo, los filtros por especie. Tocar un punto lo enfoca (desde el
 * 2026-12-26, map-focus.ts, la misma pieza que el mapamundi): zoom hasta él, sus datos alrededor e «Ir», «Seguir» y «Cancelar».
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
  anaconda: "#7d8a3a",
  boto: "#f0a0b4",
  "manati-amazonico": "#8d8f98",
  pirarucu: "#c0553f",
  "caiman-negro": "#20261f",
  charapa: "#9a8f5a",
  capibara: "#a8743c",
  jaguar: "#e6a92f",
  "uacari-blanco": "#f3e9dc",
  hoatzin: "#4a86c8",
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

/** A sentence with its full stop, once (some texts already end with one). */
const fin = (s: string) => (/[.!?…]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);
const LIMITES: MapLimits = { turnPerPx: 0.01, minElevation: -1.5, minZoom: 0.7, maxZoom: 14 };
/** How close the focus comes to an animal or a home. */
const ZOOM_FOCO = 3;

export class FaunaWindow {
  private readonly win: MapWindow;
  private readonly foco: MapFocus;
  private suelo: Celda[] | undefined;
  private parar: (() => void) | undefined;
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
      limits: LIMITES,
      closeLabel: "Cerrar la fauna",
      side: `<div class="fw-filtros" role="toolbar" aria-label="Filtrar por animal"></div>`,
      draw: (g, w, h) => this.dibujar(g, w, h),
      tap: (x, y) => this.tocar(x, y),
      click: (t) => this.clic(t),
      onClose: () => this.close(),
    });
    // Berón 2026-12-26: the same focus as the world map's (map-focus.ts): round the point its dialogs, in the middle
    // «Ir», «Seguir» (an animal) and «Cancelar».
    this.foco = new MapFocus(this.win, {
      limits: LIMITES,
      accion: (id, accion) => {
        if (accion === "ir") this.v().ir(id);
        else if (accion === "seguir") this.v().seguir(id);
        else return;
        this.close();
      },
      cerrado: () => this.win.draw(),
    });
    onCloseRequest("fauna", () => this.close());
  }

  get visible(): boolean {
    return this.win.visible;
  }

  /** The focused point's id (an animal or a home), if any. */
  get enfocado(): string | undefined {
    return this.foco.activo;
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
    this.foco.cerrar(false);
    this.win.show(false);
    window.clearInterval(this.timer);
    this.parar?.();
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

  /** Where an animal or a home is now, on the escenario's ground. */
  private sitio(id: string): { x: number; z: number } | undefined {
    const v = this.v();
    return v.animales().find((a) => a.id === id) ?? v.hogares().find((a) => a.id === id);
  }

  private dibujar(g: CanvasRenderingContext2D, w: number, h: number): void {
    const v = this.v();
    const R = v.radio;
    const view = this.win.view;
    // A focused animal keeps moving: the globe turns with it so it stays in the middle.
    const foco = this.foco.activo;
    const sitio = foco ? this.sitio(foco) : undefined;
    if (sitio) this.foco.seguir(enEsfera(sitio.x, sitio.z, R, 1));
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
      // While one is focused (map-focus.ts), only it.
      .filter((q) => q.p.depth > 0 && (!foco || q.id === foco))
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
    if (!foco) this.nombres(g, w, view.zoom >= NOMBRES_ZOOM || !!this.filtro);
    for (const q of pts) {
      const on = q.id === this.foco.activo;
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
  }

  /** Turns the globe until the middle of these directions (unit vectors) faces the eye. */
  private mirarHacia(us: readonly MapVec[]): void {
    const m = us.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }), { x: 0, y: 0, z: 0 });
    this.parar?.();
    this.parar = girarVista(this.win, vistaHacia(m, LIMITES), 450);
  }

  private tocar(x: number, y: number): void {
    const q = nearestPick(
      this.puntos.map((p) => ({ id: p.id, x: p.x, y: p.y })),
      x,
      y,
      22,
    );
    if (q) this.enfocar(q.id);
  }

  private clic(t: HTMLElement): void {
    const b = t.closest<HTMLElement>("[data-filtro]");
    if (!b) return;
    this.foco.cerrar(false);
    this.filtro = b.dataset.filtro || undefined;
    const v = this.v();
    this.filtros(v);
    // Turn to the middle (on the globe) of every home and animal of that kind, so they all show together.
    const sitios = [...v.hogares(), ...v.animales()].filter((q) => q.especie === this.filtro);
    // Each spot once: a family at home weighs as much as its father far away.
    const unicos = [...new Map(sitios.map((q) => [`${Math.round(q.x / 10)},${Math.round(q.z / 10)}`, q])).values()];
    if (unicos.length) this.mirarHacia(unicos.map((q) => enEsfera(q.x, q.z, v.radio, 1)));
    else this.win.draw();
  }

  /**
   * Focuses an animal or a home (map-focus.ts, Berón 2026-12-26): the globe turns and comes close to it, the other
   * points hide, and round it what there is to read (who and where, its home, why there, its pack and its father); in the
   * middle «Ir», «Seguir» (an animal) and «Cancelar». Until 2026-12-26 this was a tooltip with «Ir», «Seguir» and «Info».
   */
  enfocar(id: string): void {
    const v = this.v();
    const a = v.animales().find((q) => q.id === id);
    const h = v.hogares().find((q) => q.id === id || q.especie === a?.especie);
    const donde = a ?? v.hogares().find((q) => q.id === id);
    if (!h || !donde) return;
    this.parar?.();
    const familia = a ? v.animales().filter((q) => q.especie === a.especie && q.familia === a.familia && q.donde === a.donde) : [];
    const con = a && familia.length > 1 ? `Con ${familia.filter((q) => q.id !== a.id).map((q) => q.rol).join(", ")}.` : "";
    // Its father, wherever he is (at home, near, or a nomad): «padre», or «padre (familia N)» in a pack.
    const suPadre = a && a.donde === "casa" && !/^padre/.test(a.rol) ? v.animales().find((q) => q.especie === a.especie && (q.rol === `padre (familia ${a.familia + 1})` || (q.rol.startsWith("padre") && !q.rol.includes("(familia") && (q.donde !== "casa" || q.familia === a.familia)))) : undefined;
    const padreTxt = suPadre ? `El padre de su familia: ${suPadre.rol}, ${suPadre.donde === "casa" ? "en casa" : DONDE[suPadre.donde]}.` : "";
    const quien = a
      ? { titulo: "Dónde está", lineas: [`${DONDE[a.donde]}${a.donde === "casa" ? ` (familia ${a.familia + 1} de ${h.manada.familias})` : ""}.`, con, padreTxt].filter(Boolean) }
      : { titulo: "Su hogar", lineas: [fin(h.desc), `Cabe: hasta ${h.caben}.`] };
    this.foco.abrir({
      id,
      titulo: a ? `${a.nombreEspecie}: ${a.rol}` : `${h.nombreEspecie}: ${h.nombre}`,
      dir: enEsfera(donde.x, donde.z, v.radio, 1),
      zoom: Math.max(this.win.view.zoom, ZOOM_FOCO),
      dialogos: [
        quien,
        a ? { titulo: "Su hogar", lineas: [`${h.nombre}. ${fin(h.desc)}`, `Cabe: hasta ${h.caben}.`] } : { titulo: "Por qué aquí", lineas: [fin(h.seguridad)] },
        a ? { titulo: "Por qué aquí", lineas: [fin(h.seguridad)] } : { titulo: h.manada.familias > 1 ? `En manada (${h.manada.familias} familias)` : "Sin manada", lineas: [fin(h.manada.porque)] },
        a
          ? { titulo: h.manada.familias > 1 ? `En manada (${h.manada.familias} familias)` : "Sin manada", lineas: [fin(h.manada.porque), `El padre: ${fin(h.padre)}`], pie: h.fuente }
          : { titulo: "El padre", lineas: [fin(h.padre)], pie: h.fuente },
      ],
      acciones: [
        { id: "ir", texto: "Ir", etiqueta: `Ir a ${a ? `${a.nombreEspecie}: ${a.rol}` : h.nombre}`, tipo: "ir" },
        ...(a ? [{ id: "seguir", texto: "Seguir", etiqueta: `Seguir a ${a.nombreEspecie}: ${a.rol}`, tipo: "seguir" as const }] : []),
        { id: "cancelar", texto: "Cancelar", etiqueta: "Cancelar y volver al mapa", tipo: "cancelar" },
      ],
    });
  }

  private nombres(g: CanvasRenderingContext2D, w: number, animales: boolean): void {
    const tomado: Box[] = [];
    const rango = (q: Punto) => (q.id === this.foco.activo ? 3 : q.hogar ? 2 : 1);
    g.textBaseline = "bottom";
    g.textAlign = "center";
    for (const q of [...this.puntos].sort((a, b) => rango(b) - rango(a) || b.p.depth - a.p.depth)) {
      if (!q.hogar && !animales && q.id !== this.foco.activo) continue;
      const on = q.id === this.foco.activo;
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
