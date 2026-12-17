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
const N = 256;
const NOMBRES_ZOOM = 2.6;
type Box = { l: number; r: number; t: number; b: number };
const choca = (a: Box, o: Box) => a.l < o.r && o.l < a.r && a.t < o.b && o.t < a.b;

interface Punto {
  readonly id: string;
  readonly especie: string;
  readonly nombre: string;
  readonly hogar: boolean;
  readonly donde: "casa" | "cerca" | "nomada";
  readonly p: MapPoint;
}

export class FaunaWindow {
  private readonly win: MapWindow;
  private readonly globo: HTMLDivElement;
  private readonly info: HTMLDivElement;
  private suelo: HTMLCanvasElement | undefined;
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
      view: { yaw: 0, elevation: 1.05, zoom: 1 },
      limits: { turnPerPx: 0.01, minElevation: 0.15, minZoom: 0.7, maxZoom: 14 },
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
    this.elegido = undefined;
    this.globo.hidden = true;
    this.info.hidden = true;
    windowState("fauna", false);
  }

  /** The ground inside the sphere, once: its colours from the escenario; outside the circle, see-through. */
  private pintarSuelo(v: VistaFauna): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = c.height = N;
    const g = c.getContext("2d")!;
    const R = v.radio;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x = -R + ((i + 0.5) / N) * 2 * R;
        const z = -R + ((j + 0.5) / N) * 2 * R;
        if (Math.hypot(x, z) > R) continue;
        g.fillStyle = v.fondo(x, z);
        g.fillRect(i, j, 1, 1);
      }
    return c;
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
    // The ground's disc fills the canvas (tilted, it is an ellipse as tall as sin(elevation) of its width).
    const s = (Math.min(0.47 * w, (0.46 * h) / Math.max(0.3, Math.sin(view.elevation))) / R) * view.zoom;
    // Zoomed in, the map turns round what is chosen (a point, or the home of the kind filtered): that is how to reach
    // a corner; zoomed out, round the middle.
    const foco = this.foco(v);
    const k0 = Math.min(1, Math.max(0, (view.zoom - 1) / 1.5));
    const P = orbitProjector(view, s, w / 2, h * 0.5, { x: foco.x * k0, y: 0, z: foco.z * k0 });
    const c = P({ x: 0, y: 0, z: 0 });
    // The sphere (its barrier): a glassy globe.
    const esfera = g.createRadialGradient(c.x - s * R * 0.35, c.y - s * R * 0.4, s * R * 0.1, c.x, c.y, s * R);
    esfera.addColorStop(0, "#bfe6ff22");
    esfera.addColorStop(1, "#0a273866");
    g.beginPath();
    g.arc(c.x, c.y, s * R, 0, Math.PI * 2);
    g.fillStyle = esfera;
    g.fill();
    // The ground: the sampled image laid on the plane y = 0 (the projection is linear: one transform does it).
    if (this.suelo) {
      const o = P({ x: -R, y: 0, z: -R });
      const ex = P({ x: -R + 1, y: 0, z: -R });
      const ez = P({ x: -R, y: 0, z: -R + 1 });
      const k = (2 * R) / N;
      g.save();
      g.transform((ex.x - o.x) * k, (ex.y - o.y) * k, (ez.x - o.x) * k, (ez.y - o.y) * k, o.x, o.y);
      g.drawImage(this.suelo, 0, 0);
      g.restore();
    }
    // Its rim on the ground and its meridians over it, faint (the dome over the escenario), and the sphere's outline.
    const linea = (f: (t: number) => MapVec) => {
      g.beginPath();
      for (let i = 0; i <= 64; i++) {
        const p = P(f(i / 64));
        if (i) g.lineTo(p.x, p.y);
        else g.moveTo(p.x, p.y);
      }
      g.stroke();
    };
    g.lineWidth = 1;
    g.strokeStyle = "#7fdcff66";
    linea((t) => ({ x: R * Math.cos(t * Math.PI * 2), y: 0, z: R * Math.sin(t * Math.PI * 2) }));
    g.strokeStyle = "#7fdcff22";
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI;
      linea((t) => ({ x: R * Math.cos(t * Math.PI) * Math.cos(a), y: R * Math.sin(t * Math.PI), z: R * Math.cos(t * Math.PI) * Math.sin(a) }));
    }
    g.beginPath();
    g.arc(c.x, c.y, s * R, 0, Math.PI * 2);
    g.strokeStyle = "#7fdcff88";
    g.stroke();
    // The points: homes and animals of the chosen kind (or all), far ones first.
    const ok = (e: string) => !this.filtro || this.filtro === e;
    const pts: Punto[] = [
      ...v
        .hogares()
        .filter((q) => ok(q.especie))
        .map((q) => ({ id: q.id, especie: q.especie, nombre: q.manada.familias > 1 ? `${q.nombre} (${q.manada.familias} familias)` : q.nombre, hogar: true, donde: "casa" as const, p: P({ x: q.x, y: 1, z: q.z }) })),
      ...v
        .animales()
        .filter((q) => ok(q.especie))
        .map((q) => ({ id: q.id, especie: q.especie, nombre: `${q.nombreEspecie}: ${q.rol}`, hogar: false, donde: q.donde, p: P({ x: q.x, y: 2, z: q.z }) })),
    ].sort((a, b) => a.p.depth - b.p.depth);
    this.puntos = pts;
    for (const q of pts) {
      const on = q.id === this.elegido;
      g.fillStyle = COLOR[q.especie] ?? "#ccc";
      g.strokeStyle = on ? "#ff8a00" : "#02060a";
      g.lineWidth = on ? 3 : 1.2;
      g.setLineDash(q.donde === "nomada" ? [3, 2] : []);
      g.beginPath();
      if (q.hogar) g.rect(q.p.x - 6, q.p.y - 6, 12, 12);
      else g.arc(q.p.x, q.p.y, on ? 6 : 4.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.setLineDash([]);
    const e = P({ x: v.ella().x, y: 2, z: v.ella().z });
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
    this.nombres(g, w, view.zoom >= NOMBRES_ZOOM || !!this.filtro);
    if (this.elegido) this.ponerGlobo();
  }

  /** What the map turns round when zoomed in: the chosen point, else the filtered kind's home, else the middle. */
  private foco(v: VistaFauna): { x: number; z: number } {
    const id = this.elegido;
    const a = id ? v.animales().find((q) => q.id === id) : undefined;
    const h = v.hogares().find((q) => q.id === id || (!a && !id && q.especie === this.filtro));
    return a ?? h ?? { x: 0, z: 0 };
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
      const x = Math.min(w - ancho / 2 - 4, Math.max(ancho / 2 + 4, q.p.x));
      const y = q.p.y - (q.hogar ? 9 : 7);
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
      this.puntos.map((p) => ({ id: p.id, x: p.p.x, y: p.p.y })),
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
      this.filtros(this.v());
      this.win.draw();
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
    if (id) this.ponerGlobo(true);
  }

  /** The tooltip over the chosen point: its name, where it is, «Ir», «Seguir» (an animal) and «Info». */
  private ponerGlobo(nuevo = false): void {
    const q = this.puntos.find((p) => p.id === this.elegido);
    if (!q) return void (this.globo.hidden = true);
    const w = this.win.canvas.clientWidth;
    this.globo.style.left = `${Math.min(w - 120, Math.max(120, q.p.x))}px`;
    this.globo.style.top = `${q.p.y}px`;
    this.globo.classList.toggle("abajo", q.p.y < 120);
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
    this.info.innerHTML = `<button class="fw-x" data-cerrar-info aria-label="Cerrar la información">×</button>
      <h3>${esc(a ? `${a.nombreEspecie}: ${a.rol}` : `${h.nombreEspecie}: ${h.nombre}`)}</h3>
      ${a ? `<p><b>Dónde está:</b> ${DONDE[a.donde]}${a.donde === "casa" ? ` (familia ${a.familia + 1} de ${h.manada.familias})` : ""}.${con}</p>` : ""}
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
