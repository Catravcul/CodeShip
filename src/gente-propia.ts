import * as THREE from "three";
import type { SerEnEscena } from "./grimorio-jugadora";
import { bakeFigure, figureFarMaterial } from "./adapters/three/figura-lejana";
import { personFigure, type CubeFigure } from "./adapters/three/interior/figure";
import { motion } from "./adapters/three/interior/step-show";
import { aligera } from "@modules/nubes-abierto/domain/ligero";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { lookOf } from "@modules/sanctuary-one/data/looks";
import { activityAt, along, flightSpeed, hash01, route, type Activity, type Route, type Waypoint } from "@modules/sanctuary-one/domain/motion";
import { CARRERA } from "@modules/aerial-sanctuary/domain/carrera";
import { ASANAS } from "@modules/body/data/asanas";

/**
 * THE HUMANS OF AN OPEN WORLD (Berón 2027-01-01: «de momento en el mundo abierto no tenemos definido personajes concretos para
 * ningún santuario, de modo que se colocan a los humanos que tenemos en todos los santuarios existentes o que se creen, es
 * regla»): everyone of the one list (STAFF), each with their own model and the same workday (motion.ts `WORKDAY`). The
 * escenario says where each one is at each part of the day and what they do there; here they are made, go from one place to
 * the next (running inside a zone; by carpet to another, or if something stands in the way) and do it. Far off each one is a single mesh.
 * The savanna and the pole, with the plans of their own buildings, have theirs (sabana-personas.ts, polo-personas.ts).
 */
export type HaceGente = "asana" | "meditar" | "fuerza" | "lucha" | "estudiar" | "comer" | "trabajar" | "charlar" | "mirar" | "dormir";
export interface PuestoGente {
  /** Inside one zone they go on foot; to another, by carpet. */
  readonly zona: string;
  /** With its article, for the Mapa: «la plaza de las Residencias». */
  readonly sitio: string;
  readonly x: number;
  readonly z: number;
  /** Its floor, m; without it, `suelo`. */
  readonly y?: number;
  readonly yaw: number;
  readonly hace: HaceGente;
  /** Its place in a building's own plan, for the escenario's `ruta`. */
  readonly dentro?: unknown;
  /** Its exact spot is not known yet (its ground has not loaded): in the list, but not drawn. */
  readonly provisional?: boolean;
}
export interface LugarGente {
  readonly nombre: string;
  /** Where the `i`-th of them is during an activity; undefined: out of sight (in their room, in a part that is not drawn). */
  puesto(nombre: string, i: number, act: Activity, dia: number): PuestoGente | undefined;
  /** The floor under a point (from about `y`), for who walks over uneven ground and for places with no `y`. */
  suelo?(x: number, z: number, y: number): number | undefined;
  /** Whether someone fits there: if anything stands in the straight way, they take the carpet. */
  libre?(x: number, z: number, y: number): boolean;
  /** The way from one place to the next, where it is not straight (by a building's doors); undefined: the usual. */
  ruta?(de: PuestoGente, a: PuestoGente): readonly Waypoint[] | undefined;
  /** How much higher than both ends the carpets go, m. */
  readonly vuelo?: number;
}

const ALTURA_FIGURA_M = 1.78;
/** Farther than this from the camera they are not drawn; beyond the second, in one mesh. */
const [VER_M, PIEZAS_M] = [220, 26];
/** And no more than these whole at once, the nearest (some 65,000 triangles each): a full dining hall, on a phone. */
const ENTERAS = 10;
/** The cells a figure seen from afar is made lighter with, m (a head is four across). */
const CELDA_M = 0.055;
/** Up to this many real seconds before each one sets off. */
const SALIDA_S = 6;
const FUERZA = ["sentadilla", "peso-muerto", "swing", "plancha", "curl-mancuernas"] as const;
const LUCHA = ["guardia", "golpear", "estirar"] as const;
const ASANAS_CORRO = ASANAS.filter((a) => a.id !== "savasana").slice(0, 24);
const ALFOMBRAS = [0x9a3b3b, 0x3b5f9a, 0x7a5a2a, 0x2f7a5a, 0x6a3b8a, 0xa0663a].map((color) => new THREE.MeshLambertMaterial({ color }));
const TEJIDO = new THREE.BoxGeometry(1, 0.04, 1.8);

interface Persona {
  readonly nombre: string;
  readonly g: THREE.Group;
  readonly alfombra: THREE.Mesh;
  /** Made when someone first sees them. */
  f?: CubeFigure;
  /** The same in one mesh, in the pose it was made in. */
  lejos?: THREE.Mesh;
  poseLejos?: string;
  act?: Activity;
  en?: PuestoGente;
  /** The zone they come from, on their way. */
  desde?: string;
  y: number;
  espera: number;
  camino?: Route;
  s: number;
  zancada: number;
  haciendo?: string;
}

function deLejos(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const n = g.attributes.position!.count;
  const l = aligera(g.attributes.position!.array, g.attributes.color!.array, Uint32Array.from({ length: n }, (_, i) => i), CELDA_M);
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", new THREE.BufferAttribute(l.pos, 3));
  o.setAttribute("color", new THREE.BufferAttribute(l.color, 3));
  o.setIndex(new THREE.BufferAttribute(l.indice, 1));
  o.computeVertexNormals();
  g.dispose();
  return o;
}

export class GentePropia {
  readonly root = new THREE.Group();
  private readonly gente: Persona[];
  private reloj = 0;
  private dia = -1;

  constructor(private readonly l: LugarGente, nombres: readonly string[] = STAFF) {
    this.root.name = l.nombre;
    this.gente = nombres.map((nombre, i) => {
      const g = new THREE.Group();
      g.name = nombre;
      g.scale.setScalar(lookOf(nombre).height / ALTURA_FIGURA_M);
      g.visible = false;
      const alfombra = new THREE.Mesh(TEJIDO, ALFOMBRAS[i % ALFOMBRAS.length]);
      alfombra.visible = false;
      g.add(alfombra);
      this.root.add(g);
      return { nombre, g, alfombra, y: 0, espera: 0, s: 0, zancada: 0 };
    });
  }

  private altura(p: PuestoGente): number {
    return p.y ?? this.l.suelo?.(p.x, p.z, 1e4) ?? 0;
  }
  private poner(p: Persona, q: PuestoGente): void {
    p.en = q;
    p.y = this.altura(q);
    p.camino = undefined;
    p.alfombra.visible = false;
    p.g.position.set(q.x, p.y, q.z);
    p.g.rotation.y = q.yaw;
    p.haciendo = undefined;
  }

  /** The way from where they stand: on foot if they can, if not by carpet over everything. */
  private camino(p: Persona, b: PuestoGente): Route {
    const [a, yb] = [p.g.position, this.altura(b)];
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    const n = Math.max(1, Math.ceil(d / 1.5));
    if (p.en?.zona === b.zona && d < 160) {
      const pts: Waypoint[] = [{ x: a.x, y: a.y, z: a.z }];
      for (let k = 1; k <= n; k++) {
        const [x, z] = [a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n];
        const antes = pts[k - 1]!.y;
        const y = k === n ? yb : this.l.suelo ? this.l.suelo(x, z, antes) : antes + (yb - antes) / (n - k + 1);
        if (y === undefined || Math.abs(y - antes) > 1.6 || this.l.libre?.(x, z, y) === false) break;
        pts.push({ x, y, z });
      }
      if (pts.length === n + 1) return route(pts);
    }
    const alto = Math.max(a.y, yb) + (this.l.vuelo ?? 14);
    // (Straight up from where they stand, over, and straight down: nothing is brushed.)
    const k = Math.min(0.02, 1.5 / Math.max(d, 0.1));
    const en = (f: number, y: number): Waypoint => ({ x: a.x + (b.x - a.x) * f, y, z: a.z + (b.z - a.z) * f, fly: true });
    return route([{ x: a.x, y: a.y, z: a.z }, en(k, alto - 2), en(k * 4, alto), en(1 - k * 4, alto), en(1 - k, alto - 2), { x: b.x, y: yb, z: b.z, fly: true }]);
  }

  frame(dt: number, hora: number, dia: number, cam: THREE.Vector3): void {
    this.reloj += dt;
    const act = activityAt(hora);
    const ds = this.gente.filter((p) => p.g.visible).map((p) => p.g.position.distanceTo(cam)).sort((a, b) => a - b);
    const enteras = Math.min(PIEZAS_M, ds[ENTERAS] ?? Infinity);
    const otroDia = dia !== this.dia;
    this.dia = dia;
    this.gente.forEach((p, i) => {
      if (p.act !== act || otroDia) {
        p.espera = p.act === undefined ? 0 : hash01(i + 1, Math.floor(hora * 10) + 7) * SALIDA_S;
        p.act = act;
      }
      p.espera -= dt;
      const q = this.l.puesto(p.nombre, i, act, dia);
      if (!q) {
        // (Out of sight, and their way with them.)
        p.en = p.camino = undefined;
        p.g.visible = false;
        return;
      }
      if (!p.en || (p.en.provisional && !p.camino)) this.poner(p, q);
      else if (p.espera <= 0 && !p.camino && (p.en.x !== q.x || p.en.z !== q.z || p.en.zona !== q.zona)) {
        const seVe = p.g.position.distanceTo(cam) < VER_M || Math.hypot(q.x - cam.x, this.altura(q) - cam.y, q.z - cam.z) < VER_M;
        if (seVe) {
          const r = this.l.ruta?.(p.en, q);
          p.camino = r ? route(r) : this.camino(p, q);
          p.desde = p.en.zona;
          p.en = q;
          p.s = 0;
        } else this.poner(p, q);
      }
      else if (!p.camino && p.espera <= 0 && (p.en.hace !== q.hace || p.en.yaw !== q.yaw)) this.poner(p, q);
      let volando = false;
      if (p.camino) {
        const ya = along(p.camino, p.s);
        p.s += (ya.fly ? flightSpeed(p.camino, p.s) : CARRERA.corre) * dt;
        const e = along(p.camino, p.s);
        if (e.done) this.poner(p, p.en!);
        else {
          p.g.position.set(e.x, e.y, e.z);
          if (!Number.isNaN(e.yaw)) p.g.rotation.y = e.yaw;
          volando = e.fly;
          p.alfombra.visible = volando;
        }
      }
      const d = p.g.position.distanceTo(cam);
      p.g.visible = d < VER_M && (!!p.camino || !p.en!.provisional);
      if (!p.g.visible) return;
      if (!p.f) {
        p.f = personFigure(p.nombre);
        p.g.add(p.f.root);
        // (Its model takes a while: seen from afar, made again once it is here.)
        void p.f.modeloListo?.then(() => void (p.poseLejos = undefined));
      }
      const f = p.f;
      const cerca = d < enteras * (f.root.visible ? 1.1 : 1);
      const pose = p.camino ? (volando ? "lotus" : "correr") : POSE[p.en!.hace];
      if (cerca || p.poseLejos !== pose) {
        if (pose === "correr") {
          f.run((p.zancada += dt * 14));
          p.haciendo = pose;
        } else if (p.camino) this.postura(p, "lotus");
        else this.hacer(p, i);
        f.update(cerca ? dt : 10);
      }
      if (!cerca && p.poseLejos !== pose) {
        f.root.visible = true;
        // (Nothing to draw yet, while their model comes: tried again at the next frame.)
        const g = bakeFigure(f.root, p.g);
        if (g) {
          if (p.lejos) {
            p.lejos.geometry.dispose();
            p.lejos.removeFromParent();
          }
          p.lejos = new THREE.Mesh(deLejos(g), figureFarMaterial());
          p.g.add(p.lejos);
          p.poseLejos = pose;
        }
      }
      f.root.visible = cerca;
      if (p.lejos) p.lejos.visible = !cerca;
    });
  }

  private postura(p: Persona, pose: "stand" | "lotus" | "sit" | "supine"): void {
    if (p.haciendo === pose) return;
    p.haciendo = pose;
    p.f!.pose(pose);
  }
  /** At their place, what they do there. */
  private hacer(p: Persona, i: number): void {
    const t = this.reloj + i * 1.37;
    const f = p.f!;
    const mueve = (id: string): void => {
      p.haciendo = undefined;
      f.poseAngles(motion(id, t));
    };
    switch (p.en!.hace) {
      case "asana": {
        // The class goes through the asanas together, 14 s each.
        const a = ASANAS_CORRO[Math.floor(this.reloj / 14) % ASANAS_CORRO.length]!;
        if (p.haciendo !== a.id) {
          p.haciendo = a.id;
          f.asana(a);
        }
        return;
      }
      case "fuerza":
        return mueve(FUERZA[(i + Math.floor(t / 20)) % FUERZA.length]!);
      case "lucha":
        return mueve(LUCHA[(i + Math.floor(t / 8)) % LUCHA.length]!);
      case "trabajar":
        // (A while at it, bending to what is on the ground, and a while looking at it.)
        return Math.floor(t / 7) % 3 === 0 ? mueve("agacharse") : this.postura(p, "stand");
      case "charlar":
        return Math.floor(t / 5) % 4 === 0 ? mueve("estirar") : this.postura(p, "stand");
      default:
        return this.postura(p, POSE[p.en!.hace]);
    }
  }

  /** Everyone of a zone (or on their way to or from it), at their place there at once: it has just changed. */
  recolocar(zona: string): void {
    for (const p of this.gente) if (p.en?.zona === zona || (p.camino && p.desde === zona)) p.en = p.camino = undefined;
  }
  /** Those drawn now (the spells that reveal). */
  seres(): SerEnEscena[] {
    return this.gente.filter((p) => p.g.visible).map((p) => ({ nombre: p.nombre, clase: "persona" as const, x: p.g.position.x, y: p.g.position.y, z: p.g.position.z, objeto: p.g, largoM: 1.7 }));
  }
  /** Each one in sight now, where they are and what they do (the Mapa's «Personajes»). */
  lista(): { readonly nombre: string; readonly que: string; readonly vuela: boolean; readonly x: number; readonly y: number; readonly z: number }[] {
    return this.gente.flatMap((p) => {
      if (!p.en) return [];
      const { x, y, z } = p.g.position;
      const s = p.en.sitio;
      const que = p.camino ? `de camino ${s.startsWith("el ") ? `al ${s.slice(3)}` : `a ${s}`}` : `en ${s}`;
      return [{ nombre: p.nombre, que, vuela: p.alfombra.visible, x, y, z }];
    });
  }
}

/** The still pose each doing starts from (and the one seen from afar). */
const POSE: Readonly<Record<HaceGente, "stand" | "lotus" | "sit" | "supine">> = {
  asana: "stand", fuerza: "stand", lucha: "stand", trabajar: "stand", charlar: "stand", mirar: "stand", meditar: "lotus", estudiar: "lotus", comer: "lotus", dormir: "supine",
};

/** The name they are called by, for the Mapa. */
export const nombreHumano = (n: string): string => (n === "JefeConstruccion" ? "Tote" : n === "Nevaeh" ? "Nevaeh, la Magnate" : n);
