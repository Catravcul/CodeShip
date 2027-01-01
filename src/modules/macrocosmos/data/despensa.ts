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

export interface Nutrientes extends Nutrients {
  readonly vitaminaCMg: number;
}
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
 * The vitamin C of banana, mango, spinach and carrot, checked against USDA's list by nutrient
 * (https://nal.usda.gov/sites/default/files/page-files/Vitamin%20C.pdf and its copy at NIH); the others, to be checked
 * against their own FDC page (out of reach when this was written).
 */
const ing = (id: string, nombre: string, icono: string, grupo: Grupo, vitaminaCMg: number, de: { readonly macro: Nutrients; readonly fuente: string }): Ingrediente => ({ id, nombre, icono, grupo, nutre: { ...de.macro, vitaminaCMg }, fuente: de.fuente });

export const INGREDIENTES: readonly Ingrediente[] = [
  ing("fresa", "Fresas", "🍓", "fruta", 58.8, deCocina("fresa")),
  ing("platano", "Plátanos", "🍌", "fruta", 8.7, { macro: n(89, 1.1, 0.3, 22.8, 2.6), fuente: FDC(173944) }),
  ing("mango", "Mangos", "🥭", "fruta", 36.4, { macro: n(60, 0.8, 0.4, 15, 1.6), fuente: FDC(169910) }),
  ing("tomate", "Tomates", "🍅", "verdura", 13.7, deCocina("tomate")),
  ing("zanahoria", "Zanahorias", "🥕", "verdura", 5.9, deCocina("zanahoria")),
  ing("espinaca", "Espinacas", "🥬", "verdura", 28.1, { macro: n(23, 2.9, 0.4, 3.6, 2.2), fuente: FDC(168462) }),
  ing("cebolla", "Cebollas", "🧅", "verdura", 7.4, deCocina("cebolla")),
  ing("papa", "Papas", "🥔", "verdura", 13, deCocina("papa")),
  ing("avena", "Avena", "🥣", "cereal", 0, deCocina("avena")),
  ing("harina", "Harina de trigo", "🌾", "cereal", 0, deCocina("harina")),
  ing("maiz", "Tortillas de maíz", "🌽", "cereal", 0, deCocina("tortilla-maiz")),
  ing("lenteja", "Lentejas", "🟠", "legumbre", 4.5, deCocina("lenteja")),
  ing("frijol", "Frijoles", "🫘", "legumbre", 0, deCocina("frijol")),
  ing("tofu", "Tofu", "⬜", "legumbre", 0.1, deCocina("tofu")),
  ing("carne", "Carne cultivada", "🧫", "proteina", 0, deCocina("carne")),
  ing("cacahuete", "Cacahuetes", "🥜", "grasa", 0, deCocina("cacahuete-tostado")),
  ing("aceite", "Aceite de oliva", "🫒", "grasa", 0, deCocina("aceite")),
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
  { id: "gachas", nombre: "Gachas de avena con fruta", icono: "🥣", lleva: { avena: 80, platano: 120, fresa: 80, cacahuete: 40 } },
  { id: "bol-fruta", nombre: "Bol de fruta", icono: "🍓", lleva: { mango: 200, platano: 150, fresa: 150, cacahuete: 60 } },
  { id: "mercimek", nombre: "Mercimek con pan", icono: "🍲", lleva: { lenteja: 90, zanahoria: 80, cebolla: 50, harina: 70, aceite: 12 } },
  { id: "milpa", nombre: "Milpa mexicana", icono: "🌮", lleva: { frijol: 200, maiz: 120, tomate: 120, cebolla: 20, aceite: 12 } },
  { id: "pizza", nombre: "Pizza de tomate y espinacas", icono: "🍕", lleva: { harina: 130, tomate: 150, espinaca: 60, aceite: 20 } },
  { id: "tofu", nombre: "Tofu salteado con chapati", icono: "🥘", lleva: { tofu: 200, zanahoria: 100, espinaca: 100, cacahuete: 30, harina: 60, aceite: 10 } },
  { id: "carne-papas", nombre: "Carne cultivada con papas", icono: "🍛", lleva: { carne: 120, papa: 300, tomate: 80, mango: 100, aceite: 10 } },
  { id: "tortitas", nombre: "Tortitas de plátano con fruta", icono: "🥞", lleva: { harina: 100, platano: 150, fresa: 100, mango: 100, aceite: 12 } },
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
  nutrientes: { kcal: 2000, proteinG: 50, fatG: 70, carbsG: 260, fiberG: 25, vitaminaCMg: 80 } as Nutrientes,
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
