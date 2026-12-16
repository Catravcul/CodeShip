import type { Reality } from "@core/reality";

/**
 * A level of the start screen: one of the six sanctuaries on Cold Sanctuary's «depth = danger» axis
 * (docs/design/santuario3-iniciacion.md §5). Only some can be played; the others say why not.
 */
export interface Level {
  readonly id: string;
  /** Its number on the axis: 1 Terrestre … 5 Núcleo (Cold Sanctuary), 6 Espacio (Codeship). */
  readonly number: number;
  readonly name: string;
  /** How dangerous it is (Cold Sanctuary §3). */
  readonly danger: string;
  /** Its shape (Cold Sanctuary §3: joined, vertical, scattered, a castle, an orbit). */
  readonly topology: string;
  readonly desc: string;
  /**
   * Where it sits on the level map, in map units: `y` is the height on the axis (up: the sky and space; down:
   * the sea, the rock and the core), `x` and `z` spread the nodes so they do not hide each other.
   */
  readonly at: { readonly x: number; readonly y: number; readonly z: number };
  /**
   * Where it is on the world map of the start screen (Berón 2026-12-16: «el mapa del mundo con cada santuario»): its
   * latitude and longitude in degrees, and `r` its distance from the Earth's centre in Earth radii (1 the surface; less,
   * under it; more, above it, the heights exaggerated so they can be seen). `donde` says it in words.
   */
  readonly geo: { readonly lat: number; readonly lon: number; readonly r: number; readonly donde: string };
  /** `jugable`: it starts; `en-construccion`: it is being built (its card says what); `proximamente`: later. */
  readonly state: "jugable" | "en-construccion" | "proximamente";
  /** What its card says while it cannot be played. */
  readonly note?: string;
  readonly reality: Reality;
  readonly source: string;
}

/** A level as an option of the start screen's list. */
export interface LevelChoice {
  readonly id: string;
  readonly number: number;
  /** A tap picks it (and shows its card): the playable ones and the one being built. */
  readonly selectable: boolean;
  /** Why it cannot be started now. */
  readonly locked?: string;
  /** Its button: «Jugar», or «Continuar» for the level of a kept game. */
  readonly action: "Jugar" | "Continuar";
  /** Opened by a kept game of the level before it (its most powerful creatures surpassed; T21). */
  readonly opened?: boolean;
}

/** «Próximamente»: the lock of a level that is neither playable nor being built. */
export const SOON = "Próximamente";

/**
 * What an opened level that is not built yet says: to pass from one sanctuary to the next, its most powerful creatures
 * are surpassed (docs/design/santuario-espacial.md §10; in sanctuary 3, the 17 giant insects).
 */
export const OPENED = "Abierto: superaste a los insectos gigantes del santuario 3 · se está construyendo";

/** What each opened level says: who opened it (sanctuary 2 by sanctuary 1's powerful ones, T22; 4 by the insects). */
export const openedText = (n: number): string =>
  n === 2 ? "Abierto: superaste a los poderosos del santuario 1 (el oso polar, la morsa, las ballenas, los lobos y las orcas) · se está construyendo" : OPENED;

/**
 * The choices, with «Continuar» on the level of the newest kept game that can be resumed (docs/design/partidas.md),
 * and `opened`: the levels a kept game has opened (saves/domain/aerial-state.ts `aerialOpens`).
 */
export function levelChoices(levels: readonly Level[], save?: { readonly level: number }, opened: readonly number[] = []): LevelChoice[] {
  return levels.map((l) => {
    const open = opened.includes(l.number) && l.state !== "jugable";
    return {
      id: l.id,
      number: l.number,
      selectable: l.state !== "proximamente" || open,
      locked: l.state === "jugable" ? undefined : open ? openedText(l.number) : (l.note ?? SOON),
      action: save?.level === l.number && l.state === "jugable" ? "Continuar" : "Jugar",
      ...(open ? { opened: true } : {}),
    };
  });
}

/**
 * The level picked when the start screen opens (D168, T126: «Codeship empieza en el 8»): the one of the newest kept game
 * that can be resumed («Continuar»), so a kept game is never left behind; with none, `first`, the level a new game
 * starts in (levels.ts `FIRST_LEVEL`: the Sun), if it can be played; else the playable one highest on the map.
 */
export function firstPick(levels: readonly Level[], choices: readonly LevelChoice[], first?: string): string | undefined {
  const cont = choices.find((c) => c.action === "Continuar")?.id;
  if (cont) return cont;
  const ok = (id: string | undefined) => choices.some((c) => c.id === id && !c.locked);
  if (ok(first)) return first;
  return [...levels].sort((a, b) => b.at.y - a.at.y).find((l) => ok(l.id))?.id;
}

/**
 * A place of a sanctuary one can start the game in, straight from the world map (Berón 2026-12-16: «al hacer clic
 * muestra las áreas, así es posible entrar directamente en un área desde el principio»): the same places as the
 * sanctuary's own Mapa (its id is the Mapa's), with what the start screen needs to load its zone.
 */
export interface LugarInicio {
  readonly id: string;
  readonly label: string;
  readonly desc: string;
  /** Its chip of the Mapa («Pisos», «Animales»…), which gives its icon. */
  readonly category: string;
  /** The 3: the zone it is in (the kingdom of the clouds or the island), loaded from the start. */
  readonly zona?: "reino" | "isla";
  /** The 3: its way point, where she appears in her zone. */
  readonly punto?: string;
}
