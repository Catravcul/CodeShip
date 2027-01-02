import { real, supuesto, type Fuente } from "./tipos";

/**
 * H9 (Berón 2026-12-15: «las formas humanas de los maestros parecen los maestros insectos reutilizados, por ejemplo el
 * tiburón tiene 4 brazos, las extremidades super anchas, cuando lo ideal sería poner al tiburón en posición vertical,
 * pero teniendo el cuerpo grande y robusto, la gran cabeza, la boca y los dientes, la aleta dorsal en la espalda, la
 * aleta caudal y la cola convertidas en piernas, unos huesos nuevos en el cuello para que pueda mirar hacia el frente,
 * las aletas pectorales a los lados y los brazos por encima de las aletas. ¿Sabrías evaluar a los demás animales para
 * crearles formas humanas que mantengan en lo posible la forma animal?»; docs/design/morfologia.md §Planes de forma
 * humana). Lo inverso de D109 (un humano transformado sigue siendo humano): el ANIMAL en forma humana sigue siendo su
 * animal. Cada maestro tiene su PLAN DE ANTROPOMORFIZACIÓN: qué parte del animal pasa a qué parte humana (el tronco
 * vertical, de dónde salen los brazos y las piernas, si gana un cuello) y qué rasgos conserva. Las pruebas exigen un plan
 * para todo maestro y que su forma no tenga más miembros que los del animal más los nuevos que diga su plan.
 *
 * FICCIÓN del diseñador sobre la anatomía real de cada especie (las fuentes, en `fuente`); los planes, «nuestro».
 */
export interface PlanForma {
  /** El id de la especie (la librería de morfología). */
  readonly id: string;
  readonly santuario: 1 | 2 | 3;
  /** Los miembros o apéndices pares que tiene el animal (patas, brazos, tentáculos, apéndices) y cuáles. */
  readonly animal: { readonly miembros: number; readonly que: string };
  /** El tronco erguido: qué parte del animal es. */
  readonly tronco: string;
  /** La cabeza: qué es y cómo queda. */
  readonly cabeza: string;
  /** El cuello: `largo` (en L de la forma, 0 sin cuello); `nuevo` si el animal no lo tiene (huesos nuevos). */
  readonly cuello: { readonly largo: number; readonly nuevo: boolean; readonly que: string };
  /** Los brazos: cuántos pares, de qué parte del animal y cuántos miembros son nuevos (no los tiene el animal). */
  readonly brazos: { readonly pares: 1 | 2; readonly de: string; readonly nuevos: number };
  /** Las dos piernas: de qué parte y cuántas son nuevas. */
  readonly piernas: { readonly de: string; readonly nuevas: number };
  /** Los demás miembros del animal que se conservan (a la espalda, en la tripa, en la cintura): cuántos y dónde. */
  readonly resto: { readonly miembros: number; readonly que: string };
  /** Los rasgos que conserva: prefijos de ids que la forma debe tener (lo comprueba la prueba en las del 2). */
  readonly conserva: readonly string[];
  /** Si queda más simple de lo que pide el plan (los difíciles): qué falta. */
  readonly simplificado?: string;
  readonly fuente: Fuente;
}

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const NUESTRO = "nuestro (H9, Berón 2026-12-15): el plan; la anatomía, ";

// ═══════════════════════════════ Santuario 2: las criaturas que vencen a la muerte (criatura-humana.ts) ═══════════════

export const PLANES_S2: readonly PlanForma[] = [
  {
    id: "somniosus", santuario: 2,
    animal: { miembros: 0, que: "ninguno: aletas pares (pectorales y pélvicas), dos dorsales pequeñas, sin anal, y la cola con su caudal" },
    tronco: "el cuerpo grueso y robusto del tiburón, en vertical: la espalda gris con sus dos dorsales, el vientre al frente",
    cabeza: "la gran cabeza de tiburón, hocico corto y redondo, ojos pequeños y pálidos (con su copépodo), la boca por debajo con las filas de dientes: finos y puntiagudos arriba, anchos y cuadrados abajo",
    cuello: { largo: 0.15, nuevo: true, que: "huesos nuevos para que la cabeza mire al frente; en sus lados, las cinco hendiduras branquiales" },
    brazos: { pares: 1, de: "nuevos, encima de las aletas pectorales", nuevos: 2 },
    piernas: { de: "la cola y la aleta caudal partidas en dos: cada pierna acaba en un lóbulo de la caudal", nuevas: 2 },
    resto: { miembros: 0, que: "las pectorales a los lados (bajo los brazos) y las pélvicas en las caderas, como aletas" },
    conserva: ["dorsal-1", "dorsal-2", "pectoral-izq", "pectoral-der", "pelvica-", "diente-sup-", "diente-inf-", "branquia-", "lobulo-caudal-", "copepodo-", "hocico"],
    fuente: real(`${NUESTRO}${W("Greenland_shark")} (cuerpo macizo, hocico corto y redondo, ojos pequeños, cinco aberturas branquiales pequeñas; dientes de arriba finos y puntiagudos, de abajo anchos, cuadrados y entrelazados) y Compagno 1984, FAO Species Catalogue 4, Sharks of the World (Somniosidae: dos dorsales sin espinas, sin anal)`),
  },
  {
    id: "pulpo", santuario: 2,
    animal: { miembros: 8, que: "ocho brazos con ventosas" },
    tronco: "la masa visceral bajo el manto, erguida; el manto sube por detrás de la cabeza",
    cabeza: "la del pulpo: los ojos de pupila horizontal, el manto encima y el sifón a un lado",
    cuello: { largo: 0, nuevo: false, que: "sin cuello: la cabeza sobre la corona de brazos, como en el animal" },
    brazos: { pares: 1, de: "el primer par de brazos, con sus ventosas", nuevos: 0 },
    piernas: { de: "el par de atrás de los brazos (el pulpo anda de verdad sobre dos brazos)", nuevas: 0 },
    resto: { miembros: 4, que: "los otros cuatro brazos cuelgan de la cintura como una falda, con la membrana" },
    conserva: ["manto", "sifon", "ojo-", "pupila-", "ventosa-", "extra-"],
    fuente: real(`${NUESTRO}Huffard, Boneka y Full 2005, «Underwater bipedal locomotion by octopuses in disguise», Science 307: 1708 (Abdopus aculeatus y Amphioctopus marginatus andan sobre dos brazos de atrás)`),
  },
  {
    id: "hydra", santuario: 2,
    animal: { miembros: 6, que: "una corona de unos seis tentáculos alrededor del hipostoma" },
    tronco: "la columna verde, ya vertical en el animal (se fija por el disco basal)",
    cabeza: "el hipostoma con la boca, sin ojos (no los tiene), con cuatro tentáculos de corona",
    cuello: { largo: 0, nuevo: false, que: "sin cuello: la columna sigue hasta el hipostoma" },
    brazos: { pares: 1, de: "dos de sus tentáculos, con los cnidocitos", nuevos: 0 },
    piernas: { de: "la columna partida en dos al pie: cada pie es medio disco basal", nuevas: 2 },
    resto: { miembros: 4, que: "los otros cuatro tentáculos, la corona de la cabeza" },
    conserva: ["boca", "tentaculo-", "cnido-", "disco-basal-"],
    fuente: real(`${NUESTRO}${W("Hydra_(genus)")}: columna tubular, hipostoma con la boca y una corona de 4–12 tentáculos, disco basal; sin ojos`),
  },
  {
    id: "tardigrado", santuario: 2,
    animal: { miembros: 8, que: "cuatro pares de patas lobópodas con garras" },
    tronco: "el cuerpo de barril, de pie (el animal ya se yergue sobre el cuarto par)",
    cabeza: "la suya, sin cuello, con las dos manchas oculares y el tubo bucal con los estiletes",
    cuello: { largo: 0, nuevo: false, que: "sin cuello: el barril sigue hasta la cabeza" },
    brazos: { pares: 1, de: "el primer par de patas, con sus garras", nuevos: 0 },
    piernas: { de: "el cuarto par, el de atrás (el que se agarra al sustrato)", nuevas: 0 },
    resto: { miembros: 4, que: "el segundo y el tercer par, cortos y con garras, en la tripa" },
    conserva: ["tubo-bucal", "estilete-", "ojo-", "extra-", "garra-"],
    fuente: real(`${NUESTRO}${W("Tardigrade")}: cuatro pares de patas rechonchas con 4–8 garras; el cuarto par, al final y hacia atrás`),
  },
  {
    id: "hallucigenia", santuario: 2,
    animal: { miembros: 20, que: "siete pares de patas con garra y tres pares de tentáculos en el cuello" },
    tronco: "el tronco fino y largo, erguido, con las siete parejas de espinas por la espalda",
    cabeza: "pequeña, con dos ojos y el anillo de dientes, al final de su cuello largo",
    cuello: { largo: 0.08, nuevo: false, que: "su propio cuello largo, con los tres pares de tentáculos" },
    brazos: { pares: 1, de: "el primer par de patas con garra", nuevos: 0 },
    piernas: { de: "el último par de patas con garra", nuevas: 0 },
    resto: { miembros: 10, que: "los otros cinco pares, cortos, en hilera por la tripa" },
    conserva: ["ojo-", "boca", "tentaculo-", "espina-", "extra-"],
    fuente: real(`${NUESTRO}Smith y Caron 2015, «Hallucigenia's head and the pharyngeal armature of early ecdysozoans», Nature 523: 75–78`),
  },
  {
    id: "turritopsis", santuario: 2,
    animal: { miembros: 90, que: "hasta 80–90 tentáculos finos en el borde de la campana" },
    tronco: "el manubrio, con su estómago rojo que se ve dentro",
    cabeza: "la campana transparente, como un casco, con los bulbos naranjas del borde",
    cuello: { largo: 0, nuevo: false, que: "sin cuello: la campana sobre el manubrio" },
    brazos: { pares: 1, de: "dos haces de tentáculos", nuevos: 0 },
    piernas: { de: "dos haces de tentáculos", nuevas: 0 },
    resto: { miembros: 12, que: "los tentáculos que cuelgan del borde de la campana, como un velo" },
    conserva: ["campana", "estomago", "extra-", "bulbo-"],
    fuente: real(`${NUESTRO}${W("Turritopsis_dohrnii")}: campana de ~4,5 mm, estómago rojo, hasta 80–90 tentáculos`),
  },
  {
    id: "coscinasterias", santuario: 2,
    animal: { miembros: 7, que: "siete brazos (6–12), de largos distintos, con una mancha ocular en la punta" },
    tronco: "el disco, de pie, con la madreporita naranja",
    cabeza: "el brazo de arriba, con su mancha ocular roja en la punta",
    cuello: { largo: 0, nuevo: false, que: "sin cuello: el brazo sale del disco" },
    brazos: { pares: 1, de: "los dos brazos de los lados", nuevos: 0 },
    piernas: { de: "los dos brazos de abajo", nuevas: 0 },
    resto: { miembros: 2, que: "los dos brazos que vuelven a crecer, cortos, a la espalda" },
    conserva: ["madreporita", "ocelo-", "espinas-", "extra-"],
    simplificado: "la cabeza no es un brazo entero: un bloque alto con la mancha ocular",
    fuente: real(`${NUESTRO}${W("Coscinasterias_tenuispina")} y ${W("Starfish")} (mancha ocular en la punta de cada brazo)`),
  },
  {
    id: "rotifero", santuario: 2,
    animal: { miembros: 2, que: "ninguna pata: el pie con dos dedos y dos espolones" },
    tronco: "el cuerpo telescópico, erguido",
    cabeza: "la corona de dos ruedas de cilios, las dos manchas rojas y los trofos",
    cuello: { largo: 0.06, nuevo: false, que: "sus anillos telescópicos (la cabeza se mete en el tronco)" },
    brazos: { pares: 1, de: "nuevos, de la pared del cuerpo", nuevos: 2 },
    piernas: { de: "el pie partido en sus dos dedos, con un espolón cada uno", nuevas: 0 },
    resto: { miembros: 0, que: "nada" },
    conserva: ["rueda-", "trofos", "espolon-"],
    fuente: real(`${NUESTRO}${W("Bdelloidea")}: corona de dos ruedas de cilios, mástax con trofos, pie telescópico con espolones y dedos`),
  },
  {
    id: "monorhaphis", santuario: 2,
    animal: { miembros: 0, que: "ninguno: una espícula de sílice de hasta 3 m con el cuerpo blando alrededor" },
    tronco: "el manguito poroso de la esponja",
    cabeza: "el ósculo arriba, sin ojos",
    cuello: { largo: 0, nuevo: false, que: "sin cuello" },
    brazos: { pares: 1, de: "nuevos", nuevos: 2 },
    piernas: { de: "nuevas", nuevas: 2 },
    resto: { miembros: 0, que: "la espícula le atraviesa la espalda, de los pies a encima de la cabeza" },
    conserva: ["espicula", "osculo", "poro-"],
    simplificado: "no tiene miembros: brazos y piernas nuevos, lisos, del color de la esponja",
    fuente: real(`${NUESTRO}${W("Monorhaphis_chuni")}`),
  },
  {
    id: "arctica", santuario: 2,
    animal: { miembros: 1, que: "el pie musculoso (es un bivalvo: sin cabeza)" },
    tronco: "el cuerpo dentro de las dos valvas, que lo cubren por los lados como una armadura",
    cabeza: "nueva (los bivalvos no tienen cabeza): la charnela encima y los dos sifones en la cara",
    cuello: { largo: 0, nuevo: false, que: "sin cuello" },
    brazos: { pares: 1, de: "nuevos, del borde del manto", nuevos: 2 },
    piernas: { de: "el pie partido en dos", nuevas: 1 },
    resto: { miembros: 0, que: "nada" },
    conserva: ["valva-", "anillo-", "sifon-", "charnela"],
    simplificado: "la cabeza es nueva: un bloque bajo la charnela, con los sifones",
    fuente: real(`${NUESTRO}${W("Ocean_quahog")}`),
  },
  {
    id: "lamellibrachia", santuario: 2,
    animal: { miembros: 0, que: "ninguno: el penacho de branquias, el vestimento con sus pliegues, el tronco y las raíces en el tubo" },
    tronco: "el vestimento y el tronco, dentro de su tubo, que le cubre la espalda",
    cabeza: "el penacho rojo de branquias en lugar de pelo; sin ojos ni boca",
    cuello: { largo: 0, nuevo: false, que: "sin cuello" },
    brazos: { pares: 1, de: "los pliegues del vestimento, alargados", nuevos: 2 },
    piernas: { de: "las raíces del final del cuerpo", nuevas: 2 },
    resto: { miembros: 0, que: "nada" },
    conserva: ["penacho-", "tubo-", "raiz-"],
    fuente: real(`${NUESTRO}${W("Lamellibrachia_luymesi")} y ${W("Siboglinidae")}`),
  },
  {
    id: "alvinella", santuario: 2,
    animal: { miembros: 40, que: "decenas de pares de parápodos (un poliqueto), y cuatro pares de branquias" },
    tronco: "el cuerpo de anillos, erguido, con el vellón blanco de bacterias por la espalda",
    cabeza: "las branquias rojas en lugar de pelo y los tentáculos de la boca",
    cuello: { largo: 0, nuevo: false, que: "sin cuello" },
    brazos: { pares: 1, de: "el primer par de parápodos", nuevos: 0 },
    piernas: { de: "el último par de parápodos", nuevas: 0 },
    resto: { miembros: 6, que: "tres pares de parápodos cortos a los lados del tronco" },
    conserva: ["branquia-", "vellon-", "tubo-cola", "extra-"],
    fuente: supuesto(`${NUESTRO}${W("Pompeii_worm")} (el número de parápodos, aproximado)`),
  },
  {
    id: "nautilo", santuario: 2,
    animal: { miembros: 90, que: "unos 90 tentáculos sin ventosas" },
    tronco: "el cuerpo blando que sale de la concha; la concha, a la espalda como una mochila",
    cabeza: "la capucha encima, los ojos de agujero (sin cristalino) y los tentáculos bajo la cara",
    cuello: { largo: 0, nuevo: false, que: "sin cuello" },
    brazos: { pares: 1, de: "dos haces de tentáculos", nuevos: 0 },
    piernas: { de: "dos haces de tentáculos", nuevas: 0 },
    resto: { miembros: 8, que: "ocho tentáculos bajo la cara, como una barba" },
    conserva: ["capucha", "concha-", "extra-"],
    fuente: real(`${NUESTRO}${W("Nautilus")}`),
  },
  {
    id: "limulus", santuario: 2,
    animal: { miembros: 12, que: "seis pares en el prosoma: quelíceros, pedipalpos, tres pares de patas y las patas empujadoras" },
    tronco: "el prosoma y el opistosoma, de pie, con las branquias en libro en la tripa",
    cabeza: "la suya, bajo el borde del caparazón, con los dos ojos compuestos y los quelíceros",
    cuello: { largo: 0, nuevo: false, que: "sin cuello" },
    brazos: { pares: 1, de: "el primer par de patas, con su pinza", nuevos: 0 },
    piernas: { de: "las patas empujadoras (el último par), con las hojas de la punta", nuevas: 0 },
    resto: { miembros: 6, que: "tres pares de patas cortas en hilera por la tripa (los quelíceros, en la boca)" },
    conserva: ["herradura", "telson", "queli-", "libro-", "extra-", "hoja-"],
    fuente: real(`${NUESTRO}${W("Atlantic_horseshoe_crab")}`),
  },
  {
    id: "celacanto", santuario: 2,
    animal: { miembros: 4, que: "cuatro aletas lobuladas pares (pectorales y pélvicas), con huesos como los de nuestros brazos y piernas" },
    tronco: "el cuerpo de pez, azul con manchas blancas, erguido, con sus dos dorsales",
    cabeza: "la cabeza de pez con la boca grande",
    cuello: { largo: 0.07, nuevo: true, que: "huesos nuevos (los peces no tienen cuello) para mirar al frente" },
    brazos: { pares: 1, de: "las aletas pectorales lobuladas", nuevos: 0 },
    piernas: { de: "las aletas pélvicas lobuladas", nuevas: 0 },
    resto: { miembros: 0, que: "la cola de tres lóbulos detrás" },
    conserva: ["dorsal", "caudal", "flecos-", "mancha-"],
    fuente: real(`${NUESTRO}${W("Coelacanth")}: aletas lobuladas pares, cola de tres lóbulos; Amemiya et al. 2013, Nature 496: 311–316`),
  },
  // T128 (B1, B3): los emblemas de la segunda parte, con la misma transformación (criatura-humana.ts).
  {
    id: "paloma-bravia", santuario: 3,
    animal: { miembros: 4, que: "las dos alas y las dos patas" },
    tronco: "el pecho gris abombado de la paloma, erguido; el obispillo blanco en la espalda baja",
    cabeza: "la suya, pequeña y redonda: el pico corto y oscuro con la cera blanca en la base y el iris naranja",
    cuello: { largo: 0.12, nuevo: false, que: "el suyo, verde y morado iridiscente" },
    brazos: { pares: 1, de: "las alas, grises, con las remeras colgando del antebrazo y sus dos barras negras", nuevos: 0 },
    piernas: { de: "las patas rojas, con sus cuatro dedos (tres delante y uno detrás)", nuevas: 0 },
    resto: { miembros: 0, que: "la cola de plumas grises con la banda negra, detrás de las piernas" },
    conserva: ["pico", "cera", "ojo-", "remera-", "barra-", "obispillo", "rectriz-", "banda-cola", "dedo-pata-", "iris-collar"],
    fuente: real(`${NUESTRO}${W("Rock_dove")} (gris azulado, cuello verde y morado iridiscente, dos barras negras en el ala, obispillo blanco, banda negra en la cola, cera blanca, iris naranja, patas rojas)`),
  },
  {
    id: "pez-borron", santuario: 2,
    animal: { miembros: 0, que: "ninguno: las pectorales anchas y las pélvicas pequeñas, y la cola corta con su caudal" },
    tronco: "el cuerpo gelatinoso y rosado del pez, corto y blando, en vertical",
    cabeza: "la gran cabeza del pez como es en su agua (no la cara deshecha de fuera de ella): los ojos grandes, la boca ancha de labios gruesos y la piel suelta",
    cuello: { largo: 0, nuevo: false, que: "sin cuello: la gran cabeza sobre el tronco, como en el animal" },
    brazos: { pares: 1, de: "nuevos, encima de las pectorales anchas", nuevos: 2 },
    piernas: { de: "la cola corta partida en dos: cada pierna acaba en un lóbulo de la caudal", nuevas: 2 },
    resto: { miembros: 0, que: "las pectorales anchas a los lados (bajo los brazos) y las pélvicas pequeñas en las caderas, como aletas" },
    conserva: ["pectoral-ancha-", "pelvica-", "boca", "labio-", "ojo-", "pliegue-", "caudal-"],
    fuente: real(`${NUESTRO}${W("Psychrolutes_marcidus")} (cabeza grande, cuerpo de renacuajo, carne gelatinosa, aletas pectorales anchas; la cara de «el animal más feo», solo fuera del agua)`),
  },
];

/** El plan de una especie del 2, o de un emblema de la segunda parte (o undefined). */
export const planS2 = (id: string): PlanForma | undefined => PLANES_S2.find((p) => p.id === id);

// ═══════════════════════════════ Santuario 1 (CubeFigure con la cabeza y la cola de su especie) ═══════════════════════

const cuadrupedo = (id: string, que: string): PlanForma => ({
  id, santuario: 1,
  animal: { miembros: 4, que: "cuatro patas" },
  tronco: "el cuerpo de la figura de los integrantes, con su pelo por piel",
  cabeza: `la de su especie: ${que}`,
  cuello: { largo: 0, nuevo: false, que: "el de la figura" },
  brazos: { pares: 1, de: "las patas delanteras", nuevos: 0 },
  piernas: { de: "las patas traseras", nuevas: 0 },
  resto: { miembros: 0, que: "nada; su cola, detrás" },
  conserva: ["craneo", "cola"],
  fuente: supuesto(`${NUESTRO}la de su especie (adapters/three/s1-maestros.ts)`),
});
const aveS1 = (id: string, que: string): PlanForma => ({
  ...cuadrupedo(id, que),
  animal: { miembros: 4, que: "dos alas y dos patas" },
  brazos: { pares: 1, de: "las alas", nuevos: 0 },
  piernas: { de: "sus patas", nuevas: 0 },
});

export const PLANES_S1: readonly PlanForma[] = [
  aveS1("gallina", "pico, cresta y barbillas"),
  cuadrupedo("vaca", "hocico, orejas y cuernos"),
  cuadrupedo("oveja", "hocico y orejas"),
  cuadrupedo("cabra", "hocico, cuernos y barba"),
  aveS1("pato", "el pico ancho"),
  aveS1("pavo", "pico y carúncula"),
  cuadrupedo("conejo", "las orejas largas"),
  cuadrupedo("vison", "el hocico fino"),
  cuadrupedo("zorro-artico", "el hocico y las orejas cortas"),
  cuadrupedo("raton", "las orejas redondas"),
  cuadrupedo("rata", "el hocico y las orejas"),
  cuadrupedo("cobaya", "la cabeza redonda"),
  cuadrupedo("beagle", "las orejas caídas"),
  cuadrupedo("macaco", "la cara de mono"),
];

// ═══════════════════════════════ Santuario 3 (insecto-humanos, Berón 2026-12-07) ═════════════════════════════════════

/** El plan de un insecto maestro del 3: el de Berón (dos piernas del 3.er par y cuatro brazos con mano). */
export const planInsecto = (id: string): PlanForma => ({
  id, santuario: 3,
  animal: { miembros: 6, que: "tres pares de patas" },
  tronco: "el tórax y el abdomen, erguidos",
  cabeza: "la suya, con sus ojos compuestos, antenas y piezas bucales",
  cuello: { largo: 0, nuevo: false, que: "sin cuello: la cabeza sobre el protórax" },
  brazos: { pares: 2, de: "los pares 1 y 2", nuevos: 0 },
  piernas: { de: "el 3.er par", nuevas: 0 },
  resto: { miembros: 0, que: "nada; sus alas, plegadas a la espalda" },
  conserva: ["cabeza"],
  fuente: supuesto("ficción del diseñador, Berón 2026-12-07 (insecto-humano.ts)"),
});

/** ¿Cuadran los miembros? Brazos + piernas + resto ≤ los del animal + los nuevos. */
export const miembrosCuadran = (p: PlanForma): boolean => 2 * p.brazos.pares + 2 + p.resto.miembros <= p.animal.miembros + p.brazos.nuevos + p.piernas.nuevas;
