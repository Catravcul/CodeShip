import * as THREE from "three";
import { personFigure } from "./adapters/three/interior/figure";
import { BajoAgua } from "./adapters/three/bajo-agua";
import { BAJO_LAGO, cascadasOasis, lagoOasis, pozasOasis, vaporPozas } from "./adapters/three/oasis-agua";
import { construidoOasis } from "./adapters/three/oasis-construido";
import { CortejoVista } from "./adapters/three/cortejo-vista";
import { DragonOasis } from "./adapters/three/dragon-oasis";
import { floraOasis, granArbol, lamparasOasis, paraguasOasis } from "./adapters/three/oasis-flora";
import { RELOJ } from "./adapters/three/oasis-luz";
import { rocaOasis } from "./adapters/three/oasis-roca";
import { Paseo, type EscenaPropia, type Mando, type Sitio } from "./escena-propia";
import { ARBOL, COLOSALES, EDIFICIOS, ISLAS, LAGO, MESETA, MIRADOR, POZAS } from "@modules/oasis/data/oasis";
import { agua, buceo, sitioEdificio, suelo, techo } from "@modules/oasis/domain/caverna";
import type { Golpe } from "@modules/fauna/application/tratos-humano";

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
  scene.add(rocaOasis(), lagoOasis(), pozasOasis(), cascadasOasis(), vaporPozas(), granArbol(), floraOasis(), paraguasOasis(), lamparasOasis(), construido.root);

  // Its guardian (Berón's plate), swimming in the air between the great tree's crown and the vault, with its six insignias.
  const dragon = new DragonOasis();
  const cortejo = new CortejoVista("oasis", 0.35);
  scene.add(dragon.root, cortejo.root);

  const avatar = { g: new THREE.Group(), f: personFigure("Doménica") };
  avatar.f.root.scale.setScalar(0.94);
  avatar.g.add(avatar.f.root);
  scene.add(avatar.g);
  const paseo = new Paseo(o.camera, { suelo, agua, buceo, techo }, avatar);
  const mirando = (x: number, z: number, a: { readonly x: number; readonly z: number }): number => Math.atan2(-(a.x - x), -(a.z - z));
  paseo.poner(MIRADOR.x, MIRADOR.z - 34, mirando(MIRADOR.x, MIRADOR.z, ARBOL));

  const bajo = new BajoAgua(420, new THREE.Color(0x1c8a96), new THREE.Color(0x0a3450));
  scene.add(bajo.root);

  const SITIOS: readonly Sitio[] = [
    { id: "mirador", label: "El mirador", desc: "Donde se llega: el lago delante, las terrazas a la izquierda y los edificios a la derecha", x: MIRADOR.x, z: MIRADOR.z, r: 20, cat: "Oasis" },
    { id: "arbol", label: "El gran árbol violeta", desc: "Alumbra la caverna desde su meseta, con sus cascadas", x: ARBOL.x, z: ARBOL.z, r: 40, cat: "Oasis" },
    { id: "lago", label: "El lago", desc: "Se bucea (X baja, A sube): abajo, corales de cristal, micelio y estalagmitas que brillan", x: LAGO[0].x, z: LAGO[0].z, r: 40, cat: "Oasis" },
    { id: "terrazas", label: "Las terrazas calientes", desc: "Pozas de travertino que bajan del colosal de fuego al lago", x: POZAS[3]!.x, z: POZAS[3]!.z, r: 30, cat: "Oasis" },
    { id: "isla", label: "La isla de los árboles sombrilla", desc: "En el lago: se llega nadando", x: ISLAS[0].x, z: ISLAS[0].z, r: 14, cat: "Oasis" },
    { id: "meseta", label: "La meseta de la cascada", desc: "Lo más alto a lo que se sube andando", x: MESETA.x, z: MESETA.z, r: 30, cat: "Oasis" },
    ...COLOSALES.map((c) => ({ id: c.id, label: c.nombre, desc: "Uno de los dos que hicieron el oasis; ya estaban antes que él", x: c.x, z: c.z, r: 40, cat: "Colosales" })),
    ...EDIFICIOS.map((e) => ({ id: e.id, label: e.nombre, desc: "Agarrado a la pared del este", x: sitioEdificio(e).x, z: sitioEdificio(e).z, r: e.talla * 0.45, cat: "Edificios" })),
  ];

  let t = 0;
  function aire(): void {
    const c = o.camera.position;
    const w = agua(c.x, c.z);
    if (bajo.frame(t, c, w === undefined || !buceo(c.x, c.z) ? 0 : w - c.y, 0.85)) {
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

  return {
    scene,
    frame(dt: number, m: Mando) {
      t += dt;
      RELOJ.value = t;
      dragon.update(t);
      cortejo.update(t);
      paseo.frame(dt, m);
      aire();
    },
    linea: () => `Oasis subterráneo${paseo.bucea ? " · buceando" : paseo.nada ? " · nadando" : paseo.volando ? " · volando" : ""}`,
    sitios: () => SITIOS,
    ir(id: string) {
      const s = SITIOS.find((q) => q.id === id);
      if (!s) return;
      if (id === "lago") {
        paseo.poner(s.x, s.z, mirando(s.x, s.z, ARBOL));
        return paseo.sumergir(-6);
      }
      if (id === "mirador") return paseo.poner(MIRADOR.x, MIRADOR.z - 34, mirando(MIRADOR.x, MIRADOR.z, ARBOL));
      if (id === "terrazas") {
        // On the rim of the middle pool, down the steps to the lake.
        const [p, q] = [POZAS[3]!, POZAS[7]!];
        const a = Math.atan2(p.z - q.z, p.x - q.x);
        const [x, z] = [p.x + Math.cos(a) * (p.r - 4), p.z + Math.sin(a) * (p.r - 4)];
        return paseo.poner(x, z, mirando(x, z, q));
      }
      // Off it towards the middle of the cavern, looking at it: the nearest dry floor (or the water, if there is none).
      const a = Math.atan2(-s.z, -s.x);
      for (const mas of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI]) {
        const x = s.x + Math.cos(a + mas) * (s.r + 14);
        const z = s.z + Math.sin(a + mas) * (s.r + 14);
        if (suelo(x, z) !== undefined && agua(x, z) === undefined) return paseo.poner(x, z, mirando(x, z, s));
      }
      paseo.poner(s.x + Math.cos(a) * (s.r + 14), s.z + Math.sin(a) * (s.r + 14), mirando(s.x + Math.cos(a), s.z + Math.sin(a), s));
    },
    aqui: () => undefined,
    ocupada: () => false,
    pies: () => ({ x: paseo.x, y: paseo.y, z: paseo.z }),
    paseo,
    // Live checks (dev / ?prueba).
    prueba: { construido: construido.listo, dragon, reloj: (s: number) => void (t = s) },
  };
}
