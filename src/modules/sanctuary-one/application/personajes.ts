import type { Personaje } from "@modules/tasks/application/personajes";
import { FORMA_HUMANA_EMBLEMAS } from "@modules/fauna/domain/emblema";
import { STAFF } from "../data/site";
import { MAESTROS_S1 } from "../data/maestros";
import { personRule } from "../data/overrides";
import { AREA2_S1 } from "../data/segunda-area";

/**
 * EL CENSO DE «PERSONAJES» DEL SANTUARIO 1 (D153, T116; tasks/application/personajes.ts): de sus registros, nunca a mano.
 * Su personal (`STAFF`, menos los que oculta overrides.ts), sus maestros (`MAESTROS_S1`, en su forma humana; su id es su
 * nombre, como en la escena), el emblema, el cerdo, en su forma animal (el de la gestación del globo) y en la humana
 * (cada cerdo nacido, miembro con su jornada: `cerdos`), y su protector (`GUARDIAN_DE_EMBLEMA_S1`: el Wendigo desde R9; antes, la anaconda). K7 (D163; antes K5, la tundra):
 * y los de su segunda área, la de `data/segunda-area.ts` (hoy la sabana del Serengeti): su emblema, el pangolín
 * terrestre, y su guardián, el deinoterio.
 */
export const EMBLEMA_S1 = { id: "emblema:cerdo", nombre: "El cerdo (emblema)", especie: "cerdo" } as const;
import { GUARDIANES_S1, GUARDIAN_DE_EMBLEMA_S1, type GuardianS1Id } from "../data/guardian-emblema";
export { GUARDIANES_S1, GUARDIAN_DE_EMBLEMA_S1, type GuardianS1Id };
export const PROTECTOR_S1: (typeof GUARDIANES_S1)[GuardianS1Id] = GUARDIANES_S1[GUARDIAN_DE_EMBLEMA_S1];
/** K7: the emblem and the guardian of the 1's second area (its biome's data; nuestro, propuesto a Berón). */
export const EMBLEMA_AREA2_S1 = AREA2_S1.emblema.personaje;
export const GUARDIAN_AREA2_S1 = AREA2_S1.protector.personaje;
/** El nombre (y el id) de un cerdo nacido en su forma humana, como lo pone la escena. */
export const nombreCerdo = (n: number): string => `Cerdo n.º ${n}`;

export function censoS1(cerdos: readonly number[] = [], staff: readonly string[] = STAFF): Personaje[] {
  return [
    ...staff.filter((n) => !personRule(n).oculto).map((n): Personaje => ({ id: n, nombre: n, clase: "humano", registro: n })),
    ...MAESTROS_S1.map((m): Personaje => ({ id: m.nombre, nombre: m.nombre, clase: "maestro", forma: "humana", registro: m.id })),
    { id: EMBLEMA_S1.id, nombre: EMBLEMA_S1.nombre, clase: "emblema", forma: "animal", registro: EMBLEMA_S1.especie },
    ...cerdos.map((n): Personaje => ({ id: nombreCerdo(n), nombre: nombreCerdo(n), clase: "emblema", ...(FORMA_HUMANA_EMBLEMAS ? { forma: "humana" as const } : {}), registro: EMBLEMA_S1.especie })),
    { id: PROTECTOR_S1.id, nombre: PROTECTOR_S1.nombre, clase: "protector", registro: PROTECTOR_S1.especie },
    { id: EMBLEMA_AREA2_S1.id, nombre: EMBLEMA_AREA2_S1.nombre, clase: "emblema", forma: "animal", registro: EMBLEMA_AREA2_S1.especie },
    { id: GUARDIAN_AREA2_S1.id, nombre: GUARDIAN_AREA2_S1.nombre, clase: "protector", registro: GUARDIAN_AREA2_S1.especie },
  ];
}
