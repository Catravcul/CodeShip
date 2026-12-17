import { Compartimentos } from "@modules/compartimentos/domain/compartimentos";
import { FUENTES_POLO, HINLOPEN } from "../data/hinlopen";

/**
 * EL POLO POR COMPARTIMENTOS (la técnica común, modules/compartimentos; Berón 2026-12-17: «puede que esto abra la
 * posibilidad de implementación por compartimentos en todos los escenarios»). Seis secciones, cada una un sitio real del
 * estrecho de Hinlopen alrededor de su punto: la escena dibuja la suya con detalle (sus témpanos, sus crestas, sus
 * animales) y de las demás solo lo grande (los icebergs, el acantilado, el frente), que se ve de lejos en el aire claro.
 */
export interface SeccionPolo {
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  /** Which of the pole's fauna lives here (FAUNA_POLO ids). */
  readonly fauna: readonly string[];
  readonly fuente: string;
}

export const SECCIONES_POLO: readonly SeccionPolo[] = [
  {
    id: "banquisa",
    nombre: "La banquisa con sus charcas",
    desc: "El hielo fijo del suroeste: charcas de deshielo turquesa, grietas de agua abierta y crestas de presión; el oso espera junto a los respiraderos de las focas",
    x: -300,
    z: 300,
    fauna: ["oso-polar", "foca-anillada", "zorro-artico", "gaviota-marfil"],
    fuente: FUENTES_POLO.hieloMarino,
  },
  {
    id: "estrecho",
    nombre: "El estrecho y el hielo a la deriva",
    desc: "El agua abierta del estrecho de Hinlopen entre témpanos planos: la ballena enseña la cola, las orcas pasan",
    x: 0,
    z: 40,
    fauna: ["ballena", "orca", "foca-anillada", "gaviota-marfil"],
    fuente: FUENTES_POLO.hinlopen,
  },
  {
    id: "icebergs",
    nombre: "El campo de icebergs",
    desc: "Los icebergs que suelta el casquete: la pirámide, el arco, las dos alas, las dos torres y el largo esculpido en vetas azules",
    x: 260,
    z: -280,
    fauna: ["oso-polar", "gaviota-marfil", "beluga", "foca-anillada"],
    fuente: FUENTES_POLO.icebergs,
  },
  {
    id: "frente",
    nombre: "El frente de Bråsvellbreen",
    desc: "El acantilado de hielo del casquete de Austfonna, de 20 a 30 m: se desprenden bloques, en verano caen cascadas de deshielo y las belugas comen a su pie",
    x: 500,
    z: 30,
    fauna: ["beluga", "foca-anillada", "gaviota-marfil"],
    fuente: FUENTES_POLO.brasvell,
  },
  {
    id: "alkefjellet",
    nombre: "El acantilado de aves de Alkefjellet",
    desc: "Columnas de dolerita de unos 100 m con decenas de miles de araos en sus cornisas; el zorro ronda la pedrera y los renos pastan el verdor que deja el guano",
    x: -380,
    z: -360,
    fauna: ["arao", "zorro-artico", "reno", "gaviota-marfil"],
    fuente: FUENTES_POLO.alkefjellet,
  },
  {
    id: "torellneset",
    nombre: "La playa de las morsas (Torellneset)",
    desc: "La punta baja de grava donde las morsas sestean amontonadas; el oso pasa por la orilla",
    x: 330,
    z: 390,
    fauna: ["morsa", "oso-polar", "reno"],
    fuente: FUENTES_POLO.torellneset,
  },
];

/** The ice is open and the air clear: the margin each section draws is wider than the selva's, m. */
export const COMPARTIMENTOS_POLO = new Compartimentos(SECCIONES_POLO, { medio: HINLOPEN.medio, histeresisM: 15, margenM: 60, paso: 10 });
