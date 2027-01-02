import { CortejoVista } from "./adapters/three/cortejo-vista";
import { companerasDe, descEnMapa, insigniaPorId, insigniasDe, nombreEnMapa } from "@modules/insignias/data/insignias";
import { TurismoAbierto } from "./turismo-abierto";
import { TURISMO, ocupado } from "@modules/transporte/data/santuarios";
import * as THREE from "three";
import { nombreHumano } from "./gente-propia";
import { figuraJugadora } from "./adapters/three/jugadora";
import { Paseo, type AlAlcance, type EscenaPropia, type Mando, type Sitio, type VistaFauna, SALIR_AGUA_M } from "./escena-propia";
import { EMPLAZAMIENTOS, LLEGADA, ESTACIONES_SABANA, SAB_MAP, SECTORES, centroSector, sectorDe, type EstacionSabana } from "@modules/sabana/data/sab-map";
import { CANAL, alturaEn, leerHorneado, mascaraEn, pendienteEn, type Horneado } from "@modules/sabana/domain/horneado";
import { KOPJES, MESETAS, VALLE_COLGADO, cascada, enCordillera, enKopje, hidro } from "@modules/sabana/domain/relieve";
import type { CercaRio } from "@modules/sabana/domain/hidro";
import { ESPECIES, sembrar, tapaVista, troncoEn } from "@modules/sabana/domain/flora";
import { altoRoca, bloquesKopjes, pedregal, ponerRocas } from "@modules/sabana/domain/rocas";
import { altoSuelto, ponerSueltos, rejillaSueltos, sueltosDe } from "@modules/sabana/domain/sueltos";
import { EDIFICIOS_SABANA, SITIO_SAB002, exteriorCerca, llegadaSitio, planoDe, puertaEn, unirInteriores, type EdificioEnSitio, type PuertaSabana } from "@modules/sabana/domain/edificios";
import { HABITATS, enClaro, habitatDe, juntoAFauna, sigueQuieta } from "@modules/sabana/domain/habitats";
import { nombreFauna } from "@modules/sabana/data/fauna";
import { Seguimiento } from "@modules/tasks/application/seguir";
import { FaunaSabana } from "./sabana-fauna";
import { PersonasSabana } from "./sabana-personas";
import { MaestrosEscena, type AulaMaestros } from "./maestros-escena";
import { MAESTROS_SABANA } from "@modules/maestros/data/sabana";
import { JefesEscena } from "./jefes-escena";
import { jefesDe } from "@modules/jefes/data/jefes";
import { juntoEnInterior, sitioJunto } from "@modules/sabana/domain/junto-persona";
import { EDIFICIOS_JORNADA, PISOS_EDIFICIOS, enSalaDe } from "@modules/sabana/domain/pisos-edificios";
import { rondaDragonSabMap } from "@modules/sabana/domain/guardian";
import { EMBLEMA_SABANA, EXPLOTADA_PANGOLIN } from "@modules/sabana/application/personajes";
import { PAREJAS, enLaEstela } from "@modules/fauna/application/guardias";
import { posePangolin } from "@modules/fauna/data/morfologia/esculturas-sabana";
import { poderDeHuesos } from "./adapters/three/poderes-guardianes";
import { DragonSabana } from "./adapters/three/dragon-sabana";
import { BESTIAS, Wendigo } from "./adapters/three/wendigo";
import { WENDIGO } from "@modules/sanctuary-one/data/wendigo";
import { InsigniaVuelo } from "./adapters/three/insignia-vuelo";
import { INTERIORES, enPlano, type InteriorEdificio, type SalaEnPlano } from "@modules/lengai/domain/interior-edificio";
import { dentroDeSala, type SalaInterior } from "@modules/lengai/domain/salas-interiores";
import { solReal } from "@modules/polo/domain/sol";
import { S1_DAY_REAL_S } from "@modules/sanctuary-one/domain/motion";
import { LIMITE_SAB_MAP } from "@modules/protecciones/data/protecciones";
import type { Golpe } from "@modules/fauna/application/tratos-humano";
import { DayNight, cieloReal } from "./adapters/three/day-night";
import { ProteccionEscena } from "./adapters/three/proteccion-escena";
import { EscenaInterior } from "./adapters/three/escena-interior";
import { MueblesSitio } from "./adapters/three/muebles-sitio";
import { SALAS_EN_SITIO } from "@modules/lengai/domain/salas-sitio";
import { settings } from "./ui/settings-store";
import { BajoAgua } from "./adapters/three/bajo-agua";
import { VientresColosal } from "./adapters/three/vientres-colosal";
import { HUECO, gestaEn, gestaJunto, textoGesta } from "@modules/sabana/domain/gestacion-lago";
import { ComandanteColosal } from "./adapters/three/comandante-colosal";
import { COLOSAL, PASO, VIENTRE_MAYOR } from "@modules/sabana/domain/comandante-colosal";
import { BalizaPaso } from "./adapters/three/baliza-paso";
import { CATALOGO_EDIFICIOS, type ExteriorEdificio } from "./adapters/three/catalogo-edificios";
import { descomprimir } from "./adapters/three/centro-entrenamiento";
import { COLORES_SUELO, TerrenoSabana, conNubes, nivelAguaPorPartes, texSueltos, texturasSabana } from "./adapters/three/sabana-terreno";
import { AguaSabana } from "./adapters/three/sabana-agua";
import { CieloSabana } from "./adapters/three/sabana-cielo";
import { detalle } from "./adapters/three/detalle-mundo";
import { ArbolesSabana, HierbaSabana, sombrasSabana, type LuzSabana } from "./adapters/three/sabana-flora";
import { hitosSabana } from "./adapters/three/sabana-hitos";
import { BrumaCascada, CarrizosSabana, rocasSabana, sueltosSabana } from "./adapters/three/sabana-detalle";
import { refugiosSabana } from "./adapters/three/sabana-refugios";
import { altoMadriguera, cuevaLeoparda, madrigueras as madriguerasDe } from "@modules/sabana/domain/refugios";

/**
 * SANTUARIO 01 · LA SABANA (SAB-MAP-001), el diseño nuevo de Berón (2026-12-25: «ya tenemos diseño para la sabana,
 * reemplazará el que teníamos más antiguo»): 8 × 8 km con las mesetas del noroeste, la cordillera del noreste con su
 * valle colgado y su cascada, el valle central con el lago, los ríos, los humedales del este y las colinas del borde
 * (modules/sabana). Pensada para rendir: el relieve va horneado en un archivo (tools/sabana/hornear.ts) y se dibuja por
 * anillos de detalle alrededor de la cámara; los árboles son mallas cerca y siluetas lejos; los edificios-árbol, tan
 * pesados, van lejos unos de otros y solo se carga el que está cerca. El interior de un edificio es una escena aparte, con
 * todas sus salas unidas por pasillos: desde fuera no se dibuja lo de dentro, y desde dentro no se dibuja el exterior, solo
 * la sala donde está y las contiguas («Entrar» y «Salir», en su única puerta, o el Mapa).
 */
const SALTO_HORA: Readonly<Record<string, number>> = { "hora:amanecer": 6.4, "hora:mediodia": 12, "hora:atardecer": 17.9, "hora:noche": 22 };
/** From how far a building's exterior is fetched and drawn, m (the dossier's middle radius, plate 09). */
const CARGA_EDIFICIO = SAB_MAP.lod.medio;
/** And the colossal tree's, 150 m tall and seen from the whole basin (its lake's place is its own: no other exterior is near). */
const CARGA_COLOSAL = 1500;

export async function crearSabana(o: { readonly camera: THREE.PerspectiveCamera; say(t: string, s?: number): void; golpe?(g: Golpe): void; seDefiende?(): boolean; readonly aula?: AulaMaestros }): Promise<EscenaPropia & { readonly paseo: Paseo; readonly prueba: unknown }> {
  const t0 = performance.now();
  const traer = async (cache: RequestCache): Promise<Horneado> => {
    const r = await fetch(`${import.meta.env.BASE_URL}modelos/sabana-relieve.bin.gz`, { cache });
    if (!r.ok) throw new Error(`sabana: no se pudo cargar el relieve (${r.status})`);
    return leerHorneado(await descomprimir(await r.arrayBuffer()));
  };
  // A second try past the browser's cache: a copy kept from an older bake (another VERSION) must not lock her out.
  const H: Horneado = await traer("default").catch(() => traer("reload"));
  const t1 = performance.now();
  const hid = hidro();
  const t2 = performance.now();
  const suelo = (x: number, z: number): number => alturaEn(H, x, z);
  // How long each part of the world takes to make, ms (the live checks read it: prueba.carga.partes).
  const partes: Record<string, number> = {};
  let tParte = t2;
  const hecho = (parte: string): void => {
    const ahora = performance.now();
    partes[parte] = Math.round(ahora - tParte);
    tParte = ahora;
  };

  // A phone draws less of everything (móvil primero): fewer cells per ring, trees as meshes nearer, less grass.
  const movil = matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 700;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa9c4d8);
  // The air's haze: the far ranges pale into the horizon (16 km off they are almost gone).
  const NIEBLA = 0.00012;
  scene.fog = new THREE.FogExp2(0xd3cfbd, NIEBLA);
  let estacion: EstacionSabana = ESTACIONES_SABANA[0]!;

  const hemi = new THREE.HemisphereLight(0xf2ead6, 0x6a5532, 1.05);
  const sol = new THREE.DirectionalLight(0xffeccc, 2.5);
  scene.add(hemi, sol);
  let hora = 16.6;
  let solAhora = solReal(hora, SAB_MAP.lat, estacion.declinacion);
  const cielo = new DayNight(scene, hemi, sol, {
    fondo: true,
    diaCielo: 0x8fb6d6,
    diaNiebla: 0xcdd3cf,
    solDia: 2.5,
    hemiDia: 1.05,
    cielo: (h) => {
      const s = solReal(h, SAB_MAP.lat, estacion.declinacion);
      return cieloReal(s.dir, s.altura);
    },
  });

  // --- The world: the ground by rings of detail, its water, the sky's dome, the trees and the grass ---
  hecho("escena");
  const tex = texturasSabana(H);
  hecho("texturas");
  const terreno = new TerrenoSabana(H, tex, { celdas: movil ? 96 : 128, niveles: 7 });
  hecho("terreno");
  const agua = new AguaSabana(hid, H, tex, cascada());
  hecho("agua");
  const domo = new CieloSabana(tex.ruido);
  // (Nor on the terminal and its stops.)
  const arb = sembrar(H, (x, z, s) => (ocupado(TURISMO.sabana, x, z, 5) ? s : hid.agua(x, z, s)));
  hecho("siembra");
  if (detalle().sombras) terreno.comunes.uSombra!.value = sombrasSabana(arb);
  hecho("sombras");
  const sombraSol = terreno.comunes.uSombraSol!.value as THREE.Vector3;
  // (The most of one species within 663 m, the farthest a phone asks for, are under 1800; within 890, under 3200.)
  const lejos = detalle().plantas;
  const arboles = new ArbolesSabana(arb, tex.ruido, movil ? { radio: 380 * lejos, cupo: 1800, detalle: { radio: 85 * lejos, cupo: 50 } } : { radio: 520 * lejos, cupo: 3200, detalle: { radio: 120 * lejos, cupo: 90 } });
  hecho("arboles");
  const hierba = new HierbaSabana(H, tex, terreno.comunes, movil ? { matas: 20000, lado: 70 } : { matas: 70000, lado: 110 });
  hecho("hierba");
  const hitos = hitosSabana(suelo);
  // The detail: the kopjes' granite, the reeds of the shores and the mist where the waterfall lands.
  /** Inside the barrier (the rounded square of the dust storm). */
  const enMapa = (px: number, pz: number): boolean => (px / 3350) ** 6 + (pz / 3350) ** 6 < 1.9;
  // The scree: where she can walk, out of the water and of the buildings' clearings.
  // (And the rock of the leopardess's cave, stepped on like the kopjes'.)
  const cueva = cuevaLeoparda(suelo);
  const piedras = ponerRocas([...bloquesKopjes(), ...pedregal(H, (x, z) => enMapa(x, z) && hid.agua(x, z, suelo(x, z)) === undefined && !enClaro(x, z) && !ocupado(TURISMO.sabana, x, z, 3)), ...cueva.bloques], suelo);
  const rocas = rocasSabana(piedras);
  hecho("rocas");
  // The termite mounds of the pasture and the trunks the elephants fell: clear of the water, the clearings and the rocks.
  const libre = (x: number, z: number): boolean => enMapa(x, z) && hid.agua(x, z, suelo(x, z)) === undefined && altoRoca(piedras, x, z) === undefined;
  const deTodo = sueltosDe(H, arb, libre);
  const sueltos = ponerSueltos([...deTodo.termiteros, ...deTodo.troncos], suelo);
  const lenos = sueltosSabana(sueltos, [COLORES_SUELO.uSuelo1, COLORES_SUELO.uSuelo2]);
  // The grass does not grow through them, and the ground is bare at their foot.
  // The fauna's refuges: the wild dogs' den, the warthogs' burrows (on dry level ground, off the rocks and the trunks)
  // and the dark of the cave. The ground is bare at their foot, as at a mound's.
  const madrigueras = madriguerasDe((x, z, r) => {
    if (Math.hypot(suelo(x + r, z) - suelo(x - r, z), suelo(x, z + r) - suelo(x, z - r)) / (2 * r) > 0.25) return false;
    for (let k = 0; k < 9; k++) if (!libre(x + (k ? Math.cos((k * Math.PI) / 4) * r : 0), z + (k ? Math.sin((k * Math.PI) / 4) * r : 0))) return false;
    for (let i = 0; i < arb.n; i++) if (Math.abs(arb.x[i]! - x) < r + 1.5 && Math.abs(arb.z[i]! - z) < r + 1.5) return false;
    return true;
  });
  const refugios = refugiosSabana(madrigueras, cueva, suelo, [COLORES_SUELO.uSuelo1, COLORES_SUELO.uSuelo2]);
  terreno.comunes.uSueltos!.value = texSueltos(rejillaSueltos(sueltos, H.medio, [...madrigueras, cueva]));
  hecho("sueltos");
  /** The top of whatever loose thing lies over a point (a rock, a mound, a log, a burrow's heap), or undefined: bare ground. */
  const sobre = (x: number, z: number): number | undefined => {
    const a = altoRoca(piedras, x, z);
    const b = altoSuelto(sueltos, x, z) ?? altoMadriguera(madrigueras, suelo, x, z);
    return a === undefined ? b : b === undefined ? a : Math.max(a, b);
  };
  /** A rock, a mound or a log stands here, too high to be stepped over. */
  const enRoca = (x: number, z: number): boolean => (sobre(x, z) ?? -Infinity) > suelo(x, z) + 0.45;
  // What can wait until she is in (it is not stepped on, and by where she starts none of it is in sight): made after
  // opening, a few milliseconds each frame. The live checks wait for it: prueba.carga.luego.
  const luego: { readonly que: string; readonly g: Generator<void> }[] = [];
  const luegoMs: Record<string, number> = {};
  const carrizos = new CarrizosSabana(hid, suelo, { paso: movil ? 8 : 5.5 });
  luego.push({ que: "carrizos", g: carrizos.hacer() });
  const poza = cascada().poza;
  const bruma = new BrumaCascada(poza, suelo(poza[0], poza[1]) + 1);
  scene.add(domo.mesh, terreno.root, agua.mesh, arboles.root, hierba.mesh, hitos.root, rocas, lenos, refugios, carrizos.root, bruma.puntos);
  // The clouds' shade falls on all that stands on the ground too: the rocks, the mounds, the logs, the reeds; the
  // animals (each kind's materials are the library's, shared with the other scenes: here they wear copies) and the
  // building, as its files arrive.
  const nublados = new WeakSet<THREE.Material>();
  const seNubla = (m: THREE.Material): boolean => "isMeshStandardMaterial" in m || "isMeshLambertMaterial" in m || "isMeshPhongMaterial" in m;
  const nublar = (raiz: THREE.Object3D): void =>
    raiz.traverse((o) => {
      const suyo = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      for (const m of suyo ? (Array.isArray(suyo) ? suyo : [suyo]) : []) {
        if (nublados.has(m) || !seNubla(m)) continue;
        nublados.add(m);
        conNubes(m, terreno.comunes);
      }
    });
  nublar(rocas);
  nublar(lenos);
  nublar(refugios);
  // (The reeds come later: their one material, now.)
  nublados.add(conNubes(carrizos.mat, terreno.comunes));
  const copias = new Map<THREE.Material, THREE.Material>();
  const vestirAnimal = (raiz: THREE.Object3D): void =>
    raiz.traverse((o) => {
      const malla = o as THREE.Mesh;
      const m = malla.material as THREE.Material | THREE.Material[] | undefined;
      if (!m || Array.isArray(m) || !seNubla(m)) return;
      let c = copias.get(m);
      if (!c) {
        c = conNubes(m.clone(), terreno.comunes);
        nublados.add(c);
        copias.set(m, c);
      }
      malla.material = c;
    });
  const t3 = performance.now();
  const luz: LuzSabana = { ambiente: new THREE.Color(), sol: new THREE.Color(), dir: new THREE.Vector3(0, 1, 0) };
  luego.push({
    que: "orillas",
    g: (function* (): Generator<void> {
      const g = nivelAguaPorPartes(hid, H);
      for (let r = g.next(); ; r = g.next()) {
        if (r.done) return terreno.aguas(r.value);
        yield;
      }
    })(),
  });
  /** Goes on with what was left for later, for at most `ms` of this frame. */
  const seguirLuego = (ms: number): void => {
    const t = performance.now();
    while (luego.length && performance.now() - t < ms) {
      const a = performance.now();
      const hecha = luego[0]!.g.next().done;
      luegoMs[luego[0]!.que] = (luegoMs[luego[0]!.que] ?? 0) + performance.now() - a;
      if (hecha) luego.shift();
    }
  };
  arboles.nubes(terreno.comunes.uNube!.value as THREE.Vector4);
  function aplicarEstacion(e: EstacionSabana): void {
    estacion = e;
    terreno.estacion(e.verde);
    terreno.nivel(e);
    agua.estacion(e);
    arboles.estacion(e.verde);
    carrizos.estacion(e.verde);
  }
  aplicarEstacion(estacion);

  // --- The tree-buildings that stand, each at its site and far from the others (SAB-002 in D2, SAB-006 in G3, and the
  // three brought from Lengai's savanna: the Matriz in B2, the Residencias in B4, the Convivencia in F7): its
  // exterior is fetched when she comes near; its inside is a scene apart (adapters/three/escena-interior.ts). ---
  interface EnSitio extends EdificioEnSitio {
    readonly cat: (typeof CATALOGO_EDIFICIOS)[number];
    /** Its clearing's ground. */
    readonly y: number;
    readonly casa: THREE.Group;
    readonly principal: PuertaSabana;
    /** The ring and the light of its door, on the ground: its one way in, when its inside is a scene apart. */
    readonly aro: THREE.Mesh;
    readonly baliza: BalizaPaso;
    /** Its rooms' furniture on its own decks, when its inside is one with the outside (settings.interioresUnidos). */
    muebles?: MueblesSitio;
    exterior?: ExteriorEdificio;
    nublaEn: number;
    nublado: boolean;
  }
  const aroMat = new THREE.MeshBasicMaterial({ color: 0xe8a33a, side: THREE.DoubleSide });
  const edificios: EnSitio[] = EDIFICIOS_SABANA.map((e) => {
    const y = suelo(e.sitio.x, e.sitio.z);
    const casa = new THREE.Group();
    casa.name = `${e.sitio.id.toLowerCase()}-sitio`;
    casa.position.set(e.sitio.x, y + 0.02, e.sitio.z);
    casa.rotation.y = e.sitio.mira;
    scene.add(casa);
    const principal = e.puertas[0]!;
    // Its door on the ground: an orange ring, the colour of the «Entrar» button.
    const aro = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.1, 40), aroMat);
    aro.rotation.x = -Math.PI / 2;
    aro.position.set(principal.x, y + 0.08, principal.z);
    scene.add(aro);
    // And its light, the colour of the way out inside (adapters/three/baliza-paso.ts).
    const baliza = new BalizaPaso(principal.x, y + 0.04, principal.z, 4);
    scene.add(baliza.g);
    return { ...e, cat: CATALOGO_EDIFICIOS.find((c) => c.id === e.sitio.id)!, y, casa, principal, aro, baliza, nublaEn: 0, nublado: false };
  });
  const edificio = (id: string): EnSitio | undefined => edificios.find((e) => e.sitio.id === id);
  /** The one whose exterior is drawn now (domain/edificios.ts exteriorCerca). */
  let dibujado: string | undefined;
  /** A room and the building it is in. */
  const salaDe = (id: string): { readonly sala: SalaInterior; readonly de: EnSitio } | undefined => {
    for (const de of edificios) {
      const sala = de.cat.salas.find((s) => s.id === id);
      if (sala) return { sala, de };
    }
    return undefined;
  };

  // --- The colossal Commander of Water (BIO-001-A) on its own lake: fetched when she comes near; its bulk, until then. ---
  let colosal: ComandanteColosal | undefined;
  /** What is forming in its lake, and whether one of them is being born now. */
  let vientres: VientresColosal | undefined;
  let naciendo = false;
  const bajoAgua = new BajoAgua(movil ? 350 : 800);
  scene.add(bajoAgua.root);

  const avatar = { g: new THREE.Group(), f: figuraJugadora(0.94) };
  avatar.g.add(avatar.f.root);
  scene.add(avatar.g);
  // Where she steps: the building's decks and ramps over its clearing (which storey depends on her height), else the
  // ground; a trunk is a wall to her, unless she flies over the tree.
  const pisa = (x: number, z: number): number | undefined => {
    // The colossal tree: its wood is a wall, a root or a bough to stand on, and she swims between its roots.
    const madera = colosal?.madera;
    let m = madera?.pisa(x - COLOSAL.x, paseo.y - COLOSAL.y, z - COLOSAL.z);
    // Swimming at the top, a root she can haul herself out onto is not a wall.
    if (m === "pared" && paseo.nada && !paseo.bucea && !paseo.volando) m = madera!.pisa(x - COLOSAL.x, SALIR_AGUA_M - PASO, z - COLOSAL.z);
    if (m === "pared") return undefined;
    if (m !== undefined) return Math.max(m + COLOSAL.y, suelo(x, z));
    for (const e of edificios) {
      const c = e.piso(x, z, paseo.y - e.y);
      if (c === "pared") return undefined;
      if (c !== undefined) return c + e.y;
    }
    const i = troncoEn(arb, x, z);
    if (i >= 0 && paseo.y < arb.y[i]! + arb.alto[i]!) return undefined;
    // A rock is ground too: a low one she steps onto, a high one stops her like a bank, and from the air she lands on it.
    const g = suelo(x, z);
    const r = sobre(x, z);
    return r !== undefined && r > g ? r : g;
  };
  const aguaEn = (x: number, z: number): number | undefined => hid.agua(x, z, suelo(x, z), estacion);
  // The camera keeps over the bare ground only: a block behind her must not throw it up onto its top.
  /** The underside of the colossal tree's wood over her. */
  const techo = (x: number, z: number): number | undefined => {
    const m = colosal?.madera?.techo(x - COLOSAL.x, paseo.y - COLOSAL.y, z - COLOSAL.z);
    return m === undefined ? undefined : m + COLOSAL.y;
  };
  // --- The terminal, its vehicles and the tourists (turismo-abierto.ts). ---
  const turismo = new TurismoAbierto(TURISMO.sabana, suelo, { tonos: { claro: 0xefe2c4, madera: 0x8a5a34, vidrio: 0x9cc4c0, piedra: 0xcdb083 } });
  scene.add(turismo.root);
  hecho("turismo");
  const paseo: Paseo = new Paseo(o.camera, turismo.sobre({ suelo: pisa, agua: aguaEn, techo, sueloCamara: suelo, buceo: true }, () => paseo), avatar);
  // She starts in the plain south of SAB-002, its three trees ahead and the mesas behind them.
  paseo.poner(LLEGADA.x, LLEGADA.z, Math.atan2(LLEGADA.x - SITIO_SAB002.x, LLEGADA.z - SITIO_SAB002.z));

  // --- The fauna: a family of each kind at its habitat, drawn when she is near it (sabana-fauna.ts). ---
  const fauna = new FaunaSabana({
    say: (tx, s) => o.say(tx, s),
    ...(o.golpe ? { golpe: (g: Golpe) => o.golpe!(g) } : {}),
    suelo,
    agua: aguaEn,
    pend: (x, z) => pendienteEn(H, x, z),
    tronco: (x, z) => troncoEn(arb, x, z) >= 0 || enRoca(x, z),
    dentro: enMapa,
    alcance: movil ? 380 : 600,
    vestir: vestirAnimal,
  });
  scene.add(fauna.root);
  const siguiendo = new Seguimiento();

  // --- The sanctuary's humans, on their jornada in the tree-buildings (sabana-personas.ts). ---
  const suelosJornada = Object.fromEntries(Object.entries(EDIFICIOS_JORNADA).map(([k, e]) => [k, edificio(e.id)!.y + 0.02])) as ConstructorParameters<typeof PersonasSabana>[1];
  const personas = new PersonasSabana(hora, suelosJornada);
  scene.add(personas.root);
  let dia = 0;
  // --- Its masters: one per species, by its family's home (maestros-escena.ts). ---
  const maestros = new MaestrosEscena({
    maestros: MAESTROS_SABANA,
    hogar: (sp) => {
      const h = habitatDe(sp);
      return h && { x: h.x, z: h.z, lejos: Math.max(h.vistaM, h.areaM) };
    },
    libre: (x, z) => enMapa(x, z) && aguaEn(x, z) === undefined && hid.agua(x, z, suelo(x, z), ESTACIONES_SABANA.find((e) => e.id !== "seca")) === undefined && pendienteEn(H, x, z) < 0.3 && troncoEn(arb, x, z) < 0 && sobre(x, z) === undefined && !enClaro(x, z),
    suelo,
    say: (tx, s) => o.say(tx, s),
    vestir: vestirAnimal,
    ...(o.aula ? { aula: o.aula } : {}),
  });
  scene.add(maestros.root);

  // --- Its two final bosses, a woman and a man (jefes-escena.ts), side by side on the way from where she arrives to the
  // lions' kopje and facing her, out of the lions' reach but near enough to guard her
  // from them. ---
  const leones = habitatDe("leon")!;
  const haciaElla = Math.atan2(LLEGADA.x - leones.x, LLEGADA.z - leones.z);
  const libreJefe = (x: number, z: number): boolean => enMapa(x, z) && aguaEn(x, z) === undefined && pendienteEn(H, x, z) < 0.3 && troncoEn(arb, x, z) < 0 && sobre(x, z) === undefined;
  /** The two places, at `giro` from that way and `lejos` from the lions' home. */
  const puestos = (giro: number, lejos: number) => {
    const yaw = haciaElla + giro;
    return [-5, 5].map((lado) => ({ x: leones.x + Math.sin(yaw) * lejos + Math.cos(yaw) * lado, z: leones.z + Math.cos(yaw) * lejos - Math.sin(yaw) * lado, yaw }));
  };
  /** No trunk in the 9 m before that place, 2 m to each side: one standing there is seen whole. */
  const despejado = (p: { x: number; z: number; yaw: number }): boolean => {
    for (let d = 1; d <= 9; d += 0.5)
      for (let l = -2; l <= 2; l += 0.5) if (troncoEn(arb, p.x + Math.sin(p.yaw) * d + Math.cos(p.yaw) * l, p.z + Math.cos(p.yaw) * d - Math.sin(p.yaw) * l) >= 0) return false;
    return true;
  };
  // The first place where both have firm ground, open to the sides too, so that they are always together.
  const ambos = [0, 0.15, -0.15, 0.3, -0.3, 0.5, -0.5, 0.75, -0.75, 1, -1]
    .flatMap((giro) => [120, 127, 134].map((lejos) => puestos(giro, lejos)))
    .find((ps) => ps.every((p) => despejado(p) && [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].every(([dx, dz]) => libreJefe(p.x + dx!, p.z + dz!)))) ?? puestos(0, 120);
  const jefes = new JefesEscena({
    jefes: jefesDe("sabana"),
    sitio: (i) => ambos[i % 2]!,
    libre: libreJefe,
    suelo,
    say: (tx, s) => o.say(tx, s),
    // Freed, each is a beast on the Wendigo's bones, standing in its place.
    bestia: (j) => {
      const cuerpo = BESTIAS[j.id];
      if (!cuerpo) return undefined;
      const b = new Wendigo(j.alto.liberada / WENDIGO.altoM.value, undefined, undefined, undefined, cuerpo);
      b.quieta = true;
      return b;
    },
  });
  scene.add(jefes.root);

  // --- Its guardian, the dragon, dancing its round outside the dust storm (sabana/domain/guardian.ts); and by its head
  // the insignia, the pangolin (O1/O16: fauna/application/guardias.ts), whose young grow in the lake of the Commander of Water. ---
  const dragon = new DragonSabana(rondaDragonSabMap());
  const pareja = PAREJAS[EMBLEMA_SABANA.id]!;
  const pangolin = new InsigniaVuelo({ especie: EMBLEMA_SABANA.especie, cuerpo: enLaEstela(EMBLEMA_SABANA.id).cuerpo, adulto: pareja.adulto, nace: pareja.nace, pose: (s) => posePangolin(0, s) });
  const poder = poderDeHuesos("dragon-sabana", dragon.root);
  scene.add(dragon.root, poder.root, pangolin.root);
  pangolin.update(0);
  // And the other five insignias, round its head (modules/insignias/application/cortejos.ts).
  const cortejo = new CortejoVista("sabana");
  scene.add(cortejo.root);
  const solV = new THREE.Vector3();

  // --- The barrier: the dust storm at the edge (protecciones.ts LIMITE_SAB_MAP), a square of round corners so that the
  // map's corners are inside. It pushes her back harder the nearer she gets, on the ground and in the air. ---
  const polvo = new ProteccionEscena("sab-map", scene, suelo, Math.min(2, window.devicePixelRatio || 1), (t, sec) => o.say(t, sec));
  const POLVO = new THREE.Color(0xb89466);
  let calima = 0;
  let antes = { x: paseo.x, z: paseo.z };
  /** Where the Mapa left her by a family: while she stays there they take her for no one (habitats.ts `sigueQuieta`). */
  let llegada: { x: number; z: number; especie: string } | undefined;
  const r0 = (x: number, z: number) => Math.hypot(x - LIMITE_SAB_MAP.centro.x, z - LIMITE_SAB_MAP.centro.z);
  function barrera(dt: number): void {
    const p = { x: paseo.x, y: paseo.y, z: paseo.z };
    calima = polvo.frame(dt, p).tapa;
    // (In a friendly duel she is where it has her.)
    if (paseo.ajeno) return;
    const q = polvo.empujar(p, dt);
    // Carried by the wind, but not into a wall (a trunk, a cliff): there the wall holds her and she goes no further out.
    const g = pisa(q.x, q.z);
    if (paseo.volando || (g !== undefined && g - paseo.y < 0.6)) {
      paseo.x = q.x;
      paseo.z = q.z;
    } else if ((q.x !== p.x || q.z !== p.z) && r0(p.x, p.z) > r0(antes.x, antes.z)) {
      paseo.x = antes.x;
      paseo.z = antes.z;
    }
    antes = { x: paseo.x, z: paseo.z };
    if (paseo.volando && q.y < paseo.y) paseo.y = q.y;
    polvo.mecer(o.camera, paseo.yaw);
  }

  let t = 0;
  const hhmm = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.floor((h % 1) * 60)).padStart(2, "0")}`;
  const tmpRio: CercaRio = { peso: 0, vega: 0, cauce: 0, d: Infinity, nivel: 0, ancho: 0, rio: undefined };
  /** Where she is, in words (the corner's line). */
  function lugar(x: number, z: number): string {
    const e = EMPLAZAMIENTOS.find((q) => !q.enLago && Math.hypot(x - q.x, z - q.z) < q.claro);
    if (e) return `en el claro de ${e.id}`;
    if (aguaEn(x, z) !== undefined) {
      const c = hid.cuerpos.find((q) => Math.abs(x - q.circulos[0]![0]) < 2200 && Math.abs(z - q.circulos[0]![1]) < 2200 && hid.sdf(q, x, z) < 0);
      if (c) return `en ${c.nombre.charAt(0).toLowerCase()}${c.nombre.slice(1)}`;
      const rio = hid.cercaRio(x, z, tmpRio).rio;
      return rio ? `en ${rio.def.nombre.charAt(0).toLowerCase()}${rio.def.nombre.slice(1)}` : "en el agua";
    }
    if (enKopje(x, z) > 0.3) return "sobre un kopje";
    if (Math.hypot((x - VALLE_COLGADO.x) / VALLE_COLGADO.rx, (z - VALLE_COLGADO.z) / VALLE_COLGADO.rz) < 0.85) return "en el valle colgado";
    if (enCordillera(x, z) > 0.2) return "en la cordillera";
    if (MESETAS.some((m) => Math.hypot((x - m.x) / m.rx, (z - m.z) / m.rz) < 0.85)) return "sobre la meseta";
    if (mascaraEn(H, x, z, CANAL.dosel) > 0.55) return "entre los árboles";
    if (mascaraEn(H, x, z, CANAL.humedad) > 0.6) return "en la vega";
    return "en la llanura";
  }

  // The cordillera's top inside the barrier: found on the ground itself.
  const cumbre = { x: 0, z: 0, y: -Infinity };
  for (let z = -3300; z <= 0; z += 100)
    for (let x = 0; x <= 3300; x += 100) {
      const y = suelo(x, z);
      if (y > cumbre.y) Object.assign(cumbre, { x, z, y });
    }
  const salto = cascada();
  const medioRio = (id: string): { x: number; z: number } => {
    const q = hid.rios.find((k) => k.def.id === id)!;
    const i = Math.floor(q.x.length / 2);
    return { x: q.x[i]!, z: q.z[i]! };
  };
  const enSector = (s: string): string => {
    const c = centroSector(s);
    const dentro = (x: number, z: number) => Math.abs(x - c.x) <= 500 && Math.abs(z - c.z) <= 500;
    const que = [...EMPLAZAMIENTOS.filter((e) => dentro(e.x, e.z)).map((e) => `${e.id} (${e.nombre})`), ...hid.cuerpos.filter((q) => dentro(q.circulos[0]![0], q.circulos[0]![1])).map((q) => q.nombre.toLowerCase())];
    return que.length ? `Aquí: ${que.join(", ")}` : "Un kilómetro cuadrado de la sabana";
  };
  const SITIOS: Sitio[] = [
    { id: "guardian", label: "El dragón guardián", desc: "El guardián de la Sabana, a la talla de los protectores (3,6 km del morro a la cola, 4,6 km de alas): melena de placas, cuernos y colmillos de marfil, armadura de piedra cuarteada y alas ámbar que se encienden a contraluz. Baila su ronda por fuera de la tormenta de polvo", x: 0, z: 0, r: 1, cat: "Personajes" },
    { id: "insignia", label: "El pangolín, la insignia", desc: `El pangolín terrestre: ${EXPLOTADA_PANGOLIN}. El santuario lo defiende: vuela a salvo junto a la cabeza del dragón (a la escala de los emblemas, ficción)`, x: 0, z: 0, r: 1, cat: "Personajes" },
    ...companerasDe("sabana").map((i) => ({ id: i.id, label: nombreEnMapa(i), desc: descEnMapa(i, "la cabeza del dragón"), x: 0, z: 0, r: 1, cat: "Personajes" })),
    ...PISOS_EDIFICIOS.map((q) => ({ id: `piso:${q.id}`, label: `${q.edificio} · ${q.nombre}`, desc: q.desc, x: q.x, z: q.z, r: 5, cat: "Pisos" })),
    ...EMPLAZAMIENTOS.map((e) => ({
      id: `edificio:${e.id}`,
      label: `${e.id} · ${e.nombre}`,
      desc: e.enLago ? `Sector ${e.sector}. El árbol colosal de 150 m, en el lago que hacen sus frutos-río; bajo el agua, su núcleo y las protecciones donde se forman las insignias` : e.hecho ? `Sector ${e.sector}. Su exterior está en su claro; por dentro se recorre andando de sala en sala: «Entrar» en su puerta (el aro naranja) o en «Interiores»` : `Sector ${e.sector}. Su sitio reservado, aún sin su modelo aquí. ${e.estado}`,
      x: e.x,
      z: e.z,
      r: e.enLago ? 235 : e.hecho ? 70 : 30,
      cat: "Edificios",
    })),
    ...EMPLAZAMIENTOS.filter((e) => e.alternativa).map((e) => ({ id: `edificio:${e.id}:alt`, label: `${e.id} · ${e.nombre} (otro sitio, ${e.alternativa!.sector})`, desc: e.alternativa!.porque, x: e.alternativa!.x, z: e.alternativa!.z, r: 30, cat: "Edificios" })),
    { id: "lugar:lago", label: "El lago central", desc: "El lago de la cuenca, con sus orillas lobuladas: el río principal entra por el oeste y el desagüe sale por el sur", x: -350, z: 550, r: 700, cat: "Lugares" },
    { id: "lugar:bajo-comandante", label: "Bajo el lago del Comandante", desc: "Entre las raíces, bajo el núcleo: donde se forma la insignia que va a nacer. Se bucea con X (bajar) y A (subir)", x: COLOSAL.x, z: COLOSAL.z, r: 20, cat: "Lugares" },
    { id: "lugar:cascada", label: "La cascada", desc: "El arroyo del valle colgado salta el acantilado de la cordillera y baja al lago", x: salto.poza[0], z: salto.poza[1], r: 90, cat: "Lugares" },
    { id: "lugar:valle-colgado", label: "El valle colgado", desc: "La repisa de la cordillera de donde sale la cascada", x: VALLE_COLGADO.x, z: VALLE_COLGADO.z, r: 60, cat: "Lugares" },
    { id: "lugar:cumbre", label: "La cumbre de la cordillera", desc: `Lo más alto del mapa: ${Math.round(cumbre.y)} m`, x: cumbre.x, z: cumbre.z, r: 12, cat: "Lugares" },
    { id: "lugar:meseta", label: "La gran meseta", desc: "La mayor de las mesetas escalonadas del noroeste, con sus dos cantiles; sobre ella, al norte de este punto, la Matriz Fundacional", x: MESETAS[0]!.x + 250, z: MESETAS[0]!.z + 480, r: 40, cat: "Lugares" },
    { id: "lugar:meseta-oeste", label: "La meseta del oeste", desc: "Una mesa menor sobre la llanura", x: MESETAS[1]!.x, z: MESETAS[1]!.z, r: 40, cat: "Lugares" },
    { id: "lugar:rio", label: "El río principal", desc: "Baja del norte por el oeste del valle hasta el lago, con su bosque de ribera", ...medioRio("principal"), r: 60, cat: "Lugares" },
    { id: "lugar:desague", label: "El desagüe del sur", desc: "El río que sale del lago hacia el sur", ...medioRio("desague"), r: 60, cat: "Lugares" },
    { id: "lugar:humedal-norte", label: "Los humedales del este (norte)", desc: "Lagunas someras entre carrizos; el arroyo las une en las lluvias", x: 2600, z: -450, r: 220, cat: "Lugares" },
    { id: "lugar:humedal-sur", label: "Los humedales del este (sur)", desc: "Lagunas someras entre carrizos; el arroyo las une en las lluvias", x: 2500, z: 1550, r: 220, cat: "Lugares" },
    ...hid.cuerpos.filter((c) => c.tipo === "charca").map((c) => ({ id: `lugar:${c.id}`, label: c.nombre, desc: "Una charca de temporada: con agua en las lluvias, barro seco en la seca", x: c.circulos[0]![0], z: c.circulos[0]![1], r: c.circulos[0]![2] + 40, cat: "Lugares" })),
    ...KOPJES.map((k, i) => ({ id: `lugar:${k.id}`, label: `Kopje ${["del este", "del oeste", "del centro", "del norte", "de los humedales", "del sur"][i] ?? k.id}`, desc: `Un refugio de roca de ${Math.round(k.alto)} m sobre la llanura`, x: k.x, z: k.z, r: k.r + 30, cat: "Lugares" })),
    ...SECTORES.map((s) => ({ id: `sector:${s}`, label: `Sector ${s}`, desc: enSector(s), ...centroSector(s), r: 20, cat: "Sectores" })),
    ...ESTACIONES_SABANA.map((e) => ({ id: `estacion:${e.id}`, label: e.nombre, desc: "Cambia la estación: el verde de la hierba y de las hojas, el nivel del agua, las charcas y la altura del sol", x: 0, z: 0, r: 1, cat: "Estación" })),
    { id: "hora:amanecer", label: "Ir al amanecer", desc: "El sol sale por el este casi a las 6, todo el año", x: 0, z: 0, r: 1, cat: "Hora" },
    { id: "hora:mediodia", label: "Ir al mediodía", desc: "El sol casi en el cenit, sombras cortas", x: 0, z: 0, r: 1, cat: "Hora" },
    { id: "hora:atardecer", label: "Ir al atardecer", desc: "El sol grande y rojo sobre las mesetas", x: 0, z: 0, r: 1, cat: "Hora" },
    { id: "hora:noche", label: "Ir a la noche", desc: "Las estrellas del ecuador", x: 0, z: 0, r: 1, cat: "Hora" },
  ];

  /**
   * Beside a point on dry, gentle ground inside the barrier, facing it; false if no such spot was found (she stays).
   * `conFauna`: the point is a family's (she chose to go to it); else never beside a family's home.
   */
  function ponerJunto(x: number, z: number, r: number, conFauna = false): boolean {
    // A corner sector's centre is past the barrier: nearer the middle of the map, step by step, until a spot is found.
    for (let k = 1; k > 0.3; k -= 0.03)
      // (By a family, never nearer than its safe distance.)
      for (const rr of conFauna ? [r, r + 25, r + 60, r + 140] : [r, r * 0.6, r + 25, r + 60, r + 140])
        for (let i = 0; i < 16; i++) {
          // South of it first (she looks north at it, the sun behind her or at her side).
          const a = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.39;
          const px = x * k + Math.cos(a) * rr;
          const pz = z * k + Math.sin(a) * rr;
          // Not in the water, on a cliff or in a trunk, nor with a trunk right before her eyes.
          if ((!conFauna && juntoAFauna(px, pz, fauna.minutos)) || !enMapa(px, pz) || aguaEn(px, pz) !== undefined || pendienteEn(H, px, pz) > 0.55 || troncoEn(arb, px, pz) >= 0 || sobre(px, pz) !== undefined || tapaVista(arb, px, pz, x, z, 18)) continue;
          paseo.y = suelo(px, pz);
          paseo.poner(px, pz, Math.atan2(-(x - px), -(z - pz)));
          paseo.pitch = Math.max(-0.5, Math.min(0.5, Math.atan2(suelo(x, z) - paseo.y, Math.max(1, rr))));
          return true;
        }
    return false;
  }

  // --- The buildings' insides, a scene apart: «Entrar» at a building's door (or the Mapa) takes her in, «Salir», at the
  // same door, back out. Inside she walks from room to room by its corridors (lengai/domain/interior-edificio.ts); only
  // the room she is in and the next ones are drawn; outside, nothing of its inside. ---
  const interior = new EscenaInterior();
  const fuera = paseo.terreno;
  // In a room cut from its building's model, the humans in it on their jornada: the exterior's, moved to the room by its
  // transform, only those inside it shown.
  const genteDentro = new THREE.Group();
  genteDentro.matrixAutoUpdate = false;
  /** A point of the scene in a room's own space, if its building's humans can be seen in it. */
  const enSala = (sala: SalaInterior, de: EnSitio, x: number, y: number, z: number): { x: number; y: number; z: number } | undefined => {
    const e = Object.values(EDIFICIOS_JORNADA).find((q) => q.id === de.sitio.id);
    return e && enSalaDe(sala, e.plano, x, y - de.y - 0.02, z);
  };
  type Pose = { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number };
  /** Whether the insides are one with the outsides (settings.interioresUnidos). Undefined until it is first read, below. */
  let unidos: boolean | undefined;
  let dentro: { readonly en: InteriorEdificio; readonly de: EnSitio; sala: SalaEnPlano } | undefined;
  /** Out at the building's own door, her back to it. */
  const enLaPuerta = (e: EnSitio): Pose => ({ x: e.principal.x, y: e.y, z: e.principal.z, yaw: Math.atan2(-(e.principal.x - e.sitio.x), -(e.principal.z - e.sitio.z)) });
  /** Into a building by its door, or (from the Mapa) straight to one of its rooms. */
  function entrarEn(de: EnSitio, salaId?: string): void {
    if (unidos) return enSuTerraza(de, salaId);
    const en = INTERIORES[de.sitio.id];
    if (!en) return;
    siguiendo.parar();
    if (paseo.volando) paseo.aterrizar();
    interior.abrirEdificio(en);
    interior.scene.add(avatar.g);
    const l = (salaId && en.llegada(salaId)) || en.entrada;
    dentro = { en, de, sala: en.masCercana(l.x, l.y) };
    // The plan (x, y) is the scene's (x, −z).
    paseo.terreno = { suelo: (x, z) => en.suelo(x, -z, paseo.y, interior.abierta), techo: (x, z) => en.techo(x, -z) };
    paseo.y = 0;
    paseo.poner(l.x, -l.y, Math.atan2(l.x - l.mira.x, l.mira.y - l.y));
    paseo.pitch = 0;
    ponerGente();
    o.say(`${salaId ? dentro.sala.sala.nombre : de.cat.nombre}. Se va andando de sala en sala; la salida, en la luz naranja de la entrada`, 5);
  }
  /** Before a room on its own deck, with the inside one with the outside: a clear spot at its edge, looking at its middle. */
  function enSuTerraza(de: EnSitio, salaId?: string): void {
    const s = SALAS_EN_SITIO[de.sitio.id]?.find((q) => q.id === salaId);
    if (!s) return;
    const plano = planoDe(de.sitio.id)!;
    const p = llegadaSitio(plano, s);
    avisarCarga(de);
    enElPiso(de.y + s.z, plano.aEscena(p.bx, p.by), plano.aEscena(p.mira.bx, p.mira.by));
    o.say(`${de.cat.salas.find((q) => q.id === salaId)!.nombre}. Se va andando a las demás por los puentes y las escaleras`, 5);
  }
  /** «Interiores unidos»: at once, from the settings or the Mapa. One in a room apart comes out by its door. */
  settings.onChange((v) => {
    if (v.interioresUnidos === unidos) return;
    salirDe();
    unidos = v.interioresUnidos;
    unirInteriores(unidos);
    for (const e of edificios) e.aro.visible = e.baliza.g.visible = !unidos && !!INTERIORES[e.sitio.id];
    // The rooms' furniture is there from now on: out of whatever has come to be where she stood.
    busca: for (let r = 0; r < 6; r += 0.4)
      for (let k = 0; k < 16; k++) {
        const [x, z] = [paseo.x + Math.cos((k * Math.PI) / 8) * r, paseo.z + Math.sin((k * Math.PI) / 8) * r];
        const h = pisa(x, z);
        if (h === undefined || Math.abs(h - paseo.y) > 1) continue;
        if (r) paseo.poner(x, z, paseo.yaw);
        break busca;
      }
  });
  /** The humans on their jornada, seen in the room she is in (or nearest), if it is cut from the building's model. */
  function ponerGente(): void {
    const { sala: s, de } = dentro!;
    const [c, ex, ez] = [enSala(s.sala, de, 0, 0, 0), enSala(s.sala, de, 1, 0, 0), enSala(s.sala, de, 0, 0, 1)];
    if (c && ex && ez) {
      // The room's own space, then the room in its place of the plan.
      const p = enPlano(s, { x: 0, y: 0 });
      genteDentro.matrix.makeRotationY(s.giro).setPosition(p.x, 0, -p.y);
      genteDentro.matrix.multiply(new THREE.Matrix4().makeBasis(new THREE.Vector3(ex.x - c.x, 0, ex.z - c.z), new THREE.Vector3(0, 1, 0), new THREE.Vector3(ez.x - c.x, 0, ez.z - c.z)).setPosition(c.x, c.y, c.z));
      genteDentro.add(personas.root);
      personas.ancha(s.sala.origen?.ancha ?? 1);
      interior.scene.add(genteDentro);
    } else {
      scene.add(personas.root);
      personas.ancha(1);
    }
  }
  function salirDe(): void {
    if (!dentro) return;
    const v = enLaPuerta(dentro.de);
    dentro = undefined;
    if (paseo.volando) paseo.aterrizar();
    scene.add(avatar.g);
    scene.add(personas.root);
    personas.ancha(1);
    interior.vaciar();
    paseo.terreno = fuera;
    paseo.y = v.y; // first her storey: the floor under her is looked up from it
    paseo.poner(v.x, v.z, v.yaw);
    antes = { x: paseo.x, z: paseo.z };
  }
  const aFuera = new THREE.Matrix4();
  function frameDentro(dt: number, m: Mando): void {
    const { en, de } = dentro!;
    interior.cerca(paseo.x, -paseo.z);
    interior.frame(solAhora.altura, dt);
    const s = en.masCercana(paseo.x, -paseo.z);
    if (s !== dentro!.sala) {
      dentro!.sala = s;
      ponerGente();
    }
    if (personas.root.parent === genteDentro) {
      personas.frame(dt, hora, dia, cam.copy(o.camera.position).applyMatrix4(aFuera.copy(genteDentro.matrix).invert()), de.sitio.id);
      personas.solo((x, y, z) => dentroDeSala(s.sala, enSala(s.sala, de, x, y, z)!));
    } else personas.frame(dt, hora, dia, cam, undefined);
    paseo.frame(dt, m);
    const c = o.camera.position;
    const q = en.camara({ x: paseo.x, y: -paseo.z, z: paseo.y + 1.6 }, { x: c.x, y: -c.z, z: c.y });
    c.set(q.x, q.z, -q.y);
  }

  /**
   * The camera behind her never ends up inside a mound, a thick trunk or a block: it comes in along its line to her
   * until nothing stands between them (it is not thrown up onto their tops: that would swing the view).
   */
  function camaraFuera(): void {
    const c = o.camera.position;
    const ex = paseo.x;
    const ey = paseo.y + 1.6;
    const ez = paseo.z;
    if (Math.hypot(c.x - ex, c.y - ey, c.z - ez) < 1) return;
    const PASOS = 12;
    for (let k = 1; k <= PASOS; k++) {
      const t = k / PASOS;
      const [px, py, pz] = [ex + (c.x - ex) * t, ey + (c.y - ey) * t, ez + (c.z - ez) * t];
      const enMadera = colosal?.madera?.dentro(px - COLOSAL.x, py - COLOSAL.y, pz - COLOSAL.z, 0.3 * t); // (beside the wood, not for being near it)
      const top = enMadera ? Infinity : sobre(ex + (c.x - ex) * t, ez + (c.z - ez) * t);
      if (top === undefined || ey + (c.y - ey) * t > top + 0.25) continue;
      const u = Math.max(0.5, k - 1.5) / PASOS;
      c.set(ex + (c.x - ex) * u, ey + (c.y - ey) * u, ez + (c.z - ez) * u);
      return;
    }
  }

  const cam = new THREE.Vector3();
  const camLocal = new THREE.Vector3();

  /** Up in the air at the side of the map nearest something of the sky (the dragon, the pangolin), looking at it. */
  function volarHacia(c: THREE.Vector3): void {
    const d = Math.hypot(c.x, c.z);
    const x = (c.x / d) * 3200;
    const z = (c.z / d) * 3200;
    paseo.bucea = false; // (from under the water too)
    paseo.despegar();
    paseo.poner(x, z, Math.atan2(-(c.x - x), -(c.z - z)));
    paseo.y = Math.max(700, suelo(x, z) + 250);
    paseo.pitch = Math.atan2(c.y - paseo.y, Math.hypot(c.x - x, c.z - z));
    antes = { x, z };
  }
  /** Its exterior is fetched when she comes near: up on a floor, she is told while it arrives. */
  function avisarCarga(e: EnSitio): void {
    if (!e.exterior?.arte.cargada) o.say(`Cargando ${e.sitio.id}…`, 5);
  }
  /** On a floor of a building at height `y`, looking at `mira`. */
  function enElPiso(y: number, p: { readonly x: number; readonly z: number }, mira: { readonly x: number; readonly z: number }): void {
    if (paseo.volando) paseo.aterrizar();
    paseo.y = y; // first her storey: the floor under her is looked up from it
    paseo.poner(p.x, p.z, Math.atan2(-(mira.x - p.x), -(mira.z - p.z)));
    paseo.pitch = 0;
    antes = { x: paseo.x, z: paseo.z };
  }
  /**
   * A few steps from a human, on their floor, looking at them (sabana/domain/junto-persona.ts). In a room with its inside
   * apart, in that room: on the building's own floor there is only its shell.
   */
  function juntoA(p: ReturnType<typeof personas.lista>[number]): void {
    const e = edificio(p.edificio)!;
    const s = unidos ? undefined : juntoEnInterior(p.edificio, { ...p, y: p.y - e.y - 0.02 });
    if (s) {
      entrarEn(e, s.sala);
      paseo.y = s.en.y; // first her storey: the floor under her is looked up from it
      paseo.poner(s.en.x, s.en.z, Math.atan2(-(s.el.x - s.en.x), -(s.el.z - s.en.z)));
      return;
    }
    avisarCarga(e);
    const c = sitioJunto(p, (x, z) => {
      const h = e.piso(x, z, p.y - e.y);
      return typeof h === "number" ? h + e.y : undefined;
    });
    enElPiso(p.y, c, p);
  }
  const api = {
    /** The exterior, or the room she is in. */
    get scene(): THREE.Scene {
      return dentro ? interior.scene : scene;
    },
    frame(dt: number, m: Mando) {
      t += dt;
      const h = hora + (24 * dt) / S1_DAY_REAL_S;
      if (h >= 24) dia++;
      hora = h % 24;
      solAhora = solReal(hora, SAB_MAP.lat, estacion.declinacion);
      if (dentro) return frameDentro(dt, m);
      cielo.update(hora, o.camera);
      // In the dust storm the air thickens to the colour of the ground it lifts, with no horizon.
      const f = scene.fog as THREE.FogExp2;
      f.density = NIEBLA + (0.03 - NIEBLA) * calima;
      if (calima > 0) f.color.lerp(POLVO, calima);
      const sigo = siguiendo.frame(dt, m.forward !== 0 || m.right !== 0 || paseo.ajeno, { x: paseo.x, y: paseo.y, z: paseo.z });
      if (sigo?.en) {
        paseo.x = sigo.en.x;
        paseo.z = sigo.en.z;
      }
      const nadaba = paseo.nada;
      paseo.frame(dt, m);
      camaraFuera();
      barrera(dt);
      if (paseo.nada && !nadaba && Math.hypot(paseo.x - COLOSAL.x, paseo.z - COLOSAL.z) < 260) o.say("X para bucear, A para subir. Bajo el núcleo del Comandante se forman las insignias", 5);
      const seDefiende = o.seDefiende?.() ?? false;
      if (llegada && !sigueQuieta(llegada, { x: paseo.x, z: paseo.z, volando: paseo.volando, seDefiende })) llegada = undefined;
      fauna.frame(dt, { x: paseo.x, y: paseo.y, z: paseo.z, nada: paseo.nada, volando: paseo.volando }, seDefiende, siguiendo.activo || jefes.guarda(paseo), llegada?.especie);
      o.camera.getWorldPosition(cam);
      luz.ambiente.copy(hemi.color).multiplyScalar(hemi.intensity);
      luz.sol.copy(sol.color).multiplyScalar(sol.intensity);
      luz.dir.copy(sol.position).normalize();
      const w = paseo.nada ? aguaEn(cam.x, cam.z) : undefined;
      const sumergida = bajoAgua.frame(t, cam, w === undefined ? 0 : w - cam.y, cielo.dia);
      domo.mesh.visible = !sumergida;
      if (sumergida) {
        f.color.copy(bajoAgua.color);
        f.density = bajoAgua.densidad;
        (scene.background as THREE.Color).copy(f.color);
      }
      domo.frame(cam, solAhora.dir, solAhora.altura, cielo.dia, f.color, t, estacion.nubes);
      terreno.nubes(solAhora.dir, t, estacion.nubes, cielo.dia);
      // The trees' shade: thrown away from the sun (a crown some 7 m up; long when it is low, gone by night).
      const largo = Math.min(22, 7 / Math.max(0.25, Math.tan((Math.max(1, solAhora.altura) * Math.PI) / 180)));
      const hs = Math.hypot(solAhora.dir.x, solAhora.dir.z) || 1;
      sombraSol.set((solAhora.dir.x / hs) * largo, (solAhora.dir.z / hs) * largo, 0.35 + 0.65 * Math.min(1, Math.max(0, solAhora.altura / 12)) * cielo.dia);
      if (calima > 0) domo.cenit.lerp(POLVO, calima);
      terreno.frame(cam);
      agua.frame(t, solAhora.dir, cielo.dia, domo.horizonte, domo.cenit, domo.solColor);
      arboles.frame(cam, luz, t);
      hierba.frame(cam, t, luz);
      turismo.frame(dt, cam);
      carrizos.frame(t);
      if (luego.length) seguirLuego(5);
      bruma.frame(t, cielo.dia);
      // Each heavy building: fetched when she comes within the middle radius of it and it is the nearest, and drawn only
      // while it is (never two heavy exteriors at once: two sites can both be within that radius). The others, their bulk.
      dibujado = exteriorCerca(cam.x, cam.z, CARGA_EDIFICIO, dibujado);
      personas.frame(dt, hora, dia, cam, dibujado);
      maestros.frame(dt, t, hora, { x: paseo.x, z: paseo.z });
      jefes.frame(dt, { x: paseo.x, z: paseo.z }, fauna.amenaza);
      dragon.update(t, solV.set(solAhora.dir.x, solAhora.dir.y, solAhora.dir.z), cam);
      // (its body is lost in the calima, and its power with it; and from under the water, neither)
      poder.acompana(t, dt, dragon.estado.fase === "descanso", f.density);
      if (sumergida) poder.root.visible = false;
      pangolin.update(t);
      if (!colosal && Math.hypot(cam.x - COLOSAL.x, cam.z - COLOSAL.z) < CARGA_COLOSAL) {
        const este = (colosal = new ComandanteColosal());
        scene.add(este.root);
        void este.listo.then(() => {
          if (!este.cargado) {
            // The network failed: told, and tried again in a while.
            scene.remove(este.root);
            o.say("No se pudo cargar el Comandante del Agua: se vuelve a intentar", 5);
            window.setTimeout(() => (colosal = undefined), 15000);
            return;
          }
          nublar(este.root);
          hitos.bultos["BIO-001"]!.visible = false;
        });
      }
      colosal?.frame(t, cam, cielo.dia);
      if (colosal?.cargado) {
        if (!vientres) {
          vientres = new VientresColosal(insigniasDe("sabana"));
          vientres.vestir = vestirAnimal;
          scene.add(vientres.root);
        }
        vientres.frame(t, cam, sumergida, cielo.dia);
        const nace = vientres.naciendo(t);
        if (nace && !naciendo && Math.hypot(cam.x - COLOSAL.x, cam.z - COLOSAL.z) < 420) o.say(`Nace ${nace.insignia.nombre.charAt(0).toLowerCase()}${nace.insignia.nombre.slice(1)}: sale de las aguas del Comandante`, 6);
        naciendo = !!nace;
      }
      cortejo.update(t);
      for (const e of edificios) {
        const cerca = e.sitio.id === dibujado;
        if (!e.exterior && cerca) {
          e.exterior = e.cat.exterior();
          e.casa.add(e.exterior.root);
        }
        // Its materials come with its files (the near detail, later): each is shaded by the clouds as it arrives.
        if (e.exterior && !e.nublado && (e.nublaEn -= dt) <= 0) {
          e.nublaEn = 2;
          e.nublado = e.exterior.arte.detalle;
          nublar(e.exterior.root);
        }
        if (cerca) e.baliza.frame(t);
        // (a building once fetched stays in memory: coming back to it, it is drawn at once)
        if (e.exterior) e.exterior.root.visible = cerca;
        const bulto = hitos.bultos[e.sitio.id];
        // (taken by the Mapa up to one of its floors, she is not left inside its bulk while its files arrive)
        const arriba = cerca && cam.y > e.y + 8 && Math.hypot(cam.x - e.sitio.x, cam.z - e.sitio.z) < 0.6 * e.sitio.claro;
        if (bulto) bulto.visible = !(cerca && (arriba || e.exterior?.arte.cargada));
        e.exterior?.frame?.(o.camera, solAhora.altura);
        if (cerca && unidos && SALAS_EN_SITIO[e.sitio.id]) {
          if (!e.muebles) e.casa.add((e.muebles = new MueblesSitio(SALAS_EN_SITIO[e.sitio.id]!)).root);
          e.muebles.frame(dt, e.casa.worldToLocal(camLocal.copy(cam)), solAhora.altura);
        }
        if (e.muebles) e.muebles.root.visible = cerca && !!unidos;
        e.exterior?.arte.ficcion(!(unidos && e.muebles?.puestas.length));
      }
    },
    linea: () =>
      dentro
        ? `${dentro.sala.sala.edificio} · ${dentro.en.en(paseo.x, -paseo.z)?.sala.nombre ?? (dentro.en.vestibulo ? "la galería" : "un pasillo")}${interior.cargada && interior.abierta(dentro.sala.sala.id) ? "" : " · cargando…"} · ${hhmm(hora)}`
        : `La Sabana · ${sectorDe(paseo.x, paseo.z) ?? "fuera del mapa"} · ${paseo.volando ? "volando" : paseo.bucea ? `buceando a ${Math.max(1, Math.round((aguaEn(paseo.x, paseo.z) ?? paseo.y) - paseo.y - 1.6))} m` : paseo.nada ? "nadando" : lugar(paseo.x, paseo.z)} · ${estacion.id === "seca" ? "la seca" : "las lluvias"} ${hhmm(hora)}${fauna.aviso ? `\n⚠ ${fauna.aviso}` : ""}`,
    sitios: () => [
      ...SITIOS.filter((q) => q.id.startsWith("edificio:")),
      // The setting, at hand where it is seen.
      { id: "ajuste:interiores", label: unidos ? "Interiores: unidos al edificio" : "Interiores: escena aparte", desc: unidos ? "Ir los separa: se entra en cada edificio por su puerta, a una escena aparte" : "Ir los une: las salas, en las terrazas y cúpulas de cada edificio, andando por sus puentes y escaleras", x: 0, z: 0, r: 2, cat: "Interiores" },
      // Every closed room of each building (Ir: in it).
      ...edificios.flatMap((e) => e.cat.salas.map((s) => ({ id: `sala:${s.id}`, label: `${e.sitio.id} · ${s.nombre}`, desc: `${s.edificio}: ${s.desc}`, x: e.sitio.x, z: e.sitio.z, r: 2, cat: "Interiores" }))),
      // Each family's home (Ir: beside it, at its kind's safe distance); who is where, in the Fauna window.
      ...HABITATS.map((h) => ({ id: `fauna:${h.especie}`, label: `${nombreFauna(h.especie)}: ${h.nombre}`, desc: `${h.codigo}. ${h.desc}`, x: h.x, z: h.z, r: h.vistaM, cat: "Fauna" })),
      ...turismo.sitios(),
      ...jefes.sitios(),
      ...maestros.sitios(),
      // Each human, where they are now (Ir: beside them).
      ...personas.lista().map((p) => ({ id: `persona:${p.nombre}`, label: nombreHumano(p.nombre), desc: `Ahora ${p.que}, en ${p.edificio}`, x: p.x, z: p.z, r: 2, cat: "Personajes" })),
      ...SITIOS.filter((q) => !q.id.startsWith("edificio:")),
    ],
    ir(id: string) {
      if (id === "ajuste:interiores") {
        settings.set("interioresUnidos", !unidos);
        o.say(unidos ? "Interiores unidos: las salas, en las terrazas y cúpulas de cada edificio" : "Interiores separados: se entra por la puerta de cada edificio", 5);
        return;
      }
      if (id.startsWith("sala:")) {
        const s = salaDe(id.slice(5));
        if (s) entrarEn(s.de, s.sala.id);
        if (unidos) siguiendo.parar();
        return;
      }
      const e = ESTACIONES_SABANA.find((q) => `estacion:${q.id}` === id);
      if (e) {
        aplicarEstacion(e);
        fauna.inquietar();
        o.say(e.nombre, 3);
        return;
      }
      if (SALTO_HORA[id] !== undefined) {
        hora = SALTO_HORA[id]!;
        return;
      }
      salirDe(); // anywhere else is outside
      siguiendo.parar();
      const parada = turismo.ante(id);
      if (parada) {
        llegada = undefined;
        if (paseo.volando) paseo.posar();
        paseo.y = parada.y;
        paseo.poner(parada.x, parada.z, Math.atan2(parada.x - parada.mira.x, parada.z - parada.mira.z));
        paseo.pitch = 0;
        antes = { x: paseo.x, z: paseo.z };
        return;
      }
      if (id === "lugar:bajo-comandante") {
        // In the water before the great womb, by the widest gap of its cage of roots.
        paseo.poner(COLOSAL.x + Math.sin(HUECO) * 23, COLOSAL.z + Math.cos(HUECO) * 23, HUECO);
        paseo.sumergir(COLOSAL.y + VIENTRE_MAYOR.y);
        paseo.pitch = 0.05;
        antes = { x: paseo.x, z: paseo.z };
        return;
      }
      if (id === "guardian" || id === "insignia") return volarHacia(id === "guardian" ? dragon.cabezaEn() : pangolin.en());
      if (cortejo.en(id)) {
        volarHacia(cortejo.en(id)!);
        return o.say(`${insigniaPorId(id)!.nombre}, insignia de la Sabana, junto a la cabeza del dragón`, 4);
      }
      const persona = id.startsWith("persona:") ? personas.lista().find((q) => q.nombre === id.slice(8)) : undefined;
      if (persona) {
        juntoA(persona);
        if (persona.que.startsWith("de camino")) o.say(`${nombreHumano(persona.nombre)} va ${persona.que}`, 3);
        return;
      }
      const piso = PISOS_EDIFICIOS.find((q) => `piso:${q.id}` === id);
      if (piso) {
        const e = edificio(piso.edificio)!;
        avisarCarga(e);
        return enElPiso(e.y + piso.y, piso, piso.mira);
      }
      const jefe = jefes.anteEl(id);
      if (jefe) {
        llegada = undefined;
        if (paseo.volando) paseo.aterrizar();
        paseo.y = suelo(jefe.x, jefe.z);
        paseo.poner(jefe.x, jefe.z, jefe.yaw);
        paseo.pitch = 0;
        antes = { x: paseo.x, z: paseo.z };
        return;
      }
      const maestro = maestros.anteEl(id);
      if (maestro) {
        if (paseo.volando) paseo.aterrizar();
        paseo.y = suelo(maestro.x, maestro.z);
        paseo.poner(maestro.x, maestro.z, maestro.yaw);
        paseo.pitch = 0;
        // (his own know she comes to him)
        llegada = { x: maestro.x, z: maestro.z, especie: maestro.especie };
        antes = { x: paseo.x, z: paseo.z };
        return;
      }
      const hab = id.startsWith("fauna:") ? habitatDe(id.slice(6)) : undefined;
      llegada = undefined;
      if (hab) {
        if (ponerJunto(hab.x, hab.z, hab.vistaM, true)) llegada = { x: paseo.x, z: paseo.z, especie: hab.especie };
      } else if (id.startsWith("edificio:") && edificio(id.slice(9))) {
        // South of it, far enough to see its three trees whole.
        const e = edificio(id.slice(9))!;
        paseo.y = e.y;
        paseo.poner(e.mirador.x, e.mirador.z, e.mirador.yaw);
        paseo.pitch = e.mirador.pitch ?? 0.22;
      } else {
        const s = SITIOS.find((q) => q.id === id);
        if (!s) return;
        ponerJunto(s.x, s.z, s.r);
        // (the colossal tree is looked at whole, not at the bed it stands on)
        if (id === "edificio:BIO-001") paseo.pitch = 0.2;
      }
      antes = { x: paseo.x, z: paseo.z };
    },
    aqui: (): AlAlcance | undefined => {
      if (dentro) {
        // Inside, the button only at the one way out: between rooms she walks.
        return dentro.en.enSalida(paseo.x, -paseo.z, paseo.y) ? { label: `Salir: ${dentro.de.cat.nombre}`, word: "Salir", puerta: true, run: salirDe } : undefined;
      }
      for (const e of edificios) {
        const p = puertaEn(paseo.x, paseo.z, paseo.y - e.y, e.puertas);
        if (!unidos && p && INTERIORES[e.sitio.id]) return { label: `Entrar: ${e.cat.nombre}`, word: "Entrar", puerta: true, run: () => entrarEn(e) };
      }
      // Beside a womb of the lake: what is forming in it, and how far it is.
      const junto = paseo.bucea && vientres ? gestaJunto(gestaEn(t), paseo.x, paseo.y, paseo.z) : undefined;
      if (junto) {
        const v = vientres!.hay(t).find((q) => q.gesta.orden === junto.orden)!;
        return { label: `${v.insignia.nombre}: ${v.ahora.etapa.nombre.toLowerCase()}`, word: "Mirar", run: () => o.say(textoGesta(v), 12) };
      }
      return paseo.volando ? undefined : jefes.aqui(paseo) ?? maestros.aqui({ x: paseo.x, z: paseo.z }, hora);
    },
    retar: { fauna, ahora: () => !dentro },
    ocupada: () => false,
    paseo,
    seres: () => (dentro ? [] : [...fauna.seres(), ...personas.seres(), ...maestros.seres(), ...jefes.seres()]),
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    siguiendo: () => siguiendo.activo,
    vistaFauna: (): VistaFauna => ({
      titulo: "La Sabana: una familia por especie, en su hábitat",
      // A little over the map's half side: the homes near its edge are not at the very rim of the window's globe.
      radio: SAB_MAP.medio * 1.05,
      fondo: (x, z) => (aguaEn(x, z) !== undefined ? "#3d6478" : mascaraEn(H, x, z, CANAL.roca) > 0.5 ? "#8a7460" : mascaraEn(H, x, z, CANAL.dosel) > 0.45 ? "#7f8a3e" : mascaraEn(H, x, z, CANAL.humedad) > 0.55 ? "#9aa04e" : "#c2a462"),
      hogares: () =>
        HABITATS.map((h) => ({
          id: `hogar:${h.especie}`,
          especie: h.especie,
          nombreEspecie: nombreFauna(h.especie),
          nombre: `${h.nombre} (${h.codigo}, sector ${sectorDe(h.x, h.z) ?? "?"})`,
          desc: h.desc,
          padre: h.padre,
          caben: Math.floor((Math.PI * h.areaM * h.areaM) / h.m2PorMiembro),
          manada: h.manada,
          seguridad: h.seguridad,
          fuente: h.fuente,
          x: h.x,
          z: h.z,
        })),
      animales: () => fauna.lista().map((a) => ({ ...a, nombreEspecie: nombreFauna(a.especie) })),
      ella: () => ({ x: paseo.x, z: paseo.z }),
      ir: (id) => irAnimal(id),
      seguir: (id) => {
        // Only from beside it: with no spot found she stays where she was, following no one.
        if (!irAnimal(id)) return;
        const a = fauna.lista().find((q) => q.id === id);
        if (a) siguiendo.empezar(`${nombreFauna(a.especie)}: ${a.rol}`, () => fauna.posDe(id), { x: paseo.x, y: paseo.y, z: paseo.z });
      },
    }),
    /** For the live checks. */
    prueba: {
      /** How long it took to be ready, ms: fetching the relief, tracing the rivers, building the world. */
      carga: {
        relieve: Math.round(t1 - t0),
        rios: Math.round(t2 - t1),
        mundo: Math.round(t3 - t2),
        partes,
        /** What is made after opening: how many things are left and how long each has taken so far, ms. */
        get luego() {
          return { quedan: luego.length + arboles.porHacer, ms: Object.fromEntries(Object.entries(luegoMs).map(([k, v]) => [k, Math.round(v)])) };
        },
      },
      H,
      hid,
      arb,
      terreno,
      agua,
      arboles,
      hierba,
      interior,
      fauna,
      dragon,
      pangolin,
      get colosal() {
        return colosal;
      },
      get vientres() {
        return vientres;
      },
      cortejo,
      personas,
      turismo,
      maestros,
      jefes,
      /** Moves the scene's clock on (the guardian's round with it). */
      avanzar: (s: number) => void (t += s),
      carrizos,
      /** The loose rocks: the kopjes' blocks and the scree. */
      piedras,
      sueltos,
      refugios: { madrigueras, cueva },
      /** Where the waterfall lands. */
      poza,
      movil,
      especies: ESPECIES.map((e) => e.id),
      suelo,
      aguaEn,
      lugar,
      get estacion() {
        return estacion.id;
      },
      get hora() {
        return hora;
      },
      fijarHora: (h: number) => void (hora = h),
      get sala() {
        return dentro?.sala.sala.id;
      },
      get dentroDe() {
        return dentro?.en;
      },
      /** Each building's art, once fetched (by its id). */
      get exteriores() {
        return Object.fromEntries(edificios.map((e) => [e.sitio.id, e.exterior?.arte]));
      },
      get exterior() {
        return edificio(SITIO_SAB002.id)?.exterior?.arte;
      },
      get calima() {
        return calima;
      },
    },
  };
  /** «Ir» from the Fauna window: to a home, or beside an animal at its kind's safe distance. */
  function irAnimal(id: string): boolean {
    if (id.startsWith("hogar:")) {
      api.ir(`fauna:${id.slice(6)}`);
      return false;
    }
    const h = habitatDe(id.split(":")[0]!);
    const p = fauna.posDe(id);
    if (!p || !h) return false;
    salirDe();
    siguiendo.parar();
    const puesta = ponerJunto(p.x, p.z, h.vistaM, true);
    llegada = puesta ? { x: paseo.x, z: paseo.z, especie: h.especie } : undefined;
    if (!puesta) o.say("No hay sitio firme junto a ese animal ahora: prueba dentro de un rato", 5);
    antes = { x: paseo.x, z: paseo.z };
    return puesta;
  }
  return api;
}

