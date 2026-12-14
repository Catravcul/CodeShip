import { factorMinimo, orbitasAnidadas, radioPorLey, type LeyTallas } from "../domain/tallas-sistema-solar";

/**
 * EL TAMAÑO DE LA NAVE DEL 2 Y DE SU SISTEMA SOLAR (D146, T110; docs/design/montana-hueca.md «El Sol a su escala, la
 * nave ×3 y los pisos en todos los cuerpos»). A leaf (it imports only the pure rule): data/bioma-island.ts (the ship's
 * radius), data/centro-galactico.ts and data/pisos-esfera.ts read it without a cycle.
 *
 * Berón (2026-12-14): «en sanctuary2 el sol se ve muy pequeño en comparación con los planetas, ¿cuánto habría que hacerlo
 * crecer? ¿Unas 3 veces? También puedes crecer la nave para que quepa, quizás con duplicar el tamaño de la nave…».
 *
 * THE ANSWER (the numbers, D146): the real Sun is 109 Earths across and 9,7 Jupiters. With Jupiter as it was (147 m), a
 * real Sun would be 1 430 m of radius: bigger than the whole ship (1 025 m). ×3 (186 m) would only match Saturn's bubble
 * (197 m). With the licence the planets already had (their size by the square root of the real diameter, T36), the Sun
 * is 3,1 Jupiters: 627 m, ×10 the 62 m it had; and so that every planet holds two floors (D147) the rocky ones grow to
 * 58–60 m. All of it in nested orbits that never touch needs a ship of 2 819 m at least (×2,75): it is ×3, 3 075 m.
 *
 * ONE PARAMETER for Berón's global changes: `ESCALA_NAVE.factor` (×1 = the 1 025 m sphere of D36). The sizes come from
 * `LEY_TALLAS` and the orbits share whatever room the ship leaves (`orbitasAnidadas`); centro-galactico.test.ts fails,
 * naming the least factor (`factorMinimoNave`), if the ship is made too small for them.
 */
export const ESCALA_NAVE = {
  factor: 3,
  /** The sphere of D36 (the rhombus' points), m. */
  base: 1025,
  source: "nuestro (D146, T110): lo justo para el sistema solar con el Sol a la ley de los planetas, redondeado (el mínimo, ×2,75)",
  label: "ficcion",
} as const;

/**
 * T120 (D158): the flights at the ship's scale (domain/vuelo-libre.ts `marchaVuelo`, `rutaVuelo`): bound to the ship's
 * one parameter, so a flight from end to end lasts what it did in the ship of ×1.
 */
export const ESCALA_VUELO = { factor: ESCALA_NAVE.factor, source: "nuestro (T120): los vuelos crecen con la nave", label: "ficcion" } as const;

/** The ship's radius, m. */
export const RADIO_NAVE = ESCALA_NAVE.base * ESCALA_NAVE.factor;

/**
 * THE LAW OF THE SIZES (nuestro, D146): each body's bubble, Earth 60 m (the least that holds two floors: 58, with
 * room), × the square root of its real diameter over the Earth's (the murals' law since T36: the order and the
 * proportions real at the square root); never under 58 m (Mercury, Venus and Mars hold two floors). FICCIÓN marcada.
 */
export const LEY_TALLAS: LeyTallas & { readonly source: string } = { k: 0.5, anclaDiam: 1, anclaR: 60, minimo: 58, source: "nuestro (D146): la raíz cuadrada de los diámetros reales (T36), la Tierra a 60 m" };

/** Real diameters, Earth = 1 (REAL: NASA Planetary and Sun Fact Sheets), and Saturn's rings as painted (T36). */
export const DIAMETRO_REAL: Readonly<Record<string, number>> = { sol: 109.2, mercurio: 0.383, venus: 0.949, tierra: 1, marte: 0.532, jupiter: 11.21, saturno: 9.45, urano: 4.01, neptuno: 3.88 };
export const SATURNO_SX = 1.45;
export const PLANETAS_EN_ORDEN = ["mercurio", "venus", "tierra", "marte", "jupiter", "saturno", "urano", "neptuno"] as const;

/** The room kept: between two neighbouring rounds at least, and from the farthest skin to the wall, m. */
export const MARGENES_SS = { entreVueltas: 20, pared: 150 } as const;

/** Each body's bubble radius by the law, m. */
export const radioCuerpo = (id: string): number => radioPorLey(DIAMETRO_REAL[id]!, LEY_TALLAS, id === "saturno" ? SATURNO_SX : 1);

/** The orbits, nested in the room the ship gives (the gaps shared evenly). */
export const ORBITAS_SS = (() => {
  const radios = PLANETAS_EN_ORDEN.map(radioCuerpo);
  const o = orbitasAnidadas(radioCuerpo("sol"), radios, RADIO_NAVE - MARGENES_SS.pared - 1, MARGENES_SS.entreVueltas);
  return { ...o, de: Object.fromEntries(PLANETAS_EN_ORDEN.map((id, i) => [id, o.a[i]!])) as Readonly<Record<string, number>> };
})();

/** The least ship factor for this solar system (D146: ×2,75 with these laws). */
export const factorMinimoNave = (): number => factorMinimo(radioCuerpo("sol"), PLANETAS_EN_ORDEN.map(radioCuerpo), MARGENES_SS.entreVueltas, MARGENES_SS.pared, ESCALA_NAVE.base);

/**
 * Where on its orbit each planet stands (D126, T98, nuestro; data/centro-galactico.ts `SITIO`): its ecliptic longitude,
 * degrees, the rocky ones by the four axes and the giants between them; since D146 (T110) all turned 20° so that none
 * stands between the south gates and the Sun (ecliptic 90° is the hall's south, −z).
 */
export const SITIO_SS: Readonly<Record<string, number>> = { mercurio: 20, venus: 110, tierra: 200, marte: 290, jupiter: 65, saturno: 245, urano: 155, neptuno: 335 };

/**
 * Each body's middle from the Sun's where it stands (the hall's axes: the ecliptic its level, its +y the hall's −z, as
 * domain/orbitas.ts eclipticaAEsfera) and its radius, m.
 */
export const SITIOS_SS: Readonly<Record<string, { readonly c: { readonly x: number; readonly y: number; readonly z: number }; readonly radio: number }>> = Object.fromEntries(
  ["sol", ...PLANETAS_EN_ORDEN].map((id) => {
    const a = id === "sol" ? 0 : ORBITAS_SS.de[id]!;
    const L = ((SITIO_SS[id] ?? 0) * Math.PI) / 180;
    return [id, { c: { x: a * Math.cos(L), y: 0, z: -a * Math.sin(L) }, radio: radioCuerpo(id) }];
  }),
);
