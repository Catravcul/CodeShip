import { FUENTES_LENGAI } from "../data/lengai";
import { CHARCA, KOPJES, MADRIGUERA, TERMITEROS, rodeoDeLazo, type Lugar } from "./terreno";
import { dondeFuera, type Fuera } from "@modules/polo/domain/hogares";
export { dondeFuera, type Fuera } from "@modules/polo/domain/hogares";

/**
 * How tall a nomad father stands at scale 1: as drawn (his figure, adapters/three/morfologia.ts) and a tenth more for a
 * raised head or trunk. The giraffe's figure stands 5.2 m (Wikipedia: Giraffe, males up to 5.7 m); the elephant's 5.3 m,
 * his head over his 4 m shoulder (Wikipedia: African bush elephant). Times his scale and the savanna's 2 outside; the
 * figures' test (adapters/three/nomadas-alto.test.ts) keeps it so.
 */
export const ALTO_NOMADA_M: Readonly<Record<string, number>> = { jirafa: 5.7, "elefante-africano": 5.9 };

/**
 * A nomad father's way (dondeFuera's loop) for one `alto` metres tall: round the tree-buildings where he does not fit under
 * their floors or among their roots (terreno.ts rodeoDeLazo). Its point at minute `tMin`, `fase` his place in the group.
 */
export function caminoNomada(f: Fuera, alto: number): (tMin: number, fase?: number) => { x: number; z: number } {
  if (f.modo !== "nomada" || !f.ruta) return () => dondeFuera(f, 0);
  const { vueltaMin } = f.ruta;
  const lazo = rodeoDeLazo((u) => dondeFuera(f, u * vueltaMin), alto);
  return (tMin, fase = 0) => lazo(fase / (Math.PI * 2) + tMin / vueltaMin);
}

/**
 * UNA FAMILIA POR ESPECIE, CADA UNA EN SU HOGAR (Berón 2026-12-17: «nos quedamos con un solo pack o familia por especie de
 * momento»; receta-escenario.md, fase 2). Cada especie de la sabana tiene UNA familia real (quién la forma y a qué tamaño
 * van las crías) y UN hogar, el sitio donde vive o cría, construido antes que el animal (adapters/three/lengai-arte.ts):
 *
 * - león: la manada en la grieta del kopje grande de Gol (el macho, la leona y sus tres cachorros);
 * - guepardo: la madre con cuatro cachorros escondidos en la hierba alta junto a su termitero-atalaya;
 * - hiena manchada: la matriarca, una hija joven y dos crías en la madriguera comunal;
 * - elefante: la familia de la matriarca entre la charca y el baobab;
 * - hipopótamo: la madre y su cría en lo hondo de la charca;
 * - jirafa: la madre, su cría y un joven en el bosque de acacias;
 * - ñu, cebra, gacela de Thomson: en la llanura de hierba corta (para ver venir al depredador);
 * - búfalo: la vaca con su ternero y su añojo en la hierba alta, cerca del agua.
 * Puro.
 */
export interface Miembro {
  readonly rol: string;
  /** Its size against an adult of its kind (the library's figure ×this). */
  readonly escala: number;
}

export interface Seguridad {
  /** Within this radius, m, none of `sinLugares` and no home of `lejosDe`. */
  readonly m: number;
  readonly motivo: string;
  readonly sinLugares?: readonly Lugar[];
  readonly lejosDe?: readonly string[];
  /** At most this far from the waterhole's water, m (it drinks every day). */
  readonly aguaMaxM?: number;
}

export interface Hogar {
  readonly especie: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  readonly miembros: readonly Miembro[];
  /** Where the father is (in its kind) when he is not in `miembros`. */
  readonly padre: string;
  /**
   * The father away from home, drawn where he is (Berón 2026-12-17 21:03: «algunas familias no tenían padre»): `cerca`,
   * his own spot by it, or `nomada`, a loop he keeps going round (the polo's phase 2, polo/domain/hogares.ts). Empty
   * when he lives at home (the lion, the zebra stallion).
   */
  readonly fuera: readonly Fuera[];
  /** The home's radius, m, and the room each member needs in it, m² (×2 like them; ours). */
  readonly areaM: number;
  readonly m2PorMiembro: number;
  readonly manada: { readonly familias: 1; readonly nombre: string; readonly porque: string };
  readonly seguridad: Seguridad;
  /** How near the Mapa leaves her (a mother with young charges inside her warning distance). */
  readonly vistaM: number;
  readonly fuente: string;
}

/** Where each kind can be, by the kind of place. */
export const LUGARES_DE: Readonly<Record<string, readonly Lugar[]>> = {
  leon: ["kopje", "hierba-corta", "hierba-alta", "acacias", "orilla"],
  guepardo: ["hierba-alta", "hierba-corta"],
  "hiena-manchada": ["hierba-alta", "hierba-corta", "orilla"],
  "elefante-africano": ["orilla", "hierba-corta", "hierba-alta", "acacias", "charca"],
  hipopotamo: ["charca", "orilla"],
  jirafa: ["acacias", "hierba-alta", "hierba-corta"],
  nu: ["hierba-corta", "orilla"],
  cebra: ["hierba-corta", "orilla"],
  "gacela-thomson": ["hierba-corta"],
  "bufalo-cafre": ["hierba-alta", "orilla", "hierba-corta"],
};

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const sola = (nombre: string, porque: string) => ({ familias: 1 as const, nombre, porque: `${porque} Por ahora una sola familia (Berón 2026-12-17).` });
const gol = KOPJES[0]!;
const atalaya = TERMITEROS.find((t) => t.id === "atalaya")!;

export const HOGARES_LENGAI: readonly Hogar[] = [
  {
    especie: "leon",
    nombre: "La grieta del kopje grande de Gol",
    desc: "Una grieta a la sombra entre los bloques de granito del lado sur del kopje: los cachorros se esconden dentro y la leona vigila la llanura desde la roca",
    x: gol.x + 6,
    z: gol.z + 30,
    miembros: [
      { rol: "macho de la manada", escala: 1 },
      { rol: "leona", escala: 0.85 },
      { rol: "cachorro", escala: 0.3 },
      { rol: "cachorro", escala: 0.3 },
      { rol: "cachorra", escala: 0.28 },
    ],
    padre: "El macho vive con la manada y la defiende de otros machos; descansa con ella en el kopje (la leona caza)",
    fuera: [],
    areaM: 26,
    m2PorMiembro: 60,
    manada: sola("la manada de Gol", "Los leones viven en manadas de hembras emparentadas con sus cachorros y uno a tres machos."),
    seguridad: { m: 30, motivo: "en lo alto de la roca, a la sombra, se ve venir todo y las grietas esconden a los cachorros", sinLugares: ["charca"] },
    vistaM: 75,
    fuente: `${FUENTES_LENGAI.gol}; ${FUENTES_LENGAI.kopje}; ${W("Lion")} (la manada; los cachorros, escondidos en una guarida las primeras ~8 semanas)`,
  },
  {
    especie: "guepardo",
    nombre: "El escondite en la hierba alta, junto al termitero",
    desc: "La madre deja a los cachorros tumbados en la hierba alta y sube al termitero a mirar la llanura antes de cazar",
    x: atalaya.x + 14,
    z: atalaya.z + 22,
    miembros: [
      { rol: "madre", escala: 1 },
      { rol: "cachorro", escala: 0.32 },
      { rol: "cachorro", escala: 0.3 },
      { rol: "cachorra", escala: 0.3 },
      { rol: "cachorra", escala: 0.28 },
    ],
    padre: "Los machos viven aparte, solos o en coalición con sus hermanos; no crían a los cachorros",
    fuera: [{ rol: "padre", escala: 1.05, modo: "cerca", x: TERMITEROS[1]!.x + 10, z: TERMITEROS[1]!.z + 10, desc: "Con su hermano, en su coalición, sobre el termitero de la llanura (marcan su territorio)", grupo: [{ rol: "su hermano", escala: 1 }] }],
    areaM: 18,
    m2PorMiembro: 40,
    manada: sola("la madre y sus cachorros", "La hembra de guepardo cría sola: sus cachorros se quedan con ella ~18 meses."),
    seguridad: { m: 200, motivo: "lejos de leones e hienas, que matan a los cachorros; la hierba alta los esconde", lejosDe: ["leon", "hiena-manchada"] },
    vistaM: 45,
    fuente: `${FUENTES_LENGAI.termitero}; ${W("Cheetah")}`,
  },
  {
    especie: "hiena-manchada",
    nombre: "La madriguera comunal",
    desc: "Un montículo de tierra con seis bocas: túneles de antiguas madrigueras de oricteropo, demasiado estrechos para un adulto; las crías salen al atardecer",
    x: MADRIGUERA.x,
    z: MADRIGUERA.z,
    miembros: [
      { rol: "matriarca", escala: 1 },
      { rol: "hija joven", escala: 0.8 },
      { rol: "cría", escala: 0.35 },
      { rol: "cría", escala: 0.3 },
    ],
    padre: "En el clan mandan las hembras; los machos, de rango bajo, no cuidan a las crías",
    fuera: [{ rol: "padre", escala: 0.9, modo: "cerca", x: MADRIGUERA.x + 30, z: MADRIGUERA.z - 35, desc: "Un macho del clan, de rango bajo, a distancia de la madriguera" }],
    areaM: MADRIGUERA.r + 12,
    m2PorMiembro: 60,
    manada: sola("el clan", "Las hienas manchadas viven en clanes de hasta decenas con una matriarca y una madriguera común."),
    seguridad: { m: 250, motivo: "lejos de la grieta de los leones, sus enemigos (matan crías de hiena)", lejosDe: ["leon"] },
    vistaM: 40,
    fuente: FUENTES_LENGAI.hienaMadriguera,
  },
  {
    especie: "elefante-africano",
    nombre: "La charca y el baobab",
    desc: "La familia bebe en la charca al atardecer, se baña en el barro y en la seca arranca la corteza húmeda del baobab",
    x: 150,
    z: 315,
    miembros: [
      { rol: "matriarca", escala: 1 },
      { rol: "hija adulta", escala: 0.85 },
      { rol: "joven", escala: 0.55 },
      { rol: "cría", escala: 0.3 },
    ],
    padre: "Los machos dejan la familia a los ~14 años y viven solos o en grupos de solteros; vuelven solo para aparearse",
    fuera: [{ rol: "padre", escala: 1.2, modo: "nomada", x: 260, z: 60, ruta: { r: 170, vueltaMin: 30 }, desc: "Un toro solitario que recorre la llanura y baja a la charca a beber", grupo: [{ rol: "un toro joven", escala: 1 }] }],
    areaM: 45,
    m2PorMiembro: 300,
    manada: sola("la familia de la matriarca", "Las elefantas viven en familias de madres, hijas y crías que guía la más vieja."),
    seguridad: { m: 60, motivo: "junto al agua y la sombra del baobab: un adulto no tiene depredadores y la cría va entre ellas", aguaMaxM: 60 },
    vistaM: 90,
    fuente: `${W("African_bush_elephant")} (familias matriarcales); ${FUENTES_LENGAI.baobab}; ${FUENTES_LENGAI.charca}`,
  },
  {
    especie: "hipopotamo",
    nombre: "Lo hondo de la charca",
    desc: "Pasan el día en el agua con los ojos y la nariz fuera; de noche salen a pastar la hierba de la orilla",
    x: 45,
    z: 238,
    miembros: [
      { rol: "madre", escala: 1 },
      { rol: "cría", escala: 0.25 },
    ],
    padre: "El macho dominante guarda su tramo de agua con las hembras; aquí, en la otra punta de la charca (no hay sitio para dos)",
    fuera: [{ rol: "padre", escala: 1.15, modo: "cerca", x: CHARCA.x + 40, z: CHARCA.z + 20, desc: "El macho dominante, en la otra punta de la charca: su tramo de agua" }],
    areaM: 22,
    m2PorMiembro: 120,
    manada: sola("la madre y su cría", "Los hipopótamos viven en grupos de hembras con crías y un macho que guarda el agua."),
    seguridad: { m: 15, motivo: "en el agua más honda, donde la cría queda a salvo de leones e hienas" },
    vistaM: 60,
    fuente: `${W("Hippopotamus")}; ${FUENTES_LENGAI.charca}`,
  },
  {
    especie: "jirafa",
    nombre: "El bosque de acacias",
    desc: "Ramonean la copa de las acacias de parasol: la lengua de 45 cm esquiva las espinas",
    x: -330,
    z: 380,
    miembros: [
      { rol: "madre", escala: 1 },
      { rol: "joven", escala: 0.7 },
      { rol: "cría", escala: 0.4 },
    ],
    padre: "Los machos van de grupo en grupo buscando hembras; no crían",
    fuera: [{ rol: "padre", escala: 1.15, modo: "nomada", x: -190, z: 210, ruta: { r: 130, vueltaMin: 25 }, desc: "Va de grupo en grupo de hembras entre las acacias y la hierba alta" }],
    areaM: 60,
    m2PorMiembro: 300,
    manada: sola("la madre, su cría y su hija del año anterior", "Las jirafas forman grupos sueltos; la madre se queda con su cría ~15 meses."),
    seguridad: { m: 150, motivo: "lejos de la grieta de los leones (las crías de jirafa son su presa)", lejosDe: ["leon"] },
    vistaM: 40,
    fuente: `${W("Masai_giraffe")}; ${FUENTES_LENGAI.acacia}`,
  },
  {
    especie: "nu",
    nombre: "La llanura de la parición",
    desc: "La hierba corta y rica de la ceniza volcánica: en febrero paren aquí casi todas las hembras a la vez",
    x: 200,
    z: -400,
    miembros: [
      { rol: "madre", escala: 1 },
      { rol: "añojo", escala: 0.65 },
      { rol: "ternero", escala: 0.32 },
    ],
    padre: "El macho guarda su parcela en la parición y en la migración va con los demás machos; no cría",
    fuera: [{ rol: "padre", escala: 1.1, modo: "cerca", x: 260, z: -430, desc: "El toro en su parcela de la llanura, que marca y defiende" }],
    areaM: 40,
    m2PorMiembro: 150,
    manada: sola("la madre, su ternero y su añojo", "Los ñus migran en manadas de miles; el ternero sigue a su madre a los minutos de nacer."),
    seguridad: { m: 40, motivo: "hierba corta sin escondites: se ve venir al león y al guepardo", sinLugares: ["hierba-alta", "acacias", "kopje"] },
    vistaM: 30,
    fuente: `${W("Blue_wildebeest")}; ${FUENTES_LENGAI.llanuras}`,
  },
  {
    especie: "cebra",
    nombre: "La llanura de las cebras",
    desc: "Un harén: el semental, sus dos yeguas y el potro, pastando la hierba alta de la llanura antes que los ñus",
    x: 360,
    z: -360,
    miembros: [
      { rol: "semental", escala: 1 },
      { rol: "yegua", escala: 0.95 },
      { rol: "yegua", escala: 0.95 },
      { rol: "potro", escala: 0.4 },
    ],
    padre: "El semental vive con su harén toda la vida y lo defiende a coces y mordiscos",
    fuera: [],
    areaM: 40,
    m2PorMiembro: 150,
    manada: sola("el harén del semental", "La cebra de llanura vive en harenes estables de un macho con varias hembras y sus potros."),
    seguridad: { m: 30, motivo: "en lo abierto, donde las rayas confunden al depredador que carga", sinLugares: ["acacias", "kopje"] },
    vistaM: 30,
    fuente: W("Plains_zebra"),
  },
  {
    especie: "gacela-thomson",
    nombre: "La hierba más corta",
    desc: "La madre esconde a su cervatillo tumbado e inmóvil en la hierba corta y pasta a unos metros",
    x: 60,
    z: -300,
    miembros: [
      { rol: "madre", escala: 1 },
      { rol: "cervatillo", escala: 0.35 },
    ],
    padre: "El macho guarda su territorio y lo marca; no cría",
    fuera: [{ rol: "padre", escala: 1.1, modo: "cerca", x: 100, z: -350, desc: "El macho en su territorio de hierba corta, que marca con estiércol" }],
    areaM: 20,
    m2PorMiembro: 40,
    manada: sola("la madre y su cervatillo", "Las gacelas forman grupos de hembras; el cervatillo se esconde tumbado sus primeras semanas."),
    seguridad: { m: 150, motivo: "lejos del escondite del guepardo, su cazador", lejosDe: ["guepardo"], sinLugares: ["hierba-alta"] },
    vistaM: 25,
    fuente: `${W("Thomson%27s_gazelle")}; ${FUENTES_LENGAI.llanuras}`,
  },
  {
    especie: "bufalo-cafre",
    nombre: "La hierba alta junto al agua",
    desc: "Pastan la hierba alta y cada día bajan a beber; se revuelcan en el barro contra los parásitos",
    x: 300,
    z: 300,
    miembros: [
      { rol: "vaca", escala: 1 },
      { rol: "añojo", escala: 0.6 },
      { rol: "ternero", escala: 0.33 },
    ],
    padre: "Los toros viejos van aparte, en grupos de solteros junto al barro; los jóvenes, con la manada",
    fuera: [{ rol: "padre", escala: 1.1, modo: "cerca", x: 205, z: 230, desc: "Con los toros viejos, junto al barro de la charca", grupo: [{ rol: "toro viejo", escala: 1.05 }, { rol: "toro viejo", escala: 1 }] }],
    areaM: 40,
    m2PorMiembro: 200,
    manada: sola("la vaca, su ternero y su añojo", "Los búfalos viven en manadas de cientos de vacas con sus crías y los toros."),
    seguridad: { m: 250, motivo: "a un paseo del agua, que bebe a diario, y lejos de la grieta de los leones", lejosDe: ["leon"], aguaMaxM: 250 },
    vistaM: 60,
    fuente: W("African_buffalo"),
  },
];

/**
 * LAS CRÍAS DE CADA FAMILIA (Berón 2026-12-17 21:06: «se debe seguir el número medio redondeado de crías que suelen
 * tener normalmente»): la camada media real de cada especie; la familia lleva esa media redondeada de crías (prueba).
 */
export const CAMADA_LENGAI: Readonly<Record<string, { readonly media: number; readonly fuente: string }>> = {
  leon: { media: 2.75, fuente: "2,5–3 cachorros (Packer y Pusey 1995; San Diego Zoo, ielc.libguides.com/sdzg/factsheets/lions/reproduction)" },
  guepardo: { media: 3.5, fuente: "3–4 cachorros, lo más frecuente (San Diego Zoo, ielc.libguides.com/sdzg/factsheets/cheetah/reproduction)" },
  "hiena-manchada": { media: 2, fuente: W("Spotted_hyena") + " (camada de normalmente dos)" },
  "elefante-africano": { media: 1, fuente: W("African_bush_elephant") + " (una cría; gemelos, raros)" },
  hipopotamo: { media: 1, fuente: W("Hippopotamus") },
  jirafa: { media: 1, fuente: W("Masai_giraffe") },
  nu: { media: 1, fuente: W("Blue_wildebeest") },
  cebra: { media: 1, fuente: W("Plains_zebra") },
  "gacela-thomson": { media: 1, fuente: W("Thomson%27s_gazelle") },
  "bufalo-cafre": { media: 1, fuente: W("African_buffalo") },
};

/** The young of a family: the members named as a cub, calf, foal or fawn. */
export const esCria = (rol: string): boolean => /cachorr|cría|ternero|potro|cervatillo|osezn|pollo/.test(rol);

/** How many members the home holds (its area over the room each needs). */
export function capacidad(h: Hogar): { readonly caben: number; readonly hay: number } {
  return { caben: Math.floor((Math.PI * h.areaM * h.areaM) / h.m2PorMiembro), hay: h.miembros.length };
}

/** Where each member sits round its home: a ring, the young inside. */
export function sitioMiembro(h: Hogar, i: number): { x: number; z: number } {
  const m = h.miembros[i]!;
  const r = (m.escala < 0.5 ? 0.35 : 0.65) * Math.min(h.areaM, 20);
  const a = (i / h.miembros.length) * Math.PI * 2 + 0.6;
  return { x: h.x + Math.cos(a) * r, z: h.z + Math.sin(a) * r };
}
