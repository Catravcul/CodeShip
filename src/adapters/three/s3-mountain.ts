import * as THREE from "three";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { ceilingAt, isHallLake } from "@modules/aerial-sanctuary/data/montana";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import { TREE } from "@modules/aerial-sanctuary/data/facts";
import { buildMurals, buildSky } from "./s3-wall-art";
import { buildLowerHalf } from "./s3-esfera";

/**
 * The hall inside the mountain (docs/design/montana-hueca.md, santuario3-estructura.md), a scene of its own, and all of
 * it space (D2, Berón 2026-12-08: «La pirámide del santuario 3 es el espacio. Quita las paredes con respiraderos que hay
 * entre los murales… El suelo de la pirámide también es espacio, con estrellas y oscuridad»): no station panels; one sky
 * from the walls' foot to the apex and on the lake's bed, the Milky Way centred on the Sun, with the dark of space and
 * its stars under it, seen through the clear water too (s3-wall-art.ts buildSky); over it the murals, round as planets,
 * orbiting the apex, where the Sun's mural is (buildMurals). The light is even from every side with no visible lamp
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
  // The ledges of stone between the floors born from the sphere's wall and the wall (D36, montana.ts wallLedges).
  "repisa-roca": mat(0x6f6a62, { flatShading: true }),
};

/** The lake (all its layers, the rhombus' lower half): clear and light, so the lower half shows through it (D23). */
export const isClearWater = (id: string) => isHallLake(id);

/** One panel tile of the columns' collars, m: one big panel (Berón 2026-11-28: «los paneles de las paredes pueden ser más
 * grandes para que la pared no se vea tan cargada»; the walls have none since D2). */
export const PANEL_M = 40;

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

/** The hall: space all round (the sky and the lake's bed), the murals over it, the columns' collars. */
export function buildMountain(L: S3Layout): THREE.Group {
  const g = new THREE.Group();
  g.name = "nave-montana";
  const map = panelTexture();
  // Bright by themselves a little (the light comes from everywhere, no lamp is seen), never shiny.
  const panel = mat(0xffffff, { ...(map ? { map } : {}), side: THREE.DoubleSide, roughness: 0.9, emissive: 0x2a2822 });
  // The columns (the trees without a giant floor: data/montana.ts `columnTop`): a panelled collar from where the trunk
  // stops to the roof over its highest corner, so it meets the slanting roof with no gap. None where the trunk stops
  // over the roof (the colossal trees, 2026-12-07: they would be boxes outside the hall, drawn for nothing).
  const H = TRUNK_HALF + TREE.wall.value + 0.6;
  for (const t of L.hollow.s1.towers) {
    if (t.column === undefined) continue;
    const top = Math.max(ceilingAt(t.x - H, t.z - H), ceilingAt(t.x + H, t.z - H), ceilingAt(t.x - H, t.z + H), ceilingAt(t.x + H, t.z + H)) + 1;
    if (t.column - 4 >= top) continue;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(2 * H, top - t.column + 4, 2 * H), panel);
    collar.position.set(t.x, (t.column - 4 + top) / 2, t.z);
    collar.name = `columna-${t.id}`;
    g.add(collar);
  }
  // The sky (data/cielo-nave.ts): the Milky Way round Sagittarius A* and the dark of space, the sphere's upper half (D36).
  const sky = buildSky();
  if (sky) g.add(sky);
  // The sphere's lower half (D36: s3-esfera.ts): space under the clear lake, the night of the Sun at its pole.
  const lower = buildLowerHalf();
  if (lower) g.add(lower);
  // The murals (data/muros-nave.ts): the planets and the Sun at the lower pole, under the lake, over the sky.
  const murals = buildMurals();
  if (murals) g.add(murals);
  return g;
}
