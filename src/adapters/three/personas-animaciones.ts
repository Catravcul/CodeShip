import { ASANAS, ASANA_SEQUENCES, asanaById } from "@modules/body/data/asanas";
import { EXERCISE_MOTIONS } from "@modules/body/data/exercise-motions";
import { POSTURAS, type Tecnica } from "@modules/combate/data/posturas";
import type { StepAction } from "@modules/chores/domain/step-visual";
import { CATEGORY_LABEL, MOTIONS, type AnimationCategory, type MotionId } from "@modules/sanctuary-one/data/animaciones";
import { BUCEO, NUCLEAR, UNIFORMES, workOutfit, type Outfit, type UniformeId } from "@modules/sanctuary-one/domain/ropa";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { lookOf, DOMENICA_LOOK } from "@modules/sanctuary-one/data/looks";
import { POSES, type CubeFigure, type PoseAngles } from "./interior/figure";
import { gesture, motion, STEP_SECONDS } from "./interior/step-show";
import { JEFES } from "@modules/jefes/data/jefes";
import { modeloDePersona, type PersonaModelada } from "./persona-modelo";
import { CUERPO_EL, CUERPO_ELLA, type CuerpoWendigo } from "./wendigo";

/**
 * EL CATÁLOGO DE HUMANOS (Berón 2026-12-23: «puedes agregar otro catálogo de humanos como el que tenemos de animales, así
 * además comprobamos animaciones, comportamientos, etc»). Lo que la galería `?personas` (src/personas-galeria.ts) enseña,
 * sacado de los mismos datos y funciones que usa el juego, nunca copiado: las personas son las del santuario 1 (`STAFF`)
 * y Doménica, cada una con su figura del juego (`personFigure`, que le pone su modelo de Blender en cuanto carga); las
 * animaciones son las de la figura (`walk`, `run`, `swim`, `fly`, `jump`, `POSES`, `asana`, `exercise`), las del catálogo
 * de animaciones del 1 (`MOTIONS`, por su `motion()`), los pasos de los retos (`gesture()`) y las posturas del ring
 * (`POSTURAS`); los comportamientos encadenan esas mismas animaciones con su movimiento por el suelo. Si un modelo o una
 * animación cambia en el juego, cambia aquí sola. La prueba (personas-animaciones.test.ts) falla si algo del juego queda
 * fuera del catálogo.
 */

// ── Las personas ─────────────────────────────────────────────────────────────────────────────

export interface PersonaCatalogo {
  /** Su nombre en el juego (lo que recibe `personFigure`). */
  readonly nombre: string;
  /** Cómo se lee en la lista. */
  readonly rotulo: string;
  /** Su modelo de Blender (public/modelos/personas/<id>.glb), si lo tiene. */
  readonly modelo?: PersonaModelada;
  readonly altura: number;
  /**
   * A final boss's freed form that is no person on the game's skeleton but a beast with its own bones
   * (adapters/three/wendigo.ts): whose body it is. It stands as in its sanctuary, with neither clothes nor a person's
   * animations.
   */
  readonly bestia?: CuerpoWendigo;
}

/** How tall a final boss stands freed (modules/jefes/data/jefes.ts). */
const altoLiberado = (id: string): number => JEFES.find((j) => j.id === id)!.alto.liberada;

/** Los nombres del juego que se leen de otro modo (el GameObject de Tote en Cold Sanctuary; Julian es «Yulito» para Berón). */
const ROTULO: Readonly<Record<string, string>> = { JefeConstruccion: "Tote (jefe de construcción)", Julian: "Julian (Yulito)" };

/** Doménica primero, luego el personal del santuario 1 por orden alfabético, y los jefes finales. */
export const PERSONAS_CATALOGO: readonly PersonaCatalogo[] = [
  { nombre: "Doménica", rotulo: "Doménica", modelo: modeloDePersona("Doménica"), altura: DOMENICA_LOOK.height },
  ...[...STAFF]
    .sort((a, b) => (ROTULO[a] ?? a).localeCompare(ROTULO[b] ?? b, "es"))
    .map((n) => ({ nombre: n, rotulo: ROTULO[n] ?? n, modelo: modeloDePersona(n), altura: lookOf(n).height })),
  // The pole's guardian as a man (his sheet, Berón 2026-12-26), and freed: a beast of bone (Berón 2026-12-27: «en el
  // catálogo de humanos debes agregar sus formas liberadas, ahora mismo puedo ver de los sabana»).
  { nombre: "Wendigo", rotulo: "El Wendigo (forma humana)", modelo: modeloDePersona("Wendigo"), altura: lookOf("Wendigo").height },
  { nombre: "Wendigo libre", rotulo: "El Wendigo (forma liberada)", altura: altoLiberado("wendigo"), bestia: CUERPO_EL },
  // The pole's other final boss (Berón 2026-12-26: «en cada santuario tendremos 2 jefes-finales, un hombre y una mujer»), from her sheet.
  { nombre: "Wendigo mujer", rotulo: "La Wendigo (forma humana)", modelo: modeloDePersona("Wendigo mujer"), altura: lookOf("Wendigo mujer").height },
  { nombre: "Wendigo mujer libre", rotulo: "La Wendigo (forma liberada)", altura: altoLiberado("wendigo-mujer"), bestia: CUERPO_ELLA },
  // The Savannah's two final bosses, in both their forms.
  ...([["Sabana mujer", "La Wendigo de la Sabana (forma humana)"], ["Sabana mujer libre", "La Wendigo de la Sabana (forma liberada)"], ["Sabana hombre", "El Wendigo de la Sabana (forma humana)"], ["Sabana hombre libre", "El Wendigo de la Sabana (forma liberada)"]] as const).map(
    ([nombre, rotulo]) => ({ nombre, rotulo, modelo: modeloDePersona(nombre), altura: lookOf(nombre).height }),
  ),
];

// ── La ropa ──────────────────────────────────────────────────────────────────────────────────

/** Un sitio de trabajo de cada uniforme (su `workOutfit`), o el traje que se pone fuera de un piso (buceo, planta nuclear). */
const SITIO_DE: Readonly<Record<UniformeId, string | Outfit>> = {
  obra: "construccion",
  entrenamiento: "gimnasio",
  quirofano: "hospital",
  medico: "hospital-veterinario",
  sanitario: "hospital-urgencias",
  cocina: "cocina",
  mecanico: "mecanica",
  camarero: "restaurante",
  electricista: "taller-molino",
  buceo: BUCEO,
  huerto: "huerto",
  informatica: "informatica",
  nuclear: NUCLEAR,
  guardias: "guardia",
};

/** En el restaurante, quien tiene un nombre de suma impar sirve en sala (workOutfit): «A» (65) lleva el de camarero. */
const CAMARERO = (): Outfit | undefined => workOutfit("restaurante", "A");

export interface RopaCatalogo {
  readonly id: UniformeId | "propia";
  readonly nombre: string;
  readonly outfit?: Outfit;
}

/** Su ropa y cada uniforme de las fichas PER-001 (el mismo Outfit que se pone en su sitio de trabajo). */
export const ROPAS: readonly RopaCatalogo[] = [
  { id: "propia", nombre: "Su ropa" },
  ...UNIFORMES.map((u): RopaCatalogo => {
    const s = SITIO_DE[u];
    const o = u === "camarero" ? CAMARERO() : typeof s === "string" ? workOutfit(s) : s;
    return { id: u, nombre: o?.label ?? u, outfit: o };
  }),
];

// ── Las animaciones ──────────────────────────────────────────────────────────────────────────

/** Dónde está y hacia dónde mira la persona en el suelo (los comportamientos que se desplazan). */
export interface Lugar {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rumbo: number;
}

export interface AnimacionCatalogo {
  readonly id: string;
  readonly nombre: string;
  readonly grupo: string;
  /** Una línea de qué hace o de dónde sale. */
  readonly nota?: string;
  /** Al elegirla (una asana o una máquina se ponen una vez). */
  readonly empezar?: (f: CubeFigure) => void;
  /** Cada fotograma, con `t` segundos desde que empezó, antes de `f.update(dt, k)`. */
  readonly paso?: (f: CubeFigure, t: number) => void;
  /** La rapidez con que la figura sigue la postura (`update`'s k): alta en los ciclos rápidos. */
  readonly k?: number;
  /** Dónde va (los que se desplazan); sin él, en el centro mirando a la cámara. */
  readonly lugar?: (t: number) => Lugar;
  /** Lo que se está haciendo ahora (los comportamientos encadenados), para el rótulo. */
  readonly ahora?: (t: number) => string;
}

const QUIETO: Lugar = { x: 0, y: 0, z: 0, rumbo: 0 };
const pose = (p: PoseAngles) => (f: CubeFigure) => f.poseAngles(p);

/** Velocidades reales: andar ~1,4 m/s (Bohannon 1997), trotar ~3 m/s, nadar crol ~1 m/s; las vueltas, en un círculo. */
const ANDAR_MS = 1.4;
const CORRER_MS = 3.5;
const NADAR_MS = 1;
const VOLAR_MS = 4;
/** En un círculo de radio r a v m/s: el sitio y el rumbo (tangente) a los t s. */
const enCirculo = (r: number, v: number, y = 0) => (t: number): Lugar => {
  const a = (v * t) / r;
  return { x: r * Math.sin(a), y, z: r * Math.cos(a) - r, rumbo: a + Math.PI / 2 };
};

/** Las fases del salto a todo esfuerzo (figure.ts `jump`), con su vuelo: 0,45 m de alto, ~0,6 s en el aire. */
const SALTO = [
  { fase: "agacharse", hasta: 0.5 },
  { fase: "impulso", hasta: 0.7 },
  { fase: "recoger", hasta: 1.0 },
  { fase: "bajar", hasta: 1.3 },
  { fase: "amortiguar", hasta: 1.7 },
] as const;
const CICLO_SALTO = 2.4;
const saltoEn = (t: number) => {
  const c = t % CICLO_SALTO;
  const fase = SALTO.find((s) => c < s.hasta)?.fase ?? "amortiguar";
  // En el aire entre el impulso y la llegada (0,7–1,3 s): una parábola de 0,45 m.
  const k = (c - 0.7) / 0.6;
  const y = k > 0 && k < 1 ? 0.45 * 4 * k * (1 - k) : 0;
  return { fase, y };
};

/** Los nombres de las posturas de `POSES` (figure.ts). */
export const POSE_NOMBRE: Readonly<Record<string, string>> = {
  stand: "De pie",
  prayer: "Manos en oración",
  "arms-up": "Brazos arriba",
  fold: "Flexión adelante",
  lunge: "Zancada",
  plank: "Plancha",
  "eight-limbs": "Ocho apoyos",
  cobra: "Cobra",
  "down-dog": "Perro boca abajo",
  "neck-down": "Cuello abajo",
  "neck-up": "Cuello arriba",
  "neck-turn": "Cuello girado",
  "neck-tilt": "Cuello ladeado",
  "neck-circle": "Círculo de cuello",
  lotus: "Loto (sentada en la esterilla)",
  float: "Postura neutra en ingravidez",
  shoulders: "Hombros atrás",
  hold: "Agarrada a un pasamanos (0 g)",
  push: "Impulsarse (0 g)",
  glide: "Planear de cabeza (0 g)",
  reach: "Alcanzar un pasamanos (0 g)",
  brace: "Apoyada en una pared (0 g)",
  sit: "Sentada",
  "sit-reach": "Sentada, un brazo delante",
  "sit-dizzy": "Sentada y mareada (hipoxia)",
  supine: "Tumbada boca arriba",
  swim: "Postura de nado",
  tread: "Flotando en el agua",
  "reach-one": "De pie, un brazo delante",
  "sit-recline": "Recostada (centrífuga, cápsula)",
  "sit-hands": "Sentada con las manos en los mandos",
  "stand-hands": "De pie con las manos en los mandos",
  kneel: "De rodillas",
  ride: "En la moto de nieve",
  prone: "Boca abajo sobre los codos",
  write: "Escribiendo en una carpeta",
};

/** Los nombres de los pasos de los retos (step-show.ts `gesture`, chores/domain/step-visual.ts). */
export const PASO_NOMBRE: Readonly<Record<Exclude<StepAction, "postura" | "entrenar">, string>> = {
  tomar: "Tomar algo",
  lavar: "Lavar",
  cortar: "Cortar",
  cascar: "Cascar un huevo",
  batir: "Batir",
  remover: "Remover",
  verter: "Verter",
  calentar: "Calentar",
  hervir: "Hervir",
  hornear: "Hornear (agachada)",
  moler: "Moler",
  amasar: "Amasar",
  sazonar: "Sazonar",
  reposar: "Dejar reposar",
  emplatar: "Emplatar",
  regar: "Regar",
  agitar: "Agitar",
  cosechar: "Cosechar",
  servir: "Dar de comer (agachada)",
  mimar: "Mimar a un animal",
  jugar: "Jugar (lanzar)",
  programar: "Programar",
  revisar: "Revisar",
  reparar: "Reparar",
  curar: "Curar",
  saco: "Meterse en el saco de dormir",
  luz: "Apagar la luz",
  dormir: "Dormir (en 0 g)",
  gesto: "Gesto con las manos",
};
const SITIO_PASO: Partial<Record<StepAction, string>> = { hornear: "horno", servir: "suelo" };
const pasoDe = (a: StepAction) => (f: CubeFigure, t: number) =>
  f.poseAngles(gesture({ action: a, place: SITIO_PASO[a] ?? "objetivo" }, (t % STEP_SECONDS) / STEP_SECONDS, t, a === "servir" || a === "mimar"));

const MOVERSE: AnimacionCatalogo[] = [
  { id: "quieta", nombre: "Quieta", grupo: "Moverse", paso: pose(POSES.stand!) },
  { id: "andar", nombre: "Andar", grupo: "Moverse", nota: "En el sitio, con el paso del juego (3 rad por metro)", paso: (f, t) => f.walk(t * ANDAR_MS * 3, 1) },
  { id: "correr", nombre: "Correr", grupo: "Moverse", nota: "El sprint de la figura (effort.ts)", k: 16, paso: (f, t) => f.run(t * CORRER_MS * 2.2) },
  { id: "saltar", nombre: "Saltar", grupo: "Moverse", nota: "Las cinco fases del salto a todo esfuerzo, con su vuelo", k: 12, paso: (f, t) => f.jump(saltoEn(t).fase), lugar: (t) => ({ ...QUIETO, y: saltoEn(t).y }) },
  { id: "nadar", nombre: "Nadar a crol", grupo: "Moverse", k: 16, paso: (f, t) => f.swim(t * 4.5, true) },
  { id: "flotar", nombre: "Mantenerse a flote", grupo: "Moverse", k: 16, paso: (f, t) => f.swim(t * 4.5, false) },
  { id: "volar", nombre: "Volar (control de gravedad)", grupo: "Moverse", nota: "El vuelo del santuario 3", k: 16, paso: (f, t) => f.fly(t * 4.5, true, { climb: 0 }), lugar: () => ({ ...QUIETO, y: 0.6 }) },
  { id: "volar-rapido", nombre: "Volar rápido (superhéroe)", grupo: "Moverse", k: 16, paso: (f, t) => f.fly(t * 4.5, true, { superhero: true }), lugar: () => ({ ...QUIETO, y: 0.6 }) },
  { id: "volar-quieta", nombre: "Flotar en el aire", grupo: "Moverse", k: 16, paso: (f, t) => f.fly(t * 4.5, false), lugar: () => ({ ...QUIETO, y: 0.6 }) },
];

const POSTURAS_FIGURA: AnimacionCatalogo[] = Object.entries(POSES)
  .filter(([k]) => k !== "stand")
  .map(([k, p]) => ({ id: `pose:${k}`, nombre: POSE_NOMBRE[k] ?? k, grupo: "Posturas", paso: pose(p) }));

const YOGA: AnimacionCatalogo[] = ASANAS.map((a) => ({
  id: `asana:${a.id}`,
  nombre: a.name,
  grupo: "Yoga (asanas)",
  nota: `Con su IK y su respiración; datos de Cold Sanctuary (${a.source})`,
  empezar: (f: CubeFigure) => f.asana(a, 2),
}));

const MAQUINAS_NAVE: AnimacionCatalogo[] = EXERCISE_MOTIONS.map((m) => ({
  id: `ejercicio:${m.id}`,
  nombre: m.name,
  grupo: "Ejercicio en la nave (ISS)",
  empezar: (f: CubeFigure) => f.exercise(m),
}));

/** El catálogo de animaciones del 1 (animaciones.ts), por su categoría. */
const CATALOGO_S1: AnimacionCatalogo[] = (Object.keys(MOTIONS) as MotionId[]).map((id) => {
  const m = MOTIONS[id];
  return { id: `mov:${id}`, nombre: m.label, grupo: CATEGORY_LABEL[m.category as AnimationCategory], nota: m.does, paso: (f: CubeFigure, t: number) => f.poseAngles(motion(id, t)) };
});

const PASOS: AnimacionCatalogo[] = (Object.keys(PASO_NOMBRE) as (keyof typeof PASO_NOMBRE)[]).map((a) => ({
  id: `paso:${a}`,
  nombre: PASO_NOMBRE[a],
  grupo: "Pasos de los retos",
  nota: "Lo que hace al resolver un paso de un reto (step-show.ts)",
  paso: pasoDe(a),
}));

const COMBATE: AnimacionCatalogo[] = (Object.keys(POSTURAS) as Tecnica[]).map((k) => ({
  id: `combate:${k}`,
  nombre: POSTURAS[k].nombre,
  grupo: "Combate (ring)",
  nota: POSTURAS[k].como,
  paso: pose(POSTURAS[k].postura as PoseAngles),
}));

// ── Los comportamientos: animaciones del juego encadenadas, con su movimiento ─────────────────

interface Tramo {
  readonly s: number;
  readonly nombre: string;
  readonly empezar?: (f: CubeFigure) => void;
  readonly paso?: (f: CubeFigure, t: number) => void;
}

/** Una cadena de tramos que se repite: cada uno empieza (una vez) al llegar su turno. */
function cadena(id: string, nombre: string, nota: string, tramos: readonly Tramo[], extra: Partial<AnimacionCatalogo> = {}): AnimacionCatalogo {
  const total = tramos.reduce((s, x) => s + x.s, 0);
  const en = (t: number): { i: number; dentro: number } => {
    let c = t % total;
    for (let i = 0; i < tramos.length; i++) {
      if (c < tramos[i]!.s) return { i, dentro: c };
      c -= tramos[i]!.s;
    }
    return { i: tramos.length - 1, dentro: 0 };
  };
  const vistos = new WeakMap<CubeFigure, number>();
  return {
    id: `conducta:${id}`,
    nombre,
    grupo: "Comportamientos",
    nota,
    empezar: (f) => vistos.set(f, -1),
    paso: (f, t) => {
      const { i, dentro } = en(t);
      const tr = tramos[i]!;
      const vuelta = Math.floor(t / total) * tramos.length + i;
      if (vistos.get(f) !== vuelta) {
        vistos.set(f, vuelta);
        tr.empezar?.(f);
      }
      tr.paso?.(f, dentro);
    },
    ahora: (t) => tramos[en(t).i]!.nombre,
    ...extra,
  };
}

const asanaTramo = (id: string, label: string, s = 5): Tramo => {
  const a = asanaById(id);
  return { s, nombre: label, empezar: a ? (f) => f.asana(a, 2) : undefined };
};
const movTramo = (id: MotionId, s = 6): Tramo => ({ s, nombre: MOTIONS[id].label, paso: (f, t) => f.poseAngles(motion(id, t)) });
const pasoTramo = (a: keyof typeof PASO_NOMBRE): Tramo => ({ s: STEP_SECONDS, nombre: PASO_NOMBRE[a], paso: pasoDe(a) });
const golpeTramo = (k: Tecnica, s = 0.9): Tramo => ({ s, nombre: POSTURAS[k].nombre, paso: pose(POSTURAS[k].postura as PoseAngles) });

/** Pasear y parar a mirar: 8 s andando en un círculo de 2,5 m, 3 s quieta. */
const PASEO_R = 2.5;
const paseo = (t: number): Lugar => {
  const c = t % 11;
  const vuelta = Math.floor(t / 11) * 8;
  return enCirculo(PASEO_R, ANDAR_MS)(vuelta + Math.min(c, 8));
};

const COMPORTAMIENTOS: AnimacionCatalogo[] = [
  cadena("pasear", "Pasear", "Anda a 1,4 m/s por un círculo de 2,5 m y se para a mirar", [
    { s: 8, nombre: "Andando", paso: (f, t) => f.walk(t * ANDAR_MS * 3, 1) },
    { s: 3, nombre: "Parada, mirando", paso: (f, t) => f.poseAngles({ ...POSES.stand!, headY: 0.6 * Math.sin(t * 1.5) }) },
  ], { lugar: paseo }),
  { id: "conducta:correr", nombre: "Correr en círculo", grupo: "Comportamientos", nota: "A 3,5 m/s por un círculo de 4 m", k: 16, paso: (f, t) => f.run(t * CORRER_MS * 2.2), lugar: enCirculo(4, CORRER_MS) },
  { id: "conducta:nadar", nombre: "Nadar en círculo", grupo: "Comportamientos", nota: "Crol a 1 m/s por un círculo de 3 m", k: 16, paso: (f, t) => f.swim(t * 4.5, true), lugar: enCirculo(3, NADAR_MS) },
  { id: "conducta:volar", nombre: "Volar en círculo", grupo: "Comportamientos", nota: "Por encima del suelo, en un círculo de 5 m", k: 16, paso: (f, t) => f.fly(t * 4.5, true, { climb: 0.15 * Math.sin(t * 0.7) }), lugar: (t) => ({ ...enCirculo(5, VOLAR_MS)(t), y: 1.2 + 0.6 * Math.sin(t * 0.7) }) },
  cadena("saltos", "Saltar tres veces y descansar", "Tres saltos seguidos y una pausa de pie", [
    { s: CICLO_SALTO * 3, nombre: "Saltando", paso: (f, t) => f.jump(saltoEn(t).fase) },
    { s: 2, nombre: "Descansa", paso: pose(POSES.stand!) },
  ], { k: 12, lugar: (t) => ({ ...QUIETO, y: t % (CICLO_SALTO * 3 + 2) < CICLO_SALTO * 3 ? saltoEn(t % (CICLO_SALTO * 3 + 2)).y : 0 }) }),
  ...ASANA_SEQUENCES.map((sq) =>
    cadena(`yoga:${sq.id}`, `Clase: ${sq.name}`, `La secuencia de Cold Sanctuary (${sq.source}), un paso cada 5 s`, sq.steps.map((st) => asanaTramo(st.asana, st.label))),
  ),
  cadena("gimnasio", "Rutina de gimnasio", "Cuatro ejercicios del catálogo del 1, 6 s cada uno", [movTramo("sentadilla"), movTramo("press-banca"), movTramo("peso-muerto"), movTramo("dominada")]),
  cadena("cocinar", "Cocinar", "Los pasos de una receta, como en los retos de cocina", [pasoTramo("tomar"), pasoTramo("lavar"), pasoTramo("cortar"), pasoTramo("cascar"), pasoTramo("batir"), pasoTramo("remover"), pasoTramo("sazonar"), pasoTramo("emplatar")]),
  cadena("cuidar", "Cuidar el huerto y los animales", "Regar, cosechar, dar de comer, mimar y jugar", [pasoTramo("regar"), pasoTramo("cosechar"), pasoTramo("servir"), pasoTramo("mimar"), pasoTramo("jugar")]),
  cadena("taller", "Trabajo de taller y laboratorio", "Revisar, reparar, programar y agitar una muestra", [pasoTramo("revisar"), pasoTramo("reparar"), pasoTramo("programar"), pasoTramo("agitar"), pasoTramo("curar")]),
  cadena("sombra", "Combate de sombra", "Guardia, golpes, bloqueos y esquivas del ring", [golpeTramo("guardia", 1.2), golpeTramo("jab"), golpeTramo("guardia", 0.5), golpeTramo("directo"), golpeTramo("escudo"), golpeTramo("agacharse"), golpeTramo("chequeo"), golpeTramo("rodillazo"), golpeTramo("teep"), golpeTramo("guardia", 1.2)], { k: 10 }),
  cadena("dormir", "Irse a dormir (nave)", "Al saco de dormir, la luz y dormida, como en el camarote", [pasoTramo("saco"), pasoTramo("luz"), { s: 6, nombre: PASO_NOMBRE.dormir, paso: pasoDe("dormir") }]),
  cadena("sentarse", "Sentarse a trabajar", "Se sienta, trabaja con los mandos y escribe", [
    { s: 3, nombre: POSE_NOMBRE.sit!, paso: pose(POSES.sit!) },
    { s: 5, nombre: POSE_NOMBRE["sit-hands"]!, paso: pose(POSES["sit-hands"]!) },
    { s: 3, nombre: POSE_NOMBRE.stand!, paso: pose(POSES.stand!) },
    { s: 5, nombre: POSE_NOMBRE.write!, paso: pose(POSES.write!) },
  ]),
];

export const ANIMACIONES: readonly AnimacionCatalogo[] = [...COMPORTAMIENTOS, ...MOVERSE, ...POSTURAS_FIGURA, ...YOGA, ...MAQUINAS_NAVE, ...CATALOGO_S1, ...PASOS, ...COMBATE];

/** Los grupos, en el orden en que salen. */
export const GRUPOS_ANIMACION: readonly string[] = [...new Set(ANIMACIONES.map((a) => a.grupo))];

export const animacion = (id: string): AnimacionCatalogo | undefined => ANIMACIONES.find((a) => a.id === id);
