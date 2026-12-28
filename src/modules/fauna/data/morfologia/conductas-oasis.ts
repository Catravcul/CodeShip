import type { Conducta } from "./conductas";
import { conductaTierra, type EspecieTierra } from "./conductas-explotados";
import { conducta, type Especie } from "./conductas-s2-mas";

/**
 * LAS CONDUCTAS DE LA FAUNA DEL OASIS SUBTERRÁNEO (oasis.ts; reglas.md §1.8): cinco por especie, de cuatro categorías o
 * más, cada una con su fuente. Las de las aguas de la cueva, con las escenas de los del santuario 2; las de las galerías,
 * con las de tierra.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const PR = W("Olm");
const AX = W("Axolotl");
const ADW_AX = "Animal Diversity Web, https://animaldiversity.org/accounts/Ambystoma_mexicanum/";
const SLOW = "Slow Food, https://www.fondazioneslowfood.com/en/?p=100709";
const FB = "FishBase, https://www.fishbase.se/summary/26629";
const NI = W("Niphargus");
const AM = W("Amphipoda");
const NIFARGO = "Hydrobiologia 2022 (Niphargus aquilex), https://link.springer.com/article/10.1007/s10750-022-05058-6";
const ROSTRO = "Jugovic et al. 2010, Journal of Natural History 44: 2509–2533, https://zenodo.org/records/13899238";
const SPEL = "ZooKeys (Spelaeocaris electa, sp. nov.), https://pmc.ncbi.nlm.nih.gov/articles/PMC12856486/";
const VJ = "Diversity 2023, 15(8): 912, https://www.mdpi.com/1424-2818/15/8/912";
const TI = "ZooKeys 2012 (la muda de Titanethes albus), https://pmc.ncbi.nlm.nih.gov/articles/PMC3335403";
const COCHINILLAS = "Beauché y Richard 2013, PLoS ONE, https://pmc.ncbi.nlm.nih.gov/articles/PMC3585876";
const LE = W("Leptodirus");
const TEMENICA = "LIFE Habitats Temenica, https://www.lifehabitats.com/en/temenica/animals/animal/3/";
const RF = W("Greater_horseshoe_bat");
const RF_ADW = "Animal Diversity Web, https://animaldiversity.org/accounts/Rhinolophus_ferrumequinum/";
const ML = W("Little_brown_bat");
const AE = W("Edible-nest_swiftlet");
const ORYX = "Oryx, https://www.cambridge.org/core/journals/oryx/article/protection-of-the-whitenest-swiftlet-aerodramus-fuciphagus-in-the-andaman-islands-india-an-assessment/C193094526BC2B2BB729D06E87E254EB";
const PD = W("Black-tailed_prairie_dog");
const PRADERA = W("Prairie_dog");

const DEL_AGUA: readonly Especie[] = [
  {
    id: "proteo", come: { forma: "kril", mide: 0.12, nombre: "una gamba de la cueva", presa: true }, cria: { mide: 0.05, nombre: "un huevo", huevo: true }, refugio: { forma: "cueva", nombre: "una grieta con otros proteos" },
    cs: [
      ["caza", "a-oscuras", "Caza a oscuras", "Es ciego: nota en la cabeza los campos eléctricos débiles de los animales, encuentra así gambas y anfípodos, y se los traga enteros sin masticar.", PR],
      ["reproduccion", "danza", "Corteja abanicando la cola", "El macho echa a los demás de su sitio, da vueltas alrededor de la hembra, la abanica con la cola y la toca con el hocico; luego ella lo sigue. Puede durar un par de horas.", PR],
      ["crianza", "guarda-huevos", "Guarda sus huevos entre las piedras", "Pone unos 35 huevos, hasta 70, entre las rocas, y se queda a guardarlos. Solo cría cada doce años y medio, más o menos.", PR],
      ["social", "bajo-las-piedras", "Juntos bajo las piedras", "Fuera de la época de cría es sociable: se juntan varios bajo una piedra o en una grieta.", PR],
      ["sueno", "diez-anos", "Diez años sin comer", "Guarda reservas en el hígado y gasta tan poco que en un experimento aguantó diez años sin comer. Vive unos 68 años de media, y quizá más de cien.", PR],
      ["defensa", "luz", "Huye de la luz", "Aunque sus ojos están bajo la piel, ellos y la piel misma notan la luz, y busca lo oscuro. Si pasa tiempo iluminado, su piel se oscurece.", PR],
    ],
  },
  {
    id: "ajolote", come: { forma: "pez", mide: 0.15, nombre: "un pez pequeño", presa: true }, cria: { mide: 0.04, nombre: "un huevo", huevo: true },
    cs: [
      ["caza", "aspira", "Aspira la presa", "La encuentra por el olor, abre la boca de golpe y la sorbe con el agua; come gusanos, insectos, moluscos y peces.", `${AX}; ${ADW_AX}`],
      ["reproduccion", "vals", "Su vals", "La pareja se empuja y da vueltas en círculo, como en un vals; el macho se aparta moviendo la cola y ella lo sigue. Después pone de 100 a 300 huevos, uno a uno, en las plantas y las piedras.", ADW_AX],
      ["nacimiento", "huevos-en-la-planta", "Nacen solos", "A los 10–14 días salen de sus huevos y se valen solos desde el primer momento: nadie los cuida.", ADW_AX],
      ["defensa", "regenera", "Le vuelve a crecer una pata", "Si pierde una pata o la cola, le crece otra en unos meses, y también repara tejido del ojo, del corazón y partes del cerebro. Por eso lo crían en los laboratorios.", AX],
      ["sueno", "respira-quieto", "Quieto en el fondo", "Pasa casi todo el tiempo quieto en el fondo, moviendo las branquias para que les llegue agua nueva; a veces sube a tragar aire.", `${AX}; ${ADW_AX}`],
    ],
  },
  {
    id: "pez-popovo", come: { forma: "kril", mide: 0.15, nombre: "un anfípodo", presa: true }, cria: { mide: 0.3, nombre: "alevín" }, refugio: { forma: "cueva", nombre: "el sumidero por el que vuelve bajo tierra" },
    cs: [
      ["nido", "sumidero", "Vuelve bajo tierra", "Vive casi todo el año en lagos y sifones subterráneos. Cuando el valle inundado se seca, regresa con el agua por los sumideros.", SLOW],
      ["reproduccion", "lago-de-invierno", "Se junta en el lago de invierno", "Las lluvias de invierno hacían rebosar las fuentes y un gran lago cubría el Popovo polje: los de todas las cuevas salían y criaban mezclados. Las presas casi han acabado con ese lago.", SLOW],
      ["caza", "pirana", "La piraña de las cuevas", "Bajo tierra come insectos y otros animales pequeños con tanta ansia que en la región lo comparan con una piraña.", SLOW],
      ["social", "banco", "Salen por miles", "Salían de las fuentes en tal número que durante siglos fueron la comida de invierno de la gente del valle, que los pescaba con cestas de caña.", SLOW],
      ["defensa", "piel-gruesa", "Una piel gruesa", "De adulto la piel se le engrosa hasta tapar casi todas las escamas, sobre todo cuando desova.", FB],
    ],
  },
  {
    id: "anfipodo-cueva", come: { forma: "hierba", mide: 0.6, nombre: "hojas que trajo el agua" }, cria: { mide: 0.2, nombre: "una cría" }, refugio: { forma: "barro", nombre: "el barro del charco" },
    cs: [
      ["alimentacion", "hojas", "Come las hojas que trae el agua", "Come las hojas muertas que el agua arrastra a la cueva; prefiere las de fresno a las de aliso.", NIFARGO],
      ["caza", "gusanos", "También caza", "No solo come restos: caza gusanos vivos, y así aguanta mejor. Está de los más altos en la cadena del agua subterránea.", NIFARGO],
      ["reproduccion", "abrazo", "Viajan abrazados", "Como en los demás anfípodos, el macho agarra a la hembra y la lleva bajo el cuerpo durante días, hasta que ella muda y sus huevos están listos.", AM],
      ["crianza", "bolsa", "Una bolsa para los huevos", "La hembra lleva los huevos en una bolsa bajo el cuerpo. No hay larvas: de ellos salen crías ya con su forma.", AM],
      ["sueno", "ayuno", "Más de 200 días sin comer", "En la cueva la comida llega cuando llega: algunas especies de su género aguantan más de 200 días sin comer.", NI],
    ],
  },
  {
    id: "gamba-cueva", come: { forma: "liquen", mide: 0.6, nombre: "la película viva de una roca" }, cria: { mide: 0.05, nombre: "un huevo", huevo: true }, refugio: { forma: "cueva", nombre: "un sifón" },
    cs: [
      ["defensa", "rostro", "Un pincho contra el proteo", "Donde hay proteos, las gambas de cueva tienen más larga la punta de la frente: en las pruebas les costaba más tragárselas, y casi nunca las cogían por delante.", ROSTRO],
      ["defensa", "sobrevive", "Escapa herida", "Si el proteo falla, la gamba puede sobrevivir a la herida y escapar.", W("Troglocaris")],
      ["crianza", "huevos-colgados", "Lleva los huevos colgados", "Antes de poner, a la hembra le salen unos pelos largos bajo el vientre, donde los huevos van pegados hasta que nacen las crías.", SPEL],
      ["nido", "galerias-hondas", "En lo hondo de la cueva", "Vive en las aguas del fondo de Vjetrenica, con otros 47 animales que solo viven en el agua subterránea.", VJ],
      ["alimentacion", "raspa", "Raspa la roca", "Con los pelos de sus pinzas recoge de la piedra los restos y los seres diminutos que la cubren, como las demás de su familia.", "Fryer 1977, Philosophical Transactions of the Royal Society B 277: 57–129 (cómo comen las gambas atíidas)"],
    ],
  },
];

const DE_TIERRA: readonly EspecieTierra[] = [
  {
    id: "isopodo-cueva", medio: "roca", come: { forma: "arbol", mide: 1.2, nombre: "madera podrida" }, cria: { mide: 0.2, nombre: "una cría" }, refugio: { forma: "piedra", nombre: "una piedra húmeda" },
    cs: [
      ["alimentacion", "madera", "Come madera podrida", "Come la madera podrida y los demás restos que el agua mete en la cueva.", TI],
      ["defensa", "bucea", "Se mete en el agua", "Es una cochinilla de tierra, pero entra en el agua y aguanta sumergida mucho tiempo.", TI],
      ["sueno", "muda-por-mitades", "Muda por mitades", "Cambia primero la piel de la mitad de atrás y, de 3 a 5 días después, la de delante. Mientras se endurece, no apoya la mitad nueva.", TI],
      ["crianza", "treinta-semanas", "Meses con sus crías en la bolsa", "La hembra lleva los huevos en una bolsa bajo el cuerpo; una de laboratorio tardó 30 semanas en soltar a sus crías.", TI],
      ["social", "se-huelen", "Se buscan por el olor", "Las cochinillas de tierra se juntan, y encuentran a las demás de cerca por el olor.", COCHINILLAS],
    ],
  },
  {
    id: "escarabajo-cueva", medio: "roca", come: { forma: "estiercol", mide: 0.8, nombre: "guano de murciélago" }, cria: { mide: 0.35, nombre: "una larva" }, refugio: { forma: "cueva", nombre: "lo más húmedo de la cueva" },
    cs: [
      ["alimentacion", "guano", "Vive de lo que cae", "Come restos de animales y de plantas que trae el agua, y el guano de los murciélagos.", LE],
      ["defensa", "tantea", "Ve con las antenas", "No tiene ojos: con sus antenas y sus patas, larguísimas, nota lo que toca y lo que vibra, y así encuentra comida y evita a quien lo caza.", TEMENICA],
      ["defensa", "aire-guardado", "Lleva su propio aire", "Bajo los élitros en cúpula guarda aire húmedo, y lo respira al cruzar las partes secas de la cueva.", LE],
      ["reproduccion", "pocos-huevos", "Pocos huevos y grandes", "La hembra pone pocos huevos, muy grandes para ella, que tardan mucho en abrirse.", LE],
      ["nacimiento", "larva-que-no-come", "Una larva que no come", "Del huevo sale una larva que no come nunca: vive de lo que traía, y se transforma sin mudar por el camino.", LE],
      ["nido", "humedad", "Huele la humedad", "En las antenas tiene un órgano que mide la humedad del aire. Busca cuevas grandes, a 12 °C o menos.", LE],
    ],
  },
  {
    id: "murcielago-cueva", medio: "roca", come: { forma: "enjambre", mide: 0.6, nombre: "polillas", presa: true }, cria: { mide: 0.55, nombre: "su cría" }, refugio: { forma: "cueva", nombre: "el techo de la cueva" },
    cs: [
      ["caza", "desde-la-percha", "Espera a la polilla", "Muchas veces localiza al insecto desde donde está posado, sale a cortarle el paso y vuelve. Vuela bajo, de 0,3 a 6 m del suelo.", RF],
      ["social", "racimos", "Racimos en el techo", "Hibernan en grupo, colgados del techo de la cueva unos junto a otros, y vuelven al mismo sitio cada año.", RF_ADW],
      ["sueno", "manta-de-alas", "Duerme envuelto en sus alas", "De octubre a abril hiberna boca abajo, envuelto en las alas como en una manta. Se despierta de vez en cuando.", RF_ADW],
      ["crianza", "una-cria", "Una cría al año", "Pare una sola cría, en junio o julio, en una colonia de madres. Abre los ojos a los 7 días y vuela a las 3 o 4 semanas.", RF],
      ["defensa", "herradura", "Un altavoz en la nariz", "Grita por la nariz, a unos 81 kHz, y la herradura de piel dirige el sonido: con el eco sabe qué tiene delante sin luz ninguna.", RF],
    ],
  },
  {
    id: "murcielago-moreno", medio: "roca", come: { forma: "enjambre", mide: 1, nombre: "un enjambre de mosquitos", presa: true }, cria: { mide: 0.5, nombre: "su cría" }, refugio: { forma: "cueva", nombre: "una cueva húmeda para el invierno" },
    cs: [
      ["caza", "sobre-el-agua", "Caza sobre el agua", "Sale al anochecer y caza mosquitos, polillas y escarabajos junto al agua y al borde de los árboles, con unos 20 gritos por segundo.", ML],
      ["sueno", "noventa-dias", "Noventa días de un tirón", "Pasa el invierno en cuevas de más del 90 % de humedad, aletargado hasta 90 días seguidos. Pierde la cuarta parte de su peso.", ML],
      ["nido", "nariz-blanca", "El hongo del invierno", "Mientras hiberna, un hongo le crece en la piel, lo despierta y le hace gastar la grasa que guardaba: el síndrome de la nariz blanca.", `${ML}; Servicio de Parques Nacionales de EE. UU., https://www.nps.gov/articles/what-is-white-nose-syndrome.htm`],
      ["crianza", "tres-semanas", "Vuela a las tres semanas", "Tras 50 o 60 días de gestación pare una sola cría, de unos 2 g, que vuela a las tres semanas.", ML],
      ["reproduccion", "guarda-hasta-primavera", "Se aparean en otoño", "Se aparean en otoño, pero la hembra guarda el semen todo el invierno y la cría empieza en primavera.", ML],
    ],
  },
  {
    id: "salangana", medio: "roca", come: { forma: "enjambre", mide: 1, nombre: "insectos en el aire", presa: true }, cria: { mide: 0.5, nombre: "su pollo" }, refugio: { forma: "cueva", nombre: "su nido de saliva en la pared" },
    cs: [
      ["nido", "saliva", "Un nido de saliva", "Hace el nido solo con su saliva, que se endurece en capas pegada a la roca: blanco, casi transparente, de unos 6 cm. La gente se lo quita para hacer sopa.", AE],
      ["caza", "al-vuelo", "Come y bebe volando", "Pasa casi toda la vida en el aire: caza insectos al vuelo y bebe sin posarse. Nunca baja al suelo por gusto.", AE],
      ["defensa", "chasquidos", "Chasquidos en lo oscuro", "Dentro de la cueva suelta una serie de chasquidos y se guía por el eco hasta su nido, como los murciélagos.", AE],
      ["social", "colonia", "La misma pareja y la misma cueva", "Cría en colonias en cuevas y grietas de la costa, en pareja; al año, los jóvenes suelen volver a la cueva donde nacieron.", ORYX],
      ["reproduccion", "dos-huevos", "Dos huevos blancos", "Pone dos huevos blancos, sobre todo de febrero a abril. Si le quitan el nido, tiene que volver a empezar.", `${AE}; ${ORYX}`],
    ],
  },
  {
    id: "perrito-pradera", medio: "tierra", come: { forma: "hierba", mide: 0.4, nombre: "hierba corta" }, cria: { mide: 0.4, nombre: "su cría" }, refugio: { forma: "madriguera", nombre: "su madriguera, con su montículo" },
    cs: [
      ["social", "beso", "Se saludan con un beso", "Los de una familia se reconocen juntando las bocas y se acicalan unos a otros. A los de otra familia no.", PRADERA],
      ["defensa", "salto-y-grito", "El salto y el grito", "Se estira, echa las manos arriba y grita, y los vecinos lo imitan en ola por toda la colonia: así sabe cuántos están atentos.", PD],
      ["nido", "madriguera", "Una ciudad bajo tierra", "Cava túneles con cuartos para dormir, para el invierno y para las crías, de 2 a 3 m bajo el suelo, con un montículo en la boca.", PRADERA],
      ["crianza", "bajo-tierra", "Seis semanas bajo tierra", "Tras 34 días de gestación nacen de tres a cinco crías, que pasan unas seis semanas bajo tierra mamando antes de salir.", `${PD}; ${PRADERA}`],
      ["alimentacion", "hierba", "Pasta alrededor de casa", "Más de tres cuartos de lo que come en verano es hierba; en invierno, chumberas, cardos y raíces.", PD],
    ],
  },
];

export const CONDUCTAS_OASIS: readonly Conducta[] = [...DEL_AGUA.flatMap((e) => e.cs.map((c) => conducta(e, c))), ...DE_TIERRA.flatMap((e) => e.cs.map((c) => conductaTierra(e, c)))];
