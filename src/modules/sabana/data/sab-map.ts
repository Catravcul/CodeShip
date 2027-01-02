/**
 * SANTUARIO 01 · LA SABANA (SAB-MAP-001), el diseño de Berón (dossier SAB-MAP-001 V1.0, láminas 05 a 13; carpeta
 * `sabana-modelo-3d`). Todo es NUESTRO (ficción del proyecto): el mapa no copia un lugar real. Lo que el dossier da como
 * hipótesis se marca aquí como hipótesis; lo que las láminas dejan en conflicto se guarda como alternativa, sin decidir.
 *
 * Ejes del juego: x al este, z al sur (el norte es −z), metros. El dossier usa X al este e Y al norte: z = −Y.
 */
export const FUENTES_SAB_MAP = {
  dossier: "SAB-MAP-001 Dossier Codex V1.0 (Berón, 2026): DOSSIER_SAB_MAP.md",
  relieve: "Lámina 07 «relieve desnudo» (prioridad para el relieve) y lámina 10 «hidrografía» (prioridad para el agua)",
  sectores: "Lámina 09 «sectorización y carga dinámica»",
  edificios: "Lámina 11 «emplazamientos» (la más reciente; la 06 trae coordenadas antiguas, se guardan como alternativa)",
  flora: "Lámina 03 «flora» y lámina 04 «hábitats»",
  etiqueta: "nuestro",
} as const;

export const SAB_MAP = {
  id: "SAB-MAP-001",
  nombre: "Santuario 01 · La Sabana",
  /** Side of the map, m (hypothesis of the dossier: 8 × 8 km). */
  lado: 8000,
  medio: 4000,
  /** Sectors of 1 km: columns A–H west to east, rows 1–8 north to south; subcells of 250 m. */
  sector: 1000,
  subcelda: 250,
  /** Detail radii by distance, m (hypothesis of the dossier, plate 09). */
  lod: { cerca: 500, medio: 1500 },
  /** The sun of an East African savanna (hypothesis of ours: the design does not fix a latitude). */
  lat: -2.3,
  /** Everything living at twice its size, as in the rest of the sanctuaries. */
  escalaVida: 2,
} as const;

export interface EstacionSabana {
  readonly id: "seca" | "lluvias";
  readonly nombre: string;
  /** The sun's declination, degrees. */
  readonly declinacion: number;
  /** 0 dry gold … 1 green. */
  readonly verde: number;
  /** How far the water stands under its full level, m (lake and rivers). */
  readonly bajaLago: number;
  readonly bajaRio: number;
  /** The seasonal pans hold water. */
  readonly charcas: boolean;
  /** How much of the sky the clouds take, 0 … 1 (fair-weather cumulus in the dry season; heavier in the rains). */
  readonly nubes: number;
}
export const ESTACIONES_SABANA: readonly EstacionSabana[] = [
  { id: "seca", nombre: "La estación seca (agosto)", declinacion: 14, verde: 0.12, bajaLago: 0.6, bajaRio: 0.5, charcas: false, nubes: 0.3 },
  { id: "lluvias", nombre: "Las lluvias (abril)", declinacion: 9, verde: 0.85, bajaLago: 0, bajaRio: 0, charcas: true, nubes: 0.62 },
];

const COLS = "ABCDEFGH";
/** The sector of a point («D4»), or undefined off the map. */
export function sectorDe(x: number, z: number): string | undefined {
  const c = Math.floor((x + SAB_MAP.medio) / SAB_MAP.sector);
  const f = Math.floor((z + SAB_MAP.medio) / SAB_MAP.sector);
  if (c < 0 || c > 7 || f < 0 || f > 7) return undefined;
  return `${COLS[c]}${f + 1}`;
}
/** The centre of a sector («D4» → x, z). */
export function centroSector(id: string): { x: number; z: number } {
  const c = COLS.indexOf(id[0]!);
  const f = Number(id.slice(1)) - 1;
  return { x: -3500 + 1000 * c, z: -3500 + 1000 * f };
}
export const SECTORES: readonly string[] = Array.from({ length: 64 }, (_, i) => `${COLS[i % 8]}${Math.floor(i / 8) + 1}`);

export interface Emplazamiento {
  readonly id: string;
  readonly nombre: string;
  /** What the dossier says of it (zone of the master document; state). */
  readonly estado: string;
  readonly sector: string;
  readonly x: number;
  readonly z: number;
  /** Flat ground kept for it, m; and the reserve around where nothing heavy is planted, m. */
  readonly claro: number;
  readonly reserva: number;
  /** Where its door looks (radians from +z, towards +x): 0 = south. */
  readonly mira: number;
  /** The other site the plates give for it, undecided. */
  readonly alternativa?: { readonly sector: string; readonly x: number; readonly z: number; readonly porque: string };
  /** It stands in its own lake (BIO-001): its site is water, not a levelled clearing. */
  readonly enLago?: boolean;
  /** Built in the game already (its exterior is drawn at its site). */
  readonly hecho: boolean;
}
/**
 * Where each building goes (plate 11, provisional): far apart, so that only one heavy exterior is ever near. Each one's
 * interior is another scene: from outside only the exterior, from inside only the room. The Matriz's clearing is the
 * widest: its three trees span 260 m and its model's ground (roots, spring and lake) reaches 185 m from its middle.
 */
export const EMPLAZAMIENTOS: readonly Emplazamiento[] = [
  { id: "SAB-001", nombre: "Entrenamiento físico", estado: "Modelo del autor", sector: "C7", x: -1500, z: 2500, claro: 110, reserva: 200, mira: 0, hecho: true },
  { id: "SAB-002", nombre: "Formación intelectual", estado: "Desarrollo técnico: su variación nueva (Biblioteca SAB-002 V1.0)", sector: "D2", x: -500, z: -2500, claro: 120, reserva: 200, mira: 0, hecho: true },
  { id: "SAB-003", nombre: "Matriz Fundacional", estado: "Concepto aprobado", sector: "B2", x: -2500, z: -2450, claro: 200, reserva: 280, mira: 0, alternativa: { sector: "E5", x: 950, z: 950, porque: "La lámina 06 la pone en E5; la 11, en la meseta del noroeste, donde está hoy su modelo. Sin aprobar el traslado" }, hecho: true },
  { id: "SAB-004", nombre: "Residencias", estado: "Concepto aprobado", sector: "B4", x: -2500, z: -250, claro: 170, reserva: 250, mira: 0, hecho: true },
  { id: "SAB-005", nombre: "Convivencia", estado: "Referencia documentada", sector: "F7", x: 1500, z: 2500, claro: 210, reserva: 300, mira: 0, hecho: true },
  { id: "SAB-006", nombre: "Alimentación", estado: "Desarrollo técnico: su modelo, de las láminas (medidas de la imagen, provisionales)", sector: "G3", x: 2050, z: -1250, claro: 210, reserva: 300, mira: 0, hecho: true },
  { id: "SAB-007", nombre: "Agricultura vertical", estado: "Exterior V1.0 aprobado (dossier V1.1)", sector: "G5", x: 2300, z: 850, claro: 110, reserva: 200, mira: 0, hecho: false },
  { id: "SAB-008", nombre: "Cultivo celular", estado: "Concepto provisional: emplazamiento candidato, sin excavar", sector: "B6", x: -2700, z: 1250, claro: 90, reserva: 180, mira: 0, hecho: false },
  { id: "BIO-001", nombre: "Comandante del Agua", estado: "Núcleo independiente, con lago propio", sector: "D4", x: -150, z: -420, claro: 100, reserva: 200, mira: 0, alternativa: { sector: "E2", x: 500, z: -2500, porque: "La lámina 06 lo pone en E2; la 11, en la cuenca central. Sin aprobar el traslado" }, enLago: true, hecho: true },
];
export const emplazamiento = (id: string): Emplazamiento | undefined => EMPLAZAMIENTOS.find((e) => e.id === id);

/** Where she first stands when the savanna opens: south of SAB-002, far enough to see its three trees whole. */
export const LLEGADA: { readonly x: number; readonly z: number } = (() => {
  const e = emplazamiento("SAB-002")!;
  return { x: e.x + 60, z: e.z + 330 };
})();

/** The habitats of the dossier (FAU-001 … 022), by group; where each family lives: domain/habitats.ts. */
export const HABITATS_SAB_MAP: readonly { readonly codigos: string; readonly quienes: string; readonly que: string }[] = [
  { codigos: "FAU-001, 006, 012, 021", quienes: "Leones, hienas, leopardos y licaones", que: "refugios, madrigueras, árboles y corredores" },
  { codigos: "FAU-002, 009, 010", quienes: "Elefantes, rinocerontes y búfalos", que: "pastos, sombra, barro, agua y pasos amplios" },
  { codigos: "FAU-003, 007, 018, 019", quienes: "Hipopótamos, cocodrilos, fauna acuática y anfibios", que: "aguas, orillas, refugios y reproducción" },
  { codigos: "FAU-004, 005, 008, 013", quienes: "Ñus, cebras, jirafas y antílopes", que: "praderas, arbolado, agua y rutas compartidas" },
  { codigos: "FAU-011, 022", quienes: "Guepardos y avestruces", que: "espacios abiertos, refugios de cría y nidos de suelo" },
  { codigos: "FAU-014, 015, 016, 017, 020", quienes: "Babuinos, aves, reptiles terrestres, insectos y facóqueros", que: "acantilados, nidos, termiteros, cavidades y madrigueras" },
];
