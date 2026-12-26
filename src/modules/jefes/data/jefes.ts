import type { FormaJefe } from "../domain/forma";

/**
 * LOS JEFES FINALES (nivel 5). Regla de Berón (2026-12-26): «en cada santuario tendremos 2 jefes finales, un hombre y una
 * mujer». Cada uno, con su forma humana (en paz) y su forma liberada (cuando es necesario), y los espíritus de los
 * animales de su santuario alrededor. Uno nuevo es una entrada aquí; la ley (levels/data/ley-santuarios.ts) la lee.
 */
export type SexoJefe = "hombre" | "mujer";

export interface JefeFinal {
  readonly id: string;
  readonly nombre: string;
  readonly escenario: string;
  readonly sexo: SexoJefe;
  /** Its heights, m, as its sheets give them. */
  readonly alto: Readonly<Record<FormaJefe, number>>;
  /** The animals whose spirits go with it: the ids of public/modelos/espiritus/<id>.glb. */
  readonly espiritus: Readonly<Record<FormaJefe, readonly string[]>>;
  /** Their light: the lines and the inside. */
  readonly luz: { readonly borde: number; readonly dentro: number };
  readonly fuente: string;
}

export const JEFES: readonly JefeFinal[] = [
  {
    id: "wendigo",
    nombre: "El Wendigo",
    escenario: "polo-dragon",
    sexo: "hombre",
    alto: { humana: 1.92, liberada: 3.5 },
    espiritus: {
      humana: ["oso-polar", "ballena", "pinguino", "foca", "reno"],
      liberada: ["oso-polar", "ballena", "pinguino", "foca", "reno", "morsa"],
    },
    luz: { borde: 0x9fd0ff, dentro: 0x2f6fd8 },
    fuente: "Láminas de Berón (2026-12-26): «Wendigo Spirit Concept Sheet» y «Wendigo: Liberated Form»",
  },
];

export const jefesDe = (escenario: string): readonly JefeFinal[] => JEFES.filter((j) => j.escenario === escenario);
