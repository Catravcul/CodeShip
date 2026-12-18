import { DRAGON } from "./dragon";
import { real, supuesto, type Morfologia, type V3 } from "./tipos";
import type { Pose } from "./gestos";
import { med, W } from "./santuario3-comun";
import type { Ancla, Escultura, Esfera, Membrana, P3, Pieza, Seccion, Tubo } from "../../domain/escultura";

/**
 * EL DRAGÓN DE HIELO, GUARDIÁN DEL POLO (Berón 2026-12-18: «agrégale el dragón de hielo (que se haga idéntico a la foto)
 * como guardián»; la foto: docs/design/referencias/dragon-hielo.jpg). El mismo cuerpo que el dragón del 3 (el mismo
 * esqueleto, los mismos gestos y el mismo vuelo: un cuadrúpedo de alas de murciélago sobre el volador real más grande,
 * dragon.ts), vestido como el de la foto: escamas blancas azuladas como escarcha, una corona de esquirlas de hielo que
 * le sale de la nuca hacia atrás y sigue en melena por el cuello, ojos que brillan cian y aliento de escarcha, carámbanos
 * colgando de la barbilla, del pecho y de los huesos de las alas, alas de membrana azul translúcida que se oscurece hacia
 * el cuerpo, una fila de púas por el lomo y la cola y garras de hielo. Que sea un dragón y de hielo, ficción; el hielo,
 * la escarcha y los carámbanos, como son de verdad (ver `medidas`).
 */
const BASE: Morfologia = (() => {
  const { aspecto: _nube, ...resto } = DRAGON;
  return resto;
})();

export const DRAGON_HIELO: Morfologia = {
  ...BASE,
  id: "dragon-hielo",
  nombre: "Dragón de hielo (guardián del polo)",
  latin: "Draco glacialis (ficción; el cuerpo del dragón del 3)",
  santuario: 1,
  donde: "alrededor del polo, fuera de la ventisca (guardián)",
  paleta: {
    ...DRAGON.paleta,
    pelo: 0xcfe3f0,
    cabeza: 0xd8eaf4,
    hocico: 0xd8eaf4,
    mandibula: 0xbcd6e6,
    pies: 0xa9c9de,
    ojo: 0x6ff6ff,
    parpado: 0xcfe3f0,
    boca: 0x123a58,
    lengua: 0x2a6a8a,
    escamas: 0xcfe3f0,
    membrana: 0x4f8fc8,
    cresta: 0xbfe8ff,
    cuerno: 0xe8f6ff,
    garras: 0x9fc6dc,
    vientre: 0xeef6fb,
    quilla: 0xd9ecf6,
  },
  medidas: [
    ...DRAGON.medidas.filter((m) => !m.que.startsWith("D149")),
    med("el de la foto de Berón: escamas blancas y azul hielo, corona y melena de esquirlas de hielo hacia atrás, ojos y aliento cian, carámbanos colgando de la barbilla, el pecho y las alas, alas de membrana azul translúcida, púas en el lomo y la cola", supuesto("nuestro, de la foto de Berón (docs/design/referencias/dragon-hielo.jpg)")),
    med("carámbanos: el agua que se derrite gotea y se vuelve a helar por fuera, en capas, y crecen en punta hacia abajo; de pocos cm a varios metros", real(`${W("Icicle")}; Maeno y Takahashi 1984, «Studies on icicles», Low Temperature Science A43`)),
    med("escarcha y cristales de hielo: el hielo Ih crece en prismas hexagonales y en agujas y láminas según la temperatura y la humedad (diagrama de Nakaya)", real(`${W("Ice_crystal")}; Libbrecht 2005, «The physics of snow crystals», Rep. Prog. Phys. 68: 855`)),
    med("el hielo glaciar se ve azul porque el agua absorbe el rojo (sobretono de la vibración O–H a ~698 nm): cuanto más grueso, más azul", real(`Braun y Smirnov 1993, «Why is water blue?», J. Chem. Educ. 70 (8): 612; ${W("Blue_ice_(glacial)")}`)),
    med("aliento de escarcha: el vapor del aliento se condensa y se hiela en cristales al salir al aire bajo cero (lo azul que brilla, ficción)", real(W("Ice_fog"))),
  ],
};

// ── Its sculpture (B8: continuous surfaces over its bones; domain/escultura.ts) ─────────────────────────────────────

const A = (hueso: string, x = 0, y = 0, z = 0): Ancla => ({ hueso, en: [x, y, z] });
const S = (u: number, a: number, b: number, o: { dy?: number; bajo?: number } = {}): Seccion => ({ u, a, b, ...o });
const tubo = (id: string, material: string, anclas: Ancla[], secciones: Seccion[], anillos: number, radial: number): Tubo => ({ id, tipo: "tubo", anclas, secciones, material, anillos, radial });
const esfera = (id: string, material: string, hueso: string, en: P3, r: P3): Esfera => ({ id, tipo: "esfera", hueso, en, r, material });
const norm = (v: P3): P3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
/**
 * A shard of ice: a faceted point (four faces, like a crystal's prism ending in its pyramid) along `dir` from `en`, on
 * one bone (rigid: drawn once in its frame).
 */
function esquirla(id: string, hueso: string, en: P3, dir: P3, largo: number, ancho: number, material = "hielo"): Tubo {
  const y = norm(dir);
  const fin: P3 = [en[0] + y[0] * largo, en[1] + y[1] * largo, en[2] + y[2] * largo];
  return tubo(id, material, [A(hueso, ...en), A(hueso, ...fin)], [S(0, ancho / 2, ancho * 0.36), S(0.55, ancho * 0.36, ancho * 0.26), S(1, 0, 0)], 3, 4);
}
const LADOS = [
  [-1, "izq"],
  [1, "der"],
] as const;
const COLA = [0.2, 0.18, 0.17, 0.16, 0.15, 0.13, 0.11, 0.1];
const h01 = (i: number, j: number): number => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function piezas(): Pieza[] {
  const P: Pieza[] = [];
  // The body: a deep chest under the wings (the flight muscle on its keel), narrowing to the hips.
  P.push(tubo("tronco", "escamas", [A("pelvis", 0, 0, -0.06), A("pelvis"), A("columna-1"), A("columna-0"), A("columna-0", 0, 0, 0.1), A("cuello", 0, 0, 0.04)], [S(0, 0.05, 0.05), S(0.2, 0.062, 0.066), S(0.5, 0.078, 0.084, { dy: -0.01 }), S(0.78, 0.086, 0.094, { dy: -0.014 }), S(1, 0.055, 0.06)], 22, 16));
  // The neck: long and thick, swan-curved (the photo's S), its scales in rows.
  P.push(tubo("cuello", "escamas", [A("columna-0", 0, 0.01, 0.1), A("cuello"), A("cuello", 0, 0, 0.19), A("cuello", 0, 0, 0.38), A("craneo", 0, 0, 0.02)], [S(0, 0.066, 0.072), S(0.2, 0.056, 0.062), S(0.6, 0.047, 0.052), S(1, 0.042, 0.048)], 18, 14));
  // The head: a long wedge, the brows ridged over the eyes, the snout flat underneath; the jaw shut under it.
  P.push(tubo("cabeza", "escamas", [A("craneo", 0, 0.004, -0.035), A("craneo", 0, 0.006, 0.05), A("craneo", 0, -0.006, 0.13), A("craneo", 0, -0.012, 0.205)], [S(0, 0.04, 0.044), S(0.26, 0.052, 0.05, { dy: 0.006 }), S(0.6, 0.038, 0.032, { bajo: 0.45 }), S(0.9, 0.024, 0.018, { bajo: 0.4 }), S(1, 0.014, 0.01, { bajo: 0.4 })], 16, 14));
  P.push(tubo("mandibula", "escamas", [A("mandibula", 0, 0, -0.01), A("mandibula", 0, -0.004, 0.09), A("mandibula", 0, -0.003, 0.175)], [S(0, 0.036, 0.016), S(0.5, 0.028, 0.013), S(1, 0.01, 0.006)], 12, 10));
  P.push(tubo("boca", "boca", [A("mandibula", 0, 0.004, 0.0), A("mandibula", 0, 0.004, 0.16)], [S(0, 0.022, 0.006), S(1, 0.006, 0.002)], 8, 8));
  // Brow ridges: a shard over each eye, pointing back.
  for (const [s, l] of LADOS) P.push(esquirla(`ceja-${l}`, "craneo", [s * 0.03, 0.032, 0.075], [s * 0.25, 0.35, -1], 0.07, 0.018));
  // The eyes: glowing ice-blue (the photo), the face's own eyes go over them (cara-expresiva.ts).
  for (const [s, l] of LADOS) P.push(esfera(`ojo-${l}`, "ojo", `ojo-${l}`, [s * 0.003, 0, 0], [0.008, 0.011, 0.014]));
  // The tail: long, tapering to a point, one tube down its eight segments.
  const colaAnclas = [A("pelvis", 0, 0, -0.03), ...COLA.map((l, i) => A(`cola-${i}`, 0, 0, -l))];
  P.push(tubo("cola", "escamas", colaAnclas, [S(0, 0.05, 0.05), S(0.15, 0.045, 0.044), S(0.4, 0.034, 0.032), S(0.7, 0.02, 0.019), S(0.92, 0.008, 0.008), S(1, 0, 0)], 40, 12));
  // The legs: strong forelegs, heavy thighs, clawed hands and feet of ice.
  for (const [s, l] of LADOS) {
    P.push(tubo(`brazo-${l}`, "escamas", [A(`escapula-${l}`, 0, 0.01, 0), A(`humero-${l}`), A(`radio-cubito-${l}`), A(`mano-${l}`), A(`mano-${l}`, 0, -0.045, 0.012)], [S(0, 0.04, 0.045), S(0.3, 0.03, 0.032), S(0.62, 0.021, 0.022), S(0.85, 0.02, 0.016), S(1, 0.026, 0.01)], 14, 10));
    P.push(tubo(`pata-${l}`, "escamas", [A(`femur-v-${l}`, 0, 0.02, 0), A(`tibia-v-${l}`), A(`pie-${l}`), A(`pie-${l}`, 0, -0.075, 0.012)], [S(0, 0.05, 0.056), S(0.35, 0.034, 0.036), S(0.7, 0.022, 0.02), S(1, 0.028, 0.01)], 14, 10));
    for (const q of [0, 1, 2, 3]) {
      P.push(tubo(`garra-mano-${q}-${l}`, "garras", [A(`garra-mano-${q}-${l}`), A(`garra-mano-${q}-${l}`, 0, -0.012, 0.03)], [S(0, 0.005, 0.005), S(1, 0, 0)], 4, 5));
      P.push(tubo(`garra-pie-${q}-${l}`, "garras", [A(`garra-pie-${q}-${l}`), A(`garra-pie-${q}-${l}`, 0, -0.014, 0.036)], [S(0, 0.006, 0.006), S(1, 0, 0)], 4, 5));
    }
    // The wings: the arm and forearm as one thick leading edge, three long fingers, the membrane between them and down to
    // the flank (the bat's: the photo's wing, its bones edged with ice).
    const x = (v: number) => s * v;
    P.push(tubo(`ala-hueso-${l}`, "escamas", [A(`ala-brazo-${l}`), A(`ala-antebrazo-${l}`), A(`ala-dedo-1-${l}`), A(`ala-dedo-1-${l}`, x(0.62))], [S(0, 0.026, 0.024), S(0.22, 0.02, 0.018), S(0.45, 0.016, 0.014), S(1, 0, 0)], 24, 8));
    for (const [i, lg] of [[2, 0.48], [3, 0.36]] as const) P.push(tubo(`ala-dedo-${i}-${l}`, "escamas", [A(`ala-dedo-${i}-${l}`), A(`ala-dedo-${i}-${l}`, x(lg))], [S(0, 0.012, 0.011), S(1, 0, 0)], 10, 6));
    const m = (id: string, borde: Ancla[], fuga: Ancla[]): Membrana => ({ id, tipo: "membrana", borde, fuga, material: "membrana", columnas: 12, filas: 5, bolsa: 0.03 });
    P.push(m(`membrana-1-${l}`, [A(`ala-dedo-1-${l}`), A(`ala-dedo-1-${l}`, x(0.62))], [A(`ala-dedo-2-${l}`), A(`ala-dedo-2-${l}`, x(0.48))]));
    P.push(m(`membrana-2-${l}`, [A(`ala-dedo-2-${l}`), A(`ala-dedo-2-${l}`, x(0.48))], [A(`ala-dedo-3-${l}`), A(`ala-dedo-3-${l}`, x(0.36))]));
    P.push(m(`membrana-3-${l}`, [A(`ala-brazo-${l}`), A(`ala-antebrazo-${l}`), A(`ala-dedo-3-${l}`), A(`ala-dedo-3-${l}`, x(0.36))], [A("columna-0", x(0.07), 0.02, 0.06), A("columna-1", x(0.06), 0.01, 0), A("pelvis", x(0.05), 0.01, -0.03), A("cola-0", x(0.02), 0, -0.12)]));
    // Spikes along the leading edge (the photo's wing bones are ridged with ice points, up and back).
    for (let k = 0; k < 4; k++) P.push(esquirla(`punta-antebrazo-${k}-${l}`, `ala-antebrazo-${l}`, [x(0.04 + k * 0.07), 0.012, 0], [x(0.3), 1, -0.6], 0.035 + 0.02 * h01(k, 3), 0.012));
    P.push(esquirla(`punta-codo-${l}`, `ala-antebrazo-${l}`, [0, 0.014, 0], [x(-0.2), 1, -0.4], 0.07, 0.018));
    // Crystals over the shoulder (the photo: a cluster of clear crystals on the chest and shoulder).
    for (let k = 0; k < 5; k++) P.push(esquirla(`cristal-hombro-${k}-${l}`, `escapula-${l}`, [x(0.015), 0.01 - k * 0.012, 0.02], [x(0.6 + 0.3 * h01(k, 1)), 0.8 - 0.25 * k, 0.4], 0.04 + 0.025 * h01(k, 2), 0.016));
  }
  // The crown: shards fanning back from the nape and the brows, the longest in the middle (the photo's spiky crown).
  for (let k = 0; k < 13; k++) {
    const t = -1.3 + (2.6 * k) / 12 + (h01(k, 8) - 0.5) * 0.18;
    const largo = (0.06 + 0.07 * Math.cos(t)) * (0.7 + 0.6 * h01(k, 4));
    const sube = 0.35 + 0.45 * Math.cos(t) + (h01(k, 9) - 0.5) * 0.3;
    P.push(esquirla(`corona-${k}`, "craneo", [Math.sin(t) * 0.036, 0.03 + 0.01 * Math.cos(t), -0.02 + 0.03 * h01(k, 7)], [Math.sin(t) * 0.8, sube, -1], largo, 0.016 + 0.008 * h01(k, 5)));
  }
  // The mane: rows of shards down the neck, over its top and sides, pointing back and out, shorter towards the body.
  for (let r = 0; r < 9; r++) {
    const zc = 0.36 - r * 0.042;
    const k = 1 - r / 12;
    for (const lado of [-1, -0.55, 0, 0.55, 1]) {
      const largo = (0.05 + 0.035 * h01(r, lado + 3)) * k * (lado === 0 ? 1.15 : 1);
      const j = h01(r * 5 + 1, lado * 7 + 3) - 0.5;
      P.push(esquirla(`melena-${r}-${lado}`, "cuello", [lado * 0.04, 0.034 + 0.014 * (1 - Math.abs(lado)), zc + j * 0.02], [lado * 0.85 + j * 0.3, 0.75 - 0.2 * Math.abs(lado) + j * 0.3, -0.9], largo, 0.018 * k + 0.006));
    }
  }
  // The back: a row of upright spikes, tilted back, and smaller ones each side.
  const lomo: [string, number, number, number][] = [
    ["columna-0", 0.085, 0.1, 6],
    ["columna-1", 0.065, 0.0, 3],
    ["pelvis", 0.055, -0.01, 2],
  ];
  for (const [hueso, top, z0, n] of lomo)
    for (let i = 0; i < n; i++) {
      P.push(esquirla(`lomo-${hueso}-${i}`, hueso, [0, top, z0 - i * 0.04], [0, 1, -0.55], 0.055 + 0.02 * h01(i, top * 100), 0.022));
      for (const s of [-1, 1]) P.push(esquirla(`lomo-${hueso}-${i}-${s}`, hueso, [s * 0.035, top - 0.012, z0 - i * 0.04 - 0.02], [s * 0.7, 0.8, -0.6], 0.03 + 0.012 * h01(i, s), 0.014));
    }
  // The tail's spikes: one up and one each side on every segment, shrinking to the tip (the photo's long spiked tail).
  COLA.forEach((lg, i) => {
    const w = 0.05 * (1 - i / COLA.length) + 0.012;
    for (const f of [0.3, 0.75]) {
      P.push(esquirla(`cola-${i}-${f}`, `cola-${i}`, [0, w * 0.85, -lg * f], [0, 1, -0.7], 0.012 + w * 0.75, 0.012 + w * 0.2));
      for (const s of [-1, 1]) P.push(esquirla(`cola-${i}-${f}-${s}`, `cola-${i}`, [s * w * 0.8, 0, -lg * f - 0.01], [s, 0.25, -0.6], 0.01 + w * 0.6, 0.01 + w * 0.15));
    }
  });
  return P;
}

export const ESCULTURA_DRAGON_HIELO: Escultura = {
  id: "dragon-hielo",
  piezas: piezas(),
  materiales: {
    escamas: { color: 0xd4e6f2, vientre: 0xf2f8fc, rugosidad: 0.32, textura: "escamas-hielo", brillo: 0.06 },
    membrana: { color: 0x5aa2d6, rugosidad: 0.25, textura: "membrana", dobleCara: true, opacidad: 0.72, brillo: 0.22 },
    hielo: { color: 0xbfe8ff, rugosidad: 0.08, opacidad: 0.86, brillo: 0.18 },
    carambano: { color: 0xdff5ff, rugosidad: 0.05, opacidad: 0.78, brillo: 0.12 },
    garras: { color: 0xa8d2ea, rugosidad: 0.15, brillo: 0.1 },
    ojo: { color: 0x7ff8ff, rugosidad: 0.1, brillo: 3 },
    boca: { color: 0x1a4c70, rugosidad: 0.4, brillo: 0.25 },
  },
  fuentes: [
    "nuestro: la forma y los colores, de la foto de Berón (docs/design/referencias/dragon-hielo.jpg)",
    `real: los carámbanos crecen en punta hacia abajo con el goteo que se hiela (${W("Icicle")}); los cristales de hielo, en prismas y agujas (${W("Ice_crystal")})`,
    "real: el hielo grueso se ve azul (Braun y Smirnov 1993, J. Chem. Educ. 70: 612)",
  ],
};

// ── Its fringe of icicles (the photo: long icicles hanging from the wings' bones and edges, the chin, neck and chest) ──

/**
 * A row of icicles: `n` of them from one point to the other (on the bones' frames), drawn straight DOWN in the world
 * whatever the pose (an icicle is a drip frozen as it falls: it always points to the ground; Maeno y Takahashi 1984).
 * Their length runs within `largo` (L), longer in the middle of the row (the photo's sagging fringe); `r`, the root's
 * radius (L).
 */
export interface FilaCarambanos {
  readonly id: string;
  readonly de: Ancla;
  readonly a: Ancla;
  readonly n: number;
  readonly largo: readonly [number, number];
  readonly r: number;
}

function fleco(): FilaCarambanos[] {
  const F: FilaCarambanos[] = [];
  const f = (id: string, de: Ancla, a: Ancla, n: number, largo: [number, number], r: number): void => void F.push({ id, de, a, n, largo, r });
  for (const [s, l] of LADOS) {
    const x = (v: number) => s * v;
    // Under the wing's leading bones and the first finger (the photo: thick icicles under the arm and the forearm).
    f(`brazo-${l}`, A(`ala-brazo-${l}`, x(0.02), -0.02, 0), A(`ala-brazo-${l}`, x(0.19), -0.018, 0), 6, [0.04, 0.1], 0.007);
    f(`antebrazo-${l}`, A(`ala-antebrazo-${l}`, x(0.02), -0.015, 0), A(`ala-antebrazo-${l}`, x(0.27), -0.012, 0), 8, [0.05, 0.14], 0.0065);
    f(`dedo-1-${l}`, A(`ala-dedo-1-${l}`, x(0.04), -0.008, 0), A(`ala-dedo-1-${l}`, x(0.55), -0.006, 0), 7, [0.03, 0.09], 0.005);
    // The membrane's free edges, finger tip to finger tip and the last finger to the flank: the long fringe.
    f(`borde-1-${l}`, A(`ala-dedo-1-${l}`, x(0.6)), A(`ala-dedo-2-${l}`, x(0.46)), 6, [0.04, 0.12], 0.005);
    f(`borde-2-${l}`, A(`ala-dedo-2-${l}`, x(0.46)), A(`ala-dedo-3-${l}`, x(0.34)), 6, [0.05, 0.14], 0.005);
    f(`borde-3-${l}`, A(`ala-dedo-3-${l}`, x(0.34)), A("columna-0", x(0.07), 0.02, 0.06), 12, [0.06, 0.2], 0.006);
    f(`borde-flanco-${l}`, A("columna-1", x(0.06), 0.01, 0), A("pelvis", x(0.05), 0.01, -0.03), 4, [0.04, 0.09], 0.006);
  }
  // The beard, the throat and the chest (the photo: a curtain of icicles under its jaw and down its neck).
  f("barba", A("mandibula", -0.02, -0.012, 0.03), A("mandibula", 0.02, -0.012, 0.12), 6, [0.04, 0.1], 0.006);
  f("garganta-izq", A("cuello", -0.03, -0.035, 0.04), A("cuello", -0.025, -0.03, 0.36), 7, [0.05, 0.13], 0.008);
  f("garganta-der", A("cuello", 0.03, -0.035, 0.06), A("cuello", 0.025, -0.03, 0.34), 7, [0.05, 0.13], 0.008);
  f("pecho", A("columna-0", -0.05, -0.08, 0.12), A("columna-0", 0.05, -0.085, -0.04), 8, [0.05, 0.14], 0.009);
  return F;
}

export const FLECO_DRAGON_HIELO: readonly FilaCarambanos[] = fleco();

/** The length of icicle `k` of a row (L): longer towards the middle, each its own (stable). */
export function largoCarambano(fila: FilaCarambanos, k: number): number {
  const u = fila.n === 1 ? 0.5 : k / (fila.n - 1);
  const medio = Math.sin(Math.PI * u);
  return fila.largo[0] + (fila.largo[1] - fila.largo[0]) * (0.45 * medio + 0.55 * h01(k, fila.id.length));
}

// ── Sitting, as in the photo ───────────────────────────────────────────────────────────────────────────────────────

/**
 * SENTADO COMO EN LA FOTO (Berón 2026-12-18, «idéntico a la foto»): el pecho alzado sobre las patas delanteras
 * plantadas, las traseras recogidas bajo el cuerpo, el cuello erguido con la cabeza adelante y abajo, las alas alzadas
 * hacia arriba y atrás medio abiertas (la membrana colgando entre los dedos, con su fleco de carámbanos) y la cola larga
 * tendida por el hielo, curvándose a un lado. Respira: el cuello y las alas se mecen y la punta de la cola se mueve.
 * Giros desde el reposo del esqueleto (dragon.ts), ajustados mirando la foto; nuestro.
 */
export function posePosadoDragonHielo(t: number): Pose {
  const giro: Record<string, V3> = {};
  const resp = Math.sin(2 * Math.PI * 0.12 * t);
  const ambos = (id: string, d: V3): void => {
    for (const [s, l] of LADOS) giro[`${id}-${l}`] = [d[0], s * d[1], s * d[2]];
  };
  giro["cuello"] = [-0.45 + 0.03 * resp, 0, 0];
  giro["craneo"] = [0.7 - 0.03 * resp, 0, 0];
  ambos("ala-brazo", [0, 0.6, 0.9 + 0.04 * resp]);
  ambos("ala-antebrazo", [0, -0.5, 0.3]);
  ambos("ala-dedo-1", [0, 0.3, 0]);
  ambos("ala-dedo-2", [0, 0.5, 0]);
  ambos("ala-dedo-3", [0, 0.7, 0]);
  ambos("humero", [-0.1, 0, 0]);
  ambos("radio-cubito", [0.3, 0, 0]);
  ambos("femur-v", [-0.9, 0, 0]);
  ambos("tibia-v", [0.9, 0, 0]);
  ambos("pie", [0.2, 0, 0]);
  const cola: V3[] = [[-0.25, 0, 0], [-0.25, 0.1, 0], [-0.2, 0.2, 0], [-0.2, 0.25, 0], [-0.2, 0.3, 0], [-0.2, 0.3, 0], [-0.15, 0.3, 0], [-0.15, 0.3, 0]];
  cola.forEach((d, i) => (giro[`cola-${i}`] = [d[0], d[1] + (i > 4 ? 0.08 * Math.sin(2 * Math.PI * 0.07 * t - i) : 0), d[2]]));
  return { giro, escala: {}, cuerpo: { y: 0, pitch: -0.2, roll: 0 } };
}
