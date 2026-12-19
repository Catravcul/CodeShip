import { RADIO_NAVE } from "./tallas-nave";

/**
 * THE BLACK HOLE'S SIZE (D58, T57; docs/design/montana-hueca.md «El centro galáctico»). A leaf (only the ship's size, data/tallas-nave.ts): the comb's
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

/**
 * WHERE IT IS (D78, T68; Berón 2026-12-11: «puedes mover el agujero negro al extremo opuesto a la vía láctea y que el
 * sistema solar vaya en el centro»): at the sphere's lower pole, opposite the Milky Way painted overhead (T59), its
 * middle `bajoCentro` m under the hall's middle (its reach 30 m short of the wall of 1025 m: centro-galactico.test.ts).
 * The bee is no longer born of it (D64, T65); the 2's emblem is (D130: `NACIMIENTO_EMBLEMA_S2`).
 */
export const AGUJERO_NEGRO_POLO = { bajoCentro: RADIO_NAVE - 193, source: "nuestro (D78; D146: a 193 m del polo, como en la nave de 1 025 m)", label: "ficcion" } as const;


/**
 * SEEN THROUGH (D126, T98; Berón 2026-12-12: «el agujero negro, transparente, con poca oscuridad, para ver claras las
 * fases del animal emblema del 2»). Its shadow is no longer an opaque black ball but a dark veil: a ball of `color` at
 * `opacidad` (adapters/three/s3-centro-galactico.ts `sombra`), that darkens little what is inside it and lets it be seen
 * clearly from every side; its photon ring and its disc as before (outside the shadow). FICCIÓN marcada (nuestro): the
 * real shadow lets no light out.
 */
export const AGUJERO_NEGRO_VELO = { color: 0x0a0c16, opacidad: 0.22, source: "nuestro (D126, T98)", label: "ficcion" } as const;

/**
 * THE BIRTHPLACE OF THE 2'S EMBLEM (D126, D130; T98 leaves it clean, T101 builds it): the horseshoe crab (*Limulus
 * polyphemus*) is born inside the black hole and grows through its real phases there. The place: a ball of `radio` m
 * round the black hole's middle (data/centro-galactico.ts `AGUJERO_NEGRO.centro`) with nothing in it (no sphere, no
 * floor, no disc: the disc starts 1,15 shadows out), seen through the veil. Checked in centro-galactico.test.ts.
 */
export const NACIMIENTO_EMBLEMA_S2 = { radio: 80, source: "nuestro (D126, D130; T98)", label: "ficcion" } as const;
