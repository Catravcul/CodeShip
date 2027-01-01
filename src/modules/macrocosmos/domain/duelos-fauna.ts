import { DUELO_FAUNA } from "../data/duelos-fauna";
import { nivel, type Nivel } from "../data/ejercito";
import { nivelGrupo } from "../data/grupos-fauna";
import { CONJURO, hechizo, type HechizoGuerra } from "../data/hechizos";
import { ENTRENA, FUERZA_HECHIZO_FAUNA, topeFauna } from "../data/hechizos-fauna";
import { ALIMENTA, ROL_NEUTRAL, TITAN, vecesTitan } from "../data/neutrales";
import { campoDe, ensancha, type Animal, type FaunaCampo, type Manada } from "./fauna-campo";
import { abriga, furiaDe, sienteDe } from "./hechizos";
import { experienciaDuelo, nivelHeroe, trasDuelo } from "./heroe";
import { energiaPorVencer, seLiberaAlSentir } from "./liberacion-fauna";
import { siguienteRol } from "./roles";

/** The energy of one of the map's beings when whole: its level's, the same as anyone's of that level (Berón 2027-01-01: «los puntos de vida y demás son iguales entre niveles»). */
export const energiaLlena = (a: Pick<Animal, "nivel">): number => (a.nivel >= TITAN.nivel ? TITAN.energia * vecesTitan(a.nivel) : nivel(a.nivel as Nivel).energia);

/** In what order those of a group are taken on. */
const PESO = { animal: 0, quimera: 1, abominacion: 2, titan: 3 } as const;

/** Who goes with a group now: born, and with it already. */
const conAhora = (m: Manada): Manada["con"] => (["abominacion", "quimera"] as const).find((g) => m.grupo.some((a) => a.grande === g && !a.fuera));
/** How hard a group is now, by who is with it and what they have grown. */
export function mide(m: Manada): void {
  m.nivel = nivelGrupo({ con: conAhora(m) }, m.grupo.reduce((n, a) => n + (a.cria || a.grande ? 0 : energiaLlena(a)), 0));
}

/** One of them reaches a level: it grows, its group with it, and is whole again if it is up in a duel, as people are. */
function sube(a: Animal, n: Nivel): void {
  a.nivel = n;
  a.campoM = campoDe(a);
  if (a.duelo && !a.duelo.descansa) a.duelo.energia = energiaLlena(a);
  ensancha(a.manada);
  mide(a.manada);
}

/** What a duel needs to know of the match and to tell it (partida.ts). */
export interface AnfitrionDuelos {
  readonly tiempo: number;
  /** Where that person is, if they are still on the field. */
  donde(id: number): { readonly x: number; readonly z: number } | undefined;
  /** The animal's blow on them, and from level 4 on on those round them too. */
  responde(id: number, fuerza: number, de: Animal): void;
  /** The animal's spell, cast there: on those who challenged its group (what it does to its own is done here). */
  conjura(de: Animal, h: HechizoGuerra, fuerza: number, x: number, z: number): void;
  /** A chimera or an abomination has freed itself, by what that person did to it. */
  libera(de: Animal, quien: number | undefined): void;
  /** How many times sooner those of that side's land get up, if its hospital looks after them. */
  cuidaAnimales(lado: number): number;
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

  /** Whether it can be challenged now: a grown one at its post that is not resting. */
  puede(a: Animal): boolean {
    return !a.cria && !a.fuera && !a.duelo?.descansa;
  }

  energia(a: Animal): number {
    return a.duelo?.energia ?? energiaLlena(a);
  }

  /** The one to go for when that one cannot be: the nearest of its group that can; its chimeras after its animals, and its abomination the last. */
  siguiente(a: Animal): Animal | undefined {
    if (this.puede(a)) return a;
    const d = (o: Animal) => Math.hypot(o.x - a.x, o.z - a.z);
    return a.manada.grupo.filter((o) => this.puede(o) && o.ataca === a.ataca).sort((x, y) => PESO[x.grande ?? "animal"] - PESO[y.grande ?? "animal"] || d(x) - d(y))[0];
  }

  /** The energy of a whole group, as it is now: what someone who challenges one of it has before them, with what freeing themselves will give those who can. */
  energiaGrupo(m: Manada): number {
    return m.grupo.reduce((n, a) => n + (!this.puede(a) ? 0 : a.grande ? energiaPorVencer(a.duelo, energiaLlena(a)) : this.energia(a)), 0);
  }

  /** Whether any of a group is still up and in a duel (`con`: only of those who are where that one is, with a titan or at home). */
  private enDuelo(m: Manada, con?: Animal): boolean {
    return m.grupo.some((a) => a.duelo && !a.duelo.descansa && (!con || a.ataca === con.ataca));
  }

  /** Someone's spell on it. Those who challenged it, when it gives up; else none. */
  siente(a: Animal, quien: number | undefined, fuerza: number): readonly number[] | undefined {
    if (!this.puede(a)) return undefined;
    if (quien !== undefined) a.manada.rivales.add(quien);
    for (const o of a.manada.grupo) {
      // (Those of it who are away with a titan, and those who stayed, each on their own.)
      if (!this.puede(o) || o.ataca !== a.ataca) continue;
      // Not all at once: each one's first blow in its own moment.
      o.duelo ??= { energia: energiaLlena(o), reta: undefined, rivales: new Set(), calma: 0, descansa: 0, proximo: this.p.tiempo + DUELO_FAUNA.golpeS * (0.5 + (-o.id % 5) / 10) };
      o.duelo.calma = 0;
    }
    const d = a.duelo!;
    d.energia = Math.max(0, d.energia - Math.max(0, fuerza) * sienteDe(d, this.p.tiempo) * (a.rol === "guerrero" ? 1 - ROL_NEUTRAL.guerrero.aguanta : 1));
    if (quien !== undefined) d.rivales.add(quien);
    // A chimera and an abomination, people until now, free themselves (liberacion-fauna.ts).
    if (a.grande && seLiberaAlSentir(d, energiaLlena(a))) return void this.p.libera(a, quien);
    if (d.energia > 0) return undefined;
    d.liberado = undefined;
    d.descansa = DUELO_FAUNA.descansaS;
    d.reta = undefined;
    a.andando = false;
    // (What beating it is worth goes by the level it fought at.)
    d.valia = energiaLlena(a);
    // It learns too from the duel it loses.
    this.gana(a, experienciaDuelo(energiaLlena(a), 0) * ENTRENA.pierde);
    return [...d.rivales];
  }

  /** One of those who challenged it gave up to its group: everyone of it still up in the duel learns from it. */
  vence(de: Animal, da: number): void {
    for (const a of de.manada.grupo) if (a.duelo && this.puede(a)) this.gana(a, da);
  }

  /** Experience for one of the map's beings, up to the last level of its kind (`TOPE_FAUNA`), a level more at once at most (Berón 2026-12-31 14:03: «ganan xp pero también lo hacen las unidades neutrales»). */
  gana(a: Animal, da: number): void {
    // (A titan is born with the last level there is.)
    if (a.grande === "titan") return;
    const tope = topeFauna(a.grande ?? "animal", a.mas);
    if (a.cria || a.nivel >= tope) return;
    a.experiencia = trasDuelo(a.experiencia, da, 1);
    const n = nivelHeroe(a.experiencia, tope);
    if (n > a.nivel) sube(a, n);
  }

  avanza(dt: number): void {
    for (const m of this.fauna.manadas) {
      const siguen = this.enDuelo(m);
      // At peace, whoever challenged them is forgotten, even while one of them still lies resting.
      if (!siguen) m.rivales.clear();
      for (const a of m.grupo) if (a.duelo) this.paso(a, a.duelo, dt, siguen && this.enDuelo(m, a));
      if (siguen) continue;
      this.entrena(m, dt);
      this.rotan(m, dt);
    }
  }

  /** Their working day over, each of a group at peace takes another role, shared out as the people's (domain/roles.ts). */
  private rotan(m: Manada, dt: number): void {
    if ((m.jornada += dt) < ROL_NEUTRAL.jornadaS) return;
    m.jornada = 0;
    const van = m.grupo.filter((a) => a.rol && !a.fuera);
    for (const a of van) a.rol = siguienteRol(van.filter((o) => o !== a).map((o) => ({ profesion: o.rol! })), {}, a.rol);
  }

  /** Someone brought it something to eat: it gets up soon (whether it was still to be fed). */
  come(a: Animal): boolean {
    const d = a.duelo;
    if (!d?.descansa || d.comio) return false;
    d.comio = true;
    d.descansa = Math.min(d.descansa, ALIMENTA.descansaS);
    return true;
  }

  /** What one's own blow is worth by its role and by whoever leads its group. */
  private fuerzaRol(a: Animal): number {
    const guia = a.manada.grupo.some((o) => o !== a && o.rol === "estratega" && o.duelo && !o.duelo.descansa);
    return (a.rol === "guerrero" ? 1 + ROL_NEUTRAL.guerrero.fuerza : 1) * (guia ? 1 + ROL_NEUTRAL.estratega.fuerza : 1);
  }

  /** The healer of a group gives energy back to the most hurt of the others. */
  private cura(a: Animal, dt: number): void {
    const falta = (o: Animal) => 1 - this.energia(o) / energiaLlena(o);
    const [o] = a.manada.grupo.filter((x) => x !== a && x.duelo && this.puede(x)).sort((x, y) => falta(y) - falta(x));
    if (o) o.duelo!.energia = Math.min(energiaLlena(o), o.duelo!.energia + energiaLlena(o) * ROL_NEUTRAL.medico.parteS * dt);
  }

  /**
   * At peace, whoever has the highest level of a group trains those below it, up to its own level (`ENTRENA`): with a
   * chimera, to 3; with an abomination, to 5, its chimeras too. While it lies resting it teaches nobody; the young do not train.
   */
  private entrena(m: Manada, dt: number): void {
    if (!m.con) return;
    const estan = m.grupo.filter((a) => !a.cria && !a.duelo && !a.fuera);
    const mayor = Math.max(...estan.map((a) => a.nivel));
    for (const a of estan) {
      const tope = Math.min(mayor, topeFauna(a.grande === "titan" ? "animal" : (a.grande ?? "animal"), a.mas)) as Nivel;
      if (a.nivel >= tope) continue;
      a.experiencia += ENTRENA.porS * dt;
      const n = nivelHeroe(a.experiencia, tope);
      if (n > a.nivel) sube(a, n);
    }
  }

  /** Its own that are up and near enough for a spell of its. */
  private suyos(a: Animal, x: number, z: number, radioM: number): readonly Animal[] {
    return a.manada.grupo.filter((o) => o === a || (!!o.duelo && this.puede(o) && Math.hypot(o.x - x, o.z - z) <= radioM));
  }

  /** What a spell does to its caster's own: it gives them back energy and shelters them. `queda`: one that stays, felt again, only by those still there, its caster too. */
  ampara(a: Animal, h: HechizoGuerra, x: number, z: number, queda = false): void {
    if (!h.efecto.cura && !h.efecto.abriga) return;
    for (const o of this.suyos(a, x, z, h.radioM)) {
      if (!o.duelo || o.duelo.descansa || (queda && Math.hypot(o.x - x, o.z - z) > h.radioM)) continue;
      if (h.efecto.cura) o.duelo.energia = Math.min(energiaLlena(o), o.duelo.energia + energiaLlena(o) * h.efecto.cura);
      abriga(o.duelo, h.efecto, this.p.tiempo);
    }
  }

  /** How far its blow reaches, and how hard it is now. */
  alcance(a: Animal): number {
    return DUELO_FAUNA.alcanceM + a.campoM / 2 + (a.rol === "adepto" ? ROL_NEUTRAL.adepto.alcanceM : 0);
  }
  golpe(a: Animal): number {
    return energiaLlena(a) * DUELO_FAUNA.golpe * (a.duelo ? furiaDe(a.duelo, this.p.tiempo) : 1) * this.fuerzaRol(a);
  }

  /** In a duel, the first of its spells that is ready and has something to do now. */
  hechiza(a: Animal, d: NonNullable<Animal["duelo"]>, q: { readonly x: number; readonly z: number }, lejos: number): void {
    const t = this.p.tiempo;
    if (t < (a.listos.todos ?? 0)) return;
    const bajo = (o: Animal) => this.energia(o) < energiaLlena(o) * CONJURO.curaBajo;
    const h = a.hechizos.map((id) => hechizo(id)!).find(({ id, donde, alcanceM, radioM, efecto: ef }) => {
      if (t < (a.listos[id] ?? 0)) return false;
      if (donde === "lugar") return lejos <= alcanceM!;
      if (ef.cura) return this.suyos(a, a.x, a.z, radioM).some(bajo);
      if (ef.fuerza || ef.frena || ef.calla) return lejos <= radioM;
      return !ef.recobra || bajo(a);
    });
    if (!h) return;
    const fuerza = energiaLlena(a) * DUELO_FAUNA.golpe * furiaDe(d, t) * FUERZA_HECHIZO_FAUNA;
    a.listos[h.id] = t + h.enfriaS;
    a.listos.todos = t + CONJURO.entreS;
    if (h.efecto.recobra) d.energia = Math.min(energiaLlena(a), d.energia + energiaLlena(a) * h.efecto.recobra);
    if (h.efecto.furia) d.furia = { hasta: t + h.efecto.furia.s, fuerza: h.efecto.furia.fuerza };
    const { x, z } = h.donde === "lugar" ? q : a;
    this.ampara(a, h, x, z);
    this.p.conjura(a, h, fuerza, x, z);
  }

  private paso(a: Animal, d: NonNullable<Animal["duelo"]>, dt: number, siguen: boolean): void {
    if (d.descansa > 0) {
      // While its own are still at it, it does not get up.
      if (!siguen && (d.descansa -= dt * (a.ataca === undefined ? this.p.cuidaAnimales(a.manada.casa.lado) : 1)) <= 0) a.duelo = undefined;
      return;
    }
    // With a titan, it goes its own way (packs.ts).
    if (a.ataca !== undefined) return;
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
    if (a.rol === "medico") this.cura(a, dt);
    if (a.hechizos.length) this.hechiza(a, d, q, lejos);
    // (Its spell may have been enough.)
    if (!cerca(d.reta!)) return;
    if (lejos > this.alcance(a)) {
      const s = Math.min(lejos, DUELO_FAUNA.correMs * (a.rol === "explorador" ? 1 + ROL_NEUTRAL.explorador.paso : 1) * dt) / lejos;
      const [x, z] = [a.x + dx * s, a.z + dz * s];
      if (lejosDelGrupo(x, z) < DUELO_FAUNA.sueltaM && this.fauna.pisa(m, x, z)) Object.assign(a, { x, z, andando: true });
    } else if (this.p.tiempo >= d.proximo) {
      d.proximo = this.p.tiempo + DUELO_FAUNA.golpeS;
      this.p.responde(d.reta!, this.golpe(a), a);
    }
  }
}
