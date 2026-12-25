/**
 * H8 (Berón 2026-12-15: «en la galería de animales parece que muchos no saben comer, como la anaconda»): CÓMO COME CADA
 * UNO, por tipos de alimentación reutilizables. Cada especie de la galería tiene su modo (la tabla especie → modo está en
 * `fauna/data/morfologia/alimentacion.ts`, con su prueba); el modo dice qué hace el cuerpo, en qué fases y con qué
 * comida, y su fuente. Los gestos (`fauna/data/morfologia/comer*.ts`) lo dibujan con los huesos de la especie.
 *
 * Puro: sin Three.js. Las fases son fracciones del ciclo (s) que se repite en bucle en la galería.
 */
export type ModoAlimentacion =
  // Reptiles y aves
  | "constrictor"
  | "picotear"
  | "escarbar-picotear"
  | "sondear-grietas"
  | "pastar-ave"
  | "picotear-erguida"
  | "filtrar-pato"
  | "desgarrar-garras"
  | "tragar-huesos"
  | "zambullida"
  | "arrebatar-al-vuelo"
  | "cazar-al-vuelo"
  | "perseguir-tragar"
  | "picar-tragar-entero"
  | "ramonear-reptil"
  | "raspar-algas"
  | "lanzar-mordisco"
  // Mamíferos
  | "pastar-rumiar"
  | "roer-con-manos"
  | "mordisquear"
  | "desgarrar-presa"
  | "hozar"
  | "pacer-de-rodillas"
  | "comer-con-manos"
  | "embestida-filtrar"
  | "morder-sacudir"
  | "atrapar-tragar"
  | "succion-bentica"
  // Peces
  | "succion"
  | "senuelo"
  | "colmillos"
  | "mandibula-proyectable"
  | "succion-cortar"
  // Invertebrados
  | "brazos-pico"
  | "filamentos-moco"
  | "tentaculos-a-boca"
  | "perforar-succionar"
  | "masticar-mandibulas"
  | "masticar-patas"
  | "lamer-chupar"
  | "sifonear"
  | "esponjear"
  | "raptorial"
  | "mascara"
  | "oruga-hoja"
  | "alimentada"
  | "ganchos-bucales"
  | "filtrador-sesil"
  | "corona-ciliada"
  | "quimiosintesis"
  | "pastar-bacterias"
  | "depositivoro"
  | "estomago-evertido"
  | "ayuno";

/** Lo que se ve comer (el adaptador lo dibuja con su forma y su color). */
export type TipoComida =
  | "presa"
  | "pez"
  | "carne"
  | "hueso"
  | "hierba"
  | "hoja"
  | "semilla"
  | "flor"
  | "fruta"
  | "insecto"
  | "pulgon"
  | "krill"
  | "alga"
  | "almeja"
  | "cangrejo"
  | "nieve-marina"
  | "sedimento"
  | "bacterias"
  | "jalea"
  | "estiercol"
  | "raiz";

export interface FaseComer {
  readonly id: string;
  /** Fracción del ciclo en que acaba. */
  readonly hasta: number;
}

export interface DefModo {
  readonly nombre: string;
  /** Qué hace el cuerpo, en una frase. */
  readonly como: string;
  /** Duración del ciclo que se repite (s); 0 si no come. */
  readonly ciclo: number;
  readonly fases: readonly FaseComer[];
  readonly comida: TipoComida | null;
  /** Fuente (las de cada especie, en la tabla de datos). */
  readonly fuente: string;
}

const F = (...p: [string, number][]): FaseComer[] => p.map(([id, hasta]) => ({ id, hasta }));
const M = (nombre: string, comida: TipoComida | null, ciclo: number, fases: FaseComer[], como: string, fuente: string): DefModo => ({ nombre, como, ciclo, fases, comida, fuente });

export const MODOS_ALIMENTACION: Readonly<Record<ModoAlimentacion, DefModo>> = {
  constrictor: M(
    "Constrictora",
    "presa",
    14,
    F(["acecho", 0.1], ["golpe", 0.16], ["enrollar", 0.4], ["tragar", 0.78], ["reposo", 1]),
    "acecha, golpea y muerde, se enrolla y aprieta; traga la presa entera, cabeza primero, con la boca desencajada, y el bulto baja por el cuerpo",
    "Cundall y Greene 2000, «Feeding in snakes»; ADW Eunectes murinus",
  ),
  picotear: M(
    "Picotear",
    "semilla",
    3.2,
    F(["mirar", 0.3], ["picar", 0.55], ["tragar", 0.75], ["mirar2", 1]),
    "mira el suelo de lado, baja la cabeza y picotea rápido; alza el pico para tragar",
    "Zweers et al. 1994, picoteo en aves granívoras",
  ),
  "escarbar-picotear": M(
    "Escarbar y picotear",
    "semilla",
    4,
    F(["escarbar", 0.4], ["atras", 0.5], ["picar", 0.85], ["tragar", 1]),
    "rasca el suelo con una pata y otra, da un paso atrás y picotea lo que ha destapado",
    "Galliformes: Dawkins 1989, «Time budgets in Red Junglefowl»",
  ),
  "sondear-grietas": M(
    "Sondear grietas",
    "insecto",
    3,
    F(["mirar", 0.3], ["sondear", 0.8], ["tragar", 1]),
    "mete el pico fino en las grietas de la roca, de lado, y saca insectos y arañas",
    "HBW Tichodroma muraria",
  ),
  "pastar-ave": M(
    "Pastar (ave)",
    "hierba",
    3,
    F(["bajar", 0.2], ["arrancar", 0.8], ["tragar", 1]),
    "con la cabeza baja arranca la hierba a tirones laterales del pico, muy deprisa",
    "Ánsares: Owen 1980, «Wild Geese of the World»",
  ),
  "picotear-erguida": M(
    "Picotear desde lo alto",
    "semilla",
    6,
    F(["bajar", 0.15], ["picar", 0.7], ["alzar", 0.82], ["tragar", 1]),
    "inclina el cuerpo y baja el cuello largo hasta el suelo; picotea escogiendo semillas, flores y brotes, que junta en el gaznate, y alza la cabeza para tragar el bolo, que baja por el cuello",
    "Struthio camelus: Wikipedia, Common ostrich («they will fill their gullet with food», bolo de hasta 210 ml); Animal Diversity Web («very selective feeders»)",
  ),
  "filtrar-pato": M(
    "Filtrar (pato de superficie)",
    "alga",
    4,
    F(["chapotear", 0.45], ["volcar", 0.85], ["salir", 1]),
    "filtra el agua con las laminillas del pico chasqueando y se vuelca, la cola al cielo, para comer del fondo",
    "Anas platyrhynchos: Kooloos et al. 1989, filtración en patos",
  ),
  "desgarrar-garras": M(
    "Desgarrar con el pico",
    "carne",
    4,
    F(["sujetar", 0.25], ["tirar", 0.7], ["tragar", 1]),
    "pisa la presa con las garras, baja el pico ganchudo, arranca tiras tirando hacia arriba y las traga",
    "Rapaces: Fowler et al. 2009, uso de garras y pico (PLoS ONE 4:e7999)",
  ),
  "tragar-huesos": M(
    "Tragar huesos",
    "hueso",
    5,
    F(["coger", 0.3], ["alzar", 0.5], ["tragar", 0.85], ["reposo", 1]),
    "coge un hueso con el pico, alza el cuello y lo traga entero (el 70–90 % de su dieta es hueso y médula)",
    "Margalida et al. 2009, dieta del quebrantahuesos",
  ),
  zambullida: M(
    "Zambullida en picado",
    "pez",
    5,
    F(["cernirse", 0.35], ["picado", 0.55], ["salir", 0.8], ["tragar", 1]),
    "vuela mirando el agua, pliega las alas y cae en picado; sale con el pez y lo traga",
    "Sula nebouxii: Zavalaga et al. 2007",
  ),
  "arrebatar-al-vuelo": M(
    "Arrebatar al vuelo",
    "pez",
    4,
    F(["volar", 0.4], ["bajar", 0.6], ["alzar", 0.8], ["tragar", 1]),
    "vuela bajo, baja el cuello y coge la comida de la superficie sin posarse",
    "Fregata: Weimerskirch et al. 2004; petrel níveo: Ainley et al. 1984",
  ),
  "cazar-al-vuelo": M(
    "Cazar al vuelo",
    "insecto",
    3,
    F(["volar", 0.5], ["boca", 0.85], ["tragar", 1]),
    "vuela con la boca muy abierta y atrapa insectos en el aire; los junta en una bola en la garganta",
    "Tachymarptis melba: Chantler 2000, «Swifts»",
  ),
  "perseguir-tragar": M(
    "Perseguir y tragar",
    "krill",
    3.5,
    F(["perseguir", 0.45], ["lanzar", 0.6], ["tragar", 0.85], ["nadar", 1]),
    "nada tras la presa, lanza la cabeza y la traga entera bajo el agua",
    "Pingüinos: Watanuki et al. 2010; Ponganis 2015",
  ),
  "picar-tragar-entero": M(
    "Picar y tragar entero",
    "presa",
    4.5,
    F(["acechar", 0.35], ["picar", 0.5], ["alzar", 0.7], ["tragar", 1]),
    "anda, baja el pico largo, coge una presa pequeña del suelo y la traga entera alzando la cabeza",
    "Azdárquidos como cigüeñas: Witton y Naish 2008 (PLoS ONE 3:e2271)",
  ),
  "ramonear-reptil": M(
    "Ramonear (reptil)",
    "hoja",
    4,
    F(["estirar", 0.3], ["morder", 0.55], ["arrancar", 0.75], ["tragar", 1]),
    "estira el cuello, muerde la planta con el pico o los dientes y la arranca de un tirón; traga con la cabeza alta, casi sin masticar",
    "Tortuga gigante: Blake et al. 2015; iguana terrestre: Christian et al. 1984",
  ),
  "raspar-algas": M(
    "Raspar algas",
    "alga",
    3.5,
    F(["inclinar", 0.25], ["raspar", 0.85], ["tragar", 1]),
    "ladea la cabeza y raspa las algas de la roca con mordiscos de lado",
    "Amblyrhynchus cristatus: Wikelski y Trillmich 1994",
  ),
  "lanzar-mordisco": M(
    "Acechar y lanzar el mordisco",
    "insecto",
    3.5,
    F(["acechar", 0.4], ["lanzar", 0.5], ["sacudir", 0.75], ["tragar", 1]),
    "acecha quieta, se lanza, muerde, sacude la presa y la traga a tirones de cabeza",
    "Lagartos insectívoros: Schwenk 2000, «Feeding»",
  ),
  "pastar-rumiar": M(
    "Pastar y rumiar",
    "hierba",
    6,
    F(["bajar", 0.12], ["arrancar", 0.45], ["alzar", 0.55], ["rumiar", 1]),
    "baja la cabeza, arranca la hierba con la lengua o los labios contra el rodete, alza la cabeza; el bolo sube por el cuello y lo mastica de lado a lado",
    "Hofmann 1989 (Oecologia 78:443); Gordon 2003, masticación rumiante",
  ),
  "roer-con-manos": M(
    "Roer con las manos",
    "semilla",
    3,
    F(["sentarse", 0.2], ["roer", 1]),
    "se sienta sobre las patas traseras, sujeta la comida con las manos y la roe con los incisivos muy deprisa",
    "Roedores: Whishaw 1996, manipulación del alimento",
  ),
  mordisquear: M(
    "Mordisquear",
    "hierba",
    3,
    F(["bajar", 0.15], ["mordisquear", 1]),
    "con la cabeza baja, corta la hierba con los incisivos a mordiscos muy rápidos, moviendo la nariz, sin usar las manos",
    "Lagomorfos y cobaya: Stott 2003; Chapman y Flux 2008",
  ),
  "desgarrar-presa": M(
    "Desgarrar la presa",
    "carne",
    4.5,
    F(["pisar", 0.2], ["tirar", 0.6], ["cortar", 1]),
    "pisa la presa con una pata, muerde y tira hacia atrás sacudiendo la cabeza; corta de lado con las muelas carniceras",
    "Carnívoros: Van Valkenburgh 1996; Mech y Boitani 2003 (lobo)",
  ),
  "pacer-de-rodillas": M(
    "Pacer de rodillas",
    "raiz",
    7,
    F(["arrodillarse", 0.12], ["hozar", 0.72], ["masticar", 0.88], ["alzarse", 1]),
    "se apoya en las muñecas, que tienen callos, y así pace la hierba corta y levanta bulbos y rizomas con el hocico y los colmillos",
    "Phacochoerus africanus: Animal Diversity Web («on their wrist joints, which are calloused and padded»); Wikipedia, Common warthog",
  ),
  hozar: M("Hozar", "raiz", 3.5, F(["hozar", 0.7], ["masticar", 1]), "empuja el hocico por la tierra, levanta raíces y lo mastica", "Sus scrofa: Studnitz et al. 2007, conducta de hozar"),
  "comer-con-manos": M(
    "Comer con las manos",
    "fruta",
    3.5,
    F(["coger", 0.3], ["llevar", 0.55], ["masticar", 1]),
    "sentado, coge la comida con una mano, se la lleva a la boca y mastica (guarda en los abazones)",
    "Macaca mulatta: Lambert 2005, abazones",
  ),
  "embestida-filtrar": M(
    "Embestida y filtrado",
    "krill",
    7,
    F(["acelerar", 0.2], ["abrir", 0.4], ["cerrar", 0.6], ["filtrar", 1]),
    "acelera, abre la boca casi en ángulo recto y la garganta se hincha de agua y kril; cierra y expulsa el agua por las barbas",
    "Goldbogen et al. 2017 (Annu. Rev. Mar. Sci.)",
  ),
  "morder-sacudir": M(
    "Morder y sacudir",
    "pez",
    4,
    F(["acercar", 0.3], ["morder", 0.45], ["sacudir", 0.8], ["tragar", 1]),
    "agarra la presa con los dientes y la sacude de lado a lado para partirla",
    "Orcinus orca: Ford y Ellis 2006",
  ),
  "atrapar-tragar": M(
    "Atrapar y tragar entero",
    "pez",
    3.5,
    F(["acercar", 0.35], ["atrapar", 0.5], ["voltear", 0.7], ["tragar", 1]),
    "lanza la cabeza, atrapa el pez, lo voltea y lo traga entero, cabeza primero",
    "Tursiops: Mann y Sargeant 2003; foca de Weddell: Davis et al. 1999",
  ),
  "succion-bentica": M(
    "Succión en el fondo",
    "almeja",
    4,
    F(["hocicar", 0.4], ["succionar", 0.85], ["escupir", 1]),
    "con el hocico en el fondo busca con los bigotes, chupa la almeja de su concha y escupe la concha",
    "Odobenus: Fay 1982; Kastelein y Mosterd 1989",
  ),
  succion: M(
    "Succión",
    "insecto",
    2.5,
    F(["acercar", 0.5], ["succionar", 0.6], ["tragar", 1]),
    "se acerca despacio y abre la boca de golpe: el agua entra y arrastra la presa",
    "Lauder 1985, succión en peces; Dutel et al. 2015 (celacanto)",
  ),
  senuelo: M(
    "Señuelo y engullir",
    "pez",
    4.5,
    F(["senuelo", 0.6], ["engullir", 0.7], ["tragar", 1]),
    "mueve la esca luminosa; cuando la presa se acerca abre la boca enorme de golpe y la engulle",
    "Pietsch 2009, «Oceanic Anglerfishes»",
  ),
  colmillos: M(
    "Colmillos",
    "pez",
    3.5,
    F(["acechar", 0.4], ["abrir", 0.55], ["empalar", 0.75], ["tragar", 1]),
    "abre la boca más de 90°, empala la presa con los colmillos y la traga entera",
    "Chauliodus: Tchernavin 1953; Schnell y Johnson 2017",
  ),
  "mandibula-proyectable": M(
    "Mandíbula proyectable",
    "pez",
    3,
    F(["acercar", 0.45], ["disparar", 0.6], ["recoger", 1]),
    "dispara las mandíbulas hacia delante como una catapulta y las recoge con la presa",
    "Mitsukurina: Nakaya et al. 2016 (J. Fish Biol.)",
  ),
  "succion-cortar": M(
    "Succión y corte",
    "carne",
    4.5,
    F(["succionar", 0.35], ["cortar", 0.85], ["tragar", 1]),
    "chupa la presa con la boca; si es grande, muerde y gira la cabeza para cortar un trozo con los dientes de abajo",
    "Somniosus: Nielsen et al. 2014; MacNeil et al. 2012",
  ),
  "brazos-pico": M(
    "Brazos y pico",
    "cangrejo",
    5,
    F(["abrazar", 0.35], ["llevar", 0.6], ["picar", 1]),
    "envuelve la presa con los brazos y sus ventosas, la lleva a la boca bajo la membrana y la parte con el pico",
    "Octopus: Mather 2008; Hanlon y Messenger 2018",
  ),
  "filamentos-moco": M(
    "Filamentos y moco",
    "nieve-marina",
    6,
    F(["tender", 0.4], ["recoger", 0.75], ["llevar", 1]),
    "tiende dos filamentos largos, recoge la nieve marina, la envuelve en moco con los brazos y se la lleva a la boca",
    "Vampyroteuthis: Hoving y Robison 2012 (Proc. R. Soc. B)",
  ),
  "tentaculos-a-boca": M(
    "Tentáculos a la boca",
    "krill",
    4,
    F(["tender", 0.4], ["atrapar", 0.55], ["llevar", 0.85], ["tragar", 1]),
    "tiende los tentáculos, atrapa la presa (con cnidocitos o ventosas) y la dobla hasta la boca, que se abre",
    "Hydra: Loomis 1955; medusas: Costello y Colin 2002; nautilo: Ward 1987",
  ),
  "perforar-succionar": M(
    "Perforar y succionar",
    "pulgon",
    3,
    F(["acercar", 0.35], ["perforar", 0.5], ["succionar", 1]),
    "clava los estiletes (o las mandíbulas huecas, o la probóscide) en la presa y le sorbe el contenido",
    "Tardígrados: Nelson et al. 2015; Asilidae: Wood 1981; Chrysoperla: Canard 2001",
  ),
  "masticar-mandibulas": M(
    "Masticar con mandíbulas",
    "hoja",
    2.5,
    F(["sujetar", 0.2], ["masticar", 1]),
    "sujeta la comida con las patas delanteras y los palpos y la corta con las mandíbulas, que se cierran de lado",
    "Chapman 2013, «The Insects», piezas bucales masticadoras",
  ),
  "masticar-patas": M(
    "Masticar con las patas",
    "almeja",
    3,
    F(["coger", 0.3], ["masticar", 1]),
    "sin mandíbulas: coge la comida con las quelas y la tritura con las bases espinosas de las patas (gnatobases) bajo el cuerpo",
    "Limulus: Botton 1984; Shuster et al. 2003",
  ),
  "lamer-chupar": M(
    "Lamer y chupar",
    "flor",
    3,
    F(["posarse", 0.25], ["lamer", 1]),
    "se posa en la flor, despliega la lengua (glosa) y lame el néctar, que sube por capilaridad",
    "Apis: Snodgrass 1956; Kim et al. 2011 (PNAS)",
  ),
  sifonear: M(
    "Sifonear",
    "flor",
    3.5,
    F(["desenrollar", 0.35], ["libar", 0.85], ["enrollar", 1]),
    "desenrolla la espiritrompa hasta el fondo de la flor y sorbe el néctar; luego la enrolla",
    "Lepidoptera: Krenn 2010 (Annu. Rev. Entomol.)",
  ),
  esponjear: M(
    "Esponjear",
    "fruta",
    2.5,
    F(["bajar", 0.25], ["esponjear", 1]),
    "baja la probóscide y apoya el labelo, una esponja que absorbe el líquido (escupe saliva para disolver lo sólido)",
    "Muscidae: Chapman 2013; Drosophila: Rajashekhar y Singh 1994",
  ),
  raptorial: M(
    "Captura raptora",
    "insecto",
    3.5,
    F(["acechar", 0.4], ["golpe", 0.5], ["masticar", 1]),
    "acecha quieta y lanza las patas delanteras en 50–70 ms; sujeta la presa y la mastica empezando por la cabeza",
    "Mantis: Corrette 1990; libélula (cesta de patas): Combes et al. 2012",
  ),
  mascara: M(
    "Máscara",
    "insecto",
    3,
    F(["acechar", 0.45], ["disparar", 0.55], ["masticar", 1]),
    "dispara la máscara (el labio articulado) en unos 25 ms y vuelve con la presa a las mandíbulas",
    "Pritchard 1965; Büsse et al. 2021 (J. Exp. Biol.)",
  ),
  "oruga-hoja": M(
    "Comer la hoja",
    "hoja",
    3,
    F(["comer", 1]),
    "sujeta el borde de la hoja con las patas y la come de arriba abajo en arco, mordisco a mordisco",
    "Bernays y Janzen 1988; Parnassius: Nakonieczny et al. 2007",
  ),
  alimentada: M(
    "Alimentada por las obreras",
    "jalea",
    3,
    F(["pedir", 0.45], ["recibir", 0.8], ["tragar", 1]),
    "mueve la cabeza pidiendo; la obrera (o los padres) le deja la comida en la boca",
    "Apis y Bombus: Winston 1987; Formica: Hölldobler y Wilson 1990; Nicrophorus: Smiseth et al. 2003",
  ),
  "ganchos-bucales": M(
    "Ganchos bucales",
    "fruta",
    2.5,
    F(["raspar", 1]),
    "raspa la comida blanda con los ganchos de la boca, una y otra vez, y sorbe el líquido",
    "Larvas de mosca: Schoofs et al. 2010",
  ),
  "filtrador-sesil": M(
    "Filtrar quieto",
    "nieve-marina",
    6,
    F(["aspirar", 0.6], ["expulsar", 1]),
    "bombea agua: entra por los poros o el sifón con las partículas y sale filtrada",
    "Esponjas: Leys et al. 2011; Arctica: Winter 1969",
  ),
  "corona-ciliada": M(
    "Corona de cilios",
    "bacterias",
    2,
    F(["girar", 1]),
    "los cilios de la corona giran como ruedas y meten el agua con algas en la boca; el mástax las tritura",
    "Rotifera: Wallace et al. 2006",
  ),
  quimiosintesis: M(
    "Simbiosis química",
    null,
    5,
    F(["abrir", 0.5], ["cerrar", 1]),
    "no tiene boca: abre el penacho rojo para tomar oxígeno y sus bacterias simbiontes hacen la comida con el sulfuro",
    "Lamellibrachia: Cordes et al. 2009",
  ),
  "pastar-bacterias": M(
    "Pastar bacterias",
    "bacterias",
    3,
    F(["raspar", 0.7], ["llevar", 1]),
    "raspa la película de bacterias de su sitio con los tentáculos o las patas y se la lleva a la boca",
    "Alvinella: Desbruyères et al. 1998; Rimicaris: Segonzac et al. 1993",
  ),
  depositivoro: M(
    "Comer sedimento",
    "sedimento",
    4,
    F(["recoger", 0.6], ["llevar", 1]),
    "recoge el sedimento del fondo con los tentáculos de la boca, uno a uno, y lo mete en la boca",
    "Holoturias abisales: Roberts et al. 2000",
  ),
  "estomago-evertido": M(
    "Estómago evertido",
    "almeja",
    7,
    F(["abrazar", 0.35], ["abrir", 0.55], ["evertir", 1]),
    "abraza la almeja con los brazos, la abre a tirones de sus pies ambulacrales y saca el estómago dentro para digerirla",
    "Asteroidea: Lawrence 2013, «Starfish»",
  ),
  ayuno: M("No come", null, 0, [], "la pupa no come: vive de las reservas de la larva mientras se transforma", "Chapman 2013, «The Insects», metamorfosis"),
};

/** La fase del ciclo de comer en el instante `t` (s), con `k` de 0 a 1 dentro de ella. Null si no come. */
export function faseComer(modo: ModoAlimentacion, t: number): { id: string; i: number; k: number; u: number } | null {
  const d = MODOS_ALIMENTACION[modo];
  if (!d.fases.length || d.ciclo <= 0) return null;
  const u = (((t % d.ciclo) + d.ciclo) % d.ciclo) / d.ciclo;
  let antes = 0;
  for (let i = 0; i < d.fases.length; i++) {
    const f = d.fases[i]!;
    if (u < f.hasta || i === d.fases.length - 1)
      return {
        id: f.id,
        i,
        k: Math.min(1, Math.max(0, (u - antes) / (f.hasta - antes))),
        u,
      };
    antes = f.hasta;
  }
  return null;
}

/** De 0 a 1 sin tirones. */
export const suave = (k: number): number => {
  const x = Math.min(1, Math.max(0, k));
  return x * x * (3 - 2 * x);
};

/** Sube y baja: 0 → 1 → 0. */
export const campana = (k: number): number => Math.sin(Math.PI * Math.min(1, Math.max(0, k)));

/**
 * La presa tragada entera: dónde va el bulto (0 la boca, 1 la cola, en fracción del cuerpo) y cuánto engorda (×
 * el grosor). Null si no hay bulto (aún no ha tragado, o mastica). Real: la serpiente la mete con la mandíbula que
 * «camina» y la empuja con la musculatura del cuello hasta el estómago, hacia el 40–50 % del cuerpo (Cundall y Greene
 * 2000); el que traga un pez entero lo nota en la garganta.
 */
export function bultoTragado(modo: ModoAlimentacion, t: number): { donde: number; grueso: number } | null {
  const f = faseComer(modo, t);
  if (!f) return null;
  if (modo === "constrictor") {
    if (f.id === "tragar") return { donde: 0.06 * suave(f.k), grueso: 0.4 + 0.5 * suave(f.k * 2) };
    if (f.id === "reposo") return { donde: 0.06 + 0.4 * suave(f.k), grueso: 0.9 };
    return null;
  }
  if (modo === "perseguir-tragar" || modo === "atrapar-tragar") {
    if (f.id === "tragar")
      return {
        donde: 0.05 + 0.15 * suave(f.k),
        grueso: 0.35 * campana(f.k) + 0.05,
      };
    return null;
  }
  return null;
}
