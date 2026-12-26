import type { Personaje } from "@modules/tasks/application/personajes";

/**
 * LOS PERSONAJES DEL POLO que no son sus humanos (los del santuario 1, sanctuary-one/application/personajes.ts) ni sus
 * maestros (modules/maestros): su guardián, el dragón de hielo (nivel 4), y su insignia, la morsa (nivel 3; Berón
 * 2026-12-26). El Wendigo, su jefe final, ya está en el censo del santuario 1.
 */
export const GUARDIAN_POLO = { id: "protector:dragon-hielo", nombre: "El dragón de hielo, guardián del polo", especie: "dragon-hielo" } as const;
export const EMBLEMA_POLO = { id: "emblema:morsa-polo", nombre: "La morsa (insignia del Polo)", especie: "morsa" } as const;
/** Por qué es la insignia: cómo la explotan los humanos (NPI, «Walrus»: casi exterminada en Svalbard, protegida desde 1952). */
export const EXPLOTADA_MORSA = "cazada durante siglos por el marfil de sus colmillos, su grasa y su piel; en Svalbard casi la exterminaron, hasta que se protegió en 1952";

export const censoPolo = (): Personaje[] => [
  { id: EMBLEMA_POLO.id, nombre: EMBLEMA_POLO.nombre, clase: "emblema", forma: "animal", registro: EMBLEMA_POLO.especie },
  { id: GUARDIAN_POLO.id, nombre: GUARDIAN_POLO.nombre, clase: "protector", registro: GUARDIAN_POLO.especie },
];
