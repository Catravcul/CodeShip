import { buildTowers, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";
import { ESCALA_MOLINO, recorteReino } from "./molinos-arbol";
import { LANZACOHETES } from "./lanzacohetes";
import { TORRE_STARSHIP } from "./recepcion-s6";
import { NUBES_ESTRUCTURAS, centroEstructura } from "./pisos-nube";
import type { NubeEstructuraId } from "./pisos-nube";
import { SITE, TREE } from "./facts";
import type { Floor, Solid, WalkWorld, Water } from "../domain/walk";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";

/**
 * D144 (T109; Berón 2026-12-14: «todos los edifico-arbol deben ir desde el mar que es donde está su base, en el reino de
 * las nubes me ha parecido que algunos edificios como el lanza-cohetes por ejemplo flotaba en el aire, además de haber
 * pisos sueltos flotando»): EVERY TREE-BUILDING OF THE KINGDOM IS BORN OF THE SEA. Its base is on the sea, by the island,
 * and its column of water goes up through the clouds to the kingdom, 40 km up; nothing of the kingdom stands on a cloud
 * or on nothing. In the kingdom only what is over its cut (`ESCALA_MOLINO.corteReino`) is built and walked; under it the
 * column goes on down, drawn fading into the dark (adapters/three/s3-molinos.ts), with no end in sight. On the island
 * (1:9 heights) each column comes up from the sea at the same place and goes into the clouds.
 *
 * The columns: the 7 molinos-árbol (data/molinos-arbol.ts), the launch pad's two (data/lanzacohetes.ts), the Starship
 * tower's two (data/recepcion-s6.ts) and, here, the trees of the two caps of Cold Sanctuary that were on their clouds
 * (D74): the Electron's launch cap and the energy park's. Their trees had been dismantled (D74); now the cap is the
 * crown of its tree again, its trunk under its middle (where the Electron's launch slab is: on the crown of its tree, as
 * in Cold Sanctuary), and four struts of wood from the trunk to the deck (nuestro).
 */

/** A column that holds one of the kingdom's decks: its tree's id and building, its trunk's middle and the deck it holds. */
export interface ColumnaReino {
  readonly id: string;
  readonly building: string;
  readonly x: number;
  readonly z: number;
  /** The deck it holds up (scene m, the kingdom's): its trunk reaches just under it. */
  readonly techo: number;
  /** The deck's half side round the trunk (k already applied), m: where its struts reach. */
  readonly medio: number;
}

const CASQUETES: readonly { readonly id: NubeEstructuraId; readonly tree: string; readonly building: string; readonly half: number }[] = [
  // Sanctuary 1's caps (Cold Sanctuary's), before the presentation's k.
  { id: "lanzadera", tree: "lanzadera-columna", building: "Lanzadera de cohetes (el Electron)", half: SITE.launchCapHalf.value },
  { id: "parque", tree: "parque-columna", building: "Parque energético", half: SITE.energyCapHalf.value },
];

/** Each cap's column (its tree's id) and its cap (D144): the trunk is part of its cap's structure (the Mapa's, T113). */
export const CASQUETE_DE_COLUMNA: Readonly<Record<string, NubeEstructuraId>> = Object.fromEntries(CASQUETES.map((c) => [c.tree, c.id]));

/** The caps' columns (D144): one under the middle of each cap, its trunk up to just under the deck. */
export function columnasCasquetes(k: number): ColumnaReino[] {
  return CASQUETES.map((c) => {
    const o = centroEstructura(c.id);
    return { id: c.tree, building: c.building, x: o.x, z: o.z, techo: NUBES_ESTRUCTURAS[c.id].cima, medio: c.half * k };
  });
}

const SOURCE = "nuestro (D144, T109): el tronco de agua del edificio-árbol del casquete, como los del santuario 1 (Cold Sanctuary, TreeBuilding): el casquete vuelve a ser su copa";

/** As sanctuary 1's tree-buildings (no floors: the cap on its crown is its floor), from the sea; only what is over the cut. */
export function arbolesCasquetes(cols: readonly ColumnaReino[]): TowersLayout {
  const specs: TowerSpec[] = cols.map((c) => ({ id: c.id, building: c.building, x: c.x, z: c.z, size: { x: 40, z: 40 }, quarter: 0, firstY: c.techo - 40, tipGap: 0, tip: "", source: SOURCE, floors: [] }));
  const top = new Map(cols.map((c) => [`${Math.round(c.x)},${Math.round(c.z)}`, c.techo - 1]));
  const raw = buildTowers(specs, 1, undefined, { carpets: false, trunkTo: (x, z) => top.get(`${Math.round(x)},${Math.round(z)}`) ?? cols[0]!.techo - 1, placer: { noBranches: true } });
  const cut = recorteReino(raw, ESCALA_MOLINO.corteReino);
  // T121 (D158): its ground door (on the sea, 40 km down) goes up under the deck, so its water is swum as sanctuary 1's
  // (flying under the cap, in by the door): the same frame on the same face, its gap cut in the acrylic and the frame.
  const door = TREE.door.value;
  const huecos: Solid[] = [];
  const marcos = raw.instances.filter((i) => i.model === "marco-puerta-tronco" && Math.abs(i.y) < 0.01).flatMap((i) => {
    const c = cols.find((q) => Math.hypot(q.x - i.x, q.z - i.z) < 40);
    if (!c) return [];
    const y0 = c.techo - 3 - door.h;
    const enZ = Math.abs(i.z - c.z) > Math.abs(i.x - c.x);
    const w = door.w / 2;
    huecos.push(enZ ? { x0: i.x - w, x1: i.x + w, z0: i.z - 3, z1: i.z + 3, y0, y1: y0 + door.h } : { x0: i.x - 3, x1: i.x + 3, z0: i.z - w, z1: i.z + w, y0, y1: y0 + door.h });
    return [{ ...i, y: y0 }];
  });
  const abre = (q: readonly Solid[]) => q.flatMap((s) => huecos.reduce<Solid[]>((acc, h) => acc.flatMap((x) => resta(x, h)), [s]));
  return {
    ...cut,
    world: { ...cut.world, floors: cut.world.floors.filter((f) => !f.area.endsWith(":techo")), solids: abre(cut.world.solids) },
    walls: abre(cut.walls),
    instances: [...cut.instances, ...marcos],
  };
}

/** Box `s` less box `h`: up to six boxes (nothing of `s` inside `h`). */
export function resta(s: Solid, h: Solid): Solid[] {
  if (s.x1 <= h.x0 || s.x0 >= h.x1 || s.y1 <= h.y0 || s.y0 >= h.y1 || s.z1 <= h.z0 || s.z0 >= h.z1) return [s];
  const out: Solid[] = [];
  if (s.y0 < h.y0) out.push({ ...s, y1: h.y0 });
  if (s.y1 > h.y1) out.push({ ...s, y0: h.y1 });
  const y0 = Math.max(s.y0, h.y0);
  const y1 = Math.min(s.y1, h.y1);
  if (s.x0 < h.x0) out.push({ ...s, y0, y1, x1: h.x0 });
  if (s.x1 > h.x1) out.push({ ...s, y0, y1, x0: h.x1 });
  const x0 = Math.max(s.x0, h.x0);
  const x1 = Math.min(s.x1, h.x1);
  if (s.z0 < h.z0) out.push({ ...s, y0, y1, x0, x1, z1: h.z0 });
  if (s.z1 > h.z1) out.push({ ...s, y0, y1, x0, x1, z0: h.z1 });
  return out;
}

/** Where a column of the island stands (the plan is the same in both zones), its tree's id and building. */
export interface ColumnaIsla {
  readonly id: string;
  readonly building: string;
  readonly x: number;
  readonly z: number;
}

/**
 * The columns the island has besides the molinos' (theirs: data/molinos-arbol.ts `molinoSpecs`): the launch pad's two, the
 * Starship tower's two and the two caps' trees, where they stand in the kingdom (the same plan): the island sees them
 * come up from the sea and go into the clouds.
 */
export function columnasIsla(k: number): ColumnaIsla[] {
  const par = (id: NubeEstructuraId, tree: string, building: string, sep: number, n: number): ColumnaIsla[] => {
    const o = centroEstructura(id);
    return Array.from({ length: n }, (_, i) => ({ id: `${tree}-${i + 1}`, building, x: o.x, z: o.z - sep / 2 + i * sep }));
  };
  return [
    ...par("plataforma", "lanzacohetes-columna", "Lanzacohetes", LANZACOHETES.separacion, LANZACOHETES.columnas),
    ...par("recepcion", "torre-starship-columna", "Lanzacohetes · torre de la Starship", TORRE_STARSHIP.separacion, TORRE_STARSHIP.columnas),
    ...columnasCasquetes(k).map((c) => ({ id: c.id, building: c.building, x: c.x, z: c.z })),
  ];
}

/**
 * T121 (D158; pending of T109: «las columnas del lanzacohetes quedaban altas y desnudas bajo sus pisos»): AN ORCHARD
 * BRANCH OF A BARE COLUMN. Under a column's lowest floor, down to the kingdom's cut, its trunk carries what sanctuary 1's
 * levels carry: every two levels (44 m) a branch of water out of one face (round the trunk, face after face, as a
 * helix), its tip's column of water and, on it, its orchard tip with fruit trees in pots (Cold Sanctuary's TreeSpec:
 * the tube 10,6 m, the column 10,6 m, the tip 20 m and 12 m over the branch). Swum (its water is open to the trunk's
 * through a hole in the acrylic) and walked (its tip). Ficción de Cold Sanctuary; where they go, nuestro.
 */
export interface RamaBajo {
  readonly id: string;
  /** Out of the trunk's middle, a unit on the plan. */
  readonly n: { readonly x: number; readonly z: number };
  readonly tubo: Water;
  readonly columna: Water;
  readonly punta: readonly Floor[];
  /** Its tip: middle and height. */
  readonly centro: { readonly x: number; readonly y: number; readonly z: number };
  /** The hole in the trunk's acrylic where it leaves it. */
  readonly hueco: Solid;
}

/** The branches of a bare column `id` at (x, z) between `desde` and `hasta` (scene m), on its trunk of half side `WH` (K3: the crown's tree's is bigger). */
export function ramasBajo(id: string, x: number, z: number, desde: number, hasta: number, WH = TRUNK_HALF): RamaBajo[] {
  const OH = WH + TREE.wall.value;
  const th = TREE.tubeHalf.value;
  const ch = TREE.colHalf.value;
  const ts = TREE.tipSize.value;
  const L = 12;
  const out: RamaBajo[] = [];
  const box = (a: number, b: number, u0: number, u1: number, n: { x: number; z: number }) => {
    // From a to b along n, from u0 to u1 across it (its left), about the trunk's middle.
    const p = [x + n.x * a - n.z * u0, x + n.x * b - n.z * u1];
    const q = [z + n.z * a + n.x * u0, z + n.z * b + n.x * u1];
    return { x0: Math.min(...p), x1: Math.max(...p), z0: Math.min(...q), z1: Math.max(...q) };
  };
  for (let i = 0, y = desde; y + 2 * th + TREE.tipRise.value + 4 < hasta; i++, y += 2 * TREE.levelGap.value) {
    const a = (i % 4) * (Math.PI / 2);
    const n = { x: Math.round(Math.cos(a)), z: Math.round(Math.sin(a)) };
    const d = OH + L + ch;
    const ty = y + 2 * th + TREE.tipRise.value;
    const area = `${id}:rama-bajo-${i}`;
    const tipArea = `${id}:punta-bajo-${i}`;
    const col = box(d - ch, d + ch, -ch, ch, n);
    const tip = box(d - ts / 2, d + ts / 2, -ts / 2, ts / 2, n);
    const punta: Floor[] = [
      { x0: tip.x0, x1: tip.x1, z0: tip.z0, z1: col.z0 },
      { x0: tip.x0, x1: tip.x1, z0: col.z1, z1: tip.z1 },
      { x0: tip.x0, x1: col.x0, z0: col.z0, z1: col.z1 },
      { x0: col.x1, x1: tip.x1, z0: col.z0, z1: col.z1 },
    ].map((r, k) => ({ id: `${tipArea}-${k}`, ...r, y: ty, area: tipArea }));
    out.push({
      id: area,
      n,
      tubo: { id: `${area}-tubo`, ...box(WH - 0.5, d + ch, -th, th, n), yBottom: y, yTop: y + 2 * th, area, open: true },
      columna: { id: `${area}-columna`, ...col, yBottom: y, yTop: ty + 1, area, open: true },
      punta,
      centro: { x: x + n.x * d, y: ty, z: z + n.z * d },
      hueco: { ...box(WH - 1, OH + 1, -th, th, n), y0: y, y1: y + 2 * th },
    });
  }
  return out;
}

/**
 * Every bare column of the kingdom's walk world `w` (each water trunk that reaches the cut) with its orchard branches
 * (`ramasBajo`) from just over the cut to under its lowest floor (or its top, a cap's column).
 */
export function ramasDelReino(w: WalkWorld): RamaBajo[] {
  const corte = ESCALA_MOLINO.corteReino;
  return w.waters
    .filter((q) => q.area.endsWith(":tronco") && q.yBottom <= corte + 0.5)
    .flatMap((q) => {
      const tree = q.area.slice(0, -":tronco".length);
      const ys = w.floors.filter((f) => f.area.startsWith(`${tree}:`) && f.x1 > q.x0 - 80 && f.x0 < q.x1 + 80 && f.z1 > q.z0 - 80 && f.z0 < q.z1 + 80).map((f) => f.y);
      const hasta = Math.min(q.yTop, ...ys) - 8;
      return ramasBajo(tree, (q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, corte + 8, hasta, (q.x1 - q.x0) / 2);
    });
}

/** `w` with the branches in it: their water, their tips and their holes in the trunks' acrylic (in place). */
export function conRamas(w: WalkWorld, ramas: readonly RamaBajo[]): void {
  (w.waters as Water[]).push(...ramas.flatMap((r) => [r.tubo, r.columna]));
  (w.floors as Floor[]).push(...ramas.flatMap((r) => r.punta));
  const solids = w.solids as Solid[];
  const cut = solids.flatMap((s) => ramas.reduce<Solid[]>((acc, r) => acc.flatMap((x) => resta(x, r.hueco)), [s]));
  solids.splice(0, solids.length, ...cut);
}
