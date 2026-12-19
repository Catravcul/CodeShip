import { FUENTE, dato, type Dato } from "./fuentes";

/**
 * LAS CAPAS DEL SOL (D167; docs/design/santuario8-sol.md §1), de dentro afuera, con sus números reales y su fuente.
 * Las del interior se miden en fracción del radio solar desde el centro; las de la atmósfera, en km sobre la fotosfera.
 * La misión al núcleo (T126) las recorre de fuera adentro con `recorridoAlNucleo`.
 */

/** Radio medio del Sol, km (real). */
export const RADIO_SOL_KM: Dato = dato(695_700, "real", FUENTE.factSheet, "radio volumétrico medio");

export type CapaId = "nucleo" | "radiativa" | "convectiva" | "fotosfera" | "cromosfera" | "transicion" | "corona";

export interface Capa {
  readonly id: CapaId;
  readonly nombre: string;
  /** Dónde empieza y acaba, km desde el centro (la atmósfera: R☉ + su altura). */
  readonly desdeKm: Dato;
  readonly hastaKm: Dato;
  /** Temperatura al empezar y al acabar (de dentro afuera), K. */
  readonly temperaturaK: Dato<readonly [number, number]>;
  /** Densidad al empezar y al acabar, kg/m³, si la fuente la da. */
  readonly densidadKgM3?: Dato<readonly [number, number]>;
  /** Presión, bar, si la fuente la da. */
  readonly presionBar?: Dato<number>;
  /** Cómo sale la energía por ella, o qué se ve. */
  readonly que: string;
  /** Lo que se dibuja de ella en la escena de la fotosfera (o «no se ve desde aquí»). */
  readonly enEscena: string;
}

const R = RADIO_SOL_KM.valor;
/** °C → K (las páginas de NASA dan grados Celsius; a millones de grados la diferencia no importa, pero se suma). */
const k = (c: number) => c + 273;

export const CAPAS_SOL: readonly Capa[] = [
  {
    id: "nucleo",
    nombre: "El núcleo",
    desdeKm: dato(0, "real", FUENTE.interior),
    hastaKm: dato(0.25 * R, "real", FUENTE.interior, "el 25 % interior, unos 175 000 km"),
    temperaturaK: dato([1.571e7, 0.5 * 1.571e7] as const, "real", `${FUENTE.factSheet}; ${FUENTE.interior}`, "en el borde, la mitad que en el centro"),
    densidadKgM3: dato([1.622e5, 2e4] as const, "real", `${FUENTE.factSheet}; ${FUENTE.interior}`, "150 g/cm³ en el centro, 20 g/cm³ en el borde"),
    presionBar: dato(2.477e11, "real", FUENTE.factSheet, "presión central"),
    que: "La gravedad aprieta el hidrógeno hasta fundirlo en helio (cadena protón-protón): el motor del Sol. Calor y presión se crean el uno al otro.",
    enEscena: "No se ve desde la fotosfera: es el destino de la primera misión (T126).",
  },
  {
    id: "radiativa",
    nombre: "La zona radiativa",
    desdeKm: dato(0.25 * R, "real", FUENTE.interior),
    hastaKm: dato(0.7 * R, "real", FUENTE.interior),
    temperaturaK: dato([k(7e6), k(2e6)] as const, "real", FUENTE.interior),
    densidadKgM3: dato([2e4, 200] as const, "real", FUENTE.interior, "de 20 a 0,2 g/cm³"),
    que: "La energía sale como luz que rebota de átomo en átomo: tarda unos 170 000 años en cruzarla. En su techo, la tacoclina, nace el campo magnético (dínamo).",
    enEscena: "No se ve desde la fotosfera.",
  },
  {
    id: "convectiva",
    nombre: "La zona convectiva",
    desdeKm: dato(0.7 * R, "real", FUENTE.interior, "desde unos 200 000 km de profundidad"),
    hastaKm: dato(R, "real", FUENTE.interior),
    temperaturaK: dato([k(2e6), 5772] as const, "real", `${FUENTE.interior}; ${FUENTE.factSheet}`),
    densidadKgM3: dato([200, 2e-4] as const, "real", FUENTE.interior, "0,0000002 g/cm³ en la superficie"),
    que: "El plasma hierve: sube caliente, se enfría y baja. Sus burbujas asoman arriba como gránulos (~1 000 km, ~20 min, más de 7 km/s) y supergránulos (~35 000 km).",
    enEscena: "Su techo es la granulación del suelo, que se mueve.",
  },
  {
    id: "fotosfera",
    nombre: "La fotosfera",
    desdeKm: dato(R, "real", FUENTE.superficie),
    hastaKm: dato(R + 100, "real", FUENTE.superficie, "unos 100 km según MSFC; NASA dice unos 400 km (250 millas)"),
    temperaturaK: dato([5772, 5772] as const, "real", FUENTE.factSheet, "temperatura efectiva; las manchas, ~3 700 K en su centro"),
    densidadKgM3: dato([2e-4, 2e-4] as const, "real", FUENTE.interior),
    que: "La superficie visible: plasma sin suelo. Gránulos brillantes con calles oscuras entre ellos y manchas más frías donde el campo magnético frena la convección.",
    enEscena: "El «suelo» de la escena: gránulos animados, manchas con umbra y penumbra.",
  },
  {
    id: "cromosfera",
    nombre: "La cromosfera",
    desdeKm: dato(R + 100, "real", FUENTE.superficie),
    hastaKm: dato(R + 2100, "licencia", FUENTE.cromosfera, "MSFC la llama capa irregular sin dar su grosor; ~2 000 km es el valor de manual"),
    temperaturaK: dato([k(6000), k(20000)] as const, "real", FUENTE.cromosfera, "la temperatura SUBE al alejarse"),
    que: "Una capa fina y rojiza (la luz H-alfa del hidrógeno) donde la temperatura vuelve a subir.",
    enEscena: "El velo rojo del horizonte.",
  },
  {
    id: "transicion",
    nombre: "La región de transición",
    desdeKm: dato(R + 2100, "licencia", FUENTE.nasaFacts),
    hastaKm: dato(R + 2200, "licencia", FUENTE.nasaFacts, "NASA: «la capa fina donde la cromosfera se calienta deprisa y se vuelve corona»"),
    temperaturaK: dato([k(20000), k(2e6)] as const, "real", FUENTE.nasaFacts),
    que: "La capa fina donde la cromosfera se calienta de golpe y se vuelve corona.",
    enEscena: "Entre el velo rojo y el cielo blanco.",
  },
  {
    id: "corona",
    nombre: "La corona",
    desdeKm: dato(R + 2200, "licencia", FUENTE.nasaFacts),
    hastaKm: dato(R + 5 * R, "licencia", FUENTE.nasaFacts, "se extiende millones de km y se vuelve viento solar"),
    temperaturaK: dato([k(2e6), k(2e6)] as const, "real", FUENTE.nasaFacts, "hasta 2 millones de °C"),
    que: "La atmósfera exterior, tenue y a millones de grados; de ella sale el viento solar.",
    enEscena: "El cielo nacarado sobre la escena.",
  },
];

/** Las protuberancias (y sus filamentos): no son una capa sino plasma suspendido en la corona por el campo magnético. */
export const PROTUBERANCIA = {
  que: "Plasma más frío y denso que la corona, suspendido sobre la superficie por un campo magnético local fuerte, en arcos de decenas de miles de km que duran días o meses.",
  sostenidaPor: dato("campo magnético local", "real", FUENTE.nasaFacts),
  temperaturaK: dato([5000, 10000] as const, "real", FUENTE.protuberanciasPlasma),
  /** Electrones por m³ (10⁹–10¹¹ por cm³). */
  densidadM3: dato([1e15, 1e17] as const, "real", FUENTE.protuberanciasPlasma),
  /** Campo magnético de las protuberancias quietas, gauss. */
  campoG: dato([3, 30] as const, "real", FUENTE.protuberanciasCampo),
  alturaKm: dato([10_000, 100_000] as const, "real", FUENTE.protuberanciasCampo, "decenas de miles de km"),
} as const;

/** La capa en un radio (km desde el centro); la corona más allá de todo. */
export function capaEn(rKm: number): Capa {
  return CAPAS_SOL.find((c) => rKm >= c.desdeKm.valor && rKm < c.hastaKm.valor) ?? CAPAS_SOL[CAPAS_SOL.length - 1]!;
}

/** Un tramo del descenso: la capa y las profundidades (km bajo la fotosfera) donde empieza y acaba. */
export interface TramoDescenso {
  readonly capa: Capa;
  readonly desdeProfKm: number;
  readonly hastaProfKm: number;
}

/**
 * PARA LA MISIÓN (T126): las capas que se cruzan bajando desde la fotosfera hasta el centro, de fuera adentro, con la
 * profundidad (km bajo la superficie) de cada tramo. La última es el núcleo y acaba en R☉ (el centro).
 */
export function recorridoAlNucleo(): readonly TramoDescenso[] {
  return CAPAS_SOL.filter((c) => c.hastaKm.valor <= R)
    .slice()
    .reverse()
    .map((c) => ({ capa: c, desdeProfKm: R - c.hastaKm.valor, hastaProfKm: R - c.desdeKm.valor }));
}
