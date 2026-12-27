import type { FormaJefe } from "../domain/forma";

/**
 * LOS JEFES FINALES (nivel 5). Regla de Berón (2026-12-26): «en cada santuario tendremos 2 jefes finales, un hombre y una
 * mujer». Cada uno, con su forma humana (en paz) y su forma liberada (cuando es necesario), y los espíritus de los
 * animales de su santuario alrededor. Uno nuevo es una entrada aquí; la ley (levels/data/ley-santuarios.ts) la lee.
 *
 * Su nombre (Berón 2026-12-27): «de momento todos se llamarán wendigo», con variaciones para cada santuario. Los que no
 * son del Polo llevan el de su santuario para distinguirse («de la Sabana»: lectura nuestra).
 */
export type SexoJefe = "hombre" | "mujer";

/** How they stand (POSES of figure.ts): in peace, open-handed or firm; freed, upright with the arms open or stooping forward. */
export type PoseJefe = "serena" | "firme" | "imponente" | "acechante";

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
  /**
   * Who wears each form (personFigure's names), where it is a person on the game's skeleton. Without `liberada`, its
   * freed form is a beast with its own bones (adapters/three/wendigo.ts); with neither, the scene itself draws it (the
   * Wendigo on his round, src/polo.ts).
   */
  readonly figuras?: { readonly humana: string; readonly liberada?: string };
  readonly poses?: Readonly<Record<FormaJefe, PoseJefe>>;
  readonly luz: { readonly borde: number; readonly dentro: number };
  readonly fuente: string;
}

/** The savannah's six, the same for both of them (Berón: «le puedes poner los mismos que tiene la mujer»). */
const DE_LA_SABANA = ["elefante", "jirafa", "leon", "rinoceronte", "guepardo", "chacal"] as const;
const JEFE_SABANA = {
  escenario: "sabana",
  alto: { humana: 1.92, liberada: 3.2 },
  espiritus: { humana: DE_LA_SABANA, liberada: DE_LA_SABANA },
  luz: { borde: 0xffd08a, dentro: 0xc8651c },
  fuente: "Láminas de Berón (2026-12-26): «Sabana», forma humana y forma liberada",
} as const;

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
  {
    id: "wendigo-mujer",
    nombre: "La Wendigo",
    escenario: "polo-dragon",
    sexo: "mujer",
    // (Berón 2026-12-27: «sus tamaños son similares en las dos formas»: his, in both)
    alto: { humana: 1.92, liberada: 3.5 },
    espiritus: { humana: ["lobo", "oso-polar", "reno", "cuervo"], liberada: ["lobo", "oso-polar", "reno", "cuervo"] },
    luz: { borde: 0x9fd0ff, dentro: 0x2f6fd8 },
    // (freed she is a beast of bone like his: «dale también una forma liberada parecida al hombre», Berón 2026-12-27)
    figuras: { humana: "Wendigo mujer" },
    // (her sheet: planted with the feet apart)
    poses: { humana: "firme", liberada: "imponente" },
    fuente: "Lámina de Berón (2026-12-26): «Wendigo Guardian Character Sheet» (lobo, oso, ciervo y cuervo); las alturas, las de él (Berón 2026-12-27)",
  },
  // (freed, both are beasts of bark and embers on the Wendigo's bones, not people: «los de la sabana también hace falta que tengan una forma
  // liberada más animal», Berón 2026-12-27)
  { ...JEFE_SABANA, id: "sabana-mujer", nombre: "La Wendigo de la Sabana", sexo: "mujer", figuras: { humana: "Sabana mujer" }, poses: { humana: "serena", liberada: "imponente" } },
  { ...JEFE_SABANA, id: "sabana-hombre", nombre: "El Wendigo de la Sabana", sexo: "hombre", figuras: { humana: "Sabana hombre" }, poses: { humana: "firme", liberada: "acechante" } },
];

export const jefesDe = (escenario: string): readonly JefeFinal[] => JEFES.filter((j) => j.escenario === escenario);
