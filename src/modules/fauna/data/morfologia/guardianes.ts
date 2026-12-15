import { cetaceo, cuadrupedo, type Pieza } from "./vertebrado";
import { dato, type Hueso, type Morfologia, type V3 } from "./tipos";
import { AVES_S3 } from "./santuario3-aves";
import { NADA, blando, ficha, pez, pieza } from "./santuario2-mas";
import type { Pose } from "./gestos";
import { BLOQUES, PROP, W, ampliar, med, real, supuesto, type Nuevo } from "./santuario3-comun";

/**
 * LOS GUARDIANES DE LA SEGUNDA PARTE DE CADA SANTUARIO (D163, B2 y B4; docs/design/emblemas-y-protectores.md §Dos partes
 * por santuario). Berón, 2026-12-14 21:44: «cada sanctuary tendrá 2 partes… un emblema y un guardián en cada parte».
 * - El 3, la isla (bajo las nubes): el pterosaurio Quetzalcoatlus northropi, el mayor volador que ha existido, tal cual
 *   (sin cuernos, escamas ni cola de dragón): pico enorme sin dientes, cuello largo y rígido de azdárquido, tronco corto,
 *   ala de membrana tendida del cuarto dedo hasta el tobillo, pelo de picnofibras.
 * - El 2, el fondo de la fosa: Ichthyotitan severnensis, ictiosaurio del Triásico final de ~25 m, el mayor reptil
 *   marino conocido: hocico largo, cuerpo hondo de pez, cuatro aletas y la cola con su aleta vertical (la columna baja
 *   por el lóbulo de abajo).
 * Cada uno se dibuja a la talla de los protectores (`fauna/domain/protector.ts`): la escala, en su módulo de datos.
 */
const QZ = W("Quetzalcoatlus");
const AZ = W("Azhdarchidae");
const IT = W("Ichthyotitan");
const ICH = W("Ichthyosauria");
const LOMAX = "Lomax, de la Salle, Perillo, Reynolds, Reynolds y Waldron 2024, «A giant Late Triassic ichthyosaur from the UK and a reinterpretation of the Aust Cliff ‘dinosaurian’ bones», PLOS ONE 19(4): e0300289";

// ── Quetzalcoatlus northropi ─────────────────────────────────────────────────────────────────────────────────────

/** Its wings, in L (right side; the left, its mirror): humerus, forearm, the long wing metacarpal and the wing finger. */
export const ALA_QUETZAL = {
  hombro: [0.03, 0.03, 0.03] as V3,
  brazo: { l: 0.07, cuerda: 0.17, g: 0.016 },
  antebrazo: { l: 0.12, cuerda: 0.16, g: 0.013 },
  metacarpo: { l: 0.12, cuerda: 0.14, g: 0.011 },
  dedo: { l: 0.37, cuerda: 0.1, g: 0.008 },
} as const;

const R = (a: V3, b: V3): readonly [V3, V3] => [a, b];

function alasQuetzal(): Nuevo[] {
  const A = ALA_QUETZAL;
  const out: Nuevo[] = [];
  for (const s of [-1, 1] as const) {
    const l = s < 0 ? "izq" : "der";
    const x = (v: number) => s * v;
    out.push({ id: `ala-brazo-${l}`, padre: "columna-0", rol: "ala-brazo", lado: s, en: [x(A.hombro[0]), A.hombro[1], A.hombro[2]], reposo: [0, s * 0.2, s * 0.15], centro: [x(A.brazo.l / 2), 0, 0], tam: [A.brazo.l, A.brazo.g, A.brazo.g * 1.2], color: "ala", rango: R([-0.4, -1.8, -1.2], [0.4, 1.8, 1.2]) });
    out.push({ id: `ala-antebrazo-${l}`, padre: `ala-brazo-${l}`, rol: "ala-brazo", lado: s, en: [x(A.brazo.l), 0, 0], reposo: [0, -s * 0.3, 0], centro: [x(A.antebrazo.l / 2), 0, 0], tam: [A.antebrazo.l, A.antebrazo.g, A.antebrazo.g], color: "ala", rango: R([-0.4, -2.9, -0.8], [0.4, 2.9, 0.8]) });
    // The long wing metacarpal of the azhdarchids and, at its end, the three small clawed fingers it walked on.
    out.push({ id: `ala-dedo-1-${l}`, padre: `ala-antebrazo-${l}`, rol: "ala-dedo", lado: s, indice: 0, en: [x(A.antebrazo.l), 0, 0], reposo: [0, s * 0.25, 0], centro: [x(A.metacarpo.l / 2), 0, 0], tam: [A.metacarpo.l, A.metacarpo.g, A.metacarpo.g], color: "ala", rango: R([-0.3, -0.8, -0.8], [0.3, 2.9, 0.8]) });
    for (const i of [0, 1, 2]) out.push({ id: `dedito-${i}-${l}`, padre: `ala-dedo-1-${l}`, rol: "garra", lado: s, en: [x(A.metacarpo.l), 0, 0.006 * (i - 1)], reposo: [0, -s * (0.9 + 0.2 * i), 0], centro: [x(0.012), 0, 0], tam: [0.024, 0.005, 0.005], color: "garras" });
    // The wing finger (the fourth): it alone holds the membrane's tip.
    out.push({ id: `ala-dedo-2-${l}`, padre: `ala-dedo-1-${l}`, rol: "ala-dedo", lado: s, indice: 1, en: [x(A.metacarpo.l), 0, 0], reposo: [0, -s * 0.12, 0], centro: [x(A.dedo.l / 2), 0, 0], tam: [A.dedo.l, A.dedo.g, A.dedo.g], color: "ala", rango: R([-0.3, -0.8, -0.8], [0.3, 2.9, 0.8]) });
    // The membrane (brachiopatagium) behind each bone, out to the finger's tip and in to the flank and the ankle.
    for (const [id, padre, L] of [["brazo", `ala-brazo-${l}`, A.brazo], ["antebrazo", `ala-antebrazo-${l}`, A.antebrazo], ["metacarpo", `ala-dedo-1-${l}`, A.metacarpo], ["dedo", `ala-dedo-2-${l}`, A.dedo]] as const)
      out.push({ id: `membrana-${id}-${l}`, padre, rol: "membrana", lado: s, en: [0, 0, 0], centro: [x(L.l / 2), 0, -L.cuerda / 2], tam: [L.l, 0.003, L.cuerda], color: "membrana" });
  }
  return out;
}

const Q_BASE = cuadrupedo({
  id: "quetzalcoatlus",
  nombre: "Quetzalcoatlus (guardián de la isla del santuario 3)",
  latin: "Quetzalcoatlus northropi",
  donde: "la isla del santuario 3, bajo las nubes (guardián)",
  largo: dato(7.7, supuesto(`nuestro: ~7,7 m del pico a la cola: Paul 2022 da ~3,5 m a Q. lawsoni (4,5–5 m de alas); Q. northropi, con 10–11 m de alas, ~2,2 veces (${QZ})`)),
  cabeza: { craneo: { l: 0.09, w: 0.03, h: 0.045 }, hocico: { l: 0.24, w: 0.016, h: 0.022 }, mandibula: { l: 0.3, w: 0.018, h: 0.012 }, ojo: 0.01, ojoEn: [0.9, 0.25, 0.45] },
  cuello: { l: 0.38, w: 0.022, h: 0.026 },
  cuelloAlza: 0.5,
  toracica: { l: 0.12, w: 0.06, h: 0.065 },
  lumbar: { l: 0.06, w: 0.045, h: 0.045 },
  pelvis: { l: 0.05, w: 0.05, h: 0.04 },
  cola: [{ l: 0.03, w: 0.012, h: 0.01 }],
  delanteras: [0.04, 0.07, 0.12, 0.12],
  traseras: [0.12, 0.16, 0.05],
  grosorPata: 0.016,
  plantigrado: true,
  colaReposo: 0,
  paleta: { pelo: 0xd8d2c4, cabeza: 0xd0c8b4, hocico: 0xe2d6a8, mandibula: 0xd8cc9c, pies: 0x5a4a3a, nariz: 0x8a7a5a, ojo: 0x2a2018, parpado: 0xd0c8b4, boca: 0x8a5a50, lengua: 0x9a6a5a, ala: 0xb8ae9c, membrana: 0x6e5446, garras: 0x2a2018, cresta: 0xb84a30 },
  movimiento: {
    gestos: ["andar", "volar", "planear", "comer", "alerta", "calma"],
    pasoHz: dato(0.8, supuesto("nuestro: un paso cada ~1,2 s, a cuatro patas con las alas plegadas")),
    aleteoHz: dato(0.86, real("Pennycuick 1996, J. Exp. Biol. 199: 1613–1618 (f = m^3/8 g^1/2 b^−23/24 S^−1/3 ρ^−3/8): ~0,9 Hz con 250 kg, 10,5 m y 13,6 m² al nivel del mar")),
    aleteoAmp: dato(0.5, supuesto("nuestro: ±30°, el batido de crucero de las aves grandes")),
    planeo: { diedro: 0.06, barrido: 0.15 },
    marcha: dato("anda a cuatro patas, apoyando los tres deditos de la mano y el pie entero; despega de un salto con las cuatro (como con pértiga) y vuela alternando aletazos y planeos largos", real(`Habib 2008, Zitteliana B28: 159–166; Witton y Habib 2010, PLoS ONE 5(11): e13982; ${QZ}`)),
    come: dato("caza a pie en tierra abierta, como una cigüeña gigante: atrapa presas pequeñas con el pico largo sin dientes", real("Witton y Naish 2008, «A reappraisal of azhdarchid pterosaur functional morphology and paleoecology», PLoS ONE 3(5): e2271")),
  },
  medidas: [
    med("el mayor volador conocido: 10–11 m de envergadura, 200–250 kg", real(`${QZ}: Witton et al. 2010; Padian et al. 2021; Paul 2002 y 2022`)),
    med("pico largo y recto sin dientes, cráneo de ~2,5 m con una cresta baja; cuello de ~3 m, rígido, de vértebras largas", real(`${AZ}; Witton y Naish 2008, PLoS ONE 3(5): e2271`)),
    med("ala de membrana (braquiopatagio) tendida del cuarto dedo, enorme, hasta el tobillo; el metacarpo, largo; tres deditos con garra para andar", real(`${W("Pterosaur")}; ${AZ}`)),
    med("cuerpo cubierto de picnofibras (un pelo fino); su color no se conoce: aquí, claro como el de las cigüeñas, con alas pardas", supuesto(`nuestro; ${W("Pterosaur")} (picnofibras)`)),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

const DEL = ["escapula", "humero", "radio-cubito", "mano"].flatMap((b) => [`${b}-izq`, `${b}-der`]);

/** The pterosaur of the library: the quadruped's trunk, neck, head and hind legs, its forelimbs turned into wings. */
export const QUETZALCOATLUS: Morfologia = {
  ...ampliar(Q_BASE, {
    quitar: DEL,
    huesos: [
      ...alasQuetzal(),
      // The low crest on the skull (Q. lawsoni's; nuestro for Q. northropi).
      { id: "cresta-craneo", padre: "craneo", rol: "adorno", en: [0, 0.03, 0.03], tam: [0.006, 0.02, 0.07], color: "cresta" },
    ],
  }),
  santuario: 3,
};

/** Its length from the beak's tip to the tail in L, flying (the neck held level): what the scene scales to the protectors'. */
export const LARGO_QUETZAL_L = 0.09 + 0.24 + 0.38 + 0.12 + 0.06 + 0.05 + 0.03;

// ── Ichthyotitan severnensis ─────────────────────────────────────────────────────────────────────────────────────

const ICH_COLA = [0.1, 0.08, 0.06, 0.05] as const;
const FLUKE = { envergadura: 0.2, cuerda: 0.08 };

const I_BASE = cetaceo({
  id: "ichthyotitan",
  nombre: "Ichthyotitan (guardián del fondo de la fosa del santuario 2)",
  latin: "Ichthyotitan severnensis",
  donde: "el fondo de la fosa del santuario 2 (guardián)",
  largo: dato(25, real(`${IT}: ~25 m (22–26 m), por sus surangulares comparados con Shonisaurus sikanniensis; ${LOMAX}`)),
  cabeza: { craneo: { l: 0.1, w: 0.07, h: 0.07 }, hocico: { l: 0.11, w: 0.03, h: 0.03 }, mandibula: { l: 0.2, w: 0.04, h: 0.02 }, ojo: 0.025, ojoEn: [0.9, 0.3, 0.55] },
  cuello: { l: 0.03, w: 0.1, h: 0.11 },
  toracica: { l: 0.26, w: 0.13, h: 0.15 },
  lumbar: { l: 0.13, w: 0.1, h: 0.11 },
  caudal: ICH_COLA.map((l, i) => ({ l, w: 0.07 - 0.013 * i, h: 0.08 - 0.015 * i })),
  aletaCaudal: FLUKE,
  aletaDorsal: { alto: 0.05, largo: 0.08, donde: 0.1 },
  aletaPectoral: { huesos: [0.04, 0.04, 0.1], cuerda: 0.05 },
  paleta: { lomo: 0x3a4652, vientre: 0xb8c0c4, cabeza: 0x3a4652, hocico: 0x3a4652, mandibula: 0x8a9298, aleta: 0x2e3a44, nariz: 0x1a2228, ojo: 0x101418, parpado: 0x3a4652, boca: 0x6a3a3a, lengua: 0x7a4a4a },
  movimiento: {
    gestos: ["nadar", "comer", "alerta", "calma"],
    pasoHz: dato(0.1, real("Taylor, Nudds y Thomas 2003, Nature 425: 707–711: los nadadores de cola baten con un número de Strouhal de 0,2–0,4 (f = St·U/A): ~0,1 Hz con 1,5 m/s y 5 m de batida")),
    marcha: dato("nada con la cola (tuniforme, como los atunes y los delfines), las aletas de delante para girar", real(`${ICH}; Motani 2005, «Evolution of fish-shaped reptiles (Reptilia: Ichthyopterygia) in their physical environments and constraints», Annu. Rev. Earth Planet. Sci. 33: 395–420`)),
    come: dato("caza calamares y peces; los mayores, quizá presas grandes", supuesto(`${ICH}; nuestro para Ichthyotitan (solo se conocen dos mandíbulas)`)),
  },
  medidas: [
    med("ictiosaurio del Triásico final (~202 millones de años, Rético), el mayor reptil marino conocido: ~25 m, mayor que el megalodón (~15–20 m)", real(`${IT}; ${LOMAX}`)),
    med("cuerpo de pez hondo, hocico largo, cuatro aletas (las de delante, mayores) y la cola con la columna doblada hacia el lóbulo de abajo de su aleta vertical", real(`${ICH}; ${W("Shonisaurus")}`)),
    med("de Ichthyotitan solo hay dos surangulares (de dos animales): el resto, de su pariente Shonisaurus sikanniensis (21 m)", real(LOMAX)),
    med("aleta dorsal baja y color de lomo oscuro y vientre claro, como los ictiosaurios con piel conservada", real("Lindgren et al. 2018, «Soft-tissue evidence for homeothermy and crypsis in a Jurassic ichthyosaur», Nature 564: 359–365")),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

/** The ichthyosaur of the library: the cetacean's body with a vertical tail fin (not flukes), hind flippers and a long snout. */
export const ICHTHYOTITAN: Morfologia = {
  ...ampliar(I_BASE, {
    cambiar: {
      "aleta-caudal": { tam: [0.012, FLUKE.envergadura * 0.45, FLUKE.cuerda] },
      "lobulo-izq": { en: [0, -FLUKE.envergadura * 0.34, -FLUKE.cuerda * 0.75], tam: [0.011, FLUKE.envergadura * 0.36, FLUKE.cuerda * 0.7] },
      "lobulo-der": { en: [0, FLUKE.envergadura * 0.3, -FLUKE.cuerda * 0.75], tam: [0.011, FLUKE.envergadura * 0.28, FLUKE.cuerda * 0.7] },
      ...Object.fromEntries(ICH_COLA.map((_, i) => [`cola-${i}`, { rango: R([-0.2, -0.3, 0], [0.2, 0.3, 0]) }])),
    },
    huesos: [-1, 1].map((s) => ({ id: `aleta-trasera-${s < 0 ? "izq" : "der"}`, padre: "columna-1", rol: "adorno" as const, lado: s as -1 | 1, en: [s * 0.04, -0.04, -0.1] as V3, reposo: [0, s * 0.6, -s * 0.4] as V3, centro: [s * 0.03, 0, 0] as V3, tam: [0.06, 0.012, 0.03] as V3, color: "aleta" })),
  }),
  santuario: 2,
};

/** Its length in L (snout to the tail fin's tip). */
export const LARGO_ICHTHYOTITAN_L = 0.11 + 0.1 + 0.03 + 0.26 + 0.13 + ICH_COLA.reduce((a, b) => a + b, 0) + FLUKE.cuerda;

/**
 * Its swim (thunniform): the tail beats from side to side, more at the tip, a wave running back; the front flippers
 * steer a little. `fase`: the beat's phase (rad).
 */
export function poseNadoIchthyotitan(m: Morfologia, fase: number, amp = 1): Pose {
  const giro: Record<string, V3> = {};
  ICH_COLA.forEach((_, i) => (giro[`cola-${i}`] = [0, amp * (0.08 + 0.05 * i) * Math.sin(fase - i * 0.7), 0]));
  giro["aleta-caudal"] = [0, amp * 0.1 * Math.sin(fase - 3.2), 0];
  for (const l of ["izq", "der"]) giro[`humero-${l}`] = [0, 0, (l === "izq" ? -1 : 1) * 0.08 * Math.sin(fase * 0.5)];
  giro["mandibula"] = [0.02, 0, 0];
  return { giro: Object.fromEntries(Object.entries(giro).filter(([id]) => m.esqueleto.some((h) => h.id === id))), escala: {}, cuerpo: { y: 0, pitch: 0, roll: 0 } };
}

// ── Los emblemas de la segunda parte (D163, B1 y B3) ─────────────────────────────────────────────────────────────

/**
 * B1: la paloma bravía (Columba livia), emblema de la isla del 3: el cuerpo de la paloma nival de la librería (el mismo
 * género, el mismo tamaño: santuario3-aves.ts) con el plumaje de la bravía: gris azulado, cuello verde y morado
 * iridiscente, dos barras negras en el ala, obispillo blanco, banda negra al final de la cola, iris naranja y patas rojas.
 */
const NIVAL = AVES_S3.find((m) => m.id === "paloma")!;
const RD = W("Rock_dove");
export const PALOMA_BRAVIA: Morfologia = {
  ...NIVAL,
  id: "paloma-bravia",
  nombre: "Paloma bravía (emblema de la isla del santuario 3)",
  latin: "Columba livia",
  donde: "la isla del santuario 3 (emblema)",
  largo: dato(0.33, real(`${RD}: 29–37 cm, 62–72 cm de alas, 238–380 g`)),
  esqueleto: NIVAL.esqueleto.map((h) => (h.id === "cuello" || h.id.startsWith("cuello-") ? { ...h, color: "iris-cuello" } : h)),
  paleta: { ...NIVAL.paleta, plumas: 0x8a94a4, vientre: 0x9aa2ae, remeras: 0x5e6470, rectrices: 0x7a8290, cabeza: 0x6a7282, parpado: 0x6a7282, gris: 0xb6bec8, banda: 0x1c1c20, blanco: 0xeeeeee, "iris-cuello": 0x4e7a68, ojo: 0xe07020, patas: 0xc83c3c, pico: 0x2a2a2e },
  medidas: [
    med("gris azulado, con el cuello verde y morado iridiscente, dos barras negras en cada ala, el obispillo blanco y una banda negra al final de la cola", real(RD)),
    med("la primera ave domesticada: hace al menos ~5 000 años (Mesopotamia y Egipto); mensajera, comida y, asilvestrada en las ciudades, plaga", real(`${RD}; ${W("Domestic_pigeon")}`)),
    ...NIVAL.medidas.filter((m) => !/nival|negruzca|banda blanca|bandas pardas/.test(m.que)),
  ],
};

/**
 * B3: el pez borrón (Psychrolutes marcidus), emblema del fondo de la fosa del 2, como es EN SU AGUA (a 600–1 200 m): un
 * pez de cabeza grande y cuerpo de renacuajo, carne gelatinosa rosada y gris, aletas pectorales anchas, sin vejiga
 * natatoria. La cara de «el animal más feo» es la de su carne deshecha fuera del agua (la presión baja), no la suya.
 */
const BL = W("Psychrolutes_marcidus");
function esqueletoBorron(): Hueso[] {
  const hs: Hueso[] = [];
  const add = blando((h) => void hs.push(h));
  pez(add, { n: 4, tronco: 0.58, ancho: 0.3, alto: 0.26, cabeza: [0.44, 0.38, 0.4], ojo: 0.05, boca: 0.2, cola: [0.015, 0.12, 0.1] });
  // Its wide pectoral fins (it hovers just over the bottom) and its loose skin.
  for (const s of [-1, 1] as const) hs.push(pieza(`pectoral-ancha-${s < 0 ? "izq" : "der"}`, "cabeza", "membrana", s, [s * 0.2, -0.08, -0.12], [s * 0.06, 0, -0.04], [0.14, 0.012, 0.12], "aleta", { reposo: [0, 0, s * 0.35] }));
  return hs;
}
export const PEZ_BORRON: Morfologia = {
  ...ficha({
    id: "pez-borron", nombre: "Pez borrón (emblema del fondo de la fosa del santuario 2)", latin: "Psychrolutes marcidus", maestro: false, plan: "segmentado",
    largo: dato(0.3, real(`${BL}: hasta ~30 cm`)),
    esqueleto: esqueletoBorron(),
    paleta: { piel: 0xd4aaa4, aleta: 0xc49a96, ojo: 0x202028 },
    gestos: NADA, pasoHz: 0.3,
    marcha: dato("flota sobre el fondo casi sin moverse: su carne gelatinosa, un poco más ligera que el agua, lo sostiene sin vejiga natatoria", real(BL)),
    come: dato("come lo que le pasa por delante (cangrejos, erizos, moluscos) sin perseguirlo", real(BL)),
    medidas: [
      med("vive a 600–1 200 m frente a Australia, Tasmania y Nueva Zelanda (aquí, a 7 434 m: licencia)", real(BL)),
      med("«el animal más feo» (Ugly Animal Preservation Society, 2013) solo fuera del agua: su carne, que la presión sostiene, se deshace al subirlo", real(BL)),
      med("cae en las redes de arrastre de fondo con la gamba y la langosta: por eso está amenazado", real(BL)),
    ],
  }),
  donde: "el fondo de la fosa del santuario 2 (emblema)",
};

// ── K5 (B6): la segunda parte del 1, la tundra de la isla Wrangel ───────────────────────────────────────────────────

/**
 * K5: el mamut lanudo (Mammuthus primigenius), guardián de la tundra de Wrangel (la segunda parte del 1; nuestro,
 * propuesto a Berón): la última población vivió en la isla Wrangel hasta hace ~4 000 años. Cuerpo de elefante alto de
 * hombros y caído hacia la grupa, cabeza alta en cúpula, orejas y cola pequeñas (menos piel que se hiele), la trompa y
 * los colmillos largos y curvados hacia dentro, y el pelo largo de guarda que cuelga como una falda.
 */
const MAMUT_W = W("Woolly_mammoth");
const MAMUT_PIEZAS: Pieza[] = [
  // La trompa: cinco tramos que bajan del hocico y se curvan al final (sale por +y de cada tramo).
  ...[0, 1, 2, 3, 4].map((i): Pieza => ({ id: `trompa-${i}`, padre: i ? `trompa-${i - 1}` : "hocico", rol: "adorno", en: i ? [0, 0.075, 0] : [0, -0.02, 0.04], reposo: i ? [i === 4 ? -0.5 : -0.08, 0, 0] : [2.7, 0, 0], centro: [0, 0.0375, 0], tam: [0.05 - i * 0.006, 0.075, 0.05 - i * 0.006], color: "pelo" })),
  // Los colmillos: dos tramos que salen hacia delante y abajo y suben curvándose hacia dentro.
  { id: "colmillo-0", padre: "craneo", rol: "colmillo", en: [0.04, -0.08, 0.06], reposo: [2.1, 0, 0.15], centro: [0, 0.07, 0], tam: [0.025, 0.14, 0.025], color: "colmillos", espejo: true },
  { id: "colmillo-1", padre: "colmillo-0-{l}", rol: "colmillo", en: [0, 0.14, 0], reposo: [-0.9, 0, -0.45], centro: [0, 0.07, 0], tam: [0.021, 0.14, 0.021], color: "colmillos", espejo: true },
];
const MT = 0.32;
const MU = 0.27;
export const MAMUT: Morfologia = {
  ...cuadrupedo({
    id: "mamut",
    nombre: "Mamut lanudo (guardián de la tundra del santuario 1)",
    latin: "Mammuthus primigenius",
    donde: "la tundra de la isla Wrangel, la segunda parte del santuario 1 (guardián)",
    largo: dato(5.5, supuesto(`nuestro: ~5,5 m de la frente a la grupa, de su alzada de 2,7–3,5 m (${MAMUT_W}) con la proporción del elefante asiático`)),
    cabeza: { craneo: { l: 0.15, w: 0.17, h: 0.24 }, hocico: { l: 0.05, w: 0.09, h: 0.08 }, mandibula: { l: 0.09, w: 0.08, h: 0.04 }, ojo: 0.012, ojoEn: [0.92, 0.1, 0.6], orejas: { tam: [0.05, 0.06, 0.012] } },
    cuello: { l: 0.06, w: 0.2, h: 0.24 },
    cuelloAlza: 0.15,
    toracica: { l: 0.3, w: 0.3, h: MT },
    lumbar: { l: 0.2, w: 0.28, h: MU },
    pelvis: { l: 0.1, w: 0.26, h: 0.24 },
    cola: [{ l: 0.06, w: 0.02, h: 0.02 }],
    delanteras: [0.14, 0.17, 0.16, 0.05],
    traseras: [0.2, 0.17, 0.06],
    grosorPata: 0.09,
    plantigrado: false,
    colaReposo: -0.9,
    piezas: MAMUT_PIEZAS,
    adornos: [
      // El pelo de guarda: hasta 90 cm en los flancos y el vientre (una falda), y la joroba de grasa de los hombros.
      { id: "falda-0", padre: "columna-0", en: [0.15, -MT / 2 - 0.04, 0], tam: [0.03, 0.16, 0.3], color: "falda", espejo: true },
      { id: "falda-1", padre: "columna-1", en: [0.14, -MU / 2 - 0.06, -0.1], tam: [0.03, 0.16, 0.2], color: "falda", espejo: true },
      { id: "falda-vientre", padre: "columna-0", en: [0, -MT / 2 - 0.03, -0.04], tam: [0.28, 0.1, 0.3], color: "falda" },
      { id: "joroba", padre: "columna-0", en: [0, MT / 2, 0.06], tam: [0.2, 0.08, 0.18], color: "pelo" },
    ],
    paleta: { pelo: 0x6a4a30, cabeza: 0x6a4a30, falda: 0x4e3622, hocico: 0x5a3e28, nariz: 0x2a1e14, mandibula: 0x5a3e28, pies: 0x3a2a1e, ojo: 0x120c08, parpado: 0x4e3622, boca: 0x3a2a2a, lengua: 0x8a5a5a, colmillos: 0xe8dcc0, brillo: 0xffffff },
    movimiento: {
      gestos: ["andar", "comer", "alerta", "calma"],
      pasoHz: dato(0.6, supuesto("nuestro: el paso lento de un elefante, ~0,6 pasos por segundo con cada pata")),
      marcha: dato("anda en paso lateral sobre sus patas como columnas, de 2 m de zancada", real(`${MAMUT_W}: una huella de 11 300 años con zancadas de 2 m`)),
      come: dato("pace hierbas y juncias de la estepa de mamut con la trompa; escarba la nieve con los colmillos y las patas", real(MAMUT_W)),
    },
    medidas: [
      med("los machos, 2,7–3,5 m a la cruz y 4–8 t; las hembras, 2,3–2,6 m y 2,8–4 t (Larramendi 2016)", real(MAMUT_W)),
      med("colmillos de 2,4–2,7 m (el mayor, 4,05 m), curvados hacia fuera, arriba y dentro", real(MAMUT_W)),
      med("orejas y cola pequeñas; pelo de guarda de hasta 90 cm en los flancos sobre una lana de 8 cm", real(MAMUT_W)),
      med("la última población, en la isla Wrangel, hasta hace ~4 000 años", real(`${MAMUT_W}; Vartanyan, Garutt y Sher 1993, Nature 362: 337–340`)),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  }),
  santuario: 1,
};

/**
 * K5: el lemming de collar (Dicrostonyx groenlandicus; la población de Wrangel, antes D. vinogradovi), emblema de la
 * tundra (nuestro, propuesto a Berón): el único roedor que se vuelve blanco en invierno, con la doble garra de cavar
 * nieve; la base de la tundra (de él viven el zorro, el búho nival, el armiño). Concienciar: el «suicidio en masa» es un
 * mito que filmó Disney en 1958 empujándolos por un barranco, y los inviernos templados rompen sus ciclos.
 */
const LEM_W = W("Northern_collared_lemming");
const LEM_ADW = "ADW, Dicrostonyx groenlandicus, https://animaldiversity.org/accounts/Dicrostonyx_groenlandicus/";
export const LEMMING_COLLAR: Morfologia = {
  ...cuadrupedo({
    id: "lemming-collar",
    nombre: "Lemming de collar (emblema de la tundra del santuario 1)",
    latin: "Dicrostonyx groenlandicus",
    donde: "la tundra de la isla Wrangel, la segunda parte del santuario 1 (emblema)",
    largo: dato(0.14, real(`${LEM_W}: ~14 cm y 1,5 cm de cola, ~40 g; ${LEM_ADW}: 100–157 mm`)),
    cabeza: { craneo: { l: 0.2, w: 0.24, h: 0.2 }, hocico: { l: 0.06, w: 0.12, h: 0.1 }, mandibula: { l: 0.18, w: 0.1, h: 0.045 }, ojo: 0.04, ojoEn: [0.93, 0.22, 0.5], orejas: { tam: [0.05, 0.05, 0.015] } },
    cuello: { l: 0.04, w: 0.22, h: 0.22 },
    cuelloAlza: 0.1,
    toracica: { l: 0.34, w: 0.36, h: 0.32 },
    lumbar: { l: 0.24, w: 0.34, h: 0.3 },
    pelvis: { l: 0.12, w: 0.3, h: 0.28 },
    cola: [{ l: 0.08, w: 0.04, h: 0.03 }],
    delanteras: [0.05, 0.06, 0.06, 0.05],
    traseras: [0.08, 0.07, 0.07],
    grosorPata: 0.06,
    plantigrado: true,
    adornos: [
      // La doble garra de invierno de las manos (los dedos III y IV), para romper la costra de nieve.
      ...[0, 1].map((i) => ({ id: `garra-doble-${i}`, padre: "mano-{l}", en: [(i - 0.5) * 0.02, -0.05, 0.02] as const, tam: [0.012, 0.012, 0.04] as const, color: "garras", espejo: true })),
    ],
    paleta: { pelo: 0xf2f0ea, cabeza: 0xf0eee6, hocico: 0xe8e4da, nariz: 0x2a2020, mandibula: 0xe8e4da, pies: 0xe0dcd2, ojo: 0x0a0806, parpado: 0xe8e4da, boca: 0x5a3030, lengua: 0xa05a60, garras: 0x6a6058, brillo: 0xffffff },
    movimiento: {
      gestos: ["andar", "correr", "comer", "alerta", "calma"],
      pasoHz: dato(4, supuesto("nuestro: el trote corto de un roedor de 40 g")),
      marcha: dato("corre a trotecillos por sus túneles bajo la nieve y por la tundra; cava con la doble garra", real(LEM_ADW)),
      come: dato("roe sauces y dríadas enanas, juncias y hierbas, también bajo la nieve", real(LEM_ADW)),
    },
    medidas: [
      med("el único roedor que se vuelve blanco entero en invierno", real(`${W("Dicrostonyx")}: «the only rodents known to do so»`)),
      med("en invierno, una doble garra en las manos para cavar la nieve y el hielo", real(LEM_ADW)),
      med("cría bajo la nieve en nidos de hierba: 19–21 días de gestación, 1–11 crías (3,4 de media) de ~3,8 g, destete a los 15–20 días", real(LEM_ADW)),
      med("el «suicidio en masa» es un mito: Disney lo filmó en 1958 (White Wilderness) empujándolos por un barranco", real(`${W("Lemming")}; ${W("White_Wilderness_(film)")}`)),
      med("columna en bloques; cara de cubos", BLOQUES),
      med("proporciones del cuerpo", PROP),
    ],
  }),
  santuario: 1,
};
