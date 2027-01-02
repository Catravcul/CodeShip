import { SIC_CANALES, SIC_EJERCICIOS, SIC_PAGINAS, type EjercicioDato, type FaseDato, type PaginaDato } from "../data/sic-datos";

/**
 * LOS MANDOS CORPORALES SIC (Berón 2026-12-30: la carpeta de hielo «contiene información para crear juegos/simulaciones
 * que incluyen nuevos mandos»; cast-love/earth/ice/Centro-Entrenamiento-Polar/plantillas/yoga-SIC: en desarrollo,
 * «0.1-propuesta», pendiente de sus pruebas de alcance; docs/design/sic-yoga.md). Ella mueve su cuerpo canal a canal,
 * con un mando por canal, en páginas de 8 mandos (pantalla horizontal) o de 6 (vertical): 84 canales. Su contrato
 * (data/sic-datos.ts `SIC_CONTRATO`): un canal por mando; sin macros de postura ni encaje; al soltar, el canal se queda
 * donde llegó; cambiar de página conserva los objetivos; la respiración va sola al cancelar.
 *
 * Aquí, la sesión: los objetivos de cada canal (una componente por grado, de −1 a 1; 0: como está de pie), qué plano
 * de cada canal lleva su mando, la página de cada pantalla, el ejercicio y su fase, y el paso del ciclo de aprendizaje.
 * Los ejercicios (data/sic-datos.ts `SIC_EJERCICIOS`): el de ejemplo y los de pie de Mysore que la carpeta va ganando,
 * cada uno enlazado con el siguiente; elegir otro no mueve su cuerpo (sin encaje de postura: sigue donde ella lo dejó).
 *
 * Nuestro (el documento lo deja pendiente: «joint-specific axes and limits», «define per joint after rig validation»):
 * el reparto de los ejes de un canal en su mando (arriba y abajo, su primer grado; a los lados, el segundo; los
 * siguientes, en otro plano del mismo mando), unir en un grado los ejes opuestos de un mismo giro, y la velocidad.
 */
export type Orientacion = "horizontal" | "vertical";
export type PasoCiclo = (typeof CICLO)[number];
/** The learning cycle of the SIC dossier (earth/ice: «tarea → inspección → preparación → acción → señal → interpretación → restablecimiento»). */
export const CICLO = ["tarea", "inspección", "preparación", "acción", "señal", "interpretación", "restablecimiento"] as const;

export interface SesionSic {
  /** Each moved channel's target: a component per degree, −1…1. */
  readonly objetivos: Readonly<Record<string, readonly number[]>>;
  /** Which pair of its degrees a channel's pad drives now (0: the first two). */
  readonly plano: Readonly<Record<string, number>>;
  readonly pagina: Readonly<Record<Orientacion, number>>;
  /** Which exercise (its place in data/sic-datos.ts `SIC_EJERCICIOS`), and its phase. */
  readonly ejercicio: number;
  readonly fase: number;
  readonly respira: "automatica" | "manual";
  /** The channels she has moved in this phase. */
  readonly movidos: readonly string[];
  readonly paso: PasoCiclo;
}

/** How fast a pad held to its edge takes its channel: from as she stands to its end in this many seconds (ours). */
export const RECORRIDO_S = 1.25;

const CANAL = new Map(SIC_CANALES.map((c) => [c.id, c]));
/** The two ways of one turn (the documents list them as two axes). */
const OPUESTOS: readonly (readonly [string, string])[] = [["flexión", "extensión"], ["pronación", "supinación"], ["dorsiflexión", "flexión plantar"]];

const GRADOS = new Map<string, readonly string[]>();
/** A channel's degrees, in its document's order: each axis, the two ways of one turn as one. */
export function gradosDe(id: string): readonly string[] {
  let g = GRADOS.get(id);
  if (!g) {
    const c = CANAL.get(id);
    if (!c) throw new Error(`SIC: no hay canal ${id}`);
    const out: string[] = [];
    for (const e of c.ejes) {
      const par = OPUESTOS.find(([, b]) => b === e && c.ejes.includes(OPUESTOS.find(([, q]) => q === e)![0]));
      if (par) continue; // (said with its opposite)
      const con = OPUESTOS.find(([a, b]) => a === e && c.ejes.includes(b));
      out.push(con ? `${con[0]} ↔ ${con[1]}` : e);
    }
    GRADOS.set(id, (g = out));
  }
  return g;
}
/** How many planes its pad has (two degrees a plane). */
export const planosDe = (id: string): number => Math.ceil(gradosDe(id).length / 2);

const PARTE: Readonly<Record<string, string>> = {
  root: "Raíz", pelvis: "Pelvis", lumbar: "Lumbar", thorax: "Tórax", cervical: "Cervical", head: "Cabeza", eyes: "Mirada", jaw: "Mandíbula", lips: "Labios", tongue: "Lengua", larynx: "Laringe",
  scapula: "Escápula", shoulder: "Hombro", elbow: "Codo", forearm: "Antebrazo", wrist: "Muñeca", palm: "Palma", thumb: "Pulgar", hip: "Cadera", knee: "Rodilla", ankle: "Tobillo", foot: "Pie",
  index: "Índice", middle: "Medio", ring: "Anular", little: "Meñique", diaphragm: "diafragma", abdomen: "abdomen",
};
/** Its name on its pad, as the document's sheet writes them («Escápula L»). */
export function nombreCanal(id: string): string {
  const p = id.split(".");
  if (p[0] === "breath") return `Respiración ${p[1] === "thorax" ? "tórax" : PARTE[p[1]!]}`;
  if (p[0] === "digit") return `${PARTE[p[2]!]} ${p[1]} ${p[3]}`;
  if (p[0] === "toe") return `Dedo pie ${p[2]} ${p[1]} ${p[3]}`;
  return [PARTE[p[0]!] ?? p[0], ...p.slice(1)].join(" ");
}

export const paginasDe = (o: Orientacion): readonly PaginaDato[] => SIC_PAGINAS[o];
/** The page a channel's pad is on. */
export const paginaDeCanal = (o: Orientacion, id: string): number => SIC_PAGINAS[o].findIndex((p) => p.canales.includes(id));

export const nuevaSesion = (): SesionSic => ({ objetivos: {}, plano: {}, pagina: { horizontal: 0, vertical: 0 }, ejercicio: 0, fase: 0, respira: "automatica", movidos: [], paso: "tarea" });

/** The exercise she is in, and its phase. */
export const ejercicioDe = (s: SesionSic): EjercicioDato => SIC_EJERCICIOS[s.ejercicio]!;
export const faseDe = (s: SesionSic): FaseDato => ejercicioDe(s).fases[s.fase]!;

/**
 * Another exercise, from its first phase: her body stays as she left it (no pose is snapped; the standing ones hand over to
 * each other as they are), and so do her pages. The one she is in already: nothing changes.
 */
export function elegirEjercicio(s: SesionSic, i: number): SesionSic {
  const n = SIC_EJERCICIOS.length;
  const ejercicio = ((Math.trunc(i) % n) + n) % n;
  return ejercicio === s.ejercicio ? s : { ...s, ejercicio, fase: 0, movidos: [], paso: "tarea" };
}

const tope = (v: number): number => Math.max(-1, Math.min(1, v));
const esRespiracion = (id: string): boolean => id.startsWith("breath.");

/**
 * Her pad for `id` held at (x, y) for `dt` seconds (each −1…1: right and up): its channel goes that way, and no other
 * does. Up and down, the first degree of its plane; across, the second.
 */
export function mover(s: SesionSic, id: string, x: number, y: number, dt: number): SesionSic {
  const g = gradosDe(id);
  const k = (s.plano[id] ?? 0) * 2;
  const v = [...(s.objetivos[id] ?? g.map(() => 0))];
  v[k] = tope(v[k]! + (tope(y) * dt) / RECORRIDO_S);
  if (k + 1 < g.length) v[k + 1] = tope(v[k + 1]! + (tope(x) * dt) / RECORRIDO_S);
  const deFase = faseDe(s).canales.includes(id);
  return {
    ...s,
    objetivos: { ...s.objetivos, [id]: v },
    respira: esRespiracion(id) ? "manual" : s.respira,
    movidos: deFase && !s.movidos.includes(id) ? [...s.movidos, id] : s.movidos,
    paso: "acción",
  };
}

/** Her finger leaves the pad: the channel stays where it got to; what she did is there to read. */
export const soltar = (s: SesionSic, _id: string): SesionSic => ({ ...s, paso: "señal" });

/** The next pair of degrees of its pad (round again to the first). */
export const cambiarPlano = (s: SesionSic, id: string): SesionSic => ({ ...s, plano: { ...s.plano, [id]: ((s.plano[id] ?? 0) + 1) % planosDe(id) } });

export const irAPagina = (s: SesionSic, o: Orientacion, i: number): SesionSic => {
  const n = SIC_PAGINAS[o].length;
  return { ...s, pagina: { ...s.pagina, [o]: ((i % n) + n) % n }, paso: "preparación" };
};
/** The screen turned from `de` to `a`: she stays with the joints she was on (the page of `a` that holds the first channel of her page of `de`). Not a step of hers. */
export function alGirar(s: SesionSic, de: Orientacion, a: Orientacion): SesionSic {
  const canal = SIC_PAGINAS[de][s.pagina[de]]?.canales.find((c) => c !== null);
  const i = canal ? paginaDeCanal(a, canal) : -1;
  return i < 0 || de === a ? s : { ...s, pagina: { ...s.pagina, [a]: i } };
}
export const pasarPagina = (s: SesionSic, o: Orientacion, d: number): SesionSic => irAPagina(s, o, s.pagina[o] + d);

/** A channel, or all, back to as she stands; her breathing, on its own again if it was one of its channels (or all). */
export function restablecer(s: SesionSic, id?: string): SesionSic {
  if (id === undefined) return { ...s, objetivos: {}, respira: "automatica", movidos: [], paso: "restablecimiento" };
  const { [id]: _fuera, ...resto } = s.objetivos;
  return { ...s, objetivos: resto, respira: esRespiracion(id) ? (Object.keys(resto).some(esRespiracion) ? "manual" : "automatica") : s.respira, movidos: s.movidos.filter((q) => q !== id), paso: "restablecimiento" };
}

/** Her breath at `t` seconds: on its own, a slow tide (a breath every 5 s: ours); hers, where she left each of its channels. */
export function respiracion(s: SesionSic, t: number): { readonly torax: number; readonly diafragma: number; readonly abdomen: number } {
  if (s.respira === "automatica") {
    const f = Math.sin((t / 5) * Math.PI * 2);
    return { torax: 0.5 * f, diafragma: 0.6 * f, abdomen: 0.4 * Math.sin((t / 5) * Math.PI * 2 - 0.5) };
  }
  const de = (id: string): number => s.objetivos[id]?.[0] ?? 0;
  return { torax: de("breath.thorax.virtual"), diafragma: de("breath.diaphragm.virtual"), abdomen: de("breath.abdomen.virtual") };
}

/** To the next phase or the one before: hers to say (its condition is an instructor's, not authored yet). What she reached stays. */
export function avanzarFase(s: SesionSic, d: number): SesionSic {
  const fase = Math.max(0, Math.min(ejercicioDe(s).fases.length - 1, s.fase + d));
  // (At either end there is no other phase: the one she is in keeps what she did in it.)
  return fase === s.fase ? s : { ...s, fase, movidos: [], paso: "tarea" };
}

/** What she did, or looks at (the cycle's steps that are not a pad's). */
export const conEvento = (s: SesionSic, e: "mira" | "revisa"): SesionSic => ({ ...s, paso: e === "mira" ? "inspección" : "interpretación" });

/** The signal: of this phase's channels, which she has moved and which not yet. */
export function senal(s: SesionSic): { readonly fase: string; readonly nombre: string; readonly movidos: readonly string[]; readonly pendientes: readonly string[] } {
  const f = faseDe(s);
  return { fase: f.id, nombre: f.nombre, movidos: s.movidos, pendientes: f.canales.filter((c) => !s.movidos.includes(c)) };
}

/**
 * What it means: nothing is «fitted» without targets, and no exercise has any yet (null: «pendiente o no evaluable; no
 * equivale a encajado», `SIC_NULO`): it says what an instructor has yet to author.
 */
export function interpretar(s: SesionSic): { readonly evaluable: boolean; readonly encajado: boolean; readonly texto: string } {
  const f = faseDe(s);
  const n = senal(s);
  if (f.objetivos === null)
    return { evaluable: false, encajado: false, texto: `Fase ${f.id} (${f.nombre}): ${n.movidos.length} de ${f.canales.length} canales movidos. Sin evaluar: sus objetivos son de un instructor y están por escribir (${f.avanza ?? "su condición para avanzar, también"}).` };
  return { evaluable: true, encajado: false, texto: `Fase ${f.id} (${f.nombre}): con objetivos, por comparar.` };
}
