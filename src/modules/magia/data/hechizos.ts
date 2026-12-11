import type { Hechizo } from "../domain/grimorio";
import type { EfectoDuelo, EfectoMundo } from "../domain/efectos";
import { ELEMENTALES, ELEMENTOS, type Elemento } from "../domain/elementales";

/**
 * LOS HECHIZOS DEL GRIMORIO (T23), comunes a todos los santuarios. FICCIÓN, inspirada en Cold Sanctuary
 * (`docs/sistemas/spell-genesis-and-sanctuary-progression.md`: «todo hechizo es una acción natural llevada a intensidad
 * extrema»): cada hechizo de un insecto es lo que su especie hace de verdad, llevado al extremo (la afinidad real está
 * en `aerial-sanctuary/data/encargados.ts`). Costes y enfriamientos: nuestros (licencia de juego).
 */
const CS = "Cold Sanctuary, docs/sistemas/capabilities-and-embodiment.md (Grimoire) y spell-genesis-and-sanctuary-progression.md";

/** El hechizo de talla: encoger para entrar en un área humana y crecer al salir (domain/talla.ts). */
export const TALLA: Hechizo = {
  id: "talla",
  nombre: "Talla",
  efecto: "cambia de tamaño: los insectos encogen a la talla humana para entrar en un área humana; tú creces a la de los insectos medianos donde cabes",
  coste: 0.25,
  enfriamientoS: 8,
  duracionS: 1.5,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; T21: los encargados del santuario 3 encogen para entrar en sus puestos`,
  mundo: { tipo: "talla" },
  // T54 (D49): de estado, sin límite de tiempo: crece al lanzarlo y vuelve a su tamaño al pulsarlo otra vez.
  estado: true,
  // Crecida aguanta mejor: los golpes apenas le hacen daño.
  duelo: "escudo",
};

/**
 * T45 (Berón 2026-12-09, D35: «Volar es un hechizo… se debe lanzar desde el grimorio»); T48 (2026-12-10, D40: «vamos a
 * quitar el cambio de gravedad, nos quedamos con un volar más normal y fácil de usar»): un vuelo sencillo
 * (magia/domain/vuelo.ts), sin andar por paredes. Lo enseña la recepción del 3 al llegar, con la talla; con el grimorio
 * magnate se tiene en todas partes. Cold Sanctuary: «moverse = piernas o levitación».
 */
export const VOLAR: Hechizo = {
  id: "volar",
  nombre: "Volar",
  efecto: "despegas y vuelas hasta que lo canceles: el joystick te lleva, A sube y X baja (mantener); tocar el suelo o el agua no te posa (bajo el agua sigues volando); ZR «Al suelo» te baja a andar y A te vuelve a subir; púlsalo otra vez para cancelarlo",
  coste: 0.15,
  enfriamientoS: 2,
  duracionS: 1,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; capabilities-and-embodiment.md: «moverse = piernas o levitación»; los humanos del santuario 3 vuelan (Berón 2026-11-28); sin cambio de gravedad (D40, 2026-12-10)`,
  mundo: { tipo: "volar" },
  // T54 (D49: «no deja de volar ni aunque toque suelo ni aunque esté bajo el agua… hacer clic de nuevo sobre el hechizo
  // para cancelarlo»): de estado, sin límite de tiempo.
  estado: true,
  // Alzar el vuelo aparta del golpe.
  duelo: "esquiva",
};

/**
 * T44: el hechizo de forma humana (D7, Berón 2026-12-08: los insectos gigantes «tienen forma humana por un hechizo que
 * desactivan al salir de la montaña»); T54 (2026-12-10, D49: «es un cambio a cualquier forma, no solo la humana; al
 * hacerle clic debería servir como un selector, mostrando las formas posibles»): el **Cambio de forma**, de estado. Su
 * valor es la forma tomada (domain/formas.ts, data/formas.ts: la humana y los 17 insectos de la nave); volver a la
 * natural lo cancela. Cada forma conserva rasgos de quien la toma (fauna/data/morfologia/rasgos-forma.ts). Los maestros
 * y la abeja lo usan para entrar en los pisos en forma humana y salir con la de su especie.
 */
export const CAMBIO_DE_FORMA: Hechizo = {
  id: "cambio-de-forma",
  nombre: "Cambio de forma",
  efecto: "tomas otra forma (la humana o la de un insecto de la nave) y conservas rasgos tuyos; elige en el selector, y tu forma natural para volver",
  coste: 0.2,
  enfriamientoS: 6,
  duracionS: 1.5,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; D7 de Berón (2026-12-08): los maestros toman forma humana dentro de la montaña; D34 (2026-12-09): la abeja se transforma en su forma humana; D49 (2026-12-10): un cambio a cualquier forma, conservando rasgos`,
  mundo: { tipo: "forma" },
  estado: true,
  // Cambiar de forma despista al otro.
  duelo: "esquiva",
};
/** T44: el nombre de antes (los maestros y la abeja lo usan para tomar la forma humana y deshacerla, D7). */
export const FORMA_HUMANA = CAMBIO_DE_FORMA;

// T31: lo que hace cada uno (domain/efectos.ts). Los segundos y los multiplicadores, nuestros.
const revelar = (que: "personas" | "animales" | "seres", radioM: number, segundos = 15): EfectoMundo => ({ tipo: "revelar", que, radioM, segundos });
const cuerpo = (paso: number, nado: number, segundos = 20): EfectoMundo => ({ tipo: "cuerpo", ...(paso > 1 ? { paso } : {}), ...(nado > 1 ? { nado } : {}), segundos });

/** El hechizo propio de un insecto encargado del santuario 3 (lo lanza en su duelo y lo enseña al quedar vinculado). */
const I = (ensena: string, id: string, nombre: string, efecto: string, mundo: EfectoMundo, duelo: EfectoDuelo): Hechizo => ({
  id,
  nombre,
  efecto,
  coste: 0.3,
  enfriamientoS: 20,
  duracionS: 1.2,
  ensena,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; la especie de quien lo enseña (aerial-sanctuary/data/encargados.ts)`,
  mundo,
  duelo,
});

/** Los de los 17 insectos encargados (T21), en el orden de los maestros. */
export const HECHIZOS_INSECTOS: readonly Hechizo[] = [
  I("drosophila", "lectura-del-cuerpo", "Lectura del cuerpo", "ve las constantes de quien toca, como un reconocimiento entero de un vistazo", revelar("personas", 40), "presagio"),
  I("saltamontes", "resorte", "Resorte", "aguanta las g apretando el cuerpo como sus patas cargadas", cuerpo(1.6, 1, 15), "esquiva"),
  I("hormiga", "cuerda-de-hormigas", "Cuerda de hormigas", "une a un equipo para mover juntos algo grande, como los buzos con quien entrena en el traje", revelar("personas", 120), "vinculo"),
  I("mariposa", "aire-de-las-cumbres", "Aire de las cumbres", "nota la falta de oxígeno antes que el cuerpo, y ve la piedra que no es de allí", { tipo: "medir", que: "aire" }, "aliento"),
  I("mariquita", "abrigo-del-grupo", "Abrigo del grupo", "guarda el calor del cuerpo y lo reparte en el refugio", { tipo: "cuidar", que: "compania" }, "calma"),
  I("crisopa", "hilo-de-seda", "Hilo de seda", "cose un traje a medida y lo cierra sin fugas", cuerpo(1, 1.5), "calma"),
  I("abeja", "rumbo-de-la-danza", "Rumbo de la danza", "ve el rumbo y la distancia al blanco como en el baile, para acoplar o posarse", { tipo: "rumbo", segundos: 30 }, "presagio"),
  I("abejorro", "pelo-de-abejorro", "Pelo de abejorro", "abriga y presuriza: el aire del cuerpo no se escapa", { tipo: "cuidar", que: "calma" }, "escudo"),
  I("pelotero", "fuerza-de-escarabajo", "Fuerza de escarabajo", "el cuerpo aguanta su peso muchas veces multiplicado", { tipo: "cuidar", que: "forma" }, "escudo"),
  I("avispon", "centinela", "Centinela", "sabe quién llega y si cumple: la recepción y el tribunal", revelar("seres", 80), "presagio"),
  I("mantis", "brazo-raptor", "Brazo raptor", "mueve un brazo lejano como el suyo: capturar un Cygnus con Canadarm2", revelar("animales", 60), "descarga"),
  I("cucaracha", "viento-en-los-cercos", "Viento en los cercos", "nota el viento en altura y sabe cuándo abortar un lanzamiento", cuerpo(1.3, 1), "presagio"),
  // T48 (D39: «creo que el hechizo de 6 brazos no ha hecho nada»): antes solo andaba ×1,3, sin verse. El asílido caza en
  // vuelo atrapando la presa con sus seis patas a la vez (una cesta de patas): a ella le salen cuatro brazos de luz.
  I("asilido", "seis-manos", "Seis manos", "coordina varios mandos a la vez: le salen cuatro brazos de luz que trepan con ella y, en el duelo, bloquean solos mientras ella juega", { tipo: "manos", brazos: 4, trepaM: 5.2, trepaX: 2, segundos: 30 }, "manos"),
  I("libelula", "chorro-de-ninfa", "Chorro de ninfa", "nada y flota sin cansarse, y sale del agua", cuerpo(1, 2), "esquiva"),
  I("mosca", "halterio", "Halterio", "sabe dónde está arriba aunque no pese nada", cuerpo(1.4, 1.2), "escudo"),
  I("sirfido", "cernirse", "Cernirse", "se queda quieta flotando sin peso", cuerpo(1, 1.6), "esquiva"),
  I("carronero", "uncion", "Unción", "limpia y cuida, como en la enfermería", { tipo: "cuidar", que: "calma" }, "aliento"),
];

/**
 * T22: el de cada poderoso del santuario 1 (sanctuary-one/data/poderosos.ts), que lo enseña al quedar vinculado en el
 * duelo amistoso: lo que su especie hace de verdad, llevado al extremo. Ficción.
 */
const P = (ensena: string, id: string, nombre: string, efecto: string, especie: string, mundo: EfectoMundo, duelo: EfectoDuelo): Hechizo => ({
  id,
  nombre,
  efecto,
  coste: 0.3,
  enfriamientoS: 20,
  duracionS: 1.2,
  ensena,
  santuario: 1,
  realidad: "ficcion",
  inspiracion: `${CS}; ${especie}`,
  mundo,
  duelo,
});
export const HECHIZOS_PODEROSOS_S1: readonly Hechizo[] = [
  P("lobo-solitario", "rastro", "Rastro", "sigue el rastro de quien busca aunque haya pasado hace horas", "el lobo sigue rastros de muchos kilómetros con el olfato", revelar("animales", 300), "presagio"),
  P("oso-polar", "olfato-del-oso", "Olfato del oso", "huele lo que se esconde bajo la nieve y el hielo, aunque esté lejos", "el oso polar huele el respiradero de una foca bajo la nieve a más de un kilómetro (Stirling 1988)", revelar("animales", 1000), "calma"),
  P("morsa", "bigotes-de-morsa", "Bigotes de morsa", "palpa en la oscuridad lo que hay en el fondo, cosa por cosa", "la morsa busca las almejas del fondo a ciegas con sus cientos de bigotes (Fay 1982)", revelar("animales", 30, 20), "presagio"),
  P("ballena", "canto-lejano", "Canto lejano", "habla con quien está muy lejos, a través del agua y del hielo", "el canto de la jorobada se oye a decenas de kilómetros (Payne & McVay 1971)", revelar("personas", 2000), "vinculo"),
  P("lobos", "aullido-de-la-manada", "Aullido de la manada", "reúne a su equipo desde lejos y lo mueve a la vez, como uno", "la manada se reúne aullando y caza coordinada (Mech & Boitani 2003)", revelar("personas", 500), "vinculo"),
  P("orcas", "eco-de-orca", "Eco de orca", "ve con el eco lo que hay en el agua turbia o bajo el hielo", "las orcas se orientan y cazan con ecolocalización (Ford 2009)", revelar("seres", 150), "presagio"),
];

/**
 * T31: los cuatro elementales (domain/elementales.ts; D7: los maestros los enseñan a los recién llegados en el aire,
 * sobre el mar; D38: se lanzan en cualquier sitio). Sin `ensena`: los enseña cualquier integrante que los sepa (D1). En el duelo, cada uno su juego: el
 * fuego, una luz que caza; el agua, la calma; el aire, esquivar; la tierra, un escudo. Ficción.
 */
const DUELO_ELEMENTAL: Readonly<Record<Elemento, EfectoDuelo>> = { fuego: "descarga", agua: "calma", aire: "esquiva", tierra: "escudo" };
export const HECHIZOS_ELEMENTALES: readonly Hechizo[] = ELEMENTOS.map((e) => ({
  id: ELEMENTALES[e].hechizo,
  nombre: ELEMENTALES[e].nombre,
  efecto: `${ELEMENTALES[e].como}; se lanza en cualquier sitio (los maestros lo enseñan sobre el mar)`,
  coste: 0.35,
  enfriamientoS: 6,
  duracionS: 1,
  santuario: 3,
  realidad: "ficcion" as const,
  inspiracion: `${CS}; magic-metabolism-progression.md (la reserva en julios y elementos); D7 de Berón (2026-12-08)`,
  mundo: { tipo: "elemental" as const, elemento: e },
  duelo: DUELO_ELEMENTAL[e],
}));

/**
 * Todos los hechizos del juego: la talla, volar y el cambio de forma primero, luego los de los insectos, los de los poderosos del santuario 1
 * y los elementales. Es el grimorio magnate (D35): un hechizo nuevo se añade aquí y entra solo en él
 * (hechizos.test.ts comprueba que ninguno queda fuera).
 */
export const HECHIZOS: readonly Hechizo[] = [TALLA, VOLAR, CAMBIO_DE_FORMA, ...HECHIZOS_INSECTOS, ...HECHIZOS_PODEROSOS_S1, ...HECHIZOS_ELEMENTALES];

/**
 * D35: lo que hace el grimorio magnate, en palabras (corto en la portada; entero en los ajustes generales). Cold
 * Sanctuary: la Magnate «conoce todos los hechizos» (docs/sistemas/jornada-y-rotacion.md).
 */
export const MAGNATE_CORTO = `Como la Magnate: tu grimorio tiene los ${HECHIZOS.length} hechizos que existen, volar incluido, en todos los santuarios y en el espacio`;
export const MAGNATE_TEXT = `Como la Magnate de Cold Sanctuary, que conoce todos los hechizos: tu grimorio tiene los ${HECHIZOS.length} que existen (la talla, volar, el cambio de forma, los de los insectos, los de los poderosos y los elementales), en todos los santuarios y en el espacio. Cada uno sigue pidiendo lo suyo: energía y enfriamiento`;

/** El hechizo que enseña un ser (el de un insecto encargado). */
export const hechizoQueEnsena = (quien: string): Hechizo | undefined => HECHIZOS.find((h) => h.ensena === quien);
