import { actor, cosa, fijo, grupo, momentos, p, type Conducta } from "./conductas";
import { real, supuesto } from "./tipos";

/**
 * LAS CONDUCTAS DE LOS OCHO DEL SANTUARIO 1 QUE PASÓ T19a (T20, docs/design/morfologia.md §Conductas): morsa, lobo
 * ártico, zorro ártico, liebre ártica, reno, buey almizclero, pingüino de Adelia y pingüino emperador. Medidas en largos
 * del adulto de la especie (el L de su ficha, `santuario1-mas.ts`): morsa 3 m, lobo 1,4 m, zorro 0,6 m, liebre 0,6 m,
 * reno 1,9 m, buey 2,1 m, Adelia 0,7 m, emperador 1,15 m.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const ADFG_MORSA = "Alaska Department of Fish and Game, «Walrus», https://adfg.alaska.gov/static/education/wns/walrus.pdf";
const NPS_BUEY = "National Park Service, «Muskox: Circle Defense», https://www.nps.gov/gaar/learn/nature/muskox-circle-defense.htm";
const NPS_CARIBU = "National Park Service, «Caribou calves», https://www.nps.gov/articles/cariboucalves.htm";
const MECH_BUEY = "Mech 2007, «Possible use of foresight, understanding, and planning by wolves hunting muskoxen», https://pubs.usgs.gov/publication/70030184";
const MECH_REGURG = "Mech et al. 1999, «Regurgitative food transfer among wild wolves», https://www.usgs.gov/publications/regurgitative-food-transfer-among-wild-wolves";
const PBS_ZORRO = "PBS Nature, «Arctic fox dive-bombs lemmings hidden in snow», https://www.pbs.org/wnet/nature/arctic-fox-dive-bombs-lemmings-hidden-snow/14872";
const ADW_LIEBRE = "Animal Diversity Web, «Lepus arcticus», https://animaldiversity.org/accounts/Lepus_arcticus/";
const LEVICK = "Levick 1914, «Antarctic Penguins: A Study of Their Social Habits», https://gutenberg.org/cache/epub/36922/pg36922-images.html";
const AAD_EMP = "Australian Antarctic Division, «Emperor penguin: breeding cycle», https://www.antarctica.gov.au/about-antarctica/animals/penguins/emperor-penguin/breeding-cycle/";

// ── Morsa (L = 3 m, un macho; la hembra ~0,85 L) ───────────────────────────────────────────────────────────────────
const HEMBRA_MORSA = { mide: 0.85, mideFuente: real(`${W("Walrus")}: las hembras pesan y miden algo menos que los machos (2,2–3,5 m)`) };
const CRIA_MORSA = { mide: 0.4, mideFuente: real(`${ADFG_MORSA}: al nacer, 45–75 kg y unos 1,2 m`) };
const MORSA: Conducta[] = [
  {
    id: "subir-hielo", especie: "morsa", categoria: "nido", tambien: ["sueno"], nombre: "Sube al hielo con los colmillos",
    describe: "Para salir del agua clava los colmillos en el borde del témpano y se iza con ellos: su nombre científico, Odobenus, quiere decir «el que anda con los dientes». Arriba descansa entre las demás.",
    fuente: real(`${W("Walrus")}: «tusks… are also used to help haul out of the water onto ice»; Odobenus, del griego «el que anda con los dientes»`), medio: "agua", superficie: 0, duracion: 14,
    reparto: [
      actor("morsa", "adulto", [p(0, "nadar", [0, -0.45, 2.4], PI), p(3, "embestir", [0, -0.1, 1.35], PI, { pitch: -0.4 }), p(6, "andar", [0, 0.08, 0.6], PI, { pitch: 0 }), p(9, "dormir", [0, 0.08, 0.2])]),
      actor("vecina", "grupo", [p(0, "dormir", [0.9, 0.08, -0.4], 1.2)], HEMBRA_MORSA),
      cosa("tempano", "nido", "tempano", 2.6, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Nada hacia el témpano"], [3, "Clava los colmillos en el hielo"], [6, "Se iza: «anda con los dientes»"], [9, "Descansa en el hielo"]]),
  },
  {
    id: "dormir-flotando", especie: "morsa", categoria: "sueno", nombre: "Duerme flotando en vertical",
    describe: "Puede dormir en el agua: hincha dos bolsas de aire de la garganta que la mantienen a flote en vertical, con la cabeza fuera; a veces se cuelga del borde del hielo por los colmillos.",
    fuente: real(`${W("Walrus")}: «pharyngeal pouches… inflated, allowing it to bob vertically in the water and sleep»`), medio: "agua", superficie: 0, duracion: 12,
    reparto: [
      actor("morsa", "adulto", [p(0, "dormir", [0, -0.32, 0.9], PI, { pitch: -1.3 }), p(6, undefined, [0, -0.27, 0.9]), p(12, undefined, [0, -0.32, 0.9])]),
      cosa("tempano", "nido", "tempano", 2.2, fijo([0, 0, -0.6])),
    ],
    momentos: momentos([[0, "Hincha las bolsas de la garganta"], [5, "Duerme a flote, la cabeza fuera"]]),
  },
  {
    id: "almejas", especie: "morsa", categoria: "alimentacion", nombre: "Come almejas del fondo",
    describe: "Bucea hasta el fondo (normalmente a menos de 80 m), busca con los bigotes sensibles las almejas en el fango, las desentierra con chorros de agua y les sorbe la carne con la lengua como un pistón; puede comer miles en una inmersión.",
    fuente: real(`${W("Walrus")}: busca con las vibrisas, chorros de agua para desenterrarlas y «sucks out the meat by sealing its lips to the organism and withdrawing its piston-like tongue»; ${ADFG_MORSA}`), medio: "agua", superficie: 2.2, duracion: 12,
    reparto: [
      actor("morsa", "adulto", [p(0, "nadar", [0, 1.4, 2.2], PI, { pitch: 0.6 }), p(3, "excavar", [0, 0.05, 0.4], PI, { pitch: 0.15 }), p(8, "comer", [0.3, 0.05, 0], -2.4, { pitch: 0.1 })]),
      cosa("almejas", "presa", "almejas", 1.4, fijo([0, 0, -0.3]), { nombre: "almejas en el fango" }),
      cosa("burbujas", "otra-especie", "burbujas", 0.5, [p(0, "quieto", [0, 0.05, -0.2], 0, { visible: false }), p(3.5, "latir", undefined, undefined, { visible: true }), p(8, undefined, undefined, undefined, { visible: false })], { nombre: "el chorro de agua que levanta el fango", color: 0x8a7a5a }),
    ],
    momentos: momentos([[0, "Baja al fondo"], [3, "Busca con los bigotes y sopla el fango"], [8, "Sorbe la carne de la almeja"]]),
  },
  {
    id: "parto", especie: "morsa", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare en el hielo",
    describe: "Tras unos 15 meses de gestación, la hembra pare una sola cría sobre el témpano, en primavera (abril–junio); la cría nace con 45–75 kg y puede nadar al nacer.",
    fuente: real(`${ADFG_MORSA}; ${W("Walrus")}: gestación de 15–16 meses, una cría entre abril y junio`), medio: "hielo", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], PI / 2), p(3, "poner"), p(6, "calma")], HEMBRA_MORSA),
      actor("cria", "cria", [p(0, "quieto", [-0.2, 0, -0.5], 0.3, { visible: false, escala: 0.85 }), p(4, "calma", undefined, undefined, { visible: true }), p(8, "mamar", [0.25, 0, 0.25], -1.6, { escala: 1 })], { ...CRIA_MORSA, nombre: "cría recién nacida" }),
    ],
    momentos: momentos([[0, "Primavera, sobre el témpano"], [4, "Nace una cría de unos 60 kg"], [8, "Mama por primera vez"]]),
  },
  {
    id: "cria-espalda", especie: "morsa", categoria: "crianza", nombre: "Lleva a la cría en el agua",
    describe: "La madre amamanta a su cría hasta dos años y la cuida mucho: en el agua la sujeta con las aletas o la lleva sobre la espalda, y la cría no se separa de ella.",
    fuente: real(`${ADFG_MORSA}: las crías maman hasta dos años; ${W("Walrus")}: la madre sujeta a la cría y la lleva en la espalda`), medio: "agua", superficie: 0, duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "nadar", [-1.5, -0.15, 0], PI / 2), p(12, undefined, [1.5, -0.15, 0])], HEMBRA_MORSA),
      actor("cria", "cria", [p(0, "calma", [-1.5, 0.05, -0.1], PI / 2), p(12, undefined, [1.5, 0.05, -0.1])], { ...CRIA_MORSA, mide: 0.5, nombre: "cría de unos meses" }),
    ],
    momentos: momentos([[0, "La cría va sobre la espalda de su madre"], [6, "Maman hasta dos años"]]),
  },
  {
    id: "defensa-oso", especie: "morsa", categoria: "defensa", tambien: ["crianza"], nombre: "Defiende a la cría del oso",
    describe: "El oso polar busca crías en las playas de descanso; la madre se pone entre los dos, alza la cabeza y amenaza con los colmillos, que pueden herir a un oso. La cría se pega a ella.",
    fuente: real(`${W("Walrus")}: depredadores, el oso polar y la orca; las madres defienden a las crías y usan los colmillos contra los osos`), medio: "hielo", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0), p(3, "alerta"), p(5, "amenaza", [0, 0, 0.2]), p(10, "alerta")], HEMBRA_MORSA),
      actor("cria", "cria", [p(0, "calma", [0.5, 0, -0.3], 0), p(4, "alerta", [0.15, 0, -0.65], 0)], CRIA_MORSA),
      actor("oso", "depredador", [p(0, "andar", [0.6, 0, 3.2], PI), p(4, "alerta", [0.3, 0, 1.8]), p(7, "andar", [1.2, 0, 2.2], 0.8), p(12, undefined, [2.6, 0, 3.4])], { especie: "oso-polar" }),
    ],
    momentos: momentos([[0, "Un oso se acerca a la playa"], [5, "La madre le planta cara con los colmillos"], [7, "El oso se va"]]),
  },
  {
    id: "pelea-colmillos", especie: "morsa", categoria: "social", nombre: "Los machos se miden con los colmillos",
    describe: "En el celo, en invierno, los machos se disputan el sitio junto a las hembras: se alzan, enseñan los colmillos y se golpean con ellos; el de colmillos y cuerpo mayores suele ganar sin pelear.",
    fuente: real(`${W("Walrus")}: los colmillos sirven para establecer el rango entre machos; los machos dominantes, los de colmillos mayores`), medio: "hielo", duracion: 12,
    reparto: [
      actor("macho-1", "adulto", [p(0, "andar", [0, 0, -1.2], 0), p(3, "erguido", [0, 0, -0.6]), p(5, "embestir"), p(9, "calma", [0, 0, -0.8])]),
      actor("macho-2", "rival", [p(0, "andar", [0, 0, 1.2], PI), p(3, "erguido", [0, 0, 0.6]), p(5.3, "embestir"), p(9, "andar", [1, 0, 1.6], 0.8)], { mide: 0.9 }),
    ],
    momentos: momentos([[0, "Dos machos en el celo"], [3, "Se alzan y enseñan los colmillos"], [5, "Se golpean con ellos"], [9, "El menor se retira"]]),
  },
];

// ── Lobo ártico (L = 1,4 m) ────────────────────────────────────────────────────────────────────────────────────────
const CACHORRO = { mide: 0.3, nombre: "cachorro de 5 semanas", mideFuente: supuesto("nuestro: unos 40 cm a las 5 semanas") };
const LOBO: Conducta[] = [
  {
    id: "caza-buey", especie: "lobo-artico", categoria: "caza", tambien: ["social"], nombre: "Caza bueyes en manada",
    describe: "La manada se acerca a un grupo de bueyes almizcleros para ponerlo a prueba: si los bueyes forman su círculo no hay nada que hacer; si alguno huye, lo persiguen todos y buscan a la cría que queda atrás.",
    fuente: real(MECH_BUEY), medio: "nieve", duracion: 16,
    reparto: [
      ...grupo("lobo", "grupo", 4, (i) => [p(0, "andar", [-2.5 + i * 0.6, 0, 3], PI), p(4, "alerta", [-1.6 + i * 0.8, 0, 1.6]), p(7, "correr", [-1.2 + i * 0.6, 0, 0.6], PI * 0.8), p(12, undefined, [0.6 + i * 0.6, 0, -2.6])]),
      ...grupo("buey", "presa", 3, (i) => [p(0, "comer", [-0.8 + i * 1.6, 0, -0.4], 0), p(4, "alerta"), p(6, "correr", undefined, PI * 0.7), p(12, undefined, [1.8 + i * 1.6, 0, -3.6])], () => ({ especie: "buey-almizclero" })),
      actor("ternero", "presa", [p(0, "comer", [0.2, 0, -0.9], 0), p(6, "correr", undefined, PI * 0.7), p(12, undefined, [1.2, 0, -3.2])], { especie: "buey-almizclero", mide: 0.5, nombre: "ternero de buey" }),
    ],
    momentos: momentos([[0, "La manada se acerca a los bueyes"], [4, "Los ponen a prueba"], [6, "Huyen: los lobos los persiguen"], [9, "Buscan al ternero que queda atrás"]]),
  },
  {
    id: "caza-liebre", especie: "lobo-artico", categoria: "caza", tambien: ["alimentacion"], nombre: "Persigue a la liebre",
    describe: "Las liebres árticas son su segunda presa; las caza a la carrera, sobre todo las crías en verano. La liebre huye a saltos sobre las patas traseras y a menudo se le escapa.",
    fuente: real(`${W("Arctic_wolf")}: caza bueyes almizcleros y liebres árticas; ${MECH_BUEY}`), medio: "nieve", duracion: 10,
    reparto: [
      actor("lobo", "adulto", [p(0, "alerta", [0, 0, 2.5], PI), p(2, "correr"), p(7, undefined, [0.2, 0, -1.8]), p(8, "comer")]),
      actor("liebre", "presa", [p(0, "comer", [0, 0, 0.6], 0), p(1.8, "correr", undefined, PI, { pitch: -0.5 }), p(7, undefined, [0.3, 0, -2.1], PI), p(7.8, "quieto", undefined, undefined, { pitch: 0, roll: 1.4 })], { especie: "liebre-artica" }),
    ],
    momentos: momentos([[0, "La ve comer"], [2, "Corre tras ella"], [7, "La alcanza"]]),
  },
  {
    id: "guarida", especie: "lobo-artico", categoria: "nido", tambien: ["crianza"], nombre: "Cría en una cueva de roca",
    describe: "El suelo helado (permafrost) no se puede cavar: la loba pare en una grieta o una cueva de roca, que se usa durante generaciones (una guarida de la isla de Ellesmere se ha usado al menos 700 años).",
    fuente: real(`${W("Arctic_wolf")}: «because of permafrost… dens in rocky outcrops, caves or shallow depressions»; Mech 1988, una guarida de Ellesmere usada unos 700 años`), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], PI / 4), p(8, "alerta")]),
      ...grupo("cachorro", "cria", 3, (i) => [p(0, "mamar", [0.25, 0, -0.1 + i * 0.18], -0.8), p(8, "andar", [0.5 + i * 0.2, 0, 0.4 + i * 0.1], 0.4)], () => CACHORRO),
      cosa("cueva", "nido", "cueva", 2, fijo([0, 0, -0.3])),
    ],
    momentos: momentos([[0, "Una cueva de roca: el suelo helado no se cava"], [8, "Los cachorros asoman"]]),
  },
  {
    id: "defensa", especie: "lobo-artico", categoria: "defensa", tambien: ["crianza"], nombre: "Defienden la guarida",
    describe: "Si un oso se acerca a la guarida, la loba se planta delante gruñendo con los dientes al aire y la manada lo acosa por detrás, mordiéndole los cuartos traseros, hasta que se va; los cachorros se meten en la cueva.",
    fuente: real("Ballard, Carbyn & Smith 2003, «Wolf interactions with non-prey», en Mech & Boitani, Wolves: Behavior, Ecology, and Conservation (los lobos acosan y echan a los osos de sus guaridas)"), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "alerta", [0, 0, 0.6], 0), p(3, "amenaza", [0, 0, 1.1]), p(10, "alerta")]),
      actor("lobo", "grupo", [p(0, "andar", [1.6, 0, 0.4], 0), p(3, "correr", [1.4, 0, 2.6]), p(6, "morder", [0.8, 0, 3.6], -2.4), p(9, "amenaza", [1, 0, 3.4])]),
      ...grupo("cachorro", "cria", 2, (i) => [p(0, "andar", [0.3 + i * 0.3, 0, 0.5], PI), p(2.5, undefined, [0.1 * i, 0, -0.2], PI, { visible: true }), p(3.5, "quieto", undefined, undefined, { visible: false })], () => CACHORRO),
      actor("oso", "depredador", [p(0, "andar", [0.3, 0, 5], PI), p(3, "alerta", [0.3, 0, 3.2]), p(7, "andar", [1.6, 0, 4.8], 0.6), p(12, undefined, [3, 0, 7])], { especie: "oso-polar" }),
      cosa("cueva", "nido", "cueva", 2, fijo([0, 0, -0.3])),
    ],
    momentos: momentos([[0, "Un oso se acerca a la guarida"], [3, "La loba gruñe delante y los cachorros se esconden"], [6, "La manada lo acosa"], [7, "El oso se va"]]),
  },
  {
    id: "regurgitar", especie: "lobo-artico", categoria: "crianza", tambien: ["alimentacion", "social"], nombre: "Ceba a los cachorros",
    describe: "Los adultos vuelven de cazar con la carne en el estómago; los cachorros les lamen el hocico y ellos la regurgitan. Toda la manada, no solo los padres, ceba así a la camada.",
    fuente: real(MECH_REGURG), medio: "tierra", duracion: 12,
    reparto: [
      actor("padre", "padre", [p(0, "andar", [0, 0, 3], PI), p(4, "alerta", [0, 0, 0.8]), p(6, "escupir"), p(9, "calma")]),
      ...grupo("cachorro", "cria", 4, (i) => [p(0, "andar", [-0.6 + i * 0.4, 0, -0.6], 0), p(4, "mamar", [-0.3 + i * 0.2, 0, 0.35], 0), p(8, "comer", [-0.3 + i * 0.2, 0, 0.25])], () => CACHORRO),
    ],
    momentos: momentos([[0, "Vuelve de cazar"], [4, "Los cachorros le lamen el hocico"], [6, "Les regurgita la carne"]]),
  },
  {
    id: "aullar", especie: "lobo-artico", categoria: "social", nombre: "Aúllan juntos",
    describe: "La manada aúlla a coro para reunirse y para avisar a otras manadas de que el territorio es suyo; cada lobo aúlla en un tono distinto, y así parecen más.",
    fuente: real(`${W("Wolf")}: aullidos en coro para reunir a la manada y marcar el territorio; tonos distintos («Beau Geste effect»)`), medio: "nieve", duracion: 10,
    reparto: grupo("lobo", "grupo", 5, (i) => [p(0, "andar", [Math.cos(i * 1.25) * 1.6, 0, Math.sin(i * 1.25) * 1.6], i * 1.25 + PI), p(3, "alerta", [Math.cos(i * 1.25) * 0.8, 0, Math.sin(i * 1.25) * 0.8], undefined, { pitch: -0.35 })]),
    momentos: momentos([[0, "La manada se reúne"], [3, "Aúllan a coro"]]),
  },
  {
    id: "dormir", especie: "lobo-artico", categoria: "sueno", nombre: "Duerme hecho una bola",
    describe: "Con frío duerme enroscado, con el hocico bajo la cola espesa y el pelo de doble capa que la nieve cubre sin calarlo; aguanta así ventiscas de −30 °C.",
    fuente: real(`${W("Arctic_wolf")}: doble capa de pelo; ${W("Wolf")}: duerme enroscado con la cola sobre el hocico`), medio: "nieve", duracion: 10,
    reparto: [actor("lobo", "adulto", [p(0, "andar", [0, 0, 1], PI), p(3, "dormir", [0, 0, 0])]), cosa("nieve", "nido", "nieve", 1, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.4 }), p(9, undefined, undefined, undefined, { escala: 1 })])],
    momentos: momentos([[0, "Ventisca"], [3, "Se enrosca: la cola le tapa el hocico"]]),
  },
];

// ── Zorro ártico (L = 0,6 m) ───────────────────────────────────────────────────────────────────────────────────────
const LEMMING = { especie: "pika", mide: 0.22, mideFuente: real(`${W("Lemming")}: 7–15 cm`), nombre: "lemming (con la figura de la pika)" };
const CRIA_ZORRO = { mide: 0.3, nombre: "cachorro de un mes", mideFuente: supuesto("nuestro: unos 18 cm al mes") };
const ZORRO: Conducta[] = [
  {
    id: "salto-nieve", especie: "zorro-artico", categoria: "caza", tambien: ["alimentacion"], nombre: "Salta de cabeza a la nieve",
    describe: "Oye al lemming que corre bajo la nieve; se queda quieto, gira la cabeza para localizarlo y salta en arco para caer de hocico, rompiendo la costra con las patas delanteras.",
    fuente: real(`${PBS_ZORRO}; ${W("Arctic_fox")}: localiza a los lemmings bajo la nieve y salta para atravesarla`), medio: "nieve", duracion: 10,
    reparto: [
      actor("zorro", "adulto", [p(0, "andar", [0, 0, 1.6], PI), p(2.5, "alerta", [0, 0, 1.2]), p(4.5, "abalanzarse", [0, 0, 1.2]), p(5.7, undefined, [0, 0, 0.35]), p(6, "excavar", [0, 0, 0.35]), p(8, "comer")]),
      actor("lemming", "presa", [p(0, "andar", [0.6, 0, -0.4], -1.2, { visible: false }), p(5, undefined, [0, 0, -0.25]), p(7.5, "quieto", [0, 0.06, -0.15], 0, { visible: true, roll: 1.4 })], LEMMING),
      cosa("nieve", "nido", "nieve", 0.7, fijo([0, 0, -0.2]), { nombre: "la costra de nieve" }),
    ],
    momentos: momentos([[0, "Escucha"], [2.5, "Lo oye bajo la nieve"], [4.5, "¡Salta de cabeza!"], [6, "Lo saca de la nieve"]]),
  },
  {
    id: "seguir-oso", especie: "zorro-artico", categoria: "alimentacion", nombre: "Sigue al oso polar",
    describe: "En invierno sale al hielo marino detrás de los osos polares y se come lo que dejan de sus focas; espera a distancia y se acerca cuando el oso se va.",
    fuente: real(`${W("Arctic_fox")}: «follows polar bears… to scavenge the remains of their kills»`), medio: "hielo", duracion: 14,
    reparto: [
      actor("oso", "otra-especie", [p(0, "comer", [0, 0, 0], 0.3), p(6, "andar", [0.6, 0, -1.5], PI), p(14, undefined, [1.2, 0, -5])], { especie: "oso-polar" }),
      actor("zorro", "adulto", [p(0, "alerta", [2.6, 0, 2.4], -2.4), p(4, "calma"), p(7, "andar", [0.7, 0, 1.3], -2.6), p(9, "comer", [0.35, 0, 0.85])]),
      cosa("restos", "presa", "carcasa", 1.8, fijo([0, 0, 0.6], 1.4), { nombre: "restos de una foca", color: 0x6a6a68 }),
    ],
    momentos: momentos([[0, "Espera a que el oso termine"], [6, "El oso se va"], [9, "Come los restos de la foca"]]),
  },
  {
    id: "guarida", especie: "zorro-artico", categoria: "nido", tambien: ["social"], nombre: "Su guarida de siglos",
    describe: "La pareja cría en una madriguera con muchas entradas en un montículo arenoso; las mismas guaridas se usan durante generaciones: algunas tienen siglos y decenas de bocas.",
    fuente: real(`${W("Arctic_fox")}: «dens… complex underground tunnel systems… some dens are used for many decades/centuries»; monógamos`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "padre", [p(0, "andar", [1.6, 0, 1.6], -2.4), p(4, "excavar", [0.5, 0, 0.65], -2.6), p(9, "alerta", [0.7, 0, 0.9])]),
      actor("hembra", "pareja", [p(0, "quieto", [0, 0, 0.3], 0, { visible: false }), p(3, "alerta", [0, 0, 0.6], 0, { visible: true })], { mide: 0.9 }),
      cosa("madriguera", "nido", "madriguera", 1.6, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Vuelve a la guarida"], [4, "Abre otra boca"], [9, "La usan generación tras generación"]]),
  },
  {
    id: "camada", especie: "zorro-artico", categoria: "crianza", tambien: ["nacimiento"], nombre: "La camada más grande",
    describe: "Tiene las camadas más grandes de los carnívoros: en años de muchos lemmings, hasta 25 cachorros. Padre y madre los cuidan juntos y les traen comida a la guarida.",
    fuente: real(`${W("Arctic_fox")}: «largest litter size in the order Carnivora (up to 25)»; ambos padres cuidan`), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [-0.3, 0, 1.25], PI / 2)], { mide: 0.9 }),
      actor("padre", "padre", [p(0, "andar", [2, 0, 2], -2.4), p(5, "comer", [0.9, 0, 1.7], -2.4), p(8, "calma")]),
      ...grupo("cachorro", "cria", 7, (i) => [p(0, "mamar", [-0.05, 0, 1.05 + i * 0.07], -0.8), p(6, i < 4 ? "luchar" : "comer", [0.3 + (i % 4) * 0.2, 0, 1.5 + (i % 3) * 0.15], i)], () => CRIA_ZORRO),
      actor("lemming", "presa", [p(0, "quieto", [2, 0.1, 2.2], 0, { roll: 1.4 }), p(5, undefined, [0.9, 0, 1.5])], LEMMING),
      cosa("madriguera", "nido", "madriguera", 1.6, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Una camada grande"], [5, "El padre trae un lemming"], [6, "Juegan a la entrada"]]),
  },
  {
    id: "defensa", especie: "zorro-artico", categoria: "defensa", tambien: ["crianza"], nombre: "Defiende a sus cachorros",
    describe: "Cuando algo se acerca a la madriguera, la madre da su ladrido de alarma y los cachorros corren dentro; ella se planta delante, ladrando y gruñendo con el lomo erizado, y sigue al intruso hasta que se aleja.",
    fuente: real("Audet, Robbins & Larivière 2002, Mammalian Species 713 (ladridos de alarma de los padres; los cachorros se refugian en la madriguera)"), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "alerta", [0, 0, 0.9], 0), p(2, "amenaza", [0, 0, 1.4]), p(8, "andar", [0.4, 0, 2.2], 0.4), p(10, "alerta")], { mide: 0.9 }),
      ...grupo("cachorro", "cria", 4, (i) => [p(0, "luchar", [0.4 + (i % 2) * 0.3, 0, 1.2 + (i >> 1) * 0.3], i), p(2, "correr", [0, 0, 0.2], PI), p(3, "quieto", undefined, undefined, { visible: false })], () => CRIA_ZORRO),
      actor("lobo", "depredador", [p(0, "andar", [0.6, 0, 6], PI), p(3, "alerta", [0.4, 0, 4]), p(7, "andar", [2.5, 0, 6], 0.8), p(12, undefined, [4, 0, 8])], { especie: "lobo-artico" }),
      cosa("madriguera", "nido", "madriguera", 1.6, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Un lobo pasa cerca"], [2, "Ladrido de alarma: los cachorros, dentro"], [3, "Ella se planta delante"], [7, "El lobo se aleja"]]),
  },
  {
    id: "esconder-huevos", especie: "zorro-artico", categoria: "alimentacion", tambien: ["nido"], nombre: "Esconde huevos para el invierno",
    describe: "En verano roba huevos de gansos y los entierra uno a uno en hoyos poco hondos; los come meses después, cuando no hay nada.",
    fuente: real(`${W("Arctic_fox")}: almacena comida, sobre todo huevos de aves, para el invierno`), medio: "tierra", duracion: 12,
    reparto: [
      actor("zorro", "adulto", [p(0, "andar", [1.5, 0, 1.2], -2.2), p(3, "excavar", [0.25, 0, 0.3], -2.6), p(6, "comer"), p(8, "excavar"), p(11, "alerta")]),
      cosa("huevo", "presa", "huevo", 0.15, [p(0, "quieto", [1.3, 0.12, 1.05], 0), p(3, undefined, [0.1, 0.05, 0.15]), p(7, undefined, [0, 0, 0]), p(8, undefined, undefined, undefined, { visible: false })], { nombre: "huevo de ganso" }),
      cosa("hoyo", "nido", "nieve", 0.5, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.5 }), p(8, undefined, undefined, undefined, { escala: 1 })], { color: 0x7a6448, nombre: "el hoyo tapado" }),
    ],
    momentos: momentos([[0, "Trae un huevo de ganso"], [3, "Cava un hoyo"], [8, "Lo tapa: para el invierno"]]),
  },
  {
    id: "dormir", especie: "zorro-artico", categoria: "sueno", nombre: "Se tapa con la cola",
    describe: "Duerme enroscado, con la cola espesa sobre el hocico y las patas, como una manta; su pelaje es el más aislante de los mamíferos y aguanta hasta −70 °C antes de tiritar.",
    fuente: real(`${W("Arctic_fox")}: «uses its tail… as a blanket»; no tirita hasta −70 °C`), medio: "nieve", duracion: 10,
    reparto: [actor("zorro", "adulto", [p(0, "andar", [0, 0, 0.8], PI), p(3, "dormir", [0, 0, 0])]), cosa("nieve", "nido", "nieve", 0.9, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Busca un hoyo al abrigo"], [3, "Se tapa con la cola"]]),
  },
];

// ── Liebre ártica (L = 0,6 m) ──────────────────────────────────────────────────────────────────────────────────────
const LEBRATO = { mide: 0.2, nombre: "lebrato recién nacido", mideFuente: real(`${ADW_LIEBRE}: nacen con 56–113 g, con pelo y los ojos abiertos`) };
const LIEBRE: Conducta[] = [
  {
    id: "boxeo", especie: "liebre-artica", categoria: "social", tambien: ["reproduccion"], nombre: "Boxean en primavera",
    describe: "En el celo de primavera se alzan sobre las patas traseras y se golpean con las delanteras: casi siempre es una hembra que rechaza a un macho insistente.",
    fuente: real(`${W("Arctic_hare")}: en el celo «they may box»; ${ADW_LIEBRE}`), medio: "nieve", duracion: 10,
    reparto: [
      actor("hembra", "adulto", [p(0, "comer", [0, 0, -0.2], 0), p(3, "erguido"), p(4, "luchar"), p(8, "correr", [0.5, 0, -1.8], PI)]),
      actor("macho", "pareja", [p(0, "andar", [0, 0, 1.2], PI), p(2.5, "erguido", [0, 0, 0.18]), p(4.2, "luchar"), p(8, "alerta")], { mide: 0.95 }),
    ],
    momentos: momentos([[0, "Un macho la sigue"], [3, "Se alzan"], [4, "¡Boxean!"], [8, "Ella se va"]]),
  },
  {
    id: "dos-patas", especie: "liebre-artica", categoria: "defensa", nombre: "Huye sobre las patas traseras",
    describe: "Ante el lobo o el zorro huye a saltos solo sobre las patas traseras, erguida, hasta 60 km/h; puede saltar más de 2 m de una vez.",
    fuente: real(`${W("Arctic_hare")}: «hop on their hind legs», hasta 60 km/h`), medio: "nieve", duracion: 10,
    reparto: [
      actor("liebre", "adulto", [p(0, "comer", [0, 0, 0], 0), p(2, "alerta"), p(3, "correr", undefined, PI, { pitch: -0.7 }), p(9, undefined, [0, 0, -3.6])]),
      actor("zorro", "depredador", [p(0, "andar", [0.5, 0, 3], PI), p(3, "correr"), p(9, undefined, [0.3, 0, -1.4])], { especie: "zorro-artico" }),
    ],
    momentos: momentos([[0, "Come"], [2, "Ve al zorro"], [3, "Huye erguida, sobre las patas traseras"]]),
  },
  {
    id: "bando", especie: "liebre-artica", categoria: "social", tambien: ["defensa"], nombre: "En bando",
    describe: "En el norte, en invierno, se juntan en grupos de decenas o cientos (a veces miles) que comen juntos; si una se espanta, todo el bando huye a la vez.",
    fuente: real(`${W("Arctic_hare")}: grupos de 10 a más de 300, a veces miles; ${ADW_LIEBRE}`), medio: "nieve", duracion: 10,
    reparto: grupo("liebre", "grupo", 9, (i) => {
      const x = ((i % 3) - 1) * 0.8 + (i % 2) * 0.2;
      const z = (Math.floor(i / 3) - 1) * 0.8;
      return [p(0, "comer", [x, 0, z], i * 0.7), p(5 + (i % 3) * 0.2, "correr", undefined, PI, { pitch: -0.6 }), p(10, undefined, [x * 1.3, 0, z - 3.5])];
    }),
    momentos: momentos([[0, "Cientos comen juntas"], [5, "Una se espanta: huyen todas"]]),
  },
  {
    id: "escarbar", especie: "liebre-artica", categoria: "alimentacion", nombre: "Escarba la nieve",
    describe: "En invierno escarba la nieve con las patas delanteras hasta el sauce ártico, su comida principal; con los incisivos rectos corta los tallos helados.",
    fuente: real(`${W("Arctic_hare")}: come sobre todo sauce ártico; escarba la nieve`), medio: "nieve", duracion: 10,
    reparto: [actor("liebre", "adulto", [p(0, "excavar", [0, 0, 0.2], PI), p(5, "comer")]), cosa("sauce", "planta", "hierba", 0.5, fijo([0, 0, -0.15]), { color: 0x6a7a4a, nombre: "sauce ártico" }), cosa("nieve", "nido", "nieve", 0.8, fijo([0, 0, -0.15]))],
    momentos: momentos([[0, "Escarba la nieve"], [5, "Come el sauce ártico"]]),
  },
  {
    id: "lebratos", especie: "liebre-artica", categoria: "nacimiento", tambien: ["crianza", "nido"], nombre: "Nacen con pelo",
    describe: "La madre pare en un hoyo forrado de hierba y de su pelo 2–8 lebratos que nacen con pelo y los ojos abiertos; los amamanta un par de minutos cada 18 horas y los deja solos.",
    fuente: real(ADW_LIEBRE), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, -0.1], 0), p(3, "poner"), p(7, "calma"), p(10, "andar", [0.4, 0, 1.2], 0.4)]),
      ...grupo("lebrato", "cria", 3, (i) => [p(0, "quieto", [-0.15 + i * 0.15, 0, 0.25], 0, { visible: false }), p(3 + i, "calma", undefined, undefined, { visible: true }), p(7, "mamar")], () => LEBRATO),
      cosa("hoyo", "nido", "nido-hierba", 0.6, fijo([0, 0, 0.25])),
    ],
    momentos: momentos([[0, "Un hoyo forrado de pelo"], [3, "Nacen con pelo y los ojos abiertos"], [7, "Maman un par de minutos"], [10, "Los deja solos"]]),
  },
];

// ── Reno (L = 1,9 m, un macho; la hembra ~0,9 L) ───────────────────────────────────────────────────────────────────
const HEMBRA_RENO = { mide: 0.9, mideFuente: real(`${W("Reindeer")}: hembras de 162–205 cm`) };
const CRIA_RENO = { mide: 0.38, nombre: "cría recién nacida", mideFuente: real(`${NPS_CARIBU}: nacen con unos 6 kg`) };
const RENO: Conducta[] = [
  {
    id: "migracion", especie: "reno", categoria: "social", nombre: "Migran en manada",
    describe: "Hacen la migración por tierra más larga de los mamíferos: hasta 5000 km al año, en manadas de miles, en fila por los mismos caminos, entre los bosques del invierno y la tundra del verano.",
    fuente: real(`${W("Reindeer")}: «the longest… terrestrial migrations», hasta 5000 km al año`), medio: "nieve", duracion: 14,
    reparto: grupo("reno", "grupo", 7, (i) => [p(0, "andar", [(i % 2) * 0.6 - 0.3, 0, 3 - i * 1.0], PI), p(14, undefined, [(i % 2) * 0.6 - 0.3, 0, -1 - i * 1.0])], (i) => (i % 3 === 1 ? HEMBRA_RENO : {})),
    momentos: momentos([[0, "Abril: al norte, a la tundra"], [7, "Hasta 5000 km al año"]]),
  },
  {
    id: "parto", especie: "reno", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare en la zona de cría",
    describe: "Las hembras llegan juntas a las zonas de cría y casi todas paren en pocos días, a finales de mayo o en junio; la cría se pone en pie en una hora y al día siguiente ya corre más que una persona.",
    fuente: real(NPS_CARIBU), medio: "tierra", duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0.4), p(2, "poner"), p(6, "comer", [0.1, 0, 0.1], 2.6), p(10, "andar", [0.3, 0, 1.2], 0.2)], HEMBRA_RENO),
      actor("cria", "cria", [p(0, "quieto", [-0.1, 0, -0.5], 0.4, { visible: false }), p(4, "tumbado", undefined, undefined, { visible: true }), p(7, "alerta"), p(8.5, "mamar", [0.25, 0, -0.1], 0.6), p(10.5, "andar", [0.4, 0, 0.9], 0.2)], CRIA_RENO),
      actor("otra", "grupo", [p(0, "comer", [1.8, 0, -1], -0.6)], HEMBRA_RENO),
    ],
    momentos: momentos([[0, "Junio, en la zona de cría"], [4, "Nace la cría"], [7, "En pie en una hora"], [10.5, "Ya sigue a su madre"]]),
  },
  {
    id: "amamantar", especie: "reno", categoria: "crianza", nombre: "La madre y su cría se reconocen",
    describe: "En la manada de miles, la madre y su cría se reconocen por la voz y el olor; la cría mama varias veces al día y dobla su peso en dos semanas.",
    fuente: real(`${NPS_CARIBU}: las crías doblan su peso en 10–15 días; ${W("Reindeer")}: madre y cría se reconocen por la voz`), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "alerta", [0, 0, 0], 0.5), p(5, "calma")], HEMBRA_RENO),
      actor("cria", "cria", [p(0, "correr", [1.6, 0, 2], -2.4), p(3, "andar", [0.35, 0, 0.3], -1.2), p(5, "mamar", [0.3, 0, -0.05], -0.6)], { ...CRIA_RENO, mide: 0.45, nombre: "cría de dos semanas" }),
      ...grupo("otra", "grupo", 2, (i) => [p(0, "comer", [-1.6 + i * 0.8, 0, -1.2 - i * 0.6], i)], () => HEMBRA_RENO),
    ],
    momentos: momentos([[0, "La cría busca a su madre"], [3, "Se reconocen por la voz"], [5, "Mama"]]),
  },
  {
    id: "liquen", especie: "reno", categoria: "alimentacion", nombre: "Escarba para el liquen",
    describe: "En invierno cava hoyos en la nieve con las pezuñas anchas, como palas, hasta el liquen de los renos (Cladonia), que huele a través de la nieve; es casi lo único que come entonces.",
    fuente: real(`${W("Reindeer")}: «cratering» con las pezuñas; el liquen es su comida de invierno, que encuentran por el olor`), medio: "nieve", duracion: 10,
    reparto: [actor("reno", "adulto", [p(0, "excavar", [0, 0, 0.45], PI), p(5, "comer")]), cosa("liquen", "planta", "liquen", 0.5, fijo([0, 0, 0]), { nombre: "liquen de los renos (Cladonia)" }), cosa("hoyo", "nido", "nieve", 0.8, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Huele el liquen bajo la nieve"], [2, "Cava con las pezuñas"], [5, "Come"]]),
  },
  {
    id: "celo", especie: "reno", categoria: "social", tambien: ["reproduccion"], nombre: "Los machos chocan las astas",
    describe: "En otoño los machos, con las astas más grandes del mundo para su tamaño, se enfrentan por las hembras: bajan la cabeza, traban las astas y empujan hasta que uno cede.",
    fuente: real(`${W("Reindeer")}: celo de finales de septiembre a noviembre; los machos luchan con las astas`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho-1", "adulto", [p(0, "andar", [0, 0, -1.4], 0), p(3, "embestir", [0, 0, -0.55]), p(9, "alerta", [0, 0, -0.7])]),
      actor("macho-2", "rival", [p(0, "andar", [0, 0, 1.4], PI), p(3, "embestir", [0, 0, 0.55]), p(8, undefined, [0, 0, 0.75]), p(9, "andar", [1.4, 0, 2.2], 0.6)], { mide: 0.95 }),
      ...grupo("hembra", "pareja", 2, (i) => [p(0, "comer", [-1.4 - i * 0.6, 0, 0.2 + i * 0.7], 1.2)], () => HEMBRA_RENO),
    ],
    momentos: momentos([[0, "Otoño: el celo"], [3, "Traban las astas y empujan"], [9, "Uno cede y se va"]]),
  },
  {
    id: "defensa-lobos", especie: "reno", categoria: "defensa", tambien: ["crianza"], nombre: "Huyen en piña",
    describe: "Ante los lobos la manada se apiña y huye junta, con las crías en medio; correr en grupo hace difícil elegir a uno, y los renos aguantan corriendo mucho más que los lobos.",
    fuente: supuesto(`${W("Reindeer")}: depredadores (lobos); huida en grupo con las crías dentro, como en otros ciervos`), medio: "nieve", duracion: 12,
    reparto: [
      ...grupo("reno", "grupo", 5, (i) => [p(0, "comer", [Math.cos(i * 1.3) * 1.2, 0, Math.sin(i * 1.3) * 1.2], i), p(3, "alerta"), p(4, "correr", [Math.cos(i * 1.3) * 0.7, 0, Math.sin(i * 1.3) * 0.7], PI), p(12, undefined, [Math.cos(i * 1.3) * 0.7, 0, Math.sin(i * 1.3) * 0.7 - 5])], (i) => (i % 2 ? HEMBRA_RENO : {})),
      actor("cria", "cria", [p(0, "comer", [0, 0, 0], 0), p(4, "correr", undefined, PI), p(12, undefined, [0, 0, -5])], { ...CRIA_RENO, mide: 0.5, nombre: "cría de un mes" }),
      ...grupo("lobo", "depredador", 2, (i) => [p(0, "andar", [-1 + i * 2, 0, 4], PI), p(4, "correr"), p(12, undefined, [-1 + i * 2, 0, -2.5])], () => ({ especie: "lobo-artico" })),
    ],
    momentos: momentos([[0, "Pastan"], [3, "¡Lobos!"], [4, "Huyen apiñados, las crías en medio"]]),
  },
];

// ── Buey almizclero (L = 2,1 m, un macho; la hembra ~0,8 L) ────────────────────────────────────────────────────────
const HEMBRA_BUEY = { mide: 0.8, mideFuente: real(`${W("Muskox")}: hembras de 135–200 cm, machos de 200–250 cm`) };
const TERNERO = { mide: 0.3, nombre: "ternero", mideFuente: real(`${W("Muskox")}: nacen con unos 9–14 kg`) };
const BUEY: Conducta[] = [
  {
    id: "circulo", especie: "buey-almizclero", categoria: "defensa", tambien: ["crianza", "social"], nombre: "El círculo contra los lobos",
    describe: "Ante los lobos los adultos forman un círculo cerrado, con los cuernos hacia fuera y los terneros dentro; de vez en cuando uno sale a embestir y vuelve a su sitio. Si no se rompe el círculo, los lobos se rinden.",
    fuente: real(NPS_BUEY), medio: "nieve", duracion: 16,
    reparto: [
      ...grupo("buey", "grupo", 7, (i) => {
        const a = (i / 7) * PI * 2;
        const ini: [number, number, number] = [Math.cos(a) * 1.6 + 0.4 * (i % 2), 0, Math.sin(a) * 1.6 - 0.6];
        const ring: [number, number, number] = [Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95];
        const ps = [p(0, "comer", ini, a + 1), p(3, "andar", ring, PI / 2 - a), p(5, "amenaza")];
        if (i === 1) ps.push(p(9, "embestir", [Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8]), p(11, "andar", ring), p(12.5, "amenaza"));
        return ps;
      }, (i) => (i % 3 === 0 ? {} : HEMBRA_BUEY)),
      ...grupo("ternero", "cria", 2, (i) => [p(0, "comer", [-0.5 + i, 0, -0.2], i), p(3, "andar", [-0.2 + i * 0.4, 0, 0], 0), p(5, "alerta")], () => TERNERO),
      ...grupo("lobo", "depredador", 3, (i) => [p(0, "andar", [-2.2 + i * 2.2, 0, 3], PI), p(5, "alerta", [-1.6 + i * 1.6, 0, 2]), p(9, i === 1 ? "correr" : "alerta", i === 1 ? [0.4, 0, 2.8] : undefined), p(13, "andar", [-2.2 + i * 2.2, 0, 3.4], 0)], () => ({ especie: "lobo-artico" })),
    ],
    momentos: momentos([[0, "Llegan los lobos"], [3, "Forman el círculo, los terneros dentro"], [9, "Uno sale a embestir"], [13, "Los lobos se rinden"]]),
  },
  {
    id: "embestida", especie: "buey-almizclero", categoria: "social", tambien: ["reproduccion"], nombre: "Los machos chocan las cabezas",
    describe: "En el celo de agosto los machos se alejan unos 20 m, bajan la cabeza y cargan el uno contra el otro hasta chocar las bases de los cuernos; lo repiten hasta que uno se rinde. Su frente acorazada aguanta el golpe.",
    fuente: real(`${W("Muskox")}: los machos «back up… lower their heads and charge», hasta 20 veces; la base de los cuernos protege el cráneo`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho-1", "adulto", [p(0, "amenaza", [0, 0, -2.4], 0), p(3, "correr"), p(5, "embestir", [0, 0, -0.55]), p(8, "andar", [0, 0, -2.4], PI), p(10, "amenaza", undefined, 0)]),
      actor("macho-2", "rival", [p(0, "amenaza", [0, 0, 2.4], PI), p(3, "correr"), p(5, "embestir", [0, 0, 0.55]), p(8, "andar", [0, 0, 2.4], 0), p(10, "amenaza", undefined, PI)], { mide: 0.95 }),
    ],
    momentos: momentos([[0, "Se alejan"], [3, "Cargan"], [5, "¡Chocan!"], [8, "Y otra vez"]]),
  },
  {
    id: "parto", especie: "buey-almizclero", categoria: "reproduccion", tambien: ["nacimiento", "crianza"], nombre: "Nace el ternero",
    describe: "Entre abril y junio, aún con nieve, la hembra pare un ternero que en unas horas ya sigue a la manada; mama casi un año.",
    fuente: real(`${W("Muskox")}: partos de abril a junio, una cría; sigue a la manada a las pocas horas`), medio: "nieve", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0.4), p(2, "poner"), p(6, "calma"), p(9, "andar", [0.3, 0, 1], 0.2)], HEMBRA_BUEY),
      actor("ternero", "cria", [p(0, "quieto", [-0.1, 0, -0.5], 0.4, { visible: false }), p(4, "tumbado", undefined, undefined, { visible: true }), p(6.5, "mamar", [0.25, 0, -0.15], 0.8), p(9.3, "andar", [0.4, 0, 0.7], 0.2)], TERNERO),
    ],
    momentos: momentos([[0, "Abril, aún con nieve"], [4, "Nace el ternero"], [6.5, "Mama"], [9, "Ya sigue a su madre"]]),
  },
  {
    id: "abrigo", especie: "buey-almizclero", categoria: "crianza", nombre: "El ternero se abriga en la falda",
    describe: "Con la ventisca, el ternero se pega al costado de su madre, bajo la falda de pelo largo que le cuelga casi hasta el suelo; debajo, el qiviut, ocho veces más abrigado que la lana de oveja.",
    fuente: supuesto(`${W("Muskox")}: el pelo de guarda casi hasta el suelo y el qiviut, «eight times warmer than sheep wool»; que el ternero se abrigue así, de fotos y relatos`), medio: "nieve", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "calma", [0, 0, 0], PI / 2)], HEMBRA_BUEY), actor("ternero", "cria", [p(0, "andar", [0.8, 0, 0.6], -2.4), p(3, "calma", [0.05, 0, 0.32], PI / 2)], { ...TERNERO, mide: 0.35 })],
    momentos: momentos([[0, "Ventisca"], [3, "Se abriga junto a la falda de su madre"]]),
  },
  {
    id: "escarbar", especie: "buey-almizclero", categoria: "alimentacion", nombre: "Escarba en la nieve",
    describe: "En invierno escarba con las pezuñas la nieve poco honda de las laderas venteadas para llegar a juncias, hierbas y sauces; se mueve poco para ahorrar energía.",
    fuente: real(`${W("Muskox")}: en invierno busca comida en zonas de poca nieve y escarba; ahorra energía moviéndose poco`), medio: "nieve", duracion: 10,
    reparto: [actor("buey", "adulto", [p(0, "excavar", [0, 0, 0.45], PI), p(5, "comer")]), cosa("juncias", "planta", "hierba", 0.5, fijo([0, 0, 0]), { color: 0x8a8a50, nombre: "juncias secas" }), cosa("hoyo", "nido", "nieve", 0.8, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Escarba la nieve"], [5, "Come las juncias"]]),
  },
  {
    id: "rumiar", especie: "buey-almizclero", categoria: "sueno", tambien: ["social"], nombre: "Descansan y rumian juntos",
    describe: "Pasan buena parte del invierno echados juntos, rumiando, con el lomo al viento; la manada descansa y come a la vez.",
    fuente: supuesto(`${W("Muskox")}: manadas de 12–24 en invierno, poca actividad para ahorrar energía; descansar en grupo, de relatos`), medio: "nieve", duracion: 10,
    reparto: grupo("buey", "grupo", 5, (i) => [p(0, "dormir", [((i % 3) - 1) * 1.1, 0, Math.floor(i / 3) * 1.0 - 0.4], 0.3)], (i) => (i % 2 ? HEMBRA_BUEY : {})),
    momentos: momentos([[0, "Echados juntos, de espaldas al viento"]]),
  },
];

// ── Pingüino de Adelia (L = 0,7 m) ─────────────────────────────────────────────────────────────────────────────────
const POLLO_ADELIA = { mide: 0.35, nombre: "pollo de tres semanas", mideFuente: supuesto("nuestro: unos 25 cm a las tres semanas") };
const ADELIA: Conducta[] = [
  {
    id: "robar-piedras", especie: "pinguino", categoria: "nido", tambien: ["social"], nombre: "Roba piedras para el nido",
    describe: "El nido es un montón de piedrecitas que aísla los huevos del agua del deshielo; como escasean, se las roban unos a otros: el ladrón espera a que el vecino se distraiga y se lleva una en el pico.",
    fuente: real(`${LEVICK}: el robo de piedras entre vecinos; ${W("Adélie_penguin")}: nidos de piedras`), medio: "roca", duracion: 12,
    reparto: [
      actor("ladron", "adulto", [p(0, "andar", [0.9, 0, 0.5], -1.6), p(3, "comer", [0.45, 0, 0.6], -1.9), p(4.5, "andar", [1.5, 0, 0.2], 1.6), p(8, "comer", [2.2, 0, 0.2], 1.6), p(9, "calma")]),
      actor("vecino", "rival", [p(0, "acicalar", [0, 0, 0], 2.2), p(5, "amenaza", undefined, 1.6), p(8, "incubar", undefined, 2.2)]),
      cosa("piedra", "nido", "piedra", 0.05, [p(0, "quieto", [0.3, 0, 0.55]), p(3.3, undefined, [0.38, 0.05, 0.6]), p(4.5, undefined, [0.62, 0.25, 0.5]), p(8, undefined, [2.4, 0.03, 0.2])], { nombre: "una piedrecita" }),
      cosa("nido-vecino", "nido", "nido-piedras", 0.6, fijo([0, 0, 0])),
      cosa("nido", "nido", "nido-piedras", 0.5, fijo([2.4, 0, 0.2])),
    ],
    momentos: momentos([[0, "El vecino se acicala"], [3, "¡Le roba una piedra!"], [5, "Demasiado tarde"], [8, "Una piedra más para su nido"]]),
  },
  {
    id: "extasis", especie: "pinguino", categoria: "social", tambien: ["reproduccion"], nombre: "La exhibición extática",
    describe: "El macho, en su nido, estira el cuello al cielo, bate las aletas y lanza un canto ronco y rítmico: llama a su pareja y avisa de que el nido es suyo. Cuando ella llega, cantan juntos inclinándose.",
    fuente: real(`${W("Adélie_penguin")}: «ecstatic display»; ${LEVICK}`), medio: "roca", duracion: 10,
    reparto: [
      actor("macho", "adulto", [p(0, "calma", [0, 0, 0], 0.4), p(2, "erguido"), p(6, "acicalar", undefined, 1.2)]),
      actor("hembra", "pareja", [p(0, "andar", [1.8, 0, 1.6], -2.4), p(5, "erguido", [0.4, 0, 0.3], -1.9), p(7, "calma")], { mide: 0.95 }),
      cosa("nido", "nido", "nido-piedras", 0.6, fijo([0.15, 0, 0])),
    ],
    momentos: momentos([[0, "El macho llega a su nido"], [2, "El cuello al cielo, canta y bate las aletas"], [5, "Llega ella: cantan juntos"]]),
  },
  {
    id: "puesta", especie: "pinguino", categoria: "reproduccion", tambien: ["crianza"], nombre: "Dos huevos y por turnos",
    describe: "La hembra pone dos huevos con tres días de diferencia; los padres se turnan para incubarlos unos 32–34 días mientras el otro va al mar a comer kril.",
    fuente: real(`${W("Adélie_penguin")}: dos huevos, incubación de 32–34 días por turnos`), medio: "roca", duracion: 14,
    reparto: [
      actor("hembra", "madre", [p(0, "incubar", [0, 0, 0], 0.4), p(2, "poner"), p(5, "incubar"), p(8, "andar", [0.4, 0, 0.6], 0.4), p(12, undefined, [1.4, 0, 2.4])], { mide: 0.95 }),
      actor("macho", "padre", [p(0, "calma", [-0.8, 0, -0.3], 1.2), p(8, "andar", [0, 0, 0], 0.4), p(9.5, "incubar")]),
      cosa("huevos", "huevo", "huevos", 0.18, [p(0, "quieto", [0, 0, 0], 0, { visible: false }), p(3, undefined, undefined, undefined, { visible: true })], { nombre: "dos huevos" }),
      cosa("nido", "nido", "nido-piedras", 0.6, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Noviembre"], [2, "Pone dos huevos"], [8, "Se van turnando"]]),
  },
  {
    id: "guarderia", especie: "pinguino", categoria: "crianza", tambien: ["defensa"], nombre: "La guardería contra el págalo",
    describe: "A las tres semanas los pollos se juntan en guarderías mientras los dos padres pescan; unos pocos adultos los vigilan y espantan al págalo, que caza pollos sueltos.",
    fuente: real(`${W("Adélie_penguin")}: guarderías («crèches») a partir de unas tres semanas; el págalo antártico caza huevos y pollos`), medio: "roca", duracion: 12,
    reparto: [
      ...grupo("pollo", "cria", 6, (i) => [p(0, "calma", [((i % 3) - 1) * 0.35, 0, Math.floor(i / 3) * 0.35 - 0.15], i), p(4, "alerta")], () => POLLO_ADELIA),
      actor("guardian", "adulto", [p(0, "calma", [0.9, 0, 0.6], -2.4), p(4, "alerta"), p(5.5, "amenaza", [1.1, 0, 1.1], 0.8), p(9, "calma", [0.9, 0, 0.6], -2.4)]),
      cosa("pagalo", "depredador", "pagalo", 0.75, [p(0, "nadar", [3, 2, 3], -2.4), p(4, undefined, [1.6, 0.6, 1.8], -2.4), p(6, undefined, [3.4, 2, 3.8], 0.7)], { nombre: "págalo antártico", mideFuente: real(`${W("South_polar_skua")}: 50–55 cm`) }),
    ],
    momentos: momentos([[0, "Los pollos, juntos en la guardería"], [4, "Baja un págalo"], [5.5, "El adulto lo espanta"]]),
  },
  {
    id: "borde-hielo", especie: "pinguino", categoria: "defensa", tambien: ["social"], nombre: "Nadie quiere ser el primero",
    describe: "En el borde del hielo esperan apiñados: en el agua puede estar la foca leopardo. Cuando uno se tira o lo empujan, saltan todos detrás; así es más difícil que la foca atrape a alguno.",
    fuente: real(`${W("Adélie_penguin")}: la foca leopardo las acecha en el borde del hielo; ${LEVICK}: esperan en grupo y se tiran todos tras el primero`), medio: "hielo", superficie: 0, duracion: 12,
    reparto: [
      ...grupo("pinguino", "grupo", 5, (i) => [p(0, "andar", [-0.6 + i * 0.3, 0, -1.2 - (i % 2) * 0.3], 0), p(3, "alerta", [-0.6 + i * 0.3, 0, -0.35 - (i % 2) * 0.25]), p(7 + i * 0.25, "nadar", [-0.6 + i * 0.3, -0.25, 0.8], 0, { pitch: 0.6 }), p(11, undefined, [-0.6 + i * 0.3, -0.3, 2.6], 0, { pitch: 0 })]),
      actor("foca", "depredador", [p(0, "nadar", [2.5, -0.9, 2.5], -1.6), p(6, undefined, [-2.5, -0.9, 2.8]), p(12, undefined, [-4, -0.9, 3])], { especie: "foca", nombre: "foca leopardo (con la figura de la de Weddell)", mideFuente: real(`${W("Leopard_seal")}: 2,4–3,5 m`) }),
    ],
    momentos: momentos([[0, "Llegan al borde del hielo"], [3, "Esperan: ¿hay foca leopardo?"], [7, "Uno salta y todos detrás"]]),
  },
  {
    id: "kril", especie: "pinguino", categoria: "caza", tambien: ["alimentacion"], nombre: "Caza kril",
    describe: "Come sobre todo kril antártico, que caza buceando a 20–70 m; vuela bajo el agua con las aletas y sale a respirar saltando como un delfín (marsopeo).",
    fuente: real(`${W("Adélie_penguin")}: dieta de kril; inmersiones habituales de hasta 70 m; «porpoising»`), medio: "agua", superficie: 1.5, duracion: 10,
    reparto: [
      actor("pinguino", "adulto", [p(0, "nadar", [0, 1.75, 2.5], PI, { pitch: -0.3 }), p(1, undefined, [0, 1.3, 1.8], PI, { pitch: 0.7 }), p(3, undefined, [0, 0.4, 0.4]), p(5, "comer", [0.2, 0.35, -0.1], PI), p(7, "nadar", [0, 1.2, -1.4], PI, { pitch: -0.7 }), p(9, undefined, [0, 1.8, -2.4], PI, { pitch: -0.2 })]),
      cosa("kril", "presa", "kril", 1, [p(0, "quieto", [0, 0.4, -0.2])], { nombre: "kril antártico" }),
    ],
    momentos: momentos([[0, "Salta y se zambulle"], [3, "Vuela bajo el agua"], [5, "Come kril"], [7, "Sube a respirar"]]),
  },
];

// ── Pingüino emperador (L = 1,15 m) ────────────────────────────────────────────────────────────────────────────────
const HEMBRA_EMP = { mide: 0.95, mideFuente: real(`${W("Emperor_penguin")}: la hembra, algo menor`) };
const POLLUELO = { mide: 0.25, nombre: "polluelo", mideFuente: supuesto("nuestro: unos 30 cm a las pocas semanas") };
const EMPERADOR: Conducta[] = [
  {
    id: "pasar-huevo", especie: "pinguino-emperador", categoria: "reproduccion", tambien: ["social"], nombre: "Le pasa el huevo",
    describe: "En mayo o junio, en pleno invierno, la hembra pone un solo huevo y se lo pasa al macho, de sus pies a los de él, con cuidado: si toca el hielo unos segundos, se congela. Luego ella se va al mar.",
    fuente: real(AAD_EMP), medio: "hielo", duracion: 12,
    reparto: [
      actor("hembra", "madre", [p(0, "calma", [0, 0, 0.25], PI), p(2, "poner"), p(4, "calma"), p(8, "andar", [0.5, 0, 0.9], 0.6), p(12, undefined, [1.6, 0, 2.8])], HEMBRA_EMP),
      actor("macho", "padre", [p(0, "calma", [0, 0, -0.4], 0), p(5, "alerta"), p(7, "calma")]),
      cosa("huevo", "huevo", "huevo", 0.11, [p(0, "quieto", [0, 0, 0.1], 0, { visible: false }), p(3, undefined, undefined, undefined, { visible: true }), p(5, undefined, [0, 0, -0.05]), p(7, undefined, [0, 0.03, -0.25])], { mideFuente: real(`${W("Emperor_penguin")}: huevo de 450 g, unos 12 cm`) }),
    ],
    momentos: momentos([[0, "Mayo, en pleno invierno"], [3, "Pone un solo huevo"], [5, "De sus pies a los de él: si toca el hielo, se hiela"], [8, "Ella se va al mar"]]),
  },
  {
    id: "incubar-pies", especie: "pinguino-emperador", categoria: "crianza", tambien: ["reproduccion"], nombre: "Incuba sobre los pies",
    describe: "El macho incuba el huevo unos 65 días de pie, sobre los pies, tapado con un pliegue de piel caliente (la bolsa incubadora), en la noche polar, a −40 °C y sin comer: ayuna hasta 115 días y pierde casi la mitad de su peso.",
    fuente: real(AAD_EMP), medio: "hielo", duracion: 10,
    reparto: [
      actor("macho", "padre", [p(0, "calma", [0, 0, 0], 0), p(5, "alerta"), p(7, "calma")]),
      cosa("huevo", "huevo", "huevo", 0.11, fijo([0, 0.03, 0.12])),
    ],
    momentos: momentos([[0, "65 días con el huevo sobre los pies"], [5, "Sin comer, a −40 °C"]]),
  },
  {
    id: "tortuga", especie: "pinguino-emperador", categoria: "social", tambien: ["defensa", "sueno"], nombre: "La tortuga",
    describe: "Contra el viento helado los machos se apiñan miles en una «tortuga» donde dentro hace hasta 37 °C; se mueven despacio y se turnan: los de fuera entran y los de dentro salen.",
    fuente: real(`${AAD_EMP}; Gilbert et al. 2006 y Zitterbart et al. 2011: la tortuga se mueve en ondas y se turnan`), medio: "nieve", duracion: 16,
    reparto: grupo("macho", "grupo", 12, (i) => {
      const r = i < 4 ? 0.35 : 0.85;
      const a0 = (i / (i < 4 ? 4 : 8)) * PI * 2;
      const pos = (k: number): [number, number, number] => [Math.cos(a0 + k) * r, 0, Math.sin(a0 + k) * r];
      return [p(0, "calma", pos(0), 0.2), p(8, undefined, pos(i < 4 ? 0.6 : -0.4)), p(16, undefined, pos(i < 4 ? 1.2 : -0.8))];
    }),
    momentos: momentos([[0, "Ventisca: se apiñan"], [6, "Dentro hace calor; se van turnando"]]),
  },
  {
    id: "eclosion", especie: "pinguino-emperador", categoria: "nacimiento", tambien: ["crianza"], nombre: "Nace el polluelo",
    describe: "A los dos meses el polluelo rompe el huevo sobre los pies de su padre; si la madre aún no ha vuelto, el padre lo alimenta con una «leche» que fabrica en el esófago, aunque lleva meses sin comer.",
    fuente: real(AAD_EMP), medio: "hielo", duracion: 12,
    reparto: [
      actor("padre", "padre", [p(0, "calma", [0, 0, -0.1], 0), p(6, "escupir"), p(8, "calma")]),
      cosa("huevo", "huevo", "huevo", 0.11, [p(0, "latir", [0, 0.03, 0.05], 0), p(2, "abrir"), p(4, undefined, undefined, undefined, { visible: false })]),
      actor("polluelo", "cria", [p(0, "quieto", [0, 0.03, 0.05], 0, { visible: false, escala: 0.6 }), p(3, "calma", undefined, PI, { visible: true }), p(6, "mamar", undefined, PI, { escala: 0.7 })], POLLUELO),
    ],
    momentos: momentos([[0, "Julio: el huevo late"], [2, "Rompe el cascarón"], [6, "Su padre le da «leche» del esófago"]]),
  },
  {
    id: "guarderia", especie: "pinguino-emperador", categoria: "crianza", tambien: ["social"], nombre: "Polluelos en guardería",
    describe: "A las siete semanas los polluelos, de plumón gris, se juntan en guarderías para darse calor mientras los dos padres van y vienen del mar; cada padre encuentra al suyo por la voz.",
    fuente: real(`${AAD_EMP}; ${W("Emperor_penguin")}: guarderías; se reconocen por la voz`), medio: "nieve", duracion: 12,
    reparto: [
      ...grupo("polluelo", "cria", 6, (i) => [p(0, "calma", [((i % 3) - 1) * 0.3, 0, Math.floor(i / 3) * 0.3], i * 0.6)], () => ({ ...POLLUELO, mide: 0.4, nombre: "polluelo de siete semanas" })),
      actor("madre", "madre", [p(0, "andar", [2.5, 0, 2.5], -2.4), p(5, "alerta", [0.9, 0, 0.9], -2.4), p(7, "escupir")], HEMBRA_EMP),
    ],
    momentos: momentos([[0, "Los polluelos se dan calor"], [5, "Vuelve una madre y llama"], [7, "Encuentra al suyo por la voz y lo ceba"]]),
  },
  {
    id: "buceo", especie: "pinguino-emperador", categoria: "caza", tambien: ["alimentacion"], nombre: "Bucea más hondo que ningún ave",
    describe: "Es el ave que bucea más hondo: hasta 500 m y más de 20 minutos, a por peces, kril y calamares, bajo el hielo marino.",
    fuente: real(`${W("Emperor_penguin")}: inmersiones de hasta 564 m y 27,6 min; dieta de peces, crustáceos y cefalópodos`), medio: "bajo-hielo", superficie: 3, duracion: 12,
    reparto: [
      actor("pinguino", "adulto", [p(0, "nadar", [0, 2.6, 2], PI, { pitch: 1 }), p(4, undefined, [0, 0.5, 0], PI, { pitch: 0.3 }), p(6, "comer", [0, 0.4, -0.6], PI, { pitch: 0 }), p(8, "nadar", [0, 1.5, -1.6], PI, { pitch: -0.9 }), p(12, undefined, [0, 2.6, -2.2])]),
      cosa("peces", "presa", "banco-peces", 1.2, fijo([0, 0.3, -0.7], 0, "nadar"), { nombre: "bacaladilla antártica" }),
    ],
    momentos: momentos([[0, "Se sumerge bajo el hielo"], [4, "A cientos de metros"], [6, "Caza peces"], [8, "Sube a respirar"]]),
  },
];

export const CONDUCTAS_S1_MAS: readonly Conducta[] = [...MORSA, ...LOBO, ...ZORRO, ...LIEBRE, ...RENO, ...BUEY, ...ADELIA, ...EMPERADOR];
