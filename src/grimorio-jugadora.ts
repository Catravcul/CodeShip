import type * as THREE from "three";
import { Grimorio, NO_SE_PUEDE } from "@modules/magia/domain/grimorio";
import { HECHIZOS, TALLA } from "@modules/magia/data/hechizos";
import { HechizoEfectos } from "./adapters/three/hechizo-efecto";
import type { PadGrimorio } from "./ui/game-pad";

/**
 * EL GRIMORIO DE LA JUGADORA en un santuario (T23; docs/design/grimorio.md): sus hechizos (magia/domain/grimorio.ts),
 * el mando que los lanza (`pad`, para `GamePad.use`), el efecto de cada uno alrededor de ella mientras dura su
 * animación, y su **talla**: con el hechizo de talla crece a la de los insectos medianos (×`GRANDE`, unos 4 m: la de la
 * hormiga o la abeja) donde cabe, y vuelve a la suya al lanzarlo otra vez o, sola, al entrar en un área humana (una sala,
 * un piso) o bajo algo más bajo que ella: lo mismo que hacen los insectos encargados al entrar en sus puestos. Ficción.
 */
export const GRANDE = 2.5;
/** Su estatura, m (la figura de Doménica). */
const ALTO_M = 1.6;

export interface GrimorioEntorno {
  /** Lo que dice en pantalla. */
  say(text: string, seconds?: number): void;
  /** ¿Está ahora en un área humana (una sala, un piso), o hay algo encima a menos de `alto` m? Entonces no crece. */
  estrecho(alto: number): boolean;
  /** ¿Puede lanzar ahora (andando, sin reto ni viaje)? */
  libre(): boolean;
}

export class GrimorioJugadora {
  readonly g: Grimorio;
  readonly efectos: HechizoEfectos;
  /** Su talla ahora (1 la suya; `GRANDE` crecida) y la que busca. */
  talla = 1;
  private objetivo = 1;
  private lanzando: { id: string; t: number; dur: number; from: number } | undefined;
  private mira = 0;

  constructor(
    scene: THREE.Object3D,
    private readonly e: GrimorioEntorno,
    guardado?: unknown,
  ) {
    this.g = Grimorio.restore(guardado, HECHIZOS);
    this.efectos = new HechizoEfectos(scene);
  }

  /** Lanza un hechizo (desde el mando o una prueba): true si se lanzó. */
  lanzar(id: string): boolean {
    if (!this.e.libre()) {
      this.e.say("Ahora no puedes lanzar hechizos", 2);
      return false;
    }
    const h = this.g.def(id);
    if (!h) return false;
    if (id === TALLA.id && this.objetivo === 1 && this.e.estrecho(ALTO_M * GRANDE + 0.3)) {
      this.e.say(`«${h.nombre}»: aquí no cabes a la talla de los insectos (un área humana o algo encima); sal a un sitio abierto`, 4);
      return false;
    }
    const r = this.g.lanzar(id);
    if (!r.ok) {
      this.e.say(`«${h.nombre}»: ${NO_SE_PUEDE[r.por]}${r.por === "enfriandose" ? ` (${Math.ceil(this.g.falta(id))} s)` : ""}`, 2.5);
      return false;
    }
    this.empezar(id, h.duracionS);
    if (id === TALLA.id) {
      this.objetivo = this.objetivo === 1 ? GRANDE : 1;
      this.e.say(this.objetivo > 1 ? `«Talla»: creces a la talla de los insectos (×${String(GRANDE).replace(".", ",")}, unos ${(ALTO_M * GRANDE).toFixed(0)} m)` : "«Talla»: vuelves a tu tamaño", 3);
    } else this.e.say(`«${h.nombre}»: ${h.efecto}`, 4);
    return true;
  }

  private empezar(id: string, dur: number): void {
    this.lanzando = { id, t: 0, dur, from: this.talla };
  }

  /** Lo que el mando necesita (ui/game-pad.ts `PadGrimorio`). */
  pad(): PadGrimorio {
    return {
      conocidos: () => this.g.conocidos,
      estado: (id) => ({ fraccion: this.g.fraccion(id), falta: this.g.falta(id), listo: !this.g.porQueNo(id) }),
      energia: () => this.g.energia,
      lanzar: (id) => void this.lanzar(id),
      abierto: (on) => this.e.say(on ? (this.g.conocidos.length ? "Grimorio: tus hechizos, a la derecha" : "Grimorio vacío: aún no conoces hechizos") : "Mando: vuelven tus botones", 2),
    };
  }

  /** Cada fotograma: pasa el tiempo, anima su talla y el efecto alrededor de ella (sus pies en `p`). */
  frame(dt: number, p: { x: number; y: number; z: number }): void {
    this.g.tick(dt);
    // Crecida y en un sitio estrecho: el hechizo la devuelve sola a su tamaño (sin coste), como a los insectos.
    if (this.objetivo > 1 && (this.mira -= dt) <= 0) {
      this.mira = 0.25;
      if (this.e.estrecho(ALTO_M * GRANDE + 0.3)) {
        this.objetivo = 1;
        this.empezar(TALLA.id, TALLA.duracionS);
        this.e.say("Tu hechizo de talla te devuelve a tu tamaño para entrar en el área humana", 3);
      }
    }
    this.efectos.empezar();
    const l = this.lanzando;
    if (l) {
      l.t += dt;
      const u = Math.min(1, l.t / l.dur);
      if (l.id === TALLA.id) this.talla = l.from + (this.objetivo - l.from) * (u * u * (3 - 2 * u));
      this.efectos.poner(l.id, p, ALTO_M * Math.max(this.talla, 1), u);
      if (u >= 1) this.lanzando = undefined;
    }
    if (!this.lanzando) this.talla = this.objetivo;
    this.efectos.terminar();
  }

  /** Aprende un hechizo (el que le enseña un insecto al vincularse); true si es nuevo. */
  aprender(id: string): boolean {
    return this.g.aprender(id);
  }
}
