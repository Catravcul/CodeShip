import type { AreaDef } from "../data/layout";

/**
 * The category chips of sanctuary 3's Áreas (Berón 2026-11-19: «en la lista de áreas nos faltan los filtros de
 * categoría», the same chips as sanctuary 1 and the ships): the tree-buildings' trunks and roofs, their floors and
 * tips, the training island's facilities and rooms, and the outdoors (the island, the helipads, the caps, the dock,
 * the platform and the crown's pad).
 */
export type S3AreaCategory = "Troncos" | "Pisos" | "Instalaciones" | "Exterior";

export function s3AreaCategory(a: Pick<AreaDef, "id" | "label" | "island"> & Partial<Pick<AreaDef, "tower">>): S3AreaCategory {
  if (/^(Tronco de agua|Techo) \(/.test(a.label)) return "Troncos";
  if (/, nivel \d+\)$/.test(a.label)) return "Pisos";
  // Inside the mountain (montana-hueca.md): the tree-buildings' bases, floors, rings and crowns are Pisos; the gates,
  // the lake, the shore, the hall and the deck at its middle, Exterior; the rooms on the floors (they name their
  // building), Instalaciones.
  if (/^entrenamiento:(compuerta-[a-z]+(:tunel)?|lago|orilla|montana|centro)$/.test(a.id)) return "Exterior";
  if (a.tower && (!a.id.startsWith("entrenamiento:") || /^entrenamiento:[a-z-]+:pie$/.test(a.id))) return "Pisos";
  if (a.tower && /^entrenamiento:piso-\d+$/.test(a.id)) return "Pisos";
  if (a.island === "entrenamiento" && a.id !== "entrenamiento:isla" && a.id !== "entrenamiento:helipuerto") return "Instalaciones";
  return "Exterior";
}

/**
 * H2 (Berón 2026-12-15 06:48: «el jugador estaría interesado en teletransportarse a lugares de interés como los pisos o
 * los personajes… un filtro para maestros/emblemas/protectores, otro para humanos, otro para pisos de autocuidado
 * (alimentación, hospital, residencia), otro para entrenamiento, etc.»): the chip of a place of interest of the Mapa, by
 * what one does there. Its people go in their own two chips (tasks/application/personajes.ts). Nuestro: the groups.
 * The same in the 1 (T127: `sanctuary-one/application/mapa-s1.ts chipS1`): its globe of water (the pig's) is Criaturas;
 * its caps, the land islands and the sea, Exterior.
 */
export const CHIPS_INTERES = ["Autocuidado", "Entrenamiento", "Estudio y ciencia", "Producción y talleres", "Lanzamiento y fábrica", "Criaturas", "Exterior"] as const;
export type ChipInteres = (typeof CHIPS_INTERES)[number];

const REGLAS_INTERES: readonly [RegExp, ChipInteres][] = [
  [/globo de agua|dragón|quetzalcoatlus|paloma|abeja|kraken|emblema|cangrejo|pez borrón|ichthyotitan|guardián|protector/i, "Criaturas"],
  [/lanzacohetes|starship|lanzadera|cohete|captura|recepción|fábrica/i, "Lanzamiento y fábrica"],
  [/restaurante|comedor|cocina|hospital(?! veterinario)|clínica|médic|residencia|hipobárica|asambleas/i, "Autocuidado"],
  [/gimnasio|calistenia|combate|trajes|flotabilidad|nbl|simulador|centrífuga|supervivencia|salas$|control de misión|maqueta/i, "Entrenamiento"],
  [/laborator|informática|aulas|biblioteca|muestras/i, "Estudio y ciencia"],
  [/casquete|isla de tierra|el mar de las ballenas|hielo azul|glaciar|chimeneas|volcán|compuerta|submarino: el dsv|esclusa/i, "Exterior"],
];

/** The chip of a place of interest by its name (falls back to «Producción y talleres»: gardens, workshops, the plant's life support). */
export function chipInteres(label: string): ChipInteres {
  return REGLAS_INTERES.find(([r]) => r.test(label))?.[1] ?? "Producción y talleres";
}
