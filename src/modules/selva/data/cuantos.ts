import { SECCIONES } from "../domain/secciones";

/** How many of each animal a section has, by its kind (a family, a small group; ours). The anaconda of the lake is one. */
export const CUANTOS_SELVA: Readonly<Record<string, number>> = { boto: 4, "manati-amazonico": 2, "caiman-negro": 3, jaguar: 1, "uacari-blanco": 6, capibara: 10, hoatzin: 7, pirarucu: 5, charapa: 10, anaconda: 1 };

/** All the animals of the selva, its six sections together (reglas.md §6.2: fauna per person). */
export const animalesSelva = (): number => SECCIONES.reduce((n, s) => n + s.fauna.reduce((a, id) => a + (CUANTOS_SELVA[id] ?? 2), 0), 0);
