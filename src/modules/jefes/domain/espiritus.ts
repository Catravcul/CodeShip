/**
 * WHERE THE SPIRITS OF A FINAL BOSS'S ANIMALS ARE, round its body (the sheets: half manifested, each on its own side and at
 * its own height, their tails of light trailing back to the body). Pure. Metres, in the frame of the boss: +y up, facing +z.
 */
export interface PuestoEspiritu {
  /** The angle round the body (rad, 0 in front, growing towards its left), how far out, and how high: parts of its height. */
  readonly a: number;
  readonly r: number;
  readonly y: number;
  /** Its size, a part of the boss's height. */
  readonly talla: number;
}

export interface EnEspiritu {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Where it looks (rad, from +z towards +x). */
  readonly rumbo: number;
  readonly talla: number;
}

/** Six places that never hide the face or the chest: behind the shoulders, by the arms, by the legs. */
export const PUESTOS: readonly PuestoEspiritu[] = [
  { a: 2.2, r: 0.32, y: 0.84, talla: 0.3 },
  { a: -2.25, r: 0.34, y: 0.8, talla: 0.3 },
  { a: 1.75, r: 0.4, y: 0.5, talla: 0.28 },
  { a: -1.7, r: 0.38, y: 0.42, talla: 0.24 },
  { a: 2.6, r: 0.36, y: 0.24, talla: 0.22 },
  { a: -2.5, r: 0.38, y: 0.2, talla: 0.22 },
];

/** Where the spirit of `p` is at t (s), round a boss `alto` tall: it floats and sways about its place. */
export function dondeEspiritu(p: PuestoEspiritu, i: number, t: number, alto: number): EnEspiritu {
  const f = i * 2.4;
  const a = p.a + 0.16 * Math.sin(t * 0.37 + f);
  const r = alto * p.r * (1 + 0.06 * Math.sin(t * 0.53 + f * 1.7));
  return {
    x: Math.sin(a) * r,
    y: alto * (p.y + 0.018 * Math.sin(t * 0.9 + f)),
    z: Math.cos(a) * r,
    // Outwards and a little to the front, as in the sheets.
    rumbo: Math.sign(p.a) * (1.15 + 0.12 * Math.sin(t * 0.31 + f)),
    talla: alto * p.talla,
  };
}
