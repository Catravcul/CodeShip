/**
 * THE ISLA DE LAS ALTURAS AS A GALÁPAGOS ISLAND (D75, T67; Berón 2026-12-11: «¿la isla se podría cambiar para que tenga
 * más aspecto de isla Galápagos?»): its look, not its shape (the mountain and its summit stay, for the crown of clouds
 * round it, D73). A basaltic shield volcano as Santa Cruz (864 m): a coast of black lava with a few beaches of white
 * sand, tongues of young black lava down its flanks, tuff cones of ochre palagonite by the shore (as Bartolomé's and
 * Santiago's), and the vegetation zones by height, lower on the windward (south-east, the trade winds and the garúa)
 * than on the lee: littoral, arid (palo santo, Opuntia), transition, Scalesia forest, the brown zone, Miconia and the
 * fern-sedge pampa at the top. The real heights are Santa Cruz's, scaled to our summit (520 m): `ESCALA_GALAPAGOS`
 * (licencia). Its fauna and flora are Santa Cruz's too since T81 (data/bioma-real.ts: each species' habitat falls in its
 * real zone, `zonaGalapagos`; docs/design/bioma-s3.md).
 */
export const GALAPAGOS_SOURCES = {
  zonas: "Wiggins y Porter 1971, Flora of the Galápagos Islands (zonas litoral, árida, de transición, Scalesia, parda, Miconia y pampa de helechos y juncias); Shimizu 1997, «Altitudinal change in plant endemism, species turnover, and diversity on Isla Santa Cruz», Pacific Science 51(1): https://scholarspace.manoa.hawaii.edu/items/b9c03733-bb43-40d4-a2ff-dea4a02bb032; resumen con alturas (litoral 0–11 m, árida 11–122 m, transición 122–183 m, húmeda desde 183 m): https://web.mit.edu/12.000/www/m2008/teams/egilbert/ecosystems.html",
  geologia: "Volcanes en escudo basálticos con coladas de pāhoehoe y ʻaʻā negras (bahía Sullivan, Santiago), playas de arena negra o blanca de coral y conos de toba de palagonita ocre junto a la costa (Bartolomé, Santiago): Geist, McBirney y Duncan 1985; Galápagos Conservancy, «Geology»",
  escala: "Santa Cruz (864 m) a nuestra cumbre (520 m): ×0,6 (licencia)",
} as const;

/** Santa Cruz's summit, m, and ours: the real heights scale by their ratio. */
export const ESCALA_GALAPAGOS = 520 / 864;

/** A vegetation zone: its id, its words, the real height (Santa Cruz, windward) where it starts, m. */
export interface ZonaGalapagos {
  readonly id: "litoral" | "arida" | "transicion" | "scalesia" | "parda" | "miconia" | "pampa";
  readonly label: string;
  readonly desdeM: number;
}
export const ZONAS_GALAPAGOS: readonly ZonaGalapagos[] = [
  { id: "litoral", label: "Litoral (manglar y playa)", desdeM: 0 },
  { id: "arida", label: "Zona árida (palo santo, Opuntia)", desdeM: 11 },
  { id: "transicion", label: "Zona de transición (pega pega, guayabillo)", desdeM: 122 },
  { id: "scalesia", label: "Bosque de Scalesia", desdeM: 183 },
  { id: "parda", label: "Zona parda (uña de gato, epífitas secas)", desdeM: 400 },
  { id: "miconia", label: "Zona de Miconia", desdeM: 480 },
  { id: "pampa", label: "Pampa de helechos y juncias", desdeM: 600 },
];
/** On the lee (north-west) the arid and the dry reach higher: their heights times this (nuestro, of Santa Cruz's ~2). */
export const SOTAVENTO_X = 1.7;

/**
 * The zone at height `y` of the island (m over the sea), `barlovento` 1 on the windward side (facing the south-east
 * trades) to 0 on the lee.
 */
export function zonaGalapagos(y: number, barlovento: number): ZonaGalapagos {
  const real = Math.max(0, y) / ESCALA_GALAPAGOS;
  const k = 1 + (SOTAVENTO_X - 1) * (1 - Math.min(1, Math.max(0, barlovento)));
  let z = ZONAS_GALAPAGOS[0]!;
  for (const q of ZONAS_GALAPAGOS) if (real >= q.desdeM * (q.id === "litoral" ? 1 : k)) z = q;
  return z;
}

/**
 * The tuff cones by the shore (local m of the island, data/bioma-island.ts): their middle, their foot's radius, their
 * rim's height over the sea and their crater's floor (domain/mountain.ts `conoAt`). Real kind and proportions (a tuff
 * cone ~1 km wide and 100–200 m high, its crater open; ours over 9 like the mountain's height, licencia).
 */
export const CONOS_TOBA = [
  { x: 610, z: -330, r: 95, h: 42, crater: 22 },
  { x: -600, z: 360, r: 80, h: 34, crater: 18 },
  { x: 700, z: 230, r: 70, h: 30, crater: 16 },
] as const;
