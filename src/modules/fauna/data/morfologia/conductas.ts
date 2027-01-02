import type { Fuente, GestoId, V3 } from "./tipos";

/**
 * LAS CONDUCTAS DE CADA ESPECIE (T18; Berón 2026-12-07: «sería ideal que la galería muestre más comportamientos del
 * animal, como es de madre, cómo se defiende, cómo ataca, cómo interactúa con otros de la misma especie, cómo pone huevos
 * o da a luz, cómo duerme, cómo caza, cómo construye el nido, cómo nace, fases de metamorfosis… serían animaciones que
 * incorporarían a más individuos»; docs/design/morfologia.md §Conductas).
 *
 * Cada conducta es una escena corta que se repite: su REPARTO (la madre y sus crías, la pareja, el grupo, la presa o el
 * depredador de otra especie, la planta, el nido o el huevo) y, para cada actor, una SECUENCIA de pasos en el tiempo
 * (qué hace, dónde está, hacia dónde mira, de qué tamaño es). Las medidas van en largos del protagonista (el adulto de
 * la especie = 1), así que las escalas relativas son las reales: una osa recién parida y su cría de 30 cm; una abeja y
 * el avispón que la caza. Cada conducta lleva su fuente con etiqueta (real o supuesto), como las medidas de la librería.
 */

export type Categoria =
  | "crianza"
  | "defensa"
  | "caza"
  | "social"
  | "reproduccion"
  | "sueno"
  | "nido"
  | "nacimiento"
  | "metamorfosis"
  | "alimentacion";

/** Las categorías en el orden de los filtros, con su nombre. */
export const CATEGORIAS: readonly { readonly id: Categoria; readonly nombre: string; readonly que: string }[] = [
  { id: "crianza", nombre: "Crianza", que: "de madre o de padre: amamantar, alimentar, proteger, enseñar" },
  { id: "defensa", nombre: "Defensa", que: "cómo se defiende" },
  { id: "caza", nombre: "Caza", que: "cómo ataca y caza" },
  { id: "social", nombre: "Social", que: "con otros de su especie: cortejo, juego, rivalidad, cooperación" },
  { id: "reproduccion", nombre: "Puesta y parto", que: "cómo pone huevos o da a luz" },
  { id: "sueno", nombre: "Sueño", que: "cómo duerme o descansa" },
  { id: "nido", nombre: "Nido y refugio", que: "cómo construye el nido, la guarida o su refugio" },
  { id: "nacimiento", nombre: "Nacimiento", que: "cómo nace o eclosiona" },
  { id: "metamorfosis", nombre: "Metamorfosis", que: "sus fases: huevo, larva o ninfa, pupa, adulto" },
  { id: "alimentacion", nombre: "Alimentación", que: "qué come: plantas, flores u otros animales" },
];
export const CATEGORIA = (id: Categoria): (typeof CATEGORIAS)[number] => CATEGORIAS.find((c) => c.id === id)!;

/** Qué papel tiene cada individuo o cosa en la escena. */
export type Papel =
  | "adulto"
  | "madre"
  | "padre"
  | "cria"
  | "pareja"
  | "grupo"
  | "rival"
  | "presa"
  | "depredador"
  | "otra-especie"
  | "planta"
  | "nido"
  | "huevo"
  | "fase";

/** Los papeles que son de la misma especie que el protagonista. */
export const PAPELES_ESPECIE: ReadonlySet<Papel> = new Set(["adulto", "madre", "padre", "cria", "pareja", "grupo", "rival"]);

/**
 * Lo que no es una especie de la librería: accesorios simples (el nido, el huevo, la guarida, la flor, el agujero en el
 * hielo, la presa que no tiene esqueleto) y las formas mínimas de las fases (larva, oruga, ninfa, pupa, crisálida),
 * que T19a hará a detalle (`insecto-fases.ts`).
 */
export type Forma =
  | "huevo"
  | "huevos"
  | "racimo-huevos"
  | "huevo-tallo"
  | "ooteca"
  | "capsula-huevos"
  | "nido-piedras"
  | "nido-papel"
  | "celda"
  | "panal"
  | "vasija-miel"
  | "guarida-nieve"
  | "cueva"
  | "agujero-hielo"
  | "tempano"
  | "ola"
  | "flor"
  | "planta"
  | "hierba"
  | "fruta"
  | "pulgones"
  | "pez"
  | "banco-peces"
  | "kril"
  | "burbujas"
  | "barro"
  | "cangrejo"
  | "carrona"
  | "estiercol"
  | "tinta"
  | "aceite"
  | "larva"
  | "oruga"
  | "ninfa"
  | "pupa"
  | "crisalida"
  | "exuvia"
  | "nieve"
  | "pagalo"
  // T20: los accesorios de las especies de T19a/b.
  | "morena"
  | "risco"
  | "madriguera"
  | "almiar"
  | "hueso"
  | "carcasa"
  | "nido-palos"
  | "nido-hierba"
  | "piedra"
  | "almejas"
  | "arbol"
  // SM4b: la acacia de copa plana de la sabana, con una rama gruesa a media altura (la del leopardo).
  | "acacia"
  | "enjambre"
  | "liquen";

/** Las formas de las fases de los insectos: mínimas hasta T19a. */
export const FORMAS_MINIMAS: ReadonlySet<Forma> = new Set(["larva", "oruga", "ninfa", "pupa", "crisalida", "exuvia"]);

/**
 * Qué hace un actor. Los gestos de la librería (`gestos.ts`) y las acciones de las conductas (`conductas-poses.ts`):
 * dormir, tumbarse a amamantar, mamar, excavar, morder, erguirse, luchar, saltar fuera del agua, golpear con la cola,
 * danzar, vibrar, poner huevos, acicalarse, incubar, escupir aceite, amenazar, quedarse quieto; y (T20) embestir con
 * la cabeza baja (las cabras y el buey almizclero chocan los cuernos) y abalanzarse en arco (el zorro que cae de cabeza
 * en la nieve). Las cosas (formas)
 * hacen lo suyo: quieto, latir, abrirse (eclosionar), retorcerse, ondear, nadar, crecer.
 */
export type AccionExtra =
  | "dormir"
  | "tumbado"
  | "mamar"
  | "excavar"
  | "morder"
  | "erguido"
  | "luchar"
  | "saltar"
  | "coletazo"
  | "danzar"
  | "vibrar"
  | "poner"
  | "acicalar"
  | "incubar"
  | "escupir"
  | "amenaza"
  | "quieto"
  | "embestir"
  | "abalanzarse";
export type AccionForma = "quieto" | "latir" | "abrir" | "retorcerse" | "ondear" | "nadar";
export type Accion = GestoId | AccionExtra | AccionForma;

export const ACCIONES_EXTRA: readonly AccionExtra[] = ["dormir", "tumbado", "mamar", "excavar", "morder", "erguido", "luchar", "saltar", "coletazo", "danzar", "vibrar", "poner", "acicalar", "incubar", "escupir", "amenaza", "quieto", "embestir", "abalanzarse"];
export const ACCIONES_FORMA: readonly AccionForma[] = ["quieto", "latir", "abrir", "retorcerse", "ondear", "nadar"];

/** Un paso de la secuencia de un actor: desde `t` hace esto; posición, rumbo y tamaño se interpolan hasta el siguiente. */
export interface Paso {
  /** Segundos desde el inicio de la conducta. */
  readonly t: number;
  readonly hace?: Accion;
  /** Dónde (en largos del protagonista): x a la derecha, y arriba (altura sobre el suelo o el fondo), z adelante. */
  readonly en?: V3;
  /** Hacia dónde mira (rad; 0 = +z, π/2 = +x). */
  readonly rumbo?: number;
  /** Cabeceo y balanceo del cuerpo entero (rad): de lado al amamantar, de cabeza al bucear. */
  readonly pitch?: number;
  readonly roll?: number;
  /** Multiplica su tamaño (crecer, encogerse). */
  readonly escala?: number;
  readonly visible?: boolean;
}

export interface Actor {
  readonly id: string;
  readonly papel: Papel;
  /** Una especie de la librería (por defecto, la de la conducta)… */
  readonly especie?: string;
  /** …o una forma simple. */
  readonly forma?: Forma;
  /** Su tamaño en largos del protagonista. Por defecto: 1 si es de su especie, el largo real de la otra especie. */
  readonly mide?: number;
  /** De dónde sale su tamaño, si es real (la cría de 30 cm al nacer). */
  readonly mideFuente?: Fuente;
  /** Lo que es («cría de 3 meses», «foca anillada, con la figura de la de Weddell»). */
  readonly nombre?: string;
  /** Color de la forma (si no, el de su forma). */
  readonly color?: number;
  readonly pasos: readonly Paso[];
}

/** Dónde pasa: decide el suelo y el agua de la escena. */
export type Medio = "tierra" | "hielo" | "nieve" | "agua" | "bajo-hielo" | "roca" | "flores" | "colmena" | "hojarasca" | "tronco";

export interface Momento {
  readonly t: number;
  readonly texto: string;
}

export interface Conducta {
  /** Único en la especie: «parto», «amamantar» (`?morfologia=oso-polar&conducta=parto`). */
  readonly id: string;
  readonly especie: string;
  readonly categoria: Categoria;
  /** Otras categorías a las que también pertenece (para los filtros). */
  readonly tambien?: readonly Categoria[];
  readonly nombre: string;
  /** Qué pasa, en una o dos frases. */
  readonly describe: string;
  readonly fuente: Fuente;
  readonly medio: Medio;
  /** Altura de la superficie del agua (largos), si la escena es acuática o tiene agua. */
  readonly superficie?: number;
  /**
   * T38: pasa en una superficie VERTICAL (el panal de la abeja, un tronco, una pared): el suelo de la escena se pone de
   * pie, su +z hacia arriba, y quien está en él se agarra a ella con la cabeza hacia +z (arriba) y el dorso hacia fuera.
   * Real: el panal cuelga vertical y la danza se orienta con la vertical (von Frisch 1967).
   */
  readonly pared?: boolean;
  /** Segundos; luego se repite. */
  readonly duracion: number;
  readonly reparto: readonly Actor[];
  /** Lo que se narra en cada momento (rótulo de la escena). */
  readonly momentos?: readonly Momento[];
  /** Si usa formas mínimas o algo queda por hacer (las fases a detalle: T19a). */
  readonly pendiente?: string;
}

/** El estado de un actor en un instante. */
export interface EstadoActor {
  readonly hace: Accion;
  /** Segundos desde que empezó a hacerlo (las acciones con principio, como saltar o abrirse, lo usan). */
  readonly desde: number;
  readonly en: V3;
  readonly rumbo: number;
  readonly pitch: number;
  readonly roll: number;
  readonly escala: number;
  readonly visible: boolean;
}

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
/** El ángulo más corto de a a b. */
const lerpAng = (a: number, b: number, k: number): number => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
};
/** Suave al salir y al llegar. */
const suave = (k: number): number => k * k * (3 - 2 * k);

/**
 * El estado del actor en `t` (s, se repite cada `duracion`): la acción y la visibilidad del último paso empezado; la
 * posición, el rumbo, el cabeceo y el tamaño, interpolados entre el último dato y el siguiente (cada campo por su lado:
 * un paso sin `en` no detiene el movimiento).
 */
export function estadoActor(a: Actor, t: number, duracion: number): EstadoActor {
  const tt = duracion > 0 ? ((t % duracion) + duracion) % duracion : t;
  const ps = a.pasos;
  let hace: Accion = "quieto";
  let desde = tt;
  let visible = true;
  for (const p of ps) {
    if (p.t > tt) break;
    if (p.hace !== undefined) {
      hace = p.hace;
      desde = tt - p.t;
    }
    if (p.visible !== undefined) visible = p.visible;
  }
  const campo = <T>(get: (p: Paso) => T | undefined, mix: (x: T, y: T, k: number) => T, def: T): T => {
    let prev: Paso | undefined;
    let next: Paso | undefined;
    for (const p of ps) {
      if (get(p) === undefined) continue;
      if (p.t <= tt) prev = p;
      else {
        next = p;
        break;
      }
    }
    if (!prev) return next ? get(next)! : def;
    if (!next) return get(prev)!;
    return mix(get(prev)!, get(next)!, suave((tt - prev.t) / (next.t - prev.t)));
  };
  const en = campo<V3>((p) => p.en, (x, y, k) => [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)], [0, 0, 0]);
  return {
    hace,
    desde,
    en,
    rumbo: campo((p) => p.rumbo, lerpAng, 0),
    pitch: campo((p) => p.pitch, lerp, 0),
    roll: campo((p) => p.roll, lerp, 0),
    escala: campo((p) => p.escala, lerp, 1),
    visible,
  };
}

/** El rótulo del momento en `t`. */
export function momentoEn(c: Conducta, t: number): string | undefined {
  const tt = ((t % c.duracion) + c.duracion) % c.duracion;
  let txt: string | undefined;
  for (const m of c.momentos ?? []) if (m.t <= tt) txt = m.texto;
  return txt;
}

// ── Atajos para escribir los datos ──

/** Un paso: `p(t, hace, en, rumbo, más)`. */
export const p = (t: number, hace?: Accion, en?: V3, rumbo?: number, mas: Partial<Omit<Paso, "t" | "hace" | "en" | "rumbo">> = {}): Paso => ({
  t,
  ...(hace !== undefined ? { hace } : {}),
  ...(en ? { en } : {}),
  ...(rumbo !== undefined ? { rumbo } : {}),
  ...mas,
});
/** Un actor de la especie o de otra: `actor(id, papel, pasos, más)`. */
export const actor = (id: string, papel: Papel, pasos: readonly Paso[], mas: Partial<Omit<Actor, "id" | "papel" | "pasos">> = {}): Actor => ({ id, papel, pasos, ...mas });
/** Una cosa: `cosa(id, papel, forma, mide, pasos, más)`. */
export const cosa = (id: string, papel: Papel, forma: Forma, mide: number, pasos: readonly Paso[], mas: Partial<Omit<Actor, "id" | "papel" | "pasos" | "forma" | "mide">> = {}): Actor => ({ id, papel, forma, mide, pasos, ...mas });
/** Quieto en un sitio todo el tiempo. */
export const fijo = (en: V3, rumbo = 0, hace: Accion = "quieto"): readonly Paso[] => [p(0, hace, en, rumbo)];
/** Momentos: `[[0, "texto"], [4, "otro"]]`. */
export const momentos = (xs: readonly (readonly [number, string])[]): Momento[] => xs.map(([t, texto]) => ({ t, texto }));
/** Un grupo de n actores iguales, repartidos en un arco o una fila (`pos(i)` da su sitio y su rumbo). */
export function grupo(base: string, papel: Papel, n: number, pasos: (i: number) => readonly Paso[], mas: (i: number) => Partial<Omit<Actor, "id" | "papel" | "pasos">> = () => ({})): Actor[] {
  return Array.from({ length: n }, (_, i) => actor(`${base}-${i + 1}`, papel, pasos(i), mas(i)));
}
