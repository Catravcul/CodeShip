/**
 * THE SPELLS ON THE PAD (T55, D50; Berón 2026-12-10 19:03: «es muy importante mostrar directamente la mayoría de
 * hechizos… también sirve la idea de tener selectores, y quizás se pueden colocar botones de tipo filtro»). Pure: which
 * group each spell goes in (the filter buttons), which filters to show, the page of spells that fits the slots, and the
 * short name under its icon. ui/spell-pad.ts draws it; ui/pad-layout.ts `spellLayout` says where.
 *
 * A thin layer over the grimorio (magia/domain/grimorio.ts `Hechizo` fits `PadHechizo`): a spell is in «Estado» when it
 * changes how she is until she casts it again (Talla, Volar, the form: D49, T54), or when the grimorio marks it so
 * (`estado`, T54); otherwise by what it does in the world (magia/domain/efectos.ts `EfectoMundo`).
 */

/** What the pad needs of a spell (a `Hechizo` fits). */
export interface PadHechizo {
  readonly id: string;
  readonly nombre: string;
  readonly efecto: string;
  /** What it does in the world (its `tipo` is enough). */
  readonly mundo?: { readonly tipo: string };
  /** T54: a state spell (on until cast again), whatever its `mundo`. */
  readonly estado?: boolean;
  /** T117 (D155): a passive spell (on for ever once learnt). */
  readonly pasivo?: boolean;
}

export type Grupo = "estado" | "pasivos" | "mundo" | "cuerpo" | "elementos";
/** @deprecated T66 (D69): no «Todos» any more (Berón 2026-12-11); a filter is a catalogue. */
export type FiltroId = Grupo;

/**
 * THE CATALOGUES (T66, D69; Berón 2026-12-11: «quitar la opción "todos" pues debemos estar preparados para tener cientos de
 * hechizos… utilizar los menú árbol»): the first level of the grimorio's tree menu (ui/menu-arbol.ts), round like the
 * spells, in one row. Each one opens its spells; a catalogue may get its own sub-catalogues later (`hijos`).
 */
export interface Catalogo {
  readonly id: Grupo;
  readonly nombre: string;
  readonly titulo: string;
  readonly hijos?: readonly Catalogo[];
}
export const CATALOGOS: readonly Catalogo[] = [
  { id: "estado", nombre: "Estado", titulo: "Hechizos de estado: Talla, Volar, la forma y la Luz; encendidos mientras duran, se apagan pulsándolos" },
  // T117 (D155): the passive ones (Abismo): learnt, on for ever; neither cast, nor paid, nor switched off.
  { id: "pasivos", nombre: "Pasivos", titulo: "Hechizos pasivos: una vez aprendidos, siempre activos (Abismo: respirar el agua, la presión y el frío del fondo); no se lanzan ni gastan energía" },
  { id: "mundo", nombre: "Mundo", titulo: "Ver y saber del mundo: revelar seres, medir el aire, el rumbo" },
  { id: "cuerpo", nombre: "Cuerpo", titulo: "Tu cuerpo: andar, nadar y trepar mejor, cuidarte" },
  { id: "elementos", nombre: "Elementos", titulo: "Los elementales: fuego, agua, aire y tierra" },
];
/** @deprecated T66: the catalogues. */
export const FILTROS = CATALOGOS;

const ESTADO = new Set(["talla", "volar", "forma"]);
const MUNDO = new Set(["revelar", "medir", "rumbo"]);

/** The group a spell goes in. */
export function grupoDe(h: PadHechizo): Grupo {
  const t = h.mundo?.tipo;
  if (h.pasivo) return "pasivos";
  if (h.estado || (t && ESTADO.has(t))) return "estado";
  if (t === "elemental") return "elementos";
  if (t && MUNDO.has(t)) return "mundo";
  return "cuerpo";
}

/** How many spells each catalogue holds (T66: every catalogue is shown always; an empty one, dimmed). */
export function cuentaPorCatalogo(hs: readonly PadHechizo[]): ReadonlyMap<Grupo, number> {
  const n = new Map<Grupo, number>(CATALOGOS.map((c) => [c.id, 0]));
  for (const h of hs) n.set(grupoDe(h), (n.get(grupoDe(h)) ?? 0) + 1);
  return n;
}

/** The spells of a catalogue, in the grimorio's order. */
export const delFiltro = (hs: readonly PadHechizo[], f: Grupo): readonly PadHechizo[] => hs.filter((h) => grupoDe(h) === f);

/**
 * The page of a list that fits `cap` slots (a catalogue's spells, a spell's choices): all of them when they fit;
 * otherwise the last slot turns into «Más» (the next page, round again) and each page holds `cap − 1`.
 */
export function paginar<T>(list: readonly T[], cap: number, page: number): { items: readonly T[]; pages: number; page: number; mas: boolean } {
  if (list.length <= cap) return { items: list, pages: 1, page: 0, mas: false };
  const per = Math.max(1, cap - 1);
  const pages = Math.ceil(list.length / per);
  const p = Math.min(Math.max(0, page), pages - 1);
  return { items: list.slice(p * per, (p + 1) * per), pages, page: p, mas: true };
}
/**
 * T82 (Berón 2026-12-11 18:19, D106: «al paginar y llegar a una página con menos hechizos que slots, no se muestran los
 * slots vacíos»): the slots left free on a page (shown dimmed, «sin asignar»): after `fijo` («Volver») and the page's
 * items, up to the last slot, or up to «Más» when it is there (the last slot is «Más» on every page, the last included).
 */
export function libres(items: number, fijo: number, total: number, mas: boolean): number[] {
  const out: number[] = [];
  for (let i = fijo + items; i < total - (mas ? 1 : 0); i++) out.push(i);
  return out;
}

/** The page of a catalogue's spells. */
export const pagina = (hs: readonly PadHechizo[], f: Grupo, cap: number, page: number) => paginar(delFiltro(hs, f), cap, page);

/** First words that say nothing alone: the last one says more («Cambio de forma» → «Forma»). */
const VAGAS = new Set(["Cambio"]);
/** The name under the icon: whole when it is short, else its first word («Lectura del cuerpo» → «Lectura»). */
export function corto(nombre: string): string {
  if (nombre.length <= 11) return nombre;
  const ws = nombre.split(/\s+/);
  const w = VAGAS.has(ws[0]!) ? ws[ws.length - 1]! : ws[0]!;
  return w.charAt(0).toUpperCase() + w.slice(1);
}

/**
 * T56 (D54): the energy bar's words: how much there is, when it is full and how her body paces it (eating fills it
 * faster). Pure.
 */
export function textoEnergia(r: { readonly fraccion: number; readonly ritmo: number; readonly llenaEnS: number }): { readonly pct: string; readonly cuando: string; readonly ritmo: string } {
  const pct = `${Math.round(Math.min(1, Math.max(0, r.fraccion)) * 100)} %`;
  const cuando = r.fraccion >= 0.995 ? "llena" : Number.isFinite(r.llenaEnS) ? `llena en ${Math.ceil(r.llenaEnS)} s` : "no se recarga";
  const x = (Math.round(r.ritmo * 10) / 10).toString().replace(".", ",");
  const ritmo = r.ritmo >= 1.9 ? `bien comida ×${x}` : r.ritmo < 0.9 ? `con hambre ×${x}: come` : `×${x}: comer la acelera`;
  return { pct, cuando, ritmo };
}

/** One choice of a spell's selector (T54: the forms of «Cambio de forma»). */
export interface PadOpcion {
  readonly id: string;
  readonly nombre: string;
  /** Its drawing (SVG), if any. */
  readonly icon?: string;
  /** The one she has now (lit). */
  readonly actual?: boolean;
  /** Her own (T54: the natural form; choosing it puts the spell out). */
  readonly natural?: boolean;
  /** Two colours to tell it at a glance (T54: a form's, its species'). */
  readonly colores?: readonly [number, number];
  /** What its button says, when not just its name (T54: «Humana: vuelves a tu forma»). */
  readonly etiqueta?: string;
  /** T56: two words under its name (what it reaches: «animales · 30 m»; a size: «4,4 m»). */
  readonly nota?: string;
  /** A longer name, read aloud. */
  readonly aria?: string;
  /** T78 (D99): its group (`PadGrimorio.grupos`): the choices of one group go one level down the tree. */
  readonly grupo?: string;
}

/** T78: a group of a spell's choices (the forms: Insectos, Tierra, Agua, Alturas), a node of the tree menu. */
export interface PadGrupo {
  readonly id: string;
  readonly nombre: string;
  readonly titulo: string;
}

/**
 * What the pad needs of a level's grimorio (magia/domain/grimorio.ts; src/grimorio-jugadora.ts `pad()`): the spells she
 * knows, each one's cooldown, the magic energy left, casting one; and, for the spells mode (T55), which state spells are
 * on now and which spells open a selector.
 */
export interface PadGrimorio {
  conocidos(): readonly PadHechizo[];
  /** What is left of its cooldown (1 just cast, 0 ready), the seconds, and whether it can be cast now. */
  estado(id: string): { readonly fraccion: number; readonly falta: number; readonly listo: boolean };
  energia(): number;
  /**
   * T56 (D54: «no la veo y tampoco sé cómo se recarga»): the energy read whole for its bar: the share, her body's pace
   * (well fed, ×2; hungry, ×0,25) and the seconds until it is full.
   */
  recarga?(): { readonly fraccion: number; readonly ritmo: number; readonly llenaEnS: number };
  /** T56: what a spell costs (0–1), to mark it on the bar. */
  coste?(id: string): number;
  /** Cast it (with the choice of its selector, if it has one). */
  lanzar(id: string, opcion?: string): void;
  /** Opened or closed (the level may say so). */
  abierto?(on: boolean): void;
  /** T55 (D49): is this state spell on now (flying, grown, in another form)? Its button stays lit while it is. */
  activo?(id: string): boolean;
  /** T55 (T54): the choices of a spell that opens a selector (the forms); undefined or empty: it is cast straight away. */
  opciones?(id: string): readonly PadOpcion[] | undefined;
  /** T54: choose one of them (a form; the natural one puts the spell out); without it, `lanzar(id, opcion)`. */
  elegir?(id: string, opcion: string): void;
  /** T78 (D99): the groups of a spell's choices, in order; without them, all its choices in one level. */
  grupos?(id: string): readonly PadGrupo[] | undefined;
  /** T78 (D102): the «Formación» window (the spells as a tree of what leads to what); without it, no slot for it. */
  formacion?(): void;
  /**
   * T82 (D107): a spell with options and ranges (Rastrear, Impulso, Cuidar, Nutrir, Elemental, Talla): what its level
   * shows; undefined, it has none (it is cast straight away, or opens `opciones`).
   */
  ajustes?(id: string): PadAjustes | undefined;
  /** T82: an option tapped (on/off), «Todas» (toggle), or a range moved to `pos` (0–1): what the level shows now. */
  ajustar?(id: string, a: AjusteToque): PadAjustes | undefined;
  /** T82: the run button: cast it with what is chosen. */
  ejecutar?(id: string): void;
}

/** T82 (D107): one option button of a spell with ranges (on when marked). */
export interface PadAjusteOpcion {
  readonly id: string;
  readonly nombre: string;
  readonly nota?: string;
  readonly on: boolean;
  /** Its natural state (the human size): it puts the spell out. */
  readonly natural?: boolean;
  readonly icon?: string;
}
/** T82: one range, from end to end above the slots: where it is (0–1) and its value in words. */
export interface PadRango {
  readonly id: string;
  readonly nombre: string;
  readonly pos: number;
  readonly texto: string;
  readonly min: string;
  readonly max: string;
}
export interface PadAjustes {
  readonly opciones: readonly PadAjusteOpcion[];
  /** «Todas» (with several options that can go together): on when all are marked. */
  readonly todas?: { readonly on: boolean };
  readonly rangos: readonly PadRango[];
  /** The run button's name («Rastrear», «Lanzar», «Tomar») and two words under it. */
  readonly ejecutar: { readonly nombre: string; readonly nota?: string };
}
export type AjusteToque = { readonly k: "opcion"; readonly v: string } | { readonly k: "todas" } | { readonly k: "rango"; readonly v: string; readonly pos: number };

/** T82: one slot of a spell's ranges level: the run button, «Todas», or an option. */
export type ItemAjuste = { readonly k: "ejecutar" } | { readonly k: "todas"; readonly on: boolean } | { readonly k: "ajuste"; readonly o: PadAjusteOpcion };

/**
 * T82 (D107): the slots of a spell with ranges, after «Volver»: the run button first (always on the first page), then
 * «Todas» (when there is more than one option that goes together), then one per option.
 */
export function filaAjustes(a: PadAjustes): readonly ItemAjuste[] {
  return [{ k: "ejecutar" }, ...(a.todas && a.opciones.filter((o) => !o.natural).length > 1 ? [{ k: "todas" as const, on: a.todas.on }] : []), ...a.opciones.map((o) => ({ k: "ajuste" as const, o }))];
}

/** T78: one item of a spell's choices level: a choice, or a group of them (lit when it holds the one she has). */
export type ItemOpcion = { readonly k: "opcion"; readonly o: PadOpcion } | { readonly k: "grupo"; readonly g: PadGrupo; readonly actual: boolean };

/**
 * T78 (D99: the forms of «Cambio de forma» are now ~90): a spell's choices as a level of the tree menu. With groups and
 * none chosen, the loose choices (her natural form) then one node per group that has any; inside a group, its choices.
 * A group that no longer exists, the first level.
 */
export function filaOpciones(ops: readonly PadOpcion[], grupos: readonly PadGrupo[] | undefined, grupo: string | undefined): readonly ItemOpcion[] {
  if (!grupos?.length) return ops.map((o) => ({ k: "opcion" as const, o }));
  if (grupo && grupos.some((g) => g.id === grupo)) return ops.filter((o) => o.grupo === grupo).map((o) => ({ k: "opcion" as const, o }));
  return [
    ...ops.filter((o) => !o.grupo || !grupos.some((g) => g.id === o.grupo)).map((o) => ({ k: "opcion" as const, o })),
    ...grupos.filter((g) => ops.some((o) => o.grupo === g.id)).map((g) => ({ k: "grupo" as const, g, actual: ops.some((o) => o.grupo === g.id && !!o.actual) })),
  ];
}
