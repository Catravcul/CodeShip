import { DRONES_EN_ESCENA, hangarDragon } from "./dragon-drones";
import { fichaDragon } from "./dragon";
import { fichaQuetzal } from "./quetzalcoatlus";
import { fichaPaloma } from "./emblemas-segunda-parte";
import type { Reality } from "@core/reality";
import type { Floor, Rect, Solid, Water, WalkWorld } from "../domain/walk";
import { wallWithGaps } from "../domain/walk";
import type { WayGraph, WayPoint } from "../domain/route";
import type { IslandPad } from "../domain/travel";
import { requiredPadHeight, launchFirstFloorY, type ElevatedThing } from "../domain/launch-height";
import { turbineTopM } from "../domain/energy";
import { CREW_PAD, CROWN, HEIGHT_RULE, HELIDECK_M, SITE, TABLE, TRAINING, TREE, TURBINE, TURBINES, TIDAL_UNITS, STORAGE, SOLAR, FLOORS_KW, ELECTRON, FALCON9_CREW, GLACIER, ZERO_G } from "./facts";
import { tablesFor } from "../domain/energy";
import { S3_SOURCES as S } from "./sources";
import { furnishHelipad, furnishRoom, type PlacedFixture, type WalkCheck } from "./fixtures";
import { furnishCampus } from "./campus-fixtures";
import { CAMPUS_ROOMS } from "./campus";
import { buildHollow, HOLLOW, type EntradaVuelo, type EscenaPisos, type HollowPlan, type RoomSize } from "./montana";
import { MOLINOS_REINO, NUBE_PISO, NUBE_PISTA, NUBES_ESTRUCTURAS, RING_MOLINOS_M, centroEstructura, centroPista, sitioMolino, type NubeEstructuraId } from "./pisos-nube";
import { ESCALA_MOLINO, MOLINO, POTENCIA_REINO_KW, buildMolinos } from "./molinos-arbol";
import { solidsOf, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import { FLOOR_PLANS } from "@modules/sanctuary-one/data/floors";
import { model as modeloS1 } from "@modules/sanctuary-one/data/catalog";
import { arbolesCasquetes, columnasCasquetes } from "./columnas-reino";
import { HIDRAULICA, PELTON } from "./hidraulica-s3";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import { esquinaMasLejos } from "./pisos-esfera";
import { BIOME_ISLAND, buildBiomeIsland, CORE_DEF, INNER_HALF } from "./bioma-island";
import { DISTANCIA_MINIMA_M, LC39A, planLanzacohetes, solidosLanzacohetes, type LanzacohetesPlan } from "./lanzacohetes";
import { MAQUINAS_FABRICA, PISOS_FABRICA } from "./fabrica-reino";
import { DISTANCIA_STARSHIP_M, FRENADO_REINO, RECEPCION, planTorreStarship, solidosTorre, type TorreStarshipPlan } from "./recepcion-s6";

/**
 * Sanctuary 3 as the scene and the rules see it (docs/design/santuario3-escena.md): the islands, their floors, water
 * and walls, the areas of the Áreas window, the machines she uses, the lifts and the paths she walks by herself.
 * Plan x, z in metres (Cold Sanctuary's coordinates); y up from the sea's datum.
 *
 * Cold Sanctuary's caps keep their sizes and coordinates in the data (Berón, 2026-11-18). The training island is ours,
 * and each of its buildings copies a real facility. The presentation layer («Escala de interiores», src/core/scale.ts)
 * draws every area `k` times bigger on the plan, Cold Sanctuary's too (§2.4): each room about its centre, each cap,
 * the dock and the crew pad about theirs (`Builder.widen`); heights stay true, and the islands keep their places.
 */
export type IslandId = "entrenamiento" | "lanzadera" | "parque" | "muelle" | "plataforma" | "glaciar" | "bioma";

export interface IslandDef {
  readonly id: IslandId;
  readonly name: string;
  readonly desc: string;
  readonly reality: Reality;
  readonly source: string;
  /** The ground or deck on the plan. */
  readonly rect: Rect;
  readonly deckY: number;
  readonly pad: IslandPad;
  /** Where she stands when she gets off the craft, and the point of the navigation machine. */
  readonly arrival: string;
  readonly nav: string;
}

export interface AreaDef {
  readonly id: string;
  readonly island: IslandId;
  readonly label: string;
  readonly desc: string;
  readonly reality: Reality;
  readonly centre: { x: number; y: number; z: number };
  readonly half: { x: number; y: number; z: number };
  /** The way point «Ir» takes her to. */
  readonly point: string;
  /** The altitude belt it lies in, on a mountain (the air island's Áreas scope). */
  readonly belt?: { readonly id: string; readonly label: string };
  /** Its floor's height, where it is not at the sea's level (a room on a tree's floor): stages stand on it. */
  readonly floorY?: number;
  /** The tree-building it is in, inside the mountain (sanctuary 1's, migrated, or a training one): Áreas' «Edificios». */
  readonly tower?: { readonly id: string; readonly label: string };
}

export type MachineKind = "navegacion" | "ascensor" | "esterilla" | "puesto" | "simulador" | "lanzamiento" | "cama" | "comedor" | "servicio" | "alfombra" | "submarino" | "compuerta";

export interface MachineDef {
  readonly id: string;
  readonly kind: MachineKind;
  readonly island: IslandId;
  readonly area: string;
  readonly label: string;
  readonly what: string;
  /** Where she stands to use it (its action shows within reach of this). */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly point: string;
  readonly lift?: { readonly id: string; readonly stop: number };
  /** For a training post: which one (docs/design/santuario3-iniciacion.md §4.1) and that its challenge is still to come. */
  readonly post?: number;
  /** For a campus service (kind «servicio»): its challenge (data/campus.ts CAMPUS_RETOS). */
  readonly reto?: string;
  /** For a carpet station (kind «alfombra»): its id (data/montana.ts). */
  readonly station?: string;
  /** Where she lies or sits to use it, when it is a piece of sanctuary 1's furniture (a bunk, a table: data/montana.ts). */
  readonly seat?: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number; readonly up?: { readonly x: number; readonly y: number; readonly z: number } };
  /** Its up, when it is not the world's: on a wall (the residence on the wall, data/residencia-pared.ts) it is reached in 3D. */
  readonly up?: { readonly x: number; readonly y: number; readonly z: number };
  /**
   * T105 (D137): reached in 3D from this far (m), swimming or flying to it: a gate in the ship's water (data/planta-s2.ts
   * `ALCANCE_COMPUERTA_M`), easy to find from anywhere in front of it.
   */
  readonly reachM?: number;
  /**
   * T113: with `reachM`, the far end of the stretch it is reached along (domain/alcance.ts): the gate on the wall, so its
   * orange button shows at the gate and the rock round it, not only near the machine's point in the water.
   */
  readonly reachAxis?: { readonly x: number; readonly y: number; readonly z: number };
}

export interface LiftDef {
  readonly id: string;
  readonly island: IslandId;
  readonly building: string;
  readonly x: number;
  readonly z: number;
  readonly half: number;
  readonly stops: readonly { readonly label: string; readonly y: number; readonly point: string }[];
}

/** What the scene draws that is not a plain box: models placed with their data. */
export interface Prop {
  readonly kind:
    | "electron"
    | "falcon9"
    | "crew-tower"
    | "starship-pila"
    | "starship-torre"
    | "starship-nave"
    | "umbilical"
    | "deflector"
    | "tank-lox"
    | "tank-rp1"
    | "turbine"
    | "tidal"
    | "solar-table"
    | "helideck"
    | "carpet-pad"
    | "nav-machine"
    | "mat"
    | "console"
    | "big-screen"
    | "iss-mockup"
    | "centrifuge"
    | "tree"
    | "lift-shaft"
    | "battery"
    | "sign"
    | "il76"
    | "scott-tent"
    | "snowmobile"
    | "snow-wall";
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rot?: number;
  readonly size?: { x: number; y: number; z: number };
  readonly label?: string;
  readonly on?: boolean;
  /** For a tree: its trunk height and floors. */
  readonly tree?: TreeShape;
  /** How much the presentation layer widened it on the plan (Cold Sanctuary's areas at «Escala de interiores»). */
  readonly plan?: number;
}

export interface TreeShape {
  readonly building: string;
  readonly rootHeight: number;
  readonly waterTop: number;
  readonly floors: readonly { side: number; y: number; name: string; rect: Rect }[];
  readonly tips: readonly { side: number; y: number; name: string; rect: Rect; column: Rect }[];
  readonly tubes: readonly Water[];
  readonly crownY?: number;
}

/** A box the scene draws (walls, consoles, slabs), with its look. */
export interface Block extends Solid {
  readonly look: string;
}

export interface S3Layout {
  readonly k: number;
  readonly world: WalkWorld;
  readonly islands: readonly IslandDef[];
  readonly areas: readonly AreaDef[];
  readonly machines: readonly MachineDef[];
  readonly lifts: readonly LiftDef[];
  readonly graph: WayGraph;
  readonly props: readonly Prop[];
  readonly blocks: readonly Block[];
  /** The launch crown: its face and why (the height rule). */
  readonly crown: { readonly y: number; readonly why: string; readonly x: number; readonly z: number };
  /** Where she starts: the training island's helipad, at the start of her initiation. */
  readonly start: string;
  /** Footprints of what is inhabited (the safety distances are measured to them). */
  readonly inhabited: readonly { id: string; x0: number; x1: number; z0: number; z1: number }[];
  readonly installedTables: number;
  /** The real equipment, furniture and fixtures of the training island at true size (data/fixtures.ts). */
  readonly fixtures: readonly PlacedFixture[];
  /** The hollow mountain's campus: its giant trees, carpet stations and the bee's pupa (data/montana.ts). */
  readonly hollow: HollowPlan;
  /** Walks that must go through (each sub-room and platform is walkable: reglas.md §2.1). */
  readonly walkChecks: readonly WalkCheck[];
  /**
   * D74 (T67), the 3 only: what stood on the sea, each on its cloud round the summit (their clouds to draw), and the
   * areas whose floor is the cloud's top (not drawn as a slab).
   */
  readonly nubes?: { readonly estructuras: readonly NubeEstructura[]; readonly sinLosa: readonly string[] };
  /** D116 (T91), the 3 only: the launch pad of phase 6, a water tree-building at true size (data/lanzacohetes.ts). */
  readonly lanzacohetes?: LanzacohetesPlan;
  /** D140 (T107), the 3 only: the launch pad's Starship tower, the reception of what sanctuary 6 orders and sends (data/recepcion-s6.ts). */
  readonly recepcion?: TorreStarshipPlan;
  /** D144 (T109), the 3 only: the trees under the two caps (data/columnas-reino.ts), from the sea, cut where the kingdom ends. */
  readonly columnas?: TowersLayout;
}

/** A structure's cloud (D74, T67): its middle, its flat top and its round (`r`) or its rectangle (the runway's roll cloud), its depth. */
export interface NubeEstructura {
  readonly id: string;
  readonly island: IslandId;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
  readonly rect?: Rect;
  readonly grosor: number;
  readonly colosal: boolean;
  /** Its decks' areas: the cloud's top is their floor (not drawn). */
  readonly decks: readonly string[];
}

// ── Small helpers ──
const R = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) });
const around = (x: number, z: number, hx: number, hz: number = hx): Rect => R(x - hx, x + hx, z - hz, z + hz);

/** A rectangle minus a hole inside it, as up to four rectangles. */
export function subtract(r: Rect, h: Rect): Rect[] {
  const hx0 = Math.max(r.x0, h.x0);
  const hx1 = Math.min(r.x1, h.x1);
  const hz0 = Math.max(r.z0, h.z0);
  const hz1 = Math.min(r.z1, h.z1);
  if (hx0 >= hx1 || hz0 >= hz1) return [r];
  return [R(r.x0, hx0, r.z0, r.z1), R(hx1, r.x1, r.z0, r.z1), R(hx0, hx1, r.z0, hz0), R(hx0, hx1, hz1, r.z1)].filter((q) => q.x1 - q.x0 > 1e-6 && q.z1 - q.z0 > 1e-6);
}

const subtractAll = (r: Rect, holes: readonly Rect[]): Rect[] => holes.reduce<Rect[]>((acc, h) => acc.flatMap((q) => subtract(q, h)), [r]);

/** A point of a tree side's own frame (x along the face, z out of it) in the building frame (Cold Sanctuary's HelixTower.FromSide). */
const side = (s: number, x: number, z: number): { x: number; z: number } => {
  switch (((s % 4) + 4) % 4) {
    case 0:
      return { x, z };
    case 1:
      return { x: z, z: -x };
    case 2:
      return { x: -x, z: -z };
    default:
      return { x: -z, z: x };
  }
};
const sideRect = (s: number, x0: number, x1: number, z0: number, z1: number, o: { x: number; z: number }): Rect => {
  const a = side(s, x0, z0);
  const b = side(s, x1, z1);
  return R(a.x + o.x, b.x + o.x, a.z + o.z, b.z + o.z);
};

/** The sea: everywhere under the decks. */
export const SEA_Y = -0.6;
const SEA: Water = { id: "mar", x0: -4000, x1: 4000, z0: -4000, z1: 4000, yBottom: -40, yTop: SEA_Y, area: "mar" };

class Builder {
  readonly floors: Floor[] = [];
  readonly waters: Water[] = [SEA];
  readonly solids: Solid[] = [];
  readonly blocks: Block[] = [];
  readonly points: WayPoint[] = [];
  readonly links: [string, string][] = [];
  readonly areas: AreaDef[] = [];
  readonly machines: MachineDef[] = [];
  readonly lifts: LiftDef[] = [];
  readonly props: Prop[] = [];
  readonly fixtures: PlacedFixture[] = [];
  readonly walkChecks: WalkCheck[] = [];
  private n = 0;

  floor(area: string, y: number, r: Rect, id = `f${this.n++}`, pasable = false): void {
    this.floors.push({ id, area, y, ...r, ...(pasable ? { pasable } : {}) });
  }
  water(w: Water): void {
    this.waters.push(w);
  }
  solid(s: Solid): void {
    this.solids.push(s);
  }
  /** A fixture, and its box as a solid when she cannot go through it. */
  fixture(f: PlacedFixture, solids: readonly Solid[] = []): void {
    this.fixtures.push(f);
    for (const s of solids) this.solids.push(s);
  }
  walkCheck(c: WalkCheck): void {
    this.walkChecks.push(c);
  }
  /** Cut a hole in an area's floors at height y (a sunken row of consoles, a pit). */
  cut(area: string, y: number, hole: Rect): void {
    for (let i = this.floors.length - 1; i >= 0; i--) {
      const f = this.floors[i]!;
      if (f.area !== area || Math.abs(f.y - y) > 1e-6) continue;
      const parts = subtract(f, hole);
      if (parts.length === 1 && parts[0] === f) continue;
      this.floors.splice(i, 1, ...parts.map((r, j) => ({ ...r, id: `${f.id}-${j}`, area: f.area, y: f.y })));
    }
  }
  block(look: string, s: Solid, solid = true): void {
    this.blocks.push({ ...s, look });
    if (solid) this.solids.push(s);
  }
  point(id: string, x: number, y: number, z: number, lift?: WayPoint["lift"], carpet?: string): string {
    this.points.push({ id, x, y, z, ...(lift ? { lift } : {}), ...(carpet ? { carpet } : {}) });
    return id;
  }
  link(...ids: string[]): void {
    for (let i = 0; i + 1 < ids.length; i++) this.links.push([ids[i]!, ids[i + 1]!]);
  }
  area(a: AreaDef): void {
    this.areas.push(a);
  }
  /** Where every list stands now: what is added after it can be widened with `widen`. */
  mark(): Record<"floors" | "waters" | "solids" | "blocks" | "points" | "areas" | "machines" | "lifts" | "props" | "fixtures" | "walkChecks", number> {
    return { floors: this.floors.length, waters: this.waters.length, solids: this.solids.length, blocks: this.blocks.length, points: this.points.length, areas: this.areas.length, machines: this.machines.length, lifts: this.lifts.length, props: this.props.length, fixtures: this.fixtures.length, walkChecks: this.walkChecks.length };
  }
  /**
   * Carry what was built since `m` by (dx, dy, dz): a training room built at the sea's level is lifted onto its giant
   * tree's floor inside the mountain (docs/design/montana-hueca.md). Rigid, so whatever was walkable stays walkable.
   */
  move(m: ReturnType<Builder["mark"]>, dx: number, dy: number, dz: number): void {
    const rect = <T extends Rect>(r: T): T => ({ ...r, x0: r.x0 + dx, x1: r.x1 + dx, z0: r.z0 + dz, z1: r.z1 + dz });
    const box = <T extends Solid>(s: T): T => ({ ...rect(s), y0: s.y0 + dy, y1: s.y1 + dy });
    const each = <T>(list: T[], from: number, f: (t: T) => T) => {
      for (let i = from; i < list.length; i++) list[i] = f(list[i]!);
    };
    const pt = <T extends { x: number; y: number; z: number }>(p: T): T => ({ ...p, x: p.x + dx, y: p.y + dy, z: p.z + dz });
    each(this.floors, m.floors, (f) => ({ ...rect(f), y: f.y + dy }));
    each(this.waters, m.waters, (w) => ({ ...rect(w), yBottom: w.yBottom + dy, yTop: w.yTop + dy }));
    each(this.solids, m.solids, box);
    each(this.blocks, m.blocks, box);
    each(this.points, m.points, pt);
    each(this.areas, m.areas, (a) => ({ ...a, centre: pt(a.centre), floorY: (a.floorY ?? 0) + dy }));
    each(this.machines, m.machines, pt);
    each(this.props, m.props, pt);
    each(this.fixtures, m.fixtures, pt);
    each(this.walkChecks, m.walkChecks, (c) => ({ ...c, pts: c.pts.map(pt) }));
  }
  /**
   * The presentation layer's scale (§2.4) on what was built since `m`: the plan (x, z) `k` times wider about `o`,
   * heights unchanged. Uniform on the plan, so whatever was walkable stays walkable and nothing goes through anything.
   */
  widen(m: ReturnType<Builder["mark"]>, o: { x: number; z: number }, k: number): void {
    if (k === 1) return;
    const X = (x: number) => o.x + (x - o.x) * k;
    const Z = (z: number) => o.z + (z - o.z) * k;
    const rect = <T extends Rect>(r: T): T => ({ ...r, x0: X(r.x0), x1: X(r.x1), z0: Z(r.z0), z1: Z(r.z1) });
    const each = <T>(list: T[], from: number, f: (t: T) => T) => {
      for (let i = from; i < list.length; i++) list[i] = f(list[i]!);
    };
    each(this.floors, m.floors, rect);
    each(this.waters, m.waters, rect);
    each(this.solids, m.solids, rect);
    each(this.blocks, m.blocks, rect);
    each(this.points, m.points, (p) => ({ ...p, x: X(p.x), z: Z(p.z) }));
    each(this.areas, m.areas, (a) => ({ ...a, centre: { ...a.centre, x: X(a.centre.x), z: Z(a.centre.z) }, half: { ...a.half, x: a.half.x * k, z: a.half.z * k } }));
    each(this.machines, m.machines, (q) => ({ ...q, x: X(q.x), z: Z(q.z) }));
    each(this.lifts, m.lifts, (l) => ({ ...l, x: X(l.x), z: Z(l.z), half: l.half * k }));
    each(this.props, m.props, (p) => ({
      ...p,
      x: X(p.x),
      z: Z(p.z),
      plan: k,
      ...(p.size ? { size: { x: p.size.x * k, y: p.size.y, z: p.size.z * k } } : {}),
      ...(p.tree ? { tree: { ...p.tree, floors: p.tree.floors.map((f) => ({ ...f, rect: rect(f.rect) })), tips: p.tree.tips.map((f) => ({ ...f, rect: rect(f.rect), column: rect(f.column) })), tubes: p.tree.tubes.map(rect) } } : {}),
    }));
  }
  machine(m: Omit<MachineDef, "point">, link: string): string {
    const p = this.point(`m:${m.id}`, m.x, m.y, m.z, m.lift);
    this.machines.push({ ...m, point: p });
    if (link !== p) this.link(link, p);
    return p;
  }
}

// ── The tree-buildings (Cold Sanctuary's HelixTower, with all their magic) ──
interface TreeSpec {
  readonly id: string;
  readonly island: IslandId;
  readonly building: string;
  readonly site: { x: number; z: number };
  readonly firstY: number;
  /** Names of the floors: level 1 sides a, c; level 2 sides b, d. */
  readonly floors: readonly [string, string, string, string];
  readonly floorDesc: readonly [string, string, string, string];
  /** The plan of each floor (sanctuary-one/data/floors, by id), as `floors`: furnished with sanctuary 1's catalogue. */
  readonly furnish?: readonly (string | undefined)[];
  readonly tip: string;
  /** A machine on some floors (by index, as `floors`): a training post there. */
  readonly floorMachines?: readonly (Omit<MachineDef, "island" | "area" | "x" | "y" | "z" | "point"> | undefined)[];
  /** The launch crown on the roof (the launch tree). */
  readonly crownRise?: number;
  /** Way point on the cap by the trunk's ground door. */
  readonly groundLink: string;
}

const CAB = 1.2;
const WALK = 0.6;

/**
 * A floor of the hall's trees furnished with its plan (sanctuary-one/data/floors/energia.ts, Berón 2026-12-16; the guard
 * of the floors in detail): each thing a fixture of sanctuary 1's model at its true size, on the floor's frame (x along
 * the trunk's face, z away from it, as sanctuary 1's floors), with its walk solids. The floor finish is the floor's own.
 */
function muebleArbol(b: Builder, plan: string, s: number, c: { x: number; z: number }, y: number, area: string): void {
  const fp = FLOOR_PLANS.get(plan);
  if (!fp) throw new Error(`Plano desconocido: ${plan}`);
  for (const it of fp.items) {
    if (it.model === "prod-suelo") continue;
    const d = modeloS1(it.model);
    const p = side(s, it.x, it.z);
    const rot = (s * Math.PI) / 2 + (it.rot ?? 0);
    const q = (((Math.round(rot / (Math.PI / 2)) % 4) + 4) % 4) as 0 | 1 | 2 | 3;
    const x = c.x + p.x, z = c.z + p.z, yy = y + (it.y ?? 0);
    b.fixture({ kind: "modelo-s1", x, y: yy, z, w: d.size.x, d: d.size.z, h: d.size.y, rot: q, area, reality: d.reality, source: d.source, name: it.name ?? d.label, solid: false, mounted: false, text: it.model }, d.size.y > 0.3 ? solidsOf(d, x, yy, z, (q * Math.PI) / 2) : []);
  }
}

function buildTree(b: Builder, t: TreeSpec): { roofY: number; crownY?: number; shape: TreeShape } {
  const WH = TREE.waterHalf.value;
  const OH = WH + TREE.wall.value;
  const gap = TREE.levelGap.value;
  const FS = TREE.floorSize.value;
  const door = TREE.door.value;
  const levelY = (l: number) => t.firstY + (l - 1) * gap;
  const tipY = (l: number) => levelY(l) + TREE.tipRise.value;
  const rootHeight = levelY(2) + TREE.tipRise.value + TREE.ringH.value + 7;
  const waterTop = rootHeight - 0.5;
  const o = t.site;
  const trunk = `${t.id}:tronco`;
  b.water({ id: `${t.id}-tronco`, ...around(o.x, o.z, WH), yBottom: -30, yTop: waterTop, area: trunk });
  b.area({ id: trunk, island: t.island, label: `Tronco de agua (${t.building})`, desc: "El tronco de agua del edificio-árbol: se nada por dentro de piso a piso, y por él sube el ascensor en su cabina estanca (ficción de Cold Sanctuary)", reality: "ficcion", centre: { x: o.x, y: rootHeight / 2, z: o.z }, half: { x: WH, y: rootHeight / 2, z: WH }, point: `${t.id}:L0` });

  // The lift's shaft, by Cold Sanctuary's pad stop (−7, −7) so the flame hole stays free.
  const cab = { x: o.x - 7, z: o.z - 7 };
  const P0 = { x: cab.x + 1.9, z: cab.z + 1.9 };
  const stops: { label: string; y: number; point: string }[] = [];
  const landing = (y: number, label: string, area: string) => {
    const i = stops.length;
    b.floor(area, y, R(cab.x + CAB, cab.x + 2.5, cab.z - CAB, cab.z + 2.5));
    b.floor(area, y, R(cab.x - CAB, cab.x + 2.5, cab.z + CAB, cab.z + 2.5));
    const id = b.machine({ id: `${t.id}-ascensor-${i}`, kind: "ascensor", island: t.island, area, label: `Ascensor: ${label}`, what: `Cabina estanca del tronco (${t.building}): andén, pisos, techo${t.crownRise ? " y plataforma" : ""}`, x: P0.x, y, z: P0.z, lift: { id: t.id, stop: i } }, `m:${t.id}-ascensor-${i}`);
    stops.push({ label, y, point: id });
    return id;
  };
  /** A gangway from the landing to a door on the trunk's inner face, and the door's way points. */
  const gangway = (y: number, s: number, area: string, from: string, key: string): string => {
    const dIn = side(s, door.x, WH - 0.6);
    const D = { x: o.x + dIn.x, z: o.z + dIn.z };
    const zFace = s % 2 === 0;
    if (zFace) {
      b.floor(trunk, y, R(P0.x - WALK, D.x + (D.x > P0.x ? WALK : -WALK), P0.z - WALK, P0.z + WALK));
      b.floor(trunk, y, R(D.x - WALK, D.x + WALK, P0.z, D.z + (D.z > P0.z ? WALK : -WALK)));
    } else {
      b.floor(trunk, y, R(P0.x - WALK, P0.x + WALK, P0.z, D.z + (D.z > P0.z ? WALK : -WALK)));
      b.floor(trunk, y, R(P0.x, D.x + (D.x > P0.x ? WALK : -WALK), D.z - WALK, D.z + WALK));
    }
    // The threshold through the acrylic wall (the door's magnetic field keeps the water in).
    b.floor(area, y, sideRect(s, door.x - door.w / 2, door.x + door.w / 2, WH - 0.6, OH + 0.2, o));
    const corner = zFace ? { x: D.x, z: P0.z } : { x: P0.x, z: D.z };
    const c = b.point(`${key}:esquina`, corner.x, y, corner.z);
    const inner = b.point(`${key}:dentro`, D.x, y, D.z);
    const out = side(s, door.x, OH + 3);
    const outer = b.point(`${key}:fuera`, o.x + out.x, y, o.z + out.z);
    b.link(from, c, inner, outer);
    return outer;
  };

  // Walls of the trunk: each face with its doors and branch mouths (gaps), from under the sea to the roof.
  const gapsOf: { from: number; to: number; y0: number; y1: number }[][] = [[], [], [], []];
  const floorsShape: TreeShape["floors"][number][] = [];
  const tipsShape: TreeShape["tips"][number][] = [];
  const tubes: Water[] = [];
  // Ground door (side c), onto the cap.
  gapsOf[2]!.push({ from: door.x - door.w / 2, to: door.x + door.w / 2, y0: 0, y1: door.h });
  const L0 = landing(0, "Andén", `${t.island}:casquete`);
  const groundOut = gangway(0, 2, `${t.island}:casquete`, L0, `${t.id}:suelo`);
  b.link(groundOut, t.groundLink);
  b.point(`${t.id}:L0`, P0.x, 0, P0.z);
  b.link(`${t.id}:L0`, L0);

  let floorIdx = 0;
  for (const l of [1, 2]) {
    const y = levelY(l);
    const floorSides = l % 2 === 1 ? [0, 2] : [1, 3];
    const branchSides = l % 2 === 1 ? [1, 3] : [0, 2];
    const Ll = landing(y, `Nivel ${l}`, trunk);
    for (const s of floorSides) {
      const name = t.floors[floorIdx]!;
      const desc = t.floorDesc[floorIdx]!;
      floorIdx++;
      const area = `${t.id}:piso-${l}-${s}`;
      const rect = sideRect(s, -OH, FS - OH, OH, OH + FS, o);
      b.floor(area, y, rect);
      floorsShape.push({ side: s, y, name, rect });
      gapsOf[s]!.push({ from: door.x - door.w / 2, to: door.x + door.w / 2, y0: y, y1: y + door.h });
      const outer = gangway(y, s, area, Ll, `${t.id}:p${l}${s}`);
      const mid = side(s, door.x, OH + FS / 2);
      const centre = b.point(`${area}:centro`, o.x + mid.x, y, o.z + mid.z);
      b.link(outer, centre);
      const fm = t.floorMachines?.[floorIdx - 1];
      if (fm) {
        const mp = side(s, door.x - 4, OH + FS / 2);
        b.machine({ ...fm, island: t.island, area, x: o.x + mp.x, y, z: o.z + mp.z }, centre);
      }
      const plan = t.furnish?.[floorIdx - 1];
      if (plan) muebleArbol(b, plan, s, { x: o.x + side(s, -OH + FS / 2, OH + FS / 2).x, z: o.z + side(s, -OH + FS / 2, OH + FS / 2).z }, y, area);
      b.area({ id: area, island: t.island, label: `${name} (${t.building}, nivel ${l})`, desc, reality: "ficcion", centre: { x: (rect.x0 + rect.x1) / 2, y: y + 3, z: (rect.z0 + rect.z1) / 2 }, half: { x: (rect.x1 - rect.x0) / 2, y: 3, z: (rect.z1 - rect.z0) / 2 }, point: centre });
    }
    // Branches: a square water tube out of the face that turns right to the tip's column; the tip is a field on top.
    for (const s of branchSides) {
      const th = TREE.tubeHalf.value;
      const mx = TREE.mouthX.value;
      const ts = TREE.tipSize.value;
      const tipC = { x: FS - OH + TREE.tipGap.value + ts / 2, z: OH + TREE.tipGap.value + ts / 2 };
      const colC = { x: tipC.x - ts / 2 + 1 + TREE.colHalf.value + 0.3, z: tipC.z - ts / 2 + 1 + TREE.colHalf.value + 0.3 };
      const ch = TREE.colHalf.value;
      const ty = tipY(l);
      const key = `${t.id}:rama-${l}-${s}`;
      const tube1: Water = { id: `${key}-a`, ...sideRect(s, mx - th, mx + th, WH - 0.5, colC.z + th, o), yBottom: y, yTop: y + 2 * th, area: key };
      const tube2: Water = { id: `${key}-b`, ...sideRect(s, mx - th, colC.x + ch, colC.z - th, colC.z + th, o), yBottom: y, yTop: y + 2 * th, area: key };
      const column: Water = { id: `${key}-c`, ...sideRect(s, colC.x - ch, colC.x + ch, colC.z - ch, colC.z + ch, o), yBottom: y, yTop: ty + 1, area: key };
      for (const w of [tube1, tube2, column]) {
        b.water(w);
        tubes.push(w);
      }
      gapsOf[s]!.push({ from: mx - th, to: mx + th, y0: y, y1: y + 2 * th });
      const tipArea = `${t.id}:punta-${l}-${s}`;
      const tipRect = sideRect(s, tipC.x - ts / 2, tipC.x + ts / 2, tipC.z - ts / 2, tipC.z + ts / 2, o);
      const colRect: Rect = { x0: column.x0, x1: column.x1, z0: column.z0, z1: column.z1 };
      for (const r of subtract(tipRect, colRect)) b.floor(tipArea, ty, r);
      tipsShape.push({ side: s, y: ty, name: t.tip, rect: tipRect, column: colRect });
      // The swim: from the landing into the trunk, out of the mouth, along the tube, up the column, onto the field.
      const pm = side(s, mx, WH - 2);
      const p1 = side(s, mx, colC.z);
      const p2 = side(s, colC.x, colC.z);
      const pf = side(s, tipC.x + ts / 2 - 3, tipC.z + ts / 2 - 3);
      const a = b.point(`${key}:boca`, o.x + pm.x, y + 1, o.z + pm.z);
      const bb = b.point(`${key}:codo`, o.x + p1.x, y + 1, o.z + p1.z);
      const c = b.point(`${key}:columna`, o.x + p2.x, y + 1, o.z + p2.z);
      const d = b.point(`${key}:arriba`, o.x + p2.x, ty - 0.6, o.z + p2.z);
      const e = b.point(`${tipArea}:centro`, o.x + pf.x, ty, o.z + pf.z);
      b.link(Ll, a, bb, c, d, e);
      b.area({ id: tipArea, island: t.island, label: `${t.tip} (${t.building}, nivel ${l})`, desc: "Campo de punta al final de una rama de agua: se llega nadando por la rama y subiendo por su columna (ficción de Cold Sanctuary)", reality: "ficcion", centre: { x: (tipRect.x0 + tipRect.x1) / 2, y: ty + 2, z: (tipRect.z0 + tipRect.z1) / 2 }, half: { x: ts / 2, y: 2, z: ts / 2 }, point: e });
    }
  }
  for (let s = 0; s < 4; s++) {
    const g = gapsOf[s]!;
    // Each face, in bands of height so a doorway is a hole: the wall is cut into horizontal bands at every gap edge.
    const ys = [...new Set([-3, rootHeight, ...g.flatMap((q) => [q.y0, q.y1])])].sort((p, q) => p - q);
    for (let i = 0; i + 1 < ys.length; i++) {
      const y0 = ys[i]!;
      const y1 = ys[i + 1]!;
      const inBand = g.filter((q) => q.y0 <= y0 + 1e-6 && q.y1 >= y1 - 1e-6).map((q) => ({ from: q.from, to: q.to }));
      // The face in its side frame: z = WH + wall/2, x from −OH to OH; turned to the building frame.
      for (const piece of wallWithGaps({ axis: "x", at: WH + 0.5, from: -OH, to: OH, y0, y1, thick: 1, gaps: inBand })) {
        const r = sideRect(s, piece.x0, piece.x1, piece.z0, piece.z1, o);
        b.block("acrilico", { ...r, y0, y1 });
      }
    }
  }
  // The roof, over the trunk (the cab comes up through it).
  const roof = `${t.id}:techo`;
  for (const r of subtract(around(o.x, o.z, OH), around(cab.x, cab.z, CAB))) b.floor(roof, rootHeight, r);
  const Lr = landing(rootHeight, "El techo", roof);
  const roofView = b.point(`${roof}:centro`, o.x + 4, rootHeight, o.z + 4);
  b.link(Lr, roofView);
  b.area({ id: roof, island: t.island, label: `Techo (${t.building})`, desc: "El techo del tronco, sobre el agua", reality: "ficcion", centre: { x: o.x, y: rootHeight + 1, z: o.z }, half: { x: OH, y: 1, z: OH }, point: roofView });
  let crownY: number | undefined;
  if (t.crownRise) {
    crownY = rootHeight + t.crownRise;
    // The crown's pillars from the roof.
    const p = CROWN.pillars.value;
    const sl = CROWN.slab.value;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) b.block("hormigon", { ...around(o.x + sx * p.at, o.z + sz * p.at, p.size / 2), y0: rootHeight, y1: crownY - sl.thick });
    const look = buildCrownPad(b, t.island, t.id, o, crownY, cab);
    const Lp = landing(crownY, "Plataforma de lanzamiento", `${t.id}:plataforma`);
    b.link(Lp, look);
  }
  b.lifts.push({ id: t.id, island: t.island, building: t.building, x: cab.x, z: cab.z, half: CAB, stops });
  // The lift: consecutive stops are linked (ridden, not walked).
  for (let i = 0; i + 1 < stops.length; i++) b.link(stops[i]!.point, stops[i + 1]!.point);
  b.props.push({ kind: "tree", x: o.x, y: 0, z: o.z, tree: { building: t.building, rootHeight, waterTop, floors: floorsShape, tips: tipsShape, tubes, crownY } });
  b.props.push({ kind: "lift-shaft", x: cab.x, y: 0, z: cab.z, size: { x: CAB * 2, y: crownY ?? rootHeight, z: CAB * 2 } });
  return { roofY: rootHeight, crownY, shape: { building: t.building, rootHeight, waterTop, floors: floorsShape, tips: tipsShape, tubes, crownY } };
}

/**
 * The launch pad (Cold Sanctuary's crown) at `crownY` round `o`: its slab with the flame hole, the deluge tank, the
 * shield, the umbilical tower and the Electron on its table; its area and its lookout point (returned). On the launch
 * tree's roof, open for its lift's shaft (`cab`); on the clouds (D74), on its cap, where the trunk was.
 */
function buildCrownPad(b: Builder, island: IslandId, id: string, o: { x: number; z: number }, crownY: number, cab?: { x: number; z: number }): string {
  const pad = `${id}:plataforma`;
  const sl = CROWN.slab.value;
  for (const r of subtractAll(around(o.x, o.z, sl.half), [around(o.x, o.z, sl.hole), ...(cab ? [around(cab.x, cab.z, CAB)] : [])])) b.floor(pad, crownY, r);
  b.block("hormigon", { ...around(o.x, o.z, sl.half), y0: crownY - sl.thick, y1: crownY - 0.05 }, false);
  // The deluge tank, the umbilical tower, the shield and the rocket on its table.
  const dt = CROWN.delugeTank.value;
  b.block("deposito", { ...around(o.x + dt.x, o.z + dt.z, dt.w / 2), y0: crownY, y1: crownY + dt.h });
  b.block("escudo", { ...R(o.x + sl.half, o.x + sl.half + 1.5, o.z - sl.half, o.z + sl.half), y0: crownY, y1: crownY + CROWN.shieldM.value });
  b.block("cubeta", { ...R(o.x - sl.half, o.x + sl.half, o.z + sl.half - 0.5, o.z + sl.half), y0: crownY, y1: crownY + 1.5 });
  b.block("cubeta", { ...R(o.x - sl.half, o.x - sl.half + 0.5, o.z - sl.half, o.z + sl.half), y0: crownY, y1: crownY + 1.5 });
  b.block("torre-umbilical", { ...around(o.x + 4.5, o.z - 4.5, 1), y0: crownY, y1: crownY + CROWN.umbilicalM.value }, true);
  b.block("cohete", { ...around(o.x, o.z, ELECTRON.diameterM.value / 2 + 0.1), y0: crownY, y1: crownY + ELECTRON.heightM.value + 1.2 }, false);
  b.solids.push({ ...around(o.x, o.z, 2.2), y0: crownY - 0.1, y1: crownY + 20 });
  b.props.push({ kind: "electron", x: o.x, y: crownY + 1.2, z: o.z, label: "Electron" });
  b.props.push({ kind: "umbilical", x: o.x + 4.5, y: crownY, z: o.z - 4.5 });
  b.props.push({ kind: "deflector", x: o.x, y: crownY, z: o.z });
  const look = b.point(`${pad}:mirador`, o.x - 7, crownY, o.z + 6);
  b.area({ id: pad, island, label: cab ? "Plataforma de lanzamiento (corona)" : "Plataforma de lanzamiento", desc: cab ? `La corona sobre el techo, con el Electron en su mesa: deflector, trinchera, diluvio, cubeta y escudo. Regla de altura de Cold Sanctuary (ficción): ningún pad real está en alto` : `La losa de lanzamiento en el casquete, donde estaba el tronco del árbol desmontado (D74), con el Electron en su mesa: deflector, trinchera, diluvio, cubeta y escudo. La nube la sube sobre la franja de las aves (ficción)`, reality: "ficcion", centre: { x: o.x, y: crownY + 5, z: o.z }, half: { x: sl.half, y: 5, z: sl.half }, point: look });
  return look;
}

/**
 * D74 (T67): a floor of a dismantled tree-building on its own cloud: no trunk, lift nor slab (the cloud's flat top is its
 * floor), only what stood on it: its machine. Built at (o.x, 0, o.z), the floor's middle; its middle point (returned).
 */
function pisoEnNube(b: Builder, island: IslandId, area: string, building: string, name: string, desc: string, o: { x: number; z: number }, machine: Omit<MachineDef, "island" | "area" | "x" | "y" | "z" | "point">, enMolino = false): string {
  const FS = TREE.floorSize.value;
  const rect = around(o.x, o.z, FS / 2);
  b.floor(area, 0, rect);
  const centre = b.point(`${area}:centro`, o.x, 0, o.z);
  b.machine({ ...machine, island, area, x: o.x - 4, y: 0, z: o.z }, centre);
  b.area({ id: area, island, label: enMolino ? `${name} (${building})` : `${name} (${building}, sobre su nube)`, desc: enMolino ? `${desc}. En el nivel 3 del molino-árbol, en su cara sur (D139)` : `${desc}. El edificio-árbol se desmontó (D74): este piso, el único con algo, está sobre su propia nube`, reality: "ficcion", centre: { x: o.x, y: 3, z: o.z }, half: { x: FS / 2, y: 3, z: FS / 2 }, point: centre });
  return centre;
}

/** A cap of Cold Sanctuary: square deck on the sea, a parapet with a gap, a hole for the trunk. */
function buildCap(b: Builder, island: IslandId, c: { x: number; z: number }, half: number, holeHalf: number, gapSide: "e" | "n", pretil = true): void {
  const area = `${island}:casquete`;
  for (const r of holeHalf > 0 ? subtract(around(c.x, c.z, half), around(c.x, c.z, holeHalf)) : [around(c.x, c.z, half)]) b.floor(area, 0, r);
  // On a cloud (D74) no parapet: the cloud's edge stops her as an island's (montana.ts dropLimit).
  if (!pretil) return;
  const H = SITE.parapetM.value;
  const sides = [
    { axis: "x" as const, at: c.z + half - 0.5, from: c.x - half, to: c.x + half, gap: gapSide === "n" },
    { axis: "x" as const, at: c.z - half + 0.5, from: c.x - half, to: c.x + half, gap: false },
    { axis: "z" as const, at: c.x + half - 0.5, from: c.z - half, to: c.z + half, gap: gapSide === "e" },
    { axis: "z" as const, at: c.x - half + 0.5, from: c.z - half, to: c.z + half, gap: false },
  ];
  for (const s of sides) {
    const mid = (s.from + s.to) / 2;
    for (const w of wallWithGaps({ axis: s.axis, at: s.at, from: s.from, to: s.to, y0: -3, y1: H, thick: 1, gaps: s.gap ? [{ from: mid - 3, to: mid + 3 }] : [] })) b.block("pretil", w);
  }
}

// ── The training island's buildings (real facilities; interiors drawn k times bigger on the plan) ──
/**
 * D116 (T91): the 3's launch pad in the kingdom, a water tree-building at true size (data/lanzacohetes.ts): sanctuary 1's
 * columns (their trunks, branches, tips and bases, walked and swum as there) on the structure's colossal cloud, the
 * deck over their roofs by Cold Sanctuary's height rule, and LC-39A on it: the Falcon 9 on its launch mount over the
 * flame trench, the fixed service structure with the crew access arm (s3-launch.ts) and the deluge. `alNube` puts what
 * was built since a mark on its cloud (its bases on the cloud's top), `porAire` makes a place one flies to.
 */
function buildLanzacohetes(b: Builder, porAire: (point: string, id: string, label: string, building: string) => void, pads: IslandPad[]): LanzacohetesPlan {
  const o = centroEstructura("plataforma");
  // What stands in the sky round it (the floors, their castles, the other structures): the rule's «lo más alto».
  const cosas = [
    ...b.floors.filter((f) => f.y > 300).map((f) => ({ label: f.area, topY: f.y })),
    ...b.solids.filter((q) => q.y0 > 300).map((q) => ({ label: "lo más alto de los pisos", topY: q.y1 })),
    // D139 (T106): the molinos' rotors in the kingdom, the tallest things round it.
    { label: "las hélices de los molinos-árbol", topY: ESCALA_MOLINO.hubReino + MOLINO.rotor.value.rotorM / 2 },
  ];
  const P = planLanzacohetes(o, cosas);
  // The columns: sanctuary 1's tree-buildings from the sea (D144: cut where the kingdom ends; their roofs are under the deck: not walked).
  const e = P.en;
  for (const f of P.arbol.world.floors) if (!f.area.endsWith(":techo")) b.floor(f.area, f.y + e.y, { x0: f.x0 + e.x, x1: f.x1 + e.x, z0: f.z0 + e.z, z1: f.z1 + e.z }, f.id);
  for (const w of P.arbol.world.waters) b.water({ ...w, x0: w.x0 + e.x, x1: w.x1 + e.x, z0: w.z0 + e.z, z1: w.z1 + e.z, yBottom: w.yBottom + e.y, yTop: w.yTop + e.y });
  for (const q of P.arbol.world.solids) b.solid({ ...q, x0: q.x0 + e.x, x1: q.x1 + e.x, z0: q.z0 + e.z, z1: q.z1 + e.z, y0: q.y0 + e.y, y1: q.y1 + e.y });
  for (const a of P.arbol.areas) {
    // A2: a trunk's place is where it comes into the kingdom (swimming in it, over the cut), not its foot on the sea 40 km down.
    const pt = b.point(`${a.id}:punto`, a.x + e.x, a.id.endsWith(":tronco") ? ESCALA_MOLINO.corteReino + 5 : a.y + e.y, a.z + e.z);
    const half = a.id.endsWith(":tronco") ? { x: 16, y: (P.roofY - ESCALA_MOLINO.corteReino) / 2, z: 16 } : { x: 26, y: 2, z: 26 };
    b.area({ id: a.id, island: "plataforma", label: `${a.label} · Lanzacohetes`, desc: `${a.desc} (una columna del lanzacohetes, D116; sube del mar, D144)`, reality: "ficcion", centre: { x: a.x + e.x, y: a.id.endsWith(":tronco") ? (P.roofY + ESCALA_MOLINO.corteReino) / 2 : a.y + e.y, z: a.z + e.z }, half, point: pt });
  }
  // The deck round the trench, the trench's floor, and what stands on the deck.
  const y = P.cubiertaY;
  P.cubierta.forEach((r, i) => b.floor("plataforma:cubierta", y, r, `plataforma:cubierta-losa-${i}`));
  const T = P.trinchera;
  b.floor("plataforma:trinchera", T.y0, T, "plataforma:trinchera-fondo");
  for (const q of solidosLanzacohetes(P)) b.solid(q);
  const c = P.cohete;
  const t = P.torre;
  b.props.push({ kind: "falcon9", x: c.x, y: c.y, z: c.z, label: "Falcon 9 · Crew Dragon" });
  b.props.push({ kind: "crew-tower", x: t.x, y, z: t.z, size: { x: t.lado, y: t.alto, z: t.lado } });
  const deck = { x0: Math.min(...P.cubierta.map((r) => r.x0)), x1: Math.max(...P.cubierta.map((r) => r.x1)), z0: Math.min(...P.cubierta.map((r) => r.z0)), z1: Math.max(...P.cubierta.map((r) => r.z1)) };
  const cWalk = b.point("plataforma:centro", c.x, y, T.z1 + 1.5);
  const cRocket = b.point("plataforma:cohete", t.x + t.lado / 2 + 2, y, t.z + t.lado / 2 + 2);
  const cTrench = b.point("plataforma:trinchera:fondo", c.x, T.y0, (T.z0 + T.z1) / 2);
  b.link(cWalk, cRocket);
  b.area({ id: "plataforma:cubierta", island: "plataforma", label: "Lanzacohetes · plataforma de lanzamiento", desc: `La plataforma de la Crew Dragon a escala real, como la 39A: el Falcon 9 (70 m) sobre su soporte encima de la trinchera de llamas (${T.z1 - T.z0 > 0 ? (T.z1 - T.z0).toFixed(0) : 0} × ${(T.x1 - T.x0).toFixed(1)} × ${LC39A.trinchera.value.hondo} m), la torre fija de ${LC39A.torreM.value} m con el brazo de acceso a ${LC39A.brazoM.value} m y el diluvio; sobre dos columnas de agua que son edificios-árbol y suben del mar (D144), a la altura de la regla (${P.altura.why}) y a más de ${DISTANCIA_MINIMA_M} m de los pisos`, reality: "licencia", centre: { x: (deck.x0 + deck.x1) / 2, y: y + 2, z: (deck.z0 + deck.z1) / 2 }, half: { x: (deck.x1 - deck.x0) / 2, y: 2, z: (deck.z1 - deck.z0) / 2 }, point: cWalk, floorY: y });
  b.area({ id: "plataforma:trinchera", island: "plataforma", label: "Trinchera de llamas", desc: `La trinchera bajo el cohete (${LC39A.trinchera.value.largo} × ${LC39A.trinchera.value.ancho} × ${LC39A.trinchera.value.hondo} m, como la de la 39A) con su deflector en V bajo el soporte: lleva el chorro y el agua del diluvio lejos del cohete`, reality: "real", centre: { x: (T.x0 + T.x1) / 2, y: T.y0 + 2, z: (T.z0 + T.z1) / 2 }, half: { x: (T.x1 - T.x0) / 2, y: 2, z: (T.z1 - T.z0) / 2 }, point: cTrench, floorY: T.y0 });
  b.machine({ id: "plataforma-acceso", kind: "lanzamiento", island: "plataforma", area: "plataforma:cubierta", label: "Torre de acceso de la tripulación", what: "Con el traje puesto (puesto 13): la torre, el brazo de acceso y la sala blanca, la cuenta atrás, el ascenso y la cita en órbita", x: t.x + t.lado / 2 + 1, y, z: t.z + t.lado / 2 + 1 }, cRocket);
  // D144 (T109): no foot on a cloud any more: its bases are on the sea, 40 km down (the island's columns).
  porAire(cWalk, "plataforma:nube", "Lanzacohetes (la plataforma de lanzamiento)", "Lanzacohetes");
  // D139 (T106): its columns' floors, each flown to (Áreas «Ir»); the mission control on the first one's first floor.
  for (const a of P.arbol.areas) {
    if (!/:piso-\d+$/.test(a.id)) continue;
    const pid = `${a.id}:punto`;
    if (a.label === "Sala de integración de cargas") b.machine({ id: "recepcion-integracion", kind: "servicio", island: "plataforma", area: a.id, label: "Dragon de carga en su soporte", what: "Integrar un pedido del 6 en la Dragon", x: a.x + e.x - 4, y: a.y + e.y, z: a.z + e.z, reto: "recepcion-integracion" }, pid);
    if (a.label === "Almacén de recepción") b.machine({ id: "recepcion-almacen", kind: "servicio", island: "plataforma", area: a.id, label: "Puesto del inventario", what: "Recibir y guardar lo que baja del 6", x: a.x + e.x - 4, y: a.y + e.y, z: a.z + e.z, reto: "recepcion-almacen" }, pid);
    if (a.id === "lanzacohetes-columna-1:piso-1") b.machine({ id: "lanzadera-control", kind: "puesto", island: "plataforma", area: a.id, label: "Control de misión de la lanzadera", what: "Vacío al lanzar: la regla de los 300 m saca a todos del lanzacohetes; el lanzamiento se sigue desde fuera (puesto 10)", x: a.x + e.x - 4, y: a.y + e.y, z: a.z + e.z }, pid);
    porAire(pid, a.id, `${a.label} · Lanzacohetes`, "Lanzacohetes");
  }
  pads.push({ island: "plataforma", at: { x: c.x, y, z: T.z1 + 1.5 }, crafts: ["helicoptero"] });
  return P;
}

/**
 * D140 (T107): the Starship tower of the launch pad (data/recepcion-s6.ts), built as the 39A: its two columns are
 * sanctuary 1's tree-buildings with their floors (the catch control, the cargo submarine's garage, the sample lab, the
 * ships' workshop), on its colossal cloud; over their roofs the deck at the 39A's height, with the launch mount and the
 * stack for the 6, the 146 m tower with its chopsticks and the cargo Starship back from the 6 on its stand.
 */
function buildTorreStarship(b: Builder, cubiertaY: number, porAire: (point: string, id: string, label: string, building: string) => void): TorreStarshipPlan {
  const o = centroEstructura("recepcion");
  const P = planTorreStarship(o, cubiertaY);
  const e = P.en;
  for (const f of P.arbol.world.floors) if (!f.area.endsWith(":techo")) b.floor(f.area, f.y + e.y, { x0: f.x0 + e.x, x1: f.x1 + e.x, z0: f.z0 + e.z, z1: f.z1 + e.z }, f.id);
  for (const w of P.arbol.world.waters) b.water({ ...w, x0: w.x0 + e.x, x1: w.x1 + e.x, z0: w.z0 + e.z, z1: w.z1 + e.z, yBottom: w.yBottom + e.y, yTop: w.yTop + e.y });
  for (const q of P.arbol.world.solids) b.solid({ ...q, x0: q.x0 + e.x, x1: q.x1 + e.x, z0: q.z0 + e.z, z1: q.z1 + e.z, y0: q.y0 + e.y, y1: q.y1 + e.y });
  for (const a of P.arbol.areas) {
    // A2: a trunk's place is where it comes into the kingdom (swimming in it, over the cut), not its foot on the sea 40 km down.
    const pt = b.point(`${a.id}:punto`, a.x + e.x, a.id.endsWith(":tronco") ? ESCALA_MOLINO.corteReino + 5 : a.y + e.y, a.z + e.z);
    const half = a.id.endsWith(":tronco") ? { x: 16, y: (P.roofY - ESCALA_MOLINO.corteReino) / 2, z: 16 } : { x: 26, y: 2, z: 26 };
    b.area({ id: a.id, island: "plataforma", label: `${a.label} · Torre de la Starship`, desc: `${a.desc} (una columna de la torre de la Starship del lanzacohetes, D140; sube del mar, D144)`, reality: "ficcion", centre: { x: a.x + e.x, y: a.id.endsWith(":tronco") ? (P.roofY + ESCALA_MOLINO.corteReino) / 2 : a.y + e.y, z: a.z + e.z }, half, point: pt });
  }
  const y = P.cubiertaY;
  const D = P.cubierta;
  b.floor("recepcion:cubierta", y, D, "recepcion:cubierta-losa");
  for (const q of solidosTorre(P)) b.solid(q);
  const c = P.cohete;
  const t = P.torre;
  b.props.push({ kind: "starship-pila", x: c.x, y: c.y, z: c.z, label: "Super Heavy · Starship de carga para el 6" });
  b.props.push({ kind: "starship-torre", x: t.x, y, z: t.z, size: { x: t.lado, y: t.alto, z: t.lado } });
  b.props.push({ kind: "starship-nave", x: P.nave.x, y: P.nave.y, z: P.nave.z, label: "Starship de carga de vuelta del 6" });
  const cWalk = b.point("recepcion:centro", D.x0 + 6, y, (D.z0 + D.z1) / 2);
  const cTower = b.point("recepcion:torre", t.x + t.lado / 2 + 3, y, t.z + t.lado / 2 + 3);
  const cShip = b.point("recepcion:nave", P.nave.x + 12, y, P.nave.z);
  b.link(cWalk, cTower);
  b.link(cWalk, cShip);
  b.area({ id: "recepcion:cubierta", island: "plataforma", label: "Lanzacohetes · torre de la Starship (recepción del 6)", desc: `La segunda plataforma del lanzacohetes, como la de Starbase: la torre de ${RECEPCION.torreM.value} m con sus brazos, que apila y caza; en la mesa, el Super Heavy (${RECEPCION.superHeavyM.value} m) con la Starship de carga (${RECEPCION.naveM.value} m) para el 6, y a su lado la que ha vuelto. Aquí sale lo que no cabe en un Falcon (naves enteras, piezas grandes) y llega lo que baja: a 40 km cae a ~${Math.round(FRENADO_REINO.vTerminal)} m/s y solo un aterrizaje propulsado la para. Al lanzar, la regla pide ${(DISTANCIA_STARSHIP_M / 1000).toFixed(1).replace(".", ",")} km: el reino se vacía. Sobre dos columnas de agua con sus pisos (control, garaje, muestras y taller)`, reality: "licencia", centre: { x: (D.x0 + D.x1) / 2, y: y + 2, z: (D.z0 + D.z1) / 2 }, half: { x: (D.x1 - D.x0) / 2, y: 2, z: (D.z1 - D.z0) / 2 }, point: cWalk, floorY: y });
  b.machine({ id: "recepcion-captura", kind: "servicio", island: "plataforma", area: "recepcion:cubierta", label: "Brazos de captura de la torre", what: "Cazar la Starship que vuelve del 6", x: t.x + t.lado / 2 + 2.4, y, z: t.z + t.lado / 2 + 2.4, reto: "recepcion-captura" }, cTower);
  b.machine({ id: "recepcion-losetas", kind: "servicio", island: "plataforma", area: "recepcion:cubierta", label: "Escudo térmico de la Starship que ha vuelto", what: "Cambiar las losetas rotas en la entrada", x: P.nave.x + 11, y, z: P.nave.z, reto: "recepcion-losetas" }, cShip);
  porAire(cWalk, "recepcion:nube", "Torre de la Starship (recepción del 6)", "Lanzacohetes");
  for (const a of P.arbol.areas) {
    if (!/:piso-\d+$/.test(a.id)) continue;
    const pid = `${a.id}:punto`;
    // D160 (T123): the factory's machines on its floors, each with its challenge (data/fabrica-reino.ts).
    const furnish = Object.values(PISOS_FABRICA).find((f) => f.name === a.label)?.furnish;
    for (const q of MAQUINAS_FABRICA.filter((m) => m.furnish === furnish)) b.machine({ id: q.id, kind: "servicio", island: "plataforma", area: a.id, label: q.label, what: q.what, x: a.x + e.x + q.dx, y: a.y + e.y, z: a.z + e.z, reto: q.id }, pid);
    if (a.id === "torre-starship-columna-1:piso-1") b.machine({ id: "recepcion-lanzar", kind: "servicio", island: "plataforma", area: a.id, label: "Consola del director de lanzamiento", what: "Lanzar un pedido al 6 en Starship", x: a.x + e.x - 4, y: a.y + e.y, z: a.z + e.z, reto: "recepcion-lanzar" }, pid);
    porAire(pid, a.id, `${a.label} · Torre de la Starship`, "Lanzacohetes");
  }
  return P;
}

export interface RoomItem {
  readonly look: string;
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly y0?: number;
  readonly solid?: boolean;
  readonly prop?: Prop["kind"];
}
export interface Compartment {
  readonly id: string;
  readonly label: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly floorY: number;
  /** Its hatch on its −x («w») or +x («e») end, metres wide (not scaled: it is her body's). */
  readonly hatch: { readonly side: "w" | "e"; readonly width: number };
  readonly reality: Reality;
  /** A shell that is not a box (the Orion capsule): its walls stop her but the scene draws the shell (data/fixtures.ts). */
  readonly shell?: "capsula";
  /** For a compartment with no machine: the way (local) from the door's inside point to its middle. */
  readonly via?: readonly { x: number; z: number }[];
}
export interface RoomMachine {
  readonly id: string;
  readonly kind: MachineKind;
  readonly label: string;
  readonly what: string;
  readonly x: number;
  readonly z: number;
  /** In a compartment (its id). */
  readonly inside?: string;
  readonly post?: number;
  readonly reto?: string;
  /** Way points (local) to reach it from the door's inside point, in order. */
  readonly via?: readonly { x: number; z: number }[];
}
export interface RoomDef {
  readonly id: string;
  readonly label: string;
  readonly desc: string;
  readonly reality: Reality;
  readonly centre: { x: number; z: number };
  readonly half: { x: number; z: number };
  readonly height: number;
  readonly door: { readonly side: "n" | "s" | "e" | "w"; readonly at: number; readonly width: number };
  /** How its door's outside point reaches the island's roads: straight to the x = 170 road, or to the z = −5 road. */
  readonly road?: "x" | "z";
  readonly pool?: { x: number; z: number; depth: number };
  readonly items?: readonly RoomItem[];
  readonly compartments?: readonly Compartment[];
  readonly machines: readonly RoomMachine[];
}

const ROAD_X = 170;
const ROAD_Z = -5;

const ROOMS: readonly RoomDef[] = [
  {
    id: "nbl",
    label: "Laboratorio de flotabilidad neutra (NBL)",
    desc: "La piscina de la NBL de Houston, 62 × 31 m y 12 m de fondo, con maquetas de la ISS, Dragon y Cygnus en el fondo, sus grúas, la zona de vestirse con los soportes del EMU, los puestos de los buzos, la sala de control con ventanas sobre la piscina y la cámara hiperbárica: paseos espaciales bajo el agua (puesto 7)",
    reality: "real",
    centre: { x: 95, z: 45 },
    half: { x: 44, z: 28 },
    height: 18,
    door: { side: "s", at: 0, width: 6 },
    pool: { x: TRAINING.nblPool.value.x, z: TRAINING.nblPool.value.z, depth: TRAINING.nblPool.value.depth },
    items: [{ look: "maqueta", x: 0, z: 0, w: 8.5, d: 4.3, h: 4.3, y0: -12, prop: "iss-mockup" }],
    machines: [
      { id: "nbl-piscina", kind: "puesto", label: "Piscina NBL", what: "El EMU, el lastre de los buzos hasta la flotabilidad neutra y la maqueta en el fondo", x: -10, z: -19, post: 7 },
    ],
  },
  {
    id: "centrifuga",
    label: "Centrífuga humana",
    desc: "Una centrífuga como la TsF-18 o la de NASTAR: perfiles de lanzamiento, reentrada y aborto de Dragon, en Gx (puesto 5)",
    reality: "real",
    centre: { x: 225, z: 55 },
    half: { x: 22, z: 22 },
    height: 14,
    door: { side: "w", at: -10, width: 3 },
    items: [
      { look: "maquina", x: 0, z: 0, w: 4, d: 4, h: 4, prop: "centrifuge" },
      { look: "gondola", x: 18, z: 0, w: 3, d: 3, h: 3 },
      { look: "consola", x: -16, z: 12, w: 2.2, d: 0.9, h: 0.76, prop: "console" },
    ],
    machines: [
      { id: "centrifuga-consola", kind: "puesto", label: "Consola de la centrífuga", what: "Programar el perfil de g de un vuelo de Dragon", x: -16, z: 10.6, post: 5, via: [{ x: -19, z: -10 }, { x: -19, z: 10.6 }] },
      { id: "centrifuga-gondola", kind: "puesto", label: "Góndola de la centrífuga", what: "Sentarse en la góndola: Gx sobre el pecho, como en la reentrada", x: 15, z: 0, post: 5, via: [{ x: -19, z: -10 }, { x: 0, z: -10 }, { x: 15, z: -10 }] },
    ],
  },
  {
    id: "svmf",
    label: "Nave de maquetas (SVMF)",
    desc: "Como el edificio 9 de Johnson: maquetas a escala real de los módulos de la ISS y de Orion para entrenar sistemas, emergencias y la vida a bordo, el suelo de cojinetes de aire y los entrenadores parciales (la lista de la NASA: ni Dragon ni el LM, que tienen sus propios simuladores)",
    reality: "real",
    centre: { x: 95, z: -45 },
    half: { x: 30, z: 18 },
    height: 16,
    door: { side: "n", at: 0, width: 4 },
    compartments: [
      { id: "svmf-orion", label: "Maqueta de Orion", desc: "La cápsula Orion a escala real (Ø 5,02 m, 3,3 m de alto), en su soporte con la escalera de acceso", x: 20, z: -10, w: 3, d: 3, h: 3.3, floorY: 0.6, hatch: { side: "w", width: 1.1 }, reality: "real", shell: "capsula", via: [{ x: 0, z: 12 }, { x: 15, z: 12 }, { x: 15, z: -10 }] },
      { id: "svmf-destiny", label: "Maqueta de Destiny", desc: "El laboratorio estadounidense a escala real (8,5 m × Ø 4,3 m) con sus bastidores", x: -12, z: 0, w: TRAINING.destiny.value.length, d: TRAINING.destiny.value.diameter, h: 4.3, floorY: 0.4, hatch: { side: "e", width: 1.3 }, reality: "real", via: [{ x: 0, z: 8 }, { x: -3, z: 8 }, { x: -3, z: 0 }] },
    ],
    machines: [],
  },
  {
    id: "control",
    label: "Control de misión",
    desc: "Una sala de control como la FCR-1 de Houston: dieciséis consolas en cuatro filas (la «trinchera» delante, más baja), las cinco pantallas grandes del frente con nueve pequeñas encima, el puesto del director de vuelo y el de CAPCOM. Telemetría y el diálogo con la tripulación (puesto 10)",
    reality: "real",
    centre: { x: 215, z: -25 },
    half: { x: 12, z: 10 },
    height: 6,
    door: { side: "s", at: 8, width: 2.4 },
    // The consoles, the screens and the sunken rows are the room's fixtures (data/fixtures.ts).
    machines: [
      { id: "control-director", kind: "puesto", label: "Puesto del director de vuelo", what: "Telemetría, meteorología y la cuenta atrás", x: -2.5, z: -2.4, post: 10, via: [{ x: 10.6, z: -8.4 }, { x: 10.6, z: -3.4 }, { x: -2.5, z: -3.4 }] },
    ],
  },
  {
    id: "gimnasio",
    label: "Gimnasio y vestuarios",
    desc: "El gimnasio de los candidatos (como el de los astronautas en Johnson): cintas, bicicletas, jaulas de sentadillas, mancuernas, remo, poleas, el ARED de entrenamiento, el tapiz y la esterilla de yoga donde se cambian los ajustes generales; vestuarios con taquillas",
    reality: "real",
    centre: { x: 270, z: -25 },
    half: { x: 12, z: 9 },
    height: 4,
    door: { side: "w", at: 0, width: 2 },
    items: [{ look: "cinta", x: -3, z: 3.5, w: 2, d: 0.9, h: 1.4 }],
    machines: [{ id: "gimnasio-esterilla", kind: "esterilla", label: "Esterilla de yoga", what: "Sentarse en loto: los ajustes generales", x: 3, z: -1.5 }],
  },
  {
    id: "medico",
    label: "Centro médico y de selección",
    desc: "Entrevistas del tribunal, el reconocimiento médico de larga duración (camilla, ECG, ecógrafo, optotipo a 6,1 m, cabina de audiometría), la sala de espera con el archivo y la cámara hipobárica con su esclusa (puestos 1, 2 y 4)",
    reality: "real",
    centre: { x: 95, z: -100 },
    half: { x: 20, z: 9.75 },
    height: 4,
    door: { side: "n", at: 0, width: 2.4 },
    items: [
      { look: "mesa", x: -9, z: 2, w: 3, d: 1, h: 0.75 },
      { look: "camilla", x: -2, z: 2.5, w: 2, d: 0.8, h: 0.7 },
    ],
    compartments: [{ id: "medico-hipobarica", label: "Cámara hipobárica", desc: "Cámara de baja presión con ventanillas, como las de Sonny Carter: hipoxia y la máscara de O₂", x: 8, z: -1, w: 6, d: 6, h: 2.6, floorY: 0.2, hatch: { side: "w", width: 1 }, reality: "real" }],
    machines: [
      { id: "medico-tribunal", kind: "puesto", label: "Tribunal de selección", what: "Las entrevistas y los requisitos reales de la NASA", x: -9, z: 0.6, post: 1, via: [{ x: 0, z: 4.6 }, { x: -6, z: 4.6 }, { x: -6, z: 0.6 }] },
      { id: "medico-camilla", kind: "puesto", label: "Reconocimiento médico", what: "Tensión, ECG y báscula: las constantes fuera de rango, con forma y color", x: -2, z: 1.2, post: 2, via: [{ x: 0, z: 4.6 }, { x: 0, z: 1.2 }] },
      { id: "medico-hipobarica", kind: "puesto", label: "Cámara hipobárica", what: "Bajar la presión por etapas y ponerse la máscara a tiempo", x: 9, z: -1, inside: "medico-hipobarica", post: 4, via: [{ x: 0, z: 4.6 }, { x: 2.5, z: 4.6 }, { x: 2.5, z: -1 }] },
    ],
  },
  {
    id: "supervivencia",
    label: "Supervivencia en el agua",
    desc: "Como la piscina del Naval Survival Training Institute de Pensacola: el simulador de amerizaje de helicóptero (METS), la balsa salvavidas y el izado con el collar de rescate",
    reality: "real",
    centre: { x: 260, z: -85 },
    half: { x: 20, z: 13 },
    height: 10,
    door: { side: "w", at: 6, width: 3 },
    // 26 m: a 25 m lane with the touch at both ends (the pool's size is ours).
    pool: { x: 26, z: 12, depth: 5 },
    machines: [{ id: "supervivencia-piscina", kind: "puesto", label: "Prueba de natación y supervivencia en el agua", what: "3 largos de 25 m, otros 3 con el mono, 10 min flotando; la balsa y el izado con el collar", x: -10, z: -8.6, post: 3, via: [{ x: -17, z: 6 }, { x: -17, z: -8.6 }] }],
  },
  {
    id: "simulador-dragon",
    label: "Simuladores de Crew Dragon",
    desc: "Como la zona de entrenamiento de SpaceX en Hawthorne: el simulador a escala real con asientos, paneles, el software de vuelo y el soporte vital (las tres pantallas táctiles, dos filas de botones y el tirador EJECT) y la cabina de dos asientos; los instructores le meten fallos cada vez más difíciles (puesto 8)",
    reality: "real",
    centre: { x: 75, z: 102 },
    half: { x: 10, z: 6.5 },
    height: 6,
    door: { side: "s", at: 0, width: 2.4 },
    compartments: [{ id: "simulador-dragon-capsula", label: "Simulador de Crew Dragon", desc: "La cabina a escala real (Ø 4 m): cuatro asientos, las tres pantallas táctiles y los botones bajo la tapa", x: 6, z: 0, w: 4, d: 4, h: 3.5, floorY: 0.6, hatch: { side: "w", width: 1.2 }, reality: "real" }],
    machines: [{ id: "dragon-simulador", kind: "puesto", label: "Simulador de Dragon", what: "Las tres pantallas táctiles, los botones bajo la tapa y el tirador EJECT", x: 6.8, z: 0, inside: "simulador-dragon-capsula", post: 8, via: [{ x: 0, z: -3.5 }, { x: 2, z: -3.5 }, { x: 2, z: 0 }] }],
  },
  {
    id: "simulador-lm",
    label: "Simulador del módulo lunar (LMS)",
    desc: "Como el simulador del LM del Apolo en el edificio 5 de Houston (Mission Simulation and Training Facility): la cabina del LM con sus paneles e instrumentos y la consola de control de los instructores; aquí se practican los últimos 150 m del alunizaje del Apolo 11",
    reality: "real",
    centre: { x: 140, z: 102 },
    half: { x: 10, z: 6.5 },
    height: 6,
    door: { side: "e", at: 0, width: 2.4 },
    // The LM's cockpit (drawn by the scene: the lander's own cabin and instruments).
    items: [{ look: "lm-maqueta", x: 0, z: 0, w: 2, d: 2, h: 2.4 }],
    machines: [{ id: "lm-simulador", kind: "simulador", label: "Simulador del LM", what: "El motor de descenso y el RCS del LM: los últimos 150 m del Apolo 11, a mano", x: 2.4, z: 0 }],
  },
  {
    id: "robotica",
    label: "Centro de entrenamiento en robótica",
    desc: "Como el de la Agencia Espacial Canadiense en Longueuil: el aula con las maquetas a escala de Canadarm2 y Dextre y tres pizarras interactivas, y la estación de robótica igual que la de la ISS (un portátil, dos mandos y tres pantallas con las cámaras del brazo) en una maqueta a 3/4 del laboratorio Destiny (puesto 9)",
    reality: "real",
    centre: { x: 225, z: 102 },
    half: { x: 12, z: 6.5 },
    height: 5,
    door: { side: "w", at: 0, width: 2.4 },
    compartments: [{ id: "robotica-destiny", label: "Maqueta de Destiny a 3/4", desc: "El laboratorio Destiny a tres cuartos de su tamaño (6,4 × 3,2 m) con la estación de robótica de la ISS", x: 4, z: 0, w: 6.4, d: 3.2, h: 3.2, floorY: 0.3, hatch: { side: "w", width: 1.1 }, reality: "real" }],
    machines: [{ id: "robotica-puesto", kind: "puesto", label: "Estación de robótica", what: "Un portátil, dos mandos (traslación y giro) y tres pantallas con las cámaras del brazo", x: 4.4, z: 0, inside: "robotica-destiny", post: 9, via: [{ x: 0, z: 0 }] }],
  },
  {
    id: "trajes",
    label: "Sala de trajes de la tripulación",
    desc: "Como la sala de trajes del edificio de la tripulación (Neil Armstrong O&C, Florida) el día del lanzamiento: el traje de la Crew Dragon hecho a su medida, los sillones reclinables donde se conecta el traje y se comprueban las fugas, y las taquillas. De aquí sale hacia la plataforma (puesto 13); la distribución es nuestra",
    reality: "real",
    centre: { x: 148, z: -106 },
    half: { x: 12, z: 6.5 },
    height: 4,
    door: { side: "n", at: 0, width: 2.4 },
    machines: [{ id: "trajes-puesto", kind: "puesto", label: "Puesto de trajes", what: "Ponerse el traje de la Crew Dragon, conectarlo y comprobar las fugas antes de ir a la plataforma", x: 2, z: 1.2, post: 13, via: [{ x: 0, z: 3.5 }, { x: 2, z: 3.5 }] }],
  },
];

function buildRoom(b: Builder, r: RoomDef, k: number): void {
  const c = r.centre;
  const hx = r.half.x * k;
  const hz = r.half.z * k;
  const P = (x: number, z: number) => ({ x: c.x + x * k, z: c.z + z * k });
  const area = `entrenamiento:${r.id}`;
  // On a tree's floor a room has no walls and no roof (edificios-y-pisos.md E13, as Cold Sanctuary's floors): its floor
  // is the floor's own, open to the edge, so she walks out of it anywhere and can jump off the floor's edge.
  const inner = around(c.x, c.z, hx, hz);
  // Floor (minus the pool), and the pool's water.
  const pool = r.pool ? around(c.x, c.z, (r.pool.x / 2) * k, (r.pool.z / 2) * k) : undefined;
  for (const q of pool ? subtract(inner, pool) : [inner]) b.floor(area, 0, q);
  if (pool && r.pool) b.water({ id: `${r.id}-piscina`, ...pool, yBottom: -r.pool.depth, yTop: -0.3, area: `${area}:piscina` });
  // Its door is only where its way comes in (no wall: a mark on the floor, the way points below).
  const d = r.door;
  const along = d.side === "n" || d.side === "s" ? c.x + d.at * k : c.z + d.at * k;
  // The door's points, outside and inside, and the road it joins.
  const n = d.side === "n" ? { x: 0, z: 1 } : d.side === "s" ? { x: 0, z: -1 } : d.side === "e" ? { x: 1, z: 0 } : { x: -1, z: 0 };
  const doorAt = d.side === "n" || d.side === "s" ? { x: along, z: c.z + n.z * hz } : { x: c.x + n.x * hx, z: along };
  const out = b.point(`${area}:fuera`, doorAt.x + n.x * 2.5, 0, doorAt.z + n.z * 2.5);
  const ins = b.point(`${area}:dentro`, doorAt.x - n.x * 2, 0, doorAt.z - n.z * 2);
  b.link(out, ins);
  const op = b.points.find((p) => p.id === out)!;
  if (r.road) b.link(out, r.road === "x" ? b.point(`${area}:camino`, ROAD_X, 0, op.z) : b.point(`${area}:camino`, op.x, 0, ROAD_Z));
  b.area({ id: area, island: "entrenamiento", label: r.label, desc: r.desc, reality: r.reality, centre: { x: c.x, y: r.height / 2, z: c.z }, half: { x: hx, y: r.height / 2, z: hz }, point: ins });
  for (const it of r.items ?? []) {
    const p = P(it.x, it.z);
    const y0 = it.y0 ?? 0;
    b.block(it.look, { ...around(p.x, p.z, (it.w * k) / 2, (it.d * k) / 2), y0, y1: y0 + it.h }, it.solid ?? true);
    if (it.prop) b.props.push({ kind: it.prop, x: p.x, y: y0, z: p.z, size: { x: it.w * k, y: it.h, z: it.d * k } });
  }
  for (const cp of r.compartments ?? []) {
    const p = P(cp.x, cp.z);
    const w = (cp.w * k) / 2;
    const dd = (cp.d * k) / 2;
    const ca = `entrenamiento:${cp.id}`;
    b.floor(ca, cp.floorY, around(p.x, p.z, w - 0.15, dd - 0.15));
    const hatchX = cp.hatch.side === "e" ? p.x + w : p.x - w;
    // The sill outside the hatch, one step up from the hall.
    b.floor(ca, cp.floorY, R(hatchX - 0.6, hatchX + 0.6, p.z - cp.hatch.width / 2, p.z + cp.hatch.width / 2));
    const cw = [
      { axis: "x" as const, at: p.z + dd - 0.1, from: p.x - w, to: p.x + w, gaps: [] },
      { axis: "x" as const, at: p.z - dd + 0.1, from: p.x - w, to: p.x + w, gaps: [] },
      { axis: "z" as const, at: p.x + w - 0.1, from: p.z - dd, to: p.z + dd, gaps: cp.hatch.side === "e" ? [{ from: p.z - cp.hatch.width / 2, to: p.z + cp.hatch.width / 2, y1: cp.floorY + 1.9 }] : [] },
      { axis: "z" as const, at: p.x - w + 0.1, from: p.z - dd, to: p.z + dd, gaps: cp.hatch.side === "w" ? [{ from: p.z - cp.hatch.width / 2, to: p.z + cp.hatch.width / 2, y1: cp.floorY + 1.9 }] : [] },
    ];
    for (const s of cw) for (const q of wallWithGaps({ ...s, y0: 0, y1: cp.h, thick: 0.2 })) b.block(cp.shell ? "oculto" : "maqueta", q);
    if (!cp.shell) b.block("maqueta-techo", { ...around(p.x, p.z, w, dd), y0: cp.h, y1: cp.h + 0.15 }, false);
    let cpPoint = `m:${r.machines.find((m) => m.inside === cp.id)?.id ?? ""}`;
    if (cp.via) {
      let prev = ins;
      cp.via.forEach((v, i) => {
        const q = P(v.x, v.z);
        const id = b.point(`${ca}:${i}`, q.x, 0, q.z);
        b.link(prev, id);
        prev = id;
      });
      cpPoint = b.point(`${ca}:centro`, p.x, cp.floorY, p.z);
      b.link(prev, cpPoint);
    }
    b.area({ id: ca, island: "entrenamiento", label: cp.label, desc: cp.desc, reality: cp.reality, centre: { x: p.x, y: cp.h / 2, z: p.z }, half: { x: w, y: cp.h / 2, z: dd }, point: cpPoint });
  }
  for (const m of r.machines) {
    const p = P(m.x, m.z);
    const cp = r.compartments?.find((q) => q.id === m.inside);
    const y = cp ? cp.floorY : 0;
    let prev = ins;
    (m.via ?? []).forEach((v, i) => {
      const q = P(v.x, v.z);
      const id = b.point(`${area}:${m.id}:${i}`, q.x, 0, q.z);
      b.link(prev, id);
      prev = id;
    });
    b.machine({ id: m.id, kind: m.kind, island: "entrenamiento", area: cp ? `entrenamiento:${cp.id}` : area, label: m.label, what: m.what, x: p.x, y, z: p.z, ...(m.post ? { post: m.post } : {}), ...(m.reto ? { reto: m.reto } : {}) }, prev);
    if (m.kind === "esterilla") b.props.push({ kind: "mat", x: p.x, y: 0, z: p.z });
  }
  // The real equipment, furniture and fixtures of the room (data/fixtures.ts), at true size where the room is k times wider.
  const frame = {
    id: r.id,
    k,
    centre: c,
    half: { x: hx, z: hz },
    height: r.height,
    area,
    inside: ins,
    ...(r.pool ? { pool: r.pool } : {}),
    compartments: (r.compartments ?? []).map((cp) => ({ id: cp.id, ...P(cp.x, cp.z), hx: (cp.w * k) / 2, hz: (cp.d * k) / 2, floorY: cp.floorY, h: cp.h, hatch: cp.hatch.side })),
  };
  furnishRoom(b, frame);
  furnishCampus(b, frame);
}

/** A room's door width and free height, m (real, unscaled): what a shrinking insect must fit through (magia/domain/talla.ts). */
export function roomDoor(id: string): { readonly width: number; readonly height: number } | undefined {
  const r = [...ROOMS, ...CAMPUS_ROOMS].find((q) => q.id === id);
  return r && { width: r.door.width, height: r.height };
}

/** A campus room's size at drawing scale `k` (its half on the plan, its height and its pool's depth). */
export function roomSize(id: string, k: number): RoomSize {
  const r = [...ROOMS, ...CAMPUS_ROOMS].find((q) => q.id === id)!;
  return { hx: r.half.x * k, hz: r.half.z * k, h: r.height, pool: r.pool?.depth ?? 0 };
}

/**
 * The floors of the launch pad's and the energy park's trees in the hall (level 2, `nave`; on the clouds, D74, they are
 * dismantled), by name, description and plan (sanctuary-one/data/floors/energia.ts, Berón 2026-12-16): each furnished with
 * sanctuary 1's catalogue on its floor (`muebleArbol`; the guard of the floors in detail, pisos-al-detalle.test.ts).
 */
export const PISOS_ARBOLES_NAVE = {
  "lanzadera-arbol": { building: "Lanzadera de cohetes", floors: ["Fábrica del Electron", "Control de misión", "Garaje de la lanzadera", "Piso libre"], floorDesc: ["Integración horizontal, como el hangar de Rocket Lab en el Launch Complex 1: la primera etapa del Electron bajo el puente grúa, la segunda en su cuna, la carga útil en su cofia en la sala limpia y las plataformas de trabajo", "Doce puestos en tres filas y la pantalla de 16 × 5 m: la preparación del lanzamiento del Electron; al lanzar se vacía (está a menos de 300 m) y la cuenta atrás se sigue desde la isla de entrenamiento (puesto 10)", "Plaza del submarino de obra: sube las etapas por el tronco de agua (ficción de Cold Sanctuary)", "Un piso del árbol todavía sin uso"], furnish: ["fab-electron", "control-mision-arbol", "garaje-submarino-arbol", undefined] },
  "parque-arbol": { building: "Parque Energético", floors: ["Control de energía", "Garaje del parque", "Taller de paneles", "Piso libre"], floorDesc: ["Los puestos del reparto de cargas y la pantalla del balance: reactor, sol, viento, marea, baterías y paradas por las aves", "Plaza del submarino de obra: trae las mesas y las palas (ficción de Cold Sanctuary)", "El taller de los paneles solares: el simulador solar que mide cada panel, los palés de paneles nuevos, los inversores y las baterías de repuesto", "Un piso del árbol todavía sin uso"], furnish: ["control-energia", "garaje-submarino-arbol", "taller-paneles", undefined] },
} as const;

/**
 * The whole sanctuary at drawing scale `k` (1 or 1,5: the presentation layer). `escena` (D61, D62): the floors in the
 * hall's glass spheres («nave», the hall that goes to sanctuary 2) or each on its own cloud in the sky («nubes», the 3).
 */
export function buildLayout(k = 1, escena: EscenaPisos = "nave"): S3Layout {
  const b = new Builder();
  const pads: IslandPad[] = [];

  // ── The campus inside the hollow mountain (docs/design/montana-hueca.md): the real training rooms and the campus's
  // services on the floors of four giant trees, built where they were drawn and carried to their floor ──
  const ROOM = new Map([...ROOMS, ...CAMPUS_ROOMS].map((r) => [r.id, r]));
  const size = (id: string): RoomSize => roomSize(id, k);
  const hd = HELIDECK_M.value / 2;
  const hollow = buildHollow(b, k, size, (id) => ROOM.get(id)!, (id, at) => {
    const r = ROOM.get(id)!;
    const m = b.mark();
    buildRoom(b, r, k);
    b.move(m, at.x - r.centre.x, at.y, at.z - r.centre.z);
  }, hd, escena);
  // The helipad: outside, on the apron at the south gate (the way in is the gate: another scene).
  const heliC = { x: hollow.heli.x, z: hollow.heli.z };
  const hy = hollow.heli.y;
  b.floor("entrenamiento:helipuerto", hy, around(heliC.x, heliC.z, hd));
  // Its paved apron round it (the navigation machine and the way to the gate stand on it): still the campus.
  b.floor("entrenamiento:helipuerto", hy - 0.03, around(heliC.x, heliC.z, hd + 8));
  b.props.push({ kind: "helideck", x: heliC.x, y: hy, z: heliC.z, size: { x: hd * 2, y: 0.1, z: hd * 2 } });
  const heliEdge = b.point("entrenamiento:helipuerto:borde", heliC.x, hy, heliC.z + hd - 1.5);
  const heliMid = b.point("entrenamiento:helipuerto:centro", heliC.x, hy, heliC.z + 4);
  const cross = b.point("entrenamiento:cruce", heliC.x, hy - 0.05, heliC.z + hd + 6);
  b.link(heliMid, heliEdge, cross, hollow.acceso);
  b.area({ id: "entrenamiento:helipuerto", island: "entrenamiento", label: "Helipuerto del campus", desc: "Cubierta de 1 D para el S-92 en la explanada de la compuerta sur: por la compuerta se entra al campus de la montaña hueca; desde aquí se vuela a las demás islas", reality: "real", centre: { x: heliC.x, y: hy + 0.5, z: heliC.z }, half: { x: hd, y: 0.5, z: hd }, point: heliMid });
  const kiosk = { x: heliC.x - hd - 2.5, z: heliC.z + 3 };
  b.machine({ id: "nav-entrenamiento", kind: "navegacion", island: "entrenamiento", area: "entrenamiento:helipuerto", label: "Máquina de navegación", what: "El mapa de las islas: elegir adónde volar en el helicóptero (también al glaciar: vuelo parabólico, meteoritos y frío)", x: kiosk.x, y: hy, z: kiosk.z }, heliEdge);
  b.block("kiosco", { ...around(kiosk.x - 1.7, kiosk.z, 0.5), y0: hy, y1: hy + 1.3 });
  b.props.push({ kind: "nav-machine", x: kiosk.x - 1.7, y: hy, z: kiosk.z, rot: Math.PI / 2 });
  pads.push({ island: "entrenamiento", at: { x: heliC.x, y: hy, z: heliC.z }, crafts: ["helicoptero"] });
  furnishHelipad(b, "entrenamiento:helipuerto", heliC, hd, hy);

  // ── D74 (T67): on the clouds (the 3), what stood on the sea goes, each on a cloud of its own, round the summit ──
  const nubes = escena === "nubes";
  const estructuras: NubeEstructura[] = [];
  /** Where each island went (its offset), to carry its pads, its rect and its places with it. */
  const off = new Map<IslandId, { dx: number; dy: number; dz: number }>();
  const sh = (isl: IslandId, p: { x: number; z: number }) => ({ x: p.x + (off.get(isl)?.dx ?? 0), z: p.z + (off.get(isl)?.dz ?? 0) });
  const shY = (isl: IslandId, y: number) => y + (off.get(isl)?.dy ?? 0);
  const shR = (isl: IslandId, r: Rect): Rect => {
    const o = off.get(isl);
    return o ? { x0: r.x0 + o.dx, x1: r.x1 + o.dx, z0: r.z0 + o.dz, z1: r.z1 + o.dz } : r;
  };
  /**
   * Carries what was built since `m` (round `o`, its deck at `deckY`) onto its cloud (pisos-nube.ts NUBES_ESTRUCTURAS):
   * its deck on the cloud's flat top; the cloud's top round it is walked on (floors `…:cubierta-n`, drawn as the
   * cloud) and its deck is not drawn (D74: «las nubes ya ofrecen un suelo adecuado»).
   */
  const aNube = (m: ReturnType<Builder["mark"]>, id: NubeEstructuraId, island: IslandId, o: { x: number; z: number }, deckY: number, decks: readonly string[]): { dx: number; dy: number; dz: number } => {
    const N = NUBES_ESTRUCTURAS[id];
    const c = centroEstructura(id);
    const d = { dx: c.x - o.x, dy: N.cima - deckY, dz: c.z - o.z };
    b.move(m, d.dx, d.dy, d.dz);
    const own = b.floors.slice(m.floors).filter((f) => Math.abs(f.y - N.cima) < 0.05);
    const r = esquinaMasLejos(own, c.x, c.z) + NUBE_PISO.margen;
    // D144 (T109): no cloud's top round it any more (in the kingdom it was a ring of deck floating on nothing): the
    // deck stands on its tree's column (data/columnas-reino.ts).
    estructuras.push({ id, island, label: N.label, x: c.x, y: N.cima, z: c.z, r, grosor: N.grosor, colosal: N.colosal, decks });
    return d;
  };
  /** Makes `point` a place one flies to and from (D42): linked by air with every other (montana.ts entradas). */
  const porAire = (point: string, id: string, label: string, building: string) => {
    const i = b.points.findIndex((p) => p.id === point);
    const p = (b.points[i] = { ...b.points[i]!, fly: id });
    const h = Math.hypot(p.x - hollow.centro.x, p.z - hollow.centro.z) || 1;
    for (const e of hollow.entradas) b.link(e.point, point);
    (hollow.entradas as EntradaVuelo[]).push({ id, area: id, tower: "nube", building, label, kind: "nube", x: p.x, y: p.y, z: p.z, out: { x: (p.x - hollow.centro.x) / h, z: (p.z - hollow.centro.z) / h }, point });
  };

  // ── The aerial sanctuary: three caps of Cold Sanctuary at their coordinates, with all their magic ──
  const L = SITE.launch.value;
  const E = SITE.energy.value;
  const Dk = SITE.dock.value;
  // The height rule: what stands up elsewhere (the energy tree's roof and its turbines) and the birds.
  const energyRoof = TREE.energyFirstY.value + TREE.levelGap.value + TREE.tipRise.value + TREE.ringH.value + 7;
  const elevated: ElevatedThing[] = [
    { label: "el techo del Parque Energético", topM: energyRoof },
    { label: "los aerogeneradores", topM: turbineTopM(TURBINE.value) },
  ];
  const need = requiredPadHeight(elevated, HEIGHT_RULE.value);
  const launchFirst = launchFirstFloorY(need, { minFirstY: TREE.minFirstY.value, padRiseM: CROWN.padRiseM.value, aboveFirstM: TREE.levelGap.value + TREE.tipRise.value + TREE.ringH.value + 7 });

  /** A point of island `o` as the presentation layer widens it (§2.4). */
  const wide = (o: { x: number; z: number }, x: number, z: number) => ({ x: o.x + (x - o.x) * k, z: o.z + (z - o.z) * k });
  const LH = SITE.launchCapHalf.value;
  const launchMark = b.mark();
  // (On a cloud, D74: its tree dismantled, the launch pad on the cap where its trunk was.)
  buildCap(b, "lanzadera", L, LH, nubes ? CROWN.slab.value.half : TREE.waterHalf.value + TREE.wall.value, "e", !nubes);
  const lAnden = b.point("lanzadera:anden", L.x + LH - 14, 0, L.z);
  const lHeli = { x: L.x + 33, z: L.z - 33 };
  b.floor("lanzadera:casquete", 0.05, around(lHeli.x, lHeli.z, hd));
  b.props.push({ kind: "helideck", x: lHeli.x, y: 0.05, z: lHeli.z, size: { x: hd * 2, y: 0.1, z: hd * 2 } });
  b.props.push({ kind: "carpet-pad", x: L.x + LH - 14, y: 0.02, z: L.z });
  const lHeliPt = b.point("lanzadera:helipuerto", lHeli.x, 0.05, lHeli.z);
  const lGround = b.point("lanzadera:pie", L.x - 5, 0, L.z - 18);
  const lMid = b.point("lanzadera:camino", L.x + 20, 0, L.z - 18);
  b.link(lHeliPt, lMid, lGround);
  b.link(lAnden, lMid);
  if (!nubes) buildTree(b, { id: "lanzadera-arbol", island: "lanzadera", building: "Lanzadera de cohetes", site: L, firstY: launchFirst, floors: [...PISOS_ARBOLES_NAVE["lanzadera-arbol"].floors], floorDesc: [...PISOS_ARBOLES_NAVE["lanzadera-arbol"].floorDesc], furnish: PISOS_ARBOLES_NAVE["lanzadera-arbol"].furnish, tip: "Mirador de la punta", floorMachines: [undefined, { id: "lanzadera-control", kind: "puesto", label: "Control de misión de la lanzadera", what: "Vacío al lanzar: la regla de los 300 m saca a todos del árbol; el lanzamiento se sigue desde el control de misión de la isla de entrenamiento (puesto 10)" }], crownRise: CROWN.padRiseM.value, groundLink: lGround });
  if (nubes) b.link(buildCrownPad(b, "lanzadera", "lanzadera-arbol", L, 0), lMid);
  let crownY = nubes ? 0 : launchFirst + TREE.levelGap.value + TREE.tipRise.value + TREE.ringH.value + 7 + CROWN.padRiseM.value;
  b.area({ id: "lanzadera:casquete", island: "lanzadera", label: "Casquete de la lanzadera", desc: "El casquete artificial de 110 × 110 m con su pretil, los depósitos de LOX y RP-1 al aire, el polvorín, el helipuerto y el andén de las alfombras", reality: "ficcion", centre: { x: L.x, y: 1, z: L.z }, half: { x: LH, y: 1, z: LH }, point: lAnden });
  b.machine({ id: "nav-lanzadera", kind: "navegacion", island: "lanzadera", area: "lanzadera:casquete", label: "Máquina de navegación", what: "El mapa de las islas: alfombra al muelle o al parque, helicóptero a la isla de entrenamiento", x: L.x + LH - 14, y: 0, z: L.z + 5 }, lAnden);
  b.block("kiosco", { ...around(L.x + LH - 11.8, L.z + 5, 0.5), y0: 0, y1: 1.3 });
  b.props.push({ kind: "nav-machine", x: L.x + LH - 11.8, y: 0, z: L.z + 5, rot: -Math.PI / 2 });
  const apart = CROWN.tanksApartM.value / 2;
  for (const [kind, x, z] of [["tank-lox", -apart, apart], ["tank-rp1", -apart, -apart]] as const) {
    b.block("deposito", { ...around(L.x + x, L.z + z, 4.2), y0: 0, y1: 9 }, true);
    b.props.push({ kind, x: L.x + x, y: 0.3, z: L.z + z });
  }
  b.block("polvorin", { ...around(L.x + apart, L.z + apart, 3, 2), y0: 0, y1: 2.6 });
  b.widen(launchMark, L, k);
  if (nubes) {
    off.set("lanzadera", aNube(launchMark, "lanzadera", "lanzadera", L, 0, ["lanzadera:casquete"]));
    crownY += off.get("lanzadera")!.dy;
    porAire(lAnden, "lanzadera:nube", "Lanzadera de cohetes (su nube)", "Lanzadera de cohetes");
    // D139 (T106): the mission control (on its own cloud since D74) is a floor of the launch pad's column (buildLanzacohetes).
  }
  pads.push({ island: "lanzadera", at: { ...sh("lanzadera", wide(L, lHeli.x, lHeli.z)), y: shY("lanzadera", 0.05) }, crafts: ["alfombra", "helicoptero"] });

  const EH = SITE.energyCapHalf.value;
  const energyMark = b.mark();
  buildCap(b, "parque", E, EH, nubes ? 0 : TREE.waterHalf.value + TREE.wall.value, "e", !nubes);
  const eAnden = b.point("parque:anden", E.x + EH - 12, 0, E.z + 30);
  b.props.push({ kind: "carpet-pad", x: E.x + EH - 12, y: 0.02, z: E.z + 30 });
  const eGround = b.point("parque:pie", E.x - 5, 0, E.z - 18);
  const eMid = b.point("parque:camino", E.x + 40, 0, E.z - 18);
  const eMid2 = b.point("parque:camino2", E.x + 40, 0, E.z + 30);
  b.link(eAnden, eMid2, eMid, eGround);
  if (!nubes) buildTree(b, { id: "parque-arbol", island: "parque", building: "Parque Energético", site: E, firstY: TREE.energyFirstY.value, floors: [...PISOS_ARBOLES_NAVE["parque-arbol"].floors], floorDesc: [...PISOS_ARBOLES_NAVE["parque-arbol"].floorDesc], furnish: PISOS_ARBOLES_NAVE["parque-arbol"].furnish, tip: "Mirador de fauna", floorMachines: [{ id: "parque-control", kind: "puesto", label: "Control de energía", what: "El balance: sol, viento, marea, baterías y las paradas por aves" }], groundLink: eGround });
  b.area({ id: "parque:casquete", island: "parque", label: "Casquete del parque energético", desc: nubes ? "240 × 240 m: el campo solar y el almacén de baterías; el viento lo dan los molinos-árbol, cuya hélice gira en la corriente en chorro (10 km)" : "240 × 240 m: el campo solar, tres aerogeneradores E-33 en las esquinas, la mareal piloto y el almacén de baterías", reality: "ficcion", centre: { x: E.x, y: 1, z: E.z }, half: { x: EH, y: 1, z: EH }, point: eAnden });
  b.machine({ id: "nav-parque", kind: "navegacion", island: "parque", area: "parque:casquete", label: "Máquina de navegación", what: "El mapa de las islas: alfombra al muelle o a la lanzadera", x: E.x + EH - 12, y: 0, z: E.z + 35 }, eAnden);
  b.block("kiosco", { ...around(E.x + EH - 9.8, E.z + 35, 0.5), y0: 0, y1: 1.3 });
  b.props.push({ kind: "nav-machine", x: E.x + EH - 9.8, y: 0, z: E.z + 35, rot: -Math.PI / 2 });
  const H = EH - 16;
  const corners = [[-H, H], [H, H], [-H, -H]] as const;
  // T90 (D115): in the 3 the E-33 give way to the molinos-árbol (data/molinos-arbol.ts), drawn by their zone.
  for (let i = 0; i < (nubes ? 0 : TURBINES.value); i++) {
    const [x, z] = corners[i]!;
    b.block("torre", { ...around(E.x + x, E.z + z, 2), y0: 0, y1: TURBINE.value.hubM }, true);
    b.props.push({ kind: "turbine", x: E.x + x, y: 0, z: E.z + z, label: `Aerogenerador ${i + 1}` });
  }
  // (The tidal units are in the sea: none on a cloud, D74.)
  if (!nubes) for (let i = 0; i < TIDAL_UNITS.value; i++) b.props.push({ kind: "tidal", x: E.x - EH - 7, y: SEA_Y - 8, z: E.z - 30 + i * 60 });
  const installedTables = tablesFor(FLOORS_KW.value, SOLAR.value);
  const T = TABLE.value;
  let n = 0;
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3; col++) {
      const x = E.x - 100 + col * (T.length + T.gap) + T.length / 2;
      const z = E.z - 100 + row * T.rowPitch;
      b.block("panel", { ...around(x, z, T.length / 2, 0.15), y0: 0, y1: T.height }, true);
      b.props.push({ kind: "solar-table", x, y: 0, z, on: n++ < installedTables });
    }
  const st = STORAGE.value;
  for (let i = 0; i < st.containers; i++) {
    const x = E.x + 50 + (i % 3) * 9;
    const z = E.z - 60 - Math.floor(i / 3) * 6;
    b.block("bateria", { ...around(x, z, 3, 1.25), y0: 0, y1: 2.6 }, true);
    b.props.push({ kind: "battery", x, y: 0, z });
  }
  b.widen(energyMark, E, k);
  if (nubes) {
    off.set("parque", aNube(energyMark, "parque", "parque", E, 0, ["parque:casquete"]));
    porAire(eAnden, "parque:nube", "Parque energético (su nube colosal)", "Parque Energético");
    // D139 (T106): the energy control (on its own cloud since D74) hangs from the Campos molino's free slot: its third
    // level, its south face, from the trunk's west face eastwards as sanctuary 1's floors (data/molinos-arbol.ts).
    const ctl = b.mark();
    const pc = pisoEnNube(b, "parque", "parque-arbol:piso-1-0", "Molino-árbol de los Campos", "Control de energía", "Los puestos del reparto de cargas y la pantalla del balance: sol, baterías, los molinos-árbol (su hélice del chorro y la del reino) y el agua guardada en sus troncos", E, { id: "parque-control", kind: "puesto", label: "Control de energía", what: "El balance: sol, baterías y los molinos-árbol" }, true);
    b.widen(ctl, E, k);
    const cs = sitioMolino("campos");
    const FSk = TREE.floorSize.value * k;
    const OH = TRUNK_HALF + TREE.wall.value;
    b.move(ctl, cs.x - OH + FSk / 2 - E.x, ESCALA_MOLINO.primerPisoReino + 2 * TREE.levelGap.value, cs.z - OH - FSk / 2 - E.z);
    porAire(pc, "parque-arbol:piso-1-0", "Control de energía", "Molino-árbol de los Campos");
  }

  const dz = SITE.dockSize.value;
  const dockMark = b.mark();
  b.floor("muelle:muelle", 0, around(Dk.x, Dk.z, dz.x / 2, dz.z / 2));
  for (const w of [
    ...wallWithGaps({ axis: "x", at: Dk.z + dz.z / 2 - 0.5, from: Dk.x - dz.x / 2, to: Dk.x + dz.x / 2, y0: -3, y1: SITE.parapetM.value, thick: 1 }),
    ...wallWithGaps({ axis: "x", at: Dk.z - dz.z / 2 + 0.5, from: Dk.x - dz.x / 2, to: Dk.x + dz.x / 2, y0: -3, y1: SITE.parapetM.value, thick: 1 }),
    ...wallWithGaps({ axis: "z", at: Dk.x - dz.x / 2 + 0.5, from: Dk.z - dz.z / 2, to: Dk.z + dz.z / 2, y0: -3, y1: SITE.parapetM.value, thick: 1, gaps: [{ from: Dk.z - 3, to: Dk.z + 3 }] }),
    ...wallWithGaps({ axis: "z", at: Dk.x + dz.x / 2 - 0.5, from: Dk.z - dz.z / 2, to: Dk.z + dz.z / 2, y0: -3, y1: SITE.parapetM.value, thick: 1 }),
  ])
    if (!nubes) b.block("pretil", w);
  const dPad = b.point("muelle:pista", Dk.x - 6, 0, Dk.z);
  b.props.push({ kind: "carpet-pad", x: Dk.x - 6, y: 0.02, z: Dk.z });
  b.area({ id: "muelle:muelle", island: "muelle", label: "Muelle aéreo", desc: "El muelle de las alfombras voladoras de Cold Sanctuary (32 × 24 m): de aquí salen a la lanzadera y al parque", reality: "ficcion", centre: { x: Dk.x, y: 1, z: Dk.z }, half: { x: dz.x / 2, y: 1, z: dz.z / 2 }, point: dPad });
  b.machine({ id: "nav-muelle", kind: "navegacion", island: "muelle", area: "muelle:muelle", label: "Máquina de navegación", what: "El mapa de las islas: alfombra a la lanzadera o al parque", x: Dk.x + 4, y: 0, z: Dk.z }, dPad);
  b.block("kiosco", { ...around(Dk.x + 6.2, Dk.z, 0.5), y0: 0, y1: 1.3 });
  b.props.push({ kind: "nav-machine", x: Dk.x + 6.2, y: 0, z: Dk.z, rot: -Math.PI / 2 });
  b.widen(dockMark, Dk, k);
  if (nubes) {
    off.set("muelle", aNube(dockMark, "muelle", "muelle", Dk, 0, ["muelle:muelle"]));
    porAire(dPad, "muelle:nube", "Muelle aéreo (su nube)", "Muelle aéreo");
  }
  pads.push({ island: "muelle", at: { ...sh("muelle", wide(Dk, Dk.x - 6, Dk.z)), y: shY("muelle", 0.02) }, crafts: ["alfombra"] });
  pads.push({ island: "parque", at: { ...sh("parque", wide(E, E.x + EH - 12, E.z + 30)), y: shY("parque", 0.02) }, crafts: ["alfombra"] });

  // ── The crew pad on the sea: Falcon 9 with Crew Dragon (real vehicles; a Falcon 9 from the sea is licence) ──
  const C = CREW_PAD.at.value;
  const cs = CREW_PAD.size.value;
  const cy = CREW_PAD.deckM.value;
  const crewMark = b.mark();
  // D144 (T109): the two caps on their trees' columns, from the sea (data/columnas-reino.ts).
  const columnas = nubes ? arbolesCasquetes(columnasCasquetes(k)) : undefined;
  if (columnas) {
    for (const w of columnas.world.waters) b.water(w);
    for (const q of columnas.world.solids) b.solid(q);
  }
  let lanzacohetes: LanzacohetesPlan | undefined;
  // D144 (T109): its columns (and the Starship tower's) come up from the sea: on no cloud.
  if (nubes) lanzacohetes = buildLanzacohetes(b, porAire, pads);
  // D140 (T107): the launch pad's second pad, the Starship tower that launches to the 6 and catches what comes back.
  let recepcion: TorreStarshipPlan | undefined;
  if (nubes && lanzacohetes) recepcion = buildTorreStarship(b, lanzacohetes.cubiertaY, porAire);
  // T108 (D138): on the island (the 3's other zone), each molino's column with its jet's rotor (T90) and the waterfall's
  // tower and powerhouse (T92), in the Mapa at last: «Ir» flies to the base of each on the sea (the island's world has
  // their floors: src/s3-molinos.ts).
  if (nubes) {
    for (const m of buildMolinos("isla", k).mecanismos) {
      const pt = b.point(`isla-molino:${m.id}`, m.tronco.x + m.tronco.half + 4, 0.05, m.tronco.z);
      porAire(pt, `isla-molino:${m.id}`, `${m.building} (su base en el mar)`, m.building);
      b.area({ id: `isla-molino:${m.id}`, island: "entrenamiento", label: `${m.building}: su columna y su hélice en la isla`, desc: `La columna del molino-árbol sube del mar hasta perderse en las nubes; bajo ellas, a ${Math.round(m.hub.y)} m de la escena (~10 km), su hélice del Dongfang de 26 MW (${MOLINO.rotor.value.rotorM} m) gira en la corriente en chorro. «Ir» vuela a su base negra en el mar`, reality: "ficcion", centre: { x: m.tronco.x, y: 4, z: m.tronco.z }, half: { x: m.tronco.half, y: 4, z: m.tronco.half }, point: pt });
    }
    const H = HIDRAULICA;
    const vaso = b.point("hidraulica:vaso", H.x, H.vasoY + 0.05, H.z + H.vasoR - 3);
    porAire(vaso, "hidraulica:vaso", "Torre de recogida (el borde del vaso)", "Torre de recogida");
    b.area({ id: "hidraulica:vaso", island: "entrenamiento", label: "Torre de recogida: el vaso de la caída de agua", desc: `La caída de agua sale de la base de las nubes y cae en el vaso (Ø ${2 * H.vasoR} m) en lo alto de su torre, otro tronco de edificio-árbol de ${H.vasoY} m (los 1 883 m de Bieudron a 1:9); se anda por su borde`, reality: "ficcion", centre: { x: H.x, y: H.vasoY / 2, z: H.z }, half: { x: H.vasoR, y: H.vasoY / 2, z: H.vasoR }, point: vaso });
    const cx = H.x + H.casa.dx;
    const casa = b.point("hidraulica:casa", cx, H.casa.plataforma + 0.05, H.z + H.casa.ancho / 2 + 4);
    porAire(casa, "hidraulica:casa", "Casa de máquinas (su plataforma)", "Torre de recogida");
    b.area({ id: "hidraulica:casa", island: "entrenamiento", label: "Casa de máquinas: las dos turbinas Pelton", desc: `Al pie de la torre, en su plataforma sobre el mar, abierta al sur: las ${PELTON.unidades.value} Pelton de eje vertical (el salto de Bieudron, ${PELTON.saltoNetoM.value.toLocaleString("es-ES")} m netos), la tubería forzada que baja por la cara este y el canal de desagüe`, reality: "real", centre: { x: cx, y: H.casa.alto / 2, z: H.z + H.casa.dz }, half: { x: H.casa.largo / 2, y: H.casa.alto / 2, z: H.casa.ancho / 2 }, point: casa });
  }
  // D139 (T106): each molino-árbol in the Mapa (its «Ir», to its first floor's landing): its rotor and its floors.
  if (nubes) for (const m of buildMolinos("reino", k).mecanismos) {
    const def = MOLINOS_REINO.find((q) => q.id === m.id)!;
    const pisos = hollow.esferas.filter((e) => e.def.tower === m.id || (m.id === "entrenamiento" && e.def.especial));
    const extra = m.id === "campos" ? ["Control de energía"] : [];
    const first = hollow.entradas.find((e) => e.area === `${m.id}:piso-1`);
    if (!first) continue;
    b.area({ id: `molino:${m.id}`, island: "entrenamiento", label: def.building.startsWith("Molino-árbol") ? def.building : `Molino-árbol de ${def.building.replace(/^Árbol de /, "")}`, desc: `Un edificio-árbol del santuario 1 que es también molino (D139): en su cara oeste, fuera de la membrana, la hélice del Dongfang de 26 MW (${MOLINO.rotor.value.rotorM} m, palas de ${MOLINO.palaM.value} m) en el aire real de 40 km (0,004 kg/m³): con los 30 m/s de la oscilación semianual del ecuador da ${(POTENCIA_REINO_KW / 1000).toFixed(1).replace(".", ",")} MW; su tronco baja 40 km hasta el mar, donde otra hélice gira en la corriente en chorro (10 km). Sus pisos: ${[...pisos.map((e) => e.label), ...extra].join(", ")}`, reality: "ficcion", centre: { x: m.tronco.x, y: m.hub.y, z: m.tronco.z }, half: { x: 70, y: m.rotorR, z: m.rotorR }, point: first.point });
  }
  else {
    b.floor("plataforma:cubierta", cy, around(C.x, C.z, cs.x / 2, cs.z / 2));
    b.block("plataforma", { ...around(C.x, C.z, cs.x / 2, cs.z / 2), y0: SEA_Y - 4, y1: cy - 0.05 }, false);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) b.block("columna", { ...around(C.x + sx * (cs.x / 2 - 8), C.z + sz * (cs.z / 2 - 8), 5), y0: -30, y1: cy - 2 }, false);
    const fx = C.x + cs.x / 2 - 25;
    b.solids.push({ ...around(fx, C.z, 4), y0: cy, y1: cy + 80 });
    b.props.push({ kind: "falcon9", x: fx, y: cy, z: C.z, label: "Falcon 9 · Crew Dragon" });
    b.block("torre-acceso", { ...around(fx, C.z + 9, 3.5), y0: cy, y1: cy + 77 }, true);
    b.props.push({ kind: "crew-tower", x: fx, y: cy, z: C.z + 9 });
    const cHeli = { x: C.x - cs.x / 2 + 18, z: C.z };
    b.props.push({ kind: "helideck", x: cHeli.x, y: cy + 0.05, z: cHeli.z, size: { x: hd * 2, y: 0.1, z: hd * 2 } });
    const cHeliPt = b.point("plataforma:helipuerto", cHeli.x, cy, cHeli.z);
    const cWalk = b.point("plataforma:centro", C.x, cy, C.z - 15);
    const cRocket = b.point("plataforma:cohete", fx - 12, cy, C.z - 12);
    b.link(cHeliPt, cWalk, cRocket);
    b.area({ id: "plataforma:cubierta", island: "plataforma", label: "Plataforma de tripulación", desc: `Plataforma semisumergible como la Odyssey de Sea Launch (132,9 × 67 m), con el Falcon 9 y la Crew Dragon y su torre de acceso: a ~1,1 km de todo lo habitado`, reality: "licencia", centre: { x: C.x, y: cy + 2, z: C.z }, half: { x: cs.x / 2, y: 2, z: cs.z / 2 }, point: cWalk });
    b.machine({ id: "nav-plataforma", kind: "navegacion", island: "plataforma", area: "plataforma:cubierta", label: "Máquina de navegación", what: "El mapa de las islas: helicóptero a la isla de entrenamiento o a la lanzadera", x: cHeli.x + hd + 3, y: cy, z: cHeli.z + 6 }, cWalk);
    b.block("kiosco", { ...around(cHeli.x + hd + 5.2, cHeli.z + 6, 0.5), y0: cy, y1: cy + 1.3 });
    b.props.push({ kind: "nav-machine", x: cHeli.x + hd + 5.2, y: cy, z: cHeli.z + 6, rot: -Math.PI / 2 });
    b.machine({ id: "plataforma-acceso", kind: "lanzamiento", island: "plataforma", area: "plataforma:cubierta", label: "Torre de acceso de la tripulación", what: "Con el traje puesto (puesto 13): la torre, el brazo de acceso y la sala blanca, la cuenta atrás, el ascenso y la cita en órbita", x: fx - 6, y: cy, z: C.z + 9 }, cRocket);
    b.widen(crewMark, C, k);
    pads.push({ island: "plataforma", at: { ...sh("plataforma", wide(C, cHeli.x, cHeli.z)), y: shY("plataforma", cy + 0.05) }, crafts: ["helicoptero"] });
  }
  // D135 (T104): the kingdom's protector is the dragon (data/dragon.ts), with its card in the Map; the dragon of drones
  // and its hangar (D121, T94: data/dragon-drones.ts) are phase 2, kept but not built.
  if (nubes && DRONES_EN_ESCENA) hangarDragon(b, porAire);
  if (nubes) fichaDragon(b);
  // B2 (D163): the island's guardian, the Quetzalcoatlus (data/quetzalcoatlus.ts), with its card in the Map.
  if (nubes) fichaQuetzal(b);
  // B1 (D163): the island's emblem, the rock dove (data/emblemas-segunda-parte.ts).
  if (nubes) fichaPaloma(b);


  // ── The glacier (off the islands, reached by helicopter): a blue-ice runway like Union Glacier's (where Il-76s land)
  // with the Il-76MDK on its apron, a field camp, a blue-ice field for the meteorite search and the cold-survival site ──
  const G = GLACIER.at.value;
  const gh = GLACIER.half.value;
  const rw = GLACIER.runway.value;
  const plane = ZERO_G.plane.value;
  const fuselage = ZERO_G.fuselage.value;
  const glMark = b.mark();
  const g = (x: number, z: number) => ({ x: G.x + x, z: G.z + z });
  const gr = (x0: number, x1: number, z0: number, z1: number) => R(G.x + x0, G.x + x1, G.z + z0, G.z + z1);
  const runway = gr(-rw.length / 2, rw.length / 2, -150 - rw.width / 2, -150 + rw.width / 2);
  const apron = gr(-1425, -1335, -125, -40);
  // The camp and the three posts within a short walk of each other (the crew walks there and back each shift).
  const camp = gr(-1452, -1428, -95, -65);
  const field = gr(-1455, -1425, -60, -30);
  const survival = gr(-1475, -1455, -95, -60);
  const gPad = g(-1440, -5);
  const gPadR = around(gPad.x, gPad.z, hd);
  // (On the clouds, D74, the runway and its apron go to a roll cloud over the glacier: the ice is whole under them.)
  const glHalls = nubes ? [camp, field, survival, gPadR] : [runway, apron, camp, field, survival, gPadR];
  // On the clouds (D74) the runway left: the ice only round the camp, its posts and its helipad (a small glacier).
  const hielo = nubes ? gr(-1560, -1340, -190, 90) : gr(-gh.x, gh.x, -gh.z, gh.z);
  for (const r of subtractAll(hielo, glHalls)) b.floor("glaciar:hielo", 0, r);
  b.floor("glaciar:pista", 0, runway);
  b.floor("glaciar:pista", 0, apron);
  b.floor("glaciar:campamento", 0, camp);
  b.floor("glaciar:hielo-azul", 0, field);
  b.floor("glaciar:supervivencia", 0, survival);
  b.floor("glaciar:helipuerto", 0.05, gPadR);
  b.block("hielo", { ...hielo, y0: -8, y1: -0.26 }, false);
  b.props.push({ kind: "helideck", x: gPad.x, y: 0.05, z: gPad.z, size: { x: hd * 2, y: 0.1, z: hd * 2 } });
  // The Il-76MDK on the apron, nose east to the runway; the ladder of its rear left side door to the south.
  const ac = g(-1380, -82);
  b.props.push({ kind: "il76", x: ac.x, y: 0, z: ac.z, label: "Il-76MDK" });
  const stairs = g(-1395, -92);
  // The camp: a mess tent and Scott tents (the field parties' pyramid tents).
  b.block("tienda-comedor", { ...gr(-1450, -1440, -93, -86), y0: 0, y1: 3 }, true);
  for (const [x, z] of [[-1449, -74], [-1449, -67], [-1434, -67]] as const) {
    b.props.push({ kind: "scott-tent", x: G.x + x, y: 0, z: G.z + z });
    b.solids.push({ ...around(G.x + x, G.z + z, 1.2), y0: 0, y1: 2.4 });
  }
  // The snowmobiles of the search line, parked at the blue ice's edge, 30 m apart in the search.
  for (const z of [-56, -50, -44]) b.props.push({ kind: "snowmobile", x: G.x - 1428, y: 0, z: G.z + z, rot: Math.PI });
  const gCamp = b.point("glaciar:campamento", G.x - 1440, 0, G.z - 80);
  const gPadMid = b.point("glaciar:helipuerto:centro", gPad.x, 0.05, gPad.z + 4);
  const gPadEdge = b.point("glaciar:helipuerto:borde", gPad.x - hd + 1.5, 0.05, gPad.z);
  const gApron = b.point("glaciar:pista:plataforma", G.x - 1395, 0, G.z - 30);
  // Round the plane's tail to its stairs.
  const gTail = b.point("glaciar:pista:cola", G.x - 1412, 0, G.z - 60);
  const gStairs = b.point("glaciar:pista:escalerilla", G.x - 1412, 0, G.z - 95);
  const gField = b.point("glaciar:hielo-azul:borde", G.x - 1445, 0, G.z - 56);
  const gSurv = b.point("glaciar:supervivencia:borde", G.x - 1457, 0, G.z - 80);
  b.link(gPadMid, gPadEdge, gCamp);
  if (nubes) b.link(gApron, gTail, gStairs);
  else {
    b.link(gCamp, gStairs);
    b.link(gCamp, gTail, gApron);
  }
  b.link(gCamp, gField);
  b.link(gCamp, gSurv);
  const outdoor = (id: string, label: string, desc: string, reality: Reality, r: Rect, point: string) => b.area({ id, island: "glaciar", label, desc, reality, centre: { x: (r.x0 + r.x1) / 2, y: 8, z: (r.z0 + r.z1) / 2 }, half: { x: (r.x1 - r.x0) / 2, y: 8, z: (r.z1 - r.z0) / 2 }, point });
  outdoor("glaciar:hielo", "Glaciar", nubes ? "El hielo alrededor del campamento (la pista, en su nube en rodillo: D74)" : "El hielo alrededor de la pista y del campamento (fuera de las islas: la pista no cabe en ellas)", "licencia", hielo, gCamp);
  outdoor("glaciar:pista", "Pista de hielo azul", `Una pista de hielo azul de ${rw.length} × ${rw.width} m como la de Union Glacier, con el Il-76MDK del Centro Gagarin en su plataforma (puesto 6)`, "real", R(Math.min(runway.x0, apron.x0), runway.x1, runway.z0, apron.z1), gApron);
  outdoor("glaciar:campamento", "Campamento del glaciar", "La tienda comedor y las tiendas Scott de la gente del glaciar, que entrena y come aquí", "real", camp, gCamp);
  outdoor("glaciar:hielo-azul", "Campo de hielo azul", "Donde el viento deja el hielo desnudo y aparecen los meteoritos: la búsqueda de ANSMET en motos de nieve (puesto 11)", "real", field, gField);
  outdoor("glaciar:supervivencia", "Supervivencia en frío", "Tiendas, muro de nieve, zanja y radio, como en la escuela de campo antártica (puesto 12)", "real", survival, gSurv);
  outdoor("glaciar:helipuerto", "Helipuerto del glaciar", "Para el S-92 desde la isla de entrenamiento", "real", gPadR, gPadMid);
  b.machine({ id: "nav-glaciar", kind: "navegacion", island: "glaciar", area: "glaciar:helipuerto", label: "Máquina de navegación", what: "El mapa de las islas: helicóptero a la isla de entrenamiento", x: gPad.x - hd - 2.5, y: 0, z: gPad.z - 3 }, gPadEdge);
  b.block("kiosco", { ...around(gPad.x - hd - 4.2, gPad.z - 3, 0.5), y0: 0, y1: 1.3 });
  b.props.push({ kind: "nav-machine", x: gPad.x - hd - 4.2, y: 0, z: gPad.z - 3, rot: Math.PI / 2 });
  b.machine({ id: "glaciar-avion", kind: "puesto", island: "glaciar", area: "glaciar:pista", label: "Il-76MDK (escalerilla)", what: "Hasta 10 parábolas desde 6000 m: 2 g, unos 25 s de ingravidez y 2 g (puesto 6)", x: stairs.x, y: 0, z: stairs.z, post: 6 }, gStairs);
  b.machine({ id: "glaciar-meteoritos", kind: "puesto", island: "glaciar", area: "glaciar:hielo-azul", label: "Búsqueda de meteoritos", what: "Motos de nieve a 30 m, el GPS, el número, la foto y la bolsa estéril (puesto 11)", x: G.x - 1450, y: 0, z: G.z - 40, post: 11 }, gField);
  b.machine({ id: "glaciar-supervivencia", kind: "puesto", island: "glaciar", area: "glaciar:supervivencia", label: "Supervivencia en frío", what: "Tienda Scott, muro de nieve, zanja, agua y radio de HF (puesto 12)", x: G.x - 1460, y: 0, z: G.z - 86, post: 12 }, gSurv);
  b.widen(glMark, G, k);
  // The plane keeps its true size (only its place is widened): its fuselage is solid.
  const acW = wide(G, ac.x, ac.z);
  b.solids.push({ ...around(acW.x, acW.z, plane.length / 2, fuselage / 2), y0: 0, y1: 6.2 });
  if (nubes) {
    // D74 (T67): the runway (a construction: «la pista de aterrizaje también es una construcción») and its apron with the
    // Il-76MDK, on a roll cloud to the north of the summit (pisos-nube.ts NUBE_PISTA); the glacier, ice, stays.
    const P = NUBE_PISTA;
    const W = (r: Rect): Rect => ({ x0: G.x + (r.x0 - G.x) * k, x1: G.x + (r.x1 - G.x) * k, z0: G.z + (r.z0 - G.z) * k, z1: G.z + (r.z1 - G.z) * k });
    const rwW = W(runway);
    const apW = W(apron);
    const c = centroPista();
    const d = { dx: c.x - (rwW.x0 + rwW.x1) / 2, dy: P.cima, dz: c.z - (rwW.z0 + rwW.z1) / 2 };
    const inside = (x: number, z: number) => [rwW, apW].some((r) => x >= r.x0 - 0.01 && x <= r.x1 + 0.01 && z >= r.z0 - 0.01 && z <= r.z1 + 0.01);
    const mv = <T extends Rect>(r: T): T => ({ ...r, x0: r.x0 + d.dx, x1: r.x1 + d.dx, z0: r.z0 + d.dz, z1: r.z1 + d.dz });
    // (The post's own machine point too: «Ir» to post 6 went to the ice under the cloud, PX-47 2026-12-11.)
    const pts = new Set([gApron, gTail, gStairs, "m:glaciar-avion"]);
    for (let i = glMark.floors; i < b.floors.length; i++) if (b.floors[i]!.area === "glaciar:pista") b.floors[i] = { ...mv(b.floors[i]!), y: b.floors[i]!.y + d.dy };
    for (let i = glMark.points; i < b.points.length; i++) if (pts.has(b.points[i]!.id)) b.points[i] = { ...b.points[i]!, x: b.points[i]!.x + d.dx, y: b.points[i]!.y + d.dy, z: b.points[i]!.z + d.dz };
    for (let i = glMark.props; i < b.props.length; i++) if (b.props[i]!.kind === "il76") b.props[i] = { ...b.props[i]!, x: b.props[i]!.x + d.dx, y: b.props[i]!.y + d.dy, z: b.props[i]!.z + d.dz };
    for (let i = glMark.machines; i < b.machines.length; i++) if (b.machines[i]!.id === "glaciar-avion") b.machines[i] = { ...b.machines[i]!, x: b.machines[i]!.x + d.dx, y: b.machines[i]!.y + d.dy, z: b.machines[i]!.z + d.dz };
    for (let i = glMark.solids; i < b.solids.length; i++) {
      const q = b.solids[i]!;
      if (inside((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2)) b.solids[i] = { ...mv(q), y0: q.y0 + d.dy, y1: q.y1 + d.dy };
    }
    for (let i = glMark.areas; i < b.areas.length; i++) if (b.areas[i]!.id === "glaciar:pista") b.areas[i] = { ...b.areas[i]!, centre: { x: b.areas[i]!.centre.x + d.dx, y: b.areas[i]!.centre.y + d.dy, z: b.areas[i]!.centre.z + d.dz }, floorY: P.cima };
    // The roll cloud's flat top round the runway and its apron, walked on.
    const top = mv({ x0: Math.min(rwW.x0, apW.x0) - P.margen, x1: Math.max(rwW.x1, apW.x1) + P.margen, z0: Math.min(rwW.z0, apW.z0) - P.margen, z1: Math.max(rwW.z1, apW.z1) + P.margen });
    subtractAll(top, [mv(rwW), mv(apW)]).forEach((q, i) => b.floor("glaciar:pista", P.cima, q, `glaciar:pista:nube:cubierta-${i}`));
    estructuras.push({ id: "pista", island: "glaciar", label: "Pista de hielo azul (su nube en rodillo)", x: (top.x0 + top.x1) / 2, y: P.cima, z: (top.z0 + top.z1) / 2, r: 0, rect: top, grosor: P.grosor, colosal: true, decks: [] });
    porAire(gApron, "glaciar:pista:nube", "Pista de hielo azul (su nube en rodillo)", "Glaciar");
    porAire(gPadMid, "glaciar:helipuerto:vuelo", "Glaciar (su helipuerto)", "Glaciar");
  }
  pads.push({ island: "glaciar", at: { ...wide(G, gPad.x, gPad.z), y: 0.05 }, crafts: ["helicoptero"] });

  // ── The biome's island (docs/design/bioma-s3.md): data/bioma-island.ts ──
  const biome = buildBiomeIsland(b, k, HELIDECK_M.value);
  // The campus's helipad and the gates' sills on the mountain's trail under the south face.
  // (A trail's point is named after the first trail through it: the south apron's end is also the farallón trail's.)
  b.link("entrenamiento:cruce", "bioma:sendero-3-2");
  // (On the clouds, D62, there are no gates: their trails end at the apron.)
  if (hollow.escena === "nave") for (const [gate, trail] of [["suroeste", "bioma:sendero-6-2"], ["sureste", "bioma:sendero-7-2"]] as const) b.link(`entrenamiento:compuerta-${gate}:boca`, trail);
  const { ground: _ground, ...biomeDef } = biome;
  pads.push(biome.pad);

  const islands: IslandDef[] = [
    { id: "entrenamiento", name: hollow.escena === "nubes" ? "Reino de las nubes" : "La nave de agua", desc: hollow.escena === "nubes" ? "El reino de las nubes, a ~40 km (D110, D111): el campus de los astronautas en el cielo negro, sobre el mar de nubes; los servicios del campus (residencia, restaurante, clínica, aulas, biblioteca, laboratorio, crianza, huerto, taller) en los pisos de los edificios-árbol del santuario 1 tal cual, que son molinos-árbol con su hélice en la cara oeste (D139), la cima de Ciencias y el gimnasio con la sala de trajes; el lanzacohetes, también un edificio-árbol con pisos; la esfera de la abeja y el dragón de drones que lo rodea (D120, D121). Se llega por el mar de nubes" : "La nave del Santuario Marino (D61): una esfera llena de agua clara con Sagitario A* en el centro, el sistema solar y los pisos en burbujas de aire donde se respira (D60). El campus de los astronautas: las instalaciones reales de formación (la piscina NBL, la centrífuga, las maquetas, el control de misión, el centro médico) y los servicios del campus (residencia, restaurante, clínica, aulas, biblioteca, laboratorio, crianza, huerto, taller) en los edificios-árbol del santuario 1 tal cual (y dos más con los pisos de entrenamiento) y la pupa de la abeja: una nave excavada bajo el nivel del mar. Se entra por las compuertas de la cara sur", reality: "ficcion", source: S.ours, rect: hollow.escena === "nubes" ? around(hollow.centro.x, hollow.centro.z, RING_MOLINOS_M + 260) : around(HOLLOW.x, HOLLOW.z, INNER_HALF), deckY: hy, pad: pads[0]!, arrival: "entrenamiento:helipuerto:centro", nav: "m:nav-entrenamiento" },
    { id: "lanzadera", name: "Lanzadera de cohetes", desc: nubes ? "El casquete de Cold Sanctuary sobre su nube colosal alrededor de la cumbre (D74): los depósitos de LOX y RP-1, el polvorín, el helipuerto y, donde estaba el tronco de su árbol (desmontado), la losa de lanzamiento con el Electron; su control de misión, en otra nube" : "El casquete de Cold Sanctuary con su edificio-árbol de agua, el ascensor del tronco y la corona del Electron en lo alto (con toda su magia)", reality: "ficcion", source: S.csBuilder, rect: shR("lanzadera", around(L.x, L.z, LH * k)), deckY: shY("lanzadera", 0), pad: pads[1]!, arrival: "lanzadera:helipuerto", nav: "m:nav-lanzadera" },
    { id: "parque", name: "Parque energético", desc: nubes ? "El casquete del parque sobre su nube colosal alrededor de la cumbre (D74): el campo solar, los tres E-33 de Ross Island con su parada por aves y las baterías; su árbol, desmontado, y su control de energía, en otra nube" : "El casquete del parque: el árbol bajo, el campo solar, los tres E-33 de Ross Island con su parada por aves y la mareal piloto", reality: "ficcion", source: S.csBuilder, rect: shR("parque", around(E.x, E.z, EH * k)), deckY: shY("parque", 0), pad: pads.find((p) => p.island === "parque")!, arrival: "parque:anden", nav: "m:nav-parque" },
    { id: "muelle", name: "Muelle aéreo", desc: "El muelle de las alfombras voladoras de Cold Sanctuary", reality: "ficcion", source: S.csBuilder, rect: shR("muelle", around(Dk.x, Dk.z, (dz.x / 2) * k, (dz.z / 2) * k)), deckY: shY("muelle", 0), pad: pads.find((p) => p.island === "muelle")!, arrival: "muelle:pista", nav: "m:nav-muelle" },
    { id: "plataforma", name: "Plataforma de tripulación", desc: nubes ? "El lanzacohetes del reino (D116): la plataforma de la Crew Dragon a escala real, sobre dos columnas de agua que son edificios-árbol, en su nube colosal; de aquí sale el Falcon 9 de la fase 6" : "El Falcon 9 con la Crew Dragon en una plataforma en el mar, a ~1,1 km: la distancia de seguridad de un cohete tripulado", reality: "licencia", source: S.odyssey, rect: lanzacohetes ? { x0: lanzacohetes.cohete.x - 16, x1: lanzacohetes.cohete.x + 16, z0: lanzacohetes.torre.z - 10, z1: lanzacohetes.trinchera.z1 + 3 } : shR("plataforma", around(C.x, C.z, (cs.x / 2) * k, (cs.z / 2) * k)), deckY: lanzacohetes?.cubiertaY ?? shY("plataforma", cy), pad: pads.find((p) => p.island === "plataforma")!, arrival: nubes ? "plataforma:centro" : "plataforma:helipuerto", nav: "m:nav-plataforma" },
    { id: "glaciar", name: "Glaciar", desc: nubes ? "Un glaciar pequeño en el mar con el campamento, la búsqueda de meteoritos y la supervivencia en frío; su pista de hielo azul con el Il-76MDK, en una nube en rodillo al norte de la cumbre (D74)" : "Un glaciar fuera de las islas con una pista de hielo azul como la de Union Glacier: el Il-76MDK de ingravidez, la búsqueda de meteoritos y la supervivencia en frío", reality: "licencia", source: S.blueIce, rect: nubes ? { x0: G.x + (hielo.x0 - G.x) * k, x1: G.x + (hielo.x1 - G.x) * k, z0: G.z + (hielo.z0 - G.z) * k, z1: G.z + (hielo.z1 - G.z) * k } : around(G.x, G.z, gh.x * k, gh.z * k), deckY: 0, pad: pads.find((p) => p.island === "glaciar")!, arrival: "glaciar:helipuerto:centro", nav: "m:nav-glaciar" },
    biomeDef,
  ];

  const inhabited = [
    { id: "campus de la montaña", ...around(BIOME_ISLAND.centre.value.x + CORE_DEF.x, BIOME_ISLAND.centre.value.z + CORE_DEF.z, CORE_DEF.half) },
    nubes ? { id: "Control de energía (molino de los Campos)", ...around(sitioMolino("campos").x, sitioMolino("campos").z - 16 - (TREE.floorSize.value / 2) * k, (TREE.floorSize.value / 2) * k) } : { id: "Parque Energético (tronco)", ...around(E.x, E.z, (TREE.waterHalf.value + TREE.wall.value) * k) },
    { id: "muelle aéreo", ...shR("muelle", around(Dk.x, Dk.z, (dz.x / 2) * k, (dz.z / 2) * k)) },
    { id: "campamento del glaciar", ...around(G.x + (-1440) * k, G.z + -80 * k, 15 * k, 15 * k) },
    { id: "estación del bioma", ...around(biome.pad.at.x - 47, biome.pad.at.z, 10 * k) },
  ];
  void FALCON9_CREW;
  return {
    k,
    world: { floors: b.floors, waters: b.waters, solids: b.solids, grounds: [biome.ground] },
    islands,
    areas: b.areas,
    machines: b.machines,
    lifts: b.lifts,
    graph: { points: b.points, links: b.links },
    props: b.props,
    blocks: b.blocks,
    crown: { y: crownY, why: need.why, ...sh("lanzadera", L) },
    start: "entrenamiento:helipuerto:centro",
    inhabited,
    installedTables,
    fixtures: b.fixtures,
    walkChecks: b.walkChecks,
    hollow,
    ...(nubes ? { nubes: { estructuras, sinLosa: estructuras.flatMap((e) => e.decks) } } : {}),
    ...(lanzacohetes ? { lanzacohetes } : {}),
    ...(recepcion ? { recepcion } : {}),
    ...(columnas ? { columnas } : {}),
  };
}

export function islandOf(layout: S3Layout, area: string): IslandId | undefined {
  const head = area.split(":")[0];
  if (layout.islands.some((i) => i.id === head)) return head as IslandId;
  const a = layout.areas.find((q) => q.id === area);
  if (a) return a.island;
  for (const l of layout.lifts) if (area.startsWith(`${l.id}:`)) return l.island;
  return undefined;
}
