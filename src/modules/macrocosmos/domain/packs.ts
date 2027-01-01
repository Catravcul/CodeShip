import { DUELO_FAUNA } from "../data/duelos-fauna";
import { PACK, TITAN } from "../data/neutrales";
import { energiaLlena, type DuelosFauna } from "./duelos-fauna";
import type { Animal, FaunaCampo } from "./fauna-campo";
import { callada, pasoDe } from "./hechizos";
import type { Campo, Punto, Terreno } from "./terreno";
import type { AnfitrionTitanes, TitanCampo } from "./titanes";

/** What a pack needs of the match besides what its titan does. */
export interface AnfitrionPacks extends AnfitrionTitanes {
  persona(lado: number, x: number, z: number, radioM: number): (Punto & { readonly id: number }) | undefined;
  /** One of the pack's blow, on someone and on a building. */
  responde(id: number, fuerza: number, de: Animal): void;
  muerde(de: Animal, edificio: number, fuerza: number): void;
  /** They have set out with that side's titan. */
  pack(lado: number, x: number, z: number, cuantos: number): void;
}

/**
 * THE TITANS' PACKS (Berón 2027-01-01: «si pierden se van a descansar y luego vuelven junto a animales, se reparten los del
 * santuario entre los titanes y atacan todos juntos sus santuarios objetivo en modo packs»; docs/design/macrocosmos.md §7.17):
 * from its second assault a titan brings the grown animals of the land it challenges, from the third their chimeras too and
 * from the fourth the abominations. Those of the lands whose sanctuary is out are shared among the titans left. They leave
 * their habitats, go for its people and its buildings, and once the titan is gone, whoever is still up walks home the way it came.
 */
export class Packs {
  constructor(private readonly fauna: FaunaCampo, private readonly duelos: DuelosFauna, private readonly t: Terreno, private readonly p: AnfitrionPacks) {}

  /** Those upon that side now. */
  de(lado: number): Animal[] {
    return this.fauna.animales.filter((a) => a.ataca === lado && !a.duelo?.descansa);
  }

  /** All of them, whoever they are upon. */
  get todos(): Animal[] {
    return this.fauna.animales.filter((a) => a.ataca !== undefined && !a.duelo?.descansa);
  }

  /** Whom a titan brings to the assault after so many. */
  private viene(a: Animal, asaltos: number): boolean {
    if (a.grande === "titan" || a.ataca !== undefined || a.rastro || a.duelo || !this.duelos.puede(a)) return false;
    return asaltos >= PACK.desde[a.grande ?? "animal"];
  }

  /** They set out: the land's own, and its share of those of the lands left without a sanctuary (those that never had one, on a map for more than play, stay at home). */
  junta(t: TitanCampo, todos: readonly TitanCampo[]): void {
    const casa = this.p.casa(t.lado);
    if (!casa) return;
    // (Nobody crosses into another medium: no fish on land, no lion under the sea.)
    const medio = (q: Punto) => this.t.bajo(q.x, q.z);
    const van = this.fauna.manadas.filter((m, i) => {
      const dueno = todos.find((o) => o.a.manada.casa.lado === m.casa.lado);
      if (!dueno) return false;
      if (this.p.casa(dueno.lado)) return dueno === t;
      const quedan = todos.filter((o) => { const c = this.p.casa(o.lado); return c && medio(c) === medio(m.casa); });
      return quedan[i % quedan.length] === t;
    }).flatMap((m) => m.grupo.filter((a) => this.viene(a, t.asaltos)));
    for (const a of van) {
      a.ataca = t.lado;
      a.rastro = [{ x: a.x, z: a.z }];
      a.duelo = { energia: energiaLlena(a), reta: undefined, rivales: new Set(), calma: 0, descansa: 0, proximo: 0 };
    }
    if (van.length) this.p.pack(t.lado, van[0]!.x, van[0]!.z, van.length);
  }

  avanza(dt: number, todos: readonly TitanCampo[]): void {
    for (const a of this.fauna.animales) {
      if (a.ataca !== undefined) {
        // Its titan gone, or nobody left to challenge: whoever is up goes home. One that gave up, once it is rested.
        const t = todos[a.ataca]!;
        if (!a.duelo) a.ataca = undefined;
        else if (!a.duelo.descansa) {
          if (!this.p.casa(a.ataca) || (t.a.fuera && t.falta > PACK.antesS)) (a.ataca = undefined), (a.duelo = undefined);
          else this.ataca(a, a.ataca, dt);
        }
      }
      if (a.ataca === undefined && a.rastro && !a.duelo) a.fuera = "camino";
    }
  }

  private ataca(a: Animal, lado: number, dt: number): void {
    const { p } = this;
    const d = a.duelo!;
    a.andando = false;
    const calla = callada(d, p.tiempo);
    // Someone it can go straight at; with nobody, the buildings.
    const alguien = p.persona(lado, a.x, a.z, PACK.vistaM);
    const u = alguien && this.t.recto(a.x, a.z, alguien.x, alguien.z) ? alguien : undefined;
    const e = u ? undefined : p.edificio(lado, a.x, a.z);
    const q = u ?? e;
    const muro = e?.radioM ?? 0;
    const lejos = q ? Math.hypot(q.x - a.x, q.z - a.z) : Infinity;
    // (Whoever it goes for, its spells are felt by all their side.)
    if (u) {
      a.manada.rivales.add(u.id);
      if (a.hechizos.length && !calla) {
        this.duelos.hechiza(a, d, u, lejos);
        // (Its spell may have been enough.)
        if (p.persona(lado, a.x, a.z, PACK.vistaM)?.id !== u.id) return;
      }
    }
    if (q && lejos - muro <= this.duelos.alcance(a)) {
      a.yaw = Math.atan2(q.x - a.x, q.z - a.z);
      if (calla || p.tiempo < d.proximo) return;
      d.proximo = p.tiempo + DUELO_FAUNA.golpeS;
      const fuerza = this.duelos.golpe(a);
      if (u) p.responde(u.id, fuerza, a);
      else p.muerde(a, e!.id, fuerza * PACK.contraEdificio);
      return;
    }
    // Near enough, straight at it; from further, by the way the troops go.
    const casa = p.casa(lado)!;
    const recto = q && lejos - muro < PACK.vistaM && this.t.recto(a.x, a.z, q.x + ((a.x - q.x) * muro) / lejos, q.z + ((a.z - q.z) * muro) / lejos);
    this.fauna.marcha(a, recto ? undefined : this.campo(casa), q ?? casa, PACK.andaMs * pasoDe(d, p.tiempo) * dt);
    const ultimo = a.rastro!.at(-1)!;
    if (Math.hypot(ultimo.x - a.x, ultimo.z - a.z) > PACK.rastroM) a.rastro!.push({ x: a.x, z: a.z });
  }

  private campo(casa: Punto): Campo {
    return this.t.campoA(casa.x, casa.z);
  }
}

/** Whether a pack sets out now with that titan. */
export const tocaPack = (t: TitanCampo): boolean => t.asaltos > 0 && !!t.a.fuera && t.falta <= PACK.antesS && t.falta < TITAN.duraS + TITAN.descansaS;
