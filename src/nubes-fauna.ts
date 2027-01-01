import { FaunaPropia } from "./fauna-propia";
import type { Golpe } from "@modules/fauna/application/tratos-humano";
import type { MedioAnimal } from "@modules/fauna/domain/especie-en-escena";
import { FUERA_PREHISTORICO } from "@modules/aerial-sanctuary/data/prehistorico";
import { FAUNA_NUBES, TRATOS_NUBES } from "@modules/nubes-abierto/data/fauna";
import { agua, hacia, orilla, type Malla } from "@modules/nubes-abierto/domain/terreno";

/** THE CLOUDS' ANIMALS IN THEIR PLACES (modules/nubes-abierto/data/fauna.ts): over the water, in the forest's litter, on the lagoon's mud. */
/** As deep as the armoured one wades, m. */
const VADEA_M = 1.3;

export class FaunaNubes extends FaunaPropia {
  /** `libre`: no trunk or rock there. */
  constructor(malla: Malla, libre: (x: number, z: number) => boolean, o: { say(t: string, s?: number): void; golpe?(g: Golpe): void }) {
    const habita = (medio: MedioAnimal, x: number, z: number): boolean => {
      const y = malla.suelo(x, z);
      if (y === undefined || hacia(x, z) > 0.94) return false;
      if (medio === "aire") return true;
      const w = agua(x, z, y);
      const llano = Math.max(Math.abs((malla.suelo(x + 2, z) ?? 999) - y), Math.abs((malla.suelo(x, z + 2) ?? 999) - y)) < 1.5;
      if (!llano || !libre(x, z)) return false;
      return medio === "orilla" ? (w === undefined ? orilla(x, z) < 1.3 : w - y < VADEA_M) : w === undefined;
    };
    const altura = (medio: MedioAnimal, _largo: number, x: number, z: number, alza: number, ola: number): number => {
      const y = malla.suelo(x, z) ?? 0;
      return medio === "aire" ? Math.max(y, agua(x, z, y) ?? -Infinity) + 2.5 + 5 * alza + 0.8 * ola : y;
    };
    super({ nombre: "fauna-nubes", especies: FAUNA_NUBES, tratos: TRATOS_NUBES, fuera: FUERA_PREHISTORICO, cuestas: true, habita, altura }, o);
    this.habita = habita;
  }
  readonly habita: (medio: MedioAnimal, x: number, z: number) => boolean;
}
