import { haceDe, type Grado, type Nivel, type Precio } from "./ejercito";

/**
 * EL HÉROE DE CADA BANDO (Berón 2026-12-27; docs/design/macrocosmos.md §7.3): «podemos agregar a cada santuario un héroe que
 * suba niveles, podemos ofrecer a todos los humanos que tenemos… aparecería desde el principio del juego con las demás
 * unidades y puede subir 6 niveles y desbloquear hechizos, para subir de nivel debe formarse para lo cual debe entrar en
 * los edificios y realizar las actividades de formación, también debe enfrentarse a los animales del santuario… en nivel 1
 * el héroe tendría el mismo poder que los demás individuos de nivel 1». Los números son nuestros.
 */
export interface HumanoHeroe {
  /** Its model's id (public/modelos/personas/<id>.glb), or the name in lower case of who has none yet. */
  readonly id: string;
  readonly nombre: string;
  /** Its name for the game's figures (`personFigure`), where it is another. */
  readonly figura?: string;
}

const H = (id: string, nombre: string, figura?: string): HumanoHeroe => ({ id, nombre, ...(figura ? { figura } : {}) });
/** Every human of the sanctuaries but Nevaeh, whom nobody plays (`NEVAEH`, below): the two the page already showed, then the rest by their name (guarded by heroes.test.ts). */
export const HUMANOS_HEROE: readonly HumanoHeroe[] = [
  H("domenica", "Doménica"), H("kushal", "Kushal"),
  H("adaguchi", "Adaguchi"), H("adonis", "Adonis"), H("alicita", "Alicita"), H("amykhuz", "Amykhuz"), H("andrea", "Andrea"), H("consol", "Consol"),
  H("david", "David"), H("ducristin", "Ducristin"), H("fausto", "Fausto"), H("fernando", "Fernando"), H("gallarle", "Gallarle"), H("gohageneis", "Gohageneis"),
  H("goluis", "Goluis"), H("irosene", "Irosene"), H("ivelyna", "Ivelyna"), H("josedrilo", "Josedrilo"), H("karen", "Karen"), H("lale", "Lale"),
  H("linduarda", "Linduarda"), H("lizmibet", "Lizmibet"), H("luciana", "Luciana"), H("maite", "Maite"), H("malena", "Malena"), H("neo", "Neo"),
  H("nesvitor", "Nesvitor"), H("panterilia", "Panterilia"), H("sadhguru", "Sadhguru"), H("shalva", "Shalva"), H("tote", "Tote", "JefeConstruccion"),
  H("julian", "Yulito", "Julian"), H("yulo", "Yulo"),
];
export const humanoHeroe = (id: string): HumanoHeroe | undefined => HUMANOS_HEROE.find((h) => h.id === id);
/** Those of them with no whole model yet (`modeloDePersona`): a light figure on the field, and their picture in the frame (guarded by ui/marco-unidad.test.ts). */
export const SOLO_FOTO: readonly string[] = ["adonis", "consol", "david", "fausto", "fernando", "yulo"];
/** The ids of those a player makes (the character creator's) begin so. */
export const HEROE_PROPIO = "propio:";

export const HEROE = {
  /**
   * The experience each level asks for, from 1 to 8, the last of everyone (Berón 2026-12-30 15:34: «mejor permite que todas
   * las unidades puedan llegar a nivel 8»). It comes from training
   * and from beating animals, up to the seventh; the eighth, only Nevaeh teaches.
   */
  niveles: [0, 90, 220, 400, 630, 900, 1250, 1700],
  /**
   * What beating an animal gives everyone who took part, up to the seventh level (Berón 2026-12-31 10:15: «vamos a recuperar
   * la exp ganada por combates»): this and a share of its energy (half what it was, with twice the energy: the same
   * experience); of a species one has already beaten, this part of it.
   * Everyone but the heroes takes `otros` of it, as before.
   */
  duelo: { base: 8, porEnergia: 0.125, repetido: 1 / 3, otros: 0.5 },
  /** Done with a building, whoever was at it goes on by itself to another one going up this near (m). */
  obraSigueM: 60,
  /** What everyone but the hero and the Wendigos makes of an experience (ours: they are many, and the hero is to stand out; what they start with takes them to the second level). */
  ritmo: 0.75,
  /**
   * The Wendigos, secondary heroes. Ours: the level their freed form comes with, the first at which nobody of the army
   * used to be a person (the insignias').
   */
  secundario: { libera: 3 },
} as const;

/**
 * What each point of experience costs at each level, from the first to the seventh, in energy and food (Berón 2026-12-30
 * 17:05: «tendrán un coste de recursos por cada unidad y será más elevado conforme al nivel»). The numbers are ours.
 */
export const PRECIO_FORMACION = { energia: [0.4, 0.6, 0.9, 1.3, 1.8, 2.4, 3.2], alimentos: 0.5 } as const;
/** What a training costs one of that level. */
export function precioFormacion(a: Actividad, n: Nivel): Precio {
  const energia = Math.ceil(a.da * PRECIO_FORMACION.energia[Math.min(n, 7) - 1]!);
  return { energia, alimentos: Math.ceil(energia * PRECIO_FORMACION.alimentos) };
}

/**
 * NEVAEH, LA MAGNATE (Berón 2026-12-30 17:05): «para subir al nivel 8 se debe encontrar a nevaeh, nevaeh se pasará
 * teletransportado entre puntos ocultos por el mapa cada cierto tiempo y es la única que puede subir a nivel 8 con sus
 * formaciones como si fuese un edificio, no debe ser jugable como personaje». Nobody's: she teaches whichever side finds
 * her, and no blow reaches her. The numbers are ours.
 */
export const NEVAEH = {
  id: "nevaeh",
  nombre: "Nevaeh, la Magnate",
  /** How long she stays in a place (s): time for a pupil to cross half the field and take both lessons. */
  quedaS: 120,
  /** Her hiding places: so many, and one more for each side; this far (m) from any base, from any key place and from the field's edge. */
  puntos: 4,
  baseM: 125,
  claveM: 62,
  bordeM: 24,
  /** The open ground round her, and how near her one takes a lesson (m). */
  claroM: 11,
  cercaM: 6,
} as const;

/** What one does inside a building to train: once each at each level. */
export interface Actividad {
  readonly id: string;
  /** The building it is done in (`EDIFICIOS` id), and the main building's tier it asks for. */
  readonly edificio: string;
  readonly grado?: Grado;
  readonly nombre: string;
  readonly hace: string;
  /** Seconds inside, and the experience it gives. */
  readonly s: number;
  readonly da: number;
}
export const FORMACION: readonly Actividad[] = [
  { id: "acogida", edificio: "principal", nombre: "Acogida en el santuario", hace: "Conoce a su gente y sus reglas", s: 10, da: 20 },
  { id: "grimorio", edificio: "principal", grado: 3, nombre: "Estudio del grimorio", hace: "Practica los hechizos mayores en su salón", s: 25, da: 70 },
  { id: "meditacion", edificio: "residencias", nombre: "Meditación", hace: "Se sienta en silencio y cuida su descanso", s: 10, da: 20 },
  { id: "cocina", edificio: "campos", nombre: "Cocina y nutrición", hace: "Cultiva, cocina y aprende a alimentarse", s: 12, da: 30 },
  { id: "sol", edificio: "invernadero", nombre: "La energía del sol", hace: "Orienta las hojas solares del huerto", s: 12, da: 20 },
  { id: "componentes", edificio: "taller", nombre: "Fabricar un componente", hace: "Funde, da forma y comprueba una pieza", s: 14, da: 30 },
  { id: "agua", edificio: "depuradora", nombre: "El ciclo del agua", hace: "Capta, depura y recircula el agua", s: 12, da: 25 },
  { id: "gimnasio", edificio: "gimnasio", nombre: "Fuerza en el gimnasio", hace: "Refuerza músculos y órganos", s: 12, da: 40 },
  { id: "yoga", edificio: "gimnasio", nombre: "Yoga", hace: "Une respiración, postura y energía", s: 15, da: 40 },
  { id: "marciales", edificio: "gimnasio", nombre: "Artes marciales", hace: "Entrena posturas y combates amistosos", s: 18, da: 50 },
  { id: "lectura", edificio: "biblioteca", nombre: "Lectura en la biblioteca", hace: "Estudia lo que otros descubrieron", s: 12, da: 40 },
  { id: "laboratorio", edificio: "biblioteca", nombre: "Prácticas de laboratorio", hace: "Experimenta con física, química y biología", s: 18, da: 50 },
  { id: "estrellas", edificio: "biblioteca", grado: 2, nombre: "Observación de las estrellas", hace: "Pasa la noche en el observatorio", s: 22, da: 60 },
  { id: "asamblea", edificio: "convivencia", nombre: "Asamblea en el anfiteatro", hace: "Aprende a escuchar y a coordinar", s: 15, da: 40 },
  { id: "refugio", edificio: "convivencia", nombre: "Cuidar a los animales del refugio", hace: "Gana la confianza de los animales", s: 15, da: 40 },
  { id: "multiespecie", edificio: "convivencia", nombre: "Estudio multiespecie", hace: "Aprende de otras especies cómo ven, oyen y piensan", s: 15, da: 40 },
  { id: "campeonato", edificio: "convivencia", grado: 2, nombre: "Campeonato multiespecie", hace: "Compite y juega en equipo con seres de todas las especies", s: 22, da: 60 },
  { id: "auxilios", edificio: "hospital", nombre: "Primeros auxilios", hace: "Aprende a devolver la energía a otros", s: 18, da: 40 },
  { id: "partos", edificio: "hospital", nombre: "Partos y pediatría", hace: "Ayuda a nacer y cuida a las crías de toda especie", s: 18, da: 50 },
  { id: "cirugia", edificio: "hospital", grado: 3, nombre: "Prácticas de cirugía", hace: "Aprende a operar cuerpos de cualquier forma y tamaño", s: 25, da: 70 },
  { id: "simbiosis", edificio: "comandante", nombre: "Simbiosis con el Comandante del Agua", hace: "Entra en el lago y coopera con el árbol", s: 30, da: 80 },
];
/** Nevaeh's lessons, for those of the seventh level: both together, the eighth, whatever one's pace. */
export const LECCIONES: readonly Actividad[] = [
  { id: "nevaeh-origen", edificio: NEVAEH.id, nombre: "El origen del poder", hace: "Nevaeh le enseña de dónde viene la energía", s: 20, da: 225 },
  { id: "nevaeh-plenitud", edificio: NEVAEH.id, nombre: "La plenitud", hace: "Nevaeh le enseña a soltarla entera sin cansarse", s: 20, da: 225 },
];
const TODAS = [...FORMACION, ...LECCIONES];
export const actividad = (id: string): Actividad | undefined => TODAS.find((a) => a.id === id);
export const formacionDe = (edificio: string): readonly Actividad[] => TODAS.filter((a) => a.edificio === edificio);
/** Those given in that building: its kind's, and in the new main one, also the first one's. */
export const formacionEn = (e: { readonly tipo: string; readonly paso?: number }): readonly Actividad[] => TODAS.filter((a) => haceDe(e, a.edificio));
