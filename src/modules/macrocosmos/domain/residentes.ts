import type { BaseCuerpo } from "@modules/personajes/data/piezas";
import { HUMANOS_HEROE } from "../data/heroes";
import { NOMBRES } from "../data/nombres";
import { azar } from "./terreno";

/** Who a resident is: one of the open world's characters (`persona`, `HUMANOS_HEROE`'s id), or someone with a name alone. */
export interface Identidad {
  readonly nombre: string;
  readonly persona?: string;
}

/** The same ones in another order, which repeats with the same two numbers. */
function baraja<T>(de: readonly T[], suerte: number, vez: number): T[] {
  const r = [...de];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(azar(suerte + i * 7, vez + 13) * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

/** All the names of one body: one of each country in turn, countries and names by chance. */
function enOrden(base: BaseCuerpo, suerte: number, vez: number): string[] {
  const paises = baraja(NOMBRES, suerte, vez).map((p, i) => baraja(p[base], suerte + i, vez + 1));
  return Array.from({ length: Math.max(...paises.map((p) => p.length)) }, (_, i) => paises.flatMap((p) => p[i] ?? [])).flat();
}

/**
 * WHO THE RESIDENTS OF A WAR ARE (Berón 2027-01-01 10:19: «pasarán a ser los residentes de los santuarios, nacen random y no
 * se generan más de una vez de modo que cuando se acaben se vuelven a generar residentes random pero también con nombres
 * random»; docs/design/macrocosmos.md §7.18): the open world's characters nobody plays, each once in the whole match,
 * whatever the side; then people with a name of their own. By the match's number: the same one, the same people.
 */
export class Censo {
  private readonly personas: string[];
  private readonly nombres: Readonly<Record<BaseCuerpo, readonly string[]>>;
  private readonly dados = { mujer: 0, hombre: 0 };

  constructor(suerte: number, jugados: readonly string[]) {
    this.personas = baraja(HUMANOS_HEROE.map((h) => h.id).filter((id) => !jugados.includes(id)), suerte, 1);
    this.nombres = { mujer: enOrden("mujer", suerte, 3), hombre: enOrden("hombre", suerte, 5) };
  }

  /** The next one; `base`: the body they have, if they are none of the characters. */
  nace(base: BaseCuerpo): Identidad {
    const persona = this.personas.pop();
    if (persona) return { persona, nombre: HUMANOS_HEROE.find((h) => h.id === persona)!.nombre };
    const todos = this.nombres[base];
    const n = this.dados[base]++;
    // (More than a whole match of 8 asks for: said again, they are told apart by their number.)
    const vuelta = Math.floor(n / todos.length);
    return { nombre: todos[n % todos.length]! + (vuelta ? ` ${vuelta + 1}` : "") };
  }
}
