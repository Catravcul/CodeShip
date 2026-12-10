import { ELEMENTOS, sobreElMar, type Elemento, type Lanzador, type Mar } from "@modules/magia/domain/elementales";
import { ENCARGADOS } from "../data/encargados";
import { TRAINERS } from "../data/trainers";

/**
 * LA CLASE DE ELEMENTALES SOBRE EL MAR (D7 y D1, Berón 2026-12-08: «con los recién llegados de la iniciación salen
 * juntos a enseñarles hechizos en el aire, sobre el mar: fuego, agua, aire y tierra», «para evitar que afecten a la
 * montaña»; «todos los integrantes deben saber hacer todo», también enseñar hechizos). Cada tarde, de 16 a 18, cuatro
 * integrantes (insectos y personas, por turnos: el día 0, dos y dos) salen de la montaña con los recién llegados y,
 * cada uno en su sitio de un corro en el aire sobre el mar, lanzan su elemental mar adentro, por turnos; a quien llega
 * a la clase le enseñan el suyo (magia/domain/elementales.ts `ensenar`). Ficción (nuestro): las horas, el corro y el
 * turno. Puro: la escena, las pruebas y los recorridos lo comparten. docs/design/santuario3-iniciacion.md «La clase de
 * elementales».
 */
export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Un integrante del santuario 3: un insecto encargado o una persona (D1: iguales). */
export interface Integrante {
  readonly id: string;
  readonly tipo: "insecto" | "humano";
  readonly nombre: string;
}

/** Los integrantes en el turno de la clase: un insecto y una persona, uno y otro (los 17 y las 16). */
export const INTEGRANTES: readonly Integrante[] = (() => {
  const out: Integrante[] = [];
  const n = Math.max(ENCARGADOS.length, TRAINERS.length);
  for (let i = 0; i < n; i++) {
    const e = ENCARGADOS[i];
    if (e) out.push({ id: e.id, tipo: "insecto", nombre: e.nombre });
    const t = TRAINERS[i];
    if (t) out.push({ id: t.id, tipo: "humano", nombre: t.name });
  }
  return out;
})();

export const CLASE = {
  /** De 16 a 18 (la jornada de los miembros: libres desde las 16; los maestros, su hora de clase). */
  desde: 16,
  hasta: 18,
  /** Cada cuánto lanza cada profesor su elemental (s); por turnos, uno cada `periodoS / 4`. */
  periodoS: 8,
  /** El radio del corro (m): cabe la mantis (30 m) y cada elemental sale mar adentro. */
  radioM: 40,
  /** A qué altura sobre el agua (m). */
  alturaM: 50,
  /** Cuánto mira arriba al lanzar (rad). */
  inclinacion: 0.12,
  /** Hasta dónde del centro cuenta que ella está en la clase (m). */
  alcanceAlumnaM: 160,
} as const;

export interface Profesor {
  readonly quien: Integrante;
  readonly elemento: Elemento;
  /** Su sitio en el corro (0–3). */
  readonly slot: number;
}

/** Los cuatro de la clase del día `dia`, por turnos entre todos los integrantes; cada uno con un elemento. */
export function profesoresDelDia(dia: number): readonly Profesor[] {
  const n = INTEGRANTES.length;
  const d = Math.floor(dia);
  return ELEMENTOS.map((elemento, slot) => ({ quien: INTEGRANTES[((((d * ELEMENTOS.length + slot) % n) + n) % n)]!, elemento, slot }));
}

/** ¿Es la hora de la clase? */
export const enHoraDeClase = (hour: number): boolean => {
  const h = ((hour % 24) + 24) % 24;
  return h >= CLASE.desde && h < CLASE.hasta;
};

/** Su sitio en el corro alrededor de `centro`, mirando hacia fuera (yaw: adelante es (sin yaw, cos yaw), como los cuerpos). */
export function sitioEnClase(centro: P3, slot: number, radio: number = CLASE.radioM): { at: P3; yaw: number } {
  const a = (slot / ELEMENTOS.length) * Math.PI * 2 + Math.PI / 4;
  const dx = Math.sin(a);
  const dz = Math.cos(a);
  return { at: { x: centro.x + dx * radio, y: centro.y, z: centro.z + dz * radio }, yaw: a };
}

/** Quien lanza desde su sitio del corro (sus manos, a `alto` m sobre `at`): mar adentro y algo hacia arriba. */
export function lanzadorEnClase(id: string, centro: P3, slot: number, alto = 1.5, radio: number = CLASE.radioM): Lanzador {
  const s = sitioEnClase(centro, slot, radio);
  const fx = Math.sin(s.yaw);
  const fz = Math.cos(s.yaw);
  // Adelante del Lanzador es (−sin rumbo, −cos rumbo): rumbo = yaw + π.
  return { id, desde: { x: s.at.x + fx * alto * 0.4, y: s.at.y + alto, z: s.at.z + fz * alto * 0.4 }, rumbo: s.yaw + Math.PI, inclinacion: CLASE.inclinacion };
}

/** ¿Lanza el del `slot` entre los segundos `e0` y `e1` de la clase? (Uno cada `periodoS / 4`, por turnos.) */
export function lanzaEntre(slot: number, e0: number, e1: number): boolean {
  if (!(e1 > e0)) return false;
  const P = CLASE.periodoS;
  const off = (slot * P) / ELEMENTOS.length + 1;
  const k = Math.floor((e1 - off) / P);
  const t = off + k * P;
  return t > e0 && t <= e1 && t >= 0;
}

/**
 * Dónde se hace la clase: el sitio sobre el mar más cerca de `desde` (la salida de la montaña) donde cada profesor,
 * desde su sitio del corro, lanza su elemental con seguridad (magia/domain/elementales.ts `sobreElMar`, su costumbre (D7; D38: el hechizo se lanza en cualquier sitio): en el aire, sobre el
 * mar, lejos de la tierra). Busca en 24 rumbos cada `pasoM`, hasta `lejosM`. Sin sitio, undefined.
 */
export function claseSobreElMar(desde: { x: number; z: number }, mar: Mar, o: { pasoM?: number; lejosM?: number } = {}): P3 | undefined {
  const paso = o.pasoM ?? 40;
  const lejos = o.lejosM ?? 3000;
  for (let d = paso; d <= lejos; d += paso)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const x = desde.x + Math.sin(a) * d;
      const z = desde.z + Math.cos(a) * d;
      const w = mar.agua(x, z);
      if (w === undefined) continue;
      const c = { x, y: w + CLASE.alturaM, z };
      if (claseSegura(c, mar)) return c;
    }
  return undefined;
}

/** ¿Pueden los cuatro, cada uno desde su sitio, lanzar cada elemento sin tocar la tierra? (Cualquiera enseña cualquiera.) */
export function claseSegura(centro: P3, mar: Mar): boolean {
  for (let slot = 0; slot < ELEMENTOS.length; slot++) {
    const s = sitioEnClase(centro, slot);
    if (mar.agua(s.at.x, s.at.z) === undefined) return false;
    for (const e of ELEMENTOS) if (!sobreElMar(lanzadorEnClase("x", centro, slot), e, mar).ok) return false;
  }
  return true;
}
