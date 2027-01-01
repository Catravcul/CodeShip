import { haceDe, type Grado, type Precio, type Recurso } from "./ejercito";

/**
 * LAS INVESTIGACIONES DE CADA EDIFICIO (Berón 2026-12-27; docs/design/macrocosmos.md §7, docs/design/guerra-paquetes-rts.md).
 * «El conocimiento no tiene coste… pero su producción sí»: a side has no researchers on the field (they work inside its
 * buildings), so conocimiento is bought in the science centre, by packages that cost energy and other resources. The
 * training centre sells combat upgrades (its rooms: gym, yoga, martial arts); the living-together centre, the animal
 * shelter and its support rooms. A building's rooms are not built in a war: they are these researches.
 * Names: the RTS packages of each building (SAB-001…006, 2026-12-27). Prices, times and effects: ours, of balance.
 */
export interface Efecto {
  /** Conocimiento it adds to the side's, once. */
  readonly conocimiento?: number;
  /** Times the blows of the body, of the invocations, or of both spend. */
  readonly fuerzaCuerpo?: number;
  readonly fuerzaInvocacion?: number;
  readonly fuerza?: number;
  /** Times the energy its people have, how fast they walk and how fast they recover out of a fight. */
  readonly energia?: number;
  readonly paso?: number;
  readonly recupera?: number;
  /** Times the rest after giving up lasts. */
  readonly reposo?: number;
  /** Times its buildings go up and are mended. */
  readonly obra?: number;
  /** Population each Residencias adds. */
  readonly poblacionResidencia?: number;
  /** Population the living-together centre adds. */
  readonly poblacionConvivencia?: number;
  /** Times a training takes. */
  readonly formacion?: number;
  /** Times each resource its buildings produce. */
  readonly produce?: Readonly<Partial<Record<Recurso, number>>>;
  /** Times a research takes. */
  readonly investiga?: number;
  /** Times the visitors each building takes, and what each pays of insurance (data/economia.ts `HOSPITAL`). */
  readonly visitas?: number;
  readonly seguro?: number;
}

export interface Investigacion {
  readonly id: string;
  /** The building it is bought in (EDIFICIOS id). */
  readonly edificio: string;
  readonly nombre: string;
  /** The room or the package's code it comes from. */
  readonly sala: string;
  readonly da: string;
  readonly coste: Precio;
  /** Seconds it takes. */
  readonly s: number;
  /** The research that must be done first, and the main building's tier it asks for. */
  readonly requiere?: string;
  readonly grado?: Grado;
  readonly efecto: Efecto;
}

/**
 * The science centre's packages of conocimiento (SAB-002 INV-01…10), in order: each one costs more and gives more. They
 * are paid in energy (the laboratories) and food (the researchers who work inside), and the later ones in materials too.
 */
const PAQUETES: readonly (readonly [id: string, nombre: string, saber: number, energia: number, alimentos: number, tecnica: number, biomasa: number, s: number, grado?: Grado])[] = [
  ["fundamentos", "Fundamentos elementales", 100, 80, 40, 0, 0, 12],
  ["canalizacion", "Canalización ígnea", 100, 100, 60, 20, 0, 14],
  ["nucleo-explosivo", "Núcleo explosivo", 120, 120, 80, 40, 0, 16],
  ["trayectoria", "Trayectoria guiada", 130, 140, 100, 50, 20, 18],
  ["concentracion", "Concentración de maná", 150, 180, 120, 70, 40, 20, 2],
  ["blindaje", "Blindaje térmico", 150, 200, 140, 90, 50, 22, 2],
  ["maestria", "Maestría elemental", 150, 240, 160, 110, 70, 24, 2],
  ["sinergia", "Sinergia de investigación", 200, 280, 200, 140, 90, 28, 3],
  ["observacion", "Observación astral", 200, 320, 240, 170, 110, 32, 3],
  ["doctrina", "Doctrina del santuario", 200, 360, 280, 200, 130, 36, 3],
];

export const INVESTIGACIONES: readonly Investigacion[] = [
  ...PAQUETES.map(([id, nombre, saber, energia, alimentos, materiaTecnica, biomasa, s, grado], i): Investigacion => ({
    id, edificio: "biblioteca", nombre, sala: `SAB-002 INV-${String(i + 1).padStart(2, "0")}`, da: `Paquete de conocimiento: +${saber}`,
    coste: { energia, alimentos, ...(materiaTecnica ? { materiaTecnica } : {}), ...(biomasa ? { biomasa } : {}) }, s, ...(i ? { requiere: PAQUETES[i - 1]![0] } : {}), ...(grado ? { grado } : {}), efecto: { conocimiento: saber },
  })),
  // The training centre's rooms (SAB-001 I01–I05, and the yoga room that was a building of its own).
  { id: "fuerza", edificio: "gimnasio", nombre: "Fuerza", sala: "Gimnasio · SAB-001 I02", da: "Los golpes del cuerpo gastan un 15 % más de energía al rival", coste: { energia: 120, alimentos: 60 }, s: 15, efecto: { fuerzaCuerpo: 1.15 } },
  { id: "yoga", edificio: "gimnasio", nombre: "Yoga", sala: "Sala de yoga", da: "Campos, proyectiles e invocaciones gastan un 15 % más", coste: { energia: 120, biomasa: 60 }, s: 15, efecto: { fuerzaInvocacion: 1.15 } },
  { id: "tecnicas", edificio: "gimnasio", nombre: "Técnicas de combate", sala: "Artes marciales · SAB-001 I01", da: "Todos los golpes gastan un 10 % más", coste: { energia: 200, alimentos: 80, materiaTecnica: 40 }, s: 20, requiere: "fuerza", efecto: { fuerza: 1.1 } },
  { id: "resistencia", edificio: "gimnasio", nombre: "Resistencia", sala: "Gimnasio · SAB-001 I03", da: "Tu gente tiene un 20 % más de energía", coste: { energia: 220, alimentos: 120 }, s: 22, grado: 2, efecto: { energia: 1.2 } },
  { id: "agilidad", edificio: "gimnasio", nombre: "Agilidad y coordinación", sala: "Artes marciales · SAB-001 I04", da: "Tu gente anda un 15 % más rápido", coste: { energia: 160, biomasa: 60 }, s: 18, grado: 2, efecto: { paso: 1.15 } },
  { id: "recuperacion", edificio: "gimnasio", nombre: "Recuperación física", sala: "Yoga · SAB-001 I05", da: "Fuera de la pelea recuperan la energía el doble de rápido", coste: { energia: 180, alimentos: 80, biomasa: 40 }, s: 18, requiere: "yoga", efecto: { recupera: 2 } },
  // The living-together centre's rooms (SAB-005 I01–I07; the animal shelter was a building of its own).
  { id: "cuidado-animales", edificio: "convivencia", nombre: "Cuidado de animales", sala: "Refugio de animales · SAB-005 I01", da: "Abre el refugio: los animales que aprenden la transformación se unen como maestros (nivel 2)", coste: { energia: 160, biomasa: 80, alimentos: 60 }, s: 18, efecto: {} },
  // (Berón 2027-01-01: «habitaciones especiales para los animales que iban llegando en su forma animal o humanoide, igualmente se les ofrecía habitaciones especiales para estudiar y entrenar».)
  { id: "habitaciones-especies", edificio: "convivencia", nombre: "Habitaciones para cada especie", sala: "Habitaciones especiales", da: "Cuartos a la medida de cada ser, en su forma animal o humana: el centro acoge a 6 más", coste: { energia: 140, biomasa: 100 }, s: 18, efecto: { poblacionConvivencia: 6 } },
  { id: "estudio-especies", edificio: "convivencia", nombre: "Salas de estudio y entrenamiento multiespecie", sala: "Salas especiales", da: "Cada ser aprende a su manera: las formaciones tardan un 20 % menos en todo el santuario", coste: { energia: 180, biomasa: 60, materiaTecnica: 60 }, s: 20, grado: 2, efecto: { formacion: 0.8 } },
  { id: "coordinacion", edificio: "convivencia", nombre: "Coordinación colectiva", sala: "Anfiteatro · SAB-005 I02", da: "Todos los golpes gastan un 5 % más", coste: { energia: 150, biomasa: 50 }, s: 16, efecto: { fuerza: 1.05 } },
  { id: "recuperacion-mental", edificio: "convivencia", nombre: "Recuperación mental", sala: "Sala de calma · SAB-005 I03", da: "Los rendidos descansan un 25 % menos", coste: { energia: 180, alimentos: 80 }, s: 18, efecto: { reposo: 0.75 } },
  { id: "reconstruccion", edificio: "convivencia", nombre: "Cooperación en la reconstrucción", sala: "Talleres · SAB-005 I07", da: "Los edificios se levantan y se reparan un 50 % más rápido", coste: { energia: 200, materiaTecnica: 80, biomasa: 60 }, s: 20, grado: 2, efecto: { obra: 1.5 } },
  // The hospital's areas, and the medical research, that is done in the science centre (Berón 2027-01-01: «parto, diagnóstico, operación, morgue, pediatra, guardería y demás»; macrocosmos.md §5.0c).
  { id: "medicina", edificio: "biblioteca", nombre: "Investigación médica", sala: "Laboratorio biomédico", da: "Fuera de la pelea tu gente recupera la energía un 25 % más rápido", coste: { energia: 180, alimentos: 80, materiaTecnica: 40 }, s: 20, grado: 2, efecto: { recupera: 1.25 } },
  { id: "diagnostico", edificio: "hospital", nombre: "Diagnóstico multiespecie", sala: "Consultas, análisis e imagen", da: "El seguro de vida cubre más: cada visita paga la mitad más", coste: { energia: 140, materiaTecnica: 80 }, s: 18, efecto: { seguro: 1.5 } },
  { id: "quirofanos", edificio: "hospital", nombre: "Quirófanos", sala: "Operaciones y recuperación", da: "Los rendidos, y los animales de tu tierra, descansan un 20 % menos", coste: { energia: 200, materiaTecnica: 120 }, s: 22, requiere: "diagnostico", efecto: { reposo: 0.8 } },
  { id: "maternidad", edificio: "hospital", nombre: "Partos, pediatría y guardería", sala: "Área de familias", da: "Vienen familias enteras, de toda especie: cada edificio recibe un 25 % más de visitas", coste: { energia: 160, biomasa: 80, alimentos: 60 }, s: 20, efecto: { visitas: 1.25 } },
  { id: "morgue", edificio: "hospital", nombre: "Morgue y anatomía", sala: "Despedida y estudio", da: "De quien se va de viejo también se aprende: las investigaciones tardan un 10 % menos", coste: { energia: 120, materiaTecnica: 60 }, s: 16, efecto: { investiga: 0.9 } },
  // The main building (SAB-003): the grimoire's hall, where the final bosses rest and come back (it was a building of its own).
  { id: "grimorio", edificio: "principal", nombre: "Salón del grimorio", sala: "Salón del grimorio · SAB-003", da: "Abre el salón del grimorio: los Wendigos (nivel 5) responden a la llamada del santuario", coste: { energia: 180, biomasa: 40, materiaTecnica: 60 }, s: 20, efecto: {} },
  // The residences (SAB-004 R01) and the food centre (SAB-006 I01, I04, I05).
  { id: "ampliacion-residencial", edificio: "residencias", nombre: "Ampliación residencial", sala: "SAB-004 R01", da: "Cada Residencias acoge a 4 más", coste: { energia: 160, biomasa: 120, materiaTecnica: 40 }, s: 20, efecto: { poblacionResidencia: 4 } },
  { id: "conservacion", edificio: "campos", nombre: "Conservación avanzada", sala: "SAB-006 I05", da: "Un 25 % más de alimentos", coste: { energia: 140, biomasa: 60 }, s: 16, efecto: { produce: { alimentos: 1.25 } } },
  { id: "nutricion", edificio: "campos", nombre: "Nutrición avanzada", sala: "SAB-006 I01", da: "Tu gente tiene un 10 % más de energía", coste: { energia: 200, alimentos: 150 }, s: 20, grado: 2, efecto: { energia: 1.1 } },
  { id: "nutricion-intelectual", edificio: "campos", nombre: "Nutrición intelectual", sala: "SAB-006 I04", da: "Las investigaciones tardan un 25 % menos", coste: { energia: 180, alimentos: 120 }, s: 18, efecto: { investiga: 0.75 } },
];

export const investigacion = (id: string): Investigacion | undefined => INVESTIGACIONES.find((i) => i.id === id);
/** Those bought in that building: its kind's, and in the new main one, also the first one's. */
export const investigacionesEn = (e: { readonly tipo: string; readonly paso?: number }): readonly Investigacion[] => INVESTIGACIONES.filter((i) => haceDe(e, i.edificio));
export const investigacionesDe = (edificio: string): readonly Investigacion[] => INVESTIGACIONES.filter((i) => i.edificio === edificio);
/** All the conocimiento the science centre sells. */
export const SABER_TOTAL = INVESTIGACIONES.reduce((s, i) => s + (i.efecto.conocimiento ?? 0), 0);
