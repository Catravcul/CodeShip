import { AL_DIA, CARTA, CESTA, COCINA, DE_CULTIVO, INGREDIENTES, ingrediente, type Nutrientes, type Platillo } from "../data/despensa";

/** A side's larder and its kitchen (data/despensa.ts): what is harvested, what is cooked with it and who eats it. Pure. */
export interface Despensa {
  /** Grams of each ingredient. */
  readonly hay: Record<string, number>;
  /** Portions cooked of each dish since the start. */
  readonly cocinados: Record<string, number>;
  /** Portions the kitchen has had time for and has not cooked yet. */
  fuego: number;
  /** How well fed its people are: 1, all they need; 0, hungry. */
  nutridos: number;
}

export const nuevaDespensa = (): Despensa => ({
  hay: Object.fromEntries(INGREDIENTES.map((i) => [i.id, CESTA[i.id]! * COCINA.inicio])),
  cocinados: Object.fromEntries(CARTA.map((p) => [p.id, 0])),
  fuego: 0,
  nutridos: 1,
});

/** The ingredients for that many portions come in; of them, `fresas` are the strawberries at a Solar Commander's roots. */
export function cosecha(d: Despensa, raciones: number, fresas = 0): void {
  for (const i of INGREDIENTES) d.hay[i.id]! += CESTA[i.id]! * (raciones - fresas);
  d.hay.fresa! += CARTA.find((p) => p.sobras)!.lleva.fresa! * fresas;
}

/** What a dish lacks for one more portion (ingredients' ids). */
export const leFalta = (d: Despensa, p: Platillo): readonly string[] => Object.entries(p.lleva).filter(([id, g]) => (d.hay[id] ?? 0) < g - 1e-6).map(([id]) => id);

/** The next dish: of those there is enough for, the one cooked least; what is over, only when there is no other. */
export function siguientePlatillo(d: Despensa): Platillo | undefined {
  const puede = CARTA.filter((p) => !leFalta(d, p).length);
  const de = puede.some((p) => !p.sobras) ? puede.filter((p) => !p.sobras) : puede;
  return de.reduce<Platillo | undefined>((x, p) => (x && d.cocinados[x.id]! <= d.cocinados[p.id]! ? x : p), undefined);
}

/** The kitchens have time for `raciones` more: whole portions come out while fewer than `COCINA.listos` are ready. How many. */
export function cocina(d: Despensa, listos: number, raciones: number): number {
  d.fuego += raciones;
  let salen = 0;
  while (d.fuego >= 1 && listos + salen < COCINA.listos) {
    const p = siguientePlatillo(d);
    if (!p) break;
    for (const [id, g] of Object.entries(p.lleva)) d.hay[id] = Math.max(0, d.hay[id]! - g);
    d.cocinados[p.id]!++;
    d.fuego--;
    salen++;
  }
  // Time at the stove is not saved up.
  d.fuego = Math.min(d.fuego, 1);
  return salen;
}

/** That many people eat for those hours out of what is ready: what they ate. Short of it, hunger comes little by little. */
export function come(d: Despensa, listos: number, personas: number, horas: number): number {
  const quieren = (personas * COCINA.raciones * horas) / 24;
  const comen = Math.min(Math.max(0, listos), quieren);
  if (quieren > 0) d.nutridos = comen >= quieren - 1e-9 ? Math.min(1, d.nutridos + horas / COCINA.repuestoH) : Math.max(0, d.nutridos - (horas / COCINA.ayunoH) * (1 - comen / quieren));
  return comen;
}
/** What hunger leaves of the pace one gets one's breath back at. */
export const animo = (d: Despensa): number => COCINA.hambre + (1 - COCINA.hambre) * d.nutridos;

const NUTRIENTES = Object.keys(AL_DIA.nutrientes) as readonly (keyof Nutrientes)[];
/** What one portion of a dish gives. */
export function nutrientesDe(p: Platillo): Nutrientes {
  return Object.fromEntries(NUTRIENTES.map((k) => [k, Object.entries(p.lleva).reduce((s, [id, g]) => s + (ingrediente(id)!.nutre[k] * g) / 100, 0)])) as unknown as Nutrientes;
}
/**
 * The share of an adult's day that a day's meals give of each nutrient, eating of everything cooked so far in the same
 * measure (nothing yet: of the whole menu).
 */
export function dieta(d: Pick<Despensa, "cocinados">): Nutrientes {
  const total = CARTA.reduce((s, p) => s + d.cocinados[p.id]!, 0);
  const peso = (p: Platillo) => (total ? d.cocinados[p.id]! / total : p.sobras ? 0 : 1 / DE_CULTIVO.length);
  const de = CARTA.map((p) => [peso(p), nutrientesDe(p)] as const);
  return Object.fromEntries(NUTRIENTES.map((k) => [k, (de.reduce((s, [w, x]) => s + w * x[k], 0) * COCINA.raciones) / AL_DIA.nutrientes[k]])) as unknown as Nutrientes;
}
