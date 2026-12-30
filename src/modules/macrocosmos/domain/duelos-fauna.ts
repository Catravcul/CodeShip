import { DUELO_FAUNA, energiaAnimal } from "../data/duelos-fauna";
import { QUIMERA } from "../data/quimeras";
import type { Animal, FaunaCampo } from "./fauna-campo";

/** An animal's energy when whole: by its size, or a chimera's, by its level. */
export const energiaLlena = (a: Animal): number => (a.quimera ? QUIMERA.energia : energiaAnimal(a.largoM));

/** What a duel needs to know of the match and to tell it (partida.ts). */
export interface AnfitrionDuelos {
  readonly tiempo: number;
  /** Where that person is, if they are still on the field. */
  donde(id: number): { readonly x: number; readonly z: number } | undefined;
  /** The animal's blow on them. */
  responde(id: number, fuerza: number, de: Animal): void;
}

/**
 * The friendly duels with the animals of the field (data/duelos-fauna.ts): an adult someone challenges answers them where
 * it stands, gives up at zero, lies down to rest and gets up whole. The others of its group go on with theirs.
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

  /** The one to go for when that one cannot be: the nearest of its group that can. Never the group's chimera, far harder: only whoever is sent to it faces it. */
  siguiente(a: Animal): Animal | undefined {
    if (this.puede(a)) return a;
    const d = (o: Animal) => Math.hypot(o.x - a.x, o.z - a.z);
    return this.fauna.animales.filter((o) => o.manada === a.manada && !o.quimera && !a.quimera && this.puede(o)).sort((x, y) => d(x) - d(y))[0];
  }

  /** Someone's spell on it. Those who challenged it, when it gives up; else none. */
  siente(a: Animal, quien: number, fuerza: number): readonly number[] | undefined {
    if (!this.puede(a)) return undefined;
    const d = (a.duelo ??= { energia: energiaLlena(a), reta: undefined, rivales: new Set(), calma: 0, descansa: 0, proximo: this.p.tiempo + DUELO_FAUNA.golpeS / 2, desde: { x: a.x, z: a.z } });
    d.energia = Math.max(0, d.energia - Math.max(0, fuerza));
    d.calma = 0;
    d.reta ??= quien;
    d.rivales.add(quien);
    if (d.energia > 0) return undefined;
    d.descansa = DUELO_FAUNA.descansaS;
    d.reta = undefined;
    a.andando = false;
    return [...d.rivales];
  }

  avanza(dt: number): void {
    for (const a of this.fauna.animales) if (a.duelo) this.paso(a, a.duelo, dt);
  }

  private paso(a: Animal, d: NonNullable<Animal["duelo"]>, dt: number): void {
    if (d.descansa > 0) {
      if ((d.descansa -= dt) <= 0) a.duelo = undefined;
      return;
    }
    if ((d.calma += dt) > DUELO_FAUNA.olvidaS) return void (a.duelo = undefined);
    a.andando = false;
    // Whoever it answered gave up or left: another of those who challenged it, if there is one near.
    const cerca = (id: number) => {
      const q = this.p.donde(id);
      return q && Math.hypot(q.x - d.desde.x, q.z - d.desde.z) < DUELO_FAUNA.sueltaM * 1.5 ? q : undefined;
    };
    if (d.reta === undefined || !cerca(d.reta)) d.reta = [...d.rivales].find(cerca);
    const q = d.reta === undefined ? undefined : cerca(d.reta);
    if (!q) return;
    const dx = q.x - a.x;
    const dz = q.z - a.z;
    const lejos = Math.hypot(dx, dz) || 0.01;
    a.yaw = Math.atan2(dx, dz);
    if (lejos > DUELO_FAUNA.alcanceM + a.campoM / 2) {
      const s = Math.min(lejos, DUELO_FAUNA.correMs * dt) / lejos;
      const [x, z] = [a.x + dx * s, a.z + dz * s];
      if (Math.hypot(x - d.desde.x, z - d.desde.z) < DUELO_FAUNA.sueltaM && this.fauna.pisa(a.manada, x, z)) Object.assign(a, { x, z, andando: true });
    } else if (this.p.tiempo >= d.proximo) {
      d.proximo = this.p.tiempo + DUELO_FAUNA.golpeS;
      this.p.responde(d.reta!, energiaLlena(a) * DUELO_FAUNA.golpe, a);
    }
  }
}
