import * as THREE from "three";
import { personFigure, type CubeFigure } from "./adapters/three/interior/figure";
import { motion } from "./adapters/three/interior/step-show";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { lookOf } from "@modules/sanctuary-one/data/looks";
import { activityAt, along, hash01, route, type Activity, type Route, type Waypoint } from "@modules/sanctuary-one/domain/motion";
import { CARRERA } from "@modules/aerial-sanctuary/domain/carrera";
import { ASANAS } from "@modules/body/data/asanas";
import { Caminos, type PuntoPlano } from "@modules/lengai/domain/caminos";
import { EDIFICIO_CENTRO } from "@modules/lengai/domain/centro-entrenamiento";
import { EDIFICIO_ESCUELA } from "@modules/lengai/domain/escuela";
import { EDIFICIO_MATRIZ } from "@modules/lengai/domain/matriz";
import { EDIFICIO_RESIDENCIAS } from "@modules/lengai/domain/residencias";
import { plazaSabana, type AreaSabana, type EdificioSabana, type Hace } from "@modules/lengai/domain/jornada-sabana";
import { suelo as sueloLengai } from "@modules/lengai/domain/terreno";

/**
 * LOS HUMANOS DE LA SABANA (Berón 2026-12-20: «agrega a los humanos a la nueva sabana»): los del santuario 1, cada uno con
 * su modelo (personajes.md), hacen su jornada en los dos edificios-árbol (lengai/domain/jornada-sabana.ts): corren a su
 * sitio (D47, a la carrera) por las escaleras, rampas y puentes de verdad (lengai/domain/caminos.ts) y por la llanura de un
 * edificio al otro, y allí hacen lo suyo: yoga, meditación, fuerza, lucha, laboratorio, estudio y mirar; y en casa (las
 * Residencias o la Matriz), comer sentados en su silla y dormir tumbados en su cama.
 */
const ALTURA_FIGURA_M = 1.78;
const CAMINOS: Readonly<Record<EdificioSabana, Caminos>> = {
  centro: new Caminos(EDIFICIO_CENTRO),
  escuela: new Caminos(EDIFICIO_ESCUELA),
  residencias: new Caminos(EDIFICIO_RESIDENCIAS),
  matriz: new Caminos(EDIFICIO_MATRIZ),
};
/** Up to this many real seconds before each one sets off (they finish what they are doing; as in the 1). */
const SALIDA_S = 4;
/** Close enough to the camera to move their limbs (farther, they only change place). */
const CERCA_M = 140;
const FUERZA = ["sentadilla", "peso-muerto", "dominada", "swing", "plancha", "curl-mancuernas"] as const;
const LUCHA = ["guardia", "golpear", "estirar"] as const;
const ASANAS_CORRO = ASANAS.filter((a) => a.id !== "savasana").slice(0, 24);

interface Sitio {
  readonly area: AreaSabana;
  readonly en: PuntoPlano;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  /** The middle of its floor (what it looks at). */
  readonly mira: { readonly x: number; readonly z: number };
}
interface Persona {
  readonly nombre: string;
  readonly f: CubeFigure;
  readonly g: THREE.Group;
  act: Activity;
  sitio: Sitio;
  espera: number;
  /** Waiting for its way to be worked out (one per frame). */
  pendiente?: Sitio;
  camino?: Route;
  s: number;
  zancada: number;
  /** What it was last set doing at its place (a gesture is only changed when it changes). */
  haciendo?: string;
}

const plazas = new Map<string, (PuntoPlano & { mira: { bx: number; by: number } })[]>();
function sitioDe(nombre: string, act: Activity, dia: number): Sitio {
  const { area, hueco, puesto } = plazaSabana(nombre, act, dia);
  const e = CAMINOS[area.edificio].e;
  if (puesto) {
    // Its own bed or chair: one walks to the free spot beside it, and lies or sits there.
    const s = e.aEscena(puesto.bx, puesto.by);
    const d = e.aEscena(puesto.bx + Math.cos(puesto.a), puesto.by + Math.sin(puesto.a));
    const hx = d.x - s.x;
    const hz = d.z - s.z;
    // Lying, the body runs from the feet towards local −z (figure.ts «supine»); sitting, it looks towards +z.
    const yaw = area.hace === "dormir" ? Math.atan2(-hx, -hz) : Math.atan2(hx, hz);
    return { area, en: { bx: puesto.ax, by: puesto.ay, z: puesto.z - (area.hace === "dormir" ? 0.62 : 0) }, x: s.x, y: puesto.z, z: s.z, yaw, mira: d };
  }
  let ps = plazas.get(area.id);
  if (!ps) plazas.set(area.id, (ps = CAMINOS[area.edificio].plazas(area.piso, area.aforo)));
  const p = ps[Math.min(hueco, ps.length - 1)]!;
  const s = e.aEscena(p.bx, p.by);
  const m = e.aEscena(p.mira.bx, p.mira.by);
  return { area, en: p, x: s.x, y: p.z, z: s.z, yaw: Math.atan2(m.x - s.x, m.z - s.z), mira: m };
}

/** A way of the plan as the scene's points. */
const enEscena = (ed: EdificioSabana, pts: readonly PuntoPlano[]): Waypoint[] =>
  pts.map((p) => {
    const s = CAMINOS[ed].e.aEscena(p.bx, p.by);
    return { x: s.x, y: p.z, z: s.z };
  });

/** The way from one place to another: down its building, across the plain (when it is the other one) and up. */
function camino(a: Sitio, b: Sitio): Waypoint[] {
  const ea = a.area.edificio;
  const eb = b.area.edificio;
  const ca = CAMINOS[ea];
  if (ea === eb) return enEscena(ea, ca.ruta(a.en, b.en) ?? [a.en, b.en]);
  const cb = CAMINOS[eb];
  const baja = enEscena(ea, ca.ruta(a.en, ca.pie) ?? [a.en, ca.pie]);
  const sube = enEscena(eb, cb.ruta(cb.pie, b.en) ?? [cb.pie, b.en]);
  const p = baja[baja.length - 1]!;
  const q = sube[0]!;
  // Across the grass, on its own ground (every 3 m).
  const n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 3));
  const llano: Waypoint[] = [];
  for (let i = 1; i < n; i++) {
    const x = p.x + ((q.x - p.x) * i) / n;
    const z = p.z + ((q.z - p.z) * i) / n;
    llano.push({ x, y: Math.max(0, sueloLengai(x, z) ?? 0), z });
  }
  return [...baja, ...llano, ...sube];
}

export class PersonasLengai {
  readonly root = new THREE.Group();
  private readonly gente: Persona[] = [];
  private reloj = 0;
  private dia = 0;

  constructor(hora: number) {
    this.root.name = "humanos-sabana";
    const act = activityAt(hora);
    for (const nombre of STAFF) {
      const f = personFigure(nombre);
      const g = new THREE.Group();
      g.scale.setScalar(lookOf(nombre).height / ALTURA_FIGURA_M);
      g.add(f.root);
      this.root.add(g);
      const p: Persona = { nombre, f, g, act, sitio: sitioDe(nombre, act, 0), espera: 0, s: 0, zancada: 0 };
      this.poner(p);
      this.gente.push(p);
    }
  }

  private poner(p: Persona): void {
    p.g.position.set(p.sitio.x, p.sitio.y, p.sitio.z);
    p.g.rotation.y = p.sitio.yaw;
    p.haciendo = undefined;
  }

  /** The day's plans change at midnight (D148: another room each day). */
  frame(dt: number, hora: number, dia: number, cam: THREE.Vector3): void {
    this.reloj += dt;
    this.dia = dia;
    const act = activityAt(hora);
    let calculado = false;
    this.gente.forEach((p, i) => {
      if (act !== p.act) {
        p.act = act;
        p.espera = hash01(i + 1, Math.floor(hora * 10) + 7) * SALIDA_S;
        p.pendiente = sitioDe(p.nombre, act, this.dia);
      }
      if (p.espera > 0) p.espera -= dt;
      // One way worked out per frame (each takes a few milliseconds the first time; then it is kept). Someone still on
      // their way gets to where they were going first, and sets off from there (no jumping from mid-way).
      if (p.pendiente && p.espera <= 0 && !p.camino && !calculado) {
        calculado = true;
        p.camino = route(camino(p.sitio, p.pendiente));
        p.sitio = p.pendiente;
        p.pendiente = undefined;
        p.s = 0;
      }
      const cerca = p.g.position.distanceTo(cam) < CERCA_M;
      if (p.camino) {
        p.s += CARRERA.corre * dt;
        const q = along(p.camino, p.s);
        if (q.done) {
          p.camino = undefined;
          this.poner(p);
        } else {
          p.g.position.set(q.x, q.y, q.z);
          if (!Number.isNaN(q.yaw)) p.g.rotation.y = q.yaw;
          p.f.run((p.zancada += dt * 14));
          p.haciendo = "correr";
          if (cerca) p.f.update(dt);
          return;
        }
      }
      if (cerca) {
        this.hacer(p, i, p.sitio.area.hace);
        p.f.update(dt);
      }
    });
  }

  /** At its place, what it does there. */
  private hacer(p: Persona, i: number, hace: Hace): void {
    const t = this.reloj + i * 1.37;
    switch (hace) {
      case "asana": {
        // The class goes through the asanas together, 14 s each (the guide and the rest in the same one).
        const a = ASANAS_CORRO[Math.floor(this.reloj / 14) % ASANAS_CORRO.length]!;
        if (p.haciendo !== a.id) {
          p.haciendo = a.id;
          p.f.asana(a);
        }
        return;
      }
      case "fuerza":
        p.haciendo = undefined;
        p.f.poseAngles(motion(FUERZA[(i + Math.floor(t / 20)) % FUERZA.length]!, t));
        return;
      case "lucha":
        p.haciendo = undefined;
        p.f.poseAngles(motion(LUCHA[(i + Math.floor(t / 8)) % LUCHA.length]!, t));
        return;
      default: {
        const pose = hace === "comer" ? "sit" : hace === "meditar" || hace === "estudiar" ? "lotus" : hace === "dormir" ? "supine" : "stand";
        if (p.haciendo !== pose) {
          p.haciendo = pose;
          p.f.pose(pose);
        }
      }
    }
  }

  /**
   * Seen in a room drawn `k` times as wide as its place in the building (their group is stretched so across the floor):
   * each keeps their own width. 1, as ever.
   */
  ancha(k: number): void {
    for (const p of this.gente) p.g.scale.set(p.g.scale.y / k, p.g.scale.y, p.g.scale.y / k);
  }

  /** Only those standing where `f` says (their scene position) are drawn; undefined, all of them. */
  solo(f: ((x: number, y: number, z: number) => boolean) | undefined): void {
    for (const p of this.gente) p.g.visible = !f || f(p.g.position.x, p.g.position.y, p.g.position.z);
  }

  /** Each one, where they are now and what they do (the Mapa's «Personajes»). */
  lista(): { nombre: string; x: number; y: number; z: number; que: string; mira: { x: number; z: number } }[] {
    return this.gente.map((p) => {
      const s = p.pendiente ?? p.sitio;
      const n = s.area.nombre;
      const lugar = p.camino || p.pendiente ? `de camino ${n.startsWith("el ") ? `al ${n.slice(3)}` : `a ${n}`}` : `en ${n}`;
      return { nombre: p.nombre, x: p.g.position.x, y: p.g.position.y, z: p.g.position.z, que: lugar, mira: s.mira };
    });
  }
}
