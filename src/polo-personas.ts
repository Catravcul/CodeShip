import * as THREE from "three";
import type { SerEnEscena } from "./grimorio-jugadora";
import { personFigure, type CubeFigure } from "./adapters/three/interior/figure";
import { STEP_SECONDS, gesture, motion } from "./adapters/three/interior/step-show";
import { detalle } from "./adapters/three/detalle-mundo";
import { PersonaLigera } from "./adapters/three/persona-ligera";
import { enteros } from "@modules/settings/domain/detalle";
import { STAR_POSE } from "./adapters/three/sim-tank";
import { STATIONS } from "@modules/sanctuary-one/data/estaciones";
import { model } from "@modules/sanctuary-one/data/catalog";
import { staffPlaces, wayBetween, type Place } from "@modules/sanctuary-one/data/jornada";
import type { S1Layout, TowersLayout } from "@modules/sanctuary-one/data/layout";
import { lookOf } from "@modules/sanctuary-one/data/looks";
import { retosFor } from "@modules/sanctuary-one/application/challenges";
import { stepAnimation } from "@modules/sanctuary-one/application/animations";
import type { StepAct } from "@modules/chores/domain/step-visual";
import { activityAt, along, flightSpeed, hash01, route, type Activity, type Route } from "@modules/sanctuary-one/domain/motion";
import { workOutfit } from "@modules/sanctuary-one/domain/ropa";
import { CARRERA } from "@modules/aerial-sanctuary/domain/carrera";

/**
 * LOS HUMANOS DEL POLO (Berón 2026-12-26: «agrega los humanos»): los del santuario 1, cada uno con su modelo, en los
 * mismos edificios-árbol y con la misma jornada (sanctuary-one/data/jornada.ts): duermen en la Residencia, comen en el
 * restaurante, entrenan y trabajan en su piso del día, haciendo lo que pide cada cosa; y van de un piso a otro en
 * alfombra, por las puertas del cristal. Solo se dibujan los que están cerca de ella; los demás cambian de sitio sin
 * calcular el camino.
 */
const ALTURA_FIGURA_M = 1.78;
/** Up to this many real seconds before each one sets off (they finish what they are doing; as in the 1). */
const SALIDA_S = 4;
/** Farther than this from the camera they are not drawn, m. */
const VER_M = 160;
/** Close enough to see their work's gestures. */
const GESTOS_M = 60;
/** Farther than this nobody is drawn whole, m (and no more than the «Detalle del mundo» setting says). */
const PIEZAS_M = 30;
const ALFOMBRAS = [0x9a3b3b, 0x3b5f9a, 0x7a5a2a, 0x2f7a5a, 0x6a3b8a, 0xa0663a].map((color) => new THREE.MeshLambertMaterial({ color }));
const TEJIDO = new THREE.BoxGeometry(1, 0.04, 1.8);

interface Persona {
  readonly nombre: string;
  readonly f: CubeFigure;
  readonly g: THREE.Group;
  /** The same in one light mesh, for when they are not among the nearest. */
  readonly ligera: PersonaLigera;
  readonly alfombra: THREE.Mesh;
  plan: Record<Activity, Place>;
  act: Activity;
  at: Place;
  camino?: Route;
  s: number;
  zancada: number;
  espera: number;
  vestida?: boolean;
  /** Left in the pose its light mesh was made in. */
  posada?: boolean;
  papel?: Papel;
}

/** Someone's part in a team challenge (or beside her): their place, in the scene, and the motion they repeat there. */
export interface Papel {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly motion: string;
}

/** The steps a person is seen doing at a thing (its first challenge's), by model; on a machine, only its exercise. */
const gestos = new Map<string, readonly StepAct[]>();
function gestosDe(id: string | undefined): readonly StepAct[] {
  if (!id) return [];
  let a = gestos.get(id);
  if (!a) {
    const todos = retosFor(model(id), 0).slice(0, 1).flatMap((r) => r.chore.exercises.flatMap((_, i) => stepAnimation(r, id, i).acts));
    gestos.set(id, (a = STATIONS[id] ? todos.filter((v) => v.vessel?.startsWith("mov:")) : todos));
  }
  return a;
}

/** The way there: on their own floor, straight over it; to another, by carpet (jornada.ts `wayBetween`). */
const camino = (L: S1Layout, a: Place, b: Place): Route => route(a.area === b.area ? [{ x: a.x, y: a.y, z: a.z }, { x: b.x, y: b.y, z: b.z }] : wayBetween(L, a, b));
const igual = (a: Place, b: Place): boolean => a.area === b.area && Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.05;

export class PersonasPolo {
  readonly root = new THREE.Group();
  private readonly gente: Persona[] = [];
  private readonly areas: ReadonlyMap<string, S1Layout["areas"][number]>;
  private readonly L: S1Layout;
  private reloj = 0;
  private dia = 0;
  private readonly ojo = new THREE.Vector3();
  /** Where she acts a challenge out (in the scene): whoever works on that very spot steps out of the shot. */
  escena: { readonly x: number; readonly y: number; readonly z: number } | undefined;

  /** `L`: the trees as sanctuary 1 builds them; `subeM`: how much higher they stand here. */
  constructor(
    arboles: TowersLayout,
    subeM: number,
    hora: number,
  ) {
    // (Only the trees: there is no ice or sea of sanctuary 1 to start on.)
    const L: S1Layout = (this.L = { ...arboles, start: { x: 0, y: 0, z: 0, yaw: 0 } });
    this.root.name = "humanos-polo";
    this.root.position.y = subeM;
    this.areas = new Map(L.areas.map((a) => [a.id, a]));
    const act = activityAt(hora);
    for (const [nombre, plan] of staffPlaces(L, 0)) {
      const f = personFigure(nombre);
      const g = new THREE.Group();
      g.scale.setScalar(lookOf(nombre).height / ALTURA_FIGURA_M);
      const alfombra = new THREE.Mesh(TEJIDO, ALFOMBRAS[this.gente.length % ALFOMBRAS.length]);
      alfombra.visible = false;
      g.add(f.root, alfombra);
      this.root.add(g);
      const p: Persona = { nombre, f, g, ligera: new PersonaLigera(f, g), alfombra, plan, act, at: plan[act], s: 0, zancada: 0, espera: 0 };
      this.poner(p);
      this.gente.push(p);
    }
  }

  private poner(p: Persona): void {
    p.camino = undefined;
    p.alfombra.visible = false;
    p.g.position.set(p.at.x, p.at.y, p.at.z);
    p.g.rotation.y = p.at.yaw;
    p.f.pose(p.at.pose);
  }

  /** The day's plans change at midnight (D148: another floor each day). `cam`: the camera, in the scene. */
  frame(dt: number, hora: number, dia: number, cam: THREE.Vector3): void {
    this.reloj += dt;
    if (dia !== this.dia) {
      this.dia = dia;
      const planes = staffPlaces(this.L, dia);
      for (const p of this.gente) p.plan = planes.get(p.nombre)!;
    }
    const ojo = this.ojo.copy(cam).sub(this.root.position);
    const act = activityAt(hora);
    let calculado = false;
    const dy = this.root.position.y;
    const e = this.escena;
    const deCerca = enteros(this.gente.map((p) => ({ d: p.g.visible && !p.papel ? p.g.position.distanceTo(ojo) : Infinity, entero: p.f.root.visible })), detalle().enteras, PIEZAS_M);
    this.gente.forEach((p, i) => {
      if (p.papel) {
        // Playing their part: at their place, the part's motion over and over (as in sanctuary 1's team challenges).
        p.alfombra.visible = false;
        p.ligera.entera(p.g.position.distanceTo(ojo));
        p.g.visible = true;
        p.g.position.set(p.papel.x, p.papel.y - dy, p.papel.z);
        p.g.rotation.y = p.papel.yaw;
        p.f.poseAngles(p.papel.motion === "estrella" ? STAR_POSE : motion(p.papel.motion, this.reloj + i));
        p.f.update(dt, 10);
        return;
      }
      if (act !== p.act || !p.vestida) {
        if (act !== p.act) p.espera = hash01(i + 1, Math.floor(hora * 10) + 7) * SALIDA_S;
        p.act = act;
        p.vestida = true;
        // The clothes of their schedule: their trade's at work and training, their own otherwise (Berón 2026-11-24).
        p.f.wear(act === "tareas" || act === "entrenamiento" ? workOutfit(this.areas.get(p.plan[act].area)?.furnish, p.nombre) : undefined);
        p.ligera.olvida();
      }
      if (p.espera > 0) p.espera -= dt;
      const lejos = p.g.position.distanceTo(ojo);
      const ve = lejos < VER_M;
      const a = p.plan[act];
      // Off to their next place: one way worked out per frame; nobody sees it, and they are simply there.
      if (p.espera <= 0 && !p.camino && p.at !== a) {
        const cerca = ve || Math.hypot(a.x - ojo.x, a.y - ojo.y, a.z - ojo.z) < VER_M;
        if (!cerca || igual(p.at, a)) {
          p.at = a;
          this.poner(p);
        } else if (!calculado) {
          calculado = true;
          p.camino = camino(this.L, p.at, a);
          p.at = a;
          p.s = 0;
        }
      }
      if (p.camino) {
        const aqui = along(p.camino, p.s);
        p.s += (aqui.fly ? flightSpeed(p.camino, p.s) : CARRERA.corre) * dt;
        const q = along(p.camino, p.s);
        if (q.done) this.poner(p);
        else {
          p.g.position.set(q.x, q.y, q.z);
          if (!Number.isNaN(q.yaw)) p.g.rotation.y = q.yaw;
          p.alfombra.visible = !!q.fly;
          if (q.fly) p.f.pose("lotus");
          else p.f.run((p.zancada += dt * 14));
        }
      } else if (ve && lejos < GESTOS_M && p.at.pose === "stand") {
        const actos = gestosDe(p.at.work);
        if (actos.length) {
          const ciclo = STEP_SECONDS + 0.8;
          const k = (this.reloj + i * 1.37) / ciclo;
          p.f.poseAngles(gesture(actos[Math.floor(k) % actos.length]!, Math.min(1, (k % 1) * (ciclo / STEP_SECONDS)), this.reloj, false));
        }
      }
      const estorba = !!e && Math.hypot(p.g.position.x - e.x, p.g.position.z - e.z) < 1.3 && Math.abs(p.g.position.y + dy - e.y) < 1.5;
      p.g.visible = ve && !estorba;
      if (!p.g.visible) return;
      if (deCerca.has(i)) {
        p.ligera.entera(p.g.position.distanceTo(ojo));
        // (Out of a light pose, back in their own.)
        if (p.posada) p.f.pose(p.alfombra.visible ? "lotus" : p.at.pose);
        p.posada = false;
        p.f.update(dt);
        return;
      }
      const paso = Math.floor(p.zancada / (Math.PI / 2)) % 4;
      const corre = !!p.camino && !p.alfombra.visible;
      const pose = p.alfombra.visible ? "lotus" : p.at.pose;
      if (p.ligera.ligera(corre ? `correr ${paso}` : pose, p.g.position.distanceTo(ojo), () => (corre ? p.f.run((paso * Math.PI) / 2) : p.f.pose(pose)))) p.posada = true;
    });
  }

  /** Someone takes a part (undefined: back to their day, from where the part left them). */
  papel(nombre: string, papel: Papel | undefined): void {
    const p = this.gente.find((q) => q.nombre === nombre);
    if (!p || (!papel && !p.papel)) return;
    p.papel = papel;
    if (!papel) this.poner(p);
  }

  /** Who would join a team challenge on a floor: first those who work or train there, then whoever is nearest. */
  equipo(area: string, x: number, z: number): string[] {
    const suyo = (p: Persona) => Number(p.plan.tareas.area === area || p.plan.entrenamiento.area === area);
    return [...this.gente].sort((a, b) => suyo(b) - suyo(a) || Math.hypot(a.g.position.x - x, a.g.position.z - z) - Math.hypot(b.g.position.x - x, b.g.position.z - z)).map((p) => p.nombre);
  }

  /** Those round a point of the scene, within `r` m (and 6 m of its height), with no part of their own. */
  alrededor(q: { readonly x: number; readonly y: number; readonly z: number }, r: number): string[] {
    const dy = this.root.position.y;
    return this.gente.filter((p) => !p.papel && Math.abs(p.g.position.y + dy - q.y) < 6 && Math.hypot(p.g.position.x - q.x, p.g.position.z - q.z) < r).map((p) => p.nombre);
  }

  /** Those drawn now (the spells that reveal). */
  seres(): SerEnEscena[] {
    const dy = this.root.position.y;
    return this.gente.filter((p) => p.g.visible).map((p) => ({ nombre: p.nombre, clase: "persona" as const, x: p.g.position.x, y: p.g.position.y + dy, z: p.g.position.z, objeto: p.g, largoM: 1.7 }));
  }

  /** Each one, the floor they are on or going to and their place in it (on their way, the one they go to), in the scene (the Mapa's «Personajes»). */
  lista(): { nombre: string; que: string; area: string; x: number; y: number; z: number }[] {
    const dy = this.root.position.y;
    return this.gente.map((p) => {
      const n = this.areas.get(p.at.area)?.label ?? "su edificio";
      return { nombre: p.nombre, que: p.camino ? `de camino a ${n}` : `en ${n}`, area: p.at.area, x: p.at.x, y: p.at.y + dy, z: p.at.z };
    });
  }
}
