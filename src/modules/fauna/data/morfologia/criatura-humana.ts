import { estatura, insectoHumano } from "./insecto-humano";
import { HALLUCIGENIA, HYDRA, TARDIGRADO } from "./santuario2";
import { ALVINELLA, ARCTICA, CELACANTO, COSCINASTERIAS, LAMELLIBRACHIA, LIMULUS, MONORHAPHIS, NAUTILO, ROTIFERO, SOMNIOSUS, TURRITOPSIS } from "./santuario2-mas";
import { PULPO } from "./pulpo";
import { PALOMA_BRAVIA, PEZ_BORRON } from "./guardianes";
import { planS2 } from "./plan-humano";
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

/** Lo que añade cada maestro: antes de ponerse de pie (tronco, cabeza, cola: cuentan para el equilibrio) y después (en sus brazos, sus piernas y su cuello, en sus marcos ya de pie). */
interface Rasgos {
  readonly antes: (hs: Hueso[]) => void;
  readonly despues?: (hs: Hueso[]) => void;
}

/**
 * H9: el cuello (plan-humano.ts): un hueso entre el pecho y la cabeza, de `largo` (L) y `ancho`, que sube la cabeza
 * para que mire al frente sobre el tronco (marco del pecho: x a la derecha, y la espalda, z arriba).
 */
function ponCuello(hs: Hueso[], largo: number, ancho: number, color: string): Hueso[] {
  const i = hs.findIndex((h) => h.id === "cabeza");
  const c = hs[i]!;
  const P = hs.find((h) => h.id === "protorax")!;
  const z0 = P.tam[2];
  const cuello: Hueso = { id: "cuello", padre: "protorax", rol: "cuello", lado: 0, en: [0, c.en[1] * 0.5, z0 * 0.92], reposo: [0, 0, 0], centro: [0, 0, largo / 2], tam: [ancho, ancho * 0.9, largo * 1.4], color, rango: [[-0.3, -0.5, -0.3], [0.3, 0.5, 0.3]] };
  const cabeza: Hueso = { ...c, padre: "cuello", en: [c.en[0], c.en[1] * 0.5, c.en[2] - z0 * 0.92 + largo] };
  return [...hs.slice(0, i), cuello, cabeza, ...hs.slice(i + 1)];
}

/** Sin los huesos de `quita` ni lo que cuelga de ellos. */
function sin(hs: readonly Hueso[], quita: (h: Hueso) => boolean): Hueso[] {
  const fuera = new Set<string>();
  for (const h of hs) if (quita(h) || (h.padre !== null && fuera.has(h.padre))) fuera.add(h.id);
  return hs.filter((h) => !fuera.has(h.id));
}

/**
 * El maestro con su armazón y sus rasgos, puesto de pie, con su PLAN de forma humana (H9, plan-humano.ts): los pares de
 * brazos que diga (el segundo par se va si es uno), el cuello si lo tiene, y lo que conserva de su animal.
 */
function humana(m: Morfologia, a: Armazon, r: Rasgos, paleta: Readonly<Record<string, number>>, que: string): Morfologia {
  const plan = planS2(m.id);
  if (!plan) throw new Error(`${m.id}: sin plan de forma humana (plan-humano.ts)`);
  const hs = armazon(a);
  r.antes(hs);
  const base: Morfologia = { ...m, plan: "insecto", esqueleto: hs, paleta: { ...BASE_PALETA, ...paleta } };
  const h = insectoHumano(base);
  let esq = plan.brazos.pares === 1 ? sin(h.esqueleto, (x) => x.id.startsWith("pata-1-")) : [...h.esqueleto];
  if (plan.cuello.largo > 0) esq = ponCuello(esq, plan.cuello.largo, a.cabeza.w * 0.72, a.color.cabeza);
  r.despues?.(esq);
  return {
    ...h,
    id: `${m.id}-humano`,
    nombre: `${m.nombre.split(" (")[0]} (forma humana)`,
    esqueleto: esq,
    medidas: [
      { que: `Forma humana: ${que}`, fuente: supuesto("ficción del diseñador, Berón 2026-12-11 (D68): criaturas acuáticas gigantes con forma humana, maestros del santuario 2") },
      { que: `Plan (H9): tronco, ${plan.tronco}; brazos, ${plan.brazos.de}; piernas, ${plan.piernas.de}; cuello, ${plan.cuello.que}`, fuente: plan.fuente },
      ...h.medidas,
    ],
  };
}

const LADOS = [-1, 1] as const;
/** Ángulo de reposo para que una cadena (que crece hacia su −y) cuelgue hacia abajo en el marco del tronco (z arriba), echada `d` atrás (+) o adelante (−). */
const CUELGA = (d = 0): number => Math.PI / 2 + d;

/**
 * EL TIBURÓN DE GROENLANDIA (H9, Berón 2026-12-15): vertical, el cuerpo grande y robusto; la gran cabeza de hocico corto
 * y redondo con la boca por debajo y sus filas de dientes (finos y puntiagudos arriba, anchos y cuadrados abajo); un
 * cuello nuevo con las cinco hendiduras branquiales; las dos dorsales pequeñas en la espalda; las pectorales a los lados
 * y los brazos por encima de ellas; las pélvicas en las caderas; la cola y la caudal, partidas en dos piernas (cada una
 * con su lóbulo de la caudal en la pantorrilla).
 */
export const SOMNIOSUS_HUMANO: Morfologia = aAltura(humana(
  SOMNIOSUS,
  { torso: { w: 0.46, h: 0.4, l: 0.6 }, cabeza: { w: 0.46, h: 0.34, l: 0.42 }, abdomen: [{ w: 0.4, h: 0.34, l: 0.12 }], pata: [0.05, 0.04, 0.34, 0.32, 0.15], grosor: 0.068, color: { torso: "piel", cabeza: "piel", abdomen: "piel", patas: "piel" } },
  {
    antes: (hs) => {
      // La gran cabeza (y arriba, z al frente): el hocico corto y redondo; la boca por debajo, entreabierta, con sus
      // filas de dientes: arriba finos y puntiagudos, abajo anchos y cuadrados, entrelazados (una sierra continua).
      hs.push(adorno("hocico", "cabeza", [0, 0.02, 0.44], [0.36, 0.24, 0.06], "piel"), adorno("hocico-punta", "cabeza", [0, 0.03, 0.48], [0.24, 0.15, 0.04], "piel"));
      hs.push(adorno("boca", "cabeza", [0, -0.195, 0.3], [0.32, 0.05, 0.1], "boca"), adorno("mandibula-baja", "cabeza", [0, -0.245, 0.27], [0.36, 0.05, 0.17], "piel"));
      for (let k = 0; k < 9; k++) {
        const x = -0.14 + 0.035 * k;
        hs.push(adorno(`diente-sup-${k}`, "cabeza", [x, -0.19, 0.355 - 2.5 * x * x], [0.014, 0.045, 0.012], "diente"));
        hs.push(adorno(`diente-inf-${k}`, "cabeza", [x, -0.208, 0.345 - 2.5 * x * x], [0.026, 0.03, 0.009], "diente"));
      }
      for (const s of LADOS) {
        hs.push(adorno(`ojo-${LADO(s)}`, "cabeza", [s * 0.225, 0.06, 0.32], [0.02, 0.04, 0.04], "ojo", [0, 0, 0], s));
        hs.push(adorno(`copepodo-${LADO(s)}`, `ojo-${LADO(s)}`, [s * 0.01, -0.03, 0.01], [0.01, 0.05, 0.01], "copepodo", [0, 0, 0], s));
        // Las pectorales a los lados del pecho (bajo los brazos), caídas y echadas atrás; las pélvicas en las caderas.
        hs.push(adorno(`pectoral-${LADO(s)}`, "mesotorax", [s * 0.29, 0.02, 0.04], [0.16, 0.025, 0.11], "aleta", [0, s * 0.65, 0], s));
        hs.push(adorno(`pectoral-punta-${LADO(s)}`, `pectoral-${LADO(s)}`, [s * 0.07, 0.03, -0.03], [0.06, 0.02, 0.06], "aleta", [0, 0, 0], s));
        hs.push(adorno(`pelvica-${LADO(s)}`, "abdomen-0", [s * 0.21, 0.04, -0.06], [0.09, 0.02, 0.06], "aleta", [0, s * 0.6, 0], s));
      }
      // Las dos dorsales pequeñas, sin espinas, en la espalda (+y), la segunda más abajo.
      hs.push(adorno("dorsal-1", "mesotorax", [0, 0.23, 0.0], [0.025, 0.08, 0.12], "aleta", [0.35, 0, 0]), adorno("dorsal-1-punta", "dorsal-1", [0, 0.05, -0.03], [0.02, 0.05, 0.06], "aleta"));
      hs.push(adorno("dorsal-2", "metatorax", [0, 0.22, -0.08], [0.022, 0.07, 0.1], "aleta", [0.35, 0, 0]), adorno("dorsal-2-punta", "dorsal-2", [0, 0.04, -0.025], [0.018, 0.04, 0.05], "aleta"));
      // El vientre algo más claro.
      hs.push(adorno("vientre", "mesotorax", [0, -0.2, 0], [0.34, 0.01, 0.18], "vientre"));
    },
    despues: (hs) => {
      // El cuello nuevo (x a la derecha, y atrás, z arriba): las cinco hendiduras branquiales a cada lado.
      for (const s of LADOS) for (let k = 0; k < 5; k++) hs.push(adorno(`branquia-${k}-${LADO(s)}`, "cuello", [s * 0.168, -0.03, 0.015 + 0.026 * k], [0.012, 0.12, 0.009], "boca", [0, 0, 0], s));
      // La caudal en las piernas: un lóbulo por pantorrilla, de la corva hacia abajo y atrás (−y abajo, −z atrás).
      for (const s of LADOS) {
        hs.push(adorno(`lobulo-caudal-${LADO(s)}`, `pata-2-${LADO(s)}-tibia`, [0, -0.13, -0.08], [0.02, 0.24, 0.1], "aleta", [0.55, 0, 0], s));
        hs.push(adorno(`lobulo-caudal-punta-${LADO(s)}`, `lobulo-caudal-${LADO(s)}`, [0, -0.1, -0.05], [0.016, 0.08, 0.05], "aleta", [0.4, 0, 0], s));
      }
    },
  },
  { piel: 0x5a5a58, aleta: 0x4c4c4a, vientre: 0x77756f, ojo: 0x9ab0b8, copepodo: 0xe8e0c0, boca: 0x2a1c1c, diente: 0xf0ead8, tarsos: 0x4a4a48, ojos: 0x9ab0b8 },
  "vertical, gris pardo y macizo, la gran cabeza de hocico corto y redondo con la boca por debajo y sus dientes (finos arriba, anchos abajo), los ojos pálidos con su copépodo, un cuello nuevo con las cinco hendiduras branquiales, las dos dorsales en la espalda, las pectorales a los lados bajo los brazos, las pélvicas en las caderas y la caudal partida en las piernas",
), 0.95);

/** EL PULPO: la cabeza con los ojos y el manto encima; dos brazos, dos piernas (el pulpo anda sobre dos brazos) y los otros cuatro como una falda. */
export const PULPO_HUMANO: Morfologia = humana(
  PULPO,
  { torso: { w: 0.42, h: 0.3, l: 0.6 }, cabeza: { w: 0.5, h: 0.42, l: 0.36 }, abdomen: [{ w: 0.32, h: 0.26, l: 0.14 }], pata: [0.06, 0.05, 0.4, 0.38, 0.22], grosor: 0.064, color: { torso: "piel", cabeza: "piel", abdomen: "piel", patas: "piel" } },
  {
    antes: (hs) => {
      hs.push({ id: "manto", padre: "cabeza", rol: "manto", lado: 0, en: [0, 0.16, -0.08], reposo: [-0.5, 0, 0], centro: [0, 0.32, 0], tam: [0.46, 0.68, 0.44], color: "piel", blando: true });
      hs.push({ id: "sifon", padre: "cabeza", rol: "sifon", lado: 0, en: [0.16, -0.06, 0.06], reposo: [0, 0, 0], centro: [0, 0, 0.04], tam: [0.06, 0.06, 0.1], color: "piel", blando: true });
      for (const s of LADOS) {
        hs.push(adorno(`ojo-${LADO(s)}`, "cabeza", [s * 0.2, 0.06, 0.33], [0.1, 0.12, 0.08], "ojo", [0, 0, 0], s));
        hs.push(adorno(`pupila-${LADO(s)}`, `ojo-${LADO(s)}`, [0, 0, 0.04], [0.08, 0.018, 0.02], "pupila", [0, 0, 0], s));
      }
      // Los otros cuatro brazos cuelgan de la cintura (dos delante, dos detrás), con la membrana entre ellos.
      ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).forEach(([s, d], k) => {
        const c = cadena(`extra-${k}`, "metatorax", [s * 0.13, d * 0.08, -0.17], [CUELGA(d * 0.35), 0, s * 0.3], 6, 0.1, 0.07, "piel", 0.1, s);
        hs.push(...c);
        for (const i of [1, 3]) hs.push(adorno(`ventosa-extra-${k}-${i}`, c[i]!.id, [0, -0.05, -d * 0.03], [0.04, 0.04, 0.02], "ventosa", [0, 0, 0], s));
      });
      hs.push(adorno("membrana", "metatorax", [0, 0, -0.16], [0.34, 0.26, 0.06], "piel"));
    },
    despues: (hs) => {
      // Las ventosas por delante (+z) del brazo y de la pierna.
      for (const s of LADOS) for (const par of [0, 2]) for (const [pieza, k] of [["femur", 0.5], ["tibia", 0.4], ["tibia", 0.8]] as const) hs.push(adorno(`ventosa-${par}-${LADO(s)}-${pieza}-${k * 10}`, `pata-${par}-${LADO(s)}-${pieza}`, [0, -0.38 * k, 0.04], [0.05, 0.05, 0.025], "ventosa", [0, 0, 0], s));
    },
  },
  { piel: 0x5fc2b8, ventosa: 0xd9f2ea, ojo: 0xe6d27a, pupila: 0x0d0d10, tarsos: 0x4aa69e, ojos: 0xd9f2ea },
  "el manto sobre la cabeza, sus ojos de pupila horizontal, ventosas en los brazos y las piernas, y los otros cuatro brazos como una falda (ocho en total)",
);

/** LA HYDRA: la columna, sin ojos, la boca en el hipostoma, cuatro tentáculos de corona, dos de brazos y el disco basal partido en los pies. */
export const HYDRA_HUMANA: Morfologia = humana(
  HYDRA,
  { torso: { w: 0.3, h: 0.22, l: 0.5 }, cabeza: { w: 0.2, h: 0.2, l: 0.22 }, abdomen: [{ w: 0.2, h: 0.18, l: 0.1 }], pata: [0.04, 0.04, 0.3, 0.28, 0.16], grosor: 0.045, color: { torso: "columna", cabeza: "columna", abdomen: "columna", patas: "columna" } },
  {
    antes: (hs) => {
      hs.push(adorno("boca", "cabeza", [0, -0.03, 0.23], [0.06, 0.04, 0.02], "boca"));
      for (let k = 0; k < 4; k++) {
        const a = (2 * Math.PI * (k + 0.5)) / 4;
        const s: -1 | 1 = Math.sin(a) < 0 ? -1 : 1;
        hs.push(adorno(`tentaculo-${k}`, "cabeza", [Math.sin(a) * 0.08, Math.cos(a) * 0.08, 0.12], [0.03, 0.03, 0.03], "tentaculo", [0, 0, -a], s));
        const t = cadena(`extra-${k}`, `tentaculo-${k}`, [0, 0, 0], [Math.PI - 0.5, 0, 0], 5, 0.13, 0.03, "tentaculo", 0.18, s);
        hs.push(...t);
        for (const i of [1, 3]) hs.push(adorno(`cnido-${k}-${i}`, t[i]!.id, [0, -0.06, 0], [0.035, 0.02, 0.035], "cnido"));
      }
    },
    despues: (hs) => {
      for (const s of LADOS) {
        // Los brazos son tentáculos: sus baterías de cnidocitos.
        for (const [p, y] of [["femur", -0.12], ["tibia", -0.1], ["tibia", -0.22]] as const) hs.push(adorno(`cnido-brazo-${LADO(s)}-${p}${y}`, `pata-0-${LADO(s)}-${p}`, [0, y, 0], [0.06, 0.02, 0.06], "cnido", [0, 0, 0], s));
        // Medio disco basal bajo cada pie (el pie de la hydra, partido en dos).
        hs.push(adorno(`disco-basal-${LADO(s)}`, `pata-2-${LADO(s)}-tarso`, [0, -0.05, 0], [0.15, 0.17, 0.02], "pie", [0, 0, 0], s));
      }
    },
  },
  { columna: 0x9fbf6a, tentaculo: 0xb8d48a, boca: 0x4a3a2a, cnido: 0xf0f4e0, pie: 0xc9b38a, tarsos: 0x8fb05c, ojos: 0xb8d48a },
  "la columna verde, sin ojos, la boca en el hipostoma, cuatro tentáculos de corona y dos de brazos con sus cnidocitos, y medio disco basal en cada pie",
);

/** EL TARDÍGRADO: el barril de pie sobre el cuarto par; el primero, brazos; el segundo y el tercero, cortos en la tripa. */
export const TARDIGRADO_HUMANO: Morfologia = humana(
  TARDIGRADO,
  { torso: { w: 0.42, h: 0.36, l: 0.5 }, cabeza: { w: 0.3, h: 0.27, l: 0.22 }, abdomen: [{ w: 0.36, h: 0.3, l: 0.14 }], pata: [0.04, 0.03, 0.22, 0.2, 0.12], grosor: 0.066, color: { torso: "cuerpo", cabeza: "cuerpo", abdomen: "cuerpo", patas: "cuerpo" } },
  {
    antes: (hs) => {
      hs.push(adorno("tubo-bucal", "cabeza", [0, -0.04, 0.24], [0.08, 0.07, 0.06], "boca"));
      for (const s of LADOS) {
        hs.push({ id: `estilete-${LADO(s)}`, padre: "tubo-bucal", rol: "mandibula-insecto", lado: s, en: [s * 0.02, 0, 0.03], reposo: [0, s * 0.15, 0], centro: [0, 0, 0.025], tam: [0.014, 0.014, 0.05], color: "garra", rango: [[-0.3, -0.4, 0], [0.3, 0.4, 0]] });
        hs.push(adorno(`ojo-${LADO(s)}`, "cabeza", [s * 0.09, 0.06, 0.2], [0.04, 0.04, 0.03], "ojo", [0, 0, 0], s));
      }
      // El segundo y el tercer par: rechonchos, en la tripa (−y), hacia delante y abajo, con sus garras.
      ([["mesotorax", -1], ["mesotorax", 1], ["metatorax", -1], ["metatorax", 1]] as const).forEach(([seg, s], k) => {
        const c = cadena(`extra-${k}`, seg, [s * 0.12, -0.15, 0], [0.45, 0, s * 0.25], 2, 0.07, 0.08, "cuerpo", 0.2, s);
        hs.push(...c, adorno(`garra-extra-${k}`, c[1]!.id, [0, -0.07, 0.01], [0.05, 0.03, 0.03], "garra", [0, 0, 0], s));
      });
    },
    despues: (hs) => {
      for (const s of LADOS) for (const par of [0, 2]) hs.push(adorno(`garra-${par}-${LADO(s)}`, `pata-${par}-${LADO(s)}-tibia`, [0, -0.18, 0.04], [0.06, 0.03, 0.03], "garra", [0, 0, 0], s));
    },
  },
  { cuerpo: 0xd8b89a, boca: 0x6a4a3a, garra: 0x3a2a20, ojo: 0x1a1010, tarsos: 0xc9a888, ojos: 0x3a2a20 },
  "rechoncho, la cabeza con dos manchas oculares, el tubo bucal con sus estiletes, garras en manos y pies, y el segundo y el tercer par de patas, cortos, en la tripa",
);

/** LA HALLUCIGENIA: esbelta, su cuello largo con los tentáculos, dos ojos y el anillo de dientes, las siete parejas de espinas y cinco pares de patas cortas en la tripa. */
export const HALLUCIGENIA_HUMANA: Morfologia = humana(
  HALLUCIGENIA,
  { torso: { w: 0.13, h: 0.1, l: 0.3 }, cabeza: { w: 0.08, h: 0.07, l: 0.08 }, abdomen: [{ w: 0.09, h: 0.08, l: 0.08 }, { w: 0.07, h: 0.06, l: 0.07 }], pata: [0.015, 0.015, 0.12, 0.11, 0.06], grosor: 0.02, color: { torso: "cuerpo", cabeza: "cuerpo", abdomen: "cuerpo", patas: "cuerpo" } },
  {
    antes: (hs) => {
      hs.push(adorno("boca", "cabeza", [0, -0.015, 0.085], [0.035, 0.02, 0.01], "boca"));
      for (const s of LADOS) hs.push(adorno(`ojo-${LADO(s)}`, "cabeza", [s * 0.025, 0.02, 0.07], [0.014, 0.014, 0.014], "ojo", [0, 0, 0], s));
      // Siete parejas de espinas por la espalda (+y), de los hombros a la cola.
      const sitios: readonly (readonly [string, number])[] = [["protorax", 0.08], ["protorax", 0.02], ["mesotorax", 0.03], ["mesotorax", -0.03], ["metatorax", -0.03], ["metatorax", -0.08], ["abdomen-0", -0.04]];
      sitios.forEach(([seg, z], k) => {
        for (const s of LADOS) hs.push({ id: `espina-${k}-${LADO(s)}`, padre: seg, rol: "espina", lado: s, indice: k, en: [s * 0.03, 0.04, z], reposo: [-0.25, 0, -s * 0.35], centro: [0, 0.07, 0], tam: [0.014, 0.12 + 0.01 * Math.min(k, 3), 0.014], color: "espina" });
      });
      // Los otros cinco pares de patas, cortos, en hilera por la tripa (−y), con su garra.
      for (let k = 0; k < 10; k++) {
        const s = (k % 2 ? 1 : -1) as -1 | 1;
        const j = Math.floor(k / 2);
        const seg = j < 2 ? "mesotorax" : j < 4 ? "metatorax" : "abdomen-0";
        const c = cadena(`extra-${k}`, seg, [s * 0.04, -0.045, j % 2 ? -0.04 : 0.03], [0.5, 0, s * 0.35], 1, 0.06, 0.016, "cuerpo", 0, s);
        hs.push(...c, adorno(`garra-extra-${k}`, c[0]!.id, [0, -0.06, 0], [0.012, 0.012, 0.018], "espina", [0, 0, 0], s));
      }
    },
    despues: (hs) => {
      // Su cuello largo, con los tres pares de tentáculos finos colgando por delante.
      for (const s of LADOS) for (let k = 0; k < 3; k++) hs.push(...cadena(`tentaculo-${k}-${LADO(s)}`, "cuello", [s * 0.02, -0.025, 0.015 + 0.025 * k], [1.2, 0, s * 0.3], 2, 0.05, 0.01, "cuerpo", 0.1, s));
    },
  },
  { cuerpo: 0xc98a6a, boca: 0x5a2a2a, ojo: 0x101010, espina: 0xe8dcc0, tarsos: 0xb87a5a, ojos: 0x3a2a20 },
  "esbelta, el cuello largo con sus tentáculos, la cabeza pequeña con dos ojos y su anillo de dientes, siete parejas de espinas por la espalda y cinco pares de patas cortas en la tripa",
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

/** Un armazón de proporciones humanas corrientes, de un solo color (`c`), con el ancho y la cola de cada uno; los miembros, a lo más ~0,15 del ancho (H9: no «súper anchos»). */
const cuerpo = (w: number, cola: number, c: string, grosor = Math.min(0.06, w * 0.15), patas = c): Armazon => ({
  torso: { w, h: w * 0.75, l: 0.5 },
  cabeza: { w: w * 0.6, h: w * 0.55, l: w * 0.6 },
  abdomen: Array.from({ length: cola }, (_, j) => ({ w: w * (0.7 - 0.1 * j), h: w * (0.55 - 0.08 * j), l: 0.12 })),
  pata: [0.04, 0.04, 0.32, 0.3, 0.16],
  grosor,
  color: { torso: c, cabeza: c, abdomen: c, patas },
});
/** Dos ojos en la cara (la cara mira al frente: su +z), de tamaño `t`, a `x` del centro. */
const ojos = (hs: Hueso[], x: number, y: number, z: number, t: number, color = "ojo", id = "ojo"): void => {
  for (const s of LADOS) hs.push(adorno(`${id}-${LADO(s)}`, "cabeza", [s * x, y, z], [t, t, t * 0.7], color, [0, 0, 0], s));
};

/** EL ROTÍFERO: la corona de dos ruedas de cilios, las dos manchas rojas, los trofos, el cuello telescópico y el pie partido en sus dos dedos con espolón. */
export const ROTIFERO_HUMANO: Morfologia = aAltura(humana(
  ROTIFERO, cuerpo(0.3, 2, "cuerpo"),
  {
    antes: (hs) => {
      for (const s of LADOS) hs.push(adorno(`rueda-${LADO(s)}`, "cabeza", [s * 0.08, 0.12, 0.04], [0.14, 0.14, 0.03], "cilios", [0, s * 0.3, 0], s));
      ojos(hs, 0.04, 0.05, 0.1, 0.03);
      hs.push(adorno("trofos", "cabeza", [0, -0.05, 0.1], [0.06, 0.03, 0.03], "trofo"));
      // Los anillos del cuerpo telescópico.
      for (const [seg, z] of [["protorax", 0.1], ["mesotorax", 0], ["metatorax", -0.1], ["abdomen-0", -0.06]] as const) hs.push(adorno(`anillo-${seg}`, seg, [0, 0, z], [0.32, 0.24, 0.012], "anillo"));
    },
    despues: (hs) => {
      // El espolón en el talón de cada pie (+y atrás).
      for (const s of LADOS) hs.push(adorno(`espolon-${LADO(s)}`, `pata-2-${LADO(s)}-tarso`, [0, 0.04, 0.05], [0.02, 0.08, 0.02], "cuerpo", [0, 0, 0], s));
    },
  },
  { cuerpo: 0xe8d8c8, cilios: 0xf8f4e8, ojo: 0xc8202a, trofo: 0x8a6a4a, anillo: 0xd4c2b0, tarsos: 0xd8c8b8, ojos: 0x8a6a4a },
  "la corona de dos ruedas de cilios sobre la cabeza, las dos manchas rojas, los trofos, el cuello y el cuerpo telescópicos, y el pie partido en sus dos dedos con un espolón cada uno",
), 0.95);

/** EL NAUTILO: la concha a la espalda, la capucha sobre la cabeza, los ojos de agujero y ocho tentáculos bajo la cara. */
export const NAUTILO_HUMANO: Morfologia = aAltura(humana(
  NAUTILO, cuerpo(0.34, 2, "carne"),
  {
    antes: (hs) => {
      hs.push(adorno("capucha", "cabeza", [0, 0.1, 0.02], [0.24, 0.06, 0.24], "capucha"));
      ojos(hs, 0.1, 0.02, 0.1, 0.05);
      for (let k = 0; k < 8; k++) hs.push(...cadena(`extra-${k}`, "cabeza", [-0.07 + 0.02 * k, -0.08, 0.12], [0.25, 0, 0], 2, 0.05, 0.02, "carne", 0.2));
      // La concha enrollada a la espalda (+y), en su plano (fina de lado a lado), con sus rayas pardas.
      hs.push(adorno("concha-0", "mesotorax", [0, 0.3, 0.04], [0.16, 0.36, 0.4], "concha"));
      hs.push(adorno("concha-1", "mesotorax", [0, 0.3, 0.12], [0.17, 0.3, 0.06], "rayas"), adorno("concha-2", "mesotorax", [0, 0.3, -0.04], [0.17, 0.32, 0.05], "rayas"));
      hs.push(adorno("concha-ombligo", "mesotorax", [0, 0.3, 0.02], [0.18, 0.08, 0.08], "capucha"));
    },
  },
  { carne: 0xe8c8a0, capucha: 0xc89a70, ojo: 0x1a1a1a, concha: 0xf2ead8, rayas: 0xb06a3a, tarsos: 0xd8b890, ojos: 0x1a1a1a },
  "la concha de cámaras a la espalda, la capucha sobre la cabeza, los ojos de agujero, ocho tentáculos bajo la cara y los brazos y las piernas de haces de tentáculos",
), 1.15);

/** LA MEDUSA INMORTAL: la campana sobre la cabeza como un casco, el estómago rojo en el pecho, brazos y piernas de haces de tentáculos y los del borde como un velo. */
export const TURRITOPSIS_HUMANA: Morfologia = aAltura(humana(
  TURRITOPSIS, cuerpo(0.3, 1, "piel", 0.045, "tentaculo"),
  {
    antes: (hs) => {
      hs.push(adorno("campana", "cabeza", [0, 0.08, 0], [0.38, 0.26, 0.38], "campana"));
      hs.push(adorno("estomago", "mesotorax", [0, -0.1, 0.02], [0.14, 0.06, 0.2], "estomago"));
      // Los tentáculos del borde, alrededor menos delante de la cara.
      for (let k = 0; k < 12; k++) {
        const a = 0.95 + ((2 * Math.PI - 1.9) * k) / 11;
        hs.push(...cadena(`extra-${k}`, "cabeza", [Math.sin(a) * 0.18, -0.04, Math.cos(a) * 0.18], [0, 0, 0], 4, 0.07, 0.02, "tentaculo", 0.05));
      }
      for (let k = 0; k < 8; k++) {
        const a = (2 * Math.PI * k) / 8;
        hs.push(adorno(`bulbo-${k}`, "cabeza", [Math.sin(a) * 0.19, -0.04, Math.cos(a) * 0.19], [0.025, 0.025, 0.025], "bulbo"));
      }
    },
  },
  { piel: 0xd8eef4, campana: 0x9fd4e8, estomago: 0xd8302a, tentaculo: 0xf4b8a8, bulbo: 0xe86a3a, tarsos: 0xf4b8a8, ojos: 0xe86a3a },
  "la campana transparente como un casco con los bulbos naranjas del borde (sin ojos), el estómago rojo que se ve en el pecho, brazos y piernas de haces de tentáculos y los del borde colgando como un velo",
), 0.95);

/** LA ESTRELLA DE MAR: el disco de pie; la cabeza, el brazo de arriba con su mancha ocular; dos brazos, dos piernas y los dos que vuelven a crecer a la espalda. */
export const COSCINASTERIAS_HUMANA: Morfologia = aAltura(humana(
  COSCINASTERIAS,
  { torso: { w: 0.36, h: 0.18, l: 0.45 }, cabeza: { w: 0.14, h: 0.24, l: 0.11 }, abdomen: [{ w: 0.22, h: 0.14, l: 0.1 }], pata: [0.04, 0.04, 0.32, 0.3, 0.16], grosor: 0.054, color: { torso: "piel", cabeza: "piel", abdomen: "piel", patas: "piel" } },
  {
    antes: (hs) => {
      hs.push(adorno("ocelo-cabeza", "cabeza", [0, 0.12, 0.03], [0.04, 0.03, 0.04], "ocelo"));
      hs.push(adorno("madreporita", "mesotorax", [0.05, 0.1, 0.08], [0.05, 0.015, 0.05], "mancha"));
      // Los dos brazos que vuelven a crecer, cortos, a la espalda, hacia arriba y afuera.
      for (const [k, s] of [[0, -1], [1, 1]] as const) hs.push(...cadena(`extra-${k}`, "mesotorax", [s * 0.07, 0.08, 0.06], [-2.3, 0, s * 0.5], 1, 0.13, 0.05, "piel", 0, s));
      for (const seg of ["protorax", "mesotorax", "metatorax", "abdomen-0"]) for (const s of LADOS) hs.push(adorno(`espinas-${seg}-${LADO(s)}`, seg, [s * 0.15, -0.06, 0.02], [0.03, 0.03, 0.03], "espina", [0, 0, 0], s));
      for (const [seg, x, z] of [["mesotorax", -0.08, 0.02], ["protorax", 0.09, 0.05], ["abdomen-0", 0.03, -0.04], ["metatorax", -0.05, -0.05]] as const) hs.push(adorno(`mancha-${seg}`, seg, [x, -0.09, z], [0.07, 0.01, 0.06], "parda"));
    },
    despues: (hs) => {
      // La mancha ocular roja en la punta de cada brazo (las manos) y de las piernas (los pies).
      for (const s of LADOS) {
        hs.push(adorno(`ocelo-0-${LADO(s)}`, `pata-0-${LADO(s)}-tarso`, [0, -0.08, 0], [0.025, 0.025, 0.025], "ocelo", [0, 0, 0], s));
        hs.push(adorno(`ocelo-2-${LADO(s)}`, `pata-2-${LADO(s)}-tarso`, [0, -0.1, 0.02], [0.025, 0.025, 0.025], "ocelo", [0, 0, 0], s));
      }
    },
  },
  { piel: 0xd4d8e8, espina: 0xf4f0f8, ocelo: 0xd02a2a, mancha: 0xd8a040, parda: 0x8a6448, tarsos: 0xb8b8c8, ojos: 0xd02a2a },
  "crema azulada, el disco de pie con la madreporita naranja y la piel de espinas, la cabeza (el brazo de arriba) con su mancha ocular roja, una en la punta de cada brazo y de cada pierna, y los dos brazos que vuelven a crecer, cortos, a la espalda",
), 0.95);

/** LA ESPONJA DE VIDRIO: la espícula como un bastón que le atraviesa la espalda, el cuerpo poroso y el ósculo en la coronilla. */
export const MONORHAPHIS_HUMANA: Morfologia = aAltura(humana(
  MONORHAPHIS, cuerpo(0.36, 2, "esponja"),
  {
    antes: (hs) => {
      hs.push(adorno("espicula", "mesotorax", [0, 0.12, 0.1], [0.03, 0.03, 1.1], "vidrio"));
      hs.push(adorno("osculo", "cabeza", [0, 0.1, 0], [0.1, 0.03, 0.1], "poro"));
      for (let k = 0; k < 8; k++) hs.push(adorno(`poro-${k}`, k < 4 ? "mesotorax" : "abdomen-0", [(k % 2 ? 1 : -1) * 0.1, -0.12, -0.04 + 0.04 * (k % 3)], [0.03, 0.01, 0.03], "poro"));
    },
  },
  { esponja: 0xe0d0b0, vidrio: 0xe8f4f0, poro: 0x8a7a5a, tarsos: 0xd0c0a0, ojos: 0x8a7a5a },
  "el cuerpo poroso color arena, sin ojos, el ósculo en la coronilla y la espícula de vidrio, larga como un bastón, que le atraviesa la espalda; brazos y piernas nuevos (no tiene miembros)",
), 0.95);

/** LA ALMEJA DE ISLANDIA: las dos valvas oscuras con sus anillos a los lados como una armadura, la cabeza nueva bajo la charnela con los dos sifones y las piernas del pie. */
export const ARCTICA_HUMANA: Morfologia = aAltura(humana(
  ARCTICA, cuerpo(0.36, 2, "carne", 0.055, "pie"),
  {
    antes: (hs) => {
      for (const s of LADOS) hs.push(adorno(`valva-${LADO(s)}`, "mesotorax", [s * 0.16, 0.02, -0.04], [0.06, 0.34, 0.42], "concha", [0, 0, 0], s));
      for (let i = 0; i < 4; i++) for (const s of LADOS) hs.push(adorno(`anillo-${i}-${LADO(s)}`, `valva-${LADO(s)}`, [s * 0.032, 0, -0.16 + 0.09 * i], [0.006, 0.32 - 0.04 * i, 0.012], "anillo", [0, 0, 0], s));
      hs.push(adorno("sifon-entrada", "cabeza", [-0.03, -0.06, 0.12], [0.03, 0.03, 0.06], "carne"), adorno("sifon-salida", "cabeza", [0.03, -0.06, 0.12], [0.03, 0.03, 0.06], "carne"));
      hs.push(adorno("charnela", "cabeza", [0, 0.1, 0], [0.2, 0.05, 0.16], "concha"));
    },
  },
  { carne: 0xe8c8a0, pie: 0xf0dcc0, concha: 0x3a2a1a, anillo: 0x5a4430, tarsos: 0xd8b890, ojos: 0x3a2a1a },
  "las dos valvas casi negras, con sus anillos de crecimiento, a los costados como una armadura, sin ojos, la charnela sobre la cabeza, los dos sifones en la cara y las piernas del pie partido",
), 0.95);

/** EL GUSANO DE TUBO DE LAS FILTRACIONES FRÍAS: el penacho rojo en lugar de pelo, los brazos de los pliegues del vestimento, el tubo por la espalda y las raíces en los pies. */
export const LAMELLIBRACHIA_HUMANO: Morfologia = aAltura(humana(
  LAMELLIBRACHIA, cuerpo(0.26, 3, "carne", 0.04),
  {
    antes: (hs) => {
      for (let k = 0; k < 6; k++) hs.push(...cadena(`penacho-${k}`, "cabeza", [-0.06 + 0.024 * k, 0.1, 0], [Math.PI - 0.3 + 0.1 * (k - 2.5), 0, 0], 2, 0.06, 0.025, "penacho", -0.15));
      for (const s of LADOS) hs.push(adorno(`vestimento-${LADO(s)}`, "protorax", [s * 0.13, 0, 0.08], [0.05, 0.16, 0.12], "vestimento", [0, 0, s * 0.3], s));
      for (const seg of ["mesotorax", "metatorax", "abdomen-0", "abdomen-1", "abdomen-2"]) hs.push(adorno(`tubo-${seg}`, seg, [0, 0.07, 0], [0.24, 0.08, 0.2], "tubo"), adorno(`anillo-${seg}`, seg, [0, 0.07, 0.06], [0.26, 0.09, 0.015], "anillo"));
      for (let k = 0; k < 3; k++) hs.push(adorno(`raiz-${k}`, "abdomen-2", [0, 0, -0.1], [0.012, 0.012, 0.1], "tubo", [0, (k - 1) * 0.6, 0]));
    },
    despues: (hs) => {
      for (const s of LADOS) for (let k = 0; k < 3; k++) hs.push(adorno(`raiz-pie-${LADO(s)}-${k}`, `pata-2-${LADO(s)}-tarso`, [(k - 1) * 0.025, -0.1, 0.035], [0.01, 0.08, 0.01], "tubo", [0, 0, (k - 1) * 0.5], s));
    },
  },
  { carne: 0xe8c8b0, penacho: 0xc8222a, vestimento: 0xd8a8a0, tubo: 0xd8cfb8, anillo: 0xb8ae96, tarsos: 0xd8b8a0, ojos: 0xe8c8b0 },
  "el penacho rojo en lugar de pelo, sin ojos ni boca, los brazos de los pliegues del vestimento, el tubo pardo con sus anillos por la espalda como una armadura y las raíces finas en la cola y en los pies",
), 0.95);

/** EL GUSANO DE POMPEYA (T101): las branquias rojas en lugar de pelo, el vellón blanco por la espalda, tres pares de parápodos y el tubo de la cola. */
export const ALVINELLA_HUMANO: Morfologia = aAltura(humana(
  ALVINELLA, cuerpo(0.26, 3, "carne", 0.04),
  {
    antes: (hs) => {
      for (let k = 0; k < 4; k++) hs.push(...cadena(`branquia-${k}`, "cabeza", [-0.05 + 0.033 * k, 0.1, 0], [Math.PI - 0.35 + 0.23 * (k - 1.5), 0, 0], 2, 0.07, 0.03, "branquia", -0.15));
      for (const s of LADOS) hs.push(adorno(`tentaculo-boca-${LADO(s)}`, "cabeza", [s * 0.03, -0.06, 0.1], [0.015, 0.015, 0.06], "carne", [0.4, 0, 0], s));
      for (const seg of ["mesotorax", "metatorax", "abdomen-0", "abdomen-1"]) hs.push(adorno(`vellon-${seg}`, seg, [0, 0.07, 0], [0.22, 0.08, 0.2], "vellon"));
      // Tres pares de parápodos cortos a los lados del tronco.
      ([["protorax", 0.02], ["mesotorax", 0], ["metatorax", -0.03]] as const).forEach(([seg, z], j) => {
        for (const s of LADOS) hs.push(...cadena(`extra-${2 * j + (s > 0 ? 1 : 0)}`, seg, [s * 0.13, -0.02, z], [0, 0, s * 1.5], 1, 0.05, 0.03, "carne", 0, s));
      });
      hs.push(adorno("tubo-cola", "abdomen-2", [0, 0, -0.08], [0.1, 0.1, 0.14], "tubo"));
    },
  },
  { carne: 0xc8c0b8, branquia: 0xc8202a, vellon: 0xece6d6, tubo: 0xb8a890, tarsos: 0xb8b0a8, ojos: 0xc8c0b8 },
  "las cuatro branquias rojas en lugar de pelo, sin ojos, los tentáculos de la boca, el vellón blanco de bacterias por la espalda, tres pares de parápodos a los lados y su tubo de las chimeneas al final de la cola",
), 0.95);

/** EL CANGREJO HERRADURA: el caparazón de herradura a la espalda, los ojos compuestos, los quelíceros, las branquias en libro, tres pares de patas cortas en la tripa, las piernas empujadoras con sus hojas y el telson. */
export const LIMULUS_HUMANO: Morfologia = aAltura(humana(
  LIMULUS, cuerpo(0.36, 2, "caparazon", 0.054, "patas"),
  {
    antes: (hs) => {
      hs.push(adorno("herradura", "mesotorax", [0, 0.17, 0.06], [0.62, 0.05, 0.56], "caparazon"), adorno("opistosoma", "metatorax", [0, 0.16, -0.08], [0.42, 0.05, 0.28], "caparazon"));
      hs.push(adorno("telson", "abdomen-1", [0, 0, -0.1], [0.03, 0.03, 0.34], "caparazon", [0.5, 0, 0]));
      ojos(hs, 0.11, 0.05, 0.08, 0.05);
      for (const s of LADOS) hs.push(adorno(`queli-${LADO(s)}`, "cabeza", [s * 0.03, -0.08, 0.1], [0.02, 0.04, 0.03], "patas", [0, 0, 0], s));
      // Las branquias en libro: cinco láminas en la tripa (−y).
      for (let k = 0; k < 5; k++) hs.push(adorno(`libro-${k}`, k < 3 ? "metatorax" : "abdomen-0", [0, -0.15, 0.05 - 0.05 * (k % 3)], [0.22 - 0.02 * k, 0.015, 0.035], "libro"));
      // Tres pares de patas cortas en hilera por la tripa.
      for (let k = 0; k < 6; k++) {
        const s = (k % 2 ? 1 : -1) as -1 | 1;
        hs.push(...cadena(`extra-${k}`, "mesotorax", [s * 0.08, -0.13, 0.08 - 0.06 * Math.floor(k / 2)], [0.6, 0, s * 0.3], 2, 0.06, 0.03, "patas", 0.3, s));
      }
    },
    despues: (hs) => {
      // Las hojas de la punta de las patas empujadoras, abiertas en el pie.
      for (const s of LADOS) for (let k = 0; k < 4; k++) hs.push(adorno(`hoja-${LADO(s)}-${k}`, `pata-2-${LADO(s)}-tarso`, [(k - 1.5) * 0.03, -0.1, 0.01], [0.025, 0.06, 0.008], "patas", [0, 0, (k - 1.5) * 0.35], s));
    },
  },
  { caparazon: 0x8a6a3a, patas: 0x6a4a2a, libro: 0x9a7a4a, ojo: 0x1a1a1a, tarsos: 0x6a4a2a, ojos: 0x1a1a1a },
  "el caparazón de herradura a la espalda como un escudo, los ojos compuestos, los quelíceros, las branquias en libro, tres pares de patas cortas en la tripa, las piernas empujadoras con sus hojas y el telson de cola",
), 0.95);

/** EL CELACANTO: los brazos de sus aletas pectorales lobuladas y las piernas de las pélvicas (con sus flecos de radios), un cuello nuevo, la cabeza de pez y la cola de tres lóbulos. */
export const CELACANTO_HUMANO: Morfologia = aAltura(humana(
  CELACANTO, cuerpo(0.38, 3, "piel", 0.056),
  {
    antes: (hs) => {
      ojos(hs, 0.11, 0.04, 0.14, 0.05);
      hs.push(adorno("boca", "cabeza", [0, -0.08, 0.16], [0.18, 0.03, 0.06], "boca"));
      hs.push(adorno("dorsal", "mesotorax", [0, 0.17, 0.02], [0.02, 0.1, 0.12], "aleta", [0.3, 0, 0]), adorno("dorsal-2", "metatorax", [0, 0.15, -0.06], [0.03, 0.08, 0.06], "piel", [0.3, 0, 0]));
      // La cola de tres lóbulos (la difícerca con su lóbulo de en medio).
      hs.push(adorno("caudal-sup", "abdomen-2", [0, 0.06, -0.12], [0.02, 0.14, 0.1], "aleta", [0.4, 0, 0]), adorno("caudal-inf", "abdomen-2", [0, -0.06, -0.12], [0.02, 0.14, 0.1], "aleta", [-0.4, 0, 0]), adorno("caudal-medio", "abdomen-2", [0, 0, -0.14], [0.03, 0.04, 0.1], "piel"));
      for (let k = 0; k < 6; k++) hs.push(adorno(`mancha-${k}`, k < 3 ? "mesotorax" : "abdomen-0", [(k % 2 ? 1 : -1) * 0.12, -0.14, -0.05 + 0.05 * (k % 3)], [0.05, 0.01, 0.05], "mancha"));
    },
    despues: (hs) => {
      // Las aletas lobuladas: el lóbulo de carne (el brazo, la pierna) con su fleco de radios detrás (−z).
      for (const s of LADOS) for (const par of [0, 2]) hs.push(adorno(`flecos-${par}-${LADO(s)}`, `pata-${par}-${LADO(s)}-tibia`, [0, -0.14, -0.05], [0.014, 0.22, 0.07], "aleta", [0, 0, 0], s));
    },
  },
  { piel: 0x2a3a6a, aleta: 0x3a4a7a, boca: 0x1a2240, ojo: 0x8aa0a0, mancha: 0xe8ecf0, tarsos: 0x2a3a6a, ojos: 0x8aa0a0 },
  "azul con manchas blancas, la cabeza de pez con su boca sobre un cuello nuevo, las dos dorsales, la cola de tres lóbulos, y los brazos y las piernas de sus aletas lobuladas, con sus flecos",
), 0.95);

/**
 * T128 (B1): LA PALOMA BRAVÍA, emblema de la isla del 3 (H9): el pecho gris abombado, erguido; la cabeza pequeña y
 * redonda con el pico corto, la cera blanca y el iris naranja sobre su cuello verde y morado iridiscente; los brazos de
 * sus alas, grises, con las remeras colgando del antebrazo y las dos barras negras; el obispillo blanco y la cola con
 * su banda negra detrás; las piernas rojas de sus patas, con tres dedos delante y uno detrás.
 */
export const PALOMA_HUMANA: Morfologia = aAltura(humana(
  PALOMA_BRAVIA,
  { torso: { w: 0.4, h: 0.32, l: 0.5 }, cabeza: { w: 0.2, h: 0.2, l: 0.22 }, abdomen: [{ w: 0.3, h: 0.24, l: 0.12 }, { w: 0.22, h: 0.18, l: 0.1 }], pata: [0.04, 0.04, 0.3, 0.3, 0.12], grosor: 0.05, color: { torso: "plumas", cabeza: "cabeza", abdomen: "plumas", patas: "patas" } },
  {
    antes: (hs) => {
      // La cabeza (y arriba, z al frente): el pico corto y oscuro, la cera blanca en su base, el iris naranja.
      // (Its joint is at the back of the head: the face is at z = 0.22.)
      hs.push(adorno("pico", "cabeza", [0, -0.03, 0.27], [0.04, 0.035, 0.1], "pico", [0.15, 0, 0]), adorno("cera", "cabeza", [0, -0.005, 0.228], [0.05, 0.03, 0.035], "cera"));
      ojos(hs, 0.1, 0.03, 0.14, 0.04);
      for (const s of LADOS) hs.push(adorno(`pupila-${LADO(s)}`, "cabeza", [s * 0.112, 0.03, 0.145], [0.012, 0.018, 0.018], "pupila", [0, 0, 0], s));
      // El pecho abombado, lila, al frente (−y); el obispillo blanco en la espalda baja (+y).
      hs.push(adorno("pecho", "mesotorax", [0, -0.12, 0.04], [0.36, 0.12, 0.2], "pecho"), adorno("pecho-alto", "protorax", [0, -0.1, 0.02], [0.32, 0.1, 0.12], "iris-morado"));
      hs.push(adorno("obispillo", "abdomen-0", [0, 0.1, -0.02], [0.24, 0.05, 0.1], "blanco"));
      // La cola: cinco rectrices grises en abanico, cayendo por detrás de las piernas, con la banda negra al final.
      for (let k = 0; k < 5; k++) hs.push(adorno(`rectriz-${k}`, "abdomen-1", [(k - 2) * 0.045, 0.1, -0.14], [0.05, 0.012, 0.24], "rectrices", [-0.35, 0, (k - 2) * 0.06]));
      hs.push(adorno("banda-cola", "abdomen-1", [0, 0.17, -0.27], [0.26, 0.014, 0.05], "banda", [-0.35, 0, 0]));
    },
    despues: (hs) => {
      // Los brazos son las alas: grises (no rojos como las patas), con sus dos barras negras en el brazo y las remeras
      // colgando por detrás del antebrazo como un manto de plumas.
      for (let i = 0; i < hs.length; i++) if (/^pata-0-/.test(hs[i]!.id) && /^(patas|tarsos)$/.test(hs[i]!.color)) hs[i] = { ...hs[i]!, color: "plumas" };
      for (const s of LADOS) {
        const l = LADO(s);
        for (const [k, y] of [[0, -0.12], [1, -0.2]] as const) hs.push(adorno(`barra-${l}-${k}`, `pata-0-${l}-femur`, [0, y, -0.01], [0.07, 0.022, 0.07], "banda", [0, 0, 0], s));
        for (let k = 0; k < 5; k++) hs.push(adorno(`remera-${l}-${k}`, `pata-0-${l}-tibia`, [0, -0.04 - 0.055 * k, -0.045], [0.012, 0.2 + 0.03 * k, 0.06], "remeras", [0, 0, 0], s));
        // Los pies: tres dedos delante y uno detrás, rojos, con sus uñas oscuras.
        for (let k = 0; k < 3; k++) hs.push(adorno(`dedo-pata-2-${l}-${k}`, `pata-2-${l}-tarso`, [(k - 1) * 0.022, -0.11, 0.04], [0.014, 0.012, 0.07], "patas", [0, (k - 1) * 0.35, 0], s));
        hs.push(adorno(`dedo-pata-2-${l}-3`, `pata-2-${l}-tarso`, [0, -0.11, -0.03], [0.013, 0.011, 0.05], "patas", [0, 0, 0], s));
      }
      // Su cuello verde y morado iridiscente.
      hs.push(adorno("iris-collar", "cuello", [0, 0, 0.05], [0.16, 0.15, 0.09], "iris-cuello"), adorno("iris-collar-morado", "cuello", [0, -0.02, 0.0], [0.17, 0.15, 0.05], "iris-morado"));
    },
  },
  { plumas: 0x8a94a4, cabeza: 0x6a7282, pecho: 0x9a92a6, "iris-morado": 0x7a5a86, "iris-cuello": 0x4e7a68, blanco: 0xeeeeee, rectrices: 0x7a8290, remeras: 0x5e6470, banda: 0x1c1c20, pico: 0x2a2a2e, cera: 0xe8e6e0, ojo: 0xe07020, pupila: 0x101010, patas: 0xc83c3c, tarsos: 0xc83c3c, ojos: 0x2a2a2e },
  "el pecho gris abombado, la cabeza pequeña con el pico, la cera blanca y el iris naranja sobre su cuello verde y morado, los brazos de sus alas con las remeras y las dos barras negras, el obispillo blanco, la cola con su banda negra y las piernas rojas con sus cuatro dedos",
), 0.95);

/**
 * T128 (B3): EL PEZ BORRÓN, emblema del fondo de la fosa del 2 (H9), como es EN SU AGUA: la gran cabeza gelatinosa,
 * tan ancha como el tronco y sin cuello, con los ojos grandes, la boca ancha de labios gruesos y los pliegues de su piel
 * suelta; el tronco corto y rosado; los brazos nuevos por encima de las pectorales anchas; las pélvicas pequeñas en las
 * caderas; y la cola corta partida en dos piernas, cada una con su lóbulo de la caudal.
 */
export const BORRON_HUMANO: Morfologia = aAltura(humana(
  PEZ_BORRON,
  { torso: { w: 0.42, h: 0.36, l: 0.46 }, cabeza: { w: 0.46, h: 0.4, l: 0.4 }, abdomen: [{ w: 0.34, h: 0.28, l: 0.12 }], pata: [0.04, 0.04, 0.3, 0.28, 0.14], grosor: 0.06, color: { torso: "piel", cabeza: "piel", abdomen: "piel", patas: "piel" } },
  {
    antes: (hs) => {
      // La cabeza (y arriba, z al frente): los ojos grandes y oscuros, la boca ancha con sus labios gruesos.
      // (Its joint is at the back of the head: the face is at z = 0.4.)
      ojos(hs, 0.13, 0.07, 0.4, 0.085);
      hs.push(adorno("boca", "cabeza", [0, -0.1, 0.4], [0.3, 0.035, 0.04], "boca"));
      hs.push(adorno("labio-sup", "cabeza", [0, -0.072, 0.405], [0.32, 0.03, 0.04], "labio"), adorno("labio-inf", "cabeza", [0, -0.135, 0.4], [0.3, 0.045, 0.05], "labio"));
      // Los pliegues de su piel suelta: en la frente, bajo la boca y por los costados.
      hs.push(adorno("pliegue-frente", "cabeza", [0, 0.19, 0.3], [0.38, 0.05, 0.18], "pliegue"), adorno("pliegue-papada", "cabeza", [0, -0.2, 0.3], [0.36, 0.06, 0.2], "pliegue"));
      for (const s of LADOS) hs.push(adorno(`pliegue-${LADO(s)}`, "mesotorax", [s * 0.2, -0.04, 0], [0.05, 0.2, 0.3], "pliegue", [0, 0, 0], s));
      // Las pectorales anchas a los lados del tronco, por debajo de los brazos; las pélvicas pequeñas en las caderas.
      for (const s of LADOS) {
        hs.push(adorno(`pectoral-ancha-${LADO(s)}`, "metatorax", [s * 0.24, -0.02, -0.04], [0.03, 0.22, 0.26], "aleta", [0, 0, s * 0.35], s));
        hs.push(adorno(`pelvica-${LADO(s)}`, "abdomen-0", [s * 0.12, -0.12, -0.04], [0.06, 0.02, 0.08], "aleta", [0, 0, s * 0.3], s));
      }
    },
    despues: (hs) => {
      // Cada pierna acaba en un lóbulo de la caudal, en la pantorrilla.
      for (const s of LADOS) hs.push(adorno(`caudal-${LADO(s)}`, `pata-2-${LADO(s)}-tibia`, [0, -0.14, -0.05], [0.014, 0.2, 0.09], "aleta", [0, 0, 0], s));
    },
  },
  { piel: 0xd4aaa4, pliegue: 0xc89c98, labio: 0xc08a88, boca: 0x5a2a30, aleta: 0xc49a96, ojo: 0x202028, tarsos: 0xc49a96, ojos: 0x202028 },
  "la gran cabeza gelatinosa sin cuello, con los ojos grandes, la boca ancha de labios gruesos y los pliegues de su piel suelta, el tronco rosado, los brazos encima de las pectorales anchas, las pélvicas en las caderas y las piernas de su cola, con los lóbulos de la caudal",
), 0.95);

/** La forma humana de cada maestro del santuario 2, por su especie, y la de los emblemas de la segunda parte (T128). */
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
  "paloma-bravia": PALOMA_HUMANA,
  "pez-borron": BORRON_HUMANO,
};
