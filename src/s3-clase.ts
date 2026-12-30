import * as THREE from "three";
import { ElementalesVista } from "./adapters/three/elementales";
import { ImpulsoVuelo } from "./adapters/three/impulso-vuelo";
import { GuideBeacon } from "./adapters/three/guide-beacon";
import type { TrainerCrowd } from "./adapters/three/s3-trainers";
import type { Actor } from "./adapters/three/s3-stage";
import type { S3Maestros } from "./adapters/three/s3-maestros";
import { HECHIZOS } from "@modules/magia/data/hechizos";
import { Grimorio } from "@modules/magia/domain/grimorio";
import { ELEMENTALES, ELEMENTOS, ensenar, type Elemento, type Mar } from "@modules/magia/domain/elementales";
import { CLASE, enHoraDeClase, lanzaEntre, lanzadorEnClase, profesoresDelDia, sitioEnClase, type P3, type Profesor } from "@modules/aerial-sanctuary/application/clase-elementales";
import type { Hace } from "@modules/aerial-sanctuary/application/maestros";

/**
 * LA CLASE DE ELEMENTALES SOBRE EL MAR EN LA ESCENA (D7 y D1; application/clase-elementales.ts,
 * docs/design/santuario3-iniciacion.md «La clase de elementales»). De 16 a 18 los cuatro profesores del día, insectos
 * y personas por igual, salen de la montaña con los recién llegados y, en su corro en el aire sobre el mar, lanzan su
 * elemental mar adentro por turnos (magia: `ElementalesVista`); a ella, si está en la clase, cada uno le enseña el suyo
 * (`ensenar`, de su grimorio al de ella). Los insectos van con su jornada (application/maestros.ts: fuera, con la forma de
 * su especie); las personas, prestadas por su grupo (s3-trainers.ts `lend`), vuelan con el control de gravedad como ella:
 * por la compuerta si están en la nave, y vuelven al acabar. Un haz marca la clase mientras le falte algún elemental.
 */
const VUELA_MS = 45;
/** Lo que dura su gesto de lanzar (s). */
const LANZA_S = 0.9;

interface Persona {
  readonly p: Profesor;
  readonly actor: Actor;
  /** De dónde salió (para volver), y por dónde va: sus puntos, y dónde cruza el túnel (de un punto al siguiente, de golpe). */
  readonly origen: THREE.Vector3;
  camino: { x: number; y: number; z: number; tunel?: boolean }[];
  i: number;
  fase: "va" | "clase" | "vuelve";
  zancada: number;
  lanza: number;
  impulso?: ImpulsoVuelo;
}

export interface SalidaMontana {
  readonly dentro: P3;
  readonly fuera: P3;
}

/** Desde más lejos no se ven sus impulsos, m. */
const IMPULSO_VE_M = 300;

export class S3Clase {
  readonly vista: ElementalesVista;
  readonly beacon = new GuideBeacon(3);
  /** Los grimorios de los profesores (D1: todos saben los cuatro), por id. */
  private readonly grimorios = new Map<string, Grimorio>();
  private readonly personas: Persona[] = [];
  /** El día de la clase que ya se anunció. */
  private anunciada = -1;
  /** Lo que se le ha enseñado hoy (para el rótulo y los recorridos). */
  readonly aprendidos: { quien: string; elemento: Elemento }[] = [];
  private e = 0;

  constructor(
    islas: THREE.Object3D,
    readonly centro: P3 | undefined,
    private readonly o: {
      readonly mar: () => Mar;
      readonly salidas: readonly SalidaMontana[];
      readonly dentroDeLaNave: (x: number, z: number) => boolean;
      readonly crowd: TrainerCrowd;
      readonly maestros: S3Maestros;
      readonly alumna: Grimorio;
      readonly say: (text: string, s?: number) => void;
      readonly nombre: (id: string) => string;
      /** Si puede oír un aviso ahora (libre, sin un reto abierto). */
      readonly libre: () => boolean;
    },
  ) {
    this.vista = new ElementalesVista(islas);
    islas.add(this.beacon.root);
    o.maestros.alLanzar = (h) => this.lanzaInsecto(h);
  }

  private grimorioDe(id: string): Grimorio {
    let g = this.grimorios.get(id);
    if (!g) {
      g = new Grimorio(HECHIZOS, { conocidos: ELEMENTOS.map((e) => ELEMENTALES[e].hechizo) });
      this.grimorios.set(id, g);
    }
    return g;
  }

  private lanzaInsecto(h: Hace): void {
    if (!this.centro || h.slot === undefined || !h.lanza) return;
    const l = lanzadorEnClase(h.id, this.centro, h.slot, Math.max(1.5, h.talla * 0.45));
    this.lanza(h.id, h.lanza, { ...l, desde: { x: h.x + (l.desde.x - sitioEnClase(this.centro, h.slot).at.x), y: h.y + Math.max(1.5, h.talla * 0.45), z: h.z + (l.desde.z - sitioEnClase(this.centro, h.slot).at.z) } });
  }

  private cuerpo?: { x: number; y: number; z: number };

  /** Lanza su elemental (con el mar: si no es seguro, nada) y, si ella está en la clase, se lo enseña. */
  private lanza(id: string, e: Elemento, l: Parameters<ElementalesVista["lanzar"]>[0]): void {
    this.vista.lanzar(l, e, { mar: this.o.mar() });
    const b = this.cuerpo;
    if (!b || !this.centro || Math.hypot(b.x - this.centro.x, b.z - this.centro.z) > CLASE.alcanceAlumnaM) return;
    const h = ELEMENTALES[e].hechizo;
    if (ensenar(this.grimorioDe(id), this.o.alumna, h) === "aprendido") {
      this.aprendidos.push({ quien: id, elemento: e });
      this.o.say(`${this.o.nombre(id)} te enseña «${ELEMENTALES[e].nombre}»: ${ELEMENTALES[e].como}. Lánzalo desde el grimorio, en el aire sobre el mar`, 6);
    }
  }

  /** Cada fotograma: la hora y el día del reloj, y dónde está ella. */
  update(dt: number, hour: number, dia: number, body: { x: number; y: number; z: number }): void {
    this.cuerpo = body;
    this.vista.update(dt);
    const C = this.centro;
    const en = !!C && enHoraDeClase(hour);
    const profs = profesoresDelDia(dia);
    const falta = profs.some((p) => !this.o.alumna.conoce(ELEMENTALES[p.elemento].hechizo));
    this.beacon.update(dt, en && falta && C ? { x: C.x, y: C.y - CLASE.alturaM, z: C.z } : undefined);
    if (en && this.anunciada !== Math.floor(dia) && this.o.libre()) {
      this.anunciada = Math.floor(dia);
      const quien = profs.map((p) => `${this.o.nombre(p.quien.id)} (${ELEMENTALES[p.elemento].nombre.toLowerCase()})`).join(", ");
      this.o.say(`Clase de elementales sobre el mar, con los recién llegados: ${quien}. Vuela con ellos hasta el haz`, 7);
    }
    const e0 = this.e;
    this.e = en ? (hour - CLASE.desde) * 60 : 0;
    // Las personas de la clase: salen al empezar, vuelven al acabar.
    if (en && C) {
      for (const p of profs) {
        // Una persona prestada a un reto (su escenario la mueve) no sale.
        if (p.quien.tipo !== "humano" || this.personas.some((q) => q.p.quien.id === p.quien.id) || this.o.crowd.isLent(p.quien.id)) continue;
        const actor = this.o.crowd.lend(p.quien.id, true);
        if (!actor) continue;
        const origen = actor.rig.position.clone();
        const slot = sitioEnClase(C, p.slot).at;
        this.personas.push({ p, actor, origen, camino: this.camino(origen, slot), i: 0, fase: "va", zancada: 0, lanza: 0 });
      }
    }
    for (const q of [...this.personas]) {
      const hoy = profs.some((p) => p.quien.id === q.p.quien.id);
      if ((!en || !hoy) && q.fase !== "vuelve") {
        q.fase = "vuelve";
        q.camino = this.vuelta(q.origen);
        q.i = 0;
      }
      this.mueve(q, dt, e0, this.e);
      if (q.fase === "vuelve" && q.i >= q.camino.length) {
        q.actor.rig.position.copy(q.origen);
        this.o.crowd.lend(q.p.quien.id, false);
        q.impulso?.dispose();
        this.personas.splice(this.personas.indexOf(q), 1);
      }
    }
  }

  /** De `a` a `b` volando; si `a` está en la nave, por la compuerta más cerca (el túnel, de golpe). */
  private camino(a: { x: number; y: number; z: number }, b: P3): { x: number; y: number; z: number; tunel?: boolean }[] {
    if (!this.o.dentroDeLaNave(a.x, a.z)) return [{ x: b.x, y: b.y, z: b.z }];
    const g = [...this.o.salidas].sort((x, y) => Math.hypot(x.dentro.x - a.x, x.dentro.z - a.z) - Math.hypot(y.dentro.x - a.x, y.dentro.z - a.z))[0];
    if (!g) return [{ x: b.x, y: b.y, z: b.z }];
    return [{ ...g.dentro }, { ...g.fuera, tunel: true }, { x: b.x, y: b.y, z: b.z }];
  }

  /** De vuelta a `origen`: si está en la nave, por la boca de fuera de la compuerta más cerca y su túnel. */
  private vuelta(origen: THREE.Vector3): { x: number; y: number; z: number; tunel?: boolean }[] {
    const o = { x: origen.x, y: origen.y, z: origen.z };
    if (!this.o.dentroDeLaNave(o.x, o.z)) return [o];
    const g = [...this.o.salidas].sort((x, y) => Math.hypot(x.dentro.x - o.x, x.dentro.z - o.z) - Math.hypot(y.dentro.x - o.x, y.dentro.z - o.z))[0];
    return g ? [{ ...g.fuera }, { ...g.dentro, tunel: true }, o] : [o];
  }

  private mueve(q: Persona, dt: number, e0: number, e1: number): void {
    const rig = q.actor.rig;
    const fig = q.actor.fig;
    q.zancada += dt * 6;
    const t = q.camino[q.i];
    if (!t) {
      if (q.fase === "va") q.fase = "clase";
      if (q.fase !== "clase" || !this.centro) return;
      // En su sitio del corro, mirando mar adentro; lanza en su turno.
      const s = sitioEnClase(this.centro, q.p.slot);
      rig.position.set(s.at.x, s.at.y + Math.sin(e1 * 0.9 + q.p.slot) * 0.4, s.at.z);
      rig.rotation.y = s.yaw;
      if (lanzaEntre(q.p.slot, e0, e1)) {
        q.lanza = LANZA_S;
        this.lanza(q.p.quien.id, q.p.elemento, lanzadorEnClase(q.p.quien.id, this.centro, q.p.slot, 1.3));
      }
      q.lanza = Math.max(0, q.lanza - dt);
      if (q.lanza > 0) fig.pose("reach");
      else fig.fly(q.zancada / 6, { adelante: 0, lado: 0 });
      fig.update(dt);
      this.impulsa(q, dt);
      return;
    }
    if (t.tunel) {
      // El túnel de la compuerta: de una boca a la otra.
      rig.position.set(t.x, t.y, t.z);
      q.i++;
      return;
    }
    const dx = t.x - rig.position.x;
    const dy = t.y - rig.position.y;
    const dz = t.z - rig.position.z;
    const d = Math.hypot(dx, dy, dz);
    const go = VUELA_MS * dt;
    if (d <= go) {
      rig.position.set(t.x, t.y, t.z);
      q.i++;
    } else {
      rig.position.x += (dx / d) * go;
      rig.position.y += (dy / d) * go;
      rig.position.z += (dz / d) * go;
      rig.rotation.y = Math.atan2(dx, dz);
    }
    fig.fly(q.zancada / 6, { adelante: Math.hypot(dx, dz) / Math.max(d, 1e-6), lado: 0 }, true);
    fig.update(dt);
    this.impulsa(q, dt);
  }

  /** El aire que aparta y los impulsos que da (impulso-vuelo.ts). */
  private impulsa(q: Persona, dt: number): void {
    const rig = q.actor.rig;
    if (!q.impulso && rig.parent) rig.parent.add((q.impulso = new ImpulsoVuelo()).root);
    const b = this.cuerpo;
    const seVe = rig.visible && !!b && Math.hypot(b.x - rig.position.x, b.y - rig.position.y, b.z - rig.position.z) < IMPULSO_VE_M;
    q.impulso?.update(dt, seVe ? rig.position : undefined, 1.7);
  }

  /** Para los recorridos: dónde es, quiénes enseñan hoy y dónde están las personas. */
  estado(dia: number): { centro?: P3; profesores: { id: string; tipo: string; elemento: Elemento; slot: number }[]; personas: { id: string; fase: string; x: number; y: number; z: number }[]; vivos: number; aprendidos: { quien: string; elemento: Elemento }[] } {
    return {
      ...(this.centro ? { centro: this.centro } : {}),
      profesores: profesoresDelDia(dia).map((p) => ({ id: p.quien.id, tipo: p.quien.tipo, elemento: p.elemento, slot: p.slot })),
      personas: this.personas.map((q) => ({ id: q.p.quien.id, fase: q.fase, x: q.actor.rig.position.x, y: q.actor.rig.position.y, z: q.actor.rig.position.z })),
      vivos: this.vista.vivos.length,
      aprendidos: [...this.aprendidos],
    };
  }
}
