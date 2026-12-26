import { fact } from "@modules/aerial-sanctuary/data/sources";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import type { TramoReloj, VientreEmblema } from "@modules/fauna/domain/vientre";
import type { Caza } from "@modules/fauna/domain/caza";
import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";
import { aLinea } from "./linea";
import type { AguaArea, ArbolArea, BiomaS1, FaseEmblema2, FaunaArea, Migracion, RocaArea, SitioArea } from "./segunda-area";

/**
 * K7 (Berón 2026-12-15 22:47: «la idea de separar sanctuary1 en áreas sería tener el área polar y un área más
 * representativa de la tierra, quizás la sabana africana?»; sustituye a la tundra de Wrangel de K5). LA SEGUNDA ÁREA DEL
 * 1: LA SABANA DEL SERENGETI (Tanzania; nuestro, propuesto a Berón; docs/design/santuario1-sabana.md). Lo más «tierra» y
 * distinto del hielo del 1, del agua del 2 y del aire del 3: llanuras de hierba corta y larga, kopjes de granito,
 * acacias, el río con sus cocodrilos y sus hipopótamos, charcas, y la gran migración de ñus y cebras.
 *
 * - Su protector, EL DEINOTERIO (Deinotherium bozasi), a la talla de los protectores (D134): el proboscídeo de colmillos
 *   hacia abajo que vivió en la garganta de Olduvai, en el borde del Serengeti, junto a los primeros humanos, hasta hace
 *   ~1 millón de años. Ronda la sabana alrededor de todo lo que hay en ella.
 * - Su emblema, EL PANGOLÍN TERRESTRE (Smutsia temminckii), a la escala de los emblemas (×776): el mamífero salvaje más
 *   traficado del mundo; nace en su madriguera y el deinoterio lo recibe al nacer y lo lleva consigo (K2).
 * Un trozo de 15 × 15 km (nuestro: el real mide ~30 000 km²) que junta lo de todo el ecosistema.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const UNESCO = "UNESCO, Serengeti National Park, https://whc.unesco.org/en/list/156";
const PAN = "EOL / ADW, Smutsia temminckii, https://api.eol.org/pages/337648/articles";
const DEINO = W("Deinotherium");

/** Lo real del Serengeti (cada dato con su fuente y su etiqueta). */
export const SERENGETI = {
  areaKm2: fact(14763, "real", `${W("Serengeti_National_Park")}: el parque, 14 763 km²; el ecosistema, ~30 000 km² (Tanzania y Kenia)`),
  patrimonio: fact(1981, "real", UNESCO),
  migracion: fact(1300000, "real", `${W("Serengeti")}: ~1,3 millones de ñus, con ~200 000 cebras y gacelas, dan la vuelta cada año siguiendo las lluvias (en el sentido de las agujas del reloj)`),
  llanuras: fact("las llanuras de hierba corta del sudeste, sobre la ceniza volcánica de las tierras altas del Ngorongoro", "real", `${W("Serengeti")}; Sinclair y Norton-Griffiths 1979`),
  kopjes: fact("islas de granito y gneis de más de 500 millones de años que asoman de la llanura", "real", `${W("Kopje")}; ${W("Serengeti")}`),
  acacias: fact("acacias de copa en parasol (Vachellia tortilis) de 4–15 m", "real", `${W("Vachellia_tortilis")}`),
  rios: fact("el Mara y el Grumeti, con los cocodrilos que esperan los cruces de la migración", "real", `${W("Mara_River")}; ${W("Grumeti_River")}`),
  olduvai: fact("la garganta de Olduvai, en el borde del Serengeti: fósiles de los primeros humanos y del deinoterio", "real", `${W("Olduvai_Gorge")}; ${DEINO}`),
  /** The scene's piece: ours (the real ecosystem is ~30 000 km²). */
  trozo: fact("un trozo de 15 × 15 km que junta llanura, kopjes, acacias, río y charcas", "ficcion", "nuestro (K7)"),
} as const;

// ── El terreno (pure) ────────────────────────────────────────────────────────────────────────────────────────────────

const HALF = 7500;
const AGUA_Y = 0;
/** The river (the Mara of our piece): east–west in the north, meandering (nuestro, from maps of the Mara). */
export const rioZ = (x: number): number => -2700 + 250 * Math.sin(x / 900) + 120 * Math.sin(x / 370);
const RIO_PUNTOS = Array.from({ length: 41 }, (_, i) => {
  const x = -HALF + (2 * HALF * i) / 40;
  return { x, z: rioZ(x) };
});
const RIO_ANCHO = 80;
/** The hippos' pool on the river (nuestro). */
const POZA = { x: 1600, z: rioZ(1600) };

const AGUAS: readonly AguaArea[] = [
  { tipo: "rio", id: "rio", nombre: "El río (el Mara)", puntos: RIO_PUNTOS, ancho: RIO_ANCHO, reality: "real", source: `${W("Mara_River")}: 50–100 m de ancho en la estación seca; su trazado aquí, nuestro` },
  { tipo: "charca", id: "vado", nombre: "El vado del cruce", x: 0, z: rioZ(0), r: 130, reality: "real", source: `${W("Mara_River")}: los cruces de la migración, en vados fijos` },
  { tipo: "charca", id: "poza", nombre: "La poza de los hipopótamos", x: POZA.x, z: POZA.z, r: 150, reality: "real", source: W("Hippopotamus") },
  { tipo: "charca", id: "charca", nombre: "La charca", x: 900, z: -600, r: 180, reality: "real", source: `${W("Serengeti")}: charcas que se llenan con las lluvias` },
];

/** The kopjes: the lions' (Simba), the plains' and, far to the south-west, the Moru Kopjes (nuestro, from photos). */
const GRANITO = 0x9a8a80;
const ROCAS: readonly RocaArea[] = [
  { id: "kopje-0", x: -1500, z: 900, r: 140, alto: 30, color: GRANITO },
  { id: "kopje-1", x: -1300, z: 1150, r: 90, alto: 22, color: GRANITO },
  { id: "kopje-2", x: -1750, z: 1050, r: 70, alto: 16, color: GRANITO },
  { id: "kopje-3", x: 2300, z: 2600, r: 80, alto: 18, color: GRANITO },
  { id: "moru-0", x: -5600, z: 4600, r: 380, alto: 70, color: 0x8a7a70 },
  { id: "moru-1", x: -5200, z: 5100, r: 220, alto: 45, color: 0x8a7a70 },
  { id: "moru-2", x: -6100, z: 4100, r: 200, alto: 40, color: 0x8a7a70 },
];

/** The ground's height (m): the rolling plain, the kopjes' foot, the river's bed and the pools. */
export function alturaSabana(x: number, z: number): number {
  let y = 6 * (1 + 0.5 * Math.sin(x / 1300 + 0.4) * Math.cos(z / 1500) + 0.3 * Math.sin((x - z) / 2700));
  // Gently higher to the north-west (the woodland), lower to the south-east (the plains).
  y += Math.max(0, (-x - z) / 600);
  for (const r of ROCAS) {
    const d = Math.hypot(x - r.x, z - r.z) / (r.r * 1.6);
    if (d < 1) y += r.alto * 0.25 * (0.5 + 0.5 * Math.cos(Math.PI * d));
  }
  // The water: the bed under the surface (−3 m), its banks sloping over 40 m.
  const banco = (d: number, half: number): void => {
    if (d < half) y = Math.min(y, AGUA_Y - 3);
    else if (d < half + 40) y = Math.min(y, AGUA_Y - 3 + ((d - half) / 40) * (y - AGUA_Y + 3));
  };
  banco(aLinea(RIO_PUNTOS, x, z), RIO_ANCHO / 2);
  for (const a of AGUAS) if (a.tipo === "charca") banco(Math.hypot(x - a.x, z - a.z), a.r);
  return y;
}

/** The ground's colour: the short grass of the plains (south-east), the long grass, the woodland, the river's green. */
function colorSabana(x: number, z: number, y: number): readonly [number, number, number] {
  if (y < AGUA_Y) return [0.36, 0.3, 0.2];
  const rio = Math.min(aLinea(RIO_PUNTOS, x, z), ...AGUAS.filter((a) => a.tipo === "charca").map((a) => (a.tipo === "charca" ? Math.hypot(x - a.x, z - a.z) - a.r : Infinity)));
  const n = 0.04 * Math.sin(x / 97) + 0.03 * Math.cos(z / 83);
  if (rio < 160) return [0.34 + n, 0.46 + n, 0.2];
  for (const r of ROCAS) if (Math.hypot(x - r.x, z - r.z) < r.r * 1.15) return [0.55, 0.5, 0.45];
  // From the short grass (yellow-green, south-east) to the long golden grass and the woodland (north-west).
  const k = Math.max(0, Math.min(1, 0.5 + (x + z) / 6000));
  return [0.66 - 0.06 * k + n, 0.56 + 0.06 * k + n, 0.3 + 0.02 * k];
}

/** The acacias: the woodland in the west, along the river and scattered on the plain (deterministic; nuestro). */
function arbolesSabana(): ArbolArea[] {
  let s = 11;
  const azar = (): number => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out: ArbolArea[] = [];
  const add = (x: number, z: number): void => {
    if (Math.abs(x) > HALF - 100 || Math.abs(z) > HALF - 100 || alturaSabana(x, z) < AGUA_Y + 1) return;
    if (ROCAS.some((r) => Math.hypot(x - r.x, z - r.z) < r.r * 1.3)) return;
    if (SITIOS_FIJOS.some((q) => q.id === "madriguera" && Math.hypot(x - q.x, z - q.z) < q.r * 1.3)) return;
    out.push({ x, z, alto: 6 + azar() * 6, copa: 4 + azar() * 4, forma: azar() < 0.85 ? "parasol" : "redonda", color: azar() < 0.5 ? 0x4e6a2e : 0x5a7034 });
  };
  for (let i = 0; i < 320; i++) {
    const a = azar() * 6.28;
    const r = Math.sqrt(azar()) * 1900;
    add(-2200 + Math.cos(a) * r, -800 + Math.sin(a) * r);
  }
  for (let i = 0; i < 180; i++) {
    const x = -HALF + azar() * 2 * HALF;
    add(x, rioZ(x) + (azar() < 0.5 ? -1 : 1) * (RIO_ANCHO / 2 + 30 + azar() * 160));
  }
  for (let i = 0; i < 140; i++) add(-HALF + azar() * 2 * HALF, -HALF + azar() * 2 * HALF);
  return out;
}

// ── Los sitios del Mapa ──────────────────────────────────────────────────────────────────────────────────────────────

/** K7: the pangolin's burrow, its womb (real: «born in an underground natural shelter», EOL/ADW), at ×776 (nuestro). */
export const MADRIGUERA_PANGOLIN = {
  x: -300,
  z: 3300,
  /** Its mound of earth (m: ~0,4 × 0,1 m real ×776; ours). */
  r: 300,
  alto: 70,
  source: `${PAN}: la cría nace en un refugio bajo tierra (a menudo la madriguera vieja de un oricteropo, ${W("Ground_pangolin")}); el tamaño, nuestro (×776)`,
} as const;

const SITIOS_FIJOS: readonly SitioArea[] = [
  { id: "llegada", nombre: "La llegada a la sabana", desc: "Donde se llega del santuario de hielo, en la llanura; desde aquí, el Mapa lleva de vuelta", x: -600, z: 600, r: 60, guardado: true, reality: "ficcion", source: "nuestro (K7): el paso entre las dos áreas del 1" },
  { id: "madriguera", nombre: "La madriguera del pangolín (emblema)", desc: "El vientre del emblema: la madriguera donde se gesta el pangolín terrestre (~139 días) y nace; el deinoterio lo recibe. Real: la cría nace bajo tierra", x: MADRIGUERA_PANGOLIN.x, z: MADRIGUERA_PANGOLIN.z, r: MADRIGUERA_PANGOLIN.r, guardado: true, reality: "real", source: MADRIGUERA_PANGOLIN.source },
  { id: "llanura", nombre: "Las llanuras de hierba corta", desc: "Donde paren los ñus de enero a marzo; las gacelas de Thomson y los guepardos", x: 1800, z: 1500, r: 600, guardado: true, reality: "real", source: SERENGETI.llanuras.source },
  { id: "kopjes", nombre: "Los kopjes de los leones", desc: "Islas de granito en la llanura: los leones descansan en ellas al fresco y vigilan", x: -1500, z: 900, r: 300, guardado: true, reality: "real", source: `${SERENGETI.kopjes.source}; Packer 2023, «The Lion: Behavior, Ecology, and Conservation»` },
  { id: "acacias", nombre: "El bosque de acacias", desc: "Acacias de parasol donde ramonean las jirafas y los elefantes", x: -2200, z: -800, r: 500, guardado: true, reality: "real", source: SERENGETI.acacias.source },
  { id: "charca", nombre: "La charca de los búfalos", desc: "Una charca de las lluvias, con su manada de búfalos", x: 900, z: -600, r: 200, guardado: true, reality: "real", source: W("African_buffalo") },
  { id: "hienas", nombre: "La madriguera de las hienas", desc: "La madriguera comunal del clan de hienas manchadas", x: 1500, z: 300, r: 120, guardado: true, reality: "real", source: W("Spotted_hyena") },
  { id: "vado", nombre: "El vado del río (el cruce)", desc: "Por aquí cruza la migración en agosto; los cocodrilos del Nilo la esperan en el agua", x: 0, z: rioZ(0), r: 300, guardado: true, reality: "real", source: `${W("Mara_River")}; ${W("Nile_crocodile")}` },
  { id: "hipopotamos", nombre: "La poza de los hipopótamos", desc: "Una poza del río donde pasan el día los hipopótamos", x: POZA.x, z: POZA.z, r: 200, guardado: true, reality: "real", source: W("Hippopotamus") },
  { id: "moru", nombre: "Los kopjes de Moru", desc: "Los grandes kopjes del sudoeste, fuera de la ronda del deinoterio", x: -5600, z: 4600, r: 700, guardado: false, reality: "real", source: `${W("Serengeti_National_Park")}: los kopjes de Moru` },
];

/** The places of the savanna (the Mapa, the catalogue, what the protector rounds). */
function sitiosSabana(): SitioArea[] {
  return [
    ...SITIOS_FIJOS,
    { id: "migracion", nombre: "La gran migración", desc: "Los ñus y las cebras dan la vuelta a la sabana siguiendo las lluvias: el sur en la parición, el oeste, el cruce del río al norte y vuelta", x: 2400, z: 2000, r: 300, guardado: false, movil: true, reality: "real", source: SERENGETI.migracion.source },
    { id: "deinoterio", nombre: "El guardián: el deinoterio", desc: "Ronda la sabana alrededor de todo lo que hay en ella; vivió en la garganta de Olduvai, junto a los primeros humanos, hasta hace ~1 millón de años", x: 0, z: 4600, r: 300, guardado: false, movil: true, reality: "ficcion", source: `${SERENGETI.olduvai.source}; su talla y que guarde, ficción (D134)` },
  ];
}

/** The migration: clockwise, a year in an hour (nuestro; its way, from Sinclair y Norton-Griffiths 1979, in our piece). */
const MIGRACION: Migracion = {
  camino: [
    { x: 2400, z: 2000, mes: "enero–marzo: la parición en las llanuras del sur" },
    { x: -400, z: 2300, mes: "abril: las lluvias largas; hacia el oeste" },
    { x: -2600, z: 600, mes: "mayo–junio: el corredor del oeste (el Grumeti)" },
    { x: -1800, z: -1900, mes: "julio: hacia el norte" },
    { x: -300, z: rioZ(-300) + 120, mes: "agosto: el cruce del río" },
    { x: 0, z: -3300, mes: "agosto–octubre: al otro lado, en el Mara" },
    { x: 700, z: rioZ(700) + 120, mes: "octubre: vuelven a cruzar" },
    { x: 2200, z: -1400, mes: "noviembre: vuelven al sur con las lluvias cortas" },
    { x: 3000, z: 300, mes: "diciembre: llegan a las llanuras" },
  ],
  vueltaS: 3600,
  // Berón 2026-12-16 («no veo las marchas»): una marcha apretada, de varias filas, no un rosario por la llanura.
  ancho: 90,
  largo: 0.02,
  reality: "licencia",
  source: `${SERENGETI.migracion.source}; ${W("Serengeti")}; el camino en nuestro trozo y su velocidad (un año en una hora), licencia`,
};

// ── La fauna (reglas.md §6.3: al doble) ──────────────────────────────────────────────────────────────────────────────

export const FUERA_SABANA = 2;
const FAUNA: readonly FaunaArea[] = [
  { id: "nu", sitio: "migracion", n: 70, realM: 2, migra: true, source: SERENGETI.migracion.source },
  { id: "cebra", sitio: "migracion", n: 30, realM: 2.3, migra: true, source: SERENGETI.migracion.source },
  { id: "gacela-thomson", sitio: "llanura", n: 22, realM: 0.95, source: W("Thomson's_gazelle") },
  { id: "guepardo", sitio: "llanura", n: 2, realM: 1.25, source: `${W("Cheetah")}; Caro 1994, «Cheetahs of the Serengeti Plains»` },
  { id: "leon", sitio: "kopjes", n: 5, realM: 1.95, source: `${W("Lion")}; Packer 2023` },
  { id: "hiena-manchada", sitio: "hienas", n: 5, realM: 1.3, source: W("Spotted_hyena") },
  { id: "elefante-africano", sitio: "acacias", n: 6, realM: 6.5, source: W("African_bush_elephant") },
  { id: "jirafa", sitio: "acacias", n: 6, realM: 4.3, source: W("Masai_giraffe") },
  { id: "bufalo-cafre", sitio: "charca", n: 12, realM: 2.8, source: W("African_buffalo") },
  { id: "hipopotamo", sitio: "hipopotamos", n: 8, realM: 3.5, agua: true, source: W("Hippopotamus") },
  { id: "cocodrilo-nilo", sitio: "vado", n: 5, realM: 2.2, agua: true, source: `${W("Nile_crocodile")}; ${W("Mara_River")}` },
];

// ── Cómo trata a una persona cada animal de la sabana (K4; fauna/domain/ataque-humano.ts) ───────────────────────────

const PACKER = "Packer et al. 2005, «Lion attacks on humans in Tanzania», Nature 436: 927 (más de 563 muertos en 1990–2004, sobre todo de noche y en la cosecha)";
const TRATOS: Readonly<Record<string, TratoHumano>> = {
  leon: {
    sinMotivo: "huye", motivos: ["crias", "presa"], medios: ["tierra"], avisoM: 50, ataqueM: 15, avisoS: 6, cargaMs: 16, faroles: 1,
    aviso: "gruñe con las orejas hacia atrás y sacude la cola", acecho: "se agacha en la hierba y avanza sin quitarte la vista",
    ataque: "salta y te derriba de un zarpazo", dano: { kind: "herida", severidad: 0.55, mordedura: true },
    juego: "se revuelca a tu lado y te da topetazos con la cabeza", carino: "frota su cabeza contra la tuya, el saludo de las leonas",
    acoso: { golpes: 6, cadenciaS: 2.5, como: "te sujeta por el cuello con los colmillos y no te suelta", despues: "vigila", vigilaS: 60 },
    fuente: `${PACKER}; ${W("Lion")} (las leonas con cachorros cargan; el saludo de frotar la cabeza); distancias, licencia; Schaller 1972, «The Serengeti Lion» (derriba a la presa y la mata por asfixia mordiendo el cuello o el hocico; luego se queda junto a ella y la defiende)`, reality: "real",
  },
  "elefante-africano": {
    sinMotivo: "tolera", motivos: ["crias", "invadido"], medios: ["tierra", "agua"], avisoM: 60, ataqueM: 20, avisoS: 8, cargaMs: 11, faroles: 2,
    aviso: "abre las orejas, alza la cabeza y la trompa y barrita", ataque: "carga y te empuja con la trompa",
    dano: { kind: "contusion", severidad: 0.5 }, juego: "te echa agua y polvo con la trompa", carino: "te toca la cara con la punta de la trompa",
    acoso: { golpes: 3, cadenciaS: 3, como: "te pisotea y te aplasta con la frente", despues: "vigila", vigilaS: 40 },
    fuente: `Moss 1988, «Elephant Memories» (las cargas de farol de las matriarcas: orejas abiertas, cabeza alta, se paran a pocos metros); ${W("African_bush_elephant")}; distancias, licencia; Lahiri-Choudhury 1991 y KWS (la carga de verdad acaba pisoteando y arrodillándose sobre la persona; luego se queda vigilando junto a su cría)`, reality: "real",
  },
  "bufalo-cafre": {
    sinMotivo: "huye", motivos: ["acorralado", "crias", "invadido"], medios: ["tierra", "agua"], avisoM: 40, ataqueM: 15, avisoS: 4, cargaMs: 15, faroles: 0,
    aviso: "alza la cabeza, te mira fijo y resopla", ataque: "baja los cuernos y embiste", dano: { kind: "contusion", severidad: 0.55 },
    carino: "rumia tranquilo a tu lado",
    acoso: { golpes: 5, cadenciaS: 3, como: "vuelve y te cornea y te pisotea en el suelo", despues: "vigila", vigilaS: 45 },
    fuente: `${W("African_buffalo")} (la «muerte negra»: carga sin farol si se siente acorralado o herido); ${W("Cape_buffalo")}; distancias, licencia; Sinclair 1977, «The African Buffalo» (el búfalo vuelve sobre quien derriba, lo cornea, lo lanza y lo pisotea; a veces da un rodeo y espera)`, reality: "real",
  },
  hipopotamo: {
    sinMotivo: "huye", motivos: ["invadido", "crias"], medios: ["tierra", "agua"], avisoM: 50, ataqueM: 15, avisoS: 5, cargaMs: 8, faroles: 1,
    aviso: "abre la boca enseñando los caninos y gruñe", ataque: "se lanza contra ti y te muerde", dano: { kind: "herida", severidad: 0.55, mordedura: true },
    carino: "se queda flotando a tu lado con los ojos fuera del agua",
    acoso: { golpes: 3, cadenciaS: 2, como: "te vuelve a morder y te sacude", despues: "vigila", vigilaS: 30 },
    fuente: `${W("Hippopotamus")} (de los animales más peligrosos de África: defiende su tramo de río y ataca a quien se pone entre él y el agua); distancias, licencia; Eltringham 1999, «The Hippos» (muerde varias veces y se queda en su tramo de río)`, reality: "real",
  },
  "cocodrilo-nilo": {
    sinMotivo: "tolera", motivos: ["presa", "crias"], medios: ["agua"], avisoM: 15, ataqueM: 5, avisoS: 3, cargaMs: 8, faroles: 0,
    aviso: "sisea con la boca abierta sobre su nido", acecho: "se hunde y solo asoman sus ojos, que se acercan sin ruido",
    ataque: "salta del agua y te muerde", dano: { kind: "herida", severidad: 0.55, mordedura: true },
    acoso: { golpes: 5, cadenciaS: 2, como: "te sujeta con las mandíbulas, te arrastra al agua y gira sobre sí mismo", despues: "vigila", vigilaS: 60 }, hambrePresa: 0.4,
    fuente: `${W("Nile_crocodile")} (caza en el agua todo lo que se acerca a la orilla, personas incluidas; la madre defiende el nido); distancias, licencia; Pooley y Gans 1976, Scientific American 234 (sujeta, arrastra al agua y hace el giro de la muerte)`, reality: "real",
  },
  "hiena-manchada": {
    sinMotivo: "huye", motivos: ["crias", "acorralado"], medios: ["tierra"], avisoM: 20, ataqueM: 6, avisoS: 5, cargaMs: 16, faroles: 1,
    aviso: "eriza el lomo, alza la cola y gruñe delante de su madriguera", ataque: "se abalanza y te muerde la pierna",
    dano: { kind: "herida", severidad: 0.4, mordedura: true }, carino: "te olfatea y levanta una pata, su saludo",
    acoso: { golpes: 2, cadenciaS: 2, como: "te muerde otra vez y tira de ti", despues: "vigila", vigilaS: 20 },
    fuente: `${W("Spotted_hyena")}; Kruuk 1972, «The Spotted Hyena» (huye de la gente de día; defiende la madriguera); distancias, licencia; Kruuk 1972 (muerde y tira; vuelve a la madriguera)`, reality: "real",
  },
  jirafa: {
    sinMotivo: "huye", motivos: ["crias"], medios: ["tierra"], avisoM: 25, ataqueM: 5, avisoS: 5, cargaMs: 10, faroles: 0,
    aviso: "se planta sobre su cría y patea el suelo", ataque: "te da una coz con la pata de delante", dano: { kind: "contusion", severidad: 0.5 },
    carino: "baja la cabeza y te olfatea el pelo",
    acoso: { golpes: 3, cadenciaS: 2.5, como: "te da otra coz con las patas de delante", despues: "vigila", vigilaS: 30 },
    fuente: `${W("Giraffe")} (la madre defiende a su cría a coces, que pueden matar a un león); distancias, licencia; Dagg 2014, «Giraffe: Biology, Behaviour and Conservation» (la madre cocea una y otra vez y se queda sobre su cría)`, reality: "real",
  },
  cebra: {
    sinMotivo: "huye", motivos: ["acorralado"], medios: ["tierra"], avisoM: 10, ataqueM: 3, avisoS: 4, cargaMs: 14, faroles: 0,
    aviso: "echa las orejas atrás y enseña los dientes", ataque: "te cocea", dano: { kind: "contusion", severidad: 0.4 },
    acoso: { golpes: 2, cadenciaS: 2, como: "te muerde y te vuelve a cocear", despues: "se-marcha" },
    fuente: `${W("Plains_zebra")} (muerde y cocea si la acorralan; por eso nunca se ha domesticado); distancias, licencia; Estes 1991, «The Behavior Guide to African Mammals» (muerde y cocea y se va con su manada)`, reality: "real",
  },
  nu: { sinMotivo: "huye", motivos: [], medios: ["tierra"], avisoM: 80, ataqueM: 5, avisoS: 5, cargaMs: 22, faroles: 0, aviso: "", ataque: "", dano: { kind: "contusion", severidad: 0 }, fuente: `${W("Blue_wildebeest")} (huye en manada)`, reality: "real" },
  "gacela-thomson": { sinMotivo: "huye", motivos: [], medios: ["tierra"], avisoM: 60, ataqueM: 2, avisoS: 5, cargaMs: 25, faroles: 0, aviso: "", ataque: "", dano: { kind: "contusion", severidad: 0 }, fuente: `${W("Thomson's_gazelle")} (huye a saltos)`, reality: "real" },
  guepardo: { sinMotivo: "huye", motivos: [], medios: ["tierra"], avisoM: 40, ataqueM: 3, avisoS: 5, cargaMs: 28, faroles: 0, aviso: "", ataque: "", dano: { kind: "contusion", severidad: 0 }, carino: "ronronea a tu lado (los guepardos ronronean, no rugen)", fuente: `${W("Cheetah")} (tímido con la gente; no se conocen muertes por guepardos salvajes; ronronea)`, reality: "real" },
};
const NOMBRES: Readonly<Record<string, string>> = {
  leon: "una leona", "elefante-africano": "una elefanta", "bufalo-cafre": "un búfalo", hipopotamo: "un hipopótamo", "cocodrilo-nilo": "un cocodrilo",
  "hiena-manchada": "una hiena", jirafa: "una jirafa", cebra: "una cebra", nu: "un ñu", "gacela-thomson": "una gacela", guepardo: "un guepardo",
};

// ── El protector: el deinoterio ──────────────────────────────────────────────────────────────────────────────────────

export const DEINOTERIO_REAL = {
  largoM: fact(7, "ficcion", `nuestro: ~7 m de la frente a la grupa, de su alzada (${DEINO}) con la proporción del elefante africano`),
  alzadaM: fact(3.6, "real", `${DEINO}: D. bozasi, ~3,6 m a la cruz y ~9 t (Larramendi 2016, Acta Palaeontologica Polonica 61: 537)`),
  anchoL: fact(0.3, "ficcion", "nuestro: ~2 m de ancho, como un elefante grande"),
  pasoMs: fact(1.4, "real", "Hutchinson et al. 2006, «Locomotion in Asian and African elephants», J. Exp. Biol. 209: 3812 (andan cómodos a ~1–2 m/s)", "nuestro: 1,4 m/s para el deinoterio"),
  paceMs: fact(0.3, "ficcion", "nuestro: ramonea andando despacio"),
  zancadaM: fact(2.2, "ficcion", "nuestro: de su alzada, algo más que la de un elefante (patas largas de andarín, Christiansen 2004)"),
  tiempoX: fact(5, "licencia", "nuestro (B8, Berón 2026-12-16: «no lo he visto moverse»): a su talla (×510) un paso tarda ~35 s con el tiempo de Froude; su andar va 5 veces más deprisa (un paso cada ~7 s, ~160 m/s) para que se le vea andar"),
  hastaAnos: fact(1000000, "real", `${DEINO}: D. bozasi, el último, hasta hace ~1 millón de años (formación de Kanjera, Kenia); en Olduvai, Tanzania`),
} as const;

// ── El emblema: el pangolín terrestre ────────────────────────────────────────────────────────────────────────────────

export const PANGOLIN_REAL = {
  largoM: fact(0.5, "real", `${PAN}: 40–70 cm de cabeza y cuerpo y otro tanto de cola, 7–18 kg`),
  gestacionD: fact(139, "real", `${PAN}: gestación de ~139 días`),
  camada: fact(1, "real", `${PAN}: una cría`),
  criaG: fact("200–500 g", "real", `${PAN}: la cría pesa 200–500 g al nacer`),
  criaM: fact(0.15, "ficcion", "nuestro: ~15 cm de cabeza y cuerpo la cría de 200–500 g (no se publica su largo)"),
  monta: fact("a las 2–4 semanas sale de la madriguera montada en la base de la cola de su madre", "real", PAN),
  desteteD: fact(90, "real", `${PAN}: destete a los ~3 meses`),
  adultoD: fact(365, "ficcion", "nuestro: un año hasta la talla de adulto"),
  trafico: fact("el mamífero salvaje más traficado del mundo, por sus escamas y su carne", "real", `IFAW, https://www.ifaw.org/journal/faq-pangolins; ${W("Pangolin_trade")}`),
  cites: fact(2017, "real", `${W("Pangolin_trade")}: las ocho especies de pangolín, en el Apéndice I de CITES desde 2017`),
} as const;

const lineal = (a: number, b: number, u: number): number => a + (b - a) * Math.max(0, Math.min(1, u));
const SALIR_D = 1;
const GEST = PANGOLIN_REAL.gestacionD.value;
const ADULTO = PANGOLIN_REAL.adultoD.value;

/** K7: the pangolin's womb (D145): in its mother in the burrow; born, it leaves it and grows outside. */
export const VIENTRE_PANGOLIN: VientreEmblema = {
  santuario: 1,
  emblema: "el pangolín terrestre",
  vientre: "la madriguera de la sabana (real: nace bajo tierra, EOL/ADW; K7, src/s1-segunda-area.ts)",
  nacer: "el parto: la cría (200–500 g), de escamas blandas, nace a los ~139 días en la madriguera (EOL/ADW); aquí, como el emblema nace con su protector esperándolo, sale enseguida (D145) hacia el deinoterio, que la recibe (K2)",
  fin: GEST + SALIR_D + ADULTO + 30,
  en: (k) => {
    const E = ESCALA_EMBLEMA;
    const P = PANGOLIN_REAL;
    if (k < GEST) return { prenatal: true, lugar: "vientre", largo: lineal(0.005, P.criaM.value, k / GEST) * E };
    if (k < GEST + SALIR_D) return { prenatal: false, lugar: "saliendo", largo: P.criaM.value * E };
    return { prenatal: false, lugar: "fuera", largo: lineal(P.criaM.value, P.largoM.value, (k - GEST - SALIR_D) / ADULTO) * E };
  },
};

const fase = (id: string, desde: number, hasta: number, lugar: FaseEmblema2["lugar"], nombre: string, que: string, reality: FaseEmblema2["reality"], source: string): FaseEmblema2 => ({ id, desde, hasta, lugar, nombre, que, reality, source });
const mm = (m: number): string => `${Math.round(m * ESCALA_EMBLEMA)} m`;

/** K7: its phases at ×776 (O3: in its sphere, before in its mother in the burrow; the young ~116 m at birth, grown 388 m). */
export const FASES_PANGOLIN: readonly FaseEmblema2[] = [
  fase("gesta", 0, GEST - 2, "vientre", "Se gesta en su esfera", `O3: en su esfera translúcida, sobre el suelo de la sabana, crece ~139 días (lo que gesta su madre, real) hasta ~${mm(PANGOLIN_REAL.criaM.value)}`, "ficcion", `${PAN}; la esfera, O3 (Berón 2026-12-16)`),
  fase("parto", GEST - 2, GEST, "vientre", "El parto", "Nace una sola cría, con las escamas blandas y claras, que se endurecen en días", "real", `${PAN}; ${W("Ground_pangolin")}`),
  fase("sale", GEST, GEST + SALIR_D, "saliendo", "Sale hacia el deinoterio", `La cría (~${mm(PANGOLIN_REAL.criaM.value)}) sale de su esfera hacia el deinoterio, que la espera (D145, K2: de verdad sale a las 2–4 semanas, montada en la cola de su madre)`, "ficcion", "D145 y K2 (Berón 2026-12-14 y 12-15)"),
  fase("crece", GEST + SALIR_D, GEST + SALIR_D + ADULTO, "fuera", "Crece con el deinoterio", `En la estela del deinoterio, jugando a sus lados (O1, O2), crece hasta los ${mm(PANGOLIN_REAL.largoM.value)} del adulto en ~un año`, "ficcion", `${PANGOLIN_REAL.adultoD.source}; con el deinoterio, ficción (K2)`),
  fase("adulto", GEST + SALIR_D + ADULTO, VIENTRE_PANGOLIN.fin, "fuera", "Adulto", "Ya adulto, va con el deinoterio, a su lado junto a sus patas delanteras; luego se forma la esfera siguiente", "ficcion", `${PANGOLIN_REAL.camada.source}; la esfera, O3`),
];
/** K7: the pace of its clock in the scene (~2 min a cycle; the birth slow, so it is seen). */
export const RELOJ_PANGOLIN: readonly TramoReloj[] = [
  { hasta: GEST - 2, diasPorS: 3 },
  { hasta: GEST, diasPorS: 0.25 },
  { hasta: GEST + SALIR_D, diasPorS: 0.08 },
  { hasta: VIENTRE_PANGOLIN.fin, diasPorS: 6 },
];

// ── El bioma ─────────────────────────────────────────────────────────────────────────────────────────────────────────

// ── Cómo cazan sus depredadores a los otros animales (2026-12-16; fauna/domain/caza.ts) ────────────────────────────

const CAZA: Readonly<Record<string, Caza>> = {
  leon: {
    presas: ["nu", "cebra", "bufalo-cafre", "gacela-thomson"], veM: 800, modo: "acecha", acechoMs: 1, arrancaM: 30, carreraMs: 16, carreraS: 12, exito: 0.26, comeS: 180, descansaS: 90,
    fuente: "Schaller 1972, «The Serengeti Lion» (acecha agachada hasta unos 30 m y arranca; carreras cortas de menos de 200 m); Scheel 1993, Behavioral Ecology 4:90 (~26 % de éxito en el Serengeti); el tiempo de comer y descansar, licencia",
    reality: "real",
  },
  guepardo: {
    presas: ["gacela-thomson"], veM: 600, modo: "acecha", acechoMs: 1.5, arrancaM: 60, carreraMs: 28, carreraS: 20, exito: 0.5, comeS: 90, descansaS: 120,
    fuente: "Caro 1994, «Cheetahs of the Serengeti Plains» (acecha hasta unos 60 m; la carrera, unos 200–300 m en menos de 20 s, de hasta 29 m/s; cerca de la mitad acaban en caza); el resto, licencia",
    reality: "real",
  },
  "hiena-manchada": {
    presas: ["nu", "cebra", "gacela-thomson"], veM: 1000, modo: "acecha", acechoMs: 2, arrancaM: 120, carreraMs: 15, carreraS: 90, exito: 0.35, comeS: 60, descansaS: 60,
    fuente: "Kruuk 1972, «The Spotted Hyena» (no acecha: se acerca al trote y persigue ñus y cebras kilómetros a ~60 km/h); Holekamp et al. 1997, J Zool 242:1 (~35 % de éxito); el resto, licencia",
    reality: "real",
  },
  "cocodrilo-nilo": {
    presas: ["nu", "cebra", "gacela-thomson"], veM: 60, modo: "embosca", acechoMs: 0, arrancaM: 6, carreraMs: 12, carreraS: 1.5, exito: 0.3, comeS: 240, descansaS: 120,
    fuente: "Pooley y Gans 1976, Scientific American 234 (espera sumergido en el vado y se lanza a lo que bebe o cruza); el éxito, nuestro (licencia)",
    reality: "real",
  },
};

export const SABANA_SERENGETI: BiomaS1 = {
  id: "sabana",
  nombre: "La sabana del Serengeti",
  chip: "Sabana del Serengeti",
  en: "de la sabana",
  half: HALF,
  aguaY: AGUA_Y,
  altura: alturaSabana,
  color: colorSabana,
  cielo: { fondo: 0x9cc4e4, niebla: 0xd8d4c0, nieblaDe: 3000, nieblaA: 16000, cielo: 0xf2ecd8, suelo: 0x7a6a40, sol: 0xfff0d0 },
  aguaColor: 0x6a6a44,
  aguas: AGUAS,
  rocas: ROCAS,
  arboles: arbolesSabana,
  sitios: sitiosSabana,
  llegada: "llegada",
  fauna: FAUNA,
  fuera: FUERA_SABANA,
  migracion: MIGRACION,
  tratos: TRATOS,
  caza: CAZA,
  nombres: NOMBRES,
  protector: {
    personaje: { id: "protector:deinoterio", nombre: "El deinoterio (guardián de la sabana)", especie: "deinoterio" },
    real: DEINOTERIO_REAL,
    ronda: { margen: 150, azInicioDeg: 90, rondaS: 900, descansoS: 300, transicionS: 30, source: "nuestro (K7): rodea la sabana andando y, en su descanso, ramonea andando despacio" },
    guarda: "la sabana del Serengeti: la madriguera del pangolín, las llanuras, los kopjes, las acacias, las charcas y el vado",
    descansa: "descansa: ramonea andando despacio por la sabana",
  },
  emblema: {
    personaje: { id: "emblema:pangolin", nombre: "El pangolín terrestre (emblema de la sabana)", especie: "pangolin-terrestre" },
    largoM: PANGOLIN_REAL.largoM,
    criaM: PANGOLIN_REAL.criaM,
    vientre: VIENTRE_PANGOLIN,
    fases: FASES_PANGOLIN,
    reloj: RELOJ_PANGOLIN,
    naceK: GEST,
    nido: { x: MADRIGUERA_PANGOLIN.x, z: MADRIGUERA_PANGOLIN.z, r: MADRIGUERA_PANGOLIN.r, alto: MADRIGUERA_PANGOLIN.alto, bocaRad: Math.atan2(MADRIGUERA_PANGOLIN.x, MADRIGUERA_PANGOLIN.z), color: 0x9a6a40, source: MADRIGUERA_PANGOLIN.source },
  },
  bienvenida: "La sabana del Serengeti, la segunda área del santuario 1: su guardián, el deinoterio, ronda la sabana; su emblema, el pangolín terrestre, nace en su madriguera. La gran migración da la vuelta. El Mapa lleva a sus sitios y de vuelta al santuario de hielo",
  datos: { ...SERENGETI, ...DEINOTERIO_REAL, ...PANGOLIN_REAL, caminoMigracion: fact(MIGRACION.vueltaS, MIGRACION.reality, MIGRACION.source) },
};
