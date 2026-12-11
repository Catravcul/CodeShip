/**
 * THE BLACK HOLE'S SIZE (D58, T57; docs/design/montana-hueca.md «El centro galáctico»). A leaf (no imports): the comb's
 * plan, the hall's flights and the galactic centre read it without a cycle through data/montana.ts.
 *
 * Berón (2026-12-11, D58): «como la abeja nacerá del agujero negro, supongo que deberá ser mucho más grande, ¿no?» (D55:
 * «la abeja debe nacer del agujero negro»). The bee is ~86 m long (her cell's size: data/pupa-abeja.ts, PUPA_RULES.r and
 * CELL); before (T50) the shadow's radius was 24 m. Now its shadow is 180 m across, twice her length and more: she is
 * born inside it and comes out of it. Its disc of light starts at the innermost stable orbit (6 GM/c², 1,15 shadows:
 * Bardeen 1973) and stops short of the solar system, which goes round it within 495 m of the axis (T50: its nearest
 * planet ~176 m from the middle); T58 (the murals in relief) builds round `alcance`.
 */
export const AGUJERO_NEGRO_TALLA = {
  /** The shadow's radius, m (ours: twice the bee's length across, and more). */
  sombra: 90,
  /** The disc's outer edge, m (ours: short of the solar system). */
  discoFuera: 155,
  /** Nothing of the solar system (nor of the floors, nor any flight) nearer than this to its middle, m. */
  alcance: 163,
  source: "nuestro (D58, Berón 2026-12-11: «deberá ser mucho más grande»; la abeja mide ~86 m)",
  label: "ficcion",
} as const;
