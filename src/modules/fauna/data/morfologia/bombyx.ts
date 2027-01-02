import { insecto } from "./insecto";
import { larva, pupa } from "./insecto-fases";
import { dato, real, supuesto, type Medida, type Morfologia } from "./tipos";

/**
 * LA MARIPOSA DE LA SEDA (Bombyx mori) y sus fases. Fue insignia del reino de nubes hasta 2026-12-27 (no vuela: su sitio es de
 * `aves-insignia.ts`) y sigue en la librería: el único insecto del todo doméstico, que ya no existe libre. No es de los 17 de la
 * nave (`insectos-nave.ts`): no vive en el bioma ni es maestro, así que va aparte. De adulta no come ni vuela.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const SEDA = W("Silkworm");
const PROP = supuesto("nuestro, de fotos de la especie: largos relativos de cabeza, tórax y abdomen");
const med = (que: string, fuente: Medida["fuente"]): Medida => ({ que, fuente });

export const BOMBYX: Morfologia = insecto({
  id: "bombyx", nombre: "Mariposa de la seda", latin: "Bombyx mori", orden: "Lepidoptera",
  largo: dato(0.02, supuesto(`el cuerpo, la mitad de la envergadura de 3–5 cm (${SEDA})`)),
  cabeza: { l: 0.1, w: 0.18, h: 0.16 }, cabezaInclina: 0.3,
  protorax: { l: 0.06, w: 0.24, h: 0.22 }, mesotorax: { l: 0.18, w: 0.3, h: 0.28 }, metatorax: { l: 0.08, w: 0.28, h: 0.26 },
  abdomen: { l: 0.58, w: 0.32, h: 0.3, segmentos: 7, afinado: 0.45 },
  ojos: { tam: 1 }, ocelos: false, antena: { tipo: "laminada", largo: 0.3, artejos: 20, grosor: 0.05 }, boca: "espiritrompa", bocaLargo: 0.03,
  patas: [[0.05, 0.02, 0.16, 0.16, 0.14], [0.05, 0.02, 0.17, 0.17, 0.15], [0.05, 0.02, 0.18, 0.18, 0.16]], grosorPata: 0.04, tarsomeros: 5,
  alas: { tipo: "escamosas", anterior: [0.95, 0.5], posterior: [0.65, 0.5], reposo: "abiertas" },
  adornos: [
    { id: "venda-ala", padre: "ala-anterior-{l}", en: [0.5, 0.004, -0.2], tam: [0.03, 0.003, 0.3], color: "bandas", espejo: true },
    { id: "melena", padre: "mesotorax", en: [0, 0.12, 0], tam: [0.24, 0.08, 0.2], color: "pelo" },
  ],
  paleta: { torax: 0xf2ead8, cabeza: 0xf2ead8, abdomen: 0xeadfc6, patas: 0xe6dac0, ojos: 0x1a1614, antenas: 0x8a7454, boca: 0xcdbb98, pelo: 0xfbf6ea, bandas: 0xcdb994, "alas-escamas": 0xf6f0e2 },
  movimiento: {
    gestos: ["andar", "volar", "alerta", "calma"],
    pasoHz: dato(1.4, supuesto("nuestro: pasos cortos sobre el capullo")),
    aleteoHz: dato(30, supuesto("nuestro: aletea muy deprisa sin levantarse del suelo")),
    aleteoAmp: dato(0.7, supuesto("nuestro: aleteo corto, no la sostiene")),
    marcha: dato("trípode alterno; aletea, pero no vuela", real(`${SEDA}: la doméstica ha perdido la capacidad de volar`)),
    come: dato("de adulta no come", real(`${SEDA}: la adulta tiene las piezas bucales reducidas y no se alimenta`)),
  },
  medidas: [
    med("envergadura de 3–5 cm; blanca; cuerpo grueso y peludo", real(SEDA)),
    med("cabeza, tórax en tres segmentos y seis patas de cinco segmentos", real("Snodgrass 1935, «Principles of Insect Morphology», McGraw-Hill")),
    med("antenas en peine, oscuras, con las que el macho huele a la hembra", real(`${W("Bombykol")}: la primera feromona identificada, en 1959`)),
    med("sin espiritrompa que sirva", real(SEDA)),
    med("proporciones", PROP),
  ],
});

/** El gusano de seda: la oruga blanca, gruesa, con su cuernecillo en la cola. */
export const LARVA_BOMBYX: Morfologia = larva({
  de: "bombyx", latin: "Bombyx mori", nombre: "Gusano de seda", tipo: "eruciforme",
  largo: dato(0.075, supuesto("nuestro: la oruga crecida mide del orden de 7 cm")),
  cuerpo: { cabeza: { l: 0.05, w: 0.08, h: 0.08 }, torax: 0.2, segmentos: 10, ancho: 0.14, alto: 0.13, delante: 0.2, detras: 0.2, flexible: 0.3 },
  inclina: 0.5, antena: 0.01, mandibula: { l: 0.02, w: 0.016 }, estemas: 6,
  patas: { l: [0.012, 0.006, 0.014, 0.012, 0.01], g: 0.012 }, falsasPatas: [2, 3, 4, 5, 9],
  adornos: [{ id: "cuerno", padre: "abdomen-7", en: [0, 0.07, -0.03], tam: [0.014, 0.05, 0.014], color: "manchas" }],
  paleta: { torax: 0xf0ece0, abdomen: 0xf2eee2, cabeza: 0xb89a70, patas: 0xc8b088, manchas: 0xc0a880, falsas: 0xe4dcc8, mandibulas: 0x6a4a30 },
  movimiento: {
    gestos: ["andar", "comer", "alerta", "calma"], pasoHz: dato(0.6, supuesto("nuestro: ondas por segundo")),
    marcha: dato("repta por ondas de la cola a la cabeza", real(W("Caterpillar"))),
    come: dato("muerde el borde de la hoja de morera de arriba abajo", real(`${SEDA}: prefieren la morera blanca`)),
  },
  medidas: [
    med("tres pares de patas en el tórax y falsas patas en el abdomen", real(W("Caterpillar"))),
    med("come hojas de morera y muda cuatro veces antes de hilar", real(SEDA)),
    med("cuerno corto en la cola", supuesto("nuestro, de fotos de la especie")),
    med("proporciones", PROP),
  ],
});

/** La pupa dentro de su capullo de seda: ahí se la mata, para que no rompa el hilo al salir. */
export const PUPA_BOMBYX: Morfologia = pupa({
  de: "bombyx", latin: "Bombyx mori", nombre: "Pupa de la seda en su capullo", tipo: "obtecta", largo: dato(0.025, supuesto("nuestro: del orden de 2,5 cm")),
  cuerpo: { cabeza: { l: 0.1, w: 0.26, h: 0.24 }, torax: 0.26, segmentos: 9, ancho: 0.38, alto: 0.36, delante: 0.2, detras: 0.7, flexible: 0.25 },
  capullo: { w: 0.7, h: 0.66, l: 1.35 },
  paleta: { torax: 0x7a4a26, abdomen: 0x8a5630, cabeza: 0x7a4a26, vainas: 0x6a3e20, ojos: 0x2a1a10, capullo: 0xfaf6ea },
  medidas: [
    med("el capullo es un solo hilo de seda de 300 a 900 m", real(SEDA)),
    med("al hervir los capullos se mata a la pupa", real(SEDA)),
    med("pupa obtecta, con las vainas pegadas", real(W("Pupa"))),
    med("proporciones", PROP),
  ],
});

export const SEDA_MORF: readonly Morfologia[] = [BOMBYX, LARVA_BOMBYX, PUPA_BOMBYX];
