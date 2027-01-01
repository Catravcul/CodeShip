import { NACEN, type Ser } from "../data/neutrales";
import { mide } from "./duelos-fauna";
import type { Animal, FaunaCampo } from "./fauna-campo";

/** Someone yet to be born: whom, for which land, and when (s of the match). */
export interface Nacimiento {
  readonly lado: number;
  readonly cual: Exclude<Ser, "titan">;
  readonly enS: number;
  readonly quienes: readonly Animal[];
}

/**
 * NEVAEH'S SIDE (data/neutrales.ts; docs/design/macrocosmos.md §7.17): when each of those she makes is born and comes to
 * its post. They take no side. The open world's people are residents (domain/residentes.ts); the titans, domain/titanes.ts.
 */
export class Neutrales {
  /** Yet to be born, in order. */
  readonly nacen: Nacimiento[] = [];
  /** Born, waiting for their turn to come in. */
  private salen: { readonly a: Animal; readonly enS: number }[] = [];

  constructor(private readonly fauna: FaunaCampo, private readonly nace: (n: Nacimiento) => void) {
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
  }
}
