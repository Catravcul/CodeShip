import { actor, cosa, fijo, grupo, momentos, p, type Actor, type Conducta } from "./conductas";
import { real, supuesto } from "./tipos";

/**
 * SM4b, segunda tanda: LAS CONDUCTAS DEL LEOPARDO AFRICANO, EL LICAÓN Y EL BABUINO OLIVA (sabana-map-2.ts; reglas.md
 * §1.8: cinco o más de cuatro categorías o más, cada una con su fuente). Medidas en largos del adulto de la especie
 * (el L de su ficha). Las citas, leídas en las dos fuentes: Wikipedia (por secciones) y Animal Diversity Web.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const ADW = (pg: string): string => `Animal Diversity Web, https://animaldiversity.org/accounts/${pg}/`;
const PI = Math.PI;

// ── Leopardo africano ───────────────────────────────────────────────────────────────────────────────────────────────
const LEO_W = W("Leopard");
const LEO_A = ADW("Panthera_pardus");
/** La acacia de la escena (4,5 largos de alto) y su rama gruesa: sale hacia +x a media altura. */
const ACACIA = 4.5;
const RAMA = 0.53 * ACACIA;
/** Lo que sube el leopardo al tenderse de lado en la rama: tumbado, su costado baja eso de donde pisaba (L). */
const TENDIDO = 0.11;
const acacia = (): Actor => cosa("acacia", "planta", "acacia", ACACIA, fijo([0, 0, 0]));
const CACHORRO = { mide: 0.3, nombre: "cachorro de dos meses", mideFuente: supuesto("nuestro, de fotos de cachorros junto a su madre: las fuentes dan su edad (salen de la guarida a las 6–8 semanas), no su tamaño") };
const LEOPARDO: Conducta[] = [
  {
    id: "acecho", especie: "leopardo-africano", categoria: "caza", nombre: "Acecha y salta",
    describe: "Activo sobre todo de noche. Se acerca agachado hasta quedar a unos cinco metros de su presa; entonces salta sobre ella y la mata de un mordisco en la garganta o en la nuca.",
    fuente: real(`${LEO_W}: «tries to approach as closely as possible, typically within 5 m of the target» y «Leopards are mainly active from dusk till dawn»; ${LEO_A}: «getting as close as 3 to 10 m to prey before pouncing»; ${W("Leopard_attack")}: «leopards typically bite their prey's throat or the nape of the neck»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("leopardo", "adulto", [p(0, "andar", [0, 0, -7], 0), p(6, "alerta", [0, 0, -3.6], 0), p(7.2, "abalanzarse", [0, 0, -3.6]), p(8.2, "morder", [0.1, 0, -0.35], 0)]),
      actor("gacela", "presa", [p(0, "comer", [0.1, 0, 0.3], 1.2), p(7.2, "alerta"), p(8.2, "tumbado")], { especie: "gacela-thomson" }),
      cosa("hierba", "planta", "hierba", 0.5, fijo([-0.5, 0, -3])),
    ],
    momentos: momentos([[0, "Se acerca agachado"], [6, "A cinco metros"], [7.2, "Salta"], [8.2, "Un mordisco en la garganta"]]),
  },
  {
    id: "al-arbol", especie: "leopardo-africano", categoria: "alimentacion", nombre: "Sube la presa a un árbol",
    describe: "Lleva lo que caza hasta un árbol y lo sube a una rama: allí come sin que se lo quiten los leones ni las hienas. Puede con presas más pesadas que él: se ha visto a uno subir una cría de jirafa de casi 125 kg a 5,7 m.",
    fuente: real(`${LEO_W}: «this behaviour allows the leopard to store its prey away from rivals», «haul a young giraffe weighing nearly 125 kg up 5.7 m into a tree» y «To counter this, leopards store their kills in the trees and out of reach»; ${LEO_A}: «carry the carcass to a secluded feeding location, typically in a nearby tree»`), medio: "tierra", duracion: 14,
    reparto: [
      acacia(),
      actor("leopardo", "adulto", [p(0, "andar", [-2.6, 0, 0.45], PI / 2), p(3.5, "andar", [-0.45, 0, 0.3], PI / 2, { pitch: 0 }), p(4.2, "andar", [-0.4, 0.5, 0.2], PI / 2, { pitch: -1.25 }), p(6.5, "andar", [-0.2, RAMA - 0.1, 0.1], PI / 2, { pitch: -1.25 }), p(7.5, "andar", [0.6, RAMA, 0], PI / 2, { pitch: 0 }), p(9, "comer", [1.1, RAMA, 0], PI / 2)]),
      cosa("presa", "presa", "carcasa", 0.6, [p(0, "quieto", [-1.75, 0, 0.45], PI / 2), p(3.5, undefined, [0.35, 0, 0.3]), p(4.2, undefined, [0.05, 1.1, 0.2]), p(6.5, undefined, [0.35, RAMA + 0.15, 0.1]), p(7.5, undefined, [1.45, RAMA, 0]), p(9, undefined, [1.9, RAMA, 0])], { nombre: "una gacela" }),
      actor("hiena", "otra-especie", [p(0, "andar", [-4.5, 0, 3.5], 2.2), p(7, "alerta", [0.6, 0, 1.8], PI), p(12, "andar", [0.6, 0, 1.8]), p(14, undefined, [2.2, 0, 3.2], 0.8)], { especie: "hiena-manchada" }),
    ],
    momentos: momentos([[0, "Con la presa en la boca"], [4.2, "Tronco arriba"], [7.5, "En la rama"], [9, "Come sin que nadie se lo quite"]]),
  },
  {
    id: "siesta", especie: "leopardo-africano", categoria: "sueno", nombre: "Pasa el día en una rama",
    describe: "Activo del anochecer al alba, descansa casi todo el día: en un matorral, entre las rocas o tendido en la rama de un árbol.",
    fuente: real(`${LEO_W}: «will rest for most of the day», «in thickets, among rocks or over tree branches» y «Leopards are mainly active from dusk till dawn»`), medio: "tierra", duracion: 12,
    reparto: [acacia(), actor("leopardo", "adulto", [p(0, "calma", [1.3, RAMA, 0], PI / 2), p(2.3, undefined, [1.3, RAMA, 0]), p(2.5, "tumbado", [1.3, RAMA + TENDIDO, 0])])],
    momentos: momentos([[0, "De día, en su rama"], [2.5, "Se tiende, las patas colgando"]]),
  },
  {
    id: "marcas", especie: "leopardo-africano", categoria: "social", nombre: "Marca su territorio",
    describe: "Vive solo fuera del celo, cada uno en su territorio (el del macho, de unos 35 km²). Lo señala con orina, heces y arañazos.",
    fuente: real(`${LEO_A}: «They mark their territory with urine, feces, and claw marks» y «with a home range of about 35 km^2»; ${LEO_W}: «It is a solitary animal outside the mating season»`), medio: "tierra", duracion: 14,
    reparto: [
      acacia(),
      actor("dueno", "adulto", [p(0, "andar", [-2.2, 0, 1.2], 2.1), p(3, "erguido", [-0.33, 0, 0.05], PI / 2), p(6, "andar", [-0.33, 0, 0.05]), p(9, undefined, [1.5, 0, 4.5], 0.3)]),
      actor("otro", "rival", [p(0, "andar", [-6, 0, -3], 0.9, { visible: false }), p(8, "andar", [-4, 0, -1.6], 1.1, { visible: true }), p(11, "alerta", [-0.8, 0, 0.1], 1.2), p(12.5, "andar", [-0.8, 0, 0.1]), p(14, undefined, [-2.5, 0, -1.8], -2.2)]),
    ],
    momentos: momentos([[0, "Solo, en su territorio"], [3, "Araña el tronco"], [11, "Otro leopardo da con la marca"]]),
  },
  {
    id: "cachorros", especie: "leopardo-africano", categoria: "crianza", nombre: "Los cachorros, escondidos",
    describe: "La hembra pare de dos a cuatro cachorros en una cueva, entre bloques de roca, en un tronco hueco o un matorral, y los deja allí escondidos cuando sale. Maman hasta los tres meses; desde entonces la siguen en sus cacerías.",
    fuente: real(`${LEO_W}: «Females give birth in a cave, crevice among boulders, hollow tree or thicket» y «Around three months of age, the young begin to follow the mother on hunts»; ${LEO_A}: «Mothers leave their cubs in the protection of dense bush» y «Cubs are completely weaned by 3 months old»`), medio: "tierra", duracion: 14,
    reparto: [
      cosa("cueva", "nido", "cueva", 1.7, fijo([0, 0, -0.5])),
      actor("madre", "madre", [p(0, "andar", [3.2, 0, 3], -2.3), p(5, "tumbado", [0.25, 0, 0.35], PI / 2)]),
      ...grupo("cachorro", "cria", 2, (i) => [p(0, "calma", [-0.25 + i * 0.3, 0, -0.55], 0.4), p(4.5, "andar", [-0.25 + i * 0.3, 0, -0.55]), p(7, "mamar", [-0.1 + i * 0.3, 0, 0.62], PI)], () => CACHORRO),
    ],
    momentos: momentos([[0, "Escondidos en la cueva"], [5, "Vuelve la madre"], [7, "Maman hasta los tres meses"]]),
  },
  {
    id: "se-aparta", especie: "leopardo-africano", categoria: "defensa", nombre: "Se aparta de los leones",
    describe: "Los leones, las hienas manchadas y los licaones matan a sus cachorros y pueden matar a un adulto. No les planta cara: se aparta, y caza a otras horas que ellos.",
    fuente: real(`${LEO_A}: «prey upon leopard cubs and are capable of killing adult leopards» y «To avoid attacks from potential predators, leopards tend to hunt at different times of the day»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("leopardo", "adulto", [p(0, "calma", [0, 0, 0], PI), p(2.5, "alerta"), p(5, "andar", [0, 0, 0], PI), p(8, "correr", [2.6, 0, 2.4], 0.8), p(12, undefined, [6, 0, 8], 0.5)]),
      actor("leona", "depredador", [p(0, "andar", [-1.5, 0, -8], 0.1), p(9, "alerta", [-0.3, 0, -0.8], 0.3)], { especie: "leon" }),
    ],
    momentos: momentos([[0, "Una leona"], [2.5, "La ve venir"], [5, "Se aparta sin plantar cara"]]),
  },
];

// ── Licaón ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const LIC_W = W("African_wild_dog");
const LIC_A = ADW("Lycaon_pictus");
const CRIA_LIC = { mide: 0.42, nombre: "cachorro de dos meses", mideFuente: supuesto("nuestro, de fotos de cachorros junto a los adultos: las fuentes dan su edad (salen a las tres semanas; dejan la madriguera a las 8–10), no su tamaño") };
const madriguera = (): Actor => cosa("madriguera", "nido", "madriguera", 1.5, fijo([0, 0, -0.9]), { nombre: "una madriguera de cerdo hormiguero" });
const LICAON: Conducta[] = [
  {
    id: "asamblea", especie: "licaon", categoria: "social", nombre: "Votan a estornudos",
    describe: "Antes de salir a cazar la jauría se reúne y se alborota. Cuantos más perros estornudan, más probable es que salgan: si empieza uno de los dominantes bastan unos tres estornudos; si empieza otro, hacen falta unos diez.",
    fuente: real(`${LIC_W}: «'rallying' before setting out to hunt», «departure becomes more likely when more individual dogs 'sneeze'», «If a dominant dog initiates, around three sneezes guarantee departure» y «if enough others also sneeze (about 10), then the group will go hunting»`), medio: "tierra", duracion: 14,
    reparto: [
      actor("dominante", "adulto", [p(0, "tumbado", [0, 0, 0], 0.3), p(2, "alerta", [0, 0, 0]), p(4, "andar", [0.3, 0, 0.5], 1), p(6, "alerta", [0.1, 0, 0.9], 0), p(9, "correr", [0.1, 0, 0.9]), p(14, undefined, [1, 0, 9], 0.1)]),
      ...grupo("perro", "grupo", 4, (i) => {
        const a = (i / 4) * PI * 2 + 0.6;
        return [p(0, "tumbado", [Math.cos(a) * 1.6, 0, Math.sin(a) * 1.3], a + PI), p(3 + i * 0.6, "alerta"), p(5 + i * 0.4, "andar", [Math.cos(a) * 1.6, 0, Math.sin(a) * 1.3]), p(8, "alerta", [Math.cos(a) * 0.9, 0, 0.6 + Math.sin(a) * 0.7], -a), p(9.3 + i * 0.2, "correr", [Math.cos(a) * 0.9, 0, 0.6 + Math.sin(a) * 0.7]), p(14, undefined, [1 + Math.cos(a) * 1.4, 0, 8 + Math.sin(a)], 0.1)];
      }),
    ],
    momentos: momentos([[0, "La jauría descansa"], [2, "Un dominante se levanta y estornuda"], [5, "Se reúnen: más estornudos"], [9, "Votado: salen a cazar"]]),
  },
  {
    id: "persecucion", especie: "licaon", categoria: "caza", nombre: "Caza por agotamiento",
    describe: "La jauría persigue a su presa hasta agotarla: a 66 km/h, unos dos kilómetros de media. En el este de África caza sobre todo gacelas de Thomson. Según el estudio, acaban en caza del 31 % de las persecuciones a más del 60 %.",
    fuente: real(`${LIC_W}: «in a pursuit clocking at up to 66 km/h for 10–60 minutes», «The average chase covers some 2 km», «in East Africa, its most common prey is the Thomson's gazelle», «often more than 60% of their chases end in a kill» y «the average hunting success rate for African wild dogs is 31.2%»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("gacela", "presa", [p(0, "correr", [0.4, 0, 2], 0), p(8.5, "correr", [0.4, 0, 14], 0), p(9.5, "tumbado", [0.5, 0, 14.6], 0.3)], { especie: "gacela-thomson" }),
      actor("primero", "adulto", [p(0, "correr", [0, 0, -1.5], 0), p(8.5, "correr", [0.2, 0, 12.8], 0), p(9.5, "morder", [0.3, 0, 13.7], 0.2)]),
      actor("flanco", "grupo", [p(0, "correr", [-1.8, 0, -2.6], 0.1), p(8.5, "correr", [-0.9, 0, 13], 0.3), p(9.7, "morder", [-0.4, 0, 14.4], 1.2)]),
      actor("zaga", "grupo", [p(0, "correr", [1.5, 0, -4], -0.1), p(9, "correr", [1.4, 0, 12.6], -0.3), p(10.5, "morder", [1.3, 0, 14.5], -1.3)]),
    ],
    momentos: momentos([[0, "A 66 km/h"], [5, "Dos kilómetros de media"], [9.5, "La presa, agotada"]]),
  },
  {
    id: "cachorros-primero", especie: "licaon", categoria: "alimentacion", nombre: "Los cachorros comen primero",
    describe: "Junto a la presa, los cachorros que ya comen carne van delante de todos, incluso de la pareja dominante: los adultos esperan y vigilan. Entre todos, la jauría se come una gacela en un cuarto de hora.",
    fuente: real(`${LIC_W}: «Pups old enough to eat solid food are given first priority at kills, eating even before the dominant pair» y «a pack being able to consume a Thomson's gazelle in 15 minutes»`), medio: "tierra", duracion: 12,
    reparto: [
      cosa("gacela", "presa", "carcasa", 0.75, fijo([0, 0, 0], PI / 2), { nombre: "una gacela de Thomson" }),
      ...grupo("cachorro", "cria", 3, (i) => [p(0, "andar", [-1.6 + i * 1.5, 0, -2.4], 0), p(2.5 + i * 0.5, "comer", [-0.55 + i * 0.5, 0, -0.62], 0)], () => CRIA_LIC),
      actor("dominante", "adulto", [p(0, "alerta", [1.6, 0, 0.9], -2), p(6, "calma"), p(9, "alerta", undefined, 0.6)]),
      actor("otro", "grupo", [p(0, "calma", [-1.7, 0, 1.1], 2.2), p(5, "alerta", undefined, -1)]),
    ],
    momentos: momentos([[0, "La presa, en el suelo"], [2.5, "Primero, los cachorros"], [6, "La pareja dominante espera"]]),
  },
  {
    id: "regurgita", especie: "licaon", categoria: "crianza", nombre: "Toda la jauría los cría",
    describe: "Casi siempre cría solo la pareja dominante, pero a los cachorros los alimentan todos. La madre se queda con ellos en la madriguera mientras los demás cazan; al volver, regurgitan carne para los cachorros (destetados a las cinco semanas) y también para ella, para los heridos y los enfermos.",
    fuente: real(`${LIC_W}: «The dominant pair typically monopolises breeding», «the mother stays close to the pups in the den, while the rest of the pack hunts», «The pups are weaned at the age of five weeks, when they are fed regurgitated meat by the other pack members» y «will regurgitate food for other adults as well as young family members»; ${LIC_A}: «they feed regurgitated food to the young, wounded, and sick»`), medio: "tierra", duracion: 14,
    reparto: [
      madriguera(),
      actor("madre", "madre", [p(0, "tumbado", [0.9, 0, -0.2], -0.6), p(4, "alerta", [0.9, 0, -0.2]), p(9, "comer", [1.0, 0, 1.0], 0.2)]),
      ...grupo("cachorro", "cria", 3, (i) => [p(0, "calma", [-0.5 + i * 0.4, 0, -0.2], 0.2), p(4.2, "correr", [-0.5 + i * 0.4, 0, -0.2]), p(6, "comer", [-0.5 + i * 0.42, 0, 1.25], 0.1)], () => CRIA_LIC),
      actor("cazador", "grupo", [p(0, "andar", [-1.5, 0, 7], PI), p(5, "alerta", [-0.1, 0, 2.2], PI), p(5.6, "escupir"), p(8, "calma")]),
      actor("cazadora", "grupo", [p(0, "andar", [1.6, 0, 8], PI), p(7.5, "alerta", [1.1, 0, 1.9], PI), p(8.2, "escupir"), p(10.5, "calma")]),
    ],
    momentos: momentos([[0, "La madre, con los cachorros"], [4, "Vuelven los cazadores"], [5.6, "Regurgitan carne para ellos"], [8.2, "Y para la madre"]]),
  },
  {
    id: "madriguera", especie: "licaon", categoria: "nido", nombre: "La madriguera de los cachorros",
    describe: "La hembra dominante pare en una madriguera, casi siempre una que dejó un cerdo hormiguero: unos diez cachorros tras 69–73 días. A las tres semanas ya salen y maman fuera; a las ocho o diez, la jauría deja la madriguera.",
    fuente: real(`${LIC_A}: «usually an abandoned aardvark hole»; ${LIC_W}: «litters containing around six to 16 pups, with an average of 10», «The gestation period lasts 69–73 days», «The pups leave the den around the age of three weeks and are suckled outside» y «Once the pups reach the age of eight to 10 weeks, the pack abandons the den»`), medio: "tierra", duracion: 14,
    reparto: [
      madriguera(),
      actor("madre", "madre", [p(0, "alerta", [0.7, 0, 0.5], -0.5), p(2.5, "andar", [0.7, 0, 0.5]), p(4, "tumbado", [0.35, 0, 0.75], PI / 2)]),
      ...grupo("cachorro", "cria", 4, (i) => [p(0, "calma", [-0.2 + i * 0.12, 0, -0.75], 0, { visible: false }), p(2 + i * 0.6, "andar", [-0.2 + i * 0.12, 0, -0.45], 0, { visible: true }), p(7, "mamar", [-0.1 + i * 0.17, 0, 1.02], PI)], () => ({ mide: 0.28, nombre: "cachorro de tres semanas", mideFuente: CRIA_LIC.mideFuente })),
    ],
    momentos: momentos([[0, "Una madriguera de cerdo hormiguero"], [2, "A las tres semanas ya salen"], [7, "Maman fuera"]]),
  },
  {
    id: "hienas", especie: "licaon", categoria: "defensa", nombre: "Echan a la hiena",
    describe: "Las hienas manchadas siguen a las jaurías para quitarles la presa. Los licaones las echan, y a veces las hieren o las matan. Los leones, en cambio, los dominan: matan a adultos y cachorros.",
    fuente: real(`${LIC_W}: «Spotted hyenas are important kleptoparasites», «follow packs of African wild dogs to appropriate their kills» y «Lions dominate African wild dogs and are a major source of mortality for both adults and pups»; ${LIC_A}: «They drive off hyenas, sometimes injuring or killing them»`), medio: "tierra", duracion: 12,
    reparto: [
      cosa("gacela", "presa", "carcasa", 0.75, fijo([0, 0, 0], PI / 2), { nombre: "su presa" }),
      actor("hiena", "depredador", [p(0, "andar", [0.5, 0, 6.5], PI), p(4, "alerta", [0.3, 0, 2.3], PI), p(6.5, "correr", [0.3, 0, 2.3], 0.2), p(12, undefined, [1.5, 0, 9], 0.2)], { especie: "hiena-manchada" }),
      actor("perro-1", "adulto", [p(0, "comer", [-0.5, 0, -0.65], 0), p(3, "alerta"), p(4.2, "correr", [-0.5, 0, -0.65]), p(5.2, "amenaza", [-0.4, 0, 1.3], 0.3), p(6.5, "correr", [-0.4, 0, 1.3]), p(9, "alerta", [0.3, 0, 4], 0.2)]),
      actor("perro-2", "grupo", [p(0, "comer", [0.5, 0, -0.65], 0), p(3.2, "alerta"), p(4.4, "correr", [0.5, 0, -0.65]), p(5.6, "morder", [1.2, 0, 1.9], -0.9), p(6.5, "correr", [1.2, 0, 1.9]), p(9, "alerta", [1.6, 0, 4.2], 0)]),
      actor("perro-3", "grupo", [p(0, "calma", [-1.5, 0, 0.6], 1), p(3.5, "alerta"), p(4.6, "correr", [-1.5, 0, 0.6]), p(5.8, "amenaza", [-0.7, 0, 2.6], 1.6), p(9, "alerta", [-1, 0, 3.6], 0.4)]),
    ],
    momentos: momentos([[0, "Una hiena sigue a la jauría"], [4, "Viene a por la presa"], [5.2, "La echan entre todos"]]),
  },
];

// ── Babuino oliva ───────────────────────────────────────────────────────────────────────────────────────────────────
const BAB_W = W("Olive_baboon");
const BAB_A = ADW("Papio_anubis");
const HEMBRA = { especie: "babuino-hembra" } as const;
/** La cría, con la figura de la hembra (sin melena): las fuentes no dan su tamaño. */
const CRIA_BAB = { especie: "babuino-hembra", mide: 0.3, nombre: "cría de pocos meses", mideFuente: supuesto("nuestro, de fotos de crías agarradas a su madre: las fuentes dan su pelo negro al nacer y su destete (unos 420 días), no su tamaño") } as const;
const JOVEN_BAB = { especie: "babuino-hembra", mide: 0.5, nombre: "joven", mideFuente: CRIA_BAB.mideFuente } as const;
/** El risco de la escena (3,2 largos de alto): sus repisas, a 0,35, 0,65 y 1 de su altura. */
const RISCO = 3.2;
const BABUINO: Conducta[] = [
  {
    id: "acicalado", especie: "babuino", categoria: "social", nombre: "Se acicalan",
    describe: "Viven en tropas de 15 a 150. Se limpian el pelo unos a otros: así se refuerzan los lazos de la tropa, también la amistad duradera de una hembra con un macho.",
    fuente: real(`${BAB_A}: «Social grooming is used to reinforce social bonds» y «developing "friendships" with females»; ${BAB_W}: «The olive baboon lives in groups of 15 to 150» y «A female often forms a long-lasting social relationship with a male»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "calma", [0, 0, 0], PI / 2), p(2, "dormir")]),
      actor("amiga", "pareja", [p(0, "andar", [-1.6, 0, 1.2], 2.2), p(2.5, "acicalar", [-0.5, 0, 0.6], PI)], HEMBRA),
      actor("otro", "grupo", [p(0, "comer", [2.2, 0, -0.9], -0.8), p(7, "alerta"), p(9, "comer")]),
      actor("joven", "grupo", [p(0, "andar", [1.5, 0, 2.2], -2.5), p(5, "calma", [0.7, 0, 1.4], -2.2)], JOVEN_BAB),
    ],
    momentos: momentos([[0, "La tropa descansa"], [2.5, "Su amiga le limpia el pelo"]]),
  },
  {
    id: "de-todo", especie: "babuino", categoria: "alimentacion", nombre: "Come casi de todo",
    describe: "Omnívoro: hierba, hojas, raíces, cortezas, flores, frutos, semillas, insectos, huevos. Come sentado, llevándose la comida a la boca con las manos, y guarda lo que no mastica en las bolsas de las mejillas.",
    fuente: real(`${BAB_W}: «the olive baboon is omnivorous and like other baboons, will eat practically anything», «eats leaves, grass, roots, bark, flowers, fruit» y «has a cheek pouch with which to store food»; ${BAB_A}: «consume fruits, tree gums, insects, eggs, seeds»`), medio: "tierra", duracion: 10,
    reparto: [
      actor("macho", "adulto", [p(0, "comer", [0, 0, 0], 0)]),
      cosa("fruta", "planta", "fruta", 0.14, fijo([0, 0, 0.5])),
      actor("hembra", "grupo", [p(0, "andar", [-1.8, 0, -0.6], 0.6), p(3, "comer", [-1.1, 0, 0.3], 0.5)], HEMBRA),
      cosa("hierba", "planta", "hierba", 0.3, fijo([-0.85, 0, 0.75])),
    ],
    momentos: momentos([[0, "Sentado, con las manos"], [5, "Lo que no mastica, a las mejillas"]]),
  },
  {
    id: "dormidero", especie: "babuino", categoria: "sueno", nombre: "Duermen en el risco",
    describe: "Al caer la tarde la tropa sube a dormir a los árboles o a las rocas y los cortados. Los dormideros buenos son tan pocos que pueden limitar cuántos babuinos viven en un sitio.",
    fuente: real(`${BAB_A}: «the troop beds down in trees, or on rocks/cliffs» y «may be limited by the availability of appropriate sleeping locations»`), medio: "roca", duracion: 14,
    reparto: [
      cosa("risco", "nido", "risco", RISCO, fijo([0, 0, -0.6])),
      actor("macho", "adulto", [p(0, "andar", [1.6, 0, 2.4], -2.6), p(4, "andar", [0.6, 0, 0.2], PI), p(6, "andar", [0.5, 0.35 * RISCO, -0.45], -PI / 2), p(8, "calma", [-0.2, 0.35 * RISCO, -0.45], 0.2), p(10, "dormir")]),
      actor("hembra", "grupo", [p(0, "andar", [-1.5, 0, 2.8], 2.8), p(5, "andar", [-0.7, 0, 0.2], PI), p(7, "andar", [-0.9, 0.35 * RISCO, -0.45], PI / 2), p(9, "calma", [-1, 0.35 * RISCO, -0.45], 0.3), p(11, "dormir")], HEMBRA),
      // (Sentado, el cuerpo queda detrás de donde pisaba: se adelanta para no meterse en la roca.)
      actor("otro", "grupo", [p(0, "calma", [0.25, 0.65 * RISCO, -1.35], 0.1), p(5.6, undefined, [0.25, 0.65 * RISCO, -1.35]), p(6, "dormir", [0.25, 0.65 * RISCO, -0.8])]),
    ],
    momentos: momentos([[0, "Al caer la tarde"], [6, "Suben al risco"], [10, "Duermen en las repisas"]]),
  },
  {
    id: "contra-el-leopardo", especie: "babuino", categoria: "defensa", nombre: "Plantan cara al leopardo",
    describe: "Los leopardos los cazan. Quien ve uno da la alarma con un ladrido en dos tiempos, «wa-hú», y la tropa no siempre huye: se han visto tropas acosar a un leopardo, con los machos adultos, de grandes colmillos, por delante.",
    fuente: real(`${BAB_A}: «a two-phase bark, or "wahoo" call», «Leopards and chimpanzees have been known to kill these animals» y «reported to mob leopards, often with adult males leading the attack»; ${BAB_W}: «A "wa-hoo" call is made in response to predators»`), medio: "tierra", duracion: 14,
    reparto: [
      actor("leopardo", "depredador", [p(0, "andar", [0.3, 0, 7], PI), p(5, "alerta", [0.2, 0, 3.6], PI), p(8.5, "andar", [0.2, 0, 3.6], 0.3), p(14, undefined, [1.8, 0, 8.5], 0.3)], { especie: "leopardo-africano" }),
      actor("macho", "adulto", [p(0, "comer", [0, 0, 0], 0.4), p(2.5, "alerta", undefined, 0), p(5, "correr", [0, 0, 0]), p(7, "amenaza", [0.1, 0, 2.1], 0), p(10, "alerta", [0.2, 0, 3], 0.1)]),
      actor("otro", "grupo", [p(0, "calma", [1.6, 0, -0.5], -0.5), p(3, "alerta", undefined, 0), p(5.5, "correr", [1.6, 0, -0.5]), p(7.6, "amenaza", [1.3, 0, 2.4], -0.3), p(10, "alerta")]),
      actor("hembra", "grupo", [p(0, "comer", [-1.2, 0, 0.3], 0.8), p(2.8, "alerta", undefined, 0), p(4.5, "correr", [-1.2, 0, 0.3], PI), p(8, "alerta", [-1.8, 0, -3.5], 0)], HEMBRA),
      actor("cria", "cria", [p(0, "calma", [-1.5, 0, 0.6], 0.5), p(3, "correr", [-1.5, 0, 0.6], PI), p(8, "calma", [-2.1, 0, -3.8], 0)], CRIA_BAB),
    ],
    momentos: momentos([[0, "Un leopardo"], [2.5, "«¡Wa-hú!»: la alarma"], [5, "Los machos, por delante"], [8.5, "El leopardo se va"]]),
  },
  {
    id: "bostezo", especie: "babuino", categoria: "social", nombre: "El bostezo de los colmillos",
    describe: "Todos los machos dejan la tropa en la que nacieron y entran en otra. Para amenazar no hace falta pelear: un bostezo en tensión enseña al otro los colmillos.",
    fuente: real(`${BAB_A}: «Canine tooth display through a tension yawn», «All males emigrate from their natal troops» y «Males have large canine teeth»; ${BAB_W}: «yawning»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "calma", [0, 0, 0], 0), p(3, "amenaza"), p(7, "alerta")]),
      actor("recien-llegado", "rival", [p(0, "andar", [0.4, 0, 5.5], PI), p(3, "alerta", [0.2, 0, 2.4], PI), p(5, "amenaza"), p(7.5, "andar", [0.2, 0, 2.4], 0.6), p(12, undefined, [2.5, 0, 5.5], 0.6)]),
      actor("hembra", "grupo", [p(0, "comer", [-1.6, 0, -0.8], 0.9)], HEMBRA),
    ],
    momentos: momentos([[0, "Un macho de otra tropa"], [3, "Bosteza: los colmillos"], [7.5, "El recién llegado cede"]]),
  },
  {
    id: "cria", especie: "babuino", categoria: "crianza", nombre: "La cría, agarrada a su madre",
    describe: "Tras unos 180 días nace una sola cría, de pelo negro. Pronto se agarra ella sola al pelo de su madre y va con ella; mama hasta los 420 días más o menos.",
    fuente: real(`${BAB_A}: «Gestation lasts about 180 days», «gives birth to a single offspring», «The neonate has a black coat» y «Weaning typically occurs around 420 days of age»; ${BAB_W}: «it is able to cling to its mother's fur by itself»`), medio: "tierra", duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0.3), p(6, "andar", [0, 0, 0]), p(13, "calma", [1.2, 0, 3.4], 0.3)], HEMBRA),
      actor("cria", "cria", [p(0, "mamar", [0.12, 0, 0.3], PI + 0.3), p(5.5, "calma", [0, 0.2, 0.05], 0.3), p(6, "calma", [0, 0.2, 0.05], 0.3), p(13, "calma", [1.2, 0.2, 3.45], 0.3)], CRIA_BAB),
      actor("amigo", "adulto", [p(0, "calma", [-1.3, 0, -0.5], 0.6), p(6.5, "andar", [-1.3, 0, -0.5]), p(13.5, "calma", [0, 0, 2.8], 0.4)]),
    ],
    momentos: momentos([[0, "Mama hasta los 420 días"], [5.5, "Se agarra al pelo de su madre"], [6, "Y va con ella"]]),
  },
  {
    id: "caza", especie: "babuino", categoria: "caza", nombre: "También caza",
    describe: "No solo recoge: caza roedores, aves y otros primates, y lo más grande a lo que se atreve es un antílope pequeño, como la cría de una gacela escondida en la hierba.",
    fuente: real(`${BAB_W}: «actively hunts prey, such as small rodents, birds and other primates» y «Its limit is usually small antelope»`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "andar", [0, 0, -4.5], 0), p(4, "alerta", [0, 0, -2.2], 0), p(5, "correr", [0, 0, -2.2]), p(6.6, "abalanzarse", [0, 0, -0.8], 0), p(7.4, "morder", [0, 0, 0.25], 0), p(9.5, "comer")]),
      actor("cervato", "presa", [p(0, "tumbado", [0.05, 0, 0.1], 1.4), p(5.2, "alerta"), p(7.4, "tumbado")], { especie: "gacela-thomson", mide: 0.5, nombre: "cría de gacela de Thomson" }),
      cosa("hierba", "planta", "hierba", 0.45, fijo([0.35, 0, 0.25])),
    ],
    momentos: momentos([[0, "Una cría de gacela en la hierba"], [5, "La persigue"], [7.4, "Su presa mayor: un antílope pequeño"]]),
  },
];

export const CONDUCTAS_SABANA_MAP_2: readonly Conducta[] = [...LEOPARDO, ...LICAON, ...BABUINO];
