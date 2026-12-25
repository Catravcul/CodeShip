import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";
import { FAUNA_LENGAI, type FaunaLengai } from "@modules/lengai/data/lengai";
import { SABANA_SERENGETI } from "@modules/sanctuary-one/data/sabana-serengeti";

/**
 * LA FAUNA DE LA SABANA NUEVA (SAB-MAP-001, hábitats FAU-001 … 022). De las especies del dossier, las que la librería ya
 * tiene en detalle (fauna/data/morfologia/santuario1-sabana.ts): las diez de la sabana recreada y el cocodrilo del Nilo.
 * Las demás (rinocerontes, leopardos, licaones, avestruces, babuinos, facóqueros, aves, reptiles, anfibios e insectos)
 * esperan su ficha (docs/pendientes.md SM4): la guarda de fauna no deja poner un animal sin forma ni conducta.
 */
export const FAUNA_SAB_MAP: readonly FaunaLengai[] = [
  ...FAUNA_LENGAI,
  { id: "cocodrilo-nilo", nombre: "Cocodrilo del Nilo", una: false, medio: "anfibio", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Nile_crocodile" },
];

/** How each treats a person: the same animals as the Serengeti's, so its same dealings (never copies). */
export const TRATOS_SAB_MAP: Readonly<Record<string, TratoHumano>> = Object.fromEntries(
  FAUNA_SAB_MAP.flatMap((f) => (SABANA_SERENGETI.tratos[f.id] ? [[f.id, SABANA_SERENGETI.tratos[f.id]!]] : [])),
);

export const nombreFauna = (especie: string): string => FAUNA_SAB_MAP.find((f) => f.id === especie)?.nombre ?? especie;
