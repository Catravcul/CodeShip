import type { Reality } from "@core/reality";

/**
 * WHEN A REAL ANIMAL ATTACKS A PERSON, AND HOW THE BOND STOPS IT (K4; Berón 2026-12-15 16:55: «Los animales también
 * pueden atacar a los humanos, se supone que se deben crear realistas y además me parece que está documentado sobre el
 * bond que permitiría que no ataquen o que incluso jueguen o expresen cariño»).
 *
 * Real wild animals mostly flee or ignore people. They attack for a few reasons, each species its own (data of each
 * sanctuary, with its source): a mother defending her young (the polar bear with cubs, the musk ox, the walrus), a
 * hungry predator that takes prey of a person's size (the polar bear: Wilder et al. 2017, most attacks by thin adult
 * males), one that is crowded (approached closer than it will bear: the musk ox, the walrus on land) or cornered. And
 * nearly always it warns first (huffs, snorts, paws the ground, lowers its head): there is time to back off; the
 * defensive ones often charge to stop short (a bluff) before a real charge. A predator stalks instead of warning.
 *
 * Cold Sanctuary (docs/cold-sanctuary/sistemas/world-topology-and-planes.md §4.1): with no bond «rige la ley natural…
 * el carnívoro puede cazar al jugador»; raising the bond (playing + caring, bond-activity-system.md) is what unlocks the
 * play with ever more dangerous creatures. So here the bond (0–1, the scene's: in sanctuary 1 the powerful ones'
 * `vinculos`) lowers its aggression (shorter reach, more patience, softer blows) until at `VINCULO_PAZ` it no longer
 * attacks; from there it plays with her (if its species does), and at `VINCULO_CARINO` it shows her affection.
 *
 * Pure: the scene says how far she is, where, and what the animal is going through; this says what it does, and the
 * events (a warning, a bluff, a blow, calming down) the scene shows in the corner and applies to her health.
 */
export type Motivo = "crias" | "presa" | "invadido" | "acorralado";

/** What it does to a person it has no reason to attack: most flee; some (the Weddell seal, the orca) just carry on. */
export type SinMotivo = "huye" | "tolera";

export interface DanoHumano {
  /** The kind of wound (medical/domain/health.ts ConditionKind): no gore, a bruise or a wound to treat. */
  readonly kind: "contusion" | "herida";
  /** 0–1 (Health): 0,6 or more puts her in the sickbay. */
  readonly severidad: number;
  /** A bite (it can turn into an abscess untreated). */
  readonly mordedura?: boolean;
}

/**
 * 2026-12-16 (Berón: «me atacaron dos leones y un búfalo, me atacaron y se fueron, imagino que en la vida real sería
 * diferente»): what an attack is once it reaches her, by species (real, with source). A predator that takes a person
 * holds on and keeps biting (the lion's throat hold, the crocodile's grip and roll, the polar bear's) until she gets
 * free or fights back; a buffalo gores, tosses and comes back to trample the one on the ground; a mother keeps at it
 * until she no longer sees a threat (one who lies still and protects her neck), then stands guard over her young.
 */
export interface Acoso {
  /** Blows of one attack, the first included, while she stays within its reach. */
  readonly golpes: number;
  /** Seconds between them. */
  readonly cadenciaS: number;
  /** What it does on her after the first blow: «te sujeta por el cuello y no te suelta». */
  readonly como: string;
  /** Then it stands guard over her and its own (`vigila`: closer than its charge reach, it charges again) or goes. */
  readonly despues: "vigila" | "se-marcha";
  /** How long it guards, s (`vigila`). */
  readonly vigilaS?: number;
}

export interface TratoHumano {
  readonly sinMotivo: SinMotivo;
  /** Why it may attack, in the order it weighs them; empty: never (it flees or tolerates). */
  readonly motivos: readonly Motivo[];
  /** Where it can reach her: on land, in the water or both. */
  readonly medios: readonly ("tierra" | "agua")[];
  /** Real distance at which it warns (or starts stalking), m; the scene scales it by its drawing. */
  readonly avisoM: number;
  /** Real distance at which it charges, m. */
  readonly ataqueM: number;
  /** Seconds of warning before it charges if she stays inside `avisoM` (crowding alone charges only inside `ataqueM`). */
  readonly avisoS: number;
  /** Speed of its charge, m/s (real; the scene's drawing scales it with the distances). */
  readonly cargaMs: number;
  /** Bluff charges (it stops short) before a real one, when defending; a predator never bluffs. */
  readonly faroles: number;
  /** Its warning, in words: «bufa, chasquea las mandíbulas y baja la cabeza». */
  readonly aviso: string;
  /** How a predator of people closes in instead: «te acecha con la cabeza alta, sin quitarte la vista». */
  readonly acecho?: string;
  readonly ataque: string;
  readonly dano: DanoHumano;
  /** Its attack once it reaches her (none: one blow and it goes). */
  readonly acoso?: Acoso;
  /** The hunger from which it takes a person as prey (none: `HAMBRE_PRESA`). */
  readonly hambrePresa?: number;
  /** What it does when it plays with her (bond ≥ VINCULO_PAZ), if its species plays. */
  readonly juego?: string;
  /** How it shows affection (bond ≥ VINCULO_CARINO). */
  readonly carino?: string;
  readonly fuente: string;
  readonly reality: Reality;
}

export type Fase = "calma" | "huye" | "tolera" | "amenaza" | "carga" | "ataca" | "vigila" | "retirada" | "juega" | "carino";

export interface EstadoTrato {
  readonly fase: Fase;
  /** Seconds in this phase. */
  readonly t: number;
  readonly motivo?: Motivo;
  /** Bluffs left in this encounter. */
  readonly faroles: number;
  /** How long this charge lasts (s). */
  readonly cargaS?: number;
  /** How far she was when it began its charge (m): if she is farther when its time is up, she got away from it. */
  readonly cargaDesde?: number;
  /** Blows given in this attack (`ataca`). */
  readonly golpesDados?: number;
}

export interface ContextoTrato {
  /** How far she is, m (the scene's). */
  readonly dist: number;
  /** The species' distances × this (the drawing at ×2 brings its distances: sanctuary rule §6.3). */
  readonly escala?: number;
  /** Where she is. */
  readonly medio: "tierra" | "agua";
  /** Its bond with her, 0–1. */
  readonly vinculo: number;
  /** A young one of hers alive and near. */
  readonly conCrias?: boolean;
  /** Its hunger, 0–1 (fauna/domain/desires.ts). */
  readonly hambre?: number;
  /** No way out but through her (the scene says, if it can tell). */
  readonly acorralado?: boolean;
  /** She fights back (a spell at it): a predator lets go of prey that fights (Packer 2005; Polar Bears International). */
  readonly seDefiende?: boolean;
  /** She lies still (she does not move): a defender stops once it no longer sees her as a threat. */
  readonly quieta?: boolean;
}

export type EventoTrato =
  | { readonly tipo: "aviso"; readonly motivo: Motivo }
  | { readonly tipo: "farol" }
  | { readonly tipo: "golpe"; readonly dano: DanoHumano; readonly sigue?: boolean }
  | { readonly tipo: "suelta"; readonly por: "defensa" | "quieta" | "escapa" | "harto" }
  | { readonly tipo: "vigila" }
  | { readonly tipo: "se-calma"; readonly porVinculo: boolean }
  | { readonly tipo: "juega" }
  | { readonly tipo: "carino" };

/** From this bond it no longer attacks (the powerful ones of sanctuary 1 accept to play from 0,6: VINCULO_JUEGO). */
export const VINCULO_PAZ = 0.6;
/** From this bond it shows affection (a won friendly duel leaves it at 1; three cares, 0,96). */
export const VINCULO_CARINO = 0.9;
/** A predator hunts people only this hungry (Wilder et al. 2017: most predatory polar bears were thin, starving). */
export const HAMBRE_PRESA = 0.6;
/** It lets her go once she is this many warning reaches away (she backed off). */
export const SALIDA = 1.2;
/** A charge she outruns: this many warning reaches away, it gives up. */
const ESCAPA = 1.5;
/** After a blow (or a charge given up) it goes back to its own for this long, s (licencia de juego). */
export const RETIRADA_S = 30;
/** It comes to play or nuzzle her within this many charge reaches (at least 6 m). */
const CERCA_JUEGO = 2;

export const inicio = (t: TratoHumano): EstadoTrato => ({ fase: "calma", t: 0, faroles: t.faroles });

/** How aggressive the bond leaves it: 1 with none, 0 from VINCULO_PAZ. */
export const agresion = (vinculo: number): number => Math.max(0, 1 - vinculo / VINCULO_PAZ);

/** Its reasons now, the first that holds (none: it has no reason to attack her). */
export function motivoDe(t: TratoHumano, c: ContextoTrato): Motivo | undefined {
  if (!t.medios.includes(c.medio) || agresion(c.vinculo) <= 0) return undefined;
  for (const m of t.motivos) {
    if (m === "crias" && c.conCrias) return m;
    if (m === "presa" && (c.hambre ?? 0) >= (t.hambrePresa ?? HAMBRE_PRESA)) return m;
    if (m === "acorralado" && c.acorralado) return m;
    // Crowded: she came inside its warning reach (it warns; it charges only if she comes inside its charge reach).
    if (m === "invadido" && c.dist < avisoDe(t, c) * SALIDA) return m;
  }
  return undefined;
}

/** Its warning reach now (scaled by its drawing and lowered by the bond), m. */
export const avisoDe = (t: TratoHumano, c: ContextoTrato): number => t.avisoM * (c.escala ?? 1) * agresion(c.vinculo);
/** Its charge reach now, m. */
export const ataqueDe = (t: TratoHumano, c: ContextoTrato): number => t.ataqueM * (c.escala ?? 1) * agresion(c.vinculo);

const calma = (t: TratoHumano): EstadoTrato => inicio(t);

/** Its attack (one blow and it goes, if its data gives none). */
export const acosoDe = (t: TratoHumano): Acoso => t.acoso ?? { golpes: 1, cadenciaS: 1, como: t.ataque, despues: "se-marcha" };
/** A follow-up blow hurts this much of the first (the game's: no gore, but each one counts). */
export const SIGUE_K = 0.4;
/** It guards her this long if its data says nothing, s. */
export const VIGILA_S = 20;

/** After its last blow (or letting her go): it stands guard or goes back to its own. */
function despues(t: TratoHumano, ev: EventoTrato[]): EstadoTrato {
  if (acosoDe(t).despues === "vigila") {
    ev.push({ tipo: "vigila" });
    return { fase: "vigila", t: 0, faroles: 0 };
  }
  return { fase: "retirada", t: 0, faroles: t.faroles };
}

/** What it does with no reason to attack (or with a bond that rules it out), if she is near. */
function enPaz(t: TratoHumano, c: ContextoTrato): { fase: Fase; evento?: EventoTrato } {
  const near = Math.max(6, t.ataqueM * CERCA_JUEGO) * (c.escala ?? 1);
  const lejos = Math.max(near, t.avisoM * (c.escala ?? 1));
  // It plays or nuzzles her only where it can be with her (an orca never comes up onto the ice to play).
  const conElla = t.medios.includes(c.medio);
  if (conElla && c.vinculo >= VINCULO_CARINO && t.carino && c.dist < near) return { fase: "carino" };
  // A mother with her young plays only with the closest bond; she still lets her be.
  if (conElla && c.vinculo >= VINCULO_PAZ && t.juego && c.dist < near && !c.conCrias) return { fase: "juega" };
  if (c.vinculo >= VINCULO_PAZ) return { fase: c.dist < lejos ? "tolera" : "calma" };
  if (c.dist < lejos) return { fase: t.sinMotivo };
  return { fase: "calma" };
}

/**
 * One step: what it does now and what happened. Its warning comes first (`aviso`); she has `avisoS` (longer with more
 * bond) to back off past `SALIDA` warning reaches before it charges, and closer than `ataqueM` it charges at once. A
 * defender's first charges are bluffs; the real one ends in a blow (`golpe`: a bruise or a wound, softer with bond),
 * then it goes back to its own for `RETIRADA_S`.
 */
export function pasoTrato(e: EstadoTrato, t: TratoHumano, c: ContextoTrato, dt: number): { estado: EstadoTrato; eventos: EventoTrato[] } {
  const ev: EventoTrato[] = [];
  const out = (estado: EstadoTrato) => ({ estado, eventos: ev });
  const aviso = avisoDe(t, c);
  const ataque = ataqueDe(t, c);
  const ag = agresion(c.vinculo);
  if (e.fase === "retirada") return out(e.t + dt >= RETIRADA_S ? calma(t) : { ...e, t: e.t + dt });
  const motivo = motivoDe(t, c);
  if (e.fase === "vigila") {
    // It stands guard over her and its own: with the bond, or her far, or its time up, it goes back to its own.
    if (ag <= 0) {
      ev.push({ tipo: "se-calma", porVinculo: true });
      return out(calma(t));
    }
    const tt = e.t + dt;
    if (c.dist > avisoDe(t, c) * SALIDA || tt >= (acosoDe(t).vigilaS ?? VIGILA_S)) return out({ fase: "retirada", t: 0, faroles: t.faroles });
    // She moves at it again (not lying still): it charges again, with no bluff.
    if (motivo && c.dist < ataque * 0.5 && !c.quieta) return out({ fase: "carga", t: 0, motivo, faroles: 0, cargaS: Math.max(0.6, c.dist / (t.cargaMs * (c.escala ?? 1))), cargaDesde: c.dist });
    return out({ ...e, t: tt });
  }
  if (e.fase === "ataca") {
    const A = acosoDe(t);
    if (ag <= 0) {
      ev.push({ tipo: "se-calma", porVinculo: true });
      return out(calma(t));
    }
    // A predator lets go of prey that fights back; a defender, of one that lies still (it no longer sees a threat).
    if (e.motivo === "presa" && c.seDefiende) {
      ev.push({ tipo: "suelta", por: "defensa" });
      return out({ fase: "retirada", t: 0, faroles: t.faroles });
    }
    if (e.motivo !== "presa" && c.quieta && e.t + dt >= A.cadenciaS / 2) {
      ev.push({ tipo: "suelta", por: "quieta" });
      return out(despues(t, ev));
    }
    // She got free of it: a hungry predator runs after her again; a defender stands guard.
    if (c.dist > Math.max(ataque, 3 * (c.escala ?? 1))) {
      ev.push({ tipo: "suelta", por: "escapa" });
      if (e.motivo === "presa" && motivo === "presa") return out({ fase: "carga", t: 0, motivo, faroles: 0, cargaS: Math.max(0.6, c.dist / (t.cargaMs * (c.escala ?? 1))), cargaDesde: c.dist });
      return out(despues(t, ev));
    }
    const tt = e.t + dt;
    if (tt < A.cadenciaS) return out({ ...e, t: tt });
    const dados = (e.golpesDados ?? 1) + 1;
    const k = (0.5 + 0.5 * ag) * SIGUE_K;
    ev.push({ tipo: "golpe", dano: { ...t.dano, severidad: Math.round(t.dano.severidad * k * 100) / 100 }, sigue: true });
    if (dados >= A.golpes) {
      ev.push({ tipo: "suelta", por: "harto" });
      return out(despues(t, ev));
    }
    return out({ ...e, t: 0, golpesDados: dados });
  }
  if (e.fase === "amenaza" || e.fase === "carga") {
    if (!motivo || ag <= 0) {
      ev.push({ tipo: "se-calma", porVinculo: ag <= 0 || (c.vinculo > 0 && c.dist < aviso * SALIDA) });
      const p = enPaz(t, c);
      return out({ ...calma(t), fase: p.fase === t.sinMotivo ? "calma" : p.fase });
    }
    if (e.fase === "amenaza") {
      if (c.dist > aviso * SALIDA) {
        ev.push({ tipo: "se-calma", porVinculo: false });
        return out(calma(t));
      }
      const paciencia = t.avisoS * (1 + c.vinculo / VINCULO_PAZ);
      const tt = e.t + dt;
      const carga = c.dist < ataque || (motivo !== "invadido" && tt >= paciencia);
      if (!carga) return out({ ...e, t: tt, motivo });
      return out({ fase: "carga", t: 0, motivo, faroles: e.faroles, cargaS: Math.max(0.6, c.dist / (t.cargaMs * (c.escala ?? 1))), cargaDesde: c.dist });
    }
    // Charging.
    if (c.dist > aviso * ESCAPA) {
      ev.push({ tipo: "se-calma", porVinculo: false });
      return out({ fase: "retirada", t: 0, faroles: t.faroles });
    }
    const tt = e.t + dt;
    // It strikes only if it reached her: she is no farther than when it began (or within its striking reach); if she ran
    // and gained on it, it keeps charging (or gives up, above).
    if (tt < (e.cargaS ?? 1) || c.dist > Math.max(ataque, e.cargaDesde ?? Infinity)) return out({ ...e, t: tt });
    if (e.motivo !== "presa" && e.faroles > 0) {
      ev.push({ tipo: "farol" });
      return out({ fase: "amenaza", t: 0, motivo: e.motivo, faroles: e.faroles - 1 });
    }
    const k = 0.5 + 0.5 * ag;
    ev.push({ tipo: "golpe", dano: { ...t.dano, severidad: Math.round(t.dano.severidad * k * 100) / 100 } });
    // Its attack goes on on her (2026-12-16), or, with one blow, it guards or goes.
    if (acosoDe(t).golpes > 1) return out({ fase: "ataca", t: 0, motivo: e.motivo, faroles: 0, golpesDados: 1 });
    return out(despues(t, ev));
  }
  // Calm, fleeing, tolerating, playing, nuzzling: a reason to attack and she inside its warning reach starts a warning.
  if (motivo && c.dist < aviso) {
    ev.push({ tipo: "aviso", motivo });
    return out({ fase: "amenaza", t: 0, motivo, faroles: e.faroles });
  }
  const p = enPaz(t, c);
  if (p.fase !== e.fase && (p.fase === "juega" || p.fase === "carino")) ev.push({ tipo: p.fase });
  return out({ ...e, fase: p.fase, t: p.fase === e.fase ? e.t + dt : 0 });
}

/** While it is on her, what to do (real advice): fight a predator back, lie still before a defender. */
export function textoAtaque(t: TratoHumano, motivo: Motivo, el: string): string {
  const cap = el.charAt(0).toUpperCase() + el.slice(1);
  if (motivo === "presa") return `${cap} ${acosoDe(t).como}: te caza. ¡Defiéndete! (un hechizo contra él: fuego, impulso); a quien le planta cara lo suelta`;
  return `${cap} ${acosoDe(t).como}. Quédate quieta y protégete la nuca: cuando no te vea como amenaza, te dejará`;
}

/** Its warning in words, for the corner: «El oso polar bufa…: aléjate despacio». */
export function textoAviso(t: TratoHumano, motivo: Motivo, el: string, vincular?: string): string {
  const cap = el.charAt(0).toUpperCase() + el.slice(1);
  if (motivo === "presa") return `${cap} ${t.acecho ?? t.aviso}: tiene hambre y te ve como presa. Aléjate ya, sin correr ni darle la espalda`;
  const por = motivo === "crias" ? "defiende a sus crías" : motivo === "acorralado" ? "se ve acorralado" : "te tiene demasiado cerca";
  return `${cap} ${t.aviso}: ${por}. Aléjate despacio${vincular ? `; ${vincular}` : ""}`;
}
