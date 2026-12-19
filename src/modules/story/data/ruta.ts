/**
 * THE STORY'S ROUTE THROUGH THE SANCTUARIES (docs/design/santuario3-estructura.md §12; Berón 2026-11-28: «Domenica en
 * modo historia pasará directo de sanctuary3 a sanctuary6 despidiéndose de sus amigos que vayan a otros sanctuaries
 * como Kushal que seguirá a sanctuary4»). FICCIÓN (Berón). Sanctuary 3 is sanctuary 6's door: its launch goes there.
 */
export interface StoryFarewell {
  readonly who: string;
  /** The sanctuary the friend goes on to. */
  readonly to: number;
}
export const STORY_ROUTE = {
  /** Doménica's sanctuaries in story mode, in order, from sanctuary 3: straight to 6. */
  domenica: [3, 6] as const,
  /** The friends she says goodbye to on leaving sanctuary 3, and where they go. */
  farewells: [{ who: "Kushal", to: 4 }] as readonly StoryFarewell[],
  label: "ficción",
} as const;
