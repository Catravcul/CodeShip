import { NEVAEH } from "../data/heroes";
import { LIBRE, azar, seVeSobre, type Punto, type Terreno } from "./terreno";

/**
 * NEVAEH ON THE FIELD (data/heroes.ts `NEVAEH`; docs/design/macrocosmos.md §7.3.3): where she may hide, and where she is
 * now. Pure: which place comes first is told by the match's number (`suerte`), and the rest follows from it.
 */

/** Her hiding places: open ground every side can walk to, away from the bases and the key places, the most walled in by mountains and woods first and well apart. */
export function escondites(t: Terreno): readonly Punto[] {
  const n = NEVAEH.puntos + t.n;
  const lejos = (qs: readonly Punto[], x: number, z: number, m: number) => qs.every((q) => Math.hypot(q.x - x, q.z - z) >= m);
  const caminos = t.bases.map((b) => t.campoA(b.x, b.z));
  const todos: (Punto & { readonly tapa: number })[] = [];
  for (let j = 0; j < t.lado; j += 2)
    for (let i = 0; i < t.lado; i += 2) {
      const k = j * t.lado + i;
      const [x, z] = [t.medio(i), t.medio(j)];
      if (t.celdas[k] !== LIBRE || Math.hypot(x, z) > t.radio - NEVAEH.bordeM || caminos.some((c) => c[k]! < 0)) continue;
      // Never in an abomination's lair: whoever looks for her goes to learn, not to a duel.
      if (t.habitatEn(x, z)?.nucleo === "guarida") continue;
      if (!lejos(t.bases, x, z, NEVAEH.baseM) || !lejos(t.puntos, x, z, NEVAEH.claveM)) continue;
      // (room round her for her and her pupils)
      if (![0, 1, 2, 3, 4, 5, 6, 7].every((a) => t.libre(x + Math.cos((a * Math.PI) / 4) * NEVAEH.claroM, z + Math.sin((a * Math.PI) / 4) * NEVAEH.claroM))) continue;
      let tapa = 0;
      for (let a = 0; a < 16; a++) for (const r of [16, 24]) if (!seVeSobre(t.tipo(x + Math.cos((a * Math.PI) / 8) * r, z + Math.sin((a * Math.PI) / 8) * r))) tapa++;
      todos.push({ x, z, tapa: tapa + azar(i, j) });
    }
  todos.sort((a, b) => b.tapa - a.tapa);
  // As far apart as the field allows for all of them.
  for (let m = 160; ; m -= 20) {
    const van: Punto[] = [];
    for (const { x, z } of todos) if (van.length < n && lejos(van, x, z, m)) van.push({ x, z });
    if (van.length === n || m <= 20) return van;
  }
}

export class Nevaeh implements Punto {
  readonly puntos: readonly Punto[];
  /** The sides that have seen her where she is now. */
  readonly vista = new Set<number>();
  private cual: number;
  private vez = 0;
  /** Seconds before she goes elsewhere, and since she came. */
  falta: number = NEVAEH.quedaS;

  constructor(/** Hers among the match's, for the orders. */ readonly id: number, t: Terreno, private readonly suerte = 0) {
    this.puntos = escondites(t);
    this.cual = Math.floor(azar(suerte + 1, 71) * this.puntos.length);
  }
  get x(): number {
    return this.puntos[this.cual]!.x;
  }
  get z(): number {
    return this.puntos[this.cual]!.z;
  }
  get lleva(): number {
    return NEVAEH.quedaS - this.falta;
  }

  /** Whether her time here is up: whoever asks says then `salta`. */
  avanza(dt: number): boolean {
    this.falta -= dt;
    return this.falta <= 0;
  }

  /** Gone, and in another of her places: never the same twice in a row. */
  salta(): void {
    const n = this.puntos.length;
    this.cual = (this.cual + 1 + Math.floor(azar(++this.vez, this.suerte + 5) * (n - 1))) % n;
    this.falta = NEVAEH.quedaS;
    this.vista.clear();
  }
}
