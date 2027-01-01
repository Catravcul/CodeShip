import { POBLACION } from "../data/ejercito";

/**
 * THE PLACES OF A MAP (Berón 2027-01-01; docs/design/macrocosmos.md §7.10b): a map is for so many sanctuaries, as many as
 * play or more, and its people are shared out among those who do.
 */
export const PLAZAS_MAXIMO = 8;
/** What each of `bandos` sanctuaries may have on a map of `plazas` places: the map's population, shared out (data/ejercito.ts `POBLACION`). */
export const limiteDe = (plazas: number, bandos: number): number => Math.floor((POBLACION.porPlaza * Math.max(plazas, bandos)) / bandos);
/** The place each of `n` sides takes on a map of `plazas`: spread round it, the first one towards the camera. */
export const asientosDe = (n: number, plazas: number): readonly number[] => Array.from({ length: n }, (_, i) => Math.floor((i * plazas) / n));
/** Whose sort of land each place of the map is: its side's; a free one's, that of the nearest who plays (halfway, the one before: so nobody gets more). */
export function tierrasDe(tierras: readonly string[], plazas: number): readonly string[] {
  const asientos = asientosDe(tierras.length, plazas);
  return Array.from({ length: plazas }, (_, k) => {
    const lejos = asientos.map((a) => {
      const d = (k - a + plazas) % plazas;
      return d * 2 <= plazas ? d : plazas - d + 0.1;
    });
    return tierras[lejos.indexOf(Math.min(...lejos))]!;
  });
}
