import type { EspecieEnEscena } from "@modules/fauna/domain/especie-en-escena";
import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";

/**
 * LA FAUNA DE LAS NUBES EN MUNDO ABIERTO (Berón 2027-01-01: «su fauna son esos insectos prehistóricos con tamaño duplicado que es la
 * regla para la fauna»): los seis artrópodos gigantes del Carbonífero (sus figuras: fauna/data/morfologia/prehistoricos.ts),
 * todos reales y extintos, en los hábitats donde los pone el mapa de guerra. Cuántos se ven y dónde, nuestro. Cuántas veces
 * su tamaño: `FUERA_PREHISTORICO` (aerial-sanctuary/data/prehistorico.ts).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;

export const FAUNA_NUBES: readonly EspecieEnEscena[] = [
  {
    id: "meganeura", nombre: "Libélula gigante", femenino: true, medio: "aire", grupo: 5, paso: 6, verM: 170,
    sitios: [{ x: 190, z: 420, r: 70 }, { x: -60, z: 330, r: 50 }, { x: -380, z: 60, r: 45 }, { x: 440, z: 40, r: 50 }, { x: -20, z: 150, r: 45 }],
    hogar: { nombre: "Los claros sobre el agua", desc: "Sobre la laguna, en la boca de los ríos y al pie de los farallones", manada: "Varias, cada una en su trozo", porque: "las libélulas de hoy defienden su trozo de orilla; de ella no se sabe", seguridad: "el aire: nada más volaba tan grande" },
    fuente: W("Meganeura"),
  },
  {
    id: "mazothairos", nombre: "Insecto de seis alas", medio: "aire", grupo: 11, paso: 3.5, verM: 130,
    sitios: [{ x: -28, z: 84, r: 22 }, { x: 10, z: -60, r: 50 }, { x: 110, z: -570, r: 45 }, { x: -180, z: 180, r: 45 }, { x: 250, z: 160, r: 40 }],
    hogar: { nombre: "La hierba alta y la meseta en flor", desc: "Uno en la pradera y otro en lo alto de la meseta", manada: "Un grupo suelto", porque: "se reúnen donde hay plantas que sorber, como los pulgones de hoy", seguridad: "las seis alas abiertas: parece más grande" },
    fuente: `${W("Mazothairos")}; ${W("Palaeodictyoptera")}`,
  },
  {
    id: "arthropleura", nombre: "Milpiés gigante", medio: "suelo", grupo: 6, paso: 0.6, verM: 200,
    sitios: [{ x: -17, z: 99, r: 17 }, { x: -560, z: -60, r: 60 }, { x: -430, z: 130, r: 55 }, { x: -650, z: -330, r: 55 }, { x: -470, z: -430, r: 50 }],
    hogar: { nombre: "La hojarasca del bosque de niebla", desc: "Entre los helechos arbóreos, a los dos lados del río, y un grupo en la pradera", manada: "Un grupo suelto", porque: "sus rastros y restos salen juntos en los mismos claros", seguridad: "el lomo de placas: no se conoce a nadie que la cazara de adulta" },
    fuente: W("Arthropleura"),
  },
  {
    id: "myriacantherpestes", nombre: "Milpiés de espinas", medio: "suelo", grupo: 9, paso: 0.15, verM: 50,
    sitios: [{ x: -480, z: -190, r: 14 }, { x: 60, z: -610, r: 14 }, { x: -600, z: 140, r: 18 }, { x: -380, z: 0, r: 16 }, { x: 130, z: -570, r: 18 }],
    hogar: { nombre: "Lo húmedo, entre la hojarasca", desc: "En el bosque de niebla y en la meseta", manada: "Un grupo suelto", porque: "los milpiés de hoy se juntan donde hay humedad y hojas caídas", seguridad: "las espinas de los lados y, seguramente, una defensa química" },
    fuente: W("Myriacantherpestes"),
  },
  {
    id: "hibbertopterus", nombre: "Acorazado de las ciénagas", medio: "orilla", grupo: 5, paso: 0.3, verM: 160,
    sitios: [{ x: 20, z: 345, r: 26 }, { x: 360, z: 470, r: 34 }, { x: 220, z: 540, r: 26 }, { x: -95, z: 430, r: 26 }],
    hogar: { nombre: "El barro de la orilla", desc: "Cuatro grupos, en los bajíos que rodean la laguna", manada: "Un grupo suelto", porque: "pudieron juntarse en aguas bajas para mudar y criar, como los cangrejos herradura", seguridad: "la coraza, de la cabeza a la cola" },
    fuente: W("Hibbertopterus"),
  },
  {
    id: "pulmonoscorpius", nombre: "Escorpión gigante", medio: "suelo", grupo: 1, paso: 0.5, verM: 90,
    sitios: [{ x: 520, z: 130, r: 22 }, { x: 700, z: 210, r: 22 }, { x: 560, z: -60, r: 30 }, { x: 610, z: -45, r: 22 }, { x: 730, z: -120, r: 18 }, { x: 700, z: 0, r: 18 }, { x: 520, z: -30, r: 20 }],
    hogar: { nombre: "Las grietas de los farallones", desc: "Dos al pie de la roca y los demás arriba, cada uno con su trozo", manada: "Cada uno solo", porque: "los escorpiones de hoy viven y cazan solos", seguridad: "las pinzas, el aguijón y sus ojos, que de día ven bien" },
    fuente: W("Pulmonoscorpius"),
  },
];

const NO = { aviso: "", ataque: "", dano: { kind: "contusion" as const, severidad: 0 }, motivos: [], avisoS: 5, faroles: 0, medios: ["tierra", "agua"] as const, reality: "licencia" as const };
/** Cómo trata cada uno a una persona. Extintos: nadie lo sabe; lo nuestro sale de su comida, sus armas y sus parientes de hoy. */
export const TRATOS_NUBES: Readonly<Record<string, TratoHumano>> = {
  meganeura: { ...NO, sinMotivo: "huye", avisoM: 2.5, ataqueM: 0.5, cargaMs: 8, carino: "vuela a tu lado y se posa cerca", fuente: `${W("Meganeura")} (caza insectos; no gira en seco, así que se aparta pronto); distancias, licencia` },
  mazothairos: { ...NO, sinMotivo: "huye", avisoM: 2, ataqueM: 0.4, cargaMs: 5, fuente: `${W("Palaeodictyoptera")} (sorbe plantas); distancias, licencia` },
  arthropleura: { ...NO, sinMotivo: "tolera", avisoM: 3, ataqueM: 0.5, cargaMs: 0.8, carino: "se para a tu lado y te toca con las antenas", fuente: `${W("Arthropleura")} (come restos de plantas); distancias, licencia` },
  myriacantherpestes: { ...NO, sinMotivo: "tolera", avisoM: 1, ataqueM: 0.3, cargaMs: 0.2, fuente: `${W("Myriacantherpestes")} (se fía de sus espinas); distancias, licencia` },
  hibbertopterus: { ...NO, sinMotivo: "tolera", avisoM: 3, ataqueM: 0.6, cargaMs: 0.5, fuente: `${W("Hibbertopterus")} (rastrilla el barro, lento y acorazado); distancias, licencia` },
  pulmonoscorpius: {
    sinMotivo: "huye", motivos: ["invadido", "acorralado"], medios: ["tierra"], avisoM: 2.2, ataqueM: 0.7, avisoS: 4, cargaMs: 2, faroles: 1,
    aviso: "abre las pinzas y levanta la cola con el aguijón", ataque: "te clava el aguijón", dano: { kind: "herida", severidad: 0.3 },
    acoso: { golpes: 2, cadenciaS: 2, como: "te sujeta con las pinzas y te pica otra vez", despues: "se-marcha" },
    fuente: `${W("Pulmonoscorpius")} (con aguijón y veneno); ${W("Scorpion")} (los de hoy pican para defenderse, tras avisar); distancias, licencia`, reality: "licencia",
  },
};
