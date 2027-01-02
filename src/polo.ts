import { TurismoAbierto } from "./turismo-abierto";
import { orillasTurismo, ANDEN, TURISMO } from "@modules/transporte/data/santuarios";
import { PLANTA } from "@modules/transporte/data/terminal";
import { CortejoVista } from "./adapters/three/cortejo-vista";
import { companerasDe, descEnMapa, insigniaPorId, insigniasDe, nombreEnMapa } from "@modules/insignias/data/insignias";
import * as THREE from "three";
import { nombreHumano } from "./gente-propia";
import { personFigure, type CubeFigure } from "./adapters/three/interior/figure";
import { figuraJugadora } from "./adapters/three/jugadora";
import { Paseo, SALIR_AGUA_M, type EscenaPropia, type Mando, type Sitio, type VistaFauna } from "./escena-propia";
import { ESTACIONES, FAUNA_POLO, HINLOPEN, type Estacion } from "@modules/polo/data/hinlopen";
import { ComandanteSolar } from "./adapters/three/comandante-solar";
import { YogaSic } from "./sic-yoga";
import { ReservasPolaresVista } from "./adapters/three/reservas-polares-vista";
import { ARBOL_CARNIVORO, CELDAS_POLARES, COLONIA_ADELIA, COLONIA_EMPERADOR, FAMILIAS_RESERVAS, celdaEn } from "@modules/polo/domain/reservas-polares";
import { VientresColosal } from "./adapters/three/vientres-colosal";
import { BajoAgua } from "./adapters/three/bajo-agua";
import { CAMPANA, CLARO_SOLAR, CUNA_POLO, servidos, SOLAR, VIENTRE_MAYOR } from "@modules/polo/domain/comandante-solar";
import { gestaEn, gestaJunto, textoGesta } from "@modules/sabana/domain/gestacion-lago";
import { abrirClaros, icebergs, ponerIcebergs, agua as aguaPolo, bordeAlkefjellet, cresta, enCharca, frenteGlaciar, lugar, suelo as sueloPolo, techo as techoPolo, h01, TORELLNESET, type Lugar } from "@modules/polo/domain/hielo";
import { enGuaridaOso, guaridaOso } from "@modules/polo/domain/habitats";
import { capacidad, hogaresPolo } from "@modules/polo/domain/hogares";
import { hogarMaestroPolo, puedeEstar } from "@modules/polo/domain/puestos";
import { Seguimiento } from "@modules/tasks/application/seguir";
import { COMPARTIMENTOS_POLO, SECCIONES_POLO, type SeccionPolo } from "@modules/polo/domain/secciones";
import { solReal } from "@modules/polo/domain/sol";
import type { Ventana } from "@modules/compartimentos/domain/compartimentos";
import { S1_DAY_REAL_S } from "@modules/sanctuary-one/domain/motion";
import type { Golpe } from "@modules/fauna/application/tratos-humano";
import { DayNight, cieloReal } from "./adapters/three/day-night";
import { FaunaPolo } from "./polo-fauna";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { ProteccionEscena } from "./adapters/three/proteccion-escena";
import { CUERPO_ELLA, Wendigo } from "./adapters/three/wendigo";
import { HEROE_WENDIGO, WENDIGO } from "@modules/sanctuary-one/data/wendigo";
import { ESCALA_HEROE_WENDIGO, ZANCADA_HEROE_S } from "@modules/sanctuary-one/domain/wendigo";
import { dondeGuardianPolo, RONDA_POLO } from "@modules/polo/domain/guardian";
import { jefesDe } from "@modules/jefes/data/jefes";
import { JefeFinalVista } from "./adapters/three/jefe-final";
import { ALCANCE_M, botonMuestra, JefesEscena } from "./jefes-escena";
import { arbolesPolo, SITIOS_ARBOLES, SUBE_M, type ArbolesPolo } from "@modules/polo/data/arboles-polo";
import { CIELO_POLAR_M, COLOSAL_POLAR, edificiosPolares, ICEBERGS_POLARES, SITIOS_POLARES, tempanoColosal } from "@modules/polo/data/polares";
import { PolaresVista } from "./adapters/three/polares-vista";
import { interiorALaVista } from "@modules/settings/domain/detalle";
import { settings } from "./ui/settings-store";
import type { Floor, Solid } from "@modules/aerial-sanctuary/domain/walk";
import { TerrenoArboles } from "@modules/polo/domain/terreno-arboles";
import { ESFERA_MORSA, rondaDragonPolo } from "@modules/polo/data/dragon-hielo";
import { EMBLEMA_POLO, EXPLOTADA_MORSA } from "@modules/polo/application/personajes";
import { PAREJAS, enLaEstela } from "@modules/fauna/application/guardias";
import { MAESTROS_POLO } from "@modules/maestros/data/polo";
import { ImpulsoVuelo } from "./adapters/three/impulso-vuelo";
import { InsigniaVuelo } from "./adapters/three/insignia-vuelo";
import { MaestrosEscena, type AulaMaestros } from "./maestros-escena";
import { PersonasPolo } from "./polo-personas";
import { GenteEscena } from "./gente-escena";
import { LLEGADA_POLARES, corrosPolares, pisaPolares } from "@modules/polo/application/gente-polares";
import { HUMANOS } from "@modules/personajes/data/humanos";
import { carpetRoute, type CarpetStation } from "@modules/sanctuary-one/data/alfombras";
import { along, flightSpeed, route, type Route } from "@modules/sanctuary-one/domain/motion";
import { buildS1Scene } from "./adapters/three/s1-models";
import { CarpetStationsView } from "./adapters/three/carpet-stations";
import { PisosCristalVista } from "./adapters/three/pisos-cristal";
import { poderDeHuesos } from "./adapters/three/poderes-guardianes";
import { DragonHieloVista } from "./adapters/three/dragon-hielo";
import { CarpetStations } from "./ui/carpet-stations";
import {
  Cascadas,
  Desprendimiento,
  alkefjelletArte,
  banquisaArte,
  detalleSeccion,
  floraArte,
  habitatsArte,
  hogaresArte,
  glaciarArte,
  icebergsArte,
  lejosArte,
  mar,
  playaArte,
  tempanosArte,
  tempanosLejos,
} from "./adapters/three/polo-arte";

/**
 * EL POLO (Berón 2026-12-17: «crea un nuevo escenario solo del polo en base a las imágenes que te pase, sin reutilizar el
 * glacial actual, que sea al detalle y realista»), el cuarto escenario del 1: 1,4 × 1,4 km del estrecho de Hinlopen
 * (modules/polo/data/hinlopen.ts). Se pisa todo lo que se ve (modules/polo/domain/hielo.ts): los témpanos, la banquisa,
 * la playa, la pedrera; los icebergs y los acantilados son paredes que se suben volando. El cielo es el de 79,8° N
 * (polo/domain/sol.ts): en verano el sol de medianoche; en otoño la noche oscura con aurora (adapters/three/day-night.ts).
 * Por compartimentos (modules/compartimentos): lo menudo y los animales, solo los de su sección.
 */
const SALTO_HORA: Readonly<Record<string, number>> = { "hora:mediodia": 12, "hora:tarde": 18, "hora:medianoche": 0 };

/** What its sanctuary (src/polo-santuario.ts: the initiation, the jornada, the duels, the kept game) moves of the scene. */
export interface PoloMundo {
  /** Her figure, and its place. */
  readonly avatar: { readonly g: THREE.Group; readonly f: CubeFigure };
  readonly fauna: FaunaPolo;
  readonly personas: PersonasPolo;
  readonly terreno: TerrenoArboles;
  /** The trees' drawing (sanctuary 1's heights: `SUBE_M` under the scene's). */
  readonly arboles: THREE.Object3D;
  /** What is built, for the echo (walls, glass, trunks), at the pole's heights. */
  readonly solidos: readonly Solid[];
  /** Someone else moves her and the camera now (a challenge's stage, the great tank, a duel): her walk waits. */
  actuando: boolean;
  reloj(): { readonly dia: number; readonly hora: number };
  ponerReloj(dia: number, hora: number): void;
  /** The tree floor she is on (its area), if any. */
  area(): string | undefined;
  /** The floor or ice at a point near a height (undefined: a wall takes it). */
  pisable(x: number, y: number, z: number): number | undefined;
  /** Put her there, standing, whatever she was doing. */
  poner(p: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number }): void;
  /** Off to a floor of the trees by carpet (`salto`: at once); false if no carpet stops there. */
  irAPiso(area: string, salto: boolean): boolean;
  readonly viajando: boolean;
  estacion(): CarpetStation | undefined;
}

export function crearPolo(o: {
  readonly camera: THREE.PerspectiveCamera;
  say(t: string, s?: number): void;
  golpe?(g: Golpe): void;
  seDefiende?(): boolean;
  /** Donde abre la ventana de las alfombras. */
  readonly root: HTMLElement;
  /** Las lecciones de sus maestros (maestros-escena.ts). */
  readonly aula?: AulaMaestros;
  /**
   * Qué edificios lleva: los edificios-árbol del santuario 1 (el polo del dragón, como siempre) o, en el Terreno Polar
   * (docs/design/terreno-polar.md), los seis polares de cast-love/earth/ice en los nodos del plano v04. Lo demás, el estrecho,
   * su fauna, el guardián, la ventisca y el Comandante Solar, es el mismo santuario.
   */
  readonly edificios?: "arbol" | "polares";
}): EscenaPropia & { readonly paseo: Paseo; readonly prueba: unknown; readonly mundo: PoloMundo } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9cc3dd);
  // Clear polar air: a light haze only (the far mountains carry their own blue).
  const NIEBLA = 0.00045;
  scene.fog = new THREE.FogExp2(0xbcd3e2, NIEBLA);
  let estacion: Estacion = ESTACIONES[0]!;
  const opciones = () => ({ charcasLiquidas: estacion.charcasLiquidas, araosEnCornisa: estacion.araosEnCornisa, guaridas: estacion.guaridas, nidosGaviota: estacion.nidosGaviota });

  const hemi = new THREE.HemisphereLight(0xdfeefa, 0x3a5468, 1.1);
  const sol = new THREE.DirectionalLight(0xfff1dc, 2.4);
  scene.add(hemi, sol);
  let hora = 17.5;
  let dia = 0;
  const cielo = new DayNight(scene, hemi, sol, {
    fondo: true,
    diaCielo: 0x7fb3db,
    diaNiebla: 0xc4d8e6,
    solDia: 2.4,
    hemiDia: 1.1,
    aurora: true,
    cielo: (h) => {
      const s = solReal(h, HINLOPEN.lat, estacion.declinacion);
      return cieloReal(s.dir, s.altura);
    },
  });

  // The pole of the dragon: its trees, each in a clearing of the strait (no floe under its base).
  const polares = o.edificios === "polares" ? edificiosPolares() : undefined;
  const AP: ArbolesPolo = polares ?? arbolesPolo();
  // And the open water under the Solar Commander.
  ponerIcebergs(polares ? ICEBERGS_POLARES : undefined);
  // (And that of the terminal and its stops, that float: turismo-abierto.ts.)
  const SITIO = TURISMO[polares ? "terreno-polar" : "polo-dragon"];
  abrirClaros([...AP.claros, CLARO_SOLAR, { x: SITIO.terminal.x, z: SITIO.terminal.z, r: PLANTA.r * SITIO.terminal.k + 10 }, ...SITIO.paradas.map((p) => ({ x: p.x, z: p.z, r: ANDEN.r + 5 }))]);

  // --- What is big and seen from everywhere: drawn once ---
  const agua = mar();
  const montes = lejosArte();
  scene.add(agua.root, tempanosArte(), tempanosLejos(), icebergsArte(), glaciarArte(), playaArte(), montes);
  let banquisa = banquisaArte(estacion.charcasLiquidas);
  let roca = alkefjelletArte(estacion.araosEnCornisa);
  let habitats = habitatsArte(estacion);
  let flora = floraArte(estacion.flora);
  let hogares = hogaresArte(estacion);
  scene.add(banquisa, roca, habitats, flora, hogares);
  const cascadas = new Cascadas();
  const calving = new Desprendimiento();
  scene.add(cascadas.root, calving.root);
  function aplicarEstacion(e: Estacion): void {
    estacion = e;
    for (const m of [banquisa, roca, habitats, flora, hogares]) {
      scene.remove(m);
      m.traverse((n) => (n as THREE.Mesh).geometry?.dispose());
    }
    banquisa = banquisaArte(e.charcasLiquidas);
    roca = alkefjelletArte(e.araosEnCornisa);
    habitats = habitatsArte(e);
    flora = floraArte(e.flora);
    hogares = hogaresArte(e);
    scene.add(banquisa, roca, habitats, flora, hogares);
    cascadas.root.visible = e.cascadas;
    abrir(seccion);
  }

  // --- The tree-buildings (the pole of the dragon): sanctuary 1's own, drawn by its own code, `SUBE_M` up to the pole's
  // sea; their floors closed in glass with a door to each carpet station; the stations' carpets alive near her. ---
  // (In the Terreno Polar, the six polar buildings instead: each model where the plan v04 puts it, looking at the colossal.)
  const polaresVista = polares ? new PolaresVista({ x: -170, z: 210 }) : undefined;
  const arboles = { root: polaresVista?.root ?? buildS1Scene(AP.TL, { globe: false, merge: true }).root };
  if (!polares) {
    for (const n of ["mar", "mar-desde-abajo"]) arboles.root.getObjectByName(n)?.removeFromParent();
    arboles.root.position.y = SUBE_M;
    arboles.root.name = "edificios-arbol";
  }
  scene.add(arboles.root);
  /** Whose furniture is drawn (settings.interioresUnidos): every building's, or only the one's she is in. */
  let interior: string | null | undefined;
  const verInteriores = (x: number, z: number): void => {
    const de = interiorALaVista(settings.value.interioresUnidos, AP.cajas, x, z, interior);
    if (de === interior) return;
    interior = de;
    polaresVista?.interiores(de);
    if (!polares) for (const m of arboles.root.children) if (m.userData.edificio) m.visible = de === undefined || de === m.userData.edificio;
  };
  const cristal = polares ? undefined : new PisosCristalVista(AP.cuartos);
  if (cristal) scene.add(cristal.root);
  const alfombrasVista = new CarpetStationsView(scene, AP.estaciones);
  /** The Terreno Polar's new controls (cast-love/earth/ice, yoga-SIC): in its Yoga room. */
  const rayoYoga = new THREE.Raycaster();
  /** What can hide her from the Yoga camera: the triangles of the buildings near where she opened it (made once, on opening: a ray against a whole building, several times a second, is too much for a phone). */
  let paredesYoga: THREE.Mesh | undefined;
  const dosCaras = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const paredesCerca = (x: number, y: number, z: number, r = 6.5): THREE.Mesh => {
    paredesYoga?.geometry.dispose();
    const pos: number[] = [];
    const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const cerca = (v: THREE.Vector3): boolean => Math.abs(v.x - x) < r && Math.abs(v.y - y) < r && Math.abs(v.z - z) < r;
    polaresVista?.root.updateMatrixWorld(true);
    polaresVista?.root.traverse((m) => {
      // (Their glass does not hide her; a building that is not near is not looked at.)
      if (!(m instanceof THREE.Mesh) || (m.material as THREE.Material).transparent) return;
      const g = m.geometry as THREE.BufferGeometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      const bola = g.boundingSphere!.clone().applyMatrix4(m.matrixWorld);
      if (bola.center.distanceTo(a.set(x, y, z)) > bola.radius + r) return;
      const p = g.getAttribute("position");
      const idx = g.getIndex();
      const n = idx ? idx.count : p.count;
      for (let i = 0; i < n; i += 3) {
        const [i0, i1, i2] = idx ? [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)] : [i, i + 1, i + 2];
        a.fromBufferAttribute(p, i0).applyMatrix4(m.matrixWorld);
        b.fromBufferAttribute(p, i1).applyMatrix4(m.matrixWorld);
        c.fromBufferAttribute(p, i2).applyMatrix4(m.matrixWorld);
        if (cerca(a) || cerca(b) || cerca(c)) pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return new THREE.Mesh(g, dosCaras);
  };
  const yoga = polares
    ? new YogaSic({
        scene,
        camera: o.camera,
        say: o.say,
        tapa: (desde, hacia, lejos) => {
          if (!paredesYoga) return undefined;
          rayoYoga.set(desde, hacia);
          rayoYoga.far = lejos;
          return rayoYoga.intersectObject(paredesYoga, false)[0]?.distance;
        },
      })
    : undefined;

  // --- The Solar Commander (Berón 2026-12-27), the sanctuary's sun: the colossal over the strait, its minis round every
  // tree, and under the sea, at the ends of its tentacles, the bubbles where the ice's insignias form. ---
  const solar = new ComandanteSolar(servidos(polares ? AP.cajas.filter((c) => c.id !== COLOSAL_POLAR.id) : AP.cajas, (id) => polares?.altos[id] ?? AP.TL.towers.find((q) => q.id === id)!.rootHeight), !polares);
  scene.add(solar.root);
  const vientres = new VientresColosal(insigniasDe("polo-dragon"), CUNA_POLO);
  scene.add(vientres.root);
  const bajoAgua = new BajoAgua(window.matchMedia("(pointer: coarse)").matches ? 350 : 800, new THREE.Color(0x1f7397), new THREE.Color(0x062a42), true);
  scene.add(bajoAgua.root);
  const ORO_SOLAR = new THREE.Color(0xffd9a0);
  const camara = new THREE.Vector3();
  let naciendo = false;
  const lejosDelSolar = (): number => Math.hypot(paseo.x - SOLAR.x, paseo.z - SOLAR.z);

  const avatar = { g: new THREE.Group(), f: figuraJugadora(0.94) };
  avatar.g.add(avatar.f.root);
  scene.add(avatar.g);
  const paseo = new Paseo(o.camera, { suelo: (x, z) => sueloPolo(x, z, opciones()), agua: (x, z) => aguaPolo(x, z, opciones()), techo: techoPolo }, avatar);
  // With the trees, the floor depends on her height (the floor under her feet, the glass at her height, the slab overhead).
  const terreno = new TerrenoArboles({ suelo: (x, z) => sueloPolo(x, z, opciones()), agua: (x, z) => aguaPolo(x, z, opciones()), techo: techoPolo }, AP.world, AP.cajas, () => paseo.y, polares ? SALIR_AGUA_M : undefined, polares ? () => paseo.volando : undefined);
  const turismo = new TurismoAbierto(SITIO, () => 0, { tonos: { claro: 0xf4f8fb, madera: 0x9db6c6, vidrio: 0x8fd0e6, piedra: 0xdfe8ee } });
  scene.add(turismo.root);
  paseo.terreno = turismo.sobre(terreno, () => paseo);
  // She starts on the pack's edge, looking north-east over the strait to the bergs (the photos' view).
  paseo.poner(-170, 210, Math.atan2(-(250 + 170), -(-330 - 210)));

  // --- The carpets (the pole of the dragon): on a station's pad the orange button opens its window (the same as sanctuary
  // 1's: ui/carpet-stations.ts) and the carpet flies her there by its route (out of the door, up its lane, in). ---
  let viaje: { way: Route; s: number; to: CarpetStation } | undefined;
  const alfombra = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 2.6), new THREE.MeshStandardMaterial({ color: 0x2f7f8f, roughness: 0.8 }));
  alfombra.visible = false;
  scene.add(alfombra);
  const volarAlfombra = (from: CarpetStation, to: CarpetStation): void => {
    siguiendo.parar();
    viaje = { way: route(carpetRoute({ ...AP.world, towers: polares ? polares.torres : AP.TL.towers }, from, to, polares ? CIELO_POLAR_M : undefined)), s: 0, to };
    o.say(`En alfombra hacia ${to.kind === "piso" ? to.label : `${to.label.toLowerCase()} de ${to.building}`}`, 3);
  };
  const ponerEn = (st: CarpetStation): void => {
    paseo.volando = false;
    paseo.y = st.y + 0.05;
    paseo.poner(st.x, st.z, Math.atan2(-st.out.x, -st.out.z) + Math.PI);
  };
  const alfombras = new CarpetStations(o.root, {
    vehicle: "santuario-1",
    stations: AP.estaciones,
    node: (s, st) => ({ label: s.kind === "piso" ? s.label : `${s.label} (${s.building})`, desc: s.kind === "piso" ? `Piso de ${s.building}, cerrado en cristal: se entra por su puerta` : s.kind === "copa" ? "La copa del árbol: desde aquí las alfombras van a las copas y pies de los otros" : "El pie del árbol, en su base sobre el agua", category: st.reach === "santuario" ? s.building : s.kind === "piso" ? "Pisos" : "Copa y pie" }),
    fly: volarAlfombra,
    teleport: (to) => ponerEn(to),
  });

  // --- The compartments: only her section's small things and animals ---
  // A blow knocks her down for real (escena-propia.ts `derribar`), and her body takes it (the host's health).
  const tumbar = (g: Golpe): void => {
    if (g.dano.severidad > 0) paseo.derribar(2 + 3 * g.dano.severidad);
    o.golpe?.(g);
  };
  const fauna = new FaunaPolo({ say: o.say, ...(o.golpe ? { golpe: (g: Golpe) => tumbar(g) } : {}), estacion: opciones, evita: [...(polares ? polares.claros : []), ...orillasTurismo(SITIO)] });
  scene.add(fauna.root);
  /** The Terreno Polar's reserves of the matrix (earth/ice): the two penguin colonies and the wild ice with the tree's cell. */
  const reservas = polares ? new ReservasPolaresVista({ suelo: (x, z) => sueloPolo(x, z, opciones()) ?? 0, cresta, charca: enCharca }) : undefined;
  if (reservas) scene.add(reservas.root);
  let seccion: SeccionPolo = COMPARTIMENTOS_POLO.de(paseo.x, paseo.z);
  let vent: Ventana = COMPARTIMENTOS_POLO.ventana(seccion);
  let detalle: THREE.Group | undefined;
  function abrir(s: SeccionPolo): void {
    if (detalle) {
      scene.remove(detalle);
      detalle.traverse((n) => {
        const m = n as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | undefined;
        if (mat && !Array.isArray(mat)) mat.dispose();
      });
    }
    seccion = s;
    vent = COMPARTIMENTOS_POLO.ventana(s);
    detalle = detalleSeccion(s.id, vent);
    scene.add(detalle);
    fauna.poner(s, vent, { x: paseo.x, z: paseo.z });
  }
  abrir(seccion);
  aplicarEstacion(estacion);

  // --- The barrier: the ventisca (Berón 17:34: «la barrera debería ser la ventisca»), the ice's own storm at the
  // edge (protecciones.ts LIMITE_POLO, O17): it pushes her back harder the nearer she gets and never lets her reach the
  // edge, on the ice, in the sea and in the air (it has a roof: a sphere), and the snow fills the screen. ---
  const ventisca = new ProteccionEscena("polo", scene, (x, z) => Math.max(sueloPolo(x, z, opciones()) ?? 0, aguaPolo(x, z, opciones()) ?? 0), Math.min(2, window.devicePixelRatio || 1), (t, sec) => o.say(t, sec));
  let blanco = 0;
  let antes = { x: paseo.x, z: paseo.z };
  const r0 = (x: number, z: number) => Math.hypot(x - LIMITE_POLO.centro.x, z - LIMITE_POLO.centro.z);
  function barrera(dt: number): void {
    const p = { x: paseo.x, y: paseo.y, z: paseo.z };
    blanco = ventisca.frame(dt, p).tapa;
    // (In a friendly duel she is where it has her.)
    if (paseo.ajeno) return;
    const q = ventisca.empujar(p, dt);
    // Carried by the wind, but not into a wall (an iceberg, the cliff): there the wall holds her, and the wind still
    // stops her going on outwards (she stays where she was), so walking along a wall never takes her past it.
    const g = sueloPolo(q.x, q.z, opciones());
    if (paseo.volando || g === undefined || g - paseo.y < 0.6) {
      paseo.x = q.x;
      paseo.z = q.z;
    } else if ((q.x !== p.x || q.z !== p.z) && r0(p.x, p.z) > r0(antes.x, antes.z)) {
      paseo.x = antes.x;
      paseo.z = antes.z;
    }
    antes = { x: paseo.x, z: paseo.z };
    if (paseo.volando && q.y < paseo.y) paseo.y = q.y;
    ventisca.mecer(o.camera, paseo.yaw);
  }

  // --- The Wendigo, a HERO (3,5 m freed, 1,92 m as a man; Berón 21:03 and his sheets of 12-26; before, 17:34, the 1's giant guardian outside the ventisca): its short
  // round on the pack near where she arrives, flying low now and then with the grimorio (modules/polo/domain/guardian.ts). ---
  // --- The ice dragon, the pole's guardian (Berón 2026-12-18, «idéntico a la foto»): its dance round the pole, outside
  // the ventisca, high over the trees (modules/polo/data/dragon-hielo.ts). ---
  const dragon = new DragonHieloVista(rondaDragonPolo());
  const poder = poderDeHuesos("dragon-hielo", dragon.vista.root);
  dragon.root.add(poder.root);
  scene.add(dragon.root);
  // By its head the insignia, the walrus (O1/O16: fauna/application/guardias.ts), whose young grows in its sphere.
  const pareja = PAREJAS[EMBLEMA_POLO.id]!;
  const morsa = new InsigniaVuelo({ especie: EMBLEMA_POLO.especie, cuerpo: enLaEstela(EMBLEMA_POLO.id).cuerpo, adulto: pareja.adulto, nace: pareja.nace, esfera: ESFERA_MORSA, gesto: "calma", sinNiebla: true });
  scene.add(morsa.root);
  morsa.update(0);
  // And the other five insignias, round its head (modules/insignias/application/cortejos.ts).
  const cortejo = new CortejoVista("polo-dragon");
  scene.add(cortejo.root);

  // --- The sanctuary's humans, on their jornada in the tree-buildings (polo-personas.ts), and its masters, one per
  // species by its family's home, on the ice or the shore nearest it (maestros-escena.ts). ---
  // (In the Terreno Polar, every one of them too, where they gather: polo/application/gente-polares.ts; reglas.md §6.6.)
  const personas = polares ? (new GenteEscena({ quienes: HUMANOS, corros: corrosPolares(), pisa: pisaPolares, llega: LLEGADA_POLARES }) as unknown as PersonasPolo) : new PersonasPolo(AP.TL, SUBE_M, hora);
  scene.add(personas.root);
  const alt = (x: number, z: number): number => sueloPolo(x, z, opciones()) ?? 0;
  const maestros = new MaestrosEscena({
    maestros: MAESTROS_POLO,
    hogar: hogarMaestroPolo,
    libre: (x, z) => puedeEstar(x, z, opciones()),
    suelo: alt,
    say: (tx, s) => o.say(tx, s),
    ...(o.aula ? { aula: o.aula } : {}),
  });
  scene.add(maestros.root);

  const guardian = new Wendigo(ESCALA_HEROE_WENDIGO, { x: RONDA_POLO.x, z: RONDA_POLO.z }, dondeGuardianPolo, { vueloM: HEROE_WENDIGO.vueloM.value, zancadaS: ZANCADA_HEROE_S });
  scene.add(guardian.root);
  // He goes his round as a man (his sheet, Berón 2026-12-26), on the ice and in the air: flying with the grimorio is a
  // spell, and «todos los hechizos los puede hacer de forma humana» (Berón 2026-12-27). The beast above gives him his
  // place, his turn and his height; it is seen only when he frees himself.
  const guardianHumano = { g: new THREE.Group(), f: personFigure("Wendigo") };
  guardianHumano.g.scale.setScalar(HEROE_WENDIGO.altoHumanoM.value / 1.78); // (the figure is 1,78 m tall)
  guardianHumano.g.add(guardianHumano.f.root);
  scene.add(guardianHumano.g);
  let zancadaGuardian = 0;
  // Near, he is one of the pole's two final bosses (modules/jefes): one form burns away while the other comes, and the
  // spirits of his animals go with him (adapters/three/jefe-final.ts). The beast keeps its own place and turn on its
  // round: `liberado` undoes them under the vista, which stands there.
  /** From how near he is one of the bosses (his spirits' models are fetched then), and from how near they are drawn, m: as in jefes-escena.ts. */
  const VER_JEFE_M = 120;
  const LUZ_JEFE_M = 45;
  const jefeWendigo = jefesDe("polo-dragon").find((j) => !j.figuras)!;
  const liberado = new THREE.Group();
  liberado.matrixAutoUpdate = false;
  let vistaGuardian: JefeFinalVista | undefined;
  const hacerVistaGuardian = (): JefeFinalVista => {
    guardianHumano.g.position.set(0, 0, 0);
    guardianHumano.g.rotation.y = 0;
    guardianHumano.g.visible = true;
    guardian.root.visible = true;
    liberado.add(guardian.root);
    const v = new JefeFinalVista(jefeWendigo, { humana: guardianHumano.g, liberada: () => guardian.listo.then(() => liberado) });
    scene.add(v.root);
    void guardianHumano.f.modeloListo.then(() => v.vestir());
    // Nothing on his round frees him (modules/jefes/domain/liberacion.ts): the beast is shown when she asks to see it,
    // for as long as that lasts; fetched now.
    v.calmaS = 0;
    v.pedir();
    return v;
  };
  /** Seconds left of the freed form she asked to see (jefes-escena.ts PEDIDA_S), and what the orange button offers by him. */
  const muestraGuardian = { pedida: 0 };
  const aquiGuardian = () => {
    const v = vistaGuardian;
    if (!v?.liberable || Math.hypot(guardian.root.position.x - paseo.x, guardian.root.position.z - paseo.z) > ALCANCE_M) return undefined;
    return botonMuestra(jefeWendigo, v, muestraGuardian, (tx, s) => o.say(tx, s));
  };
  /** The man on his round: walking on the ice, flying (the grimorio) as soon as he is off it (the figure eases from one to the other). */
  const moverGuardianHumano = (dt: number): void => {
    zancadaGuardian += HEROE_WENDIGO.pasoMs.value * dt * 3;
    const vuela = guardian.enVuelo > 0;
    if (vuela) guardianHumano.f.fly(t, { adelante: 1, lado: 0 });
    else guardianHumano.f.walk(zancadaGuardian, 1);
    guardianHumano.f.update(dt);
  };
  const impulsoGuardian = new ImpulsoVuelo();
  scene.add(impulsoGuardian.root);
  // The other one, the woman (her sheet, Berón 2026-12-26), stands in the middle of his round, facing where she arrives.
  const jefes = new JefesEscena({
    jefes: jefesDe("polo-dragon"),
    sitio: () => ({ x: RONDA_POLO.x, z: RONDA_POLO.z, yaw: Math.atan2(-170 - RONDA_POLO.x, 210 - RONDA_POLO.z) }),
    libre: (x, z) => puedeEstar(x, z, opciones()),
    suelo: alt,
    say: (tx, s) => o.say(tx, s),
    // Freed, she is a beast of bone like his, on the same bones, standing in her place.
    bestia: (j) => {
      const b = new Wendigo(j.alto.liberada / WENDIGO.altoM.value, undefined, undefined, undefined, CUERPO_ELLA);
      b.quieta = true;
      return b;
    },
  });
  scene.add(jefes.root);

  // The cold water (Giesbrecht's 1-10-1: a minute of cold shock, ten of useful movement, an hour to lose consciousness).
  let avisoFrio = false;
  let t = 0;
  let proximoBloque = 40;
  const nombreLugar: Readonly<Record<Lugar, string>> = { mar: "en el agua", tempano: "en un témpano", banquisa: "en la banquisa", iceberg: "sobre un iceberg", acantilado: "en el acantilado", pedrera: "en la pedrera", glaciar: "sobre el casquete", playa: "en la playa" };
  /** Outdoors in the Terreno Polar: the matrix's cell she is in, and that it is reserved. */
  const reservaAhora = (): string => {
    const c = polares && !pisoAhora() && !viaje ? celdaEn(paseo.x, paseo.z) : undefined;
    return c ? ` · ${c.reservada ? "reserva" : "zona"} ${c.id}: ${c.nombre.toLowerCase()}` : "";
  };
  const hhmm = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.floor((h % 1) * 60)).padStart(2, "0")}`;

  const berg = (id: string) => icebergs().find((b) => b.id === id)!;
  const SITIOS: Sitio[] = [
    ...SECCIONES_POLO.map((q) => ({ id: q.id, label: q.nombre, desc: q.desc, x: q.x, z: q.z, r: 30, cat: "Secciones" })),
    { id: "berg:piramide", label: "El iceberg pirámide", desc: "El pináculo de 42 m que se refleja en el agua quieta", x: berg("piramide").x, z: berg("piramide").z, r: 50, cat: "Icebergs" },
    { id: "berg:arco", label: "El iceberg del arco", desc: "Dos pilares de hielo unidos por arriba: bajo el arco pasa el mar", x: berg("arco").x, z: berg("arco").z, r: 40, cat: "Icebergs" },
    { id: "berg:alas", label: "El iceberg de las dos alas", desc: "Dos alas de hielo turquesa con agua entre ellas", x: berg("alas").x, z: berg("alas").z, r: 30, cat: "Icebergs" },
    { id: "berg:torres", label: "El iceberg de las dos torres", desc: "Dos torres de hielo glaciar azul de 36 m", x: berg("torres").x, z: berg("torres").z, r: 40, cat: "Icebergs" },
    { id: "berg:esculpido", label: "El iceberg esculpido", desc: "110 m de hielo en vetas y cuchillas azules", x: berg("esculpido").x, z: berg("esculpido").z, r: 60, cat: "Icebergs" },
    // One family per kind, each at its home (hogares.ts): the Mapa's «Fauna» takes her to each.
    ...hogaresPolo().map((h) => ({ id: `fauna:${h.especie}`, label: `${FAUNA_POLO.find((f) => f.id === h.especie)?.nombre ?? h.especie}: ${h.nombre.charAt(0).toLowerCase()}${h.nombre.slice(1)}`, desc: h.desc, x: h.x, z: h.z, r: h.vistaM, cat: "Fauna" })),
    // The matrix's cells (earth/ice): the new ones take her beside their family; the rest, to their middle.
    ...(polares
      ? CELDAS_POLARES.map((c) => {
          const en = c.id === "A1b" ? { ...COLONIA_ADELIA, r: 7 } : c.id === "A1c" ? { ...COLONIA_EMPERADOR, r: 7 } : c.id === "W1" ? { ...ARBOL_CARNIVORO, r: ARBOL_CARNIVORO.r + 5 } : { x: c.x, z: c.z, r: 20 };
          return { id: `reserva:${c.id}`, label: `${c.id} · ${c.nombre}`, desc: `${c.rasgos}. ${c.regla}. Aquí: ${c.montado}`, x: en.x, z: en.z, r: en.r, cat: "Reservas" };
        })
      : []),
    polares
      ? { id: "comandante-solar", label: "El Comandante Solar", desc: "El colosal del estudio de la carpeta de hielo: lirios y capullos encendidos sobre su campana de aurora, el núcleo negro a medio velar, el bosque de tentáculos con sus hojas negras y las raíces con fresas sobre la nieve de su témpano, que se camina; de él salen los mini que dan energía a cada edificio", x: SOLAR.x, z: SOLAR.z, r: 1, cat: "Lugares" }
      : { id: "comandante-solar", label: "El Comandante Solar", desc: "La medusa colosal de luz que es el sol del santuario: sus flores en la cima, el reactor negro bajo la campana y las fresas a lo largo de los tentáculos; de ella salen los mini que dan energía a cada edificio", x: SOLAR.x, z: SOLAR.z, r: 1, cat: "Lugares" },
    { id: "bajo-comandante", label: "Bajo el Comandante Solar", desc: "En el mar, al final de sus tentáculos: las burbujas donde se forman las insignias del hielo. Se bucea con X (bajar) y A (subir)", x: SOLAR.x, z: SOLAR.z, r: 1, cat: "Lugares" },
    { id: "dragon-hielo", label: "El dragón de hielo (guardián)", desc: "El guardián del polo: baila su ronda alrededor, fuera de la ventisca, sobre los edificios-árbol; te lleva al borde de la calma, mirándolo", x: 0, z: 0, r: 1, cat: "Personajes" },
    ...AP.estaciones
      .filter((q) => q.kind !== "copa" && q.tower !== COLOSAL_POLAR.id) // (the colossal's floe is «El Comandante Solar», above)
      .map((q) =>
        polares
          ? { id: `arbol:${q.id}`, label: q.kind === "pie" ? `${q.building}: la cubierta (flota en el mar)` : `${q.building}: ${q.label}`, desc: q.kind === "pie" ? `${SITIOS_POLARES.find((p) => p.id === q.tower)?.porque ?? ""}; se sube a bordo por sus dos muelles` : `Vas a la cubierta de ${q.building} y la alfombra te sube`, x: q.x, z: q.z, r: 1, cat: "Edificios polares" }
          : { id: `arbol:${q.id}`, label: q.kind === "pie" ? `${q.building}: el pie (su base en el agua)` : `${q.building}: ${q.label}`, desc: q.kind === "pie" ? `${SITIOS_ARBOLES[q.tower]?.porque ?? ""}` : `Su piso de cristal: vas al pie de ${q.building} y la alfombra te sube a su puerta`, x: q.x, z: q.z, r: 1, cat: "Edificios-árbol" },
      ),
    { id: "insignia", label: "La morsa, la insignia", desc: `La morsa: ${EXPLOTADA_MORSA}. El santuario la defiende: vuela a salvo junto a la cabeza del dragón (a la escala de los emblemas, ficción)`, x: 0, z: 0, r: 1, cat: "Personajes" },
    ...companerasDe("polo-dragon").map((i) => ({ id: i.id, label: nombreEnMapa(i), desc: descEnMapa(i, "la cabeza del dragón"), x: 0, z: 0, r: 1, cat: "Personajes" })),
    { id: "guardian", label: "El Wendigo (héroe)", desc: `Anda su ronda por la banquisa como hombre (${HEROE_WENDIGO.altoHumanoM.value.toLocaleString("es")} m) y así vuela bajo con el grimorio de la magnate; se libera (${HEROE_WENDIGO.altoM.value.toLocaleString("es")} m con las astas) solo en combate, al bajarle la energía de la mitad`, x: RONDA_POLO.x + RONDA_POLO.r, z: RONDA_POLO.z, r: 1, cat: "Personajes" },
    ...ESTACIONES.map((e) => ({ id: `estacion:${e.id}`, label: e.nombre, desc: "Cambia la estación: la altura del sol, las charcas, las cascadas y los araos", x: 0, z: 0, r: 1, cat: "Estación" })),
    { id: "hora:mediodia", label: "Ir al mediodía", desc: "El sol en lo más alto (en otoño, apenas 7°)", x: 0, z: 0, r: 1, cat: "Hora" },
    { id: "hora:tarde", label: "Ir a la tarde (18:00)", desc: "El sol rasante del atardecer polar", x: 0, z: 0, r: 1, cat: "Hora" },
    { id: "hora:medianoche", label: "Ir a la medianoche", desc: "En verano, el sol de medianoche; en otoño, la noche con aurora", x: 0, z: 0, r: 1, cat: "Hora" },
  ];

  function ponerJunto(x: number, z: number, r: number): void {
    // Beside it on something to stand on (ice or land), facing it; else in the water by it.
    for (const rr of [r, r * 0.5, r + 10, r + 25, r + 50, r + 90])
      for (let i = 0; i < 16; i++) {
        const px = x + Math.cos(i * 0.39) * rr;
        const pz = z + Math.sin(i * 0.39) * rr;
        const l = lugar(px, pz);
        if (l === "tempano" || l === "banquisa" || l === "playa" || l === "pedrera") {
          paseo.poner(px, pz, Math.atan2(-(x - px), -(z - pz)));
          return;
        }
      }
    paseo.poner(x + r, z, Math.atan2(r, 0));
  }

  const siguiendo = new Seguimiento();
  const mundo: PoloMundo = {
    avatar,
    fauna,
    personas,
    terreno,
    arboles: arboles.root,
    solidos: AP.world.solids,
    actuando: false,
    reloj: () => ({ dia, hora }),
    ponerReloj: (d, h) => {
      dia = d;
      hora = h;
    },
    area: () => areaAhora()?.id,
    pisable: (x, y, z) => {
      const f = terreno.piso(x, z, y + 0.3);
      const suelo = f && y - f.y < 1.2 ? f.y : (sueloPolo(x, z, opciones()) ?? Infinity);
      return Math.abs(suelo - y) < 1.2 && !terreno.pared(x, suelo, z) ? suelo : undefined;
    },
    poner: (p) => {
      siguiendo.parar();
      viaje = undefined;
      alfombra.visible = false;
      paseo.volando = false;
      paseo.y = p.y; // first her storey: the floor under her is looked up from it
      paseo.poner(p.x, p.z, p.yaw);
      paseo.pitch = 0;
      const s = COMPARTIMENTOS_POLO.de(paseo.x, paseo.z);
      if (s !== seccion) abrir(s);
    },
    irAPiso(area, salto) {
      const st = AP.estaciones.find((q) => q.area === area && q.kind !== "pie");
      if (!st) return false;
      const de = AP.estaciones.find((q) => q.kind === "piso" && q.area === areaAhora()?.id) ?? AP.estaciones.find((q) => q.tower === st.tower && q.kind === "pie");
      if (salto || !de) mundo.poner({ x: st.x, y: st.y + 0.05, z: st.z, yaw: Math.atan2(-st.out.x, -st.out.z) + Math.PI });
      else {
        ponerEn(de);
        volarAlfombra(de, st);
      }
      return true;
    },
    get viajando() {
      return !!viaje;
    },
    estacion: () => (viaje ? undefined : alfombras.at(paseo.x, paseo.y, paseo.z)),
  };
  const api = {
    mundo,
    scene,
    frame(dt: number, m: Mando) {
      t += dt;
      reservas?.frame(t, paseo);
      dragon.update(t);
      poder.acompana(t, dt, dragon.vista.estado.fase === "descanso");
      morsa.update(t);
      cortejo.update(t);
      const h = hora + (24 * dt) / S1_DAY_REAL_S;
      if (h >= 24) dia++;
      hora = h % 24;
      cielo.update(hora, o.camera);
      // With the ventisca comes the whiteout: the haze thickens to a white with no horizon.
      const f = scene.fog as THREE.FogExp2;
      f.density = NIEBLA + (0.06 - NIEBLA) * blanco;
      if (blanco > 0) {
        f.color.lerp(new THREE.Color(0xe9eef2), blanco);
        (scene.background as THREE.Color).lerp(new THREE.Color(0xe9eef2), blanco);
      }
      agua.frame(t);
      // By night the Solar Commander lights the ice about it, gold.
      const brilla = 0.75 * (1 - cielo.dia) * Math.exp(-((lejosDelSolar() / 300) ** 2));
      hemi.intensity += brilla;
      hemi.color.lerp(ORO_SOLAR, Math.min(0.8, brilla * 1.2));
      guardian.frame(dt);
      // On the ground under it (the pack is not flat everywhere).
      guardian.root.position.y += sueloPolo(guardian.root.position.x, guardian.root.position.z, opciones()) ?? 0;
      const lejos = guardian.root.position.distanceTo(o.camera.position);
      impulsoGuardian.update(dt, guardian.enVuelo > 0 && lejos < 300 ? guardian.root.position : undefined, HEROE_WENDIGO.altoHumanoM.value);
      if (!vistaGuardian && lejos < VER_JEFE_M) vistaGuardian = hacerVistaGuardian();
      if (vistaGuardian) {
        const r = guardian.root;
        vistaGuardian.root.position.copy(r.position);
        vistaGuardian.root.rotation.y = r.rotation.y;
        vistaGuardian.root.updateMatrix();
        liberado.matrix.copy(vistaGuardian.root.matrix).invert();
        if (vistaGuardian.liberable) muestraGuardian.pedida = Math.max(0, muestraGuardian.pedida - dt);
        vistaGuardian.frame(dt, muestraGuardian.pedida > 0, Math.min(1, Math.max(0, (LUZ_JEFE_M - lejos) / 10)));
        // Past 300 m the man is a dot: not drawn, nor moved.
        guardianHumano.g.visible = lejos < 300;
        if (vistaGuardian.mezcla < 1 && lejos < 300) moverGuardianHumano(dt);
      } else {
        // From afar, the man (past 300 m a dot: not drawn, nor moved); the beast, never.
        guardian.root.visible = false;
        const cerca = lejos < 300;
        guardianHumano.g.visible = cerca;
        if (cerca) {
          guardianHumano.g.position.copy(guardian.root.position);
          guardianHumano.g.rotation.y = guardian.root.rotation.y;
          moverGuardianHumano(dt);
        }
      }
      jefes.frame(dt, { x: paseo.x, z: paseo.z }, false);
      personas.frame(dt, hora, dia, o.camera.position);
      maestros.frame(dt, t, hora, { x: paseo.x, z: paseo.z });
      cascadas.frame(t);
      calving.frame(dt);
      turismo.frame(dt, o.camera.position);
      // Calving: now and then a block falls from the front (heard far: a crack like a gunshot, then the splash).
      if (t > proximoBloque && !calving.activo) {
        const z = -400 + h01(t, 3) * 800;
        calving.empezar(z);
        proximoBloque = t + 70 + h01(3, t) * 120;
        if (Math.abs(paseo.x - frenteGlaciar(z)) < 400) o.say("¡Crac! Un bloque se desprende del frente del glaciar", 4);
      }
      // Following one from the Fauna window (tasks/application/seguir.ts): with it, the same gap, until she moves (her
      // walk then sets her height: on the ice, swimming in the sea).
      const sigo = siguiendo.frame(dt, m.forward !== 0 || m.right !== 0 || paseo.ajeno, { x: paseo.x, y: paseo.y, z: paseo.z });
      if (sigo?.en) {
        paseo.x = sigo.en.x;
        paseo.z = sigo.en.z;
      }
      if (viaje) {
        // On the carpet: along its route (out of the door, its lane, across, in), standing on it.
        const aqui = along(viaje.way, viaje.s);
        viaje.s += flightSpeed(viaje.way, viaje.s) * dt;
        const q = along(viaje.way, viaje.s);
        paseo.x = q.x;
        paseo.y = q.y;
        paseo.z = q.z;
        if (Math.hypot(q.x - aqui.x, q.z - aqui.z) > 0.01) paseo.yaw = Math.atan2(-(q.x - aqui.x), -(q.z - aqui.z));
        paseo.volando = true;
        alfombra.visible = true;
        alfombra.position.set(q.x, q.y - 0.05, q.z);
        alfombra.rotation.y = paseo.yaw;
        if (q.done) {
          const to = viaje.to;
          viaje = undefined;
          alfombra.visible = false;
          ponerEn(to);
          o.say(to.kind === "piso" ? `${to.building}: ${to.label}` : `${to.label} de ${to.building}`, 3);
        }
      }
      paseo.llevada = !!viaje;
      if (mundo.actuando) paseo.ajena(dt);
      else paseo.frame(dt, viaje ? { ...m, forward: 0, right: 0 } : m);
      if (viaje) {
        // The carpet holds her where its route is (the walk only turns the view).
        const q = along(viaje.way, viaje.s);
        paseo.y = q.y;
      }
      if (!mundo.actuando) barrera(dt);
      // The Yoga controls: their camera, over the walk's; her body is the one of the controls (her figure, in third person, hides).
      if (yoga?.abierta) avatar.g.visible = false;
      yoga?.frame(dt);
      // Under the sea: its air is water, and the wombs are seen.
      o.camera.getWorldPosition(camara);
      const w = paseo.nada ? terreno.agua(camara.x, camara.z) : undefined;
      const sumergida = bajoAgua.frame(t, camara, w === undefined || !terreno.buceo(paseo.x, paseo.z) ? 0 : w - camara.y, cielo.dia);
      if (sumergida) {
        f.color.copy(bajoAgua.color);
        f.density = bajoAgua.densidad;
        (scene.background as THREE.Color).copy(f.color);
      }
      cielo.tapar(sumergida);
      // (what flies past the haze is drawn without it: not through the water)
      for (const q of [dragon, morsa, cortejo]) q.root.visible = !sumergida;
      montes.visible = !sumergida;
      solar.frame(t, cielo.dia, camara, sumergida);
      vientres.frame(t, camara, sumergida, cielo.dia);
      const nace = vientres.naciendo(t);
      if (nace && !naciendo && lejosDelSolar() < 420) o.say(`Nace ${nace.insignia.nombre.charAt(0).toLowerCase()}${nace.insignia.nombre.slice(1)}: sale del mar bajo el Comandante Solar`, 6);
      naciendo = !!nace;
      alfombrasVista.update(dt, t, paseo.x, paseo.y, paseo.z);
      verInteriores(paseo.x, paseo.z);
      cristal?.update(dt, [{ x: paseo.x, y: paseo.y, z: paseo.z }]);
      if (paseo.nada && !avisoFrio) {
        avisoFrio = true;
        o.say(`Agua a ${String(HINLOPEN.aguaC.value).replace(".", ",")} °C: sin el grimorio, el choque del frío corta el aliento el primer minuto${lejosDelSolar() < 200 ? ". X para bucear, A para subir: bajo el Comandante Solar se forman las insignias" : ""}`, 6);
      }
      if (!paseo.nada) avisoFrio = false;
      const s = COMPARTIMENTOS_POLO.ahora(seccion, paseo.x, paseo.z);
      if (s !== seccion) {
        abrir(s);
        o.say(s.nombre, 3);
      }
      fauna.frame(dt, { x: paseo.x, y: paseo.y, z: paseo.z, nada: paseo.nada, volando: paseo.volando }, o.seDefiende?.() ?? false);
    },
    linea: () =>
      `${polares ? "Terreno Polar" : "Polo del dragón"} · ${seccion.nombre} · ${viaje ? "en alfombra" : pisoAhora() ? `en ${pisoAhora()}` : paseo.volando ? "volando" : paseo.bucea ? "buceando" : paseo.nada ? "nadando" : (enGuaridaOso(paseo.x, paseo.z) ? "en la guarida del oso" : nombreLugar[lugar(paseo.x, paseo.z)])}${reservaAhora()} · ${estacion.id === "otono" ? "otoño" : estacion.id} ${hhmm(hora)}${fauna.aviso ? `\n⚠ ${fauna.aviso}` : ""}`,
    sitios: () => [
      ...SITIOS,
      ...turismo.sitios(),
      ...maestros.sitios(),
      ...jefes.sitios(),
      ...personas.lista().map((p) => ({ id: `persona:${p.nombre}`, label: nombreHumano(p.nombre), desc: `Ahora ${p.que}`, x: p.x, z: p.z, r: 2, cat: "Personajes" })),
    ],
    ir(id: string) {
      const e = ESTACIONES.find((q) => `estacion:${q.id}` === id);
      if (e) {
        aplicarEstacion(e);
        o.say(e.nombre, 3);
        return;
      }
      if (SALTO_HORA[id] !== undefined) {
        hora = SALTO_HORA[id]!;
        return;
      }
      const persona = id.startsWith("persona:") ? personas.lista().find((q) => q.nombre === id.slice(8)) : undefined;
      const maestro = maestros.anteEl(id);
      const parada = turismo.ante(id);
      if (parada) {
        viaje = undefined;
        alfombra.visible = false;
        paseo.posar();
        paseo.y = parada.y;
        paseo.poner(parada.x, parada.z, Math.atan2(parada.x - parada.mira.x, parada.z - parada.mira.z));
        paseo.pitch = 0;
      } else if (id === "comandante-solar" && polares) {
        // On its floe, at its southern edge, looking up at it.
        paseo.volando = false;
        paseo.y = tempanoColosal().bordo; // (from the sea, or from under it: onto its snow)
        paseo.poner(SOLAR.x, SOLAR.z + 78, 0);
        paseo.pitch = Math.atan2(70, 78);
        o.say("El Comandante Solar: el sol del santuario del hielo, sobre su témpano", 4);
      } else if (id === "comandante-solar") {
        // From the ice nearest it, looking up at its bell.
        ponerJunto(SOLAR.x, SOLAR.z, CAMPANA.r * 2.4);
        paseo.pitch = Math.atan2(75, lejosDelSolar());
        o.say("El Comandante Solar: el sol del santuario del hielo", 4);
      } else if (id === "bajo-comandante") {
        // In the sea before the great womb, between two of the small ones.
        const a = CUNA_POLO.salida[1]!;
        const q = Math.hypot(a[0], a[2]);
        const yaw = Math.atan2(a[0], a[2]);
        paseo.poner(SOLAR.x + (a[0] / q) * 31, SOLAR.z + (a[2] / q) * 31, yaw);
        paseo.sumergir(VIENTRE_MAYOR.y);
        paseo.pitch = 0.05;
        antes = { x: paseo.x, z: paseo.z };
      } else if (id === "dragon-hielo") {
        mirarAlCielo(dragon.vista.estado.en);
        o.say("El dragón de hielo, guardián del polo: baila su ronda fuera de la ventisca", 4);
      } else if (id === "insignia") {
        mirarAlCielo(morsa.en());
        o.say("La morsa, la insignia del polo, junto a la cabeza del dragón", 4);
      } else if (cortejo.en(id)) {
        mirarAlCielo(cortejo.en(id)!);
        o.say(`${insigniaPorId(id)!.nombre}, insignia del polo, junto a la cabeza del dragón`, 4);
      } else if (persona) {
        juntoA(persona);
        if (persona.que.startsWith("de camino")) o.say(`${nombreHumano(persona.nombre)} viene ${persona.que}`, 3);
      } else if (maestro) {
        if (paseo.volando) paseo.aterrizar();
        paseo.y = alt(maestro.x, maestro.z);
        paseo.poner(maestro.x, maestro.z, maestro.yaw);
        paseo.pitch = 0;
      } else if (id.startsWith("arbol:")) {
        // To the tree's foot, and up by carpet to the floor's door (no jump: the carpet flies her there).
        const st = AP.estaciones.find((q) => `arbol:${q.id}` === id);
        if (!st) return;
        const pie = AP.estaciones.find((q) => q.tower === st.tower && q.kind === "pie");
        if (pie) ponerEn(pie);
        if (pie && st.id !== pie.id) volarAlfombra(pie, st);
      } else if (id === "fauna:oso-polar" || id === "reserva:T2") {
        // On the talus 70 m north of the drift, looking south at its mouth: a mother with cubs charges inside ~60 m
        // (Bear ataqueM 30 ×2 outdoors), so in spring you watch from here; the rest of the year the den is empty.
        // (South of the den the cliff foot bends away west, so the talus runs on north.)
        const G = guaridaOso();
        const z = G.z - 70;
        paseo.poner(bordeAlkefjellet(z) - 4, z, Math.PI);
      } else if (id === "fauna:gaviota-marfil") {
        // Below the nunatak's nests, on the glacier.
        paseo.poner(640, -60, Math.atan2(640 - 612, -60 + 105));
      } else if (jefes.anteEl(id)) {
        const p = jefes.anteEl(id)!;
        paseo.poner(p.x, p.z, p.yaw);
      } else if (id === "guardian") {
        // A few metres from the hero, facing it.
        const g = guardian.pos;
        ponerJunto(g.x, g.z, 7);
      } else if (id === "torellneset") {
        paseo.poner(TORELLNESET.x - 90, TORELLNESET.z - 20, -Math.PI / 2 - 0.2);
      } else {
        const s = SITIOS.find((q) => q.id === id);
        if (!s) return;
        ponerJunto(s.x, s.z, s.r);
      }
      const s = COMPARTIMENTOS_POLO.de(paseo.x, paseo.z);
      if (s !== seccion) abrir(s);
    },
    aqui: () => {
      if (viaje) return undefined;
      // Beside a womb: what is forming in it, and how far it is.
      const junto = paseo.bucea ? gestaJunto(gestaEn(t), paseo.x, paseo.y, paseo.z, 9, CUNA_POLO) : undefined;
      if (junto) {
        const v = vientres.hay(t).find((q) => q.gesta.orden === junto.orden)!;
        return { label: `${v.insignia.nombre}: ${v.ahora.etapa.nombre.toLowerCase()}`, word: "Mirar", run: () => o.say(textoGesta(v), 12) };
      }
      const st = alfombras.at(paseo.x, paseo.y, paseo.z);
      if (!st) {
        if (paseo.volando) return undefined;
        const alguien = aquiGuardian() ?? jefes.aqui(paseo) ?? maestros.aqui({ x: paseo.x, z: paseo.z }, hora);
        if (alguien) return alguien;
        // Beside a family of the reserves, or in the tree's cell: what it is and where its kind is from.
        const familia = polares ? FAMILIAS_RESERVAS.find((f) => Math.hypot(f.x - paseo.x, f.z - paseo.z) < (f.especie === "abeja-nieves" ? ARBOL_CARNIVORO.r : 9)) : undefined;
        if (familia) {
          const arbol = familia.especie === "abeja-nieves" || familia.especie === "arana-nieves";
          return {
            label: arbol ? "El árbol carnívoro de hielo, sus abejas y sus arañas" : `${familia.nombre}: ${familia.desc.charAt(0).toLowerCase()}${familia.desc.slice(1)}`,
            word: "Mirar",
            run: () =>
              o.say(
                arbol
                  ? "El árbol carnívoro de hielo vive de agua y frío; su miel adormece a quien la come, y las abejas de las nieves hacen sus panales con lo que queda. Las arañas cazan abejas. Es ficción del santuario y vive aparte, en su propia celda del casquete silvestre"
                  : `${familia.desc}. Su especie es del ${familia.procede}: el santuario es artificial y junta los dos polos, cada especie en su hábitat`,
                12,
              ),
          };
        }
        // In the Yoga room of the Centro de Entrenamiento Polar, with nobody to speak to: the body controls of earth/ice (sic-yoga.ts).
        if (yoga && !yoga.abierta && areaAhora()?.label.includes("Yoga"))
          return {
            label: "Yoga: los mandos del cuerpo (un mando por articulación)",
            word: "Yoga",
            run: () => {
              paredesYoga = paredesCerca(paseo.x, paseo.y + 1, paseo.z);
              yoga.abrir({ x: paseo.x, y: paseo.y, z: paseo.z, yaw: paseo.yaw });
            },
          };
        return undefined;
      }
      const b = alfombras.button(st);
      return { label: b.label, word: "Volar", run: () => alfombras.open(st) };
    },
    retar: { fauna, ahora: () => !viaje && !pisoAhora() },
    ocupada: () => alfombras.window.visible || !!yoga?.abierta,
    paseo,
    seres: () => [...fauna.seres(), ...personas.seres(), ...maestros.seres(), ...jefes.seres()],
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    // Live checks (dev / ?prueba): the section, its window, the hour, the season.
    prueba: {
      turismo,
      yoga,
      /** How many triangles the Yoga camera's wall check looks at (the ones near where she opened it). */
      get paredesYoga() {
        return (paredesYoga?.geometry.getAttribute("position")?.count ?? 0) / 3;
      },
      get seccion() {
        return seccion.id;
      },
      get ventana() {
        return vent;
      },
      get estacion() {
        return estacion.id;
      },
      fijarHora: (h: number) => void (hora = h),
      fauna,
      guardian,
      ventisca,
      dragon,
      morsa,
      cortejo,
      solar,
      vientres,
      personas,
      maestros,
      arboles: AP,
      polaresVista,
      terreno,
      get viaje() {
        return viaje ? { a: viaje.to.id, s: viaje.s, largo: viaje.way.length } : undefined;
      },
    },
    siguiendo: () => siguiendo.activo,
    vistaFauna: (): VistaFauna => ({
      titulo: "El polo: familias, manadas y sus hogares",
      radio: LIMITE_POLO.radioCalma,
      fondo: (x, z) => COLOR_MAPA[lugar(x, z)],
      hogares: () =>
        hogaresPolo().map((h) => ({ id: `hogar:${h.especie}`, especie: h.especie, nombreEspecie: nombreDe(h.especie), nombre: h.nombre, desc: h.desc, padre: h.padre, caben: capacidad(h).caben, manada: h.manada, seguridad: `${h.seguridad.motivo}${h.seguridad.m ? ` (${h.seguridad.m} m alrededor)` : ""}`, fuente: h.fuente, x: h.x, z: h.z })),
      animales: () => fauna.lista().map((a) => ({ ...a, nombreEspecie: nombreDe(a.especie) })),
      ella: () => ({ x: paseo.x, z: paseo.z }),
      ir: (id) => irAnimal(id),
      seguir: (id) => {
        irAnimal(id);
        const a = fauna.lista().find((q) => q.id === id);
        if (a) siguiendo.empezar(`${nombreDe(a.especie)}: ${a.rol}`, () => fauna.posDe(id), { x: paseo.x, y: paseo.y, z: paseo.z });
      },
    }),
  };
  /** At the calm's edge on its side, looking at something of the sky (the dragon, the walrus). */
  function mirarAlCielo(e: { readonly x: number; readonly y: number; readonly z: number }): void {
    const a = Math.atan2(e.z - LIMITE_POLO.centro.z, e.x - LIMITE_POLO.centro.x);
    ponerJunto(LIMITE_POLO.centro.x + Math.cos(a) * 520, LIMITE_POLO.centro.z + Math.sin(a) * 520, 1);
    paseo.yaw = Math.atan2(-(e.x - paseo.x), -(e.z - paseo.z));
    // (The escort flies higher than the dragon: she looks up at whoever it is.)
    paseo.pitch = Math.max(0.18, Math.min(1, Math.atan2(e.y - paseo.y, Math.hypot(e.x - paseo.x, e.z - paseo.z))));
  }
  /** On their floor, a couple of metres from them, where there is floor at their height and no wall; looking at them. */
  function juntoA(p: { readonly x: number; readonly y: number; readonly z: number }): void {
    if (paseo.volando) paseo.aterrizar();
    // (Their feet, or the machine or bed they are on: the floor is a little below.)
    let y = p.y;
    let en = { x: p.x, z: p.z };
    busca: for (const d of [2.6, 3.5, 1.8, 1.3])
      for (let i = 0; i < 12; i++) {
        const x = p.x + Math.sin((i * Math.PI) / 6) * d;
        const z = p.z + Math.cos((i * Math.PI) / 6) * d;
        const f = terreno.piso(x, z, p.y + 0.3);
        if (!f || p.y - f.y > 1.2 || terreno.pared(x, f.y, z)) continue;
        y = f.y;
        en = { x, z };
        break busca;
      }
    paseo.y = y; // first her storey: the floor under her is looked up from it
    paseo.poner(en.x, en.z, Math.atan2(-(p.x - en.x), -(p.z - en.z)));
    paseo.pitch = 0;
  }
  /** The floor she stands on in a tree, if any. */
  function pisoBajoElla(): Floor | undefined {
    if (paseo.volando) return undefined;
    const f = terreno.piso(paseo.x, paseo.z);
    return !f || Math.abs(f.y - paseo.y) > 0.7 || (f.y < 1 && f.area !== COLOSAL_POLAR.area) ? undefined : f; // (the colossal's floe is low, and is a place)
  }
  /** Its area (its rooms in glass; the crown, open to the sky, has no carpet stop of its own floor's name). */
  function areaAhora(f = pisoBajoElla()): { readonly id: string; readonly label: string } | undefined {
    if (polares) return f && polares.areas.find((q) => q.id === f.area);
    return f && AP.TL.areas.find((q) => q.furnish && (f.area === q.id || f.area.startsWith(`${q.id}:`)));
  }
  /** «Servicios: Restaurante», if she is on one. */
  function pisoAhora(): string | undefined {
    const f = pisoBajoElla();
    const area = areaAhora(f);
    if (!f) return undefined;
    const edificio = area && AP.estaciones.find((q) => q.area.startsWith(area.id.split(":")[0]!))?.building;
    return area ? `${edificio}: ${area.label}${f.area.includes(":tejado") ? " (sobre su techo)" : ""}` : undefined;
  }
  /** «Ir» from the Fauna window: to a home (the Mapa's own way) or beside an animal, as far as its kind's mother allows. */
  function irAnimal(id: string): void {
    siguiendo.parar();
    if (id.startsWith("hogar:")) return api.ir(`fauna:${id.slice(6)}`);
    const especie = id.split(":")[0]!;
    const h = hogaresPolo().find((q) => q.especie === especie);
    if (especie === "oso-polar" && !id.includes(":padre")) return api.ir("fauna:oso-polar");
    const p = fauna.posDe(id);
    if (!p || !h) return;
    ponerJunto(p.x, p.z, id.includes(":padre") ? (especie === "oso-polar" ? 70 : 30) : h.vistaM);
    const s = COMPARTIMENTOS_POLO.de(paseo.x, paseo.z);
    if (s !== seccion) abrir(s);
  }
  return api;
}

const nombreDe = (especie: string): string => FAUNA_POLO.find((f) => f.id === especie)?.nombre ?? especie;
const COLOR_MAPA: Readonly<Record<Lugar, string>> = {
  mar: "#1a557a",
  banquisa: "#e6eff3",
  tempano: "#c4dbe6",
  iceberg: "#7fcbe3",
  acantilado: "#34312e",
  pedrera: "#6f6658",
  glaciar: "#f7fbff",
  playa: "#8b8270",
};
