import type { Reality } from "@core/reality";

/**
 * Las fuentes del santuario 8, el Sol (D167, docs/plan-2026-12-15.md «Fuentes del Sol»; docs/design/santuario8-sol.md).
 * Cada número real lleva una de ellas; lo que es nuestro dice «ficción» o «licencia» (reglas.md §1.1).
 */
export const FUENTE = {
  factSheet: "NASA Goddard, Sun Fact Sheet (D. R. Williams), https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html",
  nasaFacts: "NASA, Sun facts, https://science.nasa.gov/sun/facts",
  interior: "NASA MSFC, The Solar Interior, https://solarscience.msfc.nasa.gov/interior.shtml",
  superficie: "NASA MSFC, The Photosphere, https://solarscience.msfc.nasa.gov/surface.shtml",
  granulos: "NASA MSFC, Surface Features (granules, supergranules, sunspots), https://solarscience.msfc.nasa.gov/feature1.shtml",
  cromosfera: "NASA MSFC, The Chromosphere, https://solarscience.msfc.nasa.gov/chromos.shtml",
  protuberanciasPlasma: "Labrosse et al. 2010, «Physics of Solar Prominences: I», Space Sci. Rev. 151, 243–332",
  protuberanciasCampo: "Mackay et al. 2010, «Physics of Solar Prominences: II», Space Sci. Rev. 151, 333–399",
  fisica: "Constantes CODATA 2018 (σ de Stefan–Boltzmann, k de Boltzmann, μ0)",
  ofanim: "Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167)",
  codeship: "Codeship, D167 (Berón 2026-12-15), docs/plan-2026-12-15.md",
  mision: "Codeship, D168 (Berón 2026-12-15: «Doménica era un ser del Sol… va hasta el núcleo… un pozo que parece el universo… aparece en la Tierra transformada en humana»), docs/plan-2026-12-15.md",
} as const;

/** Un dato con su etiqueta y su fuente. */
export interface Dato<T = number> {
  readonly valor: T;
  readonly realidad: Reality;
  readonly fuente: string;
  readonly nota?: string;
}

export const dato = <T>(valor: T, realidad: Reality, fuente: string, nota?: string): Dato<T> => ({ valor, realidad, fuente, ...(nota ? { nota } : {}) });
