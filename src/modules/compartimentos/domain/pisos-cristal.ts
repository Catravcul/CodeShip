import type { Floor, Rect, Solid } from "@modules/aerial-sanctuary/domain/walk";

/**
 * LOS PISOS DE LOS EDIFICIOS-ÁRBOL, CERRADOS EN CRISTAL (Berón 2026-12-18: «¿podrías crearlos ya como compartimentos?
 * Ahora mismo los pisos son descubiertos, para que sean compartimentos imagino que se podrían cubrir con cristal dejando
 * una puerta para que las alfombras voladoras puedan salir de un piso a otro»).
 *
 * Cada piso del árbol (su losa y, si lo tiene, su anillo 8 m más arriba) queda dentro de una caja de cristal: cuatro
 * paredes desde la losa hasta el techo y un techo de cristal que también se pisa desde fuera. Por el lado del tronco no
 * hay cristal donde está el tronco (su acrílico ya es pared; la puerta al agua del tronco sigue igual). En la pared por la
 * que salen las alfombras de cada estación del piso (`out`), una puerta: lo bastante ancha para el rellano y su alfombra
 * (con su margen) y lo bastante alta para que la alfombra salga a su carril sin rozar nada.
 *
 * Solo números (la escena dibuja el cristal y mueve las hojas de las puertas). Nuestro: que sean de cristal y sus medidas.
 */
export interface PuertaCristal {
  /** La estación de alfombras que sale por ella. */
  readonly estacion: string;
  /** La pared: la de x constante («x») o la de z constante («z»), en `en`. */
  readonly pared: "x" | "z";
  readonly en: number;
  /** Su hueco a lo largo de la pared y en altura, m. */
  readonly desde: number;
  readonly hasta: number;
  readonly y0: number;
  readonly y1: number;
  /** Hacia fuera (la salida de las alfombras). */
  readonly fuera: { readonly x: number; readonly z: number };
}

export interface CuartoCristal {
  /** El área del piso (`<árbol>:piso-N`). */
  readonly id: string;
  readonly torre: string;
  readonly caja: Rect;
  /** La losa (lo que se pisa dentro) y el techo de cristal, m. */
  readonly y0: number;
  readonly y1: number;
  /** Las paredes con sus huecos (las puertas y el tronco) y la placa del techo, como sólidos. */
  readonly paredes: readonly Solid[];
  readonly techo: Solid;
  /** El techo pisado desde fuera (se aterriza en él). */
  readonly tejado: Floor;
  readonly puertas: readonly PuertaCristal[];
  /** Los tramos de pared por el lado del tronco que no llevan cristal (donde está el tronco). */
  readonly ladoTronco: { readonly pared: "x" | "z"; readonly en: number; readonly desde: number; readonly hasta: number };
}

/** The glass and its frame, m (nuestro: vidrio laminado de fachada en un marco de madera). */
export const CRISTAL = {
  grosor: 0.2,
  /** Over the ring (or the floor, without one), to the glass roof. */
  sobreAnillo: 4.5,
  sinAnillo: 6,
  /** Each door: so much wider than the station's landing on each side, and this high (less if a slab is lower). */
  margenPuerta: 1.2,
  altoPuerta: 4.5,
  /** The trunk with its acrylic: this much past its half on each side carries no glass. */
  troncoMargen: 1.5,
} as const;

export interface ArbolCristal {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly trunkHalf: number;
}

export interface EstacionCristal {
  readonly id: string;
  readonly area: string;
  readonly kind: "piso" | "copa" | "pie";
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly out: { readonly x: number; readonly z: number };
  readonly landing?: Rect;
}

const PISO = /^(.+):piso-(\d+)$/;

/** Every floor of the trees enclosed in glass, from the trees' walk floors and their carpet stations. */
export function pisosDeCristal(floors: readonly Floor[], arboles: readonly ArbolCristal[], estaciones: readonly EstacionCristal[]): CuartoCristal[] {
  const out: CuartoCristal[] = [];
  for (const f of floors) {
    const m = PISO.exec(f.id);
    if (!m || f.area !== f.id) continue;
    const t = arboles.find((a) => a.id === m[1]);
    if (!t) continue;
    // Its ring: the floor's own ring parts (not its thresholds nor its landings).
    const anillo = floors.filter((q) => q.id.startsWith(`${f.id}:anillo`) && !q.id.includes("umbral") && !q.id.includes("rellano"));
    const partes = [f, ...anillo];
    const caja = { x0: Math.min(...partes.map((q) => q.x0)), x1: Math.max(...partes.map((q) => q.x1)), z0: Math.min(...partes.map((q) => q.z0)), z1: Math.max(...partes.map((q) => q.z1)) };
    const yAnillo = anillo.length ? Math.max(...anillo.map((q) => q.y)) : undefined;
    const y0 = f.y;
    const y1 = yAnillo !== undefined ? yAnillo + CRISTAL.sobreAnillo : y0 + CRISTAL.sinAnillo;
    const bajo = y0 - 0.6;
    // The trunk's side: the box's edge nearest the trunk's middle.
    const lados = [
      { pared: "x" as const, en: caja.x0, d: Math.abs(caja.x0 - t.x) },
      { pared: "x" as const, en: caja.x1, d: Math.abs(caja.x1 - t.x) },
      { pared: "z" as const, en: caja.z0, d: Math.abs(caja.z0 - t.z) },
      { pared: "z" as const, en: caja.z1, d: Math.abs(caja.z1 - t.z) },
    ];
    const cerca = lados.reduce((a, b) => (b.d < a.d ? b : a));
    const medio = cerca.pared === "x" ? t.z : t.x;
    const tronco = { pared: cerca.pared, en: cerca.en, desde: medio - t.trunkHalf - CRISTAL.troncoMargen, hasta: medio + t.trunkHalf + CRISTAL.troncoMargen };
    // A door where each of its stations' carpets go out: on the wall it faces.
    const puertas: PuertaCristal[] = [];
    for (const s of estaciones) {
      if (s.kind !== "piso" || (s.area !== f.id && !s.area.startsWith(`${f.id}:`))) continue;
      const pared: "x" | "z" = s.out.x !== 0 ? "x" : "z";
      const en = pared === "x" ? (s.out.x > 0 ? caja.x1 : caja.x0) : s.out.z > 0 ? caja.z1 : caja.z0;
      const l = s.landing ?? { x0: s.x - 2, x1: s.x + 2, z0: s.z - 2, z1: s.z + 2 };
      const desde = (pared === "x" ? l.z0 : l.x0) - CRISTAL.margenPuerta;
      const hasta = (pared === "x" ? l.z1 : l.x1) + CRISTAL.margenPuerta;
      // As high as the door can be: under any slab over it inside the box (the ring over the floor's landing).
      const encima = partes.filter((q) => q.y > s.y + 1 && (pared === "x" ? q.z0 < hasta && q.z1 > desde && q.x1 >= en - 12 && q.x0 <= en + 12 : q.x0 < hasta && q.x1 > desde && q.z1 >= en - 12 && q.z0 <= en + 12));
      const techoHueco = encima.length ? Math.min(...encima.map((q) => q.y)) - 0.6 - 0.1 : Infinity;
      puertas.push({ estacion: s.id, pared, en, desde, hasta, y0: s.y - 0.6, y1: Math.min(s.y + CRISTAL.altoPuerta, techoHueco, y1 - 0.2), fuera: { x: s.out.x, z: s.out.z } });
    }
    const paredes: Solid[] = [];
    const g = CRISTAL.grosor;
    for (const l of lados) {
      const huecos = puertas.filter((p) => p.pared === l.pared && p.en === l.en).map((p) => ({ desde: p.desde, hasta: p.hasta, y0: p.y0, y1: p.y1 }));
      if (l.pared === tronco.pared && l.en === tronco.en) huecos.push({ desde: tronco.desde, hasta: tronco.hasta, y0: bajo, y1: y1 });
      const [a, b] = l.pared === "x" ? [caja.z0, caja.z1] : [caja.x0, caja.x1];
      // Inside the box's edge.
      const e0 = l.en === (l.pared === "x" ? caja.x0 : caja.z0) ? l.en : l.en - g;
      for (const t of tramos(a, b, bajo, y1, huecos))
        paredes.push(l.pared === "x" ? { x0: e0, x1: e0 + g, z0: t.desde, z1: t.hasta, y0: t.y0, y1: t.y1 } : { x0: t.desde, x1: t.hasta, z0: e0, z1: e0 + g, y0: t.y0, y1: t.y1 });
    }
    const techo: Solid = { ...caja, y0: y1 - 0.15, y1 };
    out.push({ id: f.id, torre: t.id, caja, y0, y1, paredes, techo, tejado: { id: `${f.id}:tejado-cristal`, ...caja, y: y1, area: `${f.id}:tejado` }, puertas, ladoTronco: tronco });
  }
  return out;
}

/**
 * A wall from `a` to `b` and `y0` to `y1` less its holes, as the pieces that stand: cut at every hole's ends along the
 * wall, and in each strip, what of the height no hole takes.
 */
export function tramos(a: number, b: number, y0: number, y1: number, huecos: readonly { readonly desde: number; readonly hasta: number; readonly y0: number; readonly y1: number }[]): { desde: number; hasta: number; y0: number; y1: number }[] {
  const cortes = [...new Set([a, b, ...huecos.flatMap((h) => [h.desde, h.hasta]).filter((c) => c > a && c < b)])].sort((p, q) => p - q);
  const out: { desde: number; hasta: number; y0: number; y1: number }[] = [];
  for (let i = 0; i + 1 < cortes.length; i++) {
    const desde = cortes[i]!;
    const hasta = cortes[i + 1]!;
    if (hasta - desde < 1e-6) continue;
    const mitad = (desde + hasta) / 2;
    const tapan = huecos
      .filter((h) => h.desde < mitad && h.hasta > mitad)
      .map((h) => [Math.max(y0, h.y0), Math.min(y1, h.y1)] as const)
      .filter(([p, q]) => q > p)
      .sort((p, q) => p[0] - q[0]);
    let y = y0;
    for (const [p, q] of tapan) {
      if (p > y) out.push({ desde, hasta, y0: y, y1: p });
      y = Math.max(y, q);
    }
    if (y < y1) out.push({ desde, hasta, y0: y, y1 });
  }
  return out;
}
