import { CUADRILLA, NACEN, type Ser } from "../data/neutrales";
import type { Rol } from "../data/ejercito";
import { mide } from "./duelos-fauna";
import type { Animal, FaunaCampo } from "./fauna-campo";
import { siguienteRol } from "./roles";
import type { Punto, Terreno } from "./terreno";

/** Someone yet to be born: whom, for which land, and when (s of the match). */
export interface Nacimiento {
  readonly lado: number;
  readonly cual: Exclude<Ser, "titan">;
  readonly enS: number;
  readonly quienes: readonly Animal[];
}

export interface PersonaMapa {
  readonly id: string;
  readonly nivel: number;
}
/** One of the open world whom nobody plays, on the field with their crew. */
export interface PersonaNeutral extends Punto {
  readonly id: string;
  x: number;
  z: number;
  yaw: number;
  andando: boolean;
  /** Who they are in the match, with the level they have now (domain/externos.ts). */
  readonly quien: PersonaMapa;
  rol: Rol;
}
/** Some of them together, going round the habitats. */
interface Cuadrilla {
  readonly gente: readonly PersonaNeutral[];
  x: number;
  z: number;
  puesto: number;
  queda: number;
}

/**
 * NEVAEH'S SIDE (data/neutrales.ts; docs/design/macrocosmos.md §7.17): when each of those she makes is born and comes to
 * its post, and the people of the open world nobody plays, who go round the habitats in crews, each with a role that
 * changes with the working day. They take no side and nobody can challenge the people. The titans: domain/titanes.ts.
 */
export class Neutrales {
  /** Yet to be born, in order. */
  readonly nacen: Nacimiento[] = [];
  /** Born, waiting for their turn to come in. */
  private salen: { readonly a: Animal; readonly enS: number }[] = [];
  private readonly cuadrillas: readonly Cuadrilla[];
  readonly gente: readonly PersonaNeutral[];
  private readonly puestos: readonly Punto[];

  constructor(private readonly fauna: FaunaCampo, private readonly t: Terreno, personas: readonly PersonaMapa[], private readonly nace: (n: Nacimiento) => void) {
    for (const cual of ["quimera", "abominacion"] as const) {
      const cuantos = new Map<number, number>();
      // The easiest groups first: they are beaten first too.
      for (const m of fauna.manadas.filter((x) => x.con === cual).sort((x, y) => x.nivel - y.nivel || x.grupo.length - y.grupo.length)) {
        const quienes = m.grupo.filter((a) => a.grande && a.fuera === "lejos");
        if (!quienes.length) continue;
        const i = cuantos.get(m.casa.lado) ?? 0;
        cuantos.set(m.casa.lado, i + 1);
        this.nacen.push({ lado: m.casa.lado, cual, enS: NACEN[cual].primeraS + i * NACEN[cual].cadaS + m.casa.lado * NACEN.porTierraS, quienes });
      }
    }
    this.nacen.sort((a, b) => a.enS - b.enS || a.lado - b.lado);
    // In front of each habitat, where one may walk to from the first base: none in the water, none in a lair.
    const c = t.campoA(t.bases[0]!.x, t.bases[0]!.z);
    this.puestos = t.habitats.filter((h) => h.nucleo !== "guarida").map((h) => t.pisable(h.x, h.z + h.nucleoM + 9)).filter((q) => c[t.celda(q.x, q.z)]! >= 0);
    const n = this.puestos.length ? Math.ceil(personas.length / CUADRILLA.van) : 0;
    this.cuadrillas = Array.from({ length: n }, (_, i) => {
      const puesto = Math.floor((i * this.puestos.length) / n);
      const { x, z } = this.puestos[puesto]!;
      const gente: PersonaNeutral[] = [];
      for (const quien of personas.filter((_p, j) => j % n === i)) gente.push({ id: quien.id, quien, x, z, yaw: 0, andando: false, rol: siguienteRol(gente.map((p) => ({ profesion: p.rol })), {}) });
      gente.forEach((p, j) => Object.assign(p, this.sitio({ x, z }, j)));
      return { gente, x, z, puesto, queda: CUADRILLA.quedaS * (0.5 + i / n) };
    });
    this.gente = this.cuadrillas.flatMap((q) => q.gente);
  }

  avanza(tiempo: number, dt: number): void {
    while (this.nacen[0] && this.nacen[0].enS <= tiempo) {
      const n = this.nacen.shift()!;
      n.quienes.forEach((a, i) => (i ? this.salen.push({ a, enS: tiempo + i * NACEN.trasS }) : this.fauna.entra(a)));
      this.nace(n);
    }
    if (this.salen.length) this.salen = this.salen.filter(({ a, enS }) => enS > tiempo || void this.fauna.entra(a));
    for (const a of this.fauna.animales) if (a.fuera === "camino" && a.grande !== "titan") {
      this.fauna.llega(a, dt);
      // One more of its group: it is a harder one now.
      if (!a.fuera) mide(a.manada);
    }
    for (const q of this.cuadrillas) this.lleva(q, dt);
  }

  /** Someone's own place round their crew's. */
  private sitio(q: Punto, j: number): Punto {
    const a = j * 2.39996;
    const r = j ? CUADRILLA.separaM * Math.sqrt(j) : 0;
    const s = { x: q.x + Math.cos(a) * r, z: q.z + Math.sin(a) * r };
    return this.t.libre(s.x, s.z) && this.t.recto(q.x, q.z, s.x, s.z) ? s : { x: q.x, z: q.z };
  }

  private lleva(q: Cuadrilla, dt: number): void {
    if ((q.queda -= dt) <= 0) {
      // On to the next habitat, each with another role.
      q.queda = Infinity;
      q.puesto = (q.puesto + 1) % this.puestos.length;
      for (const p of q.gente) p.rol = siguienteRol(q.gente.filter((o) => o !== p).map((o) => ({ profesion: o.rol })), {}, p.rol);
    }
    const a = this.puestos[q.puesto]!;
    if (q.queda === Infinity) {
      if (Math.hypot(a.x - q.x, a.z - q.z) < 2) q.queda = CUADRILLA.quedaS;
      else Object.assign(q, this.hacia(q, this.t.recto(q.x, q.z, a.x, a.z) ? a : this.t.siguiente(q.x, q.z, a), CUADRILLA.andaMs * dt));
    }
    q.gente.forEach((p, j) => {
      const s = this.sitio(q, j);
      const d = Math.hypot(s.x - p.x, s.z - p.z);
      p.andando = d > (p.andando ? 0.4 : 1.5);
      if (!p.andando) return;
      p.yaw = Math.atan2(s.x - p.x, s.z - p.z);
      // Round a corner their own place may lie behind it: then, after the crew.
      const m = CUADRILLA.andaMs * 1.15 * dt;
      const [paso] = [this.hacia(p, s, m), this.hacia(p, q, m)].filter((o) => this.t.libre(o.x, o.z));
      Object.assign(p, paso ?? this.t.pisable(p.x, p.z));
    });
  }

  private hacia(de: Punto, a: Punto, m: number): Punto {
    const d = Math.hypot(a.x - de.x, a.z - de.z);
    const k = d > m ? m / d : 1;
    return { x: de.x + (a.x - de.x) * k, z: de.z + (a.z - de.z) * k };
  }
}
