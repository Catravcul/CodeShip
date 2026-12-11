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

// --- T55 (D50): the spells mode ------------------------------------------------------------------------------------------
/**
 * Berón (2026-12-10 19:03): «es muy importante mostrar directamente la mayoría de hechizos, por lo cual imagino que también
 * se deberían utilizar los botones de la izquierda, ¿no? Quizás incluso se pueden ocultar los joysticks y pasar a llenar
 * de botones el área de los mandos». In the spells mode the sticks and their rings hide and the area of the pad fills with
 * spell buttons (ui/spell-pad.ts): standing, a band across the bottom (a hole round the switch); lying down and on a
 * desktop, the two bottom corners, where the sticks were, with the scene free in the middle. Each button is round, 52 px
 * (the pad's are 44: the icon reads better), 8 px apart (more than `PAD_GAP`), in four rows. The filter bar goes above the
 * band, or in the middle above the switch when lying down; a spell's selector grows up from there.
 *
 * T56 (D53: fewer spells, 10 today; D54: the magic energy, seen): standing, the band has only the rows its spells need
 * (`n`), so the filters sit just above them with no hole between; over the filters, the magic energy's bar.
 */
export const SPELL_BTN = 52;
export const SPELL_GAP = 8;
/** The grimorio's switch (action-pad.css `.ap-toggle`): 48 px, 10 px from the bottom, in the middle. */
export const TOGGLE = { size: 48, bottom: 10 } as const;
/** T56 (D54): the magic energy's bar, over the filters: its height. */
export const ENERGIA_H = 20;
/** A filter's pill: its narrowest, its height and the room between two. */
export const PILL = { w: 64, h: 44, gap: 4 } as const;
const STEP = SPELL_BTN + SPELL_GAP;
const MARGIN = 8;
const ROWS = 4;
const BAND_COLS = 8;
const CORNER_COLS = 4;
/** The least height for a selector above the filters (its title and two rows of choices). */
const SEL_MIN = 150;
/** Lying down, the middle keeps room for two pills side by side. */
const MID_MIN = 2 * PILL.w + PILL.gap;

export interface SpellSlot {
  /** Its place in the order (0: bottom left; rows go up). */
  readonly i: number;
  readonly x: number;
  readonly y: number;
  readonly size: number;
}
/** A box on the screen, from its top left. */
export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}
export interface SpellLayout {
  readonly kind: "banda" | "esquinas";
  readonly slots: readonly SpellSlot[];
  /** The filter bar. */
  readonly bar: Box;
  /** T56 (D54): the magic energy's bar, just over the filters. */
  readonly energia: Box;
  /**
   * A spell's selector: as wide as the bar, from `bottom` up to `maxH`; above the bar when there is room for it
   * (`keepsBar`: the filter stays in sight), else in its place.
   */
  readonly sel: { readonly x: number; readonly w: number; readonly bottom: number; readonly maxH: number; readonly keepsBar: boolean };
  /** The switch's circle. */
  readonly toggle: { readonly x: number; readonly y: number; readonly size: number };
}

/** Can `n` pills sit in the box, a row after another? */
export function pillsFit(b: { w: number; h: number }, n: number): boolean {
  const per = Math.floor((b.w + PILL.gap) / (PILL.w + PILL.gap));
  if (per < 1) return false;
  const rows = Math.ceil(n / per);
  return rows * PILL.h + (rows - 1) * PILL.gap <= b.h + 0.01;
}

/** The height of `n` pills in a box `w` wide. */
const pillsH = (w: number, n: number) => {
  const per = Math.max(1, Math.floor((w + PILL.gap) / (PILL.w + PILL.gap)));
  const rows = Math.ceil(n / per);
  return rows * PILL.h + (rows - 1) * PILL.gap;
};

/**
 * Where the spells, the filters, the energy and the selector go on a `w`×`h` screen (the filters: at most `filtros`, 5
 * today; `n`, the spells to place: standing, only the rows they need).
 */
export function spellLayout(w: number, h: number, filtros = 5, n = Infinity): SpellLayout {
  const toggle = { x: w / 2, y: h - TOGGLE.bottom - TOGGLE.size / 2, size: TOGGLE.size };
  const rowY = (r: number) => toggle.y - r * STEP;
  const cells: { x: number; y: number }[] = [];
  let bar: Box;
  let kind: SpellLayout["kind"];
  const free = (c: { x: number; y: number }) => gap({ ...c, size: SPELL_BTN }, toggle) >= SPELL_GAP;
  if (w < h) {
    kind = "banda";
    const cols = Math.min(BAND_COLS, Math.floor((w - 2 * MARGIN + SPELL_GAP) / STEP));
    const gridW = cols * SPELL_BTN + (cols - 1) * SPELL_GAP;
    const x0 = (w - gridW) / 2 + SPELL_BTN / 2;
    // T56: only the rows its spells need (at least one; the filters never jump while she plays: `n` changes only when
    // she learns one).
    let rows = 1;
    for (let held = 0; rows <= ROWS; rows++) {
      for (let c = 0; c < cols; c++) if (free({ x: x0 + c * STEP, y: rowY(rows - 1) })) held++;
      if (held >= n || rows === ROWS) break;
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ x: x0 + c * STEP, y: rowY(r) });
    const bh = pillsH(gridW, filtros);
    bar = { x: (w - gridW) / 2, y: rowY(rows - 1) - SPELL_BTN / 2 - SPELL_GAP - bh, w: gridW, h: bh };
  } else {
    kind = "esquinas";
    const rows = Math.max(1, Math.min(ROWS, Math.floor((toggle.y - SPELL_BTN / 2 - 70) / STEP) + 1));
    let cols = CORNER_COLS;
    const blockW = (c: number) => MARGIN + c * SPELL_BTN + (c - 1) * SPELL_GAP;
    while (cols > 1 && w - 2 * blockW(cols) - 2 * SPELL_GAP < Math.max(MID_MIN, TOGGLE.size)) cols--;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) cells.push({ x: MARGIN + SPELL_BTN / 2 + c * STEP, y: rowY(r) });
      for (let c = 0; c < cols; c++) cells.push({ x: w - MARGIN - SPELL_BTN / 2 - (cols - 1 - c) * STEP, y: rowY(r) });
    }
    const x = blockW(cols) + SPELL_GAP;
    const bw = w - 2 * x;
    const bh = pillsH(bw, filtros);
    bar = { x, y: toggle.y - TOGGLE.size / 2 - SPELL_GAP - bh, w: bw, h: bh };
  }
  // Clear of the switch (with the spells' own gap).
  const slots = cells.filter(free).map((c, i) => ({ i, x: c.x, y: c.y, size: SPELL_BTN }));
  const energia = { x: bar.x, y: bar.y - PILL.gap - ENERGIA_H, w: bar.w, h: ENERGIA_H };
  const above = energia.y - SPELL_GAP;
  const keepsBar = above - 70 >= SEL_MIN;
  const bottom = keepsBar ? above : bar.y + bar.h;
  return { kind, slots, bar, energia, sel: { x: bar.x, w: bar.w, bottom, maxH: Math.max(bar.h, Math.min(bottom - 70, 280)), keepsBar }, toggle };
}
