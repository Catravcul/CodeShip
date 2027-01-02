import { actor, cosa, fijo, grupo, momentos, p, type Conducta } from "./conductas";
import { real, supuesto } from "./tipos";

/**
 * SM4b: LAS CONDUCTAS DE LAS ESPECIES QUE AÑADE LA SABANA NUEVA (sabana-map.ts; reglas.md §1.8: cinco o más de cuatro
 * categorías o más, cada una con su fuente). Medidas en largos del adulto de la especie (el L de su ficha).
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const ADW = (pg: string): string => `Animal Diversity Web, https://animaldiversity.org/accounts/${pg}/`;
const PI = Math.PI;

// ── Facóquero ───────────────────────────────────────────────────────────────────────────────────────────────────────
const FAC_W = W("Common_warthog");
const FAC_A = ADW("Phacochoerus_africanus");
/** El tamaño de la cría que ya sale de la madriguera: ninguna de las dos fuentes lo da. */
const RAYON = { mide: 0.35, nombre: "cría de dos meses", mideFuente: supuesto("nuestro, de fotos de crías junto a su madre: las fuentes dan su edad (salen a las 6–7 semanas), no su tamaño") };
const FACOQUERO: Conducta[] = [
  {
    id: "madriguera", especie: "facoquero", categoria: "sueno", nombre: "Entra marcha atrás en su madriguera",
    describe: "Pasa la noche en una madriguera que no ha cavado él (suelen ser del cerdo hormiguero). Entra marcha atrás: así queda con la cabeza y los colmillos hacia la boca, listo para salir de golpe.",
    fuente: real(`${FAC_W}: «reverses into burrows, with its head facing the opening»; ${FAC_A}: «commonly utilize aardvark holes for sleeping at night»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("facoquero", "adulto", [p(0, "alerta", [0, 0, 1.3], 0), p(3, "andar"), p(8, "andar", [0, 0, -0.25], 0), p(9, "dormir")]),
      cosa("madriguera", "nido", "madriguera", 1.1, fijo([0, 0, -0.5])),
    ],
    momentos: momentos([[0, "Al caer la tarde"], [3, "Entra marcha atrás"], [9, "Los colmillos, hacia la boca"]]),
  },
  {
    id: "de-rodillas", especie: "facoquero", categoria: "alimentacion", nombre: "Come de rodillas",
    describe: "Para pacer la hierba corta y sacar bulbos y rizomas se apoya en las muñecas, que tienen callos, y avanza así, levantando la tierra con el hocico y los colmillos.",
    fuente: real(`${FAC_A}: «on their wrist joints, which are calloused and padded» y «use their snouts and tusks to excavate rhizomes and bulbs»; ${FAC_W}`), medio: "tierra", duracion: 9,
    reparto: [actor("facoquero", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("hierba", "planta", "hierba", 0.35, fijo([0, 0, 0.62]))],
    momentos: momentos([[0, "Apoyado en las muñecas"], [5, "Bulbos y rizomas en la seca"]]),
  },
  {
    id: "revolcadero", especie: "facoquero", categoria: "social", nombre: "La piara en el barro",
    describe: "Las hembras viven en piaras con sus crías (hasta 18 juntas). Casi no tienen pelo ni grasa bajo la piel: en las horas de calor se revuelcan en el barro para refrescarse.",
    fuente: real(`${FAC_A}: grupos de hasta 18, de hembras con sus crías, y «wallowing in mud or water»; ${FAC_W}`), medio: "tierra", duracion: 12,
    reparto: [
      cosa("barro", "nido", "barro", 2.4, fijo([0, 0, 0])),
      actor("hembra", "adulto", [p(0, "andar", [-0.9, 0, 1.2], PI), p(3, "tumbado", [-0.4, 0, 0.2], PI, { roll: 0.5 }), p(7, "tumbado", undefined, undefined, { roll: -0.5 }), p(11, "tumbado", undefined, undefined, { roll: 0.5 })]),
      actor("otra", "grupo", [p(0, "tumbado", [0.6, 0, -0.2], 2.2, { roll: -0.4 }), p(5, "tumbado", undefined, undefined, { roll: 0.4 }), p(10, "tumbado", undefined, undefined, { roll: -0.4 })]),
      actor("cria", "cria", [p(0, "andar", [-1.3, 0, 1.5], PI), p(4, "tumbado", [-0.1, 0, 0.6], 2.6)], RAYON),
    ],
    momentos: momentos([[0, "Las horas de calor"], [3, "Se revuelcan en el barro"]]),
  },
  {
    id: "cola-en-alto", especie: "facoquero", categoria: "defensa", nombre: "Huye con la cola tiesa",
    describe: "Su defensa es correr: hasta 48 km/h, con la cola derecha hacia arriba, que sirve de aviso a los suyos. Su principal depredador es el león.",
    fuente: real(`${FAC_W}: «speeds of up to 48 km/h»; ${FAC_A}: «run with its tail upright as an alarm for conspecifics» y «The predominant predators ... are lions»`), medio: "tierra", duracion: 9,
    reparto: [
      actor("facoquero", "adulto", [p(0, "alerta", [0, 0, 0], 0), p(2, "correr"), p(9, undefined, [1.5, 0, 9])]),
      actor("cria", "cria", [p(0, "alerta", [0.5, 0, -0.3], 0), p(2, "correr"), p(9, undefined, [2, 0, 8.4])], RAYON),
      actor("leona", "depredador", [p(0, "andar", [-1, 0, -5], 0), p(2, "correr"), p(7, "andar", [0, 0, 2.5]), p(9, "alerta")], { especie: "leon" }),
    ],
    momentos: momentos([[0, "Una leona"], [2, "A la carrera, la cola en alto"], [7, "La leona desiste"]]),
  },
  {
    id: "camada", especie: "facoquero", categoria: "crianza", nombre: "Las crías, en la madriguera",
    describe: "La hembra pare en una madriguera de una a siete crías tras 170–175 días. Allí pasan seis o siete semanas, al abrigo, antes de salir con ella; la madre las defiende cargando contra quien se acerque.",
    fuente: real(`${FAC_A}: gestación de 170–175 días, 1–7 crías, «six to seven weeks in the burrow»; ${FAC_W}: la madre defiende a sus crías cargando`), medio: "tierra", duracion: 12,
    reparto: [
      cosa("madriguera", "nido", "madriguera", 1.1, fijo([0, 0, -0.6])),
      actor("madre", "madre", [p(0, "alerta", [0.3, 0, 0.5], 0.4), p(5, "calma"), p(8, "andar", [0.6, 0, 1.6], 0.2)]),
      ...grupo("cria", "cria", 3, (i) => [p(0, "calma", [(i - 1) * 0.25, 0, -0.5], 0, { visible: false }), p(4 + i, "andar", [(i - 1) * 0.25, 0, -0.3], 0, { visible: true }), p(10, "andar", [0.3 + (i - 1) * 0.3, 0, 0.9], 0.2)], () => RAYON),
    ],
    momentos: momentos([[0, "Seis o siete semanas dentro"], [4, "Salen con su madre"]]),
  },
  {
    id: "celo", especie: "facoquero", categoria: "reproduccion", nombre: "El macho se acerca a la piara",
    describe: "Los machos adultos viven solos o en grupos de solteros y solo se unen a las hembras para el celo, cuatro o cinco meses después de las lluvias. Entre ellos se empujan cabeza contra cabeza; los colmillos de abajo son los que hieren.",
    fuente: real(`${FAC_A}: los machos, «usually solitary», se unen a las hembras «briefly for mating»; los colmillos de abajo, los más peligrosos en las peleas`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "andar", [-0.4, 0, -2.5], 0), p(3, "amenaza", [-0.4, 0, -0.7], 0), p(4, "embestir"), p(8, "andar", [-0.3, 0, -0.4], 0.5), p(11, "calma", [0.6, 0, 0.9], 0.8)]),
      actor("rival", "rival", [p(0, "alerta", [-0.4, 0, 0.6], PI), p(4, "embestir"), p(7, "correr", [-0.6, 0, 0.8], -2), p(11, undefined, [-5, 0, 3], -1.2)]),
      actor("hembra", "pareja", [p(0, "comer", [1.3, 0, 1.4], -2.4), p(9, "alerta")]),
    ],
    momentos: momentos([[0, "El macho, solitario"], [4, "Cabeza contra cabeza"], [8, "Se queda con la piara unos días"]]),
  },
];

// ── Rinoceronte negro ───────────────────────────────────────────────────────────────────────────────────────────────
const RIN_W = W("Black_rhinoceros");
const RIN_A = ADW("Diceros_bicornis");
const CRIA_RIN = { mide: 0.3, nombre: "cría de pocas semanas", mideFuente: real(`${RIN_A}: nace con 20–25 kg (su madre, 800–1 400 kg)`) };
const RINOCERONTE: Conducta[] = [
  {
    id: "ramonear", especie: "rinoceronte-negro", categoria: "alimentacion", nombre: "Ramonea con el labio",
    describe: "No pace: ramonea. Agarra las ramitas y las hojas de las matas espinosas y las acacias con el labio de arriba, que acaba en punta, y las corta con las muelas; con el cuerno dobla y rompe las ramas altas. Come por la mañana y al atardecer, unos 23,6 kg al día.",
    fuente: real(`${RIN_A}: «pointed, prehensile upper lip» y «an average of 23.6 kg»; ${RIN_W}`), medio: "tierra", duracion: 9,
    reparto: [actor("rinoceronte", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("mata", "planta", "planta", 0.4, fijo([0, 0, 0.62]))],
    momentos: momentos([[0, "Agarra las ramitas con el labio"], [5, "Mañana y atardecer"]]),
  },
  {
    id: "barro", especie: "rinoceronte-negro", categoria: "sueno", nombre: "La siesta en el revolcadero",
    describe: "En las horas de más calor descansa, duerme y se revuelca en el barro: lo refresca y le deja una costra que lo protege de los parásitos. Por eso su piel toma el color de la tierra de su revolcadero.",
    fuente: real(`${RIN_W}: las horas de calor, descansando, durmiendo y en el barro; ${RIN_A}: «roll in mud» y «Specific skin color depends on the soil conditions»`), medio: "tierra", duracion: 12,
    reparto: [
      cosa("barro", "nido", "barro", 1.5, fijo([0, 0, 0])),
      actor("rinoceronte", "adulto", [p(0, "andar", [0, 0, -1.4], 0), p(3, "tumbado", [0, 0, 0], 0, { roll: 0.45 }), p(6, "tumbado", undefined, undefined, { roll: -0.45 }), p(8, "dormir", undefined, undefined, { roll: 0 })]),
    ],
    momentos: momentos([[0, "El mediodía"], [3, "Se revuelca en el barro"], [8, "Y duerme"]]),
  },
  {
    id: "estercolero", especie: "rinoceronte-negro", categoria: "social", nombre: "El estercolero de todos",
    describe: "Vive solo, pero se entera de sus vecinos por el olor: todos dejan su estiércol en los mismos montones. El macho, además, lo patea para llevarlo en las patas por su zona y rocía orina en las matas.",
    fuente: real(`${RIN_A}: «defecate on dung piles as a means of communication» y «kicking their feces»; ${RIN_W}`), medio: "tierra", duracion: 12,
    reparto: [
      cosa("estiercol", "nido", "estiercol", 0.35, fijo([0, 0, 0])),
      actor("macho", "adulto", [p(0, "andar", [0, 0, -1.6], 0), p(3, "comer", [0, 0, -0.6], 0), p(5, "excavar"), p(8, "andar"), p(12, undefined, [1.5, 0, 2.5], 0.6)]),
      actor("vecina", "grupo", [p(0, "andar", [-3.5, 0, 1.5], 2), p(8, "andar", [-0.6, 0, 0.3], 2), p(9, "comer")]),
    ],
    momentos: momentos([[0, "Vive solo"], [3, "Huele quién ha pasado"], [5, "Deja lo suyo y lo patea"], [9, "Una vecina lo lee después"]]),
  },
  {
    id: "carga", especie: "rinoceronte-negro", categoria: "defensa", nombre: "La madre carga",
    describe: "Ve mal (a 25–30 m) y ante lo que no reconoce resopla y carga, a veces solo por curiosidad. La madre defiende así a su cría de las hienas manchadas y los leones, con el cuerno por delante.",
    fuente: real(`${RIN_A}: «poor vision, with the ability to see only 25 to 30 m away» y «charging at their predators ... defend themselves and their offspring»; ${RIN_W}`), medio: "tierra", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "alerta", [0, 0, 0], 0), p(2, "amenaza"), p(4, "embestir", [0, 0, 0.2], 0), p(6, "embestir", [0, 0, 1.6]), p(8, "alerta")]),
      actor("cria", "cria", [p(0, "alerta", [0.2, 0, -0.6], 0)], CRIA_RIN),
      actor("hiena", "depredador", [p(0, "andar", [0.5, 0, 3.4], PI), p(3, "alerta", [0.3, 0, 2.4], PI), p(5, "correr", [0.3, 0, 2.6], 0.3), p(9, undefined, [2.5, 0, 7], 0.3)], { especie: "hiena-manchada" }),
    ],
    momentos: momentos([[0, "Una hiena ronda a la cría"], [2, "Resopla"], [4, "¡Carga!"]]),
  },
  {
    id: "cria", especie: "rinoceronte-negro", categoria: "crianza", nombre: "La cría anda detrás",
    describe: "Tras unos 15 meses de gestación nace una sola cría, de 20–25 kg. La madre la esconde la primera semana; luego la cría la sigue andando detrás de ella (la del rinoceronte blanco va delante). Mama hasta el año y medio y se queda de dos a cuatro años.",
    fuente: real(`${RIN_A}: «calves walk behind their mothers», destete a los 18 meses, independencia a los 2–4 años`), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "andar", [0, 0, -1.5], 0), p(7, "calma", [0, 0, 1], 0)]),
      actor("cria", "cria", [p(0, "andar", [0.1, 0, -2.2], 0), p(7, "andar", [0.1, 0, 0.3], 0), p(8.5, "mamar", [0.22, 0, 0.75], -1.2)], CRIA_RIN),
    ],
    momentos: momentos([[0, "La cría, siempre detrás"], [8.5, "Mama hasta el año y medio"]]),
  },
  {
    id: "pelea", especie: "rinoceronte-negro", categoria: "reproduccion", nombre: "Dos machos por una hembra",
    describe: "El macho solo busca compañía para aparearse. Si coinciden dos junto a una hembra, se embisten con el cuerno por delante, gruñendo; son peleas serias: cerca de la mitad de los machos muere de heridas de combate.",
    fuente: real(`${RIN_A}: los machos pelean «horn first and groaning loudly»; ${RIN_W}: cerca del 50 % de los machos muere por heridas de combate`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "andar", [0, 0, -2.2], 0), p(3, "amenaza", [0, 0, -0.75], 0), p(5, "embestir"), p(9, "alerta")]),
      actor("rival", "rival", [p(0, "alerta", [0, 0, 0.75], PI), p(3, "amenaza"), p(5, "embestir"), p(8, "andar", [0, 0, 0.9], 0.8), p(12, undefined, [2.5, 0, 3.5], 0.8)]),
      actor("hembra", "pareja", [p(0, "comer", [-1.8, 0, 0.4], 1.3), p(5, "alerta")]),
    ],
    momentos: momentos([[0, "Dos machos y una hembra"], [5, "Cuerno contra cuerno"], [8, "El que pierde se va"]]),
  },
];

// ── Avestruz ────────────────────────────────────────────────────────────────────────────────────────────────────────
const AVE_W = W("Common_ostrich");
const AVE_A = ADW("Struthio_camelus");
/** La hembra, con su figura parda (más baja que el macho: 1,85 m frente a 2,4 m). */
const HEMBRA = { especie: "avestruz-hembra" } as const;
/** El pollo de cuatro o cinco meses: pardo como la hembra, la mitad de alto que un adulto. */
const POLLO = { especie: "avestruz-hembra", mide: 0.45, nombre: "pollo de cuatro o cinco meses", mideFuente: real(`${AVE_W}: «At four or five months old, they are already about half the size of an adult bird»`) } as const;
const AVESTRUZ: Conducta[] = [
  {
    id: "picotear", especie: "avestruz", categoria: "alimentacion", nombre: "Picotea con el cuello abajo",
    describe: "Come sobre todo plantas, y escoge: semillas, flores, hierba y brotes. Baja el cuello hasta el suelo, llena el gaznate y alza la cabeza para tragar el bolo, que se ve bajar por el cuello. Traga piedras, que muelen la comida.",
    fuente: real(`${AVE_W}: «they will fill their gullet with food» (bolo de hasta 210 ml) y «they swallow pebbles that act as gastroliths»; ${AVE_A}: «very selective feeders, taking the seed heads of grasses and certain flowers and seeds»`), medio: "tierra", duracion: 12,
    reparto: [actor("avestruz", "adulto", [p(0, "comer", [0, 0, 0], 0)]), cosa("hierba", "planta", "hierba", 0.12, fijo([0, 0, 0.36]))],
    momentos: momentos([[0, "Escoge semillas y flores"], [5, "Alza la cabeza y traga"]]),
  },
  {
    id: "bandada", especie: "avestruz", categoria: "social", nombre: "La bandada en el llano",
    describe: "Viven en grupos que van de un sitio a otro, de 5 a 50 aves. Pueden pasar varios días sin beber: les basta el agua de las plantas que comen.",
    fuente: real(`${AVE_W}: «nomadic groups of 5 to 50 birds» y «can go without drinking for several days»; ${AVE_A}: «flocks of 5 to 50»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "andar", [0, 0, -1.6], 0), p(5, "comer", [0, 0, 0], 0)]),
      actor("otro", "grupo", [p(0, "andar", [1.3, 0, -2.4], 0), p(7, "alerta", [1.2, 0, -0.5], 0.3)]),
      actor("hembra-1", "grupo", [p(0, "andar", [-1.1, 0, -1.2], 0), p(4, "comer", [-1.0, 0, 0.3], -0.3)], HEMBRA),
      actor("hembra-2", "grupo", [p(0, "comer", [-2.0, 0, 1.2], 0.9), p(6, "andar"), p(12, undefined, [-1.6, 0, 2.2], 0.4)], HEMBRA),
    ],
    momentos: momentos([[0, "De 5 a 50 aves"], [5, "Comen juntas"]]),
  },
  {
    id: "carrera", especie: "avestruz", categoria: "defensa", nombre: "Corre, y si no, cocea",
    describe: "Ve venir al depredador de lejos y corre: aguanta 55 km/h y llega a unos 70, con zancadas de 3 a 5 m y las alas de timón. Acorralado, da una patada hacia delante (solo puede cocear hacia delante) capaz de matar a un león.",
    fuente: real(`${AVE_W}: «can run for a long time at a speed of 55 km/h», «3 to 5 m ... in a single stride», «Their legs can only kick forward» y «capable of killing humans, hyenas, and even lions»`), medio: "tierra", duracion: 10,
    reparto: [
      actor("avestruz", "adulto", [p(0, "alerta", [0, 0, 0], PI), p(2, "correr", undefined, 0), p(10, undefined, [1.5, 0, 9], 0.1)]),
      actor("leona", "depredador", [p(0, "andar", [-0.5, 0, -4.5], 0), p(2, "correr"), p(7, "andar", [0, 0, 1.5]), p(10, "alerta")], { especie: "leon" }),
    ],
    momentos: momentos([[0, "La ha visto de lejos"], [2, "A la carrera, las alas de timón"], [7, "La leona desiste"]]),
  },
  {
    id: "haren", especie: "avestruz", categoria: "reproduccion", nombre: "Dos machos por las hembras",
    describe: "En la época de cría el macho defiende un territorio y pelea con otros por un grupo de hembras, de dos a siete. El que pierde se va.",
    fuente: real(`${AVE_W}: «territorial males fight for a harem of two to seven females»; ${AVE_A}: «Territorial males compete for flocks of 3 to 5 hens»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "andar", [0, 0, -2], 0), p(3, "amenaza", [0, 0, -0.55], 0), p(5, "luchar"), p(9, "alerta")]),
      actor("rival", "rival", [p(0, "alerta", [0, 0, 0.55], PI), p(3, "amenaza"), p(5, "luchar"), p(8, "correr", [0, 0, 0.7], 0.8), p(12, undefined, [3, 0, 4], 0.8)]),
      actor("hembra-1", "pareja", [p(0, "comer", [-1.6, 0, 0.3], 1.3), p(5, "alerta")], HEMBRA),
      actor("hembra-2", "pareja", [p(0, "comer", [-2.2, 0, -0.9], 1.0), p(6, "alerta")], HEMBRA),
    ],
    momentos: momentos([[0, "Un territorio y sus hembras"], [5, "Pelean"], [8, "El que pierde se va"]]),
  },
  {
    id: "nido-comun", especie: "avestruz", categoria: "nido", nombre: "El nido de todas",
    describe: "El macho raspa el nido en el suelo: un hoyo de 30 a 60 cm de hondo y 3 m de ancho. Varias hembras ponen en él (de 15 a 60 huevos entre todas); cada huevo mide unos 15 cm y pesa cerca de 1,4 kg.",
    fuente: real(`${AVE_W}: «scraped in the ground by the male», «a simple pit, 30 to 60 cm deep and 3 m wide»; ${AVE_A}: nidos comunes de «15 to 60 eggs», huevo de «6 inches in length»`), medio: "tierra", duracion: 12,
    reparto: [
      cosa("nido", "nido", "barro", 1.25, fijo([0, 0, 0])),
      cosa("huevos", "huevo", "huevos", 0.3, fijo([0, 0.02, 0])),
      actor("macho", "adulto", [p(0, "excavar", [0, 0, -0.75], 0), p(5, "alerta", [0.2, 0, -0.9], 0.4)]),
      actor("hembra", "pareja", [p(0, "andar", [-2.2, 0, 1.6], 2.2), p(5, "andar", [-0.5, 0, 0.3], 2.2), p(6, "poner", [-0.15, 0, 0.1], 2.4), p(10, "andar"), p(12, undefined, [-1.2, 0, 1.0], -0.9)], HEMBRA),
    ],
    momentos: momentos([[0, "El macho raspa el hoyo"], [6, "Las hembras ponen en él"]]),
  },
  {
    id: "turnos", especie: "avestruz", categoria: "crianza", nombre: "Ella de día, él de noche",
    describe: "Incuban por turnos: la hembra, parda, de día; el macho, negro, de noche. Así cada uno se confunde con el suelo a su hora. Los huevos tardan de 35 a 45 días.",
    fuente: real(`${AVE_W}: «incubated by the females by day and by the males by night» y «The incubation period is 35 to 45 days»; ${AVE_A}: «Males watch over them during the night»`), medio: "tierra", duracion: 14,
    reparto: [
      cosa("huevos", "huevo", "huevos", 0.3, fijo([0, 0.02, 0])),
      actor("madre", "madre", [p(0, "incubar", [0, 0, 0], 0), p(5, "andar", [0, 0, 0], 0.6), p(9, "comer", [1.4, 0, 1.8], 0.6)], HEMBRA),
      actor("padre", "padre", [p(0, "andar", [-2.4, 0, -1.6], 1), p(6, "andar", [-0.5, 0, -0.3], 1), p(8, "incubar", [0, 0, 0], 0.2)]),
    ],
    momentos: momentos([[0, "De día incuba ella"], [5, "Al caer la tarde, el relevo"], [8, "De noche incuba él"]]),
  },
  {
    id: "pollos", especie: "avestruz", categoria: "crianza", nombre: "El padre con los pollos",
    describe: "Los pollos nacen de color arena con manchas oscuras. Es el macho quien los defiende y les enseña a comer; a los cuatro o cinco meses ya miden la mitad que un adulto, y al año, lo mismo.",
    fuente: real(`${AVE_W}: «Typically, the male defends the hatchlings and teaches them to feed», «New chicks are fawn-coloured, with dark brown spots» y «after a year they reach adult height»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("padre", "padre", [p(0, "andar", [0, 0, -1.5], 0), p(5, "comer", [0, 0, 0], 0), p(9, "alerta")]),
      actor("pollo-1", "cria", [p(0, "andar", [0.5, 0, -2.0], 0), p(6, "comer", [0.5, 0, 0.1], -0.2)], POLLO),
      actor("pollo-2", "cria", [p(0, "andar", [-0.4, 0, -2.3], 0), p(7, "comer", [-0.5, 0, -0.1], 0.3)], POLLO),
      actor("pollo-3", "cria", [p(0, "andar", [0.1, 0, -2.7], 0), p(8, "comer", [0.1, 0, -0.7], 0)], POLLO),
      cosa("hierba", "planta", "hierba", 0.12, fijo([0, 0, 0.36])),
    ],
    momentos: momentos([[0, "Van tras el padre"], [5, "Les enseña a comer"]]),
  },
];

export const CONDUCTAS_SABANA_MAP: readonly Conducta[] = [...FACOQUERO, ...RINOCERONTE, ...AVESTRUZ];
