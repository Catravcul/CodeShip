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
import type { Station } from "./estaciones";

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
   * Where she is on the thing while she is examined (estaciones.ts' frame: x across, z along, front −z), so she sits on
   * the chair's seat and lies along the stretcher (Berón 2026-11-29: «no se está sentando en la silla si no en el aire…
   * se ha acostado sobre el ancho de la cama»). Without it, she stands at the thing.
   */
  readonly sitio?: Station;
  /** A journey into a microcosm (its id, data/simulacion.ts MICROCOSMOS): done when she comes back with its story ended. */
  readonly micro?: string;
  /** The Magnate receives her here and takes her to this floor (its furnish). */
  readonly magnate?: string;
  /** What the Magnate says. */
  readonly dice?: string;
}

/** The exam chair's seat (its back at −z: she faces +z) and the stretcher, lying along it or sitting across it. */
const SILLA: Station = { x: 0, z: 0.03, face: Math.PI, y: -0.05 };
const CAMILLA_TUMBADA: Station = { x: 0, z: 0, face: 0 };
const CAMILLA_SENTADA: Station = { x: 0.12, z: 0, face: -Math.PI / 2, y: 0.3 };

const proc = (id: string, title: string, scenario: string, steps: readonly string[], wrong: readonly string[], source: string): Procedure => ({ id, title, kind: "atender-paciente", reward: "salud", scenario, steps, wrong, source: `${source}; ${CS}`, reality: "real" });

/** One clinician in front of her (her frame: x right, z ahead), his motion step by step. */
const medico = (steps: readonly MotionId[], front = { x: 0.35, z: 1.05 }, label = "Médico de turno"): SimReto["roles"][number] => ({ label, front, motion: steps[0]!, steps });

/** Her motion in each step (merged into data/animaciones.ts PROCEDURE_STEPS). */
export const PASOS_INICIACION: Readonly<Record<string, readonly MotionId[]>> = {
  "ini-recepcion": ["respirar", "pedir", "pedir", "respirar", "pedir"],
  "ini-biocontrol": ["levantar-pie", "estirar", "levantar-pie", "levantar-pie", "lavar-manos"],
  "ini-constantes": ["sentada-quieta", "sentada-quieta", "sentada-quieta", "brazo-apoyado", "brazo-apoyado"],
  "ini-auscultacion": ["sentada-quieta", "sentada-quieta", "respirar-hondo", "respirar-hondo"],
  "ini-frotis": ["cabeza-atras", "cabeza-atras", "cabeza-atras", "cabeza-atras", "sentada-quieta"],
  "ini-ecg": ["tumbada", "tumbada", "tumbada", "tumbada", "tumbada", "tumbada"],
  "ini-vacuna": ["brazo-descubierto", "brazo-descubierto", "brazo-descubierto", "brazo-descubierto", "sentada-quieta"],
  "ini-apto": ["respirar", "pedir", "pedir", "levantar-pie", "dar-mano"],
  "ini-yoga": ["cuello-flexion", "cuello-giro", "cuello-lado", "cuello-rueda", "hombros-rueda", "respirar"],
  "ini-cocina": ["lavar-manos", "mezclar", "cocinar", "mezclar", "cocinar", "emplatar-plato", "servir-plato"],
};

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
  roles: [{ label: "Quien da la clase", front: { x: 0, z: 1.6 }, motion: "cuello-flexion", steps: ["cuello-flexion", "cuello-giro", "cuello-lado", "cuello-rueda", "hombros-rueda", "respirar"] }],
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
  roles: [{ label: "Cocinero de turno", front: { x: 1.1, z: 0.4 }, motion: "lavar-manos", steps: ["lavar-manos", "mezclar", "cocinar", "mezclar", "cocinar", "emplatar-plato", "servir-plato"] }],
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
      ["tablet", "pedir", "pedir", "tablet", "dar-mano"],
    ),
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
      ["linterna", "linterna", "linterna", "pedir", "lavar-manos"],
    ),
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
      ["frotis", "pedir", "pedir", "manguito", "manguito"],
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
      ["pedir", "auscultar", "auscultar", "auscultar"],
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
      ["pedir", "frotis", "frotis", "frotis", "tablet"],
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
        "quieta {10|60|2} segundos: el registro",
      ], ["V1 en el ombligo", "hablas durante el registro"], "ACT Ambulance Service, colocación de las 12 derivaciones del ECG"),
      "hospital-camilla",
      ["pedir", "electrodos", "electrodos", "electrodos", "electrodos", "tablet"],
      // Beside the stretcher, at her chest (she lies along it).
      { x: 0.9, z: 0.15 },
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
      ["pedir", "pinchar", "pinchar", "pinchar", "tablet"],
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
      ["tablet", "pedir", "pedir", "pedir", "dar-mano"],
    ),
  },
  // Then, as in Cold Sanctuary (NewcomerInitiator → AreaInitiator; Berón 2026-11-29): the first microcosm, back to the
  // infirmary, the Magnate takes her to the yoga room (upa-yoga of the neck), the second level (the Republic, in Plato's
  // mind), back, the Magnate takes her to the kitchen (cooking in bulk for the staff), and Aristotle's microcosm.
  { id: "ini-virtualizacion", icon: "🌀", title: "Tu primera virtualización: la Academia de Platón (vive su historia y vuelve)", furnish: "informatica", model: "simulador", micro: "academia-platon" },
  { id: "ini-magnate-yoga", icon: "🧘", title: "La Magnate te recibe en la enfermería y te lleva a la sala de yoga", furnish: "hospital", model: "hospital-mesa-medico", magnate: "salas", dice: "Bienvenida de vuelta. Ahora, tu cuerpo: ven conmigo a la sala de yoga; quien esté de turno te dará tu primera clase" },
  { id: "ini-yoga", icon: "🧘", title: "Upa-yoga de cuello y hombros", furnish: "salas", model: "yoga-esterilla", reto: YOGA },
  { id: "ini-republica", icon: "🏛️", title: "Al segundo nivel: la República, dentro de la mente de Platón (vive su historia y vuelve)", furnish: "informatica", model: "simulador", micro: "republica-platon" },
  { id: "ini-magnate-cocina", icon: "🍲", title: "La Magnate te espera al salir y te lleva a la cocina", furnish: "informatica", model: "simulador", magnate: "restaurante", dice: "Has visto la ciudad de Platón. Ahora a la cocina: cocinarás con quien esté de turno para todo el personal" },
  { id: "ini-cocina", icon: "🍲", title: "Cocinar por mayor para todo el personal", furnish: "restaurante", model: "cocina-prep-verdura", reto: COCINA },
  { id: "ini-aristoteles", icon: "📜", title: "Al microcosmos de Aristóteles: el Liceo y la Ética (vive su historia y vuelve)", furnish: "informatica", model: "simulador", micro: "aristoteles-liceo" },
];
