import "./spell-pad.css";
import { spellIcon } from "./spell-icons";
import { spellLayout, type SpellLayout } from "./pad-layout";
import { FILTROS, corto, filtrosCon, grupoDe, pagina, textoEnergia, type FiltroId, type PadGrimorio, type PadHechizo, type PadOpcion } from "./spell-pad-model";

const svg = (body: string) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
/** The filters' drawings: a grid (all), a switch (state), a globe (the world), a figure (the body), a flame (the elements). */
const FILTRO_ICON: Readonly<Record<FiltroId, string>> = {
  todos: svg('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'),
  estado: svg('<path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/>'),
  mundo: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  cuerpo: svg('<circle cx="12" cy="4.5" r="2.2"/><path d="M12 7v7M7 10h10M9 21l3-7 3 7"/>'),
  elementos: svg('<path d="M12 3c3 4 6 6.5 6 10.5a6 6 0 0 1-12 0C6 10 8 9 9 6c1 2 2 3 3 3 0-2 0-4 0-6z"/>'),
};
/** The joystick (the switch in the spells mode: back to moving). */
export const STICK_ICON = svg('<circle cx="12" cy="8" r="3.5"/><path d="M12 11.5V16"/><rect x="4" y="16" width="16" height="5" rx="2.5"/>');
const MORE_ICON = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');
const CLOSE_ICON = svg('<path d="M6 6l12 12M18 6L6 18"/>');

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** The keys of the first ten spells of the screen (1–9, 0). */
const DIGITS = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"];

/**
 * THE SPELLS MODE (T55, D50): over the pad, with the sticks and their rings hidden (ui/game-pad.ts), the spells she knows
 * fill the pad's area (ui/pad-layout.ts `spellLayout`): each one round, 52 px, with its icon, its short name, its cooldown
 * (a shade that empties round, the seconds) and, a state spell (Talla, Volar, the form: D49), lit while it is on (a tap
 * puts it out). Above, the filter buttons (ui/spell-pad-model.ts `FILTROS`: Todos, Estado, Mundo, Cuerpo, Elementos);
 * when a filter has more than fit, the last slot is «Más» (the next page). A spell with choices (T54: «Cambio de forma»)
 * opens its selector where the filters were. Keys: 1–9 and 0 cast the first ten, «,» and «.» change the filter, Esc closes
 * the selector.
 *
 * T56 (D52, D53): «Talla» and the spells that joined others («Rastrear», «Impulso», «Cuidar», «Elemental») open their
 * selector too, each choice with two words under it (`PadOpcion.nota`: what it reaches, how tall). D54 («no la veo y
 * tampoco sé cómo se recarga»): over the filters, the **magic energy's bar**: how much is left, when it is full and
 * her body's pace (eating fills it faster); a spell that costs more than what is left shows its cost on the bar.
 */
export class SpellPad {
  readonly el: HTMLElement;
  private g: PadGrimorio | undefined;
  private filtro: FiltroId = "todos";
  private page = 0;
  private pages = 1;
  private selFor: string | undefined;
  private items: readonly PadHechizo[] = [];
  private filtros: FiltroId[] = [];
  private readonly slotEls = new Map<string, HTMLButtonElement>();
  /** Each spell's own name (T54 renames one that is on: «✓ Abeja» for «Cambio de forma»): the selector's title. */
  private readonly nombres = new Map<string, string>();
  /** T56 (D54): the energy bar's parts, updated by `tick`. */
  private energiaEl: HTMLElement | undefined;

  constructor(
    parent: HTMLElement,
    /** A tap on the panel: action-pad.ts eats the click that follows it, so it never lands on the scene. */
    private readonly onTap: (e: PointerEvent) => void,
  ) {
    this.el = document.createElement("div");
    this.el.className = "hz hidden";
    parent.appendChild(this.el);
    this.el.addEventListener("pointerdown", (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-hz]");
      if (!t || !this.g) return;
      e.preventDefault();
      e.stopPropagation();
      this.onTap(e);
      t.classList.add("hit");
      window.setTimeout(() => t.classList.remove("hit"), 160);
      this.act(t.dataset.hz!, t.dataset.v ?? "");
    });
    const relayout = () => this.g && this.render();
    window.addEventListener("resize", relayout);
    window.addEventListener("orientationchange", relayout);
    window.addEventListener("keydown", (e) => {
      if (!this.g || e.repeat || this.el.closest(".hidden") || (e.target as HTMLElement).closest("input, textarea")) return;
      if (e.code === "Escape" && this.selFor) return this.act("cerrar", "");
      if (e.code === "Comma" || e.code === "Period") {
        const fs = this.filtros;
        if (fs.length) this.act("filtro", fs[(fs.indexOf(this.filtro) + (e.code === "Comma" ? fs.length - 1 : 1)) % fs.length]!);
        return;
      }
      const i = DIGITS.indexOf(e.code);
      const h = i >= 0 ? this.items[i] : undefined;
      if (h) this.act("hechizo", h.id);
    });
  }

  /** Open with this grimorio (or close: undefined). */
  open(g: PadGrimorio | undefined): void {
    this.g = g;
    this.selFor = undefined;
    this.el.classList.toggle("hidden", !g);
    if (g) this.render();
    else {
      this.el.innerHTML = "";
      this.slotEls.clear();
    }
  }

  get filter(): FiltroId {
    return this.filtro;
  }

  /** What a tap (or a key) does. */
  private act(what: string, v: string): void {
    const g = this.g;
    if (!g) return;
    if (what === "filtro") {
      this.filtro = v as FiltroId;
      this.page = 0;
      this.selFor = undefined;
    } else if (what === "mas") {
      this.page = (this.page + 1) % this.pages;
      this.selFor = undefined;
    } else if (what === "cerrar") this.selFor = undefined;
    else if (what === "opcion") {
      const id = this.selFor;
      this.selFor = undefined;
      if (id) {
        if (g.elegir) g.elegir(id, v);
        else g.lanzar(id, v);
      }
    } else if (what === "hechizo") {
      const ops = g.opciones?.(v);
      if (ops?.length) this.selFor = this.selFor === v ? undefined : v;
      else {
        this.selFor = undefined;
        g.lanzar(v);
      }
    }
    // Casting may close the mode (Volar takes off: ui/game-pad.ts); else redraw.
    if (this.g) this.render();
  }

  /** Draw the panel for the screen as it is now. */
  render(): void {
    const g = this.g;
    if (!g) return;
    const all = g.conocidos();
    // T56: standing, only the rows these spells need (the filters just above them).
    const L = spellLayout(window.innerWidth, window.innerHeight, 5, all.length);
    for (const h of all) if (!h.nombre.startsWith("✓")) this.nombres.set(h.id, h.nombre);
    this.filtros = filtrosCon(all);
    if (!this.filtros.includes(this.filtro)) this.filtro = "todos";
    const pg = pagina(all, this.filtro, L.slots.length, this.page);
    this.page = pg.page;
    this.pages = pg.pages;
    this.items = pg.items;
    this.el.dataset.kind = L.kind;
    const slots = pg.items.map((h, i) => this.slotHtml(h, i, L));
    if (pg.mas) {
      const s = L.slots[L.slots.length - 1]!;
      slots.push(
        `<button class="hz-btn hz-mas" data-hz="mas" style="${pos(s)}" aria-label="Más hechizos: página ${pg.page + 2 > pg.pages ? 1 : pg.page + 2} de ${pg.pages}"><i class="ap-ico">${MORE_ICON}</i><span>Más ${pg.page + 1}/${pg.pages}</span></button>`,
      );
    }
    const sel = this.selFor ? all.find((h) => h.id === this.selFor) : undefined;
    const ops = sel ? (g.opciones?.(sel.id) ?? []) : [];
    let top = "";
    const selOpen = !!sel && ops.length > 0;
    if (selOpen) top = this.selHtml(sel, ops, L);
    if (!all.length) top = `<p class="hz-empty" style="${box(L.bar)}">Grimorio vacío: aún no conoces hechizos</p>`;
    else if (this.filtros.length && (!selOpen || L.sel.keepsBar)) top += this.barHtml(all, L);
    this.el.innerHTML = slots.join("") + this.energiaHtml(L) + top;
    this.energiaEl = this.el.querySelector<HTMLElement>(".hz-energia") ?? undefined;
    this.slotEls.clear();
    for (const b of this.el.querySelectorAll<HTMLButtonElement>(".hz-btn[data-v]")) this.slotEls.set(b.dataset.v!, b);
    this.tick();
  }

  private slotHtml(h: PadHechizo, i: number, L: SpellLayout): string {
    const s = L.slots[i]!;
    const g = this.g!;
    const estado = grupoDe(h) === "estado";
    const sel = !!g.opciones?.(h.id)?.length;
    const key = i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : "";
    const aria = `Hechizo «${h.nombre}»: ${h.efecto}${sel ? "; abre su selector" : ""}${key}`;
    return `<button class="hz-btn${estado ? " hz-estado" : ""}${sel ? " hz-sel-on" : ""}${this.selFor === h.id ? " open" : ""}" data-hz="hechizo" data-v="${esc(h.id)}" style="${pos(s)}" aria-label="${esc(aria)}" title="${esc(h.nombre)}"${estado ? ' aria-pressed="false"' : ""}><i class="ap-ico">${spellIcon(h.id)}</i><span${corto(h.nombre).length > 8 ? ' class="l"' : ""}>${esc(corto(h.nombre))}</span>${sel ? '<em class="hz-tri" aria-hidden="true"></em>' : ""}<s class="ap-cd" aria-hidden="true"></s></button>`;
  }

  /** T56 (D54): the magic energy's bar (its fill, the cost of the spell whose selector is open, its words). */
  private energiaHtml(L: SpellLayout): string {
    return `<div class="hz-energia" role="meter" aria-valuemin="0" aria-valuemax="100" style="${box(L.energia)}"><i class="hz-en-fill"></i><i class="hz-en-cost"></i><span class="hz-en-txt"><b>Energía mágica</b> <em></em> · <small></small></span></div>`;
  }

  private barHtml(all: readonly PadHechizo[], L: SpellLayout): string {
    const pills = this.filtros.map((id) => {
      const f = FILTROS.find((x) => x.id === id)!;
      const n = id === "todos" ? all.length : all.filter((h) => grupoDe(h) === id).length;
      const on = id === this.filtro;
      return `<button class="hz-f${on ? " on" : ""}" data-hz="filtro" data-v="${id}" aria-pressed="${on}" aria-label="Filtro «${f.nombre}» (${n}): ${esc(f.titulo)}" title="${esc(f.titulo)}"><i class="ap-ico">${FILTRO_ICON[id]}</i><span>${f.nombre}</span></button>`;
    });
    return `<div class="hz-bar" role="toolbar" aria-label="Filtros de hechizos" style="${box(L.bar)}">${pills.join("")}</div>`;
  }

  private selHtml(h: PadHechizo, ops: readonly PadOpcion[], L: SpellLayout): string {
    const o = ops
      .map(
        (op) =>
          `<button class="hz-op${op.actual ? " on" : ""}" data-hz="opcion" data-v="${esc(op.id)}" aria-pressed="${!!op.actual}" aria-label="${esc(op.aria ?? `${h.nombre}: ${op.etiqueta ?? op.nombre}`)}">${op.icon ? `<i class="ap-ico">${op.icon}</i>` : op.colores ? `<i class="hz-sw" style="background:linear-gradient(135deg, ${hex(op.colores[0])} 50%, ${hex(op.colores[1])} 50%)"></i>` : ""}<span>${esc(op.nombre)}${op.nota ? `<small>${esc(op.nota)}</small>` : op.natural ? "<small>tu forma</small>" : op.actual ? "<small>ahora</small>" : ""}</span></button>`,
      )
      .join("");
    const s = L.sel;
    return `<div class="hz-selector" role="dialog" aria-label="${esc(h.nombre)}: elige" style="left:${r(s.x)}px;width:${r(s.w)}px;bottom:${r(window.innerHeight - s.bottom)}px;max-height:${r(s.maxH)}px"><header><i class="ap-ico">${spellIcon(h.id)}</i><b>${esc(this.nombres.get(h.id) ?? h.nombre.replace(/^✓\s*/, ""))}</b><button class="hz-x" data-hz="cerrar" aria-label="Cerrar el selector (Esc)">${CLOSE_ICON}</button></header><div class="hz-ops">${o}</div></div>`;
  }

  /**
   * T56 (D54): the energy bar: its fill (orange when the spell whose selector is open costs more than what is left) and
   * its words (how much, when it is full, her body's pace); the open spell's cost, marked on it.
   */
  private tickEnergia(g: PadGrimorio): void {
    const el = this.energiaEl;
    if (!el) return;
    const r = g.recarga?.() ?? { fraccion: g.energia(), ritmo: 1, llenaEnS: NaN };
    const t = textoEnergia(r);
    const f = Math.max(0, Math.min(1, r.fraccion));
    const coste = this.selFor ? (g.coste?.(this.selFor) ?? 0) : 0;
    el.style.setProperty("--en", f.toFixed(3));
    el.style.setProperty("--coste", coste.toFixed(3));
    el.classList.toggle("falta", coste > f + 1e-9);
    el.classList.toggle("baja", f < 0.3);
    el.classList.toggle("con-coste", coste > 0);
    const em = el.querySelector("em");
    const sm = el.querySelector("small");
    if (em && em.textContent !== t.pct) em.textContent = t.pct;
    const rest = `${t.cuando} · ${t.ritmo}`;
    if (sm && sm.textContent !== rest) sm.textContent = rest;
    el.setAttribute("aria-valuenow", String(Math.round(f * 100)));
    el.setAttribute("aria-label", `Energía mágica: ${t.pct}, ${t.cuando}; se recarga sola, al ritmo de tu cuerpo (${t.ritmo}): bien comida, al doble; con hambre, a un cuarto`);
  }

  /** Each spell's cooldown, whether a state spell is on and the energy bar, a few times a second. */
  tick(): void {
    const g = this.g;
    if (!g) return;
    this.tickEnergia(g);
    for (const [id, el] of this.slotEls) {
      const e = g.estado(id);
      const on = !!g.activo?.(id);
      // On, its cooldown does not matter: putting it out is free.
      el.style.setProperty("--cd", on ? "0" : String(Math.max(0, Math.min(1, e.fraccion))));
      const cd = el.querySelector(".ap-cd");
      const text = !on && e.falta > 0.05 ? `${Math.ceil(e.falta)}` : "";
      if (cd && cd.textContent !== text) cd.textContent = text;
      // A state spell that is on can always be put out (landing and growing back are free).
      el.classList.toggle("idle", !e.listo && !on);
      el.classList.toggle("on", on);
      if (el.hasAttribute("aria-pressed")) el.setAttribute("aria-pressed", String(on));
    }
  }
}

const hex = (c: number) => `#${(c & 0xffffff).toString(16).padStart(6, "0")}`;
const r = (v: number) => Math.round(v * 10) / 10;
const pos = (s: { x: number; y: number; size: number }) => `left:${r(s.x - s.size / 2)}px;top:${r(s.y - s.size / 2)}px`;
const box = (b: { x: number; y: number; w: number; h: number }) => `left:${r(b.x)}px;top:${r(b.y)}px;width:${r(b.w)}px;height:${r(b.h)}px`;
