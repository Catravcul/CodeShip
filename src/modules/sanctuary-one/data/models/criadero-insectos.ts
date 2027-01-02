import { C, COL, m, pz, rep, type ModelDef, type Part } from "./kit";
import { pen } from "./servicios";

/**
 * THE CRÍA FLOOR ADAPTED TO THE GIANT INSECTS (sanctuary 3; Berón 2026-11-28: «solo deberíamos tener el de sanctuary1
 * pero con sus contenidos cambiado/adaptado para los insectos gigantes… los atraerán con algún tipo de concentrado que
 * les guste, quizás néctar? O miel? Entonces a los insectos que llegan les tratan de educar»). Sanctuary 1's cría floor
 * (floors/servicios.ts `cria`) is the same plan; sanctuary 3 swaps each piece for its counterpart here
 * (aerial-sanctuary/data/criadero.ts `CRIADERO_SWAPS`): the pens keep their place and size, with the bait each kind
 * comes to instead of the cubs' den, pool or crèche. The baits are real (beekeepers' sugar syrup and pollen patties,
 * the fermenting fruit of fly traps, honey for ants and wasps); the giants that come are drawn ×400 (data/bioma.ts
 * INSECT_SCALE: the sizes below are its numbers, held together by criadero.test.ts).
 */
const { steel, white, wood } = COL;
const AMBER = 0xd89a2a;
const SYRUP = 0xe8d8a0;
const W = (page: string) => `https://en.wikipedia.org/wiki/${page}`;

/** A feeder tray on legs (a shallow dish of the bait at 0,8 m), at (x, z) of its pen. */
const tray = (x: number, z: number, bait: number): Part[] => [C(x, 0.4, z, 0.08, 0.8, 0.08, steel), C(x, 0.82, z, 1.4, 0.06, 0.9, steel), C(x, 0.86, z, 1.3, 0.03, 0.8, bait)];

export const CRIADERO_INSECTOS_MODELS: readonly ModelDef[] = [
  pz("criadero-recinto-fruta", "mueble", "criadero-insectos", "Recinto de la fruta que fermenta (atrae a las moscas de la fruta)", 0xd9c27a, [...pen(7, 6, 0xd9c27a, false), ...rep(3, (i) => tray(-2 + i * 2, -1.6, i === 1 ? 0x8a4a2a : 0xc8a040))], "real", `${W("Drosophila_melanogaster")} (comen las levaduras de la fruta que fermenta; las trampas de moscas llevan fruta madura o vinagre)`),
  pz("criadero-recinto-nectar", "mueble", "criadero-insectos", "Recinto del néctar: jarabe de azúcar", 0xf2f5f7, [...pen(7, 6, 0xf2f5f7, false), ...tray(-1.8, -1.6, SYRUP), ...tray(0.4, -1.6, SYRUP), ...tray(2.4, -1.6, SYRUP)], "real", `${W("Beekeeping")} (en tiempos de escasez se alimenta a las abejas con jarabe de azúcar, 1:1 en primavera); ${W("Housefly")} (lame líquidos azucarados)`),
  pz("criadero-recinto-polen", "mueble", "criadero-insectos", "Recinto del polen y colmena de observación (tortas de polen para mariquitas y abejas)", 0xf2f5f7, [...pen(7, 6, 0xf2f5f7, false), ...rep(3, (k) => [C(-2.2 + k * 1.4, 0.55, -1.8, 1, 0.08, 1, 0xe0b040), C(-2.2 + k * 1.4, 0.25, -1.8, 0.1, 0.5, 0.1, steel)]), C(2.4, 0.9, -2.2, 1.2, 1.8, 0.5, wood), C(2.4, 1.1, -1.94, 1, 1.2, 0.02, 0xbfd8e0)], "real", `${W("Coccinella_septempunctata")} (sin pulgones comen polen); ${W("Beekeeping")} (tortas de polen o de sustituto)`),
  pz("criadero-recinto-educacion", "mueble", "criadero-insectos", "Recinto de la educación: tarjetas de colores con su premio de azúcar", 0xd9c27a, [...pen(6, 6, 0xd9c27a, true), ...rep(3, (i) => [C(-1.6 + i * 1.6, 0.6, -2.4, 0.06, 1.2, 0.06, steel), C(-1.6 + i * 1.6, 1.2, -2.4, 0.9, 0.9, 0.04, [0x2a5ab0, 0xd8c020, 0xb03a2a][i]!)]), ...tray(0, 0.6, SYRUP)], "real", "von Frisch 1914–1967: enseñó a las abejas a volver a una tarjeta azul premiándolas con agua azucarada (aprenden colores y olores por asociación); Bitterman et al. 1983, J. Comp. Psychol. 97: 107–119 (condicionamiento clásico de la extensión de la trompa)"),
  pz("criadero-cocina-concentrado", "maquina", "criadero-insectos", "Cocina del concentrado: jarabe de azúcar, miel diluida y fruta que fermenta", steel, [C(0, 0.43, 0, 3.2, 0.86, 0.7, 0xd8dade), C(0, 0.88, 0, 3.2, 0.04, 0.72, steel), ...rep(5, (i) => [C(-1.2 + i * 0.5, 1.05, 0, 0.18, 0.3, 0.18, i % 2 ? AMBER : SYRUP)]), C(-2.3, 1, 0, 0.8, 2, 0.7, 0xe8eaec), C(2.4, 0.45, 0, 1, 0.9, 0.7, steel)], "real", `${W("Beekeeping")} (el jarabe: azúcar disuelto en agua tibia, 1:1 o 2:1); ${W("Honey")}`),
  pz("criadero-pizarra", "mueble", "criadero-insectos", "Pizarra de las llegadas y de la educación", 0x334d40, [C(0, 1.3, 0, 2.4, 1.1, 0.05), C(-1.1, 0.6, 0, 0.06, 1.2, 0.06, wood), C(1.1, 0.6, 0, 0.06, 1.2, 0.06, wood), C(0, 1.3, 0.03, 2.2, 0.9, 0.01, white)], "real", "el censo de la nave (data/campus-fixtures.ts CENSUS_BOARD)"),
  // The giants that come to the baits, ×400 (data/bioma.ts: size × INSECT_SCALE; x across the wings, y up, z long).
  m("drosophila", "animal", "criadero-insectos", "Mosca de la fruta gigante (1 m)", 2.2, 0.48, 1, 0xb08a50, "insecto", "ficcion", "data/bioma.ts: Drosophila melanogaster ×400"),
  m("mosca", "animal", "criadero-insectos", "Mosca común gigante (2,8 m)", 5.2, 1, 2.8, 0x4a4a48, "insecto", "ficcion", "data/bioma.ts: Musca domestica ×400"),
  m("mariquita", "animal", "criadero-insectos", "Mariquita gigante (2,8 m)", 4.4, 1.6, 2.8, 0xd02a20, "insecto", "ficcion", "data/bioma.ts: Coccinella septempunctata ×400"),
  m("abeja", "animal", "criadero-insectos", "Abeja asiática gigante (4,4 m)", 7.6, 1.6, 4.4, 0x5a3e20, "insecto", "ficcion", "data/bioma.ts: Apis cerana ×400"),
];
