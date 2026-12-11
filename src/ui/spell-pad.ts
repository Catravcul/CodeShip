import "./spell-pad.css";
import { spellIcon } from "./spell-icons";
import { spellLayout, type SpellLayout, type SpellSlot } from "./pad-layout";
import { CATALOGOS, corto, cuentaPorCatalogo, delFiltro, grupoDe, paginar, type Catalogo, type Grupo, type PadGrimorio, type PadHechizo, type PadOpcion } from "./spell-pad-model";
import { entrar, filaArbol, nodoEn, rutaValida, volver } from "./menu-arbol";

const svg = (body: string) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
/** The catalogues' drawings: a switch (state), a globe (the world), a figure (the body), a flame (the elements). */
const FILTRO_ICON: Readonly<Record<Grupo, string>> = {
  estado: svg('<path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/>'),
  mundo: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  cuerpo: svg('<circle cx="12" cy="4.5" r="2.2"/><path d="M12 7v7M7 10h10M9 21l3-7 3 7"/>'),
  elementos: svg('<path d="M12 3c3 4 6 6.5 6 10.5a6 6 0 0 1-12 0C6 10 8 9 9 6c1 2 2 3 3 3 0-2 0-4 0-6z"/>'),
};
/** The joystick (the switch in the spells mode: back to moving). */
export const STICK_ICON = svg('<circle cx="12" cy="8" r="3.5"/><path d="M12 11.5V16"/><rect x="4" y="16" width="16" height="5" rx="2.5"/>');
const MORE_ICON = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');
const BACK_ICON = svg('<path d="M19 12H5M11 6l-6 6 6 6"/>');

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** The keys of the first ten slots of the screen (1–9, 0). */
const DIGITS = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"];

/**
 * THE SPELLS MODE (T55, D50): over the pad, with the sticks and their rings hidden (ui/game-pad.ts), the pad's area
 * holds the grimorio (ui/pad-layout.ts `spellLayout`).
 *
 * T63 (D64; Berón 2026-12-11: «los filtros del grimorio deberían caber en una fila… se les puede hacer esferas como los
 * demás hechizos y quitar la opción "todos"… utilizar los menú árbol… debemos mostrar siempre los casilleros de botón en
 * el grimorio así como lo hacemos con los mandos de control»): a TREE MENU (ui/menu-arbol.ts, docs/design/menu-arbol.md).
 * - **The row** (one row of round buttons, sliding sideways if they ever do not fit): at the root, the catalogues
 *   (Estado, Mundo, Cuerpo, Elementos; `CATALOGOS`, an empty one dimmed); inside one, «Volver» + the chosen catalogue,
 *   lit (+ its sub-catalogues, when there are); inside a spell with choices, «Volver» + the catalogue + the spell.
 * - **The slots** (always the same ones for a screen): the chosen catalogue's spells, or the chosen spell's choices
 *   (T54/T56: the forms, the sizes, Rastrear's ways…), each in its slot; the rest show free (dimmed, «sin asignar»), as
 *   the pad's own buttons. At the root every slot is free. More than fit: the last slot is «Más» (the next page).
 * - Each spell: its icon, its short name, its cooldown (a shade that empties round, the seconds) and, a state spell
 *   (Talla, Volar, the form: D49), lit while it is on (a tap puts it out).
 * - Keys: 1–9 and 0, the first ten slots (at the root, the catalogues); «,», Esc or Backspace, «Volver»; «.», «Más».
 * The magic energy is no longer here: it is a line of the HUD corner (ui/corner-hud.ts, D66); the switch keeps its ring.
 */
export class SpellPad {
  readonly el: HTMLElement;
  private g: PadGrimorio | undefined;
  /** T63: the path in the tree menu (catalogue ids), kept while the grimorio is closed and opened again. */
  private ruta: string[] = [];
  private page = 0;
  private pages = 1;
  /** The spell whose choices fill the slots (the tree's last level), if any. */
  private selFor: string | undefined;
  /** What the slots hold now, in order (for the keys). */
  private items: readonly { readonly hz: string; readonly v: string }[] = [];
  private readonly slotEls = new Map<string, HTMLButtonElement>();
  /** Each spell's own name (T54 renames one that is on: «✓ Abeja» for «Cambio de forma»). */
  private readonly nombres = new Map<string, string>();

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
      if (e.code === "Escape" || e.code === "Backspace" || e.code === "Comma") {
        if (this.ruta.length || this.selFor) this.act("volver", "");
        return;
      }
      if (e.code === "Period") {
        if (this.pages > 1) this.act("mas", "");
        return;
      }
      const i = DIGITS.indexOf(e.code);
      const it = i >= 0 ? this.items[i] : undefined;
      if (it) this.act(it.hz, it.v);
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

  /** The catalogue open now (undefined at the root of the tree). */
  get filter(): Grupo | undefined {
    return this.ruta[0] as Grupo | undefined;
  }

  /** What a tap (or a key) does. */
  private act(what: string, v: string): void {
    const g = this.g;
    if (!g) return;
    if (what === "cat") {
      // A catalogue of the row: in (or, the lit one, back to its own spells from a spell's choices).
      const i = this.ruta.indexOf(v);
      this.ruta = i >= 0 ? this.ruta.slice(0, i + 1) : entrar(this.ruta, v);
      this.selFor = undefined;
      this.page = 0;
    } else if (what === "volver") {
      if (this.selFor) this.selFor = undefined;
      else this.ruta = volver(this.ruta);
      this.page = 0;
    } else if (what === "mas") this.page = (this.page + 1) % this.pages;
    else if (what === "opcion") {
      const id = this.selFor;
      this.selFor = undefined;
      this.page = 0;
      if (id) {
        if (g.elegir) g.elegir(id, v);
        else g.lanzar(id, v);
      }
    } else if (what === "hechizo") {
      const ops = g.opciones?.(v);
      if (ops?.length) {
        this.selFor = v;
        this.page = 0;
      } else g.lanzar(v);
    }
    // Casting may close the mode (Volar takes off: ui/game-pad.ts); else redraw.
    if (this.g) this.render();
  }

  /** Draw the panel for the screen as it is now. */
  render(): void {
    const g = this.g;
    if (!g) return;
    const all = g.conocidos();
    const L = spellLayout(window.innerWidth, window.innerHeight);
    for (const h of all) if (!h.nombre.startsWith("✓")) this.nombres.set(h.id, h.nombre);
    this.ruta = rutaValida(CATALOGOS, this.ruta);
    const cat = nodoEn(CATALOGOS, this.ruta);
    const sel = this.selFor && cat ? all.find((h) => h.id === this.selFor) : undefined;
    const ops = sel ? (g.opciones?.(sel.id) ?? []) : [];
    if (!sel || !ops.length) this.selFor = undefined;
    // What the slots hold: the spell's choices, the catalogue's spells, or nothing (the root).
    const list: readonly ({ k: "hechizo"; h: PadHechizo } | { k: "opcion"; o: PadOpcion })[] = this.selFor
      ? ops.map((o) => ({ k: "opcion" as const, o }))
      : cat
        ? delFiltro(all, cat.id).map((h) => ({ k: "hechizo" as const, h }))
        : [];
    const pg = paginar(list, L.slots.length, this.page);
    this.page = pg.page;
    this.pages = pg.pages;
    this.el.dataset.kind = L.kind;
    this.el.dataset.nivel = this.selFor ? "opciones" : cat ? "catalogo" : "raiz";
    const html: string[] = [];
    const items: { hz: string; v: string }[] = [];
    pg.items.forEach((it, i) => {
      const s = L.slots[i]!;
      if (it.k === "hechizo") {
        html.push(this.slotHtml(it.h, i, s));
        items.push({ hz: "hechizo", v: it.h.id });
      } else {
        html.push(this.opcionHtml(sel!, it.o, i, s));
        items.push({ hz: "opcion", v: it.o.id });
      }
    });
    let used = pg.items.length;
    if (pg.mas) {
      const s = L.slots[L.slots.length - 1]!;
      html.push(`<button class="hz-btn hz-mas" data-hz="mas" style="${pos(s)}" aria-label="Más: página ${pg.page + 2 > pg.pages ? 1 : pg.page + 2} de ${pg.pages} (.)"><i class="ap-ico">${MORE_ICON}</i><span>Más ${pg.page + 1}/${pg.pages}</span></button>`);
      used = L.slots.length;
    }
    // T63: every slot is always there; the empty ones show free (as the pad's «sin asignar»).
    for (let i = used; i < L.slots.length; i++) html.push(`<span class="hz-btn hz-libre" style="${pos(L.slots[i]!)}" aria-hidden="true"></span>`);
    html.push(this.filaHtml(all, cat, sel, L));
    if (!cat) items.push(...CATALOGOS.map((c) => ({ hz: "cat", v: c.id })));
    this.items = items;
    this.el.innerHTML = html.join("");
    this.slotEls.clear();
    for (const b of this.el.querySelectorAll<HTMLButtonElement>('.hz-btn[data-hz="hechizo"]')) this.slotEls.set(b.dataset.v!, b);
    this.tick();
  }

  private slotHtml(h: PadHechizo, i: number, s: SpellSlot): string {
    const g = this.g!;
    const estado = grupoDe(h) === "estado";
    const sel = !!g.opciones?.(h.id)?.length;
    const key = i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : "";
    const aria = `Hechizo «${h.nombre}»: ${h.efecto}${sel ? "; muestra sus opciones" : ""}${key}`;
    return `<button class="hz-btn${estado ? " hz-estado" : ""}${sel ? " hz-sel-on" : ""}" data-hz="hechizo" data-v="${esc(h.id)}" style="${pos(s)}" aria-label="${esc(aria)}" title="${esc(h.nombre)}"${estado ? ' aria-pressed="false"' : ""}><i class="ap-ico">${spellIcon(h.id)}</i><span${corto(h.nombre).length > 8 ? ' class="l"' : ""}>${esc(corto(h.nombre))}</span>${sel ? '<em class="hz-tri" aria-hidden="true"></em>' : ""}<s class="ap-cd" aria-hidden="true"></s></button>`;
  }

  /** T63: one choice of a spell (a form, a size, a way of «Rastrear»…) in its slot. */
  private opcionHtml(h: PadHechizo, op: PadOpcion, i: number, s: SpellSlot): string {
    const key = i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : "";
    const nota = op.nota ?? (op.natural ? "tu forma" : op.actual ? "ahora" : "");
    const aria = `${op.aria ?? `${this.nombres.get(h.id) ?? h.nombre}: ${op.etiqueta ?? op.nombre}`}${nota ? ` (${nota})` : ""}${key}`;
    const ico = op.icon ? `<i class="ap-ico">${op.icon}</i>` : op.colores ? `<i class="hz-sw" style="background:linear-gradient(135deg, ${hex(op.colores[0])} 50%, ${hex(op.colores[1])} 50%)"></i>` : `<i class="ap-ico">${spellIcon(h.id)}</i>`;
    const n = corto(op.nombre);
    return `<button class="hz-btn hz-op${op.actual ? " on" : ""}${op.natural ? " natural" : ""}" data-hz="opcion" data-v="${esc(op.id)}" style="${pos(s)}" aria-pressed="${!!op.actual}" aria-label="${esc(aria)}" title="${esc(`${op.nombre}${nota ? ` · ${nota}` : ""}`)}">${ico}<span${n.length > 8 ? ' class="l"' : ""}>${esc(n)}</span></button>`;
  }

  /** T63: the tree menu's row: the catalogues at the root; inside, «Volver», the path (lit) and what hangs from it. */
  private filaHtml(all: readonly PadHechizo[], cat: Catalogo | undefined, sel: PadHechizo | undefined, L: SpellLayout): string {
    const n = cuentaPorCatalogo(all);
    const esfera = (c: Catalogo, on: boolean, i?: number) => {
      const k = n.get(c.id) ?? 0;
      const key = i !== undefined && i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : "";
      return `<button class="hz-f${on ? " on" : ""}${k ? "" : " vacio"}" data-hz="cat" data-v="${c.id}" aria-pressed="${on}" aria-label="Catálogo «${c.nombre}» (${k}): ${esc(c.titulo)}${key}" title="${esc(c.titulo)}"><i class="ap-ico">${FILTRO_ICON[c.id]}</i><span>${c.nombre}</span></button>`;
    };
    const f = filaArbol(CATALOGOS, this.ruta);
    const parts: string[] = [];
    if (f.volver) parts.push(`<button class="hz-f hz-volver" data-hz="volver" aria-label="Volver (,)" title="Volver"><i class="ap-ico">${BACK_ICON}</i><span>Volver</span></button>`);
    if (!cat) f.opciones.forEach((c, i) => parts.push(esfera(c, false, i)));
    else {
      for (let i = 0; i < this.ruta.length; i++) parts.push(esfera(nodoEn(CATALOGOS, this.ruta.slice(0, i + 1))!, true));
      if (sel) parts.push(`<button class="hz-f on hz-f-hechizo" data-hz="volver" aria-label="${esc(`«${this.nombres.get(sel.id) ?? sel.nombre}»: elige una opción (volver: ,)`)}" title="${esc(sel.nombre)}"><i class="ap-ico">${spellIcon(sel.id)}</i><span>${esc(corto(this.nombres.get(sel.id) ?? sel.nombre))}</span></button>`);
      else for (const c of f.opciones) parts.push(esfera(c, false));
    }
    const empty = !all.length ? `<p class="hz-empty">Grimorio vacío: aún no conoces hechizos</p>` : "";
    return `<div class="hz-bar" role="toolbar" aria-label="Catálogos de hechizos" style="${box(L.bar)}">${parts.join("")}${empty}</div>`;
  }

  /** Each spell's cooldown and whether a state spell is on, a few times a second. */
  tick(): void {
    const g = this.g;
    if (!g) return;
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
