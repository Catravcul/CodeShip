/**
 * LOS MAESTROS DE UN SANTUARIO (Berón 2026-12-26 04:44, docs/canon/decisiones.md «guardianes, insignias y maestros»):
 * animales de la fauna del propio santuario que han obtenido inteligencia humana y poderes de hechicero, y por eso pueden
 * tomar forma humana; uno por cada especie. Nivel 2 del macrocosmos.
 *
 * Cada uno está junto al hogar de los suyos, a la distancia segura de su especie: de día, en su forma humana (con la
 * cabeza y la cola de su especie), recibe a quien llega y enseña su hechizo con un reto; de noche vuelve a su forma de
 * animal. Dónde está cada uno y sus horas son nuestros. Puro.
 */
export interface LeccionMaestro {
  /** Lo que su especie hace de verdad, en su orden: los pasos del reto. */
  readonly pasos: readonly string[];
  /** Pasos que no son suyos, entre las opciones. */
  readonly mal: readonly string[];
  readonly fuente: string;
}

export interface MaestroSantuario {
  /** Su especie: la de la fauna del escenario y de la librería de morfología. */
  readonly id: string;
  readonly nombre: string;
  /** Lo que enseña, en una línea. */
  readonly materia: string;
  /** La opción de hechizo que enseña («rastrear:rugido», magia/data/hechizos.ts). */
  readonly hechizo: string;
  readonly leccion: LeccionMaestro;
  /** Su forma humana: la estatura (m), el color de su piel o su pelo, el de su ropa y el de su pantalón. */
  readonly humana: { readonly altura: number; readonly piel: number; readonly ropa: number; readonly pantalon: number };
}

/** De día están en su forma humana; el resto, con los suyos, en la de animal (nuestro). */
export const HORAS_HUMANA = { desde: 6, hasta: 19 } as const;
export const formaA = (hora: number): "humana" | "animal" => (hora >= HORAS_HUMANA.desde && hora < HORAS_HUMANA.hasta ? "humana" : "animal");

/** Lo cerca que hay que estar de un maestro para que ofrezca su lección, m. */
export const ALCANCE_MAESTRO = 4;

export interface Puesto {
  readonly x: number;
  readonly z: number;
  /** Hacia dónde mira (rad, como rotation.y de su figura): de espaldas a los suyos, a quien llega. */
  readonly yaw: number;
}

/**
 * Su sitio: el primer punto firme alrededor del hogar de los suyos, a `lejos` metros de su centro o algo más, empezando
 * por el sur (por donde el Mapa deja a quien llega). `libre`: si se puede estar de pie allí. Sin ninguno, undefined.
 */
export function puestoDe(hogar: { readonly x: number; readonly z: number }, lejos: number, libre: (x: number, z: number) => boolean): Puesto | undefined {
  for (const r of [lejos, lejos + 10, lejos + 25, lejos + 50, lejos + 90, lejos + 150])
    for (let i = 0; i < 24; i++) {
      const a = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 12);
      const x = hogar.x + Math.cos(a) * r;
      const z = hogar.z + Math.sin(a) * r;
      if (libre(x, z)) return { x, z, yaw: Math.atan2(x - hogar.x, z - hogar.z) };
    }
  return undefined;
}

/** Su nombre dentro de una frase: «el león», y con «de», «del león» o «de la elefanta». */
export const enFrase = (m: MaestroSantuario): string => m.nombre.replace(/^(El|La) /, (a) => a.toLowerCase());
export const deQuien = (m: MaestroSantuario): string => `de ${enFrase(m)}`.replace(/^de el /, "del ");
