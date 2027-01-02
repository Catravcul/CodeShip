import { aplica, bloquesMundo, euler, marcos, suelo, type R3 } from "./insecto-humano";
import type { RasgosPersona } from "./rasgos-forma";
import { supuesto, type Hueso, type Morfologia, type Rol, type V3 } from "./tipos";

/**
 * UN HUMANO TRANSFORMADO SIGUE SIENDO HUMANO (T85; Berón 2026-12-11, D109: «los animales e insectos lo único que
 * cambian es su postura y quizás composición ósea, entonces los humanos serían igual cuando se transforman en insectos
 * o animales: podrían ganar extremidades, cambiar proporciones y postura/estructura, pero seguirían viéndose como
 * humanos, con ropa, piel, dedos, etc.»). FICCIÓN, sobre la librería de morfología, para cualquier especie y cualquier
 * persona (una sola función, de los datos de la especie):
 *
 * - **La postura, las proporciones y las extremidades son de la especie**: su esqueleto (las mismas articulaciones, ids,
 *   reposos y rangos), así que anda, vuela con sus alas (D101), nada y come con los gestos de su especie.
 * - **Lo que se ve es la persona**: la cabeza es una cabeza humana erguida que mira al frente, con su cara (ojos con su
 *   iris, cejas, nariz, labios, orejas), su pelo (casquete, sienes, nuca y, si es largo, melena; flequillo, gorro, barba
 *   y gafas si los lleva); el tronco con su camiseta y la cadera con su pantalón (o falda); los brazos con sus mangas y
 *   la piel de sus antebrazos; cada extremidad delantera (las patas 1 y 2 de los insectos, las manos de los vertebrados,
 *   también la punta del ala de las aves y las aletas) acaba en una **mano con cinco dedos** (apoyados planos en el
 *   suelo si la mano llega a él: el cuadrúpedo anda sobre las manos); las de atrás, en pies **calzados**.
 * - **Lo que gana** se queda: las alas de la especie (sus membranas y sus manchas), la cola (de piel), las antenas (del
 *   color de su pelo), las plumas (del color de su ropa), los tentáculos (de piel). Lo de la cara del animal (ojos
 *   compuestos, mandíbulas, pico, hocico, orejas, cuernos, colmillos) y las garras y uñas, no.
 * - **Proporciones humanas** donde la especie es frágil: las extremidades y el tronco se engruesan a lo menos de una
 *   persona (en cabezas: `MIN`), la cabeza mide un 13 % de la medida mayor del cuerpo (una cabeza de 7,5 en la estatura).
 *
 * Barato: unos 20 bloques más que la especie (≈ 12 triángulos cada uno); se calcula una vez por especie y persona.
 */

/** Las claves de la paleta de la persona (con prefijo: la especie tiene su propio «pelo»). */
export const COLOR = {
  piel: "h-piel",
  pelo: "h-pelo",
  blancoOjo: "h-blanco-ojo",
  iris: "h-iris",
  pupila: "h-pupila",
  labios: "h-labios",
  ropa: "h-ropa",
  mangas: "h-mangas",
  antebrazos: "h-antebrazos",
  cadera: "h-cadera",
  piernas: "h-piernas",
  espinillas: "h-espinillas",
  zapatos: "h-zapatos",
  gorro: "h-gorro",
  gafas: "h-gafas",
} as const;
type Clave = (typeof COLOR)[keyof typeof COLOR];

/** La cabeza: fracción de la medida mayor del cuerpo, entre un mínimo y un máximo (en L). SUPUESTO. */
const CABEZA = { frac: 0.13, min: 0.18, max: 0.3 };
/** Lo menos que mide de grueso cada parte, en cabezas (una persona: el brazo ≈ 0,4, el muslo ≈ 0,5, el pecho ≈ 1,4). */
const MIN: Readonly<Record<string, number | readonly [number, number]>> = { tronco: [1.3, 1.05], cadera: [1.1, 0.95], brazo: 0.4, antebrazo: 0.34, pierna: 0.46, espinilla: 0.38, palma: [0.42, 0.18], pie: [0.42, 0.22], cuello: 0.5, cola: 0.3 };
/** El dedo: ancho, largo y grueso (en cabezas). */
const DEDO = { ancho: 0.085, largo: 0.3, grueso: 0.075 };

/** Lo de la cara del animal y lo que no es de una persona: se va (con lo que cuelga de ello). */
const QUITA: ReadonlySet<Rol> = new Set<Rol>(["ojo-compuesto", "ocelo", "mandibula-insecto", "labro", "palpo", "proboscide", "barba", "ojo", "pupila", "parpado", "oreja", "nariz", "lengua", "pico", "colmillo", "mandibula", "cuerno", "pezuna", "esca", "garra"]);
/** Adornos que son cara, uñas o garras (aunque cuelguen del cuerpo). */
const ADORNO_QUITA = /garra|una|colmillo|boca|labio|hocico|nariz|ojo|pupila|ceja|brillo|cera|nuca|diente|bigote|barbilla|cresta|carun/;
const ALA: ReadonlySet<Rol> = new Set<Rol>(["ala-anterior", "ala-posterior", "halterio"]);
const CABEZAS: ReadonlySet<Rol> = new Set<Rol>(["cabeza", "craneo"]);

// ── Giros ──
const T = (R: R3): R3 => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
const mul = (A: R3, B: R3): R3 => [
  A[0] * B[0] + A[1] * B[3] + A[2] * B[6], A[0] * B[1] + A[1] * B[4] + A[2] * B[7], A[0] * B[2] + A[1] * B[5] + A[2] * B[8],
  A[3] * B[0] + A[4] * B[3] + A[5] * B[6], A[3] * B[1] + A[4] * B[4] + A[5] * B[7], A[3] * B[2] + A[4] * B[5] + A[5] * B[8],
  A[6] * B[0] + A[7] * B[3] + A[8] * B[6], A[6] * B[1] + A[7] * B[4] + A[8] * B[7], A[6] * B[2] + A[7] * B[5] + A[8] * B[8],
];
/** Euler XYZ (three.js) de una matriz de giro. */
function aEuler(R: R3): V3 {
  const m13 = Math.max(-1, Math.min(1, R[2]));
  const y = Math.asin(m13);
  if (Math.abs(m13) < 0.9999999) return [Math.atan2(-R[5], R[8]), y, Math.atan2(-R[1], R[0])];
  return [Math.atan2(R[7], R[4]), y, 0];
}
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const punto = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** El giro cuyo −y apunta a `d` y cuyo z queda lo más cerca de `arriba` (columnas x, y, z). */
function hacia(d: V3, arriba: V3): R3 {
  const y = norm([-d[0], -d[1], -d[2]]);
  let z: V3 = [arriba[0] - punto(arriba, y) * y[0], arriba[1] - punto(arriba, y) * y[1], arriba[2] - punto(arriba, y) * y[2]];
  if (Math.hypot(...z) < 1e-4) z = Math.abs(y[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  z = norm(z);
  const x = cruz(y, z);
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
}

/** El eje largo de un bloque (0, 1, 2) y su sentido desde la articulación. */
function ejeLargo(h: Hueso): { a: 0 | 1 | 2; s: 1 | -1 } {
  const a = (h.tam[0] >= h.tam[1] && h.tam[0] >= h.tam[2] ? 0 : h.tam[1] >= h.tam[2] ? 1 : 2) as 0 | 1 | 2;
  return { a, s: h.centro[a] > 1e-9 ? 1 : h.centro[a] < -1e-9 ? -1 : a === 1 ? -1 : 1 };
}
/** El bloque engrosado a lo menos `min` en los dos ejes que no son el largo (en L). */
function grueso(h: Hueso, min: number | readonly [number, number]): V3 {
  const { a } = ejeLargo(h);
  const [m1, m2] = typeof min === "number" ? [min, min] : min;
  const t: [number, number, number] = [h.tam[0], h.tam[1], h.tam[2]];
  const otros = [0, 1, 2].filter((k) => k !== a) as [number, number];
  // El primero de los otros, el ancho; el segundo, el alto (en el tronco: x ancho, y alto).
  t[otros[0]] = Math.max(t[otros[0]]!, m1);
  t[otros[1]] = Math.max(t[otros[1]]!, m2);
  return t;
}

const cache = new Map<string, Morfologia>();

/**
 * La forma de la especie `m` que toma la persona `p` (T85, D109): el esqueleto de la especie con la cabeza, la piel, la
 * ropa y las manos de la persona. Mismo plan y movimiento que la especie (sus gestos le valen tal cual).
 */
export function humanoEnForma(m: Morfologia, p: RasgosPersona): Morfologia {
  const k = `${m.id}|${JSON.stringify(p)}`;
  let out = cache.get(k);
  if (!out) cache.set(k, (out = transforma(m, p)));
  return out;
}

function transforma(m: Morfologia, p: RasgosPersona): Morfologia {
  const by = new Map(m.esqueleto.map((h) => [h.id, h]));
  const mk0 = marcos(m.esqueleto);
  const bs0 = bloquesMundo(m.esqueleto, mk0);
  const ext = [0, 1, 2].map((i) => Math.max(...bs0.flatMap((b) => b.esquinas.map((e) => e[i]!))) - Math.min(...bs0.flatMap((b) => b.esquinas.map((e) => e[i]!))));
  const s = Math.max(CABEZA.min, Math.min(CABEZA.max, CABEZA.frac * Math.max(...ext)));

  // La cabeza (la primera), o una nueva sobre la raíz si la especie no tiene (la hidra, la esponja).
  const cabeza = m.esqueleto.find((h) => CABEZAS.has(h.rol));
  // Los segmentos del cuerpo y de la columna, en orden (la mitad delantera lleva la camiseta).
  const tronco = m.esqueleto.filter((h) => h.rol === "segmento" || h.rol === "columna");
  const delante = new Set(tronco.slice(0, Math.max(1, Math.ceil(tronco.length / 2))).map((h) => h.id));

  // Qué se queda.
  const fuera = new Set<string>();
  for (const h of m.esqueleto) {
    const pa = h.padre ? by.get(h.padre) : undefined;
    const quita =
      (h.padre !== null && fuera.has(h.padre)) ||
      QUITA.has(h.rol) ||
      (h.rol === "adorno" && (ADORNO_QUITA.test(h.id) || (pa !== undefined && (CABEZAS.has(pa.rol) || pa.rol === "mano" || pa.rol === "pie" || pa.rol === "tarso" || pa.rol === "dedo")))) ||
      (h.rol === "espina" && pa !== undefined && CABEZAS.has(pa.rol));
    if (quita && h !== cabeza) fuera.add(h.id);
  }

  /** Mano (las patas 1 y 2 de un insecto, la mano de un vertebrado) o pie. */
  const esMano = (h: Hueso): boolean => h.rol === "mano" || (h.rol === "tarso" && (h.indice ?? 0) < 2);
  const esPie = (h: Hueso): boolean => h.rol === "pie" || (h.rol === "tarso" && (h.indice ?? 0) >= 2);
  const delantera = (h: Hueso): boolean => (h.indice ?? 0) < 2;
  const colorDe = (h: Hueso): string => {
    switch (h.rol) {
      case "protorax": case "mesotorax": case "metatorax": case "pronoto": case "escapula": case "elitro": case "manto": case "sifon": case "membrana": case "aleta-dorsal": case "pluma":
        return COLOR.ropa;
      case "abdomen": case "pelvis": case "cerco": case "aguijon":
        return COLOR.cadera;
      case "columna": case "segmento":
        return delante.has(h.id) ? COLOR.ropa : COLOR.cadera;
      case "cola":
        return m.plan === "ave" ? COLOR.ropa : m.plan === "cetaceo" || m.plan === "segmentado" ? COLOR.piernas : COLOR.piel;
      case "aleta-caudal":
        return COLOR.piernas;
      case "coxa": case "trocanter": case "femur":
        return delantera(h) ? COLOR.mangas : COLOR.piernas;
      case "tibia":
        return delantera(h) ? COLOR.antebrazos : COLOR.espinillas;
      case "humero":
        return COLOR.mangas;
      case "radio-cubito":
        return COLOR.antebrazos;
      case "femur-v":
        return COLOR.piernas;
      case "tibia-v":
        return COLOR.espinillas;
      case "pie": case "dedo":
        return COLOR.zapatos;
      case "tarso":
        return esMano(h) ? COLOR.piel : COLOR.zapatos;
      case "mano": case "cuello": case "patagio": case "brazo": case "tentaculo": case "ventosa": case "falsa-pata":
        return COLOR.piel;
      case "antena": case "espina":
        return COLOR.pelo;
      case "ala-anterior": case "ala-posterior": case "halterio":
        return h.color;
      default:
        return COLOR.ropa;
    }
  };
  const minDe = (h: Hueso): number | readonly [number, number] | undefined => {
    const k = (v: number | readonly [number, number]) => (typeof v === "number" ? v * s : ([v[0] * s, v[1] * s] as const));
    switch (h.rol) {
      case "protorax": case "mesotorax": case "metatorax":
        return k(MIN.tronco!);
      case "columna":
        return k(delante.has(h.id) ? MIN.tronco! : MIN.cadera!);
      case "abdomen": case "pelvis":
        return k(MIN.cadera!);
      case "coxa": case "trocanter": case "femur":
        return k(delantera(h) ? MIN.brazo! : MIN.pierna!);
      case "tibia":
        return k(delantera(h) ? MIN.antebrazo! : MIN.espinilla!);
      case "humero":
        return k(MIN.brazo!);
      case "radio-cubito":
        return k(MIN.antebrazo!);
      case "femur-v":
        return k(MIN.pierna!);
      case "tibia-v":
        return k(MIN.espinilla!);
      case "mano":
        return k(MIN.palma!);
      case "pie":
        return k(MIN.pie!);
      case "tarso":
        return k(esMano(h) ? MIN.palma! : MIN.pie!);
      case "cuello":
        return k(MIN.cuello!);
      case "cola":
        return m.plan === "cuadrupedo" || m.plan === "serpiente" ? k(MIN.cola!) : undefined;
      default:
        return undefined;
    }
  };

  const hs: Hueso[] = [];
  const caraDe = (cid: string): void => {
    // La cabeza erguida, mirando al frente: el bloque delante y algo arriba de la articulación (el cuello).
    const w = s * 0.84, alto = s, d = s * 0.92;
    const c: V3 = [0, s * 0.35, s * 0.38];
    const zf = c[2] + d / 2;
    const A = (id: string, color: Clave, en: V3, tam: V3, lado: -1 | 0 | 1 = 0): void => {
      hs.push({ id: `${cid}-${id}`, padre: cid, rol: "adorno", lado, en, reposo: [0, 0, 0], centro: [0, 0, 0], tam, color });
    };
    const par = (id: string, color: Clave, en: V3, tam: V3): void => {
      A(`${id}-izq`, color, [-en[0], en[1], en[2]], tam, -1);
      A(`${id}-der`, color, en, tam, 1);
    };
    const ojoY = c[1] + alto * 0.06;
    par("ojo-blanco", COLOR.blancoOjo, [w * 0.22, ojoY, zf + s * 0.005], [s * 0.2, s * 0.13, s * 0.02]);
    par("ojo-iris", COLOR.iris, [w * 0.22, ojoY - s * 0.005, zf + s * 0.018], [s * 0.1, s * 0.12, s * 0.02]);
    par("ojo-pupila", COLOR.pupila, [w * 0.22, ojoY - s * 0.005, zf + s * 0.03], [s * 0.045, s * 0.06, s * 0.012]);
    par("ceja", COLOR.pelo, [w * 0.22, ojoY + s * 0.13, zf + s * 0.01], [s * 0.22, s * 0.035, s * 0.03]);
    A("nariz-humana", COLOR.piel, [0, c[1] - alto * 0.08, zf + s * 0.04], [s * 0.1, s * 0.17, s * 0.08]);
    A("labios-humanos", COLOR.labios, [0, c[1] - alto * 0.27, zf + s * 0.008], [s * 0.24, s * 0.055, s * 0.025]);
    par("oreja-humana", COLOR.piel, [w / 2 + s * 0.025, c[1] + s * 0.02, c[2] - s * 0.02], [s * 0.05, s * 0.2, s * 0.13]);
    // El pelo: el casquete (o el gorro), las sienes y la nuca; con pelo largo, la melena por la espalda.
    const arriba = p.gorro !== undefined ? COLOR.gorro : COLOR.pelo;
    A("pelo-casquete", arriba, [0, c[1] + alto / 2 + s * 0.06, c[2] - s * 0.03], [w * 1.08, s * (p.gorro !== undefined ? 0.22 : 0.14), d * 1.06]);
    par("pelo-sien", COLOR.pelo, [w / 2 + s * 0.03, c[1] + s * 0.22, c[2] - s * 0.12], [s * 0.07, s * 0.42, d * 0.7]);
    A("pelo-nuca", COLOR.pelo, [0, c[1] + s * 0.12, c[2] - d / 2 - s * 0.04], [w * 1.06, s * 0.78, s * 0.09]);
    if (p.peloLargo) A("pelo-melena", COLOR.pelo, [0, c[1] - s * 0.45, c[2] - d / 2 - s * 0.06], [w * 1.12, s * 1.1, s * 0.12]);
    if (p.flequillo || p.peloLargo) A("pelo-flequillo", COLOR.pelo, [0, c[1] + alto * 0.42, zf - s * 0.02], [w * 1.0, s * 0.14, s * 0.06]);
    if (p.barba) A("barba-humana", COLOR.pelo, [0, c[1] - alto * 0.38, zf - s * 0.06], [w * 0.8, s * 0.28, s * 0.16]);
    if (p.gafas !== undefined) {
      par("gafas-cristal", COLOR.gafas, [w * 0.22, ojoY, zf + s * 0.045], [s * 0.24, s * 0.18, s * 0.015]);
      A("gafas-puente", COLOR.gafas, [0, ojoY + s * 0.03, zf + s * 0.045], [s * 0.12, s * 0.025, s * 0.015]);
    }
  };

  let cabezaId = cabeza?.id;
  for (const h of m.esqueleto) {
    if (fuera.has(h.id)) continue;
    const color = colorDe(h);
    if (h === cabeza) {
      // Erguida y mirando al frente en el mundo (en reposo), sea cual sea el cuello de la especie.
      const R = h.padre ? mk0.get(h.padre)!.r : euler(0, 0, 0);
      hs.push({ ...h, reposo: aEuler(T(R)), centro: [0, s * 0.35, s * 0.38], tam: [s * 0.84, s, s * 0.92], color: COLOR.piel, blando: false });
      caraDe(h.id);
      continue;
    }
    const min = minDe(h);
    const color2 = h.rol === "adorno" ? (h.padre && ALA.has(by.get(h.padre)!.rol) ? h.color : colorDeAdorno(h)) : color;
    hs.push({ ...h, color: color2, ...(min !== undefined ? { tam: grueso(h, min) } : {}) });
  }
  function colorDeAdorno(h: Hueso): string {
    // Sigue a su padre (una banda del abdomen, el caparazón de la tortuga: del color de lo que lleva debajo).
    const pa = hs.find((x) => x.id === h.padre);
    return pa ? pa.color : COLOR.ropa;
  }
  if (!cabezaId) {
    // Sin cabeza: una cabeza humana sobre la raíz, erguida.
    const raiz = hs.find((h) => h.padre === null)!;
    cabezaId = "cabeza-humana";
    const R = mk0.get(raiz.id)!.r;
    hs.push({ id: cabezaId, padre: raiz.id, rol: "cabeza", lado: 0, en: [raiz.centro[0], raiz.centro[1] + raiz.tam[1] / 2, raiz.centro[2]], reposo: aEuler(T(R)), centro: [0, s * 0.35, s * 0.38], tam: [s * 0.84, s, s * 0.92], color: COLOR.piel });
    caraDe(cabezaId);
  }

  // Las manos: cinco dedos en la punta de cada una; planos en el suelo si la mano llega a él, si no, siguiéndola.
  const mk1 = marcos(hs);
  const yBajo = suelo(bloquesMundo(hs, mk1));
  for (const h of [...hs]) {
    if (!esMano(h)) continue;
    const { a, s: sg } = ejeLargo(h);
    const fin: [number, number, number] = [h.centro[0], h.centro[1], h.centro[2]];
    fin[a] = h.centro[a] + (sg * h.tam[a]) / 2;
    const mw = mk1.get(h.id)!;
    const finMundo = aplica(mw.r, fin);
    const dirLocal: [number, number, number] = [0, 0, 0];
    dirLocal[a] = sg;
    const dirMundo = aplica(mw.r, dirLocal);
    const llega = mw.p[1] + finMundo[1] - yBajo < s * 0.3;
    let Rl: R3;
    if (llega) {
      // En el mundo: hacia donde apunta la mano, en horizontal, con la uña arriba.
      let d: V3 = [dirMundo[0], 0, dirMundo[2]];
      if (Math.hypot(d[0], d[2]) < 0.2) d = [h.lado * 0.3, 0, 1];
      Rl = mul(T(mw.r), hacia(norm(d), [0, 1, 0]));
    } else {
      const del: [number, number, number] = [0, 0, 0];
      const finos = [0, 1, 2].filter((x) => x !== a).sort((i, j) => h.tam[i]! - h.tam[j]!);
      del[finos[0]!] = 1;
      Rl = hacia(dirLocal, del);
    }
    // Apoyados: a ras del suelo (la palma puede bajar más que su punta: el oso es plantígrado).
    if (llega) {
      const baja = yBajo + (DEDO.grueso * s) / 2 - (mw.p[1] + finMundo[1]);
      const v = aplica(T(mw.r), [0, baja, 0]);
      for (let i = 0; i < 3; i++) fin[i] = fin[i]! + v[i]!;
    }
    const ancho: V3 = aplica(Rl, [1, 0, 0]);
    const palma = Math.max(h.tam[(a + 1) % 3]!, h.tam[(a + 2) % 3]!);
    const reposo = aEuler(Rl);
    for (let k = 0; k < 4; k++) {
      const off = (k - 1.5) * Math.min(palma / 4, s * 0.1);
      hs.push({ id: `${h.id}-dedo-${k}`, padre: h.id, rol: "dedo", lado: h.lado, ...(h.indice !== undefined ? { indice: h.indice } : {}), en: [fin[0] + ancho[0] * off, fin[1] + ancho[1] * off, fin[2] + ancho[2] * off], reposo, centro: [0, (-DEDO.largo * s * (k === 0 || k === 3 ? 0.85 : 1)) / 2, 0], tam: [DEDO.ancho * s, DEDO.largo * s * (k === 0 || k === 3 ? 0.85 : 1), DEDO.grueso * s], color: COLOR.piel });
    }
    // El pulgar, hacia dentro (el lado del cuerpo), algo más atrás y abierto.
    const dentro = -(h.lado || 1);
    const atras = aplica(Rl, [0, DEDO.largo * s * 0.35, 0]);
    const off = dentro * (palma / 2);
    hs.push({ id: `${h.id}-pulgar`, padre: h.id, rol: "dedo", lado: h.lado, ...(h.indice !== undefined ? { indice: h.indice } : {}), en: [fin[0] + ancho[0] * off + atras[0], fin[1] + ancho[1] * off + atras[1], fin[2] + ancho[2] * off + atras[2]], reposo: aEuler(mul(Rl, euler(0, 0, -dentro * 0.6))), centro: [0, -DEDO.largo * s * 0.35, 0], tam: [DEDO.ancho * s * 1.1, DEDO.largo * s * 0.7, DEDO.grueso * s], color: COLOR.piel });
  }

  // En el suelo: lo más bajo a 0 (la raíz sube o baja).
  const y = suelo(bloquesMundo(hs, marcos(hs)));
  const esqueleto = hs.map((h) => (h.padre === null ? { ...h, en: [h.en[0], h.en[1] - y, h.en[2]] as V3 } : h));

  const paleta: Record<string, number> = { ...m.paleta };
  const pon = (c: Clave, v: number) => (paleta[c] = v);
  pon(COLOR.piel, p.piel);
  pon(COLOR.pelo, p.pelo);
  pon(COLOR.blancoOjo, 0xf4f1ec);
  pon(COLOR.iris, p.ojos);
  pon(COLOR.pupila, 0x141414);
  pon(COLOR.labios, p.labios ?? 0xc46e72);
  pon(COLOR.ropa, p.ropa);
  pon(COLOR.mangas, p.mangas ?? p.ropa);
  pon(COLOR.antebrazos, p.antebrazos ?? p.piel);
  pon(COLOR.cadera, p.cadera ?? p.pantalon ?? 0x2c3c58);
  pon(COLOR.piernas, p.pantalon ?? 0x2c3c58);
  pon(COLOR.espinillas, p.espinillas ?? p.pantalon ?? 0x2c3c58);
  pon(COLOR.zapatos, p.zapatos ?? 0x3a3a42);
  pon(COLOR.gorro, p.gorro ?? p.pelo);
  pon(COLOR.gafas, p.gafas ?? 0x2a2a2a);

  return {
    ...m,
    id: `${m.id}+${p.id}`,
    nombre: `${p.id.charAt(0).toUpperCase()}${p.id.slice(1)} en forma de ${m.nombre.replace(/\s*\(.*\)\s*$/, "").toLowerCase()}`,
    esqueleto,
    paleta,
    medidas: [
      { que: "Humano transformado (T85, D109): el esqueleto, la postura y las extremidades de la especie; la cabeza, la cara, el pelo, la piel, la ropa y las manos de cinco dedos de la persona", fuente: supuesto("ficción del diseñador, Berón 2026-12-11") },
      { que: `La cabeza, ${CABEZA.frac} de la medida mayor del cuerpo (una cabeza de 7,5 en la estatura); extremidades y tronco engrosados a lo menos de una persona`, fuente: supuesto("nuestro, de las proporciones humanas habituales en dibujo") },
      ...m.medidas,
    ],
  };
}
