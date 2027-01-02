import * as THREE from "three";
import { GATE_TUNNEL, HOLLOW, NAVE, gateAlongWall } from "@modules/aerial-sanctuary/data/montana";
import { GATE_H_M, GATE_HALF_M, gates } from "@modules/aerial-sanctuary/data/bioma-island";
import { DOME, DOME_PER_LY, MILKY, SGR_A, domePoint, domePointAbajo, galaxyDome, milkyWay, type ChartPoint } from "@modules/aerial-sanctuary/data/cielo-nave";
import { spherePoint } from "@modules/aerial-sanctuary/data/esfera";
import { sphereSurface, type SphereGap } from "./s3-esfera";
import { hallHit } from "@modules/aerial-sanctuary/data/muros-nave";
import { CONSTELLATIONS, CONSTELLATION_PULL_M, SKY_STARS, apexWorld, constellationLabel, constellationPaths, skyChart } from "@modules/aerial-sanctuary/data/constelaciones";

/**
 * The sky of the hall, which is all space (D2; data/cielo-nave.ts, docs/design/montana-hueca.md): the upper half's sky
 * from the lake's surface to the apex (buildSky): the Milky Way as a map round where Sagittarius A* is on it, at the
 * apex, with the constellations round it (buildConstellations), on one canvas, the stars as points; a background (D43:
 * the black hole itself, in 3D, is at the sphere's lower pole since D78, the solar system in its middle:
 * s3-centro-galactico.ts). The murals that were here (T24–T46) are in spheres since T50 (D43), as statues since T68 (D77:
 * s3-estatuas.ts).
 */

type G = CanvasRenderingContext2D;

// ─── Drawing helpers ───

function disc(g: G, x: number, y: number, r: number, colour: string) {
  g.fillStyle = colour;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
/** A small deterministic random, so each register is the same every time it is drawn. */
function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// ─── The sky (D2, D31) and the constellations round where Sagittarius A* is on its chart ───

const V3 = (p: { x: number; y: number; z: number }) => new THREE.Vector3(p.x, p.y, p.z);

/** Whether a point is in a gate's mouth on the south wall (a thread there would hang across the tunnel). */
function inGateMouth(p: { x: number; y: number; z: number }): boolean {
  const top = GATE_H_M + GATE_TUNNEL.value.clear;
  if (p.z > HOLLOW.z - NAVE.r + 30 || p.y < -1 || p.y > top + 2) return false;
  return gates().some((q) => Math.abs(p.x - gateAlongWall(q.x)) < GATE_HALF_M + 2);
}

/**
 * The constellations' figures round where Sagittarius A* is on the chart, at the apex (D17, D31, data/constelaciones.ts):
 * ONE line mesh (one draw call), 1 px, added light, over the sky. (The planets' orbits were threads on the walls until
 * T50: they go round the Sun in the middle now, s3-centro-galactico.ts.)
 */
export function buildThreads(): THREE.LineSegments {
  const pos: number[] = [];
  const col: number[] = [];
  const seg = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }, c: readonly [number, number, number]) => {
    if (inGateMouth(a) || inGateMouth(b)) return;
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    col.push(...c, ...c);
  };
  for (const path of constellationPaths()) {
    const pts = path.pts.map((c) => apexWorld(c));
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i]!, pts[i + 1]!, FIGURE_RGB);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  lines.name = "nave-constelaciones";
  return lines;
}
/** The figures' lines: a faint blue, as the IAU's and the planetariums' charts. */
const FIGURE_RGB = [0.22, 0.34, 0.55] as const;

/** The constellations' stars as points (one draw call), brighter the brighter they are (their V magnitude). */
function buildConstellationStars(): THREE.Points | null {
  if (typeof document === "undefined") return null;
  const pos: number[] = [];
  const col: number[] = [];
  const c = new THREE.Color();
  for (const s of SKY_STARS) {
    const p = apexWorld(skyChart(s.raDeg, s.decDeg), CONSTELLATION_PULL_M + 0.3);
    pos.push(p.x, p.y, p.z);
    // Magnitude 1 full, 5,5 a fifth; a little warmer for Antares.
    const k = Math.max(0.22, Math.min(1, 1 - (s.mag - 1) / 5.6));
    c.setHex(s.name.includes("Antares") ? 0xffb27a : 0xe8efff).multiplyScalar(k);
    col.push(c.r, c.g, c.b);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 6, sizeAttenuation: false, vertexColors: true, map: dotTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  pts.name = "nave-constelaciones-estrellas";
  return pts;
}

// ─── The sky: all the hall is space (data/cielo-nave.ts, D2): the Milky Way centred on Sagittarius A* (D31), the dark under it ───

/** The sky's chart (data/cielo-nave.ts DOME) on one canvas: 2048 px for its 160° (~12,8 px a degree). */
const DOME_PX = 2048;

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

/** Past this radius the chart fades to the dark of space (D63: only its last rim, at the equator, where its mirror meets it). */
const CHART_FADE = 0.985;

/**
 * The Milky Way face on over the whole sky's chart (x east, y north; its middle the apex, where Sagittarius A* is since
 * D31: galaxyDome): the disc's glow, the arms of stars with their dust lanes on their inner side, pink nebulae and blue
 * clusters, the bar and the bulge, the globular clusters of the halo, the field stars; Sagittarius A* in the middle as
 * the EHT saw it, the constellations' names round it (their lines and stars are drawn in front: buildThreads), and the
 * Sun's place on the north face. Towards the chart's edge it fades into the dark (the equator). Drawn once. With no
 * `rotulos`, neither words nor the Sun's place (the lower half's, D63: the galaxy seen from its other side, a mirror).
 */
function drawGalaxy(g: G, rotulos = true) {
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
  glow.addColorStop(0, "rgba(255,222,170,0.42)");
  glow.addColorStop(0.12, "rgba(235,200,160,0.22)");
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
  // Their glow: the arm stroked wide and faint, then narrower, so it fades softly to the sides (D31: «hace más vistosa
  // una onda»: brighter than when the map was centred on the Sun).
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const { a, w } of samples)
    for (let f = 2.8; f > 0.25; f *= 0.82) {
      g.strokeStyle = a.major ? "rgba(165,185,255,0.05)" : "rgba(200,180,245,0.042)";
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
  // The bar and the bulge (warm, old stars), softer than before D31 so the constellations' lines show over them.
  const [b0, b1] = m.bar;
  const barA = Math.atan2(Y(b1) - Y(b0), X(b1) - X(b0));
  g.save();
  g.translate(GX, GY);
  g.rotate(barA);
  g.scale(1, 0.38);
  puff(g, 0, 0, Math.hypot(b1.x - b0.x, b1.y - b0.y) * 0.62 * k, "rgba(255,225,170,0.5)", "rgba(255,205,150,0.25)");
  g.restore();
  puff(g, GX, GY, 7000 * k, "rgba(255,240,210,0.7)", "rgba(255,215,160,0.35)");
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
  if (!rotulos) {
    fadeEdge(g);
    return;
  }
  // Where Sagittarius A* is on the map (D31): the bulge's glow only; the black hole itself, in 3D, is in the sphere's
  // middle since D43 (T50: s3-centro-galactico.ts), so the EHT's ring painted here until then is gone.
  // Words, each turned to be read from the south gates (where everyone comes in; T24 turned them to the island, gone
  // with D18): its top where the sky rises in their view there (the elevation seen from the middle gate grows fastest).
  const gate = new THREE.Vector3(HOLLOW.x, 2, HOLLOW.z - NAVE.r + 2);
  const elevation = (p: ChartPoint) => {
    const w = skyHit(p);
    return Math.atan2(w.y - gate.y, Math.hypot(w.x - gate.x, w.z - gate.z));
  };
  const word = (text: string, p: ChartPoint, px: number, colour: string, weight = 600, italic = false) => {
    const e = 0.004;
    const gx = elevation({ x: p.x + e, y: p.y }) - elevation({ x: p.x - e, y: p.y });
    const gy = elevation({ x: p.x, y: p.y + e }) - elevation({ x: p.x, y: p.y - e });
    g.save();
    g.translate(C + p.x * C, C - p.y * C);
    // The canvas is north up (chart +y up); the text's top along the chart's (gx, gy).
    g.rotate(Math.atan2(gx, gy));
    g.font = `${italic ? "italic " : ""}${weight} ${px}px system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = Math.max(2, px / 5);
    g.strokeStyle = "rgba(5,10,25,0.85)";
    g.strokeText(text, 0, 0);
    g.fillStyle = colour;
    g.fillText(text, 0, 0);
    g.restore();
  };
  // Its name over it in the gates' view (the chart's south: the Teapot of Sagittarius crowds its north here).
  const under = (deg: number) => ({ x: 0, y: -deg / DOME.thetaMaxDeg });
  word("el centro de la Vía Láctea", under(SGR_A.drawnDeg * 1.55 + 1.4), 17, "#e8cfa8", 500, true);
  // The constellations' names, small and faint, as on the IAU's charts (D17).
  const labels = CONSTELLATIONS.map((c) => constellationLabel(c));
  CONSTELLATIONS.forEach((c, i) => word(c.name.toUpperCase(), labels[i]!, 17, "rgba(170,195,245,0.85)", 500, true));
  // The Sun's place in the galaxy (D31: the solar system's murals are under the lake): a small warm dot in the Orion Spur.
  const sun = galaxyDome(m.sun);
  const sx = C + sun.x * C;
  const sy = C - sun.y * C;
  g.globalCompositeOperation = "lighter";
  puff(g, sx, sy, 14, "rgba(255,225,150,0.9)", "rgba(255,200,110,0.4)");
  g.globalCompositeOperation = "source-over";
  disc(g, sx, sy, 3, "#fff4d0");
  word("el Sol · estamos aquí, a 27 000 años luz del centro", { x: sun.x, y: sun.y - 0.03 }, 17, "#ffe7b0");
  // The galaxy's name and the arms' names where they are farthest from the other words.
  const placed: ChartPoint[] = [sun, ...labels, { x: 0, y: 0 }];
  const clear = (p: ChartPoint) => Math.min(...placed.map((w) => Math.hypot(w.x - p.x, w.y - p.y)));
  const spot = (pts: readonly ChartPoint[]) => {
    let best = pts[0]!;
    let far = -Infinity;
    for (const p of pts) {
      const rr = Math.hypot(p.x, p.y);
      if (rr < 0.4 || rr > 0.8 || clear(p) < far) continue;
      far = clear(p);
      best = p;
    }
    placed.push(best);
    return best;
  };
  const around = Array.from({ length: 72 }, (_, i) => ({ x: Math.cos((i * Math.PI) / 36) * 0.78, y: Math.sin((i * Math.PI) / 36) * 0.78 }));
  const t = spot(around);
  word("Vía Láctea", t, 34, "#ffe9a8");
  word("100 000 años luz de lado a lado", { x: t.x * 0.955, y: t.y * 0.955 }, 18, "#e8dcc0");
  for (const { a } of samples) {
    if (a.id === "orion") continue;
    word(`Brazo de ${a.name}`, spot(a.pts.map(galaxyDome)), a.major ? 24 : 20, a.major ? "#dfe6ff" : "#f0d4e4");
  }
  fadeEdge(g);
}

/** The chart's edge fades into the dark of space (its last rim: past it, uv is held at it). */
function fadeEdge(g: G) {
  const S = DOME_PX;
  const C = S / 2;
  const fade = g.createRadialGradient(C, C, CHART_FADE * C, C, C, C);
  fade.addColorStop(0, "rgba(2,4,12,0)");
  fade.addColorStop(1, "rgba(2,4,12,1)");
  g.fillStyle = fade;
  g.fillRect(0, 0, S, S);
}

/**
 * The gates' openings in the sphere (D36): each tunnel's mouth with its concrete, from the lake to its roof, as a gap of
 * the sky's mesh (its azimuths where its sides meet the sphere).
 */
export function gateGaps(): SphereGap[] {
  const T = GATE_TUNNEL.value;
  const top = GATE_H_M + T.clear + T.roof;
  const R = NAVE.r;
  const az = (x: number) => Math.atan2(-Math.sqrt(R * R - x * x), x);
  return gates().map((q) => {
    const ix = gateAlongWall(q.x) - HOLLOW.x;
    const w = GATE_HALF_M + T.wall;
    return { phi0: az(ix - w), phi1: az(ix + w), y: top };
  });
}

/**
 * The sky's surface, with no texture (it builds without a canvas): the sphere's upper half from the lake to its pole
 * (D36; s3-esfera.ts sphereSurface), open where the gates' tunnels come through, its uv the sky's chart
 * (data/cielo-nave.ts domePoint, held at its rim past its edge, where it is dark).
 */
export function skySurface(): THREE.BufferGeometry {
  return sphereSurface(
    true,
    (p) => {
      const d = domePoint(p);
      const r = Math.hypot(d.x, d.y);
      const k = r > 0.995 ? 0.995 / r : 1;
      return { u: (1 + d.x * k) / 2, v: (1 + d.y * k) / 2 };
    },
    gateGaps(),
  );
}

/**
 * The lower half's sky (D63, T59): the same galaxy seen from its other side, a mirror of the upper chart through the
 * lake's plane (data/cielo-nave.ts domePointAbajo): the two meet on the equator. Before, a night of nebulae (s3-esfera.ts).
 */
export function lowerSkySurface(): THREE.BufferGeometry {
  return sphereSurface(false, (p) => {
    const d = domePointAbajo(p);
    const r = Math.hypot(d.x, d.y);
    const k = r > 0.995 ? 0.995 / r : 1;
    return { u: (1 + d.x * k) / 2, v: (1 + d.y * k) / 2 };
  });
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
  // Under the chart: the band of the sphere from the lake's surface to where the chart fades (D36; the lower half has its own, s3-esfera.ts).
  const low = (): THREE.Vector3 => {
    const y = r() * Math.cos(((DOME.thetaMaxDeg - 6) * Math.PI) / 180);
    const f = r() * Math.PI * 2;
    const h = Math.sqrt(1 - y * y);
    return V3(spherePoint({ x: h * Math.cos(f), y, z: h * Math.sin(f) }, 0.6));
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
  // D63: the lower half, the same galaxy from its other side (its own canvas, without words: they would read mirrored).
  const lc = document.createElement("canvas");
  lc.width = lc.height = DOME_PX;
  const lg = lc.getContext("2d");
  if (lg) {
    drawGalaxy(lg, false);
    const lt = new THREE.CanvasTexture(lc);
    lt.colorSpace = THREE.SRGBColorSpace;
    lt.anisotropy = 4;
    const lower = new THREE.Mesh(lowerSkySurface(), new THREE.MeshBasicMaterial({ map: lt, side: THREE.DoubleSide, fog: false }));
    lower.name = "nave-cielo-via-lactea-abajo";
    group.add(lower);
  }
  // The stars first of all that is added (T36): the threads go over them, the lake's water after.
  for (const p of buildStars(12000, 900, 9000, 600)) {
    p.renderOrder = -3;
    group.add(p);
  }
  // The constellations round where Sagittarius A* is on the map (D17, D31): their figures and their stars.
  const threads = buildThreads();
  threads.renderOrder = -2;
  group.add(threads);
  const stars = buildConstellationStars();
  if (stars) {
    stars.renderOrder = -2;
    group.add(stars);
  }
  return group;
}
