import { contornoAleta, type Ancla, type Escultura, type Esfera, type Lamina, type P2, type P3, type Pieza, type Seccion, type Tubo } from "../../domain/escultura";
import { SOMNIOSUS_HUMANO } from "./criatura-humana";
import { ESCULTURAS } from "./esculturas";
import { ESCULTURA_DEINOTERIO, ESCULTURA_PANGOLIN } from "./esculturas-sabana";
import { ESCULTURA_LIMULO } from "./esculturas-limulo";
import type { Hueso, Morfologia } from "./tipos";

/**
 * H10 (Berón 2026-12-15: «los tiburones parecen peces genéricos»: cuerpo robusto, cabeza, boca, dientes) y H9 (el
 * tiburón en forma humana): EL TIBURÓN DE GROENLANDIA ESCULPIDO (B8, domain/escultura.ts), en su forma de animal y en
 * la humana, sobre sus esqueletos de la librería (santuario2-mas.ts, criatura-humana.ts):
 * - el cuerpo fusiforme, grueso y cilíndrico, de una pieza del hocico a la cola;
 * - la cabeza ancha con el hocico corto y redondo; la boca por debajo (subterminal), con las filas de dientes: arriba
 *   finos y puntiagudos, abajo anchos y cuadrados, con la cúspide torcida (una sierra continua);
 * - los ojos pequeños y pálidos con el copépodo colgando; las cinco hendiduras branquiales, pequeñas;
 * - las dos dorsales pequeñas y sin espinas, sin aleta anal; las pectorales, las pélvicas y la caudal con su lóbulo
 *   de arriba más largo.
 * Unidades: el largo L de cada uno (la forma humana, a la escala de su esqueleto: se lee de sus huesos).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const A = (hueso: string, x = 0, y = 0, z = 0): Ancla => ({ hueso, en: [x, y, z] });
const S = (u: number, a: number, b: number, o: { dy?: number; bajo?: number } = {}): Seccion => ({ u, a, b, ...o });
const tubo = (id: string, material: string, anclas: Ancla[], secciones: Seccion[], anillos: number, radial: number, repite?: number): Tubo => ({ id, tipo: "tubo", anclas, secciones, material, anillos, radial, ...(repite ? { repite } : {}) });
const esfera = (id: string, material: string, hueso: string, en: P3, r: P3): Esfera => ({ id, tipo: "esfera", hueso, en, r, material });
const lamina = (id: string, material: string, hueso: string, en: P3, ejes: readonly [P3, P3], contorno: readonly P2[], grosor: number): Lamina => ({ id, tipo: "lamina", hueso, en, ejes, contorno, grosor, material });
const LADOS = [
  [-1, "izq"],
  [1, "der"],
] as const;
const unit = (v: P3): P3 => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** El diente de abajo: una cuchilla cuadrada con la cúspide torcida hacia fuera (Compagno 1984). */
const DIENTE_ABAJO = (w: number, h: number, s: number): P2[] => [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.55], [s * w * 0.15, h], [-w / 2, h * 0.6]];
/** La caudal de un tiburón dormilón: el lóbulo de arriba largo, el de abajo moderado, la escotadura entre ellos (x atrás, y arriba). */
const CAUDAL = (l: number): P2[] => [[0, 0.18 * l], [0.35 * l, 0.42 * l], [0.75 * l, 0.68 * l], [1.0 * l, 0.75 * l], [0.85 * l, 0.5 * l], [0.62 * l, 0.22 * l], [0.5 * l, 0.06 * l], [0.62 * l, -0.22 * l], [0.5 * l, -0.32 * l], [0.25 * l, -0.2 * l], [0, -0.14 * l]];

const MATERIALES: Escultura["materiales"] = {
  piel: { color: 0x5c5b57, vientre: 0x77746c, rugosidad: 0.7, textura: "piel-lisa" },
  aleta: { color: 0x4f4e4a, vientre: 0x67645c, rugosidad: 0.7, textura: "piel-lisa", dobleCara: true },
  boca: { color: 0x2a1a1a, rugosidad: 0.6 },
  encia: { color: 0x8a5a5a, rugosidad: 0.5 },
  diente: { color: 0xf0eadc, rugosidad: 0.3, brillo: 0.2 },
  ojo: { color: 0x9ab8c2, rugosidad: 0.1, brillo: 0.5 },
  pupila: { color: 0x101418, rugosidad: 0.1 },
  copepodo: { color: 0xe8e0c0, rugosidad: 0.6 },
  branquia: { color: 0x2c2826, rugosidad: 0.8 },
};
const FUENTES = [
  `real: grueso y pesado, el hocico corto y redondo, los ojos pequeños, las cinco aberturas branquiales muy pequeñas para su tamaño; los dientes de arriba finos y puntiagudos, sin sierra; los de abajo anchos, cuadrados y entrelazados (${W("Greenland_shark")})`,
  "real: dos dorsales pequeñas sin espinas, sin aleta anal; la boca por debajo del hocico; el lóbulo de abajo de la caudal, desarrollado (Compagno 1984, FAO Species Catalogue vol. 4, Sharks of the World, Squaliformes: Somniosidae)",
  "real: muchos llevan colgado de la córnea el copépodo Ommatokoita elongata (Borucinska et al. 1998, Journal of Fish Diseases 21: 415–422)",
  "nuestro: los dientes, más grandes de lo real (unos 5 cm en 6,4 m) para que se vean; el color, gris pardo uniforme",
];

// ── El animal (santuario2-mas.ts, el esqueleto de `pez`) ────────────────────────────────────────────────────────

function somniosus(): Pieza[] {
  const P: Pieza[] = [];
  // One body, snout to the tail's base: a short rounded snout, the broad head, a thick cylindrical trunk (deepest a
  // third of the way back), tapering to a stout tail stock.
  const segs = Array.from({ length: 8 }, (_, j) => A(`segmento-${j}`, 0, 0, -0.03));
  P.push(
    tubo("cuerpo", "piel", [A("cabeza", 0, 0.004, 0.172), A("cabeza", 0, 0.002, 0.14), A("cabeza", 0, 0, 0.08), A("cabeza"), ...segs, A("segmento-7", 0, 0, -0.1)],
      [S(0, 0.004, 0.003), S(0.015, 0.03, 0.024, { bajo: 0.7 }), S(0.05, 0.05, 0.04, { bajo: 0.75 }), S(0.11, 0.066, 0.056, { bajo: 0.85 }), S(0.2, 0.076, 0.072), S(0.34, 0.084, 0.082), S(0.5, 0.078, 0.076), S(0.66, 0.06, 0.062), S(0.82, 0.036, 0.046), S(0.94, 0.02, 0.03), S(1, 0.014, 0.024)], 46, 20, 3),
  );
  // The lower jaw under the head (it opens with «comer»), and the dark mouth between.
  P.push(tubo("mandibula", "piel", [A("mandibula", 0, -0.006, -0.03), A("mandibula", 0, -0.004, 0.05), A("mandibula", 0, -0.002, 0.088)], [S(0, 0.05, 0.014), S(0.6, 0.044, 0.012), S(1, 0.03, 0.008)], 10, 14));
  const arco = (x: number): number => 0.112 - 9 * x * x;
  P.push(tubo("boca", "boca", [-0.05, -0.025, 0, 0.025, 0.05].map((x) => A("cabeza", x, -0.05, arco(x) - 0.005)), [S(0, 0.004, 0.004), S(0.5, 0.008, 0.008), S(1, 0.004, 0.004)], 14, 8));
  for (let k = 0; k < 11; k++) {
    const x = -0.045 + 0.009 * k;
    // Above, thin and pointed; below (on the jaw), broad and square with the cusp bent out.
    P.push(tubo(`diente-sup-${k}`, "diente", [A("cabeza", x, -0.049, arco(x)), A("cabeza", x, -0.06, arco(x) + 0.001)], [S(0, 0.0028, 0.002), S(1, 0, 0)], 3, 6));
    P.push(lamina(`diente-inf-${k}`, "diente", "mandibula", [x, 0.0, arco(x) - 0.02 - 0.004], [[1, 0, 0], [0, 1, 0]], DIENTE_ABAJO(0.008, 0.009, x < 0 ? -1 : 1), 0.0015));
  }
  for (const [s, l] of LADOS) {
    P.push(esfera(`ojo-${l}`, "ojo", `ojo-${l}`, [s * 0.004, 0, 0], [0.004, 0.0075, 0.0085]));
    P.push(esfera(`pupila-${l}`, "pupila", `ojo-${l}`, [s * 0.0075, 0, 0.001], [0.001, 0.0035, 0.0035]));
    P.push(tubo(`copepodo-${l}`, "copepodo", [A(`ojo-${l}`, s * 0.008, -0.002, 0.003), A(`ojo-${l}`, s * 0.01, -0.016, 0.0), A(`ojo-${l}`, s * 0.009, -0.03, -0.004)], [S(0, 0.0025, 0.0025), S(0.5, 0.002, 0.002), S(1, 0.0012, 0.0012)], 6, 6));
    // Five small gill slits behind the head, before the pectorals.
    for (let g = 0; g < 5; g++) {
      const z = 0.035 - 0.014 * g;
      P.push(tubo(`branquia-${g}-${l}`, "branquia", [A("segmento-0", s * 0.073, -0.03, z), A("segmento-0", s * 0.078, -0.005, z - 0.002), A("segmento-0", s * 0.076, 0.018, z - 0.004)], [S(0, 0.001, 0.001), S(0.5, 0.0035, 0.0022), S(1, 0.001, 0.001)], 5, 6));
    }
    // The pectorals: small, rounded, swept back (in the fin's own frame: x out, z forward).
    P.push(lamina(`pectoral-${l}`, "aleta", `pectoral-${l}`, [s * -0.005, 0, 0.012], [[0, 0, -1], [s, 0, 0]], contornoAleta(0.075, 0.085, 0.7), 0.005));
    // The pelvic fins, small, under the rear of the trunk.
    P.push(lamina(`pelvica-${l}`, "aleta", "segmento-5", [s * 0.03, -0.03, 0.03], [[0, 0, -1], unit([s, -0.6, 0])], contornoAleta(0.06, 0.04, 0.7), 0.004));
  }
  // Two small dorsal fins without spines (and no anal fin).
  P.push(lamina("dorsal-1", "aleta", "segmento-3", [0, 0.045, 0.0], [[0, 0, -1], [0, 1, 0]], contornoAleta(0.08, 0.04, 0.68), 0.005));
  P.push(lamina("dorsal-2", "aleta", "segmento-5", [0, 0.035, -0.03], [[0, 0, -1], [0, 1, 0]], contornoAleta(0.07, 0.035, 0.68), 0.005));
  // The tail fin: the upper lobe long, the lower one well developed.
  P.push(lamina("caudal", "aleta", "aleta-caudal", [0, 0, 0.005], [[0, 0, -1], [0, 1, 0]], CAUDAL(0.15), 0.006));
  return P;
}

export const ESCULTURA_SOMNIOSUS: Escultura = { id: "somniosus", piezas: somniosus(), materiales: MATERIALES, fuentes: FUENTES };

// ── La forma humana (criatura-humana.ts, H9): se lee de las medidas de sus huesos ───────────────────────────────────

function somniosusHumano(m: Morfologia): Pieza[] {
  const by = new Map(m.esqueleto.map((h) => [h.id, h]));
  const H = (id: string): Hueso => {
    const h = by.get(id);
    if (!h) throw new Error(`${m.id}: falta ${id}`);
    return h;
  };
  const T = H("mesotorax").tam;
  const C = H("cabeza").tam;
  const N = H("cuello").tam;
  const ab = H("abdomen-0").tam;
  const P: Pieza[] = [];
  // The trunk, upright (x right, y the back, z up in its bones): thick and robust, deepest at the belly, up to the neck.
  P.push(
    tubo("tronco", "piel", [A("abdomen-0", 0, 0, -ab[2] * 0.9), A("metatorax", 0, 0, -T[2] * 0.6), A("mesotorax", 0, 0, -T[2] * 0.2), A("mesotorax", 0, 0, T[2] * 0.3), A("protorax", 0, 0, T[2] * 0.55), A("protorax", 0, 0, T[2] * 0.95), A("cuello", 0, 0, N[2] * 0.35), A("cuello", 0, 0, N[2] * 0.6)],
      [S(0, T[0] * 0.38, T[1] * 0.42), S(0.1, T[0] * 0.5, T[1] * 0.55), S(0.35, T[0] * 0.58, T[1] * 0.64), S(0.6, T[0] * 0.58, T[1] * 0.62), S(0.78, T[0] * 0.54, T[1] * 0.56), S(0.9, N[0] * 0.62, N[1] * 0.66), S(1, N[0] * 0.55, N[1] * 0.6)], 30, 20, 1),
  );
  // The big head (y up, z forward): broad behind, the short rounded snout in front, flat underneath.
  P.push(
    tubo("cabeza", "piel", [A("cabeza", 0, -0.004, -C[2] * 0.32), A("cabeza", 0, 0, -C[2] * 0.1), A("cabeza", 0, 0.004, C[2] * 0.4), A("cabeza", 0, 0.006, C[2] * 0.95), A("cabeza", 0, 0.008, C[2] * 1.24)],
      [S(0, C[0] * 0.18, C[1] * 0.2), S(0.08, C[0] * 0.38, C[1] * 0.42), S(0.25, C[0] * 0.52, C[1] * 0.56, { bajo: 0.85 }), S(0.55, C[0] * 0.5, C[1] * 0.5, { bajo: 0.7 }), S(0.82, C[0] * 0.38, C[1] * 0.38, { bajo: 0.6 }), S(0.95, C[0] * 0.22, C[1] * 0.22, { bajo: 0.6 }), S(1, C[0] * 0.03, C[1] * 0.03)], 22, 20),
  );
  // The mouth under the snout, open a little: the lower jaw, the dark gap, the gums and the rows of teeth.
  const yB = -C[1] * 0.34;
  const arco = (x: number): number => C[2] * 0.92 - (x * x) / (C[0] * 0.55);
  P.push(tubo("mandibula", "piel", [A("cabeza", 0, yB - C[1] * 0.2, C[2] * 0.1), A("cabeza", 0, yB - C[1] * 0.22, C[2] * 0.6), A("cabeza", 0, yB - C[1] * 0.2, C[2] * 0.93)], [S(0, C[0] * 0.4, C[1] * 0.1), S(0.6, C[0] * 0.38, C[1] * 0.1), S(1, C[0] * 0.26, C[1] * 0.08)], 12, 16));
  const xs = [-0.36, -0.18, 0, 0.18, 0.36].map((f) => f * C[0]);
  P.push(tubo("boca", "boca", xs.map((x) => A("cabeza", x, yB - C[1] * 0.07, arco(x) - C[2] * 0.05)), [S(0, C[1] * 0.04, C[1] * 0.05), S(0.5, C[1] * 0.07, C[1] * 0.07), S(1, C[1] * 0.04, C[1] * 0.05)], 16, 10));
  P.push(tubo("encia-sup", "encia", xs.map((x) => A("cabeza", x, yB + C[1] * 0.01, arco(x))), [S(0, C[1] * 0.02, C[1] * 0.02), S(1, C[1] * 0.02, C[1] * 0.02)], 16, 8));
  const n = 11;
  for (let k = 0; k < n; k++) {
    const x = (k / (n - 1) - 0.5) * C[0] * 0.74;
    const tw = C[0] * 0.035;
    P.push(tubo(`diente-sup-${k}`, "diente", [A("cabeza", x, yB, arco(x) + 0.002), A("cabeza", x, yB - C[1] * 0.12, arco(x) + 0.004)], [S(0, tw * 0.5, tw * 0.4), S(1, 0, 0)], 3, 6));
    P.push(lamina(`diente-inf-${k}`, "diente", "cabeza", [x, yB - C[1] * 0.12, arco(x) - C[2] * 0.015], [[1, 0, 0], [0, 1, 0]], DIENTE_ABAJO(tw * 1.5, C[1] * 0.09, x < 0 ? -1 : 1), tw * 0.25));
  }
  for (const [s, l] of LADOS) {
    // Small pale eyes on the head's sides, the copepod hanging from each.
    const ojo: P3 = [s * C[0] * 0.5, C[1] * 0.16, C[2] * 0.62];
    P.push(esfera(`ojo-${l}`, "ojo", "cabeza", ojo, [C[0] * 0.03, C[0] * 0.05, C[0] * 0.055]));
    P.push(esfera(`pupila-${l}`, "pupila", "cabeza", [ojo[0] + s * C[0] * 0.025, ojo[1], ojo[2] + C[0] * 0.01], [C[0] * 0.008, C[0] * 0.03, C[0] * 0.03]));
    P.push(tubo(`copepodo-${l}`, "copepodo", [A("cabeza", ojo[0] + s * C[0] * 0.03, ojo[1] - C[0] * 0.01, ojo[2]), A("cabeza", ojo[0] + s * C[0] * 0.04, ojo[1] - C[0] * 0.1, ojo[2] - C[0] * 0.01), A("cabeza", ojo[0] + s * C[0] * 0.035, ojo[1] - C[0] * 0.18, ojo[2] - C[0] * 0.02)], [S(0, C[0] * 0.012, C[0] * 0.012), S(1, C[0] * 0.005, C[0] * 0.005)], 6, 6));
    // The five small gill slits round each side of the new neck (x right, y back, z up).
    for (let g = 0; g < 5; g++) {
      const z = N[2] * (0.1 + 0.17 * g);
      P.push(tubo(`branquia-${g}-${l}`, "branquia", [A("cuello", s * N[0] * 0.5, -N[1] * 0.42, z), A("cuello", s * N[0] * 0.63, -N[1] * 0.05, z), A("cuello", s * N[0] * 0.6, N[1] * 0.3, z)], [S(0, 0.0015, 0.0015), S(0.5, N[2] * 0.05, N[2] * 0.03), S(1, 0.0015, 0.0015)], 6, 6));
    }
    // The pectorals at the sides of the chest, under the arms; the pelvic fins at the hips (along the body: down).
    P.push(lamina(`pectoral-${l}`, "aleta", "mesotorax", [s * T[0] * 0.55, -T[1] * 0.05, T[2] * 0.35], [[0, 0, -1], unit([s, 0.2, 0])], contornoAleta(T[2] * 1.9, T[0] * 0.75, 0.72), T[0] * 0.025));
    P.push(lamina(`pelvica-${l}`, "aleta", "abdomen-0", [s * ab[0] * 0.5, -ab[1] * 0.1, 0], [[0, 0, -1], unit([s, 0.3, 0])], contornoAleta(T[2] * 0.8, T[0] * 0.26, 0.72), T[0] * 0.02));
    // The arms (above the pectorals) and the legs (the tail split in two), round and tapering, with hands and feet.
    const brazo = (par: 0 | 2): string => `pata-${par}-${l}`;
    const L = (id: string): number => H(id).tam[1];
    const ga = H(`${brazo(0)}-femur`).tam[0];
    P.push(tubo(`brazo-${l}`, "piel", [A(`${brazo(0)}-coxa`), A(`${brazo(0)}-femur`), A(`${brazo(0)}-tibia`), A(`${brazo(0)}-tarso`), A(`${brazo(0)}-tarso`, 0, -L(`${brazo(0)}-tarso`), 0)], [S(0, ga * 0.62, ga * 0.6), S(0.1, ga * 0.6, ga * 0.6), S(0.45, ga * 0.5, ga * 0.5), S(0.82, ga * 0.4, ga * 0.38), S(1, ga * 0.6, ga * 0.26)], 18, 12));
    const gp = H(`${brazo(2)}-femur`).tam[0];
    P.push(tubo(`pierna-${l}`, "piel", [A(`${brazo(2)}-coxa`, 0, gp * 0.3, 0), A(`${brazo(2)}-femur`), A(`${brazo(2)}-tibia`), A(`${brazo(2)}-tarso`)], [S(0, gp * 0.62, gp * 0.62), S(0.2, gp * 0.58, gp * 0.58), S(0.55, gp * 0.48, gp * 0.48), S(0.75, gp * 0.42, gp * 0.44), S(1, gp * 0.34, gp * 0.36)], 18, 14));
    const pie = H(`${brazo(2)}-tarso`);
    P.push(tubo(`pie-${l}`, "piel", [A(`${brazo(2)}-tarso`, 0, pie.tam[1] * 0.25, 0), A(`${brazo(2)}-tarso`, 0, -pie.tam[1] * 0.5, -pie.tam[2] * 0.1), A(`${brazo(2)}-tarso`, 0, -pie.tam[1] * 1.05, -pie.tam[2] * 0.15)], [S(0, gp * 0.36, gp * 0.36), S(0.5, pie.tam[0] * 0.5, pie.tam[2] * 0.55, { bajo: 0.5 }), S(1, pie.tam[0] * 0.3, pie.tam[2] * 0.3, { bajo: 0.5 })], 10, 12));
    // The caudal fin on each calf: the tail split in two, a lobe sweeping back from each shin.
    const ti = L(`${brazo(2)}-tibia`);
    P.push(lamina(`lobulo-caudal-${l}`, "aleta", `${brazo(2)}-tibia`, [0, -ti * 0.05, -gp * 0.3], [[0, -1, 0], [0, 0, -1]], CAUDAL(ti * 1.05).map(([x, y]) => [x, Math.abs(y)] as P2), gp * 0.1));
    // The fingers: each a short tube from its knuckle (a hand of five, as the library's).
    for (const h of m.esqueleto) {
      if (h.rol !== "dedo" || !h.id.startsWith(brazo(0)) || by.get(h.padre ?? "")?.rol === "dedo") continue;
      const hijo = m.esqueleto.find((x) => x.padre === h.id && x.rol === "dedo");
      const fin = hijo ? A(hijo.id, 0, -hijo.tam[1], 0) : A(h.id, 0, -h.tam[1], 0);
      P.push(tubo(`dedo-${h.id}`, "piel", [A(h.id), ...(hijo ? [A(hijo.id)] : []), fin], [S(0, h.tam[0] * 0.55, h.tam[2] * 0.55), S(1, h.tam[0] * 0.3, h.tam[2] * 0.3)], 5, 6));
    }
  }
  // The two small dorsal fins on the back (along the body: down; out: the back, +y).
  P.push(lamina("dorsal-1", "aleta", "mesotorax", [0, T[1] * 0.6, T[2] * 0.4], [[0, 0, -1], [0, 1, 0]], contornoAleta(T[2] * 1.3, T[1] * 0.45, 0.68), T[0] * 0.025));
  P.push(lamina("dorsal-2", "aleta", "metatorax", [0, T[1] * 0.55, -T[2] * 0.3], [[0, 0, -1], [0, 1, 0]], contornoAleta(T[2] * 1.0, T[1] * 0.36, 0.68), T[0] * 0.02));
  return P;
}

export const ESCULTURA_SOMNIOSUS_HUMANO: Escultura = {
  id: SOMNIOSUS_HUMANO.id,
  piezas: somniosusHumano(SOMNIOSUS_HUMANO),
  materiales: MATERIALES,
  fuentes: [...FUENTES, "nuestro (H9, Berón 2026-12-15): de pie, la cola y la caudal partidas en las piernas, un cuello nuevo con las branquias, los brazos sobre las pectorales"],
};

/** Las esculturas que enseña la galería (?morfologia), por el id de lo que se ve (la especie o su forma humana). */
export const ESCULTURAS_GALERIA: Readonly<Record<string, Escultura>> = {
  ...ESCULTURAS,
  somniosus: ESCULTURA_SOMNIOSUS,
  [SOMNIOSUS_HUMANO.id]: ESCULTURA_SOMNIOSUS_HUMANO,
  // J1 (D170): el cangrejo herradura (esculturas-limulo.ts).
  limulus: ESCULTURA_LIMULO,
  // B8 (2026-12-16): el deinoterio y el pangolín terrestre de la sabana (esculturas-sabana.ts).
  deinoterio: ESCULTURA_DEINOTERIO,
  "pangolin-terrestre": ESCULTURA_PANGOLIN,
};
