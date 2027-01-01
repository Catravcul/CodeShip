import { allocate, type PopulationTable, type Trophic } from "@modules/fauna/domain/population";
import type { Traits } from "@modules/fauna/domain/predation";
import type { Defensas } from "@modules/fauna/domain/defensa";
import { hash01 } from "@modules/fauna/domain/roam";
import { fact, type Fact } from "./sources";
import { PERSONAS_SANTUARIO } from "@modules/personajes/data/humanos";

/**
 * LA FAUNA ABISAL DEL SANTUARIO 2 Y SU CADENA ALIMENTICIA (T72; Berón 2026-12-11, D86: «se supone que se debe
 * reconstruir la cadena alimenticia abisal en este caso, es una regla que cada sanctuary cumpla con una cadena
 * alimenticia además de la regla de animales por persona, y el duplicado de tamaño en la flora y fauna también es una
 * regla que se aplica a todos los sanctuarys»; D87; docs/design/santuario2.md §La fauna abisal y su cadena alimenticia).
 *
 * LA CADENA (real, la de las fuentes hidrotermales y el fondo abisal; Van Dover 2000, «The Ecology of Deep-Sea
 * Hydrothermal Vents», Princeton University Press; Smith et al. 2008, Trends in Ecology and Evolution 23: 518–528):
 * - PRODUCTORES sin luz: el TAPETE BACTERIANO de las fuentes (quimiosíntesis con el sulfuro: Jannasch y Mottl 1985,
 *   Science 229: 717–725) y la NIEVE MARINA que cae (restos de lo que vive arriba: Alldredge y Silver 1988);
 * - el ZOOPLANCTON (copépodos) que vive de la nieve marina; los RESTOS (carroña) de los cazados;
 * - los que comen eso (presas): la gamba de las fuentes (sus bacterias), el cerdito de mar y el calamar vampiro (la
 *   nieve marina) y el pez linterna (el zooplancton);
 * - los cazadores del medio (meso): el isópodo gigante (carroñero de los restos y cazador de los cerditos de mar), la
 *   medusa Atolla y el pulpo dumbo (las gambas), el pez víbora y el rape abisal (los peces linterna y las gambas);
 * - el de arriba (ápice): el tiburón duende, que caza a todos los que caben en su boca.
 *
 * LA REGLA DE ANIMALES POR PERSONA (la de todo santuario, reglas.md §6.2; Cold Sanctuary's PopulationPlan,
 * fauna/domain/population.ts `allocate`): tantos animales como personas × K, repartidos 70 / 22 / 8 % por nivel trófico
 * y, dentro del nivel, por el peso de cada especie (lo común que es); dos de cada una al menos. Las personas del 2: todos
 * los humanos y Doménica (`PERSONAS_SANTUARIO`, reglas.md §6.6; hasta el 2027-01-01, sus 12 residentes fijos). K, el ajuste «Animales por persona» de
 * todos los santuarios (T75: antes, 3 fijo): 5 por defecto, 170 animales.
 *
 * EL TAMAÑO (D87, reglas.md §6.3, T75): la fauna, AL DOBLE de su tamaño real, con el tope de 20 m, como el 1 y el 3 (T72
 * la ponía ×200 con tope de 60 m: eso chocaba con la regla; los gigantes del 2 son sus maestros). La biología sigue real
 * (masas, raciones, quién caza a quién); solo crecen el dibujo y las distancias que trae. Para que se encuentren en una
 * esfera de ~1 km, viven en los OASIS de las fuentes hidrotermales del fondo (como los de verdad: la vida del abismo se
 * apiña alrededor de las fuentes, Van Dover 2000) y desde allí se les busca (docs/design/santuario2.md).
 */

/** Dónde vive y cómo se mueve: nada a media agua, flota casi quieto, anda por el fondo de la esfera o vive en las fuentes. */
export type ModoS2 = "nada" | "flota" | "fondo" | "fuente";
/** Lo que no es un animal de la escena y se come: los productores y los restos. */
export type AlimentoS2 = "tapete" | "nieve" | "zooplancton" | "carrona";

export interface EspecieS2 {
  readonly id: string;
  /** «una gamba de las fuentes» (para los verbos: «huye de un tiburón duende»). */
  readonly nombre: string;
  readonly nivel: Trophic;
  /** Su peso en el reparto (lo común que es; nuestro, del orden de su abundancia real). */
  readonly peso: number;
  readonly modo: ModoS2;
  /** Su largo total real (m), del que sale su tamaño dibujado (al doble). */
  readonly largo: Fact<number>;
  /** Su masa real (kg) y sus armas, para la caza (fauna/domain/predation.ts). */
  readonly masaKg: number;
  readonly fuerza: number;
  readonly coraza: number;
  readonly armas: number;
  /** Sus nados: de crucero y a la carrera, en largos de su cuerpo por segundo (al doble). */
  readonly crucero: number;
  readonly carrera: number;
  /** Lo que acierta al atacar (los que cazan). */
  readonly acierto?: number;
  /** Las especies que caza (los que cazan) y lo que come (los demás; y el carroñero que también caza, cuando no caza). */
  readonly caza?: readonly string[];
  readonly come?: readonly AlimentoS2[];
  /** Hambre por día (1: necesita comer cada día; los del abismo, menos). */
  readonly hambre: number;
  /** Kg (reales) de su ración de un día. */
  readonly racionKg: number;
  /** Lo que come, con su fuente. */
  readonly dieta: string;
}

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const DRAZEN = "Drazen y Seibel 2007, Limnology and Oceanography 52: 2306–2316 (los peces y cefalópodos de las profundidades nadan y gastan poco)";

export const ESPECIES_S2: readonly EspecieS2[] = [
  // ── Presas: comen productores o restos ──
  { id: "gamba-hidrotermal", nombre: "una gamba de las fuentes", nivel: "presa", peso: 3, modo: "fuente", largo: fact(0.05, "real", W("Rimicaris_exoculata")), masaKg: 0.004, fuerza: 0.05, coraza: 0.3, armas: 0, crucero: 0.4, carrera: 1.5, come: ["tapete"], hambre: 1, racionKg: 0.0004, dieta: "las bacterias quimiosintéticas que cultiva en las branquias (Zbinden et al. 2008)" },
  { id: "cerdito-de-mar", nombre: "un cerdito de mar", nivel: "presa", peso: 2, modo: "fondo", largo: fact(0.15, "real", W("Scotoplanes")), masaKg: 0.08, fuerza: 0.05, coraza: 0.2, armas: 0, crucero: 0.1, carrera: 0.2, come: ["nieve"], hambre: 1, racionKg: 0.004, dieta: "el lodo con la nieve marina fresca (Miller et al. 2000)" },
  { id: "pez-linterna", nombre: "un pez linterna", nivel: "presa", peso: 2, modo: "nada", largo: fact(0.1, "real", W("Myctophum_punctatum")), masaKg: 0.01, fuerza: 0.1, coraza: 0, armas: 0, crucero: 0.6, carrera: 2, come: ["zooplancton"], hambre: 1, racionKg: 0.0006, dieta: "copépodos y otro zooplancton (Wikipedia, Lanternfish)" },
  { id: "calamar-vampiro", nombre: "un calamar vampiro", nivel: "presa", peso: 1, modo: "nada", largo: fact(0.3, "real", W("Vampire_squid")), masaKg: 0.3, fuerza: 0.15, coraza: 0, armas: 0.05, crucero: 0.3, carrera: 1.2, come: ["nieve"], hambre: 0.6, racionKg: 0.006, dieta: "la nieve marina, que recoge con sus filamentos (Hoving y Robison 2012)" },

  // ── Meso: cazan a las presas ──
  { id: "isopodo-gigante", nombre: "un isópodo gigante", nivel: "meso", peso: 1, modo: "fondo", largo: fact(0.36, "real", W("Bathynomus_giganteus")), masaKg: 1.7, fuerza: 0.4, coraza: 0.8, armas: 0.3, crucero: 0.15, carrera: 0.4, acierto: 0.4, caza: ["cerdito-de-mar"], come: ["carrona", "nieve"], hambre: 0.2, racionKg: 0.02, dieta: "carroñero (los restos que caen y los de los cazados) y cazador de presas lentas como los pepinos de mar (Wikipedia, Bathynomus giganteus)" },
  { id: "medusa-atolla", nombre: "una medusa Atolla", nivel: "meso", peso: 1, modo: "nada", largo: fact(0.17, "real", W("Atolla_wyvillei")), masaKg: 0.2, fuerza: 0.05, coraza: 0, armas: 0.6, crucero: 0.2, carrera: 0.4, acierto: 0.3, caza: ["gamba-hidrotermal"], hambre: 0.5, racionKg: 0.004, dieta: "crustáceos pequeños que atrapa con los tentáculos (Wikipedia, Atolla wyvillei)" },
  { id: "pulpo-dumbo", nombre: "un pulpo dumbo", nivel: "meso", peso: 0.5, modo: "nada", largo: fact(0.3, "real", W("Grimpoteuthis")), masaKg: 0.5, fuerza: 0.3, coraza: 0, armas: 0.5, crucero: 0.3, carrera: 1, acierto: 0.4, caza: ["gamba-hidrotermal"], hambre: 0.5, racionKg: 0.01, dieta: "copépodos, isópodos, anfípodos y gusanos del fondo (Wikipedia, Grimpoteuthis)" },
  { id: "pez-vibora", nombre: "un pez víbora", nivel: "meso", peso: 1, modo: "flota", largo: fact(0.35, "real", W("Sloane%27s_viperfish")), masaKg: 0.2, fuerza: 0.3, coraza: 0, armas: 0.8, crucero: 0.3, carrera: 2.5, acierto: 0.4, caza: ["pez-linterna", "gamba-hidrotermal"], hambre: 0.4, racionKg: 0.008, dieta: "peces linterna y gambas (Sutton y Hopkins 1996, Marine Biology 127: 179–192)" },
  { id: "rape-abisal", nombre: "un rape abisal", nivel: "meso", peso: 0.5, modo: "flota", largo: fact(0.18, "real", W("Melanocetus_johnsonii")), masaKg: 0.3, fuerza: 0.3, coraza: 0, armas: 0.8, crucero: 0.15, carrera: 1.5, acierto: 0.5, caza: ["pez-linterna", "gamba-hidrotermal"], hambre: 0.3, racionKg: 0.01, dieta: "peces y crustáceos que atrae con su esca (Pietsch 2009)" },
  // ── Ápice ──
  { id: "tiburon-duende", nombre: "un tiburón duende", nivel: "apice", peso: 0.3, modo: "nada", largo: fact(3.5, "real", W("Goblin_shark")), masaKg: 210, fuerza: 0.7, coraza: 0.2, armas: 0.9, crucero: 0.2, carrera: 0.8, acierto: 0.5, caza: ["pez-vibora", "rape-abisal", "pez-linterna", "calamar-vampiro", "isopodo-gigante", "pulpo-dumbo"], hambre: 0.3, racionKg: 2, dieta: "peces de las profundidades, calamares y crustáceos (Nakaya et al. 2016; Wikipedia, Goblin shark)" },
];
export const especieS2 = (id: string): EspecieS2 | undefined => ESPECIES_S2.find((e) => e.id === id);
export const NADO_FUENTE = DRAZEN;

/** Un productor o un resto (kg reales en toda la esfera). */
export interface AlimentoDef {
  readonly id: AlimentoS2;
  readonly nombre: string;
  /** Al empezar y el máximo que cabe (kg). */
  readonly kg0: number;
  readonly maxKg: number;
  /** Lo que crece por día sobre lo que hay (crecimiento logístico), o lo que llega por día (kg). */
  readonly crece?: number;
  readonly llega?: number;
  /** Lo que se pierde por día (se pudre, se hunde, lo comen las bacterias), sobre lo que hay. */
  readonly pierde: number;
  readonly fuente: string;
}
export const ALIMENTOS_S2: readonly AlimentoDef[] = [
  { id: "tapete", nombre: "el tapete de bacterias de las fuentes", kg0: 4, maxKg: 8, crece: 1.5, pierde: 0, fuente: "real: las bacterias del azufre (Beggiatoa, Sulfurovum) hacen tapetes sobre las fuentes con el sulfuro y el oxígeno (Jannasch y Mottl 1985, Science 229: 717–725); su ritmo, nuestro" },
  { id: "nieve", nombre: "la nieve marina", kg0: 2, maxKg: 6, llega: 0.4, pierde: 0.1, fuente: "real: los restos que caen de arriba (Alldredge y Silver 1988, Progress in Oceanography 20: 41–82); en la nave, los del agua de mar de la esclusa y los de la propia esfera (nuestro)" },
  { id: "zooplancton", nombre: "el zooplancton (copépodos)", kg0: 1, maxKg: 3, crece: 0.6, pierde: 0.1, fuente: "real: los copépodos comen la nieve marina (Steinberg et al. 2008, Deep-Sea Research I 55: 1615–1635); su ritmo, nuestro" },
  { id: "carrona", nombre: "los restos de los cazados", kg0: 0.5, maxKg: 50, pierde: 0.2, fuente: "real: los carroñeros del fondo, como el isópodo gigante, viven de ellos (Wikipedia, Bathynomus giganteus); se pudren en días (nuestro)" },
];

/** La regla de animales por persona del 2 (fauna/domain/population.ts): los pesos y los niveles de sus especies. */
export const S2_POPULATION: PopulationTable = {
  perHuman: Object.fromEntries(ESPECIES_S2.map((e) => [e.id, e.peso])),
  level: Object.fromEntries(ESPECIES_S2.map((e) => [e.id, e.nivel])),
};
/** Cuántos animales por persona en el 2 (T75): el ajuste «Animales por persona» de todos los santuarios, 5 por defecto. */
export const ABISALES_POR_PERSONA = fact(5, "licencia", "reglas.md §6.2: el ajuste «Animales por persona» (3–6, 5 por defecto), el mismo para todos los santuarios");
/** Las personas del 2: todos los humanos y Doménica (reglas.md §6.6; hasta el 2027-01-01, los 12 residentes de su planta). */
export const personasS2 = (): number => PERSONAS_SANTUARIO;

/** Cuántos de cada especie nadan en la nave (la regla de animales por persona): especie → individuos. */
export function faunaS2Plan(k = ABISALES_POR_PERSONA.value, personas = personasS2()): Map<string, number> {
  return allocate(Math.max(0, Math.round(k * personas)), ESPECIES_S2.map((e) => e.id), S2_POPULATION).counts;
}

/** D87 (reglas.md §6.3; T75): la flora y la fauna del 2, al doble de su tamaño real; sin tope desde D175 (antes, 20 m). */
export const FUERA_S2 = { flora: 2, animales: 2 } as const;
export const DOBLE_FAUNA_S2 = fact(FUERA_S2.animales, "licencia", "Berón 2026-12-11 (D87): «el duplicado de tamaño en la flora y fauna también es una regla que se aplica a todos los sanctuarys»; 2026-12-15 (D175): sin tope de 20 m");
export const escalaS2 = (id: string): number => (especieS2(id) ? FUERA_S2.animales : 1);
/** Su largo dibujado (m): el real, al doble. */
export const largoDibujoS2 = (id: string): number => (especieS2(id)?.largo.value ?? 0) * escalaS2(id);

/** Sus rasgos para la caza y la huida (fauna/domain/predation.ts), con los nados y los sentidos a su tamaño dibujado. */
export function rasgosS2(e: EspecieS2): Traits {
  const L = largoDibujoS2(e.id);
  return {
    massKg: e.masaKg,
    strength: e.fuerza,
    armour: e.coraza,
    agility: 0.4,
    armament: e.armas,
    packFactor: 0,
    diet: e.caza ? "carnivoro" : "omnivoro",
    medium: "agua",
    runMs: e.carrera * L,
    senseM: 6 + 4 * L,
    huntSuccess: e.acierto ?? 0,
    hungerPerDay: e.hambre,
    rangeM: 500,
    eats: e.caza ?? [],
  };
}

/**
 * EL CELO Y SU ÉPOCA EN EL 2 (D103, T80; relevos de T72 y T75): cada especie, en los meses en que se aparea la de
 * verdad (`meses`); sin `meses`, la especie se reproduce todo el año y cada adulto tiene su propio mes (lo real para la
 * mayoría de los animales del abismo, sin estaciones: Young 2003, «Reproduction», en Tyler (ed.), Ecosystems of the
 * Deep Oceans, Elsevier). Solo los adultos (las crías no) entran en celo.
 */
export interface CeloS2 {
  readonly meses?: readonly number[];
  readonly fuente: string;
}
export const CELO_S2: Readonly<Record<string, CeloS2>> = {
  "gamba-hidrotermal": { meses: [12, 1], fuente: "real: las hembras llevan los huevos de enero a abril (Methou et al. 2022, Ecology and Evolution 12: e9076, doi:10.1002/ece3.9076); el celo, justo antes (supuesto)" },
  "cerdito-de-mar": { fuente: "supuesto: no se conoce su época; las holoturias del abismo, sin estaciones, suelen reproducirse todo el año (Young 2003)" },
  "pez-linterna": { fuente: "supuesto: desova en una época larga, con picos según el mar (Wikipedia, Lanternfish); aquí, todo el año" },
  "calamar-vampiro": { fuente: "real: se reproduce muchas veces a lo largo de la vida, sin época (Hoving et al. 2015, Current Biology 25: R322–R323)" },
  "isopodo-gigante": { fuente: "supuesto: no se conoce su época (Wikipedia, Bathynomus giganteus); aquí, todo el año" },
  "medusa-atolla": { fuente: "supuesto: no se conoce su época; aquí, todo el año" },
  "pulpo-dumbo": { fuente: "real: los pulpos cirrados desovan de continuo, con huevos de todas las edades a la vez (Villanueva 1992, Marine Biology 114: 265–275)" },
  "pez-vibora": { fuente: "supuesto: no se conoce bien su época (Wikipedia, Sloane's viperfish); aquí, todo el año" },
  "rape-abisal": { fuente: "supuesto: no se conoce su época (Pietsch 2009, Oceanic Anglerfishes); aquí, todo el año" },
  "tiburon-duende": { fuente: "supuesto: casi nada se sabe de su reproducción (Wikipedia, Goblin shark); aquí, todo el año" },
};
const MES_NOMBRE = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** Su época en palabras («diciembre y enero», «todo el año»). */
export function epocaCeloS2(id: string): string {
  const m = CELO_S2[id]?.meses;
  if (!m?.length) return "todo el año (cada adulto, su mes)";
  const n = m.map((x) => MES_NOMBRE[x - 1]!);
  return n.length === 1 ? n[0]! : `${n.slice(0, -1).join(", ")} y ${n.at(-1)}`;
}
/** ¿Está en celo el animal `n` de la especie `id` en el mes `mes` (1–12)? (Solo los adultos: quien llama lo mira.) */
export function enCeloS2(id: string, n: number, mes: number): boolean {
  const m = CELO_S2[id]?.meses;
  return m?.length ? m.includes(mes) : 1 + Math.floor(hash01(n, 12) * 12) === mes;
}

/**
 * LAS MADRES QUE DEFIENDEN A SUS CRÍAS EN EL 2 (D10, D103, T80; fauna/domain/defensa.ts, como el 1). En el abismo casi
 * ninguna cuida a sus crías: solo las que las llevan encima. Las demás, fuera, con su motivo (`SIN_DEFENSA_S2`).
 */
export const DEFENSAS_S2: Defensas = {
  "isopodo-gigante": { verb: "se enrosca sobre sus mancas, la coraza hacia fuera", cria: "se mete bajo el vientre de su madre", alcanceM: 4 },
  "gamba-hidrotermal": { verb: "se aparta con su puesta bajo el abdomen, metida en el enjambre", cria: "se esconde en el enjambre, junto a su madre", alcanceM: 2, enGrupo: true },
};
export const DEFENSAS_S2_FUENTES: Readonly<Record<string, string>> = {
  "isopodo-gigante": "real: la hembra lleva los huevos en su bolsa (marsupio) y las crías salen como mancas, adultos en pequeño (Wikipedia, Bathynomus giganteus); que se enrosque sobre ellas, nuestro (es como se defiende de adulto)",
  "gamba-hidrotermal": "real: las hembras llevan la puesta pegada bajo el abdomen y viven en enjambres de miles sobre las chimeneas (Methou et al. 2022); que el enjambre la cubra, nuestro",
};
export const SIN_DEFENSA_S2: Readonly<Record<string, string>> = {
  "cerdito-de-mar": "suelta los huevos al agua y no los cuida (real, las holoturias del abismo: Young 2003)",
  "pez-linterna": "desova en el agua, sin cuidar la puesta (real: Wikipedia, Lanternfish)",
  "calamar-vampiro": "suelta los huevos al agua, sin cuidarlos (real: Hoving et al. 2015)",
  "medusa-atolla": "sus larvas viven solas en el plancton (real, las medusas del abismo)",
  "pulpo-dumbo": "pone los huevos uno a uno sobre corales y piedras y los deja (real: Villanueva 1992)",
  "pez-vibora": "desova en el agua; las larvas viven solas (real: Wikipedia, Sloane's viperfish)",
  "rape-abisal": "suelta los huevos en una cinta que flota, sin cuidarla (real: Pietsch 2009)",
  "tiburon-duende": "nace ya formado y vive solo desde el principio (supuesto, como los demás tiburones sin placenta: Wikipedia, Goblin shark)",
};
