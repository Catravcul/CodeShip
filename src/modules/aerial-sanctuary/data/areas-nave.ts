import { fact } from "./sources";

/**
 * LAS CONSTRUCCIONES HUMANAS DE LA JORNADA (D45 y D46, Berón 2026-12-10). Las áreas a las que van los integrantes de la
 * nave del 3 (los 17 maestros, la abeja hechicera y las entrenadoras de la isla) fuera de sus puestos: los pisos del
 * santuario 1 que la nave tiene tal cual (data/montana.ts), cada uno por su id de Áreas y el id de la estación de su
 * piso, nunca por coordenadas (T51 los moverá a esferas flotantes). D46: «se supone que usan las mismas construcciones
 * humanas; de hecho suelen pasar mayoritariamente en su forma humana»: los maestros comen, entrenan, hacen yoga y dan
 * clase aquí, a talla humana, no en las ramas de los cedros.
 *
 * El AFORO de cada una sale de sus muebles (real: los pisos del santuario 1, sanctuary-one/data/floors): la sala de yoga
 * tiene 8 esterillas y la tarima de quien guía; el aula, 24 pupitres y la mesa del profesor; el comedor, «para 30». El del
 * gimnasio y la calistenia es nuestro (sus máquinas y estaciones dan para más). La rotación de las áreas
 * (application/rotacion.ts) nunca lo supera.
 */
export type AreaRotacion = "yoga" | "gimnasio" | "calistenia" | "aula";

export interface AreaNave {
  /** El área de Áreas (data/layout.ts) donde se hace. */
  readonly area: string;
  /** El área de la estación de alfombras de su piso (por donde se entra). */
  readonly piso: string;
  /** Cómo se dice («la sala de yoga»). */
  readonly nombre: string;
  /** Los muebles donde se ponen (un sitio en cada uno, o junto a él), por orden; sin ellos, alrededor del centro del área. */
  readonly sitios: readonly string[];
  /** Lo más que caben a la vez. */
  readonly aforo: number;
  readonly fuente: ReturnType<typeof fact>;
}

/** Las cuatro áreas de la rotación, en su orden (el grupo g va en la hora h del día d a la (g + h + d) mod 4). */
export const AREAS_ROTACION: readonly AreaRotacion[] = ["yoga", "gimnasio", "calistenia", "aula"];

export const AREAS_NAVE: Readonly<Record<AreaRotacion, AreaNave>> = {
  yoga: { area: "entrenamiento:piso-4", piso: "entrenamiento:piso-4", nombre: "la sala de yoga", sitios: ["yoga-tarima-occidental", "yoga-esterilla"], aforo: 9, fuente: fact(9, "real", "la sala de yoga occidental del santuario 1 (piso «Salas» de Entrenamiento): «Una clase: 8 esterillas, tarima del maestro y altar» (sanctuary-one/data/site.ts, floors/entrenamiento.ts yoga)") },
  gimnasio: { area: "entrenamiento:piso-1", piso: "entrenamiento:piso-1", nombre: "el gimnasio", sitios: ["gym-esterilla", "gym-cinta", "gym-eliptica", "gym-bici", "gym-remo-ergometro", "gym-escaladora", "gym-jaula", "gym-plataforma", "gym-smith", "gym-press-banca", "gym-banco-fid", "gym-prensa", "gym-jalon", "gym-press-pecho"], aforo: 30, fuente: fact(30, "licencia", "nuestro: el gimnasio del santuario 1 («dos o tres máquinas de cada tipo, peso libre, abdominales, spinning y cardio, en todo el piso»: unas 70 máquinas) da para 30 a la vez") },
  calistenia: { area: "entrenamiento:piso-2", piso: "entrenamiento:piso-2", nombre: "la calistenia, el parkour y el crossfit", sitios: ["cal-dominadas", "cal-paralelas", "cal-anillas", "cal-barras-bajas", "cal-fondos-v", "cal-paralelas-bajas", "cal-monkey-bars", "cal-bandera", "pk-cajon", "pk-bloques", "cf-plataforma", "cf-rig", "cf-kettlebells", "cf-cajones-pliometricos", "cf-balones", "cf-trineo", "gym-skierg", "gym-assault-bike", "gym-remo-ergometro"], aforo: 20, fuente: fact(20, "licencia", "nuestro: el piso de calistenia, parkour y crossfit del santuario 1 (parque de barras de ~20 × 12 m, sala de parkour de ~14 × 16 m y box de ~16 × 25 m) da para 20 a la vez") },
  aula: { area: "entrenamiento:aulas", piso: "ciencias:cima", nombre: "el aula", sitios: [], aforo: 25, fuente: fact(25, "real", "el aula del campus (el aula de historia de la cima de Ciencias del santuario 1): 24 pupitres y la mesa del profesor (aula para 24, guías del DfE BB103; floors/musica-aulas.ts)") },
};

/** El comedor (el anillo del Restaurante del santuario 1): todos comen a la vez a su hora. */
export const COMEDOR_NAVE: AreaNave = { area: "entrenamiento:restaurante", piso: "servicios:piso-1:anillo", nombre: "el comedor", sitios: ["comedor-mesa"], aforo: 30, fuente: fact(30, "real", "el comedor del Restaurante del santuario 1: «Cocina abierta en el centro y el comedor gourmet para 30 en su anillo» (sanctuary-one/data/site.ts)") };

/** Qué se hace en cada área (para la jornada y los rótulos). */
export const QUE_EN_AREA: Readonly<Record<AreaRotacion, "yoga" | "entrenar" | "clase">> = { yoga: "yoga", gimnasio: "entrenar", calistenia: "entrenar", aula: "clase" };
