import { plan } from "@modules/fauna/domain/population";
import { ANIMALS_PER_PERSON_S1 } from "@modules/sanctuary-one/data/layout";
import { AREA2_S1 } from "@modules/sanctuary-one/data/segunda-area";
import { ABISALES_POR_PERSONA, faunaS2Plan, personasS2 } from "@modules/aerial-sanctuary/data/fauna-s2";
import { FIJOS_HADAL, faunaHadalPlan, nFijoHadal } from "@modules/aerial-sanctuary/data/fondo-hadal";
import { ANIMALS_PER_PERSON_S3, realPlan } from "@modules/aerial-sanctuary/data/bioma-real";
import { jefesDe } from "@modules/jefes/data/jefes";
import { FAUNA_TIERRA } from "@modules/earth-medium/data/fauna";
import { FAUNA_NUBES } from "@modules/nubes-abierto/data/fauna";
import { FAUNA_OASIS } from "@modules/oasis/data/fauna";
import { animalesSelva } from "@modules/selva/data/cuantos";
import { hogaresPolo } from "@modules/polo/domain/hogares";
import { HABITATS } from "@modules/sabana/domain/habitats";
import { PERSONAS_SANTUARIO } from "@modules/personajes/data/humanos";

/** reglas.md §6.2: el ajuste «Animales por persona», de 3 a 6 (5 por defecto). */
export const K_MIN = 3;
export const K_MAX = 6;

/** Cuánta fauna tiene un área de base: sus personas, su K y sus animales (de las mismas funciones que usa su escena). */
export interface CensoArea {
  readonly personas: number;
  readonly k: number;
  readonly animales: number;
}

const sum = (m: ReadonlyMap<string, number>): number => [...m.values()].reduce((a, b) => a + b, 0);

/** The animals of an escenario's families: each one's members, and the fathers away with their groups. */
const familias = (hs: readonly { readonly miembros: readonly unknown[]; readonly manada: { readonly familias: number }; readonly fuera: readonly { readonly grupo?: readonly unknown[] }[] }[]): number =>
  hs.reduce((n, h) => n + h.miembros.length * h.manada.familias + h.fuera.reduce((a, f) => a + 1 + (f.grupo?.length ?? 0), 0), 0);

/**
 * K10 (Berón 2026-12-16: «me parece que existe una regla del mínimo de animales por persona»): EL CENSO DE CADA ÁREA DE
 * FAUNA DE BASE, una entrada por cada área del registro de tallas (`tallas-base.ts` `AREAS_FAUNA`): un área nueva no pasa
 * la prueba común (censo-areas.test.ts) sin la suya. `pendiente`: el área aún no cumple o no cuenta personas, con el
 * porqué (se le pregunta a Berón; no se mete una excepción en el código).
 */
export const CENSO_AREAS: Readonly<Record<string, (() => CensoArea) | { readonly pendiente: string }>> = {
  "s1:fuera": () => ({ personas: PERSONAS_SANTUARIO, k: ANIMALS_PER_PERSON_S1, animales: sum(plan(PERSONAS_SANTUARIO, ANIMALS_PER_PERSON_S1)) }),
  // Berón 2026-12-16 («puedes subirla»): la sabana cumple la misma regla que el resto del 1, con sus personas y su K.
  "s1:sabana": () => ({ personas: PERSONAS_SANTUARIO, k: ANIMALS_PER_PERSON_S1, animales: AREA2_S1.fauna.reduce((a, f) => a + f.n, 0) }),
  "s1:polo": () => ({ personas: PERSONAS_SANTUARIO, k: K_MIN, animales: familias(hogaresPolo()) }),
  "s1:sabana-map": () => ({ personas: PERSONAS_SANTUARIO, k: K_MIN, animales: familias(HABITATS) }),
  "s1:selva": () => ({ personas: PERSONAS_SANTUARIO, k: K_MIN, animales: animalesSelva() }),
  "s1:earth-medium": () => ({ personas: PERSONAS_SANTUARIO, k: K_MIN, animales: FAUNA_TIERRA.reduce((a, e) => a + e.grupo * e.sitios.length, 0) }),
  "s2:abisal": () => ({ personas: personasS2(), k: ABISALES_POR_PERSONA.value, animales: sum(faunaS2Plan()) }),
  // El fondo: los que se mueven (la cadena) y el bosque fijo (esponjas, lirios, plumas de mar y corales).
  "s2:fondo-fosa": () => ({ personas: PERSONAS_SANTUARIO, k: ABISALES_POR_PERSONA.value, animales: sum(faunaHadalPlan()) + FIJOS_HADAL.reduce((a, f) => a + nFijoHadal(f), 0) }),
  "s3:isla": () => ({ personas: PERSONAS_SANTUARIO, k: ANIMALS_PER_PERSON_S3, animales: sum(realPlan()) }),
  // The clouds in the open world: everyone (gente-propia.ts) and Doménica.
  "s3:nubes": () => ({ personas: PERSONAS_SANTUARIO, k: 5, animales: FAUNA_NUBES.reduce((a, e) => a + e.grupo * e.sitios.length, 0) }),
  // The oasis: every human, Doménica and its two final bosses.
  "s4:oasis": () => ({ personas: PERSONAS_SANTUARIO + jefesDe("oasis").length, k: ANIMALS_PER_PERSON_S1, animales: FAUNA_OASIS.reduce((a, e) => a + e.grupo * e.sitios.length, 0) }),
};
