import * as THREE from "three";
import { BajoAgua } from "./adapters/three/bajo-agua";
import { ComandanteTierra } from "./adapters/three/earth-medium-comandante";
import { TiranosaurioColosal } from "./adapters/three/tiranosaurio-colosal";
import { cieloTierra } from "./adapters/three/earth-medium-cielo";
import { creceTierra, formasTierra } from "./adapters/three/earth-medium-flora";
import { islasTierra, salasTierra } from "./adapters/three/earth-medium-islas";
import { CALIMA_TIERRA, DENSIDAD_TIERRA, terrenoTierra } from "./adapters/three/earth-medium-terreno";
import { TransporteAbierto } from "./adapters/three/transporte-abierto";
import { TuristasVista } from "./adapters/three/turistas-vista";
import { Turistas } from "@modules/transporte/application/turistas";
import { HORARIO, TURISTAS_TIERRA } from "@modules/earth-medium/application/transporte";
import { figuraJugadora } from "./adapters/three/jugadora";
import { Hierba, flora } from "./adapters/three/nubes-abierto-flora";
import { SALAS_SUBE_M, enElLago, type IslaVista } from "./adapters/three/nubes-abierto-islas";
import { RELOJ, SOL } from "./adapters/three/nubes-abierto-luz";
import { ProteccionEscena } from "./adapters/three/proteccion-escena";
import { CortejoVista } from "./adapters/three/cortejo-vista";
import { Paseo, SALIR_AGUA_M, type EscenaPropia, type Mando, type Sitio, type VistaFauna } from "./escena-propia";
import { FaunaTierra } from "./earth-medium-fauna";
import { MaestrosEscena, type AulaMaestros } from "./maestros-escena";
import { GenteEscena, type EdificioAbierto } from "./gente-escena";
import type { HaceGente } from "./gente-propia";
import { InterioresNubes } from "./nubes-interior";
import { JefesEscena } from "./jefes-escena";
import { BESTIAS, Wendigo } from "./adapters/three/wendigo";
import { AlfombrasNubes } from "./nubes-alfombras";
import type { Golpe } from "@modules/fauna/application/tratos-humano";
import { morfologia } from "@modules/fauna/data/morfologia";
import { FAUNA_TIERRA, FUERA_TIERRA, TRATOS_TIERRA } from "@modules/earth-medium/data/fauna";
import { MAESTROS_TIERRA } from "@modules/maestros/data/earth-medium";
import { LIMITE_EARTH_MEDIUM } from "@modules/protecciones/data/protecciones";
import { Seguimiento } from "@modules/tasks/application/seguir";
import { jefesDe } from "@modules/jefes/data/jefes";
import { WENDIGO } from "@modules/sanctuary-one/data/wendigo";
import { ZANCADA_HEROE_S } from "@modules/sanctuary-one/domain/wendigo";
import { HUMANOS } from "@modules/personajes/data/humanos";
import { CORTEJO_TIERRA, centroTierra } from "@modules/earth-medium/data/cortejo";
import { COMANDANTE_TIERRA, HABITATS_TIERRA, ISLA_TIERRA, LLEGADA_TIERRA, LOMAS, MIRA_COMANDANTE, NODOS_TIERRA, puestoJefeTierra } from "@modules/earth-medium/data/earth-medium";
import { GENTE_DENTRO, INTERIORES_TIERRA, PUERTA_TIERRA, PUESTOS_TIERRA } from "@modules/earth-medium/data/interiores";
import { giroDe } from "@modules/nubes-abierto/data/nubes-abierto";
import { caminoSalas, type PuestoSala } from "@modules/nubes-abierto/domain/interiores";
import { SUBE_TIERRA, paradasTierra } from "@modules/earth-medium/application/alfombras";
import { GUARDIAN_TIERRA } from "@modules/earth-medium/application/personajes";
import { CORROS_TIERRA, pisaTierra } from "@modules/earth-medium/application/gente";
import { TRONCO_TIERRA, plantadoTierra } from "@modules/earth-medium/domain/plantado";
import { enPilar } from "@modules/earth-medium/application/habita";
import { agua, altura, hacia, habitatEn } from "@modules/earth-medium/domain/terreno";
import { descEnMapa, insigniaPorId, insigniasDe, nombreEnMapa } from "@modules/insignias/data/insignias";
import { Troncos } from "@modules/nubes-abierto/domain/plantado";

/**
 * EARTH MEDIO EN MUNDO ABIERTO (docs/design/earth-medium.md; Berón 2027-01-02, la carpeta Santuario-de-la-tierra): el santuario de tierra de
 * nivel medio, que sustituye a la selva amazónica. En el centro, la naturaleza de Hell Creek en el Cretácico tardío; en el
 * perímetro, once islas de tierra sostenidas por árboles, una por edificio, con la fauna pasando por debajo; y alrededor, la niebla.
 */
const AIRE = new THREE.Color(CALIMA_TIERRA);
/** Looking from where she arrives: to the herd of Triceratops, and the lagoon beyond the river. */
const MIRA_LLEGADA = { x: 210, z: 176 } as const;
/** Over this much under an island's ground one is on it, and not on the land below, m. */
const EN_ISLA_M = 14;
/** The highest rim of a pool over its water, m. */
const RIM_M = 1.05;

export function crearEarthMedium(o: { readonly camera: THREE.PerspectiveCamera; say(t: string, s?: number): void; golpe?(g: Golpe): void; seDefiende?(): boolean; readonly aula?: AulaMaestros; readonly root: HTMLElement }): EscenaPropia & { readonly prueba: unknown } {
  const scene = new THREE.Scene();
  const niebla = new THREE.FogExp2(AIRE.getHex(), DENSIDAD_TIERRA);
  scene.fog = niebla;
  const sol = new THREE.DirectionalLight(0xfff0d2, 2.7);
  sol.position.copy(SOL).multiplyScalar(1000);
  scene.add(new THREE.HemisphereLight(0xd6e6f2, 0x8f8f68, 1.5), sol);

  const terreno = terrenoTierra();
  const { malla } = terreno;
  const plantas = plantadoTierra((x, z) => malla.suelo(x, z) ?? altura(x, z));
  for (const p of plantas) if (TRONCO_TIERRA[p.porte] && p.porte !== "roca" && p.porte !== "lejana") terreno.sombrea(p.x, p.z, p.t * (p.porte === "conifera" ? 0.2 : 0.38), 0.4);
  const islas = islasTierra();
  for (const { nodo } of islas.islas) terreno.sombrea(nodo.x - 24, nodo.z - 20, ISLA_TIERRA.rx * 1.25, 0.5);
  // --- Who comes and goes: the terminal's craft, the bus, the ambulance and the fire engine (application/transporte.ts). ---
  const transporte = new TransporteAbierto(HORARIO);
  const turistas = new TuristasVista(new Turistas(TURISTAS_TIERRA));
  const troncos = new Troncos(plantas, TRONCO_TIERRA);
  const arboles = flora(plantas, formasTierra());
  const hierba = new Hierba(malla, creceTierra);
  const cielo = cieloTierra((x, z) => malla.suelo(x, z));
  scene.add(terreno.root, arboles.root, hierba.mesh, islas.root, transporte.root, turistas.root, cielo);

  /** The building she is in: its people's spots, in the world. */
  let edificio: EdificioAbierto | undefined;
  const abierto = (w: IslaVista): EdificioAbierto => {
    const id = w.nodo.id;
    const sitio = /^(Residencias|Gestión)/.test(w.nodo.nombre) ? `${id === "residencias" ? "las" : "la"} ${w.nodo.nombre}` : `el ${w.nodo.nombre}`;
    return {
      zona: id,
      puestos: PUESTOS_TIERRA[id]!.slice(0, GENTE_DENTRO).map((p) => ({ zona: id, sitio, ...w.fuera(p.x, p.z), y: w.nodo.y + SALAS_SUBE_M + p.y, yaw: giroDe(w.nodo) + (p.a * Math.PI) / 180, hace: p.hace as HaceGente, dentro: p })),
      ruta: (de, a) => caminoSalas(INTERIORES_TIERRA[id]!, de?.dentro as PuestoSala | undefined, a?.dentro as PuestoSala | undefined).map((q) => ({ ...w.fuera(q.x, q.z), y: w.nodo.y + SALAS_SUBE_M + q.y })),
    };
  };
  // --- Its people: every human we have (reglas.md §6.6), in its clearings and on its plazas. ---
  const gente = new GenteEscena({
    quienes: HUMANOS,
    corros: CORROS_TIERRA,
    // (On the drawn ground, so that their feet are on it.)
    pisa: (x, z, c) => (c.y !== undefined ? pisaTierra(x, z, c) : pisaTierra(x, z, c) === undefined ? undefined : malla.suelo(x, z)),
    llega: LLEGADA_TIERRA,
    dentro: () => edificio,
  });
  // --- Its animals, those of Hell Creek (modules/earth-medium/data/fauna.ts), and their masters, one per kind, by the home of their own nearest the arrival. ---
  const seco = (x: number, z: number): boolean => troncos.cima(x, z) === undefined;
  const fauna = new FaunaTierra(malla, seco, {
    say: o.say,
    golpe: (g) => {
      if (g.dano.severidad > 0) paseo.derribar(2 + 3 * g.dano.severidad);
      o.golpe?.(g);
    },
  });
  const siguiendo = new Seguimiento();
  const lejosDe = (p: { readonly x: number; readonly z: number }): number => Math.hypot(p.x - LLEGADA_TIERRA.x, p.z - LLEGADA_TIERRA.z);
  const maestros = new MaestrosEscena({
    maestros: MAESTROS_TIERRA,
    hogar: (id) => {
      const s = FAUNA_TIERRA.find((q) => q.id === id)?.sitios.reduce((a, b) => (lejosDe(b) < lejosDe(a) ? b : a));
      return s && { x: s.x, z: s.z, lejos: s.r + 5 };
    },
    libre: (x, z) => {
      const g = malla.suelo(x, z);
      return g !== undefined && seco(x, z) && agua(x, z, g) === undefined && [[2, 0], [-2, 0], [0, 2], [0, -2]].every(([i, j]) => Math.abs((malla.suelo(x + i!, z + j!) ?? 999) - g) < 0.9);
    },
    suelo: (x, z) => malla.suelo(x, z) ?? 0,
    say: (tx, s) => o.say(tx, s),
    ...(o.aula ? { aula: o.aula } : {}),
  });
  // --- The six insignias of the Amazon, whose place it takes, in a ring over the middle. ---
  const cortejo = new CortejoVista("selva", 0.18, CORTEJO_TIERRA);
  // --- The colossal Commander of Earth, and before it the two final bosses (jefes-escena.ts). ---
  const comandante = new ComandanteTierra();
  const jefes = new JefesEscena({
    jefes: jefesDe("earth-medium"),
    sitio: puestoJefeTierra,
    libre: (x, z) => malla.suelo(x, z) !== undefined && seco(x, z),
    suelo: (x, z) => malla.suelo(x, z) ?? 0,
    say: (tx, s) => o.say(tx, s),
    bestia: (j) => {
      const b = new Wendigo(j.alto.liberada / WENDIGO.altoM.value, undefined, () => ({ x: 0, z: 0, rumbo: 0 }), { vueloM: 0, zancadaS: ZANCADA_HEROE_S }, BESTIAS[j.id]);
      b.quieta = b.enTierra = true;
      return b;
    },
  });
  scene.add(gente.root, cortejo.root, fauna.root, maestros.root, comandante.root, jefes.root);
  // --- Its guardian, past the fog (domain/guardian.ts). ---
  const tirano = new TiranosaurioColosal(AIRE);
  scene.add(tirano.root);
  void islas.listo.then(() => comandante.carga()).then(() => tirano.carga());

  const avatar = { g: new THREE.Group(), f: figuraJugadora(0.94) };
  avatar.g.add(avatar.f.root);
  scene.add(avatar.g);

  /** The island she is on (or over), if she is at its height. */
  function sobre(x: number, z: number): IslaVista | undefined {
    const w = islas.en(x, z);
    return w && paseo.y > w.nodo.y - EN_ISLA_M ? w : undefined;
  }
  /** The island whose ground is under her feet: not the one over her head. */
  const encima = (x: number, z: number): IslaVista | undefined => {
    const w = sobre(x, z);
    return w && paseo.y > w.nodo.y - 1.5 ? w : undefined;
  };
  const enLago = (w: IslaVista, p: { readonly x: number; readonly z: number }): boolean => enElLago(w.lago, p) < 0.94;
  function suelo(x: number, z: number): number | undefined {
    const g = malla.suelo(x, z);
    if (g === undefined) return undefined;
    if (!paseo.volando && transporte.choca(x, paseo.y, z, paseo)) return undefined;
    const w = islas.en(x, z);
    if (w) {
      const p = w.dentro(x, z);
      const arriba = paseo.y - w.nodo.y > -EN_ISLA_M;
      const enAgua = arriba && enLago(w, p);
      // (Swimming, her feet are under the sheet of the pool. By it she climbs its rim, into it and out of it.)
      const rel = paseo.y - w.nodo.y;
      const alBorde = arriba && !enAgua && w.lista && !paseo.volando && enElLago(w.lago, p) < 1.3 && rel > w.lago.y - 3;
      const pies = enAgua ? Math.max(rel, w.lago.y + 0.2) : alBorde ? Math.max(rel, w.lago.y + RIM_M) : rel;
      const s = w.solidos.suelo(p.x, p.z, pies, paseo.volando ? 0.05 : 0.6);
      if (s === "pared") return undefined;
      if (enAgua && (s ?? -9) < w.lago.y + 0.15) return w.nodo.y + w.lago.y - 2.4;
      if (alBorde && s !== undefined && s > rel + 0.4) return w.nodo.y + Math.min(s, paseo.nada ? w.lago.y + SALIR_AGUA_M - 0.05 : rel + 0.4);
      // (Never through a seam of its ground, to the hollow inside its earth.)
      if (paseo.y - w.nodo.y > -1.5 && (s ?? -9) < -3 && Math.hypot(p.x / w.tierra.rx, p.z / w.tierra.rz) < 1) return w.nodo.y;
      if (s !== undefined && (arriba ? s > -EN_ISLA_M : w.nodo.y + s > g)) return w.nodo.y + s;
      // (On foot no one steps off the edge: one goes down flying or by carpet.)
      if (arriba && !paseo.volando) return undefined;
    }
    const q = comandante.suelo(x, z, paseo.y, paseo.volando ? 0.05 : 0.6);
    if (q === "pared") return undefined;
    if (q !== undefined && q > g) return q;
    const c = troncos.cima(x, z);
    return c === undefined || c < g ? g : paseo.y > c - 0.5 ? c : undefined;
  }
  function aguaEn(x: number, z: number): number | undefined {
    const w = sobre(x, z);
    if (w && enLago(w, w.dentro(x, z))) return w.nodo.y + w.lago.y;
    return w && !paseo.volando ? undefined : agua(x, z, malla.suelo(x, z));
  }
  const paseo: Paseo = new Paseo(
    o.camera,
    {
      suelo,
      agua: aguaEn,
      // Only the great lagoon and its neighbours are deep enough to go under.
      buceo: (x, z) => {
        if (sobre(x, z)) return false;
        const g = malla.suelo(x, z);
        const w = agua(x, z, g);
        return w !== undefined && g !== undefined && w - g > 2;
      },
      techo(x, z) {
        const w = islas.en(x, z);
        if (!w) return comandante.techo(x, z, paseo.y);
        const p = w.dentro(x, z);
        const t = w.solidos.techo(p.x, p.z, paseo.y - w.nodo.y);
        return t === undefined ? undefined : w.nodo.y + t;
      },
      // (Only from over its ground: from below, the camera stays below with her.)
      sueloCamara: (x, z) => encima(x, z)?.nodo.y ?? malla.suelo(x, z),
    },
    avatar,
  );
  const mirando = (x: number, z: number, a: { readonly x: number; readonly z: number }): number => Math.atan2(-(a.x - x), -(a.z - z));
  function poner(x: number, z: number, y: number, yaw: number, pitch = 0): void {
    paseo.y = y;
    paseo.volando = false;
    paseo.poner(x, z, yaw);
    paseo.pitch = pitch;
  }
  /** Free ground near a point of the land, level enough to stand and look about. */
  function junto(x: number, z: number, a: { readonly x: number; readonly z: number }): void {
    for (let k = 0; k < 80; k++) {
      const [px, pz] = [x + Math.cos(k * 2.4) * k * 1.6, z + Math.sin(k * 2.4) * k * 1.6];
      const g = malla.suelo(px, pz);
      if (g === undefined || agua(px, pz, g) !== undefined || !seco(px, pz) || enPilar(px, pz, 2)) continue;
      if (k < 60 && [[4, 0], [-4, 0], [0, 4], [0, -4]].some(([i, j]) => Math.abs((malla.suelo(px + i!, pz + j!) ?? 999) - g) > 1.4)) continue;
      return poner(px, pz, g + 0.2, mirando(px, pz, a));
    }
  }
  /** In the air at a point, looking at another. */
  function volarA(x: number, y: number, z: number, a: { readonly x: number; readonly y: number; readonly z: number }): void {
    paseo.despegar();
    [paseo.x, paseo.y, paseo.z] = [x, y, z];
    paseo.yaw = mirando(x, z, a);
    paseo.pitch = Math.atan2(a.y - y - 1.6, Math.hypot(a.x - x, a.z - z));
  }

  // --- Its buildings from inside (nubes-interior.ts; docs/design/earth-medium.md «Los interiores»). ---
  const interiores = new InterioresNubes(
    islas,
    {
      say: o.say,
      poner: (x, z, y, a) => {
        alfombras.baja();
        poner(x, z, y, mirando(x, z, a));
      },
      recolocar: (zona) => {
        const w = interiores.abierto;
        edificio = w && abierto(w);
        gente.recolocarTodos(zona);
      },
    },
    { interiores: INTERIORES_TIERRA, puertas: PUERTA_TIERRA, salas: salasTierra },
  );
  scene.add(interiores.root);

  // --- Its carpets: a stop on each island and another on the plain. ---
  const alfombras: AlfombrasNubes = new AlfombrasNubes({
    root: o.root,
    suelo: (x, z) => malla.suelo(x, z),
    say: o.say,
    // (Its ground is its rooms' garden while a building is open.)
    hay: (id) => interiores.abierto?.nodo.id !== id,
    lista: () => true,
    sale: () => {
      siguiendo.parar();
      interiores.cierra();
    },
    llega: (p) => poner(p.x, p.z, p.y + 0.3, Math.atan2(p.sale.x, p.sale.z)),
    otras: { id: "earth-medium", nombre: "Earth medio", paradas: paradasTierra((x, z) => malla.suelo(x, z)), sube: SUBE_TIERRA },
  });
  scene.add(alfombras.root);

  // An island that puts its model on while she is there: if a wall has come up round her, onto what is over it.
  islas.alVestir = (w) => {
    if (islas.en(paseo.x, paseo.z) !== w || paseo.y < w.nodo.y - 5) return;
    const p = w.dentro(paseo.x, paseo.z);
    if (w.solidos.suelo(p.x, p.z, paseo.y - w.nodo.y) !== "pared") return;
    const ts = w.solidos.tramos(p.x, p.z);
    paseo.y = w.nodo.y + ts[ts.length - 1]! + 0.05;
  };

  // The same with the colossal commander: to its edge, before it, if she was where its body or the hollow under it is.
  comandante.alVestir = () => {
    const c = comandante.cima(paseo.x, paseo.z);
    if (c === undefined || paseo.y > c) return;
    const d = COMANDANTE_TIERRA.r + 8;
    const [x, z] = [COMANDANTE_TIERRA.x + Math.sin(MIRA_COMANDANTE) * d, COMANDANTE_TIERRA.z + Math.cos(MIRA_COMANDANTE) * d];
    poner(x, z, (malla.suelo(x, z) ?? 0) + 0.2, paseo.yaw);
  };

  const bajoAgua = new BajoAgua(260, new THREE.Color(0x5a9a86), new THREE.Color(0x1c4a48), true);
  scene.add(bajoAgua.root);

  // --- Its limit, the wall of fog (protecciones.ts). ---
  const muro = new ProteccionEscena("earth-medium", scene, (x, z) => malla.suelo(x, z) ?? 0, Math.min(2, window.devicePixelRatio || 1), (tx, s) => o.say(tx, s));
  function barrera(dt: number): void {
    const p = { x: paseo.x, y: paseo.y, z: paseo.z };
    muro.frame(dt, p);
    // (In a friendly duel she is where it has her.)
    if (paseo.ajeno) return;
    const e = muro.empujar(p, dt);
    paseo.x = e.x;
    paseo.z = e.z;
    if (paseo.volando && e.y < paseo.y) paseo.y = e.y;
    muro.mecer(o.camera, paseo.yaw);
  }

  const LLEGA: Sitio = { id: "llegada", label: "La llanura de helechos (llegada)", desc: "Junto al río, con la gran laguna y las lomas enfrente", ...LLEGADA_TIERRA, r: 24, cat: "Hábitats" };
  const SITIOS: readonly Sitio[] = [
    LLEGA,
    ...HABITATS_TIERRA.map((h) => ({ id: h.id, label: h.nombre, desc: h.desc, x: h.x, z: h.z, r: h.r * 0.5, cat: "Hábitats" })),
    ...NODOS_TIERRA.map((n) => ({ id: n.id, label: n.nombre, desc: n.desc, x: n.x, z: n.z, r: ISLA_TIERRA.rx, cat: "Edificios" })),
    ...NODOS_TIERRA.slice(0, 1).map((n) => ({ id: `bajo:${n.id}`, label: "Debajo de la isla del Maestro", desc: "Por donde pasa la fauna, entre los árboles que la sostienen", x: n.x, z: n.z, r: 40, cat: "Edificios" })),
    { id: GUARDIAN_TIERRA.especie, label: GUARDIAN_TIERRA.nombre, desc: "Da la vuelta al santuario a zancadas, por las colinas de fuera de la niebla; nunca entra. De la talla de los protectores: 3,6 km del morro a la cola", x: 0, z: 0, r: 1, cat: "Personajes" },
    { id: "comandante", label: "El Comandante de la Tierra, colosal", desc: "De pie en el norte del bosque, mirando al centro; ante él, los dos jefes finales", x: COMANDANTE_TIERRA.x, z: COMANDANTE_TIERRA.z, r: COMANDANTE_TIERRA.r, cat: "Comandantes" },
    ...jefes.sitios(),
    ...insigniasDe("selva").map((i) => ({ id: i.id, label: nombreEnMapa(i), desc: descEnMapa(i, "el centro del santuario"), x: 0, z: 0, r: 1, cat: "Personajes" })),
  ];
  junto(LLEGADA_TIERRA.x, LLEGADA_TIERRA.z, MIRA_LLEGADA);

  function seguir(id: string): void {
    const a = fauna.lista().find((q) => q.id === id);
    if (a) siguiendo.empezar(`${a.nombreEspecie}: ${a.rol}`, () => fauna.posDe(id), { x: paseo.x, y: paseo.y, z: paseo.z });
  }
  /** By an animal (its id) or its kind's home (`hogar:<kind>`), on the ground, looking at it: near, but not so near that it has to warn her. */
  function irAnimal(id: string): void {
    const e = FAUNA_TIERRA.find((q) => q.id === (id.startsWith("hogar:") ? id.slice(6) : id.split(":")[0]));
    const s = fauna.lista().find((q) => q.id === id) ?? fauna.lista().find((q) => q.especie === e?.id);
    const p = s && fauna.posDe(s.id);
    if (!e || !s || !p) return;
    siguiendo.parar();
    interiores.cancela();
    alfombras.baja();
    fauna.tranquilo = s.id;
    const largo = morfologia(e.id)!.largo.valor * FUERA_TIERRA;
    const d = Math.max(4 + largo * 0.85, TRATOS_TIERRA[e.id]!.avisoM * FUERA_TIERRA + largo * 0.5 + 0.8);
    // (From a side with nothing in between.)
    const lado = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).find((a) => {
      const [c, n] = [Math.cos(a), Math.sin(a)];
      const g = malla.suelo(p.x + c * d, p.z + n * d);
      return g !== undefined && agua(p.x + c * d, p.z + n * d, g) === undefined && Math.abs(g - p.y) < d * 0.25 && [0.25, 0.5, 0.75, 1].every((k) => seco(p.x + c * d * k, p.z + n * d * k) && !enPilar(p.x + c * d * k, p.z + n * d * k, 2));
    });
    const [x, z] = [p.x + Math.cos(lado ?? 0) * d, p.z + Math.sin(lado ?? 0) * d];
    if (lado === undefined) junto(x, z, p);
    else poner(x, z, malla.suelo(x, z)! + 0.2, mirando(x, z, p));
    paseo.pitch = Math.atan2(p.y + largo * 0.14 - (paseo.y + 1.6), Math.hypot(p.x - paseo.x, p.z - paseo.z));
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
      if (sigo?.en && (paseo.volando || suelo(sigo.en.x, sigo.en.z) !== undefined)) {
        paseo.x = sigo.en.x;
        paseo.z = sigo.en.z;
        if (paseo.volando) paseo.y = Math.max(sigo.en.y, (malla.suelo(paseo.x, paseo.z) ?? -Infinity) + 1);
      }
      alfombras.lleva(dt, paseo);
      paseo.frame(dt, alfombras.viaja ? { ...m, forward: 0, right: 0 } : m);
      alfombras.frame(dt, t, paseo);
      const abre = interiores.abierto;
      const salas = abre && { x: abre.nodo.x, z: abre.nodo.z, r: abre.r };
      transporte.frame(t, o.camera.position, salas);
      turistas.frame(dt, t, o.camera.position, salas);
      cortejo.update(t, centroTierra(t));
      tirano.update(t);
      gente.pasa(dt, o.camera.position);
      fauna.frame(dt, { x: paseo.x, y: paseo.y, z: paseo.z, nada: paseo.nada, volando: paseo.volando }, o.seDefiende?.() ?? false, jefes.guarda(paseo));
      jefes.frame(dt, { x: paseo.x, z: paseo.z, y: paseo.y }, fauna.amenaza);
      maestros.frame(dt, t, gente.horaAqui, { x: paseo.x, z: paseo.z });
      if (!alfombras.viaja) barrera(dt);
      interiores.frame(t, paseo);
      const c = o.camera.position;
      const w = agua(c.x, c.z, malla.suelo(c.x, c.z));
      const sumergida = bajoAgua.frame(t, c, paseo.bucea && w !== undefined ? w - c.y : 0, 1);
      niebla.color.copy(sumergida ? bajoAgua.color : AIRE);
      niebla.density = sumergida ? bajoAgua.densidad * 2 : DENSIDAD_TIERRA;
      scene.background = sumergida ? bajoAgua.color : null;
      cielo.visible = tirano.root.visible = !sumergida;
      arboles.update(c);
      const g = malla.suelo(c.x, c.z);
      hierba.update(c.x, c.z, g === undefined ? undefined : c.y - g);
    },
    linea() {
      const { x, z } = paseo;
      const isla = islas.en(x, z);
      const donde = interiores.linea(paseo) ?? (isla ? `${encima(x, z) ? "" : "Bajo la isla: "}${isla.nodo.nombre}` : hacia(x, z) > 1.02 ? "Fuera del borde, en la niebla" : HABITATS_TIERRA.find((h) => h.id === habitatEn(x, z))!.nombre);
      return `Earth medio · ${donde}${paseo.bucea ? " · buceando" : paseo.nada ? " · nadando" : alfombras.viaja ? " · en alfombra" : paseo.volando ? " · volando" : ""}${fauna.aviso ? `\n⚠ ${fauna.aviso}` : ""}`;
    },
    sitios: () => [...SITIOS, ...interiores.sitios(), ...alfombras.sitios(), ...maestros.sitios(), ...gente.sitios()],
    ir(id: string) {
      siguiendo.parar();
      if (interiores.ir(id)) return;
      // (To someone who may be in it: it stays open.)
      if (id.startsWith("persona:") && interiores.abierto) interiores.cancela();
      else interiores.cierra();
      if (alfombras.ir(id)) return;
      alfombras.baja();
      if (id === LLEGA.id) return junto(LLEGADA_TIERRA.x, LLEGADA_TIERRA.z, MIRA_LLEGADA);
      const isla = islas.islas.find((w) => w.nodo.id === id);
      if (isla) {
        // In the air before it, the whole building and the trees that hold it.
        // (From the first side where no crown is before her eyes.)
        const y = isla.nodo.y + 26;
        const q = [34, -34, 58, -58, 8].map((x) => isla.fuera(x, 165 - Math.abs(x) * 0.2)).find((v) => !plantas.some((a) => a.t > 15 && a.y + a.t > y - 12 && Math.hypot(a.x - v.x, a.z - v.z) < a.t * 0.35 + 4)) ?? isla.fuera(34, 165);
        return volarA(q.x, y, q.z, { x: isla.nodo.x, y: isla.nodo.y + 14, z: isla.nodo.z });
      }
      if (id.startsWith("bajo:")) {
        const w = islas.islas.find((q) => q.nodo.id === id.slice(5));
        if (!w) return;
        const q = w.fuera(26, 92);
        return junto(q.x, q.z, w.nodo);
      }
      if (id === GUARDIAN_TIERRA.especie) {
        // From inside the fog, on its side, looking up at it.
        const p = tirano.root.position;
        const k = 760 / Math.hypot(p.x, p.z);
        return volarA(p.x * k, 190, p.z * k, { x: p.x, y: 1050, z: p.z });
      }
      if (id === "comandante") {
        void comandante.carga();
        // Before it, over its bosses' heads: all of it, from its roots to its crown.
        // (From the first side with no crown in between.)
        const y = comandante.y + 58;
        const desde = [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45].map((g) => ({ x: COMANDANTE_TIERRA.x + Math.sin(MIRA_COMANDANTE + g) * 240, z: COMANDANTE_TIERRA.z + Math.cos(MIRA_COMANDANTE + g) * 240 }));
        const estorba = (q: { readonly x: number; readonly z: number }): boolean => plantas.some((a) => a.t > 20 && a.y + a.t > y - 25 && Math.hypot(a.x - COMANDANTE_TIERRA.x, a.z - COMANDANTE_TIERRA.z) < 250 && Math.abs((a.x - q.x) * (COMANDANTE_TIERRA.z - q.z) - (a.z - q.z) * (COMANDANTE_TIERRA.x - q.x)) / 240 < 70 && Math.hypot(a.x - q.x, a.z - q.z) < 110);
        const q = desde.find((v) => !estorba(v)) ?? desde[0]!;
        return volarA(q.x, y, q.z, { x: COMANDANTE_TIERRA.x, y: comandante.y + COMANDANTE_TIERRA.alto * 0.47, z: COMANDANTE_TIERRA.z });
      }
      const jefe = jefes.anteEl(id);
      if (jefe) return poner(jefe.x, jefe.z, (malla.suelo(jefe.x, jefe.z) ?? 0) + 0.3, jefe.yaw);
      const maestro = maestros.anteEl(id);
      if (maestro) return poner(maestro.x, maestro.z, (malla.suelo(maestro.x, maestro.z) ?? 0) + 0.3, maestro.yaw);
      const quien = gente.ante(id);
      if (quien) {
        const p = gente.en(id.slice(8))!;
        // (On an island, from a side with its ground to stand on.)
        const w = islas.en(p.x, p.z);
        const firme = (x: number, z: number): boolean => {
          const l = w!.dentro(x, z);
          const s = w!.solidos.suelo(l.x, l.z, p.y - w!.nodo.y + 0.1);
          return typeof s === "number" && Math.abs(w!.nodo.y + s - p.y) < 0.5;
        };
        if (w && !p.vuela && p.y > w.nodo.y - 5) {
          const q = [2.4, 1.6].flatMap((d) => Array.from({ length: 12 }, (_, k) => ({ x: p.x + Math.sin(k * 0.52) * d, z: p.z + Math.cos(k * 0.52) * d }))).find((v) => firme(v.x, v.z)) ?? p;
          return poner(q.x, q.z, p.y + 0.3, mirando(q.x, q.z, p));
        }
        // (On their carpet: beside them in the air.)
        if (p.vuela) return volarA(p.x + 7, p.y + 1, p.z + 4, p);
        return poner(quien.x, quien.z, p.y + 0.3, quien.yaw);
      }
      const insignia = insigniaPorId(id);
      const en = insignia && cortejo.en(id);
      if (en) {
        const r = Math.max(30, cortejo.largoDe(id) * 1.6);
        const d = Math.hypot(en.x, en.z) || 1;
        o.say(`${insignia.nombre}, insignia del santuario`, 4);
        return volarA(en.x * (1 - r / d), en.y - r * 0.25, en.z * (1 - r / d), en);
      }
      const h = HABITATS_TIERRA.find((q) => q.id === id);
      if (h?.id === "lomas") junto(540, -190, { x: (LOMAS.de[0] + LOMAS.a[0]) / 2, z: (LOMAS.de[1] + LOMAS.a[1]) / 2 });
      else if (h?.id === "humedal") junto(470, 372, { x: 480, z: 200 });
      else if (h) junto(h.x, h.z, { x: 0, z: 0 });
    },
    seres: () => [...fauna.seres(), ...gente.seres(), ...maestros.seres(), ...jefes.seres()],
    siguiendo: () => siguiendo.activo,
    vistaFauna: (): VistaFauna => ({
      titulo: "Earth medio: los animales de Hell Creek y sus hogares",
      radio: LIMITE_EARTH_MEDIUM.radioCalma,
      fondo: (x, z) => {
        if (hacia(x, z) > 1) return "#31502f";
        return agua(x, z, malla.suelo(x, z)) !== undefined ? "#3f9cc4" : { bosque: "#3f6b2c", llanura: "#9db04a", humedal: "#6f9a4a", lomas: "#c4a17c" }[habitatEn(x, z)];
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
    aqui: () => (alfombras.viaja ? undefined : interiores.aqui(paseo) ?? (paseo.volando ? undefined : alfombras.aqui(paseo) ?? jefes.aqui(paseo) ?? maestros.aqui(paseo, gente.horaAqui))),
    retar: { fauna, ahora: () => !alfombras.viaja && !interiores.abierto },
    ocupada: () => alfombras.ventana,
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    paseo,
    // Live checks (dev / ?prueba).
    prueba: { camara: o.camera, interiores, alfombras, fauna, maestros, jefes, comandante, tirano, irAnimal, gente, cortejo, islas, transporte, turistas, malla, volarA, poner, junto, reloj: (s: number) => void (t = s) },
  };
}
