import { TurismoAbierto } from "./turismo-abierto";
import { TURISMO } from "@modules/transporte/data/santuarios";
import * as THREE from "three";
import { figuraJugadora } from "./adapters/three/jugadora";
import { BajoAgua } from "./adapters/three/bajo-agua";
import { BAJO_LAGO, cascadasOasis, lagoOasis, pozasOasis, vaporPozas } from "./adapters/three/oasis-agua";
import { construidoOasis } from "./adapters/three/oasis-construido";
import { CortejoVista } from "./adapters/three/cortejo-vista";
import { despierto } from "@modules/oasis/domain/dragon";
import { poderDeHuesos } from "./adapters/three/poderes-guardianes";
import { DragonOasis } from "./adapters/three/dragon-oasis";
import { floraOasis, granArbol, lamparasOasis, paraguasOasis } from "./adapters/three/oasis-flora";
import { RELOJ } from "./adapters/three/oasis-luz";
import { rocaOasis } from "./adapters/three/oasis-roca";
import { Paseo, type EscenaPropia, type Mando, type Sitio } from "./escena-propia";
import { ProteccionEscena } from "./adapters/three/proteccion-escena";
import { BESTIAS, Wendigo } from "./adapters/three/wendigo";
import type { VistaFauna } from "./escena-propia";
import { FaunaOasis } from "./oasis-fauna";
import { GenteEscena } from "./gente-escena";
import { JefesEscena } from "./jefes-escena";
import { CORROS_OASIS, LLEGADA_OASIS, pisaOasis } from "@modules/oasis/application/gente";
import { HUMANOS } from "@modules/personajes/data/humanos";
import { ARBOL, POZAS } from "@modules/oasis/data/oasis";
import { FAUNA_OASIS } from "@modules/oasis/data/fauna";
import { GUARDIAN_OASIS } from "@modules/oasis/application/personajes";
import { puestoJefe, seco, sitiosOasis } from "@modules/oasis/application/sitios";
import { agua, buceo, pozaEn, suelo, techo } from "@modules/oasis/domain/caverna";
import type { Golpe } from "@modules/fauna/application/tratos-humano";
import { companerasDe, descEnMapa, insigniaPorId, nombreEnMapa } from "@modules/insignias/data/insignias";
import { jefesDe } from "@modules/jefes/data/jefes";
import { WENDIGO } from "@modules/sanctuary-one/data/wendigo";
import { LIMITE_OASIS } from "@modules/protecciones/data/protecciones";
import { Seguimiento } from "@modules/tasks/application/seguir";

/**
 * EL OASIS SUBTERRÁNEO (docs/design/oasis.md; Berón 2026-12-28 y sus láminas), el santuario 4 en mundo abierto: la caverna
 * que el colosal de agua y el de fuego ahuecaron bajo el karst dinárico, con su lago, sus terrazas calientes, el gran árbol
 * violeta y los edificios agarrados a la pared. Todos aquí son hechiceros: en el agua, nadan.
 */
const AIRE = new THREE.Color(0x1b2150);
const DENSIDAD = 0.00105;

export function crearOasis(o: { readonly camera: THREE.PerspectiveCamera; say(t: string, s?: number): void; golpe?(g: Golpe): void; seDefiende?(): boolean }): EscenaPropia & { readonly prueba: unknown } {
  const scene = new THREE.Scene();
  scene.background = AIRE.clone();
  const niebla = new THREE.FogExp2(AIRE.getHex(), DENSIDAD);
  scene.fog = niebla;
  // (The rock, the water and the plants carry their light in their colours; these are for who walks among them.)
  const violeta = new THREE.DirectionalLight(0xb49aff, 1.5);
  violeta.position.set(ARBOL.x, 260, ARBOL.z);
  const ambar = new THREE.DirectionalLight(0xffb060, 1.1);
  ambar.position.set(500, 120, 60);
  scene.add(new THREE.HemisphereLight(0x9fb4ff, 0x3f7f78, 1.5), violeta, ambar);

  const construido = construidoOasis();
  const flora = floraOasis();
  scene.add(rocaOasis(), lagoOasis(), pozasOasis(), cascadasOasis(), vaporPozas(), granArbol(), flora.root, paraguasOasis(), lamparasOasis(), construido.root);

  // Its guardian (Berón's plate), swimming in the air between the great tree's crown and the vault, with its six insignias.
  const dragon = new DragonOasis();
  const cortejo = new CortejoVista("oasis", 0.35);
  const poder = poderDeHuesos("dragon-oasis", dragon.root);
  scene.add(dragon.root, poder.root, cortejo.root);

  const avatar = { g: new THREE.Group(), f: figuraJugadora(0.94) };
  avatar.g.add(avatar.f.root);
  scene.add(avatar.g);
  // --- The terminal, its vehicles and the tourists, that come up from the lake (turismo-abierto.ts). ---
  const turismo = new TurismoAbierto(TURISMO.oasis, (x, z) => suelo(x, z) ?? 0, { tonos: { claro: 0xd9cdf2, madera: 0x7a5a8a, vidrio: 0x8fe0e6, piedra: 0x8c83a6 }, luz: 0x3a3550 });
  scene.add(turismo.root);
  const paseo: Paseo = new Paseo(o.camera, turismo.sobre({ suelo, agua, buceo, techo }, () => paseo), avatar);
  const mirando = (x: number, z: number, a: { readonly x: number; readonly z: number }): number => Math.atan2(-(a.x - x), -(a.z - z));
  paseo.poner(LLEGADA_OASIS.x, LLEGADA_OASIS.z, mirando(LLEGADA_OASIS.x, LLEGADA_OASIS.z, ARBOL));

  const bajo = new BajoAgua(420, new THREE.Color(0x1c8a96), new THREE.Color(0x0a3450));
  scene.add(bajo.root);

  // --- Its limit, the earthquake (protecciones.ts): the rock shakes and gives her back, on foot, swimming and in the air. ---
  const terremoto = new ProteccionEscena("oasis", scene, (x, z) => Math.max(suelo(x, z) ?? 0, agua(x, z) ?? -Infinity), Math.min(2, window.devicePixelRatio || 1), (tx, s) => o.say(tx, s));
  const { centro } = LIMITE_OASIS;
  const r0 = (p: { readonly x: number; readonly z: number }): number => Math.hypot(p.x - centro.x, p.z - centro.z);
  let antes = { x: paseo.x, z: paseo.z };
  function barrera(dt: number): void {
    const p = { x: paseo.x, y: paseo.y, z: paseo.z };
    terremoto.frame(dt, p);
    // (In a friendly duel she is where it has her.)
    if (paseo.ajeno) return;
    const q = terremoto.empujar(p, dt);
    // Pushed, but not into the rock: there it holds her and she goes no further out.
    const g = suelo(q.x, q.z);
    if (g !== undefined && (g - paseo.y < 0.6 || (agua(q.x, q.z) ?? -Infinity) > g)) {
      paseo.x = q.x;
      paseo.z = q.z;
    } else if ((q.x !== p.x || q.z !== p.z) && r0(p) > r0(antes)) {
      paseo.x = antes.x;
      paseo.z = antes.z;
    }
    antes = { x: paseo.x, z: paseo.z };
    if (paseo.volando && q.y < paseo.y) paseo.y = q.y;
    terremoto.mecer(o.camera, paseo.yaw);
  }

  // --- Its animals, those of the Dinaric karst (modules/oasis/data/fauna.ts). ---
  const fauna = new FaunaOasis({
    say: o.say,
    golpe: (g) => {
      // A blow knocks her down for real (escena-propia.ts `derribar`), and her body takes it (the host's health).
      if (g.dano.severidad > 0) paseo.derribar(2 + 3 * g.dano.severidad);
      o.golpe?.(g);
    },
  });
  scene.add(fauna.root);
  const siguiendo = new Seguimiento();

  // --- Its two final bosses (jefes-escena.ts): the man by the water colossal he came out of, the woman by the fire one. ---
  const JEFES = jefesDe("oasis");
  const jefes = new JefesEscena({
    jefes: JEFES,
    sitio: (i) => puestoJefe(JEFES[i]!.sexo === "hombre" ? "colosal-agua" : "colosal-fuego"),
    libre: seco,
    suelo: (x, z) => suelo(x, z) ?? 0,
    say: (tx, s) => o.say(tx, s),
    bestia: (j) => {
      const cuerpo = BESTIAS[j.id];
      if (!cuerpo) return undefined;
      const b = new Wendigo(j.alto.liberada / WENDIGO.altoM.value, undefined, undefined, undefined, cuerpo);
      b.quieta = true;
      return b;
    },
  });
  scene.add(jefes.root);

  // --- Every human we have (reglas.md §6.6), where they gather round the lake. ---
  const gente = new GenteEscena({ quienes: HUMANOS, corros: CORROS_OASIS, pisa: pisaOasis, llega: LLEGADA_OASIS });
  scene.add(gente.root);

  const SITIOS: readonly Sitio[] = [
    ...sitiosOasis(),
    { id: GUARDIAN_OASIS.especie, label: GUARDIAN_OASIS.nombre, desc: "Nada en el aire entre la copa del gran árbol y la bóveda, con las seis insignias junto a su cabeza", x: 0, z: 0, r: 1, cat: "Personajes" },
    ...companerasDe("oasis").map((i) => ({ id: i.id, label: nombreEnMapa(i), desc: descEnMapa(i, "la cabeza del dragón"), x: 0, z: 0, r: 1, cat: "Personajes" })),
    ...jefes.sitios(),
  ];

  let t = 0;
  function aire(): void {
    const c = o.camera.position;
    const w = agua(c.x, c.z);
    const sumergida = bajo.frame(t, c, w === undefined || !buceo(c.x, c.z) ? 0 : w - c.y, 0.85);
    // (The escort is drawn without the haze: not through the water.)
    dragon.root.visible = cortejo.root.visible = !sumergida;
    if (sumergida) poder.root.visible = false;
    if (sumergida) {
      niebla.color.copy(bajo.color);
      niebla.density = bajo.densidad;
      BAJO_LAGO.color.value.copy(bajo.color);
      BAJO_LAGO.densidad.value = bajo.densidad;
    } else {
      niebla.color.copy(AIRE);
      niebla.density = DENSIDAD;
    }
    (scene.background as THREE.Color).copy(niebla.color);
  }

  /** On dry rock at `d` m from there (or in the water, if there is none), looking at it. */
  function junto(p: { readonly x: number; readonly z: number }, d: number): void {
    const a = Math.atan2(-p.z, -p.x);
    for (const mas of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI]) {
      const [x, z] = [p.x + Math.cos(a + mas) * d, p.z + Math.sin(a + mas) * d];
      if (suelo(x, z) !== undefined && agua(x, z) === undefined) return paseo.poner(x, z, mirando(x, z, p));
    }
    const [x, z] = [p.x + Math.cos(a) * d, p.z + Math.sin(a) * d];
    paseo.poner(x, z, mirando(x, z, p));
  }
  /** Out on the open rock away from it, looking up at something of the air. */
  function mirarArriba(e: { readonly x: number; readonly y: number; readonly z: number }): void {
    junto(e, 190);
    paseo.pitch = Math.min(1, Math.atan2(e.y - paseo.y, Math.hypot(e.x - paseo.x, e.z - paseo.z)));
  }
  /** Set down and with nothing left of what she was doing: every trip of the Mapa starts so. */
  function posar(): void {
    siguiendo.parar();
    if (paseo.volando) paseo.aterrizar();
    paseo.pitch = 0;
  }
  /** By an animal (its id) or its kind's home (`hogar:<kind>`), in its own medium: under the water with those of the lake. */
  function irAnimal(id: string): void {
    const especie = FAUNA_OASIS.find((e) => e.id === (id.startsWith("hogar:") ? id.slice(6) : id.split(":")[0]));
    const p = fauna.posDe(id) ?? especie?.sitios[0];
    if (!especie || !p) return;
    posar();
    fauna.tranquilo = id.startsWith("hogar:") ? `${especie.id}:0:0` : id;
    const d = especie.medio === "aire" ? 6 : Math.min(2.6, especie.verM * 0.2);
    if (especie.medio === "fondo" || especie.medio === "agua") {
      const x = p.x + d;
      paseo.poner(x, p.z, mirando(x, p.z, p));
      const s = suelo(x, p.z) ?? 0;
      paseo.sumergir(Math.max(s + 0.4, ("y" in p ? p.y : s + 2) - 0.8));
    } else junto(p, d);
    // Looking at it, small as it is.
    if ("y" in p) paseo.pitch = Math.atan2(p.y - (paseo.y + 1.6), Math.hypot(p.x - paseo.x, p.z - paseo.z));
    antes = { x: paseo.x, z: paseo.z };
  }

  return {
    scene,
    frame(dt: number, m: Mando) {
      t += dt;
      RELOJ.value = t;
      dragon.update(t);
      poder.acompana(t, dt, despierto(t) < 0.5);
      cortejo.update(t);
      // Following one from the Fauna window: at the same distance, until she moves.
      const movida = m.forward !== 0 || m.right !== 0 || paseo.ajeno;
      if (movida) fauna.tranquilo = undefined;
      const sigo = siguiendo.frame(dt, movida, { x: paseo.x, y: paseo.y, z: paseo.z });
      if (sigo?.en) {
        paseo.x = sigo.en.x;
        paseo.z = sigo.en.z;
      }
      paseo.frame(dt, m);
      barrera(dt);
      aire();
      flora.update(o.camera.position);
      fauna.frame(dt, { x: paseo.x, y: paseo.y, z: paseo.z, nada: paseo.nada, volando: paseo.volando }, o.seDefiende?.() ?? false, jefes.guarda(paseo));
      jefes.frame(dt, { x: paseo.x, z: paseo.z }, fauna.amenaza);
      gente.pasa(dt, o.camera.position);
      turismo.frame(dt, o.camera.position);
    },
    linea: () => `Oasis subterráneo${paseo.bucea ? " · buceando" : paseo.nada ? " · nadando" : paseo.volando ? " · volando" : ""}${fauna.aviso ? `\n⚠ ${fauna.aviso}` : ""}`,
    sitios: () => [...SITIOS, ...turismo.sitios(), ...gente.sitios()],
    ir(id: string) {
      const persona = gente.ante(id);
      if (persona) {
        posar();
        return paseo.poner(persona.x, persona.z, persona.yaw);
      }
      const parada = turismo.ante(id);
      if (parada) {
        posar();
        paseo.posar();
        paseo.y = parada.y;
        return paseo.poner(parada.x, parada.z, mirando(parada.x, parada.z, parada.mira));
      }
      const s = SITIOS.find((q) => q.id === id);
      if (!s) return;
      posar();
      const vuela = id === GUARDIAN_OASIS.especie ? dragon.cabezaEn() : cortejo.en(id);
      if (vuela) {
        mirarArriba(vuela);
        const i = insigniaPorId(id);
        return o.say(i ? `${i.nombre}, insignia del oasis, junto a la cabeza del dragón` : GUARDIAN_OASIS.nombre, 4);
      }
      const jefe = jefes.anteEl(id);
      if (jefe) return paseo.poner(jefe.x, jefe.z, jefe.yaw);
      if (id === "lago") {
        paseo.poner(s.x, s.z, mirando(s.x, s.z, ARBOL));
        return paseo.sumergir(-6);
      }
      if (id === "mirador") return paseo.poner(LLEGADA_OASIS.x, LLEGADA_OASIS.z, mirando(LLEGADA_OASIS.x, LLEGADA_OASIS.z, ARBOL));
      if (id === "terrazas") {
        // On the rim of the middle pool, down the steps to the lake.
        const [p, q] = [POZAS[3]!, POZAS[7]!];
        const a = Math.atan2(p.z - q.z, p.x - q.x);
        const [x, z] = [p.x + Math.cos(a) * (p.r - 4), p.z + Math.sin(a) * (p.r - 4)];
        return paseo.poner(x, z, mirando(x, z, q));
      }
      junto(s, s.r + 14);
    },
    aqui: () => (paseo.volando ? undefined : jefes.aqui(paseo)),
    retar: { fauna },
    ocupada: () => false,
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    paseo,
    seres: () => [...fauna.seres(), ...jefes.seres(), ...gente.seres()],
    siguiendo: () => siguiendo.activo,
    vistaFauna: (): VistaFauna => ({
      titulo: "El oasis: los animales de la cueva y sus hogares",
      radio: LIMITE_OASIS.radioCalma,
      fondo: (x, z) => (suelo(x, z) === undefined ? "#14121f" : pozaEn(x, z) ? "#c98a4a" : agua(x, z) !== undefined ? "#1f7f94" : "#4a4468"),
      hogares: () => fauna.hogares(),
      animales: () => fauna.lista(),
      ella: () => ({ x: paseo.x, z: paseo.z }),
      ir: irAnimal,
      seguir: (id) => {
        irAnimal(id);
        const a = fauna.lista().find((q) => q.id === id);
        if (a) siguiendo.empezar(`${a.nombreEspecie}: ${a.rol}`, () => fauna.posDe(id), { x: paseo.x, y: paseo.y, z: paseo.z });
      },
    }),
    // Live checks (dev / ?prueba).
    prueba: { construido: construido.listo, dragon, cortejo, jefes, fauna, gente, turismo, reloj: (s: number) => void (t = s) },
  };
}
