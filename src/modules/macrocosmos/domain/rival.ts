import { edificio, nivel, type Nivel, type Profesion } from "../data/ejercito";
import { PARTIDA, RIVAL } from "../data/partida";
import type { BandoGuerra, Partida, UnidadGuerra } from "./partida";

/**
 * THE RIVAL'S HEAD (data/partida.ts `RIVAL`): a side played by the machine asks for the same things, at the same price, as
 * a person. It raises its plan in order, saves for what comes next, takes on people with what is left, comes in waves that
 * grow, and goes home when someone visits. No tricks and no chance: the same match gives the same rival.
 */
export class Rival {
  private proximo = 0;
  private oleada = 0;
  private ultima = 0;
  private oficio: number;

  constructor(
    private readonly p: Partida,
    private readonly b: BandoGuerra,
  ) {
    // Each side starts its round of trades elsewhere: two rivals are not mirrors.
    this.oficio = b.id * 3;
  }

  /** Called every frame: it thinks every `piensaS`. */
  piensa(): void {
    const { p, b } = this;
    if (b.fuera || p.tiempo < this.proximo) return;
    this.proximo = p.tiempo + RIVAL.piensaS;
    this.casa();
    this.tropa();
  }

  /** The next thing it saves for: what its plan still lacks that it may raise at its tier, a tier or a research. */
  private casa(): void {
    const { p, b } = this;
    const tiene = new Map<string, number>();
    for (const e of p.edificios) if (e.bando === b.id) tiene.set(e.tipo, (tiene.get(e.tipo) ?? 0) + 1);
    // What it began with is not in the plan.
    for (const t of PARTIDA.inicio.edificios) tiene.set(t, (tiene.get(t) ?? 0) - 1);
    let ahorra = false;
    let espera = false;
    for (const t of RIVAL.plan) {
      const n = tiene.get(t) ?? 0;
      if (n > 0) {
        tiene.set(t, n - 1);
        continue;
      }
      const r = p.puedeConstruir(b, t);
      if (!r.ok && r.motivo === "grado") {
        espera = true;
        break;
      }
      if (!r.ok && (r.motivo === "jefe" || r.motivo === "sitio" || r.motivo === "existe")) continue;
      if (r.ok) p.construir(b, t);
      ahorra = !r.ok;
      break;
    }
    // A tier up when its plan asks for it, then the research its tier uses; what it wants next, it saves for.
    for (const [que, toca] of [["grado", espera], ["avance", b.avance < b.grado]] as const) {
      const r = toca ? p.mejorar(b, que) : undefined;
      if (r && !r.ok && r.motivo !== "ocupado" && r.motivo !== "maximo" && r.motivo !== "edificio") ahorra = true;
    }
    // People: the highest level it can; saving, only while it is short of them.
    const pocos = this.libres().length < RIVAL.gente[0] + p.tiempo / RIVAL.gente[1];
    if (ahorra && !pocos) return;
    for (const n of [5, 4, 3, 2, 1] as const) if (this.une(n)) break;
  }

  private une(n: Nivel): boolean {
    // The first ones are many and small: past these, room is kept for those of more power.
    if (n === 1 && this.p.unidades.filter((u) => u.bando === this.b.id && u.nivel === 1).length >= RIVAL.iniciados) return false;
    const oficio: Profesion = n <= 2 ? this.siguienteOficio() : "guerrero";
    const r = this.p.reclutar(this.b, n, oficio);
    if (!r.ok) {
      // No room for someone of more power: two of its smallest fighters go home, one turn at a time.
      const menor = n >= 2 && r.motivo === "poblacion" ? this.libres().filter((u) => u.nivel < n && u.nivel < 3).sort((x, y) => x.nivel - y.nivel || x.energia - y.energia).slice(0, 2) : [];
      for (const u of menor) this.p.despide(this.b, u.id);
      return menor.length > 0;
    }
    if (n <= 2) this.oficio++;
    return true;
  }

  /** The next trade in its round; with workers enough, only those who fight or mend. */
  private siguienteOficio(): Profesion {
    const o = RIVAL.oficios[this.oficio % RIVAL.oficios.length]!;
    const obreros = this.p.unidades.filter((u) => u.bando === this.b.id && u.profesion !== "guerrero" && u.profesion !== "medico").length;
    return obreros >= RIVAL.obreros && o !== "medico" ? "guerrero" : o;
  }

  /** Its fighters on the field (workers stay at their work). */
  private libres(): UnidadGuerra[] {
    return this.p.unidades.filter((u) => u.bando === this.b.id && u.descansa === 0 && (u.profesion === "guerrero" || u.profesion === "medico" || u.nivel >= 3));
  }

  private tropa(): void {
    const { p, b } = this;
    const tropa = this.libres();
    const visita = p.unidades.find((u) => u.bando !== b.id && u.descansa === 0 && Math.hypot(u.x - b.x, u.z - b.z) < PARTIDA.casaM + 14);
    if (visita) {
      const cerca = tropa.filter((u) => u.orden.tipo === "quieto" && u.rival === undefined);
      return p.mandar(b, cerca.map((u) => u.id), { x: visita.x, z: visita.z });
    }
    const fuerza = tropa.reduce((s, u) => s + (u.energia >= nivel(u.nivel).energia * 0.6 ? nivel(u.nivel).energia : 0), 0);
    const pide = RIVAL.tropa * RIVAL.crece ** this.oleada;
    const espera = p.tiempo - this.ultima;
    if (p.tiempo < RIVAL.primeraS || espera < RIVAL.cadaS) return;
    // It comes when it has gathered enough; or, after a long wait, when most of those it has are rested.
    const todos = p.unidades.reduce((n, u) => n + (u.bando === b.id && (u.profesion === "guerrero" || u.nivel >= 3) ? nivel(u.nivel).energia : 0), 0);
    if (fuerza < pide && (espera < RIVAL.cadaS * 2 || fuerza < todos * 0.7)) return;
    const a = this.masCercano();
    if (!a) return;
    this.oleada++;
    this.ultima = p.tiempo;
    p.mandar(b, tropa.map((u) => u.id), a);
  }

  /** The nearest side still in: straight at its main building (its people meet them on the way). */
  private masCercano(): { readonly x: number; readonly z: number } | undefined {
    const { b } = this;
    const [r] = this.p.bandos.filter((o) => o !== b && !o.fuera).sort((x, y) => Math.hypot(x.x - b.x, x.z - b.z) - Math.hypot(y.x - b.x, y.z - b.z));
    return r && { x: r.x, z: r.z };
  }
}

/** Its plan names real buildings (guarded by the tests). */
export const planValido = (): boolean => RIVAL.plan.every((t) => !!edificio(t));
