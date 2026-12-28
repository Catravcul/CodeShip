import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";

/**
 * LA FAUNA DEL OASIS SUBTERRÁNEO en su escena (sus figuras: fauna/data/morfologia/oasis.ts): los siete animales de una región
 * de verdad, el karst dinárico de Herzegovina, con la cueva de Vjetrenica y el Popovo polje. Dónde se pone cada grupo en
 * nuestra caverna y cuántos se ven, nuestro. Las seis insignias no están aquí: van con el dragón.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const VJ = "Diversity 2023, 15(8): 912 (las especies de la cueva de Vjetrenica), https://www.mdpi.com/1424-2818/15/8/912";
const SLOW = "Slow Food, https://www.fondazioneslowfood.com/en/?p=100709";

/** `fondo`: nada pegado al fondo; `agua`: entre dos aguas; `suelo`: anda por la roca; `aire`: vuela. */
export type MedioOasis = "fondo" | "agua" | "suelo" | "aire";

export interface EspecieOasis {
  readonly id: string;
  readonly nombre: string;
  readonly medio: MedioOasis;
  /** A cuántos se ven juntos, y su paso (m/s, a su tamaño en la escena). */
  readonly grupo: number;
  readonly paso: number;
  /** Dónde está cada grupo (m) y en cuánto alrededor se mueve. */
  readonly sitios: readonly { readonly x: number; readonly z: number; readonly r: number }[];
  /** Desde cuándo se dibuja, m: un escarabajo a diez metros no se ve. */
  readonly verM: number;
  readonly hogar: { readonly nombre: string; readonly desc: string; readonly manada: string; readonly porque: string; readonly seguridad: string };
  readonly fuente: string;
}

/** Fuera, el doble de su tamaño real (reglas.md §6.3). */
export const FUERA_OASIS = 2;

export const FAUNA_OASIS: readonly EspecieOasis[] = [
  {
    id: "proteo", nombre: "Proteo", medio: "fondo", grupo: 3, paso: 0.35, verM: 45,
    sitios: [{ x: 92, z: 178, r: 14 }, { x: 60, z: 30, r: 16 }, { x: 20, z: -140, r: 14 }],
    hogar: { nombre: "Las grietas del fondo del lago", desc: "Tres grupos: ante el mirador, en lo hondo y en la bahía del gran árbol", manada: "Un grupo suelto", porque: "se juntan varios bajo las piedras y en las grietas", seguridad: "la grieta: ciego, nota el agua que se mueve y se mete en ella" },
    fuente: `${W("Olm")}; ${VJ}`,
  },
  {
    id: "pez-popovo", nombre: "Gaovica de Popovo", medio: "agua", grupo: 8, paso: 0.7, verM: 40,
    sitios: [{ x: 72, z: 160, r: 12 }, { x: 40, z: 20, r: 18 }],
    hogar: { nombre: "Los sifones del lago", desc: "Dos bancos, entre dos aguas", manada: "Un banco", porque: "van en bancos por los lagos y sifones de bajo tierra", seguridad: "el número: en el banco cuesta elegir a uno" },
    fuente: SLOW,
  },
  {
    id: "gamba-cueva", nombre: "Gamba de las cuevas", medio: "agua", grupo: 5, paso: 0.12, verM: 9,
    sitios: [{ x: 58, z: 34, r: 5 }, { x: 84, z: 166, r: 5 }],
    hogar: { nombre: "Las aguas quietas del lago", desc: "Nubes de unas pocas, casi transparentes", manada: "Una nube", porque: "se juntan donde hay película viva que raspar", seguridad: "la punta de la frente, larga: al proteo le cuesta tragársela" },
    fuente: `${W("Troglocaris")}; ${VJ}`,
  },
  {
    id: "anfipodo-cueva", nombre: "Anfípodo de las cuevas", medio: "fondo", grupo: 5, paso: 0.1, verM: 9,
    sitios: [{ x: 64, z: 40, r: 5 }, { x: 80, z: 172, r: 5 }],
    hogar: { nombre: "El barro del fondo", desc: "Entre las hojas que trae el agua", manada: "Un grupo suelto", porque: "donde se juntan las hojas, se juntan ellos", seguridad: "el barro, donde se entierra" },
    fuente: `${W("Niphargus")}; ${VJ}`,
  },
  {
    id: "murcielago-cueva", nombre: "Murciélago grande de herradura", medio: "aire", grupo: 5, paso: 5, verM: 60,
    sitios: [{ x: 74, z: 282, r: 12 }, { x: 20, z: -215, r: 20 }, { x: -285, z: -150, r: 16 }],
    hogar: { nombre: "Los claros sobre el agua", desc: "Cazan polillas ante el mirador, bajo el gran árbol y junto a la cascada de la meseta", manada: "Una colonia", porque: "duermen y crían en racimos, y salen a cazar cerca unos de otros", seguridad: "el eco: grita por la nariz y sabe qué tiene delante sin luz" },
    fuente: `${W("Greater_horseshoe_bat")} (vuela bajo, de 0,3 a 6 m del suelo)`,
  },
  {
    id: "isopodo-cueva", nombre: "Cochinilla blanca de las cuevas", medio: "suelo", grupo: 4, paso: 0.03, verM: 8,
    sitios: [{ x: 74, z: 286, r: 2.5 }, { x: -285, z: -205, r: 3 }],
    hogar: { nombre: "La madera podrida", desc: "En el mirador y en la meseta, entre el musgo", manada: "Un corro", porque: "se buscan por el olor y así pierden menos agua", seguridad: "se mete en el agua y aguanta sumergida" },
    fuente: `${W("Titanethes_albus")}; ${VJ}`,
  },
  {
    id: "escarabajo-cueva", nombre: "Escarabajo de cuello fino", medio: "suelo", grupo: 3, paso: 0.05, verM: 7,
    sitios: [{ x: 70, z: 288, r: 2.5 }, { x: 24, z: -200, r: 3 }],
    hogar: { nombre: "Lo más húmedo de la roca", desc: "En el mirador y al pie del gran árbol", manada: "Unos pocos", porque: "se juntan donde cae comida: restos y guano", seguridad: "las antenas: nota lo que vibra y se aparta" },
    fuente: `${W("Leptodirus")}; ${VJ}`,
  },
];

const NO = { aviso: "", ataque: "", dano: { kind: "contusion" as const, severidad: 0 }, motivos: [], avisoS: 5, faroles: 0, reality: "real" as const };
/** Cómo trata cada uno a una persona: ninguno puede hacerle daño; casi todos se apartan (las distancias, nuestras). */
export const TRATOS_OASIS: Readonly<Record<string, TratoHumano>> = {
  proteo: { ...NO, sinMotivo: "tolera", medios: ["agua"], avisoM: 2, ataqueM: 0.5, cargaMs: 0.5, carino: "se queda a tu lado y te roza la mano con el hocico", fuente: `${W("Olm")} (ciego, nota el agua que se mueve; vive décadas casi sin moverse); distancias, licencia` },
  "pez-popovo": { ...NO, sinMotivo: "huye", medios: ["agua"], avisoM: 3, ataqueM: 0.5, cargaMs: 1, carino: "el banco se abre y nada a tu alrededor", fuente: `${SLOW} (siglos de pesca con cestas); distancias, licencia` },
  "gamba-cueva": { ...NO, sinMotivo: "huye", medios: ["agua"], avisoM: 1, ataqueM: 0.3, cargaMs: 0.6, fuente: `${W("Troglocaris")} (escapa a coletazos); distancias, licencia` },
  "anfipodo-cueva": { ...NO, sinMotivo: "huye", medios: ["agua"], avisoM: 1, ataqueM: 0.3, cargaMs: 0.4, fuente: `${W("Niphargus")} (se entierra en el barro); distancias, licencia` },
  "murcielago-cueva": { ...NO, sinMotivo: "tolera", medios: ["tierra"], avisoM: 2, ataqueM: 0.5, cargaMs: 5, carino: "da vueltas sobre tu cabeza sin rozarte", fuente: `${W("Greater_horseshoe_bat")} (esquiva por el eco; no ataca a la gente); distancias, licencia` },
  "isopodo-cueva": { ...NO, sinMotivo: "tolera", medios: ["tierra"], avisoM: 0.5, ataqueM: 0.2, cargaMs: 0.05, fuente: `${W("Titanethes_albus")}; distancias, licencia` },
  "escarabajo-cueva": { ...NO, sinMotivo: "huye", medios: ["tierra"], avisoM: 0.5, ataqueM: 0.2, cargaMs: 0.1, fuente: `${W("Leptodirus")} (nota lo que vibra y se aparta); distancias, licencia` },
};
