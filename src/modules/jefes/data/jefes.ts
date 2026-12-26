import type { FormaJefe } from "../domain/forma";

/**
 * LOS JEFES FINALES (nivel 5). Regla de Berón (2026-12-26): «en cada santuario tendremos 2 jefes finales, un hombre y una
 * mujer». Cada uno, con su forma humana (en paz) y su forma liberada (cuando es necesario), y los espíritus de los
 * animales de su santuario alrededor. Uno nuevo es una entrada aquí; la ley (levels/data/ley-santuarios.ts) la lee.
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
  /** Who wears each form (personFigure's names), where both are people on the game's skeleton. */
  readonly figuras?: Readonly<Record<FormaJefe, string>>;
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
    // (her sheet's own figure is not legible: read off its silhouettes against the man's; freed, 3,20 m with her antlers)
    alto: { humana: 1.8, liberada: 2.75 },
    espiritus: { humana: ["lobo", "oso-polar", "reno", "cuervo"], liberada: ["lobo", "oso-polar", "reno", "cuervo"] },
    luz: { borde: 0x9fd0ff, dentro: 0x2f6fd8 },
    figuras: { humana: "Wendigo mujer", liberada: "Wendigo mujer libre" },
    // (her sheet: planted with the feet apart in both; freed, the clawed hands well away from the body)
    poses: { humana: "firme", liberada: "imponente" },
    fuente: "Lámina de Berón (2026-12-26): «Wendigo Guardian Character Sheet» (lobo, oso, ciervo y cuervo; las alturas, estimadas)",
  },
  // (their sheets only say «Sabana»: these names stand until Berón gives them theirs)
  { ...JEFE_SABANA, id: "sabana-mujer", nombre: "Sabana, la jefa final", sexo: "mujer", figuras: { humana: "Sabana mujer", liberada: "Sabana mujer libre" }, poses: { humana: "serena", liberada: "imponente" } },
  { ...JEFE_SABANA, id: "sabana-hombre", nombre: "Sabana, el jefe final", sexo: "hombre", figuras: { humana: "Sabana hombre", liberada: "Sabana hombre libre" }, poses: { humana: "firme", liberada: "acechante" } },
];

export const jefesDe = (escenario: string): readonly JefeFinal[] => JEFES.filter((j) => j.escenario === escenario);
