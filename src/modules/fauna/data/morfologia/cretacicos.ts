import { par, type Nuevo } from "./santuario3-comun";
import { BLOQUES, COMUN, PROP, W, med, mov } from "./sabana-map";
import { dato, real, supuesto, type GestoId, type Hueso, type Morfologia, type V3 } from "./tipos";
import type { Adorno, Bloque } from "./insecto";
import { cabeza, caida, cuadrupedo, lista, pata, rg, terminar, tramo, type Base, type Cabeza } from "./vertebrado";

/**
 * LOS ANIMALES DE HELL CREEK (Berón 2027-01-02, el santuario earth de nivel medio; docs/design/macrocosmos.md §7.6b): los
 * dinosaurios y el reptil de río de la formación de Montana y las Dakotas, del final del Cretácico (hace unos 67–66 millones
 * de años), que salen en sus láminas. Su tamaño real; `largo` es siempre el total, del hocico a la punta de la cola. Lo que
 * el fósil guarda va con su fuente; los colores no fosilizan: los de la lámina.
 */
const TR = W("Triceratops");
const ED = W("Edmontosaurus_annectens");
const AN = W("Ankylosaurus");
const PC = W("Pachycephalosaurus");
const TY = W("Tyrannosaurus");
const AZ = W("Anzu_wyliei");
const AC = W("Acheroraptor");
const DR = W("Dromaeosauridae");
const CH = W("Champsosaurus");
const TH = W("Thescelosaurus");
const OR = W("Ornithomimus");
const COLOR = med("el color, de la lámina: los fósiles no lo guardan", supuesto("nuestro, de la lámina de Berón"));
const COMUNES = [med("columna en bloques; cara de cubos", BLOQUES), med("proporciones del cuerpo", PROP), COLOR];
const DONDE = "Hell Creek, al final del Cretácico (el santuario earth de nivel medio)";
const ANDAN: readonly GestoId[] = ["andar", "correr", "comer", "alerta", "calma"];
const escamas = (pelo: number, mas: Readonly<Record<string, number>> = {}): Record<string, number> => ({ pelo, cabeza: pelo, pies: pelo, hocico: pelo, nariz: 0x2a211b, mandibula: pelo, ojo: 0xc8861e, pupila: 0x0a0806, parpado: pelo, garras: 0x2e2822, ...COMUN, ...mas });

/** A tapering tail: `n` joints over `l`, from `w` × `h` down to a fifth. */
const cola = (n: number, l: number, w: number, h: number): Bloque[] => Array.from({ length: n }, (_, i) => ({ l: l / n, w: w * (1 - (0.8 * i) / n), h: h * (1 - (0.8 * i) / n) }));
/** A row of plates over a bone, from z0 to z1. */
const fila = (id: string, padre: string, n: number, z0: number, z1: number, x: number, y: number, tam: V3, color: string): Adorno[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${id}-${i}`, padre, en: [x, y, z0 + ((z1 - z0) * i) / Math.max(1, n - 1)] as V3, tam, color, ...(x ? { espejo: true } : {}) }));

// ═════════════════════════════════════ LOS DE DOS PATAS ═════════════════════════════════════

interface BipedoSpec extends Base {
  readonly cabeza: Cabeza;
  readonly cuello: Bloque;
  readonly cuelloAlza: number;
  readonly toracica: Bloque;
  readonly lumbar: Bloque;
  readonly pelvis: Bloque;
  readonly cola: readonly Bloque[];
  /** Shoulder blade, upper arm, forearm and hand: they hang, and never reach the ground. */
  readonly brazos: readonly [number, number, number, number];
  readonly grosorBrazo: number;
  /** Thigh, shin and foot (the metatarsus: it stands on its toes). */
  readonly patas: readonly [number, number, number];
  readonly grosorPata: number;
  readonly dedo: number;
}

/**
 * A DINOSAUR ON TWO LEGS: the same bones as the quadruped's, so its gestures are its (the arms swing a little as it walks),
 * with the trunk level over the hips, the tail straight out behind to balance it, and three toes on the ground.
 */
function bipedo(sp: BipedoSpec): Morfologia {
  const { hs, add } = lista();
  const { toracica: T, lumbar: U, cuello: N, pelvis: P } = sp;
  const g = sp.grosorPata;
  const [fem, tib, pie] = sp.patas;
  const piernas = [
    { id: "femur-v", rol: "femur-v" as const, l: fem, abs: -0.55, g: g * 1.7, color: "pelo" },
    { id: "tibia-v", rol: "tibia-v" as const, l: tib, abs: 0.5, g: g * 1.15, color: "pelo" },
    { id: "pie", rol: "pie" as const, l: pie, abs: -0.2, g: g * 0.85, color: "pies" },
  ];
  const y0 = caida(piernas) + P.h * 0.15 + g * 0.3;
  const zc = 0.5 - sp.cabeza.craneo.l - (sp.cabeza.hocico?.l ?? 0) - N.l * Math.cos(sp.cuelloAlza) - T.l / 2;
  add({ id: "columna-0", padre: null, rol: "columna", indice: 0, en: [0, y0, zc], tam: [T.w, T.h, T.l], color: "pelo", rango: rg([-0.2, -0.15, -0.08], [0.2, 0.15, 0.08]) });
  add({ id: "vientre-0", padre: "columna-0", rol: "adorno", en: [0, -T.h * 0.36, 0], tam: [T.w * 0.84, T.h * 0.36, T.l * 0.96], color: "vientre" });
  add({ id: "cuello", padre: "columna-0", rol: "cuello", en: [0, T.h * 0.2, T.l / 2 - N.h * 0.2], reposo: [-sp.cuelloAlza, 0, 0], centro: [0, 0, N.l / 2], tam: [N.w, N.h, N.l], color: "pelo", rango: rg([-0.7, -0.6, -0.15], [1.9, 0.6, 0.15]) });
  cabeza(add, sp.cabeza, "cuello", [0, 0, N.l * 0.96], [sp.cuelloAlza, 0, 0]);
  add({ id: "columna-1", padre: "columna-0", rol: "columna", indice: 1, en: [0, 0, -T.l / 2], centro: [0, 0, -U.l / 2], tam: [U.w, U.h, U.l], color: "pelo", rango: rg([-0.12, -0.15, -0.06], [0.12, 0.15, 0.06]) });
  add({ id: "pelvis", padre: "columna-1", rol: "pelvis", en: [0, 0, -U.l], centro: [0, 0, -P.l / 2], tam: [P.w, P.h, P.l], color: "pelo", rango: rg([-0.1, -0.12, -0.06], [0.1, 0.12, 0.06]) });
  let prev = "pelvis";
  let pl = P.l;
  sp.cola.forEach((B, i) => {
    add({ id: `cola-${i}`, padre: prev, rol: "cola", indice: i, en: [0, i ? 0 : P.h * 0.12, -pl], reposo: [i ? 0.02 : 0, 0, 0], centro: [0, 0, -B.l / 2], tam: [B.w, B.h, B.l * 1.04], color: "pelo", rango: rg([-0.3, -0.5, -0.1], [0.3, 0.5, 0.1]) });
    prev = `cola-${i}`;
    pl = B.l;
  });
  const [esc, hum, rad, man] = sp.brazos;
  const b = sp.grosorBrazo;
  for (const s of [-1, 1] as const) {
    pata(add, s, "columna-0", [T.w * 0.44, 0, T.l * 0.34], [
      { id: "escapula", rol: "escapula", l: esc, abs: -0.3, g: b * 1.5, color: "pelo" },
      { id: "humero", rol: "humero", l: hum, abs: 0.6, g: b * 1.15, color: "pelo" },
      { id: "radio-cubito", rol: "radio-cubito", l: rad, abs: -0.9, g: b, color: "brazos" },
      { id: "mano", rol: "mano", l: man, abs: -0.5, g: b * 0.9, color: "brazos", plano: true },
    ]);
    pata(add, s, "pelvis", [P.w * 0.4, -P.h * 0.15, -P.l * 0.4], piernas);
  }
  const d = sp.dedo;
  const dedos = par((s, l) =>
    [0, 0.5, -0.5].flatMap((a, k): Nuevo[] => {
      const L = k ? d * 0.8 : d;
      return [
        { id: `dedo-${k}-${l}`, padre: `pie-${l}`, rol: "dedo", lado: s, indice: k, en: [a * g * 0.9, -pie, 0], reposo: [0.2, a, 0], centro: [0, 0, L / 2 - g * 0.3], tam: [g * 0.6, g * 0.6, L], color: "pies", rango: [[-0.6, 0, 0], [0.6, 0, 0]] },
        { id: `garra-${k}-${l}`, padre: `dedo-${k}-${l}`, rol: "adorno", lado: s, en: [0, -g * 0.06, L - g * 0.15], tam: [g * 0.34, g * 0.36, g * 0.7], color: "garras" },
      ];
    }),
  );
  for (const h of dedos) add(h as Hueso);
  const m = terminar(sp, "cuadrupedo", hs, add);
  return { ...m, paleta: { brazos: m.paleta.pelo!, vientre: m.paleta.pelo!, ...m.paleta } };
}

/** The pupil, on each eye. */
const pupila = (ojo: number): Adorno => ({ id: "pupila", padre: "ojo-{l}", en: [ojo * 0.27, 0, ojo * 0.05], tam: [ojo * 0.05, ojo * 0.6, ojo * 0.3], color: "pupila", espejo: true });
/** An arm's feathers, in three lengths behind the forearm and the hand, folded along the flank. */
const alas = (l: number, h: number, colores: readonly [string, string, string]): Nuevo[] =>
  par((s, q) => colores.map((c, i): Nuevo => ({ id: `remera-${i}-${q}`, padre: `radio-cubito-${q}`, rol: "adorno", lado: s, en: [s * (0.008 + i * 0.002), -h * (0.1 + i * 0.3), -l * (0.16 + i * 0.07)], reposo: [0.55 - i * 0.12, 0, 0], centro: [0, 0, -l * 0.22], tam: [0.007, h * 0.5, l * (0.7 + i * 0.16)], color: c })));
/** The fan at the end of a feathered tail. */
const abanico = (padre: string, z: number, l: number, colores: readonly [string, string]): Nuevo[] => [
  { id: "timon", padre, rol: "adorno", en: [0, 0.004, z - l * 0.35], tam: [l * 0.32, 0.007, l], color: colores[0] },
  ...par((s, q): Nuevo[] => [0, 1].map((i) => ({ id: `timon-${i}-${q}`, padre, rol: "adorno", lado: s, en: [s * l * (0.14 + 0.12 * i), 0.002, z - l * (0.24 - 0.1 * i)], reposo: [0, -s * (0.25 + 0.25 * i), 0], tam: [l * 0.2, 0.006, l * (0.9 - 0.16 * i)], color: colores[i ? 1 : 0]! }))),
];
const mas = (m: Morfologia, huesos: readonly Nuevo[]): Morfologia => ({ ...m, esqueleto: [...m.esqueleto, ...huesos.map((h): Hueso => ({ lado: 0, reposo: [0, 0, 0], centro: [0, 0, 0], ...h }))] });

const TY_OJO = 0.0095;
export const TIRANOSAURIO = bipedo({
  id: "tiranosaurio", nombre: "Tiranosaurio", latin: "Tyrannosaurus rex", donde: DONDE,
  largo: dato(12.3, real(`${TY}: Sue mide 12,3–12,4 m; 3,7–4 m de alto en la cadera y 8,4–9,2 t los mayores`)),
  cabeza: { craneo: { l: 0.062, w: 0.066, h: 0.072 }, hocico: { l: 0.06, w: 0.043, h: 0.05 }, mandibula: { l: 0.114, w: 0.046, h: 0.026 }, ojo: TY_OJO, ojoEn: [0.9, 0.26, 0.72] },
  cuello: { l: 0.095, w: 0.062, h: 0.085 }, cuelloAlza: 0.6,
  toracica: { l: 0.17, w: 0.1, h: 0.135 }, lumbar: { l: 0.085, w: 0.092, h: 0.12 }, pelvis: { l: 0.095, w: 0.08, h: 0.115 },
  cola: cola(7, 0.45, 0.066, 0.085), brazos: [0.035, 0.03, 0.018, 0.016], grosorBrazo: 0.012, patas: [0.112, 0.11, 0.075], grosorPata: 0.034, dedo: 0.06,
  adornos: [
    pupila(TY_OJO),
    { id: "ceja", padre: "craneo", en: [0.026, 0.034, 0.048], tam: [0.016, 0.012, 0.024], color: "cresta", espejo: true },
    { id: "carrillo", padre: "craneo", en: [0.03, -0.018, 0.02], tam: [0.016, 0.04, 0.036], color: "pelo", espejo: true },
    { id: "nasal", padre: "hocico", en: [0, 0.026, 0], tam: [0.016, 0.008, 0.052], color: "cresta" },
    ...fila("diente", "hocico", 6, -0.022, 0.026, 0.0195, -0.03, [0.005, 0.016, 0.005], "dientes"),
    ...fila("diente-bajo", "mandibula", 6, 0.06, 0.106, 0.0205, 0.005, [0.004, 0.01, 0.004], "dientes"),
    ...fila("raya", "columna-0", 4, -0.07, 0.06, 0.041, 0.036, [0.022, 0.064, 0.014], "rayas"),
    ...fila("raya-l", "columna-1", 3, -0.07, -0.012, 0.038, 0.032, [0.02, 0.058, 0.013], "rayas"),
    ...[0, 1, 2, 3, 4].map((i): Adorno => ({ id: `raya-c${i}`, padre: `cola-${i}`, en: [0, 0.018 - i * 0.002, -0.03], tam: [0.069 - i * 0.0072, 0.056 - i * 0.007, 0.014], color: "rayas" })),
    ...fila("lomo", "columna-0", 5, -0.07, 0.07, 0, 0.069, [0.018, 0.008, 0.02], "cresta"),
  ],
  paleta: escamas(0x8a5a38, { vientre: 0xd0ae84, pies: 0x5e412c, rayas: 0x4e3020, cresta: 0xa8442a, dientes: 0xf2ead2, mandibula: 0xb08a62, ojo: 0xf0b02a }),
  movimiento: mov([0.55, supuesto("nuestro: zancadas lentas y largas")], ["anda a unos 4,6 km/h; corriendo, quizá 25–29 km/h", real(TY)], ["muerde, sujeta y arranca: la mordida más fuerte de un animal de tierra", real(`${TY}: 35.000–57.000 N`)], { gestos: ANDAN }),
  medidas: [
    med("cráneo de hasta 1,52 m; ojos de 9–12 cm que miran al frente", real(TY)),
    med("brazos de 1 m con dos dedos", real(TY)),
    med("escamas en mosaico en la cola, la cadera y el cuello; si tuvo plumas, pocas y en el lomo", real(`${TY}: el ejemplar Wyrex; Bell et al. 2017`)),
    med("mordeduras suyas curadas en colas de Edmontosaurus: cazaba presas vivas", real(TY)),
    ...COMUNES,
  ],
});

const PC_OJO = 0.017;
export const PAQUICEFALOSAURIO = bipedo({
  id: "paquicefalosaurio", nombre: "Paquicefalosaurio", latin: "Pachycephalosaurus wyomingensis", donde: DONDE,
  largo: dato(4.5, real(`${PC}: unos 4,5 m y 370–450 kg`)),
  cabeza: { craneo: { l: 0.066, w: 0.056, h: 0.056 }, hocico: { l: 0.034, w: 0.034, h: 0.032 }, mandibula: { l: 0.084, w: 0.036, h: 0.016 }, ojo: PC_OJO, ojoEn: [0.92, 0.0, 0.62] },
  cuello: { l: 0.1, w: 0.04, h: 0.055 }, cuelloAlza: 0.85,
  toracica: { l: 0.15, w: 0.1, h: 0.11 }, lumbar: { l: 0.09, w: 0.115, h: 0.11 }, pelvis: { l: 0.09, w: 0.11, h: 0.095 },
  cola: cola(6, 0.43, 0.07, 0.062), brazos: [0.035, 0.045, 0.035, 0.022], grosorBrazo: 0.014, patas: [0.11, 0.115, 0.07], grosorPata: 0.03, dedo: 0.05,
  adornos: [
    pupila(PC_OJO),
    { id: "cupula-0", padre: "craneo", en: [0, 0.034, 0.03], tam: [0.056, 0.03, 0.068], color: "cupula" },
    { id: "cupula-1", padre: "craneo", en: [0, 0.052, 0.03], tam: [0.045, 0.02, 0.054], color: "cupula" },
    { id: "cupula-2", padre: "craneo", en: [0, 0.064, 0.03], tam: [0.028, 0.01, 0.036], color: "cupula" },
    ...[-0.022, 0, 0.022].map((x, i): Adorno => ({ id: `nudo-${i}`, padre: "craneo", en: [x, 0.018, -0.008], tam: [0.014, 0.016, 0.02], color: "puas" })),
    { id: "nudo-lado", padre: "craneo", en: [0.03, 0.02, 0.01], tam: [0.014, 0.014, 0.016], color: "puas", espejo: true },
    { id: "pua-nariz", padre: "hocico", en: [0.009, 0.02, 0.006], tam: [0.007, 0.014, 0.008], color: "puas", espejo: true },
    ...fila("raya", "columna-0", 3, -0.05, 0.05, 0.04, 0.03, [0.022, 0.052, 0.014], "rayas"),
    ...fila("raya-l", "columna-1", 2, -0.07, -0.02, 0.047, 0.03, [0.022, 0.052, 0.014], "rayas"),
    ...[0, 1, 2, 3].map((i): Adorno => ({ id: `raya-c${i}`, padre: `cola-${i}`, en: [0, 0.014, -0.036], tam: [0.072 - i * 0.0092, 0.038 - i * 0.005, 0.016], color: "rayas" })),
  ],
  paleta: escamas(0x7c7a4a, { vientre: 0xd8cc9c, pies: 0x55532f, rayas: 0x4a4a2a, cupula: 0xc86a3a, puas: 0xe8dcb8, mandibula: 0xc0b684 }),
  movimiento: mov([1, supuesto("nuestro")], ["anda sobre dos patas largas y fuertes, con la cola rígida de contrapeso", real(PC)], ["arranca hojas, semillas y frutos; quizá también algo de carne", real(PC)], { gestos: ANDAN }),
  medidas: [
    med("la cúpula, de hasta 25 cm de hueso macizo", real(PC)),
    med("el 22 % de las cúpulas estudiadas tiene heridas curadas: se daban cabezazos", real(`${PC}: Peterson et al. 2013`)),
    med("puntas cortas en el hocico y nudos detrás de la cúpula; en los jóvenes, cuernos más largos y el cráneo plano", real(PC)),
    med("cola rígida, con tendones de hueso; manos de cinco dedos", real(PC)),
    ...COMUNES,
  ],
});

const TH_OJO = 0.015;
export const TESCELOSAURIO = bipedo({
  id: "tescelosaurio", nombre: "Tescelosaurio", latin: "Thescelosaurus neglectus", donde: DONDE,
  largo: dato(3.5, real(`${TH}: 3–4 m y 200–300 kg`)),
  cabeza: { craneo: { l: 0.046, w: 0.036, h: 0.038 }, hocico: { l: 0.036, w: 0.02, h: 0.022 }, mandibula: { l: 0.072, w: 0.022, h: 0.012 }, ojo: TH_OJO, ojoEn: [0.92, 0.15, 0.62] },
  cuello: { l: 0.09, w: 0.034, h: 0.04 }, cuelloAlza: 0.6,
  toracica: { l: 0.15, w: 0.09, h: 0.1 }, lumbar: { l: 0.09, w: 0.1, h: 0.1 }, pelvis: { l: 0.09, w: 0.09, h: 0.085 },
  cola: cola(7, 0.5, 0.06, 0.06), brazos: [0.035, 0.045, 0.036, 0.022], grosorBrazo: 0.016, patas: [0.1, 0.09, 0.06], grosorPata: 0.028, dedo: 0.045,
  adornos: [
    pupila(TH_OJO),
    { id: "pico", padre: "hocico", en: [0, -0.003, 0.018], tam: [0.016, 0.016, 0.01], color: "puas" },
    ...fila("espina", "columna-0", 5, -0.06, 0.06, 0, 0.052, [0.01, 0.01, 0.018], "rayas"),
    ...fila("raya", "columna-0", 3, -0.05, 0.05, 0.036, 0.02, [0.02, 0.012, 0.03], "rayas"),
    ...fila("raya-l", "columna-1", 2, -0.07, -0.02, 0.041, 0.02, [0.02, 0.012, 0.034], "rayas"),
    ...[0, 1, 2, 3, 4].map((i): Adorno => ({ id: `raya-c${i}`, padre: `cola-${i}`, en: [0, 0.01, -0.035], tam: [0.062 - i * 0.0068, 0.044 - i * 0.0048, 0.02], color: "rayas" })),
  ],
  paleta: escamas(0x6a8a4a, { vientre: 0xe0d8a8, pies: 0x4a5c34, rayas: 0x34502c, puas: 0xd8c890, mandibula: 0xc8c890 }),
  movimiento: mov([1.2, supuesto("nuestro")], ["robusto, menos corredor que otros de su talla", real(TH)], ["escoge brotes con su hocico estrecho", real(TH)], { gestos: ANDAN }),
  medidas: [
    med("la cola, la mitad del cuerpo, rígida por tendones de hueso", real(TH)),
    med("olfato fino y mal oído, como los animales que excavan", real(`${TH}: Button y Zanno 2023`)),
    med("sus fósiles salen sobre todo en arenas de río: quizá vivía junto a los cauces", real(TH)),
    ...COMUNES,
  ],
});

const AZ_OJO = 0.018;
export const ANZU = mas(
  bipedo({
    id: "anzu", nombre: "Anzu", latin: "Anzu wyliei", donde: DONDE,
    largo: dato(3.5, real(`${AZ}: 3,5–3,75 m, hasta 1,5 m de alto en la cadera y 200–300 kg`)),
    cabeza: { craneo: { l: 0.05, w: 0.036, h: 0.05 }, hocico: { l: 0.034, w: 0.022, h: 0.034 }, mandibula: { l: 0.078, w: 0.022, h: 0.014 }, ojo: AZ_OJO, ojoEn: [0.92, 0.1, 0.6] },
    cuello: { l: 0.2, w: 0.034, h: 0.042 }, cuelloAlza: 1,
    toracica: { l: 0.16, w: 0.11, h: 0.13 }, lumbar: { l: 0.08, w: 0.1, h: 0.12 }, pelvis: { l: 0.1, w: 0.095, h: 0.11 },
    cola: cola(5, 0.32, 0.056, 0.056), brazos: [0.04, 0.075, 0.075, 0.05], grosorBrazo: 0.018, patas: [0.14, 0.17, 0.13], grosorPata: 0.03, dedo: 0.06,
    adornos: [
      pupila(AZ_OJO),
      { id: "cresta-0", padre: "craneo", en: [0, 0.042, 0.042], tam: [0.01, 0.036, 0.05], color: "cresta" },
      { id: "cresta-1", padre: "craneo", en: [0, 0.07, 0.03], tam: [0.009, 0.026, 0.038], color: "cresta" },
      { id: "cresta-2", padre: "craneo", en: [0, 0.088, 0.016], tam: [0.008, 0.016, 0.022], color: "cresta" },
      { id: "gola", padre: "cuello", en: [0, -0.016, 0.05], tam: [0.036, 0.026, 0.1], color: "pluma2" },
      { id: "melena", padre: "cuello", en: [0, 0.02, 0.1], tam: [0.02, 0.018, 0.16], color: "pluma1" },
      { id: "garra-mano", padre: "mano-{l}", en: [0.004, -0.052, 0.012], tam: [0.012, 0.03, 0.01], color: "garras", espejo: true },
      ...fila("barra", "columna-0", 3, -0.05, 0.05, 0.05, 0.03, [0.014, 0.07, 0.016], "pluma1"),
    ],
    paleta: escamas(0x9a5230, { cabeza: 0x3a6a9a, hocico: 0xd8b070, mandibula: 0xd8b070, parpado: 0x3a6a9a, vientre: 0xe8d4b0, pies: 0x6a6e78, cresta: 0xe0662e, pluma1: 0x3c2a24, pluma2: 0xf2e6ce, pluma3: 0x3a6a9a, brazos: 0x8a4628, ojo: 0xf0c040 }),
    movimiento: mov([1.1, supuesto("nuestro: zancadas de ave grande")], ["anda como un ave corredora", supuesto("nuestro, de sus patas largas")], ["come plantas, animales pequeños y quizá huevos con un pico sin dientes", real(AZ)], { gestos: ANDAN }),
    medidas: [
      med("una cresta alta de hueso fino como el papel, para lucirse", real(AZ)),
      med("pico sin dientes; brazos largos con garras grandes y curvas", real(AZ)),
      med("las plumas de los brazos y la cola, las de sus parientes: de Anzu no se han hallado", real(W("Oviraptorosauria"))),
      med("una costilla rota y curada, y un dedo con artritis", real(AZ)),
      ...COMUNES,
    ],
  }),
  [...alas(0.17, 0.09, ["pluma3", "pluma1", "pluma2"]), ...abanico("cola-4", -0.06, 0.16, ["pluma1", "pluma2"])],
);

const AC_OJO = 0.014;
export const AQUERORRAPTOR = mas(
  bipedo({
    id: "aquerorraptor", nombre: "Aquerorraptor", latin: "Acheroraptor temertyorum", donde: DONDE,
    largo: dato(3.3, real(`${AC}: del tamaño de Deinonychus, unos 3,3–3,4 m; de él solo hay un maxilar y una mandíbula`)),
    cabeza: { craneo: { l: 0.044, w: 0.034, h: 0.038 }, hocico: { l: 0.05, w: 0.018, h: 0.022 }, mandibula: { l: 0.088, w: 0.02, h: 0.012 }, ojo: AC_OJO, ojoEn: [0.92, 0.18, 0.66] },
    cuello: { l: 0.11, w: 0.034, h: 0.042 }, cuelloAlza: 0.9,
    toracica: { l: 0.13, w: 0.075, h: 0.09 }, lumbar: { l: 0.07, w: 0.07, h: 0.085 }, pelvis: { l: 0.08, w: 0.065, h: 0.08 },
    cola: cola(6, 0.5, 0.04, 0.038), brazos: [0.03, 0.055, 0.055, 0.045], grosorBrazo: 0.013, patas: [0.095, 0.105, 0.06], grosorPata: 0.022, dedo: 0.045,
    adornos: [
      pupila(AC_OJO),
      ...fila("diente", "hocico", 5, -0.016, 0.02, 0.0075, -0.012, [0.003, 0.007, 0.003], "dientes"),
      { id: "penacho", padre: "craneo", en: [0, 0.022, 0.004], tam: [0.02, 0.014, 0.03], color: "pluma3" },
      { id: "hoz", padre: "pie-{l}", en: [-0.012, -0.05, 0.022], tam: [0.007, 0.032, 0.012], color: "garras", espejo: true },
      { id: "garra-mano", padre: "mano-{l}", en: [0.003, -0.047, 0.01], tam: [0.01, 0.024, 0.008], color: "garras", espejo: true },
      ...fila("barra", "columna-0", 3, -0.04, 0.04, 0.034, 0.02, [0.01, 0.05, 0.012], "pluma1"),
      ...[1, 2, 3, 4].map((i): Adorno => ({ id: `anillo-${i}`, padre: `cola-${i}`, en: [0, 0, -0.04], tam: [0.046 - i * 0.005, 0.044 - i * 0.005, 0.022], color: "pluma1" })),
    ],
    paleta: escamas(0x8c6a4a, { cabeza: 0x4a78a0, hocico: 0x5a5048, mandibula: 0x8a7a68, parpado: 0x4a78a0, vientre: 0xeadcc0, pies: 0x4e4a4c, pluma1: 0x33281f, pluma2: 0xf4ead6, pluma3: 0xb04a2a, brazos: 0x7a5a3c, dientes: 0xf2ead2, ojo: 0xf4c430 }),
    movimiento: mov([1.5, supuesto("nuestro: trote ligero")], ["anda sobre dos dedos, con la garra en hoz levantada del suelo", real(DR)], ["sujeta a la presa con las garras y la muerde deprisa, con mandíbulas débiles", real(`${DR}; ${AC}`)], { gestos: ANDAN }),
    medidas: [
      med("la garra en hoz del segundo dedo: para sujetar y clavar, no para rajar", real(`${DR}: Bishop 2019`)),
      med("plumas: las de sus parientes; de él no se han hallado", real(DR)),
      med("15 alvéolos en la mandíbula hallada; quizá 16 o 17 dientes", real(AC)),
      ...COMUNES,
    ],
  }),
  [...alas(0.15, 0.07, ["pluma3", "pluma1", "pluma2"]), ...abanico("cola-5", -0.08, 0.13, ["pluma1", "pluma2"])],
);

const OR_OJO = 0.017;
export const ORNITOMIMO = mas(
  bipedo({
    id: "ornitomimo", nombre: "Ornitomimo", latin: "Ornithomimus", donde: DONDE,
    largo: dato(3.8, real(`${OR}: O. edmontonicus, 3,8 m y 170 kg; en Hell Creek hay ornitomímidos, el 5 % de sus dinosaurios (${W("Hell_Creek_Formation")})`)),
    cabeza: { craneo: { l: 0.036, w: 0.028, h: 0.032 }, hocico: { l: 0.036, w: 0.016, h: 0.016 }, mandibula: { l: 0.068, w: 0.017, h: 0.009 }, ojo: OR_OJO, ojoEn: [0.9, 0.1, 0.6] },
    cuello: { l: 0.2, w: 0.024, h: 0.028 }, cuelloAlza: 1.05,
    toracica: { l: 0.15, w: 0.095, h: 0.11 }, lumbar: { l: 0.08, w: 0.085, h: 0.1 }, pelvis: { l: 0.09, w: 0.08, h: 0.09 },
    cola: cola(6, 0.4, 0.045, 0.045), brazos: [0.035, 0.065, 0.06, 0.05], grosorBrazo: 0.014, patas: [0.12, 0.145, 0.11], grosorPata: 0.025, dedo: 0.05,
    adornos: [
      pupila(OR_OJO),
      { id: "collar", padre: "cuello", en: [0, 0, 0.02], tam: [0.034, 0.038, 0.05], color: "pluma2" },
      ...fila("barra", "columna-0", 3, -0.05, 0.04, 0.042, 0.03, [0.014, 0.05, 0.02], "pluma1"),
    ],
    paleta: escamas(0xb89a6a, { cabeza: 0xd8c4a0, hocico: 0x6a5a48, mandibula: 0x6a5a48, parpado: 0xd8c4a0, vientre: 0xf2e8d0, pies: 0xb08a78, pluma1: 0x7a5a38, pluma2: 0xf4ecd8, pluma3: 0x8a6a44, brazos: 0xa88a5c, ojo: 0x6a3a14 }),
    movimiento: mov([1.5, supuesto("nuestro: zancadas de avestruz")], ["corredor: la tibia, un 20 % más larga que el fémur, y los huesos huecos", real(OR)], ["come de todo con su pico sin dientes: hojas, frutos, insectos", real(OR)], { gestos: ANDAN }),
    medidas: [
      med("cubierto de plumas; los adultos, con alas que no servían para volar", real(`${OR}: 2012`)),
      med("las patas, desnudas de medio muslo al pie", real(`${OR}: 2015`)),
      med("pico largo sin dientes, como el de un ave", real(OR)),
      ...COMUNES,
    ],
  }),
  [...alas(0.13, 0.07, ["pluma3", "pluma1", "pluma2"]), ...abanico("cola-5", -0.06, 0.1, ["pluma3", "pluma2"])],
);

// ═════════════════════════════════════ LOS DE CUATRO PATAS ═════════════════════════════════════

const TR_OJO = 0.013;
/** The frill: three panels leaning back from the skull, its rim of small bones, and the brow and nose horns. */
const GOLA: readonly Nuevo[] = [
  { id: "gola", padre: "craneo", rol: "adorno", en: [0, 0.03, 0.005], reposo: [-0.75, 0, 0], centro: [0, 0.085, 0], tam: [0.13, 0.17, 0.02], color: "gola" },
  { id: "gola-dibujo", padre: "gola", rol: "adorno", en: [0, 0.09, 0.011], tam: [0.05, 0.1, 0.004], color: "dibujo" },
  ...par((s, l): Nuevo[] => [
    { id: `gola-lado-${l}`, padre: "gola", rol: "adorno", lado: s, en: [s * 0.088, 0.068, -0.006], reposo: [0, s * 0.35, -s * 0.22], tam: [0.07, 0.14, 0.018], color: "gola" },
    { id: `gola-ojo-${l}`, padre: `gola-lado-${l}`, rol: "adorno", lado: s, en: [0, 0.01, 0.01], tam: [0.034, 0.07, 0.004], color: "dibujo" },
    ...[0, 1, 2].map((i): Nuevo => ({ id: `borde-${i}-${l}`, padre: "gola", rol: "adorno", lado: s, en: [s * (0.014 + 0.027 * i), 0.172 - i * 0.003, 0], tam: [0.018, 0.018, 0.018], color: "cuerno" })),
    ...[0, 1, 2, 3].map((i): Nuevo => ({ id: `borde-l${i}-${l}`, padre: `gola-lado-${l}`, rol: "adorno", lado: s, en: [s * 0.037, 0.058 - i * 0.036, 0], tam: [0.017, 0.02, 0.017], color: "cuerno" })),
  ]),
];
export const TRICERATOPS = mas(
  cuadrupedo({
    id: "triceratops", nombre: "Tricerátops", latin: "Triceratops horridus", donde: DONDE,
    largo: dato(8.5, real(`${TR}: 8–9 m, unos 3 m de alto y de 5 a 13,5 t`)),
    cabeza: { craneo: { l: 0.1, w: 0.1, h: 0.11 }, hocico: { l: 0.07, w: 0.055, h: 0.07 }, mandibula: { l: 0.145, w: 0.06, h: 0.035 }, ojo: TR_OJO, ojoEn: [0.95, 0.12, 0.62] },
    cuello: { l: 0.05, w: 0.13, h: 0.14 }, cuelloAlza: -0.1,
    toracica: { l: 0.21, w: 0.2, h: 0.22 }, lumbar: { l: 0.14, w: 0.21, h: 0.22 }, pelvis: { l: 0.11, w: 0.18, h: 0.19 },
    cola: cola(5, 0.27, 0.09, 0.1), colaReposo: -0.5, colaCurva: 0.07,
    delanteras: [0.1, 0.1, 0.1, 0.045], traseras: [0.15, 0.13, 0.055], grosorPata: 0.062, plantigrado: false,
    piezas: [
      tramo("cuerno-0", "craneo", [0.034, 0.05, 0.066], [0.95, 0, -0.18], 0.06, 0.03, "cuerno"),
      tramo("cuerno-1", "cuerno-0-{l}", [0, 0.058, 0], [0.12, 0, 0.1], 0.05, 0.021, "cuerno"),
      tramo("cuerno-2", "cuerno-1-{l}", [0, 0.048, 0], [-0.25, 0, 0.1], 0.035, 0.011, "punta"),
    ],
    adornos: [
      pupila(TR_OJO),
      { id: "cuerno-nariz", padre: "hocico", en: [0, 0.046, 0.004], tam: [0.02, 0.034, 0.022], color: "cuerno" },
      { id: "pico", padre: "hocico", en: [0, -0.014, 0.034], tam: [0.032, 0.05, 0.026], color: "pico" },
      { id: "pico-bajo", padre: "mandibula", en: [0, 0, 0.142], tam: [0.03, 0.03, 0.02], color: "pico" },
      { id: "yugal", padre: "craneo", en: [0.056, -0.05, 0.045], tam: [0.014, 0.026, 0.02], color: "cuerno", espejo: true },
      ...fila("bulto", "columna-0", 4, -0.08, 0.06, 0.082, 0.05, [0.04, 0.026, 0.03], "rayas"),
      ...fila("bulto-l", "columna-1", 3, -0.115, -0.03, 0.087, 0.05, [0.04, 0.026, 0.03], "rayas"),
      { id: "panza", padre: "columna-0", en: [0, -0.085, 0], tam: [0.17, 0.06, 0.2], color: "vientre" },
      { id: "panza-1", padre: "columna-1", en: [0, -0.085, -0.07], tam: [0.18, 0.06, 0.138], color: "vientre" },
      ...[-1, 0, 1].map((k): Adorno => ({ id: `una-${k + 1}`, padre: "mano-{l}", en: [0.018 * k + 0.0001, -0.048, 0.03], tam: [0.016, 0.014, 0.014], color: "punta", espejo: true })),
    ],
    paleta: escamas(0x8a7458, { vientre: 0xb8a07c, pies: 0x6a573f, rayas: 0x5e4c38, cuerno: 0xd8c49a, punta: 0x54402e, gola: 0xc07a4a, dibujo: 0xe8b070, pico: 0x4a3c30, mandibula: 0x9a8464, ojo: 0x5a2c10 }),
    movimiento: mov([0.6, supuesto("nuestro: el paso de un animal de varias toneladas")], ["anda con las manos algo abiertas, entre recto y separado, como un rinoceronte", real(TR)], ["corta plantas bajas con el pico y las pica con cientos de dientes que se renuevan", real(`${TR}: de 432 a 800`)], { gestos: ANDAN }),
    medidas: [
      med("los cuernos de la frente, de 1 m; el cráneo mayor, de 2,5 m: casi un tercio del cuerpo", real(TR)),
      med("escamas de hasta 10 cm, algunas con un cono en medio", real(`${TR}: el ejemplar Lane`)),
      med("heridas en la gola en cerca del 14 %: un estudio las atribuye a peleas entre ellos, otro lo discute", real(`${TR}: 2009; Big John`)),
      ...COMUNES,
    ],
  }),
  GOLA,
);

const ED_OJO = 0.0095;
export const EDMONTOSAURIO = cuadrupedo({
  id: "edmontosaurio", nombre: "Edmontosaurio", latin: "Edmontosaurus annectens", donde: DONDE,
  largo: dato(11, real(`${ED}: hasta 11–12 m; 5,6 t de media`)),
  cabeza: { craneo: { l: 0.05, w: 0.038, h: 0.046 }, hocico: { l: 0.05, w: 0.032, h: 0.026 }, mandibula: { l: 0.088, w: 0.028, h: 0.015 }, ojo: ED_OJO, ojoEn: [0.92, 0.2, 0.55] },
  cuello: { l: 0.12, w: 0.045, h: 0.065 }, cuelloAlza: 0.5,
  toracica: { l: 0.17, w: 0.11, h: 0.145 }, lumbar: { l: 0.11, w: 0.11, h: 0.15 }, pelvis: { l: 0.09, w: 0.095, h: 0.135 },
  cola: cola(7, 0.42, 0.06, 0.095), colaReposo: -0.14, colaCurva: 0.02,
  delanteras: [0.06, 0.07, 0.072, 0.032], traseras: [0.115, 0.11, 0.055], grosorPata: 0.027, plantigrado: false,
  adornos: [
    pupila(ED_OJO),
    { id: "pico", padre: "hocico", en: [0, -0.004, 0.024], tam: [0.04, 0.022, 0.014], color: "pico" },
    { id: "cresta-carne", padre: "craneo", en: [0, 0.026, 0.012], tam: [0.014, 0.018, 0.03], color: "cresta" },
    { id: "muslo", padre: "femur-v-{l}", en: [0.006, -0.03, -0.004], tam: [0.042, 0.095, 0.07], color: "pelo", espejo: true },
    { id: "cresta-cuello", padre: "cuello", en: [0, 0.036, 0.055], tam: [0.01, 0.02, 0.11], color: "cresta" },
    ...fila("cresta-l0", "columna-0", 4, -0.065, 0.065, 0, 0.078, [0.01, 0.02, 0.036], "cresta"),
    ...fila("cresta-l1", "columna-1", 3, -0.095, -0.015, 0, 0.08, [0.01, 0.02, 0.034], "cresta"),
    ...[0, 1, 2, 3, 4].map((i): Adorno => ({ id: `pua-${i}`, padre: `cola-${i}`, en: [0, 0.052 - i * 0.0065, -0.03], tam: [0.008, 0.016, 0.026], color: "cresta" })),
    ...fila("mancha", "columna-0", 4, -0.065, 0.06, 0.046, 0.036, [0.02, 0.05, 0.018], "rayas"),
    ...fila("mancha-l", "columna-1", 3, -0.095, -0.015, 0.046, 0.036, [0.02, 0.05, 0.018], "rayas"),
    { id: "panza", padre: "columna-0", en: [0, -0.056, 0], tam: [0.094, 0.04, 0.166], color: "vientre" },
    { id: "panza-1", padre: "columna-1", en: [0, -0.058, -0.055], tam: [0.094, 0.04, 0.106], color: "vientre" },
  ],
  paleta: escamas(0xa08050, { vientre: 0xdcc698, pies: 0x6e5636, rayas: 0x6a4e30, cresta: 0xb86038, pico: 0x4e4032, mandibula: 0xc0a474, ojo: 0x6a3410 }),
  movimiento: mov([0.7, supuesto("nuestro")], ["come y anda a cuatro patas; para correr, se levanta sobre dos", real(ED)], ["corta con el pico ancho, del suelo hasta 4 m de alto, y muele", real(ED)], { gestos: ANDAN }),
  medidas: [
    med("una cresta de carne en el cuello y el lomo, puntas en la cadera y la cola, y pezuñas: lo guardan dos «momias» de Wyoming", real(`${ED}: Sereno et al. 2025`)),
    med("cráneo de más de 1,1 m, largo y bajo, con pico de pato terminado en gancho", real(ED)),
    med("uno de los dinosaurios más comunes de su tiempo; los hadrosaurios son el 20 % de los de Hell Creek", real(`${ED}; ${W("Hell_Creek_Formation")}`)),
    ...COMUNES,
  ],
});

const AN_OJO = 0.01;
export const ANQUILOSAURIO = cuadrupedo({
  id: "anquilosaurio", nombre: "Anquilosaurio", latin: "Ankylosaurus magniventris", donde: DONDE,
  largo: dato(7, real(`${AN}: 6–8 m, 1,4–1,7 m de alto en la cadera y 4,8–8 t`)),
  cabeza: { craneo: { l: 0.06, w: 0.098, h: 0.052 }, hocico: { l: 0.034, w: 0.066, h: 0.038 }, mandibula: { l: 0.082, w: 0.06, h: 0.018 }, ojo: AN_OJO, ojoEn: [0.95, 0.1, 0.66] },
  cuello: { l: 0.05, w: 0.11, h: 0.07 }, cuelloAlza: 0,
  toracica: { l: 0.2, w: 0.21, h: 0.125 }, lumbar: { l: 0.14, w: 0.23, h: 0.13 }, pelvis: { l: 0.11, w: 0.2, h: 0.115 },
  cola: cola(6, 0.34, 0.1, 0.06), colaReposo: -0.22, colaCurva: 0.05,
  delanteras: [0.05, 0.06, 0.055, 0.03], traseras: [0.08, 0.07, 0.035], grosorPata: 0.042, plantigrado: false,
  adornos: [
    pupila(AN_OJO),
    { id: "cuerno-alto", padre: "craneo", en: [0.05, 0.022, 0.004], tam: [0.026, 0.02, 0.022], color: "placas", espejo: true },
    { id: "cuerno-bajo", padre: "craneo", en: [0.052, -0.022, 0.01], tam: [0.024, 0.018, 0.022], color: "placas", espejo: true },
    { id: "casco", padre: "craneo", en: [0, 0.028, 0.032], tam: [0.08, 0.01, 0.05], color: "placas" },
    ...[0.028, 0.06].map((x, i): Adorno => ({ id: `collar-${i}`, padre: "cuello", en: [x - i * 0.014, 0.038 - i * 0.008, 0.022], tam: [0.028, 0.016, 0.034], color: "placas", espejo: true })),
    ...[0.026, 0.066].flatMap((x, k) => [
      ...fila(`placa-${k}`, "columna-0", 5, -0.08, 0.08, x, 0.064, [0.026, 0.018, 0.024], "placas"),
      ...fila(`placa-l${k}`, "columna-1", 4, -0.125, -0.02, x, 0.067, [0.026, 0.018, 0.024], "placas"),
      ...fila(`placa-p${k}`, "pelvis", 3, -0.09, -0.02, x, 0.06, [0.026, 0.018, 0.024], "placas"),
    ]),
    ...fila("pua", "columna-0", 4, -0.08, 0.07, 0.112, 0.018, [0.04, 0.02, 0.03], "puas"),
    ...fila("pua-l", "columna-1", 3, -0.12, -0.03, 0.122, 0.018, [0.04, 0.02, 0.03], "puas"),
    ...fila("pua-p", "pelvis", 2, -0.08, -0.03, 0.105, 0.015, [0.034, 0.018, 0.026], "puas"),
    ...[0, 1, 2].map((i): Adorno => ({ id: `pua-c${i}`, padre: `cola-${i}`, en: [0.05 - i * 0.009, 0.006, -0.026], tam: [0.026, 0.014, 0.024], color: "puas", espejo: true })),
    { id: "maza", padre: "cola-5", en: [0, 0, -0.075], tam: [0.05, 0.03, 0.07], color: "maza" },
    { id: "maza-lado", padre: "cola-5", en: [0.026, 0, -0.07], tam: [0.032, 0.026, 0.052], color: "maza", espejo: true },
  ],
  paleta: escamas(0x7a5e42, { pies: 0x54402c, placas: 0xb89a6c, puas: 0xe0cc9c, maza: 0xa4865c, mandibula: 0x8a6e50, ojo: 0x6a3410 }),
  movimiento: mov([0.7, supuesto("nuestro")], ["anda despacio, ancho y pegado al suelo", supuesto("nuestro, de sus patas cortas")], ["come sin escoger helechos y arbustos bajos", real(AN)], { gestos: ANDAN }),
  medidas: [
    med("placas de hueso de 1 a 35 cm por todo el lomo, huecas por debajo, y dos medios aros en el cuello", real(AN)),
    med("la maza de la cola, de 60 × 49 × 19 cm: podía romper un hueso", real(AN)),
    med("cráneo de 64 cm de largo y 74 de ancho: más ancho que largo", real(AN)),
    med("buen olfato", real(AN)),
    ...COMUNES,
  ],
});

const CH_OJO = 0.014;
export const CAMPSOSAURIO = cuadrupedo({
  id: "campsosaurio", nombre: "Campsosaurio", latin: "Champsosaurus", donde: DONDE,
  largo: dato(1.5, real(`${CH}: la mayoría, 1,5 m; el mayor, 3–3,5 m`)),
  cabeza: { craneo: { l: 0.075, w: 0.075, h: 0.034 }, hocico: { l: 0.11, w: 0.02, h: 0.016 }, mandibula: { l: 0.175, w: 0.02, h: 0.01 }, ojo: CH_OJO, ojoEn: [0.6, 0.6, 0.72] },
  cuello: { l: 0.06, w: 0.07, h: 0.045 }, cuelloAlza: 0,
  toracica: { l: 0.18, w: 0.125, h: 0.06 }, lumbar: { l: 0.13, w: 0.12, h: 0.058 }, pelvis: { l: 0.06, w: 0.09, h: 0.05 },
  cola: cola(7, 0.4, 0.05, 0.05), colaReposo: -0.12, colaCurva: 0.015,
  delanteras: [0.016, 0.04, 0.036, 0.028], traseras: [0.045, 0.042, 0.035], grosorPata: 0.02, plantigrado: true,
  adornos: [
    pupila(CH_OJO),
    { id: "punta", padre: "hocico", en: [0, 0.001, 0.055], tam: [0.026, 0.018, 0.02], color: "rayas" },
    { id: "dientes", padre: "hocico", en: [0, -0.01, -0.002], tam: [0.021, 0.005, 0.1], color: "dientes" },
    ...fila("raya", "columna-0", 4, -0.07, 0.07, 0, 0.028, [0.1, 0.008, 0.018], "rayas"),
    ...fila("raya-l", "columna-1", 3, -0.11, -0.02, 0, 0.027, [0.096, 0.008, 0.018], "rayas"),
    ...[0, 1, 2, 3, 4].map((i): Adorno => ({ id: `quilla-${i}`, padre: `cola-${i}`, en: [0, 0.026 - i * 0.003, -0.028], tam: [0.008, 0.02, 0.05], color: "rayas" })),
    { id: "panza", padre: "columna-0", en: [0, -0.022, 0], tam: [0.11, 0.024, 0.17], color: "vientre" },
    { id: "panza-1", padre: "columna-1", en: [0, -0.022, -0.065], tam: [0.106, 0.024, 0.125], color: "vientre" },
  ],
  paleta: escamas(0x5e7050, { vientre: 0xd8d4b0, pies: 0x46543c, rayas: 0x34422e, dientes: 0xf2ead2, mandibula: 0xb8b894, ojo: 0xd8a020 }),
  movimiento: mov([0.9, supuesto("nuestro")], ["nada con el cuerpo plano y la cola", real(CH)], ["barre de lado con el hocico y atrapa peces del banco, como un gavial", real(CH)], { gestos: ["andar", "nadar", "comer", "alerta", "calma"] }),
  medidas: [
    med("el hocico, la mitad del cráneo y cuatro veces más largo que ancho", real(CH)),
    med("no es un cocodrilo: un coristodero, de una rama ya extinta que pasó viva la extinción de los dinosaurios", real(`${CH}: del Campaniense al final del Paleoceno`)),
    med("escamas de menos de 1 mm, sin placas de hueso", real(CH)),
    med("los oídos, bajo el cráneo: oía mal en el aire", real(CH)),
    ...COMUNES,
  ],
});

export const FAUNA_CRETACICA_MORF: readonly Morfologia[] = [TRICERATOPS, EDMONTOSAURIO, ANQUILOSAURIO, PAQUICEFALOSAURIO, TIRANOSAURIO, ANZU, AQUERORRAPTOR, ORNITOMIMO, TESCELOSAURIO, CAMPSOSAURIO];
