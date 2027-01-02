import type { Nutrients } from "@modules/kitchen/domain/nutrition";
import { FOODS } from "@modules/kitchen/data/nutrition";

/**
 * LA DESPENSA Y LA CARTA DEL RESTAURANTE (Berón 2027-01-01: «me parece raro que no haya fruta, debemos asegurarnos que
 * producimos los ingredientes suficientes para todos los residentes, para que tengan todos los nutrientes y para todos
 * los platillos que figuren en el restaurante, de modo que cada ingrediente debe tener su contador y en el restaurante se
 * producen automáticamente los platillos disponibles en base a los stock de sus ingredientes»;
 * docs/design/macrocosmos.md §3.2). Nutrients per 100 g are real (USDA FoodData Central, SR Legacy); the plates' sizes, ours.
 */
export type Grupo = "fruta" | "verdura" | "cereal" | "legumbre" | "proteina" | "grasa";
export const GRUPOS: Readonly<Record<Grupo, { readonly icono: string; readonly nombre: string }>> = {
  fruta: { icono: "🍓", nombre: "Fruta" },
  verdura: { icono: "🥕", nombre: "Verdura y tubérculos" },
  cereal: { icono: "🌾", nombre: "Cereales" },
  legumbre: { icono: "🫘", nombre: "Legumbres" },
  proteina: { icono: "🧫", nombre: "Carne cultivada" },
  grasa: { icono: "🥜", nombre: "Frutos secos y aceite" },
};

/**
 * The vitamins and minerals, with an adult's day of each: EU nutrient reference values (Regulation 1169/2011, annex XIII,
 * part A). All those USDA's table gives; it has no biotin, chloride, fluoride, chromium, molybdenum or iodine.
 */
export const MICROS = [
  { id: "vitaminaA", nombre: "A", que: "vitamina", alDia: 800, unidad: "µg" },
  { id: "vitaminaD", nombre: "D", que: "vitamina", alDia: 5, unidad: "µg" },
  { id: "vitaminaE", nombre: "E", que: "vitamina", alDia: 12, unidad: "mg" },
  { id: "vitaminaK", nombre: "K", que: "vitamina", alDia: 75, unidad: "µg" },
  { id: "vitaminaC", nombre: "C", que: "vitamina", alDia: 80, unidad: "mg" },
  { id: "tiamina", nombre: "B1", que: "vitamina", alDia: 1.1, unidad: "mg" },
  { id: "riboflavina", nombre: "B2", que: "vitamina", alDia: 1.4, unidad: "mg" },
  { id: "niacina", nombre: "B3", que: "vitamina", alDia: 16, unidad: "mg" },
  { id: "pantotenico", nombre: "B5", que: "vitamina", alDia: 6, unidad: "mg" },
  { id: "vitaminaB6", nombre: "B6", que: "vitamina", alDia: 1.4, unidad: "mg" },
  { id: "folato", nombre: "B9", que: "vitamina", alDia: 200, unidad: "µg" },
  { id: "vitaminaB12", nombre: "B12", que: "vitamina", alDia: 2.5, unidad: "µg" },
  { id: "calcio", nombre: "Calcio", que: "mineral", alDia: 800, unidad: "mg" },
  { id: "hierro", nombre: "Hierro", que: "mineral", alDia: 14, unidad: "mg" },
  { id: "magnesio", nombre: "Magnesio", que: "mineral", alDia: 375, unidad: "mg" },
  { id: "fosforo", nombre: "Fósforo", que: "mineral", alDia: 700, unidad: "mg" },
  { id: "potasio", nombre: "Potasio", que: "mineral", alDia: 2000, unidad: "mg" },
  { id: "zinc", nombre: "Zinc", que: "mineral", alDia: 10, unidad: "mg" },
  { id: "cobre", nombre: "Cobre", que: "mineral", alDia: 1, unidad: "mg" },
  { id: "manganeso", nombre: "Manganeso", que: "mineral", alDia: 2, unidad: "mg" },
  { id: "selenio", nombre: "Selenio", que: "mineral", alDia: 55, unidad: "µg" },
] as const;
export type Micro = (typeof MICROS)[number]["id"];
export type Nutrientes = Nutrients & Readonly<Record<Micro, number>>;
export interface Ingrediente {
  readonly id: string;
  readonly nombre: string;
  readonly icono: string;
  readonly grupo: Grupo;
  /** Per 100 g. */
  readonly nutre: Nutrientes;
  readonly fuente: string;
}

const FDC = (id: number) => `https://fdc.nal.usda.gov/food-details/${id}/nutrients`;
const n = (kcal: number, proteinG: number, fatG: number, carbsG: number, fiberG: number): Nutrients => ({ kcal, proteinG, fatG, carbsG, fiberG });
/** One of the ship's table (kitchen/data/nutrition.ts), the same numbers and source. */
const deCocina = (id: string) => ({ macro: FOODS[id]!.value, fuente: FOODS[id]!.source });

/**
 * Per 100 g, in the order and units of `MICROS`: read from USDA's Standard Reference, release 28 (npm
 * `fda-nutrient-database`, the food of the same name), the release before the SR Legacy the sources link to. A value the
 * table leaves blank is 0 here (only the tofu's vitamin A). Vitamin A in retinol activity equivalents, folate in dietary ones.
 */
const MICRO: Readonly<Record<string, readonly number[]>> = {
  fresa: [1, 0, 0.29, 2.2, 58.8, 0.024, 0.022, 0.386, 0.125, 0.047, 24, 0, 16, 0.41, 13, 24, 153, 0.14, 0.048, 0.386, 0.4],
  platano: [3, 0, 0.1, 0.5, 8.7, 0.031, 0.073, 0.665, 0.334, 0.367, 20, 0, 5, 0.26, 27, 22, 358, 0.15, 0.078, 0.27, 1],
  mango: [54, 0, 0.9, 4.2, 36.4, 0.028, 0.038, 0.669, 0.197, 0.119, 43, 0, 11, 0.16, 10, 14, 168, 0.09, 0.111, 0.063, 0.6],
  tomate: [42, 0, 0.54, 7.9, 13.7, 0.037, 0.019, 0.594, 0.089, 0.08, 15, 0, 10, 0.27, 11, 24, 237, 0.17, 0.059, 0.114, 0],
  zanahoria: [835, 0, 0.66, 13.2, 5.9, 0.066, 0.058, 0.983, 0.273, 0.138, 19, 0, 33, 0.3, 12, 35, 320, 0.24, 0.045, 0.143, 0.1],
  espinaca: [469, 0, 2.03, 482.9, 28.1, 0.078, 0.189, 0.724, 0.065, 0.195, 194, 0, 99, 2.71, 79, 49, 558, 0.53, 0.13, 0.897, 1],
  cebolla: [0, 0, 0.02, 0.4, 7.4, 0.046, 0.027, 0.116, 0.123, 0.12, 19, 0, 23, 0.21, 10, 29, 146, 0.17, 0.039, 0.129, 0.5],
  papa: [0, 0, 0.01, 2.2, 13, 0.106, 0.02, 1.439, 0.52, 0.299, 10, 0, 5, 0.31, 22, 44, 379, 0.3, 0.188, 0.138, 0.3],
  seta: [0, 31.9, 0.01, 0, 0, 0.095, 0.49, 3.8, 1.5, 0.11, 28, 0.1, 18, 0.4, 9, 120, 448, 1.1, 0.5, 0.142, 26],
  avena: [0, 0, 0.42, 2, 0, 0.46, 0.155, 1.125, 1.12, 0.1, 32, 0, 52, 4.25, 138, 410, 362, 3.64, 0.391, 3.63, 28.9],
  harina: [0, 0, 0.71, 1.9, 0, 0.502, 0.165, 4.957, 0.603, 0.407, 44, 0, 34, 3.6, 137, 357, 363, 2.6, 0.41, 4.067, 61.8],
  maiz: [0, 0, 0.28, 0, 0, 0.094, 0.065, 1.498, 0.109, 0.219, 5, 0, 81, 1.23, 72, 314, 186, 1.31, 0.154, 0.326, 6.1],
  lenteja: [2, 0, 0.49, 5, 4.5, 0.873, 0.211, 2.605, 2.14, 0.54, 479, 0, 35, 6.51, 47, 281, 677, 3.27, 0.754, 1.393, 0.1],
  frijol: [0, 0, 0.87, 3.3, 0, 0.244, 0.059, 0.505, 0.242, 0.069, 149, 0, 27, 2.1, 70, 140, 355, 1.12, 0.209, 0.444, 1.2],
  tofu: [0, 0, 0.01, 2.4, 0.1, 0.081, 0.052, 0.195, 0.068, 0.047, 15, 0, 350, 5.36, 30, 97, 121, 0.8, 0.193, 0.605, 8.9],
  soja: [55, 1.1, 0.11, 3, 0, 0.029, 0.184, 0.425, 0.104, 0.031, 9, 0.85, 123, 0.42, 15, 43, 122, 0.26, 0.165, 0.062, 2.3],
  carne: [3, 0, 0.12, 1.2, 0, 0.046, 0.176, 5.378, 0.658, 0.382, 9, 2.64, 18, 2.6, 21, 198, 318, 6.31, 0.085, 0.012, 21.5],
  cacahuete: [0, 0, 4.93, 0, 0, 0.152, 0.197, 14.355, 1.011, 0.466, 97, 0, 58, 1.58, 178, 363, 634, 2.77, 0.428, 1.786, 9.3],
  aceite: [0, 0, 14.35, 60.2, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0.56, 0, 0, 1, 0, 0, 0, 0],
};
const ing = (id: string, nombre: string, icono: string, grupo: Grupo, de: { readonly macro: Nutrients; readonly fuente: string }): Ingrediente => ({
  id, nombre, icono, grupo, fuente: de.fuente,
  nutre: { ...de.macro, ...(Object.fromEntries(MICROS.map((m, k) => [m.id, MICRO[id]![k]!])) as Record<Micro, number>) },
});

export const INGREDIENTES: readonly Ingrediente[] = [
  ing("fresa", "Fresas", "🍓", "fruta", deCocina("fresa")),
  ing("platano", "Plátanos", "🍌", "fruta", { macro: n(89, 1.1, 0.3, 22.8, 2.6), fuente: FDC(173944) }),
  ing("mango", "Mangos", "🥭", "fruta", { macro: n(60, 0.8, 0.4, 15, 1.6), fuente: FDC(169910) }),
  ing("tomate", "Tomates", "🍅", "verdura", deCocina("tomate")),
  ing("zanahoria", "Zanahorias", "🥕", "verdura", deCocina("zanahoria")),
  ing("espinaca", "Espinacas", "🥬", "verdura", { macro: n(23, 2.9, 0.4, 3.6, 2.2), fuente: FDC(168462) }),
  ing("cebolla", "Cebollas", "🧅", "verdura", deCocina("cebolla")),
  ing("papa", "Papas", "🥔", "verdura", deCocina("papa")),
  // Grown under ultraviolet light, which is what gives them their vitamin D.
  ing("seta", "Champiñones", "🍄", "verdura", { macro: n(22, 2.5, 0.1, 4.3, 0.6), fuente: "https://fdc.nal.usda.gov/food-search?query=Mushrooms%2C%20brown%2C%20italian%2C%20or%20crimini%2C%20exposed%20to%20ultraviolet%20light%2C%20raw&type=SR%20Legacy" }),
  ing("avena", "Avena", "🥣", "cereal", deCocina("avena")),
  ing("harina", "Harina de trigo", "🌾", "cereal", deCocina("harina")),
  ing("maiz", "Tortillas de maíz", "🌽", "cereal", deCocina("tortilla-maiz")),
  ing("lenteja", "Lentejas", "🟠", "legumbre", deCocina("lenteja")),
  ing("frijol", "Frijoles", "🫘", "legumbre", deCocina("frijol")),
  ing("tofu", "Tofu", "⬜", "legumbre", deCocina("tofu")),
  // With calcium and vitamins added, as the one in the shops: with the meat, the menu's B12.
  ing("soja", "Bebida de soja enriquecida", "🥛", "legumbre", { macro: n(43, 2.6, 1.47, 4.92, 0.2), fuente: "https://fdc.nal.usda.gov/food-search?query=Soymilk%2C%20original%20and%20vanilla%2C%20with%20added%20calcium%2C%20vitamins%20A%20and%20D&type=SR%20Legacy" }),
  ing("carne", "Carne cultivada", "🧫", "proteina", deCocina("carne")),
  ing("cacahuete", "Cacahuetes", "🥜", "grasa", deCocina("cacahuete-tostado")),
  ing("aceite", "Aceite de oliva", "🫒", "grasa", deCocina("aceite")),
];
export const ingrediente = (id: string): Ingrediente | undefined => INGREDIENTES.find((i) => i.id === id);

export interface Platillo {
  readonly id: string;
  readonly nombre: string;
  readonly icono: string;
  /** Grams of each ingredient in one portion, a whole meal. */
  readonly lleva: Readonly<Record<string, number>>;
  /** Cooked only with what is over, after all the others: nobody grows its ingredients for it. */
  readonly sobras?: boolean;
}

/** The menu: after the ship's recipes and Cold Sanctuary's (kitchen/data/recipes.ts), and the fruit dishes and the pizza Andrea dreamt of (docs/cold-sanctuary/personajes/andrea.md). */
export const CARTA: readonly Platillo[] = [
  { id: "gachas", nombre: "Gachas de avena con fruta", icono: "🥣", lleva: { avena: 80, soja: 250, platano: 120, fresa: 80, cacahuete: 40 } },
  { id: "bol-fruta", nombre: "Bol de fruta", icono: "🍓", lleva: { soja: 150, mango: 200, platano: 150, fresa: 150, cacahuete: 60 } },
  { id: "mercimek", nombre: "Mercimek con pan", icono: "🍲", lleva: { lenteja: 90, zanahoria: 80, cebolla: 50, harina: 70, aceite: 12 } },
  { id: "milpa", nombre: "Milpa mexicana", icono: "🌮", lleva: { frijol: 200, maiz: 120, tomate: 120, cebolla: 20, aceite: 12 } },
  { id: "pizza", nombre: "Pizza de tomate, espinacas y champiñones", icono: "🍕", lleva: { harina: 130, tomate: 150, espinaca: 60, seta: 100, aceite: 20 } },
  { id: "tofu", nombre: "Tofu salteado con chapati", icono: "🥘", lleva: { tofu: 200, zanahoria: 100, espinaca: 100, cacahuete: 30, harina: 60, aceite: 10 } },
  { id: "carne-papas", nombre: "Carne cultivada con papas y champiñones", icono: "🍛", lleva: { carne: 120, papa: 300, seta: 100, tomate: 80, mango: 100, aceite: 10 } },
  { id: "tortitas", nombre: "Tortitas de plátano con fruta", icono: "🥞", lleva: { harina: 100, soja: 150, platano: 150, fresa: 100, mango: 100, aceite: 12 } },
  { id: "fresas", nombre: "Fresas frescas", icono: "🍓", lleva: { fresa: 300 }, sobras: true },
];
/** Those the harvest is grown for. */
export const DE_CULTIVO: readonly Platillo[] = CARTA.filter((p) => !p.sobras);

/**
 * What the Centro de alimentación harvests for each portion (g): the same of every dish grown for, so none ever lacks an
 * ingredient the others have. A new dish, or a new ingredient in one, is grown by itself.
 */
export const CESTA: Readonly<Record<string, number>> = Object.fromEntries(
  INGREDIENTES.map((i) => [i.id, DE_CULTIVO.reduce((s, p) => s + (p.lleva[i.id] ?? 0), 0) / DE_CULTIVO.length]),
);

/** An adult's day: EU reference intakes (Regulation 1169/2011, annex XIII) and, for fibre, EFSA's 25 g; fruit and vegetables, WHO's 400 g. */
export const AL_DIA = {
  nutrientes: { kcal: 2000, proteinG: 50, fatG: 70, carbsG: 260, fiberG: 25, ...Object.fromEntries(MICROS.map((m) => [m.id, m.alDia])) } as Nutrientes,
  frutaYVerduraG: 400,
  fuentes: ["https://eur-lex.europa.eu/eli/reg/2011/1169/oj", "https://www.efsa.europa.eu/en/efsajournal/pub/1462", "https://www.who.int/news-room/fact-sheets/detail/healthy-diet"],
} as const;

/** Ours. */
export const COCINA = {
  /** Portions a person eats a day. */
  raciones: 3,
  /** Portions each attended restaurant cooks a minute of the match, at its first step. */
  porMin: 320,
  /** It cooks while there are fewer than this ready: the rest waits as ingredients in the larder. */
  listos: 500,
  /** Portions' worth of each ingredient a side starts with. */
  inicio: 40,
  /** With nothing to eat one is hungry after these hours, and well again after these; hungry, one recovers this share of what one would. */
  ayunoH: 24,
  repuestoH: 6,
  hambre: 0.5,
} as const;
/** The buildings with a restaurant (Berón: «se encuentra en el maestro y en el centro de convivencia por la regla de que al principio el maestro lo tenía todo junto»). */
export const RESTAURANTES: readonly string[] = ["principal", "convivencia"];
