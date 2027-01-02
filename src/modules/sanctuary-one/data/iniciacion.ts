/**
 * Doménica's initiation in sanctuary 1 (Berón 2026-11-29: «en cold-sanctuary existe una iniciación donde los nuevos son
 * diagnosticados y capacitados para poder ser miembros del santuario… debería pasar al modelo del microcosmos de
 * Platón, entonces por medio de retos se realizarían las animaciones… animaciones que involucren a varios personajes…
 * ya existen las jornadas para decidir al compañero de animación… parte de la iniciación son viajes al microcosmos»).
 *
 * Cold Sanctuary's arrival exam (`ArrivalExam.Beats`, `NewcomerInitiator`; docs/areas/iniciacion-medica-investigacion.md
 * of videnacry/Cold-Sanctuary, «Propuesta para el juego»), step by step as team challenges in the hospital: she is the
 * patient and acts each step; the clinician is whoever works in the hospital at that hour (their jornada), and acts
 * his part of each step. Then her first virtualization: the Academy of Plato (it was Ambrosio's in Cold Sanctuary).
 */
import type { MotionId } from "./animaciones";
import type { Procedure } from "./retos";
import type { SimReto } from "./simulacion";
import { stationWorld, type RetoAt, type Station } from "./estaciones";

const CS = "Cold Sanctuary, ArrivalExam y NewcomerInitiator (docs/areas/iniciacion-medica-investigacion.md)";

export interface PasoInicio {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  /** The floor (its furnish) and her thing there. */
  readonly furnish: string;
  readonly model: string;
  /** The challenge, with the clinician's part; none for the virtualization (done by going in). */
  readonly reto?: SimReto;
  /**
   * Where she is on the thing for the whole step (estaciones.ts' frame: x across, z along, front −z), so she sits on
   * the chair's seat and lies along the stretcher (Berón 2026-11-29: «no se está sentando en la silla si no en el aire…
   * se ha acostado sobre el ancho de la cama»). Without it, she stands at the thing.
   */
  readonly sitio?: Sitio;
  /** A journey into a microcosm (its id, data/simulacion.ts MICROCOSMOS): done when she comes back with its story ended. */
  readonly micro?: string;
  /** The Magnate receives her here and takes her to this floor (its furnish). */
  readonly magnate?: string;
  /** What the Magnate says. */
  readonly dice?: string;
}

/**
 * Her place on the thing for a whole step, and how she is there: seated on it, lying along it or standing on it. The
 * stage keeps her there, facing `face`, from the first step to the last, in `REPOSO` between steps (Berón 2026-12-07:
 * «se estaba sentando del lado opuesto a la silla y parecía sobreponerse en lugar de sentarse encima»: the stage put
 * her facing the thing's middle, that is the chair's back, and the old heights sank her into the seat).
 */
export interface Sitio extends Station {
  readonly postura: "sentada" | "tumbada" | "de-pie";
  /**
   * Where she is watched from, and gets off to: this turn (rad) from where she faces, + to her left, 1,1 m from her.
   * On the side away from the clinician, clear of the thing and its neighbours (the chair's monitor cart).
   */
  readonly vista: number;
  /**
   * Real metres along where she faces from (x, z) (+ ahead), not widened by «Escala de interiores»: (x, z) is an edge of
   * the thing (the seat's front, the pillow's start), which the widening moves, and her body keeps its size, so at any
   * scale her knees clear the seat's edge and her shoulders stop where the pillow starts.
   */
  readonly paso?: number;
}

/** Her place in the world on a thing placed at `at` (its turn `rot` and widening `plan`): her feet's origin and her yaw. */
export function sitioWorld(s: Sitio, at: Pick<RetoAt, "x" | "z" | "rot" | "plan">): { x: number; z: number; yaw: number } {
  const w = stationWorld(s, at);
  const d = s.paso ?? 0;
  return { x: w.x + Math.sin(w.yaw) * d, z: w.z + Math.cos(w.yaw) * d, yaw: w.yaw };
}
/** Her pose between steps on each kind of place (data/animaciones.ts). */
export const REPOSO: Readonly<Record<Sitio["postura"], MotionId>> = { sentada: "sentada-quieta", tumbada: "tumbada", "de-pie": "respirar" };

/*
 * The heights, from her figure (0,92 of the cube figure: seated, the underside of her thighs is 0,36 m over her feet;
 * lying, her back 0,61 m; standing, her soles 0,08 m) and from the models (models/rehechos.ts: the chair's seat at
 * 0,45 m, the stretcher's mattress at 0,785 m and its pillow at +z; the boot wash's slats at 0,2 m). Checked against the
 * posed figure in adapters/three/interior/iniciacion-sitios.test.ts.
 */
/**
 * Her body on each kind of place, metres from her feet's origin along where she faces (her figure at 0,92; checked on
 * the posed figure in adapters/three/interior/iniciacion-sitios.test.ts). Seated: the underside of her thighs, her
 * buttocks behind and her knees ahead. Lying on her back: the underside of her back and of her head, the top of her
 * head and her shoulders behind, her heels ahead. Standing: her soles.
 */
export const CUERPO = {
  sentada: { debajo: 0.36, atras: 0.15, rodillas: 0.4 },
  tumbada: { debajo: 0.61, cabezaDebajo: 0.66, cabeza: 0.8, hombros: 0.5, talones: 0.88 },
  "de-pie": { debajo: 0.08 },
} as const;

/** The exam chair: on the seat, her back to the backrest (at −z), facing +z; her knees just past the seat's front edge (+0,3). */
export const SILLA: Sitio = { x: 0, z: 0.3, paso: -0.36, face: Math.PI, y: 0.09, postura: "sentada", vista: -0.6 };
/** The stretcher: lying along it on her back, facing her feet (−z), her head on the pillow (from +0,3) and her shoulders just short of it. */
export const CAMILLA_TUMBADA: Sitio = { x: 0, z: 0.3, paso: 0.5, face: 0, y: 0.18, postura: "tumbada", vista: 0.9 };
/** The stretcher: sitting across it, facing its side (+x, edge at 0,35), her knees just past the edge and her legs hanging. */
export const CAMILLA_SENTADA: Sitio = { x: 0.35, z: 0, paso: -0.36, face: -Math.PI / 2, y: 0.43, postura: "sentada", vista: 0.6 };
/** The doctor's desk: standing 0,55 m off its front (+z, edge at 0,35), facing the doctor across it (his chair is at −z); seen from behind her right. */
export const MESA: Sitio = { x: 0, z: 0.35, paso: -0.55, face: 0, y: -0.08, postura: "de-pie", vista: -2.3 };
/** The yoga mat: standing on its middle, facing along it (+z), the teacher in front past its end. */
export const ESTERILLA: Sitio = { x: 0, z: 0, face: Math.PI, y: -0.07, postura: "de-pie", vista: 1.0 };
/** The boot wash: standing on its brush rows (one at x 0,1), her back to the basin. */
export const LAVABOTAS: Sitio = { x: 0.1, z: -0.1, face: 0, y: 0.12, postura: "de-pie", vista: 0.6 };

const proc = (id: string, title: string, scenario: string, steps: readonly string[], wrong: readonly string[], source: string): Procedure => ({ id, title, kind: "atender-paciente", reward: "salud", scenario, steps, wrong, source: `${source}; ${CS}`, reality: "real" });

/** What the others do until the first step is solved: waiting (each step then plays its own part). */
export const ESPERA: MotionId = "respirar";

/** One clinician in front of her (her frame: x to her left, z ahead, metres), his motion step by step. */
const medico = (steps: readonly MotionId[], front = { x: 0.35, z: 1.05 }, label = "Médico de turno"): SimReto["roles"][number] => ({ label, front, motion: ESPERA, steps });

/** Her motion in each step (merged into data/animaciones.ts PROCEDURE_STEPS). */
// Each step its own animation (Berón 2026-12-07: «no hay animación por paso»): from one step to the next, she or the
// clinician changes what they do (iniciacion.test.ts); where she holds still (the head back for the swab, lying for the
// ECG), his part changes and she breathes.
export const PASOS_INICIACION: Readonly<Record<string, readonly MotionId[]>> = {
  "ini-recepcion": ["respirar", "pedir", "negar", "asentir", "firmar"],
  "ini-biocontrol": ["brazos-abiertos", "brazos-abiertos", "levantar-pie", "pisar", "lavar-manos"],
  "ini-constantes": ["cabeza-ladeada", "mano-tendida", "sentada-quieta", "brazo-apoyado", "brazo-apoyado"],
  "ini-auscultacion": ["sentada-erguida", "sentada-quieta", "respirar-hondo", "inclinada-adelante"],
  "ini-frotis": ["cabeza-atras", "cabeza-atras", "cabeza-atras", "cabeza-atras", "sentada-quieta"],
  "ini-ecg": ["tumbada", "tumbada", "tumbada", "tumbada", "tumbada-brazos", "tumbada"],
  "ini-vacuna": ["brazo-descubierto", "brazo-descubierto", "brazo-descubierto", "brazo-descubierto", "sentada-quieta"],
  "ini-apto": ["respirar", "asentir", "pedir", "levantar-pie", "dar-mano"],
  "ini-yoga": ["cuello-flexion", "cuello-giro", "cuello-lado", "cuello-rueda", "hombros-rueda", "respirar"],
  "ini-cocina": ["lavar-manos", "mezclar", "cocinar", "mezclar", "cocinar", "emplatar-plato", "servir-plato"],
};

/**
 * At the exam chair, the clinician stands in front of her knees, on her left, by the chair's monitor cart: the arm he
 * works on (pulse oximeter, cuff, vaccine) is her left, and she turns her head to the right for the ear thermometer.
 */
const SILLA_MEDICO = { x: 0.3, z: 0.85 };

/** At the desk, the doctor stands across it, beside his chair. */
const MESA_MEDICO = { x: 0.5, z: 2.0 };

const R = (procedure: Procedure, player: string, them: readonly MotionId[], front?: { x: number; z: number }): SimReto => ({ procedure, player, playerRole: "Recién llegada (paciente)", roles: [medico(them, front)] });

/**
 * Her first class in the yoga room: the upa-yoga of the neck and shoulders, the first thing taught there (Cold
 * Sanctuary: UpaYoga.cs NeckSequence and AreaInitiator.Kind.Yoga, after Sadhguru's «Yoga for Success»). The teacher is
 * whoever is on shift there and does each exercise with her (mímica).
 */
const YOGA: SimReto = {
  procedure: {
    id: "ini-yoga",
    title: "Upa-yoga de cuello y hombros",
    kind: "ejercicio",
    reward: "salud",
    scenario: "En la esterilla, quien esté de turno en la sala de yoga te da tu primera clase: el cuello y los hombros, respirando sin ruido",
    steps: [
      "flexión: exhala, barbilla al pecho; inhala, la cabeza atrás (3 veces)",
      "rotación: inhala, la cara a la derecha; exhala, al frente; y a la izquierda (3 veces)",
      "inclinación: exhala, la oreja al hombro derecho; inhala, arriba; y al izquierdo (3 veces)",
      "círculos: desde la barbilla al pecho, la cabeza rueda despacio, {3|1|10} vueltas a cada lado",
      "hombros: inhala, arriba y atrás; exhala, abajo y delante (3 veces)",
      "termina en la posición neutra: el cuello recto y la cara al frente",
    ],
    wrong: ["respira con ruido por la boca", "mueve los hombros en los ejercicios del cuello"],
    source: `Cold Sanctuary, UpaYoga.cs (NeckSequence) y AreaInitiator (la primera clase de yoga); Sadhguru, «Yoga for Success» (upa-yoga, Isha Foundation)`,
    reality: "real",
  },
  player: "yoga-esterilla",
  playerRole: "Recién llegada (alumna)",
  roles: [{ label: "Quien da la clase", front: { x: 0, z: 1.6 }, motion: ESPERA, steps: ["cuello-flexion", "cuello-giro", "cuello-lado", "cuello-rueda", "hombros-rueda", "respirar"] }],
};

/**
 * In the kitchen, cooking in bulk with whoever is on shift, so the whole staff eats (Cold Sanctuary: AreaInitiator.Kind
 * .Kitchen, «por mayor»). There the dish is the one with least stock; here, with no stock yet, a lentil stew (supuesto).
 */
const COCINA: SimReto = {
  procedure: {
    id: "ini-cocina",
    title: "Guiso de lentejas para todo el personal",
    kind: "cocinar",
    reward: "comida",
    scenario: "En la cocina, con quien esté de turno: una tanda grande para que coma todo el personal",
    steps: [
      "te lavas las manos y te pones el gorro y el delantal",
      "escoges y lavas {4|1|10} kg de lentejas: 100 g por ración, 40 raciones",
      "picas cebolla, zanahoria y pimiento y haces el sofrito en la marmita",
      "añades las lentejas, el agua fría (tres veces su volumen) y el laurel",
      "cuece a fuego suave unos {30|5|120} minutos, removiendo",
      "lo que sobra se enfría en menos de 2 horas antes de la cámara",
      "salen 40 raciones para el personal",
    ],
    wrong: ["dejas el guiso enfriar toda la noche fuera de la cámara", "lo sirves sin lavarte las manos"],
    source: "Cold Sanctuary, AreaInitiator (cocinar por mayor para el personal); FDA Food Code 2022, 3-501.14 (enfriar de 57 °C a 21 °C en 2 h); 100 g de legumbre seca por ración (pauta de cocina colectiva, supuesto)",
    reality: "real",
  },
  player: "cocina-prep-verdura",
  playerRole: "Recién llegada (ayudante)",
  roles: [{ label: "Cocinero de turno", front: { x: 1.1, z: 0.4 }, motion: ESPERA, steps: ["lavar-manos", "mezclar", "cocinar", "mezclar", "cocinar", "emplatar-plato", "servir-plato"] }],
};

export const INICIACION: readonly PasoInicio[] = [
  {
    id: "ini-recepcion",
    icon: "📋",
    title: "Bienvenida, expediente y cuestionario",
    furnish: "hospital",
    model: "hospital-mesa-medico",
    reto: R(
      proc("ini-recepcion", "Bienvenida y expediente", "El médico de turno te recibe en el hospital: el expediente que traes de casa y unas preguntas", [
        "revisa en la tablet tu expediente: la analítica de los {6|24|1} meses previos, en ayunas",
        "te pregunta por síntomas: fiebre, tos o diarrea en los últimos días",
        "te pregunta por alergias a medicamentos, alimentos o látex",
        "comprueba tus vacunas: tétanos, gripe y triple vírica",
        "firmas el consentimiento del «banco de sangre andante»",
      ], ["te saca sangre para repetir la analítica al llegar", "te hace la prueba de alergia en la piel"], "USAP, MA-WRK-0001 (analítica en los 6 meses previos, ayunas; vacunas; banco de sangre andante, NSF 1424)"),
      "hospital-mesa-medico",
      ["tablet", "pedir", "pedir", "tablet", "tender-tablet"],
      MESA_MEDICO,
    ),
    sitio: MESA,
  },
  {
    id: "ini-biocontrol",
    icon: "🥾",
    title: "Biocontrol: proteger la fauna y la flora",
    furnish: "hospital",
    model: "hospital-lavabotas",
    reto: R(
      proc("ini-biocontrol", "Biocontrol de botas y ropa", "En el lavabotas de la entrada: nada de semillas ni microbios de fuera para la fauna del santuario", [
        "revisa con linterna el velcro, los bolsillos y los dobladillos",
        "cepilla el forro polar y aspira las semillas",
        "levantas un pie y luego el otro: te cepilla las suelas",
        "pisas la cubeta de Virkon S",
        "te lavas las manos {20|5|60} segundos y te pones la mascarilla",
      ], ["entras con las botas de la ciudad sin lavar", "sacudes las semillas fuera, junto a las aves"], "COMNAP/SCAR, listas de bioseguridad (2019); USAP e IAATO, «Don't Pack a Pest»; NSF, guía de la gripe aviar H5N1"),
      "hospital-lavabotas",
      ["linterna", "cepillar", "cepillar-suela", "pedir", "lavar-manos"],
      { x: -0.2, z: 0.95 },
    ),
    sitio: LAVABOTAS,
  },
  {
    id: "ini-constantes",
    icon: "🌡️",
    title: "Constantes: temperatura, oxígeno y tensión",
    furnish: "hospital",
    model: "hospital-silla-examen",
    sitio: SILLA,
    reto: R(
      proc("ini-constantes", "Constantes vitales", "En la silla de exploración: temperatura, saturación de oxígeno y tensión arterial", [
        "termómetro en el oído: tira del pabellón hacia arriba y atrás",
        "pinza de oxígeno en el índice, con la mano quieta y caliente",
        "espalda apoyada, pies en el suelo y {5|1|15} minutos de reposo sin hablar",
        "brazo apoyado a la altura del corazón; el manguito 3 cm sobre el codo",
        "tres lecturas: se descarta la primera",
      ], ["cruzas las piernas y hablas mientras mide", "el manguito sobre la ropa gruesa"], "Guía de la hipertensión de Columbia Británica, apéndice A (posición y lecturas); Masimo, precisión de la pulsioximetría"),
      "hospital-silla-examen",
      ["termometro", "pinza", "tablet", "poner-manguito", "manguito"],
      SILLA_MEDICO,
    ),
  },
  {
    id: "ini-auscultacion",
    icon: "🩺",
    title: "Auscultación del corazón y los pulmones",
    furnish: "hospital",
    model: "hospital-camilla",
    sitio: CAMILLA_SENTADA,
    reto: R(
      proc("ini-auscultacion", "Auscultación", "Sentada en la camilla: el médico escucha tu corazón y tus pulmones", [
        "te sientas erguida, con el torso descubierto",
        "el diafragma del estetoscopio en los cuatro focos del corazón",
        "respiras hondo por la boca cuando te lo pide",
        "por la espalda, de arriba abajo, comparando los dos lados",
      ], ["aguantas la respiración todo el rato", "ausculta por encima del abrigo"], "Bickley, L. S., Bates' Guide to Physical Examination (focos cardíacos y auscultación pulmonar comparada)"),
      "hospital-camilla",
      ["pedir", "auscultar", "auscultar", "auscultar-espalda"],
      // Beside the stretcher, in front of her knees and to her right.
      { x: -0.3, z: 0.9 },
    ),
  },
  {
    id: "ini-frotis",
    icon: "🧪",
    title: "Frotis nasal (protege a la gente y a los animales)",
    furnish: "hospital",
    model: "hospital-silla-examen",
    sitio: SILLA,
    reto: R(
      proc("ini-frotis", "Frotis nasofaríngeo", "Un frotis para descartar gripe y otros virus que podrías pasar a la gente o a los animales", [
        "inclinas la cabeza unos {70|20|120} grados hacia atrás y cierras los ojos",
        "te sujeta la frente",
        "el hisopo entra paralelo al paladar, hasta la distancia de la nariz a la oreja",
        "lo deja unos segundos, lo saca girándolo y lo mete en el tubo",
        "el tubo va al analizador: el resultado en 15 minutos",
      ], ["el hisopo sube hacia los ojos", "con la cabeza inclinada hacia delante"], "CDC, póster de la toma de muestras de gripe (frotis nasofaríngeo); Universidad de Barcelona 2018 (zoonosis inversa en aves antárticas)"),
      "hospital-silla-examen",
      ["pedir", "sujetar-frente", "frotis", "sacar-hisopo", "tablet"],
      SILLA_MEDICO,
    ),
  },
  {
    id: "ini-ecg",
    icon: "💓",
    title: "Electrocardiograma de 12 derivaciones",
    furnish: "hospital",
    model: "hospital-camilla",
    sitio: CAMILLA_TUMBADA,
    reto: R(
      proc("ini-ecg", "Electrocardiograma", "Tumbada en la camilla: diez electrodos y diez segundos de registro", [
        "te tumbas boca arriba, relajada, con el torso y los tobillos descubiertos",
        "palpa el ángulo de Louis y baja al 4.º espacio intercostal: V1 y V2",
        "V4 en el 5.º espacio, en la línea medioclavicular; V3 entre V2 y V4",
        "V5 y V6 a la misma altura que V4, hacia el costado",
        "cuatro electrodos en las muñecas y los tobillos",
        "sin moverte {10|60|2} segundos: el registro",
      ], ["V1 en el ombligo", "hablas durante el registro"], "ACT Ambulance Service, colocación de las 12 derivaciones del ECG"),
      "hospital-camilla",
      ["pedir", "palpar", "electrodos", "electrodos-lado", "electrodos-miembros", "tablet"],
      // Beside the stretcher, at her chest (she lies along it, facing her feet: her chest is behind her pelvis).
      { x: -0.85, z: -0.3 },
    ),
  },
  {
    id: "ini-vacuna",
    icon: "💉",
    title: "La vacuna que te falte",
    furnish: "hospital",
    model: "hospital-silla-examen",
    sitio: SILLA,
    reto: R(
      proc("ini-vacuna", "Vacuna en el deltoides", "La gripe de temporada, si te falta: en el músculo del hombro", [
        "te sientas con el brazo relajado y colgando, el hombro descubierto",
        "busca el acromion y pincha unos {5|1|15} cm por debajo",
        "aguja a 90 grados, en el deltoides",
        "inyecta, retira y presiona con una gasa",
        "esperas 15 minutos en observación",
      ], ["pincha en el codo", "la aguja tumbada a 15 grados"], "CDC, inyección intramuscular en adultos (deltoides, 90°, aguja de 22–25 G)"),
      "hospital-silla-examen",
      ["pedir", "palpar-hombro", "pinchar", "gasa", "tablet"],
      SILLA_MEDICO,
    ),
  },
  {
    id: "ini-apto",
    icon: "🪪",
    title: "Apta: las tres reglas del santuario",
    furnish: "hospital",
    model: "hospital-mesa-medico",
    reto: R(
      proc("ini-apto", "Apta para el santuario", "El veredicto y las tres reglas que protegen a los animales", [
        "el médico firma: apta",
        "regla 1: a {5|1|50} metros de los animales como mínimo",
        "regla 2: si enfermas, no te acerques a la fauna",
        "regla 3: botas limpias siempre, antes y después de cada colonia",
        "te da la mano y tu credencial",
      ], ["puedes tocar a las aves si llevas guantes", "con fiebre puedes ir a la colonia"], "NSF, guía actualizada de la gripe aviar (5 m de las aves; descontaminar las botas); IAATO, protocolos de gripe aviar"),
      "hospital-mesa-medico",
      ["firmar", "pedir", "pedir", "pedir", "dar-mano"],
      MESA_MEDICO,
    ),
    sitio: MESA,
  },
  // Then, as in Cold Sanctuary (NewcomerInitiator → AreaInitiator; Berón 2026-11-29): the first microcosm, back to the
  // infirmary, the Magnate takes her to the yoga room (upa-yoga of the neck), the second level (the Republic, in Plato's
  // mind), back, the Magnate takes her to the kitchen (cooking in bulk for the staff), and Aristotle's microcosm.
  { id: "ini-virtualizacion", icon: "🌀", title: "Tu primera virtualización: la Academia de Platón (vive su historia y vuelve)", furnish: "informatica", model: "simulador", micro: "academia-platon" },
  { id: "ini-magnate-yoga", icon: "🧘", title: "La Magnate te recibe en la enfermería y te lleva a la sala de yoga", furnish: "hospital", model: "hospital-mesa-medico", magnate: "salas", dice: "Bienvenida de vuelta. Ahora, tu cuerpo: ven conmigo a la sala de yoga; quien esté de turno te dará tu primera clase" },
  { id: "ini-yoga", icon: "🧘", title: "Upa-yoga de cuello y hombros", furnish: "salas", model: "yoga-esterilla", reto: YOGA, sitio: ESTERILLA },
  { id: "ini-republica", icon: "🏛️", title: "Al segundo nivel: la República, dentro de la mente de Platón (vive su historia y vuelve)", furnish: "informatica", model: "simulador", micro: "republica-platon" },
  { id: "ini-magnate-cocina", icon: "🍲", title: "La Magnate te espera al salir y te lleva a la cocina", furnish: "informatica", model: "simulador", magnate: "restaurante", dice: "Has visto la ciudad de Platón. Ahora a la cocina: cocinarás con quien esté de turno para todo el personal" },
  { id: "ini-cocina", icon: "🍲", title: "Cocinar por mayor para todo el personal", furnish: "restaurante", model: "cocina-prep-verdura", reto: COCINA },
  { id: "ini-aristoteles", icon: "📜", title: "Al microcosmos de Aristóteles: el Liceo y la Ética (vive su historia y vuelve)", furnish: "informatica", model: "simulador", micro: "aristoteles-liceo" },
];
