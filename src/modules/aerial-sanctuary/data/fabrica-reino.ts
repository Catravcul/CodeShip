import type { Procedure } from "@modules/sanctuary-one/data/retos";
import { DIAS_FABRICA } from "@modules/imports/domain/fabricacion";
import { fact } from "./sources";

/**
 * THE FACTORY OF THE KINGDOM (T123, D160; Berón 2026-12-14: «no entiendo porque dices que no necesitamos la fábrica de
 * compuestos, dices que se hacen en la tierra? En mi mente eso significa que se hacen en sanctuary3 para aprovechar las
 * instalaciones de cohetes y hacer envíos y recibos directos, también pensé en que se hagan en sanctuary1 pero crearía el
 * traslado de los componentes a sanctuary3 no?»). It corrects D140 (T107 had answered «se fabrica en la Tierra», the real
 * planet): what the 6 orders (parts, components and whole ships) is made in the 3's kingdom, beside the launch pad, as
 * SpaceX builds Starship at Starbase beside its pads. Four floors on the Starship tower's columns (D139: part of the
 * launch pad; their columns come up from the sea, D144): the foundry and structures, the engines, the composites, and
 * integration and testing. docs/design/recepcion-s6.md §La fábrica.
 */

const STARFACTORY = "New Atlas (2024), Starfactory: ~9 290 m² de nave en Starbase, junto a las plataformas; objetivo, una Starship al día: https://newatlas.com/space/starfactory-starbase-starship-megaship-factory";
const NSF = "NASASpaceflight (2026-03), «From Steel Rolls to Starship at the Starfactory»: de la bobina al anillo, siete secciones por nave, robots que cortan, sueldan y ponen las losetas, apilado en la Mega Bay y prueba con nitrógeno líquido: https://www.nasaspaceflight.com/2026/03/steel-rolls-to-starship/";
const MICHOUD = "NASA, Michoud: la Vertical Assembly Center (52 m de alto, 24 m de ancho) suelda por fricción el núcleo del SLS (8,4 m); la soldadora vertical, tres pisos y 150 t, une paneles de aluminio 2219 en barriles: https://www.nasa.gov/content/worlds-largest-spacecraft-welding-tool-for-space-launch-system";
const RUTHERFORD = "3D Printing Industry (2025): el Rutherford n.º 1 000 en Long Beach; sus piezas grandes se imprimen en un día con máquinas de EOS, Nikon SLM y Renishaw; ~200 al año; 35 kg y 24 kN: https://3dprintingindustry.com/news/rocket-labs-3d-printed-engine-hits-1000-units-251599/";
const ELECTRON = "CompositesWorld: el Electron, todo de fibra de carbono (17 m, 1,2 m de diámetro), con tanques de carbono para el oxígeno líquido: https://compositesworld.com/articles/rocket-lab-all-composite-electron-launch-vehicle";
const TVAC = "ESA (2024-10): MetOp-SG-B1 en la cámara de vacío térmico de Airbus en Toulouse, nitrógeno líquido a −192 °C, un mes de prueba: https://www.esa.int/ESA_Multimedia/Images/2024/10/MetOp-SG-B1_enters_the_thermal-vacuum_chamber";
const SHAKER = "ESA (2023-02): Biomass en el agitador de Airbus en Toulouse (vibración y ruido del lanzamiento): https://www.esa.int/ESA_Multimedia/Images/2023/02/Shaking_Biomass";
const SRC_DOC = "docs/design/recepcion-s6.md §La fábrica";

/** The real facts the factory stands on. */
export const FABRICA = {
  starfactoryM2: fact(9290, "real", STARFACTORY, "100 000 pies²"),
  anilloM: fact(9, "real", NSF, "el diámetro de la Starship y del Super Heavy"),
  vacM: fact({ alto: 52, ancho: 24 }, "real", MICHOUD, "170 × 78 pies"),
  rutherfordKg: fact(35, "real", RUTHERFORD),
  rutherfordKN: fact(24, "real", RUTHERFORD, "la versión del nivel del mar"),
  electron: fact({ altoM: 17, diametroM: 1.2 }, "real", ELECTRON),
  tvacC: fact(-192, "real", TVAC, "el forro de nitrógeno líquido; la prueba dura un mes"),
} as const;

/**
 * Why in the kingdom and not in the 1 (D160, nuestro, as Berón reasoned): made where it is launched, nothing travels
 * between sanctuaries; Starbase builds beside its pads for the same reason (the stages are 9 m wide: by road they need
 * the pads next door). And what comes back (repairs, returns) is caught by the tower and goes straight to its workshop.
 */
export const POR_QUE_EN_EL_REINO = [
  "Se fabrica donde se lanza: la pieza o la nave sale del taller a la integración de cargas o a la torre sin viajar; como en Starbase, donde la Starfactory está junto a las plataformas porque una etapa de 9 m no cabe por una carretera (real)",
  "En el 1 habría que subir cada pieza 40 km hasta el reino: otro transporte y otro riesgo por pedido (nuestro)",
  "Lo que vuelve del 6 para reparar lo caza la torre y baja por el tronco a sus talleres, sin salir del lanzacohetes (nuestro)",
] as const;

/**
 * What it is made from and where it comes from (D160). The 6's asteroids give the metal (M-type: iron-nickel, as iron
 * meteorites; celestial/domain/resources.ts «Iron-nickel») and the chromite of the stony ones; the island gives water
 * and its power; what neither gives (carbon fibre, chips) is bought, as every real factory buys it.
 */
export const MATERIAS: readonly { readonly que: string; readonly de: "santuario 6" | "isla del 3" | "proveedores"; readonly para: string; readonly etiqueta: "real" | "nuestro" }[] = [
  { que: "Hierro-níquel de asteroides de tipo M (kamacita y taenita, como los meteoritos de hierro)", de: "santuario 6", para: "el acero de los anillos y las cúpulas (el horno de vacío lo alea con el cromo)", etiqueta: "nuestro" },
  { que: "Cromita de los asteroides rocosos (las condritas la llevan)", de: "santuario 6", para: "el cromo del acero inoxidable (304L: ~18 % de cromo, ~8 % de níquel)", etiqueta: "nuestro" },
  { que: "Agua de mar desalada y la energía de los molinos", de: "isla del 3", para: "refrigerar hornos e impresoras, el chorro del escáner, el vapor del autoclave", etiqueta: "nuestro" },
  { que: "Fibra de carbono y resina epoxi (preimpregnado)", de: "proveedores", para: "las etapas y tanques de carbono, como el Electron", etiqueta: "real" },
  { que: "Polvo de titanio y de superaleación de níquel", de: "proveedores", para: "las piezas impresas de los motores (Carpenter Technology lo da a Rocket Lab)", etiqueta: "real" },
  { que: "Electrónica, chips y paneles solares", de: "proveedores", para: "las naves pequeñas que se integran en la sala limpia", etiqueta: "real" },
];

/** The factory's floors (D139: on the Starship tower's columns, part of the launch pad), as sanctuary 1's FloorSpecs. */
export const PISOS_FABRICA = {
  estructuras: { name: "Fábrica · fundición y estructuras", desc: "El metal que manda el 6 se funde en el horno de vacío, se lamina en bobinas y se suelda en anillos de 9 m y cúpulas, como en la Starfactory; la soldadora por fricción une barriles de aluminio, como la de Michoud", furnish: "fab-estructuras" },
  motores: { name: "Fábrica · motores", desc: "Impresoras de metal en argón, como las del Rutherford de Rocket Lab: cámaras, inyectores y bombas; la fresadora de cinco ejes las acaba y el tomógrafo las mira por dentro; Rutherford y Raptor en sus soportes", furnish: "fab-motores" },
  compuestos: { name: "Fábrica · compuestos de carbono", desc: "El preimpregnado congelado, la sala limpia del encintado, el robot que pone la fibra sobre el molde, el autoclave de 4 × 12 m y el escáner de ultrasonidos; una etapa del Electron de carbono en su cuna", furnish: "fab-compuestos" },
  ait: { name: "Fábrica · integración y pruebas", desc: "Como las salas de Airbus en Toulouse: naves pequeñas en sus carros en la sala limpia ISO 8, la mesa de masas, el agitador del lanzamiento y la cámara de vacío térmico (−192 °C); y el control de producción con los pedidos del 6", furnish: "fab-ait" },
} as const;

/**
 * The flow both ways through the factory (D160, nuestro the order; each step's equipment, real): the order of the 6 →
 * production control → workshops → integration and testing → payload integration (39A) or the tower's stack → launch →
 * the 6; and back: what the tower catches for repair goes to the ships' workshop and, its parts, to the factory.
 */
export const FLUJO_FABRICA: readonly { readonly sentido: "subida" | "bajada"; readonly paso: string; readonly donde: string }[] = [
  { sentido: "subida", paso: "Llega el pedido del 6 y el control de producción abre su orden (lo que es: suministros, pieza o nave)", donde: "Fábrica · integración y pruebas (control de producción)" },
  { sentido: "subida", paso: "El metal del 6 se funde, se lamina y se suelda en anillos, cúpulas y barriles", donde: "Fábrica · fundición y estructuras" },
  { sentido: "subida", paso: "Las piezas de carbono se encintan y se curan en el autoclave", donde: "Fábrica · compuestos de carbono" },
  { sentido: "subida", paso: "Los motores se imprimen, se mecanizan y se miran por dentro", donde: "Fábrica · motores" },
  { sentido: "subida", paso: "Se integra y se prueba: sala limpia, masas, vibración y vacío térmico", donde: "Fábrica · integración y pruebas" },
  { sentido: "subida", paso: "Se mete en su nave (Dragon, Cygnus) o en la bodega de la Starship, que la torre apila", donde: "sala de integración de cargas (39A) o torre de la Starship" },
  { sentido: "bajada", paso: "La torre caza lo que vuelve del 6 para reparar; baja por el tronco a sus talleres", donde: "torre de la Starship y taller de naves del 6" },
  { sentido: "bajada", paso: "Las piezas que no se arreglan en el taller vuelven a la fábrica: se rehacen o se funden de nuevo", donde: "Fábrica · motores y fundición" },
];

/** How long each kind of order stays in the factory (the 6's clock: imports/domain/fabricacion.ts), days. */
export const DIAS_EN_FABRICA = DIAS_FABRICA;

const r = (q: Omit<Procedure, "reality">): Procedure => ({ reality: "real", ...q });

/** The factory's challenges (the orange button at each machine; traced as their compounds, data/retos-trazos.ts). */
export const RETOS_FABRICA: Readonly<Record<string, Procedure>> = {
  "fabrica-fundir": r({ id: "s3-fabrica-fundir", title: "Fundir el hierro-níquel del 6 en acero inoxidable", kind: "procesar", reward: "fuerza", palabra: "Fundir", scenario: "Han llegado lingotes de hierro-níquel de un asteroide de tipo M: hay que hacer acero inoxidable para los anillos de un pedido del 6", steps: ["pesa los lingotes y lee su análisis (cuánto níquel traen)", "calcula el cromo que falta para un 18 %", "carga el crisol y cierra el horno", "haz el vacío antes de calentar", "funde por inducción y añade el cromo", "toma una muestra y analízala", "cuela el acero en sus lingoteras"], wrong: ["funde al aire, sin vacío", "cuela sin analizar la muestra"], source: `${NSF}; Wikipedia, «Vacuum induction melting»; ${SRC_DOC}` }),
  "fabrica-soldar": r({ id: "s3-fabrica-soldar", title: "Soldar un anillo de la Starship y probarlo", kind: "trabajar", reward: "fuerza", palabra: "Soldar", scenario: "Una chapa de la bobina, cortada a medida, se curva en un anillo de 9 m: la junta se suelda en argón y se prueba", steps: ["corta la chapa a su largo", "cúrvala en la mesa giratoria", "limpia los bordes de la junta", "suelda la junta con el robot y el gas argón", "mira la soldadura con rayos X", "apila el anillo en su sección", "prueba la sección con nitrógeno líquido"], wrong: ["suelda sin gas de protección", "apila sin mirar la soldadura"], source: `${NSF}; ${MICHOUD}; ${SRC_DOC}` }),
  "fabrica-imprimir": r({ id: "s3-fabrica-imprimir", title: "Imprimir la cámara de combustión de un motor", kind: "procesar", reward: "fuerza", palabra: "Imprimir", scenario: "Un pedido del 6 lleva un motor: su cámara y sus inyectores se imprimen en metal", steps: ["carga el polvo de superaleación en la impresora", "llena la cámara de argón", "imprime capa a capa con el láser", "saca la pieza y quita el polvo", "tómala en el tomógrafo por dentro", "acábala en la fresadora de cinco ejes", "móntala en el motor y pruébala"], wrong: ["imprime con aire en la cámara", "monta la pieza sin tomografía"], source: `${RUTHERFORD}; ${SRC_DOC}` }),
  "fabrica-curar": r({ id: "s3-fabrica-curar", title: "Encintar y curar un tanque de fibra de carbono", kind: "procesar", reward: "fuerza", palabra: "Autoclave", scenario: "El tanque de una etapa de carbono, como los del Electron: la fibra se pone sobre el molde y se cura", steps: ["saca el preimpregnado del congelador y deja que se temple", "el robot pone las cintas sobre el molde", "cubre la pieza con la bolsa de vacío", "métela en el autoclave", "cura con presión y calor su tiempo", "desmóldala y pásala por los ultrasonidos"], wrong: ["encinta el preimpregnado aún congelado", "cura sin bolsa de vacío"], source: `${ELECTRON}; ${SRC_DOC}` }),
  "fabrica-pruebas": r({ id: "s3-fabrica-pruebas", title: "Probar una nave para el 6: vibración y vacío térmico", kind: "trabajar", reward: "compania", palabra: "Pruebas", scenario: "Una nave pequeña pedida por el 6 está montada: antes de integrarla hay que probar que aguanta el lanzamiento y el espacio", steps: ["pésala y mide su centro de gravedad", "atorníllala a la mesa del agitador", "vibra en los tres ejes como el lanzamiento", "revisa que no se ha soltado nada", "métela en la cámara de vacío térmico", "haz el vacío y enfría con nitrógeno líquido", "cicla frío y calor con las lámparas", "sácala y llévala a la integración de cargas"], wrong: ["métela en vacío sin vibrarla antes", "intégrala sin la prueba térmica"], source: `${TVAC}; ${SHAKER}; ${SRC_DOC}` }),
};

/** Each factory machine: the floor it stands on (its furnish), its label and its challenge. */
export const MAQUINAS_FABRICA: readonly { readonly furnish: string; readonly id: string; readonly label: string; readonly what: string; readonly dx: number }[] = [
  { furnish: "fab-estructuras", id: "fabrica-fundir", label: "Horno de inducción al vacío", what: "Fundir el hierro-níquel del 6 en acero inoxidable", dx: -4 },
  { furnish: "fab-estructuras", id: "fabrica-soldar", label: "Anillo de la Starship en su mesa giratoria", what: "Soldar un anillo de 9 m y probarlo", dx: 4 },
  { furnish: "fab-motores", id: "fabrica-imprimir", label: "Impresoras de metal", what: "Imprimir la cámara de un motor", dx: -4 },
  { furnish: "fab-compuestos", id: "fabrica-curar", label: "Autoclave", what: "Encintar y curar un tanque de carbono", dx: -4 },
  { furnish: "fab-ait", id: "fabrica-pruebas", label: "Control de producción y cámara de vacío térmico", what: "Probar una nave para el 6 (y ver en qué taller va cada pedido)", dx: -4 },
];
