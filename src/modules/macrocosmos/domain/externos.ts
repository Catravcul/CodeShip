import type { Nivel } from "../data/ejercito";
import { INSTRUCTOR, externos, type PersonaExterna } from "../data/externos";
import { HEROE, NEVAEH } from "../data/heroes";
import { nivelHeroe, trasDuelo } from "./heroe";

/** One of the open world in a match, nobody's (data/externos.ts): it keeps on growing. */
export class Externo {
  readonly id: string;
  readonly nombre: string;
  nivel: number;
  experiencia: number;

  constructor({ id, nombre, nivel }: PersonaExterna) {
    this.id = id;
    this.nombre = nombre;
    this.nivel = nivel;
    this.experiencia = nivel === Infinity ? Infinity : HEROE.niveles[(nivel as Nivel) - 1]!;
  }

  /** Experience, up to the seventh level (`trasDuelo`): who has no limit has nothing to learn. */
  gana(mas: number): void {
    if (this.nivel === Infinity) return;
    this.experiencia = trasDuelo(this.experiencia, mas, 1);
    this.nivel = nivelHeroe(this.experiencia);
  }

  avanza(dt: number): void {
    this.gana(INSTRUCTOR.porS * dt);
  }
}

/** Those of a match, whom its heroes leave free. */
export const externosDe = (jugados: readonly string[]): readonly Externo[] => externos(jugados).map((e) => new Externo(e));

/** Whom to hire to teach one of that level: the one of least level above it. Nevaeh is not for hire: one has to find her. */
export function aQuienContratar(todos: readonly Externo[], nivel: number): Externo | undefined {
  return todos.filter((e) => e.id !== NEVAEH.id && e.nivel > nivel).sort((x, y) => (x.nivel === y.nivel ? 0 : x.nivel - y.nivel) || (x.id < y.id ? -1 : 1))[0];
}
