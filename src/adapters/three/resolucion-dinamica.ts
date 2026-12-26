import type * as THREE from "three";

/**
 * DYNAMIC RESOLUTION (T17, rehecha en T32: docs/design/rendimiento-nave.md). Berón, 2026-12-08: «el santuario 3 se ve
 * borroso por la resolución dinámica». Sharp first: every two seconds the mean frame time is looked at; over `slowMs`
 * (under 22 fps) the pixel ratio steps down (2 → 1,75 → 1,5, never under `min`: half the iPhone's own pixels, not a
 * third); the next window is a TRIAL: if fewer pixels did not win `payGain` (10 %) of the frame time, the slowness was
 * not the pixels (the CPU: the fauna, the draw calls) and blurring buys nothing, so the ratio goes back and fewer
 * pixels are not tried for `holdS`. Under `fastMs` for six seconds it steps back up, but not to a ratio that was too
 * slow in the last minute (no see-saw). Frames of a stall (over `stallMs`) do not count, nor the seconds after a scene
 * change (`pause`: the hall's geometry and textures going up to the GPU are not its cost). Off on a software renderer
 * (SwiftShader in the cloud: its slowness is not a phone's, and the journeys' pictures stay sharp).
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
  /** How long a ratio that was too slow, or fewer pixels that did not pay, are not tried again, s. */
  readonly holdS: number;
  /** The share of the frame time a step down must win to stay (else it was not the pixels). */
  readonly payGain: number;
}

export const RESOLUTION_RULE: ResolutionRule = { max: 2, min: 1.5, step: 0.25, slowMs: 45, fastMs: 30, stallMs: 250, holdS: 60, payGain: 0.1 };

/** Where the resolution stands: its ratio, how long it has been fast, the ratios too slow (when, s) and a step on trial. */
export interface ResolutionState {
  readonly ratio: number;
  readonly goodS: number;
  readonly tooSlow: ReadonlyMap<number, number>;
  /** The step down being tried: the ratio it came from and the mean frame time that asked for it, ms. */
  readonly trial?: { readonly from: number; readonly meanMs: number };
  /** Until when fewer pixels are not tried: the last step down did not pay, s. */
  readonly noPayUntil: number;
}

export function initialResolution(r: ResolutionRule = RESOLUTION_RULE): ResolutionState {
  return { ratio: r.max, goodS: 0, tooSlow: new Map(), noPayUntil: -Infinity };
}

/** The resolution after a window of `windowS` seconds of frames with mean frame time `meanMs`, at `now` (s). Pure. */
export function stepResolution(s: ResolutionState, meanMs: number, windowS: number, now: number, r: ResolutionRule = RESOLUTION_RULE): ResolutionState {
  if (s.trial) {
    // Did fewer pixels pay? If not, back to sharp, and not again for a while.
    if (meanMs > s.trial.meanMs * (1 - r.payGain)) return { ratio: s.trial.from, goodS: 0, tooSlow: s.tooSlow, noPayUntil: now + r.holdS };
    // It paid: kept; the next window says whether another step is needed.
    return { ratio: s.ratio, goodS: 0, tooSlow: s.tooSlow, noPayUntil: s.noPayUntil };
  }
  const goodS = meanMs < r.fastMs ? s.goodS + windowS : 0;
  if (meanMs > r.slowMs && s.ratio > r.min && now >= s.noPayUntil) {
    const tooSlow = new Map(s.tooSlow).set(s.ratio, now);
    return { ratio: Math.max(r.min, s.ratio - r.step), goodS: 0, tooSlow, trial: { from: s.ratio, meanMs }, noPayUntil: s.noPayUntil };
  }
  if (goodS >= 6 && s.ratio < r.max) {
    const up = Math.min(r.max, s.ratio + r.step);
    const bad = s.tooSlow.get(up);
    if (bad === undefined || now - bad > r.holdS) return { ...s, ratio: up, goodS: 0 };
  }
  return { ...s, goodS };
}

/**
 * The depth buffer (T32): REVERSED where the browser has EXT_clip_control (Safari 17.4+ on iOS, Chrome 122+): the far
 * walls keep their precision without writing each pixel's depth in its shader, which the logarithmic buffer does and
 * which turns off the Apple GPU's hidden-surface removal (every leaf behind another is shaded). Without the extension,
 * three.js falls back to the logarithmic one (as before). `q` (the `?profundidad=` of a test page): «log» the
 * logarithmic only (as before T32), «normal» neither, to compare.
 */
export function depthOptions(q: string | null): { reversedDepthBuffer: boolean; logarithmicDepthBuffer: boolean } {
  if (q === "normal") return { reversedDepthBuffer: false, logarithmicDepthBuffer: false };
  if (q === "log") return { reversedDepthBuffer: false, logarithmicDepthBuffer: true };
  return { reversedDepthBuffer: true, logarithmicDepthBuffer: true };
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
  private state: ResolutionState;
  private readonly on: boolean;
  private sum = 0;
  private n = 0;
  private windowAt = 0;
  private last = 0;
  /** Frames before this time (ms) do not count: a scene change, the start. */
  private quietUntil = 0;

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly r: ResolutionRule = { ...RESOLUTION_RULE, max: Math.min(RESOLUTION_RULE.max, typeof window === "undefined" ? 1 : window.devicePixelRatio) },
  ) {
    this.state = initialResolution(r);
    this.on = !softwareRenderer(renderer) && r.max > r.min;
  }

  /** The pixel ratio drawn now. */
  get pixelRatio(): number {
    return this.state.ratio;
  }

  /** Frames for the next `s` seconds after `now` (ms) do not count (a scene change: its uploads are not the scene's cost). */
  pause(now: number, s = 3): void {
    this.quietUntil = now + s * 1000;
    this.sum = this.n = this.windowAt = 0;
  }

  frame(now: number): void {
    if (!this.on) return;
    const dt = this.last ? now - this.last : 0;
    this.last = now;
    if (now < this.quietUntil) return;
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
    const was = this.state.ratio;
    this.state = stepResolution(this.state, mean, s, now / 1000, this.r);
    if (this.state.ratio !== was) this.renderer.setPixelRatio(this.state.ratio);
  }
}
