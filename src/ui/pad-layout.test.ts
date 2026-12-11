import { describe, expect, it } from "vitest";
import { PAD, PAD_BUTTON, PAD_GAP, TOP_ROW, centres, gap, padLayoutCss, pillsFit, ringGaps, spellLayout, SPELL_BTN, SPELL_GAP, type PadLayout } from "./pad-layout";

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

describe("el modo «hechizos» (T55, D50: «ocultar los joysticks y pasar a llenar de botones el área de los mandos»)", () => {
  /** Also an iPhone SE lying down and a small landscape phone: the corners must still hold. */
  const MORE: readonly (readonly [number, number])[] = [...SCREENS, [568, 320], [640, 360], [932, 430]];

  it("T56 (D53, D54): de pie, solo las filas que piden sus hechizos (los filtros justo encima, sin hueco) y la barra de la energía sobre los filtros", () => {
    const todo = spellLayout(390, 664);
    for (const [n, filas] of [[1, 1], [4, 1], [10, 2], [16, 3], [22, 4], [40, 4]] as const) {
      const l = spellLayout(390, 664, 5, n);
      const ys = new Set(l.slots.map((s) => Math.round(s.y)));
      expect(ys.size, `${n}`).toBe(filas);
      expect(l.slots.length, `${n}`).toBeGreaterThanOrEqual(Math.min(n, todo.slots.length));
      // The bar right over the top row: the spells' gap, no more.
      const top = Math.min(...l.slots.map((s) => s.y)) - SPELL_BTN / 2;
      expect(top - (l.bar.y + l.bar.h), `${n}`).toBeCloseTo(SPELL_GAP, 5);
      // The energy over the bar, as wide; the selector over the energy.
      expect(l.energia.w).toBe(l.bar.w);
      expect(l.energia.y + l.energia.h).toBeLessThanOrEqual(l.bar.y);
      expect(l.energia.h).toBeGreaterThanOrEqual(16);
      expect(l.sel.bottom).toBeLessThanOrEqual(l.energia.y - PAD_GAP);
    }
    // Lying down the corners keep their rows (the filters are in the middle).
    expect(spellLayout(844, 390, 5, 10).slots).toHaveLength(32);
  });

  it("caben la mayoría de los 30 hechizos a mano: 22 de pie a 375 px, 32 tumbado y en escritorio", () => {
    expect(spellLayout(375, 667).slots).toHaveLength(22);
    expect(spellLayout(390, 664).slots).toHaveLength(22);
    expect(spellLayout(430, 932).slots).toHaveLength(27);
    expect(spellLayout(844, 390).slots).toHaveLength(32);
    expect(spellLayout(1280, 800).slots).toHaveLength(32);
    for (const [w, h] of MORE) expect(spellLayout(w, h).slots.length, `${w}×${h}`).toBeGreaterThanOrEqual(16);
  });

  it("de pie llena la banda de abajo de lado a lado; tumbado, las dos esquinas, con la escena libre en el centro", () => {
    expect(spellLayout(390, 664).kind).toBe("banda");
    const l = spellLayout(844, 390);
    expect(l.kind).toBe("esquinas");
    expect(l.slots.some((s) => s.x < 844 / 3)).toBe(true);
    expect(l.slots.some((s) => s.x > (2 * 844) / 3)).toBe(true);
    expect(l.slots.every((s) => Math.abs(s.x - 422) > 140)).toBe(true);
  });

  for (const [w, h] of MORE) {
    it(`${w}×${h}: sin solapes (con el hueco de T33 o más), dentro de la pantalla y lejos del conmutador`, () => {
      const l = spellLayout(w, h);
      const t = { x: l.toggle.x, y: l.toggle.y, size: l.toggle.size };
      for (let i = 0; i < l.slots.length; i++) {
        const p = l.slots[i]!;
        expect(p.size).toBeGreaterThanOrEqual(PAD_BUTTON);
        expect(p.x - p.size / 2, `${p.i}`).toBeGreaterThanOrEqual(0);
        expect(p.x + p.size / 2, `${p.i}`).toBeLessThanOrEqual(w);
        expect(p.y - p.size / 2, `${p.i}`).toBeGreaterThanOrEqual(0);
        expect(p.y + p.size / 2, `${p.i}`).toBeLessThanOrEqual(h);
        expect(gap(p, t), `${p.i} / conmutador`).toBeGreaterThanOrEqual(PAD_GAP);
        for (let j = i + 1; j < l.slots.length; j++) expect(gap(p, l.slots[j]!), `${p.i} / ${l.slots[j]!.i}`).toBeGreaterThanOrEqual(PAD_GAP);
      }
      // The slots go from the bottom row up (next to the thumbs and the switch), each row from the left.
      for (let i = 1; i < l.slots.length; i++) {
        const a = l.slots[i - 1]!;
        const b = l.slots[i]!;
        expect(b.y < a.y - 1 || (Math.abs(b.y - a.y) < 1 && b.x > a.x), `orden ${a.i} → ${b.i}`).toBe(true);
      }
    });

    it(`${w}×${h}: la barra de filtros cabe con sus 5 botones, dentro de la pantalla, sin tocar hechizos ni el conmutador`, () => {
      const l = spellLayout(w, h);
      const b = l.bar;
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w).toBeLessThanOrEqual(w);
      expect(b.y + b.h).toBeLessThanOrEqual(h);
      expect(pillsFit(b, 5), `${JSON.stringify(b)}`).toBe(true);
      const clear = (c: { x: number; y: number; size: number }) => {
        const dx = Math.max(b.x - c.x, 0, c.x - (b.x + b.w));
        const dy = Math.max(b.y - c.y, 0, c.y - (b.y + b.h));
        return Math.hypot(dx, dy) - c.size / 2;
      };
      for (const s of l.slots) expect(clear(s), `barra / ${s.i}`).toBeGreaterThanOrEqual(PAD_GAP);
      expect(clear(l.toggle), "barra / conmutador").toBeGreaterThanOrEqual(PAD_GAP);
      // The selector grows up, as wide as the bar: above it when there is room (the filter stays in sight), else in its
      // place; it keeps the top of the screen free.
      // T56: the energy's bar over the filters, inside the screen, clear of every spell.
      const e = l.energia;
      expect(e.y).toBeGreaterThanOrEqual(0);
      expect(e.y + e.h).toBeLessThanOrEqual(b.y);
      for (const s of l.slots) expect(Math.hypot(Math.max(e.x - s.x, 0, s.x - (e.x + e.w)), Math.max(e.y - s.y, 0, s.y - (e.y + e.h))) - s.size / 2, `energía / ${s.i}`).toBeGreaterThanOrEqual(PAD_GAP);
      if (l.sel.keepsBar) {
        expect(l.sel.bottom).toBeLessThanOrEqual(e.y - PAD_GAP);
        expect(l.sel.maxH).toBeGreaterThanOrEqual(150);
      } else expect(l.sel.bottom).toBeCloseTo(b.y + b.h, 5);
      expect(l.sel.maxH).toBeGreaterThanOrEqual(b.h);
      expect(l.sel.bottom - l.sel.maxH).toBeGreaterThanOrEqual(40);
      // Standing on a phone the filters stay in sight with the selector open.
      if (l.kind === "banda") expect(l.sel.keepsBar).toBe(true);
    });
  }
});
