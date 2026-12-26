import { fact } from "./sources";
import { TALLA_ICHTHYOTITAN, rondaIchthyotitan } from "./ichthyotitan";
import { estadoDragon, puntosDragon, type RondaDragon } from "../domain/dragon";
import type { BarreraEsferica } from "@modules/protecciones/domain/barrera-esferica";

/**
 * LOS LÍMITES DEL FONDO (Berón 2026-12-16 13:31, K11; O7; O13): hasta dónde se nada en el fondo de la fosa, sin pared ni
 * corte seco. El sitio contiene **todo el guardián** en su ronda (la cabeza, la cola y las aletas, a cualquier hora: «me
 * ha dado la impresión de que el guardián estaba fuera del área permitida»): se calcula de su ronda.
 *
 * O7: es **la protección del santuario 2**, una corriente artificial en escalada; ningún animal entra en ella.
 * O13 (Berón 2026-12-16 21:07): su forma, **una esfera** como la nave (antes, un anillo de torbellinos y arriba la lámina
 * de la gran ola interna, «un cuadrado de burbujas»): `BARRERA_FONDO`, con `FENOMENOS_BARRERA`.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;

export const FENOMENOS_BORDE = {
  torbellinos: fact(
    "remolinos que llegan al fondo y levantan el sedimento (tormentas bentónicas)",
    "real",
    `Hollister y McCave 1984, «Sedimentation under deep-sea storms», Nature 309: 220–225 (corrientes de fondo de hasta ~0,4 m/s durante días, arrastradas por remolinos de arriba, que levantan nubes de sedimento); ${W("Nepheloid_layer")}; ${W("Eddy_(fluid_dynamics)")}`,
  ),
  olaGigante: fact(
    "olas internas de más de cien metros de alto",
    "real",
    `Alford et al. 2015, «The formation and fate of internal waves in the South China Sea», Nature 521: 65–69 (olas internas de hasta ~170 m); ${W("Internal_wave")}`,
  ),
  exagerado: fact(
    "su fuerza (hasta 80 m/s, más que cualquier marcha), el anillo de columnas y la ola fija sobre el sitio",
    "ficcion",
    "nuestro (Berón 2026-12-16: «fenómenos naturales exagerados para que hagan de verdaderos limitantes»)",
  ),
  artificial: fact(
    "la corriente es artificial: la protección del santuario 2, que crece en escalada para que quien se acerque se retire, sin que ningún animal entre en ella",
    "ficcion",
    "Berón 2026-12-16 17:37 (O7): «estás corrientes son artificiales y sirven como protección del sanctuary»; cómo se hace, nuestro (sin explicar aún)",
  ),
} as const;

/**
 * O13 (Berón 2026-12-16 21:07): la protección del 2 ya no es un anillo con techo (desde arriba se veía «un cuadrado de
 * burbujas»: la lámina de la gran ola) sino **una esfera**, como la nave: masas de agua turbia que chocan y se funden
 * (domain: `protecciones/domain/barrera-esferica.ts`). Lo que imita, real; la esfera y su fuerza, nuestras.
 */
export const FENOMENOS_BARRERA = {
  corrientes: fact(
    "corrientes de fondo de hasta ~0,4 m/s (tormentas bentónicas) y, en superficie, de ~2 m/s en las más rápidas (la corriente del Golfo)",
    "real",
    `Hollister y McCave 1984, Nature 309: 220–225; ${W("Gulf_Stream")} (hasta ~2,5 m/s)`,
  ),
  remolinos: fact(
    "remolinos de 1–10 km (submesoescala) a 100 km (mesoescala) que se encuentran en frentes, se funden y se separan",
    "real",
    `McWilliams 2016, «Submesoscale currents in the ocean», Proc. R. Soc. A 472: 20160117; Chelton, Schlax y Samelson 2011, «Global observations of nonlinear mesoscale eddies», Progress in Oceanography 91: 167–216; ${W("Ocean_front")}`,
  ),
  maelstrom: fact(
    "los remolinos de marea más fuertes: ~10 m/s (Saltstraumen, Moskstraumen)",
    "real",
    `${W("Saltstraumen")}; ${W("Moskstraumen")}`,
  ),
  turbidez: fact(
    "corrientes de turbidez: avalanchas de agua cargada de sedimento por el fondo, hasta ~19 m/s (Grand Banks 1929, que cortó los cables)",
    "real",
    `Heezen y Ewing 1952, «Turbidity currents and submarine slumps, and the 1929 Grand Banks earthquake», American Journal of Science 250: 849–873; ${W("Turbidity_current")}`,
  ),
  turbia: fact(
    "agua tan cargada de sedimento que no deja ver (capas nefeloides)",
    "real",
    W("Nepheloid_layer"),
  ),
  esfera: fact(
    "la esfera, sus tres capas (arrastra, expulsa, lanza) y su fuerza (15 m/s y 20 m/s al lanzar: la del maelstrom y la de la corriente de turbidez, en una pared que rodea el santuario)",
    "ficcion",
    "nuestro (Berón 2026-12-16 21:07: «unos límites como si estuviera en una esfera… una barrera de agua con la que se puede luchar pero quizás no vencer»)",
  ),
} as const;

/** Lo que ocupa el guardián en un día de su ronda: lo más lejos del centro y lo más alto (m). */
export function huecoGuardian(R: RondaDragon = rondaIchthyotitan(), alto: number = TALLA_ICHTHYOTITAN.alto): { radio: number; techo: number } {
  let radio = 0;
  let techo = 0;
  for (const q of puntosGuardian(R, alto)) {
    radio = Math.max(radio, Math.hypot(q.x - R.centro.x, q.z - R.centro.z) + q.r);
    techo = Math.max(techo, q.y + q.alto);
  }
  return { radio, techo };
}

/** Los puntos del guardián en su ronda (cada 5 s), con lo que su cuerpo ocupa alrededor de ellos (de lado y arriba). */
function puntosGuardian(R: RondaDragon, alto: number): { x: number; y: number; z: number; r: number; alto: number }[] {
  const out: { x: number; y: number; z: number; r: number; alto: number }[] = [];
  for (let t = 0; t < R.rondaS + R.descansoS; t += 5) {
    const e = estadoDragon(R, t);
    // The body's points carry its half width around them; the flippers' tips are points.
    puntosDragon(R, e).forEach((q, i) => out.push({ ...q, r: i < 13 ? R.ancho / 2 : 0, alto: i < 13 ? alto / 2 : 0 }));
  }
  return out;
}

/** Las medidas de la barrera (nuestro): agua tranquila hasta el guardián y un margen; luego las tres capas. */
export const BORDE_FONDO = {
  /** Agua tranquila más allá de lo que ocupa el guardián (m). */
  margen: 150,
  bandaAviso: 150,
  bandaEmpuje: 300,
  bandaLanza: 60,
  /** Menos que nadar despacio (0,9 m/s): se nota sin parar. */
  empujeAvisoMs: 0.6,
  /** Más que el crol a ×6 (12 m/s), menos que a ×9 (18 m/s): solo la última marcha llega a la capa que lanza. */
  empujeFuerteMs: 15,
  /** Como la corriente de turbidez de Grand Banks (~19 m/s). */
  lanzaMs: 20,
  celdas: 9,
  kappa: 5,
  periodoS: 120,
} as const;

/**
 * La esfera más pequeña centrada sobre el eje de la ronda que contiene todo el guardián (a cualquier hora), más el
 * margen: su centro baja o sube hasta que el radio es mínimo.
 */
export function esferaFondo(R: RondaDragon = rondaIchthyotitan(), alto: number = TALLA_ICHTHYOTITAN.alto): { cy: number; radio: number } {
  const pts = puntosGuardian(R, alto);
  let mejor = { cy: 0, radio: Infinity };
  for (let cy = -4000; cy <= 2000; cy += 25) {
    let r = 0;
    for (const q of pts) r = Math.max(r, Math.hypot(q.x - R.centro.x, q.y - cy, q.z - R.centro.z) + Math.max(q.r, q.alto));
    if (r < mejor.radio) mejor = { cy, radio: r };
  }
  return mejor;
}

function barrera(): BarreraEsferica {
  const R = rondaIchthyotitan();
  const e = esferaFondo(R);
  const B = BORDE_FONDO;
  return {
    centro: { x: R.centro.x, y: e.cy, z: R.centro.z },
    radioCalma: Math.ceil(e.radio + B.margen),
    bandaAviso: B.bandaAviso,
    bandaEmpuje: B.bandaEmpuje,
    bandaLanza: B.bandaLanza,
    empujeAvisoMs: B.empujeAvisoMs,
    empujeFuerteMs: B.empujeFuerteMs,
    lanzaMs: B.lanzaMs,
    celdas: B.celdas,
    kappa: B.kappa,
    periodoS: B.periodoS,
  };
}

/** O13: la barrera esférica del fondo, la protección del santuario 2. */
export const BARRERA_FONDO: BarreraEsferica = barrera();
