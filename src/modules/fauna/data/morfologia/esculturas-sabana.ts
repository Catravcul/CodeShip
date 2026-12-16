import type { Ancla, Escultura, Esfera, Lamina, P2, P3, Pieza, Seccion, Tubo } from "../../domain/escultura";
import { contornoAbanico } from "../../domain/escultura";
import { DEINOTERIO, PANGOLIN } from "./guardianes";
import type { Pose } from "./gestos";
import type { Hueso, Morfologia, V3 } from "./tipos";

/**
 * B8 (Berón 2026-12-16: «¿el protector y emblema se han creado a detalle? El protector parece raro y flotar y no lo he
 * visto moverse… se debe crear a detalle»): EL DEINOTERIO Y EL PANGOLÍN TERRESTRE, ESCULPIDOS (domain/escultura.ts),
 * sobre su esqueleto de la librería (guardianes.ts), y SU MANERA DE ANDAR:
 * - el deinoterio anda su ronda con el paso lateral de los proboscídeos (las cuatro patas columnares, cada pie quieto en
 *   el suelo mientras apoya: su fase sale de lo andado, no del reloj), balancea la cabeza, la trompa, las orejas y la
 *   cola; cada pie pisa la altura del terreno que tiene debajo (`poseDeinoterio`);
 * - el pangolín anda sobre las patas de atrás, inclinado, con la cola de contrapeso y las manos recogidas
 *   (`posePangolin`); sus escamas, cientos de láminas fusionadas por hueso (una malla por hueso).
 * Docs: docs/design/santuario1-sabana.md §Esculpidos.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const A = (hueso: string, x = 0, y = 0, z = 0): Ancla => ({ hueso, en: [x, y, z] });
const S = (u: number, a: number, b: number, o: { dy?: number; bajo?: number } = {}): Seccion => ({ u, a, b, ...o });
const tubo = (id: string, material: string, anclas: Ancla[], secciones: Seccion[], anillos: number, radial: number, repite?: number): Tubo => ({ id, tipo: "tubo", anclas, secciones, material, anillos, radial, ...(repite ? { repite } : {}) });
const esfera = (id: string, material: string, hueso: string, en: P3, r: P3): Esfera => ({ id, tipo: "esfera", hueso, en, r, material });
const LADOS = [
  [-1, "izq"],
  [1, "der"],
] as const;
const TAU = Math.PI * 2;

// ── Lo común: los huesos de la librería en el plano de la pata (y, z) ──────────────────────────────────────────────

const hueso = (m: Morfologia, id: string): Hueso => {
  const h = m.esqueleto.find((q) => q.id === id);
  if (!h) throw new Error(`${m.id}: sin ${id}`);
  return h;
};
const largoA = (m: Morfologia, hijo: string): number => Math.hypot(...hueso(m, hijo).en);
const largoFin = (m: Morfologia, id: string): number => 2 * Math.abs(hueso(m, id).centro[1]);
/** A bone's direction at absolute pitch θ (0: straight down; +: its end behind), in the (y, z) plane. */
const dir = (th: number): [number, number] => [-Math.cos(th), -Math.sin(th)];
/** The pitch of a vector (dy, dz) in the same sense. */
const pitch = (dy: number, dz: number): number => Math.atan2(-dz, -dy);
/** Rotated by the body's pitch p (about x). */
const rot = (y: number, z: number, p: number): [number, number] => [y * Math.cos(p) - z * Math.sin(p), y * Math.sin(p) + z * Math.cos(p)];

/**
 * Two bones from joint J to reach W (y, z): the absolute pitches of both. `atras`: the middle joint bends back (an
 * elbow) or forward (a knee). Past its reach it stretches straight towards W.
 */
export function dosHuesos(J: readonly [number, number], W: readonly [number, number], l1: number, l2: number, atras: boolean): { a1: number; a2: number; estira: number } {
  const dy = W[0] - J[0];
  const dz = W[1] - J[1];
  const d = Math.hypot(dy, dz);
  const dd = Math.min(d, (l1 + l2) * 0.9995, Math.max(Math.abs(l1 - l2) + 1e-6, d));
  const base = pitch(dy, dz);
  const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd))));
  const a1 = atras ? base + al : base - al;
  const [ey, ez] = dir(a1);
  const My = J[0] + ey * l1;
  const Mz = J[1] + ez * l1;
  const a2 = pitch(J[0] + (dy * dd) / (d || 1) - My, J[1] + (dz * dd) / (d || 1) - Mz);
  return { a1, a2, estira: d - dd };
}

// ── El deinoterio (B8) ───────────────────────────────────────────────────────────────────────────────────────────

const DEINO = W("Deinotherium");

/** Its legs, from its skeleton: joints, lengths and rest pitches (L; the figure's frame at rest). */
function patasDeino(m: Morfologia) {
  const esc = hueso(m, "escapula-izq");
  const fem = hueso(m, "femur-v-izq");
  const col = hueso(m, "columna-0");
  const pel = { y: col.en[1], z: col.en[2] - hueso(m, "columna-0").tam[2] / 2 - hueso(m, "columna-1").tam[2] };
  return {
    del: {
      raiz: [col.en[1] + esc.en[1], col.en[2] + esc.en[2]] as const,
      esc: esc.reposo[0],
      escL: largoA(m, "humero-izq"),
      l: [largoA(m, "radio-cubito-izq"), largoA(m, "mano-izq"), largoFin(m, "mano-izq")] as const,
      reposo: [hueso(m, "humero-izq").reposo[0], hueso(m, "radio-cubito-izq").reposo[0], hueso(m, "mano-izq").reposo[0]] as const,
      x: col.en[0] + esc.en[0],
    },
    tras: {
      raiz: [pel.y + fem.en[1], pel.z + fem.en[2]] as const,
      l: [largoA(m, "tibia-v-izq"), largoA(m, "pie-izq"), largoFin(m, "pie-izq")] as const,
      reposo: [fem.reposo[0], hueso(m, "tibia-v-izq").reposo[0], hueso(m, "pie-izq").reposo[0]] as const,
      x: fem.en[0],
    },
  };
}
const PD = patasDeino(DEINOTERIO);
/** What is under the foot's bone end: the sole's pad (L; cuadrupedo's `bajo`). */
const SUELA_DEINO = 0.065 * 0.4;

/** Its stride (L) and how long each foot stands of each stride (duty factor). */
export const ZANCADA_DEINO_L = 2.2 / 7;
export const APOYO_DEINO = 0.65;
/**
 * The lateral-sequence walk of the proboscideans: left hind, left fore, right hind, right fore, a quarter of a stride
 * apart (Hutchinson et al. 2006, J. Exp. Biol. 209: 3812–3827; elephants never leave the ground at a walk).
 */
export const FASE_PATA_DEINO: Readonly<Record<string, number>> = { "tras-izq": 0, "del-izq": 0.25, "tras-der": 0.5, "del-der": 0.75 };

/** Where each foot is now (L, the figure's frame): x, z; and its sole's height over the ground under it. */
export function piesDeino(fase: number): Record<string, { x: number; z: number; alza: number; apoya: boolean; q: number }> {
  const out: Record<string, { x: number; z: number; alza: number; apoya: boolean; q: number }> = {};
  const S0 = ZANCADA_DEINO_L * APOYO_DEINO;
  for (const [k, off] of Object.entries(FASE_PATA_DEINO)) {
    const del = k.startsWith("del");
    const s = k.endsWith("izq") ? -1 : 1;
    const p = (((fase - off) % 1) + 1) % 1;
    const z0 = del ? PD.del.raiz[1] + 0.02 : PD.tras.raiz[1] + 0.035;
    const x = s * (del ? PD.del.x : PD.tras.x);
    if (p < APOYO_DEINO) out[k] = { x, z: z0 + S0 * (0.5 - p / APOYO_DEINO), alza: 0, apoya: true, q: p / APOYO_DEINO };
    else {
      const q = (p - APOYO_DEINO) / (1 - APOYO_DEINO);
      const sm = q * q * (3 - 2 * q);
      out[k] = { x, z: z0 + S0 * (-0.5 + sm), alza: 0.035 * Math.sin(Math.PI * q), apoya: false, q };
    }
  }
  return out;
}

/**
 * ITS WALK (B8): `fase` in strides (what it has walked over its stride: no foot slides), `t` the clock (s: its ears and
 * breath), `suelo` the ground's height under each foot over its root (L: «del-izq», «tras-der»…), `ramonea` 0–1 (its
 * rest: the head and trunk down to the bushes). Each leg reaches its foot by its two long bones (the elbow bends back,
 * the knee forward), nearly straight in stance: columnar legs; the body vaults over them and dips where a leg would be
 * short (no foot hangs in the air).
 */
export function poseDeinoterio(fase: number, t: number, suelo: Readonly<Record<string, number>> = {}, ramonea = 0, alza = 0): Pose {
  const giro: Record<string, V3> = {};
  const pies = piesDeino(fase);
  const phi = TAU * fase;
  // The body: a gentle roll onto the side that stands, a small pitch with the terrain under its feet.
  const sf = ((suelo["del-izq"] ?? 0) + (suelo["del-der"] ?? 0)) / 2;
  const st = ((suelo["tras-izq"] ?? 0) + (suelo["tras-der"] ?? 0)) / 2;
  const p = -Math.atan2(sf - st, PD.del.raiz[1] - PD.tras.raiz[1]) * 0.6;
  let y = 0.004 * Math.cos(2 * phi);
  const roll = 0.018 * Math.sin(phi + 0.6);
  // Where each leg's root is (the shoulder after its blade's swing, the hip), and how far it falls short: the body comes down that much.
  const escGiro = (k: string): number => 0.06 * Math.sin(TAU * (fase - FASE_PATA_DEINO[k]!) - 0.4);
  const raiz = (k: string, yy: number): [number, number] => {
    if (k.startsWith("del")) {
      const [dy, dz] = dir(PD.del.esc + escGiro(k));
      const [sy, sz] = rot(PD.del.raiz[0] + dy * PD.del.escL, PD.del.raiz[1] + dz * PD.del.escL, p);
      return [sy + yy, sz];
    }
    const [hy, hz] = rot(PD.tras.raiz[0], PD.tras.raiz[1], p);
    return [hy + yy, hz];
  };
  const objetivo = (k: string): [number, number] => {
    const f = pies[k]!;
    const g = suelo[k] ?? 0;
    const L = k.startsWith("del") ? PD.del.l : PD.tras.l;
    const pie = L[L.length - 1]!;
    return [g + SUELA_DEINO + f.alza + pie, f.z];
  };
  let falta = 0;
  for (const k of Object.keys(pies)) {
    const J = raiz(k, y);
    const T = objetivo(k);
    const L = k.startsWith("del") ? PD.del.l : PD.tras.l;
    falta = Math.max(falta, Math.hypot(T[0] - J[0], T[1] - J[1]) - (L[0] + L[1]) * 0.998);
  }
  y -= Math.max(0, falta);
  for (const k of Object.keys(pies)) {
    const f = pies[k]!;
    const l = k.endsWith("izq") ? "izq" : "der";
    const J = raiz(k, y);
    const T = objetivo(k);
    if (k.startsWith("del")) {
      const { a1, a2 } = dosHuesos(J, T, PD.del.l[0], PD.del.l[1], true);
      // Body-frame pitches (the world's less the body's).
      const e = PD.del.esc + escGiro(k);
      const h = a1 - p;
      const r = a2 - p;
      // The forefoot: upright on its pad while it stands; in the swing the wrist folds, the sole turned back.
      const mano = (f.apoya ? 0 : 1.1 * Math.sin(Math.PI * f.q)) - p;
      giro[`escapula-${l}`] = [e - PD.del.esc, 0, 0];
      giro[`humero-${l}`] = [h - e - PD.del.reposo[0], 0, 0];
      giro[`radio-cubito-${l}`] = [r - h - PD.del.reposo[1], 0, 0];
      giro[`mano-${l}`] = [mano - r - PD.del.reposo[2], 0, 0];
    } else {
      const { a1, a2 } = dosHuesos(J, T, PD.tras.l[0], PD.tras.l[1], false);
      const fm = a1 - p;
      const tb = a2 - p;
      const pie = (f.apoya ? -0.1 : -0.1 + 0.7 * Math.sin(Math.PI * f.q)) - p;
      giro[`femur-v-${l}`] = [fm - PD.tras.reposo[0], 0, 0];
      giro[`tibia-v-${l}`] = [tb - fm - PD.tras.reposo[1], 0, 0];
      giro[`pie-${l}`] = [pie - tb - PD.tras.reposo[2], 0, 0];
    }
  }
  // The head nods twice a stride, swings a little side to side; the trunk swings like a pendulum behind it.
  const baja = ramonea;
  // O10: dancing on its round it now and then raises its head and curls its trunk up and forward, swinging it (`alza`, 0–1).
  giro["cuello"] = [0.03 * Math.sin(2 * phi - 0.8) + 0.22 * baja - 0.18 * alza, 0.04 * Math.sin(phi), 0];
  giro["craneo"] = [0.02 * Math.sin(2 * phi - 1.2) + 0.12 * baja - 0.12 * alza, 0.03 * Math.sin(phi - 0.5), 0];
  for (let i = 0; i < 4; i++) {
    const come = baja * (i === 3 ? -0.35 + 0.25 * Math.sin(TAU * 0.4 * t) : -0.1);
    const sube = -alza * (0.45 + 0.1 * i);
    giro[`trompa-${i}`] = [0.05 * Math.sin(phi - 1 - 0.5 * i) + come + sube, 0.12 * Math.sin(phi - 1.2 - 0.6 * i) + 0.15 * alza * Math.sin(TAU * 0.5 * t - 0.5 * i), 0];
  }
  // Its ears fan slowly (they cool it in the heat: as elephants') and flick with each step.
  const abanico = 0.18 * Math.sin(TAU * 0.22 * t) + 0.05 * Math.sin(2 * phi);
  giro["oreja-izq"] = [0, -abanico, 0];
  giro["oreja-der"] = [0, abanico, 0];
  // The tail swings with the hips.
  giro["cola-0"] = [0.05 * Math.sin(2 * phi), 0.22 * Math.sin(phi + 0.4), 0];
  giro["cola-1"] = [0, 0.3 * Math.sin(phi - 0.4), 0];
  giro["columna-1"] = [0, 0.02 * Math.sin(phi), 0];
  giro["mandibula"] = [0.04 * baja * (1 + Math.sin(TAU * 0.4 * t)), 0, 0];
  return { giro, escala: {}, cuerpo: { y, pitch: p, roll } };
}

function deinoterio(): Pieza[] {
  const P: Pieza[] = [];
  // The body, rump to neck: barrel-shaped and deep, the withers high over the long forelegs and the back sloping down to
  // a rounded rump (shoulders higher than hips: Larramendi 2016's reconstructions); the neck short and thick.
  P.push(
    tubo(
      "cuerpo",
      "piel",
      [A("pelvis", 0, 0.005, -0.1), A("pelvis"), A("columna-1"), A("columna-0"), A("columna-0", 0, 0.012, 0.12), A("cuello", 0, 0, 0.05)],
      [S(0, 0.02, 0.02, { dy: 0.0 }), S(0.035, 0.075, 0.08), S(0.1, 0.1, 0.1, { dy: -0.002 }), S(0.3, 0.112, 0.112, { dy: -0.008 }), S(0.5, 0.116, 0.118, { dy: -0.008 }), S(0.7, 0.116, 0.124, { dy: 0.004 }), S(0.85, 0.1, 0.112, { dy: 0.008 }), S(0.93, 0.082, 0.096, { dy: 0.006 }), S(1, 0.07, 0.08, { dy: 0.002 })],
      30,
      22,
      3,
    ),
  );
  // The skull: low, long and flat-topped (no elephant's high dome), its nostrils far back; the snout into the trunk.
  P.push(tubo("craneo", "piel", [A("craneo", 0, 0.004, -0.03), A("craneo", 0, 0.004, 0.07), A("craneo", 0, -0.01, 0.2)], [S(0, 0.068, 0.07), S(0.25, 0.064, 0.058, { dy: 0.004 }), S(0.55, 0.052, 0.042, { dy: 0.002 }), S(0.85, 0.04, 0.032, { dy: -0.004 }), S(1, 0.034, 0.028, { dy: -0.006 })], 14, 16));
  // The trunk: short and thick (its length is debated: the nasal opening, large and far back, held a muscular trunk,
  // perhaps shorter than an elephant's), tapering to its tip.
  P.push(tubo("trompa", "piel", [A("hocico", 0, -0.002, 0.03), A("trompa-0"), A("trompa-1"), A("trompa-2"), A("trompa-3"), A("trompa-3", 0, 0.045, 0)], [S(0, 0.036, 0.03), S(0.25, 0.03, 0.026), S(0.6, 0.023, 0.021), S(0.92, 0.017, 0.016), S(1, 0.013, 0.012)], 20, 12, 2));
  // The lower jaw: long, its front (the symphysis) bent down, carrying the tusks.
  P.push(tubo("mandibula", "piel", [A("mandibula", 0, 0.004, 0.0), A("mandibula", 0, -0.004, 0.08), A("mandibula", 0, -0.018, 0.14)], [S(0, 0.04, 0.03), S(0.5, 0.034, 0.024), S(1, 0.022, 0.02)], 10, 12));
  for (const [s, l] of LADOS) {
    // Its tusks: only in the lower jaw, down and curving back towards the chest, like hooks.
    P.push(tubo(`colmillo-${l}`, "marfil", [A(`colmillo-0-${l}`, 0, -0.01, 0), A(`colmillo-1-${l}`), A(`colmillo-1-${l}`, 0, 0.045, 0), A(`colmillo-1-${l}`, 0, 0.08, 0)], [S(0, 0.014, 0.016), S(0.4, 0.012, 0.013), S(0.8, 0.008, 0.009), S(1, 0.002, 0.002)], 12, 8));
    // The small eye, set low on the side of the long head; a wrinkled lid round it.
    P.push(esfera(`ojo-${l}`, "ojo", `ojo-${l}`, [s * -0.004, 0, 0], [0.006, 0.0075, 0.009]));
    P.push(esfera(`parpado-${l}`, "piel", `ojo-${l}`, [s * -0.006, 0.002, 0], [0.008, 0.009, 0.012]));
    // The ears: smaller than an African elephant's (nuestro: no ear is preserved), a fan hanging back and down.
    P.push({ id: `oreja-${l}`, tipo: "lamina", hueso: `oreja-${l}`, en: [s * 0.026, -0.01, 0.0], ejes: [[s * 0.15, -0.55, -0.82], [0, 0.83, -0.55]], contorno: contornoAbanico(0.13, 0.11, 0.45), grosor: 0.006, material: "oreja" } satisfies Lamina);
    // The forelegs: long columns (upper arm, the long forearm, the foot under the wrist), round and thick to the sole.
    P.push(tubo(`brazo-${l}`, "piel", [A(`escapula-${l}`, s * -0.025, 0, 0.0), A(`humero-${l}`, s * -0.01), A(`radio-cubito-${l}`), A(`mano-${l}`), A(`mano-${l}`, 0, -0.05, 0)], [S(0, 0.05, 0.065), S(0.22, 0.047, 0.054), S(0.5, 0.04, 0.044), S(0.75, 0.036, 0.038), S(0.88, 0.035, 0.036), S(1, 0.044, 0.044)], 22, 14, 2));
    P.push(tubo(`pierna-${l}`, "piel", [A("pelvis", s * 0.045, 0.03, -0.045), A(`femur-v-${l}`, s * -0.012), A(`tibia-v-${l}`), A(`pie-${l}`), A(`pie-${l}`, 0, -0.05, 0)], [S(0, 0.05, 0.06), S(0.15, 0.052, 0.062), S(0.5, 0.043, 0.045), S(0.78, 0.035, 0.037), S(0.88, 0.034, 0.035), S(1, 0.042, 0.042)], 22, 14, 2));
    // The soles (a pad of fat under the toes, as elephants') and the nails on the front of each foot.
    for (const [pie, n] of [[`mano-${l}`, 5], [`pie-${l}`, 4]] as const) {
      P.push(esfera(`suela-${pie}`, "suela", pie, [0, -0.05, 0], [0.045, 0.007, 0.046]));
      for (let i = 0; i < n; i++) {
        const a = ((i - (n - 1) / 2) / (n - 1)) * 1.6;
        P.push(esfera(`una-${pie}-${i}`, "una", pie, [0.043 * Math.sin(a), -0.046, 0.043 * Math.cos(a)], [0.009, 0.007, 0.006]));
      }
    }
  }
  // The tail: thin, to the hocks, with its tuft of bristles.
  P.push(tubo("cola", "piel", [A("cola-0", 0, 0.004, 0.02), A("cola-0"), A("cola-1"), A("cola-1", 0, 0, -0.06)], [S(0, 0.02, 0.02), S(0.3, 0.012, 0.012), S(1, 0.006, 0.006)], 10, 8));
  P.push(esfera("cerdas", "cerdas", "cola-1", [0, 0, -0.07], [0.01, 0.01, 0.022]));
  return P;
}

export const ESCULTURA_DEINOTERIO: Escultura = {
  id: "deinoterio",
  piezas: deinoterio(),
  materiales: {
    piel: { color: 0x7d7166, vientre: 0x8c8276, rugosidad: 0.95, textura: "piel-arrugada" },
    oreja: { color: 0x74685e, rugosidad: 0.9, textura: "piel-arrugada", dobleCara: true },
    marfil: { color: 0xe6dcc2, rugosidad: 0.4, textura: "queratina" },
    ojo: { color: 0x140e0a, rugosidad: 0.15, brillo: 0.15 },
    suela: { color: 0x4a4038, rugosidad: 1 },
    una: { color: 0xc8bca4, rugosidad: 0.5 },
    cerdas: { color: 0x2a221c, rugosidad: 1 },
  },
  fuentes: [
    `real: patas largas y columnares de andarín (el radio y el cúbito largos), cuerpo más corto y alto que el de un elefante, la cruz más alta que la grupa; ~3,6 m a la cruz (D. bozasi) y ~9 t (Larramendi 2016, «Shoulder height, body mass and shape of proboscideans», Acta Palaeontologica Polonica 61: 537–574; ${DEINO})`,
    `real: el cráneo bajo, largo y plano, con las narinas muy atrás; la mandíbula larga con la sínfisis doblada abajo y dos colmillos curvados hacia abajo y atrás, sin colmillos arriba (${DEINO}; Harris 1976, «Evolution of feeding mechanisms in the family Deinotheriidae», Zool. J. Linn. Soc. 56: 331–362)`,
    `en desarrollo (debatido): la trompa; la abertura nasal grande indica una trompa musculosa, quizá más corta que la de un elefante (Markov, Spassov y Simeonov 2001, «A reconstruction of the facial morphology and feeding behaviour of the deinotheres», en The World of Elephants, Roma: 652–655); aquí, corta`,
    "real: el paso lateral de los proboscídeos (trasera, delantera del mismo lado, luego el otro), sin fase en el aire al andar, con las patas casi rectas al apoyar (Hutchinson et al. 2006, «The locomotor kinematics of Asian and African elephants», J. Exp. Biol. 209: 3812–3827)",
    "nuestro: la piel gris parda arrugada, las orejas (no se conservan), las uñas y la borla de la cola, como las de los elefantes",
  ],
};

// ── El pangolín terrestre (B8) ───────────────────────────────────────────────────────────────────────────────────

const PAN = W("Ground_pangolin");
export { PANGOLIN };

/** A bone's rest frame in the figure (row-major 3×3 rotation and its origin), from its chain of rest turns (XYZ). */
type Marco = { r: number[]; o: [number, number, number] };
const mul = (a: number[], b: number[]): number[] => {
  const o: number[] = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3]! * b[j]! + a[i * 3 + 1]! * b[3 + j]! + a[i * 3 + 2]! * b[6 + j]!);
  return o;
};
const aplica = (r: number[], v: readonly number[]): [number, number, number] => [r[0]! * v[0]! + r[1]! * v[1]! + r[2]! * v[2]!, r[3]! * v[0]! + r[4]! * v[1]! + r[5]! * v[2]!, r[6]! * v[0]! + r[7]! * v[1]! + r[8]! * v[2]!];
const traspone = (r: number[]): number[] => [r[0]!, r[3]!, r[6]!, r[1]!, r[4]!, r[7]!, r[2]!, r[5]!, r[8]!];
function euler([x, y, z]: V3): number[] {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  const rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx];
  const ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
  const rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  return mul(mul(rx, ry), rz);
}
/** Every bone's rest frame in the figure. */
export function marcos(m: Morfologia): Map<string, Marco> {
  const out = new Map<string, Marco>();
  for (const h of m.esqueleto) {
    const p = h.padre ? out.get(h.padre)! : { r: [1, 0, 0, 0, 1, 0, 0, 0, 1], o: [0, 0, 0] as [number, number, number] };
    const e = aplica(p.r, h.en);
    out.set(h.id, { r: mul(p.r, euler(h.reposo)), o: [p.o[0] + e[0], p.o[1] + e[1], p.o[2] + e[2]] });
  }
  return out;
}
const sum = (a: readonly number[], b: readonly number[], k = 1): [number, number, number] => [a[0]! + k * b[0]!, a[1]! + k * b[1]!, a[2]! + k * b[2]!];
const norm = (a: readonly number[]): [number, number, number] => {
  const l = Math.hypot(a[0]!, a[1]!, a[2]!) || 1;
  return [a[0]! / l, a[1]! / l, a[2]! / l];
};
const cruz = (a: readonly number[], b: readonly number[]): [number, number, number] => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
const punto = (M: Map<string, Marco>, a: Ancla): [number, number, number] => {
  const f = M.get(a.hueso)!;
  return sum(f.o, aplica(f.r, a.en));
};

/** A pangolin's scale (L): a broad shield, its free edge rounded with a blunt middle point (front edge hidden). */
export function contornoEscama(l: number, w: number): P2[] {
  return [
    [0, -w * 0.42],
    [l * 0.45, -w * 0.5],
    [l * 0.8, -w * 0.36],
    [l, 0],
    [l * 0.8, w * 0.36],
    [l * 0.45, w * 0.5],
    [0, w * 0.42],
  ];
}

/**
 * The pangolin's body as stations along its spine (bone, place in its frame, semi-width, semi-height): the tube runs
 * through them and the rows of scales lie on them.
 */
const CUERPO_PAN: readonly { a: Ancla; ra: number; rb: number; arco: number }[] = [
  { a: A("cola-4", 0, -0.005, -0.15), ra: 0.008, rb: 0.006, arco: 0 },
  { a: A("cola-4", 0, -0.005, -0.08), ra: 0.03, rb: 0.018, arco: Math.PI },
  { a: A("cola-4"), ra: 0.045, rb: 0.025, arco: Math.PI },
  { a: A("cola-3"), ra: 0.06, rb: 0.032, arco: Math.PI },
  { a: A("cola-2"), ra: 0.075, rb: 0.04, arco: Math.PI },
  { a: A("cola-1"), ra: 0.088, rb: 0.048, arco: Math.PI },
  { a: A("cola-0", 0, -0.01, 0), ra: 0.1, rb: 0.06, arco: Math.PI },
  { a: A("pelvis", 0, -0.005, -0.06), ra: 0.11, rb: 0.095, arco: 2.1 },
  { a: A("pelvis"), ra: 0.125, rb: 0.108, arco: 2.0 },
  { a: A("columna-1", 0, 0, 0), ra: 0.135, rb: 0.115, arco: 1.95 },
  { a: A("columna-0", 0, 0, 0), ra: 0.13, rb: 0.112, arco: 1.95 },
  { a: A("columna-0", 0, 0.0, 0.15), ra: 0.1, rb: 0.09, arco: 1.9 },
  { a: A("cuello", 0, 0, 0.0), ra: 0.075, rb: 0.07, arco: 1.75 },
  { a: A("craneo", 0, 0.005, 0.0), ra: 0.055, rb: 0.05, arco: 1.0 },
  { a: A("craneo", 0, 0.002, 0.06), ra: 0.04, rb: 0.035, arco: 0.55 },
  { a: A("craneo", 0, -0.006, 0.11), ra: 0.026, rb: 0.022, arco: 0 },
  { a: A("hocico", 0, 0.0, 0.05), ra: 0.016, rb: 0.014, arco: 0 },
  { a: A("hocico", 0, -0.002, 0.085), ra: 0.006, rb: 0.006, arco: 0 },
];
/** Its scales' length, the rows' spacing along it and the spacing round it (L; nuestro, from photographs: large and few). */
export const ESCAMA_PAN = { largo: 0.1, fila: 0.058, entre: 0.062 } as const;

function escamasPangolin(M: Map<string, Marco>): Lamina[] {
  const C = CUERPO_PAN.map((e) => ({ ...e, p: punto(M, e.a) }));
  const out: Lamina[] = [];
  // Along its length from the tail's tip to the snout (u: metres along the stations).
  const largos = [0];
  for (let i = 1; i < C.length; i++) largos.push(largos[i - 1]! + Math.hypot(...sum(C[i]!.p, C[i - 1]!.p, -1)));
  const total = largos.at(-1)!;
  let fila = 0;
  for (let u = 0.04; u < total; u += ESCAMA_PAN.fila, fila++) {
    let i = 1;
    while (i < C.length - 1 && largos[i]! < u) i++;
    const c0 = C[i - 1]!;
    const c1 = C[i]!;
    const k = (u - largos[i - 1]!) / (largos[i]! - largos[i - 1]! || 1);
    const arco = c0.arco + (c1.arco - c0.arco) * k;
    if (arco < 0.3) continue;
    const ra = c0.ra + (c1.ra - c0.ra) * k;
    const rb = c0.rb + (c1.rb - c0.rb) * k;
    const centro = sum(c0.p, sum(c1.p, c0.p, -1), k);
    const delante = norm(sum(c1.p, c0.p, -1));
    const lado = norm(cruz([0, 1, 0], delante));
    const arriba = norm(cruz(delante, lado));
    // The bone it rides on: the nearer station's.
    const hueso = (k < 0.5 ? c0 : c1).a.hueso;
    const f = M.get(hueso)!;
    const inv = traspone(f.r);
    const tam = Math.max(0.4, Math.min(1, ra * 8.5));
    const largo = ESCAMA_PAN.largo * tam;
    const per = arco * (ra + rb);
    const n = Math.max(1, Math.round(per / (ESCAMA_PAN.entre * tam)));
    for (let j = 0; j < n; j++) {
      // Each row sits between the scales of the row before it (staggered by half a scale).
      const psi = -arco + ((j + 0.5 + (fila % 2) * 0.5) / n) * 2 * arco;
      if (Math.abs(psi) > arco) continue;
      const nrm = norm(sum(sum([0, 0, 0], lado, Math.sin(psi) / ra), arriba, Math.cos(psi) / rb));
      const sup = sum(sum(centro, lado, Math.sin(psi) * ra * 1.02), arriba, Math.cos(psi) * rb * 1.02);
      // Its free edge points back to the tail and lifts a little off the body (the rows overlap like a pine cone).
      const X = norm(sum(sum([0, 0, 0], delante, -1), nrm, 0.22));
      const Y = norm(cruz(nrm, X));
      const en = aplica(inv, sum(sum(sup, f.o, -1), X, -largo * 0.25));
      out.push({ id: `escama-${fila}-${j}`, tipo: "lamina", hueso, en, ejes: [aplica(inv, X), aplica(inv, Y)], contorno: contornoEscama(largo, largo * 0.95), grosor: 0.006, material: "escamas", bisel: 0, grupo: "escamas" });
    }
  }
  return out;
}

function pangolin(): Pieza[] {
  const M = marcos(PANGOLIN);
  const P: Pieza[] = [];
  // The body, tail tip to nose: a long broad tail, the round body, the small conical head and its long snout.
  const C = CUERPO_PAN.map((e) => ({ ...e, p: punto(M, e.a) }));
  const largos = [0];
  for (let i = 1; i < C.length; i++) largos.push(largos[i - 1]! + Math.hypot(...sum(C[i]!.p, C[i - 1]!.p, -1)));
  const total = largos.at(-1)!;
  P.push(tubo("cuerpo", "piel", C.map((c) => c.a), C.map((c, i) => S(largos[i]! / total, c.ra, c.rb)), 48, 16, 4));
  P.push(...escamasPangolin(M));
  for (const [s, l] of LADOS) {
    // Small eyes; no outer ear but a fold.
    P.push(esfera(`ojo-${l}`, "ojo", `ojo-${l}`, [s * -0.004, 0, 0], [0.007, 0.008, 0.009]));
    // Short strong arms: the hand with its three big curved digging claws (the middle one the longest) and two small.
    P.push(tubo(`brazo-${l}`, "piel", [A(`escapula-${l}`), A(`humero-${l}`), A(`radio-cubito-${l}`), A(`mano-${l}`), A(`mano-${l}`, 0, -0.03, 0)], [S(0, 0.04, 0.045), S(0.3, 0.032, 0.034), S(0.7, 0.026, 0.026), S(1, 0.022, 0.016)], 12, 10));
    for (const [i, lg] of [[-2, 0.025], [-1, 0.045], [0, 0.065], [1, 0.05], [2, 0.022]] as const) {
      const x = i * 0.009;
      P.push(tubo(`garra-${i + 2}-${l}`, "garras", [A(`mano-${l}`, x, -0.03, 0), A(`mano-${l}`, x, -0.03 - lg * 0.6, lg * 0.25), A(`mano-${l}`, x, -0.03 - lg * 0.95, lg * 0.05)], [S(0, 0.006, 0.005), S(0.6, 0.004, 0.0035), S(1, 0.0008, 0.0008)], 6, 6));
    }
    // The legs it walks on: thigh, shin and the long flat foot with short blunt nails.
    P.push(tubo(`pierna-${l}`, "piel", [A("pelvis", s * 0.06, 0.02, -0.05), A(`femur-v-${l}`), A(`tibia-v-${l}`), A(`pie-${l}`), A(`pie-${l}`, 0, -0.08, 0)], [S(0, 0.06, 0.065), S(0.25, 0.05, 0.05), S(0.55, 0.03, 0.03), S(0.75, 0.024, 0.016, { bajo: 0.5 }), S(1, 0.018, 0.008, { bajo: 0.5 })], 14, 10));
    for (const i of [-1, 0, 1]) P.push(tubo(`una-${i + 1}-${l}`, "garras", [A(`pie-${l}`, i * 0.012, -0.075, 0), A(`pie-${l}`, i * 0.012, -0.098, -0.004)], [S(0, 0.005, 0.004), S(1, 0.001, 0.001)], 4, 6));
    // Scales on the outside of each limb, too.
    for (const [hb, hijo, n, g] of [[`humero-${l}`, `radio-cubito-${l}`, 1, 0.03], [`radio-cubito-${l}`, `mano-${l}`, 1, 0.026], [`femur-v-${l}`, `tibia-v-${l}`, 2, 0.045], [`tibia-v-${l}`, `pie-${l}`, 2, 0.03]] as const) {
      const L = largoA(PANGOLIN, hijo);
      for (let k = 0; k < n; k++)
        P.push({ id: `escama-${hb}-${k}`, tipo: "lamina", hueso: hb, en: [s * g, -L * (0.1 + (0.75 * k) / n), 0], ejes: [[s * 0.25, -1, 0], [0, 0, s]], contorno: contornoEscama(0.06, 0.055), grosor: 0.006, material: "escamas", bisel: 0, grupo: "escamas" });
    }
  }
  return P;
}

export const ESCULTURA_PANGOLIN: Escultura = {
  id: "pangolin-terrestre",
  piezas: pangolin(),
  materiales: {
    piel: { color: 0x6e5a4c, vientre: 0xb0927c, rugosidad: 0.95, textura: "picnofibras" },
    escamas: { color: 0x8e7454, rugosidad: 0.55, textura: "queratina", dobleCara: true },
    garras: { color: 0x3a3028, rugosidad: 0.4 },
    ojo: { color: 0x0a0806, rugosidad: 0.12, brillo: 0.2 },
  },
  fuentes: [
    `real: cubierto de escamas grandes de queratina, solapadas en filas por el lomo, los costados, la cola (también por debajo) y el lado de fuera de las patas; la cara, el vientre y el lado de dentro de las patas, sin escamas, con pelo ralo (${PAN}; Kingdon 2015, The Kingdon Field Guide to African Mammals, 2.ª ed.: Smutsia temminckii)`,
    `real: la cabeza pequeña y cónica con el hocico largo, los ojos pequeños, sin oreja externa; tres garras grandes y curvas en las manos (la del medio, la mayor) para abrir termiteros (${PAN}; ${W("Pangolin")})`,
    `real: anda sobre las patas de atrás, el cuerpo inclinado, las manos recogidas y la cola larga y ancha de contrapeso, sin tocar el suelo; para olfatear se yergue sobre las patas y la cola (${PAN}; Kingdon 2015)`,
    "nuestro: el número de escamas y su tamaño (de fotografías), el color pardo de las escamas y rosado gris de la piel",
  ],
};

// ── Su manera de andar ───────────────────────────────────────────────────────────────────────────────────────────

const MP = marcos(PANGOLIN);
const PP = {
  cadera: MP.get("femur-v-izq")!.o,
  l: [largoA(PANGOLIN, "tibia-v-izq"), largoA(PANGOLIN, "pie-izq"), largoFin(PANGOLIN, "pie-izq")] as const,
  reposo: [hueso(PANGOLIN, "femur-v-izq").reposo[0], hueso(PANGOLIN, "tibia-v-izq").reposo[0], hueso(PANGOLIN, "pie-izq").reposo[0]] as const,
};
/** Its stride walking on two legs (L; nuestro, from video: short steps) and how long each foot stands. */
export const ZANCADA_PAN_L = 0.3;
export const APOYO_PAN = 0.6;
/** How far its body leans up from level when it walks on two legs, and when it stands up to sniff (rad; nuestro). */
export const INCLINA_PAN = { anda: 0.55, erguido: 1.05 } as const;
const SUELA_PAN = 0.05 * 0.4 * 0.5;

/**
 * ITS WALK (B8): on its hind legs, the body leaning up, the hands held in under the chest and the tail out behind as a
 * counterweight, off the ground; each foot stands still while the other swings (`fase`: in strides, from what it has
 * walked). `erguido` 0–1: it stops and stands up on its legs and tail to sniff the air (its mother at the burrow).
 */
export function posePangolin(fase: number, t: number, erguido = 0): Pose {
  const giro: Record<string, V3> = {};
  const phi = TAU * fase;
  const p = -(INCLINA_PAN.anda + (INCLINA_PAN.erguido - INCLINA_PAN.anda) * erguido);
  // Its hip over its feet, at nine tenths of its legs' reach.
  const [hy0, hz0] = rot(PP.cadera[1], PP.cadera[2], p);
  const alto = (PP.l[0] + PP.l[1]) * 0.88 + SUELA_PAN;
  const y = alto - hy0 + 0.004 * Math.cos(2 * phi) * (1 - erguido);
  const roll = 0.05 * Math.sin(phi) * (1 - erguido);
  for (const [s, l] of LADOS) {
    const q0 = (((fase - (s < 0 ? 0 : 0.5)) % 1) + 1) % 1;
    const apoya = erguido > 0.5 || q0 < APOYO_PAN;
    const S0 = ZANCADA_PAN_L * APOYO_PAN * (1 - erguido);
    let z = hz0 + 0.02;
    let alza = 0;
    if (q0 < APOYO_PAN) z += S0 * (0.5 - q0 / APOYO_PAN);
    else {
      const q = (q0 - APOYO_PAN) / (1 - APOYO_PAN);
      z += S0 * (-0.5 + q * q * (3 - 2 * q));
      alza = 0.04 * Math.sin(Math.PI * q) * (1 - erguido);
    }
    // The heel's place: the flat foot lies forward of it.
    const T: [number, number] = [SUELA_PAN + alza + (apoya ? 0 : 0.01), z - PP.l[2] * 0.45];
    const { a1, a2 } = dosHuesos([hy0 + y, hz0], T, PP.l[0], PP.l[1], false);
    const pie = -Math.PI / 2 + (apoya ? 0 : 0.5 * Math.sin(Math.PI * Math.max(0, (q0 - APOYO_PAN) / (1 - APOYO_PAN))));
    giro[`femur-v-${l}`] = [a1 - p - PP.reposo[0], 0, 0];
    giro[`tibia-v-${l}`] = [a2 - a1 - PP.reposo[1], 0, 0];
    giro[`pie-${l}`] = [pie - a2 - PP.reposo[2], 0, 0];
    // The hands, held in under the chest (the claws curled in), swinging a little.
    giro[`escapula-${l}`] = [-0.5 + 0.06 * Math.sin(phi + (s < 0 ? 0 : Math.PI)), 0, 0];
    giro[`humero-${l}`] = [-0.2, 0, 0];
    giro[`radio-cubito-${l}`] = [1.5, 0, 0];
    giro[`mano-${l}`] = [1.0, 0, 0];
  }
  // The head down and forward, sniffing the ground as it goes; up into the air when it stands.
  giro["cuello"] = [-p * 1.05 + 0.12 * (1 - erguido) + 0.06 * Math.sin(2 * phi) - 0.35 * erguido, 0.05 * Math.sin(phi), 0];
  giro["craneo"] = [-p * 0.35 + 0.05 * Math.sin(TAU * 1.3 * t) * (0.3 + erguido), 0.12 * Math.sin(TAU * 0.35 * t) * erguido, 0];
  // The tail: out straight behind, off the ground (its counterweight), swaying with the steps; standing, its tip rests on the ground.
  giro["cola-0"] = [-p * 0.78 + (erguido ? 0.15 * erguido : 0), 0.08 * Math.sin(phi), 0];
  for (let i = 1; i < 5; i++) giro[`cola-${i}`] = [-0.2 + (erguido ? -0.05 : 0.02), 0.05 * Math.sin(phi - 0.6 * i), 0];
  return { giro, escala: {}, cuerpo: { y, pitch: p, roll } };
}
