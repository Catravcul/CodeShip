import { actor, cosa, fijo, grupo, momentos, p, type Conducta } from "./conductas";
import { repisa } from "./conductas-s3-mamiferos";
import { real, supuesto } from "./tipos";

/**
 * LAS CONDUCTAS DE LAS AVES DE FUERA DEL SANTUARIO 3 (T20, docs/design/morfologia.md §Conductas): quebrantahuesos,
 * buitre del Himalaya, águila real, cernícalo, chova piquigualda, treparriscos, perdiz nival, paloma nival, vencejo real
 * y ánsar indio. Medidas en largos del adulto de su ficha (`santuario3-aves.ts`, del pico a la cola): quebrantahuesos
 * 1,1 m, buitre 1,15 m, águila 0,9 m, cernícalo 0,34 m, chova 0,38 m, treparriscos 0,16 m, perdiz 0,65 m, paloma
 * 0,34 m, vencejo 0,22 m, ánsar 0,75 m. Los riscos y sus repisas, como en `conductas-s3-mamiferos.ts`.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const ADW = (pg: string): string => `Animal Diversity Web, https://animaldiversity.org/accounts/${pg}/`;
const POLLO = (mide: number, nombre = "pollo"): { mide: number; nombre: string; mideFuente: ReturnType<typeof supuesto> } => ({ mide, nombre, mideFuente: supuesto("nuestro, de fotos") });

// ── Quebrantahuesos (L = 1,1 m) ────────────────────────────────────────────────────────────────────────────────────
const QH = W("Bearded_vulture");
const QUEBRANTAHUESOS: Conducta[] = [
  {
    id: "romper-huesos", especie: "quebrantahuesos", categoria: "alimentacion", nombre: "Suelta los huesos sobre la roca",
    describe: "Come huesos: son el 70–90 % de su dieta. Los que no puede tragar enteros los sube a 50–150 m y los suelta sobre una losa de roca (su «rompedero»), hasta que se parten; luego se come los trozos y el tuétano.",
    fuente: real(`${QH}: los huesos son el 70–90 % de la dieta; los suelta desde 50–150 m sobre rocas («ossuaries»); Audubon, «The Lammergeier», https://www.audubon.org/magazine/lammergeier`), medio: "roca", duracion: 14,
    reparto: [
      actor("quebrantahuesos", "adulto", [p(0, "andar", [1.4, 0, 1.2], -2.4), p(2, "comer", [0.9, 0, 0.8]), p(3.5, "volar", [0.5, 1.5, 0.2], PI / 2), p(6, "planear", [0, 3.8, 0], PI / 2), p(7, undefined, [1.4, 3.6, 0.4], 2.2), p(10, "volar", [0.3, 0.6, 0.6], -2.6), p(11, "comer", [0, 0, 0.7], PI)]),
      cosa("hueso", "presa", "hueso", 0.35, [p(0, "quieto", [0.8, 0.02, 0.55], 0.5), p(2.5, undefined, [0.85, 0.02, 0.6]), p(3.5, undefined, [0.5, 1.4, 0.2]), p(6, undefined, [0, 3.65, 0]), p(6.4, "retorcerse", [0, 3.6, 0]), p(7.4, undefined, [0, 0.04, 0], 0, { escala: 1 }), p(7.5, "quieto", undefined, undefined, { escala: 0.6 })], { nombre: "hueso de cabra" }),
      cosa("losa", "nido", "risco", 1.2, fijo([0, 0, -0.3]), { nombre: "su rompedero: una losa de roca" }),
      cosa("carcasa", "otra-especie", "carcasa", 1.3, fijo([1.2, 0, 0.9], 2), { nombre: "lo que dejaron los buitres" }),
    ],
    momentos: momentos([[0, "Coge un hueso de lo que dejaron los buitres"], [3.5, "Lo sube a 50–150 m"], [6.4, "Lo suelta sobre la losa"], [7.4, "¡Se parte!"], [11, "Come el tuétano"]]),
  },
  {
    id: "bano-rojo", especie: "quebrantahuesos", categoria: "social", nombre: "Se tiñe de rojo en el barro",
    describe: "Nace con el pecho blanco: se lo tiñe de naranja bañándose en charcas y frotándose con barro rico en óxido de hierro. Los más teñidos suelen ser los de más rango; quizá sea una señal para los demás.",
    fuente: real(`${QH}: se tiñe en barro con óxido de hierro; Negro et al. 1999, «Bearded vultures use soil as cosmetic», Nature 400`), medio: "roca", duracion: 12,
    reparto: [
      actor("quebrantahuesos", "adulto", [p(0, "andar", [1.2, 0, 1], -2.4), p(2.5, "acicalar", [0.15, 0, 0.1], -2), p(8, "alerta", [0.2, 0, 0.3], 0.4)]),
      actor("joven", "grupo", [p(0, "calma", [-1.4, 0, -0.8], 0.8), p(8, "alerta")], { mide: 0.95, nombre: "un joven, aún pálido" }),
      cosa("charca", "nido", "barro", 0.8, fijo([0, 0, 0], 0, "latir"), { color: 0xb0502a, nombre: "charca de barro rojo (con óxido de hierro)" }),
    ],
    momentos: momentos([[0, "Llega a su charca"], [2.5, "Se baña y se frota en el barro rojo"], [8, "Teñido de naranja: una señal de rango"]]),
  },
  {
    id: "nido-cueva", especie: "quebrantahuesos", categoria: "nido", tambien: ["reproduccion"], nombre: "Su nido en una cueva del risco",
    describe: "La pareja hace en una cueva o repisa del risco un nido enorme de ramas forrado de lana y pelo, y lo usa año tras año; pone uno o dos huevos en pleno invierno.",
    fuente: real(`${QH}: nidos de ramas forrados de lana en cuevas y repisas, reutilizados; 1–2 huevos en invierno`), medio: "roca", duracion: 12,
    reparto: [
      actor("macho", "padre", [p(0, "volar", [2.4, 3.6, 2.4], -2.4), p(4, "andar", repisa(3, 2, 0.6), -PI / 2), p(6, "comer"), p(9, "calma")]),
      actor("hembra", "madre", [p(0, "incubar", repisa(3, 2, -0.2), PI / 2), p(6, "acicalar"), p(9, "incubar")], { mide: 1.05 }),
      cosa("nido", "nido", "nido-palos", 0.9, fijo(repisa(3, 2, -0.2))),
      cosa("huevos", "huevo", "huevos", 0.25, fijo(repisa(3, 2, -0.2)), { nombre: "dos huevos" }),
      cosa("risco", "nido", "risco", 3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Pleno invierno, en una repisa del risco"], [4, "El macho trae lana para el forro"], [9, "Se turnan para incubar"]]),
  },
  {
    id: "ceba", especie: "quebrantahuesos", categoria: "crianza", nombre: "Ceba al pollo con huesos",
    describe: "El pollo pasa unos cuatro meses en el nido; los padres le traen carne y trocitos de hueso, que le dan del pico, y lo calientan en los días más fríos.",
    fuente: real(`${QH}: el pollo vuela a los 100–130 días; los padres lo alimentan en el nido`), medio: "roca", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "volar", [2.2, 3.4, 2], -2.4), p(3, "andar", repisa(3, 2, 0.5), -PI / 2), p(4.5, "comer", repisa(3, 2, 0.25)), p(8, "calma")]),
      actor("pollo", "cria", [p(0, "calma", repisa(3, 2, -0.15), PI / 2), p(4, "mamar")], POLLO(0.45, "pollo de dos meses, de plumón gris")),
      cosa("nido", "nido", "nido-palos", 0.9, fijo(repisa(3, 2, -0.2))),
      cosa("risco", "nido", "risco", 3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Vuelve al nido"], [4.5, "Le da carne y trocitos de hueso"]]),
  },
  {
    id: "vuelo-pareja", especie: "quebrantahuesos", categoria: "reproduccion", tambien: ["social"], nombre: "El vuelo en pareja",
    describe: "La pareja, fiel de por vida, vuela junta sobre su territorio antes de criar: planean a la par, se persiguen y a veces se cogen de las garras y caen girando.",
    fuente: supuesto(`${QH}: parejas duraderas y territoriales; los vuelos de cortejo con garras trabadas, de relatos de la Fundación para la Conservación del Quebrantahuesos`), medio: "roca", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "planear", [-3, 3.4, 0], PI / 2), p(5, undefined, [0, 3, 0.4], PI / 2), p(6, "volar", [0.2, 2.4, 0.4], PI / 2, { roll: 2.6 }), p(8, "planear", [2.6, 3, 0], PI / 2, { roll: 0 })]),
      actor("hembra", "pareja", [p(0, "planear", [-3.4, 3.8, 0.6], PI / 2), p(5, undefined, [-0.2, 2.6, 0.5], PI / 2), p(6, "volar", [0.2, 2.2, 0.45], PI / 2), p(8, "planear", [2.8, 3.6, 0.6], PI / 2)], { mide: 1.05 }),
    ],
    momentos: momentos([[0, "Planean a la par"], [6, "Se cogen de las garras y giran"], [8, "Y vuelven a planear"]]),
  },
];

// ── Buitre del Himalaya (L = 1,15 m) ───────────────────────────────────────────────────────────────────────────────
const BU = W("Himalayan_vulture");
const BUITRE: Conducta[] = [
  {
    id: "carrona", especie: "buitre", categoria: "alimentacion", tambien: ["social"], nombre: "En la carroña",
    describe: "Lo ven bajar del cielo y acuden muchos a la vez; en la carroña se pelean el sitio abriendo las alas y bufando, y el mayor manda. Limpian el cadáver en poco tiempo; el quebrantahuesos espera a los huesos.",
    fuente: real(`${BU}: acuden en grupo y dominan a los otros buitres en la carroña; ${ADW("Gyps_himalayensis")}`), medio: "tierra", duracion: 14,
    reparto: [
      ...grupo("buitre", "grupo", 4, (i) => [p(0, "planear", [-1.8 + i * 1.2, 3, 1.4 - i * 0.7], PI / 2 + i), p(2 + i, "volar", [-0.8 + i * 0.55, 0.6, 0.8 - (i % 2) * 1.6]), p(3 + i, "comer", [-0.8 + i * 0.55, 0, 0.65 - (i % 2) * 1.3], (i % 2 ? 0 : PI))]),
      actor("dominante", "adulto", [p(0, "comer", [0.9, 0, 0], -PI / 2), p(6, "amenaza"), p(8, "comer")]),
      actor("quebrantahuesos", "otra-especie", [p(0, "calma", [2.2, 0, -1.2], -1.2), p(10, "andar", [1.7, 0, -0.8])], { especie: "quebrantahuesos" }),
      cosa("carcasa", "presa", "carcasa", 1.6, fijo([0, 0, 0], PI / 2), { nombre: "un yak muerto" }),
    ],
    momentos: momentos([[0, "Uno baja: los demás lo siguen"], [3, "Se juntan en la carroña"], [6, "El mayor abre las alas y manda"], [10, "El quebrantahuesos espera los huesos"]]),
  },
  {
    id: "colonia", especie: "buitre", categoria: "nido", tambien: ["social"], nombre: "Anidan en colonia en el risco",
    describe: "Crían en colonias en las repisas de los riscos altos: cada pareja hace un nido de ramas y hierba seca, a pocos metros del vecino.",
    fuente: real(`${BU}: crían en riscos, en colonias; ${ADW("Gyps_himalayensis")}`), medio: "roca", duracion: 12,
    reparto: [
      actor("buitre", "adulto", [p(0, "planear", [-3, 4.2, 2], PI / 2), p(4, "volar", repisa(3.6, 1, -0.6)), p(5, "andar", repisa(3.6, 1, -0.9), PI / 2), p(7, "comer"), p(9, "calma")]),
      actor("vecino", "grupo", [p(0, "incubar", repisa(3.6, 2, 0.6), -PI / 2)]),
      cosa("nido", "nido", "nido-palos", 0.9, fijo(repisa(3.6, 1, -0.9))),
      cosa("nido-vecino", "nido", "nido-palos", 0.9, fijo(repisa(3.6, 2, 0.6))),
      cosa("risco", "nido", "risco", 3.6, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "La colonia en el risco"], [4, "Trae ramas al nido"], [9, "Su vecino incuba al lado"]]),
  },
  {
    id: "huevo", especie: "buitre", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Un solo huevo",
    describe: "Ponen un único huevo a principios de año; los dos padres lo incuban por turnos unos dos meses, hasta que nace el pollo, cubierto de plumón.",
    fuente: real(`${BU}: un huevo; ${ADW("Gyps_himalayensis")}: los dos padres incuban`), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "incubar", [0, 0, 0], 0.4), p(4, "andar", [0.6, 0, 0.8], 0.4), p(6, "alerta")]),
      actor("padre", "padre", [p(0, "calma", [-1, 0, 0.4], 1.2), p(4, "andar", [0, 0, 0], 0.4), p(5.5, "incubar"), p(9, "alerta")]),
      cosa("huevo", "huevo", "huevo", 0.12, [p(0, "quieto", [0, 0, 0.05]), p(9, "abrir")]),
      actor("pollo", "cria", [p(0, "quieto", [0, 0, 0.05], 0, { visible: false }), p(10, "calma", undefined, PI, { visible: true })], POLLO(0.18, "pollo recién nacido")),
      cosa("nido", "nido", "nido-palos", 0.9, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Un solo huevo"], [4, "Se turnan"], [9, "Nace el pollo"]]),
  },
  {
    id: "ceba", especie: "buitre", categoria: "crianza", nombre: "Ceba al pollo",
    describe: "Los padres le traen carne en el buche y se la regurgitan en el nido; el pollo tarda meses en volar.",
    fuente: real(`${BU}; ${ADW("Gyps_himalayensis")}: ambos padres alimentan al pollo`), medio: "roca", duracion: 10,
    reparto: [actor("padre", "padre", [p(0, "volar", [2, 3.4, 2], -2.4), p(3, "andar", [0.5, 0, 0.5], -2.4), p(4.5, "escupir"), p(8, "calma")]), actor("pollo", "cria", [p(0, "calma", [0, 0, 0], 0.8), p(4, "mamar")], POLLO(0.5, "pollo de dos meses")), cosa("nido", "nido", "nido-palos", 0.9, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Vuelve con el buche lleno"], [4.5, "Regurgita la carne al pollo"]]),
  },
  {
    id: "dormidero", especie: "buitre", categoria: "sueno", tambien: ["social"], nombre: "Duermen juntos en el risco",
    describe: "Al caer la tarde vuelven a las repisas del risco y pasan la noche juntos; por la mañana esperan, a veces con las alas abiertas al sol, a que el aire se caliente para salir a planear.",
    fuente: supuesto(`${BU}: duermen en los riscos; las alas al sol y el esperar a las térmicas, como los otros Gyps (${W("Griffon_vulture")})`), medio: "roca", duracion: 10,
    reparto: grupo("buitre", "grupo", 3, (i) => [p(0, "calma", repisa(3.2, (i % 3) as 0 | 1 | 2, -0.8 + i * 0.8), PI / 2 + (i % 2) * PI), p(3, "dormir"), p(8, i === 1 ? "alerta" : "dormir")]).concat([cosa("risco", "nido", "risco", 3.2, fijo([0, 0, 0]))]),
    momentos: momentos([[0, "Cae la tarde en el risco"], [3, "Duermen juntos"]]),
  },
];

// ── Águila real (L = 0,9 m) ────────────────────────────────────────────────────────────────────────────────────────
const AG = W("Golden_eagle");
const AG_R = W("Reproduction_and_life_cycle_of_the_golden_eagle");
const AGUILA: Conducta[] = [
  {
    id: "caza-pareja", especie: "aguila", categoria: "caza", tambien: ["alimentacion"], nombre: "Caza marmotas en pareja",
    describe: "Vuela bajo, pegada al relieve, para caer por sorpresa sobre las marmotas; a veces la pareja caza junta: una distrae a la presa y la otra la ataca por detrás.",
    fuente: real(`${AG}: las marmotas son presas importantes; vuelo bajo de sorpresa; «tandem hunting» en pareja`), medio: "tierra", duracion: 12,
    reparto: [
      actor("aguila", "adulto", [p(0, "planear", [-3.4, 0.8, 2], PI / 2), p(5, "volar", [-0.4, 0.4, 0.4], PI / 2), p(6.5, "comer", [0, 0, 0.1], PI / 2)]),
      actor("pareja", "pareja", [p(0, "planear", [2.4, 3, -1], -PI / 2), p(4, "volar", [1, 1.6, -0.4]), p(7, "planear", [-0.6, 2.4, 0.6])], { mide: 1.1 }),
      actor("marmota", "presa", [p(0, "comer", [0.3, 0, 0.3], 0), p(3.5, "erguido", undefined, 0.8), p(6, "quieto", undefined, undefined, { roll: 1.4 })], { especie: "marmota" }),
    ],
    momentos: momentos([[0, "La pareja caza junta"], [3.5, "La marmota mira a una"], [5, "La otra llega por detrás, a ras de suelo"]]),
  },
  {
    id: "danza-cielo", especie: "aguila", categoria: "social", tambien: ["reproduccion"], nombre: "La danza en el cielo",
    describe: "Al empezar la cría hace vuelos ondulados: sube batiendo las alas, se deja caer en picado con las alas plegadas a medias y vuelve a subir, una y otra vez, sobre su territorio; a veces la pareja lo hace junta.",
    fuente: real(`${AG_R}: «undulating display flights» («sky-dancing») para cortejar y marcar el territorio`), medio: "roca", duracion: 12,
    reparto: [
      actor("aguila", "adulto", [p(0, "volar", [-3, 2.4, 0], PI / 2, { pitch: -0.4 }), p(2, "planear", [-1.6, 3.6, 0], PI / 2, { pitch: 0.9 }), p(3.5, undefined, [-0.6, 1.8, 0]), p(4.5, "volar", undefined, undefined, { pitch: -0.5 }), p(6.5, "planear", [0.8, 3.6, 0], PI / 2, { pitch: 0.9 }), p(8, undefined, [1.8, 1.8, 0]), p(9, "volar", undefined, undefined, { pitch: -0.4 }), p(12, undefined, [3, 3, 0])]),
      actor("pareja", "pareja", [p(0, "planear", [0, 4.4, -1.6], PI / 2), p(12, undefined, [2.4, 4.2, -1.2])], { mide: 1.1 }),
    ],
    momentos: momentos([[0, "Sube batiendo"], [2, "Cae en picado"], [4.5, "Y vuelve a subir: la danza en el cielo"]]),
  },
  {
    id: "nido", especie: "aguila", categoria: "nido", nombre: "Un nido que crece cada año",
    describe: "La pareja tiene varios nidos de palos en repisas de los riscos y los arregla y agranda cada año; los forra con ramitas verdes. Algunos, usados décadas, miden más de 2 m de alto.",
    fuente: real(`${AG_R}: nidos de palos en riscos, reutilizados y agrandados, forrados con vegetación verde; hasta 4,6 m de alto el mayor conocido`), medio: "roca", duracion: 10,
    reparto: [
      actor("aguila", "adulto", [p(0, "volar", [2.4, 3.8, 2], -2.4), p(4, "andar", repisa(3, 1, 0.5), -PI / 2), p(5.5, "comer", repisa(3, 1, 0.3)), p(8, "calma")]),
      actor("pareja", "pareja", [p(0, "calma", repisa(3, 1, -0.6), PI / 2), p(5, "comer")], { mide: 1.1 }),
      cosa("rama", "planta", "planta", 0.4, [p(0, "quieto", [2.4, 3.7, 2.1], 0, { pitch: PI / 2 }), p(4, undefined, repisa(3, 1, 0.45)), p(5.5, undefined, repisa(3, 1, 0))], { nombre: "una rama verde para el forro" }),
      cosa("nido", "nido", "nido-palos", 1.4, fijo(repisa(3, 1, -0.1))),
      cosa("risco", "nido", "risco", 3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Trae una rama verde"], [5.5, "La pareja arregla el nido de cada año"]]),
  },
  {
    id: "puesta", especie: "aguila", categoria: "reproduccion", nombre: "Incuba mientras el macho caza",
    describe: "Pone dos huevos (de uno a cuatro) a principios de la primavera; la hembra los incuba casi siempre ella, unos 42 días, y el macho le trae la comida al nido.",
    fuente: real(`${AG_R}: puesta de 1–4, normalmente 2; incubación de 41–45 días, sobre todo la hembra; el macho trae comida`), medio: "roca", duracion: 12,
    reparto: [
      actor("hembra", "madre", [p(0, "incubar", [0, 0, 0], 0.4), p(6, "comer"), p(9, "incubar")], { mide: 1.1 }),
      actor("macho", "padre", [p(0, "planear", [-3, 3.4, 2], 2.4), p(5, "andar", [0.6, 0, 0.6], -2.4), p(7, "calma"), p(9, "volar", [3, 3, -1], 1.2)]),
      cosa("presa", "presa", "carrona", 0.2, [p(0, "quieto", [-3, 3.3, 2], 0), p(5, undefined, [0.35, 0, 0.35])], { nombre: "una liebre joven" }),
      cosa("huevos", "huevo", "huevos", 0.22, fijo([0, 0, 0])),
      cosa("nido", "nido", "nido-palos", 1.2, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "La hembra incuba 42 días"], [5, "El macho le trae la comida"]]),
  },
  {
    id: "ceba", especie: "aguila", categoria: "crianza", nombre: "Trocea la presa para los aguiluchos",
    describe: "Los primeros días la madre trocea la presa con el pico y da a cada aguilucho trocitos de carne; al crecer, les deja la presa para que aprendan a despedazarla solos.",
    fuente: real(`${AG_R}: la hembra trocea la comida para los pollos pequeños; vuelan a los 66–75 días`), medio: "roca", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "comer", [0, 0, 0.1], PI), p(3, "escupir", undefined, PI * 0.8), p(5, "comer", undefined, PI), p(7, "escupir", undefined, -PI * 0.8)], { mide: 1.1 }),
      ...grupo("aguilucho", "cria", 2, (i) => [p(0, "alerta", [-0.25 + i * 0.5, 0, -0.35], 0), p(3 + i * 4, "mamar")], () => POLLO(0.35, "aguilucho de dos semanas, de plumón blanco")),
      cosa("presa", "presa", "carrona", 0.3, fijo([0, 0, 0.35]), { nombre: "una marmota joven" }),
      cosa("nido", "nido", "nido-palos", 1.2, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Trocea la presa"], [3, "Un trocito a cada aguilucho"]]),
  },
];

// ── Cernícalo vulgar (L = 0,34 m) ──────────────────────────────────────────────────────────────────────────────────
const CE = W("Common_kestrel");
const TOPILLO = { especie: "pika", mide: 0.35, mideFuente: real(`${W("Common_vole")}: 9–12 cm`), nombre: "topillo (con la figura de la pika)" };
const CERNICALO: Conducta[] = [
  {
    id: "cernirse", especie: "cernicalo", categoria: "caza", nombre: "Se cierne sobre el topillo",
    describe: "Se queda quieto en el aire, de cara al viento, batiendo las alas y abriendo la cola, con la cabeza inmóvil; ve los rastros de orina de los topillos, que reflejan la luz ultravioleta, y se deja caer sobre ellos.",
    fuente: real(`${CE}: caza cerniéndose; Viitala et al. 1995, «Attraction of kestrels to vole scent marks visible in ultraviolet light», Nature 373, https://www.nature.com/articles/373425a0`), medio: "tierra", duracion: 10,
    reparto: [
      actor("cernicalo", "adulto", [p(0, "volar", [-3, 3.6, 0.6], PI / 2), p(2.5, "cernirse", [0, 3.4, 0.3], PI / 2), p(6, "volar", [0, 0.3, 0.1], PI / 2, { pitch: 1 }), p(7, "comer", [0, 0, 0], PI / 2, { pitch: 0 })]),
      actor("topillo", "presa", [p(0, "andar", [-0.6, 0, -0.2], PI / 2), p(4, "comer", [0, 0, 0.1]), p(7, "quieto", undefined, undefined, { roll: 1.4 })], TOPILLO),
      cosa("hierba", "planta", "hierba", 3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Recorre el prado"], [2.5, "Se cierne: la cabeza inmóvil"], [4, "Ve el rastro del topillo en ultravioleta"], [6, "¡Cae sobre él!"]]),
  },
  {
    id: "nido-ajeno", especie: "cernicalo", categoria: "nido", tambien: ["reproduccion"], nombre: "No hace nido",
    describe: "No construye nido: pone en un hueco del risco, en una repisa o en el nido viejo de un cuervo, sobre el suelo desnudo, que solo ahueca un poco.",
    fuente: real(`${CE}: no construye nido; usa repisas, huecos y nidos viejos de córvidos`), medio: "roca", duracion: 10,
    reparto: [
      actor("hembra", "pareja", [p(0, "volar", [2, 3, 2], -2.4), p(3, "andar", repisa(2, 1, 0.2), -PI / 2), p(5, "excavar"), p(8, "incubar")], { mide: 1.05 }),
      actor("macho", "adulto", [p(0, "calma", repisa(2, 2, -0.4), PI / 2), p(4, "alerta")]),
      cosa("hueco", "nido", "nido-palos", 0.8, fijo(repisa(2, 1, 0)), { nombre: "el nido viejo de un cuervo", color: 0x4a3a2a }),
      cosa("risco", "nido", "risco", 2, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Busca sitio"], [3, "El nido viejo de un cuervo"], [5, "Solo ahueca el fondo"]]),
  },
  {
    id: "cortejo", especie: "cernicalo", categoria: "reproduccion", tambien: ["social"], nombre: "El macho le trae presas",
    describe: "En el cortejo el macho le lleva presas a la hembra y se las da en la percha; ella pone 4–6 huevos y los incuba unos 28 días mientras él caza para los dos.",
    fuente: real(`${CE}: el macho ceba a la hembra en el cortejo y la incubación; 4–6 huevos, 27–29 días`), medio: "roca", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "volar", [-2.4, 2.6, 1.6], 2.2), p(4, "andar", repisa(2, 1, -0.3), PI / 2), p(6, "calma"), p(8, "volar", [2.4, 2.6, 1.6], 0.8)]),
      actor("hembra", "pareja", [p(0, "alerta", repisa(2, 1, 0.3), -PI / 2), p(4.5, "comer"), p(8, "incubar")], { mide: 1.05 }),
      cosa("presa", "presa", "carrona", 0.3, [p(0, "quieto", [-2.4, 2.5, 1.6], 0), p(4, undefined, repisa(2, 1, 0.05)), p(8, undefined, undefined, undefined, { visible: false })], { nombre: "un topillo" }),
      cosa("huevos", "huevo", "huevos", 0.3, [p(0, "quieto", repisa(2, 1, 0.3), 0, { visible: false }), p(7.5, undefined, undefined, undefined, { visible: true })]),
      cosa("risco", "nido", "risco", 2, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "El macho llega con un topillo"], [4, "Se lo da"], [8, "Ella incuba; él caza para los dos"]]),
  },
  {
    id: "ceba", especie: "cernicalo", categoria: "crianza", nombre: "Los cinco pollos",
    describe: "Los pollos, de plumón blanco, se apiñan en el hueco; el macho trae la presa y la hembra la trocea y reparte. Vuelan al mes.",
    fuente: real(`${CE}: la hembra cuida y ceba a los pollos con lo que caza el macho; vuelan a las 4–5 semanas`), medio: "roca", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "comer", repisa(2, 1, 0.2), -PI / 2), p(3, "escupir"), p(6, "comer")], { mide: 1.05 }),
      ...grupo("pollo", "cria", 4, (i) => [p(0, "alerta", repisa(2, 1, -0.25 + i * 0.12), PI / 2), p(3 + i, "mamar")], () => POLLO(0.4, "pollo de dos semanas")),
      cosa("presa", "presa", "carrona", 0.3, fijo(repisa(2, 1, 0))),
      cosa("risco", "nido", "risco", 2, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "La madre trocea"], [3, "Reparte a cada pollo"]]),
  },
  {
    id: "despensa", especie: "cernicalo", categoria: "alimentacion", nombre: "Guarda presas para la tarde",
    describe: "Cuando caza de más esconde la presa entre la hierba o en una grieta y vuelve a por ella al atardecer: así come aunque no pueda cazar.",
    fuente: real(`${CE}: almacena presas («caching») y las recupera, sobre todo al anochecer`), medio: "tierra", duracion: 10,
    reparto: [
      actor("cernicalo", "adulto", [p(0, "volar", [-2, 1.6, 1], 2), p(2.5, "andar", [0.15, 0, 0.1], PI), p(3.5, "excavar"), p(6, "volar", [2, 2, -1], 0.8)]),
      cosa("presa", "presa", "carrona", 0.3, [p(0, "quieto", [-2, 1.5, 1], 0), p(2.5, undefined, [0, 0, 0]), p(5, undefined, undefined, undefined, { visible: false })], { nombre: "un topillo" }),
      cosa("hierba", "planta", "hierba", 0.8, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Ha cazado de más"], [3.5, "Lo esconde entre la hierba"], [6, "Volverá al atardecer"]]),
  },
];

// ── Chova piquigualda (L = 0,38 m) ─────────────────────────────────────────────────────────────────────────────────
const CH = W("Alpine_chough");
const CHOVA: Conducta[] = [
  {
    id: "acrobacias", especie: "chova", categoria: "social", nombre: "Acrobacias en el viento",
    describe: "Vuelan en bandos ruidosos junto a los riscos y juegan en las corrientes de aire: suben sin batir, caen en picado con las alas cerradas y se persiguen.",
    fuente: real(`${CH}: bandos, vuelo acrobático en las corrientes junto a los riscos`), medio: "roca", duracion: 12,
    reparto: grupo("chova", "grupo", 5, (i) => {
      const dz = [0, 0.9, -0.8, 1.6, -1.5][i]!;
      const dy = [0, 0.5, -0.4, 0.9, 0.2][i]!;
      return [p(0, "planear", [-3 + i * 0.3, 2 + dy, dz], PI / 2 + 0.2 * (i % 2)), p(3 + i * 0.3, "volar", [-0.8 + i * 0.2, 3.4 + dy, dz * 0.8], PI / 2, { pitch: -0.4, roll: 0.4 * (i % 2 ? 1 : -1) }), p(6 + i * 0.3, "planear", [0.8 + i * 0.3, 1.5 + dy * 0.6, dz * 0.6], PI / 2 - 0.3, { pitch: 0.8, roll: 0 }), p(9, "volar", [2.6 + i * 0.2, 2.6 + dy, dz], PI / 2, { pitch: 0 })];
    }),
    momentos: momentos([[0, "Un bando junto al risco"], [3, "Suben con el viento"], [6, "Y caen en picado jugando"]]),
  },
  {
    id: "nido", especie: "chova", categoria: "nido", tambien: ["reproduccion"], nombre: "Nido en el fondo de una grieta",
    describe: "Las parejas, que duran toda la vida, hacen el nido en el fondo de una grieta o cueva del risco: una taza de raíces, palitos y hierba forrada de lana. Ponen 3–5 huevos que incuba la hembra.",
    fuente: real(`${CH}: monógamas de por vida; nido en grietas y cuevas; 3–5 huevos, incuba la hembra`), medio: "roca", duracion: 10,
    reparto: [
      actor("macho", "padre", [p(0, "volar", [2, 2.6, 2], -2.4), p(3, "andar", [0.4, 0, 0.4], -2.4), p(4.5, "comer"), p(7, "calma")]),
      actor("hembra", "madre", [p(0, "incubar", [0, 0, 0], 0.4), p(5, "mamar"), p(7, "incubar")], { mide: 0.95 }),
      cosa("nido", "nido", "nido-hierba", 0.6, fijo([0, 0, 0])),
      cosa("cueva", "nido", "cueva", 1.6, fijo([0, 0, -0.2])),
    ],
    momentos: momentos([[0, "La hembra incuba en el fondo de la grieta"], [3, "Su pareja de toda la vida le trae comida"]]),
  },
  {
    id: "comer", especie: "chova", categoria: "alimentacion", tambien: ["social"], nombre: "Insectos en verano, bayas en invierno",
    describe: "En verano come insectos de los prados alpinos; en invierno, bayas, y baja a los pueblos y los refugios a por las sobras de la gente.",
    fuente: real(`${CH}: insectos en verano, frutos y bayas en invierno; aprovecha la comida de los turistas`), medio: "flores", duracion: 10,
    reparto: [...grupo("chova", "grupo", 3, (i) => [p(0, "andar", [-0.6 + i * 0.6, 0, 0.6 - i * 0.3], i * 2), p(3, "comer", [-0.4 + i * 0.5, 0, 0.2 - i * 0.2])]), cosa("bayas", "planta", "fruta", 0.15, fijo([0, 0, 0.1]), { color: 0x3a2a6a, nombre: "bayas de enebro" }), cosa("hierba", "planta", "hierba", 2, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Buscan por el prado"], [3, "Bayas de enebro"]]),
  },
  {
    id: "ceba", especie: "chova", categoria: "crianza", nombre: "Los dos padres ceban",
    describe: "Los dos padres ceban a los pollos en el nido de la grieta con insectos y larvas; los pollos vuelan al mes, y la familia sigue junta en el bando.",
    fuente: real(`${CH}: ambos padres alimentan a los pollos, que vuelan a los 29–31 días`), medio: "roca", duracion: 10,
    reparto: [
      actor("padre", "padre", [p(0, "volar", [2, 2.4, 2], -2.4), p(3, "comer", [0.3, 0, 0.35], -2.4), p(6, "volar", [2, 2.4, 2], 0.8)]),
      actor("madre", "madre", [p(0, "calma", [-0.4, 0, 0.2], 1)], { mide: 0.95 }),
      ...grupo("pollo", "cria", 3, (i) => [p(0, "alerta", [-0.1 + i * 0.12, 0, 0], PI * 0.8), p(3.5, "mamar")], () => POLLO(0.4)),
      cosa("nido", "nido", "nido-hierba", 0.6, fijo([0, 0, 0])),
      cosa("cueva", "nido", "cueva", 1.6, fijo([0, 0, -0.2])),
    ],
    momentos: momentos([[0, "Los pollos piden"], [3, "El padre trae insectos"]]),
  },
  {
    id: "dormidero", especie: "chova", categoria: "sueno", tambien: ["social"], nombre: "Duermen juntas en la cueva",
    describe: "Pasan la noche en dormideros comunes, en cuevas y grietas de los riscos, a veces decenas juntas.",
    fuente: real(`${CH}: dormideros comunes en cuevas y grietas`), medio: "roca", duracion: 10,
    reparto: [...grupo("chova", "grupo", 4, (i) => [p(0, "volar", [2 + i * 0.4, 2, 2], -2.4), p(2 + i * 0.5, "calma", [-0.3 + i * 0.2, 0, -0.1 + (i % 2) * 0.2], i), p(5 + i * 0.3, "dormir")]), cosa("cueva", "nido", "cueva", 1.8, fijo([0, 0, -0.2]))],
    momentos: momentos([[0, "Al atardecer, a la cueva"], [5, "Duermen juntas"]]),
  },
];

// ── Treparriscos (L = 0,16 m) ──────────────────────────────────────────────────────────────────────────────────────
const TR = W("Wallcreeper");
const TREPARRISCOS: Conducta[] = [
  {
    id: "trepar-pared", especie: "treparriscos", categoria: "caza", tambien: ["alimentacion"], nombre: "Trepa la pared a saltitos",
    describe: "Sube por la pared de roca a saltitos, con las alas medio abiertas enseñando el rojo carmín, y saca con el pico largo y curvo insectos y arañas de las grietas.",
    fuente: real(`${TR}: recorre la pared «in short flights and quick hops, often with their wings partially spread»; come insectos y arañas de la roca`), medio: "roca", duracion: 10,
    reparto: [
      actor("treparriscos", "adulto", [p(0, "trepar", [-0.6, 0.1, 0.26], PI, { pitch: -1.3 }), p(4, undefined, [0.2, 0.6, 0.26], PI), p(5, "comer"), p(7, "trepar", [0.5, 0.95, 0.26], PI), p(9, "volar", [0.6, 1.5, 0.8], PI, { pitch: 0 })]),
      actor("mosca", "presa", [p(0, "calma", [0.2, 0.66, 0.16], PI, { pitch: -1.5 }), p(5.5, undefined, undefined, undefined, { visible: false })], { especie: "mosca", nombre: "una mosca en la grieta" }),
      cosa("pared", "nido", "risco", 3, fijo([0, 0, -0.6]), { nombre: "la pared de roca" }),
    ],
    momentos: momentos([[0, "Sube a saltitos, las alas abiertas"], [5, "Saca una mosca de la grieta"]]),
  },
  {
    id: "nido-grieta", especie: "treparriscos", categoria: "nido", nombre: "Nido en una grieta honda",
    describe: "Hace el nido muy adentro de una grieta o un agujero de la roca, a menudo con dos entradas: una taza de hierba y musgo forrada de plumas y lana.",
    fuente: real(`${TR}: nido «sheltered deep in a rock crevice, hole or cave», taza de hierba y musgo forrada de plumas o lana, con dos entradas`), medio: "roca", duracion: 10,
    reparto: [actor("treparriscos", "adulto", [p(0, "volar", [1.6, 1.6, 1.4], -2.4), p(3, "andar", [0.3, 0, 0.3], -2.4), p(5, "excavar"), p(8, "calma")]), cosa("musgo", "planta", "hierba", 0.4, [p(0, "quieto", [1.6, 1.55, 1.4], 0), p(3, undefined, [0.15, 0, 0.15]), p(5, undefined, [0, 0, 0], 0, { visible: false })], { color: 0x6a8a4a, nombre: "musgo para el nido" }), cosa("nido", "nido", "nido-hierba", 0.8, fijo([0, 0, 0])), cosa("grieta", "nido", "cueva", 2, fijo([0, 0, -0.3]))],
    momentos: momentos([[0, "Trae musgo"], [5, "Lo teje en la grieta"]]),
  },
  {
    id: "incubar", especie: "treparriscos", categoria: "reproduccion", tambien: ["social"], nombre: "Él la ceba mientras incuba",
    describe: "La hembra incuba sola 4–5 huevos durante 19–20 días; mientras, el macho le trae comida al nido una y otra vez.",
    fuente: real(`${TR}: incuba la hembra 19–20 días, «regularly fed by her mate»; 4–5 huevos`), medio: "roca", duracion: 10,
    reparto: [
      actor("hembra", "madre", [p(0, "incubar", [0, 0, 0], 0.4), p(4, "mamar"), p(6, "incubar")]),
      actor("macho", "padre", [p(0, "volar", [1.6, 1.6, 1.4], -2.4), p(3, "andar", [0.3, 0, 0.3], -2.4), p(4, "comer"), p(6, "volar", [-1.6, 1.6, 1.4], -0.8)]),
      cosa("huevos", "huevo", "huevos", 0.4, fijo([0, 0, 0])),
      cosa("nido", "nido", "nido-hierba", 0.8, fijo([0, 0, 0])),
      cosa("grieta", "nido", "cueva", 2, fijo([0, 0, -0.3])),
    ],
    momentos: momentos([[0, "Ella incuba"], [3, "Él le trae comida"]]),
  },
  {
    id: "ceba", especie: "treparriscos", categoria: "crianza", nombre: "Cebar a los pollos un mes",
    describe: "Los dos padres ceban a los pollos con insectos y arañas durante 28–30 días, hasta que vuelan; crían una sola nidada al año.",
    fuente: real(`${TR}: ambos padres ceban a los pollos 28–30 días; una nidada al año`), medio: "roca", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "volar", [1.6, 1.6, 1.4], -2.4), p(3, "comer", [0.25, 0, 0.25], -2.4), p(6, "volar", [-1.6, 1.6, 1.4], -0.8)]), ...grupo("pollo", "cria", 4, (i) => [p(0, "alerta", [-0.1 + i * 0.07, 0, 0], PI * 0.8), p(3, "mamar")], () => POLLO(0.4)), cosa("nido", "nido", "nido-hierba", 0.8, fijo([0, 0, 0])), cosa("grieta", "nido", "cueva", 2, fijo([0, 0, -0.3]))],
    momentos: momentos([[0, "Los pollos piden"], [3, "Una araña para cada uno"]]),
  },
  {
    id: "territorio", especie: "treparriscos", categoria: "social", tambien: ["defensa"], nombre: "Defiende su pared",
    describe: "En verano la pareja defiende con fuerza su trozo de pared; en invierno cada uno, macho o hembra, defiende el suyo solo y echa a cualquier otro treparriscos que llegue.",
    fuente: real(`${TR}: las parejas «vigorously defend their breeding territory»; en invierno, territorios individuales de alimentación`), medio: "roca", duracion: 10,
    reparto: [
      actor("dueno", "adulto", [p(0, "trepar", [-0.6, 0.4, 0.26], PI, { pitch: -1.3 }), p(3, "volar", [0.2, 1.4, 1.0], 0.6, { pitch: 0 }), p(5, undefined, [2.2, 2.2, 2.2]), p(7, "volar", [-0.4, 0.9, 0.7], -2.4), p(9, "trepar", [-0.6, 0.5, 0.26], PI, { pitch: -1.3 })]),
      actor("intruso", "rival", [p(0, "trepar", [0.8, 0.7, 0.26], PI, { pitch: -1.3 }), p(3, "volar", [1.6, 1.8, 1.4], 0.7, { pitch: 0 }), p(6, undefined, [3.6, 2.8, 3.2])]),
      cosa("pared", "nido", "risco", 3, fijo([0, 0, -0.6])),
    ],
    momentos: momentos([[0, "Otro treparriscos en su pared"], [3, "¡Lo persigue!"], [7, "Vuelve a su sitio"]]),
  },
];

// ── Perdiz nival del Himalaya (L = 0,65 m) ─────────────────────────────────────────────────────────────────────────
const PE = W("Himalayan_snowcock");
const PERDIZ: Conducta[] = [
  {
    id: "subir-bajar", especie: "perdiz", categoria: "alimentacion", tambien: ["social"], nombre: "Come cuesta arriba y baja planeando",
    describe: "Come andando despacio cuesta arriba, en grupitos, picando brotes, hojas y semillas; cuando llega a la cresta vuela o planea a la ladera de al lado, aterriza abajo y vuelve a subir comiendo.",
    fuente: real(`${PE}: «when feeding they walk slowly up hill»; vuela de una cresta a la colina de al lado, aterriza más abajo y sube de nuevo; come hierba, brotes, bayas y semillas`), medio: "tierra", duracion: 14,
    reparto: [
      ...grupo("perdiz", "grupo", 3, (i) => [p(0, "comer", [-0.6 + i * 0.6, 0, 2 - (i % 2) * 0.4], PI), p(2, "andar", [-0.6 + i * 0.6, 0.9, 0.2]), p(5, "comer"), p(7, "andar", [-0.6 + i * 0.6, 1.8, -1.4]), p(9, "planear", [-0.6 + i * 0.6, 2.2, -2], 0), p(13, undefined, [-0.6 + i * 0.6, 0.4, 2.4], 0)]),
      cosa("ladera", "planta", "hierba", 3, fijo([0, 0, 0.4]), { nombre: "hierbas de la ladera" }),
      cosa("cresta", "nido", "risco", 1.8, fijo([0, 0, -1.2]), { nombre: "la cresta" }),
    ],
    momentos: momentos([[0, "Comen cuesta arriba"], [7, "Llegan a la cresta"], [9, "Bajan planeando y vuelven a subir"]]),
  },
  {
    id: "huida", especie: "perdiz", categoria: "defensa", nombre: "Corre arriba o se tira ladera abajo",
    describe: "Si el peligro viene de abajo, huye corriendo cuesta arriba; si viene de arriba, como el águila real, se lanza ladera abajo con las alas abiertas, muy rápida.",
    fuente: real(`${PE}: desde abajo «attempt to climb up the slopes on foot»; desde arriba «dive down the valleys on open wings»; el águila real la caza`), medio: "tierra", duracion: 10,
    reparto: [
      actor("perdiz", "adulto", [p(0, "comer", [0, 1.2, -0.6], PI), p(3, "alerta"), p(4, "planear", [0, 1.2, 0], 0, { pitch: 0.5 }), p(9, undefined, [0, 0.2, 4.4], 0, { pitch: 0.1 })]),
      actor("aguila", "depredador", [p(0, "planear", [-3, 4, -2.6], PI / 2), p(4, "volar", [0, 2.4, -0.8], 0.3), p(9, "planear", [2, 3, 2.6], 0.8)], { especie: "aguila" }),
      cosa("ladera", "nido", "risco", 1.6, fijo([0, 0, -1.4]), { nombre: "la ladera" }),
    ],
    momentos: momentos([[0, "Come en la ladera"], [3, "El águila viene de arriba"], [4, "Se lanza ladera abajo, las alas abiertas"]]),
  },
  {
    id: "cortejo", especie: "perdiz", categoria: "reproduccion", tambien: ["social"], nombre: "El cortejo del macho",
    describe: "En primavera el macho canta un silbido fuerte de tres notas que suben; ante la hembra se agacha con las alas algo abiertas y corre de un lado a otro o en círculos a su alrededor.",
    fuente: real(`${PE}: el canto, «a loud whistle with three parts»; el macho «crouches with wings slightly spread» y corre delante de la hembra o en círculos`), medio: "tierra", duracion: 10,
    reparto: [
      actor("macho", "adulto", [p(0, "alerta", [0, 0, 1.2], PI, { pitch: -0.3 }), p(2, "danzar", [0.8, 0, 0.6], PI, { pitch: 0.2 }), p(4, undefined, [0, 0, 1], 2), p(6, undefined, [-0.8, 0, 0.6], -2), p(8, undefined, [0.8, 0, 0.6], 2)]),
      actor("hembra", "pareja", [p(0, "comer", [0, 0, 0], 0.3), p(6, "alerta")], { mide: 0.9 }),
    ],
    momentos: momentos([[0, "Silba tres notas que suben"], [2, "Se agacha con las alas abiertas"], [4, "Corre en círculos alrededor de ella"]]),
  },
  {
    id: "incubar", especie: "perdiz", categoria: "nido", tambien: ["reproduccion"], nombre: "Incuba ella; él vigila",
    describe: "El nido es un hoyo en el suelo bajo una piedra, cerca de la cresta, al abrigo del viento; la hembra incuba sola 5–12 huevos, y el macho vigila desde una roca alta y avisa con un silbido.",
    fuente: real(`${PE}: hoyo bajo una piedra o un arbusto cerca de la cresta; «eggs are incubated only by the female»; el macho vigila desde una roca y avisa`), medio: "tierra", duracion: 10,
    reparto: [
      actor("hembra", "madre", [p(0, "incubar", [0, 0, 0], 0.4)], { mide: 0.9 }),
      actor("macho", "padre", [p(0, "alerta", repisa(1.4, 2, 0, [1.6, 0, 0]), -0.6), p(5, "amenaza"), p(7, "alerta")]),
      cosa("huevos", "huevo", "huevos", 0.3, fijo([0, 0, 0])),
      cosa("hoyo", "nido", "nido-hierba", 0.5, fijo([0, 0, 0]), { color: 0x7a6a50, nombre: "un hoyo forrado de hierba" }),
      cosa("roca", "nido", "risco", 1.4, fijo([1.6, 0, 0])),
    ],
    momentos: momentos([[0, "Ella incuba bajo la piedra"], [5, "Él silba: ¡cuidado!"]]),
  },
  {
    id: "pollitos", especie: "perdiz", categoria: "crianza", tambien: ["nacimiento"], nombre: "Los pollitos siguen a la madre",
    describe: "Los pollitos nacen a los 27–28 días, ya con plumón y andando; enseguida dejan el nido y siguen a sus padres por la ladera, picando lo que comen ellos.",
    fuente: supuesto(`${PE}: 27–28 días (en incubadora); que los pollitos sean nidífugos y sigan a los padres, por las otras perdices (${W("Galliformes")})`), medio: "tierra", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "andar", [0, 0, 0], 0.3), p(6, "comer", [0.4, 0, 1.2])], { mide: 0.9 }),
      ...grupo("pollito", "cria", 5, (i) => [p(0, "andar", [-0.3 + i * 0.15, 0, -0.4 - (i % 2) * 0.15], 0.3), p(6, "comer", [0.1 + i * 0.15, 0, 0.7 - (i % 2) * 0.15])], () => POLLO(0.2, "pollito de pocos días")),
      cosa("hierba", "planta", "hierba", 2, fijo([0, 0, 0.6])),
    ],
    momentos: momentos([[0, "Ya andan al nacer"], [6, "Pican lo que pica su madre"]]),
  },
];

// ── Paloma nival (L = 0,34 m) ──────────────────────────────────────────────────────────────────────────────────────
const PA = W("Snow_pigeon");
const PALOMA: Conducta[] = [
  {
    id: "bando", especie: "paloma", categoria: "social", nombre: "Bandos de invierno",
    describe: "En verano van en parejas o grupitos; en invierno se juntan en bandos de 150 o más, a veces con palomas de las rocas, que vuelan juntos entre los campos y los riscos.",
    fuente: real(`${PA}: bandos de 150 o más en invierno, a menudo con la paloma de las rocas`), medio: "roca", duracion: 10,
    reparto: grupo("paloma", "grupo", 8, (i) => [p(0, "volar", [-3 + (i % 4) * 0.6, 2.4 + (i % 3) * 0.4, -0.6 + Math.floor(i / 4) * 0.8], PI / 2), p(10, undefined, [2 + (i % 4) * 0.6, 2.6 + (i % 2) * 0.4, -0.4 + Math.floor(i / 4) * 0.8])]),
    momentos: momentos([[0, "Invierno: un bando que vuela junto"]]),
  },
  {
    id: "colonia", especie: "paloma", categoria: "nido", tambien: ["social"], nombre: "Nidos en colonia en las grietas",
    describe: "Crían en colonias en grietas y cuevas de los riscos; el nido es un amasijo desordenado de palitos, hierba, paja y plumas, que arreglan y vuelven a usar cada año.",
    fuente: real(`${PA}: «breed in colonies», nidos «in crevices or caves», «untidy… sticks, grass, straw, feathers», reutilizados cada año`), medio: "roca", duracion: 10,
    reparto: [
      actor("paloma", "adulto", [p(0, "volar", [2, 2.6, 2], -2.4), p(3, "andar", repisa(2.4, 1, 0.4), -PI / 2), p(5, "excavar"), p(8, "incubar")]),
      actor("vecina", "grupo", [p(0, "incubar", repisa(2.4, 2, -0.5), PI / 2)]),
      cosa("nido", "nido", "nido-hierba", 0.6, fijo(repisa(2.4, 1, 0.4)), { color: 0x9a8a60 }),
      cosa("nido-vecina", "nido", "nido-hierba", 0.6, fijo(repisa(2.4, 2, -0.5)), { color: 0x9a8a60 }),
      cosa("risco", "nido", "risco", 2.4, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "La colonia en el risco"], [3, "Arregla su nido del año pasado"]]),
  },
  {
    id: "huevos", especie: "paloma", categoria: "reproduccion", nombre: "Dos huevos blancos",
    describe: "Pone casi siempre dos huevos blancos; como las demás palomas, los incuban los dos padres por turnos, él de día y ella de noche.",
    fuente: supuesto(`${PA}: puesta de dos huevos blancos; los turnos, como en las otras palomas (${W("Columbidae")})`), medio: "roca", duracion: 10,
    reparto: [actor("hembra", "madre", [p(0, "incubar", [0, 0, 0], 0.4), p(5, "andar", [0.6, 0, 0.6], 0.6)]), actor("macho", "padre", [p(0, "calma", [-0.6, 0, 0.4], 1.2), p(5, "andar", [0, 0, 0], 0.4), p(6, "incubar")]), cosa("huevos", "huevo", "huevos", 0.25, fijo([0, 0, 0])), cosa("nido", "nido", "nido-hierba", 0.6, fijo([0, 0, 0]), { color: 0x9a8a60 })],
    momentos: momentos([[0, "Ella incuba de noche"], [5, "Él la releva de día"]]),
  },
  {
    id: "leche", especie: "paloma", categoria: "crianza", nombre: "La leche del buche",
    describe: "Como todas las palomas, los dos padres alimentan a los pichones con «leche de buche», una papilla nutritiva que fabrica la pared del buche; los pichones meten el pico en la boca del padre.",
    fuente: real(`${W("Crop_milk")}: las palomas, macho y hembra, ceban a los pichones con leche de buche`), medio: "roca", duracion: 10,
    reparto: [actor("padre", "padre", [p(0, "calma", [0, 0, 0.3], PI), p(3, "escupir")]), ...grupo("pichon", "cria", 2, (i) => [p(0, "alerta", [-0.08 + i * 0.16, 0, 0], 0), p(3 + i * 2, "mamar")], () => POLLO(0.45, "pichón")), cosa("nido", "nido", "nido-hierba", 0.6, fijo([0, 0, 0]), { color: 0x9a8a60 })],
    momentos: momentos([[0, "Los pichones piden"], [3, "Les da leche de buche"]]),
  },
  {
    id: "campos", especie: "paloma", categoria: "alimentacion", tambien: ["social"], nombre: "Bajan a los campos",
    describe: "De día bajan a comer a los campos y las laderas: grano, semillas, brotes, bulbos y bayas, en parejas o grupitos. Son ariscas y vuelan a la mínima.",
    fuente: real(`${PA}: comen en los campos de día grano, semillas, bayas, brotes y bulbos; «generally shy and wary»`), medio: "tierra", duracion: 10,
    reparto: [...grupo("paloma", "grupo", 4, (i) => [p(0, "comer", [-0.9 + i * 0.6, 0, (i % 2) * 0.5], i), p(7, "volar", [-0.6 + i * 0.6, 2, -2], PI)]), cosa("hierba", "planta", "hierba", 2.4, fijo([0, 0, 0]), { color: 0xa89a50, nombre: "rastrojo de cebada" })],
    momentos: momentos([[0, "Comen grano en el campo"], [7, "Se espantan a la mínima"]]),
  },
  {
    id: "dormidero", especie: "paloma", categoria: "sueno", tambien: ["social"], nombre: "Duermen en los riscos",
    describe: "Por la noche duermen en las repisas y grietas de los riscos, juntas, lejos de los zorros.",
    fuente: real(`${PA}: «roost in the cliffs» por la noche`), medio: "roca", duracion: 10,
    reparto: [...grupo("paloma", "grupo", 4, (i) => [p(0, "calma", repisa(2.4, (i % 2 ? 1 : 2) as 1 | 2, -0.6 + i * 0.35), PI / 2), p(3, "dormir")]), cosa("risco", "nido", "risco", 2.4, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Al anochecer, a las repisas"], [3, "Duermen juntas"]]),
  },
];

// ── Vencejo real (L = 0,22 m) ──────────────────────────────────────────────────────────────────────────────────────
const VE = W("Alpine_swift");
const LIECHTI = "Liechti et al. 2013, «First evidence of a 200-day non-stop flight in a bird», Nature Communications 4, https://www.nature.com/articles/ncomms3554";
const VENCEJO: Conducta[] = [
  {
    id: "dormir-volando", especie: "vencejo", categoria: "sueno", nombre: "Duerme volando",
    describe: "En África, en invierno, pasa más de 200 días seguidos en el aire sin posarse ni una vez: come, bebe y duerme volando, subiendo alto al anochecer y planeando en círculos lentos.",
    fuente: real(LIECHTI), medio: "roca", duracion: 16,
    reparto: [actor("vencejo", "adulto", [p(0, "volar", [0, 3, 2], PI / 2), p(3, "planear", [2, 4, 0], PI), p(7, undefined, [0, 4.4, -2], -PI / 2), p(11, undefined, [-2, 4.2, 0], 0), p(15, undefined, [0, 4, 2], PI / 2)])],
    momentos: momentos([[0, "Al anochecer sube alto"], [3, "Duerme planeando en círculos"], [8, "Más de 200 días sin posarse"]]),
  },
  {
    id: "cazar", especie: "vencejo", categoria: "caza", tambien: ["alimentacion"], nombre: "Caza insectos al vuelo",
    describe: "Caza al vuelo, con la boca muy abierta, los insectos que sube el aire caliente; para cebar a los pollos los junta en una bola pegada con saliva en la garganta.",
    fuente: real(`${VE}: come insectos al vuelo; ${W("Swift")}: bolas de insectos («boluses») para los pollos`), medio: "roca", duracion: 10,
    reparto: [actor("vencejo", "adulto", [p(0, "volar", [-3, 2.4, 1], PI / 2), p(3, undefined, [0, 2.2, 0], PI / 2), p(4, "comer"), p(6, "volar", [3, 2.6, -1], PI / 2)]), cosa("insectos", "presa", "enjambre", 1.6, fijo([0, 2.2, 0]), { nombre: "insectos que sube el aire caliente" })],
    momentos: momentos([[0, "Vuela hacia los insectos"], [3, "Los caza con la boca abierta"]]),
  },
  {
    id: "colonia", especie: "vencejo", categoria: "nido", tambien: ["social"], nombre: "Nido pegado con saliva",
    describe: "Cría en colonias en grietas de los riscos (y en edificios altos): el nido, una taza de plumas y briznas que recoge al vuelo, pegadas con su saliva.",
    fuente: real(`${VE}: colonias en riscos y edificios; nido de materiales recogidos al vuelo y pegados con saliva`), medio: "roca", duracion: 10,
    reparto: [
      actor("vencejo", "adulto", [p(0, "volar", [2.4, 2.4, 2.4], -2.4), p(3, "trepar", repisa(2, 2, 0.4), PI), p(5, "excavar"), p(8, "incubar")]),
      actor("vecino", "grupo", [p(0, "incubar", repisa(2, 2, -0.4), 0)]),
      cosa("pluma", "planta", "planta", 0.3, [p(0, "quieto", [2.4, 2.4, 2.5], 0, { escala: 0.4 }), p(3, undefined, repisa(2, 2, 0.4))], { color: 0xeeeeee, nombre: "una pluma cogida al vuelo" }),
      cosa("nido", "nido", "nido-hierba", 0.6, fijo(repisa(2, 2, 0.4)), { color: 0xc8b8a0 }),
      cosa("nido-vecino", "nido", "nido-hierba", 0.6, fijo(repisa(2, 2, -0.4)), { color: 0xc8b8a0 }),
      cosa("risco", "nido", "risco", 2, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Coge una pluma al vuelo"], [3, "Se agarra a la grieta"], [5, "La pega con saliva"]]),
  },
  {
    id: "chillidos", especie: "vencejo", categoria: "social", nombre: "Bandas que chillan",
    describe: "Al atardecer, grupos de vencejos se persiguen a toda velocidad alrededor de la colonia, chillando a la vez, en vuelos rasantes junto a los riscos.",
    fuente: real(`${VE}: grupos que vuelan chillando alrededor de la colonia; ${W("Swift")}: «screaming parties»`), medio: "roca", duracion: 10,
    reparto: grupo("vencejo", "grupo", 5, (i) => [p(0, "volar", [-3 + i * 0.4, 2 + (i % 2) * 0.3, 1.6], PI / 2), p(3, undefined, [2.5, 2.4 + (i % 2) * 0.3, 1 - i * 0.3], 0.3), p(6, undefined, [1 + i * 0.3, 2.2, -2], -PI / 2), p(10, undefined, [-3 + i * 0.4, 2 + (i % 2) * 0.3, 1.6], PI)]),
    momentos: momentos([[0, "Al atardecer"], [3, "Se persiguen chillando alrededor de la colonia"]]),
  },
  {
    id: "huevos", especie: "vencejo", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Los dos incuban",
    describe: "Pone de uno a cuatro huevos (casi siempre tres) que incuban los dos padres 17–23 días; los pollos pueden aguantar días sin comer, aletargados, si el mal tiempo deja a los padres sin insectos.",
    fuente: real(`${VE}: 1–4 huevos, normalmente 3, incubados por ambos 17–23 días; ${W("Swift")}: los pollos se aletargan con mal tiempo`), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "incubar", [0, 0, 0], 0.4), p(6, "volar", [2, 2, 2], 0.8)]),
      actor("padre", "padre", [p(0, "volar", [-2, 2, 2], 2.4), p(5, "trepar", [-0.2, 0, 0.3], 2.4), p(6.5, "incubar", [0, 0, 0], 0.4)]),
      cosa("huevos", "huevo", "huevos", 0.3, [p(0, "quieto", [0, 0, 0]), p(9, "abrir")]),
      ...grupo("pollo", "cria", 2, (i) => [p(0, "quieto", [-0.05 + i * 0.1, 0, 0], 0, { visible: false }), p(10, "calma", undefined, undefined, { visible: true })], () => POLLO(0.3, "pollo recién nacido")),
      cosa("nido", "nido", "nido-hierba", 0.6, fijo([0, 0, 0]), { color: 0xc8b8a0 }),
    ],
    momentos: momentos([[0, "Incuban por turnos"], [9, "Nacen los pollos"]]),
  },
  {
    id: "ceba", especie: "vencejo", categoria: "crianza", nombre: "Bolas de insectos para los pollos",
    describe: "Los dos padres traen a los pollos bolas de cientos de insectos; antes de volar los pollos hacen «flexiones» sobre las alas para fortalecerlas, porque su primer vuelo ya no tendrá vuelta.",
    fuente: supuesto(`${VE}: ambos padres ceban a los pollos; las bolas de insectos y las «flexiones» de los pollos, por el vencejo común (${W("Common_swift")})`), medio: "roca", duracion: 10,
    reparto: [actor("padre", "padre", [p(0, "volar", [2, 2, 2], -2.4), p(3, "trepar", [0.25, 0, 0.25], -2.4), p(4, "escupir"), p(6, "volar", [-2, 2.4, 2], -0.8)]), ...grupo("pollo", "cria", 2, (i) => [p(0, "alerta", [-0.06 + i * 0.12, 0, 0], PI * 0.8), p(4, "mamar"), p(6, "erguido")], () => POLLO(0.6, "pollo a punto de volar")), cosa("nido", "nido", "nido-hierba", 0.6, fijo([0, 0, 0]), { color: 0xc8b8a0 })],
    momentos: momentos([[0, "Los pollos esperan"], [4, "Una bola de insectos"], [6, "Hacen flexiones con las alas"]]),
  },
];

// ── Ánsar indio (L = 0,75 m) ───────────────────────────────────────────────────────────────────────────────────────
const AN = W("Bar-headed_goose");
const HAWKES = "Hawkes et al. 2011, «The trans-Himalayan flights of bar-headed geese», PNAS, https://pubs.usgs.gov/publication/70036124; Bishop et al. 2015, «The roller coaster flight strategy of bar-headed geese», Science, https://pubs.usgs.gov/publication/70141767";
const GANSITO = { mide: 0.25, nombre: "gansito de pocos días", mideFuente: supuesto("nuestro: unos 18 cm") };
const ANSAR: Conducta[] = [
  {
    id: "cruzar-himalaya", especie: "ansar", categoria: "social", nombre: "Cruzan el Himalaya en uve",
    describe: "Dos veces al año cruzan el Himalaya entre la India y la meseta tibetana, subiendo a más de 6000 m en un solo día, en uve; vuelan sobre todo de noche y de madrugada, cuando el aire es más frío y denso, y siguen el relieve subiendo y bajando como en una montaña rusa.",
    fuente: real(HAWKES), medio: "nieve", duracion: 14,
    reparto: grupo("ansar", "grupo", 7, (i) => {
      const k = i === 0 ? 0 : Math.ceil(i / 2);
      const x = (i % 2 ? -1 : 1) * k * 0.9 * (i === 0 ? 0 : 1);
      return [p(0, "volar", [x, 2.6, 2.4 - k * 0.8], PI), p(5, undefined, [x, 3.4, -0.6 - k * 0.8]), p(9, undefined, [x, 2.8, -3 - k * 0.8]), p(14, undefined, [x, 3.6, -6 - k * 0.8])];
    }),
    momentos: momentos([[0, "Abril: de la India al Tíbet"], [5, "En uve, de noche, sobre los 6000 m"], [9, "Suben y bajan con el relieve"]]),
  },
  {
    id: "nido-isla", especie: "ansar", categoria: "nido", tambien: ["social"], nombre: "Anidan en islas de los lagos",
    describe: "Crían en colonias en islotes de los lagos de alta montaña de Asia Central, donde no llegan los zorros: el nido, un hoyo en el suelo forrado de plumón.",
    fuente: real(`${AN}: cría en colonias junto a lagos de montaña, a menudo en islas; nido en el suelo forrado de plumón`), medio: "agua", superficie: 0, duracion: 10,
    reparto: [
      actor("ansar", "adulto", [p(0, "nadar", [0, -0.1, 2.4], PI), p(3, "andar", [0.4, 0.15, 0.5], PI), p(5, "excavar", [0.35, 0.15, 0.2]), p(8, "incubar")]),
      actor("vecino", "grupo", [p(0, "incubar", [-0.9, 0.15, -0.5], 0.8)]),
      cosa("isla", "nido", "risco", 0.45, fijo([0, -0.3, 0]), { color: 0x6a6450, nombre: "el islote" }),
      cosa("nido", "nido", "nido-hierba", 0.6, fijo([0.35, 0.15, 0.2]), { color: 0xb8b090, nombre: "hoyo forrado de plumón" }),
      cosa("nido-vecino", "nido", "nido-hierba", 0.6, fijo([-0.9, 0.15, -0.5]), { color: 0xb8b090 }),
    ],
    momentos: momentos([[0, "Llega nadando al islote"], [3, "Ahueca el nido"], [5, "Lo forra de plumón"]]),
  },
  {
    id: "incubar", especie: "ansar", categoria: "reproduccion", tambien: ["defensa"], nombre: "Ella incuba, él guarda",
    describe: "La hembra pone 3–8 huevos y los incuba unos 28–30 días; el macho se queda cerca, en guardia, y se enfrenta con el cuello estirado a cualquiera que se acerque.",
    fuente: real(`${AN}: 3–8 huevos, incubación de 27–30 días por la hembra; el macho guarda el nido`), medio: "tierra", duracion: 10,
    reparto: [
      actor("hembra", "madre", [p(0, "incubar", [0, 0, 0], 0.4)], { mide: 0.95 }),
      actor("macho", "padre", [p(0, "alerta", [0.9, 0, 0.6], 0.6), p(4, "amenaza", [1.3, 0, 1.1]), p(7, "embestir", [1.6, 0, 1.4]), p(9, "alerta", [0.9, 0, 0.6])]),
      cosa("huevos", "huevo", "huevos", 0.3, fijo([0, 0, 0])),
      cosa("nido", "nido", "nido-hierba", 0.6, fijo([0, 0, 0]), { color: 0xb8b090 }),
    ],
    momentos: momentos([[0, "Ella incuba un mes"], [4, "Él defiende el nido con el cuello estirado"]]),
  },
  {
    id: "gansitos", especie: "ansar", categoria: "crianza", tambien: ["nacimiento"], nombre: "Los gansitos al agua",
    describe: "Al día de nacer los gansitos ya dejan el nido y siguen a sus padres al agua; nadan y comen solos, y los padres los guían y protegen hasta que vuelan, a los dos meses.",
    fuente: real(`${AN}: los pollos dejan el nido enseguida y siguen a los padres; vuelan a las 7–8 semanas`), medio: "agua", superficie: 0, duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "nadar", [0, -0.1, 1.6], PI), p(12, undefined, [0, -0.1, -2])], { mide: 0.95 }),
      ...grupo("gansito", "cria", 4, (i) => [p(0, "nadar", [(i % 2 ? 0.2 : -0.2), -0.03, 1.2 - i * 0.3], PI), p(12, undefined, [(i % 2 ? 0.2 : -0.2), -0.03, -2.4 - i * 0.3])], () => GANSITO),
      actor("padre", "padre", [p(0, "nadar", [0, -0.1, -0.2], PI), p(12, undefined, [0, -0.1, -3.8])]),
    ],
    momentos: momentos([[0, "Al día de nacer, al agua"], [6, "La madre delante, el padre detrás"]]),
  },
  {
    id: "pastar", especie: "ansar", categoria: "alimentacion", tambien: ["social"], nombre: "Pastan hierba y cebada",
    describe: "Pastan en grupo hierbas de las orillas y, en los cuarteles de invierno de la India, brotes de trigo y cebada de los campos; mientras unos comen, otros vigilan.",
    fuente: real(`${AN}: pasta hierba y, en invierno, cereales en los campos`), medio: "tierra", duracion: 10,
    reparto: [...grupo("ansar", "grupo", 4, (i) => [p(0, "comer", [-1 + i * 0.7, 0, (i % 2) * 0.6], i), p(5, i === 2 ? "alerta" : "andar", [-0.8 + i * 0.7, 0, (i % 2) * 0.6 + 0.3]), p(7, "comer")]), cosa("hierba", "planta", "hierba", 2.4, fijo([0, 0, 0.2]), { color: 0x7aa04a, nombre: "brotes de cebada" })],
    momentos: momentos([[0, "Pastan en grupo"], [5, "Uno vigila"]]),
  },
];

export const CONDUCTAS_S3_AVES: readonly Conducta[] = [...QUEBRANTAHUESOS, ...BUITRE, ...AGUILA, ...CERNICALO, ...CHOVA, ...TREPARRISCOS, ...PERDIZ, ...PALOMA, ...VENCEJO, ...ANSAR];
