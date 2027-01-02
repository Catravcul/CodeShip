import { cuadrupedo, pinguino, pinnipedo, tramo, type Pieza } from "./vertebrado";
import type { Adorno } from "./insecto";
import { dato, real, supuesto, type Fuente, type Medida, type Morfologia, type Movimiento } from "./tipos";

/**
 * LOS OCHO QUE FALTABAN DEL SANTUARIO 1 (T19a, Berón 2026-12-07 14:09: «quedan animales por pasar a la galería y
 * reconstruir a detalle»): la morsa, el lobo y el zorro árticos, la liebre ártica, el reno, el buey almizclero y los
 * pingüinos de Adelia y emperador, por huesos y con su cara (docs/design/morfologia.md). Su largo es el de su modelo del
 * catálogo (`sanctuary-one/data/models/base.ts`); en los pingüinos, erguidos, es su alto.
 *
 * Planes nuevos de `vertebrado.ts`: el ungulado sobre pezuñas (`pezunas`), la saltadora (`saltadora`), la morsa que gira
 * las aletas traseras (`giraTraseras`), el pingüino erguido con alas-aleta (`pinguino`), y las piezas con giro (cuernos,
 * cornamenta, colmillos). Gestos propios (`estilo`): salto, bamboleo, a cuatro aletas; erguirse, cornear, colmillos.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const ADW = (p: string): string => `ADW (Animal Diversity Web), https://animaldiversity.org/accounts/${p}/`;
const CS = "Cold Sanctuary, Assets/Scripts/Avatar/CubeCreature.cs (plan de cubos con huesos)";
const med = (que: string, fuente: Fuente): Medida => ({ que, fuente });
const PROP = supuesto("nuestro, de fotos y esqueletos de museo: largos relativos de cráneo, columna y extremidades");
const BLOQUES = supuesto(`${CS}: la columna en bloques (cervical, torácica, lumbar, caudal), cada uno de varias vértebras`);
const CARA = supuesto("Cold Sanctuary, CubeFace.cs: ojos con brillo, párpados y mandíbula que expresan");
const DIGITIGRADO = real(`${W("Digitigrade")}: perros, lobos y zorros andan sobre los dedos, con el talón en alto`);
const UNGULADO = real(`${W("Ungulate")}; ${W("Unguligrade")}: andan sobre la punta de los dedos, cubierta por la pezuña`);
const ALLEN = real(`${W("Allen's_rule")}: en el frío, orejas, hocico y patas más cortos`);
const mov = (gestos: Movimiento["gestos"], paso: [number, Fuente], marcha: [string, Fuente], come: [string, Fuente], estilo?: Movimiento["estilo"]): Movimiento => ({
  gestos,
  pasoHz: dato(paso[0], paso[1]),
  marcha: dato(marcha[0], marcha[1]),
  come: dato(come[0], come[1]),
  ...(estilo ? { estilo } : {}),
});
const TIERRA = ["andar", "comer", "alerta", "calma"] as const;
const AGUA_Y_TIERRA = ["andar", "nadar", "comer", "alerta", "calma"] as const;
const COMUN = { boca: 0x3a2a2a, lengua: 0xb86070, brillo: 0xffffff };
/** Uñas o garras: cuatro en cada mano y pie (`{l}`: el lado). */
const garras = (hueso: "mano" | "pie", l: number, ancho: number, g: number, color = "garras"): Adorno[] =>
  [0, 1, 2, 3].map((i) => ({ id: `garra-${hueso}-${i}`, padre: `${hueso}-{l}`, en: [(i - 1.5) * ancho, -l, g * 0.5] as const, tam: [g * 0.22, g * 0.22, g * 0.7] as const, color, espejo: true }));

// ── Morsa ─────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Colmillos (los caninos de arriba) hacia abajo y algo atrás; L = 3 m: 0,14 L ≈ 42 cm. */
const COLMILLO = 0.14;
const morsa = pinnipedo({
  id: "morsa", nombre: "Morsa", latin: "Odobenus rosmarus", donde: "orilla, hielo y mar",
  largo: dato(3, real(`${W("Walrus")}: «Length typically ranges from 2.2 to 3.5 m»; la mayoría pesa 800–1 700 kg`)),
  cabeza: { craneo: { l: 0.08, w: 0.13, h: 0.1 }, hocico: { l: 0.045, w: 0.14, h: 0.1 }, mandibula: { l: 0.09, w: 0.09, h: 0.03 }, ojo: 0.013, ojoEn: [0.94, 0.3, 0.5] },
  cuello: { l: 0.09, w: 0.2, h: 0.19 }, toracica: { l: 0.32, w: 0.32, h: 0.27 }, lumbar: { l: 0.27, w: 0.29, h: 0.23 }, pelvis: { l: 0.08, w: 0.17, h: 0.14 }, cola: 0.02,
  delanteras: [0.06, 0.07, 0.06, 0.11], traseras: [0.04, 0.07, 0.13], grosorAleta: 0.035, giraTraseras: true,
  piezas: [
    // Los colmillos salen de la mandíbula de arriba (el cráneo), bajo la bigotera.
    { id: "colmillo", padre: "craneo", rol: "colmillo", en: [0.028, -0.06, 0.1], reposo: [0.18, 0, -0.04], centro: [0, -COLMILLO / 2, 0], tam: [0.017, COLMILLO, 0.021], color: "colmillos", espejo: true },
  ],
  adornos: [
    // La bigotera: 13–15 filas de 400–700 vibrisas; aquí tres filas de cinco a cada lado, sobre el almohadillado.
    ...[0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4].map((c) => ({ id: `vibrisa-${r}-${c}`, padre: "hocico", en: [0.012 + c * 0.012, -0.012 - r * 0.014, 0.05] as const, tam: [0.004, 0.004, 0.022] as const, color: "bigotes", espejo: true }))),
    { id: "almohadilla", padre: "hocico", en: [0, -0.018, 0.036], tam: [0.13, 0.05, 0.02], color: "hocico" },
    // Los pliegues gruesos de la piel del cuello y los hombros.
    ...[0, 1].map((i) => ({ id: `pliegue-${i}`, padre: "cuello", en: [0, 0, 0.025 + i * 0.035] as const, tam: [0.21, 0.2, 0.012] as const, color: "pliegues" })),
    { id: "pliegue-hombro", padre: "columna-0", en: [0, 0.02, 0.12], tam: [0.33, 0.28, 0.014], color: "pliegues" },
  ],
  paleta: { lomo: 0x9a6f55, vientre: 0xb4876a, cabeza: 0x9a6f55, mandibula: 0x8a6048, hocico: 0xa87a5e, nariz: 0x3a2820, aleta: 0x6a4a38, ojo: 0x1a0a05, parpado: 0x8a6048, colmillos: 0xf0e8d4, bigotes: 0xe8dcc0, pliegues: 0x86604a, ...COMUN },
  movimiento: mov(
    AGUA_Y_TIERRA, [0.6, supuesto("nuestro: un paso cada dos segundos, pesada")],
    ["en tierra gira las aletas traseras hacia delante y anda a cuatro patas, como los otáridos; en el agua nada con las traseras", real(`${W("Walrus")}: «it can turn its rear flippers forward and move on all fours»`)],
    ["hoza el fondo con la bigotera y sorbe la carne de las almejas: la lengua hace de pistón (−87,9 kPa en el aire, −118,8 kPa bajo el agua)", real(W("Walrus"))],
    { andar: "cuatro-aletas", alerta: "colmillos" },
  ),
  medidas: [
    med("colmillos de hasta 1 m (5,4 kg); aquí 0,14 L ≈ 42 cm, de un adulto mediano", real(`${W("Walrus")}: «can reach a length of 1 m»`)),
    med("bigotera: 400–700 vibrisas en 13–15 filas, de hasta 30 cm", real(W("Walrus"))),
    med("sin orejas externas, como las focas", real(`${W("Walrus")}: «it lacks external ears»`)),
    med("pardo canela, más pálida con la edad; casi blanca al nadar en agua fría", real(W("Walrus"))),
    med("aletas traseras que giran bajo el cuerpo: fémur corto, tibia y peroné, el pie en abanico", real(`${W("Walrus")}; ${W("Pinniped")}`)),
    med("piel gruesa con pliegues en el cuello y los hombros; columna en bloques", BLOQUES),
    med("cara: ojos pequeños, párpados y mandíbula", CARA),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Lobo ártico ───────────────────────────────────────────────────────────────────────────────────────────────────

const lobo = cuadrupedo({
  id: "lobo-artico", nombre: "Lobo ártico", latin: "Canis lupus arctos", donde: "tundra y hielo",
  largo: dato(1.4, real(`${W("Wolf")}: cabeza y cuerpo de 105–160 cm; ${W("Arctic_wolf")}: algo menor que el lobo del noroeste`)),
  cabeza: { craneo: { l: 0.11, w: 0.1, h: 0.095 }, hocico: { l: 0.09, w: 0.055, h: 0.05 }, mandibula: { l: 0.17, w: 0.05, h: 0.025 }, ojo: 0.018, ojoEn: [0.78, 0.28, 0.78], orejas: { tam: [0.035, 0.045, 0.012] } },
  cuello: { l: 0.14, w: 0.1, h: 0.12 }, cuelloAlza: 0.45,
  toracica: { l: 0.28, w: 0.15, h: 0.22 }, lumbar: { l: 0.22, w: 0.13, h: 0.17 }, pelvis: { l: 0.1, w: 0.13, h: 0.16 },
  cola: [{ l: 0.11, w: 0.06, h: 0.06 }, { l: 0.1, w: 0.07, h: 0.07 }, { l: 0.08, w: 0.05, h: 0.05 }],
  delanteras: [0.13, 0.14, 0.15, 0.1], traseras: [0.17, 0.19, 0.16], grosorPata: 0.035, plantigrado: false, colaReposo: -0.85,
  adornos: [
    // Las orejas, de punta: un bloque menor encima.
    { id: "oreja-punta", padre: "oreja-{l}", en: [0, 0.048, 0], tam: [0.018, 0.016, 0.01], color: "cabeza", espejo: true },
    { id: "oreja-dentro", padre: "oreja-{l}", en: [0, 0.022, 0.006], tam: [0.022, 0.03, 0.002], color: "dentro", espejo: true },
    // La gorguera de pelo en el cuello y las mejillas; el labio negro.
    { id: "gorguera", padre: "cuello", en: [0, -0.01, 0.1], tam: [0.13, 0.14, 0.07], color: "pelo" },
    { id: "labio", padre: "mandibula", en: [0, 0.012, 0.09], tam: [0.052, 0.006, 0.15], color: "nariz" },
    { id: "colmillo-arriba", padre: "hocico", en: [0.018, -0.03, 0.07], tam: [0.006, 0.016, 0.006], color: "dientes", espejo: true },
    ...garras("mano", 0.1, 0.012, 0.035), ...garras("pie", 0.16, 0.012, 0.035),
  ],
  paleta: { pelo: 0xece9e0, cabeza: 0xf0ede4, pies: 0xe2ddd0, hocico: 0xe8e4da, nariz: 0x1a1a1a, mandibula: 0xe8e4da, ojo: 0x8a6418, parpado: 0x3a3430, garras: 0x3a3430, dientes: 0xf4f0e6, dentro: 0xd8c8c0, ...COMUN },
  movimiento: mov(
    TIERRA, [1.6, supuesto("nuestro: trotando sin prisa")],
    ["paso lateral, digitígrado (los dedos en el suelo, el talón en alto); trota horas sin parar", DIGITIGRADO],
    ["caza en manada bueyes almizcleros y liebres árticas; desgarra con los carniceros", real(W("Arctic_wolf"))],
  ),
  medidas: [
    med("cabeza y cuerpo de 105–160 cm, alto a la cruz de 80–85 cm, cola de 29–50 cm (0,29 L en tres tramos)", real(W("Wolf"))),
    med("más pequeño y más blanco que el lobo del noroeste; cráneo más estrecho", real(`${W("Arctic_wolf")}: «smaller size, whiter colouration, narrower braincase»`)),
    med("orejas cortas y de punta, hocico algo corto (regla de Allen)", ALLEN),
    med("digitígrado: escápula, húmero, radio y cúbito, mano sobre los dedos; fémur, tibia y peroné, pie", DIGITIGRADO),
    med("columna en bloques; cara de cubos con ojos ámbar y párpados de borde negro", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Malamute de Alaska (T38: el cachorro del piso de cría, D22) ─────────────────────────────────────────────────────

const AKC = "AKC, Alaskan Malamute breed standard, https://www.akc.org/dog-breeds/alaskan-malamute/";
const malamute = cuadrupedo({
  id: "malamute", nombre: "Malamute de Alaska", latin: "Canis lupus familiaris", donde: "el piso de cría (su cachorro)",
  largo: dato(1.05, supuesto(`nuestro, de ${AKC}: alzada de 58–64 cm y el cuerpo algo más largo que alto`)),
  cabeza: { craneo: { l: 0.12, w: 0.115, h: 0.1 }, hocico: { l: 0.085, w: 0.065, h: 0.055 }, mandibula: { l: 0.16, w: 0.06, h: 0.028 }, ojo: 0.018, ojoEn: [0.78, 0.3, 0.78], orejas: { tam: [0.038, 0.045, 0.012] } },
  cuello: { l: 0.13, w: 0.12, h: 0.13 }, cuelloAlza: 0.5,
  toracica: { l: 0.28, w: 0.18, h: 0.24 }, lumbar: { l: 0.2, w: 0.15, h: 0.18 }, pelvis: { l: 0.1, w: 0.15, h: 0.17 },
  cola: [{ l: 0.1, w: 0.07, h: 0.07 }, { l: 0.1, w: 0.08, h: 0.08 }, { l: 0.08, w: 0.07, h: 0.07 }],
  delanteras: [0.13, 0.14, 0.14, 0.1], traseras: [0.16, 0.18, 0.15], grosorPata: 0.045, plantigrado: false, colaReposo: 0.5,
  adornos: [
    { id: "oreja-dentro", padre: "oreja-{l}", en: [0, 0.022, 0.006], tam: [0.024, 0.03, 0.002], color: "dentro", espejo: true },
    // El antifaz y el capuchón oscuros sobre la cara blanca (real: el «cap» y la máscara del estándar).
    { id: "capucha", padre: "craneo", en: [0, 0.05, 0.04], tam: [0.118, 0.02, 0.1], color: "pelo" },
    { id: "gorguera", padre: "cuello", en: [0, -0.01, 0.1], tam: [0.14, 0.15, 0.08], color: "pecho" },
    { id: "labio", padre: "mandibula", en: [0, 0.012, 0.09], tam: [0.062, 0.006, 0.14], color: "nariz" },
    ...garras("mano", 0.1, 0.014, 0.035), ...garras("pie", 0.15, 0.014, 0.035),
  ],
  paleta: { pelo: 0x6e6a66, cabeza: 0xeeece6, pecho: 0xf0eee8, pies: 0xeae6de, hocico: 0xf2f0ea, nariz: 0x1a1a1a, mandibula: 0xf0ede6, ojo: 0x4a3220, parpado: 0x2a2420, garras: 0x3a3430, dientes: 0xf4f0e6, dentro: 0xd8c0b8, ...COMUN },
  movimiento: mov(
    TIERRA, [1.4, supuesto("nuestro: trotando")],
    ["trote incansable de perro de trineo, digitígrado; la cola en penacho sobre el lomo", real(AKC)],
    ["come carne y pienso; como el lobo, traga deprisa y mastica poco", supuesto("nuestro, como el lobo (Serpell 2017, The Domestic Dog)")],
  ),
  medidas: [
    med("alzada de 64 cm el macho y 58 cm la hembra; 39 y 34 kg", real(AKC)),
    med("orejas triangulares y erguidas; cola de pelo largo llevada sobre el lomo «como un penacho que ondea»", real(AKC)),
    med("capa gris (de clara a casi negra) con la cara, el pecho, las patas y el vientre blancos, y el capuchón o la máscara oscuros", real(AKC)),
    med("digitígrado: escápula, húmero, radio y cúbito, mano sobre los dedos; fémur, tibia y peroné, pie", DIGITIGRADO),
    med("columna en bloques; cara de cubos con ojos castaños y párpados de borde negro", BLOQUES),
    med("proporciones del cuerpo, del lobo con el pecho más ancho", PROP),
  ],
});

// ── Zorro ártico ──────────────────────────────────────────────────────────────────────────────────────────────────

const zorro = cuadrupedo({
  id: "zorro-artico", nombre: "Zorro ártico", latin: "Vulpes lagopus", donde: "tundra y hielo",
  largo: dato(0.6, real(`${W("Arctic_fox")}: «The average head-to-rear length of males is 55 cm, ranging from 46–68 cm»`)),
  cabeza: { craneo: { l: 0.12, w: 0.13, h: 0.11 }, hocico: { l: 0.06, w: 0.055, h: 0.05 }, mandibula: { l: 0.15, w: 0.05, h: 0.022 }, ojo: 0.026, ojoEn: [0.8, 0.25, 0.75], orejas: { tam: [0.05, 0.05, 0.016] } },
  cuello: { l: 0.1, w: 0.12, h: 0.13 }, cuelloAlza: 0.5,
  toracica: { l: 0.27, w: 0.19, h: 0.2 }, lumbar: { l: 0.22, w: 0.17, h: 0.18 }, pelvis: { l: 0.1, w: 0.16, h: 0.17 },
  cola: [{ l: 0.12, w: 0.09, h: 0.09 }, { l: 0.13, w: 0.11, h: 0.11 }, { l: 0.11, w: 0.08, h: 0.08 }],
  delanteras: [0.09, 0.1, 0.11, 0.065], traseras: [0.12, 0.13, 0.12], grosorPata: 0.03, plantigrado: false, colaReposo: -0.55,
  adornos: [
    { id: "oreja-dentro", padre: "oreja-{l}", en: [0, 0.025, 0.008], tam: [0.032, 0.032, 0.002], color: "dentro", espejo: true },
    { id: "mejilla", padre: "craneo", en: [0.06, -0.03, 0.06], tam: [0.03, 0.06, 0.07], color: "pelo", espejo: true },
    { id: "labio", padre: "mandibula", en: [0, 0.011, 0.08], tam: [0.05, 0.005, 0.13], color: "nariz" },
    { id: "cola-punta", padre: "cola-2", en: [0, 0, -0.1], tam: [0.06, 0.06, 0.03], color: "pelo" },
    ...garras("mano", 0.065, 0.01, 0.03), ...garras("pie", 0.12, 0.01, 0.03),
  ],
  paleta: { pelo: 0xf5f5f2, cabeza: 0xf5f5f2, pies: 0xeeeeea, hocico: 0xf0f0ec, nariz: 0x1a1a1a, mandibula: 0xf0f0ec, ojo: 0x6a4a1a, parpado: 0x2a2420, garras: 0x5a5048, dentro: 0xe0d0cc, ...COMUN },
  movimiento: mov(
    TIERRA, [2.2, supuesto("nuestro")],
    ["paso lateral, digitígrado", DIGITIGRADO],
    ["oye a los lemmings bajo la nieve, salta y atraviesa la nieve de un golpe; come también huevos, carroña y restos de los osos", real(`${W("Arctic_fox")}: «it pounces and punches through the snow to catch its prey»`)],
  ),
  medidas: [
    med("alto a la cruz de 25–30 cm; 3,5 kg de media", real(W("Arctic_fox"))),
    med("cuerpo redondeado y compacto, hocico y patas cortos, orejas cortas y gruesas: pierde poco calor", real(`${W("Arctic_fox")}: «compact body shape, short muzzle and legs, and short, thick ears»`)),
    med("cola de un tercio del cuerpo (0,36 L en tres tramos), gruesa de pelo", real(W("Arctic_fox"))),
    med("blanco en invierno (el 90 % de la población)", real(W("Arctic_fox"))),
    med("digitígrado; columna en bloques", DIGITIGRADO),
    med("cara de cubos: ojos, párpados, orejas, hocico y mandíbula", CARA),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Liebre ártica ─────────────────────────────────────────────────────────────────────────────────────────────────

const liebre = cuadrupedo({
  id: "liebre-artica", nombre: "Liebre ártica", latin: "Lepus arcticus", donde: "tundra",
  largo: dato(0.6, real(`${W("Arctic_hare")}: 43–70 cm; ${ADW("Lepus_arcticus")}: 480–600 mm`)),
  cabeza: { craneo: { l: 0.13, w: 0.11, h: 0.11 }, hocico: { l: 0.05, w: 0.07, h: 0.06 }, mandibula: { l: 0.1, w: 0.05, h: 0.025 }, ojo: 0.034, ojoEn: [0.96, 0.3, 0.55], orejas: { tam: [0.036, 0.13, 0.014] } },
  cuello: { l: 0.07, w: 0.09, h: 0.1 }, cuelloAlza: 0.6,
  toracica: { l: 0.24, w: 0.17, h: 0.2 }, lumbar: { l: 0.24, w: 0.17, h: 0.2 }, pelvis: { l: 0.1, w: 0.18, h: 0.2 },
  cola: [{ l: 0.08, w: 0.07, h: 0.07 }],
  delanteras: [0.07, 0.08, 0.1, 0.05], traseras: [0.14, 0.17, 0.22], grosorPata: 0.03, plantigrado: false, saltadora: true,
  adornos: [
    // Las puntas negras de las orejas.
    { id: "oreja-punta", padre: "oreja-{l}", en: [0, 0.122, 0], tam: [0.038, 0.022, 0.016], color: "punta", espejo: true },
    { id: "oreja-dentro", padre: "oreja-{l}", en: [0, 0.065, 0.007], tam: [0.022, 0.09, 0.002], color: "dentro", espejo: true },
    { id: "incisivos", padre: "hocico", en: [0, -0.032, 0.046], tam: [0.016, 0.014, 0.006], color: "dientes" },
    { id: "labio", padre: "hocico", en: [0, -0.012, 0.05], tam: [0.004, 0.024, 0.004], color: "nariz" },
    { id: "bigote", padre: "hocico", en: [0.04, -0.006, 0.035], tam: [0.04, 0.002, 0.002], color: "bigotes", espejo: true },
    ...garras("mano", 0.05, 0.01, 0.03), ...garras("pie", 0.22, 0.012, 0.035),
  ],
  paleta: { pelo: 0xf7f7f4, cabeza: 0xf7f7f4, pies: 0xf0efe8, hocico: 0xf2f0ea, nariz: 0xb89090, mandibula: 0xf2f0ea, ojo: 0x2a1a10, parpado: 0xe8e4dc, punta: 0x1a1a1a, dentro: 0xe8d0d0, dientes: 0xfaf6ea, bigotes: 0x2a2a2a, garras: 0x4a4038, ...COMUN },
  movimiento: mov(
    TIERRA, [2.5, supuesto("nuestro: saltos por segundo")],
    ["salta: las traseras juntas empujan y las delanteras juntas recogen; asustada se yergue sobre las traseras y puede huir saltando así; corre hasta 64 km/h", real(`${ADW("Lepus_arcticus")}: «they stand up on their hind legs… They have the ability to hop away in this stance»`)],
    ["roe sauce ártico, brotes, musgos y líquenes con los incisivos", real(W("Arctic_hare"))],
    { andar: "salto", alerta: "erguirse" },
  ),
  medidas: [
    med("cola de 4,5–10 cm (0,08 L)", real(`${W("Arctic_hare")}: «a tail length of 4.5 to 10 cm»`)),
    med("orejas de punta negra, más cortas que las de otras liebres (0,13 L ≈ 8 cm)", real(`${W("Arctic_hare")}; ${ADW("Lepus_arcticus")}`)),
    med("patas traseras largas, pies grandes y almohadillados con uñas fuertes (pie trasero 0,22 L ≈ 13 cm, de fotos)", real(`${ADW("Lepus_arcticus")}: «large, heavily padded feet with strong front and hind claws»`)),
    med("en reposo, sentada sobre los pies traseros enteros; las delanteras, digitígradas", supuesto("nuestro, de fotos")),
    med("blanca todo el año en el norte de Canadá; parda o gris en verano más al sur", real(W("Arctic_hare"))),
    med("columna en bloques; cara con ojos grandes a los lados, párpados, incisivos y bigotes", CARA),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Reno ──────────────────────────────────────────────────────────────────────────────────────────────────────────

/** La cornamenta: la vara sube hacia atrás y se curva adelante; luchadera (la pala sobre la cara), candil medio, palma. */
const ASTA = "asta";
const cornamenta: Pieza[] = [
  tramo(ASTA, "craneo", [0.03, 0.045, 0.04], [-0.55, 0, -0.35], 0.14, 0.017, ASTA),
  tramo("asta-1", "asta-{l}", [0, 0.14, 0], [0.5, 0, 0.12], 0.13, 0.015, ASTA),
  tramo("asta-2", "asta-1-{l}", [0, 0.13, 0], [0.55, 0, 0.12], 0.1, 0.013, ASTA),
  { ...tramo("palma", "asta-2-{l}", [0, 0.1, 0], [0.2, 0, 0], 0.05, 0.045, ASTA, "cuerno", 0.01), centro: [0, 0.025, 0] },
  ...[0, 1].map((i) => tramo(`puntas-${i}`, "palma-{l}", [(i - 0.5) * 0.03, 0.045, 0], [0, 0, (0.5 - i) * 0.6], 0.03, 0.008, ASTA)),
  // La luchadera: hacia delante, aplanada, sobre la frente.
  { ...tramo("luchadera", "asta-{l}", [0, 0.025, 0], [1.75, 0, 0.3], 0.085, 0.03, ASTA, "cuerno", 0.008) },
  tramo("candil-medio", "asta-{l}", [0, 0.11, 0], [1.25, 0, 0.1], 0.07, 0.01, ASTA),
  tramo("candil-atras", "asta-1-{l}", [0, 0.09, 0], [-0.9, 0, 0], 0.045, 0.009, ASTA),
];
const reno = cuadrupedo({
  id: "reno", nombre: "Reno", latin: "Rangifer tarandus", donde: "tundra",
  largo: dato(1.9, real(`${W("Reindeer")}: los machos, 180–214 cm de largo y 159–182 kg`)),
  cabeza: { craneo: { l: 0.1, w: 0.09, h: 0.09 }, hocico: { l: 0.08, w: 0.07, h: 0.07 }, mandibula: { l: 0.17, w: 0.06, h: 0.03 }, ojo: 0.016, ojoEn: [0.92, 0.22, 0.6], orejas: { tam: [0.026, 0.055, 0.012] } },
  cuello: { l: 0.18, w: 0.09, h: 0.12 }, cuelloAlza: 0.6,
  toracica: { l: 0.3, w: 0.16, h: 0.22 }, lumbar: { l: 0.22, w: 0.14, h: 0.19 }, pelvis: { l: 0.1, w: 0.14, h: 0.18 },
  cola: [{ l: 0.08, w: 0.05, h: 0.03 }],
  delanteras: [0.12, 0.13, 0.15, 0.13], traseras: [0.15, 0.18, 0.17], grosorPata: 0.03, plantigrado: false,
  pezunas: { alto: 0.025, ancho: 0.05 },
  piezas: cornamenta,
  adornos: [
    // La melena blanca del cuello, la grupa y el vientre claros, el morro ancho y oscuro.
    { id: "melena", padre: "cuello", en: [0, -0.07, 0.08], tam: [0.08, 0.06, 0.15], color: "melena" },
    { id: "pecho", padre: "columna-0", en: [0, -0.02, 0.13], tam: [0.12, 0.14, 0.05], color: "melena" },
    { id: "grupa", padre: "pelvis", en: [0, 0.01, -0.095], tam: [0.12, 0.13, 0.02], color: "melena" },
    { id: "vientre", padre: "columna-0", en: [0, -0.105, -0.02], tam: [0.14, 0.02, 0.26], color: "melena" },
    { id: "rodilla", padre: "radio-cubito-{l}", en: [0, -0.15, 0.012], tam: [0.034, 0.03, 0.01], color: "melena", espejo: true },
  ],
  paleta: { pelo: 0x8a7560, cabeza: 0x7a6650, pies: 0x4a3a2c, hocico: 0x5a4a3a, nariz: 0x2a2420, mandibula: 0x6a5a48, ojo: 0x1a1008, parpado: 0x4a3a2c, melena: 0xe6e0d4, pezunas: 0x2a2420, [ASTA]: 0xd8c8a8, ...COMUN },
  movimiento: mov(
    TIERRA, [1.4, supuesto("nuestro: andando")],
    ["paso lateral de puntillas sobre las pezuñas; las rodillas chasquean al andar (se oyen a cientos de metros)", real(`${W("Reindeer")}: «The knees… produce a clicking sound as they walk»`)],
    ["escarba la nieve con las pezuñas («cratering») hasta los líquenes, que puede digerir; en verano, hojas de sauce y abedul, juncias y hierba", real(W("Reindeer"))],
  ),
  medidas: [
    med("alto a la cruz de 85–150 cm; cola de 14–20 cm (0,08 L)", real(`${W("Reindeer")}: «shoulder height is usually 85 to 150 cm, and the tail is 14 to 20 cm long»`)),
    med("cornamenta en machos y hembras; la de un macho grande, hasta 100 cm de ancho y 135 cm de vara; aquí, vara de 0,37 L ≈ 70 cm, con la luchadera aplanada sobre la cara", real(W("Reindeer"))),
    med("pezuñas hendidas en media luna (dos dedos que pisan) y dos espolones detrás", real(`${W("Reindeer")}: «large feet with crescent-shaped cloven hooves»`)),
    med("morro ancho y alto, con los cornetes que calientan el aire", real(`${W("Reindeer")}: «a broad, high muzzle»`)),
    med("ungulado: anda sobre la punta de los dedos; la caña (metacarpo) casi vertical", UNGULADO),
    med("pelo pardo grisáceo con el cuello, la grupa y el vientre blancos (más blanco en el norte)", real(W("Reindeer"))),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Buey almizclero ───────────────────────────────────────────────────────────────────────────────────────────────

const TH = 0.3;
const UH = 0.26;
const FALDA = 0.2;
const cuernos: Pieza[] = [
  // La bosa: la base de los dos cuernos, sobre la frente (en los machos casi se tocan).
  { id: "bosa", padre: "craneo", rol: "cuerno", en: [0, 0.058, 0.035], tam: [0.13, 0.024, 0.06], color: "cuerno" },
  // Cada cuerno baja pegado a la cara y se curva adelante y arriba, con la punta oscura.
  tramo("cuerno", "craneo", [0.055, 0.055, 0.04], [0, 0, -2.3], 0.07, 0.034, "cuerno", "cuerno", 0.05),
  tramo("cuerno-1", "cuerno-{l}", [0, 0.07, 0], [0.45, 0, -0.15], 0.06, 0.026, "cuerno"),
  tramo("cuerno-2", "cuerno-1-{l}", [0, 0.06, 0], [0.55, 0, 0.95], 0.045, 0.018, "cuerno"),
  tramo("cuerno-punta", "cuerno-2-{l}", [0, 0.045, 0], [0.25, 0, 0.8], 0.03, 0.011, "punta"),
];
const buey = cuadrupedo({
  id: "buey-almizclero", nombre: "Buey almizclero", latin: "Ovibos moschatus", donde: "tundra",
  largo: dato(2.1, real(`${W("Muskox")}: las hembras, 135–200 cm; los machos, 200–250 cm`)),
  cabeza: { craneo: { l: 0.11, w: 0.12, h: 0.11 }, hocico: { l: 0.07, w: 0.09, h: 0.08 }, mandibula: { l: 0.16, w: 0.08, h: 0.035 }, ojo: 0.014, ojoEn: [0.96, 0.12, 0.55], orejas: { tam: [0.022, 0.026, 0.01] } },
  cuello: { l: 0.12, w: 0.16, h: 0.2 }, cuelloAlza: -0.12,
  toracica: { l: 0.32, w: 0.26, h: TH }, lumbar: { l: 0.24, w: 0.24, h: UH }, pelvis: { l: 0.1, w: 0.22, h: 0.24 },
  cola: [{ l: 0.05, w: 0.04, h: 0.03 }],
  delanteras: [0.1, 0.12, 0.12, 0.09], traseras: [0.13, 0.14, 0.13], grosorPata: 0.04, plantigrado: false,
  pezunas: { alto: 0.022, ancho: 0.06 },
  piezas: cuernos,
  adornos: [
    // El faldón: el pelo de guarda, largo, que cuelga de los costados y el vientre hasta casi el suelo.
    { id: "falda-0", padre: "columna-0", en: [0.135, -TH / 2 - 0.05, 0], tam: [0.035, FALDA, 0.33], color: "falda", espejo: true },
    { id: "falda-1", padre: "columna-1", en: [0.125, -UH / 2 - 0.05 - (TH - UH) / 2, -0.12], tam: [0.035, FALDA + (TH - UH) / 2, 0.25], color: "falda", espejo: true },
    { id: "falda-2", padre: "pelvis", en: [0.115, -0.15, -0.05], tam: [0.035, 0.18, 0.11], color: "falda", espejo: true },
    { id: "falda-pecho", padre: "columna-0", en: [0, -TH / 2 - 0.04, 0.12], tam: [0.24, FALDA * 0.9, 0.06], color: "falda" },
    { id: "falda-vientre", padre: "columna-0", en: [0, -TH / 2 - 0.03, -0.04], tam: [0.24, 0.12, 0.3], color: "falda" },
    { id: "barba", padre: "cuello", en: [0, -0.1, 0.1], tam: [0.12, 0.12, 0.08], color: "falda" },
    // La joroba de los hombros y la silla clara del lomo.
    { id: "joroba", padre: "columna-0", en: [0, TH / 2, 0.05], tam: [0.2, 0.07, 0.2], color: "pelo" },
    { id: "silla", padre: "columna-1", en: [0, UH / 2 + 0.003, -0.1], tam: [0.17, 0.012, 0.18], color: "silla" },
  ],
  paleta: { pelo: 0x3a2c22, cabeza: 0x3a2c22, falda: 0x2e231c, silla: 0x9a8a74, pies: 0xd0c8b8, hocico: 0x8a8078, nariz: 0x1a1612, mandibula: 0x5a4c40, ojo: 0x120c08, parpado: 0x2a2018, cuerno: 0xd8ccb0, punta: 0x2a2420, pezunas: 0x1a1612, ...COMUN },
  movimiento: mov(
    TIERRA, [1.1, supuesto("nuestro")],
    ["paso lateral sobre las pezuñas; ante un lobo, los adultos forman un anillo mirando afuera con las crías dentro y bajan los cuernos", real(`${W("Muskox")}: «the adults will face outward to form a stationary ring or semicircle around the calves»`)],
    ["pace hierbas, juncias y sauces árticos; en invierno escarba la nieve con las pezuñas", real(W("Muskox"))],
    { alerta: "cornear" },
  ),
  medidas: [
    med("alto a la cruz de 1,1–1,5 m; 285 kg de media (180–410)", real(`${W("Muskox")}: «Muskoxen stand 1.1 to 1.5 m high at the withers»`)),
    med("cuernos largos y curvos en machos y hembras: bajan pegados a la cara y suben en la punta", real(`${W("Muskox")}: «Both male and female muskoxen have long, curved horns»`)),
    med("la bosa (la base de los cuernos, sobre la frente) y la punta oscura", supuesto("nuestro, de fotos")),
    med("faldón: el pelo de guarda casi llega al suelo, sobre el qiviut; cola de 10 cm escondida en él", real(`${W("Muskox")}: «long guard hairs that almost reach the ground»`)),
    med("joroba en los hombros, silla clara en el lomo, patas claras", supuesto("nuestro, de fotos")),
    med("ungulado: pezuñas hendidas, dos dedos que pisan y dos espolones", UNGULADO),
    med("columna en bloques; cara de cubos con orejas pequeñas escondidas en el pelo", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Pingüinos ─────────────────────────────────────────────────────────────────────────────────────────────────────

const ALETA = real(`${W("Penguin")}: las alas, rígidas y aplanadas en aletas, no sirven para volar; «vuelan» bajo el agua`);
const ERGUIDO = real(`${W("Penguin")}: anda erguido, con las patas muy atrás en el cuerpo`);

const adelia = pinguino({
  id: "pinguino", nombre: "Pingüino de Adelia", latin: "Pygoscelis adeliae", donde: "hielo, orilla y mar",
  largo: dato(0.7, real(`${W("Adélie_penguin")}: «measuring 70–73 cm in length», 3,8–8,2 kg`)),
  cabeza: { craneo: { l: 0.15, w: 0.15, h: 0.14 }, mandibula: { l: 0.2, w: 0.045, h: 0.026 }, ojo: 0.026, ojoEn: [0.95, 0.15, 0.62] },
  pico: { l: 0.06, w: 0.04, h: 0.04 },
  cuello: { l: 0.07, w: 0.16, h: 0.15 },
  toracica: { l: 0.27, w: 0.27, h: 0.24 }, lumbar: { l: 0.27, w: 0.29, h: 0.26 }, pelvis: { l: 0.14, w: 0.24, h: 0.22 },
  cola: { l: 0.12, w: 0.08, h: 0.02 },
  aleta: [0.1, 0.08, 0.1], cuerda: [0.07, 0.06, 0.045], grosorAleta: 0.02,
  patas: [0.05, 0.05, 0.03], dedos: 0.09, grosorPata: 0.016,
  adornos: [
    // El anillo blanco del ojo; el pico casi cubierto de plumas.
    { id: "anillo", padre: "craneo", en: [0.069, 0.021, 0.093], tam: [0.008, 0.044, 0.044], color: "anillo", espejo: true },
    { id: "pico-plumas", padre: "pico", en: [0, 0.004, 0.012], tam: [0.044, 0.036, 0.024], color: "cabeza" },
  ],
  paleta: { plumas: 0x1c1c22, cabeza: 0x1c1c22, vientre: 0xf4f4f2, garganta: 0x1c1c22, mandibula: 0x3a2420, pico: 0x2a1c18, ojo: 0x2a1a10, parpado: 0x1c1c22, anillo: 0xffffff, aleta: 0x1c1c22, "aleta-dentro": 0xf0f0ee, patas: 0xe8b8b0, unas: 0x2a2420, ...COMUN },
  movimiento: mov(
    AGUA_Y_TIERRA, [2, supuesto("nuestro: pasitos por segundo")],
    ["erguido, a pasitos con bamboleo; nada a unos 8 km/h y salta hasta 3 m fuera del agua a las rocas o el hielo", real(`${W("Adélie_penguin")}: «usually swim at around 8.0 km/h… leap some 3 metres out of the water»`)],
    ["caza kril y peces bajo el agua con el pico", real(W("Adélie_penguin"))],
    { andar: "bamboleo" },
  ),
  medidas: [
    med("el anillo blanco del ojo; cabeza, garganta y espalda negras, vientre blanco", real(W("Adélie_penguin"))),
    med("pico corto, casi cubierto de plumas; cola de plumas largas y rígidas que barre el suelo", real(W("Adélie_penguin"))),
    med("aletas: húmero, radio y cúbito y mano aplanados (0,28 L ≈ 20 cm)", ALETA),
    med("erguido: el tronco vertical, las patas cortas y atrás, los pies rosados planos", ERGUIDO),
    med("cara: ojo con brillo y párpado, pico y mandíbula", CARA),
    med("proporciones del cuerpo (alto de pie, 0,95 L)", PROP),
  ],
});

const emperador = pinguino({
  id: "pinguino-emperador", nombre: "Pingüino emperador", latin: "Aptenodytes forsteri", donde: "hielo y mar",
  largo: dato(1.15, real(`${W("Emperor_penguin")}: «Adult emperor penguins are 110–120 cm in length, averaging 115 cm»`)),
  cabeza: { craneo: { l: 0.13, w: 0.13, h: 0.12 }, mandibula: { l: 0.2, w: 0.032, h: 0.018 }, ojo: 0.02, ojoEn: [0.95, 0.2, 0.62] },
  pico: { l: 0.07, w: 0.028, h: 0.026 },
  cuello: { l: 0.08, w: 0.15, h: 0.14 },
  toracica: { l: 0.28, w: 0.27, h: 0.25 }, lumbar: { l: 0.28, w: 0.3, h: 0.27 }, pelvis: { l: 0.14, w: 0.25, h: 0.23 },
  cola: { l: 0.09, w: 0.07, h: 0.02 },
  aleta: [0.1, 0.09, 0.11], cuerda: [0.065, 0.055, 0.04], grosorAleta: 0.016,
  patas: [0.045, 0.045, 0.025], dedos: 0.07, grosorPata: 0.014,
  adornos: [
    // Los parches auriculares amarillos, el pecho amarillo pálido y la placa de la mandíbula, naranja.
    { id: "auricular", padre: "craneo", en: [0.064, -0.03, 0.03], tam: [0.008, 0.08, 0.06], color: "amarillo", espejo: true },
    { id: "auricular-cuello", padre: "cuello", en: [0.074, 0.05, 0.02], tam: [0.008, 0.06, 0.05], color: "amarillo", espejo: true },
    { id: "pecho-amarillo", padre: "columna-0", en: [0, 0.08, 0.126], tam: [0.17, 0.1, 0.006], color: "pecho-amarillo" },
    { id: "placa", padre: "mandibula", en: [0.013, -0.006, 0.15], tam: [0.008, 0.01, 0.07], color: "placa", espejo: true },
  ],
  paleta: { plumas: 0x1e2028, cabeza: 0x111216, vientre: 0xf6f4ee, garganta: 0xf2e6b8, "pecho-amarillo": 0xf4e4a8, amarillo: 0xf2c030, mandibula: 0x111111, pico: 0x111111, placa: 0xf09060, ojo: 0x1a1008, parpado: 0x111216, aleta: 0x1e2028, "aleta-dentro": 0xf0f0ee, patas: 0x1a1a1e, unas: 0x0a0a0a, ...COMUN },
  movimiento: mov(
    AGUA_Y_TIERRA, [1.4, supuesto("nuestro")],
    ["anda bamboleándose y se desliza de panza («tobogganing»); nada a 6–9 km/h y baja a 535 m", real(`${W("Emperor_penguin")}: «walking with a wobbling gait and tobogganing»`)],
    ["bucea por peces, kril y calamares; los traga enteros", real(W("Emperor_penguin"))],
    { andar: "bamboleo" },
  ),
  medidas: [
    med("pico de 8 cm (0,07 L), la mandíbula de abajo con una placa naranja o rosada", real(`${W("Emperor_penguin")}: «the 8 cm long bill»`)),
    med("parches auriculares amarillo vivo; pecho amarillo pálido; espalda negra, vientre blanco", real(W("Emperor_penguin"))),
    med("alto de pie de 81–94 cm (Ksepka et al. 2012): el cuello encogido", real(W("Emperor_penguin"))),
    med("el macho incuba el huevo 65–75 días sobre los pies, bajo un pliegue de piel", real(W("Emperor_penguin"))),
    med("aletas: húmero, radio y cúbito y mano aplanados (0,26 L ≈ 30 cm)", ALETA),
    med("erguido, las patas negras cortas y atrás", ERGUIDO),
    med("proporciones del cuerpo", PROP),
  ],
});

export const ANIMALES_S1_MAS: readonly Morfologia[] = [morsa, lobo, zorro, liebre, reno, buey, adelia, emperador, malamute];
