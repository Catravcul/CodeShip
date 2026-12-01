/**
 * The mission guide (docs/design/guia-de-misiones.md), first made for the microcosm of Plato's Academy and shared by
 * every sanctuary (Berón 2026-11-28: «las misiones deben aprovechar el sistema y modal del microcosmos… como la flecha
 * te guía además el mapa es más colorido»). Pure: where the arrow points, how far it says, each step's state and the
 * plan's frame. The window and the arrow are drawn by ui/mission-guide.ts, the beam over the place by
 * adapters/three/guide-beacon.ts.
 */

export interface PlanPoint {
  readonly x: number;
  readonly z: number;
}

/**
 * The arrow on screen to a target: `deg` is the CSS rotation of a «➤» (which points right at 0°), so that it points
 * up when the target is straight ahead of where the camera looks; `metres` the distance on the plan, rounded.
 * `camYaw` is the camera's yaw (Three.js: it looks along −z at 0); `scale` turns world units into real metres.
 */
export function guideArrow(from: PlanPoint, to: PlanPoint, camYaw: number, scale = 1): { readonly deg: number; readonly metres: number } {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const a = Math.atan2(dx, dz) - (camYaw + Math.PI);
  const deg = (((((-a * 180) / Math.PI - 90) % 360) + 540) % 360) - 180;
  return { deg: Math.round(deg * 10) / 10, metres: Math.round(Math.hypot(dx, dz) / scale) };
}

/** Distance in words: metres up to 1 km, then km with a decimal comma. */
export function distanceText(metres: number): string {
  return metres < 1000 ? `${metres} m` : `${(metres / 1000).toFixed(1).replace(".", ",")} km`;
}

export type StepState = "done" | "now" | "next";

/** Each step's state from the current one (a story goes in order); `done` marks extra steps done out of order. */
export function stepStates(count: number, current: number, done: ReadonlySet<number> = new Set()): StepState[] {
  return Array.from({ length: count }, (_, i) => (i < current || done.has(i) ? "done" : i === current ? "now" : "next"));
}

/** The plan's SVG viewBox round some rectangles, with a margin (share of the larger side). */
export function planBox(rects: readonly { x0: number; x1: number; z0: number; z1: number }[], margin = 0.06): { x: number; z: number; w: number; h: number } {
  if (!rects.length) return { x: -50, z: -50, w: 100, h: 100 };
  const x0 = Math.min(...rects.map((r) => r.x0));
  const x1 = Math.max(...rects.map((r) => r.x1));
  const z0 = Math.min(...rects.map((r) => r.z0));
  const z1 = Math.max(...rects.map((r) => r.z1));
  const m = Math.max(x1 - x0, z1 - z0) * margin;
  return { x: x0 - m, z: z0 - m, w: x1 - x0 + 2 * m, h: z1 - z0 + 2 * m };
}
