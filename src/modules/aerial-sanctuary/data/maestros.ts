import type { Tramo } from "@modules/fauna/domain/miembro-animal";
import { morfologia } from "@modules/fauna/data/morfologia";
import { bloquesMundo, estatura, insectoHumano, marcos } from "@modules/fauna/data/morfologia/insecto-humano";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { INSECT_LENGTH, INSECT_SCALE } from "./bioma";
import { fact, type Fact } from "./sources";
import { TALLA_HUMANA, type Proporcion } from "@modules/magia/domain/talla";
import { FORMA_HUMANA_S2 } from "@modules/fauna/data/morfologia/criatura-humana";

/**
 * LOS MAESTROS DEL SANTUARIO 3 (Berón, 2026-12-07: «los insectos de sanctuary3 son artificiales con inteligencia
 * humana, ya saben lo que se le enseñará al pulpo, y son los maestros de sanctuary3… deberías adaptar las instalaciones
 * para que puedan realizar las tareas y desplazarse entre los objetos; tienen su jornada, su entrenamiento, comida y
 * descanso»). FICCIÓN: cada insecto gigante de la nave (uno por especie, ×400) es un insecto-humano artificial
 * (fauna/data/morfologia/insecto-humano.ts) que enseña. Lo real: cada materia sale de lo que su especie hace de verdad
 * (con su fuente), las posturas de yoga (Iyengar 1966) y los muebles a la medida humana escalados a su estatura.
 *
 * Sin escuela propia desde D34 (T43; antes, una tarima en el centro del lago). D46 (T53): comen, entrenan, hacen yoga y dan
 * clase en los pisos humanos de la nave, a talla humana (data/areas-nave.ts, application/sitio-aula.ts); en las ramas de
 * los cedros solo duermen y descansan (las sociales duermen en los nidos bajo sus horquillas: plantas-nave.ts). La abeja
 * colosal ya no aprende de ellos: nace hechicera de nivel 3 (D34, T44: domain/abeja-miembro.ts).
 * Docs: docs/design/maestros-s3.md.
 *
 * T64 (Berón 2026-12-11, D64: «los insectos gigantes pertenecen al aire por lo cual se quedan en sanctuary3»; D68): los
 * insectos son maestros SOLO en el 3. En el 2 (la nave de agua, bajo el fondo marino) los maestros son criaturas acuáticas
 * gigantes con forma humana (`MAESTROS_S2`): el pulpo, la hydra, el tardígrado y la hallucigenia, y desde T72 (D86) más
 * (como los 14 del 1 y los 17 del 3). T75 (D94) les da una temática, LA VIDA QUE VENCE A LA MUERTE: 14 maestros que no
 * envejecen, se rehacen, resisten, viven siglos o cuyo linaje sobrevivió a las extinciones. La jornada, la rotación
 * y lo demás son los mismos (application/maestros.ts), con los datos de su nivel (`maestrosDe`). docs/design/maestros-s2.md.
 */

/** Un maestro: su especie, qué enseña y por qué (lo real de su especie), y las lecciones del pulpo que da. */
export interface MaestroDef {
  /** La especie (data/bioma.ts, y su morfología de fauna/data/morfologia). */
  readonly id: string;
  /** Cómo se le llama («la abeja»). */
  readonly nombre: string;
  /** Su materia (además del yoga, que enseñan todos por turnos). */
  readonly materia: string;
  /** Lo que su especie hace de verdad y que la hace maestra de eso, con su fuente. */
  readonly porque: string;
  /** Las lecciones del pulpo (sanctuary-one/data/pulpo-lecciones.ts) que da (la abeja ya no tiene lecciones: D34). */
  readonly lecciones: readonly string[];
  /** Duerme en un nido colgado bajo una horquilla (las sociales) o posada en una rama. */
  readonly nido?: boolean;
  /**
   * T72 (D86, D53): los del 2, el hechizo que enseñan: la clave de su opción de Rastrear, Impulso o Cuidar
   * («cuidar:regenerar»: magia/data/hechizos.ts). Los del 3 enseñan el suyo como encargados (data/encargados.ts).
   */
  readonly hechizo?: string;
  /** T75: su especie vive fija en el fondo (la esponja de vidrio, el gusano de tubo): en su tiempo libre no nada, va al fondo. */
  readonly fijo?: boolean;
  /**
   * T101 (D130): no es maestro sino el ANIMAL EMBLEMA de su santuario en su forma humana (el cangrejo herradura del 2):
   * vive como ellos (duerme en su cama, come en el comedor, va a las áreas, donde aprende) y no enseña ni guía el yoga.
   * K2 (antes D172): su forma humana es el primero de su puesta, ya crecido; vive toda su jornada (en su tiempo libre
   * descansa en su aposento). Los que nacen en el agujero negro van con el kraken desde que nacen (s2-emblema.ts; la
   * prueba común, fauna/application/guardias.test.ts).
   */
  readonly emblema?: boolean;
}

const W = (p: string) => `Wikipedia, ${p}`;
const M = (id: string, nombre: string, materia: string, porque: string, lecciones: readonly string[], nido = false): MaestroDef => ({ id, nombre, materia, porque, lecciones, ...(nido ? { nido } : {}) });
/** Un maestro del 2 (T64, T72): sin lecciones del pulpo, con el hechizo que enseña. */
const M2 = (id: string, nombre: string, materia: string, porque: string, hechizo: string, fijo = false): MaestroDef => ({ id, nombre, materia, porque, lecciones: [], hechizo, ...(fijo ? { fijo } : {}) });

/** Los 17 maestros, uno por insecto gigante de la nave (data/bioma.ts S3_PER_HUMAN). */
export const MAESTROS: readonly MaestroDef[] = [
  M("drosophila", "la mosca de la fruta", "hablar: el balbuceo", `el macho canta a la hembra vibrando un ala (${W("Drosophila melanogaster")})`, ["pul-balbuceo"]),
  M("saltamontes", "la langosta", "hablar: palabras y frases", `canta frotando las patas contra las alas (estridulación: ${W("Locust")})`, ["pul-palabras", "pul-frases"]),
  M("hormiga", "la hormiga", "conversar y contar", `se habla con las antenas y se pasa la comida boca a boca; las hormigas del desierto cuentan sus pasos (Wittlinger, Wehner y Wolf 2006, Science 312)`, ["pul-conversar"], true),
  M("mariposa", "la mariposa apolo", "dibujar: garabatos", `sus alas se pintan con escamas de colores (${W("Lepidoptera")})`, ["pul-garabatos"]),
  M("mariquita", "la mariquita", "las formas y la tinta", `sus puntos simétricos; suelta un líquido amarillo de las patas para defenderse (sangrado reflejo: ${W("Coccinellidae")})`, ["pul-formas", "pul-tinta"]),
  M("crisopa", "la crisopa", "dibujar del natural", `nuestro: sus alas de encaje, dibujadas vena a vena`, ["pul-ballena"]),
  M("abeja", "la abeja", "la danza", `dice dónde hay flores bailando la danza del meneo (von Frisch 1967)`, [], true),
  M("abejorro", "el abejorro", "polinizar", `suelta el polen haciendo vibrar la flor (polinización por vibración: ${W("Bumblebee")})`, [], true),
  M("pelotero", "el escarabajo pelotero", "llevar cargas", `los peloteros están entre los insectos más fuertes por su peso (Knell y Allen 2004, Onthophagus taurus)`, []),
  M("avispon", "el avispón", "vigilar", `conoce el otro lado del «te he visto» de las abejas asiáticas (Tan et al. 2012)`, [], true),
  M("mantis", "la mantis", "el camuflaje", `se balancea como una hoja al moverse y acecha inmóvil (${W("European mantis")})`, ["pul-camuflaje"]),
  M("cucaracha", "la cucaracha", "abrir y explorar", `explora cada rendija con sus antenas (${W("American cockroach")})`, ["pul-frasco"]),
  M("asilido", "el asílido", "coordinar las patas", `caza al vuelo atrapando con las seis patas (${W("Asilidae")})`, ["pul-brazos"]),
  M("libelula", "la libélula", "salir del agua", `su ninfa vive en el agua y sale de ella para hacerse adulta (${W("Dragonfly")})`, ["pul-fuera"]),
  M("mosca", "la mosca", "el aseo y el autocuidado", `se limpia frotando las patas, la cabeza y las alas (${W("Housefly")})`, []),
  M("sirfido", "el sírfido", "el equilibrio", `se cierne inmóvil en el aire y sale disparado (${W("Episyrphus balteatus")})`, []),
  M("carronero", "el escarabajo enterrador", "cuidar de las crías", `la pareja cuida y alimenta a sus larvas (${W("Nicrophorus")})`, []),
];

/**
 * LOS MAESTROS DEL SANTUARIO 2 (T64, D66 y D68; docs/design/maestros-s2.md). Ficción: criaturas acuáticas gigantes con
 * forma humana (fauna/data/morfologia/criatura-humana.ts), una por especie. Lo real: cada materia sale de lo que su
 * especie hace de verdad (con su fuente). El pulpo, que en el santuario 1 aprendía de los insectos (sanctuary-one/data/
 * pulpo-lecciones.ts), se muda al 2 y enseña; los demás no dan lecciones del pulpo (no tienen `lecciones`).
 */
export const MAESTROS_S2: readonly MaestroDef[] = [
  // T75 (D94): «la vida que vence a la muerte» (docs/design/maestros-s2.md §La temática). Por sus cinco maneras:
  // ── Rehacerse: lo perdido vuelve a crecer, o de una salen dos ──
  M2("pulpo", "el pulpo", "rehacerse: lo perdido vuelve a crecer", `escapa a chorro y, si pierde un brazo, le vuelve a crecer entero, con sus ventosas y sus nervios (Lange 1920, Journal of Experimental Zoology 31: 1–57; Wikipedia, Octopus); dos tercios de sus neuronas están en los brazos (Hochner 2012, Current Biology 22: R887–R892)`, "impulso:chorro"),
  M2("hydra", "la hydra", "regenerarse y no envejecer", `no envejece (Martínez 1998, Experimental Gerontology 33: 217–225) y de un trozo vuelve a ser entera (Trembley 1744)`, "cuidar:regenerar"),
  M2("coscinasterias", "la estrella de mar", "compartirse: de una, dos", `se parte en dos por el disco y cada mitad rehace los brazos que le faltan (Crozier 1920, Biological Bulletin 39: 116–129); en Río de Janeiro viven de clonarse así todo el año (Alves, Pereira y Ventura 2002, Marine Biology 140: 95–101)`, "cuidar:mitad"),
  // ── No envejecer: volver a ser joven ──
  M2("turritopsis", "la medusa inmortal", "volver a ser joven: empezar de nuevo", `herida o vieja, no muere: vuelve a ser pólipo, su fase joven, y da medusas nuevas (Piraino et al. 1996, Biological Bulletin 190: 302–312; Pascual-Torner et al. 2022, PNAS 119: e2118763119)`, "cuidar:renacer"),
  // ── Resistir lo imposible ──
  M2("tardigrado", "el tardígrado", "resistir: el frío, la sequía y el vacío", `seco se hace un tonel y sobrevivió diez días al vacío del espacio (Jönsson et al. 2008, Current Biology 18: R729–R731)`, "cuidar:tonel"),
  M2("rotifero", "el rotífero", "volver a empezar tras una pausa larga", `unos rotíferos congelados 24 000 años en el permafrost despertaron y se reprodujeron (Shmakova et al. 2021, Current Biology 31: R712–R713)`, "cuidar:despertar"),
  // T101 (D130): el gusano de Pompeya entra por el cangrejo herradura, que pasa a emblema del 2 (EMBLEMA_S2).
  M2("alvinella", "el gusano de Pompeya", "aguantar el calor: el cuidado mutuo que protege", `vive con la cola en agua de hasta 50 °C y la cabeza a ~22 °C, en las chimeneas negras de la dorsal del Pacífico Oriental, a ~2 500 m (Ravaux et al. 2013, PLoS ONE 8: e64074; Wikipedia, Pompeii worm); lo cubre un vellón de bacterias que él alimenta con moco y que lo protege (Grzymski et al. 2008, PNAS 105: 17516–17521)`, "cuidar:vellon", true),
  // ── Vivir siglos y milenios ──
  M2("monorhaphis", "la esponja de vidrio", "la memoria larga: guardar lo vivido capa a capa", `el animal más viejo que se conoce: unos 11 000 años, contados en las capas de su espícula de vidrio de hasta 3 m (Jochum et al. 2012, Chemical Geology 300–301: 143–151); las espículas de las esponjas de vidrio llevan la luz como fibras ópticas (Sundar et al. 2003, Nature 424: 899–900)`, "rastrear:vidrio", true),
  M2("arctica", "la almeja de Islandia", "guardarse a tiempo: el descanso que alarga la vida", `«Ming» vivió 507 años (Butler et al. 2013, Palaeogeography, Palaeoclimatology, Palaeoecology 373: 141–151); se entierra y cierra días enteros con el metabolismo casi parado (Strahl et al. 2011, Comparative Biochemistry and Physiology A 158: 513–519)`, "cuidar:concha"),
  M2("somniosus", "el tiburón de Groenlandia", "esperar el momento: ir despacio para llegar lejos", `el vertebrado más longevo: ~400 años (Nielsen et al. 2016, Science 353: 702–704); el pez más lento medido, caza en el agua helada y oscura (Watanabe et al. 2012, Journal of Experimental Marine Biology and Ecology 426: 5–11)`, "rastrear:siglos"),
  M2("lamellibrachia", "el gusano de tubo", "cultivar con otros: la cooperación que dura siglos", `vive de 170 a 250 años (Bergquist, Williams y Fisher 2000, Nature 403: 499–500) con sus bacterias, a las que devuelve sulfato por las raíces para que le hagan sulfuro (Cordes et al. 2005, PLoS Biology 3: e77)`, "cuidar:raices", true),
  // ── El linaje que no muere: sobrevivir a las extinciones ──
  M2("nautilo", "el nautilo", "el equilibrio: subir y bajar sin esfuerzo", `regula su flotación con las cámaras de su concha y sube y baja cientos de metros cada día (Dunstan et al. 2011, PLoS ONE 6: e16312); su linaje ha pasado por las grandes extinciones en ~500 millones de años (Wikipedia, Nautilus)`, "impulso:flotar"),
  M2("celacanto", "el celacanto", "la paciencia: vivir despacio", `se creía extinto hace 66 millones de años hasta 1938; vive unos 100 años y su gestación dura unos cinco (Mahé et al. 2021, Current Biology 31: 3621–3628)`, "cuidar:paciencia"),
  M2("hallucigenia", "la hallucigenia", "mirar del derecho y del revés (corregir los errores)", `extinta hace ~500 millones de años, su cuerpo blando quedó en la piedra de Burgess; la dibujaron del revés (Conway Morris 1977), le dieron la vuelta (Ramsköld y Hou 1991) y le encontraron la cabeza: era pariente de los gusanos aterciopelados, su linaje que sigue vivo (Smith y Caron 2015, Nature 523: 75–78)`, "rastrear:reves"),
];

/**
 * EL EMBLEMA DEL 2 EN SU FORMA HUMANA (D130, T101; docs/design/emblemas-y-protectores.md): el cangrejo herradura, que
 * nace en el agujero negro (domain/limulo.ts) y dentro de la nave vive como los maestros, en su forma humana, sin
 * enseñar: aprende. Va en el plan de los maestros del 2 (`maestrosPlan(2)`), detrás de ellos; no cuenta entre ellos.
 */
export const EMBLEMA_S2: MaestroDef = {
  id: "limulus",
  nombre: "el cangrejo herradura",
  materia: "aprender: el emblema del santuario",
  porque: `su sangre azul (la hemocianina) da el LAL, la prueba de las toxinas de las bacterias en vacunas y medicinas (Levin y Bang 1964); por ella se capturan cientos de miles al año y muere entre el 10 y el 30 % de los sangrados (ASMFC; Wikipedia, Horseshoe crab); su linaje tiene más de 445 millones de años (Rudkin, Young y Nowlan 2008)`,
  lecciones: [],
  emblema: true,
};

/**
 * LOS RETIRADOS DEL 2 (T75, D94: «deben seguir una temática»): los de T72 que no encajan en «la vida que vence a la
 * muerte», con su motivo (docs/design/maestros-s2.md §Retirados).
 */
export const RETIRADOS_S2: Readonly<Record<string, string>> = {
  anomalocaris: "extinto sin descendientes vivos: su materia (la atención) no es de la temática",
  opabinia: "extinta sin descendientes vivos: su materia (la creatividad) no es de la temática",
  paramecio: "envejece y muere si no se conjuga: su materia (equivocarse) no es de la temática",
  xenofioforo: "una célula que construye; su vida larga no está medida: no es de la temática",
  sifonoforo: "una colonia que trabaja en equipo: no es de la temática",
  kiwa: "cultiva su comida, pero vive pocos años: no es de la temática (la cooperación la enseña el gusano de tubo)",
  riftia: "crece deprisa y vive poco: lo sustituye su pariente de las filtraciones frías, que vive siglos (Lamellibrachia)",
};

/** Los maestros del santuario que se juega (T64): los insectos en el 3, las criaturas acuáticas en el 2. */
export const maestrosDe = (nivel: 2 | 3): readonly MaestroDef[] => (nivel === 2 ? MAESTROS_S2 : MAESTROS);
/** Un maestro de cualquiera de los dos santuarios, por su especie. */
export const maestroDef = (id: string): MaestroDef | undefined => MAESTROS.find((m) => m.id === id) ?? MAESTROS_S2.find((m) => m.id === id) ?? (id === EMBLEMA_S2.id ? EMBLEMA_S2 : undefined);
/** Su orden en la lista de su santuario (cada uno su sitio en las rotaciones y los turnos). */
export const ordenMaestro = (id: string): number => {
  const i = MAESTROS.findIndex((m) => m.id === id);
  if (i >= 0) return i;
  const j = MAESTROS_S2.findIndex((m) => m.id === id);
  return j >= 0 || id !== EMBLEMA_S2.id ? j : MAESTROS_S2.length;
};

/**
 * SU TAMAÑO GIGANTE (T64, nuestro; Berón 2026-11-25: los insectos ×400): la misma regla que los insectos, sobre su largo
 * total real (con brazos y tentáculos), sin bajar de la mosca de la fruta gigante (1 m) ni pasar de la mantis gigante
 * (30 m): el pulpo (1 m → 30 m), la hydra (2 cm con los tentáculos → 8 m), el tardígrado (0,7 mm → 1 m) y la
 * hallucigenia (2,5 cm → 10 m). A talla humana, en los pisos, todos miden lo que una persona alta (`TALLA_PUESTO`).
 */
export const GIGANTE_S2 = { porReal: 400, minM: 1, maxM: 30 } as const;
/**
 * D87 (Berón 2026-12-11: «el duplicado de tamaño en la flora y fauna también es una regla que se aplica a todos los
 * sanctuarys»): todo al doble, como el 1 (T70). Los maestros del 2, entre 2 y 60 m de largo total (la regla de arriba,
 * ×2); caben en la esfera de 2 km y fuera de las burbujas; dentro, a talla humana (`TALLA_PUESTO`).
 */
export const DOBLE_S2 = fact(2, "licencia", "Berón 2026-12-11 (D87): la flora y la fauna de todos los santuarios al doble; los maestros del 2, también");
export const LARGO_TOTAL_S2: Readonly<Record<string, Fact<number>>> = {
  pulpo: fact(1, "real", "Jereb et al. 2016, FAO Cephalopods of the World 3: Octopus vulgaris, brazos hasta ~1 m"),
  hydra: fact(0.02, "real", "Wikipedia, Hydra (genus): la columna de ~10 mm extendida y los tentáculos, más largos que ella"),
  tardigrado: fact(0.0007, "real", "Wikipedia, Milnesium tardigradum: ~0,7 mm"),
  hallucigenia: fact(0.025, "real", "Smith y Caron 2015, Nature 523: 75–78: de 10 a 35 mm"),
  rotifero: fact(0.0004, "real", "Wikipedia, Bdelloidea: Philodina roseola, ~0,4 mm"),
  nautilo: fact(0.25, "real", "Wikipedia, Chambered nautilus: la concha hasta ~20 cm, más los tentáculos"),
  limulus: fact(0.6, "real", "Wikipedia, Atlantic horseshoe crab: la hembra, hasta 60 cm con el telson"),
  alvinella: fact(0.13, "real", "Wikipedia, Pompeii worm: ~10 cm, hasta 13 cm"),
  turritopsis: fact(0.0045, "real", "Wikipedia, Turritopsis dohrnii: la campana, ~4,5 mm"),
  coscinasterias: fact(0.2, "real", "Wikipedia, Coscinasterias tenuispina: hasta ~20 cm de diámetro"),
  somniosus: fact(6.4, "real", "Wikipedia, Greenland shark: hasta 6,4 m"),
  monorhaphis: fact(3, "real", "Wikipedia, Monorhaphis: la espícula basal, hasta ~3 m"),
  arctica: fact(0.12, "real", "Wikipedia, Ocean quahog: la concha, hasta ~12 cm"),
  lamellibrachia: fact(2, "real", "Bergquist, Williams y Fisher 2000, Nature 403: 499–500: los tubos de ~2 m"),
  celacanto: fact(1.8, "real", "Wikipedia, West Indian Ocean coelacanth: hasta ~2 m"),
};
/** Cuántas veces su tamaño real mide cada uno, gigante. */
export const factorGigante = (id: string): number => {
  const t = LARGO_TOTAL_S2[id]!.value;
  return (DOBLE_S2.value * Math.min(GIGANTE_S2.maxM, Math.max(GIGANTE_S2.minM, t * GIGANTE_S2.porReal))) / t;
};

/** El maestro de una lección del pulpo, si la da uno. */
export const maestroDeLeccion = (leccion: string): MaestroDef | undefined => MAESTROS.find((m) => m.lecciones.includes(leccion));

/** Lo que hace a cada hora («area»: la de la rotación, D45; «yoga», «entrenar» y «clase»: lo que hace en ella). */
export type QueHaceMaestro = "dormir" | "desayuno" | "entrenar" | "yoga" | "clase" | "area" | "comida" | "descanso" | "cena" | "puesto" | "libre";

/**
 * SU JORNADA (licencia: las horas son nuestras, sobre el día de la tripulación de la ISS: unas 8,5 h de sueño, ~2 h de
 * ejercicio y las comidas juntos; NASA, «Daily life aboard the ISS»).
 * T21 (Berón 14:57, «son los encargados del sanctuary3… realizan jornadas»): sus horas de trabajo son las de la jornada
 * de los miembros (domain/roster.ts, la de las entrenadoras): tareas 9–11, 12–14 y 15–16 y comida 11–12. En las tareas
 * cada uno va a su **puesto** del entrenamiento de astronauta si tiene turno en ese bloque (data/encargados.ts).
 * D45 (Berón 2026-12-10: «en lugar de ser horas estáticas para todo el mundo se pueden juntar a la rotación de tareas, de
 * modo que nunca se llenarían»): el yoga, el entreno y la clase ya no son a la vez para todos: en sus horas de **área**
 * (7–9, 14–15, 18–19, y 16–18 si hoy no enseña los elementales) y en las de tareas sin turno, cada uno va al área que le
 * da la rotación (application/rotacion.ts `areaDe`: la sala de yoga, el gimnasio, la calistenia o el aula), con su grupo.
 * D46 («se supone que usan las mismas construcciones humanas; de hecho suelen pasar mayoritariamente en su forma
 * humana»): comen y hacen todo eso en los pisos humanos (data/areas-nave.ts), a talla humana; las ramas, solo para
 * dormir y descansar. De 16 a 18, si le toca, los elementales sobre el mar a los recién llegados (D7:
 * application/clase-elementales.ts). D7 (Berón 2026-12-08: «en su tiempo libre salen a volar, explorar y jugar con los
 * animales»): de 20 a 21:30, su tiempo libre, fuera de la montaña, en su forma de insecto (`FORMA_HUMANA`).
 */
export const JORNADA_MAESTRO: readonly Tramo<QueHaceMaestro>[] = [
  { desde: 0, que: "dormir", label: "duerme en su cama de la Residencia, a talla humana" },
  { desde: 6, que: "desayuno", label: "desayuna en el comedor, a talla humana" },
  { desde: 7, que: "area", label: "en el área que le da la rotación (yoga, gimnasio, calistenia o aula), a talla humana" },
  { desde: 9, que: "puesto", label: "dirige su puesto del entrenamiento de astronauta" },
  { desde: 11, que: "comida", label: "come en el comedor, a talla humana" },
  { desde: 12, que: "puesto", label: "dirige su puesto del entrenamiento de astronauta" },
  { desde: 14, que: "area", label: "en el área que le da la rotación (yoga, gimnasio, calistenia o aula), a talla humana" },
  { desde: 15, que: "puesto", label: "dirige su puesto del entrenamiento de astronauta" },
  { desde: 16, que: "clase", label: "si le toca, enseña los elementales sobre el mar; si no, en el área que le da la rotación (el aula, entre otras)" },
  { desde: 18, que: "area", label: "en el área que le da la rotación (yoga, gimnasio, calistenia o aula), a talla humana" },
  { desde: 19, que: "cena", label: "cena en el comedor, a talla humana" },
  { desde: 20, que: "libre", label: "tiempo libre fuera de la montaña" },
  { desde: 21.5, que: "descanso", label: "descansa en su cama de la Residencia" },
  { desde: 22, que: "dormir", label: "duerme en su cama de la Residencia, a talla humana" },
];
export const JORNADA_FUENTE = fact(1, "licencia", "nuestro: las horas de la jornada de los maestros, sobre el día de la tripulación de la ISS (NASA: ~8,5 h de sueño, ~2 h de ejercicio diario, comidas juntos) y, desde T21, los bloques de tareas de la jornada de los miembros (WorkRoster de Cold Sanctuary)");

/**
 * SU TALLA EN LOS PUESTOS (ficción, T21: «en el sanctuary3 ya hay magia disponible»): las salas del entrenamiento son a
 * la medida humana, así que al entrar en su puesto cada encargado se encoge con su hechizo a la talla de una persona
 * alta (la mosca de la fruta, que ya mide 1,2 m, crece hasta ella) y al salir vuelve a su tamaño.
 */
export const TALLA_PUESTO = TALLA_HUMANA.value;

/** Su ancho por metro de estatura, erguido y sin antenas (para su hechizo de talla: magia/domain/talla.ts). */
export function proporcionMaestro(id: string): Proporcion {
  const { m } = maestroMorf(id);
  const bs = bloquesMundo(m.esqueleto, marcos(m.esqueleto)).filter((b) => !b.id.startsWith("antena"));
  const xs = bs.flatMap((b) => b.esquinas.map((e) => e[0]));
  return { ancho: (Math.max(...xs) - Math.min(...xs)) / estatura(m) };
}

/**
 * SU FORMA HUMANA (ficción, D7, Berón 2026-12-08: «tienen forma humana por un hechizo que desactivan al salir de la
 * montaña»; fuera son insectos normales). Dentro de la montaña son insecto-humanos (erguidos, con brazos y manos:
 * fauna/data/morfologia/insecto-humano.ts); al salir por una compuerta deshacen el hechizo y quedan con la forma de su
 * especie (su morfología de fauna, al mismo tamaño), y al volver lo lanzan de nuevo antes de entrar.
 */
export { FORMA_HUMANA } from "@modules/magia/data/hechizos";

/** Lo que hace en su tiempo libre fuera (D7): vuela alrededor de la montaña, la explora a pie o juega con sus animales. */
export type Libre = "vuela" | "explora" | "juega";
export const LIBRE_TEXTO: Readonly<Record<Libre, string>> = {
  vuela: "vuela alrededor de la montaña",
  explora: "explora la montaña a pie",
  juega: "juega con los animales de la montaña",
};

/**
 * LO QUE DICEN SUS RÓTULOS en cada santuario (T64): en el 3, fuera de la montaña (o de la nube de su piso) son insectos;
 * en el 2, fuera de las burbujas, en el agua de la nave, son la criatura de su especie: nadan, exploran el fondo de la
 * esfera y juegan con la fauna abisal.
 */
export interface TextosMaestros {
  readonly libre: Readonly<Record<Libre, string>>;
  /** «tiempo libre fuera de la montaña, en su forma de insecto». */
  readonly tiempoLibre: string;
  readonly sale: string;
  readonly vuelve: string;
  readonly cruza: string;
  readonly aSalir: string;
  readonly aVolver: string;
  readonly porFuera: string;
}
export const TEXTOS_S3: TextosMaestros = {
  libre: LIBRE_TEXTO,
  tiempoLibre: "tiempo libre fuera de la montaña, en su forma de insecto",
  sale: "sale de la montaña y deshace su hechizo de forma humana: fuera es un insecto",
  vuelve: "vuelve a la montaña y lanza su hechizo de forma humana para entrar",
  cruza: "cruza el túnel de la compuerta",
  aSalir: "vuela a una compuerta para salir de la montaña",
  aVolver: "vuelve volando a la montaña",
  porFuera: "vuela por fuera de la montaña",
};
export const TEXTOS_S2: TextosMaestros = {
  libre: { vuela: "nada por el agua de la nave", explora: "explora el fondo de la esfera", juega: "juega con la fauna abisal" },
  tiempoLibre: "tiempo libre en el agua de la nave, con la forma de su especie",
  sale: "sale de la burbuja al agua y deshace su hechizo de forma humana: en el agua es la criatura de su especie",
  vuelve: "vuelve a una burbuja y lanza su hechizo de forma humana para entrar",
  cruza: "sale nadando por la puerta de la burbuja",
  aSalir: "va a la puerta de una burbuja para salir al agua",
  aVolver: "vuelve nadando a las burbujas",
  porFuera: "nada por el agua de la nave",
};
export const textosDe = (nivel: 2 | 3): TextosMaestros => (nivel === 2 ? TEXTOS_S2 : TEXTOS_S3);

/** Qué hace en su tiempo libre el día `day` (por turnos: cada día otra cosa, y no todos lo mismo). */
export const libreDe = (id: string, day: number): Libre => {
  // T75: los que viven fijos en el fondo (su especie no nada) pasan su tiempo libre en el fondo de la esfera.
  if (maestroDef(id)?.fijo) return "explora";
  const i = ordenMaestro(id);
  const k = (((i + Math.floor(day)) % 3) + 3) % 3;
  return (["vuela", "explora", "juega"] as const)[k]!;
};

/** El maestro que guía el yoga el día `day` (por turnos), entre los de su santuario. */
export const guiaDelDia = (day: number, nivel: 2 | 3 = 3): MaestroDef => {
  const L = maestrosDe(nivel);
  return L[((Math.floor(day) % L.length) + L.length) % L.length]!;
};

/** Un maestro y su tamaño (m, en el mundo). */
export interface Puesto {
  readonly def: MaestroDef;
  /** Su morfología de insecto-humano y cuántos metros mide un L de ella. */
  readonly m: Morfologia;
  readonly escala: number;
  /** Su estatura (m) y su escala humana (estatura / 1,7 m). */
  readonly est: number;
  readonly k: number;
}

/**
 * LOS MAESTROS EN LA NAVE (D34, T43; Berón 2026-12-09: «no recuerdo haber pedido que den clases en una tarima de la isla;
 * se supone que ya tenemos un piso de clase»): sin escuela propia. Duermen y descansan en las ramas de los cedros, a su
 * tamaño; lo demás lo hacen en los pisos humanos a talla humana (D46, T53: application/sitio-aula.ts).
 */
export interface MaestrosPlan {
  readonly puestos: readonly Puesto[];
  /** T64: el santuario: el 3 (los insectos) o el 2 (las criaturas acuáticas). */
  readonly nivel: 2 | 3;
}

/** La estatura humana con que se mide su escala humana (estatura / 1,7 m; nuestro). */
const HUMANO_M = 1.7;

const MORF = new Map<string, { m: Morfologia; est: number; escala: number }>();
/** La morfología de insecto-humano de una especie, su escala (m por L) y su estatura (m). Una vez por especie. */
export function maestroMorf(id: string): { m: Morfologia; est: number; escala: number } {
  let r = MORF.get(id);
  if (!r) {
    // T64: los del 2, su forma humana (criatura-humana.ts) y su tamaño gigante (`factorGigante`), por su largo (L).
    const s2 = FORMA_HUMANA_S2[id];
    const m = s2 ?? insectoHumano(morfologia(id)!);
    const escala = s2 ? morfologia(id)!.largo.valor * factorGigante(id) : INSECT_LENGTH[id]!.value * INSECT_SCALE.value;
    r = { m, escala, est: estatura(m) * escala };
    MORF.set(id, r);
  }
  return r;
}

/** Los maestros de un santuario con su tamaño (en el orden de su lista): los 17 insectos del 3 o los 15 del 2 (T64, T72). */
export function maestrosPlan(nivel: 2 | 3 = 3): MaestrosPlan {
  // T101 (D130): en el 2, detrás de los maestros, su emblema en su forma humana (EMBLEMA_S2).
  const puestos = [...maestrosDe(nivel), ...(nivel === 2 ? [EMBLEMA_S2] : [])].map((def) => {
    const d = maestroMorf(def.id);
    return { def, m: d.m, escala: d.escala, est: d.est, k: d.est / HUMANO_M };
  });
  return { puestos, nivel };
}
