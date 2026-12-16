import { actor, cosa, fijo, grupo, momentos, p, type Conducta } from "./conductas";
import { real, supuesto } from "./tipos";

/**
 * K8: LAS CONDUCTAS DE LOS PARES ÁRTICOS DEL 1 (santuario1-artico.ts): la foca anillada, la beluga, la gaviota marfil y
 * el arao de Brünnich. Medidas en largos del adulto (el L de su ficha): foca 1,5 m, beluga 4,5 m, gaviota 0,42 m, arao
 * 0,44 m.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const NOAA = (pg: string): string => `NOAA Fisheries, https://www.fisheries.noaa.gov/species/${pg}`;
const PI = Math.PI;
const BACALAO = { nombre: "bacalao polar (Boreogadus saida)" };

// ── Foca anillada (L = 1,5 m) ──────────────────────────────────────────────────────────────────────────────────────
const CRIA_FOCA = { mide: 0.4, mideFuente: real(`${NOAA("ringed-seal")}: la cría nace con unos 60 cm y 4,5 kg`) };
const FOCA_ANILLADA: Conducta[] = [
  {
    id: "guarida", especie: "foca-anillada", categoria: "nido", tambien: ["defensa"], nombre: "Cava su guarida bajo la nieve",
    describe: "Sobre su respiradero, en la nieve amontonada contra una cresta de presión o junto a la costa, la hembra cava desde abajo una cámara: allí descansa y parirá, a salvo del frío y escondida del oso y del zorro.",
    fuente: real("Smith & Stirling 1975, Can J Zool 53:1297, «The breeding habitat of the ringed seal: the birth lair and associated structures»"), medio: "nieve", duracion: 14,
    reparto: [
      actor("hembra", "adulto", [p(0, "nadar", [0, -0.6, -0.4], 0, { pitch: -0.6 }), p(3, "excavar", [0, 0, 0], 0), p(9, "tumbado", [0, 0, 0.1], PI / 2)]),
      cosa("respiradero", "nido", "agujero-hielo", 0.3, fijo([0, 0, -0.3])),
      cosa("guarida", "nido", "guarida-nieve", 1.4, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.3 }), p(9, undefined, undefined, undefined, { escala: 1 })]),
    ],
    momentos: momentos([[0, "Sube por su respiradero"], [3, "Cava la cámara en la nieve"], [9, "Dentro, a salvo y sin que la vean"]]),
  },
  {
    id: "parto", especie: "foca-anillada", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare en la guarida",
    describe: "Entre marzo y abril pare una sola cría dentro de la guarida de nieve: nace con un pelo blanco y lanoso (lanugo) que la abriga hasta que muda.",
    fuente: real(`${NOAA("ringed-seal")}; Smith & Stirling 1975`), medio: "nieve", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], PI / 2), p(3, "poner"), p(6, "tumbado")]),
      actor("cria", "cria", [p(0, "quieto", [0.2, 0, -0.4], 0, { visible: false, escala: 0.9 }), p(4, "calma", undefined, undefined, { visible: true }), p(7, "mamar", [0.25, 0, 0.05], -1.2, { escala: 1 })], { ...CRIA_FOCA, color: 0xf2f2ea, nombre: "cría con su lanugo blanco" }),
      cosa("guarida", "nido", "guarida-nieve", 1.4, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Marzo, en la guarida"], [4, "Nace la cría: 60 cm, blanca"], [7, "Mama por primera vez"]]),
  },
  {
    id: "amamantar", especie: "foca-anillada", categoria: "crianza", nombre: "La amamanta cinco o seis semanas",
    describe: "La madre la amamanta unas cinco o seis semanas entre la guarida y el agua; la cría aprende pronto a bucear por el respiradero y a usar otras guaridas cercanas si el oso rompe la suya.",
    fuente: real("Hammill et al. 1991, Can J Fish Aquat Sci 48:2471 (lactancia de ~39 días); Smith & Stirling 1975 (varias guaridas)"), medio: "nieve", duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], PI / 2), p(8, "andar", [0, 0, -0.3], PI), p(10, "nadar", [0, -0.6, -0.5], PI, { pitch: -0.7 })]),
      actor("cria", "cria", [p(0, "mamar", [0.25, 0, 0.05], -1.2), p(8, "alerta", [0.2, 0, 0.1]), p(11, "nadar", [0.1, -0.5, -0.4], PI, { pitch: -0.7 })], CRIA_FOCA),
      cosa("respiradero", "nido", "agujero-hielo", 0.3, fijo([0, 0, -0.4])),
      cosa("guarida", "nido", "guarida-nieve", 1.4, fijo([0, 0, 0])),
    ],
  },
  {
    id: "respiradero", especie: "foca-anillada", categoria: "defensa", nombre: "Mantiene sus respiraderos y huye por ellos",
    describe: "Con las garras fuertes de las aletas delanteras raspa el hielo nuevo para tener abiertos varios respiraderos todo el invierno; al oír o oler al oso se tira al agua por el más cercano.",
    fuente: real(`${NOAA("ringed-seal")}: «strong claws… to maintain breathing holes»; Stirling 1974, Can J Zool 52:1191 (el oso la acecha en el respiradero)`), medio: "hielo", duracion: 12,
    reparto: [
      actor("foca", "adulto", [p(0, "excavar", [0, -0.3, 0], 0, { pitch: -0.5 }), p(4, "calma", [0, 0, 0.3], 0), p(7, "alerta"), p(8.5, "nadar", [0, -0.8, 0], PI, { pitch: -1.2 })]),
      actor("oso", "depredador", [p(0, "andar", [3, 0, 3], -2.3), p(7, undefined, [1.5, 0, 1.5], -2.3), p(9, "alerta", [0.6, 0, 0.6], -2.3)], { especie: "oso-polar" }),
      cosa("respiradero", "nido", "agujero-hielo", 0.3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Raspa el hielo con las garras"], [7, "Huele al oso"], [8.5, "Al agua por su respiradero"]]),
  },
  {
    id: "caza", especie: "foca-anillada", categoria: "caza", tambien: ["alimentacion"], nombre: "Caza bacalao polar bajo el hielo",
    describe: "Bucea bajo el hielo fijo y atrapa peces pequeños, sobre todo bacalao polar, y crustáceos; los traga enteros y vuelve a respirar a su agujero.",
    fuente: real("Siegstad et al. 1998, NAMMCO Sci Publ 1:229, «Diet of the ringed seal in Greenland» (el bacalao polar, su presa principal)"), medio: "bajo-hielo", superficie: 1.6, duracion: 12,
    reparto: [
      actor("foca", "adulto", [p(0, "nadar", [0, 0.5, -2], 0), p(5, undefined, [0, 1.0, 0.6], 0), p(7, "morder", [0, 1.1, 1.0]), p(9, "comer")]),
      cosa("pez", "presa", "pez", 0.15, [p(0, "nadar", [0.4, 1.2, 1.6], -PI / 2), p(7, "quieto", [0, 1.1, 1.15], PI, { visible: false })], BACALAO),
    ],
    momentos: momentos([[0, "Bajo el hielo"], [5, "Un bacalao polar"], [7, "Lo atrapa"]]),
  },
  {
    id: "sol", especie: "foca-anillada", categoria: "sueno", nombre: "Toma el sol junto al agujero",
    describe: "En primavera, al mudar el pelo, sale a tumbarse al sol sobre el hielo muchas horas al día, siempre a un salto de su agujero.",
    fuente: real("Kelly et al. 2010, Polar Biol 33:1095 (las focas anilladas salen al hielo en la muda)"), medio: "hielo", duracion: 10,
    reparto: [
      actor("foca", "adulto", [p(0, "andar", [0, 0, 0.5], PI), p(3, "dormir", [0, 0, 0], PI + 0.3, { roll: 0.3 })]),
      cosa("agujero", "nido", "agujero-hielo", 0.3, fijo([0.2, 0, 0.9])),
    ],
  },
];

// ── Beluga (L = 4,5 m, un macho; la hembra ~0,8 L) ─────────────────────────────────────────────────────────────────
const CRIA_BELUGA = { mide: 0.33, mideFuente: real(`${NOAA("beluga-whale")}: la cría nace con unos 1,5 m, gris`) };
const BELUGA: Conducta[] = [
  {
    id: "parto", especie: "beluga", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Nace gris, de cola",
    describe: "Tras unos 14 meses de gestación la hembra pare una cría en verano, en aguas poco hondas y más templadas; nace de cola y gris oscura, y no será blanca hasta los cinco a doce años.",
    fuente: real(`${NOAA("beluga-whale")}; ${W("Beluga_whale")}`), medio: "agua", superficie: 1.2, duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "nadar", [0, 0.6, 0], 0), p(3, "poner"), p(7, "nadar", [0, 0.6, 0.6])], { mide: 0.8 }),
      actor("cria", "cria", [p(0, "quieto", [0, 0.6, -0.35], 0, { visible: false }), p(4, "nadar", [0.15, 0.9, 0], 0, { visible: true }), p(8, undefined, [0.25, 0.7, 0.6])], { ...CRIA_BELUGA, color: 0x7a7e84, nombre: "cría recién nacida, gris" }),
    ],
    momentos: momentos([[0, "Verano, en un estuario"], [4, "Nace de cola y sube a respirar"]]),
  },
  {
    id: "con-la-madre", especie: "beluga", categoria: "crianza", nombre: "Nada pegada a su madre",
    describe: "La cría nada pegada al costado de su madre y mama unos dos años, aunque desde el primero empieza a comer peces.",
    fuente: real(NOAA("beluga-whale")), medio: "agua", superficie: 1.2, duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "nadar", [0, 0.6, -1.5], 0), p(12, undefined, [0, 0.6, 1.5])], { mide: 0.8 }),
      actor("cria", "cria", [p(0, "nadar", [0.16, 0.65, -1.5], 0), p(6, "mamar", [0.05, 0.45, 0], 0), p(9, "nadar", [0.16, 0.65, 0.8]), p(12, undefined, [0.16, 0.65, 1.5])], CRIA_BELUGA),
    ],
  },
  {
    id: "caza", especie: "beluga", categoria: "caza", tambien: ["alimentacion"], nombre: "Sorbe peces cerca del fondo",
    describe: "Bucea, a menudo hasta el fondo, y con el cuello que gira y los labios que sorben atrapa bacalao polar, calamares y gambas, que traga enteros.",
    fuente: real(`Heide-Jørgensen & Teilmann 1994, Meddr Grønland Biosci 39:195 (belugas del oeste de Groenlandia: bacalao polar y gambas); ${NOAA("beluga-whale")}`), medio: "agua", superficie: 1.4, duracion: 12,
    reparto: [
      actor("beluga", "adulto", [p(0, "nadar", [0, 1.0, -1.5], 0, { pitch: 0.5 }), p(4, undefined, [0, 0.25, -0.2], 0, { pitch: 0.2 }), p(6, "comer", [0, 0.2, 0.1]), p(9, "nadar", [0, 0.9, 1.0], 0, { pitch: -0.5 })]),
      cosa("pez", "presa", "pez", 0.05, [p(0, "nadar", [0.2, 0.2, 0.5], -PI / 2), p(6, "quieto", [0, 0.2, 0.35], PI, { visible: false })], BACALAO),
    ],
  },
  {
    id: "canto", especie: "beluga", categoria: "social", nombre: "Cantan en grupo: los canarios del mar",
    describe: "Viajan en grupos y se hablan sin parar con silbidos, chasquidos y trinos, tan variados que los balleneros las llamaban «canarios del mar»; el melón cambia de forma al sonar.",
    fuente: real(`${NOAA("beluga-whale")}: «nicknamed the canary of the sea»; ${W("Beluga_whale")}`), medio: "agua", superficie: 1.2, duracion: 12,
    reparto: grupo("beluga", "grupo", 3, (i) => [p(0, "nadar", [(i - 1) * 0.35, 0.8, -1.2], 0), p(5, "alerta", [(i - 1) * 0.35, 0.85, 0], (i - 1) * 0.4), p(9, "nadar", [(i - 1) * 0.35, 0.8, 1.2], 0)]),
  },
  {
    id: "muda", especie: "beluga", categoria: "sueno", nombre: "Se frota en la grava del estuario",
    describe: "Cada verano entra en estuarios poco hondos y se frota contra la grava y la arena del fondo para mudar la piel vieja, amarillenta; allí también descansa en grupo, lejos de las orcas.",
    fuente: real("St. Aubin, Smith & Geraci 1990, Can J Zool 68:359, «Seasonal epidermal molt in beluga whales»"), medio: "agua", superficie: 1, duracion: 12,
    reparto: [
      actor("beluga", "adulto", [p(0, "nadar", [0, 0.4, -1], 0), p(4, "calma", [0, 0.15, 0], 0, { roll: 0.8 }), p(8, "calma", [0, 0.15, 0.3], 0, { roll: -0.8 })]),
    ],
  },
];

// ── Gaviota marfil (L = 0,42 m) ────────────────────────────────────────────────────────────────────────────────────
const MALLORY = "Mallory et al. 2008, Ivory Gull (Pagophila eburnea), The Birds of North America (Cornell Lab of Ornithology)";
const GILG = "Gilg et al. 2009, Polar Biol 32:1275, «Status of the endangered ivory gull in Greenland» (colonias en nunataks rodeados de glaciar)";
const GAVIOTA: Conducta[] = [
  {
    id: "nido", especie: "gaviota-marfil", categoria: "nido", tambien: ["social"], nombre: "Anida en colonia en un nunatak",
    describe: "Anida en colonias en riscos y en nunataks rodeados de glaciar, lejos de los zorros: un montón de musgo, liquen y plumas sobre la roca o la grava.",
    fuente: real(`${GILG}; ${MALLORY}`), medio: "roca", duracion: 12,
    reparto: [
      actor("hembra", "pareja", [p(0, "volar", [-2, 1.5, 2], 2.4), p(3, "andar", [0.3, 0, 0.4], PI), p(6, "excavar", [0, 0, 0], PI), p(9, "incubar", [0, 0, 0], 0.4)]),
      actor("macho", "pareja", [p(0, "andar", [-0.5, 0, 0.8], 2.6), p(5, "acicalar", [-0.4, 0, 0.5], 2.4)]),
      cosa("nido", "nido", "nido-hierba", 0.7, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.4 }), p(6, undefined, undefined, undefined, { escala: 1 })]),
      cosa("liquen", "planta", "liquen", 0.6, fijo([0.8, 0, -0.6])),
    ],
  },
  {
    id: "incubar", especie: "gaviota-marfil", categoria: "reproduccion", nombre: "Pone dos huevos y los incuban los dos",
    describe: "Pone uno o dos huevos color oliva con manchas; el macho y la hembra los incuban por turnos unos 24–25 días.",
    fuente: real(MALLORY), medio: "roca", duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "poner", [0, 0, 0], 0), p(3, "incubar"), p(8, "volar", [1.5, 1.4, 2.5])]),
      actor("padre", "padre", [p(0, "volar", [-2.5, 1.6, 2.5], 2.2), p(7, "andar", [-0.4, 0, 0.5], 2.6), p(9, "incubar", [0, 0, 0], 0)]),
      cosa("huevo-1", "huevo", "huevo", 0.14, [p(0, "quieto", [0.03, 0.02, 0], 0, { visible: false }), p(2, undefined, undefined, undefined, { visible: true })], { color: 0x8a8a5a }),
      cosa("huevo-2", "huevo", "huevo", 0.14, [p(0, "quieto", [-0.04, 0.02, 0.02], 0, { visible: false }), p(2.5, undefined, undefined, undefined, { visible: true })], { color: 0x8a8a5a }),
      cosa("nido", "nido", "nido-hierba", 0.7, fijo([0, 0, 0])),
    ],
  },
  {
    id: "pollos", especie: "gaviota-marfil", categoria: "crianza", tambien: ["alimentacion"], nombre: "Ceba a los pollos",
    describe: "Los pollos nacen con plumón gris y los padres los ceban regurgitando peces pequeños; vuelan a las cinco semanas.",
    fuente: real(MALLORY), medio: "roca", duracion: 10,
    reparto: [
      actor("padre", "padre", [p(0, "volar", [-2, 1.5, 2], 2.4), p(3, "andar", [-0.3, 0, 0.5], 2.6), p(5, "comer", [-0.15, 0, 0.3], 2.4)]),
      actor("pollo", "cria", [p(0, "calma", [0, 0, 0.1], -0.6), p(4, "mamar")], { mide: 0.6, nombre: "pollo con plumón gris", color: 0x9a9a9a }),
      cosa("nido", "nido", "nido-hierba", 0.7, fijo([0, 0, 0.1])),
    ],
  },
  {
    id: "carrona", especie: "gaviota-marfil", categoria: "alimentacion", nombre: "Sigue al oso y come sus sobras",
    describe: "En invierno y primavera sigue a los osos polares por el hielo y come los restos de las focas que cazan, y hasta sus excrementos; también pesca peces pequeños en las grietas.",
    fuente: real(`${MALLORY}; ${W("Ivory_gull")}`), medio: "hielo", duracion: 12,
    reparto: [
      actor("gaviota", "adulto", [p(0, "volar", [-3, 1.6, -2], 0.9), p(5, "andar", [-0.6, 0, -0.2], 1.2), p(7, "comer", [-0.3, 0, 0], 1.4)]),
      actor("oso", "otra-especie", [p(0, "comer", [3, 0, 0.5], -PI / 2), p(6, "andar", [6, 0, 1], PI / 2)], { especie: "oso-polar" }),
      cosa("restos", "presa", "carrona", 1.2, fijo([0, 0, 0])),
    ],
  },
  {
    id: "defensa", especie: "gaviota-marfil", categoria: "defensa", nombre: "Echa al zorro de la colonia",
    describe: "Cuando un zorro ártico se acerca a la colonia, las gaviotas lo atacan en picado y le gritan juntas hasta que se va.",
    fuente: real(MALLORY), medio: "roca", duracion: 10,
    reparto: [
      ...grupo("gaviota", "grupo", 2, (i) => [p(0, "incubar", [(i ? 1 : -1) * 0.8, 0, 0], 0), p(3, "volar", [(i ? 1 : -1) * 0.6, 1.2, 1.2], 0.3), p(6, "amenaza", [(i ? 1 : -1) * 0.3, 0.6, 2.2])]),
      actor("zorro", "depredador", [p(0, "andar", [0, 0, 4], PI), p(5, "alerta", [0, 0, 3], PI), p(7, "andar", [1, 0, 6], 0.3)], { especie: "zorro-artico" }),
      cosa("nido", "nido", "nido-hierba", 0.7, fijo([0, 0, 0])),
    ],
  },
];

// ── Arao de Brünnich (L = 0,44 m) ──────────────────────────────────────────────────────────────────────────────────
const GASTON = "Gaston & Hipfner 2000, Thick-billed Murre (Uria lomvia), The Birds of North America 497";
const ARAO: Conducta[] = [
  {
    id: "cornisa", especie: "arao", categoria: "nido", tambien: ["social"], nombre: "Cría hombro con hombro en la cornisa",
    describe: "Cría en colonias enormes en las cornisas estrechas de los acantilados del mar, sin nido: cada pareja defiende el palmo de roca donde está, hombro con hombro con sus vecinos.",
    fuente: real(`${GASTON}; ${W("Thick-billed_murre")}`), medio: "roca", duracion: 12,
    reparto: [
      ...grupo("arao", "grupo", 3, (i) => [p(0, "calma", [(i - 1) * 0.35, 0, 0], 0), p(6, "alerta", [(i - 1) * 0.35, 0, 0], (i - 1) * 0.3)]),
      cosa("cornisa", "nido", "risco", 2.5, fijo([0, 0, -0.4])),
    ],
  },
  {
    id: "huevo", especie: "arao", categoria: "reproduccion", nombre: "Pone un huevo en forma de pera",
    describe: "Pone un solo huevo, en la roca desnuda; su forma de pera hace que, si rueda, gire en redondo y no caiga de la cornisa. La pareja lo incuba por turnos unos 32 días, sobre los pies.",
    fuente: real(`${GASTON}; ${W("Guillemot")} (el huevo piriforme de los araos)`), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "poner", [0, 0, 0], 0), p(3, "incubar")]),
      actor("padre", "padre", [p(0, "volar", [-2, 1.5, 2], 2.4), p(6, "andar", [-0.4, 0, 0.3], 2.6), p(8, "incubar", [0, 0, 0], 0)]),
      cosa("huevo", "huevo", "huevo", 0.2, [p(0, "quieto", [0, 0.02, 0.05], 0, { visible: false }), p(2, undefined, undefined, undefined, { visible: true })], { color: 0x6ab0a0 }),
      cosa("cornisa", "nido", "risco", 2.5, fijo([0, 0, -0.4])),
    ],
  },
  {
    id: "salto", especie: "arao", categoria: "crianza", nombre: "El pollo salta de la cornisa con su padre",
    describe: "A las tres semanas, aún sin poder volar, el pollo salta de la cornisa al mar al anochecer, planeando con sus alas a medio crecer; el padre salta con él y lo cría solo en el mar varias semanas.",
    fuente: real(`${GASTON}; ${W("Thick-billed_murre")}`), medio: "roca", duracion: 12,
    reparto: [
      actor("padre", "padre", [p(0, "alerta", [0.3, 1.2, 0], 0), p(4, "volar", [0.3, 0.8, 1.5], 0), p(8, "nadar", [0.3, 0, 3], 0)]),
      actor("pollo", "cria", [p(0, "calma", [0, 1.2, 0], 0), p(4.2, "volar", [0, 0.7, 1.4], 0), p(8, "nadar", [0, 0, 2.8], 0)], { mide: 0.5, nombre: "pollo de tres semanas" }),
      cosa("cornisa", "nido", "risco", 2.5, fijo([0, 0, -0.6])),
    ],
    momentos: momentos([[0, "Tres semanas: aún no vuela"], [4, "Salta al mar al anochecer"], [8, "El padre lo criará en el mar"]]),
  },
  {
    id: "bucear", especie: "arao", categoria: "caza", tambien: ["alimentacion"], nombre: "Vuela bajo el agua tras el bacalao",
    describe: "Se sumerge y «vuela» bajo el agua con las alas medio plegadas, hasta 100–200 m de hondo, persiguiendo bacalao polar y crustáceos.",
    fuente: real(`${GASTON}; Elliott et al. 2013, PNAS 110:9380 (el gasto de volar y bucear del arao)`), medio: "agua", superficie: 1.5, duracion: 12,
    reparto: [
      actor("arao", "adulto", [p(0, "nadar", [0, 1.5, -2], 0), p(3, undefined, [0, 0.8, -0.6], 0, { pitch: 0.7 }), p(6, "morder", [0, 0.5, 0.4]), p(8, "comer"), p(10, "nadar", [0, 1.4, 1.4], 0, { pitch: -0.7 })]),
      cosa("pez", "presa", "pez", 0.35, [p(0, "nadar", [0.3, 0.5, 1.2], -PI / 2), p(6, "quieto", [0, 0.5, 0.6], PI, { visible: false })], BACALAO),
    ],
  },
  {
    id: "borde-hielo", especie: "arao", categoria: "sueno", nombre: "Descansa en el borde del hielo",
    describe: "En primavera, antes de que se abran las colonias, se juntan miles en el agua abierta del borde del hielo fijo y descansan flotando o sobre los témpanos, con la cabeza entre las plumas.",
    fuente: supuesto(`${GASTON} (concentraciones en el borde del hielo en primavera); la postura de descanso, nuestra`), medio: "agua", superficie: 0.5, duracion: 10,
    reparto: [
      actor("arao", "adulto", [p(0, "nadar", [0, 0.5, -0.5], 0), p(3, "dormir", [0, 0.5, 0], 0.4)]),
      cosa("tempano", "otra-especie", "tempano", 2.5, fijo([-1.6, 0.5, 0.8])),
    ],
  },
];

export const CONDUCTAS_S1_ARTICO: readonly Conducta[] = [...FOCA_ANILLADA, ...BELUGA, ...GAVIOTA, ...ARAO];
