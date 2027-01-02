import { TurismoAbierto } from "./turismo-abierto";
import { TURISMO, paradasNubes } from "@modules/transporte/data/santuarios";
import * as THREE from "three";
import { BajoAgua } from "./adapters/three/bajo-agua";
import { figuraJugadora } from "./adapters/three/jugadora";
import { cielo } from "./adapters/three/nubes-abierto-cielo";
import { Hierba, flora } from "./adapters/three/nubes-abierto-flora";
import { enElLago, islasNubes, plantasDeIslas, type IslaVista } from "./adapters/three/nubes-abierto-islas";
import { CALIMA, DENSIDAD, RELOJ, SOL } from "./adapters/three/nubes-abierto-luz";
import { territorio } from "./adapters/three/nubes-abierto-terreno";
import { ProteccionEscena } from "./adapters/three/proteccion-escena";
import { JefesEscena } from "./jefes-escena";
import { CortejoVista } from "./adapters/three/cortejo-vista";
import { CUERPO_NUBES_EL, CUERPO_NUBES_ELLA, Wendigo } from "./adapters/three/wendigo";
import { jefesDe } from "@modules/jefes/data/jefes";
import { WENDIGO } from "@modules/sanctuary-one/data/wendigo";
import { ZANCADA_HEROE_S } from "@modules/sanctuary-one/domain/wendigo";
import { cabezaNivelada } from "@modules/insignias/domain/cortejo";
import { descEnMapa, insigniaPorId, insigniasDe, nombreEnMapa } from "@modules/insignias/data/insignias";
import { nombreHumano } from "./gente-propia";
import MEDIDAS from "@modules/nubes-modelos/data/medidas.json";
import { GenteNubes } from "./nubes-gente";
import { InterioresNubes } from "./nubes-interior";
import { AlfombrasNubes } from "./nubes-alfombras";
import { MaestrosEscena, type AulaMaestros } from "./maestros-escena";
import { MAESTROS_NUBES } from "@modules/maestros/data/nubes";
import { FaunaNubes } from "./nubes-fauna";
import { Paseo, SALIR_AGUA_M, type EscenaPropia, type Mando, type Sitio, type VistaFauna } from "./escena-propia";
import type { Golpe } from "@modules/fauna/application/tratos-humano";
import { FAUNA_NUBES, TRATOS_NUBES } from "@modules/nubes-abierto/data/fauna";
import { LIMITE_NUBES } from "@modules/protecciones/data/protecciones";
import { Seguimiento } from "@modules/tasks/application/seguir";
import { HABITATS_NUBES, JEFES_NUBES, LLEGADA, MANTA_COLOSAL, MAR_DE_NUBES_Y, NODOS, giroDe } from "@modules/nubes-abierto/data/nubes-abierto";
import { Troncos, plantado } from "@modules/nubes-abierto/domain/plantado";
import { CORTEJO_NUBES, cabezaVuelo, enVuelo } from "@modules/nubes-abierto/domain/dragon";
import { agua, habitatEn, orilla, vientre } from "@modules/nubes-abierto/domain/terreno";

/**
 * LAS NUBES EN MUNDO ABIERTO (docs/design/nubes-abierto.md; Berón 2027-01-01 y la carpeta air/clouds), un escenario más del
 * santuario 3, junto al reino y la isla, que siguen como estaban: el territorio natural con sus cinco hábitats, las diez
 * islas de los edificios, sus minis y el Comandante colosal, el dragón de gas. Entre una y otra se va volando: aquí el vuelo es el camino.
 */
const AIRE = new THREE.Color(CALIMA);

/** Her walk, that does not set her down where there is nothing under her. */
class PaseoNubes extends Paseo {
  /** In the air without her spell (the Mapa took her there, or the ground ended): touching the ground sets her down. */
  prestada = false;
  private sobreVacio(): boolean {
    return this.terreno.suelo(this.x, this.z) === MAR_DE_NUBES_Y;
  }
  override despegar(): string | undefined {
    this.prestada = false;
    return super.despegar();
  }
  override aterrizar(): string | undefined {
    if (this.sobreVacio()) return "Debajo no hay suelo: vuela hasta el territorio o hasta una isla";
    return super.aterrizar();
  }
  override frame(dt: number, m: Mando): void {
    // Going down to land and carried past an edge: she waits in the air until there is land under her again.
    const espera = this.posando && this.volando && this.sobreVacio();
    if (espera) this.posando = false;
    super.frame(dt, m);
    if (espera) this.posando = true;
    if (this.prestada && this.volando && !this.subir && !this.sobreVacio()) {
      const base = Math.max(this.terreno.suelo(this.x, this.z) ?? Infinity, this.terreno.agua?.(this.x, this.z) ?? -Infinity);
      if (this.y <= base + 0.02) this.volando = this.prestada = this.posando = false;
    }
  }
}

export function crearNubesAbierto(o: { readonly camera: THREE.PerspectiveCamera; say(t: string, s?: number): void; golpe?(g: Golpe): void; seDefiende?(): boolean; readonly aula?: AulaMaestros; readonly root: HTMLElement }): EscenaPropia & { readonly prueba: unknown } {
  const scene = new THREE.Scene();
  const niebla = new THREE.FogExp2(AIRE.getHex(), DENSIDAD);
  scene.fog = niebla;
  const sol = new THREE.DirectionalLight(0xfff0d2, 2.7);
  sol.position.copy(SOL).multiplyScalar(1000);
  // (The sea of clouds throws its light up under everything.)
  scene.add(new THREE.HemisphereLight(0xcfe4ff, 0xc8c4b4, 1.6), sol);

  const plantas = plantado();
  const tierra = territorio();
  for (const p of plantas) if (p.porte === "helecho" || p.porte === "torre" || p.porte === "escama") tierra.sombrea(p.x, p.z, p.t * (p.porte === "helecho" ? 0.42 : 0.16), 0.42);
  const { malla } = tierra;
  const islas = islasNubes();
  const techo = cielo(malla);
  const hierba = new Hierba(malla);
  const troncos = new Troncos(plantas);
  const arboles = flora([...plantas, ...plantasDeIslas()]);
  // --- Its animals, the giant arthropods of the Carboniferous (modules/nubes-abierto/data/fauna.ts). ---
  const fauna = new FaunaNubes(malla, (x, z) => troncos.cima(x, z) === undefined, {
    say: o.say,
    golpe: (g) => {
      // A blow knocks her down for real (escena-propia.ts `derribar`), and her body takes it (the host's health).
      if (g.dano.severidad > 0) paseo.derribar(2 + 3 * g.dano.severidad);
      o.golpe?.(g);
    },
  });
  const siguiendo = new Seguimiento();
  const gente = new GenteNubes({ suelo: (x, z) => malla.suelo(x, z), libre: llano }, islas);
  scene.add(gente.root);
  scene.add(fauna.root);
  scene.add(tierra.root, arboles.root, hierba.mesh, islas.root, techo.root);

  // --- The kingdom's six insignias, round the gas dragon's head, and its two final bosses (jefes-escena.ts). ---
  const cortejo = new CortejoVista("reino", 0.18, CORTEJO_NUBES);
  const JEFES = jefesDe("reino");
  function llano(x: number, z: number): boolean {
    return malla.suelo(x, z) !== undefined && agua(x, z) === undefined && troncos.cima(x, z) === undefined;
  }
  const jefes = new JefesEscena({
    jefes: JEFES,
    sitio: (i) => ({ x: JEFES_NUBES.x + i * JEFES_NUBES.aparte, z: JEFES_NUBES.z, yaw: Math.atan2(LLEGADA.x - JEFES_NUBES.x, LLEGADA.z - JEFES_NUBES.z) }),
    libre: llano,
    suelo: (x, z) => malla.suelo(x, z) ?? 0,
    say: (tx, s) => o.say(tx, s),
    bestia: (j) => {
      const b = new Wendigo(j.alto.liberada / WENDIGO.altoM.value, undefined, () => ({ x: 0, z: 0, rumbo: 0 }), { vueloM: 0, zancadaS: ZANCADA_HEROE_S }, j.sexo === "mujer" ? CUERPO_NUBES_ELLA : CUERPO_NUBES_EL);
      b.quieta = b.enTierra = true;
      return b;
    },
  });
  // --- Its masters, one per kind, by the home of their own nearest the arrival (maestros-escena.ts). ---
  const maestros = new MaestrosEscena({
    maestros: MAESTROS_NUBES,
    hogar: (id) => {
      const s = FAUNA_NUBES.find((q) => q.id === id)?.sitios.reduce((a, b) => (Math.hypot(b.x - LLEGADA.x, b.z - LLEGADA.z) < Math.hypot(a.x - LLEGADA.x, a.z - LLEGADA.z) ? b : a));
      return s && { x: s.x, z: s.z, lejos: Math.min(s.r + 4, 26) };
    },
    // (Level ground, as they stand there all day.)
    libre: (x, z) => llano(x, z) && [[2, 0], [-2, 0], [0, 2], [0, -2]].every(([i, j]) => Math.abs((malla.suelo(x + i!, z + j!) ?? 999) - malla.suelo(x, z)!) < 0.9),
    suelo: (x, z) => malla.suelo(x, z) ?? 0,
    say: (tx, s) => o.say(tx, s),
    ...(o.aula ? { aula: o.aula } : {}),
  });
  scene.add(cortejo.root, jefes.root, maestros.root);

  const avatar = { g: new THREE.Group(), f: figuraJugadora(0.94) };
  avatar.g.add(avatar.f.root);
  scene.add(avatar.g);

  /** What she is over: an island, the land, or nothing (also under either of them). */
  type Bajo = { readonly que: "isla"; readonly isla: IslaVista } | { readonly que: "tierra"; readonly y: number } | { readonly que: "nada"; readonly techo?: number };
  function bajo(x: number, z: number): Bajo {
    const isla = islas.en(x, z);
    if (isla) return { que: "isla", isla };
    const g = malla.suelo(x, z);
    if (g === undefined) return { que: "nada" };
    const v = vientre(x, z);
    return paseo.y + 1.7 < v ? { que: "nada", techo: v } : { que: "tierra", y: g };
  }
  // --- The terminal on its own island, its vehicles and the tourists (turismo-abierto.ts). ---
  const turismo = new TurismoAbierto(TURISMO.nubes, (x, z) => malla.suelo(x, z) ?? MAR_DE_NUBES_Y, { tonos: { claro: 0xf6f4ff, madera: 0xc79a62, vidrio: 0xa9c8ec, piedra: 0xdcd6e6 }, paradas: paradasNubes(NODOS, giroDe) });
  scene.add(turismo.root);
  const vacio = (): number | undefined => (paseo.volando ? MAR_DE_NUBES_Y : undefined);
  function suelo(x: number, z: number): number | undefined {
    const b = bajo(x, z);
    if (b.que === "nada") return vacio();
    if (b.que === "tierra") {
      const c = troncos.cima(x, z);
      return c === undefined || c < b.y ? b.y : paseo.y > c - 0.5 ? c : undefined;
    }
    const n = b.isla.nodo;
    const p = b.isla.dentro(x, z);
    const enAgua = enLago(b.isla, p) && paseo.y - n.y > -3;
    // (Swimming her feet are under the sheet of the lake.)
    // (And so is the shore she climbs out on.)
    const pies = enAgua || (paseo.nada && !paseo.volando) ? Math.max(paseo.y - n.y, b.isla.lago.y + (enAgua ? 0.2 : SALIR_AGUA_M)) : paseo.y - n.y;
    const s = b.isla.solidos.suelo(p.x, p.z, pies, paseo.volando ? 0.05 : 0.6);
    if (s === "pared") return undefined;
    if (paseo.y - n.y > -3) {
      // (The model's lake is a sheet: under it, its bed. And its ground is another: never through a seam, to the hollow inside its rock.)
      if ((s ?? -9) < Math.max(0.6, b.isla.lago.y + 0.15) && enAgua) return n.y + b.isla.lago.y - 2.4;
      if ((s ?? -9) < -3 && Math.hypot(p.x / b.isla.tierra.rx, p.z / b.isla.tierra.rz) < 1) return n.y;
    }
    // (On foot no one steps off into the void, nor onto the rock that hangs under the edge.)
    if (!paseo.volando && s !== undefined && s < -3 && paseo.y - n.y > -3) return undefined;
    return s === undefined ? vacio() : n.y + s;
  }
  const enLago = ({ lago: l }: IslaVista, p: { readonly x: number; readonly z: number }): boolean => enElLago(l, p) < 0.94;
  function aguaEn(x: number, z: number): number | undefined {
    const b = bajo(x, z);
    if (b.que === "tierra") return agua(x, z, b.y);
    if (b.que === "nada") return undefined;
    const { nodo: n, lago: l } = b.isla;
    const p = b.isla.dentro(x, z);
    return enLago(b.isla, p) && paseo.y > n.y - 5 ? n.y + l.y : undefined;
  }
  const paseo: PaseoNubes = new PaseoNubes(
    o.camera,
    turismo.sobre({
      suelo,
      agua: aguaEn,
      // Only the lagoon is deep enough to go under.
      buceo: (x, z) => islas.en(x, z) === undefined && aguaEn(x, z) !== undefined && orilla(x, z) < 1,
      techo(x, z) {
        const b = bajo(x, z);
        if (b.que === "nada") return b.techo;
        if (b.que === "tierra") return undefined;
        const p = b.isla.dentro(x, z);
        const t = b.isla.solidos.techo(p.x, p.z, paseo.y - b.isla.nodo.y);
        return t === undefined ? undefined : b.isla.nodo.y + t;
      },
      // (Behind her there may be a wall or the void: the camera only minds the ground.)
      sueloCamara(x, z) {
        const b = bajo(x, z);
        return b.que === "tierra" ? b.y : undefined;
      },
    }, () => paseo),
    avatar,
  );
  const mirando = (x: number, z: number, a: { readonly x: number; readonly z: number }): number => Math.atan2(-(a.x - x), -(a.z - z));
  /** On her feet at a point, from just over `y`. */
  function poner(x: number, z: number, y: number, yaw: number, pitch = 0): void {
    paseo.y = y;
    paseo.volando = false;
    paseo.poner(x, z, yaw);
    paseo.pitch = pitch;
    antes = { x, z };
  }

  // --- Its buildings from inside (nubes-interior.ts). ---
  const interiores = new InterioresNubes(islas, {
    say: o.say,
    poner: (x, z, y, a) => {
      alfombras.baja();
      poner(x, z, y, mirando(x, z, a));
    },
    recolocar: (zona) => gente.recolocar(zona),
  });
  scene.add(interiores.root);

  // --- Its carpets, from island to island and to the prairie (nubes-alfombras.ts). ---
  const lista = (id: string): boolean => islas.islas.find((w) => w.nodo.id === id)?.lista ?? true;
  const alfombras: AlfombrasNubes = new AlfombrasNubes({
    root: o.root,
    suelo: (x, z) => malla.suelo(x, z),
    say: o.say,
    /** (Its ground is its rooms' garden while a building is open.) */
    hay: (id) => interiores.abierto?.nodo.id !== id && lista(id),
    lista,
    sale: () => {
      siguiendo.parar();
      interiores.cierra();
    },
    llega: (p) => poner(p.x, p.z, p.y + 0.3, Math.atan2(p.sale.x, p.sale.z)),
  });
  scene.add(alfombras.root);

  // An island that puts its model on while she is there: if a wall has come up round her, onto what is over it.
  islas.alVestir = (w) => {
    if (islas.en(paseo.x, paseo.z) !== w || paseo.y < w.nodo.y - 5) return;
    const p = w.dentro(paseo.x, paseo.z);
    if (w.solidos.suelo(p.x, p.z, paseo.y - w.nodo.y) !== "pared") return;
    const t = w.solidos.tramos(p.x, p.z);
    paseo.y = w.nodo.y + t[t.length - 1]! + 0.05;
  };

  const bajoAgua = new BajoAgua(260, new THREE.Color(0x3fb4b0), new THREE.Color(0x0f5a72), true);
  scene.add(bajoAgua.root);

  // --- Its limit, the same electric storm that closes the kingdom (protecciones.ts). ---
  const tormenta = new ProteccionEscena("nubes", scene, (x, z) => suelo(x, z) ?? MAR_DE_NUBES_Y, Math.min(2, window.devicePixelRatio || 1), (tx, s) => o.say(tx, s));
  let antes = { x: 0, z: 0 };
  function barrera(dt: number): void {
    const p = { x: paseo.x, y: paseo.y, z: paseo.z };
    tormenta.frame(dt, p);
    // (In a friendly duel she is where it has her.)
    if (paseo.ajeno) return;
    const q = tormenta.empujar(p, dt);
    paseo.x = q.x;
    paseo.z = q.z;
    if (paseo.volando && q.y < paseo.y) paseo.y = q.y;
    tormenta.mecer(o.camera, paseo.yaw);
  }

  const SITIOS: readonly Sitio[] = [
    { id: "llegada", label: "La pradera (llegada)", desc: "Entre la meseta y la laguna, en medio del territorio", ...LLEGADA, r: 30, cat: "Hábitats" },
    ...HABITATS_NUBES.map((h) => ({ id: h.id, label: h.nombre, desc: h.desc, x: h.x, z: h.z, r: h.r * 0.5, cat: "Hábitats" })),
    ...NODOS.map((n) => ({ id: n.id, label: n.nombre, desc: n.desc, x: n.x, z: n.z, r: 100, cat: "Edificios" })),
    { id: "mini-colosal", label: "El mini que va bajo la isla colosal", desc: "La manta de gas mayor, bajo la roca de todo el territorio", x: MANTA_COLOSAL.x, z: MANTA_COLOSAL.z, r: 120, cat: "Comandantes" },
    ...insigniasDe("reino").map((i) => ({ id: i.id, label: nombreEnMapa(i), desc: descEnMapa(i, "la cabeza del dragón de gas"), x: 0, z: 0, r: 1, cat: "Personajes" })),
    ...jefes.sitios(),
    ...maestros.sitios(),
    { id: "mini-gas", label: "Un mini Comandante del Gas", desc: "La manta que sostiene la isla del Huerto solar; cada isla tiene la suya", x: NODOS[3]!.x, z: NODOS[3]!.z, r: 60, cat: "Comandantes" },
  ];

  /** In the air at a point, looking at another: she goes down with X and stays where she touches. */
  function volarA(x: number, y: number, z: number, a: { readonly x: number; readonly y: number; readonly z: number }): void {
    paseo.despegar();
    paseo.prestada = true;
    [paseo.x, paseo.y, paseo.z] = [x, y, z];
    paseo.yaw = mirando(x, z, a);
    paseo.pitch = Math.atan2(a.y - y - 1.6, Math.hypot(a.x - x, a.z - z));
    antes = { x, z };
  }
  /** In the air before an island, as its plate shows it: the whole building over its lake. */
  function irIsla(w: IslaVista): void {
    const n = w.nodo;
    const q = w.fuera(w.lago.x > 0 ? 24 : -24, w.r * 1.55);
    volarA(q.x, n.y + 24, q.z, { x: n.x, y: n.y + 38, z: n.z });
  }
  /** Free ground near a point of the land. */
  function junto(x: number, z: number, a: { readonly x: number; readonly z: number }): void {
    for (let k = 0; k < 60; k++) {
      const [q, r] = [k * 2.4, k * 2.2];
      const [px, pz] = [x + Math.cos(q) * r, z + Math.sin(q) * r];
      const g = malla.suelo(px, pz);
      if (g === undefined || agua(px, pz, g) !== undefined || troncos.cima(px, pz) !== undefined) continue;
      // (Level enough to stand and look about.)
      if (k < 50 && [[4, 0], [-4, 0], [0, 4], [0, -4]].some(([i, j]) => Math.abs((malla.suelo(px + i!, pz + j!) ?? 999) - g) > 1.4)) continue;
      return poner(px, pz, g + 1, mirando(px, pz, a));
    }
  }
  junto(LLEGADA.x, LLEGADA.z, { x: 130, z: -520 });

  function seguir(id: string): void {
    const a = fauna.lista().find((q) => q.id === id);
    if (a) siguiendo.empezar(`${a.nombreEspecie}: ${a.rol}`, () => fauna.posDe(id), { x: paseo.x, y: paseo.y, z: paseo.z });
  }
  /** By an animal (its id) or its kind's home (`hogar:<kind>`), on the ground, looking at it. */
  function irAnimal(id: string): void {
    const e = FAUNA_NUBES.find((q) => q.id === (id.startsWith("hogar:") ? id.slice(6) : id.split(":")[0]));
    const p = fauna.posDe(id) ?? fauna.posDe(`${e?.id}:0:0`);
    if (!e || !p) return;
    siguiendo.parar();
    interiores.cancela();
    alfombras.baja();
    fauna.tranquilo = id.startsWith("hogar:") ? `${e.id}:0:0` : id;
    // (Near, but not so near that it has to warn her.)
    const d = Math.max(Math.min(6, 1.5 + e.verM * 0.022), TRATOS_NUBES[e.id]!.avisoM * 2 + 0.8);
    // (From a side with nothing in between, and not in the water.)
    const lado = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6).find((a) => {
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const g = malla.suelo(p.x + c * d, p.z + s * d);
      return g !== undefined && agua(p.x + c * d, p.z + s * d, g) === undefined && [0.25, 0.5, 0.75, 1].every((k) => troncos.cima(p.x + c * d * k, p.z + s * d * k) === undefined);
    });
    const [x, z] = [p.x + Math.cos(lado ?? 0) * d, p.z + Math.sin(lado ?? 0) * d];
    // (Those of the air, flying beside them; and they are followed at once, or they are gone in two seconds.)
    if (e.medio === "aire") {
      volarA(x, Math.max(p.y - 1, (malla.suelo(x, z) ?? p.y) + 1), z, p);
      seguir(fauna.tranquilo);
    }
    else if (lado === undefined) junto(x, z, p);
    else poner(x, z, malla.suelo(x, z)! + 1, mirando(x, z, p));
    paseo.pitch = Math.atan2(p.y + 0.4 - (paseo.y + 1.6), Math.hypot(p.x - paseo.x, p.z - paseo.z));
  }

  /** Before someone, in the field; on an island, in the air over its plaza (who is where there is known on coming near). */
  function irPersona(p: { readonly vuela: boolean; readonly x: number; readonly y: number; readonly z: number }): void {
    // (On their carpet: beside them in the air.)
    if (p.vuela) return volarA(p.x + 7, p.y + 1, p.z + 4, p);
    const w = islas.en(p.x, p.z);
    if (w?.abierta) {
      // In its rooms: on the first side of them where she fits.
      const lado = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ x: p.x + 1.7 * Math.sin(i * 0.785), z: p.z + 1.7 * Math.cos(i * 0.785) })).find((q) => {
        const l = w.dentro(q.x, q.z);
        const s = w.solidos.suelo(l.x, l.z, p.y - w.nodo.y);
        return typeof s === "number" && Math.abs(w.nodo.y + s - p.y) < 0.5;
      }) ?? p;
      return poner(lado.x, lado.z, p.y + 0.3, mirando(lado.x, lado.z, p));
    }
    if (!w) return junto(p.x + 2.6, p.z + 1, p);
    const q = w.fuera(0, w.tierra.rz * 1.15);
    volarA(q.x, w.nodo.y + 9, q.z, { x: w.nodo.x, y: w.nodo.y, z: w.nodo.z });
  }

  let t = 0;
  return {
    scene,
    frame(dt: number, m: Mando) {
      t += dt;
      RELOJ.value = t;
      // Following one from the Fauna window: at the same distance, until she moves.
      const movida = m.forward !== 0 || m.right !== 0 || paseo.ajeno;
      if (movida) fauna.tranquilo = undefined;
      const sigo = siguiendo.frame(dt, movida, { x: paseo.x, y: paseo.y, z: paseo.z });
      // (Not into a trunk or a rock: she waits, and goes on once it has passed.)
      if (sigo?.en && (paseo.volando || suelo(sigo.en.x, sigo.en.z) !== undefined)) {
        paseo.x = sigo.en.x;
        paseo.z = sigo.en.z;
        if (paseo.volando) paseo.y = Math.max(sigo.en.y, (malla.suelo(paseo.x, paseo.z) ?? -Infinity) + 1);
      }
      alfombras.lleva(dt, paseo);
      paseo.frame(dt, alfombras.viaja ? { ...m, forward: 0, right: 0 } : m);
      alfombras.frame(dt, t, paseo);
      fauna.frame(dt, { x: paseo.x, y: paseo.y, z: paseo.z, nada: paseo.nada, volando: paseo.volando }, o.seDefiende?.() ?? false, jefes.guarda(paseo));
      jefes.frame(dt, { x: paseo.x, z: paseo.z, y: paseo.y }, fauna.amenaza);
      const cabeza = cabezaVuelo(t, MEDIDAS.mantas.dragon.hastaX);
      cortejo.update(t, cabezaNivelada(cabeza.en, cabeza.rumbo));
      gente.pasa(dt, o.camera.position);
      turismo.frame(dt, o.camera.position);
      maestros.frame(dt, t, gente.hora, { x: paseo.x, z: paseo.z });
      // (Whatever left her with nothing under her: she flies.)
      if (!paseo.volando && paseo.derribada <= 0 && !paseo.bucea && bajo(paseo.x, paseo.z).que === "nada" && turismo.pisa(paseo.x, paseo.z, paseo) === undefined) {
        paseo.despegar();
        paseo.prestada = true;
      }
      if (!alfombras.viaja) barrera(dt);
      interiores.frame(t, paseo);
      const c = o.camera.position;
      const w = aguaEn(c.x, c.z);
      const sumergida = bajoAgua.frame(t, c, paseo.bucea && w !== undefined ? w - c.y : 0, 1);
      niebla.color.copy(sumergida ? bajoAgua.color : AIRE);
      niebla.density = sumergida ? bajoAgua.densidad * 2 : DENSIDAD;
      scene.background = sumergida ? bajoAgua.color : null;
      techo.root.visible = !sumergida;
      techo.update(c);
      arboles.update(c);
      const g = malla.suelo(c.x, c.z);
      hierba.update(c.x, c.z, g === undefined ? undefined : c.y - g);
    },
    linea() {
      const isla = islas.en(paseo.x, paseo.z);
      const donde = interiores.linea(paseo) ?? (isla ? `${paseo.y < isla.nodo.y - 20 ? "Bajo la isla: " : ""}${isla.nodo.nombre}` : malla.suelo(paseo.x, paseo.z) === undefined ? "Cielo abierto" : bajo(paseo.x, paseo.z).que === "nada" ? "Bajo el territorio" : HABITATS_NUBES.find((h) => h.id === habitatEn(paseo.x, paseo.z))!.nombre);
      return `Las nubes · ${donde}${paseo.bucea ? " · buceando" : paseo.nada ? " · nadando" : alfombras.viaja ? " · en alfombra" : paseo.volando ? " · volando" : ""}${fauna.aviso ? `\n⚠ ${fauna.aviso}` : ""}`;
    },
    sitios: () => [...SITIOS, ...turismo.sitios(), ...interiores.sitios(), ...alfombras.sitios(), { id: "comandante", label: "El Comandante del Gas, colosal", desc: "El guardián de las nubes: un dragón de gas que da vueltas sobre las diez islas; se llega volando", x: enVuelo(t).x, z: enVuelo(t).z, r: 200, cat: "Comandantes" },
      ...gente.lista().map((p) => ({ id: `persona:${p.nombre}`, label: nombreHumano(p.nombre), desc: `Ahora ${p.que}`, x: p.x, z: p.z, r: 2, cat: "Personajes" }))],
    ir(id: string) {
      siguiendo.parar();
      if (interiores.ir(id)) return;
      const dentro = id.startsWith("persona:") ? interiores.abierto : undefined;
      if (dentro) interiores.cancela();
      else interiores.cierra();
      if (alfombras.ir(id)) return;
      alfombras.baja();
      const parada = turismo.ante(id);
      if (parada) return poner(parada.x, parada.z, parada.y + 0.3, mirando(parada.x, parada.z, parada.mira));
      const isla = islas.islas.find((w) => w.nodo.id === id);
      if (isla) return irIsla(isla);
      const persona = id.startsWith("persona:") ? gente.lista().find((q) => q.nombre === id.slice(8)) : undefined;
      if (persona) return irPersona(persona);
      if (id === "comandante") {
        // From the inside of its turn, a little ahead: its whole length, from its head to its veils.
        const [c, v] = [enVuelo(t, -25), enVuelo(t, 60)];
        return volarA(v.x * 0.12, c.y - 60, v.z * 0.12, { x: c.x, y: c.y + 20, z: c.z });
      }
      if (id === "mini-colosal") return volarA(-560, MANTA_COLOSAL.y - 40, 330, { x: 0, y: MANTA_COLOSAL.y + 60, z: 0 });
      const jefe = jefes.anteEl(id);
      if (jefe) return poner(jefe.x, jefe.z, (malla.suelo(jefe.x, jefe.z) ?? 0) + 1, jefe.yaw);
      const maestro = maestros.anteEl(id);
      if (maestro) return poner(maestro.x, maestro.z, (malla.suelo(maestro.x, maestro.z) ?? 0) + 1, maestro.yaw);
      const insignia = insigniaPorId(id);
      const en = insignia && cortejo.en(id);
      if (en) {
        // From before it and a little under, at twice its size.
        const r = Math.max(30, cortejo.largoDe(id) * 1.6);
        o.say(`${insignia.nombre}, insignia del reino, junto a la cabeza del dragón de gas`, 4);
        return volarA(en.x * (1 - r / Math.hypot(en.x, en.z)), en.y - r * 0.25, en.z * (1 - r / Math.hypot(en.x, en.z)), en);
      }
      if (id === "mini-gas") {
        const n = NODOS[3]!;
        return volarA(n.x - 215, n.y - 62, n.z - 110, { x: n.x, y: n.y - 15, z: n.z });
      }
      if (id === "llegada") return junto(LLEGADA.x, LLEGADA.z, { x: 130, z: -520 });
      const h = HABITATS_NUBES.find((q) => q.id === id);
      if (h) junto(h.x, h.z, h.id === "meseta" ? { x: 130, z: -700 } : { x: 0, z: 0 });
    },
    seres: () => [...fauna.seres(), ...gente.seres(), ...maestros.seres(), ...jefes.seres()],
    siguiendo: () => siguiendo.activo,
    vistaFauna: (): VistaFauna => ({
      titulo: "Las nubes: los insectos prehistóricos y sus hogares",
      radio: LIMITE_NUBES.radioCalma,
      fondo: (x, z) => {
        const g = malla.suelo(x, z);
        if (g === undefined) return "#cfe2f4";
        return agua(x, z, g) !== undefined ? "#3f9cc4" : { bosque: "#3f6b2c", pradera: "#a5b548", humedal: "#6f9a4a", farallones: "#8a8688", meseta: "#9aa06a" }[habitatEn(x, z)];
      },
      hogares: () => fauna.hogares(),
      animales: () => fauna.lista(),
      ella: () => ({ x: paseo.x, z: paseo.z }),
      ir: irAnimal,
      seguir: (id) => {
        irAnimal(id);
        seguir(id);
      },
    }),
    aqui: () => (alfombras.viaja ? undefined : interiores.aqui(paseo) ?? (paseo.volando ? undefined : alfombras.aqui(paseo) ?? jefes.aqui(paseo) ?? maestros.aqui(paseo, gente.hora))),
    retar: { fauna, ahora: () => !alfombras.viaja && !interiores.abierto },
    ocupada: () => alfombras.ventana,
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    paseo,
    // Live checks (dev / ?prueba).
    prueba: { camara: o.camera, interiores, alfombras, gente, jefes, maestros, cortejo, fauna, islas, malla, turismo, volarA, poner, reloj: (s: number) => void (t = s) },
  };
}
