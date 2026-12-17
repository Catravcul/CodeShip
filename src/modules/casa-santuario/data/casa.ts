/**
 * LA CASA SANTUARIO (Berón 2026-12-17): el edificio autosuficiente del santuario 8, en la Tierra, «como si fuera un
 * sanctuary»: campos para cosechar, hospital, residencia (un pasillo con una habitación por residente), acogida de perros
 * y de gatos, yoga y gimnasio, con su exterior. Es la base de los compartimentos por plantas y de las construcciones que
 * producirán guerreros, avances y recursos en el macrocosmos.
 *
 * Diseño aprobado con las referencias de Berón (sus 22 fotos del 2026-12-17): torre de cristal con terrazas voladas
 * llenas de jardín, granja vertical con LED morado, huerto en tierra, habitación de hospital luminosa, parque de perros
 * con piscina en forma de hueso y terraza de agility, sala de gatos con repisas y casitas de madera, gimnasio oscuro con
 * jaulas y otro con patio de árbol y ventanales, yoga de madera con ventanal al bosque, velas y madera tallada, y la
 * residencia clásica (lámpara de araña, molduras, cortinas pesadas). Lámina: docs/design/casa-santuario.md.
 *
 * Cada dato lleva su etiqueta: real (con fuente), nuestro (distribución del juego) o propuesta (el macrocosmos, que se
 * decide en su propio hilo).
 */
export type Etiqueta = "real" | "nuestro" | "propuesta";

export interface Dato<T> {
  readonly v: T;
  readonly etiqueta: Etiqueta;
  readonly fuente?: string;
}

const real = <T>(v: T, fuente: string): Dato<T> => ({ v, etiqueta: "real", fuente });
const nuestro = <T>(v: T): Dato<T> => ({ v, etiqueta: "nuestro" });

export const FUENTES = {
  boscoVerticale: "Bosco Verticale, Stefano Boeri (Milán, 2014): árboles en balcones volados; AIPH Case Study, https://aiph.org/wp-content/uploads/2020/12/AIPH_Case-Studies_Bosco-Verticale_FINAL.pdf",
  aerofarms: "AeroFarms, Newark (NJ): bastidores de cultivo aeropónico en vertical bajo LED, https://www.aerofarms.com",
  pasona: "Pasona Urban Farm (Tokio, Kono Designs 2010): oficina con arrozal y huerto dentro, https://www.dezeen.com/2013/09/12/pasona-urban-farm-by-kono-designs/",
  nft: "Nutrient Film Technique: canales con una lámina de solución nutritiva recirculada (Cooper 1979; FAO, Soilless culture)",
  fgi: "FGI Guidelines for Design and Construction of Hospitals (2022): habitación individual con ≥ 11,1 m² libres y 1,2 m a cada lado de la cama",
  battersea: "Battersea Dogs & Cats Home (Londres): kennels con frente de vidrio y cabañas para gatos, https://www.battersea.org.uk",
  isfm: "ISFM Cat Friendly Clinic / Cats Protection: estantes y escondites a varias alturas, un arenero por gato más uno",
  agility: "FCI Agility Regulations (2018): vallas, túnel de 60 cm de diámetro, eslalon de 12 palos a 60 cm",
  iyengar: "Iyengar yoga: pared de cuerdas y accesorios (bloques, cinturones, bolsters), Light on Yoga",
  hotel: "Suites de hotel de lujo: 45–75 m² (Aman, Four Seasons); pasillos de 1,8–2,4 m",
  ascensor: "EN 81-20: cabina de 1 100 × 2 100 mm para camilla y 13 personas",
} as const;

/** La planta del edificio (cada planta, la misma placa). */
export const PLACA = {
  ancho: real(38, FUENTES.hotel),
  fondo: nuestro(20),
  /** Altura de planta a planta (m): 4,2 (lujo, con techos de 3,4 libres). */
  alto: nuestro(4.2),
  /** Terraza volada alrededor de cada planta (m), como el Bosco Verticale (3,25 m). */
  vuelo: real(3, FUENTES.boscoVerticale),
} as const;

/** El núcleo (ascensores y escalera) en el extremo oeste, a todo el fondo. */
export const NUCLEO = { x0: -19, x1: -15 } as const;

export type PlantaId = "p0" | "p1" | "p2" | "p3" | "p4" | "p5" | "p6" | "p7" | "p8" | "cubierta";
export type SalaId = "vestibulo" | "perros" | "granja" | "invernadero" | "huerto" | "gatos" | "hospital" | "residencia" | "sala-comun" | "gimnasio" | "yoga" | "agility" | "energia";

/** Lo que Berón pidió que tenga (la prueba de inventario lo vigila). */
export const PEDIDO: readonly SalaId[] = ["granja", "huerto", "hospital", "residencia", "perros", "gatos", "yoga", "gimnasio"];

/** Su papel en el macrocosmos (propuesta: Berón decide en el hilo del macrocosmos). */
export interface Macro {
  readonly rol: "recursos" | "cuartel" | "suministro" | "curacion" | "entrenamiento" | "avance";
  readonly que: string;
}

export interface Planta {
  readonly id: PlantaId;
  /** Número de planta (0 = calle). */
  readonly n: number;
  readonly nombre: string;
  readonly desc: string;
  readonly salas: readonly SalaId[];
  readonly macro: Dato<Macro>;
  readonly fuente: string;
}

const macro = (rol: Macro["rol"], que: string): Dato<Macro> => ({ v: { rol, que }, etiqueta: "propuesta" });

export const PLANTAS: readonly Planta[] = [
  { id: "p0", n: 0, nombre: "Vestíbulo y acogida de perros", desc: "Recepción, y el parque de los perros: césped, piscina en forma de hueso, sus suites con frente de vidrio y una caseta", salas: ["vestibulo", "perros"], macro: macro("cuartel", "Fauna en forma humana, guerreros de nivel 1"), fuente: FUENTES.battersea },
  { id: "p1", n: 1, nombre: "Granja vertical", desc: "Bastidores de 8 bandejas bajo LED morado, como AeroFarms; tanques de solución nutritiva", salas: ["granja"], macro: macro("recursos", "Alimento"), fuente: FUENTES.aerofarms },
  { id: "p2", n: 2, nombre: "Invernadero y huerto", desc: "Dentro, canales hidropónicos NFT con lechugas; fuera, en la terraza, el huerto en tierra con sus bancales y carteles", salas: ["invernadero", "huerto"], macro: macro("recursos", "Alimento"), fuente: FUENTES.nft },
  { id: "p3", n: 3, nombre: "Acogida de gatos", desc: "Suelo de césped, repisas y puentes en las paredes, árboles rascadores, casitas de madera y hamacas", salas: ["gatos"], macro: macro("cuartel", "Fauna en forma humana, guerreros de nivel 1"), fuente: FUENTES.isfm },
  { id: "p4", n: 4, nombre: "Hospital", desc: "Control de enfermería y cuatro habitaciones luminosas con ventanal, cama eléctrica, cabecero con monitor y sillón", salas: ["hospital"], macro: macro("curacion", "Devuelve la energía a los guerreros tras la guerra"), fuente: FUENTES.fgi },
  { id: "p5", n: 5, nombre: "Residencia A", desc: "Pasillo con siete suites clásicas (lámpara de araña, molduras, cortinas pesadas) y la sala común", salas: ["residencia", "sala-comun"], macro: macro("suministro", "Tope de tropas"), fuente: FUENTES.hotel },
  { id: "p6", n: 6, nombre: "Residencia B", desc: "Pasillo con ocho suites clásicas", salas: ["residencia"], macro: macro("suministro", "Tope de tropas"), fuente: FUENTES.hotel },
  { id: "p7", n: 7, nombre: "Gimnasio", desc: "Zona de fuerza oscura con jaulas y discos, fila de cintas ante el ventanal y un patio de cristal con su árbol", salas: ["gimnasio"], macro: macro("entrenamiento", "Entrena guerreros de nivel 2"), fuente: FUENTES.hotel },
  { id: "p8", n: 8, nombre: "Shala de yoga", desc: "Tarima de madera, ventanal al bosque, esterillas con cojines, plantas y velas, paneles de madera tallada y pared de cuerdas", salas: ["yoga"], macro: macro("avance", "Hechizos y concentración"), fuente: FUENTES.iyengar },
  { id: "cubierta", n: 9, nombre: "Cubierta", desc: "Terraza de agility de los perros (vallas, túnel, eslalon, rampa) bajo un toldo, paneles solares y colmenas", salas: ["agility", "energia"], macro: macro("recursos", "Energía"), fuente: FUENTES.agility },
];

/** Quién vive en cada suite, del reparto de personajes (santuarios-canon/personajes). Berón aún decide si cada una se decora según su residente: pendientes). */
export const RESIDENTES: readonly string[] = ["Doménica", "Kushal", "Lizmibet", "Irosene", "Gohageneis", "Linduarda", "Goluis", "Nesvitor", "Amykhuz", "Karen", "Alicita", "Ducristin", "Josedrilo", "Maite", "Shalva"];

/** La suite (m): 8,5 × 8,8, unos 75 m² (suites de hotel de lujo: 45–75 m²). */
export const SUITE = { ancho: real(8.5, FUENTES.hotel), fondo: nuestro(8.8), pasillo: real(2.4, FUENTES.hotel) } as const;

/** El ascensor: la cabina de camilla (EN 81-20). */
export const CABINA = { ancho: real(1.1, FUENTES.ascensor), fondo: real(2.1, FUENTES.ascensor) } as const;
