import { FaunaPropia } from "./fauna-propia";
import { FAUNA_TIERRA, FUERA_TIERRA, TRATOS_TIERRA } from "@modules/earth-medium/data/fauna";
import { habitaTierra, type SueloTierra } from "@modules/earth-medium/application/habita";
import type { Golpe } from "@modules/fauna/application/tratos-humano";

/** THE ANIMALS OF EARTH MEDIO IN THEIR PLACES (modules/earth-medium/data/fauna.ts): on the ground, also under the islands, and in the lagoons' shallows. */
export class FaunaTierra extends FaunaPropia {
  constructor(malla: SueloTierra, libre: (x: number, z: number) => boolean, o: { say(t: string, s?: number): void; golpe?(g: Golpe): void }) {
    super({ nombre: "fauna-tierra", especies: FAUNA_TIERRA, tratos: TRATOS_TIERRA, fuera: FUERA_TIERRA, cuestas: true, habita: habitaTierra(malla, libre), altura: (_m, _l, x, z) => malla.suelo(x, z) ?? 0 }, o);
  }
}
