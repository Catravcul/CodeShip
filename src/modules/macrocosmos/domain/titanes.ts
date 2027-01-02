import { TITAN, type NivelNeutral } from "../data/neutrales";
import type { Animal, FaunaCampo, Manada } from "./fauna-campo";
import { sienteDe } from "./hechizos";
import { energiaLlena, type DuelosFauna } from "./duelos-fauna";
import { seLiberaAlSentir } from "./liberacion-fauna";
import { Packs, tocaPack, type AnfitrionPacks } from "./packs";
import { azar, type Punto, type Terreno } from "./terreno";

/** What a titan needs to know of the match, and to tell it (partida.ts). */
export interface AnfitrionTitanes {
  readonly tiempo: number;
  /** Where that sanctuary's main building stands; none, once it is out. */
  casa(lado: number): Punto | undefined;
  /** The nearest of its people on the field within that of a point, and the nearest of its buildings a titan may still strike, with how far its wall is from its middle. */
  persona(lado: number, x: number, z: number, radioM: number): Punto | undefined;
  edificio(lado: number, x: number, z: number): (Punto & { readonly id: number; readonly radioM: number }) | undefined;
  /** Its blow lands: on those people round there and, if it was for one, on that building. */
  golpea(de: Animal, lado: number, x: number, z: number, edificio?: number): void;
  /** It comes down, gives up to whoever fought it, or goes, spent, with nobody before it. */
  titan(de: Animal, lado: number, fase: FaseTitan): void;
  /** Brought under half its energy by someone, it frees itself. */
  libera(de: Animal, lado: number): void;
}
export type FaseTitan = "llega" | "vencido" | "seVa";

export interface TitanCampo {
  /** The sanctuary it challenges (its side's place). */
  readonly lado: number;
  readonly a: Animal;
  /** Seconds before it comes, and before its feet are on the ground. */
  falta: number;
  baja: number;
  /** Seconds since it came down the last time. */
  lleva: number;
  /** Whether those who come with it have set out for its next assault. */
  juntos: boolean;
  /** How many times it has come. */
  asaltos: number;
  /** What blows and spells have taken from it in this one. */
  quitado: number;
}

/**
 * The titans (data/neutrales.ts `TITAN`; docs/design/macrocosmos.md §7.17): one for each sanctuary, which it comes to
 * challenge again and again. It comes down from the sky, walks to it over whatever there is, strikes its people and its
 * buildings, and is spent by being here as well as by their blows; at zero it goes, and is back once rested, with more company each time (packs.ts).
 */
export class Titanes {
  readonly todos: readonly TitanCampo[];
  readonly packs: Packs;

  constructor(fauna: FaunaCampo, duelos: DuelosFauna, terreno: Terreno, lados: readonly string[], private readonly p: AnfitrionPacks, /** Which land of the field each one's is (`BandoGuerra.lado`); none, in their order. */ tierras?: readonly number[], /** How many levels higher than usual each is born, by how hard its land is. */ niveles?: readonly number[]) {
    this.packs = new Packs(fauna, duelos, terreno, p);
    this.todos = lados.map((santuario, lado) => {
      const especie = `titan-${santuario}`;
      const mas = niveles?.[lado] ?? 0;
      const nivel = (TITAN.nivel + mas) as NivelNeutral;
      // (A group of one, that is none of the field's: it has no habitat but its land's.)
      const casa = fauna.manadas.find((m) => m.casa.lado === (tierras?.[lado] ?? lado))!.casa;
      const m: Manada = { especie, grupo: [], anchoM: 0, separa: 1, rivales: new Set(), casa, donde: undefined, con: undefined, hogar: casa, nivel, jornada: 0, clase: undefined, semilla: lado, x: casa.x, z: casa.z, meta: casa, reposo: 0, vuelta: 0, viaje: "casa", falta: Infinity };
      const a: Animal = { id: -1 - fauna.animales.length, cria: false, grande: "titan", fuera: "lejos", nivel, mas, experiencia: 0, hechizos: [], listos: {}, especie, manada: m, campoM: TITAN.cuerpoM * 2, dx: 0, dz: 0, x: casa.x, z: casa.z, yaw: 0, andando: false };
      m.grupo.push(a);
      fauna.animales.push(a);
      return { lado, a, falta: TITAN.primeroS, baja: 0, lleva: 0, juntos: false, asaltos: 0, quitado: 0 };
    });
  }

  /** The one that challenges that sanctuary, while it is on the field. */
  de(lado: number): Animal | undefined {
    const t = this.todos[lado];
    return t && !t.a.fuera ? t.a : undefined;
  }

  avanza(dt: number): void {
    for (const t of this.todos) this.paso(t, dt);
    for (const t of this.todos) if (!t.juntos && tocaPack(t)) (t.juntos = true), this.packs.junta(t, this.todos);
    this.packs.avanza(dt, this.todos);
  }

  private paso(t: TitanCampo, dt: number): void {
    const { a, lado } = t;
    t.lleva += dt;
    const casa = this.p.casa(lado);
    if (!casa) {
      // Nobody left to challenge.
      if (!a.fuera) this.seVa(t);
      return;
    }
    if (a.fuera) {
      if ((t.falta -= dt) > 0) return;
      return this.llega(t, casa);
    }
    if (t.baja > 0) return void (t.baja -= dt);
    const d = a.duelo!;
    if ((d.energia -= (energiaLlena(a) / TITAN.duraS) * dt) <= 0) return this.seVa(t);
    a.andando = false;
    // Whoever is at its feet first; then, their buildings.
    const u = this.p.persona(lado, a.x, a.z, TITAN.vistaM);
    const e = u ? undefined : this.p.edificio(lado, a.x, a.z);
    const q = u ?? e ?? casa;
    const [dx, dz] = [q.x - a.x, q.z - a.z];
    const lejos = Math.hypot(dx, dz) || 0.01;
    const muro = e?.radioM ?? 0;
    a.yaw = Math.atan2(dx, dz);
    if (lejos - muro > TITAN.alcanceM * 0.9) {
      const s = Math.min(lejos, TITAN.andaMs * dt) / lejos;
      Object.assign(a, { x: a.x + dx * s, z: a.z + dz * s, andando: true });
    }
    if ((!u && !e) || lejos - muro > TITAN.alcanceM || this.p.tiempo < d.proximo) return;
    d.proximo = this.p.tiempo + TITAN.golpeS;
    const k = Math.max(0, lejos - muro) / lejos;
    this.p.golpea(a, lado, a.x + dx * k, a.z + dz * k, e?.id);
  }

  private llega(t: TitanCampo, casa: Punto): void {
    const { a } = t;
    const r = Math.hypot(casa.x, casa.z) || 1;
    // A little to one side or the other each time.
    const giro = Math.atan2(-casa.z, -casa.x) + (azar(t.lado + 3, t.asaltos) - 0.5) * 0.9;
    const m = Math.min(TITAN.lejosM, r);
    Object.assign(a, { x: casa.x + Math.cos(giro) * m, z: casa.z + Math.sin(giro) * m, fuera: undefined, yaw: Math.atan2(-Math.cos(giro), -Math.sin(giro)) });
    a.manada.rivales.clear();
    a.duelo = { energia: energiaLlena(a), reta: undefined, rivales: new Set(), calma: 0, descansa: 0, proximo: 0 };
    t.baja = TITAN.bajaS;
    t.asaltos++;
    t.lleva = 0;
    t.juntos = false;
    t.quitado = 0;
    this.p.titan(a, t.lado, "llega");
  }

  /** Someone's blow on it (`quien`: none, a building's, or a spell that stays). At zero it gives up. */
  siente(a: Animal, quien: number | undefined, fuerza: number): void {
    const t = this.todos.find((o) => o.a === a);
    const d = a.duelo;
    if (!t || !d || a.fuera) return;
    if (quien !== undefined) a.manada.rivales.add(quien);
    const quita = Math.max(0, fuerza) * sienteDe(d, this.p.tiempo);
    d.energia -= quita;
    t.quitado += quita;
    // (Being here tires it too, but only a blow frees it.)
    if (seLiberaAlSentir(d, energiaLlena(a))) return this.p.libera(a, t.lado);
    if (d.energia <= 0) this.seVa(t);
  }

  /** Out of energy: beaten, if a good part of it was taken from it (`TITAN.merito`). */
  private seVa(t: TitanCampo): void {
    this.p.titan(t.a, t.lado, t.quitado >= energiaLlena(t.a) * TITAN.merito ? "vencido" : "seVa");
    Object.assign(t.a, { fuera: "lejos", duelo: undefined, andando: false });
    // (So many seconds from when it came: beaten sooner it rests longer; freed, it lasts up to twice as long and rests
    // less; and they all come back at once.)
    t.falta = Math.max(0, TITAN.bajaS + TITAN.duraS + TITAN.descansaS - t.lleva);
  }
}
