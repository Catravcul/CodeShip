import * as THREE from "three";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { GATE_TUNNEL, HOLLOW, NAVE, ceilingAt, gateAlongWall } from "@modules/aerial-sanctuary/data/montana";
import { GATE_H_M, GATE_HALF_M, gates } from "@modules/aerial-sanctuary/data/bioma-island";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import { TREE } from "@modules/aerial-sanctuary/data/facts";
import { WALL_ART, wallRectOf, type WallRect } from "@modules/aerial-sanctuary/data/muros-nave";
import { buildSky, buildWallArt } from "./s3-wall-art";

/**
 * The hall inside the mountain (docs/design/montana-hueca.md, santuario3-estructura.md), a scene of its own: an
 * artificial hall, so its four walls and its pyramid roof are panelled like the space station's modules (Berón
 * 2026-11-28: «las paredes deben parecerse a las de la estación espacial de modo que deben tener los paneles»): off-white
 * rack-front panels with their seams and bolts, yellow handrails and vent grilles, big (one 40 m panel a tile), with
 * murals of seven cultures and a meander on the walls, and on the roof a star system on each face (the solar system on
 * the north) and the Milky Way with Sagittarius A* at the apex (s3-wall-art.ts); the roof's four faces end in a point;
 * the lake's sandy bed shows through the clear water. The light is even from every side with no visible lamp
 * (aerial-sanctuary.ts `lightHollow`). Sanctuary 1's buildings are drawn by sanctuary 1's own scene code
 * (adapters/three/s1-models.ts); the gates' leaves, docks and the training rooms are blocks of the layout
 * (aerial-models.ts buildBlocks, their looks in MOUNTAIN_LOOKS below).
 */
const mat = (c: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0.05, ...o });

/** The looks of the mountain's blocks (data/montana.ts, data/bioma-island.ts, data/pupa-abeja.ts). */
export const MOUNTAIN_LOOKS: Record<string, THREE.Material> = {
  "suelo-cueva": mat(0x9a8f7e),
  // The island's grass (Berón 2026-11-28: «el terreno parece de tierra, debería ser de hierba no?») and the pupa's tarima.
  hierba: mat(0x5e8f3e, { flatShading: true }),
  tarima: mat(0x9a6a40),
  // The gates' steel leaves, light enough to read as steel without an environment map; their frames darker.
  compuerta: mat(0x9aa3ab, { metalness: 0.3, roughness: 0.45 }),
  "marco-compuerta": mat(0x4a5057, { metalness: 0.4, roughness: 0.5 }),
  "muelle-compuerta": mat(0x8d949a, { metalness: 0.2 }),
  // The gates' portals and tunnels (montana-hueca.md «Compuertas y túneles»): concrete, a darker band at each frame,
  // the floor's stone and the lamps' light strips along the roof.
  "portal-compuerta": mat(0xa8a296, { flatShading: true }),
  "hormigon-tunel": mat(0xb9b4a8, { side: THREE.DoubleSide }),
  "marco-tunel": mat(0x8a857a),
  "suelo-tunel": mat(0x7e786e),
  "luz-tunel": mat(0xfff4d6, { emissive: 0xfff0c8, emissiveIntensity: 1.6 }),
};

/** The lake: clear and light, so the bottom shows through it. */
export const isClearWater = (id: string) => id === "lago-montana";

/** One panel tile of the walls, m: one big panel (data/muros-nave.ts WALL_ART.panelM; Berón 2026-11-28: «los paneles de
 * las paredes pueden ser más grandes para que la pared no se vea tan cargada»). */
export const PANEL_M = WALL_ART.panelM;

/**
 * The station's wall panel as a texture (one tile, one panel): off-white with its seam and a bolt at each corner, a
 * recessed face, one yellow handrail on its standoffs (the colour of the station's, zero-g-body.ts) and one small vent
 * grille. Drawn once on a canvas.
 */
function panelTexture(): THREE.Texture | undefined {
  if (typeof document === "undefined") return undefined;
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  if (!g) return undefined;
  g.fillStyle = "#e6e3d8";
  g.fillRect(0, 0, S, S);
  g.fillStyle = "#dedacd";
  g.fillRect(12, 12, S - 24, S - 24);
  g.fillStyle = "#cfcabb";
  g.fillRect(12, S - 14, S - 24, 2);
  g.fillRect(S - 14, 12, 2, S - 24);
  g.fillStyle = "#7d7a71";
  for (const [bx, by] of [[7, 7], [S - 7, 7], [7, S - 7], [S - 7, S - 7]] as const) {
    g.beginPath();
    g.arc(bx, by, 2.4, 0, Math.PI * 2);
    g.fill();
  }
  // The seam round the panel (half on each edge, so two tiles make one).
  g.fillStyle = "#8f8c82";
  g.fillRect(0, 0, S, 2);
  g.fillRect(0, S - 2, S, 2);
  g.fillRect(0, 0, 2, S);
  g.fillRect(S - 2, 0, 2, S);
  // The handrail: its shadow, its bar and its two standoffs.
  g.fillStyle = "rgba(0,0,0,0.16)";
  g.fillRect(50, 40, S - 100, 5);
  g.fillStyle = "#e8c547";
  g.fillRect(48, 35, S - 96, 5);
  g.fillRect(54, 31, 5, 13);
  g.fillRect(S - 59, 31, 5, 13);
  // One vent grille, low on the left.
  g.fillStyle = "#c4c0b4";
  g.fillRect(30, S - 62, 56, 32);
  g.fillStyle = "#77746b";
  for (let i = 0; i < 5; i++) g.fillRect(34, S - 58 + i * 6, 48, 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** A triangle or quad mesh in world metres, its texture tiled every PANEL_M along (u along `ua`, v along `va`). */
function panelled(corners: readonly THREE.Vector3[], m: THREE.Material, ua: THREE.Vector3, va: THREE.Vector3, origin?: THREE.Vector3): THREE.Mesh {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx = corners.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3];
  const o = origin ?? corners[0]!;
  for (const i of idx) {
    const p = corners[i]!;
    pos.push(p.x, p.y, p.z);
    const d = p.clone().sub(o);
    uv.push(d.dot(ua) / PANEL_M, d.dot(va) / PANEL_M);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, m);
}

/** The hall: panelled walls, the pointed pyramid roof, the lake's bed, and where the columns meet the roof. */
export function buildMountain(L: S3Layout): THREE.Group {
  const g = new THREE.Group();
  g.name = "nave-montana";
  const N = NAVE;
  const map = panelTexture();
  // Bright by themselves a little (the light comes from everywhere, no lamp is seen), never shiny.
  const panel = mat(0xffffff, { ...(map ? { map } : {}), side: THREE.DoubleSide, roughness: 0.9, emissive: 0x2a2822 });
  const X0 = HOLLOW.x - N.half;
  const X1 = HOLLOW.x + N.half;
  const Z0 = HOLLOW.z - N.half;
  const Z1 = HOLLOW.z + N.half;
  const yb = N.bottomY;
  const yt = N.wallTopY;
  const up = new THREE.Vector3(0, 1, 0);
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const corners = [V(X0, 0, Z0), V(X1, 0, Z0), V(X1, 0, Z1), V(X0, 0, Z1)];
  const apex = V(HOLLOW.x, N.apexY, HOLLOW.z);
  for (let side = 0; side < 4; side++) {
    const a = corners[side]!;
    const b = corners[(side + 1) % 4]!;
    const along = b.clone().sub(a).normalize();
    if (side === 0) {
      // The south wall, open where the gates' tunnels come through it (data/montana.ts GATE_TUNNEL): in pieces round
      // the openings, its panels aligned as one wall.
      const o = V(a.x, yb, a.z);
      const top = GATE_H_M + GATE_TUNNEL.value.clear;
      const quad = (x0: number, x1: number, y0: number, y1: number) => panelled([V(x0, y0, a.z), V(x1, y0, a.z), V(x1, y1, a.z), V(x0, y1, a.z)], panel, along, up, o);
      const holes = gates().map((q) => gateAlongWall(q.x)).sort((p, q) => p - q);
      const pieces = [quad(a.x, b.x, yb, 0)];
      let x = a.x;
      for (const ix of holes) {
        pieces.push(quad(x, ix - GATE_HALF_M, 0, yt), quad(ix - GATE_HALF_M, ix + GATE_HALF_M, top, yt));
        x = ix + GATE_HALF_M;
      }
      pieces.push(quad(x, b.x, 0, yt));
      pieces.forEach((w, i) => {
        w.name = `nave-muro-${side}-${i}`;
        g.add(w);
      });
    } else {
      const wall = panelled([V(a.x, yb, a.z), V(b.x, yb, b.z), V(b.x, yt, b.z), V(a.x, yt, a.z)], panel, along, up);
      wall.name = `nave-muro-${side}`;
      g.add(wall);
    }
    // The roof's face over this wall, up to the apex: its panels run along the wall and up the slope.
    const ta = V(a.x, yt, a.z);
    const tb = V(b.x, yt, b.z);
    const mid = ta.clone().add(tb).multiplyScalar(0.5);
    const slope = apex.clone().sub(mid).normalize();
    const face = panelled([ta, tb, apex], panel, along, slope);
    face.name = `nave-techo-${side}`;
    g.add(face);
  }
  // The lake's bottom: pale sand, seen through the clear water.
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(2 * N.half, 2 * N.half), mat(0xe6dcc0));
  bed.rotation.x = -Math.PI / 2;
  bed.position.set(HOLLOW.x, HOLLOW.floorY + 0.02, HOLLOW.z);
  bed.name = "nave-fondo";
  g.add(bed);
  // The columns (the trees without a giant floor: data/montana.ts `columnTop`): a panelled collar from where the trunk
  // stops to the roof over its highest corner, so it meets the slanting roof with no gap.
  const H = TRUNK_HALF + TREE.wall.value + 0.6;
  for (const t of L.hollow.s1.towers) {
    if (t.column === undefined) continue;
    const top = Math.max(ceilingAt(t.x - H, t.z - H), ceilingAt(t.x + H, t.z - H), ceilingAt(t.x - H, t.z + H), ceilingAt(t.x + H, t.z + H)) + 1;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(2 * H, top - t.column + 4, 2 * H), panel);
    collar.position.set(t.x, (t.column - 4 + top) / 2, t.z);
    collar.name = `columna-${t.id}`;
    g.add(collar);
  }
  // The art (data/muros-nave.ts): the murals' registers and the cornice's meander. Whatever stands on a wall keeps it free: any floor built against a wall
  // (from its walking face to a storey over it).
  const keepOut: WallRect[] = [];
  for (const f of L.world.floors) keepOut.push(...wallRectOf({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y - 2, y1: f.y + 8 }).filter((r) => r.y1 > WALL_ART.register.y0 - 10));
  const art = buildWallArt(keepOut);
  if (art) g.add(art);
  // The sky (data/cielo-nave.ts): a star system on each face of the roof, the Milky Way and Sagittarius A* at the apex.
  const sky = buildSky();
  if (sky) g.add(sky);
  return g;
}
