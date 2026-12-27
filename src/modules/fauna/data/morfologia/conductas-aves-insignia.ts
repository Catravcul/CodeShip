import { actor, cosa, fijo, grupo, momentos, p, type Actor, type Conducta } from "./conductas";
import { real, supuesto } from "./tipos";

/**
 * WHAT THE TWO BIRDS OF `aves-insignia.ts` DID AND DO (measured in lengths of the adult: the pigeon 0.4 m, the vulture
 * 0.85 m). Both nest in trees: `arbol` of size M, its boughs drawn flat (nuestro), at half its height or more.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const cria = (mide: number, nombre: string) => ({ mide, nombre, mideFuente: supuesto("nuestro, de fotos") });

const PM = W("Passenger_pigeon");
const NHM = "Natural History Museum, https://www.nhm.ac.uk/discover/passenger-pigeon-how-the-worlds-most-common-bird-went-extinct.html";
/** A broad tree of size `m` (its boughs: about half its height and up). */
const haya = (m: number, x: number, z: number, nombre: string): Actor => cosa(`arbol-${x}-${z}`, "planta", "arbol", m, fijo([x, 0, z]), { nombre });

const PALOMA: readonly Conducta[] = [
  {
    id: "bandada", especie: "paloma-migratoria", categoria: "social", nombre: "Bandadas que tapaban el sol",
    describe: "Viajaban en bandadas de millones, tan largas que tardaban horas en pasar y oscurecían el cielo. Fueron entre 3.000 y 5.000 millones, quizá el ave más abundante del mundo.",
    fuente: real(`${PM}: 3–5 mil millones; ${NHM}`), medio: "tierra", duracion: 10,
    reparto: grupo("paloma", "grupo", 12, (i) => [p(0, "volar", [-4 + (i % 6) * 0.9, 2 + (i % 3) * 0.6, -1.2 + Math.floor(i / 6) * 1.6 + (i % 2) * 0.5], PI / 2), p(10, undefined, [0.5 + (i % 6) * 0.9, 2.2 + (i % 4) * 0.5, -1 + Math.floor(i / 6) * 1.6 + (i % 2) * 0.5])]),
    momentos: momentos([[0, "Una bandada que tarda horas en pasar"]]),
  },
  {
    id: "ciudad", especie: "paloma-migratoria", categoria: "nido", tambien: ["social"], nombre: "Ciudades de nidos",
    describe: "Criaban en colonias llamadas «ciudades»: la de Wisconsin de 1871 tuvo unos 136 millones. Cada pareja hacía en una rama un nido flojo de 70 a 110 ramitas, con decenas de vecinas en el mismo árbol.",
    fuente: real(`${PM}: colonias («cities») desde 49 ha; Wisconsin, 1871; nidos de 70–110 ramitas a 2–20 m`), medio: "tierra", duracion: 10,
    reparto: [
      haya(6, 0, -0.4, "un haya de la ciudad"),
      actor("paloma", "adulto", [p(0, "volar", [2.6, 3.4, 1.8], -2.4), p(3, "andar", [0.5, 2.4, 0.35], -PI / 2), p(5, "comer"), p(8, "incubar")]),
      actor("vecina", "grupo", [p(0, "incubar", [-0.8, 3.1, 0.1], PI / 2)]),
      cosa("nido", "nido", "nido-palos", 0.5, fijo([0.5, 2.4, 0.35])),
      cosa("nido-vecina", "nido", "nido-palos", 0.5, fijo([-0.8, 3.1, 0.1])),
    ],
    momentos: momentos([[0, "Trae una ramita"], [3, "La pone en su nido"], [8, "Se echa, junto a su vecina"]]),
  },
  {
    id: "turnos", especie: "paloma-migratoria", categoria: "reproduccion", nombre: "Un huevo y dos turnos",
    describe: "Ponían un solo huevo blanco, que incubaban 12 a 14 días: el macho, de media mañana a media tarde; la hembra, el resto del día y la noche. Con un huevo por nido, no podían reponer lo que se cazaba.",
    fuente: real(`${PM}: un huevo; 12–14 días; los turnos del macho y de la hembra`), medio: "tierra", duracion: 10,
    reparto: [
      actor("hembra", "madre", [p(0, "incubar", [0, 0.05, 0], 0.4), p(4, "andar", [0.8, 0, 0.6], 0.6), p(6, "alerta")], { mide: 0.95 }),
      actor("macho", "padre", [p(0, "calma", [-0.8, 0, 0.4], 1.2), p(4, "andar", [0, 0.05, 0], 0.4), p(6, "incubar")]),
      cosa("huevo", "huevo", "huevo", 0.1, fijo([0, 0.05, 0])),
      cosa("nido", "nido", "nido-palos", 0.5, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "La hembra incuba desde la tarde"], [4, "A media mañana la releva el macho"]]),
  },
  {
    id: "leche", especie: "paloma-migratoria", categoria: "crianza", nombre: "La leche del buche",
    describe: "Los dos padres cebaban al pichón con leche de buche los primeros días. A las dos semanas, más gordo que ellos, lo dejaban solo: bajaba al suelo y a los pocos días volaba.",
    fuente: real(`${PM}: leche de buche; los padres dejan al pichón a los 13–15 días`), medio: "tierra", duracion: 10,
    reparto: [actor("padre", "padre", [p(0, "calma", [0, 0, 0.45], PI), p(3, "escupir")]), actor("pichon", "cria", [p(0, "alerta", [0, 0.05, 0], 0), p(3, "mamar")], cria(0.55, "pichón de una semana")), cosa("nido", "nido", "nido-palos", 0.5, fijo([0, 0, 0]))],
    momentos: momentos([[0, "El pichón pide"], [3, "Le da leche de buche"]]),
  },
  {
    id: "hayucos", especie: "paloma-migratoria", categoria: "alimentacion", tambien: ["social"], nombre: "Hayucos y bellotas",
    describe: "Comían los hayucos, las bellotas y las castañas de los grandes bosques, removiendo las hojas del suelo en bandada; donde un año había mucho fruto, allí iban. Al talar esos bosques se quedaron también sin comida.",
    fuente: real(`${PM}: hayucos, bellotas y castañas; ${NHM}`), medio: "tierra", duracion: 10,
    reparto: [...grupo("paloma", "grupo", 5, (i) => [p(0, "comer", [-1.4 + i * 0.7, 0, 0.6 + (i % 2) * 0.6], i), p(6, "andar", [-1 + i * 0.7, 0, 1 + (i % 2) * 0.6], i + 0.6), p(8, "comer")]), haya(5, 0, -0.8, "un haya"), cosa("hojas", "planta", "hierba", 2.4, fijo([0, 0, 0.9]), { color: 0xa0703a, nombre: "hojarasca con hayucos" })],
    momentos: momentos([[0, "Buscan hayucos entre las hojas"], [6, "Avanzan todas a la vez"]]),
  },
  {
    id: "dormidero", especie: "paloma-migratoria", categoria: "sueno", tambien: ["social"], nombre: "Dormideros que rompían ramas",
    describe: "Dormían tan juntas, a veces unas encima de otras, que su peso rompía las ramas; el mayor dormidero ocupaba unos 260 km². Allí las mataban de noche, a palos y quemando azufre debajo.",
    fuente: real(`${PM}: dormideros de hasta 260 km², posadas unas sobre otras; se las cazaba en ellos`), medio: "tierra", duracion: 10,
    reparto: [haya(6, 0, -0.2, "el árbol donde duermen"), ...grupo("paloma", "grupo", 5, (i) => [p(0, "calma", [-1 + i * 0.5, 2.3 + (i % 2) * 0.8, 0.5 - (i % 2) * 0.2], 0.2 * i), p(3, "dormir")])],
    momentos: momentos([[0, "Llegan al anochecer"], [3, "Duermen apretadas"]]),
  },
];

const BD = W("White-rumped_vulture");
const BLI = "BirdLife International, https://datazone.birdlife.org/species/factsheet/white-rumped-vulture-gyps-bengalensis";
const BUITRE: readonly Conducta[] = [
  {
    id: "carrona", especie: "buitre-dorsiblanco", categoria: "alimentacion", tambien: ["social"], nombre: "Limpian un buey en veinte minutos",
    describe: "Entre muchos dejan un buey en los huesos en unos 20 minutos: así no se pudre junto a los pueblos. El diclofenaco que se daba al ganado los envenenó: desde los años noventa murió cerca del 99 %.",
    fuente: real(`${BD}: un grupo limpió un buey en unos 20 minutos; ${BLI}`), medio: "tierra", duracion: 12,
    reparto: [
      ...grupo("buitre", "grupo", 4, (i) => [p(0, "planear", [-1.9 + i * 1.3, 3, 1.4 - i * 0.7], PI / 2 + i), p(2 + i, "volar", [-0.9 + i * 0.6, 0.6, 0.9 - (i % 2) * 1.8]), p(3 + i, "comer", [-0.9 + i * 0.6, 0, 0.75 - (i % 2) * 1.5], i % 2 ? 0 : PI)]),
      cosa("buey", "presa", "carcasa", 2, fijo([0, 0, 0], PI / 2), { nombre: "un buey muerto" }),
    ],
    momentos: momentos([[0, "Uno baja y los demás lo siguen"], [6, "Comen todos a la vez"]]),
  },
  {
    id: "nido", especie: "buitre-dorsiblanco", categoria: "nido", tambien: ["social"], nombre: "Nidos en los árboles del pueblo",
    describe: "Crían en colonias sueltas en árboles altos junto a la gente (banianos, higueras sagradas, neem), a menudo a unos 27 m de altura. El nido es de ramas, forrado de hojas verdes.",
    fuente: real(`${BD}: colonias en árboles altos cerca de la gente; nido forrado de hojas verdes`), medio: "tierra", duracion: 12,
    reparto: [
      haya(7, 0, -0.4, "un baniano junto al pueblo"),
      actor("buitre", "adulto", [p(0, "planear", [-3.4, 5.2, 2.2], PI / 2), p(4, "volar", [0.4, 3.4, 0.6]), p(5, "andar", [0.6, 3, 0.45], PI / 2), p(7, "comer"), p(9, "calma")]),
      actor("vecino", "grupo", [p(0, "incubar", [-1, 3.9, 0.1], -PI / 2)]),
      cosa("nido", "nido", "nido-palos", 0.9, fijo([0.6, 2.9, 0.45])),
      cosa("nido-vecino", "nido", "nido-palos", 0.9, fijo([-1, 3.8, 0.1])),
    ],
    momentos: momentos([[0, "Vuelve con ramas verdes"], [5, "Forra el nido"], [9, "Su vecino incuba al lado"]]),
  },
  {
    id: "huevo", especie: "buitre-dorsiblanco", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Un huevo al año",
    describe: "Ponen un solo huevo, que incuban entre 30 y 35 días. Con una cría al año como mucho, tardarán décadas en volver a ser los que eran.",
    fuente: real(`${BD}: un huevo; 30–35 días de incubación`), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "incubar", [0, 0.05, 0], 0.4), p(5, "andar", [0.9, 0, 0.7], 0.4), p(7, "alerta")]),
      actor("padre", "padre", [p(0, "calma", [-1.1, 0, 0.4], 1.2)]),
      cosa("huevo", "huevo", "huevo", 0.12, [p(0, "quieto", [0, 0.05, 0]), p(8, "abrir")]),
      actor("pollo", "cria", [p(0, "quieto", [0, 0.05, 0], 0, { visible: false }), p(9.5, "calma", undefined, PI, { visible: true })], cria(0.17, "pollo recién nacido")),
      cosa("nido", "nido", "nido-palos", 0.9, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Un solo huevo"], [8, "Nace el pollo"]]),
  },
  {
    id: "ceba", especie: "buitre-dorsiblanco", categoria: "crianza", nombre: "Tres meses en el nido",
    describe: "Los padres dan al pollo trocitos de carne; se queda en el nido unos tres meses.",
    fuente: real(`${BD}: lo ceban con trozos de carne; unos tres meses en el nido`), medio: "tierra", duracion: 10,
    reparto: [actor("padre", "padre", [p(0, "volar", [2, 3.4, 2], -2.4), p(3, "andar", [0.55, 0, 0.55], -2.4), p(4.5, "escupir"), p(8, "calma")]), actor("pollo", "cria", [p(0, "calma", [0, 0.05, 0], 0.8), p(4, "mamar")], cria(0.5, "pollo de dos meses")), cosa("nido", "nido", "nido-palos", 0.9, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Vuelve con el buche lleno"], [4.5, "Le da trocitos de carne"]]),
  },
  {
    id: "termicas", especie: "buitre-dorsiblanco", categoria: "sueno", tambien: ["social"], nombre: "Esperan al sol para volar",
    describe: "Pasan la noche juntos en los mismos árboles, blancos de sus excrementos. Por la mañana esperan posados a que el sol caliente el aire, y suben en círculos sin batir las alas.",
    fuente: real(`${BD}: duermen juntos en árboles blanqueados por sus excrementos y esperan a las térmicas de la mañana`), medio: "tierra", duracion: 14,
    reparto: [
      haya(7, 0, -0.4, "su dormidero de cada noche"),
      ...grupo("buitre", "grupo", 3, (i) => [p(0, "dormir", [-1.1 + i * 1.1, 3 + (i % 2) * 0.9, 0.4], 0.3 * i), p(5, "alerta"), p(8 + i, "volar", [-1 + i * 1.4, 5, 1.6], PI / 2), p(11 + i, "planear", [1.4 - i, 6.4, -0.6], -PI / 2)]),
    ],
    momentos: momentos([[0, "Duermen juntos"], [5, "Amanece: esperan"], [8, "El aire sube, y ellos con él"]]),
  },
];

export const CONDUCTAS_AVES_INSIGNIA: readonly Conducta[] = [...PALOMA, ...BUITRE];
