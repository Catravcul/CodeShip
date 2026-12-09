/**
 * THE GIANT BEE AS A MEMBER OF SANCTUARY 3 (Berón 2026-12-07: «la abeja gigante debe seguir la lógica del pulpo… que
 * luego sea miembro del santuario, entrenado para realizar tareas adecuadas a su tamaño»). Born in her cell under the
 * pyramid's apex (domain/abeja.ts), she flies down to her perch on the island and lives on as the octopus of sanctuary 1
 * (sanctuary-one/domain/pulpo-miembro.ts): what they share is fauna/domain/miembro-animal.ts. Pure.
 *
 * Her life, real (a worker of Apis; A. cerana's as A. mellifera's: Oldroyd y Wongsiri 2006, Asian Honey Bees): her
 * tasks change with her age, «age polyethism» (Seeley 1982, Behav. Ecol. Sociobiol. 11: 287–293; Winston 1987, The
 * Biology of the Honey Bee, cap. 6): she cleans cells the first days, then nurses the brood with the jelly of her
 * glands, then builds comb and stores food (her wax glands), guards the entrance and, from about three weeks, forages
 * outside until she dies. A summer worker lives ~5–6 weeks; a winter worker, which does not forage, up to ~140 days or
 * more (Winston 1987, cap. 6). A member, she takes the long end (as the octopus does). A day of the sanctuary
 * is a day of her life. She does not grow: an insect has its adult size from its last moult (real).
 *
 * Her human intelligence is ficción, as the octopus's; her lessons, data/abeja-lecciones.ts.
 */
import { posaderoEnPrisma, posaderoEnTronco, type PosaderoVertical } from "@modules/fauna/domain/posadero";
import { etapaEn, tamanoEn, tramoMiembro, turnoEn, vivoEn, type EtapaVida, type MiembroAnimal, type Tramo } from "@modules/fauna/domain/miembro-animal";

export type AbejaMiembro = MiembroAnimal;
export { aprender, sabeTodo, siguienteLeccion } from "@modules/fauna/domain/miembro-animal";

/** Her stages by age in days (Seeley 1982; Winston 1987, cap. 6; the days, aproximados: they shift with the colony's needs). */
export const ETAPAS_ABEJA: readonly EtapaVida[] = [
  { desde: 0, label: "Recién nacida (limpia celdas; su cutícula aún blanda)" },
  { desde: 3, label: "Nodriza (alimenta a las crías con la jalea de sus glándulas)" },
  { desde: 12, label: "Constructora (hace panal con la cera de sus glándulas y guarda la comida)" },
  { desde: 18, label: "Guardiana (vigila la entrada)" },
  { desde: 21, label: "Pecoreadora (sale a por néctar, polen y agua)" },
];
/** Days she lives: a winter worker's, the long end (Winston 1987: up to ~140 days). */
export const VIDA_ABEJA = 140;

export const etapaAbeja = (a: AbejaMiembro, ahora: number): EtapaVida => etapaEn(ETAPAS_ABEJA, a, ahora);
/** Her size as a share of her size at birth: always 1 (no insect grows after its last moult). */
export const tamanoAbeja = (a: AbejaMiembro, ahora: number): number => tamanoEn(a, ahora, 1, 0);
export const vivaAbeja = (a: AbejaMiembro, ahora: number): boolean => vivoEn(a, ahora, VIDA_ABEJA);

export type TareaAbeja = "dormir" | "aprender" | "vigilar" | "polinizar" | "comer" | "cargar" | "bailar";
export type TramoAbeja = Tramo<TareaAbeja>;

/**
 * While she learns, a young bee's day (supuesto): she sleeps on the wall of her wax cell at the pyramid's middle (bees
 * sleep still, the antennae down, mostly at night: Kaiser 1988, J. Comp. Physiol. A 163: 565–584; on the comb, hanging
 * along the vertical: Klein et al. 2014, PLoS ONE 9: e102316) and learns clinging to the trunk of a colossal tree,
 * head up (T38, D20: never on the ground; fauna/domain/posadero.ts).
 */
export const DIA_CRIA_ABEJA: readonly TramoAbeja[] = [
  { desde: 0, que: "dormir", label: "Duerme agarrada a la pared de su celda de cera, en el centro de la pirámide" },
  { desde: 8, que: "aprender", label: "Aprende y juega agarrada al tronco de un árbol colosal" },
  { desde: 20, que: "dormir", label: "Duerme agarrada a la pared de su celda de cera, en el centro de la pirámide" },
];

/**
 * Once she knows all, her own jornada: the tasks of a worker at her size (Berón 2026-12-07: «tareas adecuadas a su
 * tamaño»; the hours, supuesto). She pollinates the colossal trees' flowers, too high for anyone else; carries loads
 * as a worker carries nectar and pollen; guards and warns; dances to tell the giant insects where the flowers are.
 */
export const JORNADA_ABEJA: readonly TramoAbeja[] = [
  { desde: 0, que: "dormir", label: "Duerme agarrada a la pared de su celda de cera, en el centro de la pirámide" },
  { desde: 6, que: "vigilar", label: "Vigila la nave: vuela en círculos bajo el techo" },
  { desde: 8, que: "polinizar", label: "Poliniza las glicinias de los árboles colosales, árbol a árbol" },
  { desde: 12, que: "comer", label: "Descansa agarrada al tronco de un árbol colosal y lame la mielada de su corteza" },
  { desde: 13, que: "cargar", label: "Lleva cargas entre los árboles colosales y las bocas de los túneles" },
  { desde: 17, que: "bailar", label: "Baila en el tronco de un árbol colosal: dice a los insectos dónde hay flores" },
  { desde: 18, que: "vigilar", label: "Vigila la nave" },
  { desde: 20, que: "dormir", label: "Duerme agarrada a la pared de su celda de cera, en el centro de la pirámide" },
];

/**
 * WHERE EACH TASK HAPPENS (T38, D20: «era muy raro verla en tierra firme, parece un fallo de comportamiento»). A honey
 * bee does not rest on the ground: she lives on the comb, which hangs vertical, and outside clings to branches and
 * trunks (fauna/domain/posadero.ts REPOSO). Here: asleep on her cell's wall (wax, as the comb); resting, learning,
 * eating and dancing on a colossal tree's trunk, head up; the rest, flying. Where exactly on which trunk is the
 * scene's (T37 and T25 will place her on the new trees and the comb: `PosaderoVertical`).
 */
export type DondeAbeja = "panal" | "tronco" | "aire" | "suelo";
export const SITIO_ABEJA: Readonly<Record<TareaAbeja, { readonly donde: DondeAbeja; readonly fuente: string }>> = {
  dormir: { donde: "panal", fuente: "Klein et al. 2014, PLoS ONE 9: e102316: las obreras duermen en el panal (las viejas fuera de las celdas, colgando a lo largo de la vertical); Kaiser 1988" },
  aprender: { donde: "tronco", fuente: "supuesto: aprende quieta y agarrada, como reposa (Seeley 2010: el enjambre se cuelga de ramas y troncos)" },
  comer: { donde: "tronco", fuente: "real: las abejas recogen la mielada de los pulgones de la corteza de los árboles, como Cinara en los pinos (miel de bosque): https://en.wikipedia.org/wiki/Honeydew_(secretion)" },
  bailar: { donde: "tronco", fuente: "von Frisch 1967, The Dance Language and Orientation of Bees: la danza se baila en una superficie vertical (el panal), y el ángulo de la carrera con la vertical es el de las flores con el sol" },
  vigilar: { donde: "aire", fuente: "Winston 1987: las guardianas vigilan y vuelan ante la entrada" },
  polinizar: { donde: "aire", fuente: "Winston 1987: las pecoreadoras liban en las flores, posadas en ellas" },
  cargar: { donde: "aire", fuente: "Winston 1987: llevan néctar, polen y agua volando" },
};

/**
 * Her trunk (provisional until T37 and T25 place her on the new trees): the colossal tree nearest the hall's middle, on
 * its side towards the middle (one on the island sees her), her feet `0,7 L` over the ground so her abdomen is clear of
 * it, and her head under the trunk's fork. Undefined with no trees.
 */
export function troncoDeReposo(
  trees: readonly { readonly x: number; readonly z: number; readonly split: number; trunkWidth(y: number): number }[],
  centro: { readonly x: number; readonly z: number },
  suelo: number,
  largo: number,
): PosaderoVertical | undefined {
  let best: (typeof trees)[number] | undefined;
  for (const t of trees) if (!best || Math.hypot(t.x - centro.x, t.z - centro.z) < Math.hypot(best.x - centro.x, best.z - centro.z)) best = t;
  if (!best) return undefined;
  const y = Math.max(suelo + 0.55 * largo, Math.min(suelo + 0.7 * largo, best.split - 0.45 * largo));
  return posaderoEnTronco({ x: best.x, z: best.z, ancho: (h) => best.trunkWidth(h) }, y, centro);
}

/**
 * Asleep: on her cell's wax wall, halfway down it, each bee on her own face (`n`), the first facing south (the island's
 * lookout). `r` is the hexagon's corner radius: she clings at that distance so her feet never sink into the wax.
 */
export function paredDeCelda(cell: { readonly x: number; readonly z: number; readonly top: number; readonly h: number; readonly r: number }, n: number): PosaderoVertical {
  return posaderoEnPrisma({ x: cell.x, z: cell.z, apotema: cell.r, lados: 6, giro: -Math.PI / 2 }, cell.top - cell.h / 2, -Math.PI / 2 + (n - 1) * (Math.PI / 3));
}

/** What she does at an hour (her jornada once she knows all; a young bee's day before). */
export const tramoAbeja = (a: AbejaMiembro, lecciones: readonly { readonly id: string }[], hour: number): TramoAbeja => tramoMiembro(a, lecciones, DIA_CRIA_ABEJA, JORNADA_ABEJA, hour);

/** While she pollinates, which of `n` trees at this hour: her hours shared out among them. */
export function arbolDePolinizar(hour: number, n: number): number {
  const i = JORNADA_ABEJA.findIndex((t) => t.que === "polinizar");
  return turnoEn(hour, JORNADA_ABEJA[i]!.desde, JORNADA_ABEJA[i + 1]!.desde, n);
}
