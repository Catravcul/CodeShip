/**
 * LAS CINEMÁTICAS DE LOS EVENTOS ÚNICOS (T66, D72; Berón 2026-12-11: «para eventos únicos como el nacimiento del pulpo
 * o la abeja, etc, se debe pasar a modo cinematográfico… vamos a tener dos tipos de cinematográfica, la segunda sería
 * pasar a mostrar un vídeo hiperrealista del evento»). Docs: docs/design/cinematicas.md.
 *
 * Cada evento dice su tipo: «camara» (se oculta la interfaz, solo «Saltar», y la cámara enfoca el evento en la escena)
 * o «video» (un archivo de vídeo a pantalla completa con «Saltar»). Un vídeo se pone dejando el archivo en
 * `public/cinematicas/` y escribiendo su nombre en `video`; mientras falte (o si no carga), se ve la de cámara.
 */
import type { LineaDialogo } from "../domain/dialogo";
import { lineasRepaso, REPASO_S } from "@modules/sanctuary-one/domain/cerdo-feto";
import { LIMULO, REPASO_LIMULO_S, adultoLimulo, etapasEnCuna } from "@modules/aerial-sanctuary/domain/limulo";
import { NACIMIENTO_EMBLEMA_S2 } from "@modules/aerial-sanctuary/data/agujero-negro";

/** T101: the horseshoe crab's review of its phases, s (as the pig's, D104: each stage it lives in the black hole). */
export const REPASO_LIMULO_TOTAL_S = etapasEnCuna(NACIMIENTO_EMBLEMA_S2.radio).length * REPASO_LIMULO_S;

export type TipoCinematica = "camara" | "video";

export interface CinematicaDef {
  readonly id: string;
  readonly titulo: string;
  /** Cuánto dura la de cámara, s (el evento se acelera para caber: un nacimiento real dura minutos). */
  readonly duracionS: number;
  /** El vídeo (en public/cinematicas/), si lo hay: entonces la cinemática es de vídeo. */
  readonly video?: string;
  /**
   * T74: lo que se dice en la de cámara, en el área de diálogo de abajo (domain/dialogo.ts): la Magnate narra y
   * Doménica dice o piensa (entre paréntesis).
   */
  readonly dialogo?: readonly LineaDialogo[];
}

/** La narradora (Berón 2026-12-11): la Magnate. */
export const NARRADORA = "Nevaeh";
export const JUGADORA = "Doménica";

export const CINEMATICAS = {
  "pulpo-nace": {
    id: "pulpo-nace",
    titulo: "Nace un pulpo gigante",
    duracionS: 16,
    dialogo: [
      { quien: NARRADORA, texto: "Un pulpo sale del huevo. Desde el primer momento nada solo: nadie le enseña.", en: 0.6 },
      { quien: JUGADORA, texto: "(Es diminuto al lado de lo que será…)", en: 6, expresion: "pensativa" },
      { quien: NARRADORA, texto: "Aquí crecerá hasta ser gigante. Desde hoy es uno más del santuario.", en: 10.5, expresion: "sonrisa" },
    ],
  },
  "abeja-nace": {
    id: "abeja-nace",
    titulo: "Nace una abeja gigante",
    duracionS: 16,
    dialogo: [
      { quien: NARRADORA, texto: "La pupa ha terminado su metamorfosis. Ahora roe la tapa de cera de su celda.", en: 0.6 },
      { quien: JUGADORA, texto: "¡Ya asoma la cabeza!", en: 6, expresion: "sorpresa" },
      { quien: NARRADORA, texto: "Lo primero que hace una abeja recién nacida es limpiar celdas. Luego aprenderá todo lo demás.", en: 9.5, expresion: "sonrisa" },
    ],
  },
  // T63 (D67): en el santuario 1 nace el cerdo gigante (el pulpo se fue al 2: su cinemática queda para allí).
  // D104: primero repasa su gestación, estadio a estadio (la cámara se acerca a lo pequeño), luego el parto.
  "cerdo-nace": {
    id: "cerdo-nace",
    titulo: "Nace un cerdo gigante",
    duracionS: REPASO_S + 16,
    dialogo: [
      ...lineasRepaso().map((l) => ({ quien: NARRADORA, texto: l.texto, en: l.en })),
      { quien: NARRADORA, texto: "En el globo de agua ha crecido el embrión de un cerdo gigante. Se rompe la bolsa.", en: REPASO_S + 0.6 },
      { quien: JUGADORA, texto: "¡Está bajando por la boquilla hacia el mar!", en: REPASO_S + 5.5, expresion: "sorpresa" },
      { quien: NARRADORA, texto: "Nadará hasta la orilla. Desde hoy es uno más del santuario.", en: REPASO_S + 10.5, expresion: "sonrisa" },
    ],
  },
  // T101 (D130): en el 2 nace el emblema, el cangrejo herradura, en el agujero negro; como el cerdo (D104), primero el
  // repaso de sus fases y luego su salida hacia la compuerta de arriba.
  "limulo-nace": {
    id: "limulo-nace",
    titulo: "Crece el cangrejo herradura, el emblema del santuario 2",
    duracionS: REPASO_LIMULO_TOTAL_S + 16,
    dialogo: [
      { quien: NARRADORA, texto: "Un huevo verde de unos dos milímetros: su madre puso miles en la arena de una playa.", en: 0.6 },
      { quien: NARRADORA, texto: "Dentro de su cápsula transparente se forma el embrión. Luego sale la larva «trilobites».", en: REPASO_LIMULO_S * 1.2 },
      { quien: NARRADORA, texto: "No crece poco a poco: muda, y en cada muda es un tercio más grande.", en: REPASO_LIMULO_S * 3.5 },
      { quien: JUGADORA, texto: "(¿Es verdad que su sangre es azul?)", en: REPASO_LIMULO_S * 6, expresion: "pensativa" },
      { quien: NARRADORA, texto: `Azul, por el cobre. Con ella se comprueban las vacunas: cada año sangran a unos ${Math.round(LIMULO.sangradosAlAno / 1000)} 000 y muere hasta un ${Math.round(LIMULO.muerenMax * 100)} %.`, en: REPASO_LIMULO_S * 8 },
      { quien: NARRADORA, texto: "Ya hay una prueba sintética, el factor C recombinante, que no necesita sangrar a ninguno.", en: REPASO_LIMULO_S * 11.5, expresion: "sonrisa" },
      { quien: NARRADORA, texto: `Ya no cabe en el agujero negro: sale hacia la compuerta de arriba, al fondo de la fosa, donde llegará a ${Math.round(adultoLimulo())} m.`, en: REPASO_LIMULO_TOTAL_S + 0.6 },
      { quien: JUGADORA, texto: "¡Y dentro de la nave vivirá con forma humana, como los maestros!", en: REPASO_LIMULO_TOTAL_S + 7, expresion: "sorpresa" },
    ],
  },
} as const satisfies Record<string, CinematicaDef>;
export type CinematicaId = keyof typeof CINEMATICAS;

/** Su tipo: de vídeo si tiene archivo; si no, de cámara. */
export const tipoDe = (d: CinematicaDef): TipoCinematica => (d.video ? "video" : "camara");
