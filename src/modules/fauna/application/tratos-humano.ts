import { acosoDe, inicio, pasoTrato, textoAtaque, textoAviso, RETIRADA_S, SALIDA, type DanoHumano, type EstadoTrato, type Fase, type TratoHumano } from "../domain/ataque-humano";

/**
 * THE ANIMALS AND A PERSON, IN A SCENE (K4; fauna/domain/ataque-humano.ts). Shared by every sanctuary: each passes
 * its species' ways with people (`TratoHumano`, its data with source), their names and, every frame, where she is and
 * the animals near her with what they are going through (young near, hunger, its bond with her). It keeps each one's
 * state and says what each does (stand and warn facing her, charge at her, come to play or nuzzle her: the scene moves
 * and poses them), the corner's standing warning, the messages of what just happened and the blows to her health.
 */
export interface AnimalCerca {
  readonly id: number;
  readonly especie: string;
  readonly x: number;
  readonly z: number;
  /** Its distances × this (its drawing scale outside: sanctuary rule §6.3). */
  readonly escala: number;
  readonly conCrias?: boolean;
  readonly hambre?: number;
  readonly vinculo: number;
  readonly acorralado?: boolean;
  /** Half its drawn length, m: it stops this much farther (its snout at her side, not its body through her). */
  readonly radio?: number;
}

export interface Ella {
  readonly x: number;
  readonly z: number;
  readonly medio: "tierra" | "agua";
  /** She fights back now (a spell cast at it in the last seconds: the scene's grimorio). */
  readonly seDefiende?: boolean;
}

/** What the scene does with one animal now. */
export interface Accion {
  readonly fase: Fase;
  /** «jugar-humano» etc.: the gallery's action of its species (each scene maps it). */
  readonly haciendo: string;
  /** Its label now: «se planta y bufa». */
  readonly verb: string;
  /** Where it goes (her, or beside her) and how fast, m/s; none: it stands facing her. */
  readonly hacia?: { readonly x: number; readonly z: number };
  readonly speed: number;
  /** It faces her. */
  readonly encara: { readonly x: number; readonly z: number };
}

/**
 * Can an animal reach her up and down (Berón 2026-12-17 16:18: «un oso se me ha acercado mientras volaba, no me llegaba
 * a tocar pero aún así veía mensajes de que me estaba atacando y derrumbando»)? Flying, she is out of reach of one that
 * does not fly once her feet are higher than it can rear and swipe (~70 % of its length, at least 2 m); otherwise the
 * old band (6 m ×escala up or down: a ledge, a dive).
 */
export function alcanzaEnAltura(o: { readonly ellaY: number; readonly ellaVuela: boolean; readonly animalY: number; readonly largoM: number; readonly animalVuela: boolean; readonly escala: number }): boolean {
  const dy = o.ellaY - o.animalY;
  if (o.ellaVuela && !o.animalVuela) return dy >= -6 * o.escala && dy <= Math.max(2, o.largoM * 0.7);
  return Math.abs(dy) <= 6 * o.escala;
}

export interface Golpe {
  readonly dano: DanoHumano;
  /** «El oso polar te derribó de un zarpazo». */
  readonly causa: string;
}

export interface PasoTratos {
  readonly acciones: ReadonlyMap<number, Accion>;
  /** The corner's standing warning (the nearest animal warning or charging her), or none. */
  readonly aviso?: string;
  /** What just happened, to tell. */
  readonly mensajes: readonly string[];
  readonly golpes: readonly Golpe[];
}

/** She lies still under this speed, m/s. */
const QUIETA_MS = 0.3;
/** It draws off from her this long after a blow, s (then the ecosystem has it again). */
const RETIRA_S = 8;

/** «un oso polar» → «el oso polar». */
export const definido = (n: string): string => n.replace(/^una /, "la ").replace(/^un /, "el ");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export class TratosHumano {
  private readonly estados = new Map<number, EstadoTrato>();
  /** Where she was last step: she lies still if she barely moves (the defenders let go of her). */
  private antes?: { readonly x: number; readonly z: number };

  constructor(
    private readonly tratos: Readonly<Record<string, TratoHumano>>,
    private readonly nombres: Readonly<Record<string, string>>,
    /** How she can win its bond, by species (sanctuary 1: the powerful ones'), for the warning: «cuídale o juega…». */
    private readonly vincular: (especie: string) => string | undefined = () => undefined,
    /** Whether a point is in its habitat (the scene's land or water for it); a move out of it is not made. */
    private readonly enHabitat: (especie: string, p: { readonly x: number; readonly z: number }) => boolean = () => true,
  ) {}

  /** Every encounter ends (a challenge, a duel or a flight began): no charge is left half-run to strike when it ends. */
  calma(): void {
    this.estados.clear();
  }

  /** Its state (tests, the scene's hook). */
  estado(id: number): EstadoTrato | undefined {
    return this.estados.get(id);
  }

  /** How far an animal of `especie` may matter to her (the scene skips the rest), m. */
  alcance(especie: string, escala: number): number {
    const t = this.tratos[especie];
    return t ? Math.max(t.avisoM, 12) * escala * SALIDA * 1.6 : 0;
  }

  paso(dt: number, ella: Ella, animales: readonly AnimalCerca[]): PasoTratos {
    const acciones = new Map<number, Accion>();
    const mensajes: string[] = [];
    const golpes: Golpe[] = [];
    let aviso: { texto: string; d: number } | undefined;
    const vistos = new Set<number>();
    const quieta = !!this.antes && dt > 0 && Math.hypot(ella.x - this.antes.x, ella.z - this.antes.z) / dt < QUIETA_MS;
    this.antes = { x: ella.x, z: ella.z };
    for (const a of animales) {
      const t = this.tratos[a.especie];
      if (!t) continue;
      vistos.add(a.id);
      const dist = Math.hypot(a.x - ella.x, a.z - ella.z);
      const e0 = this.estados.get(a.id) ?? inicio(t);
      const r = pasoTrato(e0, t, { dist, escala: a.escala, medio: ella.medio, vinculo: a.vinculo, conCrias: a.conCrias, hambre: a.hambre, acorralado: a.acorralado, quieta, seDefiende: ella.seDefiende }, dt);
      const e = r.estado;
      this.estados.set(a.id, e);
      const el = definido(this.nombres[a.especie] ?? a.especie);
      for (const ev of r.eventos) {
        if (ev.tipo === "golpe" && ev.sigue) {
          const causa = `${cap(el)} ${acosoDe(t).como}`;
          golpes.push({ dano: ev.dano, causa });
          mensajes.push(causa);
        } else if (ev.tipo === "suelta") mensajes.push(ev.por === "defensa" ? `Le plantas cara: ${el} te suelta y se va` : ev.por === "quieta" ? `Te quedas quieta: ${el} deja de verte como amenaza y te suelta` : ev.por === "escapa" ? `Te zafas de ${el}` : `${cap(el)} te suelta`);
        else if (ev.tipo === "vigila") mensajes.push(`${cap(el)} se queda vigilándote de cerca: no te acerques`);
        else if (ev.tipo === "farol") mensajes.push(`${cap(el)} carga… y se para a unos metros: era un farol. Aléjate ya`);
        else if (ev.tipo === "golpe") {
          const causa = `${cap(el)} ${t.ataque}`;
          golpes.push({ dano: ev.dano, causa });
          mensajes.push(ev.dano.severidad > 0 ? `${causa}. ${ev.dano.kind === "herida" ? "Tienes una herida" : "Tienes un golpe"}: que te curen en el hospital («Curar una herida»)` : `${causa}`);
        } else if (ev.tipo === "se-calma") mensajes.push(ev.porVinculo ? `${cap(el)} se calma: te conoce` : `Te alejaste: ${el} se calma`);
        else if (ev.tipo === "juega" && t.juego) mensajes.push(`${cap(el)} ${t.juego}`);
        else if (ev.tipo === "carino" && t.carino) mensajes.push(`${cap(el)} ${t.carino}`);
      }
      const encara = { x: ella.x, z: ella.z };
      const junto = (m: number) => {
        const k = dist > 1e-6 ? Math.max(0, dist - m * a.escala - (a.radio ?? 0)) / dist : 0;
        return { x: a.x + (ella.x - a.x) * k, z: a.z + (ella.z - a.z) * k };
      };
      if (e.fase === "ataca" && e.motivo) {
        // On her: it keeps at her (the scene holds it at her side), and the corner says what to do.
        const texto = textoAtaque(t, e.motivo, el);
        if (!aviso || dist < aviso.d) aviso = { texto, d: -1 };
        acciones.set(a.id, { fase: e.fase, haciendo: "atacar-humano", verb: acosoDe(t).como, hacia: junto(0.3), speed: t.cargaMs * a.escala, encara });
      } else if (e.fase === "vigila") {
        // It stands guard a few of its lengths off, facing her.
        if (!aviso || dist < aviso.d) aviso = { texto: `${cap(el)} te vigila de cerca: aléjate despacio, sin correr`, d: dist };
        const k = dist > 1e-6 ? Math.max(0, (t.ataqueM * 0.6 * a.escala) - dist) / dist : 0;
        acciones.set(a.id, { fase: e.fase, haciendo: "amenazar-humano", verb: "se queda vigilándote", hacia: { x: a.x + (a.x - ella.x) * k, z: a.z + (a.z - ella.z) * k }, speed: t.cargaMs * 0.2 * a.escala, encara });
      } else if ((e.fase === "amenaza" || e.fase === "carga") && e.motivo) {
        const texto = textoAviso(t, e.motivo, el, this.vincular(a.especie));
        if (!aviso || dist < aviso.d) aviso = { texto, d: dist };
        // Warning, it stands facing her; a predator stalks her, slowly.
        if (e.fase === "amenaza") acciones.set(a.id, e.motivo === "presa" ? { fase: e.fase, haciendo: "acechar-humano", verb: t.acecho ?? t.aviso, hacia: junto(1), speed: t.cargaMs * 0.15, encara } : { fase: e.fase, haciendo: "amenazar-humano", verb: t.aviso, speed: 0, encara });
        else acciones.set(a.id, { fase: e.fase, haciendo: "cargar-humano", verb: "carga contra ti", hacia: junto(1), speed: t.cargaMs * a.escala, encara });
      } else if (e.fase === "retirada" && e.t < RETIRA_S && dist > 1e-6) {
        // After its blow it draws off from her, to its warning reach, at a walk; then back to its own.
        const k = (t.avisoM * a.escala) / dist;
        acciones.set(a.id, { fase: e.fase, haciendo: "retirarse", verb: "se aleja de ti", hacia: { x: a.x + (a.x - ella.x) * k, z: a.z + (a.z - ella.z) * k }, speed: t.cargaMs * 0.3 * a.escala, encara: { x: a.x + (a.x - ella.x), z: a.z + (a.z - ella.z) } });
      } else if (e.fase === "huye" && dist > 1e-6) {
        // It moves off from her, at a trot, out of her way (most wild animals do).
        const k = (t.avisoM * a.escala * SALIDA * 1.1) / dist;
        acciones.set(a.id, { fase: e.fase, haciendo: "huir-humano", verb: "se aparta de ti", hacia: { x: a.x + (a.x - ella.x) * k, z: a.z + (a.z - ella.z) * k }, speed: t.cargaMs * 0.4 * a.escala, encara: { x: a.x + (a.x - ella.x), z: a.z + (a.z - ella.z) } });
      } else if (e.fase === "juega" && t.juego) acciones.set(a.id, { fase: e.fase, haciendo: "jugar-humano", verb: t.juego, hacia: junto(3), speed: t.cargaMs * 0.3, encara });
      else if (e.fase === "carino" && t.carino) acciones.set(a.id, { fase: e.fase, haciendo: "carino-humano", verb: t.carino, hacia: junto(1.5), speed: t.cargaMs * 0.2, encara });
    }
    // A move out of its habitat (off its ice, onto the land for a swimmer) is not made: it stays to its own ways.
    for (const [id, ac] of acciones) {
      const a = animales.find((q) => q.id === id)!;
      if (ac.hacia && !this.enHabitat(a.especie, ac.hacia)) acciones.delete(id);
    }
    // The ones out of reach: a charge or a warning ends; one drawing back keeps its clock (it does not come straight back).
    for (const [id, e] of this.estados) {
      if (vistos.has(id)) continue;
      if (e.fase === "retirada" && e.t + dt < RETIRADA_S) this.estados.set(id, { ...e, t: e.t + dt });
      else this.estados.delete(id);
    }
    return { acciones, ...(aviso ? { aviso: aviso.texto } : {}), mensajes, golpes };
  }
}
