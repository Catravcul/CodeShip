import type { Personaje } from "@modules/tasks/application/personajes";

/**
 * LOS PERSONAJES DE LA SABANA NUEVA que no son sus humanos (los del santuario 1, sanctuary-one/application/personajes.ts)
 * ni sus maestros (modules/maestros): su guardián, el dragón (nivel 4), y su insignia, el pangolín (nivel 3).
 */
export const GUARDIAN_SABANA = { id: "protector:dragon-sabana", nombre: "El dragón guardián de la sabana", especie: "dragon-sabana" } as const;
export const EMBLEMA_SABANA = { id: "emblema:pangolin-sabana", nombre: "El pangolín (insignia de la Sabana)", especie: "pangolin-terrestre" } as const;
/** Por qué es la insignia: cómo lo explotan los humanos. */
export const EXPLOTADA_PANGOLIN = "el mamífero salvaje más traficado del mundo: lo cazan por sus escamas, para la medicina tradicional, y por su carne";

export const censoSabana = (): Personaje[] => [
  { id: EMBLEMA_SABANA.id, nombre: EMBLEMA_SABANA.nombre, clase: "emblema", forma: "animal", registro: EMBLEMA_SABANA.especie },
  { id: GUARDIAN_SABANA.id, nombre: GUARDIAN_SABANA.nombre, clase: "protector", registro: GUARDIAN_SABANA.especie },
];
