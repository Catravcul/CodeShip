import { actor, cosa, fijo, momentos, p, type Categoria, type Conducta, type Forma, type Medio } from "./conductas";
import { real } from "./tipos";

/**
 * LAS CONDUCTAS DE LOS ANIMALES EXPLOTADOS, MAESTROS DEL SANTUARIO 1 (D81; reglas.md §1.8: su catálogo propio
 * obligatorio; `explotados.ts`). Cinco por especie, de cuatro categorías o más, cada una con su fuente: lo que hacen
 * cuando pueden vivir su vida (y que en las granjas y los laboratorios no pueden). Medidas en largos del adulto.
 * Las escenas son sencillas (un actor y lo que come, su cría, su grupo); su gesto, el de la librería.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;

/** Una conducta: su categoría decide su reparto (la crianza con su cría, lo social con otro, la comida con lo que come…). */
type C = readonly [categoria: Categoria, id: string, nombre: string, describe: string, fuente: string];
export interface EspecieTierra {
  readonly id: string;
  readonly medio: Medio;
  /** Lo que come (una planta o una presa). */
  readonly come: { readonly forma: Forma; readonly mide: number; readonly nombre: string; readonly presa?: boolean };
  /** Su cría (largos del adulto). */
  readonly cria: { readonly mide: number; readonly nombre: string };
  /** False when its young do not suckle (it is no mammal): the mother stands by them instead. */
  readonly mama?: false;
  /** Su refugio, para la conducta de nido. */
  readonly refugio?: { readonly forma: "madriguera" | "nido-hierba" | "nido-palos" | "cueva" | "piedra"; readonly nombre: string };
  readonly cs: readonly C[];
}

export function conductaTierra(e: EspecieTierra, [categoria, id, nombre, describe, fuente]: C): Conducta {
  const base = { id, especie: e.id, categoria, nombre, describe, fuente: real(fuente), medio: e.medio, duracion: 10 };
  const mama = categoria === "crianza" && e.mama !== false;
  const cria = (n = 0) => actor(`cria-${n}`, "cria", [p(0, "andar", [0.4 + n * 0.2, 0, 0.5], PI), p(3, mama ? "mamar" : "calma", [0.25 + n * 0.12, 0, 0.1], -PI / 2)], { mide: e.cria.mide, nombre: e.cria.nombre });
  switch (categoria) {
    case "alimentacion":
    case "caza":
      return { ...base, reparto: [actor("adulto", "adulto", [p(0, "andar", [0.8, 0, 0.6], -2.2), p(3, "comer", [0.15, 0, 0.1], -2.2)]), cosa("comida", e.come.presa || e.come.forma === "pez" ? "presa" : "planta", e.come.forma, e.come.mide, fijo([-0.2, 0, -0.1]), { nombre: e.come.nombre })], momentos: momentos([[0, "Busca"], [3, "Come"]]) };
    case "crianza":
    case "nacimiento":
    case "reproduccion":
      return { ...base, reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, 0], PI / 2), p(2, mama ? "tumbado" : "calma")]), cria(0), cria(1)], momentos: momentos([[0, "La madre"], [3, "Sus crías"]]) };
    case "social":
      return { ...base, reparto: [actor("uno", "adulto", [p(0, "andar", [-0.8, 0, 0], PI / 2), p(3, "calma", [-0.3, 0, 0], PI / 2)]), actor("otro", "grupo", [p(0, "andar", [0.8, 0, 0.2], -PI / 2), p(3, "calma", [0.3, 0, 0], -PI / 2)])], momentos: momentos([[0, "Se encuentran"], [3, "Juntos"]]) };
    case "sueno":
      return { ...base, reparto: [actor("adulto", "adulto", [p(0, "calma", [0, 0, 0], 0.4), p(3, "tumbado"), p(6, "dormir")]), actor("otro", "grupo", [p(0, "tumbado", [0.4, 0, -0.2], 0.9), p(5, "dormir")])], momentos: momentos([[0, "Se tumba"], [6, "Duerme"]]) };
    case "nido":
      return { ...base, reparto: [actor("adulto", "madre", [p(0, "andar", [0.9, 0, 0.5], -2), p(3, "excavar", [0.3, 0, 0.1], -2), p(7, "tumbado", [0, 0, 0])]), cosa("refugio", "nido", e.refugio?.forma ?? "nido-hierba", 1.2, fijo([0, 0, 0]), { nombre: e.refugio?.nombre ?? "su refugio" })], momentos: momentos([[0, "Busca sitio"], [3, "Prepara su refugio"], [7, "Se acomoda"]]) };
    default:
      // defensa (y lo demás): alerta ante lo que llega, y huye o se planta.
      return { ...base, reparto: [actor("adulto", "adulto", [p(0, "comer", [0, 0, 0], 0), p(2, "alerta", [0, 0, 0], 0.6), p(4, "correr", [-1.2, 0, -0.8], -2.4)]), actor("otro", "grupo", [p(0, "comer", [0.5, 0, 0.3], 0.3), p(2.4, "alerta"), p(4.3, "correr", [-0.8, 0, -1.2], -2.4)])], momentos: momentos([[0, "Tranquilos"], [2, "¡Alerta!"], [4, "Se ponen a salvo"]]) };
  }
}

const ESPECIES: readonly EspecieTierra[] = [
  {
    id: "vaca", medio: "tierra", come: { forma: "hierba", mide: 0.3, nombre: "hierba" }, cria: { mide: 0.38, nombre: "ternero" },
    cs: [
      ["alimentacion", "rumiar", "Pasta y rumia", "Pasta unas ocho horas al día arrancando la hierba con la lengua, y otras tantas tumbada rumiándola: la regurgita y la vuelve a masticar.", `${W("Cattle")}; ${W("Rumination")}`],
      ["crianza", "ternero", "Esconde y amamanta a su ternero", "Tras nueve meses de gestación pare un ternero que se pone en pie en una hora; los primeros días lo esconde en la hierba y vuelve a amamantarlo. En las granjas lecheras se lo quitan al nacer.", `${W("Cattle")}; Johnsen et al. 2016, «Is rearing calves with the dam a feasible option for dairy farms?», Applied Animal Behaviour Science 181: 1`],
      ["social", "mejor-amiga", "Su mejor amiga", "Tiene amigas: con su preferida al lado su pulso y su estrés bajan, y se lamen la cabeza y el cuello una a otra.", "McLennan 2013, tesis, Universidad de Northampton (las vacas con su compañera preferida, menos estrés); Val-Laillet et al. 2009, Applied Animal Behaviour Science 116: 141"],
      ["sueno", "tumbada", "Duerme tumbada con su grupo", "Pasa 10–12 horas al día tumbada; duerme a ratos cortos, con la cabeza apoyada en el costado, junto a las demás.", `${W("Cattle")}; Tucker et al. 2021, «Invited review: lying time and the welfare of dairy cows», Journal of Dairy Science 104: 20`],
      ["defensa", "rebano-alerta", "El rebaño se pone alerta", "Al ver algo raro levantan la cabeza todas, se juntan y miran; si es un perro o un lobo, se ponen en corro con los terneros dentro.", `${W("Cattle")}; Kilgour 2012, Applied Animal Behaviour Science 138: 1`],
    ],
  },
  {
    id: "oveja", medio: "tierra", come: { forma: "hierba", mide: 0.3, nombre: "hierba corta" }, cria: { mide: 0.35, nombre: "cordero" },
    cs: [
      ["alimentacion", "pastar", "Pasta en rebaño", "Pasta la hierba corta muy cerca del suelo, siempre a la vista de las demás, y luego rumia tumbada.", W("Sheep_behaviour")],
      ["crianza", "balido", "La madre y su cordero se reconocen", "La oveja huele y lame a su cordero al nacer y desde entonces lo reconoce entre cientos por el olor y por el balido, y él a ella.", `${W("Sheep_behaviour")}; Nowak et al. 2000, Animal Reproduction Science 60: 351`],
      ["social", "caras", "Reconoce caras", "Recuerda al menos 50 caras de otras ovejas durante dos años, y aprende la cara de una persona y la distingue en una foto.", "Kendrick et al. 2001, Nature 414: 165; Knolle et al. 2017, Royal Society Open Science 4: 171228"],
      ["sueno", "dormir-juntas", "Duermen juntas", "Duermen tumbadas cerca unas de otras; nunca todas a la vez: alguna vigila.", W("Sheep_behaviour")],
      ["defensa", "huir-en-grupo", "Huye en grupo", "Ante un peligro se aprietan en un grupo y corren juntas: el rebaño las protege; una oveja sola se angustia.", W("Sheep_behaviour")],
    ],
  },
  {
    id: "cabra", medio: "roca", come: { forma: "planta", mide: 0.4, nombre: "un arbusto" }, cria: { mide: 0.35, nombre: "cabrito" },
    cs: [
      ["alimentacion", "ramonear", "Ramonea arbustos", "Prefiere hojas, brotes y cortezas a la hierba; se pone de pie sobre las patas traseras para alcanzar las ramas, y sube a los árboles.", `${W("Goat")}; ${W("Argania")}`],
      ["crianza", "esconder-cabrito", "Esconde a su cabrito", "Los cabritos se quedan escondidos y quietos entre las rocas los primeros días; la madre vuelve a amamantarlos y los llama.", `${W("Goat")}; Lickliter 1984, Applied Animal Behaviour Science 13: 145`],
      ["social", "mirar-a-la-persona", "Pide ayuda mirando a la persona", "Cuando no puede abrir una caja con comida mira a la persona, como un perro: entiende que puede ayudarla.", "Nawroth et al. 2016, «Goats display audience-dependent human-directed gazing behaviour in a problem-solving task», Biology Letters 12: 20160283"],
      ["sueno", "dormir-en-alto", "Duerme en alto", "Busca un sitio alto y resguardado para tumbarse y dormir, como sus antepasadas en los riscos.", W("Goat")],
      ["defensa", "cabezazo", "Se planta y da cabezazos", "Se alza sobre las traseras y embiste con la frente y los cuernos; así también juegan y miden fuerzas.", W("Goat")],
    ],
  },
  {
    id: "conejo", medio: "tierra", come: { forma: "hierba", mide: 0.6, nombre: "hierba" }, cria: { mide: 0.25, nombre: "gazapo" },
    refugio: { forma: "madriguera", nombre: "la madriguera" },
    cs: [
      ["alimentacion", "cecotrofos", "Come hierba y la digiere dos veces", "Pasta al amanecer y al anochecer; por la mañana se come sus cecotrofos, las bolitas blandas que hace su ciego, para digerirla otra vez.", `${W("Rabbit")}; ${W("Cecotrope")}`],
      ["nido", "nido-de-pelo", "Hace un nido con su pelo", "Antes de parir la coneja cava una galería, la forra de hierba y se arranca pelo del pecho para mullirla.", W("European_rabbit")],
      ["crianza", "una-vez-al-dia", "Amamanta una vez al día", "Visita a sus gazapos solo unos minutos al día para amamantarlos, y tapa la entrada al irse: así no atrae a los depredadores.", "González-Mariscal y Rosenblatt 1996, Advances in the Study of Behavior 25: 333"],
      ["social", "binky", "El brinco de alegría", "Juegan, se acicalan unos a otros y, contentos, dan brincos girando en el aire (el «binky»).", W("Rabbit")],
      ["defensa", "tamborileo", "Golpea el suelo y huye", "Al ver un peligro golpea el suelo con las patas traseras para avisar a los demás y corre en zigzag a la madriguera.", W("European_rabbit")],
    ],
  },
  {
    id: "vison", medio: "agua", come: { forma: "pez", mide: 0.4, nombre: "un pez" }, cria: { mide: 0.3, nombre: "cría de visón" },
    refugio: { forma: "madriguera", nombre: "su madriguera en la orilla" },
    cs: [
      ["alimentacion", "pescar", "Pesca en el río", "Bucea hasta 5 m y caza peces, cangrejos de río y ranas; en la orilla, ratones y aves.", W("American_mink")],
      ["nido", "madriguera-orilla", "Su madriguera en la orilla", "Vive en una madriguera junto al agua, a menudo la de una rata almizclera, forrada de hierba y plumas.", W("American_mink")],
      ["crianza", "camada", "Cría a su camada", "Pare de cuatro a cinco crías ciegas que amamanta seis semanas; luego les enseña a cazar.", W("American_mink")],
      ["social", "solitario", "Solitario y con su territorio", "Vive solo en un tramo de río que recorre y marca; solo se junta en el celo. En las granjas lo encierran a la vista de otros, sin agua.", `${W("American_mink")}; Mason et al. 2001, «Frustrated mink», Nature 410: 35 (el agua para nadar es lo que más valoran)`],
      ["sueno", "dormir-madriguera", "Duerme hecho un ovillo", "Duerme enroscado en su madriguera buena parte del día y sale al anochecer.", W("American_mink")],
    ],
  },
  {
    id: "raton", medio: "tierra", come: { forma: "planta", mide: 0.6, nombre: "semillas" }, cria: { mide: 0.25, nombre: "cría de ratón" },
    refugio: { forma: "nido-hierba", nombre: "su nido de fibras" },
    cs: [
      ["alimentacion", "semillas", "Come semillas", "Come granos y semillas, y los guarda; prueba poco de lo nuevo para no envenenarse.", W("House_mouse")],
      ["nido", "nido", "Construye un nido", "Con papel, hierba o fibras hace un nido redondo y cerrado: lo necesita para no pasar frío (en los laboratorios a menudo no lo tiene).", `${W("House_mouse")}; Gaskill et al. 2013, PLoS ONE 8: e74153`],
      ["crianza", "camada", "Cuida a sus crías", "Pare de 5 a 10 crías ciegas y sin pelo; las amamanta y las devuelve al nido si se salen.", W("House_mouse")],
      ["social", "empatia", "Siente el dolor del otro", "Un ratón es más sensible al dolor si ve sufrir a su compañero de jaula, no a un extraño: contagio emocional.", "Langford et al. 2006, «Social modulation of pain as evidence for empathy in mice», Science 312: 1967"],
      ["defensa", "esconderse", "Se esconde pegado a la pared", "Evita los espacios abiertos y corre pegado a las paredes; ante un peligro se queda quieto o huye a su escondite.", W("House_mouse")],
    ],
  },
  {
    id: "rata", medio: "tierra", come: { forma: "fruta", mide: 0.3, nombre: "una fruta" }, cria: { mide: 0.25, nombre: "cría de rata" },
    refugio: { forma: "madriguera", nombre: "su madriguera" },
    cs: [
      ["alimentacion", "probar", "Prueba la comida y aprende de las demás", "Come de todo, pero lo nuevo lo prueba en poquito; aprende qué es bueno oliendo el aliento de otra rata.", `${W("Brown_rat")}; Galef y Wigmore 1983, Animal Behaviour 31: 748`],
      ["social", "cosquillas", "Ríe con las cosquillas", "Juegan a pelearse y ríen con chillidos de 50 kHz; si una mano les hace cosquillas, ríen y la buscan.", "Panksepp y Burgdorf 2003, Physiology & Behavior 79: 533"],
      ["crianza", "lamer", "Lame a sus crías", "La madre lame y acicala a sus crías; las que reciben más cuidados son de mayores menos ansiosas.", "Weaver et al. 2004, «Epigenetic programming by maternal behavior», Nature Neuroscience 7: 847"],
      ["nido", "madriguera", "Cava su madriguera", "Cava galerías con cámaras para dormir y guardar comida, y vive en colonias.", W("Brown_rat")],
      ["sueno", "dormir-apiladas", "Duermen apiladas", "Duermen juntas, unas sobre otras, en la madriguera; sueñan como nosotros con lo que hicieron de día.", `${W("Brown_rat")}; Wilson y McNaughton 1994, Science 265: 676`],
    ],
  },
  {
    id: "cobaya", medio: "tierra", come: { forma: "hierba", mide: 0.8, nombre: "heno" }, cria: { mide: 0.4, nombre: "cría de cobaya" },
    cs: [
      ["alimentacion", "heno", "Come heno todo el día", "Come hierba y heno a todas horas y necesita vitamina C de la comida porque, como nosotros, no la fabrica.", `${W("Guinea_pig")}; ${W("Vitamin_C")}`],
      ["crianza", "precociales", "Sus crías nacen listas", "Tras unos 68 días nacen crías con pelo, ojos abiertos y dientes, que corren y comen hierba el primer día.", W("Guinea_pig")],
      ["social", "silbidos", "Hablan silbando", "Viven en grupo y se comunican con silbidos, ronroneos y chirridos; saltan de alegría («popcorning»).", W("Guinea_pig")],
      ["sueno", "siestas", "Duerme a ratos", "Duerme muchas siestas cortas, a menudo con los ojos abiertos, y casi nunca todo el grupo a la vez.", W("Guinea_pig")],
      ["defensa", "quedarse-quieta", "Se queda quieta o huye en estampida", "Ante un ruido se queda inmóvil; si el peligro sigue, el grupo huye corriendo en todas direcciones.", W("Guinea_pig")],
    ],
  },
  {
    id: "beagle", medio: "tierra", come: { forma: "fruta", mide: 0.15, nombre: "comida" }, cria: { mide: 0.3, nombre: "cachorro" },
    cs: [
      ["alimentacion", "olfatear", "Busca la comida por el olor", "Sigue el rastro de la comida con la nariz pegada al suelo; su olfato es de los mejores de los perros.", W("Beagle")],
      ["crianza", "camada", "Cría a sus cachorros", "Pare de 6 a 8 cachorros que nacen ciegos; los amamanta y los limpia, y a las tres semanas empiezan a jugar.", `${W("Beagle")}; ${W("Puppy")}`],
      ["social", "jauria", "Vive en jauría", "Se crió para cazar en jauría: aúlla y ladra para avisar a los demás, y busca siempre compañía (perros o personas).", W("Beagle")],
      ["sueno", "dormir-acurrucado", "Duerme acurrucado", "Duerme unas 12 horas al día, acurrucado junto a los suyos; sueña y mueve las patas.", W("Dog")],
      ["defensa", "aullar", "Aúlla al ver algo raro", "Avisa con su aullido largo; se acerca a oler antes que atacar.", W("Beagle")],
    ],
  },
  {
    id: "macaco", medio: "tierra", come: { forma: "fruta", mide: 0.2, nombre: "una fruta" }, cria: { mide: 0.35, nombre: "cría de macaco" },
    cs: [
      ["alimentacion", "frutas", "Come frutas y semillas", "Come frutas, semillas, hojas e insectos; guarda comida en las bolsas de sus mejillas.", W("Rhesus_macaque")],
      ["crianza", "a-cuestas", "Lleva a su cría pegada", "La cría va agarrada al vientre de su madre los primeros meses y luego a su espalda; separadas, las dos sufren (lo que Harlow estudió con crueldad).", `${W("Rhesus_macaque")}; Harlow 1958, «The nature of love», American Psychologist 13: 673`],
      ["social", "acicalarse", "Se acicalan unos a otros", "Pasan horas acicalándose; así hacen amistades y se calman.", "Dunbar 1991, Folia Primatologica 57: 121"],
      ["sueno", "dormir-en-grupo", "Duermen juntos en las ramas", "Duermen sentados y abrazados en grupo en lo alto de los árboles o de un edificio.", W("Rhesus_macaque")],
      ["defensa", "amenaza", "Amenaza con la boca abierta", "Mira fijo con la boca abierta y las cejas alzadas para avisar; la tropa entera se une contra un peligro.", W("Rhesus_macaque")],
    ],
  },
  {
    id: "pato", medio: "agua", come: { forma: "planta", mide: 0.4, nombre: "lentejas de agua" }, cria: { mide: 0.3, nombre: "patito" },
    refugio: { forma: "nido-hierba", nombre: "su nido de plumón" },
    cs: [
      ["alimentacion", "filtrar", "Filtra el agua con el pico", "Mete el pico en el agua y filtra semillas, plantas e insectos; a veces mete la cabeza y deja la cola fuera.", W("Mallard")],
      ["nido", "plumon", "Forra su nido de plumón", "La pata hace un nido en el suelo cerca del agua y lo forra con plumón de su pecho.", W("Mallard")],
      ["crianza", "impronta", "Los patitos la siguen en fila", "Los patitos siguen a lo primero que ven moverse al nacer (la impronta) y van en fila tras su madre al agua.", `${W("Imprinting_(psychology)")}; Lorenz 1935, Journal für Ornithologie 83: 137`],
      ["social", "bano", "Se bañan juntos", "Se bañan, se sacuden y se arreglan las plumas con el aceite de su glándula; lo hacen juntos.", W("Domestic_duck")],
      ["sueno", "un-ojo", "Duerme con un ojo abierto", "Los del borde del grupo duermen con medio cerebro despierto y el ojo de fuera abierto.", "Rattenborg, Lima y Amlaner 1999, «Half-awake to the risk of predation», Nature 397: 397"],
    ],
  },
  {
    id: "pavo", medio: "hojarasca", come: { forma: "fruta", mide: 0.1, nombre: "bellotas" }, cria: { mide: 0.25, nombre: "pavito" },
    refugio: { forma: "nido-hierba", nombre: "su nido en el suelo" },
    cs: [
      ["alimentacion", "bellotas", "Picotea bellotas y semillas", "Escarba la hojarasca y picotea bellotas, semillas, bayas e insectos.", W("Wild_turkey")],
      ["social", "cortejo", "El macho abre la cola", "El macho hincha las plumas, abre la cola en abanico, arrastra las alas y hace «glu-glu»; su cabeza se pone roja y azul.", W("Wild_turkey")],
      ["nido", "nido-suelo", "Anida en el suelo", "La pava hace un hoyo poco profundo bajo un arbusto y lo forra de hojas.", W("Wild_turkey")],
      ["crianza", "pavitos", "Lleva a sus pavitos", "Los pavitos dejan el nido al día siguiente de nacer y siguen a su madre, que les enseña qué comer.", W("Wild_turkey")],
      ["sueno", "dormir-arbol", "Vuela a dormir a un árbol", "Al atardecer el pavo salvaje vuela a una rama alta a dormir; el de engorde, tan pesado, ya no puede.", `${W("Wild_turkey")}; ${W("Broad_Breasted_White_turkey")}`],
    ],
  },
];

export const CONDUCTAS_EXPLOTADOS: readonly Conducta[] = ESPECIES.flatMap((e) => e.cs.map((c) => conductaTierra(e, c)));
