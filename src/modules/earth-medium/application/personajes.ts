import type { Personaje } from "@modules/tasks/application/personajes";

/**
 * LOS PERSONAJES DE EARTH MEDIO que están en el censo de «Personajes»: su guardián, el mismo que en las guerras. Propuesta nuestra
 * (Berón aún no ha nombrado al guardián de earth medio). Sus jefes finales están en jefes/data/jefes.ts.
 */
export const GUARDIAN_TIERRA = { id: "protector:tiranosaurio-colosal", nombre: "El tiranosaurio colosal, guardián de la tierra", especie: "tiranosaurio-colosal" } as const;

export const censoTierra = (): Personaje[] => [{ id: GUARDIAN_TIERRA.id, nombre: GUARDIAN_TIERRA.nombre, clase: "protector", registro: GUARDIAN_TIERRA.especie }];
