import { estatura, insectoHumano } from "./insecto-humano";
import { HALLUCIGENIA, HYDRA, TARDIGRADO } from "./santuario2";
import { ALVINELLA, ARCTICA, CELACANTO, COSCINASTERIAS, LAMELLIBRACHIA, LIMULUS, MONORHAPHIS, NAUTILO, ROTIFERO, SOMNIOSUS, TURRITOPSIS } from "./santuario2-mas";
import { PULPO } from "./pulpo";
import { LADO, supuesto, type Hueso, type Morfologia, type V3 } from "./tipos";

/**
 * LA FORMA HUMANA DE LOS MAESTROS DEL SANTUARIO 2 (T64; Berón 2026-12-11, D68: «en tamaño gigante y con la capacidad de
 * adquirir formas humanas pues serán los maestros de sanctuary2»; docs/design/maestros-s2.md). Como los insecto-humanos
 * del santuario 3 (`insecto-humano.ts`, Berón 2026-12-07: «dos piernas grandes… y el resto de patas serán como brazos
 * con manos») y con la MISMA transformación, nunca una copia: cada criatura se arma primero como un ARMAZÓN de bloques
 * con el orden de un insecto (cabeza, tres segmentos de tronco, un abdomen y tres pares de miembros de cinco tramos), con
 * sus colores y medidas, y `insectoHumano` lo pone de pie: el tercer par, dos piernas; los otros dos, cuatro brazos con
 * mano. Así hacen las mismas tareas que los del 3 (el yoga, comer, enseñar, andar: `insecto-humano-tareas.ts`).
 *
 * Conservan los rasgos de su especie (ficción sobre lo real de `santuario2.ts` y `pulpo.ts`):
 * - el PULPO: la cabeza con sus ojos de pupila horizontal y el manto encima, la piel con ventosas en los brazos, y los
 *   otros dos de sus ocho brazos a la espalda;
 * - la HYDRA: sin ojos (no los tiene), la boca en el hipostoma y la corona de seis tentáculos con sus cnidocitos, el
 *   cuerpo verde de la columna, y el pie (el disco basal) al final de la «cola»;
 * - el TARDÍGRADO: rechoncho, la cabeza con sus dos manchas oculares y el tubo bucal con los estiletes, garras en las
 *   manos, y su cuarto par de patas, rechonchas, a la espalda;
 * - la HALLUCIGENIA: esbelta, la cabeza pequeña con dos ojos y su anillo de dientes, los tentáculos del cuello, las siete
 *   parejas de espinas por la espalda y la cola (su tronco).
 * La unidad L de cada una es la de su especie (`largo`): su tamaño gigante lo pone `aerial-sanctuary/data/maestros.ts`.
 */

interface Caja {
  /** Ancho, alto y largo (L). */
  readonly w: number;
  readonly h: number;
  readonly l: number;
}
interface Armazon {
  readonly torso: Caja;
  readonly cabeza: Caja;
  /** Segmentos del abdomen (la «cola»), del primero al último. */
  readonly abdomen: readonly Caja[];
  /** Largo de los tramos de cada par (coxa, trocánter, fémur, tibia, tarso) y su grosor. */
  readonly pata: readonly [number, number, number, number, number];
  readonly grosor: number;
  readonly color: { readonly torso: string; readonly cabeza: string; readonly abdomen: string; readonly patas: string };
}

const BASE_PALETA = { ojos: 0x151515, tarsos: 0x777777 } as const;

/** El armazón de bloques con el orden de un insecto (mesotórax en el centro, protórax y cabeza delante, el resto detrás). */
function armazon(a: Armazon): Hueso[] {
  const hs: Hueso[] = [];
  const T = a.torso;
  const tl = T.l / 3;
  hs.push({ id: "mesotorax", padre: null, rol: "mesotorax", lado: 0, en: [0, 0.3, 0], reposo: [0, 0, 0], centro: [0, 0, 0], tam: [T.w, T.h, tl], color: a.color.torso });
  hs.push({ id: "protorax", padre: "mesotorax", rol: "protorax", lado: 0, en: [0, 0, tl / 2], reposo: [0, 0, 0], centro: [0, 0, tl / 2], tam: [T.w * 0.95, T.h * 0.95, tl], color: a.color.torso });
  hs.push({ id: "cabeza", padre: "protorax", rol: "cabeza", lado: 0, en: [0, 0, tl], reposo: [0, 0, 0], centro: [0, 0, a.cabeza.l / 2], tam: [a.cabeza.w, a.cabeza.h, a.cabeza.l], color: a.color.cabeza });
  hs.push({ id: "metatorax", padre: "mesotorax", rol: "metatorax", lado: 0, en: [0, 0, -tl / 2], reposo: [0, 0, 0], centro: [0, 0, -tl / 2], tam: [T.w * 0.95, T.h * 0.95, tl], color: a.color.torso });
  let padre = "metatorax";
  let atras = tl;
  a.abdomen.forEach((c, j) => {
    hs.push({ id: `abdomen-${j}`, padre, rol: "abdomen", lado: 0, indice: j, en: [0, 0, -atras], reposo: [0, 0, 0], centro: [0, 0, -c.l / 2], tam: [c.w, c.h, c.l], color: a.color.abdomen });
    padre = `abdomen-${j}`;
    atras = c.l;
  });
  const [cx, tr, fe, ti, ta] = a.pata;
  const g = a.grosor;
  (["protorax", "mesotorax", "metatorax"] as const).forEach((seg, par) => {
    for (const s of [-1, 1] as const) {
      const id = `pata-${par}-${LADO(s)}`;
      hs.push({ id: `${id}-coxa`, padre: seg, rol: "coxa", lado: s, indice: par, en: [s * T.w * 0.32, -T.h * 0.3, 0], reposo: [0, 0, s * 0.6], centro: [0, -cx / 2, 0], tam: [g * 1.5, cx, g * 1.5], color: a.color.patas });
      hs.push({ id: `${id}-trocanter`, padre: `${id}-coxa`, rol: "trocanter", lado: s, indice: par, en: [0, -cx, 0], reposo: [0, 0, 0], centro: [0, -tr / 2, 0], tam: [g * 1.2, tr, g * 1.2], color: a.color.patas });
      hs.push({ id: `${id}-femur`, padre: `${id}-trocanter`, rol: "femur", lado: s, indice: par, en: [0, -tr, 0], reposo: [0, 0, 0], centro: [0, -fe / 2, 0], tam: [g * 1.25, fe, g * 1.25], color: a.color.patas });
      hs.push({ id: `${id}-tibia`, padre: `${id}-femur`, rol: "tibia", lado: s, indice: par, en: [0, -fe, 0], reposo: [0, 0, 0], centro: [0, -ti / 2, 0], tam: [g, ti, g], color: a.color.patas });
      hs.push({ id: `${id}-tarso`, padre: `${id}-tibia`, rol: "tarso", lado: s, indice: par, en: [0, -ti, 0], reposo: [0, 0, 0], centro: [0, -ta / 2, 0], tam: [g * 0.8, ta, g * 0.8], color: "tarsos" });
      hs.push({ id: `${id}-unas`, padre: `${id}-tarso`, rol: "adorno", lado: s, indice: par, en: [0, -ta, 0], reposo: [0, 0, 0], centro: [0, -g * 0.3, 0], tam: [g * 1.1, g * 0.6, g * 0.5], color: "ojos" });
    }
  });
  return hs;
}

/** Un adorno (lo que solo se ve: no se mueve por su cuenta). */
const adorno = (id: string, padre: string, en: V3, tam: V3, color: string, reposo: V3 = [0, 0, 0], lado: -1 | 0 | 1 = 0): Hueso => ({ id, padre, rol: "adorno", lado, en, reposo, centro: [0, 0, 0], tam, color });
/** Una cadena de adornos (un tentáculo, un brazo a la espalda): `n` tramos de largo `l` y grosor `g`, curvándose `c` cada uno. */
function cadena(base: string, padre: string, en: V3, reposo: V3, n: number, l: number, g: number, color: string, c = 0.15, lado: -1 | 0 | 1 = 0): Hueso[] {
  const out: Hueso[] = [];
  let p = padre;
  for (let i = 0; i < n; i++) {
    const id = `${base}-${i}`;
    const gi = g * (1 - (0.5 * i) / Math.max(1, n - 1));
    out.push({ id, padre: p, rol: "adorno", lado, en: i === 0 ? en : [0, -l, 0], reposo: i === 0 ? reposo : [c, 0, 0], centro: [0, -l / 2, 0], tam: [gi, l * 1.1, gi], color });
    p = id;
  }
  return out;
}

/** El maestro con su armazón y sus rasgos, puesto de pie. */
function humana(m: Morfologia, a: Armazon, rasgos: (hs: Hueso[]) => void, paleta: Readonly<Record<string, number>>, que: string): Morfologia {
  const hs = armazon(a);
  rasgos(hs);
  const base: Morfologia = { ...m, plan: "insecto", esqueleto: hs, paleta: { ...BASE_PALETA, ...paleta } };
  const h = insectoHumano(base);
  return {
    ...h,
    id: `${m.id}-humano`,
    nombre: `${m.nombre.split(" (")[0]} (forma humana)`,
    medidas: [{ que: `Forma humana: ${que}`, fuente: supuesto("ficción del diseñador, Berón 2026-12-11 (D68): criaturas acuáticas gigantes con forma humana, maestros del santuario 2") }, ...h.medidas],
  };
}

const LADOS = [-1, 1] as const;

/** EL PULPO: la cabeza con los ojos y el manto encima; ocho brazos: cuatro brazos, dos piernas y dos a la espalda. */
export const PULPO_HUMANO: Morfologia = humana(
  PULPO,
  { torso: { w: 0.42, h: 0.3, l: 0.66 }, cabeza: { w: 0.5, h: 0.42, l: 0.36 }, abdomen: [{ w: 0.3, h: 0.24, l: 0.16 }, { w: 0.22, h: 0.18, l: 0.12 }], pata: [0.06, 0.05, 0.4, 0.38, 0.22], grosor: 0.07, color: { torso: "piel", cabeza: "piel", abdomen: "piel", patas: "piel" } },
  (hs) => {
    // El manto: el saco que sube por detrás de la cabeza (la cabeza mira al frente: su +y local es su nuca).
    hs.push({ id: "manto", padre: "cabeza", rol: "manto", lado: 0, en: [0, 0.16, -0.08], reposo: [-0.5, 0, 0], centro: [0, 0.32, 0], tam: [0.46, 0.68, 0.44], color: "piel", blando: true });
    hs.push({ id: "sifon", padre: "cabeza", rol: "sifon", lado: 0, en: [0.16, -0.06, 0.06], reposo: [0, 0, 0], centro: [0, 0, 0.04], tam: [0.06, 0.06, 0.1], color: "piel", blando: true });
    for (const s of LADOS) {
      hs.push(adorno(`ojo-${LADO(s)}`, "cabeza", [s * 0.2, 0.06, 0.33], [0.1, 0.12, 0.08], "ojo", [0, 0, 0], s));
      // La pupila del pulpo: una raya horizontal.
      hs.push(adorno(`pupila-${LADO(s)}`, `ojo-${LADO(s)}`, [0, 0, 0.04], [0.08, 0.018, 0.02], "pupila", [0, 0, 0], s));
      // Las ventosas a lo largo del antebrazo y de la pierna (por delante).
      for (const par of [0, 1, 2]) for (const [pieza, k] of [["femur", 0.5], ["tibia", 0.4], ["tibia", 0.8]] as const) hs.push(adorno(`ventosa-${par}-${LADO(s)}-${pieza}-${k * 10}`, `pata-${par}-${LADO(s)}-${pieza}`, [0, -0.38 * k, 0.04], [0.05, 0.05, 0.025], "ventosa", [0, 0, 0], s));
      // Los otros dos brazos, a la espalda, cayendo hacia el suelo.
      hs.push(...cadena(`brazo-espalda-${LADO(s)}`, "metatorax", [s * 0.12, 0.1, -0.1], [-0.4, 0, s * 0.3], 6, 0.14, 0.07, "piel", 0.12, s));
    }
  },
  { piel: 0x5fc2b8, ventosa: 0xd9f2ea, ojo: 0xe6d27a, pupila: 0x0d0d10, tarsos: 0x4aa69e, ojos: 0xd9f2ea },
  "el manto sobre la cabeza, sus ojos de pupila horizontal, ventosas en los brazos y las piernas, y dos brazos más a la espalda (ocho en total)",
);

/** LA HYDRA: sin ojos, la boca en el hipostoma, la corona de tentáculos y el pie al final de la cola. */
export const HYDRA_HUMANA: Morfologia = humana(
  HYDRA,
  { torso: { w: 0.3, h: 0.22, l: 0.5 }, cabeza: { w: 0.2, h: 0.2, l: 0.22 }, abdomen: [{ w: 0.16, h: 0.14, l: 0.16 }, { w: 0.12, h: 0.12, l: 0.14 }, { w: 0.18, h: 0.18, l: 0.05 }], pata: [0.04, 0.04, 0.3, 0.28, 0.16], grosor: 0.05, color: { torso: "columna", cabeza: "columna", abdomen: "columna", patas: "columna" } },
  (hs) => {
    // La boca en la punta del hipostoma (la cara de la cabeza, que mira al frente).
    hs.push(adorno("boca", "cabeza", [0, -0.03, 0.23], [0.06, 0.04, 0.02], "boca"));
    // La corona: seis tentáculos alrededor de la cabeza, hacia arriba y afuera, con sus baterías de cnidocitos.
    for (let k = 0; k < 6; k++) {
      const a = (2 * Math.PI * k) / 6;
      const s: -1 | 1 = Math.sin(a) < -1e-6 ? -1 : 1;
      hs.push(adorno(`tentaculo-${k}`, "cabeza", [Math.sin(a) * 0.08, Math.cos(a) * 0.08, 0.12], [0.03, 0.03, 0.03], "tentaculo", [0, 0, -a], s));
      const t = cadena(`tentaculo-${k}-t`, `tentaculo-${k}`, [0, 0, 0], [Math.PI - 0.5, 0, 0], 5, 0.13, 0.03, "tentaculo", 0.18, s);
      hs.push(...t);
      for (const i of [1, 3]) hs.push(adorno(`cnido-${k}-${i}`, t[i]!.id, [0, -0.06, 0], [0.035, 0.02, 0.035], "cnido"));
    }
    // El pie: el disco basal al final de la cola.
    hs.push(adorno("disco-basal", "abdomen-2", [0, 0, -0.05], [0.22, 0.22, 0.03], "pie"));
  },
  { columna: 0x9fbf6a, tentaculo: 0xb8d48a, boca: 0x4a3a2a, cnido: 0xf0f4e0, pie: 0xc9b38a, tarsos: 0x8fb05c, ojos: 0xb8d48a },
  "la columna verde, sin ojos, la boca en el hipostoma, la corona de seis tentáculos con cnidocitos y el pie (el disco basal) al final de la cola",
);

/** EL TARDÍGRADO: rechoncho, con sus estiletes, sus garras y el cuarto par de patas a la espalda. */
export const TARDIGRADO_HUMANO: Morfologia = humana(
  TARDIGRADO,
  { torso: { w: 0.4, h: 0.34, l: 0.5 }, cabeza: { w: 0.28, h: 0.26, l: 0.22 }, abdomen: [{ w: 0.36, h: 0.3, l: 0.16 }], pata: [0.04, 0.03, 0.22, 0.2, 0.12], grosor: 0.1, color: { torso: "cuerpo", cabeza: "cuerpo", abdomen: "cuerpo", patas: "cuerpo" } },
  (hs) => {
    hs.push(adorno("tubo-bucal", "cabeza", [0, -0.04, 0.24], [0.08, 0.07, 0.06], "boca"));
    for (const s of LADOS) {
      hs.push({ id: `estilete-${LADO(s)}`, padre: "tubo-bucal", rol: "mandibula-insecto", lado: s, en: [s * 0.02, 0, 0.03], reposo: [0, s * 0.15, 0], centro: [0, 0, 0.025], tam: [0.014, 0.014, 0.05], color: "garra", rango: [[-0.3, -0.4, 0], [0.3, 0.4, 0]] });
      hs.push(adorno(`ojo-${LADO(s)}`, "cabeza", [s * 0.09, 0.06, 0.2], [0.04, 0.04, 0.03], "ojo", [0, 0, 0], s));
      // El cuarto par, rechoncho y con sus garras, a la espalda (en su animal, al final del cuerpo y hacia atrás).
      const p = cadena(`pata-trasera-${LADO(s)}`, "abdomen-0", [s * 0.12, -0.08, -0.1], [0.9, 0, s * 0.3], 2, 0.1, 0.1, "cuerpo", 0.2, s);
      hs.push(...p, adorno(`garra-trasera-${LADO(s)}`, p[1]!.id, [0, -0.1, 0.02], [0.06, 0.04, 0.03], "garra", [0, 0, 0], s));
    }
  },
  { cuerpo: 0xd8b89a, boca: 0x6a4a3a, garra: 0x3a2a20, ojo: 0x1a1010, tarsos: 0xc9a888, ojos: 0x3a2a20 },
  "rechoncho, la cabeza con dos manchas oculares, el tubo bucal con sus estiletes, garras en manos y pies, y su cuarto par de patas a la espalda",
);

/** LA HALLUCIGENIA: esbelta, dos ojos, el anillo de dientes, los tentáculos del cuello y siete parejas de espinas. */
export const HALLUCIGENIA_HUMANA: Morfologia = humana(
  HALLUCIGENIA,
  { torso: { w: 0.12, h: 0.1, l: 0.28 }, cabeza: { w: 0.08, h: 0.07, l: 0.08 }, abdomen: [0.1, 0.1, 0.1, 0.1].map((l, j) => ({ w: 0.09 - 0.01 * j, h: 0.08 - 0.01 * j, l })), pata: [0.015, 0.015, 0.12, 0.11, 0.06], grosor: 0.022, color: { torso: "cuerpo", cabeza: "cuerpo", abdomen: "cuerpo", patas: "cuerpo" } },
  (hs) => {
    hs.push(adorno("boca", "cabeza", [0, -0.015, 0.085], [0.035, 0.02, 0.01], "boca"));
    for (const s of LADOS) {
      hs.push(adorno(`ojo-${LADO(s)}`, "cabeza", [s * 0.025, 0.02, 0.07], [0.014, 0.014, 0.014], "ojo", [0, 0, 0], s));
      // Los tentáculos del cuello, finos, colgando bajo la barbilla.
      for (let k = 0; k < 3; k++) hs.push(...cadena(`tentaculo-${k}-${LADO(s)}`, "protorax", [s * 0.03, -0.04, 0.08 - 0.02 * k], [0.2, 0, s * 0.3], 2, 0.05, 0.012, "cuerpo", 0.1, s));
    }
    // Siete parejas de espinas por la espalda: tres en el tronco y cuatro en la cola, de la nuca a la punta.
    const sitios: readonly (readonly [string, number])[] = [["protorax", 0.07], ["mesotorax", 0], ["metatorax", -0.07], ["abdomen-0", -0.05], ["abdomen-1", -0.05], ["abdomen-2", -0.05], ["abdomen-3", -0.05]];
    sitios.forEach(([seg, z], k) => {
      for (const s of LADOS) hs.push({ id: `espina-${k}-${LADO(s)}`, padre: seg, rol: "espina", lado: s, indice: k, en: [s * 0.03, 0.04, z], reposo: [-0.25, 0, -s * 0.35], centro: [0, 0.07, 0], tam: [0.014, 0.14 + 0.02 * Math.min(k, 3), 0.014], color: "espina" });
    });
  },
  { cuerpo: 0xc98a6a, boca: 0x5a2a2a, ojo: 0x101010, espina: 0xe8dcc0, tarsos: 0xb87a5a, ojos: 0x3a2a20 },
  "esbelta, la cabeza pequeña con dos ojos y su anillo de dientes, los tentáculos del cuello y siete parejas de espinas por la espalda y la cola",
);

// ── T72 (D86): los once maestros nuevos ──────────────────────────────────────────────────────────────────────────────

/**
 * De pie, tan alto como largo es su animal (`alto`, en L): toda la figura a escala (articulaciones y bloques), para que
 * la forma humana no pase del tamaño de su especie (D87: los maestros del 2 hasta 60 m).
 */
function aAltura(m: Morfologia, alto: number): Morfologia {
  const k = alto / estatura(m);
  const x = (v: V3): V3 => [v[0] * k, v[1] * k, v[2] * k];
  return { ...m, esqueleto: m.esqueleto.map((h) => ({ ...h, en: x(h.en), centro: x(h.centro), tam: x(h.tam) })) };
}

/** Un armazón de proporciones humanas corrientes, de un solo color (`c`), con el ancho y la cola de cada uno. */
const cuerpo = (w: number, cola: number, c: string, grosor = 0.06): Armazon => ({
  torso: { w, h: w * 0.75, l: 0.5 },
  cabeza: { w: w * 0.6, h: w * 0.55, l: w * 0.6 },
  abdomen: Array.from({ length: cola }, (_, j) => ({ w: w * (0.7 - 0.1 * j), h: w * (0.55 - 0.08 * j), l: 0.12 })),
  pata: [0.04, 0.04, 0.32, 0.3, 0.16],
  grosor,
  color: { torso: c, cabeza: c, abdomen: c, patas: c },
});
/** Dos ojos en la cara (la cara mira al frente: su +z), de tamaño `t`, a `x` del centro. */
const ojos = (hs: Hueso[], x: number, y: number, z: number, t: number, color = "ojo"): void => {
  for (const s of LADOS) hs.push(adorno(`ojo-${LADO(s)}`, "cabeza", [s * x, y, z], [t, t, t * 0.7], color, [0, 0, 0], s));
};

/** EL ROTÍFERO: la corona de dos ruedas de cilios sobre la cabeza, las dos manchas rojas, los trofos y el pie con espolones en la cola. */
export const ROTIFERO_HUMANO: Morfologia = aAltura(humana(
  ROTIFERO, cuerpo(0.3, 3, "cuerpo"),
  (hs) => {
    for (const s of LADOS) {
      hs.push(adorno(`rueda-${LADO(s)}`, "cabeza", [s * 0.08, 0.12, 0.04], [0.14, 0.14, 0.03], "cilios", [0, s * 0.3, 0], s));
      hs.push(adorno(`espolon-${LADO(s)}`, "abdomen-2", [s * 0.03, 0, -0.1], [0.02, 0.02, 0.08], "cuerpo", [0, s * 0.3, 0], s));
    }
    ojos(hs, 0.04, 0.05, 0.1, 0.03);
    hs.push(adorno("trofos", "cabeza", [0, -0.05, 0.1], [0.06, 0.03, 0.03], "trofo"));
  },
  { cuerpo: 0xe8d8c8, cilios: 0xf8f4e8, ojo: 0xc8202a, trofo: 0x8a6a4a, tarsos: 0xd8c8b8, ojos: 0x8a6a4a },
  "la corona de dos ruedas de cilios sobre la cabeza, las dos manchas rojas, los trofos en la boca y el pie con sus espolones",
), 0.95);

/** EL NAUTILO: la concha enrollada a la espalda, la capucha sobre la cabeza, los ojos de agujero y los tentáculos bajo la cara. */
export const NAUTILO_HUMANO: Morfologia = aAltura(humana(
  NAUTILO, cuerpo(0.34, 2, "carne"),
  (hs) => {
    hs.push(adorno("capucha", "cabeza", [0, 0.09, 0], [0.22, 0.05, 0.22], "capucha"));
    ojos(hs, 0.1, 0.02, 0.08, 0.05);
    for (let k = 0; k < 8; k++) hs.push(...cadena(`tentaculo-${k}`, "cabeza", [-0.07 + 0.02 * k, -0.08, 0.1], [0.2, 0, 0], 2, 0.05, 0.02, "carne", 0.2));
    // La concha a la espalda, como una mochila enrollada.
    [[0.3, 0.3, 0], [0.24, 0.24, 0.12], [0.18, 0.18, 0.2]].forEach(([w, h, y], k) => hs.push(adorno(`concha-${k}`, "mesotorax", [0, y!, -0.2 - 0.03 * k], [0.12, h!, w!], k % 2 ? "rayas" : "concha")));
  },
  { carne: 0xe8c8a0, capucha: 0xc89a70, ojo: 0x1a1a1a, concha: 0xf2ead8, rayas: 0xb06a3a, tarsos: 0xd8b890, ojos: 0x1a1a1a },
  "la concha de cámaras a la espalda, la capucha sobre la cabeza, los ojos de agujero y los tentáculos bajo la cara",
), 1.15);

/** LA MEDUSA INMORTAL: la campana transparente sobre la cabeza como un casco, el estómago rojo que se ve en el pecho y los tentáculos finos que le cuelgan del borde. */
export const TURRITOPSIS_HUMANA: Morfologia = aAltura(humana(
  TURRITOPSIS, cuerpo(0.3, 2, "piel", 0.05),
  (hs) => {
    hs.push(adorno("campana", "cabeza", [0, 0.08, 0], [0.36, 0.26, 0.36], "campana"));
    hs.push(adorno("estomago", "mesotorax", [0, 0.02, 0.1], [0.14, 0.18, 0.06], "estomago"));
    for (let k = 0; k < 12; k++) {
      const a = (2 * Math.PI * k) / 12;
      hs.push(...cadena(`tentaculo-${k}`, "cabeza", [Math.sin(a) * 0.17, -0.04, Math.cos(a) * 0.17], [0, 0, 0], 4, 0.07, 0.022, "tentaculo", 0.05));
    }
    ojos(hs, 0.05, 0.0, 0.1, 0.025, "bulbo");
  },
  { piel: 0xd8eef4, campana: 0x9fd4e8, estomago: 0xd8302a, tentaculo: 0xf4b8a8, bulbo: 0xe86a3a, tarsos: 0xc8e0e8, ojos: 0xe86a3a },
  "la campana transparente como un casco, el estómago rojo que se ve en el pecho y los tentáculos finos colgando del borde (sin ojos: los bulbos del borde, naranjas)",
), 0.95);

/** LA ESTRELLA DE MAR: el disco a la espalda con los brazos que le faltan aún cortos (los que rehace al dividirse), la piel de espinas y una mancha ocular roja en la punta de cada mano. */
export const COSCINASTERIAS_HUMANA: Morfologia = aAltura(humana(
  COSCINASTERIAS, cuerpo(0.34, 2, "piel"),
  (hs) => {
    hs.push(adorno("disco", "mesotorax", [0, 0.04, -0.12], [0.18, 0.18, 0.04], "piel"));
    // Los tres brazos que vuelven a crecer, cortos, a la espalda (sus otros cuatro son los brazos y las piernas).
    for (let k = 0; k < 3; k++) hs.push(adorno(`brazo-nuevo-${k}`, "mesotorax", [-0.1 + 0.1 * k, 0.12 - 0.04 * Math.abs(k - 1), -0.14], [0.05, 0.12, 0.04], "piel", [0, 0, (k - 1) * 0.6]));
    for (const seg of ["protorax", "mesotorax", "metatorax", "abdomen-0"]) for (const s of LADOS) hs.push(adorno(`espinas-${seg}-${LADO(s)}`, seg, [s * 0.15, 0.06, 0.02], [0.03, 0.03, 0.03], "espina", [0, 0, 0], s));
    for (const s of LADOS) for (const par of [0, 1]) hs.push(adorno(`ocelo-${par}-${LADO(s)}`, `pata-${par}-${LADO(s)}-tarso`, [0, -0.08, 0], [0.025, 0.025, 0.025], "ocelo", [0, 0, 0], s));
    ojos(hs, 0.06, 0.04, 0.1, 0.03, "ocelo");
    hs.push(adorno("madreporita", "cabeza", [0.04, 0.1, 0], [0.04, 0.015, 0.04], "mancha"));
    // Las manchas pardas de su piel crema azulada.
    for (const [seg, x, y] of [["mesotorax", -0.08, 0.02], ["protorax", 0.09, -0.03], ["abdomen-0", 0.03, 0.04], ["metatorax", -0.05, -0.05]] as const) hs.push(adorno(`mancha-${seg}`, seg, [x, y, 0.12], [0.07, 0.06, 0.01], "parda"));
  },
  { piel: 0xd4d8e8, espina: 0xf4f0f8, ocelo: 0xd02a2a, mancha: 0xd8a040, parda: 0x8a6448, tarsos: 0xb8b8c8, ojos: 0xd02a2a },
  "crema azulada, el disco a la espalda con tres brazos cortos que vuelven a crecer, la piel de espinas, la madreporita naranja en la cabeza y una mancha ocular roja en la punta de cada mano",
), 0.95);

/** EL TIBURÓN DE GROENLANDIA: gris pardo y macizo, la cabeza roma de tiburón con sus ojos pálidos (y el copépodo colgando), la dorsal y la cola. */
export const SOMNIOSUS_HUMANO: Morfologia = aAltura(humana(
  SOMNIOSUS, cuerpo(0.4, 3, "piel", 0.08),
  (hs) => {
    ojos(hs, 0.11, 0.03, 0.12, 0.035);
    for (const s of LADOS) hs.push(adorno(`copepodo-${LADO(s)}`, `ojo-${LADO(s)}`, [0, -0.02, 0.01], [0.01, 0.04, 0.01], "copepodo", [0, 0, 0], s));
    hs.push(adorno("hocico", "cabeza", [0, 0, 0.14], [0.2, 0.12, 0.08], "piel"));
    hs.push(adorno("boca", "cabeza", [0, -0.07, 0.12], [0.16, 0.02, 0.04], "boca"));
    hs.push(adorno("dorsal", "mesotorax", [0, 0.12, -0.1], [0.02, 0.1, 0.1], "piel"), adorno("caudal", "abdomen-2", [0, 0.04, -0.1], [0.02, 0.22, 0.1], "piel", [0.3, 0, 0]));
    for (const s of LADOS) hs.push(adorno(`branquias-${LADO(s)}`, "protorax", [s * 0.2, 0.02, 0.06], [0.01, 0.08, 0.06], "boca", [0, 0, 0], s));
  },
  { piel: 0x5a5a58, ojo: 0x9ab0b8, copepodo: 0xe8e0c0, boca: 0x3a3a38, tarsos: 0x4a4a48, ojos: 0x9ab0b8 },
  "gris pardo y macizo, la cabeza roma de tiburón con los ojos pálidos (y el copépodo que le cuelga de cada uno), las hendiduras de las branquias, la dorsal y la cola",
), 0.95);

/** LA ESPONJA DE VIDRIO: la espícula de vidrio como un bastón que le atraviesa la espalda de los pies a encima de la cabeza, el cuerpo poroso y el ósculo en la coronilla. */
export const MONORHAPHIS_HUMANA: Morfologia = aAltura(humana(
  MONORHAPHIS, cuerpo(0.36, 2, "esponja"),
  (hs) => {
    hs.push(adorno("espicula", "mesotorax", [0, 0.1, -0.12], [0.03, 1.1, 0.03], "vidrio"));
    hs.push(adorno("osculo", "cabeza", [0, 0.1, 0], [0.1, 0.03, 0.1], "poro"));
    for (let k = 0; k < 8; k++) hs.push(adorno(`poro-${k}`, k < 4 ? "mesotorax" : "abdomen-0", [(k % 2 ? 1 : -1) * 0.1, -0.04 + 0.04 * (k % 3), 0.1], [0.03, 0.03, 0.01], "poro"));
  },
  { esponja: 0xe0d0b0, vidrio: 0xe8f4f0, poro: 0x8a7a5a, tarsos: 0xd0c0a0, ojos: 0x8a7a5a },
  "el cuerpo poroso color arena, sin ojos, el ósculo en la coronilla y la espícula de vidrio, larga como un bastón, que le atraviesa la espalda",
), 0.95);

/** LA ALMEJA DE ISLANDIA: las dos valvas oscuras con sus anillos a la espalda y el pecho como una armadura, el pie y los dos sifones bajo la cara. */
export const ARCTICA_HUMANA: Morfologia = aAltura(humana(
  ARCTICA, cuerpo(0.36, 2, "carne"),
  (hs) => {
    for (const s of LADOS) hs.push(adorno(`valva-${LADO(s)}`, "mesotorax", [s * 0.12, 0.02, -0.04], [0.06, 0.4, 0.34], "concha", [0, 0, s * 0.15], s));
    for (let i = 0; i < 4; i++) for (const s of LADOS) hs.push(adorno(`anillo-${i}-${LADO(s)}`, `valva-${LADO(s)}`, [s * 0.032, -0.14 + 0.09 * i, 0], [0.006, 0.012, 0.32 - 0.04 * i], "anillo", [0, 0, 0], s));
    hs.push(adorno("sifon-entrada", "cabeza", [-0.03, -0.06, 0.12], [0.03, 0.03, 0.06], "carne"), adorno("sifon-salida", "cabeza", [0.03, -0.06, 0.12], [0.03, 0.03, 0.06], "carne"));
    hs.push(adorno("charnela", "cabeza", [0, 0.1, 0], [0.2, 0.05, 0.16], "concha"));
  },
  { carne: 0xe8c8a0, concha: 0x3a2a1a, anillo: 0x5a4430, tarsos: 0xd8b890, ojos: 0x3a2a1a },
  "las dos valvas casi negras, con sus anillos de crecimiento, a los costados como una armadura, sin ojos, la charnela sobre la cabeza y los dos sifones bajo la cara",
), 0.95);

/** EL GUSANO DE TUBO DE LAS FILTRACIONES FRÍAS: el tubo pardo y fino con sus anillos por la espalda, raíces al final de la cola y el penacho rojo en lugar de pelo. */
export const LAMELLIBRACHIA_HUMANO: Morfologia = aAltura(humana(
  LAMELLIBRACHIA, cuerpo(0.26, 3, "carne", 0.05),
  (hs) => {
    for (let k = 0; k < 6; k++) hs.push(...cadena(`penacho-${k}`, "cabeza", [-0.06 + 0.024 * k, 0.1, 0], [Math.PI - 0.3 + 0.1 * (k - 2.5), 0, 0], 2, 0.06, 0.025, "penacho", -0.15));
    for (const seg of ["mesotorax", "metatorax", "abdomen-0", "abdomen-1", "abdomen-2"]) hs.push(adorno(`tubo-${seg}`, seg, [0, 0, -0.06], [0.22, 0.2, 0.08], "tubo"), adorno(`anillo-${seg}`, seg, [0, 0.06, -0.06], [0.24, 0.015, 0.09], "anillo"));
    // Las raíces del tubo, al final de su cola.
    for (let k = 0; k < 3; k++) hs.push(adorno(`raiz-${k}`, "abdomen-2", [0, 0, -0.1], [0.012, 0.012, 0.1], "tubo", [0, (k - 1) * 0.6, 0]));
  },
  { carne: 0xe8c8b0, penacho: 0xc8222a, tubo: 0xd8cfb8, anillo: 0xb8ae96, tarsos: 0xd8b8a0, ojos: 0xe8c8b0 },
  "el penacho rojo en lugar de pelo, sin ojos ni boca, el tubo pardo con sus anillos por la espalda como una armadura y las raíces finas al final de la cola",
), 0.95);

/** EL GUSANO DE POMPEYA (T101): las cuatro branquias rojas en lugar de pelo, el vellón blanco de bacterias por la espalda y el tubo al final de la cola. */
export const ALVINELLA_HUMANO: Morfologia = aAltura(humana(
  ALVINELLA, cuerpo(0.26, 3, "carne", 0.05),
  (hs) => {
    for (let k = 0; k < 4; k++) hs.push(...cadena(`branquia-${k}`, "cabeza", [-0.05 + 0.033 * k, 0.1, 0], [Math.PI - 0.35 + 0.23 * (k - 1.5), 0, 0], 2, 0.07, 0.03, "branquia", -0.15));
    for (const seg of ["mesotorax", "metatorax", "abdomen-0", "abdomen-1"]) hs.push(adorno(`vellon-${seg}`, seg, [0, 0, -0.07], [0.22, 0.2, 0.08], "vellon"));
    hs.push(adorno("tubo-cola", "abdomen-2", [0, 0, -0.08], [0.1, 0.1, 0.14], "tubo"));
  },
  { carne: 0xc8c0b8, branquia: 0xc8202a, vellon: 0xece6d6, tubo: 0xb8a890, tarsos: 0xb8b0a8, ojos: 0xc8c0b8 },
  "las cuatro branquias rojas en lugar de pelo, sin ojos, el vellón blanco de bacterias por la espalda y su tubo de las chimeneas al final de la cola",
), 0.95);

/** EL CANGREJO HERRADURA: el caparazón de herradura a la espalda, los ojos compuestos a los lados y el telson como cola. */
export const LIMULUS_HUMANO: Morfologia = aAltura(humana(
  LIMULUS, cuerpo(0.36, 2, "caparazon", 0.06),
  (hs) => {
    hs.push(adorno("herradura", "mesotorax", [0, 0.06, -0.08], [0.6, 0.5, 0.06], "caparazon"));
    hs.push(adorno("telson", "abdomen-1", [0, 0, -0.1], [0.03, 0.03, 0.34], "caparazon", [0.5, 0, 0]));
    ojos(hs, 0.11, 0.05, 0.08, 0.05);
    for (const s of LADOS) hs.push(adorno(`queli-${LADO(s)}`, "cabeza", [s * 0.03, -0.08, 0.1], [0.02, 0.04, 0.03], "patas", [0, 0, 0], s));
  },
  { caparazon: 0x8a6a3a, patas: 0x6a4a2a, ojo: 0x1a1a1a, tarsos: 0x6a4a2a, ojos: 0x1a1a1a },
  "el caparazón de herradura a la espalda como un escudo, los ojos compuestos a los lados, las quelíceras y el telson de cola",
), 0.95);

/** EL CELACANTO: azul con manchas blancas, la cabeza de pez con su boca grande y las aletas lobuladas en los codos y las rodillas. */
export const CELACANTO_HUMANO: Morfologia = aAltura(humana(
  CELACANTO, cuerpo(0.36, 3, "piel", 0.07),
  (hs) => {
    ojos(hs, 0.1, 0.04, 0.12, 0.05);
    hs.push(adorno("boca", "cabeza", [0, -0.07, 0.14], [0.14, 0.03, 0.04], "aleta"));
    hs.push(adorno("dorsal", "mesotorax", [0, 0.12, -0.08], [0.02, 0.14, 0.1], "aleta"), adorno("caudal", "abdomen-2", [0, 0, -0.08], [0.02, 0.2, 0.1], "aleta"));
    for (const s of LADOS) for (const par of [0, 1, 2]) hs.push(adorno(`lobulo-${par}-${LADO(s)}`, `pata-${par}-${LADO(s)}-femur`, [0, -0.2, -0.05], [0.04, 0.12, 0.08], "aleta", [0, 0, 0], s));
    for (let k = 0; k < 6; k++) hs.push(adorno(`mancha-${k}`, k < 3 ? "mesotorax" : "abdomen-0", [(k % 2 ? 1 : -1) * 0.12, -0.05 + 0.05 * (k % 3), 0.06], [0.05, 0.05, 0.01], "mancha"));
  },
  { piel: 0x2a3a6a, aleta: 0x3a4a7a, ojo: 0x8aa0a0, mancha: 0xe8ecf0, tarsos: 0x2a3a6a, ojos: 0x8aa0a0 },
  "azul con manchas blancas, la cabeza de pez con su boca, la dorsal y la cola, y aletas lobuladas en los brazos y las piernas",
), 0.95);

/** La forma humana de cada maestro del santuario 2, por su especie. */
export const FORMA_HUMANA_S2: Readonly<Record<string, Morfologia>> = {
  pulpo: PULPO_HUMANO,
  hydra: HYDRA_HUMANA,
  tardigrado: TARDIGRADO_HUMANO,
  hallucigenia: HALLUCIGENIA_HUMANA,
  turritopsis: TURRITOPSIS_HUMANA,
  coscinasterias: COSCINASTERIAS_HUMANA,
  rotifero: ROTIFERO_HUMANO,
  somniosus: SOMNIOSUS_HUMANO,
  monorhaphis: MONORHAPHIS_HUMANA,
  arctica: ARCTICA_HUMANA,
  lamellibrachia: LAMELLIBRACHIA_HUMANO,
  alvinella: ALVINELLA_HUMANO,
  nautilo: NAUTILO_HUMANO,
  limulus: LIMULUS_HUMANO,
  celacanto: CELACANTO_HUMANO,
};
