import { firstPick, levelChoices, type Level, type LevelChoice } from "@modules/levels/domain/level";
import { FIRST_LEVEL } from "@modules/levels/data/levels";
import { ESCENARIOS, escenario, type Escenario } from "@modules/levels/data/escenarios";
import TIERRA from "@modules/levels/data/tierra.json";
import type { SaveSlot } from "@modules/saves/domain/save-slot";
import type { SlotNotice } from "@modules/saves/application/save-book";
import { MapWindow, markPicked, optionsHtml, type MapOption } from "./map-window";
import { MapSelection, nearestPick, orbitProjector, type MapPoint } from "./map-window-model";
import { portadaClick, portadaRowsHtml } from "./settings-magnate";
import { onFullscreenChange, startFullscreen } from "./pantalla-completa";
import { ICON } from "./icons";
import "./start-screen.css";

interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** The device's saved games, as the start screen sees them (adapters/storage/saved-games.ts). */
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

const when = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "fecha desconocida" : d.toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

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

/**
 * The start screen (Berón, 2026-11-18; docs/design/santuario3-iniciacion.md §5): the map window, before the game, on
 * every load. Since 2026-12-16 its map is the WORLD (Berón: «ofrecerá el mapa del mundo con cada santuario») with a
 * point for each ESCENARIO (21:07: «mostremos directamente los puntos… de cada escenario… solo la opción de ir a
 * cualquier escenario»; levels/data/escenarios.ts): the Earth turning, each one where it is (on it, under it, above it,
 * and the Sun beyond), and the list of them by sanctuary, each with «Entrar» (or «Continuar» with a kept game of its
 * sanctuary). The sanctuaries not built yet (4, 5) are dimmed points. No tree menu here: there is no game yet.
 */
export class StartScreen {
  private readonly win: MapWindow;
  private readonly list: HTMLElement;
  private choices: readonly LevelChoice[] = [];
  /** What can be picked: each escenario (as its level allows) and the levels with no escenario yet (4, 5), locked. */
  private puntos: readonly { readonly id: string; readonly selectable: boolean; readonly locked?: string }[] = [];
  private readonly sel: MapSelection;
  private screen: { id: string; x: number; y: number }[] = [];
  /** The kept game «Continuar» resumes: the newest one that can be resumed. */
  private latest: SaveSlot | undefined;
  /** The slot whose deletion is being confirmed (inside the window, never `window.confirm`). */
  private confirming: string | undefined;
  constructor(
    root: HTMLElement,
    private readonly levels: readonly Level[],
    private readonly saves: StartSaves,
    private readonly play: (level: Level, choice: StartChoice) => void,
  ) {
    this.sel = new MapSelection(() => this.puntos);
    this.win = new MapWindow(root, {
      className: "start-screen",
      label: "Codeship · el mapa del mundo",
      title: "Codeship",
      canvasLabel: "El mapa del mundo: la Tierra con cada santuario encima, debajo o sobre ella, y el Sol",
      hint: "Arrastra para girar la Tierra · toca un escenario",
      // Berón 2026-12-17: the gear opens the start screen's settings (pantalla completa, grimorio magnate, fondo
      // iluminado, misiones libres…); the saved games (2026-11-18) have their own button under it. The one shown
      // turns into the list icon that goes back.
      gear: { label: "Ajustes", backLabel: "Volver a los escenarios", settingsClass: "ss-saves" },
      toolsAfter: `<button class="ss-partidas" data-partidas aria-label="Partidas guardadas" title="Partidas guardadas">${ICON.partidas}</button>`,
      settings: (on) => {
        this.confirming = undefined;
        if (on) this.showPanel("ajustes");
        else this.backToMap();
      },
      // Facing the Atlantic: the 1 (Greenland), the 2 (the South Sandwich) and the 3 (Galápagos) in view.
      view: { yaw: 0.75, elevation: 0.25, zoom: 1 },
      limits: { turnPerPx: 0.01, minElevation: -1.45, minZoom: 0.6, maxZoom: 4 },
      side: `<div class="nav-card ss-side"><p class="ss-intro">Cada punto es un escenario: entra en el que quieras. Cuanto más hondo, más peligro.</p><div class="mw-list ss-list"></div><p class="ss-src">Del 1 al 5, los santuarios de Cold Sanctuary (docs/world-topology-and-planes.md §3); el 6 es de Codeship. Mundos de ficción.</p><a class="ss-gallery" href="?morfologia">Galería de animales e insectos</a><small class="ss-gallery-help">Cada especie con sus huesos, gestos e insecto-humanos (docs/design/morfologia.md).</small><a class="ss-gallery" href="?personas">Catálogo de personajes humanos</a><small class="ss-gallery-help">Cada persona con su modelo, sus animaciones, sus comportamientos y sus uniformes.</small><a class="ss-gallery" href="?edificios">Catálogo de edificios</a><small class="ss-gallery-help">Cada edificio-árbol con sus niveles de detalle, su puerta y sus salas por dentro.</small></div>`,
      draw: (g, w, h) => this.draw(g, w, h),
      tap: (x, y) => {
        const hit = nearestPick(this.screen, x, y, 32);
        if (hit && this.sel.pick(hit.id)) this.mark(true);
      },
      click: (t) => this.onClick(t),
    });
    this.list = this.win.el.querySelector(".ss-list")!;
    // The saved games' button (under the gear), and the gear while they are shown, swap the panels themselves.
    this.win.el.addEventListener(
      "click",
      (e) => {
        const t = e.target as HTMLElement;
        const toSaves = t.closest("[data-partidas]");
        const gearFromSaves = this.panel === "partidas" && t.closest("[data-view]");
        if (!toSaves && !gearFromSaves) return;
        e.stopPropagation();
        this.confirming = undefined;
        if (gearFromSaves) this.showPanel("ajustes");
        else if (this.panel === "partidas") this.backToMap();
        else this.showPanel("partidas");
        t.closest<HTMLElement>("button")?.focus({ preventScroll: true });
      },
      true,
    );
    startFullscreen();
    onFullscreenChange(() => this.panel === "ajustes" && this.renderAjustes());
    this.renderCards();
    // D168 (T126): a new game starts in the 8, the Sun (with a kept game, its level, «Continuar»): its first escenario.
    const first = firstPick(this.levels, this.choices, FIRST_LEVEL);
    this.sel.pick(ESCENARIOS.find((e) => e.nivel === first)?.id ?? first);
    window.addEventListener("resize", this.onResize);
  }

  /** The level of a point: an escenario's, or the level itself (4, 5). */
  private levelOf(id: string | undefined): Level | undefined {
    const e = escenario(id);
    return this.levels.find((l) => l.id === (e ? e.nivel : id));
  }

  /**
   * The escenarios by sanctuary, from space at the top down to the core, each with «Entrar» («Continuar» on the
   * sanctuary of the newest kept game that can be resumed); a sanctuary with none yet, its locked row.
   */
  private renderCards(): void {
    this.latest = this.saves.list().slots.find((s) => !this.saves.why(s));
    this.choices = levelChoices(this.levels, this.latest, this.saves.opened?.() ?? []);
    const puntos: { id: string; selectable: boolean; locked?: string }[] = [];
    const html = [...this.levels]
      .sort((a, b) => b.at.y - a.at.y)
      .map((l) => {
        const c = this.choices.find((x) => x.id === l.id)!;
        const es = ESCENARIOS.filter((e) => e.nivel === l.id);
        const lock = c.locked ? { locked: c.locked } : {};
        const options: MapOption[] = es.length
          ? es.map((e) => {
              puntos.push({ id: e.id, selectable: c.selectable, ...lock });
              const action = c.action === "Continuar" ? "Continuar" : "Entrar";
              return { id: e.id, name: e.nombre, sub: e.donde, desc: e.desc, action, actionLabel: `${action}: ${e.nombre}${c.locked ? ` (${c.locked})` : ""}`, pickLabel: `Ver ${e.nombre} en el mapa`, selectable: c.selectable, ...lock };
            })
          : (puntos.push({ id: l.id, selectable: c.selectable, ...lock }),
            [{ id: l.id, name: l.name, sub: l.geo.donde, desc: l.desc, action: "Entrar", actionLabel: `Entrar: ${l.name}${c.locked ? ` (${c.locked})` : ""}`, pickLabel: `Ver ${l.name} en el mapa`, selectable: c.selectable, ...lock }]);
        return `<h3 class="ss-nivel">${l.number} · ${esc(l.name)} <small>Peligro ${esc(l.danger)}</small></h3>${optionsHtml(options, { cls: "ss" })}`;
      })
      .join("");
    this.puntos = puntos;
    this.list.innerHTML = html;
    markPicked(this.list, this.sel.picked);
  }

  /**
   * The gear's settings: the kept games, newest first, each with «Jugar» and «Borrar» (confirmed here, in the
   * window), the ones that cannot be resumed with why, and «Jugar sin partida guardada».
   */
  private renderSaves(): void {
    const box = this.win.settingsBox;
    if (!box) return;
    const { slots, problems } = this.saves.list();
    const nameOf = (n: number) => this.levels.find((l) => l.number === n)?.name ?? `Santuario ${n}`;
    const confirm = (id: string, what: string) =>
      `<p class="ss-confirm" role="alert"><b aria-hidden="true">⚠</b> ¿Borrar ${esc(what)}? No se puede deshacer.</p><div class="ss-save-acts"><button class="ss-del ss-del-yes" data-del-yes="${esc(id)}" aria-label="Sí, borrar ${esc(what)}">Borrar</button><button class="ss-del-no" data-del-no aria-label="No borrar">Cancelar</button></div>`;
    const rows = slots.map((s) => {
      const what = `la partida ${s.id}`;
      if (this.confirming === s.id) return `<div class="mw-row ss-save confirming" data-slot="${esc(s.id)}">${confirm(s.id, what)}</div>`;
      const why = this.saves.why(s);
      const lock = why ? `<i class="mw-lock"><b aria-hidden="true">⊘</b> ${esc(why)}</i>` : "";
      const newest = s.id === this.latest?.id ? ` <em>Continuar</em>` : "";
      return `<div class="mw-row ss-save${why ? " locked" : ""}" data-slot="${esc(s.id)}"><div class="ss-save-info"><b>Partida ${esc(s.id)} · ${esc(nameOf(s.level))}${newest}</b><small>Día ${s.boardDay} · ${esc(s.summary.vehicle)} · ${esc(s.summary.place)}</small><span>Guardada el ${esc(when(s.savedAt))}</span>${lock}</div><div class="ss-save-acts"><button class="tb-go mw-go" data-load="${esc(s.id)}" aria-label="Jugar ${esc(what)}"${why ? " disabled" : ""}>Jugar</button><button class="ss-del" data-del="${esc(s.id)}" aria-label="Borrar ${esc(what)}">Borrar</button></div></div>`;
    });
    const broken = problems.map((p) => {
      const what = p.id === "antigua" ? "la partida antigua" : `la partida ${p.id}`;
      if (this.confirming === p.id) return `<div class="mw-row ss-save confirming" data-slot="${esc(p.id)}">${confirm(p.id, what)}</div>`;
      return `<div class="mw-row ss-save locked" data-slot="${esc(p.id)}"><div class="ss-save-info"><b>${p.id === "antigua" ? "Partida antigua" : `Partida ${esc(p.id)}`}${p.level ? ` · ${esc(nameOf(p.level))}` : ""}</b>${p.savedAt ? `<span>Guardada el ${esc(when(p.savedAt))}</span>` : ""}<i class="mw-lock"><b aria-hidden="true">⊘</b> ${esc(p.text)}</i></div><div class="ss-save-acts"><button class="ss-del" data-del="${esc(p.id)}" aria-label="Borrar ${esc(what)}">Borrar</button></div></div>`;
    });
    const free = this.saves.freeSlot();
    const fresh = this.freshLevel();
    const freshHelp = free
      ? `Empieza una partida nueva${fresh ? ` del ${esc(fresh.name)}` : ""}, que se guarda sola en la ranura ${esc(free)}; las partidas guardadas no se tocan.`
      : "Las ranuras están llenas: esta partida no se guardará (borra una para guardarla). Las guardadas no se tocan.";
    box.innerHTML = `<h2 class="ss-saves-title">Partidas guardadas</h2><p class="ss-saves-help">Se guarda sola cada minuto, al llegar a un sitio, al acabar un reto, al despertar y al salir del juego.</p><div class="mw-list ss-saves-list">${[...rows, ...broken].join("") || `<p class="ss-saves-none">Todavía no hay ninguna partida guardada en este dispositivo.</p>`}</div><button class="ss-fresh" data-fresh${fresh ? "" : " disabled"}>Jugar sin partida guardada</button><small class="ss-fresh-help">${freshHelp}</small>`;
  }

  /** The level a new game starts: the picked escenario's, if it can be played; else the first that can. */
  private freshLevel(): Level | undefined {
    const picked = this.levelOf(this.sel.picked);
    if (picked && this.choices.some((c) => c.id === picked.id && !c.locked)) return picked;
    return this.levels.find((l) => l.id === this.choices.find((c) => !c.locked)?.id);
  }

  private readonly onResize = () => this.win.visible && this.win.draw();

  get visible(): boolean {
    return this.win.visible;
  }

  /** How the map is seen, what is picked and where each node is drawn (read by tools/experiencia/inicio.mjs). */
  get state(): { yaw: number; elevation: number; zoom: number; picked: string | undefined; nodes: { id: string; x: number; y: number }[] } {
    const r = this.win.canvas.getBoundingClientRect();
    return { ...this.win.view, picked: this.sel.picked, nodes: this.screen.map((n) => ({ id: n.id, x: r.left + n.x, y: r.top + n.y })) };
  }

  open(): void {
    this.win.show(true);
    document.body.classList.add("in-start");
    this.mark(false);
  }

  /** Gone for good: the game is starting. */
  close(): void {
    window.removeEventListener("resize", this.onResize);
    document.body.classList.remove("in-start");
    this.win.el.remove();
  }

  /** Which panel the gear's place shows: the start screen's settings, the saved games, or none (the map). */
  private panel: "ajustes" | "partidas" | undefined;

  private showPanel(p: "ajustes" | "partidas"): void {
    this.panel = p;
    if (!this.win.settingsShown) this.win.showSettings(true);
    const set = (sel: string, icon: string, label: string) => {
      const b = this.win.el.querySelector<HTMLElement>(sel)!;
      b.innerHTML = icon;
      b.setAttribute("aria-label", label);
      b.title = label;
    };
    set("[data-view]", p === "ajustes" ? ICON.tasks : ICON.gear, p === "ajustes" ? "Volver a los escenarios" : "Ajustes");
    set("[data-partidas]", p === "partidas" ? ICON.tasks : ICON.partidas, p === "partidas" ? "Volver a los escenarios" : "Partidas guardadas");
    this.win.settingsBox?.classList.toggle("ss-ajustes", p === "ajustes");
    if (p === "ajustes") this.renderAjustes();
    else this.renderSaves();
  }

  private backToMap(): void {
    this.panel = undefined;
    if (this.win.settingsShown) this.win.showSettings(false);
    const b = this.win.el.querySelector<HTMLElement>("[data-partidas]")!;
    b.innerHTML = ICON.partidas;
    b.setAttribute("aria-label", "Partidas guardadas");
    b.title = "Partidas guardadas";
    this.mark(false);
  }

  private renderAjustes(): void {
    const box = this.win.settingsBox;
    if (box) box.innerHTML = portadaRowsHtml();
  }

  private onClick(t: HTMLElement): void {
    if (this.panel === "ajustes") {
      void portadaClick(t).then((attr) => {
        if (!attr) return;
        this.renderAjustes();
        this.win.settingsBox?.querySelector<HTMLElement>(`[data-${attr}]`)?.focus({ preventScroll: true });
      });
      return;
    }
    if (this.win.settingsShown) return this.onSavesClick(t);
    const pick = t.closest<HTMLElement>("[data-pick]");
    if (pick) {
      if (this.sel.pick(pick.dataset.pick)) this.mark(false);
      return;
    }
    const go = t.closest<HTMLElement>("[data-go]");
    if (!go) return;
    const r = this.sel.act(go.dataset.go);
    const level = r.ok ? this.levelOf(r.id) : undefined;
    if (!r.ok || !level) return;
    const e = escenario(r.id);
    const resume = this.latest && this.latest.level === level.number ? this.latest : undefined;
    this.play(level, resume ? { kind: "continuar", slot: resume, ...(e ? { escenario: e } : {}) } : { kind: "nueva", fresh: false, ...(e ? { escenario: e } : {}) });
  }

  private onSavesClick(t: HTMLElement): void {
    const b = t.closest<HTMLElement>("button");
    if (!b || (b as HTMLButtonElement).disabled) return;
    const d = b.dataset;
    if (d.load) {
      const slot = this.saves.list().slots.find((s) => s.id === d.load);
      const level = slot && !this.saves.why(slot) ? this.levels.find((l) => l.number === slot.level) : undefined;
      if (slot && level) this.play(level, { kind: "continuar", slot });
      return;
    }
    if (d.del) this.confirming = d.del;
    else if (d.delYes) {
      this.saves.remove(d.delYes);
      this.confirming = undefined;
      this.renderCards();
    } else if (d.delNo !== undefined) this.confirming = undefined;
    else if (d.fresh !== undefined) {
      const level = this.freshLevel();
      const e = escenario(this.sel.picked);
      if (level) this.play(level, { kind: "nueva", fresh: true, ...(e && e.nivel === level.id ? { escenario: e } : {}) });
      return;
    } else return;
    this.renderSaves();
    // Keep the finger's place: the row's own buttons (or the list) get the focus back.
    this.win.settingsBox?.querySelector<HTMLElement>(this.confirming ? "[data-del-no]" : ".ss-fresh")?.focus({ preventScroll: true });
  }

  /** The saved games are shown (the button under the gear). */
  get savesShown(): boolean {
    return this.panel === "partidas";
  }

  private mark(scroll: boolean): void {
    markPicked(this.list, this.sel.picked);
    if (scroll && this.sel.picked) this.list.querySelector(`[data-row="${CSS.escape(this.sel.picked)}"]`)?.scrollIntoView({ block: "nearest" });
    this.win.draw();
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
    const nodes = this.puntos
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
    this.drawLabels(g, nodes.filter((n) => !n.hidden), taken);
  }

  /** A line on (or round) the globe, `at(t)` for t in 0..1; only its near side unless `all`. */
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
