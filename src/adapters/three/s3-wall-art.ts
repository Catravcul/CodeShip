import * as THREE from "three";
import { GATE_TUNNEL, HOLLOW, ISLE, NAVE, gateAlongWall } from "@modules/aerial-sanctuary/data/montana";
import { GATE_H_M, GATE_HALF_M, gates } from "@modules/aerial-sanctuary/data/bioma-island";
import { DOME, DOME_PER_LY, FACE_SLANT, MILKY, SGR_A, SKY, domePoint, facePoint, galaxyDome, milkyWay, type ChartPoint } from "@modules/aerial-sanctuary/data/cielo-nave";
import {
  CULTURES,
  EGYPT_GODS,
  GLYPH_PHRASES,
  MURAL_SCENES,
  OLYMPIANS,
  hallHit,
  muralDiscs,
  muralPoint,
  wallPoint,
  type ArtKind,
  type EgyptGod,
  type MuralDisc,
  type MuralScene,
  type Olympian,
} from "@modules/aerial-sanctuary/data/muros-nave";

/**
 * The art of the hall, which is all space (D2; data/muros-nave.ts, data/cielo-nave.ts, docs/design/montana-hueca.md):
 * the murals of seven cultures, round as planets, orbiting the apex where the Sun's mural is (buildMurals: one atlas, one
 * mesh); and the sky behind them from the walls' foot to the apex and the lake's bed (buildSky): the Milky Way on one
 * canvas, the stars as points. Four draw calls for all of it; no external image.
 *
 * Each figure is drawn in its own unit box (`fig`): 100 units tall, feet at 0, facing +x, so one drawing serves both
 * directions and every size; each scene at its own size (160 px tall), then laid on its planet's band.
 */

type G = CanvasRenderingContext2D;
type Pt = readonly [number, number];

// ─── Drawing helpers ───

function line(g: G, pts: readonly Pt[], w: number, colour: string) {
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
function ell(g: G, x: number, y: number, rx: number, ry: number, colour: string, rot = 0) {
  g.fillStyle = colour;
  g.beginPath();
  g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2);
  g.fill();
}
function poly(g: G, pts: readonly Pt[], colour: string, stroke?: string, w = 1) {
  g.fillStyle = colour;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = w;
    g.stroke();
  }
}
/** Draw in a figure's unit box: 100 units tall, feet at (0, 0), facing +x (dir −1 mirrors it). */
function fig(g: G, cx: number, base: number, h: number, dir: number, draw: () => void) {
  g.save();
  g.translate(cx, base);
  g.scale((dir * h) / 100, h / 100);
  draw();
  g.restore();
}
/** A small deterministic random, so each register is the same every time it is drawn. */
function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const hash = (t: string) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// Painters' colours (ours, after them): Egyptian blue, red and yellow ochre, malachite green, carbon black.
const EG = { ground: "#e8d6a6", blue: "#2e5c9e", red: "#b13a29", green: "#3c7c4b", ochre: "#d6a13c", black: "#2a2420", line: "#8a6d3f", white: "#f4efe2", gold: "#e0b040" };
const SKIN: Record<EgyptGod["skin"], string> = { negro: "#1f1b19", verde: "#3c7c4b", rojo: "#a8452c", ocre: "#d9a95a", azul: "#2e5c9e" };
// The frieze's blue ground (Verri 2009), its marble and its gilded bronze attributes.
const GR = { ground: "#3f6396", shade: "#22385a", marble: "#f1ece1", fold: "#c4bba8", gold: "#d9b45a", band: "#efe9dc", key: "#2d4a7a" };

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


// ─── Egypt: figures in the canon (head and legs in profile, shoulders frontal) ───

interface EgLook {
  skin: string;
  head: EgyptGod["head"];
  crown: EgyptGod["crown"] | "nemes" | "buitre" | "cono" | "rapada";
  holds: EgyptGod["holds"] | "nada" | "brazos-alzados" | "boomerang";
  dress: "faldellin" | "vestido" | "momia" | "leopardo";
  wig: string;
  seated?: boolean;
}

function egHead(g: G, L: EgLook) {
  const s = L.skin;
  switch (L.head) {
    case "humano":
      if (L.crown !== "rapada") poly(g, [[-9, -96], [6, -98], [8, -86], [2, -84], [2, -70], [-10, -68], [-11, -88]], L.wig);
      ell(g, 3, -86, 7, 8.5, s);
      poly(g, [[9, -88], [12, -84], [9, -83]], s);
      if (L.crown !== "rapada") poly(g, [[-9, -96], [6, -98], [9, -92], [-2, -92], [-3, -80], [-10, -76]], L.wig);
      line(g, [[5, -88], [9, -88]], 1.2, EG.black);
      disc(g, 7, -88, 1.1, EG.black);
      break;
    case "chacal":
      poly(g, [[-6, -80], [-4, -92], [-2, -104], [1, -94], [4, -104], [6, -92], [20, -86], [21, -83], [6, -80]], s);
      disc(g, 6, -89, 1.2, EG.gold);
      poly(g, [[-9, -92], [-2, -90], [-1, -70], [-10, -68]], EG.blue);
      break;
    case "halcon":
      poly(g, [[-9, -92], [-1, -90], [-1, -70], [-10, -68]], EG.blue);
      ell(g, 2, -86, 8, 8, EG.green);
      poly(g, [[9, -90], [15, -86], [12, -82], [9, -84]], EG.ochre);
      disc(g, 5, -88, 1.6, EG.black);
      line(g, [[4, -85], [3, -80]], 1.5, EG.white);
      break;
    case "ibis":
      poly(g, [[-9, -92], [-1, -90], [-1, -70], [-10, -68]], EG.blue);
      ell(g, 1, -87, 6, 6, EG.black);
      g.strokeStyle = EG.black;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(5, -88);
      g.quadraticCurveTo(20, -88, 22, -72);
      g.stroke();
      disc(g, 3, -88, 1, EG.white);
      break;
    case "cocodrilo":
      poly(g, [[-9, -92], [-1, -90], [-1, -70], [-10, -68]], EG.blue);
      poly(g, [[-5, -92], [6, -93], [24, -86], [24, -82], [4, -80], [-5, -80]], s);
      line(g, [[6, -84], [23, -84]], 0.8, EG.white);
      disc(g, 3, -90, 1.4, EG.ochre);
      break;
    case "gata":
      poly(g, [[-6, -80], [-6, -94], [-3, -102], [1, -95], [5, -102], [8, -93], [12, -86], [10, -81]], EG.black);
      disc(g, 6, -89, 1.3, EG.ochre);
      break;
    case "carnero":
      poly(g, [[-9, -92], [-1, -90], [-1, -70], [-10, -68]], EG.blue);
      poly(g, [[-4, -94], [8, -92], [15, -82], [11, -80], [-2, -80]], s);
      line(g, [[-14, -93], [-6, -97], [6, -96], [16, -99], [24, -95]], 2.2, EG.ochre);
      disc(g, 6, -89, 1.2, EG.black);
      break;
    case "escarabajo":
      poly(g, [[-9, -92], [-1, -90], [-1, -70], [-10, -68]], EG.blue);
      ell(g, 2, -88, 7, 9, EG.black);
      for (const y of [-94, -88, -82]) line(g, [[-6, y], [10, y - 2]], 0.8, EG.black);
      line(g, [[2, -97], [2, -79]], 0.8, EG.green);
      break;
  }
  // Crowns.
  const top = L.head === "chacal" || L.head === "gata" ? -102 : -96;
  switch (L.crown) {
    case "disco":
      disc(g, 1, top - 9, 8, EG.red);
      poly(g, [[7, top - 3], [10, top - 9], [9, top - 1]], EG.ochre);
      break;
    case "disco-luna":
      g.strokeStyle = EG.ochre;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(1, top - 7, 7, 0.2 * Math.PI, 0.8 * Math.PI);
      g.stroke();
      disc(g, 1, top - 8, 5, EG.ochre);
      break;
    case "doble":
      poly(g, [[-8, top + 2], [-8, top - 10], [-2, top - 10], [-2, top - 4], [8, top - 4], [8, top + 2]], EG.red);
      poly(g, [[-2, top - 4], [1, top - 22], [4, top - 23], [6, top - 4]], EG.white, EG.line, 0.6);
      line(g, [[-2, top - 9], [3, top - 14]], 1, EG.red);
      break;
    case "atef":
      poly(g, [[-4, top + 2], [-2, top - 22], [1, top - 26], [4, top - 22], [6, top + 2]], EG.white, EG.line, 0.6);
      poly(g, [[-9, top], [-6, top - 22], [-4, top]], EG.ochre);
      poly(g, [[6, top], [8, top - 22], [11, top]], EG.ochre);
      line(g, [[-12, top + 2], [14, top + 2]], 1.6, EG.ochre);
      break;
    case "cuernos-disco":
      g.strokeStyle = EG.black;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(1, top - 9, 10, 0.9 * Math.PI, 2.1 * Math.PI);
      g.stroke();
      disc(g, 1, top - 9, 7, EG.red);
      break;
    case "trono":
      poly(g, [[-5, top], [-5, top - 12], [-1, top - 12], [-1, top - 6], [6, top - 6], [6, top]], EG.blue);
      break;
    case "pluma":
      ell(g, 2, top - 8, 2.2, 9, EG.white, 0.2);
      line(g, [[0, top], [4, top - 16]], 0.6, EG.blue);
      break;
    case "nemes":
      poly(g, [[-10, -68], [-11, -92], [-4, -99], [6, -98], [9, -90], [4, -88], [3, -78], [-2, -70]], EG.gold);
      for (const y of [-94, -88, -82, -76]) line(g, [[-11, y], [2, y - 1]], 1.2, EG.blue);
      poly(g, [[6, -97], [9, -101], [9, -96]], EG.gold);
      break;
    case "buitre":
      poly(g, [[-11, -84], [-6, -98], [6, -97], [2, -90], [-4, -86]], EG.blue);
      poly(g, [[-4, -98], [-2, -118], [0, -98]], EG.white, EG.line, 0.5);
      poly(g, [[0, -98], [2, -118], [4, -98]], EG.white, EG.line, 0.5);
      break;
    case "cono":
      poly(g, [[-3, -97], [-1, -106], [3, -106], [4, -97]], EG.white);
      ell(g, -3, -95, 5, 2.5, "#7cc0a0");
      break;
  }
}

/** Standing (or on a throne) Egyptian figure, in its unit box. */
function egFigure(g: G, L: EgLook) {
  const s = L.skin;
  const y0 = L.seated ? 22 : 0; // a seated figure's feet are on its throne's step, its hips at 45 − 22
  if (L.seated) {
    // The block throne, with its feathered pattern, on a low step.
    box(g, -16, -28, 6, 0, EG.blue);
    for (let x = -14; x < 6; x += 4) box(g, x, -24, x + 2, -4, EG.white);
    box(g, -20, -2, 20, 2, EG.ochre);
  }
  g.save();
  g.translate(0, y0 * 0.4);
  if (L.dress === "momia") {
    poly(g, [[-9, -74], [9, -74], [10, L.seated ? -30 : -4], [6, L.seated ? -24 : 0], [-8, L.seated ? -24 : 0], [-10, -30]], EG.white, EG.line, 0.6);
    for (let y = -64; y < (L.seated ? -26 : -2); y += 6) line(g, [[-9, y], [9, y + 1]], 0.5, EG.line);
    if (L.seated) {
      poly(g, [[-10, -34], [14, -34], [14, -24], [-8, -24]], EG.white, EG.line, 0.6);
      poly(g, [[6, -26], [14, -26], [15, -8], [6, -8]], EG.white, EG.line, 0.6);
    }
  } else {
    const back: Pt[] = L.seated ? [[-4, -40], [14, -40], [14, -6]] : [[-2, -45], [-6, -22], [-10, -1]];
    const front: Pt[] = L.seated ? [[-2, -36], [16, -36], [17, -6]] : [[2, -45], [8, -22], [13, -1]];
    line(g, back, 5, s);
    line(g, front, 5.5, s);
    ell(g, L.seated ? 16 : -8, L.seated ? -3 : -1, 4, 1.6, s);
    ell(g, L.seated ? 19 : 15, -1, 4, 1.6, s);
    // Torso: shoulders seen from the front, waist in profile.
    poly(g, [[-12, -75], [12, -75], [6, -52], [-5, -52]], s);
    if (L.dress === "vestido") {
      poly(g, [[-9, -72], [9, -72], [11, L.seated ? -34 : -48], [L.seated ? 18 : 14, L.seated ? -30 : -2], [L.seated ? -6 : -12, L.seated ? -30 : -2], [-8, -48]], "rgba(250,246,236,0.78)", EG.line, 0.5);
      line(g, [[-6, -50], [8, -50]], 0.8, EG.red);
    } else {
      poly(g, [[-7, -55], [8, -55], [L.seated ? 16 : 14, L.seated ? -34 : -36], [-8, L.seated ? -34 : -38]], EG.white, EG.line, 0.6);
      poly(g, [[2, -54], [8, -54], [L.seated ? 14 : 12, -37]], "#e3dccb");
      box(g, -7, -57, 8, -54, EG.red);
      if (L.dress === "leopardo") {
        poly(g, [[-11, -74], [8, -73], [6, -42], [-8, -44]], EG.ochre);
        for (const [x, y] of [[-6, -68], [1, -64], [-4, -56], [3, -50], [-7, -48]] as const) disc(g, x, y, 1.4, EG.black);
      }
    }
  }
  // The broad collar (wesekh).
  for (const [r, c] of [[9, EG.green], [7, EG.red], [5, EG.blue]] as const) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(0, -76, r, 0, Math.PI);
    g.fill();
  }
  // Arms.
  const sx = 11;
  const A = (pts: Pt[]) => line(g, pts, 4, s);
  switch (L.holds) {
    case "uas":
    case "lanza":
      A([[sx, -73], [16, -60], [20, -58]]);
      A([[-sx, -73], [-13, -55], [-12, -44]]);
      line(g, [[21, L.holds === "lanza" ? -10 : 0], [21, -104]], 1.8, L.holds === "lanza" ? EG.black : EG.ochre);
      if (L.holds === "uas") {
        line(g, [[21, -104], [26, -108]], 1.8, EG.ochre);
        line(g, [[21, 0], [18, 3]], 1.4, EG.ochre);
        line(g, [[21, 0], [24, 3]], 1.4, EG.ochre);
      } else poly(g, [[19, -104], [21, -114], [23, -104]], EG.black);
      // The ankh in the hand that hangs.
      line(g, [[-12, -44], [-12, -30]], 1.6, EG.ochre);
      g.strokeStyle = EG.ochre;
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(-12, -48, 2.5, 3.5, 0, 0, Math.PI * 2);
      g.stroke();
      line(g, [[-16, -43], [-8, -43]], 1.6, EG.ochre);
      break;
    case "anj":
      A([[sx, -73], [18, -62], [24, -66]]);
      A([[-sx, -73], [-13, -55], [-12, -44]]);
      line(g, [[24, -66], [24, -56]], 1.6, EG.ochre);
      g.strokeStyle = EG.ochre;
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(24, -70, 2.5, 3.5, 0, 0, Math.PI * 2);
      g.stroke();
      line(g, [[20, -65], [28, -65]], 1.6, EG.ochre);
      break;
    case "paleta":
      A([[sx, -73], [18, -62], [24, -64]]);
      A([[-sx, -73], [6, -60], [20, -62]]);
      box(g, 18, -70, 30, -66, EG.white);
      disc(g, 21, -68, 1, EG.red);
      disc(g, 25, -68, 1, EG.black);
      line(g, [[24, -63], [30, -76]], 1, EG.black);
      break;
    case "cetro-flagelo":
      A([[sx, -73], [6, -62], [-2, -64]]);
      A([[-sx, -73], [-4, -60], [4, -62]]);
      g.strokeStyle = EG.blue;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(4, -50);
      g.lineTo(4, -78);
      g.arc(8, -78, 4, Math.PI, 0);
      g.stroke();
      line(g, [[-4, -52], [-4, -74], [-10, -82]], 1.6, EG.ochre);
      for (const d of [-1, 1, 3]) line(g, [[-10, -82], [-12 + d, -72]], 1, EG.red);
      break;
    case "sistro":
      A([[sx, -73], [18, -64], [24, -70]]);
      A([[-sx, -73], [-13, -55], [-12, -44]]);
      line(g, [[24, -70], [24, -78]], 1.6, EG.ochre);
      g.strokeStyle = EG.ochre;
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(24, -84, 4, 6, 0, 0, Math.PI * 2);
      g.stroke();
      for (const y of [-86, -82]) line(g, [[20, y], [28, y]], 0.8, EG.ochre);
      break;
    case "brazos-alzados":
      A([[sx, -73], [18, -82], [20, -90]]);
      A([[-sx, -73], [8, -80], [14, -90]]);
      break;
    case "boomerang":
      A([[sx, -73], [18, -86], [16, -96]]);
      A([[-sx, -73], [6, -64], [18, -62]]);
      line(g, [[16, -96], [22, -104], [28, -102]], 2.4, EG.ochre);
      break;
    default:
      A([[sx, -73], [18, -62], [22, -62]]);
      A([[-sx, -73], [-13, -55], [-12, -44]]);
  }
  egHead(g, L);
  g.restore();
}

const godLook = (d: EgyptGod, seated = false): EgLook => ({ skin: SKIN[d.skin], head: d.head, crown: d.crown, holds: d.holds, dress: d.id === "osiris" ? "momia" : ["isis", "hathor", "maat", "bastet"].includes(d.id) ? "vestido" : "faldellin", wig: EG.blue, seated });
const HUMANS: Record<string, EgLook> = {
  difunto: { skin: SKIN.rojo, head: "humano", crown: "ninguna", holds: "brazos-alzados", dress: "faldellin", wig: EG.black },
  noble: { skin: SKIN.rojo, head: "humano", crown: "ninguna", holds: "boomerang", dress: "faldellin", wig: EG.black },
  faraon: { skin: SKIN.rojo, head: "humano", crown: "nemes", holds: "brazos-alzados", dress: "faldellin", wig: EG.black },
  sacerdote: { skin: SKIN.rojo, head: "humano", crown: "rapada", holds: "brazos-alzados", dress: "leopardo", wig: EG.black },
  reina: { skin: SKIN.ocre, head: "humano", crown: "buitre", holds: "brazos-alzados", dress: "vestido", wig: EG.black },
  esposa: { skin: SKIN.ocre, head: "humano", crown: "cono", holds: "brazos-alzados", dress: "vestido", wig: EG.black },
};

/** The props and creatures of the Egyptian scenes, in the same unit box (100 tall). */
const EG_PROPS: Record<string, (g: G) => void> = {
  balanza: (g) => {
    box(g, -2, -80, 2, 0, EG.ochre);
    box(g, -10, -3, 10, 0, EG.ochre);
    line(g, [[-26, -80], [26, -80]], 2.4, EG.ochre);
    for (const x of [-24, 24]) {
      line(g, [[x, -80], [x - 7, -52]], 0.7, EG.black);
      line(g, [[x, -80], [x + 7, -52]], 0.7, EG.black);
      poly(g, [[x - 9, -52], [x + 9, -52], [x + 5, -48], [x - 5, -48]], EG.ochre);
    }
    ell(g, -24, -56, 3, 4, EG.red); // the heart (ib)
    ell(g, 24, -60, 1.6, 7, EG.white, 0.3); // Maat's feather
    // The baboon of Thoth on the post.
    ell(g, 0, -88, 6, 7, EG.green);
    disc(g, 3, -95, 4, EG.green);
  },
  ammit: (g) => {
    poly(g, [[-26, -14], [-22, -34], [-4, -38], [10, -36], [14, -24], [12, 0], [6, 0], [4, -14], [-14, -14], [-16, 0], [-22, 0]], "#b88c3a");
    ell(g, -16, -26, 12, 11, "#8a6a8a");
    poly(g, [[8, -38], [12, -48], [30, -44], [30, -38], [12, -32]], EG.green);
    for (const x of [-8, -2, 4]) line(g, [[x, -36], [x - 2, -28]], 1.2, EG.black);
    disc(g, 14, -44, 1.3, EG.ochre);
  },
  momia: (g) => {
    poly(g, [[-8, -92], [8, -92], [11, -60], [8, 0], [-8, 0], [-10, -60]], EG.white, EG.line, 0.6);
    for (let y = -82; y < 0; y += 6) line(g, [[-9, y], [9, y + 1.5]], 0.6, EG.line);
    ell(g, 2, -88, 7, 8, EG.gold);
    poly(g, [[-9, -96], [8, -98], [8, -76], [-10, -74]], EG.blue);
    ell(g, 3, -88, 6, 7, EG.gold);
  },
  mesa: (g) => {
    box(g, -3, -30, 3, 0, EG.ochre);
    box(g, -14, -34, 14, -30, EG.ochre);
    for (const [x, c] of [[-9, EG.ochre], [-3, EG.red], [3, EG.ochre], [9, EG.green]] as const) ell(g, x, -38, 3, 4, c);
    ell(g, 0, -46, 9, 3, EG.red);
    for (const x of [-6, 0, 6]) {
      line(g, [[x, -48], [x * 1.4, -62]], 0.8, EG.green);
      poly(g, [[x * 1.4 - 3, -62], [x * 1.4, -70], [x * 1.4 + 3, -62]], EG.blue);
    }
  },
  senet: (g) => {
    box(g, -22, -30, 22, -20, EG.ochre);
    for (let i = 0; i < 10; i++) box(g, -21 + i * 4.2, -29, -18 + i * 4.2, -27, i % 2 ? EG.black : EG.white);
    for (const x of [-16, -6, 8]) poly(g, [[x - 2, -30], [x, -38], [x + 2, -30]], EG.blue);
    box(g, -18, -20, -15, 0, EG.ochre);
    box(g, 15, -20, 18, 0, EG.ochre);
  },
  barca: (g) => {
    // Ra's day barque: a papyrus boat with its cabin, Ra on board with his disc.
    g.fillStyle = EG.ochre;
    g.beginPath();
    g.moveTo(-60, -40);
    g.quadraticCurveTo(-50, -6, 0, -8);
    g.quadraticCurveTo(50, -6, 60, -40);
    g.quadraticCurveTo(40, -18, 0, -20);
    g.quadraticCurveTo(-40, -18, -60, -40);
    g.fill();
    for (let x = -40; x <= 40; x += 8) line(g, [[x, -19], [x, -10]], 0.8, EG.red);
    box(g, -30, -36, -12, -20, EG.blue);
    g.save();
    g.translate(8, -20);
    g.scale(0.62, 0.62);
    egFigure(g, godLook(EGYPT_GODS.find((d) => d.id === "ra")!, true));
    g.restore();
    line(g, [[48, -34], [40, -20]], 1.6, EG.black);
  },
  apofis: (g) => {
    const pts: Pt[] = [];
    for (let i = 0; i <= 24; i++) pts.push([-50 + i * 4, -12 + Math.sin(i * 0.9) * 8]);
    line(g, pts, 6, "#6f5a3a");
    line(g, pts, 2, EG.ochre);
    ell(g, 50, -14, 6, 4, "#6f5a3a");
    for (const x of [-30, -6, 18]) poly(g, [[x, -18], [x + 2, -34], [x + 4, -18]], EG.white, EG.black, 0.5);
  },
  aves: (g) => {
    for (const x of [-24, -12, 0, 12]) {
      line(g, [[x, 0], [x + 2, -60]], 1, EG.green);
      poly(g, [[x - 5, -60], [x + 2, -72], [x + 9, -60]], EG.green);
    }
    for (const [x, y] of [[-20, -84], [-2, -92], [16, -80], [6, -70]] as const) {
      ell(g, x, y, 5, 2.5, EG.blue);
      poly(g, [[x - 2, y], [x + 2, y - 8], [x + 4, y]], EG.ochre);
      disc(g, x + 5, y - 1, 1.6, EG.green);
    }
  },
  gato: (g) => {
    line(g, [[0, 0], [0, -40]], 1.2, EG.green);
    ell(g, 0, -46, 8, 5, EG.ochre);
    disc(g, 8, -52, 4, EG.ochre);
    poly(g, [[6, -55], [7, -60], [9, -56]], EG.ochre);
    poly(g, [[9, -56], [11, -60], [11, -55]], EG.ochre);
    for (let x = -6; x < 8; x += 3) line(g, [[x, -49], [x + 1, -43]], 0.6, EG.black);
    line(g, [[-8, -45], [-14, -54]], 1.4, EG.ochre);
  },
  arado: (g) => {
    for (const x of [6, 18]) {
      ell(g, x, -26, 11, 8, x > 10 ? EG.white : EG.red);
      for (const l of [-6, 6]) line(g, [[x + l, -22], [x + l, 0]], 2.2, EG.black);
      disc(g, x + 12, -30, 4, x > 10 ? EG.white : EG.red);
      line(g, [[x + 11, -34], [x + 14, -40]], 1, EG.black);
    }
    line(g, [[-20, -4], [4, -30]], 1.6, EG.ochre);
    line(g, [[-20, -4], [-26, -24]], 1.6, EG.ochre);
  },
  palmera: (g) => {
    line(g, [[0, 0], [2, -78]], 3, "#8a5a2a");
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.1 + (i * 0.8) / 6);
      line(g, [[2, -78], [2 - Math.cos(a) * 20, -78 - Math.sin(a) * 12 + 6]], 2, EG.green);
    }
    for (const x of [-3, 2, 6]) disc(g, x, -74, 2, EG.red);
  },
};

/** The weight of a token on the register (how much width it takes). */
const WIDE: Record<string, number> = { barca: 2.6, apofis: 1.6, arado: 1.4, balanza: 1.2, ammit: 1.1, vaca: 1.4, jinete: 1.6, elefante: 1.8, ciervo: 1.5, jaguar: 1.6, coyote: 1.3, feitian: 1.6, apsara: 1.5, "jinete-dh": 1.5, peplo: 1.2 };

/** A register's figures laid out over its width: centres and slot widths. */
function layout(figs: readonly string[], x0: number, w: number) {
  const ws = figs.map((f) => WIDE[f] ?? 1);
  const sum = ws.reduce((a, b) => a + b, 0);
  let x = x0;
  return figs.map((f, i) => {
    const sw = (w * ws[i]!) / sum;
    const c = x + sw / 2;
    x += sw;
    return { f, c, sw };
  });
}

/** A column of signs (Gardiner's list) going down from y, k signs of side s. */
function glyphColumn(g: G, cx: number, y: number, s: number, signs: readonly string[]) {
  signs.forEach((code, j) => GLYPHS[code]?.(g, cx, y + (j + 0.5) * s, s));
}
let glyphCursor = 0;
/** The next `n` signs of the real phrases, in order, round and round (every phrase is written somewhere). */
function nextSigns(n: number): string[] {
  const all = GLYPH_PHRASES.flatMap((p) => p.signs);
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(all[(glyphCursor + i) % all.length]!);
  glyphCursor = (glyphCursor + n) % all.length;
  return out;
}

/** An Egyptian register: a frieze of blocks, the sky, a line of text, the scene with columns of signs, the ground. */
function drawEgyptian(g: G, x0: number, y0: number, w: number, h: number, sc: MuralScene) {
  box(g, x0, y0, x0 + w, y0 + h, EG.ground);
  const cols = [EG.blue, EG.red, EG.green, EG.ochre];
  for (let i = 0; i * 10 < w; i++) box(g, x0 + i * 10, y0, x0 + i * 10 + 8, y0 + 6, cols[i % 4]!);
  box(g, x0, y0 + 7, x0 + w, y0 + 10, EG.blue);
  // A line of text under the sky, sign after sign.
  const s = 13;
  const n = Math.floor((w - 8) / s);
  nextSigns(n).forEach((code, i) => GLYPHS[code]?.(g, x0 + 4 + (i + 0.5) * s, y0 + 18, s));
  box(g, x0, y0 + 26, x0 + w, y0 + 27, EG.line);
  const base = y0 + h - 8;
  box(g, x0, base, x0 + w, base + 2, EG.black);
  box(g, x0, base + 2, x0 + w, y0 + h, EG.red);
  const H = 96;
  const slots = layout(sc.figures, x0 + 4, w - 8);
  slots.forEach(({ f, c, sw }, i) => {
    // Columns of signs between the figures (the captions of the scene), on alternate gaps.
    if (i > 0) {
      const gx = c - sw / 2;
      box(g, gx - 0.5, y0 + 30, gx + 0.5, base - 2, EG.line);
      glyphColumn(g, gx + 7, y0 + 30, 12, nextSigns(Math.floor((base - y0 - 34) / 12)));
    }
    const god = EGYPT_GODS.find((d) => d.id === f);
    // Everyone faces the scene's middle god (as in the vignettes): the left half faces right.
    const dir = c < x0 + w / 2 ? 1 : -1;
    const cx = c + (i > 0 ? 6 : 0);
    if (god) fig(g, cx, base, H * (god.id === "osiris" ? 0.92 : 1), dir, () => egFigure(g, godLook(god, god.id === "osiris")));
    else if (HUMANS[f]) fig(g, cx, base, H * 0.94, dir, () => egFigure(g, HUMANS[f]!));
    else if (EG_PROPS[f]) fig(g, cx, base, H * (f === "barca" ? 1.1 : 0.9), dir, () => EG_PROPS[f]!(g));
  });
}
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


// ─── Greece: the Parthenon's frieze, gods seated on their stools, the procession ───

interface Ink {
  m: string; // marble
  f: string; // folds
  a: string; // gilded bronze attributes
}

/** A god of the east frieze, seated, turned the way its group looks, in its unit box (its head at ~−82). */
function olympian(g: G, o: Olympian, k: Ink) {
  const M = k.m;
  // The seat: a stool (diphros) or Zeus's throne with its back and arm.
  if (o.seat === "trono") {
    box(g, -22, -40, 8, -36, M);
    box(g, -22, -36, -19, 0, M);
    box(g, 5, -36, 8, 0, M);
    box(g, -24, -76, -20, -36, M);
    line(g, [[-24, -56], [-6, -56]], 2.4, M);
  } else {
    box(g, -18, -38, 8, -34, M);
    for (const x of [-16, 4]) line(g, [[x, -34], [x + (x < 0 ? -2 : 2), 0]], 2.2, M);
  }
  // Legs: thighs on the seat, shins down to the feet.
  const knee: Pt = o.id === "ares" ? [14, -46] : [16, -40];
  const foot: Pt = o.id === "ares" ? [12, -2] : [22, -2];
  line(g, [[-6, -40], knee, foot], 8, M);
  line(g, [[-4, -38], [knee[0] - 4, knee[1] + 3], [foot[0] - 8, foot[1]]], 6, M);
  ell(g, foot[0] + 3, -2, 5, 2, M);
  // Torso, a little turned: from the hips to the shoulders.
  const lean = o.id === "dioniso" ? -6 : o.id === "zeus" ? -3 : 0;
  poly(g, [[-10, -40], [4, -40], [8 + lean, -70], [-8 + lean, -72]], M);
  // Dress.
  const F = (pts: Pt[]) => line(g, pts, 0.9, k.f);
  switch (o.dress) {
    case "himation":
      // The mantle over the lap and one shoulder, its folds falling to the shins.
      poly(g, [[-12, -36], [knee[0] + 3, knee[1] - 3], [foot[0] + 2, -8], [foot[0] - 12, -6], [-6, -26]], M);
      for (let i = 0; i < 5; i++) F([[-8 + i * 5, -36], [foot[0] - 12 + i * 3, -8]]);
      poly(g, [[-10, -44], [6 + lean, -70], [-2 + lean, -72], [-12, -50]], M);
      F([[-8, -46], [4 + lean, -68]]);
      F([[-6, -42], [7 + lean, -64]]);
      break;
    case "chiton":
    case "peplo":
      // A fine chiton (many thin folds) or a heavy peplos with its overfold at the waist.
      poly(g, [[-12, -38], [knee[0] + 4, knee[1] - 2], [foot[0] + 3, -4], [foot[0] - 14, -4], [-8, -24]], M);
      for (let i = 0; i < (o.dress === "chiton" ? 9 : 5); i++) F([[-10 + i * (o.dress === "chiton" ? 3 : 5), -38], [foot[0] - 14 + i * 2, -5]]);
      for (let i = 0; i < 6; i++) F([[-8 + lean + i * 3, -70], [-8 + i * 2.6, -42]]);
      if (o.dress === "peplo") line(g, [[-10, -52], [6 + lean, -54]], 1.4, k.f);
      if (o.id === "artemisa") poly(g, [[4 + lean, -70], [10 + lean, -66], [8 + lean, -62]], k.f); // the slipping sleeve
      break;
    case "egida":
      poly(g, [[-12, -38], [knee[0] + 4, knee[1] - 2], [foot[0] + 3, -4], [foot[0] - 14, -4], [-8, -24]], M);
      for (let i = 0; i < 5; i++) F([[-10 + i * 5, -38], [foot[0] - 14 + i * 2, -5]]);
      // The aegis on her lap: its scales and the snakes at its edge.
      ell(g, 4, -42, 12, 5, k.a);
      for (let x = -6; x <= 14; x += 4) disc(g, x, -42, 1.2, k.f);
      for (const x of [-6, 2, 10]) line(g, [[x, -38], [x + 2, -34], [x, -32]], 0.9, k.a);
      break;
    case "clamide":
      poly(g, [[-10, -70], [-4, -72], [-14, -38], [-18, -40]], M); // the short cloak behind
      F([[-12, -66], [-16, -42]]);
      break;
    case "desnudo":
      poly(g, [[-14, -38], [knee[0] - 2, knee[1] + 2], [knee[0] - 8, knee[1] + 8], [-10, -30]], M); // a mantle on the seat
      F([[-12, -36], [knee[0] - 6, knee[1] + 4]]);
      line(g, [[-6, -60], [2, -60]], 0.6, k.f); // the chest
      break;
  }
  // Neck and head (in profile), the hair after each god.
  box(g, -3 + lean, -78, 3 + lean, -70, M);
  const hx = 1 + lean;
  const hy = -84;
  ell(g, hx, hy, 7, 8, M);
  poly(g, [[hx + 6, hy - 1], [hx + 9, hy + 3], [hx + 6, hy + 3]], M); // the nose
  const H = (c: string) => c;
  switch (o.hair) {
    case "rizos":
      for (const [dx, dy] of [[-5, -6], [-1, -8], [3, -7], [-6, -2], [-6, 2]] as const) disc(g, hx + dx, hy + dy, 2.4, H(k.f));
      break;
    case "corto":
      g.fillStyle = k.f;
      g.beginPath();
      g.arc(hx - 1, hy - 1, 7.4, Math.PI * 0.95, Math.PI * 1.9);
      g.fill();
      break;
    case "largo":
      g.fillStyle = k.f;
      g.beginPath();
      g.arc(hx - 1, hy - 1, 7.6, Math.PI * 0.9, Math.PI * 1.9);
      g.fill();
      poly(g, [[hx - 8, hy], [hx - 3, hy], [hx - 4, hy + 16], [hx - 10, hy + 14]], k.f);
      line(g, [[hx - 7, hy - 6], [hx + 5, hy - 8]], 1, k.a); // a fillet
      break;
    case "moño":
      g.fillStyle = k.f;
      g.beginPath();
      g.arc(hx - 1, hy - 1, 7.4, Math.PI * 0.95, Math.PI * 1.9);
      g.fill();
      disc(g, hx - 7, hy - 3, 3.4, k.f);
      break;
    case "velo":
      poly(g, [[hx - 9, hy + 18], [hx - 9, hy - 6], [hx - 2, hy - 10], [hx + 5, hy - 8], [hx - 3, hy - 4], [hx - 4, hy + 18]], k.f);
      break;
    case "corona-hiedra":
      for (const dx of [-6, -2, 2, 5]) ell(g, hx + dx, hy - 7, 2.2, 1.4, k.a, dx * 0.2);
      g.fillStyle = k.f;
      g.beginPath();
      g.arc(hx - 1, hy - 1, 7.4, Math.PI * 0.95, Math.PI * 1.85);
      g.fill();
      break;
    default:
      break;
  }
  if (o.beard) poly(g, [[hx - 2, hy + 4], [hx + 7, hy + 3], [hx + 4, hy + 13], [hx - 2, hy + 9]], k.f);
  // Arms and attributes: each god its own gesture.
  const sh: Pt = [6 + lean, -68];
  const A = (pts: Pt[]) => line(g, [sh, ...pts], 4, M);
  switch (o.id) {
    case "hermes":
      A([[12, -54], [16, -46]]);
      ell(g, 16, -46, 8, 2.4, k.a); // the petasos on his knee
      ell(g, foot[0] + 2, -6, 5, 4, k.a); // travelling boots
      break;
    case "dioniso":
      line(g, [[-6 + lean, -68], [-20, -66]], 4, M); // his arm on Hermes's shoulder
      A([[12, -58], [18, -64]]);
      line(g, [[18, -20], [18, -98]], 1.6, k.a);
      ell(g, 18, -100, 3, 5, k.a); // the thyrsus's pine cone
      break;
    case "demeter":
      A([[8, -78], [hx + 6, hy + 6]]); // her hand at her chin
      line(g, [[-14, -2], [-8, -96]], 2.2, k.a); // the long torch
      poly(g, [[-11, -96], [-8, -106], [-5, -96]], k.a);
      break;
    case "ares":
      A([[14, -54], [12, -46]]); // the hands clasping the knee
      line(g, [[-4, -68], [6, -50], [12, -46]], 3.4, M);
      line(g, [[-18, -2], [-12, -100]], 1.4, k.a); // the spear
      break;
    case "hera":
      A([[14, -78], [hx + 10, hy - 8]]); // unveiling: the veil held out from the face
      poly(g, [[hx + 9, hy - 9], [hx + 14, hy - 4], [hx + 6, hy + 10]], k.f);
      break;
    case "zeus":
      A([[14, -58], [18, -62]]);
      line(g, [[20, -2], [18, -104]], 2, k.a); // the sceptre
      disc(g, 18, -106, 2.4, k.a);
      break;
    case "atenea":
      A([[14, -56], [20, -52]]);
      ell(g, 22, -54, 5, 4, k.a); // the helmet in her hand
      poly(g, [[22, -58], [24, -64], [26, -58]], k.a);
      break;
    case "hefesto":
      line(g, [[-14, -2], [-12, -64]], 1.8, k.a); // his crutch under the arm
      line(g, [[-16, -64], [-8, -64]], 2, k.a);
      A([[12, -56], [18, -58]]);
      box(g, 16, -64, 24, -60, k.a); // the hammer's head
      break;
    case "poseidon":
      A([[14, -60], [18, -66]]);
      line(g, [[20, -2], [18, -104]], 1.6, k.a);
      line(g, [[13, -104], [13, -110], [23, -110], [23, -104]], 1.4, k.a);
      line(g, [[18, -110], [18, -114]], 1.4, k.a);
      break;
    case "apolo":
      A([[12, -56], [18, -60]]);
      line(g, [[18, -60], [24, -80]], 1, k.a); // the laurel branch
      for (let i = 0; i < 4; i++) ell(g, 19 + i * 1.6, -64 - i * 4, 1.6, 0.9, k.a, -0.8);
      break;
    case "artemisa":
      A([[10, -72], [6 + lean, -66]]); // pulling up her sleeve
      g.strokeStyle = k.a;
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(-14, -50, 12, -Math.PI * 0.45, Math.PI * 0.45); // the bow
      g.stroke();
      break;
    case "afrodita":
      A([[14, -62], [16, -68]]);
      // Eros standing at her knee, holding the parasol over her.
      fig(g, 26, -2, 40, 1, () => {
        line(g, [[0, 0], [0, -60]], 8, M);
        disc(g, 0, -76, 9, M);
        line(g, [[0, -50], [-14, -60], [-24, -40]], 4, M);
        poly(g, [[-30, -40], [-12, -66], [-4, -40]], M);
      });
      line(g, [[16, -68], [6, -118]], 1.2, k.a);
      g.fillStyle = k.a;
      g.beginPath();
      g.arc(6, -116, 14, Math.PI, 0);
      g.fill();
      break;
  }
}

/** The other figures of the procession, in the same unit box. */
function greekFigure(g: G, f: string, k: Ink) {
  const M = k.m;
  const F = (pts: Pt[]) => line(g, pts, 0.9, k.f);
  const standing = (dress = true) => {
    line(g, [[-2, -46], [-4, 0]], 6, M);
    line(g, [[2, -46], [6, 0]], 6, M);
    poly(g, [[-8, -46], [6, -46], [8, -76], [-8, -76]], M);
    if (dress) {
      poly(g, [[-10, -70], [8, -70], [12, -2], [-12, -2]], M);
      for (let i = 0; i < 6; i++) F([[-8 + i * 3.2, -66], [-10 + i * 4, -3]]);
      line(g, [[-9, -54], [9, -54]], 1.4, k.f);
    }
    box(g, -2, -84, 3, -76, M);
    ell(g, 1, -90, 6.5, 7.5, M);
    poly(g, [[6, -91], [9, -87], [6, -87]], M);
  };
  switch (f) {
    case "doncella":
      standing();
      disc(g, -5, -94, 3, k.f);
      line(g, [[6, -72], [12, -56], [16, -50]], 3.6, M);
      poly(g, [[13, -52], [21, -52], [19, -40], [15, -40]], k.a); // the jug (oinochoe)
      break;
    case "portador":
      standing();
      line(g, [[6, -72], [8, -94]], 3.6, M);
      ell(g, 4, -104, 9, 10, k.a); // a hydria on the shoulder
      break;
    case "peplo":
      // The man (archon or priest) and the child folding the peplos between them.
      fig(g, -14, 0, 100, 1, () => standing());
      fig(g, 16, 0, 70, -1, () => standing(false));
      box(g, -8, -62, 12, -50, M);
      for (let x = -6; x < 12; x += 4) F([[x, -62], [x, -50]]);
      line(g, [[-6, -70], [-4, -60]], 3.6, M);
      break;
    case "jinete": {
      // A horse rearing, its rider leaning back: the north and west friezes.
      poly(g, [[-34, -40], [-20, -56], [14, -58], [30, -72], [40, -78], [44, -70], [34, -60], [26, -42], [-20, -36]], M);
      line(g, [[22, -44], [34, -26], [38, -32]], 4, M);
      line(g, [[16, -46], [26, -30], [24, -20]], 4, M);
      line(g, [[-22, -40], [-28, -14], [-30, 0]], 4.4, M);
      line(g, [[-16, -38], [-14, -14], [-10, 0]], 4.4, M);
      line(g, [[-34, -48], [-46, -30]], 3, k.f); // the tail
      for (let i = 0; i < 4; i++) F([[30 + i * 2, -74], [24 + i * 2, -62]]); // the mane
      disc(g, 40, -75, 1.2, k.f);
      // Rider.
      line(g, [[-4, -60], [6, -48], [4, -34]], 4.4, M);
      poly(g, [[-8, -58], [2, -60], [-4, -86], [-12, -84]], M);
      ell(g, -6, -94, 6, 7, M);
      poly(g, [[-12, -84], [-4, -86], [-16, -66]], k.f); // the chlamys flying
      line(g, [[-6, -80], [10, -72], [30, -70]], 2.4, M); // the reins
      break;
    }
    case "vaca":
      poly(g, [[-30, -30], [-26, -54], [16, -56], [28, -60], [36, -50], [30, -40], [18, -32], [-24, -26]], M);
      for (const x of [-24, -16, 10, 18]) line(g, [[x, -30], [x, 0]], 4.4, M);
      line(g, [[30, -60], [26, -70], [34, -72]], 1.6, k.f);
      line(g, [[-30, -46], [-36, -20]], 2, k.f);
      break;
  }
}

/** A Greek register: a meander over and under on the blue ground, the figures in relief, the gods' names. */
function drawGreek(g: G, x0: number, y0: number, w: number, h: number, sc: MuralScene) {
  const band = 14;
  box(g, x0, y0, x0 + w, y0 + h, GR.ground);
  meander(g, x0, y0, w, band, GR.band, GR.key);
  box(g, x0, y0 + h - 6, x0 + w, y0 + h, GR.band);
  const base = y0 + h - 8;
  const slots = layout(sc.figures, x0 + 6, w - 12);
  const god = (f: string) => OLYMPIANS.find((o) => o.id === f);
  for (const pass of [0, 1]) {
    // The relief: its shadow first (down and right), then its marble.
    const k: Ink = pass ? { m: GR.marble, f: GR.fold, a: GR.gold } : { m: GR.shade, f: GR.shade, a: GR.shade };
    const d = pass ? 0 : 2.5;
    for (const { f, c } of slots) {
      const o = god(f);
      if (o) fig(g, c + d, base + d, 118, o.faces, () => olympian(g, o, k));
      else fig(g, c + d, base + d, f === "jinete" || f === "vaca" ? 104 : 108, f === "jinete" || f === "vaca" ? 1 : c < x0 + w / 2 ? 1 : -1, () => greekFigure(g, f, k));
    }
  }
  g.fillStyle = GR.band;
  g.font = "bold 10px serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (const { f, c } of slots) {
    const o = god(f);
    if (o) g.fillText(o.greek, c + o.faces * 34, y0 + band + 8);
  }
}

// ─── A person in profile, shared by the Mesoamerican and Buddhist murals (each culture dresses it) ───

interface Person {
  skin: string;
  outline: string;
  cloth: string;
  pose: "pie" | "camina" | "sentado" | "loto" | "rodillas" | "vuela" | "tribhanga";
  arms: "abajo" | "frente" | "arriba" | "pecho" | "meditar" | "rezar" | "alas";
}
function person(g: G, p: Person) {
  const { skin: s, outline: o } = p;
  const L = (pts: Pt[], w: number, c = s) => {
    line(g, pts, w + 1.6, o);
    line(g, pts, w, c);
  };
  let hip: Pt = [0, -46];
  let sh: Pt = [2, -74];
  if (p.pose === "loto") {
    hip = [0, -14];
    sh = [0, -46];
    ell(g, 0, -8, 24, 8, p.cloth);
    line(g, [[-20, -8], [20, -8]], 1, o);
  } else if (p.pose === "sentado") {
    hip = [-4, -30];
    sh = [-2, -60];
    L([[-4, -30], [14, -30], [16, -2]], 6);
  } else if (p.pose === "rodillas") {
    hip = [-4, -24];
    sh = [0, -54];
    L([[-4, -24], [10, -8], [-10, -2]], 6);
  } else if (p.pose === "vuela") {
    hip = [-14, -60];
    sh = [12, -66];
    L([[-14, -60], [-30, -50], [-44, -60]], 5);
    L([[-14, -60], [-24, -70], [-40, -76]], 5);
  } else {
    const st = p.pose === "camina" ? 10 : 4;
    L([[-1, -46], [-st, 0]], 6);
    L([[1, -46], [st + (p.pose === "tribhanga" ? -2 : 2), 0]], 6);
    if (p.pose === "tribhanga") hip = [3, -46];
  }
  // Torso.
  poly(g, [[hip[0] - 6, hip[1]], [hip[0] + 6, hip[1]], [sh[0] + 9, sh[1]], [sh[0] - 9, sh[1]]], s, o, 0.8);
  // Arms.
  const A = (pts: Pt[]) => L([sh, ...pts], 4);
  switch (p.arms) {
    case "frente":
      A([[sh[0] + 12, sh[1] + 12], [sh[0] + 22, sh[1] + 8]]);
      break;
    case "arriba":
      A([[sh[0] + 10, sh[1] - 10], [sh[0] + 14, sh[1] - 24]]);
      break;
    case "pecho":
      A([[sh[0] + 10, sh[1] + 16], [sh[0] + 4, sh[1] + 10]]);
      break;
    case "meditar":
      line(g, [[sh[0] - 9, sh[1] + 2], [-12, hip[1] - 4], [0, hip[1] + 2]], 4, s);
      line(g, [[sh[0] + 9, sh[1] + 2], [12, hip[1] - 4], [0, hip[1] + 2]], 4, s);
      break;
    case "rezar":
      A([[sh[0] + 12, sh[1] + 10], [sh[0] + 14, sh[1] - 2]]);
      break;
    case "alas":
      A([[sh[0] + 14, sh[1] - 4], [sh[0] + 26, sh[1] - 12]]);
      break;
    default:
      A([[sh[0] + 4, sh[1] + 16], [sh[0] + 4, sh[1] + 28]]);
  }
  // Head.
  ell(g, sh[0] + 2, sh[1] - 12, 7, 8, s);
  g.strokeStyle = o;
  g.lineWidth = 0.8;
  g.beginPath();
  g.ellipse(sh[0] + 2, sh[1] - 12, 7, 8, 0, 0, Math.PI * 2);
  g.stroke();
  poly(g, [[sh[0] + 8, sh[1] - 14], [sh[0] + 11, sh[1] - 9], [sh[0] + 8, sh[1] - 8]], s);
  disc(g, sh[0] + 5, sh[1] - 14, 1, o);
  return { sh, hip };
}

// ─── Maya: Bonampak (blue ground, red outlines, white capes, quetzal plumes) ───

const MY = { ground: "#3f8fae", band: "#a33a24", skin: "#b0603a", line: "#3a1a10", white: "#f2ecdc", green: "#2f8a55", jaguar: "#d9a640", ochre: "#d7a24a" };
const MAYA: Record<string, (g: G) => void> = {
  "noble-maya": (g) => {
    const { sh } = person(g, { skin: MY.skin, outline: MY.line, cloth: MY.white, pose: "pie", arms: "frente" });
    poly(g, [[sh[0] - 10, sh[1]], [sh[0] + 10, sh[1]], [12, -20], [-12, -18]], MY.white, MY.line, 0.8); // the white cape
    // The tall headdress of quetzal plumes, curving back.
    for (let i = 0; i < 5; i++) {
      g.strokeStyle = MY.green;
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(sh[0], sh[1] - 20);
      g.quadraticCurveTo(sh[0] + 4 - i * 6, sh[1] - 50, sh[0] - 14 - i * 6, sh[1] - 34 + i * 4);
      g.stroke();
    }
    box(g, sh[0] - 4, sh[1] - 24, sh[0] + 8, sh[1] - 18, MY.jaguar);
    line(g, [[sh[0] + 22, sh[1] + 8], [sh[0] + 22, 0]], 1.6, MY.line); // a staff
  },
  maraca: (g) => {
    const { sh } = person(g, { skin: MY.skin, outline: MY.line, cloth: MY.white, pose: "camina", arms: "arriba" });
    disc(g, sh[0] + 14, sh[1] - 26, 4, MY.ochre);
    disc(g, sh[0] - 6, sh[1] - 26, 4, MY.ochre);
    box(g, -8, -50, 8, -36, MY.white);
  },
  tambor: (g) => {
    person(g, { skin: MY.skin, outline: MY.line, cloth: MY.white, pose: "pie", arms: "frente" });
    box(g, 18, -50, 30, 0, MY.jaguar);
    for (const [x, y] of [[21, -40], [26, -30], [22, -18], [27, -8]] as const) disc(g, x, y, 1.6, MY.line);
    box(g, 17, -52, 31, -50, MY.line);
  },
  tortuga: (g) => {
    const { sh } = person(g, { skin: MY.skin, outline: MY.line, cloth: MY.white, pose: "camina", arms: "frente" });
    ell(g, sh[0] + 18, sh[1] + 10, 8, 6, "#6b8a3a");
    line(g, [[sh[0] + 26, sh[1] + 2], [sh[0] + 30, sh[1] - 8]], 1.4, MY.white); // the antler
  },
  trompeta: (g) => {
    const { sh } = person(g, { skin: MY.skin, outline: MY.line, cloth: MY.white, pose: "pie", arms: "frente" });
    line(g, [[sh[0] + 8, sh[1] - 10], [sh[0] + 46, sh[1] + 6]], 2.4, MY.ochre);
    ell(g, sh[0] + 46, sh[1] + 6, 2, 4, MY.ochre);
  },
  guerrero: (g) => {
    const { sh } = person(g, { skin: MY.skin, outline: MY.line, cloth: MY.white, pose: "camina", arms: "arriba" });
    line(g, [[sh[0] + 14, sh[1] + 30], [sh[0] + 16, sh[1] - 40]], 1.8, MY.line);
    poly(g, [[sh[0] + 13, sh[1] - 40], [sh[0] + 16, sh[1] - 50], [sh[0] + 19, sh[1] - 40]], MY.white);
    // A jaguar helmet and tunic.
    ell(g, sh[0] + 1, sh[1] - 20, 9, 6, MY.jaguar);
    poly(g, [[-8, -46], [8, -46], [10, -70], [-8, -72]], MY.jaguar);
    for (const [x, y] of [[-3, -66], [3, -58], [-4, -52], [5, -68]] as const) disc(g, x, y, 1.4, MY.line);
  },
  cautivo: (g) => {
    person(g, { skin: "#c88a6a", outline: MY.line, cloth: MY.white, pose: "rodillas", arms: "rezar" });
    for (const y of [-56, -50, -44]) disc(g, 15, y, 1.2, "#b81e1e"); // the blood of the hands (Room 2)
  },
  danzante: (g) => {
    const { sh } = person(g, { skin: MY.skin, outline: MY.line, cloth: MY.white, pose: "camina", arms: "alas" });
    // The great back-rack of feathers.
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.55 + (i * 0.9) / 8);
      line(g, [[sh[0] - 6, sh[1] + 6], [sh[0] - 6 + Math.cos(a) * 42, sh[1] + 6 - Math.sin(a) * 42]], 3, i % 2 ? MY.green : "#d24a2c");
    }
    box(g, -8, -50, 8, -38, MY.white);
  },
  glifos: (g) => {
    // The Initial Series' glyph blocks, in two rows: rounded squares with a head or a sign in each (ours, after them).
    const r = rng(42);
    for (let row = 0; row < 2; row++)
      for (let i = -9; i < 9; i++) {
        const x = i * 22 + 2;
        const y = -84 + row * 40;
        g.fillStyle = MY.white;
        g.strokeStyle = MY.line;
        g.lineWidth = 1.4;
        g.beginPath();
        g.roundRect(x, y, 18, 32, 6);
        g.fill();
        g.stroke();
        disc(g, x + 9, y + 12, 5, r() > 0.5 ? MY.band : MY.ochre);
        for (let k = 0; k < 3; k++) disc(g, x + 4 + k * 5, y + 25, 1.6, MY.line);
        line(g, [[x + 4, y + 4], [x + 14, y + 4]], 1, MY.line);
      }
  },
};

function drawMaya(g: G, x0: number, y0: number, w: number, h: number, sc: MuralScene) {
  box(g, x0, y0, x0 + w, y0 + h, MY.ground);
  box(g, x0, y0, x0 + w, y0 + 8, MY.band);
  box(g, x0, y0 + h - 10, x0 + w, y0 + h, MY.band);
  for (let x = x0; x < x0 + w; x += 16) line(g, [[x, y0 + h - 4], [x + 4, y0 + h - 8], [x + 8, y0 + h - 4], [x + 12, y0 + h - 8]], 1.2, MY.ochre);
  const base = y0 + h - 12;
  const slots = layout(sc.figures, x0 + 6, w - 12);
  for (const { f, c } of slots) fig(g, f === "glifos" ? x0 + w / 2 : c, base, f === "glifos" ? 120 : 96, c < x0 + w / 2 || f === "glifos" ? 1 : -1, () => MAYA[f]?.(g));
}

// ─── Teotihuacan: red grounds in several reds, green and yellow ───

const TE = { ground: "#b2392b", dark: "#7a2219", light: "#e0846a", green: "#3e8a5a", yellow: "#e3b24c", blue: "#3a7fb0", white: "#f1e6d2", line: "#4a140e" };
const TEO: Record<string, (g: G) => void> = {
  diosa: (g) => {
    // The Great Goddess: frontal, a bird mask and a tree growing from her headdress, water and seeds from her hands.
    poly(g, [[-16, -60], [16, -60], [20, 0], [-20, 0]], TE.green, TE.line, 1);
    for (let y = -50; y < 0; y += 10) line(g, [[-18, y], [18, y]], 1, TE.yellow);
    box(g, -12, -80, 12, -60, TE.yellow);
    box(g, -6, -74, 6, -66, TE.line);
    poly(g, [[-26, -96], [26, -96], [16, -80], [-16, -80]], TE.green);
    line(g, [[0, -96], [0, -130]], 4, TE.yellow);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        line(g, [[0, -104 - i * 9], [s * (16 + i * 4), -118 - i * 6]], 2, TE.yellow);
        disc(g, s * (16 + i * 4), -118 - i * 6, 3, i % 2 ? TE.white : TE.light);
      }
    for (const s of [-1, 1]) {
      line(g, [[s * 16, -56], [s * 30, -44]], 4, TE.light);
      for (let k = 0; k < 4; k++) disc(g, s * (30 + k * 2), -38 + k * 9, 2, TE.blue);
    }
  },
  "sacerdote-teo": (g) => {
    const { sh } = person(g, { skin: TE.light, outline: TE.line, cloth: TE.green, pose: "camina", arms: "frente" });
    poly(g, [[sh[0] - 10, sh[1] - 18], [sh[0] + 10, sh[1] - 22], [sh[0] + 4, sh[1] - 40], [sh[0] - 14, sh[1] - 34]], TE.green);
    // His speech scroll, flowering.
    g.strokeStyle = TE.white;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(sh[0] + 10, sh[1] - 10);
    g.bezierCurveTo(sh[0] + 26, sh[1] - 20, sh[0] + 26, sh[1] - 2, sh[0] + 18, sh[1] - 6);
    g.stroke();
    for (let k = 0; k < 4; k++) disc(g, sh[0] + 24 + k, sh[1] + 12 + k * 8, 1.8, TE.blue);
  },
  jugador: (g) => {
    const { sh } = person(g, { skin: TE.light, outline: TE.line, cloth: TE.white, pose: "camina", arms: "frente" });
    line(g, [[sh[0] + 22, sh[1] + 8], [sh[0] + 34, sh[1] + 40]], 1.6, TE.yellow);
    disc(g, sh[0] + 40, -4, 3, TE.white);
  },
  nadador: (g) => {
    // A swimmer in a river of the Tlalocan.
    for (let k = 0; k < 3; k++) {
      const pts: Pt[] = [];
      for (let i = 0; i <= 20; i++) pts.push([-50 + i * 5, -18 - k * 5 + Math.sin(i * 0.8 + k) * 3]);
      line(g, pts, 3, TE.blue);
    }
    fig(g, 0, -12, 60, 1, () => person(g, { skin: TE.light, outline: TE.line, cloth: TE.white, pose: "vuela", arms: "alas" }));
  },
  mariposa: (g) => {
    for (const s of [-1, 1]) {
      ell(g, s * 9, -66, 9, 7, TE.yellow, s * 0.4);
      ell(g, s * 7, -54, 6, 5, TE.light, -s * 0.4);
    }
    line(g, [[0, -72], [0, -50]], 2, TE.line);
  },
  jaguar: (g) => {
    // A jaguar with its feather headdress, its body a net, blowing a conch shell (the Palace of the Jaguars).
    poly(g, [[-40, -40], [-36, -58], [10, -60], [22, -58], [34, -66], [44, -56], [36, -44], [20, -38], [-34, -34]], TE.yellow, TE.line, 1);
    for (let x = -34; x < 20; x += 8) line(g, [[x, -58], [x + 8, -36]], 1, TE.line);
    for (let x = -30; x < 24; x += 8) line(g, [[x, -36], [x + 8, -58]], 1, TE.line);
    for (const x of [-32, -22, 8, 18]) line(g, [[x, -36], [x, -2]], 5, TE.yellow);
    line(g, [[-40, -44], [-52, -20], [-46, -10]], 3, TE.yellow);
    for (let i = 0; i < 5; i++) line(g, [[30, -64], [22 + i * 6, -88]], 2.4, TE.green);
    ell(g, 54, -52, 10, 6, TE.white);
    for (let i = 0; i < 3; i++) disc(g, 64 + i * 5, -58 - i * 4, 2, TE.blue);
  },
  coyote: (g) => {
    poly(g, [[-34, -36], [-30, -52], [16, -54], [28, -62], [38, -54], [28, -46], [18, -38], [-28, -32]], TE.light, TE.line, 1);
    poly(g, [[24, -60], [26, -70], [30, -62]], TE.light);
    for (const x of [-26, -16, 6, 14]) line(g, [[x, -34], [x, -2]], 4, TE.light);
    line(g, [[-34, -44], [-46, -30]], 3, TE.light);
    for (let i = 0; i < 3; i++) disc(g, 44 + i * 5, -52 + i * 4, 1.6, TE.blue);
  },
  tlaloc: (g) => {
    // Tláloc: goggled eyes, fangs, a headdress; water and seeds falling from his hands.
    poly(g, [[-18, -64], [18, -64], [22, 0], [-22, 0]], TE.blue, TE.line, 1);
    box(g, -16, -96, 16, -64, TE.light);
    for (const s of [-1, 1]) {
      g.strokeStyle = TE.white;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(s * 7, -84, 5, 0, Math.PI * 2);
      g.stroke();
    }
    for (const x of [-6, -2, 2, 6]) poly(g, [[x - 1.5, -72], [x, -66], [x + 1.5, -72]], TE.white);
    poly(g, [[-26, -112], [26, -112], [18, -96], [-18, -96]], TE.green);
    for (const s of [-1, 1]) {
      line(g, [[s * 18, -56], [s * 34, -40]], 4, TE.light);
      for (let k = 0; k < 5; k++) {
        line(g, [[s * (34 + k * 2), -36 + k * 8], [s * (34 + k * 2), -30 + k * 8]], 3, TE.blue);
        disc(g, s * (40 + k * 2), -32 + k * 8, 1.4, TE.yellow);
      }
    }
  },
};

function drawTeotihuacan(g: G, x0: number, y0: number, w: number, h: number, sc: MuralScene) {
  box(g, x0, y0, x0 + w, y0 + h, TE.ground);
  const net = sc.id === "coyotes";
  if (net) for (let x = x0; x < x0 + w; x += 20) {
    line(g, [[x, y0], [x + 40, y0 + h]], 1.4, TE.dark);
    line(g, [[x + 40, y0], [x, y0 + h]], 1.4, TE.dark);
  }
  // The borders: interlaced bands of green and yellow, with eyes (Tepantitla's frame).
  for (const y of [y0, y0 + h - 10]) {
    box(g, x0, y, x0 + w, y + 10, TE.dark);
    for (let x = x0 + 6; x < x0 + w; x += 18) {
      ell(g, x, y + 5, 6, 3.4, TE.green);
      disc(g, x, y + 5, 1.6, TE.yellow);
    }
  }
  const base = y0 + h - 12;
  for (const { f, c } of layout(sc.figures, x0 + 6, w - 12)) fig(g, c, base, f === "diosa" || f === "tlaloc" ? 100 : 92, c < x0 + w / 2 ? 1 : -1, () => TEO[f]?.(g));
}

// ─── China Song: the Qingming scroll (ink and light colour on silk), a section a register ───

// Silk, ink and the scroll's light mineral colours (ours, after it).
const QM = { silk: "#dccaa0", silkDark: "#c9b484", mount: "#5e4126", ink: "#3a2c20", water: "#a7b39a", ripple: "#7f8f78", roof: "#6f7a78", wood: "#8a6a48", wall: "#e6d8b6", green: "#6f8a5a", blue: "#6a8aa0", ochre: "#b8935a", white: "#efe6cf", red: "#a5432e", brick: "#9a8a70" };

/** A person of the scroll, in its unit box: a robe, a head and a hat (a black futou or a straw one). */
function songPerson(g: G, robe: string, hat: "futou" | "paja", act: "pie" | "camina" | "carga" | "tira" | "azada" = "pie") {
  const lean = act === "tira" ? 16 : act === "carga" ? 4 : 0;
  const st = act === "camina" || act === "tira" ? 12 : 5;
  line(g, [[0, -40], [-st, 0]], 6, QM.ink);
  line(g, [[0, -40], [st, 0]], 6, QM.ink);
  poly(g, [[-12, -34], [12, -34], [8 + lean, -78], [-8 + lean, -78]], robe, QM.ink, 1.4);
  const hx = lean * 1.2;
  disc(g, hx, -88, 9, "#e9c9a0");
  g.strokeStyle = QM.ink;
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(hx, -88, 9, 0, Math.PI * 2);
  g.stroke();
  if (hat === "futou") box(g, hx - 8, -102, hx + 8, -94, QM.ink);
  else poly(g, [[hx - 16, -94], [hx + 16, -94], [hx, -108]], QM.ochre, QM.ink, 1);
  if (act === "carga") {
    // The shoulder pole with a basket at each end.
    line(g, [[-40, -80], [40, -80]], 3, QM.wood);
    for (const x of [-36, 36]) {
      line(g, [[x, -80], [x - 6, -56]], 1, QM.ink);
      line(g, [[x, -80], [x + 6, -56]], 1, QM.ink);
      poly(g, [[x - 10, -56], [x + 10, -56], [x + 7, -40], [x - 7, -40]], QM.ochre, QM.ink, 1);
    }
  } else if (act === "tira") line(g, [[10 + lean, -70], [-120, -40]], 1.4, QM.ink); // the tow rope
  else if (act === "azada") line(g, [[10, -70], [34, -20], [40, -24]], 3, QM.wood);
  else line(g, [[8, -70], [16, -50]], 4, robe);
}

function quadruped(g: G, body: string, len: number, hump: boolean) {
  for (const x of [-len * 0.4, -len * 0.25, len * 0.25, len * 0.4]) line(g, [[x, -30], [x, 0]], 5, QM.ink);
  ell(g, 0, -40, len / 2, 14, body);
  if (hump) {
    ell(g, -len * 0.15, -56, 14, 12, body);
    ell(g, len * 0.15, -56, 14, 12, body);
    line(g, [[len * 0.45, -44], [len * 0.6, -74], [len * 0.72, -78]], 8, body);
  } else {
    line(g, [[len * 0.42, -46], [len * 0.56, -62]], 9, body);
    ell(g, len * 0.6, -64, 10, 6, body);
    line(g, [[len * 0.55, -68], [len * 0.52, -82]], 3, body); // the ears
  }
  g.strokeStyle = QM.ink;
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(0, -40, len / 2, 14, 0, 0, Math.PI * 2);
  g.stroke();
}

/** A building of the city: a platform, posts, plastered walls and a tiled roof with upturned eaves; a tavern's banner. */
function songBuilding(g: G, w: number, banner: boolean) {
  box(g, -w / 2, -10, w / 2, 0, QM.brick);
  box(g, -w / 2 + 6, -56, w / 2 - 6, -10, QM.wall);
  for (let x = -w / 2 + 6; x <= w / 2 - 6; x += (w - 12) / 4) line(g, [[x, -56], [x, -10]], 3, QM.wood);
  box(g, -w / 2 + 14, -34, -w / 2 + 34, -14, QM.ink); // an open front
  poly(g, [[-w / 2 - 12, -54], [w / 2 + 12, -54], [w / 2 - 6, -78], [-w / 2 + 6, -78]], QM.roof, QM.ink, 1.4);
  line(g, [[-w / 2 - 12, -54], [-w / 2 - 18, -60]], 2, QM.ink);
  line(g, [[w / 2 + 12, -54], [w / 2 + 18, -60]], 2, QM.ink);
  for (let x = -w / 2; x < w / 2; x += 6) line(g, [[x, -55], [x + 8, -77]], 0.6, "#555e5c");
  if (banner) {
    line(g, [[w / 2 + 4, -10], [w / 2 + 4, -100]], 2.4, QM.wood);
    poly(g, [[w / 2 + 4, -100], [w / 2 + 24, -100], [w / 2 + 24, -66], [w / 2 + 4, -70]], QM.white, QM.ink, 1);
    for (let k = 0; k < 3; k++) box(g, w / 2 + 10, -94 + k * 9, w / 2 + 18, -90 + k * 9, QM.red);
  }
}

const SONG: Record<string, (g: G) => void> = {
  campesino: (g) => songPerson(g, QM.white, "paja", "azada"),
  porteador: (g) => songPerson(g, QM.ochre, "paja", "carga"),
  sirgador: (g) => songPerson(g, QM.white, "paja", "tira"),
  gente: (g) => {
    g.save();
    g.scale(0.6, 0.6);
    g.translate(-50, 0);
    songPerson(g, QM.blue, "futou", "camina");
    g.translate(50, 0);
    songPerson(g, QM.white, "paja");
    g.translate(50, 0);
    songPerson(g, QM.ochre, "futou", "camina");
    g.restore();
  },
  burro: (g) => {
    g.save();
    g.scale(0.6, 0.6);
    quadruped(g, "#8f8678", 70, false);
    for (const x of [-14, 14]) box(g, x - 10, -66, x + 10, -48, QM.ochre); // the panniers
    g.restore();
  },
  camello: (g) => {
    quadruped(g, "#b99a6e", 80, true);
    box(g, -16, -76, 16, -64, QM.red); // the load
  },
  silla: (g) => {
    g.save();
    g.scale(0.6, 0.6);
    g.translate(-40, 0);
    songPerson(g, QM.white, "paja", "camina");
    g.translate(80, 0);
    songPerson(g, QM.white, "paja", "camina");
    g.restore();
    line(g, [[-40, -50], [40, -50]], 2.4, QM.wood);
    box(g, -16, -74, 16, -40, QM.red);
    poly(g, [[-20, -74], [20, -74], [0, -88]], QM.roof, QM.ink, 1);
  },
  carro: (g) => {
    g.save();
    g.scale(0.6, 0.6);
    g.translate(60, 0);
    quadruped(g, "#6f5a44", 76, false);
    g.restore();
    line(g, [[-50, -40], [30, -34]], 2.4, QM.wood);
    box(g, -60, -62, -10, -36, QM.wood);
    poly(g, [[-66, -62], [-4, -62], [-14, -78], [-56, -78]], QM.ochre, QM.ink, 1);
    for (const x of [-48, -22]) {
      g.strokeStyle = QM.ink;
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(x, -14, 13, 0, Math.PI * 2);
      g.stroke();
    }
  },
  "jinete-song": (g) => {
    g.save();
    g.scale(0.8, 0.8);
    quadruped(g, "#efe8d8", 76, false);
    g.translate(-2, -46);
    g.scale(0.7, 0.7);
    songPerson(g, QM.red, "futou");
    g.restore();
  },
  arbol: (g) => {
    // Early spring: «trees have not yet leafed out».
    line(g, [[0, 0], [2, -60], [-2, -96]], 7, QM.ink);
    const r = rng(7);
    for (let i = 0; i < 9; i++) {
      const y = -40 - i * 6;
      const d = i % 2 ? 1 : -1;
      line(g, [[0, y], [d * (14 + r() * 16), y - 14 - r() * 10], [d * (20 + r() * 18), y - 24]], 1.4, QM.ink);
    }
  },
  sauce: (g) => {
    line(g, [[0, 0], [-4, -50], [4, -90]], 8, QM.ink);
    for (let i = 0; i < 16; i++) {
      const x = -36 + i * 5;
      line(g, [[0, -88], [x, -92], [x + 2, -40 - (i % 3) * 8]], 1.2, QM.green);
    }
  },
  barco: (g) => {
    poly(g, [[-80, -24], [80, -24], [70, 0], [-66, 0]], QM.wood, QM.ink, 1.6);
    g.fillStyle = QM.ochre;
    g.beginPath();
    g.moveTo(-50, -24);
    g.quadraticCurveTo(-10, -66, 40, -24);
    g.fill();
    g.strokeStyle = QM.ink;
    g.lineWidth = 1.2;
    g.stroke();
    line(g, [[50, -24], [52, -100]], 2.4, QM.wood);
  },
  tienda: (g) => songBuilding(g, 120, true),
  puerta: (g) => {
    // The city gate: a battered brick base with its arched way, a wooden tower and a double roof.
    poly(g, [[-70, 0], [70, 0], [60, -50], [-60, -50]], QM.brick, QM.ink, 1.6);
    g.fillStyle = QM.ink;
    g.beginPath();
    g.moveTo(-14, 0);
    g.lineTo(-14, -26);
    g.arc(0, -26, 14, Math.PI, 0);
    g.lineTo(14, 0);
    g.fill();
    box(g, -44, -76, 44, -50, QM.wall);
    for (let x = -44; x <= 44; x += 22) line(g, [[x, -76], [x, -50]], 3, QM.red);
    poly(g, [[-60, -74], [60, -74], [40, -90], [-40, -90]], QM.roof, QM.ink, 1.4);
    poly(g, [[-46, -88], [46, -88], [28, -104], [-28, -104]], QM.roof, QM.ink, 1.4);
  },
};
const SONG_SIZE: Record<string, number> = { tienda: 1.6, puerta: 1.9, arbol: 1.2, sauce: 1.1, barco: 1.1, camello: 1, carro: 1, "jinete-song": 1 };

function drawSong(g: G, x0: number, y0: number, w: number, h: number, sc: MuralScene) {
  // The silk, darkened a little with age, and the mount's edges.
  box(g, x0, y0, x0 + w, y0 + h, QM.silk);
  const r = rng(hash(sc.id));
  for (let i = 0; i < 40; i++) ell(g, x0 + r() * w, y0 + r() * h, 20 + r() * 40, 4 + r() * 6, "rgba(160,130,80,0.08)");
  box(g, x0, y0, x0 + w, y0 + 5, QM.mount);
  box(g, x0, y0 + h - 5, x0 + w, y0 + h, QM.mount);
  const river = sc.id === "qm-rio" || sc.id === "qm-puente";
  const bank = river ? y0 + h * 0.58 : y0 + h - 14;
  // Distant hills and mist in the upper part (the countryside), a road on the ground.
  if (sc.id === "qm-afueras")
    for (let k = 0; k < 4; k++) {
      const cx = x0 + (k + 0.5) * (w / 4);
      poly(g, [[cx - 70, y0 + 60], [cx - 20, y0 + 26], [cx + 30, y0 + 40], [cx + 80, y0 + 60]], "rgba(110,138,90,0.35)");
    }
  box(g, x0, bank - 2, x0 + w, bank + 1, QM.silkDark);
  if (river) {
    box(g, x0, bank + 1, x0 + w, y0 + h - 5, QM.water);
    for (let i = 0; i < 60; i++) {
      const x = x0 + r() * w;
      const y = bank + 6 + r() * (y0 + h - bank - 14);
      line(g, [[x, y], [x + 6, y - 2], [x + 12, y]], 1, QM.ripple);
    }
  }
  if (sc.id === "qm-puente") {
    // The Rainbow Bridge: a timber arch of interlocking beams over the river, crowded; under it a boat lowers its mast.
    const cx = x0 + w * 0.55;
    const span = Math.min(w * 0.7, 420);
    const top = y0 + 34;
    const foot = bank + 4;
    for (let k = 0; k < 9; k++) {
      g.strokeStyle = k % 2 ? QM.wood : "#6a4e34";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx - span / 2 + k * 2, foot);
      g.quadraticCurveTo(cx, top - 40 + k * 3, cx + span / 2 - k * 2, foot);
      g.stroke();
    }
    // The deck's railings and the crowd on it, looking down at the boat.
    for (let i = 0; i < 22; i++) {
      const t = (i + 0.5) / 22;
      const x = cx - span / 2 + t * span;
      const y = foot + (top - 18 - foot) * (1 - (2 * t - 1) ** 2);
      fig(g, x, y, 26, i % 2 ? 1 : -1, () => songPerson(g, [QM.white, QM.blue, QM.ochre, QM.red][i % 4]!, i % 3 ? "paja" : "futou", "pie"));
    }
    // The boat, sideways to the current, its mast coming down; a rope let down from the bridge.
    fig(g, cx - span * 0.32, y0 + h - 12, 70, 1, () => {
      SONG.barco!(g);
      line(g, [[50, -24], [110, -70]], 3, QM.wood);
    });
    line(g, [[cx - span * 0.12, top + 8], [cx - span * 0.2, y0 + h - 44]], 1.2, QM.ink);
    // Stalls at the bridge's ends.
    fig(g, x0 + 40, bank, 46, 1, () => songBuilding(g, 80, false));
    fig(g, x0 + w - 40, bank, 46, -1, () => songBuilding(g, 80, true));
    return;
  }
  for (const { f, c } of layout(sc.figures, x0 + 8, w - 16)) {
    const water = river && f === "barco";
    const base = water ? y0 + h - 12 : bank;
    const size = (SONG_SIZE[f] ?? 0.8) * (river ? 60 : 72);
    fig(g, c, base, size, c < x0 + w / 2 ? -1 : 1, () => SONG[f]?.(g));
  }
}

// ─── Ajanta and Dunhuang: the Buddhist murals ───

const AJ = { ground: "#5a3a22", green: "#4f6a36", skin: "#b9774a", pale: "#e0b78a", line: "#2a160c", gold: "#e2b54a", red: "#9a2e1e", blue: "#3a5e9a", white: "#efe4cc" };
const DH = { ground: "#2f7a72", earth: "#8a3a26", skin: "#e8c8a0", line: "#3a2418", blue: "#3a66a8", green: "#3f9a6a", red: "#c0482e", white: "#f2ead8", gold: "#e0b24a", brown: "#6a3a22" };

/** A halo and a crown or the ushnisha over a head at (x, y). */
function halo(g: G, x: number, y: number, r: number, c: string, ring: string) {
  disc(g, x, y, r, c);
  g.strokeStyle = ring;
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
}
function buddha(g: G, robe: string, skin: string, ink: string, gold: string, teach: boolean, haloC: string) {
  halo(g, 0, -60, 22, haloC, gold);
  halo(g, 0, -30, 34, "rgba(255,255,255,0.08)", gold);
  const { sh } = person(g, { skin, outline: ink, cloth: robe, pose: "loto", arms: teach ? "pecho" : "meditar" });
  poly(g, [[-12, -14], [12, -14], [10, sh[1]], [-10, sh[1]]], robe, ink, 0.8);
  if (teach) line(g, [[sh[0] + 9, sh[1] + 2], [6, -30], [2, -36]], 4, skin);
  else line(g, [[-12, -18], [12, -18]], 4, skin);
  disc(g, sh[0] + 2, sh[1] - 21, 4, ink); // the ushnisha
  ell(g, sh[0] + 2, sh[1] - 16, 7.5, 4, ink);
}

const AJANTA: Record<string, (g: G) => void> = {
  padmapani: (g) => {
    halo(g, 3, -88, 13, AJ.green, AJ.gold);
    const { sh } = person(g, { skin: AJ.skin, outline: AJ.line, cloth: AJ.red, pose: "tribhanga", arms: "frente" });
    poly(g, [[-8, -46], [10, -46], [12, -28], [-10, -28]], AJ.red, AJ.line, 0.6);
    line(g, [[sh[0] - 8, sh[1]], [8, -46]], 1, AJ.white); // the sacred thread
    // His tall jewelled crown and the blue lotus in his hand.
    poly(g, [[sh[0] - 6, sh[1] - 18], [sh[0] + 10, sh[1] - 18], [sh[0] + 6, sh[1] - 36], [sh[0] + 2, sh[1] - 40], [sh[0] - 2, sh[1] - 36]], AJ.gold, AJ.line, 0.6);
    for (const dx of [-2, 2, 6]) disc(g, sh[0] + dx, sh[1] - 26, 1.4, AJ.red);
    line(g, [[sh[0] + 22, sh[1] + 8], [sh[0] + 28, sh[1] - 20]], 1, AJ.green);
    for (let i = 0; i < 5; i++) ell(g, sh[0] + 28 + (i - 2) * 2, sh[1] - 24, 1.6, 5, AJ.blue, (i - 2) * 0.4);
  },
  dama: (g) => {
    const { sh } = person(g, { skin: AJ.pale, outline: AJ.line, cloth: AJ.blue, pose: "tribhanga", arms: "arriba" });
    poly(g, [[-8, -46], [10, -46], [12, -4], [-12, -4]], "rgba(58,94,154,0.7)", AJ.line, 0.5);
    disc(g, sh[0] - 6, sh[1] - 14, 4, AJ.line);
    for (const dx of [-4, 0, 4]) disc(g, sh[0] + dx, sh[1] + 4, 1.4, AJ.gold);
    line(g, [[sh[0] + 14, sh[1] - 24], [sh[0] + 22, sh[1] - 36]], 1, AJ.white); // a fly-whisk
  },
  loto: (g) => {
    for (let i = -3; i <= 3; i++) {
      line(g, [[i * 8, 0], [i * 9, -30 - Math.abs(i) * 4]], 1, AJ.green);
      for (let k = 0; k < 5; k++) ell(g, i * 9 + (k - 2) * 2, -34 - Math.abs(i) * 4, 1.8, 6, k % 2 ? AJ.white : "#d88aa0", (k - 2) * 0.4);
    }
    for (const x of [-20, 6, 22]) ell(g, x, -6, 9, 3, AJ.green);
  },
  devoto: (g) => person(g, { skin: AJ.skin, outline: AJ.line, cloth: AJ.white, pose: "rodillas", arms: "rezar" }),
  buda: (g) => buddha(g, "#c46a2a", AJ.pale, AJ.line, AJ.gold, false, AJ.green),
  "buda-ensenando": (g) => buddha(g, "#b84a2a", AJ.pale, AJ.line, AJ.gold, true, AJ.blue),
  rey: (g) => {
    box(g, -16, -30, 16, -26, AJ.gold);
    const { sh } = person(g, { skin: AJ.skin, outline: AJ.line, cloth: AJ.red, pose: "sentado", arms: "frente" });
    poly(g, [[sh[0] - 6, sh[1] - 18], [sh[0] + 10, sh[1] - 18], [sh[0] + 2, sh[1] - 34]], AJ.gold, AJ.line, 0.6);
  },
  elefante: (g) => {
    // The white elephant of six tusks (Chaddanta).
    ell(g, -4, -40, 32, 20, AJ.white);
    for (const x of [-24, -12, 8, 18]) line(g, [[x, -30], [x, 0]], 8, AJ.white);
    ell(g, 28, -48, 14, 12, AJ.white);
    line(g, [[38, -44], [44, -20], [40, -8]], 6, AJ.white);
    for (let k = 0; k < 3; k++) line(g, [[34, -40 + k * 2], [52, -36 + k * 4]], 1.6, "#fff8e8");
    disc(g, 30, -52, 1.6, AJ.line);
    ell(g, 18, -50, 6, 10, "#e8dcc4");
  },
  apsara: (g) => {
    const { sh } = person(g, { skin: AJ.pale, outline: AJ.line, cloth: AJ.red, pose: "vuela", arms: "alas" });
    poly(g, [[sh[0] - 4, sh[1] - 18], [sh[0] + 8, sh[1] - 18], [sh[0] + 2, sh[1] - 28]], AJ.gold);
    for (let i = 0; i < 3; i++) ell(g, -40 + i * 14, -86 - i * 3, 8, 3, i % 2 ? AJ.blue : AJ.white, 0.2);
  },
};

const DUNHUANG: Record<string, (g: G) => void> = {
  feitian: (g) => {
    // A flying apsara: her long ribbons streaming behind her (feitian).
    for (const [c, k] of [[DH.red, 0], [DH.blue, 1], [DH.green, 2]] as const) {
      g.strokeStyle = c;
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(8, -66);
      g.bezierCurveTo(-20, -90 - k * 6, -40, -50 + k * 6, -70, -76 + k * 8);
      g.stroke();
    }
    const { sh } = person(g, { skin: DH.skin, outline: DH.line, cloth: DH.red, pose: "vuela", arms: "alas" });
    disc(g, sh[0] + 28, sh[1] - 14, 3.4, DH.white); // a flower in her hand
    disc(g, sh[0] - 2, sh[1] - 20, 3, DH.line);
  },
  "mil-budas": (g) => {
    // The thousand Buddhas: rows of small seated Buddhas, the colours of their haloes and robes turning.
    const cols = [DH.blue, DH.green, DH.red, DH.brown];
    for (let row = 0; row < 4; row++)
      for (let i = -24; i < 24; i++) {
        const x = i * 13 + 6;
        const y = -6 - row * 26;
        const c = cols[(i + row * 3 + 40) % 4]!;
        disc(g, x, y - 16, 6, c);
        ell(g, x, y - 4, 6, 5, cols[(i + row * 3 + 42) % 4]!);
        disc(g, x, y - 15, 2.6, DH.skin);
      }
  },
  ciervo: (g) => {
    // The deer of nine colours: white, with spots of colour.
    poly(g, [[-30, -40], [-26, -54], [16, -56], [26, -66], [34, -60], [26, -48], [20, -38], [-24, -34]], DH.white, DH.line, 0.8);
    for (const x of [-24, -16, 10, 18]) line(g, [[x, -36], [x + (x < 0 ? -4 : 4), 0]], 3, DH.white);
    for (const s of [-1, 1]) line(g, [[28, -64], [28 + s * 6, -80], [28 + s * 10, -84]], 1.4, DH.brown);
    const cs = [DH.red, DH.blue, DH.green, DH.gold, DH.brown, "#8a5aa8", DH.earth, "#e07a3a", DH.line];
    cs.forEach((c, i) => disc(g, -20 + (i % 5) * 9, -48 + Math.floor(i / 5) * 8, 2.4, c));
  },
  "jinete-dh": (g) => {
    poly(g, [[-30, -40], [-26, -54], [16, -56], [28, -66], [36, -58], [26, -48], [20, -38], [-24, -34]], DH.brown, DH.line, 0.8);
    for (const x of [-24, -16, 10, 18]) line(g, [[x, -36], [x, 0]], 3.4, DH.brown);
    fig(g, -2, -50, 60, 1, () => person(g, { skin: DH.skin, outline: DH.line, cloth: DH.red, pose: "sentado", arms: "frente" }));
  },
  bodisatva: (g) => {
    halo(g, 3, -88, 12, DH.green, DH.gold);
    const { sh } = person(g, { skin: DH.skin, outline: DH.line, cloth: DH.red, pose: "tribhanga", arms: "rezar" });
    poly(g, [[-8, -46], [10, -46], [12, -4], [-12, -4]], DH.red, DH.line, 0.6);
    poly(g, [[sh[0] - 6, sh[1] - 18], [sh[0] + 10, sh[1] - 18], [sh[0] + 2, sh[1] - 32]], DH.gold);
    line(g, [[sh[0] - 10, sh[1] + 4], [-16, -20], [-22, -4]], 1.6, DH.blue); // the scarf
  },
  "buda-halo": (g) => buddha(g, DH.red, DH.skin, DH.line, DH.gold, true, DH.blue),
  "musico-dh": (g) => {
    person(g, { skin: DH.skin, outline: DH.line, cloth: DH.green, pose: "rodillas", arms: "frente" });
    line(g, [[14, -46], [30, -40]], 2, DH.gold); // a flute
  },
  pipa: (g) => {
    // The dancer on one foot, playing the pipa behind her back (cave 112).
    const { sh } = person(g, { skin: DH.skin, outline: DH.line, cloth: DH.red, pose: "pie", arms: "arriba" });
    line(g, [[1, -46], [14, -30], [6, -20]], 6, DH.skin); // the raised leg
    ell(g, sh[0] - 10, sh[1] - 4, 8, 12, DH.brown, -0.6);
    line(g, [[sh[0] - 4, sh[1] - 14], [sh[0] + 12, sh[1] - 32]], 2, DH.brown);
    for (const c of [DH.blue, DH.green]) {
      g.strokeStyle = c;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(sh[0], sh[1] + 10);
      g.bezierCurveTo(-30, -30, 30, -20, -26, -4);
      g.stroke();
    }
  },
};

function drawBuddhist(g: G, x0: number, y0: number, w: number, h: number, sc: MuralScene, aj: boolean) {
  box(g, x0, y0, x0 + w, y0 + h, aj ? AJ.ground : sc.id === "mil-budas" ? DH.earth : DH.ground);
  // The painted frame: a border of lotus scrolls (Ajanta) or of flame and cloud bands (Dunhuang).
  for (const y of [y0, y0 + h - 8]) {
    box(g, x0, y, x0 + w, y + 8, aj ? AJ.green : DH.earth);
    for (let x = x0 + 4; x < x0 + w; x += 12) disc(g, x, y + 4, 2.4, aj ? AJ.gold : DH.white);
  }
  const base = y0 + h - 10;
  const set = aj ? AJANTA : DUNHUANG;
  for (const { f, c } of layout(sc.figures, x0 + 6, w - 12)) {
    const centre = f === "mil-budas" ? x0 + w / 2 : c;
    const dir = f.startsWith("buda") || f === "mil-budas" ? 1 : c < x0 + w / 2 ? 1 : -1;
    fig(g, centre, base, ["buda", "buda-ensenando", "buda-halo"].includes(f) ? 110 : f === "feitian" || f === "apsara" ? 128 : 96, dir, () => set[f]?.(g));
  }
}

const DRAW: Record<ArtKind, (g: G, x0: number, y0: number, w: number, h: number, sc: MuralScene) => void> = {
  egipcio: drawEgyptian,
  griego: drawGreek,
  song: drawSong,
  maya: drawMaya,
  teotihuacan: drawTeotihuacan,
  ajanta: (g, x0, y0, w, h, sc) => drawBuddhist(g, x0, y0, w, h, sc, true),
  dunhuang: (g, x0, y0, w, h, sc) => drawBuddhist(g, x0, y0, w, h, sc, false),
};

// ─── The murals: round as planets, orbiting the apex, the Sun at it (data/muros-nave.ts muralDiscs, D2) ───

const V3 = (p: { x: number; y: number; z: number }) => new THREE.Vector3(p.x, p.y, p.z);

class Mesher {
  readonly pos: number[] = [];
  readonly uv: number[] = [];
  readonly idx: number[] = [];
  /** A vertex; its index. */
  vert(p: { x: number; y: number; z: number }, u: number, v: number): number {
    this.pos.push(p.x, p.y, p.z);
    this.uv.push(u, v);
    return this.pos.length / 3 - 1;
  }
  tri(a: number, b: number, c: number) {
    this.idx.push(a, b, c);
  }
  geometry(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setIndex(this.idx);
    return geo;
  }
}

/** A scene drawn at the size the drawings are made for (160 px tall, as wide as asked), to be scaled onto a band. */
const SCENE_H = 160;
function sceneCanvas(sc: MuralScene, w: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(SCENE_H, Math.round(w));
  c.height = SCENE_H;
  const g = c.getContext("2d")!;
  DRAW[sc.kind](g, 0, 0, c.width, SCENE_H, sc);
  return c;
}

/** The murals' atlas: the Sun, Jupiter and Saturn in cells of 1024 px, the other planets in cells of 512. */
const ATLAS = { w: 3072, h: 1536 } as const;
const BIG = ["sol", "jupiter", "saturno"];
const SMALL = ["urano", "neptuno", "tierra", "venus", "marte", "mercurio"];
function atlasCell(id: string): { x: number; y: number; s: number } {
  const b = BIG.indexOf(id);
  if (b >= 0) return { x: b * 1024, y: 0, s: 1024 };
  return { x: SMALL.indexOf(id) * 512, y: 1024, s: 512 };
}
/** How far a disc's mesh reaches past its body (its glow), in body radii. */
const GLOW = 1.06;
/** Its cell's half spans this many body radii (Saturn: its rings). */
const cellReach = (d: MuralDisc) => GLOW * Math.max(d.sx, d.sy);

/** A culture's name as written on its planet. */
const cultureName = (d: MuralDisc) =>
  d.kind === "griego" ? (d.id === "saturno" ? "Grecia · los doce dioses" : "Grecia · la procesión") : CULTURES[d.kind!].name.replace(/ \(.*\)$/, "");

/** Text centred at (x, y), shrunk to fit `w` px. */
function fitText(g: G, text: string, x: number, y: number, px: number, w: number, colour: string, shade = "rgba(20,12,4,0.55)") {
  let s = px;
  g.font = `700 ${s}px system-ui, sans-serif`;
  while (s > 8 && g.measureText(text).width > w) {
    s -= 1;
    g.font = `700 ${s}px system-ui, sans-serif`;
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineWidth = Math.max(2, s / 6);
  g.strokeStyle = shade;
  g.strokeText(text, x, y);
  g.fillStyle = colour;
  g.fillText(text, x, y);
}

/** Saturn's rings (C, B, the Cassini division, A), as seen a little from above; `front`: only their near half. */
function saturnRings(g: G, cx: number, cy: number, R: number, outer: number, front: boolean) {
  g.save();
  if (front) {
    g.beginPath();
    g.rect(cx - outer * R - 4, cy, 2 * outer * R + 8, R);
    g.clip();
  }
  g.translate(cx, cy);
  g.rotate(-0.08);
  g.scale(1, 0.3);
  const band = (r0: number, r1: number, colour: string) => {
    g.strokeStyle = colour;
    g.lineWidth = (r1 - r0) * R;
    g.beginPath();
    g.arc(0, 0, ((r0 + r1) / 2) * R, 0, Math.PI * 2);
    g.stroke();
  };
  const span = outer - 1.12;
  const at = (f: number) => 1.12 + span * f;
  band(at(0), at(0.18), "rgba(190,170,130,0.45)");
  band(at(0.18), at(0.62), "rgba(240,225,185,0.95)");
  band(at(0.62), at(0.7), "rgba(20,16,12,0.6)");
  band(at(0.7), at(1), "rgba(214,196,150,0.9)");
  g.restore();
}

/**
 * A planet's mural in its cell: its glow, its body with the culture's scenes in bands (as a gas giant's), top and bottom
 * caps of the planet's own colour with its name and the culture's, the Sun's light from the top (towards the apex), and
 * Saturn's rings.
 */
function drawPlanet(g: G, cx: number, cy: number, R: number, d: MuralDisc) {
  const col = hex(d.colour);
  const rgb = `${(d.colour >> 16) & 255},${(d.colour >> 8) & 255},${d.colour & 255}`;
  const glow = g.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * GLOW);
  glow.addColorStop(0, `rgba(${rgb},0.7)`);
  glow.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = glow;
  g.beginPath();
  g.arc(cx, cy, R * GLOW, 0, Math.PI * 2);
  g.fill();
  if (d.sx > 1) saturnRings(g, cx, cy, R, d.sx * 0.98, false);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();
  disc(g, cx, cy, R, col);
  // The bands: the scenes, one a band (Jupiter's twelve, two a band), between the caps.
  const cap = 0.8;
  const per = d.scenes.length > 6 ? 2 : 1;
  const rows = Math.ceil(d.scenes.length / per);
  const hr = (2 * cap * R) / rows;
  for (let k = 0; k < rows; k++) {
    const y = cy - cap * R + k * hr;
    const ym = y + hr / 2 - cy;
    const w = 2 * Math.sqrt(R * R - ym * ym);
    const ids = d.scenes.slice(k * per, k * per + per);
    ids.forEach((id, i) => {
      const sc = MURAL_SCENES.find((s) => s.id === id)!;
      const sw = w / ids.length;
      const x = cx - w / 2 + i * sw;
      g.drawImage(sceneCanvas(sc, (SCENE_H * sw) / hr), x, y, sw, hr);
      if (i > 0) box(g, x - 1.5, y, x + 1.5, y + hr, `rgba(${rgb},0.95)`);
    });
    // A belt of the planet's colour between bands.
    box(g, cx - R, y - 2, cx + R, y + 2, `rgba(${rgb},0.95)`);
  }
  box(g, cx - R, cy + cap * R - 2, cx + R, cy + cap * R + 2, `rgba(${rgb},0.95)`);
  // The caps, darker towards the poles, with the names.
  for (const s of [-1, 1]) {
    const y0 = cy + s * cap * R;
    const grad = g.createLinearGradient(0, y0, 0, cy + s * R);
    grad.addColorStop(0, col);
    grad.addColorStop(1, `rgba(${rgb},0.75)`);
    g.fillStyle = grad;
    g.fillRect(cx - R, Math.min(y0, cy + s * R), 2 * R, (1 - cap) * R);
  }
  const yName = cap + (1 - cap) * 0.42;
  const chord = 2 * Math.sqrt(1 - yName * yName) * R * 0.92;
  fitText(g, d.name.toUpperCase(), cx, cy - yName * R, R * 0.1, chord, "#fffaf0");
  fitText(g, cultureName(d), cx, cy + yName * R, R * 0.085, chord, "#fffaf0");
  // The Sun's light from the top (the apex), the night towards the bottom; the limb darker.
  const sun = g.createLinearGradient(0, cy - R, 0, cy + R);
  sun.addColorStop(0, "rgba(255,240,205,0.14)");
  sun.addColorStop(0.55, "rgba(0,0,0,0)");
  sun.addColorStop(1, "rgba(0,0,10,0.3)");
  g.fillStyle = sun;
  g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const limb = g.createRadialGradient(cx, cy, R * 0.72, cx, cy, R);
  limb.addColorStop(0, "rgba(0,0,0,0)");
  limb.addColorStop(1, "rgba(0,0,12,0.38)");
  g.fillStyle = limb;
  g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  g.restore();
  if (d.sx > 1) saturnRings(g, cx, cy, R, d.sx * 0.98, true);
}

// The healing (composición nuestra, ficción: data/muros-nave.ts SUN_MURAL): figures in robes, 100 units tall, feet at 0.
interface Robed {
  robe: string;
  mantle?: string;
  skin: string;
  hair: string;
  veil?: string;
  beard?: boolean;
  halo?: boolean;
  pose: "pie" | "rodillas";
  arm: "tiende" | "pecho" | "reza" | "alza" | "baston" | "abraza";
}
function robed(g: G, p: Robed) {
  const ink = "rgba(60,36,20,0.85)";
  const kneel = p.pose === "rodillas";
  const sh = kneel ? -58 : -78;
  const hem = kneel ? -2 : -2;
  const head = sh - 11;
  if (p.halo) {
    puff(g, 0, head, 40, "rgba(255,250,215,0.95)", "rgba(255,226,140,0.55)");
    g.strokeStyle = "#e9b84a";
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(0, head, 15, 0, Math.PI * 2);
    g.stroke();
  }
  // The robe: from the shoulders to the hem; kneeling, folded under at the knees.
  const robePts: Pt[] = kneel
    ? [[-10, sh], [10, sh], [14, -26], [26, -8], [26, hem], [-16, hem], [-14, -26]]
    : [[-11, sh], [11, sh], [17, hem], [-17, hem]];
  poly(g, robePts, p.robe, ink, 1.2);
  line(g, [[0, sh + 4], [kneel ? 4 : 1, hem]], 1, "rgba(0,0,0,0.12)");
  line(g, [[-5, sh + 8], [-9, hem]], 1, "rgba(0,0,0,0.1)");
  if (p.mantle) poly(g, [[-11, sh], [4, sh - 1], [-2, sh + 26], [-14, kneel ? hem : -18], [-16, kneel ? hem : -20]], p.mantle, ink, 1);
  // Arms.
  const A = (pts: Pt[]) => {
    line(g, [[8, sh + 3], ...pts], 6.5, ink);
    line(g, [[8, sh + 3], ...pts], 5, p.robe);
    const [hx, hy] = pts[pts.length - 1]!;
    disc(g, hx, hy, 3, p.skin);
  };
  switch (p.arm) {
    case "tiende":
      A([[18, sh + 14], [30, sh + 30]]);
      break;
    case "pecho":
      A([[12, sh + 16], [4, sh + 12]]);
      break;
    case "reza":
      A([[14, sh + 10], [16, sh]]);
      break;
    case "alza":
      A([[16, sh - 8], [20, sh - 26]]);
      line(g, [[20, sh - 26], [26, sh - 60]], 2.5, "#7a5230");
      break;
    case "baston":
      A([[16, sh + 14], [18, sh + 22]]);
      line(g, [[18, sh - 6], [24, 0]], 2.2, "#6a4a2a");
      break;
    case "abraza":
      A([[14, sh + 18], [2, sh + 22]]);
      break;
  }
  // Head: hair, face, beard, veil.
  if (p.veil) poly(g, [[-9, head - 9], [7, head - 10], [10, head + 2], [8, sh + 14], [-12, sh + 16], [-12, head]], p.veil, ink, 1);
  ell(g, 1, head, 7, 8.5, p.skin);
  if (!p.veil) {
    poly(g, [[-7, head - 2], [-6, head - 9], [2, head - 10], [8, head - 5], [6, head - 7], [0, head - 6], [-4, head + 2], [-4, sh + 2], [-8, sh + 2]], p.hair);
  }
  if (p.beard) poly(g, [[-2, head + 4], [7, head + 3], [5, head + 10], [0, head + 11]], p.hair);
  disc(g, 5, head - 1, 0.9, "#3a2414");
}

/** The healing in the Sun's tondo: at the pool of Bethesda, Christ reaches out to a man on his mat; round them the sick and the healed. */
function drawHealing(g: G, cx: number, cy: number, T: number) {
  g.save();
  g.beginPath();
  g.arc(cx, cy, T, 0, Math.PI * 2);
  g.clip();
  // Gold light, the porch's floor and the pool.
  const sky = g.createLinearGradient(0, cy - T, 0, cy + T);
  sky.addColorStop(0, "#ffe9b0");
  sky.addColorStop(0.5, "#f6cf86");
  sky.addColorStop(0.62, "#d9aa6c");
  sky.addColorStop(1, "#b88454");
  g.fillStyle = sky;
  g.fillRect(cx - T, cy - T, 2 * T, 2 * T);
  // The porch: two columns each side, and their architrave.
  for (const s of [-1, 1])
    for (const k of [0.62, 0.86]) {
      const x = cx + s * k * T;
      box(g, x - 0.045 * T, cy - 0.78 * T, x + 0.045 * T, cy + 0.2 * T, "#efe0bf");
      box(g, x - 0.06 * T, cy - 0.8 * T, x + 0.06 * T, cy - 0.74 * T, "#e2cfa6");
      box(g, x - 0.012 * T, cy - 0.74 * T, x + 0.004 * T, cy + 0.2 * T, "rgba(150,110,60,0.25)");
    }
  box(g, cx - T, cy - 0.86 * T, cx + T, cy - 0.78 * T, "#e8d6ae");
  // The pool at the bottom: water with its steps.
  box(g, cx - T, cy + 0.2 * T, cx + T, cy + 0.24 * T, "#a77a4a");
  const water = g.createLinearGradient(0, cy + 0.56 * T, 0, cy + T);
  water.addColorStop(0, "#5fa3a8");
  water.addColorStop(1, "#2f6f7e");
  g.fillStyle = water;
  g.fillRect(cx - T, cy + 0.56 * T, 2 * T, 0.44 * T);
  box(g, cx - T, cy + 0.52 * T, cx + T, cy + 0.56 * T, "#c69d68");
  for (let i = 0; i < 9; i++) line(g, [[cx - 0.8 * T + i * 0.2 * T, cy + 0.68 * T + (i % 3) * 0.08 * T], [cx - 0.72 * T + i * 0.2 * T, cy + 0.68 * T + (i % 3) * 0.08 * T]], 2, "rgba(255,255,255,0.35)");
  // Light from Christ.
  puff(g, cx - 0.05 * T, cy - 0.3 * T, 0.75 * T, "rgba(255,252,230,0.9)", "rgba(255,236,170,0.45)");
  const base = cy + 0.46 * T;
  const H = 0.95 * T;
  const skin = "#e8b98e";
  const dark = "#c48a5e";
  // Behind: a healed man raises his crutch; a woman kneels and prays.
  fig(g, cx + 0.56 * T, cy + 0.2 * T, H * 0.62, -1, () => robed(g, { robe: "#8a9a6a", skin: dark, hair: "#3a2a1a", beard: true, pose: "pie", arm: "alza" }));
  fig(g, cx + 0.36 * T, cy + 0.3 * T, H * 0.66, -1, () => robed(g, { robe: "#b0563c", skin, hair: "#3a2414", veil: "#e9dcc0", pose: "rodillas", arm: "reza" }));
  // Left: a blind elder with his staff led by a child; a mother kneels with her sick child.
  fig(g, cx - 0.72 * T, base - 0.04 * T, H * 0.82, 1, () => robed(g, { robe: "#7d6a8e", skin: dark, hair: "#d8d2c6", beard: true, pose: "pie", arm: "baston" }));
  fig(g, cx - 0.56 * T, base, H * 0.5, 1, () => robed(g, { robe: "#c9894a", skin, hair: "#2a1a10", pose: "pie", arm: "tiende" }));
  fig(g, cx - 0.36 * T, base + 0.02 * T, H * 0.78, 1, () => robed(g, { robe: "#4f6f9a", skin, hair: "#2a1a10", veil: "#d8c9a6", pose: "rodillas", arm: "abraza" }));
  ell(g, cx - 0.3 * T, base - 0.3 * T, 0.05 * T, 0.08 * T, "#efe6d4");
  disc(g, cx - 0.28 * T, base - 0.4 * T, 0.03 * T, skin);
  // The man on his mat (Jn 5:8 «Levántate, toma tu camilla y anda»), raising himself towards Christ.
  const mx = cx + 0.22 * T;
  const my = base + 0.02 * T;
  poly(g, [[mx - 0.2 * T, my], [mx + 0.48 * T, my], [mx + 0.44 * T, my - 0.04 * T], [mx - 0.16 * T, my - 0.04 * T]], "#8a5a34", "rgba(60,36,20,0.8)", 1.2);
  poly(g, [[mx - 0.12 * T, my - 0.04 * T], [mx + 0.4 * T, my - 0.05 * T], [mx + 0.38 * T, my - 0.13 * T], [mx + 0.06 * T, my - 0.15 * T], [mx - 0.04 * T, my - 0.26 * T], [mx - 0.14 * T, my - 0.22 * T]], "#ece4d2", "rgba(60,36,20,0.8)", 1.2);
  line(g, [[mx - 0.02 * T, my - 0.2 * T], [mx + 0.02 * T, my - 0.08 * T]], 0.03 * T, skin);
  ell(g, mx - 0.1 * T, my - 0.31 * T, 0.05 * T, 0.058 * T, skin);
  poly(g, [[mx - 0.15 * T, my - 0.33 * T], [mx - 0.08 * T, my - 0.37 * T], [mx - 0.04 * T, my - 0.34 * T], [mx - 0.12 * T, my - 0.3 * T]], "#4a3222");
  line(g, [[mx - 0.12 * T, my - 0.22 * T], [mx - 0.22 * T, my - 0.3 * T]], 0.028 * T, skin);
  // Christ: white robe and red mantle, his hand over the man.
  fig(g, cx - 0.08 * T, base - 0.02 * T, H * 1.02, 1, () => robed(g, { robe: "#fbf7ee", mantle: "#b4322a", skin, hair: "#5a3a22", beard: true, halo: true, pose: "pie", arm: "tiende" }));
  g.restore();
  // The tondo's golden frame.
  g.strokeStyle = "#c98a1c";
  g.lineWidth = 0.025 * T;
  g.beginPath();
  g.arc(cx, cy, T, 0, Math.PI * 2);
  g.stroke();
}

/** The Sun's mural: its corona, its burning face, and in its middle the healing (a tondo), with its title. */
function drawSun(g: G, cx: number, cy: number, R: number) {
  const corona = g.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * GLOW);
  corona.addColorStop(0, "rgba(255,214,120,0.95)");
  corona.addColorStop(1, "rgba(255,170,60,0)");
  g.fillStyle = corona;
  g.beginPath();
  g.arc(cx, cy, R * GLOW, 0, Math.PI * 2);
  g.fill();
  const face = g.createRadialGradient(cx, cy, R * 0.5, cx, cy, R);
  face.addColorStop(0, "#fff3c4");
  face.addColorStop(0.55, "#ffd25a");
  face.addColorStop(0.85, "#f7a42a");
  face.addColorStop(1, "#e2761a");
  g.fillStyle = face;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();
  // Granules on the face (as the photosphere's).
  const r = rng(109);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.clip();
  for (let i = 0; i < 900; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * R;
    blob(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3 + r() * 5, r() < 0.5 ? "255,250,215" : "214,110,20", 0.28);
  }
  g.restore();
  const T = R * 0.79;
  drawHealing(g, cx, cy, T);
  fitText(g, "EL SOL", cx, cy - R * 0.895, R * 0.075, R * 0.8, "#fffaf0", "rgba(120,50,0,0.6)");
  fitText(g, "Cristo cura a la gente", cx, cy + R * 0.86, R * 0.05, R * 0.95, "#fffaf0", "rgba(120,50,0,0.6)");
  fitText(g, "composición nuestra (ficción)", cx, cy + R * 0.93, R * 0.032, R * 0.7, "#fff1d0", "rgba(120,50,0,0.6)");
}

/**
 * The murals (null without a canvas: tests, the server): the Sun at the apex and the eight planets, each a disc as seen
 * from the island (data/muros-nave.ts muralPoint), drawn on ONE atlas and built as ONE mesh (one draw call), in front of
 * the sky. Unlit, as the sky: they shine by themselves in the dark.
 */
export function buildMurals(): THREE.Mesh | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = ATLAS.w;
  c.height = ATLAS.h;
  const g = c.getContext("2d");
  if (!g) return null;
  glyphCursor = 0;
  const discs = muralDiscs();
  const M = new Mesher();
  for (const d of discs) {
    const cell = atlasCell(d.id);
    const H = cell.s / 2;
    const E = cellReach(d);
    const R = H / E;
    const cx = cell.x + H;
    const cy = cell.y + H;
    if (d.id === "sol") drawSun(g, cx, cy, R);
    else drawPlanet(g, cx, cy, R, d);
    // Its mesh: rings round its middle, out to its glow (Saturn: an ellipse, for its rings).
    const rings = d.id === "sol" ? 16 : 10;
    const segs = d.id === "sol" ? 64 : 40;
    const at = (u: number, v: number) => M.vert(muralPoint(d, u, v), (cx + (u / E) * H) / ATLAS.w, 1 - (cy - (v / E) * H) / ATLAS.h);
    const mid = at(0, 0);
    let last: number[] = [];
    for (let i = 1; i <= rings; i++) {
      const f = (i / rings) * GLOW;
      const ring = Array.from({ length: segs }, (_, j) => {
        const a = (j * 2 * Math.PI) / segs;
        return at(Math.sin(a) * f * d.sx, Math.cos(a) * f * d.sy);
      });
      for (let j = 0; j < segs; j++) {
        const j1 = (j + 1) % segs;
        if (i === 1) M.tri(mid, ring[j]!, ring[j1]!);
        else {
          M.tri(last[j]!, ring[j]!, ring[j1]!);
          M.tri(last[j]!, ring[j1]!, last[j1]!);
        }
      }
      last = ring;
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.premultiplyAlpha = true;
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, premultipliedAlpha: true, side: THREE.DoubleSide, fog: false });
  // One pass (a transparent double-sided material is otherwise drawn twice), after the stars behind it.
  m.forceSinglePass = true;
  const mesh = new THREE.Mesh(M.geometry(), m);
  mesh.name = "nave-murales-planetas";
  mesh.renderOrder = 1;
  return mesh;
}

// ─── The sky: all the hall is space (data/cielo-nave.ts, D2): the Milky Way centred on the Sun, the dark under it ───

/** The sky's chart (data/cielo-nave.ts DOME) on one canvas: 2048 px for its 160° (~12,8 px a degree). */
const DOME_PX = 2048;
const hex = (c: number) => `#${c.toString(16).padStart(6, "0")}`;

function label(g: G, text: string, x: number, y: number, px: number, colour = "#f4efe2", align: CanvasTextAlign = "left") {
  g.font = `600 ${px}px system-ui, sans-serif`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.lineWidth = Math.max(2, px / 5);
  g.strokeStyle = "rgba(5,10,25,0.9)";
  g.strokeText(text, x, y);
  g.fillStyle = colour;
  g.fillText(text, x, y);
}

/** A soft round glow (a radial gradient to nothing). */
function puff(g: G, x: number, y: number, r: number, colour: string, mid?: string) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, colour);
  if (mid) grad.addColorStop(0.4, mid);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}

/** A soft round blob of one colour as a sprite, drawn once and stamped (far cheaper than a gradient each time). */
const blobs = new Map<string, HTMLCanvasElement>();
function blob(g: G, x: number, y: number, r: number, rgb: string, alpha: number) {
  let sp = blobs.get(rgb);
  if (!sp) {
    sp = document.createElement("canvas");
    sp.width = sp.height = 64;
    puff(sp.getContext("2d")!, 32, 32, 32, `rgba(${rgb},1)`, `rgba(${rgb},0.45)`);
    blobs.set(rgb, sp);
  }
  g.globalAlpha = Math.min(1, alpha);
  g.drawImage(sp, x - r, y - r, 2 * r, 2 * r);
  g.globalAlpha = 1;
}

/** A standard normal number (Box–Muller) from a uniform source. */
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());

/** An arm's points every `step` ly along it, with how far out they are (0 at its start … 1 at the rim). */
function armSamples(pts: readonly ChartPoint[], step: number): ChartPoint[] {
  const out: ChartPoint[] = [];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    for (let t = carry; t < d; t += step) out.push({ x: a.x + ((b.x - a.x) * t) / d, y: a.y + ((b.y - a.y) * t) / d });
    carry = (((carry - d) % step) + step) % step;
  }
  return out;
}

/** How wide an arm is drawn, ly (ours: the major arms ~3000 ly of stars, the minor ones narrower). */
const armWidth = (id: string, major: boolean) => (major ? 3000 : id === "orion" ? 1300 : 2200);

/** The murals' middles on the sky's chart (where the arms' names are not written). */
const muralCentres = () =>
  muralDiscs().map((d) => ({ x: (d.thetaDeg / DOME.thetaMaxDeg) * Math.cos((d.phiDeg * Math.PI) / 180), y: (d.thetaDeg / DOME.thetaMaxDeg) * Math.sin((d.phiDeg * Math.PI) / 180), r: d.rhoDeg / DOME.thetaMaxDeg }));

/** Where the chart is plain space (past its edge, and the lake's bed): a corner of the galaxy's canvas, outside its disc. */
const SPACE_PATCH = { u0: 0.015, u1: 0.105 } as const;
/** Past this radius the chart fades to the dark of space (the walls' low part, under the water). */
const CHART_FADE = 0.88;

/**
 * The Milky Way face on over the whole sky's chart (x east, y north; its middle the apex, where the Sun is: galaxyDome):
 * the disc's glow, the arms of stars with their dust lanes on their inner side, pink nebulae and blue clusters, the bar
 * and the bulge, the globular clusters of the halo, the field stars; Sagittarius A* towards the north face as the EHT saw
 * it. Towards the chart's edge it fades into the dark (the walls' low part); in a corner, outside the chart, the dark of
 * space with faint nebulae for the lake's bed (SPACE_PATCH). Drawn once.
 */
function drawGalaxy(g: G) {
  const S = DOME_PX;
  const C = S / 2;
  const m = milkyWay();
  const k = DOME_PER_LY * C;
  const X = (p: ChartPoint) => C + galaxyDome(p).x * C;
  const Y = (p: ChartPoint) => C - galaxyDome(p).y * C;
  // Sagittarius A*, the galaxy's middle, on the canvas.
  const GX = X(m.sgrA);
  const GY = Y(m.sgrA);
  const r = rng(1977);
  g.fillStyle = "#02040c";
  g.fillRect(0, 0, S, S);
  // The disc's glow: warm at the middle, bluer outwards (an exponential disc, ours), and the field stars.
  const R = (MILKY.diameterLy / 2) * k;
  g.globalCompositeOperation = "lighter";
  const glow = g.createRadialGradient(GX, GY, 0, GX, GY, R * 1.08);
  glow.addColorStop(0, "rgba(255,222,170,0.5)");
  glow.addColorStop(0.12, "rgba(235,200,160,0.26)");
  glow.addColorStop(0.35, "rgba(130,150,210,0.12)");
  glow.addColorStop(0.75, "rgba(70,85,140,0.05)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, S, S);
  // A faint grain of unresolved stars (the sharp ones are points: buildStars), soft enough to be seen up close.
  for (let i = 0; i < 6000; i++) {
    const d = Math.min(1.2, -0.22 * Math.log(Math.max(1e-6, r()))) * R;
    const a = r() * Math.PI * 2;
    disc(g, GX + Math.cos(a) * d, GY + Math.sin(a) * d, 0.6 + r() * 0.6, `rgba(${r() < 0.3 ? "255,230,200" : "220,228,255"},${0.1 + r() * 0.22})`);
  }
  // The arms: a soft glow, then their stars; the dust on their inner side; nebulae and young clusters along them.
  const samples = m.arms.map((a) => ({ a, w: armWidth(a.id, a.major), pts: armSamples(a.pts, 500) }));
  // Their glow: the arm stroked wide and faint, then narrower, so it fades softly to the sides.
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const { a, w } of samples)
    for (let f = 2.8; f > 0.25; f *= 0.82) {
      g.strokeStyle = a.major ? "rgba(165,185,255,0.036)" : "rgba(200,180,245,0.03)";
      g.lineWidth = w * f * k;
      g.beginPath();
      a.pts.forEach((p, i) => (i ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p))));
      g.stroke();
    }
  g.globalCompositeOperation = "source-over";
  for (const { w, pts } of samples)
    for (const q of pts) {
      const d = Math.hypot(q.x, q.y) || 1;
      const inner = { x: q.x * (1 - (0.42 * w) / d), y: q.y * (1 - (0.42 * w) / d) };
      blob(g, X(inner), Y(inner), w * 0.42 * k, "18,10,6", 0.28);
    }
  g.globalCompositeOperation = "lighter";
  for (const { w, pts } of samples)
    pts.forEach((q, i) => {
      // Star clouds: soft knots of light along the arm.
      for (let j = 0; j < 7 * (w / 3000); j++) {
        const x = X(q) + gauss(r) * 0.4 * w * k;
        const y = Y(q) + gauss(r) * 0.4 * w * k;
        const t = r();
        blob(g, x, y, 1.6 + r() * 2.2, t < 0.7 ? "215,228,255" : t < 0.9 ? "255,236,205" : "170,200,255", t < 0.9 ? 0.35 + r() * 0.4 : 0.8);
      }
      // An HII region (pink, where stars are being born), and a cluster of young blue stars by it.
      if (i % 5 === 2 && w > 1500) {
        const x = X(q) + gauss(r) * 0.25 * w * k;
        const y = Y(q) + gauss(r) * 0.25 * w * k;
        blob(g, x, y, (3 + r() * 5) * (w / 3000), "255,95,140", 0.55);
        for (let j = 0; j < 5; j++) blob(g, x + gauss(r) * 3, y + gauss(r) * 3, 1.8, "190,215,255", 0.9);
      }
    });
  // The bar and the bulge (warm, old stars).
  const [b0, b1] = m.bar;
  const barA = Math.atan2(Y(b1) - Y(b0), X(b1) - X(b0));
  g.save();
  g.translate(GX, GY);
  g.rotate(barA);
  g.scale(1, 0.38);
  puff(g, 0, 0, Math.hypot(b1.x - b0.x, b1.y - b0.y) * 0.62 * k, "rgba(255,225,170,0.7)", "rgba(255,205,150,0.35)");
  g.restore();
  puff(g, GX, GY, 7000 * k, "rgba(255,240,210,0.95)", "rgba(255,215,160,0.5)");
  // The halo's globular clusters: old, round, yellowish.
  for (let i = 0; i < 70; i++) {
    const d = (0.1 + 0.95 * Math.sqrt(r())) * R;
    const a = r() * Math.PI * 2;
    const x = GX + Math.cos(a) * d;
    const y = GY + Math.sin(a) * d;
    blob(g, x, y, 3.5, "255,235,190", 0.8);
    disc(g, x, y, 0.9, "rgba(255,245,220,0.95)");
  }
  g.globalCompositeOperation = "source-over";
  // Sagittarius A*: a black shadow in an orange ring with three bright knots (EHT, 2022), out of scale.
  const Rs = (SGR_A.drawnDeg / DOME.thetaMaxDeg) * C;
  disc(g, GX, GY, Rs * 1.55, "#07030a");
  const ring = g.createRadialGradient(GX, GY, Rs * 0.55, GX, GY, Rs * 1.3);
  ring.addColorStop(0, "rgba(0,0,0,0)");
  ring.addColorStop(0.35, "#c2410c");
  ring.addColorStop(0.6, "#fb923c");
  ring.addColorStop(1, "rgba(120,30,0,0)");
  g.fillStyle = ring;
  g.beginPath();
  g.arc(GX, GY, Rs * 1.3, 0, Math.PI * 2);
  g.fill();
  for (const a of [0.6, 2.5, 4.4]) puff(g, GX + Math.cos(a) * Rs * 0.92, GY - Math.sin(a) * Rs * 0.92, Rs * 0.3, "rgba(255,225,160,0.85)", "rgba(255,190,110,0.4)");
  disc(g, GX, GY, Rs * 0.5, "#000");
  // Words, each turned to be read from the island looking towards it (its top towards the apex).
  const word = (text: string, p: ChartPoint, px: number, colour: string) => {
    const x = C + p.x * C;
    const y = C - p.y * C;
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(-(x - C), y - C));
    label(g, text, 0, 0, px, colour, "center");
    g.restore();
  };
  // Its name under it (seen from the island, towards the apex) and over it.
  const sg = galaxyDome(m.sgrA);
  for (const dir of [1, -1]) {
    word("Sagitario A*", { x: sg.x, y: sg.y + (dir * (Rs * 1.75 + 14)) / C }, 26, "#ffd9a0");
    word("4,3 millones de soles", { x: sg.x, y: sg.y + (dir * (Rs * 1.75 + 42)) / C }, 18, "#e8cfa8");
  }
  // The galaxy's name and the arms' names where they are farthest from the murals (the Orion Spur's would be under the
  // Sun's mural).
  const murals = muralCentres();
  const clear = (p: ChartPoint) => Math.min(...murals.map((w) => Math.hypot(w.x - p.x, w.y - p.y) - w.r));
  const spot = (pts: readonly ChartPoint[]) => {
    let best = pts[0]!;
    let far = -Infinity;
    for (const p of pts) {
      const rr = Math.hypot(p.x, p.y);
      if (rr < 0.36 || rr > 0.8 || clear(p) < far) continue;
      far = clear(p);
      best = p;
    }
    return best;
  };
  const around = Array.from({ length: 72 }, (_, i) => ({ x: Math.cos((i * Math.PI) / 36) * 0.76, y: Math.sin((i * Math.PI) / 36) * 0.76 }));
  const t = spot(around);
  word("Vía Láctea", t, 30, "#ffe9a8");
  word("100 000 años luz de lado a lado", { x: t.x * 0.95, y: t.y * 0.95 }, 17, "#e8dcc0");
  for (const { a } of samples) {
    if (a.id === "orion") continue;
    word(`Brazo de ${a.name}`, spot(a.pts.map(galaxyDome)), a.major ? 24 : 20, a.major ? "#dfe6ff" : "#f0d4e4");
  }
  // The chart's edge fades into the dark of space (the walls' low part, under the water: past it, uv is held at its rim).
  const fade = g.createRadialGradient(C, C, CHART_FADE * C, C, C, C);
  fade.addColorStop(0, "rgba(2,4,12,0)");
  fade.addColorStop(1, "rgba(2,4,12,1)");
  g.fillStyle = fade;
  g.fillRect(0, 0, S, S);
  // The lake's bed: dark, with faint far nebulae (its stars are points: buildStars).
  const p0 = SPACE_PATCH.u0 * S;
  const pw = (SPACE_PATCH.u1 - SPACE_PATCH.u0) * S;
  const py = S - SPACE_PATCH.u1 * S;
  box(g, p0 - 4, py - 4, p0 + pw + 4, py + pw + 4, "#02040c");
  g.save();
  g.beginPath();
  g.rect(p0, py, pw, pw);
  g.clip();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 30; i++) blob(g, p0 + r() * pw, py + r() * pw, pw * (0.08 + r() * 0.2), i % 3 ? "90,60,160" : "40,110,150", 0.3 + r() * 0.25);
  for (let i = 0; i < 260; i++) disc(g, p0 + r() * pw, py + r() * pw, 0.5 + r() * 0.5, `rgba(220,228,255,${0.15 + r() * 0.3})`);
  g.globalCompositeOperation = "source-over";
  g.restore();
}

/** A gate's opening in the south wall, along it (u from its first corner) and its top, m. */
function gateHoles(): { u0: number; u1: number; top: number }[] {
  const x0 = HOLLOW.x - NAVE.half;
  const top = GATE_H_M + GATE_TUNNEL.value.clear;
  return gates().map((q) => {
    const ix = gateAlongWall(q.x);
    return { u0: ix - GATE_HALF_M - x0, u1: ix + GATE_HALF_M - x0, top };
  });
}

/** The heights the walls' sky is cut at: fine where the chart curves (high), coarse under its edge, and the gates' top. */
const wallRows = () => [...new Set([NAVE.bottomY, 0, GATE_H_M + GATE_TUNNEL.value.clear, 60, 110, 140, 160, 175, 188, NAVE.wallTopY])].sort((a, b) => a - b);

/**
 * The sky's surface, with no texture (it builds without a canvas): the walls from their foot (under the lake; open where
 * the gates' tunnels come through the south one) and the four faces to the apex, as one geometry whose uv is the sky's
 * chart (data/cielo-nave.ts domePoint, held at its rim past its edge, where it is dark), tessellated finely enough for the
 * chart's curve (40 rows a face); and the lake's bed, on the canvas's corner of plain space (SPACE_PATCH).
 */
export function skySurface(rows = 40): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const put = (p: { x: number; y: number; z: number }) => {
    pos.push(p.x, p.y, p.z);
    const d = domePoint(p);
    const r = Math.hypot(d.x, d.y);
    const k = r > 0.995 ? 0.995 / r : 1;
    uv.push((1 + d.x * k) / 2, (1 + d.y * k) / 2);
  };
  const N = rows;
  const ys = wallRows();
  const holes = gateHoles();
  for (let face = 0; face < 4; face++) {
    // Row j (0 the wall's top … N the apex) has N − j + 1 points across the face.
    const at = (j: number, i: number) => {
      const n = N - j;
      const u = n === 0 ? 0 : (-1 + (2 * i) / n) * NAVE.half * (1 - j / N);
      return facePoint(face, u, (j / N) * FACE_SLANT, 0);
    };
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N - j; i++) {
        put(at(j, i));
        put(at(j, i + 1));
        put(at(j + 1, i));
        if (i < N - j - 1) {
          put(at(j, i + 1));
          put(at(j + 1, i + 1));
          put(at(j + 1, i));
        }
      }
    // The wall under it, from its foot to its top (the same points along its top edge), cut round the gates.
    const us = [...Array.from({ length: N + 1 }, (_, i) => (i / N) * 2 * NAVE.half), ...(face === 0 ? holes.flatMap((h) => [h.u0, h.u1]) : [])].sort((a, b) => a - b);
    for (let i = 0; i + 1 < us.length; i++) {
      const u0 = us[i]!;
      const u1 = us[i + 1]!;
      if (u1 - u0 < 1e-6) continue;
      for (let k = 0; k + 1 < ys.length; k++) {
        const y0 = ys[k]!;
        const y1 = ys[k + 1]!;
        if (face === 0 && y0 >= 0 && holes.some((h) => u0 >= h.u0 - 1e-6 && u1 <= h.u1 + 1e-6 && y1 <= h.top + 1e-6)) continue;
        const a = wallPoint(face, u0, y0);
        const b = wallPoint(face, u1, y0);
        const c = wallPoint(face, u1, y1);
        const d = wallPoint(face, u0, y1);
        for (const p of [a, b, c, a, c, d]) put(p);
      }
    }
  }
  // The lake's bed (D2: «el suelo de la pirámide también es espacio»), on the corner of plain space.
  const { u0, u1 } = SPACE_PATCH;
  const y = SKY.floorY + 0.02;
  const corner = (sx: number, sz: number) => {
    pos.push(HOLLOW.x + sx * NAVE.half, y, HOLLOW.z + sz * NAVE.half);
    uv.push(u0 + ((sx + 1) / 2) * (u1 - u0), u0 + ((sz + 1) / 2) * (u1 - u0));
  };
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) corner(sx, sz);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return geo;
}

/** Where the sky is seen from the island in a direction of its chart (|c| ≤ 1): the hall's surface there, a little in front. */
function skyHit(c: ChartPoint): THREE.Vector3 {
  const th = Math.hypot(c.x, c.y) * ((DOME.thetaMaxDeg * Math.PI) / 180);
  const h = Math.hypot(c.x, c.y) || 1;
  const d = new THREE.Vector3((c.x / h) * Math.sin(th), Math.cos(th), (c.y / h) * Math.sin(th));
  return V3(hallHit(d)).addScaledVector(d, -0.6);
}

/** A soft round dot (the stars' sprite). */
function dotTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d")!;
  puff(g, 16, 16, 16, "rgba(255,255,255,1)", "rgba(255,255,255,0.55)");
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * The stars, as points (crisp from anywhere, one draw call each): over the painted galaxy, faint ones thick along the arms
 * and the disc and a few bright ones everywhere; and under the chart's edge, on the walls' low part and the lake's bed,
 * the dark of space with its stars (D2: «con estrellas y oscuridad»). `n` faint and `bright` over the chart, `nLow` and
 * `brightLow` under it.
 */
function buildStars(n: number, bright: number, nLow: number, brightLow: number): THREE.Points[] {
  const m = milkyWay();
  const r = rng(4242);
  // Every 400 ly of every arm alike (a short arm, as Orion's, gets few: they would crowd round the Sun).
  const along = m.arms.flatMap((a) => armSamples(a.pts, 400).map((q) => ({ q, w: armWidth(a.id, a.major) })));
  const pick = (): ChartPoint => {
    const t = r();
    if (t < 0.55) {
      const { q, w } = along[Math.floor(r() * along.length)]!;
      return galaxyDome({ x: q.x + gauss(r) * 0.45 * w, y: q.y + gauss(r) * 0.45 * w });
    }
    if (t < 0.8) {
      const d = Math.min(60_000, -11_000 * Math.log(Math.max(1e-6, r())));
      const a = r() * Math.PI * 2;
      return galaxyDome({ x: Math.cos(a) * d, y: Math.sin(a) * d });
    }
    const d = Math.sqrt(r());
    const a = r() * Math.PI * 2;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d };
  };
  // Under the chart: the walls from their foot to where the chart fades, and the lake's bed round the island.
  const low = (): THREE.Vector3 => {
    const wallArea = 4 * 2 * NAVE.half * 180;
    const bedArea = (2 * NAVE.half) ** 2 - Math.PI * ISLE.r ** 2;
    if (r() < wallArea / (wallArea + bedArea)) {
      const face = Math.floor(r() * 4);
      const p = V3(wallPoint(face, r() * 2 * NAVE.half, NAVE.bottomY + r() * 180));
      return p.add(new THREE.Vector3(HOLLOW.x - p.x, 0, HOLLOW.z - p.z).normalize().multiplyScalar(0.6));
    }
    for (;;) {
      const x = (r() * 2 - 1) * NAVE.half;
      const z = (r() * 2 - 1) * NAVE.half;
      if (Math.hypot(x, z) > ISLE.r) return new THREE.Vector3(HOLLOW.x + x, SKY.floorY + 0.6, HOLLOW.z + z);
    }
  };
  const tints = [0xcfdcff, 0xf4f6ff, 0xfff1dc, 0xffd9b0, 0xaec6ff];
  const make = (count: number, countLow: number, size: number, name: string, map: THREE.Texture) => {
    const pos: number[] = [];
    const col: number[] = [];
    const c = new THREE.Color();
    for (let i = 0; i < count + countLow; i++) {
      const p = i < count ? skyHit(pick()) : low();
      pos.push(p.x, p.y, p.z);
      c.setHex(tints[Math.floor(r() * tints.length)]!).multiplyScalar(0.55 + r() * 0.45);
      col.push(c.r, c.g, c.b);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    pts.name = name;
    return pts;
  };
  const dot = dotTexture();
  return [make(n, nLow, 2, "nave-estrellas", dot), make(bright, brightLow, 4, "nave-estrellas-brillantes", dot)];
}

/**
 * The hall's sky (null without a canvas: tests, the server): ONE surface from the walls' foot to the apex and the lake's
 * bed, with the Milky Way painted on one canvas (its chart from the island) and the dark of space past it, and the stars
 * as two point clouds. Three draw calls; unlit, unfogged (it is space). The murals go over it (buildMurals).
 */
export function buildSky(): THREE.Group | null {
  if (typeof document === "undefined") return null;
  const group = new THREE.Group();
  group.name = "nave-cielo";
  const gc = document.createElement("canvas");
  gc.width = gc.height = DOME_PX;
  const gg = gc.getContext("2d");
  if (!gg) return null;
  drawGalaxy(gg);
  const gt = new THREE.CanvasTexture(gc);
  gt.colorSpace = THREE.SRGBColorSpace;
  gt.anisotropy = 4;
  const surface = new THREE.Mesh(skySurface(), new THREE.MeshBasicMaterial({ map: gt, side: THREE.DoubleSide, fog: false }));
  surface.name = "nave-cielo-via-lactea";
  group.add(surface);
  for (const p of buildStars(12000, 900, 9000, 600)) group.add(p);
  return group;
}
