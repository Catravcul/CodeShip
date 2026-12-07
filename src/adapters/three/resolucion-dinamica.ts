import type * as THREE from "three";

/**
 * DYNAMIC RESOLUTION (T17, docs/design/rendimiento-nave.md): on a phone that cannot keep up (the hall's colossal
 * trees, its 300 draw calls), fewer pixels a frame before fewer frames. Every two seconds the mean frame time is
 * looked at: over `slowMs` (under 25 fps) the pixel ratio steps down (2 → 1,75 → 1,5 → 1,25 → 1, never under 1: a CSS
 * pixel); under `fastMs` for six seconds it steps back up, but not to a ratio that was too slow in the last minute (no
 * see-saw). Frames of a stall (a scene change, a shader compiled: over `stallMs`) do not count. Off on a software
 * renderer (SwiftShader in the cloud: its slowness is not a phone's, and the journeys' pictures stay sharp).
 */
export interface ResolutionRule {
  /** The sharpest pixel ratio (the device's, at most 2). */
  readonly max: number;
  readonly min: number;
  readonly step: number;
  /** Mean frame time over which it steps down, ms. */
  readonly slowMs: number;
  /** Mean frame time under which it may step up, ms. */
  readonly fastMs: number;
  /** A frame longer than this is a stall, not the scene's cost, ms. */
  readonly stallMs: number;
  /** How long a ratio that was too slow is not tried again, s. */
  readonly holdS: number;
}

export const RESOLUTION_RULE: ResolutionRule = { max: 2, min: 1, step: 0.25, slowMs: 40, fastMs: 22, stallMs: 250, holdS: 60 };

/**
 * The next pixel ratio after a window of frames (`meanMs`, their mean frame time) at ratio `ratio`, `goodS` seconds
 * fast in a row, `tooSlow` the ratios that were too slow and when (s), `now` (s). Pure.
 */
export function nextRatio(ratio: number, meanMs: number, goodS: number, tooSlow: ReadonlyMap<number, number>, now: number, r: ResolutionRule = RESOLUTION_RULE): number {
  if (meanMs > r.slowMs && ratio > r.min) return Math.max(r.min, ratio - r.step);
  if (meanMs < r.fastMs && goodS >= 6 && ratio < r.max) {
    const up = Math.min(r.max, ratio + r.step);
    const bad = tooSlow.get(up);
    if (bad === undefined || now - bad > r.holdS) return up;
  }
  return ratio;
}

/** Is the renderer a software one (SwiftShader, llvmpipe)? */
export function softwareRenderer(renderer: THREE.WebGLRenderer): boolean {
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  return /swiftshader|llvmpipe|software/i.test(name);
}

/** Drives a renderer's pixel ratio by its frame times: call `frame(now)` once a frame (now: rAF's time, ms). */
export class DynamicResolution {
  private ratio: number;
  private readonly on: boolean;
  private sum = 0;
  private n = 0;
  private windowAt = 0;
  private last = 0;
  private goodS = 0;
  private readonly tooSlow = new Map<number, number>();

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly r: ResolutionRule = { ...RESOLUTION_RULE, max: Math.min(RESOLUTION_RULE.max, typeof window === "undefined" ? 1 : window.devicePixelRatio) },
  ) {
    this.ratio = r.max;
    this.on = !softwareRenderer(renderer) && r.max > r.min;
  }

  /** The pixel ratio drawn now. */
  get pixelRatio(): number {
    return this.ratio;
  }

  frame(now: number): void {
    if (!this.on) return;
    const dt = this.last ? now - this.last : 0;
    this.last = now;
    if (dt > 0 && dt < this.r.stallMs) {
      this.sum += dt;
      this.n++;
    }
    if (!this.windowAt) this.windowAt = now;
    if (now - this.windowAt < 2000) return;
    const s = (now - this.windowAt) / 1000;
    this.windowAt = now;
    if (this.n < 10) return void (this.sum = this.n = 0);
    const mean = this.sum / this.n;
    this.sum = this.n = 0;
    this.goodS = mean < this.r.fastMs ? this.goodS + s : 0;
    const next = nextRatio(this.ratio, mean, this.goodS, this.tooSlow, now / 1000, this.r);
    if (next === this.ratio) return;
    if (next < this.ratio) this.tooSlow.set(this.ratio, now / 1000);
    this.ratio = next;
    this.goodS = 0;
    this.renderer.setPixelRatio(next);
  }
}
