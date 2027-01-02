import type * as THREE from "three";
import type { Sitio } from "./escena-propia";
import { GentePropia, nombreHumano, type PuestoGente } from "./gente-propia";
import { repartir, salvo, type Corro, type Pisa } from "@modules/personajes/domain/corros";
import { S1_DAY_REAL_S } from "@modules/sanctuary-one/domain/motion";

/**
 * THE HUMANS OF A SANCTUARY THAT GATHER IN CORROS (reglas.md §6.6): a scene gives who they are, its corros and where one can
 * stand (modules/<escenario>/application/gente.ts), and everyone gets a place in each part of the day
 * (personajes/domain/corros.ts); gente-propia.ts draws them and takes them from one to the next.
 */
export interface Reunion {
  readonly quienes: readonly string[];
  readonly corros: readonly Corro[];
  readonly pisa: Pisa;
  /** Where one arrives: left clear. */
  readonly llega: { readonly x: number; readonly z: number };
  /** Who is somewhere else in the scene now, with a workday of their own: not here. */
  ausente?(nombre: string): boolean;
}
/** How far before someone one appears going to them from the Mapa, m. */
const ANTE_M = 2.4;

export class GenteEscena extends GentePropia {
  private hora = 9;
  private jornada = 0;

  constructor(private readonly r: Reunion) {
    const pisa = salvo(r.pisa, r.llega);
    let dia = NaN;
    let plan: ReturnType<typeof repartir> | undefined;
    /** The corro someone at that point is in. */
    const corroEn = (x: number, z: number, y: number): Corro | undefined => r.corros.find((c) => Math.hypot(x - c.x, z - c.z) < c.r + 1 && (c.y === undefined || Math.abs(c.y - y) < 1.5));
    super(
      {
        nombre: "gente",
        puesto(nombre, _, act, d): PuestoGente | undefined {
          if (r.ausente?.(nombre)) return undefined;
          if (d !== dia || !plan) [dia, plan] = [d, repartir(r.quienes, r.corros, pisa, d)];
          const p = plan.get(nombre)![act];
          return { zona: p.corro.id, sitio: p.corro.sitio, x: p.x, y: p.y, z: p.z, yaw: p.yaw, hace: p.hace === "laboratorio" ? "trabajar" : p.hace };
        },
        // (Where nobody could stand they do not walk either: they take the carpet.)
        suelo(x, z, y) {
          const c = corroEn(x, z, y);
          return c && pisa(x, z, c);
        },
      },
      r.quienes,
    );
  }

  /** In a scene with no clock: the workday's own. */
  pasa(dt: number, cam: THREE.Vector3): void {
    this.hora += (24 * dt) / S1_DAY_REAL_S;
    if (this.hora >= 24) [this.hora, this.jornada] = [this.hora % 24, this.jornada + 1];
    this.frame(dt, this.hora, this.jornada, cam);
  }
  /** The hour here (also her masters'). */
  get horaAqui(): number {
    return this.hora;
  }
  /** Live checks: to an hour. */
  ponerHora(h: number): void {
    this.hora = h;
  }

  /** Their rows of the Mapa. */
  sitios(): Sitio[] {
    return this.lista().map((p) => ({ id: `persona:${p.nombre}`, label: nombreHumano(p.nombre), desc: `Ahora ${p.que}`, x: p.x, z: p.z, r: 2, cat: "Personajes" }));
  }
  /** Where someone is now. */
  en(nombre: string): { readonly vuela: boolean; readonly x: number; readonly y: number; readonly z: number } | undefined {
    return this.lista().find((p) => p.nombre === nombre);
  }
  /** Before one of `sitios`, looking at them (from a side with ground to stand on). */
  ante(id: string): { readonly x: number; readonly z: number; readonly yaw: number } | undefined {
    const p = id.startsWith("persona:") ? this.en(id.slice(8)) : undefined;
    if (!p) return undefined;
    for (let k = 0; k < 12; k++) {
      const [x, z] = [p.x + Math.sin(k * 0.52) * ANTE_M, p.z + Math.cos(k * 0.52) * ANTE_M];
      if (this.r.corros.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + ANTE_M && this.r.pisa(x, z, c) !== undefined)) return { x, z, yaw: Math.atan2(x - p.x, z - p.z) };
    }
    return { x: p.x, z: p.z + ANTE_M, yaw: 0 };
  }
}
