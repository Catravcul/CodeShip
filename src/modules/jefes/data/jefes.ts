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

/**
 * The clouds' (Berón 2026-12-27: «para el santuario de aire puedes crear unos wendigos provisionales»): the high mountains,
 * people of Tibetan looks, and animals «que merezcan justicia o visibilidad» (why each one: docs/design/jefes-finales.md).
 * Provisional and ours, until he draws them; the heights, the pole's.
 */
const JEFE_NUBES = {
  escenario: "reino",
  alto: { humana: 1.92, liberada: 3.5 },
  luz: { borde: 0xe8fbff, dentro: 0x58c7c0 },
  poses: { humana: "firme", liberada: "acechante" },
  fuente: "Diseño nuestro, provisional (encargo de Berón, 2026-12-27)",
} as const;
const DE_EL = ["chiru", "leopardo-nieves", "yak", "quebrantahuesos"] as const;
const DE_ELLA = ["grulla", "almizclero", "leopardo-nieves", "chiru"] as const;

/**
 * The sea floor's (Berón 2026-12-27: «una cabeza que sea cráneo de tiburón… la civilización que más represente el agua»):
 * two divers with the looks of the Sama-Bajau, and beasts of the sea that nets and trade are ending. Provisional and ours.
 */
const JEFE_MAR = {
  escenario: "fondo",
  alto: { humana: 1.92, liberada: 3.5 },
  luz: { borde: 0xb8ffe0, dentro: 0x1f8f6a },
  poses: { humana: "firme", liberada: "acechante" },
  fuente: "Diseño nuestro, provisional (encargo de Berón, 2026-12-27)",
} as const;
const DEL_MAR_EL = ["martillo", "pez-sierra", "manta", "vaquita"] as const;
const DEL_MAR_ELLA = ["dugongo", "carey", "vaquita", "manta"] as const;

/**
 * The underground sanctuary's (Berón 2026-12-28: «del de fuego saldrá la mujer y del de agua el hombre», and «personas
 * mestizas notorias, que representarían esta unión que enriquece»): two Brazilians, each with what the colossal they are
 * born from wears, and beasts of the Amazon, the Pantanal and the Cerrado. Provisional and ours.
 */
const JEFE_OASIS = {
  escenario: "oasis",
  alto: { humana: 1.92, liberada: 3.5 },
  poses: { humana: "firme", liberada: "acechante" },
  fuente: "Diseño nuestro, provisional (encargo de Berón, 2026-12-28)",
} as const;
const DEL_OASIS_EL = ["boto", "yacare", "tatu-canastra", "oso-hormiguero"] as const;
const DEL_OASIS_ELLA = ["jaguar", "murcielago", "oso-hormiguero", "tatu-canastra"] as const;

/**
 * The Earth sanctuary's, level 1 (earth medio): no sheet of them yet. Provisional and ours: a tyrannosaur's skull for him,
 * a triceratops' for her, and the spirits of the beasts of Hell Creek that went with the asteroid.
 */
const DE_LA_TIERRA = ["tiranosaurio", "triceratops", "anquilosaurio", "edmontosaurio"] as const;
const JEFE_TIERRA = {
  escenario: "earth-medium",
  alto: { humana: 1.92, liberada: 3.5 },
  espiritus: { humana: DE_LA_TIERRA, liberada: DE_LA_TIERRA },
  poses: { humana: "firme", liberada: "acechante" },
  fuente: "Diseño nuestro, provisional (sin lámina todavía, 2027-01-02)",
} as const;

/**
 * The water ship's and the island's (Berón 2027-01-02: «se pueden usar edificios provisionales y lo mismo para los guardianes
 * y wendigos»): no sheet of them yet, provisional and ours, each pair with the spirits of four of its own insignias.
 */
const PROVISIONAL = {
  alto: { humana: 1.92, liberada: 3.5 },
  poses: { humana: "firme", liberada: "acechante" },
  fuente: "Diseño nuestro, provisional (sin lámina todavía, 2027-01-02)",
} as const;
const DE_LA_NAVE = ["delfin", "limulo", "celacanto", "nautilo"] as const;
const JEFE_NAVE = { ...PROVISIONAL, escenario: "nave", espiritus: { humana: DE_LA_NAVE, liberada: DE_LA_NAVE } } as const;
const DE_LA_ISLA = ["tortuga-gigante", "iguana-marina", "gavilan", "iguana-terrestre"] as const;
const JEFE_ISLA = { ...PROVISIONAL, escenario: "isla", espiritus: { humana: DE_LA_ISLA, liberada: DE_LA_ISLA } } as const;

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
  { ...JEFE_NUBES, id: "nubes-hombre", nombre: "El Wendigo de las Nubes", sexo: "hombre", espiritus: { humana: DE_EL, liberada: DE_EL }, figuras: { humana: "Nubes hombre" } },
  { ...JEFE_NUBES, id: "nubes-mujer", nombre: "La Wendigo de las Nubes", sexo: "mujer", espiritus: { humana: DE_ELLA, liberada: DE_ELLA }, figuras: { humana: "Nubes mujer" } },
  { ...JEFE_MAR, id: "mar-hombre", nombre: "El Wendigo del Fondo Marino", sexo: "hombre", espiritus: { humana: DEL_MAR_EL, liberada: DEL_MAR_EL }, figuras: { humana: "Mar hombre" } },
  { ...JEFE_MAR, id: "mar-mujer", nombre: "La Wendigo del Fondo Marino", sexo: "mujer", espiritus: { humana: DEL_MAR_ELLA, liberada: DEL_MAR_ELLA }, figuras: { humana: "Mar mujer" } },
  { ...JEFE_OASIS, id: "oasis-hombre", nombre: "El Wendigo del Oasis Subterráneo", sexo: "hombre", luz: { borde: 0xb4ecff, dentro: 0x2a78c8 }, espiritus: { humana: DEL_OASIS_EL, liberada: DEL_OASIS_EL }, figuras: { humana: "Oasis hombre" } },
  { ...JEFE_OASIS, id: "oasis-mujer", nombre: "La Wendigo del Oasis Subterráneo", sexo: "mujer", luz: { borde: 0xffc890, dentro: 0xc83c2a }, espiritus: { humana: DEL_OASIS_ELLA, liberada: DEL_OASIS_ELLA }, figuras: { humana: "Oasis mujer" } },
  { ...JEFE_TIERRA, id: "earth-medium-hombre", nombre: "El Wendigo de la Tierra", sexo: "hombre", luz: { borde: 0xd8ffb0, dentro: 0x3f8a2a }, figuras: { humana: "Tierra hombre" } },
  { ...JEFE_TIERRA, id: "earth-medium-mujer", nombre: "La Wendigo de la Tierra", sexo: "mujer", luz: { borde: 0xfff0b8, dentro: 0xb07a1c }, figuras: { humana: "Tierra mujer" } },
  { ...JEFE_NAVE, id: "nave-hombre", nombre: "El Wendigo de la Nave de Agua", sexo: "hombre", luz: { borde: 0xc8fff8, dentro: 0x1f9aa8 }, figuras: { humana: "Nave hombre" } },
  { ...JEFE_NAVE, id: "nave-mujer", nombre: "La Wendigo de la Nave de Agua", sexo: "mujer", luz: { borde: 0xdccfff, dentro: 0x5a3cc8 }, figuras: { humana: "Nave mujer" } },
  { ...JEFE_ISLA, id: "isla-hombre", nombre: "El Wendigo de la Isla", sexo: "hombre", luz: { borde: 0xfff0a8, dentro: 0xb8861c }, figuras: { humana: "Isla hombre" } },
  { ...JEFE_ISLA, id: "isla-mujer", nombre: "La Wendigo de la Isla", sexo: "mujer", luz: { borde: 0xffc0a0, dentro: 0xc83c1c }, figuras: { humana: "Isla mujer" } },
];

export const jefesDe = (escenario: string): readonly JefeFinal[] => JEFES.filter((j) => j.escenario === escenario);
