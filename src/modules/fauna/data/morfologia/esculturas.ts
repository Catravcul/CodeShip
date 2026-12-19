import { contornoAbanico, contornoAleta, contornoSemilunar, type Ancla, type Escultura, type Esfera, type Lamina, type Membrana, type P3, type Pieza, type Seccion, type Tubo } from "../../domain/escultura";
import { ALA_QUETZAL } from "./guardianes";
import type { Pose } from "./gestos";

/**
 * B8 (Berón 2026-12-15: «¿los dinosaurios han sido hechos a detalle?»): LOS GUARDIANES Y EMBLEMAS DE LA SEGUNDA PARTE,
 * ESCULPIDOS. Encima de su esqueleto de la librería (guardianes.ts, el que mueven sus gestos y que miden las pruebas de
 * talla), cada uno lleva su escultura (domain/escultura.ts): superficies continuas por sus huesos, con la forma real de
 * su cráneo, sus aletas o sus alas, y sus materiales y texturas. Unidades: el largo L de cada uno; cada ancla, en el
 * marco de su hueso. Docs: docs/design/emblemas-y-protectores.md §Esculpidos (B8).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const A = (hueso: string, x = 0, y = 0, z = 0): Ancla => ({ hueso, en: [x, y, z] });
const S = (u: number, a: number, b: number, o: { dy?: number; bajo?: number } = {}): Seccion => ({ u, a, b, ...o });
const tubo = (id: string, material: string, anclas: Ancla[], secciones: Seccion[], anillos: number, radial: number, repite?: number): Tubo => ({ id, tipo: "tubo", anclas, secciones, material, anillos, radial, ...(repite ? { repite } : {}) });
const esfera = (id: string, material: string, hueso: string, en: P3, r: P3): Esfera => ({ id, tipo: "esfera", hueso, en, r, material });
const lamina = (id: string, material: string, hueso: string, en: P3, ejes: readonly [P3, P3], contorno: Lamina["contorno"], grosor: number): Lamina => ({ id, tipo: "lamina", hueso, en, ejes, contorno, grosor, material });
const LADOS = [
  [-1, "izq"],
  [1, "der"],
] as const;

// ── Quetzalcoatlus northropi (B2) ────────────────────────────────────────────────────────────────────────────────

const QZ = W("Quetzalcoatlus");
const AZ = W("Azhdarchidae");

function quetzal(): Pieza[] {
  const P: Pieza[] = [];
  // The trunk: short and deep (the notarium fused over the shoulders), the tail a stub. Its pycnofibres, a pale fuzz.
  P.push(
    tubo("tronco", "picnofibras", [A("cola-0", 0, 0, -0.03), A("cola-0"), A("pelvis"), A("columna-1"), A("columna-0"), A("columna-0", 0, 0, 0.06), A("cuello", 0, 0, 0.03)], [S(0, 0.002, 0.002), S(0.1, 0.008, 0.008), S(0.3, 0.028, 0.026), S(0.62, 0.034, 0.038, { dy: -0.004 }), S(0.86, 0.026, 0.028), S(1, 0.016, 0.018)], 22, 16, 2),
  );
  // The neck: ~3 m, rigid, of long vertebrae (one bone: it does not bend), thin, widening at the skull's joint.
  P.push(tubo("cuello", "picnofibras", [A("columna-0", 0, 0, 0.02), A("cuello"), A("cuello", 0, 0, 0.19), A("cuello", 0, 0, 0.38), A("craneo", 0, 0, 0.012)], [S(0, 0.02, 0.024), S(0.15, 0.014, 0.016), S(0.55, 0.011, 0.013), S(0.9, 0.012, 0.015), S(1, 0.013, 0.017)], 16, 12, 3));
  // The skull and its upper bill, one rigid loft: tall behind (under the crest), a long straight toothless bill to a
  // sharp point, its underside flat where the lower bill meets it.
  P.push(tubo("craneo", "piel-cabeza", [A("craneo", 0, 0, -0.022), A("craneo", 0, 0, 0.09), A("craneo", 0, 0, 0.33)], [S(0, 0.009, 0.012), S(0.07, 0.016, 0.026, { dy: 0.004 }), S(0.22, 0.015, 0.024, { dy: 0.003, bajo: 0.45 }), S(0.36, 0.012, 0.019, { bajo: 0.4 }), S(0.7, 0.006, 0.01, { bajo: 0.4 }), S(1, 0, 0, { bajo: 0.4 })], 20, 14));
  // The bill's keratin sheath over the front half (its colour, nuestro: horn).
  P.push(tubo("ranfoteca", "queratina", [A("craneo", 0, 0, 0.16), A("craneo", 0, 0, 0.332)], [S(0, 0.0128, 0.0186, { dy: 0.002, bajo: 0.5 }), S(0.3, 0.0099, 0.0142, { dy: 0.0015, bajo: 0.5 }), S(1, 0, 0, { bajo: 0.5 })], 12, 12));
  // The lower bill: as long as the upper, a thin blade, shut against it (drawn with the skull: the mouth stays shut).
  P.push(tubo("mandibula", "queratina", [A("craneo", 0, 0, 0.0), A("craneo", 0, 0, 0.328)], [S(0, 0.012, 0.007, { dy: -0.013 }), S(0.25, 0.0115, 0.0065, { dy: -0.0115 }), S(0.6, 0.007, 0.004, { dy: -0.0065 }), S(1, 0, 0, { dy: -0.001 })], 14, 10));
  // The low crest over the skull (Q. lawsoni's, over the nasoantorbital opening; nuestro for Q. northropi).
  P.push(lamina("cresta", "cresta", "craneo", [0, 0.012, 0.15], [[0, 0, -1], [0, 1, 0]], contornoAleta(0.19, 0.022, 0.5), 0.004));
  // Its eyes: small, high at the back of the skull, under the crest.
  for (const [s, l] of LADOS) P.push(esfera(`ojo-${l}`, "ojo", `ojo-${l}`, [s * 0.002, 0, 0], [0.005, 0.0065, 0.0065]));
  const W_ = ALA_QUETZAL;
  for (const [s, l] of LADOS) {
    const x = (v: number) => s * v;
    // The wing's leading edge: humerus, forearm, the long wing metacarpal and the wing finger, one tube tapering out.
    P.push(
      tubo(`brazo-${l}`, "picnofibras", [A(`ala-brazo-${l}`, 0, 0, 0.004), A(`ala-antebrazo-${l}`), A(`ala-dedo-1-${l}`), A(`ala-dedo-2-${l}`), A(`ala-dedo-2-${l}`, x(W_.dedo.l * 0.5)), A(`ala-dedo-2-${l}`, x(W_.dedo.l))], [S(0, 0.013, 0.011), S(0.1, 0.009, 0.008), S(0.27, 0.007, 0.006), S(0.43, 0.008, 0.007), S(0.46, 0.006, 0.005), S(0.75, 0.0035, 0.003), S(1, 0, 0)], 26, 8, 4),
    );
    // The pteroid: a rod from the wrist towards the shoulder, holding the propatagium in front of the arm.
    const pteroide = A(`ala-dedo-1-${l}`, x(-0.055), 0, 0.03);
    P.push(tubo(`pteroide-${l}`, "picnofibras", [A(`ala-dedo-1-${l}`), pteroide], [S(0, 0.004, 0.004), S(1, 0.0012, 0.0012)], 5, 6));
    P.push({ id: `propatagio-${l}`, tipo: "membrana", borde: [A(`ala-brazo-${l}`, 0, 0, 0.012), pteroide], fuga: [A(`ala-brazo-${l}`), A(`ala-dedo-1-${l}`)], material: "membrana", columnas: 6, filas: 3, bolsa: 0.02 } satisfies Membrana);
    // The brachiopatagium: from the leading edge back to the trailing edge, which runs from the wing finger's tip in
    // (concave, as the actinofibrils hold it) to the flank and the leg (nuestro: mid-shin, not the ankle, so the legs
    // trailing in flight do not stretch it into a triangle; Elgin et al. 2011 put it at the ankle).
    P.push({
      id: `ala-${l}`,
      tipo: "membrana",
      borde: [A(`ala-brazo-${l}`), A(`ala-antebrazo-${l}`), A(`ala-dedo-1-${l}`), A(`ala-dedo-2-${l}`), A(`ala-dedo-2-${l}`, x(W_.dedo.l * 0.5)), A(`ala-dedo-2-${l}`, x(W_.dedo.l))],
      fuga: [A(`tibia-v-${l}`, 0, -0.09, 0), A(`ala-antebrazo-${l}`, x(0.04), 0, -0.14), A(`ala-dedo-1-${l}`, x(0.06), 0, -0.12), A(`ala-dedo-2-${l}`, x(0.12), 0, -0.07), A(`ala-dedo-2-${l}`, x(0.28), 0, -0.025), A(`ala-dedo-2-${l}`, x(W_.dedo.l))],
      material: "membrana",
      columnas: 18,
      filas: 6,
      bolsa: 0.035,
    } satisfies Membrana);
    // The three small clawed fingers at the wrist (it walked on them, the wing folded).
    for (const i of [0, 1, 2]) P.push(tubo(`dedito-${i}-${l}`, "garras", [A(`dedito-${i}-${l}`), A(`dedito-${i}-${l}`, x(0.026))], [S(0, 0.0026, 0.0026), S(1, 0, 0)], 4, 6));
    // The hind legs: thigh, shin and the long foot (plantigrade), trailing in flight; the membrane ends at the ankle.
    P.push(tubo(`pata-${l}`, "picnofibras", [A(`femur-v-${l}`), A(`tibia-v-${l}`), A(`pie-${l}`), A(`pie-${l}`, 0, -0.05, 0.004)], [S(0, 0.011, 0.012), S(0.35, 0.007, 0.007), S(0.78, 0.0045, 0.0045), S(1, 0.002, 0.001)], 12, 8));
  }
  return P;
}

/**
 * Its flight pose, added to the dragon's (poseVueloDragon lowers the neck 0,42 rad): the head held nearly in line with
 * the neck, the bill a little down (the azhdarchids' «head-down» flight posture: Witton y Naish 2008), the mouth shut.
 */
export const GIROS_VUELO_QUETZAL: Readonly<Record<string, readonly [number, number, number]>> = {
  craneo: [-0.34, 0, 0],
};

export const ESCULTURA_QUETZAL: Escultura = {
  id: "quetzalcoatlus",
  piezas: quetzal(),
  materiales: {
    picnofibras: { color: 0xd6cfbd, vientre: 0xeae4d6, rugosidad: 0.95, textura: "picnofibras" },
    "piel-cabeza": { color: 0xcfc6b0, rugosidad: 0.8, textura: "picnofibras" },
    queratina: { color: 0xd9c48e, rugosidad: 0.45, textura: "queratina" },
    cresta: { color: 0xa44a36, rugosidad: 0.6 },
    ojo: { color: 0x1a1410, rugosidad: 0.15, brillo: 0.2 },
    membrana: { color: 0x7a5a48, rugosidad: 0.7, textura: "membrana", dobleCara: true, opacidad: 0.94 },
    garras: { color: 0x2a2018, rugosidad: 0.4 },
  },
  fuentes: [
    `real: pico largo y recto sin dientes, cráneo alto atrás con una cresta baja, cuello de ~3 m rígido de vértebras largas (Witton y Naish 2008, PLoS ONE 3(5): e2271; ${AZ})`,
    `real: ala de membrana (braquiopatagio) del cuarto dedo hasta el tobillo, el metacarpo largo, tres deditos con garra; el pteroide sostiene el propatagio delante del brazo (${W("Pterosaur")}; ${W("Pteroid")})`,
    `real: picnofibras, un pelo fino sobre el cuerpo (Yang et al. 2019, Nature Ecology & Evolution 3: 24–30); actinofibrillas en la membrana (${W("Pterosaur")})`,
    `nuestro: los colores (pelo claro de cigüeña, membrana parda, cresta roja); la cresta de Q. northropi, la de Q. lawsoni (${QZ})`,
  ],
};

// ── Ichthyotitan severnensis (B4) ────────────────────────────────────────────────────────────────────────────────

const ICH = W("Ichthyosauria");

/** Its eye's radius (L): 0,5 m across (nuestro: Temnodontosaurus, 9 m, had 26 cm: Motani, Rothschild y Wahl 1999, Nature 402: 747). */
export const OJO_ICHTHYOTITAN_R = 0.01;

function ichthyotitan(): Pieza[] {
  const P: Pieza[] = [];
  // One body, snout to tail fin: a long slender snout, the skull widening to the eyes, a deep fish-shaped trunk, a
  // narrow tail stock; the spine bends down into the tail fin's lower lobe (the ichthyosaurs' tail bend).
  P.push(
    tubo(
      "cuerpo",
      "piel",
      [A("hocico", 0, 0, 0.11), A("hocico", 0, 0, 0.05), A("craneo"), A("cuello"), A("columna-0"), A("columna-1"), A("cola-0"), A("cola-1"), A("cola-2"), A("cola-3"), A("cola-3", 0, 0, -0.05), A("cola-3", 0, -0.05, -0.085)],
      [S(0, 0.002, 0.002), S(0.02, 0.008, 0.008), S(0.1, 0.013, 0.014), S(0.2, 0.026, 0.03, { dy: 0.003 }), S(0.26, 0.038, 0.044), S(0.32, 0.052, 0.062), S(0.44, 0.066, 0.078, { dy: -0.004 }), S(0.58, 0.058, 0.066, { dy: -0.002 }), S(0.72, 0.034, 0.042), S(0.85, 0.016, 0.022), S(0.92, 0.01, 0.015), S(1, 0.003, 0.004)],
      44,
      20,
      4,
    ),
  );
  // The lower jaw, as long as the snout, shut under it (a line of mouth between them).
  P.push(tubo("mandibula", "piel", [A("craneo", 0, -0.036, 0), A("craneo", 0, -0.0185, 0.207)], [S(0, 0.024, 0.014), S(0.45, 0.012, 0.0072), S(1, 0.0015, 0.0015)], 12, 12));
  // Its big eyes, each in its bony sclerotic ring.
  for (const [s, l] of LADOS) {
    P.push(esfera(`ojo-${l}`, "ojo", `ojo-${l}`, [s * -0.005, -0.012, 0], [OJO_ICHTHYOTITAN_R * 0.6, OJO_ICHTHYOTITAN_R, OJO_ICHTHYOTITAN_R]));
    P.push(tubo(`anillo-${l}`, "anillo", [A(`ojo-${l}`, s * -0.008, -0.012, 0), A(`ojo-${l}`, s * 0.0015, -0.012, 0)], [S(0, OJO_ICHTHYOTITAN_R * 1.25, OJO_ICHTHYOTITAN_R * 1.25), S(1, OJO_ICHTHYOTITAN_R * 1.05, OJO_ICHTHYOTITAN_R * 1.05)], 3, 18));
  }
  // Four flippers (the front ones bigger), stiff paddles of many small bones: flat, rounded, swept back.
  for (const [s, l] of LADOS) {
    P.push(tubo(`aleta-${l}`, "aleta", [A(`humero-${l}`, s * -0.01), A(`radio-cubito-${l}`), A(`mano-${l}`), A(`mano-${l}`, s * 0.05, 0, -0.008), A(`mano-${l}`, s * 0.1, 0, -0.018)], [S(0, 0.024, 0.008), S(0.3, 0.028, 0.006), S(0.6, 0.022, 0.0045), S(0.85, 0.013, 0.003), S(1, 0.001, 0.001)], 14, 10));
    P.push(tubo(`aleta-trasera-${l}`, "aleta", [A(`aleta-trasera-${l}`, s * -0.01), A(`aleta-trasera-${l}`, s * 0.03, 0, -0.004), A(`aleta-trasera-${l}`, s * 0.07, 0, -0.012)], [S(0, 0.015, 0.006), S(0.4, 0.016, 0.004), S(1, 0.001, 0.001)], 9, 10));
  }
  // The dorsal fin, low and triangular, over the trunk's middle.
  P.push(lamina("dorsal", "aleta", "columna-1", [0, 0.045, 0.04], [[0, 0, -1], [0, 1, 0]], contornoAleta(0.1, 0.055, 0.62), 0.008));
  // The tail fin: vertical and lunate (a crescent), its lower lobe round the bent spine.
  P.push(lamina("caudal", "aleta", "cola-3", [0, 0, -0.04], [[0, 0, -1], [0, 1, 0]], contornoSemilunar(0.21, 0.075, 0.42, 0.5), 0.01));
  return P;
}

export const ESCULTURA_ICHTHYOTITAN: Escultura = {
  id: "ichthyotitan",
  piezas: ichthyotitan(),
  materiales: {
    piel: { color: 0x2c3640, vientre: 0xc4ccd0, rugosidad: 0.55, textura: "piel-lisa" },
    aleta: { color: 0x26303a, vientre: 0x8a949a, rugosidad: 0.55, textura: "piel-lisa" },
    ojo: { color: 0x0c1418, rugosidad: 0.1, brillo: 0.6 },
    anillo: { color: 0x4a545c, rugosidad: 0.5 },
  },
  fuentes: [
    `real: cuerpo de pez hondo, hocico largo y fino, cuatro aletas (las de delante, mayores), aleta dorsal y aleta caudal vertical semilunar con la columna doblada hacia el lóbulo de abajo (Motani 2005, Annu. Rev. Earth Planet. Sci. 33: 395–420; ${ICH})`,
    "real: ojos enormes con su anillo esclerótico de placas de hueso (Motani, Rothschild y Wahl 1999, Nature 402: 747); el tamaño del de Ichthyotitan, nuestro (50 cm)",
    "real: piel lisa, lomo oscuro y vientre claro (Lindgren et al. 2018, «Soft-tissue evidence for homeothermy and crypsis in a Jurassic ichthyosaur», Nature 564: 359–365)",
    "real: sin dientes de adulto, como Shonisaurus (Lomax et al. 2024, PLOS ONE 19(4): e0300289: solo se conocen dos surangulares; nuestro, el resto)",
  ],
};

// ── La paloma bravía (B1) ────────────────────────────────────────────────────────────────────────────────────────

const RD = W("Rock_dove");

function paloma(): Pieza[] {
  const P: Pieza[] = [];
  // The plump body, tail to breast.
  P.push(tubo("cuerpo", "plumas", [A("cola", 0, 0, -0.03), A("pelvis"), A("columna-1"), A("columna-0"), A("columna-0", 0, 0, 0.1)], [S(0, 0.022, 0.012), S(0.15, 0.05, 0.04), S(0.42, 0.078, 0.075, { dy: -0.008 }), S(0.72, 0.086, 0.094, { dy: -0.018 }), S(1, 0.055, 0.062, { dy: -0.01 })], 18, 18, 2));
  // The neck and upper breast: green and purple, iridescent (thin films in its feathers' barbules: Yin et al. 2006).
  P.push(tubo("cuello", "cuello", [A("columna-0", 0, 0, 0.04), A("cuello"), A("cuello-1"), A("craneo", 0, 0, 0.03)], [S(0, 0.07, 0.07, { dy: -0.01 }), S(0.4, 0.05, 0.052), S(0.8, 0.04, 0.042), S(1, 0.034, 0.036)], 12, 16));
  // The small round head; the bill short and dark with its white cere at the base.
  P.push(tubo("cabeza", "cabeza", [A("craneo", 0, 0, 0.0), A("craneo", 0, 0, 0.1)], [S(0, 0.026, 0.028), S(0.15, 0.037, 0.039), S(0.5, 0.042, 0.044, { dy: 0.004 }), S(0.85, 0.03, 0.03), S(1, 0.012, 0.012)], 12, 16));
  P.push(tubo("pico", "pico", [A("pico", 0, 0, -0.004), A("pico", 0, 0, 0.055)], [S(0, 0.009, 0.009), S(0.5, 0.006, 0.0065, { bajo: 0.8 }), S(1, 0.0015, 0.002, { dy: -0.003 })], 8, 10));
  P.push(esfera("cera", "cera", "pico", [0, 0.006, 0.012], [0.0095, 0.006, 0.013]));
  for (const [s, l] of LADOS) {
    // Its orange eye with the black pupil.
    P.push(esfera(`ojo-${l}`, "ojo", `ojo-${l}`, [s * 0.003, 0, 0], [0.006, 0.0105, 0.0105]));
    P.push(esfera(`pupila-${l}`, "pupila", `ojo-${l}`, [s * 0.0085, 0, 0], [0.0012, 0.0045, 0.0045]));
    // The folded wing along the flank, its coverts with the two black bars, its primaries darker, crossed over the rump.
    const x = (v: number) => s * v;
    P.push({ ...tubo(`ala-${l}`, "ala", [A("columna-0", x(0.07), 0.03, 0.095), A("columna-0", x(0.084), 0.022, 0.0), A("columna-1", x(0.075), 0.024, -0.03), A("pelvis", x(0.048), 0.026, -0.04), A("cola", x(0.016), 0.02, -0.13)], [S(0, 0.012, 0.03), S(0.15, 0.016, 0.05), S(0.45, 0.014, 0.048), S(0.75, 0.008, 0.026), S(1, 0.002, 0.004)], 16, 10), ala: "plegada" });
    // In flight, the spread wing on the arm's bones (Berón 2026-12-17: «las palomas no están usando las alas para volar»):
    // the leading edge along humerus, forearm and hand, the primaries reaching ~1,9 hand-lengths past the wrist to a
    // pointed tip, the trailing edge the secondaries' and primaries' (the rock dove's wing: 0,14/0,16/0,09 m bones, chord
    // 0,2/0,2/0,15 m: santuario3-aves.ts; its pointed tip: Wikipedia, «Rock dove»).
    P.push({
      id: `ala-abierta-${l}`,
      tipo: "membrana",
      borde: [A(`humero-${l}`, 0, 0.004, 0.012), A(`radio-cubito-${l}`, 0, 0.004, 0.014), A(`mano-${l}`, 0, 0.003, 0.01), A(`mano-${l}`, s * 0.09, 0.002, 0.004), A(`mano-${l}`, s * 0.2, 0, -0.05)],
      fuga: [A(`humero-${l}`, 0, 0, -0.09), A(`radio-cubito-${l}`, 0, 0, -0.13), A(`mano-${l}`, 0, 0, -0.13), A(`mano-${l}`, s * 0.1, 0, -0.12), A(`mano-${l}`, s * 0.19, 0, -0.07)],
      material: "ala",
      columnas: 12,
      filas: 3,
      bolsa: 0.04,
      ala: "abierta",
    } satisfies Membrana);
    // Its red legs: the short bare shank, the toes (three forward, one back) and their dark claws.
    P.push(tubo(`pata-${l}`, "patas", [A(`tibia-v-${l}`, 0, -0.03), A(`pie-${l}`), A(`pie-${l}`, 0, -0.068)], [S(0, 0.012, 0.012), S(0.35, 0.0075, 0.0075), S(1, 0.0065, 0.006)], 8, 8));
    for (const d of ["dedo-0", "dedo-1", "dedo-2", "hallux"]) {
      const lg = d === "dedo-1" ? 0.06 : d === "hallux" ? -0.036 : 0.048;
      P.push(tubo(`${d}-${l}`, "patas", [A(`${d}-${l}`), A(`${d}-${l}`, 0, 0, lg)], [S(0, 0.0055, 0.004), S(0.85, 0.0035, 0.003), S(1, 0.0015, 0.0015)], 5, 6));
    }
  }
  // The tail: a fan of twelve grey feathers with the black band at its end.
  P.push(lamina("cola", "cola", "cola", [0, 0.004, 0], [[0, 0, -1], [1, 0, 0]], contornoAbanico(0.135, 0.075, 0.5), 0.006));
  return P;
}

/**
 * Standing at rest (on the island's shore): the library's «calma» holds a dove's neck low and forward; a rock dove at
 * rest stands with its neck up and its head level over its breast (nuestro, from photographs of the species).
 */
export const GIROS_PALOMA_POSADA: Readonly<Record<string, readonly [number, number, number]>> = {
  cuello: [-0.55, 0, 0],
  "cuello-1": [-0.25, 0, 0],
  craneo: [0.75, 0, 0],
};

/** A pose with some turns added (from rest, rad). */
export function conGiros(p: Pose, giros: Readonly<Record<string, readonly [number, number, number]>>): Pose {
  const giro: Record<string, [number, number, number]> = { ...(p.giro as Record<string, [number, number, number]>) };
  for (const [id, d] of Object.entries(giros)) {
    const g = giro[id] ?? [0, 0, 0];
    giro[id] = [g[0] + d[0], g[1] + d[1], g[2] + d[2]];
  }
  return { ...p, giro };
}

export const ESCULTURA_PALOMA: Escultura = {
  id: "paloma-bravia",
  piezas: paloma(),
  materiales: {
    plumas: { color: 0x8a94a4, vientre: 0x9ca4b0, rugosidad: 0.9, textura: "plumas" },
    cuello: { color: 0x6f9a88, rugosidad: 0.5, textura: "plumas", iridiscencia: 0.8 },
    cabeza: { color: 0x6a7282, rugosidad: 0.85, textura: "plumas" },
    pico: { color: 0x2a2a2e, rugosidad: 0.4 },
    cera: { color: 0xe6e2da, rugosidad: 0.7 },
    ojo: { color: 0xe07020, rugosidad: 0.15, brillo: 0.15 },
    pupila: { color: 0x050505, rugosidad: 0.1 },
    ala: { color: 0xa9b1bd, rugosidad: 0.85, textura: "plumas", dobleCara: true, bandas: { en: [0.34, 0.5], ancho: 0.055, color: 0x1c1c20 }, punta: { desde: 0.66, color: 0x4e545e } },
    cola: { color: 0x7a8290, rugosidad: 0.85, textura: "plumas", bandas: { en: [0.88], ancho: 0.11, color: 0x1c1c20 }, dobleCara: true },
    patas: { color: 0xc83c3c, rugosidad: 0.6, textura: "escamas-patas" },
  },
  fuentes: [
    `real: gris azulado, el cuello verde y morado iridiscente, dos barras negras en cada ala, las primarias más oscuras, banda negra al final de la cola, iris naranja, pico oscuro con la cera blanca y patas rojas (${RD})`,
    "real: el brillo del cuello es estructural, de películas finas en las bárbulas (Yin et al. 2006, «Iridescence in the neck feathers of domestic pigeons», Physical Review E 74: 051916)",
  ],
};

// ── El pez borrón (B3) ───────────────────────────────────────────────────────────────────────────────────────────

const BL = W("Psychrolutes_marcidus");

function borron(): Pieza[] {
  const P: Pieza[] = [];
  // As it is in its water: a big rounded head (almost half of it) that runs into a tapering tadpole body and a thin tail;
  // no sag (the «ugly» face is its flesh collapsing out of the water).
  P.push(
    tubo("cuerpo", "piel", [A("cabeza", 0, -0.025, 0.425), A("cabeza", 0, -0.025, 0.32), A("cabeza", 0, -0.02, 0.2), A("cabeza", 0, -0.012, 0.08), A("segmento-0", 0, 0, -0.05), A("segmento-1"), A("segmento-2"), A("segmento-3"), A("segmento-3", 0, 0, -0.08)], [S(0, 0, 0), S(0.012, 0.085, 0.065), S(0.03, 0.13, 0.1), S(0.06, 0.165, 0.13), S(0.13, 0.2, 0.16), S(0.3, 0.215, 0.18), S(0.48, 0.15, 0.135), S(0.66, 0.08, 0.085), S(0.86, 0.036, 0.045), S(1, 0.012, 0.022)], 44, 20, 2),
  );
  // Its wide mouth, the lips a little down at the corners.
  P.push(tubo("labios", "labios", [A("cabeza", -0.12, -0.09, 0.37), A("cabeza", -0.065, -0.068, 0.415), A("cabeza", 0, -0.06, 0.432), A("cabeza", 0.065, -0.068, 0.415), A("cabeza", 0.12, -0.09, 0.37)], [S(0, 0.005, 0.005), S(0.15, 0.012, 0.013), S(0.5, 0.014, 0.016), S(0.85, 0.012, 0.013), S(1, 0.005, 0.005)], 14, 8));
  for (const [s, l] of LADOS) {
    // Its eyes: big and dark (it lives where little light reaches), on the head's sides.
    P.push(esfera(`ojo-${l}`, "ojo", `ojo-${l}`, [s * -0.006, 0, 0], [0.02, 0.03, 0.032]));
    // The broad pectoral fans it hovers with, and the small pelvic ones under them.
    P.push(lamina(`pectoral-${l}`, "aleta", `pectoral-ancha-${l}`, [s * -0.12, 0.0, -0.02], [[s, 0, -0.35], [0, 0.25, 1]], contornoAbanico(0.17, 0.16, 0.45), 0.006));
  }
  // A low dorsal fin hidden in its skin, and the small rounded tail fin.
  P.push(lamina("dorsal", "aleta", "segmento-1", [0, 0.085, 0.02], [[0, 0, -1], [0, 1, 0]], contornoAleta(0.22, 0.035, 0.5), 0.006));
  P.push(lamina("caudal", "aleta", "segmento-3", [0, 0, -0.07], [[0, 0, -1], [0, 1, 0]], contornoAbanico(0.1, 0.11, 0.3), 0.006));
  return P;
}

export const ESCULTURA_BORRON: Escultura = {
  id: "pez-borron",
  piezas: borron(),
  materiales: {
    piel: { color: 0xd8aea6, vientre: 0xe6c6bc, rugosidad: 0.4, textura: "piel-suelta" },
    labios: { color: 0xb07c78, rugosidad: 0.4, textura: "piel-suelta" },
    aleta: { color: 0xc9a09a, rugosidad: 0.4, textura: "piel-suelta", opacidad: 0.75, dobleCara: true },
    ojo: { color: 0x1a1c26, rugosidad: 0.08, brillo: 0.3 },
  },
  fuentes: [
    `real: en su agua, un pez de cabeza grande y cuerpo de renacuajo, piel suelta y carne gelatinosa algo más ligera que el agua, rosada y gris; aletas pectorales anchas; la cara de «el animal más feo» es la de su carne deshecha fuera del agua (${BL})`,
    "real: los psicrolútidos tienen ojos grandes y oscuros y la boca ancha (Nelson 2006, «Fishes of the World», Psychrolutidae)",
  ],
};

/** The four sculptures by species id. */
export const ESCULTURAS: Readonly<Record<string, Escultura>> = {
  quetzalcoatlus: ESCULTURA_QUETZAL,
  ichthyotitan: ESCULTURA_ICHTHYOTITAN,
  "paloma-bravia": ESCULTURA_PALOMA,
  "pez-borron": ESCULTURA_BORRON,
};
