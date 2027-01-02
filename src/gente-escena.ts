import type * as THREE from "three";
import type { Sitio } from "./escena-propia";
import { GentePropia, nombreHumano, type PuestoGente } from "./gente-propia";
import type { Activity, Waypoint } from "@modules/sanctuary-one/domain/motion";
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
  /** The building she is in, if its rooms are open (`zona`: the id of its corro, if it has one): these many people are in it, each at their spot, and they go by its doors. */
  dentro?(): EdificioAbierto | undefined;
}
export interface EdificioAbierto {
  readonly zona: string;
  readonly puestos: readonly PuestoGente[];
  /** By its doors, between two of its spots; with one missing, from or to outside. */
  ruta(de: PuestoGente | undefined, a: PuestoGente | undefined): readonly Waypoint[];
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
    /** Who is in the open building at an hour, and at which spot: those whose corro it is, and others up to fill it; by night, no one. */
    let lista: { readonly b: EdificioAbierto; readonly act: Activity; readonly plan: unknown; readonly en: ReadonlyMap<string, PuestoGente> } | undefined;
    const enEdificio = (b: EdificioAbierto, act: Activity): ReadonlyMap<string, PuestoGente> => {
      if (lista?.b !== b || lista.act !== act || lista.plan !== plan) {
        const suyo = (n: string): boolean => plan!.get(n)![act].corro.id === b.zona;
        const quienes = act === "dormir" ? [] : r.quienes.filter((n) => !r.ausente?.(n)).sort((p, q) => Number(suyo(q)) - Number(suyo(p)));
        lista = { b, act, plan, en: new Map(quienes.slice(0, b.puestos.length).map((n, k) => [n, b.puestos[(k + dia) % b.puestos.length]!])) };
      }
      return lista.en;
    };
    /** The corro someone at that point is in. */
    const corroEn = (x: number, z: number, y: number): Corro | undefined => r.corros.find((c) => Math.hypot(x - c.x, z - c.z) < c.r + 1 && (c.y === undefined || Math.abs(c.y - y) < 1.5));
    super(
      {
        nombre: "gente",
        puesto(nombre, _, act, d): PuestoGente | undefined {
          if (r.ausente?.(nombre)) return undefined;
          if (d !== dia || !plan) [dia, plan] = [d, repartir(r.quienes, r.corros, pisa, d)];
          const p = plan.get(nombre)![act];
          const b = r.dentro?.();
          if (b) {
            const q = enEdificio(b, act).get(nombre);
            // (Its plaza is under its rooms now.)
            if (q || p.corro.id === b.zona) return q;
          }
          return { zona: p.corro.id, sitio: p.corro.sitio, x: p.x, y: p.y, z: p.z, yaw: p.yaw, hace: p.hace === "laboratorio" ? "trabajar" : p.hace };
        },
        // (Where nobody could stand they do not walk either: they take the carpet.)
        suelo(x, z, y) {
          const c = corroEn(x, z, y);
          return c && pisa(x, z, c);
        },
        ruta(de, a) {
          const b = r.dentro?.();
          // (Who comes or goes does it by its entrance, never over its domes.)
          const [p, q] = [de, a].map((o) => (b && o.zona === b.zona && o.dentro ? o : undefined));
          return b && (p || q) ? b.ruta(p, q) : undefined;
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
  /** A building has just been opened or closed: everyone to their place at once (she does not see them go through its walls). */
  recolocarTodos(zona: string): void {
    for (const z of new Set([zona, ...this.r.corros.map((c) => c.id)])) this.recolocar(z);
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
