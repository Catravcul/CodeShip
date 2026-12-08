import { canHunt, defense, predatorPower, type Medium, type Traits } from "./predation";

/**
 * MOTHERS DEFEND THEIR YOUNG (T28, Berón 2026-12-08, D10: «que las madres defiendan a sus crías»). Each species does it
 * as the real one does, so it is data: the polar bear stands in front of her cubs, lowers her head and huffs at a male
 * or anyone coming close; the musk oxen form a ring, horns out, the calves inside; the walrus holds her calf and faces
 * the bear with her tusks; the humpback puts herself between her calf and the orcas and lashes her tail. Species whose
 * mothers do not (the Arctic hare: the leverets hide alone, Aniskowicz et al. 1990) are just left out.
 *
 * The threat to a young one is the nearest of: a hunter that could take it, the player for the species that face
 * people (`contraObservador`, half the reach), or a grown male of its own kind for those whose males kill young
 * (`contraMachos`: the polar bear). The mother stands guard only if she is near enough to reach it in time.
 */
export interface Defensa {
  /** What she does, in words: «se planta delante de sus oseznos y bufa». */
  readonly verb: string;
  /** What the young one does: «se esconde detrás de su madre». */
  readonly cria?: string;
  /** How far from her young one a threat sets her off, m. */
  readonly alcanceM: number;
  readonly contraObservador?: boolean;
  readonly contraMachos?: boolean;
  /** The grown ones of her herd stand with her, round the young (the musk oxen's ring). */
  readonly enGrupo?: boolean;
}

export type Defensas = Readonly<Record<string, Defensa>>;

/** What the defence needs to know of an animal (the ecosystem's agents have it). */
export interface Animal {
  readonly id: number;
  readonly species: string;
  readonly x: number;
  readonly z: number;
  readonly scale: number;
  readonly young: boolean;
  readonly mother?: number;
  readonly inWater: boolean;
  readonly observer?: boolean;
  readonly sex?: "macho" | "hembra";
}

export interface Guardia {
  readonly madre: Animal;
  readonly amenaza: Animal;
  /** The others of her herd who stand with her. */
  readonly grupo: readonly Animal[];
  /** Their power together (domain/predation.ts predatorPower: what they would hit back with). */
  readonly guardia: number;
}

/** Allies of her herd this close to the young one join her ring, m. */
export const GRUPO_M = 15;
/** She defends if she is at most this many reaches away from her young one (else she cannot get there in time). */
const CERCA = 1.5;
/**
 * A hunter leaves a guarded young one when the guard hits back at least this share of the hunter's power, pack
 * included (supuesto: wolves rarely press an attack on a standing musk-ox ring, Mech 1970; Tener 1965).
 */
export const DISUADE = 0.7;

export const guardia = (guard: number, hunterPower: number): boolean => guard >= DISUADE * hunterPower;

const medium = (a: Animal): Medium => (a.inWater ? "agua" : "tierra");

/** Who threatens the young one `a` and who stands guard for it, if its mother defends and anything threatens. */
export function amenazaDe(a: Animal, byId: ReadonlyMap<number, Animal>, here: readonly Animal[], defensas: Defensas, traits: Readonly<Record<string, Traits>>): Guardia | undefined {
  if (!a.young || a.mother === undefined || a.scale <= 0) return undefined;
  const madre = byId.get(a.mother);
  if (!madre || madre.scale <= 0) return undefined;
  const d = defensas[madre.species];
  const tr = traits[a.species];
  if (!d || !tr || Math.hypot(madre.x - a.x, madre.z - a.z) > d.alcanceM * CERCA) return undefined;
  let amenaza: Animal | undefined;
  let best = Infinity;
  for (const o of here) {
    if (o.id === a.id || o.id === madre.id || o.scale <= 0) continue;
    const dist = Math.hypot(o.x - a.x, o.z - a.z);
    if (dist >= best) continue;
    let threat = false;
    if (o.observer) threat = !!d.contraObservador && dist < d.alcanceM * 0.5;
    else if (o.species === a.species) threat = !!d.contraMachos && !o.young && o.sex === "macho" && dist < d.alcanceM;
    else {
      const ot = traits[o.species];
      threat = !!ot && dist < d.alcanceM && canHunt(ot, predatorPower(ot, o.scale), a.species, tr, a.scale, medium(a), o.species);
    }
    if (threat) {
      amenaza = o;
      best = dist;
    }
  }
  if (!amenaza) return undefined;
  const mt = traits[madre.species]!;
  const grupo = d.enGrupo ? here.filter((o) => o.id !== madre.id && o.id !== a.id && o.species === madre.species && !o.young && !o.observer && o.scale > 0 && Math.hypot(o.x - a.x, o.z - a.z) < GRUPO_M) : [];
  const fuerza = predatorPower(mt, madre.scale) + grupo.reduce((s, o) => s + predatorPower(mt, o.scale), 0);
  return { madre, amenaza, grupo, guardia: Math.max(fuerza, defense(mt, madre.scale)) };
}
