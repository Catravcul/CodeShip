/**
 * THE SUN'S STORIES, drawn (D15; data/muros-nave.ts SUN_STORIES; docs/design/montana-hueca.md «El Sol»): five scenes of
 * the Gospels for the Sun's bands, as Jupiter's. FICCIÓN: our own composition after the passages and the public-domain
 * paintings each story names (none could be brought in). Each scene is drawn in a box 160 units tall and as wide as its
 * band asks (`drawSunStory`), figures in their unit box (100 units tall, feet at 0, facing +x), in warm light: the Sun's.
 */

type G = CanvasRenderingContext2D;
type Pt = readonly [number, number];

// ─── Helpers (as s3-wall-art.ts's) ───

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
/** For the statues' test (data/estatuas.ts): each figure's place as painted (the top-level `fig` calls), while set. */
let registro: { u: number; v: number; h: number; dir: number }[] | null = null;
let hondo = 0;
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
function puff(g: G, x: number, y: number, r: number, colour: string, mid?: string) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, colour);
  if (mid) grad.addColorStop(0.4, mid);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}

const INK = "rgba(60,36,20,0.85)";
const SKIN = "#e8b98e";
const DARK = "#c48a5e";

// ─── Figures in robes ───

interface Robed {
  robe: string;
  mantle?: string;
  skin: string;
  hair: string;
  veil?: string;
  beard?: boolean;
  halo?: boolean;
  pose: "pie" | "rodillas" | "sentado";
  arm: "tiende" | "pecho" | "reza" | "alza" | "baston" | "abraza" | "abajo" | "piedra" | "siembra" | "vasija" | "cuenta";
}
/** A figure in a robe, 100 units tall standing (feet at 0, facing +x). */
function robed(g: G, p: Robed) {
  const kneel = p.pose === "rodillas";
  const sit = p.pose === "sentado";
  const sh = kneel ? -58 : sit ? -62 : -78;
  const hem = -2;
  const head = sh - 11;
  if (p.halo) {
    puff(g, 0, head, 40, "rgba(255,250,215,0.95)", "rgba(255,226,140,0.55)");
    g.strokeStyle = "#e9b84a";
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(0, head, 15, 0, Math.PI * 2);
    g.stroke();
  }
  // The robe: from the shoulders to the hem; kneeling, folded under at the knees; seated, the knees forward.
  const robePts: Pt[] = kneel
    ? [[-10, sh], [10, sh], [14, -26], [26, -8], [26, hem], [-16, hem], [-14, -26]]
    : sit
      ? [[-10, sh], [10, sh], [12, -28], [30, -26], [30, hem], [20, hem], [18, -16], [-14, -14], [-14, -30]]
      : [[-11, sh], [11, sh], [17, hem], [-17, hem]];
  poly(g, robePts, p.robe, INK, 1.2);
  line(g, [[0, sh + 4], [kneel ? 4 : 1, sit ? -16 : hem]], 1, "rgba(0,0,0,0.12)");
  if (p.mantle) poly(g, [[-11, sh], [4, sh - 1], [-2, sh + 26], [-14, kneel || sit ? -12 : -18], [-16, kneel || sit ? -14 : -20]], p.mantle, INK, 1);
  const A = (pts: Pt[]) => {
    line(g, [[8, sh + 3], ...pts], 6.5, INK);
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
    case "abajo":
      // Reaching to the ground: writing in the dust, or letting a stone fall.
      A([[18, sh + 20], [28, kneel ? -4 : sh + 46]]);
      break;
    case "piedra":
      A([[14, sh - 10], [10, sh - 24]]);
      ell(g, 10, sh - 29, 5, 4, "#9a948a");
      break;
    case "siembra":
      // The arm swung out, scattering seed from the hand; the bag at the hip.
      A([[20, sh + 4], [34, sh + 2]]);
      ell(g, -8, sh + 34, 9, 8, "#c9b48a");
      for (let i = 0; i < 6; i++) disc(g, 38 + i * 4, sh + 6 + (i % 3) * 5 + i * 2, 1.2, "#f4e6b8");
      break;
    case "vasija":
      // A small jar of oil, pouring (Lc 10:34).
      A([[18, sh + 18], [26, sh + 24]]);
      poly(g, [[24, sh + 18], [32, sh + 16], [34, sh + 26], [26, sh + 30]], "#a0603a", INK, 0.8);
      line(g, [[33, sh + 27], [36, sh + 40]], 1.4, "rgba(230,200,90,0.9)");
      break;
    case "cuenta":
      // Telling a story: the open hand raised before him.
      A([[20, sh + 2], [30, sh - 12]]);
      break;
  }
  if (p.veil) poly(g, [[-9, head - 9], [7, head - 10], [10, head + 2], [8, sh + 14], [-12, sh + 16], [-12, head]], p.veil, INK, 1);
  ell(g, 1, head, 7, 8.5, p.skin);
  if (!p.veil) poly(g, [[-7, head - 2], [-6, head - 9], [2, head - 10], [8, head - 5], [6, head - 7], [0, head - 6], [-4, head + 2], [-4, sh + 2], [-8, sh + 2]], p.hair);
  if (p.beard) poly(g, [[-2, head + 4], [7, head + 3], [5, head + 10], [0, head + 11]], p.hair);
  disc(g, 5, head - 1, 0.9, "#3a2414");
}
/** Jesus as the healing showed him (T24): white robe, red mantle, halo. */
const JESUS = (arm: Robed["arm"], pose: Robed["pose"] = "pie"): Robed => ({ robe: "#fbf7ee", mantle: "#b4322a", skin: SKIN, hair: "#5a3a22", beard: true, halo: true, pose, arm });

/** A man lying on the ground (on a mat, or wounded on the road), his head to the left, raising himself a little. */
function lying(g: G, x: number, y: number, s: number, cloth: string, mat: boolean) {
  if (mat) poly(g, [[x - 20 * s, y], [x + 48 * s, y], [x + 44 * s, y - 4 * s], [x - 16 * s, y - 4 * s]], "#8a5a34", INK, 1.2);
  poly(g, [[x - 12 * s, y - 4 * s], [x + 40 * s, y - 5 * s], [x + 38 * s, y - 13 * s], [x + 6 * s, y - 15 * s], [x - 4 * s, y - 22 * s], [x - 14 * s, y - 18 * s]], cloth, INK, 1.2);
  line(g, [[x - 2 * s, y - 16 * s], [x + 2 * s, y - 6 * s]], 3 * s, SKIN);
  ell(g, x - 10 * s, y - 27 * s, 5 * s, 5.8 * s, SKIN);
  poly(g, [[x - 15 * s, y - 29 * s], [x - 8 * s, y - 33 * s], [x - 4 * s, y - 30 * s], [x - 12 * s, y - 26 * s]], "#4a3222");
}

/** A donkey, standing, facing +x, `s` its scale (~40 units long). */
function donkey(g: G, x: number, y: number, s: number) {
  const c = "#8d7d6a";
  for (const lx of [4, 10, 28, 34]) line(g, [[x + lx * s, y - 16 * s], [x + lx * s, y]], 3 * s, "#6e5f4e");
  ell(g, x + 19 * s, y - 22 * s, 19 * s, 9 * s, c);
  poly(g, [[x + 34 * s, y - 26 * s], [x + 42 * s, y - 40 * s], [x + 50 * s, y - 36 * s], [x + 40 * s, y - 22 * s]], c);
  ell(g, x + 50 * s, y - 37 * s, 7 * s, 4.5 * s, c, 0.5);
  poly(g, [[x + 42 * s, y - 42 * s], [x + 44 * s, y - 54 * s], [x + 46 * s, y - 42 * s]], c);
  line(g, [[x, y - 24 * s], [x - 4 * s, y - 12 * s]], 1.6 * s, "#5a4a3a");
  // A saddle cloth.
  poly(g, [[x + 12 * s, y - 31 * s], [x + 26 * s, y - 31 * s], [x + 27 * s, y - 18 * s], [x + 11 * s, y - 18 * s]], "#a8432c", INK, 0.8);
}

/** Warm light, the ground and a far land: the setting of every story. */
function setting(g: G, W: number, ground: string, far: string) {
  const sky = g.createLinearGradient(0, 0, 0, 160);
  sky.addColorStop(0, "#ffe9b0");
  sky.addColorStop(0.55, "#f6cf86");
  sky.addColorStop(1, "#d9aa6c");
  g.fillStyle = sky;
  g.fillRect(0, 0, W, 160);
  poly(g, [[0, 112], [W * 0.18, 96], [W * 0.4, 106], [W * 0.62, 92], [W * 0.84, 104], [W, 98], [W, 130], [0, 130]], far);
  box(g, 0, 126, W, 160, ground);
}

/** The story's name, small, at the scene's foot. */
function caption(g: G, W: number, text: string) {
  g.font = "600 11px system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineWidth = 3;
  g.strokeStyle = "rgba(90,40,0,0.55)";
  g.strokeText(text, W / 2, 151);
  g.fillStyle = "#fffaf0";
  g.fillText(text, W / 2, 151);
}

// ─── The stories ───

/** (a) Christ heals at the pool of Bethesda (Jn 5:1–9): the man on his mat, the blind, a mother with her child. */
function betesda(g: G, W: number) {
  setting(g, W, "#c69d68", "#e8d0a0");
  const c = W / 2;
  // The porch: columns and their architrave.
  for (const s of [-1, 1])
    for (const k of [0.34, 0.46]) {
      const x = c + s * k * W;
      box(g, x - 4, 18, x + 4, 128, "#efe0bf");
      box(g, x - 5.5, 14, x + 5.5, 20, "#e2cfa6");
    }
  box(g, 0, 8, W, 15, "#e8d6ae");
  // The pool along the bottom, with its steps.
  const water = g.createLinearGradient(0, 132, 0, 160);
  water.addColorStop(0, "#5fa3a8");
  water.addColorStop(1, "#2f6f7e");
  g.fillStyle = water;
  g.fillRect(0, 134, W, 26);
  box(g, 0, 128, W, 134, "#b88a58");
  for (let i = 0; i < 10; i++) line(g, [[W * 0.06 + i * W * 0.09, 142 + (i % 3) * 5], [W * 0.1 + i * W * 0.09, 142 + (i % 3) * 5]], 1.6, "rgba(255,255,255,0.35)");
  puff(g, c - 20, 60, 90, "rgba(255,252,230,0.9)", "rgba(255,236,170,0.45)");
  // Left: a blind elder with his staff led by a child; a mother kneels with her sick child.
  fig(g, c - 0.36 * W, 128, 80, 1, () => robed(g, { robe: "#7d6a8e", skin: DARK, hair: "#d8d2c6", beard: true, pose: "pie", arm: "baston" }));
  fig(g, c - 0.28 * W, 128, 50, 1, () => robed(g, { robe: "#c9894a", skin: SKIN, hair: "#2a1a10", pose: "pie", arm: "tiende" }));
  fig(g, c - 0.17 * W, 128, 78, 1, () => robed(g, { robe: "#4f6f9a", skin: SKIN, hair: "#2a1a10", veil: "#d8c9a6", pose: "rodillas", arm: "abraza" }));
  ell(g, c - 0.17 * W + 22, 104, 5, 8, "#efe6d4");
  disc(g, c - 0.17 * W + 24, 95, 3.2, SKIN);
  // The man on his mat («Levántate, toma tu camilla y anda»), and Christ reaching out to him.
  lying(g, c + 34, 128, 1.1, "#ece4d2", true);
  fig(g, c - 6, 128, 104, 1, () => robed(g, JESUS("tiende")));
  // Right: a woman prays; a healed man raises his crutch.
  fig(g, c + 0.24 * W, 128, 70, -1, () => robed(g, { robe: "#b0563c", skin: SKIN, hair: "#3a2414", veil: "#e9dcc0", pose: "rodillas", arm: "reza" }));
  fig(g, c + 0.36 * W, 128, 78, -1, () => robed(g, { robe: "#8a9a6a", skin: DARK, hair: "#3a2a1a", beard: true, pose: "pie", arm: "alza" }));
  caption(g, W, "Cristo cura a la gente · Juan 5");
}

/** (b) The good Samaritan (Lc 10:30–35): he kneels by the wounded man and pours oil; the priest and the Levite walk on. */
function samaritano(g: G, W: number) {
  setting(g, W, "#c9a46e", "#d8b886");
  // The road down to Jericho: rocky hills.
  poly(g, [[0, 100], [W * 0.2, 70], [W * 0.36, 92], [W * 0.5, 64], [W * 0.7, 90], [W * 0.86, 72], [W, 94], [W, 128], [0, 128]], "#c89c62", "rgba(120,80,40,0.4)", 1);
  poly(g, [[W * 0.5, 128], [W * 0.62, 98], [W * 0.7, 98], [W, 128]], "#d9b98a");
  // Far off on the road, the priest and the Levite going away (small, their backs turned).
  fig(g, W * 0.8, 104, 26, 1, () => robed(g, { robe: "#e8e0cc", mantle: "#4a5a8a", skin: SKIN, hair: "#2a1a10", beard: true, pose: "pie", arm: "pecho" }));
  fig(g, W * 0.9, 106, 24, 1, () => robed(g, { robe: "#6a7a9a", skin: SKIN, hair: "#2a1a10", beard: true, pose: "pie", arm: "pecho" }));
  // The donkey that will carry him to the inn.
  donkey(g, W * 0.56, 128, 1.05);
  // The wounded man on the road, half stripped (Lc 10:30), and the Samaritan kneeling over him with the oil.
  lying(g, W * 0.16, 132, 1.15, "#d8cfbe", false);
  line(g, [[W * 0.16 + 6, 118], [W * 0.16 + 20, 116]], 2, "#c43c2c");
  fig(g, W * 0.42, 130, 84, -1, () => robed(g, { robe: "#3f6f6a", mantle: "#c58a3a", skin: DARK, hair: "#2a1a10", beard: true, pose: "rodillas", arm: "vasija" }));
  caption(g, W, "El buen samaritano · Lucas 10");
}

/** (c) Zacchaeus (Lc 19:1–10): up in the sycamore to see Jesus, who calls him down; he will give back what he took. */
function zaqueo(g: G, W: number) {
  setting(g, W, "#c69d68", "#e2c898");
  // Jericho's houses behind.
  for (const [x, w, h] of [[0.04, 0.16, 34], [0.2, 0.12, 26], [0.84, 0.14, 30]] as const) {
    box(g, W * x, 128 - h, W * (x + w), 128, "#e9d6ae");
    box(g, W * x + 6, 128 - h + 8, W * x + 12, 128 - h + 16, "#7a5a3a");
  }
  // The sycamore fig: a short thick trunk and wide low boughs.
  const tx = W * 0.68;
  poly(g, [[tx - 9, 128], [tx - 6, 74], [tx + 6, 74], [tx + 10, 128]], "#7a5a3a", INK, 1);
  line(g, [[tx, 78], [tx - 40, 56]], 6, "#7a5a3a");
  line(g, [[tx, 80], [tx + 44, 60]], 6, "#7a5a3a");
  for (const [x, y, r] of [[-46, 44, 22], [-18, 30, 26], [16, 28, 26], [46, 44, 22], [0, 50, 24]] as const) ell(g, tx + x, y, r, r * 0.7, "#5f7f45");
  for (let i = 0; i < 14; i++) disc(g, tx - 50 + ((i * 37) % 100), 26 + ((i * 23) % 36), 3, "#8a9a5a");
  // Zacchaeus on the bough, short, his hand on his purse.
  fig(g, tx - 26, 62, 38, -1, () => robed(g, { robe: "#8a4a7a", skin: SKIN, hair: "#2a1a10", beard: true, pose: "sentado", arm: "pecho" }));
  ell(g, tx - 30, 50, 3.5, 4, "#c9a23a");
  // Jesus looks up and calls him («Zaqueo, baja pronto»); the crowd round him.
  fig(g, W * 0.4, 130, 98, 1, () => robed(g, JESUS("cuenta")));
  fig(g, W * 0.24, 130, 80, 1, () => robed(g, { robe: "#5a7a9a", skin: DARK, hair: "#2a1a10", beard: true, pose: "pie", arm: "pecho" }));
  fig(g, W * 0.12, 130, 74, 1, () => robed(g, { robe: "#b0663c", skin: SKIN, hair: "#2a1a10", veil: "#e9dcc0", pose: "pie", arm: "reza" }));
  // At his feet, the coins he will give back fourfold (19:8).
  for (let i = 0; i < 5; i++) ell(g, W * 0.56 + i * 6, 130 - (i % 2) * 2, 3.2, 1.6, "#e0b040");
  caption(g, W, "Zaqueo · Lucas 19");
}

/** (d) The woman they were going to stone (Jn 8:1–11): Jesus stands between, writes in the dust; the men drop their stones and go. */
function adultera(g: G, W: number) {
  setting(g, W, "#d6b484", "#ecd8b0");
  // The Temple's court: a colonnade behind.
  box(g, 0, 30, W, 36, "#efe0bf");
  for (let x = W * 0.04; x < W; x += W * 0.08) box(g, x - 3.5, 36, x + 3.5, 124, "#f1e4c6");
  box(g, 0, 122, W, 128, "#e2cfa6");
  puff(g, W * 0.36, 70, 100, "rgba(255,252,230,0.85)", "rgba(255,236,170,0.4)");
  // The woman, behind Jesus, her hands at her breast; another woman comes to cover her with a mantle.
  fig(g, W * 0.18, 132, 86, 1, () => robed(g, { robe: "#c94f5a", skin: SKIN, hair: "#6a2a14", veil: "#f0e2c8", pose: "pie", arm: "pecho" }));
  fig(g, W * 0.08, 132, 80, 1, () => robed(g, { robe: "#6a7aa0", skin: DARK, hair: "#2a1a10", veil: "#e2d6bc", pose: "pie", arm: "abraza" }));
  // Jesus, bent to the ground between her and them, writing with his finger (8:6, 8:8).
  fig(g, W * 0.38, 132, 96, 1, () => robed(g, JESUS("abajo", "rodillas")));
  for (let i = 0; i < 4; i++) line(g, [[W * 0.38 + 30 + i * 6, 134 + (i % 2)], [W * 0.38 + 34 + i * 6, 132 + (i % 2) * 2]], 1, "rgba(90,60,30,0.7)");
  // The men: the eldest first, they drop their stones and go (8:9); one still holds his.
  const men: [number, Robed["arm"], number, string][] = [
    [0.56, "abajo", 1, "#7a6a5a"],
    [0.66, "piedra", -1, "#4f5f7a"],
    [0.77, "pecho", -1, "#8a7a4a"],
    [0.88, "pecho", -1, "#5a6a4a"],
  ];
  for (const [x, arm, dir, robe] of men) fig(g, W * x, 132, 84, dir, () => robed(g, { robe, skin: DARK, hair: x > 0.8 ? "#d8d2c6" : "#2a1a10", beard: true, pose: "pie", arm }));
  for (const [x, y] of [[0.6, 133], [0.62, 136], [0.72, 134], [0.83, 136], [0.93, 133]] as const) ell(g, W * x, y, 4, 3, "#9a948a");
  caption(g, W, "«El que esté libre de pecado…» · Juan 8");
}

/** (e) Jesus tells the parable of the sower from a boat (Mt 13:1–9): the crowd on the shore; the seed on the path, the rocks, the thorns and the good earth. */
function sembrador(g: G, W: number) {
  setting(g, W, "#9a7a4a", "#cbb489");
  // The lake on the left, Jesus seated in the boat telling it; the crowd sits on the shore.
  const lake = g.createLinearGradient(0, 100, 0, 160);
  lake.addColorStop(0, "#7fb0b4");
  lake.addColorStop(1, "#3f7f8a");
  g.fillStyle = lake;
  g.fillRect(0, 104, W * 0.3, 56);
  poly(g, [[W * 0.03, 124], [W * 0.25, 124], [W * 0.22, 138], [W * 0.06, 138]], "#7a5232", INK, 1);
  line(g, [[W * 0.18, 124], [W * 0.18, 70]], 2, "#6a4a2a");
  fig(g, W * 0.1, 126, 78, 1, () => robed(g, JESUS("cuenta", "sentado")));
  const crowd: [number, string, boolean][] = [
    [0.33, "#b0663c", true],
    [0.39, "#5a7a9a", false],
    [0.45, "#8a9a6a", true],
    [0.51, "#7d6a8e", false],
  ];
  for (const [x, robe, veil] of crowd) fig(g, W * x, 132, 58, -1, () => robed(g, { robe, skin: x > 0.4 ? DARK : SKIN, hair: "#2a1a10", beard: !veil, ...(veil ? { veil: "#e9dcc0" } : {}), pose: "sentado", arm: "pecho" }));
  // What he tells: the sower walks his field, the seed falls on four grounds (13:4–8).
  const f0 = W * 0.58;
  box(g, f0, 112, W, 128, "#b48a56");
  // On the path: birds come and eat it.
  for (const [x, y] of [[0.62, 106], [0.66, 100], [0.7, 108]] as const) {
    ell(g, W * x, y, 5, 3, "#3a3a44");
    poly(g, [[W * x - 2, y - 1], [W * x + 4, y - 8], [W * x + 5, y - 1]], "#4a4a54");
  }
  // On the rocks: it sprouts and withers.
  for (const x of [0.75, 0.79]) {
    ell(g, W * x, 118, 9, 6, "#a69c8a");
    line(g, [[W * x, 112], [W * x + 2, 104]], 1.2, "#b8a04a");
  }
  // Among the thorns: choked.
  for (let i = 0; i < 4; i++) line(g, [[W * 0.84 + i * 4, 124], [W * 0.82 + i * 5, 104], [W * 0.86 + i * 3, 96]], 1.4, "#4a5a2a");
  // In good earth: tall wheat, thirty, sixty and a hundredfold.
  for (let i = 0; i < 9; i++) {
    const x = W * 0.91 + i * 3;
    line(g, [[x, 126], [x + 1, 84 + (i % 3) * 4]], 1.4, "#c8a03a");
    ell(g, x + 1, 82 + (i % 3) * 4, 2, 5, "#e0b84a");
  }
  fig(g, W * 0.72, 128, 82, 1, () => robed(g, { robe: "#a08a5a", skin: DARK, hair: "#2a1a10", beard: true, pose: "pie", arm: "siembra" }));
  caption(g, W, "Jesús cuenta la parábola del sembrador · Mateo 13");
}

const STORIES: Record<string, (g: G, W: number) => void> = { betesda, samaritano, zaqueo, adultera, sembrador };

/** A story of the Sun drawn in a box (x0, y0, w × h): its scene, 160 units tall, scaled to the box. */
export function drawSunStory(g: G, id: string, x0: number, y0: number, w: number, h: number): void {
  const draw = STORIES[id];
  if (!draw) return;
  const k = h / 160;
  g.save();
  g.beginPath();
  g.rect(x0, y0, w, h);
  g.clip();
  g.translate(x0, y0);
  g.scale(k, k);
  draw(g, w / k);
  g.restore();
}

/** The stories this file draws (data/muros-nave.ts SUN_STORIES ids). */
export const SUN_STORY_IDS = Object.keys(STORIES);

/** The figures a story paints in a box W × 160 (their middle across, their feet, their height, their way), with `g` any canvas (a stand-in in tests). */
export function figurasDelSolDibujadas(g: G, id: string, W: number): { u: number; v: number; h: number; dir: number }[] {
  registro = [];
  try {
    drawSunStory(g, id, 0, 0, W, 160);
    return registro;
  } finally {
    registro = null;
  }
}
