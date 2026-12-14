import type { Personaje } from "@modules/tasks/application/personajes";
import { EMBLEMA_S2, MAESTROS, MAESTROS_S2 } from "../data/maestros";
import { TRAINERS } from "../data/trainers";
import { PERSONAL_PN } from "../data/planta-nuclear";
import { EMBLEMA_S2_AREA, KRAKEN_AREA } from "../data/emblema-s2";
import { PUPA_AREA } from "../data/pupa-abeja";
import { DRAGON_AREA } from "../data/dragon";
import { PLAN_S2, idAbeja } from "./rotacion";

/**
 * LOS CENSOS DE «PERSONAJES» DEL 2 Y DEL 3 (D153, T116; tasks/application/personajes.ts): de sus registros, nunca a mano.
 * - El 2: sus maestros (`MAESTROS_S2`) y el emblema en su forma humana (los dos, del plan de la nave `PLAN_S2`, con el id
 *   «insecto:» que usa la escena), el personal de la planta nuclear (`PERSONAL_PN`, en su turno tras la compuerta), el
 *   emblema en su forma animal (el cangrejo herradura del agujero negro) y su protector, el kraken.
 * - El 3 (reino e isla, el mismo censo: quien está en la otra zona sale con su «Ir» que cruza la puerta): las
 *   entrenadoras (`TRAINERS`), los maestros (`MAESTROS`), cada abeja nacida en su forma humana (`abejas`, sus números),
 *   la abeja emblema en su esfera y su protector, el dragón (D152: en el reino, alrededor de las hélices).
 * `area`: el sitio del Mapa donde se le pone si la escena no lo sitúa, y adonde va su «Ir».
 */
export interface PersonajeS23 extends Personaje {
  readonly area?: string;
}

const may = (s: string): string => `${s[0]!.toUpperCase()}${s.slice(1)}`;
export const EMBLEMA_ANIMAL_S2 = "emblema:limulus";
export const PROTECTOR_S2 = "protector:kraken";
export const EMBLEMA_ANIMAL_S3 = "emblema:abeja";
export const PROTECTOR_S3 = "protector:dragon";
/** El id de fila de la abeja nacida n.º `n` (su forma humana). */
export const idAbejaPersonaje = (n: number): string => `abeja:${n}`;
/** El id de fila de quien trabaja en la planta nuclear. */
export const idPlanta = (id: string): string => `planta:${id}`;

export function censoS2(): PersonajeS23[] {
  return [
    ...PLAN_S2.map((id): PersonajeS23 => {
      const m = id === EMBLEMA_S2.id ? EMBLEMA_S2 : MAESTROS_S2.find((q) => q.id === id)!;
      return { id: `insecto:${id}`, nombre: may(m.nombre), clase: id === EMBLEMA_S2.id ? "emblema" : "maestro", forma: "humana", registro: id };
    }),
    ...PERSONAL_PN.quienes.map((id): PersonajeS23 => ({ id: idPlanta(id), nombre: may(id), clase: "humano", registro: id, area: "planta-nuclear:central" })),
    { id: EMBLEMA_ANIMAL_S2, nombre: "El cangrejo herradura (emblema)", clase: "emblema", forma: "animal", registro: EMBLEMA_S2.id, area: EMBLEMA_S2_AREA },
    { id: PROTECTOR_S2, nombre: "El kraken (protector)", clase: "protector", registro: "kraken", area: KRAKEN_AREA },
  ];
}

export function censoS3(abejas: readonly number[] = []): PersonajeS23[] {
  return [
    ...TRAINERS.map((t): PersonajeS23 => ({ id: t.id, nombre: t.name, clase: "humano", registro: t.id })),
    ...MAESTROS.map((m): PersonajeS23 => ({ id: `insecto:${m.id}`, nombre: may(m.nombre), clase: "maestro", forma: "humana", registro: m.id })),
    ...abejas.map((n): PersonajeS23 => ({ id: idAbejaPersonaje(n), nombre: `Abeja n.º ${n}`, clase: "emblema", forma: "humana", registro: idAbeja(n), area: PUPA_AREA })),
    { id: EMBLEMA_ANIMAL_S3, nombre: "La abeja (emblema)", clase: "emblema", forma: "animal", registro: "abeja", area: PUPA_AREA },
    { id: PROTECTOR_S3, nombre: "El dragón (protector)", clase: "protector", registro: "dragon", area: DRAGON_AREA },
  ];
}
