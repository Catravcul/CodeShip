import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import type { Profesion } from "@modules/macrocosmos/data/ejercito";

/**
 * THE PIECES A PERSON IS MADE OF (docs/design/creador-personajes.md): what tools/blender/componentes.py leaves in
 * public/modelos/piezas, with its names for the player, and the colours the game gives them. A test keeps this list and
 * that folder's piezas.json the same.
 */
export type BaseCuerpo = "hombre" | "mujer";
export const BASES: readonly { readonly id: BaseCuerpo; readonly nombre: string }[] = [
  { id: "mujer", nombre: "Mujer" },
  { id: "hombre", nombre: "Hombre" },
];

/** The features of a face that slide from −1 to 1 (`RASGOS` in componentes.py, in its order). */
export const RASGOS = [
  "mandibula", "menton", "mejillas", "pomulos", "nariz-ancha", "nariz-larga", "nariz-puente", "labios", "boca-ancha", "sonrisa", "cejas", "ojos-rasgados",
] as const;
export type Rasgo = (typeof RASGOS)[number];
export const NOMBRE_RASGO: Readonly<Record<Rasgo, string>> = {
  mandibula: "Mandíbula", menton: "Mentón", mejillas: "Mejillas", pomulos: "Pómulos", "nariz-ancha": "Nariz ancha", "nariz-larga": "Nariz larga",
  "nariz-puente": "Puente de la nariz", labios: "Labios", "boca-ancha": "Boca ancha", sonrisa: "Sonrisa", cejas: "Arco de las cejas", "ojos-rasgados": "Ojos rasgados",
};

interface Pieza { readonly id: string; readonly nombre: string }
/** Each base's hairstyles; none of them: shaven (`SIN_PELO`). */
export const SIN_PELO = "ninguno";
export const PELOS: Readonly<Record<BaseCuerpo, readonly Pieza[]>> = {
  hombre: [
    { id: "corto", nombre: "Corto" }, { id: "raya", nombre: "Con raya" }, { id: "tupe", nombre: "Tupé" },
    { id: "atras", nombre: "Hacia atrás" }, { id: "rizado", nombre: "Rizado" }, { id: "flequillo", nombre: "Flequillo" },
  ],
  mujer: [
    { id: "liso", nombre: "Liso" }, { id: "atras", nombre: "Largo hacia atrás" }, { id: "ondulado", nombre: "Ondulado" },
    { id: "melena", nombre: "Melena" }, { id: "corto", nombre: "Corto" }, { id: "mono", nombre: "Moño" },
  ],
};
export const CEJAS: readonly Pieza[] = [{ id: "finas", nombre: "Finas" }, { id: "medias", nombre: "Medias" }, { id: "pobladas", nombre: "Pobladas" }];
export const SIN_BARBA = "ninguna";
export const BARBAS: readonly Pieza[] = [
  { id: SIN_BARBA, nombre: "Sin barba" }, { id: "sombra", nombre: "De días" }, { id: "corta", nombre: "Corta" },
  { id: "perilla", nombre: "Perilla" }, { id: "candado", nombre: "Candado" }, { id: "bigote", nombre: "Bigote" },
];

interface Color extends Pieza { readonly color: number }
export const TONOS: readonly Color[] = [
  { id: "t1", nombre: "Muy clara", color: 0xf3d3bd }, { id: "t2", nombre: "Clara", color: 0xe8bfa0 }, { id: "t3", nombre: "Trigueña", color: 0xd6a37f },
  { id: "t4", nombre: "Dorada", color: 0xc08a60 }, { id: "t5", nombre: "Canela", color: 0xa56d47 }, { id: "t6", nombre: "Morena", color: 0x7f4f33 },
  { id: "t7", nombre: "Oscura", color: 0x5d3826 }, { id: "t8", nombre: "Muy oscura", color: 0x4c3024 },
];
export const COLORES_PELO: readonly Color[] = [
  { id: "negro", nombre: "Negro", color: 0x17120f }, { id: "castano-oscuro", nombre: "Castaño oscuro", color: 0x35231a }, { id: "castano", nombre: "Castaño", color: 0x5c3d2a },
  { id: "cobrizo", nombre: "Cobrizo", color: 0x8c4a28 }, { id: "rubio", nombre: "Rubio", color: 0xc49a5c }, { id: "platino", nombre: "Platino", color: 0xe4d8bf },
  { id: "gris", nombre: "Gris", color: 0x8d8b88 }, { id: "lavanda", nombre: "Lavanda", color: 0xa78fc9 }, { id: "turquesa", nombre: "Turquesa", color: 0x2f9d99 },
];
/** The hair colours people are born with (or reach with age): the ones chance picks from, by how often. */
export const PELO_NATURAL: readonly (readonly [string, number])[] = [["negro", 5], ["castano-oscuro", 4], ["castano", 3], ["cobrizo", 1], ["rubio", 1], ["gris", 1]];
export const COLORES_OJOS: readonly Color[] = [
  { id: "marron", nombre: "Marrón", color: 0x3a2418 }, { id: "miel", nombre: "Miel", color: 0x7a5228 }, { id: "verde", nombre: "Verde", color: 0x56703f },
  { id: "azul", nombre: "Azul", color: 0x4c7398 }, { id: "gris", nombre: "Gris", color: 0x737e85 },
];
/** The mouth: how much of its colour is laid on (its own, or painted). */
export const LABIOS: readonly (Color & { readonly fuerza: number })[] = [
  { id: "natural", nombre: "Naturales", color: 0xa85a58, fuerza: 0.5 }, { id: "rojo", nombre: "Rojos", color: 0xa3202c, fuerza: 1.1 }, { id: "granate", nombre: "Granates", color: 0x6d1f38, fuerza: 1.1 }, { id: "rosa", nombre: "Rosas", color: 0xcf6480, fuerza: 1 },
];

/** Builds: how much wider and deeper than the mannequin's each part of the body is. */
export const CUERPOS = [
  { id: "delgado", nombre: "Delgado", tronco: 0.93, vientre: 0.9, pierna: 0.93, brazo: 0.9 },
  { id: "medio", nombre: "Medio", tronco: 1, vientre: 1, pierna: 1, brazo: 1 },
  { id: "atletico", nombre: "Atlético", tronco: 1.09, vientre: 0.98, pierna: 1.08, brazo: 1.2 },
  { id: "robusto", nombre: "Robusto", tronco: 1.17, vientre: 1.34, pierna: 1.16, brazo: 1.18 },
] as const;
export type Cuerpo = (typeof CUERPOS)[number]["id"];
/** From the shortest to the tallest (m). */
export const ALTURA = { min: 1.5, max: 2 } as const;

/** What can be worn: the uniforms of tools/blender/uniformes.py. */
export const ROPAS: readonly { readonly id: UniformeId; readonly nombre: string }[] = [
  { id: "guardias", nombre: "Guardia" }, { id: "entrenamiento", nombre: "Entrenamiento" }, { id: "obra", nombre: "Obra" }, { id: "medico", nombre: "Médico" },
  { id: "informatica", nombre: "Informática" }, { id: "mecanico", nombre: "Mecánico" }, { id: "huerto", nombre: "Huerto" }, { id: "camarero", nombre: "Camarero" },
  { id: "cocina", nombre: "Cocina" }, { id: "sanitario", nombre: "Sanitario" }, { id: "quirofano", nombre: "Quirófano" }, { id: "electricista", nombre: "Electricista" },
  { id: "buceo", nombre: "Buceo" }, { id: "nuclear", nombre: "Planta nuclear" },
];
/**
 * What each trade wears in the war (Berón 2026-12-30 17:05: «tenemos los uniformes y se deben usar para representar el rol,
 * los magos usarán uniformes de científico, los guerreros el de entrenamiento»). No sheet is called «científico»: the coat
 * of the computing labs is the one that tells the adept from the medic's white one; the strategist's and the scout's are our choice.
 */
export const ROPA_OFICIO: Readonly<Partial<Record<Profesion, UniformeId>>> = {
  guerrero: "entrenamiento", adepto: "informatica", constructor: "obra", medico: "medico", estratega: "guardias", piloto: "mecanico", explorador: "huerto",
};
