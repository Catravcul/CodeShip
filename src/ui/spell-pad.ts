import "./spell-pad.css";
import { spellIcon } from "./spell-icons";
import { spellLayout, type SpellLayout, type SpellSlot } from "./pad-layout";
import { CATALOGOS, corto, cuentaPorCatalogo, delFiltro, filaAjustes, filaOpciones, grupoDe, libres, paginar, type Catalogo, type Grupo, type PadAjusteOpcion, type PadAjustes, type PadGrimorio, type PadGrupo, type PadHechizo, type PadOpcion } from "./spell-pad-model";
import { entrar, nodoEn, rutaValida, volver } from "./menu-arbol";

const svg = (body: string) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
/** The catalogues' drawings: a switch (state), a globe (the world), a figure (the body), a flame (the elements). */
const FILTRO_ICON: Readonly<Record<Grupo, string>> = {
  estado: svg('<path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/>'),
  // T117 (D155): the passive ones: an infinity (on for ever).
  pasivos: svg('<path d="M12 12c-2-2.7-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.3 5.5-4zm0 0c2 2.7 3.6 4 5.5 4a4 4 0 0 0 0-8c-1.9 0-3.5 1.3-5.5 4z"/>'),
  mundo: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  cuerpo: svg('<circle cx="12" cy="4.5" r="2.2"/><path d="M12 7v7M7 10h10M9 21l3-7 3 7"/>'),
  elementos: svg('<path d="M12 3c3 4 6 6.5 6 10.5a6 6 0 0 1-12 0C6 10 8 9 9 6c1 2 2 3 3 3 0-2 0-4 0-6z"/>'),
};
/** The joystick (the switch in the spells mode: back to moving). */
export const STICK_ICON = svg('<circle cx="12" cy="8" r="3.5"/><path d="M12 11.5V16"/><rect x="4" y="16" width="16" height="5" rx="2.5"/>');
const MORE_ICON = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');
const BACK_ICON = svg('<path d="M19 12H5M11 6l-6 6 6 6"/>');
/** T78 (D102): «Formación», the spells as a tree (a trunk and its branches). */
const FORMACION_ICON = svg('<circle cx="12" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="19" r="2.2"/><circle cx="12" cy="13" r="2"/><path d="M12 7.2V11M10.6 14.4 7.4 17.2M13.4 14.4l3.2 2.8"/>');
/** T78 (D99): a group of choices (the forms of a sanctuary): a little set of circles. */
/** T82 (D107): the run button (a spark going out) and «Todas» (a ticked box). */
const EJECUTAR_ICON = svg('<path d="M5 19 15 9"/><path d="M14 4l1.2 3.3L18.5 8.5l-3.3 1.2L14 13l-1.2-3.3L9.5 8.5l3.3-1.2z"/>');
const TODAS_ICON = svg('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="m7.5 12 3 3 6-6"/>');
const GRUPO_ICON = svg('<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><circle cx="8" cy="16" r="3"/><circle cx="16" cy="16" r="3"/>');

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** The keys of the first ten slots of the screen (1–9, 0). */
const DIGITS = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"];

/**
 * THE SPELLS MODE (T55, D50): over the pad, with the sticks and their rings hidden (ui/game-pad.ts), the pad's area
 * holds the grimorio (ui/pad-layout.ts `spellLayout`).
 *
 * T66 (D69) made it a TREE MENU (ui/menu-arbol.ts, docs/design/menu-arbol.md) and T74 (Berón 2026-12-11: «los botones
 * de catálogo… ocupan los mismos slots de los demás hechizos, no tienen un área propia, y lo mismo el botón de
 * "volver"») put the whole tree in the fixed slots (always the same ones for a screen; the empty ones show free):
 * - **At the root**, the catalogues (Estado, Mundo, Cuerpo, Elementos; `CATALOGOS`, an empty one dimmed), round.
 * - **Inside a catalogue**, slot 0 is «Volver» (with its name), then its sub-catalogues (when there are) and its spells.
 * - **Inside a spell with choices** (Talla, Cambio de forma, Rastrear, Impulso, Cuidar, Elemental), «Volver» and its
 *   choices; choosing one casts it. More than fit: the last slot is «Más» (the next page; «Volver» stays).
 * - Each spell: its icon, its short name, its cooldown and, a state spell (D49), lit while it is on.
 * - Keys: 1–9 and 0, the first ten slots; «,», Esc or Backspace, «Volver»; «.», «Más».
 * The magic energy is no longer here: it is a line of the HUD corner (ui/corner-hud.ts, D71); the switch keeps its ring.
 */
export class SpellPad {
  readonly el: HTMLElement;
  private g: PadGrimorio | undefined;
  /** T66: the path in the tree menu (catalogue ids), kept while the grimorio is closed and opened again. */
  private ruta: string[] = [];
  private page = 0;
  private pages = 1;
  /** The spell whose choices fill the slots (the tree's last level), if any. */
  private selFor: string | undefined;
  /** T78 (D99): the group of its choices open now (the forms of one sanctuary), if it has groups. */
  private grupo: string | undefined;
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
      // T82 (D107): a range is dragged (no preventDefault), but the touch never reaches the scene.
      if ((e.target as HTMLElement).closest(".hz-rangos")) {
        e.stopPropagation();
        this.onTap(e);
        return;
      }
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-hz]");
      if (!t || !this.g) return;
      e.preventDefault();
      e.stopPropagation();
      this.onTap(e);
      t.classList.add("hit");
      window.setTimeout(() => t.classList.remove("hit"), 160);
      this.act(t.dataset.hz!, t.dataset.v ?? "");
    });
    // T82: moving a range changes only its value and the lit options (no redraw: the finger keeps the thumb).
    this.el.addEventListener("input", (e) => {
      const r = (e.target as HTMLElement).closest<HTMLInputElement>("input[data-rango]");
      if (!r || !this.g || !this.selFor) return;
      const a = this.g.ajustar?.(this.selFor, { k: "rango", v: r.dataset.rango!, pos: Number(r.value) / RANGO_PASOS });
      if (a) this.pintarAjustes(a);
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
    this.grupo = undefined;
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
      // A catalogue (or a sub-catalogue) in its slot: in.
      this.ruta = entrar(this.ruta, v);
      this.selFor = undefined;
      this.page = 0;
    } else if (what === "volver") {
      if (this.grupo) this.grupo = undefined;
      else if (this.selFor) this.selFor = undefined;
      else this.ruta = volver(this.ruta);
      this.page = 0;
    } else if (what === "mas") this.page = (this.page + 1) % this.pages;
    else if (what === "grupo") {
      this.grupo = v;
      this.page = 0;
    } else if (what === "formacion") g.formacion?.();
    else if (what === "ajuste" || what === "todas") {
      // T82 (D107): an option on/off, or «Todas» (toggle); the level stays.
      if (this.selFor) g.ajustar?.(this.selFor, what === "todas" ? { k: "todas" } : { k: "opcion", v });
    } else if (what === "ejecutar") {
      // T82: cast it with what is chosen; the level stays (its cooldown shows on the button), «Volver» goes back.
      if (this.selFor) g.ejecutar?.(this.selFor);
    }
    else if (what === "opcion") {
      // T78 (Berón 2026-12-11, D100: «a veces cierra el selector y a veces no cambian el tamaño»): choosing a size or a
      // form (a state spell) keeps the choices on the slots, the one taken lit, so she can change again («Volver» goes
      // back); a spell that is cast (Rastrear, Elemental…) goes back to its catalogue, where its cooldown shows.
      const id = this.selFor;
      const h = id ? g.conocidos().find((x) => x.id === id) : undefined;
      if (!h || grupoDe(h) !== "estado") {
        this.selFor = undefined;
        this.grupo = undefined;
        this.page = 0;
      }
      if (id) {
        if (g.elegir) g.elegir(id, v);
        else g.lanzar(id, v);
      }
    } else if (what === "hechizo") {
      const ops = g.opciones?.(v);
      if (g.ajustes?.(v) || ops?.length) {
        this.selFor = v;
        this.grupo = undefined;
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
    const aj = sel ? g.ajustes?.(sel.id) : undefined;
    const ops = sel && !aj ? (g.opciones?.(sel.id) ?? []) : [];
    if (!sel || (!ops.length && !aj)) this.selFor = undefined;
    const grupos = this.selFor ? g.grupos?.(this.selFor) : undefined;
    if (!this.selFor || !grupos?.some((x) => x.id === this.grupo)) this.grupo = undefined;
    // T74 (Berón 2026-12-11: «los botones de catálogo… ocupan los mismos slots de los demás hechizos, no tienen un área
    // propia, y lo mismo el botón de "volver"»): everything goes in the slots. At the root, the catalogues; inside, slot
    // 0 is «Volver» (with the name of where she is) and then the sub-catalogues and the spells, or the spell's choices.
    type It = { k: "cat"; c: Catalogo } | { k: "hechizo"; h: PadHechizo } | { k: "opcion"; o: PadOpcion } | { k: "grupo"; g: PadGrupo; actual: boolean } | { k: "formacion" } | { k: "ejecutar" } | { k: "todas"; on: boolean } | { k: "ajuste"; o: PadAjusteOpcion };
    // T78 (D102): at the root, after the catalogues, «Formación» (the window with the spells as a tree).
    const list: readonly It[] = this.selFor
      ? aj
        ? filaAjustes(aj)
        : filaOpciones(ops, grupos, this.grupo)
      : cat
        ? [...(cat.hijos ?? []).map((c) => ({ k: "cat" as const, c })), ...delFiltro(all, cat.id).map((h) => ({ k: "hechizo" as const, h }))]
        : [...CATALOGOS.map((c) => ({ k: "cat" as const, c })), ...(g.formacion ? [{ k: "formacion" as const }] : [])];
    const fijo = cat ? 1 : 0;
    const pg = paginar(list, L.slots.length - fijo, this.page);
    this.page = pg.page;
    this.pages = pg.pages;
    this.el.dataset.kind = L.kind;
    this.el.dataset.nivel = this.selFor ? (aj ? "ajustes" : "opciones") : cat ? "catalogo" : "raiz";
    if (this.grupo) this.el.dataset.grupo = this.grupo;
    else delete this.el.dataset.grupo;
    const html: string[] = [];
    const items: { hz: string; v: string }[] = [];
    const cuenta = cuentaPorCatalogo(all);
    if (cat) {
      const enGrupo = this.grupo ? grupos?.find((x) => x.id === this.grupo)?.nombre : undefined;
      const donde = enGrupo ?? (sel ? (this.nombres.get(sel.id) ?? sel.nombre) : cat.nombre);
      html.push(`<button class="hz-btn hz-volver" data-hz="volver" data-cat="${cat.id}" style="${pos(L.slots[0]!)}" aria-label="Volver (,): estás en «${esc(donde)}»" title="Volver"><i class="ap-ico">${BACK_ICON}</i><span${corto(donde).length > 8 ? ' class="l"' : ""}>${esc(corto(donde))}</span></button>`);
      items.push({ hz: "volver", v: "" });
    }
    pg.items.forEach((it, j) => {
      const i = j + fijo;
      const s = L.slots[i]!;
      if (it.k === "cat") {
        html.push(this.catHtml(it.c, cuenta.get(it.c.id) ?? 0, i, s));
        items.push({ hz: "cat", v: it.c.id });
      } else if (it.k === "formacion") {
        html.push(`<button class="hz-btn hz-cat hz-formacion" data-hz="formacion" style="${pos(s)}" aria-label="Formación: todos los hechizos como un árbol, los que tienes y qué hace cada uno${i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : ""}" title="Formación: el árbol de los hechizos"><i class="ap-ico">${FORMACION_ICON}</i><span class="l">Formación</span></button>`);
        items.push({ hz: "formacion", v: "" });
      } else if (it.k === "grupo") {
        const key = i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : "";
        const n = ops.filter((o) => o.grupo === it.g.id).length;
        html.push(`<button class="hz-btn hz-cat hz-grupo${it.actual ? " on" : ""}" data-hz="grupo" data-v="${esc(it.g.id)}" style="${pos(s)}" aria-label="${esc(`${it.g.nombre} (${n}): ${it.g.titulo}${it.actual ? "; aquí está la de ahora" : ""}${key}`)}" title="${esc(it.g.titulo)}"><i class="ap-ico">${GRUPO_ICON}</i><span${it.g.nombre.length > 8 ? ' class="l"' : ""}>${esc(it.g.nombre)}</span></button>`);
        items.push({ hz: "grupo", v: it.g.id });
      } else if (it.k === "hechizo") {
        html.push(this.slotHtml(it.h, i, s));
        items.push({ hz: "hechizo", v: it.h.id });
      } else if (it.k === "ejecutar") {
        const key = i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : "";
        const n = aj!.ejecutar.nombre;
        html.push(`<button class="hz-btn hz-ejecutar" data-hz="ejecutar" data-v="${esc(sel!.id)}" style="${pos(s)}" aria-label="${esc(`${n}: lánzalo con lo elegido${key}`)}" title="${esc(n)}"><i class="ap-ico">${EJECUTAR_ICON}</i><span${n.length > 8 ? ' class="l"' : ""}>${esc(n)}</span><s class="ap-cd" aria-hidden="true"></s></button>`);
        items.push({ hz: "ejecutar", v: sel!.id });
      } else if (it.k === "todas") {
        const key = i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : "";
        html.push(`<button class="hz-btn hz-op hz-todas${it.on ? " on" : ""}" data-hz="todas" style="${pos(s)}" aria-pressed="${it.on}" aria-label="${esc(`Todas: ${it.on ? "desmarcarlas" : "marcarlas"}${key}`)}" title="Todas"><i class="ap-ico">${TODAS_ICON}</i><span>Todas</span></button>`);
        items.push({ hz: "todas", v: "" });
      } else if (it.k === "ajuste") {
        html.push(this.ajusteHtml(sel!, it.o, i, s));
        items.push({ hz: "ajuste", v: it.o.id });
      } else {
        html.push(this.opcionHtml(sel!, it.o, i, s));
        items.push({ hz: "opcion", v: it.o.id });
      }
    });
    if (pg.mas) {
      const s = L.slots[L.slots.length - 1]!;
      html.push(`<button class="hz-btn hz-mas" data-hz="mas" style="${pos(s)}" aria-label="Más: página ${pg.page + 2 > pg.pages ? 1 : pg.page + 2} de ${pg.pages} (.)"><i class="ap-ico">${MORE_ICON}</i><span>Más ${pg.page + 1}/${pg.pages}</span></button>`);
    }
    // Every slot is always there; the empty ones show free (as the pad's «sin asignar»). T82 (D106): on a paged level
    // too (the last page, with fewer than fit: the free ones go between its items and «Más»).
    for (const i of libres(pg.items.length, fijo, L.slots.length, pg.mas)) html.push(`<span class="hz-btn hz-libre" style="${pos(L.slots[i]!)}" aria-hidden="true"></span>`);
    // T82 (D107): the ranges, above all the slots, from end to end (intensity, reach, size).
    if (aj?.rangos.length) html.push(this.rangosHtml(aj, L.slots));
    if (!all.length) html.push(`<p class="hz-empty" style="${box(L.bar)}">Grimorio vacío: aún no conoces hechizos</p>`);
    this.items = items;
    this.el.innerHTML = html.join("");
    this.slotEls.clear();
    for (const b of this.el.querySelectorAll<HTMLButtonElement>('.hz-btn[data-hz="hechizo"], .hz-btn[data-hz="ejecutar"]')) this.slotEls.set(b.dataset.v!, b);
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

  /** T66: one choice of a spell (a form, a size, a way of «Rastrear»…) in its slot. */
  private opcionHtml(h: PadHechizo, op: PadOpcion, i: number, s: SpellSlot): string {
    const key = i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : "";
    const nota = op.nota ?? (op.natural ? "tu forma" : op.actual ? "ahora" : "");
    const aria = `${op.aria ?? `${this.nombres.get(h.id) ?? h.nombre}: ${op.etiqueta ?? op.nombre}`}${nota ? ` (${nota})` : ""}${key}`;
    const ico = op.icon ? `<i class="ap-ico">${op.icon}</i>` : op.colores ? `<i class="hz-sw" style="background:linear-gradient(135deg, ${hex(op.colores[0])} 50%, ${hex(op.colores[1])} 50%)"></i>` : `<i class="ap-ico">${spellIcon(h.id)}</i>`;
    const n = corto(op.nombre);
    // T78 (D102: «las opciones… no las consigo entender por el nombre»): what it does, in two words, under its name.
    const bajo = op.nota ? `<small>${esc(op.nota)}</small>` : "";
    return `<button class="hz-btn hz-op${op.actual ? " on" : ""}${op.natural ? " natural" : ""}${bajo ? " con-nota" : ""}" data-hz="opcion" data-v="${esc(op.id)}" style="${pos(s)}" aria-pressed="${!!op.actual}" aria-label="${esc(aria)}" title="${esc(`${op.nombre}${nota ? ` · ${nota}` : ""}`)}">${ico}<span${n.length > 8 ? ' class="l"' : ""}>${esc(n)}</span>${bajo}</button>`;
  }

  /** T82 (D107): one option of a spell with ranges (a species to track, a need, an element, a fixed size): on when marked. */
  private ajusteHtml(h: PadHechizo, o: PadAjusteOpcion, i: number, s: SpellSlot): string {
    const key = i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : "";
    const n = corto(o.nombre);
    const bajo = o.nota ? `<small>${esc(o.nota)}</small>` : "";
    const aria = `${this.nombres.get(h.id) ?? h.nombre}: ${o.nombre}${o.nota ? ` (${o.nota})` : ""}${o.natural ? "" : o.on ? ", marcada" : ", sin marcar"}${key}`;
    return `<button class="hz-btn hz-op hz-aj${o.on ? " on" : ""}${o.natural ? " natural" : ""}${bajo ? " con-nota" : ""}" data-hz="ajuste" data-v="${esc(o.id)}" style="${pos(s)}" aria-pressed="${o.on}" aria-label="${esc(aria)}" title="${esc(`${o.nombre}${o.nota ? ` · ${o.nota}` : ""}`)}"><i class="ap-ico">${o.icon ?? spellIcon(h.id)}</i><span${n.length > 8 ? ' class="l"' : ""}>${esc(n)}</span>${bajo}</button>`;
  }

  /** T82 (D107): the ranges, one per line, over the whole width of the slots, just above the top row. */
  private rangosHtml(a: PadAjustes, slots: readonly SpellSlot[]): string {
    const half = slots[0]!.size / 2;
    const x0 = Math.min(...slots.map((q) => q.x)) - half;
    const x1 = Math.max(...slots.map((q) => q.x)) + half;
    const top = Math.min(...slots.map((q) => q.y)) - half - 8 - a.rangos.length * RANGO_ALTO;
    const filas = a.rangos
      .map(
        (r) =>
          `<label class="hz-rango"><span class="n">${esc(r.nombre)}</span><b data-rango-texto="${esc(r.id)}">${esc(r.texto)}</b><input type="range" min="0" max="${RANGO_PASOS}" step="1" value="${Math.round(r.pos * RANGO_PASOS)}" data-rango="${esc(r.id)}" aria-label="${esc(`${r.nombre}: de ${r.min} a ${r.max}`)}"><i class="e">${esc(r.min)}</i><i class="e r">${esc(r.max)}</i></label>`,
      )
      .join("");
    return `<div class="hz-rangos" style="${box({ x: x0, y: top, w: x1 - x0, h: a.rangos.length * RANGO_ALTO })}">${filas}</div>`;
  }

  /** T82: after a range moved, its value in words and which fixed options are lit (a size that matches). */
  private pintarAjustes(a: PadAjustes): void {
    for (const r of a.rangos) {
      const b = this.el.querySelector(`[data-rango-texto="${CSS.escape(r.id)}"]`);
      if (b && b.textContent !== r.texto) b.textContent = r.texto;
    }
    for (const o of a.opciones) {
      const b = this.el.querySelector<HTMLElement>(`.hz-aj[data-v="${CSS.escape(o.id)}"]`);
      if (!b) continue;
      b.classList.toggle("on", o.on);
      b.setAttribute("aria-pressed", String(o.on));
    }
    const t = this.el.querySelector(".hz-todas");
    if (t && a.todas) t.classList.toggle("on", a.todas.on);
  }

  /** T74: a catalogue in its slot, round like the spells (an empty one, dimmed). */
  private catHtml(c: Catalogo, n: number, i: number, s: SpellSlot): string {
    const key = i < DIGITS.length ? ` (${DIGITS[i]!.slice(5)})` : "";
    return `<button class="hz-btn hz-cat${n ? "" : " vacio"}" data-hz="cat" data-v="${c.id}" style="${pos(s)}" aria-label="Catálogo «${c.nombre}» (${n}): ${esc(c.titulo)}${key}" title="${esc(c.titulo)}"><i class="ap-ico">${FILTRO_ICON[c.id]}</i><span${c.nombre.length > 8 ? ' class="l"' : ""}>${c.nombre}</span></button>`;
  }

  /** Each spell's cooldown and whether a state spell is on, a few times a second. */
  tick(): void {
    const g = this.g;
    if (!g) return;
    for (const [id, el] of this.slotEls) {
      const e = g.estado(id);
      // T82: the run button of a spell with ranges shows its cooldown, never lit (its options say what is on).
      const on = el.dataset.hz !== "ejecutar" && !!g.activo?.(id);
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

/** T82: the steps of a range input (its position, 0–1, ×1000) and the height of one range line, px. */
const RANGO_PASOS = 1000;
const RANGO_ALTO = 38;
const hex = (c: number) => `#${(c & 0xffffff).toString(16).padStart(6, "0")}`;
const r = (v: number) => Math.round(v * 10) / 10;
const pos = (s: { x: number; y: number; size: number }) => `left:${r(s.x - s.size / 2)}px;top:${r(s.y - s.size / 2)}px`;
const box = (b: { x: number; y: number; w: number; h: number }) => `left:${r(b.x)}px;top:${r(b.y)}px;width:${r(b.w)}px;height:${r(b.h)}px`;
