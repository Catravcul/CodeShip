import * as THREE from "three";
import type { SerEnEscena } from "./grimorio-jugadora";
import { personFigure, type CubeFigure } from "./adapters/three/interior/figure";
import { detalle } from "./adapters/three/detalle-mundo";
import { PersonaLigera } from "./adapters/three/persona-ligera";
import { enteros } from "@modules/settings/domain/detalle";
import { motion } from "./adapters/three/interior/step-show";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { lookOf } from "@modules/sanctuary-one/data/looks";
import { activityAt, along, hash01, route, type Activity, type Route, type Waypoint } from "@modules/sanctuary-one/domain/motion";
import { CARRERA } from "@modules/aerial-sanctuary/domain/carrera";
import { ASANAS } from "@modules/body/data/asanas";
import { Caminos, type PuntoPlano } from "@modules/lengai/domain/caminos";
import { plazaSabana, type AreaSabana, type EdificioSabana, type Hace } from "@modules/lengai/domain/jornada-sabana";
import type { JuntoA } from "@modules/sabana/domain/junto-persona";
import { EDIFICIOS_JORNADA } from "@modules/sabana/domain/pisos-edificios";

/**
 * LOS HUMANOS DE LA SABANA (Berón 2026-12-20: «agrega a los humanos a la nueva sabana»; 2026-12-26, traídos de la de Lengai):
 * los del santuario 1, cada uno con su modelo (personajes.md), hacen su jornada en los edificios-árbol
 * (lengai/domain/jornada-sabana.ts): corren a su sitio (D47, a la carrera) por las escaleras, rampas y puentes de verdad
 * (lengai/domain/caminos.ts), y allí hacen lo suyo: yoga, meditación, fuerza, lucha, laboratorio, estudio y mirar; y en
 * casa (las Residencias o la Matriz), comer sentados en su silla y dormir tumbados en su cama.
 *
 * Aquí los edificios están a 2–3 km: de uno a otro viajan como ella, por el Mapa, de la puerta de uno a la del otro. Y
 * solo se dibuja el exterior más cercano: los de los demás edificios no se dibujan, y sin nadie que los vea pasan a su
 * sitio sin calcular el camino.
 */
const ALTURA_FIGURA_M = 1.78;
/** Each building's ways, worked out the first time someone goes there. */
const CAMINOS = new Map<EdificioSabana, Caminos>();
function caminosDe(ed: EdificioSabana): Caminos {
  let c = CAMINOS.get(ed);
  if (!c) CAMINOS.set(ed, (c = new Caminos(EDIFICIOS_JORNADA[ed].plano)));
  return c;
}
/** Up to this many real seconds before each one sets off (they finish what they are doing; as in the 1). */
const SALIDA_S = 4;
/** Farther than this from the camera they are not drawn, m. */
const VER_M = 400;
/** Farther than this nobody is drawn whole, m (and no more than the «Detalle del mundo» setting says). */
const PIEZAS_M = 30;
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
  /** The same in one light mesh, for when they are not among the nearest. */
  readonly ligera: PersonaLigera;
  act: Activity;
  sitio: Sitio;
  espera: number;
  /** The way is worked out in two legs: down to this building's foot, and then on to `destino`'s. */
  destino?: Sitio;
  /** The building it stands in now (between two, the one its way is in). */
  en: EdificioSabana;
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
  const e = EDIFICIOS_JORNADA[area.edificio].plano;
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
  if (!ps) plazas.set(area.id, (ps = caminosDe(area.edificio).plazas(area.piso, area.aforo)));
  const p = ps[Math.min(hueco, ps.length - 1)]!;
  const s = e.aEscena(p.bx, p.by);
  const m = e.aEscena(p.mira.bx, p.mira.by);
  return { area, en: p, x: s.x, y: p.z, z: s.z, yaw: Math.atan2(m.x - s.x, m.z - s.z), mira: m };
}

/** A way of the plan as the scene's points. */
const enEscena = (ed: EdificioSabana, pts: readonly PuntoPlano[]): Waypoint[] =>
  pts.map((p) => {
    const s = EDIFICIOS_JORNADA[ed].plano.aEscena(p.bx, p.by);
    return { x: s.x, y: p.z, z: s.z };
  });

/** The still pose of each doing (what moves is done standing). */
const posturaDe = (hace: Hace): "sit" | "lotus" | "supine" | "stand" => (hace === "comer" ? "sit" : hace === "meditar" || hace === "estudiar" ? "lotus" : hace === "dormir" ? "supine" : "stand");

export class PersonasSabana {
  readonly root = new THREE.Group();
  private readonly gente: Persona[] = [];
  private reloj = 0;
  private dia = 0;

  /** `suelo`: the ground's height of each building's clearing (its floors stand over it). */
  constructor(
    hora: number,
    private readonly suelo: Readonly<Record<EdificioSabana, number>>,
  ) {
    this.root.name = "humanos-sabana";
    const act = activityAt(hora);
    for (const nombre of STAFF) {
      const f = personFigure(nombre);
      const g = new THREE.Group();
      g.scale.setScalar(lookOf(nombre).height / ALTURA_FIGURA_M);
      g.add(f.root);
      this.root.add(g);
      const sitio = sitioDe(nombre, act, 0);
      const p: Persona = { nombre, f, g, ligera: new PersonaLigera(f, g), act, sitio, en: sitio.area.edificio, espera: 0, s: 0, zancada: 0 };
      this.poner(p);
      this.gente.push(p);
    }
  }

  private poner(p: Persona): void {
    p.en = p.sitio.area.edificio;
    p.g.position.set(p.sitio.x, p.sitio.y + this.suelo[p.en], p.sitio.z);
    p.g.rotation.y = p.sitio.yaw;
    p.haciendo = undefined;
  }

  /** Sets off towards its next place: the leg in the building drawn now is walked, the rest is travelled at once. */
  private salir(p: Persona, b: Sitio, dibujado: EdificioSabana | undefined): void {
    const a = p.sitio;
    const [ea, eb] = [a.area.edificio, b.area.edificio];
    p.sitio = b;
    p.s = 0;
    if (ea === eb) {
      if (ea !== dibujado) return this.poner(p);
      const c = caminosDe(ea);
      p.camino = route(enEscena(ea, c.ruta(a.en, b.en) ?? [a.en, b.en]));
      return;
    }
    if (ea === dibujado) {
      const c = caminosDe(ea);
      p.destino = b;
      p.camino = route(enEscena(ea, c.ruta(a.en, c.pie) ?? [a.en, c.pie]));
      return;
    }
    this.llegar(p, b, dibujado);
  }

  /** At the foot of its next building: up to its place, walking if that building is drawn. */
  private llegar(p: Persona, b: Sitio, dibujado: EdificioSabana | undefined): void {
    p.destino = undefined;
    p.s = 0;
    p.en = b.area.edificio;
    if (p.en !== dibujado) return this.poner(p);
    const c = caminosDe(p.en);
    p.camino = route(enEscena(p.en, c.ruta(c.pie, b.en) ?? [c.pie, b.en]));
  }

  /**
   * The day's plans change at midnight (D148: another room each day). `edificio`: the id of the building drawn now (or
   * whose room she is in): only its people are drawn.
   */
  frame(dt: number, hora: number, dia: number, cam: THREE.Vector3, edificio: string | undefined): void {
    const dibujado = (Object.keys(EDIFICIOS_JORNADA) as EdificioSabana[]).find((k) => EDIFICIOS_JORNADA[k].id === edificio);
    this.reloj += dt;
    this.dia = dia;
    const act = activityAt(hora);
    let calculado = false;
    const deCerca = enteros(this.gente.map((p) => ({ d: p.g.visible ? p.g.position.distanceTo(cam) : Infinity, entero: p.f.root.visible })), detalle().enteras, PIEZAS_M);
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
        const b = p.pendiente;
        p.pendiente = undefined;
        this.salir(p, b, dibujado);
      }
      // Nobody sees the rest of a way in a building not drawn any more.
      if (p.camino && p.en !== dibujado) {
        p.camino = undefined;
        if (p.destino) this.llegar(p, p.destino, dibujado);
        else this.poner(p);
      }
      const lejos = p.g.position.distanceTo(cam);
      p.g.visible = p.en === dibujado && lejos < VER_M;
      if (p.camino) {
        p.s += CARRERA.corre * dt;
        const q = along(p.camino, p.s);
        if (q.done) {
          p.camino = undefined;
          if (p.destino) return this.llegar(p, p.destino, dibujado);
          this.poner(p);
        } else {
          p.g.position.set(q.x, q.y + this.suelo[p.en], q.z);
          if (!Number.isNaN(q.yaw)) p.g.rotation.y = q.yaw;
          p.zancada += dt * 14;
          if (deCerca.has(i)) {
            p.ligera.entera(lejos);
            p.f.run(p.zancada);
            p.haciendo = "correr";
            p.f.update(dt);
          } else if (p.g.visible) {
            const paso = Math.floor(p.zancada / (Math.PI / 2)) % 4;
            if (p.ligera.ligera(`correr ${paso}`, lejos, () => p.f.run((paso * Math.PI) / 2))) p.haciendo = undefined;
          }
          return;
        }
      }
      if (!p.g.visible) return;
      if (deCerca.has(i)) {
        p.ligera.entera(lejos);
        this.hacer(p, i, p.sitio.area.hace);
        p.f.update(dt);
      } else {
        const pose = posturaDe(p.sitio.area.hace);
        if (p.ligera.ligera(pose, lejos, () => p.f.pose(pose))) p.haciendo = undefined;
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
        const pose = posturaDe(hace);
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

  /** Of those drawn, only the ones standing where `f` says (their scene position). */
  solo(f: (x: number, y: number, z: number) => boolean): void {
    for (const p of this.gente) p.g.visible &&= f(p.g.position.x, p.g.position.y, p.g.position.z);
  }

  /** Those drawn now (the spells that reveal). */
  seres(): SerEnEscena[] {
    return this.gente.filter((p) => p.g.visible).map((p) => ({ nombre: p.nombre, clase: "persona" as const, x: p.g.position.x, y: p.g.position.y, z: p.g.position.z, objeto: p.g, largoM: 1.7 }));
  }

  /** Each one, where they are now and what they do (the Mapa's «Personajes»). */
  lista(): (JuntoA & { nombre: string; edificio: string; que: string })[] {
    return this.gente.map((p) => {
      const s = p.pendiente ?? p.sitio;
      const n = s.area.nombre;
      const lugar = p.camino || p.pendiente ? `de camino ${n.startsWith("el ") ? `al ${n.slice(3)}` : `a ${n}`}` : `en ${n}`;
      const { x, y, z } = p.g.position;
      const e = EDIFICIOS_JORNADA[p.en];
      // On their way, right where they are; at their place, the floor they came to it by (beside their bed or chair).
      const en = p.sitio.en;
      const junto = p.camino ? { y, acceso: { x, z } } : { y: en.z + this.suelo[p.en], acceso: e.plano.aEscena(en.bx, en.by) };
      return { nombre: p.nombre, edificio: e.id, x, z, ...junto, que: lugar, mira: p.camino ? s.mira : p.sitio.mira };
    });
  }
}
