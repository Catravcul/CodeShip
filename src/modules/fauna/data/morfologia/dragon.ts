import { cuadrupedo } from "./vertebrado";
import { dato, type GestoId, type Hueso, type Morfologia, type V3 } from "./tipos";
import type { Pose } from "./gestos";
import { BLOQUES, PROP, W, ampliar, cuernos, garras, med, pupilas, real, supuesto, type Nuevo } from "./santuario3-comun";

/**
 * EL DRAGÓN, PROTECTOR DEL SANTUARIO 3 (D134, D135, T104; docs/design/dragon.md). Ficción con un cuerpo que podría
 * volar: el dragón de cuatro patas y alas de murciélago de la heráldica europea (seis miembros: eso es lo ficticio) sobre
 * el tamaño, la masa y el ala del mayor volador conocido, el pterosaurio Quetzalcoatlus northropi (11 m de cabeza a cola,
 * 250 kg, 12 m de alas: aerial-sanctuary/data/dragon.ts `DRAGON_REAL`). Sobre el cuadrúpedo de `vertebrado.ts`: cuello
 * largo de azdárquido, pecho hondo con la quilla del músculo de vuelo, cola larga por tramos con su cresta, cuernos,
 * garras y escamas; y las alas, de membrana (un patagio, como los murciélagos y los pterosaurios) tendida entre el brazo,
 * el antebrazo y tres dedos largos, hasta los flancos. L = 5 m (del hocico a la cadera); la cola, 6 m más.
 */
const EU = W("European_dragon");
const QZ = W("Quetzalcoatlus");
const PT = W("Pterosaur");
const BAT = W("Bat_wing_development");

/** Sus alas, en L (lado derecho; el izquierdo, su reflejo): brazo, antebrazo y tres dedos con la cuerda de membrana detrás de cada uno. */
export interface MedidasAla {
  readonly hombro: V3;
  readonly brazo: { readonly l: number; readonly cuerda: number; readonly g: number };
  readonly antebrazo: { readonly l: number; readonly cuerda: number; readonly g: number };
  readonly dedos: readonly { readonly l: number; readonly barrido: number; readonly cuerda: number }[];
}
export const ALA_DRAGON = {
  hombro: [0.075, 0.07, 0.09] as V3,
  brazo: { l: 0.2, cuerda: 0.3, g: 0.04 },
  antebrazo: { l: 0.28, cuerda: 0.3, g: 0.032 },
  dedos: [
    { l: 0.62, barrido: 0.12, cuerda: 0.18 },
    { l: 0.48, barrido: 0.65, cuerda: 0.2 },
    { l: 0.36, barrido: 1.2, cuerda: 0.22 },
  ],
} as const;

const R = (a: V3, b: V3): readonly [V3, V3] => [a, b];
const LADOS = [-1, 1] as const;
const L_ = (s: -1 | 1) => (s < 0 ? "izq" : "der");

/** Los huesos y las membranas de las dos alas: las del dragón, o las de otro con alas de membrana (los murciélagos, oasis.ts). */
export function alas(A: MedidasAla = ALA_DRAGON): Nuevo[] {
  const out: Nuevo[] = [];
  for (const s of LADOS) {
    const l = L_(s);
    const x = (v: number) => s * v;
    out.push({ id: `ala-brazo-${l}`, padre: "columna-0", rol: "ala-brazo", lado: s, en: [x(A.hombro[0]), A.hombro[1], A.hombro[2]], reposo: [0, s * 0.2, s * 0.15], centro: [x(A.brazo.l / 2), 0, 0], tam: [A.brazo.l, A.brazo.g, A.brazo.g * 1.2], color: "escamas", rango: R([-0.4, -1.8, -1.2], [0.4, 1.8, 1.2]) });
    out.push({ id: `ala-antebrazo-${l}`, padre: `ala-brazo-${l}`, rol: "ala-brazo", lado: s, en: [x(A.brazo.l), 0, 0], reposo: [0, -s * 0.3, 0], centro: [x(A.antebrazo.l / 2), 0, 0], tam: [A.antebrazo.l, A.antebrazo.g, A.antebrazo.g], color: "escamas", rango: R([-0.4, -2.9, -0.8], [0.4, 2.9, 0.8]) });
    // La membrana del brazo y del antebrazo, detrás de ellos hasta el flanco (el plagiopatagio).
    out.push({ id: `membrana-brazo-${l}`, padre: `ala-brazo-${l}`, rol: "membrana", lado: s, en: [0, 0, 0], centro: [x(A.brazo.l / 2), 0, -A.brazo.cuerda / 2], tam: [A.brazo.l, 0.006, A.brazo.cuerda], color: "membrana" });
    out.push({ id: `membrana-antebrazo-${l}`, padre: `ala-antebrazo-${l}`, rol: "membrana", lado: s, en: [0, 0, 0], centro: [x(A.antebrazo.l / 2), 0, -A.antebrazo.cuerda / 2], tam: [A.antebrazo.l, 0.006, A.antebrazo.cuerda], color: "membrana" });
    // El pulgar con su garra, libre en el borde de ataque (como los murciélagos).
    out.push({ id: `pulgar-${l}`, padre: `ala-antebrazo-${l}`, rol: "garra", lado: s, en: [x(A.antebrazo.l), 0, 0.01], reposo: [0, -s * 0.9, 0], centro: [x(0.02), 0, 0], tam: [0.04, 0.014, 0.014], color: "garras" });
    A.dedos.forEach((d, i) => {
      const id = `ala-dedo-${i + 1}-${l}`;
      out.push({ id, padre: `ala-antebrazo-${l}`, rol: "ala-dedo", lado: s, indice: i, en: [x(A.antebrazo.l), 0, 0], reposo: [0, s * d.barrido, 0], centro: [x(d.l / 2), 0, 0], tam: [d.l, 0.016 - 0.003 * i, 0.016 - 0.003 * i], color: "escamas", rango: R([-0.3, -0.8, -0.8], [0.3, 2.9, 0.8]) });
      out.push({ id: `membrana-dedo-${i + 1}-${l}`, padre: id, rol: "membrana", lado: s, en: [0, 0, 0], centro: [x(d.l / 2), 0, -d.cuerda / 2], tam: [d.l, 0.005, d.cuerda], color: "membrana" });
    });
  }
  return out;
}

/** La cresta: placas de escama a lo largo del cuello, el lomo y la cola. */
function cresta(cola: number): Nuevo[] {
  const out: Nuevo[] = [];
  const en = (padre: string, n: number, top: number, largo: number, alto: number, z0: number) => {
    for (let i = 0; i < n; i++) out.push({ id: `cresta-${padre}-${i}`, padre, rol: "espina", en: [0, top + alto / 2, z0 - (i + 0.5) * (largo / n)], tam: [0.01, alto, 0.03], color: "cresta" });
  };
  en("cuello", 5, 0.04, -0.38, 0.03, 0);
  en("columna-0", 3, 0.08, 0.25, 0.045, 0.125);
  en("columna-1", 2, 0.06, 0.12, 0.04, 0);
  for (let i = 0; i < cola; i++) out.push({ id: `cresta-cola-${i}`, padre: `cola-${i}`, rol: "espina", en: [0, 0.045 - 0.004 * i, -0.06], tam: [0.008, 0.035 - 0.003 * i, 0.04], color: "cresta" });
  return out;
}

const COLA = [0.2, 0.18, 0.17, 0.16, 0.15, 0.13, 0.11, 0.1];

const BASE = cuadrupedo({
  id: "dragon",
  nombre: "Dragón (protector del santuario 3; el cuerpo, de un azdárquido)",
  latin: "Draco (ficción; cuerpo de Quetzalcoatlus northropi)",
  donde: "alrededor del reino de las nubes (protector)",
  largo: dato(5, supuesto(`nuestro: 5 m de hocico a cadera y 6 m de cola, 11 m en total; ${QZ}: cabeza y cuello de más de 3 m`)),
  cabeza: { craneo: { l: 0.12, w: 0.08, h: 0.07 }, hocico: { l: 0.08, w: 0.05, h: 0.045 }, mandibula: { l: 0.18, w: 0.06, h: 0.025 }, ojo: 0.018, ojoEn: [0.9, 0.3, 0.5] },
  cuello: { l: 0.38, w: 0.07, h: 0.08 },
  cuelloAlza: 0.5,
  // El pecho hondo: la quilla del esternón donde se ancla el pectoral (el 20 % de su masa).
  toracica: { l: 0.25, w: 0.17, h: 0.17 },
  lumbar: { l: 0.12, w: 0.13, h: 0.12 },
  pelvis: { l: 0.07, w: 0.12, h: 0.1 },
  cola: COLA.map((l, i) => {
    const w = 0.1 * (1 - i / COLA.length) + 0.02;
    return { l, w, h: w * 0.9 };
  }),
  delanteras: [0.06, 0.12, 0.11, 0.05],
  traseras: [0.14, 0.13, 0.08],
  grosorPata: 0.04,
  plantigrado: false,
  colaReposo: -0.1,
  paleta: { pelo: 0x4f7a3a, cabeza: 0x5a8a40, hocico: 0x5a8a40, mandibula: 0x8a9a5a, pies: 0x3a5a2a, nariz: 0x101410, ojo: 0xe0a020, parpado: 0x5a8a40, boca: 0x8a2a20, lengua: 0xa03030, pupila: 0x0a0a06, escamas: 0x4f7a3a, membrana: 0xa8442e, cresta: 0xd8a840, cuerno: 0xe8dcc0, garras: 0x1a1612, vientre: 0xd8c08a, quilla: 0xc8b07a },
  movimiento: {
    gestos: ["andar", "correr", "volar", "planear", "comer", "alerta", "calma"],
    pasoHz: dato(0.8, supuesto("nuestro: un paso cada ~1,2 s, a cuatro patas con las alas plegadas, como andaban los azdárquidos")),
    aleteoHz: dato(0.82, real("Pennycuick 1996, J. Exp. Biol. 199: 1613–1618 (f = m^3/8 g^1/2 b^−23/24 S^−1/3 ρ^−3/8): 0,82 Hz con 250 kg, 12 m y 17,8 m² al nivel del mar")),
    aleteoAmp: dato(0.6, supuesto("nuestro: ±35°, el batido de crucero de aves y murciélagos grandes")),
    planeo: { diedro: 0.08, barrido: 0.2 },
    marcha: dato("anda a cuatro patas con las alas plegadas; despega de un salto con las cuatro, como con pértiga, y vuela alternando aletazos y planeos", real(`Habib 2008, Zitteliana B28: 159–166 (el despegue cuadrúpedo de los pterosaurios); Witton y Habib 2010, PLoS ONE 5(11): e13982; ${QZ}`)),
    come: dato("caza a pie en tierra abierta, como una cigüeña gigante: atrapa presas pequeñas con el pico largo (el dragón, con sus mandíbulas)", real(`Witton y Naish 2008, «A reappraisal of azhdarchid pterosaur functional morphology and paleoecology», PLoS ONE 3(5): e2271`)),
  },
  medidas: [
    med("dragón de cuatro patas y alas de murciélago, escamas, cuernos y cola larga: el de la heráldica y el arte europeo; con dos patas sería un guiverno. Seis miembros: ficción (ningún vertebrado los tiene)", real(`${EU}; Fox-Davies, «A Complete Guide to Heraldry»`)),
    med("del tamaño del mayor volador conocido: 10–11 m de envergadura y 200–250 kg (Quetzalcoatlus northropi); el dragón, 12 m y 250 kg", real(`${QZ}; Witton y Habib 2010, PLoS ONE 5(11): e13982`)),
    med("ala de membrana (patagio) tendida entre el brazo, el antebrazo y los dedos largos hasta el flanco, como los murciélagos; los pterosaurios la tendían de un solo dedo", real(`${BAT}; ${PT}`)),
    med("un 20 % de músculo de vuelo (pectoral) sobre la quilla del esternón: hace falta ~16 % para despegar", real("Marden 1987, J. Exp. Biol. 130: 235–258")),
    med("ojos ámbar de pupila vertical, como muchos reptiles cazadores", supuesto("nuestro, de fotos de cocodrilos y geckos")),
    med("D149: se dibuja hecho de nube (bocanadas de cúmulo congesto, blancas arriba y grises en la base, que siguen sus huesos), con ojos que brillan, rayos intranube que le cruzan el cuerpo y las alas (~0,2 s, 3–4 golpes) y bigotes de luz: un dragón del aire y las nubes, eléctrico. Las nubes y los rayos, reales (OMM; NOAA NSSL); que tengan forma de dragón, ficción", supuesto("nuestro, de las imágenes de Berón (docs/design/referencias/dragon-nubes-1.jpg, -2.jpg); fuentes en nubes/data/rayos.ts")),
    med("columna en bloques; cara de cubos", BLOQUES),
    med("proporciones del cuerpo", PROP),
  ],
});

/** El dragón de la librería: el cuadrúpedo con sus alas, cuernos, cresta, garras, pupilas y el vientre de escamas claras. */
export const DRAGON: Morfologia = {
  ...ampliar(BASE, {
    huesos: [
      ...alas(),
      ...cuernos({ en: [0.025, 0.035, -0.04], base: [-0.9, 0, -0.25], tramos: 3, largo: 0.1, grosor: [0.016, 0.005], curva: [-0.35, 0, 0.05], color: "cuerno" }),
      ...cresta(COLA.length),
      ...garras({ mano: 0.05, pie: 0.08, g: 0.04, n: 4, largo: 0.03, pies: true }),
      ...pupilas(0.018, true),
      { id: "vientre", padre: "columna-0", rol: "adorno", en: [0, -0.086, 0], tam: [0.14, 0.004, 0.24], color: "vientre" },
      { id: "quilla", padre: "columna-0", rol: "adorno", en: [0, -0.09, 0.05], tam: [0.03, 0.03, 0.14], color: "quilla" },
      { id: "vientre-cuello", padre: "cuello", rol: "adorno", en: [0, -0.041, 0.19], tam: [0.05, 0.004, 0.36], color: "vientre" },
    ],
  }),
  santuario: 3,
  // D149 (T114): un dragón de nubes eléctrico (las imágenes de Berón): su cuerpo, de bocanadas de cúmulo.
  aspecto: "nube-electrica",
};

/** Its whole length head to tail in L (snout, neck projected, trunk, tail): what the scene scales to the protectors'. */
export const LARGO_DRAGON_L = 0.12 + 0.08 + 0.38 * Math.cos(0.5) + 0.25 + 0.12 + 0.07 + COLA.reduce((a, b) => a + b, 0);

const TAU = Math.PI * 2;
const sideOf = (h: Hueso): -1 | 1 => (h.lado < 0 ? -1 : 1);

/**
 * Its pose in flight (the scene and the gallery's «Volar» and «Planear»): the wings at elevation `alas` (rad; the
 * scene gives it from its beat, domain/dragon.ts), the forearm and fingers following with a lag, the legs tucked back
 * (the hind ones trailing, as pterosaurs flew), the neck level ahead and the tail straight behind, swaying a little.
 * Resting on the wing (`dormido`) the head sinks a little (the frigatebird's sleep).
 */
export function poseVueloDragon(m: Morfologia, alas: number, t: number, aleteando: boolean, dormido = false): Pose {
  const by = new Map(m.esqueleto.map((h) => [h.id, h]));
  const giro: Record<string, [number, number, number]> = {};
  const put = (id: string, d: V3): void => {
    const h = by.get(id);
    if (!h) return;
    const s = sideOf(h);
    giro[id] = [d[0], s * d[1], s * d[2]];
  };
  const diedro = m.movimiento.planeo?.diedro ?? 0.08;
  for (const l of ["izq", "der"]) {
    put(`ala-brazo-${l}`, [0, -0.2, alas - 0.15]);
    put(`ala-antebrazo-${l}`, [0, 0.3, aleteando ? 0.35 * (alas - diedro) : 0]);
    for (const i of [1, 2, 3]) put(`ala-dedo-${i}-${l}`, [0, 0, aleteando ? 0.25 * (alas - diedro) : -0.04]);
    put(`escapula-${l}`, [0.6, 0, 0]);
    put(`humero-${l}`, [0.9, 0, 0]);
    put(`femur-v-${l}`, [1.1, 0, 0]);
    put(`tibia-v-${l}`, [0.4, 0, 0]);
  }
  put("cuello", [0.42 + (dormido ? 0.12 : 0), 0, 0]);
  // D158 (T116): the mouth open, as in dragon-nubes-2.jpg (its teeth and the light inside: cuerpo-nube.ts); asleep, ajar.
  put("mandibula", [dormido ? 0.15 : 0.5 + 0.06 * Math.sin(TAU * 0.05 * t), 0, 0]);
  // The tail straight behind (the builder curls it up 0,2 rad a segment), swaying a little from side to side.
  m.esqueleto.filter((h) => h.rol === "cola").forEach((h, i) => put(h.id, [-h.reposo[0] + 0.01 * Math.sin(TAU * 0.04 * t - i * 0.6), 0.03 * Math.sin(TAU * 0.05 * t - i * 0.5), 0]));
  for (const [id, d] of Object.entries(giro)) {
    const r = by.get(id)?.rango;
    if (!r) {
      delete giro[id];
      continue;
    }
    for (let k = 0; k < 3; k++) d[k] = Math.max(r[0][k]!, Math.min(r[1][k]!, d[k]!));
  }
  const escala: Record<string, V3> = {};
  return { giro, escala, cuerpo: { y: 0, pitch: 0, roll: 0 } };
}

/** Whether a species has the dragon's wings (gestos.ts sends its flight to `poseVueloDragon` and folds them otherwise). */
export const tieneAlasDragon = (by: ReadonlyMap<string, Hueso>): boolean => by.has("ala-brazo-der");

/**
 * The gestures of the gallery and the Cambio de forma: flying and gliding by `poseVueloDragon` (its real beat, slowed
 * for the eye); on the ground, the quadruped's gesture with the wings folded along the flanks (as bats and pterosaurs
 * walk), their membranes gathered.
 */
export function alasDragon(m: Morfologia, g: GestoId, t: number, hz: number, giro: Record<string, [number, number, number]>, escala: Record<string, V3>, cuerpo: { y: number; pitch: number; roll: number }): void {
  const by = new Map(m.esqueleto.map((h) => [h.id, h]));
  if (g === "volar" || g === "planear") {
    const amp = m.movimiento.aleteoAmp?.valor ?? 0.6;
    const diedro = m.movimiento.planeo?.diedro ?? 0.08;
    const bate = g === "volar";
    const p = poseVueloDragon(m, diedro + (bate ? amp * Math.sin(TAU * hz * t) : 0), t, bate);
    for (const k of Object.keys(giro)) delete giro[k];
    Object.assign(giro, p.giro);
    cuerpo.y = 0.35 + (bate ? 0.02 * Math.sin(TAU * hz * t - 1) : 0);
    cuerpo.pitch = 0;
    cuerpo.roll = 0;
    return;
  }
  // Plegadas: el brazo atrás, el antebrazo hacia delante junto al flanco y los dedos atrás, a lo largo del cuerpo.
  for (const h of m.esqueleto) {
    if (h.rol !== "ala-brazo" && h.rol !== "ala-dedo") continue;
    const s = sideOf(h);
    const d: V3 = h.id.startsWith("ala-brazo") ? [0, 1.3, -0.5] : h.id.startsWith("ala-antebrazo") ? [0, -2.6, 0] : [0, 2.4 - 0.4 * (h.indice ?? 0), 0];
    const r = by.get(h.id)!.rango!;
    giro[h.id] = [0, 1, 2].map((k) => Math.max(r[0][k]!, Math.min(r[1][k]!, (k === 0 ? d[0] : s * d[k]!)))) as [number, number, number];
  }
  for (const h of m.esqueleto) if (h.rol === "membrana") escala[h.id] = [1, 1, 0.25];
}
