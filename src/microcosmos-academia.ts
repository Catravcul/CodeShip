import * as THREE from "three";
import { placeAt, type Body } from "@modules/aerial-sanctuary/domain/walk";
import { FreeWalk } from "@modules/aerial-sanctuary/application/free-walk";
import { ARBOLES, type Arbol, type Cosa, type Edificio, type Muro } from "@modules/microcosmos/data/academia";
import { ACADEMIA, MICROS } from "@modules/microcosmos/data/microcosmos";

export { MICROS };
import type { MicroDatos } from "@modules/microcosmos/data/tipos";
import { PASOS_DIALOGO } from "@modules/microcosmos/data/retos-academia";
import { academiaWorld, estaEn, K, lugar, ruta, stairRects, usarMicrocosmos, zonaAt, zonaLabel } from "@modules/microcosmos/application/mundo";
import { Batch, doric, drawThing, drawWall, M, roofOf } from "./adapters/three/academia-art";
import { abiertos, acabada, avanzar, START, type EstadoHistoria } from "@modules/microcosmos/domain/historia";
import { ageAt, lineAt, papelPorEdad, spanOf, tallaPorEdad, tramoAt, type Papel, type Quehacer, type Vida } from "@modules/microcosmos/domain/vida";
import { procedureReto, type Reto } from "@modules/sanctuary-one/application/challenges";
import type { Procedure, Reward } from "@modules/sanctuary-one/data/retos";
import { S1_DAY_REAL_S } from "@modules/sanctuary-one/domain/motion";
import { greekOutfit } from "@modules/sanctuary-one/domain/ropa";
import { ChoreRun } from "@modules/chores/domain/chore";
import type { Answer } from "@modules/mind-duel/domain/exercise";
import { CubeFigure } from "./adapters/three/interior/figure";
import { figuraJugadora, lookJugadora } from "./adapters/three/jugadora";
import { textSign } from "./adapters/three/interior/sign";
import { motion } from "./adapters/three/interior/step-show";
import { DayNight } from "./adapters/three/day-night";
import { sheetLens } from "./adapters/three/interior/reto-focus";
import { sheetBand } from "./ui/sheet-band";
import "./ui/microcosmos.css";
import type { MotionId } from "@modules/sanctuary-one/data/animaciones";
import { poseOnFoot } from "./adapters/three/walk-look";
import type { Walker } from "./adapters/input/walker";
import type { DuelView, SessionText } from "./ui/duel-view";
import { GamePad } from "./ui/game-pad";
import { gearMoves, showMarcha } from "./ui/gear-pad";
import type { PadGrimorio } from "./ui/spell-pad-model";
import { Marchas, type MedioMarcha } from "@modules/aerial-sanctuary/domain/gears";
import { RootMenu } from "./ui/root-menu";
import { ICON } from "./ui/icons";
import { retoButton } from "./ui/interaction";
import { GuideArrow, GuideWindow, planLabel, planRect } from "./ui/mission-guide";
import { GuideBeacon } from "./adapters/three/guide-beacon";
import { cornerHud } from "./ui/corner-hud";
import { stepStates } from "@modules/missions/domain/guia";
import { portalReach, type PortalReach } from "@modules/microcosmos/domain/portal";
import { mapaMicrocosmos, sitioEn, type SitioMapa } from "@modules/microcosmos/application/mapa";
import { AreasWindow } from "./ui/areas-window";
import { settings } from "./ui/settings-store";

/**
 * The first microcosm (docs/design/microcosmos.md): Plato's Academy on a summer day of 360 a. C., entered from the
 * simulation machine of sanctuary 1's assembly room. Loaded on demand (a chunk of its own) and disposed of on the way
 * out, so sanctuary 1 pays nothing for it while she is not inside. The place is drawn and walked at `K` times its real
 * size (application/mundo.ts): its insect-humans, she among them, are half its scale.
 */
export interface MicroHost {
  readonly root: HTMLElement;
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly walker: Walker;
  readonly duel: DuelView;
  readonly sheet: SessionText;
  /** Her reward for a challenge (the needs she keeps in sanctuary 1); the message to show. */
  reward(r: Reward): string;
  /** Back to the machine in sanctuary 1 (through the portal). */
  exit(): void;
  /** The settings (the pad's home button, as in sanctuary 1). */
  openSettings(): void;
  /** Into another microcosm from this one (Plato's mind, the Republic), if the host can. */
  enter?(id: string): void;
  /** Berón 2026-12-16 («los controles son globales»): her grimorio, the sanctuary's, on the pad here too. */
  readonly grimorio?: PadGrimorio;
}

/** The microcosm open now (data/tipos.ts): set by the scene on entering. */
let D: MicroDatos = ACADEMIA;

const WALK_MS = 2.2;
const SWIM_MS = 1.6;
const EYE_M = 1.45;
const PEOPLE_MS = 1.4;
/** Walking slowly along a walk. */
const STROLL_MS = 0.7;

interface Gente {
  readonly id: string;
  readonly f: CubeFigure;
  readonly g: THREE.Group;
  sign: THREE.Sprite;
  name: string;
  papel: Papel;
  /** A line of the insects' pace (the families), or undefined for the named people of the story. */
  vida?: Vida;
  /** Their place now (a layout place id) and what they do there. */
  at: string;
  what: Quehacer;
  /** Their block's start (to see when it changes). */
  block: number;
  way?: THREE.Vector3[];
  s: number;
  wait: number;
  stride: number;
  /** Where round the place they stand (a fixed offset each). */
  readonly off: { x: number; z: number };
  /** Strolling: the next point round the place. */
  stroll?: THREE.Vector3;
  readonly seed: number;
  readonly feminine: boolean;
  readonly robe: number;
  /** A family's role once grown (the Republic's classes; the Academy's are «joven»). */
  adulto?: Papel;
}

const roman = (n: number) => ["", "", " II", " III", " IV", " V", " VI", " VII", " VIII", " IX", " X"][n] ?? ` ${n}`;
const hash = (i: number, k: number) => {
  let h = 2166136261;
  for (const c of `${i}:${k}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967296;
};
const TRAIN = ["uchikomi", "derribo", "golpear", "sombra", "salto"] as const;

/**
 * The Mapa («−», Berón 2026-12-16: «los controles son globales»): the common window (ui/areas-window.ts), one per host
 * root (it has no dispose: a scene is made on each entry), showing the places of the microcosm open now.
 */
let activa: AcademiaMicro | undefined;
const ventanas = new WeakMap<HTMLElement, AreasWindow>();
function ventanaMapa(root: HTMLElement): AreasWindow {
  let w = ventanas.get(root);
  if (!w) {
    w = new AreasWindow(root, {
      here: () => "santuario-1",
      map: () => activa?.mapa.map,
      get whole() {
        return activa?.datos.nombre ?? "El microcosmos";
      },
      view: { yaw: 0.6, elevation: 0.9, zoom: 1 },
      at: () => activa?.dondeEsta(),
      go: (n) => activa?.ir(n.id),
      empty: "Este microcosmos no tiene sitios en el mapa.",
    });
    ventanas.set(root, w);
  }
  return w;
}

export class AcademiaMicro {
  readonly scene = new THREE.Scene();
  /** Her walk world: built in the constructor, once her microcosm is set (a field initialiser ran before it). */
  private readonly world: ReturnType<typeof academiaWorld>;
  private readonly walk: FreeWalk;
  private body: Body;
  private yaw = Math.PI;
  private pitch = -0.1;
  private thirdPerson = true;
  private readonly avatar = figuraJugadora(0.92);
  private readonly rig = new THREE.Group();
  private readonly dayNight: DayNight;
  /** The microcosm's clock: hours since the visit began (the hour of day is D.FECHA.startHour + this). */
  private clockH = 0;
  private readonly people: Gente[] = [];
  private readonly roofs: { e: Edificio; mesh: THREE.Mesh }[] = [];
  private readonly flames: THREE.Mesh[] = [];
  private readonly cart = new THREE.Group();
  private cartS = 0;
  private cartDir = 1;
  private cartWait = 0;
  private riding = false;
  private story: EstadoHistoria = START;
  private readonly ui = document.createElement("div");
  private readonly whereEl: HTMLElement;
  private readonly missionEl: HTMLElement;
  private readonly toastEl: HTMLElement;
  private toastFor = 0;
  private challenge?: Reto;
  /** The open challenge's stage: who is with her, the camera's orbit round them, the step she last solved. */
  private stage?: { partner?: Gente; cx: number; cy: number; cz: number; yaw: number; pitch: number; dist: number; step: number; her: readonly MotionId[]; them: readonly MotionId[]; lensKey: string };
  private frameNo = 0;
  /** The third-person camera's distance (a pinch, the wheel; Berón 2026-11-24: «no había zoom»). */
  private camDist = 4.2;
  private readonly portal = new THREE.Group();
  private bornAt = 0;
  /** How close she is to the portal (domain/portal.ts): «cerca» offers the way back, «dentro» takes her. */
  private nearPortal: PortalReach;
  private readonly beacon = new GuideBeacon();
  private readonly arrow: GuideArrow;
  private readonly cardEl: HTMLElement;
  private cardFor = 0;
  private readonly missions: GuideWindow;
  /** Who she is talking with (they keep still and gesture). */
  private talking?: Gente;
  private offered = "";
  private readonly pad: ReturnType<typeof GamePad.use>;
  private disposed = false;
  readonly datos: MicroDatos;
  /** Its places for the Mapa (application/mapa.ts), each with where to go. */
  readonly mapa: ReturnType<typeof mapaMicrocosmos>;
  /** «Ir» by the real way (Viaje): the place the beam and the arrow point at until she gets there. */
  private destino?: SitioMapa;
  /** Her story here lived to its end. */
  get terminada(): boolean {
    return this.story.step >= D.HISTORIA.length;
  }

  constructor(private readonly host: MicroHost, datos: MicroDatos = ACADEMIA) {
    D = datos;
    usarMicrocosmos(datos);
    this.world = academiaWorld(true, datos);
    this.datos = datos;
    this.mapa = mapaMicrocosmos(datos);
    const s = this.scene;
    s.background = new THREE.Color(D.CIELO);
    s.fog = new THREE.Fog(D.CIELO, 300, 1400);
    const hemi = new THREE.HemisphereLight(0xfff4e0, 0x8a7a5a, 1.3);
    const sun = new THREE.DirectionalLight(0xfff2d8, 1.6);
    sun.position.set(-200, 300, 120);
    s.add(hemi, sun);
    this.dayNight = new DayNight(s, hemi, sun);
    this.build();
    this.buildPeople();
    this.rig.add(this.avatar.root);
    s.add(this.rig);
    // She arrives at the road's end, by the cart, facing the Academy (the story's first step).
    const start = { x: (D.CARRO.from.x - 3) * K, z: (D.CARRO.from.z - 2) * K };
    this.body = placeAt(this.world, start.x, 0.01, start.z)!;
    this.walk = new FreeWalk(() => this.world, { walk: WALK_MS, swim: SWIM_MS }, this.yaw);
    this.ui.className = "cab-ui micro-ui";
    this.ui.innerHTML = `<div class="cab-where"></div><div class="cab-where micro-mision" style="color:#ffe2a8"></div><div class="cab-toast" role="status" style="top:calc(172px + env(safe-area-inset-top))"></div>`;
    host.root.appendChild(this.ui);
    this.whereEl = this.ui.children[0] as HTMLElement;
    this.missionEl = this.ui.children[1] as HTMLElement;
    this.toastEl = this.ui.children[2] as HTMLElement;
    // The corner: where-line and her needs (those of sanctuary 1, where the rewards go).
    // The current step goes under them, in the same corner.
    cornerHud(this.whereEl).appendChild(this.missionEl);
    this.missionLine();
    // Where to go: an arrow and the distance (the step's place also has a beam of light over it). Shared by every
    // sanctuary's missions (ui/mission-guide.ts).
    this.arrow = new GuideArrow(this.ui);
    // The story in pictures: a card for each step reached.
    this.cardEl = document.createElement("div");
    this.cardEl.className = "micro-card";
    this.ui.appendChild(this.cardEl);
    this.missions = new GuideWindow(host.root, { bodyClass: "in-missions" });
    this.pad = GamePad.use(host.root, this, {
      zoom: (dir) => host.walker.holdZoom(dir),
      plus: { label: "Misiones", open: () => this.openMissions() },
      // The Mapa: the microcosm's places, «Ir» to each (Berón 2026-12-16: «los controles son globales»).
      areas: () => this.openMapa(),
      view: () => (this.thirdPerson = !this.thirdPerson),
      // Settings, as in sanctuary 1 (Berón 2026-11-24: «el botón de ajustes… me ha enviado de vuelta»); the way out is
      // the portal.
      home: () => host.openSettings(),
      paused: () => !!this.challenge,
      ...(host.grimorio ? { grimorio: host.grimorio } : {}),
      moves: [
        { letter: "X", label: "Trepar", key: "KeyC", run: () => this.walk.startClimb(this.body, this.yaw) || this.say("Nada que trepar delante", 2) },
        { letter: "A", label: "Saltar", key: "Space", run: () => { const mv = host.walker.move(); this.walk.startJump(this.body, mv.forward !== 0 || mv.right !== 0, this.corre()); } },
        // Berón 2026-12-16 («los controles son globales»): L and R, the gears of the sanctuaries (walking, running ×1…,
        // swimming, the crawl), instead of B «Correr».
        ...gearMoves((dir) => this.marcha(dir)),
      ],
    });
    this.verMarcha();
    this.say(D.LLEGADA, 7);
    this.showCard(0);
  }

  /** The gears on foot and in the water (domain/gears.ts `Marchas`), as in the sanctuaries. */
  private readonly marchas = new Marchas();
  private medio(): MedioMarcha {
    return this.body.motion === "agua" ? "agua" : "suelo";
  }
  private corre(): boolean {
    return this.marchas.corre(this.medio());
  }
  private marcha(dir: 1 | -1): void {
    const m = this.medio();
    if (!this.marchas.shift(m, dir)) return;
    if (m === "agua") this.walk.swimGear = this.marchas.gear("agua");
    else this.walk.gear = this.marchas.gear("suelo");
    this.say(`Marcha «${this.marchas.etiqueta(m)}»`, 2);
    this.verMarcha();
  }
  private verMarcha(): void {
    const m = this.medio();
    showMarcha(this.pad, (t) => this.host.walker.moveTag(t), this.marchas.etiqueta(m), m === "agua" ? "nado" : "paso");
  }

  private say(text: string, seconds = 4): void {
    this.toastEl.textContent = text;
    this.toastEl.classList.add("on");
    this.toastFor = seconds;
  }

  // --- The place -------------------------------------------------------------------------------------------------
  private build(): void {
    const s = this.scene;
    const lambert = new THREE.MeshLambertMaterial({ vertexColors: true });
    const ground = new Batch();
    // The plain round the district, then its ground: earth, the Dromos's beaten road, the grove's grass, the track's sand.
    ground.box(-D.HALF * 4 * K, -0.3 * K, -D.HALF * 4 * K, D.HALF * 4 * K, -0.02 * K, D.HALF * 4 * K, D.SUELO.llanura);
    ground.box(-D.HALF * K, -0.02 * K, -D.HALF * K, D.HALF * K, 0, D.HALF * K, D.SUELO.distrito);
    for (const l of D.LUGARES_ABIERTOS) ground.box(l.x0 * K, 0, l.z0 * K, l.x1 * K, 0.01 * K, l.z1 * K, l.ground);
    // The road goes on out of the district (the Dromos, to the city).
    const c = D.CAMINO;
    if (c) ground.box(c.x0 * K, 0, c.z0 * K, c.x1 * K, 0.01 * K, c.z1 * K, c.ground);
    for (const p of D.PUENTES) ground.box(p.x0 * K, 0, p.z0 * K, p.x1 * K, 0.15 * K, p.z1 * K, 0x8a6a42);
    s.add(ground.mesh(lambert)!);

    const stone = new Batch();
    for (const m of D.PERIBOLO_MUROS) drawWall(stone, m, 0, 0xcfc2a4, K, false);
    for (const e of D.EDIFICIOS) {
      // Its plinth (the krepis) and its steps.
      stone.box(e.x0 * K, 0, e.z0 * K, e.x1 * K, e.floor * K, e.z1 * K, 0xd8ccb2);
      for (const st of e.stairs ?? []) for (const r of stairRects(e, st)) stone.box(r.x0 * K, 0, r.z0 * K, r.x1 * K, r.y * K, r.z1 * K, 0xe2d8c2);
      // Its floor: the rooms paved (a pebble mosaic in the andron), the courts of sand or beaten earth.
      stone.box(e.x0 * K, e.floor * K, e.z0 * K, e.x1 * K, e.floor * K + 0.01 * K, e.z1 * K, e.thatch ? 0x9a8a62 : 0xcfc4ae);
      for (const r of e.rooms) if (r.id === "casa-andron") stone.box(r.x0 * K + 0.3 * K, e.floor * K + 0.01 * K, r.z0 * K + 0.3 * K, r.x1 * K - 0.3 * K, e.floor * K + 0.02 * K, r.z1 * K - 0.3 * K, 0x2a3a4a);
      for (const c of e.courts ?? []) stone.box(c.x0 * K, e.floor * K, c.z0 * K, c.x1 * K, e.floor * K + 0.02 * K, c.z1 * K, e.id === "palestra" || e.id === "gimnasio" ? D.SUELO.patio : 0xb8a888);
      for (const m of e.walls) drawWall(stone, m, e.floor, e.thatch ? 0xb59a74 : e.color, K, !!e.painted);
      for (const c of e.things) drawThing(stone, c, e.floor, K);
      for (const c of e.columns ?? []) doric(stone, c.x * K, e.floor * K, c.z * K, c.h * K, c.d * K);
      this.roofs.push({ e, mesh: roofOf(e, K, e.thatch) });
    }
    for (const c of [...D.ALTARES, ...D.COSAS_FUERA]) drawThing(stone, c, 0, K);
    // The fountain: a stone basin with its spout on a pillar.
    for (const a of D.AGUAS)
      if (a.basin) {
        stone.box(a.x0 * K, 0, a.z0 * K, a.x1 * K, 0.8 * K, a.z1 * K, 0xcfc8b8);
        stone.box(((a.x0 + a.x1) / 2 - 0.3) * K, 0, (a.z0 - 0.5) * K, ((a.x0 + a.x1) / 2 + 0.3) * K, 1.8 * K, a.z0 * K, 0xe8e2d4);
        stone.add(new THREE.SphereGeometry(0.15 * K, 8, 6), 0xb87338, M(((a.x0 + a.x1) / 2) * K, 1.4 * K, (a.z0 + 0.05) * K));
      }
    s.add(stone.mesh(lambert)!);
    for (const r of this.roofs) s.add(r.mesh);

    // Water: the channel and the fountain.
    const water = new Batch();
    for (const a of D.AGUAS) {
      const e = a.basin ? 0.1 * K : 0;
      const top = a.basin ? 0.7 : -0.05;
      water.box(a.x0 * K + e, (top - a.depth) * K, a.z0 * K + e, a.x1 * K - e, top * K, a.z1 * K - e, 0x3f86a8);
    }
    s.add(water.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.75 }))!);

    // The trees: two instanced meshes (trunk, crown) per kind.
    const all = D.trees();
    const byKind = new Map<Arbol, typeof all>();
    for (const t of all) byKind.set(t.kind, [...(byKind.get(t.kind) ?? []), t]);
    const CROWN: Record<Arbol, number> = { olivo: 0x7d8f62, platano: 0x4f7a3a, olmo: 0x55703a, alamo: 0x9fb38a, higuera: 0x5f8a3a };
    for (const [kind, list] of byKind) {
      const a = ARBOLES[kind];
      const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.7, 1, 7), new THREE.MeshLambertMaterial({ color: kind === "alamo" || kind === "platano" ? 0xbfb8a8 : 0x6a5a44 }), list.length);
      const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: CROWN[kind] }), list.length);
      list.forEach((t, i) => {
        const h = a.h * t.s * K;
        const r = a.crown * t.s * K;
        const tr = kind === "platano" ? 0.5 : kind === "olivo" ? 0.25 : 0.3;
        trunk.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(t.x * K, (h - r) / 2, t.z * K), new THREE.Quaternion(), new THREE.Vector3(tr * K, h - r, tr * K)));
        const tall = kind === "alamo" ? 1.8 : kind === "olivo" ? 0.7 : 1;
        crown.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(t.x * K, h - r * tall * 0.6, t.z * K), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.x), new THREE.Vector3(r, r * tall, r)));
      });
      s.add(trunk, crown);
    }

    // The landmark's fire, and the background: Kolonos, the walls and the Acropolis.
    for (const prom of D.ALTARES.filter((a) => a.fire)) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.35 * K, 0.9 * K, 8), new THREE.MeshBasicMaterial({ color: 0xffa23a }));
    flame.position.set(prom.x * K, (prom.h + 0.45) * K, prom.z * K);
    this.flames.push(flame);
    s.add(flame);
    }
    const back = new Batch();
    for (const f of D.FONDO) {
      if (f.kind === "colina") back.add(new THREE.SphereGeometry(f.r * K, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x8a8a5a, new THREE.Matrix4().compose(new THREE.Vector3(f.x * K, 0, f.z * K), new THREE.Quaternion(), new THREE.Vector3(1, f.h / f.r, 1)));
      if (f.kind === "murallas") {
        back.box((f.x - f.r) * K, 0, (f.z - 4) * K, (f.x - 22) * K, f.h * K, (f.z + 4) * K, 0xc8b898);
        back.box((f.x + 22) * K, 0, (f.z - 4) * K, (f.x + f.r) * K, f.h * K, (f.z + 4) * K, 0xc8b898);
        back.box((f.x - 22) * K, 0, (f.z - 6) * K, (f.x - 12) * K, (f.h + 4) * K, (f.z + 6) * K, 0xc8b898);
        back.box((f.x + 12) * K, 0, (f.z - 6) * K, (f.x + 22) * K, (f.h + 4) * K, (f.z + 6) * K, 0xc8b898);
      }
      if (f.kind === "acropolis") {
        back.add(new THREE.CylinderGeometry(f.r * 0.8 * K, f.r * K, f.h * K, 16), 0xa89a78, M(f.x * K, (f.h / 2) * K, f.z * K));
        back.box((f.x - 35) * K, f.h * K, (f.z - 15) * K, (f.x + 35) * K, (f.h + 16) * K, (f.z + 15) * K, 0xf0ece0);
        back.add(new THREE.ConeGeometry(42 * K, 6 * K, 4), 0xe8e2d4, new THREE.Matrix4().compose(new THREE.Vector3(f.x * K, (f.h + 19) * K, f.z * K), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4), new THREE.Vector3(1, 1, 0.45)));
      }
    }
    s.add(back.mesh(lambert)!);

    // The cart and its donkey.
    const cb = new Batch();
    cb.box(-0.7 * K, 0.55 * K, -1.1 * K, 0.7 * K, 0.75 * K, 1.1 * K, 0x8a6a42);
    for (const sx of [-1, 1]) cb.add(new THREE.CylinderGeometry(0.5 * K, 0.5 * K, 0.1 * K, 14), 0x5a4a32, new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(sx * 0.78 * K, 0.5 * K, 0));
    cb.box(-0.06 * K, 0.6 * K, -2.6 * K, 0.06 * K, 0.7 * K, -1.1 * K, 0x6a5a40);
    cb.box(-0.25 * K, 0.7 * K, -3.6 * K, 0.25 * K, 1.2 * K, -2.4 * K, 0x8a8478);
    cb.box(-0.12 * K, 1.0 * K, -4.1 * K, 0.12 * K, 1.35 * K, -3.5 * K, 0x8a8478);
    for (const [lx, lz] of [[-0.18, -3.5], [0.18, -3.5], [-0.18, -2.5], [0.18, -2.5]] as const) cb.box((lx - 0.05) * K, 0, (lz - 0.05) * K, (lx + 0.05) * K, 0.7 * K, (lz + 0.05) * K, 0x7a746a);
    this.cart.add(cb.mesh(lambert)!);
    s.add(this.cart);
    this.buildPortal();
    this.buildBeacon();
  }

  /**
   * The portal back (Cold Sanctuary's GalaxyPortal): a black hole with its glowing accretion disc and two spiral arms of
   * blue and violet stars, turning slowly, standing by the road's end. Walking into it takes her back.
   */
  private buildPortal(): void {
    const r = D.PORTAL.r * K;
    const g = this.portal;
    const unlit = (c: number, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o });
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.42, 24, 16), unlit(0x020205)));
    const disk = new THREE.Group();
    disk.rotation.x = (72 * Math.PI) / 180;
    for (const [rr, c] of [[0.32, 0xfff2d8], [0.42, 0xffc673], [0.52, 0xff9a40]] as const) disk.add(new THREE.Mesh(new THREE.TorusGeometry(r * rr, r * 0.035, 8, 48), unlit(c)));
    g.add(disk);
    const arms = new THREE.Group();
    const star = new THREE.BoxGeometry(1, 1, 1);
    const blue = unlit(0x8cb3ff);
    const violet = unlit(0xbf8cf2);
    for (let arm = 0; arm < 2; arm++)
      for (let i = 0; i < 60; i++) {
        const t = i / 60;
        const a = arm * Math.PI + t * Math.PI * 2.6;
        const rr = r * (0.5 + t * 0.9);
        const m = new THREE.Mesh(star, i % 3 ? blue : violet);
        m.position.set(Math.cos(a) * rr + (hash(i, arm) - 0.5) * 0.18 * r, Math.sin(a) * rr + (hash(arm, i) - 0.5) * 0.18 * r, (hash(i + 7, arm) - 0.5) * 0.08 * r);
        m.scale.setScalar(r * (0.05 + 0.04 * (1 - t)));
        arms.add(m);
      }
    g.add(arms);
    g.userData = { disk, arms };
    g.position.set(D.PORTAL.x * K, r * 1.1, D.PORTAL.z * K);
    const label = textSign("Portal de vuelta al santuario");
    label.position.set(D.PORTAL.x * K, r * 2.4, D.PORTAL.z * K);
    this.scene.add(g, label);
  }

  /** A beam of light and a turning gem over the current step's place (the way, shown in the world). */
  private buildBeacon(): void {
    this.scene.add(this.beacon.root);
  }

  // --- The people --------------------------------------------------------------------------------------------------
  private buildPeople(): void {
    const add = (id: string, name: string, papel: Papel, robe: number, hair: number, feminine: boolean, vida?: Vida) => {
      const f = new CubeFigure(0xd9a87e, robe, hair, feminine);
      const g = new THREE.Group();
      g.add(f.root);
      const sign = textSign(name);
      this.scene.add(g, sign);
      const i = this.people.length;
      const p: Gente = { id, f, g, sign, name, papel, vida, at: "ciudad", what: "dormir", block: -1, s: 0, wait: 0, stride: 0, off: { x: (hash(i, 1) - 0.5) * 2, z: (hash(i, 2) - 0.5) * 2 }, seed: i, feminine, robe };
      this.people.push(p);
      return p;
    };
    for (const p of D.PERSONAS) add(p.id, p.name, p.papel, p.robe, p.hair, !!p.feminine);
    D.FAMILIAS.forEach((fa, i) => {
      const v: Vida = { family: fa.family, gen: 1, bornH: -fa.age, span: Math.max(spanOf(fa.family, 1), fa.age + 3) };
      const p = add(`familia-${i}`, fa.family, papelPorEdad(fa.age, fa.adulto ?? "joven"), fa.robe, 0x3a2e24, !!fa.feminine, v);
      p.adulto = fa.adulto ?? "joven";
    });
    // Everyone where their day has them at the start (no walking in from nowhere).
    for (const p of this.people) {
      const t = this.blockOf(p);
      p.at = t.at;
      p.what = t.what;
      p.block = t.from;
      const pt = this.spot(p);
      p.g.position.copy(pt);
    }
  }

  private hour(): number {
    return (D.FECHA.startHour + this.clockH) % 24;
  }

  /** The person's block now: their day's, or the story's when the step now needs them there. */
  private blockOf(p: Gente) {
    const step = D.HISTORIA[this.story.step];
    if (step?.with === p.id) return { from: -100 - this.story.step, what: (p.papel === "maestro" ? "ensenar" : "trabajar") as Quehacer, at: step.at };
    if (p.id === "carretero") {
      const h = this.hour();
      if (h >= 5 && h < 20) return { from: -50, what: "trabajar" as Quehacer, at: "carro" };
    }
    return tramoAt(p.papel, this.hour(), D.JORNADA);
  }

  /** Where in its place the person stands (world units). */
  private spot(p: Gente): THREE.Vector3 {
    const l = lugar(p.at);
    const r = Math.min(l.r, 8);
    return new THREE.Vector3((l.x + p.off.x * r) * K, 0, (l.z + p.off.z * r) * K).setY(this.floorY(l.x + p.off.x * r, l.z + p.off.z * r));
  }

  private floorY(x: number, z: number): number {
    for (const e of D.EDIFICIOS) if (x >= e.x0 && x <= e.x1 && z >= e.z0 && z <= e.z1) return e.floor * K;
    return 0;
  }

  private lifeTick(p: Gente): void {
    if (!p.vida) return;
    const v = lineAt(p.vida, this.clockH);
    const age = ageAt(v, this.clockH);
    if (v.gen !== p.vida.gen) {
      p.vida = v;
      p.name = `${v.family}${roman(v.gen)}`;
      this.scene.remove(p.sign);
      p.sign.material.map?.dispose();
      p.sign.material.dispose();
      p.sign = textSign(p.name);
      this.scene.add(p.sign);
    }
    p.papel = papelPorEdad(age, p.adulto ?? "joven");
    p.g.scale.setScalar(tallaPorEdad(age));
  }

  private movePeople(dt: number): void {
    const clock = this.clockH * 3600;
    const near = (p: Gente) => p.g.position.distanceTo(this.host.camera.position) < 220;
    this.people.forEach((p, i) => {
      this.lifeTick(p);
      const t = this.blockOf(p);
      // Dressed as in Athens then, for what they do (domain/ropa.ts): exomis to exercise, a short chiton to work.
      const what = t.what === "entrenar" || t.what === "correr" ? "ejercicio" : t.what === "cuidar" || (t.what === "trabajar" && p.papel !== "maestro") ? "trabajo" : undefined;
      p.f.wear(greekOutfit({ feminine: p.feminine, robe: p.robe, what, elder: p.papel === "maestro" || p.papel === "anciano" }));
      if (t.from !== p.block || t.at !== p.at) {
        if (t.at !== p.at) {
          // Each sets off at their own moment.
          p.wait = hash(i, Math.floor(this.clockH * 10)) * 25;
          const pts = ruta(p.at, t.at);
          const end = this.spot({ ...p, at: t.at });
          p.way = [p.g.position.clone(), ...pts.slice(1, -1).map(([x, z]) => new THREE.Vector3(x * K, this.floorY(x, z), z * K)), end];
          p.s = 0;
        }
        p.at = t.at;
        p.what = t.what;
        p.block = t.from;
      }
      if (p.id === "carretero" && p.at === "carro" && !p.way) {
        // Moved and posed with his cart (moveCart).
        p.g.visible = true;
        p.sign.visible = near(p);
        return;
      }
      if (p === this.talking) {
        const st = this.stage;
        p.f.poseAngles(motion(st && st.step >= 0 ? st.them[st.step]! : "respirar", clock + i));
        p.f.update(dt);
        this.placeSign(p);
        return;
      }
      if (p.id === D.COMPANERO) {
        this.follow(p, dt, clock + i);
        return;
      }
      const hidden = p.at === "ciudad" && !p.way;
      p.g.visible = !hidden;
      p.sign.visible = !hidden && near(p);
      if (p.way) {
        if (p.wait > 0) {
          p.wait -= dt;
          p.f.update(dt);
          this.placeSign(p);
          return;
        }
        p.s += PEOPLE_MS * dt;
        let d = p.s;
        let a = p.way[0]!;
        let b = a;
        let k = 1;
        for (; k < p.way.length; k++) {
          b = p.way[k]!;
          const len = a.distanceTo(b);
          if (d <= len) break;
          d -= len;
          a = b;
        }
        if (k >= p.way.length) {
          p.g.position.copy(p.way[p.way.length - 1]!);
          p.way = undefined;
        } else {
          const len = a.distanceTo(b) || 1;
          p.g.position.lerpVectors(a, b, d / len);
          p.g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
          if (near(p)) p.f.walk((p.stride += PEOPLE_MS * dt * 3), 1);
        }
      } else if (near(p)) this.doThere(p, dt, clock + i * 1.7);
      p.f.update(dt);
      this.placeSign(p);
    });
  }

  /**
   * Her companion (Plato, Berón 2026-11-29: «que Platón acompañe al jugador en cada reto como un compañero de la
   * historia… Doménica le sigue»): he walks beside her, a step ahead on her right, wherever she goes; too far behind (she
   * rode or went by «Ir»), he catches up at once.
   */
  private follow(p: Gente, dt: number, clock: number): void {
    p.g.visible = true;
    p.sign.visible = true;
    const yaw = this.walk.facing;
    // Forward is (−sin, −cos) of her facing; her right, (cos, −sin).
    const want = new THREE.Vector3(this.body.x - Math.sin(yaw) * 1.0 + Math.cos(yaw) * 1.3, this.body.y, this.body.z - Math.cos(yaw) * 1.0 - Math.sin(yaw) * 1.3);
    const v = want.clone().sub(p.g.position);
    const d = Math.hypot(v.x, v.z);
    if (d > 40 * K || Math.abs(v.y) > 4) p.g.position.copy(want);
    else if (d > 0.6) {
      const sp = Math.min(d, (d > 6 ? WALK_MS * 2.2 : WALK_MS * 1.1) * dt);
      p.g.position.x += (v.x / d) * sp;
      p.g.position.z += (v.z / d) * sp;
      p.g.position.y = this.body.y;
      p.g.rotation.y = Math.atan2(v.x, v.z);
      p.f.walk((p.stride += sp * 3), 1);
    } else {
      p.g.rotation.y = Math.atan2(this.body.x - p.g.position.x, this.body.z - p.g.position.z);
      p.f.poseAngles(motion(this.thirdPerson && hash(p.seed, Math.floor(clock / 6)) < 0.3 ? "pedir" : "respirar", clock));
    }
    p.f.update(dt);
    this.placeSign(p);
  }

  private placeSign(p: Gente): void {
    p.sign.position.set(p.g.position.x, p.g.position.y + 2.1 * p.g.scale.y, p.g.position.z);
  }

  /** What they do at their place: lessons, wrestling, running the track, cooking, sleeping, the walk under the planes. */
  private doThere(p: Gente, dt: number, clock: number): void {
    const f = p.f;
    switch (p.what) {
      case "dormir":
        f.pose("supine");
        return;
      case "comer":
      case "cenar":
        f.pose(p.at === "casa-andron" ? "sit-recline" : "sit");
        return;
      case "aprender":
        f.pose("sit");
        return;
      case "estudiar":
        f.pose("write");
        return;
      case "ensenar":
        f.poseAngles(motion("pedir", clock));
        return;
      case "entrenar":
        f.poseAngles(motion(TRAIN[p.seed % TRAIN.length]!, clock));
        return;
      case "trabajar":
        f.poseAngles(motion(p.at.startsWith("casa") ? "cocinar" : p.at === "carro" ? "respirar" : "golpear", clock));
        return;
      case "cuidar":
        f.poseAngles(motion(p.seed % 2 ? "agacharse" : "mezclar", clock));
        return;
      case "lavarse":
        f.pose("stand-hands");
        return;
      case "vigilar":
        f.poseAngles(motion(p.seed % 3 ? "guardia" : "respirar", clock));
        return;
      case "musica":
        f.poseAngles(motion(p.seed % 2 ? "tocar-guitarra" : "cantar", clock));
        return;
      case "gobernar":
        f.poseAngles(motion(p.seed % 2 ? "pedir" : "respirar", clock));
        return;
      case "correr":
      case "pasear": {
        // Up and down the track, or slowly round the walk.
        const l = lugar(p.at);
        const run = p.what === "correr";
        if (!p.stroll || p.g.position.distanceTo(p.stroll) < 0.5) {
          const r = run ? 0 : l.r;
          const end = (hash(p.seed, Math.floor(clock / 40)) < 0.5 ? -1 : 1) * (l.pista ? l.r : Math.max(l.r, 20) * (p.at === "pista" && D.id === "academia-platon" ? 3.5 : 1));
          const along = run && l.pista === "x";
          const z = run ? (along ? l.z + p.off.z * 3 : l.z + end) : l.z + (hash(p.seed, Math.floor(clock)) - 0.5) * 2 * r;
          const x = run ? (along ? l.x + end : l.x + p.off.x * 5) : l.x + (hash(p.seed, Math.floor(clock) + 3) - 0.5) * 2 * r;
          p.stroll = new THREE.Vector3(x * K, 0, z * K);
        }
        const v = p.stroll.clone().sub(p.g.position).setY(0);
        const sp = run ? 5 : STROLL_MS;
        const step = Math.min(v.length(), sp * dt);
        p.g.position.addScaledVector(v.normalize(), step);
        p.g.rotation.y = Math.atan2(v.x, v.z);
        if (run) f.run((p.stride += dt * 2.4));
        else f.walk((p.stride += sp * dt * 3), 0.6);
        return;
      }
      default:
        f.pose("stand");
    }
  }

  // --- The cart of the Dromos --------------------------------------------------------------------------------------
  private moveCart(dt: number): void {
    const len = Math.hypot(D.CARRO.to.x - D.CARRO.from.x, D.CARRO.to.z - D.CARRO.from.z);
    const h = this.hour();
    const working = h >= 5 && h < 20;
    if (this.cartWait > 0) this.cartWait -= dt;
    else if (working || this.riding) {
      this.cartS += (this.cartDir * D.CARRO.speed * dt) / len;
      if (this.cartS >= 1 || this.cartS <= 0) {
        this.cartS = Math.max(0, Math.min(1, this.cartS));
        this.cartDir *= -1;
        this.cartWait = 20;
        if (this.riding) this.getOff();
      }
    }
    const x = D.CARRO.from.x + (D.CARRO.to.x - D.CARRO.from.x) * this.cartS;
    const z = D.CARRO.from.z + (D.CARRO.to.z - D.CARRO.from.z) * this.cartS;
    this.cart.position.set(x * K, 0, z * K);
    // The donkey ahead (the cart's −z), pulling it the way it goes (Berón 2026-11-24: it went backwards, «como siendo
    // jalado»): towards the gate it faces −z as drawn, back to the road's end it turns round.
    this.cart.rotation.y = this.cartDir > 0 ? 0 : Math.PI;
    const driver = this.people.find((p) => p.id === "carretero");
    if (driver && driver.at === "carro" && !driver.way) {
      // He walks by the donkey's head, leading it, facing where they go.
      const r = this.cart.rotation.y;
      const lx = -0.9 * K, lz = -3.0 * K;
      driver.g.position.set(x * K + lx * Math.cos(r) + lz * Math.sin(r), 0, z * K - lx * Math.sin(r) + lz * Math.cos(r));
      driver.g.rotation.y = r + Math.PI;
      if (this.cartWait <= 0 && (working || this.riding)) driver.f.walk((driver.stride += D.CARRO.speed * dt * 3), 1);
      else driver.f.pose("stand");
      driver.f.update(dt);
      driver.sign.position.set(driver.g.position.x, driver.g.position.y + 2.1, driver.g.position.z);
    }
  }

  private getOff(): void {
    this.riding = false;
    const x = this.cart.position.x - 2.2 * K;
    const z = this.cart.position.z;
    this.body = placeAt(this.world, x, 0.01, z) ?? this.body;
    this.say(this.cartS >= 1 ? `${D.CARRO.label}: has llegado` : `${D.CARRO.label}: de vuelta al principio del camino`, 3);
  }

  // --- Her, the story and its challenges --------------------------------------------------------------------------
  private storyTick(): void {
    if (this.challenge) return;
    const x = this.body.x / K;
    const z = this.body.z / K;
    // «Misiones libres» (Berón 2026-12-17): any step not done, by its place.
    const libre = settings.value.misionesLibres;
    if (libre) {
      const before = this.story;
      const at = abiertos(D.HISTORIA, this.story).find((i) => estaEn(D.HISTORIA[i]!.at, x, z));
      const aqui = this.story.aqui;
      if (aqui !== undefined && this.story.there && !estaEn(D.HISTORIA[aqui]!.at, x, z)) this.story = avanzar(D.HISTORIA, this.story, { kind: "sale", at: D.HISTORIA[aqui]!.at }, true);
      if (at !== undefined && !this.story.there) this.story = avanzar(D.HISTORIA, this.story, { kind: "llega", at: D.HISTORIA[at]!.at }, true);
      if ((this.story.hechos?.length ?? 0) !== (before.hechos?.length ?? 0)) this.stepDone();
    }
    const step = libre ? undefined : D.HISTORIA[this.story.step];
    if (step) {
      const here = estaEn(step.at, x, z);
      const before = this.story;
      if (here && !this.story.there) this.story = avanzar(D.HISTORIA, this.story, { kind: "llega", at: step.at });
      else if (!here && this.story.there) this.story = avanzar(D.HISTORIA, this.story, { kind: "sale", at: step.at });
      if (this.story.step !== before.step) this.stepDone();
    }
    // The orange button: the step's challenge where it is, or the cart when it is at hand.
    const cur = D.HISTORIA[libre && this.story.there && this.story.aqui !== undefined ? this.story.aqui : this.story.step];
    const cartNear = !this.riding && Math.hypot(this.cart.position.x - this.body.x, this.cart.position.z - this.body.z) < 3.2 * K;
    // …or a talk with whoever of the story's people is at hand (their dialogue, a challenge too).
    const talk = cartNear ? undefined : this.people.find((p) => D.DIALOGOS[p.id] && p.g.visible && Math.hypot(p.g.position.x - this.body.x, p.g.position.z - this.body.z) < 2.2 * K);
    let key = "";
    if (cur?.reto && this.story.there) key = `reto:${cur.reto}`;
    else if (!cur && D.SIGUIENTE && this.host.enter) key = "siguiente";
    else if (this.nearPortal === "cerca") key = "portal";
    else if (cartNear) key = "carro";
    else if (talk) key = `hablar:${talk.id}`;
    if (key === this.offered) return;
    this.offered = key;
    if (key.startsWith("reto:")) {
      const q = D.RETOS[cur!.reto!]!;
      RootMenu.interact(retoButton(q.title, () => this.openReto(cur!.reto!)));
    } else if (key === "siguiente") RootMenu.interact({ icon: ICON.machine, label: D.SIGUIENTE!.label, onClick: () => this.host.enter!(D.SIGUIENTE!.id) });
    else if (key === "portal") RootMenu.interact({ icon: ICON.machine, label: "Salir por el portal", onClick: () => this.leave() });
    else if (key === "carro") RootMenu.interact({ icon: ICON.machine, label: "Subir al carro", onClick: () => this.ride() });
    else if (talk) RootMenu.interact(retoButton(`Hablar con ${talk.name}`, () => this.talk(talk)));
    else RootMenu.interact(undefined);
  }

  /** A talk: they turn to her and speak while she orders what is said. */
  private talk(p: Gente): void {
    this.talking = p;
    p.g.rotation.y = Math.atan2(this.body.x - p.g.position.x, this.body.z - p.g.position.z);
    this.open(
      D.DIALOGOS[p.id]!,
      (ok, r) => {
        this.talking = undefined;
        if (ok) this.say(`${r.chore.title}: ${this.host.reward(r.reward)}`, 5);
      },
      p,
    );
  }

  /** The current step, short: its picture and number (the whole of it is in the card and the missions window). */
  private missionLine(): void {
    const cur = D.HISTORIA[this.story.step];
    this.missionEl.textContent = cur ? `${cur.icon ?? ""} Paso ${this.story.step + 1} de ${D.HISTORIA.length} · ＋ Misiones` : `🏛️ Historia completa`;
  }

  private stepDone(): void {
    this.missionLine();
    if (acabada(D.HISTORIA, this.story)) this.showCard(D.HISTORIA.length, D.FIN);
    else this.showCard(this.story.step, "Hecho. Ahora:");
  }

  /** The story in pictures: the step's picture, its number and what to do, for a few seconds. */
  private showCard(step: number, lead = ""): void {
    const cur = D.HISTORIA[step];
    const pics = D.HISTORIA.map((h, i) => `<span class="${i < this.story.step ? "done" : i === this.story.step ? "now" : ""}">${h.icon ?? "•"}</span>`).join("");
    this.cardEl.innerHTML = cur
      ? `<div class="micro-card-pic">${cur.icon ?? ""}</div><div class="micro-card-lead">${lead} Paso ${step + 1} de ${D.HISTORIA.length}</div><div class="micro-card-text">${cur.text}</div><div class="micro-card-strip">${pics}</div>`
      : `<div class="micro-card-pic">🏛️</div><div class="micro-card-lead">Historia completa</div><div class="micro-card-text">${lead}</div><div class="micro-card-strip">${pics}</div>`;
    this.cardEl.classList.add("on");
    this.cardFor = 6;
  }

  /**
   * The missions window (Berón 2026-11-24: «falta que se le muestre al jugador la modal de misiones para que se mueva
   * fácilmente por el lugar»): the plan of the Academy with each step's place numbered and where she is, and the steps
   * in pictures, each with «Ir» to go there; and the way back through the portal.
   */
  private openMissions(): void {
    const parts: string[] = [];
    for (const l of D.LUGARES_ABIERTOS) parts.push(planRect(l, `#${l.ground.toString(16).padStart(6, "0")}`));
    parts.push(planRect(D.PERIBOLO, "none", `stroke="#8a7a5a" stroke-width="1.2"`));
    for (const t of D.trees().filter((_, i) => i % 2 === 0)) parts.push(`<circle cx="${t.x.toFixed(1)}" cy="${t.z.toFixed(1)}" r="${t.kind === "platano" ? 2.6 : 1.6}" fill="${t.kind === "olivo" ? "#7d8f62" : "#4f7a3a"}"/>`);
    for (const a of D.AGUAS) parts.push(planRect(a, "#3f86a8"));
    for (const e of D.EDIFICIOS) {
      parts.push(planRect(e, e.thatch ? "#b59a74" : "#b5583a", `stroke="#6a3a2a" stroke-width="0.6"`));
      for (const c of e.courts ?? []) parts.push(planRect(c, "#e9d6a6"));
    }
    for (const e of D.EDIFICIOS.filter((q) => !q.id.startsWith("choza") || q.id === "choza-0")) parts.push(planLabel((e.x0 + e.x1) / 2, e.z0 - 2, e.id.startsWith("choza") ? "Chozas" : e.label.split(" (")[0]!, 1));
    parts.push(`<circle cx="${D.PORTAL.x}" cy="${D.PORTAL.z}" r="5" fill="#0a0a14" stroke="#ffc673" stroke-width="1.5"/>${planLabel(D.PORTAL.x, D.PORTAL.z - 8, "Portal", 1)}`);
    const libres = settings.value.misionesLibres ? new Set(abiertos(D.HISTORIA, this.story)) : undefined;
    const states = libres ? D.HISTORIA.map((_, i) => (libres.has(i) ? ("now" as const) : ("done" as const))) : stepStates(D.HISTORIA.length, this.story.step);
    this.missions.open({
      title: `Misiones · ${D.FECHA.label}`,
      plan: { box: { x: -D.HALF, z: -D.HALF, w: D.HALF * 2, h: D.HALF * 2 }, ground: "#cdbb8e", svg: parts.join("") },
      steps: D.HISTORIA.map((h, i) => ({ icon: h.icon ?? "", text: h.text, detail: h.reto ? `reto: ${D.RETOS[h.reto]!.title}` : undefined, at: lugar(h.at), state: states[i]! })),
      me: { x: this.body.x / K, z: this.body.z / K },
      extra: [{ label: "🌀 Volver al santuario por el portal", dark: true, run: () => this.leave() }],
      onGo: (i) => {
        const l = lugar(D.HISTORIA[i]!.at);
        this.destino = undefined;
        this.teleport(l.x + 1.2, l.z + 1.2);
      },
    });
  }

  private openMapa(): void {
    if (this.challenge) return;
    activa = this;
    ventanaMapa(this.host.root).open();
  }
  /** The Mapa's place she is at now. */
  dondeEsta(): string | undefined {
    return sitioEn(D, this.mapa.sitios, this.body.x / K, this.body.z / K);
  }
  /** «Ir» from the Mapa: there at once (Teletransporte), or the beam and the arrow show her the way (Viaje). */
  ir(id: string): void {
    const s = this.mapa.sitios.find((q) => q.id === id);
    if (!s || this.challenge || this.disposed) return;
    if (this.riding) this.getOff();
    if (settings.value.taskTravel === "teletransporte") {
      this.destino = undefined;
      this.teleport(s.llegar.x, s.llegar.z);
      this.say(s.label, 3);
    } else {
      this.destino = s;
      this.say(`Hacia ${s.label}: sigue la flecha`, 4);
    }
  }

  private ride(): void {
    this.riding = true;
    this.offered = "";
    RootMenu.interact(undefined);
    this.say(`${D.CARRO.label}: en marcha`, 3);
  }

  private openReto(id: string): void {
    const libre = settings.value.misionesLibres;
    const withId = D.HISTORIA[libre && this.story.aqui !== undefined ? this.story.aqui : this.story.step]?.with;
    const partner = this.people.find((p) => p.id === withId && !p.way && p.g.position.distanceTo(this.rig.position) < 14);
    if (partner) this.talking = partner;
    this.open(
      D.RETOS[id]!,
      (ok, r) => {
        this.talking = undefined;
        const before = this.story;
        this.story = avanzar(D.HISTORIA, this.story, { kind: "reto", id, ok }, libre);
        if (ok) this.say(`${r.chore.title}: hecho. ${this.host.reward(r.reward)}`, 5);
        if (this.story.step !== before.step || (this.story.hechos?.length ?? 0) !== (before.hechos?.length ?? 0)) this.stepDone();
      },
      partner,
    );
  }

  private open(proc: Procedure, done: (ok: boolean, r: Reto) => void, partner?: Gente): void {
    const r = procedureReto(proc);
    const run = new ChoreRun(r.chore);
    this.challenge = r;
    this.offered = "";
    RootMenu.interact(undefined);
    this.avatar.pose("stand");
    // The stage: she and whoever is with her face each other; the camera looks at them from the side, and the player
    // turns it with a finger or the stick and zooms with a pinch or the zoom buttons (Berón 2026-11-24).
    const anims = D.PASOS[proc.id] ?? PASOS_DIALOGO;
    const cyc = (xs: readonly MotionId[], n: number) => Array.from({ length: n }, (_, i) => xs[i % xs.length]!);
    let cx = this.body.x, cz = this.body.z;
    let face = this.walk.facing;
    if (partner) {
      const dx = this.body.x - partner.g.position.x, dz = this.body.z - partner.g.position.z;
      const d = Math.hypot(dx, dz) || 1;
      // She stands 1,6 m from them, facing them.
      const bx = partner.g.position.x + (dx / d) * 1.6, bz = partner.g.position.z + (dz / d) * 1.6;
      this.body = placeAt(this.world, bx, this.body.y + 0.3, bz) ?? this.body;
      face = Math.atan2(-dx, -dz);
      partner.g.rotation.y = Math.atan2(dx, dz);
      cx = (this.body.x + partner.g.position.x) / 2;
      cz = (this.body.z + partner.g.position.z) / 2;
    }
    this.walk.facing = face;
    this.stage = { partner, cx, cy: this.body.y + 1, cz, yaw: face + Math.PI / 2, pitch: 0.25, dist: 4.6, step: -1, her: cyc(anims.her, r.chore.exercises.length), them: cyc(anims.partner, r.chore.exercises.length), lensKey: "" };
    const duel = this.host.duel;
    duel.onClose = () => {
      duel.onClose = undefined;
      this.challenge = undefined;
      this.stage = undefined;
      this.ask("", -1);
      sheetLens(this.host.camera, false);
      done(run.status === "done", r);
    };
    duel.show(
      {
        get current() {
          return run.current;
        },
        get progress() {
          return run.step;
        },
        goal: run.steps,
        get lives() {
          return run.mistakesLeft;
        },
        maxLives: run.maxMistakes,
      },
      { ...this.host.sheet, title: r.chore.title },
      (ans: Answer) => {
        const before = run.step;
        const ok = run.submit(ans);
        // Each solved step is acted out, over and over until the next is solved.
        if (ok && this.stage && run.step > before) {
          this.stage.step = run.step - 1;
          this.ask(proc.id, run.step);
        }
        return { ok };
      },
    );
    this.ask(proc.id, 0);
  }

  /**
   * Doménica asks before each step of a challenge her companion leads (Berón 2026-11-29: «Doménica puede ayudarle
   * haciéndole preguntas, entonces las respuestas de Platón son las acciones que resuelven el reto»): her question, and
   * the step the player picks is his answer, which he acts out.
   */
  private ask(id: string, step: number): void {
    if (this.bubble) {
      this.scene.remove(this.bubble);
      this.bubble.material.map?.dispose();
      this.bubble.material.dispose();
      this.bubble = undefined;
    }
    const q = D.PREGUNTAS?.[id]?.[step];
    if (!q) return;
    // A bubble over her head, in the scene (while a challenge is open only the sheet and the scene are seen).
    this.bubble = textSign(`«${q}»`);
    this.bubble.scale.multiplyScalar(1.6);
    this.bubble.position.set(this.body.x, this.body.y + 2.5, this.body.z);
    this.scene.add(this.bubble);
  }
  private bubble?: THREE.Sprite;

  private leave(): void {
    if (this.challenge) return;
    this.host.exit();
  }

  /** One frame: she, the people, the cart, the clock, the camera. Returns nothing; the host renders `scene`. */
  frame(dt: number): void {
    if (this.disposed) return;
    this.clockH += (24 * dt) / S1_DAY_REAL_S;
    const cam = this.host.camera;
    const walker = this.host.walker;
    this.moveCart(dt);
    let moving = false;
    if (this.riding) {
      this.body = { ...this.body, x: this.cart.position.x, y: 0.75 * K, z: this.cart.position.z };
    } else if (!this.challenge) {
      const c = this.walk.carry(dt, this.body);
      this.body = c.body;
      if (!c.busy) {
        const mv = walker.move();
        moving = mv.forward !== 0 || mv.right !== 0;
        this.body = this.walk.move(dt, this.body, { ...mv, yaw: this.yaw, pitch: this.pitch, run: this.corre() });
      }
    }
    this.movePeople(dt);
    this.storyTick();
    // The camera: hers, first or third person; at a challenge, round her and whoever is with her.
    const look = walker.look(dt);
    const st = this.stage;
    if (st) {
      st.yaw += look.yaw;
      st.pitch = Math.max(-0.2, Math.min(1.2, st.pitch + look.pitch));
    } else {
      this.yaw += look.yaw;
      this.pitch = Math.max(-1.3, Math.min(1.3, this.pitch + look.pitch));
    }
    if (!this.thirdPerson && !this.riding && !st) this.walk.facing = this.yaw;
    this.rig.position.set(this.body.x, this.body.y, this.body.z);
    this.rig.rotation.y = (this.thirdPerson || st ? this.walk.facing : this.yaw) + Math.PI;
    const eye = this.body.y + EYE_M;
    if (st) {
      cam.position.set(st.cx + Math.sin(st.yaw) * st.dist * Math.cos(st.pitch), st.cy + Math.sin(st.pitch) * st.dist, st.cz + Math.cos(st.yaw) * st.dist * Math.cos(st.pitch));
      cam.lookAt(st.cx, st.cy, st.cz);
      this.rig.visible = true;
      // Framed in the free band over (or between) the sheet's blocks: the panel and HUD views leave different room.
      if ((this.frameNo++ & 15) === 0) {
        const band = sheetBand();
        const key = band ? `${Math.round(band.top)}-${Math.round(band.bottom)}` : "-";
        if (key !== st.lensKey) {
          st.lensKey = key;
          sheetLens(cam, true, band ? { band } : {});
        }
      }
    } else if (this.thirdPerson || this.riding) {
      const d = this.camDist;
      const lb = walker.libre(dt, this.pitch, -1.3, 1.3);
      const cy = this.yaw + lb.yaw;
      const cp = this.pitch + lb.pitch;
      cam.position.set(this.body.x + Math.sin(cy) * d * Math.cos(cp), eye + 0.4 - Math.sin(cp) * d, this.body.z + Math.cos(cy) * d * Math.cos(cp));
      cam.lookAt(this.body.x, eye - 0.2, this.body.z);
      this.rig.visible = true;
    } else {
      cam.position.set(this.body.x, eye, this.body.z);
      cam.rotation.set(this.pitch, this.yaw, 0);
      this.rig.visible = false;
    }
    // Her clothes: a chiton and cloak; the exomis at the palaestra and the track, a short chiton for work (domain/ropa.ts).
    const zone = zonaAt(this.body.x / K, this.body.z / K);
    const doing = /^palestra|^pista/.test(zone) || this.challenge?.chore.title.includes("antorchas") ? "ejercicio" : /cocina|huerto|olivar|acequia/.test(zone) ? "trabajo" : undefined;
    this.avatar.wear(greekOutfit({ feminine: !!lookJugadora().feminine, robe: 0xc9d8e8, what: doing }));
    if (st) {
      if (st.step >= 0) this.avatar.poseAngles(motion(st.her[st.step]!, this.clockH * 3600));
      else this.avatar.pose("stand");
    } else if (this.riding) this.avatar.pose("ride");
    else poseOnFoot(this.avatar, this.walk, { body: this.body, moving, sprinting: moving && this.corre(), lotus: false, clock: this.clockH * 3600 }, dt);
    this.avatar.update(dt);
    // The cut-away view: a building's roof is not drawn while she is in it.
    const x = this.body.x / K;
    const z = this.body.z / K;
    for (const r of this.roofs) r.mesh.visible = !(x >= r.e.x0 && x <= r.e.x1 && z >= r.e.z0 && z <= r.e.z1);
    // The portal turns; walking into it takes her back (not in her first seconds here, when she arrives beside it).
    const pd = this.portal.userData as { disk: THREE.Object3D; arms: THREE.Object3D };
    pd.disk.rotation.z += dt * 0.32;
    pd.arms.rotation.z += dt * 0.08;
    this.bornAt += dt;
    // Close to it, the orange button offers the way back (storyTick); walking into its heart goes through.
    this.nearPortal = portalReach(Math.hypot(this.body.x - this.portal.position.x, this.body.z - this.portal.position.z), D.PORTAL.r * K, this.bornAt, !!this.challenge || this.riding);
    if (this.nearPortal === "dentro") {
      this.leave();
      return;
    }
    // The way to the current step: the beam over its place and the arrow with the distance.
    const cur = D.HISTORIA[this.story.step];
    const there = !cur || this.story.there || estaEn(cur.at, this.body.x / K, this.body.z / K);
    // «Ir» by the Mapa (Viaje) points the way there first, until she arrives.
    if (this.destino && Math.hypot(x - this.destino.llegar.x, z - this.destino.llegar.z) < 3) {
      this.say(`Has llegado: ${this.destino.label}`, 3);
      this.destino = undefined;
    }
    const goal = this.destino ? this.destino.llegar : cur && !there ? lugar(cur.at) : undefined;
    this.beacon.update(dt, goal ? { x: goal.x * K, y: this.floorY(goal.x, goal.z), z: goal.z * K } : undefined);
    // Relative to where the camera looks (screen up = ahead).
    this.arrow.point(this.body, goal && !st ? { x: goal.x * K, z: goal.z * K } : undefined, this.yaw, this.destino ? "📍" : (cur?.icon ?? ""), K);
    if (this.cardFor > 0 && (this.cardFor -= dt) <= 0) this.cardEl.classList.remove("on");
    const tt = this.clockH * 3600;
    for (const f of this.flames) f.scale.set(1 + Math.sin(tt * 9) * 0.08, 1 + Math.sin(tt * 13) * 0.15, 1 + Math.cos(tt * 11) * 0.08);
    const hour = this.hour();
    this.dayNight.update(hour, cam);
    const hh = Math.floor(hour);
    const where = `Microcosmos · ${hh}:${String(Math.floor((hour - hh) * 60)).padStart(2, "0")} · ${this.riding ? "En el carro del Dromos" : zonaLabel(zonaAt(x, z))}`;
    if (this.whereEl.textContent !== where) this.whereEl.textContent = where;
    if (this.toastFor > 0 && (this.toastFor -= dt) <= 0) this.toastEl.classList.remove("on");
  }

  /** A finger turns the challenge's view (sanctuary 1 passes its canvas gestures on while she is here). */
  gesture(dx: number, dy: number): void {
    if (!this.stage) return;
    this.stage.yaw -= dx * 0.008;
    this.stage.pitch = Math.max(-0.2, Math.min(1.2, this.stage.pitch + dy * 0.006));
  }
  /** A pinch or the wheel zooms the challenge's view (>1 closer). */
  zoomBy(f: number): void {
    if (this.stage) this.stage.dist = Math.max(1.6, Math.min(14, this.stage.dist / f));
    else this.camDist = Math.max(1.6, Math.min(30, this.camDist / f));
  }

  /** The figures and the draw calls (performance, for the live checks). */
  stats(): { people: number; calls: number; triangles: number } {
    const info = this.host.renderer.info.render;
    return { people: this.people.length, calls: info.calls, triangles: info.triangles };
  }

  /** Test hook: the story's state, and a way to put her somewhere (real metres). */
  get state(): EstadoHistoria {
    return this.story;
  }
  teleport(x: number, z: number): void {
    this.body = placeAt(this.world, x * K, this.floorY(x, z) + 0.01, z * K) ?? this.body;
  }
  setHour(h: number): void {
    this.clockH = (((h - D.FECHA.startHour) % 24) + 24) % 24;
  }

  /** Everything let go: the GPU's geometries, materials and textures, the HUD, the pad. */
  dispose(): void {
    this.disposed = true;
    if (this.challenge) this.host.duel.interrupt();
    RootMenu.interact(undefined);
    GamePad.release(this);
    if (activa === this) {
      ventanas.get(this.host.root)?.close();
      activa = undefined;
    }
    this.ui.remove();
    this.missions.dispose();
    this.arrow.dispose();
    sheetLens(this.host.camera, false);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mat of mats) {
        (mat as THREE.SpriteMaterial).map?.dispose();
        mat.dispose();
      }
    });
    this.scene.clear();
  }
}
