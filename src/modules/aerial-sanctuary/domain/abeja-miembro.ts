/**
 * THE GIANT BEE AS A MEMBER OF SANCTUARY 3 (Berón 2026-12-07: «la abeja gigante debe seguir la lógica del pulpo… que
 * luego sea miembro del santuario»). Born in her cell of the comb floating at the hall's middle (domain/abeja.ts; T25),
 * she flies to her trunk and lives on as a member. Pure.
 *
 * D34 (Berón 2026-12-09): «la abeja ya nace como una hechicera nivel 3, de modo que es tan inteligente que puede
 * transformarse en su forma humana pequeña y entrar en las clases y demás pisos, y cumple una jornada; no hace falta que
 * nadie le enseñe a comportarse porque ya nace sabiendo hacer todas las tareas y hechizos del santuario 3». So she has
 * no lessons (before, 12 lessons taught by the maestros by her trunk): born, her grimorio already holds every spell of
 * sanctuary 3 in the catalogue (magia/data/hechizos.ts, no copies), she knows every post, and her jornada is a member's
 * (D1: «todos saben hacer todo»; the posts rotate): in the classes and the floors in her human form, 1,85 m like the
 * maestros (their spell of human form, D7; D41), the rest of her day as a bee, never on the ground (T38, D20).
 *
 * Her life, real (a worker of Apis; A. cerana's as A. mellifera's: Oldroyd y Wongsiri 2006, Asian Honey Bees): her
 * stage changes with her age, «age polyethism» (Seeley 1982, Behav. Ecol. Sociobiol. 11: 287–293; Winston 1987, The
 * Biology of the Honey Bee, cap. 6). A summer worker lives ~5–6 weeks; a winter worker up to ~140 days or more (Winston
 * 1987, cap. 6). A member, she takes the long end. A day of the sanctuary is a day of her life. She does not grow: an
 * insect has its adult size from its last moult (real). Her human intelligence and her magic are ficción.
 */
import type { PosaderoVertical } from "@modules/fauna/domain/posadero";
import { etapaEn, tamanoEn, tramoEn, vivoEn, type EtapaVida, type MiembroAnimal, type Tramo } from "@modules/fauna/domain/miembro-animal";
import { HECHIZOS } from "@modules/magia/data/hechizos";
import { Grimorio, type Hechizo } from "@modules/magia/domain/grimorio";
import { TALLA_HUMANA } from "@modules/magia/domain/talla";
import { taskBlock } from "./roster";

/** A giant bee of the sanctuary: her number (the first born is 1) and when she was born (sanctuary day + hour / 24). */
export interface AbejaMiembro {
  readonly n: number;
  readonly nacido: number;
}
/** As fauna/domain/miembro-animal.ts counts a member (she learns no lessons). */
const miembro = (a: AbejaMiembro): MiembroAnimal => ({ n: a.n, nacido: a.nacido, lecciones: [] });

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

export const etapaAbeja = (a: AbejaMiembro, ahora: number): EtapaVida => etapaEn(ETAPAS_ABEJA, miembro(a), ahora);
/** Her size as a share of her size at birth: always 1 (no insect grows after its last moult). */
export const tamanoAbeja = (a: AbejaMiembro, ahora: number): number => tamanoEn(miembro(a), ahora, 1, 0);
export const vivaAbeja = (a: AbejaMiembro, ahora: number): boolean => vivoEn(miembro(a), ahora, VIDA_ABEJA);

/**
 * D34: HECHICERA DE NIVEL 3. Her level is the sanctuary whose spells she was born knowing: those of sanctuaries 1 to 3 in
 * the catalogue (magia/data/hechizos.ts). T56 (D53: «una hechicera puede usar el hechizo en todo su potencial»): she
 * knows each one whole, every option of it («Rastrear» with the orca's echo and the walrus's whiskers too): today the
 * 10 spells. A new spell of those sanctuaries enters her grimorio by itself.
 */
export const NIVEL_ABEJA = 3;
export const HECHIZOS_ABEJA = HECHIZOS.filter((h) => (h.santuario ?? NIVEL_ABEJA) <= NIVEL_ABEJA);
/** Her grimorio as she is born: the whole catalogue, knowing hers whole (she pays energy and cooldown like anyone). */
export const grimorioDeAbeja = (): Grimorio => new Grimorio(HECHIZOS, { conocidos: HECHIZOS_ABEJA.map((h) => h.id) });

/**
 * HER HUMAN FORM (D34: «puede transformarse en su forma humana pequeña»; ficción): with the maestros' spell of human
 * form (D7; magia/data/hechizos.ts FORMA_HUMANA) she becomes an insect-human (fauna/data/morfologia/insecto-humano.ts)
 * as tall as the maestros at their posts and in the aula: the common human height (magia/domain/talla.ts TALLA_HUMANA,
 * 1,85 m). D41 (Berón 2026-12-10 18:38): «la abeja puede tomar los 1,85 de los demás insectos; dije pequeña porque la
 * estaba comparando con su tamaño natural» (before, T44: 1,5 m).
 */
export const TALLA_ABEJA_HUMANA: { readonly value: number; readonly reality: "ficcion"; readonly source: string } = { value: TALLA_HUMANA.value, reality: "ficcion", source: "D41 (Berón 2026-12-10): la talla humana común de los maestros (magia/domain/talla.ts TALLA_HUMANA)" };

export type TareaAbeja = "dormir" | "comer" | "descansar" | "vigilar" | "cargar" | "bailar" | "puesto" | "clase";
export type TramoAbeja = Tramo<TareaAbeja>;

/**
 * HER JORNADA (D34: «cumple una jornada»; D1: a member like any other). The hours are ours (supuesto) on the members'
 * working day (domain/roster.ts, Cold Sanctuary's WorkRoster: tasks 9–11, 12–14 and 15–16, lunch 11–12) and the
 * maestros' class 16–18 (data/maestros.ts): at the posts and in the class, in her human form (1,85 m, D41), in the floors; the
 * rest as a bee and at her size. D55, D56 (T57; Berón 2026-12-11: no comb, no colossal trees for now): asleep, eating,
 * resting and dancing clinging head up to the hall's wall over the lake (bees sleep hanging along the vertical: Kaiser
 * 1988, J. Comp. Physiol. A 163; Klein et al. 2014, PLoS ONE 9: e102316; they eat the nectar in their crop: Winston
 * 1987), on watch under the roof, carrying loads. Before (T25–T52): asleep on her comb, eating on her cedar's root.
 */
export const JORNADA_ABEJA: readonly TramoAbeja[] = [
  { desde: 0, que: "dormir", label: "duerme agarrada a la pared de la nave, cabeza arriba, sobre el lago" },
  { desde: 6, que: "comer", label: "desayuna agarrada a la pared de la nave: el néctar que guardó en su buche" },
  { desde: 7, que: "vigilar", label: "vigila la nave: vuela en círculos bajo el techo" },
  { desde: 8, que: "bailar", label: "baila en la pared de la nave: dice a los maestros dónde hay flores" },
  { desde: 9, que: "puesto", label: "en su forma humana, en un puesto del entrenamiento" },
  { desde: 11, que: "comer", label: "come agarrada a la pared de la nave: el néctar de su buche" },
  { desde: 12, que: "puesto", label: "en su forma humana, en un puesto del entrenamiento" },
  { desde: 14, que: "cargar", label: "lleva cargas entre su sitio de la pared y las bocas de los túneles" },
  { desde: 15, que: "puesto", label: "en su forma humana, en un puesto del entrenamiento" },
  { desde: 16, que: "clase", label: "en su forma humana, en el área que le da la rotación (el aula, la sala de yoga, el gimnasio o la calistenia)" },
  { desde: 18, que: "descansar", label: "descansa agarrada a la pared de la nave, cabeza arriba" },
  { desde: 19, que: "comer", label: "cena agarrada a la pared de la nave: el néctar de su buche" },
  { desde: 20, que: "vigilar", label: "vigila la nave de noche: vuela en círculos bajo el techo" },
  { desde: 22, que: "dormir", label: "duerme agarrada a la pared de la nave, cabeza arriba, sobre el lago" },
];

/** What she does at an hour (any hour: it wraps round 24). */
export const tramoAbeja = (hour: number): TramoAbeja => tramoEn(JORNADA_ABEJA, hour);

/**
 * WHERE EACH TASK HAPPENS (T38, D20: «era muy raro verla en tierra firme, parece un fallo de comportamiento»). As a bee
 * she never rests on the ground: she lives on the comb, which hangs vertical, and outside clings to branches and trunks
 * (fauna/domain/posadero.ts REPOSO). In the floors (a post's room, the classroom) she is in her human form (D34, D41),
 * walking on their floor as the maestros do at human size.
 */
export type DondeAbeja = "panal" | "tronco" | "pared" | "aire" | "piso" | "suelo";
export const SITIO_ABEJA: Readonly<Record<TareaAbeja, { readonly donde: DondeAbeja; readonly fuente: string }>> = {
  dormir: { donde: "pared", fuente: "Klein et al. 2014, PLoS ONE 9: e102316: las obreras duermen colgando a lo largo de la vertical (en el panal, que ya no está: D55); Kaiser 1988" },
  comer: { donde: "pared", fuente: "Winston 1987: la obrera lleva néctar en su buche (estómago de la miel) y lo comparte; en la pared, ficción (D55, D56: sin panal ni árboles)" },
  descansar: { donde: "pared", fuente: "Seeley 2010, Honeybee Democracy: el enjambre reposa colgado de ramas, troncos y paredes de roca" },
  bailar: { donde: "pared", fuente: "von Frisch 1967, The Dance Language and Orientation of Bees: la danza se baila en una superficie vertical (el panal), y el ángulo de la carrera con la vertical es el de las flores con el sol" },
  vigilar: { donde: "aire", fuente: "Winston 1987: las guardianas vigilan y vuelan ante la entrada" },
  cargar: { donde: "aire", fuente: "Winston 1987: llevan néctar, polen y agua volando" },
  puesto: { donde: "piso", fuente: "ficción, D34 (Berón 2026-12-09): «puede transformarse en su forma humana pequeña y entrar en las clases y demás pisos»; D1: los puestos rotan" },
  clase: { donde: "piso", fuente: "ficción, D34: entra en las clases; D45 (T53): cada hora, el área que le da la rotación (el aula del campus, la sala de yoga, el gimnasio o la calistenia: application/rotacion.ts)" },
};

/** Her form at each task: in the floors, human and small (D34); elsewhere, a bee at her size. */
export const FORMA_ABEJA: Readonly<Record<TareaAbeja, "abeja" | "humana">> = Object.fromEntries(Object.entries(SITIO_ABEJA).map(([k, v]) => [k, v.donde === "piso" ? "humana" : "abeja"])) as Record<TareaAbeja, "abeja" | "humana">;

/**
 * HER POST (D1: «los puestos rotan en la jornada normal»; application/rotacion.ts rotates the 17 maestros among
 * themselves): she is one more, with her own turn. In each of the three task blocks of the day (9–11, 12–14, 15–16)
 * she goes to another of the hall's posts (`posts`: the glacier's are out of the hall), and each day to the next three:
 * in a few days she has done them all. Undefined outside the task blocks or with no posts.
 */
export function puestoDeAbeja(dia: number, hour: number, posts: readonly number[]): number | undefined {
  const h = ((hour % 24) + 24) % 24;
  if (!posts.length || !taskBlock(h)) return undefined;
  const bloque = h < 11 ? 0 : h < 14 ? 1 : 2;
  const n = posts.length;
  return posts[(((Math.floor(dia) * 3 + bloque) % n) + n) % n];
}

/**
 * HER CLASS (D34: «entrar en las clases»; D1: everyone teaches, spells included): one day she teaches one of her spells
 * in the classroom, the next she is a pupil with the maestros; she teaches them all by turns.
 */
export type ClaseAbeja = { readonly rol: "ensena"; readonly hechizo: Hechizo } | { readonly rol: "alumna" };
export const CLASE_ABEJA = { fuente: "nuestro (T44): un día enseña y otro aprende, por turnos; D1 (Berón 2026-12-08): todos los integrantes enseñan, también los hechizos" } as const;
export function claseDeAbeja(dia: number): ClaseAbeja {
  const d = Math.floor(dia);
  if (((d % 2) + 2) % 2 === 1) return { rol: "alumna" };
  const n = HECHIZOS_ABEJA.length;
  return { rol: "ensena", hechizo: HECHIZOS_ABEJA[(((d / 2) % n) + n) % n]! };
}

/**
 * A stretch of bark down the wall a giant insect can cling to head up (D44: the long root of a cedar of the wall, coming
 * down it into the lake): from `y0` to `y1`, facing the hall (nx, nz, horizontal), its surface at height y `at(y)`.
 */
export interface CortezaDeReposo {
  readonly y0: number;
  readonly y1: number;
  readonly nx: number;
  readonly nz: number;
  at(y: number): { readonly x: number; readonly z: number };
}

/**
 * Her trunk (D44: «el tronco de pared más cercano al panal»): of the trees with bark she can cling to (their `reposo`),
 * the one nearest `panal` (the comb's face she leaves by) on the plan, facing the hall, her feet `0,55–0,7 L` over the
 * ground so her abdomen is clear of it, and her head under where the root leaves the wall. Undefined with none. Before
 * (T38–T46): the trunk of the standing cedar nearest the hall's middle.
 */
export function troncoDeReposo(trees: readonly { readonly reposo?: CortezaDeReposo }[], panal: { readonly x: number; readonly z: number }, suelo: number, largo: number): PosaderoVertical | undefined {
  let best: { c: CortezaDeReposo; y: number; d: number } | undefined;
  for (const t of trees) {
    const c = t.reposo;
    if (!c) continue;
    const y = Math.max(suelo + 0.55 * largo, c.y0, Math.min(suelo + 0.7 * largo, c.y1 - 0.45 * largo));
    const p = c.at(y);
    const d = Math.hypot(p.x - panal.x, p.z - panal.z);
    if (!best || d < best.d) best = { c, y, d };
  }
  if (!best) return undefined;
  const p = best.c.at(best.y);
  return { x: p.x, y: best.y, z: p.z, nx: best.c.nx, nz: best.c.nz, superficie: "tronco" };
}

/**
 * Asleep (T25, D3: her cell is now a real comb): clinging head up to the comb's face, on its cells' rims (an old worker
 * sleeps on the comb, out of the cells, hanging along the vertical: Klein et al. 2014). `grosor` is how far the faces
 * (the cells' mouths) are from the midrib, `paso` the cells' spacing, `y` the height of her feet. The first two on the
 * south face (the one seen from the entrance), two cells to each side of the brood cell (never over it); the next two on
 * the north face; more bees, farther out or nearer in on the same faces.
 */
export function paredDePanal(panal: { readonly x: number; readonly y: number; readonly z: number; readonly grosor: number; readonly paso: number }, n: number): PosaderoVertical {
  const i = Math.max(0, Math.round(n) - 1);
  const nz = i % 4 < 2 ? -1 : 1;
  const lado = i % 2 === 0 ? 1 : -1;
  const pasos = [2, 3, 1][Math.floor(i / 4) % 3]!;
  return { x: panal.x + lado * pasos * panal.paso, y: panal.y, z: panal.z + nz * panal.grosor, nx: 0, nz, superficie: "panal" };
}

/**
 * D55, D56 (T57; Berón 2026-12-11: «el panal me parece que pedí que se quitase»; «también se pueden quitar
 * momentáneamente los árboles colosales»): with neither comb nor trunks, she clings head up to the hall's wall (a sphere,
 * `nave`: its middle and radius), never on the ground (D20). Bee `n` at height `y`: the first at azimuth `azDeg` (degrees
 * from +x towards +z), the next ones beside her, one to each side by turns, `paso` m apart along the wall; a hand in from
 * it, her normal level into the hall.
 */
export function paredDeNave(nave: { readonly x: number; readonly y: number; readonly z: number; readonly r: number }, azDeg: number, y: number, paso: number, n: number): PosaderoVertical {
  const i = Math.max(0, Math.round(n) - 1);
  const k = i === 0 ? 0 : i % 2 === 1 ? (i + 1) / 2 : -i / 2;
  const R = Math.sqrt(Math.max(0, nave.r * nave.r - (y - nave.y) ** 2)) - 0.3;
  const a = (azDeg * Math.PI) / 180 + (k * paso) / R;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: nave.x + R * c, y, z: nave.z + R * s, nx: -c, nz: -s, superficie: "roca" };
}

/**
 * D64 (T65; Berón 2026-12-11: «los insectos gigantes pertenecen al aire… la abeja pasaría a nacer en una nube»): in
 * sanctuary 3 she clings head up to the flank of her cloud (data/pisos-nube.ts NUBE_ABEJA: its middle on the plan and
 * the flank's radius `r`), never on the ground (D20). Bee `n` at height `y`: the first at azimuth `azDeg` (degrees from
 * +x towards +z), the next ones beside her, one to each side by turns, `paso` m apart round the flank; her normal level
 * and out of the cloud; when a round is full, the next round `paso` lower. That a cloud holds her: ficción (as the floors'
 * clouds hold them, D62).
 */
export function flancoDeNube(nube: { readonly x: number; readonly z: number; readonly r: number }, azDeg: number, y: number, paso: number, n: number): PosaderoVertical {
  // As many round the flank as fit `paso` apart; then the next round, `paso` lower.
  const porVuelta = Math.max(1, Math.floor((2 * Math.PI * nube.r) / paso));
  const j = Math.max(0, Math.round(n) - 1);
  const vuelta = Math.floor(j / porVuelta);
  const i = j % porVuelta;
  const k = i === 0 ? 0 : i % 2 === 1 ? (i + 1) / 2 : -i / 2;
  const a = (azDeg * Math.PI) / 180 + (k * 2 * Math.PI) / porVuelta;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: nube.x + nube.r * c, y: y - vuelta * paso, z: nube.z + nube.r * s, nx: c, nz: s, superficie: "nube" };
}

/**
 * D120 (T94; Berón 2026-12-12: «la abeja nace en una esfera blanquecina transparente»): bee `n` clings head up to the
 * outside of her sphere (`e`: its middle and radius), her middle `fuera` m out of it, never on the ground (D20). The first
 * at azimuth `azDeg` (degrees from +x towards +z) on its equator; the next ones beside her, one to each side by turns,
 * `paso` m apart; a full round, the next round up, then down, `paso` along the sphere, up to 60° from the equator (higher
 * the sphere is too steep to cling head up); the sphere full, they cling to those before, a `paso` farther out. Her
 * normal is level (head up). That a bubble of mist holds her: ficción (nuestro).
 */
export function flancoDeEsfera(e: { readonly x: number; readonly y: number; readonly z: number; readonly r: number }, azDeg: number, paso: number, n: number, fuera = 0): PosaderoVertical {
  const R0 = e.r + fuera;
  const dLat = paso / R0;
  const lats: number[] = [0];
  for (let k = 1; k * dLat <= Math.PI / 3 + 1e-9; k++) lats.push(k * dLat, -k * dLat);
  const porVuelta = (lat: number, R: number) => Math.max(1, Math.floor((2 * Math.PI * R * Math.cos(lat)) / paso));
  let j = Math.max(0, Math.round(n) - 1);
  for (let capa = 0; ; capa++) {
    const R = R0 + capa * paso;
    for (const lat of lats) {
      const m = porVuelta(lat, R);
      if (j >= m) {
        j -= m;
        continue;
      }
      const k = j === 0 ? 0 : j % 2 === 1 ? (j + 1) / 2 : -j / 2;
      const a = (azDeg * Math.PI) / 180 + (k * 2 * Math.PI) / m + (lat === 0 ? 0 : Math.PI / m);
      const c = Math.cos(a);
      const s = Math.sin(a);
      const rh = R * Math.cos(lat);
      return { x: e.x + rh * c, y: e.y + R * Math.sin(lat), z: e.z + rh * s, nx: c, nz: s, superficie: "esfera" };
    }
  }
}
