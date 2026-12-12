import { CULTURES, EGYPT_GODS, GLYPH_PHRASES, MURAL_FRAME, MURAL_PLANETS, MURAL_SCENES, OLYMPIANS, SUN_STORIES, type ArtKind, type EgyptGod, type MuralScene, type Olympian } from "@modules/aerial-sanctuary/data/muros-nave";
import { repartir } from "@modules/aerial-sanctuary/data/estatuas";
import { drawSunStory } from "./s3-sol-historias";

/**
 * THE MURALS' PAINTING (D2, D15–D17, D31; back with D57, T58): the murals of seven cultures, round as planets, and the
 * Sun's, painted on a canvas EXACTLY as they were on the hall's wall (T36–T42). Since D77 (T68) they are recreated as
 * STATUES (data/estatuas.ts, s3-estatuas.ts), each figure where this painting puts it: the painting is the reference, and
 * s3-murales-lienzo.test.ts checks every statue against its own drawing calls (`figurasDibujadas`). `pintarMural` (the
 * disc with its relief heights, T58) is no longer drawn in the hall (T58's relief, retired: s3-murales-relieve.ts).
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
  if (registro && hondo === 0) registro.push({ u: cx, v: base, h, dir });
  hondo++;
  g.save();
  g.translate(cx, base);
  g.scale((dir * h) / 100, h / 100);
  draw();
  g.restore();
  hondo--;
}
/** For the statues' test (data/estatuas.ts): each figure's place as painted (the top-level `fig` calls), while set. */
let registro: { u: number; v: number; h: number; dir: number }[] | null = null;
let hondo = 0;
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

/** A register's figures laid out over its width: data/estatuas.ts `repartir` (the statues stand where these are painted). */
const layout = repartir;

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

// ─── The murals, as painted on the wall (T36–T42) ───

/** The drawings are made for scenes 160 px tall (as wide as asked). */
const SCENE_H = 160;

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

/** The murals' one ground (D31, data/muros-nave.ts MURAL_FRAME) as an rgb triple for rgba(). */
const FRAME_RGB = (() => {
  const n = parseInt(MURAL_FRAME.hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
})();

/** What the relief needs of a mural: its id and name, its culture and scenes, scenes a band, Saturn's rings' width. */
export interface MuralDisc {
  readonly id: string;
  readonly name: string;
  readonly kind?: ArtKind;
  readonly scenes: readonly string[];
  readonly perBand: number;
  /** Its painted width over its body's (Saturn: its rings). */
  readonly sx: number;
}

/** The Sun's mural and the eight planets', as they were on the wall (data/muros-nave.ts MURAL_PLANETS: perBand, ring). */
export const MURALES: readonly MuralDisc[] = [
  { id: "sol", name: "El Sol", scenes: SUN_STORIES.map((s) => s.id), perBand: 2, sx: 1 },
  ...MURAL_PLANETS.map((p): MuralDisc => ({ id: p.id, name: p.name, kind: p.kind, scenes: p.scenes, perBand: p.perBand ?? 1, sx: p.ring ?? 1 })),
];

/**
 * THE HEIGHTS (nuestro, D57): grey levels of the height canvas (0 the back, 255 the top). A scene's ground sits low, the
 * stone frame and its belts a little higher (they frame the scenes as a carved panel's mouldings), the figures stand out
 * from the ground up to the top, and the writing on the caps stands out of the frame.
 */
export const ALTO = { fondo: 30, marco: 120, figura: 255, letras: 215, anillos: 95 } as const;

/** A scene's figures as heights: whatever differs from its ground (its commonest colour) stands out, softened at its edges. */
function relieveDe(c: HTMLCanvasElement): HTMLCanvasElement {
  const w = c.width;
  const h = c.height;
  const src = c.getContext("2d")!.getImageData(0, 0, w, h).data;
  const count = new Map<number, number>();
  for (let i = 0; i < src.length; i += 16) {
    const k = ((src[i]! >> 4) << 8) | ((src[i + 1]! >> 4) << 4) | (src[i + 2]! >> 4);
    count.set(k, (count.get(k) ?? 0) + 1);
  }
  let mode = 0;
  let best = -1;
  for (const [k, n] of count) if (n > best) [best, mode] = [n, k];
  const r0 = ((mode >> 8) & 15) * 16 + 8;
  const g0 = ((mode >> 4) & 15) * 16 + 8;
  const b0 = (mode & 15) * 16 + 8;
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const og = out.getContext("2d")!;
  const img = og.createImageData(w, h);
  const d = img.data;
  const span = ALTO.figura - ALTO.fondo;
  for (let i = 0; i < src.length; i += 4) {
    const diff = Math.max(Math.abs(src[i]! - r0), Math.abs(src[i + 1]! - g0), Math.abs(src[i + 2]! - b0));
    const t = Math.max(0, Math.min(1, (diff - 14) / 40));
    const v = ALTO.fondo + span * t * t * (3 - 2 * t);
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = 255;
  }
  og.putImageData(img, 0, 0);
  // Rounded: blurred into itself (a carved figure's edges slope).
  const soft = document.createElement("canvas");
  soft.width = w;
  soft.height = h;
  const sg = soft.getContext("2d")!;
  sg.filter = `blur(${Math.max(1, h / 90)}px)`;
  sg.drawImage(out, 0, 0);
  sg.filter = "none";
  sg.globalAlpha = 0.45;
  sg.drawImage(out, 0, 0);
  return soft;
}

/** A grey of a height level. */
const grey = (v: number) => `rgb(${v},${v},${v})`;

/**
 * A mural's bands in its disc (clipped to it): `rows` bands between the caps at ±`cap` radii, each with its scenes side
 * by side, the seams and belts and the caps of the one neutral ground (D31), and its two lines of writing on the caps.
 * The same on `hg`, the heights (each scene drawn once on its own canvas, then laid on both).
 */
function bandedDisc(g: G, hg: G, cx: number, cy: number, R: number, cap: number, rows: number, sceneIds: (k: number) => string[], draw: (c: G, id: string, w: number, h: number) => void, top: string, bottom: string, topPx: number, bottomPx: number, belt: number) {
  for (const c of [g, hg]) {
    c.save();
    c.beginPath();
    c.arc(cx, cy, R, 0, Math.PI * 2);
    c.clip();
  }
  disc(g, cx, cy, R, MURAL_FRAME.hex);
  disc(hg, cx, cy, R, grey(ALTO.marco));
  const hr = (2 * cap * R) / rows;
  const seam = `rgba(${FRAME_RGB},1)`;
  for (let k = 0; k < rows; k++) {
    const y = cy - cap * R + k * hr;
    const ym = y + hr / 2 - cy;
    const w = 2 * Math.sqrt(R * R - ym * ym);
    const ids = sceneIds(k);
    ids.forEach((id, i) => {
      const sw = w / ids.length;
      const x = cx - w / 2 + i * sw;
      // The scene on its own canvas, at the drawings' 160 px tall, then on the mural and, as heights, on hg.
      const sc = document.createElement("canvas");
      sc.width = Math.max(SCENE_H / 2, Math.round((SCENE_H * sw) / hr));
      sc.height = SCENE_H;
      const c2 = sc.getContext("2d")!;
      draw(c2, id, sc.width, sc.height);
      g.drawImage(sc, x, y, sw, hr);
      hg.drawImage(relieveDe(sc), x, y, sw, hr);
      if (i > 0)
        for (const [c, col] of [[g, seam], [hg, grey(ALTO.marco)]] as const) box(c, x - belt * 0.6, y, x + belt * 0.6, y + hr, col);
    });
    // A belt of the ground between bands.
    box(g, cx - R, y - belt, cx + R, y + belt, seam);
    box(hg, cx - R, y - belt, cx + R, y + belt, grey(ALTO.marco));
  }
  box(g, cx - R, cy + cap * R - belt, cx + R, cy + cap * R + belt, seam);
  box(hg, cx - R, cy + cap * R - belt, cx + R, cy + cap * R + belt, grey(ALTO.marco));
  const yName = cap + (1 - cap) * 0.43;
  const chord = 2 * Math.sqrt(1 - yName * yName) * R * 0.92;
  const shade = "rgba(0,0,0,0.5)";
  fitText(g, top, cx, cy - yName * R, R * topPx, chord, MURAL_FRAME.ink, shade);
  fitText(g, bottom, cx, cy + yName * R, R * bottomPx, chord, MURAL_FRAME.ink, shade);
  fitText(hg, top, cx, cy - yName * R, R * topPx, chord, grey(ALTO.letras), grey(ALTO.letras));
  fitText(hg, bottom, cx, cy + yName * R, R * bottomPx, chord, grey(ALTO.letras), grey(ALTO.letras));
  g.restore();
  hg.restore();
}

/** Saturn's rings as heights: a flat band a little under the frame, behind the body or (its near half) over it. */
function ringHeights(hg: G, cx: number, cy: number, R: number, outer: number, front: boolean) {
  hg.save();
  if (front) {
    hg.beginPath();
    hg.rect(cx - outer * R - 4, cy, 2 * outer * R + 8, R);
    hg.clip();
  }
  hg.translate(cx, cy);
  hg.rotate(-0.08);
  hg.scale(1, 0.3);
  hg.strokeStyle = grey(front ? ALTO.marco + 20 : ALTO.anillos);
  hg.lineWidth = (outer - 1.12) * R;
  hg.beginPath();
  hg.arc(0, 0, ((1.12 + outer) / 2) * R, 0, Math.PI * 2);
  hg.stroke();
  hg.restore();
}

/**
 * A mural in a square canvas of `px` (its painted edge 1,015 of its body's radius from the middle, or Saturn's rings'),
 * as on the wall: its colours (`color`) and its heights (`alto`, grey, ALTO), and how far its body's radius is in it (`R`,
 * px). Null without a canvas (tests, the server).
 */
export function pintarMural(d: MuralDisc, px: number): { color: HTMLCanvasElement; alto: HTMLCanvasElement; R: number } | null {
  if (typeof document === "undefined") return null;
  const make = () => {
    const c = document.createElement("canvas");
    c.width = px;
    c.height = px;
    return c;
  };
  const color = make();
  const alto = make();
  const g = color.getContext("2d");
  const hg = alto.getContext("2d");
  if (!g || !hg) return null;
  glyphCursor = 0;
  const H = px / 2;
  const R = H / (BORDE * d.sx);
  if (d.id === "sol") {
    const rows = 1 + Math.max(...SUN_STORIES.map((s) => s.band));
    bandedDisc(
      g, hg, H, H, R, 0.84, rows,
      (k) => SUN_STORIES.filter((s) => s.band === k).map((s) => s.id),
      (c, id, w, h) => drawSunStory(c, id, 0, 0, w, h),
      "EL SOL", "Jesús de Nazaret · composición nuestra (ficción)", 0.07, 0.045, 2.5,
    );
    return { color, alto, R };
  }
  // A planet (D16: «lo único importante es el mural»): its scenes in bands, its names on the caps, Saturn's rings (D31).
  if (d.sx > 1) {
    saturnRings(g, H, H, R, d.sx * 0.98, false);
    ringHeights(hg, H, H, R, d.sx * 0.98, false);
  }
  const per = d.perBand;
  const rows = Math.ceil(d.scenes.length / per);
  bandedDisc(
    g, hg, H, H, R, 0.8, rows,
    (k) => d.scenes.slice(k * per, k * per + per),
    (c, id, w, h) => DRAW[MURAL_SCENES.find((s) => s.id === id)!.kind](c, 0, 0, w, h, MURAL_SCENES.find((s) => s.id === id)!),
    d.name.toUpperCase(), cultureName(d), 0.1, 0.085, 2,
  );
  if (d.sx > 1) {
    saturnRings(g, H, H, R, d.sx * 0.98, true);
    ringHeights(hg, H, H, R, d.sx * 0.98, true);
  }
  return { color, alto, R };
}

/** How far a mural's painting reaches past its body, in body radii: its painted edge's soft pixel (D16: no rim). */
export const BORDE = 1.015;

/** The figures a planet's scene paints in a box W × 160 (their middle across, their feet, their height, their way), with `g` any canvas (a stand-in in tests). Greek scenes paint each figure twice (its shadow first): both are listed. */
export function figurasDibujadas(g: G, id: string, W: number): { u: number; v: number; h: number; dir: number }[] {
  const sc = MURAL_SCENES.find((s) => s.id === id)!;
  registro = [];
  try {
    DRAW[sc.kind](g, 0, 0, W, SCENE_H, sc);
    return registro;
  } finally {
    registro = null;
  }
}
