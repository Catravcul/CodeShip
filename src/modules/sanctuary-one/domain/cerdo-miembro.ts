/**
 * The giant pig as a member of the sanctuary (T63, D67): what the octopus was in sanctuary 1 (pulpo-miembro.ts, which
 * stays for sanctuary 2), now the pig. Born in the water globe (domain/cerdo.ts, D80), it has a pig's life, human
 * intelligence (ficción), is taught like a human baby (data/cerdo-lecciones.ts) and, once it knows all, has its own
 * jornada. Pure: its age and stage, its size, what it does at an hour and where.
 *
 * Its life, real (Sus scrofa domesticus; Wikipedia, Domestic pig; Jensen 1986): it sucks until weaned at 9–17 weeks when
 * the sow is free (on farms, at 3–4 weeks); sexually mature at 5–8 months; it can live 15–20 years. On farms it is
 * slaughtered at ~6 months and ~110 kg: here it lives its whole life (D67: «merecen justicia y visibilidad»). Here a day
 * of the sanctuary is a day of its life.
 */
import { aprender, edad, etapaEn, sabeTodo, siguienteLeccion, tamanoEn, tramoMiembro, turnoEn, vivoEn, type EtapaVida, type MiembroAnimal, type Tramo } from "@modules/fauna/domain/miembro-animal";
import { ADULTO_M, RECIEN_NACIDO_M } from "./cerdo";

export type CerdoMiembro = MiembroAnimal;
export { aprender, edad, sabeTodo, siguienteLeccion };

export const ETAPAS: readonly EtapaVida[] = [
  { desde: 0, label: "Lechón (mama de su madre hasta las 9–17 semanas)" },
  { desde: 84, label: "Joven (destetado; maduro a los 5–8 meses)" },
  { desde: 240, label: "Adulto (a los 6 meses, en una granja, ya lo habrían matado)" },
  { desde: 3650, label: "Mayor (desde los 10 años)" },
];
/** Days it lives (~15 years, the short end of 15–20). */
export const VIDA_DIAS = 15 * 365;
/** Days to its full length (supuesto: it keeps growing into its second year). */
export const ADULTO_DIAS = 730;

export const etapa = (c: CerdoMiembro, ahora: number) => etapaEn(ETAPAS, c, ahora);
export const vivo = (c: CerdoMiembro, ahora: number): boolean => vivoEn(c, ahora, VIDA_DIAS);
/** Its length (m) at its age: from the newborn's to the grown pig's. */
export const largoM = (c: CerdoMiembro, ahora: number): number => RECIEN_NACIDO_M * tamanoEn(c, ahora, ADULTO_DIAS, ADULTO_M / RECIEN_NACIDO_M - 1);

/**
 * D93 (Berón 2026-12-11 09:34: «puedes estar nadando, pero en realidad es como los maestros de modo que puede pasar a su
 * forma humana y utilizar las instalaciones humanas para dormir y demás… nacerá ya con intelecto humano y hechizos para
 * respirar bajo el agua y adoptar forma/tamaño humano, pero seguirá como un bebé instintivo al que se debe educar»):
 * at the anaconda's scale (D85: 217 m at birth, 1,2 km grown up) no land holds it, so in its own form it swims the sea
 * round the sanctuary, and like the masters (D81) it takes a human form and size to sleep, eat and learn among people.
 * Born knowing these spells (ficción): `HECHIZOS_DE_NACIMIENTO`.
 */
export const HECHIZOS_DE_NACIMIENTO = [
  { id: "respirar-agua", nombre: "Respirar bajo el agua", que: "nada y duerme bajo el mar sin subir a respirar" },
  { id: "cambio-de-forma", nombre: "Cambio de forma", que: "toma la forma de una persona, con su cabeza de cerdo" },
  { id: "talla", nombre: "Talla", que: "toma el tamaño de una persona" },
] as const;

export type TareaCerdo = "dormir" | "comer" | "aprender" | "nadar" | "guardia";
export type FormaCerdo = "humana" | "gigante";
/** In which form it does a task (D93): among people (sleep, meals, lessons) in its human form; the rest, giant, at sea. */
export const formaCerdo = (que: TareaCerdo): FormaCerdo => (que === "nadar" || que === "guardia" ? "gigante" : "humana");
export type TramoCerdo = Tramo<TareaCerdo>;

/** While it learns, a baby's day (supuesto): sleep and meals in the residence and the restaurant, lessons, and play at sea. */
export const DIA_BEBE: readonly TramoCerdo[] = [
  { desde: 0, que: "dormir", label: "Duerme en la residencia, en forma humana" },
  { desde: 7, que: "comer", label: "Desayuna en el restaurante, en forma humana" },
  { desde: 8, que: "aprender", label: "Aprende y juega en la cima de la residencia, en forma humana" },
  { desde: 12, que: "comer", label: "Come en el restaurante, en forma humana" },
  { desde: 13, que: "nadar", label: "Juega en el mar en su forma de cerdo gigante: un bebé instintivo" },
  { desde: 16, que: "aprender", label: "Aprende y juega en la cima de la residencia, en forma humana" },
  { desde: 20, que: "dormir", label: "Duerme en la residencia, en forma humana" },
];
/**
 * Once it knows all, its own jornada (ours, D93: tasks fit for a swimming colossus): it watches the sanctuary from the
 * sea, round the caps and the tree-buildings, and swims free; sleeps and eats among people in its human form.
 */
export const JORNADA_CERDO: readonly TramoCerdo[] = [
  { desde: 0, que: "dormir", label: "Duerme en la residencia, en forma humana" },
  { desde: 7, que: "comer", label: "Desayuna en el restaurante, en forma humana" },
  { desde: 8, que: "guardia", label: "Hace guardia desde el mar: nada alrededor del santuario" },
  { desde: 12, que: "comer", label: "Come en el restaurante, en forma humana" },
  { desde: 13, que: "nadar", label: "Nada libre por el mar en su forma de cerdo gigante" },
  { desde: 17, que: "guardia", label: "Hace guardia desde el mar: nada alrededor del santuario" },
  { desde: 20, que: "dormir", label: "Duerme en la residencia, en forma humana" },
];

export const tramoCerdo = (c: CerdoMiembro, lecciones: readonly { readonly id: string }[], hour: number): TramoCerdo => tramoMiembro(c, lecciones, DIA_BEBE, JORNADA_CERDO, hour);

export interface P2 {
  readonly x: number;
  readonly z: number;
}

/**
 * Where the giant swims `tau` s after taking its form at the shore point `orilla` (D93), its `largo` m long at `vel`
 * m/s: straight out from the sanctuary's centre till its body is clear of everything (`R`, the radius of its round), then
 * anticlockwise round it. Its heading (yaw, from +z towards +x) too.
 */
export function nadoGigante(orilla: P2, R: number, vel: number, tau: number): { x: number; z: number; yaw: number } {
  const r0 = Math.hypot(orilla.x, orilla.z) || 1;
  const a0 = Math.atan2(orilla.z, orilla.x);
  const s = vel * Math.max(0, tau);
  const sale = Math.max(0, R - r0);
  if (s <= sale) {
    const r = r0 + s;
    return { x: Math.cos(a0) * r, z: Math.sin(a0) * r, yaw: Math.atan2(Math.cos(a0), Math.sin(a0)) };
  }
  const a = a0 + (s - sale) / R;
  // Anticlockwise: its heading is the circle's tangent (−sin, cos).
  return { x: Math.cos(a) * R, z: Math.sin(a) * R, yaw: Math.atan2(-Math.sin(a), Math.cos(a)) };
}

/** The giant pig's body on the plan: where it is, which way it faces and how long it is (m). */
export interface CuerpoGigante {
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly largo: number;
}
/** Its body's half width over its length (a pig's trunk, ~0,4 of its length across: nuestro, of its morphology). */
export const ANCHO_CERDO = 0.2;

/**
 * THE GIANT PIG IS SOLID (D103, T80; relevo de T63: «cerdos y gallinas no son sólidos ni se apartan entre sí»): a point
 * `p` with a body of radius `r` that would be inside the pig (a capsule along its length, `ANCHO_CERDO` of it each side)
 * is put back on its skin, by the shortest way out; outside, it stays where it is.
 */
export function fueraDelCerdo(p: P2, c: CuerpoGigante, r = 0): P2 {
  const fx = Math.sin(c.yaw);
  const fz = Math.cos(c.yaw);
  const dx = p.x - c.x;
  const dz = p.z - c.z;
  const half = c.largo / 2;
  const rad = c.largo * ANCHO_CERDO;
  const along = Math.max(-(half - rad), Math.min(half - rad, dx * fx + dz * fz));
  const qx = c.x + fx * along;
  const qz = c.z + fz * along;
  const ox = p.x - qx;
  const oz = p.z - qz;
  const d = Math.hypot(ox, oz);
  const min = rad + r;
  if (d >= min) return p;
  // Right on its axis: out to its side.
  const ux = d > 1e-6 ? ox / d : fz;
  const uz = d > 1e-6 ? oz / d : -fx;
  return { x: qx + ux * min, z: qz + uz * min };
}
