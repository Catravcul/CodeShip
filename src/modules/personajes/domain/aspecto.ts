import type { HairStyle, Look } from "@modules/sanctuary-one/data/looks";
import { COLORES_OJOS, COLORES_PELO, CUERPOS, LABIOS, SIN_BARBA, SIN_PELO, TONOS } from "../data/piezas";
import type { Receta } from "./receta";

/**
 * A recipe as the look of the game's sculpted figure (sanctuary-one/data/looks.ts): what is seen of them while their
 * pieces load, in the clothes that have no modelled uniform (a microcosm's tunic) and in the dialogues' portrait.
 */
const PEINADO: Readonly<Record<Receta["base"], Readonly<Record<string, HairStyle>>>> = {
  hombre: { corto: "corto", raya: "corto", tupe: "degradado", atras: "corto", rizado: "rizado", flequillo: "corto" },
  mujer: { liso: "largo", atras: "largo", ondulado: "largo-ondulado", melena: "media-melena", corto: "corto", mono: "mono" },
};
const BARBA: Readonly<Record<string, Look["beard"]>> = { sombra: "de-dias", corta: "completa", perilla: "perilla", candado: "perilla" };
const COMPLEXION: Readonly<Record<(typeof CUERPOS)[number]["id"], number>> = { delgado: -0.15, medio: 0, atletico: 0.15, robusto: 0.35 };
const color = (xs: readonly { readonly id: string; readonly color: number }[], id: string): number => (xs.find((x) => x.id === id) ?? xs[0]!).color;

/** The hairstyle of the sculpted figure for a recipe's; undefined if it has none (guarded by aspecto.test.ts). */
export const peinadoDe = (r: Receta): HairStyle | undefined => (r.pelo === SIN_PELO ? "rapado" : PEINADO[r.base][r.pelo]);

export function aspectoDe(r: Receta): Look {
  const mujer = r.base === "mujer";
  return {
    hairStyle: peinadoDe(r) ?? "corto",
    hair: color(COLORES_PELO, r.colorPelo),
    skin: color(TONOS, r.tono),
    eyes: color(COLORES_OJOS, r.ojos),
    beard: r.barba === SIN_BARBA ? "ninguna" : (BARBA[r.barba] ?? "ninguna"),
    moustache: r.barba === "bigote" || r.barba === "candado",
    ...(r.labios === "natural" ? {} : { lips: color(LABIOS, r.labios) }),
    height: r.alturaM,
    build: COMPLEXION[r.cuerpo],
    feminine: mujer,
    curves: mujer ? 0.4 : 0,
    jaw: mujer ? 0.72 : 0.84,
    top: 0x3d6fa8,
    pants: 0x2a3446,
    shoes: 0x2a2a2e,
    source: "Creado por el jugador",
  };
}
