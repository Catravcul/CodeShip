import type { Hechizo } from "../domain/grimorio";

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
  efecto: "cambia de tamaño: encoge a la talla humana para entrar en un área humana y recupera el suyo al salir",
  coste: 0.25,
  enfriamientoS: 8,
  duracionS: 1.5,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; T21: los encargados del santuario 3 encogen para entrar en sus puestos`,
};

/** El hechizo propio de un insecto encargado del santuario 3 (lo lanza en su duelo y lo enseña al quedar vinculado). */
const I = (ensena: string, id: string, nombre: string, efecto: string): Hechizo => ({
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
});

/** Los de los 17 insectos encargados (T21), en el orden de los maestros. */
export const HECHIZOS_INSECTOS: readonly Hechizo[] = [
  I("drosophila", "lectura-del-cuerpo", "Lectura del cuerpo", "ve las constantes de quien toca, como un reconocimiento entero de un vistazo"),
  I("saltamontes", "resorte", "Resorte", "aguanta las g apretando el cuerpo como sus patas cargadas"),
  I("hormiga", "cuerda-de-hormigas", "Cuerda de hormigas", "une a un equipo para mover juntos algo grande, como los buzos con quien entrena en el traje"),
  I("mariposa", "aire-de-las-cumbres", "Aire de las cumbres", "nota la falta de oxígeno antes que el cuerpo, y ve la piedra que no es de allí"),
  I("mariquita", "abrigo-del-grupo", "Abrigo del grupo", "guarda el calor del cuerpo y lo reparte en el refugio"),
  I("crisopa", "hilo-de-seda", "Hilo de seda", "cose un traje a medida y lo cierra sin fugas"),
  I("abeja", "rumbo-de-la-danza", "Rumbo de la danza", "ve el rumbo y la distancia al blanco como en el baile, para acoplar o posarse"),
  I("abejorro", "pelo-de-abejorro", "Pelo de abejorro", "abriga y presuriza: el aire del cuerpo no se escapa"),
  I("pelotero", "fuerza-de-escarabajo", "Fuerza de escarabajo", "el cuerpo aguanta su peso muchas veces multiplicado"),
  I("avispon", "centinela", "Centinela", "sabe quién llega y si cumple: la recepción y el tribunal"),
  I("mantis", "brazo-raptor", "Brazo raptor", "mueve un brazo lejano como el suyo: capturar un Cygnus con Canadarm2"),
  I("cucaracha", "viento-en-los-cercos", "Viento en los cercos", "nota el viento en altura y sabe cuándo abortar un lanzamiento"),
  I("asilido", "seis-manos", "Seis manos", "coordina varios mandos a la vez"),
  I("libelula", "chorro-de-ninfa", "Chorro de ninfa", "nada y flota sin cansarse, y sale del agua"),
  I("mosca", "halterio", "Halterio", "sabe dónde está arriba aunque no pese nada"),
  I("sirfido", "cernirse", "Cernirse", "se queda quieta flotando sin peso"),
  I("carronero", "uncion", "Unción", "limpia y cuida, como en la enfermería"),
];

/**
 * T22: el de cada poderoso del santuario 1 (sanctuary-one/data/poderosos.ts), que lo enseña al quedar vinculado en el
 * duelo amistoso: lo que su especie hace de verdad, llevado al extremo. Ficción.
 */
const P = (ensena: string, id: string, nombre: string, efecto: string, especie: string): Hechizo => ({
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
});
export const HECHIZOS_PODEROSOS_S1: readonly Hechizo[] = [
  P("lobo-solitario", "rastro", "Rastro", "sigue el rastro de quien busca aunque haya pasado hace horas", "el lobo sigue rastros de muchos kilómetros con el olfato"),
  P("oso-polar", "olfato-del-oso", "Olfato del oso", "huele lo que se esconde bajo la nieve y el hielo, aunque esté lejos", "el oso polar huele el respiradero de una foca bajo la nieve a más de un kilómetro (Stirling 1988)"),
  P("morsa", "bigotes-de-morsa", "Bigotes de morsa", "palpa en la oscuridad lo que hay en el fondo, cosa por cosa", "la morsa busca las almejas del fondo a ciegas con sus cientos de bigotes (Fay 1982)"),
  P("ballena", "canto-lejano", "Canto lejano", "habla con quien está muy lejos, a través del agua y del hielo", "el canto de la jorobada se oye a decenas de kilómetros (Payne & McVay 1971)"),
  P("lobos", "aullido-de-la-manada", "Aullido de la manada", "reúne a su equipo desde lejos y lo mueve a la vez, como uno", "la manada se reúne aullando y caza coordinada (Mech & Boitani 2003)"),
  P("orcas", "eco-de-orca", "Eco de orca", "ve con el eco lo que hay en el agua turbia o bajo el hielo", "las orcas se orientan y cazan con ecolocalización (Ford 2009)"),
];

/** Todos los hechizos del juego: la talla primero, luego los de los insectos y los de los poderosos del santuario 1. */
export const HECHIZOS: readonly Hechizo[] = [TALLA, ...HECHIZOS_INSECTOS, ...HECHIZOS_PODEROSOS_S1];

/** El hechizo que enseña un ser (el de un insecto encargado). */
export const hechizoQueEnsena = (quien: string): Hechizo | undefined => HECHIZOS.find((h) => h.ensena === quien);
