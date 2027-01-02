import type { Task } from "@modules/tasks/application/task-list";
import type { S3Layout } from "../data/layout";
import { ENCARGADOS, RECEPCION } from "../data/encargados";
import { NBL_AGUA_MAQUINA } from "../data/cuartel-s2";
import { PUESTOS_DEL_PERMISO } from "@modules/saves/domain/permiso-cohete";

/**
 * Doménica's initiation as tasks (docs/design/santuario3-iniciacion.md §4.1–4.2): the thirteen posts in their order,
 * each at the machine of the island where it is done, with «Ir» to walk there. Every post has its challenge
 * (application/stations.ts: s3-iniciacion-1 and -2, and s3-lanzamiento for 10 and 13). Post 10 is followed from the
 * training island's mission control (the launch tree is inside the Electron's 300 m); post 13 is the suit-up, and
 * her launch day goes on at the crew pad's tower (application/launch.ts).
 */
export const POSTS: readonly { readonly n: number; readonly title: string; readonly machine: string; readonly copies: string }[] = [
  { n: 1, title: "Llegada y selección", machine: "medico-tribunal", copies: "requisitos y entrevistas de la NASA" },
  { n: 2, title: "Reconocimiento médico", machine: "medico-camilla", copies: "reconocimiento de larga duración" },
  { n: 3, title: "Natación y supervivencia en el agua", machine: "supervivencia-piscina", copies: "prueba de la NASA; Pensacola y Fairchild" },
  { n: 4, title: "Cámara hipobárica", machine: "medico-hipobarica", copies: "cámaras de Sonny Carter" },
  { n: 5, title: "Centrífuga", machine: "centrifuga-gondola", copies: "NASTAR y los perfiles de Dragon" },
  { n: 7, title: "Piscina de flotabilidad neutra", machine: "nbl-piscina", copies: "NBL de Houston" },
  // D119 (T95): the Il-76's parabolic flight becomes the NBL's spacewalk run in the ship's water (after the pool's suit-up).
  { n: 6, title: "Flotabilidad neutra en el agua de la nave", machine: NBL_AGUA_MAQUINA, copies: "el paseo de práctica de la NBL de Houston, con sus buzos de seguridad" },
  { n: 9, title: "Robótica", machine: "robotica-puesto", copies: "Centro de entrenamiento en robótica de la CSA (estación igual que la de la ISS)" },
  { n: 11, title: "Geología: meteoritos en hielo azul", machine: "glaciar-meteoritos", copies: "ANSMET" },
  { n: 12, title: "Supervivencia en frío", machine: "glaciar-supervivencia", copies: "Happy Camper, la escuela de campo antártica de EE. UU." },
  { n: 8, title: "Simuladores de Dragon y del LM", machine: "dragon-simulador", copies: "simuladores de Hawthorne; LMS y LLTV" },
  { n: 10, title: "Control de misión: lanzamiento de un Electron", machine: "control-director", copies: "la cuenta atrás de Rocket Lab; el control lejos de la plataforma, como Sea Launch" },
  { n: 13, title: "Integración y lanzamiento", machine: "trajes-puesto", copies: "Crew Dragon: el traje en el edificio de la tripulación, después el brazo de acceso, la cuenta atrás y la cita en órbita" },
];

/** What every post says until its challenge exists. */
export const IN_CONSTRUCTION = "En construcción: el reto de este puesto llega con las ramas de la iniciación";

/** The posts whose challenge exists (application/stations.ts). */
export const READY_POSTS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

/** After the suit-up, her launch day at the crew pad's tower (application/launch.ts): the last task of the initiation. */
export const LAUNCH_TASK = "s3-lanzamiento";
const LAUNCH_MACHINE = "plataforma-acceso";

/**
 * D119 (T95): which sanctuary does which posts. The 2 (the ship) has the Cuartel de entrenamiento: the ten posts that
 * give the permit for the 3's rocket (saves/domain/permiso-cohete.ts). The 3 keeps the glacier's field training (11 and
 * 12, where they still are) and the launch day: the suit-up (13) and the launch, with the permit.
 */
export function postsOf(nivel: 2 | 3): readonly number[] {
  return nivel === 2 ? PUESTOS_DEL_PERMISO : POSTS.map((p) => p.n).filter((n) => !PUESTOS_DEL_PERMISO.includes(n));
}

/** The posts of the cuartel (sanctuary 2): in the 3 their machines say they are done in the 2. */
export const enElCuartel = (post: number): boolean => PUESTOS_DEL_PERMISO.includes(post);

export function initiationTasks(layout: S3Layout, nivel: 2 | 3 = 3): Task[] {
  const posts = postTasks(layout, postsOf(nivel));
  if (nivel === 2) return posts;
  const tower = layout.machines.find((q) => q.id === LAUNCH_MACHINE);
  if (!tower) throw new Error(`Falta la máquina ${LAUNCH_MACHINE} del lanzamiento`);
  const launch: Task = {
    id: LAUNCH_TASK,
    group: "iniciacion",
    title: `${posts.length + 1}. Lanzamiento`,
    detail: `${tower.label}, en la plataforma de tripulación: con el traje puesto (puesto 13), la torre, el brazo de acceso y la sala blanca, la cuenta atrás, el ascenso y la cita con la Starship en órbita baja; después, el viaje a Bennu`,
    place: { vehicle: tower.island, spot: "isla", area: tower.area, point: tower.point },
  };
  return [...posts, launch];
}

/**
 * «; después, el duelo amistoso con el insecto que lo dirige» (T21), si aquí se reta a alguno. Desde D1 los puestos
 * rotan cada día (application/rotacion.ts): quién lo dirige hoy lo dice su máquina, no esta lista.
 */
function duelosEn(post: number): string {
  const n = ENCARGADOS.filter((e) => e.duelo === post).length;
  return n ? `; después, el duelo amistoso con el insecto que lo dirige${n > 1 ? " (aquí se reta a uno por la mañana y a otro a mediodía)" : ""}` : "";
}

/** D1 (Berón 2026-12-08): «todos los integrantes saben hacer todo… las entrenadoras humanas no son ayudantes, son iguales». */
export const DIRIGEN = "Lo dirigen juntos un insecto encargado y una persona de turno, iguales; los puestos rotan cada día (quién está hoy lo dice su máquina)";

function postTasks(layout: S3Layout, which: readonly number[]): Task[] {
  // The glacier's posts (11, 12) only where the 3 still has their machines; the cuartel's must all be there.
  const here = POSTS.filter((p) => which.includes(p.n) && (enElCuartel(p.n) || p.n === 13 || layout.machines.some((q) => q.id === p.machine)));
  return here.map((p, i) => {
    const m = layout.machines.find((q) => q.id === p.machine);
    if (!m) throw new Error(`Falta la máquina ${p.machine} del puesto ${p.n}`);
    return {
      id: `s3-puesto-${p.n}`,
      group: "iniciacion",
      title: `${i + 1}. ${p.title}`,
      detail: `${i === 0 ? `${RECEPCION.texto}. ` : ""}Puesto ${p.n}, ${m.label} (copia: ${p.copies}). ${READY_POSTS.includes(p.n) ? `${DIRIGEN}; el reto se empieza en su máquina${duelosEn(p.n)}` : IN_CONSTRUCTION}`,
      place: { vehicle: m.island, spot: "isla", area: m.area, point: m.point },
    };
  });
}
