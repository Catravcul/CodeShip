/**
 * LOS HECHIZOS CON OPCIONES Y RANGES (T82; Berón 2026-12-11 18:19, D107: «varios hechizos son versiones más potentes de
 * otros… simplifícalos a un hechizo con personalización: un botón por opción, uno que selecciona todas y hace toggle, uno
 * de ejecución y, arriba de todos los botones, un range de extremo a extremo para la intensidad»). docs/design/grimorio.md
 * §Opciones y ranges.
 *
 * Puro. Cada hechizo personalizable tiene sus **ajustes** (`ajustesDe`): sus opciones (a quién, qué, dónde: se marcan y
 * desmarcan, o una sola en la Talla), y sus **ranges** (la intensidad, el alcance, el alto). Lo que la jugadora elige es
 * una `Eleccion`; `efectoDe` la convierte en el efecto en el mundo (domain/efectos.ts), que escala de verdad con el
 * valor: el radio de rastreo, cuánto se llena una necesidad, la talla exacta, la velocidad, el tamaño y el alcance de un
 * elemental. Lo que aprendió de cada especie (sus maneras, `Hechizo.opciones`) pone los **límites**: qué botones salen y
 * hasta dónde llega el range (la morsa enseña a rastrear animales a 30 m; la hechicera, el hechizo entero: D53).
 *
 * FICCIÓN (licencia de juego): los mínimos, los máximos y los redondeos son nuestros; los máximos salen de las maneras de
 * las especies (data/hechizos.ts), y los de la Talla, de `TALLAS` (domain/talla.ts).
 */
import { claseDe, type Cuida, type EfectoMundo } from "./efectos";
import type { Hechizo, OpcionHechizo } from "./grimorio";
import { ELEMENTALES, ELEMENTOS, type Elemento } from "./elementales";
import { TALLAS, TALLA_MAX_M, TALLA_MIN_M, TALLA_NATURAL } from "./talla";

export { claseDe };

/** Lo que mide un range: metros de alcance, el alto de una talla, un multiplicador o una fracción (0–1, en %). */
export type Unidad = "m" | "alto" | "x" | "%";

/** Un range: de `min` a `max` (logarítmico si `log`: el alcance y la talla, que van de centímetros a kilómetros). */
export interface Rango {
  readonly id: string;
  readonly nombre: string;
  readonly min: number;
  readonly max: number;
  readonly defecto: number;
  readonly unidad: Unidad;
  readonly log?: boolean;
}

/** Un botón de opción: se marca o se desmarca. `valores`, lo que pone en los ranges al elegirla (una talla fija). */
export interface OpcionAjuste {
  readonly id: string;
  readonly nombre: string;
  readonly nota?: string;
  /** Su estado natural (la talla humana): elegirla cancela el hechizo. */
  readonly natural?: boolean;
  readonly valores?: Readonly<Record<string, number>>;
  /** Hasta dónde llega el range con ella (Impulso: correr hasta ×1,8, nadar hasta ×2). */
  readonly max?: number;
}

export interface Ajustes {
  readonly opciones: readonly OpcionAjuste[];
  /** Varias a la vez (con «Todas»), o una sola (la Talla). */
  readonly multiple: boolean;
  readonly rangos: readonly Rango[];
  /** El nombre del botón de ejecución («Rastrear», «Lanzar», «Tomar»). */
  readonly ejecutar: string;
}

/** Lo que eligió: las opciones marcadas y el valor de cada range. */
export interface Eleccion {
  readonly marcadas: readonly string[];
  readonly valores: Readonly<Record<string, number>>;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const coma = (v: number) => String(v).replace(".", ",");

/** Un valor bonito: el alcance de 1 en 1 m (<100), de 10 en 10 (<1000), de 50 en 50; la talla, en cm o en décimas. */
function redondear(v: number, u: Unidad): number {
  const r = (x: number, p: number) => Math.round(x / p) * p;
  const fix = (x: number) => +x.toFixed(2);
  if (u === "m") return v < 100 ? r(v, 1) : v < 1000 ? r(v, 10) : r(v, 50);
  if (u === "alto") return fix(v < 1 ? r(v, 0.01) : v < 10 ? r(v, 0.1) : r(v, 1));
  if (u === "x") return fix(r(v, 0.05));
  return fix(r(v, 0.05));
}

/** Dónde está `v` en el range, de 0 (un extremo) a 1 (el otro). */
export function posicionDe(r: Rango, v: number): number {
  if (r.max <= r.min) return 1;
  const x = clamp(v, r.min, r.max);
  return r.log ? Math.log(x / r.min) / Math.log(r.max / r.min) : (x - r.min) / (r.max - r.min);
}

/** El valor del range en la posición `u` (0–1), redondeado y dentro de sus extremos (que se alcanzan exactos). */
export function valorEnPosicion(r: Rango, u: number): number {
  const p = clamp(u, 0, 1);
  if (p <= 0 || r.max <= r.min) return r.min;
  if (p >= 1) return r.max;
  const v = r.log ? r.min * (r.max / r.min) ** p : r.min + (r.max - r.min) * p;
  return clamp(redondear(v, r.unidad), r.min, r.max);
}

/** El valor en palabras («150 m», «1,2 km», «7 cm», «×1,6», «40 %»), sin cortarse en dos líneas. */
export function textoValor(r: Rango, v: number): string {
  const n = " ";
  if (r.unidad === "m") return v < 1000 ? `${Math.round(v)}${n}m` : `${coma(+(v / 1000).toFixed(2))}${n}km`;
  if (r.unidad === "alto") return v < 1 ? `${Math.round(v * 100)}${n}cm` : `${coma(+v.toFixed(1))}${n}m`;
  if (r.unidad === "x") return `×${coma(+v.toFixed(2))}`;
  return `${Math.round(v * 100)}${n}%`;
}

const marcables = (a: Ajustes) => a.opciones.filter((o) => !o.natural);
/** Las opciones fijas (las tallas) que coinciden con los valores de ahora. */
const presetsDe = (a: Ajustes, valores: Readonly<Record<string, number>>) =>
  a.opciones.filter((o) => o.valores && Object.entries(o.valores).every(([k, v]) => Math.abs((valores[k] ?? NaN) - v) < 1e-9)).map((o) => o.id);

/**
 * La elección al abrirlo: la de antes si sigue valiendo (sus marcadas que aún existen; sus valores dentro de los
 * extremos de ahora); si no, todas marcadas (o la fija de su valor) y cada range en su valor por defecto.
 */
export function eleccionInicial(a: Ajustes, previa?: Eleccion): Eleccion {
  const valores: Record<string, number> = {};
  for (const r of a.rangos) valores[r.id] = clamp(previa?.valores[r.id] ?? r.defecto, r.min, r.max);
  if (!a.multiple) return { marcadas: presetsDe(a, valores), valores };
  const ids = new Set(marcables(a).map((o) => o.id));
  return { marcadas: previa ? previa.marcadas.filter((m) => ids.has(m)) : [...ids], valores };
}

/** Pulsa una opción: con varias, se marca o se desmarca; con una sola, se elige (y pone sus valores en los ranges). */
export function marcar(a: Ajustes, e: Eleccion, id: string): Eleccion {
  const o = a.opciones.find((x) => x.id === id);
  if (!o || o.natural) return e;
  if (!a.multiple) {
    const valores = { ...e.valores };
    for (const r of a.rangos) if (o.valores?.[r.id] !== undefined) valores[r.id] = clamp(o.valores[r.id]!, r.min, r.max);
    return { marcadas: [id], valores };
  }
  const on = e.marcadas.includes(id);
  const set = new Set(on ? e.marcadas.filter((m) => m !== id) : [...e.marcadas, id]);
  return { ...e, marcadas: marcables(a).map((x) => x.id).filter((x) => set.has(x)) };
}

/** ¿Están todas marcadas? */
export function todasMarcadas(a: Ajustes, e: Eleccion): boolean {
  const ms = marcables(a);
  return ms.length > 0 && ms.every((o) => e.marcadas.includes(o.id));
}

/** «Todas»: las marca todas; si ya lo estaban, las desmarca (toggle). */
export function alternarTodas(a: Ajustes, e: Eleccion): Eleccion {
  return { ...e, marcadas: todasMarcadas(a, e) ? [] : marcables(a).map((o) => o.id) };
}

/** Mueve un range a la posición `u` (0–1). Con una sola opción, se queda marcada la fija que coincide (o ninguna). */
export function fijarPosicion(a: Ajustes, e: Eleccion, rango: string, u: number): Eleccion {
  const r = a.rangos.find((x) => x.id === rango);
  if (!r) return e;
  const valores = { ...e.valores, [rango]: valorEnPosicion(r, u) };
  return { marcadas: a.multiple ? e.marcadas : presetsDe(a, valores), valores };
}

// --- Los ajustes de cada hechizo -------------------------------------------------------------------------------------

const ALCANCE_MIN_M = 10;
const INTENSIDAD_CUIDAR = { min: 0.1, max: 1 } as const;
const PASO_MIN = 1.1;
const ELEMENTAL_RANGOS: readonly Rango[] = [
  { id: "intensidad", nombre: "Intensidad", min: 0.5, max: 2, defecto: 1, unidad: "x" },
  { id: "alcance", nombre: "Alcance", min: 10, max: 90, defecto: 40, unidad: "m" },
];
/**
 * D10 (Berón 2026-12-15): la Luz sale de sus ojos con los focos del submarino por defecto (×1 = sus 200 cd y sus 60 m,
 * adapters/three/limiting-factor.ts `FOCO`); de un cuarto a más del doble, y de 10 a 120 m (nuestro).
 */
const LUZ_RANGOS: readonly Rango[] = [
  { id: "intensidad", nombre: "Intensidad", min: 0.25, max: 2.5, defecto: 1, unidad: "x" },
  { id: "alcance", nombre: "Alcance", min: 10, max: 120, defecto: 60, unidad: "m" },
];
/** D10: la Ecovisión, de 20 m a 400 m (el delfín, ~113 m; el cachalote, cientos: domain/eco.ts), 150 por defecto (nuestro). */
const ECO_RANGOS: readonly Rango[] = [
  { id: "alcance", nombre: "Alcance", min: 20, max: 400, defecto: 150, unidad: "m", log: true },
  { id: "intensidad", nombre: "Intensidad", min: 0.5, max: 2, defecto: 1, unidad: "x" },
];
const NECESIDADES: readonly { id: Cuida; nombre: string; nota: string }[] = [
  { id: "calma", nombre: "Calma", nota: "estrés" },
  { id: "compania", nombre: "Compañía", nota: "soledad" },
  { id: "forma", nombre: "Salud", nota: "forma física" },
];
const metros = (m: number) => (m < 1 ? `${Math.round(m * 100)} cm` : `${coma(+m.toFixed(1))} m`);

/**
 * Los ajustes de un hechizo, o undefined si no tiene (Volar, el rumbo, el Cambio de forma: sus formas van en su
 * selector). `conocidas`: las maneras que sabe (con el hechizo entero o el magnate, todas); `especies`: las de los
 * animales que hay en la escena (un botón cada una en Rastrear).
 */
export function ajustesDe(h: Hechizo, conocidas: readonly OpcionHechizo[], especies: readonly string[] = []): Ajustes | undefined {
  const m = h.mundo;
  if (!m) return undefined;
  if (m.tipo === "revelar") {
    const rv = conocidas.flatMap((o) => (o.mundo?.tipo === "revelar" ? [o.mundo] : []));
    if (!rv.length) return undefined;
    const personas = rv.some((x) => x.que !== "animales");
    const animales = rv.some((x) => x.que !== "personas");
    const max = Math.max(...rv.map((x) => x.radioM));
    const sp = [...new Set(especies)].sort((a, b) => a.localeCompare(b, "es"));
    return {
      opciones: [
        ...(personas ? [{ id: "personas", nombre: "Personas", nota: "integrantes" }] : []),
        ...(animales ? (sp.length ? sp.map((s) => ({ id: `animal:${s}`, nombre: s, nota: "animal" })) : [{ id: "animales", nombre: "Animales", nota: "todos" }]) : []),
      ],
      multiple: true,
      rangos: [{ id: "alcance", nombre: "Alcance", min: Math.min(ALCANCE_MIN_M, max), max, defecto: Math.min(150, max), unidad: "m", log: true }],
      ejecutar: "Rastrear",
    };
  }
  if (m.tipo === "cuerpo") {
    const cs = conocidas.flatMap((o) => (o.mundo?.tipo === "cuerpo" ? [o.mundo] : []));
    if (!cs.length) return undefined;
    const paso = Math.max(1, ...cs.map((x) => x.paso ?? 1));
    const nado = Math.max(1, ...cs.map((x) => x.nado ?? 1));
    const max = Math.max(paso, nado);
    return {
      opciones: [...(paso > 1 ? [{ id: "correr", nombre: "Correr", nota: `hasta ×${coma(paso)}`, max: paso }] : []), ...(nado > 1 ? [{ id: "nadar", nombre: "Nadar", nota: `hasta ×${coma(nado)}`, max: nado }] : [])],
      multiple: true,
      rangos: [{ id: "intensidad", nombre: "Velocidad", min: Math.min(PASO_MIN, max), max, defecto: Math.min(1.4, max), unidad: "x" }],
      ejecutar: "Impulso",
    };
  }
  if (m.tipo === "cuidar") {
    const intensidad: Rango = { id: "intensidad", nombre: "Intensidad", ...INTENSIDAD_CUIDAR, defecto: 0.3, unidad: "%" };
    if (!h.opciones?.length) return { opciones: [], multiple: true, rangos: [{ ...intensidad, defecto: 0.4 }], ejecutar: h.nombre };
    const qs = new Set(conocidas.flatMap((o) => (o.mundo?.tipo === "cuidar" ? [o.mundo.que] : [])));
    if (!qs.size) return undefined;
    return { opciones: NECESIDADES.filter((n) => qs.has(n.id)).map(({ id, nombre, nota }) => ({ id, nombre, nota })), multiple: true, rangos: [intensidad], ejecutar: "Cuidar" };
  }
  if (m.tipo === "elemental") {
    const es = new Set(conocidas.flatMap((o) => (o.mundo?.tipo === "elemental" ? [o.mundo.elemento] : [])));
    if (!es.size) return undefined;
    const orden = conocidas.flatMap((o) => (o.mundo?.tipo === "elemental" ? [o.mundo.elemento] : []));
    return { opciones: [...new Set(orden)].filter((e) => ELEMENTOS.includes(e)).map((e) => ({ id: e, nombre: ELEMENTALES[e].nombre })), multiple: true, rangos: ELEMENTAL_RANGOS, ejecutar: "Lanzar" };
  }
  if (m.tipo === "luz") return { opciones: [], multiple: true, rangos: LUZ_RANGOS, ejecutar: "Encender" };
  if (m.tipo === "eco") return { opciones: [], multiple: true, rangos: ECO_RANGOS, ejecutar: "Escuchar" };
  if (m.tipo === "talla") {
    return {
      opciones: [
        { id: TALLA_NATURAL, nombre: "Humana", nota: "la tuya", natural: true },
        ...TALLAS.filter((t) => t.altoM !== undefined).map((t) => ({ id: t.id, nombre: t.nombre, nota: metros(t.altoM!), valores: { alto: +t.altoM!.toFixed(2) } })),
      ],
      multiple: false,
      rangos: [{ id: "alto", nombre: "Talla", min: TALLA_MIN_M, max: TALLA_MAX_M, defecto: +(TALLAS.find((t) => t.id === "gigante")?.altoM ?? 4.4).toFixed(2), unidad: "alto", log: true }],
      ejecutar: "Tomar",
    };
  }
  return undefined;
}

/**
 * El efecto en el mundo de lo que eligió (escala con sus ranges): Rastrear, el radio y a quién; Impulso, la velocidad
 * andando y nadando (cada una hasta su máximo); Cuidar y Nutrir, cuánto llena; Elemental, su tamaño y su alcance; Talla,
 * el alto exacto; D10: la Luz y la Ecovisión, su intensidad y su alcance. Sin ajustes, el suyo.
 */
export function efectoDe(h: Hechizo, a: Ajustes, e: Eleccion): EfectoMundo {
  const m = h.mundo;
  const v = (id: string) => e.valores[id] ?? a.rangos.find((r) => r.id === id)?.defecto ?? 1;
  if (!m) return { tipo: "medir", que: "aire" };
  if (m.tipo === "revelar") {
    const ps = e.marcadas.includes("personas");
    const an = e.marcadas.some((x) => x !== "personas");
    return { tipo: "revelar", que: ps && an ? "seres" : ps ? "personas" : "animales", radioM: v("alcance"), segundos: m.segundos, filtro: [...e.marcadas] };
  }
  if (m.tipo === "cuerpo") {
    const x = v("intensidad");
    const maxDe = (id: string) => a.opciones.find((o) => o.id === id)?.max ?? 1;
    const paso = e.marcadas.includes("correr") ? Math.min(x, maxDe("correr")) : 0;
    const nado = e.marcadas.includes("nadar") ? Math.min(x, maxDe("nadar")) : 0;
    return { tipo: "cuerpo", ...(paso > 1 ? { paso } : {}), ...(nado > 1 ? { nado } : {}), segundos: 20 };
  }
  if (m.tipo === "cuidar") {
    const ques = a.opciones.length ? (e.marcadas as Cuida[]) : [m.que];
    return { tipo: "cuidar", que: ques[0] ?? m.que, ques, cantidad: v("intensidad") };
  }
  if (m.tipo === "elemental") {
    const elementos = e.marcadas.filter((x): x is Elemento => (ELEMENTOS as readonly string[]).includes(x));
    return { tipo: "elemental", elemento: elementos[0] ?? m.elemento, elementos, intensidad: v("intensidad"), alcanceM: v("alcance") };
  }
  if (m.tipo === "talla") return { tipo: "talla", altoM: v("alto") };
  if (m.tipo === "luz") return { tipo: "luz", radioM: v("alcance"), intensidad: v("intensidad") };
  if (m.tipo === "eco") return { tipo: "eco", alcanceM: v("alcance"), intensidad: v("intensidad") };
  return m;
}

// --- Cuidar el cuerpo según la intensidad ---------------------------------------------------------------------------

/** Lo que un hechizo de cuidar puede llenar de un cuerpo (crew/domain/crew-member.ts `CrewMember` lo cumple). */
export interface CuerpoCuidable {
  readonly stress: number;
  readonly loneliness: number;
  readonly fitness: number;
  readonly satiety: number;
  /** Baja el estrés `x` (0–1). */
  calm(x: number): void;
  /** Baja la soledad `x`. */
  keepCompany(x: number): void;
  /** Sube la forma física `x`. */
  strengthen(x: number): void;
  /** Sube la saciedad `x` (hasta 1,2). */
  nourish(x: number): void;
}

/** Llena una necesidad en `cantidad` (0–1) y dice cómo estaba y cómo queda (el estrés, la soledad, la forma, la saciedad). */
export function cuidarCuerpo(c: CuerpoCuidable, que: Cuida, cantidad: number): { readonly antes: number; readonly despues: number } {
  const x = clamp(cantidad, 0, 1);
  const lee = () => (que === "calma" ? c.stress : que === "compania" ? c.loneliness : que === "forma" ? c.fitness : c.satiety);
  const antes = lee();
  if (que === "calma") c.calm(x);
  else if (que === "compania") c.keepCompany(x);
  else if (que === "forma") c.strengthen(x);
  else c.nourish(x);
  return { antes, despues: lee() };
}
