import { escalaAnaconda, tamanoAnaconda, type TamanoAnaconda } from "@modules/sanctuary-one/domain/anaconda";
import { ML_ADULTO } from "@modules/sanctuary-one/domain/pulpo";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";

/**
 * THE PROTECTOR OF SANCTUARY 2: THE KRAKEN OF THE LEGEND (D133, D134, T103; Berón 2026-12-14: «el kraken no es un pulpo
 * colosal, debe ser la versión ficticia… los protectores deben tener un tamaño similar entre sí»;
 * docs/design/emblemas-y-protectores.md). FICCIÓN: the sea monster of the Norwegian fishermen as Erik Pontoppidan wrote
 * it down («Det første Forsøg paa Norges naturlige Historie», 1752–53; English, «The Natural History of Norway», London
 * 1755, part II, ch. VIII): a back like a floating island, «about an English mile and a half in circumference», whose
 * arms rise out of the sea «as high and as large as the masts of middle-siz'd vessels» and could pull «the largest
 * man-of-war» down; where it lies the fishermen sound 20–30 fathoms instead of 80–100, the fish crowd over it, and when it
 * sinks it raises a swell and a whirlpool. It feeds some months and voids some months; that thick water draws the fish,
 * which it then swallows. Before it, the hafgufa of the King's Mirror (Konungs skuggsjá, c. 1250), «the largest monster
 * in the sea», taken for islands. Not a real animal: no colossal squid's body any more (D129–D130 are replaced).
 *
 * Its size (D134), with ONE rule as clear as the anaconda's: the same measure of reference as the anaconda of the 1 as she
 * is in the game (sanctuary-one/domain/anaconda.ts: 4,6 m at ×776, 3 569 m long and 161 m thick): its whole length, back
 * and an arm, is hers; an arm at its root, and the back's height, are as thick as she is; and its back's shape is
 * Pontoppidan's: an oval of a mile and a half round (2 414 m), 0,4 as wide as long (ours) → 1 049 m × 420 m, with arms of
 * 2 520 m. So it is Pontoppidan's kraken at its own size (×1), as long as the anaconda.
 *
 * Where it lives (ours): in the upper half of the ship of the 2 (a water sphere of 1 025 m), its back against the roof
 * under the top hatch (the only way out of the cradle, to the trench) and its ten arms down to the wall and round it in a
 * ten-start helix, all of them above the equator's belt (the floors' bubbles, the Sun and the planets, the gates and
 * their tunnels). Its guard: while a horseshoe crab grows in the black hole it lies still and watches; while the crab
 * swims out it stays still and lets it by (`salidaCangrejo`: between two arms, over its back, to the hatch); with the
 * cradle empty, by day it turns slowly round the hatch (all of it, as a whole: nothing it reaches changes) and by night
 * it lies in wait, still. Pure.
 */
export const FUENTES_KRAKEN = {
  pontoppidan: "Pontoppidan, E. 1755, The Natural History of Norway, Londres: A. Linde, parte II, cap. VIII («Of certain Sea-Monsters», el kraken), https://archive.org/details/naturalhistoryNc1Pont",
  britannica: "Encyclopaedia Britannica, 2.ª ed. 1778, «Kraken» (resume a Pontoppidan: el lomo de milla y media, los brazos como mástiles, las 20–30 brazas, el remolino, los peces), https://jimclifford.ca/early_encyclopedia_britannica/articles/1778/eb_2nd_1778_008554.html",
  wiki: "Wikipedia, Kraken, https://en.wikipedia.org/wiki/Kraken (Pontoppidan 1753; la hafgufa del Konungs skuggsjá, c. 1250; Linneo, Microcosmus, 1735; Tennyson, «The Kraken», 1830)",
} as const;

/** The legend (ficción, cited): what Pontoppidan wrote of it. */
export const LEYENDA_KRAKEN = {
  /** «about an English mile and a half in circumference» (he takes the smallest of the figures he was told). */
  contornoMillas: 1.5,
  millaM: 1609.344,
  brazos: "sus brazos salen del agua como cuernos que engordan al subir, tan altos y gruesos como los mástiles de un barco mediano; si cogieran al mayor navío de guerra lo hundirían",
  bajio: "donde está, los pescadores sondan 20–30 brazas en lugar de 80–100: el fondo ha subido; los peces se juntan encima",
  remolino: "al hundirse despacio levanta un oleaje y un remolino que tragan lo que hay alrededor",
  come: "unos meses come sin parar y otros vacía; esa agua espesa atrae a los peces, y entonces abre los brazos y se los traga",
  source: `${FUENTES_KRAKEN.pontoppidan}; ${FUENTES_KRAKEN.britannica}`,
  label: "ficcion",
} as const;
/** Its back's circumference, m (1,5 miles). */
export const CONTORNO_LOMO = LEYENDA_KRAKEN.contornoMillas * LEYENDA_KRAKEN.millaM;

/** The anaconda of the 1 as she is in the game (s1-anaconda.ts: her head as wide as the grown octopus'): the reference. */
export const ANACONDA_JUEGO: TamanoAnaconda = tamanoAnaconda(escalaAnaconda(proporciones(DIAS.adulto).cabeza * ML_ADULTO));

/** How many arms (ours: Pontoppidan says «several»; ten, unlike the octopus maestro's eight). */
export const BRAZOS_KRAKEN = 10;
/** Its back, as wide as 0,4 of its length (ours: an oval island, longer than wide). */
export const ANCHO_LOMO = 0.4;
/** Pieces of each arm and how much it thins to the tip (ours). */
export const PIEZAS_BRAZO = 24;
export const AFILA_BRAZO = 0.85;

/** An ellipse's circumference, semi-axes a and b (Ramanujan's first approximation). */
export const contornoElipse = (a: number, b: number): number => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));

export interface TallaKraken {
  readonly lomo: { readonly largo: number; readonly ancho: number; readonly alto: number };
  readonly brazo: { readonly largo: number; readonly grosor: number };
  readonly total: number;
  readonly contorno: number;
}

/** THE RULE (D134): its back, Pontoppidan's oval; back and arm, the reference's length; arm and back, its thickness. */
export function tallaKraken(ref: { readonly largo: number; readonly grosor: number } = ANACONDA_JUEGO): TallaKraken {
  const a = CONTORNO_LOMO / contornoElipse(1, ANCHO_LOMO);
  const largo = 2 * a;
  const lomo = { largo, ancho: ANCHO_LOMO * largo, alto: ref.grosor };
  return { lomo, brazo: { largo: ref.largo - largo, grosor: ref.grosor }, total: ref.largo, contorno: contornoElipse(a, ANCHO_LOMO * a) };
}
export const TALLA_KRAKEN = tallaKraken();

/** Its scale: metres per L (its body's unit, the back's length), as the anaconda's; the legend's own size (×1). */
export const escalaKraken = (t: TallaKraken = TALLA_KRAKEN): number => t.lomo.largo;

/** Its shape in L (the morphology library builds it from this: fauna/data/morfologia/santuario2-protector.ts). */
export const FORMA_KRAKEN = {
  ancho: ANCHO_LOMO,
  alto: TALLA_KRAKEN.lomo.alto / TALLA_KRAKEN.lomo.largo,
  brazo: TALLA_KRAKEN.brazo.largo / TALLA_KRAKEN.lomo.largo,
  grosor: TALLA_KRAKEN.brazo.grosor / TALLA_KRAKEN.lomo.largo,
  /** The ring of arm roots under its belly, its radius (ours: 150 m). */
  raiz: 150 / TALLA_KRAKEN.lomo.largo,
} as const;

/**
 * Where arm k is rooted: its angle from the head (local +z) towards its left (local −x), rad: five round the head and
 * five round the tail, 30° apart, so a wider gap (60°) is left at each side (the crab's way out goes through one).
 */
export const anguloBrazo = (k: number): number => ((k < 5 ? -60 + 30 * k : 120 + 30 * (k - 5)) * Math.PI) / 180;
/** Arm k's root in the body's frame, in L (x its right, y up, z ahead): on the ring under its belly. */
export function baseBrazo(k: number): readonly [number, number, number] {
  const g = anguloBrazo(k);
  return [-Math.sin(g) * FORMA_KRAKEN.raiz, -0.4 * FORMA_KRAKEN.alto, Math.cos(g) * FORMA_KRAKEN.raiz];
}
/** Piece i's thickness, in L (thinning to the tip). */
export const grosorPieza = (i: number): number => FORMA_KRAKEN.grosor * (1 - (AFILA_BRAZO * i) / (PIEZAS_BRAZO - 1));

export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export interface Esfera extends P3 {
  readonly r: number;
}

/**
 * ITS PLACE IN THE SHIP (ours, in m from the sphere's middle): its back's middle `bajoTecho` m under the top of a sphere
 * of radius r, on the axis under the top hatch; its arms reach the wall `caidaPared` m under the back and wind down it
 * `caidaBrazo` m more, `pared` m from the wall. In the ship of 1 025 m (T103): the back at 740 m, the wall at 500, down
 * to 130; since D146 (T110) the ship is ×3 and the kraken, the same size, keeps the same place under its top.
 */
export const NAVE_KRAKEN = { bajoTecho: 285, caidaPared: 240, caidaBrazo: 370, pared: 20 } as const;
/** Its heights in a sphere of radius `r`: the back, where the arms reach the wall, how low they go, m over its middle. */
export const alturasKraken = (r: number): { readonly lomoY: number; readonly paredY: number; readonly fondoY: number } => {
  const lomoY = r - NAVE_KRAKEN.bajoTecho;
  const paredY = lomoY - NAVE_KRAKEN.caidaPared;
  return { lomoY, paredY, fondoY: paredY - NAVE_KRAKEN.caidaBrazo };
};

export interface KrakenEnNave {
  /** Its back's middle and its heading (azimuth of its head, from +x towards +z, as data/esfera.ts). */
  readonly lomo: P3;
  readonly yaw: number;
  /** Each arm's joints, root first and tip last (PIEZAS_BRAZO + 1 points, one piece apart). */
  readonly brazos: readonly (readonly P3[])[];
  /** Each piece's thickness, m. */
  readonly grosor: readonly number[];
  /** Its back's half sizes, m (x across, y up, z along). */
  readonly semi: P3;
}

const rotY = (x: number, z: number, yaw: number): { x: number; z: number } => {
  // The body's frame to the world's: its head (+z) at azimuth yaw; its right (+x) at yaw − 90°.
  const h = { x: Math.cos(yaw), z: Math.sin(yaw) };
  const r = { x: Math.sin(yaw), z: -Math.cos(yaw) };
  return { x: x * r.x + z * h.x, z: x * r.z + z * h.z };
};

/** Where it lies in the sphere E with its head at azimuth `yaw`: its back and every joint of its arms. */
export function krakenEnNave(E: Esfera, yaw: number, T: TallaKraken = TALLA_KRAKEN): KrakenEnNave {
  const S = escalaKraken(T);
  const A = alturasKraken(E.r);
  const lomo = { x: E.x, y: E.y + A.lomoY, z: E.z };
  const l = (FORMA_KRAKEN.brazo * S) / PIEZAS_BRAZO;
  const grosor = Array.from({ length: PIEZAS_BRAZO }, (_, i) => grosorPieza(i) * S);
  const rEn = (s: number): number => (FORMA_KRAKEN.grosor * S * (1 - (AFILA_BRAZO * Math.min(1, s / (FORMA_KRAKEN.brazo * S))))) / 2;
  const enPared = (a: number, y: number, r: number): P3 => {
    const rho = Math.sqrt(Math.max(0, (E.r - NAVE_KRAKEN.pared - r) ** 2 - y * y));
    return { x: E.x + rho * Math.cos(a), y: E.y + y, z: E.z + rho * Math.sin(a) };
  };
  const brazos = Array.from({ length: BRAZOS_KRAKEN }, (_, k) => {
    const [bx, by, bz] = baseBrazo(k);
    const q = rotY(bx * S, bz * S, yaw);
    const B = { x: lomo.x + q.x, y: lomo.y + by * S, z: lomo.z + q.z };
    const a0 = yaw + anguloBrazo(k);
    const W0 = enPared(a0, A.paredY, rEn(0.3 * FORMA_KRAKEN.brazo * S));
    const radio = Math.hypot(W0.x - B.x, W0.y - B.y, W0.z - B.z);
    // The helix: what is left of the arm, down the wall from paredY to fondoY (and on, level, if it is longer).
    const H = FORMA_KRAKEN.brazo * S - radio;
    const caida = A.paredY - A.fondoY;
    const rho = Math.sqrt((E.r - NAVE_KRAKEN.pared - 50) ** 2 - ((A.paredY + A.fondoY) / 2) ** 2);
    const giro = Math.sqrt(Math.max(0, H * H - caida * caida)) / rho;
    const linea: P3[] = [B];
    const N = 24;
    for (let j = 1; j <= N; j++) {
      const f = j / N;
      linea.push({ x: B.x + (W0.x - B.x) * f, y: B.y + (W0.y - B.y) * f, z: B.z + (W0.z - B.z) * f });
    }
    const M = 240;
    for (let j = 1; j <= M; j++) {
      const u = (1.4 * j) / M;
      const y = A.paredY - Math.min(1, u) * caida;
      linea.push(enPared(a0 + u * giro, y, rEn(radio + u * H)));
    }
    return caminar(linea, l, PIEZAS_BRAZO);
  });
  return { lomo, yaw, brazos, grosor, semi: { x: T.lomo.ancho / 2, y: T.lomo.alto / 2, z: T.lomo.largo / 2 } };
}

/** `n` pieces of length `l` from the polyline's first point, each ending on the polyline (a chain laid along it). */
export function caminar(linea: readonly P3[], l: number, n: number): P3[] {
  const out: P3[] = [linea[0]!];
  let J = linea[0]!;
  let i = 1;
  while (out.length <= n) {
    // The first vertex at l or more from J; the point between it and the one before at exactly l.
    while (i < linea.length && Math.hypot(linea[i]!.x - J.x, linea[i]!.y - J.y, linea[i]!.z - J.z) < l) i++;
    if (i >= linea.length) {
      const a = linea[linea.length - 2]!;
      const b = linea[linea.length - 1]!;
      const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1;
      J = { x: J.x + ((b.x - a.x) / d) * l, y: J.y + ((b.y - a.y) / d) * l, z: J.z + ((b.z - a.z) / d) * l };
      out.push(J);
      continue;
    }
    const a = linea[i - 1]!;
    const b = linea[i]!;
    // |a + t(b − a) − J| = l, t in [0, 1].
    const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
    const w = { x: a.x - J.x, y: a.y - J.y, z: a.z - J.z };
    const A = d.x * d.x + d.y * d.y + d.z * d.z;
    const Bq = 2 * (d.x * w.x + d.y * w.y + d.z * w.z);
    const C = w.x * w.x + w.y * w.y + w.z * w.z - l * l;
    const t = A > 0 ? Math.max(0, Math.min(1, (-Bq + Math.sqrt(Math.max(0, Bq * Bq - 4 * A * C))) / (2 * A))) : 1;
    J = { x: a.x + d.x * t, y: a.y + d.y * t, z: a.z + d.z * t };
    out.push(J);
  }
  return out;
}

const segDist = (p: P3, a: P3, b: P3): number => {
  const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
  const L2 = d.x * d.x + d.y * d.y + d.z * d.z;
  const t = L2 > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * d.x + (p.y - a.y) * d.y + (p.z - a.z) * d.z) / L2)) : 0;
  return Math.hypot(p.x - a.x - d.x * t, p.y - a.y - d.y * t, p.z - a.z - d.z * t);
};

/**
 * How far a point is from its body (m; under 0, inside it): from each arm's piece minus its half thickness, and from its
 * back (an ellipsoid: measured along the ray from its middle, a slight overestimate off its axes).
 */
export function distanciaAlKraken(p: P3, K: KrakenEnNave): number {
  let best = Infinity;
  for (const b of K.brazos) for (let i = 0; i + 1 < b.length; i++) best = Math.min(best, segDist(p, b[i]!, b[i + 1]!) - K.grosor[i]! / 2);
  const dx = p.x - K.lomo.x;
  const dz = p.z - K.lomo.z;
  // Into the body's frame (inverse of rotY).
  const lx = dx * Math.sin(K.yaw) - dz * Math.cos(K.yaw);
  const lz = dx * Math.cos(K.yaw) + dz * Math.sin(K.yaw);
  const ly = p.y - K.lomo.y;
  const k = Math.hypot(lx / K.semi.x, ly / K.semi.y, lz / K.semi.z);
  const r = Math.hypot(lx, ly, lz);
  best = Math.min(best, k > 0 ? r * (1 - 1 / k) : -Math.min(K.semi.x, K.semi.y, K.semi.z));
  return best;
}

/**
 * THE CRAB'S WAY OUT past it (ours): up the axis from the cradle `desde`, out between the two arms on its right (the gap
 * by its back's narrow side), up by the wall, over its back and in to the hatch `hasta`. Checked in kraken.test.ts.
 */
export function salidaCangrejo(E: Esfera, yaw: number, desde: P3, hasta: P3): P3[] {
  const a = yaw - Math.PI / 2;
  // Its turns under the top, as in the ship of 1 025 m (T103), kept under the top of a bigger one (D146: ×3).
  const dy = E.r - 1025;
  const at = (rho: number, y: number): P3 => ({ x: E.x + rho * Math.cos(a), y: E.y + y + dy, z: E.z + rho * Math.sin(a) });
  return [desde, { x: E.x, y: E.y + 400 + dy, z: E.z }, at(660, 620), at(520, 800), at(300, 900), hasta];
}

export type TareaKraken = "guarda" | "deja-pasar" | "ronda" | "acecha";
export interface TramoKraken {
  readonly que: TareaKraken;
  readonly label: string;
}
/** Its hours (ours): by day it turns round the hatch, by night it lies in wait (the legend's: still as a shoal). */
export const NOCHE_KRAKEN = { desde: 20, hasta: 6 } as const;

/** What it does at `hour`, with a horseshoe crab growing in the black hole (`cuna`) or swimming out (`sale`). */
export function tramoKraken(hour: number, cuna: boolean, sale = false): TramoKraken {
  if (sale) return { que: "deja-pasar", label: "Deja pasar al cangrejo herradura que sale: quieto, le abre hueco entre dos brazos, por encima de su lomo, hasta la compuerta de arriba" };
  if (cuna) return { que: "guarda", label: "Guarda la cuna del emblema: tendido bajo la compuerta de arriba, la única salida, quieto y mirando al agujero negro donde se gesta un cangrejo herradura" };
  const h = ((hour % 24) + 24) % 24;
  if (h >= NOCHE_KRAKEN.desde || h < NOCHE_KRAKEN.hasta) return { que: "acecha", label: "De noche, al acecho: quieto como un bajío bajo el techo de la nave, con los brazos tendidos por la pared (como lo cuenta Pontoppidan)" };
  return { que: "ronda", label: "Ronda la compuerta de arriba: gira despacio alrededor de ella, con los brazos por la pared de la nave" };
}

/** How fast it turns round the hatch by day (ours: its arms' tips at ~8 m/s, a turn every ~12 minutes). */
export const VEL_KRAKEN = 8;
export const giroKraken = (dt: number, E: Esfera): number => (VEL_KRAKEN * dt) / (E.r - NAVE_KRAKEN.pared);
