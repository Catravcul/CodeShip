/**
 * The challenges of the Academy's story (data/academia.ts HISTORIA): CodeShip's pattern, each mission solved by
 * ordering its steps (sanctuary-one's Procedure, run by application/challenges.ts procedureReto). Each with its source.
 */
import type { Procedure, Reality, RetoKind, Reward } from "@modules/sanctuary-one/data/retos";
import type { MotionId } from "@modules/sanctuary-one/data/animaciones";

const p = (id: string, title: string, kind: RetoKind, reward: Reward, scenario: string, steps: readonly string[], wrong: readonly string[], source: string, reality: Reality = "real"): Procedure => ({ id, title, kind, reward, scenario, steps, wrong, source, reality });

/** The Academy's other challenges (not in Plato's story now: kept for the place's people). */
export const RETOS_ACADEMIA: Readonly<Record<string, Procedure>> = {
  "aca-riego": p(
    "aca-riego",
    "Regar el olivar sagrado",
    "regar",
    "comida",
    "Cimón trajo el agua del Cefiso a la Academia: hoy toca regar los olivos de Atenea",
    [
      "mira que la acequia trae agua",
      "abre la compuerta de tierra con la azada",
      "lleva el agua por el surco hasta el alcorque de cada olivo",
      "cierra la compuerta cuando los alcorques estén llenos",
      "no cortes ni dañes ningún olivo sagrado (moriai)",
    ],
    ["corta una rama de un olivo sagrado para la lumbre", "deja la compuerta abierta toda la noche"],
    "Plutarco, Cimón 13.8 (el agua de la Academia); Lisias VII (los olivos sagrados, protegidos por ley); los pasos del riego por acequia: práctica tradicional",
  ),
  "aca-gnomon": p(
    "aca-gnomon",
    "Medir el día con el gnomon",
    "trabajar",
    "compania",
    "El gnomon es una varilla vertical: su sombra marca la hora y la estación",
    [
      "planta el gnomon vertical en suelo llano",
      "marca la punta de la sombra cada poco rato",
      "la sombra más corta del día es el mediodía",
      "en el solsticio de verano la sombra del mediodía es la más corta del año",
    ],
    ["la sombra más larga es el mediodía", "inclina el gnomon hacia el sol"],
    "Heródoto II.109 (el gnomon llegó de Babilonia); Diógenes Laercio III 37 y la Suda (Filipo de Opunte, astrónomo)",
  ),
  "aca-antorcha": p(
    "aca-antorcha",
    "La carrera de antorchas",
    "ejercicio",
    "fuerza",
    "Desde el altar de Prometeo se corre hacia la ciudad con la antorcha encendida",
    [
      "enciende la antorcha en el fuego del altar de Prometeo",
      "protege la llama con la mano al arrancar",
      "corre por el Dromos sin que se apague",
      "si se apaga, gana el siguiente que llegue con la suya encendida",
    ],
    ["vuelve a encenderla por el camino", "corre con la antorcha apagada"],
    "Pausanias I.30.2 (la carrera de antorchas desde el altar de Prometeo)",
  ),
};


/**
 * Plato's life, done with him (Berón 2026-11-29: «que Platón acompañe al jugador en cada reto… Doménica toma el papel de
 * fiel aprendiz que resuelve junto a él las misiones que cumplió en su vida… la animación la realiza Platón… Doménica
 * puede ayudarle haciéndole preguntas, entonces las respuestas de Platón son las acciones que resuelven el reto»). Each
 * step is Plato's answer, done by him; `PREGUNTAS_ACADEMIA` holds what Doménica asks before it.
 */
export const RETOS_PLATON: Readonly<Record<string, Procedure>> = {
  "aca-lucha": p(
    "aca-lucha",
    "Platón, luchador",
    "ejercicio",
    "fuerza",
    "De joven Platón luchó: lo entrenó Aristón de Argos y su nombre vendría de sus anchas espaldas. Pregúntale y te lo enseña en la palestra",
    [
      "deja la ropa en el vestuario (apodyterion)",
      "se unta de aceite de oliva en la sala del aceite",
      "se espolvorea de polvo fino para agarrar y no quemarse al sol",
      "lucha de pie en el foso de arena: gana quien derriba {3|2|5} veces",
      "se rasca el aceite y el polvo con el estrígilo",
      "se lava en las pilas de los baños",
    ],
    ["golpea al caído en el suelo", "lucha con la ropa puesta"],
    "Diógenes Laercio III 4 (Aristón de Argos, su maestro de lucha; el nombre por sus espaldas); Miller, S. G., Ancient Greek Athletics (2004); Vitruvio, De architectura V.11",
  ),
  "aca-tragedias": p(
    "aca-tragedias",
    "Las tragedias al fuego",
    "trabajar",
    "compania",
    "Antes de conocer a Sócrates, Platón escribía poemas y tragedias. En el hogar de su casa te cuenta qué hizo con ellos",
    [
      "saca las tablillas de sus tragedias y poemas",
      "iba a presentar una tragedia al concurso del teatro de Dioniso",
      "delante del teatro oye hablar a Sócrates",
      "echa sus versos al fuego: «Hefesto, ven aquí: Platón te necesita»",
      "desde entonces, con unos {20|30|40} años, es discípulo de Sócrates",
    ],
    ["gana el concurso de tragedias y deja la filosofía", "quema los libros de Sócrates"],
    "Diógenes Laercio III 5–6 (los poemas al fuego, parodiando la Ilíada XVIII 392; discípulo de Sócrates a los veinte años)",
  ),
  "aca-cuadrado": p(
    "aca-cuadrado",
    "Duplicar el cuadrado",
    "trabajar",
    "compania",
    "Como Sócrates con el joven esclavo del Menón, Platón dibuja en la arena de la exedra: ¿qué lado tiene un cuadrado del doble de área?",
    [
      "dibuja en la arena un cuadrado de {2|1|3} pies de lado: su área es 4",
      "dobla el lado: el área sale {16|8|4}, cuatro veces, no el doble",
      "prueba con 3 pies de lado: el área sale {9|8|6}, demasiado",
      "traza la diagonal del cuadrado",
      "el cuadrado construido sobre la diagonal tiene el doble de área: {8|6|16} pies cuadrados",
    ],
    ["dobla el lado para doblar el área", "suma las dos diagonales y divide entre dos"],
    "Platón, Menón 82b–85b (la duplicación del cuadrado)",
  ),
  "aca-jardin": p(
    "aca-jardin",
    "Cómo nació la Academia",
    "regar",
    "compania",
    "En su huerto junto a la Academia, Platón te cuenta cómo llegó a tenerlo, mientras lo cuida",
    [
      "viajó a Sicilia a ver el Etna y la corte de Dionisio de Siracusa",
      "le habló de la tiranía y el tirano, enfadado, lo hizo vender como esclavo en Egina",
      "Aníceris de Cirene lo compró por {20|5|100} minas y lo dejó libre",
      "Aníceris no aceptó que le devolvieran el dinero: con él le compraron este jardín",
      "aquí, junto al gimnasio de la Academia, abrió su escuela",
    ],
    ["Dionisio le regaló el jardín", "se quedó en Siracusa como consejero"],
    "Diógenes Laercio III 18–20 (el viaje, Egina, Aníceris y el jardín de la Academia; algunos dicen 30 minas); Plutarco, Dión 5",
  ),
  "aca-reloj": p(
    "aca-reloj",
    "El reloj de agua que silba",
    "trabajar",
    "compania",
    "Para despertar a sus discípulos antes del alba, Platón hizo un reloj de agua que silbaba de noche. En el Museo te enseña cómo",
    [
      "llena de agua la vasija de arriba",
      "el agua gotea despacio en la de abajo, siempre al mismo paso",
      "cuando la de abajo se llena, el agua empuja el aire por un tubo",
      "el tubo silba como una flauta: es el alba",
      "todos a la exedra: empieza la lección",
    ],
    ["el sol hace sonar el tubo", "la vasija de arriba se vacía de golpe"],
    "Aristocles, citado por Ateneo, Banquete de los eruditos IV 174c (el reloj nocturno de Platón, como un órgano de agua; tradición); Diels, H., Antike Technik (1914)",
  ),
  "aca-comida": p(
    "aca-comida",
    "La comida sencilla de Platón",
    "cocinar",
    "comida",
    "Platón comía con sencillez: tras sus cenas se estaba bien al día siguiente. En su cocina prepara la comida contigo",
    [
      "saca agua de la cisterna con la hidria",
      "muele la cebada en el molino de mano",
      "amasa la maza de cebada con agua y un poco de aceite",
      "sirve aceitunas, higos secos y queso",
      "mezcla el vino con agua en la crátera",
    ],
    ["sirve el vino puro, sin agua", "asa carne como en un día de fiesta"],
    "Ateneo, Banquete de los eruditos X 419c–d (las cenas sobrias de la Academia, Timoteo); Dalby, A., Siren Feasts (1996)",
  ),
  "aca-caverna": p(
    "aca-caverna",
    "La caverna: la puerta a la República",
    "trabajar",
    "compania",
    "En el patio de su casa Platón escribe la República, cómo sería una ciudad justa. Te cuenta su imagen más famosa y te invita a entrar en su mente",
    [
      "unos presos, encadenados desde niños, miran la pared del fondo de una cueva",
      "detrás arde un fuego y pasan objetos: solo ven sus sombras",
      "uno se suelta y sube hacia la salida: la luz le duele y al principio no ve",
      "fuera ve primero reflejos, luego las cosas y al fin el sol",
      "baja a liberar a los demás, aunque se burlen de él",
      "«Ven a mi ciudad»: abre la puerta de su mente, la República",
    ],
    ["los presos se sueltan solos y salen todos", "el que sale ya no vuelve nunca"],
    "Platón, República VII 514a–517a (la alegoría de la caverna); la República se escribió hacia 375 a. C.",
  ),
};

/** What Doménica asks before each of Plato's answers (one per step of his challenges). */
export const PREGUNTAS_ACADEMIA: Readonly<Record<string, readonly string[]>> = {
  "aca-lucha": ["¿Qué haces antes de luchar?", "¿Y el aceite?", "¿Para qué es ese polvo?", "¿Cómo se gana?", "¿Y después de luchar?", "¿Dónde te lavas?"],
  "aca-tragedias": ["¿Qué escribías de joven?", "¿Ibas a presentarlas?", "¿Y qué pasó?", "¿Qué hiciste con tus versos?", "¿Y desde entonces?"],
  "aca-cuadrado": ["¿Cómo dibujo un cuadrado de área 4?", "¿Y si doblo el lado?", "¿Con tres pies?", "¿Entonces cómo se hace?", "¿Y el cuadrado sobre la diagonal?"],
  "aca-jardin": ["¿Siempre viviste aquí?", "¿Y qué pasó con el tirano?", "¿Quién te salvó?", "¿Le devolviste el dinero?", "¿Y la escuela?"],
  "aca-reloj": ["¿Cómo sabes la hora de noche?", "¿Y luego?", "¿Cuándo suena?", "¿Qué se oye?", "¿Y entonces?"],
  "aca-comida": ["¿De dónde sale el agua?", "¿Y la harina?", "¿Cómo se hace la maza?", "¿Qué más comemos?", "¿Y el vino?"],
  "aca-caverna": ["¿Qué escribes?", "¿Qué ven los presos?", "¿Y si uno se suelta?", "¿Qué ve fuera?", "¿Vuelve a la cueva?", "¿Puedo ver tu ciudad?"],
};

/**
 * What she does at each step of each challenge (Berón 2026-11-24: «las animaciones deben ser al detalle»), from the
 * motions of sanctuary 1 (data/animaciones.ts), and what the one who is with her does meanwhile.
 */
export const PASOS_ACADEMIA: Readonly<Record<string, { readonly her: readonly MotionId[]; readonly partner: readonly MotionId[]; readonly lead?: "partner" }>> = {
  "aca-riego": { her: ["respirar", "agacharse", "agacharse", "agacharse", "respirar"], partner: ["pedir", "agacharse", "agacharse", "pedir", "respirar"] },
  "aca-gnomon": { her: ["agacharse", "agacharse", "respirar", "pedir"], partner: ["pedir", "agacharse", "pedir", "pedir"] },
  "aca-antorcha": { her: ["estirar", "guardia", "correr", "correr"], partner: ["pedir", "guardia", "correr", "respirar"] },
  // Plato's: he does it (partner), she asks and helps (her).
  "aca-lucha": { lead: "partner", her: ["pedir", "respirar", "pedir", "uchikomi", "pedir", "respirar"], partner: ["estirar", "mezclar", "agacharse", "derribo", "estirar", "agacharse"] },
  "aca-tragedias": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "respirar"], partner: ["agacharse", "pedir", "respirar", "servir-plato", "pedir"] },
  "aca-cuadrado": { lead: "partner", her: ["pedir", "agacharse", "pedir", "respirar", "pedir"], partner: ["agacharse", "agacharse", "agacharse", "agacharse", "pedir"] },
  "aca-jardin": { lead: "partner", her: ["pedir", "pedir", "respirar", "pedir", "agacharse"], partner: ["agacharse", "agacharse", "pedir", "agacharse", "pedir"] },
  "aca-reloj": { lead: "partner", her: ["pedir", "respirar", "pedir", "respirar", "pedir"], partner: ["servir-plato", "respirar", "pedir", "pedir", "pedir"] },
  "aca-comida": { lead: "partner", her: ["pedir", "agacharse", "pedir", "respirar", "pedir"], partner: ["agacharse", "mezclar", "cocinar", "emplatar-plato", "mezclar"] },
  "aca-caverna": { lead: "partner", her: ["pedir", "respirar", "pedir", "respirar", "pedir", "pedir"], partner: ["emplatar-plato", "pedir", "pedir", "pedir", "pedir", "pedir"] },
};

/** In a talk, she and they speak in turns. */
export const PASOS_DIALOGO: { readonly her: readonly MotionId[]; readonly partner: readonly MotionId[] } = { her: ["respirar", "pedir"], partner: ["pedir", "respirar"] };
