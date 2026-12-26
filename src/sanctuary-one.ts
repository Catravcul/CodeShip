import { accionDeConducta, gestoDeConducta } from "@modules/fauna/domain/gesto-conducta";
import { CARRERA } from "@modules/aerial-sanctuary/domain/carrera";
import { planViajes } from "@modules/sanctuary-one/data/viajes";
import { accionesDe } from "@modules/sanctuary-one/data/conductas-escena";
import * as THREE from "three";
import { WORLD_SCALE } from "@core/scale";
import { moveJoystick } from "@core/realism";
// T63 (D66–D67): the octopus left sanctuary 1 for sanctuary 2 (its code stays, unhooked: domain/pulpo*.ts, s1-pulpo*.ts);
// in its place, the giant pig of the oak wood and its hens (docs/design/cerdo-gigante.md).
import { kRepaso, radioVista, REPASO_S, vistaRepaso } from "@modules/sanctuary-one/domain/cerdo-feto";
import { advance as advanceCerdo, cerdoAt, LIFE as CERDO_LIFE, nextIn as nextCerdoIn, RECIEN_NACIDO_M, stageAt as cerdoStage } from "@modules/sanctuary-one/domain/cerdo";
import { ANCHO_CERDO, aprender, etapa, fueraDelCerdo, formaCerdo, largoM as largoCerdo, sabeTodo, siguienteLeccion, tramoCerdo, vivo, type CerdoMiembro } from "@modules/sanctuary-one/domain/cerdo-miembro";
import { LECCIONES_CERDO, type LeccionCerdo } from "@modules/sanctuary-one/data/cerdo-lecciones";
import { CerdoVivos, type GiganteAhora } from "./adapters/three/s1-cerdo";
import { Wendigo } from "./adapters/three/wendigo";
import { HEROE_WENDIGO } from "@modules/sanctuary-one/data/wendigo";
import { ESCALA_HEROE_WENDIGO, ZANCADA_HEROE_S, dondeHeroeWendigo } from "@modules/sanctuary-one/domain/wendigo";
import { guardianS1 } from "./adapters/three/guardian-s1";
import { vaARecibir } from "@modules/sanctuary-one/domain/anaconda";
import { enLaEstela, poseDeBolas } from "@modules/fauna/application/guardias";
import { FORMA_HUMANA_EMBLEMAS } from "@modules/fauna/domain/emblema";
import { MARGEN_APRENDIZ } from "@modules/fauna/domain/guardia";
import { EMBLEMA_S1, EMBLEMA_AREA2_S1, GUARDIAN_AREA2_S1, GUARDIAN_DE_EMBLEMA_S1, PROTECTOR_S1, censoS1 } from "@modules/sanctuary-one/application/personajes";
import { AREA2_S1, SITIO_CRIA } from "@modules/sanctuary-one/data/segunda-area";
import type { SegundaAreaEscena } from "./s1-segunda-area";
import { RetratosMiniatura } from "./adapters/three/retrato-miniatura";
import { claseDe, personajesDe, type Personaje, type PersonajeAhora } from "@modules/tasks/application/personajes";
import { BUCEO, workOutfit, type Outfit } from "@modules/sanctuary-one/domain/ropa";
import { AQUARIUM_AREA, buildS1Layout, TREE_CURRENT, treeWater } from "@modules/sanctuary-one/data/layout";
import { GLOBE, globeDepth } from "@modules/sanctuary-one/data/globo";
import { carpetRoute, type CarpetStation } from "@modules/sanctuary-one/data/alfombras";
import { CarpetStationsView } from "./adapters/three/carpet-stations";
import { CarpetStations } from "./ui/carpet-stations";
import { personRule } from "@modules/sanctuary-one/data/overrides";
import { blocked, placeAt, step, waterAt, type Body, type Floor } from "@modules/aerial-sanctuary/domain/walk";
import { ProteccionEscena } from "./adapters/three/proteccion-escena";
import { FreeWalk } from "@modules/aerial-sanctuary/application/free-walk";
import { S1_DAY_REAL_S, S1_START_HOUR, activityAt, along, drift, flightSpeed, hash01, route, shuttle, wanderAt, type Activity, type Route } from "@modules/sanctuary-one/domain/motion";
import { Wildlife } from "@modules/sanctuary-one/application/wildlife";
import { cerdoPlaces, maestroPlaces, staffPlaces, wayBetween, type Place } from "@modules/sanctuary-one/data/jornada";
import { MAESTROS_S1, pradoDe, type MaestroS1 } from "@modules/sanctuary-one/data/maestros";
import { MaestroAnimal, vestirAnimal } from "./adapters/three/s1-maestros";
import { WalkIndex } from "@modules/sanctuary-one/data/walk-index";
import { buildS1Scene } from "./adapters/three/s1-models";
import { doneLoading, showLoading } from "./ui/loading-screen";
import { CubeFigure, personFigure } from "./adapters/three/interior/figure";
import { textSign } from "./adapters/three/interior/sign";
import { Walker } from "./adapters/input/walker";
import { lookOf } from "@modules/sanctuary-one/data/looks";
/** The cube figure's own height (feet to the top of the head), to scale each person to theirs. */
const FIGURE_HEIGHT_M = 1.78;
import { RootMenu } from "./ui/root-menu";
import { SettingsPanel } from "./ui/settings-panel";
import { ICON } from "./ui/icons";
import { AreasWindow } from "./ui/areas-window";
import { settings } from "./ui/settings-store";
import { DayNight } from "./adapters/three/day-night";
import { nubesS1 } from "./adapters/three/nubes";
import { woodGridMetres } from "@modules/settings/domain/settings";
import { wholePlace } from "./ui/task-settings";
import type { AreaMap, AreaNode, AreaPerson } from "@modules/tasks/application/areas";
import { CAP_NAME, LOBES, WATER_Y, capOf } from "@modules/sanctuary-one/data/site";
import { TREE } from "@modules/aerial-sanctuary/data/facts";
import { model } from "@modules/sanctuary-one/data/catalog";
import { capAt, CAPS } from "@modules/sanctuary-one/data/area-kinds";
import { MISSIONS, type Mission } from "@modules/sanctuary-one/data/misiones";
import { AREA2_PREFIJO, cajaDeArea, chipS1, destinosS1, etiquetaS1, llegadaS1, lugarArea2, planosS1, sitioDeIniciacion, sitioDeMision } from "@modules/sanctuary-one/application/mapa-s1";
import { puntosJunto, Seguimiento } from "@modules/tasks/application/seguir";
import { missionState, rosterOf } from "@modules/sanctuary-one/domain/workday-missions";
import { GuideArrow, GuideWindow, planLabel, planRect, planUnit, type GuideStep } from "./ui/mission-guide";
import { GuideBeacon } from "./adapters/three/guide-beacon";
import { planBox } from "@modules/missions/domain/guia";
import { applyReward, procedureReto, retoTag, retosFor, type Reto } from "@modules/sanctuary-one/application/challenges";
import { retosWord } from "@modules/chores/domain/palabra";
import { nearest, type Reachable } from "@modules/sanctuary-one/domain/reach";
import { CrewMember } from "@modules/crew/domain/crew-member";
import { PASO_HIELO, ritmoSabana } from "@modules/sanctuary-one/application/ritmo-sabana";
import { CornerHud, cornerHud } from "./ui/corner-hud";
import { Cine } from "./ui/cinematica";
import { ritmoCine } from "@modules/cinematicas/domain/orbita";
import { AutoSave } from "@modules/saves/application/auto-save";
import { TERRESTRE_LEVEL, type TerrestreState } from "@modules/saves/domain/terrestre-state";
import { playSession, savedGames } from "./adapters/storage/saved-games";
import { ChoreRun, type Chore } from "@modules/chores/domain/chore";
import { stepAnimation } from "@modules/sanctuary-one/application/animations";
import { STATIONS, stationWorld, type RetoAt } from "@modules/sanctuary-one/data/estaciones";
import type { StepAct } from "@modules/chores/domain/step-visual";
import { StepShow, gesture, motion, STEP_SECONDS } from "./adapters/three/interior/step-show";
import { SimTanks, STAR_POSE } from "./adapters/three/sim-tank";
import { MICROCOSMOS, SIM_RETOS, SIM_SPOTS, type SimMicrocosmos, type SimReto } from "@modules/sanctuary-one/data/simulacion";
import type { AcademiaMicro } from "./microcosmos-academia";
import { MicroHost } from "./micro-host";
import type { Answer } from "@modules/mind-duel/domain/exercise";
import { DuelView, type SessionText } from "./ui/duel-view";
import { RetoPicker } from "./ui/reto-picker";
import { GamePad } from "./ui/game-pad";
import { gearMoves, showGears, showMarcha } from "./ui/gear-pad";
import { Marchas, runGearMs, type MedioMarcha } from "@modules/aerial-sanctuary/domain/gears";
import { ACCELERATE_X, SPRINT_MS } from "@modules/sanctuary-one/domain/effort";
import { GrimorioJugadora, marDeMundo, type GrimorioEntorno } from "./grimorio-jugadora";
import { cuerpoDeObjeto } from "./adapters/three/eco-vision";
import { cajasDeEco } from "@modules/magia/domain/eco-escena";
import { VUELO, VueloLibre, mundoVuelo } from "@modules/aerial-sanctuary/domain/vuelo-libre";
import { MANDO_POSADA, MANDO_VUELO, alLanzarVolar, type AccionVolar } from "@modules/magia/domain/vuelo";
import { chooseReto, offerReto } from "./ui/interaction";
import { PoderososPlay } from "./s1-poderosos";
import { TratosS1 } from "./s1-tratos";
import { hechizoQueEnsena } from "@modules/magia/data/hechizos";
import { focusReto, retoVisual, sheetLens as lens } from "./adapters/three/interior/reto-focus";
import { mapGestures } from "./ui/map-gestures";
import { sheetBand } from "./ui/sheet-band";
import { poseOnFoot, UnderwaterView } from "./adapters/three/walk-look";
import { hieloS1, iceMaterial } from "./adapters/three/s1-hielo";
import { poloS1 } from "./adapters/three/s1-polo";
import { ICEBERGS_GLACIARES, solidoBerg } from "@modules/sanctuary-one/data/hielo-glaciar";
import { CrownPlay } from "./s1-castillos";
import { INICIACION, REPOSO, sitioWorld, type Sitio } from "@modules/sanctuary-one/data/iniciacion";
import { PROCEDURE_STEPS } from "@modules/sanctuary-one/data/animaciones";
import { hacer, iniciada, lineaIniciacion, pasoActual, pasosAbiertos } from "@modules/sanctuary-one/domain/iniciacion";
import "./ui/lander-cabin.css";
import "./ui/acciones.css";
import "./ui/aerial.css";

/**
 * Sanctuary 1, Cold Sanctuary's ice sanctuary (docs/design/santuario1.md): the caps of ice, the glacier tongue, the
 * lagoon with its whales, orcas, seals and walruses, the tree-buildings with their floors (the gym's first floor
 * furnished as there), the wild families and the staff. She walks with gravity and swims in the sea and up the
 * trunks (core/realism.ts). The workday's missions come later; this is the place they will happen in.
 */
const root = document.getElementById("app")!;
// Sanctuary 3's gravity world styles (its «Moverse» and «Mirar» sticks) serve this one too.
document.body.classList.add("in-s3");
const L = buildS1Layout(WORLD_SCALE, undefined, undefined, { woodGrid: woodGridMetres(settings.value.woodGrid), animalsPerPerson: Number(settings.value.animalsPerPerson) });
// The walk world by cells (thousands of solids): each step looks only round her.
// The glacier icebergs of the open sea stop her swimming (data/hielo-glaciar.ts; drawn by adapters/three/s1-hielo.ts).
const walkIndex = new WalkIndex({ ...L.world, solids: [...L.world.solids, ...ICEBERGS_GLACIARES.map(solidoBerg)] });
// (The massif of the middle, data/macizo.ts, is in L.world: its ground and the boxes of its cliffs.)
/** The drifting iceberg's solid, where it is now (moveIceberg); added to the world round her when it is near. */
let bergSolid: { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number } | undefined;
/** Her height for the walk index (the solids of the floors far above and below are left out); set as she moves. */
let nearY: number | undefined;
const close = (s: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number) => x > s.x0 - 64 && x < s.x1 + 64 && z > s.z0 - 64 && z < s.z1 + 64;
/** The anaconda's back round a point, as floors (T40, D30: one walks and rides on it); set once she is made. */
let anacondaPisos: (x: number, z: number) => Floor[] = () => [];
const near = (x: number, z: number) => {
  const w = walkIndex.near(x, z, nearY);
  const extra = [bergSolid].filter((s): s is NonNullable<typeof s> => !!s && close(s, x, z));
  const lomo = anacondaPisos(x, z);
  return extra.length || lomo.length ? { ...w, solids: extra.length ? [...w.solids, ...extra] : w.solids, floors: lomo.length ? [...w.floors, ...lomo] : w.floors } : w;
};

const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight);
root.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const SKY = 0xbfd9ea;
scene.background = new THREE.Color(SKY);
// Clear polar air (Berón 2026-12-17, the photos: the bergs and the mountains seen far; until then 250–1 400 m).
scene.fog = new THREE.Fog(SKY, 500, 2600);
const hemi = new THREE.HemisphereLight(0xeef6ff, 0x7c8a96, 1.4);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(-200, 300, 120);
scene.add(sun);
/** Under water: blue-green, the far side fading (adapters/three/walk-look.ts, shared with sanctuary 3). */
const underwater = new UnderwaterView(scene);
/** Day and night: the sun's arc, the sky, the stars and the moon (adapters/three/day-night.ts). */
const dayNight = new DayNight(scene, hemi, sun, { aurora: true });
/** The clouds of Antarctica (D8): one draw call (adapters/three/nubes.ts, docs/design/nubes.md). */
const nubes = nubesS1();
scene.add(nubes.mesh);
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 5000);
const BASE_FOV = camera.fov;
camera.rotation.order = "YXZ";

const world = buildS1Scene(L);
scene.add(world.root);
/** The ice as the photos (Berón 2026-12-17): sculpted bergs, brash, halos, the fjord's water and mountains. */
scene.add(hieloS1(world).root);
// Berón 2026-12-17 11:25: the pole from zero: the caps by their real outline with sculpted edges, and the massif of the middle.
scene.add(poloS1(world, iceMaterial()).root);
/** The Residencia's crown at play: its slides and the pillow war (s1-castillos.ts). */
const crownPlay = new CrownPlay(L, world.root, (t, s) => say(t, s));

// The clock of sanctuary 1 (Cold Sanctuary's day: domain/motion.ts) and the workday it drives.
let hour = S1_START_HOUR;
const places = staffPlaces(L);
const areaById = new Map(L.areas.map((a) => [a.id, a]));

// The staff: one figure each, with the name over the head, following the workday along real routes.
interface Person {
  readonly f: CubeFigure;
  /** Where the figure stands (the figure's own root carries its pose's height). */
  readonly g: THREE.Group;
  readonly sign?: THREE.Object3D;
  /** D148: their places of today (their training and work floors change every day: data/jornada.ts). */
  plan: Record<Activity, Place>;
  act: Activity;
  at: Place;
  way?: Route;
  s: number;
  stride: number;
  /** Seconds before setting off for the new block (each leaves at a different moment, not all at once). */
  wait: number;
  readonly carpet: THREE.Object3D;
  readonly name: string;
  /** Taking a part in an area's challenge in the simulation (data/simulacion.ts): there, doing that, till it ends. */
  role?: { x: number; y: number; z: number; yaw: number; motion: string };
  /** Dressed for the current block of the day. */
  dressed?: boolean;
  /** The clothes of their block of the day (the wetsuit goes on over them while they swim up a trunk). */
  ropa?: Outfit;
  /** D81: a master of sanctuary 1 (data/maestros.ts): its data and its animal form. */
  maestro?: { readonly m: MaestroS1; readonly animal: MaestroAnimal };
  /** D93: a giant pig in its human form (its number); `mar`: since when (work clock, s) its giant form swims. */
  cerdo?: { readonly n: number; mar?: number };
}

/**
 * A flying carpet (Cold Sanctuary's CarpetPad network, «se va de un piso a otro y de un edificio a otro en
 * alfombra»): a woven rug of 1 × 1,8 m with its fringes, under whoever flies on it.
 */
const RUGS = [0x9a3b3b, 0x3b5f9a, 0x7a5a2a, 0x2f7a5a, 0x6a3b8a, 0xa0663a];
function carpetMesh(color: number): THREE.Object3D {
  const g = new THREE.Group();
  const rug = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 1.8), new THREE.MeshLambertMaterial({ color }));
  g.add(rug);
  const border = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.045, 1.6), new THREE.MeshLambertMaterial({ color: 0xe8c66a }));
  border.position.y = 0.002;
  g.add(border);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 1.5), new THREE.MeshLambertMaterial({ color }));
  g.add(inner);
  for (const z of [-0.93, 0.93]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 0.08), new THREE.MeshLambertMaterial({ color: 0xf2ead8 }));
    f.position.z = z;
    g.add(f);
  }
  g.visible = false;
  return g;
}
const people: Person[] = [];
for (const i of L.instances) {
  if (i.model !== "persona" || !i.name) continue;
  // Bulk rules for the people (overrides.ts «personas»): hidden, height, skin and clothes, for all or by name.
  const r = personRule(i.name);
  if (r.oculto) continue;
  const plan = places.get(i.name);
  if (!plan) continue;
  // Each one dressed as themself (looks.ts, from Cold Sanctuary's photos and sheets); bulk rules still win.
  const look = lookOf(i.name);
  const f = new CubeFigure(r.piel ?? look.skin, r.ropa ?? look.top, look.hair);
  f.dress({ ...look, ...(r.piel !== undefined ? { skin: r.piel } : {}), ...(r.ropa !== undefined ? { top: r.ropa } : {}) });
  // Their Blender model (persona-modelo.ts), unless a bulk rule recolours their skin or clothes.
  if (r.piel === undefined && r.ropa === undefined) f.modelar(i.name);
  const g = new THREE.Group();
  g.scale.setScalar((r.altura ?? 1) * (i.scale ?? 1) * (look.height / FIGURE_HEIGHT_M));
  g.add(f.root);
  scene.add(g);
  const s = textSign(i.name);
  s.scale.multiplyScalar(0.5);
  scene.add(s);
  const act = activityAt(hour);
  const carpet = carpetMesh(RUGS[people.length % RUGS.length]!);
  g.add(carpet);
  const p: Person = { f, g, sign: s, plan, act, at: plan[act], s: 0, stride: 0, wait: 0, carpet, name: i.name };
  settle(p);
  people.push(p);
}
/**
 * D81: the masters of sanctuary 1 (data/maestros.ts, docs/design/maestros-s1.md): one of each exploited species, with
 * the staff's jornada in their human form (s1-maestros.ts: the staff's figure with their species' head and tail), asleep
 * in their bed of the Residencia (T77, D98) and, in their free time, giant in their animal form on their meadow.
 */
maestroPlaces(L, MAESTROS_S1, pradoDe).forEach((plan, i) => {
  const m = MAESTROS_S1[i]!;
  const f = new CubeFigure(m.humana.piel, m.humana.ropa, m.humana.piel);
  f.dress({ hairStyle: "rapado", hair: m.humana.piel, skin: m.humana.piel, eyes: 0x1a120c, beard: "ninguna", build: 0.15, top: m.humana.ropa, pants: m.humana.pantalon, shoes: 0x2a2420, jaw: 0.8 });
  vestirAnimal(f, m.id);
  const g = new THREE.Group();
  g.scale.setScalar(m.humana.altura / FIGURE_HEIGHT_M);
  g.add(f.root);
  scene.add(g);
  const sign = textSign(m.nombre);
  sign.scale.multiplyScalar(0.5);
  scene.add(sign);
  const act = activityAt(hour);
  const carpet = carpetMesh(RUGS[(people.length + i) % RUGS.length]!);
  g.add(carpet);
  const animal = new MaestroAnimal(m.id, scene, f.root);
  const p: Person = { f, g, sign, plan, act, at: plan[act], s: 0, stride: 0, wait: 0, carpet, name: m.nombre, maestro: { m, animal } };
  settle(p);
  people.push(p);
});
/**
 * D148 (T112): the day the people's plans are for. Each day the shared jornada (modules/jornada) gives everyone another
 * training and work floor, mixed with others; at midnight (or on loading a game) their plans are those of the new day.
 */
let planDay = 0;
function refreshPlans(d: number, resettle = false): void {
  planDay = d;
  const st = staffPlaces(L, d);
  const ms = maestroPlaces(L, MAESTROS_S1, pradoDe, d);
  for (const p of people) {
    if (p.cerdo) continue;
    const plan = p.maestro ? ms[MAESTROS_S1.indexOf(p.maestro.m)] : st.get(p.name);
    if (!plan) continue;
    p.plan = plan;
    if (resettle && !p.way) {
      p.at = plan[p.act];
      settle(p);
    }
  }
}
/** D81: each master's form: the animal one, giant, at its meadow (free time); the human one elsewhere, asleep and on the way. */
function formaMaestro(p: Person, dt: number, i: number): void {
  const mm = p.maestro;
  if (!mm) return;
  // T77 (D98): they sleep in their bed in their human form; only their free time is spent giant on their meadow.
  const fuera = !p.way && p.wait <= 0 && p.act === "libre" && !p.role;
  mm.animal.tomar(fuera ? "animal" : "humana");
  const t = workClock + i * 1.7;
  const accion = Math.floor(t / 6) % 2 ? "comer" : "calma";
  mm.animal.update(dt, t, p.g.position, p.g.rotation.y, accion);
  if (p.sign) p.sign.position.y = p.g.position.y + (fuera ? mm.animal.largoM * 0.75 : 2.1);
}

/** What each solved step of a challenge looks like (the ships' «Pasos visibles», chores/application/step-visuals.ts). */
/** The steps a person is seen doing at a thing (its first challenge's), cached by model. */
const workActs = new Map<string, StepAct[]>();
function workOf(modelId: string | undefined): StepAct[] {
  if (!modelId) return [];
  let a = workActs.get(modelId);
  // On a machine's station only its exercise (adjusting and cleaning are done standing beside it).
  const all = () => retosFor(model(modelId), 0).slice(0, 1).flatMap((r) => r.chore.exercises.flatMap((_, i) => stepAnimation(r, modelId, i).acts));
  if (!a) workActs.set(modelId, (a = STATIONS[modelId] ? all().filter((v) => v.vessel?.startsWith("mov:")) : all()));
  return a;
}

/** A person stands (sits, lies) at their place. */
function settle(p: Person): void {
  p.g.position.set(p.at.x, p.at.y, p.at.z);
  p.g.rotation.y = p.at.yaw;
  p.f.pose(p.at.pose);
  p.sign?.position.set(p.at.x, p.at.y + 2.1, p.at.z);
}

/**
 * D47 (Berón 2026-12-10: «todos los miembros de los sanctuarys deben correr a sus puestos de trabajo a máxima
 * velocidad»): the members never walk to their places; they run (and swim) at the game's top speed
 * (aerial-sanctuary/domain/carrera.ts). The carpets keep their own ride.
 */
const PEOPLE_WALK_MS = CARRERA.corre;
const PEOPLE_SWIM_MS = CARRERA.nada;
/** Up to this many real seconds before a person sets off (D47: they hurry; before, up to a minute, ~1 h of the day). */
const LEAVE_SPREAD_S = 4;
/** The clock of the people's work gestures (s). */
let workClock = 0;
function movePeople(dt: number): void {
  workClock += dt;
  if (planDay !== day) refreshPlans(day);
  const todos = activityAt(hour);
  people.forEach((p, i) => {
    // D93: a pig keeps its own day (domain/cerdo-miembro.ts), not the staff's.
    const act = p.cerdo ? actoCerdo(p.cerdo.n) : todos;
    if (p.role) {
      // Playing their part in the simulation: at their station, the part's motion over and over.
      p.g.visible = true;
      p.carpet.visible = false;
      p.g.position.set(p.role.x, p.role.y, p.role.z);
      p.g.rotation.y = p.role.yaw;
      if (p.role.motion === "estrella") p.f.poseAngles(STAR_POSE);
      else p.f.poseAngles(motion(p.role.motion, workClock + i));
      // (The pose is only reached through update: without it the parts stood still, Berón 2026-11-24.)
      p.f.update(dt, 10);
      p.sign?.position.set(p.role.x, p.role.y + 2.1, p.role.z);
      return;
    }
    const inShot = !!stageStand && steps.framing && Math.hypot(p.g.position.x - stageStand.x, p.g.position.z - stageStand.z) < 1.3 && Math.abs(p.g.position.y - stageStand.y) < 1.5;
    p.g.visible = !inShot;
    if (p.sign) p.sign.visible = !inShot;
    if (act !== p.act || !p.dressed) {
      p.dressed = true;
      // The clothes of their schedule: their trade's at work and training, their own otherwise (Berón 2026-11-24).
      p.ropa = act === "tareas" || act === "entrenamiento" ? workOutfit(areaById.get(p.plan[act].area)?.furnish, p.name) : undefined;
      p.f.wear(p.ropa);
    }
    if (act !== p.act) {
      p.act = act;
      // Each one finishes what they were doing and leaves at their own moment.
      p.wait = hash01(i + 1, Math.floor(hour * 10) + 7) * LEAVE_SPREAD_S;
      p.way = undefined;
    }
    if (p.wait > 0 && (p.wait -= dt) <= 0) {
      const to = p.plan[act];
      const pos = p.g.position;
      p.way = route(wayBetween(L, { ...p.at, x: pos.x, y: pos.y, z: pos.z }, to));
      p.at = to;
      p.s = 0;
    }
    if (!p.way) {
      // At their place, they do its work: its challenge's steps one after another, each gesture its 2 s and a breath.
      const acts = p.at.pose === "stand" && p.wait <= 0 ? workOf(p.at.work) : [];
      if (acts.length && Math.hypot(p.g.position.x - camera.position.x, p.g.position.y - camera.position.y, p.g.position.z - camera.position.z) < 60) {
        const cyc = STEP_SECONDS + 0.8;
        const k = (workClock + i * 1.37) / cyc;
        const v = acts[Math.floor(k) % acts.length]!;
        const t = Math.min(1, (k % 1) * (cyc / STEP_SECONDS));
        p.f.poseAngles(gesture(v, t, workClock, false));
      }
      p.f.update(dt);
      return;
    }
    const here = along(p.way, p.s);
    // On a carpet: like a car, speeding up and slowing down (domain/motion.ts flightSpeed, 12 m/s cruise).
    p.s += (here.fly ? flightSpeed(p.way, p.s) : here.swim ? PEOPLE_SWIM_MS : PEOPLE_WALK_MS) * dt;
    const q = along(p.way, p.s);
    p.carpet.visible = q.fly && !q.done;
    p.f.wearMask(q.swim && !q.done);
    p.f.wear(q.swim && !q.done ? BUCEO : p.ropa);
    if (q.done) {
      p.way = undefined;
      settle(p);
    } else {
      p.g.position.set(q.x, q.y, q.z);
      if (!Number.isNaN(q.yaw)) p.g.rotation.y = q.yaw;
      p.sign?.position.set(q.x, q.y + 2.1, q.z);
      if (q.fly) p.f.pose("lotus");
      else if (q.swim) p.f.pose("glide");
      // Running (a sprint's cadence: the stride does not follow the fiction's speed).
      else p.f.run((p.stride += dt * 14));
    }
    p.f.update(dt);
  });
  people.forEach((p, i) => formaMaestro(p, dt, i));
}

// The animals: the wandering ones walk their territories (domain/motion.ts wanderAt), all move their jointed
// bodies (domain/animal-body.ts): legs, flippers, flukes and wings while they go, a slow sway at rest.
let wildT = 0;
const moving = new Set(world.movers.map((m) => m.it));
/** Their lives and activities (application/wildlife.ts), on the real calendar: game day 0 is today's date. */
const yearDay0 = Math.floor((Date.now() - Date.UTC(new Date().getUTCFullYear(), 0, 1)) / 86_400_000);
// T28 (D6): their journeys round the ring, across the caps and up to the trees' tops (data/viajes.ts).
const viajes = planViajes(L.instances, L.towers);
const wild = new Wildlife(L.instances, world.movers.map((m) => m.it).filter((it) => !it.wander!.climb), yearDay0, viajes);
// The work submarine (layout.ts submarineDive): five minutes in its bay, out down its trunk to the lagoon at 1,5 m/s
// (a Triton 3300/3 does up to 3 knots), two minutes there, and back.
const sub = L.submarine && (() => {
  const it = L.instances[L.submarine.index]!;
  const key = `${it.model}|${it.tint ?? ""}`;
  const n = L.instances.slice(0, L.submarine.index).filter((o) => o.model === it.model && (o.tint ?? "") === (it.tint ?? "")).length;
  return { it, mesh: world.meshes.get(key), n, route: route(L.submarine.route) };
})();
const subM = new THREE.Matrix4();
const subQ = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
function moveSubmarine(): void {
  if (!sub?.mesh) return;
  const p = shuttle(sub.route, wildT, 1.5, 300, 120);
  const sc = sub.it.scale ?? 1;
  subQ.setFromAxisAngle(UP, p.moving || p.y < sub.it.y - 0.1 ? p.yaw + Math.PI : sub.it.rot);
  subM.compose(new THREE.Vector3(p.x, p.y, p.z), subQ, new THREE.Vector3(sc, sc, sc));
  sub.mesh.setMatrixAt(sub.n, subM);
  sub.mesh.instanceMatrix.needsUpdate = true;
  sub.mesh.computeBoundingSphere();
}
// The drifting iceberg (Icebergs.cs: 0,2 m/s between its two points, about 38 min a way) and its visitors with it.
const berg = L.drift && (() => {
  const it = L.instances[L.drift.index]!;
  const key = `${it.model}|${it.tint ?? ""}`;
  const n = L.instances.slice(0, L.drift.index).filter((o) => o.model === it.model && (o.tint ?? "") === (it.tint ?? "")).length;
  return { it, mesh: world.meshes.get(key), n, visitors: new Set(L.drift.visitors.map((i) => L.instances[i]!)) };
})();
let bergDx = 0;
let bergDz = 0;
function moveIceberg(): void {
  if (!berg?.mesh || !L.drift) return;
  const p = drift(L.drift.a, L.drift.b, 0.2, wildT);
  bergDx = p.x - berg.it.x;
  bergDz = p.z - berg.it.z;
  const d = model(berg.it.model).size;
  bergSolid = { x0: p.x - d.x / 2, x1: p.x + d.x / 2, z0: p.z - d.z / 2, z1: p.z + d.z / 2, y0: -40, y1: berg.it.y + d.y };
  const sc = berg.it.scale ?? 1;
  subQ.setFromAxisAngle(UP, berg.it.rot);
  subM.compose(new THREE.Vector3(p.x, berg.it.y, p.z), subQ, new THREE.Vector3(sc, sc, sc));
  berg.mesh.setMatrixAt(berg.n, subM);
  berg.mesh.instanceMatrix.needsUpdate = true;
  berg.mesh.computeBoundingSphere();
}
function moveAnimals(dt: number): void {
  wildT += dt;
  // K4 (s1-tratos.ts): how each wild animal treats her now (warns, charges, plays), before they move.
  // 2026-12-17 (Berón: «me he acercado a varios osos polares y no me han atacado»): flying with «Volar» no longer calms
  // them: only out of reach (more than ALTO_M over them, s1-tratos.ts) is she safe; on a carpet she rides past.
  tratosS1.frame(dt, body, !!challenge || poderosos.active || flying, grimorio.defendiendo());
  wild.step(dt, wildT, day + hour / 24, { x: body.x, z: body.z });
  moveSubmarine();
  moveIceberg();
  // Near the camera the animals of the morphology library are drawn with their skeleton, doing their gesture from what
  // they do (fauna/domain/gesto-conducta.ts: swimming in the sea, grazing, watching, resting…).
  world.pool.empezar(camera.position, wildT);
  for (const { herd, index, it } of world.animals) {
    if (poderosos.hides(it)) {
      herd.hide(index);
      continue;
    }
    const t = wildT + index * 0.37;
    const a = wild.get(it);
    // T28: what it does picks the gallery's action of its species (data/conductas-escena.ts): the bear defending her
    // cubs threatens, the whale jumps, the reindeer eats its lichen up on the tree.
    if (a) herd.pose(index, a.x, a.y, a.z, a.yaw, t, a.moving, a.scale, accionDeConducta({ nada: a.nada ?? it.area === "mar", vuela: !!a.vuela, mueve: a.moving, haciendo: a.haciendo ?? a.intent?.doing ?? a.act?.mode, acciones: accionesDe(it.model) }), a.enAccion);
    else if (moving.has(it)) {
      const w = it.wander!;
      const p = wanderAt({ x: w.x, z: w.z }, w.r, w.seed, wildT + w.seed, w.speed);
      // Up and down its trunk: a slow swim from the root under the ice to the top and back (~0,4 m/s vertically).
      const y = w.climb ? w.climb.y0 + (w.climb.y1 - w.climb.y0) * (0.5 - 0.5 * Math.cos(((wildT + w.seed) * 0.8) / (w.climb.y1 - w.climb.y0))) : it.y;
      herd.pose(index, p.x, y, p.z, p.yaw, t, p.moving || !!w.climb, it.scale ?? 1, gestoDeConducta({ nada: it.area === "mar" || !!w.climb, mueve: p.moving || !!w.climb }));
    } else if (berg?.visitors.has(it)) herd.pose(index, it.x + bergDx, it.y, it.z + bergDz, it.rot, t, false, it.scale ?? 1, "calma");
    else herd.pose(index, it.x, it.y, it.z, it.rot, t, false, it.scale ?? 1, "calma");
  }
  world.pool.terminar();
  for (const h of world.herds) h.commit();
}

const avatar = personFigure("Doménica");
avatar.root.scale.setScalar(0.92);
const rig = new THREE.Group();
// T78 (D100: «los cambios de talla… a veces no cambian el tamaño»): her size (the «Talla» spell) scales from her feet, as
// in sanctuary 3; before, in this sanctuary only the camera knew of it and her figure kept its size.
const tallaRig = new THREE.Group();
tallaRig.add(avatar.root);
rig.add(tallaRig);
scene.add(rig);
// The powerful ones (T22, s1-poderosos.ts): the friendly duel with the bear, the walrus, the whales, the wolves and the orcas.
const poderosos = new PoderososPlay(root, scene, world.animals, wild, avatar, rig, {
  say: (t, sec) => say(t, sec),
  agua: (x, y, z) => {
    const w = body.motion === "agua" ? waterAt(near(x, z), x, y, z) : undefined;
    return w && { top: w.yTop, bottom: w.yBottom };
  },
  zoom: (dir) => walker.holdZoom(dir),
  // Its own pad again, and A, X and the gears' words on L and R as they are now (refreshFlyPad, next frame).
  backToPad: () => {
    GamePad.use(root, "santuario-1", padSetup);
    flyPadKey = "";
  },
  mark: () => autoSave.mark("reto"),
  aprender: (quien) => {
    const h = hechizoQueEnsena(quien);
    if (!h || !grimorio.aprender(h.id)) return undefined;
    GamePad.refreshGrimorio();
    return h.nombre;
  },
  // T31: her spells play in the duel too.
  grimorio: (aplicar) => grimorio.padDuelo(aplicar),
  // 2026-12-16 (Berón: «los controles son globales… sin excepciones»): the sanctuary's own Tareas, Mapa, settings and gears.
  globales: {
    plus: { label: "Tareas", open: () => openTareas() },
    areas: () => areasWindow.open(),
    home: () => padSetup.home?.(),
    marcha: (dir) => cambiaMarcha(dir),
    muestraMarchas: () => muestraMarchas(),
  },
});
/** «Ir» (the Mapa, Tareas) during a friendly duel: it ends first, cleanly, as when she leaves it with its ×. */
function dejarDuelo(): void {
  if (poderosos.active) poderosos.end("Duelo dejado: se puede volver a jugar cuando quieras");
}
const myCarpet = carpetMesh(0x2f7f8f);
rig.add(myCarpet);
/** Flying on a carpet now («Ir» between floors and buildings). */
let flying = false;

const EYE_M = 1.45;
/** Swimming at the surface, her eyes this far over the water (m). */
const EYE_OVER_WATER_M = 0.3;
const WALK_MS = PASO_HIELO.andar;
const SWIM_MS = PASO_HIELO.nadar;
let body: Body = placeAt(near(L.start.x, L.start.z), L.start.x, L.start.y + 0.01, L.start.z)!;
let yaw = L.start.yaw;
/**
 * Walking, sprinting (Correr: domain/effort.ts), swimming, jumping, climbing and falling off edges: the same moves as
 * sanctuary 3 (aerial-sanctuary/application/free-walk.ts). It also keeps where her body faces and her gait's phase.
 */
const walk = new FreeWalk(near, { walk: WALK_MS, swim: SWIM_MS, current: (a) => (treeWater(a) ? TREE_CURRENT : 1) }, yaw);
let pitch = 0;
let thirdPerson = false;
/** Third-person camera distance (the test hook sets it for overviews). */
let camDist = 3.6;

const ui = document.createElement("div");
ui.className = "cab-ui";
ui.innerHTML = `<div class="cab-where"></div><div class="cab-toast" role="status"></div>`;
root.appendChild(ui);
const whereEl = ui.querySelector<HTMLElement>(".cab-where")!;
// The HUD corner: where-line and her needs, small words with no background (ui/corner-hud.ts, docs/design/hud.md).
cornerHud(whereEl);
const toast = ui.querySelector<HTMLElement>(".cab-toast")!;
let toastFor = 0;
function say(text: string, seconds = 4): void {
  toast.textContent = text;
  toast.classList.add("on");
  toastFor = seconds;
}

const walker = new Walker(root, { move: "s3-move room-move", look: "s3-look room-look", moveLabel: "Moverse" }, moveJoystick("santuario-terrestre"));
walker.camera = camera;
walker.enabled = true;
const menu = new RootMenu(ui, "cab-menu", "Menú");
const viewBtn = menu.add({ className: "s1-view", icon: ICON.eye, label: "Vista: 1ª persona", key: "V", order: 0, pad: true }, () => toggleView());
function toggleView(): void {
  thirdPerson = !thirdPerson;
  menu.relabel(viewBtn, `Vista: ${thirdPerson ? "3ª" : "1ª"} persona`, "V");
}

// --- Áreas: the map window with every place of the sanctuary and «Ir» (the real way, or teleport if she chose it) ---
// One place, no service repeated: Tareas, Áreas and the carpets show it all, their gear only Viaje/Teletransporte.
wholePlace("Todo el santuario");
// T113 (D141): the Mapa and the Tareas from the plan, as the binding test checks them (application/mapa-s1.ts).
// H2 (T127): only its places of interest (application/mapa-s1.ts destinosS1), in the chips of the 2 and the 3.
const goable = destinosS1(L);
const areaBox = (a: (typeof L.areas)[number]) => cajaDeArea(L, a);
function nodosArea2(): AreaMap["nodes"] {
  const tierra = goable.find((a) => a.id === "hielo:Glaciar") ?? goable[0]!;
  return AREA2_S1.sitios().map((q, i) => ({
    ...lugarArea2(q),
    desc: q.desc,
    goal: `${AREA2_PREFIJO}${q.id}`,
    fixture: `${AREA2_PREFIJO}${q.id}`,
    centre: { x: tierra.x + (i - 3) * 6, y: tierra.y + 2, z: tierra.z },
    half: { x: 2, y: 2, z: 2 },
    category: AREA2_S1.chip,
    scope: { casquete: capAt(tierra.x, tierra.z) },
  }));
}
/** «Personajes» → its places: the protector's (the moving place that is not the migration) and the womb's. */
const sitioProtectorArea2 = (): string => AREA2_S1.sitios().find((q) => q.movil && q.id !== "migracion")?.id ?? AREA2_S1.llegada;
/** K7 (K5): the 1's second area open now, whether it is loading, and the place of it she chose last (declared early: goTo reads them). */
let area2: SegundaAreaEscena | undefined;
let yendoArea2 = false;
/** The second area's place she chose last (while it loads, the newest). */
let destinoArea2: string | undefined;
/** Where the second area's places are boxed on the ice's map (by the land island, or the first place). */
const PASO_AREA2_EN = (() => {
  const c = nodosArea2()[0]!.centre;
  return { x: c.x, y: c.y, z: c.z };
})();
const s1Map: AreaMap = {
  vehicle: "santuario-1",
  nodes: [...goable.map((a) => ({
    id: a.id,
    label: etiquetaS1(a),
    desc: a.desc,
    goal: a.id,
    fixture: a.id,
    ...areaBox(a),
    category: chipS1(a),
    scope: { casquete: a.id.startsWith("hielo:") ? a.id.split(":")[1]! : capAt(a.x, a.z), ...(a.link ? { edificio: a.link.tower } : {}) },
  })),
  // K7 (B6; K5 made it the tundra): the 1's second area, data/segunda-area.ts (today the Serengeti): its places (a chunk
  // of its own, src/s1-segunda-area.ts), boxed by the land island (ours); «Ir» loads it, any place of the ice brings her back.
  ...nodosArea2()],
  links: [],
  // The buildings themselves (trunk, floor slabs, rings) and the caps, so a chosen building is seen as itself.
  structure: [
    ...L.towers.flatMap((t) => {
      const sc = { edificio: t.id, casquete: capAt(t.x, t.z) };
      const box = (r: { x0: number; x1: number; z0: number; z1: number }, y: number, hy: number) => ({ centre: { x: (r.x0 + r.x1) / 2, y, z: (r.z0 + r.z1) / 2 }, half: { x: (r.x1 - r.x0) / 2, y: hy, z: (r.z1 - r.z0) / 2 } });
      const TR = t.trunkHalf + TREE.wall.value;
      return [
        { centre: { x: t.x, y: t.rootHeight / 2, z: t.z }, half: { x: TR, y: t.rootHeight / 2, z: TR }, scope: sc, kind: "tronco" as const },
        ...t.floors.map((f) => ({ ...box(f.rect, f.y, 0.25), scope: sc, kind: "piso" as const })),
        ...t.rings.flatMap((r) => r.rects.map((q) => ({ ...box(q, r.y, 0.15), scope: sc, kind: "anillo" as const }))),
      ];
    }),
    ...LOBES.filter((l) => l.r > 0).map((l) => ({ centre: { x: l.x, y: -0.2, z: l.z }, half: { x: l.r * 0.85, y: 0.2, z: l.r * 0.85 }, scope: { casquete: capOf(l) }, kind: "hielo" as const })),
  ],
};
/** Where «Ir» takes her in an area: past its door on a floor or ring, the middle of a cap, the lagoon's water (A2: its test). */
const arrival = llegadaS1;
/** The route she is being walked along («Ir» by the real way); any touch of the sticks hands her back. */
let auto: { way: Route; s: number; to: Place } | undefined;
/** The carpet's heading while flying (its own, not the camera's). */
let rideYaw = 0;
function goTo(id: string): void {
  dejarDuelo();
  // K7: a place of the second area loads it (or, in it, goes there); a place of the ice, from there, brings her back.
  if (id.startsWith(AREA2_PREFIJO)) return void enterArea2(id.slice(AREA2_PREFIJO.length));
  // While the second area loads (its cover is up), a place of the ice waits: it opens, and from it the Mapa brings her back.
  if (yendoArea2) return say(`Cargando ${AREA2_S1.chip}…`, 2);
  leaveArea2();
  const a = areaById.get(id);
  if (!a) return;
  const to = arrival(a);
  if (settings.value.taskTravel === "teletransporte") {
    // A2: the walk world round where she arrives, at its height (the solids of her old floor are of no use there).
    nearY = to.y;
    body = placeAt(near(to.x, to.z), to.x, to.y + 0.01, to.z) ?? body;
    yaw = to.yaw;
    return;
  }
  auto = { way: route(wayBetween(L, { area: body.area, x: body.x, y: body.y, z: body.z, yaw, pose: "stand" }, to)), s: 0, to };
}
function frameAuto(dt: number): boolean {
  if (!auto) return false;
  const mv = walker.move();
  if (mv.forward || mv.right) {
    if (flying) return true;
    auto = undefined;
    missionGoing = undefined;
    body = placeAt(near(body.x, body.z), body.x, body.y + 0.3, body.z) ?? body;
    return false;
  }
  const here = along(auto.way, auto.s);
  auto.s += (here.fly ? flightSpeed(auto.way, auto.s) : here.swim ? SWIM_MS : WALK_MS) * dt;
  const q = along(auto.way, auto.s);
  if (q.done) {
    body = placeAt(near(auto.to.x, auto.to.z), auto.to.x, auto.to.y + 0.01, auto.to.z) ?? body;
    yaw = auto.to.yaw;
    auto = undefined;
    flying = false;
    arrived();
    return true;
  }
  if (!q.fly) walk.stride += Math.hypot(q.x - body.x, q.z - body.z) * 3;
  // On a carpet the flight keeps its own heading: the camera looks around freely and moves nothing (Berón 2026-11-20:
  // «el viaje en alfombra es automático y no debería verse afectado por los controles de movimiento ni cámara»).
  if (!Number.isNaN(q.yaw)) {
    if (q.fly) rideYaw = q.yaw + Math.PI;
    else yaw = q.yaw + Math.PI;
  }
  if (q.fly && !flying && Number.isNaN(q.yaw)) rideYaw = yaw;
  flying = q.fly;
  body = { x: q.x, y: q.y, z: q.z, motion: q.swim ? "agua" : "gravedad", area: "" };
  return true;
}
/** The gear's scope (Berón 2026-11-19): the whole sanctuary, a cap or a tree-building, like the carpets' choice. */
const s1Scopes = [
  { kind: "edificio", label: "Edificios", options: L.towers.map((t) => ({ id: t.id, label: t.building })) },
  { kind: "casquete", label: "Casquetes", options: CAPS.map((c) => ({ id: c, label: CAP_NAME[c] ?? c })) },
] as const;
/** «Automático»: the building she is in (its floors, rings or trunk), else the cap she stands on. */
function s1ScopeAt(): { kind: string; id: string } {
  const tower = areaById.get(body.area)?.link?.tower ?? L.towers.find((t) => body.area.startsWith(`${t.id}:`))?.id;
  return tower ? { kind: "edificio", id: tower } : { kind: "casquete", id: capAt(body.x, body.z) };
}
/** The map of Áreas with its hierarchy (buildings and caps), the shared scope of every level. */
const s1Scoped: AreaMap = { ...s1Map, scopes: s1Scopes };
/** Seen from the side: the tree-buildings stand, their floors one over the other (its «modo más visible»). */
const S1_MAP_VIEW = { yaw: 0.5, elevation: 0.18, zoom: 1 };
const planosMapa = planosS1(L);
const areasWindow = new AreasWindow(root, {
  here: () => "santuario-1",
  map: () => s1Scoped,
  whole: "Todo el santuario",
  scopeAt: s1ScopeAt,
  view: S1_MAP_VIEW,
  at: () => (areaById.has(body.area) ? body.area : undefined),
  go: (n) => goTo(n.id),
  // «Personajes» (Berón ronda 5): everyone of the sanctuary where she is now; «Ir» goes to her. D153 (T116): from its
  // census (application/personajes.ts: the staff, the maestros, the pig in both its forms and the anaconda), all of them.
  people: () => personasS1(),
  // H7, A6 (T127): each place's plan from its data (application/mapa-s1.ts planosS1) and each person's portrait.
  plano: (n) => planosMapa.get(n.id),
  retratos: new RetratosMiniatura(),
  goPerson: (name) => goToPerson(name),
});
/** «Ir» to a person (the Mapa's «Personajes»): beside her now by teleport; by the real way, to where she is (or is going). */
function personasS1(): AreaPerson[] {
  const ahora = (c: Personaje): PersonajeAhora | undefined => {
    const p = people.find((q) => q.name === c.id);
    if (p) return { desc: `${c.clase === "humano" ? "" : `${claseDe(c)} · `}${p.way ? "Hacia" : "En"} ${areaById.get(p.at.area)?.label ?? p.at.area}`, at: { x: p.g.position.x, y: p.g.position.y, z: p.g.position.z } };
    if (c.id === PROTECTOR_S1.id) {
      const h = guardian.cabeza;
      return { desc: `${claseDe(c)} · ${guardian.que(hour, partoAhora)}`, at: { x: h.x, y: h.y, z: h.z } };
    }
    // K7: the second area's guardian and emblem: on the ice's map, where its places are (its chip's boxes).
    if (c.id === GUARDIAN_AREA2_S1.id || c.id === EMBLEMA_AREA2_S1.id) {
      return { desc: `${claseDe(c)} · en ${AREA2_S1.nombre.charAt(0).toLowerCase()}${AREA2_S1.nombre.slice(1)} (la segunda área del 1)`, at: { ...PASO_AREA2_EN } };
    }
    if (c.id === EMBLEMA_S1.id) {
      const e = pigs.sacoEn;
      return { desc: `${claseDe(c)} · en la esfera de agua: ${cerdoStage(CERDO.k).label}`, at: { x: e.x, y: e.y, z: e.z } };
    }
    return undefined;
  };
  const a0 = L.areas[0];
  return personajesDe(censoS1(cerdos.map((c) => c.n)), ahora, () => ({ x: a0?.x ?? 0, y: a0?.y ?? 0, z: a0?.z ?? 0 }));
}
function goToPerson(name: string): void {
  dejarDuelo();
  // K7: the second area's two, there (by its protector, or by the emblem's womb).
  // O16: to them where they are now, and with them until she moves the stick (s1-segunda-area.ts ir).
  if (name === GUARDIAN_AREA2_S1.id || name === EMBLEMA_AREA2_S1.id) return void enterArea2(name === GUARDIAN_AREA2_S1.id ? sitioProtectorArea2() : SITIO_CRIA);
  if (yendoArea2) return say(`Cargando ${AREA2_S1.chip}…`, 2);
  leaveArea2();
  const p = people.find((q) => q.name === name);
  // Where they are now: a person (staff, maestro, a born pig), the anaconda's head or the pig in its globe.
  const donde = (): { x: number; y: number; z: number } | undefined => {
    const q = people.find((r) => r.name === name)?.g.position;
    if (q) return { x: q.x, y: q.y, z: q.z };
    if (name === PROTECTOR_S1.id) return { ...guardian.cabeza };
    if (name === EMBLEMA_S1.id) return { ...pigs.sacoEn };
    return undefined;
  };
  const q = donde();
  // O16 (Berón 2026-12-16 21:41): «Personajes» always teleports to them and keeps with them (before, only with teleport chosen).
  if (q) {
    // A1 (T127): in front of them, where they are now, and with them until she moves the joystick (tasks/application/seguir.ts).
    const label = p?.name ?? personasS1().find((r) => r.id === name)?.name ?? name;
    const ya = aparecerJunto(q);
    siguiendo.empezar(label, donde, ya ? body : undefined);
    say(ya ? `Junto a ${label}: vas con él hasta que muevas el joystick` : `${label} va volando en su alfombra: apareces a su lado en cuanto se pose (si no te mueves)`, 5);
    return;
  }
  if (!p) {
    // D153 (T116): by the real way, the anaconda or the pig in its globe: to the place of the Map nearest to it.
    const r = personasS1().find((x) => x.id === name);
    if (!r) return;
    let best: { id: string; d: number } | undefined;
    for (const a of goable) {
      const d = Math.hypot(a.x - r.at.x, a.y - r.at.y, a.z - r.at.z);
      if (!best || d < best.d) best = { id: a.id, d };
    }
    if (best) goTo(best.id);
    return;
  }
  const to: Place = { ...p.at, x: p.at.x + 1, yaw: p.at.yaw };
  auto = { way: route(wayBetween(L, { area: body.area, x: body.x, y: body.y, z: body.z, yaw, pose: "stand" }, to)), s: 0, to };
}
/** A1: whom she keeps by after «Ir» to a person with teleport (the same as in the 2 and the 3). */
const siguiendo = new Seguimiento();
/**
 * A1: in front of them, facing them, on a floor at their height (or swimming by them). While they fly on their carpet
 * there is nothing to stand on by them: she stays where she is (never falling) and appears by them when they land.
 */
function aparecerJunto(q: { x: number; y: number; z: number }): boolean {
  nearY = q.y;
  // In front of them where there is floor at their height and no furniture; else where they are (in the water).
  for (const p of puntosJunto(q)) {
    const w = near(p.x, p.z);
    const b = placeAt(w, p.x, p.y + 0.5, p.z);
    if (!b || Math.abs(b.y - q.y) >= 3 || blocked(w, b.x, b.y, b.z)) continue;
    auto = undefined;
    body = b;
    // This scene's yaw looks the other way from the walk's heading of the 2 and the 3 (frameAuto: q.yaw + π).
    yaw = walk.facing = p.yaw + Math.PI;
    return true;
  }
  const at = placeAt(near(q.x, q.z), q.x, q.y + 0.5, q.z);
  if (!at) return false;
  auto = undefined;
  body = at;
  return true;
}
/** A1: each frame, by them while she does not move; she leaves them by moving (or when a reto or a flight takes her). */
function frameSiguiendo(dt: number): void {
  if (siguiendo.activo) {
    const mv = walker.move();
    const p = siguiendo.frame(dt, mv.forward !== 0 || mv.right !== 0 || !!auto || !!challenge || poderosos.active || vuelo.flying || !!crownPlay.riding, body);
    // O16: with them, the same gap, where there is floor (or water) for her there; else, by them again.
    const b = p?.en && !p.lejos ? placeAt(near(p.en.x, p.en.z), p.en.x, p.en.y + 0.5, p.en.z) : undefined;
    if (p?.en && b && Math.abs(b.y - p.en.y) < 3 && !blocked(near(b.x, b.z), b.x, b.y, b.z)) body = b;
    else if (p && (p.lejos || p.en) && aparecerJunto(p.q)) siguiendo.fijar(body);
  }
  // O16: the stick says she follows (moving it lets go).
  walker.sigue(siguiendo.activo);
}
RootMenu.global({ className: "areas-btn", icon: ICON.areas, label: "Mapa", window: "areas", order: 2, pad: true }, () => areasWindow.open()).show(true);

// --- Alfombras: a station on every floor and ring, each crown and each foot (data/alfombras.ts) -------------------
// The stations' view and window are shared with sanctuary 3's hollow mountain (adapters/three/carpet-stations.ts,
// ui/carpet-stations.ts).
const carpetsView = new CarpetStationsView(scene, L.carpets);
const CARPET_DESC: Record<CarpetStation["kind"], string> = { piso: "Su estación de alfombras", copa: "En la copa: alfombras del edificio y del santuario (a las otras copas y pies)", pie: "En el hielo, junto a la puerta del tronco" };
const carpets = new CarpetStations(root, {
  vehicle: "santuario-1",
  stations: L.carpets,
  // What a station's carpets reach: its building (from a crown, also the others' crowns and feet).
  node: (s, st) => ({ label: s.kind === "piso" ? s.label : `${s.label} (${s.building})`, desc: s.kind === "piso" ? (areaById.get(s.area)?.desc ?? CARPET_DESC.piso) : CARPET_DESC[s.kind], category: st.reach === "santuario" ? s.building : s.kind === "piso" ? "Pisos" : "Copa y pie" }),
  structure: (shown) => {
    const towers = new Set(shown.map((s) => s.tower));
    return (s1Map.structure ?? []).filter((b) => b.kind === "tronco" && towers.has(b.scope?.edificio ?? ""));
  },
  whole: "Todo el santuario",
  view: S1_MAP_VIEW,
  teleport: (to) => {
    body = placeAt(near(to.x, to.z), to.x, to.y + 0.01, to.z) ?? body;
    yaw = Math.atan2(to.out.x, to.out.z);
  },
  fly: (from, to) => {
    auto = { way: route(carpetRoute({ ...L.world, towers: L.towers }, from, to)), s: 0, to: { area: to.area, x: to.x, y: to.y, z: to.z, yaw: Math.atan2(to.out.x, to.out.z), pose: "stand" } };
  },
});
const carpetsWindow = carpets.window;
/** The station she stands on: the carpets' window is its own (where its carpets reach, its own travel setting). */
let station: CarpetStation | undefined;

// --- Misiones: the workday's missions on the same map window (docs/design/misiones-y-jornada.md §3) ---------------
/** The day of the sanctuary (the clock wraps at midnight) and the missions done today. */
let day = 0;
let doneToday = new Set<string>();
/** Each mission's machine: the first copy of its model on its floor. */
const missionAt = new Map<string, { it: (typeof L.instances)[number]; i: number; area: (typeof L.areas)[number] }>();
for (const ms of MISSIONS) {
  const at = sitioDeMision(L, ms);
  if (at) missionAt.set(ms.id, at);
}
const REWARD_OF = (ms: Mission) => retosFor(model(ms.model), missionAt.get(ms.id)!.i)[ms.reto ?? 0]!;
const hourText = (h: number) => `${Math.floor(h)}:${String(Math.floor((h % 1) * 60)).padStart(2, "0")}`;
/** The mission she is walking to: its challenge opens when she arrives. */
let missionGoing: Mission | undefined;
function doMission(ms: Mission): void {
  dejarDuelo();
  // K7: while the second area loads (its cover is up) nothing of the ice starts.
  if (yendoArea2) return say(`Cargando ${AREA2_S1.chip}…`, 2);
  const at = missionAt.get(ms.id)!;
  const r = REWARD_OF(ms);
  if (body.area === at.area.id) {
    missionGoing = undefined;
    return openReto(r, (ok) => ok && doneToday.add(ms.id));
  }
  missionGoing = ms;
  goTo(at.area.id);
  if (settings.value.taskTravel === "teletransporte") arrived();
  else say(`De camino a «${ms.title}»: su reto se abre al llegar`, 5);
}
/** At the end of «Ir»: the mission she was going to opens. */
function arrived(): void {
  const ms = missionGoing;
  missionGoing = undefined;
  if (!ms) return;
  const it = missionAt.get(ms.id)!.it;
  openReto(REWARD_OF(ms), (ok) => ok && doneToday.add(ms.id), { x: it.x, y: it.y, z: it.z, sy: model(it.model).size.y, modelId: it.model, rot: it.rot, plan: it.plan });
}
const REWARD_TEXT = { comida: "no pasar hambre", compania: "compañía", fuerza: "fuerza", salud: "salud" } as const;
/**
 * The missions window is the mission guide (ui/mission-guide.ts, docs/design/guia-de-misiones.md; Berón 2026-11-28:
 * «las misiones deben aprovechar el sistema y modal del microcosmos»): a coloured plan of the sanctuary with her
 * missions of today numbered in their hours, then every mission with «Ir», its lock and why; and the arrow and the beam
 * of light to the one she is on.
 */
const missionsWindow = new GuideWindow(root, { window: "misiones", bodyClass: "in-missions" });
const MISSION_ICON: Record<Mission["category"], string> = { Comer: "🍽️", Cocinar: "🍳", Yoga: "🧘", Ejercicio: "🏋️", "Alimentar animales": "🐄", "Programar mentes": "🧠", Campo: "🌾", "Curar personas": "🩺", "Curar animales": "🐾", Plantas: "🌱", Limpieza: "🧹", Trabajo: "🛠️" };
/** The sanctuary's plan for the guide: the sea, the caps and the land, and each tree's base with its name. */
const s1Plan = (() => {
  const ground = L.world.floors.filter((f) => Math.abs(f.y) < 3 && f.area.startsWith("hielo:"));
  const box = planBox([...ground, ...L.towers.map((t) => t.base)]);
  const u = planUnit(box);
  const svg = [
    // The ground comes in 5 m strips: each drawn with an edge of its colour so they join.
    ...ground.map((f) => {
      const c = f.area.startsWith("hielo") ? "#eef7fb" : "#9aa86a";
      return planRect(f, c, `stroke="${c}" stroke-width="${(1.5 * u).toFixed(1)}"`);
    }),
    ...L.towers.map((t) => `<circle cx="${t.x.toFixed(1)}" cy="${t.z.toFixed(1)}" r="${((t.base.x1 - t.base.x0) / 2).toFixed(1)}" fill="#3a2c20" stroke="#8a6a42" stroke-width="${(2 * u).toFixed(1)}"/><circle cx="${t.x.toFixed(1)}" cy="${t.z.toFixed(1)}" r="${(8 * u).toFixed(1)}" fill="#5f8a3a"/>${planLabel(t.x, t.base.z0 - 4 * u, t.building, u, "#fff")}`),
    planLabel(0, 0, "Mar de las ballenas", u, "#d8f0ff"),
  ].join("");
  return { box, ground: "#2f6f9a", svg };
})();
/** Her missions of today in their hours (the roster), then the rest. */
function missionOrder(): Mission[] {
  const mine = [...rosterOf(day, MISSIONS).entries()].sort((a, b) => a[0] - b[0]).map(([, id]) => MISSIONS.find((q) => q.id === id)!).filter((ms) => ms && missionAt.has(ms.id));
  return [...new Set([...mine, ...MISSIONS.filter((ms) => missionAt.has(ms.id))])];
}
/** The mission she is on: the one she walks to, else the block's own now. */
function activeMission(): Mission | undefined {
  return missionGoing ?? MISSIONS.find((ms) => missionAt.has(ms.id) && (missionState(ms.id, day, hour, MISSIONS, doneToday) as { now?: boolean }).now);
}
/** Where an initiation step is done: its floor's first thing of its model. */
function iniciacionCosa(q: (typeof INICIACION)[number]) {
  return sitioDeIniciacion(L, q);
}
/**
 * T74 (Berón 2026-12-11: «el botón de tareas debería estar entre los controles… dos modales, una que muestra las misiones
 * y otra que muestra la jornada (tareas)»): the pad's «+» Tareas opens the guide in the view last seen, and its toggle
 * switches between Misiones (the story: her initiation, then the powerful ones) and Jornada (the workday's missions).
 */
let vistaGuia: "misiones" | "jornada" = "jornada";
const vistasGuia = (on: "misiones" | "jornada") => [
  { label: "Misiones", on: on === "misiones", run: () => openMissions() },
  { label: "Jornada", on: on === "jornada", run: () => openJornada() },
];
function openTareas(): void {
  if (missionsWindow.visible) return missionsWindow.close();
  return vistaGuia === "misiones" ? openMissions() : openJornada();
}
/** Misiones: her initiation (data/iniciacion.ts), «Ir» to each step; once initiated, the powerful ones (T22). */
function openMissions(): void {
  vistaGuia = "misiones";
  const cur = iniciada(INICIACION, iniciacion) ? undefined : pasoActual(INICIACION, iniciacion);
  const ini = INICIACION.map((q): GuideStep => {
    const w = iniciacionCosa(q);
    return { icon: q.icon, text: q.title, detail: `${w?.area.label ?? ""}${q.reto ? ` · con quien trabaje allí · ${q.reto.procedure.steps.length} pasos` : q.magnate ? " · la Magnate te espera" : " · entra en la gran pecera"}`, at: w ? { x: w.it.x, z: w.it.z } : undefined, state: iniciacion.has(q.id) ? "done" : q === cur || settings.value.misionesLibres ? "now" : "next", go: "Ir" };
  });
  const pod = cur ? undefined : poderosos.steps(body);
  missionsWindow.open({
    title: cur ? `Misiones · iniciación · ${lineaIniciacion(INICIACION, iniciacion)}` : `Misiones · ${pod!.title}`,
    vistas: vistasGuia("misiones"),
    plan: s1Plan,
    steps: [...ini, ...(pod?.steps ?? [])],
    me: { x: body.x, z: body.z },
    onGo: (i) => {
      if (i < INICIACION.length) {
        const w = iniciacionCosa(INICIACION[i]!);
        return void (w && goTo(w.area.id));
      }
      irPoderoso(pod?.where[i - INICIACION.length]);
    },
  });
}
/** Jornada: the workday's missions, hers of today in their hours first (the roster), with their locks. */
function openJornada(): void {
  vistaGuia = "jornada";
  const order = missionOrder();
  const mine = new Set(rosterOf(day, MISSIONS).values());
  const active = activeMission();
  missionsWindow.open({
    title: `Jornada · día ${day + 1} · ${hourText(hour)}`,
    vistas: vistasGuia("jornada"),
    plan: s1Plan,
    steps: order.map((ms): GuideStep => {
      const st = missionState(ms.id, day, hour, MISSIONS, doneToday);
      const r = REWARD_OF(ms);
      const { it, area } = missionAt.get(ms.id)!;
      const here = body.area === area.id;
      return {
        icon: MISSION_ICON[ms.category],
        text: ms.title,
        detail: `${area.label} · ${r.chore.exercises.length} pasos · da ${REWARD_TEXT[r.reward]}`,
        at: mine.has(ms.id) ? { x: it.x, z: it.z } : undefined,
        state: doneToday.has(ms.id) ? "done" : ms === active ? "now" : "next",
        locked: st.open ? undefined : st.why,
        go: here ? "Hacer" : "Ir",
      };
    }),
    me: { x: body.x, z: body.z },
    onGo: (i) => doMission(order[i]!),
  });
}
/** Next to one of the powerful ones (the missions window's «Ir»): on the ice beside the land ones, swimming beside the sea ones. */
function irPoderoso(w: { x: number; y: number; z: number } | undefined): void {
  dejarDuelo();
  if (!w) return say("No está cerca ahora", 3);
  // The walk index looks round the height asked (she may be up a tree).
  nearY = w.y;
  for (const r of [4, 5.5, 7, 9, 12, 16, 22]) {
    for (let a = 0; a < 16; a++) {
      const x = w.x + Math.cos((a * Math.PI) / 8) * r;
      const z = w.z + Math.sin((a * Math.PI) / 8) * r;
      const b = placeAt(near(x, z), x, w.y + 0.01, z) ?? placeAt(near(x, z), x, w.y + 0.5, z);
      if (b && Math.abs(b.y - w.y) < 6) {
        body = b;
        yaw = Math.atan2(x - w.x, z - w.z);
        return;
      }
    }
  }
  say("No hay sitio junto a él ahora", 3);
}
const missionArrow = new GuideArrow(ui);
const missionBeacon = new GuideBeacon(1.5);
scene.add(missionBeacon.root);
/** Each frame: the arrow and the beam to the mission she is on (hidden on its floor and in a challenge). */
/** «Misiones libres» (Berón 2026-12-17): a beam over every open step of the initiation, not only the current one. */
const libresBeacons: GuideBeacon[] = [];
function guideLibres(dt: number, busy: boolean): void {
  const open = settings.value.misionesLibres ? pasosAbiertos(INICIACION, iniciacion, true).slice(1) : [];
  open.forEach((q, i) => {
    let b = libresBeacons[i];
    if (!b) {
      b = libresBeacons[i] = new GuideBeacon(1.5);
      scene.add(b.root);
    }
    const w = iniciacionCosa(q);
    b.update(dt, w && !busy && Math.hypot(w.it.x - body.x, w.it.z - body.z) > 3 ? { x: w.it.x, y: w.it.y, z: w.it.z } : undefined);
  });
  for (let i = open.length; i < libresBeacons.length; i++) libresBeacons[i]!.update(dt, undefined);
}
function guideMission(dt: number, busy: boolean): void {
  guideLibres(dt, busy);
  const cur = pasoActual(INICIACION, iniciacion);
  if (cur) {
    // Her initiation first: the beam and the arrow to its step's thing (shown on its floor too: it is one thing).
    const w = iniciacionCosa(cur);
    const show = w && !busy && Math.hypot(w.it.x - body.x, w.it.z - body.z) > 3 ? w.it : undefined;
    missionBeacon.update(dt, show && { x: show.x, y: show.y, z: show.z });
    missionArrow.point(body, show, yaw, cur.icon);
    return;
  }
  const ms = activeMission();
  const at = ms && missionAt.get(ms.id);
  const show = at && !busy && body.area !== at.area.id ? at.it : undefined;
  missionBeacon.update(dt, show && { x: show.x, y: show.y, z: show.z });
  missionArrow.point(body, show, yaw, ms ? MISSION_ICON[ms.category] : "");
}
RootMenu.global({ className: "s1-missions-btn", icon: ICON.tasks, label: "Tareas", window: "misiones", order: 1, pad: true }, () => openTareas()).show(true);

// --- What she can do here: the orange button under the menu (reglas.md §5.8) and the challenges -------------------
/** Doménica's needs: the challenges' rewards (Berón: no pasar hambre, compañía, fuerza, salud). */
const domenica = new CrewMember("Doménica", "domenica");
CornerHud.crew = () => domenica;
// K4: the wild animals and her (warnings in the corner, blows to her health; the bond stops them, s1-tratos.ts).
const tratosS1 = new TratosS1(ui, world.movers.map((m) => m.it).filter((it) => !it.wander!.climb), wild, poderosos, domenica.health, say);
interface Thing extends Reachable {
  readonly i: number;
  readonly label: string;
  readonly modelId: string;
  readonly plan?: number;
  readonly mover?: (typeof world.movers)[number];
}
/** Does a model offer anything? (cached by model) */
const offers = new Map<string, boolean>();
const offersAny = (id: string) => offers.get(id) ?? (offers.set(id, retosFor(model(id)).length > 0), offers.get(id)!);
const CELL = 16;
const cellKey = (x: number, z: number) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
const thingCells = new Map<string, Thing[]>();
const moversByIt = new Map(world.movers.map((m) => [m.it, m]));
const movingThings: Thing[] = [];
L.instances.forEach((it, i) => {
  if (it.model === "persona" || !offersAny(it.model)) return;
  const d = model(it.model);
  const sc = it.scale ?? 1;
  const t: Thing = { i, label: it.name ?? d.label, modelId: d.id, x: it.x, y: it.y, z: it.z, rot: it.rot, plan: it.plan, sx: d.size.x * sc * (it.plan ?? 1), sz: d.size.z * sc * (it.plan ?? 1), sy: d.size.y * sc, mover: moversByIt.get(it) };
  if (t.mover) return void movingThings.push(t);
  // A thing lies in every cell its footprint touches (floors span several).
  const r = Math.hypot(t.sx, t.sz) / 2;
  for (let cx = Math.floor((t.x - r) / CELL); cx <= Math.floor((t.x + r) / CELL); cx++)
    for (let cz = Math.floor((t.z - r) / CELL); cz <= Math.floor((t.z + r) / CELL); cz++) {
      const k = `${cx},${cz}`;
      const list = thingCells.get(k) ?? [];
      list.push(t);
      thingCells.set(k, list);
    }
});
/** How far her hand reaches to use a thing, m (a step and an arm). */
const REACH_M = 1.4;
let atHand: Thing | undefined;
let reachT = 0;
function findAtHand(): Thing | undefined {
  const here = thingCells.get(cellKey(body.x, body.z)) ?? [];
  // The animals wander: where each is now.
  const moving = movingThings.flatMap((t) => {
    const a = wild.get(t.mover!.it);
    if (a) return a.scale > 0 ? [{ ...t, x: a.x, y: a.y, z: a.z, rot: a.yaw, label: a.label }] : [];
    const w = t.mover!.it.wander!;
    const p = wanderAt({ x: w.x, z: w.z }, w.r, w.seed, wildT + w.seed, w.speed);
    return [{ ...t, x: p.x, z: p.z, rot: p.yaw }];
  });
  return nearest(body.x, body.y, body.z, [...here, ...moving], REACH_M + (moving.length ? 0 : 0));
}
let warLabel: string | undefined;
/**
 * The giant pigs born in the water globe (T63, D67, D80, D93; domain/cerdo-miembro.ts): members of the sanctuary that
 * swim the sea in their giant form (the land island left with K6), learn like a human baby (data/cerdo-lecciones.ts) and then have their own jornada; their hens round
 * them (s1-cerdo.ts draws the wood, the embryo, the pigs and the hens). What the octopus was here until it left (D66).
 */
let cerdos: readonly CerdoMiembro[] = [];
/** The pig's gestation clock (domain/cerdo.ts: 0 conceived … 1 born … out of the nest). */
const CERDO = { k: 0 };
let teaching: { n: number; leccion: LeccionCerdo } | undefined;
const pigs = new CerdoVivos(world.root);
/**
 * The anaconda (T39, Berón 2026-12-09, D26 and D27): grown up; she swims round the caps and rests her head in the globe's
 * middle (domain/anaconda.ts, s1-anaconda.ts). Since T63 the globe is hers alone: the octopus went to sanctuary 2.
 */
/**
 * R9 (Berón 2026-12-17 11:25): the guardian that receives the pig and takes it along: the Wendigo (with tail, at the
 * anaconda's scale, flies with the grimorio), or the anaconda if `GUARDIAN_DE_EMBLEMA_S1` says so (one line in
 * application/personajes.ts); the other one is not in the glacier.
 */
const guardian = guardianS1(GUARDIAN_DE_EMBLEMA_S1, world.root, scene);
anacondaPisos = (x, z) => guardian.pisos(x, z);
/**
 * Berón 2026-12-17 21:03: the Wendigo is no longer a giant: a 3 m HERO (docs/design/macrocosmos.md, nivel 5) walking its
 * round on the bears' cap and flying low now and then with the grimorio (data/wendigo.ts HEROE_WENDIGO).
 */
const heroeWendigo = new Wendigo(ESCALA_HEROE_WENDIGO, { x: 0, z: 0 }, dondeHeroeWendigo, { vueloM: HEROE_WENDIGO.vueloM.value, zancadaS: ZANCADA_HEROE_S });
world.root.add(heroeWendigo.root);
(window as unknown as { codeshipHeroeWendigo?: Wendigo }).codeshipHeroeWendigo = heroeWendigo;
/**
 * D93: each giant pig is also a person of the jornada in its human form (Cambio de forma and Talla, spells it is born
 * with: domain/cerdo-miembro.ts HECHIZOS_DE_NACIMIENTO): the staff's figure with a pig's head and tail (as the masters),
 * sleeping in a free aposento of the Residencia, eating in the restaurant and learning in its crown; at sea, from the
 * hub cap's outer shore, its giant form swims round the sanctuary (`gigantes`).
 */
function personaCerdo(n: number): void {
  if (people.some((q) => q.cerdo?.n === n)) return;
  const f = new CubeFigure(0xf0b8b0, 0x6a8a5a, 0xf0b8b0);
  f.dress({ hairStyle: "rapado", hair: 0xf0b8b0, skin: 0xf0b8b0, eyes: 0x1a120c, beard: "ninguna", build: 0.2, top: 0x6a8a5a, pants: 0x4a5a6a, shoes: 0x2a2420, jaw: 0.8 });
  vestirAnimal(f, "cerdo");
  const g = new THREE.Group();
  g.scale.setScalar(1.7 / FIGURE_HEIGHT_M);
  g.add(f.root);
  scene.add(g);
  const sign = textSign(`Cerdo n.º ${n}`);
  sign.scale.multiplyScalar(0.5);
  scene.add(sign);
  const plan = cerdoPlaces(L, n);
  const carpet = carpetMesh(RUGS[(people.length + n) % RUGS.length]!);
  g.add(carpet);
  const act = actoCerdo(n);
  const p: Person = { f, g, sign, plan, act, at: plan[act], s: 0, stride: 0, wait: 0, carpet, name: `Cerdo n.º ${n}`, cerdo: { n } };
  settle(p);
  people.push(p);
}
/** A pig's block of the day as the jornada's activity (its places: data/jornada.ts cerdoPlaces). */
function actoCerdo(n: number): Activity {
  const c = cerdos.find((q) => q.n === n);
  const que = c ? tramoCerdo(c, LECCIONES_CERDO, hour).que : "nadar";
  return que === "dormir" ? "dormir" : que === "comer" ? (hour < 10 ? "desayuno" : "comida") : que === "aprender" ? "entrenamiento" : que === "guardia" ? "tareas" : "libre";
}
/**
 * K2 (Berón 2026-12-15 16:55: «los emblemas pueden seguir a los protectores desde que nacen»): her guard as the common
 * register has it (fauna/application/guardias.ts), and each pig's place in her wake there, by its length and its place
 * in the row (the oldest first; each one behind the one before), worked out once per size (in steps of 25 m).
 */
function enSuEstela(largo: number, atras: number, t: number): { x: number; z: number; yaw: number } {
  // O1: the wake the common test checks (fauna/application/guardias.ts `enLaEstela`).
  const p = poseDeBolas(enLaEstela(EMBLEMA_S1.id, largo, Math.round(atras / 25) * 25).cuerpo(t));
  return { x: p.x, z: p.z, yaw: p.rumbo };
}
/** Her guard's clock the last time she swam her ring (K2: off it, in the channel or at the shore, the pigs wait behind). */
let tAnaconda = 0;
/** K2: whether a pig is about to be born or coming down the nozzle (she goes to receive it). */
let partoAhora = false;
/** The pigs' giant forms this frame: at sea once its human form has reached the shore (D93); K2, in the anaconda's wake. */
function gigantes(): Map<number, GiganteAhora> {
  const out = new Map<number, GiganteAhora>();
  const ahora = day + hour / 24;
  const tg = guardian.enGuardia;
  if (tg !== undefined) tAnaconda = tg;
  let atras = 0;
  for (const p of people) {
    const c = p.cerdo && cerdos.find((q) => q.n === p.cerdo!.n);
    if (!p.cerdo || !c) continue;
    if (!vivo(c, ahora)) {
      p.g.visible = false;
      if (p.sign) p.sign.visible = false;
      continue;
    }
    const largo = largoCerdo(c, ahora);
    const que = tramoCerdo(c, LECCIONES_CERDO, hour).que;
    // O4: no human form for now (FORMA_HUMANA_EMBLEMAS): always its giant one, in the anaconda's wake.
    const mar = !FORMA_HUMANA_EMBLEMAS || (formaCerdo(que) === "gigante" && !p.way && p.wait <= 0);
    if (!mar) {
      p.cerdo.mar = undefined;
      out.set(c.n, { visible: false, x: 0, z: 0, yaw: 0, largo, accion: "nadar" });
      continue;
    }
    p.cerdo.mar ??= workClock;
    p.g.visible = false;
    if (p.sign) p.sign.visible = false;
    // K2: in the anaconda's wake, on her guard (before: round the sanctuary on its own, `nadoGigante`); each behind the one before.
    const q = enSuEstela(largo, atras, tAnaconda);
    atras += largo + MARGEN_APRENDIZ;
    out.set(c.n, { visible: true, x: q.x, z: q.z, yaw: q.yaw, largo, accion: tg === undefined ? "calma" : "nadar" });
  }
  return out;
}
/** Where a pig is now and how near counts as near it: its giant form, or its human one. */
function cerdoEn(n: number, g: ReadonlyMap<number, GiganteAhora>): { x: number; y: number; z: number; r: number; largo: number } | undefined {
  const a = g.get(n);
  if (a?.visible) return { x: a.x, y: WATER_Y, z: a.z, r: a.largo * 0.8 + 30, largo: a.largo };
  const p = people.find((q) => q.cerdo?.n === n);
  if (!p) return undefined;
  return { x: p.g.position.x, y: p.g.position.y, z: p.g.position.z, r: 4, largo: 1.7 };
}
let gigantesAhora: ReadonlyMap<number, GiganteAhora> = new Map();
/** D81: the master she is near (in human form, 4 m; in its animal form, its length), if any. */
function maestroCerca(): Person | undefined {
  let best: Person | undefined;
  let bd = Infinity;
  for (const p of people) {
    if (!p.maestro || !p.g.visible) continue;
    const r = p.maestro.animal.forma === "animal" ? p.maestro.animal.largoM * 0.8 : 4;
    const d = Math.hypot(p.g.position.x - body.x, p.g.position.y - body.y, p.g.position.z - body.z);
    if (d < r && d < bd) (best = p), (bd = d);
  }
  return best;
}
function maestroLine(): string {
  const p = maestroCerca();
  if (!p?.maestro) return "";
  const m = p.maestro.m;
  const h = hechizoQueEnsena(m.id);
  return ` · ${m.nombre}, maestra del santuario (${p.maestro.animal.forma === "animal" ? "en su forma de animal" : "en forma humana"}): ${m.materia}${h ? `; enseña «${h.nombre}»` : ""}`;
}
/** D81: near a master: learn its spell; once known, hear its story (what we take from its species, and its life). */
function maestroAqui(): { label: string; run: () => void } | undefined {
  const p = maestroCerca();
  if (!p?.maestro || p.act === "dormir") return undefined;
  const m = p.maestro.m;
  const h = hechizoQueEnsena(m.id);
  if (h && !grimorio.g.conoce(h.id))
    return {
      label: `Aprender «${h.nombre}» de ${m.el}`,
      run: () => {
        if (!grimorio.aprender(h.id)) return;
        GamePad.refreshGrimorio();
        say(`${m.nombre} te enseña «${h.nombre}»: ${h.efecto}`, 8);
      },
    };
  return { label: `Escuchar a ${m.el}`, run: () => say(`${m.nombre}: «De los míos, ${m.explotacion.texto}. ${m.vida[0]!.toUpperCase()}${m.vida.slice(1)}. Aquí vivo mi vida y enseño ${m.materia}»`, 14) };
}
/** The pig she is near (within its length and a bit), if any. */
function cerdoCerca(): { p: CerdoMiembro; d: number; largo: number } | undefined {
  let best: { p: CerdoMiembro; d: number; largo: number } | undefined;
  for (const p of cerdos) {
    if (!vivo(p, day + hour / 24)) continue;
    const w = cerdoEn(p.n, gigantesAhora);
    if (!w) continue;
    const d = Math.hypot(w.x - body.x, w.y - body.y, w.z - body.z);
    if (d < w.r && (!best || d < best.d)) best = { p, d, largo: w.largo };
  }
  return best;
}
/** The guardian's line in the HUD when she is near it (guardian-s1.ts). */
function anacondaLine(): string {
  return guardian.linea(hour, partoAhora, body.x, body.z);
}
function cerdoLine(): string {
  const c = cerdoCerca();
  if (!c) return "";
  const t = tramoCerdo(c.p, LECCIONES_CERDO, hour);
  return ` · Cerdo n.º ${c.p.n} (${c.largo < 3 ? "forma humana" : `${Math.round(c.largo)} m`}): ${etapa(c.p, day + hour / 24).label.split(" (")[0]}, ${c.p.lecciones.length}/${LECCIONES_CERDO.length} lecciones · ${t.label}`;
}
function cerdoAqui(): { label: string; run: () => void } | undefined {
  const c = cerdoCerca();
  if (!c || tramoCerdo(c.p, LECCIONES_CERDO, hour).que === "dormir") return undefined;
  const l = siguienteLeccion(c.p, LECCIONES_CERDO);
  if (!l) return undefined;
  return {
    label: `Enseñar al cerdo n.º ${c.p.n}: ${l.icon} ${l.procedure.title} (${c.p.lecciones.length + 1} de ${LECCIONES_CERDO.length})`,
    run: () => {
      teaching = { n: c.p.n, leccion: l };
      openReto(procedureReto(l.procedure), (ok) => {
        teaching = undefined;
        if (!ok) return;
        cerdos = cerdos.map((q) => (q.n === c.p.n ? aprender(q, LECCIONES_CERDO, l.id) : q));
        const now = cerdos.find((q) => q.n === c.p.n)!;
        if (sabeTodo(now, LECCIONES_CERDO)) say(`El cerdo n.º ${now.n} ya sabe todo lo que le hemos enseñado: desde hoy tiene su propia jornada (guardia desde el mar alrededor del santuario y nado libre; duerme y come en forma humana)`, 9);
      });
    },
  };
}
/**
 * Her initiation (data/iniciacion.ts, Berón 2026-11-29): the arrival exam in the hospital, step by step as team
 * challenges with whoever works there, then her first virtualization (the Academy). A new game starts it; an old saved
 * game without it counts as initiated.
 */
let iniciacion: ReadonlySet<string> = new Set();
let iniLabel: string | undefined;
/** The Magnate (Nevaeh here, jornada.ts): she waits where an initiation step of hers is, and walks with her after. */
const magnate = () => people.find((p) => p.name === "Nevaeh");
let escortT = 0;
let magnatePinned = false;
function magnateTick(dt: number): void {
  const m = magnate();
  if (!m) return;
  const cur = pasoActual(INICIACION, iniciacion);
  escortT = Math.max(0, escortT - dt);
  const w = cur?.magnate ? iniciacionCosa(cur) : undefined;
  if (w || escortT > 0) {
    // Waiting by the step's thing (or beside her, just taken somewhere), facing her.
    const at = w ? standAt(w.it) : { x: body.x, y: body.y, z: body.z, yaw: 0 };
    const x = at.x + 1.1;
    const z = at.z + 0.6;
    if (!challenge) m.role = { x, y: at.y, z, yaw: Math.atan2(body.x - x, body.z - z), motion: "pedir" };
    magnatePinned = true;
  } else if (magnatePinned && !challenge) {
    m.role = undefined;
    magnatePinned = false;
  }
}
function iniciacionAqui(): { label: string; run: () => void } | undefined {
  // «Misiones libres» (Berón 2026-12-17): whichever open step is at hand, in any order.
  const libre = settings.value.misionesLibres;
  for (const q of pasosAbiertos(INICIACION, iniciacion, libre)) {
    const a = iniciacionEn(q, libre);
    if (a) return a;
  }
  return undefined;
}
function iniciacionEn(cur: (typeof INICIACION)[number], libre: boolean): { label: string; run: () => void } | undefined {
  if (cur.magnate) {
    const w = iniciacionCosa(cur);
    if (!w || body.area !== w.area.id || Math.hypot(w.it.x - body.x, w.it.z - body.z) > 4) return undefined;
    const to = L.areas.find((a) => a.furnish === cur.magnate);
    const next = INICIACION[INICIACION.indexOf(cur) + 1];
    const there = next && iniciacionCosa(next);
    return {
      label: `${lineaIniciacion(INICIACION, iniciacion)}: ir con la Magnate a ${to?.label ?? cur.magnate}`,
      run: () => {
        say(`La Magnate: «${cur.dice ?? "Ven conmigo"}»`, 8);
        iniciacion = hacer(INICIACION, iniciacion, cur.id, libre);
        if (there && !libre) {
          const at = standAt(there.it);
          body = { ...body, x: at.x - Math.sin(at.yaw) * 0.6, y: at.y, z: at.z - Math.cos(at.yaw) * 0.6, area: there.area.id, motion: "gravedad" };
          yaw = at.yaw;
        }
        escortT = 12;
      },
    };
  }
  if (!cur.reto) return undefined;
  const area = L.areas.find((a) => a.furnish === cur.furnish);
  if (!area || body.area !== area.id) return undefined;
  const it = L.instances.find((q) => q.area === area.id && q.model === cur.model);
  if (!it || Math.hypot(it.x - body.x, it.z - body.z) > 3.6 || Math.abs(it.y - body.y) > 2) return undefined;
  return {
    label: `${lineaIniciacion(INICIACION, iniciacion)}: ${cur.title}`,
    run: () =>
      openTeamReto(
        area.id,
        cur.reto!,
        (ok) => {
        if (!ok) return;
        iniciacion = hacer(INICIACION, iniciacion, cur.id, libre);
        const next = pasoActual(INICIACION, iniciacion);
        say(next ? `Iniciación: ahora, ${next.icon} ${next.title}` : "Iniciación completa: eres del santuario", 6);
        },
        cur.sitio,
      ),
  };
}
function updateAtHand(dt: number): void {
  reachT -= dt;
  if (reachT > 0) return;
  reachT = 0.2;
  const t = challenge || picker.isOpen ? undefined : findAtHand();
  // On a carpet station with nothing else at hand: «Volar» opens its carpets (Berón 2026-11-20).
  const st = t || challenge || picker.isOpen || auto || flying ? undefined : carpets.at(body.x, body.y, body.z);
  // On the Residencia's crown: the pillow war's treasures (s1-castillos.ts).
  const war = t || st || challenge || picker.isOpen ? undefined : crownPlay.offer(body);
  // Near a powerful one that would play or be cared for, that comes before its own challenges (s1-poderosos.ts).
  const pod = challenge || picker.isOpen ? undefined : poderosos.offer(body, iniciada(INICIACION, iniciacion));
  const ini = challenge || picker.isOpen ? undefined : (iniciacionAqui() ?? (pod?.fuerte ? pod : t || st ? undefined : (cerdoAqui() ?? maestroAqui() ?? pod)));
  if (t?.i === atHand?.i && (t === undefined) === (atHand === undefined) && st === station && war?.label === warLabel && ini?.label === iniLabel) return;
  atHand = t;
  warLabel = war?.label;
  iniLabel = ini?.label;
  if (ini) return RootMenu.interact({ icon: ("icon" in ini ? (ini.icon as string) : undefined) ?? ICON.machine, label: ini.label, onClick: () => ((reachT = 0), ini.run()) });
  station = st ?? (carpetsWindow.visible ? station : undefined);
  carpets.station = station;
  if (st) RootMenu.interact(carpets.button(st, () => stationChoices(st)));
  else if (war) RootMenu.interact({ icon: ICON.chest, label: war.label, onClick: () => ((reachT = 0), war.run()) });
  // Its button says in one word what its challenges are about (chores/domain/palabra.ts).
  else offerReto(t?.label, () => t && offerRetos(t), t && retosWord(retosFor(model(t.modelId), t.i).map(retoTag)));
}

const duel = new DuelView(root);
const SHEET: SessionText = { title: "", progress: "Pasos", lives: "Intentos", order: "Ordena los pasos", submit: "Hacerlo", ok: "Paso hecho", bad: "Así no: inténtalo otra vez", sheet: true };
const picker = new RetoPicker(root);
let challenge: Reto | undefined;
/** The open challenge's run (the debug hook answers it in the live checks). */
let retoRun: ChoreRun | undefined;
const REWARD_LABEL = { comida: "no pasar hambre", compania: "compañía", fuerza: "fuerza", salud: "salud" } as const;

/** The thing's challenges: straight to the sheet if it offers one, else the choice. */
function offerRetos(t: Thing): void {
  const rs = retosFor(model(t.modelId), t.i);
  const own = rs.map((r) => ({ title: r.chore.title, detail: `${r.chore.exercises.length} pasos · da ${REWARD_LABEL[r.reward]}${r.reality === "ficción" ? " · magia del santuario" : ""}`, run: () => openReto(r, undefined, t) }));
  // The simulation machine: the microcosms it takes her into (modules/microcosmos).
  const micros = (t.modelId === "simulador" ? MICROCOSMOS : []).map((mc) => ({ title: mc.title, detail: mc.detail, run: () => enterMicro(t, mc) }));
  chooseReto(picker, t.label, [...micros, ...own]);
}

/**
 * A carpet station: its flights, and the floor's team challenges (Berón 2026-11-24: «al quitar las máquinas de
 * simulación por piso podemos mover las tareas grupales a la estación de alfombras»).
 */
function stationChoices(st: CarpetStation): void {
  const area = areaById.get(st.area);
  const team = area?.furnish ? SIM_RETOS[area.furnish] ?? [] : [];
  if (!team.length) {
    carpetsWindow.open();
    return;
  }
  chooseReto(picker, `Estación de alfombras · ${area!.label}`, [
    { title: "Volar", detail: "Las alfombras de esta estación", run: () => carpetsWindow.open() },
    ...team.map((sr) => ({
      title: `En equipo: ${sr.procedure.title}`,
      detail: `${sr.procedure.steps.length} pasos · tú: ${sr.playerRole}; ${sr.roles.length} más en sus papeles · todos ganan ${REWARD_LABEL[sr.procedure.reward]}`,
      run: () => openTeamReto(st.area, sr),
    })),
  ]);
}

// --- The simulation machine (data/simulacion.ts; Berón 2026-11-23) ---------------------------------------------------
const simTanks = new SimTanks(scene, L.instances.filter((i) => i.model === "simulador"), root);
/** Everyone's needs after a team challenge: hers is Doménica's; the others' kept here by name. */
const teamCrew = new Map<string, CrewMember>();

// --- The microcosms (Berón 2026-11-23: «¿Podrías crear el de Platón?»): a chunk of its own, loaded on the way in and
// disposed of on the way out, so sanctuary 1 runs as before while she is not inside one. Only one is ever loaded.
let micro: AcademiaMicro | undefined;
let microTank: number | undefined;
/** Who went into the tank with her (they float in it while she is in the microcosm). */
let microCrew: Person[] = [];
function enterMicro(t: Thing, mc: SimMicrocosmos): void {
  const i = simTanks.nearest(t.x, t.z, 9, t.y);
  if (i === undefined) return;
  RootMenu.interact(undefined);
  // The great tank holds many (Berón 2026-11-24): those on the plaza go in with her and float round her.
  const tank = simTanks.floatAt(i);
  microCrew = tank ? people.filter((p) => !p.role && Math.abs(p.g.position.y - tank.y) < 6 && Math.hypot(p.g.position.x - tank.x, p.g.position.z - tank.z) < 30).slice(0, SIM_SPOTS.length) : [];
  microCrew.forEach((p, k) => {
    const at = simTanks.floatAt(i, SIM_SPOTS[k])!;
    p.role = { ...at, yaw: at.yaw + Math.PI, motion: "estrella" };
  });
  // The chunk loads while she goes in (the entry takes ~9 s).
  void microHost.load();
  simTanks.enter(i, body, () => {
    say("Entrando en el microcosmos…", 2);
    microTank = i;
    openMicro(mc.id);
  });
}
/** The shared host (src/micro-host.ts): the same in sanctuary 3. */
const microHost = new MicroHost({
  root,
  renderer,
  camera,
  walker,
  duel,
  sheet: SHEET,
  reward: (r) => applyReward(domenica, r),
  openSettings: () => (settingsPanel.visible ? settingsPanel.close() : settingsPanel.open("Microcosmos, botón de inicio del mando")),
  // Berón 2026-12-16 («los controles son globales»): her grimorio inside the microcosm too (read when she enters).
  get grimorio() {
    return grimorio.pad();
  },
  changed: (m) => {
    micro = m;
    if (m) ui.style.display = "none";
  },
  back: (left) => backFromMicro(left),
});
/** A microcosm open (data/microcosmos.ts MICROS); from it into another (Plato's mind: the Republic) goes the host. */
function openMicro(id: string): void {
  void microHost.enter(id);
}
function leaveMicro(): void {
  microHost.leave();
}
function backFromMicro(left: { readonly id: string; readonly nombre: string; readonly terminada: boolean }): void {
  // An initiation journey ends when she comes back with its story lived (Berón 2026-11-29: «cuando termine sus misiones
  // volverá al mesocosmos»).
  const libre = settings.value.misionesLibres;
  const cur = pasosAbiertos(INICIACION, iniciacion, libre).find((q) => q.micro === left.id) ?? pasoActual(INICIACION, iniciacion);
  const back = cur?.micro === left.id;
  const name = left.nombre;
  if (back && left.terminada) iniciacion = hacer(INICIACION, iniciacion, cur.id, libre);
  setTimeout(() => {
    const next = pasoActual(INICIACION, iniciacion);
    if (back && next !== cur) say(`Iniciación: ${next ? `${next.icon} ${next.title}` : "completa: eres del santuario"}`, 7);
    else if (back) say(`Iniciación: para seguir, vive la historia entera de ${name} y vuelve`, 7);
  }, 3500);
  ui.style.display = "";
  GamePad.use(root, "santuario-1", padSetup);
  const out = microTank !== undefined ? simTanks.frontOf(microTank) : undefined;
  if (out) body = { ...body, x: out.x, y: out.y, z: out.z, motion: "gravedad" };
  for (const p of microCrew) p.role = undefined;
  microCrew = [];
  say("De vuelta en el santuario, delante de la máquina", 3);
}

/** Where someone stands to work at a placed thing (its station, or in front of it facing it). */
function standAt(it: (typeof L.instances)[number]): { x: number; y: number; z: number; yaw: number } {
  const st = STATIONS[it.model];
  if (st) {
    const w = stationWorld(st, it);
    return { x: w.x, y: it.y + (st.y ?? 0), z: w.z, yaw: w.yaw };
  }
  const r = it.rot ?? 0;
  const d = Math.max(model(it.model).size.z * (it.plan ?? 1) * 0.5 + 0.5, 0.9);
  const x = it.x - Math.sin(r) * d;
  const z = it.z - Math.cos(r) * d;
  return { x, y: it.y, z, yaw: Math.atan2(it.x - x, it.z - z) };
}

function openTeamReto(areaId: string, sr: SimReto, after?: (ok: boolean) => void, sitio?: Sitio): void {
  const here = L.instances.map((it, j) => [it, j] as const).filter(([it]) => it.area === areaId);
  const mine = here.find(([it]) => it.model === sr.player);
  if (!mine) return;
  const [me] = mine;
  // On the thing (the initiation: seated on the chair, lying along the stretcher), or at its station.
  const off = standAt(me);
  const on = sitio && sitioWorld(sitio, me);
  // (The others stand on the floor round her, not at her height on the thing.)
  const meAt = on ? { x: on.x, y: me.y, z: on.z, yaw: on.yaw } : off;
  // She goes to her place (on her own place on the thing, the stage takes her there and back off it to its side).
  body = on ? { ...body, area: areaId } : { ...body, x: meAt.x, y: meAt.y, z: meAt.z, area: areaId, motion: "gravedad" };
  // The others: first those who work or train on this floor, then whoever is nearest (as many as the parts).
  const area = areaById.get(areaId);
  const ranked = [...people].sort((a, b) => Number(b.plan.tareas.area === areaId || b.plan.entrenamiento.area === areaId) - Number(a.plan.tareas.area === areaId || a.plan.entrenamiento.area === areaId) || Math.hypot(a.g.position.x - me.x, a.g.position.z - me.z) - Math.hypot(b.g.position.x - me.x, b.g.position.z - me.z));
  const taken = new Set<number>();
  const cast: Person[] = [];
  sr.roles.forEach((role, k) => {
    const p = ranked[k];
    if (!p) return;
    let at: { x: number; y: number; z: number; yaw: number };
    if (role.model) {
      const it = here.find(([q, j]) => q.model === role.model && !taken.has(j));
      if (!it) return;
      taken.add(it[1]);
      at = standAt(it[0]);
    } else {
      // In front of her, facing her (her frame: x to her left, z ahead; the figure faces +z, its right arm at −x).
      const f = role.front!;
      const fx = Math.sin(meAt.yaw), fz = Math.cos(meAt.yaw);
      const x = meAt.x + fz * f.x + fx * f.z;
      const z = meAt.z - fx * f.x + fz * f.z;
      at = { x, y: meAt.y, z, yaw: Math.atan2(meAt.x - x, meAt.z - z) };
    }
    p.role = { ...at, motion: role.motion };
    cast.push(p);
  });
  // The Magnate, just come with her, watches from 2 m behind her (she stood beside her, in the shot: in the yoga room on
  // her mat, then in front of the camera when she walked off); she goes on her way when the challenge ends.
  const m = magnate();
  if (magnatePinned && m && !cast.includes(m)) {
    escortT = 0;
    const x = meAt.x - Math.sin(meAt.yaw) * 2;
    const z = meAt.z - Math.cos(meAt.yaw) * 2;
    m.role = { x, y: meAt.y, z, yaw: Math.atan2(meAt.x - x, meAt.z - z), motion: "respirar" };
  }
  const r = procedureReto(sr.procedure);
  const at: RetoAt = { x: me.x, y: me.y, z: me.z, sy: model(me.model).size.y * (me.scale ?? 1), modelId: me.model, rot: me.rot, plan: me.plan };
  const parts = cast.map((p, k) => [p, sr.roles[k]!] as const);
  openReto(r, (ok) => {
    for (const p of cast) p.role = undefined;
    after?.(ok);
    if (!ok) return;
    const names = cast.map((p) => p.name);
    for (const n of names) {
      let c = teamCrew.get(n);
      if (!c) teamCrew.set(n, (c = new CrewMember(n, n.toLowerCase())));
      applyReward(c, r.reward);
    }
    say(`${r.chore.title}: hecho en equipo. Ganan ${REWARD_LABEL[r.reward]}: Doménica, ${names.join(", ")}${area ? ` (${area.label})` : ""}.`, 7);
  }, at, (i) => {
    // Each solved step, the others act their part of it (the initiation's clinician, step by step).
    for (const [p, role] of parts) if (p.role && role.steps) p.role = { ...p.role, motion: role.steps[Math.min(i, role.steps.length - 1)]! };
    // On the chair or the stretcher she is seated or lying from the start to the end (the stage keeps her there).
  }, on && { ...on, y: sitio.y ?? 0, rest: REPOSO[sitio.postura], vista: sitio.vista });
}

/**
 * The challenge's stage (Berón 2026-11-19: «los retos deberían enfocar para ver la animación»): she stands at the
 * thing facing it, the camera comes in past her right shoulder so she and the thing are in the strip above the
 * sheet, and each solved step is acted out (StepShow, the same as in the ships).
 */
const steps = new StepShow();
/** Where she stands for the open challenge: whoever works on that very spot steps out of the shot. */
let stageStand: THREE.Vector3 | undefined;
scene.add(steps.root);
/** The lens over the free strip (adapters/three/interior/reto-focus.ts, shared). */
let lensBand = "";
const sheetLens = (on: boolean) => {
  const band = on ? sheetBand() : undefined;
  lensBand = band ? `${Math.round(band.top)}-${Math.round(band.bottom)}` : "";
  lens(camera, on, band ? { band } : {});
};
// The player's look at a challenge's stage: a finger turns it, a pinch or the wheel zooms (as in the Áreas map).
{
  const el = renderer.domElement;
  mapGestures(el, {
    rotate: (dx, dy) => {
      if (micro) micro.gesture(dx, dy);
      else if (steps.framing) steps.orbit(-dx * 0.008, dy * 0.006);
    },
    zoom: (f) => {
      if (micro) micro.zoomBy(f);
      else if (steps.framing) steps.zoomBy(f);
    },
    tap: () => {},
  });
  el.addEventListener("wheel", (e) => {
    if (micro) micro.zoomBy(e.deltaY > 0 ? 0.9 : 1.1);
    else if (steps.framing) steps.zoomBy(e.deltaY > 0 ? 0.9 : 1.1);
  }, { passive: true });
}
/** The model of the open challenge (its machine's own motions and its station). */
let stagedModel: string | undefined;
/**
 * Her own place on the thing for a whole challenge (the initiation's chair, stretcher, desk; data/iniciacion.ts
 * `sitioWorld`): her feet's origin in the world (`y` over the thing's floor), her yaw, her pose between steps and the
 * side she is watched from.
 */
interface RetoPlace {
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly y: number;
  readonly rest: string;
  readonly vista: number;
}
function stageAt(at: RetoAt, place?: RetoPlace): void {
  stagedModel = at.modelId;
  const st = at.modelId ? STATIONS[at.modelId] : undefined;
  // At a machine she first stands where she gets on it (its station's side), not wherever she came from; on her own
  // place she is watched from its side (`vista`, away from the clinician, 1,1 m off), and gets off there.
  const station = st && at.rot !== undefined ? stationWorld(st, at) : undefined;
  const mount = place ? { ...place, feet: new THREE.Vector3(place.x, at.y + place.y, place.z), shot: undefined } : station && { x: station.x, z: station.z, yaw: station.yaw, feet: new THREE.Vector3(station.x, at.y + (st!.y ?? 0), station.z), shot: st!.shot, rest: undefined };
  const side = place ? { x: place.x + Math.sin(place.yaw + place.vista) * 1.1, z: place.z + Math.cos(place.yaw + place.vista) * 1.1 } : station?.getOn;
  const from = side ? { ...body, x: side.x, z: side.z } : body;
  // …and the shot is on her station (a long barre's middle is metres away from where she works at it).
  const stand = focusReto(steps, camera, from, yaw, mount ? { ...at, x: mount.x, z: mount.z } : at, undefined, mount ? { feet: mount.feet, yaw: mount.yaw, shot: mount.shot, rest: mount.rest } : undefined);
  // Watched from 1,1 m off her place, the shot comes in closer (her and the clinician fill the strip).
  if (place) steps.zoomBy(1.35);
  stageStand = stand;
  // On the machine's own floor (Berón 2026-11-20: «al terminar parece que ha atravesado el suelo y caído»): she came
  // from wherever the route or the teleport left her, so her height and area are the floor's at the stand, not hers.
  const w = near(stand.x, stand.z);
  const on = placeAt(w, stand.x, at.y + 0.01, stand.z);
  body = on && !blocked(w, on.x, on.y, on.z) ? on : { ...body, x: stand.x, y: at.y, z: stand.z, motion: "gravedad" };
}
/** Where she was before the challenge: if the stage left her nowhere to stand, she is put back there. */
let beforeReto: Body | undefined;
/** After the challenge: on a floor and clear of the machine, or back where she was. */
function offStage(): void {
  const w = near(body.x, body.z);
  const on = placeAt(w, body.x, body.y + 0.01, body.z);
  body = on && !blocked(w, on.x, on.y, on.z) ? on : (beforeReto ?? body);
  beforeReto = undefined;
}

/** A challenge on the sheet (the same sheet as sanctuary 3 and the ships); her reward when it is done. */
function openReto(r: Reto, done?: (ok: boolean) => void, at?: RetoAt, onStep?: (i: number) => void, place?: RetoPlace): void {
  const run = new ChoreRun(r.chore);
  retoRun = run;
  challenge = r;
  RootMenu.interact(undefined);
  atHand = undefined;
  beforeReto = { ...body };
  if (at) stageAt(at, place);
  // Each step its own animation (data/animaciones.ts): the jalón machine pulls, the treadmill runs.
  const visual = retoVisual(steps, (i: number) => stepAnimation(r, at?.modelId, i).acts, () => {
    if (steps.framing) sheetLens(false);
    steps.clear();
  });
  duel.onRightPick = (id, slot) => {
    if (run.current?.id === id) visual.partDone?.(run.step, slot);
  };
  duel.onClose = () => {
    duel.onClose = undefined;
    duel.onRightPick = undefined;
    visual.clear();
    challenge = undefined;
    offStage();
    const ok = run.status === "done";
    if (ok) say(`${r.chore.title}: hecho. ${applyReward(domenica, r.reward)}`, 5);
    done?.(ok);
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
    { ...SHEET, title: r.chore.title },
    (ans: Answer) => {
      const index = run.step;
      const ok = run.submit(ans);
      // A right answer acts the step out (the blocks already acted out pick by pick are not played again).
      if (ok) {
        visual.stepDone(index);
        onStep?.(index);
      } else steps.rest();
      return { ok };
    },
  );
}

// --- The Switch controls (ui/game-pad.ts, the same in every level): Correr (B), Saltar (A), Trepar (X), zoom on the D-pad,
// + Misiones, − Áreas, capture Vista, home the general settings; the rest wait for a job ------------------------------
/** The general settings (ui/settings-panel.ts), with a way back to the start screen. */
const settingsPanel = new SettingsPanel(root);
settingsPanel.addRow({ id: "s1-inicio", label: "Pantalla de inicio", help: "Vuelve a la pantalla de inicio para elegir otro santuario o partida (el santuario 1 empieza de nuevo al volver)", value: () => "Ir", next: () => location.reload() });
settingsPanel.onClose = () => avatar.pose("stand");
/** Her grimorio (T23): in sanctuary 1 she does not grow (`estrecho`); the powerful ones teach her their spells (T22). */
/**
 * 2026-12-16 (Berón: «he utilizado ecovisión en los casquetes y me ha parecido que los animales no se llenaban de luces»):
 * what the «Ecovisión» hears here: the ice, the caps, the glacier and the floors (her `mar`), the walls of what is built,
 * the people on their figures, every herd copy on its body (and the near ones on their skeleton's blocks), and the colossi.
 */
const ecoCuerposS1 = [...world.herds.flatMap((h) => h.meshes), world.pool.opacos, world.pool.alas];
const entornoS1: GrimorioEntorno = {
    say,
    estrecho: () => true,
    libre: () => !challenge && !poderosos.active,
    // T31 (D10, the spells do something): the staff and the animals round her, her mission, her body and the sea.
    seres: () => [
      ...people.map((q) => ({ x: q.g.position.x, y: q.g.position.y, z: q.g.position.z, nombre: q.name, clase: "persona" as const, objeto: q.g, largo: 1.7 })),
      ...world.animals.flatMap((a) => {
        const n = wild.get(a.it);
        return n ? [{ x: n.x, y: n.y, z: n.z, nombre: (a.it.name ?? a.it.model).replace(/ \d+$/, ""), clase: "animal" as const }] : [];
      }),
    ],
    rumbo: () => {
      const cur = pasoActual(INICIACION, iniciacion);
      if (cur) {
        const w = iniciacionCosa(cur);
        return w ? { x: w.it.x, y: w.it.y, z: w.it.z, nombre: cur.title } : undefined;
      }
      const ms = activeMission();
      const at = ms && missionAt.get(ms.id);
      return ms && at ? { x: at.it.x, y: at.it.y, z: at.it.z, nombre: ms.title } : undefined;
    },
    cuerpo: domenica,
    nivelDelMar: WATER_Y,
    mar: () => marDeMundo(near, WATER_Y),
    ecoFormas: (o, alcance) => cajasDeEco(bergSolid ? [...L.world.solids, bergSolid] : L.world.solids, o, alcance),
    ecoCuerpos: () => ecoCuerposS1,
    ecoSeres: () => [cuerpoDeObjeto(guardian.objeto), cuerpoDeObjeto(pigs.g)],
    cuerpoMira: () => walk.facing,
    trepando: () => walk.climbing,
    mirada: () => ({ rumbo: yaw, inclinacion: pitch }),
    primera: () => !thirdPerson,
    // T45 (D35), T48 (D40): «Volar», a plain flight (as in sanctuary 3), and the grimorio magnate of the start screen.
    volar: { accion: () => volarAqui.accion(), hacer: (a) => volarAqui.hacer(a) },
    magnate: () => settings.value.grimorioMagnate,
    // T54 (D49): her figure for the «Cambio de forma», and where her body is (the gesture of her insect form).
    figura: { rig, humana: avatar.root },
    cuerpoEn: () => (vuelo.flying ? (vuelo.enAgua ? "agua" : "aire") : body.motion === "agua" ? "agua" : "suelo"),
    volando: () => vuelo.flying,
    cae: () => walk.falling,
};
const grimorio = new GrimorioJugadora(scene, entornoS1, (playSession().resume?.state as TerrestreState | undefined)?.grimorio);
// T66 (D71): the magic energy, the line under her needs in the HUD corner (ui/corner-hud.ts).
CornerHud.magia = () => grimorio.g.lectura();
grimorio.g.alAprender = () => autoSave.mark("reto");
const padSetup: Parameters<typeof GamePad.use>[2] = {
  // The left Joy-Con's D-pad: ↑ / ↓ zoom (Berón: «los de zoom podrían ser los de la izquierda»).
  zoom: (dir) => walker.holdZoom(dir),
  // The general buttons move onto the pad (Berón 2026-11-19: «los botones de config general pueden pasar a los nuevos
  // mandos»): + the day's missions, − the map of Áreas, capture the view (1.ª/3.ª persona), home the general settings
  // (Berón: «no debe abrir el menú árbol antiguo… enviar a la pantalla de inicio o abrir la modal de ajustes generales»).
  plus: { label: "Tareas", open: () => openTareas() },
  areas: () => areasWindow.open(),
  view: () => toggleView(),
  home: () => {
    // She sits in lotus while the settings are open (habitaculo.md §Ajustes), as on the ships' mats.
    if (settingsPanel.visible) return settingsPanel.close();
    settingsPanel.open("Santuario 1, botón de inicio del mando");
  },
  paused: () => !!challenge,
  moves: [
    // Flying (the spell «Volar», T45, T48), X held goes down and A held goes up; on her feet X climbs (higher with
    // «Seis manos») and A jumps.
    { letter: "X", label: "Trepar", key: "KeyC", run: (on) => (vuelo.flying ? void (flyDown = on) : on && (walk.startClimb(body, yaw, grimorio.trepa) || say(`Nada que trepar delante (hasta ${(grimorio.trepa?.maxM ?? 2.6).toFixed(1).replace(".", ",")} m)`, 2))) },
    {
      letter: "A",
      label: "Saltar",
      key: "Space",
      run: (on) => {
        if (vuelo.flying) return void (flyUp = on);
        if (!on) return;
        // T54 (D49): with «Volar» on, on her feet or swimming, A takes her up again (free).
        if (grimorio.vuela && volarAqui.accion() === "despegar") return void (!volarAqui.hacer("despegar") && (flyUp = true));
        const mv = walker.move();
        walk.startJump(body, mv.forward !== 0 || mv.right !== 0, corre());
      },
    },
    // T74 (Berón 2026-12-11): no B «Correr»/«Acelerar»: L and R are always the gears (the first on foot is walking, in
    // the water swimming; then running / the fast crawl × x1…x9; in the air, the flight's: domain/gears.ts Marchas).
    ...gearMoves((dir) => cambiaMarcha(dir)),
    // T56 (D51: «no entiendo para qué sirve ZR; si quiero dejar de volar simplemente lo cancelo en el grimorio»): no ZR
    // «Al suelo»: she stops flying by cancelling «Volar»; ZR stays free in the air as on her feet.
  ],
  // The grimorio (T23): the same switch as in sanctuary 3; here, the spells the powerful ones teach her (T22).
  grimorio: grimorio.pad(),
};
const pad = GamePad.use(root, "santuario-1", padSetup);
/** L and R (T74): a gear up or down, flying, on foot or swimming; the same on this pad and on the duel's (s1-poderosos.ts). */
function cambiaMarcha(dir: 1 | -1): void {
  if (vuelo.flying) {
    const was = vuelo.gear;
    if (vuelo.shiftGear(dir) !== was) say(`Marcha x${vuelo.gear}: ${(VUELO.flyMs * vuelo.gear).toFixed(0)} m/s volando`, 2);
    flyPadKey = "";
    // In a duel only L and R are the gears' (its A, X and ZR are its own).
    return poderosos.active ? muestraMarchas() : refreshFlyPad();
  }
  const m = medioMarcha();
  if (!marchas.shift(m, dir)) return;
  if (m === "agua") {
    walk.swimGear = marchas.gear("agua");
    say(`Marcha «${marchas.etiqueta("agua")}»: ${(SWIM_MS * (marchas.corre("agua") ? ACCELERATE_X : 1) * walk.swimGear).toFixed(1).replace(".", ",")} m/s nadando`, 2);
  } else {
    walk.gear = marchas.gear("suelo");
    say(`Marcha «${marchas.etiqueta("suelo")}»${marchas.corre("suelo") ? `: ${runGearMs(SPRINT_MS, walk.gear).toFixed(1).replace(".", ",")} m/s corriendo` : ""}`, 2);
  }
  showRunGears();
}
/** The gear now on L and R and over the stick (flying, the flight's). */
function muestraMarchas(): void {
  if (vuelo.flying) showGears(pad, (t) => walker.moveTag(t), vuelo.gear, "vuelo");
  else showRunGears();
}
/** T74: the gears on foot and in the water (the first, her pace), without B (domain/gears.ts `Marchas`). */
const marchas = new Marchas();
const medioMarcha = (): MedioMarcha => (body.motion === "agua" ? "agua" : "suelo");
/** Running (or the fast crawl): a gear above her pace; flying, never (the flight has its own gears). */
const corre = (): boolean => !vuelo.flying && marchas.corre(medioMarcha());
/** Always the gears on L and R and over the stick, from her pace up. */
function showRunGears(): void {
  const m = medioMarcha();
  showMarcha(pad, (t) => walker.moveTag(t), marchas.etiqueta(m), m === "agua" ? "nado" : "paso");
}
let runMedium: "suelo" | "agua" = "suelo";
/** The gear's word follows where she is: on foot or in the water. */
function syncRunButton(): void {
  const m = medioMarcha();
  if (m === runMedium) return;
  runMedium = m;
  showRunGears();
}
let climbCheck = 0;

// --- T45 (D35), T48 (D40): flying is a spell («Volar»), here with the grimorio magnate: the same plain flight as in 3 ---
/** The walk world round a point at its height (the flight asks at her height, not the frame's). */
const nearAt = (x: number, z: number, y: number) => {
  const w = walkIndex.near(x, z, y);
  const extra = [bergSolid].filter((q): q is NonNullable<typeof q> => !!q && close(q, x, z));
  return extra.length ? { ...w, solids: [...w.solids, ...extra] } : w;
};
const vuelo = new VueloLibre((p) => mundoVuelo(nearAt(p.x, p.z, p.y)));
let flyUp = false;
let flyDown = false;
/** Landing (cast again in the air): down until she touches a floor or the water. */
let aterrizando = false;
/** Back on her feet where she is (landed, or a teleport moved her): the flight is over. */
function endFlight(): void {
  if (vuelo.flying) walk.facing = vuelo.facing;
  vuelo.stop();
  aterrizando = false;
  flyUp = flyDown = false;
  refreshFlyPad();
}
const volarAqui = {
  accion: () => alLanzarVolar({ volando: vuelo.flying }),
  hacer: (a: AccionVolar): string | undefined => {
    if (a === "despegar") {
      if (crownPlay.riding || auto) return "ahora no puedes despegar";
      if (!vuelo.takeOff(body, yaw)) return "aquí no puedes despegar";
      walk.facing = yaw;
      // Back to «Mover» by itself (T55): the sticks carry her, A «Subir» and X «Bajar».
      GamePad.grimorio(false);
      return void refreshFlyPad();
    }
    aterrizando = true;
    return void refreshFlyPad();
  },
};
/** A frame in the air (aerial-sanctuary/domain/vuelo-libre.ts); landing, straight down until she touches. */
function frameFly(dt: number): void {
  const mv = walker.move();
  // T54 (D49): touching the floor or the water lands her only when landing («Volar» cancelled; T56, D51: no ZR).
  const r = vuelo.step(dt, { forward: aterrizando ? 0 : mv.forward, right: aterrizando ? 0 : mv.right, yaw, up: flyUp && !aterrizando, down: flyDown || aterrizando, fast: false, posar: aterrizando });
  if (r.walk) {
    // Touched down: on the top of something it is a floor to walk on, as what she climbs.
    if (r.walk.floor) walk.climbed.push({ ...r.walk.floor, area: body.area });
    body = { ...r.walk.body, area: r.walk.body.area || body.area };
    endFlight();
    say(`${body.motion === "agua" ? "Al agua: nadas" : "Te posas"}${grimorio.vuela ? "; «Volar» sigue activo (A te sube)" : ""}`, 2);
    return;
  }
  body = { x: r.at.x, y: r.at.y, z: r.at.z, motion: "gravedad", area: body.area };
  walk.facing = vuelo.facing;
}
let flyPadKey = "";
/** A, X and B in the air: «Subir», «Bajar» (held), «Acelerar» (ZR free: T56, D51), and the gear on L and R; on foot, as always (A «Subir» with «Volar» on). */
function refreshFlyPad(): void {
  const air = vuelo.flying;
  const k = `${air}|${aterrizando}|${vuelo.gear}|${body.motion}|${grimorio.vuela}`;
  if (k === flyPadKey) return;
  flyPadKey = k;
  if (air) {
    pad.setButton("A", { letter: "A", ...MANDO_VUELO.A, key: "Space" });
    pad.setButton("X", { letter: "X", ...MANDO_VUELO.X, key: "KeyC" });
    pad.setButton("ZR", undefined);
    pad.enable("X", true);
    pad.setButton("B", undefined);
    showGears(pad, (t) => walker.moveTag(t), vuelo.gear, "vuelo");
    return;
  }
  flyUp = flyDown = false;
  pad.setButton("A", grimorio.vuela ? { letter: "A", ...MANDO_POSADA.A, key: "Space" } : { letter: "A", label: "Saltar", key: "Space" });
  pad.setButton("X", { letter: "X", label: "Trepar", key: "KeyC" });
  pad.setButton("ZR", undefined);
  runMedium = medioMarcha();
  pad.setButton("B", undefined);
  showRunGears();
}
refreshFlyPad();

function frameFree(dt: number): void {
  frameSiguiendo(dt);
  if (challenge || settingsPanel.visible || poderosos.active) return;
  // Down a slide: gravity along its tube, nothing else moves her (s1-castillos.ts).
  const rode = crownPlay.rideFrame(dt, body);
  if (rode) {
    body = rode.body;
    walk.facing = rode.yaw;
    return;
  }
  // T45, T48: moved by something else while flying (a teleport, «Ir»): on her feet there.
  if (vuelo.flying && Math.hypot(vuelo.at.x - body.x, vuelo.at.y - body.y, vuelo.at.z - body.z) > 2) endFlight();
  if (vuelo.flying) return frameFly(dt);
  const c = walk.carry(dt, body);
  body = c.body;
  if (c.busy) return;
  // Standing on the anaconda's back, she rides her (T40, D30).
  if (body.motion === "gravedad" && body.area === "anaconda") {
    const d = guardian.lleva(body.x, body.z);
    body = { ...body, x: body.x + d.x, z: body.z + d.z };
  }
  if ((climbCheck -= dt) <= 0) {
    climbCheck = 0.3;
    pad.enable("X", !!walk.climbAhead(body, yaw, grimorio.trepa?.maxM));
  }
  if (frameAuto(dt)) return;
  const mv = walker.move();
  body = walk.move(dt, body, { ...mv, yaw, pitch, run: corre(), gear: walk.gear, boost: body.motion === "agua" ? grimorio.nado : grimorio.paso });
  // D103 (T80): the giant pig swimming in the sea is solid: she swims round it, never through it.
  for (const g of gigantesAhora.values()) {
    if (!g.visible || Math.abs(body.y - WATER_Y) > g.largo * ANCHO_CERDO * 1.5) continue;
    const q = fueraDelCerdo(body, g, 0.4);
    if (q !== body) body = { ...body, x: q.x, z: q.z };
  }
  syncRunButton();
  if (crownPlay.tryEnter(body, mv.forward !== 0 || mv.right !== 0)) say("¡Al tobogán!", 1.5);
}

function updateCamera(dt: number): void {
  const look = walker.look(dt);
  // In the friendly duel: side on to her and them (s1-poderosos.ts); in the water, under it, so the water's look too (T34).
  if (poderosos.camera(camera, look.yaw, look.pitch)) return waterView();
  yaw += look.yaw;
  pitch = Math.max(-1.3, Math.min(1.3, pitch + look.pitch));
  const jump = walk.jump;
  const moving = !!auto || walker.move().forward !== 0 || walker.move().right !== 0;
  const sprinting = !jump && moving && !auto && corre() && body.motion === "gravedad" && !flying && !vuelo.flying;
  // Felt in first person too: the head drops in the crouch and the landing, bobs with each sprint stride, and the view widens at speed.
  const { hop, dip, fov: wide } = walk.feel(sprinting, grimorio.ojo * Math.min(1, grimorio.talla));
  const fov = BASE_FOV + wide;
  if (Math.abs(camera.fov - fov) > 0.05) {
    camera.fov += (fov - camera.fov) * Math.min(1, 6 * dt);
    camera.updateProjectionMatrix();
  }
  rig.position.set(body.x, body.y + hop, body.z);
  if (flying) walk.facing = rideYaw;
  else if ((auto || !thirdPerson) && !crownPlay.riding) walk.facing = yaw;
  rig.rotation.y = (thirdPerson || flying ? walk.facing : yaw) + Math.PI;
  // T54: in an insect form her eyes are lower (grimorio.ojo); T78: the eye and the camera's distance grow with her size.
  const T = grimorio.talla;
  tallaRig.scale.setScalar(T);
  let eye = body.y + hop + EYE_M * T * grimorio.ojo + dip;
  // Swimming at the surface her eyes are just out of the water (Berón 2026-11-20: «en primera persona la cámara
  // muestra todo blanco… y oculta el agua»): at the surface's own height the water is seen edge on, so not at all.
  const sw = body.motion === "agua" ? waterAt(near(body.x, body.z), body.x, body.y, body.z) : undefined;
  if (sw && Math.abs(eye - sw.yTop) < EYE_OVER_WATER_M) eye = sw.yTop + EYE_OVER_WATER_M;
  // Seen from behind the camera rises only a little with the jump, so she is seen to leave the floor (Berón 2026-11-28).
  if (thirdPerson) {
    const d = camDist * T;
    const k = Math.min(1, T);
    camera.position.set(body.x + Math.sin(yaw) * d * Math.cos(pitch), eye - hop * 0.75 + 0.4 * k - Math.sin(pitch) * d, body.z + Math.cos(yaw) * d * Math.cos(pitch));
    camera.lookAt(body.x, eye - hop * 0.75 - 0.2 * k, body.z);
    rig.visible = true;
  } else {
    camera.position.set(body.x, eye, body.z);
    camera.rotation.set(pitch, yaw, 0);
    rig.visible = false;
  }
  myCarpet.visible = flying;
  waterView();
  avatar.wearMask(body.motion === "agua" || (vuelo.flying && vuelo.enAgua));
  // T48: flying with the spell «Volar», she swims through the air (CubeFigure.fly), as in sanctuary 3.
  const v = vuelo.v;
  const volando = vuelo.flying ? { climb: Math.atan2(v.y, Math.hypot(v.x, v.z)), superhero: vuelo.gear >= 6 } : undefined;
  poseOnFoot(avatar, walk, { body, moving: volando ? Math.hypot(v.x, v.y, v.z) > 0.8 : moving, sprinting, lotus: flying || settingsPanel.visible || crownPlay.riding, clock: wildT, flying: volando }, dt);
  // Her clothes: at work or training time, those of the floor she is on (Berón 2026-11-24: «la ropa específica para la
  // tarea laboral que indique su horario»); her own otherwise.
  const block = activityAt(hour);
  avatar.wear(treeWater(body.area) ? BUCEO : block === "tareas" || block === "entrenamiento" ? workOutfit(areaById.get(body.area.split(":").slice(0, 2).join(":"))?.furnish ?? areaById.get(body.area)?.furnish) : undefined);
}

/** Under water: the trees' clear water; the globe's and the sea's darker with depth (walk-look.ts UnderwaterView). */
function waterView(): void {
  const cw = waterAt(near(camera.position.x, camera.position.z), camera.position.x, camera.position.y, camera.position.z);
  const under = !!cw && camera.position.y < cw.yTop && camera.position.y > cw.yBottom;
  const globe = under && cw!.area === AQUARIUM_AREA;
  const depth = globe ? globeDepth(camera.position.x, camera.position.y, camera.position.z) : WATER_Y - camera.position.y;
  underwater.set(under && (globe ? "globo" : treeWater(cw!.area) ? "claro" : "oceano"), depth);
}

let last = performance.now();
let loaded = false;
/**
 * T66 (D72), for the pig since T63: its birth as a camera cinematic: the camera follows the piglet as the sac breaks in
 * the water globe (D80), it swims down the nozzle to the sea, then the newborn member swimming ashore; «Saltar» lets it out at once.
 */
const cineFoco = new THREE.Vector3();
/** D104: seconds into the replay of its gestation that opens the cinematic (Infinity when not replaying). */
let repasoS = Infinity;
const repasando = (): boolean => repasoS < REPASO_S && Cine.activa("cerdo-nace");
function cineCerdo(): void {
  const ok = Cine.reproducir({
    id: "cerdo-nace",
    // D104: first close to the conceptus and the fetus as they grow (an 8 m embryo was a dot from 400 m), then the piglet.
    get radioM() {
      return repasando() ? radioVista(vistaRepaso(repasoS)) : Math.max(2, RECIEN_NACIDO_M * 1.5);
    },
    foco: () => {
      if (repasando()) return cineFoco.copy(pigs.sacoEn);
      if (CERDO.k < CERDO_LIFE.gone) return pigs.embrionFig.getWorldPosition(cineFoco);
      const q = cerdos[cerdos.length - 1];
      return q ? (() => { const w = cerdoEn(q.n, gigantesAhora); return w ? cineFoco.set(w.x, w.y, w.z) : undefined; })() : undefined;
    },
    fin: () => CERDO.k >= CERDO_LIFE.gone,
    alSaltar: () => {
      repasoS = Infinity;
      CERDO.k = Math.max(CERDO.k, CERDO_LIFE.gone - 1e-6);
    },
  });
  if (ok) repasoS = 0;
}

// --- K7 (B6, D163; K5 made it the tundra of Wrangel): the 1's second area (src/s1-segunda-area.ts, data/segunda-area.ts;
// today the Serengeti): a chunk of its own, loaded when she goes there from the Mapa (its cover, with its protector, while
// it loads) and let go when she comes back. While she is there the ice waits as it was; the pad keeps the Mapa, the settings and the zoom.
/** A7: each cover stays up at least this long (as the 2's gates, ours). */
const PORTADA_MIN_MS = 1200;
async function enterArea2(destino?: string): Promise<void> {
  if (area2) {
    if (destino) area2.ir(destino);
    return;
  }
  // Chosen again while it loads: the newest place of it wins.
  destinoArea2 = destino;
  if (yendoArea2) return;
  if (micro || simTanks.active || challenge) return say(`Primero termina lo que estás haciendo: luego el Mapa te lleva a ${AREA2_S1.nombre.charAt(0).toLowerCase()}${AREA2_S1.nombre.slice(1)}`, 4);
  yendoArea2 = true;
  auto = undefined;
  showLoading("terrestre", document.body, AREA2_S1.id);
  const t0 = performance.now();
  try {
    const m = await import("./s1-segunda-area");
    // Not if she went into a microcosm, the machine or a challenge meanwhile.
    // (Silent inside a microcosm: its HUD is hidden and the notice would come out late, on the way back.)
    if (micro || simTanks.active || challenge) return micro ? undefined : say(`${AREA2_S1.nombre} espera: termina lo que estás haciendo y vuelve a elegirla en el Mapa`, 4);
    camera.up.set(0, 1, 0);
    const d = destinoArea2;
    area2 = m.crearSegundaArea({ renderer, camera, walker, say, hora: hour, velocidad: ritmoArea2, golpe: (g) => domenica.health.add(g.dano.kind, g.dano.severidad, g.causa, !!g.dano.mordedura), seDefiende: () => grimorio.defendiendo(), ...(d ? { destino: d } : {}) });
    // What is at hand and the mission's arrow are the ice's: they go while she is in the second area.
    RootMenu.interact(undefined);
    missionArrow.point(body, undefined, yaw, "");
    // 2026-12-16 (Berón: «he ido a la sabana y no podía utilizar hechizos»): her grimorio comes with her (the same one:
    // what she knows, her energy, what is on), its effects drawn in the area, and its spells on the pad as on the ice;
    // A «Subir» and X «Bajar» (held) while «Volar» is on.
    const a2 = area2;
    grimorio.cambiarEscena(a2.scene, entornoArea2(a2));
    GamePad.use(root, "s1-segunda-area", {
      grimorio: grimorio.pad(),
      zoom: (dir) => walker.holdZoom(dir),
      areas: () => areasWindow.open(),
      home: padSetup.home,
      // Berón 2026-12-16: the Vista is a global control, in the savanna too (her figure from behind).
      view: () => toggleView(),
      ...(padSetup.plus ? { plus: padSetup.plus } : {}),
      moves: [
        { letter: "A", ...MANDO_VUELO.A, key: "Space", run: (on) => (a2.volando ? void (a2.subir = on) : on && grimorio.vuela ? void a2.despegar() : on ? say("A sube con «Volar» activo (en los hechizos)", 2) : undefined) },
        { letter: "X", ...MANDO_VUELO.X, key: "KeyC", run: (on) => void (a2.bajar = on) },
        // 2026-12-16 (Berón: «no aparecían las marchas de velocidad»): L and R, the same gears as on the ice.
        ...gearMoves((dir) => marchaArea2(a2, dir)),
      ],
    });
    marchasArea2(a2);
  } finally {
    yendoArea2 = false;
    setTimeout(() => doneLoading(), Math.max(0, PORTADA_MIN_MS - (performance.now() - t0)));
  }
}
/** Her figure's stride in the second area (the Vista from behind): walking, running at a gear, or flying. */
let pasoArea2 = 0;
function animaArea2(metros: number, dt: number, volando: boolean): void {
  pasoArea2 += Math.min(metros * (marchas.corre("suelo") ? 2.2 : 3), 2 * Math.PI * 4.5 * dt);
  if (volando) avatar.fly(wildT * (metros > 0 ? 3 : 2.5), metros > 0, { climb: 0, superhero: false });
  else if (metros > 0 && marchas.corre("suelo")) avatar.run(pasoArea2);
  else avatar.walk(pasoArea2, metros > 0 ? 1 : 0);
  avatar.update(dt, volando || marchas.corre("suelo") ? 16 : 3);
}
/** 2026-12-16: where she is in the second area, for the gears: on foot, in the water or flying. */
const medioArea2 = (a: SegundaAreaEscena): "suelo" | "agua" | "aire" => (a.volando ? "aire" : a.enElAgua() ? "agua" : "suelo");
/** Her pace in the second area (m/s): the ice's own, gear for gear (walking, running, swimming, the crawl, flying). */
function ritmoArea2(m: "suelo" | "agua" | "aire"): number {
  return ritmoSabana(m, marchas, vuelo.gear);
}
/** L / R in the second area: a gear down or up where she is, said and shown as on the ice. */
function marchaArea2(a: SegundaAreaEscena, dir: 1 | -1): void {
  const m = medioArea2(a);
  if (m === "aire") {
    const was = vuelo.gear;
    if (vuelo.shiftGear(dir) !== was) say(`Marcha x${vuelo.gear}: ${ritmoArea2("aire").toFixed(0)} m/s volando`, 2);
  } else if (marchas.shift(m, dir)) say(`Marcha «${marchas.etiqueta(m)}»: ${ritmoArea2(m).toFixed(1).replace(".", ",")} m/s ${m === "agua" ? "nadando" : marchas.corre("suelo") ? "corriendo" : "andando"}`, 2);
  marchasArea2(a);
}
/** The gear on L, R and over the stick in the second area. */
function marchasArea2(a: SegundaAreaEscena): void {
  const m = medioArea2(a);
  if (m === "aire") showGears(pad, (t) => walker.moveTag(t), vuelo.gear, "vuelo");
  else showMarcha(pad, (t) => walker.moveTag(t), marchas.etiqueta(m), m === "agua" ? "nado" : "paso");
}
/** 2026-12-16: the grimorio's world in the second area (its ground, water, beings and solids; flying and size its own). */
function entornoArea2(a: SegundaAreaEscena): GrimorioEntorno {
  return {
    say,
    estrecho: () => false,
    libre: () => !challenge,
    seres: () => a.seres(),
    mar: () => a.mar(),
    ecoFormas: (o, alcance) => a.formasEco(o, alcance),
    cuerpo: domenica,
    nivelDelMar: a.B.aguaY,
    cuerpoMira: () => a.mirada().rumbo,
    mirada: () => a.mirada(),
    primera: () => !thirdPerson,
    volar: {
      accion: () => alLanzarVolar({ volando: a.volando }),
      hacer: (q) => {
        const no = q === "despegar" ? a.despegar() : a.aterrizar();
        if (q === "despegar") GamePad.grimorio(false);
        return no;
      },
    },
    magnate: () => settings.value.grimorioMagnate,
    tallaSinFigura: true,
    cuerpoEn: () => (a.volando ? "aire" : a.enElAgua() ? "agua" : "suelo"),
    volando: () => a.volando,
  };
}
function leaveArea2(): void {
  const t = area2;
  if (!t) return;
  area2 = undefined;
  grimorio.cambiarEscena(scene, entornoS1);
  // Her figure back on the ice (the Vista from behind took it to the area).
  scene.add(rig);
  t.dispose();
  // A7: the ice's cover for a moment, as she comes back.
  showLoading("terrestre", document.body, "santuario");
  setTimeout(() => doneLoading(), PORTADA_MIN_MS);
  GamePad.use(root, "santuario-1", padSetup);
  say("De vuelta en el santuario de hielo", 3);
}

function frame(now: number): void {
  const dt = Math.max(0, Math.min(0.25, (now - last) / 1000));
  last = now;
  // Inside a microcosm: only it moves and is drawn (sanctuary 1 waits as it was).
  if (micro) {
    // Its portal may take her back during its frame (leaveMicro): then nothing of it is drawn, and the loop goes on
    // (it used to stop here on a disposed microcosm: «se queda colgado», Berón 2026-11-28).
    const m = micro;
    m.frame(dt);
    // Her spells' clock runs inside too (cooldowns, magic energy), as behind sanctuary 3's gates.
    grimorio.pasaElTiempo(dt);
    if (micro === m) renderer.render(m.scene, camera);
    requestAnimationFrame(frame);
    return;
  }
  // K7: in the second area: only it moves and is drawn; the ice waits as it was.
  if (area2) {
    const t = area2;
    t.talla = grimorio.talla;
    // Berón 2026-12-16: the Vista in the second area too (her figure, the ice's, from behind; V or the pad's Vista).
    if (thirdPerson) {
      if (rig.parent !== t.scene) t.scene.add(rig);
      t.tercera = { figura: rig, dist: camDist, anima: animaArea2 };
    } else {
      t.tercera = undefined;
      rig.visible = false;
    }
    t.frame(dt);
    if (area2 === t) grimorio.frame(dt, t.pies());
    if (area2 === t) {
      renderer.render(t.scene, camera);
      const l = t.linea();
      if (whereEl.textContent !== l) whereEl.textContent = l;
    }
    if (toastFor > 0 && (toastFor -= dt) <= 0) toast.classList.remove("on");
    requestAnimationFrame(frame);
    return;
  }
  nearY = body.y;
  if (!loaded) {
    loaded = true;
    // The first frame is about to be drawn: the loading screen goes (ui/loading-screen.ts).
    requestAnimationFrame(() => doneLoading());
  }
  // Going into the simulation machine: her way in and the orbiting camera, nothing else moves her.
  if (!simTanks.frame(dt, camera, rig, avatar)) {
    frameFree(dt);
    poderosos.frame(dt);
    grimorio.frame(dt, body);
    // T54: «Volar» on or off changes A on her feet («Subir» or «Saltar»): the pad follows it (only when it changes).
    if (!challenge && !poderosos.active) refreshFlyPad();
    if (!steps.frame(dt, camera, rig, avatar)) {
      updateCamera(dt);
      // O7b: the piteraq rocks the camera as it rocks her.
      piteraq.mecer(camera, yaw);
    }
    frameProteccion(dt);
  }
  // T66 (D72): a unique event's cinematic takes the camera (ui/cinematica.ts).
  Cine.camara(camera, dt);
  const next = hour + (24 * dt) / S1_DAY_REAL_S;
  if (next >= 24) {
    day++;
    doneToday = new Set();
  }
  hour = next % 24;
  dayNight.update(hour, camera);
  nubes.update(dt, camera, hemi.intensity / 1.4);
  underwater.setSky(dayNight.sky);
  movePeople(dt);
  moveAnimals(dt);
  updateAtHand(dt);
  magnateTick(dt);
  guideMission(dt, !!challenge);
  carpetsView.update(dt, wildT, body.x, body.y, body.z);
  domenica.tick((24 * dt) / S1_DAY_REAL_S / 24, 0.5, 1);
  if (toastFor > 0 && (toastFor -= dt) <= 0) toast.classList.remove("on");
  const a = areaById.get(body.area);
  const hh = Math.floor(hour);
  const clock = `${hh}:${String(Math.floor((hour - hh) * 60)).padStart(2, "0")}`;
  // The giant pig's gestation in the oak wood's nest (domain/cerdo.ts), and the piglet that walks out of it.
  const cerdoBefore = CERDO.k;
  CERDO.k = advanceCerdo(CERDO.k, dt, Number(settings.value.cerdoMinutes));
  // K2, R9: it is born only with its guardian waiting to receive it (the Wendigo kneeling with its hand under the sphere).
  if (cerdoBefore < 1 && CERDO.k >= 1 && guardian.recibe !== "espera") CERDO.k = 1 - 1e-6;
  // T66 (D72): the birth is a unique event: a camera cinematic (the clock sped up to fit it).
  if (cerdoBefore < 1 && CERDO.k >= 1 && !challenge) cineCerdo();
  // D104: the cinematic first replays its gestation, stage by stage (domain/cerdo-feto.ts); the birth waits for it.
  const repaso = repasando();
  if (repaso) (repasoS += dt), (CERDO.k = Math.min(CERDO.k, 1));
  else if (Cine.activa("cerdo-nace") && CERDO.k >= 1 && CERDO.k < CERDO_LIFE.gone && dt > 0)
    CERDO.k = Math.min(CERDO_LIFE.gone, cerdoBefore + ritmoCine(CERDO_LIFE.gone - cerdoBefore, Cine.quedanS - 1, (CERDO.k - cerdoBefore) / dt) * dt);
  if (cerdoBefore < CERDO_LIFE.gone && CERDO.k >= CERDO_LIFE.gone) {
    const n = cerdos.length + 1;
    cerdos = [...cerdos, { n, nacido: day + hour / 24, lecciones: [] }];
    personaCerdo(n);
    say(`Ha nacido el cerdo gigante n.º ${n}: ha bajado nadando de la esfera de agua al mar. ${FORMA_HUMANA_EMBLEMAS ? "Nace con hechizos (respirar bajo el agua, Cambio de forma y Talla): en forma humana duerme en la residencia y come con todos. Es un bebé instintivo: enséñale a hablar, a dibujar y a usar su hocico" : guardian.id === "anaconda" ? "La anaconda lo ha recibido bajo el agua y lo ha ayudado a subir a la superficie jugando; desde ahora nada en su estela, en su forma de cerdo, jugando con ella en su guardia" : "El Wendigo lo ha recogido en la mano bajo la esfera y lo ha dejado en el mar; desde ahora nada tras sus talones, en su forma de cerdo, en su guardia"}`, 12);
  }
  gigantesAhora = gigantes();
  wild.solidos = [...gigantesAhora.values()].filter((g) => g.visible);
  // Berón 2026-12-16 13:31: the newborn comes down the anaconda's back, reared up under the sphere.
  // O8: no way down her back any more: the newborn falls into the sea and she, waiting under the water, helps it up (s1-cerdo.ts).
  pigs.bajada = [];
  pigs.update(dt, performance.now() / 1000, repaso ? kRepaso(repasoS) : CERDO.k, gigantesAhora, hour, camera);
  // K2: she goes to receive the pig as it is about to be born and waits at the nozzle's foot while it comes down.
  const minutosCerdo = Number(settings.value.cerdoMinutes);
  partoAhora = vaARecibir(CERDO.k < 1 ? (1 - CERDO.k) * minutosCerdo * 60 : undefined, CERDO.k >= 1 && CERDO.k < CERDO_LIFE.gone);
  guardian.update(dt, performance.now() / 1000, hour, CERDO.k < CERDO_LIFE.gone, partoAhora);
  heroeWendigo.frame(dt);
  // In the wood, the embryo's stage (domain/cerdo.ts).
  const wait = nextCerdoIn(CERDO.k, Number(settings.value.cerdoMinutes));
  // D80: the sac is in the water globe; its line shows by the globe (in it, or anywhere near it).
  const enGlobo = body.area === AQUARIUM_AREA || Math.hypot(body.x - GLOBE.x, body.z - GLOBE.z) < GLOBE.radio + 40;
  const egg = (enGlobo ? ` · ${wait !== undefined ? `Globo sin bolsa: la siguiente gestación del cerdo en ${Math.ceil(wait / 60)} min` : `${CERDO.k < 1 ? `Embrión de cerdo, día ${Math.floor(cerdoAt(CERDO.k).dia)} de 114` : "Lechón"}: ${cerdoStage(CERDO.k).label}`}` : "") + anacondaLine() + cerdoLine() + maestroLine() + crownPlay.frame(dt, body);
  const where = `Santuario 1 · ${clock} · ${a ? (a.building && !a.label.includes(a.building) ? `${a.building} · ${a.label}` : a.label) : flying ? "Volando en alfombra" : body.motion === "agua" ? "En el agua" : "Hielo"}${egg}`;
  if (whereEl.textContent !== where) whereEl.textContent = where;
  // The sheet changes (HUD or panel view, a longer question): the stage follows the room it leaves.
  if (steps.framing && (frameNo++ & 15) === 0) {
    const b = sheetBand();
    const key = b ? `${Math.round(b.top)}-${Math.round(b.bottom)}` : "";
    if (key !== lensBand) sheetLens(true);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
/**
 * O7b: THE ICE'S PROTECTION, the piteraq (protecciones/data/protecciones.ts «hielo»): past the ice and the whales' sea,
 * snow devils and a katabatic wind that grows step by step and blows her back (on foot, swimming or flying); its corner
 * message at each step. No animal goes there (protecciones.test.ts).
 */
const piteraq = new ProteccionEscena("hielo", scene, () => WATER_Y, renderer.getPixelRatio(), (t, sec) => say(t, sec));
function frameProteccion(dt: number): void {
  if (challenge || simTanks.active || crownPlay.riding) return;
  const r = piteraq.frame(dt, body);
  if (r.nivel === 0) return;
  const q = piteraq.empujar(body, dt);
  if (vuelo.flying) {
    vuelo.at = { ...vuelo.at, x: q.x, z: q.z };
    body = { ...body, x: q.x, z: q.z };
    return;
  }
  // On foot or swimming: through the walk world (never into a solid), in steps of at most 0,6 m.
  const dx = q.x - body.x;
  const dz = q.z - body.z;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.6));
  for (let k = 0; k < n; k++) body = step(near(body.x, body.z), body, { dx: dx / n, dz: dz / n });
}
let frameNo = 0;
window.addEventListener("resize", () => {
  sheetLens(steps.framing);
  renderer.setSize(window.innerWidth, window.innerHeight);
});
window.addEventListener("keydown", (e) => {
  if (e.code === "KeyV" && !e.repeat && !(e.target as HTMLElement).closest("input, textarea")) toggleView();
});
// Test hook (tools/experiencia and live checks): the layout, the body and the bulk style switch.
// --- Saving (docs/design/partidas.md): the day and hour, where she is and her needs, as in levels 3 and 6 ------------
const book = savedGames();
const autoSave = new AutoSave();
const session = playSession();
const slot = session.slotId;
if (session.resume) {
  const st = session.resume.state as TerrestreState;
  day = st.day;
  hour = st.hour;
  refreshPlans(day, true);
  // (Saved in the pole of the dragon: its place is not this glacier's.)
  if (!st.escenario) body = placeAt(near(st.at.x, st.at.z), st.at.x, st.at.y + 0.01, st.at.z) ?? body;
  if (!st.escenario && typeof st.yaw === "number") yaw = st.yaw;
  domenica.restore(st.member);
  iniciacion = new Set(st.iniciacion ?? INICIACION.map((q) => q.id));
  if (st.cerdoK !== undefined) CERDO.k = st.cerdoK;
  cerdos = st.cerdos ?? [];
  for (const c of cerdos) personaCerdo(c.n);
  poderosos.superados = new Set(st.poderosos ?? []);
  poderosos.vinculos = new Map(Object.entries(st.vinculos ?? {}));
  // Games saved before the grimorio held them: the spells of the powerful ones already bonded.
  for (const id of poderosos.superados) {
    const h = hechizoQueEnsena(id);
    if (h) grimorio.aprender(h.id);
  }
  say(`Partida ${session.resume.id} recuperada: ${session.resume.summary.place}`, 5);
} else setTimeout(() => say("Eres nueva en el santuario: empieza tu iniciación en el hospital (＋ Misiones)", 8), 2500);
function saveNow(): boolean {
  autoSave.saved(performance.now() / 1000);
  if (!slot || micro) return false;
  const state: TerrestreState = { day, hour, at: { x: body.x, y: body.y, z: body.z, area: body.area }, yaw, member: domenica.snapshot(), settings: { ajustes: settings.serialized() }, iniciacion: [...iniciacion], cerdoK: CERDO.k, cerdos, poderosos: [...poderosos.superados], vinculos: Object.fromEntries(poderosos.vinculos), grimorio: grimorio.g.snapshot() };
  const r = book.save(slot, { level: TERRESTRE_LEVEL, boardDay: day, summary: { vehicle: "Santuario 1", place: areaById.get(body.area)?.label ?? "Hielo" }, state });
  return r.ok;
}
autoSave.saved(performance.now() / 1000);
setInterval(() => autoSave.due(performance.now() / 1000) && saveNow(), 5000);
document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && saveNow());
window.addEventListener("pagehide", () => saveNow());
if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba"))
  (window as unknown as { codeshipS1: unknown }).codeshipS1 = { saveNow, tratosS1, crownPlay, poderosos, irPoderoso: (i: number) => irPoderoso(poderosos.steps(body).where[i]), updateAtHand: () => ((reachT = 0), updateAtHand(0)), get cerdos() { return cerdos; }, set cerdos(v: readonly CerdoMiembro[]) { cerdos = v; }, cerdoAqui, pigs, guardian, get iniciacion() { return iniciacion; }, set iniciacion(v: ReadonlySet<string>) { iniciacion = v; }, iniciacionAqui, cerdo: CERDO, get repasoS() { return repasoS; }, get micro() { return micro; }, leaveMicro, get area2() { return area2; }, enterArea2, leaveArea2, microAt: (k = 0) => { const j = L.instances.findIndex((q) => q.model === "simulador"); if (j < 0) return false; const it = L.instances[j]!; body = { ...body, x: it.x, y: it.y, z: it.z - 7, area: it.area, motion: "gravedad" }; enterMicro({ i: j, label: "Máquina de simulación", modelId: "simulador", x: it.x, y: it.y, z: it.z } as unknown as Thing, MICROCOSMOS[k]!); return true; }, L, world, steps, camera, renderer, wild, viajes, get wildT() { return wildT; }, set wildT(v: number) { wildT = v; }, get jumpT() { return walk.jumpClock; }, set jumpT(t: number) { walk.setJump(t); }, get body() { return body; }, set body(b: Body) { body = b; }, setHour: (h: number) => { hour = h; }, goTo, goToPerson, personasS1, get siguiendo() { return siguiendo.label; }, get auto() { return auto; }, areasWindow, carpetsWindow, get station() { return station; }, get hour() { return hour; }, people, get atHand() { return atHand; }, openReto, domenica, grimorio, vuelo, flyKeys: (up: boolean, down: boolean) => ((flyUp = up), (flyDown = down)), missionsWindow, openTareas, openMissions, openJornada, get day() { return day; }, doMission: (id: string) => doMission(MISSIONS.find((q) => q.id === id)!), retoAt: (id: string, k = 0, n = 0, keep = false) => { const i = L.instances.map((it, j) => [it, j] as const).filter(([it]) => it.model === id)[n]?.[1]; if (i === undefined) return undefined; const it = L.instances[i]!; const r = retosFor(model(id), i)[k]; if (!r) return undefined; if (!keep) body = { ...body, x: it.x, y: it.y, z: it.z + 1.2 }; openReto(r, undefined, { x: it.x, y: it.y, z: it.z, sy: model(id).size.y * (it.scale ?? 1), modelId: id, rot: it.rot, plan: it.plan }); return { title: r.chore.title, steps: r.chore.exercises.length }; }, playStep: (i: number, dry = false) => { if (!challenge) return undefined; const a = stepAnimation(challenge, stagedModel, i); if (!dry) steps.play(a.acts); return a.id; }, get exercise() { return challenge ? retoRun?.current : undefined; }, closeReto: () => (document.querySelector('.duel [data-act="close"]') as HTMLElement | null)?.click(), teamAt: (furnish: string, k = 0) => { const a = L.areas.find((q) => q.furnish === furnish); const sr = SIM_RETOS[furnish]?.[k]; if (!a || !sr) return false; openTeamReto(a.id, sr); return true; }, get simActive() { return simTanks.active; }, setView: (y: number, p: number, third: boolean, dist = 3.6) => { yaw = y; pitch = p; camDist = dist; if (third !== thirdPerson) toggleView(); } };
requestAnimationFrame(frame);
