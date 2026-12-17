import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";
import { SABANA_SERENGETI } from "@modules/sanctuary-one/data/sabana-serengeti";
import { FAUNA_LENGAI } from "./lengai";

/**
 * CÓMO TRATA A UNA PERSONA CADA ANIMAL DE LA SABANA RECREADA (fauna/domain/ataque-humano.ts; reglas.md §1.8). Son los
 * mismos animales de la sabana del Serengeti del 1, así que usan sus mismos tratos (`sanctuary-one/data/
 * sabana-serengeti.ts`, nunca copias): la leona con cachorros, la elefanta con su cría, el búfalo y la hipopótama cargan
 * de verdad; las presas huyen.
 */
export const TRATOS_LENGAI: Readonly<Record<string, TratoHumano>> = Object.fromEntries(
  FAUNA_LENGAI.flatMap((f) => (SABANA_SERENGETI.tratos[f.id] ? [[f.id, SABANA_SERENGETI.tratos[f.id]!]] : [])),
);
