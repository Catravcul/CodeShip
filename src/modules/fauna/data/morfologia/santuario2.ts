import { BRAZOS, DIAS, esqueletoPulpo, proporciones } from "./pulpo";
import { LADO, dato, real, supuesto, type Hueso, type Medida, type Morfologia, type Rol, type V3 } from "./tipos";

/**
 * LOS DEL SANTUARIO 2 EN LA LIBRERÍA DE MORFOLOGÍA (T64; Berón 2026-12-11, D68: «en sanctuary2 ya no tendríamos a los
 * insectos… deben ser acuáticos, quizás abisales… también se pueden tomar criaturas extintas, como hallucigenia, o
 * microorganismos como la hydra, o el tardígrado… en tamaño gigante y con la capacidad de adquirir formas humanas pues
 * serán los maestros de sanctuary2»; docs/design/maestros-s2.md).
 *
 * Los maestros: la HYDRA (un pólipo de agua dulce), el TARDÍGRADO, la HALLUCIGENIA (extinta, del Cámbrico) y el pulpo
 * (`pulpo.ts`, el mismo del santuario 1). La fauna abisal que nada en el agua de la nave: el CALAMAR VAMPIRO, el RAPE
 * ABISAL y el ISÓPODO GIGANTE. Su forma humana (los maestros): `criatura-humana.ts`.
 *
 * Plan «segmentado» (salvo el calamar vampiro, un cefalópodo hecho del esqueleto del pulpo): un cuerpo en cadena de
 * segmentos y sus apéndices en cadena, con los mismos ejes que el resto (x a su derecha, y arriba, z adelante; la hydra,
 * que vive pegada por el pie, con su columna hacia +y). Gestos: `gestos-s2.ts`. La unidad L es su largo (sin apéndices).
 */

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
export const R = (a: V3, b: V3): readonly [V3, V3] => [a, b];
export const med = (que: string, fuente: Medida["fuente"]): Medida => ({ que, fuente });
/** Lo que dobla un segmento del tronco y un tramo de apéndice (rad; nuestro: lo justo para ondular y andar). */
export const SEG = R([-0.5, -0.5, -0.3], [0.5, 0.5, 0.3]);
export const APENDICE = R([-1.2, -0.6, -0.6], [1.2, 0.6, 0.6]);

export type Add = (h: Hueso) => void;

/**
 * Un tronco de `n` segmentos hacia atrás (−z) desde `en` (o hacia arriba, +y, si `arriba`): `ancho(u)` y `alto(u)` en L
 * a lo largo (u de 0 delante a 1 detrás). Devuelve sus ids en orden.
 */
export function tronco(add: Add, n: number, largo: number, ancho: (u: number) => number, alto: (u: number) => number, color: string, en: V3 = [0, 0, 0], arriba = false, padre: string | null = null): string[] {
  const tl = largo / n;
  const ids: string[] = [];
  for (let j = 0; j < n; j++) {
    const u = (j + 0.5) / n;
    const id = `segmento-${j}`;
    const paso: V3 = arriba ? [0, tl, 0] : [0, 0, -tl];
    const centro: V3 = arriba ? [0, tl / 2, 0] : [0, 0, -tl / 2];
    const tam: V3 = arriba ? [ancho(u), tl * 1.08, alto(u)] : [ancho(u), alto(u), tl * 1.08];
    add({ id, padre: j === 0 ? padre : ids[j - 1]!, rol: "segmento", lado: 0, indice: j, en: j === 0 ? en : paso, reposo: [0, 0, 0], centro, tam, color, rango: SEG });
    ids.push(id);
  }
  return ids;
}

/**
 * Un apéndice en cadena (una pata, un tentáculo, una aleta): `piezas` tramos de largo total `largo` y grosor `g` (se
 * afila hacia la punta), colgando hacia −y de su base (`en`, en el marco de `padre`), girado en reposo `reposo`. El
 * primer tramo lleva el giro de reposo; los demás, `curva`. Devuelve el id del último tramo.
 */
export function apendice(add: Add, base: string, padre: string, rol: Rol, s: -1 | 0 | 1, indice: number, en: V3, reposo: V3, piezas: number, largo: number, g: number, color: string, curva = 0, afila = 0.5): string {
  const l = largo / piezas;
  let p = padre;
  for (let i = 0; i < piezas; i++) {
    const id = `${base}-${i}`;
    const gi = g * (1 - (afila * i) / Math.max(1, piezas - 1));
    add({ id, padre: p, rol, lado: s, indice, en: i === 0 ? en : [0, -l, 0], reposo: i === 0 ? reposo : [curva, 0, 0], centro: [0, -l / 2, 0], tam: [gi, l * 1.1, gi], color, rango: APENDICE });
    p = id;
  }
  return p;
}

// ── La hydra ─────────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * HYDRA (Hydra vulgaris), un cnidario de agua dulce: un tubo (la columna) pegado por el pie (el disco basal), con la
 * boca en lo alto de un cono (el hipostoma) y una corona de tentáculos con sus cnidocitos (células urticantes). Sin
 * cerebro: una red de nervios. L: la columna extendida.
 */
const TENTACULOS_HYDRA = 6;
function esqueletoHydra(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push({ blando: true, ...h });
  // El pie (disco basal, pegado al fondo), la columna de cinco anillos que se ensancha arriba (el estómago).
  add({ id: "pie", padre: null, rol: "segmento", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.02, 0], tam: [0.16, 0.04, 0.16], color: "pie" });
  const col = tronco(add, 5, 0.86, (u) => 0.1 + 0.06 * u, (u) => 0.1 + 0.06 * u, "columna", [0, 0.04, 0], true, "pie");
  const top = col.at(-1)!;
  // El hipostoma: el cono con la boca en la punta (se abre al comer: el glutatión de la presa herida, Loomis 1955).
  add({ id: "hipostoma", padre: top, rol: "mandibula", lado: 0, en: [0, 0.172, 0], reposo: [0, 0, 0], centro: [0, 0.04, 0], tam: [0.11, 0.08, 0.11], color: "columna", rango: R([-0.6, 0, 0], [0.6, 0, 0]) });
  add({ id: "boca", padre: "hipostoma", rol: "adorno", lado: 0, en: [0, 0.08, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.04, 0.02, 0.04], color: "boca" });
  // La corona: seis tentáculos alrededor de la base del hipostoma, abiertos y hacia arriba, más largos que la columna.
  for (let k = 0; k < TENTACULOS_HYDRA; k++) {
    const a = (2 * Math.PI * k) / TENTACULOS_HYDRA;
    const s: -1 | 1 = Math.sin(a) < -1e-6 ? -1 : 1;
    const nodo = `tentaculo-${k}`;
    add({ id: nodo, padre: top, rol: "tentaculo", lado: s, indice: k, en: [Math.sin(a) * 0.07, 0.17, Math.cos(a) * 0.07], reposo: [0, a, 0], centro: [0, 0, 0], tam: [0.035, 0.035, 0.035], color: "tentaculo" });
    // Hacia arriba (+y) inclinado afuera (+z del nodo): el tramo apunta con su −y, así que se gira 1 − π rad.
    apendice(add, `${nodo}-t`, nodo, "tentaculo", s, k, [0, 0, 0], [1 - Math.PI, 0, 0], 6, 1.1, 0.03, "tentaculo", -0.12, 0.6);
  }
  // Los nematocistos en baterías a lo largo de los tentáculos: se ven como puntos claros (solo aspecto).
  for (let k = 0; k < TENTACULOS_HYDRA; k++) for (const i of [1, 3, 5]) add({ id: `cnido-${k}-${i}`, padre: `tentaculo-${k}-t-${i}`, rol: "adorno", lado: 0, en: [0, -0.09, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.038, 0.02, 0.038], color: "cnido" });
  return hs;
}

export const HYDRA: Morfologia = {
  id: "hydra",
  nombre: "Hydra (maestra del santuario 2)",
  latin: "Hydra vulgaris",
  santuario: 2,
  donde: "la nave de agua (maestra)",
  plan: "segmentado",
  largo: dato(0.01, real(`${W("Hydra_(genus)")}: «usually 10 mm long when fully extended»; la columna, de 1 a 20 mm según la especie y lo que se estire`)),
  esqueleto: esqueletoHydra(),
  paleta: { pie: 0xc9b38a, columna: 0x9fbf6a, tentaculo: 0xb8d48a, boca: 0x4a3a2a, cnido: 0xf0f4e0 },
  movimiento: {
    gestos: ["andar", "nadar", "comer", "alerta", "calma"],
    pasoHz: dato(0.2, supuesto("nuestro: el balanceo de la columna y los tentáculos, despacio")),
    marcha: dato("se desplaza dando volteretas (pega la boca al fondo, suelta el pie y lo pasa por encima) o a pasos de oruga; puede flotar soltando una burbuja del pie", real(`${W("Hydra_(genus)")} («somersaulting», «looping»)`)),
    come: dato("caza con los cnidocitos de los tentáculos (pulgas de agua, larvas) y se la lleva a la boca, que se abre al oler el glutatión de la presa herida", real(`Loomis 1955, Annals of the New York Academy of Sciences 62: 211–227; ${W("Hydra_(genus)")}`)),
  },
  medidas: [
    med("columna de ~10 mm extendida, que se contrae en una bolita; de 4 a 12 tentáculos (aquí, 6), más largos que la columna", real(W("Hydra_(genus)"))),
    med("la boca en la punta del hipostoma; el pie (disco basal) se pega con una secreción", real(W("Hydra_(genus)"))),
    med("no envejece: su mortalidad no sube con la edad en cuatro años de observación (senescencia despreciable)", real("Martínez 1998, Experimental Gerontology 33: 217–225")),
    med("regenera un animal entero de un trozo: Trembley la cortó en pedazos en 1744", real(`Trembley 1744, Mémoires pour servir à l'histoire d'un genre de polypes d'eau douce; ${W("Hydra_(genus)")}`)),
    med("duerme: tiene un estado de sueño regulado por la melatonina y la dopamina, sin cerebro", real("Kanaya et al. 2020, Science Advances 6: eabb9415")),
  ],
};

// ── El tardígrado ────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * TARDÍGRADO (Milnesium tardigradum), el «oso de agua»: cabeza con dos ojos, el tubo bucal con sus dos estiletes, un
 * tronco de cuatro segmentos con cuatro pares de patas lobópodas (el cuarto, hacia atrás) y garras en cada pata. L: el
 * cuerpo.
 */
function esqueletoTardigrado(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push({ blando: true, ...h });
  const segs = tronco(add, 4, 0.78, (u) => 0.34 - 0.06 * Math.abs(u - 0.4), (u) => 0.3 - 0.05 * Math.abs(u - 0.4), "cuerpo", [0, 0.2, 0.28]);
  add({ id: "cabeza", padre: segs[0]!, rol: "cabeza", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, -0.01, 0.1], tam: [0.24, 0.22, 0.2], color: "cuerpo", rango: R([-0.5, -0.5, -0.3], [0.5, 0.5, 0.3]) });
  // Los estiletes y el tubo bucal (la boca en la punta del hocico, con papilas en Milnesium).
  add({ id: "tubo-bucal", padre: "cabeza", rol: "adorno", lado: 0, en: [0, -0.03, 0.2], reposo: [0, 0, 0], centro: [0, 0, 0.02], tam: [0.08, 0.07, 0.06], color: "boca", blando: false });
  for (const s of [-1, 1] as const) {
    add({ id: `estilete-${LADO(s)}`, padre: "cabeza", rol: "mandibula-insecto", lado: s, en: [s * 0.03, -0.03, 0.18], reposo: [0, s * 0.15, 0], centro: [0, 0, 0.03], tam: [0.015, 0.015, 0.07], color: "garra", rango: R([-0.3, -0.4, 0], [0.3, 0.4, 0]), blando: false });
    add({ id: `ojo-${LADO(s)}`, padre: "cabeza", rol: "ojo", lado: s, en: [s * 0.08, 0.06, 0.12], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.035, 0.035, 0.035], color: "ojo", blando: false });
  }
  // Las ocho patas: rechonchas, de dos tramos (sin articulaciones de verdad: lobópodos), con cuatro garras (dos dobles).
  for (let k = 0; k < 4; k++)
    for (const s of [-1, 1] as const) {
      const ultimo = k === 3;
      const base = `pata-${k}-${LADO(s)}`;
      const en: V3 = ultimo ? [s * 0.09, -0.08, -0.12] : [s * 0.14, -0.1, -0.08];
      const reposo: V3 = ultimo ? [0.9, 0, s * 0.25] : [0.15, 0, s * 0.45];
      const fin = apendice(add, base, segs[k]!, "falsa-pata", s, k, en, reposo, 2, 0.16, 0.1, "cuerpo", 0.1, 0.3);
      for (const g of [-1, 1]) add({ id: `${base}-garra-${g < 0 ? "a" : "b"}`, padre: fin, rol: "garra", lado: s, indice: k, en: [g * 0.025, -0.08, 0.02], reposo: [-0.6, 0, g * 0.3], centro: [0, -0.025, 0], tam: [0.014, 0.05, 0.014], color: "garra", blando: false });
    }
  return hs;
}

export const TARDIGRADO: Morfologia = {
  id: "tardigrado",
  nombre: "Tardígrado (maestro del santuario 2)",
  latin: "Milnesium tardigradum",
  santuario: 2,
  donde: "la nave de agua (maestro)",
  plan: "segmentado",
  largo: dato(0.0007, real(`${W("Milnesium_tardigradum")}: adultos de ~0,7 mm, hasta 1,2 mm`)),
  esqueleto: esqueletoTardigrado(),
  paleta: { cuerpo: 0xd8b89a, boca: 0x6a4a3a, garra: 0x3a2a20, ojo: 0x1a1010 },
  movimiento: {
    gestos: ["andar", "nadar", "comer", "alerta", "calma"],
    pasoHz: dato(0.8, supuesto("nuestro: pasos por segundo, despacio como su nombre (tardus gradus, «paso lento»)")),
    marcha: dato("anda despacio con sus ocho patas rechonchas y se agarra con las garras al musgo; el cuarto par, hacia atrás, sujeta", real(`${W("Tardigrade")}; Spallanzani 1776 le dio el nombre «il tardigrado»`)),
    come: dato("perfora a su presa (rotíferos, nematodos, otros tardígrados) con los estiletes y la sorbe por el tubo bucal", real(W("Milnesium_tardigradum"))),
  },
  medidas: [
    med("cuatro pares de patas lobópodas con garras; el cuarto, al final del cuerpo y hacia atrás", real(W("Tardigrade"))),
    med("dos estiletes y un tubo bucal; dos manchas oculares", real(W("Tardigrade"))),
    med("seco se hace un tonel (criptobiosis) y aguanta el vacío del espacio y la radiación: vivieron tras diez días en órbita (FOTON-M3)", real("Jönsson, Rabbow, Schill, Harms-Ringdahl y Rettberg 2008, Current Biology 18: R729–R731")),
    med("muchas especies ponen los huevos dentro de la cutícula que mudan", real("Nelson 2002, Integrative and Comparative Biology 42: 652–659")),
  ],
};

// ── La hallucigenia ──────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * HALLUCIGENIA (Hallucigenia sparsa), un lobópodo del Cámbrico (~508 millones de años, el esquisto de Burgess): un
 * tronco largo con siete pares de patas con garras debajo y siete pares de espinas encima; delante, un cuello delgado
 * con tres pares de tentáculos y una cabeza pequeña con dos ojos y un anillo de dientes en la boca. Se dibujó primero
 * del revés (las espinas como patas) y con la cabeza en la cola. L: el cuerpo.
 */
function esqueletoHallucigenia(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push({ blando: true, ...h });
  // El cuello (dos segmentos, más estrechos) y el tronco (ocho): diez en total, del cuello a la cola.
  const segs = tronco(add, 10, 0.92, (u) => (u < 0.2 ? 0.045 : 0.07 - 0.02 * Math.max(0, u - 0.8) * 5), (u) => (u < 0.2 ? 0.045 : 0.065), "cuerpo", [0, 0.2, 0.42]);
  add({ id: "cabeza", padre: segs[0]!, rol: "cabeza", lado: 0, en: [0, 0, 0], reposo: [0.15, 0, 0], centro: [0, 0, 0.035], tam: [0.06, 0.05, 0.07], color: "cuerpo", rango: R([-0.6, -0.6, -0.3], [0.6, 0.6, 0.3]) });
  // La boca con su anillo de dientes (Smith y Caron 2015), abajo y delante.
  add({ id: "boca", padre: "cabeza", rol: "mandibula", lado: 0, en: [0, -0.015, 0.06], reposo: [0, 0, 0], centro: [0, -0.005, 0.01], tam: [0.035, 0.015, 0.025], color: "boca", rango: R([0, 0, 0], [0.6, 0, 0]) });
  for (const s of [-1, 1] as const) add({ id: `ojo-${LADO(s)}`, padre: "cabeza", rol: "ojo", lado: s, en: [s * 0.022, 0.018, 0.045], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.014, 0.014, 0.014], color: "ojo", blando: false });
  // Tres pares de tentáculos finos en el cuello, hacia abajo y adelante.
  for (let k = 0; k < 3; k++)
    for (const s of [-1, 1] as const) apendice(add, `tentaculo-${k}-${LADO(s)}`, segs[k < 2 ? 0 : 1]!, "tentaculo", s, k, [s * 0.02, -0.02, -0.03 * k], [-0.5, 0, s * 0.35], 3, 0.17, 0.014, "cuerpo", -0.1, 0.4);
  // Siete pares de patas (largas, finas, con garras) bajo el tronco y siete pares de espinas encima, una por segmento.
  for (let k = 0; k < 7; k++) {
    const seg = segs[k + 2]!;
    for (const s of [-1, 1] as const) {
      const base = `pata-${k}-${LADO(s)}`;
      const fin = apendice(add, base, seg, "falsa-pata", s, k, [s * 0.03, -0.03, -0.045], [0.05, 0, s * 0.3], 2, 0.2, 0.024, "cuerpo", 0.15, 0.3);
      add({ id: `${base}-garra`, padre: fin, rol: "garra", lado: s, indice: k, en: [0, -0.1, 0.01], reposo: [-0.5, 0, 0], centro: [0, -0.012, 0], tam: [0.01, 0.025, 0.01], color: "garra", blando: false });
      // La espina: hacia arriba y algo afuera (Smith y Caron 2015: siete pares; las de delante, más cortas).
      add({ id: `espina-${k}-${LADO(s)}`, padre: seg, rol: "espina", lado: s, indice: k, en: [s * 0.02, 0.03, -0.045], reposo: [-0.15, 0, -s * 0.35], centro: [0, 0.1, 0], tam: [0.016, 0.2, 0.016], color: "espina", blando: false });
    }
  }
  return hs;
}

export const HALLUCIGENIA: Morfologia = {
  id: "hallucigenia",
  nombre: "Hallucigenia (maestra del santuario 2; extinta)",
  latin: "Hallucigenia sparsa",
  santuario: 2,
  donde: "la nave de agua (maestra)",
  plan: "segmentado",
  largo: dato(0.025, real("Smith y Caron 2015, Nature 523: 75–78: de 10 a 35 mm (aquí, 25 mm)")),
  esqueleto: esqueletoHallucigenia(),
  paleta: { cuerpo: 0xc98a6a, boca: 0x5a2a2a, ojo: 0x101010, garra: 0x3a2a20, espina: 0xe8dcc0 },
  movimiento: {
    gestos: ["andar", "nadar", "comer", "alerta", "calma"],
    pasoHz: dato(0.7, supuesto("nuestro: pasos por segundo, como un onicóforo actual")),
    marcha: dato("anda por el fondo sobre sus siete pares de patas con garras, quizá agarrada a esponjas; las espinas, arriba, la defienden", real("Smith y Caron 2015, Nature 523: 75–78; Caron y Jackson 2006, Palaios 21: 451–465 (junto a esponjas en el esquisto de Burgess)")),
    come: dato("se cree que filtraba o atrapaba partículas con los tentáculos del cuello y las tragaba por su boca con dientes; supuesto, por su anatomía", supuesto("Smith y Caron 2015 (los dientes de la boca y de la faringe); la dieta, sin pruebas directas")),
  },
  medidas: [
    med("siete pares de espinas dorsales y siete pares de patas con garras; tres pares de tentáculos finos en el cuello", real("Smith y Caron 2015, Nature 523: 75–78")),
    med("cabeza pequeña con un par de ojos simples y un anillo de dientes en la boca, y dientes en la faringe", real("Smith y Caron 2015, Nature 523: 75–78")),
    med("Conway Morris la describió del revés (andando sobre las espinas) en 1977; Ramsköld y Hou le dieron la vuelta en 1991", real("Conway Morris 1977, Palaeontology 20: 623–640; Ramsköld y Hou 1991, Nature 351: 225–228")),
    med("vivió hace ~508 millones de años (Cámbrico medio), en el esquisto de Burgess (Canadá)", real(W("Hallucigenia"))),
  ],
};

// ── El isópodo gigante ───────────────────────────────────────────────────────────────────────────────────────────────

/** ISÓPODO GIGANTE (Bathynomus giganteus): un crustáceo del fondo, aplanado, con siete pares de patas. L: el cuerpo. */
function esqueletoIsopodo(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push(h);
  // El pereion (siete segmentos con patas) y el pleon (cinco más estrechos) y el pleotelson al final.
  const segs = tronco(add, 12, 0.84, (u) => (u < 0.62 ? 0.46 : 0.42 - 0.12 * (u - 0.62)), () => 0.13, "caparazon", [0, 0.12, 0.38]);
  add({ id: "pleotelson", padre: segs.at(-1)!, rol: "aleta-caudal", lado: 0, en: [0, 0, -0.07], reposo: [0, 0, 0], centro: [0, 0, -0.05], tam: [0.3, 0.05, 0.1], color: "caparazon", rango: R([-0.4, -0.2, 0], [0.4, 0.2, 0]) });
  for (const s of [-1, 1] as const) add({ id: `uropodo-${LADO(s)}`, padre: "pleotelson", rol: "adorno", lado: s, en: [s * 0.12, 0, -0.06], reposo: [0, s * 0.3, 0], centro: [0, 0, -0.04], tam: [0.06, 0.03, 0.1], color: "caparazon" });
  add({ id: "cabeza", padre: segs[0]!, rol: "cabeza", lado: 0, en: [0, -0.005, 0], reposo: [0, 0, 0], centro: [0, 0, 0.05], tam: [0.28, 0.1, 0.1], color: "caparazon", rango: R([-0.3, -0.3, -0.2], [0.3, 0.3, 0.2]) });
  for (const s of [-1, 1] as const) {
    // Los ojos compuestos, enormes, a los lados de la cabeza (unos 4000 omatidios).
    add({ id: `ojo-${LADO(s)}`, padre: "cabeza", rol: "ojo", lado: s, en: [s * 0.11, 0.03, 0.05], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.07, 0.04, 0.07], color: "ojo" });
    add({ id: `mandibula-${LADO(s)}`, padre: "cabeza", rol: "mandibula-insecto", lado: s, en: [s * 0.03, -0.04, 0.1], reposo: [0, 0, 0], centro: [0, 0, 0.015], tam: [0.035, 0.03, 0.03], color: "patas", rango: R([0, -0.5, 0], [0, 0.5, 0]) });
    add({ id: `antena-${LADO(s)}`, padre: "cabeza", rol: "antena", lado: s, en: [s * 0.05, 0.01, 0.1], reposo: [-0.1, s * 0.5, 0], centro: [0, 0, 0.17], tam: [0.012, 0.012, 0.34], color: "patas", rango: R([-0.5, -0.5, 0], [0.5, 0.5, 0]) });
    add({ id: `antenula-${LADO(s)}`, padre: "cabeza", rol: "antena", lado: s, en: [s * 0.02, 0.02, 0.1], reposo: [-0.2, s * 0.25, 0], centro: [0, 0, 0.04], tam: [0.012, 0.012, 0.08], color: "patas" });
  }
  // Siete pares de patas (pereiópodos), de tres tramos y su uña, bajo el pereion.
  for (let k = 0; k < 7; k++)
    for (const s of [-1, 1] as const) {
      const base = `pata-${k}-${LADO(s)}`;
      const fin = apendice(add, base, segs[k]!, "falsa-pata", s, k, [s * 0.17, -0.05, -0.03], [0.1 * (k - 3), 0, s * 0.9], 3, 0.2, 0.03, "patas", 0.3, 0.4);
      add({ id: `${base}-una`, padre: fin, rol: "garra", lado: s, indice: k, en: [0, -0.067, 0], reposo: [0.4, 0, 0], centro: [0, -0.015, 0], tam: [0.012, 0.03, 0.012], color: "patas" });
    }
  return hs;
}

export const ISOPODO_GIGANTE: Morfologia = {
  id: "isopodo-gigante",
  nombre: "Isópodo gigante",
  latin: "Bathynomus giganteus",
  santuario: 2,
  donde: "el fondo de la nave de agua (fauna abisal)",
  plan: "segmentado",
  largo: dato(0.36, real(`${W("Bathynomus_giganteus")}: adultos de 19 a 36 cm, hasta ~50 cm`)),
  esqueleto: esqueletoIsopodo(),
  paleta: { caparazon: 0xd8cdb8, patas: 0xc4b49a, ojo: 0x2a2a2a },
  movimiento: {
    gestos: ["andar", "nadar", "comer", "alerta", "calma"],
    pasoHz: dato(0.6, supuesto("nuestro: pasos por segundo sobre el fondo")),
    marcha: dato("anda por el fondo fangoso con sus siete pares de patas; nada con los pleópodos del vientre", real(W("Bathynomus_giganteus"))),
    come: dato("carroñero del fondo (ballenas, peces y calamares muertos), y caza presas lentas (pepinos de mar, esponjas, nematodos); corta con las mandíbulas", real(W("Bathynomus_giganteus"))),
  },
  medidas: [
    med("de 170 a 2140 m de hondo, en el Atlántico occidental, el golfo de México y el Caribe", real(W("Bathynomus_giganteus"))),
    med("siete pares de patas, el cuerpo aplanado de placas calcáreas; ojos compuestos de ~4000 facetas", real(W("Bathynomus_giganteus"))),
    med("puede pasar años sin comer: uno del acuario de Toba (Japón) no comió en más de cinco años (2009–2014)", real(W("Bathynomus_giganteus"))),
    med("la hembra lleva los huevos en el marsupio (los mayores de los invertebrados marinos, ~1,3 cm) y nacen como mancas, adultos en pequeño", real(W("Bathynomus_giganteus"))),
  ],
};

// ── El rape abisal ───────────────────────────────────────────────────────────────────────────────────────────────────

/** RAPE ABISAL (Melanocetus johnsonii), la hembra: cuerpo globoso, boca enorme con dientes y su caña con la esca que brilla. */
function esqueletoRape(): Hueso[] {
  const hs: Hueso[] = [];
  const add: Add = (h) => void hs.push(h);
  // Cuerpo: tres segmentos que se afilan hacia la cola; la cola con su aleta caudal.
  const segs = tronco(add, 4, 0.62, (u) => 0.5 - 0.4 * u, (u) => 0.56 - 0.44 * u, "piel", [0, 0.3, 0.12]);
  add({ id: "aleta-caudal", padre: segs.at(-1)!, rol: "aleta-caudal", lado: 0, en: [0, 0, -0.155], reposo: [0, 0, 0], centro: [0, 0, -0.1], tam: [0.03, 0.22, 0.2], color: "aleta", rango: R([0, -0.6, 0], [0, 0.6, 0]) });
  // La cabeza, casi la mitad del cuerpo, y la mandíbula enorme con dientes largos.
  add({ id: "cabeza", padre: segs[0]!, rol: "cabeza", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, 0.03, 0.17], tam: [0.48, 0.42, 0.36], color: "piel", rango: R([-0.3, -0.3, -0.2], [0.3, 0.3, 0.2]) });
  add({ id: "mandibula", padre: "cabeza", rol: "mandibula", lado: 0, en: [0, -0.16, 0.02], reposo: [-0.15, 0, 0], centro: [0, -0.03, 0.18], tam: [0.44, 0.08, 0.36], color: "piel", rango: R([0, 0, 0], [0.8, 0, 0]) });
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1] as const) {
      add({ id: `diente-${i}-${LADO(s)}`, padre: "mandibula", rol: "adorno", lado: s, en: [s * (0.06 + 0.035 * i), 0.03, 0.34 - 0.04 * i], reposo: [0, 0, 0], centro: [0, 0.03, 0], tam: [0.015, 0.07, 0.015], color: "diente" });
      add({ id: `diente-sup-${i}-${LADO(s)}`, padre: "cabeza", rol: "adorno", lado: s, en: [s * (0.06 + 0.035 * i), -0.15, 0.34 - 0.04 * i], reposo: [0, 0, 0], centro: [0, -0.025, 0], tam: [0.013, 0.05, 0.013], color: "diente" });
    }
  for (const s of [-1, 1] as const) {
    add({ id: `ojo-${LADO(s)}`, padre: "cabeza", rol: "ojo", lado: s, en: [s * 0.2, 0.1, 0.26], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.04, 0.04, 0.04], color: "ojo" });
    add({ id: `pectoral-${LADO(s)}`, padre: segs[1]!, rol: "membrana", lado: s, en: [s * 0.2, -0.02, 0], reposo: [0, 0, s * 0.6], centro: [s * 0.06, 0, -0.03], tam: [0.12, 0.02, 0.1], color: "aleta", rango: R([0, -0.5, -0.5], [0, 0.5, 0.5]) });
  }
  // El illicium (la caña: el primer radio de la aleta dorsal) y la esca en la punta, con sus bacterias luminosas.
  add({ id: "illicium", padre: "cabeza", rol: "esca", lado: 0, en: [0, 0.2, 0.2], reposo: [-0.5, 0, 0], centro: [0, 0.12, 0], tam: [0.02, 0.24, 0.02], color: "piel", rango: R([-0.6, -0.4, 0], [0.6, 0.4, 0]) });
  add({ id: "esca", padre: "illicium", rol: "adorno", lado: 0, en: [0, 0.24, 0], reposo: [0, 0, 0], centro: [0, 0.02, 0], tam: [0.06, 0.06, 0.06], color: "esca" });
  add({ id: "dorsal", padre: segs[2]!, rol: "aleta-dorsal", lado: 0, en: [0, 0.14, -0.02], reposo: [0, 0, 0], centro: [0, 0.05, -0.04], tam: [0.02, 0.1, 0.12], color: "aleta" });
  return hs;
}

export const RAPE_ABISAL: Morfologia = {
  id: "rape-abisal",
  nombre: "Rape abisal (la hembra)",
  latin: "Melanocetus johnsonii",
  santuario: 2,
  donde: "el agua de la nave (fauna abisal)",
  plan: "segmentado",
  largo: dato(0.18, real(`${W("Melanocetus_johnsonii")}: la hembra hasta ~18 cm; el macho, ~3 cm`)),
  esqueleto: esqueletoRape(),
  paleta: { piel: 0x2a2a30, aleta: 0x3a3a44, diente: 0xe8e4dc, ojo: 0x8a8a9a, esca: 0x7fe8ff },
  movimiento: {
    gestos: ["nadar", "comer", "alerta", "calma"],
    pasoHz: dato(0.5, supuesto("nuestro: golpes de cola por segundo; nada poco, flota quieta esperando")),
    marcha: dato("flota quieta casi siempre, ahorrando energía; nada despacio con la cola y las pectorales", real(`Pietsch 2009, «Oceanic Anglerfishes», University of California Press; ${W("Melanocetus_johnsonii")}`)),
    come: dato("atrae a la presa con la luz de su esca y la traga de golpe: su boca y su estómago elástico admiten presas tan largas como ella", real(W("Melanocetus_johnsonii"))),
  },
  medidas: [
    med("la esca brilla por bacterias luminosas que viven en ella", real("Hendry et al. 2018, mBio 9: e01033-18 (las bacterias de la esca de los rapes abisales)")),
    med("vive de 100 a 4500 m de hondo, en todos los océanos templados y tropicales", real(W("Melanocetus_johnsonii"))),
    med("el macho, diminuto, se agarra a la hembra para fecundarla, pero en Melanocetus no se queda fundido a ella para siempre", real("Pietsch 2005, Ichthyological Research 52: 207–236")),
    med("la cabeza es casi la mitad del cuerpo; los dientes, largos, finos y curvados hacia dentro", real(W("Melanocetus_johnsonii"))),
  ],
};

// ── El calamar vampiro ───────────────────────────────────────────────────────────────────────────────────────────────

/** Las proporciones del calamar vampiro sobre las del pulpo adulto: brazos cortos, la membrana casi hasta la punta, ojos enormes. */
const VAMPIRO = { ...proporciones(DIAS.adulto), brazo: 1.1, membrana: 0.85, ojo: 0.22, ventosas: 4, cabeza: 0.6, manto: 0.75 };
function esqueletoVampiro(): Hueso[] {
  const hs = esqueletoPulpo(VAMPIRO);
  const add: Add = (h) => void hs.push({ blando: true, ...h });
  // Dos aletas en el manto (las del adulto, cerca de la punta) y sus fotóforos en la base de cada una.
  for (const s of [-1, 1] as const) {
    add({ id: `aleta-${LADO(s)}`, padre: "manto", rol: "membrana", lado: s, en: [s * VAMPIRO.manto * 0.45, 0.75, 0], reposo: [0, 0, s * -0.2], centro: [s * 0.14, 0, 0], tam: [0.3, 0.03, 0.22], color: "aleta", rango: R([0, 0, -0.6], [0, 0, 0.6]) });
    add({ id: `fotoforo-${LADO(s)}`, padre: "manto", rol: "adorno", lado: s, en: [s * VAMPIRO.manto * 0.4, 0.62, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [0.08, 0.08, 0.08], color: "luz", blando: false });
    // Los dos filamentos retráctiles (únicos de su orden), entre el primer y el segundo par de brazos: con ellos recoge la nieve marina.
    apendice(add, `filamento-${LADO(s)}`, "cabeza", "tentaculo", s, 0, [s * 0.12, 0.02, 0.1], [0.3, s * 0.4, 0], 4, 1.6, 0.025, "piel", 0.05, 0.5);
  }
  // Las cirros (filamentos carnosos) de la cara oral de cada brazo: aquí, uno por segmento con ventosa (solo aspecto).
  for (const b of BRAZOS) for (const j of [1, 3, 5]) add({ id: `cirro-${b.id.slice(6)}-${j}`, padre: `${b.id}-${j}`, rol: "adorno", lado: b.lado, en: [0, -0.04, 0.04], reposo: [0, 0, 0], centro: [0, -0.03, 0], tam: [0.015, 0.06, 0.015], color: "luz" });
  return hs;
}

export const CALAMAR_VAMPIRO: Morfologia = {
  id: "calamar-vampiro",
  nombre: "Calamar vampiro",
  latin: "Vampyroteuthis infernalis",
  santuario: 2,
  donde: "el agua de la nave (fauna abisal)",
  plan: "cefalopodo",
  largo: dato(0.13, real(`${W("Vampire_squid")}: hasta ~30 cm en total, el manto ~13 cm`)),
  esqueleto: esqueletoVampiro(),
  paleta: { piel: 0x5a1a2a, ventosa: 0xd8b0b8, membrana: 0x3a0e1a, ojo: 0x6ab0ff, pupila: 0x0a0a10, pico: 0x1a1010, aleta: 0x6a2232, luz: 0x8ad8ff },
  movimiento: {
    gestos: ["nadar", "andar", "comer", "alerta", "calma"],
    pasoHz: dato(0.6, supuesto("nuestro: aletazos por segundo; flota casi sin gastar")),
    marcha: dato("nada con las aletas del manto y flota a la deriva con flotabilidad neutra, en la zona de mínimo de oxígeno (600–1200 m)", real("Seibel, Thuesen, Childress y Gorodezky 1997, Biological Bulletin 192: 262–278")),
    come: dato("recoge nieve marina (restos que caen) con sus dos filamentos, la envuelve en moco con los cirros y la lleva a la boca", real("Hoving y Robison 2012, Proceedings of the Royal Society B 279: 4559–4567")),
  },
  medidas: [
    med("ocho brazos unidos casi hasta la punta por una membrana, con cirros en la cara oral, y dos filamentos retráctiles", real(W("Vampire_squid"))),
    med("los ojos más grandes en proporción al cuerpo de todos los animales (unos 2,5 cm en un animal de 15 cm)", real(W("Vampire_squid"))),
    med("no tiene tinta: suelta una nube de moco luminoso azul desde la punta de los brazos", real("Robison, Reisenbichler, Hunt y Haddock 2003, Biological Bulletin 205: 102–109")),
    med("las hembras desovan muchas veces en su vida (no mueren tras la primera puesta, como los demás cefalópodos de su tipo)", real("Hoving, Laptikhovsky y Robison 2015, Current Biology 25: R322–R323")),
  ],
};

/** Los del santuario 2 (los maestros sin el pulpo, que está en `pulpo.ts`, y la fauna abisal). */
export const ANIMALES_S2: readonly Morfologia[] = [HYDRA, TARDIGRADO, HALLUCIGENIA, ISOPODO_GIGANTE, RAPE_ABISAL, CALAMAR_VAMPIRO];
/**
 * La fauna abisal que nada en el agua de la nave del santuario 2: la de T64 y (T72, D86) la que cierra su cadena
 * alimenticia (`santuario2-mas.ts`; la cadena, aerial-sanctuary/data/fauna-s2.ts).
 */
export const FAUNA_ABISAL: readonly string[] = [CALAMAR_VAMPIRO.id, RAPE_ABISAL.id, ISOPODO_GIGANTE.id, "gamba-hidrotermal", "cerdito-de-mar", "pez-linterna", "medusa-atolla", "pez-vibora", "pulpo-dumbo", "tiburon-duende"];
