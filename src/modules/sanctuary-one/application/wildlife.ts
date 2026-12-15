import { Ecosystem, type Agent, type Intent } from "@modules/fauna/application/ecosystem";
import { MODE_SPEED, actAt, type EthoAct } from "@modules/fauna/domain/ethogram";
import { ageLabel, lifeAt, nextBirth, sizeAt, stageOf, type Stage } from "@modules/fauna/domain/life-cycle";
import { wanderAt } from "@modules/fauna/domain/roam";
import { inEstrus, sexOf, type Sex } from "@modules/fauna/domain/mating";
import { CORTEJOS, ETHOGRAMS, RIVALIDADES } from "../data/etograma";
import { LIFE_CYCLES } from "../data/ciclos-de-vida";
import { NAMES, TRAITS } from "../data/rasgos";
import { model } from "../data/catalog";
import type { Instance } from "../data/layout";
import { WATER_Y } from "../data/site";
import { DEFENSAS_S1, type PlanViaje } from "../data/viajes";
import { fueraDelCerdo, type CuerpoGigante } from "../domain/cerdo-miembro";
import { enViaje, respirar, type FaseRespira, type FaseViaje, type ModoTramo } from "../domain/viajes";

/**
 * The wild animals living, day by day (Berón 2026-11-19: «¿se ha revisado que los animales cumplan sus ciclos de vida
 * reales? Quizás se puede importar lógica de cold-sanctuary para recrear animales inteligentes»), on the shared fauna
 * module: each one grows by its species' real curve, dies of old age and leaves its place to a newborn in its birth
 * season (fauna/domain/life-cycle.ts); it wants (hunger, fatigue, fear: fauna's Ecosystem, Cold Sanctuary's desires,
 * predation and threat response): a hungry wolf pack goes looking for musk oxen and hares, the hares flee, the orcas
 * hunt seals and penguins in the water, the timid flee Doménica; a prey that is caught is gone until the next birth
 * season. When calm it spends its time on its species' habits (Cold Sanctuary's Ethogram); the young keep to their
 * mother. Positions move at the animal's own speed, so a change of mind never makes it jump.
 */
export interface AnimalNow {
  x: number;
  y: number;
  z: number;
  yaw: number;
  moving: boolean;
  /** 0 while its place waits for the next birth season. */
  scale: number;
  /** «Foca, cría de 3 días: no se separa de su madre, que la amamanta». */
  label: string;
  stage?: Stage;
  act?: EthoAct;
  intent?: Intent;
  /**
   * T28: what its figure does now, for the gallery's actions (fauna/domain/gesto-conducta.ts accionDeConducta): the
   * intent, its habit, or its journey's («viajar», «subir», «comer-favorita», «saltar», «respirar»).
   */
  haciendo?: string;
  /** Seconds into what it does now (a jump out of the water lasts its few seconds). */
  enAccion?: number;
  /** In the water now (the sea, a channel crossed, a trunk), or in the air. */
  nada?: boolean;
  vuela?: boolean;
  /** On a journey (data/viajes.ts): its phase and how it goes; and its breathing, under way in the sea. */
  viaje?: { readonly fase: FaseViaje; readonly modo: ModoTramo; readonly destino: string };
  respira?: FaseRespira;
}

/** K4: what it does with her now (fauna/application/tratos-humano.ts Accion). */
export interface TratoAhora {
  readonly haciendo: string;
  readonly verb: string;
  readonly hacia?: { readonly x: number; readonly z: number };
  readonly speed: number;
  readonly encara: { readonly x: number; readonly z: number };
}

const verbs = (r: Readonly<Record<string, { verb: string }>>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.verb]));
const STROLL: EthoAct = { verb: "recorre su territorio", mode: "pasear", weight: 1, seconds: 30, source: "" };
/** Decisions are taken this often, s (the bodies move every frame). */
const DECIDE_S = 0.25;
/** The id of Doménica among the agents. */
const PLAYER = -1;

export class Wildlife {
  private readonly now = new Map<Instance, AnimalNow>();
  private readonly base = new Map<Instance, number>();
  /** Each one's day of birth (a newborn's, once it took the place of an old or eaten one). */
  private readonly born = new Map<Instance, number>();
  private readonly ids = new Map<Instance, number>();
  private readonly eco = new Ecosystem(TRAITS, NAMES, verbs(CORTEJOS), verbs(RIVALIDADES), DEFENSAS_S1);
  private readonly sex = new Map<Instance, Sex>();
  /** The day each place's animal was confirmed born (a newborn needs a pregnant female of its kind). */
  private readonly confirmed = new Map<Instance, number>();
  /** Pregnancies by species: the day each young is due. */
  private readonly pregnant = new Map<string, number[]>();
  private intents = new Map<number, Intent>();
  /** Where Doménica is (the mothers who stand guard against her face her). */
  private player?: { x: number; z: number };
  private since = DECIDE_S;
  private lastDay?: number;
  /** Who was eaten, by whom (the scene can tell). */
  readonly kills: { prey: Instance; hunter: Instance; day: number }[] = [];
  /** Who mated, and when. */
  readonly matings: { female: Instance; male: Instance; day: number }[] = [];

  /**
   * `animals`: the wandering instances (not the ones that swim up the trunks); `yearDay0`: the year day (0-based) of
   * game day 0; `viajes`: each one's journeys (data/viajes.ts planViajes; none: they stay home, as before T28).
   */
  constructor(private readonly instances: readonly Instance[], animals: readonly Instance[], private readonly yearDay0: number, private readonly viajes: ReadonlyMap<Instance, PlanViaje> = new Map()) {
    for (const it of animals) {
      this.now.set(it, { x: it.x, y: it.y, z: it.z, yaw: it.rot, moving: false, scale: it.scale ?? 1, label: it.name ?? model(it.model).label });
      this.ids.set(it, instances.indexOf(it));
      const c = it.life && LIFE_CYCLES[it.life.species];
      // Its scale without its age (a bulk rule's), so the growth curve sets the rest.
      this.base.set(it, c ? (it.scale ?? 1) / sizeAt(-it.life!.born, c) : (it.scale ?? 1));
      if (it.life) {
        this.born.set(it, it.life.born);
        this.confirmed.set(it, it.life.born);
      }
    }
    // The mothers are females; in each family the other grown-ups alternate male and female, so every family has
    // a pair; the young, a fixed draw.
    const mothers = new Set(animals.flatMap((it) => (it.life?.mother !== undefined ? [instances[it.life.mother]!] : [])));
    const turn = new Map<string, number>();
    for (const it of animals) {
      if (mothers.has(it)) this.sex.set(it, "hembra");
      else if (it.life?.mother !== undefined || !it.wander) this.sex.set(it, sexOf(this.ids.get(it)!));
      else {
        const k = `${it.life?.species}|${it.wander.x}|${it.wander.z}`;
        const n = turn.get(k) ?? 0;
        turn.set(k, n + 1);
        this.sex.set(it, n % 2 === 0 ? "macho" : "hembra");
      }
    }
  }

  /** A female of `species` is pregnant with a young due on day `due` (tests, the scene's hook). */
  addPregnancy(species: string, due: number): void {
    this.pregnant.set(species, [...(this.pregnant.get(species) ?? []), due]);
  }

  /** A young due near `day` (its birth season), taken off the list; old ones lost (a season gone by) are dropped. */
  private takePregnancy(species: string, day: number): boolean {
    const list = (this.pregnant.get(species) ?? []).filter((d) => d > day - 90);
    const i = list.findIndex((d) => Math.abs(d - day) <= 60);
    if (i >= 0) list.splice(i, 1);
    this.pregnant.set(species, list);
    return i >= 0;
  }

  sexOf(it: Instance): Sex | undefined {
    return this.sex.get(it);
  }

  get(it: Instance): AnimalNow | undefined {
    return this.now.get(it);
  }

  /** The ecosystem's needs of an animal (tests, the scene's hook). */
  needsOf(it: Instance): { hunger: number; fatigue: number } | undefined {
    const id = this.ids.get(it);
    return id === undefined ? undefined : this.eco.needsOf(id);
  }

  setNeeds(it: Instance, n: { hunger: number; fatigue: number }): void {
    const id = this.ids.get(it);
    if (id !== undefined) this.eco.setNeeds(id, n);
  }

  /** Advances them `dt` s; `t` is the wild clock (s), `day` the game day (fractional), `player` where Doménica is. */
  step(dt: number, t: number, day: number, player?: { x: number; z: number }): void {
    this.player = player;
    for (const [it, a] of this.now) this.live(it, a, day);
    this.since += dt;
    if (this.since >= DECIDE_S) {
      const agents: Agent[] = [];
      for (const [it, a] of this.now) {
        if (!it.life || a.scale <= 0) continue;
        const w = it.wander!;
        const young = a.stage === "cria";
        const c = LIFE_CYCLES[it.life.species];
        const estrus = !!c && !!a.stage && inEstrus(day, c, this.yearDay0, a.stage);
        agents.push({ id: this.ids.get(it)!, species: it.life.species, x: a.x, z: a.z, home: { x: w.x, z: w.z, r: w.r }, scale: a.scale / (this.base.get(it) ?? 1), young, ...(it.life.mother !== undefined ? { mother: it.life.mother } : {}), inWater: a.nada ?? it.area === "mar", sex: this.sex.get(it)!, estrus });
      }
      if (player) agents.push({ id: PLAYER, species: "Humano", x: player.x, z: player.z, home: { x: player.x, z: player.z, r: 1 }, scale: 1, young: false, inWater: false, observer: true });
      const r = this.eco.step(this.since, Math.max(0, day - (this.lastDay ?? day)), t, agents);
      this.since = 0;
      this.lastDay = day;
      this.intents = r.intents;
      for (const m of r.matings) {
        const female = this.instances[m.female]!;
        const c = female.life && LIFE_CYCLES[female.life.species];
        if (c && female.life) this.addPregnancy(female.life.species, day + c.gestationMonths * 30.4);
        this.matings.push({ female, male: this.instances[m.male]!, day });
      }
      for (const k of r.kills) {
        const prey = this.instances[k.prey]!;
        const c = prey.life && LIFE_CYCLES[prey.life.species];
        // Its place waits for the next birth season of its kind.
        if (c && prey.life) this.born.set(prey, nextBirth(day, c, this.yearDay0, prey.life.offset));
        this.kills.push({ prey, hunter: this.instances[k.hunter]!, day });
        this.live(prey, this.now.get(prey)!, day);
      }
    }
    for (const [it, a] of this.now) if (it.life?.mother === undefined) this.move(it, a, dt, t);
    for (const [it, a] of this.now) if (it.life?.mother !== undefined) this.move(it, a, dt, t);
    // D103 (T80): the giant pigs swimming in the sea are solid: nothing of the sea swims through them.
    if (this.solidos.length)
      for (const [it, a] of this.now) {
        if (it.area !== "mar" || a.scale <= 0) continue;
        const sz = model(it.model).size;
        const r = (Math.max(sz.x, sz.z) * a.scale) / 2;
        for (const c of this.solidos) {
          const q = fueraDelCerdo(a, c, r);
          a.x = q.x;
          a.z = q.z;
        }
      }
  }

  /**
   * K4: what each one does with Doménica now (fauna/application/tratos-humano.ts: warn facing her, charge, come to play
   * or nuzzle her), set by the scene each frame; it wins over the ecosystem's intent while it lasts.
   */
  tratos: ReadonlyMap<Instance, TratoAhora> = new Map();
  /** Those that left home after her (K4), till they are back. */
  private readonly porElla = new Set<Instance>();

  /** A young one of hers alive within `m` metres (the mothers who defend their young from people). */
  conCrias(it: Instance, m = 60): boolean {
    const idx = this.ids.get(it);
    const a = this.now.get(it);
    if (idx === undefined || !a || a.scale <= 0) return false;
    for (const [o, b] of this.now) if (o.life?.mother === idx && b.scale > 0 && b.stage === "cria" && Math.hypot(b.x - a.x, b.z - a.z) < m) return true;
    return false;
  }

  /** The giant pigs in the sea now (sanctuary-one.ts sets them each frame): the animals keep out of their bodies. */
  solidos: readonly CuerpoGigante[] = [];

  /** Its age, size and name today; 0 size while its place waits for a birth. */
  private live(it: Instance, a: AnimalNow, day: number): void {
    const c = it.life && LIFE_CYCLES[it.life.species];
    if (!c || !it.life) return;
    let l = lifeAt(this.born.get(it) ?? it.life.born, day, c, this.yearDay0, it.life.offset);
    if (l.born !== this.born.get(it)) this.born.set(it, l.born);
    // A newborn comes to this place only if a female of its kind mated and carries it; if not, it waits a season more.
    for (let tries = 0; l.alive && l.born > (this.confirmed.get(it) ?? -Infinity) && tries < 50; tries++) {
      if (this.takePregnancy(it.life.species, l.born)) this.confirmed.set(it, l.born);
      else {
        this.born.set(it, nextBirth(l.born + 1, c, this.yearDay0, it.life.offset));
        l = lifeAt(this.born.get(it)!, day, c, this.yearDay0, it.life.offset);
        if (l.born !== this.born.get(it)) this.born.set(it, l.born);
      }
    }
    if (!l.alive) {
      a.scale = 0;
      a.moving = false;
      a.label = `${c.label} (aún no ha nacido)`;
      // A newborn starts by its mother, or at its nest.
      const m = it.life.mother !== undefined ? this.now.get(this.instances[it.life.mother]!) : undefined;
      const w = it.wander!;
      a.x = m && m.scale > 0 ? m.x : w.x;
      a.z = m && m.scale > 0 ? m.z : w.z;
      return;
    }
    const age = day - l.born;
    const scale = (this.base.get(it) ?? 1) * sizeAt(age, c);
    // In the sea it floats as deep as its size (layout.ts set its depth for its first size); not on a journey (T41: up a
    // trunk it is where its way says).
    if (it.area === "mar" && !a.viaje) a.y = WATER_Y + ((it.y - WATER_Y) * scale) / (it.scale ?? 1);
    a.scale = scale;
    a.stage = stageOf(age, c);
    a.label = `${c.label}, ${ageLabel(age, c)}`;
  }

  private move(it: Instance, a: AnimalNow, dt: number, t: number): void {
    if (a.scale <= 0) return;
    if (this.travel(it, a, dt, t)) return;
    const w = it.wander!;
    // Back from a journey cut short (the clock jumped: a game loaded, the hour changed): home at once, not walking
    // through the air from a tree's top.
    // (K4: not one that went after her or came to her: it walks back.)
    const lejos = Math.hypot(a.x - w.x, a.z - w.z) > w.r + 60;
    if (this.tratos.has(it)) this.porElla.add(it);
    else if (!lejos) this.porElla.delete(it);
    if (this.viajes.has(it) && !this.porElla.has(it) && (lejos || (it.area !== "mar" && Math.abs(a.y - it.y) > 3))) {
      a.x = w.x;
      a.z = w.z;
      if (it.area !== "mar") a.y = it.y;
    }
    a.viaje = undefined;
    a.respira = undefined;
    a.vuela = false;
    const d = model(it.model);
    const i = this.intents.get(this.ids.get(it)!);
    const e = it.life && ETHOGRAMS[it.life.species];
    // Calm (or grazing): its species' habits; grazing picks its grazing habit.
    let act = e ? actAt(e, w.seed, t + w.seed, a.stage ?? "adulto") : STROLL;
    if (i?.doing === "comer" && e) act = e.acts.find((x) => x.mode === "pacer") ?? act;
    a.act = act;
    a.intent = i;
    const name = a.label.split(":")[0];
    const verb = i && i.verb ? i.verb : act.verb;
    a.label = `${name}: ${verb}`;
    let to: { x: number; z: number } = a;
    let speed = w.speed * MODE_SPEED[act.mode];
    if (i && (i.doing === "huir" || i.doing === "cazar" || i.doing === "buscar" || i.doing === "volver" || i.doing === "aparearse" || i.doing === "rivalizar" || i.doing === "defender" || i.doing === "refugiarse") && i.to) {
      to = i.to;
      speed = i.speed;
    } else if (i && (i.doing === "descansar" || i.doing === "devorar" || i.doing === "cortejar" || ((i.doing === "rivalizar" || i.doing === "refugiarse" || i.doing === "defender") && !i.to))) {
      speed = 0;
    } else if ((i?.doing === "seguir" || act.mode === "seguir") && it.life?.mother !== undefined) {
      const m = this.now.get(this.instances[it.life.mother]!);
      if (m && m.scale > 0) {
        // At its mother's side, half a body behind her.
        const side = w.seed % 2 ? 1 : -1;
        const back = d.size.z * m.scale * 0.5;
        const off = d.size.x * m.scale * 0.9;
        to = { x: m.x - Math.sin(m.yaw) * back + Math.cos(m.yaw) * off * side, z: m.z - Math.cos(m.yaw) * back - Math.sin(m.yaw) * off * side };
        speed = Math.max(i?.speed ?? 0, w.speed * 1.6, Math.hypot(m.x - a.x, m.z - a.z) > 8 ? (TRAITS[it.life.species]?.runMs ?? 2) * 0.5 : 0);
        if (it.area === "mar") a.y = m.y;
      } else to = wanderAt({ x: w.x, z: w.z }, w.r, w.seed, t + w.seed, w.speed);
    } else if (act.mode === "apinarse") {
      // Close to its family's centre, a body's length apart.
      const ang = (w.seed % 360) * (Math.PI / 180);
      const r = d.size.z * a.scale * (0.6 + (w.seed % 7) / 7);
      to = { x: w.x + Math.cos(ang) * r, z: w.z + Math.sin(ang) * r };
      speed = w.speed * MODE_SPEED.apinarse;
    } else if (act.mode !== "quieto") {
      to = wanderAt({ x: w.x, z: w.z }, w.r, w.seed, t + w.seed, Math.max(0.05, speed));
      // Back from a chase it walks home at its pace before it wanders again.
      speed = Math.max(speed, w.speed);
    }
    // K4: with her it does what its way with people says (it warns standing, charges, comes to play).
    const tr = this.tratos.get(it);
    if (tr) {
      to = tr.hacia ?? a;
      speed = tr.hacia ? tr.speed : 0;
      a.label = `${name}: ${tr.verb}`;
    } else if (this.porElla.has(it)) {
      // Back home at its walking pace after going after her.
      to = { x: w.x, z: w.z };
      speed = Math.max(w.speed, 1);
    }
    const dx = to.x - a.x;
    const dz = to.z - a.z;
    const dist = Math.hypot(dx, dz);
    const max = Math.max(speed, 0.2) * dt;
    if (dist > 0.02 && speed > 0) {
      const k = Math.min(1, max / dist);
      a.x += dx * k;
      a.z += dz * k;
      a.yaw = Math.atan2(dx, dz);
      a.moving = dt > 0 && (dist * k) / dt > 0.05;
    } else a.moving = false;
    // Standing guard she faces what threatens her young one (the player, a male, a hunter).
    if (i?.doing === "defender" && i.other !== undefined && !a.moving) {
      const th = i.other === PLAYER ? this.player : this.now.get(this.instances[i.other]!);
      if (th) a.yaw = Math.atan2(th.x - a.x, th.z - a.z);
    }
    if (tr && !a.moving) a.yaw = Math.atan2(tr.encara.x - a.x, tr.encara.z - a.z);
    const doing = tr ? tr.haciendo : i?.doing && i.doing !== "habito" ? i.doing : act.mode;
    this.doing(a, doing, dt);
    a.nada = it.area === "mar";
    // At home in the sea it dives and comes up to breathe too.
    const plan = this.viajes.get(it);
    if (plan?.buceo && it.area === "mar") {
      const r = respirar(plan.buceo, t, this.ids.get(it)!);
      const d = model(it.model).size;
      const surf = WATER_Y + ((it.y - WATER_Y) * a.scale) / (it.scale ?? 1);
      a.y = surf - r.hondo * plan.buceo.hondoM * 0.5 + r.salto * plan.buceo.saltoL * d.z * a.scale;
      a.respira = r.fase;
      if (r.fase === "salta") {
        a.haciendo = "saltar";
        a.enAccion = r.en;
        a.label = `${name}: salta fuera del agua`;
      } else if (r.fase === "respira" && !i?.verb) a.label = `${name}: sale a respirar`;
    }
  }

  /** What it does now, and since when (a new thing starts its clock). */
  private doing(a: AnimalNow, h: string, dt: number): void {
    if (a.haciendo === h) a.enAccion = (a.enAccion ?? 0) + dt;
    else {
      a.haciendo = h;
      a.enAccion = 0;
    }
  }

  /**
   * On a journey (T28, data/viajes.ts): along its way at its pace, its family in a file; in the sea, diving and coming
   * up to breathe (and jumping); at the tree's top, eating its favourite food. False while it is at home.
   */
  private travel(it: Instance, a: AnimalNow, dt: number, t: number): boolean {
    const plan = this.viajes.get(it);
    if (!plan) return false;
    const cada = plan.horario.cadaS;
    const n = Math.floor((t - plan.horario.desfaseS - plan.retraso) / cada);
    const k = ((n % plan.rutas.length) + plan.rutas.length) % plan.rutas.length;
    const v = enViaje(plan.rutas[k]!, plan.horario, t, plan.retraso);
    if (!v) return false;
    const d = model(it.model).size;
    const name = a.label.split(":")[0];
    const destino = plan.destinos[k] ?? "";
    let y = v.y;
    let label: string;
    let haciendo = v.fase === "estancia" ? "comer-favorita" : v.modo === "subir" ? "subir" : "viajar";
    /** T41: how far round the food it eats in a trunk's top (0: over or under the leader). */
    let corro = 0;
    a.respira = undefined;
    a.nada = v.modo === "nadar" || v.modo === "subir";
    a.vuela = v.modo === "volar";
    const top = plan.superficie?.[k];
    if (plan.buceo && v.modo === "nadar" && v.y <= WATER_Y) {
      // Under way in the sea: its cruising depth, up to breathe, and now and then a jump.
      const r = respirar(plan.buceo, t, this.ids.get(it)!);
      const surf = WATER_Y - d.y * a.scale * 0.45;
      const deep = WATER_Y - plan.buceo.hondoM;
      y = surf + (deep - surf) * r.hondo + r.salto * plan.buceo.saltoL * d.z * a.scale;
      a.respira = r.fase;
      if (r.fase === "salta") haciendo = "saltar";
      // D175: one too big for every trunk would wait by the tree's base, in the sea (K3: the whale has the crown's).
      if (v.fase === "estancia" && r.fase !== "salta") haciendo = "viajar";
      const paseo = v.fase === "estancia" ? `nada junto a la base de ${destino}: no cabe por el agua de su tronco` : v.fase === "vuelta" ? `vuelve a casa por las orillas desde ${destino}` : `se pasea por las orillas de los casquetes y del glaciar hacia ${destino}`;
      label = r.fase === "salta" ? "salta fuera del agua" : r.fase === "respira" ? "sale a respirar" : plan.tipo === "iceberg" ? "nada y pesca junto al iceberg" : paseo;
      if (r.fase === "salta") {
        // The jump's own clock (a pure function of time), so its pose matches its height.
        a.haciendo = "saltar";
        a.enAccion = r.en;
      }
    } else if (plan.tipo === "mar" && v.fase === "estancia" && plan.buceo && top !== undefined) {
      // T41: at the top under the water, eating its best food; up to the surface under the roof to breathe (no jumping
      // under a roof). The family round the food at its level where the trunk holds them (`corro`), else one over and
      // one under the leader, a body's height and a little apart (the humpbacks: 30 m at ×2 in the crown's trunk, 34 m across: K3).
      const r = respirar(plan.buceo, t, this.ids.get(it)!);
      const surf = top - d.y * a.scale * 0.45;
      const eje = plan.ejes?.[k];
      const L2 = (d.z * a.scale) / 2;
      const libre = eje ? eje.half - 1 - L2 - Math.hypot(v.x - eje.x, v.z - eje.z) : 0;
      corro = plan.puesto > 0 && libre >= L2 * 0.6 ? Math.min(L2 + 1, libre) : 0;
      const piso = Math.ceil(plan.puesto / 2) * (plan.puesto % 2 ? 1 : -1);
      const eat = Math.min(surf, v.y + (corro > 0 ? (plan.puesto % 2 ? 0.4 : -0.4) : piso * (d.y * a.scale + 0.6)));
      y = surf + (eat - surf) * (r.fase === "buceo" ? r.hondo : 0);
      a.respira = r.fase === "salta" ? "respira" : r.fase;
      label = r.fase === "buceo" && r.hondo > 0.5 ? `come ${plan.comida?.que ?? "su comida"} en la cima de ${destino}, bajo el agua: su mejor comida` : `sale a respirar bajo el techo de ${destino}`;
    } else if (plan.tipo === "mar") {
      label = v.fase === "vuelta" ? `baja por el agua del tronco de ${destino}` : `sube por el agua del tronco de ${destino} hasta la cima`;
    } else if (v.modo === "nadar" && v.y <= 0) {
      // A land animal across a channel: swimming, its back at the surface.
      y = WATER_Y - d.y * a.scale * 0.55;
      label = v.fase === "vuelta" ? `vuelve a casa a nado desde ${destino}` : plan.tipo === "iceberg" ? "nada junto al iceberg" : `cruza a nado hacia ${destino}`;
    } else if (v.fase === "estancia") {
      label = plan.comida ? `come ${plan.comida.que} en la cima de ${destino}: su comida favorita` : `descansa en ${destino}`;
    } else if (v.modo === "subir" || (v.modo === "nadar" && v.y > 0)) {
      label = v.fase === "vuelta" ? `baja por el tronco de ${destino}` : `sube por el tronco de ${destino} hasta la cima`;
    } else if (v.modo === "volar") {
      label = v.fase === "vuelta" ? "vuelve volando a su colonia" : `vuela a la cima de ${destino}`;
    } else if (plan.tipo === "iceberg") {
      label = v.fase === "ida" && v.en < 1 ? "va hacia el agua" : v.y > WATER_Y + 2 ? "anda por la rampa de nieve del iceberg" : "anda por el pie de hielo del iceberg";
    } else label = v.fase === "vuelta" ? `vuelve a casa desde ${destino}` : `viaja por los casquetes y el glaciar hacia ${destino}`;
    if (haciendo !== "saltar") this.doing(a, haciendo, dt);
    // Round the food, each of the family at its own place (the leader at it, the rest in a ring a body away).
    let gx = v.x;
    let gz = v.z;
    if (v.fase === "estancia" && plan.puesto > 0 && (plan.tipo !== "mar" || corro > 0)) {
      const ang = plan.puesto * 2.4;
      // In a trunk's top (T41), as far round as the trunk holds them.
      const r = plan.tipo === "mar" ? corro : Math.max(0.8, d.z * a.scale) * (0.9 + 0.25 * (plan.puesto % 3));
      gx += Math.cos(ang) * r;
      gz += Math.sin(ang) * r;
    }
    // Towards its place on the way (close behind it: no jumps when it sets off from anywhere in its territory).
    const far = Math.hypot(gx - a.x, y - a.y, gz - a.z);
    const f = far > 40 ? 1 : Math.min(1, dt * 3);
    a.x += (gx - a.x) * f;
    a.y += (y - a.y) * (haciendo === "saltar" ? 1 : f);
    a.z += (gz - a.z) * f;
    // Eating, it faces its food.
    a.yaw = v.fase === "estancia" && plan.puesto > 0 ? Math.atan2(v.x - gx, v.z - gz) : v.yaw;
    a.moving = v.moving;
    a.viaje = { fase: v.fase, modo: v.modo, destino };
    a.intent = undefined;
    a.label = `${name}: ${label}`;
    return true;
  }
}
