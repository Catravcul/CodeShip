import { HOLLOW, NAVE, type HollowBuilder } from "./montana";
import { AGUJERO_NEGRO_POLO, AGUJERO_NEGRO_TALLA as AGUJERO_NEGRO, NACIMIENTO_EMBLEMA_S2 } from "./agujero-negro";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { LIMULO, adultoLimulo, etapasEnCuna } from "../domain/limulo";
import { KRAKEN_REAL, NOCHE_KRAKEN, escalaKraken, type Ronda } from "../domain/kraken";

/**
 * THE 2'S EMBLEM AND PROTECTOR IN THE SHIP (D129, D130, T101; docs/design/emblemas-y-protectores.md): where the
 * horseshoe crab is born (the black hole's clean middle, T98) and where the kraken goes round, with their entries in the
 * Mapa. Nuestro (the places); their bodies, real (domain/limulo.ts, domain/kraken.ts).
 */

/**
 * Its places (ours), worked out once on first use (data/montana.ts imports this file while it is still loading, and the
 * black hole's place hangs from the sphere's, which hangs from montana.ts): the horseshoe crab's cradle (the middle of
 * the black hole and its clean ball, data/agujero-negro.ts); the kraken's scale (ficción: its crown of arms as wide as
 * the black hole's shadow, ~×90) and sizes; its rings: round the cradle, out of the black hole's reach by half its crown
 * and more; round the ship, wide, in the lower half (under the floors' spheres, clear of the solar system); where it
 * waits by night, against the lower wall; and the Mapa's lookouts: inside the black hole, by the cradle (one enters to
 * see the birth), and over the kraken's ring. Checked in emblema-s2.test.ts.
 */
export interface LugaresS2 {
  readonly cuna: { readonly c: { readonly x: number; readonly y: number; readonly z: number }; readonly r: number };
  readonly escalaKraken: number;
  readonly kraken: { readonly manto: number; readonly total: number; readonly ojo: number; readonly corona: number };
  readonly rondaCuna: Ronda;
  readonly rondaNave: Ronda;
  readonly acecho: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number };
  readonly miradorCuna: { readonly x: number; readonly y: number; readonly z: number };
  readonly miradorKraken: { readonly x: number; readonly y: number; readonly z: number };
}
let LUGARES: LugaresS2 | undefined;
export function lugaresS2(): LugaresS2 {
  if (LUGARES) return LUGARES;
  // The black hole's middle (data/centro-galactico.ts AGUJERO_NEGRO.centro: the sphere's lower pole; the test checks).
  const B = { x: HOLLOW.x, y: NAVE.waistY - AGUJERO_NEGRO_POLO.bajoCentro, z: HOLLOW.z };
  const escala = escalaKraken(AGUJERO_NEGRO.sombra);
  const kraken = { manto: KRAKEN_REAL.manto * escala, total: KRAKEN_REAL.total * escala, ojo: KRAKEN_REAL.ojo * escala, corona: 2 * AGUJERO_NEGRO.sombra };
  const rondaCuna: Ronda = { c: { x: B.x, y: B.y + 30, z: B.z }, r: AGUJERO_NEGRO.alcance + kraken.corona / 2 + 30 };
  LUGARES = {
    cuna: { c: B, r: NACIMIENTO_EMBLEMA_S2.radio },
    escalaKraken: escala,
    kraken,
    rondaCuna,
    rondaNave: { c: { x: B.x, y: B.y + 300, z: B.z }, r: 640 },
    acecho: { x: B.x + 430, y: B.y + 140, z: B.z + 120, yaw: Math.PI / 2 },
    miradorCuna: { x: B.x, y: B.y + 12, z: B.z - 0.55 * NACIMIENTO_EMBLEMA_S2.radio },
    miradorKraken: { x: B.x, y: B.y + 150, z: B.z - rondaCuna.r - 150 },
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
  const fases = etapasEnCuna(CUNA_S2.r);
  const ultima = fases[fases.length - 1]!;
  b.area({
    id: EMBLEMA_S2_AREA,
    island: "entrenamiento",
    label: "Emblema: el cangrejo herradura",
    desc:
      `El emblema del santuario 2, el cangrejo herradura (${LIMULO.latin}), nace dentro de Sagitario A*, el agujero negro transparente del polo de abajo: se ve por su velo el huevo verde, el embrión en su cápsula, la larva «trilobites» y sus mudas, cada una ~33 % más grande, a ×${ESCALA_EMBLEMA} como todos los emblemas (el cerdo del 1, la abeja del 3). ` +
      `Cuando ya no cabe (a la muda ${ultima.muda}, ${Math.round(ultima.real * 100)} cm de verdad) sale a la compuerta de arriba y al fondo de la fosa, donde crece hasta adulto (${Math.round(LIMULO.adulta * 100)} cm: ${Math.round(adultoLimulo())} m); dentro de la nave vive en su forma humana: duerme en la Residencia, come en el comedor y aprende en las áreas. ` +
      `Por qué concientizar: su sangre es ${LIMULO.sangre}; para sacarla se capturan unos ${Math.round(LIMULO.sangradosAlAno / 1000)} 000 al año y muere entre el ${Math.round(LIMULO.muerenMin * 100)} y el ${Math.round(LIMULO.muerenMax * 100)} % de los sangrados (ASMFC); y ${LIMULO.alternativa}.`,
    reality: "ficcion",
    centre: { x: B.x, y: B.y, z: B.z },
    half: { x: CUNA_S2.r, y: CUNA_S2.r, z: CUNA_S2.r },
    point: EMBLEMA_S2_POINT,
    floorY: M.y,
  });
  const K = S.miradorKraken;
  const RONDA_CUNA = S.rondaCuna;
  const ESCALA_KRAKEN = S.escalaKraken;
  b.point(KRAKEN_POINT, K.x, K.y, K.z);
  b.link(from, KRAKEN_POINT);
  nadando(KRAKEN_POINT, KRAKEN_AREA);
  const T = S.kraken;
  b.area({
    id: KRAKEN_AREA,
    island: "entrenamiento",
    label: "Protector: el kraken",
    desc:
      `El protector del santuario 2, el kraken: criatura de las sagas nórdicas (ficción) con el cuerpo del calamar colosal real (${KRAKEN_REAL.latin}, del océano Austral): el invertebrado más pesado (${KRAKEN_REAL.masa} kg), manto de ${KRAKEN_REAL.manto} m y ~${KRAKEN_REAL.total} m en total, los ojos más grandes del reino animal (${Math.round(KRAKEN_REAL.ojo * 100)}–30 cm) y ${KRAKEN_REAL.ganchos}. ` +
      `Aquí, a la escala de la cuna del emblema (su corona de brazos tan ancha como la sombra del agujero negro, ×${Math.round(ESCALA_KRAKEN)}): ${Math.round(T.total)} m, ojos de ${Math.round(T.ojo)} m. Guarda la cuna: mientras crece un cangrejo herradura ronda despacio el agujero negro sin entrar (como la anaconda del 1 con el globo); con la cuna vacía, ronda el agua de la nave de día y de noche (de ${NOCHE_KRAKEN.desde} a ${NOCHE_KRAKEN.hasta} h) espera al acecho contra la pared de abajo, como caza el calamar colosal.`,
    reality: "ficcion",
    centre: { x: RONDA_CUNA.c.x, y: RONDA_CUNA.c.y, z: RONDA_CUNA.c.z },
    half: { x: RONDA_CUNA.r, y: 60, z: RONDA_CUNA.r },
    point: KRAKEN_POINT,
    floorY: K.y,
  });
}
