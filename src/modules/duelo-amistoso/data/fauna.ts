import type { Accion } from "@modules/fauna/data/morfologia/conductas";
import type { Plan } from "@modules/fauna/data/morfologia/tipos";

/**
 * CON QUÉ JUEGA CADA ANIMAL EN SU DUELO (application/fauna.ts; docs/design/duelo-amistoso.md §Toda la fauna). Lo que una
 * especie hace sale de su galería de conductas (fauna/data/morfologia, con su fuente); aquí, cómo se llama cada gesto
 * cuando es un ataque, lo que hace cada plan de cuerpo si su galería no tiene bastantes, y lo más propio de algunas.
 * Una especie nueva no necesita nada de aquí: juega con lo de su galería y lo de su plan.
 */
export interface GolpeFauna {
  readonly nombre: string;
  readonly gesto: Accion;
  /** De frente y con todo su peso: no se bloquea. Los demás vienen por un lado, cada vez por el otro. */
  readonly peso?: true;
}
const g = (nombre: string, gesto: Accion, peso?: true): GolpeFauna => ({ nombre, gesto, ...(peso ? { peso } : {}) });

/** Los gestos de una conducta que valen de ataque en el juego. */
export const DE_GESTO: Readonly<Partial<Record<Accion, GolpeFauna>>> = {
  morder: g("Mordisco de juego", "morder"),
  luchar: g("Empujón", "luchar"),
  embestir: g("Embestida", "embestir", true),
  coletazo: g("Coletazo", "coletazo"),
  abalanzarse: g("Se abalanza", "abalanzarse", true),
  saltar: g("El salto", "saltar", true),
  erguido: g("Se alza y te empuja", "erguido"),
  amenaza: g("Se te encara", "amenaza"),
};

/** Lo de cada plan de cuerpo, hasta tener tres. */
export const DE_PLAN: Readonly<Partial<Record<Plan, readonly GolpeFauna[]>>> = {
  cuadrupedo: [g("Empujón", "luchar"), g("Embestida", "embestir", true), g("Te pasa rozando", "correr")],
  ave: [g("Picotazo", "comer"), g("Aletazo", "amenaza"), g("Se te echa encima", "embestir", true)],
  insecto: [g("Pasada rasante", "volar"), g("Aleteo en la cara", "vibrar"), g("Se lanza contra ti", "embestir", true)],
  cetaceo: [g("Coletazo", "coletazo"), g("Te pasa rozando", "nadar"), g("Embestida", "embestir", true)],
  pinnipedo: [g("Se te encara", "amenaza"), g("Aletazo", "luchar"), g("Todo su peso encima", "embestir", true)],
  serpiente: [g("Mordisco de juego", "morder"), g("Se te encara", "amenaza"), g("Te rodea con su cuerpo", "luchar", true)],
  cefalopodo: [g("Te rodea con los brazos", "amenaza"), g("Te pasa rozando", "nadar"), g("Un chorro de agua", "escupir", true)],
};
/** Los demás planes: dentro y fuera del agua. */
export const DE_CUALQUIERA: readonly GolpeFauna[] = [g("Te pasa rozando", "andar"), g("Se te encara", "amenaza"), g("Se te echa encima", "embestir", true)];

/** Lo más propio de una especie (su conducta está en la galería), lo primero que hace. */
export const PROPIO: Readonly<Record<string, readonly GolpeFauna[]>> = {
  "oso-polar": [g("Zarpazo", "luchar")],
  leon: [g("Zarpazo", "luchar")],
  jaguar: [g("Zarpazo", "luchar")],
  "leopardo-africano": [g("Zarpazo", "luchar")],
  guepardo: [g("Zancadilla a la carrera", "correr")],
  triceratops: [g("Cornada", "embestir", true)],
  "rinoceronte-negro": [g("Cornada", "embestir", true)],
  "bufalo-cafre": [g("Cornada", "embestir", true)],
  "buey-almizclero": [g("Topetazo", "embestir", true)],
  reno: [g("Golpe de astas", "embestir", true)],
  nu: [g("Golpe de cuernos", "embestir", true)],
  "gacela-thomson": [g("Golpe de cuernos", "embestir", true)],
  anquilosaurio: [g("Mazazo con la cola", "coletazo")],
  paquicefalosaurio: [g("Cabezazo", "embestir", true)],
  tiranosaurio: [g("Dentellada", "morder", true)],
  edmontosaurio: [g("Coletazo", "coletazo")],
  anzu: [g("Arañazo", "luchar")],
  aquerorraptor: [g("Te sujeta con la garra", "abalanzarse", true)],
  cebra: [g("Coz", "coletazo")],
  avestruz: [g("Coz", "luchar")],
  jirafa: [g("Cuellazo", "luchar")],
  "elefante-africano": [g("Trompazo", "luchar")],
  morsa: [g("Colmillazo", "amenaza")],
  meganeura: [g("Te atrapa al vuelo", "embestir", true)],
  arthropleura: [g("Te pasa por encima", "andar", true)],
  hibbertopterus: [g("Te rastrilla con las patas", "comer")],
  pulmonoscorpius: [g("Amago de aguijón", "amenaza"), g("Pellizco con la pinza", "comer")],
  myriacantherpestes: [g("Se eriza de púas", "amenaza", true)],
};

/**
 * Los que atacan juntos: se reta a uno y entran los suyos que estén cerca (Berón 2026-12-07 18:02: «no es posible retar a un
 * individuo sino que entra toda la manada»), hasta este número; con el nombre de la conducta de su galería que lo dice.
 */
export const EN_MANADA: Readonly<Record<string, { readonly n: number; readonly conducta: string }>> = {
  "lobo-artico": { n: 4, conducta: "Caza bueyes en manada" },
  orca: { n: 4, conducta: "Cazan con una ola" },
  leon: { n: 3, conducta: "Las leonas cazan juntas un ñu" },
  "hiena-manchada": { n: 4, conducta: "Se juntan contra los leones" },
  licaon: { n: 4, conducta: "Caza por agotamiento" },
  "bufalo-cafre": { n: 3, conducta: "La manada carga contra los leones" },
  babuino: { n: 3, conducta: "Plantan cara al leopardo" },
};
