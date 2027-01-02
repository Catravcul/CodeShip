/**
 * COMPARTIMENTOS PARA CUALQUIER ESCENARIO (Berón 2026-12-17: «puede que esto abra la posibilidad de implementación por
 * compartimentos en todos los escenarios y no solo en los pisos… se divide en espacios reducidos y al pasar de cierto
 * límite se pasa al siguiente compartimento/sección»; pendientes Q6/R11).
 *
 * Un escenario se reparte en secciones alrededor de sus puntos de interés: cada punto del suelo es de la sección más
 * cercana (una celda de Voronoi) y la escena dibuja solo la de ella (su ventana: la caja de la celda y un margen que la
 * niebla o la distancia esconden). Cruzar a otra celda, pasada una histéresis (quedarse en la raya no parpadea), cambia
 * de sección. Lo usan la selva (`selva/domain/secciones.ts`) y el polo (`polo/domain/secciones.ts`). Puro.
 */
export interface PuntoSeccion {
  readonly id: string;
  readonly x: number;
  readonly z: number;
}

export interface Ventana {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
}

export interface OpcionesCompartimentos {
  /** Half the escenario's side, m (the windows stay inside it). */
  readonly medio: number;
  /** Another section takes her only once she is this much nearer to it, m. */
  readonly histeresisM: number;
  /** The margin round a cell that the scene draws too, m. */
  readonly margenM: number;
  /** The grid step to find a cell's box, m. */
  readonly paso?: number;
}

export class Compartimentos<S extends PuntoSeccion> {
  private readonly ventanas = new Map<string, Ventana>();
  constructor(
    readonly secciones: readonly S[],
    readonly o: OpcionesCompartimentos,
  ) {
    if (!secciones.length) throw new Error("un escenario por compartimentos necesita al menos una sección");
  }

  private d2(s: S, x: number, z: number): number {
    return (s.x - x) ** 2 + (s.z - z) ** 2;
  }

  /** The section a point belongs to (its nearest point of interest). */
  de(x: number, z: number): S {
    let best = this.secciones[0]!;
    for (const s of this.secciones) if (this.d2(s, x, z) < this.d2(best, x, z)) best = s;
    return best;
  }

  /** The section she is in now, given the one she was in: she changes only past the hysteresis. */
  ahora(actual: S, x: number, z: number): S {
    const otra = this.de(x, z);
    if (otra === actual) return actual;
    return Math.sqrt(this.d2(actual, x, z)) - Math.sqrt(this.d2(otra, x, z)) > this.o.histeresisM ? otra : actual;
  }

  /** The box the scene draws for a section: its cell plus the margin, inside the escenario (memoised). */
  ventana(s: S, medio = this.o.medio, paso = this.o.paso ?? 8): Ventana {
    const k = `${s.id}:${medio}:${paso}`;
    const hecha = this.ventanas.get(k);
    if (hecha) return hecha;
    let x0 = Infinity;
    let x1 = -Infinity;
    let z0 = Infinity;
    let z1 = -Infinity;
    for (let x = -medio; x <= medio; x += paso)
      for (let z = -medio; z <= medio; z += paso) {
        if (this.de(x, z) !== s) continue;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        z0 = Math.min(z0, z);
        z1 = Math.max(z1, z);
      }
    const c = (v: number) => Math.max(-medio, Math.min(medio, v));
    const m = this.o.margenM;
    const v = { x0: c(x0 - m), x1: c(x1 + m), z0: c(z0 - m), z1: c(z1 + m) };
    this.ventanas.set(k, v);
    return v;
  }
}

export const dentro = (v: Ventana, x: number, z: number, m = 0): boolean => x >= v.x0 - m && x <= v.x1 + m && z >= v.z0 - m && z <= v.z1 + m;
