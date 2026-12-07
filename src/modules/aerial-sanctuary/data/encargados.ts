import type { Shift } from "../domain/roster";
import { MAESTROS, type MaestroDef } from "./maestros";

/**
 * LOS ENCARGADOS DEL SANTUARIO 3 (T21; Berón, 2026-12-07 14:57: «cuando dije que los insectos serían los maestros en
 * sanctuary3 me refería al entrenamiento de astronauta, la idea es que ellos son los encargados del sanctuary3 solo por
 * debajo de la magnate… en el sanctuary3 ya hay magia disponible, por eso las criaturas a superar ya pasan de ser
 * animales normales a ser animales mágicos que además son categorizados como humanos/hechiceros/miembros-del-sanctuary
 * pues cumplen las funciones de tales roles, realizan jornadas, inician a los nuevos y tal»).
 *
 * FICCIÓN: los 17 insectos gigantes (los maestros de data/maestros.ts, uno por especie) dirigen el entrenamiento de
 * astronauta: cada uno es el encargado de un puesto (o de dos) en los bloques de tareas de la jornada de los miembros
 * (domain/roster.ts: 9–11 y 15–16 la mañana, 12–14 el mediodía), da el reto, inicia a los nuevos y, en su puesto, se le
 * reta al **duelo amistoso** (data/duelos-insectos.ts): superarlos a todos abre el santuario 4. Las entrenadoras humanas (data/trainers.ts) se quedan con sus mismos turnos como **ayudantes**: manejan las
 * máquinas y preparan la sala (Fausto en la consola de la centrífuga, los médicos con el manguito…), que es su oficio en
 * Cold Sanctuary. Qué puesto lleva cada insecto es nuestro (**licencia**), elegido por lo que su especie hace de verdad
 * (**real**, con su fuente). Docs: docs/design/santuario3-puestos.md «Encargados».
 */
export interface Encargado {
  readonly id: string;
  readonly nombre: string;
  /** Su puesto en cada bloque de tareas (los mismos bloques que las ayudantes humanas). */
  readonly shift: Shift;
  /** Por qué su especie encaja en su puesto (real), con su fuente entre paréntesis. */
  readonly afinidad: string;
  /** Su hechizo (ficción): lo lanza en su duelo, y lo enseña a quien lo supera. */
  readonly hechizo: { readonly nombre: string; readonly hace: string };
  /** El puesto donde se le reta al duelo amistoso (uno de los suyos). */
  readonly duelo: number;
}

const def = (id: string): MaestroDef => MAESTROS.find((m) => m.id === id)!;
const E = (id: string, shift: Shift, afinidad: string, hechizo: [string, string], duelo = shift.manana ?? shift.mediodia!): Encargado => ({
  id,
  nombre: def(id).nombre,
  shift,
  afinidad,
  hechizo: { nombre: hechizo[0], hace: hechizo[1] },
  duelo,
});
const W = (p: string) => `Wikipedia, «${p}»`;

/** Los 17 encargados (el orden de MAESTROS). */
export const ENCARGADOS: readonly Encargado[] = [
  E("drosophila", { manana: 2 }, `unas tres cuartas partes de los genes de enfermedades humanas tienen su pareja en la mosca de la fruta: es el animal con que se estudia el cuerpo humano (Reiter et al. 2001, Genome Research 11)`, ["Lectura del cuerpo", "ve las constantes de quien toca, como un reconocimiento entero de un vistazo"]),
  E("saltamontes", { manana: 5 }, `despega con un salto de catapulta: carga la energía en sus patas y sale con una aceleración de muchas g (Bennet-Clark 1975, J. Exp. Biol. 63)`, ["Resorte", "aguanta las g apretando el cuerpo como sus patas cargadas"]),
  E("hormiga", { manana: 7, mediodia: 7 }, `las hormigas llevan juntas cargas que ninguna movería sola, turnándose al mando (Gelblum et al. 2015, Nature Communications 6)`, ["Cuerda de hormigas", "une a un equipo para mover juntos algo grande, como los buzos con quien entrena en el traje"]),
  E("mariposa", { manana: 11, mediodia: 4 }, `el apolo del Himalaya vive entre las piedras de las pedreras de 3000 a 5000 m, con poco oxígeno (${W("Parnassius epaphus")})`, ["Aire de las cumbres", "nota la falta de oxígeno antes que el cuerpo, y ve la piedra que no es de allí"], 4),
  E("mariquita", { manana: 12, mediodia: 12 }, `pasa el invierno en grupos apretados bajo las piedras y la hojarasca, aguantando el frío (${W("Coccinella septempunctata")})`, ["Abrigo del grupo", "guarda el calor del cuerpo y lo reparte en el refugio"]),
  E("crisopa", { manana: 13, mediodia: 11 }, `pone cada huevo en lo alto de un tallo de seda, y su larva («león de los pulgones») coge las presas con mandíbulas en hoz como pinzas (${W("Chrysopidae")})`, ["Hilo de seda", "cose un traje a medida y lo cierra sin fugas"], 13),
  E("abeja", { manana: 8, mediodia: 8 }, `aterriza manteniendo constante la velocidad con que el suelo pasa por sus ojos, y baila a las demás el rumbo y la distancia (Srinivasan et al. 2000, J. Exp. Biol. 203; von Frisch 1967)`, ["Rumbo de la danza", "ve el rumbo y la distancia al blanco como en el baile, para acoplar o posarse"]),
  E("abejorro", { manana: 4, mediodia: 13 }, `los abejorros alpinos siguen volando en una cámara a la presión de más de 9000 m (Dillon y Dudley 2014, Biology Letters 10), y su pelo es un abrigo (Heinrich 1979, «Bumblebee economics»)`, ["Pelo de abejorro", "abriga y presuriza: el aire del cuerpo no se escapa"], 4),
  E("pelotero", { mediodia: 5 }, `los escarabajos del estiércol están entre los insectos más fuertes por su peso (Knell y Allen 2004, Onthophagus taurus)`, ["Fuerza de escarabajo", "el cuerpo aguanta su peso muchas veces multiplicado"]),
  E("avispon", { manana: 1, mediodia: 1 }, `las avispas sociales guardan la entrada del nido y reconocen por el olor a las de su colonia (${W("Nestmate recognition")})`, ["Centinela", "sabe quién llega y si cumple: la recepción y el tribunal"]),
  E("mantis", { manana: 9 }, `caza con sus brazos raptores, que salen y cierran sobre la presa en un instante (${W("Mantis")})`, ["Brazo raptor", "mueve un brazo lejano como el suyo: capturar un Cygnus con Canadarm2"]),
  E("cucaracha", { manana: 10, mediodia: 10 }, `los pelos de sus cercos notan un soplo de viento y disparan su huida (Camhi y Tom 1978, J. Comp. Physiol. 128)`, ["Viento en los cercos", "nota el viento en altura y sabe cuándo abortar un lanzamiento"]),
  E("asilido", { mediodia: 9 }, `caza al vuelo atrapando con las seis patas (${W("Asilidae")})`, ["Seis manos", "coordina varios mandos a la vez"]),
  E("libelula", { manana: 3, mediodia: 3 }, `su ninfa vive bajo el agua y nada a chorro, echando el agua por detrás (Mill y Pickard 1975, J. Comp. Physiol. 97)`, ["Chorro de ninfa", "nada y flota sin cansarse, y sale del agua"]),
  E("mosca", { mediodia: 6 }, `sus halterios, las alas de atrás hechas maza, son giroscopios: así sabe hacia dónde gira en el aire (${W("Halteres")}; Pringle 1948)`, ["Halterio", "sabe dónde está arriba aunque no pese nada"]),
  E("sirfido", { manana: 6 }, `se cierne inmóvil en el aire y sale disparado (${W("Episyrphus balteatus")})`, ["Cernirse", "se queda quieta flotando sin peso"]),
  E("carronero", { mediodia: 2 }, `la pareja unta el cadáver que dará a sus larvas con secreciones que matan bacterias (Cotter y Kilner 2010, Ecological Entomology 35)`, ["Unción", "limpia y cuida, como en la enfermería"]),
];

export const encargadoById = (id: string): Encargado | undefined => ENCARGADOS.find((e) => e.id === id);
/** Los encargados de un puesto (en uno u otro bloque). */
export const encargadosDePuesto = (post: number): Encargado[] => ENCARGADOS.filter((e) => e.shift.manana === post || e.shift.mediodia === post);
/** Sus puestos, sin repetir. */
export const puestosDe = (e: Encargado): number[] => [...new Set([e.shift.manana, e.shift.mediodia].filter((x): x is number => x !== undefined))];

/** «a la langosta», «al avispón». */
export const aNombre = (e: { readonly nombre: string }): string => (e.nombre.startsWith("el ") ? `al ${e.nombre.slice(3)}` : `a ${e.nombre}`);

/** «La langosta» → «La langosta». */
export const Nombre = (e: { readonly nombre: string }): string => `${e.nombre[0]!.toUpperCase()}${e.nombre.slice(1)}`;

/**
 * SU CATEGORÍA (ficción, Berón 14:57): animales mágicos que el santuario cuenta como humanos, hechiceros y miembros,
 * porque hacen esos papeles (jornada, puestos, iniciar a los nuevos, hechizos). Solo la Magnate está por encima.
 */
export const CATEGORIA_ENCARGADO = {
  especie: "animal mágico",
  categorias: ["humano", "hechicero", "miembro del santuario"],
  papel: "encargado del santuario 3",
  porEncima: "la Magnate",
} as const;

/** La recepción de los nuevos: el centinela de la entrada (el avispón), de parte de la Magnate. */
export const RECEPCION = { id: "avispon", texto: "El avispón, el centinela, te recibe de parte de la Magnate y te asigna los puestos; cada encargado te acompaña al siguiente" } as const;
