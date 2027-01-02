import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import type { Rol } from "./ejercito";
import { HORARIO } from "./horario";
import { ROL } from "./roles";

/**
 * LA JORNADA EN LA GUERRA (Berón 2026-12-31: «los residentes tendrían que cumplirlas y se les vería moverse de un lugar a
 * otro como en la construcción que se lleva material y se coloca en su lugar, o en los guardias que deben cuidar a los
 * animales del santuario o los médicos y demás»; docs/design/macrocosmos.md §7.16). What fills each of the
 * hours of the working day (data/horario.ts): tasks, study, and in the free time the meal, a good time with one's own and home.
 * Whoever has nothing to do at home goes about it (domain/jornada-guerra.ts). Our numbers.
 */
export type Bloque = "tareas" | "estudio" | "comida" | "libre" | "casa";

/** What one carries from one place to the next. */
export type Carga = "material" | "comida" | "botiquin" | "muestras" | "plano";
/** Where a step is done: a building (the first of these that stands), the way round the base, its front, someone worn, or a herd of its land. */
export type Lugar = { readonly edificio: readonly string[] } | "ronda" | "lejos" | "frente" | "herido" | "manada";
export interface Paso {
  readonly en: Lugar;
  /** How long it stays there (s). */
  readonly s: number;
  /** What it brings there. */
  readonly lleva?: Carga;
  /** What it is at, in words, for its frame. */
  readonly dice: string;
}

const en = (...edificio: string[]): Lugar => ({ edificio });

export const PASOS: Readonly<Record<Exclude<Bloque, "tareas">, readonly Paso[]>> = {
  estudio: [{ en: en("biblioteca", "gimnasio", "principal"), s: 7, dice: "estudia" }, { en: en("gimnasio", "biblioteca", "principal"), s: 7, dice: "entrena" }],
  comida: [{ en: en("campos"), s: 7, dice: "va a comer" }],
  // (Berón 2027-01-01: «se valora mucho tener una buena vida… siguen pasando en familia y amigos en sus horas libres»)
  libre: [
    { en: en("residencias", "principal"), s: 9, dice: "está con su familia" },
    { en: "ronda", s: 4, dice: "pasea por el santuario" },
    { en: en("convivencia", "campos", "principal"), s: 9, dice: "queda con sus amistades" },
    // (The square of the Residencias, with the tourists: data/economia.ts `PLAZA`.)
    { en: en("residencias", "gimnasio", "principal"), s: 8, dice: "juega con sus amistades" },
    { en: en("biblioteca", "residencias", "principal"), s: 8, dice: "lee por gusto" },
  ],
  casa: [{ en: en("residencias", "principal"), s: 12, dice: "descansa en casa" }],
};
export const TAREAS: Readonly<Record<Rol, readonly Paso[]>> = {
  guerrero: [{ en: "ronda", s: 2, dice: "hace guardia" }, { en: "ronda", s: 2, dice: "hace guardia" }],
  medico: [{ en: en("hospital", "convivencia", "principal"), s: 3, dice: "prepara el botiquín" }, { en: "herido", s: 7, lleva: "botiquin", dice: "visita a los cansados" }],
  adepto: [{ en: en("invernadero", "campos", "taller"), s: 4, dice: "recoge muestras" }, { en: en("biblioteca", "principal"), s: 7, lleva: "muestras", dice: "estudia" }],
  estratega: [{ en: en("principal"), s: 4, dice: "prepara los planes" }, { en: "frente", s: 6, lleva: "plano", dice: "revisa la defensa" }],
  explorador: [{ en: "lejos", s: 1, dice: "vigila los alrededores" }, { en: "lejos", s: 1, dice: "vigila los alrededores" }],
};
/** The guards' other task: food for the animals of the sanctuary's land. */
export const CUIDA_ANIMALES: readonly Paso[] = [{ en: en("campos", "principal"), s: 3, dice: "recoge comida para los animales" }, { en: "manada", s: 7, lleva: "comida", dice: "cuida a los animales" }];

export const JORNADA_GUERRA = {
  /** Of the free time: the meal until this hour of it, and home from this one on. */
  comeH: 1.5,
  casaH: HORARIO.libreH * 0.6,
  /** Idle this long, one goes about the day; told to be somewhere, one first stays there a whole working day. */
  ocioS: 3,
  firmeS: ROL.jornadaS,
  /** One of every so many warriors goes to the animals at a time, at most so many. */
  guardias: { uno: 3, maximo: 2 },
  /** The guards' round, between the two rings of plots, the scouts', outside them, and the front (m from the main building). */
  rondaM: 49,
  lejosM: 74,
  frenteM: 49,
  /** A step one cannot get to in this long is left (s). */
  tardaS: 50,
  /** After a blow at home, everyone leaves the day's work and stays by the base this long (s). */
  alarmaS: 15,
  /** Those building or mending: so long at it (s) between two loads, brought from no further than this (m); and how far out of their way they go for the first (m). */
  obra: { entreS: 7, lejosM: 75, rodeoM: 45 },
} as const;

/**
 * What is worn at work in each building (Berón 2027-01-02: «los humanos/personajes no estaban usando los uniformes de sus
 * trabajos»): the uniform of its own trade, whatever the role of who works there. Which goes where is our choice.
 */
export const ROPA_EDIFICIO: Readonly<Record<string, UniformeId>> = {
  principal: "guardias", residencias: "camarero", campos: "cocina", invernadero: "electricista", taller: "mecanico", depuradora: "mecanico",
  gimnasio: "entrenamiento", biblioteca: "informatica", convivencia: "camarero", hospital: "medico", terminal: "mecanico", comandante: "huerto", "comandante-fuego": "electricista",
};
/** Building or mending, and with the animals: the same for everyone. */
export const ROPA_OBRA: UniformeId = "obra";
export const ROPA_ANIMALES: UniformeId = "guardias";
