import type { Grado, Nivel } from "./ejercito";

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
/** Every human of the sanctuaries: the three the page already showed, then the rest by their name (guarded by heroes.test.ts). */
export const HUMANOS_HEROE: readonly HumanoHeroe[] = [
  H("domenica", "Doménica"), H("kushal", "Kushal"), H("nevaeh", "Nevaeh"),
  H("adaguchi", "Adaguchi"), H("adonis", "Adonis"), H("alicita", "Alicita"), H("amykhuz", "Amykhuz"), H("andrea", "Andrea"), H("consol", "Consol"),
  H("david", "David"), H("ducristin", "Ducristin"), H("fausto", "Fausto"), H("fernando", "Fernando"), H("gallarle", "Gallarle"), H("gohageneis", "Gohageneis"),
  H("goluis", "Goluis"), H("irosene", "Irosene"), H("ivelyna", "Ivelyna"), H("josedrilo", "Josedrilo"), H("karen", "Karen"), H("lale", "Lale"),
  H("linduarda", "Linduarda"), H("lizmibet", "Lizmibet"), H("luciana", "Luciana"), H("maite", "Maite"), H("malena", "Malena"), H("neo", "Neo"),
  H("nesvitor", "Nesvitor"), H("panterilia", "Panterilia"), H("sadhguru", "Sadhguru"), H("shalva", "Shalva"), H("tote", "Tote", "JefeConstruccion"),
  H("julian", "Yulito", "Julian"), H("yulo", "Yulo"),
];
export const humanoHeroe = (id: string): HumanoHeroe | undefined => HUMANOS_HEROE.find((h) => h.id === id);
/** The ids of those a player makes (the character creator's) begin so. */
export const HEROE_PROPIO = "propio:";

export const HEROE = {
  /** The experience each level asks for, from 1 to 6. All the training there is falls short of the last one: the animals are needed too. */
  niveles: [0, 90, 220, 400, 630, 900, 1250],
  /** What beating an animal gives: this and a share of its energy; a species already beaten, this part of it. */
  duelo: { base: 8, porEnergia: 0.25, repetido: 1 / 3 },
  /** What building and mending teach it, for each point of a building's strength that is its own doing (a Workshop, alone at level 1: about 5). */
  obra: 0.02,
  /** Done with one, it goes on by itself to another building in need this near (m). */
  obraSigueM: 60,
  /**
   * The last level each kind reaches, by the line of the army it joined as (Berón 2026-12-30 14:51: «todos los miembros
   * del santuario (unidades) una vez formadas son parte del santuario y pueden subir de nivel hasta el 4, excepto los
   * insignia que podrán subir hasta el 5, los guardianes y wendigos hasta el 6 y el héroe principal hasta el 7»); the
   * hero's is the last of `niveles`.
   */
  topes: { 1: 4, 2: 4, 3: 5, 4: 6, 5: 6 } as Readonly<Partial<Record<Nivel, Nivel>>>,
  /** What everyone but the hero and the Wendigos makes of an experience (ours: they are many, and the hero is to stand out). */
  ritmo: 0.5,
  /**
   * The Wendigos, secondary heroes. Ours: the level their freed form comes with, the first at which nobody of the army
   * used to be a person (the insignias'); and how much of a hero's hand theirs is worth in a building.
   */
  secundario: { libera: 3, manos: 0.5 },
} as const;

/** What a hero does inside a building to train: once each. */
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
  { id: "auxilios", edificio: "hospital", nombre: "Primeros auxilios", hace: "Aprende a devolver la energía a otros", s: 18, da: 40 },
  { id: "simbiosis", edificio: "comandante", nombre: "Simbiosis con el Comandante del Agua", hace: "Entra en el lago y coopera con el árbol", s: 30, da: 80 },
];
export const actividad = (id: string): Actividad | undefined => FORMACION.find((a) => a.id === id);
export const formacionDe = (edificio: string): readonly Actividad[] => FORMACION.filter((a) => a.edificio === edificio);
