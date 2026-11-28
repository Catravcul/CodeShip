import * as THREE from "three";
import { HOLLOW, NAVE } from "@modules/aerial-sanctuary/data/montana";
import {
  GLYPH_PHRASES,
  OLYMPIANS,
  SOLAR,
  WALL_ART,
  facePoint,
  solarGroup,
  wallArt,
  wallPoint,
  type Plaque,
  type WallRect,
} from "@modules/aerial-sanctuary/data/muros-nave";

/**
 * The art on the hall's walls and roof (data/muros-nave.ts, docs/design/montana-hueca.md): the plaques of hieroglyphs
 * and of the Olympians and the cornice's meander, all drawn once on ONE canvas (an atlas, a cell a plaque) and built as
 * ONE mesh; the sun and its planets, gathered panels of flat colour, as one more mesh. Two draw calls for all of it.
 */

type G = CanvasRenderingContext2D;

const CELL_W = 512;
const CELL_H = 256;
const PER_ROW = 4;
const STRIP_H = 32;
/** The cornice's strip: units of meander, a unit as tall as the cornice. */
const STRIP_UNITS = 16;

// The painters' colours of Egyptian walls (Egyptian blue, red and yellow ochre, malachite green, carbon black: ours, after them).
const EG = { ground: "#e4cf9c", blue: "#2e5c9e", red: "#b13a29", green: "#3c7c4b", ochre: "#d6a13c", black: "#2a2420", line: "#8a6d3f" };
// The frieze's blue ground (Verri 2009), its marble and its gilded bronze attributes.
const GR = { ground: "#3f6396", shade: "#22385a", marble: "#f1ece1", fold: "#cbc3b2", gold: "#d9b45a", band: "#efe9dc", key: "#2d4a7a" };

// ─── Hieroglyphs (Gardiner's list), each in a square slot of side s centred on (x, y) ───

function line(g: G, pts: readonly (readonly [number, number])[], w: number, colour: string) {
  g.strokeStyle = colour;
  g.lineWidth = w;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}
function disc(g: G, x: number, y: number, r: number, colour: string) {
  g.fillStyle = colour;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
function box(g: G, x0: number, y0: number, x1: number, y1: number, colour: string) {
  g.fillStyle = colour;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
}

const GLYPHS: Record<string, (g: G, x: number, y: number, s: number) => void> = {
  N5: (g, x, y, s) => {
    disc(g, x, y, s * 0.3, EG.red);
    disc(g, x, y, s * 0.2, EG.ground);
    disc(g, x, y, s * 0.07, EG.red);
  },
  N1: (g, x, y, s) => {
    box(g, x - s * 0.45, y - s * 0.12, x + s * 0.45, y + s * 0.02, EG.blue);
    box(g, x - s * 0.45, y, x - s * 0.36, y + s * 0.14, EG.blue);
    box(g, x + s * 0.36, y, x + s * 0.45, y + s * 0.14, EG.blue);
  },
  N35: (g, x, y, s) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 10; i++) pts.push([x - s * 0.42 + (i * s * 0.84) / 10, y + (i % 2 ? -1 : 1) * s * 0.06]);
    line(g, pts, s * 0.06, EG.blue);
  },
  D21: (g, x, y, s) => {
    g.fillStyle = EG.red;
    g.beginPath();
    g.ellipse(x, y, s * 0.38, s * 0.12, 0, 0, Math.PI * 2);
    g.fill();
    line(g, [[x - s * 0.3, y], [x + s * 0.3, y]], s * 0.03, EG.black);
  },
  D36: (g, x, y, s) => {
    box(g, x - s * 0.42, y - s * 0.05, x + s * 0.2, y + s * 0.06, EG.red);
    g.fillStyle = EG.red;
    g.beginPath();
    g.ellipse(x + s * 0.28, y + s * 0.02, s * 0.12, s * 0.08, 0, 0, Math.PI * 2);
    g.fill();
    line(g, [[x + s * 0.2, y - s * 0.04], [x + s * 0.24, y - s * 0.16]], s * 0.05, EG.red);
  },
  S34: (g, x, y, s) => {
    g.strokeStyle = EG.blue;
    g.lineWidth = s * 0.08;
    g.beginPath();
    g.ellipse(x, y - s * 0.22, s * 0.12, s * 0.16, 0, 0, Math.PI * 2);
    g.stroke();
    box(g, x - s * 0.24, y - s * 0.06, x + s * 0.24, y + s * 0.02, EG.blue);
    box(g, x - s * 0.05, y, x + s * 0.05, y + s * 0.44, EG.blue);
  },
  R11: (g, x, y, s) => {
    box(g, x - s * 0.08, y - s * 0.2, x + s * 0.08, y + s * 0.44, EG.green);
    for (let i = 0; i < 4; i++) box(g, x - s * 0.2, y - s * 0.42 + i * s * 0.07, x + s * 0.2, y - s * 0.38 + i * s * 0.07, EG.green);
    box(g, x - s * 0.18, y + s * 0.4, x + s * 0.18, y + s * 0.46, EG.green);
  },
  S40: (g, x, y, s) => {
    line(g, [[x, y + s * 0.42], [x, y - s * 0.32], [x + s * 0.16, y - s * 0.42]], s * 0.07, EG.ochre);
    line(g, [[x, y + s * 0.42], [x - s * 0.08, y + s * 0.48]], s * 0.06, EG.ochre);
    line(g, [[x, y + s * 0.42], [x + s * 0.08, y + s * 0.48]], s * 0.06, EG.ochre);
    line(g, [[x, y - s * 0.32], [x - s * 0.06, y - s * 0.4]], s * 0.05, EG.ochre);
  },
  F35: (g, x, y, s) => {
    disc(g, x, y + s * 0.26, s * 0.16, EG.red);
    box(g, x - s * 0.04, y - s * 0.44, x + s * 0.04, y + s * 0.14, EG.black);
    box(g, x - s * 0.12, y - s * 0.3, x + s * 0.12, y - s * 0.25, EG.black);
  },
  O1: (g, x, y, s) => {
    line(g, [[x - s * 0.08, y + s * 0.16], [x - s * 0.36, y + s * 0.16], [x - s * 0.36, y - s * 0.16], [x + s * 0.36, y - s * 0.16], [x + s * 0.36, y + s * 0.16], [x + s * 0.08, y + s * 0.16]], s * 0.07, EG.red);
  },
  Z1: (g, x, y, s) => box(g, x - s * 0.04, y - s * 0.18, x + s * 0.04, y + s * 0.18, EG.black),
  R8: (g, x, y, s) => {
    box(g, x - s * 0.04, y - s * 0.44, x + s * 0.04, y + s * 0.44, EG.ochre);
    g.fillStyle = EG.ochre;
    g.beginPath();
    g.moveTo(x + s * 0.04, y - s * 0.36);
    g.quadraticCurveTo(x + s * 0.34, y - s * 0.3, x + s * 0.2, y - s * 0.02);
    g.lineTo(x + s * 0.04, y - s * 0.02);
    g.fill();
  },
  M17: (g, x, y, s) => {
    g.fillStyle = EG.green;
    g.beginPath();
    g.moveTo(x - s * 0.02, y + s * 0.44);
    g.quadraticCurveTo(x - s * 0.16, y - s * 0.1, x - s * 0.04, y - s * 0.44);
    g.quadraticCurveTo(x + s * 0.14, y - s * 0.1, x + s * 0.06, y + s * 0.44);
    g.fill();
    line(g, [[x - s * 0.04, y - s * 0.4], [x + s * 0.18, y - s * 0.3]], s * 0.05, EG.green);
  },
  Y5: (g, x, y, s) => {
    box(g, x - s * 0.42, y, x + s * 0.42, y + s * 0.12, EG.black);
    for (let i = 0; i < 6; i++) box(g, x - s * 0.38 + i * s * 0.14, y - s * 0.1, x - s * 0.3 + i * s * 0.14, y, EG.black);
  },
  V30: (g, x, y, s) => {
    g.fillStyle = EG.green;
    g.beginPath();
    g.moveTo(x - s * 0.4, y - s * 0.08);
    g.lineTo(x + s * 0.4, y - s * 0.08);
    g.quadraticCurveTo(x + s * 0.34, y + s * 0.22, x, y + s * 0.2);
    g.quadraticCurveTo(x - s * 0.34, y + s * 0.22, x - s * 0.4, y - s * 0.08);
    g.fill();
  },
  N16: (g, x, y, s) => {
    box(g, x - s * 0.42, y - s * 0.06, x + s * 0.42, y + s * 0.04, EG.black);
    for (const d of [-0.22, 0, 0.22]) disc(g, x + d * s, y + s * 0.14, s * 0.04, EG.black);
  },
  X1: (g, x, y, s) => {
    g.fillStyle = EG.blue;
    g.beginPath();
    g.arc(x, y + s * 0.1, s * 0.22, Math.PI, 0);
    g.fill();
  },
  R4: (g, x, y, s) => {
    box(g, x - s * 0.42, y + s * 0.06, x + s * 0.42, y + s * 0.16, EG.green);
    g.fillStyle = EG.ochre;
    g.beginPath();
    g.moveTo(x - s * 0.12, y + s * 0.06);
    g.lineTo(x, y - s * 0.24);
    g.lineTo(x + s * 0.12, y + s * 0.06);
    g.fill();
  },
  X8: (g, x, y, s) => {
    g.fillStyle = EG.ochre;
    g.beginPath();
    g.moveTo(x - s * 0.14, y + s * 0.4);
    g.lineTo(x, y - s * 0.4);
    g.lineTo(x + s * 0.14, y + s * 0.4);
    g.fill();
  },
  M23: (g, x, y, s) => {
    line(g, [[x, y + s * 0.44], [x, y - s * 0.3]], s * 0.06, EG.green);
    line(g, [[x, y + s * 0.1], [x - s * 0.2, y - s * 0.12]], s * 0.05, EG.green);
    line(g, [[x, y + s * 0.1], [x + s * 0.2, y - s * 0.12]], s * 0.05, EG.green);
    g.fillStyle = EG.green;
    g.beginPath();
    g.moveTo(x, y - s * 0.24);
    g.lineTo(x - s * 0.14, y - s * 0.44);
    g.lineTo(x + s * 0.14, y - s * 0.44);
    g.fill();
  },
  D4: (g, x, y, s) => {
    g.fillStyle = EG.ground;
    g.strokeStyle = EG.black;
    g.lineWidth = s * 0.05;
    g.beginPath();
    g.moveTo(x - s * 0.4, y);
    g.quadraticCurveTo(x, y - s * 0.26, x + s * 0.4, y);
    g.quadraticCurveTo(x, y + s * 0.2, x - s * 0.4, y);
    g.fill();
    g.stroke();
    disc(g, x, y - s * 0.02, s * 0.1, EG.black);
  },
  S38: (g, x, y, s) => {
    line(g, [[x, y + s * 0.44], [x, y - s * 0.24]], s * 0.07, EG.ochre);
    g.strokeStyle = EG.ochre;
    g.lineWidth = s * 0.07;
    g.beginPath();
    g.arc(x - s * 0.12, y - s * 0.24, s * 0.12, 0, Math.PI, true);
    g.stroke();
  },
  N14: (g, x, y, s) => {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      line(g, [[x, y], [x + Math.cos(a) * s * 0.36, y + Math.sin(a) * s * 0.36]], s * 0.08, EG.ochre);
    }
  },
  Q3: (g, x, y, s) => box(g, x - s * 0.2, y - s * 0.2, x + s * 0.2, y + s * 0.2, EG.blue),
};

/** An Egyptian plaque: a border of coloured blocks, the sky over it, its phrases in columns (cartouches a column each). */
function drawEgyptian(g: G, x0: number, y0: number, p: Plaque) {
  box(g, x0, y0, x0 + CELL_W, y0 + CELL_H, EG.ground);
  const cols = [EG.blue, EG.red, EG.green, EG.ochre];
  const B = 10;
  for (let i = 0; i * 16 < CELL_W; i++) {
    box(g, x0 + i * 16, y0, x0 + i * 16 + 14, y0 + B, cols[i % 4]!);
    box(g, x0 + i * 16, y0 + CELL_H - B, x0 + i * 16 + 14, y0 + CELL_H, cols[(i + 2) % 4]!);
  }
  for (let i = 0; i * 16 < CELL_H; i++) {
    box(g, x0, y0 + i * 16, x0 + B, y0 + i * 16 + 14, cols[(i + 1) % 4]!);
    box(g, x0 + CELL_W - B, y0 + i * 16, x0 + CELL_W, y0 + i * 16 + 14, cols[(i + 3) % 4]!);
  }
  // The sky (N1) over the columns.
  box(g, x0 + B + 4, y0 + B + 4, x0 + CELL_W - B - 4, y0 + B + 14, EG.blue);
  const top = y0 + B + 22;
  const bottom = y0 + CELL_H - B - 6;
  const left = x0 + B + 6;
  const colW = 64;
  const nCols = Math.floor((CELL_W - 2 * (B + 6)) / colW);
  const pad = (CELL_W - 2 * (B + 6) - nCols * colW) / 2;
  const slot = Math.min(colW * 1.25, (bottom - top) / 3);
  const rows = Math.floor((bottom - top) / slot);
  // Lay the signs out: a cartouche takes a column; the rest flow down the columns; repeat until the plaque is full.
  const phrases = p.content.map((id) => GLYPH_PHRASES.find((q) => q.id === id)!);
  const columns: { signs: string[]; cartouche: boolean }[] = [];
  let cur: string[] = [];
  for (let k = 0; columns.length < nCols && k < 200; k++) {
    const ph = phrases[k % phrases.length]!;
    if (ph.cartouche) {
      if (cur.length) columns.push({ signs: cur, cartouche: false }), (cur = []);
      if (columns.length < nCols) columns.push({ signs: [...ph.signs].slice(0, rows), cartouche: true });
      continue;
    }
    for (const s of ph.signs) {
      cur.push(s);
      if (cur.length === rows) columns.push({ signs: cur, cartouche: false }), (cur = []);
      if (columns.length >= nCols) break;
    }
  }
  columns.slice(0, nCols).forEach((c, i) => {
    const cx = left + pad + (i + 0.5) * colW;
    if (i > 0) box(g, cx - colW / 2 - 1, top, cx - colW / 2 + 1, bottom, EG.line);
    const s = Math.min(colW * 0.95, slot);
    const h0 = top + (bottom - top - c.signs.length * slot) / 2;
    c.signs.forEach((code, j) => GLYPHS[code]?.(g, cx, h0 + (j + 0.5) * slot, s * (c.cartouche ? 0.8 : 1)));
    if (c.cartouche) {
      // V10: the cartouche, an oval rope with its tie at the bottom.
      g.strokeStyle = EG.black;
      g.lineWidth = 3;
      const hh = (c.signs.length * slot) / 2 + 2;
      const my = h0 + hh - 2;
      g.beginPath();
      g.ellipse(cx, my, colW * 0.44, hh, 0, 0, Math.PI * 2);
      g.stroke();
      box(g, cx - colW * 0.4, my + hh + 1, cx + colW * 0.4, my + hh + 5, EG.black);
    }
  });
}

// ─── The Greek plaques: meanders, palmettes and the gods in relief ───

/** A running meander (greca) along a band: its key, unit by unit, between a line over and under it. */
function meander(g: G, x0: number, y0: number, w: number, h: number, bg: string, ink: string) {
  box(g, x0, y0, x0 + w, y0 + h, bg);
  const m = h * 0.16;
  const H = h - 2 * m;
  const lw = Math.max(2, h * 0.09);
  line(g, [[x0, y0 + m * 0.5], [x0 + w, y0 + m * 0.5]], lw * 0.7, ink);
  line(g, [[x0, y0 + h - m * 0.5], [x0 + w, y0 + h - m * 0.5]], lw * 0.7, ink);
  for (let x = x0; x < x0 + w - 1; x += H) {
    const t = y0 + m;
    line(g, [[x + H * 0.1, t + H], [x + H * 0.1, t + H * 0.08], [x + H * 0.9, t + H * 0.08], [x + H * 0.9, t + H * 0.7], [x + H * 0.4, t + H * 0.7], [x + H * 0.4, t + H * 0.4], [x + H * 0.62, t + H * 0.4]], lw, ink);
  }
}

/** An anthemion: a palmette of seven leaves over two volutes. */
function palmette(g: G, x: number, base: number, h: number) {
  g.fillStyle = GR.gold;
  for (let i = -3; i <= 3; i++) {
    const a = -Math.PI / 2 + i * 0.28;
    g.save();
    g.translate(x, base - h * 0.25);
    g.rotate(a + Math.PI / 2);
    g.beginPath();
    g.ellipse(0, -h * 0.36, h * 0.06, h * 0.36, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.strokeStyle = GR.gold;
  g.lineWidth = h * 0.05;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.arc(x + s * h * 0.14, base - h * 0.12, h * 0.1, 0, Math.PI * 2);
    g.stroke();
  }
}

/** A god standing, robed, frontal, with its attribute: drawn twice, its shadow and its marble (a relief's light). */
function god(g: G, id: string, x: number, base: number, h: number) {
  const draw = (dx: number, dy: number, marble: string, fold: string, gold: string) => {
    const X = x + dx;
    const B = base + dy;
    const top = B - h;
    const hr = h * 0.07;
    // Robe (a chiton to the feet), shoulders to hem.
    g.fillStyle = marble;
    g.beginPath();
    g.moveTo(X - h * 0.11, top + h * 0.19);
    g.lineTo(X + h * 0.11, top + h * 0.19);
    g.lineTo(X + h * 0.16, B - h * 0.03);
    g.lineTo(X - h * 0.16, B - h * 0.03);
    g.fill();
    disc(g, X - h * 0.05, B - h * 0.02, h * 0.03, marble);
    disc(g, X + h * 0.05, B - h * 0.02, h * 0.03, marble);
    // Neck and head.
    box(g, X - h * 0.025, top + h * 0.13, X + h * 0.025, top + h * 0.2, marble);
    disc(g, X, top + hr + h * 0.01, hr, marble);
    // Arms: right raised to the staff, left down.
    line(g, [[X + h * 0.1, top + h * 0.21], [X + h * 0.2, top + h * 0.32], [X + h * 0.24, top + h * 0.26]], h * 0.045, marble);
    line(g, [[X - h * 0.1, top + h * 0.21], [X - h * 0.15, top + h * 0.4], [X - h * 0.17, top + h * 0.5]], h * 0.045, marble);
    if (fold !== marble) {
      for (const f of [-0.08, -0.03, 0.03, 0.08]) line(g, [[X + f * h * 0.7, top + h * 0.3], [X + f * h * 1.4, B - h * 0.05]], 1.2, fold);
      line(g, [[X - h * 0.11, top + h * 0.42], [X + h * 0.11, top + h * 0.42]], 1.2, fold);
    }
    const sx = X + h * 0.24;
    const hx = X - h * 0.17;
    const hy = top + h * 0.5;
    const staff = (len = 0.92) => line(g, [[sx, B - h * 0.02], [sx, B - h * len]], h * 0.022, gold);
    switch (id) {
      case "zeus":
        staff();
        line(g, [[hx - h * 0.03, hy - h * 0.12], [hx + h * 0.03, hy - h * 0.04], [hx - h * 0.03, hy + h * 0.02], [hx + h * 0.03, hy + h * 0.1]], h * 0.03, gold);
        disc(g, X, top + h * 0.17, h * 0.045, marble); // beard
        break;
      case "hera":
        staff();
        box(g, X - hr * 0.8, top - h * 0.02, X + hr * 0.8, top + h * 0.03, gold);
        g.fillStyle = marble;
        g.beginPath();
        g.moveTo(X - hr * 1.2, top + h * 0.05);
        g.lineTo(X - h * 0.14, top + h * 0.3);
        g.lineTo(X - h * 0.1, top + h * 0.19);
        g.fill();
        break;
      case "poseidon":
        staff();
        line(g, [[sx - h * 0.06, B - h * 1.0], [sx - h * 0.06, B - h * 0.92], [sx + h * 0.06, B - h * 0.92], [sx + h * 0.06, B - h * 1.0]], h * 0.02, gold);
        line(g, [[sx, B - h * 0.92], [sx, B - h * 1.02]], h * 0.02, gold);
        disc(g, X, top + h * 0.17, h * 0.045, marble);
        break;
      case "demeter":
        for (const d of [-0.04, 0, 0.04]) {
          line(g, [[hx, hy], [hx + d * h, hy - h * 0.24]], h * 0.014, gold);
          g.fillStyle = gold;
          g.beginPath();
          g.ellipse(hx + d * h, hy - h * 0.27, h * 0.014, h * 0.04, 0, 0, Math.PI * 2);
          g.fill();
        }
        staff(0.75);
        break;
      case "atenea":
        staff();
        g.fillStyle = gold;
        g.beginPath();
        g.moveTo(sx - h * 0.02, B - h * 0.92);
        g.lineTo(sx, B - h * 1.0);
        g.lineTo(sx + h * 0.02, B - h * 0.92);
        g.fill();
        disc(g, X - h * 0.2, top + h * 0.55, h * 0.11, gold);
        disc(g, X - h * 0.2, top + h * 0.55, h * 0.07, marble);
        g.fillStyle = gold;
        g.beginPath();
        g.arc(X, top + hr + h * 0.01, hr * 1.1, Math.PI, 0);
        g.fill();
        box(g, X - h * 0.01, top - h * 0.05, X + h * 0.04, top + h * 0.01, gold);
        break;
      case "ares":
        g.fillStyle = gold;
        g.beginPath();
        g.arc(X, top + hr + h * 0.01, hr * 1.1, Math.PI, 0);
        g.fill();
        box(g, X - h * 0.04, top - h * 0.05, X + h * 0.01, top + h * 0.01, gold);
        line(g, [[sx, top + h * 0.28], [sx + h * 0.02, top + h * 0.6]], h * 0.03, gold);
        line(g, [[sx - h * 0.04, top + h * 0.3], [sx + h * 0.04, top + h * 0.3]], h * 0.02, gold);
        disc(g, X - h * 0.2, top + h * 0.55, h * 0.1, gold);
        break;
      case "apolo":
        g.strokeStyle = gold;
        g.lineWidth = h * 0.02;
        g.beginPath();
        g.moveTo(hx - h * 0.07, hy - h * 0.2);
        g.quadraticCurveTo(hx - h * 0.08, hy, hx, hy);
        g.quadraticCurveTo(hx + h * 0.08, hy, hx + h * 0.07, hy - h * 0.2);
        g.stroke();
        line(g, [[hx - h * 0.07, hy - h * 0.18], [hx + h * 0.07, hy - h * 0.18]], h * 0.015, gold);
        for (const d of [-0.025, 0, 0.025]) line(g, [[hx + d * h, hy - h * 0.18], [hx + d * h, hy - h * 0.01]], 1, gold);
        break;
      case "artemisa":
        g.strokeStyle = gold;
        g.lineWidth = h * 0.02;
        g.beginPath();
        g.arc(sx - h * 0.1, top + h * 0.45, h * 0.2, -Math.PI * 0.4, Math.PI * 0.4);
        g.stroke();
        line(g, [[sx - h * 0.1 + h * 0.2 * Math.cos(Math.PI * 0.4), top + h * 0.45 - h * 0.2 * Math.sin(Math.PI * 0.4)], [sx - h * 0.1 + h * 0.2 * Math.cos(Math.PI * 0.4), top + h * 0.45 + h * 0.2 * Math.sin(Math.PI * 0.4)]], 1, gold);
        box(g, X + h * 0.08, top + h * 0.12, X + h * 0.12, top + h * 0.34, gold);
        break;
      case "hermes":
        staff(0.8);
        g.strokeStyle = gold;
        g.lineWidth = h * 0.014;
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(sx, B - h * 0.45);
          g.bezierCurveTo(sx + s * h * 0.07, B - h * 0.55, sx - s * h * 0.07, B - h * 0.65, sx, B - h * 0.75);
          g.stroke();
        }
        line(g, [[sx - h * 0.07, B - h * 0.84], [sx, B - h * 0.8], [sx + h * 0.07, B - h * 0.84]], h * 0.02, gold);
        g.fillStyle = gold;
        g.beginPath();
        g.ellipse(X, top + h * 0.03, hr * 1.7, hr * 0.45, 0, 0, Math.PI * 2);
        g.fill();
        line(g, [[X - hr * 1.2, top], [X - hr * 1.9, top - h * 0.05]], h * 0.02, gold);
        line(g, [[X + hr * 1.2, top], [X + hr * 1.9, top - h * 0.05]], h * 0.02, gold);
        break;
      case "afrodita":
        line(g, [[sx, top + h * 0.3], [sx, top + h * 0.42]], h * 0.02, gold);
        disc(g, sx, top + h * 0.24, h * 0.06, gold);
        disc(g, sx, top + h * 0.24, h * 0.04, marble);
        g.fillStyle = marble;
        g.beginPath();
        g.moveTo(X - hr, top + h * 0.06);
        g.quadraticCurveTo(X - h * 0.12, top + h * 0.16, X - h * 0.1, top + h * 0.2);
        g.lineTo(X - hr * 0.5, top + h * 0.1);
        g.fill();
        break;
      case "hefesto":
        line(g, [[sx, top + h * 0.26], [sx, top + h * 0.5]], h * 0.025, gold);
        box(g, sx - h * 0.06, top + h * 0.22, sx + h * 0.06, top + h * 0.28, gold);
        disc(g, X, top + h * 0.17, h * 0.045, marble);
        box(g, X - h * 0.07, top + h * 0.004, X + h * 0.07, top + h * 0.035, gold);
        break;
      case "dioniso":
        staff();
        g.fillStyle = gold;
        g.beginPath();
        g.ellipse(sx, B - h * 0.95, h * 0.03, h * 0.05, 0, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.moveTo(hx - h * 0.06, hy - h * 0.06);
        g.lineTo(hx + h * 0.06, hy - h * 0.06);
        g.lineTo(hx + h * 0.03, hy + h * 0.02);
        g.lineTo(hx - h * 0.03, hy + h * 0.02);
        g.fill();
        line(g, [[hx, hy + h * 0.02], [hx, hy + h * 0.06]], h * 0.02, gold);
        disc(g, X, top + h * 0.17, h * 0.045, marble);
        for (const d of [-1, 0, 1]) disc(g, X + d * hr * 0.8, top + h * 0.01, h * 0.022, gold);
        break;
    }
  };
  draw(3, 3, GR.shade, GR.shade, GR.shade);
  draw(0, 0, GR.marble, GR.fold, GR.gold);
}

/** A Greek plaque: a meander over and under, palmettes, and its gods with their names. */
function drawGreek(g: G, x0: number, y0: number, p: Plaque) {
  const band = 26;
  box(g, x0, y0, x0 + CELL_W, y0 + CELL_H, GR.ground);
  meander(g, x0, y0, CELL_W, band, GR.band, GR.key);
  meander(g, x0, y0 + CELL_H - band, CELL_W, band, GR.band, GR.key);
  const n = p.content.length;
  const base = y0 + CELL_H - band - 6;
  const h = Math.min(170, CELL_H - 2 * band - 30);
  for (let i = 0; i <= n; i++) palmette(g, x0 + (i * CELL_W) / n + (i === 0 ? 22 : i === n ? -22 : 0), base, 60);
  p.content.forEach((id, i) => {
    const cx = x0 + ((i + 0.5) * CELL_W) / n;
    god(g, id, cx, base, h);
    const o = OLYMPIANS.find((q) => q.id === id)!;
    g.fillStyle = GR.band;
    g.font = "bold 14px serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(o.greek, cx, y0 + band + 12);
  });
}

// ─── The geometry ───

/** The way into the hall from a wall (its inner normal). */
function wallIn(wall: number): THREE.Vector3 {
  const m = wallPoint(wall, NAVE.half, 0);
  return new THREE.Vector3(HOLLOW.x - m.x, 0, HOLLOW.z - m.z).normalize();
}

class Mesher {
  readonly pos: number[] = [];
  readonly uv: number[] = [];
  readonly col: number[] = [];
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, uv?: readonly number[], colour?: THREE.Color) {
    for (const [p, k] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]] as const) {
      this.pos.push(p.x, p.y, p.z);
      if (uv) this.uv.push(uv[2 * k]!, uv[2 * k + 1]!);
      if (colour) this.col.push(colour.r, colour.g, colour.b);
    }
  }
  mesh(m: THREE.Material, name: string): THREE.Mesh {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    if (this.uv.length) geo.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.col.length) geo.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, m);
    mesh.name = name;
    return mesh;
  }
}

const V3 = (p: { x: number; y: number; z: number }) => new THREE.Vector3(p.x, p.y, p.z);

/** A box standing out of a wall: its front mapped to `front` (uv of its 4 corners), its sides to one texel. */
function plaqueBox(M: Mesher, r: WallRect, depth: number, front: readonly number[], side: readonly [number, number]) {
  const n = wallIn(r.wall);
  const at = (u: number, y: number, d: number) => V3(wallPoint(r.wall, u, y)).addScaledVector(n, d);
  const [a, b, c, d] = [at(r.u0, r.y0, depth), at(r.u1, r.y0, depth), at(r.u1, r.y1, depth), at(r.u0, r.y1, depth)];
  M.quad(a, b, c, d, front);
  const s = [side[0], side[1], side[0], side[1], side[0], side[1], side[0], side[1]];
  const [a0, b0, c0, d0] = [at(r.u0, r.y0, 0), at(r.u1, r.y0, 0), at(r.u1, r.y1, 0), at(r.u0, r.y1, 0)];
  M.quad(a0, b0, b, a, s);
  M.quad(d, c, c0, d0, s);
  M.quad(a0, a, d, d0, s);
  M.quad(b, b0, c0, c, s);
}

/**
 * The plaques and the cornice as one mesh on one atlas (null without a canvas: tests, the server). `keepOut`: what
 * stands on the walls (the residence, a floor built on a wall), left free.
 */
export function buildWallArt(keepOut: readonly WallRect[]): THREE.Mesh | null {
  if (typeof document === "undefined") return null;
  const art = wallArt(keepOut);
  const rows = Math.ceil(art.plaques.length / PER_ROW);
  const W = CELL_W * PER_ROW;
  const H = rows * CELL_H + STRIP_H;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) return null;
  art.plaques.forEach((p, i) => {
    const x0 = (i % PER_ROW) * CELL_W;
    const y0 = Math.floor(i / PER_ROW) * CELL_H;
    (p.kind === "egipcio" ? drawEgyptian : drawGreek)(g, x0, y0, p);
  });
  const sy = rows * CELL_H;
  const stripW = STRIP_UNITS * STRIP_H;
  meander(g, 0, sy, stripW, STRIP_H, GR.band, GR.key);
  // Two swatches for the plaques' sides: sandstone and marble.
  box(g, stripW, sy, stripW + 32, sy + STRIP_H, "#bfa673");
  box(g, stripW + 32, sy, stripW + 64, sy + STRIP_H, "#d9d3c6");
  const U = (px: number) => px / W;
  const Vv = (py: number) => 1 - py / H;
  const M = new Mesher();
  art.plaques.forEach((p, i) => {
    const x0 = (i % PER_ROW) * CELL_W;
    const y0 = Math.floor(i / PER_ROW) * CELL_H;
    const front = [U(x0 + 0.5), Vv(y0 + CELL_H - 0.5), U(x0 + CELL_W - 0.5), Vv(y0 + CELL_H - 0.5), U(x0 + CELL_W - 0.5), Vv(y0 + 0.5), U(x0 + 0.5), Vv(y0 + 0.5)];
    const sw = p.kind === "egipcio" ? stripW + 16 : stripW + 48;
    plaqueBox(M, p, WALL_ART.depth, front, [U(sw), Vv(sy + 16)]);
  });
  // The cornice: a strip of meander every STRIP_UNITS × its height, the last one cut.
  const unitM = WALL_ART.cornice.h;
  const len = STRIP_UNITS * unitM;
  for (const r of art.cornice)
    for (let u = r.u0; u < r.u1 - 0.01; u += len) {
      const u1 = Math.min(r.u1, u + len);
      const f = (u1 - u) / len;
      const front = [U(0), Vv(sy + STRIP_H - 0.5), U(stripW * f), Vv(sy + STRIP_H - 0.5), U(stripW * f), Vv(sy + 0.5), U(0), Vv(sy + 0.5)];
      plaqueBox(M, { ...r, u0: u, u1 }, WALL_ART.cornice.depth, front, [U(stripW + 48), Vv(sy + 16)]);
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.16, roughness: 0.9, metalness: 0.02, side: THREE.DoubleSide });
  return M.mesh(m, "nave-arte-muros");
}

/** The sun and its planets on the north face of the roof: gathered panels (ring sectors with seams between). */
export function buildSolarGroup(): THREE.Mesh {
  const S = solarGroup();
  const M = new Mesher();
  const p0 = V3(facePoint(S.face, 0, 0));
  const du = V3(facePoint(S.face, 1, 0)).sub(p0);
  const dv = V3(facePoint(S.face, 0, 1)).sub(p0);
  const n = du.clone().cross(dv).normalize();
  if (n.dot(new THREE.Vector3(HOLLOW.x, NAVE.wallTopY, HOLLOW.z).sub(p0)) < 0) n.negate();
  const at = (u: number, v: number) => V3(facePoint(S.face, u, v)).addScaledVector(n, SOLAR.depth);
  const col = new THREE.Color();
  /** A panel: the sector between radii r0–r1 and angles a0–a1 round (cu, cv), short of its seams by `seam` m. */
  const sector = (cu: number, cv: number, r0: number, r1: number, a0: number, a1: number, hex: number, seam = 0.8) => {
    col.setHex(hex);
    const g0 = r0 > 0 ? seam / 2 / r0 : 0;
    const g1 = seam / 2 / r1;
    const steps = Math.max(1, Math.ceil((a1 - a0) / (Math.PI / 20)));
    const ri = r0 > 0 ? r0 + seam / 2 : 0;
    const ro = r1 - seam / 2;
    for (let i = 0; i < steps; i++) {
      const t0 = a0 + ((a1 - a0) * i) / steps;
      const t1 = a0 + ((a1 - a0) * (i + 1)) / steps;
      const ia = Math.max(t0, a0 + g0);
      const ib = Math.min(t1, a1 - g0);
      const oa = Math.max(t0, a0 + g1);
      const ob = Math.min(t1, a1 - g1);
      const P = (r: number, a: number) => at(cu + r * Math.cos(a), cv + r * Math.sin(a));
      M.quad(P(ri, ia), P(ro, oa), P(ro, ob), P(ri, ib), undefined, col);
    }
  };
  const ring = (cu: number, cv: number, r0: number, r1: number, k: number, hex: number, seam?: number) => {
    for (let i = 0; i < k; i++) sector(cu, cv, r0, r1, (i * 2 * Math.PI) / k, ((i + 1) * 2 * Math.PI) / k, hex, seam);
  };
  // The sun: a disc of four rings of panels, and its rays.
  const { u: su, v: sv } = S.sun;
  const R = SOLAR.sunR;
  ring(su, sv, 0, R * 0.3, 6, 0xf6cf52);
  ring(su, sv, R * 0.3, R * 0.58, 12, 0xf2b632);
  ring(su, sv, R * 0.58, R * 0.82, 18, 0xf6c445);
  ring(su, sv, R * 0.82, R, 24, 0xe39a22);
  col.setHex(0xf0b030);
  for (let i = 0; i < SOLAR.rays.n; i++) {
    const a = (i * 2 * Math.PI) / SOLAR.rays.n;
    const w = Math.PI / SOLAR.rays.n / 2;
    const r1 = i % 2 ? SOLAR.rays.r1 - 6 : SOLAR.rays.r1;
    const P = (r: number, t: number) => at(su + r * Math.cos(t), sv + r * Math.sin(t));
    const tip = P(r1, a);
    M.quad(P(SOLAR.rays.r0, a - w), P(SOLAR.rays.r0, a + w), tip, tip, undefined, col);
  }
  // The orbits: dashed rings of thin panels.
  for (const o of SOLAR.orbits) {
    const k = Math.round((2 * Math.PI * o) / 16);
    for (let i = 0; i < k; i++) {
      const a0 = (i * 2 * Math.PI) / k;
      sector(su, sv, o - SOLAR.orbitW / 2, o + SOLAR.orbitW / 2, a0, a0 + ((2 * Math.PI) / k) * 0.62, 0xb59c62, 0);
    }
  }
  // The planets: a disc of panels each (a darker middle), Saturn with its ring.
  for (const p of S.planets) {
    const dark = new THREE.Color(p.colour).multiplyScalar(0.8).getHex();
    ring(p.u, p.v, 0, p.r * 0.5, 4, dark, 0.5);
    ring(p.u, p.v, p.r * 0.5, p.r, 8, p.colour, 0.5);
    if (p.ring) ring(p.u, p.v, p.r * 1.35, p.outer, 16, 0xcdb680, 0.6);
  }
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2, emissive: 0x2a2416, side: THREE.DoubleSide });
  return M.mesh(m, "nave-sol-planetas");
}
