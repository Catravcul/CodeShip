/**
 * Where each button of the Switch pad sits (action-pad.ts, action-pad.css): two rings round each stick, the inner one a
 * thumb's stretch from it, the outer one just beyond (Berón 2026-11-25: «que orbiten los joysticks»). Pure geometry,
 * so that it can be tested; action-pad.ts writes it into the page as CSS (`padLayoutCss`).
 *
 * D12 (Berón 2026-12-08): «la segunda fila de botones del mando parecen tener mayor separación entre sí, deben tener la
 * misma que los de arriba de modo que no se solapen los del centro». The top row (the outer ring) stays where it was and
 * its gap between neighbours (`PAD_GAP`, ≈3.6 px edge to edge) is the one every row keeps: each ring's angles are
 * worked out from it, not written by hand. On the right the Y slot is laid out for the orange interaction (54 px, a
 * little further out), so that it keeps that gap too; plain, it has a little more room on each side.
 */

/** A button's size, the orange interaction's (Y), and how much further out than its ring the orange one sits. */
export const PAD_BUTTON = 44;
export const PAD_ALERT = 54;
export const ALERT_LIFT = 6;
/** The top row's angles round the move stick (as they were before D12): «+», home, «−», capture. */
export const TOP_ROW = [114, 95.5, 77, 58.5] as const;
/** The rings' radii: the stick's (62) + a gap + half a button; the outer one a button and a gap further. */
const R1 = 90;
const R2 = 148;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
/** The gap between two neighbours of the top row, edge to edge (D12: the one every row keeps). */
export const PAD_GAP = 2 * R2 * Math.sin(rad((TOP_ROW[0] - TOP_ROW[1]) / 2)) - PAD_BUTTON;

/** One button on a ring: its key (the class `.ap-<key>`), and, for Y, its orange size. */
interface Slot {
  readonly key: string;
  readonly alert?: boolean;
}
/** A ring: its radius, where its first button sits (degrees, counter-clockwise from the right), which way it goes. */
interface Ring {
  readonly r: number;
  readonly from: number;
  readonly dir: 1 | -1;
  readonly slots: readonly Slot[];
}
/** One stick's buttons: where the stick's centre is (from its side and from the bottom), and its two rings. */
interface Side {
  readonly stickX: number;
  readonly stickY: number;
  readonly rings: readonly [Ring, Ring];
}
/** A variant of the pad: its two sides, and the screens it is used on. */
export interface PadLayout {
  readonly left: Side;
  readonly right: Side;
  applies(w: number, h: number): boolean;
}

/** The size and radius of a slot (the orange Y bigger and further out when `alert`). */
const shape = (ring: Ring, s: Slot, alert: boolean) => (s.alert && alert ? { size: PAD_ALERT, r: ring.r + ALERT_LIFT } : { size: PAD_BUTTON, r: ring.r });

/**
 * The angle between two neighbours that leaves `PAD_GAP` between their edges (law of cosines). The orange Y's slot
 * takes its orange shape, so that it keeps the gap when it lights up.
 */
function step(ring: Ring, a: Slot, b: Slot): number {
  const p = shape(ring, a, true);
  const q = shape(ring, b, true);
  const d = (p.size + q.size) / 2 + PAD_GAP;
  return deg(Math.acos((p.r * p.r + q.r * q.r - d * d) / (2 * p.r * q.r)));
}

/** Each slot's angle on its ring, from the first one, neighbour by neighbour. */
export function ringAngles(ring: Ring): readonly number[] {
  const out = [ring.from];
  for (let i = 1; i < ring.slots.length; i++) out.push(out[i - 1]! + ring.dir * step(ring, ring.slots[i - 1]!, ring.slots[i]!));
  return out;
}

const k = (...keys: string[]): Slot[] => keys.map((key) => ({ key }));
/** Around «Moverse»: the D-pad inside (◀ ▲ ▶ ▼ from the outer top to the inside); «+», home, «−», capture outside. */
const moveRings = (r1: number, r2: number, inner: number, outer: number, outerDir: 1 | -1 = -1): [Ring, Ring] => [
  { r: r1, from: inner, dir: -1, slots: k("left", "up", "right", "down") },
  { r: r2, from: outer, dir: outerDir, slots: k("plus", "home", "minus", "capture") },
];
/** Around «Mirar», mirrored: A X Y B inside (Y laid out for the orange interaction), ZR R L ZL outside. */
const RIGHT: Side = {
  stickX: 84,
  stickY: 88,
  rings: [
    { r: R1, from: 50, dir: 1, slots: [...k("a", "x"), { key: "y", alert: true }, ...k("b")] },
    { r: R2, from: 66, dir: 1, slots: k("zr", "r", "l", "zl") },
  ],
};

/** Lying down and short (the 0 g status card above). */
const landscape = (w: number, h: number) => w > h && h <= 500;
/** A desktop: a mouse and a wide window. Playwright and the tests cannot see the pointer: a width of 900 stands for it. */
const desk = (w: number) => w >= 900;

/**
 * The variants. Normal: the sticks 84 px from each side and 88 from the bottom (style.css .vstick: 120 px + borders,
 * 22 from the side, 26 from the bottom). In 0 g the hop arrows (zero-g.css «Saltar», 168 px, bottom left) take the
 * move stick's place: its rings open out and tilt up; lying down its outer ring goes round to the inside instead of
 * up, under the 0 g status card; on a desktop they are a little smaller (and «+» a degree lower, 116°, so that it does
 * not pass the screen's left edge, as it did by 2 px before D12).
 */
export const PAD: Readonly<Record<"normal" | "zeroG" | "zeroGLandscape" | "zeroGDesk" | "zeroGDeskLandscape", PadLayout>> = {
  normal: { left: { stickX: 84, stickY: 88, rings: moveRings(R1, R2, 130, TOP_ROW[0]) }, right: RIGHT, applies: () => true },
  zeroG: { left: { stickX: 100, stickY: 106, rings: moveRings(114, 166, 128, 117) }, right: RIGHT, applies: (w, h) => !landscape(w, h) && !desk(w) },
  zeroGLandscape: { left: { stickX: 100, stickY: 106, rings: moveRings(114, 166, 128, 55) }, right: RIGHT, applies: (w, h) => landscape(w, h) && !desk(w) },
  zeroGDesk: { left: { stickX: 91, stickY: 97, rings: moveRings(105, 157, 128, 116) }, right: RIGHT, applies: (w, h) => !landscape(w, h) && desk(w) },
  zeroGDeskLandscape: { left: { stickX: 91, stickY: 97, rings: moveRings(105, 157, 128, 55) }, right: RIGHT, applies: (w, h) => landscape(w, h) && desk(w) },
};

/** A button on the screen: its centre (px from the top left), its size and its angle. */
export interface PadCentre {
  readonly key: string;
  readonly side: "left" | "right";
  readonly a: number;
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

/** Where every button of one side is on a `w`×`h` screen (the orange Y lit or not). */
export function centres(l: PadLayout, side: "left" | "right", w: number, h: number, alert: boolean): PadCentre[] {
  const s = l[side];
  const cx = side === "left" ? s.stickX : w - s.stickX;
  const cy = h - s.stickY;
  return s.rings.flatMap((ring) => {
    const as = ringAngles(ring);
    return ring.slots.map((slot, i) => {
      const { size, r } = shape(ring, slot, alert);
      const a = as[i]!;
      return { key: slot.key, side, a, x: cx + r * Math.cos(rad(a)), y: cy - r * Math.sin(rad(a)), size };
    });
  });
}

/** The room between two round buttons, edge to edge (negative: they overlap). */
export const gap = (p: { x: number; y: number; size: number }, q: { x: number; y: number; size: number }) => Math.hypot(p.x - q.x, p.y - q.y) - (p.size + q.size) / 2;

/** The gaps between the neighbours of each ring of one side. */
export function ringGaps(l: PadLayout, side: "left" | "right", alert: boolean): { a: string; b: string; gap: number }[] {
  const cs = centres(l, side, 1000, 1000, alert);
  const out: { a: string; b: string; gap: number }[] = [];
  let i = 0;
  for (const ring of l[side].rings) {
    for (let j = 1; j < ring.slots.length; j++) out.push({ a: cs[i + j - 1]!.key, b: cs[i + j]!.key, gap: gap(cs[i + j - 1]!, cs[i + j]!) });
    i += ring.slots.length;
  }
  return out;
}

const n = (v: number) => `${Math.round(v * 100) / 100}`;
/** One side's rules: the stick, the radii and each button's angle, under `pre` (a selector for the side). */
function sideCss(s: Side, pre: string): string {
  const [inner, outer] = s.rings;
  const vars = `${pre} { --stick-x: ${s.stickX}px; --stick-y: ${s.stickY}px; --r1: ${inner.r}px; --r2: ${outer.r}px; }`;
  const angles = s.rings.flatMap((ring) => {
    const as = ringAngles(ring);
    return ring.slots.map((slot, i) => `${pre} .ap-${slot.key} { --a: ${n(as[i]!)}deg; }`);
  });
  return [vars, ...angles].join("\n");
}

/**
 * The CSS of the layout (action-pad.ts puts it in the page once): each side's stick, radii and angles, then the 0 g
 * variants of the left side. The sizes and the rings each key sits on stay in action-pad.css.
 */
export function padLayoutCss(): string {
  const zg = "body:has(.zg-pad:not(.hidden)) .sp-left";
  return [
    sideCss(PAD.normal.left, ".sp-left"),
    sideCss(PAD.normal.right, ".sp-right"),
    sideCss(PAD.zeroG.left, zg),
    `@media (orientation: landscape) and (max-height: 500px) {\n${sideCss(PAD.zeroGLandscape.left, zg)}\n}`,
    `@media (pointer: fine) and (min-width: 900px) {\n${sideCss(PAD.zeroGDesk.left, zg)}\n}`,
    `@media (pointer: fine) and (min-width: 900px) and (orientation: landscape) and (max-height: 500px) {\n${sideCss(PAD.zeroGDeskLandscape.left, zg)}\n}`,
  ].join("\n");
}
