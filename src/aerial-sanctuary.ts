import { CortejoVista } from "./adapters/three/cortejo-vista";
import { companerasDe, descEnMapa, insigniaPorId, nombreEnMapa } from "@modules/insignias/data/insignias";
import * as THREE from "three";
import { DayNight } from "./adapters/three/day-night";
import { WORLD_SCALE } from "@core/scale";
import { ACTION_REACH_M } from "@core/spacing";
import { moveJoystick } from "@core/realism";
import { BOARD_DAYS_PER_REAL_S } from "@core/board-time";
import { radioCubierta } from "@modules/aerial-sanctuary/data/pisos-esfera";
import { buildLayout, islandOf, roomDoor, type IslandDef, type IslandId, type LiftDef, type MachineDef } from "@modules/aerial-sanctuary/data/layout";
import { airAt, easeStep, placeAt, step, waterAt, type Body } from "@modules/aerial-sanctuary/domain/walk";
import { FreeWalk } from "@modules/aerial-sanctuary/application/free-walk";
import { nearestPoint, shortestWay, type WayPoint } from "@modules/aerial-sanctuary/domain/route";
import { cabHeight, liftPhase, liftSeconds } from "@modules/aerial-sanctuary/domain/lift";
import { legPose, planTrip, tripSeconds, type Craft, type CraftSpec, type Leg } from "@modules/aerial-sanctuary/domain/travel";
import { RUNNING, scan, type StopState } from "@modules/aerial-sanctuary/domain/energy";
import { AIR_BIRDS, BIRD_HOME, BIRD_STOP, CRAFT, LIFT, TURBINE } from "@modules/aerial-sanctuary/data/facts";
import { IN_CONSTRUCTION, LAUNCH_TASK, READY_POSTS, enElCuartel } from "@modules/aerial-sanctuary/application/initiation";
import { planosS23 } from "@modules/aerial-sanctuary/application/planos-s23";
import { RetratosMiniatura } from "./adapters/three/retrato-miniatura";
import { destinosTeletransporte, lugaresDelMapa, retoDeServicio, tareasDelNivel } from "@modules/aerial-sanctuary/application/ligado-s23";
import { distanciaAlcance } from "@modules/aerial-sanctuary/domain/alcance";
import { SIN_PERMISO, faltanParaElPermiso, permisoEnPartidas } from "@modules/saves/domain/permiso-cohete";
import { S2NblAgua } from "./adapters/three/s2-nbl-agua";
import { stationFor } from "@modules/aerial-sanctuary/application/stations";
import { flightChore } from "@modules/aerial-sanctuary/application/flight-program";
import { launchStage, stageFor, STAGED_POSTS, type Stage } from "@modules/aerial-sanctuary/data/stages";
import { launchChallenges } from "@modules/aerial-sanctuary/application/launch";
import { nextLaunchStep, type LaunchStep } from "@modules/aerial-sanctuary/domain/launch-sequence";
import { BENNU_TRIP } from "@modules/aerial-sanctuary/data/facts";
import { launchHandover, HANDOVER_LEVEL } from "@modules/saves/domain/launch-handover";
import { TRAINERS, trainerById } from "@modules/aerial-sanctuary/data/trainers";
import { ENCARGADOS, Nombre, RECEPCION, aNombre, encargadoById, encargadosDePuesto, type Encargado } from "@modules/aerial-sanctuary/data/encargados";
import { encargadoDe, dueloEn, papelDe, progresoInsectos } from "@modules/aerial-sanctuary/application/encargados";
import { areaDe, diaDelReloj, encargadoDelDia, encargadosDelDia, entrenadoraDelDia, entrenadorasDelDia } from "@modules/aerial-sanctuary/application/rotacion";
import { sitioEnArea, sitioEnComedor } from "@modules/aerial-sanctuary/application/sitio-aula";
import { claseSobreElMar } from "@modules/aerial-sanctuary/application/clase-elementales";
import { S3Clase } from "./s3-clase";
import { montarMolinos } from "./s3-molinos";
import { ProteccionEscena } from "./adapters/three/proteccion-escena";
import { dueloDe } from "@modules/aerial-sanctuary/data/duelos-insectos";
import { DueloAmistoso, type Accion } from "@modules/duelo-amistoso/domain/duelo";
import type { EfectoDuelo } from "@modules/magia/domain/efectos";
import { DueloView } from "./ui/duelo-view";
import { DuelosFauna, FaunaEnLista, deNombre, type LugarDuelo } from "./duelos-fauna";
import { ESPECIES_S2, escalaS2 } from "@modules/aerial-sanctuary/data/fauna-s2";
import { REAL_BIOME } from "@modules/aerial-sanctuary/data/bioma-real";
import { ROUTINES } from "@modules/aerial-sanctuary/data/bioma-rutinas";
import { morfologia } from "@modules/fauna/data/morfologia";
import type { Fuera, SitioPuesto } from "@modules/aerial-sanctuary/application/maestros";
import { sitioDePuesto } from "@modules/aerial-sanctuary/application/sitio-puesto";
import { EncargadoFigura } from "./adapters/three/s3-encargado-figura";
import { helperSpot } from "./adapters/three/s3-stage";
import { boardHour, clockText, nextShift, trainerFor } from "@modules/aerial-sanctuary/domain/roster";
import { beatsFor } from "@modules/aerial-sanctuary/domain/station-beat";
import { handHover, handStart, handStep, handTap, type HandControl, type HandState } from "@modules/aerial-sanctuary/domain/hand-flight";
import { HAND } from "@modules/aerial-sanctuary/data/facts";
import { SEA_Y } from "@modules/aerial-sanctuary/data/layout";
import { HOLLOW, NAVE, SPECIAL_FLOOR, burbujas, obstaculosVuelo, ceilingAt, dropLimit, inHallScene, isHallLake, recintoVuelo, type EscenaPisos } from "@modules/aerial-sanctuary/data/montana";
import { caminoDeVuelo, porche } from "@modules/aerial-sanctuary/domain/vuelo-esferas";
import { moverAire } from "@modules/aerial-sanctuary/data/agua-nave";
import { aBordo, aMarco, alCruzar, deMarco, sentidoAMarco, sentidoDeMarco } from "@modules/aerial-sanctuary/domain/marco-giro";
import type { FormaEco } from "@modules/magia/domain/eco";
import { giroEn, miradorDe } from "@modules/aerial-sanctuary/data/centro-galactico";
import { FORMAS_ALADAS } from "@modules/magia/data/formas";
import { rumboDe } from "@modules/magia/domain/impulso";
import { ImpulsoVuelo } from "./adapters/three/impulso-vuelo";
import { GenteEscena } from "./gente-escena";
import { corrosS23, pisaS23 } from "@modules/aerial-sanctuary/application/gente";
import { nombreHumano } from "./gente-propia";
import { HUMANOS } from "@modules/personajes/data/humanos";
import { ZONA_KEY, llegadaEscena, nivelEscena, puntoNaveEscena, zonaEscena } from "./nivel-escena";
import { CAPA_ISLA, LLEGADA, MAR_ISLA_M, PUERTA, REINO, RETIRADO_S3, ajustarFondo, alturaReino, areaRetirada, mundoDeZona, recintoDeZona, zonaDeArea, zonaDePunto, type LlegadaZona, type ZonaS3 } from "@modules/aerial-sanctuary/data/reino-nubes";
import { cumbre, llegadaEnVuelo, puertaZona, umbralSubida } from "@modules/aerial-sanctuary/domain/umbral-zonas";
import { ECOVISION, VOLAR } from "@modules/magia/data/hechizos";
import { CieloReino, HORIZONTE_ISLA, capaNubesIsla } from "./adapters/three/reino-cielo";
import { S2FaunaAbisal } from "./adapters/three/s2-fauna-abisal";
import { maestroDef } from "@modules/aerial-sanctuary/data/maestros";
import { ACCELERATE_X, VUELO, VueloLibre, mundoVuelo, rutaVuelo, type Field } from "@modules/aerial-sanctuary/domain/vuelo-libre";
import { ESCALA_VUELO } from "@modules/aerial-sanctuary/data/tallas-nave";
import { BIOME_ISLAND, MOUNTAIN } from "@modules/aerial-sanctuary/data/bioma-island";
import { WalkIndex } from "@modules/sanctuary-one/data/walk-index";
import type { Floor, Solid, WalkWorld } from "@modules/aerial-sanctuary/domain/walk";
import { TURISMO } from "@modules/transporte/data/santuarios";
import { TurismoAbierto } from "./turismo-abierto";
import { ENTRADA_S2, FONDO_MARINO } from "@modules/aerial-sanctuary/data/fondo-marino";
import { faltanParaNadar, peligrosDelAgua } from "@modules/magia/domain/abismo";
import { CENTRO_NUBES } from "@modules/aerial-sanctuary/data/pisos-nube";
import { abrirCieloAlPozo, buildFondoS2 } from "./adapters/three/s2-fondo";
import { compuertaPlantaNave } from "./adapters/three/s2-compuerta-planta";
import { S2ConsolaPlanta } from "./s2-consola-planta";
import { compuerta, dondeCompuerta } from "@modules/aerial-sanctuary/data/compuertas";
import { PUNTO_COMPUERTA_PLANTA, enElPozo, enViaje, viajeEsclusa } from "@modules/aerial-sanctuary/data/planta-s2";
import { along, flightSpeed, route as carpetPath, type Route } from "@modules/sanctuary-one/domain/motion";
import { applyReward, procedureReto } from "@modules/sanctuary-one/application/challenges";
import { CrewMember } from "@modules/crew/domain/crew-member";
import { Cine } from "./ui/cinematica";
import { CornerHud, cornerHud } from "./ui/corner-hud";
import { GuideArrow, GuideWindow, planLabel, planRect, planUnit, type GuideStep } from "./ui/mission-guide";
import { BLOQUES_JORNADA, estadoBloque, puestosDeTurno, type QueJornada } from "@modules/aerial-sanctuary/domain/jornada";
import { GuideBeacon } from "./adapters/three/guide-beacon";
import { planBox, stepStates } from "@modules/missions/domain/guia";
import type { Chore } from "@modules/chores/domain/chore";
import { personOf, type AreaMap, type AreaNode, type AreaPerson, type AreaScope } from "@modules/tasks/application/areas";
import type { Task } from "@modules/tasks/application/task-list";
import { AutoSave } from "@modules/saves/application/auto-save";
import { boardDayOf } from "@modules/saves/domain/space-state";
import { AERIAL_LEVEL, ISLAND_NAME, MARINO_LEVEL, type AerialState } from "@modules/saves/domain/aerial-state";
import { playSession, savedGames } from "./adapters/storage/saved-games";
import { bird, buildBlocks, buildFloors, buildProps, buildSea, buildWater, carpet, helicopter } from "./adapters/three/aerial-models";
import { buildFixtures } from "./adapters/three/s3-fixtures";
import { buildMountain, isClearWater } from "./adapters/three/s3-mountain";
import { buildPisosEsfera } from "./adapters/three/s3-pisos-esfera";
import { CentroGalactico } from "./adapters/three/s3-centro-galactico";
import { nubesS3 } from "./adapters/three/nubes";
import { buildCimasNube } from "./adapters/three/s3-pisos-nube";
import { buildS1Scene, woodDeck } from "./adapters/three/s1-models";
import { buildGiantTrees } from "./adapters/three/s3-giant-trees";
import { warmUp } from "./adapters/three/precalentar";
import { DynamicResolution, depthOptions } from "./adapters/three/resolucion-dinamica";
import { CubeFigure } from "./adapters/three/interior/figure";
import { figuraJugadora } from "./adapters/three/jugadora";
import { Walker } from "./adapters/input/walker";
import { RootMenu } from "./ui/root-menu";
import { RetoPicker } from "./ui/reto-picker";
import { chooseReto, offerReto } from "./ui/interaction";
import { SimTanks } from "./adapters/three/sim-tank";
import { MICROCOSMOS, SIM_TANK } from "@modules/sanctuary-one/data/simulacion";
import { MicroHost } from "./micro-host";
import { CompuertaHost } from "./compuerta-host";
import { ICON } from "./ui/icons";
import { MachinePanel } from "./ui/machine-panel";
import { GamePad } from "./ui/game-pad";
import { GrimorioJugadora, marDeMundo } from "./grimorio-jugadora";
import { cuerpoDeObjeto, cuerposInstanciados } from "./adapters/three/eco-vision";
import { alturaEco, cajasDeEco } from "@modules/magia/domain/eco-escena";
import { MANDO_POSADA, MANDO_VUELO, alLanzarVolar, type AccionVolar } from "@modules/magia/domain/vuelo";
import { gearMoves, showGears, showMarcha } from "./ui/gear-pad";
import { Marchas, runGearMs, type MedioMarcha } from "@modules/aerial-sanctuary/domain/gears";
import { SPRINT_MS } from "@modules/sanctuary-one/domain/effort";
import { poseOnFoot, UnderwaterView } from "./adapters/three/walk-look";
import { s3AreaScopes } from "@modules/aerial-sanctuary/domain/area-scope";
import { chipInteres, s3AreaCategory } from "@modules/aerial-sanctuary/domain/area-category";
import { JUNTO_M, puntoJunto, Seguimiento } from "@modules/tasks/application/seguir";
import { AreasWindow } from "./ui/areas-window";
import { ESCENAS_S2, escenaS2, irConCompuertaAbierta, trasCompuerta } from "@modules/aerial-sanctuary/domain/mapa-nivel";
import { SettingsPanel } from "./ui/settings-panel";
import { settings } from "./ui/settings-store";
import { fijarDetalle } from "./adapters/three/detalle-mundo";
import { wholePlace } from "./ui/task-settings";
import { IslandNavWindow, flightMode, type IslandChoice } from "./ui/island-nav";
import { DuelView, type SessionText } from "./ui/duel-view";
import { TraceView } from "./ui/trace-view";
import { abrirRetoHoja } from "./ui/reto-hoja";
import { RcsPad } from "./ui/rcs-pad";
import { S3Stage } from "./adapters/three/s3-stage";
import { focusReto, framePair, roomAlong, roomiestYaw, sheetLens } from "./adapters/three/interior/reto-focus";
import { StepShow } from "./adapters/three/interior/step-show";
import { sheetBand } from "./ui/sheet-band";
import { stepAnimation } from "@modules/sanctuary-one/application/animations";
import { TrainerCrowd } from "./adapters/three/s3-trainers";
import { S3Rigs } from "./adapters/three/s3-rigs";
import { S3Simulators, paintRendezvous, paintSimScreen, type SimKind } from "./s3-simulators";
import { S3Launch } from "./adapters/three/s3-launch";
import { delLanzacohetes } from "@modules/aerial-sanctuary/data/lanzacohetes";
import { delaTorreStarship } from "@modules/aerial-sanctuary/data/recepcion-s6";
import { S3Biome } from "./s3-biome";
import { S3Abeja } from "./s3-abeja";
import { JefesEscena } from "./jefes-escena";
import { BESTIAS, Wendigo } from "./adapters/three/wendigo";
import { WENDIGO } from "@modules/sanctuary-one/data/wendigo";
import { ZANCADA_HEROE_S } from "@modules/sanctuary-one/domain/wendigo";
import { jefesDe } from "@modules/jefes/data/jefes";
import { sitiosJefesLlegada } from "@modules/aerial-sanctuary/data/jefes-llegada";
import { sitiosJefesReino } from "@modules/aerial-sanctuary/data/jefes-reino";
import { S2Emblema } from "./s2-emblema";
import { DragonDronesVista } from "./adapters/three/s3-dragon-drones";
import { DRAGON_AREA as HANGAR_DRONES, DRONES_EN_ESCENA } from "@modules/aerial-sanctuary/data/dragon-drones";
import { poderDeHuesos } from "./adapters/three/poderes-guardianes";
import { DragonVista } from "./adapters/three/s3-dragon";
import { DRAGON_AREA, rondaDragon } from "@modules/aerial-sanctuary/data/dragon";
import { ESCALA_QUETZAL, QUETZAL_AREA, rondaQuetzal } from "@modules/aerial-sanctuary/data/quetzalcoatlus";
import { KRAKEN_AREA } from "@modules/aerial-sanctuary/data/emblema-s2";
import { PUPA_AREA } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { PALOMA_BRAVIA, QUETZALCOATLUS } from "@modules/fauna/data/morfologia/guardianes";
import { NidoPaloma } from "./s3-nido-paloma";
import { ESCULTURA_PALOMA, ESCULTURA_QUETZAL, GIROS_VUELO_QUETZAL } from "@modules/fauna/data/morfologia/esculturas";
import { CuerpoEsculpido } from "./adapters/three/esculpido";
import { caraDeFigura } from "./adapters/three/cara-expresiva";
import { emocionDeRonda } from "@modules/fauna/domain/expresion";
import { NIDO_PALOMA, PALOMA_AREA } from "@modules/aerial-sanctuary/data/emblemas-segunda-parte";
import { PAREJAS, enLaEstela, poseDeBolas } from "@modules/fauna/application/guardias";
import { MARGEN_APRENDIZ } from "@modules/fauna/domain/guardia";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { EMBLEMA_ANIMAL_S2, EMBLEMA_ANIMAL_S3, EMBLEMA_ISLA_S3, GUARDIAN_ISLA_S3, PROTECTOR_S2, PROTECTOR_S3, censoS2, censoS3, type PersonajeS23 } from "@modules/aerial-sanctuary/application/personajes";
import { CHIP_CRIATURAS, CHIP_HUMANOS, claseDe, personajesDe, type PersonajeAhora } from "@modules/tasks/application/personajes";
import { buildMolinos } from "@modules/aerial-sanctuary/data/molinos-arbol";
import { cajasDelReino } from "@modules/aerial-sanctuary/data/vuelo-reino";
import { montarRecepcionVida } from "./s3-recepcion-vida";
import { armMoves } from "@modules/robotics/application/arm-chores";
import "./ui/lander-cabin.css";
import "./ui/journey.css";
import "./ui/acciones.css";
import "./ui/aerial.css";
import { doneLoading, showLoading } from "./ui/loading-screen";
import { DESTINOS_COMPUERTA_AREA } from "./ui/loading-pictures";

/**
 * Sanctuary 3, the aerial sanctuary (Berón, 2026-11-18; docs/design/santuario3-escena.md): Cold Sanctuary's aerial
 * islands with all their magic (the water tree-buildings and their lift, the carpet dock, the Electron's crown, the
 * energy park) and a real training island, where Doménica starts her initiation. She walks with gravity and swims in
 * the water (the stick moves her: core/realism.ts), «Ir» walks the whole way, the lift is ridden, and the islands are
 * joined by flights chosen at each island's navigation machine and seen from take-off to landing.
 */
const root = document.getElementById("app")!;
fijarDetalle(settings.value);
document.body.classList.add("in-s3", "in-room");
/**
 * D61 (T61): the same scene is level 3 (the islands) or level 2, the Santuario Marino (src/nivel-escena.ts): the 2 starts
 * inside the ship full of water and never goes out (no gates, no islands).
 */
const NIVEL = nivelEscena();
/**
 * D62 (T62): sanctuary 3 over the clouds: its floors each on its own cloud in the sky, with no hall inside the mountain
 * (data/pisos-nube.ts); the 2 keeps them in the ship's spheres, bubbles of air in its water (D60, D61).
 */
const ESCENA_PISOS: EscenaPisos = NIVEL === 2 ? "nave" : "nubes";
const L = buildLayout(WORLD_SCALE, ESCENA_PISOS);
/** The floors are on the clouds: the islands' scene is the only one (no gates, no hall). */
const NUBES = L.hollow.escena === "nubes";
/** The island's ground height at (x, z) (the mountain), undefined over the sea. */
const SUELO_ISLA = (x: number, z: number): number | undefined => {
  for (const g of L.world.grounds ?? []) {
    const y = g.heightAt(x, z);
    if (y !== undefined) return y;
  }
  return undefined;
};
const zonaArea = new Map(L.areas.map((a) => [a.id, zonaDeArea(a, SUELO_ISLA)]));
/**
 * D110 (T88): the ZONE of the 3 this page plays (data/reino-nubes.ts): the door's (boot.ts), `?zona=`, the saved game's,
 * the zone of her saved place, or the kingdom (a new game: the initiation is on the floors). The 2 has none.
 */
const ZONA: ZonaS3 | undefined = (() => {
  if (NIVEL === 2) return undefined;
  const q = new URLSearchParams(location.search).get("zona");
  const st = playSession().resume?.state as AerialState | undefined;
  return zonaEscena() ?? (q === "isla" || q === "reino" ? q : undefined) ?? st?.zona ?? (st ? zonaDePunto(st.at, SUELO_ISLA) : "reino");
})();
const REINO_Z = ZONA === "reino";
const ISLA_Z = ZONA === "isla";
// T94: in the kingdom no mountain: planned flights no longer climb to the summit's cruise (data/reino-nubes.ts recintoDeZona).
if (REINO_Z) Object.assign(L.hollow, { recinto: recintoDeZona(L.hollow.recinto, ZONA) });
/** Whether a thing at (x, y, z) (of area `area`) is in this page's zone (always, in the 2). */
const enZona = (p: { readonly x: number; readonly y: number; readonly z: number }, area?: string): boolean => !ZONA || (((area && zonaArea.get(area)) || zonaDePunto(p, SUELO_ISLA)) === ZONA && !(area && areaRetirada(area)));
/** The zone's walk world (D110: only what is in it; in the kingdom, the void under it). */
const WORLD = ZONA ? mundoDeZona(L.world, ZONA, (a) => zonaArea.get(a), SUELO_ISLA) : L.world;
const byPoint = new Map(L.graph.points.map((p) => [p.id, p]));
const islandById = new Map(L.islands.map((i) => [i.id, i]));
const crafts: Readonly<Record<Craft, CraftSpec>> = { helicoptero: CRAFT.helicoptero.value, alfombra: CRAFT.alfombra.value };
const pads = L.islands.map((i) => i.pad);

// --- The scene ------------------------------------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true, ...depthOptions(new URLSearchParams(location.search).get("profundidad")) });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
/** Fewer pixels only when the phone cannot keep up and fewer pixels pay (resolucion-dinamica.ts, T17, T32). */
const dynRes = new DynamicResolution(renderer);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.className = "s3-canvas";
root.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const SKY = 0x9fd0f0;
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 900, 5200);
const hemi = new THREE.HemisphereLight(0xdff2ff, 0x5d6b4f, 1.3);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.7);
sun.position.set(-400, 900, 300);
scene.add(sun);
// D146 (T110): far enough to see the whole ship (×3: 6,15 km across) from its wall.
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, Math.max(7000, 2 * NAVE.r + 1500));
camera.rotation.order = "YXZ";
const BASE_FOV = camera.fov;
/** Under water (the pools, the trees' water trunks): the same view as sanctuary 1 (adapters/three/walk-look.ts). */
const underwater = new UnderwaterView(scene);
/**
 * TWO PLACES (montana-hueca.md, Berón 2026-11-28: «el interior de la montaña podría ser un cambio de escena»): the
 * islands outside, and the hall inside the mountain, far off on the plan; only the one she is in is drawn (the other's
 * root is hidden: nothing of it is rendered), with the loading screen between them as a scene change. She and what
 * goes with her (the craft, the rug, the trainers, the posts' stages) stay in the scene, drawn where they are.
 */
const outside = new THREE.Group();
outside.name = "fuera";
const inside = new THREE.Group();
inside.name = "dentro";
// D110: on the island the floors' life (the maestros on their floors, the bee) is the kingdom's: not drawn.
inside.visible = NUBES && !ISLA_Z;
scene.add(outside, inside);
/**
 * What only the hall has (its walls, lake, spheres, cedars, the galactic centre): in `inside`, or, on the clouds (D62),
 * in a group never drawn (the hall is the 2's: T61). `inside` then holds only the floors' life (the maestros at human
 * size) and is drawn with the islands.
 */
const nave = NUBES ? new THREE.Group() : inside;
/**
 * D8 (T131): the 2's solar system turns as one body (data/centro-galactico.ts `MOVIMIENTO`). What goes in its spheres (their
 * floors, sanctuary 1's things on them, the props and the masters) is drawn in `sistema`, turned with it round the Sun's
 * vertical each frame (domain/marco-giro.ts: aboard, everything there is still, in the frame); `marcoEscena`, the same for
 * what is put in the scene (the posts' stages and machines, the trainers, the mission's beam); `cuerpoG`, her figure and
 * her spells, drawn where she is: turned too while she is aboard (her coordinates are the frame's), not in the water.
 */
const GIRA = NIVEL === 2;
const sistema = new THREE.Group();
sistema.name = "sistema";
nave.add(sistema);
const marcoEscena = new THREE.Group();
marcoEscena.name = "sistema-escena";
const cuerpoG = new THREE.Group();
cuerpoG.name = "cuerpo";
scene.add(marcoEscena, cuerpoG);
/** Whether a thing (its middle) is aboard a sphere of the system: drawn in `sistema` (only in the 2). */
const enSistema = (p: { readonly x: number; readonly y: number; readonly z: number }): boolean => GIRA && !!aBordo(p);
const enSistemaCaja = (q: { x0: number; x1: number; z0: number; z1: number }, y: number): boolean => enSistema({ x: (q.x0 + q.x1) / 2, y, z: (q.z0 + q.z1) / 2 });
const inHall = inHallScene;
const s1Waters = new Set(L.hollow.s1.world.waters.map((w) => w.id));
// (On the clouds, D62, the floors are sanctuary 1's to draw, and the clouds' tops round them s3-pisos-nube.ts's.)
// D74 (T67): the decks of what went onto clouds are not drawn either: the cloud's top is their floor.
const sinLosa = new Set(L.nubes?.sinLosa ?? []);
const fMid = (f: { x0: number; x1: number; z0: number; z1: number }, y: number) => ({ x: (f.x0 + f.x1) / 2, y, z: (f.z0 + f.z1) / 2 });
// D113 (T89): in the kingdom the floors leave their clouds: the structures' decks are drawn again, and each cloud's top
// round a floor is its wooden deck (sanctuary 1's planks, woodDeck), not a cloud.
const floorsOut = L.world.floors.filter((f) => !inHall(f.x0, f.z0) && enZona(fMid(f, f.y), f.area) && !(L.lanzacohetes && delLanzacohetes(f.area)) && !(L.recepcion && delaTorreStarship(f.area)) && !(NUBES && (L.hollow.s1Floors.has(f.id) || f.id.includes(":cubierta-") || (!REINO_Z && sinLosa.has(f.area)))));
// The floors of glass of the spheres are drawn with them (s3-pisos-esfera.ts), not as boxes.
const floorsIn = L.world.floors.filter((f) => inHall(f.x0, f.z0) && !L.hollow.s1Floors.has(f.id) && !f.id.includes(":cubierta-"));
// D144 (T109): the caps' trees are drawn with the molinos (s3-molinos.ts), by sanctuary 1's code.
const columnasWaters = new Set(L.columnas?.world.waters.map((w) => w.id) ?? []);
const watersOut = L.world.waters.filter((w) => !columnasWaters.has(w.id) && (!inHall(w.x0, w.z0) || w.x1 - w.x0 > 4000) && !(L.lanzacohetes && delLanzacohetes(w.area)) && !(L.recepcion && delaTorreStarship(w.area)) && !(NUBES && s1Waters.has(w.id)) && (!ZONA || WORLD.waters.includes(w)));
const watersIn = L.world.waters.filter((w) => inHall(w.x0, w.z0) && w.x1 - w.x0 < 4000 && !s1Waters.has(w.id) && !isHallLake(w.id));
// O7b: on the island, the sea out to its protection (data/reino-nubes.ts MAR_ISLA_M), and a little more.
const seaMesh = buildSea(L.world.waters.filter((w) => w.id.endsWith("-piscina") && enZona(fMid(w, w.yTop), w.area)), ISLA_Z ? MAR_ISLA_M + 500 : 4500);
// D76 (T67): the sea is water again round the island (T62 had drawn it as a sea of clouds).
outside.add(seaMesh, buildFloors(floorsOut), buildWater(watersOut), buildBlocks(L.blocks.filter((q) => !inHall(q.x0, q.z0) && enZona(fMid(q, q.y1)))), buildFixtures(L.fixtures.filter((f) => !inHall(f.x, f.z) && enZona(f))));
// D111: the kingdom has no sea round it (the real one is 40 km below, under the sea of clouds: reino-cielo.ts).
if (REINO_Z) seaMesh.removeFromParent();
// D113 (T89): the wooden decks round the floors and the structures in the kingdom (their landings, walked on).
if (REINO_Z) outside.add(woodDeck(WORLD.floors.filter((f) => f.id.includes(":cubierta-")), "rellanos-madera"));
{
  // D8: what is aboard a sphere, in `sistema` (turned with it); the rest of the ship stays.
  const fl = (f: (typeof floorsIn)[number]) => enSistemaCaja(f, f.y + 0.1);
  const wa = (w: (typeof watersIn)[number]) => enSistemaCaja(w, (w.yBottom + w.yTop) / 2);
  const bl = (q: (typeof L.blocks)[number]) => enSistemaCaja(q, (q.y0 + q.y1) / 2);
  const blocksIn = L.blocks.filter((q) => inHall(q.x0, q.z0));
  const fixturesIn = L.fixtures.filter((f) => inHall(f.x, f.z));
  nave.add(buildFloors(floorsIn.filter((f) => !fl(f))), buildWater(watersIn.filter((w) => !wa(w))), buildBlocks(blocksIn.filter((q) => !bl(q))), buildFixtures(fixturesIn.filter((f) => !enSistema(f))), buildMountain(L));
  if (GIRA) sistema.add(buildFloors(floorsIn.filter(fl)), buildWater(watersIn.filter(wa)), buildBlocks(blocksIn.filter(bl)), buildFixtures(fixturesIn.filter(enSistema)));
}
// The floors' bubbles round the middle (D43, T51, D60: s3-pisos-esfera.ts); on the clouds, the flat tops of their
// cumulus (D62, s3-pisos-nube.ts).
if (NUBES && !ZONA) outside.add(buildCimasNube(L.hollow.esferas, L.nubes?.estructuras));
const pisosEsfera = NUBES ? undefined : buildPisosEsfera(L.hollow.esferas);
if (pisosEsfera) (GIRA ? sistema : nave).add(pisosEsfera);
const pielPisos = (pisosEsfera?.getObjectByName("esferas-piel") as THREE.Mesh | undefined)?.material as THREE.ShaderMaterial | undefined;
/** The ship's water's bubbles of air (D60): the floors' first (still), then the solar system's (moved with it each frame). */
const aireFijas = L.hollow.aire.length;
/** The veil of the ship's water over the view (ui/aerial.css .s3-bajo-agua): on while the eye is in its water, off in a bubble. */
const bajoAgua = document.createElement("div");
bajoAgua.className = "s3-bajo-agua";
renderer.domElement.insertAdjacentElement("afterend", bajoAgua);
moverAire(L.hollow.aire, aireFijas, 0);
// Sanctuary 1's buildings, drawn by sanctuary 1's own code. D60 (T60): the ship is water from pole to pole, and on the
// clouds (D62) there is no sea: no lake's surface either way.
const s1Hall = buildS1Scene(L.hollow.s1, { globe: false, sea: { x: HOLLOW.x, z: HOLLOW.z, size: 2 * NAVE.half, clear: true }, merge: true }).root;
for (const n of ["mar", "mar-desde-abajo"]) s1Hall.getObjectByName(n)?.removeFromParent();
// D74 (T67): on the clouds the floors need no slab («las nubes ya ofrecen un suelo adecuado»): no wooden slabs, rings,
// braces nor the crown's slab; the cloud's top is their floor.
// D113 (T89, Berón 2026-12-12: «vuelven a su suelo de madera y sus anillos de madera»): in the kingdom they leave their
// clouds and keep sanctuary 1's slabs, rings and the crown's slab. D139 (T106): on their molinos' trunks again, with
// their frame and braces (data/molinos-arbol.ts).
if (NUBES) for (const n of REINO_Z ? [] : ["losas", "anillos", "armazon", "cima-losa"]) for (let o = s1Hall.getObjectByName(n); o; o = s1Hall.getObjectByName(n)) o.removeFromParent();
// On the island (D110) the floors are not there: they are the kingdom's.
if (!ISLA_Z) (NUBES ? outside : GIRA ? sistema : nave).add(s1Hall);
// The colossal trees, cedars of Lebanon up to near the roof, their roots in the clear lake (s3-giant-trees.ts).
const giantTrees = buildGiantTrees(L.hollow.trees);
nave.add(giantTrees);
// D43 (T50), D126 (T98): Sagittarius A* (see-through) at the lower pole and the solar system's bubbles, each on its orbit (s3-centro-galactico.ts).
const centro = new CentroGalactico();
nave.add(centro.root);
// D65 (T65): the 2 is dug under the sea floor: its plant's ISS racks and the rock round its entrance's shaft (s2-fondo.ts).
const fondoS2 = NIVEL === 2 ? buildFondoS2({ x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r }) : undefined;
if (fondoS2) {
  nave.add(fondoS2.root);
  // D103 (T80): the painted sky open where the shaft comes in (its inside, the lock and the submarine are seen).
  const cielo = nave.getObjectByName("nave-cielo-via-lactea");
  if (cielo instanceof THREE.Mesh) abrirCieloAlPozo(cielo, { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r });
  // T97 (D125): the second gate, to the nuclear plant, in the wall (s2-compuerta-planta.ts).
  nave.add(compuertaPlantaNave({ x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r }));
}
// The Karakoram's clouds round the island's summit (D8): outside only, inside the mountain is space (nubes.ts). D62, D73,
// D74: on the clouds, also each floor's cumulus round the summit, the bee's, the structures' (colossal for the big ones)
// and the runway's roll cloud; no sea of clouds any more (D76).
const estructuras = L.nubes?.estructuras ?? [];
// D110 (T88): on the island, the Karakoram's round its summit; in the kingdom none (D120, T94: the bee is born in her
// sphere, s3-bee-pupa.ts, no more in a cloud).
if (ISLA_Z) outside.add(nubesS3(undefined, true).mesh);
else if (!ZONA) outside.add(nubesS3(NUBES ? [L.hollow.esferas.map((e) => ({ x: e.burbuja.c.x, y: e.suelo, z: e.burbuja.c.z, r: radioCubierta(e.burbuja, e.suelo) })), [...estructuras.filter((e) => !e.rect).map((e) => ({ x: e.x, y: e.y, z: e.z, r: e.r, grosor: e.grosor, colosal: e.colosal }))], estructuras.filter((e) => e.rect).map((e) => ({ rect: e.rect!, y: e.y, grosor: e.grosor }))] : undefined).mesh);
const parts = buildProps(L);
// D110, D118 (T88, T93): only what is in the zone, and none of the helipads, carpets nor the Il-76.
for (const o of [...parts.root.children]) {
  if (ZONA && (RETIRADO_S3.props.includes(o.userData.prop as string) || !enZona(o.position))) {
    o.removeFromParent();
    continue;
  }
  (enSistema(o.position) ? sistema : inHall(o.position.x, o.position.z) ? inside : outside).add(o);
}
/**
 * D111 (T88): the kingdom's sky, black by day with the Sun, the Earth's curve and the sea of clouds 28 km below
 * (adapters/three/reino-cielo.ts), drawn behind everything; on the island, the layer of clouds over it (D112).
 */
const cieloReino = REINO_Z ? new CieloReino(sun.position, { nubesKm: REINO.marNubesM.value / 1000, huecos: REINO.huecos }) : undefined;
if (cieloReino) {
  scene.add(cieloReino.mesh);
  // Black sky, and no fog (the fog object stays for the under-water view: far beyond anything).
  scene.background = new THREE.Color(0x000000);
  scene.fog = new THREE.Fog(0x000000, 1e6, 2e6);
  underwater.setSky(0x000000, 1e6, 2e6);
  hemi.intensity = 0.9;
  hemi.color.set(0xb8c8e8);
  hemi.groundColor.set(0x6a7a90);
}
// D142 (T109): under the layer the island's sky is overcast (data/reino-nubes.ts CIELO_ISLA): its base drawn as the same
// sea of clouds seen from below, the horizon and the fog the grey of an overcast sky, the light diffuse (the Sun dimmed
// by the altostratus, more of it from the whole sky).
if (ISLA_Z) {
  outside.add(capaNubesIsla({ x: CENTRO_NUBES.x, z: CENTRO_NUBES.z, base: CAPA_ISLA.base, cima: CAPA_ISLA.cima, lado: 40000, huecos: REINO.huecos, sol: sun.position, niebla: [1500, 6800] }));
  scene.background = new THREE.Color(HORIZONTE_ISLA);
  scene.fog = new THREE.Fog(HORIZONTE_ISLA, 900, 6000);
  underwater.setSky(HORIZONTE_ISLA, 900, 6000);
  sun.intensity = 1.05;
  hemi.intensity = 1.55;
  hemi.color.set(0xe4e8ec);
}
/**
 * 2026-12-17 (Berón: «¿se ha probado como se ve de noche cada sanctuary?… entonces implementarlos»): the 3's day and night
 * outside on the board clock (adapters/three/day-night.ts): the island's overcast sky darkens, the kingdom's black sky
 * keeps its colour (28 km up) and its Sun sets; the stars and the moon at night. The 2 (its water ship) is under the sea.
 */
const cieloS3 =
  NIVEL === 3
    ? new DayNight(scene, hemi, sun, ISLA_Z ? { fondo: true, diaCielo: HORIZONTE_ISLA, solDia: 1.05, hemiDia: 1.55 } : cieloReino ? { solDia: sun.intensity, hemiDia: 0.9 } : { fondo: true, diaCielo: SKY, solDia: 1.7, hemiDia: 1.3 })
    : undefined;
/** Where she is drawn: «fuera» (the islands) or «dentro» (the hall). */
let place: "fuera" | "dentro" = "fuera";
let placeShown = -1;
function showPlace(p: "fuera" | "dentro"): void {
  if (p === place) return;
  place = p;
  inside.visible = p === "dentro";
  outside.visible = p === "fuera";
  const c = p === "dentro" ? HALL_SKY : SKY;
  scene.background = new THREE.Color(c);
  scene.fog = p === "dentro" ? new THREE.Fog(HALL_SKY, HALL_FOG.near, HALL_FOG.far) : new THREE.Fog(SKY, 900, 5200);
  // The scene change: the loading screen for a moment (ui/loading-screen.ts), gone after the first frames there.
  if (NIVEL === 2) showLoading("marino", root, "nave");
  else showLoading("aereo", root, ZONA);
  placeShown = 2;
  // Its geometry and textures going up to the GPU are not its cost: the dynamic resolution does not count them (T32).
  dynRes.pause(performance.now());
}
/**
 * The hall's fog and background: the dark of space (T32, 2026-12-08), no longer cream: since T24 the hall is space (its
 * sky, the lake's bed), and a cream fog lit up what is far against the dark. Far things (the far walls' floors, ~1–2 km)
 * sink a little into the dark; under 1,2 km nothing changes.
 */
const HALL_SKY = 0x0a0d1c;
const HALL_FOG = { near: 1200 * (NAVE.r / 1025), far: 4800 * (NAVE.r / 1025) } as const;

const avatar = figuraJugadora(0.92);
const rig = new THREE.Group();
/**
 * T56 (D52): her size scales from her feet (the rig's origin), not from her pelvis (the figure's root, at its height):
 * before, small she floated and big she sank into the floor.
 */
const tallaRig = new THREE.Group();
tallaRig.add(avatar.root);
rig.add(tallaRig);
cuerpoG.add(rig);
const impulsoElla = new ImpulsoVuelo();
/** This frame she flies by impulses (updateCamera says; whatever else moves her, no). */
let porImpulsos = false;
cuerpoG.add(impulsoElla.root);
const EYE_M = 1.45;

// The flying craft: one of each, shown only while she flies.
const heli = helicopter();
const rug = carpet();
heli.group.visible = rug.group.visible = false;
// D118 (T93): in the 3, no helicopter nor carpet (everyone flies): never drawn.
if (!ZONA) scene.add(heli.group, rug.group);

// The birds of the air (Cold Sanctuary's ColdBirds: AirBudget), circling south of the launch cap; the albatrosses
// range as far as the energy park, where the turbines stop for them (EnergyRule's bird stop).
const park = islandById.get("parque")!.rect;
const parkC = { x: (park.x0 + park.x1) / 2, z: (park.z0 + park.z1) / 2 };
const home = { x: L.crown.x, z: L.crown.z + BIRD_HOME.value.dz };
interface Flier {
  readonly g: THREE.Group;
  readonly wings: THREE.Mesh[];
  readonly phase: number;
  readonly speed: number;
  readonly r: number;
  readonly y: number;
  readonly far: boolean;
}
const birds: Flier[] = [];
const COLORS: Record<string, number> = { PolarSkua: 0x6b5a48, CapePetrel: 0xf0f0f0, WanderingAlbatross: 0xfafafa, ArcticTern: 0xe6e9ec };
for (const s of AIR_BIRDS)
  for (let i = 0; i < s.count; i++) {
    const b = bird(s.wingspanM, COLORS[s.id] ?? 0xffffff);
    // Sky birds: outside only (in the hall they were still drawn, fogged, behind its walls: T17); D111: none at 40 km.
    if (!REINO_Z) outside.add(b.group);
    const n = birds.length;
    birds.push({ g: b.group, wings: b.wings, phase: n * 1.7, speed: 9 + (n % 3), r: BIRD_HOME.value.radius * (0.6 + 0.1 * (n % 5)), y: 40 + 12 * n, far: s.id === "WanderingAlbatross" });
  }
// T90, T92: the molinos-árbol (their tops in the kingdom; the columns, rotors and the fall of water on the island): s3-molinos.ts.
const molinos = montarMolinos({ zona: ZONA, world: WORLD, parent: outside, k: WORLD_SCALE, ...(L.columnas ? { columnas: L.columnas } : {}) });
// T121 (D158): in the kingdom, planned flights go round its trunks, floors, walls and rotors (data/vuelo-reino.ts).
if (REINO_Z) Object.assign(L.hollow, { recinto: { ...L.hollow.recinto, cajas: cajasDelReino(WORLD, buildMolinos("reino", WORLD_SCALE).mecanismos) } });
/**
 * D156 (T118): the door's threshold, from the zone's walk world as it is now (domain/umbral-zonas.ts): in the kingdom,
 * under its lowest floor (its void's floor moved to match); on the island, over its highest thing to do something with
 * (roofs, the molinos' gondolas, towers, machines, the Mapa's places) and its summit.
 */
const UMBRAL = REINO_Z
  ? ajustarFondo(WORLD)
  : ISLA_Z
    ? umbralSubida(WORLD, { capa: CAPA_ISLA.base, cumbre: cumbre(WORLD, CENTRO_NUBES), puntos: L.graph.points.filter((q) => enZona(q) && !areaRetirada(q.id)) })
    : NaN;
const turbineStops: StopState[] = parts.turbines.map(() => RUNNING);
let scanAt = 0;

// --- Her ---------------------------------------------------------------------------------------------------------------
/**
 * The walk world round a point (sanctuary 1's WalkIndex, santuario1.md §Rendimiento): the hall holds sanctuary 1's
 * buildings with all their furniture, thousands of solids, so a step scans only the cells round her (and the biome's
 * ground, everywhere).
 */
/**
 * D8 (T131): in the 2, two walk worlds. Aboard a sphere (`enMarco`) she walks in the frame that turns with the solar system
 * (domain/marco-giro.ts): the floors' boxes as they are, and the ship's water with its bubbles where they stand at the
 * turn's start. In the water (the ship's coordinates) the bubbles are where they are now (moved each frame: moverAire) and
 * the floors' boxes do not count (they are where their spheres were: ghosts in the water).
 */
const aboardBox = (q: { x0: number; x1: number; z0: number; z1: number }, y: number) => !!aBordo({ x: (q.x0 + q.x1) / 2, y, z: (q.z0 + q.z1) / 2 });
const WORLD_MARCO: WalkWorld = GIRA ? { ...WORLD, waters: WORLD.waters.map((w) => (isHallLake(w.id) ? { ...w, air: L.hollow.aire.slice() } : w)) } : WORLD;
const WORLD_MUNDO: WalkWorld = GIRA
  ? { ...WORLD, floors: WORLD.floors.filter((f) => !aboardBox(f, f.y + 0.1)), solids: WORLD.solids.filter((q) => !aboardBox(q, (q.y0 + q.y1) / 2)), waters: WORLD.waters.filter((w) => isHallLake(w.id) || !aboardBox(w, (w.yBottom + w.yTop) / 2)) }
  : WORLD;
/** The terminal of this zone of the 3, its vehicles and the tourists (turismo-abierto.ts): its boxes, in the walk world before it is indexed. */
const turismo = ZONA && new TurismoAbierto(TURISMO[ZONA], (x, z) => SUELO_ISLA(x, z) ?? -9, { tonos: REINO_Z ? { claro: 0xf6f4ff, madera: 0xc79a62, vidrio: 0xa9c8ec, piedra: 0xe6e2ee } : { claro: 0xf1ece0, madera: 0xa27546, vidrio: 0x8fc4cf, piedra: 0xd8cbb0 } });
if (turismo) {
  outside.add(turismo.root);
  const { floors, solids } = turismo.cajas("turismo");
  (WORLD.floors as Floor[]).push(...floors);
  (WORLD.solids as Solid[]).push(...solids);
}
const walkIndex = new WalkIndex(WORLD_MARCO);
const walkIndexMundo = GIRA ? new WalkIndex(WORLD_MUNDO) : walkIndex;
/**
 * D8: whether her coordinates (`body`, `yaw`) are the turning frame's (aboard a sphere) or the ship's (in its water). She
 * passes from one to the other crossing a bubble's skin (`cruzarMarco`); always false out of the 2.
 */
let enMarco = false;
/** D8: the solar system's turn now, radians (0 out of the 2). */
const giro = (): number => (GIRA ? giroEn(centro.t) : 0);
type P3s = { readonly x: number; readonly y: number; readonly z: number };
/** D8: a point of the data (the way graph, the machines: the frame's if it is aboard a sphere, else the ship's), in her coordinates. */
function alCuerpo(p: P3s): P3s {
  if (!GIRA) return p;
  const a = giro();
  if (a === 0 || !!aBordo(p) === enMarco) return p;
  return enMarco ? aMarco(p, a) : deMarco(p, a);
}
/** D8: a point of the frame (the masters, the trainers: always the frame's), in her coordinates. */
const marcoAlCuerpo = (p: P3s): P3s => (!GIRA || enMarco ? p : deMarco(p, giro()));
/** D8: a point in her coordinates (by default, her), in the frame. */
const enElMarco = (p: P3s = body): P3s => (!GIRA || enMarco ? p : aMarco(p, giro()));
/** D8: a point in her coordinates (by default, her), in the ship's (the world: the kraken, the fauna, the gates). */
const enElMundo = (p: P3s = body): P3s => (!GIRA || !enMarco ? p : deMarco(p, giro()));
/** D8: her, in the coordinates of a point of the data (see `alCuerpo`). */
const cuerpoPara = (p: P3s): P3s => (GIRA && aBordo(p) ? enElMarco() : enElMundo());
const withGround = new WeakMap<WalkWorld, WalkWorld>();
function worldAt(x: number, z: number, y: number = body?.y ?? 0): WalkWorld {
  const w = (enMarco ? walkIndex : walkIndexMundo).near(x, z, y);
  if (!WORLD.grounds?.length) return w;
  let g = withGround.get(w);
  if (!g) withGround.set(w, (g = { ...w, grounds: WORLD.grounds }));
  return g;
}
// D110 (T88): in the 3, each zone's arrival (the door's, the Mapa's point, or a new game's: the kingdom's campus).
// Back from an escenario behind a gate (boot.ts, src/escena-suelta.ts): in front of that gate.
const startPoint = byPoint.get(NIVEL === 2 ? (puntoNaveEscena() ?? L.hollow.entradas.find((e) => e.id === "entrenamiento:piso-1")?.point ?? L.start) : ZONA ? (llegadaEscena()?.punto ?? LLEGADA[ZONA]) : L.start) ?? byPoint.get(L.start)!;
enMarco = GIRA && !!aBordo(startPoint);
let body: Body = placeAt(worldAt(startPoint.x, startPoint.z, startPoint.y), startPoint.x, startPoint.y, startPoint.z)!;
let yaw = Math.PI;
let pitch = -0.08;
/**
 * Walking, sprinting (Correr), swimming, jumping, climbing and dropping off an edge with the Switch pad: the same moves
 * as sanctuary 1 (aerial-sanctuary/application/free-walk.ts), at this island's walking and swimming pace. Off a
 * tree's floor in the hollow mountain she jumps down to the floor below or the lake, as in sanctuary 1 (E13); off an
 * island's edge a drop is at most 10 m (data/montana.ts dropLimit).
 */
const WALK_MS = 1.4;
const SWIM_MS = 0.9;
// D112 (T88): in the kingdom there is no limit: off an edge she falls into the void (and out of the kingdom).
const walk = new FreeWalk((x, z) => worldAt(x, z), { walk: WALK_MS, swim: SWIM_MS, maxDrop: REINO_Z ? Infinity : dropLimit }, Math.PI);
/**
 * FLYING, the spell «Volar» (T45, T48; Berón 2026-12-10, D40: «vamos a quitar el cambio de gravedad, nos quedamos con
 * un volar más normal y fácil de usar»; docs/design/grimorio.md §Volar; ficción): cast, she takes off; in the air the
 * stick carries her, A held up, X held down; cancelled (T56, D51: no ZR), she lands on the floor, top or water below. No
 * walls or ceilings to walk on any more. The same walk world (WalkIndex), and the hall's roof to stay under.
 */
// D112 (T88): on the island the layer of clouds is her roof flying (its base: there the door asks).
const ROOF: Field = { id: "techo-nave", sign: -1, heightAt: (x, z) => (inHall(x, z) ? ceilingAt(x, z) : ISLA_Z ? CAPA_ISLA.base + 0.5 : undefined) };
// T120: in the ship her gears grow with it (domain/vuelo-libre.ts marchaVuelo; ESCALA_VUELO, the ship's one parameter).
const vuelo = new VueloLibre((p) => mundoVuelo(worldAt(p.x, p.z, p.y), inHall(p.x, p.z) || ISLA_Z ? ROOF : undefined), (p) => (inHall(p.x, p.z) ? ESCALA_VUELO.factor : 1));
const Y_AXIS = new THREE.Vector3(0, 1, 0);
let flyUp = false;
let flyDown = false;
/** Landing (the spell «Volar» cancelled in the air): down until she touches a floor or the water. */
let aterrizando = false;
/**
 * D8 (T131): crossing a bubble's skin she passes from the ship's coordinates to the turning frame's (going in) or back
 * (going out), at the same place of the world and looking the same way (domain/marco-giro.ts alCruzar): her flight too.
 */
function cruzarMarco(): void {
  if (!GIRA) return;
  const a = giro();
  const s = alCruzar({ p: body, yaw, enMarco }, a);
  if (s.enMarco === enMarco) return;
  const d = s.yaw - yaw;
  const pasar = (p: P3s) => (s.enMarco ? aMarco(p, a) : deMarco(p, a));
  body = { ...body, x: s.p.x, y: s.p.y, z: s.p.z };
  yaw = s.yaw;
  walk.facing += d;
  if (vuelo.flying) {
    vuelo.at = pasar(vuelo.at);
    vuelo.v = s.enMarco ? sentidoAMarco(vuelo.v, a) : sentidoDeMarco(vuelo.v, a);
    vuelo.facing += d;
  }
  enMarco = s.enMarco;
}
/** D8: her in the coordinates of a point of the data (a teleport, a machine she sits at): the frame's if it is aboard. */
function ponerseEnSistemaDe(p: P3s): void {
  ponerseEn(GIRA && !!aBordo(p));
}
/** D8: her coordinates to the frame's (`m`) or the ship's, at the same place of the world. */
function ponerseEn(m: boolean): void {
  if (!GIRA || m === enMarco) return;
  const a = giro();
  const q = m ? aMarco(body, a) : deMarco(body, a);
  body = { ...body, x: q.x, y: q.y, z: q.z };
  yaw += m ? -a : a;
  walk.facing += m ? -a : a;
  enMarco = m;
}
/** Back on her feet where she is (landed, or a route, a gate, a teleport moved her): the flight is over. */
function endFlight(): void {
  if (vuelo.flying) walk.facing = vuelo.facing;
  vuelo.stop();
  aterrizando = false;
  flyUp = flyDown = false;
  refreshPad();
}
let thirdPerson = settings.value.walkView === "tercera";
let clock = 0;
let days = 0;

type Mode =
  | { kind: "libre" }
  | { kind: "ruta"; pts: WayPoint[]; i: number; label: string; then?: () => void; still: number }
  | { kind: "ascensor"; lift: LiftDef; from: number; to: number; t: number; calling: boolean; then?: () => void }
  | { kind: "vuelo"; legs: Leg[]; i: number; t: number; to: IslandId }
  /** A post's challenge or a flight's program on the sheet, acted out at its place. */
  | { kind: "reto"; what: string }
  /** Flying by hand (reglas.md §3.6, «Manual»). */
  | { kind: "mano"; s: HandState; to: IslandId; from: IslandId }
  /** Flying by herself between two places of the hall (D42, T51: no carpets), round the spheres and through their doors. */
  | { kind: "volando"; r: Route; s: number; label: string; then: () => void; climb: number; ride?: ReturnType<typeof rutaVuelo> }
  /** Sleeping in her bed or eating at the table: her pose there for a while, then the clock moves on. */
  | { kind: "acto"; pose: string; t: number; seconds: number; label: string; at: { x: number; y: number; z: number; yaw: number; up?: { x: number; y: number; z: number } }; then: () => void; mover?: (t: number) => void; alParar?: () => void; dist?: number; mira?: { x: number; y: number; z: number } }
  /** A friendly duel with an insect in charge (T21; duelo-amistoso/domain/duelo.ts): she and it face to face. */
  | { kind: "duelo"; d: DueloAmistoso; e: Encargado; fig: EncargadoFigura; her: { x: number; y: number; z: number }; it: { x: number; y: number; z: number }; dodge: number; dodgeT: number; lunge: number; t: number; done: boolean }
  /** A friendly duel with any animal of the island or of the ship's water (reglas.md §6.7; src/duelos-fauna.ts). */
  | { kind: "duelo-fauna" };
let mode: Mode = { kind: "libre" };

// --- The door between the kingdom and the island (D112, T88; D156, T118: flying, with the whole pad) ----------------------
/** Where she last stood on a floor of the kingdom: «Volver al reino» from its void's floor brings her back there. */
let ultimoSuelo = { x: startPoint.x, y: startPoint.y, z: startPoint.z };
/** On the kingdom's void floor (the membrane, under every floor) without «Volar»: A takes her back up to where she was. */
const enElVacio = (): boolean => REINO_Z && !vuelo.flying && body.area === "reino:vacio" && !grimorio.vuela;
function volverAlReino(): void {
  const d = ultimoSuelo;
  mode = { kind: "libre" };
  fade();
  body = placeAt(worldAt(d.x, d.z, d.y), d.x, d.y + 0.05, d.z) ?? body;
  flyPadKey = "";
  say("De vuelta en el reino de las nubes", 3);
}
/**
 * At the door now (D156): the zone she would go to, if any. In the kingdom, under every floor (flying, falling or on its
 * void's floor); on the island, over everything there, flying. Free, with the pad: she may say no by flying on.
 */
function puertaAqui(): ZonaS3 | undefined {
  if (!ZONA || mode.kind !== "libre") return undefined;
  return puertaZona(ZONA, body.y, UMBRAL);
}
let puertaOfrecida = false;
/** The door's question (D112): a corner message and the orange button to answer (no modal at a door, reglas.md §1.2). */
function offerPuerta(): boolean {
  const z = puertaAqui();
  if (!z) {
    if (puertaOfrecida) {
      puertaOfrecida = false;
      RootMenu.interact(undefined);
      toastUntil = clock;
    }
    return false;
  }
  if (!puertaOfrecida) {
    puertaOfrecida = true;
    const q = PUERTA[ZONA!];
    RootMenu.interact({ icon: ICON.door, label: q.pregunta, word: q.boton, onClick: () => cambiarZona(z, z === "isla" ? "cayendo" : "subiendo") });
    say(REINO_Z ? `Bajo todos los pisos del reino. ${q.pregunta} Naranja: «${q.boton}» · o sigue volando (A sube)` : `Sobre todo lo de la isla. ${q.pregunta} Naranja: «${q.boton}» · o sigue volando (X baja)`, 600);
  }
  return true;
}
/**
 * Through the door (D110, D112): the game saved with her place in the other zone, and the page loaded again into it
 * (boot.ts `goThroughClouds`), with the loading screen between them: two scenes, no flight from one to the other.
 */
function cambiarZona(z: ZonaS3, como: LlegadaZona, punto?: string): void {
  if (leaving || !ZONA) return;
  zonaDestino = z;
  const p = byPoint.get(punto ?? LLEGADA[z]);
  saveNow("zona", p);
  // D156 (T118): through the door flying, she comes into the other zone over the same place (both keep the plan).
  const en = como !== "mapa" ? { x: body.x, z: body.z } : undefined;
  try {
    sessionStorage.setItem(ZONA_KEY, JSON.stringify({ slot, zona: z, como, ...(punto ? { punto } : {}), ...(en ? { en } : {}) }));
  } catch {
    /* private mode: the start screen's «Continuar» resumes it there */
  }
  leaving = true;
  RootMenu.interact(undefined);
  // A7: the cover of the zone she goes to, with its name, while the page loads again.
  showLoading("aereo", root, z);
  renderer.dispose();
  renderer.forceContextLoss();
  location.reload();
}
/** The zone the next save is in (the door's, as she goes through it). */
let zonaDestino: ZonaS3 | undefined = ZONA;
/** The zone a way point is in. */
const zonaDelPunto = (id: string): ZonaS3 | undefined => {
  const q = byPoint.get(id);
  if (!q || !ZONA) return undefined;
  const a = L.areas.find((x) => x.point === id);
  return (a && zonaArea.get(a.id)) || zonaDePunto(q, SUELO_ISLA);
};
const cabAt = new Map(L.lifts.map((l) => [l.id, 0]));

const island = (): IslandId => islandOf(L, body.area) ?? "entrenamiento";

// --- The HUD -------------------------------------------------------------------------------------------------------------
const ui = document.createElement("div");
ui.className = "room-ui s3-ui";
ui.innerHTML = `<div class="cab-where" aria-live="polite"></div><div class="cab-machine hidden" role="region" aria-label="Máquina"></div><div class="cab-toast" role="status"></div><div class="cab-fade"></div>`;
root.appendChild(ui);
const whereEl = ui.querySelector<HTMLElement>(".cab-where")!;
// The HUD corner: where-line and her needs, small words with no background (ui/corner-hud.ts, docs/design/hud.md).
cornerHud(whereEl);
/** Doménica's needs, as in sanctuary 1 (crew/domain/crew-member.ts): the campus services and the posts move them. */
const domenica = new CrewMember("Doménica", "domenica");
CornerHud.crew = () => domenica;
const card = ui.querySelector<HTMLElement>(".cab-machine")!;
const toast = ui.querySelector<HTMLElement>(".cab-toast")!;
const fadeEl = ui.querySelector<HTMLElement>(".cab-fade")!;
let toastUntil = 0;
function say(text: string, seconds = 4): void {
  toast.textContent = text;
  toast.classList.add("on");
  toastUntil = clock + seconds;
}
function fade(): void {
  fadeEl.classList.remove("go");
  void fadeEl.offsetWidth;
  fadeEl.classList.add("go");
}

// The journey bar: what she is doing by herself, the time left and «Parar» (reglas.md §3.3).
const bar = document.createElement("div");
bar.className = "journey-bar s3-bar hidden";
bar.setAttribute("role", "status");
bar.innerHTML = `<span class="jb-text"></span><button class="jb-stop" aria-label="Parar el viaje">Parar</button>`;
root.appendChild(bar);
const barText = bar.querySelector<HTMLElement>(".jb-text")!;
const barStop = bar.querySelector<HTMLButtonElement>(".jb-stop")!;
barStop.addEventListener("click", () => stop("Parada aquí: los mandos son tuyos"));

const walker = new Walker(root, { move: "s3-move room-move", look: "s3-look room-look", moveLabel: "Moverse" }, moveJoystick("santuario-aereo"));
walker.camera = camera;
walker.enabled = true;

const menu = new RootMenu(ui, "cab-menu", "Menú");
const viewBtn = menu.add({ className: "s3-view", icon: ICON.eye, label: `Vista: ${thirdPerson ? "3ª" : "1ª"} persona`, key: "V", order: 0, pad: true }, () => toggleView());
function toggleView(): void {
  thirdPerson = !thirdPerson;
  menu.relabel(viewBtn, `Vista: ${thirdPerson ? "3ª" : "1ª"} persona`, "V");
}
// No service repeats between islands: Tareas, Áreas and the carpets list the whole sanctuary, their gear only
// Viaje/Teletransporte (task-settings.ts `wholePlace`; Berón 2026-11-28).
wholePlace("Todo el santuario");
// D61 (T61): in the 2, the initiation's posts in the ship (the others are the 3's islands').
// T113 (D141): the same tasks the binding test checks (application/ligado-s23.ts).
const tasks = tareasDelNivel(L, NIVEL, inHall);

// --- Misiones: the initiation, the story of this sanctuary, in the mission guide (ui/mission-guide.ts) ---------------
// Berón 2026-11-28: «las tareas que son parte de la jornada y las misiones que son para avanzar en la historia, las
// misiones deben aprovechar el sistema y modal del microcosmos». The initiation's posts in their order, then the launch:
// a coloured plan of the islands with each post numbered, the list with «Ir», and the arrow and beam to the next one.
const missionsWindow = new GuideWindow(root, { window: "misiones", bodyClass: "in-missions" });
const POST_ICON: Record<number, string> = { 1: "📋", 2: "🩺", 3: "🏊", 4: "🫁", 5: "🌀", 6: "✈️", 7: "🤿", 8: "🕹️", 9: "🦾", 10: "🚀", 11: "☄️", 12: "🏕️", 13: "👩‍🚀" };
const machineOfTask = (t: Task) => (t.place.spot === "isla" ? L.machines.find((m) => m.point === (t.place as { point: string }).point) : undefined);
/** The step she is on: the first post not passed in the initiation's order, then the launch. */
function missionStep(): number {
  const i = tasks.findIndex((t) => t.id !== LAUNCH_TASK && !passed.has(Number(t.id.replace("s3-puesto-", ""))));
  return i < 0 ? tasks.length - 1 : i;
}
/**
 * The campus is a hall inside the mountain, built far off in the world (montana.ts HOLLOW): on the plan it is drawn
 * where the mountain stands, and from outside the arrow leads to the nearest gate (and from inside, out through one).
 */
const PEAK = { x: BIOME_ISLAND.centre.value.x + MOUNTAIN.value.peak.x, z: BIOME_ISLAND.centre.value.z + MOUNTAIN.value.peak.z };
const toPlan = (p: { x: number; z: number }) => (inHall(p.x, p.z) ? { x: p.x - HOLLOW.x + PEAK.x, z: p.z - HOLLOW.z + PEAK.z } : { x: p.x, z: p.z });
const rectToPlan = (r: { x0: number; x1: number; z0: number; z1: number }) => {
  const a = toPlan({ x: r.x0, z: r.z0 });
  const b = toPlan({ x: r.x1, z: r.z1 });
  return { x0: a.x, x1: b.x, z0: a.z, z1: b.z };
};
/** Where the arrow leads for a target: itself, or the nearest gate when it is on the other side of the mountain's wall. */
function wayTo(t: { x: number; z: number }): { x: number; z: number } {
  const inT = inHall(t.x, t.z);
  if (inT === inHall(body.x, body.z)) return t;
  const side = (g: (typeof L.hollow.gates)[number]) => (inT ? g.out : g.in);
  const g = [...L.hollow.gates].sort((a, b) => Math.hypot(side(a).x - body.x, side(a).z - body.z) - Math.hypot(side(b).x - body.x, side(b).z - body.z))[0];
  return g ? side(g) : t;
}
const s3Plan = (() => {
  // T108 (D136): the 2's guide draws only its ship (the sphere where the mountain stands on the plan), not the 3's islands.
  if (NIVEL === 2) {
    const r = NAVE.r;
    const box = planBox([{ x0: PEAK.x - r, x1: PEAK.x + r, z0: PEAK.z - r, z1: PEAK.z + r }]);
    const u = planUnit(box);
    return { box, ground: "#0b1830", svg: `<circle cx="${PEAK.x}" cy="${PEAK.z}" r="${r}" fill="#2f7f9a" stroke="#9fd8e8" stroke-width="${(2 * u).toFixed(1)}"/>${planLabel(PEAK.x, PEAK.z - r - 3 * u, "La nave de agua", u, "#fff")}` };
  }
  const box = planBox(L.islands.map((i) => rectToPlan(i.rect)));
  const u = planUnit(box);
  const COLOR: Record<string, string> = { entrenamiento: "#9fc27a", lanzadera: "#c9b48e", parque: "#7fae5a", muelle: "#b8a888", plataforma: "#a8a8a8", glaciar: "#eef7fb", bioma: "#6f9a4a" };
  const svg = L.islands.map((i) => ({ ...i, rect: rectToPlan(i.rect) })).map((i) => `${planRect(i.rect, COLOR[i.id] ?? "#9fc27a", `rx="${(6 * u).toFixed(1)}" stroke="#4a5a3a" stroke-width="${u.toFixed(1)}"`)}${planLabel((i.rect.x0 + i.rect.x1) / 2, i.rect.z0 - 3 * u, i.name, u, "#fff")}`).join("");
  return { box, ground: "#3f86a8", svg };
})();
/**
 * T74 (Berón 2026-12-11: «el botón de tareas debería estar entre los controles… dos modales, una que muestra las misiones
 * y otra que muestra la jornada (tareas)»): the pad's «+» Tareas opens this window in the view last seen; its toggle
 * switches between Misiones (the initiation, the story) and Jornada (her day: domain/jornada.ts). No task list in the
 * gear menu any more.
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
const JORNADA_ICON: Record<QueJornada, string> = { entrenamiento: "🧘", tareas: "📋", comida: "🍽️", clase: "🔥", libre: "🌙" };
const JORNADA_TEXT: Record<Exclude<QueJornada, "tareas">, string> = { entrenamiento: "Entrenamiento con la gente del día", comida: "Comida en el comedor", clase: "Clase de elementales sobre el mar", libre: "Libre: comer, descansar, volar o repasar" };
/** Her day (T74): each block in its hours; in a block of tasks, each post with someone on shift today, with «Ir». */
function openJornada(): void {
  vistaGuia = "jornada";
  const h = hour();
  const hoy = entrenadorasDelDia(dia());
  const filas: { step: GuideStep; go?: () => void }[] = [];
  const machineOf = (kind: string) => L.machines.find((m) => m.kind === kind && (NIVEL !== 2 || inHall(m.x, m.z)));
  for (const b of BLOQUES_JORNADA) {
    const st = estadoBloque(b, h);
    const horas = `${clockText(b.desde)}–${clockText(b.hasta)}`;
    if (b.que !== "tareas") {
      const m = b.que === "comida" ? machineOf("comedor") : b.que === "entrenamiento" ? machineOf("esterilla") : undefined;
      filas.push({ step: { icon: JORNADA_ICON[b.que], text: JORNADA_TEXT[b.que], detail: horas, at: m ? toPlan(m) : undefined, state: st, go: m ? "Ir" : "" }, go: m && (() => goTo(m.point, m.label, m.island as IslandId, "Tareas")) });
      continue;
    }
    const posts = puestosDeTurno(hoy, b.turno!).filter((n) => tasks.some((t) => t.id === `s3-puesto-${n}`));
    for (const n of posts) {
      const t = tasks.find((q) => q.id === `s3-puesto-${n}`)!;
      const m = machineOfTask(t);
      const enc = encargadosDelDia(dia()).filter((e) => e.shift[b.turno!] === n).map((e) => e.nombre);
      const gente = [...enc, ...hoy.filter((p) => p.shift[b.turno!] === n).map((p) => p.name)].join(" y ");
      filas.push({ step: { icon: POST_ICON[n] ?? "📋", text: t.title.replace(/^\d+\. /, ""), detail: `${horas}${gente ? ` · de turno: ${gente}` : ""}${passed.has(n) ? " · ✓ superado" : ""}`, at: m ? toPlan(m) : undefined, state: passed.has(n) && st !== "now" ? "done" : st, go: "Ir" }, go: () => goToTask(t) });
    }
  }
  missionsWindow.open({
    title: `Jornada · día ${dia() + 1} · ${clockText(h)}`,
    vistas: vistasGuia("jornada"),
    plan: s3Plan,
    steps: filas.map((f) => f.step),
    me: toPlan(enElMarco()),
    onGo: (i) => filas[i]?.go?.(),
  });
}
function openMissions(): void {
  vistaGuia = "misiones";
  const states = stepStates(tasks.length, missionStep(), new Set(tasks.flatMap((t, i) => (passed.has(Number(t.id.replace("s3-puesto-", ""))) ? [i] : []))));
  missionsWindow.open({
    title: `Misiones · la iniciación de Doménica · ${progresoInsectos(superados).texto}`,
    vistas: vistasGuia("misiones"),
    plan: s3Plan,
    steps: tasks.map((t, i) => {
      const m = machineOfTask(t);
      const post = Number(t.id.replace("s3-puesto-", ""));
      // D1: who directs it today (the posts rotate every day).
      const enc = t.id === LAUNCH_TASK ? "" : encargadosDelDia(dia()).filter((e) => e.shift.manana === post || e.shift.mediodia === post).map((e) => e.nombre).join(" y ");
      return { icon: t.id === LAUNCH_TASK ? "🛰️" : POST_ICON[post] ?? "•", text: t.title.replace(/^\d+\. /, ""), detail: m ? `${islandById.get(m.island)!.name} · ${m.label}${enc ? ` · encargados: ${enc}` : ""}` : undefined, at: m ? toPlan(m) : undefined, state: states[i]! };
    }),
    me: toPlan(enElMarco()),
    onGo: (i) => goToTask(tasks[i]!),
  });
}
menu.add({ className: "s3-missions", icon: ICON.tasks, label: "Tareas", key: "T", window: "misiones", order: 1, pad: true }, () => openTareas());
const missionArrow = new GuideArrow(ui);
const missionBeacon = new GuideBeacon(2);
marcoEscena.add(missionBeacon.root);
/** Each frame: the arrow and the beam to the next post (not inside the mountain, nor in a challenge or a flight). */
function guideMission(dt: number): void {
  const t = tasks[missionStep()];
  const m = t && machineOfTask(t);
  // D8: the post in her coordinates (aboard, the frame's); the beam is drawn in the frame (marcoEscena).
  const mc = m && alCuerpo(m);
  const show = m && mc && mode.kind === "libre" && Math.hypot(mc.x - body.x, mc.z - body.z) > 6 ? m : undefined;
  // The beam stands over the post where it is (in the hall or outside: the beacon is in both places' scene).
  const sb = show && (GIRA && !aBordo(show) ? aMarco(show, giro()) : show);
  missionBeacon.update(dt, sb && { x: sb.x, y: sb.y, z: sb.z });
  const post = t ? Number(t.id.replace("s3-puesto-", "")) : 0;
  const way = show && wayTo(show);
  missionArrow.point(body, way && alCuerpo({ y: show.y, ...way }), yaw, t?.id === LAUNCH_TASK ? "🛰️" : POST_ICON[post] ?? "");
}

/**
 * Áreas: every area of the sanctuary, every island (no island filter: wholePlace above), each with its building and
 * floor kept for its category chip. Built once. The campus's outside (the helipad, the gates' sills) is drawn on the map
 * just south of the hall, as it lies about the south gate: the hall is far off on the plan (another scene), the map shows
 * them as one place.
 */
let wholeMap: AreaMap | undefined;
/** T108 (D138): in the 2, what is behind a gate has its scene's chip («Planta nuclear», «Fondo de la fosa»). */
const CHIP_ESCENA = { planta: "Planta nuclear", fondo: "Fondo de la fosa" } as const;
function categoriaMapa(a: (typeof L.areas)[number]): string {
  const e = NIVEL === 2 ? escenaS2(a.id) : "nave";
  return e === "nave" ? s3AreaCategory(a) : CHIP_ESCENA[e];
}
/** A point of island `isl` on the map (the training island's outside is drawn by the hollow mountain's south gate). */
function mapPoint(c: { x: number; y: number; z: number }, isl: string): { x: number; y: number; z: number } {
  const sur = L.hollow.gates[0];
  return isl !== "entrenamiento" || !sur || inHall(c.x, c.z) ? c : { x: sur.in.x + (c.x - sur.out.x), y: c.y - sur.out.y, z: sur.in.z - 40 + (c.z - sur.out.z) };
}
function areaMap(): AreaMap {
  if (wholeMap) return wholeMap;
  const nodes: AreaNode[] = [];
  const byKind = new Map<string, { kind: string; label: string; options: { id: string; label: string }[] }>();
  for (const isl of L.islands) {
    // (D62: on the clouds, nothing of the hall: the bee's comb stays in it, with the 2.)
    // D118 (T93): none of the helipads, the carpets' dock nor the runway.
    // T108 (D136): only this sanctuary's own places (the 2: its ship and what is behind its gates; the 3: the rest).
    // T113 (D141): the Mapa the binding test checks (application/ligado-s23.ts mapaDelNivel).
    // H2 (Berón 2026-12-15): only the places of interest (floors, rooms with something to do, the creatures, the plant
    // and the trench floor; no trunks nor bare decks), each in the chip of what one does there.
    const areas = lugaresDelMapa(L, NIVEL, inHall).filter((a) => a.island === isl.id);
    // The island's hierarchy (domain/area-scope.ts): its buildings and their floors.
    const tree = s3AreaScopes(areas);
    for (const sc of tree.scopes) {
      const into = byKind.get(sc.kind) ?? byKind.set(sc.kind, { kind: sc.kind, label: sc.label, options: [] }).get(sc.kind)!;
      for (const o of sc.options) if (!into.options.some((x) => x.id === o.id)) into.options.push(o);
    }
    const onMap = (c: { x: number; y: number; z: number }) => mapPoint(c, isl.id);
    for (const a of areas) {
      const scope = tree.of(a.id);
      nodes.push({ id: a.id, label: a.label, desc: a.desc, goal: a.point, fixture: a.point, centre: onMap(a.centre), half: a.half, category: chipInteres(a.label), scope: { ...scope, isla: a.island, ...(ZONA ? { zona: zonaArea.get(a.id)! } : {}), ...(NIVEL === 2 ? { escena: escenaS2(a.id) } : {}) } });
    }
  }
  // D110 (T88): the two zones of the 3, each its entry («Ir» to the other loads it, through the door of the clouds).
  if (ZONA) {
    byKind.set("zona", { kind: "zona", label: "Zona", options: [{ id: "reino", label: "Reino de las nubes" }, { id: "isla", label: "La isla" }] });
    for (const z of ["reino", "isla"] as const) {
      const p = byPoint.get(LLEGADA[z])!;
      nodes.unshift({ id: `zona:${z}`, label: z === "reino" ? "Reino de las nubes (40 km)" : "La isla (bajo las nubes)", desc: z === "reino" ? `Los pisos y el nacimiento de la abeja a ~40 km, sobre el mar de nubes${ZONA === z ? " · aquí" : ": se llega volando en la isla por encima de todo y de la cumbre"}` : `La isla de Galápagos al nivel del mar, bajo la capa de nubes${ZONA === z ? " · aquí" : ": se llega volando en el reino por debajo de todos los pisos"}`, goal: LLEGADA[z], fixture: LLEGADA[z], centre: { x: p.x, y: p.y, z: p.z }, half: { x: 40, y: 10, z: 40 }, category: "Zona", scope: { zona: z } });
    }
  }
  for (const q of turismo?.sitios() ?? []) nodes.push({ id: q.id, label: q.label, desc: q.desc, goal: q.id, fixture: q.id, centre: { x: q.x, y: turismo!.ante(q.id)!.y, z: q.z }, half: { x: q.r, y: 2, z: q.r }, category: q.cat, scope: { isla: "entrenamiento", zona: ZONA! } });
  // T108 (D138): the 2's hierarchy starts with its three scenes: the ship, the nuclear plant and the trench floor.
  const scopes: AreaScope[] = [...(NIVEL === 2 ? [ESCENAS_S2] : []), ...byKind.values()];
  wholeMap = { vehicle: "entrenamiento", nodes, links: [], scopes };
  return wholeMap;
}
const destinosTele = destinosTeletransporte(L, NIVEL, inHall);
const islandOfArea = new Map<string, IslandId>([...L.areas.map((a) => [a.id, a.island] as [string, IslandId]), ["zona:reino", "entrenamiento"], ["zona:isla", "entrenamiento"]]);
const planosMapa = planosS23(L);
const retratos = new RetratosMiniatura();
const areasWindow = new AreasWindow(root, {
  here: () => island(),
  map: areaMap,
  // T117: behind a gate she is not in the ship's area she left.
  at: () => (compuertaHost.gate ? undefined : L.areas.find((a) => a.id === body.area)?.id),
  go: (n) => irAlNodo(n),
  // «Personajes» (Berón ronda 5). D153 (T116): everyone of this sanctuary's census (application/personajes.ts: the trainers,
  // the maestros, the emblem in both its forms, the plant's staff and the protector), where the scene has each now; one
  // it cannot place (in the other zone, behind a gate), at its place of the Map. In the 2, also the trainers in its ship.
  people: () => personasDelMapa(),
  goPerson: (id) => goToTrainer(id),
  // A5/A6: behind a gate, its guide on top of the Mapa (the plant's, the trench floor's): no buttons of its own.
  guia: () => compuertaHost.current?.guia?.(),
  // H7: each place's plan (application/planos-s23.ts) and each person's portrait.
  plano: (n) => planosMapa.get(n.id),
  retratos,
});
/** «Ir» to a node of the Mapa. */
function irAlNodo(n: AreaNode): void {
  siguiendo.parar();
  dejarDuelo();
  const parada = turismo?.ante(n.id);
  if (parada) {
    if (mode.kind === "vuelo") return say("Primero tiene que aterrizar");
    const b = placeAt(worldAt(parada.x, parada.z, parada.y), parada.x, parada.y, parada.z);
    if (!b) return;
    fade();
    endFlight();
    walk.moved();
    mode = { kind: "libre" };
    body = b;
    yaw = walk.facing = Math.atan2(-(parada.mira.x - b.x), -(parada.mira.z - b.z));
    pitch = 0;
    refreshPad();
    return say(n.label);
  }
  // T117 (D154): behind a gate, a place of the same scene is reached there; any other, back through the gate first.
  const abierta = compuertaHost.gate;
  if (abierta) {
    const r = irConCompuertaAbierta(n.id, abierta);
    if (r.en === "aqui" && compuertaHost.current?.ir?.(r.sitio)) return;
    compuertaHost.leave();
  }
  // T108 (D138): a place behind one of the 2's gates: to the gate, through it and on to the place.
  const t = NIVEL === 2 ? trasCompuerta(n.id) : undefined;
  if (t) return irTrasCompuerta(n.label, t);
  // Revisión O11: the dove's place is the dove, wherever she flies with her guardian (as «Personajes», O9).
  if (n.id === PALOMA_AREA && paloma) return goToTrainer(EMBLEMA_ISLA_S3);
  // O16: the guardians' places are the guardians, wherever they fly or swim now (and the bee's, the bee with hers).
  const g = n.id === DRAGON_AREA ? PROTECTOR_S3 : n.id === QUETZAL_AREA ? GUARDIAN_ISLA_S3 : n.id === KRAKEN_AREA ? PROTECTOR_S2 : n.id === PUPA_AREA ? EMBLEMA_ANIMAL_S3 : undefined;
  if (g && movilDe(g)) return goToTrainer(g);
  goTo(n.goal, n.label, islandOfArea.get(n.id) ?? island(), "el Mapa");
}
/** D153 (T116): the census of «Personajes» of this sanctuary (the bees born so far, in the 3). */
/** The escort of this place's guardian, if it is drawn here. */
const cortejoAqui = () => emblemaS2?.cortejo ?? cortejoAire;
const censoPersonajes = (): readonly PersonajeS23[] => (NIVEL === 2 ? censoS2() : censoS3(abeja?.abejas.map((a) => a.n) ?? []));
/** Where a trainer is now, as a row of «Personajes» (D1: an integrant like the insects, her post today; D7: teaching). */
function filaEntrenadora(q: ReturnType<typeof crowd.positions>[number]): PersonajeAhora {
  const t = trainerById(q.id);
  const hoy = entrenadoraDelDia(q.id, dia())!.shift;
  const turno = [hoy.manana, hoy.mediodia].filter((x): x is number => x !== undefined);
  const enClase = clase?.estado(dia()).personas.find((x) => x.id === q.id);
  return { desc: `Integrante · ${t.trade.split(":")[0]}${turno.length ? ` · hoy, puesto ${[...new Set(turno)].join(" y ")}` : ""}${enClase ? " · enseña los elementales sobre el mar" : q.flying ? " · volando" : q.there ? "" : " · de camino"}`, at: mapPoint(q, t.base) };
}
function personasDelMapa(): AreaPerson[] {
  const nodos = new Map(areaMap().nodes.map((n) => [n.id, n]));
  const aqui = (x: number, z: number) => inHall(x, z) === (NIVEL === 2);
  const trainers = crowd.positions();
  const ahora = (p: PersonajeS23): PersonajeAhora | undefined => {
    if (p.id.startsWith("insecto:")) {
      const h = biome.maestros.last.find((x) => x.id === p.registro);
      if (!h || !aqui(h.x, h.z)) return undefined;
      const e = encargadoById(h.id);
      const at = h.oculto && h.post !== undefined ? stages.get(h.post)?.trainer : undefined;
      // T64: the 2's maestros (the water creatures) are no encargados: their materia and what they do now.
      if (!e) return { desc: `${claseDe(p)} · ${maestroDef(h.id)?.materia ?? ""} · ahora: ${h.label.split(": ").slice(1).join(": ")}`, at: mapPoint(h, "entrenamiento") };
      return { desc: `${papelDe(encargadoDelDia(e.id, dia()) ?? e)} · ahora: ${h.label.split(": ").slice(1).join(": ")}${superados.has(e.id) ? " · ✓ superado" : ""}`, at: at ? mapPoint(at, "glaciar") : mapPoint(h, h.fuera ? "bioma" : "entrenamiento") };
    }
    const nodo = p.area ? nodos.get(p.area) : undefined;
    if (p.clase === "humano" && !p.area) {
      const q = trainers.find((r) => r.id === p.id);
      return q && aqui(q.x, q.z) ? filaEntrenadora(q) : undefined;
    }
    if (p.id === GUARDIAN_ISLA_S3) {
      if (!quetzal) return nodo && { desc: `${claseDe(p)} · en la isla, de ronda alrededor de las columnas de los molinos`, at: nodo.centre };
      return { desc: `${claseDe(p)} · ${quetzal.estado.label}`, at: mapPoint(quetzal.estado.en, "entrenamiento") };
    }
    // O9: the island's emblem, with its guardian (O1): where it is now.
    if (p.id === EMBLEMA_ISLA_S3 && paloma) return { desc: `${claseDe(p)} · con el Quetzalcoatlus: juega a su lado, junto a su cabeza, en su guardia`, at: mapPoint(paloma.f.root.position, "entrenamiento") };
    if (p.id === PROTECTOR_S3) {
      if (!dragon) return nodo && { desc: `${claseDe(p)} · en el reino, de ronda alrededor de las hélices de los molinos`, at: nodo.centre };
      return { desc: `${claseDe(p)} · ${dragon.estado.label}`, at: mapPoint(dragon.estado.en, "entrenamiento") };
    }
    if (p.id === PROTECTOR_S2 && emblemaS2) return { desc: `${claseDe(p)} · ${emblemaS2.krakenHace}, de ronda por toda la nave`, at: mapPoint(emblemaS2.last.krakenAt, "entrenamiento") };
    if (p.id === EMBLEMA_ANIMAL_S2 && emblemaS2) {
      const l = emblemaS2.last;
      // K2: from its birth it goes with the kraken, in its wake (while an egg grows, the one before, grown).
      if (l.conKraken) return { desc: `${claseDe(p)} · ${l.lugar === "vientre" ? "adulto" : (l.etapa ?? l.lugar)}, con el kraken: juega delante de su manto, en su guardia`, at: mapPoint(l.conKraken, "entrenamiento") };
      return { desc: `${claseDe(p)} · ${l.etapa ?? l.lugar}`, at: mapPoint(l.lugar === "vientre" ? (nodo?.centre ?? l.crabAt) : l.crabAt, "entrenamiento") };
    }
    const b = p.id.startsWith("abeja:") ? abeja?.dondeAbejas.find((q) => `abeja:${q.n}` === p.id) : undefined;
    if (b) return { desc: `${claseDe(p)} · hechicera del nivel 3, con el dragón: juega a su lado, junto a su cabeza`, at: mapPoint(b, "entrenamiento") };
    if (nodo) return { desc: `${claseDe(p)} · ${p.clase === "humano" ? "en su turno, tras la compuerta" : nodo.label}`, at: nodo.centre };
    return undefined;
  };
  const casa = (p: PersonajeS23) => {
    const n = (p.area && nodos.get(p.area)) || nodos.get(`zona:${ZONA ?? ""}`) || [...nodos.values()][0];
    return n ? n.centre : { x: 0, y: 0, z: 0 };
  };
  const filas = personajesDe(censoPersonajes(), ahora, casa);
  // The 2's guests: sanctuary 1's trainers who are in its ship now.
  const enCenso = new Set(censoPersonajes().map((p) => p.registro));
  const visitas = NIVEL === 2 ? trainers.filter((q) => aqui(q.x, q.z) && !enCenso.has(q.id)).map((q) => ({ id: q.id, name: trainerById(q.id).name, ...filaEntrenadora(q) })) : [];
  // The guardian's escort: with it, wherever it goes now.
  const cortejo = cortejoAqui();
  const insignias = cortejo ? companerasDe(cortejo.escenario).map((i) => ({ id: i.id, name: nombreEnMapa(i), desc: descEnMapa(i, cortejo.escenario === "nave" ? "el kraken" : cortejo.escenario === "isla" ? "la cabeza del Quetzalcoatlus" : "la cabeza del dragón"), at: mapPoint(cortejo.en(i.id)!, "entrenamiento"), category: CHIP_CRIATURAS, retrato: { tipo: "especie" as const, especies: [i.especie], nombre: i.nombre } })) : [];
  // The rest of our people (application/gente.ts), and the trainers whose workday has them in the other scene.
  const otros = gente.lista();
  const nombres = new Set(otros.map((p) => p.nombre));
  const gentes = otros.map((p): AreaPerson => ({ id: `persona:${p.nombre}`, name: nombreHumano(p.nombre), desc: `Integrante · ahora ${p.que}`, at: mapPoint(p, ZONA === "isla" ? "bioma" : "entrenamiento"), category: CHIP_HUMANOS, retrato: { tipo: "humano", nombre: p.nombre } }));
  return [...filas.filter((f) => !nombres.has(f.name)), ...gentes, ...jefesDelMapa(), ...insignias, ...visitas.filter((f) => !nombres.has(f.name))];
}
/** «Ir» to a trainer (the Mapa's «Personajes»): to the way point nearest to where she is now. */
/**
 * A1 (pendientes.md, Berón 2026-12-14 21:44): «Ir» to someone with teleport chosen: she appears in front of them, where
 * they are now (flying if there is no floor there), and keeps by them while they move until she moves the joystick.
 */
const siguiendo = new Seguimiento();
/** Revisión O11: how far from the middle of whom she follows she appears beyond `puntoJunto` (m): the dove is 256 m long. */
let juntoR = 0;
/** O16: whom she follows lives in the ship's (the world's) coordinates, not the turning frame (the kraken and its crab). */
let juntoMundo = false;
/** O16: the guardian's head of the emblem she goes to, if it is one: she appears on the emblem's far side from it. */
let juntoGuardian: (() => P3s | undefined) | undefined;
/** O16: a guardian's head now (its body's line ahead of its middle: domain/dragon.ts puntosDragon). */
const cabezaDe = (d: DragonVista | undefined) => (): P3s | undefined => (d ? { x: d.estado.en.x + d.estado.rumbo.x * 0.35 * d.ronda.largo, y: d.estado.en.y, z: d.estado.en.z + d.estado.rumbo.z * 0.35 * d.ronda.largo } : undefined);
function aparecerJunto(q: { x: number; y: number; z: number }): void {
  // T129 (A1 en vivo): `puntoJunto` da el rumbo del 1 (de +z hacia +x); aquí adelante es (−sin, −cos): mirándolo.
  // D8: the masters and the trainers live in the turning frame.
  ponerseEn(GIRA && !juntoMundo);
  // O16: by an emblem, on its far side from its guardian's head: looking at it, its guardian behind it, both in view.
  const g = juntoGuardian?.();
  const gd = g ? Math.hypot(q.x - g.x, q.z - g.z) : 0;
  const j = g && gd > 1 ? { x: q.x + ((q.x - g.x) / gd) * JUNTO_M, z: q.z + ((q.z - g.z) / gd) * JUNTO_M } : puntoJunto(q);
  const dj = Math.hypot(j.x - q.x, j.z - q.z) || 1;
  const x = q.x + ((j.x - q.x) * (dj + juntoR)) / dj;
  const z = q.z + ((j.z - q.z) * (dj + juntoR)) / dj;
  const mira = Math.atan2(-(q.x - x), -(q.z - z));
  const b = placeAt(worldAt(x, z, q.y), x, q.y, z);
  mode = { kind: "libre" };
  if (b && Math.abs(b.y - q.y) < 3) body = b;
  else {
    body = { ...body, x, y: q.y, z, motion: "gravedad" };
    grimorio.activarEstados([VOLAR.id], true);
    vuelo.takeOff(body, yaw);
  }
  // Facing them (forward (−sin, −cos), as the camera's and the walk's), level.
  yaw = mira;
  walk.facing = yaw;
}
function irAPersonaje(label: string, donde: () => { x: number; y: number; z: number } | undefined, punto: string | undefined, isla: IslandId, lejos = 0, mundo = false, guardian?: () => P3s | undefined): void {
  dejarDuelo();
  juntoR = lejos;
  juntoMundo = mundo;
  juntoGuardian = guardian;
  const q = donde();
  // O16 (Berón 2026-12-16 21:41: «se teletransporta cerca del personaje y lo SIGUE hasta que el jugador use el stick»):
  // «Personajes» always teleports to them, where they are now, and keeps with them (before, only with teleport chosen).
  if (q) {
    fade();
    aparecerJunto(q);
    pitch = 0;
    siguiendo.empezar(label, donde, dondeSigo());
    refreshPad();
    return say(`Junto ${`a ${label}`.replace(/^a El /, "al ").replace(/^a La /, "a la ")}: vas con él hasta que muevas el joystick`, 5);
  }
  if (punto) goTo(punto, label, isla, "el Mapa");
}
/** O16: where she is, in the coordinates of whom she follows. */
const dondeSigo = (): P3s => ({ ...body, ...(juntoMundo ? enElMundo() : enElMarco()) });
/**
 * A1, O16: each frame, with them while she does not move (the same gap, however fast they go); she leaves them by moving
 * the stick, which says so meanwhile (tasks/application/seguir.ts, shared with the 1 and the Sun).
 */
function frameSiguiendo(dt: number): void {
  if (siguiendo.activo) {
    const mv = walker.move();
    const p = siguiendo.frame(dt, mv.forward !== 0 || mv.right !== 0 || mode.kind !== "libre", dondeSigo());
    if (p?.en && !p.lejos) {
      ponerseEn(GIRA && !juntoMundo);
      body = { ...body, x: p.en.x, y: p.en.y, z: p.en.z };
    } else if (p?.lejos) {
      aparecerJunto(p.q);
      siguiendo.fijar(dondeSigo());
    }
  }
  walker.sigue(siguiendo.activo);
}
/**
 * O16 (Berón 2026-12-16 21:41: «en el Mapa seleccioné el emblema (la abeja) y me teletransportó al piso de la
 * Residencia»): the emblems and the guardians that move, where they are now (and how far beyond `puntoJunto` she
 * appears: out of their wings or arms), to go to them and with them; the emblem's row, its first living one.
 */
function movilDe(id: string): { label: string; donde: () => P3s | undefined; lejos: number; mundo?: boolean; guardian?: () => P3s | undefined } | undefined {
  const bee = (n?: number) => () => (n === undefined ? abeja?.dondeAbejas[0] : abeja?.dondeAbejas.find((r) => r.n === n));
  const persona = id.startsWith("persona:") ? id.slice(8) : undefined;
  if (persona && gente.en(persona)) return { label: nombreHumano(persona), donde: () => gente.en(persona), lejos: 0 };
  if (id === EMBLEMA_ANIMAL_S3 && abeja?.dondeAbejas.length) return { label: `La abeja n.º ${abeja.dondeAbejas[0]!.n}`, donde: bee(), lejos: 4 * PAREJAS[EMBLEMA_ANIMAL_S3]!.adulto, guardian: cabezaDe(dragon) };
  // (None born yet: by her sphere, where she grows; born, she goes with the dragon.)
  const cuna = abeja?.esferaCuna;
  if (id === EMBLEMA_ANIMAL_S3 && cuna && !abeja?.dondeAbejas.length) return { label: "La esfera de la abeja (aún no ha nacido; al nacer va con el dragón)", donde: () => cuna, lejos: cuna.r + 6 };
  if (id.startsWith("abeja:") && abeja?.dondeAbejas.some((r) => `abeja:${r.n}` === id)) return { label: `Abeja n.º ${id.slice(6)}`, donde: bee(Number(id.slice(6))), lejos: 4 * PAREJAS[EMBLEMA_ANIMAL_S3]!.adulto, guardian: cabezaDe(dragon) };
  const cortejo = cortejoAqui();
  if (cortejo?.en(id)) return { label: insigniaPorId(id)!.nombre, donde: () => cortejo.en(id), lejos: Math.max(4, 1.2 * cortejo.largoDe(id)), mundo: cortejo.escenario === "nave", ...(cortejo.escenario === "nave" ? {} : { guardian: cabezaDe(dragon ?? quetzal) }) };
  if (id === PROTECTOR_S3 && dragon) return { label: "El dragón", donde: () => dragon.estado.en, lejos: dragon.ronda.envergadura / 2 + 60 };
  if (id === GUARDIAN_ISLA_S3 && quetzal) return { label: "El Quetzalcoatlus", donde: () => quetzal.estado.en, lejos: quetzal.ronda.envergadura / 2 + 60 };
  if (id === PROTECTOR_S2 && emblemaS2) return { label: "El kraken", donde: () => emblemaS2.last.krakenAt, lejos: 600, mundo: true };
  if (id === EMBLEMA_ANIMAL_S2 && emblemaS2?.last.conKraken) return { label: "El cangrejo herradura", donde: () => emblemaS2.last.conKraken, lejos: 1.5 * PAREJAS[EMBLEMA_ANIMAL_S2]!.adulto, mundo: true };
  return undefined;
}
function goToTrainer(id: string): void {
  if (id.startsWith("jefe:")) return irAlJefe(id);
  const m = movilDe(id);
  if (m) {
    const q = m.donde();
    return irAPersonaje(m.label, m.donde, q && nearestPoint(L.graph, q)?.id, "entrenamiento", m.lejos, m.mundo, m.guardian);
  }
  // D153 (T116): the emblem, the protector, a bee or the plant's staff: to their place of the Mapa (the dragon's card…).
  const c = censoPersonajes().find((p) => p.id === id && p.area);
  // O9: the island's dove goes with the Quetzalcoatlus (O1): to where she is now, kept by her.
  if (id === EMBLEMA_ISLA_S3 && paloma) {
    // (Her body, not her figure's root, which goes under it by its gesture's lift: Revisión O11.)
    const at = () => ({ x: paloma.f.root.position.x, y: paloma.f.root.position.y + paloma.f.altura, z: paloma.f.root.position.z });
    const p = nearestPoint(L.graph, at());
    // (Outside her wings: 62–72 cm of wingspan for 33 cm of length, ×776: ~500 m.)
    irAPersonaje("La paloma bravía", at, p?.id, "entrenamiento", 1.5 * PAREJAS[EMBLEMA_ISLA_S3]!.adulto, false, cabezaDe(quetzal));
    return;
  }
  if (c?.area && !(c.id.startsWith("abeja:") && abeja?.dondeAbejas.some((q) => `abeja:${q.n}` === id))) {
    const n = areaMap().nodes.find((q) => q.id === c.area);
    if (n) return irAlNodo(n);
  }
  if (id.startsWith("abeja:")) {
    const q = abeja?.dondeAbejas.find((r) => `abeja:${r.n}` === id);
    const p = q && nearestPoint(L.graph, q);
    if (q) irAPersonaje(`Abeja n.º ${q.n}`, () => abeja?.dondeAbejas.find((r) => `abeja:${r.n}` === id), p?.id, "entrenamiento");
    return;
  }
  if (id.startsWith("insecto:")) {
    const h = biome.maestros.last.find((x) => x.id === id.slice(8));
    const at = h?.oculto && h.post !== undefined ? stages.get(h.post)?.trainer : h;
    const p = at && nearestPoint(L.graph, at);
    // D7: out of the mountain (its free time, the class over the sea), to the way point nearest it, on its island.
    const isla = h?.fuera ? (L.islands.find((i) => i.id === p?.id.split(":")[0])?.id ?? "bioma") : h?.oculto ? "glaciar" : "entrenamiento";
    if (h) irAPersonaje(nombreMaestro(h.id), () => { const x = biome.maestros.last.find((y) => y.id === h.id); return x?.oculto && x.post !== undefined ? stages.get(x.post)?.trainer : x; }, p?.id, isla);
    return;
  }
  const q = crowd.positions().find((r) => r.id === id);
  const p = q && nearestPoint(L.graph, q);
  if (!q || !p) return;
  const t = trainerById(id);
  irAPersonaje(t.name, () => crowd.positions().find((r) => r.id === id), p.id, t.base);
}
RootMenu.global({ className: "areas-btn", icon: ICON.areas, label: "Mapa", window: "areas", order: 2, pad: true }, () => areasWindow.open()).show(true);
const machinePanel = new MachinePanel(root);
const settingsPanel = new SettingsPanel(root);
settingsPanel.addRow({ id: "s3-inicio", label: "Pantalla de inicio", help: "Guarda la partida y vuelve a la pantalla de inicio para elegir otro santuario o partida («Continuar» la devuelve aquí)", value: () => "Ir", next: () => (saveNow("ocultar"), location.reload()) });
const nav = new IslandNavWindow(root);
nav.onFly = (to) => fly(to as IslandId);

// The challenges' sheet (the same as on board), the posts' stages and the trainers.
const duel = new DuelView(root);
// Sanctuary 3's challenges are drawn as compounds, like a magic wand (docs/design/retos-trazos.md).
const trace = new TraceView(root, duel);
const SHEET: SessionText = { title: "", progress: "Pasos", lives: "Intentos", order: "Ordena los pasos", submit: "Hacerlo", ok: "Paso hecho", bad: "Así no: inténtalo otra vez", sheet: true };
// D119 (T95): post 6 (the ship's water) only in the 2.
const stages = new Map<number, Stage>(STAGED_POSTS.flatMap((p) => { const st = stageFor(L, p); return st ? [[p, st] as const] : []; }));
const stage = new S3Stage([...stages.values()]);
marcoEscena.add(stage.root);
// The machines that move while a phase-5 post is acted (the centrifuge, the Il-76MDK, the simulators' screens).
const rigs = new S3Rigs(parts, stages, L.k);
marcoEscena.add(rigs.root);
// Phase 6: post 10's Electron and her own Falcon 9 (s3-launch.ts).
const padStage = launchStage(L);
const launch = new S3Launch(parts, L, stages.get(10), padStage);
marcoEscena.add(launch.root);
// D116 (T91): the launch pad is the kingdom's.
if (ISLA_Z) launch.pad?.removeFromParent();
// D144 (T109): and the Starship tower (D140), the kingdom's too: on the island only their columns from the sea show (s3-molinos.ts).
if (ISLA_Z) launch.root.getObjectByName("torre-starship")?.removeFromParent();
launch.painter = paintRendezvous;
// D119 (T95): post 6 in the 2, the spacewalk run in the ship's water (the ISS section and the safety divers).
const nblAgua = stages.get(6) ? new S2NblAgua(stages.get(6)!) : undefined;
if (nblAgua) marcoEscena.add(nblAgua.root);
stage.mounts = new Map([...rigs.mounts, ...launch.mounts, ...(nblAgua?.mounts ?? [])]);
stage.onCue = (c) => {
  rigs.cue(c);
  nblAgua?.cue(c);
  launch.cue(c);
};
rigs.painter = paintSimScreen;
// Post 8's simulators flown by hand (Dragon's docking, the LM's landing).
// (T91: the 3 has no simulators' rooms, the cuartel's are the 2's: there only the launch's rendezvous by hand, in her seat.)
const lmBlock = L.blocks.find((q) => q.look === "lm-maqueta");
const sims = new S3Simulators(root, marcoEscena, (stages.get(8) ?? padStage)!, lmBlock ? { x: (lmBlock.x0 + lmBlock.x1) / 2, y: 0, z: (lmBlock.z0 + lmBlock.z1) / 2 } : { x: 0, y: -9000, z: 0 });
/** The machine whose simulator she is flying (its sign comes back when she is done). */
let simAt = "";
sims.onSay = (t) => say(t, 6);
sims.onEnd = () => {
  if (simAt === "lanzamiento" && launchAt) {
    const m = launchAt;
    launchAt = undefined;
    simAt = "";
    if (sims.lastDockOk) return docked(m);
    return scrub(m, sims.lastDockOk === false ? "Contacto fuera de los límites del IDSS: la Dragon se aparta; el lanzamiento se repite desde la torre" : "Cita a mano sin terminar: el lanzamiento se repite desde la torre");
  }
  signsOff(simAt, false);
  mode = { kind: "libre" };
  cardKey = "";
};
/** The camera stick's turn round a moving machine's view. */
let rigTurn = 0;
const caption = document.createElement("div");
// T71 (D84): a challenge's step is a corner line too (`.hud-aviso`, ui/corner-hud.ts), never a card over the scene.
caption.className = "s3-caption hud-aviso hidden";
caption.setAttribute("role", "status");
root.appendChild(caption);
/** The board hour now (a new game starts at 9:00; one hour is one real minute). */
const hour = () => boardHour(days);
/** The day of the board clock (changes at midnight): the posts rotate every day (D1, application/rotacion.ts). */
const dia = () => diaDelReloj(days);
const passed = new Set<number>();
/** The giant insects she has surpassed (passed each one's exam at its post; T21, data/encargados.ts). */
const superados = new Set<string>();
// The biome's island: its living food chain and the census board (s3-biome.ts, docs/design/bioma-s3.md).
const biome = new S3Biome(outside, ui, L, GIRA ? sistema : inside);
// D110 (T88): the mountain, its flora and its fauna are the island's: not drawn in the kingdom.
if (REINO_Z) biome.view.root.visible = false;
for (const p of biome.points) byPoint.set(p.id, p);
biome.wire(openChallenge, say);
// The giant bee: her comb at the hall's middle and the bees born of it, sorceresses of level 3 and members (s3-abeja.ts, D34).
// D64 (T65): the giant insects are the air's: the bee lives in sanctuary 3, born of her cloud among the floors' clouds
// (drawn with the floors' life); in the 2 (the ship under the sea floor) she is no more.
const abeja = NIVEL === 2 ? undefined : new S3Abeja(NUBES ? inside : nave, ui, L);
abeja?.wire(openChallenge, say);
// T66 (D72): her birth's cinematic only when nothing else holds the screen (a challenge, flying by hand, a duel).
if (abeja) abeja.cineLibre = () => mode.kind !== "reto" && mode.kind !== "mano" && mode.kind !== "duelo" && mode.kind !== "duelo-fauna";
// O1 (below, once the dragon is): the bees in the dragon's wake, on its clock.
let relojDragon = 0;
// D135 (T104): the 3's protector, the dragon (s3-dragon.ts), at the anaconda's size, flies its round clear of all and rests
// gliding. D152 (T116): in the kingdom, round the molinos' rotors at their height (data/dragon.ts rondaDragon), computed
// from the molinos as built (D143's round on the island is gone). The camera sees out to it.
const dragon = REINO_Z && molinos?.molinos ? new DragonVista(rondaDragon(L, molinos.molinos)) : undefined;
if (dragon && abeja) abeja.guia = (i, largo) => poseDeBolas(enLaEstela(EMBLEMA_ANIMAL_S3, largo, i * (largo + MARGEN_APRENDIZ)).cuerpo(relojDragon));
if (dragon) {
  outside.add(dragon.root);
  const R = dragon.ronda;
  camera.far = Math.max(camera.far, R.radio + R.envergadura / 2 + R.ocupado.r + 800);
  camera.updateProjectionMatrix();
}
// The two final bosses of each scene, a man and a woman (jefes-escena.ts), by where she arrives, facing her: the kingdom's on
// its deck (data/jefes-reino.ts), the island's on the esplanade and the ship's on the gym's floor (data/jefes-llegada.ts). On
// the 3's Mapa, the other zone's too (their «Ir» crosses the door).
type EscenaJefes = "nave" | ZonaS3;
const SITIOS_JEFES: Partial<Record<EscenaJefes, readonly { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number }[]>> =
  NIVEL === 2 ? { nave: sitiosJefesLlegada(L, "nave") } : ZONA ? { reino: sitiosJefesReino(byPoint.get(LLEGADA.reino)!), isla: sitiosJefesLlegada(L, "isla") } : {};
const ESCENA_JEFES: EscenaJefes | undefined = NIVEL === 2 ? "nave" : ZONA;
/** The ground under one of them: the island's own, or their floor's. */
const sueloJefes = (x: number, z: number): number => (ISLA_Z ? SUELO_ISLA(x, z) : undefined) ?? SITIOS_JEFES[ESCENA_JEFES!]![0]!.y;
/** Who stands on their floor there. (The ship's, in the frame that turns with its spheres.) */
function pisaJefes(x: number, z: number): Body | undefined {
  const y = sueloJefes(x, z);
  const b = placeAt(NIVEL === 2 ? walkIndex.near(x, z, y) : worldAt(x, z, y), x, y, z);
  return b?.motion === "gravedad" && Math.abs(b.y - y) < 0.3 ? b : undefined;
}
const jefes = ESCENA_JEFES
  ? new JefesEscena({
      jefes: jefesDe(ESCENA_JEFES),
      sitio: (i) => SITIOS_JEFES[ESCENA_JEFES]![i]!,
      libre: (x, z) => !!pisaJefes(x, z),
      suelo: sueloJefes,
      say,
      // Freed, beasts on the Wendigo's bones, standing in their place.
      bestia: (j) => {
        const b = new Wendigo(j.alto.liberada / WENDIGO.altoM.value, undefined, () => ({ x: 0, z: 0, rumbo: 0 }), { vueloM: 0, zancadaS: ZANCADA_HEROE_S }, BESTIAS[j.id]);
        b.quieta = b.enTierra = true;
        return b;
      },
    })
  : undefined;
if (jefes) (NIVEL === 2 ? marcoEscena : outside).add(jefes.root);
/** Her, where they are. */
const anteJefes = (): P3s => (NIVEL === 2 ? enElMarco() : body);
/** The orange button by one of them: their freed form, or back to calm. */
function offerJefes(): boolean {
  const a = mode.kind === "libre" && !vuelo.flying && !duel.visible ? jefes?.aqui(anteJefes()) : undefined;
  if (!a) return false;
  RootMenu.interact({ icon: ICON.eye, label: a.label, word: a.word, onClick: a.run });
  return true;
}
/** Their rows of «Personajes», from both zones. */
function jefesDelMapa(): AreaPerson[] {
  const desc = new Map(jefes?.sitios().map((s) => [s.id, s.desc]));
  const donde: Record<EscenaJefes, string> = { reino: "en el reino de las nubes, en la cima de Ciencias", isla: "en la isla, en la explanada de la cara sur", nave: "en la nave, en el gimnasio" };
  return (Object.keys(SITIOS_JEFES) as EscenaJefes[]).flatMap((e) => jefesDe(e).map((j, i) => {
    const id = `jefe:${j.id}`;
    return { id, name: j.nombre, desc: desc.get(id) ?? `Jefe final, nivel 5 · ${donde[e]}`, at: mapPoint(SITIOS_JEFES[e]![i]!, e === "isla" ? "bioma" : "entrenamiento"), category: CHIP_CRIATURAS, retrato: { tipo: "imagen" as const, url: `${import.meta.env.BASE_URL}portada/guardian-${j.id}.webp`, nombre: j.nombre } };
  }));
}
/** «Ir» to one of them: in front of them, looking at them; from the other zone, through the door to where she arrives. */
function irAlJefe(id: string): void {
  if (mode.kind === "vuelo") return say("Primero tiene que aterrizar");
  const q = jefes?.anteEl(id);
  const b = q && pisaJefes(q.x, q.z);
  if (!q || !b) {
    const zona = areaMap().nodes.find((n) => n.id === `zona:${ZONA === "isla" ? "reino" : "isla"}`);
    return zona && irAlNodo(zona);
  }
  siguiendo.parar();
  dejarDuelo();
  fade();
  endFlight();
  walk.moved();
  ponerseEnSistemaDe(b);
  mode = { kind: "libre" };
  body = b;
  yaw = walk.facing = q.yaw;
  pitch = 0;
  refreshPad();
}
// B2 (D163): the island's guardian, the Quetzalcoatlus as it was (no dragon's features), at the protectors' size, flies
// round the island's molinos' columns under the clouds, over the birds (data/quetzalcoatlus.ts rondaQuetzal).
const quetzal = ISLA_Z && molinos?.molinos ? new DragonVista(rondaQuetzal(molinos.molinos), { morf: QUETZALCOATLUS, escala: ESCALA_QUETZAL, nombre: "quetzalcoatlus-guardian", boca: 0.04, escultura: ESCULTURA_QUETZAL, giros: GIROS_VUELO_QUETZAL }) : undefined;
// What each shows of its power: its aura, its bolts or its rings, and the ghosts of its zone (adapters/three/poder-guardian.ts).
const poderAire = dragon ? poderDeHuesos("dragon", dragon.root) : quetzal ? poderDeHuesos("quetzalcoatlus", quetzal.root) : undefined;
if (poderAire) outside.add(poderAire.root);
if (quetzal) {
  outside.add(quetzal.root);
  const R = quetzal.ronda;
  camera.far = Math.max(camera.far, R.radio + R.envergadura / 2 + R.ocupado.r + 800);
  camera.updateProjectionMatrix();
}
// The guardian's other five insignias, round its head (modules/insignias/application/cortejos.ts); the ship's go with the kraken (s2-emblema.ts).
const cortejoAire = dragon ? new CortejoVista("reino") : quetzal ? new CortejoVista("isla") : undefined;
if (cortejoAire) outside.add(cortejoAire.root);
// B1 (D163): the island's emblem, the rock dove, grown up at the emblems' scale (×776: 256 m). O1 (Berón 2026-12-16:
// «en la isla y reino de nubes tampoco he visto a los emblemas viajar junto al guardián»): it flies in the
// Quetzalcoatlus' wake, playing round it, on the same clock (fauna/application/guardias.ts `enLaEstela`, the wake the
// common test checks); its womb, the sphere on the cornice (T128, O3, below).
const paloma = (() => {
  if (!quetzal) return undefined;
  const f = new FiguraMorfologica(PALOMA_BRAVIA, { escala: ESCALA_EMBLEMA });
  f.root.name = "emblema-paloma-bravia";
  for (const m of f.mallas) m.castShadow = false;
  // B8: sculpted (data/morfologia/esculturas.ts): its plumage, the iridescent neck, the wing bars, red legs.
  const cuerpo = new CuerpoEsculpido(f, ESCULTURA_PALOMA);
  // O14: its face (fauna/domain/expresion.ts), at play while its guardian plays.
  const cara = caraDeFigura(f, { largoM: PALOMA_BRAVIA.largo.valor * ESCALA_EMBLEMA, escultura: ESCULTURA_PALOMA, mallas: [cuerpo.root], semilla: 1.1 });
  let caraT = 0;
  const animar = (t: number): void => {
    const p = poseDeBolas(enLaEstela(EMBLEMA_ISLA_S3).cuerpo(t));
    f.root.position.set(p.x, p.y, p.z);
    f.root.rotation.set(-p.cabeceo, p.rumbo, 0, "YXZ");
    f.animar("volar", t);
    // Revisión O11: the gesture lifts its body (the gallery's «volar»: 1,2 of its length over the ground); in its wake, the body is the point.
    f.root.position.y = p.y - f.altura;
    cuerpo.update();
    cara.update(t, emocionDeRonda(quetzal.estado.fase), Math.max(0, t - caraT));
    caraT = t;
  };
  animar(0);
  outside.add(f.root);
  return { f, cuerpo, animar };
})();
// T128 (B1): the dove's womb, the nest on a cornice of a basalt crag on the shore beside it, with its phases at ×776
// (s3-nido-paloma.ts; data/emblemas-segunda-parte.ts NIDO_PALOMA).
const nidoPaloma = (() => {
  const p = ISLA_Z ? byPoint.get(NIDO_PALOMA.punto) : undefined;
  if (!p) return undefined;
  const x = p.x + NIDO_PALOMA.dx;
  const z = p.z + NIDO_PALOMA.dz;
  // Its foot on the lowest ground under it (it is sunk, not floating).
  const h = NIDO_PALOMA.roca.ancho / 2;
  const ys = [[0, 0], [h, h], [-h, h], [h, -h], [-h, -h]].map(([a, b]) => SUELO_ISLA(x + a!, z + b!) ?? p.y);
  const n = new NidoPaloma(new THREE.Vector3(x, Math.max(0, Math.min(...ys)), z), Math.atan2(-NIDO_PALOMA.dx, -NIDO_PALOMA.dz));
  outside.add(n.root, n.libre);
  return n;
})();
// D121 (T94): the dragon of drones and its hangar are phase 2 (D135): kept, not flown (DRONES_EN_ESCENA).
const dragonDrones = REINO_Z && DRONES_EN_ESCENA ? new DragonDronesVista() : undefined;
if (dragonDrones) inside.add(dragonDrones.root);
// T21: the maestros are the posts' encargados; in their task blocks each goes to its post (application/maestros.ts).
biome.maestros.vida.puestoEn = sitioPuesto;
// T64 (D68): in the 2, the deep-sea fauna swims in the ship's water (application/fauna-abisal.ts); the maestros play with it.
// T72 (D86): its food chain lives with fauna's Ecosystem (hunts, flights, grazing), out of the bubbles of air.
// T101 (D129, D130): the 2's emblem, the horseshoe crab, grows in the black hole; its protector, the kraken (s2-emblema.ts).
const emblemaS2 = NIVEL === 2 ? new S2Emblema(inside, ui, L) : undefined;
// T120 (D158): and out (the emblem first: its kraken) of the kraken's body (its covering balls, s2-emblema.ts krakenBolas).
const faunaAbisal = NIVEL === 2 ? new S2FaunaAbisal(inside, L.hollow.recinto, () => emblemaS2?.aireConKraken(L.hollow.aire) ?? L.hollow.aire, Number(settings.value.animalsPerPerson)) : undefined;
if (emblemaS2) emblemaS2.cineLibre = () => mode.kind !== "reto" && mode.kind !== "mano" && mode.kind !== "duelo" && mode.kind !== "duelo-fauna";
/**
 * D8 (T131): a way in the turning frame (`delMarco`: aboard, hers; the masters', always) or in the ship's coordinates, bent
 * round the kraken where it is now (the ship's), back in its own coordinates.
 */
function esquivaKrakenDesde<T extends P3s>(pts: readonly T[], delMarco: boolean): P3s[] {
  if (!emblemaS2) return [...pts];
  const a = giro();
  if (!delMarco || a === 0) return emblemaS2.esquivaKraken(pts);
  return emblemaS2.esquivaKraken(pts.map((p) => deMarco(p, a))).map((p) => aMarco(p, a));
}
/** D1, D8: a point in her coordinates, out of the kraken's body (the ship's). */
function fueraDelKraken<T extends P3s>(p: T): T {
  if (!emblemaS2) return p;
  const a = giro();
  if (!enMarco || a === 0) return emblemaS2.fueraDelKraken(p);
  const w = deMarco(p, a);
  const f = emblemaS2.fueraDelKraken(w);
  return f === w ? p : { ...p, ...aMarco(f, a) };
}
// T120 (D158): the maestros' swims and flights go round the kraken's body (domain/kraken.ts esquivaKraken). D8: theirs are the frame's.
if (emblemaS2) {
  const vuelo = biome.maestros.vida.vuelo;
  biome.maestros.vida.vuelo = (a, b) => esquivaKrakenDesde(vuelo ? vuelo(a, b) : [a, b], GIRA);
}
// D103 (T80): the plant's console shows its live balance (O₂, water, kWh) when she stands at it (s2-consola-planta.ts).
const consolaS2 = NIVEL === 2 ? new S2ConsolaPlanta(ui, HOLLOW.x, HOLLOW.z) : undefined;
// D103 (T80): its census on the hall's board, as the 3's.
if (faunaAbisal) {
  biome.abisal = faunaAbisal.vida;
  faunaAbisal.vida.calendario = () => biome.mesNave();
}
// D7: out of the mountain they are insects: their free time outside and the class over the sea (application/maestros.ts Fuera).
// T64: in the 2, «outside» is the ship's water, out of the bubbles: there they are their water species (planFuera).
const marFuera = marDeMundo((x, z) => worldAt(x, z, 0), SEA_Y, inHall);
const fueraPlan = planFuera();
biome.maestros.vida.fuera = fueraPlan;
/**
 * What is out of the mountain for the maestros (D7), on the islands' coordinates: the gates (their mouth in the hall,
 * up over its dock, and outside before the mountain's face), places of the mountain to walk, the sky round its summit,
 * the ground, the mountain's animals (where they are now) and the class's place over the sea (the nearest to the south
 * gate where every element is safe: application/clase-elementales.ts).
 */
let animalesEn: { clock: number; list: readonly { x: number; y: number; z: number }[] } = { clock: -1, list: [] };
function planFuera(): Fuera & { readonly salidas: readonly { dentro: { x: number; y: number; z: number }; fuera: { x: number; y: number; z: number }; s?: number }[] } {
  if (NIVEL === 2) return planAgua();
  // D62: on the clouds no gates: they change shape in the air in front of each floor's cloud (its porch), in a moment.
  const salidas = NUBES
    ? L.hollow.esferas.map((e) => {
        const p = porche(e.burbuja);
        const o = e.burbuja.puerta.out;
        return { dentro: { ...p }, fuera: { x: p.x + o.x * 12, y: p.y + 6, z: p.z + o.z * 12 }, s: 0.4 };
      })
    : L.hollow.gates.map((g) => ({ dentro: { x: g.in.x, y: g.in.y + 25, z: g.in.z + 40 }, fuera: { x: g.out.x, y: g.out.y + 25, z: g.out.z - 45 } }));
  const C = BIOME_ISLAND.centre.value;
  const isl = L.islands.find((i) => i.id === "bioma")!.rect;
  const sitios: { x: number; y: number; z: number }[] = [];
  // Places of the mountain, from its foot to high up, spread over it (on land, out of its gates' way).
  for (let k = 0; sitios.length < 14 && k < 400; k++) {
    const a = k * 2.399963;
    const r = 120 + ((k * 53) % 520);
    const x = C.x + Math.sin(a) * r;
    const z = C.z + Math.cos(a) * r;
    if (x < isl.x0 || x > isl.x1 || z < isl.z0 || z > isl.z1 || marFuera.agua(x, z) !== undefined) continue;
    const y = marFuera.suelo(x, z);
    if (y < SEA_Y + 8 || salidas.some((g) => Math.hypot(g.fuera.x - x, g.fuera.z - z) < 60)) continue;
    sitios.push({ x, y, z });
  }
  const top = marFuera.suelo(PEAK.x, PEAK.z);
  const despegue = byPoint.get("entrenamiento:despegue");
  const sur = (NUBES ? despegue && { x: despegue.x, y: despegue.y + 25, z: despegue.z } : salidas[0]?.fuera) ?? { x: C.x, y: 0, z: C.z };
  return {
    salidas,
    sitios,
    cielo: { x: PEAK.x, y: Math.max(top * 0.6, 120), z: PEAK.z, r: 520 },
    suelo: (x, z) => marFuera.suelo(x, z),
    // The mountain's animals, once a frame (17 maestros ask).
    animales: () => {
      if (animalesEn.clock !== clock) animalesEn = { clock, list: biome.real.poses().filter((q) => !q.hidden) };
      return animalesEn.list;
    },
    ...(() => {
      const c = claseSobreElMar(sur, marFuera);
      return c ? { clase: c } : {};
    })(),
  };
}

/**
 * T64 (D64, D68): the 2's «outside» for its maestros, the water creatures: the ship's water out of the bubbles. They go
 * out by a floor-bubble's door (a moment: no tunnel) and, in the water before it, undo their human form; they swim round
 * the sphere (`cielo`), explore its bottom (`sitios`, `suelo`) or play with the deep-sea fauna (`animales`). No class
 * over the sea: the 2 has no sea above (D65).
 */
function planAgua(): Fuera & { readonly salidas: readonly { dentro: { x: number; y: number; z: number }; fuera: { x: number; y: number; z: number }; s?: number }[] } {
  const E = L.hollow.recinto;
  const salidas = L.hollow.esferas.map((e) => {
    const p = porche(e.burbuja);
    const o = e.burbuja.puerta.out;
    return { dentro: { ...p }, fuera: { x: p.x + o.x * 30, y: p.y, z: p.z + o.z * 30 }, s: 0.6 };
  });
  /** The sphere's bottom under (x, z): its wall, a little in. */
  const fondo = (x: number, z: number): number => E.c.y - Math.sqrt(Math.max(0, E.r * E.r - (x - E.c.x) ** 2 - (z - E.c.z) ** 2)) * 0.96;
  const sitios: { x: number; y: number; z: number }[] = [];
  for (let k = 0; sitios.length < 14 && k < 200; k++) {
    const a = k * 2.399963;
    const r = E.r * (0.15 + 0.5 * ((k * 0.37) % 1));
    const x = E.c.x + Math.sin(a) * r;
    const z = E.c.z + Math.cos(a) * r;
    sitios.push({ x, y: fondo(x, z), z });
  }
  return {
    salidas,
    sitios,
    cielo: { x: E.c.x, y: E.c.y - E.r * 0.35, z: E.c.z, r: E.r * 0.55 },
    suelo: fondo,
    animales: () => faunaAbisal?.poses() ?? [],
  };
}

/** A maestro's name for the Mapa and the spells (T64: in the 2 they are no insects in charge, so no Encargado). */
function nombreMaestro(id: string): string {
  const e = encargadoById(id);
  if (e) return Nombre(e);
  const d = maestroDef(id);
  return d ? `${d.nombre[0]!.toUpperCase()}${d.nombre.slice(1)}` : id;
}

// --- Going somewhere -------------------------------------------------------------------------------------------------
function stop(why?: string): void {
  if (mode.kind === "vuelo" || mode.kind === "volando") return;
  if (mode.kind === "ascensor" && !mode.calling) return;
  if (mode.kind === "acto") mode.alParar?.();
  mode = { kind: "libre" };
  if (why) say(why);
}

/** Put her at a point of the way graph at once (the teleport the player chose, or a landing). */
function placeAtPoint(id: string): boolean {
  const p = byPoint.get(id);
  if (!p) return false;
  // D8: a point aboard a sphere is the turning frame's; the rest (the gates, the lock, the water), the ship's.
  ponerseEnSistemaDe(p);
  const b = placeAt(worldAt(p.x, p.z, p.y), p.x, p.y, p.z);
  // T129 (D6 en vivo): en el agua delante de la compuerta de la planta (por «Ir» o al volver de ella), mirándola.
  if (id === PUNTO_COMPUERTA_PLANTA) {
    const cp = compuerta("compuerta-planta");
    const d = cp && dondeCompuerta({ x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r }, cp).dir;
    if (d) {
      yaw = Math.atan2(-d.x, -d.z);
      pitch = 0;
      walk.facing = yaw;
    }
  }
  if (b) {
    body = b;
    return true;
  }
  // A2 (Berón 2026-12-14: «he aparecido en el aire cayendo»): a place with nothing under it (one flown to) leaves her
  // flying there, never falling.
  body = { ...body, x: p.x, y: p.y, z: p.z, motion: "gravedad" };
  grimorio.activarEstados([VOLAR.id], true);
  vuelo.takeOff(body, yaw);
  return true;
}

/** Walk her by herself along the shortest way to a point of her island; `then` on arrival. */
function walkTo(target: string, label: string, then?: () => void): boolean {
  const from = nearestPoint(L.graph, body);
  const pts = from && shortestWay(L.graph, from.id, target);
  if (!pts) {
    say("Desde aquí no hay camino a pie");
    return false;
  }
  mode = { kind: "ruta", pts, i: 0, label, ...(then ? { then } : {}), still: 0 };
  return true;
}

/** «Ir» (tasks, Áreas): the whole way on foot by default; another island is flown to from its navigation machine. */
function goTo(point: string, label: string, to: IslandId, from: "Tareas" | "el Mapa", then?: () => void): void {
  // O16: going somewhere else (the Mapa, Tareas) ends following someone (or it would pull her back to them).
  siguiendo.parar();
  dejarDuelo();
  if (mode.kind === "vuelo") return say("Primero tiene que aterrizar");
  const there = byPoint.get(point);
  if (NIVEL === 2 && there && !inHall(there.x, there.z)) return say(`${label} está en el santuario 3 (las islas): el 2 es la nave`, 5);
  // D110 (T88): in the other zone of the 3, through the door (its scene is loaded; no flight reaches it).
  const otra = zonaDelPunto(point);
  if (ZONA && otra && otra !== ZONA) {
    say(`${label}: ${otra === "isla" ? "en la isla, bajo las nubes" : "en el reino de las nubes"}. Cruzando la capa de nubes…`, 4);
    return void window.setTimeout(() => cambiarZona(otra, "mapa", point), 600);
  }
  if (settings.value.taskTravel === "teletransporte") {
    mode = { kind: "libre" };
    fade();
    say(`Teletransporte (elegido en ${from})`);
    if (placeAtPoint(point)) then?.();
    return;
  }
  const here = island();
  const start = to !== here ? nearestPoint(L.graph, body) : undefined;
  if (start && shortestWay(L.graph, start.id, point)) return void walkTo(point, label, then);
  if (to !== here) {
    // A task on another island never makes a craft fly by itself (reglas.md §3.5): she walks to the navigation machine.
    const name = islandById.get(to)!.name;
    walkTo(islandById.get(here)!.nav, `Hacia la máquina de navegación`, () => say(`${label} está en ${name}: primero hay que volar allí desde la máquina de navegación (Panel › Abrir navegación)`, 7));
    return;
  }
  walkTo(point, label, then);
}

function goToTask(t: Task): void {
  if (t.place.spot !== "isla") return;
  if (t.id === LAUNCH_TASK) return goTo(t.place.point, t.title, t.place.vehicle as IslandId, "Tareas", () => say(`En la torre de acceso: Panel › «Empezar el lanzamiento»${passed.has(13) ? "" : " (antes, el traje: puesto 13)"}`, 6));
  const post = Number(t.id.replace("s3-puesto-", ""));
  goTo(t.place.point, t.title, t.place.vehicle as IslandId, "Tareas", () => say(READY_POSTS.includes(post) ? `En: ${t.title}. Panel › «Empezar el reto»` : `En: ${t.title}. ${IN_CONSTRUCTION}`, 6));
}

/** Ride a tree's lift from the stop she is at to another (the cab comes first if it is elsewhere). */
function ride(lift: LiftDef, from: number, to: number, then?: () => void): void {
  if (from === to) return void then?.();
  const at = cabAt.get(lift.id) ?? 0;
  mode = { kind: "ascensor", lift, from: at, to: from, t: 0, calling: at !== from, then: () => startRide(lift, from, to, then) };
  if (at === from) startRide(lift, from, to, then);
}
function startRide(lift: LiftDef, from: number, to: number, then?: () => void): void {
  cabAt.set(lift.id, from);
  mode = { kind: "ascensor", lift, from, to, t: 0, calling: false, ...(then ? { then } : {}) };
}

// --- Flying in the hall (D42, D43, T51): no carpets; everyone flies. Between two places one flies from (a floor's landing
// in its glass sphere, a tunnel's edge, a cedar's root) she flies by herself, in sight (no teleport), out and in by the
// spheres' doors and round them (domain/vuelo-esferas.ts), with her flying pose ---------------------------------------
/** Her ride when the way flies her (nuestro): the trainers' x6 of the spell's flight; T120: in the ship, at its scale. */
const VUELO_RUTA = rutaVuelo(1);
const VUELO_RUTA_NAVE = rutaVuelo(ESCALA_VUELO.factor);
/** «Servicios · piso 2», «Compuerta sur». */
const entradaName = (point: string) => {
  const e = L.hollow.entradas.find((q) => q.point === point);
  return !e ? point : e.building && !e.label.toLowerCase().includes(e.building.toLowerCase()) ? `${e.building} · ${e.label.toLowerCase()}` : e.label;
};
function flyBetween(desde: { x: number; y: number; z: number }, hasta: { x: number; y: number; z: number }, label: string, then: () => void): void {
  // D8: both ends (points of the way graph) in her coordinates: aboard, the turning frame's.
  const from = alCuerpo(desde);
  const to = alCuerpo(hasta);
  const camino = caminoDeVuelo(from, to, obstaculosVuelo(L), recintoVuelo(L));
  // T120 (D158): in the 2, round the kraken's body (in the ship's coordinates).
  const pts = (emblemaS2 ? esquivaKrakenDesde(camino, enMarco) : camino).map((p) => ({ x: p.x, y: p.y, z: p.z, fly: true }));
  mode = { kind: "volando", r: carpetPath(pts), s: 0, label, then, climb: 0, ride: inHall(from.x, from.z) || inHall(to.x, to.z) ? VUELO_RUTA_NAVE : VUELO_RUTA };
}
function frameVolando(dt: number, m: Extract<Mode, { kind: "volando" }>): void {
  // Like the trainers: speeding up and slowing down, slower at the turns (sanctuary 1's domain/motion.ts flightSpeed).
  const before = { x: body.x, y: body.y, z: body.z };
  m.s += flightSpeed(m.r, m.s, m.ride ?? VUELO_RUTA) * dt;
  const q = along(m.r, m.s);
  body = { ...body, x: q.x, y: q.y, z: q.z, motion: "gravedad" };
  const h = Math.hypot(q.x - before.x, q.z - before.z);
  if (h > 1e-3) walk.facing = Math.atan2(-(q.x - before.x), -(q.z - before.z));
  m.climb = Math.atan2(q.y - before.y, Math.max(h, 1e-3));
  walk.stride += h;
  if (!q.done) return;
  const e = m.r.points[m.r.points.length - 1]!;
  body = placeAt(worldAt(e.x, e.z, e.y), e.x, e.y + 0.05, e.z) ?? body;
  mode = { kind: "libre" };
  avatar.pose("stand");
  m.then();
}

/** No carpet stations in the hall (D42): only the gates' «Entrar» and «Salir» on the orange button. */
function offerCarpets(): boolean {
  return offerGate();
}

/**
 * The gates of the mountain (montana-hueca.md): at a gate's sill outside, the orange button «Entrar» takes her
 * through it to its dock in the hall; on the dock inside, «Salir» takes her out (a scene change: lightHollow).
 */
function offerGate(): boolean {
  // D61 (T61): the 2 is the ship alone (no gates out); the 3 has no ship (no «Entrar»; T62 takes the gates away).
  if (mode.kind !== "libre" || duel.visible || NIVEL === 2) return false;
  const sides: readonly ("fuera" | "dentro")[] = ["dentro"];
  for (const g of L.hollow.gates)
    for (const side of sides) {
      const p = g[side === "fuera" ? "out" : "in"];
      if (Math.hypot(body.x - p.x, body.z - p.z) > 5 || Math.abs(body.y - p.y) > 2) continue;
      RootMenu.interact({ icon: ICON.carpet, label: side === "fuera" ? `Entrar por la ${g.label.toLowerCase()}` : `Salir por la ${g.label.toLowerCase()}`, word: side === "fuera" ? "Entrar" : "Salir", onClick: () => passGate(g.id, side) });
      return true;
    }
  return false;
}
function passGate(id: string, from: "fuera" | "dentro"): void {
  const g = L.hollow.gates.find((q) => q.id === id);
  if (!g) return;
  const to = from === "fuera" ? g.in : g.out;
  placeAtPoint(to.point);
  yaw = from === "fuera" ? Math.PI : 0;
  mode = { kind: "libre" };
  say(from === "fuera" ? `Dentro de la montaña: ${g.label.toLowerCase()}` : `Fuera: ${g.label.toLowerCase()}`);
}

/** Sleep or eat at a campus machine: in the nearest bed or chair, for a few seconds of the scene. */
function startActo(m: MachineDef, kind: "cama" | "silla", pose: string, seconds: number, label: string, then: () => void): void {
  // D8: at a machine aboard a sphere, in the turning frame (the posts, their stages and the beds are its).
  ponerseEnSistemaDe(m);
  let best: { f: (typeof L.fixtures)[number]; d: number } | undefined;
  for (const f of L.fixtures) {
    if (f.kind !== kind || Math.abs(f.y - m.y) > 1) continue;
    const d = Math.hypot(f.x - m.x, f.z - m.z);
    if (d < 4 && (!best || d < best.d)) best = { f, d };
  }
  const f = best?.f;
  // On sanctuary 1's floors (a bunk of the aposentos, a chair at the table) the machine says where she lies or sits.
  const at = m.seat ? { ...m.seat } : f ? { x: f.x, y: f.y + (kind === "cama" ? f.h : 0), z: f.z, yaw: (f.rot * Math.PI) / 2 } : { x: body.x, y: body.y, z: body.z, yaw };
  fade();
  mode = { kind: "acto", pose, t: 0, seconds, label, at, then };
}
function frameActo(dt: number, m: Extract<Mode, { kind: "acto" }>): void {
  m.t += dt;
  m.mover?.(m.t);
  if (m.t < m.seconds) return;
  mode = { kind: "libre" };
  avatar.pose("stand");
  fade();
  m.then();
}

/**
 * D103 (T80): the 2's submarine takes her into the water lock and up the shaft to the moon pool of the lock-house on the
 * sea floor, and back (data/planta-s2.ts viajeEsclusa; drawn by s2-fondo.ts): seated in its dome, the route seen as it
 * goes (the gates opening, the water's change, the shaft's lamps and ladder, the lock-house).
 */
function startEsclusa(destino?: string): void {
  if (!fondoS2) return;
  // D8: the lock and its submarine are the ship's (fixed): her in its coordinates.
  ponerseEn(false);
  const E = { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r };
  const ride = (subir: boolean, then: () => void) => {
    const tramos = viajeEsclusa(E, subir);
    const seconds = tramos.reduce((a, q) => a + q.s, 0);
    const v0 = enViaje(tramos, 0);
    const seat = fondoS2.submarino(v0.k, false);
    // Seen from outside the submarine (its dome would fill the view), and if she stops it, back at its mooring.
    const m: Extract<Mode, { kind: "acto" }> = { kind: "acto", pose: "sit", t: 0, seconds, label: v0.label, at: { ...seat }, then, alParar: () => fondoS2.submarino(-ENTRADA_S2.submarinoDentro, false) };
    m.mover = (t) => {
      const v = enViaje(tramos, t);
      const s = fondoS2.submarino(v.k, /cambia el agua/.test(v.label));
      m.at = { x: s.x, y: s.y, z: s.z, yaw: s.yaw };
      m.label = v.label;
      // From under it, along the lock's axis, a little to its side.
      const c = enElPozo(E, v.k - 13);
      m.mira = { x: c.x + 3, y: c.y, z: c.z + 2 };
    };
    mode = m;
  };
  fade();
  // D124 (T96): no tunnel: past the outer gate, the trench's own scene (src/fondo-hadal.ts, through src/compuerta-host.ts).
  void compuertaHost.load(COMPUERTA_ARRIBA);
  const salto = settings.value.taskTravel === "teletransporte";
  ride(true, () => {
    say("Cruzando la compuerta…", 2);
    void compuertaHost.enter(COMPUERTA_ARRIBA, { destino, salto });
  });
}
/**
 * T105 (D137: «los hechizeros tienen hechizos para respirar bajo el agua y soportar la presión de las profundidades de modo
 * que debería poder ir directamente, también tienen el hechizo de hacer luz»): out through the upper gate swimming. The
 * deep's real dangers (magia/domain/abismo.ts) ask for «Abismo» and «Luz»: those she has not on are cast (and, if she does
 * not know them, the masters of the 2 teach them to her there); then the lock changes the water and the trench's scene
 * opens with her swimming (src/fondo-hadal.ts).
 */
function salirNadando(destino?: string): boolean {
  const faltan = faltanParaNadar(peligrosDelAgua({ profM: FONDO_MARINO.marM.value, aguaC: FONDO_MARINO.aguaFondoC }), (id) => grimorio.g.activo(id));
  const nuevos: string[] = faltan.filter((id) => !grimorio.g.conoce(id));
  const fallan = grimorio.activarEstados(faltan, true);
  // D10: with the Light, the masters of the 2 teach «Ecovisión» (seeing by echo), not cast: she turns it on if she wants.
  if (!fallan.length && !grimorio.g.conoce(ECOVISION.id)) {
    grimorio.g.aprender(ECOVISION.id);
    nuevos.push(ECOVISION.id);
  }
  if (fallan.length) {
    const h = grimorio.g.def(fallan[0]!)!;
    const por = grimorio.g.porQueNo(h.id);
    say(`Para salir nadando te falta «${h.nombre}»: ${por === "sin-energia" ? "no te queda energía mágica (espera un poco)" : por === "enfriandose" ? "se está enfriando" : "no lo sabes"}`, 4);
    return false;
  }
  fade();
  const nombres = (ids: readonly string[]) => ids.map((id) => `«${grimorio.g.def(id)?.nombre ?? id}»`).join(" y ");
  // T117 (D155): Abismo is passive (learnt, on for ever): only the active ones (the Light) are cast.
  const lanza = faltan.filter((id) => !grimorio.g.def(id)?.pasivo);
  say(`${nuevos.length ? `Los maestros del 2 te enseñan ${nombres(nuevos)}. ` : ""}${lanza.length ? `Lanzas ${nombres(lanza)}: ` : "Con «Abismo» (pasivo) y «Luz»: "}la esclusa se llena del agua del mar (${FONDO_MARINO.aguaFondoC.toLocaleString("es-ES")} °C, ~${Math.round(1 + FONDO_MARINO.marM.value / 10)} bar) y sales nadando…`, 4);
  void compuertaHost.enter(COMPUERTA_ARRIBA, { aNado: true, destino, salto: settings.value.taskTravel === "teletransporte" });
  return true;
}
/** D124 (T96): the upper gate's id (data/compuertas.ts). */
const COMPUERTA_ARRIBA = "compuerta-arriba";
/** T97 (D125): the nuclear plant's gate, and its place in the water in front of it (data/planta-s2.ts). */
const COMPUERTA_PLANTA_ID = "compuerta-planta";
/** T97: through the plant's gate: its lock fills, empties on the other side, and the plant's scene opens. */
function cruzarCompuertaPlanta(destino?: string): void {
  fade();
  say("La esclusa de la compuerta se cierra y se vacía…", 2);
  void compuertaHost.enter(COMPUERTA_PLANTA_ID, { destino, salto: settings.value.taskTravel === "teletransporte" });
}
/**
 * T108 (D138): «Ir» from the Mapa to a place behind a gate: to the gate (flying, or teleported if she chose it), through
 * it (the plant's lock; the upper gate swimming with «Abismo» and «Luz», or in the submarine if she cannot cast them) and,
 * in the scene behind it, on to the place.
 */
function irTrasCompuerta(label: string, t: { readonly compuerta: string; readonly sitio: string }): void {
  const planta = t.compuerta === COMPUERTA_PLANTA_ID;
  goTo(planta ? PUNTO_COMPUERTA_PLANTA : "autosustento:esclusa", label, "entrenamiento", "el Mapa", () => {
    if (planta) return cruzarCompuertaPlanta(t.sitio);
    if (!salirNadando(t.sitio)) startEsclusa(t.sitio);
  });
}
/**
 * D124 (T96): the gates' host. Through a gate, its scene (loaded apart) takes the frame; back through the same gate, the
 * submarine comes in through the lock to its mooring.
 */
/** A7: when the cover of the area behind a gate went up. */
let coverDesde = 0;
const compuertaHost = new CompuertaHost({
  root,
  renderer,
  camera,
  walker,
  openSettings: () => (settingsPanel.visible ? settingsPanel.close() : settingsPanel.open("Tras la compuerta, botón de inicio del mando")),
  // T97: the board clock and the machines' challenges (on the ship's sheet) for the scene behind the gate.
  hora: () => hour(),
  reto: (q, beat, done) => {
    const r = procedureReto(q);
    openChallenge(r.chore, beat, (ok) => done(ok, ok ? `${q.title}: superado. ${applyReward(domenica, r.reward)}` : `${q.title}: sin terminar`));
  },
  changed: (e) => {
    ui.style.display = e ? "none" : "";
    if (e) apartarNave();
  },
  // A7 (Berón 2026-12-15): the cover of the area behind the gate (the plant, the bottom) while its scene loads, a moment at least.
  cargando: (c) => {
    coverDesde = performance.now();
    showLoading("marino", root, DESTINOS_COMPUERTA_AREA[c.destino]);
  },
  cargado: () => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => doneLoading())), Math.max(0, 1200 - (performance.now() - coverDesde))),
  hechizosActivos: () => grimorio.g.activos.map((h) => ({ id: h.id, nombre: h.nombre, efecto: grimorio.efectoActivo(h.id) })),
  // T119 (D157): the scene behind the gate has the whole pad: the ship's, with its view and its gears.
  pad: GamePad,
  terceraPersona: () => thirdPerson,
  cambiarVista: () => toggleView(),
  get marchas() {
    return marchas;
  },
  // T117 (D154): and what the ship's pad shares: the spells, Misiones, the Mapa (inside, to the scene's places).
  naveMando: () => padSetup,
  padDuelo: (aplicar) => grimorio.padDuelo(aplicar),
  back: (c, aNado) => {
    GamePad.use(root, "santuario-3", padSetup);
    // T119: the gears she changed behind the gate go on with her, and the pad's moves are set again for her state.
    walk.gear = marchas.gear("suelo");
    walk.swimGear = marchas.gear("agua");
    flyPadKey = "";
    // T105: back swimming through the upper gate, in the ship's water under it (her spells stay on: she cancels them).
    if (aNado) {
      placeAtPoint("autosustento:esclusa");
      mode = { kind: "libre" };
      say(`De vuelta en la nave, nadando por la compuerta de arriba: «Abismo» es pasivo (siempre activo)${grimorio.g.activo("luz") ? "; tu «Luz» sigue encendida (apágala en los hechizos)" : ""}`, 5);
      return;
    }
    // T97: back from the nuclear plant, in the water in front of its gate.
    if (c.destino === "planta-nuclear") {
      placeAtPoint(PUNTO_COMPUERTA_PLANTA);
      mode = { kind: "libre" };
      say("De vuelta en la nave: la esclusa se ha llenado con el agua de la nave");
      return;
    }
    if (!fondoS2) return;
    const E = { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r };
    const tramos = viajeEsclusa(E, false);
    const seconds = tramos.reduce((a, q) => a + q.s, 0);
    const seat = fondoS2.submarino(tramos[0]!.desde, false);
    const m: Extract<Mode, { kind: "acto" }> = {
      kind: "acto",
      pose: "sit",
      t: 0,
      seconds,
      label: tramos[0]!.label,
      at: { ...seat },
      then: () => {
        fondoS2.submarino(tramos.at(-1)!.hasta, false);
        say("De vuelta en la nave: el submarino, en su amarre bajo la compuerta de arriba");
      },
      alParar: () => fondoS2.submarino(-ENTRADA_S2.submarinoDentro, false),
    };
    m.mover = (t) => {
      const v = enViaje(tramos, t);
      const s = fondoS2.submarino(v.k, /cambia el agua/.test(v.label));
      m.at = { x: s.x, y: s.y, z: s.z, yaw: s.yaw };
      m.label = v.label;
      const c = enElPozo(E, v.k - 13);
      m.mira = { x: c.x + 3, y: c.y, z: c.z + 2 };
    };
    mode = m;
  },
});

/**
 * The campus services' stage (Berón 2026-11-28: «he realizado el reto de dar una clase en el aula y no he visto la
 * animación, asegúrate que se encuadre la cámara»): the ships' and sanctuary 1's step player (StepShow, reto-focus.ts),
 * as at the biome's field table. She stands at the service facing it, the camera past her right shoulder in the band
 * the sheet leaves, and each step drawn is acted out with sanctuary 1's animation of that step
 * (application/animations.ts `stepAnimation`: its gesture or, by the step's verb, the step player's action).
 */
const serviceSteps = new StepShow();
marcoEscena.add(serviceSteps.root);

/** A campus service's challenge (data/campus.ts CAMPUS_RETOS), on the sheet like every other, acted out at the service. */
function startService(m: MachineDef): void {
  // D8: at a machine aboard a sphere, in the turning frame (the posts, their stages and the beds are its).
  ponerseEnSistemaDe(m);
  const q = m.reto ? retoDeServicio(m.reto) : undefined;
  if (!q) return;
  const r = procedureReto(q);
  mode = { kind: "reto", what: r.chore.id };
  focusReto(serviceSteps, camera, body, yaw, { x: m.x, y: m.y, z: m.z, sy: 1 });
  recepcionVida.empieza(m.reto!);
  // Its sign hangs over the service: hidden while it is acted, as at the posts.
  signsOff(m.id, true);
  openChallenge(
    r.chore,
    (index, part) => {
      const acts = stepAnimation(r, undefined, index).acts;
      const act = acts[part] ?? (part === 0 ? acts[0] : undefined);
      if (act) serviceSteps.play([act]);
    },
    (ok) => {
      serviceSteps.clear();
      signsOff(m.id, false);
      avatar.pose("stand");
      mode = { kind: "libre" };
      say(ok ? `${q.title}: superado. ${applyReward(domenica, r.reward)}` : `${q.title}: sin terminar`);
      recepcionVida.acaba(m.reto!, ok);
    },
  );
}

/** Fly to another island: walk to her pad, board, and fly each leg in sight (no teleport). */
function fly(to: IslandId): void {
  const here = island();
  const legs = planTrip(here, to, pads, crafts);
  if (!legs?.length) return say("No hay vuelo de aquí a esa isla");
  const pad = islandById.get(here)!.arrival;
  walkTo(pad, "Hacia el helipuerto", () => {
    if (flightMode() === "manual") return takeControls(here, to, legs[0]!.craft);
    // «Por reto»: the flight is programmed on the sheet, then the autopilot flies it in sight.
    const name = (id: string) => islandById.get(id as IslandId)!.name;
    const chore = flightChore(legs, crafts, name);
    mode = { kind: "reto", what: chore.id };
    showCraftOnPad(legs[0]!);
    openChallenge(chore, (b) => {
      if (b === 0) heliSpin = 1;
    }, (ok) => {
      heliSpin = 0;
      if (ok) {
        mode = { kind: "vuelo", legs, i: 0, t: 0, to };
        say("Programa correcto: despega el piloto automático");
      } else {
        heli.group.visible = rug.group.visible = false;
        mode = { kind: "libre" };
        say("Vuelo sin programar: sigue en el helipuerto");
      }
    });
  });
}

/** The craft waits on her pad while she programs it, the rotor starting once it is started. */
let heliSpin = 0;
function showCraftOnPad(leg: Leg): void {
  const craft = leg.craft === "helicoptero" ? heli : rug;
  heli.group.visible = leg.craft === "helicoptero";
  rug.group.visible = leg.craft === "alfombra";
  craft.group.position.set(leg.a.x, leg.a.y, leg.a.z);
  craft.group.rotation.y = Math.atan2(leg.b.x - leg.a.x, leg.b.z - leg.a.z);
}

/**
 * A chore on the sheet: `beat(index, part)` when a step (or, step by step, one block of an order) is answered right;
 * `done(ok)` when it closes.
 */
function openChallenge(chore: Chore, beat: (index: number, part: number) => void, done: (ok: boolean) => void): void {
  abrirRetoHoja({ duel, trace, sheet: SHEET }, chore, beat, done);
}

// --- The training posts' challenges (application/stations.ts) --------------------------------------------------------
/** Who gives post `post`'s challenge now: the trainer on shift there, if any (else the post waits for the next shift). */
const trainerOf = (post: number) => trainerFor(entrenadorasDelDia(dia()), post, hour());
/**
 * The next shift at a post: today's, or (past the last one) tomorrow's, with tomorrow's people (D1: the posts rotate at
 * midnight, application/rotacion.ts).
 */
function nextShiftAt(post: number): { at: number; id: string; dia: number } | undefined {
  const h = hour();
  const hoy = nextShift(entrenadorasDelDia(dia()), post, h);
  if (hoy && hoy.at < 24) return { ...hoy, dia: dia() };
  const man = nextShift(entrenadorasDelDia(dia() + 1), post, 0);
  return man && { at: man.at + 24, id: man.id, dia: dia() + 1 };
}
/** «Sin turno ahora: el siguiente empieza a las 12:00, con el escarabajo pelotero y Fausto». */
function pauseText(post: number): string {
  const next = nextShiftAt(post);
  const e = next && encargadoDe(post, (next.at % 24) + 1e-6, next.dia);
  const when = next ? `el siguiente empieza a las ${clockText(next.at)}${next.at >= 24 ? " de mañana" : ""}, con ${e ? `${e.nombre} y ${trainerById(next.id).name}` : trainerById(next.id).name}` : "nadie tiene turno aquí";
  return `Sin turno a las ${clockText(hour())}: ${when}. Mientras, puede comer, descansar o hacer otras tareas`;
}
let stageTrainer: string | undefined;

// --- The insects in charge of the posts (T21, data/encargados.ts; docs/design/santuario3-puestos.md «Encargados») ----
const sitios = new Map<string, SitioPuesto | undefined>();
/**
 * Where a post's insect in charge stands in its room at human size, where it flies in to shrink with its spell of size,
 * and its way in at human size (T23: application/sitio-puesto.ts, tested not to cross walls, doors or furniture).
 */
function sitioPuesto(post: number, quien?: string): SitioPuesto | undefined {
  const key = `${post}|${quien ?? ""}`;
  if (sitios.has(key)) return sitios.get(key);
  const st = stages.get(post);
  const r = st ? sitioDePuesto(L, st, quien) : undefined;
  sitios.set(key, r);
  return r;
}
const encargadoFigs = new Map<string, EncargadoFigura>();
/** The insect's figure for a challenge's stage, at human size; the hall's drawing of it waits meanwhile. */
function encargadoFig(e: Encargado, aparece: boolean): EncargadoFigura {
  let f = encargadoFigs.get(e.id);
  if (!f) {
    f = new EncargadoFigura(e.id, e.nombre);
    encargadoFigs.set(e.id, f);
    marcoEscena.add(f.rig);
  }
  f.rig.visible = true;
  if (aparece) f.aparece();
  biome.maestros.prestado = e.id;
  return f;
}
// --- The friendly duel (T21, Berón 16:30; docs/design/duelo-amistoso.md) -------------------------------------------
const dueloView = new DueloView(root);
/**
 * Her answers on the pad (reglas.md §5.1): defence while an attack comes, kindness between attacks. 2026-12-16 (Berón:
 * «los controles son globales… sin excepciones»): L and R are the gears here too, so Broma and Alabar went to ZL and ZR,
 * and «Premio» to the duel's screen, under its bars (ui/duelo-view.ts; key G).
 */
const DUELO_PAD: readonly { letter: "A" | "B" | "X" | "Y" | "ZL" | "ZR" | "left" | "right"; label: string; aria: string; key: string; a: Accion }[] = [
  { letter: "B", label: "Bloquear", aria: "Bloquear el golpe (los hechizos no se bloquean)", key: "KeyB", a: "bloquear" },
  { letter: "left", label: "Esquivar", aria: "Esquivar hacia la izquierda", key: "ArrowLeft", a: "esquivar-izquierda" },
  { letter: "right", label: "Esquivar", aria: "Esquivar hacia la derecha", key: "ArrowRight", a: "esquivar-derecha" },
  { letter: "A", label: "Recibir", aria: "Recibir el ataque a propósito, para que atine y no se frustre", key: "Space", a: "recibir" },
  { letter: "Y", label: "Caricia", aria: "Una caricia", key: "KeyE", a: "caricia" },
  { letter: "X", label: "Jugar", aria: "Jugar: moverle la mano para que la cace", key: "KeyC", a: "juego" },
  { letter: "ZL", label: "Broma", aria: "Una broma", key: "KeyQ", a: "broma" },
  { letter: "ZR", label: "Alabar", aria: "Alabarle y engrandecerle", key: "KeyR", a: "alabar" },
];
const HER_ANSWER: Readonly<Record<string, string>> = { bloquear: "brace", recibir: "reach", caricia: "reach-one", juego: "stand-hands", broma: "arms-up", alabar: "arms-up", premio: "reach-one" };
function startDuelo(m: MachineDef): void {
  // D8: at a machine aboard a sphere, in the turning frame (the posts, their stages and the beds are its).
  ponerseEnSistemaDe(m);
  const post = m.post!;
  // T64 (D64): the giant insects belong to the air: their friendly duels are the 3's; the 2 has no insects.
  if (NIVEL === 2) return say("Los insectos gigantes son del santuario 3: aquí, en el 2, no hay duelos con ellos", 5);
  const d0 = dueloEn(post, hour(), passed, superados, dia());
  if (d0.kind !== "listo") return say(dueloText(d0), 6);
  const who = trainerOf(post);
  if (!who || !crowd.atPost(who, post)) return say(`${who ? trainerById(who).name : "Quien dirige el puesto con el insecto"} viene de camino: el duelo, cuando llegue`, 4);
  const c = dueloDe(d0.e.id)!;
  const fig = encargadoFig(d0.e, !!sitioPuesto(post)?.fuera);
  // Face to face, 2,4 m apart, towards where it stands at its post.
  const sp = sitioPuesto(post)?.spot;
  let dx = sp ? sp.x - body.x : -Math.sin(yaw);
  let dz = sp ? sp.z - body.z : -Math.cos(yaw);
  const n = Math.hypot(dx, dz) || 1;
  dx /= n;
  dz /= n;
  const her = { x: body.x, y: body.y, z: body.z };
  const it = { x: body.x + dx * 2.4, y: body.y, z: body.z + dz * 2.4 };
  fig.rig.position.set(it.x, it.y, it.z);
  fig.rig.rotation.set(0, Math.atan2(-dx, -dz), 0);
  fig.hace("tadasana");
  mode = { kind: "duelo", d: new DueloAmistoso(c), e: d0.e, fig, her, it, dodge: 0, dodgeT: 0, lunge: 0, t: 0, done: false };
  // The camera side on to the two of them.
  yaw = Math.atan2(dx, dz) + Math.PI / 2;
  pitch = -0.12;
  dueloView.open();
  dueloView.onSalir = () => endDuelo("Duelo dejado: se puede volver a retar cuando quieras");
  dueloView.onFin = () => endDuelo();
  dueloView.onPremio = () => duelAct("premio");
  dueloView.onFoco = undefined;
  GamePad.use(root, "duelo-amistoso", {
    zoom: (dir) => walker.holdZoom(dir),
    // The global controls (Berón 2026-12-16: «los controles son globales… sin excepciones»): the sanctuary's Tareas, Mapa
    // and settings on top of the duel («Ir» leaves it first: `dejarDuelo`); the Vista, the camera to the other side.
    plus: { label: "Tareas", open: () => openTareas() },
    areas: () => areasWindow.open(),
    home: () => padSetup.home?.(),
    view: () => void (yaw += Math.PI),
    moves: [
      ...DUELO_PAD.map((b) => ({ letter: b.letter, label: b.label, aria: b.aria, key: b.key, run: (on: boolean) => on && duelAct(b.a) })),
      // The sanctuary's gears on L and R (ui/gear-pad.ts), the same as on its own pad.
      ...gearMoves((dir) => shiftGear(dir)),
    ],
    // T31: her spells play too (magia/domain/efectos.ts EfectoDuelo), paid with her magic energy.
    grimorio: grimorio.padDuelo((ef, h) => duelSpell(ef, h.nombre)),
  });
  muestraMarchas();
}
/** «Ir» (the Mapa, Tareas) during a friendly duel: it ends first, cleanly, as when she leaves it with its ×. */
function dejarDuelo(): void {
  if (mode.kind === "duelo") endDuelo("Duelo dejado: se puede volver a retar cuando quieras");
  duelosFauna?.dejar();
}
/** T31: a spell in the duel (duelo-amistoso/domain/duelo.ts `hechizo`): its effect, and her dodge if it dodged for her. */
function duelSpell(ef: EfectoDuelo, nombre: string): void {
  if (mode.kind !== "duelo" || mode.done) return;
  const had = mode.d.ataque;
  mode.d.hechizo(ef, nombre);
  if (had && mode.d.ultimo?.como === "esquivado") {
    mode.dodge = had.def.lado === "izquierda" ? 1 : -1;
    mode.dodgeT = 0.7;
    avatar.pose("lunge");
    duelHit(mode, "esquivado");
  } else avatar.pose("arms-up");
  if (mode.d.resultado) duelOver(mode);
}
function duelAct(a: Accion): void {
  if (mode.kind !== "duelo" || mode.done) return;
  const r = mode.d.actuar(a);
  if (r.como === "esquivado" || (a.startsWith("esquivar") && r.como === "golpe")) {
    mode.dodge = a === "esquivar-izquierda" ? -1 : 1;
    mode.dodgeT = 0.7;
    avatar.pose("lunge");
  } else if (HER_ANSWER[a] && r.como !== "ahora-no" && r.como !== "sin-ataque") avatar.pose(HER_ANSWER[a]!);
  if (r.ataque) duelHit(mode, r.como);
  if (mode.d.resultado) duelOver(mode);
}
/** An attack resolved: it lunges in; if it hits, she staggers. */
function duelHit(m: Extract<Mode, { kind: "duelo" }>, como: string): void {
  m.lunge = 0.5;
  m.fig.hace(como === "bloqueado" || como === "esquivado" ? "tadasana" : "senalar");
  if (como === "golpe" || como === "sin-respuesta") avatar.pose("sit-dizzy");
}
function duelOver(m: Extract<Mode, { kind: "duelo" }>): void {
  if (m.done) return;
  m.done = true;
  const r = m.d.resultado!;
  let text = "";
  if (r === "vinculada") {
    superados.add(m.e.id);
    // Her spell into the grimorio (T23): it shows on the pad's spells.
    grimorio.aprender(m.e.hechizo.id);
    GamePad.refreshGrimorio();
    autoSave.mark("reto");
    const pr = progresoInsectos(superados);
    text = `${Nombre(m.e)} queda satisfecho y vinculado: te enseña su hechizo «${m.e.hechizo.nombre}» (${m.e.hechizo.efecto}). ${pr.texto}${pr.abierto ? ". ¡Se abre el santuario 4!" : ""}`;
    m.fig.hace("tadasana");
  } else if (r === "cansada") text = `${Nombre(m.e)} descargó su tensión pero sin vincularse: la próxima vez, más caricias, juegos, alabanzas y premios`;
  else if (r === "agotada") text = `${Nombre(m.e)} te ha agotado: descansa y vuelve a jugar`;
  else text = `${Nombre(m.e)} se frustró y se va: déjale atinar alguna vez (A, recibir) y alábale`;
  dueloView.acabar(r, text);
}
function endDuelo(text?: string): void {
  if (mode.kind !== "duelo") return;
  mode.fig.rig.visible = false;
  biome.maestros.prestado = undefined;
  dueloView.close();
  mode = { kind: "libre" };
  cardKey = "";
  avatar.pose("stand");
  GamePad.use(root, "santuario-3", padSetup);
  flyPadKey = "";
  refreshPad();
  if (text) say(text, 4);
}
/** Each frame of the duel: its clock, the attack it winds up and her dodge, the two of them face to face. */
function frameDuelo(dt: number, m: Extract<Mode, { kind: "duelo" }>): void {
  m.t += dt;
  if (!m.done) {
    for (const ev of m.d.tick(dt)) {
      if (ev.tipo === "aviso") m.fig.hace((ev.ataque.gesto ?? "senalar") as Parameters<EncargadoFigura["hace"]>[0]);
      else if (ev.tipo === "resuelto") duelHit(m, ev.r.como);
    }
    if (m.d.resultado) duelOver(m);
  }
  m.dodgeT = Math.max(0, m.dodgeT - dt);
  m.lunge = Math.max(0, m.lunge - dt);
  const dx = m.it.x - m.her.x;
  const dz = m.it.z - m.her.z;
  const n = Math.hypot(dx, dz) || 1;
  // Her dodge: a step to the side and back.
  const side = m.dodge * Math.sin((Math.PI * m.dodgeT) / 0.7) * 0.8;
  rig.position.set(m.her.x + (dz / n) * side * -1, m.her.y, m.her.z + (dx / n) * side);
  rig.rotation.set(0, Math.atan2(dx, dz), 0);
  // It lunges at her as the attack lands, and steps back.
  const at = m.d.ataque;
  const wind = at ? Math.max(0, 1 - at.queda / 0.35) : 0;
  const reach = Math.max(wind, Math.sin((Math.PI * m.lunge) / 0.5)) * 1.1;
  m.fig.rig.position.set(m.it.x - (dx / n) * reach, m.it.y, m.it.z - (dz / n) * reach);
  m.fig.update(dt);
  avatar.update(dt);
  if (!m.done) dueloView.pintar(m.e.nombre, m.d.estado, m.d.criatura.tension, m.d.umbral, m.d.ataque, m.d.ultimo);
}

/**
 * Every animal can be challenged (reglas.md §6.7): on the island, Galápagos's; in the ship, the abyssal ones of its
 * water, swimming. (The kingdom's only ones are its insects in charge, above.)
 */
const faunaRetable = ISLA_Z
  ? new FaunaEnLista(
      () => biome.real.retables().map((a) => ({ ...a, medio: ROUTINES[a.especie]?.how === "vuela" ? "aire" : "tierra", una: /^(Tortuga|Iguana|Lagartija|Fragata)/.test(a.nombre) })),
      () => REAL_BIOME.species.flatMap((s) => (s.kind === "animal" && !s.visitor ? [s.id] : [])),
    )
  : faunaAbisal
    ? new FaunaEnLista(
        () => faunaAbisal.last.map((q) => ({ id: q.id, especie: q.especie, ...deNombre(ESPECIES_S2.find((e) => e.id === q.especie)!.nombre), medio: "agua", grupo: q.especie, cria: q.talla < 0.6, largo: morfologia(q.especie)!.largo.valor * escalaS2(q.especie) * q.talla, x: q.x, y: q.y, z: q.z })),
        () => ESPECIES_S2.map((e) => e.id),
      )
    : undefined;
if (faunaRetable && ISLA_Z) biome.ocultos = () => faunaRetable.ocultos;
if (faunaRetable && faunaAbisal) faunaAbisal.ocultos = () => faunaRetable.ocultos;
const esferaAgua = L.hollow.recinto;
const lugarDuelo: LugarDuelo = {
  get scene() {
    return rig.parent!;
  },
  paisaje: scene,
  rig,
  avatar,
  ella: () => ({ x: body.x, y: body.y, z: body.z, nada: body.motion === "agua", bucea: body.motion === "agua", volando: vuelo.flying }),
  suelo: (x, z) => {
    if (ISLA_Z) return esferaAgua.suelo?.(x, z);
    const d2 = esferaAgua.r ** 2 - (x - esferaAgua.c.x) ** 2 - (z - esferaAgua.c.z) ** 2;
    return d2 > 0 ? esferaAgua.c.y - Math.sqrt(d2) : undefined;
  },
  agua: (x, z) => {
    if (ISLA_Z) return undefined;
    const d2 = esferaAgua.r ** 2 - (x - esferaAgua.c.x) ** 2 - (z - esferaAgua.c.z) ** 2;
    return d2 > 0 ? esferaAgua.c.y + Math.sqrt(d2) : undefined;
  },
  pon: (q) => {
    endFlight();
    body = { ...body, x: q.x, y: q.y, z: q.z, motion: q.nada ? "agua" : "gravedad" };
    walk.moved();
  },
  toma: (en) => {
    mode = en ? { kind: "duelo-fauna" } : { kind: "libre" };
    rig.rotation.set(0, 0, 0);
  },
};
const duelosFauna = faunaRetable
  ? new DuelosFauna(root, { fauna: faunaRetable }, lugarDuelo, {
      say,
      zoom: (dir) => walker.holdZoom(dir),
      backToPad: () => {
        cardKey = "";
        GamePad.use(root, "santuario-3", padSetup);
        flyPadKey = "";
        refreshPad();
      },
      grimorio: (aplicar) => grimorio.padDuelo(aplicar),
      globales: { plus: { label: "Tareas", open: () => openTareas() }, areas: () => areasWindow.open(), home: () => padSetup.home?.(), marcha: (dir) => shiftGear(dir), muestraMarchas: () => muestraMarchas() },
    })
  : undefined;
if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba")) (window as unknown as { codeshipDuelos: unknown }).codeshipDuelos = duelosFauna;
let retoFaunaOfrecido = "";
let retoFauna: ReturnType<DuelosFauna["aqui"]>;
/** The orange button near an animal, when nothing else is at hand. */
function offerDueloFauna(dt: number, libre: boolean): boolean {
  // (Aboard the ship's spheres there are none: they are in the water outside.)
  const a = libre && !enMarco && mode.kind === "libre" && !duel.visible && !near ? duelosFauna?.aqui(dt) : undefined;
  retoFauna = a;
  const k = a?.label ?? "";
  if (k !== retoFaunaOfrecido) {
    retoFaunaOfrecido = k;
    RootMenu.interact(a ? { icon: a.icon ?? "", label: a.label, word: a.word, onClick: () => retoFauna?.run() } : undefined);
  }
  return !!a;
}

/** What the card says of the friendly duel at a post now. */
function dueloText(d: ReturnType<typeof dueloEn>): string {
  switch (d.kind) {
    case "sin-turno":
      return "Sin encargado de turno: el duelo espera a su turno";
    case "en-otro":
      return `${Nombre({ nombre: aNombre(d.e) })} se le reta en el puesto ${d.post}`;
    case "entrena-antes":
      return `${Nombre(d.e)} aceptará tu duelo amistoso cuando superes el reto de este puesto`;
    case "superado":
      return `✓ Superaste ${aNombre(d.e)}: su hechizo «${d.e.hechizo.nombre}» (${d.e.hechizo.efecto})`;
    case "listo":
      return `${Nombre(d.e)} acepta tu duelo amistoso: si queda satisfecho y vinculado, te enseña su hechizo «${d.e.hechizo.nombre}»`;
  }
  return "";
}

function startPost(m: MachineDef): void {
  // D8: at a machine aboard a sphere, in the turning frame (the posts, their stages and the beds are its).
  ponerseEnSistemaDe(m);
  const post = m.post!;
  const st = stationFor(post);
  const where = stages.get(post);
  if (!st || !where) return say(IN_CONSTRUCTION);
  // The suit-up is the first step of her launch day: every other post first (docs/design/santuario3-lanzamiento.md).
  const lejos = otroSantuario(post);
  if (lejos) return say(lejos, 6);
  // The suit-up is the launch day's first step: with the permit, given in the 2's cuartel (D119, T95).
  if (post === 13 && !tengoPermiso()) return say(SIN_PERMISO, 7);
  const who = trainerOf(post);
  if (!who) return say(pauseText(post), 6);
  const t = trainerById(who);
  if (!crowd.atPost(who, post)) return say(`${t.name}, de turno, viene de camino y prepara la sala: llega en ${duration(crowd.etaS(who))}`, 5);
  const e = encargadoDe(post, hour(), dia());
  mode = { kind: "reto", what: st.chore.id };
  stageTrainer = who;
  const helper = crowd.lend(who, true);
  // The insect in charge gives the challenge (T21); the human on shift helps (she runs the machines).
  const insect = e ? encargadoFig(e, !!sitioPuesto(post)?.fuera) : undefined;
  stage.open(where, { rig, fig: avatar }, insect?.actor ?? helper, insect ? helper : undefined);
  rigs.begin(post);
  if (post === 6) nblAgua?.begin(rig);
  if (post === 10) launch.begin("electron");
  rigTurn = 0;
  // Side on to the line from her to the trainer (both in a phone's narrow view), from the side with more room; the
  // camera stick turns round them.
  const her0 = Object.values(where.her)[0] ?? where.lap?.from;
  const side = her0 && Math.hypot(where.trainer.x - her0.x, where.trainer.z - her0.z) > 0.5 ? Math.atan2(where.trainer.x - her0.x, where.trainer.z - her0.z) + Math.PI / 2 : stage.startFace + Math.PI / 2;
  yaw = roomiestYaw(L.areas.find((q) => q.id === where.room), postCentre(where), side);
  pitch = 0;
  signsOff(m.id, true);
  rig.visible = true;
  say(e ? `${Nombre(e)} te da el reto; ayuda ${t.name}` : `${t.name} te da el reto`, 3);
  openChallenge(
    st.chore,
    (index, part) => {
      stage.play(beatsFor(st.beats, index, part).slice(0, 1));
      // Robotics: the arm's move of the block just placed, on the simulator's screens.
      const move = post === 9 ? armMoves(st.chore, index)[part] : undefined;
      if (move) rigs.armPlay([move]);
    },
    (ok) => {
      stage.finish();
      if (ok) {
        passed.add(post);
        const nuevoPermiso = NIVEL === 2 && !permisoGuardado && !faltanParaElPermiso(passed).length;
        if (nuevoPermiso) permisoGuardado = true;
        autoSave.mark("reto");
        if (nuevoPermiso) setTimeout(() => say("Entrenamiento completo: permiso concedido para tomar el cohete del santuario 3 (queda en la partida). Elige el santuario 3 en el inicio: allí, el traje y el lanzamiento", 9), 5200);
        // A post of the initiation is training: strength (sanctuary 1's reward «fuerza»).
        say(`Puesto ${post} superado: ${st.chore.title}. ${applyReward(domenica, "fuerza")}${e && e.duelo === post && !superados.has(e.id) ? `. ${Nombre(e)} ya acepta tu duelo amistoso` : ""}`, 5);
      } else say("Reto sin terminar: se puede repetir cuando quieras", 4);
      // The last beats play out, then she is back where she started it.
      endPost = () => {
        stage.clear();
        rigs.end(ok);
        nblAgua?.end();
        launch.end();
        signsOff(m.id, false);
        crowd.lend(stageTrainer ?? "", false);
        stageTrainer = undefined;
        if (insect) insect.rig.visible = false;
        biome.maestros.prestado = undefined;
        mode = { kind: "libre" };
        cardKey = "";
      };
      if (!ok) endPost();
    },
  );
}
let endPost: (() => void) | undefined;

/** D119 (T95): the permit for the 3's rocket (saves/domain/permiso-cohete.ts), kept or earned in this game. */
let permisoGuardado = false;
function tengoPermiso(): boolean {
  return permisoGuardado || !faltanParaElPermiso(passed).length;
}
/** Why post `post` is not done in this sanctuary (D119: the cuartel's ten in the 2; the suit-up and the glacier, in the 3). */
function otroSantuario(post: number): string | undefined {
  if (NIVEL === 3 && enElCuartel(post)) return "Este puesto se hace en el Cuartel de entrenamiento del santuario 2 (la nave de agua): allí se gana el permiso del cohete";
  if (NIVEL === 2 && !enElCuartel(post)) return post === 13 ? "El traje es el día del lanzamiento: en el santuario 3, con el permiso que da este cuartel" : "Este puesto es del santuario 3";
  return undefined;
}

// --- Her launch day at the crew pad (application/launch.ts; docs/design/santuario3-lanzamiento.md) ------------------------
/** The steps of the day done in this attempt (a scrub starts it again from the tower). */
let launchDone: LaunchStep[] = ["traje"];
const LAUNCH_STEP_TEXT: Record<LaunchStep, string> = { traje: "el traje", torre: "la torre, el brazo de acceso y la sala blanca", "cuenta-atras": "la cuenta atrás", ascenso: "el ascenso", acople: "la cita con la Starship" };
function launchStepText(): string {
  const next = nextLaunchStep(new Set(launchDone));
  return next ? `sigue ${LAUNCH_STEP_TEXT[next]}` : "acoplada";
}
/** The pad's stage with her first spot first (she starts each step where the last left her). */
function padFor(first: Stage["her"] extends Partial<Record<infer K, unknown>> ? K : never): Stage {
  const st = padStage!;
  const { [first]: spot, ...rest } = st.her;
  return { ...st, her: { [first]: spot, ...rest } };
}
function startLaunch(m: MachineDef): void {
  // D8: at a machine aboard a sphere, in the turning frame (the posts, their stages and the beds are its).
  ponerseEnSistemaDe(m);
  if (!padStage) return;
  if (!tengoPermiso()) return say(SIN_PERMISO, 7);
  if (!passed.has(13)) return say("Primero, el traje (puesto 13)");
  launchDone = ["traje"];
  signsOff(m.id, true);
  runLaunchStep(m, nextLaunchStep(new Set(launchDone))!);
}
function runLaunchStep(m: MachineDef, step: LaunchStep): void {
  if (step === "acople" && flightMode() === "manual") return dockByHand(m);
  const c = launchChallenges().find((x) => x.step === step)!;
  mode = { kind: "reto", what: c.chore.id };
  launch.begin(step === "traje" ? "torre" : step);
  stage.open(padFor(c.beats[0]![0]!.her), { rig, fig: avatar }, undefined);
  rigTurn = 0;
  rig.visible = true;
  say(`Lanzamiento: ${LAUNCH_STEP_TEXT[step]}`, 3);
  openChallenge(
    c.chore,
    (index, part) => stage.play(beatsFor(c.beats, index, part).slice(0, 1)),
    (ok) => {
      stage.finish();
      if (ok) {
        launchDone = [...launchDone, step];
        const next = nextLaunchStep(new Set(launchDone));
        endPost = () => {
          stage.clear();
          if (next) runLaunchStep(m, next);
          else docked(m);
        };
        return;
      }
      scrub(m, `Lanzamiento suspendido en ${LAUNCH_STEP_TEXT[step]}: se vuelve a empezar desde la torre`);
    },
  );
}
/** A scrub: off the rocket, back on the pad's deck, the day to start again. */
function scrub(m: MachineDef, why: string): void {
  stage.clear();
  launch.end();
  launchDone = ["traje"];
  signsOff(m.id, false);
  placeAtPoint("plataforma:cohete");
  mode = { kind: "libre" };
  cardKey = "";
  say(why, 6);
}
/** «Manual» (the flights' setting): the rendezvous's last 20 m by hand, on Dragon's touchscreen pad (post 8's). */
function dockByHand(m: MachineDef): void {
  mode = { kind: "reto", what: "simulador" };
  simAt = "lanzamiento";
  launch.begin("acople");
  launch.cue({ kind: "falcon", phase: "cita", step: "A mano desde el Waypoint 2 (20 m)", rangeM: 20 });
  const seat = launch.mounts.get("dragon-real")!;
  seat.updateWorldMatrix(true, false);
  const p = seat.getWorldPosition(new THREE.Vector3());
  rigTurn = 0;
  sims.start("acople", { rig, fig: avatar }, { fromM: 20, title: "Crew Dragon · cita con la Starship, a mano", seat: { x: p.x, y: p.y, z: p.z, face: padStage!.her["dragon-real"]!.face } });
  launchAt = m;
}
let launchAt: MachineDef | undefined;
/** Docked to the Starship in low orbit: the level-3 game becomes a level-6 one (partidas.md, «Del 3 al 6»). */
function docked(m: MachineDef): void {
  launch.end();
  signsOff(m.id, false);
  mode = { kind: "reto", what: "acoplada" };
  const state = launchHandover(days, passed, BENNU_TRIP.days.value);
  let id = slot ?? book.newSlot();
  if (id) {
    const r = book.save(id, { level: HANDOVER_LEVEL, boardDay: boardDayOf(days), summary: { vehicle: "Starship", place: "Crucero a Bennu" }, state });
    lastSaved = { reason: "lanzamiento", ok: r.ok, ...(r.ok ? {} : { why: r.why }) };
    if (!r.ok) id = undefined;
  }
  if (!id) {
    mode = { kind: "libre" };
    return say("Acoplada, pero no hay ranura libre para seguir en el nivel 6: borra una partida en el engranaje del inicio", 8);
  }
  slot = undefined;
  handedOver = id;
  say("Acoplada a la Starship en órbita baja: sigue el viaje a Bennu (nivel 6)", 6);
  try {
    sessionStorage.setItem("codeship.seguir", id);
  } catch {
    /* private mode: the start screen's «Continuar» resumes it */
  }
  if (!reloadHeld && !new URLSearchParams(location.search).has("sin-recarga")) window.setTimeout(leaveForLevel6, 3500);
}
/** A test hook holds the reload into the Starship (the journey captures the rendezvous first, then goes on). */
let reloadHeld = false;
/** The level-3 page is over: its loop stops and the GPU is let go before the reload (CI 2026-12-01, PX-48: a reload
 * that still drew the whole sanctuary, murals and insects included, left the page busy past the screenshot's 30 s). */
let leaving = false;
function leaveForLevel6(): void {
  if (leaving) return;
  leaving = true;
  showLoading("espacio", root);
  renderer.dispose();
  renderer.forceContextLoss();
  location.reload();
}
/** The slot the game was handed over in (level 6 now: this page no longer saves into it). */
let handedOver: string | undefined;
/** The machine's and the room's signs hang over the post: hidden while its challenge is acted. */
function signsOff(machine: string, off: boolean): void {
  const m = scene.getObjectByName(`cartel-m:${machine}`);
  if (m) m.visible = !off;
}

// --- Flying by hand (reglas.md §3.6, «Manual») ------------------------------------------------------------------------
const TAP: Record<string, HandControl> = { "t:z:-1": "ciclico-adelante", "t:z:1": "ciclico-atras", "t:x:-1": "ciclico-izquierda", "t:x:1": "ciclico-derecha", "t:y:1": "colectivo-arriba", "t:y:-1": "colectivo-abajo", "r:y:1": "pedal-izquierdo", "r:y:-1": "pedal-derecho" };
const handPad = new RcsPad(root, {
  cls: "s3-hand-pad",
  helicopter: true,
  endLabel: "Dejar los mandos",
  note: "Mandos de un helicóptero (S-92): el cíclico inclina el rotor, el colectivo sube o baja y los pedales giran el morro; la alfombra los imita. Cada toque, un paso (nuestro)",
  translate: (a, sg) => handInput(TAP[`t:${a}:${sg}`]),
  rotate: (a, sg) => handInput(TAP[`r:${a}:${sg}`]),
  stop: () => {
    if (mode.kind === "mano") mode.s = handHover(mode.s);
  },
  end: () => leaveControls(),
});
function handInput(c: HandControl | undefined): void {
  if (mode.kind !== "mano" || !c) return;
  mode.s = handTap(mode.s, c, HAND[mode.s.craft].value);
}

function takeControls(from: IslandId, to: IslandId, craft: Craft): void {
  const pad = islandById.get(from)!.pad;
  const dest = islandById.get(to)!.pad;
  const s = handStart(craft, pad, Math.atan2(dest.at.x - pad.at.x, dest.at.z - pad.at.z));
  mode = { kind: "mano", s, to, from };
  handPad.show(true);
  yaw = s.heading + Math.PI;
  pitch = -0.15;
  say(`${craft === "helicoptero" ? "A los mandos del S-92" : "En la alfombra"}: colectivo + para despegar; aterriza despacio en ${islandById.get(to)!.name}`, 6);
}

function leaveControls(): void {
  if (mode.kind !== "mano") return;
  const s = mode.s;
  if (!s.onGround) return say("Primero hay que posarse: colectivo − despacio sobre un helipuerto o un andén");
  if (!s.landedOn) return say("Aquí no se puede bajar: posa en el círculo de un helipuerto o el andén de las alfombras");
  const from = mode.from;
  heli.group.visible = rug.group.visible = false;
  handPad.show(false);
  const dest = islandById.get(s.landedOn as IslandId)!;
  placeAtPoint(dest.arrival);
  yaw = Math.atan2(-((dest.rect.x0 + dest.rect.x1) / 2 - body.x), -((dest.rect.z0 + dest.rect.z1) / 2 - body.z));
  pitch = 0;
  mode = { kind: "libre" };
  avatar.pose("stand");
  say(s.landedOn === from ? "Fuera de los mandos, donde despegó" : `En ${dest.name}`);
}

function frameHand(dt: number, m: Extract<Mode, { kind: "mano" }>): void {
  const lim = HAND[m.s.craft].value;
  const world = { floors: L.world.floors, solids: L.world.solids, seaY: SEA_Y, pads };
  // Small steps, so a fast craft never jumps a wall.
  const n = Math.max(1, Math.ceil((Math.hypot(m.s.vFwd, m.s.vSide, m.s.vUp) * dt) / 2));
  for (let i = 0; i < n; i++) m.s = handStep(m.s, dt / n, world, lim);
  const craft = m.s.craft === "helicoptero" ? heli : rug;
  heli.group.visible = m.s.craft === "helicoptero";
  rug.group.visible = m.s.craft === "alfombra";
  craft.group.position.set(m.s.x, m.s.y, m.s.z);
  craft.group.rotation.y = m.s.heading;
  heli.rotor.rotation.y += dt * (m.s.onGround && m.s.ask.up <= 0 ? 8 : 20);
  craft.seat.getWorldPosition(tmp);
  body = { ...body, x: tmp.x, y: tmp.y - 0.45, z: tmp.z };
  const dest = islandById.get(m.to)!.pad.at;
  const dist = Math.hypot(dest.x - m.s.x, dest.z - m.s.z);
  const brg = ((Math.atan2(dest.x - m.s.x, dest.z - m.s.z) - m.s.heading) * 180) / Math.PI;
  const rel = Math.round(((brg % 360) + 540) % 360 - 180);
  const fmt = (v: number) => (Math.round(v * 10) / 10).toLocaleString("es-ES");
  handPad.update({
    title: m.s.onGround ? (m.s.landedOn ? `Posada en ${islandById.get(m.s.landedOn as IslandId)!.name}` : "Posada (fuera de un helipuerto)") : `En vuelo hacia ${islandById.get(m.to)!.name}`,
    head: ["Ahora", "Pedido"],
    rows: [
      { label: "Adelante", cells: [{ text: `${Math.round(m.s.vFwd * 3.6)} km/h` }, { text: `${Math.round(m.s.ask.fwd * lim.fwdStepMs * 3.6)} km/h` }] },
      { label: "Lado", cells: [{ text: `${fmt(m.s.vSide)} m/s` }, { text: `${fmt(m.s.ask.side * lim.fwdStepMs)} m/s` }] },
      { label: "Vertical", cells: [{ text: `${fmt(m.s.vUp)} m/s`, ...(m.s.vUp < -lim.touchdownMs ? { ok: false } : {}) }, { text: `${fmt(m.s.ask.up * lim.climbStepMs)} m/s` }] },
    ],
    lines: [`Altura ${Math.round(m.s.y - SEA_Y)} m sobre el mar · destino a ${dist < 1000 ? `${Math.round(dist)} m` : `${fmt(dist / 1000)} km`}, ${rel === 0 ? "de frente" : rel > 0 ? `${rel}° a la izquierda` : `${-rel}° a la derecha`}`, m.s.bump === "rotor" ? "▲ El rotor toca algo: atrás o arriba" : m.s.bump === "mar" ? "Sobre el mar: estacionario más bajo (no se amara)" : m.s.bump === "dura" ? "▲ Demasiado deprisa para posarse: colectivo − de un paso" : m.s.onGround && m.s.landedOn ? "«Dejar los mandos» para bajar" : ""],
  });
}

function islandChoices(): IslandChoice[] {
  const here = island();
  return L.islands.map((i: IslandDef) => {
    const legs = i.id === here ? undefined : planTrip(here, i.id, pads, crafts);
    const how = legs && `${[...new Set(legs.map((l) => (l.craft === "helicoptero" ? "Helicóptero S-92" : "Alfombra")))].join(" y ")} · ${duration(tripSeconds(legs))}${legs.length > 1 ? ` · escala en ${islandById.get(legs[0]!.to as IslandId)!.name}` : ""}`;
    return {
      id: i.id,
      name: i.name,
      desc: i.desc,
      ...(how ? { how } : {}),
      ...(i.id === here ? { locked: "Estás aquí" } : legs ? {} : { locked: "Sin vuelo desde aquí" }),
      here: i.id === here,
      x0: i.rect.x0,
      x1: i.rect.x1,
      z0: i.rect.z0,
      z1: i.rect.z1,
      y: i.deckY,
      pad: i.pad.at,
    };
  });
}

const duration = (s: number) => (s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`);

// --- The machines ----------------------------------------------------------------------------------------------------
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
let near: MachineDef | undefined;
let cardKey = "";
function nearestMachine(): MachineDef | undefined {
  if (mode.kind !== "libre" && mode.kind !== "ruta") return undefined;
  let best: { m: MachineDef; d: number } | undefined;
  const reach = Math.max(ACTION_REACH_M * L.k, 0.9);
  for (const m of L.machines) {
    // D110, D118: only the zone's, none of the helicopter's or carpets' maps, and post 6 (the Il-76) inert.
    if (ZONA && (RETIRADO_S3.maquinas(m) || RETIRADO_S3.inertes.includes(m.id) || !enZona(m, m.area))) continue;
    // On a wall (the residence's) it is reached in 3D: its «height» there is along the wall's normal.
    // T105 (D137): a gate in the ship's water is reached in 3D from far (swimming or flying to it).
    // T113: to the whole stretch from its point to the gate on the wall (domain/alcance.ts).
    // D8: her in the machine's coordinates (aboard a sphere, the turning frame's).
    const body = cuerpoPara(m);
    if (m.reachM) {
      const d = distanciaAlcance(m, body);
      if (d <= m.reachM && (!best || d < best.d)) best = { m, d };
      continue;
    }
    if (!m.up && Math.abs(m.y - body.y) > 1) continue;
    const d = m.up ? Math.hypot(m.x - body.x, m.y - body.y, m.z - body.z) : Math.hypot(m.x - body.x, m.z - body.z);
    if (d <= reach && (!best || d < best.d)) best = { m, d };
  }
  return best?.m;
}
function renderCard(): void {
  const m = near;
  const ready = m?.post !== undefined && READY_POSTS.includes(m.post);
  const who = ready ? trainerOf(m!.post!) : undefined;
  const there = ready && !!who && crowd.atPost(who, m!.post!);
  // The pause's text changes with the clock only at a change of shift: the hour in the key is enough.
  const ex = ready && who ? dueloEn(m!.post!, hour(), passed, superados, dia()) : undefined;
  const key = m ? `${m.id}|${mode.kind}|${who}|${there}|${ready && passed.has(m.post!)}|${ready && !who ? Math.floor(hour() * 60) : ""}|${passed.has(13)}|${launchDone.join()}|${ex?.kind}|${superados.size}` : "";
  if (key === cardKey) return;
  cardKey = key;
  card.classList.toggle("hidden", !m);
  if (!m) return;
  let acts = "";
  let why = "";
  // The post's challenge by its name in the choice of the orange button (ui/machine-panel.ts).
  const postTitle = (m.post !== undefined && stationFor(m.post)?.chore.title) || m.label;
  if (m.kind === "navegacion") acts = `<button class="primary" data-act="nav">Abrir navegación</button>`;
  else if (m.kind === "ascensor" && m.lift) {
    const lift = L.lifts.find((l) => l.id === m.lift!.id)!;
    acts = lift.stops.map((s, i) => (i === m.lift!.stop ? "" : `<button data-act="stop:${i}" aria-label="Ascensor a ${esc(s.label)}">${esc(s.label)}</button>`)).join("");
  } else if (m.kind === "esterilla") acts = `<button class="primary" data-act="ajustes">Sentarse: ajustes</button>`;
  else if (m.kind === "simulador") acts = "";
  else if (m.kind === "lanzamiento" && !tengoPermiso()) {
    acts = `<button data-act="lanzar" disabled data-why="${esc(SIN_PERMISO)}">Empezar el lanzamiento</button>`;
    why = `<p class="cm-why"><b aria-hidden="true">⊘</b> ${esc(SIN_PERMISO)}</p>`;
  } else if (m.kind === "lanzamiento") {
    const suited = passed.has(13);
    acts = `<button class="${suited ? "primary" : ""}" data-act="lanzar"${suited ? "" : ` disabled data-why="Primero, el traje: puesto 13, en la sala de trajes de la isla de entrenamiento"`}>Empezar el lanzamiento</button>`;
    why = suited ? `<p class="cm-who">La tripulación eres tú: ${esc(launchStepText())}</p>` : `<p class="cm-why"><b aria-hidden="true">⊘</b> Primero, el traje: puesto 13, en la sala de trajes de la isla de entrenamiento</p>`;
  }
  else if (m.kind === "cama") acts = `<button class="primary" data-act="dormir">Dormir 8 horas</button>`;
  // T105 (D137): out swimming (with «Abismo» and «Luz»), or in the submarine.
  else if (m.kind === "submarino") acts = `<button class="primary" data-act="nadar">Salir nadando al fondo</button><button data-act="submarino">Subir al submarino (Limiting Factor)</button>`;
  else if (m.kind === "compuerta") acts = `<button class="primary" data-act="compuerta">Cruzar la compuerta: la planta nuclear</button>`;
  else if (m.kind === "comedor") acts = `<button class="primary" data-act="comer">Comer</button>`;
  else if (m.kind === "servicio" && m.reto && retoDeServicio(m.reto)) acts = `<button class="primary" data-act="servicio" data-reto="${esc(m.reto)}" data-title="${esc(retoDeServicio(m.reto)!.title)}"${retoDeServicio(m.reto)!.palabra ? ` data-palabra="${esc(retoDeServicio(m.reto)!.palabra!)}"` : ""}>Empezar el reto</button>`;
  else if (m.post !== undefined && otroSantuario(m.post)) {
    acts = `<button data-act="reto" data-why="${esc(otroSantuario(m.post)!)}" disabled>Empezar el reto</button>`;
    why = `<p class="cm-why"><b aria-hidden="true">⊘</b> ${esc(otroSantuario(m.post)!)}${passed.has(m.post) ? ` · <b class="cm-ok">✓ Superado</b>` : ""}</p>`;
  } else if (m.post === 13 && !tengoPermiso()) {
    acts = `<button data-act="reto" data-why="${esc(SIN_PERMISO)}" disabled>Empezar el reto</button>`;
    why = `<p class="cm-why"><b aria-hidden="true">⊘</b> ${esc(SIN_PERMISO)}</p>`;
  } else if (ready && !who) {
    acts = `<button data-act="reto" data-title="${esc(postTitle)}" data-why="${esc(pauseText(m.post!))}" disabled>Empezar el reto</button>`;
    why = `<p class="cm-why"><b aria-hidden="true">⏸</b> ${esc(pauseText(m.post!))}${passed.has(m.post!) ? ` · <b class="cm-ok">✓ Superado</b>` : ""}</p>`;
  } else if (ready && who) {
    const t = trainerById(who);
    const e = encargadoDe(m.post!, hour(), dia());
    // D1: the insect and the person on shift are equals (no «ayudante»); the posts rotate every day.
    const con = e ? `${Nombre(e)} y ${t.name}` : t.name;
    acts = `<button class="primary" data-act="reto" data-title="${esc(postTitle)}" data-detail="${esc(`${con}${there ? "" : ", que viene de camino"}${passed.has(m.post!) ? " · ✓ superado: repetirlo" : ""}`)}">${passed.has(m.post!) ? "Repetir el reto" : "Empezar el reto"}</button>`;
    // The friendly duel with the insect in charge (T21, Berón 16:30): winning it surpasses the insect.
    if (ex?.kind === "listo") acts += `<button data-act="duelo" data-title="Duelo amistoso" data-detail="${esc(`Con ${ex.e.nombre}: bloquea, esquiva o recibe sus ataques y respóndele con cariño. ${progresoInsectos(superados).texto}`)}">Duelo amistoso</button>`;
    why = `<p class="cm-who">Hoy lo dirigen <b>${esc(e ? Nombre(e) : t.name)}</b>${e ? ` y <b>${esc(t.name)}</b>` : ""}, de turno${there ? "" : " · viene de camino"}${passed.has(m.post!) ? ` · <b class="cm-ok">✓ Superado</b>` : ""}</p>${ex ? `<p class="cm-who">${esc(dueloText(ex))} · ${esc(progresoInsectos(superados).texto)}</p>` : ""}`;
  } else {
    acts = `<button data-act="reto" data-why="${esc(IN_CONSTRUCTION)}" disabled>Empezar el reto</button>`;
    why = `<p class="cm-why"><b aria-hidden="true">⊘</b> ${esc(IN_CONSTRUCTION)}</p>`;
  }
  // Post 8's simulators: practice by hand any time (it is the simulator: no trainer needed).
  if (m.id === "dragon-simulador") acts += `<button data-act="sim:acople">Practicar el acople</button>`;
  if (m.id === "lm-simulador") acts += `<button class="primary" data-act="sim:alunizaje">Practicar el alunizaje (LM)</button>`;
  card.innerHTML = `<div class="cm-head"><b>${esc(m.label)}</b><small>${esc(m.what)}</small></div>${why}${m.reto ? recepcionVida.enviosHtml(m.reto) : ""}<div class="cm-acts">${acts}${m.reto ? recepcionVida.botonHtml(m.reto) : ""}</div>`;
}
card.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-act]");
  const m = near;
  if (!b || b.disabled || !m) return;
  const act = b.dataset.act!;
  if (act === "nav") return nav.open(islandChoices());
  if (act === "reto" && m.post !== undefined) return startPost(m);
  if (act === "duelo" && m.post !== undefined && mode.kind === "libre") return startDuelo(m);
  if (act === "lanzar" && mode.kind === "libre") return startLaunch(m);
  if (act === "dormir" && mode.kind === "libre") return startActo(m, "cama", "supine", 6, "Durmiendo", () => {
    days += 8 / 24;
    crowd.jumped();
    biome.maestros.vida.saltar();
    abeja?.saltar();
    say(`Ocho horas de sueño: son las ${clockText(hour())}`);
  });
  if (act === "comer" && mode.kind === "libre") return startActo(m, "silla", "sit", 8, "Comiendo", () => say("Comida del día: hecha (dos al día)"));
  if (act === "servicio" && mode.kind === "libre") return startService(m);
  if (act === "submarino" && (mode.kind === "libre" || mode.kind === "ruta")) return startEsclusa();
  if (act === "nadar" && (mode.kind === "libre" || mode.kind === "ruta")) return salirNadando();
  if (act === "compuerta" && (mode.kind === "libre" || mode.kind === "ruta")) return cruzarCompuertaPlanta();
  if (act.startsWith("sim:") && mode.kind === "libre") {
    mode = { kind: "reto", what: "simulador" };
    simAt = m.id;
    signsOff(m.id, true);
    rig.visible = true;
    return sims.start(act.slice(4) as SimKind, { rig, fig: avatar });
  }
  if (act === "ajustes") {
    avatar.pose("lotus");
    return settingsPanel.open("Esterilla del gimnasio, isla de entrenamiento");
  }
  if (act.startsWith("stop:") && m.lift) {
    const lift = L.lifts.find((l) => l.id === m.lift!.id)!;
    ride(lift, m.lift.stop, Number(act.slice(5)));
  }
});
settingsPanel.onClose = () => avatar.pose("stand");

// --- The microcosms (docs/design/microcosmos.md): the hall holds sanctuary 1's Informática floor as it is, and its great
// tank takes her into them as in sanctuary 1 (Berón 2026-12-07: «He visto la lista de microcosmos en la piscina y creo
// que ninguna ha funcionado»: here the tank was only drawn). The shared host (src/micro-host.ts) loads, runs and lets
// go of each; out through its portal she is back in front of the tank.
const simTanks = new SimTanks(marcoEscena, L.hollow.s1.instances.filter((i) => i.model === "simulador"), root);
const microPicker = new RetoPicker(root);
const MICRO_MACHINE = "Máquina de simulación";
/** From the tank's centre: its door is 6,4 m out on sanctuary 1's plan, drawn bigger on the floor (`plan`). */
const MICRO_REACH_M = SIM_TANK.half * 2.6;
let microTank: number | undefined;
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
    ui.style.display = m ? "none" : "";
    if (m) apartarNave();
  },
  back: () => backFromMicro(),
});
/**
 * T119 (D157): into a scene of its own (a microcosm, behind a gate) the ship stops drawing: what of it was over the pad
 * goes away first (a machine's card from which she went through, the Mapa from which she chose, the trip's bar), or it
 * would stay there, hiding the scene's pad (Berón 2026-12-14: «he perdido todos los botones solo dejando los joysticks»).
 */
function apartarNave(): void {
  bar.classList.add("hidden");
  caption.classList.add("hidden");
  machinePanel.close();
  areasWindow.close();
  document.body.classList.remove("in-journey");
}
/** The tank at hand, when she is free on her feet on its floor. */
function tankAtHand(): number | undefined {
  if (mode.kind !== "libre" || vuelo.flying || duel.visible) return undefined;
  return simTanks.nearest(body.x, body.z, MICRO_REACH_M, body.y);
}
/** At the tank: its list of microcosms on the orange button (the same as sanctuary 1's machine). */
function offerMicro(): boolean {
  const i = tankAtHand();
  if (i === undefined) return false;
  offerReto(MICRO_MACHINE, () => chooseReto(microPicker, MICRO_MACHINE, MICROCOSMOS.map((mc) => ({ title: mc.title, detail: mc.detail, run: () => enterMicro(i, mc.id) }))), "Simulación");
  return true;
}
/** Into the tank (her way in and the camera round it, adapters/three/sim-tank.ts), then into the microcosm. */
function enterMicro(i: number, id: string): void {
  RootMenu.interact(undefined);
  void microHost.load();
  mode = { kind: "reto", what: "microcosmos" };
  rig.rotation.set(0, 0, 0);
  rig.visible = true;
  simTanks.enter(i, body, () => {
    say("Entrando en el microcosmos…", 2);
    microTank = i;
    void microHost.enter(id);
  });
}
/** Back through its portal: in front of the tank, on her feet, with the pad. */
function backFromMicro(): void {
  const out = microTank !== undefined ? simTanks.frontOf(microTank) : undefined;
  const b = out && placeAt(worldAt(out.x, out.z, out.y), out.x, out.y, out.z);
  if (b) body = b;
  mode = { kind: "libre" };
  cardKey = "";
  GamePad.use(root, "santuario-3", padSetup);
  say("De vuelta en el santuario, delante de la máquina", 3);
}

// --- The grimorio (T23, grimorio-jugadora.ts; docs/design/grimorio.md): her spells, on the pad's switch ---------------
/** A human area (a room, a floor) or something above her lower than `alto`: she does not grow there (her spell of size). */
function estrecho(alto: number): boolean {
  if (vuelo.flying || body.motion === "agua") return true;
  // A room (the training's and the campus's: their door and height are human, layout.ts roomDoor) or the training floor.
  const a = body.area ?? "";
  if (a === SPECIAL_FLOOR.id || (a.startsWith("entrenamiento:") && roomDoor(a.slice("entrenamiento:".length)))) return true;
  // Something over her lower than she would be: a solid or a floor above.
  const r = 0.6;
  const w = worldAt(body.x, body.z);
  const over = (q: { x0: number; x1: number; z0: number; z1: number }) => body.x > q.x0 - r && body.x < q.x1 + r && body.z > q.z0 - r && body.z < q.z1 + r;
  return w.solids.some((q) => q.y0 > body.y + 1.7 && q.y0 < body.y + alto && over(q)) || w.floors.some((f) => f.y > body.y + 1.7 && f.y < body.y + alto + 0.3 && over(f));
}
/** 2026-12-16: the ground the «Ecovisión» hears (the elementals' world: terrain, floors, clouds, the tops of things, water). */
const marEco = marDeMundo((x, z) => worldAt(x, z), SEA_Y, inHall);
const grimorio = new GrimorioJugadora(
  // D8: her spells are drawn where she is, in her coordinates (cuerpoG).
  cuerpoG,
  {
    say,
    estrecho,
    libre: () => mode.kind === "libre" && !duel.visible,
    // T31 (D10, the spells do something): who is round her (the trainers, the giant insects, the mountain's animals),
    // her mission, her body, the sea (the elementals, only in the air over the sea: D7) and where she looks.
    seres: () => [
      // D8: they live in the turning frame: in her coordinates.
      ...crowd.positions().map((q) => ({ ...marcoAlCuerpo(q), nombre: trainerById(q.id).name, clase: "persona" as const })),
      ...gente.seres().map((q) => ({ ...q, ...marcoAlCuerpo(q) })),
      ...(jefes?.seres() ?? []).map((q) => ({ ...q, ...marcoAlCuerpo(q) })),
      ...biome.maestros.last.filter((h) => !h.oculto).map((h) => ({ ...marcoAlCuerpo(h), nombre: nombreMaestro(h.id), clase: "persona" as const })),
      ...(inHall(body.x, body.z) ? [] : biome.real.poses().filter((q) => !q.hidden).map((q) => ({ x: q.x, y: q.y, z: q.z, nombre: q.label.split(":")[0]!.split(",")[0]!, clase: "animal" as const }))),
    ],
    // D10 (T129): con la «Ecovisión», la nave del 2 da eco como el fondo: su pared (vista desde dentro), sus burbujas de
    // aire y las esferas del sistema solar (donde están ahora) y lo construido de alrededor (pisos, paredes).
    // 2026-12-16 (Berón: «he hecho eco en el reino de las nubes y no he visto que se pongan luces sobre el dragón ni el
    // terreno»): everywhere, the walls of what is built round her (her `mar` gives the ground: the island's terrain, the
    // kingdom's clouds and floors, the tops of things), the herds on their bodies, and the protector, the guardian, the
    // emblems and the bees on their meshes.
    ecoFormas: (o, alcance): FormaEco[] => NIVEL === 2 && inHall(body.x, body.z)
      ? [
          { tipo: "esfera", x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r },
          // D8: the bubbles where they are now (the ship's coordinates), in hers.
          ...L.hollow.aire.map((b): FormaEco => ({ tipo: "esfera", ...(enMarco ? aMarco(b, giro()) : b), r: b.r })),
          ...mundoVuelo(worldAt(body.x, body.z, body.y)).boxes.map((b): FormaEco => ({ tipo: "caja", x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, z0: b.z0, z1: b.z1 })),
        ]
      : cajasDeEco((enMarco ? WORLD_MARCO : WORLD_MUNDO).solids, o, alcance),
    // In the 2's ship (no ground: its water fills the sphere) the eco comes from its shapes alone, as before (T129).
    ecoSuelo: (x, z, y) => (NIVEL === 2 && inHall(body.x, body.z) ? undefined : alturaEco(marEco, x, z, y)),
    ecoCuerpos: () => cuerposInstanciados(biome.view.root, faunaAbisal?.root),
    ecoSeres: () => [dragon?.root, quetzal?.root, paloma?.f.root, abeja?.vivas.root, ...(cortejoAire?.cuerpos ?? []), ...(emblemaS2?.cuerposEco ?? [])].map((o) => (o ? cuerpoDeObjeto(o, "animal", cuerpoG) : undefined)),
    rumbo: () => {
      const t = tasks[missionStep()];
      const m = t && machineOfTask(t);
      // In the other place (the hall or outside), to the gate on the way (as the mission's arrow).
      const w = m && wayTo(m);
      // D8: in her coordinates.
      return m && w ? { ...alCuerpo({ x: w.x, y: w === m ? m.y : body.y, z: w.z }), nombre: w === m ? t.title : `${t.title} (por la compuerta)` } : undefined;
    },
    cuerpo: domenica,
    nivelDelMar: SEA_Y,
    // T48 (D38): the elementals are cast anywhere, inside the mountain too: the world they touch and fall onto.
    mar: () => marDeMundo((x, z) => worldAt(x, z), SEA_Y, inHall),
    cuerpoMira: () => walk.facing,
    trepando: () => walk.climbing,
    mirada: () => ({ rumbo: yaw, inclinacion: pitch }),
    primera: () => !thirdPerson,
    // T45 (D35): flying is a spell («Volar»), with the gravity control of this scene; and the grimorio magnate.
    volar: { accion: () => volarAqui.accion(), hacer: (a) => volarAqui.hacer(a) },
    magnate: () => settings.value.grimorioMagnate,
    // T54 (D49): her figure for the «Cambio de forma», and where her body is (the gesture of her insect form).
    figura: { rig, humana: avatar.root },
    cuerpoEn: () => (vuelo.flying ? (vuelo.enAgua ? "agua" : "aire") : body.motion === "agua" ? "agua" : "suelo"),
    volando: () => vuelo.flying,
    cae: () => walk.falling,
  },
  (playSession().resume?.state as AerialState | undefined)?.grimorio,
);
// T66 (D71): the magic energy, the line under her needs in the HUD corner (ui/corner-hud.ts).
CornerHud.magia = () => grimorio.g.lectura();
// In sanctuary 3 there is magic (Berón 14:57): the reception teaches her the spell of size and to fly (T45, D35: the
// humans of sanctuary 3 fly with their gravity control, now a spell); each insect bonded, its own.
grimorio.aprender("talla");
grimorio.aprender("volar");
grimorio.g.alAprender = () => autoSave.mark("reto");

// --- The Switch controls (ui/game-pad.ts): the same as sanctuary 1; «+» is Tareas (Misiones | Jornada, T74) ---------
const padSetup: Parameters<typeof GamePad.use>[2] = {
  grimorio: grimorio.pad(),
  zoom: (dir) => walker.holdZoom(dir),
  plus: { label: "Tareas", open: () => openTareas() },
  areas: () => areasWindow.open(),
  view: () => toggleView(),
  home: () => {
    if (settingsPanel.visible) return settingsPanel.close();
    avatar.pose("lotus");
    settingsPanel.open("Santuario 3, botón de inicio del mando");
  },
  // During a post's challenge or a ride only the zoom answers (the pad hides on the sheet, the flights and the trips).
  // D112: at the door of the sea of clouds the pad answers too (A «Volver al reino»).
  paused: () => mode.kind !== "libre" || duel.visible,
  moves: [
    // Flying, X held goes down (B is Acelerar, as on foot: Berón 2026-12-07); else it climbs (higher with «Seis manos»).
    { letter: "X", label: "Trepar", key: "KeyC", run: (on) => (vuelo.flying ? void (flyDown = on) : on && (walk.startClimb(body, yaw, grimorio.trepa) || say(`Nada que trepar delante (hasta ${(grimorio.trepa?.maxM ?? 2.6).toFixed(1).replace(".", ",")} m)`, 2))) },
    {
      letter: "A",
      label: "Saltar",
      key: "Space",
      run: (on) => {
        // D156: on the kingdom's void floor without «Volar», A takes her back up.
        if (enElVacio()) return void (on && volverAlReino());
        // Flying, A held goes up; else it jumps. T54 (D49): with «Volar» on, on her feet or swimming, A takes her up again.
        if (vuelo.flying) return void (flyUp = on);
        if (!on) return;
        if (grimorio.vuela && volarAqui.accion() === "despegar") return void (!volarAqui.hacer("despegar") && (flyUp = true));
        const mv = walker.move();
        walk.startJump(body, mv.forward !== 0 || mv.right !== 0, corre());
      },
    },
    // T74 (Berón 2026-12-11): no B «Correr»/«Acelerar»: L and R are the gears everywhere (the first on foot is walking,
    // in the water swimming; then running / the fast crawl × x1…x9; in the air, the flight's: domain/gears.ts Marchas).
    ...gearMoves((dir) => shiftGear(dir)),
    // T56 (D51: «no entiendo para qué sirve ZR; si quiero dejar de volar simplemente lo cancelo en el grimorio»): no ZR
    // «Al suelo»: she stops flying by cancelling «Volar»; ZR stays free in the air as on her feet.
  ],
};
const pad = GamePad.use(root, "santuario-3", padSetup);
let climbCheck = 0;

/** T45 (D35), T48 (D40): the spell «Volar» in this scene (magia/domain/vuelo.ts): take off, or land. */
const volarAqui = {
  accion: () => alLanzarVolar({ volando: vuelo.flying }),
  hacer: (a: AccionVolar): string | undefined => {
    if (a === "despegar") {
      if (!vuelo.takeOff(body, yaw)) return "aquí no puedes despegar";
      walk.facing = yaw;
      // Back to «Mover» by itself (T55): the sticks carry her, A «Subir» and X «Bajar».
      GamePad.grimorio(false);
      return void refreshPad();
    }
    aterrizando = true;
    refreshPad();
    return undefined;
  },
};
/** T74: the gears on foot and in the water (the first, her pace), without B (domain/gears.ts `Marchas`). */
const marchas = new Marchas();
const medioMarcha = (): MedioMarcha => (body.motion === "agua" ? "agua" : "suelo");
/** Running (or the fast crawl): a gear above her pace; flying, never (the flight has its own gears). */
const corre = (): boolean => !vuelo.flying && marchas.corre(medioMarcha());
/** One gear up or down (◀ ▶), shown over the moving stick. */
function shiftGear(dir: 1 | -1): void {
  if (vuelo.flying) {
    const was = vuelo.gear;
    if (vuelo.shiftGear(dir) !== was) say(`Marcha x${vuelo.gear}: ${(VUELO.flyMs * vuelo.gear).toFixed(0)} m/s`, 2);
  } else {
    const m = medioMarcha();
    if (!marchas.shift(m, dir)) return;
    if (m === "agua") {
      walk.swimGear = marchas.gear("agua");
      say(`Marcha «${marchas.etiqueta("agua")}»: ${(SWIM_MS * (marchas.corre("agua") ? ACCELERATE_X : 1) * walk.swimGear).toFixed(1).replace(".", ",")} m/s nadando`, 2);
    } else {
      walk.gear = marchas.gear("suelo");
      say(`Marcha «${marchas.etiqueta("suelo")}»${marchas.corre("suelo") ? `: ${runGearMs(SPRINT_MS, walk.gear).toFixed(1).replace(".", ",")} m/s corriendo` : ""}`, 2);
    }
  }
  flyPadKey = "";
  // In a duel only L and R are the gears' (its A, X and ZR are its own).
  if (mode.kind === "duelo" || mode.kind === "duelo-fauna") muestraMarchas();
  else refreshPad();
}
/** The gear now on L and R and over the stick (flying, the flight's). */
function muestraMarchas(): void {
  if (vuelo.flying) return showGears(pad, (t) => walker.moveTag(t), vuelo.gear, "vuelo");
  const m = medioMarcha();
  showMarcha(pad, (t) => walker.moveTag(t), marchas.etiqueta(m), m === "agua" ? "nado" : "paso");
}
/**
 * A, X and B change in the air (T48, D40; magia/domain/vuelo.ts `MANDO_VUELO`): held, A «Subir» and X «Bajar» (T56,
 * D51: ZR free, as on foot), and L/R the gear, shown over the moving stick. B is the run toggle everywhere: «Correr» on foot,
 * «Acelerar» swimming and flying (Berón 2026-12-07), lit as it was. On her feet, A «Saltar», X «Trepar», ZR free, and
 * L/R free again unless she runs or swims (the flying gear is kept for the next flight).
 */
let flyPadKey = "";
function refreshPad(): void {
  // (In a friendly duel the pad is the duel's: its keys come back with `backToPad`.)
  if (mode.kind === "duelo" || mode.kind === "duelo-fauna") return;
  const flying = vuelo.flying;
  const enPuerta = enElVacio();
  const k = `${flying}|${aterrizando}|${vuelo.gear}|${marchas.i.suelo}|${marchas.i.agua}|${body.motion}|${grimorio.vuela}|${enPuerta}`;
  if (k === flyPadKey) return;
  flyPadKey = k;
  if (enPuerta) {
    pad.setButton("A", { letter: "A", label: PUERTA.reino.no, key: "Space" });
    pad.setButton("X", undefined);
    pad.setButton("B", undefined);
    pad.setButton("ZR", undefined);
  } else if (flying) {
    pad.setButton("A", { letter: "A", ...MANDO_VUELO.A, key: "Space" });
    pad.setButton("X", { letter: "X", ...MANDO_VUELO.X, key: "KeyC" });
    pad.setButton("ZR", undefined);
    pad.enable("X", true);
    pad.setButton("B", undefined);
    showGears(pad, (t) => walker.moveTag(t), vuelo.gear, "vuelo");
  } else {
    flyUp = flyDown = false;
    // T54 (D49): with «Volar» on, A «Subir» takes her up again (free); else it jumps.
    pad.setButton("A", grimorio.vuela ? { letter: "A", ...MANDO_POSADA.A, key: "Space" } : { letter: "A", label: "Saltar", key: "Space" });
    pad.setButton("X", { letter: "X", label: "Trepar", key: "KeyC" });
    pad.setButton("ZR", undefined);
    pad.setButton("B", undefined);
    // T74: always the gears, from her pace up.
    const m = medioMarcha();
    showMarcha(pad, (t) => walker.moveTag(t), marchas.etiqueta(m), m === "agua" ? "nado" : "paso");
  }
}

// --- Saving (docs/design/partidas.md) ----------------------------------------------------------------------------------
const book = savedGames();
// T121 (D158): the tower's catch and lift-off, the kingdom emptied while it lifts off, the 6's orders on their way.
const recepcionVida = montarRecepcionVida({ scene, L, reino: REINO_Z, maestros: biome.maestros.vida, slots: () => book.list().slots, say });
const autoSave = new AutoSave();
const session = playSession();
let slot = session.slotId;
let lastIsland = island();
if (session.resume) {
  const s = session.resume.state as AerialState;
  days = s.boardDays;
  // D112: through the door she arrives at the zone's arrival (startPoint), not where the save had her.
  // D8: the system starts its turn again with the game (centro.t 0): the frame's and the ship's coordinates are one.
  enMarco = GIRA && !!aBordo(s.at);
  const b = llegadaEscena() || puntoNaveEscena() ? undefined : placeAt(worldAt(s.at.x, s.at.z, s.at.y), s.at.x, s.at.y + 0.01, s.at.z);
  if (b) body = b;
  if (typeof s.yaw === "number") yaw = s.yaw;
  say(`Partida ${session.resume.id} recuperada: ${session.resume.summary.vehicle} · ${session.resume.summary.place}`, 5);
} else if (!slot) say("Las ranuras de partidas están llenas: esta partida no se guarda (borra una en el engranaje del inicio)", 6);
// A new game: the reception of the initiation (T21), by the insects in charge under the Magnate.
else say(`${RECEPCION.texto}. Para pasar al santuario 4, supera a los ${ENCARGADOS.length} insectos gigantes en sus exámenes`, 7);
let lastSaved: { reason: string; ok: boolean; why?: string } | undefined;
if (session.resume) for (const n of (session.resume.state as AerialState).posts ?? []) passed.add(n);
// D119 (T95): the permit for the 3's rocket, kept by the 2's game; the 3 also finds it in any game of the 2.
permisoGuardado = !!(session.resume?.state as AerialState | undefined)?.permisoCohete || (NIVEL === 3 && permisoEnPartidas(book.list().slots));
if (session.resume) for (const id of (session.resume.state as AerialState).insectos ?? []) if (encargadoById(id)) superados.add(id);
// Games saved before the grimorio: the spells of the insects already bonded.
for (const id of superados) grimorio.aprender(encargadoById(id)!.hechizo.id);
// Her needs as they were (a game saved before they were kept starts with a new game's).
if (session.resume) domenica.restore((session.resume.state as AerialState).member);
if (session.resume) abeja?.restore(session.resume.state as AerialState);
// D1: each goes to her post of today (the posts rotate every day: application/rotacion.ts); D45: to train, and in a
// block with no shift, to the area the rotation gives her that hour; D46: she eats at her seat of the restaurant.
const crowd = new TrainerCrowd(L, stages, TRAINERS, hour(), (t) => entrenadoraDelDia(t.id, dia())!.shift, {
  areaOf: (t, h) => areaDe(t.id, h, dia()),
  areaSpot: (id, a) => sitioEnArea(L, id, a, hour(), dia()),
  comedorSpot: (id) => sitioEnComedor(L, id),
});
if (NIVEL === 2) crowd.enAgua = (x, y, z) => !!waterAt(walkIndex.near(x, z, y), x, y, z);
marcoEscena.add(crowd.root);
// Every human we have (reglas.md §6.6), but the trainers whose workday has them in this scene now (application/gente.ts).
const escenaGente = NIVEL === 2 ? "nave" : (ZONA ?? "reino");
const gente = new GenteEscena({
  quienes: HUMANOS,
  corros: corrosS23(L, escenaGente),
  pisa: pisaS23(L),
  llega: startPoint,
  ausente: (nombre) => crowd.positions().some((q) => trainerById(q.id).name === nombre && (escenaGente === "nave" ? inHall(q.x, q.z) : zonaDePunto(q, SUELO_ISLA) === escenaGente)),
});
marcoEscena.add(gente.root);
// D7: the class of elementals over the sea, 16–18 (s3-clase.ts): the maestros and the people of the day teach the newcomers.
const clase = new S3Clase(outside, fueraPlan.clase, {
  mar: () => marFuera,
  salidas: fueraPlan.salidas,
  dentroDeLaNave: inHall,
  crowd,
  maestros: biome.maestros,
  alumna: grimorio.g,
  say,
  nombre: (id) => (encargadoById(id) ? Nombre(encargadoById(id)!) : trainerById(id).name),
  libre: () => mode.kind === "libre" && !duel.visible,
});
function saveNow(reason: string, en?: { readonly x: number; readonly y: number; readonly z: number }): boolean {
  autoSave.saved(clock);
  // Gone through the door (or into level 6): the page is leaving, its last save is made.
  if (!slot || leaving) return false;
  // Mid-flight or mid-ride she is kept where it began: a pad or a lift stop is a place to come back to; mid-fall (D112),
  // the floor of the kingdom she left; through the door, her arrival in the other zone.
  const from = mode.kind === "vuelo" ? (mode.legs[0]!.from as IslandId) : mode.kind === "mano" ? mode.from : undefined;
  const at = en ?? (from ? byPoint.get(islandById.get(from)!.arrival)! : REINO_Z && body.y < UMBRAL ? ultimoSuelo : body);
  const isl = from ?? islandOf(L, L.areas.find((a) => a.point && byPoint.get(a.point) === at)?.id ?? body.area) ?? island();
  const state: AerialState = { boardDays: days, at: { x: at.x, y: at.y, z: at.z, island: isl }, yaw, k: L.k, settings: { ajustes: settings.serialized() }, posts: [...passed].sort((a, b) => a - b), ...(tengoPermiso() ? { permisoCohete: true } : {}), insectos: [...superados].sort(), grimorio: grimorio.g.snapshot(), member: domenica.snapshot(), ...abeja?.snapshot(), ...(zonaDestino ? { zona: zonaDestino } : {}) };
  const area = L.areas.find((a) => a.id === body.area)?.label ?? ISLAND_NAME[isl];
  const r = book.save(slot, { level: NIVEL === 2 ? MARINO_LEVEL : AERIAL_LEVEL, boardDay: boardDayOf(days), summary: { vehicle: ISLAND_NAME[isl], place: area }, state });
  lastSaved = { reason, ok: r.ok, ...(r.ok ? {} : { why: r.why }) };
  if (!r.ok) say(r.why);
  return r.ok;
}
document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && saveNow("ocultar"));
window.addEventListener("pagehide", () => saveNow("ocultar"));

// --- Each frame ------------------------------------------------------------------------------------------------------
const tmp = new THREE.Vector3();
const focusAt = new THREE.Vector3();
const camPos = new THREE.Vector3();
const camAt = new THREE.Vector3();
const camUp = new THREE.Vector3(0, 1, 0);

/** Move her by up to `d` metres towards (x, y, z), in small steps; true when there. */
function moveToward(punto: { x: number; y: number; z: number }, d: number): boolean {
  // D8: a point of the way in her coordinates (aboard a sphere, the frame's).
  const p = alCuerpo(punto);
  let left = d;
  while (left > 1e-6) {
    const dx = p.x - body.x;
    const dz = p.z - body.z;
    const dy = body.motion === "agua" ? p.y - body.y : 0;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.05) return true;
    const s = Math.min(0.25, left, dist) / dist;
    let next = step(worldAt(body.x, body.z), body, { dx: dx * s, dy: dy * s, dz: dz * s });
    if (next === body && body.motion === "agua" && Math.abs(dy) > 0.05) next = step(worldAt(body.x, body.z), body, { dx: 0, dy: Math.sign(dy) * Math.min(0.25, Math.abs(dy)), dz: 0 });
    if (next === body) return false;
    if (Math.hypot(dx, dz) > 0.05) yaw = Math.atan2(-dx, -dz);
    body = next;
    left -= 0.25;
  }
  const close = Math.hypot(p.x - body.x, p.z - body.z) < 0.08 && (body.motion !== "agua" || Math.abs(p.y - body.y) < 0.3);
  return close;
}

function frameRoute(dt: number, m: Extract<Mode, { kind: "ruta" }>): void {
  cruzarMarco();
  const target = m.pts[m.i]!;
  const before = { x: body.x, y: body.y, z: body.z };
  const prev = body;
  const there = moveToward(target, (body.motion === "agua" ? SWIM_MS : WALK_MS) * dt);
  // Onto a tarima (0,18 m, E18) she steps up, not teleports: her height follows at STEP_RISE_MS.
  body = easeStep(prev, body, dt);
  walk.stride += Math.hypot(body.x - before.x, body.z - before.z) * 3;
  m.still = Math.hypot(body.x - before.x, body.y - before.y, body.z - before.z) < 1e-4 ? m.still + dt : 0;
  if (!there && m.still > 1.5) {
    // Stuck on a corner (should not happen: layout.test.ts walks every link): stop and give her the controls.
    mode = { kind: "libre" };
    return say("Se ha quedado atascada: sigue tú con el joystick");
  }
  if (!there) return;
  // At a lift stop whose next point is a stop of the same lift: that edge is ridden, to the last stop in a row.
  const next = m.pts[m.i + 1];
  if (next && target.lift && next.lift && target.lift.id === next.lift.id) {
    const lift = L.lifts.find((l) => l.id === target.lift!.id)!;
    let j = m.i + 1;
    while (m.pts[j + 1]?.lift?.id === lift.id) j++;
    const rest = { ...m, i: j + 1, still: 0 };
    ride(lift, target.lift.stop, m.pts[j]!.lift!.stop, () => {
      if (rest.i < rest.pts.length) mode = rest;
      else {
        mode = { kind: "libre" };
        rest.then?.();
      }
    });
    return;
  }
  // At a place one flies from whose next point is another (D42, T51: no carpets): one flight, to the last of the run,
  // round the spheres and through their doors.
  if (next && target.fly && next.fly) {
    let j = m.i + 1;
    while (m.pts[j + 1]?.fly) j++;
    const rest = { ...m, i: j + 1, still: 0 };
    flyBetween(target, m.pts[j]!, entradaName(m.pts[j]!.id), () => {
      if (rest.i < rest.pts.length) mode = rest;
      else rest.then?.();
    });
    return;
  }
  // Through a gate of the mountain: from its sill outside to its dock in the hall, or back (a scene change).
  if (next && target.gate && next.gate === target.gate) {
    placeAtPoint(next.id);
    m.i += 2;
    m.still = 0;
    if (m.i >= m.pts.length) {
      mode = { kind: "libre" };
      m.then?.();
    }
    return;
  }
  m.i++;
  if (m.i >= m.pts.length) {
    mode = { kind: "libre" };
    m.then?.();
  }
}

function frameLift(dt: number, m: Extract<Mode, { kind: "ascensor" }>): void {
  m.t += dt;
  const a = m.lift.stops[m.from]!.y;
  const b = m.lift.stops[m.to]!.y;
  const y = cabHeight(a, b, m.t, LIFT.value);
  parts.cabs.get(m.lift.id)?.position.setY(y);
  if (!m.calling) body = { ...body, x: m.lift.x, z: m.lift.z, y };
  if (m.t >= liftSeconds(Math.abs(b - a), LIFT.value)) {
    cabAt.set(m.lift.id, m.to);
    const then = m.then;
    if (!m.calling) {
      placeAtPoint(m.lift.stops[m.to]!.point);
      mode = { kind: "libre" };
    }
    then?.();
  }
}

function frameFlight(dt: number, m: Extract<Mode, { kind: "vuelo" }>): void {
  const leg = m.legs[m.i]!;
  const c = crafts[leg.craft];
  m.t += dt;
  const pose = legPose(leg, m.t, c);
  const craft = leg.craft === "helicoptero" ? heli : rug;
  heli.group.visible = leg.craft === "helicoptero";
  rug.group.visible = leg.craft === "alfombra";
  craft.group.position.set(pose.x, pose.y, pose.z);
  craft.group.rotation.y = pose.heading;
  heli.rotor.rotation.y += dt * 20;
  craft.seat.getWorldPosition(tmp);
  body = { ...body, x: tmp.x, y: tmp.y - 0.45, z: tmp.z };
  if (m.t >= leg.seconds) {
    m.i++;
    m.t = 0;
    if (m.i >= m.legs.length) {
      heli.group.visible = rug.group.visible = false;
      const dest = islandById.get(m.to)!;
      placeAtPoint(dest.arrival);
      // Out of the craft she faces the island (its middle: the tree on a cap, the deck on the sea pad).
      yaw = Math.atan2(-((dest.rect.x0 + dest.rect.x1) / 2 - body.x), -((dest.rect.z0 + dest.rect.z1) / 2 - body.z));
      pitch = 0;
      mode = { kind: "libre" };
      avatar.pose("stand");
      fade();
      say(`En ${islandById.get(m.to)!.name}`);
    }
  }
}

function frameFree(dt: number): void {
  // Moved by something else (a teleport, a gate, a saved game) while flying: on her feet there.
  if (vuelo.flying && Math.hypot(vuelo.at.x - body.x, vuelo.at.y - body.y, vuelo.at.z - body.z) > 2) endFlight();
  // D8: in or out of a sphere's bubble, to the turning frame or back.
  cruzarMarco();
  if (vuelo.flying) return frameFly(dt);
  const c = walk.carry(dt, body);
  body = c.body;
  if (c.busy) return;
  if (REINO_Z && body.motion === "gravedad" && !walk.falling && body.y >= UMBRAL) ultimoSuelo = { x: body.x, y: body.y, z: body.z };
  // D60: a bubble of air going round (the solar system's) that comes over her as she swims takes her in: she falls to
  // its bottom's water.
  if (body.motion === "agua" && place === "dentro" && airAt(worldAt(body.x, body.z), body.x, body.y, body.z)) return void (body = walk.fallFrom(body));
  if ((climbCheck -= dt) <= 0) {
    climbCheck = 0.3;
    pad.enable("X", !!walk.climbAhead(body, yaw, grimorio.trepa?.maxM));
  }
  const mv = walker.move();
  const before = body;
  body = walk.move(dt, body, { ...mv, yaw, pitch, run: corre(), gear: walk.gear, boost: body.motion === "agua" ? grimorio.nado : grimorio.paso });
  if (!walk.falling && !walk.climbing && walk.jumpClock < 0) body = easeStep(before, body, dt);
  // D1 (pendientes.md): in the 2, swimming (not only flying) never goes through the kraken's body either.
  if (emblemaS2 && body.motion === "agua") body = fueraDelKraken(body);
  // (D76, T67: the sea is water again: falling into it she swims, as on the other levels. T62 had cast «Volar» by itself
  // on touching its sea of clouds.)
}

/** A frame in the air (T48, aerial-sanctuary/domain/vuelo-libre.ts); landing, straight down until she touches. */
function frameFly(dt: number): void {
  const mv = walker.move();
  const was = vuelo.at;
  // T54 (D49): touching the floor or the water lands her only when landing («Volar» cancelled; T56, D51: no ZR).
  const r = vuelo.step(dt, { forward: aterrizando ? 0 : mv.forward, right: aterrizando ? 0 : mv.right, yaw, up: flyUp && !aterrizando, down: flyDown || aterrizando, fast: false, posar: aterrizando });
  if (r.walk) {
    // Touched down: on the top of something (a box, a bed) it is a floor to walk on, as what she climbs.
    if (r.walk.floor) walk.climbed.push({ ...r.walk.floor, area: body.area });
    body = { ...r.walk.body, area: r.walk.body.area || body.area };
    endFlight();
    say(`${body.motion === "agua" ? "Al agua: nadas" : "Te posas"}${grimorio.vuela ? "; «Volar» sigue activo (A te sube)" : ""}`, 2);
    return;
  }
  // D1 (pendientes.md): in the 2, never through the kraken's body.
  const fuera = emblemaS2 ? fueraDelKraken(r.at) : r.at;
  if (fuera !== r.at) vuelo.at = fuera;
  // D59 (T60): the spheres are bubbles of air, no glass: she flies in and out anywhere.
  body = { x: fuera.x, y: fuera.y, z: fuera.z, motion: "gravedad", area: body.area };
  walk.facing = vuelo.facing;
}

function frameBirds(dt: number): void {
  // Inside the mountain the sky's birds are not drawn: nothing to move (the phone's frame).
  if (place === "dentro") return;
  for (const b of birds) {
    const a = (clock * b.speed) / b.r + b.phase;
    let x = home.x + Math.cos(a) * b.r;
    let z = home.z + Math.sin(a) * b.r;
    if (b.far) {
      // The albatross ranges between its home and the energy park, and back.
      const u = 0.5 - 0.5 * Math.cos(clock / 90 + b.phase);
      x = x + (parkC.x - home.x) * u;
      z = z + (parkC.z - home.z) * u;
    }
    const nx = home.x + Math.cos(a + 0.05) * b.r - (home.x + Math.cos(a) * b.r);
    const nz = home.z + Math.sin(a + 0.05) * b.r - (home.z + Math.sin(a) * b.r);
    b.g.position.set(x, b.y + Math.sin(clock * 0.3 + b.phase) * 6, z);
    b.g.rotation.y = Math.atan2(nx, nz);
    const flap = Math.sin(clock * 6 + b.phase) * 0.5;
    b.wings.forEach((w, i) => (w.rotation.z = i ? -flap : flap));
  }
  // Once a second, each turbine looks for birds (EnergySite.ScanNow): one within 200 m stops it.
  if (clock >= scanAt) {
    scanAt = clock + 1;
    parts.turbines.forEach((t, i) => {
      const hub = { x: t.x, y: t.group.position.y + TURBINE.value.hubM, z: t.z };
      const d = birds.map((b) => Math.hypot(b.g.position.x - hub.x, b.g.position.y - hub.y, b.g.position.z - hub.z));
      turbineStops[i] = scan(turbineStops[i]!, clock, d, BIRD_STOP.value);
    });
  }
  molinos?.update(dt);
  recepcionVida.update(dt);
  parts.turbines.forEach((t, i) => {
    if (!turbineStops[i]!.stopped) t.rotor.rotation.z += dt * 2.5;
  });
  for (const r of parts.rotors) r.rotation.y += dt * 1.2;
  void dt;
}

let sideMoves = -1;
let sideTurned = false;
/** The middle of a post's pair: her first spot and the trainer. */
function postCentre(st: Stage): { x: number; z: number } {
  const her = Object.values(st.her)[0] ?? st.lap!.from;
  return { x: (her.x + st.trainer.x) / 2, z: (her.z + st.trainer.z) / 2 };
}
/**
 * The shared lens over the band the sheet leaves (reto-focus.ts), on while any challenge's sheet is open (the posts,
 * the services, the flights, the field table): measured from the sheet itself (sheet-band.ts), so the panel and the
 * HUD view each frame the stage in their own free band, and measured again when the sheet changes (the view toggled).
 */
let lensOn = false;
let lensKey = "";
let lensFrame = 0;
function retoLens(force = false): void {
  const want = duel.visible;
  if (!force && want === lensOn && (!want || (lensFrame++ & 15) !== 0)) return;
  const band = want ? sheetBand() : undefined;
  const key = want ? (band ? `${Math.round(band.top)}-${Math.round(band.bottom)}` : "-") : "";
  if (!force && want === lensOn && key === lensKey) return;
  lensOn = want;
  lensKey = key;
  sheetLens(camera, want, band ? { band } : {});
}
function updateCamera(dt: number): void {
  const look = walker.look(dt);
  if (mode.kind === "reto" && serviceSteps.framing) {
    // A campus service: she and the service in the band; the camera stick turns round her (reglas.md §3.8).
    serviceSteps.orbit(-look.yaw, look.pitch);
    serviceSteps.frame(dt, camera, rig, avatar);
    return;
  }
  if (mode.kind === "duelo-fauna") {
    duelosFauna?.frame(dt, camera, look);
    return;
  }
  yaw += look.yaw;
  pitch = Math.max(-1.3, Math.min(1.3, pitch + look.pitch));
  if (mode.kind === "duelo") {
    // Side on to the two of them; the camera stick turns round them.
    const c = { x: (mode.her.x + mode.it.x) / 2, y: mode.her.y + 1, z: (mode.her.z + mode.it.z) / 2 };
    const d = 4.6;
    camera.position.set(c.x + Math.sin(yaw) * d * Math.cos(pitch), c.y + 0.5 - Math.sin(pitch) * d, c.z + Math.cos(yaw) * d * Math.cos(pitch));
    camera.lookAt(c.x, c.y, c.z);
    rig.visible = true;
    return;
  }
  // At a simulator, or on a moving machine (the gondola, the plane): its own view; the stick turns round it.
  if (mode.kind === "reto" && (sims.busy ? sims.eye(camPos, camAt) || launch.eye(camPos, camAt, (rigTurn += look.yaw), rig.position) : stage.active && (launch.busy ? launch.eye(camPos, camAt, (rigTurn += look.yaw), rig.position) : (rigs.eye(camPos, camAt, (rigTurn += look.yaw), camUp, rig.position) || (!!nblAgua && (camUp.set(0, 1, 0), nblAgua.eye(camPos, camAt, rigTurn))))))) {
    if (sims.busy) camUp.set(0, 1, 0);
    camera.position.copy(camPos);
    camera.up.copy(camUp);
    camera.lookAt(camAt);
    camera.up.set(0, 1, 0);
    rig.visible = sims.kind !== "alunizaje";
    return;
  }
  if (mode.kind === "reto" && stage.active) {
    // Each beat that moves them, the camera eases side on to her and the trainer again, unless the stick turned it.
    if (stage.moves !== sideMoves) {
      sideMoves = stage.moves;
      sideTurned = false;
    }
    if (look.yaw !== 0) sideTurned = true;
    const side = stage.sideYaw();
    const room = L.areas.find((q) => q.id === stage.room);
    const apart = stage.focus(focusAt);
    if (side !== undefined && !sideTurned) {
      // Of the two sides, the nearer one with room for the shot.
      const near = (g: number) => Math.atan2(Math.sin(g - yaw), Math.cos(g - yaw));
      const opts = [side, side + Math.PI].map((g) => ({ g, turn: near(g), room: room ? roomAlong(room, focusAt, g) : 9 }));
      opts.sort((u, v) => (u.room >= 4 ? 0 : 1) - (v.room >= 4 ? 0 : 1) || Math.abs(u.turn) - Math.abs(v.turn));
      yaw += opts[0]!.turn * Math.min(1, dt * 2.5);
    }
    // The post's challenge: the camera frames her and the trainer (reto-focus.ts, framePair), in the strip the sheet
    // leaves (the shared lens); the camera stick turns round them.
    yaw = framePair(camera, focusAt, apart, yaw, pitch, room, look.yaw !== 0, dt, stagesEye());
    rig.visible = true;
    return;
  }
  const free = mode.kind === "libre";
  const moving = mode.kind === "ruta" || walker.move().forward !== 0 || walker.move().right !== 0;
  const sprinting = free && !vuelo.flying && !walk.jump && moving && corre() && body.motion === "gravedad";
  // Felt as in sanctuary 1: the jump lifts her, the head dips in the crouch and bobs at a sprint, the view widens.
  const { hop, dip, fov: wide } = walk.feel(sprinting, grimorio.ojo * Math.min(1, grimorio.talla));
  const fov = BASE_FOV + wide;
  if (Math.abs(camera.fov - fov) > 0.05) {
    camera.fov += (fov - camera.fov) * Math.min(1, 6 * dt);
    camera.updateProjectionMatrix();
  }
  // In the air too: an impulse takes her to any side without turning.
  if (!free || !thirdPerson || (vuelo.flying && !vuelo.enAgua)) walk.facing = yaw;
  rig.position.set(body.x, body.y + hop, body.z);
  rig.rotation.set(0, (thirdPerson ? walk.facing : yaw) + Math.PI, 0);
  if (mode.kind === "acto") {
    // In bed or at the table: seen from beside her; the camera stick turns round her.
    const a = mode.at;
    rig.position.set(a.x, a.y, a.z);
    const d = mode.dist ?? 3.2;
    // In a bed on the wall (the residence's), all in the wall's frame: she lies on it, the camera turns over it.
    const fq = a.up ? new THREE.Quaternion().setFromUnitVectors(Y_AXIS, new THREE.Vector3(a.up.x, a.up.y, a.up.z)) : new THREE.Quaternion();
    rig.quaternion.copy(fq).multiply(new THREE.Quaternion().setFromAxisAngle(Y_AXIS, a.yaw));
    const off = new THREE.Vector3(Math.sin(yaw) * d * Math.cos(pitch), 1.6 - Math.sin(pitch) * d, Math.cos(yaw) * d * Math.cos(pitch)).applyQuaternion(fq);
    camera.position.set(a.x + off.x, a.y + off.y, a.z + off.z);
    // A camera of its own (the 2's submarine in its shaft: from below, along the shaft).
    if (mode.mira) camera.position.set(mode.mira.x, mode.mira.y, mode.mira.z);
    camera.up.copy(Y_AXIS).applyQuaternion(fq);
    camera.lookAt(new THREE.Vector3(0, 0.5, 0).applyQuaternion(fq).add(rig.position));
    camera.up.set(0, 1, 0);
    rig.visible = true;
    avatar.pose(mode.pose);
    avatar.update(dt);
    return;
  }
  if (mode.kind === "vuelo" || mode.kind === "mano" || (mode.kind === "reto" && (heli.group.visible || rug.group.visible))) {
    // A chase view of the craft; the camera stick turns round it (reglas.md §3.8: the camera is never stuck).
    const isRug = rug.group.visible;
    const craft = isRug ? rug.group : heli.group;
    const dist = isRug ? 9 : 34;
    const c = craft.position;
    camera.position.set(c.x + Math.sin(yaw) * dist * Math.cos(pitch - 0.25), c.y + 4 + Math.sin(0.25 - pitch) * dist, c.z + Math.cos(yaw) * dist * Math.cos(pitch - 0.25));
    camera.lookAt(c.x, c.y + 2, c.z);
    rig.visible = isRug;
    return;
  }
  // Her size (her spell of size, T23): the eye and the camera's distance grow with her.
  const T = grimorio.talla;
  // T54: in an insect form her eyes are lower (grimorio.ojo).
  const eye = body.y + hop + EYE_M * T * grimorio.ojo + dip;
  // Seen from behind the camera rises only a little with the jump, so she is seen to leave the floor (Berón 2026-11-28).
  if (thirdPerson) {
    const d = 3.6 * T;
    // T56 (D52): small (the «Insecto» size, 7 cm) the camera's lift shrinks with her, so that she is still in sight.
    const k = Math.min(1, T);
    const lb = walker.libre(dt, pitch, -1.3, 1.3, moving);
    const cy = yaw + lb.yaw;
    const cp = pitch + lb.pitch;
    camera.position.set(body.x + Math.sin(cy) * d * Math.cos(cp), eye - hop * 0.75 + 0.4 * k - Math.sin(cp) * d, body.z + Math.cos(cy) * d * Math.cos(cp));
    camera.lookAt(body.x, eye - hop * 0.75 - 0.2 * k, body.z);
    rig.visible = true;
  } else {
    camera.position.set(body.x, eye, body.z);
    camera.rotation.set(pitch, yaw, 0);
    rig.visible = false;
  }
  const cw = waterAt(worldAt(camera.position.x, camera.position.z, camera.position.y), camera.position.x, camera.position.y, camera.position.z);
  const under = !!cw && camera.position.y < cw.yTop && camera.position.y > cw.yBottom;
  underwater.set(under && (isClearWater(cw.id) ? "nave" : true));
  bajoAgua.classList.toggle("on", under && isClearWater(cw.id));
  avatar.wearMask(body.motion === "agua" || (vuelo.flying && vuelo.enAgua));
  // Flying (T48; Berón 2026-12-30) no limb moves her: she leans where she goes, facing where she looks, and her impulses
  // are seen (impulso-vuelo.ts). In the water she swims, laid along her way.
  const v = vuelo.v;
  const enRuta = mode.kind === "volando";
  const bajo = vuelo.flying ? vuelo.enAgua : enRuta && NIVEL === 2 && !!waterAt(worldAt(body.x, body.z, body.y), body.x, body.y + 0.8, body.z);
  const flying =
    free && vuelo.flying
      ? { climb: Math.atan2(v.y, Math.hypot(v.x, v.z)), superhero: vuelo.gear >= 6, rumbo: rumboDe(v, yaw), agua: bajo }
      : mode.kind === "volando"
        ? { climb: mode.climb, superhero: true, rumbo: rumboDe(impulsoElla.velocidad, yaw), agua: bajo }
        : undefined;
  // (In another form, that form's own flight, grimorio-jugadora.ts: who has wings beats them and gives no impulse.)
  porImpulsos = !!flying && !bajo && !FORMAS_ALADAS.includes(grimorio.forma);
  poseOnFoot(avatar, walk, { body, moving: flying ? mode.kind === "volando" || Math.hypot(v.x, v.y, v.z) > 0.8 : moving, sprinting, lotus: settingsPanel.visible, clock, flying }, dt);
}

/** D8 (T131): a group turned `a` round the Sun's vertical (as domain/marco-giro.ts deMarco: three.js rotation.y). */
function ponerGiro(g: THREE.Object3D, a: number): void {
  if (g.rotation.y === a) return;
  const o = deMarco({ x: 0, y: 0, z: 0 }, a);
  g.rotation.y = a;
  g.position.set(o.x, o.y, o.z);
}
/** D8: the camera's pose in her coordinates, kept while it is drawn in the ship's (for whoever eases it from its last). */
const camCuerpo = { p: new THREE.Vector3(), q: new THREE.Quaternion(), girada: false };
const qGiro = new THREE.Quaternion();
const ojoMarcoV = new THREE.Vector3();
/** D8: the camera (drawn in the ship's coordinates) in the turning frame. */
function camEnMarco(): THREE.Vector3 {
  const m = aMarco(camera.position, giro());
  return ojoMarcoV.set(m.x, m.y, m.z);
}
function camaraEnCuerpo(): void {
  if (!camCuerpo.girada) return;
  camera.position.copy(camCuerpo.p);
  camera.quaternion.copy(camCuerpo.q);
  camCuerpo.girada = false;
}
/** D8: aboard, her figure, her spells and the camera from the turning frame to the ship (where the scene is drawn). */
function camaraAlMundo(): void {
  if (!GIRA) return;
  const a = enMarco ? giro() : 0;
  ponerGiro(cuerpoG, a);
  if (a === 0) return;
  camCuerpo.p.copy(camera.position);
  camCuerpo.q.copy(camera.quaternion);
  camCuerpo.girada = true;
  const w = deMarco(camera.position, a);
  camera.position.set(w.x, w.y, w.z);
  camera.quaternion.premultiply(qGiro.setFromAxisAngle(Y_AXIS, a));
}

/** The fixed eye of the open post's stage (inside the hypobaric chamber), if it has one. */
function stagesEye(): { x: number; y: number; z: number } | undefined {
  for (const st of stages.values()) if (mode.kind === "reto" && stationFor(st.post)?.chore.id === mode.what) return st.eye;
  return undefined;
}

/**
 * Inside the mountain (montana-hueca.md): bright and without shadows, the light even from every side (the panels of
 * the roof), the haze the walls' colour. The place she is in is the one drawn (`showPlace`): through a gate, a
 * teleport or a saved game, it changes with her.
 */
function lightHollow(): void {
  if (placeShown > 0 && --placeShown === 0) doneLoading();
  const p = inHall(body.x, body.z) ? "dentro" : "fuera";
  if (p === place) return;
  showPlace(p);
  const inside = p === "dentro";
  // Inside, the same light from above and below (Berón 2026-11-28: «hay luz siendo emitida de todas direcciones…
  // incluso bajo el agua… no es visible que haya emisión de luz pero se ve todo claro»): no lamp, no shadow.
  hemi.intensity = inside ? 2.4 : 1.3;
  hemi.color.set(inside ? 0xfffcf4 : 0xdff2ff);
  hemi.groundColor.set(inside ? 0xf4efe4 : 0x5d6b4f);
  sun.intensity = inside ? 0.15 : 1.7;
  // The fog's reach too: the hall's (HALL_FOG) or the islands' (T32: before, the hall's was lost here).
  if (inside) underwater.setSky(HALL_SKY, HALL_FOG.near, HALL_FOG.far);
  else underwater.setSky(SKY, 900, 5200);
}

function updateBar(): void {
  const busy = mode.kind === "ruta" || mode.kind === "ascensor" || mode.kind === "vuelo" || mode.kind === "volando" || mode.kind === "acto";
  bar.classList.toggle("hidden", !busy);
  document.body.classList.toggle("in-journey", busy);
  if (!busy) return;
  let text = "";
  if (mode.kind === "ruta") {
    const last = mode.pts[mode.pts.length - 1]!;
    const left = Math.hypot(last.x - body.x, last.y - body.y, last.z - body.z);
    text = `<b>${esc(mode.label)}</b><small>Andando · ${Math.round(left)} m</small>`;
  } else if (mode.kind === "ascensor") {
    const rise = Math.abs(mode.lift.stops[mode.to]!.y - mode.lift.stops[mode.from]!.y);
    const left = Math.max(0, liftSeconds(rise, LIFT.value) - mode.t);
    const phase = liftPhase(rise, mode.t, LIFT.value);
    text = mode.calling ? `<b>Llamando al ascensor</b><small>Baja a por ella · ${Math.ceil(left)} s</small>` : `<b>Ascensor a ${esc(mode.lift.stops[mode.to]!.label)}</b><small>${phase === "viajando" ? "Viajando" : phase === "cerrando" ? "Cerrando puertas" : "Abriendo puertas"} · ${Math.ceil(left)} s</small>`;
  } else if (mode.kind === "vuelo") {
    const leg = mode.legs[mode.i]!;
    const left = tripSeconds(mode.legs.slice(mode.i)) - mode.t;
    const ph = legPose(leg, mode.t, crafts[leg.craft]).phase;
    const last = mode.legs[mode.legs.length - 1]!.b;
    const far = Math.hypot(last.x - body.x, last.z - body.z);
    text = `<b>${leg.craft === "helicoptero" ? "Helicóptero" : "Alfombra"} a ${esc(islandById.get(leg.to as IslandId)!.name)}</b><small>${ph === "despegue" ? "Despegando" : ph === "aterrizaje" ? "Aterrizando" : "En vuelo"} · ${far < 1000 ? `${Math.round(far)} m` : `${(Math.round(far / 100) / 10).toLocaleString("es-ES")} km`} · ${duration(left)}</small>`;
  }
  else if (mode.kind === "volando") {
    const left = Math.max(0, mode.r.length - mode.s);
    text = `<b>Volando a ${esc(mode.label)}</b><small>En vuelo · ${Math.round(left)} m</small>`;
  } else if (mode.kind === "acto") text = `<b>${esc(mode.label)}</b><small>${Math.ceil(mode.seconds - mode.t)} s</small>`;
  if (barText.innerHTML !== text) barText.innerHTML = text;
  // Mid-air or in a moving cab there is nothing to stop: it lands or arrives first.
  barStop.hidden = mode.kind === "vuelo" || mode.kind === "volando" || (mode.kind === "ascensor" && !mode.calling);
}

/** Test hook (dev builds or `?prueba`): the last frame's draw calls and triangles, and the game's clock (its steps, s), for tools/experiencia. */
const frameStats = import.meta.env.DEV || new URLSearchParams(location.search).has("prueba") ? { calls: 0, triangles: 0, frames: 0, clock: 0 } : null;
if (frameStats) {
  renderer.info.autoReset = false;
  (window as unknown as { __codeshipFrame: typeof frameStats }).__codeshipFrame = frameStats;
}
let firstFrame = true;
let last = performance.now();
/**
 * O7b: THE 3'S PROTECTION in each zone (protecciones/data/protecciones.ts): in the kingdom, the membrane's thunderstorm (eddies of
 * ice crystals, artificial); on the island, the waterspouts out at sea (natural). In escalation: it rocks her, pushes,
 * then blows her back (on foot, swimming or flying), with its corner message at each step; no animal goes there.
 */
const proteccionZona = ZONA ? new ProteccionEscena(ZONA, outside, REINO_Z ? () => UMBRAL - 150 : (x, z) => Math.max(SEA_Y, SUELO_ISLA(x, z) ?? SEA_Y), renderer.getPixelRatio(), (t, sec) => say(t, sec)) : undefined;
function frameProteccion(dt: number): void {
  if (!proteccionZona || mode.kind !== "libre") return;
  const r = proteccionZona.frame(dt, body);
  if (r.nivel === 0) return;
  const q = proteccionZona.empujar(body, dt);
  if (vuelo.flying) {
    vuelo.at = { ...vuelo.at, x: q.x, z: q.z };
    body = { ...body, x: q.x, z: q.z };
    return;
  }
  // On foot or swimming: through the walk world (never into a solid), in steps of at most 0,6 m.
  const dx = q.x - body.x;
  const dz = q.z - body.z;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.6));
  for (let k = 0; k < n; k++) body = step(worldAt(body.x, body.z), body, { dx: dx / n, dz: dz / n });
}

function frame(now: number): void {
  // rAF can hand a time a little before the first `last`: never a negative step.
  const dt = Math.max(0, Math.min(0.25, (now - last) / 1000));
  last = now;
  dynRes.frame(now);
  // Inside a microcosm: only it moves and is drawn (the sanctuary waits as it was).
  if (microHost.frame(dt) || compuertaHost.frame(dt)) {
    // D10: her spells' clock runs behind a gate too (cooldowns, magic energy): she turns the Light off and on in the trench.
    grimorio.pasaElTiempo(dt);
    if (!leaving) requestAnimationFrame(frame);
    return;
  }
  clock += dt;
  days += dt * BOARD_DAYS_PER_REAL_S;
  // A journey (a route, a lift, a carpet, a flight) takes her off a wall or out of the air: walking again first.
  if (mode.kind !== "libre" && mode.kind !== "acto" && mode.kind !== "reto" && mode.kind !== "duelo-fauna" && vuelo.flying) endFlight();
  refreshPad();
  domenica.tick(dt * BOARD_DAYS_PER_REAL_S, 0.5, 1);
  const m = mode;
  // The moving machines first: she rides them where they are this frame.
  rigs.update(dt, renderer);
  nblAgua?.update(dt);
  launch.update(dt, renderer);
  if (m.kind === "ruta") frameRoute(dt, m);
  else if (m.kind === "ascensor") frameLift(dt, m);
  else if (m.kind === "vuelo") frameFlight(dt, m);
  else if (m.kind === "mano") frameHand(dt, m);
  else if (m.kind === "volando") frameVolando(dt, m);
  else if (m.kind === "acto") frameActo(dt, m);
  else if (m.kind === "duelo") frameDuelo(dt, m);
  else if (m.kind === "reto") {
    if (sims.busy) {
      sims.update(dt);
      avatar.update(dt);
    }
    stage.update(dt);
    if (heliSpin) heli.rotor.rotation.y += dt * 12;
    if (endPost && !stage.busy && !duel.visible) {
      const e = endPost;
      endPost = undefined;
      e();
    }
  } else if (!duel.visible && !nav.visible && !settingsPanel.visible && !areasWindow.visible) {
    frameFree(dt);
    frameProteccion(dt);
  }
  if (mode.kind === "vuelo" || mode.kind === "mano") avatar.pose("lotus");
  grimorio.frame(dt, body);
  tallaRig.scale.setScalar(grimorio.talla);
  crowd.update(dt, hour());
  gente.frame(dt, hour(), dia(), GIRA ? camEnMarco() : camera.position);
  turismo?.frame(dt, camera.position);
  gente.root.visible = NIVEL === 2 ? place === "dentro" : place === "fuera";
  // While the sheet is open only it and the scene show (reglas.md §4.3): the caption only once it closes.
  const cap = mode.kind === "reto" && !duel.visible ? (stage.caption && rigs.readout ? `${stage.caption} · ${rigs.readout}` : stage.caption) : "";
  caption.classList.toggle("hidden", !cap);
  if (caption.textContent !== cap) caption.textContent = cap;
  frameBirds(dt);
  lightHollow();
  if (place === "dentro") {
    centro.update(dt);
    fondoS2?.tick(dt);
    moverAire(L.hollow.aire, aireFijas, centro.t);
    if (pielPisos) pielPisos.uniforms.time!.value = clock;
  }
  // D8 (T131): what goes in the spheres turned with them (the frame); her figure and spells, with her coordinates.
  if (GIRA) {
    const a = giro();
    ponerGiro(sistema, a);
    ponerGiro(marcoEscena, a);
  }
  guideMission(dt);
  // D8: the masters live in the turning frame (her, and the eye they are drawn for, in it).
  const ojoMarco = GIRA ? camEnMarco() : undefined;
  biome.update(dt, days, hour(), { ...body, ...enElMarco() }, clock, camera, GIRA && !enMarco ? yaw - giro() : yaw, ojoMarco);
  consolaS2?.update(cuerpoPara(consolaS2.at), hour());
  faunaAbisal?.update(dt, dt * BOARD_DAYS_PER_REAL_S, clock, camera.position);
  clase.update(dt, hour(), dia(), body);
  relojDragon = clock;
  if (abeja) abeja.sigueA = siguiendo.activo ? Number(/^(?:la )?abeja n\.º (\d+)/i.exec(siguiendo.label ?? "")?.[1] ?? NaN) : undefined;
  abeja?.update(dt, days, hour(), body, camera);
  // D8: the kraken and the emblem are the ship's (fixed): her there.
  emblemaS2?.update(dt, hour(), camera, { ...body, ...enElMundo() });
  dragon?.update(clock);
  jefes?.frame(dt, anteJefes(), false);
  quetzal?.update(clock);
  poderAire?.acompana(clock, dt, (dragon ?? quetzal)!.estado.fase === "descanso");
  paloma?.animar(clock);
  cortejoAire?.update(clock);
  // O1: the young one behind the grown one, in a row (K2), both in the guardian's wake.
  nidoPaloma?.update(clock, PAREJAS[EMBLEMA_ISLA_S3]!.adulto + MARGEN_APRENDIZ);
  dragonDrones?.update(clock, dt);
  retoLens();
  // Going into the tank: her way in and the camera round it, nothing else moves her.
  // D8: the camera is placed in her coordinates (as it was left the last frame), then drawn in the ship's.
  camaraEnCuerpo();
  porImpulsos = false;
  if (!simTanks.frame(dt, camera, rig, avatar) && !biome.frameReto(dt, camera, rig, avatar)) {
    updateCamera(dt);
    // O7b: the zone's protection rocks the camera as it rocks her.
    proteccionZona?.mecer(camera, yaw);
  }
  impulsoElla.update(dt, porImpulsos ? rig.position : undefined, EYE_M * 1.12 * grimorio.talla);
  camaraAlMundo();
  // T66 (D72): a unique event's cinematic takes the camera (ui/cinematica.ts).
  Cine.camara(camera, dt);
  frameSiguiendo(dt);
  updateBar();
  near = nearestMachine();
  renderCard();
  const aMano = offerPuerta() || biome.offer() || abeja?.offer() || offerMicro() || offerJefes() || offerCarpets();
  if (!offerDueloFauna(dt, !aMano) && !aMano) machinePanel.tick();
  const isl = island();
  sims.showLm(body.area === "entrenamiento:simulador-lm" || sims.kind === "alunizaje");
  // E1 (pendientes.md): past the door's threshold she is in no area of the zone any more: say where she is.
  const fuera = puertaAqui();
  const area = fuera === "isla" ? "Bajo el reino, sobre el mar de nubes" : fuera === "reino" ? "Sobre la isla, bajo la capa de nubes" : L.areas.find((a) => a.id === body.area)?.label;
  const flying = mode.kind === "vuelo" || (mode.kind === "mano" && !mode.s.onGround);
  // T108: on the island, its own name (the training island's is the kingdom's: «Reino de las nubes»).
  const islName = ISLA_Z && isl === "entrenamiento" ? "La isla" : islandById.get(isl)!.name;
  const where = `${clockText(hour())} · ${vuelo.flying ? `Volando x${vuelo.gear} · ` : ""}` + (flying && !fuera ? "En vuelo" : mode.kind === "ascensor" && !mode.calling ? `${islName} · Ascensor del tronco` : `${islName}${area && area !== islName ? ` · ${area}` : ""}`);
  const enHangar = dragonDrones && body.area === HANGAR_DRONES ? ` · Dragón: ${dragonDrones.fase === "recarga" ? `cargando ${Math.round(100 * dragonDrones.bateria)} %, despega en ${Math.ceil(dragonDrones.quedaS / 60)} min` : dragonDrones.fase === "ronda" ? `de ronda, vuelve en ${Math.ceil(dragonDrones.quedaS / 60)} min` : dragonDrones.fase === "aterriza" ? "aterrizando" : "despegando"}` : "";
  // D135: where its card in the Map takes her (D143: the island's start), what the dragon does.
  const enMirador = dragon && L.areas.find((a) => a.id === body.area)?.point === L.areas.find((a) => a.id === DRAGON_AREA)?.point ? ` · El dragón: ${dragon.estado.label}` : "";
  if (whereEl.textContent !== where + enHangar + enMirador) whereEl.textContent = where + enHangar + enMirador;
  if (toastUntil && clock > toastUntil) {
    toast.classList.remove("on");
    toastUntil = 0;
  }
  if (isl !== lastIsland && mode.kind === "libre") {
    lastIsland = isl;
    autoSave.mark("llegada");
  }
  const due = autoSave.due(clock);
  if (due) saveNow(due);
  // D110: only the people in this zone of the 3 (the others are in its other scene).
  crowd.lod(GIRA ? camEnMarco() : camera.position, (x, z, y) => inHall(x, z) === (place === "dentro") && (!ZONA || zonaDePunto({ x, y, z }, SUELO_ISLA) === ZONA));
  // D111: the kingdom's sky from where the camera is (falling, the sea of clouds comes up).
  if (cieloS3 && place === "fuera") cieloS3.update(hour(), camera);
  cieloReino?.update(camera, alturaReino(camera.position.y));
  renderer.render(scene, camera);
  if (frameStats) {
    frameStats.calls = renderer.info.render.calls;
    frameStats.triangles = renderer.info.render.triangles;
    frameStats.frames++;
    frameStats.clock = clock;
    renderer.info.reset();
  }
  if (firstFrame) {
    firstFrame = false;
    performance.mark("codeship-primer-fotograma"); doneLoading(); // its loading screen goes (ui/loading-screen.ts)
    dynRes.pause(now, 5);
  }
  if (!leaving) requestAnimationFrame(frame);
}
autoSave.saved(0);
window.addEventListener("resize", () => {
  retoLens(true);
  renderer.setSize(window.innerWidth, window.innerHeight);
});
window.addEventListener("keydown", (e) => {
  if (e.code === "KeyV" && !e.repeat && !(e.target as HTMLElement).closest("input, textarea")) toggleView();
});
const llegadaZona = llegadaEscena();
if (!llegadaZona) say(NIVEL === 2 ? "La nave de agua: empieza la iniciación. Fuera de las burbujas se nada; dentro de ellas se respira, se anda y se vuela. Las misiones están en «+» del mando" : ISLA_Z ? "La isla, bajo las nubes: para subir al reino de las nubes, vuela por encima de todo lo de la isla y de la cumbre" : "El reino de las nubes, a 40 km: empieza la iniciación. Las misiones están en «+» del mando; para bajar a la isla, vuela hacia abajo, bajo todos los pisos", 6);
// D156 (T118): through the door she comes in flying, with the whole pad: under the kingdom (just over its threshold) or
// over the island (just under it), over where she left the other zone, at the nearest free place.
if (ZONA && llegadaZona && llegadaZona.como !== "mapa") {
  const en = llegadaZona.en ?? { x: startPoint.x, z: startPoint.z };
  const libre = (q: { x: number; y: number; z: number }): boolean => {
    const m = mundoVuelo(worldAt(q.x, q.z, q.y), ISLA_Z ? ROOF : undefined);
    const dentro = (b: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }) => q.x > b.x0 - 3 && q.x < b.x1 + 3 && q.z > b.z0 - 3 && q.z < b.z1 + 3 && q.y > b.y0 - 4 && q.y < b.y1 + 4;
    return !m.boxes.some(dentro) && !m.walk.waters.some((w) => dentro({ ...w, y0: w.yBottom, y1: w.yTop })) && (SUELO_ISLA(q.x, q.z) ?? -Infinity) < q.y - 10;
  };
  const p = llegadaEnVuelo(ZONA, en, UMBRAL, libre);
  body = { ...body, x: p.x, y: p.y, z: p.z, motion: "gravedad" };
  grimorio.activarEstados([VOLAR.id], true);
  vuelo.takeOff(body, yaw);
  walk.facing = yaw;
  refreshPad();
  say(llegadaZona.como === "cayendo" ? "Bajo el mar de nubes, sobre la isla, volando: baja cuando quieras (X)" : "Bajo el reino de las nubes, volando: sube a los pisos (A)", 6);
} else if (llegadaZona) say(ISLA_Z ? "La isla, bajo las nubes" : "El reino de las nubes, a 40 km", 4);
// The hall's shaders, made behind the loading screen (precalentar.ts, T17).
void warmUp(renderer, inside, camera, [hemi, sun], new THREE.Fog(HALL_SKY, HALL_FOG.near, HALL_FOG.far));
requestAnimationFrame(frame);

// Test hook for the experience suite (only in dev builds or with `?prueba`) (tools/experiencia/s3-recorrido.mjs) and the QA cases.
if (frameStats) (window as unknown as { codeshipS3: unknown }).codeshipS3 = {
  layout: L,
  // D135 (T104): the dragon (its round and its state); D121 (T94): the dragon of drones, phase 2 (undefined).
  dragon,
  /** The kingdom's two final bosses. */
  jefes,
  // B2 (D163): the island's guardian, the Quetzalcoatlus (only on the island).
  quetzal,
  paloma,
  // O16: «Personajes» → «Ir» by id, and whom she follows now.
  goToTrainer,
  get siguiendo() {
    return siguiendo.label;
  },
  /** Test hook (O16): stop following, as moving the stick does. */
  dejarDeSeguir() {
    siguiendo.parar();
  },
  turismo,
  irAlNodo,
  nidoPaloma,
  dragonDrones,
  // D110, D112 (T88), D156 (T118): the zone, its door's threshold and the door.
  zona: ZONA,
  /** T121 (D158): the reception's life (the catch, the lift-off and its emptying, the 6's orders). */
  recepcionVida,
  umbral: UMBRAL,
  puerta: () => puertaAqui(),
  cambiarZona: (z: ZonaS3) => cambiarZona(z, z === "isla" ? "cayendo" : "subiendo"),
  renderer,
  scene,
  /** D124 (T96): cruzar una compuerta (data/compuertas.ts) y su escena abierta. */
  compuertas: { enter: (id: string) => compuertaHost.enter(id), leave: () => compuertaHost.leave(), get current() { return compuertaHost.current; }, esclusa: () => startEsclusa(), nadando: (destino?: string) => salirNadando(destino) },
  dynRes,
  camera,
  rig,
  tasks,
  missionsWindow,
  openTareas,
  areasWindow,
  nav,
  islandChoices,
  get body() {
    return body;
  },
  /** O7b: the zone's protection (its escalation, its columns) and putting her somewhere to feel it. */
  proteccion: proteccionZona,
  ponerEn(x: number, y: number, z: number) {
    endFlight();
    const b = placeAt(worldAt(x, z, y), x, y, z);
    if (b) body = b;
    else {
      // Nothing to stand or swim on there (the kingdom's sky): flying, as the Mapa leaves her.
      body = { ...body, x, y, z, motion: "gravedad" };
      grimorio.activarEstados([VOLAR.id], true);
      vuelo.takeOff(body, yaw);
    }
  },
  get yaw() {
    return yaw;
  },
  /** Test hook (T101): turn her view. */
  set yaw(v: number) {
    yaw = v;
  },
  set pitch(v: number) {
    pitch = v;
  },
  get mode() {
    return mode.kind;
  },
  get pitch() {
    return pitch;
  },
  get island() {
    return island();
  },
  get near() {
    return near?.id;
  },
  get thirdPerson() {
    return thirdPerson;
  },
  get turbines() {
    return turbineStops;
  },
  get lastSaved() {
    return lastSaved;
  },
  duel,
  trace,
  stage,
  rigs,
  sims,
  crowd,
  gente,
  handPad,
  /** T50: the galactic centre (its clock `t`, its pace `ritmo`). */
  centro,
  /** T64: the 2's deep-sea fauna, for the live checks (the maestros: `biome.maestros`). */
  faunaAbisal,
  get hour() {
    return hour();
  },
  /** Jump the board clock to hour `h` (later today or tomorrow). */
  setHour(h: number) {
    days += ((((h - hour()) % 24) + 24) % 24) / 24;
    crowd.jumped();
    biome.maestros.vida.saltar();
    abeja?.saltar();
  },
  /** The exercise on the sheet now (the journeys' oracle). */
  get exercise() {
    return (duel as unknown as { duel?: { current?: unknown } }).duel?.current;
  },
  get hand() {
    return mode.kind === "mano" ? mode.s : undefined;
  },
  get passed() {
    return [...passed];
  },
  /** T23: her grimorio (the spells she knows, casting one, her size) and the pad's switch. */
  grimorio: {
    get conocidos() {
      return grimorio.g.conocidos.map((h) => h.id);
    },
    get energia() {
      return grimorio.g.energia;
    },
    get talla() {
      return grimorio.talla;
    },
    /** T54 (D49): the state spells on now, the form she has, the selector's options and choosing one. */
    get activos() {
      return grimorio.g.activos.map((h) => h.id);
    },
    get forma() {
      return grimorio.forma;
    },
    /** T79 (D101): el gesto de su forma ahora (volar, nadar, andar, calma…). */
    get gestoForma() {
      return grimorio.gestoForma;
    },
    get formas() {
      return grimorio.opcionesForma();
    },
    elegirForma: (id: string) => grimorio.elegirForma(id),
    /** T56 (D52, D53): with a choice (a size, an option: «rastrear», "eco"); the size she has chosen. */
    lanzar: (id: string, opcion?: string) => grimorio.lanzar(id, opcion),
    /** D10: the effect with its ranges now (the Light, the Echo-vision) and moving a range (0–1). */
    efecto: (id: string) => grimorio.efectoActivo(id),
    rango: (id: string, rango: string, pos: number) => grimorio.fijarRango(id, rango, pos),
    get tallaElegida() {
      return grimorio.tallaElegida;
    },
    /** T31: learn one (the elementals: what T26's masters teach), what it reveals now, her pace and the elementals in the air. */
    aprender: (id: string) => {
      const r = grimorio.aprender(id);
      GamePad.refreshGrimorio();
      return r;
    },
    get revelando() {
      return grimorio.revelando;
    },
    get paso() {
      return { paso: grimorio.paso, nado: grimorio.nado, activos: grimorio.activos.lista };
    },
    get elementales() {
      return grimorio.elementales.vivos.map((v) => ({ elemento: v.elemento, fase: v.fase, pos: v.pos, caida: v.caida }));
    },
    /** T48 (D39): «Seis manos» now (its arms of light drawn, how high she climbs) and whether its arms are shown. */
    get manos() {
      return { activo: grimorio.activos.manos, trepa: grimorio.trepa, visibles: grimorio.brazos.root.visible };
    },
    /** Fill her magic energy (live checks). */
    recargar: () => grimorio.g.recargar(1),
    /** 2026-12-16: what the «Ecovisión» draws (its two pulses' points: live checks). */
    get eco() {
      return grimorio.eco;
    },
    /** The sea under (x, z) for the elementals (its height, or undefined on land). */
    marEn: (x: number, z: number) => marDeMundo((qx, qz) => worldAt(qx, qz), SEA_Y, inHall).agua(x, z),
    /** T48: what is solid under (x, y, z) for the elementals (they open on it and what falls rests on it). */
    sueloEn: (x: number, z: number, y?: number) => marDeMundo((qx, qz) => worldAt(qx, qz), SEA_Y, inHall).suelo(x, z, y),
    /** In the duel: cast a spell there (as the pad does). */
    duelo: (id: string) => grimorio.lanzarEnDuelo(id, (ef, h) => duelSpell(ef, h.nombre)),
    abrir: (on: boolean) => GamePad.grimorio(on),
    get abierto() {
      return GamePad.grimorioOpen;
    },
  },
  /** T21: the insects surpassed, and the one in charge of a post now. */
  get superados() {
    return [...superados];
  },
  encargadoDe: (post: number) => encargadoDe(post, hour(), dia())?.id,
  /** D1: the day of the board clock (the posts rotate every day) and who has post `post`'s shift at hour `h` today. */
  get dia() {
    return dia();
  },
  turnoHoy: (post: number, h: number) => {
    const persona = trainerFor(entrenadorasDelDia(dia()), post, h);
    return { insecto: encargadoDe(post, h, dia())?.id, persona, nombre: persona && trainerById(persona).name };
  },
  /** D7: the class of elementals over the sea (s3-clase.ts) and what is out of the mountain for the maestros. */
  clase: {
    estado: () => clase.estado(dia()),
    fuera: () => fueraPlan,
  },
  /** Test hook: the friendly duel now (its state, the attack it winds up, how it ended) and her answer. */
  get duelo() {
    return mode.kind === "duelo" ? { id: mode.e.id, estado: mode.d.estado, ataque: mode.d.ataque && { ...mode.d.ataque.def, queda: mode.d.ataque.queda }, resultado: mode.d.resultado, ultimo: mode.d.ultimo?.como } : undefined;
  },
  duelAct: (a: Accion) => duelAct(a),
  /** Test hook: these insects surpassed. */
  superar(ids: string[]) {
    for (const id of ids) if (encargadoById(id)) {
      superados.add(id);
      grimorio.aprender(encargadoById(id)!.hechizo.id);
    }
    GamePad.refreshGrimorio();
    cardKey = "";
  },
  trainerOf,
  launch,
  get launchDone() {
    return [...launchDone];
  },
  get handedOver() {
    return handedOver;
  },
  /** Test hook: once docked, wait for `goOnToLevel6` instead of reloading by itself 3,5 s later. */
  holdReload() {
    reloadHeld = true;
  },
  goOnToLevel6: () => leaveForLevel6(),
  /** Test hook: these posts passed (the journeys reach the launch without replaying every post). */
  passPosts(ns: number[]) {
    for (const n of ns) passed.add(n);
    if (!faltanParaElPermiso(passed).length) permisoGuardado = true;
    cardKey = "";
  },
  cabY: (id: string) => parts.cabs.get(id)?.position.y,
  craftY: () => (heli.group.visible ? heli.group.position.y : rug.group.visible ? rug.group.position.y : undefined),
  saveNow,
  biome,
  abeja,
  emblemaS2,
  /** Test hook: walk her by herself to a way point (as «Ir» does), or put her there at once. */
  walkTo: (id: string) => walkTo(id, "Prueba"),
  placeAt: placeAtPoint,
  /** Test hook (D8, T131): the solar system's turn (radians), whether she is in its frame, and where she is in each. */
  get giro() {
    return { a: giro(), enMarco, marco: enElMarco(), mundo: enElMundo(), yaw };
  },
  /** Test hook: put her at a world point (in the lake she swims there). */
  putAt(wx: number, wy: number, wz: number) {
    // D8: a world point; in a sphere's bubble, the turning frame's.
    const m = GIRA ? aMarco({ x: wx, y: wy, z: wz }, giro()) : undefined;
    ponerseEn(!!m && !!aBordo(m));
    const { x, y, z } = enMarco && m ? m : { x: wx, y: wy, z: wz };
    const b = placeAt(worldAt(x, z, y), x, y, z);
    if (b) body = b;
    return !!b;
  },
  /** Test hook (T68, D77): stand at a sphere's front viewpoint and look at it (`centro.ritmo = 0` first, for a still view). */
  mirador(id: string) {
    const m = miradorDe(id, centro.t);
    // D8: where the sphere is now (the ship's coordinates); in its bubble she passes to the frame by herself.
    ponerseEn(false);
    const b = placeAt(worldAt(m.ojo.x, m.ojo.z, m.ojo.y), m.ojo.x, m.ojo.y, m.ojo.z);
    if (b) body = b;
    const d = { x: m.mira.x - m.ojo.x, y: m.mira.y - m.ojo.y, z: m.mira.z - m.ojo.z };
    yaw = Math.atan2(-d.x, -d.z);
    pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    return !!b;
  },
  /** Which place is drawn («fuera», «dentro») and a gate passed (as its orange button). */
  get place() {
    return place;
  },
  passGate,
  /** Test hook: her needs (saved with the game). */
  domenica,
  /** Test hook: what is drawn at a point of the screen (its names up to the scene). */
  pick(px: number, py: number) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((px / window.innerWidth) * 2 - 1, -(py / window.innerHeight) * 2 + 1), camera);
    const hit = ray.intersectObjects(scene.children, true).find((h) => h.object.visible);
    const names: string[] = [];
    for (let o: THREE.Object3D | null = hit?.object ?? null; o; o = o.parent) names.push(o.name || o.type);
    return { names, at: hit?.point };
  },
  /** Flying (T48, the spell «Volar»): its state, and A / X held in the air (`flyKeys`). */
  vuelo,
  get stick() {
    return walker.move();
  },
  flyKeys(up: boolean, down: boolean) {
    flyUp = up;
    flyDown = down;
  },
  /** Test hook (2026-12-16): flying (she must be in the air: «Volar» cast), held at (x, y, z) (the eco by the dragon). */
  volarA(x: number, y: number, z: number) {
    if (!vuelo.flying) return false;
    vuelo.at = { x, y, z };
    body = { ...body, x, y, z };
    return true;
  },
  /** Test hook: the microcosm open, out of it (as its portal), and in front of the tank into microcosm `k`. */
  get micro() {
    return microHost.current;
  },
  leaveMicro: () => microHost.leave(),
  microAt(k = 0) {
    const mc = MICROCOSMOS[k];
    const out = simTanks.frontOf(0);
    const b = out && placeAt(worldAt(out.x, out.z, out.y), out.x, out.y, out.z);
    if (!mc || !b) return false;
    body = b;
    mode = { kind: "libre" };
    enterMicro(0, mc.id);
    return true;
  },
  /** Test hook: where the camera looks (yaw, pitch). */
  look(y: number, p: number) {
    yaw = y;
    pitch = p;
  },
};
