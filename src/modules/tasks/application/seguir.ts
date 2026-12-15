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

/** A quién sigue ahora (si a alguien) y cuándo vuelve a ponerse a su lado. */
export class Seguimiento {
  private s: { readonly label: string; readonly donde: () => Punto3 | undefined; t: number } | undefined;

  get activo(): boolean {
    return !!this.s;
  }

  get label(): string | undefined {
    return this.s?.label;
  }

  empezar(label: string, donde: () => Punto3 | undefined): void {
    this.s = { label, donde, t: 0 };
  }

  parar(): void {
    this.s = undefined;
  }

  /**
   * Cada fotograma: `movido` si ella se ha movido (joystick, o la escena la ha sacado del paseo libre). Da el punto del
   * personaje cuando hay que volver a aparecer a su lado (se ha alejado); deja de seguirlo si se mueve o si se pierde.
   */
  frame(dt: number, movido: boolean, yo: Punto3): Punto3 | undefined {
    if (!this.s) return undefined;
    if (movido) return void this.parar();
    this.s.t += dt;
    const q = this.s.donde();
    if (!q) return void this.parar();
    return Math.hypot(q.x - yo.x, q.y - yo.y, q.z - yo.z) > SEGUIR_LEJOS_M ? q : undefined;
  }
}
