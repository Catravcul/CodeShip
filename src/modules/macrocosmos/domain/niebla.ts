import { VISION } from "../data/mapa";
import { seVeSobre, type Punto, type Terreno } from "./terreno";

/**
 * THE FOG OF WAR (docs/design/macrocosmos.md §7.1): each side sees only round its own people and buildings, and not
 * through a mountain or a wood. What it saw once stays known (the ground, and the rival's buildings as they were then);
 * what it never saw is dark. Sides of a group see as one. The machine's sides look through the same fog as a person.
 */
export interface Ojo { readonly x: number; readonly z: number; readonly r: number; readonly vuela: boolean }
/** A rival's building as it was when last seen. */
export interface Recuerdo { readonly id: number; readonly bando: number; readonly tipo: string; readonly x: number; readonly z: number; readonly solar: number; readonly solidez: number; readonly obra: number; /** The step it had grown to (missing: the first). */ readonly paso?: number; /** Its hardness then (missing: the first). */ readonly dureza?: number }

export class Niebla {
  readonly lado: number;
  /** Per side: what it sees now, and what it has seen (0 or 1 a cell). */
  readonly visible: readonly Uint8Array[];
  readonly explorado: readonly Uint8Array[];
  /** Per side: the rivals' buildings it knows of. */
  readonly recuerdos: readonly Map<number, Recuerdo>[];
  /** Sides for whom there is no fog any more (the match is over for them). */
  private readonly despejada = new Set<number>();

  /** `grupos`: the first side of each one's group; those of a group have the same sight, known ground and memories. */
  constructor(private readonly t: Terreno, bandos: number, private readonly grupos: readonly number[] = Array.from({ length: bandos }, (_, i) => i)) {
    this.lado = Math.ceil((t.radio * 2) / VISION.celdaM) + 6;
    const comun = <T>(una: () => T): readonly T[] => {
      const de = new Map(grupos.map((g) => [g, una()]));
      return grupos.map((g) => de.get(g)!);
    };
    const capa = () => comun(() => new Uint8Array(this.lado * this.lado));
    this.visible = capa();
    this.explorado = capa();
    this.recuerdos = comun(() => new Map());
  }

  private indice(v: number): number {
    return Math.floor(v / VISION.celdaM + this.lado / 2);
  }
  private celda(x: number, z: number): number {
    const i = Math.max(0, Math.min(this.lado - 1, this.indice(x)));
    const j = Math.max(0, Math.min(this.lado - 1, this.indice(z)));
    return j * this.lado + i;
  }
  ve(bando: number, x: number, z: number): boolean {
    return this.visible[bando]![this.celda(x, z)] === 1;
  }
  conoce(bando: number, x: number, z: number): boolean {
    return this.explorado[bando]![this.celda(x, z)] === 1;
  }

  /** The whole field in sight (the match is over for it, or the tester's trick); `si` false: back to what its eyes see, with all of it known. */
  despeja(bando: number, si = true): void {
    if (!si) return void this.despejada.delete(this.grupos[bando]!);
    this.despejada.add(this.grupos[bando]!);
    this.visible[bando]!.fill(1);
    this.explorado[bando]!.fill(1);
  }

  /** Looks again through these eyes; `edificios`: the rivals', to be remembered or forgotten; `altos`: rivals in flight, seen over any wall. */
  mira(bando: number, ojos: readonly Ojo[], edificios: readonly Recuerdo[], altos: readonly Punto[] = []): void {
    const v = this.visible[bando]!;
    const e = this.explorado[bando]!;
    if (!this.despejada.has(this.grupos[bando]!)) {
      v.fill(0);
      for (const o of ojos) this.abre(v, e, o);
      for (const a of altos) if (ojos.some((o) => Math.hypot(o.x - a.x, o.z - a.z) <= o.r)) this.abre(v, e, { x: a.x, z: a.z, r: VISION.celdaM * 1.5, vuela: true });
    }
    const sabe = this.recuerdos[bando]!;
    // Gone, and one sees it is gone.
    for (const r of sabe.values()) if (v[this.celda(r.x, r.z)]) sabe.delete(r.id);
    for (const r of edificios) if (v[this.celda(r.x, r.z)]) sabe.set(r.id, { id: r.id, bando: r.bando, tipo: r.tipo, x: r.x, z: r.z, solar: r.solar, solidez: r.solidez, obra: r.obra, paso: r.paso, dureza: r.dureza });
  }

  private abre(v: Uint8Array, e: Uint8Array, o: Ojo): void {
    const M = VISION.celdaM;
    for (let j = Math.max(0, this.indice(o.z - o.r)); j <= Math.min(this.lado - 1, this.indice(o.z + o.r)); j++)
      for (let i = Math.max(0, this.indice(o.x - o.r)); i <= Math.min(this.lado - 1, this.indice(o.x + o.r)); i++) {
        const k = j * this.lado + i;
        if (v[k]) continue;
        const dx = (i + 0.5 - this.lado / 2) * M - o.x;
        const dz = (j + 0.5 - this.lado / 2) * M - o.z;
        const d = Math.hypot(dx, dz);
        if (d > o.r || (!o.vuela && this.tapado(o, dx, dz, d))) continue;
        v[k] = 1;
        e[k] = 1;
      }
  }

  /** Whether a mountain or a wood stands between: its own edge is seen, what is behind is not. */
  private tapado(o: Ojo, dx: number, dz: number, d: number): boolean {
    for (let s = 4; s < d - VISION.celdaM * 1.2; s += 4) {
      const t = this.t.tipo(o.x + (dx * s) / d, o.z + (dz * s) / d);
      if (!seVeSobre(t)) return true;
    }
    return false;
  }
}
