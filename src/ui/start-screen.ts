import { firstPick, levelChoices, type Level, type LevelChoice } from "@modules/levels/domain/level";
import { FIRST_LEVEL } from "@modules/levels/data/levels";
import { ESCENARIOS_ABIERTOS, escenario, type Escenario } from "@modules/levels/data/escenarios";
import { ELEMENTOS, elementoDe, type Elemento } from "@modules/levels/data/elementos";
import TIERRA from "@modules/levels/data/tierra.json";
import type { SaveSlot } from "@modules/saves/domain/save-slot";
import type { SlotNotice } from "@modules/saves/application/save-book";
import { juegasComoClic, juegasComoHtml } from "./juegas-como";
import { MapWindow } from "./map-window";
import { girarVista } from "./map-focus";
import { GloboTierra } from "./globo-tierra";
import { accionesHtml, fichaHtml, marcaDe, type AccionFicha } from "./ficha-santuario";
import { MapSelection, nearestPick, orbitProjector, vistaHacia, type MapLimits, type MapPoint, type MapVec, type MapView } from "./map-window-model";
import { MARCA, cabeceraHtml, conectarMarco, type PaginaMenu } from "./marco";
import { GLIFO, GLIFO_ELEMENTO } from "./iconos-menu";
import { startFullscreen } from "./pantalla-completa";
import { imagenMenu } from "./imagenes-menu";
import "./start-screen.css";

interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** The device's saved games, as the start screens see them (adapters/storage/saved-games.ts). */
export interface StartSaves {
  list(): { slots: SaveSlot[]; problems: SlotNotice[] };
  /** Why a kept game cannot be resumed now, or undefined. */
  why(s: SaveSlot): string | undefined;
  remove(id: string): void;
  /** The slot a new game would save into, or none when all are taken. */
  freeSlot(): string | undefined;
  /** The levels opened by kept games (sanctuary 4 by a game of 3 that surpassed its giant insects; T21). */
  opened?(): number[];
}

/**
 * What starts: a kept game, or a new one (`fresh`: chosen as «Jugar sin partida guardada»); `escenario`, the one chosen
 * on the world map (Berón 2026-12-16 21:07: «solo la opción de ir a cualquier escenario»), else where the level starts.
 */
export type StartChoice = ({ readonly kind: "continuar"; readonly slot: SaveSlot } | { readonly kind: "nueva"; readonly fresh: boolean }) & { readonly escenario?: Escenario };

const overlaps = (a: Box, o: Box) => a.l < o.r && o.l < a.r && a.t < o.b && o.t < a.b;

/** The Earth's land (Natural Earth 1:110m via world-atlas, public domain; rounded to 1°): rings of lon, lat, lon, lat… */
const LAND = TIERRA as readonly (readonly number[])[];
/** The globe's radius in map units; the Sun (geo.r 1,9) and the orbit (1,45) set the zoom. */
const VIEW_R = 2;
const RAD = Math.PI / 180;
/** The radius of a point's emblem, in px. */
const RADIO = 19;
/** An escenario's name on the globe: without its brackets («El glaciar», «La órbita»). */
const corto = (nombre: string) => nombre.replace(/\s*\(.*\)$/, "");
/** A point at latitude, longitude (degrees) and `r` Earth radii, in the map's axes (y up). */
const geoXyz = (lat: number, lon: number, r: number) => ({ x: r * Math.cos(lat * RAD) * Math.cos(lon * RAD), y: r * Math.sin(lat * RAD), z: -r * Math.cos(lat * RAD) * Math.sin(lon * RAD) });
const LIMITS: MapLimits = { turnPerPx: 0.01, minElevation: -1.45, minZoom: 0.6, maxZoom: 4 };
/** How much closer the map comes to a chosen point (Berón 2026-12-26: «zoom automático al punto»). */
const ZOOM_FOCO = 1.1;

/** A point of the map: an escenario (as its level allows) or a level with none yet (4, 5), locked. */
interface Punto {
  readonly id: string;
  readonly selectable: boolean;
  readonly locked?: string;
  readonly elemento: Elemento["id"];
}

/**
 * LA PÁGINA DE SANTUARIOS («Simulación» en la portada, ui/portada.ts). Berón, 2026-11-18 (docs/design/santuario3-iniciacion.md
 * §5): la ventana de mapa antes del juego; desde 2026-12-16 su mapa es el MUNDO con un punto por ESCENARIO
 * (levels/data/escenarios.ts): la Tierra girando, cada uno donde está (en ella, bajo ella, sobre ella, y el Sol más allá).
 *
 * Berón 2026-12-26: «deja solo un carrousel horizontal con cada elemento y en el mapa mundi solo se mostrarían los que
 * pertenecen a ese elemento», y su lámina (docs/design/referencias/menus/mapa-del-mundo.jpg; docs/design/portada.md): la
 * Tierra con la imagen real (globo-tierra.ts) sobre el reino flotante, cada escenario con su emblema y su nombre, y abajo
 * los elementos (levels/data/elementos.ts). Tocar un escenario gira el mapa hasta él, lo acerca un poco y abre su ficha
 * (ficha-santuario.ts): a la derecha, unida a él con un hilo dorado; en el móvil, bajo el mapa. «Entrar» empieza (o
 * sigue la partida guardada de ese santuario) y «Cancelar» vuelve a la vista de antes. Los santuarios sin escenario aún
 * (4, 5) tienen también su ficha, con «Entrar» apagado y su candado.
 */
export class StartScreen {
  private readonly win: MapWindow;
  private readonly carrusel: HTMLElement;
  private readonly ficha: HTMLElement;
  /** Only while the page is open: its WebGL context would share the phone's memory with the game's. */
  private globo: GloboTierra | undefined;
  /** The point whose card is open, and the view to go back to. */
  private enfocado: string | undefined;
  private antes: MapView | undefined;
  /** Where the map is turning to by itself: a card opened meanwhile goes back there, not to halfway. */
  private yendo: MapView | undefined;
  private readonly tamano: ResizeObserver;
  private choices: readonly LevelChoice[] = [];
  private puntos: readonly Punto[] = [];
  private readonly sel: MapSelection;
  private screen: { id: string; x: number; y: number }[] = [];
  /** The kept game «Ir» resumes on its sanctuary: the newest one that can be resumed. */
  private latest: SaveSlot | undefined;
  private elemento: Elemento["id"];
  private parar: (() => void) | undefined;
  private readonly cerrarAjustes: () => void;

  constructor(
    root: HTMLElement,
    private readonly levels: readonly Level[],
    private readonly saves: Pick<StartSaves, "list" | "why" | "opened">,
    private readonly play: (level: Level, choice: StartChoice) => void,
    /** To the other pages of the menus (ui/marco.ts). */
    private readonly aPagina: (p: Exclude<PaginaMenu, "catalogos">) => void,
  ) {
    this.sel = new MapSelection(() => this.puntos.filter((p) => p.elemento === this.elemento));
    this.win = new MapWindow(root, {
      className: "start-screen",
      label: `${MARCA} · los santuarios en el mapa del mundo`,
      canvasLabel: "El mapa del mundo: los escenarios del elemento elegido, encima, debajo o sobre la Tierra",
      hint: "Arrastra para girar · toca un santuario",
      // Facing the Atlantic: the 1 (Greenland), the 2 (the South Sandwich) and the 3 (Galápagos) in view.
      view: { yaw: 0.75, elevation: 0.25, zoom: 1 },
      limits: LIMITS,
      side: `<b class="ss-rotulo">Elementos:</b><button class="ss-paso" data-paso="-1" aria-label="Elemento anterior">${GLIFO.anterior}</button><div class="ss-elementos" role="toolbar" aria-label="Elementos de los santuarios"></div><button class="ss-paso" data-paso="1" aria-label="Elemento siguiente">${GLIFO.siguiente}</button>`,
      draw: (g, w, h) => this.draw(g, w, h),
      tap: (x, y) => {
        const hit = nearestPick(this.screen, x, y, 32);
        if (!hit) return;
        this.enfocar(hit.id);
      },
      click: (t) => this.onClick(t),
    });
    // The menus' frame (marco.ts), with the settings under its gear, instead of the map window's own head.
    this.win.el.querySelector(".nav-head")!.remove();
    this.win.el.insertAdjacentHTML("afterbegin", cabeceraHtml("simulacion", "Santuarios"));
    this.win.el.querySelector(".nav-canvas")!.insertAdjacentHTML("beforeend", `<div class="ss-titulo"><h1>Mapa del mundo</h1></div>`);
    this.cerrarAjustes = conectarMarco(this.win.el, aPagina);
    this.carrusel = this.win.el.querySelector(".ss-elementos")!;
    this.ficha = document.createElement("section");
    this.ficha.className = "ss-ficha";
    this.ficha.hidden = true;
    this.win.el.querySelector(".nav-body")!.append(this.ficha);
    this.win.el.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !this.enfocado) return;
      e.stopPropagation();
      this.cerrarFicha();
    });
    const { canvas } = this.win;
    // The click that follows a tap would fall on what the opening card has put under the finger (a button of it).
    canvas.addEventListener("touchend", (e) => e.preventDefault(), { passive: false });
    // A finger or the wheel takes the map from its own turning.
    const suelta = () => {
      this.parar?.();
      this.yendo = undefined;
    };
    canvas.addEventListener("pointermove", (e) => e.buttons && suelta());
    canvas.addEventListener("wheel", suelta, { passive: true });
    // The card under the map takes its height (also when «Más datos» unfolds).
    this.tamano = new ResizeObserver(() => this.win.visible && this.win.draw());
    this.tamano.observe(canvas);
    startFullscreen();
    this.renderPuntos();
    // D168 (T126): a new game starts in the 8, the Sun (with a kept game, its level): its element comes first.
    const first = firstPick(this.levels, this.choices, FIRST_LEVEL);
    const e0 = ESCENARIOS_ABIERTOS.find((e) => e.nivel === first)?.id ?? first;
    this.elemento = elementoDe(this.levelOf(e0)?.id ?? "terrestre")?.id ?? "tierra";
    this.sel.pick(e0);
    this.renderCarrusel();
    Object.assign(this.win.view, this.vistaElemento());
    window.addEventListener("resize", this.onResize);
  }

  /** The level of a point: an escenario's, or the level itself (4, 5). */
  private levelOf(id: string | undefined): Level | undefined {
    const e = escenario(id);
    return this.levels.find((l) => l.id === (e ? e.nivel : id));
  }

  /** The map's points: each escenario, as its level allows, and the levels with no escenario yet (4, 5), locked. */
  private renderPuntos(): void {
    this.latest = this.saves.list().slots.find((s) => !this.saves.why(s));
    this.choices = levelChoices(this.levels, this.latest, this.saves.opened?.() ?? []);
    const puntos: Punto[] = [];
    for (const l of this.levels) {
      const c = this.choices.find((x) => x.id === l.id)!;
      const elemento = elementoDe(l.id)?.id ?? "tierra";
      const lock = c.locked ? { locked: c.locked } : {};
      const es = ESCENARIOS_ABIERTOS.filter((e) => e.nivel === l.id);
      if (es.length) for (const e of es) puntos.push({ id: e.id, selectable: c.selectable, elemento, ...lock });
      else puntos.push({ id: l.id, selectable: c.selectable, elemento, ...lock });
    }
    this.puntos = puntos;
  }

  /** The elements' carousel: one chip each, with its glyph and its name (on the phone, only the chosen one's). */
  private renderCarrusel(): void {
    this.carrusel.innerHTML = ELEMENTOS.map((e) => {
      const n = this.puntos.filter((p) => p.elemento === e.id && escenario(p.id)).length;
      const on = e.id === this.elemento;
      const cuantos = n ? `${n} ${n === 1 ? "escenario" : "escenarios"}` : "Próximamente";
      return `<button class="ss-elemento${on ? " on" : ""}" data-elemento="${e.id}" aria-pressed="${on}" aria-label="${esc(`${e.nombre}: ${cuantos}`)}"><i aria-hidden="true">${GLIFO_ELEMENTO[e.id]}</i><b>${esc(e.nombre)}</b></button>`;
    }).join("");
    this.carrusel.querySelector<HTMLElement>(".ss-elemento.on")?.scrollIntoView({ block: "nearest", inline: "center" });
  }

  /** Where a point is, in the map's axes. */
  private dirDe(id: string): MapVec {
    const e = escenario(id);
    const geo = e?.geo ?? this.levelOf(id)!.geo;
    return geoXyz(geo.lat, geo.lon, geo.r);
  }

  /** The view that shows the element's points together: turned to their middle, the whole globe in sight. */
  private vistaElemento(): { yaw: number; elevation: number; zoom: number } {
    const ps = this.puntos.filter((p) => p.elemento === this.elemento);
    const m = ps.map((p) => this.dirDe(p.id)).map((v) => {
      const l = Math.hypot(v.x, v.y, v.z) || 1;
      return { x: v.x / l, y: v.y / l, z: v.z / l };
    }).reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }), { x: 0, y: 0, z: 0 });
    // The core (at the Earth's centre) has no direction of its own: the globe's usual face.
    const v = Math.hypot(m.x, m.y, m.z) > 0.3 ? vistaHacia(m, LIMITS) : { yaw: 0.75, elevation: 0.25 };
    // As close as its farthest point allows: the orbit and the Sun are out of the globe.
    // Seen a little from above, so a point on the equator does not sit on the rim of the orbit.
    return { yaw: v.yaw, elevation: Math.max(LIMITS.minElevation, Math.min(1.2, v.elevation)), zoom: 1.96 / Math.max(1, ...ps.map((p) => 0.92 * (escenario(p.id)?.geo ?? this.levelOf(p.id)!.geo).r)) };
  }

  /** The map on an element, as picked on the main cover. */
  verElemento(id: Elemento["id"]): void {
    if (id !== this.elemento) this.elegirElemento(id);
  }

  private elegirElemento(id: string): void {
    if (!ELEMENTOS.some((e) => e.id === id)) return;
    this.cerrarFicha(false);
    this.elemento = id as Elemento["id"];
    this.sel.keep();
    this.renderCarrusel();
    this.parar?.();
    this.irA(this.vistaElemento(), 500);
  }

  /** What each escenario has of the law and what it lacks (pendientes LS6), once asked for: its data is the whole fauna's. */
  private ley: ReadonlyMap<string, readonly string[]> | undefined;
  private pideLey(): void {
    if (this.ley) return;
    void Promise.all([import("@modules/levels/data/ley-santuarios"), import("@modules/levels/domain/ley-santuarios")]).then(
      ([d, { resumenLey }]) => {
        this.ley = new Map(d.LEY_ESCENARIOS.map((x) => [x.escenario, resumenLey(x)]));
        // A point already open gets its lines where it is: its buttons are not touched (one may be under a finger).
        if (this.enfocado) this.pintarLey(this.enfocado);
      },
      () => undefined,
    );
  }

  private pintarLey(id: string): void {
    this.ficha.querySelector(".ss-ley")?.replaceChildren(...(this.ley?.get(id) ?? []).map((t) => Object.assign(document.createElement("p"), { textContent: t })));
  }

  /** Opens a point's card (ficha-santuario.ts): the map turns to it and comes a little closer; its element's others stay. */
  enfocar(id: string): void {
    const q = this.puntos.find((p) => p.id === id && p.elemento === this.elemento);
    const l = this.levelOf(id);
    if (!q || !l) return;
    this.sel.pick(id);
    const e = escenario(id);
    const c = this.choices.find((x) => x.id === l.id)!;
    const sigue = c.action === "Continuar" && this.latest?.level === l.number;
    // With a kept game of its sanctuary «Entrar» continues it, and «Nueva» starts a new one there without touching the
    // kept ones (until 2026-12-26, «Jugar sin partida guardada» in the saved games' panel).
    const acciones: AccionFicha[] = [
      { id: "ir", texto: sigue ? "Continuar" : "Entrar", etiqueta: `Entrar: ${e?.nombre ?? l.name}${sigue ? ` (sigue la partida ${this.latest!.id})` : ""}`, apagada: !!q.locked },
      ...(sigue && !q.locked ? [{ id: "nueva" as const, texto: "Nueva", etiqueta: `Partida nueva en ${e?.nombre ?? l.name}` }] : []),
      { id: "cancelar", texto: "Cancelar", etiqueta: "Cancelar y volver al mapa" },
    ];
    this.antes ??= { ...(this.yendo ?? this.win.view) };
    this.enfocado = id;
    this.ficha.setAttribute("aria-label", e ? corto(e.nombre) : l.name);
    this.ficha.innerHTML =
      fichaHtml({ id, level: l, escenario: e, nombre: e ? corto(e.nombre) : l.name, candado: q.locked, nota: sigue && !q.locked ? `Sigue tu partida ${this.latest!.id} (día ${this.latest!.boardDay})` : undefined }) + `<div class="ss-pie">${q.locked ? "" : `<div class="ss-prota">${juegasComoHtml()}</div>`}${accionesHtml(acciones)}</div>`;
    this.pintarLey(id);
    this.ficha.hidden = false;
    this.ficha.scrollTop = 0;
    this.win.el.classList.add("ss-con-ficha");
    this.parar?.();
    this.yendo = undefined;
    this.parar = girarVista(this.win, { ...vistaHacia(this.dirDe(id), LIMITS), zoom: Math.min(LIMITS.maxZoom, this.antes.zoom * ZOOM_FOCO) }, 550);
    this.ficha.querySelector<HTMLElement>(".ss-acciones button:not([disabled])")?.focus({ preventScroll: true });
  }

  private irA(vista: MapView, ms: number): void {
    this.yendo = vista;
    this.parar = girarVista(this.win, vista, ms, () => (this.yendo = undefined));
  }

  /** Closes the card, back to the view before it (turning, unless `animar` is false). */
  private cerrarFicha(animar = true): void {
    if (!this.enfocado) return;
    this.enfocado = undefined;
    this.ficha.hidden = true;
    this.win.el.classList.remove("ss-con-ficha");
    this.parar?.();
    if (animar) this.irA(this.antes!, 450);
    else Object.assign(this.win.view, this.antes);
    this.antes = undefined;
  }

  /** «Entrar» on the open card: its escenario, continuing the newest kept game if it is of that sanctuary; «Nueva», a new one. */
  private ir(id: string, nueva = false): void {
    const r = this.sel.act(id);
    const level = r.ok ? this.levelOf(r.id) : undefined;
    if (!r.ok || !level) return;
    const e = escenario(r.id);
    const resume = !nueva && this.latest && this.latest.level === level.number ? this.latest : undefined;
    this.play(level, resume ? { kind: "continuar", slot: resume, ...(e ? { escenario: e } : {}) } : { kind: "nueva", fresh: nueva, ...(e ? { escenario: e } : {}) });
  }

  private readonly onResize = () => this.win.visible && this.win.draw();

  get visible(): boolean {
    return this.win.visible;
  }

  /** How the map is seen, what is picked and focused, and where each node is drawn (read by tools/experiencia/inicio.mjs). */
  get state(): { yaw: number; elevation: number; zoom: number; picked: string | undefined; foco: string | undefined; elemento: string; nodes: { id: string; x: number; y: number }[] } {
    const r = this.win.canvas.getBoundingClientRect();
    return { ...this.win.view, picked: this.sel.picked, foco: this.enfocado, elemento: this.elemento, nodes: this.screen.map((n) => ({ id: n.id, x: r.left + n.x, y: r.top + n.y })) };
  }

  /** The element whose points the map shows, and the focused point's (for tools/experiencia: the same as a tap). */
  probar = {
    elementoDe: (id: string) => this.puntos.find((q) => q.id === id)?.elemento,
    elemento: (id: string) => this.elegirElemento(id),
    enfocar: (id: string) => {
      const p = this.puntos.find((q) => q.id === id);
      if (p && p.elemento !== this.elemento) this.elegirElemento(p.elemento);
      this.enfocar(id);
    },
  };

  open(): void {
    this.renderPuntos();
    this.globo ??= new GloboTierra(imagenMenu("tierra-nasa"), () => this.win.visible && this.win.draw());
    this.renderCarrusel();
    this.win.show(true);
    this.pideLey();
    document.body.classList.add("in-start");
    this.carrusel.querySelector<HTMLElement>(".ss-elemento.on")?.scrollIntoView({ block: "nearest", inline: "center" });
    this.win.draw();
  }

  /** Hidden, back to the main cover (ui/portada.ts): it can be opened again. */
  hide(): void {
    this.cerrarAjustes();
    this.cerrarFicha(false);
    this.win.show(false);
    this.soltarGlobo();
    document.body.classList.remove("in-start");
  }

  private soltarGlobo(): void {
    this.globo?.cerrar();
    this.globo = undefined;
  }

  /** Gone for good: the game is starting. */
  close(): void {
    window.removeEventListener("resize", this.onResize);
    document.body.classList.remove("in-start");
    this.win.el.remove();
    this.tamano.disconnect();
    this.soltarGlobo();
  }

  private onClick(t: HTMLElement): void {
    const el = t.closest<HTMLElement>("[data-elemento]");
    if (el) return this.elegirElemento(el.dataset.elemento!);
    const paso = t.closest<HTMLElement>("[data-paso]");
    if (paso) {
      const i = ELEMENTOS.findIndex((e) => e.id === this.elemento);
      return this.elegirElemento(ELEMENTOS[(i + Number(paso.dataset.paso) + ELEMENTOS.length) % ELEMENTOS.length]!.id);
    }
    const prota = juegasComoClic(t);
    if (prota === "crear") return this.aPagina("personaje");
    if (prota) {
      this.ficha.querySelector(".ss-prota")!.innerHTML = juegasComoHtml();
      return this.ficha.querySelector<HTMLElement>('.ss-prota [aria-pressed="true"]')?.focus({ preventScroll: true });
    }
    const b = t.closest<HTMLButtonElement>("[data-mf]");
    if (!b || b.disabled || !this.enfocado) return;
    if (b.dataset.mf === "cancelar") this.cerrarFicha();
    else this.ir(this.enfocado, b.dataset.mf === "nueva");
  }

  private draw(g: CanvasRenderingContext2D, w: number, h: number): void {
    this.screen = [];
    const view = this.win.view;
    // On the phone the title is over the middle of the map: the globe goes under it.
    const top = w < 700 && !this.enfocado ? 50 : 0;
    const s = ((0.46 * Math.min(w, h - top)) / VIEW_R) * view.zoom;
    const P = orbitProjector(view, s, this.medio(w, s), top + (h - top) / 2);
    const R = s;
    const c = P({ x: 0, y: 0, z: 0 });
    const aire = g.createRadialGradient(c.x, c.y, R * 0.97, c.x, c.y, R * 1.1);
    aire.addColorStop(0, "#5cc4ffaa");
    aire.addColorStop(0.35, "#3a9bea44");
    aire.addColorStop(1, "#3a9bea00");
    g.fillStyle = aire;
    g.beginPath();
    g.arc(c.x, c.y, R * 1.1, 0, Math.PI * 2);
    g.fill();
    if (!this.globo?.pintar(g, c.x, c.y, R, view)) this.silueta(g, P, c, R);
    // The parallels and meridians, faint, and the rim.
    g.strokeStyle = "#7fdcff1c";
    g.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) this.geoLine(g, P, (t) => geoXyz(lat, t * 360 - 180, 1));
    for (let lon = -180; lon < 180; lon += 30) this.geoLine(g, P, (t) => geoXyz(t * 180 - 90, lon, 1));
    g.beginPath();
    g.arc(c.x, c.y, R, 0, Math.PI * 2);
    g.strokeStyle = "#a5dcff";
    g.lineWidth = 1.6;
    g.stroke();
    // The orbit of the 6 round the Earth, and the launch from the 3 up to it.
    const a3 = this.levels.find((l) => l.id === "aereo");
    const a6 = this.levels.find((l) => l.id === "espacio");
    if (a6) {
      g.strokeStyle = "#58d6ff55";
      g.setLineDash([3, 5]);
      this.geoLine(g, P, (t) => geoXyz(0, t * 360 - 180, a6.geo.r), true);
      if (a3) {
        g.strokeStyle = "#ffd27f99";
        const p = P(geoXyz(a3.geo.lat, a3.geo.lon, a3.geo.r));
        const q = P(geoXyz(a6.geo.lat, a6.geo.lon, a6.geo.r));
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(q.x, q.y);
        g.stroke();
      }
      g.setLineDash([]);
    }
    // The hint's corner is taken: no text over it.
    const hint = this.win.el.querySelector(".nav-hint")?.getBoundingClientRect();
    const box = this.win.canvas.getBoundingClientRect();
    const taken: Box[] = hint?.width ? [{ l: hint.left - box.left, r: hint.right - box.left, t: hint.top - box.top - 2, b: hint.bottom - box.top }] : [];
    // Each sanctuary, far ones first; one behind the Earth is dimmed (its number still says it).
    // Each escenario's point (and the levels with none yet: 4, 5), far ones first.
    // Only the chosen element's points (Berón 2026-12-26).
    const nodes = this.puntos
      .filter((q) => q.elemento === this.elemento)
      .map((q) => {
        const e = escenario(q.id);
        const l = this.levelOf(q.id)!;
        const geo = e?.geo ?? l.geo;
        const p = P(geoXyz(geo.lat, geo.lon, geo.r));
        const hidden = p.depth < 0 && Math.hypot(p.x - c.x, p.y - c.y) < R;
        return { id: q.id, l, nombre: e ? corto(e.nombre) : l.name.replace(/^Santuario /, ""), r: geo.r, c: this.choices.find((x) => x.id === l.id)!, p: { ...p, gy: p.y }, hidden };
      })
      .sort((a, b) => a.p.depth - b.p.depth);
    // The escenarios of one sanctuary sit close (the ship under the trench floor, the kingdom over the island): pushed
    // apart on the screen to be tapped, each with a thin line to where it really is.
    const real = new Map(nodes.map((n) => [n.id, { x: n.p.x, y: n.p.y }]));
    const visibles = nodes.filter((n) => !n.hidden);
    for (let it = 0; it < 12; it++)
      for (let i = 0; i < visibles.length; i++)
        for (let j = i + 1; j < visibles.length; j++) {
          const A = visibles[i]!.p;
          const B = visibles[j]!.p;
          const dx = B.x - A.x || 0.5 - (i % 2);
          const dy = B.y - A.y || 0.5;
          const d = Math.hypot(dx, dy);
          const min = 48;
          if (d >= min) continue;
          const k = (min - d) / 2 / d;
          visibles[i]!.p = { ...A, x: A.x - dx * k, y: A.y - dy * k };
          visibles[j]!.p = { ...B, x: B.x + dx * k, y: B.y + dy * k };
        }
    g.strokeStyle = "#e6f6ff66";
    g.lineWidth = 1;
    for (const n of visibles) {
      const q = real.get(n.id)!;
      if (Math.hypot(q.x - n.p.x, q.y - n.p.y) < 2) continue;
      g.beginPath();
      g.moveTo(q.x, q.y);
      g.lineTo(n.p.x, n.p.y);
      g.stroke();
      g.beginPath();
      g.arc(q.x, q.y, 2, 0, Math.PI * 2);
      g.fillStyle = "#e6f6ff99";
      g.fill();
    }
    this.hilo(g, nodes.find((n) => n.id === this.enfocado)?.p, box);
    for (const n of nodes) {
      g.globalAlpha = n.hidden ? 0.45 : 1;
      if (n.id === "fotosfera") this.drawSun(g, n.p);
      this.drawNode(g, n.id, n.l, n.c.locked, n.c.selectable, n.p, n.id === this.sel.picked);
      g.globalAlpha = 1;
    }
    this.drawLabels(g, nodes.filter((n) => !n.hidden), taken);
  }


  /** The middle of the map: of what the card leaves free, when it would cover the globe. */
  private medio(w: number, R: number): number {
    const libre = this.enfocado ? this.ficha.getBoundingClientRect().left - this.win.canvas.getBoundingClientRect().left : 0;
    return libre > 100 ? Math.min(w / 2, Math.max(libre / 2, libre - R - 8)) : w / 2;
  }

  /** The Earth as flat shapes, until its picture is here (or for good, without WebGL). */
  private silueta(g: CanvasRenderingContext2D, P: (p: MapVec) => MapPoint, c: MapPoint, R: number): void {
    // The sea: the globe's disc, see-through enough to show the sanctuaries under the ground (the 4 and the core).
    const sea = g.createRadialGradient(c.x - R * 0.35, c.y - R * 0.35, R * 0.1, c.x, c.y, R);
    sea.addColorStop(0, "#1d5a7acc");
    sea.addColorStop(1, "#0a2738cc");
    g.beginPath();
    g.arc(c.x, c.y, R, 0, Math.PI * 2);
    g.fillStyle = sea;
    g.fill();
    // The land, only its near side (a ring is cut where it turns behind the globe).
    g.fillStyle = "#3f7d4f";
    g.strokeStyle = "#9fe8c4aa";
    g.lineWidth = 0.8;
    for (const ring of LAND) {
      let open = false;
      g.beginPath();
      let near = false;
      for (let i = 0; i < ring.length; i += 2) {
        let p: { x: number; y: number } = P(geoXyz(ring[i + 1]!, ring[i]!, 1));
        // A point behind the globe goes to its rim, so the land's fill follows the edge of the Earth.
        if ((p as MapPoint).depth < 0) {
          const d = Math.hypot(p.x - c.x, p.y - c.y) || 1;
          p = { x: c.x + ((p.x - c.x) * R) / d, y: c.y + ((p.y - c.y) * R) / d };
        } else near = true;
        if (open) g.lineTo(p.x, p.y);
        else g.moveTo(p.x, p.y);
        open = true;
      }
      if (!near) continue;
      g.closePath();
      g.fill();
      g.stroke();
    }
  }

  private geoLine(g: CanvasRenderingContext2D, P: (p: { x: number; y: number; z: number }) => MapPoint, at: (t: number) => { x: number; y: number; z: number }, all = false): void {
    g.beginPath();
    let open = false;
    for (let i = 0; i <= 72; i++) {
      const p = P(at(i / 72));
      if (!all && p.depth < 0) {
        open = false;
        continue;
      }
      if (open) g.lineTo(p.x, p.y);
      else g.moveTo(p.x, p.y);
      open = true;
    }
    g.stroke();
  }

  /** The Sun beyond the Earth: a glow round its node. */
  private drawSun(g: CanvasRenderingContext2D, p: MapPoint): void {
    const glow = g.createRadialGradient(p.x, p.y, 4, p.x, p.y, 34);
    glow.addColorStop(0, "#ffe08acc");
    glow.addColorStop(1, "#ff9a3c00");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(p.x, p.y, 34, 0, Math.PI * 2);
    g.fill();
  }

  /** The gold thread from the open point to its card, when the card is beside the map. */
  private hilo(g: CanvasRenderingContext2D, p: MapPoint | undefined, box: DOMRect): void {
    const f = this.ficha.getBoundingClientRect();
    if (!p || !f.width || f.left <= box.left + p.x + 30 || f.top >= box.bottom) return;
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(f.left - box.left, f.top - box.top + Math.min(110, f.height / 2));
    g.strokeStyle = "#ffd884";
    g.lineWidth = 2;
    g.shadowColor = "#e9b14f";
    g.shadowBlur = 8;
    g.stroke();
    g.shadowBlur = 0;
  }

  /** A point: its emblem in its ring; the picked one, in gold light. */
  private drawNode(g: CanvasRenderingContext2D, id: string, l: Level, locked: string | undefined, selectable: boolean, p: MapPoint, picked: boolean): void {
    const m = marcaDe(id, l.id, () => this.win.visible && this.win.draw());
    const r = RADIO;
    if (picked) {
      const luz = g.createRadialGradient(p.x, p.y, r, p.x, p.y, r * 2.1);
      luz.addColorStop(0, "#ffd884cc");
      luz.addColorStop(1, "#ffb02a00");
      g.fillStyle = luz;
      g.beginPath();
      g.arc(p.x, p.y, r * 2.1, 0, Math.PI * 2);
      g.fill();
    }
    g.beginPath();
    g.arc(p.x, p.y, r, 0, Math.PI * 2);
    g.fillStyle = "#07202ef2";
    g.fill();
    g.strokeStyle = picked ? "#ffe2a0" : m.color;
    g.lineWidth = picked ? 3 : 2.2;
    // Being built: a dashed ring; later: struck through (shape, not only colour: reglas.md §5.6).
    if (locked) g.setLineDash([4, 4]);
    g.stroke();
    g.setLineDash([]);
    if (m.img) g.drawImage(m.img, p.x - 13, p.y - 13, 26, 26);
    if (!selectable) {
      g.strokeStyle = "#c9d4da";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(p.x - r * 0.7, p.y + r * 0.7);
      g.lineTo(p.x + r * 0.7, p.y - r * 0.7);
      g.stroke();
    }
    this.screen.push({ id, x: p.x, y: p.y });
  }

  /**
   * The names beside the points, each on its plate: the picked one first, then the playable ones, then the nearest. At
   * the right or, if it does not fit there, at the left, under or over; one that would cover another name, a point or the hint is left out.
   */
  private drawLabels(g: CanvasRenderingContext2D, nodes: readonly { id: string; l: Level; nombre: string; c: LevelChoice; p: MapPoint }[], taken: Box[]): void {
    const rank = (n: { id: string; l: Level }) => (n.id === this.sel.picked ? 2 : n.l.state === "jugable" ? 1 : 0);
    const w = this.win.canvas.clientWidth;
    const puntos = nodes.map((n) => ({ id: n.id, l: n.p.x - RADIO, r: n.p.x + RADIO, t: n.p.y - RADIO, b: n.p.y + RADIO }));
    g.textBaseline = "middle";
    g.textAlign = "left";
    g.font = '600 17px "Crimson Pro", Georgia, serif';
    for (const n of [...nodes].sort((a, b) => rank(b) - rank(a) || b.p.depth - a.p.depth)) {
      const picked = n.id === this.sel.picked;
      const ancho = g.measureText(n.nombre).width + 22;
      const enMedio = Math.max(4, Math.min(w - 4 - ancho, n.p.x - ancho / 2));
      const cabe = ([[n.p.x + RADIO + 5, 0], [n.p.x - RADIO - 5 - ancho, 0], [enMedio, RADIO + 20], [enMedio, -RADIO - 20]] as const)
        .map(([x, dy]) => ({ l: x, r: x + ancho, t: n.p.y + dy - 15, b: n.p.y + dy + 15 }))
        .find((b) => b.l >= 2 && b.r <= w - 2 && !taken.some((o) => overlaps(b, o)) && !puntos.some((o) => o.id !== n.id && overlaps(b, o)));
      if (!cabe) continue;
      taken.push(cabe);
      g.beginPath();
      g.roundRect(cabe.l, cabe.t, ancho, 30, 7);
      g.fillStyle = "#06151ee0";
      g.fill();
      g.strokeStyle = picked ? "#ffd884" : "#b98f4a77";
      g.lineWidth = 1;
      g.stroke();
      g.fillStyle = picked ? "#ffe9b8" : n.c.selectable ? "#f3e9d2" : "#b4bcb6";
      g.fillText(n.nombre, cabe.l + 11, cabe.t + 16);
    }
    g.textBaseline = "alphabetic";
  }
}
