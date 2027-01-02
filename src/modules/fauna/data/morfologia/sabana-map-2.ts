import type { Adorno } from "./insecto";
import { ADW, BLOQUES, COMUN, PROP, W, med, mov } from "./sabana-map";
import { ampliar } from "./santuario3-comun";
import { dato, real, supuesto, type Morfologia } from "./tipos";
import { cuadrupedo } from "./vertebrado";

/**
 * LA SEGUNDA TANDA DE ESPECIES QUE LA SABANA NUEVA AÑADE A LA LIBRERÍA (SM4b; la primera, en `sabana-map.ts`): el
 * leopardo africano (FAU-012), el licaón o perro salvaje africano (FAU-021) y el babuino oliva (FAU-014), macho y
 * hembra. Por huesos y con su cara, sobre el cuadrúpedo de `vertebrado.ts`; L es el largo de cabeza y cuerpo, sin la
 * cola. Cada medida, con su fuente (Wikipedia y Animal Diversity Web, leídas las dos).
 */

/** Dónde cae cada mancha de un costado: repartidas sin orden a la vista, siempre igual. */
const sitio = (i: number, h: number, l: number): readonly [number, number] => [(((i * 37) % 7) / 7) * h * 0.7 - h * 0.35, (((i * 53) % 11) / 11) * l - l / 2];

// ── Leopardo africano ───────────────────────────────────────────────────────────────────────────────────────────────
const LEO_W = W("Leopard");
const LEO_A = ADW("Panthera_pardus");
/** Su largo de cabeza y cuerpo (m): 0,92–1,83 m. */
export const LEOPARDO_L = 1.3;
const LEO_T = { l: 0.31, w: 0.17, h: 0.22 };
const LEO_U = { l: 0.25, w: 0.15, h: 0.19 };
const LEO_P = { l: 0.12, w: 0.15, h: 0.18 };
const LEO_COLA = { l: 0.105, w: 0.034, h: 0.034 };
/**
 * Rosetas: un cerco oscuro con el centro algo más tostado que el pelo (las del este de África, redondas). `zc`: dónde
 * queda el centro del bloque respecto al origen de su hueso.
 */
const rosetas = (id: string, padre: string, n: number, B: { w: number; h: number; l: number }, zc: number, tam: number): Adorno[] =>
  Array.from({ length: n }, (_, i) => {
    const [y, z] = sitio(i, B.h, B.l);
    return [
      { id: `${id}-${i}`, padre, en: [B.w / 2 + 0.002, y, zc + z] as const, tam: [0.004, tam, tam * 1.15] as const, color: "rosetas", espejo: true },
      { id: `${id}-centro-${i}`, padre, en: [B.w / 2 + 0.0035, y, zc + z] as const, tam: [0.004, tam * 0.45, tam * 0.5] as const, color: "roseta-centro", espejo: true },
    ];
  }).flat();
const leopardo = cuadrupedo({
  id: "leopardo-africano", nombre: "Leopardo africano", latin: "Panthera pardus pardus", donde: "los kopjes y el arbolado de la sabana, cerca del agua",
  largo: dato(LEOPARDO_L, real(`${LEO_W}: «reaching a length of 92–183 cm», cola de 66–102 cm y 60–70 cm a la cruz; los machos, 30,9–72 kg, y las hembras, 20,5–43 kg; ${LEO_A}: 1,6–2,3 m con la cola`)),
  // Cabeza ancha y corta, de orejas pequeñas y redondas.
  cabeza: { craneo: { l: 0.12, w: 0.115, h: 0.105 }, hocico: { l: 0.045, w: 0.075, h: 0.06 }, mandibula: { l: 0.12, w: 0.07, h: 0.03 }, ojo: 0.02, ojoEn: [0.86, 0.24, 0.72], orejas: { tam: [0.03, 0.028, 0.01] } },
  cuello: { l: 0.12, w: 0.11, h: 0.125 }, cuelloAlza: 0.3,
  toracica: LEO_T, lumbar: LEO_U, pelvis: LEO_P,
  cola: [0, 1, 2, 3, 4, 5].map(() => LEO_COLA),
  // Patas más cortas y recias que las del guepardo: es trepador, no corredor.
  delanteras: [0.1, 0.135, 0.13, 0.075], traseras: [0.155, 0.17, 0.13], grosorPata: 0.04, plantigrado: false, colaReposo: -0.45,
  adornos: [
    ...rosetas("roseta", "columna-0", 10, LEO_T, 0, 0.032),
    ...rosetas("roseta-lomo", "columna-1", 8, LEO_U, -LEO_U.l / 2, 0.03),
    ...rosetas("roseta-grupa", "pelvis", 4, LEO_P, -LEO_P.l / 2, 0.028),
    // En la cabeza, el cuello y las patas no son rosetas: manchas macizas, más pequeñas.
    ...[0, 1, 2, 3].map((i): Adorno => ({ id: `mancha-cuello-${i}`, padre: "cuello", en: [0.057, 0.03 - (i % 2) * 0.05, 0.02 + i * 0.026], tam: [0.004, 0.016, 0.018], color: "rosetas", espejo: true })),
    ...[0, 1, 2].map((i): Adorno => ({ id: `mancha-cara-${i}`, padre: "craneo", en: [0.059, 0.03 - i * 0.025, 0.03 + i * 0.022], tam: [0.004, 0.012, 0.013], color: "rosetas", espejo: true })),
    ...[0, 1, 2].map((i): Adorno => ({ id: `mancha-brazo-${i}`, padre: "humero-{l}", en: [0.026, -0.025 - i * 0.04, (i % 2) * 0.016 - 0.008], tam: [0.004, 0.018, 0.018], color: "rosetas", espejo: true })),
    ...[0, 1, 2].map((i): Adorno => ({ id: `mancha-muslo-${i}`, padre: "femur-v-{l}", en: [0.03, -0.03 - i * 0.042, (i % 2) * 0.02 - 0.01], tam: [0.004, 0.02, 0.02], color: "rosetas", espejo: true })),
    // El dorso de las orejas, negro con una mancha blanca: con ella se siguen unos a otros.
    { id: "oreja-dorso", padre: "oreja-{l}", en: [0, 0.004, -0.006], tam: [0.028, 0.024, 0.002], color: "rosetas", espejo: true },
    { id: "oreja-blanca", padre: "oreja-{l}", en: [0, 0.006, -0.0075], tam: [0.012, 0.01, 0.002], color: "blanco", espejo: true },
    // La cola, con manchas y anillos; por debajo de la punta, blanca.
    ...[1, 2, 3, 4].map((i): Adorno => ({ id: `anillo-${i}`, padre: `cola-${i}`, en: [0, 0, -LEO_COLA.l * 0.5], tam: [LEO_COLA.w * 1.08, LEO_COLA.h * 1.08, 0.022], color: "rosetas" })),
    { id: "cola-punta", padre: "cola-5", en: [0, 0, -LEO_COLA.l * 0.6], tam: [LEO_COLA.w * 1.08, LEO_COLA.h * 1.08, 0.03], color: "rosetas" },
    { id: "cola-blanca", padre: "cola-5", en: [0, -LEO_COLA.h * 0.5, -LEO_COLA.l * 0.55], tam: [LEO_COLA.w * 0.9, 0.006, LEO_COLA.l * 0.8], color: "blanco" },
    { id: "vientre", padre: "columna-0", en: [0, -LEO_T.h / 2, 0], tam: [LEO_T.w * 0.8, 0.008, LEO_T.l * 0.95], color: "blanco" },
  ],
  paleta: { pelo: 0xd6a654, cabeza: 0xd6a654, pies: 0xd0a050, hocico: 0xeedfc0, nariz: 0x8a4a3a, mandibula: 0xf0e6d0, ojo: 0x2a2208, parpado: 0x3a2a1a, rosetas: 0x1e1612, "roseta-centro": 0xb07c34, blanco: 0xf2ead8, ...COMUN },
  movimiento: mov(
    [1.2, supuesto("nuestro: al paso, sin prisa")],
    ["digitígrado; acecha agachado hasta muy cerca y salta: corre a más de 58 km/h, pero solo un tramo corto; trepa a los árboles con la presa en la boca", real(`${LEO_W}: «They can run at over 58 km/h»; ${LEO_A}: «bursts of up to 60 km/hour» y salta «more than 6 m horizontally and 3 m vertically»`)],
    ["caza de noche, sobre todo ungulados medianos y primates; mata de un mordisco en la garganta o la nuca y sube la presa a un árbol", real(`${LEO_W}: «hunting mostly hooved mammals and primates» y «which it sometimes drags up a tree»; ${LEO_A}: prefiere presas de 10 a 40 kg`)],
    { carrera: "galope" },
  ),
  medidas: [
    med("manchas negras agrupadas en rosetas sobre un pelo de amarillo pálido a dorado oscuro; las del este de África, redondas", real(`${LEO_W}: «dark spots grouped in rosettes»; ${LEO_A}: «circular in East Africa and square in South Africa»`)),
    med("cola de 60–100 cm, con la punta blanca por debajo", real(`${LEO_W}: «Its white-tipped tail is about 60-100 cm long, white underneath»`)),
    med("orejas pequeñas y redondas, con una mancha blanca en el dorso", real(`${LEO_A}: «They have small round ears»; ${LEO_W}: «The whitish spots on the back of its ears»`)),
    med("60–70 cm a la cruz; las hembras, bastante menores que los machos", real(LEO_W)),
    med("solitario fuera del celo: cada uno, su territorio, que marca con orina, heces y arañazos", real(`${LEO_W}: «It is a solitary animal outside the mating season»; ${LEO_A}: «They mark their territory with urine, feces, and claw marks»`)),
    med("gestación de unos 96 días; de dos a cuatro cachorros, que nacen en una cueva, entre rocas, en un tronco hueco o un matorral", real(`${LEO_A}: «Gestation last 96 days»; ${LEO_W}: «Females give birth in a cave, crevice among boulders, hollow tree or thicket»`)),
    med("digitígrado, con garras retráctiles", real(W("Digitigrade"))),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Licaón (perro salvaje africano) ─────────────────────────────────────────────────────────────────────────────────
const LIC_W = W("African_wild_dog");
const LIC_A = ADW("Lycaon_pictus");
/** Su largo de cabeza y cuerpo (m): 71–112 cm; los del este de África, de los menores (20–25 kg). */
export const LICAON_L = 0.95;
const LIC_T = { l: 0.29, w: 0.13, h: 0.2 };
const LIC_U = { l: 0.23, w: 0.105, h: 0.14 };
const LIC_P = { l: 0.1, w: 0.11, h: 0.14 };
const LIC_COLA = [{ l: 0.13, w: 0.04, h: 0.04 }, { l: 0.13, w: 0.055, h: 0.055 }, { l: 0.12, w: 0.05, h: 0.05 }];
/** Un parche del pelaje en un costado (lado: −1 izquierdo, 1 derecho): cada lado lleva los suyos, distintos. */
const parche = (id: string, padre: string, lado: -1 | 1, w: number, y: number, z: number, alto: number, largo: number, color: string): Adorno => ({
  id, padre, en: [lado * (w / 2 + 0.002), y, z], tam: [0.004, alto, largo], color,
});
const licaon = cuadrupedo({
  id: "licaon", nombre: "Licaón", latin: "Lycaon pictus", donde: "la sabana abierta y el matorral claro, en torno a su madriguera",
  largo: dato(LICAON_L, real(`${LIC_W}: «measures 71 to 112 cm in head-and-body length», 60–75 cm a la cruz, cola de 29–41 cm y 18–36 kg (los del este de África, 20–25 kg); ${LIC_A}: 75–110 cm, cola de 30–40 cm, 18–36 kg`)),
  // Hocico corto, ancho y negro; las orejas, enormes.
  cabeza: { craneo: { l: 0.115, w: 0.105, h: 0.1 }, hocico: { l: 0.075, w: 0.062, h: 0.056 }, mandibula: { l: 0.15, w: 0.056, h: 0.027 }, ojo: 0.018, ojoEn: [0.8, 0.28, 0.75], orejas: { tam: [0.062, 0.075, 0.012] } },
  cuello: { l: 0.14, w: 0.085, h: 0.1 }, cuelloAlza: 0.4,
  toracica: LIC_T, lumbar: LIC_U, pelvis: LIC_P,
  cola: LIC_COLA,
  // Patas largas y finas: un corredor de fondo.
  delanteras: [0.15, 0.19, 0.21, 0.12], traseras: [0.2, 0.24, 0.2], grosorPata: 0.027, plantigrado: false, colaReposo: -0.9,
  adornos: [
    // Las orejas, redondas: negras por fuera y claras por dentro.
    { id: "oreja-dentro", padre: "oreja-{l}", en: [0, 0.036, 0.0065], tam: [0.044, 0.05, 0.002], color: "dentro", espejo: true },
    // La línea negra de la frente, del hocico a la nuca.
    { id: "raya-frente", padre: "craneo", en: [0, 0.051, 0.06], tam: [0.016, 0.004, 0.11], color: "negro" },
    // El costado izquierdo…
    parche("ocre-i-0", "columna-0", -1, LIC_T.w, 0.03, 0.06, 0.09, 0.11, "ocre"),
    parche("blanco-i-0", "columna-0", -1, LIC_T.w, -0.05, -0.06, 0.06, 0.07, "blanco"),
    parche("ocre-i-1", "columna-1", -1, LIC_U.w, 0.01, -0.14, 0.08, 0.1, "ocre"),
    parche("blanco-i-1", "pelvis", -1, LIC_P.w, 0.0, -0.05, 0.07, 0.06, "blanco"),
    // … y el derecho, con otras manchas: no hay dos lados iguales, ni dos perros iguales.
    parche("blanco-d-0", "columna-0", 1, LIC_T.w, 0.02, -0.03, 0.1, 0.08, "blanco"),
    parche("ocre-d-0", "columna-0", 1, LIC_T.w, -0.04, 0.08, 0.07, 0.08, "ocre"),
    parche("ocre-d-1", "columna-1", 1, LIC_U.w, -0.02, -0.07, 0.07, 0.12, "ocre"),
    parche("blanco-d-1", "columna-1", 1, LIC_U.w, 0.03, -0.19, 0.05, 0.05, "blanco"),
    parche("ocre-d-2", "pelvis", 1, LIC_P.w, 0.01, -0.05, 0.08, 0.07, "ocre"),
    // El pecho, a parches.
    { id: "pecho", padre: "columna-0", en: [0, -0.06, LIC_T.l / 2 + 0.002], tam: [0.07, 0.07, 0.004], color: "blanco" },
    // La cola: parda en la base, negra en medio y blanca en la punta.
    { id: "cola-negra", padre: "cola-1", en: [0, 0, -LIC_COLA[1]!.l / 2], tam: [LIC_COLA[1]!.w * 1.06, LIC_COLA[1]!.h * 1.06, LIC_COLA[1]!.l], color: "negro" },
    { id: "cola-blanca", padre: "cola-2", en: [0, 0, -LIC_COLA[2]!.l / 2], tam: [LIC_COLA[2]!.w * 1.06, LIC_COLA[2]!.h * 1.06, LIC_COLA[2]!.l * 1.02], color: "blanco" },
    // Las patas, con calcetines claros desiguales.
    { id: "calcetin", padre: "radio-cubito-izq", en: [0, -0.15, 0], tam: [0.031, 0.11, 0.031], color: "blanco" },
    { id: "calcetin-ocre", padre: "radio-cubito-der", en: [0, -0.1, 0], tam: [0.031, 0.08, 0.031], color: "ocre" },
    { id: "calcetin-atras", padre: "tibia-v-der", en: [0, -0.16, 0], tam: [0.032, 0.09, 0.032], color: "blanco" },
  ],
  paleta: { pelo: 0x2e2620, cabeza: 0x8a6a44, pies: 0xcbb896, hocico: 0x18130f, nariz: 0x0e0b09, mandibula: 0x18130f, ojo: 0x5a3a14, parpado: 0x2a2018, negro: 0x18130f, ocre: 0xc89a50, blanco: 0xeee6d4, dentro: 0xa88e70, ...COMUN },
  movimiento: mov(
    [1.7, supuesto("nuestro: al trote")],
    ["digitígrado, sin espolones; trota horas y persigue a su presa a 66 km/h durante 10–60 minutos: la caza por agotamiento", real(`${LIC_W}: «in a pursuit clocking at up to 66 km/h for 10–60 minutes» y «The average chase covers some 2 km»; ${LIC_A}: «reach speeds up to 55 km/hour»`)],
    ["caza en jauría; en el este de África, sobre todo gacelas de Thomson; la jauría se come una en un cuarto de hora", real(`${LIC_W}: «in East Africa, its most common prey is the Thomson's gazelle» y «a pack being able to consume a Thomson's gazelle in 15 minutes»`)],
    { carrera: "galope" },
  ),
  medidas: [
    med("pelaje a parches negros, ocres y blancos, sin subpelo; cada costado, con manchas distintas de las del otro", real(`${LIC_W}: «Colour variation is extreme» y «each side of the body often having different markings from the other»; ${LIC_A}: «The pattern of colors is different on each animals coat»`)),
    med("el hocico, negro, que se aclara a pardo en las mejillas y la frente", real(`${LIC_W}: «the muzzle being black, gradually shading into brown on the cheeks and forehead»`)),
    med("la cola, blanca en la punta, negra en medio y parda en la base", real(`${LIC_W}: «The tail is usually white at the tip, black in the middle, and brown at the base»`)),
    med("orejas grandes y redondas; sin espolones (cuatro dedos en cada pie)", real(`${LIC_A}: «They have large, rounded ears» y «four toes on each foot»; ${LIC_W}: «with outsized ears and lacking dewclaws»`)),
    med("60–75 cm a la cruz; las hembras, un 3–7 % menores", real(LIC_W)),
    med("en peligro de extinción: unos 6 600 adultos en 39 poblaciones", real(`${LIC_W}: «listed as endangered on the IUCN Red List since 1990» y «An estimated 6,600 adults»`)),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

// ── Babuino oliva (papión de Anubis) ────────────────────────────────────────────────────────────────────────────────
const BAB_W = W("Olive_baboon");
const BAB_A = ADW("Papio_anubis");
/** Su largo de cabeza y cuerpo (m): el macho medio, 76 cm; la hembra, 60 cm. */
export const BABUINO_L = { macho: 0.76, hembra: 0.6 };
const BAB_T = { l: 0.3, w: 0.22, h: 0.3 };
const BAB_K = { l: 0.14, w: 0.13, h: 0.13 };
const BAB_H = { l: 0.11, w: 0.075, h: 0.075 };
const BAB_P = { l: 0.12, w: 0.17, h: 0.2 };
const BAB_COLA = [{ l: 0.17, w: 0.034, h: 0.034 }, { l: 0.2, w: 0.03, h: 0.03 }, { l: 0.2, w: 0.026, h: 0.026 }, { l: 0.15, w: 0.022, h: 0.022 }];
function babuino(macho: boolean): Morfologia {
  const base = cuadrupedo({
    id: macho ? "babuino" : "babuino-hembra", nombre: macho ? "Babuino oliva" : "Babuino oliva (hembra)", latin: "Papio anubis", donde: "los kopjes y el arbolado de la sabana, cerca del agua",
    largo: dato(macho ? BABUINO_L.macho : BABUINO_L.hembra, real(`${BAB_A}: «The head and body of the average male measures 760 mm», y 600 mm la hembra; cola de 560 y 480 mm; unos 25 kg el macho y 14 kg la hembra; ${BAB_W}: 70 cm a la cruz el macho y 55 cm la hembra`)),
    // El hocico, largo como el de un perro; los ojos, juntos y hacia delante, bajo el arco de las cejas.
    cabeza: { craneo: BAB_K, hocico: BAB_H, mandibula: { l: 0.19, w: 0.065, h: 0.035 }, ojo: 0.016, ojoEn: [0.72, 0.28, 0.93], orejas: { tam: [0.02, 0.03, 0.008] } },
    cuello: { l: 0.1, w: macho ? 0.13 : 0.11, h: macho ? 0.15 : 0.13 }, cuelloAlza: 0.85,
    toracica: BAB_T, lumbar: { l: 0.2, w: 0.18, h: 0.22 }, pelvis: BAB_P,
    cola: BAB_COLA, colaReposo: 1.05,
    // Brazos y piernas casi igual de largos: anda a cuatro patas con el lomo horizontal.
    delanteras: [0.13, 0.32, 0.33, 0.1], traseras: [0.35, 0.34, 0.13], grosorPata: 0.048, plantigrado: true,
    adornos: [
      // La cara, sin pelo y oscura, y el arco de las cejas.
      { id: "cara", padre: "craneo", en: [0, -0.012, BAB_K.l + 0.002], tam: [0.1, 0.075, 0.008], color: "piel" },
      { id: "cejas", padre: "craneo", en: [0, 0.035, BAB_K.l + 0.004], tam: [0.11, 0.022, 0.02], color: "pelo" },
      // Las callosidades de las nalgas: almohadillas de piel dura sobre las que se sienta.
      { id: "callosidad", padre: "pelvis", en: [0.038, -0.05, -BAB_P.l - 0.003], tam: [0.05, 0.05, 0.008], color: "piel", espejo: true },
      ...(macho
        ? ([
            // La melena del macho: una capa de pelo largo sobre el cuello y los hombros, que se acorta hacia el lomo.
            { id: "melena-cuello", padre: "cuello", en: [0, 0.01, 0.03], tam: [0.2, 0.23, 0.1], color: "melena" },
            { id: "melena", padre: "columna-0", en: [0, 0.02, 0.06], tam: [BAB_T.w * 1.2, BAB_T.h * 1.12, BAB_T.l * 0.62], color: "melena" },
            { id: "melena-mejilla", padre: "craneo", en: [0.07, -0.02, 0.05], tam: [0.03, 0.09, 0.08], color: "melena", espejo: true },
            // Los colmillos, largos: los enseña al bostezar, que es su amenaza.
            { id: "colmillo", padre: "hocico", en: [0.026, -0.05, BAB_H.l * 0.8], tam: [0.01, 0.035, 0.01], color: "dientes", espejo: true },
          ] satisfies Adorno[])
        : []),
    ],
    paleta: { pelo: 0x6e6e4c, cabeza: 0x6e6e4c, pies: 0x2e2a26, hocico: 0x2a2624, nariz: 0x161412, mandibula: 0x2a2624, ojo: 0x6a4a1a, parpado: 0x4a443e, piel: 0x2e2a28, melena: 0x7e7e58, dientes: 0xf0ead8, ...COMUN },
    movimiento: mov(
      [1.6, supuesto("nuestro: al paso")],
      ["cuadrúpedo y sobre todo de suelo; trepa a los árboles y a las rocas para dormir; lleva el primer cuarto de la cola derecho hacia arriba y el resto caído, como rota", real(`${BAB_A}: «Baboons are quadrupedal, mainly terrestrial primates» y «The first quarter of the tail is carried erect»; ${BAB_W}: «The tail almost looks as if it is broken»`)],
      ["omnívoro: come casi de todo, de hierba, raíces y frutos a insectos y crías de antílope; guarda comida en las bolsas de las mejillas", real(`${BAB_W}: «eats leaves, grass, roots, bark, flowers, fruit», «Its limit is usually small antelope» y «has a cheek pouch with which to store food»; ${BAB_A}: «consume fruits, tree gums, insects, eggs, seeds»`)],
      { carrera: "galope" },
    ),
    medidas: [
      med("pelaje gris oliva oscuro; la piel de la cara y de las nalgas, de gris oscura a negra", real(`${BAB_A}: «Pelage is characteristically a dark, olive-gray» y «The skin of the face and around the ischial callosities is dark gray to black»`)),
      med("macho y hembra, muy distintos: él pesa casi el doble, lleva melena y tiene los colmillos grandes; ella no tiene melena", real(`${BAB_A}: «highly sexually dimorphic in size and pelage characters», «Males possess a large mane», «Females lack a mane» y «Males have large canine teeth»`)),
      med("hocico alargado, como el de un perro", real(`${BAB_W}: «Like other baboons, the olive baboon has an elongated, dog-like muzzle»`)),
      med("la cola, de 38–58 cm: el primer cuarto, derecho; el resto, caído", real(`${BAB_W}: «Its 38 to 58 cm (15 to 23 in) long tail»; ${BAB_A}`)),
      med("a la cruz, 70 cm el macho y 55 cm la hembra", real(BAB_W)),
      med("gestación de unos 180 días; una sola cría, de pelo negro al nacer, que deja de mamar hacia los 420 días", real(`${BAB_A}: «Gestation lasts about 180 days», «gives birth to a single offspring», «The neonate has a black coat» y «Weaning typically occurs around 420 days of age»`)),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  });
  // La cola «rota»: el primer tramo sube y el segundo se dobla hacia abajo (sentado, se tiende en el suelo: su juego).
  // Y el juego de sus piernas y de sus brazos, que se doblan del todo para sentarse en cuclillas, apoyar una mano en el
  // suelo y llevarse la otra a la boca (`comer.ts`, «sentarse»).
  const x = (id: string, min: number, max: number) => {
    const h = base.esqueleto.find((q) => q.id === id)!;
    return { rango: [[min, h.rango![0][1], h.rango![0][2]], [max, h.rango![1][1], h.rango![1][2]]] as const };
  };
  const piernas = Object.fromEntries((["izq", "der"] as const).flatMap((l) => [[`femur-v-${l}`, x(`femur-v-${l}`, -1.6, 0.9)], [`tibia-v-${l}`, x(`tibia-v-${l}`, -0.9, 2.2)], [`pie-${l}`, x(`pie-${l}`, -0.9, 1.4)], [`humero-${l}`, x(`humero-${l}`, -1.2, 1.4)], [`radio-cubito-${l}`, x(`radio-cubito-${l}`, -2.6, 0.9)], [`mano-${l}`, x(`mano-${l}`, -0.9, 2.4)]]));
  return ampliar(base, {
    cambiar: { ...piernas, "cola-1": { reposo: [-2.0, 0, 0], ...x("cola-1", -0.5, 2.3) }, "cola-2": { reposo: [-0.25, 0, 0] }, "cola-3": { reposo: [-0.1, 0, 0] } },
    huesos: [],
  });
}

export const FAUNA_SABANA_MAP_MORF_2: readonly Morfologia[] = [leopardo, licaon, babuino(true), babuino(false)];
