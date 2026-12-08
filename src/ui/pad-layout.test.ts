import { describe, expect, it } from "vitest";
import { PAD, PAD_GAP, TOP_ROW, centres, gap, padLayoutCss, ringGaps, type PadLayout } from "./pad-layout";

/** The widths the pad must hold from (a 375 px phone) up to a desktop, standing and lying down. */
const SCREENS: readonly (readonly [number, number])[] = [
  [375, 667],
  [390, 664],
  [414, 736],
  [430, 932],
  [667, 375],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1920, 1080],
];

/** Every button of both sides on a screen, the interaction on Y orange (bigger) or not. */
const all = (l: PadLayout, w: number, h: number, alert: boolean) => [...centres(l, "left", w, h, alert), ...centres(l, "right", w, h, alert)];

describe("pad layout (D12: «la segunda fila… la misma separación que los de arriba»)", () => {
  it("keeps the top row (the outer ring) where it was: its gap is the one both rows share", () => {
    const a = Object.fromEntries(centres(PAD.normal, "left", 390, 664, false).map((c) => [c.key, c.a]));
    expect(a["plus"]).toBeCloseTo(TOP_ROW[0], 1);
    expect(a["home"]).toBeCloseTo(TOP_ROW[1], 1);
    expect(a["minus"]).toBeCloseTo(TOP_ROW[2], 1);
    expect(a["capture"]).toBeCloseTo(TOP_ROW[3], 1);
    expect(PAD_GAP).toBeGreaterThan(3);
    expect(PAD_GAP).toBeLessThan(5);
  });

  for (const [name, l] of Object.entries(PAD)) {
    describe(name, () => {
      it("gives the neighbours of every row the same gap (the top row's), the orange Y too", () => {
        for (const side of ["left", "right"] as const) {
          for (const g of ringGaps(l, side, true)) expect(g.gap, `${name} ${side} ${g.a}–${g.b}`).toBeCloseTo(PAD_GAP, 2);
          // Y without its orange keeps its place: a little more room on each side, never less.
          for (const g of ringGaps(l, side, false)) expect(g.gap, `${name} ${side} ${g.a}–${g.b}`).toBeGreaterThanOrEqual(PAD_GAP - 0.01);
        }
      });

      it("never overlaps two buttons, between the rows nor in the middle, from 375 px up to a desktop", () => {
        for (const [w, h] of SCREENS.filter(([w, h]) => l.applies(w, h))) {
          for (const alert of [true, false]) {
            const cs = all(l, w, h, alert);
            for (let i = 0; i < cs.length; i++)
              for (let j = i + 1; j < cs.length; j++) {
                const p = cs[i]!;
                const q = cs[j]!;
                expect(gap(p, q), `${name} ${w}×${h} ${p.side} ${p.key} / ${q.side} ${q.key}`).toBeGreaterThanOrEqual(PAD_GAP - 0.01);
              }
          }
        }
      });

      it("keeps every button inside the screen and clear of the grimorio's switch between the sticks", () => {
        for (const [w, h] of SCREENS.filter(([w, h]) => l.applies(w, h))) {
          const sw = { key: "toggle", side: "left" as const, a: 0, x: w / 2, y: h - 10 - 24, size: 48 };
          for (const c of all(l, w, h, true)) {
            expect(c.x - c.size / 2, `${name} ${w}×${h} ${c.key}`).toBeGreaterThanOrEqual(0);
            expect(c.x + c.size / 2, `${name} ${w}×${h} ${c.key}`).toBeLessThanOrEqual(w);
            expect(c.y - c.size / 2, `${name} ${w}×${h} ${c.key}`).toBeGreaterThanOrEqual(0);
            expect(gap(c, sw), `${name} ${w}×${h} ${c.key} / switch`).toBeGreaterThanOrEqual(PAD_GAP - 0.01);
          }
        }
      });
    });
  }

  it("writes every button's angle into the pad's CSS", () => {
    const css = padLayoutCss();
    for (const k of ["left", "up", "right", "down", "plus", "home", "minus", "capture", "a", "x", "y", "b", "r", "zr", "l", "zl"]) expect(css).toMatch(new RegExp(`\\.ap-${k} \\{ --a: [\\d.]+deg; \\}`));
    expect(css).toContain("body:has(.zg-pad:not(.hidden)) .sp-left");
    expect(css).toContain("@media (orientation: landscape) and (max-height: 500px)");
    expect(css).toContain("@media (pointer: fine) and (min-width: 900px)");
  });
});
