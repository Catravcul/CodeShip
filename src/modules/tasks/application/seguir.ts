/**
 * A1 (docs/pendientes.md; Berón 2026-12-14 21:44): «IR» A UN PERSONAJE CON TELETRANSPORTE, común al 1, el 2 y el 3.
 * Aparece frente a él, donde esté ahora, mirándolo, y lo sigue mientras no mueva el joystick: si se aleja más de
 * `SEGUIR_LEJOS_M`, vuelve a aparecer a su lado. Puro: la escena pone el cuerpo (de pie o volando) y el fundido.
 */
export interface Punto3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** El hueco a cada lado (x y z) entre ella y el personaje al aparecer, m (nuestro: ~5,7 m en diagonal). */
export const JUNTO_M = 4;
/** Más lejos que esto, vuelve a aparecer a su lado (m, nuestro). */
export const SEGUIR_LEJOS_M = 20;

/** Dónde aparece junto a `q`, a su altura, y su rumbo para mirarlo (yaw desde +z hacia +x, el del paso). */
export function puntoJunto(q: Punto3): Punto3 & { readonly yaw: number } {
  const x = q.x + JUNTO_M;
  const z = q.z + JUNTO_M;
  return { x, y: q.y, z, yaw: Math.atan2(q.x - x, q.z - z) };
}

/**
 * Los sitios donde puede aparecer junto a `q`, por orden: el de `puntoJunto` y luego los demás alrededor (8, cada 45°, a
 * la misma distancia), cada uno mirándolo. La escena se queda con el primero donde haya suelo y no un mueble.
 */
export function puntosJunto(q: Punto3): (Punto3 & { readonly yaw: number })[] {
  const r = Math.SQRT2 * JUNTO_M;
  return Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI / 4 + (i * Math.PI) / 4;
    const x = q.x + r * Math.sin(a);
    const z = q.z + r * Math.cos(a);
    return { x, y: q.y, z, yaw: Math.atan2(q.x - x, q.z - z) };
  });
}

/** O16: la palabra del centro del joystick de moverse mientras lo sigue (se suelta moviéndolo). */
export const PALABRA_SEGUIR = "Siguiendo";
/** O16: la línea bajo ella: qué hacer para soltarlo. */
export const AYUDA_SEGUIR = "mueve para soltar";

/**
 * Un fotograma del seguimiento: dónde está el personaje (`q`); dónde va ella, a su lado (`en`: `q` más el hueco que
 * tenía con él al empezar o al reaparecer; sin él, nada), y si se ha quedado lejos (`lejos`: más de `SEGUIR_LEJOS_M`
 * más allá de ese hueco: la escena la vuelve a poner a su lado, `aparecerJunto`, y `fijar`).
 */
export interface PasoSeguir {
  readonly q: Punto3;
  readonly en: Punto3 | undefined;
  readonly lejos: boolean;
}

/**
 * A quién sigue ahora (si a alguien). O16 (Berón 2026-12-16 21:41: «se teletransporta cerca del personaje y lo SIGUE
 * hasta que el jugador use el stick… para detectar si el fallo era porque se movía muy rápido»): antes solo volvía a
 * aparecer a su lado al alejarse 20 m (a 300–600 m/s, el dragón y la paloma ya estaban lejos al aparecer); ahora va con
 * él cada fotograma, con el mismo hueco, hasta que ella mueva el joystick (que lo dice: `PALABRA_SEGUIR`).
 */
export class Seguimiento {
  private s: { readonly label: string; readonly donde: () => Punto3 | undefined; t: number; hueco?: Punto3 } | undefined;

  get activo(): boolean {
    return !!this.s;
  }

  get label(): string | undefined {
    return this.s?.label;
  }

  /** Empieza a seguirlo; `yo`, dónde ha aparecido ella (su hueco con él), si ya está a su lado. */
  empezar(label: string, donde: () => Punto3 | undefined, yo?: Punto3): void {
    this.s = { label, donde, t: 0 };
    if (yo) this.fijar(yo);
  }

  /** Ella está ahora a su lado en `yo` (tras aparecer o reaparecer): el hueco que mantiene con él. */
  fijar(yo: Punto3): void {
    const q = this.s?.donde();
    if (this.s && q) this.s.hueco = { x: yo.x - q.x, y: yo.y - q.y, z: yo.z - q.z };
  }

  parar(): void {
    this.s = undefined;
  }

  /**
   * Cada fotograma: `movido` si ella se ha movido (joystick, o la escena la ha sacado del paseo libre): deja de seguirlo;
   * también si se pierde. Si no, dónde está él y dónde va ella (`PasoSeguir`).
   */
  frame(dt: number, movido: boolean, yo: Punto3): PasoSeguir | undefined {
    if (!this.s) return undefined;
    if (movido) return void this.parar();
    this.s.t += dt;
    const q = this.s.donde();
    if (!q) return void this.parar();
    const h = this.s.hueco;
    const en = h ? { x: q.x + h.x, y: q.y + h.y, z: q.z + h.z } : undefined;
    const lejos = Math.hypot(q.x - yo.x, q.y - yo.y, q.z - yo.z) > (h ? Math.hypot(h.x, h.y, h.z) : 0) + SEGUIR_LEJOS_M;
    return { q, en, lejos };
  }
}
