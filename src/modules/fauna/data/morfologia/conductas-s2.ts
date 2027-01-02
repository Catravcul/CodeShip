import { actor, cosa, grupo, momentos, p, type Conducta } from "./conductas";
import { real, supuesto } from "./tipos";

/**
 * LAS CONDUCTAS DE LOS DEL SANTUARIO 2 (T64; D22: «cada animal que se vaya a agregar debe cumplir con su catálogo
 * propio obligatorio»): la hydra, el tardígrado y la hallucigenia (maestros, con el pulpo, cuyas conductas están en
 * `conductas-s1.ts`) y la fauna abisal (el calamar vampiro, el rape abisal y el isópodo gigante). Medidas en largos del
 * protagonista. Lo de la hallucigenia, extinta, sale de sus fósiles: lo que no se sabe va como supuesto.
 */
const PI = Math.PI;
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const SC = "Smith y Caron 2015, Nature 523: 75–78";
/** El fondo de la nave del 2 está bajo el mar (D65): las del agua, con la superficie muy por encima. */
const HONDO = 4;

const HYDRA: readonly Conducta[] = [
  {
    id: "caza", especie: "hydra", categoria: "caza", nombre: "Caza con los cnidocitos",
    describe: "Espera pegada por el pie con los tentáculos abiertos; cuando una pulga de agua los roza, los cnidocitos disparan sus arpones con veneno, la paralizan, y los tentáculos la llevan a la boca.",
    fuente: real(`${W("Hydra_(genus)")} (cnidocitos, presas pequeñas como Daphnia)`), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      actor("hydra", "adulto", [p(0, "calma"), p(4, "alerta"), p(6, "comer")]),
      cosa("pulga", "presa", "kril", 0.12, [p(0, "nadar", [0.9, 0.9, 0.6], -2), p(4, "quieto", [0.25, 1.1, 0.1]), p(6, undefined, [0, 1.0, 0]), p(9, undefined, [0, 0.95, 0], undefined, { visible: false })], { color: 0xc8a070, nombre: "pulga de agua (Daphnia)" }),
    ],
    momentos: momentos([[0, "Los tentáculos abiertos, quieta"], [4, "La pulga de agua los roza: disparan los cnidocitos"], [6, "Los tentáculos la llevan a la boca"]]),
  },
  {
    id: "tragar", especie: "hydra", categoria: "alimentacion", nombre: "Abre la boca al oler el glutatión",
    describe: "La boca, en la punta del hipostoma, está cerrada; el glutatión que sale de la presa herida la hace abrirse y la presa entera, a veces más ancha que ella, entra en la columna, que se hincha.",
    fuente: real("Loomis 1955, Annals of the New York Academy of Sciences 62: 211–227 (la respuesta de alimentación al glutatión)"), medio: "agua", superficie: HONDO, duracion: 10,
    reparto: [
      actor("hydra", "adulto", [p(0, "calma"), p(2, "comer"), p(7, "calma", undefined, undefined, { escala: 1.08 })]),
      cosa("presa", "presa", "kril", 0.14, [p(0, "quieto", [0, 1.15, 0]), p(3, undefined, [0, 1.0, 0]), p(6, undefined, [0, 0.8, 0], undefined, { visible: false })], { color: 0xd8c0a0, nombre: "un copépodo paralizado" }),
    ],
    momentos: momentos([[0, "La presa, paralizada, llega a la boca"], [2, "El glutatión abre la boca"], [6, "La traga entera"]]),
  },
  {
    id: "yema", especie: "hydra", categoria: "reproduccion", tambien: ["nacimiento", "crianza"], nombre: "Una cría le brota del costado",
    describe: "Cuando hay comida se reproduce sin pareja: del costado de la columna le sale una yema que crece tentáculos y boca y, en unos días, se suelta como una hydra pequeña y entera.",
    fuente: real(`${W("Hydra_(genus)")} (gemación); Bosch 2007, Developmental Biology 303: 421–433`), medio: "agua", superficie: HONDO, duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "calma")]),
      actor("yema", "cria", [p(0, "quieto", [0.12, 0.35, 0], PI / 2, { escala: 0.4, roll: -0.9 }), p(6, undefined, [0.16, 0.35, 0], PI / 2, { escala: 0.9, roll: -0.9 }), p(10, "nadar", [0.5, 0.05, 0.2], PI / 2, { escala: 1, roll: 0 }), p(12, "calma", [0.6, 0, 0.3])], { mide: 0.5, nombre: "la yema, que se hace una hydra" }),
    ],
    momentos: momentos([[0, "Le brota una yema del costado"], [6, "Le crecen tentáculos y boca"], [10, "Se suelta: una hydra nueva"]]),
  },
  {
    id: "dormir", especie: "hydra", categoria: "sueno", nombre: "Duerme sin cerebro",
    describe: "Sin cerebro, solo una red de nervios, tiene un estado de sueño: cada pocas horas se queda quieta, con la columna algo encogida y los tentáculos caídos, y le cuesta más despertarse.",
    fuente: real("Kanaya et al. 2020, Science Advances 6: eabb9415 (sueño en Hydra, regulado por melatonina y dopamina)"), medio: "agua", superficie: HONDO, duracion: 10,
    reparto: [actor("hydra", "adulto", [p(0, "calma"), p(3, "dormir", undefined, undefined, { escala: 0.9 }), p(9, "calma", undefined, undefined, { escala: 1 })])],
    momentos: momentos([[0, "Despierta, se mece"], [3, "Duerme: quieta y algo encogida"], [9, "Despierta"]]),
  },
  {
    id: "contraer", especie: "hydra", categoria: "defensa", nombre: "Se encoge en una bolita",
    describe: "Si algo la toca o la sacude, contrae la columna y los tentáculos de golpe hasta quedarse en una bolita, y al rato se vuelve a estirar despacio.",
    fuente: real(`${W("Hydra_(genus)")} (contracción del cuerpo y los tentáculos al tocarla)`), medio: "agua", superficie: HONDO, duracion: 10,
    reparto: [
      actor("hydra", "adulto", [p(0, "calma"), p(3, "quieto", undefined, undefined, { escala: 0.35 }), p(7, "calma", undefined, undefined, { escala: 1 })]),
      cosa("gota", "otra-especie", "burbujas", 0.2, [p(0, "quieto", [0.9, 0.9, 0], 0, { visible: true }), p(2.5, undefined, [0.15, 0.6, 0]), p(4, undefined, [0.9, 1.5, 0], 0, { visible: false })], { nombre: "algo que la toca" }),
    ],
    momentos: momentos([[0, "Estirada"], [2.5, "Algo la toca"], [3, "Se encoge en una bolita"], [7, "Se vuelve a estirar"]]),
  },
];

const TARDIGRADO: readonly Conducta[] = [
  {
    id: "tonel", especie: "tardigrado", categoria: "defensa", tambien: ["sueno"], nombre: "Se hace un tonel (criptobiosis)",
    describe: "Cuando el musgo se seca, recoge la cabeza y las patas y se encoge en un tonel casi sin agua; así aguanta años, el frío, el calor, el vacío y la radiación, y con una gota de agua revive en minutos.",
    fuente: real("Jönsson et al. 2008, Current Biology 18: R729–R731 (vivos tras el vacío del espacio); Wikipedia, https://en.wikipedia.org/wiki/Cryptobiosis"), medio: "tierra", duracion: 14,
    reparto: [
      actor("tardigrado", "adulto", [p(0, "andar", [0, 0, -0.6], 0), p(3, "quieto", [0, 0, 0], 0, { escala: 0.6 }), p(10, "calma", undefined, undefined, { escala: 1 }), p(12, "andar", [0, 0, 0.5], 0)]),
      cosa("musgo", "planta", "liquen", 2, [p(0, "quieto", [0, -0.05, 0])], { color: 0x6a8a3a, nombre: "el musgo, que se seca" }),
      cosa("gota", "otra-especie", "burbujas", 0.6, [p(0, "quieto", [0, 0.6, 0], 0, { visible: false }), p(9, undefined, undefined, undefined, { visible: true }), p(10.5, undefined, [0, 0.1, 0], 0, { visible: false })], { nombre: "una gota de agua" }),
    ],
    momentos: momentos([[0, "El musgo se seca"], [3, "Se hace un tonel: casi sin agua, como muerto"], [9, "Una gota de agua"], [10, "Revive y sigue andando"]]),
  },
  {
    id: "caza", especie: "tardigrado", categoria: "caza", tambien: ["alimentacion"], nombre: "Perfora un rotífero con los estiletes",
    describe: "Milnesium es cazador: se acerca a un rotífero o a un nematodo, lo sujeta con la boca, lo perfora con sus dos estiletes y le sorbe el contenido por el tubo bucal.",
    fuente: real(`${W("Milnesium_tardigradum")} (depredador de rotíferos, nematodos y otros tardígrados)`), medio: "agua", superficie: 1.5, duracion: 12,
    reparto: [
      actor("tardigrado", "adulto", [p(0, "andar", [0, 0, -0.9], 0), p(4, "morder", [0, 0, -0.2], 0), p(9, "calma")]),
      cosa("rotifero", "presa", "kril", 0.35, [p(0, "retorcerse", [0, 0.05, 0.45], 0), p(9, undefined, undefined, undefined, { escala: 0.5 }), p(11, undefined, undefined, undefined, { visible: false })], { color: 0xe0d8c0, nombre: "un rotífero" }),
    ],
    momentos: momentos([[0, "Se acerca a un rotífero"], [4, "Lo perfora con los estiletes"], [6, "Le sorbe el contenido"]]),
  },
  {
    id: "puesta", especie: "tardigrado", categoria: "reproduccion", nombre: "Pone los huevos en su muda",
    describe: "Para crecer muda la cutícula, y muchas especies aprovechan: ponen los huevos dentro de la piel vieja que se quitan y los dejan allí, protegidos.",
    fuente: real("Nelson 2002, Integrative and Comparative Biology 42: 652–659"), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0]), p(3, "poner", [0, 0, 0]), p(7, "andar", [0, 0, 1.1], 0)]),
      cosa("muda", "nido", "exuvia", 1, [p(0, "quieto", [0, 0, 0], 0, { visible: false }), p(5, undefined, undefined, undefined, { visible: true })], { color: 0xe8dcc8, nombre: "la cutícula vieja (su muda)" }),
      cosa("huevos", "huevo", "huevos", 0.12, [p(0, "quieto", [0, 0.05, -0.1], 0, { visible: false }), p(4, undefined, undefined, undefined, { visible: true })], { color: 0xf0e8d0, nombre: "sus huevos, dentro de la muda" }),
    ],
    momentos: momentos([[0, "Va a mudar"], [3, "Pone los huevos dentro de la cutícula"], [7, "Se va: la muda los guarda"]]),
  },
  {
    id: "eclosion", especie: "tardigrado", categoria: "nacimiento", nombre: "Las crías salen de la muda",
    describe: "A las dos semanas o así nacen los jóvenes, ya con sus ocho patas y sus garras: son como los adultos en pequeño y salen de la muda andando.",
    fuente: real(`${W("Tardigrade")} (desarrollo directo; los jóvenes, como adultos pequeños)`), medio: "tierra", duracion: 12,
    reparto: [
      cosa("muda", "nido", "exuvia", 1, [p(0, "quieto", [0, 0, 0])], { color: 0xe8dcc8, nombre: "la muda con los huevos" }),
      cosa("huevos", "huevo", "huevos", 0.12, [p(0, "quieto", [0, 0.05, -0.1]), p(3, "abrir"), p(5, undefined, undefined, undefined, { visible: false })], { color: 0xf0e8d0 }),
      ...grupo("cria", "cria", 3, (i) => [p(0, "quieto", [0.05 * i, 0.05, -0.1], 0, { visible: false }), p(3.5, "calma", undefined, undefined, { visible: true }), p(5 + i, "andar", [0.4 * (i - 1), 0, 1.2], 0.3 * (i - 1))], () => ({ mide: 0.3, nombre: "un joven recién nacido" })),
    ],
    momentos: momentos([[0, "Los huevos, en la muda"], [3, "Eclosionan"], [5, "Los jóvenes salen andando"]]),
  },
  {
    id: "garras", especie: "tardigrado", categoria: "social", nombre: "Se agarran juntos al musgo",
    describe: "Viven muchos juntos en el mismo cojín de musgo, cada uno agarrado con las garras de sus ocho patas, andando despacio entre las hojitas mojadas.",
    fuente: real(`${W("Tardigrade")} (en musgos y líquenes, en densidades de hasta miles por gramo)`), medio: "tierra", duracion: 12,
    reparto: [
      ...grupo("tardigrado", "grupo", 3, (i) => [p(0, "andar", [0.8 * (i - 1), 0, -0.6 + 0.3 * i], 0.2 * i), p(6, "calma", [0.7 * (i - 1), 0, 0.4 + 0.2 * i])]),
      cosa("musgo", "planta", "liquen", 3, [p(0, "quieto", [0, -0.05, 0])], { color: 0x6a8a3a, nombre: "un cojín de musgo mojado" }),
    ],
    momentos: momentos([[0, "Varios en el mismo musgo"], [6, "Agarrados con las garras"]]),
  },
];

const HALLUCIGENIA: readonly Conducta[] = [
  {
    id: "esponja", especie: "hallucigenia", categoria: "alimentacion", nombre: "Sobre una esponja",
    describe: "Sus fósiles aparecen junto a esponjas del esquisto de Burgess: se cree que se agarraba a ellas con las garras de sus patas y comía con los tentáculos del cuello lo que pasaba o lo que había en ellas.",
    fuente: real("Caron y Jackson 2006, Palaios 21: 451–465 (junto a esponjas como Vauxia); la dieta es supuesta"), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      actor("hallucigenia", "adulto", [p(0, "andar", [0, 0.5, -0.4], 0), p(5, "comer", [0, 0.55, 0.1], 0)]),
      cosa("esponja", "planta", "planta", 1.2, [p(0, "ondear", [0, 0, 0])], { color: 0xd8c090, nombre: "una esponja (Vauxia)" }),
    ],
    momentos: momentos([[0, "Sube a una esponja"], [5, "Come con los tentáculos del cuello"]]),
  },
  {
    id: "espinas", especie: "hallucigenia", categoria: "defensa", nombre: "Las espinas hacia el que ataca",
    describe: "Sus catorce espinas, rígidas y en punta, miran arriba y a los lados: ante un depredador se agacha sobre las patas y le ofrece la espalda llena de pinchos. (Lo que hacía es supuesto; las espinas, reales.)",
    fuente: supuesto(`${SC} (las espinas dorsales); la conducta, nuestra`), medio: "agua", superficie: HONDO, duracion: 10,
    reparto: [
      actor("hallucigenia", "adulto", [p(0, "andar", [0, 0, -0.4], 0), p(4, "amenaza", [0, -0.03, 0], 0), p(8, "andar", [0, 0, 0.6], 0)]),
      cosa("depredador", "depredador", "pez", 1.5, [p(0, "nadar", [1.8, 0.6, 1.2], -2.2), p(4, undefined, [0.6, 0.5, 0.3], -2.2), p(6, undefined, [2.2, 0.8, 1.8], 0.8)], { color: 0x6a6a7a, nombre: "un depredador del Cámbrico" }),
    ],
    momentos: momentos([[0, "Llega un depredador"], [4, "Se agacha: las espinas arriba"], [6, "El depredador se va"]]),
  },
  {
    id: "grupo", especie: "hallucigenia", categoria: "social", nombre: "Muchas juntas en el fondo",
    describe: "Conway Morris contó decenas de ejemplares en la misma cantera: vivían muchas juntas, andando por el fondo blando entre las esponjas.",
    fuente: real("Conway Morris 1977, Palaeontology 20: 623–640 (unos 30 ejemplares)"), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: grupo("hallucigenia", "grupo", 4, (i) => [p(0, "andar", [0.5 * (i - 1.5), 0, -0.8 + 0.2 * i], 0.1 * (i - 1.5)), p(8, "calma", [0.5 * (i - 1.5), 0, 0.3 + 0.2 * i])]),
    momentos: momentos([[0, "Varias andan por el fondo"], [8, "Se paran juntas"]]),
  },
  {
    id: "reposo", especie: "hallucigenia", categoria: "sueno", nombre: "Quieta, agarrada al fondo",
    describe: "Como los onicóforos de hoy, sus parientes, pasaría quieta buena parte del tiempo, agarrada con las garras y con las espinas arriba. (Supuesto: no se sabe cómo descansaba.)",
    fuente: supuesto("nuestro, por sus parientes vivos (los onicóforos); su anatomía: Smith y Caron 2015, Nature 523: 75–78"), medio: "agua", superficie: HONDO, duracion: 10,
    reparto: [actor("hallucigenia", "adulto", [p(0, "andar", [0, 0, -0.4], 0), p(3, "dormir", [0, 0, 0], 0)])],
    momentos: momentos([[0, "Busca su sitio"], [3, "Quieta, agarrada al fondo"]]),
  },
  {
    id: "del-reves", especie: "hallucigenia", categoria: "reproduccion", nombre: "Una cría que ya es como ella",
    describe: "Los lobópodos de su linaje tienen desarrollo directo: la cría sería una hallucigenia en pequeño, con sus patas y sus espinas. (Supuesto: no hay crías fósiles bien descritas; los adultos miden de 10 a 35 mm.)",
    fuente: supuesto(`nuestro, por sus parientes (onicóforos y tardígrados: desarrollo directo); ${SC}`), medio: "agua", superficie: HONDO, duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0])]),
      actor("cria", "cria", [p(0, "calma", [0.3, 0, -0.3], 0), p(4, "andar", [0.4, 0, 0.6], 0)], { mide: 0.4, nombre: "una cría (supuesta)" }),
    ],
    momentos: momentos([[0, "La cría, junto a su madre"], [4, "Anda sola"]]),
  },
];

const ISOPODO: readonly Conducta[] = [
  {
    id: "carrona", especie: "isopodo-gigante", categoria: "alimentacion", tambien: ["social"], nombre: "En la carroña de una ballena",
    describe: "Cuando cae al fondo un animal muerto, llegan muchos a la vez y lo comen cortando con las mandíbulas; comen tanto que luego casi no pueden moverse.",
    fuente: real(`${W("Bathynomus_giganteus")} (carroñero, se atiborra)`), medio: "agua", superficie: HONDO, duracion: 14,
    reparto: [
      ...grupo("isopodo", "grupo", 3, (i) => [p(0, "andar", [1.5 * (i - 1), 0, -1.6], 0.4 * (1 - i)), p(6, "comer", [0.6 * (i - 1), 0, -0.4], 0.4 * (1 - i))]),
      cosa("carrona", "otra-especie", "carrona", 3, [p(0, "quieto", [0, 0, 0.6])], { nombre: "una ballena muerta en el fondo" }),
    ],
    momentos: momentos([[0, "Huelen la carroña"], [6, "Comen juntos"]]),
  },
  {
    id: "caza", especie: "isopodo-gigante", categoria: "caza", nombre: "Atrapa un pepino de mar",
    describe: "Además de carroñero es cazador de lo que va despacio: se echa sobre un pepino de mar del fondo y lo corta con las mandíbulas.",
    fuente: real(`${W("Bathynomus_giganteus")} (presas lentas: pepinos de mar, esponjas, nematodos)`), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      actor("isopodo", "adulto", [p(0, "andar", [0, 0, -1.2], 0), p(5, "morder", [0, 0, -0.3], 0)]),
      cosa("pepino", "presa", "kril", 0.7, [p(0, "retorcerse", [0, 0, 0.3], PI / 2), p(9, undefined, undefined, undefined, { escala: 0.6 })], { color: 0x8a5a4a, nombre: "un pepino de mar" }),
    ],
    momentos: momentos([[0, "Encuentra un pepino de mar"], [5, "Lo corta con las mandíbulas"]]),
  },
  {
    id: "marsupio", especie: "isopodo-gigante", categoria: "crianza", nombre: "Los huevos en el marsupio",
    describe: "La hembra lleva los huevos, los mayores de todos los invertebrados marinos (~1,3 cm), en una bolsa bajo el cuerpo, el marsupio, y no se mueve casi hasta que nacen.",
    fuente: real(W("Bathynomus_giganteus")), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0]), p(6, "incubar")]),
      cosa("huevos", "huevo", "huevos", 0.25, [p(0, "quieto", [0, 0.02, 0])], { color: 0xf0e0b0, nombre: "los huevos en el marsupio" }),
    ],
    momentos: momentos([[0, "Lleva los huevos bajo el cuerpo"], [6, "Quieta hasta que nazcan"]]),
  },
  {
    id: "mancas", especie: "isopodo-gigante", categoria: "nacimiento", nombre: "Nacen las mancas",
    describe: "De los huevos no sale una larva: salen las mancas, isópodos en pequeño con todo salvo el último par de patas, que dejan el marsupio y andan solas.",
    fuente: real(W("Bathynomus_giganteus")), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0])]),
      ...grupo("manca", "cria", 3, (i) => [p(0, "quieto", [0.1 * (i - 1), 0.02, 0], 0, { visible: false }), p(3, "calma", undefined, undefined, { visible: true }), p(5 + i, "andar", [0.8 * (i - 1), 0, 1.4], 0.4 * (i - 1))], () => ({ mide: 0.2, nombre: "una manca" })),
    ],
    momentos: momentos([[0, "En el marsupio"], [3, "Nacen las mancas"], [5, "Andan solas"]]),
  },
  {
    id: "ayuno", especie: "isopodo-gigante", categoria: "sueno", nombre: "Años sin comer",
    describe: "En el fondo la comida llega poco y a destiempo: gasta muy poco y aguanta mucho sin comer. Uno del acuario de Toba (Japón) pasó más de cinco años sin comer, quieto en su rincón.",
    fuente: real(`${W("Bathynomus_giganteus")} (el del acuario de Toba, 2009–2014)`), medio: "agua", superficie: HONDO, duracion: 10,
    reparto: [actor("isopodo", "adulto", [p(0, "andar", [0, 0, -0.5], 0), p(3, "dormir", [0, 0, 0], 0)])],
    momentos: momentos([[0, "Busca un rincón"], [3, "Quieto, gastando poquísimo"]]),
  },
];

const RAPE: readonly Conducta[] = [
  {
    id: "esca", especie: "rape-abisal", categoria: "caza", nombre: "Pesca con la luz de su esca",
    describe: "En la oscuridad mueve la caña sobre la boca: la esca brilla por las bacterias que viven en ella; un pez se acerca a la luz y ella abre la boca de golpe y lo traga.",
    fuente: real("Hendry et al. 2018, mBio 9: e01033-18; Pietsch 2009, «Oceanic Anglerfishes», University of California Press"), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      actor("rape", "adulto", [p(0, "alerta", [0, 1, 0], 0), p(6, "comer", [0, 1, 0.05], 0), p(8, "calma")]),
      cosa("pez", "presa", "pez", 0.4, [p(0, "nadar", [1.6, 1.3, 1.4], -2.4), p(5, undefined, [0.05, 1.25, 0.55], -2.8), p(6.4, undefined, [0, 1.05, 0.2], undefined, { visible: false })], { color: 0x9aa0b0, nombre: "un pez que va a la luz" }),
    ],
    momentos: momentos([[0, "La esca brilla en la oscuridad"], [5, "Un pez se acerca a la luz"], [6, "Lo traga de golpe"]]),
  },
  {
    id: "tragar", especie: "rape-abisal", categoria: "alimentacion", nombre: "Una presa tan grande como ella",
    describe: "Su boca enorme y su estómago elástico le dejan tragar presas tan largas como ella: allí abajo la comida es rara y no la deja escapar.",
    fuente: real(W("Melanocetus_johnsonii")), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      actor("rape", "adulto", [p(0, "calma", [0, 1, 0], 0), p(3, "comer"), p(9, "calma", undefined, undefined, { escala: 1.15 })]),
      cosa("presa", "presa", "pez", 0.9, [p(0, "nadar", [0.8, 1, 1.2], -1.6), p(3, undefined, [0, 1, 0.5]), p(6, undefined, [0, 1, 0.1], undefined, { visible: false })], { color: 0x6a7080, nombre: "un pez casi de su tamaño" }),
    ],
    momentos: momentos([[0, "Pasa un pez grande"], [3, "Abre la boca enorme"], [6, "Se lo traga entero; el estómago se estira"]]),
  },
  {
    id: "macho", especie: "rape-abisal", categoria: "reproduccion", nombre: "El macho diminuto se agarra a ella",
    describe: "El macho, de 3 cm, busca a la hembra por el olor y se agarra a su cuerpo con los dientes para fecundar los huevos; en Melanocetus se suelta después: no se queda fundido a ella como en otros rapes.",
    fuente: real("Pietsch 2005, Ichthyological Research 52: 207–236"), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      actor("hembra", "adulto", [p(0, "calma", [0, 1, 0], 0)]),
      actor("macho", "pareja", [p(0, "nadar", [1.4, 1.4, -1], -0.8), p(4, "morder", [0.24, 1, -0.1], -PI / 2), p(9, "nadar", [1.4, 1.2, 1.4], 0.8)], { mide: 0.16, nombre: "el macho, de unos 3 cm" }),
    ],
    momentos: momentos([[0, "El macho la busca por el olor"], [4, "Se agarra a ella"], [9, "Se suelta"]]),
  },
  {
    id: "velo", especie: "rape-abisal", categoria: "nacimiento", nombre: "Las larvas suben a la luz",
    describe: "Los huevos flotan en un velo de gelatina; las larvas que nacen suben a las aguas de arriba, más ricas en comida, y bajan al fondo al hacerse adultas.",
    fuente: real("Pietsch 2009, «Oceanic Anglerfishes», University of California Press (los huevos en una lámina gelatinosa, las larvas en los primeros 200 m)"), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      cosa("velo", "huevo", "racimo-huevos", 0.8, [p(0, "ondear", [0, 1.6, 0]), p(3, "abrir"), p(5, undefined, undefined, undefined, { visible: false })], { color: 0xd8e8f0, nombre: "el velo de huevos" }),
      ...grupo("larva", "cria", 3, (i) => [p(0, "quieto", [0.2 * (i - 1), 1.6, 0], 0, { visible: false }), p(3.5, "nadar", undefined, undefined, { visible: true }), p(9, undefined, [0.5 * (i - 1), 3.4, 0.3], 0)], () => ({ mide: 0.1, nombre: "una larva" })),
    ],
    momentos: momentos([[0, "El velo de huevos flota"], [3, "Nacen las larvas"], [6, "Suben a la luz"]]),
  },
  {
    id: "flotar", especie: "rape-abisal", categoria: "sueno", nombre: "Flota quieta, ahorrando",
    describe: "Casi no nada: flota quieta en la oscuridad con la esca encendida, gastando muy poco, a la espera de que algo se acerque.",
    fuente: real("Pietsch 2009, «Oceanic Anglerfishes», University of California Press"), medio: "agua", superficie: HONDO, duracion: 10,
    reparto: [actor("rape", "adulto", [p(0, "calma", [0, 1, 0], 0), p(4, "dormir")])],
    momentos: momentos([[0, "Flota quieta"], [4, "Ahorra energía, la esca encendida"]]),
  },
];

const VAMPIRO: readonly Conducta[] = [
  {
    id: "nieve", especie: "calamar-vampiro", categoria: "alimentacion", nombre: "Recoge la nieve marina",
    describe: "No caza: extiende uno de sus dos filamentos, largos hasta ocho veces su cuerpo, para que se le pegue la nieve marina que cae de arriba; la envuelve en moco con los cirros de los brazos y se la come.",
    fuente: real("Hoving y Robison 2012, Proceedings of the Royal Society B 279: 4559–4567"), medio: "agua", superficie: HONDO, duracion: 14,
    reparto: [
      actor("vampiro", "adulto", [p(0, "calma", [0, 1.4, 0], 0), p(6, "comer")]),
      cosa("nieve", "otra-especie", "burbujas", 0.5, [p(0, "quieto", [0.4, 3.2, 0.3]), p(6, undefined, [0.1, 1.6, 0.2]), p(8, undefined, undefined, undefined, { visible: false })], { color: 0xf0f0e8, nombre: "nieve marina que cae" }),
    ],
    momentos: momentos([[0, "Cae nieve marina"], [3, "Se pega a su filamento"], [6, "La envuelve en moco y se la come"]]),
  },
  {
    id: "pina", especie: "calamar-vampiro", categoria: "defensa", nombre: "La postura de piña",
    describe: "Si lo molestan, vuelve los brazos y la membrana sobre el cuerpo como un paraguas al revés, enseñando las puntas de los cirros: parece una piña de pinchos oscura.",
    fuente: real("Robison, Reisenbichler, Hunt y Haddock 2003, Biological Bulletin 205: 102–109; Wikipedia, https://en.wikipedia.org/wiki/Vampire_squid"), medio: "agua", superficie: HONDO, duracion: 10,
    reparto: [
      actor("vampiro", "adulto", [p(0, "nadar", [0, 1.4, -0.5], 0), p(3, "amenaza", [0, 1.4, 0], 0), p(8, "nadar", [0, 1.4, 0.8], 0)]),
      cosa("depredador", "depredador", "pez", 2, [p(0, "nadar", [2.4, 1.8, 1.8], -2.2), p(3, undefined, [1.2, 1.6, 0.8], -2.2), p(6, undefined, [3, 2, 2.4], 0.8)], { color: 0x5a6070, nombre: "un pez grande que lo ronda" }),
    ],
    momentos: momentos([[0, "Un pez lo ronda"], [3, "Se vuelve del revés: la postura de piña"], [8, "Se aleja nadando"]]),
  },
  {
    id: "nube", especie: "calamar-vampiro", categoria: "defensa", nombre: "Una nube de luz en vez de tinta",
    describe: "No tiene tinta: si lo atacan, suelta por la punta de los brazos un moco con partículas que brillan en azul durante minutos, y se escapa en la oscuridad mientras la nube distrae.",
    fuente: real("Robison, Reisenbichler, Hunt y Haddock 2003, Biological Bulletin 205: 102–109"), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      actor("vampiro", "adulto", [p(0, "alerta", [0, 1.4, 0], 0), p(5, "nadar", [0, 1.6, -2], PI)]),
      cosa("nube", "otra-especie", "tinta", 1.2, [p(0, "quieto", [0, 1.4, 0.3], 0, { visible: false }), p(3, undefined, undefined, undefined, { visible: true }), p(10, undefined, undefined, undefined, { visible: false })], { color: 0x6ad8ff, nombre: "moco luminoso azul" }),
    ],
    momentos: momentos([[0, "En peligro"], [3, "Suelta la nube luminosa"], [5, "Se escapa en la oscuridad"]]),
  },
  {
    id: "puesta", especie: "calamar-vampiro", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pone huevos muchas veces",
    describe: "A diferencia de casi todos los cefalópodos, la hembra no muere tras poner: desova muchas veces en su vida, dejando huevos que flotan sueltos, y entre puesta y puesta descansa.",
    fuente: real("Hoving, Laptikhovsky y Robison 2015, Current Biology 25: R322–R323"), medio: "agua", superficie: HONDO, duracion: 12,
    reparto: [
      actor("hembra", "madre", [p(0, "calma", [0, 1.4, 0], 0), p(3, "poner"), p(8, "nadar", [0, 1.4, 1], 0)]),
      cosa("huevos", "huevo", "huevos", 0.3, [p(0, "quieto", [0, 1.2, -0.3], 0, { visible: false }), p(4, undefined, undefined, undefined, { visible: true }), p(8, undefined, [0.2, 1.0, -0.6])], { color: 0xe0e8f0, nombre: "huevos que flotan sueltos" }),
    ],
    momentos: momentos([[0, "La hembra"], [3, "Pone una tanda de huevos"], [8, "Sigue: volverá a poner"]]),
  },
  {
    id: "deriva", especie: "calamar-vampiro", categoria: "sueno", nombre: "A la deriva en el agua sin oxígeno",
    describe: "Vive donde el agua casi no tiene oxígeno (600–1200 m): flota sin esfuerzo, con su cuerpo de flotabilidad neutra y un metabolismo bajísimo, moviendo apenas las aletas.",
    fuente: real("Seibel, Thuesen, Childress y Gorodezky 1997, Biological Bulletin 192: 262–278"), medio: "agua", superficie: HONDO, duracion: 10,
    reparto: [actor("vampiro", "adulto", [p(0, "calma", [0, 1.4, 0], 0), p(4, "dormir")])],
    momentos: momentos([[0, "Flota"], [4, "A la deriva, gastando poquísimo"]]),
  },
];

export const CONDUCTAS_S2: readonly Conducta[] = [...HYDRA, ...TARDIGRADO, ...HALLUCIGENIA, ...ISOPODO, ...RAPE, ...VAMPIRO];
