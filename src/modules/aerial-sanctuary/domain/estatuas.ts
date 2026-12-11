import { ESTATUAS, ancho, type Grupo } from "../data/estatuas";

/**
 * HOW A SPHERE'S STATUES STAND (D43, D48, T50): on a thin round stone floor in the sphere's equator, on both its faces
 * (the first scenes on the face towards its north pole, the rest on the other, standing «down»: in the hall there is no
 * up nor down, D16, and the spheres are seen from every side as they go round), each scene a stretch of a ring, its
 * figures side by side facing out, so whoever is outside sees every scene go by as the sphere turns on its pole. One ring
 * a face if they fit tall enough; else two (the outer first, in order). Every figure inside the glass with room to spare
 * and none over another. Sizes in m, in the sphere's own frame (y its pole, the floor's middle at y = 0). Nuestro.
 */

export interface Puesto {
  readonly token: string;
  readonly grupo: string;
  readonly anillo: 0 | 1;
  /** Its face of the floor: 0 towards the pole (+y), 1 the other (−y, upside down from the first). */
  readonly cara: 0 | 1;
  /** Its middle's bearing round the pole (radians) and distance from it, m. */
  readonly theta: number;
  readonly rho: number;
  readonly x: number;
  readonly z: number;
  /** Its turn about the pole (radians): its front (+z of its own frame) outwards, a little towards its scene's middle. */
  readonly yaw: number;
  /** A standing person's height here (the figure's own `talla` scales it), m. */
  readonly alto: number;
  /** Its width along the ring, m. */
  readonly ancho: number;
}

export interface Disposicion {
  readonly alto: number;
  readonly puestos: readonly Puesto[];
  /** The stone floor's radius, m. */
  readonly suelo: number;
}

/** Gaps along a ring, in a standing person's heights: between figures and between scenes. */
const GAP = { figura: 0.08, escena: 0.4 } as const;
/** How deep a figure is (across the ring), in heights. */
export const FONDO = 0.5;
/** How much of the sphere's radius the statues may reach (the rest, the glass's room). */
export const HOLGURA = 0.93;
/** Half the floor's thickness, in the sphere's radius: the statues stand this far from the equator. */
export const PISO = 0.02;

const anchoDe = (t: string) => ancho(ESTATUAS[t]!);
const largoDe = (g: Grupo) => g.figuras.reduce((s, t) => s + anchoDe(t), 0) + GAP.figura * Math.max(0, g.figuras.length - 1) + GAP.escena;

/** Whether a figure of height `h`, width `w` (m) at distance `rho` from the pole is inside the glass. */
export const cabe = (R: number, rho: number, w: number, h: number): boolean => Math.hypot(rho + (FONDO * h) / 2, w / 2, h + PISO * R) <= HOLGURA * R;

function enAnillos(grupos: readonly Grupo[], R: number, rhos: readonly number[], H: number, cara: 0 | 1): Puesto[] | null {
  const puestos: Puesto[] = [];
  let k = 0;
  for (let ring = 0; ring < rhos.length; ring++) {
    const rho = rhos[ring]! * R;
    const cap = (2 * Math.PI * rho) / H;
    const mine: Grupo[] = [];
    let used = 0;
    while (k < grupos.length && (used + largoDe(grupos[k]!) <= cap || ring === rhos.length - 1)) {
      used += largoDe(grupos[k]!);
      mine.push(grupos[k]!);
      k++;
    }
    if (used > cap) return null;
    // Spread the leftover evenly between the scenes.
    const extra = mine.length ? (cap - used) / mine.length : 0;
    let s = 0;
    for (const g of mine) {
      const len = largoDe(g) + extra;
      const mid = s + len / 2;
      let f = s + (extra + GAP.escena) / 2;
      for (const t of g.figuras) {
        const w = anchoDe(t);
        const c = f + w / 2;
        const theta = (c * H) / rho;
        const turn = Math.max(-0.35, Math.min(0.35, ((mid - c) * H) / rho));
        puestos.push({ token: t, grupo: g.id, anillo: ring as 0 | 1, cara, theta, rho, x: rho * Math.cos(theta), z: rho * Math.sin(theta), yaw: Math.PI / 2 - theta - turn, alto: H, ancho: w * H });
        f += w + GAP.figura;
      }
      s += len;
    }
  }
  return k === grupos.length ? puestos : null;
}

/** The scenes split in two halves of about the same length, in order: the first for the face towards the pole. */
function mitades(grupos: readonly Grupo[]): [Grupo[], Grupo[]] {
  if (grupos.length < 2) return [[...grupos], []];
  const total = grupos.reduce((s, g) => s + largoDe(g), 0);
  let acc = 0;
  let k = 0;
  while (k < grupos.length - 1 && acc + largoDe(grupos[k]!) / 2 < total / 2) acc += largoDe(grupos[k++]!);
  k = Math.max(1, k);
  return [grupos.slice(0, k), grupos.slice(k)];
}

/** The statues of a sphere of radius R: as tall as they can be with every one inside it and none over another. */
export function disponer(grupos: readonly Grupo[], R: number): Disposicion {
  const layouts: (readonly number[])[] = [[0.6], [0.68, 0.33]];
  const [arriba, abajo] = mitades(grupos);
  let best: Disposicion | null = null;
  for (const rhos of layouts) {
    for (let H = 0.4 * R; H > 0.02 * R; H *= 0.97) {
      const a = enAnillos(arriba, R, rhos, H, 0);
      const b = abajo.length ? enAnillos(abajo, R, rhos, H, 1) : [];
      const ps = a && b ? [...a, ...b] : null;
      if (!ps || !ps.every((p) => cabe(R, p.rho, p.ancho, H * (ESTATUAS[p.token]!.forma === "persona" ? ((ESTATUAS[p.token] as { talla?: number }).talla ?? 1) : 1)))) continue;
      if (!best || H > best.alto) best = { alto: H, puestos: ps, suelo: Math.min(HOLGURA * R, rhos[0]! * R + FONDO * H) };
      break;
    }
  }
  return best ?? { alto: 0, puestos: [], suelo: 0.6 * R };
}
