import * as THREE from "three";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { HOLLOW, NAVE, ceilingAt } from "@modules/aerial-sanctuary/data/montana";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import { TREE } from "@modules/aerial-sanctuary/data/facts";

/**
 * The hall inside the mountain (docs/design/montana-hueca.md, santuario3-estructura.md), a scene of its own: an
 * artificial hall, so its four walls and its pyramid roof are panelled like the space station's modules (Berón
 * 2026-11-28: «las paredes deben parecerse a las de la estación espacial de modo que deben tener los paneles»): off-white
 * rack-front panels with their seams and bolts, yellow handrails and vent grilles; the roof's four faces end in a point;
 * the lake's sandy bed shows through the clear water. The light is even from every side with no visible lamp
 * (aerial-sanctuary.ts `lightHollow`). Sanctuary 1's buildings are drawn by sanctuary 1's own scene code
 * (adapters/three/s1-models.ts); the gates' leaves, docks and the training rooms are blocks of the layout
 * (aerial-models.ts buildBlocks, their looks in MOUNTAIN_LOOKS below).
 */
const mat = (c: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0.05, ...o });

/** The looks of the mountain's blocks (data/montana.ts, data/bioma-island.ts, data/pupa-abeja.ts). */
export const MOUNTAIN_LOOKS: Record<string, THREE.Material> = {
  "suelo-cueva": mat(0x9a8f7e),
  orilla: mat(0x6e5a44, { flatShading: true }),
  tierra: mat(0x5e4a36, { flatShading: true }),
  raices: mat(0x5a3d28, { flatShading: true }),
  compuerta: mat(0x6f7880, { metalness: 0.6, roughness: 0.4 }),
  "marco-compuerta": mat(0x3d4247, { metalness: 0.5, roughness: 0.5 }),
  "muelle-compuerta": mat(0x8d949a, { metalness: 0.2 }),
};

/** The lake: clear and light, so the bottom shows through it. */
export const isClearWater = (id: string) => id === "lago-montana";

/** One panel tile of the walls, m (a rack-front module of the station, at the hall's scale: ours). */
export const PANEL_M = 24;

/**
 * The station's wall panel as a texture (one tile, 2 × 2 panels): off-white with dark seams, a bolt at each corner, a
 * yellow handrail on its standoffs across the upper pair (the colour of the station's, zero-g-body.ts), a vent grille
 * and a grey label plate in the lower pair. Drawn once on a canvas.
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
  const h = S / 2;
  for (const [x, y] of [[0, 0], [h, 0], [0, h], [h, h]] as const) {
    g.fillStyle = "#dcd8cb";
    g.fillRect(x + 6, y + 6, h - 12, h - 12);
    g.fillStyle = "#7d7a71";
    for (const [bx, by] of [[10, 10], [h - 10, 10], [10, h - 10], [h - 10, h - 10]] as const) {
      g.beginPath();
      g.arc(x + bx, y + by, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Seams.
  g.fillStyle = "#8f8c82";
  g.fillRect(0, 0, S, 3);
  g.fillRect(0, h - 1.5, S, 3);
  g.fillRect(0, 0, 3, S);
  g.fillRect(h - 1.5, 0, 3, S);
  // The handrail: its shadow, its bar and its two standoffs.
  g.fillStyle = "rgba(0,0,0,0.18)";
  g.fillRect(26, 50, S - 52, 7);
  g.fillStyle = "#e8c547";
  g.fillRect(24, 44, S - 48, 7);
  g.fillRect(30, 40, 7, 16);
  g.fillRect(S - 37, 40, 7, 16);
  // A vent grille (lower left) and a label plate (lower right).
  g.fillStyle = "#b8b4a8";
  g.fillRect(24, h + 30, h - 48, 64);
  g.fillStyle = "#6f6c64";
  for (let i = 0; i < 8; i++) g.fillRect(28, h + 34 + i * 8, h - 56, 3);
  g.fillStyle = "#9aa6b6";
  g.fillRect(h + 30, h + 40, 56, 18);
  g.fillStyle = "#3d4552";
  g.fillRect(h + 34, h + 46, 40, 3);
  g.fillRect(h + 34, h + 51, 28, 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** A triangle or quad mesh in world metres, its texture tiled every PANEL_M along (u along `ua`, v along `va`). */
function panelled(corners: readonly THREE.Vector3[], m: THREE.Material, ua: THREE.Vector3, va: THREE.Vector3): THREE.Mesh {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx = corners.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3];
  const o = corners[0]!;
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
    const wall = panelled([V(a.x, yb, a.z), V(b.x, yb, b.z), V(b.x, yt, b.z), V(a.x, yt, a.z)], panel, along, up);
    wall.name = `nave-muro-${side}`;
    g.add(wall);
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
  return g;
}
