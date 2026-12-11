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
}

export type Grupo = "estado" | "mundo" | "cuerpo" | "elementos";
export type FiltroId = "todos" | Grupo;

/** The filter buttons, in their order: what each shows, in a word and in a sentence. */
export const FILTROS: readonly { readonly id: FiltroId; readonly nombre: string; readonly titulo: string }[] = [
  { id: "todos", nombre: "Todos", titulo: "Todos tus hechizos" },
  { id: "estado", nombre: "Estado", titulo: "Hechizos de estado: Talla, Volar, la forma; encendidos mientras duran, se apagan pulsándolos" },
  { id: "mundo", nombre: "Mundo", titulo: "Ver y saber del mundo: revelar seres, medir el aire, el rumbo" },
  { id: "cuerpo", nombre: "Cuerpo", titulo: "Tu cuerpo: andar, nadar y trepar mejor, cuidarte" },
  { id: "elementos", nombre: "Elementos", titulo: "Los elementales: fuego, agua, aire y tierra" },
];

const ESTADO = new Set(["talla", "volar", "forma"]);
const MUNDO = new Set(["revelar", "medir", "rumbo"]);

/** The group a spell goes in. */
export function grupoDe(h: PadHechizo): Grupo {
  const t = h.mundo?.tipo;
  if (h.estado || (t && ESTADO.has(t))) return "estado";
  if (t === "elemental") return "elementos";
  if (t && MUNDO.has(t)) return "mundo";
  return "cuerpo";
}

/** The filters worth showing: «Todos» and each group with a spell; none when everything is in one group. */
export function filtrosCon(hs: readonly PadHechizo[]): FiltroId[] {
  const hay = new Set(hs.map(grupoDe));
  if (hay.size < 2) return [];
  return FILTROS.filter((f) => f.id === "todos" || hay.has(f.id as Grupo)).map((f) => f.id);
}

/** The spells of a filter. */
export const delFiltro = (hs: readonly PadHechizo[], f: FiltroId): readonly PadHechizo[] => (f === "todos" ? hs : hs.filter((h) => grupoDe(h) === f));

/**
 * The page of a filter that fits `cap` slots: all of them when they fit; otherwise the last slot turns into «Más» (the
 * next page, round again) and each page holds `cap − 1`.
 */
export function pagina(hs: readonly PadHechizo[], f: FiltroId, cap: number, page: number): { items: readonly PadHechizo[]; pages: number; page: number; mas: boolean } {
  const list = delFiltro(hs, f);
  if (list.length <= cap) return { items: list, pages: 1, page: 0, mas: false };
  const per = Math.max(1, cap - 1);
  const pages = Math.ceil(list.length / per);
  const p = Math.min(Math.max(0, page), pages - 1);
  return { items: list.slice(p * per, (p + 1) * per), pages, page: p, mas: true };
}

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
}
