import type { Conducta } from "./conductas";
import { conductaTierra, type EspecieTierra } from "./conductas-explotados";

/**
 * LAS CONDUCTAS DE LOS ANIMALES DE HELL CREEK (cretacicos.ts; reglas.md §1.8): cinco por especie, de cuatro categorías o
 * más. De un animal extinto solo se sabe lo que dejan ver sus huesos, sus heridas y sus rastros; lo que hacen sus parientes
 * de ayer o de hoy se dice como tal, con la fuente de estos, y lo nuestro, también.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const TR = W("Triceratops");
const ED = W("Edmontosaurus");
const AN = W("Ankylosaurus");
const PC = W("Pachycephalosaurus");
const TY = W("Tyrannosaurus");
const AZ = W("Anzu_wyliei");
const OV = W("Oviraptoridae");
const DR = W("Dromaeosauridae");
const DE = W("Deinonychus");
const OR = W("Ornithomimus");
const TH = W("Thescelosaurus");
const CH = W("Champsosaurus");
const MA = W("Maiasaura");
const AVES = W("Ratite");

const ESPECIES: readonly EspecieTierra[] = [
  {
    id: "triceratops", medio: "tierra", come: { forma: "planta", mide: 0.12, nombre: "helechos" }, cria: { mide: 0.25, nombre: "una cría" },
    cs: [
      ["alimentacion", "corta-y-pica", "Corta con el pico", "Arranca las plantas bajas con el pico y las pica con cientos de dientes que se van renovando.", TR],
      ["social", "choque-de-golas", "Cruza los cuernos", "Cerca del 14 % tiene heridas en la gola: un estudio las atribuye a peleas entre ellos; otro lo discute.", TR],
      ["defensa", "planta-cara", "Le planta cara al tiranosaurio", "Un fósil tiene un cuerno roto y la cara mordida por un tiranosaurio, con el hueso ya curado: sobrevivió al ataque.", TR],
      ["nacimiento", "cuernos-de-joven", "Nace casi sin cuernos", "El cráneo más joven que se conoce mide 38 cm y sus cuernos son un bulto. Al crecer se curvan primero hacia atrás y luego hacia delante.", TR],
      ["sueno", "a-la-sombra", "Descansa a la sombra", "No se sabe cómo dormía. Aquí se echa como hacen hoy los rinocerontes en las horas de calor.", W("Rhinoceros")],
    ],
  },
  {
    id: "edmontosaurio", medio: "tierra", come: { forma: "arbol", mide: 0.6, nombre: "una conífera" }, cria: { mide: 0.2, nombre: "una cría" }, refugio: { forma: "nido-hierba", nombre: "un nido de tierra y hojas" },
    cs: [
      ["alimentacion", "muele", "Corta y muele", "Corta con el pico ancho, desde el suelo hasta unos 4 m de alto, y muele con filas de dientes apretados.", ED],
      ["social", "manada", "Viaja en manadas enormes", "Hay yacimientos con miles de huesos suyos juntos: vivía en grupos grandes.", ED],
      ["defensa", "se-levanta", "Corre sobre dos patas", "Anda a cuatro patas y, para huir, se levanta sobre las dos de atrás. Uno escapó de un tiranosaurio: la mordida de su cola está curada.", ED],
      ["nido", "nido-en-colonia", "Anida con las demás", "De él no se ha visto el nido. Un pariente suyo, Maiasaura, ponía los huevos en colonias y los tapaba con plantas.", MA],
      ["crianza", "lleva-comida", "Cuida de sus crías", "De él no se sabe. Las crías de Maiasaura nacían sin poder andar bien: sus padres les llevaban la comida al nido.", MA],
    ],
  },
  {
    id: "anquilosaurio", medio: "tierra", come: { forma: "planta", mide: 0.14, nombre: "helechos" }, cria: { mide: 0.25, nombre: "una cría" },
    cs: [
      ["alimentacion", "sin-escoger", "Come sin escoger", "Con el hocico ancho coge a bocados las plantas bajas; quizá también escarbaba raíces e insectos.", AN],
      ["defensa", "mazazo", "Da un mazazo", "La maza de la cola, lanzada de lado, podía romperle un hueso a quien lo atacara.", AN],
      ["social", "mide-la-maza", "Se mide con otro", "De él no se sabe. En un pariente, Zuul, las placas rotas de los costados dicen que se golpeaban entre ellos.", "Arbour, Zanno y Evans 2022, «Palaeopathological evidence for intraspecific combat in ankylosaurid dinosaurs», Biology Letters 18: 20220404"],
      ["sueno", "pegado-al-suelo", "Se pega al suelo", "No se sabe cómo dormía. Aquí se echa con las patas debajo: por arriba solo se ve hueso.", `${AN} (la armadura); la postura, nuestra`],
      ["nacimiento", "la-maza-crece", "La maza crece con él", "Las mazas que se conocen en su familia cambian mucho de forma y tamaño con la edad. Cómo nacía él no se sabe.", W("Ankylosauridae")],
    ],
  },
  {
    id: "paquicefalosaurio", medio: "tierra", come: { forma: "fruta", mide: 0.06, nombre: "frutos caídos" }, cria: { mide: 0.3, nombre: "un joven de cabeza plana" },
    cs: [
      ["alimentacion", "hojas-y-frutos", "Escoge hojas y frutos", "Sus dientes pequeños valen para hojas, semillas y frutos; los de delante de un joven parecen de comer también carne.", PC],
      ["social", "cabezazo", "Se da cabezazos", "Una de cada cinco cúpulas estudiadas tiene heridas curadas: se golpeaban con la cabeza.", PC],
      ["defensa", "embiste", "Embiste y corre", "Usar la cúpula contra quien lo ataca es idea nuestra; lo seguro es que corría sobre dos patas fuertes.", PC],
      ["nacimiento", "cabeza-plana", "De joven, la cabeza plana", "Los jóvenes tienen el cráneo plano y con cuernos largos. Al crecer, los cuernos menguan y sube la cúpula: por eso se creyó que eran otras dos especies.", PC],
      ["sueno", "echado", "Descansa echado", "No se sabe cómo dormía. Aquí se echa sobre las patas, como las aves corredoras.", AVES],
    ],
  },
  {
    id: "tiranosaurio", medio: "tierra", come: { forma: "carrona", mide: 0.3, nombre: "su presa", presa: true }, cria: { mide: 0.15, nombre: "una cría" },
    cs: [
      ["caza", "mordida", "Muerde hasta el hueso", "Tiene la mordida más fuerte de un animal de tierra que se conoce: rompe los huesos y se los traga.", TY],
      ["alimentacion", "tambien-carrona", "También come carroña", "Cazaba presas vivas y aprovechaba las muertas, como hacen hoy los grandes carnívoros.", TY],
      ["social", "mordiscos-en-la-cara", "Pelea a mordiscos", "Varios tienen en la cara mordiscos curados de otros tiranosaurios.", TY],
      ["crianza", "crias-finas", "Las crías, ligeras", "De joven es delgado y de patas largas: seguramente cazaba otras presas que los adultos. Que los padres lo cuiden es lo que hacen las aves y los cocodrilos de hoy.", TY],
      ["sueno", "se-echa", "Se echa sobre el vientre", "Se cree que descansaba apoyado en el hueso del pubis, y que los brazos podían ayudarle a levantarse.", TY],
    ],
  },
  {
    id: "anzu", medio: "flores", come: { forma: "planta", mide: 0.2, nombre: "brotes tiernos" }, cria: { mide: 0.2, nombre: "un polluelo" }, refugio: { forma: "nido-hierba", nombre: "el nido, con los huevos en corro" },
    cs: [
      ["alimentacion", "de-todo", "Come de todo", "Con un pico sin dientes, seguramente comía plantas, animales pequeños y quizá huevos.", AZ],
      ["nido", "empolla", "Se sienta sobre los huevos", "De él no se ha visto el nido. Varios parientes suyos murieron sentados sobre los huevos, con los brazos tapándolos.", OV],
      ["social", "luce-la-cresta", "Luce la cresta", "Su cresta es alta y de hueso muy fino: no servía para golpear, sí para que la vieran.", AZ],
      ["defensa", "garras", "Enseña las garras", "Tiene garras grandes y curvas en las manos. Uno de los fósiles tiene una costilla rota que se curó.", AZ],
      ["sueno", "hecho-un-ovillo", "Duerme sobre las patas", "No se sabe de él. Otros dinosaurios emplumados se fosilizaron dormidos, hechos un ovillo como un ave.", W("Mei_long")],
    ],
  },
  {
    id: "aquerorraptor", medio: "tierra", come: { forma: "carrona", mide: 0.18, nombre: "una presa pequeña", presa: true }, cria: { mide: 0.2, nombre: "un polluelo" }, refugio: { forma: "nido-hierba", nombre: "el nido" },
    cs: [
      ["caza", "garra-en-hoz", "Sujeta con la garra", "Como sus parientes, clava la garra en hoz para sujetar a la presa y se la come con la boca.", DR],
      ["alimentacion", "muerde-deprisa", "Muerde deprisa", "Los dromeosáuridos tenían dientes pequeños y curvos, para cortar trozos y no para romper huesos.", DR],
      ["social", "otros-cerca", "Otros, cerca", "De él no se sabe. De Deinonychus se han hallado varios junto a la misma presa; si cazaban juntos, se discute.", DE],
      ["nido", "empolla", "Calienta sus huevos", "De él no se sabe. Junto a un Deinonychus se halló un huevo que quizá estaba empollando.", DE],
      ["defensa", "abre-los-brazos", "Abre los brazos", "Se cree que las plumas de los brazos les servían para mantener el equilibrio y parecer más grandes.", DR],
    ],
  },
  {
    id: "ornitomimo", medio: "tierra", come: { forma: "hierba", mide: 0.12, nombre: "brotes y semillas" }, cria: { mide: 0.25, nombre: "un polluelo" }, refugio: { forma: "nido-hierba", nombre: "el nido" },
    cs: [
      ["alimentacion", "picotea", "Picotea de todo", "Su pico no tiene dientes: hojas, frutos, semillas y quizá insectos.", OR],
      ["defensa", "corre", "Corre", "No tiene armas: tiene patas largas, huesos huecos y buena vista. Huye antes que nadie.", OR],
      ["social", "plumas-de-adulto", "Enseña las alas", "Solo los adultos tienen las plumas largas de los brazos: seguramente eran para cortejar y para tapar los huevos.", OR],
      ["nido", "tapa-los-huevos", "Tapa el nido con las alas", "De él no se ha visto el nido. Aquí lo cubre con las alas, como hace hoy un avestruz.", `${OR}; ${W("Common_ostrich")}`],
      ["sueno", "con-el-cuello-alto", "Duerme con el cuello alto", "No se sabe de él. Las avestruces de hoy duermen sentadas con el cuello en alto.", W("Common_ostrich")],
    ],
  },
  {
    id: "tescelosaurio", medio: "tierra", come: { forma: "planta", mide: 0.18, nombre: "brotes" }, cria: { mide: 0.25, nombre: "una cría" }, refugio: { forma: "madriguera", nombre: "su madriguera" },
    cs: [
      ["alimentacion", "escoge-brotes", "Escoge los brotes", "Con el hocico estrecho elige los brotes y los guarda en los carrillos mientras mastica.", TH],
      ["nido", "excava", "Quizá excavaba", "Oía mal y olía muy bien, como los animales que viven bajo tierra. Un pariente, Oryctodromeus, apareció dentro de su madriguera.", `${TH}; ${W("Oryctodromeus")}`],
      ["crianza", "en-la-madriguera", "Cría bajo tierra", "De él no se sabe. En la madriguera de Oryctodromeus había un adulto con dos jóvenes.", W("Oryctodromeus")],
      ["defensa", "se-esconde", "Se esconde", "No corría tanto como otros de su talla, así que esconderse era lo suyo. Es idea nuestra, de su cuerpo.", TH],
      ["sueno", "enroscado", "Duerme enroscado", "No se sabe cómo dormía. Aquí, dentro de su madriguera y con la cola alrededor.", `${TH}; la postura, nuestra`],
    ],
  },
  {
    id: "campsosaurio", medio: "agua", come: { forma: "pez", mide: 0.12, nombre: "un pez" }, cria: { mide: 0.2, nombre: "una cría" }, refugio: { forma: "nido-hierba", nombre: "un hoyo en la orilla" },
    cs: [
      ["caza", "barre", "Barre el agua con el hocico", "Mueve de lado el hocico largo y fino y atrapa peces con los dientes, como un gavial.", CH],
      ["reproduccion", "sale-a-poner", "Solo ella sale del agua", "Hay dos tipos de esqueleto, uno con la cadera y las patas más fuertes: quizá las hembras, que saldrían a tierra a poner los huevos.", CH],
      ["defensa", "se-hunde", "Se hunde", "Es plano y se cree que pasaba mucho tiempo en el fondo. Que se esconda allí de un peligro es idea nuestra.", CH],
      ["social", "tres-ramas", "Muchos en el mismo río", "Sus huesos abundan en los mismos ríos. Si iban juntos no se sabe; aquí comparten la orilla, como los cocodrilos.", `${CH}; ${W("Crocodile")}`],
      ["sueno", "en-el-fondo", "Espera en el fondo", "Descansa en el fondo y sube a respirar por la punta del hocico.", CH],
    ],
  },
];

export const CONDUCTAS_CRETACICOS: readonly Conducta[] = ESPECIES.flatMap((e) => e.cs.map((c) => conductaTierra({ ...e, mama: false }, c)));
