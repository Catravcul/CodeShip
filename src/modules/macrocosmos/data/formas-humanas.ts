import type { Receta } from "@modules/personajes/domain/receta";

/**
 * THE HUMAN FORM OF THE CHIMERAS, THE ABOMINATIONS AND THE TITANS (Berón 2027-01-01: «son como los wendigos, tienen su forma
 * humana en la que parecen humanos en forma, con sus propios distintivos»; docs/design/macrocosmos.md §7.8d). Each one is a
 * person built from a recipe, in clothes of its own colours, and wears what it takes from its land: a distinctive for each
 * animal or plant of its mixture (quimeras.ts, abominaciones.ts) or feature of its world (titanes.ts). Their looks, our
 * proposal. adapters/three/criatura-humana.ts builds them; freed, they are the creatures they already were.
 */
export type TipoDistintivo =
  | "melena" | "osiconos" | "colmillos" | "rayas" | "penacho" | "astas" | "orejas-zorro" | "orejas-murcielago" | "aletas" | "cola" | "piel" | "cuernos" | "gorguera" | "alas"
  | "barras" | "barba" | "brazos" | "velo" | "placas" | "branquias" | "antenas" | "copa" | "raices" | "flores" | "manto" | "cojines" | "ramas" | "faldon" | "lirios" | "encaje"
  | "plumas-luz" | "setas" | "hongo" | "cristales" | "volcanes" | "grieta" | "grietas" | "lunas" | "chorros" | "anillo" | "halo" | "hexagono" | "capa" | "mancha" | "lago"
  | "cintas" | "diamantes" | "penachos";

export interface Distintivo {
  readonly tipo: TipoDistintivo;
  /** Whom it comes from: a species of its mixture, a feature of its world, or that world itself. */
  readonly de: string;
  /** What one sees. */
  readonly que: string;
  readonly color: number;
  readonly otro?: number;
}
export interface FormaHumana {
  /** The creature's own id (its freed form's). */
  readonly id: string;
  readonly receta: Partial<Receta>;
  readonly ropa: { readonly arriba: number; readonly abajo: number; readonly cuero: number; readonly luz: number };
  readonly distintivos: readonly Distintivo[];
}

const d = (tipo: TipoDistintivo, de: string, que: string, color: number, otro?: number): Distintivo => ({ tipo, de, que, color, ...(otro === undefined ? {} : { otro }) });
const el = (tono: string, pelo: string, colorPelo: string, ojos: string, barba = "ninguna"): Partial<Receta> => ({ base: "hombre", cuerpo: "atletico", tono, pelo, colorPelo, ojos, barba });
const ella = (tono: string, pelo: string, colorPelo: string, ojos: string): Partial<Receta> => ({ base: "mujer", cuerpo: "atletico", tono, pelo, colorPelo, ojos });

export const FORMAS_HUMANAS: readonly FormaHumana[] = [
  {
    id: "quimera-sabana",
    receta: el("t7", "rizado", "cobrizo", "miel", "corta"),
    ropa: { arriba: 0xb9772e, abajo: 0xd8b070, cuero: 0x5a3a20, luz: 0xffc860 },
    distintivos: [
      d("melena", "leon", "una melena de león alrededor del cuello", 0xc07a2c, 0x6b3a18),
      d("osiconos", "jirafa", "dos osiconos en la frente", 0xd9a860, 0x3a2416),
      d("colmillos", "elefante-africano", "dos colmillos de marfil al cuello", 0xf3ead2),
      d("rayas", "cebra", "brazos y piernas rayados", 0xf4f1ea, 0x1c1a1a),
      d("penacho", "avestruz", "un penacho de plumas a la espalda", 0x2a2526, 0xf2eee6),
    ],
  },
  {
    id: "quimera-polo-dragon",
    receta: ella("t2", "melena", "platino", "azul"),
    ropa: { arriba: 0xdfeaf2, abajo: 0x6d8296, cuero: 0x3c4a58, luz: 0x9fe4ff },
    distintivos: [
      d("piel", "oso-polar", "una piel blanca sobre los hombros", 0xf6f8fa, 0xdfe6ec),
      d("astas", "reno", "las astas de un reno", 0x8a6a4c, 0xe6d8c0),
      d("colmillos", "morsa", "dos colmillos de morsa al cuello", 0xf3ead2),
      d("orejas-zorro", "zorro-artico", "orejas de zorro", 0xffffff, 0xd9b8b0),
      d("rayas", "foca-anillada", "los anillos de la foca en brazos y piernas", 0x4a5866, 0xc8d2da),
    ],
  },
  {
    id: "quimera-reino",
    receta: ella("t6", "mono", "negro", "miel"),
    ropa: { arriba: 0x4a5058, abajo: 0x6a2c22, cuero: 0x2c2a26, luz: 0xffa040 },
    distintivos: [
      d("alas", "meganeura", "cuatro alas de libélula plegadas a la espalda", 0xbfe2f2, 0x5a4a58),
      d("placas", "arthropleura", "hombreras y peto de placas rojas", 0x8e2f26, 0xd0703a),
      d("cola", "pulmonoscorpius", "una cola de escorpión", 0x59606a, 0xb8502a),
      d("antenas", "hibbertopterus", "dos antenas largas", 0xa09468),
      d("gorguera", "myriacantherpestes", "una gorguera de espinas", 0xe8d8a0, 0x4f8a72),
    ],
  },
  {
    id: "quimera-karakorum",
    receta: el("t4", "atras", "gris", "verde", "perilla"),
    ropa: { arriba: 0xe9e2d2, abajo: 0x9a8f80, cuero: 0x4a4038, luz: 0xffe6a0 },
    distintivos: [
      d("cola", "leopardo", "la cola larga y manchada del leopardo", 0xd8d0c0, 0x3a3634),
      d("alas", "buitre", "unas alas plegadas a la espalda", 0x6b5038, 0xd2b48a),
      d("cuernos", "ibice", "los cuernos curvos del íbice", 0x6a5440, 0x3e3026),
      d("barba", "markhor", "la barba larga del markhor", 0xcfc8ba),
      d("barras", "ansar", "las dos barras negras del ánsar en la nuca", 0x18181a, 0xf6f6f4),
    ],
  },
  {
    id: "quimera-fondo",
    receta: ella("t1", "atras", "platino", "gris"),
    ropa: { arriba: 0xe8b8b8, abajo: 0x6a3a4a, cuero: 0x3a2430, luz: 0xff9a9a },
    distintivos: [
      d("aletas", "pez-caracol-hadal", "aletas por orejas", 0xf4c6c4, 0xe89a9c),
      d("placas", "eurythenes-andhakarae", "hombreras y peto de placas", 0xd86a52, 0x9a3c34),
      d("brazos", "ofiura-hadal", "cinco brazos de ofiura que le nacen de la espalda", 0xe6c8a8, 0xa87858),
      d("velo", "enypniastes", "un velo rojo", 0xb02a3a, 0xe0606a),
      d("cola", "bassozetus", "una cola en punta", 0xd8a8a8, 0x8a5a62),
    ],
  },
  {
    id: "quimera-oasis",
    receta: el("t1", "flequillo", "castano", "miel"),
    ropa: { arriba: 0xd8c4b4, abajo: 0x6b4a34, cuero: 0x3a281e, luz: 0xffb040 },
    distintivos: [
      d("orejas-murcielago", "murcielago-cueva", "grandes orejas de murciélago", 0x7a5a48, 0xd8a090),
      d("branquias", "proteo", "las branquias rojas del proteo a los lados del cuello", 0xd03a3a, 0xf08a80),
      d("placas", "isopodo-cueva", "hombreras y peto de placas pálidas", 0xe6dcd0, 0xa89888),
      d("rayas", "escarabajo-cueva", "brazaletes y grebas de ámbar", 0xc8781e, 0x6a3a10),
      d("antenas", "gamba-cueva", "dos antenas largas", 0xf0c0a8),
      d("faldon", "pez-popovo", "un faldón de aletas plateadas", 0xc4ccd4, 0xf0f4f8),
    ],
  },
  {
    id: "abominacion-sabana",
    receta: el("t8", "corto", "negro", "marron", "corta"),
    ropa: { arriba: 0x8a6a6a, abajo: 0x6a4a34, cuero: 0x3a2a20, luz: 0xc8e070 },
    distintivos: [
      d("piel", "hipopotamo", "un pellejo gris sobre los hombros", 0x857278, 0xb08a8a),
      d("rayas", "jirafa", "las manchas de la jirafa en brazos y piernas", 0xd9a860, 0x7a4420),
      d("colmillos", "facoquero", "dos colmillos curvos al cuello", 0xf3ead2),
      d("copa", "acacia", "una acacia que le crece en la espalda", 0x7d9a38, 0x6a4a30),
      d("raices", "baobab", "raíces que le suben por las piernas", 0x8a7060),
    ],
  },
  {
    id: "abominacion-polo-dragon",
    receta: el("t3", "atras", "gris", "azul", "bigote"),
    ropa: { arriba: 0x7a5a44, abajo: 0x5a4636, cuero: 0x342820, luz: 0xffe070 },
    distintivos: [
      d("colmillos", "morsa", "dos colmillos de morsa al cuello", 0xf3ead2),
      d("piel", "oso-polar", "una piel blanca sobre los hombros", 0xf2f0ea, 0xd8d4c8),
      d("rayas", "reno", "polainas y mangas de pelo de reno", 0x6a5240, 0xb8a48c),
      d("manto", "musgo", "un manto de musgo", 0x6f8f34, 0x4a6a28),
      d("cojines", "saxifraga-purpura", "cojines de saxífraga en los hombros", 0xa64ac0, 0x5a7a34),
      d("flores", "amapola-svalbard", "una corona de amapolas amarillas", 0xffe04a, 0x7a9a3a),
    ],
  },
  {
    id: "abominacion-reino",
    receta: el("t5", "atras", "castano-oscuro", "azul", "corta"),
    ropa: { arriba: 0x6a5a40, abajo: 0x4a4030, cuero: 0x33281e, luz: 0x9fe070 },
    distintivos: [
      d("antenas", "meganeura", "dos antenas finas", 0x3a78c8),
      d("placas", "arthropleura", "hombreras y peto de placas rojas", 0x8e2f26, 0xd0703a),
      d("rayas", "pulmonoscorpius", "brazaletes y grebas de coraza gris", 0x59606a, 0x8a6a3a),
      d("raices", "lepidodendron", "corteza a rombos que le sube por las piernas", 0x7a6a50),
      d("copa", "psaronius", "un helecho arbóreo que le crece en la espalda", 0x5f9f34, 0x5a4030),
      d("cristales", "calamites", "cañas de cola de caballo entre los hombros", 0x6fae5a, 0xb8d88a),
    ],
  },
  {
    id: "abominacion-karakorum",
    receta: ella("t5", "mono", "castano-oscuro", "miel"),
    ropa: { arriba: 0xd8ccb4, abajo: 0x7a6a54, cuero: 0x44382c, luz: 0xffa040 },
    distintivos: [
      d("gorguera", "buitre", "la gorguera de plumas del buitre", 0xe6d2b0, 0x7a5a3a),
      d("rayas", "leopardo", "las rosetas del leopardo en brazos y piernas", 0xe0d8c8, 0x3a3634),
      d("cuernos", "ibice", "los cuernos curvos del íbice", 0x6a5440, 0x3e3026),
      d("ramas", "pino", "ramas de pino en la espalda, con sus piñas", 0x3f7a6a, 0x8a5a34),
      d("faldon", "espino", "un faldón de hojas plateadas con bayas", 0xa8b8a0, 0xf08a1e),
      d("cojines", "liquen", "costras de liquen en los hombros", 0xe0882a, 0xb8c4a0),
    ],
  },
  {
    id: "abominacion-fondo",
    receta: ella("t1", "liso", "lavanda", "gris"),
    ropa: { arriba: 0xd8c8d8, abajo: 0x6a6080, cuero: 0x3a3450, luz: 0x8af0ff },
    distintivos: [
      d("aletas", "elpidia", "papilas pálidas por orejas", 0xe8d8ea, 0xc0a8cc),
      d("placas", "eurythenes-andhakarae", "hombreras y peto de placas", 0xd86a52, 0x9a3c34),
      d("rayas", "ofiura-hadal", "brazos de ofiura enroscados en los suyos", 0xe6c8a8, 0xa87858),
      d("lirios", "bathycrinus", "una corona de lirios de mar", 0xf0d070, 0xc8a8a0),
      d("encaje", "xenofioforos", "hombreras de encaje", 0xd8ccb0, 0xa89878),
      d("plumas-luz", "umbellula", "penachos de luz en la espalda", 0x6af0e0, 0xd89ac0),
    ],
  },
  {
    id: "abominacion-oasis",
    receta: el("t1", "raya", "platino", "gris"),
    ropa: { arriba: 0xc8b8c8, abajo: 0x5a3a6a, cuero: 0x342440, luz: 0x70f0d0 },
    distintivos: [
      d("branquias", "proteo", "las branquias rojas del proteo a los lados del cuello", 0xd03a3a, 0xf08a80),
      d("placas", "escarabajo-cueva", "hombreras y peto de ámbar", 0xc8781e, 0x6a3a10),
      d("rayas", "anfipodo-cueva", "placas pálidas en brazos y piernas", 0xece0d0, 0xa89888),
      d("hongo", "hongo-gigante", "el sombrero de un hongo gigante", 0xa04ab0, 0xf0e4d0),
      d("cristales", "coral-violeta", "cristales violetas en la espalda", 0xa060ff, 0xd8b0ff),
      d("setas", "seta-luz", "setas de luz en los hombros", 0x60f0d0, 0xe8f8f0),
    ],
  },
  {
    id: "titan-sabana",
    receta: el("t6", "corto", "negro", "miel", "corta"),
    ropa: { arriba: 0x9a3a20, abajo: 0x3a1c1c, cuero: 0x24141a, luz: 0xff7a2e },
    distintivos: [
      d("volcanes", "Monte Olimpo", "un volcán en cada hombro", 0xa8482a, 0xff8a2e),
      d("grieta", "Valles Marineris", "una grieta encendida en el pecho", 0xff6a20, 0x4a1a10),
      d("lunas", "Marte", "sus dos lunas dándole vueltas", 0x9a8a80, 0x7a6a60),
    ],
  },
  {
    id: "titan-polo-dragon",
    receta: ella("t1", "liso", "platino", "azul"),
    ropa: { arriba: 0xe4f0f8, abajo: 0x22345a, cuero: 0x16203c, luz: 0x50d0ff },
    distintivos: [
      d("chorros", "Géiseres", "chorros de hielo que le nacen de la espalda", 0xf2fbff, 0x9adcf8),
      d("grietas", "Rayas de tigre", "cuatro grietas azules en el pecho", 0x2aa8f0),
      d("anillo", "Anillo E", "un anillo de hielo en la cadera", 0xd8f0ff, 0x8ac8e8),
    ],
  },
  {
    id: "titan-reino",
    receta: el("t3", "atras", "rubio", "gris", "corta"),
    ropa: { arriba: 0xe0c48a, abajo: 0x3a3048, cuero: 0x241e34, luz: 0xfff0a0 },
    distintivos: [
      d("halo", "Anillos", "los anillos por corona", 0xf0dcae, 0xb89a68),
      d("hexagono", "Hexágono", "una diadema de seis lados", 0xd8a040, 0xfff0c0),
      d("capa", "Saturno", "una capa de nubes", 0xe8d8b0, 0xc09a60),
    ],
  },
  {
    id: "titan-fondo",
    receta: ella("t7", "ondulado", "turquesa", "azul"),
    ropa: { arriba: 0x2450c8, abajo: 0x101c50, cuero: 0x0a1030, luz: 0x80d8ff },
    distintivos: [
      d("mancha", "Gran Mancha Oscura", "un huracán en el pecho", 0x0c1a58, 0xd8f0ff),
      d("cintas", "Vientos", "los vientos por capa", 0x4a90f0, 0xbfe4ff),
      d("lunas", "Tritón", "una luna rosada a su lado", 0xf0b8b0),
      d("diamantes", "Lluvia de diamantes", "una corona de diamantes", 0xdffaff, 0x9ae0ff),
    ],
  },
  {
    id: "titan-oasis",
    receta: ella("t4", "corto", "cobrizo", "verde"),
    ropa: { arriba: 0xe0b830, abajo: 0x4a2030, cuero: 0x281420, luz: 0xff7020 },
    distintivos: [
      d("penachos", "Volcanes", "penachos de azufre en los hombros", 0xf0e060, 0xff6a20),
      d("rayas", "Azufre", "costras de azufre en brazos y piernas", 0xf0d840, 0xb03a1e),
      d("lago", "Lagos de lava", "un lago de lava en el pecho", 0xff7a1a, 0x1c1214),
    ],
  },
  {
    id: "quimera-earth-medium",
    receta: el("t6", "atras", "castano-oscuro", "miel", "corta"),
    ropa: { arriba: 0x66703a, abajo: 0x4a4028, cuero: 0x33281c, luz: 0xffc02a },
    distintivos: [
      d("colmillos", "tiranosaurio", "dos colmillos de tiranosaurio al cuello", 0xf3ead2),
      d("cuernos", "triceratops", "los cuernos del tricerátops", 0xefe3c0, 0x8a7450),
      d("placas", "anquilosaurio", "hombreras y peto de placas de hueso", 0xe0cc9c, 0x8a7450),
      d("penacho", "anzu", "un penacho de plumas azules a la espalda", 0x1f5a78, 0x6ad0d8),
      d("rayas", "edmontosaurio", "las franjas del edmontosaurio en brazos y piernas", 0xa08050, 0x2c3320),
    ],
  },
  {
    id: "quimera-selva",
    receta: ella("t6", "rizado", "negro", "verde"),
    ropa: { arriba: 0xd89038, abajo: 0x2f3a30, cuero: 0x1f241c, luz: 0xb8e04a },
    distintivos: [
      d("rayas", "jaguar", "las rosetas del jaguar en brazos y piernas", 0xd89038, 0x1a1512),
      d("placas", "caiman-negro", "hombreras y peto de escudos de caimán", 0x2f3a30, 0x59664a),
      d("alas", "hoatzin", "las alas del hoatzin plegadas a la espalda", 0x6a3a1e, 0xe8c888),
      d("faldon", "pirarucu", "un faldón de escamas rojas", 0xc43a2a, 0x2c3a34),
    ],
  },
  {
    id: "abominacion-earth-medium",
    receta: el("t7", "corto", "gris", "miel", "candado"),
    ropa: { arriba: 0x6a6a3c, abajo: 0x7a3a24, cuero: 0x3a2a1e, luz: 0xffb0d0 },
    distintivos: [
      d("gorguera", "paquicefalosaurio", "una gorguera de púas de hueso", 0xe8dcb8, 0xc86a3a),
      d("placas", "anquilosaurio", "hombreras y peto de placas", 0xe0cc9c, 0x8a7450),
      d("rayas", "aquerorraptor", "mangas y grebas de plumas azules", 0x2a5a78, 0xd8d0b8),
      d("raices", "secuoya-k", "raíces rojas que le suben por las piernas", 0x8a4a30),
      d("copa", "cicada-k", "una cícada que le crece en la espalda", 0x5f9f34, 0x5a4030),
      d("flores", "magnolia-k", "una corona de magnolias", 0xf6d8e0, 0x3a6a30),
    ],
  },
  {
    id: "abominacion-selva",
    receta: el("t5", "raya", "negro", "verde", "perilla"),
    ropa: { arriba: 0x2f3a30, abajo: 0x6a6a50, cuero: 0x22281e, luz: 0xff9a3a },
    distintivos: [
      d("colmillos", "caiman-negro", "dos colmillos de caimán al cuello", 0xf3ead2),
      d("rayas", "jaguar", "las rosetas del jaguar en brazos y piernas", 0xd89038, 0x1a1512),
      d("raices", "ceiba", "raíces de ceiba que le suben por las piernas", 0xb8ae92),
      d("manto", "victoria-regia", "un manto de hojas de victoria regia", 0x6fb83a, 0xb04a5a),
      d("ramas", "heliconia", "hojas de heliconia en la espalda, con sus espigas naranjas", 0x3f9a34, 0xf08a2a),
      d("faldon", "liana", "un faldón de lianas", 0x4f8a34, 0x86b84a),
    ],
  },
  {
    id: "titan-earth-medium",
    receta: ella("t3", "atras", "gris", "azul"),
    ropa: { arriba: 0xcfc9bc, abajo: 0x22264a, cuero: 0x181a34, luz: 0x9fe0ff },
    distintivos: [
      d("halo", "la Luna", "un halo de luz de la Tierra", 0x8fd0ff, 0xd8ecff),
      d("mancha", "Tycho", "un cráter claro en el pecho, con sus rayos", 0x8a8478, 0xfffbf0),
      d("capa", "Mares lunares", "una capa del color de los mares de la Luna", 0x4e4c50, 0x2a2a34),
      d("lunas", "Cráteres", "dos rocas con cráteres a su lado", 0xcfc9bc, 0xa39e94),
    ],
  },
];

export const formaHumana = (id: string): FormaHumana | undefined => FORMAS_HUMANAS.find((f) => f.id === id);
