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
  ar13664: "Kontogiannis et al. 2024, Astronomy & Astrophysics (AR 13664 seguida 94 días con Solar Orbiter: hasta 15 veces el ancho de la Tierra, 969 fulguraciones, 38 de clase X y 146 de clase M), resumido en Live Science, https://www.livescience.com/space/the-sun/giant-sunspot-that-triggered-recent-solar-superstorm-shot-out-nearly-1-000-flares-and-a-secret-x-rated-explosion-record-breaking-study-reveals",
  x58: "NASA Scientific Visualization Studio, «An X5.8 flare from Active Region 13664 - May 11, 2024» (SDO/AIA 131, 171 y 304 Å), https://science.nasa.gov/svs/an-x58-flare-from-active-region-13664-may-11-2024/",
  swpc: "NOAA SWPC, «Evolution and Impact of Active Region 13664», https://www.spaceweather.gov/news/evolution-and-impact-active-region-13664",
  oscurecimientoBorde: "Eddington 1926 / Neckel & Labs 1994, «Solar limb darkening», Sol. Phys. 153, 91: I(μ) ≈ I₀ (0,4 + 0,6 μ) en el visible; el borde se ve más oscuro y rojizo",
  relieveGranulos: "Nordlund, Stein y Asplund 2009, «Solar Surface Convection», Living Rev. Sol. Phys. 6, 2: los gránulos suben en el centro (1–2 km/s) y bajan por las calles, con un relieve de la superficie τ=1 de ~100–200 km",
  fibrillas: "Rutten 2007, «Observing the Solar Chromosphere», ASP Conf. Ser. 368, 27: fibrillas H-alfa oscuras sobre el disco, peinadas por el campo desde las manchas, a ~1 500–3 000 km",
  espiculas: "De Pontieu et al. 2007, «A Tale of Two Spicules», PASJ 59, S655 (arXiv:0710.2934): tipo II de ≤200 km de ancho, 1 000–7 000 km de alto (1–2 Mm en regiones activas), 50–150 km/s, 10–60 s",
  bucles: "Reale 2014, «Coronal Loops: Observations and Modeling of Confined Plasma», Living Rev. Solar Phys. 11, 4: bucles de región activa de 10 000–100 000 km, de 1 a 3 MK",
  lluvia: "Antolin & Rouppe van der Voort 2012, ApJ 745, 152 (arXiv:1112.0656): gotas de lluvia coronal de ~310 km de ancho y ~710 km de largo, < 7 000 K, caen a ~70 km/s",
  color: "Scientific American, «What color is the Sun?»: blanco visto desde el espacio; el aire lo amarillea y al atardecer lo enrojece, https://www.scientificamerican.com/article/what-color-is-the-sun",
  codeship: "CastLove, D167 (Berón 2026-12-15), docs/plan-2026-12-15.md",
  mision: "CastLove, D168 (Berón 2026-12-15: «Doménica era un ser del Sol… va hasta el núcleo… un pozo que parece el universo… aparece en la Tierra transformada en humana»), docs/plan-2026-12-15.md",
} as const;

/** Un dato con su etiqueta y su fuente. */
export interface Dato<T = number> {
  readonly valor: T;
  readonly realidad: Reality;
  readonly fuente: string;
  readonly nota?: string;
}

export const dato = <T>(valor: T, realidad: Reality, fuente: string, nota?: string): Dato<T> => ({ valor, realidad, fuente, ...(nota ? { nota } : {}) });
