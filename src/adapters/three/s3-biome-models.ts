import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { AnimalSpec, BiomeDef } from "@modules/aerial-sanctuary/data/bioma";
import { BIOME_ISLAND, HUT_Y, MOUNTAIN, hutPoint } from "@modules/aerial-sanctuary/data/bioma-island";
import { FUERA_S3 } from "@modules/aerial-sanctuary/data/bioma-real";
import { CONOS_TOBA, zonaGalapagos, type ZonaGalapagos } from "@modules/aerial-sanctuary/data/isla-galapagos";
import { TURISMO, ocupado } from "@modules/transporte/data/santuarios";
import { altitudeOf, fbm, gorgeAt, heightAt, keptClear, slopeAt } from "@modules/aerial-sanctuary/domain/mountain";
import { hash01 } from "@modules/fauna/domain/roam";
import type { Pose } from "@modules/aerial-sanctuary/application/biome-life";
import type { BiomeState } from "@modules/aerial-sanctuary/domain/bioma";
import { AnimalHerd, type HerdModel } from "./animal-bodies";
import { gestoDeConducta } from "@modules/fauna/domain/gesto-conducta";
import { BiomeCrowd, NEAR_CAP, poseCrowd } from "./s3-biome-crowd";
import { morfologia } from "@modules/fauna/data/morfologia";
import { PoolMorfologico, RebanoMorfologico } from "./morfologia-instancias";

/**
 * The air island drawn (docs/design/bioma-s3.md §Escena): ONE GIANT MOUNTAIN, procedural, at its true size, with the
 * look of a Galápagos island (D75). The ground is a height field (domain/mountain.ts) in chunks, coloured by its
 * vegetation zone (data/isla-galapagos.ts), by its slope (bare basalt on the cliffs), the lava and the trails; boulders
 * stand out of the cliffs; the river runs down the gorge. The plants of Santa Cruz with their real shapes (T81): the
 * red mangrove at the shore, giant Opuntias and palo santo in the arid zone, the Scalesia forest, Miconia up in the
 * garúa, and near the camera the ferns and sedges of the pampa, the Tribulus of the arid zone and lava stones. The animals are jointed cube bodies (fauna's animal-body) and their crowds. Every kind is
 * one InstancedMesh (or one per chunk for the ground): few draw calls on a phone (PX-51 ≤ 600).
 */
const mat = (c: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });

/** The ground's grid step (m) and chunks per side. */
const GRID_M = 6;
const CHUNKS = 4;
/** Instances of each plant kind (the mobile budget: docs/design/bioma-s3.md §Presupuesto). */
export const PLANT_BUDGET = { scalesia: 700, "palo-santo": 600, opuntia: 500, manglar: 260, miconia: 420, roca: 900, pampa: 1400, helecho: 500, semillas: 400, piedras: 1800 } as const;
/** Near-camera plants (sedges, cushions, flowers) are scattered this far (m), and again when she moved this far. */
const NEAR_PLANTS_M = 70;
/** D87: the living flora outside, twice its size (as sanctuary 1's, T70); the stones and the rocks are not flora. */
const F = FUERA_S3.flora;
const NEAR_MOVE_M = 8;
/** The grid offsets within `r` cells, nearest first (cached by radius). */
const RINGS = new Map<number, readonly (readonly [number, number])[]>();
function ringOrder(r: number): readonly (readonly [number, number])[] {
  let o = RINGS.get(r);
  if (!o) {
    const a: [number, number][] = [];
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) a.push([i, j]);
    o = a.sort((p, q) => p[0] * p[0] + p[1] * p[1] - (q[0] * q[0] + q[1] * q[1]));
    RINGS.set(r, o);
  }
  return o;
}
/** The scree cone below the cliffs (local m): the pikas' pedrera (data/bioma-island.ts, zone «pedrera»). */
const SCREE = { x: 175, z: -75, r: 55 };
const inScree = (lx: number, lz: number): number => Math.max(0, 1 - Math.hypot(lx - SCREE.x, lz - SCREE.z) / SCREE.r);

/** Belt colours (ours, from photographs of the Hunza valley sides). */
/** D75 (T67): each Galápagos zone's colour (nuestro, from photographs of Santa Cruz: grey palo santo, green Scalesia, yellow-green pampa). */
const ZONA_COLOR: Readonly<Record<ZonaGalapagos["id"], number>> = { litoral: 0x6f6a5e, arida: 0x8f8778, transicion: 0x77804f, scalesia: 0x3f6a33, parda: 0x6f6845, miconia: 0x557a38, pampa: 0x93a656 };
/** Black basalt: young lava (pāhoehoe, ʻaʻā) and the steep rock. */
const LAVA = new THREE.Color(0x272524);
const BASALT = new THREE.Color(0x3a3634);
/** Ochre palagonite tuff of the cones. */
const TUFF = new THREE.Color(0xb3864e);
/** The bearings of the young flows from the summit, radians (nuestro). */
const LAVA_FLOWS = [-2.4, -0.9, 0.5, 2.0];
const TRAIL = new THREE.Color(0xb8a888);
const SAND = new THREE.Color(0xe8dfc8);
const GRAVEL = new THREE.Color(0x8d8a84);

interface Placed {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly s: number;
  readonly r: number;
}

export class BiomeScene {
  readonly root = new THREE.Group();
  private readonly herds = new Map<string, { adult: AnimalHerd; young: AnimalHerd; n: number }>();
  private readonly C: { x: number; z: number };
  private readonly M = MOUNTAIN.value;
  /** The crowds on the mountain (s3-biome-crowd.ts). */
  readonly crowd: BiomeCrowd;
  /** Jointed bodies of the crowd at the start of each herd (the chain's animals come after them). */
  private readonly crowdN = new Map<string, number>();
  private frameNo = 0;
  /** Plants by kind: their instances, where they are, and how they grow with their cover. */
  private readonly plants = new Map<string, { mesh: THREE.InstancedMesh; at: Placed[]; base: (p: Placed, f: number, m: THREE.Matrix4) => void; key?: number }>();
  /** Near-camera plants and where they were last scattered. */
  private readonly nearKinds: { id: string; mesh: THREE.InstancedMesh; cap: number; ok: (alt: number, slope: number, lx: number, lz: number) => boolean; spacing: number; size: number }[] = [];
  private nearAt = new THREE.Vector3(1e9, 0, 0);
  private readonly nearCache = new Map<string, Placed | null>();
  private cover: Readonly<Record<string, number>> = {};
  /** Gliders: their wings held still in the air (the Apollo butterfly sails between beats; birds of other biomes). */
  private readonly soarers = new Set(["mariposa", "buitre", "quebrantahuesos", "aguila", "fragata", "gavilan"]);
  /**
   * Near the camera every animal with its skeleton from the morphology library (T19b, docs/design/morfologia.md §Los
   * animales de fuera del santuario 3): its face, horns, feathers and toes, doing its gesture; far, its simple figure.
   * Two draw calls for all of them (morfologia-instancias.ts).
   */
  readonly pool = new PoolMorfologico("bioma");

  constructor(readonly k: number, def: BiomeDef) {
    this.C = BIOME_ISLAND.centre.value;
    this.root.name = "bioma";
    this.addGround();
    this.addRiver();
    this.addRocks();
    this.addTrees();
    this.addShrubs();
    this.addNearPlants();
    this.crowd = new BiomeCrowd();
    this.root.add(this.crowd.boxes);
    this.addAnimals(def);
    this.addHut(def);
  }

  private world(x: number, z: number) {
    return { x: this.C.x + x, z: this.C.z + z };
  }

  /** Nothing grows nor lies there: what the island keeps clear, and the terminal and its stops. */
  private despejado(x: number, z: number): boolean {
    const q = this.world(x, z);
    return keptClear(this.M, x, z) || ocupado(TURISMO.isla, q.x, q.z, 1);
  }

  /** The ground at local (x, z). */
  private h(x: number, z: number): number {
    return heightAt(this.M, x, z);
  }

  /**
   * The colour of the ground at local (x, z): D75 (T67), a Galápagos island (data/isla-galapagos.ts): its vegetation zone
   * by height (lower on the windward, south-east side), black basalt where it is steep, on the lava coast and on the
   * young flows down its flanks, white sand on a few beaches, ochre tuff on the cones, the trails and the river's gravel.
   */
  private groundColor(x: number, z: number, y: number, slope: number, c: THREE.Color): THREE.Color {
    const n = fbm(x, z, 25, 2, 3);
    const dx = x - this.M.peak.x;
    const dz = z - this.M.peak.z;
    const d = Math.hypot(dx, dz) || 1;
    const barlovento = 0.5 + 0.5 * ((dx * 0.707 - dz * 0.707) / d);
    const zona = zonaGalapagos(y + n * 12, barlovento);
    c.setHex(ZONA_COLOR[zona.id]);
    // The dry season's patchiness: lighter and darker patches of the same zone.
    c.offsetHSL(0, 0, n * 0.06);
    // Young lava flows: tongues of black from the upper slopes to the sea, along a few bearings (nuestro).
    const ang = Math.atan2(dz, dx);
    const wob = fbm(x, z, 60, 2, 2) * 2.2;
    let flow = -1;
    for (const f of LAVA_FLOWS) flow = Math.max(flow, Math.cos((ang - f) * 9 + wob));
    if (flow > 0.82 && y < 380 && y > 1.2) c.lerp(LAVA, Math.min(1, (flow - 0.82) * 9));
    const rock = Math.min(1, Math.max(0, (slope - 0.75) / 0.6));
    if (rock > 0) c.lerp(BASALT, rock);
    // The tuff cones: ochre palagonite.
    for (const k of CONOS_TOBA) {
      const u = Math.hypot(x - k.x, z - k.z) / k.r;
      if (u < 1) c.lerp(TUFF, Math.min(1, (1 - u) * 2.2));
    }
    // The coast: black lava, but white sand in a few coves.
    if (y < 6) {
      const beach = fbm(x, z, 140, 2, 7) > 0.18;
      c.lerp(beach ? SAND : LAVA, Math.min(1, (6 - y) / 4));
    }
    const g = gorgeAt(this.M, x, z);
    if (g.q < this.M.gorgeFloorHalf + 1 && y < g.floor + 1.5) c.copy(GRAVEL);
    if (this.trailDist(x, z) < 2.2) c.lerp(TRAIL, 0.75);
    return c;
  }

  /** Distance to the nearest trail (local m). */
  private trailDist(x: number, z: number): number {
    let best = Infinity;
    for (const t of this.M.trails ?? [])
      for (let i = 1; i < t.length; i++) {
        const a = t[i - 1]!;
        const b = t[i]!;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
        best = Math.min(best, Math.hypot(x - (a.x + dx * u), z - (a.z + dz * u)));
      }
    return best;
  }

  /** The ground: the height field in chunks (each culled on its own), coloured per vertex. */
  private addGround(): void {
    const X = this.M.half.x * 1.15;
    const Z = this.M.half.z * 1.15;
    const nx = Math.ceil((2 * X) / GRID_M);
    const nz = Math.ceil((2 * Z) / GRID_M);
    const cx = Math.ceil(nx / CHUNKS);
    const cz = Math.ceil(nz / CHUNKS);
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: false });
    const c = new THREE.Color();
    for (let a = 0; a < CHUNKS; a++)
      for (let b = 0; b < CHUNKS; b++) {
        const i0 = a * cx;
        const j0 = b * cz;
        const i1 = Math.min(nx, i0 + cx);
        const j1 = Math.min(nz, j0 + cz);
        const w = i1 - i0 + 1;
        const pos: number[] = [];
        const col: number[] = [];
        const idx: number[] = [];
        let land = false;
        for (let j = j0; j <= j1; j++)
          for (let i = i0; i <= i1; i++) {
            const x = -X + i * GRID_M;
            const z = -Z + j * GRID_M;
            const y = this.h(x, z);
            if (y > -0.5) land = true;
            const p = this.world(x, z);
            pos.push(p.x, Math.max(-12, y), p.z);
            this.groundColor(x, z, y, slopeAt(this.M, x, z, GRID_M / 2), c);
            col.push(c.r, c.g, c.b);
          }
        if (!land) continue;
        for (let j = 0; j < j1 - j0; j++)
          for (let i = 0; i < i1 - i0; i++) {
            const q = j * w + i;
            idx.push(q, q + w, q + 1, q + 1, q + w, q + w + 1);
          }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        g.computeBoundingSphere();
        const m = new THREE.Mesh(g, material);
        m.name = `bioma-suelo-${a}-${b}`;
        this.root.add(m);
      }
  }

  /** The river down the gorge's floor to the sea: a ribbon a little above the gravel. */
  private addRiver(): void {
    const G = this.M.gorge;
    const pos: number[] = [];
    const idx: number[] = [];
    const half = this.M.gorgeFloorHalf * 0.7;
    let n = 0;
    for (let i = 1; i < G.length; i++) {
      const a = G[i - 1]!;
      const b = G[i]!;
      const L = Math.hypot(b.x - a.x, b.z - a.z);
      const nx = -(b.z - a.z) / L;
      const nz = (b.x - a.x) / L;
      const steps = Math.ceil(L / 8);
      for (let s = i === 1 ? 0 : 1; s <= steps; s++) {
        const u = s / steps;
        const x = a.x + (b.x - a.x) * u;
        const z = a.z + (b.z - a.z) * u;
        const y = Math.max(-0.5, a.floor + (b.floor - a.floor) * u) + 0.25;
        for (const side of [-1, 1]) {
          const p = this.world(x + nx * half * side, z + nz * half * side);
          pos.push(p.x, y, p.z);
        }
        if (n > 0) idx.push((n - 1) * 2, n * 2, (n - 1) * 2 + 1, (n - 1) * 2 + 1, n * 2, n * 2 + 1);
        n++;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x6f9aa4, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    m.name = "bioma-rio";
    this.root.add(m);
  }

  /** Points over the island accepted by `ok`, on a jittered grid of `spacing` m (seeded), at most `cap`. */
  private sample(spacing: number, seed: number, cap: number, ok: (alt: number, slope: number, lx: number, lz: number, y: number) => boolean): Placed[] {
    const X = this.M.half.x * 1.1;
    const Z = this.M.half.z * 1.1;
    const out: Placed[] = [];
    for (let j = 0, z = -Z; z <= Z; z += spacing, j++)
      for (let i = 0, x = -X; x <= X; x += spacing, i++) {
        const s2 = seed * 7 + j * 1009 + i;
        const lx = x + (hash01(s2, 1) - 0.5) * spacing;
        const lz = z + (hash01(s2, 2) - 0.5) * spacing;
        const y = this.h(lx, lz);
        // Nothing on the ground kept clear: the apron where she starts, the gates' sills and the ways to them.
        if (y < 1 || this.despejado(lx, lz)) continue;
        if (!ok(altitudeOf(this.M, y), slopeAt(this.M, lx, lz), lx, lz, y)) continue;
        out.push({ ...this.world(lx, lz), y, s: 0.7 + 0.6 * hash01(s2, 3), r: hash01(s2, 4) * Math.PI * 2 });
      }
    // Spread over the whole island when there are more than the budget (every n-th, not the first rows).
    if (out.length <= cap) return out;
    const step = out.length / cap;
    return Array.from({ length: cap }, (_, i) => out[Math.floor(i * step)]!);
  }

  /** One instanced kind; `base` places each with its growth `f` (its cover, 0–1,2). */
  private addKind(id: string, at: Placed[], geo: THREE.BufferGeometry, material: THREE.Material, base: (p: Placed, f: number, m: THREE.Matrix4) => void): void {
    const mesh = new THREE.InstancedMesh(geo, material, Math.max(1, at.length));
    mesh.name = `planta-${id}`;
    mesh.count = at.length;
    this.root.add(mesh);
    this.plants.set(id, { mesh, at, base });
    this.paint(id, 1);
  }

  private paint(id: string, f: number): void {
    const p = this.plants.get(id);
    if (!p) return;
    const M = new THREE.Matrix4();
    p.at.forEach((a, i) => {
      p.base(a, f, M);
      p.mesh.setMatrixAt(i, M);
    });
    p.mesh.instanceMatrix.needsUpdate = true;
    p.mesh.computeBoundingSphere();
  }

  /** Geometry painted one colour per vertex (so a merged plant keeps its parts' colours in one draw call). */
  private static paintGeo(g: THREE.BufferGeometry, c: number): THREE.BufferGeometry {
    const geo = g.index ? g.toNonIndexed() : g;
    const col = new THREE.Color(c);
    geo.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: geo.attributes.position!.count }, () => [col.r, col.g, col.b]).flat(), 3));
    return geo;
  }

  /** Boulders and slabs out of the cliffs and the scree, some with orange and pale lichen. */
  private addRocks(): void {
    const at = this.sample(9, 5, PLANT_BUDGET.roca, (alt, slope, lx, lz) => slope > 1.1 || (alt > 4300 && slope > 0.5 && hash01(Math.round(lx), Math.round(lz)) < 0.35));
    const g = new THREE.DodecahedronGeometry(1, 0);
    const mesh = new THREE.InstancedMesh(g, mat(0xffffff, { flatShading: true, roughness: 0.95 }), Math.max(1, at.length));
    mesh.name = "bioma-rocas";
    const M = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    const c = new THREE.Color();
    at.forEach((p, i) => {
      e.set(hash01(i, 1) * 0.6, p.r, hash01(i, 2) * 0.6);
      q.setFromEuler(e);
      const s = 0.7 + 2 * hash01(i, 3) ** 2;
      M.compose(v.set(p.x, p.y - s * 0.25, p.z), q, sc.set(s * 1.3, s * 0.7, s));
      mesh.setMatrixAt(i, M);
      const lichen = hash01(i, 4);
      mesh.setColorAt(i, c.setHex(lichen < 0.12 ? 0xc87a32 : lichen < 0.22 ? 0xb4b89a : 0x9a9289).offsetHSL(0, 0, (hash01(i, 5) - 0.5) * 0.1));
    });
    mesh.count = at.length;
    this.root.add(mesh);
  }

  /** The Galápagos vegetation zone at local (x, z), height `y` (as the ground's colour, without its noise). */
  private zona(x: number, z: number, y: number): ZonaGalapagos["id"] {
    const dx = x - this.M.peak.x;
    const dz = z - this.M.peak.z;
    const d = Math.hypot(dx, dz) || 1;
    return zonaGalapagos(y, 0.5 + 0.5 * ((dx * 0.707 - dz * 0.707) / d)).id;
  }

  /**
   * T81: the trees of Santa Cruz by vegetation zone (data/bioma-real.ts): the giant Opuntia and the palo santo in the
   * arid zone, the Scalesia forest in the humid zone (each one merged mesh). Sizes real, drawn ×2 (D87).
   */
  private addTrees(): void {
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    // Not on the trails nor the hut's flat (×2 since D87: they keep twice as far from the trails).
    const clear = (lx: number, lz: number) => this.trailDist(lx, lz) > 5 * F && Math.hypot(lx + 150, lz + 470) > 60;
    // Scalesia pedunculata: a straight trunk and a flat, umbrella crown up in the garúa, 10–15 m (drawn ~7 m, ×2).
    const scalesia = mergeGeometries([
      BiomeScene.paintGeo(new THREE.CylinderGeometry(0.15, 0.25, 5.5, 5).translate(0, 2.75, 0), 0x5a5040),
      BiomeScene.paintGeo(new THREE.IcosahedronGeometry(2.4, 1).scale(1, 0.42, 1).translate(0, 5.8, 0), 0x3f6a30),
      BiomeScene.paintGeo(new THREE.IcosahedronGeometry(1.5, 0).scale(1, 0.4, 1).translate(1.2, 5.2, 0.6), 0x4a7a38),
    ]);
    const scal = this.sample(10, 11, PLANT_BUDGET.scalesia, (_a, slope, lx, lz, y) => this.zona(lx, lz, y) === "scalesia" && slope < 0.95 && clear(lx, lz));
    this.addKind("scalesia", scal, scalesia, mat(0xffffff, { vertexColors: true, flatShading: true }), (p, f, m) => {
      q.setFromAxisAngle(up, p.r);
      const s = F * p.s * (0.85 + 0.15 * Math.min(1, f));
      m.compose(v.set(p.x, p.y - 0.3, p.z), q, sc.set(s, s * (1 + 0.25 * hash01(Math.round(p.x), 7)), s));
    });
    // Palo santo (Bursera graveolens): a pale grey trunk forking into bare branches; few small leaves (drawn sparse).
    const branch = (ang: number, tilt: number) => new THREE.CylinderGeometry(0.06, 0.1, 2.2, 4).translate(0, 1.1, 0).rotateZ(tilt).rotateY(ang).translate(0, 2, 0);
    const paloSanto = mergeGeometries([
      BiomeScene.paintGeo(new THREE.CylinderGeometry(0.14, 0.2, 2.2, 5).translate(0, 1.1, 0), 0xc8c4bc),
      ...[0, 2.1, 4.2].map((a) => BiomeScene.paintGeo(branch(a, 0.55), 0xbab6ae)),
      BiomeScene.paintGeo(new THREE.IcosahedronGeometry(1.4, 0).scale(1.2, 0.5, 1.2).translate(0, 3.6, 0), 0x8a9a6a),
    ]);
    const palo = this.sample(9, 12, PLANT_BUDGET["palo-santo"], (_a, slope, lx, lz, y) => this.zona(lx, lz, y) === "arida" && y > 4 && slope < 0.9 && clear(lx, lz) && hash01(Math.round(lx), Math.round(lz)) < 0.6);
    this.addKind("palo-santo", palo, paloSanto, mat(0xffffff, { vertexColors: true, flatShading: true }), (p, f, m) => {
      q.setFromAxisAngle(up, p.r);
      m.compose(v.set(p.x, p.y - 0.1, p.z), q, sc.setScalar(F * p.s * (0.8 + 0.2 * Math.min(1, f))));
    });
    // The giant Opuntia of Santa Cruz (var. gigantea): a red-barked trunk and a crown of flat oval pads, up to 12 m
    // (drawn ~5 m, ×2); a few yellow flowers.
    const pad = (x: number, y: number, z: number, rz: number, ry: number, k = 1) => BiomeScene.paintGeo(new THREE.CylinderGeometry(0.55 * k, 0.55 * k, 0.12, 8).scale(1, 1, 1.4).rotateX(Math.PI / 2).rotateZ(rz).rotateY(ry).translate(x, y, z), 0x5a8a3a);
    const opuntia = mergeGeometries([
      BiomeScene.paintGeo(new THREE.CylinderGeometry(0.22, 0.3, 3, 6).translate(0, 1.5, 0), 0x8a4a32),
      pad(0, 3.6, 0, 0, 0, 1.1), pad(0.7, 3.4, 0.2, -0.7, 0.4), pad(-0.7, 3.5, -0.1, 0.7, -0.3), pad(0.2, 4.4, 0.5, 0.3, 1.6, 0.9), pad(-0.3, 4.3, -0.5, -0.3, 1.2, 0.9), pad(0.9, 4.2, -0.4, -0.9, 0.8, 0.8),
      BiomeScene.paintGeo(new THREE.IcosahedronGeometry(0.16, 0).translate(0.1, 5.05, 0.5), 0xf0d030),
      BiomeScene.paintGeo(new THREE.IcosahedronGeometry(0.15, 0).translate(-0.4, 4.9, -0.6), 0xf0d030),
    ]);
    const opu = this.sample(8, 13, PLANT_BUDGET.opuntia, (_a, slope, lx, lz, y) => (this.zona(lx, lz, y) === "arida" || (this.zona(lx, lz, y) === "litoral" && y > 3)) && slope < 0.9 && clear(lx, lz) && hash01(Math.round(lx * 3), Math.round(lz * 3)) < 0.55);
    this.addKind("opuntia", opu, opuntia, mat(0xffffff, { vertexColors: true, flatShading: true }), (p, f, m) => {
      q.setFromAxisAngle(up, p.r);
      m.compose(v.set(p.x, p.y - 0.1, p.z), q, sc.setScalar(F * p.s * (0.8 + 0.2 * Math.min(1, f))));
    });
  }

  /** Shrubs: the red mangrove at the shore, Miconia high up, and the transition's scrub. */
  private addShrubs(): void {
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const clear = (lx: number, lz: number) => this.trailDist(lx, lz) > 3 * F && Math.hypot(lx + 150, lz + 470) > 50;
    // Red mangrove (Rhizophora mangle): a dense dark-green crown on arching stilt roots, by the water.
    const root = (a: number) => BiomeScene.paintGeo(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 4).translate(0, 0.8, 0).rotateZ(0.45).rotateY(a), 0x5a4030);
    const mangle = mergeGeometries([...[0, 1.3, 2.6, 3.9, 5.2].map(root), BiomeScene.paintGeo(new THREE.DodecahedronGeometry(1.4, 0).scale(1.3, 0.75, 1.2).translate(0, 2, 0), 0x2f5a2a)]);
    const mang = this.sample(6, 21, PLANT_BUDGET.manglar, (_a, slope, lx, lz, y) => y > 0.6 && y < 4 && slope < 0.6 && clear(lx, lz) && hash01(Math.round(lx), Math.round(lz * 2)) < 0.7);
    this.addKind("manglar", mang, mangle, mat(0xffffff, { vertexColors: true, flatShading: true }), (p, f, m) => {
      q.setFromAxisAngle(up, p.r);
      m.compose(v.set(p.x, p.y - 0.3, p.z), q, sc.setScalar(F * p.s * (0.7 + 0.3 * Math.min(1, f))));
    });
    // Miconia robinsoniana: a shrub of 2–5 m with reddish leaves, in its belt up in the garúa.
    const miconia = mergeGeometries([BiomeScene.paintGeo(new THREE.DodecahedronGeometry(1, 0).scale(1, 1.3, 1).translate(0, 1.2, 0), 0x6a7a34), BiomeScene.paintGeo(new THREE.DodecahedronGeometry(0.6, 0).translate(0.5, 1.9, 0.3), 0x8a4a30)]);
    const mic = this.sample(6, 22, PLANT_BUDGET.miconia, (_a, slope, lx, lz, y) => { const z = this.zona(lx, lz, y); return (z === "miconia" || z === "parda") && slope < 1 && clear(lx, lz); });
    this.addKind("miconia", mic, miconia, mat(0xffffff, { vertexColors: true, flatShading: true }), (p, f, m) => {
      q.setFromAxisAngle(up, p.r);
      m.compose(v.set(p.x, p.y - 0.1, p.z), q, sc.setScalar(F * p.s * (0.6 + 0.4 * Math.min(1.2, f))));
    });
  }

  /** Near-camera plants: ferns and sedges of the pampa, the yellow-flowered Tribulus of the arid zone, lava stones. */
  private addNearPlants(): void {
    const tuft = mergeGeometries(Array.from({ length: 6 }, (_, b) => new THREE.PlaneGeometry(0.05, 0.3).translate(0, 0.15, 0).rotateZ(0.3).rotateY((b / 6) * Math.PI * 2)));
    // A fern: fronds arching out from the middle.
    const fern = mergeGeometries(Array.from({ length: 7 }, (_, b) => new THREE.PlaneGeometry(0.16, 0.7).translate(0, 0.35, 0).rotateX(-0.7).rotateY((b / 7) * Math.PI * 2)));
    // Tribulus cistoides: a low mat with small yellow flowers.
    const tribulus = mergeGeometries([BiomeScene.paintGeo(new THREE.CylinderGeometry(0.35, 0.4, 0.06, 7).translate(0, 0.03, 0), 0x6a8a3a), ...[0, 2, 4].map((a) => BiomeScene.paintGeo(new THREE.IcosahedronGeometry(0.05, 0).translate(Math.cos(a) * 0.22, 0.08, Math.sin(a) * 0.22), 0xf0d020))]);
    const stone = new THREE.DodecahedronGeometry(0.22, 0).scale(1.3, 0.6, 1);
    const kinds: [string, THREE.BufferGeometry, THREE.Material, number, (alt: number, slope: number, lx: number, lz: number) => boolean, number, number][] = [
      // Loose lava stones: the scree below the cliffs and the lava coast.
      ["piedras", stone, mat(0x3a3634, { flatShading: true }), PLANT_BUDGET.piedras, (_alt, slope, lx, lz) => slope > 0.5 || inScree(lx, lz) > 0 || this.h(lx, lz) < 3, 1.1, 1],
      ["pampa", tuft, mat(0x8aa64e, { side: THREE.DoubleSide }), PLANT_BUDGET.pampa, (_alt, slope, lx, lz) => { const z = this.zona(lx, lz, this.h(lx, lz)); return (z === "pampa" || z === "miconia" || z === "scalesia" || z === "transicion") && slope < 0.75; }, 1.6, F],
      ["helecho", fern, mat(0x5a8a3a, { side: THREE.DoubleSide }), PLANT_BUDGET.helecho, (_alt, slope, lx, lz) => { const z = this.zona(lx, lz, this.h(lx, lz)); return (z === "pampa" || z === "miconia" || z === "parda") && slope < 0.9; }, 2.4, F],
      ["semillas", tribulus, mat(0xffffff, { vertexColors: true, flatShading: true }), PLANT_BUDGET.semillas, (_alt, slope, lx, lz) => { const y = this.h(lx, lz); return y > 3 && this.zona(lx, lz, y) === "arida" && slope < 0.7; }, 2.2, F],
    ];
    for (const [id, geo, m, cap, ok, spacing, size] of kinds) {
      const mesh = new THREE.InstancedMesh(geo, m, cap);
      mesh.name = `planta-${id}`;
      mesh.count = 0;
      mesh.frustumCulled = false;
      this.root.add(mesh);
      this.nearKinds.push({ id, mesh, cap, ok, spacing, size });
    }
  }

  /** The near plants scattered again round the camera (each cell's plant remembered: the same plant every time). */
  private nearLod(cam: THREE.Vector3, force = false): void {
    if (!force && Math.hypot(cam.x - this.nearAt.x, cam.z - this.nearAt.z) < NEAR_MOVE_M) return;
    this.nearAt.copy(cam);
    const M4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const lc = { x: cam.x - this.C.x, z: cam.z - this.C.z };
    for (const k of this.nearKinds) {
      const f = Math.max(0.15, Math.min(1.2, this.cover[k.id] ?? 1));
      let n = 0;
      const R = NEAR_PLANTS_M;
      const ci = Math.floor(lc.x / k.spacing);
      const cj = Math.floor(lc.z / k.spacing);
      // Nearest cells first: the budget goes to what she sees close, never to one far side of the disc.
      for (const [di, dj] of ringOrder(Math.ceil(R / k.spacing) + 1)) {
        if (n >= k.cap) break;
        const i = ci + di;
        const j = cj + dj;
        const key = `${k.id}:${i}:${j}`;
        let p = this.nearCache.get(key);
        if (p === undefined) {
          const lx = (i + hash01(i * 31 + j, 41)) * k.spacing;
          const lz = (j + hash01(i * 37 + j, 42)) * k.spacing;
          const y = this.h(lx, lz);
          p = y > 1 && k.ok(altitudeOf(this.M, y), slopeAt(this.M, lx, lz), lx, lz) && this.trailDist(lx, lz) > 1.8 && !this.despejado(lx, lz) ? { ...this.world(lx, lz), y, s: 0.6 + 0.8 * hash01(i, j), r: hash01(j, i) * 6.28 } : null;
          this.nearCache.set(key, p);
        }
        if (!p || Math.hypot(p.x - cam.x, p.z - cam.z) > R) continue;
        q.setFromAxisAngle(up, p.r);
        const sz = p.s * k.size * f;
        M4.compose(v.set(p.x, p.y - 0.02, p.z), q, sc.set(sz, sz, sz));
        k.mesh.setMatrixAt(n++, M4);
      }
      k.mesh.count = n;
      k.mesh.instanceMatrix.needsUpdate = true;
    }
    if (this.nearCache.size > 60000) this.nearCache.clear();
  }

  private addAnimals(def: BiomeDef): void {
    const k = def.drawScale ?? 1;
    const big = (z: { x: number; y: number; z: number }, f = 1) => ({ x: z.x * k * f, y: z.y * k * f, z: z.z * k * f });
    for (const s of def.species.filter((x): x is AnimalSpec => x.kind === "animal")) {
      const shape = s.shape === "pajaro" ? "ave" : s.shape;
      const adult: HerdModel = { id: s.id, shape, size: big(s.size), color: s.color, category: "animal", group: "bioma" };
      // The young: an insect's larva (a grub, a caterpillar) or its nymph (wing buds), at the adult's size (the pose
      // scales it); a mammal's young as its parents, small; chicks of every bird as downy upright chicks.
      const young: HerdModel =
        shape === "insecto"
          ? { id: s.nymph ? `${s.id}-ninfa` : `larva-${s.id}`, shape, size: big(s.size), color: s.color, category: "animal", group: "bioma" }
          : shape === "cuadrupedo"
            ? { id: s.id, shape, size: big(s.size), color: s.color, category: "animal", group: "bioma" }
            : { id: "polluelo-pinguino", shape: "pinguino", size: big({ x: s.size.z * 0.6, y: s.size.z * 0.9, z: s.size.z * 0.6 }), color: 0x8a8070, category: "animal", group: "bioma" };
      const extra = NEAR_CAP[s.id] ?? { adult: 0, young: 0 };
      const n = Math.ceil(s.cap * 1.6) + s.young * 3 + extra.adult;
      // The wild goats' males (bigger by their `male`) carry the big horns; the females and the kids, the short ones.
      const m = morfologia(s.id);
      const hembra = morfologia(`${s.id}-hembra`);
      const variante = hembra && m ? (scale: number) => (scale > 1 + (s.male - 1) / 2 ? m : hembra) : undefined;
      const a = m ? new RebanoMorfologico(adult, n, m, this.pool, 1, undefined, { merged: true, ...(variante ? { variante } : {}) }) : new AnimalHerd(adult, n, undefined, { merged: true });
      const cap = Math.ceil(s.cap * 1.2) + s.young * 3 + 2 + extra.young;
      // A mammal's young: its parents' skeleton, small (the kids with short horns); a bird's chick stays a downy chick.
      const y = m && shape === "cuadrupedo" ? new RebanoMorfologico(young, cap, hembra ?? m, this.pool, 1, undefined, { merged: true }) : new AnimalHerd(young, cap, undefined, { merged: true });
      for (const m of [...a.meshes, ...y.meshes]) this.root.add(m);
      this.herds.set(s.id, { adult: a, young: y, n });
    }
    this.root.add(this.pool.opacos, this.pool.alas);
  }

  private addHut(def: BiomeDef): void {
    const Y = HUT_Y();
    const st = BIOME_ISLAND.station.value;
    const board = hutPoint(this.k, 0, st.z / 2 - 0.4);
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#c8a46e";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#1b1b1b";
    g.font = "bold 30px system-ui, sans-serif";
    g.fillText("CENSO DE LA ISLA", 20, 42);
    g.font = "16px system-ui, sans-serif";
    def.species.filter((s) => s.kind === "animal").forEach((s, i) => g.fillText(`· ${s.name}`, 20 + (i % 3) * 165, 78 + Math.floor(i / 3) * 26));
    const tex = new THREE.CanvasTexture(c);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.2), new THREE.MeshBasicMaterial({ map: tex }));
    face.position.set(board.x, Y + 1.55, board.z - 0.1);
    face.rotation.y = Math.PI;
    face.name = "tablon-censo";
    this.root.add(face);
    // A desk, a bunk and a stove: the furniture of a field hut (ours).
    const furn = (x: number, z: number, sx: number, sy: number, sz: number, col: number) => {
      const p = hutPoint(this.k, x, z);
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat(col));
      m.position.set(p.x, Y + sy / 2, p.z);
      this.root.add(m);
    };
    furn(-4.5, 1.5, 1.6, 0.75, 0.8, 0x8a6a48);
    furn(-4.6, -1.8, 0.9, 0.9, 2, 0x5a4a3a);
    furn(4.6, 1.8, 0.7, 1, 0.7, 0x2b2b2b);
    // On the field table, the tools of the field jobs (s3-biome.ts): the notebook, a camera trap, the binoculars and
    // the spotting scope; one mesh (its colours per vertex).
    const d = this.deskAt;
    const tool = (x: number, z: number, sx: number, sy: number, sz: number, col: number) => BiomeScene.paintGeo(new THREE.BoxGeometry(sx, sy, sz).translate(d.x + x, Y + 0.75 + sy / 2, d.z + z), col);
    const tools = new THREE.Mesh(
      mergeGeometries([tool(-0.35, -0.05, 0.3, 0.03, 0.22, 0xe8e2c8), tool(-0.02, -0.08, 0.12, 0.16, 0.1, 0x4a5a3a), tool(0.25, -0.05, 0.16, 0.06, 0.1, 0x2a2a2a), tool(0.5, 0.05, 0.08, 0.08, 0.32, 0x5a5f66)]),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }),
    );
    tools.name = "mesa-campo";
    this.root.add(tools);
  }

  /** The field table's middle (world m): the field jobs are done there (s3-biome.ts). */
  get deskAt(): { x: number; y: number; z: number } {
    return { ...hutPoint(this.k, -4.5, 1.5), y: HUT_Y() };
  }

  /** Instances of a plant kind drawn now (PX-51). */
  plantCount(id: string): number {
    return this.plants.get(id)?.mesh.count ?? this.nearKinds.find((k) => k.id === id)?.mesh.count ?? 0;
  }

  /** Each frame: animals posed, plants grown or withered with their cover (`t` real s). */
  update(t: number, poses: readonly Pose[], cover: Readonly<Record<string, number>>, st?: BiomeState, cam?: THREE.Vector3): void {
    this.cover = cover;
    // Plants: repainted when their cover moved 3 % (not every frame).
    let nearChanged = false;
    for (const [id, f] of Object.entries(cover)) {
      const key = Math.round(Math.min(1.2, f) * 33);
      const p = this.plants.get(id);
      if (p) {
        if (p.key === key) continue;
        p.key = key;
        this.paint(id, Math.min(1.2, f));
      } else if (this.nearKinds.some((k) => k.id === id)) {
        const k = this.nearKinds.find((q) => q.id === id) as { key?: number };
        if (k.key !== key) {
          k.key = key;
          nearChanged = true;
        }
      }
    }
    if (cam) this.nearLod(cam, nearChanged);
    // The crowds: placed again when the chain's numbers change or the camera has moved; their jointed bodies first in
    // each herd, a third of them posed each frame (a breath, a head turning), the chain's animals after them.
    const resorted = !!st && !!cam && this.crowd.update(st, cam);
    this.frameNo++;
    this.pool.empezar(cam, t);
    for (const [sp, h] of this.herds) {
      for (const [herd, key] of [[h.adult, sp], [h.young, `${sp}:cria`]] as const) {
        this.crowdN.set(key, poseCrowd(herd, this.crowd.near.get(key) ?? [], t, resorted, this.frameNo, key.endsWith(":cria")));
      }
    }
    // The chain's animals (not the ones asleep out of sight); the soaring birds glide with their wings still.
    const used = new Map<string, [number, number]>();
    for (const p of poses) {
      if (p.hidden) continue;
      const h = this.herds.get(p.species);
      if (!h) continue;
      const u = used.get(p.species) ?? [this.crowdN.get(p.species) ?? 0, this.crowdN.get(`${p.species}:cria`) ?? 0];
      const young = p.stage === "cria";
      const herd = young ? h.young : h.adult;
      const k = young ? u[1] : u[0];
      if (k >= herd.capacity) continue;
      // In the air the wings beat (the soarers glide with them still); a walker's legs step as it moves. Its gesture
      // from what it does (fauna/domain/gesto-conducta.ts): a bird not flying has its wings folded (animal-bodies.ts;
      // Berón 2026-12-07: «a las aves las veo en el suelo aleteando»).
      const flaps = p.moving && !(p.flying && this.soarers.has(p.species));
      const g = gestoDeConducta({ vuela: p.flying, nada: p.swimming, mueve: p.moving, haciendo: p.doing, planea: this.soarers.has(p.species) });
      herd.pose(k, p.x, p.y, p.z, p.yaw, t + p.id, flaps, Math.max(0.05, young && h.young.d.shape !== "cuadrupedo" && h.young.d.shape !== "insecto" ? p.scale * 1.4 : p.scale), young ? undefined : g);
      if (young) u[1]++;
      else u[0]++;
      used.set(p.species, u);
    }
    for (const [sp, h] of this.herds) {
      const u = used.get(sp) ?? [this.crowdN.get(sp) ?? 0, this.crowdN.get(`${sp}:cria`) ?? 0];
      h.adult.show(u[0]);
      h.young.show(u[1]);
      h.adult.commit();
      h.young.commit();
    }
    this.pool.terminar();
  }
}
