import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";
import type { EspecieEnEscena } from "@modules/fauna/domain/especie-en-escena";

/**
 * LA FAUNA DE EARTH MEDIO EN MUNDO ABIERTO (Berón 2027-01-02, la carpeta Santuario-de-la-tierra): los diez animales de Hell Creek de
 * data/cretacico.ts (sus tamaños y hábitats, con fuente), al doble (reglas.md §6.3). Cuántos se ven y dónde, nuestro: al
 * menos cinco por persona (§6.2) y los grandes, donde caben y pasan, en la llanura y bajo las islas.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
/** Outdoors every animal is drawn at twice its size (reglas.md §6.3). */
export const FUERA_TIERRA = 2;

export const FAUNA_TIERRA: readonly EspecieEnEscena[] = [
  {
    id: "triceratops", nombre: "Tricerátops", medio: "suelo", grupo: 6, paso: 1.6, verM: 900,
    sitios: [{ x: 20, z: 212, r: 44 }, { x: -330, z: 180, r: 70 }, { x: 330, z: -170, r: 70 }, { x: 250, z: -380, r: 60 }, { x: -260, z: 420, r: 60 }],
    hogar: { nombre: "Los helechos bajos", desc: "Por toda la llanura, a los dos lados del río", manada: "Un grupo suelto", porque: "casi todos sus fósiles salen solos; de jóvenes se han hallado tres juntos", seguridad: "los cuernos y la gola: un fósil sobrevivió a un tiranosaurio" },
    fuente: W("Triceratops"),
  },
  {
    id: "edmontosaurio", nombre: "Edmontosaurio", medio: "suelo", grupo: 12, paso: 1.7, verM: 900,
    sitios: [{ x: -230, z: 290, r: 90 }, { x: 350, z: -60, r: 80 }, { x: 180, z: -260, r: 75 }],
    hogar: { nombre: "La llanura junto al agua", desc: "Tres manadas entre el río y las lagunas", manada: "Una manada", porque: "hay yacimientos con miles de huesos suyos juntos: vivía en grupos grandes", seguridad: "son muchos y corren sobre dos patas" },
    fuente: W("Edmontosaurus"),
  },
  {
    id: "anquilosaurio", nombre: "Anquilosaurio", medio: "suelo", grupo: 2, paso: 0.9, verM: 600,
    sitios: [{ x: -520, z: -250, r: 46 }, { x: -600, z: 60, r: 46 }, { x: -330, z: -330, r: 44 }, { x: -560, z: -480, r: 60 }, { x: -430, z: 400, r: 50 }],
    hogar: { nombre: "El sotobosque", desc: "Entre las coníferas del oeste y bajo la isla de Artes y Cultura", manada: "De dos en dos", porque: "sus fósiles son pocos y salen sueltos", seguridad: "la armadura del lomo y la maza de la cola" },
    fuente: W("Ankylosaurus"),
  },
  {
    id: "paquicefalosaurio", nombre: "Paquicefalosaurio", medio: "suelo", grupo: 6, paso: 1.5, verM: 420,
    sitios: [{ x: 485, z: -140, r: 30 }, { x: 430, z: -330, r: 32 }, { x: -450, z: -60, r: 36 }, { x: 700, z: -60, r: 34 }],
    hogar: { nombre: "El pie de las lomas", desc: "Donde la llanura toca la roca, y un grupo en el bosque", manada: "Un grupo suelto", porque: "las cúpulas con golpes curados dicen que se medían entre ellos", seguridad: "corre, y la cúpula de la cabeza" },
    fuente: W("Pachycephalosaurus"),
  },
  {
    id: "tiranosaurio", nombre: "Tiranosaurio", medio: "suelo", grupo: 1, paso: 1.8, verM: 1000,
    sitios: [{ x: 230, z: -60, r: 60 }, { x: 590, z: 540, r: 74 }, { x: -430, z: 20, r: 60 }, { x: -300, z: -430, r: 60 }],
    hogar: { nombre: "El linde del bosque", desc: "Cuatro, cada uno con su trozo: uno pasa bajo la isla del Maestro", manada: "Cada uno solo", porque: "si cazaba en grupo se discute; los mordiscos curados de la cara dicen que se peleaban", seguridad: "nadie mayor que él" },
    fuente: W("Tyrannosaurus"),
  },
  {
    id: "anzu", nombre: "Anzu", medio: "suelo", grupo: 4, paso: 1.5, verM: 380,
    sitios: [{ x: 600, z: 400, r: 28 }, { x: 330, z: 130, r: 28 }, { x: -130, z: -20, r: 30 }, { x: 300, z: 470, r: 30 }],
    hogar: { nombre: "Las orillas con maleza", desc: "Cerca del río y de las lagunas", manada: "Un grupo suelto", porque: "sus fósiles salen en barros de llanura inundada", seguridad: "las garras de las manos y correr" },
    fuente: W("Anzu_wyliei"),
  },
  {
    id: "aquerorraptor", nombre: "Aquerorraptor", medio: "suelo", grupo: 3, paso: 1.9, verM: 360,
    sitios: [{ x: 480, z: -210, r: 30 }, { x: 760, z: -20, r: 30 }, { x: -380, z: -210, r: 30 }, { x: -650, z: -60, r: 34 }, { x: 250, z: -480, r: 32 }],
    hogar: { nombre: "Los rincones de las lomas y del bosque", desc: "De tres en tres, cerca de donde hay cómo esconderse", manada: "Un grupo pequeño", porque: "si cazaban juntos sus parientes se discute", seguridad: "es rápido y ve venir" },
    fuente: W("Acheroraptor"),
  },
  {
    id: "ornitomimo", nombre: "Ornitomimo", medio: "suelo", grupo: 10, paso: 2.4, verM: 480,
    sitios: [{ x: -380, z: 290, r: 60 }, { x: 300, z: -260, r: 60 }],
    hogar: { nombre: "Lo más abierto de la llanura", desc: "Una bandada a cada lado del río", manada: "Una bandada", porque: "de sus parientes hay yacimientos con varios juntos", seguridad: "las patas: de los más rápidos de su tiempo" },
    fuente: W("Ornithomimus"),
  },
  {
    id: "tescelosaurio", nombre: "Tescelosaurio", medio: "suelo", grupo: 5, paso: 1.1, verM: 340,
    sitios: [{ x: -260, z: -180, r: 32 }, { x: -520, z: 250, r: 34 }, { x: 20, z: -330, r: 30 }, { x: 560, z: 470, r: 30 }],
    hogar: { nombre: "El bosque junto al agua", desc: "Entre los troncos, nunca lejos del río", manada: "Un grupo suelto", porque: "sus fósiles son más comunes en los cauces", seguridad: "esconderse: quizá excavaba" },
    fuente: W("Thescelosaurus"),
  },
  {
    id: "campsosaurio", nombre: "Campsosaurio", medio: "orilla", grupo: 6, paso: 0.5, verM: 240,
    sitios: [{ x: 470, z: 352, r: 20 }, { x: 350, z: 190, r: 22 }, { x: 640, z: 200, r: 24 }, { x: 470, z: 72, r: 20 }, { x: 262, z: 400, r: 16 }, { x: 560, z: 345, r: 22 }],
    hogar: { nombre: "Los bajíos de las lagunas", desc: "En el agua baja, con el hocico fuera", manada: "Varios, cada uno en su trozo", porque: "es de los fósiles más comunes de los ríos de Hell Creek", seguridad: "el agua: fuera de ella es torpe" },
    fuente: W("Champsosaurus"),
  },
];

const PRESA = { motivos: ["presa", "invadido"] as const, medios: ["tierra"] as const, reality: "licencia" as const, faroles: 0 };
const MANSO = { aviso: "", ataque: "", dano: { kind: "contusion" as const, severidad: 0 }, motivos: [], avisoS: 5, faroles: 0, medios: ["tierra"] as const, reality: "licencia" as const };
/** Cómo trata cada uno a una persona. Nadie lo sabe: lo nuestro sale de sus armas, de su comida y de sus parientes o parecidos de hoy. Distancias, licencia. */
export const TRATOS_TIERRA: Readonly<Record<string, TratoHumano>> = {
  triceratops: {
    sinMotivo: "tolera", motivos: ["crias", "invadido"], medios: ["tierra"], avisoM: 8, ataqueM: 4, avisoS: 5, cargaMs: 7, faroles: 1,
    aviso: "baja la cabeza, te enseña la gola entera y rasca el suelo", ataque: "te embiste con los cuernos", dano: { kind: "contusion", severidad: 0.6 },
    acoso: { golpes: 2, cadenciaS: 3, como: "te empuja con el hocico mientras no te quedes quieta", despues: "vigila", vigilaS: 12 },
    carino: "agacha la gola para que le rasques detrás", fuente: `${W("Triceratops")} (cuernos y heridas de lucha); el aviso y la carga, como el rinoceronte de hoy (${W("Rhinoceros")})`, reality: "licencia",
  },
  edmontosaurio: { ...MANSO, sinMotivo: "huye", avisoM: 6, ataqueM: 1, cargaMs: 8, carino: "te olisquea con el pico ancho", fuente: `${W("Edmontosaurus")} (come plantas y huye sobre dos patas)` },
  anquilosaurio: {
    sinMotivo: "tolera", motivos: ["invadido"], medios: ["tierra"], avisoM: 5, ataqueM: 3, avisoS: 5, cargaMs: 2, faroles: 1,
    aviso: "se pega al suelo y mueve la maza de la cola de lado a lado", ataque: "te da con la maza", dano: { kind: "contusion", severidad: 0.6 },
    fuente: `${W("Ankylosaurus")} (la maza podía romper huesos)`, reality: "licencia",
  },
  paquicefalosaurio: {
    sinMotivo: "huye", motivos: ["acorralado", "invadido"], medios: ["tierra"], avisoM: 3.5, ataqueM: 1.6, avisoS: 4, cargaMs: 6, faroles: 1,
    aviso: "baja la cúpula y resopla", ataque: "te da un cabezazo", dano: { kind: "contusion", severidad: 0.35 },
    juego: "te reta con la cúpula, sin tocarte", fuente: `${W("Pachycephalosaurus")} (cúpulas con golpes curados)`, reality: "licencia",
  },
  tiranosaurio: {
    ...PRESA, sinMotivo: "tolera", avisoM: 11, ataqueM: 5, avisoS: 6, cargaMs: 7, aviso: "levanta la cabeza y te huele", acecho: "te sigue despacio, con la cabeza baja, sin quitarte la vista",
    ataque: "te alcanza con la boca", dano: { kind: "herida", severidad: 0.8, mordedura: true }, acoso: { golpes: 2, cadenciaS: 2.5, como: "te sujeta contra el suelo", despues: "se-marcha" },
    carino: "te empuja con el hocico, con muchísimo cuidado", fuente: `${W("Tyrannosaurus")} (la mordida más fuerte de un animal de tierra; cazaba y comía carroña)`,
  },
  anzu: {
    sinMotivo: "huye", motivos: ["crias", "acorralado"], medios: ["tierra"], avisoM: 3.5, ataqueM: 1.5, avisoS: 4, cargaMs: 7, faroles: 1,
    aviso: "abre las plumas de los brazos y enseña las garras", ataque: "te da una patada", dano: { kind: "herida", severidad: 0.35 },
    fuente: `${W("Anzu_wyliei")} (garras grandes); la patada, como el casuario de hoy (${W("Cassowary")})`, reality: "licencia",
  },
  aquerorraptor: {
    ...PRESA, sinMotivo: "huye", avisoM: 6, ataqueM: 2.5, avisoS: 5, cargaMs: 8, hambrePresa: 0.9, aviso: "se agacha y eriza el penacho", acecho: "te rodea a distancia, agachado",
    ataque: "te salta encima con la garra en hoz", dano: { kind: "herida", severidad: 0.4 }, fuente: `${W("Dromaeosauridae")} (la garra sujetaba presas; las suyas solían ser menores que una persona)`,
  },
  ornitomimo: { ...MANSO, sinMotivo: "huye", avisoM: 7, ataqueM: 1, cargaMs: 13, carino: "corre a tu lado un rato", fuente: `${W("Ornithomimus")} (sin dientes, y corredor)` },
  tescelosaurio: { ...MANSO, sinMotivo: "huye", avisoM: 5, ataqueM: 1, cargaMs: 6, fuente: `${W("Thescelosaurus")} (pequeño, come plantas)` },
  campsosaurio: {
    sinMotivo: "huye", motivos: ["invadido"], medios: ["agua", "tierra"], avisoM: 1.8, ataqueM: 0.7, avisoS: 4, cargaMs: 2, faroles: 1,
    aviso: "abre el hocico fino y sopla", ataque: "te da un mordisco rápido", dano: { kind: "herida", severidad: 0.2, mordedura: true },
    fuente: `${W("Champsosaurus")} (caza peces con el hocico estrecho, como el gavial)`, reality: "licencia",
  },
};
