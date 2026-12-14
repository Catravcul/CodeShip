import { HOLLOW, NAVE, type HollowBuilder } from "./montana";
import { AGUJERO_NEGRO_POLO, AGUJERO_NEGRO_TALLA as AGUJERO_NEGRO, NACIMIENTO_EMBLEMA_S2 } from "./agujero-negro";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { CRIANZA_LIMULO, LIMULO, PRENATALES_LIMULO, adultoLimulo } from "../domain/limulo";

import { ANACONDA_JUEGO, BRAZOS_KRAKEN, NOCHE_KRAKEN, TALLA_KRAKEN, escalaKraken, krakenEnNave, LEYENDA_KRAKEN, type KrakenEnNave } from "../domain/kraken";

/**
 * THE 2'S EMBLEM AND PROTECTOR IN THE SHIP (D129, D130, T101; the kraken, D133, D134, T103; docs/design/emblemas-y-protectores.md): where the
 * horseshoe crab is born (the black hole's clean middle, T98) and where the kraken goes round, with their entries in the
 * Mapa. Nuestro (the places); their bodies, real (domain/limulo.ts, domain/kraken.ts).
 */

/**
 * Its places (ours), worked out once on first use (data/montana.ts imports this file while it is still loading, and the
 * black hole's place hangs from the sphere's, which hangs from montana.ts): the horseshoe crab's cradle (the middle of
 * the black hole and its clean ball, data/agujero-negro.ts); the kraken (domain/kraken.ts: the legend's, as long as the
 * anaconda) where it lies at its first heading, its back under the top hatch and its arms down the upper wall; and the
 * Mapa's lookouts: inside the black hole, by the cradle (one enters to see the birth), and under the kraken's belly,
 * over the Sun's bubbles, looking up. Checked in emblema-s2.test.ts.
 */
export interface LugaresS2 {
  readonly cuna: { readonly c: { readonly x: number; readonly y: number; readonly z: number }; readonly r: number };
  readonly esfera: { readonly x: number; readonly y: number; readonly z: number; readonly r: number };
  readonly escalaKraken: number;
  /** Its heading at the start (rad) and where it lies then. */
  readonly yawKraken: number;
  readonly kraken: KrakenEnNave;
  readonly miradorCuna: { readonly x: number; readonly y: number; readonly z: number };
  readonly miradorKraken: { readonly x: number; readonly y: number; readonly z: number };
}
/** The cradle's lookout (ours, T111): this far south of the egg and this high over it, m. */
export const MIRA_CUNA = { lejos: 7, alto: -1.5 } as const;
/** Its first heading (ours): its head to the north (+z), its sides (and the crab's way out) east and west. */
export const YAW_KRAKEN = Math.PI / 2;
let LUGARES: LugaresS2 | undefined;
export function lugaresS2(): LugaresS2 {
  if (LUGARES) return LUGARES;
  // The black hole's middle (data/centro-galactico.ts AGUJERO_NEGRO.centro: the sphere's lower pole; the test checks).
  const B = { x: HOLLOW.x, y: NAVE.waistY - AGUJERO_NEGRO_POLO.bajoCentro, z: HOLLOW.z };
  const esfera = { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r };
  LUGARES = {
    cuna: { c: B, r: NACIMIENTO_EMBLEMA_S2.radio },
    esfera,
    escalaKraken: escalaKraken(),
    yawKraken: YAW_KRAKEN,
    kraken: krakenEnNave(esfera, YAW_KRAKEN),
    // T111: close to the egg (1,55 m at ×776), a little above it, so it is seen big on a phone (before: 44 m away).
    miradorCuna: { x: B.x, y: B.y + MIRA_CUNA.alto, z: B.z - MIRA_CUNA.lejos },
    miradorKraken: { x: esfera.x, y: esfera.y + esfera.r - 695, z: esfera.z - 260 },
  };
  return LUGARES;
}

/** The points of the Mapa. */
export const EMBLEMA_S2_AREA = "entrenamiento:emblema-s2";
export const EMBLEMA_S2_POINT = `${EMBLEMA_S2_AREA}:mirador`;
export const KRAKEN_AREA = "entrenamiento:kraken";
export const KRAKEN_POINT = `${KRAKEN_AREA}:mirador`;

/** In the ship of the 2 (not on the clouds): the emblem's and the protector's entries in the Mapa, joined to `from`. */
export function buildEmblemaS2(b: Pick<HollowBuilder, "point" | "link" | "area">, from: string, nadando: (id: string, area: string) => void = () => {}): void {
  const S = lugaresS2();
  const B = S.cuna.c;
  const CUNA_S2 = S.cuna;
  const M = S.miradorCuna;
  b.point(EMBLEMA_S2_POINT, M.x, M.y, M.z);
  b.link(from, EMBLEMA_S2_POINT);
  // Swum to, through the ship's water (as the hall's places one flies from: no walk).
  nadando(EMBLEMA_S2_POINT, EMBLEMA_S2_AREA);
  const cria = CRIANZA_LIMULO.donde === "nave" ? "nada enseguida a su criadero, en el fondo de la nave, entre los troncos de los edificios, y allí crece muda a muda mientras cabe; luego se va a lo hondo por la compuerta de arriba, al fondo de la fosa, como los de verdad dejan sus aguas de cría" : "nada enseguida a la compuerta de arriba y al fondo de la fosa, donde crece";
  b.area({
    id: EMBLEMA_S2_AREA,
    island: "entrenamiento",
    label: "Emblema: el cangrejo herradura",
    desc:
      `El emblema del santuario 2, el cangrejo herradura (${LIMULO.latin}), se gesta dentro de Sagitario A*, el agujero negro transparente del polo de abajo, su vientre: se ven por su velo sus ${PRENATALES_LIMULO.length} fases antes de nacer, reales y a ×${ESCALA_EMBLEMA} como todos los emblemas (el cerdo del 1, la abeja del 3): el huevo verde de ~2 mm (1,6 m), su segmentación, el disco y la banda germinal, la primera muda embrionaria (se raja la cáscara verde), la cápsula transparente que se hincha y el embrión a punto de nacer. ` +
      `Al nacer, la larva «trilobites» (3,5 mm: 2,7 m) sale del agujero negro: ${cria}; de adulto mide ${Math.round(LIMULO.adulta * 100)} cm (${Math.round(adultoLimulo())} m). Dentro de la nave vive en su forma humana: duerme en la Residencia, come en el comedor y aprende en las áreas. ` +
      `Por qué concientizar: su sangre es ${LIMULO.sangre}; para sacarla se capturan unos ${Math.round(LIMULO.sangradosAlAno / 1000)} 000 al año y muere entre el ${Math.round(LIMULO.muerenMin * 100)} y el ${Math.round(LIMULO.muerenMax * 100)} % de los sangrados (ASMFC); y ${LIMULO.alternativa}.`,
    reality: "ficcion",
    centre: { x: B.x, y: B.y, z: B.z },
    half: { x: CUNA_S2.r, y: CUNA_S2.r, z: CUNA_S2.r },
    point: EMBLEMA_S2_POINT,
    floorY: M.y,
  });
  const K = S.miradorKraken;
  b.point(KRAKEN_POINT, K.x, K.y, K.z);
  b.link(from, KRAKEN_POINT);
  nadando(KRAKEN_POINT, KRAKEN_AREA);
  const T = TALLA_KRAKEN;
  const m = (x: number): string => Math.round(x).toLocaleString("es-ES");
  b.area({
    id: KRAKEN_AREA,
    island: "entrenamiento",
    label: "Protector: el kraken",
    desc:
      `El protector del santuario 2, el kraken de la leyenda noruega (ficción), como lo escribió Pontoppidan en 1752–53: un lomo como una isla de milla y media de contorno, con peñas y algas, y brazos que se alzan como los mástiles de un barco mediano; ${LEYENDA_KRAKEN.bajio}; ${LEYENDA_KRAKEN.remolino}. ` +
      `Tan grande como la anaconda del 1: lomo de ${m(T.lomo.largo)} × ${m(T.lomo.ancho)} m y ${BRAZOS_KRAKEN} brazos de ${m(T.brazo.largo)} m, ${m(T.total)} m de lomo y brazo como ella (${m(ANACONDA_JUEGO.largo)} m) y ${m(T.brazo.grosor)} m de grueso. ` +
      `Vive en la mitad de arriba de la nave, con el lomo contra el techo bajo la compuerta de arriba (la única salida de la cuna) y los brazos por la pared, por encima de los pisos, el Sol y los planetas. Guarda la cuna: mientras se gesta un cangrejo herradura en el agujero negro, quieto, mirando; cuando uno ya crecido se va a lo hondo le deja pasar entre dos brazos y por encima de su lomo; con la cuna sin huevo gira despacio alrededor de la compuerta de día y de noche (de ${NOCHE_KRAKEN.desde} a ${NOCHE_KRAKEN.hasta} h) espera quieto como un bajío.`,
    reality: "ficcion",
    // Under its belly, among its arms (a box under the roof: layout.test.ts).
    centre: { x: S.esfera.x, y: S.esfera.y + S.esfera.r - 485, z: S.esfera.z },
    half: { x: 450, y: 250, z: 450 },
    point: KRAKEN_POINT,
    floorY: K.y,
  });
}

