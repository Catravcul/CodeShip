/**
 * LOS EDIFICIOS-ÁRBOL: dónde está cada uno y por dónde se anda en él, con el plano que escribe su script de Blender al
 * exportar el modelo, leído de la malla: lo que se ve es lo que se pisa (docs/edificios-arbol/README.md). Puro.
 *
 * El plano, en metros de Blender: bx al este, by al norte (la subida, al sur).
 */
export interface PisoPlano {
  readonly id: string;
  readonly bx: number;
  readonly by: number;
  readonly r: number;
  readonly z: number;
  /** The radius of its stair's well (0, none). */
  readonly hueco: number;
  /** A room with its wall inside the deck's rim: the wall's radius (one works inside it, the balcony is beyond). */
  readonly dentro?: number;
  /** A sector left out of it where a ramp comes up: inner and outer radius, and the plan angles from and to. */
  readonly corte?: readonly [number, number, number, number];
  /** The cells with something solid between knee and head, as bits (base64). */
  readonly ocupado: string;
}
export interface PlanoEdificio {
  /** The side of those cells, m. */
  readonly celda: number;
  readonly pisos: readonly PisoPlano[];
  /** Straight bridges that sag by `cae` in their middle. */
  readonly puentes?: readonly { readonly p: readonly [number, number, number]; readonly q: readonly [number, number, number]; readonly ancho: number; readonly cae: number }[];
  /** Winding stairs. */
  readonly caracoles?: readonly { readonly id: string; readonly bx: number; readonly by: number; readonly r0: number; readonly r1: number; readonly z0: number; readonly z1: number; readonly vueltas: number; readonly fin: number }[];
  /** Ramps, curved walkways and stairs: a line of points and its width. */
  readonly sendas?: readonly { readonly id: string; readonly ancho: number; readonly pts: readonly (readonly [number, number, number])[] }[];
  /** The plain under it: what is solid there. */
  readonly suelo: { readonly r: number; readonly celda: number; readonly ocupado: string };
  /** The feet of its trees and posts (middle and radius): no acacia grows there. */
  readonly troncos: readonly (readonly [number, number, number])[];
  /** Hollow trunks one walks into (middle and radius): there one is inside the tree. */
  readonly huecos?: readonly (readonly [number, number, number])[];
}
export interface SitioEdificio {
  /** Where it stands on the plain, and its turn. */
  readonly en: { readonly x: number; readonly z: number; readonly yaw: number };
  /** The plain is level under it and swells again by `funde`. */
  readonly llano: { readonly r: number; readonly funde: number };
  /** The trodden yard where one goes up, the only ground it takes from the grass: its middle (plan) and radius. */
  readonly patio: { readonly bx: number; readonly by: number; readonly r: number };
}

interface Apoyo {
  readonly z: number;
  readonly piso?: PisoPlano;
  /** A stair or a ramp: there is no room under its low end. */
  readonly sube?: true;
}

const rejillas = new Map<string, Uint8Array>();
function solido(ocupado: string, r: number, celda: number, dx: number, dy: number): boolean {
  const n = Math.ceil((2 * r) / celda);
  const i = Math.floor((dx + r) / celda);
  const j = Math.floor((dy + r) / celda);
  if (i < 0 || j < 0 || i >= n || j >= n) return false;
  let b = rejillas.get(ocupado);
  if (!b) rejillas.set(ocupado, (b = Uint8Array.from(atob(ocupado), (c) => c.charCodeAt(0))));
  const k = j * n + i;
  return ((b[k >> 3]! >> (7 - (k & 7))) & 1) === 1;
}

/** Up to how high over her feet a floor still takes her (a step, or rising through it in the air). */
const PASO = 0.44;
const VUELTA = Math.PI * 2;

export class EdificioArbol {
  constructor(
    readonly plano: PlanoEdificio,
    readonly sitio: SitioEdificio,
    /** The furniture of its rooms set out on its decks (salas-sitio.ts): whether it stops her at a point of the plan, her feet at `pies`. */
    readonly muebles?: (bx: number, by: number, pies: number) => boolean,
  ) {}

  /** From the scene to the model's plan, and back (glTF puts Blender's y at −z; then the turn about the vertical). */
  aPlano(x: number, z: number): { bx: number; by: number } {
    const { en } = this.sitio;
    const dx = x - en.x;
    const dz = z - en.z;
    const c = Math.cos(en.yaw);
    const s = Math.sin(en.yaw);
    return { bx: dx * c - dz * s, by: -(dx * s + dz * c) };
  }
  aEscena(bx: number, by: number): { x: number; z: number } {
    const { en } = this.sitio;
    const c = Math.cos(en.yaw);
    const s = Math.sin(en.yaw);
    return { x: en.x + bx * c - by * s, z: en.z - bx * s - by * c };
  }

  private aPatio(x: number, z: number): number {
    const p = this.aEscena(this.sitio.patio.bx, this.sitio.patio.by);
    return Math.hypot(x - p.x, z - p.z) - this.sitio.patio.r;
  }
  enClaro(x: number, z: number): boolean {
    return this.aPatio(x, z) < 0;
  }
  /** Where no wild tree grows: in the yard, or with its crown (radius `copa`) into one of the building's trees or posts. */
  ocupa(x: number, z: number, copa: number): boolean {
    const { bx, by } = this.aPlano(x, z);
    return this.aPatio(x, z) < copa || this.plano.troncos.some(([tx, ty, r]) => Math.hypot(bx - tx, by - ty) < r + copa);
  }
  /** How much of the plain's swell is left at a point: 0 under the building, 1 away from it. */
  ondulacion(x: number, z: number): number {
    const { en, llano } = this.sitio;
    const u = Math.min(1, Math.max(0, (Math.hypot(x - en.x, z - en.z) - llano.r) / (llano.funde - llano.r)));
    return u * u * (3 - 2 * u);
  }

  /**
   * What is over a point of the scene for an animal walking past: the lowest floor (deck, walkway or stair) over it; 0 where
   * something stands on the ground (a trunk and its root bell, a post, furniture) or a floor comes down near it (a stair's or
   * a ramp's low end, a low deck); undefined, open sky (or a way on the ground, which it walks over).
   */
  techo(x: number, z: number): number | undefined {
    const { en, llano } = this.sitio;
    if (Math.hypot(x - en.x, z - en.z) > llano.r + 4) return undefined;
    const { bx, by } = this.aPlano(x, z);
    const { suelo } = this.plano;
    if (this.plano.troncos.some(([tx, ty, r]) => Math.hypot(bx - tx, by - ty) < r) || solido(suelo.ocupado, suelo.r, suelo.celda, bx, by)) return 0;
    let t: number | undefined;
    for (const { z: h } of this.apoyos(bx, by)) if (h > 0.5) t = Math.min(t ?? Infinity, h > 1.5 ? h : 0);
    return t;
  }

  /** Everything one could stand on at a point of the plan, its edges `mas` metres further out. */
  private apoyos(bx: number, by: number, mas = 0): Apoyo[] {
    const out: Apoyo[] = [];
    for (const p of this.plano.pisos) {
      const d = Math.hypot(bx - p.bx, by - p.by);
      if (d >= p.r - 0.05 + mas || (p.hueco && d <= p.hueco - mas)) continue;
      if (p.corte && mas === 0) {
        const [r0, r1, a0, a1] = p.corte;
        const a = (((Math.atan2(by - p.by, bx - p.bx) - a0) % VUELTA) + VUELTA) % VUELTA;
        if (d > r0 && d < r1 && a < a1 - a0) continue;
      }
      out.push({ z: p.z, piso: p });
    }
    for (const { p, q, ancho, cae } of this.plano.puentes ?? []) {
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const L = Math.hypot(dx, dy);
      const t = ((bx - p[0]) * dx + (by - p[1]) * dy) / (L * L);
      if (t < 0 || t > 1 || Math.abs((bx - p[0]) * dy - (by - p[1]) * dx) / L > ancho / 2 - 0.12 + mas) continue;
      out.push({ z: p[2] + (q[2] - p[2]) * t - 4 * cae * t * (1 - t) });
    }
    for (const c of this.plano.caracoles ?? []) {
      const r = Math.hypot(bx - c.bx, by - c.by);
      if (r < c.r0 - mas || r > c.r1 + 0.2 + mas) continue;
      // Turns still to climb at this angle, from the last one down.
      const falta = ((((c.fin - Math.atan2(by - c.by, bx - c.bx)) % VUELTA) + VUELTA) % VUELTA) / VUELTA;
      const margen = mas / (VUELTA * Math.max(r, 0.3));
      for (let t = falta > 1 - margen ? falta - 1 : falta; t <= c.vueltas + margen; t++) {
        const z = c.z1 - ((c.z1 - c.z0) * t) / c.vueltas;
        if (z > 0.05) out.push({ z, sube: true });
      }
    }
    for (const s of this.plano.sendas ?? []) {
      const lim = s.ancho / 2 - 0.1 + mas;
      const n = s.pts.length - 1;
      /** How far along its stretch i the point is (0 to 1 within it). */
      const enTramo = (i: number): number => {
        const p = s.pts[i]!;
        const q = s.pts[i + 1]!;
        const dx = q[0] - p[0];
        const dy = q[1] - p[1];
        return ((bx - p[0]) * dx + (by - p[1]) * dy) / (dx * dx + dy * dy);
      };
      for (let i = 0; i < n; i++) {
        const u = enTramo(i);
        // Past an end of a stretch the next one takes over; only the gap outside a bend, and 30 cm past the way's two ends, are its own.
        if (u < 0 ? i > 0 : u > 1 && i + 1 < n && enTramo(i + 1) >= 0) continue;
        const t = Math.min(1, Math.max(0, u));
        const p = s.pts[i]!;
        const q = s.pts[i + 1]!;
        if ((u < 0 || (u > 1 && i + 1 === n)) && Math.abs(u - t) * Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.3 + mas) continue;
        if (Math.hypot(bx - p[0] - (q[0] - p[0]) * t, by - p[1] - (q[1] - p[1]) * t) < lim) out.push({ z: p[2] + (q[2] - p[2]) * t, sube: true });
      }
    }
    return out;
  }

  /**
   * Whether she is in the tree: on its decks, bridges or stairs, or in a hollow trunk (Berón 2026-12-21: «si entro al
   * árbol la cosa cambia… el interior del árbol es otra escena y se carga cuando se entra»). Then its rooms are real.
   */
  dentro(x: number, z: number, y: number): boolean {
    const { en, llano } = this.sitio;
    if (Math.hypot(x - en.x, z - en.z) > llano.r + 4) return false;
    const { bx, by } = this.aPlano(x, z);
    if ((this.plano.huecos ?? []).some(([hx, hy, r]) => Math.hypot(bx - hx, by - hy) < r)) return true;
    return this.apoyos(bx, by).some((a) => a.z > 1.5 && a.z <= y + PASO && y - a.z < 4);
  }

  /**
   * The floor under her at a point of the scene when her feet are at `y`: its height; «pared», something stops her there;
   * undefined, nothing of the building (the plain's own ground). Of the floors one over another, the highest she can step on.
   */
  piso(x: number, z: number, y: number): number | "pared" | undefined {
    const { en, llano } = this.sitio;
    if (Math.hypot(x - en.x, z - en.z) > llano.r + 4) return undefined;
    const { bx, by } = this.aPlano(x, z);
    let mejor: Apoyo | undefined;
    for (const a of this.apoyos(bx, by)) if (a.z <= y + PASO && (!mejor || a.z > mejor.z)) mejor = a;
    // At the height of a deck, a bridge or a stair she does not step off it: its railing (flying over it, she does). Nor
    // does she fit under a stair's low end; its very foot she steps onto from any side.
    if ((!mejor || y - mejor.z > 0.9) && this.apoyos(bx, by, 0.7).some((a) => a.z > 0.45 && y - a.z > (a.sube ? -1.9 : -PASO) && y - a.z < 0.9)) return "pared";
    const p = mejor?.piso;
    if (p && y < p.z + 1.5 && solido(p.ocupado, p.r, this.plano.celda, bx - p.bx, by - p.by)) return "pared";
    if (mejor) return p && this.muebles?.(bx, by, y) ? "pared" : mejor.z;
    const { suelo } = this.plano;
    return y < 1.5 && solido(suelo.ocupado, suelo.r, suelo.celda, bx, by) ? "pared" : undefined;
  }
}

/** A place of the Mapa in a building. */
export interface SitioCentro {
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  /** Her feet there, and what she looks at. */
  readonly y: number;
  readonly mira: { readonly x: number; readonly z: number };
}
/** A place on a floor: `d` metres from its middle towards the plan angle `a`, looking across it. */
export function sitioEn(e: EdificioArbol, id: string, en: string, d: number, a: number, nombre: string, desc: string): SitioCentro {
  const p = e.plano.pisos.find((q) => q.id === en)!;
  return { id, nombre, desc, ...e.aEscena(p.bx + Math.cos(a) * d, p.by + Math.sin(a) * d), y: p.z, mira: e.aEscena(p.bx - Math.cos(a) * 2, p.by - Math.sin(a) * 2) };
}
