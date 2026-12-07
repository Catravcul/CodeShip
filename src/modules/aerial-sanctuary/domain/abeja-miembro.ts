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
 * While she learns, a young bee's day (supuesto): she sleeps clinging under her cell at the pyramid's middle (bees sleep still, the
 * antennae down, mostly at night: Kaiser 1988, J. Comp. Physiol. A 163: 565–584) and learns on her perch on the island.
 */
export const DIA_CRIA_ABEJA: readonly TramoAbeja[] = [
  { desde: 0, que: "dormir", label: "Duerme agarrada bajo su celda, en el centro de la pirámide" },
  { desde: 8, que: "aprender", label: "Aprende y juega junto a su posadero de la isla" },
  { desde: 20, que: "dormir", label: "Duerme agarrada bajo su celda, en el centro de la pirámide" },
];

/**
 * Once she knows all, her own jornada: the tasks of a worker at her size (Berón 2026-12-07: «tareas adecuadas a su
 * tamaño»; the hours, supuesto). She pollinates the colossal trees' flowers, too high for anyone else; carries loads
 * as a worker carries nectar and pollen; guards and warns; dances to tell the giant insects where the flowers are.
 */
export const JORNADA_ABEJA: readonly TramoAbeja[] = [
  { desde: 0, que: "dormir", label: "Duerme agarrada bajo su celda, en el centro de la pirámide" },
  { desde: 6, que: "vigilar", label: "Vigila la nave: vuela en círculos bajo el techo" },
  { desde: 8, que: "polinizar", label: "Poliniza las glicinias de los árboles colosales, árbol a árbol" },
  { desde: 12, que: "comer", label: "Come néctar y descansa junto a su posadero de la isla" },
  { desde: 13, que: "cargar", label: "Lleva cargas entre la isla y los muelles de la orilla" },
  { desde: 17, que: "bailar", label: "Baila junto a su posadero: dice a los insectos dónde hay flores" },
  { desde: 18, que: "vigilar", label: "Vigila la nave" },
  { desde: 20, que: "dormir", label: "Duerme agarrada bajo su celda, en el centro de la pirámide" },
];

/** What she does at an hour (her jornada once she knows all; a young bee's day before). */
export const tramoAbeja = (a: AbejaMiembro, lecciones: readonly { readonly id: string }[], hour: number): TramoAbeja => tramoMiembro(a, lecciones, DIA_CRIA_ABEJA, JORNADA_ABEJA, hour);

/** While she pollinates, which of `n` trees at this hour: her hours shared out among them. */
export function arbolDePolinizar(hour: number, n: number): number {
  const i = JORNADA_ABEJA.findIndex((t) => t.que === "polinizar");
  return turnoEn(hour, JORNADA_ABEJA[i]!.desde, JORNADA_ABEJA[i + 1]!.desde, n);
}
