import type { Guardia } from "@modules/fauna/domain/guardia";
import { ARBOL, COLOSALES } from "../data/oasis";
import { RONDA_DRAGON_OASIS, TALLA_DRAGON_OASIS } from "../data/dragon";
import { suelo, techo } from "../domain/caverna";
import { cuerpoDragonOasis, enSuCamino } from "../domain/dragon";
import { GUARDIAN_OASIS } from "./personajes";

/** The dragon's guard inside the cavern: over the great tree and the two colossals, under the vault, touching none of them. */
export function guardiaDragonOasis(): Guardia {
  const R = RONDA_DRAGON_OASIS;
  const COPA = { x: ARBOL.x, z: ARBOL.z, r: ARBOL.copa, y: (suelo(ARBOL.x, ARBOL.z) ?? 0) + ARBOL.alto * 1.12 };
  return {
    protector: GUARDIAN_OASIS.id,
    donde: "la caverna, entre la copa del gran árbol y la bóveda",
    cicloS: R.rondaS + R.descansoS,
    cuerpo: cuerpoDragonOasis,
    guarda: [{ id: "el gran árbol", c: { x: COPA.x, y: COPA.y, z: COPA.z }, r: 0 }, ...COLOSALES.map((c) => ({ id: c.nombre, c: { x: c.x, y: (suelo(c.x, c.z) ?? 0) + c.alto, z: c.z }, r: 0 }))],
    cerca: TALLA_DRAGON_OASIS.largo,
    choca: (b) =>
      b.y + b.r > techo(b.x, b.z)
        ? "la bóveda"
        : b.y - b.r < COPA.y && Math.hypot(b.x - COPA.x, b.z - COPA.z) < COPA.r + b.r
          ? "la copa del gran árbol"
          : COLOSALES.some((c) => b.y - b.r < (suelo(c.x, c.z) ?? 0) + c.alto && Math.hypot(b.x - c.x, b.z - c.z) < c.alto / 2 + b.r)
            ? "un colosal"
            : undefined,
    linea: (t) => enSuCamino(t, TALLA_DRAGON_OASIS.delante).en,
  };
}
