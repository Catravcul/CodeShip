import { puestosDe, type InteriorNubes } from "@modules/nubes-abierto/domain/interiores";
import SALAS from "./salas.json";

/**
 * LOS INTERIORES DE EARTH MEDIO (docs/design/earth-medium.md «Los interiores»): de sus diez edificios, las salas que pintan las
 * láminas de Berón (2027-01-02). El plano sale de tools/blender/tierra_salas.py, que también hace los modelos; cómo se entra y
 * se anda por ellos es lo de las nubes (nubes-abierto/domain/interiores.ts). La Terminal no tiene lámina ni salas todavía.
 */
export const INTERIORES_TIERRA = SALAS as Readonly<Record<string, InteriorNubes>>;
export const PUESTOS_TIERRA = puestosDe(INTERIORES_TIERRA);
/** Where one stands before the door of each building, in its island's own metres, read off its model (its front looks to +z). */
export const PUERTA_TIERRA: Readonly<Record<string, { readonly x: number; readonly z: number }>> = {
  maestro: { x: -2, z: 18 },
  residencias: { x: 0, z: -14.3 },
  alimentacion: { x: -11.5, z: 20 },
  energia: { x: -8, z: 35.5 },
  taller: { x: -2, z: 22.8 },
  hidrica: { x: 3, z: 18.3 },
  entrenamiento: { x: 2, z: 20.8 },
  ciencias: { x: 0, z: 23.5 },
  convivencia: { x: -18, z: -14 },
  hospital: { x: 0, z: -14.3 },
};
/** How many of its people are in a building while she is in it. */
export const GENTE_DENTRO = 16;
