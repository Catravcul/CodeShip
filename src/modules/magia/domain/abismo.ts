/**
 * LOS PELIGROS DEL AGUA HONDA Y LOS HECHIZOS QUE LOS CONTRARRESTAN (T105, D137: «los hechiceros tienen hechizos para
 * respirar bajo el agua y soportar la presión de las profundidades… también tienen el hechizo de hacer luz»;
 * docs/design/grimorio.md §Abismo y Luz). La física es REAL (abajo, sus fuentes); los hechizos que la contrarrestan,
 * FICCIÓN: «Abismo» (respirar el agua, aguantar la presión y el frío) y «Luz» (alumbrar alrededor). Puro.
 */

/** Un peligro del agua donde está: qué es, su valor (bar, °C, m), en palabras, y el hechizo que lo contrarresta. */
export interface PeligroDelAgua {
  readonly id: "agua" | "presion" | "frio" | "oscuridad";
  readonly valor: number;
  readonly texto: string;
  readonly hechizo: "abismo" | "luz";
  readonly real: true;
  readonly fuente: string;
}

export const PELIGROS_FUENTE =
  "presión: ~1 bar cada 10 m de agua de mar más 1 de aire; luz: por debajo de ~1 000 m no llega la del sol (https://en.wikipedia.org/wiki/Aphotic_zone); hipotermia por debajo de ~20 °C de agua en horas (https://en.wikipedia.org/wiki/Hypothermia)";

/** Por debajo de esto no llega luz del sol (m; real: la zona afótica). */
export const SIN_SOL_M = 1000;
/** Bajo esta presión el cuerpo con aire en los pulmones ya sufre (bar; real: el récord con heliox, Hydra 8, 534 m, ~54 bar). */
export const PRESION_MAX_BAR = 54;
/** Agua más fría que esto enfría el cuerpo hasta la hipotermia (°C; real, orientativo). */
export const FRIO_C = 20;

const coma = (v: number, d = 0) => v.toLocaleString("es-ES", { maximumFractionDigits: d });

/** Los peligros a `profM` m bajo el mar en agua a `aguaC` °C, en el orden en que matan (sin aire, presión, frío, oscuridad). */
export function peligrosDelAgua(e: { readonly profM: number; readonly aguaC: number }): PeligroDelAgua[] {
  const bar = 1 + e.profM / 10;
  const out: PeligroDelAgua[] = [
    { id: "agua", valor: e.profM, texto: "sin aire: los pulmones no sacan el oxígeno del agua (las branquias de un pez sí)", hechizo: "abismo", real: true, fuente: "https://en.wikipedia.org/wiki/Gill; respirar líquido (perfluorocarbono): Kylstra 1966" },
  ];
  if (bar > PRESION_MAX_BAR)
    out.push({ id: "presion", valor: bar, texto: `~${coma(bar)} bar: aplastaría el aire de sus pulmones; los peces hadales protegen sus proteínas con TMAO (hasta ~8 200 m)`, hechizo: "abismo", real: true, fuente: "Yancey et al. 2014 (PNAS 111: 4461); Comex Hydra 8 (534 m, 1988)" });
  if (e.aguaC < FRIO_C)
    out.push({ id: "frio", valor: e.aguaC, texto: `${coma(e.aguaC, 2)} °C: hipotermia en minutos; los peces antárticos no se congelan por sus glucoproteínas anticongelantes`, hechizo: "abismo", real: true, fuente: "DeVries 1971 (Science 172: 1152); https://en.wikipedia.org/wiki/Hypothermia" });
  if (e.profM > SIN_SOL_M)
    out.push({ id: "oscuridad", valor: e.profM, texto: `oscuridad total: por debajo de ~${coma(SIN_SOL_M)} m no llega el sol; solo la bioluminiscencia`, hechizo: "luz", real: true, fuente: "https://en.wikipedia.org/wiki/Aphotic_zone; Martini y Haddock 2017 (Sci. Rep. 7: 45750)" });
  return out;
}

/** Los hechizos que le faltan (sin repetir, por el orden de sus peligros) dado lo que tiene activo. */
export function faltanParaNadar(peligros: readonly PeligroDelAgua[], activo: (id: string) => boolean): ("abismo" | "luz")[] {
  const out: ("abismo" | "luz")[] = [];
  for (const p of peligros) if (!activo(p.hechizo) && !out.includes(p.hechizo)) out.push(p.hechizo);
  return out;
}
