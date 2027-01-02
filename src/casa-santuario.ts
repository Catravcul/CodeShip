import * as THREE from "three";
import { personFigure, type CubeFigure } from "./adapters/three/interior/figure";
import { figuraJugadora } from "./adapters/three/jugadora";
import { DogModel } from "./adapters/three/interior/dog-model";
import { CatModel } from "./adapters/three/interior/cat-model";
import { libre } from "./adapters/three/casa-kit";
import { ASCENSORES, DENTRO_SUITE, ENTRADA, PUERTA_SUITE, anteSuite, construir, techoDe, vista, type Compartimento, type CompartimentoId } from "./adapters/three/casa-santuario-arte";
import { crearEdificio } from "./edificio-combate";
import { Paseo, type AlAlcance, type EscenaPropia, type Mando, type Sitio, type Terreno } from "./escena-propia";
import { NUCLEO, PLANTAS, type PlantaId } from "@modules/casa-santuario/data/casa";
import { PLACA_RECT, SUITES, alturaPlanta, nombreCorto, planta, siguientePlanta, suitesDe, type Suite } from "@modules/casa-santuario/domain/casa";

/**
 * LA CASA SANTUARIO (Berón 2026-12-17): the self-sustaining building of sanctuary 8, every floor a compartment of its
 * own (adapters/three/casa-santuario-arte.ts) at its real height; only the one she is in is in the scene. Two lifts on
 * the core's east face (▲ up, ▼ down: destination dispatch) carry her between floors with their doors and their ride;
 * the street door joins the lobby and the plaza. Berón 2026-12-18 fused the ring's building into it: the MMA arena is the
 * basement (drawn by edificio-combate in this same scene, with its story and its challenge) and the restaurant is the
 * first floor, with the big windows of every floor; each suite is entered by its door into its own compartment.
 * Data and tests: modules/casa-santuario; design: docs/design/casa-santuario.md.
 */
export interface CasaOpciones {
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly root: HTMLElement;
  say(text: string, s?: number): void;
  /** The story: she wakes up in the ring (the basement), as she arrives from the Sun's star lake. */
  readonly historia: boolean;
  readonly libres: boolean;
  siguiente?(): void;
}

/** Real lift speed (m/s): a mid-rise passenger lift, ~2,5 m/s (ours: what the floor-to-floor takes). */
const VELOCIDAD_ASCENSOR = 2.5;

interface Montado {
  readonly c: Compartimento;
  readonly g: THREE.Group;
  readonly figuras: CubeFigure[];
  readonly perros: DogModel[];
  readonly gatos: CatModel[];
  /** The cats that rest on a shelf (they do not walk). */
  readonly quietos: Set<CatModel>;
}

const PERROS = [0xd9a35a, 0x2a2421, 0xf2efe8, 0xa86a3a, 0x8a8a8a, 0xe8d0a0, 0x5a3a2a];
const GATOS = [0xd9822b, 0x2a2421, 0x9aa0a4, 0xf2eee6, 0x7a5a3c, 0xefe4cf];

export function crearCasa(o: CasaOpciones): EscenaPropia & { readonly prueba: unknown } {
  const scene = new THREE.Scene();
  const camera = o.camera;
  const panorama = vista();
  scene.add(panorama);
  const cielo = new THREE.HemisphereLight(0xffffff, 0xd0c8b8, 1.2);
  const sol = new THREE.DirectionalLight(0xfff2dc, 1.4);
  sol.position.set(30, 60, 40);
  scene.add(cielo, sol, sol.target);
  const montados = new Map<CompartimentoId, Montado>();
  let actual: CompartimentoId = "exterior";
  /** The suite she is in (compartment "suite"). */
  let suite: Suite = SUITES[0]!;
  /** The planta she is on (a suite's is its residence floor; the ring is drawn at its own origin by its building). */
  const plantaDe = (c: CompartimentoId): PlantaId | undefined => (c === "exterior" ? undefined : c === "suite" ? suite.planta : c);
  const base = (): number => {
    const p = plantaDe(actual);
    return !p || p === "ring" ? 0 : alturaPlanta(p);
  };

  function montar(id: CompartimentoId): Montado {
    const ya = montados.get(id);
    if (ya) return ya;
    const c = montarLigero(id);
    const g = new THREE.Group();
    g.add(c.kit.g);
    const figuras: CubeFigure[] = [];
    for (const p of c.personas) {
      const f = personFigure(p.nombre);
      const pg = new THREE.Group();
      pg.add(f.root);
      pg.position.set(p.x, p.y ?? 0, p.z);
      pg.rotation.y = p.yaw;
      f.pose(p.pose);
      g.add(pg);
      figuras.push(f);
    }
    const perros: DogModel[] = [];
    const gatos: CatModel[] = [];
    const quietos = new Set<CatModel>();
    for (const a of c.animales)
      for (let i = 0; i < a.n; i++) {
        if (a.especie === "perro") {
          const d = new DogModel(`perro-${id}-${i}`, PERROS[i % PERROS.length]!, a.zona);
          d.root.scale.setScalar(2.2 + (i % 3) * 0.45);
          g.add(d.root);
          perros.push(d);
        } else {
          const q = a.quietos?.[i];
          const gato = new CatModel(`gato-${id}-${i}`, GATOS[i % GATOS.length]!, a.zona);
          g.add(gato.root);
          gatos.push(gato);
          // Some rest on the shelves and platforms (they do not walk: their spot is up there).
          if (q) {
            quietos.add(gato);
            gato.root.position.set(q.x, q.y, q.z);
            gato.root.rotation.y = q.yaw;
          }
        }
      }
    const m: Montado = { c, g, figuras, perros, gatos, quietos };
    montados.set(id, m);
    return m;
  }

  // --- Her walk: what is drawn stops her (the kit's obstacles), the plate's glass, the pool's water ---
  const terreno: Terreno = {
    suelo(x, z) {
      const m = montar(actual);
      const y = base();
      if (actual === "exterior") {
        if (!m.c.fuera!(x, z)) return undefined;
        return libre(m.c.kit, x, z) ? y : undefined;
      }
      const enPlaca = x > NUCLEO.x1 + 0.25 && x < PLACA_RECT.x1 - 0.25 && z > PLACA_RECT.z0 + 0.25 && z < PLACA_RECT.z1 - 0.25;
      if (!enPlaca && !m.c.fuera?.(x, z)) return undefined;
      if (m.c.agua?.en(x, z)) return y + m.c.agua.fondo;
      return libre(m.c.kit, x, z) ? y : undefined;
    },
    agua(x, z) {
      const a = montar(actual).c.agua;
      return a?.en(x, z) ? base() + a.y : undefined;
    },
    techo: () => {
      const p = plantaDe(actual);
      return !p || p === "cubierta" ? undefined : base() + techoDe(p);
    },
  };
  const tercera = { g: new THREE.Group(), f: figuraJugadora(0.94) };
  tercera.g.add(tercera.f.root);
  const paseo = new Paseo(camera, terreno, tercera);
  // The ring in the basement: its own building, in this scene, with this walk (its arena only when she is there).
  const ring = crearEdificio({ camera, renderer: o.renderer, root: o.root, say: o.say, historia: o.historia, libres: o.libres, ...(o.siguiente ? { siguiente: o.siguiente } : {}), casa: { scene, paseo, tercera, subir: () => llamar(1) } });
  const enRing = new Set(ring.sitios().map((q) => q.id));

  function entrar(id: CompartimentoId, en?: { x: number; z: number; yaw: number }): void {
    for (const m of montados.values()) scene.remove(m.g);
    if (actual === "ring" && id !== "ring") {
      ring.quitar();
      paseo.terreno = terreno;
    }
    actual = id;
    panorama.visible = id !== "ring";
    if (id === "ring") {
      cielo.intensity = 0;
      sol.intensity = 0;
      ring.entrarArena(en);
      return;
    }
    sol.intensity = 1.4;
    const m = montar(id);
    m.g.position.y = base();
    scene.add(m.g, tercera.g);
    cielo.color.setHex(m.c.luz.cielo);
    cielo.groundColor.setHex(m.c.luz.suelo);
    cielo.intensity = m.c.luz.fuerza;
    sol.position.set(30, base() + 60, 40);
    sol.target.position.set(0, base(), 0);
    scene.background = new THREE.Color(m.c.luz.fondo);
    if (en) paseo.poner(en.x, en.z, en.yaw);
  }
  const destino = (p: PlantaId): string => (p === "cubierta" ? "la cubierta" : p === "ring" ? "el sótano (el ring)" : `la planta ${planta(p).n}`);
  /** «a la planta 3», «al sótano». */
  const aDestino = (p: PlantaId): string => (p === "ring" ? "al sótano (el ring)" : `a ${destino(p)}`);

  // --- The lifts: doors close, the ride (real time at real speed), doors open on the next floor ---
  let viaje: { t: number; de: PlantaId; a: PlantaId; dir: 1 | -1; total: number } | undefined;
  const recorrido = (de: PlantaId, a: PlantaId): number => Math.abs(alturaPlanta(a) - alturaPlanta(de));
  function llamar(dir: 1 | -1): void {
    if (viaje || actual === "exterior" || actual === "suite") return;
    const a = siguientePlanta(actual, dir);
    if (!a) return o.say(dir > 0 ? "Ya estás en la cubierta" : "Ya estás en el sótano", 2);
    viaje = { t: 0, de: actual, a, dir, total: 0.8 + recorrido(actual, a) / VELOCIDAD_ASCENSOR + 0.8 };
    o.say(`Ascensor: ${dir > 0 ? "sube" : "baja"} ${aDestino(a)}`, 2);
  }
  function viajeFrame(dt: number): void {
    if (!viaje) return;
    viaje.t += dt;
    const v = viaje;
    // Inside the car: she faces the doors; the camera rides with her (the floor numbers tick on the line).
    if (v.t >= v.total) {
      viaje = undefined;
      const l = v.dir > 0 ? ASCENSORES.sube : ASCENSORES.baja;
      if (v.a === "ring") entrar("ring");
      else entrar(v.a, { x: l.x + 1.2, z: l.z, yaw: -Math.PI / 2 });
      o.say(`${planta(v.a).nombre}`, 3);
    }
  }

  // --- Doors (the street door, the suites' doors): it opens, she goes through ---
  let puerta: { t: number; luego: () => void } | undefined;
  const abrir = (luego: () => void): void => void (puerta ??= { t: 0.6, luego });
  function puertaFrame(dt: number): void {
    if (!puerta) return;
    puerta.t -= dt;
    if (puerta.t <= 0) {
      const p = puerta;
      puerta = undefined;
      p.luego();
    }
  }
  function cruzarPuerta(): void {
    abrir(() => {
      if (actual === "exterior") entrar("calle", { x: ENTRADA.x, z: PLACA_RECT.z1 - 1.4, yaw: 0 });
      else entrar("exterior", { x: ENTRADA.x, z: PLACA_RECT.z1 + 1.6, yaw: Math.PI });
      o.say(actual === "exterior" ? "La plaza: la torre de terrazas ajardinadas" : "El vestíbulo; a la izquierda, el parque de los perros", 3);
    });
  }
  function entrarSuite(s: Suite): void {
    suite = s;
    entrar("suite", DENTRO_SUITE);
    o.say(`Suite ${s.numero} · ${s.residente}`, 3);
  }
  const salirSuite = (): void => entrar(suite.planta, { ...anteSuite(suite), yaw: anteSuite(suite).yaw + Math.PI });

  // --- Places for the Mapa (each with its floor), and going there (the lift takes her: same as walking it) ---
  const ORDEN: readonly CompartimentoId[] = ["exterior", ...PLANTAS.map((p) => p.id).filter((p) => p !== "ring")];
  const lugares = (): { c: CompartimentoId; l: Compartimento["lugares"][number] }[] => ORDEN.flatMap((c) => montarLigero(c).lugares.map((l) => ({ c, l })));
  // The places' list without building a floor twice (the Mapa asks for all of them).
  const ligeros = new Map<CompartimentoId, Compartimento>();
  function montarLigero(c: CompartimentoId): Compartimento {
    let l = ligeros.get(c);
    if (!l) {
      l = construir(c);
      ligeros.set(c, l);
    }
    return l;
  }
  let sitiosCache: Sitio[] | undefined;
  // Floors side by side on the map (each floor a band 60 m east of the one below; the exterior at the origin).
  const banda = (p: PlantaId): number => (planta(p).n + 2) * 60;
  const sitios = (): Sitio[] =>
    (sitiosCache ??= [
      ...lugares().map(({ c, l }) => {
        const p = plantaDe(c);
        return { id: l.id, label: `${p ? `${nombreCorto(p)} · ` : ""}${l.label}`, desc: l.desc, x: l.x + (p ? banda(p) : 0), z: l.z, r: l.r, cat: p ? nombreCorto(p) : "Exterior" };
      }),
      ...ring.sitios().map((q) => ({ ...q, label: `Sótano · ${q.label}`, x: q.x + banda("ring"), cat: "Sótano" })),
    ]);

  // With the story she wakes up in the ring (its building already entered the arena); else, the plaza.
  if (o.historia) {
    actual = "ring";
    panorama.visible = false;
    cielo.intensity = 0;
    sol.intensity = 0;
  } else entrar("exterior", { x: 0, z: 34, yaw: 0 });

  return {
    scene,
    frame(dt: number, m: Mando) {
      puertaFrame(dt);
      viajeFrame(dt);
      if (actual === "ring") return void (viaje ? undefined : ring.frame(dt, m));
      if (!viaje) paseo.frame(dt, m);
      const mt = montados.get(actual);
      if (mt) {
        for (const f of mt.figuras) f.update(dt, 3);
        for (const d of mt.perros) d.update(dt);
        for (const g of mt.gatos) if (!mt.quietos.has(g)) g.update(dt);
        mt.c.anima?.(dt);
      }
    },
    linea() {
      if (viaje) {
        const k = Math.min(1, Math.max(0, (viaje.t - 0.8) / (recorrido(viaje.de, viaje.a) / VELOCIDAD_ASCENSOR)));
        const y = alturaPlanta(viaje.de) + (alturaPlanta(viaje.a) - alturaPlanta(viaje.de)) * k;
        return `Ascensor · ${y.toFixed(1).replace(".", ",")} m → ${destino(viaje.a).replace(/^la |^el /, "")}`;
      }
      if (actual === "ring") return ring.linea();
      if (actual === "suite") return `Casa Santuario · ${nombreCorto(suite.planta).toLowerCase()} · suite ${suite.numero} · ${suite.residente}`;
      return actual === "exterior" ? "Casa Santuario · la plaza" : `Casa Santuario · ${nombreCorto(actual).toLowerCase()} · ${planta(actual).nombre}`;
    },
    sitios,
    ir(id: string) {
      if (viaje || puerta || (actual === "ring" && ring.ocupada())) return;
      if (enRing.has(id)) {
        if (actual !== "ring") entrar("ring");
        return ring.ir(id);
      }
      const s = SUITES.find((x) => `suite-${x.numero}` === id);
      if (s) return entrarSuite(s);
      const q = lugares().find((x) => x.l.id === id);
      if (!q) return;
      const ve = q.l.ve ?? { x: q.l.x, z: q.l.z, yaw: paseo.yaw };
      if (q.c !== actual || actual === "suite") entrar(q.c, ve);
      else paseo.poner(ve.x, ve.z, ve.yaw);
    },
    aqui(): AlAlcance | undefined {
      if (viaje || puerta) return undefined;
      if (actual === "ring") return ring.aqui();
      const x = paseo.x;
      const z = paseo.z;
      if (actual === "suite") return Math.hypot(x - PUERTA_SUITE.x, z - PUERTA_SUITE.z) < 1.5 ? { label: "Puerta: salir al pasillo", word: "Puerta", puerta: true, run: () => abrir(salirSuite) } : undefined;
      for (const s of actual === "exterior" ? [] : suitesDe(actual)) if (Math.hypot(x - s.puerta.x, z - s.puerta.z) < 1.1) return { label: `Puerta: suite ${s.numero} · ${s.residente}`, word: "Puerta", puerta: true, run: () => abrir(() => entrarSuite(s)) };
      if (actual === "exterior") return Math.abs(x - ENTRADA.x) < ENTRADA.ancho / 2 + 0.6 && z > PLACA_RECT.z1 && z < PLACA_RECT.z1 + 2.4 ? { label: "Puerta: entrar al vestíbulo", word: "Puerta", puerta: true, run: cruzarPuerta } : undefined;
      if (actual === "calle" && Math.abs(x - ENTRADA.x) < ENTRADA.ancho / 2 + 0.6 && z > PLACA_RECT.z1 - 2.2) return { label: "Puerta: salir a la plaza", word: "Puerta", puerta: true, run: cruzarPuerta };
      for (const [dir, l] of [[1, ASCENSORES.sube], [-1, ASCENSORES.baja]] as const)
        if (x < l.x + 1.8 && Math.abs(z - l.z) < 1.1) {
          const a = siguientePlanta(actual, dir);
          return a ? { label: `Ascensor: ${dir > 0 ? "subir" : "bajar"} ${aDestino(a)}`, word: dir > 0 ? "Subir" : "Bajar", puerta: true, run: () => llamar(dir) } : undefined;
        }
      return undefined;
    },
    retar: { porQue: "Un edificio en la ciudad: los perros y los gatos de la acogida se cuidan, no se retan" },
    ocupada: () => !!viaje || (actual === "ring" && ring.ocupada()),
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    paseo,
    prueba: {
      get actual() {
        return actual;
      },
      entrar: (id: CompartimentoId, x = NUCLEO.x1 + 1.5, z = 0, yaw = -Math.PI / 2) => entrar(id, { x, z, yaw }),
      llamar,
      paseo,
      ring: ring.prueba,
      entrarSuite: (n: number) => entrarSuite(SUITES[n - 1]!),
    },
  };
}
