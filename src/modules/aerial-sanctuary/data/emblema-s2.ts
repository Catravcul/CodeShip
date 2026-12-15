import { HOLLOW, NAVE, type HollowBuilder } from "./montana";
import { AGUJERO_NEGRO_POLO, AGUJERO_NEGRO_TALLA as AGUJERO_NEGRO, NACIMIENTO_EMBLEMA_S2 } from "./agujero-negro";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { franjaLibre } from "@modules/fauna/domain/guardia";
import { JORNADA_MAESTRO } from "./maestros";
import { CRIANZA_LIMULO, LIMULO, PRENATALES_LIMULO, adultoLimulo } from "../domain/limulo";

import type { CriaderoLimulo } from "./criadero-limulo";
import { ANACONDA_JUEGO, BRAZOS_KRAKEN, CORAZONES_KRAKEN, MENTE_PULPO, NOCHE_KRAKEN, TALLA_KRAKEN, escalaKraken, LEYENDA_KRAKEN } from "../domain/kraken";

/**
 * THE 2'S EMBLEM AND PROTECTOR IN THE SHIP (D129, D130, T101; the kraken, D133, D134, T103; docs/design/emblemas-y-protectores.md): where the
 * horseshoe crab is born (the black hole's clean middle, T98) and where the kraken goes round, with their entries in the
 * Mapa. Nuestro (the places); their bodies, real (domain/limulo.ts, domain/kraken.ts).
 */

/**
 * Its places (ours), worked out once on first use (data/montana.ts imports this file while it is still loading, and the
 * black hole's place hangs from the sphere's, which hangs from montana.ts): the horseshoe crab's cradle (the middle of
 * the black hole and its clean ball, data/agujero-negro.ts); the kraken's scale (domain/kraken.ts: a giant octopus as
 * long as the anaconda; its round through the whole ship, D166, is data/ronda-kraken.ts); and the Mapa's lookouts:
 * inside the black hole, by the cradle (one enters to see the birth), and on the axis, high over the Sun's bubbles,
 * where its round is seen go by. Checked in emblema-s2.test.ts.
 */
export interface LugaresS2 {
  readonly cuna: { readonly c: { readonly x: number; readonly y: number; readonly z: number }; readonly r: number };
  readonly esfera: { readonly x: number; readonly y: number; readonly z: number; readonly r: number };
  readonly escalaKraken: number;
  readonly miradorCuna: { readonly x: number; readonly y: number; readonly z: number };
  readonly miradorKraken: { readonly x: number; readonly y: number; readonly z: number };
}
/** The cradle's lookout (ours, T111): this far south of the egg and this high over it, m. */
export const MIRA_CUNA = { lejos: 7, alto: -1.5 } as const;
/** The kraken's lookout (ours, T115): on the axis, this far under the top. */
export const MIRA_KRAKEN = { bajoTecho: 2050 } as const;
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
    // T111: close to the egg (1,55 m at ×776), a little above it, so it is seen big on a phone (before: 44 m away).
    miradorCuna: { x: B.x, y: B.y + MIRA_CUNA.alto, z: B.z - MIRA_CUNA.lejos },
    // T115: on the axis, high over the planets (D166: its round never comes into the axis' column).
    miradorKraken: { x: esfera.x, y: esfera.y + esfera.r - MIRA_KRAKEN.bajoTecho, z: esfera.z },
  };
  return LUGARES;
}

/** The points of the Mapa. */
export const EMBLEMA_S2_AREA = "entrenamiento:emblema-s2";
export const EMBLEMA_S2_POINT = `${EMBLEMA_S2_AREA}:mirador`;
export const KRAKEN_AREA = "entrenamiento:kraken";
export const KRAKEN_POINT = `${KRAKEN_AREA}:mirador`;
/** T120 (D158): the horseshoe crab's nursery (data/criadero-limulo.ts), with its lookout. */
export const CRIADERO_LIMULO_AREA = "entrenamiento:criadero-limulo";
export const CRIADERO_LIMULO_POINT = `${CRIADERO_LIMULO_AREA}:mirador`;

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
      `Al nacer, la larva «trilobites» (3,5 mm: 2,7 m) sale del agujero negro: ${cria}; de adulto mide ${Math.round(LIMULO.adulta * 100)} cm (${Math.round(adultoLimulo())} m). Dentro de la nave vive en su forma humana: duerme en la Residencia, come en el comedor y aprende en las áreas; en su tiempo libre (de 20 a 21:30 h), en su cuerpo de cangrejo adulto, hace la ronda con el kraken en su estela, de aprendiz (D172). ` +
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
      `El protector del santuario 2, el kraken: un pulpo gigante (ficción) de ${BRAZOS_KRAKEN} brazos, piel gris azulada y rugosa y ojos ámbar que brillan, con una cabeza enorme, porque lo que más resalta de él es su intelecto; sin boca ni pico: sus brazos, anchos y largos, cubren toda la base de su cabeza (D164). Lo real del pulpo: ~${Math.round(MENTE_PULPO.neuronas / 1e6)} millones de neuronas, dos tercios en los brazos (cada uno tantea por su cuenta); ${MENTE_PULPO.cerebro}; ${MENTE_PULPO.aprende}; ${MENTE_PULPO.herramientas}. Sus cerebros y corazones se ven: en cada brazo el cordón nervioso con un ganglio por ventosa, y en el manto sus ${CORAZONES_KRAKEN.branquiales.value + CORAZONES_KRAKEN.sistemico.value} corazones (dos branquiales y uno sistémico; ninguno en los brazos), latiendo; brillan a través de la piel (eso es nuestro). Sus brazos son un hidrostato muscular, todo músculo: fibras longitudinales, transversales y oblicuas. Su historia es la de la leyenda noruega (Pontoppidan, 1752–53): ${LEYENDA_KRAKEN.bajio}. ` +
      `Tan grande como la anaconda del 1: manto de ${m(T.manto.largo)} × ${m(T.manto.ancho)} m, cabeza de ${m(T.cabeza.ancho)} m de ancho con ojos de ${m(T.ojo)} m y brazos de ${m(T.brazo.largo)} m y ${m(T.brazo.grosor)} m de grueso en su raíz: ${m(T.total)} m de punta a punta, como ella (${m(ANACONDA_JUEGO.largo)} m). ` +
      `Hace guardia por toda la nave (D166): nada su ronda de cara, con los brazos juntos por delante y el manto detrás, por el plano de los planetas, junto a cada burbuja de pisos, el Sol, las compuertas y el agujero negro (la cuna del emblema), sin atravesar nada ni cruzar el eje, por donde sube el cangrejo herradura al irse (entonces se para y le deja pasar). De día nada a ~30 m/s con un chorro del sifón a ratos; de noche (de ${NOCHE_KRAKEN.desde} a ${NOCHE_KRAKEN.hasta} h) acecha quieto donde está, oscuro y erizado, salvo mientras lleva a su aprendiz, el cangrejo herradura adulto, en su tiempo libre (D172): entonces sigue su ronda con él detrás.`,
    reality: "ficcion",
    // Under the top of the dome it clings to (a box under the roof: layout.test.ts).
    centre: { x: S.esfera.x, y: S.esfera.y + S.esfera.r - 485, z: S.esfera.z },
    half: { x: 450, y: 250, z: 450 },
    point: KRAKEN_POINT,
    floorY: K.y,
  });
}

/** The nursery's lookout (ours, T120): this many times its radius off the wall, along its «up», so the crab is seen whole. */
export const MIRA_CRIADERO = { lejos: 2.4 } as const;
/**
 * T120 (D158): the horseshoe crab's nursery in the Mapa (Berón: the maps tied to what is built; ligado-s23.ts
 * PROTAGONISTAS asks for it). Built after the hollow (data/layout.ts): the nursery hangs from the floors' bubbles and the
 * trunks (data/criadero-limulo.ts, which cannot be imported by montana.ts). Joined to `from`, swum to.
 */
export function buildCriaderoLimulo(b: Pick<HollowBuilder, "point" | "link" | "area">, cr: CriaderoLimulo, from: string, nadando: (id: string, area: string) => void = () => {}): void {
  const k = cr.r * MIRA_CRIADERO.lejos;
  const M = { x: cr.suelo.x + cr.arriba.x * k, y: cr.suelo.y + cr.arriba.y * k, z: cr.suelo.z + cr.arriba.z * k };
  b.point(CRIADERO_LIMULO_POINT, M.x, M.y, M.z);
  b.link(from, CRIADERO_LIMULO_POINT);
  nadando(CRIADERO_LIMULO_POINT, CRIADERO_LIMULO_AREA);
  b.area({
    id: CRIADERO_LIMULO_AREA,
    island: "entrenamiento",
    label: "Criadero del cangrejo herradura",
    desc: `Donde crece el emblema del 2 al nacer (T111): en la pared de abajo de la nave, lejos de los pisos, los troncos, el Sol y los planetas, como los jóvenes de verdad viven en el fondo de las aguas someras junto a su playa. Sale del agujero negro como larva «trilobites» y aquí crece muda a muda hasta ${Math.round(adultoLimulo())} m; de adulto se va a lo hondo nadando por un camino libre (rodea los pisos, el Sol y los planetas y sube por el eje, donde el kraken le deja paso) hasta la compuerta de arriba, al fondo de la fosa`,
    reality: "ficcion",
    centre: { x: cr.c.x, y: cr.c.y, z: cr.c.z },
    half: { x: cr.r, y: cr.r, z: cr.r },
    point: CRIADERO_LIMULO_POINT,
    floorY: M.y,
  });
}

/** D172 (J3): the adult emblem's free time, when it swims the kraken's round in its wake (from its jornada). */
export const LIBRE_APRENDIZ_S2 = franjaLibre(JORNADA_MAESTRO, "libre");
