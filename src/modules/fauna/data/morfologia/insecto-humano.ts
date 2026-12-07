import { LADO, dato, real, supuesto, type Hueso, type Medida, type Morfologia, type V3 } from "./tipos";

/**
 * LOS INSECTO-HUMANOS (Berón, 2026-12-07; docs/design/morfologia.md, «Insecto-humanos»): «los insectos pueden
 * convertirse en insecto-humanos, pero en lugar de usar centauros como en Cold Sanctuary, usaremos dos piernas grandes,
 * que serán sus patas traseras (el último par mutado, de modo que sigan pareciendo sus patas), y el resto de patas
 * serán como brazos con manos».
 *
 * `insectoHumano(m)` transforma cualquier insecto de la librería: el cuerpo erguido (tórax y abdomen verticales, la
 * cabeza arriba mirando al frente, con sus ojos, antenas y piezas bucales; las alas plegadas a la espalda); el 3.er par,
 * dos piernas que cargan el cuerpo (coxa = cadera, fémur = muslo, tibia = pierna, tarso = pie, con sus uñas), con sus
 * segmentos engrosados y alargados hasta las proporciones humanas; los pares 1 y 2, cuatro brazos con mano: el tarso
 * es la palma, de la que salen tres dedos y un pulgar articulados (dos falanges, con su uña de insecto).
 *
 * Las piernas se apoyan en el suelo y el cuerpo se equilibra: el centro de masa (bloques de igual densidad) cae sobre
 * los pies. Lo calcula la cinemática directa de abajo, igual que la dibuja three.js (Euler XYZ, `morfologia.ts`).
 */

// ── Cinemática directa: la misma composición que la figura (nodo en `en`, girado en reposo + giro; bloque en `centro`). ──

/** Matriz de giro 3×3 por filas. */
export type R3 = readonly [number, number, number, number, number, number, number, number, number];
export interface Marco {
  readonly r: R3;
  readonly p: V3;
}

/** Euler XYZ como three.js: R = Rx·Ry·Rz. */
export function euler(x: number, y: number, z: number): R3 {
  const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
  return [c * e, -c * f, d, a * f + b * e * d, a * e - b * f * d, -b * c, b * f - a * e * d, b * e + a * f * d, a * c];
}
const mul = (A: R3, B: R3): R3 => [
  A[0] * B[0] + A[1] * B[3] + A[2] * B[6], A[0] * B[1] + A[1] * B[4] + A[2] * B[7], A[0] * B[2] + A[1] * B[5] + A[2] * B[8],
  A[3] * B[0] + A[4] * B[3] + A[5] * B[6], A[3] * B[1] + A[4] * B[4] + A[5] * B[7], A[3] * B[2] + A[4] * B[5] + A[5] * B[8],
  A[6] * B[0] + A[7] * B[3] + A[8] * B[6], A[6] * B[1] + A[7] * B[4] + A[8] * B[7], A[6] * B[2] + A[7] * B[5] + A[8] * B[8],
];
export const aplica = (R: R3, v: V3): V3 => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
const suma = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export interface Cuerpo {
  readonly y: number;
  readonly pitch: number;
  readonly roll: number;
}

/** El marco de cada hueso en el mundo (en L), con un giro desde el reposo y el cuerpo entero. */
export function marcos(esqueleto: readonly Hueso[], giro: Readonly<Record<string, V3>> = {}, cuerpo: Cuerpo = { y: 0, pitch: 0, roll: 0 }): Map<string, Marco> {
  const out = new Map<string, Marco>();
  const base: Marco = { r: euler(cuerpo.pitch, 0, cuerpo.roll), p: [0, cuerpo.y, 0] };
  for (const h of esqueleto) {
    const pa = h.padre ? out.get(h.padre)! : base;
    const d = giro[h.id];
    const loc = euler(h.reposo[0] + (d?.[0] ?? 0), h.reposo[1] + (d?.[1] ?? 0), h.reposo[2] + (d?.[2] ?? 0));
    out.set(h.id, { r: mul(pa.r, loc), p: suma(pa.p, aplica(pa.r, h.en)) });
  }
  return out;
}

export interface BloqueMundo {
  readonly id: string;
  readonly centro: V3;
  readonly vol: number;
  readonly esquinas: readonly V3[];
}

/** Los bloques en el mundo: su centro, su volumen y sus ocho esquinas (con la escala de lo que se estira). */
export function bloquesMundo(esqueleto: readonly Hueso[], mk: Map<string, Marco>, escala: Readonly<Record<string, V3>> = {}): BloqueMundo[] {
  return esqueleto.map((h) => {
    const { r, p } = mk.get(h.id)!;
    const e = escala[h.id];
    const t: V3 = [h.tam[0] * (e?.[0] ?? h.plegado ?? 1), h.tam[1] * (e?.[1] ?? 1), h.tam[2] * (e?.[2] ?? 1)];
    const c = suma(p, aplica(r, h.centro));
    const esquinas: V3[] = [];
    for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) esquinas.push(suma(c, aplica(r, [sx * t[0], sy * t[1], sz * t[2]])));
    // Las alas (membranas o escamas) casi no pesan; los élitros sí.
    const ala = h.rol === "ala-anterior" || h.rol === "ala-posterior" || h.translucido;
    return { id: h.id, centro: c, vol: ala ? 0 : t[0] * t[1] * t[2], esquinas };
  });
}

/** El centro de masa: todos los bloques con la misma densidad (las alas no pesan). */
export function centroDeMasa(bs: readonly BloqueMundo[]): V3 {
  let v = 0;
  const c = [0, 0, 0];
  for (const b of bs) {
    v += b.vol;
    for (let k = 0; k < 3; k++) c[k]! += b.vol * b.centro[k]!;
  }
  return [c[0]! / v, c[1]! / v, c[2]! / v];
}

/** Lo más bajo del cuerpo (y). */
export const suelo = (bs: readonly BloqueMundo[]): number => Math.min(...bs.flatMap((b) => b.esquinas.map((e) => e[1])));

/** La planta de un pie (o de lo que se apoye): x, z mínimos y máximos de las esquinas a menos de `tol` del suelo. */
export function apoyo(bs: readonly BloqueMundo[], tol = 0.02): { x: [number, number]; z: [number, number]; ids: string[] } {
  const y0 = suelo(bs);
  const x: [number, number] = [Infinity, -Infinity];
  const z: [number, number] = [Infinity, -Infinity];
  const ids = new Set<string>();
  for (const b of bs)
    for (const e of b.esquinas)
      if (e[1] < y0 + tol) {
        ids.add(b.id);
        x[0] = Math.min(x[0], e[0]);
        x[1] = Math.max(x[1], e[0]);
        z[0] = Math.min(z[0], e[2]);
        z[1] = Math.max(z[1], e[2]);
      }
  return { x, z, ids: [...ids] };
}

// ── La transformación ──

/** Proporciones humanas (Winter 2009, fig. 4.1, de Drillis y Contini 1966): la cadera a 0,530 de la estatura. */
export const CADERA_HUMANA = 0.53;
/** Las piernas se engruesan ×2,2 y los brazos ×1,35 (supuesto: lo justo para cargar el cuerpo y que sigan siendo patas). */
export const GROSOR_PIERNA = 2.2;
export const GROSOR_BRAZO = 1.35;
/** El abdomen cuelga echado atrás (rad) y su punta queda al menos a esta altura del suelo (L). */
const ABDOMEN_ATRAS = 0.3;
const HOLGURA = 0.06;
/**
 * Lo más que se echa atrás un abdomen largo desde su base (rad, ~60° de la vertical con ABDOMEN_ATRAS), recto como una
 * cola (T11, Berón: «la libélula con la cola enroscada»): antes se curvaba segmento a segmento hasta enroscarse.
 */
const BASE_MAX = 0.75;
/** Lo más que se curva cada segmento (rad): una cola que apenas se arquea. */
const CURVA_MAX = 0.06;
/** Las piernas, un poco flexionadas (rad), y los pies un poco abiertos. */
const RODILLA = 0.1;
const ABRE_PIE = 0.04;

type Rango = readonly [V3, V3];
const rg = (min: V3, max: V3): Rango => [min, max];
/** Rango del lado derecho reflejado al izquierdo (y y z cambian de signo). */
function espejo(r: Rango, s: number): Rango {
  if (s > 0) return r;
  const [a, b] = r;
  return [
    [a[0], -b[1], -b[2]],
    [b[0], -a[1], -a[2]],
  ];
}

/** Rangos humanos (rad, desde el reposo; del lado derecho): x− dobla adelante, z+ abre hacia fuera. */
const RANGO = {
  tronco: rg([-0.5, -0.6, -0.4], [2.2, 0.6, 0.4]),
  pecho: rg([-0.35, -0.4, -0.3], [0.5, 0.4, 0.3]),
  cabeza: rg([-0.7, -1.3, -0.8], [0.9, 1.3, 0.8]),
  abdomen: rg([-0.6, -0.25, -0.15], [0.5, 0.25, 0.15]),
  hombro: rg([-3.6, -1.3, -0.6], [0.9, 1.3, 3.05]),
  brazo: rg([-0.3, -0.3, -0.3], [0.3, 0.3, 0.3]),
  codo: rg([-2.5, 0, 0], [0.25, 0, 0]),
  muneca: rg([-1.2, -0.6, -0.6], [1.0, 0.6, 0.6]),
  dedo: rg([-1.7, 0, 0], [0.3, 0, 0]),
  pulgar: rg([-1.2, 0, -0.9], [0.3, 0, 0.4]),
  cadera: rg([-3.05, -1.6, -0.75], [1.0, 1.6, 1.6]),
  muslo: rg([-0.2, -0.2, -0.2], [0.2, 0.2, 0.2]),
  rodilla: rg([-0.1, 0, 0], [2.6, 0, 0]),
  tobillo: rg([-0.8, -0.8, -0.8], [1.7, 0.8, 0.8]),
};

/** Lo que el insecto-humano tiene de cada pata. */
export const PIERNA = 2;
export const BRAZOS = [0, 1] as const;
export const DEDOS = 3;

/** Ids de las articulaciones (el lado como «izq» / «der»). */
export const hueso = {
  hombro: (par: number, s: -1 | 1): string => `pata-${par}-${LADO(s)}-coxa`,
  codo: (par: number, s: -1 | 1): string => `pata-${par}-${LADO(s)}-tibia`,
  mano: (par: number, s: -1 | 1): string => `pata-${par}-${LADO(s)}-tarso`,
  dedo: (par: number, s: -1 | 1, k: number, f = 1): string => `pata-${par}-${LADO(s)}-dedo-${k}${f > 1 ? `-${f}` : ""}`,
  pulgar: (par: number, s: -1 | 1, f = 1): string => `pata-${par}-${LADO(s)}-pulgar${f > 1 ? `-${f}` : ""}`,
  cadera: (s: -1 | 1): string => `pata-${PIERNA}-${LADO(s)}-coxa`,
  rodilla: (s: -1 | 1): string => `pata-${PIERNA}-${LADO(s)}-tibia`,
  pie: (s: -1 | 1): string => `pata-${PIERNA}-${LADO(s)}-tarso`,
};

interface Ajuste {
  /** Lo que se alargan las piernas (≥ 1). */
  readonly f: number;
  /** La cadera adelante o atrás (rad) para que el centro de masa caiga sobre los pies. */
  readonly d: number;
  /** Lo que se echa atrás el abdomen entero desde su base (rad), recto como una cola, para no tocar el suelo. */
  readonly base: number;
  /** Lo que se curva cada segmento del abdomen hacia atrás, si ni echado atrás ni con las piernas largas basta. */
  readonly curva: number;
  /** Lo que se echan atrás las alas plegadas largas (rad) para no tocar el suelo. */
  readonly alas: number;
  /** La altura del cuerpo (L). */
  readonly y: number;
}

/** El insecto-humano de un insecto de la librería. */
export function insectoHumano(m: Morfologia): Morfologia {
  if (m.plan !== "insecto") throw new Error(`${m.id}: solo los insectos se convierten en insecto-humanos`);
  const by = new Map(m.esqueleto.map((h) => [h.id, h]));
  const H = (id: string): Hueso => by.get(id)!;
  const M = H("mesotorax").tam, P = H("protorax").tam, T = H("metatorax").tam, C = H("cabeza").tam;
  const abd = m.esqueleto.filter((h) => h.rol === "abdomen");
  const anchoAbd = Math.max(...abd.map((h) => h.tam[0]));
  const g = H("pata-0-der-coxa").tam[0] / 1.5;
  const largoPata = (par: number): number => ["coxa", "trocanter", "femur", "tibia"].reduce((a, r) => a + H(`pata-${par}-der-${r}`).tam[1], 0);

  const arma = (aj: Ajuste): Hueso[] => {
    const hs: Hueso[] = [];
    for (const h of m.esqueleto) {
      const par = h.indice ?? -1;
      const esPata = /^pata-\d-/.test(h.id);
      if (esPata) {
        if (par === PIERNA) pierna(h, aj, hs);
        else brazo(h, hs);
        continue;
      }
      switch (h.rol) {
        case "mesotorax":
          hs.push({ ...h, en: [0, aj.y, 0], reposo: [-Math.PI / 2, 0, 0], rango: RANGO.tronco });
          break;
        case "protorax":
          hs.push({ ...h, reposo: [0, 0, 0], rango: RANGO.pecho });
          break;
        case "cabeza":
          // Arriba, sobre el protórax, mirando al frente (la nuca sobre el cuello).
          hs.push({ ...h, en: [0, C[2] * 0.35, P[2] + C[1] * 0.42], reposo: [Math.PI / 2 + 0.1, 0, 0], rango: RANGO.cabeza });
          break;
        case "abdomen":
          // Cuelga del metatórax echado atrás; si es largo, se curva hacia atrás como una cola para no tocar el suelo.
          hs.push({ ...h, reposo: [h.indice ? aj.curva : ABDOMEN_ATRAS + aj.base, 0, 0], rango: RANGO.abdomen });
          break;
        case "elitro":
          // Los élitros cubren el abdomen echado atrás.
          hs.push({ ...h, reposo: [h.reposo[0] + ABDOMEN_ATRAS * 0.9, h.reposo[1], h.reposo[2]], rango: h.rango && [[-0.1, h.rango[0][1], h.rango[0][2]], [0.9, h.rango[1][1], h.rango[1][2]]] });
          break;
        case "ala-anterior":
        case "ala-posterior": {
          // Plegadas a la espalda, siguiendo al abdomen; las que reposan abiertas (libélulas) también se pliegan atrás.
          const abiertas = Math.abs(h.reposo[1]) < 0.5 && Math.abs(h.reposo[2]) < 0.5;
          const r = h.rango ?? rg([0, 0, 0], [0, 0, 0]);
          // Pueden echarse más atrás (x), para no tocar el suelo al agacharse.
          hs.push({ ...h, reposo: [h.reposo[0] + ABDOMEN_ATRAS * 0.9 + aj.alas, abiertas ? h.lado * 1.35 : h.reposo[1], h.reposo[2]], rango: [[-0.3, r[0][1], r[0][2]], [0.9, r[1][1], r[1][2]]] });
          break;
        }
        default:
          hs.push(h);
      }
    }
    return hs;
  };

  // Brazos: el hombro a un lado del segmento; la coxa y el trocánter, el hombro; el fémur, el brazo; la tibia, el
  // antebrazo; el tarso, la palma con tres dedos y un pulgar.
  const brazo = (h: Hueso, hs: Hueso[]): void => {
    const s = h.lado as -1 | 1;
    const par = h.indice!;
    const base = `pata-${par}-${LADO(s)}`;
    const k = GROSOR_BRAZO;
    const seg = par === 0 ? P : M;
    const ta = H(`${base}-tarso`).tam[1];
    const palma = ta * 0.5;
    const gd = g * 0.6 * k;
    const anchoPalma = gd * 3.6;
    const grueso = (t: V3): V3 => [t[0] * k, t[1], t[2] * k];
    switch (h.rol) {
      case "coxa":
        hs.push({
          ...h,
          en: [s * (seg[0] * 0.5 + g * 0.3), -seg[1] * 0.05, par === 0 ? P[2] * 0.6 : M[2] * 0.2],
          // Cuelgan a los lados; los de arriba, algo más abiertos y adelante para no rozar a los de abajo.
          reposo: [Math.PI / 2 + (par === 0 ? -0.12 : 0.06), 0, s * (par === 0 ? 0.32 : 0.14)],
          tam: grueso(h.tam),
          rango: espejo(RANGO.hombro, s),
        });
        return;
      case "trocanter":
        hs.push({ ...h, tam: grueso(h.tam) });
        return;
      case "femur":
        hs.push({ ...h, reposo: [0, 0, 0], tam: grueso(h.tam), rango: espejo(RANGO.brazo, s) });
        return;
      case "tibia":
        hs.push({ ...h, reposo: [-0.25, 0, 0], tam: grueso(h.tam), rango: espejo(RANGO.codo, s) });
        return;
      case "tarso": {
        // La palma mira al frente (posición anatómica), con el pulgar hacia fuera.
        hs.push({ ...h, rol: "mano", reposo: [0.12, 0, 0], centro: [0, -palma / 2, 0], tam: [anchoPalma, palma, gd * 1.2], rango: espejo(RANGO.muneca, s) });
        const f1 = ta * 0.5 * 0.55, f2 = ta * 0.5 * 0.45;
        for (let d = 0; d < DEDOS; d++) {
          const id = `${base}-dedo-${d}`;
          const x = (d - 1) * gd * 1.2 * s;
          hs.push({ id, padre: `${base}-tarso`, rol: "dedo", lado: s, indice: par, en: [x, -palma, 0], reposo: [-0.15, 0, 0], centro: [0, -f1 / 2, 0], tam: [gd, f1, gd], color: "tarsos", rango: espejo(RANGO.dedo, s) });
          hs.push({ id: `${id}-2`, padre: id, rol: "dedo", lado: s, indice: par, en: [0, -f1, 0], reposo: [-0.2, 0, 0], centro: [0, -f2 / 2, 0], tam: [gd * 0.85, f2, gd * 0.85], color: "tarsos", rango: espejo(RANGO.dedo, s) });
          // La uña de insecto en la punta de cada dedo.
          hs.push({ id: `${id}-una`, padre: `${id}-2`, rol: "adorno", lado: s, indice: par, en: [0, -f2, 0], reposo: [0, 0, 0], centro: [0, -gd * 0.25, gd * 0.1], tam: [gd * 0.7, gd * 0.5, gd * 0.5], color: "ojos" });
        }
        const pid = `${base}-pulgar`;
        hs.push({ id: pid, padre: `${base}-tarso`, rol: "dedo", lado: s, indice: par, en: [s * anchoPalma * 0.5, -palma * 0.35, gd * 0.3], reposo: [-0.2, 0, s * 0.55], centro: [0, -f1 * 0.45, 0], tam: [gd, f1 * 0.9, gd], color: "tarsos", rango: espejo(RANGO.pulgar, s) });
        hs.push({ id: `${pid}-2`, padre: pid, rol: "dedo", lado: s, indice: par, en: [0, -f1 * 0.9, 0], reposo: [-0.15, 0, 0], centro: [0, -f2 * 0.4, 0], tam: [gd * 0.85, f2 * 0.8, gd * 0.85], color: "tarsos", rango: espejo(RANGO.dedo, s) });
        hs.push({ id: `${pid}-una`, padre: `${pid}-2`, rol: "adorno", lado: s, indice: par, en: [0, -f2 * 0.8, 0], reposo: [0, 0, 0], centro: [0, -gd * 0.25, gd * 0.1], tam: [gd * 0.7, gd * 0.5, gd * 0.5], color: "ojos" });
        return;
      }
      default:
        // Las uñas de la pata ya están en los dedos; las espinas (mantis) se quedan, engrosadas.
        if (h.id.endsWith("-unas")) return;
        hs.push({ ...h, tam: grueso(h.tam), en: [h.en[0], h.en[1], h.en[2] * k] });
    }
  };

  // Piernas: el último par, alargado (f) y engrosado, con la cadera a los lados del abdomen.
  const pierna = (h: Hueso, aj: Ajuste, hs: Hueso[]): void => {
    const s = h.lado as -1 | 1;
    const k = GROSOR_PIERNA;
    const { f } = aj;
    const largo = (t: V3): V3 => [t[0] * k, t[1] * f, t[2] * k];
    const en: V3 = [0, h.en[1] * f, 0];
    const L = (r: string): number => H(`pata-${PIERNA}-${LADO(s)}-${r}`).tam[1] * f;
    switch (h.rol) {
      case "coxa": {
        const x = Math.max(T[0] * 0.5, anchoAbd * 0.42) + g * 1.5 * k * 0.5;
        hs.push({ ...h, en: [s * x, -T[1] * 0.15, -T[2] * 0.5], reposo: [Math.PI / 2 + aj.d, 0, s * ABRE_PIE], tam: largo(h.tam), centro: [0, -L("coxa") / 2, 0], rango: espejo(RANGO.cadera, s) });
        return;
      }
      case "trocanter":
        hs.push({ ...h, en, tam: largo(h.tam), centro: [0, -L("trocanter") / 2, 0] });
        return;
      case "femur":
        hs.push({ ...h, en, reposo: [-RODILLA, 0, 0], tam: largo(h.tam), centro: [0, -L("femur") / 2, 0], rango: espejo(RANGO.muslo, s) });
        return;
      case "tibia": {
        // El bloque acaba un poco antes del tobillo, para que su canto no baje de la planta al inclinarse.
        const t = largo(h.tam);
        const corto = Math.min(t[1] * 0.3, t[2] * 0.6);
        hs.push({ ...h, en, reposo: [2 * RODILLA, 0, 0], tam: [t[0], t[1] - corto, t[2]], centro: [0, -(L("tibia") - corto) / 2, 0], rango: espejo(RANGO.rodilla, s) });
        return;
      }
      case "tarso": {
        // El pie: el tarso de la pata hacia delante, plano en el suelo, ancho y con sus uñas en la punta.
        const ta = L("tarso");
        hs.push({ ...h, rol: "pie", en, reposo: [-Math.PI / 2 - RODILLA - aj.d, 0, -s * ABRE_PIE], centro: [0, -ta / 2, 0], tam: [g * 2.2 * k * 0.6, ta, g * k * 0.55], rango: espejo(RANGO.tobillo, s) });
        return;
      }
      default:
        if (h.id.endsWith("-unas")) {
          hs.push({ ...h, en: [0, -L("tarso"), 0], tam: [h.tam[0] * k, h.tam[1] * k * 0.6, h.tam[2] * k] });
          return;
        }
        hs.push({ ...h, en: [h.en[0] * k, h.en[1] * f, h.en[2] * k], tam: [h.tam[0] * k, h.tam[1] * k, h.tam[2] * k] });
    }
  };

  // ── El ajuste: largo de las piernas, abdomen que no toca el suelo, equilibrio y altura. ──
  const medir = (aj: Ajuste): { bs: BloqueMundo[]; mk: Map<string, Marco>; hs: Hueso[] } => {
    const hs = arma(aj);
    const mk = marcos(hs);
    return { hs, mk, bs: bloquesMundo(hs, mk) };
  };
  let aj: Ajuste = { f: 1, d: 0, base: 0, curva: 0, alas: 0, y: 0 };
  /** Lo más que se alargan las piernas: ×1,5 de las humanas (o las de la especie, si son más largas). */
  let fMax = 1;
  {
    const { bs, mk } = medir(aj);
    const cadera = mk.get(hueso.cadera(1))!.p[1];
    const arriba = Math.max(...bs.filter((b) => b.id === "cabeza").flatMap((b) => b.esquinas.map((e) => e[1]))) - cadera;
    const natural = largoPata(PIERNA);
    // Las piernas, como las humanas (la cadera a 0,53 de la estatura) o las de la especie si son más largas; y si el
    // abdomen cuelga más, un poco más largas (hasta ×1,5 de las humanas); lo que falte lo curva el abdomen.
    const humana = (arriba * CADERA_HUMANA) / (1 - CADERA_HUMANA);
    const caida = cadera - Math.min(...bs.filter((b) => b.id.startsWith("abdomen-")).flatMap((b) => b.esquinas.map((e) => e[1])));
    const objetivo = Math.max(humana, Math.min(caida + HOLGURA, humana * 1.5));
    aj = { ...aj, f: Math.max(1, objetivo / natural) };
    fMax = Math.max(aj.f, (humana * 1.5) / natural);
  }
  const asienta = (a: Ajuste): Ajuste => ({ ...a, y: a.y - suelo(medir(a).bs) });
  aj = asienta(aj);
  // Solo los pies tocan el suelo: el abdomen largo se echa atrás desde su base, recto como una cola (y si no basta, las
  // piernas crecen hasta ×1,5 de las humanas y, por último, se arquea un poco), y las alas largas se echan atrás, hasta
  // que lo más bajo de cada uno quede a la holgura del suelo.
  const bajo = (bs: readonly BloqueMundo[], re: RegExp): number => Math.min(Infinity, ...bs.filter((b) => re.test(b.id)).flatMap((b) => b.esquinas.map((e) => e[1])));
  // Y el equilibrio: la cadera adelante o atrás hasta que el centro de masa caiga en medio de los pies.
  const largo = largoPata(PIERNA) * aj.f;
  for (let i = 0; i < 200; i++) {
    const { bs } = medir(aj);
    const cola = bajo(bs, /^(abdomen-|cerco|aguijon)/) < HOLGURA;
    const alas = bajo(bs, /^(ala-|halterio)/) < HOLGURA;
    // Los élitros no se apartan del abdomen: si llegan al suelo, las piernas crecen un poco.
    const elitros = bajo(bs, /^elitro/) < HOLGURA;
    // Como en las personas, la plomada del centro de masa cae algo por delante del tobillo (a un tercio del pie).
    const pies = bs.filter((b) => b.id === hueso.pie(1) || b.id === hueso.pie(-1));
    const zPie = pies.reduce((a, b) => a + b.centro[2], 0) / pies.length - H(`pata-${PIERNA}-der-tarso`).tam[1] * aj.f * 0.17;
    const e = zPie - centroDeMasa(bs)[2];
    if (!cola && !alas && !elitros && Math.abs(e) < 0.002) break;
    // Primero algo atrás (hasta la mitad), luego las piernas largas, luego más atrás: que cuelgue lo más posible.
    const crece = elitros || (cola && aj.base >= BASE_MAX / 2 && aj.f < fMax);
    const atras = cola && !crece && aj.base < BASE_MAX;
    const arquea = cola && !atras && !crece && aj.curva < CURVA_MAX;
    aj = asienta({ ...aj, f: aj.f + (crece ? 0.01 : 0), base: aj.base + (atras ? 0.02 : 0), curva: aj.curva + (arquea ? 0.01 : 0), alas: aj.alas + (alas ? 0.03 : 0), d: aj.d + Math.asin(Math.max(-0.3, Math.min(0.3, e / largo))) * 0.7 });
  }
  const esqueleto = arma(aj);

  const medidas: Medida[] = [
    { que: "Insecto-humano: dos piernas (el 3.er par) y cuatro brazos con mano (los pares 1 y 2), no centauro", fuente: supuesto("ficción del diseñador, Berón 2026-12-07") },
    { que: `Piernas ×${aj.f.toFixed(2)} de largo y ×${GROSOR_PIERNA} de grueso: la cadera a ${CADERA_HUMANA} de la estatura`, fuente: real("Winter, D. A. (2009) «Biomechanics and Motor Control of Human Movement», 4.ª ed., fig. 4.1 (proporciones de Drillis y Contini 1966)") },
    { que: "Manos: el tarso como palma, tres dedos y un pulgar de dos falanges, con su uña", fuente: supuesto("nuestro; el pretarso con sus uñas (Snodgrass 1935) en la punta de cada dedo") },
    { que: "Equilibrio: el centro de masa (bloques de igual densidad) sobre los pies", fuente: supuesto("nuestro: cinemática directa de los bloques") },
    ...m.medidas,
  ];

  return {
    ...m,
    id: `${m.id}-humano`,
    nombre: `${m.nombre} (insecto-humano)`,
    plan: "insecto-humano",
    esqueleto,
    medidas,
    movimiento: {
      ...m.movimiento,
      gestos: ["andar", "comer", "alerta", "calma"],
      pasoHz: dato(0.9, supuesto("cadencia humana natural, ~105 pasos por minuto (0,9 zancadas/s)")),
      marcha: dato("bípeda erguida: piernas alternas y los cuatro brazos a contratiempo", supuesto("nuestro, como la marcha humana")),
      come: dato(`coge la comida con las manos; ${m.movimiento.come.valor}`, m.movimiento.come.fuente),
    },
  };
}

/** La estatura (L): de la planta a lo más alto (sin antenas). */
export function estatura(m: Morfologia): number {
  const bs = bloquesMundo(m.esqueleto, marcos(m.esqueleto)).filter((b) => !b.id.startsWith("antena"));
  return Math.max(...bs.flatMap((b) => b.esquinas.map((e) => e[1]))) - suelo(bs);
}
