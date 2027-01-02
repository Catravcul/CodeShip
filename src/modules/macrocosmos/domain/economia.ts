import { ECONOMIA, SERVICIOS } from "../data/economia";
import { GASTABLES, rinde, type Precio, type Recursos } from "../data/ejercito";

/** The rules of a sanctuary's money (data/economia.ts): who visits it, what they pay and what it pays for. Pure. */

/** The visitors a building takes at that step. */
export const plazasDe = (tipo: string, paso = 1): number => Math.round((SERVICIOS[tipo]?.plazas ?? 0) * rinde(paso));
/** What those visitors leave there an hour. */
export const pagan = (tipo: string, visitas: number): number => visitas * (SERVICIOS[tipo]?.tarifa ?? 0);

/** What buying outside what is lacking for that price costs (0: nothing is lacking). */
export const suple = (r: Recursos, p: Precio): number => Math.ceil(GASTABLES.reduce((s, k) => s + Math.max(0, (p[k] ?? 0) - Math.max(0, r[k])), 0) * ECONOMIA.recurso - 1e-9);
