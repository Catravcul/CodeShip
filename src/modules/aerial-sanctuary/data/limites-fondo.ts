import { fact } from "./sources";
import { TALLA_ICHTHYOTITAN, rondaIchthyotitan } from "./ichthyotitan";
import { estadoDragon, puntosDragon, type RondaDragon } from "../domain/dragon";
import type { LimiteNatural } from "../domain/limites-fondo";
import type { CapaOla } from "../domain/olas-internas";

/**
 * LOS LÍMITES NATURALES DEL FONDO (Berón 2026-12-16 13:31; domain/limites-fondo.ts): hasta dónde se nada en el fondo de
 * la fosa, sin pared ni corte seco. El sitio es un círculo que contiene **todo el guardián** en su ronda (la cabeza, la
 * cola y las aletas, a cualquier hora: «me ha dado la impresión de que el guardián estaba fuera del área permitida y por
 * eso no me puedo acercar a tocarlo»): se calcula de su ronda, así que si la ronda se abre, el sitio también.
 *
 * - De lado, **la tormenta del fondo**: un anillo de torbellinos que levantan el sedimento y encienden el plancton;
 *   su corriente la devuelve hacia dentro y la arrastra de lado.
 * - Arriba, **la gran ola interna**: una lámina de agua más densa que la baja.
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
} as const;

/** Lo que ocupa el guardián en un día de su ronda: lo más lejos del centro y lo más alto (m). */
export function huecoGuardian(R: RondaDragon = rondaIchthyotitan(), alto: number = TALLA_ICHTHYOTITAN.alto): { radio: number; techo: number } {
  let radio = 0;
  let techo = 0;
  for (let t = 0; t < R.rondaS + R.descansoS; t += 5) {
    const e = estadoDragon(R, t);
    puntosDragon(R, e).forEach((q, i) => {
      // The body's points carry its half width around them; the flippers' tips are points.
      const media = i < 13 ? R.ancho / 2 : 0;
      radio = Math.max(radio, Math.hypot(q.x - R.centro.x, q.z - R.centro.z) + media);
      techo = Math.max(techo, q.y + (i < 13 ? alto / 2 : 0));
    });
  }
  return { radio, techo };
}

/** Las medidas del borde (nuestro): agua tranquila hasta el guardián y un margen; luego las bandas. */
export const BORDE_FONDO = {
  /** Agua tranquila más allá de lo que ocupa el guardián (m). */
  margen: 150,
  bandaLateral: 350,
  bandaTecho: 200,
  empujeTopeMs: 80,
  giro: 0.6,
  pasoTorbellino: 110,
  anchoTorbellino: 28,
} as const;

function limites(): LimiteNatural {
  const R = rondaIchthyotitan();
  const h = huecoGuardian(R);
  const B = BORDE_FONDO;
  return {
    centro: R.centro,
    radioCalma: Math.ceil(h.radio + B.margen),
    bandaLateral: B.bandaLateral,
    techoCalma: Math.ceil(h.techo + B.margen),
    bandaTecho: B.bandaTecho,
    empujeTopeMs: B.empujeTopeMs,
    giro: B.giro,
    pasoTorbellino: B.pasoTorbellino,
    anchoTorbellino: B.anchoTorbellino,
  };
}

export const LIMITES_FONDO: LimiteNatural = limites();

/** La gran ola interna que se ve arriba (una lámina como las de domain/olas-internas.ts), al empezar su banda. */
export const OLA_TECHO: CapaOla = {
  id: "ola-gigante",
  nombre: "La gran ola interna",
  alturaM: LIMITES_FONDO.techoCalma + 40,
  amplitudM: 30,
  periodoS: 140,
  longitudM: 700,
  rumbo: 0.7,
  reality: "ficcion",
  source: `${FENOMENOS_BORDE.olaGigante.source}; su sitio y su fuerza, ${FENOMENOS_BORDE.exagerado.source}`,
};
