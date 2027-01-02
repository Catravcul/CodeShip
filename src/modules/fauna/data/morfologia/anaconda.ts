import { dato, real, supuesto, type Hueso, type Medida, type Morfologia, type V3 } from "./tipos";

/**
 * LA ANACONDA VERDE (Eunectes murinus) EN LA LIBRERÍA DE MORFOLOGÍA (T27, Berón 2026-12-08, D5: «el siguiente animal
 * colosal es una anaconda»). Un solo modelo de la cría en su huevo a la adulta que nada alrededor de los casquetes del
 * santuario 1: la cabeza (la raíz) y una cadena de vértebras (la columna y la cola), cada tramo con su mancha negra
 * encima y su placa amarilla debajo, con las proporciones de su largo (`proporcionesAnaconda`).
 *
 * La unidad L es su LARGO de punta a punta. Ejes: +z hacia el hocico, y arriba, x a su derecha. La cabeza nace en la
 * nuca (su articulación) y se alarga hacia +z; la columna cuelga de la nuca hacia −z, un tramo tras otro. Las escenas la
 * mueven siguiendo el camino de la cabeza (cada tramo gira lo que gira el camino: `sanctuary-one/domain/anaconda.ts`).
 *
 * Real (ADW; Wikipedia): ojos y narinas arriba de la cabeza, para respirar y mirar con el cuerpo bajo el agua; cabeza
 * estrecha, con una franja naranja y otra negra detrás de cada ojo; verde oliva con manchas negras redondas en el lomo,
 * el vientre amarillento. La cría (68 cm y 200 g) es más delgada que la adulta.
 */
export const ADW = "Animal Diversity Web, Eunectes murinus, https://animaldiversity.org/accounts/Eunectes_murinus/";
export const WIKI = "Wikipedia, Green anaconda, https://en.wikipedia.org/wiki/Green_anaconda";

/** Largos reales (m): la cría al nacer y la hembra adulta media. */
export const LARGO_CRIA = 0.72;
export const LARGO_ADULTA = 4.6;

/** Tramos de la columna (vértebras agrupadas: la real tiene ~300) y de ellos los de la cola (detrás de la cloaca, ~12 %). */
export const TRAMOS = 40;
export const TRAMOS_COLA = 5;

const hecha = (largo: number): number => Math.max(0, Math.min(1, (largo - LARGO_CRIA) / (LARGO_ADULTA - LARGO_CRIA)));

/**
 * Su grosor máximo sobre su largo: la cría, de 200 g en 68 cm (un cuerpo ~0,6 de cilindro: 0,037); la adulta, más
 * robusta (0,045, entre la de 5,21 m y 97,5 kg y las más pesadas; supuesto).
 */
export const grosorRel = (largo: number): number => 0.037 + 0.008 * hecha(largo);
/** La cabeza, larga y estrecha (supuesto por fotos): ~3,5 % del largo al nacer, ~2,8 % de adulta; la mitad de ancha que su grosor. */
export const cabezaRel = (largo: number): number => 0.035 - 0.007 * hecha(largo);
export const CABEZA_ANCHO = 0.5;

/** Una función suave de 0 a 1. */
const suave = (x: number): number => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

/**
 * Su diámetro a lo largo del cuerpo (0 el hocico … 1 la punta de la cola), en su grosor máximo: la cabeza (la mitad), un
 * cuello no más ancho que ella, el cuerpo que engorda deprisa tras el cuello, y la cola que se afila tras la cloaca (~88 %).
 */
export function grosorEn(u: number): number {
  const x = Math.max(0, Math.min(1, u));
  if (x < 0.035) return CABEZA_ANCHO * (0.6 + 0.4 * suave(x / 0.02));
  if (x < 0.05) return CABEZA_ANCHO * 0.95;
  if (x < 0.4) return CABEZA_ANCHO * 0.95 + (1 - CABEZA_ANCHO * 0.95) * suave((x - 0.05) / 0.13);
  if (x < 0.7) return 1;
  if (x < 0.88) return 1 - 0.3 * suave((x - 0.7) / 0.18);
  return 0.7 * (1 - 0.92 * suave((x - 0.88) / 0.12));
}

export interface ProporcionesAnaconda {
  /** Su largo real (m). */
  readonly largo: number;
  /** Grosor máximo y largo de la cabeza, en L. */
  readonly grosor: number;
  readonly cabeza: number;
}
export const proporcionesAnaconda = (largo: number): ProporcionesAnaconda => ({ largo, grosor: grosorRel(largo), cabeza: cabezaRel(largo) });

/** El largo de cada tramo de la columna, en L. */
export const tramoLargo = (p: ProporcionesAnaconda): number => (1 - p.cabeza) / TRAMOS;

const R = (a: V3, b: V3): readonly [V3, V3] => [a, b];

/** El esqueleto de un largo (en L): siempre los mismos huesos, con sus medidas. */
export function esqueletoAnaconda(p: ProporcionesAnaconda): Hueso[] {
  const hs: Hueso[] = [];
  const add = (h: Hueso): void => void hs.push(h);
  const g = p.grosor;
  const hl = p.cabeza;
  const hw = CABEZA_ANCHO * g;
  const hh = hw * 0.62;
  // La cabeza: de la nuca (su articulación) al hocico, algo más estrecha delante.
  add({ id: "craneo", padre: null, rol: "craneo", lado: 0, en: [0, 0, 0], reposo: [0, 0, 0], centro: [0, hh * 0.08, hl / 2], tam: [hw, hh, hl], color: "piel", rango: R([-1.6, -1.6, -0.6], [1.6, 1.6, 0.6]) });
  add({ id: "hocico", padre: "craneo", rol: "nariz", lado: 0, en: [0, 0, hl * 0.82], reposo: [0, 0, 0], centro: [0, hh * 0.02, hl * 0.12], tam: [hw * 0.72, hh * 0.78, hl * 0.26], color: "piel" });
  add({ id: "mandibula", padre: "craneo", rol: "mandibula", lado: 0, en: [0, -hh * 0.38, hl * 0.1], reposo: [0, 0, 0], centro: [0, -hh * 0.06, hl * 0.42], tam: [hw * 0.86, hh * 0.24, hl * 0.84], color: "vientre", rango: R([0, 0, 0], [2.2, 0, 0]) }); // H8: se desencaja hasta ~125° al tragar (Cundall y Greene 2000)
  add({ id: "lengua", padre: "mandibula", rol: "lengua", lado: 0, en: [0, hh * 0.05, hl * 0.86], reposo: [0, 0, 0], centro: [0, 0, hl * 0.12], tam: [hw * 0.12, hh * 0.05, hl * 0.24], color: "lengua", rango: R([-0.3, -0.3, 0], [0.3, 0.3, 0]) });
  for (const s of [-1, 1] as const) {
    const lado = s < 0 ? "izq" : "der";
    // Ojos y narinas arriba de la cabeza (real): miran y respiran con el resto bajo el agua.
    add({ id: `ojo-${lado}`, padre: "craneo", rol: "ojo", lado: s, en: [s * hw * 0.34, hh * 0.46, hl * 0.62], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [hw * 0.2, hw * 0.16, hw * 0.22], color: "ojo" });
    add({ id: `pupila-${lado}`, padre: `ojo-${lado}`, rol: "pupila", lado: s, en: [s * hw * 0.04, hw * 0.06, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [hw * 0.04, hw * 0.06, hw * 0.12], color: "pupila" });
    add({ id: `narina-${lado}`, padre: "hocico", rol: "nariz", lado: s, en: [s * hw * 0.16, hh * 0.38, hl * 0.12], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [hw * 0.09, hh * 0.08, hl * 0.06], color: "pupila" });
    // Detrás de cada ojo, la franja negra y encima la naranja, hasta la comisura (real).
    add({ id: `franja-negra-${lado}`, padre: "craneo", rol: "adorno", lado: s, en: [s * hw * 0.47, hh * 0.08, hl * 0.3], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [hw * 0.08, hh * 0.16, hl * 0.62], color: "mancha" });
    add({ id: `franja-naranja-${lado}`, padre: "craneo", rol: "adorno", lado: s, en: [s * hw * 0.46, hh * 0.28, hl * 0.28], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [hw * 0.08, hh * 0.12, hl * 0.6], color: "naranja" });
  }
  // La columna y la cola: un tramo tras otro desde la nuca, cada uno de su grosor.
  const tl = tramoLargo(p);
  let padre = "craneo";
  for (let j = 0; j < TRAMOS; j++) {
    const cola = j >= TRAMOS - TRAMOS_COLA;
    const u = hl + (j + 0.5) * tl;
    const d = grosorEn(u) * g;
    const id = `${cola ? "cola" : "columna"}-${j}`;
    add({ id, padre, rol: cola ? "cola" : "columna", lado: 0, indice: j, en: [0, 0, j === 0 ? 0 : -tl], reposo: [0, 0, 0], centro: [0, 0, -tl / 2], tam: [d, d * 0.88, tl * 1.14], color: "piel", rango: R([-1.6, -1.6, -0.5], [1.6, 1.6, 0.5]) });
    // Las manchas negras del lomo, en pares que se alternan, y la placa amarilla del vientre.
    const s = j % 2 === 0 ? 1 : -1;
    add({ id: `mancha-${j}`, padre: id, rol: "adorno", lado: s, en: [s * d * 0.2, d * 0.4, -tl / 2], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [d * 0.42, d * 0.12, tl * 0.5], color: "mancha" });
    add({ id: `vientre-${j}`, padre: id, rol: "adorno", lado: 0, en: [0, -d * 0.4, -tl / 2], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [d * 0.66, d * 0.1, tl * 1.0], color: "vientre" });
    padre = id;
  }
  return hs;
}

/**
 * Enroscada (la cría en el huevo, o descansando): cada tramo gira lo mismo, en hélice de `vueltas` vueltas, una vuelta
 * sobre otra. Los giros desde el reposo.
 */
export function enroscada(vueltas: number, sube = 0.07): Readonly<Record<string, V3>> {
  const giro: Record<string, V3> = {};
  const g = (2 * Math.PI * vueltas) / TRAMOS;
  // The same turn at every piece: a helix, each loop on the one before (`sube`: how much each piece tilts up).
  for (let j = 0; j < TRAMOS; j++) giro[`${j >= TRAMOS - TRAMOS_COLA ? "cola" : "columna"}-${j}`] = [-sube, g, 0];
  return giro;
}

const med = (que: string, fuente: Medida["fuente"]): Medida => ({ que, fuente });

/** La adulta, para la galería y las pruebas; las escenas usan `esqueletoAnaconda(proporcionesAnaconda(largo))`. */
export const ANACONDA: Morfologia = {
  id: "anaconda",
  nombre: "Anaconda verde (la colosal del santuario 1)",
  latin: "Eunectes murinus",
  santuario: 1,
  donde: "globo y mar, alrededor de los casquetes",
  plan: "serpiente",
  largo: dato(LARGO_ADULTA, real(`${WIKI}: hembras ~4,6 m de media; la más larga verificada, 5,21 m`)),
  esqueleto: esqueletoAnaconda(proporcionesAnaconda(LARGO_ADULTA)),
  paleta: { piel: 0x5b6b2e, mancha: 0x16170f, vientre: 0xc9b54a, naranja: 0xd9892b, ojo: 0xb89a3c, pupila: 0x0a0a0a, lengua: 0x2a2730 },
  movimiento: {
    gestos: ["nadar", "andar", "comer", "alerta", "calma"],
    pasoHz: dato(0.25, supuesto("nuestro: ondas laterales por segundo al nadar, ralentizadas para verse")),
    marcha: dato("nada ondulando de lado, con los ojos y las narinas fuera del agua; en tierra repta despacio", real(ADW)),
    come: dato("acecha en el agua, muerde y se enrolla en la presa (constricción) y la traga entera", real(ADW)),
  },
  medidas: [
    med("la cría nace de 68 cm y 200 g de media (70–80 cm), viva: es ovovivípara; ~7 meses de gestación; 20–40 crías", real(`${ADW}; ${WIKI}`)),
    med("hembras de ~4,6 m de media; la más larga verificada, 5,21 m y 97,5 kg; los machos, ~3 m", real(WIKI)),
    med("madura a los 3–4 años; crece deprisa hasta madurar y luego más despacio; vive ~10 años en libertad", real(`${ADW}; ${WIKI}`)),
    med("ojos y narinas arriba de la cabeza; cabeza estrecha con una franja naranja y otra negra detrás de cada ojo", real(`${ADW}; ${WIKI}`)),
    med("verde oliva con manchas negras redondas en el lomo; vientre amarillento", real(ADW)),
    med("grosor máximo 0,037 del largo en la cría (de 200 g en 68 cm) y 0,045 en la adulta; cabeza de ~3 % del largo", supuesto("nuestro: calculado de las masas y largos reales, como un cuerpo de ~0,6 de cilindro")),
  ],
};

/** Para las pruebas: la lista de huesos por papel. */
export const contar = (hs: readonly Hueso[], rol: Hueso["rol"]): number => hs.filter((h) => h.rol === rol).length;
