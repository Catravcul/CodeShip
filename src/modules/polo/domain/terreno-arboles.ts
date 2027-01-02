import type { Floor, Rect, Solid, Water, WalkWorld } from "@modules/aerial-sanctuary/domain/walk";

/**
 * EL SUELO CON LOS EDIFICIOS-ÁRBOL ENCIMA (el polo del dragón, Berón 2026-12-18). El paseo de los escenarios propios
 * (escena-propia.ts `Paseo`) pide el suelo de un punto; con árboles de varios pisos el suelo depende de a qué altura va
 * ella: aquí, el piso más alto bajo sus pies (o el del polo: hielo, mar, tierra), una pared si a su altura hay un sólido
 * (el cristal, el acrílico del tronco, los muebles) y el techo sobre su cabeza (la losa de encima, el techo de cristal).
 * En el agua del tronco flota donde está (el tronco sube decenas de metros: no la sube de golpe a lo alto). Puro.
 */
export interface SueloBase {
  suelo(x: number, z: number): number | undefined;
  agua(x: number, z: number): number | undefined;
  techo(x: number, z: number): number | undefined;
}

/** Her body, as the walk measures it (aerial-sanctuary/domain/walk.ts: 0,3 m round, 1,7 m tall). */
const RADIO = 0.3;
const ALTO = 1.7;
/** How far up she steps onto a floor (Paseo climbs 0,45 m; a little more so a threshold never holds her). */
const PASO = 0.6;
/** Her feet are this far under the sea when she floats at its top, and a little more (sabana/domain/buceo.ts `FLOTA_M`), m. */
const BAJO_MAR = 1.5;
const CELDA = 16;

class Rejilla<T extends Rect> {
  private readonly celdas = new Map<string, T[]>();
  constructor(items: readonly T[]) {
    for (const it of items)
      for (let cx = Math.floor(it.x0 / CELDA); cx <= Math.floor(it.x1 / CELDA); cx++)
        for (let cz = Math.floor(it.z0 / CELDA); cz <= Math.floor(it.z1 / CELDA); cz++) {
          const k = `${cx},${cz}`;
          (this.celdas.get(k) ?? this.celdas.set(k, []).get(k)!).push(it);
        }
  }
  en(x: number, z: number): readonly T[] {
    return this.celdas.get(`${Math.floor(x / CELDA)},${Math.floor(z / CELDA)}`) ?? [];
  }
}

const dentro = (r: Rect, x: number, z: number, m = 0) => x >= r.x0 - m && x <= r.x1 + m && z >= r.z0 - m && z <= r.z1 + m;

export class TerrenoArboles implements SueloBase {
  private readonly pisos: Rejilla<Floor>;
  private readonly solidos: Rejilla<Solid>;
  private readonly aguas: Rejilla<Water>;

  constructor(
    private readonly base: SueloBase,
    w: WalkWorld,
    /** A box round each tree: outside them, the pole alone. */
    private readonly cajas: readonly Rect[],
    /** Her height now (her feet), m. */
    private readonly y: () => number,
    /**
     * Floating at the sea's top she reaches the floors up to this far over it, m (escena-propia.ts `SALIR_AGUA_M`: she
     * hauls herself onto a pontoon or a floe put there, as onto the strait's ice). Undefined: only a step over her feet,
     * which are under the water (the tree-buildings of the polo of the dragon: their roots go down into the sea).
     */
    private readonly salir?: number,
    /**
     * She is flying: a trunk's water does not hold her then (it is air to her, as its glass is). Without it, the water
     * «she floats in where she is» was the floor under a flyer, a little over her each frame: it carried her up to the crown.
     */
    private readonly vuela?: () => boolean,
  ) {
    this.pisos = new Rejilla(w.floors);
    this.solidos = new Rejilla(w.solids);
    this.aguas = new Rejilla(w.waters);
  }

  private cerca(x: number, z: number): boolean {
    return this.cajas.some((c) => dentro(c, x, z, 2));
  }

  /** A solid takes her body's room here at height y (a wall, the glass, the trunk's acrylic). */
  pared(x: number, y: number, z: number): boolean {
    for (const s of this.solidos.en(x, z)) if (x + RADIO > s.x0 && x - RADIO < s.x1 && z + RADIO > s.z0 && z - RADIO < s.z1 && y + ALTO > s.y0 && y + 0.15 < s.y1) return true;
    // Her radius may reach into the next cell.
    for (const [dx, dz] of [[RADIO, 0], [-RADIO, 0], [0, RADIO], [0, -RADIO]] as const)
      for (const s of this.solidos.en(x + dx, z + dz)) if (x + RADIO > s.x0 && x - RADIO < s.x1 && z + RADIO > s.z0 && z - RADIO < s.z1 && y + ALTO > s.y0 && y + 0.15 < s.y1) return true;
    return false;
  }

  /** The highest floor at most a step over her feet (undefined: none of the trees'). */
  piso(x: number, z: number, y = this.y()): Floor | undefined {
    let mejor: Floor | undefined;
    for (const f of this.pisos.en(x, z)) if (dentro(f, x, z) && f.y <= y + PASO && (!mejor || f.y > mejor.y)) mejor = f;
    return mejor;
  }

  suelo(x: number, z: number): number | undefined {
    const b = this.base.suelo(x, z);
    if (!this.cerca(x, z)) return b;
    const y = this.y();
    if (this.pared(x, y, z)) return undefined;
    const f = this.piso(x, z, this.alcanza(x, z, y));
    if (!f) return b;
    return b === undefined ? f.y : Math.max(b, f.y);
  }

  /** The height her step is taken from: her feet, or, floating at the sea's top, what she can haul herself onto. */
  private alcanza(x: number, z: number, y: number): number {
    if (this.salir === undefined) return y;
    const mar = this.base.agua(x, z);
    return mar !== undefined && y < mar && y >= mar - BAJO_MAR ? Math.max(y, mar + this.salir - PASO) : y;
  }

  /** She is down in the sea there: what a diver swims in, also where a trunk's water comes down into it. */
  private enElMar(x: number, z: number): boolean {
    const mar = this.base.agua(x, z);
    return mar !== undefined && this.y() < mar - BAJO_MAR;
  }
  /** Under the sea the camera has no floor in the top of a floe over it. */
  sueloCamara(x: number, z: number): number | undefined {
    const s = this.suelo(x, z);
    return s !== undefined && this.enElMar(x, z) && s > this.y() + ALTO ? undefined : s;
  }

  /** She can dive in the open sea (under the trees' bases too), not in a trunk's or a branch's water. */
  buceo(x: number, z: number): boolean {
    return !this.cerca(x, z) || !this.aguaDeArbol(x, z);
  }
  private aguaDeArbol(x: number, z: number): Water | undefined {
    const y = this.y();
    if (this.enElMar(x, z)) return undefined;
    return this.aguas.en(x, z).find((v) => dentro(v, x, z) && y > v.yBottom - 1 && y < v.yTop + 0.5 && v.yTop > 2);
  }

  /** In a trunk's (or a branch's) water she floats where she is; elsewhere, the pole's sea. */
  agua(x: number, z: number): number | undefined {
    if (this.cerca(x, z) && !this.vuela?.()) {
      const v = this.aguaDeArbol(x, z);
      if (v) return Math.max(v.yBottom + 1.3, Math.min(v.yTop, this.y() + 1.3));
    }
    return this.base.agua(x, z);
  }

  /** The nearest thing over her head: a slab, the glass roof, a solid. */
  techo(x: number, z: number): number | undefined {
    const b = this.base.techo(x, z);
    if (!this.cerca(x, z)) return b;
    const y = this.y();
    let t = b ?? Infinity;
    for (const f of this.pisos.en(x, z)) if (dentro(f, x, z) && f.y - 0.6 >= y + ALTO && f.y - 0.6 < t) t = f.y - 0.6;
    for (const s of this.solidos.en(x, z)) if (dentro(s, x, z) && s.y0 >= y + ALTO && s.y0 < t) t = s.y0;
    return t === Infinity ? undefined : t;
  }
}
