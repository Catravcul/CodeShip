import { Compartimentos } from "@modules/compartimentos/domain/compartimentos";
import { FUENTES_LENGAI, LENGAI } from "../data/lengai";

/**
 * LA SABANA POR COMPARTIMENTOS (modules/compartimentos, como la selva y el polo): cinco secciones, cada una una pieza de
 * las fotos de Berón alrededor de su punto. La escena dibuja la suya con detalle (la hierba mata a mata, las piedras,
 * los animales) y de las demás solo lo grande (los kopjes, las acacias, el baobab, el volcán), que se ve de lejos.
 */
export interface SeccionLengai {
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  readonly fuente: string;
}

export const SECCIONES_LENGAI: readonly SeccionLengai[] = [
  { id: "kopjes", nombre: "Los kopjes de Gol", desc: "Islas de granito rojizo en la llanura, con bloques redondeados, higueras y euforbias en sus grietas: la manada de leones vigila desde arriba", x: -360, z: -90, fuente: FUENTES_LENGAI.gol },
  { id: "llanura", nombre: "La llanura de Ol Doinyo Lengai", desc: "Hierba corta sobre la ceniza del volcán blanco del noreste: ñus, cebras y gacelas, y el termitero del guepardo", x: 200, z: -340, fuente: FUENTES_LENGAI.llanuras },
  { id: "pastizal", nombre: "La hierba alta", desc: "Hierba dorada hasta la cintura: el escondite de los cachorros del guepardo, la madriguera de las hienas y los búfalos", x: 440, z: 110, fuente: FUENTES_LENGAI.termitero },
  { id: "charca", nombre: "La charca y el baobab", desc: "La charca donde todos beben al atardecer, con los hipopótamos en lo hondo, y el baobab desnudo junto a sus rocas: los elefantes", x: 110, z: 290, fuente: `${FUENTES_LENGAI.charca}; ${FUENTES_LENGAI.baobab}` },
  { id: "acacias", nombre: "El bosque de acacias", desc: "Acacias de parasol de copa plana: las jirafas ramonean arriba", x: -330, z: 380, fuente: FUENTES_LENGAI.acacia },
];

export const COMPARTIMENTOS_LENGAI = new Compartimentos(SECCIONES_LENGAI, { medio: LENGAI.medio, histeresisM: 15, margenM: 70, paso: 10 });
