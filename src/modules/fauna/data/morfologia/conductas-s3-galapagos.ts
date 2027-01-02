import { actor, cosa, fijo, grupo, momentos, p, type Conducta } from "./conductas";
import { real, supuesto } from "./tipos";

/**
 * LAS CONDUCTAS DE LA FAUNA DE GALÁPAGOS DE LA ISLA DE LAS ALTURAS (T81, docs/design/morfologia.md §Conductas):
 * tortuga gigante, iguana terrestre, iguana marina, lagartija de lava, pinzón terrestre mediano, cucuve, piquero de
 * patas azules, fragata magnífica y gavilán de Galápagos. Medidas en largos del adulto de su ficha
 * (`santuario3-galapagos.ts`): tortuga 1,15 m (el caparazón), iguana terrestre 0,5 m, iguana marina 0,3 m y lagartija
 * 0,09 m (cabeza y cuerpo), pinzón 0,13 m, cucuve 0,26 m, piquero 0,81 m, fragata 1 m, gavilán 0,55 m.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const CRIA = (mide: number, nombre: string) => ({ mide, nombre, mideFuente: supuesto("nuestro, de fotos") });

// ── Tortuga gigante (L = 1,15 m) ───────────────────────────────────────────────────────────────────────────────────
const TG = W("Galápagos_tortoise");
const TORTUGA: Conducta[] = [
  {
    id: "pastar", especie: "tortuga", categoria: "alimentacion", nombre: "Pasta en las tierras altas",
    describe: "En la estación seca sube a los pastos húmedos de las tierras altas y pasa el día arrancando hierba y juncias con el pico córneo, paso a paso, muy despacio.",
    fuente: real(`${TG}; Blake et al. 2013, «Seasonal migration of Galápagos tortoises», Journal of Animal Ecology 82: 310–321`), medio: "tierra", duracion: 12,
    reparto: [
      actor("tortuga", "adulto", [p(0, "comer", [0, 0, 0], 0), p(4, "andar", [0, 0, 0.3]), p(6, "comer"), p(10, "calma")]),
      cosa("hierba", "planta", "hierba", 2.5, fijo([0, 0, 0.9])),
    ],
    momentos: momentos([[0, "Pasta hierba y juncias"], [4, "Un paso, muy despacio"], [10, "Descansa"]]),
  },
  {
    id: "alzarse", especie: "tortuga", categoria: "social", tambien: ["reproduccion"], nombre: "Los machos se miden el cuello",
    describe: "Dos machos que se encuentran se plantan cara, se alzan sobre las patas y estiran el cuello hacia arriba con la boca abierta: el que llega más alto gana y el otro se mete en el caparazón y se aparta.",
    fuente: real(`${TG}: «dominance… is determined by who can raise their head the highest»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho-1", "adulto", [p(0, "andar", [0, 0, -1.4], 0), p(3, "erguido", [0, 0, -0.7]), p(5, "amenaza"), p(9, "alerta")]),
      actor("macho-2", "rival", [p(0, "andar", [0, 0, 1.4], PI), p(3, "erguido", [0, 0, 0.7]), p(5, "amenaza"), p(7.5, "quieto"), p(9, "andar", [1.5, 0, 2], 0.6)], { mide: 0.92 }),
    ],
    momentos: momentos([[0, "Dos machos se encuentran"], [3, "Se alzan y estiran el cuello"], [7.5, "Uno no llega tan alto"], [9, "Se aparta"]]),
  },
  {
    id: "nido", especie: "tortuga", categoria: "nido", tambien: ["reproduccion"], nombre: "Cava el nido con las patas de atrás",
    describe: "De junio a diciembre la hembra baja a la zona árida, cava con las patas traseras un hoyo en la tierra seca, lo moja con orina para ablandarlo y pone de 2 a 16 huevos redondos; luego lo tapa con barro y se va.",
    fuente: real(`${TG}: nidos en la tierra seca de las zonas bajas, de junio a diciembre; 2–16 huevos; la hembra ablanda el suelo con orina y tapa el nido`), medio: "tierra", duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "andar", [0, 0, 1.2], PI), p(3, "excavar", [0, 0, 0.35]), p(7, "poner"), p(11, "excavar"), p(13, "andar", [0, 0, 1.4])]),
      cosa("hoyo", "nido", "madriguera", 0.4, fijo([0, 0, -0.2])),
      cosa("huevos", "huevo", "huevos", 0.15, [p(0, "quieto", [0, 0.02, -0.2], 0, { visible: false }), p(8, undefined, undefined, undefined, { visible: true }), p(12, undefined, undefined, undefined, { visible: false })], { nombre: "huevos redondos como bolas de billar" }),
    ],
    momentos: momentos([[0, "Baja a la zona árida"], [3, "Cava con las patas de atrás"], [7, "Pone los huevos"], [11, "Lo tapa y se va"]]),
  },
  {
    id: "eclosion", especie: "tortuga", categoria: "nacimiento", nombre: "Las crías salen solas del nido",
    describe: "A los 85–250 días las crías rompen el cascarón y tardan días en abrirse paso hacia arriba por la tierra; salen solas, de 70–80 g, y desde el primer día se valen por sí mismas.",
    fuente: real(`${TG}: eclosión a los 85–250 días, crías de 70–80 g, sin cuidado de los padres`), medio: "tierra", duracion: 12,
    reparto: [
      cosa("huevos", "huevo", "huevos", 0.15, [p(0, "quieto", [0, 0, 0]), p(3, "abrir")]),
      ...grupo("cria", "cria", 3, (i) => [p(0, "quieto", [0.1 * i - 0.1, 0, 0], i, { visible: false }), p(4 + i, "andar", undefined, undefined, { visible: true }), p(9, undefined, [0.4 * i - 0.4, 0, 0.6])], () => CRIA(0.06, "cría de 70 g")),
    ],
    momentos: momentos([[0, "Meses bajo tierra"], [3, "Rompen el cascarón"], [5, "Salen solas"]]),
  },
  {
    id: "poza", especie: "tortuga", categoria: "sueno", nombre: "Duerme en la poza de barro",
    describe: "En las horas de calor y de noche se hunde en las pozas de barro y agua de lluvia, a veces varias juntas: se refresca, se libra de mosquitos y garrapatas y duerme metida en el caparazón.",
    fuente: real(`${TG}: se revuelcan en pozas y charcas, que las protegen de mosquitos y parásitos`), medio: "tierra", duracion: 12,
    reparto: [
      actor("tortuga", "adulto", [p(0, "andar", [0, 0, 1.2], PI), p(4, "calma", [0, -0.05, 0]), p(6, "dormir")]),
      cosa("poza", "nido", "barro", 2, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Va a la poza"], [4, "Se hunde en el barro"], [6, "Duerme"]]),
  },
  {
    id: "caparazon", especie: "tortuga", categoria: "defensa", nombre: "Se mete en el caparazón",
    describe: "Ante un peligro mete la cabeza y las patas en el caparazón con un siseo, al soltar el aire de los pulmones; de adulta ningún animal nativo puede con ella.",
    fuente: real(`${TG}: se retrae en el caparazón siseando; los adultos no tienen depredadores nativos`), medio: "tierra", duracion: 10,
    reparto: [
      actor("tortuga", "adulto", [p(0, "comer", [0, 0, 0]), p(3, "alerta"), p(4, "dormir"), p(8, "alerta"), p(9, "comer")]),
      actor("gavilan", "depredador", [p(0, "planear", [-2, 2, 1], PI / 2), p(4, "volar", [0.2, 0.9, 0.4]), p(6, "planear", [2, 2, -1])], { especie: "gavilan" }),
    ],
    momentos: momentos([[0, "Pasta tranquila"], [3, "¡Una sombra!"], [4, "Se mete en el caparazón, siseando"], [8, "Sale otra vez"]]),
  },
];

// ── Iguana terrestre (L = 0,5 m) ───────────────────────────────────────────────────────────────────────────────────
const IT = W("Galápagos_land_iguana");
const IGUANA_TERRESTRE: Conducta[] = [
  {
    id: "opuntia", especie: "iguana-terrestre", categoria: "alimentacion", nombre: "Come la Opuntia con espinas y todo",
    describe: "Espera al pie de las Opuntias a que caigan pencas, flores y frutos, y se los come con las espinas: de la Opuntia saca casi toda el agua que bebe en la estación seca.",
    fuente: real(`${IT}: la Opuntia es el 80 % de su dieta; le da el agua`), medio: "tierra", duracion: 12,
    reparto: [
      actor("iguana", "adulto", [p(0, "andar", [0, 0, -1.4], 0), p(3, "comer", [0, 0, -0.2]), p(9, "calma")]),
      cosa("opuntia", "planta", "planta", 8, fijo([0, 0, 1.2]), { nombre: "Opuntia gigante" }),
      cosa("penca", "planta", "fruta", 0.3, fijo([0, 0, 0.35]), { nombre: "una penca caída" }),
    ],
    momentos: momentos([[0, "Al pie de una Opuntia"], [3, "Come una penca caída, con espinas"]]),
  },
  {
    id: "cabeceo", especie: "iguana-terrestre", categoria: "social", tambien: ["reproduccion"], nombre: "Cabecean por el territorio",
    describe: "En el celo los machos defienden un territorio: cabecean arriba y abajo hacia el intruso y, si no se va, se empujan con la cabeza y se muerden hasta que uno huye.",
    fuente: real(`${IT}: los machos cabecean y luchan por los territorios en la época de cría`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "alerta", [0, 0, -0.9], 0), p(2, "amenaza"), p(5, "embestir", [0, 0, -0.45]), p(8, "alerta", [0, 0, -0.7])]),
      actor("intruso", "rival", [p(0, "andar", [0, 0, 1.4], PI), p(2, "amenaza", [0, 0, 0.9]), p(5, "embestir", [0, 0, 0.45]), p(8, "correr", [1.5, 0, 2.2], 0.6)], { mide: 0.9 }),
    ],
    momentos: momentos([[0, "Un intruso en su territorio"], [2, "Cabecean"], [5, "Se empujan con la cabeza"], [8, "El intruso huye"]]),
  },
  {
    id: "madriguera", especie: "iguana-terrestre", categoria: "nido", tambien: ["reproduccion"], nombre: "Pone en una madriguera de ceniza",
    describe: "La hembra cava un túnel en la tierra blanda o la ceniza volcánica, pone de 2 a 25 huevos y lo tapa; algunas suben hasta los cráteres para poner en la ceniza caliente. Lo vigila unos días.",
    fuente: real(`${IT}: 2–25 huevos en madrigueras; en Fernandina suben al cráter a poner`), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "excavar", [0, 0, 0.4], PI), p(5, "poner"), p(8, "excavar"), p(10, "alerta", [0, 0, 0.8])]),
      cosa("madriguera", "nido", "madriguera", 0.6, fijo([0, 0, 0])),
      cosa("huevos", "huevo", "huevos", 0.2, [p(0, "quieto", [0, 0, 0], 0, { visible: false }), p(6, undefined, undefined, undefined, { visible: true }), p(9, undefined, undefined, undefined, { visible: false })]),
    ],
    momentos: momentos([[0, "Cava un túnel"], [5, "Pone los huevos"], [8, "Lo tapa y lo vigila"]]),
  },
  {
    id: "nacen", especie: "iguana-terrestre", categoria: "nacimiento", nombre: "Las crías escarban hacia arriba",
    describe: "A los 3–4 meses las crías rompen el cascarón y escarban hasta la superficie; salen solas y corren a esconderse, porque los gavilanes, las garzas y las culebras las cazan.",
    fuente: real(`${IT}: incubación de 3–4 meses; depredadores de las crías: gavilanes, garzas, culebras`), medio: "tierra", duracion: 10,
    reparto: [
      cosa("huevos", "huevo", "huevos", 0.2, [p(0, "quieto", [0, 0, 0]), p(2, "abrir")]),
      ...grupo("cria", "cria", 2, (i) => [p(0, "quieto", [0.1 * i, 0, 0], 0, { visible: false }), p(3 + i, "andar", undefined, undefined, { visible: true }), p(6, "correr", [1.5 - 3 * i, 0, 1.5])], () => CRIA(0.25, "cría recién nacida")),
    ],
    momentos: momentos([[0, "Bajo la tierra"], [2, "Rompen el cascarón"], [6, "¡A esconderse!"]]),
  },
  {
    id: "sol", especie: "iguana-terrestre", categoria: "sueno", nombre: "Duerme en su madriguera y sale a calentarse",
    describe: "De noche duerme en su madriguera para no perder calor; por la mañana sale despacio, se tumba al sol en una roca hasta calentarse y en las horas de más calor se pone a la sombra.",
    fuente: real(`${IT}: duerme en madrigueras; regula su temperatura al sol y a la sombra`), medio: "roca", duracion: 12,
    reparto: [
      actor("iguana", "adulto", [p(0, "dormir", [0, 0, -0.6], 0), p(4, "andar", [0, 0, 0.5]), p(6, "tumbado"), p(10, "calma")]),
      cosa("madriguera", "nido", "madriguera", 0.6, fijo([0, 0, -0.6])),
      cosa("roca", "nido", "piedra", 1.2, fijo([0, 0, 0.6])),
    ],
    momentos: momentos([[0, "Duerme en su madriguera"], [4, "Sale con el sol"], [6, "Se calienta en una roca"]]),
  },
];

// ── Iguana marina (L = 0,3 m) ──────────────────────────────────────────────────────────────────────────────────────
const IM = W("Marine_iguana");
const IGUANA_MARINA: Conducta[] = [
  {
    id: "bucear", especie: "iguana-marina", categoria: "alimentacion", nombre: "Bucea a pastar algas",
    describe: "Los machos grandes nadan mar adentro ondulando la cola y bucean a arrancar algas del fondo; las hembras y los jóvenes las pastan en las rocas con la marea baja. Luego vuelven a la lava a calentarse.",
    fuente: real(`${IM}: el único lagarto que come en el mar; los grandes bucean, los pequeños pastan en la zona entre mareas; Wikelski y Trillmich 1994, Behaviour 128`), medio: "agua", superficie: 2, duracion: 12,
    reparto: [
      actor("iguana", "adulto", [p(0, "nadar", [0, 1.8, -2], 0), p(3, "nadar", [0, 0.3, -0.3], 0, { pitch: 0.6 }), p(5, "comer", [0, 0.1, 0], 0, { pitch: 0 }), p(10, "nadar", [0, 1.8, 1.5])]),
      cosa("algas", "planta", "planta", 1, fijo([0, 0, 0.5], 0, "ondear"), { nombre: "algas rojas y verdes", color: 0x6a8a3a }),
    ],
    momentos: momentos([[0, "Nada ondulando la cola"], [3, "Bucea"], [5, "Arranca algas del fondo"], [10, "Sube a respirar"]]),
  },
  {
    id: "apinadas", especie: "iguana-marina", categoria: "sueno", tambien: ["social"], nombre: "Duermen apiñadas en la lava",
    describe: "Al caer la tarde se juntan muchas en la lava negra, unas encima de otras, para no perder el calor del día; de día toman el sol pegadas a la roca caliente y estornudan la sal que les sobra por la nariz.",
    fuente: real(`${IM}: se calientan en la lava y duermen en grupos; glándulas de la sal que expulsa estornudando`), medio: "roca", duracion: 12,
    reparto: [
      actor("iguana", "adulto", [p(0, "tumbado", [0, 0, 0], 0), p(4, "escupir"), p(6, "dormir")]),
      ...grupo("otra", "grupo", 3, (i) => [p(0, "tumbado", [0.4 * (i - 1), 0, -0.35 - 0.2 * (i % 2)], 0.3 * i), p(6, "dormir")]),
    ],
    momentos: momentos([[0, "Al sol en la lava negra"], [4, "Estornuda la sal"], [6, "Duermen apiñadas"]]),
  },
  {
    id: "cabeceo", especie: "iguana-marina", categoria: "social", tambien: ["reproduccion"], nombre: "Cabecean por un trozo de lava",
    describe: "En la época de cría los machos defienden un trozo de roca: cabecean, abren la boca y se empujan cabeza contra cabeza durante horas, sin morderse casi nunca, hasta que uno se rinde.",
    fuente: real(`${IM}: los machos cabecean y se empujan con la cabeza; las luchas rara vez hieren`), medio: "roca", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "amenaza", [0, 0, -0.8], 0), p(4, "embestir", [0, 0, -0.45]), p(9, "alerta")]),
      actor("rival", "rival", [p(0, "amenaza", [0, 0, 0.8], PI), p(4, "embestir", [0, 0, 0.45]), p(9, "andar", [1.2, 0, 1.8], 0.6)], { mide: 0.92 }),
    ],
    momentos: momentos([[0, "Cabecean"], [4, "Cabeza contra cabeza"], [9, "Uno se rinde"]]),
  },
  {
    id: "arena", especie: "iguana-marina", categoria: "nido", tambien: ["reproduccion"], nombre: "Pone en la arena de la playa",
    describe: "La hembra cava un túnel en la arena, más allá de donde llega el mar, y pone de 1 a 6 huevos; vigila el nido unos días para que otra hembra no lo deshaga al cavar el suyo.",
    fuente: real(`${IM}: 1–6 huevos en la arena; las hembras guardan el nido unos días`), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "excavar", [0, 0, 0.4], PI), p(5, "poner"), p(8, "alerta", [0, 0, 0.8], PI)]),
      cosa("tunel", "nido", "madriguera", 0.5, fijo([0, 0, 0])),
      cosa("huevos", "huevo", "huevos", 0.25, [p(0, "quieto", [0, 0, 0], 0, { visible: false }), p(6, undefined, undefined, undefined, { visible: true }), p(8, undefined, undefined, undefined, { visible: false })]),
    ],
    momentos: momentos([[0, "Cava en la arena"], [5, "Pone los huevos"], [8, "Vigila el nido"]]),
  },
  {
    id: "nacen", especie: "iguana-marina", categoria: "nacimiento", tambien: ["defensa"], nombre: "Las crías corren a la lava",
    describe: "A los tres meses salen las crías de la arena y corren hacia las rocas; las culebras y los gavilanes las esperan en la playa, y solo las que llegan a esconderse sobreviven.",
    fuente: real(`${IM}: incubación de unos tres meses; depredadores de las crías; BBC Planet Earth II (2016) filmó a las culebras cazándolas`), medio: "tierra", duracion: 10,
    reparto: [
      cosa("huevos", "huevo", "huevos", 0.25, [p(0, "quieto", [0, 0, 0]), p(2, "abrir")]),
      ...grupo("cria", "cria", 2, (i) => [p(0, "quieto", [0, 0, 0], 0, { visible: false }), p(3 + i, "correr", undefined, 0, { visible: true }), p(8, undefined, [1 - 2 * i, 0, 3])], () => CRIA(0.3, "cría")),
    ],
    momentos: momentos([[0, "Bajo la arena"], [2, "Salen del huevo"], [4, "¡Corren a las rocas!"]]),
  },
];

// ── Lagartija de lava (L = 0,09 m) ─────────────────────────────────────────────────────────────────────────────────
const LL = W("Microlophus");
const LAGARTIJA: Conducta[] = [
  {
    id: "flexiones", especie: "lagartija", categoria: "social", nombre: "Hace flexiones en su roca",
    describe: "El macho sube a una roca de su territorio y hace flexiones con las patas delanteras, subiendo y bajando el cuerpo: así avisa a los otros machos; si uno entra, se persiguen.",
    fuente: real(`${LL}: los machos hacen flexiones («push-ups») para defender su territorio`), medio: "roca", duracion: 10,
    reparto: [
      actor("macho", "adulto", [p(0, "erguido", [0, 0.3, 0], 0), p(1, "calma"), p(2, "erguido"), p(3, "calma"), p(6, "correr", [0, 0, 2])]),
      actor("otro", "rival", [p(0, "andar", [0, 0, 3], PI), p(4, "erguido", [0, 0, 2.5]), p(6, "correr", [1.5, 0, 5], 0.5)], { mide: 0.9 }),
      cosa("roca", "nido", "piedra", 3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Flexiones en su roca"], [4, "Otro macho contesta"], [6, "Lo echa"]]),
  },
  {
    id: "caza", especie: "lagartija", categoria: "caza", tambien: ["alimentacion"], nombre: "Salta sobre un insecto",
    describe: "Acecha quieta en una piedra caliente; cuando pasa un insecto corre a rachas, salta y lo atrapa con la boca.",
    fuente: real(`${LL}: insectívora, acecha desde las rocas`), medio: "roca", duracion: 8,
    reparto: [
      actor("lagartija", "adulto", [p(0, "alerta", [0, 0, 0], 0), p(3, "correr", [0, 0, 1.2]), p(4, "saltar", [0, 0, 1.8]), p(5, "comer")]),
      actor("mosca", "presa", [p(0, "volar", [-2, 0.8, 2], PI / 2), p(3, "calma", [0, 0, 1.9]), p(5, "quieto", undefined, undefined, { visible: false })], { especie: "mosca", mide: 0.12 }),
    ],
    momentos: momentos([[0, "Acecha"], [3, "Corre"], [4, "¡Salta!"]]),
  },
  {
    id: "garganta-roja", especie: "lagartija", categoria: "reproduccion", nombre: "La hembra de garganta roja",
    describe: "En la época de cría la hembra luce la garganta y la cara de rojo vivo; el macho la corteja cabeceando y, tras aparearse, ella pone varias puestas de pocos huevos bajo las piedras.",
    fuente: real(`${LL}: las hembras con la garganta roja; dimorfismo; varias puestas al año`), medio: "roca", duracion: 10,
    reparto: [
      actor("macho", "adulto", [p(0, "andar", [0, 0, -1.5], 0), p(3, "erguido", [0, 0, -0.6]), p(6, "calma")]),
      actor("hembra", "pareja", [p(0, "calma", [0, 0, 0.3], PI), p(7, "poner", [0, 0, 0.8])], { mide: 0.75 }),
      cosa("huevos", "huevo", "huevos", 0.3, [p(0, "quieto", [0, 0, 0.8], 0, { visible: false }), p(8, undefined, undefined, undefined, { visible: true })]),
    ],
    momentos: momentos([[0, "La hembra, de garganta roja"], [3, "El macho cabecea"], [7, "Ella pone bajo una piedra"]]),
  },
  {
    id: "esconderse", especie: "lagartija", categoria: "defensa", nombre: "Se esconde del gavilán",
    describe: "Vigila el cielo con un ojo: cuando ve planear al gavilán corre a esconderse en una grieta de la lava o bajo una piedra, y espera quieta hasta que se va.",
    fuente: real(`${W("Galápagos_hawk")}: las lagartijas de lava son su presa principal`), medio: "roca", duracion: 10,
    reparto: [
      actor("lagartija", "adulto", [p(0, "calma", [0, 0, 1.5], PI), p(3, "alerta"), p(4, "correr", [0, 0, 0.1]), p(5, "quieto")]),
      actor("gavilan", "depredador", [p(0, "planear", [-8, 10, 4], PI / 2), p(6, "planear", [8, 12, -2])], { especie: "gavilan" }),
      cosa("piedra", "nido", "piedra", 1.5, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Al sol"], [3, "¡El gavilán!"], [4, "Bajo la piedra"]]),
  },
  {
    id: "noche", especie: "lagartija", categoria: "sueno", nombre: "Duerme bajo una piedra",
    describe: "Al ponerse el sol se mete bajo una piedra o en una grieta de la lava y duerme allí hasta que la mañana la calienta.",
    fuente: real(`${LL}: activas de día; se refugian bajo piedras y grietas`), medio: "roca", duracion: 8,
    reparto: [
      actor("lagartija", "adulto", [p(0, "andar", [0, 0, 1.2], PI), p(3, "dormir", [0, 0, 0])]),
      cosa("piedra", "nido", "piedra", 1.5, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Se pone el sol"], [3, "Duerme"]]),
  },
];

// ── Pinzón terrestre mediano (L = 0,13 m) ──────────────────────────────────────────────────────────────────────────
const PZ = W("Medium_ground_finch");
const PINZON: Conducta[] = [
  {
    id: "abrojo", especie: "pinzon", categoria: "alimentacion", nombre: "Parte el abrojo",
    describe: "Busca por el suelo las semillas que cayeron; con su pico grueso parte el fruto duro del abrojo (Tribulus) que los de pico pequeño no pueden abrir. En la sequía de 1977 en Daphne Major solo sobrevivieron los de pico más grande.",
    fuente: real(`${PZ}; Grant y Grant 2002, «Unpredictable evolution in a 30-year study of Darwin's finches», Science 296: 707–711`), medio: "tierra", duracion: 10,
    reparto: [
      actor("pinzon", "adulto", [p(0, "andar", [0, 0, -1], 0), p(3, "comer", [0, 0, -0.3]), p(8, "alerta")]),
      cosa("abrojo", "planta", "fruta", 0.1, fijo([0, 0, 0.1]), { nombre: "un abrojo", color: 0x8a7a4a }),
    ],
    momentos: momentos([[0, "Busca semillas"], [3, "Parte el abrojo"]]),
  },
  {
    id: "canto", especie: "pinzon", categoria: "social", tambien: ["reproduccion"], nombre: "Canta su canción de padre",
    describe: "El macho canta desde lo alto de un arbusto para defender su territorio y atraer a una hembra; aprende la canción de su padre, y las hembras eligen machos que cantan como el suyo.",
    fuente: real(`${PZ}; Grant y Grant 1996, «Cultural inheritance of song and its role in the evolution of Darwin's finches», Evolution 50: 2471–2487`), medio: "tierra", duracion: 10,
    reparto: [
      actor("macho", "adulto", [p(0, "alerta", [0, 6, 0], 0), p(2, "vibrar"), p(6, "alerta")]),
      actor("hembra", "pareja", [p(0, "volar", [-4, 5, 3], PI / 2), p(4, "calma", [0.8, 6, 0.4])], { mide: 0.95 }),
      cosa("arbusto", "planta", "planta", 6, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Canta desde lo alto"], [4, "Llega una hembra"]]),
  },
  {
    id: "nido", especie: "pinzon", categoria: "nido", tambien: ["reproduccion"], nombre: "Un nido con techo en la Opuntia",
    describe: "Con las lluvias el macho hace varios nidos de hierba con techo y entrada de lado, a menudo entre las espinas de una Opuntia; la hembra elige uno, lo forra y pone de 2 a 5 huevos.",
    fuente: real(`${PZ}: nidos con techo; cría en la estación de lluvias`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "padre", [p(0, "volar", [3, 6, 2], -2), p(3, "calma", [0.6, 5, 0.2]), p(8, "volar", [-3, 7, -2])]),
      actor("hembra", "madre", [p(0, "incubar", [0, 5, 0], 0)], { mide: 0.95 }),
      cosa("nido", "nido", "nido-hierba", 1.2, fijo([0, 4.8, 0])),
      cosa("opuntia", "planta", "planta", 8, fijo([0, 0, -0.5])),
    ],
    momentos: momentos([[0, "Entre las espinas de una Opuntia"], [3, "El macho trae hierba"], [8, "Ella incuba"]]),
  },
  {
    id: "pollos", especie: "pinzon", categoria: "crianza", nombre: "Ceban a los pollos",
    describe: "Los dos padres traen a los pollos semillas ablandadas y orugas, que les dan pico a pico; a las dos semanas los pollos dejan el nido.",
    fuente: real(`${PZ}: los dos padres alimentan a los pollos`), medio: "tierra", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "volar", [2, 5, 2], -2.3), p(3, "comer", [0.4, 4.9, 0.3]), p(6, "volar", [-2, 6, -2])]),
      ...grupo("pollo", "cria", 2, (i) => [p(0, "alerta", [0.2 * i - 0.1, 4.85, 0], 0)], () => CRIA(0.5, "pollo")),
      cosa("nido", "nido", "nido-hierba", 1.2, fijo([0, 4.8, 0])),
    ],
    momentos: momentos([[0, "Llega la madre"], [3, "Les da de comer"]]),
  },
  {
    id: "huida", especie: "pinzon", categoria: "defensa", nombre: "Escapa del gavilán entre las espinas",
    describe: "Cuando planea un gavilán, la bandada da la alarma y vuela a meterse en los arbustos espinosos, donde la rapaz no puede entrar.",
    fuente: real(`${W("Galápagos_hawk")}: caza pinzones y otras aves pequeñas`), medio: "tierra", duracion: 8,
    reparto: [
      actor("pinzon", "adulto", [p(0, "comer", [0, 0, 2], 0), p(2, "alerta"), p(3, "volar", [0, 2, 0.2]), p(5, "calma", [0, 2.5, 0])]),
      actor("gavilan", "depredador", [p(0, "planear", [-6, 8, 4], PI / 2), p(5, "planear", [6, 9, -2])], { especie: "gavilan" }),
      cosa("arbusto", "planta", "planta", 5, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Come en el suelo"], [2, "¡El gavilán!"], [3, "Al arbusto espinoso"]]),
  },
];

// ── Cucuve (L = 0,26 m) ────────────────────────────────────────────────────────────────────────────────────────────
const MO = W("Galápagos_mockingbird");
const CUCUVE: Conducta[] = [
  {
    id: "insectos", especie: "cucuve", categoria: "caza", tambien: ["alimentacion"], nombre: "Corre tras los insectos",
    describe: "Corre por el suelo con la cola alzada, vuelve la hojarasca con el pico y atrapa insectos y arañas; casi no vuela si puede correr.",
    fuente: real(`${MO}: busca artrópodos por el suelo`), medio: "hojarasca", duracion: 8,
    reparto: [
      actor("cucuve", "adulto", [p(0, "correr", [0, 0, -2], 0), p(3, "comer", [0, 0, -0.2]), p(6, "alerta")]),
      actor("mosca", "presa", [p(0, "calma", [0, 0, 0.1], 0), p(3.5, "quieto", undefined, undefined, { visible: false })], { especie: "mosca", mide: 0.06 }),
    ],
    momentos: momentos([[0, "Corre por el suelo"], [3, "¡Lo atrapa!"]]),
  },
  {
    id: "opuntia", especie: "cucuve", categoria: "alimentacion", nombre: "Bebe el néctar de la Opuntia",
    describe: "En la estación seca sube a las flores amarillas de la Opuntia a beber el néctar y comer el polen, y picotea sus frutos maduros: así la poliniza y reparte sus semillas.",
    fuente: real(`${MO}: come flores, néctar y frutos de Opuntia`), medio: "flores", duracion: 10,
    reparto: [
      actor("cucuve", "adulto", [p(0, "volar", [2, 3, 2], -2), p(3, "comer", [0.2, 3.2, 0.2]), p(8, "alerta")]),
      cosa("flor", "planta", "flor", 0.5, fijo([0, 3, 0])),
      cosa("opuntia", "planta", "planta", 4, fijo([0, 0, -0.4])),
    ],
    momentos: momentos([[0, "Vuela a una Opuntia"], [3, "Bebe el néctar de la flor"]]),
  },
  {
    id: "ayudantes", especie: "cucuve", categoria: "crianza", tambien: ["social"], nombre: "Los hermanos ayudan a criar",
    describe: "Vive en grupos familiares: los jóvenes de otros años se quedan con sus padres y les ayudan a cebar a los pollos nuevos y a defender el territorio.",
    fuente: real(`${MO}: cría cooperativa; Curry y Grant 1990, «Galápagos mockingbirds: territorial cooperative breeding in a climatically variable environment», en Cooperative Breeding in Birds (Cambridge)`), medio: "tierra", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "volar", [2, 3, 2], -2), p(3, "comer", [0.3, 2, 0.2]), p(6, "volar", [-2, 3, -1])]),
      ...grupo("ayudante", "grupo", 2, (i) => [p(0, "andar", [-1 + 2 * i, 0, 1.5], PI), p(5, "volar", [0.4 - 0.8 * i, 2, 0.4]), p(7, "comer")]),
      actor("pollo", "cria", [p(0, "alerta", [0, 1.9, 0], 0)], CRIA(0.5, "pollo")),
      cosa("nido", "nido", "nido-palos", 0.8, fijo([0, 1.8, 0])),
    ],
    momentos: momentos([[0, "La madre trae comida"], [5, "Los hermanos mayores, también"]]),
  },
  {
    id: "nido", especie: "cucuve", categoria: "nido", tambien: ["reproduccion"], nombre: "Su nido de ramitas en un arbusto",
    describe: "Con las primeras lluvias hace en un arbusto o una Opuntia un nido de ramitas forrado de hierba, y la hembra pone de 2 a 5 huevos verdosos con manchas.",
    fuente: real(`${MO}: cría tras las lluvias; 2–5 huevos`), medio: "tierra", duracion: 10,
    reparto: [
      actor("hembra", "madre", [p(0, "incubar", [0, 2, 0], 0), p(6, "acicalar"), p(8, "incubar")]),
      actor("macho", "padre", [p(0, "volar", [2, 3, 2], -2), p(4, "alerta", [0.6, 2.3, 0])], { mide: 1.05 }),
      cosa("nido", "nido", "nido-palos", 0.8, fijo([0, 1.8, 0])),
      cosa("huevos", "huevo", "huevos", 0.15, fijo([0, 1.85, 0])),
    ],
    momentos: momentos([[0, "Incuba en el arbusto"], [4, "El macho vigila"]]),
  },
  {
    id: "curioso", especie: "cucuve", categoria: "social", nombre: "Se acerca a la gente",
    describe: "No le tiene miedo a la gente: el grupo se acerca corriendo a los visitantes, les picotea los cordones y busca agua dulce. Darwin vio que eran distintos en cada isla.",
    fuente: real(`${MO}; ${W("Galápagos_mockingbird")} (Darwin, 1835, notó cucuves distintos en cada isla)`), medio: "tierra", duracion: 8,
    reparto: [
      actor("cucuve", "adulto", [p(0, "correr", [0, 0, -3], 0), p(3, "alerta", [0, 0, -0.5]), p(5, "comer")]),
      ...grupo("otro", "grupo", 2, (i) => [p(0, "correr", [-2 + 4 * i, 0, -3.5], 0.3 - 0.6 * i), p(4, "alerta", [-0.6 + 1.2 * i, 0, -0.9])]),
    ],
    momentos: momentos([[0, "Llegan corriendo"], [3, "Curiosean"]]),
  },
];

// ── Piquero de patas azules (L = 0,81 m) ───────────────────────────────────────────────────────────────────────────
const PI_ = W("Blue-footed_booby");
const PIQUERO: Conducta[] = [
  {
    id: "picado", especie: "piquero", categoria: "caza", tambien: ["alimentacion"], nombre: "Se zambulle en picado",
    describe: "Vuela sobre el mar buscando un banco de peces; al verlo pliega las alas y se lanza en picado desde 10–30 m, entra en el agua como una flecha y traga los peces debajo.",
    fuente: real(`${PI_}: pesca zambulléndose en picado`), medio: "agua", superficie: 0, duracion: 10,
    reparto: [
      actor("piquero", "adulto", [p(0, "planear", [-4, 12, 0], PI / 2), p(4, "volar", [0, 6, 0], PI / 2, { pitch: 1.3 }), p(6, "nadar", [0, -1.5, 0], PI / 2, { pitch: 0.5 }), p(8, "nadar", [0, 0.1, 0.5], 0, { pitch: 0 })]),
      cosa("peces", "presa", "banco-peces", 1.2, fijo([0, -1.6, 0], 0, "nadar"), { nombre: "un banco de sardinas" }),
    ],
    momentos: momentos([[0, "Busca un banco de peces"], [4, "¡En picado!"], [6, "Bajo el agua"]]),
  },
  {
    id: "patas-azules", especie: "piquero", categoria: "social", tambien: ["reproduccion"], nombre: "Enseña las patas azules",
    describe: "El macho corteja a la hembra levantando despacio una pata azul y luego la otra, y apunta al cielo con el pico y las alas abiertas silbando; cuanto más azules las patas, mejor comido está.",
    fuente: real(`${PI_}: «parading», «sky-pointing»; Velando et al. 2006, «Pair bond and the colour of feet in the blue-footed booby», Behavioral Ecology 17`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "andar", [0, 0, -0.8], 0), p(2, "danzar"), p(6, "erguido"), p(9, "danzar")]),
      actor("hembra", "pareja", [p(0, "alerta", [0, 0, 0.6], PI), p(6, "erguido"), p(9, "calma")], { mide: 1.1 }),
    ],
    momentos: momentos([[0, "La cortejo"], [2, "Levanta una pata azul y la otra"], [6, "Apuntan al cielo"]]),
  },
  {
    id: "anillo", especie: "piquero", categoria: "nido", tambien: ["reproduccion"], nombre: "Un nido sin nido en el suelo",
    describe: "No construye nido: pone de 1 a 3 huevos en el suelo de la costa, en el centro de un anillo de guano blanco que la pareja va dejando alrededor, y los incuba con las patas, que se calientan con la sangre.",
    fuente: real(`${PI_}: nidos en el suelo rodeados de guano; incuba con las patas`), medio: "tierra", duracion: 10,
    reparto: [
      actor("hembra", "madre", [p(0, "incubar", [0, 0, 0], 0), p(6, "acicalar"), p(8, "incubar")]),
      actor("macho", "padre", [p(0, "andar", [1.4, 0, 0.6], -2), p(4, "alerta", [0.9, 0, 0.3])], { mide: 0.9 }),
      cosa("anillo", "nido", "nido-piedras", 1.6, fijo([0, 0, 0]), { nombre: "anillo de guano", color: 0xeeeae0 }),
      cosa("huevos", "huevo", "huevos", 0.12, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Incuba en el suelo"], [4, "El macho guarda el anillo"]]),
  },
  {
    id: "pollos", especie: "piquero", categoria: "crianza", nombre: "Regurgita peces al pollo",
    describe: "Los padres vuelven del mar y regurgitan peces medio digeridos en la boca del pollo, una bola de plumón blanco; si falta comida, solo sale adelante el mayor.",
    fuente: real(`${PI_}: los dos padres ceban a los pollos; en los años malos solo sobrevive el mayor`), medio: "tierra", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "volar", [3, 3, 3], -2.4), p(3, "comer", [0.4, 0, 0.3]), p(8, "calma")], { mide: 1.1 }),
      actor("pollo", "cria", [p(0, "alerta", [0, 0, 0], 0), p(3, "comer"), p(7, "calma")], CRIA(0.45, "pollo de plumón blanco")),
    ],
    momentos: momentos([[0, "Vuelve del mar"], [3, "Le da los peces"]]),
  },
  {
    id: "colonia", especie: "piquero", categoria: "sueno", nombre: "Duerme en la colonia",
    describe: "De noche la colonia duerme en el suelo de la costa, cada pareja en su sitio, con la cabeza metida en las plumas de la espalda.",
    fuente: real(`${PI_}: anida en colonias en la costa`), medio: "tierra", duracion: 8,
    reparto: [
      actor("piquero", "adulto", [p(0, "calma", [0, 0, 0], 0), p(3, "dormir")]),
      ...grupo("vecino", "grupo", 2, (i) => [p(0, "dormir", [-2 + 4 * i, 0, -1.5], 0.4)]),
    ],
    momentos: momentos([[0, "Cae la noche"], [3, "Duerme"]]),
  },
];

// ── Fragata magnífica (L = 1 m) ────────────────────────────────────────────────────────────────────────────────────
const FR = W("Magnificent_frigatebird");
const FRAGATA: Conducta[] = [
  {
    id: "saco-rojo", especie: "fragata", categoria: "social", tambien: ["reproduccion"], nombre: "Infla el saco rojo",
    describe: "En la colonia los machos inflan el saco rojo de la garganta como un globo, echan la cabeza atrás, abren las alas temblando y tamborilean con el pico cuando pasa una hembra por encima.",
    fuente: real(`${FR}: el macho infla el saco gular rojo en el cortejo`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "calma", [0, 1.5, 0], 0), p(2, "erguido"), p(4, "vibrar"), p(9, "erguido")]),
      actor("hembra", "pareja", [p(0, "planear", [-4, 5, 2], PI / 2), p(6, "volar", [0.8, 1.8, 0.4]), p(8, "calma", [0.8, 1.5, 0.3])], { mide: 1.1 }),
      cosa("manglar", "planta", "arbol", 2, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "En el manglar"], [2, "Infla el saco rojo"], [6, "Baja una hembra"]]),
  },
  {
    id: "robo", especie: "fragata", categoria: "caza", tambien: ["alimentacion"], nombre: "Roba el pescado al piquero",
    describe: "Persigue en el aire a un piquero que vuelve con el buche lleno, lo acosa y hasta le tira de la cola hasta que suelta el pescado, y lo coge al vuelo antes de que caiga al agua.",
    fuente: real(`${FR}: cleptoparasitismo, persigue a otras aves hasta que sueltan la comida`), medio: "agua", superficie: 0, duracion: 10,
    reparto: [
      actor("fragata", "adulto", [p(0, "planear", [-4, 8, 0], PI / 2), p(3, "volar", [-1, 6, 0]), p(6, "volar", [0.5, 4.5, 0]), p(8, "planear", [3, 6, 0])]),
      actor("piquero", "presa", [p(0, "volar", [-1, 6, 0], PI / 2), p(5, "volar", [1.5, 5, 0]), p(8, "volar", [4, 3, 0])], { especie: "piquero" }),
      cosa("pez", "presa", "pez", 0.25, [p(0, "quieto", [0, 5.5, 0], 0, { visible: false }), p(5.5, undefined, [1, 5, 0], 0, { visible: true }), p(6.5, undefined, [0.5, 4.5, 0], 0, { visible: false })]),
    ],
    momentos: momentos([[0, "Ve un piquero cargado"], [3, "Lo acosa"], [5.5, "Suelta el pez"], [6.5, "¡Lo coge al vuelo!"]]),
  },
  {
    id: "nido", especie: "fragata", categoria: "nido", tambien: ["reproduccion"], nombre: "Un nido de palos en el manglar",
    describe: "La pareja hace en lo alto de un manglar o un arbusto un nido frágil de palos, que el macho roba a menudo de otros nidos, y la hembra pone un solo huevo blanco.",
    fuente: real(`${FR}: nido de palos en manglares y arbustos; un huevo`), medio: "tierra", duracion: 10,
    reparto: [
      actor("hembra", "madre", [p(0, "incubar", [0, 2, 0], 0)], { mide: 1.1 }),
      actor("macho", "padre", [p(0, "planear", [-4, 5, 2], PI / 2), p(4, "volar", [0.6, 2.3, 0.2]), p(6, "calma")]),
      cosa("nido", "nido", "nido-palos", 0.8, fijo([0, 1.9, 0])),
      cosa("huevo", "huevo", "huevo", 0.08, fijo([0, 1.95, 0])),
      cosa("manglar", "planta", "arbol", 2, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Incuba un solo huevo"], [4, "El macho trae un palo"]]),
  },
  {
    id: "un-ano", especie: "fragata", categoria: "crianza", nombre: "La madre lo ceba un año entero",
    describe: "El pollo vuela a los cinco o seis meses, pero la madre sigue cebándolo hasta un año más; por eso solo crían cada dos años, la crianza más larga de todas las aves.",
    fuente: real(`${FR}: la madre alimenta al joven hasta 12 meses después de que vuele; crían cada dos años`), medio: "tierra", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "planear", [-4, 5, 2], PI / 2), p(4, "volar", [0.5, 2.2, 0.3]), p(5, "comer")], { mide: 1.1 }),
      actor("joven", "cria", [p(0, "alerta", [0, 2, 0], 0), p(5, "comer")], CRIA(0.85, "pollo de cabeza blanca")),
      cosa("manglar", "planta", "arbol", 2, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "El pollo ya vuela"], [4, "Pero la madre lo sigue cebando"]]),
  },
  {
    id: "dormir-volando", especie: "fragata", categoria: "sueno", nombre: "Duerme planeando",
    describe: "En sus viajes sobre el mar, que duran semanas sin posarse, duerme en el aire a ratos de segundos, a veces con medio cerebro y un ojo abierto, mientras sube en espiral en las corrientes.",
    fuente: real(`Rattenborg et al. 2016, «Evidence that birds sleep in mid-flight», Nature Communications 7: 12468 (fragatas de Galápagos)`), medio: "agua", superficie: 0, duracion: 10,
    reparto: [
      actor("fragata", "adulto", [p(0, "planear", [-3, 10, 0], PI / 2), p(3, "dormir", [0, 11, 0]), p(7, "planear", [3, 12, 0])]),
    ],
    momentos: momentos([[0, "Semanas sobre el mar"], [3, "Duerme planeando"]]),
  },
];

// ── Gavilán de Galápagos (L = 0,55 m) ──────────────────────────────────────────────────────────────────────────────
const GV = W("Galápagos_hawk");
const GAVILAN: Conducta[] = [
  {
    id: "lagartija", especie: "gavilan", categoria: "caza", tambien: ["alimentacion"], nombre: "Cae sobre una lagartija de lava",
    describe: "Espera en una percha alta o planea despacio sobre la lava; cuando ve una lagartija se deja caer sobre ella con las garras abiertas.",
    fuente: real(`${GV}: las lagartijas de lava son una presa principal; caza desde una percha`), medio: "roca", duracion: 10,
    reparto: [
      actor("gavilan", "adulto", [p(0, "alerta", [-2, 2, 0], PI / 2), p(3, "volar", [-0.5, 0.8, 0]), p(5, "comer", [0, 0, 0])]),
      actor("lagartija", "presa", [p(0, "calma", [0, 0, 0], 0), p(5, "quieto", undefined, undefined, { roll: 1.4 })], { especie: "lagartija" }),
      cosa("percha", "nido", "piedra", 2, fijo([-2, 0, 0])),
    ],
    momentos: momentos([[0, "Otea desde una roca"], [3, "Se deja caer"], [5, "La atrapa"]]),
  },
  {
    id: "crias", especie: "gavilan", categoria: "alimentacion", nombre: "Espera a las crías de tortuga",
    describe: "Es el único depredador nativo de las crías de tortuga gigante y caza también las de las iguanas cuando salen del nido; además come saltamontes, ciempiés y carroña.",
    fuente: real(`${W("Galápagos_tortoise")}: el gavilán, único depredador nativo de las crías; ${GV}`), medio: "tierra", duracion: 10,
    reparto: [
      actor("gavilan", "adulto", [p(0, "planear", [-3, 4, 1], PI / 2), p(4, "volar", [-0.3, 0.6, 0]), p(6, "comer", [0, 0, 0])]),
      actor("cria", "presa", [p(0, "andar", [0.3, 0, -0.3], 0), p(6, "quieto")], { especie: "tortuga", mide: 0.12, nombre: "cría de tortuga" }),
    ],
    momentos: momentos([[0, "Planea sobre el nido"], [4, "Una cría recién salida"]]),
  },
  {
    id: "poliandria", especie: "gavilan", categoria: "social", tambien: ["reproduccion"], nombre: "Una hembra y varios machos",
    describe: "En muchas islas una hembra se empareja con dos a ocho machos a la vez; todos defienden el territorio juntos y se turnan para incubar y cebar a los pollos (poliandria cooperativa).",
    fuente: real(`${GV}; Faaborg et al. 1995, «Confirmation of cooperative polyandry in the Galápagos hawk», The Condor 97: 736–741`), medio: "roca", duracion: 10,
    reparto: [
      actor("hembra", "adulto", [p(0, "calma", [0, 1.5, 0], 0), p(6, "alerta")]),
      ...grupo("macho", "grupo", 3, (i) => [p(0, "planear", [-4 + 4 * i, 5, 3], PI / 2), p(4, "volar", [-1.2 + 1.2 * i, 1.6, 0.8]), p(6, "calma")], () => ({ mide: 0.85 })),
      cosa("risco", "nido", "risco", 1.5, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "La hembra en el risco"], [4, "Llegan sus machos"], [6, "Defienden juntos el territorio"]]),
  },
  {
    id: "nido", especie: "gavilan", categoria: "nido", tambien: ["reproduccion"], nombre: "Un nido de palos que crece cada año",
    describe: "El grupo hace en un árbol bajo o un saliente de lava un nido de palos que reutiliza y agranda año tras año; la hembra pone de 1 a 3 huevos y los incuba unos 37 días.",
    fuente: real(`${GV}: nidos de palos reutilizados; 1–3 huevos, ~37 días`), medio: "roca", duracion: 10,
    reparto: [
      actor("hembra", "madre", [p(0, "incubar", [0, 1.5, 0], 0), p(6, "acicalar"), p(8, "incubar")]),
      actor("macho", "padre", [p(0, "planear", [-4, 5, 2], PI / 2), p(4, "volar", [0.6, 1.8, 0.2]), p(6, "calma")], { mide: 0.85 }),
      cosa("nido", "nido", "nido-palos", 1, fijo([0, 1.4, 0])),
      cosa("huevos", "huevo", "huevos", 0.15, fijo([0, 1.45, 0])),
      cosa("risco", "nido", "risco", 1.4, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Incuba en el nido de siempre"], [4, "Un macho trae un palo"]]),
  },
  {
    id: "pollo", especie: "gavilan", categoria: "crianza", nombre: "Todos ceban al pollo",
    describe: "Los machos del grupo y la hembra traen presas al nido y la hembra se las da en trocitos al pollo; vuela a los 50–60 días y se queda en el territorio unos meses más.",
    fuente: real(`${GV}: todos los machos del grupo alimentan a los pollos; vuelan a los 50–60 días`), medio: "roca", duracion: 10,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0.3, 1.5, 0], 0), p(4, "comer")]),
      actor("macho", "padre", [p(0, "planear", [-4, 5, 2], PI / 2), p(3, "volar", [-0.4, 1.6, 0.2]), p(5, "calma")], { mide: 0.85 }),
      actor("pollo", "cria", [p(0, "alerta", [0, 1.45, 0], 0), p(4, "comer")], CRIA(0.45, "pollo")),
      cosa("nido", "nido", "nido-palos", 1, fijo([0, 1.4, 0])),
    ],
    momentos: momentos([[0, "El pollo espera"], [3, "Un macho trae una lagartija"], [4, "La madre se la da a trocitos"]]),
  },
];

/** Las conductas de la fauna de Galápagos de fuera del santuario 3 (T81). */
export const CONDUCTAS_S3_GALAPAGOS: readonly Conducta[] = [...TORTUGA, ...IGUANA_TERRESTRE, ...IGUANA_MARINA, ...LAGARTIJA, ...PINZON, ...CUCUVE, ...PIQUERO, ...FRAGATA, ...GAVILAN];
