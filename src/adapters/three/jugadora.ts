import { DOMENICA_LOOK, type Look } from "@modules/sanctuary-one/data/looks";
import { DOMENICA, jugadoraPropia } from "@modules/personajes/application/jugadora";
import { aspectoDe } from "@modules/personajes/domain/aspecto";
import { cuerpoPropio } from "./cuerpo-propio";
import { CubeFigure, personFigure } from "./interior/figure";
import { escalaDe } from "./personaje";

/** How she who is played looks as a sculpted figure: Doménica, or the player's own character. */
export const lookJugadora = (): Look => {
  const p = jugadoraPropia();
  return p ? aspectoDe(p.receta) : DOMENICA_LOOK;
};

/**
 * THE FIGURE OF WHOM ONE PLAYS (docs/design/creador-personajes.md §3), for every scene of the free mode: Doménica at the
 * scene's `escala`, or the player's own character at their own height. `modelo` false keeps the sculpted figure.
 */
export function figuraJugadora(escala = 1, modelo = true): CubeFigure {
  const p = jugadoraPropia();
  if (!p) {
    const f = personFigure(DOMENICA, modelo);
    f.root.scale.setScalar(escala);
    return f;
  }
  const f = new CubeFigure();
  f.dress(aspectoDe(p.receta));
  f.ponerTalla(escalaDe(p.receta));
  if (modelo) f.modelarCon(cuerpoPropio(p.receta));
  return f;
}
