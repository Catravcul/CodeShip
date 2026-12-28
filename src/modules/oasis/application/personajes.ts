import type { Personaje } from "@modules/tasks/application/personajes";

/**
 * LOS PERSONAJES DEL OASIS SUBTERRÁNEO que están en el censo de «Personajes»: su guardián. Sus seis insignias no tienen
 * principal (van todas en su cortejo: insignias/application/cortejos.ts) y sus jefes finales están en jefes/data/jefes.ts.
 */
export const GUARDIAN_OASIS = { id: "protector:dragon-oasis", nombre: "El dragón del oasis, guardián de la caverna", especie: "dragon-oasis" } as const;

export const censoOasis = (): Personaje[] => [{ id: GUARDIAN_OASIS.id, nombre: GUARDIAN_OASIS.nombre, clase: "protector", registro: GUARDIAN_OASIS.especie }];
