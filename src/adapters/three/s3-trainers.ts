import * as THREE from "three";
import { namedLook } from "@modules/sanctuary-one/data/looks";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import type { Stage } from "@modules/aerial-sanctuary/data/stages";
import type { Trainer } from "@modules/aerial-sanctuary/data/trainers";
import { shortestWay, nearestPoint, type WayPoint } from "@modules/aerial-sanctuary/domain/route";
import { leaveFor, whereAt, type Shift, type Whereabouts } from "@modules/aerial-sanctuary/domain/roster";
import { CARRERA } from "@modules/aerial-sanctuary/domain/carrera";
import { AREAS_NAVE, COMEDOR_NAVE, type AreaRotacion } from "@modules/aerial-sanctuary/data/areas-nave";
import type { SitioPuesto } from "@modules/aerial-sanctuary/application/maestros";
import { BOARD_HOURS_PER_REAL_S } from "@core/board-time";
import { CubeFigure } from "./interior/figure";
import { FarFigure } from "./figura-lejana";
import { pasosConVuelo } from "@modules/aerial-sanctuary/application/ruta-volando";
import { RECINTO_VUELO, obstaculosVuelo } from "@modules/aerial-sanctuary/data/montana";
import { textSign } from "./interior/sign";
import type { Actor } from "./s3-stage";
import { FormaFigura, rasgosDeLook } from "./forma-figura";
import { FORMAS_ALADAS } from "@modules/magia/data/formas";
import { HUMANA, formaPropia } from "@modules/magia/domain/formas";

/**
 * The trainers of sanctuary 3 in the scene (data/trainers.ts, domain/roster.ts): simple cube figures that go along the
 * paths to where their shift puts them (their post; to train, the area the rotation gives them that hour, D45; the
 * campus restaurant to eat or when free; on the glacier, its camp) and stand there. Each sets off early enough to be
 * there when her shift starts (`leaveFor`: the way is timed on the board clock). Each carries her name over her head,
 * so she is seen at the post from afar.
 * D47 (Berón 2026-12-10: «todos los miembros de los sanctuarys deben correr a sus puestos de trabajo a máxima
 * velocidad»): they never walk: they run at the game's top speed (domain/carrera.ts), with the running pose.
 */
const WALK_MS = CARRERA.corre;
/**
 * Between two places of the hollow mountain one flies from and lands on (a floor's landing in its glass sphere, a
 * tunnel's edge: D42, D43, T51; no carpets) they fly by themselves, and very fast (Berón ronda 5: «los humanos en este
 * sanctuary1 pueden volar y muy rápido de modo que lo hacen en lugar de usar las alfombras»), out and in by the spheres'
 * doors (application/ruta-volando.ts): since D47 at the flight's top gear (domain/carrera.ts, ficción), with the shared
 * flying pose (CubeFigure.fly).
 */
const FLY_MS = CARRERA.vuela;
/**
 * T85 (D109, Berón 2026-12-11: «Doménica no es la única hechicera humana, los demás humanos también deben tener sus
 * formas transformadas»): las entrenadoras son hechiceras (D1), y vuelan sus viajes en su FORMA PROPIA (una alada,
 * `formaPropia`), siguiendo viéndose ellas (humano-en-forma.ts: su cara, su pelo, su ropa, sus dedos), con el vuelo de
 * su especie (D101). Solo cerca de la cámara (cada forma son ~100 bloques; lejos, su figura de siempre) y unas pocas a
 * la vez.
 */
const FORMA_CERCA_M = 70;
const FORMAS_A_LA_VEZ = 5;
type WayStep = { x: number; y: number; z: number; fly?: boolean };

interface Walker {
  readonly who: Trainer;
  readonly actor: Actor;
  key: string;
  path: WayStep[];
  i: number;
  face: number;
  stride: number;
  /** Lent to a challenge: the stage moves it. */
  lent: boolean;
  /** The way point her spot is reached from (she leaves by it: never through a table or a wall). */
  via?: string;
  /** The waypoints from that point in to her spot. */
  out?: readonly { x: number; y: number; z: number }[];
  /** T85: what holds her own figure (hidden while she is in her form), her form (made the first time) and whether she is near enough to take it. */
  readonly cuerpo: THREE.Group;
  forma?: FormaFigura;
  cerca: boolean;
}

const farAt = new THREE.Vector3();

export class TrainerCrowd {
  readonly root = new THREE.Group();
  /** Her shift today (D1: the posts rotate every day, application/rotacion.ts); by default, her own. */
  shiftOf: (t: Trainer) => Shift = (t) => t.shift;
  /** D45: her area of the rotation at hour `h` (application/rotacion.ts `areaDe`); without it, the gym. */
  areaOf?: (t: Trainer, h: number) => AreaRotacion | undefined;
  /** D45, D46: her place in an area of the rotation and at the restaurant (application/sitio-aula.ts). */
  areaSpot?: (id: string, a: AreaRotacion) => SitioPuesto | undefined;
  comedorSpot?: (id: string) => SitioPuesto | undefined;
  /** Whether there is water at a place they cross: they swim there. */
  enAgua?: (x: number, y: number, z: number) => boolean;
  private readonly walkers: Walker[] = [];
  /** Each trainer's merged double, drawn when the camera is far (figura-lejana.ts). */
  private readonly far: { f: FarFigure; rig: THREE.Group }[] = [];
  /** Walking metres between two of a trainer's places (by key), measured once on the paths. */
  private readonly metres = new Map<string, number>();

  /** The way points as steps: from one place one flies from to the next, flown (round the spheres, by their doors). */
  private stepsOf(way: readonly WayPoint[]): WayStep[] {
    return pasosConVuelo(way, obstaculosVuelo(this.L), RECINTO_VUELO);
  }

  constructor(
    private readonly L: S3Layout,
    private readonly stages: ReadonlyMap<number, Stage>,
    people: readonly Trainer[],
    hour: number,
    shiftOf?: (t: Trainer) => Shift,
    rotacion?: { areaOf: (t: Trainer, h: number) => AreaRotacion | undefined; areaSpot: (id: string, a: AreaRotacion) => SitioPuesto | undefined; comedorSpot: (id: string) => SitioPuesto | undefined },
  ) {
    if (shiftOf) this.shiftOf = shiftOf;
    if (rotacion) Object.assign(this, rotacion);
    const make = (t: Trainer): Walker => {
      // Each dressed as themself (the same looks as sanctuary 1, from Berón's photos); the rest in their trainer's colours.
      const fig = new CubeFigure(t.skin, t.clothes, t.hair, t.longHair);
      const own = namedLook(t.name);
      if (own) fig.dress(own);
      const rig = new THREE.Group();
      fig.root.scale.setScalar(t.heightM / 1.6 * 0.92);
      const cuerpo = new THREE.Group();
      cuerpo.add(fig.root);
      rig.add(cuerpo);
      const sign = textSign(t.name);
      sign.scale.multiplyScalar(0.7);
      sign.position.y = t.heightM + 0.45;
      rig.add(sign);
      this.root.add(rig);
      // Far off, the figure merged in one draw call (figura-lejana.ts, T17).
      this.far.push({ f: new FarFigure(fig.root, rig), rig });
      return { who: t, actor: { rig, fig }, key: "", path: [], i: 0, face: 0, stride: 0, lent: false, cuerpo, cerca: false };
    };
    for (const t of people) {
      const w = make(t);
      this.walkers.push(w);
      // At the start of the game each is already where her shift puts her.
      const where = whereAt(this.shiftOf(t), hour, this.areaAt(w));
      const spot = this.spotOf(w, where);
      w.key = this.keyOf(where);
      if (spot.via) w.via = spot.via;
      if (spot.then) w.out = spot.then;
      w.actor.rig.position.set(spot.x, spot.y, spot.z);
      w.actor.rig.rotation.y = spot.face;
    }
  }

  private keyOf(w: Whereabouts): string {
    return w.kind === "puesto" ? `puesto:${w.post}` : w.kind === "area" ? `area:${w.area}` : w.kind;
  }

  /** Her area of the rotation at each hour (D45), if any. */
  private areaAt(w: Walker): ((h: number) => string | undefined) | undefined {
    const f = this.areaOf;
    return f && ((h) => f(w.who, h));
  }

  /** A place of a human floor (an area of the rotation, the restaurant) as a spot: by its floor's entrance (its sphere's door, T51). */
  private sitioSpot(sit: SitioPuesto, piso: string): { x: number; y: number; z: number; face: number; via?: string; then?: readonly { x: number; y: number; z: number }[] } | undefined {
    const st = this.L.hollow.entradas.find((q) => q.area === piso);
    if (!st) return undefined;
    return { ...sit.spot, face: sit.yaw, via: st.point, then: sit.via ?? [] };
  }

  /** Where a trainer stands for these whereabouts (each her own spot at the gym and the crossroads; on the glacier, the camp). */
  private spotOf(w: Walker, where: Whereabouts): { x: number; y: number; z: number; face: number; via?: string; then?: readonly { x: number; y: number; z: number }[] } {
    const n = this.walkers.indexOf(w);
    const k = this.L.k;
    if (where.kind === "puesto") {
      const s = this.stages.get(where.post);
      if (s) return { ...s.trainer, via: s.door, then: s.trainerVia };
    }
    if (w.who.base === "glaciar") {
      const c = this.L.graph.points.find((q) => q.id === "glaciar:campamento")!;
      const a = (n / Math.max(1, this.walkers.length)) * Math.PI * 2 + (where.kind === "gimnasio" ? 0.4 : 0);
      return { x: c.x + Math.cos(a) * 3 * k, y: c.y, z: c.z + Math.sin(a) * 3 * k, face: a + Math.PI, via: c.id };
    }
    if (where.kind === "area") {
      const sit = this.areaSpot?.(w.who.id, where.area as AreaRotacion);
      const sp = sit && this.sitioSpot(sit, AREAS_NAVE[where.area as AreaRotacion].piso);
      if (sp) return sp;
    }
    if (where.kind === "gimnasio" || where.kind === "area") {
      const p = this.L.graph.points.find((q) => q.id === "entrenamiento:gimnasio:dentro")!;
      return { x: p.x + 1.5 * k, y: p.y, z: p.z - 2.5 * k + (n % 8) * 1.0 * k, face: Math.PI / 2, via: p.id };
    }
    // Off shift (lunch, rest) they are at the campus restaurant, inside the mountain (montana-hueca.md): D46, at their seat.
    const seat = this.comedorSpot?.(w.who.id);
    const sp = seat && this.sitioSpot(seat, COMEDOR_NAVE.piso);
    if (sp) return sp;
    const c = this.L.graph.points.find((q) => q.id === "entrenamiento:restaurante:dentro") ?? this.L.graph.points.find((q) => q.id === "entrenamiento:cruce")!;
    const a = (n / Math.max(1, this.walkers.length)) * Math.PI * 2;
    return { x: c.x + Math.cos(a) * 2.2, y: c.y, z: c.z + Math.sin(a) * 2.2, face: a + Math.PI, via: c.id };
  }

  /** Board hours of the walk from where she is (or is going), or from place `from`, to `to`. */
  private walkHours(w: Walker, to: Whereabouts, from?: Whereabouts): number {
    const key = this.keyOf(to);
    if (from) {
      const memo = `${w.who.id}|${this.keyOf(from)}|${key}`;
      let m = this.metres.get(memo);
      if (m === undefined) {
        const a = this.spotOf(w, from);
        m = this.pathMetres({ x: a.x, z: a.z }, a.via, a.then, this.spotOf(w, to));
        this.metres.set(memo, m);
      }
      return (m / WALK_MS) * BOARD_HOURS_PER_REAL_S;
    }
    if (key === w.key) return w.i >= w.path.length ? 0 : this.etaS(w.who.id) * BOARD_HOURS_PER_REAL_S;
    const memo = `${w.who.id}|${w.key}|${key}`;
    const settled = w.i >= w.path.length;
    let m = settled ? this.metres.get(memo) : undefined;
    if (m === undefined) {
      const here = w.actor.rig.position;
      const from = w.via ?? nearestPoint(this.L.graph, { x: here.x, y: here.y, z: here.z })?.id;
      m = this.pathMetres({ x: here.x, z: here.z }, from, w.out, this.spotOf(w, to));
      if (settled) this.metres.set(memo, m);
    }
    return (m / WALK_MS) * BOARD_HOURS_PER_REAL_S;
  }

  /** Metres from `p` (reached from way point `via` by the waypoints `out`) along the paths to `spot`. */
  private pathMetres(p: { x: number; z: number }, via: string | undefined, out: readonly { x: number; z: number }[] | undefined, spot: { x: number; z: number; via?: string; then?: readonly { x: number; z: number }[] }): number {
    const way = via && spot.via ? shortestWay(this.L.graph, via, spot.via) : undefined;
    const pts: { x: number; z: number; fly?: boolean }[] = [...[...(out ?? [])].reverse(), ...this.stepsOf(way ?? []), ...(spot.then ?? []), spot];
    let m = 0;
    for (const q of pts) {
      // Flown metres count as the walk they save (flying is faster).
      m += Math.hypot(q.x - p.x, q.z - p.z) * (q.fly ? WALK_MS / FLY_MS : 1);
      p = q;
    }
    return m;
  }

  /** Each frame: who goes where at this board hour, and a step along the way. */
  /** Set by `jumped()`: the next update puts each trainer where her day puts her. */
  private settle = false;
  /** The board clock jumped ahead: the trainers do not walk the hours that passed. */
  jumped(): void {
    this.settle = true;
  }

  /**
   * Each trainer jointed near the camera, merged far (T17: some twenty draw calls each → one); and only those in the
   * place drawn (`shown`: inside the hall or out on the islands), never one behind the mountain's walls.
   */
  lod(cam: THREE.Vector3, shown: (x: number, z: number, y: number) => boolean): void {
    for (const { f, rig } of this.far) {
      rig.getWorldPosition(farAt);
      rig.visible = shown(farAt.x, farAt.z, farAt.y);
      if (rig.visible) f.update(cam, farAt);
    }
    // T85: las más cercanas de las que vuelan toman su forma (las demás, su figura de siempre).
    const vuelan = this.walkers
      .filter((w) => !w.lent && w.actor.rig.visible && !!w.path[w.i]?.fly)
      .map((w) => ({ w, d: w.actor.rig.getWorldPosition(farAt).distanceTo(cam) }))
      .filter((x) => x.d < FORMA_CERCA_M)
      .sort((a, b) => a.d - b.d)
      .slice(0, FORMAS_A_LA_VEZ);
    for (const w of this.walkers) w.cerca = vuelan.some((x) => x.w === w);
  }

  /** T85: her own form (a winged one, always the same: `formaPropia`), made the first time she takes it. */
  private formaDe(w: Walker): FormaFigura {
    if (!w.forma) {
      const t = w.who;
      const own = namedLook(t.name);
      const rasgos = own ? rasgosDeLook(t.id, own) : { id: t.id, pelo: t.hair, piel: t.skin, ojos: 0x2a1c12, ropa: t.clothes, peloLargo: t.longHair };
      w.forma = new FormaFigura(w.actor.rig, w.cuerpo, rasgos);
    }
    return w.forma;
  }

  /** T85: the form trainer `id` flies in (her own), for the journeys and the tests. */
  formaPropia(id: string): string | undefined {
    return formaPropia(id, FORMAS_ALADAS);
  }

  /** T85: the form she has now (`humana` = her own figure). */
  formaAhora(id: string): string {
    return this.walkers.find((q) => q.who.id === id)?.forma?.forma ?? HUMANA;
  }

  update(dt: number, hour: number): void {
    for (const w of this.walkers) {
      if (w.lent) continue;
      // She sets off early enough to be at her next place when it starts.
      // After a jump of the clock where she stood is not where she is coming from (an afternoon post is not the next
      // morning's): her day decides alone, or a trainer who skips lunch would keep her afternoon post all morning.
      const at = !this.settle && w.i >= w.path.length ? this.placeOf(w) : undefined;
      // Nor are her walks measured from there: halfway to lunch (an eta of hours along the way she was going), the
      // next morning's post looked too far and she settled at her midday post instead, so post 4 waited for
      // Lizmibet all morning (PX-46 on CI run 46326076325). After a jump they start where her day puts her now.
      const fromNow = this.settle ? whereAt(this.shiftOf(w.who), hour, this.areaAt(w)) : undefined;
      const where = leaveFor(this.shiftOf(w.who), hour, at, (to, from) => this.walkHours(w, to, from ?? fromNow), this.areaAt(w));
      const key = this.keyOf(where);
      if (key !== w.key) {
        w.key = key;
        const spot = this.spotOf(w, where);
        const from = w.via ?? nearestPoint(this.L.graph, { x: w.actor.rig.position.x, y: w.actor.rig.position.y, z: w.actor.rig.position.z })?.id;
        const way = from && spot.via ? shortestWay(this.L.graph, from, spot.via) : undefined;
        if (spot.via) w.via = spot.via;
        // Out the way she came in (her post's waypoints backwards), along the paths, then in to the new place.
        const out = [...(w.out ?? [])].reverse();
        w.path = [...out, ...this.stepsOf(way ?? []), ...(spot.then ?? []), { x: spot.x, y: spot.y, z: spot.z }];
        w.out = spot.then;
        w.i = 0;
        w.face = spot.face;
      }
      if (this.settle) {
        // The clock jumped (a night's sleep, a test's hour): she is where her day puts her now.
        const end = w.path[w.path.length - 1];
        if (end) w.actor.rig.position.set(end.x, end.y, end.z);
        w.i = w.path.length;
      }
      this.step(w, dt);
      w.actor.fig.update(dt);
    }
    this.settle = false;
  }

  /** Where she stands now, as whereabouts (from her key). */
  private placeOf(w: Walker): Whereabouts {
    return w.key.startsWith("puesto:") ? { kind: "puesto", post: Number(w.key.slice(7)) } : w.key.startsWith("area:") ? { kind: "area", area: w.key.slice(5) } : w.key === "gimnasio" ? { kind: "gimnasio" } : { kind: "cruce" };
  }

  private step(w: Walker, dt: number): void {
    const rig = w.actor.rig;
    const target = w.path[w.i];
    // T85: in the air (near the camera) in her own winged form; on her feet, her own figure.
    const forma = target?.fly && w.cerca ? formaPropia(w.who.id, FORMAS_ALADAS) : undefined;
    if (forma) this.formaDe(w).poner(forma);
    else w.forma?.poner(HUMANA);
    if (!target) {
      w.actor.fig.walk(w.stride, 0);
      rig.rotation.y = w.face;
      return;
    }
    const dx = target.x - rig.position.x;
    const dz = target.z - rig.position.z;
    const d = Math.hypot(dx, dz);
    if (target.fly) {
      // Flying: straight to the next station, up or down too, laid along her way.
      const dy = target.y - rig.position.y;
      const d3 = Math.hypot(dx, dy, dz);
      const go = FLY_MS * dt;
      if (d3 <= go) {
        rig.position.set(target.x, target.y, target.z);
        w.i++;
      } else {
        rig.position.x += (dx / d3) * go;
        rig.position.y += (dy / d3) * go;
        rig.position.z += (dz / d3) * go;
        if (d > 0.01) rig.rotation.y = Math.atan2(dx, dz);
      }
      w.stride += dt * 6;
      if (forma) w.forma!.update(dt, w.who.heightM, { en: "aire", vuela: true, rapidezMs: FLY_MS });
      // (The 2's ship is full of water: there they swim, and in its bubbles of air they fly.)
      else if (this.enAgua?.(rig.position.x, rig.position.y + 0.8, rig.position.z)) w.actor.fig.bucea(w.stride, true, { climb: Math.atan2(dy, Math.max(d, 1e-6)), superhero: true });
      else w.actor.fig.fly(w.stride / 6, { adelante: d / Math.max(d3, 1e-6), lado: 0 }, true);
      return;
    }
    const go = WALK_MS * dt;
    if (d <= go) {
      rig.position.set(target.x, target.y, target.z);
      w.i++;
    } else {
      rig.position.x += (dx / d) * go;
      rig.position.z += (dz / d) * go;
      rig.position.y += (target.y - rig.position.y) * Math.min(1, go / Math.max(d, 1e-6));
      rig.rotation.y = Math.atan2(dx, dz);
    }
    // D47: running (a sprint's cadence: the stride does not follow the fiction's speed).
    w.stride += dt * 14;
    w.actor.fig.run(w.stride);
  }

  /** Whether trainer `id` is standing at post `post` now (not on her way). */
  atPost(id: string, post: number): boolean {
    const w = this.walkers.find((q) => q.who.id === id);
    return !!w && w.key === `puesto:${post}` && w.i >= w.path.length;
  }

  /** Seconds left of her walk to where she is going. */
  etaS(id: string): number {
    const w = this.walkers.find((q) => q.who.id === id);
    if (!w) return 0;
    let d = 0;
    let p = w.actor.rig.position.clone();
    for (let i = w.i; i < w.path.length; i++) {
      const q = w.path[i]!;
      d += Math.hypot(q.x - p.x, q.z - p.z) * (q.fly ? WALK_MS / FLY_MS : 1);
      p = new THREE.Vector3(q.x, q.y, q.z);
    }
    return d / WALK_MS;
  }

  /** Whether she is lent now (to a challenge's stage, or to the class over the sea: s3-clase.ts). */
  isLent(id: string): boolean {
    return !!this.walkers.find((q) => q.who.id === id)?.lent;
  }

  /** Lend a trainer to a challenge's stage (it moves her) and take her back after. */
  lend(id: string, on: boolean): Actor | undefined {
    const w = this.walkers.find((q) => q.who.id === id);
    if (!w) return undefined;
    w.lent = on;
    // Lent, she is moved as her own figure (the stage and the class pose it).
    w.forma?.poner(HUMANA);
    return w.actor;
  }

  /** Where each is now (the journeys and the map's «Personajes» read it), and whether she is flying. */
  positions(): { id: string; x: number; y: number; z: number; key: string; there: boolean; flying: boolean }[] {
    return this.walkers.map((w) => ({ id: w.who.id, x: w.actor.rig.position.x, y: w.actor.rig.position.y, z: w.actor.rig.position.z, key: w.key, there: w.i >= w.path.length, flying: !!w.path[w.i]?.fly && !w.lent }));
  }
}
