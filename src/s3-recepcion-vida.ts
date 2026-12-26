import type * as THREE from "three";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { DISTANCIA_STARSHIP_M } from "@modules/aerial-sanctuary/data/recepcion-s6";
import { AREAS_NAVE, AREAS_ROTACION, type AreaRotacion } from "@modules/aerial-sanctuary/data/areas-nave";
import { viaDelPedido, type Portador } from "@modules/aerial-sanctuary/domain/recepcion";
import { desalojadoDe, desalojarS3 } from "@modules/aerial-sanctuary/application/rotacion";
import type { Maestros } from "@modules/aerial-sanctuary/application/maestros";
import { enviosEnPartidas, estadoEnvio } from "@modules/saves/domain/envios-s6";
import { launcherById } from "@modules/imports/data/launchers";
import { etapaEnFabrica } from "@modules/aerial-sanctuary/domain/fabrica";
import { RETOS_FABRICA } from "@modules/aerial-sanctuary/data/fabrica-reino";
import { TorreVida } from "./adapters/three/s3-recepcion";

/**
 * T121 (D158): THE RECEPTION OF THE 6 ALIVE in the kingdom (docs/design/recepcion-s6.md), with one call from
 * aerial-sanctuary.ts: the tower's catch when the reto «Captura» is done, the lift-off of the reto «Despegue» with the
 * kingdom emptied while it lasts (the rule of distance: application/rotacion.ts `desalojarS3`, on the shared jornada; the
 * maestros fly to the refuge out of the distance and come back after), and the 6's orders on their way on the cards of
 * the reception's machines (saves/domain/envios-s6.ts).
 */
export interface RecepcionVida {
  readonly torre?: TorreVida;
  /** A reto of a service machine starts (`reto`: its id). */
  empieza(reto: string): void;
  /** It ends, done or not. */
  acaba(reto: string, ok: boolean): void;
  /** The 6's orders on their way, for the card of a reception machine (empty for any other). */
  enviosHtml(reto: string): string;
  /**
   * Its button (a reception machine's card shows from the orange button: with it, «Ver la máquina» there, ui/machine-panel.ts),
   * empty for any other. A tap on it says the orders.
   */
  botonHtml(reto: string): string;
  update(dt: number): void;
}

// T123 (D160): also the factory's machines: each order says which workshop it is in (domain/fabrica.ts).
const RETOS = new Set(["recepcion-captura", "recepcion-integracion", "recepcion-almacen", "recepcion-lanzar", ...Object.keys(RETOS_FABRICA)]);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function montarRecepcionVida(o: {
  readonly scene: THREE.Object3D;
  readonly L: S3Layout;
  readonly reino: boolean;
  readonly maestros: Maestros;
  readonly slots: () => readonly { readonly level: number; readonly savedAt?: string; readonly state: unknown }[];
  readonly say: (t: string, s?: number) => void;
}): RecepcionVida {
  const P = o.L.recepcion;
  const raiz = P && o.reino ? o.scene.getObjectByName("torre-starship") : undefined;
  const torre = P && raiz ? new TorreVida(raiz, P) : undefined;
  // The refuge: out of the distance from the tower, away from the kingdom's middle, at the floors' height (nuestro).
  const pisos = o.L.areas.filter((a) => a.id.includes(":piso-"));
  const mid = pisos.length ? { x: pisos.reduce((s, a) => s + a.centre.x, 0) / pisos.length, z: pisos.reduce((s, a) => s + a.centre.z, 0) / pisos.length } : { x: 0, z: 0 };
  const T = P ? { x: P.torre.x, z: P.torre.z } : mid;
  const dx = T.x - mid.x;
  const dz = T.z - mid.z;
  const n = Math.hypot(dx, dz) || 1;
  const lejos = DISTANCIA_STARSHIP_M + 150;
  const refugio = { x: T.x + (dx / n) * lejos, y: 435, z: T.z + (dz / n) * lejos };
  const sitio = (k: number) => ({ x: refugio.x + (k % 6) * 14 - 35, y: refugio.y + Math.floor(k / 36) * 14, z: refugio.z + (Math.floor(k / 6) % 6) * 14 - 35 });
  const dentro = (c: { readonly x: number; readonly z: number }) => Math.hypot(c.x - T.x, c.z - T.z) < DISTANCIA_STARSHIP_M;
  const centroDe = (a: string) => {
    const id = (AREAS_ROTACION as readonly string[]).includes(a) ? AREAS_NAVE[a as AreaRotacion].area : a;
    return o.L.areas.find((q) => q.id === id)?.centre;
  };
  // «puesto» (the one of her shift) and what has no place on the plan: in the kingdom, inside the distance.
  const cierra = (a: string) => {
    const c = centroDe(a);
    return !c || dentro(c);
  };
  o.maestros.refugio = (id, h, d) => {
    const k = desalojadoDe(id, h, d);
    return k === undefined ? undefined : sitio(k);
  };
  let desalojo = false;
  const desaloja = (on: boolean) => {
    if (on === desalojo) return;
    desalojo = on;
    desalojarS3(on ? cierra : undefined);
    o.say(on ? `La regla de distancia (${(DISTANCIA_STARSHIP_M / 1000).toFixed(1).replace(".", ",")} km): se desalojan los pisos del reino; los maestros vuelan al refugio` : "Fin del desalojo: los maestros vuelven a su jornada", 5);
  };
  return {
    ...(torre ? { torre } : {}),
    empieza(reto) {
      if (reto === "recepcion-lanzar" && o.reino) desaloja(true);
    },
    acaba(reto, ok) {
      if (reto === "recepcion-captura" && ok && torre) {
        torre.capturar();
        o.say("Vuelve del 6 una Starship de carga: cae de panza, enciende, gira y la torre la caza con sus brazos", 6);
      }
      if (reto === "recepcion-lanzar") {
        if (ok && torre) {
          o.say("Despegue: los 33 Raptor encendidos, el pedido sale hacia el 6", 5);
          torre.despegar(() => desaloja(false));
        } else desaloja(false);
      }
    },
    enviosHtml(reto) {
      if (!RETOS.has(reto)) return "";
      const envios = enviosEnPartidas(o.slots());
      if (!envios.length) return `<p class="cm-pedidos">Pedidos del 6: ninguno en la fábrica ni en camino (se piden en la estación del 6)</p>`;
      const li = envios.slice(0, 4).map((d) => {
        const lz = d.via?.lanzador ?? "falcon-9";
        const v = viaDelPedido(lz, (d.via?.portador ?? "dragon") as Portador);
        const nombre = launcherById(lz)?.name ?? lz;
        const fab = etapaEnFabrica(d);
        return `<li><b>${esc(d.label)}</b>: ${esc(nombre)} desde ${v.plataforma === "torre" ? "la torre de la Starship" : "la 39A"} · ${esc(fab ? fab.texto : estadoEnvio(d))} · ${esc(v.vuelta)}</li>`;
      });
      return `<div class="cm-pedidos"><b>Pedidos del 6</b> (${envios.length})<ul class="cm-envios">${li.join("")}</ul></div>`;
    },
    botonHtml(reto) {
      if (!RETOS.has(reto)) return "";
      return `<button data-act="envios">Pedidos del 6 (${enviosEnPartidas(o.slots()).length})</button>`;
    },
    update(dt) {
      torre?.update(dt);
    },
  };
}
