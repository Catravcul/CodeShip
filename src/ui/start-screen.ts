import { firstPick, levelChoices, type Level, type LevelChoice, type LugarInicio } from "@modules/levels/domain/level";
import { FIRST_LEVEL, type LevelId } from "@modules/levels/data/levels";
import { iconoCategoria } from "@modules/tasks/application/areas";
import TIERRA from "@modules/levels/data/tierra.json";
import { lugaresDe } from "./lugar-inicio";
import type { SaveSlot } from "@modules/saves/domain/save-slot";
import type { SlotNotice } from "@modules/saves/application/save-book";
import { MapWindow, markPicked, optionsHtml, type MapOption } from "./map-window";
import { MapSelection, nearestPick, orbitProjector, type MapPoint } from "./map-window-model";
import { fondoOn, magnateOn, magnateRowHtml, setFondo, setMagnate } from "./settings-magnate";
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
 * What starts: a kept game, or a new one (`fresh`: chosen as «Jugar sin partida guardada»); `lugar`, the place chosen on
 * the world map to start in (Berón 2026-12-16), else where the sanctuary starts.
 */
export type StartChoice = ({ readonly kind: "continuar"; readonly slot: SaveSlot } | { readonly kind: "nueva"; readonly fresh: boolean }) & { readonly lugar?: LugarInicio };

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
/** A point at latitude, longitude (degrees) and `r` Earth radii, in the map's axes (y up). */
const geoXyz = (lat: number, lon: number, r: number) => ({ x: r * Math.cos(lat * RAD) * Math.cos(lon * RAD), y: r * Math.sin(lat * RAD), z: -r * Math.cos(lat * RAD) * Math.sin(lon * RAD) });

/**
 * The start screen (Berón, 2026-11-18; docs/design/santuario3-iniciacion.md §5): the map window, before the game, on
 * every load. Since 2026-12-16 (Berón: «ofrecerá el mapa del mundo con cada santuario y al hacer clic muestra las áreas,
 * así es posible entrar directamente en un área desde el principio») its map is the WORLD: the Earth turning, each
 * sanctuary where it is (on it, under it, above it, and the Sun beyond); a tap on one shows its card and its places,
 * each with «Entrar». No tree menu here: there is no game yet.
 */
export class StartScreen {
  private readonly win: MapWindow;
  private readonly list: HTMLElement;
  private choices: readonly LevelChoice[] = [];
  private readonly sel: MapSelection;
  private screen: { id: string; x: number; y: number }[] = [];
  /** The kept game «Continuar» resumes: the newest one that can be resumed. */
  private latest: SaveSlot | undefined;
  /** The slot whose deletion is being confirmed (inside the window, never `window.confirm`). */
  private confirming: string | undefined;
  /** The sanctuary whose places the list shows (tapped on the globe or its row); none: the list of sanctuaries. */
  private abierto: string | undefined;
  /** Each sanctuary's places, once loaded. */
  private readonly lugares = new Map<string, readonly LugarInicio[] | "error">();

  constructor(
    root: HTMLElement,
    private readonly levels: readonly Level[],
    private readonly saves: StartSaves,
    private readonly play: (level: Level, choice: StartChoice) => void,
  ) {
    this.sel = new MapSelection(() => this.choices);
    this.win = new MapWindow(root, {
      className: "start-screen",
      label: "Codeship · el mapa del mundo",
      title: "Codeship",
      canvasLabel: "El mapa del mundo: la Tierra con cada santuario encima, debajo o sobre ella, y el Sol",
      hint: "Arrastra para girar la Tierra · toca un santuario",
      // Its settings are the saved games (Berón, 2026-11-18): the gear swaps the list for them, the list icon goes back.
      gear: { label: "Partidas guardadas", backLabel: "Volver a los santuarios", settingsClass: "ss-saves" },
      settings: (on) => {
        this.confirming = undefined;
        if (on) this.renderSaves();
        else this.mark(false);
      },
      // Facing the Atlantic: the 1 (Greenland), the 2 (the South Sandwich) and the 3 (Galápagos) in view.
      view: { yaw: 0.75, elevation: 0.25, zoom: 1 },
      limits: { turnPerPx: 0.01, minElevation: -1.45, minZoom: 0.6, maxZoom: 4 },
      side: `<div class="nav-card ss-side"><p class="ss-intro">Toca un santuario para ver sus lugares y entrar en el que quieras. Cuanto más hondo, más peligro.</p><div class="mw-list ss-list"></div><div class="ss-magnate-box">${magnateRowHtml()}</div><p class="ss-src">Del 1 al 5, los santuarios de Cold Sanctuary (docs/world-topology-and-planes.md §3); el 6 es de Codeship. Mundos de ficción.</p><a class="ss-gallery" href="?morfologia">Galería de animales e insectos</a><small class="ss-gallery-help">Cada especie con sus huesos, gestos e insecto-humanos (docs/design/morfologia.md).</small></div>`,
      draw: (g, w, h) => this.draw(g, w, h),
      tap: (x, y) => {
        const hit = nearestPick(this.screen, x, y, 32);
        if (hit && this.sel.pick(hit.id)) this.abrir(hit.id);
      },
      click: (t) => this.onClick(t),
    });
    this.list = this.win.el.querySelector(".ss-list")!;
    this.renderCards();
    // D168 (T126): a new game starts in the 8, the Sun (with a kept game, its level, «Continuar»).
    this.sel.pick(firstPick(this.levels, this.choices, FIRST_LEVEL));
    window.addEventListener("resize", this.onResize);
  }

  /** The open sanctuary's card, as last drawn (its places fill in when they load). */
  private abiertoOpt?: MapOption;

  /** The level cards, with «Continuar» on the level of the newest kept game that can be resumed. */
  private renderCards(): void {
    this.latest = this.saves.list().slots.find((s) => !this.saves.why(s));
    this.choices = levelChoices(this.levels, this.latest, this.saves.opened?.() ?? []);
    // The cards in the map's order, from space at the top down to the core: the playable one first.
    const options: MapOption[] = [...this.levels].sort((a, b) => b.at.y - a.at.y).map((l) => {
      const c = this.choices.find((x) => x.id === l.id)!;
      return {
        id: l.id,
        name: `${l.number} · ${l.name}`,
        sub: `Peligro ${l.danger} · ${l.topology}`,
        desc: l.desc,
        action: c.action,
        actionLabel: `${c.action}: ${l.name}${c.locked ? ` (${c.locked})` : ""}`,
        pickLabel: `Ver ${l.name} en el mapa`,
        selectable: c.selectable,
        locked: c.locked,
      };
    });
    const abierto = this.abierto && options.find((o) => o.id === this.abierto);
    this.abiertoOpt = abierto || undefined;
    if (!abierto) {
      this.list.innerHTML = optionsHtml(options, { cls: "ss" });
      markPicked(this.list, this.sel.picked);
      return;
    }
    const level = this.levels.find((l) => l.id === abierto.id)!;
    const back = `<button class="ss-volver" data-volver aria-label="Volver a todos los santuarios">‹ Todos los santuarios</button>`;
    const donde = `<p class="ss-donde"><b aria-hidden="true">📍</b> ${esc(level.geo.donde)}</p>`;
    this.list.innerHTML = `${back}${optionsHtml([abierto], { cls: "ss" })}${donde}<div class="ss-lugares">${this.lugaresHtml(abierto)}</div>`;
    markPicked(this.list, this.sel.picked);
  }

  /** The places of the open sanctuary, by chip, each with «Entrar» (or why not yet). */
  private lugaresHtml(o: MapOption): string {
    if (o.locked) return `<p class="ss-lugares-nota">Todavía no se puede entrar: ${esc(o.locked)}.</p>`;
    const ls = this.lugares.get(o.id);
    if (ls === undefined) return `<p class="ss-lugares-nota" role="status">Cargando sus lugares…</p>`;
    if (ls === "error") return `<p class="ss-lugares-nota" role="alert">No se pudieron cargar sus lugares: entra con «${esc(o.action)}».</p>`;
    if (!ls.length) return `<p class="ss-lugares-nota">Aún no tiene lugares en su Mapa: entra con «${esc(o.action)}».</p>`;
    const grupos = new Map<string, LugarInicio[]>();
    for (const l of ls) (grupos.get(l.category) ?? grupos.set(l.category, []).get(l.category)!).push(l);
    const filas = (g: readonly LugarInicio[]) =>
      optionsHtml(
        g.map((l) => ({ id: l.id, name: l.label, desc: l.desc, icon: iconoCategoria(l.category), action: "Entrar", actionLabel: `Entrar en ${l.label}`, pickLabel: l.label })),
        { cls: "ss-lugar", goAttr: "lugar" },
      );
    return `<h3 class="ss-lugares-titulo">Entrar en un lugar <small>${ls.length}</small></h3>${[...grupos]
      .map(([c, g]) => `<details class="ss-grupo"><summary><i aria-hidden="true">${esc(iconoCategoria(c))}</i> ${esc(c || "Lugares")} <small>${g.length}</small></summary><div class="mw-list">${filas(g)}</div></details>`)
      .join("")}`;
  }

  /** Show sanctuary `id`'s card and places (loading them the first time). */
  private abrir(id: string): void {
    this.abierto = id;
    this.renderCards();
    this.win.el.querySelector(".nav-side")?.scrollTo({ top: 0 });
    this.win.draw();
    if (this.lugares.has(id) || this.choices.find((c) => c.id === id)?.locked) return;
    lugaresDe(id as LevelId).then(
      (ls) => this.lugares.set(id, ls),
      (e: unknown) => {
        console.error("Lugares de", id, e);
        this.lugares.set(id, "error");
      },
    ).finally(() => {
      if (this.abierto !== id || this.win.settingsShown) return;
      // Only the places change: the card, its «Jugar» and the scroll stay put under the finger.
      const box = this.list.querySelector<HTMLElement>(".ss-lugares");
      const o = box && this.abiertoOpt;
      if (box && o) box.innerHTML = this.lugaresHtml(o);
      else this.renderCards();
    });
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

  /** The level a new game starts: the one picked, if it can be played; else the first that can. */
  private freshLevel(): Level | undefined {
    const ok = (id: string | undefined) => this.choices.some((c) => c.id === id && !c.locked);
    const id = ok(this.sel.picked) ? this.sel.picked : this.choices.find((c) => !c.locked)?.id;
    return this.levels.find((l) => l.id === id);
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

  private onClick(t: HTMLElement): void {
    if (this.win.settingsShown) return this.onSavesClick(t);
    // D35: the grimorio magnate, a setting of the start screen (kept in this browser; every sanctuary and space read it).
    if (t.closest("[data-magnate]")) {
      setMagnate(!magnateOn());
      const box = this.win.el.querySelector(".ss-magnate-box");
      if (box) box.innerHTML = magnateRowHtml();
      box?.querySelector<HTMLElement>("[data-magnate]")?.focus({ preventScroll: true });
      return;
    }
    // H4: «Fondo iluminado», the same kind of switch (the S2 seabed lit to check it).
    if (t.closest("[data-fondo]")) {
      setFondo(!fondoOn());
      const box = this.win.el.querySelector(".ss-magnate-box");
      if (box) box.innerHTML = magnateRowHtml();
      box?.querySelector<HTMLElement>("[data-fondo]")?.focus({ preventScroll: true });
      return;
    }
    if (t.closest("[data-volver]")) {
      this.abierto = undefined;
      this.renderCards();
      this.win.draw();
      return;
    }
    const entrar = t.closest<HTMLElement>("[data-lugar]");
    if (entrar && this.abierto) {
      const level = this.levels.find((l) => l.id === this.abierto);
      const ls = this.lugares.get(this.abierto);
      const lugar = Array.isArray(ls) ? (ls as readonly LugarInicio[]).find((l) => l.id === entrar.dataset.lugar) : undefined;
      if (!level || !lugar || this.choices.find((c) => c.id === level.id)?.locked) return;
      // The newest kept game of this sanctuary that can be resumed (the list is newest first), else a new one.
      const resume = this.saves.list().slots.find((s) => s.level === level.number && !this.saves.why(s));
      this.play(level, resume ? { kind: "continuar", slot: resume, lugar } : { kind: "nueva", fresh: false, lugar });
      return;
    }
    const pick = t.closest<HTMLElement>("[data-pick]");
    if (pick) {
      const id = pick.dataset.pick;
      if (id && this.levels.some((l) => l.id === id) && this.abierto !== id && this.sel.pick(id)) this.abrir(id);
      return;
    }
    const go = t.closest<HTMLElement>("[data-go]");
    if (!go) return;
    const r = this.sel.act(go.dataset.go);
    const level = r.ok ? this.levels.find((l) => l.id === r.id) : undefined;
    if (!level) return;
    const resume = this.latest && this.latest.level === level.number ? this.latest : undefined;
    this.play(level, resume ? { kind: "continuar", slot: resume } : { kind: "nueva", fresh: false });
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
      if (level) this.play(level, { kind: "nueva", fresh: true });
      return;
    } else return;
    this.renderSaves();
    // Keep the finger's place: the row's own buttons (or the list) get the focus back.
    this.win.settingsBox?.querySelector<HTMLElement>(this.confirming ? "[data-del-no]" : ".ss-fresh")?.focus({ preventScroll: true });
  }

  /** The saved games are shown (the gear's settings). */
  get savesShown(): boolean {
    return this.win.settingsShown;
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
    const nodes = this.levels.map((l, i) => {
      const p = P(geoXyz(l.geo.lat, l.geo.lon, l.geo.r));
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      const hidden = p.depth < 0 && d < R;
      return { l, c: this.choices[i]!, p: { ...p, gy: p.y }, hidden };
    }).sort((a, b) => a.p.depth - b.p.depth);
    for (const { l, c: ch, p, hidden } of nodes) {
      g.globalAlpha = hidden || l.geo.r < 1 ? 0.6 : 1;
      if (l.id === "sol") this.drawSun(g, p);
      this.drawNode(g, l, ch.locked, ch.selectable, p, l.id === this.sel.picked);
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

  private drawNode(g: CanvasRenderingContext2D, l: Level, locked: string | undefined, selectable: boolean, p: MapPoint, picked: boolean): void {
    const r = l.state === "jugable" ? 11 : 9;
    const fill = l.state === "jugable" ? "#58d6ff" : l.state === "en-construccion" ? "#ffd27f" : "#5d6b73";
    g.beginPath();
    if (l.id === "espacio") {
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
    this.screen.push({ id: l.id, x: p.x, y: p.y });
  }

  /**
   * The names beside the nodes: the picked one first, then the playable one, then the nearest; a name that would
   * cover one already written, or the hint, is left out (its node's number and its card still say it).
   */
  private drawLabels(g: CanvasRenderingContext2D, nodes: readonly { l: Level; c: LevelChoice; p: MapPoint }[], taken: Box[]): void {
    const rank = (n: { l: Level }) => (n.l.id === this.sel.picked ? 2 : n.l.state === "jugable" ? 1 : 0);
    g.textBaseline = "middle";
    g.textAlign = "left";
    for (const n of [...nodes].sort((a, b) => rank(b) - rank(a) || b.p.depth - a.p.depth)) {
      const picked = n.l.id === this.sel.picked;
      const r = n.l.state === "jugable" ? 11 : 9;
      const text = n.l.name.replace(/^Santuario /, "");
      g.font = `${picked ? "700 " : ""}12px system-ui, sans-serif`;
      const x = n.p.x + r + 8;
      const box = { l: x - 2, r: x + g.measureText(text).width + 2, t: n.p.y - 8, b: n.p.y + 8 };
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
