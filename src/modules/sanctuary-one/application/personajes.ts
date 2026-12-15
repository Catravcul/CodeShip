import type { Personaje } from "@modules/tasks/application/personajes";
import { STAFF } from "../data/site";
import { MAESTROS_S1 } from "../data/maestros";
import { personRule } from "../data/overrides";

/**
 * EL CENSO DE «PERSONAJES» DEL SANTUARIO 1 (D153, T116; tasks/application/personajes.ts): de sus registros, nunca a mano.
 * Su personal (`STAFF`, menos los que oculta overrides.ts), sus maestros (`MAESTROS_S1`, en su forma humana; su id es su
 * nombre, como en la escena), el emblema, el cerdo, en su forma animal (el de la gestación del globo) y en la humana
 * (cada cerdo nacido, miembro con su jornada: `cerdos`), y su protector, la anaconda. K5 (B6, D163): y los de su
 * segunda parte, la tundra de Wrangel (data/tundra-wrangel.ts): el emblema, el lemming de collar, y su guardián, el mamut.
 */
export const EMBLEMA_S1 = { id: "emblema:cerdo", nombre: "El cerdo (emblema)", especie: "cerdo" } as const;
export const PROTECTOR_S1 = { id: "protector:anaconda", nombre: "La anaconda (protectora)", especie: "anaconda" } as const;
/** K5 (B6): the emblem and the guardian of the 1's second part, the tundra of Wrangel (nuestro, propuesto a Berón). */
export const EMBLEMA_TUNDRA_S1 = { id: "emblema:lemming", nombre: "El lemming de collar (emblema de la tundra)", especie: "lemming-collar" } as const;
export const GUARDIAN_TUNDRA_S1 = { id: "protector:mamut", nombre: "El mamut lanudo (guardián de la tundra)", especie: "mamut" } as const;
/** El nombre (y el id) de un cerdo nacido en su forma humana, como lo pone la escena. */
export const nombreCerdo = (n: number): string => `Cerdo n.º ${n}`;

export function censoS1(cerdos: readonly number[] = [], staff: readonly string[] = STAFF): Personaje[] {
  return [
    ...staff.filter((n) => !personRule(n).oculto).map((n): Personaje => ({ id: n, nombre: n, clase: "humano", registro: n })),
    ...MAESTROS_S1.map((m): Personaje => ({ id: m.nombre, nombre: m.nombre, clase: "maestro", forma: "humana", registro: m.id })),
    { id: EMBLEMA_S1.id, nombre: EMBLEMA_S1.nombre, clase: "emblema", forma: "animal", registro: EMBLEMA_S1.especie },
    ...cerdos.map((n): Personaje => ({ id: nombreCerdo(n), nombre: nombreCerdo(n), clase: "emblema", forma: "humana", registro: EMBLEMA_S1.especie })),
    { id: PROTECTOR_S1.id, nombre: PROTECTOR_S1.nombre, clase: "protector", registro: PROTECTOR_S1.especie },
    { id: EMBLEMA_TUNDRA_S1.id, nombre: EMBLEMA_TUNDRA_S1.nombre, clase: "emblema", forma: "animal", registro: EMBLEMA_TUNDRA_S1.especie },
    { id: GUARDIAN_TUNDRA_S1.id, nombre: GUARDIAN_TUNDRA_S1.nombre, clase: "protector", registro: GUARDIAN_TUNDRA_S1.especie },
  ];
}
