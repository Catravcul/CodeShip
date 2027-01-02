import type { WalkWorld } from "./walk";

/**
 * BETWEEN THE KINGDOM AND THE ISLAND, FLYING AND WITH THE PAD IN HER HANDS (D156, T118; Berón 2026-12-14: «cuando bajo a
 * las nubes parece que pierdo el control y luego de un rato se ofrece la opción de ir a la isla, esto no debería ser así,
 * la idea era volar hacia abajo y al estar por debajo de cualquier piso se ofrezca la opción de bajar a la isla y para
 * subir es similar, si se sube en la isla por encima de todos los interactuables o la punta de la montaña, se ofrece la
 * opción para ir al reino de las nubes»). Two thresholds, both from the data, so a new floor or a new machine moves them
 * by itself:
 * - in the kingdom, under the lowest floor of anything (floor, deck or cap; the columns of the tree-buildings, which go
 *   down to the kingdom's cut, are not floors), less a margin: under it the orange button offers «Bajar a la isla»;
 * - on the island, over the highest thing there is to do something with (roofs, ledges, the molinos' gondolas, towers,
 *   machines, the Mapa's places) and over the summit, plus a margin: over it, «Subir al reino de las nubes». What reaches
 *   the layer of clouds (the molinos' columns and blades, which go up to the kingdom) is not counted either.
 * She keeps flying with the whole pad: saying no is flying on. Under the kingdom she may go down `fondoM` more (its
 * floor of the void, the membrane: FICCIÓN); over the island the layer's base is her roof. Nuestro (margins).
 */
export type Zona = "reino" | "isla";

export const UMBRAL_ZONAS = {
  /** Under the kingdom's lowest floor (or over the island's highest thing), this far, the door is offered, m. */
  margenM: 30,
  /** Under the kingdom's threshold she may fly this much lower: there is its floor of the void (the membrane), m. */
  fondoM: 300,
  /** Arriving through the door, this far inside the threshold (on the zone's side, not offered back at once), m. */
  llegadaM: 12,
} as const;

const DE_COLUMNA = /:tronco$/;

/** Where the kingdom's columns end below (its cut): the lowest bottom of a trunk's water; −∞ with no columns. */
export function corteColumnas(w: WalkWorld): number {
  let y = Infinity;
  for (const q of w.waters) if (DE_COLUMNA.test(q.area)) y = Math.min(y, q.yBottom);
  return y === Infinity ? -Infinity : y;
}

/**
 * The kingdom's lowest floor (scene m): of its floors (decks and caps are floors) and of the solids that do not go down
 * to its cut (`corte`: the tree-buildings' columns do), the void's floor and the trunks' own floors aside.
 */
export function sueloMasBajo(w: WalkWorld, corte = corteColumnas(w)): number {
  let y = Infinity;
  for (const f of w.floors) if (f.area !== "reino:vacio" && !DE_COLUMNA.test(f.area) && f.y > corte + 0.5) y = Math.min(y, f.y);
  for (const s of w.solids) if (s.y0 > corte + 0.5) y = Math.min(y, s.y0);
  return y;
}

/** Under this height (scene m) in the kingdom the orange button offers «Bajar a la isla». */
export const umbralBajada = (w: WalkWorld, corte = corteColumnas(w)): number => sueloMasBajo(w, corte) - UMBRAL_ZONAS.margenM;

/** The kingdom's floor of the void: as low as she may fly (or fall) under it, scene m. */
export const fondoReino = (umbral: number): number => umbral - UMBRAL_ZONAS.fondoM;

/** The summit's height: the highest of the grounds round (cx, cz) within `radio` m (every 2 m). */
export function cumbre(w: WalkWorld, c: { readonly x: number; readonly z: number }, radio = 80): number {
  let top = -Infinity;
  for (const g of w.grounds ?? [])
    for (let dx = -radio; dx <= radio; dx += 2)
      for (let dz = -radio; dz <= radio; dz += 2) {
        const y = g.heightAt(c.x + dx, c.z + dz);
        if (y !== undefined && y > top) top = y;
      }
  return top;
}

/**
 * The island's highest thing to do something with (scene m): its floors' tops, its solids' tops (roofs, gondolas,
 * towers, machines), the Mapa's places (`puntos`) and the summit (`cumbre`); what reaches the layer of clouds (`capa`, its
 * base: the columns and blades that go up to the kingdom) is not counted.
 */
export function techoMasAlto(w: WalkWorld, o: { readonly capa: number; readonly cumbre: number; readonly puntos: readonly { readonly y: number }[] }): number {
  let y = o.cumbre;
  for (const f of w.floors) if (f.y < o.capa) y = Math.max(y, f.y);
  for (const s of w.solids) if (s.y1 < o.capa) y = Math.max(y, s.y1);
  for (const p of o.puntos) if (p.y < o.capa) y = Math.max(y, p.y);
  return y;
}

/** Over this height (scene m) on the island the orange button offers «Subir al reino de las nubes». */
export const umbralSubida = (w: WalkWorld, o: Parameters<typeof techoMasAlto>[1]): number => techoMasAlto(w, o) + UMBRAL_ZONAS.margenM;

/** The zone the door offers at height `y` in zone `zona` (its threshold `umbral`), if any. */
export function puertaZona(zona: Zona, y: number, umbral: number): Zona | undefined {
  if (zona === "reino") return y < umbral ? "isla" : undefined;
  return y > umbral ? "reino" : undefined;
}

/**
 * Where she comes into zone `zona` flying through the door: over (x, z) where she left the other (both zones keep the
 * same plan), just inside its threshold (under the kingdom or over the island), at the nearest place round it that is free
 * (`libre`: no box, no water there), searched in rings of `paso` m.
 */
export function llegadaEnVuelo(zona: Zona, en: { readonly x: number; readonly z: number }, umbral: number, libre: (p: { x: number; y: number; z: number }) => boolean, paso = 20): { x: number; y: number; z: number } {
  const y = zona === "reino" ? umbral + UMBRAL_ZONAS.llegadaM : umbral - UMBRAL_ZONAS.llegadaM;
  for (let r = 0; r <= 40; r++) {
    const n = r === 0 ? 1 : 8 * r;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const p = { x: en.x + Math.cos(a) * r * paso, y, z: en.z + Math.sin(a) * r * paso };
      if (libre(p)) return p;
    }
  }
  return { x: en.x, y, z: en.z };
}
