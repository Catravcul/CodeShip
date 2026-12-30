/**
 * CÓMO SE VUELA (Berón 2026-12-30: «desde ahora el vuelo no será nadando, la forma en que se vuela es controlando las
 * partículas alrededor y la energía, de modo que pueden crear impulsos en cualquier dirección alrededor suyo, e incluso
 * apartar partículas que estén delante, de ese modo disminuyen fricción y se mueven por el aire sin necesidad de moverse»;
 * docs/design/vuelo-impulsos.md). Puro: cuándo da un impulso quien vuela y hacia dónde, y cómo lleva el cuerpo, quieto.
 * FICCIÓN. Bajo el agua se nada.
 */
export interface V3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Un impulso: hacia dónde lo empuja (unitario; sus partículas salen al otro lado) y con cuánta fuerza (0…1). */
export interface Impulso {
  readonly hacia: V3;
  readonly fuerza: number;
}

export const IMPULSO = {
  /** Cada cuánto da uno para sostenerse quieto en el aire, y para seguir adelante, s. */
  sostieneS: 1.5,
  avanzaS: 0.75,
  /** Entre dos, como poco, s. */
  minimoS: 0.2,
  /** Lo que tiene que cambiar su velocidad para que sea un impulso: m/s, o esta parte de la que lleva. */
  cambioMs: 1.2,
  cambioParte: 0.3,
  /** Un cambio así es ya un impulso entero, m/s. */
  enteroMs: 8,
  /** Más despacio está quieto, m/s. */
  quietoMs: 0.6,
} as const;

const largo = (v: V3): number => Math.hypot(v.x, v.y, v.z);

/** Los impulsos de alguien que vuela, de su velocidad en cada momento: arranca, gira, frena, sube, baja o se sostiene. */
export class Impulsos {
  /** La velocidad que le dio el último impulso. */
  private dada: V3 = { x: 0, y: 0, z: 0 };
  private desde: number = IMPULSO.minimoS;

  paso(dt: number, v: V3): Impulso | undefined {
    const I = IMPULSO;
    this.desde += dt;
    if (this.desde < I.minimoS) return undefined;
    const rapidez = largo(v);
    const d = { x: v.x - this.dada.x, y: v.y - this.dada.y, z: v.z - this.dada.z };
    const cambio = largo(d);
    if (cambio > Math.max(I.cambioMs, I.cambioParte * Math.max(rapidez, largo(this.dada)))) return this.da(d, cambio, 0.35 + (0.65 * cambio) / I.enteroMs, v);
    const quieto = rapidez < I.quietoMs;
    if (this.desde < (quieto ? I.sostieneS : I.avanzaS)) return undefined;
    // Quieto, el peso: hacia arriba. En marcha, hacia donde va, y algo hacia arriba.
    const u = quieto ? { x: 0, y: 1, z: 0 } : { x: v.x / rapidez, y: v.y / rapidez + 0.25, z: v.z / rapidez };
    return this.da(u, largo(u), quieto ? 0.3 : 0.45, v);
  }

  /** Ya no vuela: el próximo vuelo empieza de cero. */
  para(): void {
    this.dada = { x: 0, y: 0, z: 0 };
    this.desde = IMPULSO.minimoS;
  }

  private da(d: V3, l: number, fuerza: number, v: V3): Impulso | undefined {
    if (l < 1e-6) return undefined;
    this.desde = 0;
    this.dada = { ...v };
    return { hacia: { x: d.x / l, y: d.y / l, z: d.z / l }, fuerza: Math.min(1, fuerza) };
  }
}

/** Hacia dónde va respecto a su frente, cada uno −1…1 (los dos a 0: quieto, o solo sube o baja). */
export interface Rumbo {
  readonly adelante: number;
  readonly lado: number;
}

/** El rumbo de una velocidad para quien mira hacia `yaw` (su frente es (−sen, −cos), como la cámara). */
export function rumboDe(v: V3, yaw: number): Rumbo {
  const l = largo(v);
  if (l < IMPULSO.quietoMs) return { adelante: 0, lado: 0 };
  const [s, c] = [Math.sin(yaw), Math.cos(yaw)];
  return { adelante: (-v.x * s - v.z * c) / l, lado: (v.x * c - v.z * s) / l };
}

/**
 * Cómo lleva el cuerpo (rad): se inclina hacia donde va (`inclina`, + adelante) o se ladea (`ladea`, + a su derecha), más
 * con las marchas rápidas; quieto, subiendo o bajando, derecho. Nunca tumbado: no nada.
 */
export function posturaVuelo(r: Rumbo, rapido: boolean): { readonly inclina: number; readonly ladea: number } {
  return { inclina: r.adelante * (r.adelante > 0 ? (rapido ? 0.95 : 0.38) : 0.22), ladea: r.lado * (rapido ? 0.42 : 0.24) };
}
