import { DUELO_FAUNA, energiaAnimal } from "../data/duelos-fauna";
import { ABOMINACION } from "../data/grupos-fauna";
import { QUIMERA } from "../data/quimeras";
import type { Animal, FaunaCampo, Manada } from "./fauna-campo";

/** An animal's energy when whole: by its size, or a chimera's or an abomination's, by its level. */
export const energiaLlena = (a: Animal): number => (a.grande === "abominacion" ? ABOMINACION.energia : a.grande ? QUIMERA.energia : energiaAnimal(a.largoM));

/** In what order those of a group are taken on. */
const PESO = { animal: 0, quimera: 1, abominacion: 2 } as const;

/** What a duel needs to know of the match and to tell it (partida.ts). */
export interface AnfitrionDuelos {
  readonly tiempo: number;
  /** Where that person is, if they are still on the field. */
  donde(id: number): { readonly x: number; readonly z: number } | undefined;
  /** The animal's blow on them. */
  responde(id: number, fuerza: number, de: Animal): void;
}

/**
 * The friendly duels with the animals of the field (data/duelos-fauna.ts): when someone challenges an adult, its whole
 * group answers them together, whoever goes with it too (Berón 2026-12-30: «deben atacar también juntos»). Each one gives
 * up at zero, lies down to rest and, once its group is at peace, gets up whole. The young stay out of it.
 */
export class DuelosFauna {
  constructor(
    private readonly fauna: FaunaCampo,
    private readonly p: AnfitrionDuelos,
  ) {}

  /** Whether it can be challenged now: a grown one that is not resting. */
  puede(a: Animal): boolean {
    return !a.cria && !a.duelo?.descansa;
  }

  energia(a: Animal): number {
    return a.duelo?.energia ?? energiaLlena(a);
  }

  /** The one to go for when that one cannot be: the nearest of its group that can; its chimeras after its animals, and its abomination the last. */
  siguiente(a: Animal): Animal | undefined {
    if (this.puede(a)) return a;
    const d = (o: Animal) => Math.hypot(o.x - a.x, o.z - a.z);
    return a.manada.grupo.filter((o) => this.puede(o)).sort((x, y) => PESO[x.grande ?? "animal"] - PESO[y.grande ?? "animal"] || d(x) - d(y))[0];
  }

  /** The energy of a whole group, as it is now: what someone who challenges one of it has before them. */
  energiaGrupo(m: Manada): number {
    return m.grupo.reduce((n, a) => n + (this.puede(a) ? this.energia(a) : 0), 0);
  }

  /** Whether any of a group is still up and in a duel. */
  private enDuelo(m: Manada): boolean {
    return m.grupo.some((a) => a.duelo && !a.duelo.descansa);
  }

  /** Someone's spell on it. Those who challenged it, when it gives up; else none. */
  siente(a: Animal, quien: number, fuerza: number): readonly number[] | undefined {
    if (!this.puede(a)) return undefined;
    a.manada.rivales.add(quien);
    for (const o of a.manada.grupo) {
      if (!this.puede(o)) continue;
      // Not all at once: each one's first blow in its own moment.
      o.duelo ??= { energia: energiaLlena(o), reta: undefined, rivales: new Set(), calma: 0, descansa: 0, proximo: this.p.tiempo + DUELO_FAUNA.golpeS * (0.5 + (-o.id % 5) / 10) };
      o.duelo.calma = 0;
    }
    const d = a.duelo!;
    d.energia = Math.max(0, d.energia - Math.max(0, fuerza));
    d.rivales.add(quien);
    if (d.energia > 0) return undefined;
    d.descansa = DUELO_FAUNA.descansaS;
    d.reta = undefined;
    a.andando = false;
    return [...d.rivales];
  }

  avanza(dt: number): void {
    for (const m of this.fauna.manadas) {
      const siguen = this.enDuelo(m);
      // At peace, whoever challenged them is forgotten, even while one of them still lies resting.
      if (!siguen) m.rivales.clear();
      for (const a of m.grupo) if (a.duelo) this.paso(a, a.duelo, dt, siguen);
    }
  }

  private paso(a: Animal, d: NonNullable<Animal["duelo"]>, dt: number, siguen: boolean): void {
    if (d.descansa > 0) {
      // While its own are still at it, it does not get up.
      if (!siguen && (d.descansa -= dt) <= 0) a.duelo = undefined;
      return;
    }
    if ((d.calma += dt) > DUELO_FAUNA.olvidaS) return void (a.duelo = undefined);
    a.andando = false;
    // Whoever it answered gave up or left: the nearest of those who challenged its group, if there is one near.
    // (From the group, not from each one's place: those of its far side come too.)
    const m = a.manada;
    const lejosDelGrupo = (x: number, z: number) => Math.max(0, Math.hypot(x - m.x, z - m.z) - m.anchoM);
    const cerca = (id: number) => {
      const q = this.p.donde(id);
      return q && lejosDelGrupo(q.x, q.z) < DUELO_FAUNA.sueltaM * 1.5 ? q : undefined;
    };
    if (d.reta === undefined || !cerca(d.reta)) {
      const lejosDe = (id: number) => Math.hypot(cerca(id)!.x - a.x, cerca(id)!.z - a.z);
      d.reta = [...m.rivales].filter(cerca).sort((x, y) => lejosDe(x) - lejosDe(y))[0];
    }
    const q = d.reta === undefined ? undefined : cerca(d.reta);
    if (!q) return;
    const dx = q.x - a.x;
    const dz = q.z - a.z;
    const lejos = Math.hypot(dx, dz) || 0.01;
    a.yaw = Math.atan2(dx, dz);
    if (lejos > DUELO_FAUNA.alcanceM + a.campoM / 2) {
      const s = Math.min(lejos, DUELO_FAUNA.correMs * dt) / lejos;
      const [x, z] = [a.x + dx * s, a.z + dz * s];
      if (lejosDelGrupo(x, z) < DUELO_FAUNA.sueltaM && this.fauna.pisa(m, x, z)) Object.assign(a, { x, z, andando: true });
    } else if (this.p.tiempo >= d.proximo) {
      d.proximo = this.p.tiempo + DUELO_FAUNA.golpeS;
      this.p.responde(d.reta!, energiaLlena(a) * DUELO_FAUNA.golpe, a);
    }
  }
}
