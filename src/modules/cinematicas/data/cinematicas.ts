/**
 * LAS CINEMÁTICAS DE LOS EVENTOS ÚNICOS (T66, D72; Berón 2026-12-11: «para eventos únicos como el nacimiento del pulpo
 * o la abeja, etc, se debe pasar a modo cinematográfico… vamos a tener dos tipos de cinematográfica, la segunda sería
 * pasar a mostrar un vídeo hiperrealista del evento»). Docs: docs/design/cinematicas.md.
 *
 * Cada evento dice su tipo: «camara» (se oculta la interfaz, solo «Saltar», y la cámara enfoca el evento en la escena)
 * o «video» (un archivo de vídeo a pantalla completa con «Saltar»). Un vídeo se pone dejando el archivo en
 * `public/cinematicas/` y escribiendo su nombre en `video`; mientras falte (o si no carga), se ve la de cámara.
 */
export type TipoCinematica = "camara" | "video";

export interface CinematicaDef {
  readonly id: string;
  readonly titulo: string;
  /** Cuánto dura la de cámara, s (el evento se acelera para caber: un nacimiento real dura minutos). */
  readonly duracionS: number;
  /** El vídeo (en public/cinematicas/), si lo hay: entonces la cinemática es de vídeo. */
  readonly video?: string;
}

export const CINEMATICAS = {
  "pulpo-nace": { id: "pulpo-nace", titulo: "Nace un pulpo gigante", duracionS: 16 },
  "abeja-nace": { id: "abeja-nace", titulo: "Nace una abeja gigante", duracionS: 16 },
  // T63 (D67): en el santuario 1 nace el cerdo gigante (el pulpo se fue al 2: su cinemática queda para allí).
  "cerdo-nace": { id: "cerdo-nace", titulo: "Nace un cerdo gigante", duracionS: 16 },
} as const satisfies Record<string, CinematicaDef>;
export type CinematicaId = keyof typeof CINEMATICAS;

/** Su tipo: de vídeo si tiene archivo; si no, de cámara. */
export const tipoDe = (d: CinematicaDef): TipoCinematica => (d.video ? "video" : "camara");
