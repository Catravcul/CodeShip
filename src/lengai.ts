import * as THREE from "three";
import { personFigure } from "./adapters/three/interior/figure";
import { Paseo, type AlAlcance, type EscenaPropia, type Mando, type Sitio, type VistaFauna } from "./escena-propia";
import { ESTACIONES_LENGAI, FAUNA_LENGAI, LENGAI, type EstacionLengai } from "@modules/lengai/data/lengai";
import { BAOBAB, KOPJES, MADRIGUERA, TERMITEROS, agua as aguaLengai, lugar, suelo as sueloLengai, type Lugar } from "@modules/lengai/domain/terreno";
import { HOGARES_LENGAI, capacidad } from "@modules/lengai/domain/hogares";
import { COMPARTIMENTOS_LENGAI, SECCIONES_LENGAI, type SeccionLengai } from "@modules/lengai/domain/secciones";
import { solReal } from "@modules/polo/domain/sol";
import { Seguimiento } from "@modules/tasks/application/seguir";
import type { Ventana } from "@modules/compartimentos/domain/compartimentos";
import { S1_DAY_REAL_S } from "@modules/sanctuary-one/domain/motion";
import type { Golpe } from "@modules/fauna/application/tratos-humano";
import { DayNight, cieloReal } from "./adapters/three/day-night";
import { FaunaLengai } from "./lengai-fauna";
import { LIMITE_LENGAI } from "@modules/protecciones/data/protecciones";
import { ProteccionEscena } from "./adapters/three/proteccion-escena";
import { CentroEntrenamiento, Convivencia, Escuela, MatrizFundacional, Residencias } from "./adapters/three/centro-entrenamiento";
import { SITIOS_CENTRO, pisoCentro } from "@modules/lengai/domain/centro-entrenamiento";
import { SITIOS_ESCUELA, pisoEscuela } from "@modules/lengai/domain/escuela";
import { SITIOS_MATRIZ, pisoMatriz } from "@modules/lengai/domain/matriz";
import { SITIOS_RESIDENCIAS, pisoResidencias } from "@modules/lengai/domain/residencias";
import { SITIOS_CONVIVENCIA, pisoConvivencia } from "@modules/lengai/domain/convivencia";
import { PUERTAS_SALAS, SALAS_INTERIORES, camaraEnSala, deSala, dentroDeSala, enSala, pasoEn, puertaCerca, salaInterior, sueloSala, techoSala, type SalaInterior } from "@modules/lengai/domain/salas-interiores";
import { EscenaInterior } from "./adapters/three/escena-interior";
import { DragonSabana } from "./adapters/three/dragon-sabana";
import { PersonasLengai } from "./lengai-personas";
import { rondaDragonSabana } from "@modules/lengai/domain/guardian";
import { Hierba, acaciasArte, baobabArte, charcaArte, detalleSeccion, discoSol, hogaresArte, kopjesArte, lejosArte, madrigueraArte, sueloArte, termiterosArte, volcanArte } from "./adapters/three/lengai-arte";

/**
 * LA SABANA RECREADA (Berón 2026-12-17: «el siguiente escenario que vamos a recrear es la sabana, nos quedamos con un solo
 * pack o familia por especie de momento»), con la receta del polo (docs/receta-escenario.md): 1,3 × 1,3 km de los kopjes
 * de Gol con Ol Doinyo Lengai al fondo (modules/lengai/data/lengai.ts). Se pisa todo lo que se ve (lengai/domain/
 * terreno.ts): la llanura, los kopjes y sus bloques, los termiteros, la madriguera; la charca se vadea y en lo hondo se
 * nada; el tronco del baobab es pared. El cielo es el de 2,7° S (polo/domain/sol.ts): el sol sale y se pone casi a las 6 y
 * a las 18, grande y rojo en el horizonte como en las fotos. Por compartimentos: la hierba y los animales, solo los de
 * su sección.
 */
const SALTO_HORA: Readonly<Record<string, number>> = { "hora:amanecer": 6.3, "hora:mediodia": 12, "hora:atardecer": 18.1, "hora:noche": 22 };

export function crearLengai(o: { readonly camera: THREE.PerspectiveCamera; say(t: string, s?: number): void; golpe?(g: Golpe): void; seDefiende?(): boolean }): EscenaPropia & { readonly paseo: Paseo; readonly prueba: unknown } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa9c4d8);
  // The dry season's haze (dust): the volcano ~9 km off shows pale through it, like the photo.
  const NIEBLA = 0.00011;
  scene.fog = new THREE.FogExp2(0xd8c9a8, NIEBLA);
  let estacion: EstacionLengai = ESTACIONES_LENGAI[0]!;
  const opciones = () => ({ charca: estacion.charca });

  const hemi = new THREE.HemisphereLight(0xf2ead6, 0x6a5532, 1.05);
  const sol = new THREE.DirectionalLight(0xffeccc, 2.5);
  scene.add(hemi, sol);
  let hora = 17.2;
  let solAhora = solReal(hora, LENGAI.lat, estacion.declinacion);
  const cielo = new DayNight(scene, hemi, sol, {
    fondo: true,
    diaCielo: 0x8fb6d6,
    diaNiebla: 0xd6c9a9,
    solDia: 2.5,
    hemiDia: 1.05,
    cielo: (h) => {
      const s = solReal(h, LENGAI.lat, estacion.declinacion);
      return cieloReal(s.dir, s.altura);
    },
  });

  // --- What is big and seen from everywhere: drawn once ---
  const suelo = sueloArte();
  const charca = charcaArte();
  const arboles = acaciasArte();
  const volcan = volcanArte();
  const disco = discoSol();
  const hierba = new Hierba();
  scene.add(suelo.mesh, suelo.lejos, hierba.mesh, charca.mesh, arboles.root, volcan.root, disco.root, lejosArte(), kopjesArte(), baobabArte(), termiterosArte(), madrigueraArte(), hogaresArte());
  function aplicarEstacion(e: EstacionLengai): void {
    estacion = e;
    suelo.estacion(e.verde, e.charca);
    charca.estacion(e.charca);
    arboles.estacion(e.verde);
    hierba.estacion(e.verde, e.charca);
    abrir(seccion);
  }

  const avatar = { g: new THREE.Group(), f: personFigure("Doménica") };
  avatar.f.root.scale.setScalar(0.94);
  avatar.g.add(avatar.f.root);
  scene.add(avatar.g);
  // The tree-buildings' decks and stairs over the plain: which storey she stands on depends on her height.
  const pisa = (x: number, z: number): number | undefined => {
    const c = pisoCentro(x, z, paseo.y) ?? pisoEscuela(x, z, paseo.y) ?? pisoMatriz(x, z, paseo.y) ?? pisoResidencias(x, z, paseo.y) ?? pisoConvivencia(x, z, paseo.y);
    return c === "pared" ? undefined : (c ?? sueloLengai(x, z, opciones()));
  };
  const paseo: Paseo = new Paseo(o.camera, { suelo: pisa, agua: (x, z) => aguaLengai(x, z, opciones()) }, avatar);
  // She starts on the plain south of the kopjes, looking north-east across the grass to the white volcano (the photo).
  paseo.poner(-120, -40, Math.atan2(-(LENGAI.volcanEn.x + 120), -(LENGAI.volcanEn.z + 40)));

  const tumbar = (g: Golpe): void => {
    if (g.dano.severidad > 0) paseo.derribar(2 + 3 * g.dano.severidad);
    o.golpe?.(g);
  };
  const fauna = new FaunaLengai({ say: o.say, ...(o.golpe ? { golpe: (g: Golpe) => tumbar(g) } : {}), estacion: opciones });
  scene.add(fauna.root);
  let seccion: SeccionLengai = COMPARTIMENTOS_LENGAI.de(paseo.x, paseo.z);
  let vent: Ventana = COMPARTIMENTOS_LENGAI.ventana(seccion);
  let detalle: THREE.Group | undefined;
  function abrir(s: SeccionLengai): void {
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
    vent = COMPARTIMENTOS_LENGAI.ventana(s);
    detalle = detalleSeccion(vent, estacion.verde, estacion.charca);
    scene.add(detalle);
    fauna.poner(vent);
  }
  abrir(seccion);
  aplicarEstacion(estacion);

  // --- Its guardian (Berón 2026-12-18): the savanna dragon at the protectors' size, dancing its round outside the dust
  // storm (lengai/domain/guardian.ts; adapters/three/dragon-sabana.ts). ---
  const dragon = new DragonSabana(rondaDragonSabana());
  scene.add(dragon.root);
  const solV = new THREE.Vector3();

  // --- The training centre, the savanna's first tree-building (Berón 2026-12-18; lengai/domain/centro-entrenamiento.ts). ---
  const centro = new CentroEntrenamiento();
  scene.add(centro.root);
  // --- And the school, the second one (Berón 2026-12-19; lengai/domain/escuela.ts). ---
  const escuela = new Escuela(centro);
  scene.add(escuela.root);
  // --- And the Matriz Fundacional, the sanctuary's core, the third (Berón 2026-12-21; lengai/domain/matriz.ts). ---
  const matriz = new MatrizFundacional(centro);
  scene.add(matriz.root);
  // --- And the Residencias Comunitarias, the fourth: the humans' homes (Berón 2026-12-21; lengai/domain/residencias.ts). ---
  const residencias = new Residencias(centro);
  scene.add(residencias.root);
  // --- And the Centro de Convivencia, the fifth: its exterior; its rooms are another scene (lengai/domain/convivencia.ts). ---
  const convivencia = new Convivencia(centro);
  scene.add(convivencia.root);
  const EDIFICIOS = [...SITIOS_CENTRO, ...SITIOS_ESCUELA, ...SITIOS_MATRIZ, ...SITIOS_RESIDENCIAS, ...SITIOS_CONVIVENCIA];
  // --- The sanctuary's humans, on their jornada in the two tree-buildings (Berón 2026-12-20; lengai-personas.ts). ---
  const personas = new PersonasLengai(hora);
  scene.add(personas.root);
  let dia = 0;

  // --- The barrier: the savanna's own storm (Berón 17:34, the pole: «la barrera debería ser la ventisca»), the dust storm
  // at the edge (protecciones.ts LIMITE_LENGAI): it pushes her back harder the nearer she gets and never lets her reach
  // the edge, on the ground and in the air (it has a roof: a sphere), and the dust fills the screen. ---
  const polvo = new ProteccionEscena("lengai", scene, (x, z) => Math.max(sueloLengai(x, z, opciones()) ?? 0, aguaLengai(x, z, opciones()) ?? -Infinity), Math.min(2, window.devicePixelRatio || 1), (t, sec) => o.say(t, sec));
  let calima = 0;
  let antes = { x: paseo.x, z: paseo.z };
  const r0 = (x: number, z: number) => Math.hypot(x - LIMITE_LENGAI.centro.x, z - LIMITE_LENGAI.centro.z);
  function barrera(dt: number): void {
    const p = { x: paseo.x, y: paseo.y, z: paseo.z };
    calima = polvo.frame(dt, p).tapa;
    const q = polvo.empujar(p, dt);
    // Carried by the wind, but not into a wall (a boulder, the baobab): there the wall holds her and she goes no further out.
    const g = sueloLengai(q.x, q.z, opciones());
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
  const nombreLugar: Readonly<Record<Lugar, string>> = { "hierba-corta": "en la hierba corta", "hierba-alta": "en la hierba alta", acacias: "entre las acacias", kopje: "sobre el granito", charca: "en la charca", orilla: "en el barro de la orilla", claro: "al pie de un edificio-árbol" };
  const hhmm = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.floor((h % 1) * 60)).padStart(2, "0")}`;

  const SITIOS: Sitio[] = [
    ...SECCIONES_LENGAI.map((q) => ({ id: q.id, label: q.nombre, desc: q.desc, x: q.x, z: q.z, r: 30, cat: "Secciones" })),
    ...KOPJES.map((k) => ({ id: `kopje:${k.id}`, label: k.nombre, desc: `Granito de ${Math.round(k.alto)} m, con sus bloques redondeados`, x: k.x, z: k.z, r: k.r + 12, cat: "Lugares" })),
    { id: "guardian", label: "El dragón guardián", desc: "El guardián de la sabana, a la talla de los protectores (3,6 km del morro a la cola, 4,6 km de alas): melena de placas, cuernos y colmillos de marfil con anillos, armadura de piedra cuarteada con los bordes ocres, espinas por el lomo y la cola, alas ámbar que se encienden a contraluz. Baila su ronda por fuera de la tormenta de polvo", x: 0, z: 0, r: 1, cat: "Personajes" },
    ...EDIFICIOS.map((q) => ({ id: q.id, label: q.nombre, desc: q.desc, x: q.x, z: q.z, r: 5, cat: "Edificios" })),
    { id: "lugar:baobab", label: "El baobab", desc: `Un tronco de ${Math.round(BAOBAB.radioTronco * 2)} m de ancho (×2): sin hojas en la seca, con la corteza arrancada por los elefantes`, x: BAOBAB.x, z: BAOBAB.z, r: 30, cat: "Lugares" },
    { id: "lugar:madriguera", label: "La madriguera de las hienas", desc: "El montículo con sus seis bocas", x: MADRIGUERA.x, z: MADRIGUERA.z, r: 40, cat: "Lugares" },
    { id: "lugar:termitero", label: "El termitero del guepardo", desc: "La atalaya desde la que mira la llanura", x: TERMITEROS[0]!.x, z: TERMITEROS[0]!.z, r: 45, cat: "Lugares" },
    // One family per kind, each at its home (hogares.ts): the Mapa's «Fauna» takes her to each.
    ...HOGARES_LENGAI.map((h) => ({ id: `fauna:${h.especie}`, label: `${nombreDe(h.especie)}: ${h.nombre.charAt(0).toLowerCase()}${h.nombre.slice(1)}`, desc: h.desc, x: h.x, z: h.z, r: h.vistaM, cat: "Fauna" })),
    ...ESTACIONES_LENGAI.map((e) => ({ id: `estacion:${e.id}`, label: e.nombre, desc: "Cambia la estación: el color de la hierba, el agua de la charca y la altura del sol", x: 0, z: 0, r: 1, cat: "Estación" })),
    { id: "hora:amanecer", label: "Ir al amanecer", desc: "El sol sale por el este casi a las 6, todo el año", x: 0, z: 0, r: 1, cat: "Hora" },
    { id: "hora:mediodia", label: "Ir al mediodía", desc: "El sol casi en el cenit, sombras cortas", x: 0, z: 0, r: 1, cat: "Hora" },
    { id: "hora:atardecer", label: "Ir al atardecer", desc: "El sol grande y rojo en el horizonte, cuando todos bajan a beber", x: 0, z: 0, r: 1, cat: "Hora" },
    { id: "hora:noche", label: "Ir a la noche", desc: "Las estrellas del ecuador; los leones y las hienas salen", x: 0, z: 0, r: 1, cat: "Hora" },
  ];

  function ponerJunto(x: number, z: number, r: number): void {
    // Beside it on dry ground, facing it.
    for (const rr of [r, r * 0.6, r + 15, r + 35])
      for (let i = 0; i < 16; i++) {
        const px = x + Math.cos(i * 0.39) * rr;
        const pz = z + Math.sin(i * 0.39) * rr;
        const l = lugar(px, pz, opciones());
        if (l !== "charca" && sueloLengai(px, pz) !== undefined) {
          paseo.poner(px, pz, Math.atan2(-(x - px), -(z - pz)));
          return;
        }
      }
    paseo.poner(x + r, z, Math.atan2(r, 0));
  }

  const siguiendo = new Seguimiento();
  const cam = new THREE.Vector3();

  // --- The rooms of the tree-buildings, each a scene apart (Berón 2026-12-21: «para realmente ver e interactuar con el
  // interior 3d es necesario entrar en el árbol»; lengai/domain/salas-interiores.ts): «Entrar» at a door or from the Mapa
  // takes her in, «Salir» back where she was. Inside, only the room is drawn and walked. ---
  const interior = new EscenaInterior();
  const fuera = paseo.terreno;
  // In a room cut from its building (the Matriz's), the humans in it on their jornada: the exterior's humans moved to the
  // room by its transform, only those inside it shown.
  const genteDentro = new THREE.Group();
  genteDentro.matrixAutoUpdate = false;
  const camFuera = new THREE.Vector3();
  type Pose = { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number };
  let dentro: { readonly sala: SalaInterior; readonly vuelta: Pose } | undefined;
  const pose = (): Pose => ({ x: paseo.x, y: paseo.y, z: paseo.z, yaw: paseo.yaw });
  function entrarEn(sala: SalaInterior, vuelta: Pose): void {
    siguiendo.parar();
    if (paseo.volando) paseo.aterrizar();
    dentro = { sala, vuelta };
    void interior.abrir(sala);
    interior.scene.add(avatar.g);
    if (sala.origen) {
      const o = enSala(sala, 0, 0, 0)!;
      const ex = enSala(sala, 1, 0, 0)!;
      const ez = enSala(sala, 0, 0, 1)!;
      genteDentro.matrix.makeBasis(new THREE.Vector3(ex.x - o.x, 0, ex.z - o.z), new THREE.Vector3(0, 1, 0), new THREE.Vector3(ez.x - o.x, 0, ez.z - o.z)).setPosition(o.x, o.y, o.z);
      genteDentro.add(personas.root);
      personas.ancha(sala.origen.ancha ?? 1);
      interior.scene.add(genteDentro);
    } else {
      scene.add(personas.root);
      personas.solo(undefined);
    }
    // The room's plan (x, y) is the scene's (x, −z).
    paseo.terreno = { suelo: (x, z) => sueloSala(sala, x, -z, paseo.y), techo: (x, z) => techoSala(sala, x, -z) };
    const l = sala.llegada;
    paseo.y = 0;
    paseo.poner(l.x, -l.y, Math.atan2(l.x - l.mira.x, l.mira.y - l.y));
    paseo.pitch = 0;
    o.say(sala.nombre, 3);
  }
  function salirDe(): void {
    if (!dentro) return;
    const v = dentro.vuelta;
    dentro = undefined;
    if (paseo.volando) paseo.aterrizar();
    scene.add(avatar.g);
    scene.add(personas.root);
    personas.ancha(1);
    personas.solo(undefined);
    paseo.terreno = fuera;
    paseo.y = v.y; // first her storey: the floor under her is looked up from it
    paseo.poner(v.x, v.z, v.yaw);
    const sec = COMPARTIMENTOS_LENGAI.de(paseo.x, paseo.z);
    if (sec !== seccion) abrir(sec);
  }
  /** Inside a room: its light, her walk, and the camera kept within its walls. */
  function frameDentro(dt: number, m: Mando, sala: SalaInterior): void {
    interior.frame(solAhora.altura);
    if (sala.origen) {
      const c = o.camera.position;
      const f = deSala(sala, c.x, c.y, c.z)!;
      personas.frame(dt, hora, dia, camFuera.set(f.x, f.y, f.z));
      personas.solo((x, y, z) => dentroDeSala(sala, enSala(sala, x, y, z)!));
    }
    paseo.frame(dt, m);
    const c = o.camera.position;
    const q = camaraEnSala(sala, { x: paseo.x, y: -paseo.z, z: paseo.y + 1.6 }, { x: c.x, y: -c.z, z: c.y });
    c.set(q.x, q.z, -q.y);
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
      if (dentro) {
        solAhora = solReal(hora, LENGAI.lat, estacion.declinacion);
        return frameDentro(dt, m, dentro.sala);
      }
      cielo.update(hora, o.camera);
      solAhora = solReal(hora, LENGAI.lat, estacion.declinacion);
      o.camera.getWorldPosition(cam);
      disco.frame(cam, solAhora.dir, solAhora.altura);
      charca.frame(scene.background as THREE.Color);
      volcan.frame(t);
      solV.set(solAhora.dir.x, solAhora.dir.y, solAhora.dir.z);
      dragon.update(t, solV, cam);
      centro.frame(solAhora.altura);
      escuela.frame(solAhora.altura);
      matriz.frame(solAhora.altura);
      residencias.frame(solAhora.altura);
      convivencia.frame(solAhora.altura);
      personas.frame(dt, hora, dia, cam);
      // In the dust storm the air thickens to the colour of the ground it lifts (ochre), with no horizon.
      const f = scene.fog as THREE.FogExp2;
      f.density = NIEBLA + (0.03 - NIEBLA) * calima;
      if (calima > 0) {
        f.color.lerp(new THREE.Color(0xb89466), calima);
        (scene.background as THREE.Color).lerp(new THREE.Color(0xb89466), calima);
      }
      const sigo = siguiendo.frame(dt, m.forward !== 0 || m.right !== 0, { x: paseo.x, y: paseo.y, z: paseo.z });
      if (sigo?.en) {
        paseo.x = sigo.en.x;
        paseo.z = sigo.en.z;
      }
      paseo.frame(dt, m);
      barrera(dt);
      hierba.frame(paseo.x, paseo.z);
      const s = COMPARTIMENTOS_LENGAI.ahora(seccion, paseo.x, paseo.z);
      if (s !== seccion) {
        abrir(s);
        o.say(s.nombre, 3);
      }
      fauna.frame(dt, { x: paseo.x, y: paseo.y, z: paseo.z, nada: paseo.nada, volando: paseo.volando }, o.seDefiende?.() ?? false);
    },
    linea: () =>
      dentro
        ? `${dentro.sala.edificio} · ${dentro.sala.nombre}${interior.cargada ? "" : " · cargando…"} · ${hhmm(hora)}`
        : `Sabana · ${seccion.nombre} · ${paseo.volando ? "volando" : paseo.nada ? "nadando" : nombreLugar[lugar(paseo.x, paseo.z, opciones())]} · ${estacion.id === "seca" ? "la seca" : "las lluvias"} ${hhmm(hora)}${fauna.aviso ? `\n⚠ ${fauna.aviso}` : ""}`,
    sitios: () => [
      ...SITIOS,
      // Every room of the tree-buildings (Ir: in it), where its first door is.
      ...SALAS_INTERIORES.map((s) => {
        const p = PUERTAS_SALAS.find((q) => q.sala === s.id)!;
        return { id: `sala:${s.id}`, label: s.nombre, desc: `${s.edificio}: ${s.desc}`, x: p.x, z: p.z, r: 2, cat: "Interiores" };
      }),
      // Each human, where they are now (Ir: beside them).
      ...personas.lista().map((p) => ({ id: `persona:${p.nombre}`, label: nombreHumano(p.nombre), desc: `Ahora ${p.que}`, x: p.x, z: p.z, r: 2, cat: "Personajes" })),
    ],
    ir(id: string) {
      if (id.startsWith("sala:")) {
        const s = salaInterior(id.slice(5));
        const p = PUERTAS_SALAS.find((q) => q.sala === s?.id);
        // From room to room she keeps the way back to where she first went in; from outside, its door.
        if (s && p) entrarEn(s, dentro?.vuelta ?? { x: p.x, y: p.y, z: p.z, yaw: paseo.yaw });
        return;
      }
      const e = ESTACIONES_LENGAI.find((q) => `estacion:${q.id}` === id);
      if (e) {
        aplicarEstacion(e);
        o.say(e.nombre, 3);
        return;
      }
      if (SALTO_HORA[id] !== undefined) {
        hora = SALTO_HORA[id]!;
        return;
      }
      salirDe(); // anywhere else is outside
      if (id === "guardian") {
        // Up in the air at the side of the plain nearest its head (inside the dust storm's roof), looking at it.
        const c = dragon.cabezaEn();
        const a = Math.atan2(c.z, c.x);
        const x = Math.cos(a) * 380;
        const z = Math.sin(a) * 380;
        paseo.despegar();
        paseo.poner(x, z, Math.atan2(-(c.x - x), -(c.z - z)));
        paseo.y = 260;
        paseo.pitch = Math.atan2(c.y - 260, Math.hypot(c.x - x, c.z - z));
        return;
      }
      if (id.startsWith("persona:")) {
        const p = personas.lista().find((q) => q.nombre === id.slice(8));
        if (!p) return;
        // A few steps from them towards the middle of where they are, looking at them, on their floor.
        const d = Math.hypot(p.mira.x - p.x, p.mira.z - p.z);
        const a = d > 0.1 ? Math.atan2(p.mira.x - p.x, p.mira.z - p.z) : 0;
        // The first of these distances where there is floor at their height (not a shelf or a railing).
        const libre = (k: number): boolean => {
          const qx = p.x + Math.sin(a) * k;
          const qz = p.z + Math.cos(a) * k;
          const c = pisoCentro(qx, qz, p.y) ?? pisoEscuela(qx, qz, p.y) ?? pisoMatriz(qx, qz, p.y) ?? pisoResidencias(qx, qz, p.y) ?? pisoConvivencia(qx, qz, p.y);
          return typeof c === "number" && Math.abs(c - p.y) < 0.5;
        };
        const k = [3.5, 2.6, 4.5, 1.8].find(libre) ?? 1.6;
        const x = p.x + Math.sin(a) * k;
        const z = p.z + Math.cos(a) * k;
        paseo.y = p.y;
        paseo.poner(x, z, Math.atan2(-(p.x - x), -(p.z - z)));
        const sec = COMPARTIMENTOS_LENGAI.de(paseo.x, paseo.z);
        if (sec !== seccion) abrir(sec);
        return;
      }
      const c = EDIFICIOS.find((q) => q.id === id);
      if (c) {
        paseo.y = c.y; // first her storey: the floor under her is looked up from it
        paseo.poner(c.x, c.z, Math.atan2(-(c.mira.x - c.x), -(c.mira.z - c.z)));
        const sec = COMPARTIMENTOS_LENGAI.de(paseo.x, paseo.z);
        if (sec !== seccion) abrir(sec);
        return;
      }
      const s = SITIOS.find((q) => q.id === id);
      if (!s) return;
      ponerJunto(s.x, s.z, s.r);
      const sec = COMPARTIMENTOS_LENGAI.de(paseo.x, paseo.z);
      if (sec !== seccion) abrir(sec);
    },
    aqui: (): AlAlcance | undefined => {
      // Inside, «Salir» only at the room's way out (its light, where she arrived: salas-interiores.ts `pasosDe`).
      if (dentro) return pasoEn(dentro.sala, paseo.x, -paseo.z, paseo.y) && { label: `Salir: ${dentro.sala.nombre}`, word: "Salir", puerta: true, run: salirDe };
      const s = salaInterior(puertaCerca(paseo.x, paseo.z, paseo.y)?.sala ?? "");
      return s && { label: `Entrar: ${s.nombre}`, word: "Entrar", puerta: true, run: () => entrarEn(s, pose()) };
    },
    ocupada: () => false,
    paseo,
    seres: () => (dentro ? [] : fauna.seres()),
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    prueba: {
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
      /** Moves the scene's clock on (the guardian's round with it), for the live checks. */
      avanzar: (s: number) => void (t += s),
      fauna,
      dragon,
      centro,
      escuela,
      matriz,
      residencias,
      convivencia,
      personas,
      interior,
      /** The room she is in, if any. */
      get sala() {
        return dentro?.sala.id;
      },
    },
    siguiendo: () => siguiendo.activo,
    vistaFauna: (): VistaFauna => ({
      titulo: "La sabana: una familia por especie y su hogar",
      radio: LIMITE_LENGAI.radioCalma,
      fondo: (x, z) => COLOR_MAPA[lugar(x, z, opciones())],
      hogares: () =>
        HOGARES_LENGAI.map((h) => ({ id: `hogar:${h.especie}`, especie: h.especie, nombreEspecie: nombreDe(h.especie), nombre: h.nombre, desc: h.desc, padre: h.padre, caben: capacidad(h).caben, manada: h.manada, seguridad: `${h.seguridad.motivo}${h.seguridad.m ? ` (${h.seguridad.m} m alrededor)` : ""}`, fuente: h.fuente, x: h.x, z: h.z })),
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
  /** «Ir» from the Fauna window: to a home, or beside an animal at its kind's safe distance. */
  function irAnimal(id: string): void {
    siguiendo.parar();
    if (id.startsWith("hogar:")) return api.ir(`fauna:${id.slice(6)}`);
    const especie = id.split(":")[0]!;
    const h = HOGARES_LENGAI.find((q) => q.especie === especie);
    const p = fauna.posDe(id);
    if (!p || !h) return;
    ponerJunto(p.x, p.z, h.vistaM);
    const s = COMPARTIMENTOS_LENGAI.de(paseo.x, paseo.z);
    if (s !== seccion) abrir(s);
  }
  return api;
}

/** As the 1 names them (JefeConstruccion is Tote; Nevaeh, the Magnate). */
const nombreHumano = (n: string): string => (n === "JefeConstruccion" ? "Tote" : n === "Nevaeh" ? "Nevaeh, la Magnate" : n);
const nombreDe = (especie: string): string => FAUNA_LENGAI.find((f) => f.id === especie)?.nombre ?? especie;
const COLOR_MAPA: Readonly<Record<Lugar, string>> = {
  "hierba-corta": "#c2a462",
  "hierba-alta": "#d9a640",
  acacias: "#7f8a3e",
  kopje: "#a9643f",
  charca: "#3d6478",
  orilla: "#6e5538",
  claro: "#6f9a4a",
};
