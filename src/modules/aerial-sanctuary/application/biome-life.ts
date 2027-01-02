import { Ecosystem, type Agent, type Intent } from "@modules/fauna/application/ecosystem";
import { MODE_SPEED, actAt, type EthoAct } from "@modules/fauna/domain/ethogram";
import { inEstrus } from "@modules/fauna/domain/mating";
import { STAGE_LABEL, type Stage } from "@modules/fauna/domain/life-cycle";
import { hash01, wanderAt } from "@modules/fauna/domain/roam";
import { AIR_BIOME, type AnimalSpec, type BiomeDef, type Habitat } from "../data/bioma";
import { BIOME_ISLAND, BIOME_ZONES, MOUNTAIN, type BiomeZone } from "../data/bioma-island";
import { CARBON_ZONE } from "../data/carbonifero";
import { AGENT_NAMES, BIOME_ETHOGRAMS, BIOME_TRAITS, COURTSHIPS, RIVALRIES, agentKey, agentTraits } from "../data/bioma-conducta";
import { advance, createBiome, dormantIn, hungerOf, huntKill, lifeStageOf, mate, monthOfDay, quietNow, scaleOf, stageOfIndividual, BIO_DAYS_PER_GAME_DAY, STEP_GAME_DAYS, type BiomeState, type Individual, type LifeStage } from "../domain/bioma";
import { heightAt, slopeAt } from "../domain/mountain";
import { ROUTINES, type Routine } from "../data/bioma-rutinas";
import { stepRoutine, type RoutineCtx, type RoutineState } from "./biome-routine";
import { HOLLOW } from "../data/montana";

/**
 * THE BIOME LIVING ON SCREEN (docs/design/bioma-s3.md): the food chain of domain/bioma.ts (births, growth, hunger,
 * sleep, old age, what is eaten, by the game clock) and, on top, each giant insect acting its life with fauna's
 * Ecosystem (Cold Sanctuary's desires and predation: hunts, flights from danger, courtships), and between them each
 * animal living its own day bout after bout (data/bioma-rutinas.ts, application/biome-routine.ts; Berón 2026-12-07
 * «que caminen y paseen de verdad… que las aves vuelen, planeen y se posen»): the bees from flower to flower and back to
 * the hive, the hoverfly hanging still, the dragonfly on its beat, the robber fly on its perch; the goats grazing in
 * herds and resting on the ledges; the vultures circling up the thermals and perching at the colony. Eggs and pupae are
 * out of sight, and so are the larvae in the soil, the dung, a carcass's crypt or the river. No engine: the scene draws
 * the poses this gives.
 */
export interface Pose {
  readonly id: number;
  readonly species: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  moving: boolean;
  /** Size over the adult female's. */
  scale: number;
  stage: Stage;
  /** Its stage of life (an insect's egg, larva, nymph, pupa or adult). */
  life: LifeStage;
  flying: boolean;
  /** At rest on a plant, a ledge, a flower or its nest (a bird's wings folded, an insect's still). */
  perched: boolean;
  swimming: boolean;
  /** Out of sight (an egg, a pupa, a larva underground, a colony overwintering). */
  hidden: boolean;
  /** «Abeja melífera asiática, adulto: liba néctar…». */
  label: string;
  /**
   * What it does now (T9b: its figure's gesture, fauna/domain/gesto-conducta.ts): its routine's stay (libar, posado,
   * vigilar…), the chain's moment (huir, devorar, cortejar…) or its calm habit (quieto, pacer…); none on the way.
   */
  doing?: string;
}

/** Decisions this often, s. */
const DECIDE_S = 0.25;
const PLAYER = -1;
/** The sea's surface (layout.ts SEA_Y). */
const SEA = -0.6;
/** The zone each habitat lives in (data/bioma-island.ts BIOME_ZONES). */
const ZONE_OF: Readonly<Record<Habitat, string>> = { aire: "rio" };
/**
 * The fliers (their routine travels flying: data/bioma-rutinas.ts) and how high they cruise when they chase or flee, in
 * their own body lengths (ours).
 */
export const FLIGHT: Readonly<Record<string, { bodies: number }>> = Object.fromEntries(Object.entries(ROUTINES).filter(([, r]) => r.how === "vuela").map(([id]) => [id, { bodies: 2 }]));
const LIFE_VERB: Partial<Record<LifeStage, string>> = { huevo: "un huevo, se desarrolla", pupa: "una pupa, se transforma en adulto" };

/** The island's frame: local plan metres ↔ world (the mountain keeps its true size), its ground and its zones. */
export function biomeGeo(_k = 1, zones: readonly BiomeZone[] = BIOME_ZONES) {
  const C = BIOME_ISLAND.centre.value;
  const M = MOUNTAIN.value;
  const world = (x: number, z: number) => ({ x: C.x + x, z: C.z + z });
  const local = (x: number, z: number) => ({ x: x - C.x, z: z - C.z });
  const zone = (id: string) => zones.find((q) => q.id === id) ?? zones[0]!;
  const ground = (x: number, z: number) => heightAt(M, x - C.x, z - C.z);
  return {
    world,
    local,
    ground,
    steep: (x: number, z: number) => slopeAt(M, x - C.x, z - C.z),
    isSea: (x: number, z: number) => ground(x, z) <= SEA + 0.05,
    /** The middle of a zone, in the world. */
    zone(id: string): { x: number; z: number; r: number } {
      const q = zone(id);
      return { ...world(q.point.x, q.point.z), r: q.r };
    },
    /** A home for an animal of `habitat`: a point of its zone on land (seeded; on steep rock for the climbers), and a radius to roam. */
    home(habitat: Habitat, seed: number, rock = false): { x: number; z: number; r: number } {
      const q = zone(ZONE_OF[habitat] ?? habitat);
      let best: { x: number; z: number; s: number } | undefined;
      for (let i = 0; i < 24; i++) {
        const a = hash01(seed, i * 2) * Math.PI * 2;
        const d = Math.sqrt(hash01(seed, i * 2 + 1)) * q.r * 0.8;
        const x = q.point.x + Math.cos(a) * d;
        const z = q.point.z + Math.sin(a) * d;
        if (heightAt(M, x, z) <= SEA + 0.5) continue;
        const s = slopeAt(M, x, z);
        if (!rock && s < 0.7) return { ...world(x, z), r: Math.min(30, q.r * 0.35) };
        if (rock && (!best || s > best.s)) best = { x, z, s };
      }
      const p = best ?? { x: q.point.x, z: q.point.z };
      return { ...world(p.x, p.z), r: rock ? 14 : 12 };
    },
  };
}
export type BiomeGeo = ReturnType<typeof biomeGeo>;

/**
 * Where the hall's chain is framed (m from the middle): the ring of the island it lived on (data/montana.ts, retired with
 * D18). Since D7 none of its insects is drawn or counted in the hall (only its plants live on, as the breeding room's
 * census numbers), and since T35 there is no island under that ring: the frame is kept for the census, ours.
 */
export const HALL_RING = { inner: 55, outer: 274 } as const;

/**
 * The frame of the giant insects INSIDE the mountain (montana-hueca.md): the ring round the hall's middle where the
 * island was (HALL_RING; no ground since T35, the lake's level). Each of the outside island's zones is the stretch of
 * the ring in its direction from the middle (the river's to the west, the meadow's to the east…), so every species keeps
 * its neighbours; the Carboniferous forest has its own stretch (its zone's direction too).
 */
export function hallGeo(zones: readonly BiomeZone[] = BIOME_ZONES) {
  const H = HOLLOW;
  const inner = HALL_RING.inner;
  const outer = HALL_RING.outer;
  const mid = (inner + outer) / 2;
  const band = (outer - inner) / 2 - 4;
  const zone = (id: string) => zones.find((q) => q.id === id) ?? zones[0]!;
  /** A point of the island's ring in the direction (x, z) from the middle (its middle line). */
  const onRing = (x: number, z: number) => {
    const a = Math.atan2(z, x);
    return { x: H.x + Math.cos(a) * mid, z: H.z + Math.sin(a) * mid };
  };
  const clampToIsle = (x: number, z: number) => {
    const dx = x - H.x;
    const dz = z - H.z;
    const d = Math.hypot(dx, dz);
    if (d >= inner + 2 && d <= outer) return { x, z };
    const k = Math.min(outer, Math.max(inner + 2, d)) / (d || 1);
    return { x: H.x + dx * k, z: H.z + dz * k };
  };
  const ground = (_x: number, _z: number) => 0;
  return {
    world: (x: number, z: number) => onRing(x, z),
    local: (x: number, z: number) => ({ x: x - H.x, z: z - H.z }),
    ground,
    steep: (_x: number, _z: number) => 0,
    isSea: (x: number, z: number) => Math.hypot(x - H.x, z - H.z) >= outer + 5,
    zone(id: string): { x: number; z: number; r: number } {
      const q = zone(id);
      return { ...onRing(q.point.x, q.point.z), r: Math.min(band, q.r) };
    },
    home(habitat: Habitat, seed: number, _rock = false): { x: number; z: number; r: number } {
      const q = zone(ZONE_OF[habitat] ?? habitat);
      const c = onRing(q.point.x, q.point.z);
      const a = hash01(seed, 2) * Math.PI * 2;
      const d = Math.sqrt(hash01(seed, 3)) * Math.min(band, q.r);
      return { ...clampToIsle(c.x + Math.cos(a) * d, c.z + Math.sin(a) * d), r: Math.min(30, band) };
    },
  };
}
/** The Carboniferous giants inside the mountain: the hall's island, with their forest's zone. */
export const carbonHallGeo = (): BiomeGeo => hallGeo([CARBON_ZONE.value, ...BIOME_ZONES]);
/** The frame of the Carboniferous forest at the pyramid's foot (data/carbonifero.ts): the island's, with its zone. */
export const carbonGeo = (): BiomeGeo => biomeGeo(1, [CARBON_ZONE.value, ...BIOME_ZONES]);

interface Body {
  pose: Pose;
  home: { x: number; z: number; r: number };
  seed: number;
  /** Its routine's bout now (none while the chain's hunts, flights and courtships move it). */
  routine?: RoutineState;
  /** When it last fled (wild clock, s): it stands and watches a while instead of walking back towards the danger. */
  fled?: number;
  /** The mark of its last hunt, flight or contest, held a moment (no jitter when the other one turns). */
  hold?: { doing: string; to: { x: number; z: number }; until: number };
}

export class BiomeLife {
  readonly state: BiomeState;
  private readonly eco = new Ecosystem(agentTraits(), AGENT_NAMES, COURTSHIPS, RIVALRIES);
  private readonly bodies = new Map<number, Body>();
  private intents = new Map<number, Intent>();
  private since = DECIDE_S;
  private stepsDone = 0;
  private lastDays = 0;
  private readonly specOf: ReadonlyMap<string, AnimalSpec>;
  /** Times its real size each insect is drawn (data/bioma.ts INSECT_SCALE). */
  readonly drawScale: number;
  /** Hunts and courtships the scene saw (the census lists the chain's events). */
  readonly seen: { day: number; text: string }[] = [];

  constructor(readonly geo: BiomeGeo, seed = 1, def: BiomeDef = AIR_BIOME) {
    this.state = createBiome(seed, def);
    this.drawScale = def.drawScale ?? 1;
    this.specOf = new Map(this.state.def.species.filter((s): s is AnimalSpec => s.kind === "animal").map((s) => [s.id, s]));
  }

  /** Game days since the island's day 0 that the chain has lived. */
  get gameDays(): number {
    return this.stepsDone * STEP_GAME_DAYS;
  }

  /** A species' drawn length (m): its real body × the scale. */
  lengthOf(species: string): number {
    return (this.specOf.get(species)?.size.z ?? 1) * this.drawScale;
  }

  /**
   * Advances to game day `days` (S3's board clock) and moves the animals `dt` s. `onStage`: she is on the island (the
   * chain leaves the hunts and courtships to the scene); `t`: the wild clock (s); `hour`: the board hour (night, dusk);
   * `posed` false: not drawn now, so nobody moves (the chain still lives).
   */
  tick(dt: number, days: number, t: number, hour: number, player?: { x: number; z: number }, onStage = false, posed = true): void {
    const want = Math.floor(days / STEP_GAME_DAYS);
    if (want > this.stepsDone) {
      advance(this.state, (want - this.stepsDone) * STEP_GAME_DAYS, { onStage });
      this.stepsDone = want;
    }
    const st = this.state;
    const month = monthOfDay(st.day, st.def.startDayOfYear);
    const alive = st.animals.filter((a) => !a.dead);
    const ids = new Set(alive.map((a) => a.id));
    for (const id of [...this.bodies.keys()]) if (!ids.has(id)) this.bodies.delete(id);
    for (const a of alive) if (!this.bodies.has(a.id)) this.bodies.set(a.id, this.born(a));
    // Not drawn now (she is in the other place, or far): the chain lives on, nobody is posed (mobile budget).
    if (!posed) return;
    this.since += dt;
    if (this.since >= DECIDE_S) {
      const agents: Agent[] = [];
      for (const a of alive) {
        const s = this.specOf.get(a.species)!;
        // Out of sight it takes no part (no one hunts an egg, a pupa or a queen asleep).
        if (dormantIn(s, month) || this.unseen(a, s)) continue;
        const b = this.bodies.get(a.id)!;
        const stage = stageOfIndividual(a);
        const n = this.eco.needsOf(a.id);
        this.eco.setNeeds(a.id, { hunger: hungerOf(st, a), fatigue: n?.fatigue ?? 0 });
        agents.push({
          id: a.id, species: agentKey(a.species, stage), x: b.pose.x, z: b.pose.z, home: b.home, scale: scaleOf(a) * this.drawScale, young: stage === "cria",
          inWater: false, sex: a.female ? "hembra" : "macho",
          estrus: (!s.visitor || !!s.visitor.breeds) && a.pregnant === undefined && inEstrus(st.day, s, st.def.startDayOfYear, stage),
        });
      }
      if (player && onStage) agents.push({ id: PLAYER, species: "Humano", x: player.x, z: player.z, home: { x: player.x, z: player.z, r: 1 }, scale: 1, young: false, inWater: false, observer: true });
      const r = this.eco.step(this.since, days - this.lastDays || 0, t, agents);
      this.since = 0;
      this.lastDays = days;
      this.intents = r.intents;
      for (const k of r.kills) if (huntKill(st, k.hunter, k.prey)) this.seen.push({ day: st.day, text: `${AGENT_NAMES[agents.find((x) => x.id === k.hunter)!.species]} caza ${AGENT_NAMES[agents.find((x) => x.id === k.prey)!.species]}` });
      for (const m of r.matings) if (mate(st, m.female, m.male)) this.seen.push({ day: st.day, text: `Se aparea una pareja: ${AGENT_NAMES[agents.find((x) => x.id === m.female)!.species]}` });
      if (this.seen.length > 30) this.seen.splice(0, this.seen.length - 30);
    }
    const night = hour < 5 || hour >= 21;
    for (const a of alive) this.move(a, dt, t, night, month);
  }

  poses(): Pose[] {
    return [...this.bodies.values()].map((b) => b.pose);
  }

  /** Those in sight, for the friendly duel (src/duelos-fauna.ts): what they are, how long as drawn and whether they are young. */
  retables(): { id: string; especie: string; nombre: string; grupo: string; cria: boolean; largo: number; x: number; y: number; z: number }[] {
    return this.poses().filter((p) => !p.hidden).map((p) => ({ id: String(p.id), especie: p.species, nombre: this.specOf.get(p.species)!.name, grupo: p.species, cria: p.stage === "cria", largo: this.specOf.get(p.species)!.size.z * this.drawScale * p.scale, x: p.x, y: p.y, z: p.z }));
  }

  pose(id: number): Pose | undefined {
    return this.bodies.get(id)?.pose;
  }

  intentOf(id: number): Intent | undefined {
    return this.intents.get(id);
  }

  /** An egg or a pupa, or a young that lives out of sight (in the soil, the dung, a crypt, the river). */
  private unseen(a: Individual, s: AnimalSpec): boolean {
    return quietNow(a) || (!!s.hiddenYoung && stageOfIndividual(a) === "cria");
  }

  /** A newborn starts where its mother laid it (or at its home: a newcomer lands there). */
  private born(a: Individual): Body {
    const s = this.specOf.get(a.species)!;
    const seed = a.id * 7919 + 13;
    const m = a.mother !== undefined ? this.bodies.get(a.mother) : undefined;
    const home = m ? { ...m.home } : this.geo.home(s.habitat, seed);
    const at = m ? { x: m.pose.x + 2 * Math.cos(seed), z: m.pose.z + 2 * Math.sin(seed) } : wanderAt(home, home.r, seed, 0, 1);
    return {
      home, seed,
      pose: { id: a.id, species: a.species, x: at.x, y: this.geo.ground(at.x, at.z), z: at.z, yaw: hash01(seed, 5) * 6.28, moving: false, scale: scaleOf(a), stage: stageOfIndividual(a), life: lifeStageOf(a), flying: false, perched: false, swimming: false, hidden: false, label: s.name },
    };
  }

  /** What the routine engine needs of this world (biome-routine.ts): its ground, where it can stand, its plants, the hives. */
  private readonly ctx: RoutineCtx = {
    ground: (x, z) => this.geo.ground(x, z),
    ok: (x, z, climb) => !this.geo.isSea(x, z) && (climb || this.geo.steep(x, z) <= 1.1),
    steep: (x, z) => this.geo.steep(x, z),
    perch: (x, z, seed) => this.perch?.(x, z, seed),
    hives: [],
  };
  /** Each herd's middle now (the goats graze near it), by species: it wanders its zone slowly. */
  private herdAt(species: string, habitat: Habitat, t: number): { x: number; z: number } {
    const z = this.geo.zone(ZONE_OF[habitat] ?? habitat);
    const seed = [...species].reduce((h, c) => h * 31 + c.charCodeAt(0), 7) | 0;
    return wanderAt(z, z.r * 0.6, seed, t, 0.35, 40);
  }

  private move(a: Individual, dt: number, t: number, night: boolean, month: number): void {
    const b = this.bodies.get(a.id)!;
    const p = b.pose;
    const s = this.specOf.get(a.species)!;
    const g = this.geo;
    const tr = BIOME_TRAITS[a.species]!;
    const r: Routine | undefined = ROUTINES[a.species];
    p.stage = stageOfIndividual(a);
    p.life = lifeStageOf(a);
    p.scale = scaleOf(a);
    p.swimming = false;
    p.perched = false;
    const len = s.size.z * this.drawScale * p.scale;
    const days = Math.round(a.age - (s.eggDays ?? 0));
    const label = (verb: string) => `${s.name}, ${LIFE_LABEL[p.life]}${p.stage === "cria" ? ` de ${days < 30 ? `${Math.max(1, days)} días` : `${Math.round(days / 30.4)} meses`}` : ""}: ${verb}`;
    const grown = p.stage !== "cria" && p.stage !== "joven";
    // Out of sight: overwintering, an egg, a pupa, a larva in the soil; the flying squirrel asleep in its cave by day.
    const asleep = dormantIn(s, month) ? (s.social ? "pasa el invierno dentro del nido" : s.shape === "insecto" ? "pasa el invierno escondido" : "hiberna en su madriguera") : this.unseen(a, s) ? (LIFE_VERB[p.life] ?? "crece escondida") : r?.hiddenByDay && grown && !night ? r.night.verb : undefined;
    p.hidden = !!asleep;
    if (asleep) {
      p.x = b.home.x;
      p.z = b.home.z;
      p.y = g.ground(p.x, p.z);
      p.flying = false;
      p.moving = false;
      p.doing = "descansar";
      p.label = label(asleep);
      b.routine = undefined;
      return;
    }
    const i = this.intents.get(a.id);
    const flier = !!r && r.how === "vuela";
    const climber = !!r && r.how === "trepa";
    // The chain's moments (hunting, fleeing, mating, a contest, a courtship, eating a catch) move it straight to its mark.
    const busy = i && (i.doing === "huir" || i.doing === "cazar" || i.doing === "aparearse" || i.doing === "rivalizar" || i.doing === "cortejar" || i.doing === "devorar");
    if (i?.doing === "huir") b.fled = t;
    if (grown && r && !busy && b.fled !== undefined && t - b.fled < 12 && !flier) {
      // Just escaped: it stops and keeps an eye on the hunter (no going back towards it: Berón's «un paso adelante y atrás»).
      p.moving = false;
      p.flying = false;
      p.y = g.ground(p.x, p.z);
      p.doing = "vigilar";
      p.label = label("se para y vigila al cazador desde lejos");
      b.routine = undefined;
      return;
    }
    if (grown && r && !busy) {
      const speed = flier ? Math.max(1, tr.runMs * 0.5) : Math.max(0.4, tr.runMs * 0.12);
      this.ctx.herd = r.herd ? (tt) => this.herdAt(s.id, s.habitat, tt) : undefined;
      const out = stepRoutine(b.routine, r, { x: p.x, y: p.y, z: p.z, yaw: p.yaw, home: b.home, seed: b.seed, len, speed }, this.ctx, dt, t + hash01(b.seed, 3) * 100, night);
      b.routine = out.state;
      const m = out.motion;
      p.x = m.x;
      p.y = m.y;
      p.z = m.z;
      p.yaw = m.yaw;
      p.flying = m.flying;
      p.moving = m.moving;
      p.perched = m.perched;
      p.doing = m.stay ?? m.pace;
      // A social insect asleep in its nest is out of sight (inside the hive, the paper nest, the anthill).
      p.hidden = !!s.social && night && b.routine.asleep && b.routine.bout.at === "nido" && !m.moving;
      p.label = label(m.verb);
      return;
    }
    b.routine = undefined;
    const e = BIOME_ETHOGRAMS[a.species]!;
    const act: EthoAct = actAt(e, b.seed, t + b.seed, p.stage);
    const walk = Math.max(0.4, tr.runMs * 0.12);
    let verb = i?.verb || act.verb;
    let to: { x: number; z: number } = p;
    let speed = 0;
    const m = a.mother !== undefined ? this.bodies.get(a.mother) : undefined;
    // A kid with its mother follows her (the chain's «back to its territory» would pull it away from her and back).
    const withMother = !grown && s.shape === "cuadrupedo" && !!m && !m.pose.hidden;
    if (i && (i.doing === "huir" || i.doing === "cazar" || i.doing === "aparearse" || i.doing === "rivalizar" || (!withMother && (i.doing === "buscar" || i.doing === "volver"))) && i.to) {
      // Its mark held a second and a half: it runs one way, not to and fro as the other turns.
      if (i.doing === "rivalizar" || i.doing === "aparearse") b.hold = { doing: i.doing, to: i.to, until: t };
      else if (!b.hold || b.hold.doing !== i.doing || t > b.hold.until) b.hold = { doing: i.doing, to: { x: i.to.x, z: i.to.z }, until: t + 1.5 };
      to = b.hold.to;
      speed = i.speed;
    } else if (i && (i.doing === "descansar" || i.doing === "devorar" || i.doing === "cortejar")) {
      speed = 0;
    } else if (withMother && m) {
      // The kid keeps by its mother: it follows her (a nestling waits at the nest, below).
      to = { x: m.pose.x + 1.2 * Math.cos(b.seed), z: m.pose.z + 1.2 * Math.sin(b.seed) };
      speed = Math.hypot(to.x - p.x, to.z - p.z) > 4 ? walk * 2 : walk;
      verb = "sigue a su madre";
    } else if (!grown && s.shape !== "insecto" && s.shape !== "cuadrupedo") {
      to = b.home;
      speed = Math.hypot(b.home.x - p.x, b.home.z - p.z) > 1 ? walk : 0;
      verb = act.verb;
    } else if (night) {
      to = b.home;
      speed = Math.hypot(b.home.x - p.x, b.home.z - p.z) > b.home.r ? walk * 2 : 0;
      verb = s.social ? "duerme en el nido" : "descansa";
    } else if (act.mode !== "quieto") {
      to = wanderAt(b.home, b.home.r, b.seed, t + b.seed, Math.max(0.3, walk * MODE_SPEED[act.mode]));
      speed = walk * Math.max(0.3, MODE_SPEED[act.mode]);
    }
    // Never into the sea, nor up rock too steep for it (the goats and the leopard climb it).
    if (to !== p && (g.isSea(to.x, to.z) || (!climber && !flier && g.steep(to.x, to.z) > 1.1))) {
      to = p;
      speed = 0;
    }
    const dx = to.x - p.x;
    const dz = to.z - p.z;
    const dist = Math.hypot(dx, dz);
    // Face to face with its rival or its mate: it stands (no passing through each other and back).
    if ((i?.doing === "rivalizar" || i?.doing === "aparearse") && dist < Math.max(1, len * 1.5)) speed = 0;
    // A flier chasing or fleeing flies there, at its height.
    const fliesThere = grown && flier && tr.medium !== "tierra" && speed > 0 && dist > len;
    if (dist > 0.05 && speed > 0) {
      const k = Math.min(1, (speed * dt) / dist);
      p.x += dx * k;
      p.z += dz * k;
      p.yaw = Math.atan2(dx, dz);
      p.moving = true;
    } else p.moving = false;
    const gy = g.ground(p.x, p.z);
    const target = fliesThere ? gy + Math.max(2 * len, 4) : gy;
    p.y = p.flying || fliesThere ? p.y + (target - p.y) * Math.min(1, dt * 1.5) : gy;
    p.flying = p.y - gy > len * 0.25;
    if (!p.flying) p.y = gy;
    p.doing = i?.doing ?? (night ? "descansar" : act.mode);
    p.label = label(verb);
  }

  /** Where a flier at rest near (x, z) perches (the hall's plants: s3-biome.ts sets it); none outside. */
  perch?: (x: number, z: number, seed: number) => { x: number; y: number; z: number } | undefined;

  /** The honeybees' hives (the hornets hover before them): set by the scene from its colonies. */
  set hives(h: readonly { x: number; z: number }[]) {
    this.ctx.hives = h;
  }
  get hives(): readonly { x: number; z: number }[] {
    return this.ctx.hives;
  }
}

const LIFE_LABEL: Readonly<Record<LifeStage, string>> = { huevo: "huevo", larva: "larva", ninfa: "ninfa", pupa: "pupa", cria: STAGE_LABEL.cria, joven: STAGE_LABEL.joven, adulto: STAGE_LABEL.adulto, anciano: "adulto viejo" };

/** Real days of biology in a game day (for the scene's labels). */
export const BIO_PER_GAME_DAY = BIO_DAYS_PER_GAME_DAY;
