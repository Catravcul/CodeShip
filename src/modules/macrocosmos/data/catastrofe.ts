/**
 * THE GUARDIAN THAT IS A NATURAL CATASTROPHE (docs/design/catastrofe-guardian.md): the second guardian of the law of the
 * sanctuaries, with one spell of its own, the change of shape. Berón 2026-12-27: «en forma gigante puede causar mas daño
 * directo, pero en modo catastrofe cubre mas area de daño aunque baje menos energía». The numbers are ours.
 */
export type Forma = "gigante" | "catastrofe";
export const FORMAS: readonly Forma[] = ["gigante", "catastrofe"];

export interface NumerosForma {
  /** Its blow, in times what someone of its level strikes with; each one it reaches feels all of it. */
  readonly fuerza: number;
  /** How far round where it strikes the blow is felt (m). */
  readonly radioM: number;
  /** Where that is: whom it strikes (a fist), or itself (the storm is all round it). */
  readonly centro: "blanco" | "propio";
  /** From how far it strikes (m, from the edge of a building). */
  readonly alcanceM: number;
  /** How fast it goes, in times its level's pace. */
  readonly paso: number;
  /** Whether it goes over mountains and woods. */
  readonly vuela: boolean;
}

export const FORMA: Readonly<Record<Forma, NumerosForma>> = {
  gigante: { fuerza: 1.6, radioM: 6, centro: "blanco", alcanceM: 7, paso: 0.9, vuela: false },
  catastrofe: { fuerza: 0.45, radioM: 20, centro: "propio", alcanceM: 12, paso: 1.2, vuela: true },
};

/** The spell: how long the change takes (it neither walks nor strikes meanwhile) and until the next one (s, from its start). */
export const CAMBIO = { duraS: 1.6, recargaS: 10 } as const;

/** With this many rivals (people and buildings) within the storm's reach, the storm takes more from them all than the fist does. */
export const COMPENSA = Math.ceil(FORMA.gigante.fuerza / FORMA.catastrofe.fuerza);
