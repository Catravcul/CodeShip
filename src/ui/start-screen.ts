import { firstPick, levelChoices, type Level, type LevelChoice } from "@modules/levels/domain/level";
import { FIRST_LEVEL } from "@modules/levels/data/levels";
import { ESCENARIOS, escenario, type Escenario } from "@modules/levels/data/escenarios";
import { ELEMENTOS, elementoDe, type Elemento } from "@modules/levels/data/elementos";
import TIERRA from "@modules/levels/data/tierra.json";
import type { SaveSlot } from "@modules/saves/domain/save-slot";
import type { SlotNotice } from "@modules/saves/application/save-book";
import { MapWindow } from "./map-window";
import { MapFocus, girarVista } from "./map-focus";
import { MapSelection, nearestPick, orbitProjector, vistaHacia, type MapLimits, type MapPoint, type MapVec } from "./map-window-model";
import { portadaClick, portadaRowsHtml } from "./settings-magnate";
import { onFullscreenChange, startFullscreen } from "./pantalla-completa";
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
/** An escenario's name on the globe: without its brackets («El glaciar», «La órbita»). */
const corto = (nombre: string) => nombre.replace(/\s*\(.*\)$/, "");
/** A point at latitude, longitude (degrees) and `r` Earth radii, in the map's axes (y up). */
const geoXyz = (lat: number, lon: number, r: number) => ({ x: r * Math.cos(lat * RAD) * Math.cos(lon * RAD), y: r * Math.sin(lat * RAD), z: -r * Math.cos(lat * RAD) * Math.sin(lon * RAD) });
const LIMITS: MapLimits = { turnPerPx: 0.01, minElevation: -1.45, minZoom: 0.6, maxZoom: 4 };
/** How close the focus comes to a point (Berón 2026-12-26: «zoom automático al punto»). */
const ZOOM_FOCO = 2.6;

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
 * Berón 2026-12-26: «en la página de santuarios se retiran los botones de catálogos y partidas (los catálogos salen a la
 * portada principal y las partidas a la página de historia); además retira la lista actual con los sanctuarys, en su lugar
 * deja solo un carrousel horizontal con cada elemento y en el mapa mundi solo se mostrarían los que pertenecen a ese
 * elemento». Abajo, el carrusel de los elementos (levels/data/elementos.ts); en el globo, solo los escenarios del elegido.
 * Tocar uno lo enfoca (map-focus.ts, la pieza que comparte con la ventana «Fauna»): el mapa gira y se acerca hasta él,
 * los demás se ocultan, alrededor salen sus diálogos (dónde, qué es, su santuario, su estado) y en el centro «Ir» y
 * «Cancelar»; «Cancelar» aleja y vuelve a mostrar los del elemento. Los santuarios sin escenario aún (4, 5) se enfocan
 * igual, con «Ir» apagado y su candado. El engranaje abre los ajustes de la portada; la flecha vuelve a la portada.
 */
export class StartScreen {
  private readonly win: MapWindow;
  private readonly carrusel: HTMLElement;
  private readonly foco: MapFocus;
  private choices: readonly LevelChoice[] = [];
  private puntos: readonly Punto[] = [];
  private readonly sel: MapSelection;
  private screen: { id: string; x: number; y: number }[] = [];
  /** The kept game «Ir» resumes on its sanctuary: the newest one that can be resumed. */
  private latest: SaveSlot | undefined;
  private elemento: Elemento["id"];
  private parar: (() => void) | undefined;
  constructor(
    root: HTMLElement,
    private readonly levels: readonly Level[],
    private readonly saves: Pick<StartSaves, "list" | "why" | "opened">,
    private readonly play: (level: Level, choice: StartChoice) => void,
    /** The arrow back to the main cover (ui/portada.ts). */
    private readonly volver?: () => void,
  ) {
    this.sel = new MapSelection(() => this.puntos.filter((p) => p.elemento === this.elemento));
    this.win = new MapWindow(root, {
      className: "start-screen",
      label: "Codeship · los santuarios en el mapa del mundo",
      title: "Santuarios",
      canvasLabel: "El mapa del mundo: los escenarios del elemento elegido, encima, debajo o sobre la Tierra",
      hint: "Arrastra para girar · toca un escenario",
      tools: volver ? `<button class="ss-volver-portada" data-portada aria-label="Volver a la portada" title="Volver a la portada">←</button>` : "",
      // Berón 2026-12-17: the gear opens the start screen's settings (pantalla completa, grimorio magnate, fondo
      // iluminado, misiones libres…); it turns into the list icon that goes back.
      gear: { label: "Ajustes", backLabel: "Volver a los santuarios", settingsClass: "ss-saves ss-ajustes" },
      settings: (on) => {
        if (on) {
          this.foco.cerrar(false);
          this.renderAjustes();
        } else this.win.draw();
      },
      // Facing the Atlantic: the 1 (Greenland), the 2 (the South Sandwich) and the 3 (Galápagos) in view.
      view: { yaw: 0.75, elevation: 0.25, zoom: 1 },
      limits: LIMITS,
      side: `<div class="ss-elementos" role="toolbar" aria-label="Elementos de los santuarios"></div>`,
      draw: (g, w, h) => this.draw(g, w, h),
      tap: (x, y) => {
        const hit = nearestPick(this.screen, x, y, 32);
        if (hit) this.enfocar(hit.id);
      },
      click: (t) => this.onClick(t),
    });
    this.carrusel = this.win.el.querySelector(".ss-elementos")!;
    this.foco = new MapFocus(this.win, {
      limits: LIMITS,
      accion: (id, accion) => this.ir(id, accion === "nueva"),
      cerrado: () => this.win.draw(),
    });
    startFullscreen();
    onFullscreenChange(() => this.win.settingsShown && this.renderAjustes());
    this.renderPuntos();
    // D168 (T126): a new game starts in the 8, the Sun (with a kept game, its level): its element comes first.
    const first = firstPick(this.levels, this.choices, FIRST_LEVEL);
    const e0 = ESCENARIOS.find((e) => e.nivel === first)?.id ?? first;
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
      const es = ESCENARIOS.filter((e) => e.nivel === l.id);
      if (es.length) for (const e of es) puntos.push({ id: e.id, selectable: c.selectable, elemento, ...lock });
      else puntos.push({ id: l.id, selectable: c.selectable, elemento, ...lock });
    }
    this.puntos = puntos;
  }

  /** The elements' carousel: one chip each, with its glyph, its name and how many escenarios it has. */
  private renderCarrusel(): void {
    this.carrusel.innerHTML = ELEMENTOS.map((e) => {
      const n = this.puntos.filter((p) => p.elemento === e.id && escenario(p.id)).length;
      const on = e.id === this.elemento;
      const cuantos = n ? `${n} ${n === 1 ? "escenario" : "escenarios"}` : "Próximamente";
      return `<button class="ss-elemento${on ? " on" : ""}" data-elemento="${e.id}" aria-pressed="${on}" aria-label="${esc(`${e.nombre}: ${cuantos}`)}"><i aria-hidden="true">${e.icono}</i><b>${esc(e.nombre)}</b><small>${esc(cuantos)}</small></button>`;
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
    // Seen a little from above, so a point on the equator does not sit on the rim of the orbit.
    return { yaw: v.yaw, elevation: Math.max(LIMITS.minElevation, Math.min(1.2, v.elevation)), zoom: 1.2 };
  }

  private elegirElemento(id: string): void {
    if (!ELEMENTOS.some((e) => e.id === id)) return;
    this.foco.cerrar(false);
    this.elemento = id as Elemento["id"];
    this.sel.keep();
    this.renderCarrusel();
    this.parar?.();
    this.parar = girarVista(this.win, this.vistaElemento(), 500);
  }

  /** What each escenario has of the law and what it lacks (pendientes LS6), once asked for: its data is the whole fauna's. */
  private ley: ReadonlyMap<string, readonly string[]> | undefined;
  private pideLey(): void {
    if (this.ley) return;
    void Promise.all([import("@modules/levels/data/ley-santuarios"), import("@modules/levels/domain/ley-santuarios")]).then(
      ([d, { resumenLey }]) => {
        this.ley = new Map(d.LEY_ESCENARIOS.map((x) => [x.escenario, resumenLey(x)]));
        // A point already open gets its lines where it is: its buttons are not touched (one may be under a finger).
        const lineas = this.visible && this.state.foco ? this.ley.get(this.state.foco) : undefined;
        const estado = lineas && [...document.querySelectorAll(".mf-capa:not([hidden]) .mf-dialogo")].find((d) => d.querySelector("h3")?.textContent === "Estado");
        estado?.querySelector("p")?.after(...lineas!.map((t) => Object.assign(document.createElement("p"), { textContent: t })));
      },
      () => undefined,
    );
  }

  /**
   * Focuses a point (map-focus.ts): the map turns and comes close to it, the others hide, and round it its dialogs:
   * where it is, what it is, its sanctuary and whether it can be entered; in the middle «Ir» and «Cancelar».
   */
  enfocar(id: string): void {
    const q = this.puntos.find((p) => p.id === id && p.elemento === this.elemento);
    const l = this.levelOf(id);
    if (!q || !l) return;
    this.sel.pick(id);
    const e = escenario(id);
    const c = this.choices.find((x) => x.id === l.id)!;
    const sigue = c.action === "Continuar" && this.latest?.level === l.number;
    const estado = q.locked ?? (sigue ? `Sigue tu partida ${this.latest!.id} (día ${this.latest!.boardDay})` : "Se puede entrar ya: una partida nueva");
    this.parar?.();
    this.foco.abrir({
      id,
      titulo: e ? corto(e.nombre) : l.name,
      dir: this.dirDe(id),
      zoom: ZOOM_FOCO,
      dialogos: [
        { titulo: "Dónde", lineas: [e?.donde ?? l.geo.donde] },
        { titulo: "Qué es", lineas: [e?.desc ?? l.desc] },
        { titulo: `Santuario ${l.number}`, lineas: [l.name, `Peligro ${l.danger}`, `Forma: ${l.topology}`], pie: l.source },
        { titulo: "Estado", lineas: [estado, ...(this.ley?.get(id) ?? []), l.reality === "ficcion" ? "Mundo de ficción; lo que se construye en él es real donde las reglas lo piden." : ""].filter(Boolean) },
      ],
      // With a kept game of its sanctuary «Ir» continues it, and «Nueva» starts a new one there without touching the
      // kept ones (until 2026-12-26, «Jugar sin partida guardada» in the saved games' panel).
      acciones: [
        { id: "ir", texto: "Ir", etiqueta: `Ir: ${e?.nombre ?? l.name}${sigue ? ` (sigue la partida ${this.latest!.id})` : ""}`, tipo: "ir", ...(q.locked ? { bloqueo: q.locked } : {}) },
        ...(sigue && !q.locked ? [{ id: "nueva", texto: "Nueva", etiqueta: `Partida nueva en ${e?.nombre ?? l.name}`, tipo: "seguir" as const }] : []),
        { id: "cancelar", texto: "Cancelar", etiqueta: "Cancelar y volver al mapa", tipo: "cancelar" },
      ],
    });
  }

  /** «Ir» on the focused point: its escenario, continuing the newest kept game if it is of that sanctuary; «Nueva», a new one. */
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
    return { ...this.win.view, picked: this.sel.picked, foco: this.foco.activo, elemento: this.elemento, nodes: this.screen.map((n) => ({ id: n.id, x: r.left + n.x, y: r.top + n.y })) };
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
    this.renderCarrusel();
    this.win.show(true);
    this.pideLey();
    document.body.classList.add("in-start");
    this.carrusel.querySelector<HTMLElement>(".ss-elemento.on")?.scrollIntoView({ block: "nearest", inline: "center" });
    this.win.draw();
  }

  /** Hidden, back to the main cover (ui/portada.ts): it can be opened again. */
  hide(): void {
    this.foco.cerrar(false);
    if (this.win.settingsShown) this.win.showSettings(false);
    this.win.show(false);
    document.body.classList.remove("in-start");
  }

  /** Gone for good: the game is starting. */
  close(): void {
    window.removeEventListener("resize", this.onResize);
    document.body.classList.remove("in-start");
    this.win.el.remove();
  }

  private renderAjustes(): void {
    const box = this.win.settingsBox;
    if (box) box.innerHTML = portadaRowsHtml();
  }

  private onClick(t: HTMLElement): void {
    if (t.closest("[data-portada]")) return this.volver?.();
    if (this.win.settingsShown) {
      void portadaClick(t).then((attr) => {
        if (!attr) return;
        this.renderAjustes();
        this.win.settingsBox?.querySelector<HTMLElement>(`[data-${attr}]`)?.focus({ preventScroll: true });
      });
      return;
    }
    const el = t.closest<HTMLElement>("[data-elemento]");
    if (el) this.elegirElemento(el.dataset.elemento!);
  }

  private draw(g: CanvasRenderingContext2D, w: number, h: number): void {
    this.screen = [];
    const view = this.win.view;
    const s = ((0.46 * Math.min(w * 1.1, h)) / VIEW_R) * view.zoom;
    const P = orbitProjector(view, s, w / 2, h * 0.5);
    const R = s;
    const c = P({ x: 0, y: 0, z: 0 });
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
    // The parallels and meridians, faint, and the rim.
    g.strokeStyle = "#7fdcff22";
    g.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) this.geoLine(g, P, (t) => geoXyz(lat, t * 360 - 180, 1));
    for (let lon = -180; lon < 180; lon += 30) this.geoLine(g, P, (t) => geoXyz(t * 180 - 90, lon, 1));
    g.beginPath();
    g.arc(c.x, c.y, R, 0, Math.PI * 2);
    g.strokeStyle = "#7fdcff66";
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
    // Only the chosen element's points (Berón 2026-12-26), and while one is focused, only it (map-focus.ts).
    const foco = this.foco.activo;
    const nodes = this.puntos
      .filter((q) => q.elemento === this.elemento && (!foco || q.id === foco))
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
          const min = 30;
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
    for (const n of nodes) {
      g.globalAlpha = n.hidden || n.r < 1 ? 0.6 : 1;
      if (n.id === "fotosfera") this.drawSun(g, n.p);
      this.drawNode(g, n.id, n.l, n.c.locked, n.c.selectable, n.p, n.id === this.sel.picked);
      g.globalAlpha = 1;
    }
    if (!foco) this.drawLabels(g, nodes.filter((n) => !n.hidden), taken);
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

  private drawNode(g: CanvasRenderingContext2D, id: string, l: Level, locked: string | undefined, selectable: boolean, p: MapPoint, picked: boolean): void {
    const r = l.state === "jugable" ? 11 : 9;
    const fill = l.state === "jugable" ? "#58d6ff" : l.state === "en-construccion" ? "#ffd27f" : "#5d6b73";
    g.beginPath();
    if (id === "espacio") {
      // Space: a ring for the orbit round its node.
      g.ellipse(p.x, p.y, r + 7, (r + 7) * 0.4, -0.3, 0, Math.PI * 2);
      g.strokeStyle = "#58d6ff88";
      g.stroke();
      g.beginPath();
    }
    g.arc(p.x, p.y, r, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
    if (!selectable) {
      // Later: a struck-through ring (shape, not only colour: reglas.md §5.6).
      g.strokeStyle = "#c9d4da";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(p.x - r * 0.7, p.y + r * 0.7);
      g.lineTo(p.x + r * 0.7, p.y - r * 0.7);
      g.stroke();
    } else if (locked) {
      // Being built: a dashed ring.
      g.setLineDash([3, 3]);
      g.strokeStyle = "#ffd27f";
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(p.x, p.y, r + 4, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
    }
    if (picked) {
      g.beginPath();
      g.arc(p.x, p.y, r + 7, 0, Math.PI * 2);
      g.strokeStyle = "#ffd23f";
      g.lineWidth = 2;
      g.stroke();
    }
    g.fillStyle = "#001018";
    g.font = "bold 11px ui-monospace, Menlo, monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(String(l.number), p.x, p.y + 0.5);
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    this.screen.push({ id, x: p.x, y: p.y });
  }

  /**
   * The names beside the nodes: the picked one first, then the playable one, then the nearest; a name that would
   * cover one already written, or the hint, is left out (its node's number and its card still say it).
   */
  private drawLabels(g: CanvasRenderingContext2D, nodes: readonly { id: string; l: Level; nombre: string; c: LevelChoice; p: MapPoint }[], taken: Box[]): void {
    const rank = (n: { id: string; l: Level }) => (n.id === this.sel.picked ? 2 : n.l.state === "jugable" ? 1 : 0);
    g.textBaseline = "middle";
    g.textAlign = "left";
    for (const n of [...nodes].sort((a, b) => rank(b) - rank(a) || b.p.depth - a.p.depth)) {
      const picked = n.id === this.sel.picked;
      const r = n.l.state === "jugable" ? 11 : 9;
      const text = n.nombre;
      g.font = `${picked ? "700 " : ""}12px system-ui, sans-serif`;
      const wText = g.measureText(text).width;
      // On its left if it would go past the canvas' right edge.
      const izq = n.p.x + r + 8 + wText > this.win.canvas.clientWidth - 4;
      const x = izq ? n.p.x - r - 8 - wText : n.p.x + r + 8;
      const box = { l: x - 2, r: x + wText + 2, t: n.p.y - 8, b: n.p.y + 8 };
      if (taken.some((o) => overlaps(box, o))) continue;
      taken.push(box);
      g.lineWidth = 3;
      g.strokeStyle = "#02060acc";
      g.strokeText(text, x, n.p.y);
      g.fillStyle = picked ? "#ffd23f" : n.c.selectable ? "#e6f6ff" : "#9fb3bd";
      g.fillText(text, x, n.p.y);
    }
    g.textBaseline = "alphabetic";
  }
}
