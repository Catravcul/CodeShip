import { FUENTE, dato, type Dato } from "./fuentes";
import { CAPAS_SOL, RADIO_SOL_KM, capaEn, type Capa } from "./capas";
import type { EscalaDescenso, EtapaMision, Pozo } from "../domain/mision";

/**
 * LA PRIMERA MISIÓN DE CODESHIP (D168, T126; docs/design/santuario8-sol.md §9): del punto de descenso, en la umbra de la
 * mancha grande, al centro del Sol por sus capas reales (zona convectiva, zona radiativa, núcleo; data/capas.ts, NASA),
 * el pozo que parece el universo (ficción nuestra) y la llegada a la Tierra como humana (lugar por definir: Berón).
 */

const R = RADIO_SOL_KM.valor;
const borde = (id: Capa["id"]) => CAPAS_SOL.find((c) => c.id === id)!;

/**
 * La escala del descenso (licencia): el radio entero del Sol, 695 700 km, se baja en 720 m de escena (1 m ≈ 966 km);
 * bajando con X a la marcha ×1 (6 m/s) son 2 minutos, a ×9 (27 m/s) menos de medio. En planta sigue 1 m = 25 km.
 */
export const DESCENSO: EscalaDescenso & { readonly dato: Dato } = {
  totalM: 720,
  radioKm: R,
  dato: dato(R / 720, "licencia", FUENTE.mision, "km reales por metro de escena al bajar: el Sol entero no cabe a la escala de la fotosfera"),
};

/** Una etapa con lo que dice la guía. */
export interface EtapaSol extends EtapaMision {
  readonly icono: string;
  readonly texto: string;
  readonly detalle: string;
  /** La capa que se cruza en ella (las de profundidad). */
  readonly capa?: Capa["id"];
}

/** Profundidad (km bajo la fotosfera) del suelo de una capa: la tacoclina (techo de la radiativa) y el borde del núcleo. */
const suelo = (id: Capa["id"]) => R - borde(id).desdeKm.valor;

export const ETAPAS_SOL: readonly EtapaSol[] = [
  { id: "descenso", icono: "🌑", texto: "Vuela al punto de descenso, en la umbra de la mancha grande", detalle: "la parte más fría de la superficie (~3 700 K): por ahí se abre el plasma", condicion: { tipo: "lugar" } },
  { id: "convectiva", icono: "🔥", texto: "Baja (X) por la zona convectiva hasta la tacoclina", detalle: `el plasma hierve en columnas; ${Math.round(suelo("convectiva") / 1000).toLocaleString("es")} 000 km de hondo`, capa: "convectiva", condicion: { tipo: "profundidad", hastaKm: suelo("convectiva") } },
  { id: "radiativa", icono: "✨", texto: "Cruza la zona radiativa hasta el núcleo", detalle: "la luz rebota de átomo en átomo: tarda ~170 000 años en cruzarla", capa: "radiativa", condicion: { tipo: "profundidad", hastaKm: suelo("radiativa") } },
  { id: "nucleo", icono: "☀️", texto: "Baja por el núcleo hasta el centro del Sol", detalle: "15,7 millones de K y 247 700 millones de bar: la fusión", capa: "nucleo", condicion: { tipo: "profundidad", hastaKm: R * 0.97 } },
  { id: "pozo", icono: "🌌", texto: "Entra en el pozo que parece el universo", detalle: "en el centro mismo, un lago de estrellas y galaxias (ficción)", condicion: { tipo: "pozo" } },
  { id: "tierra", icono: "🌍", texto: "Aparece en la Tierra, ya humana", detalle: "el lugar, por definir (Berón)", condicion: { tipo: "tierra" } },
];

/**
 * EL POZO QUE PARECE EL UNIVERSO (ficción nuestra, D168): en el centro del Sol, un lago redondo cuya superficie es una
 * ventana a un cielo de estrellas, nebulosas y galaxias. En la planta del interior, bajo el punto de descenso.
 */
export const POZO: Pozo & { readonly nombre: string; readonly que: Dato<string> } = {
  x: 0,
  z: 0,
  radioM: 22,
  nombre: "El pozo que parece el universo",
  que: dato("Un lago en el centro del Sol cuya superficie deja ver estrellas y galaxias; quien entra sale en la Tierra", "ficcion", FUENTE.mision),
};

/** Hasta dónde se mueve en planta dentro del Sol, m del eje del descenso (licencia: un pozo de plasma, no la esfera). */
export const INTERIOR_RADIO_M = 120;

/**
 * EL PUNTO DE LLEGADA EN LA TIERRA: PROVISIONAL. Berón decidirá dónde aparece y las misiones para llegar al santuario 1
 * (pendientes.md I5). Mientras tanto la misión acaba aquí y sigue en el juego humano de siempre: el santuario 1.
 */
export const LLEGADA_TIERRA = {
  id: "llegada-tierra",
  nombre: "El ring: despierta del sueño",
  etiqueta: "el lago estelar era un sueño recurrente; despierta en el ring (Berón 2026-12-17)",
  que: dato("Doménica aparece en la Tierra convertida en humana; el lugar exacto y el camino al santuario 1 quedan por definir", "ficcion", FUENTE.mision),
  /** El nivel con el que enlaza mientras tanto (levels.ts). */
  siguiente: "ring",
} as const;

/** Lo que hay a `km` bajo la fotosfera: la capa y su temperatura (interpolada dentro de la capa: licencia). */
export function enProfundidad(km: number): { readonly capa: Capa; readonly temperaturaK: number; readonly presionBar?: number } {
  const r = Math.max(0, R - km);
  const capa = km <= 0 ? borde("fotosfera") : capaEn(Math.min(r, R - 1e-6));
  const [ti, to] = capa.temperaturaK.valor;
  const f = (r - capa.desdeKm.valor) / (capa.hastaKm.valor - capa.desdeKm.valor);
  const temperaturaK = ti + (to - ti) * Math.max(0, Math.min(1, f));
  return { capa, temperaturaK, ...(capa.presionBar ? { presionBar: capa.presionBar.valor * (1 - f) } : {}) };
}
