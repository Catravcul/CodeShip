import { fact } from "@modules/aerial-sanctuary/data/sources";
import { estadoDragon, froude, planRonda, type EstadoDragon, type Obstaculo, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { escalaProtector } from "@modules/fauna/domain/protector";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import type { Bola, CosaGuardada, Guardia } from "@modules/fauna/domain/guardia";
import type { FaseRango, LugarVientre, TramoReloj, VientreEmblema } from "@modules/fauna/domain/vientre";
import type { Reality } from "@core/reality";

/**
 * K5 (B6, D163; Berón 2026-12-15 16:55: «en sanctuary1 además queda pendiente que se cree su segunda área lo cual implica
 * que falta un emblema y un guardián»). LA SEGUNDA PARTE DEL 1: LA TUNDRA DE LA ISLA WRANGEL (nuestro, propuesto a Berón;
 * docs/design/santuario1-tundra.md). Un bioma terrestre real de una sola región (reglas.md §1.6): la isla Wrangel, en el
 * mar de Chukotka, reserva natural y Patrimonio de la Humanidad (2004), la tundra ártica con más especies de plantas de
 * su tamaño (417), las guaridas de osa polar más densas del mundo, morsas, bueyes almizcleros (traídos en 1975) y renos
 * (años 1950), y el último refugio del mamut lanudo (hasta hace ~4 000 años).
 *
 * - Su guardián, EL MAMUT LANUDO, a la talla de los protectores (D134): ronda la tundra andando alrededor de todo lo que
 *   hay en ella (planRonda, la del dragón, a ras de suelo).
 * - Su emblema, EL LEMMING DE COLLAR, a la escala de los emblemas (×776): nace en su nido de hierba bajo la nieve (su
 *   vientre) y el mamut lo recibe al nacer y lo lleva consigo (K2), bajo su vientre, entre sus patas.
 * La anaconda se queda en la primera parte (el mar y los casquetes): es nadadora, rodea los casquetes y recibe al cerdo
 * al pie del globo; cambiarla es una línea en fauna/application/guardias.ts (PAREJAS, GUARDIAS).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const ADW_LEM = "ADW, Dicrostonyx groenlandicus, https://animaldiversity.org/accounts/Dicrostonyx_groenlandicus/";
const UNESCO = "UNESCO, Natural System of Wrangel Island Reserve, https://whc.unesco.org/en/list/1023";

/** Lo real de la isla (cada dato con su fuente y su etiqueta). */
export const WRANGEL = {
  areaKm2: fact(7600, "real", `${W("Wrangel_Island")}: ~7 600 km², entre el mar de Chukotka y el de Siberia oriental, en el meridiano 180`),
  plantas: fact(417, "real", `${W("Wrangel_Island")}: 417 especies de plantas, más que cualquier otra isla ártica de su tamaño`),
  patrimonio: fact(2004, "real", `${UNESCO}; ${W("Wrangel_Island")}`),
  mamutHastaAnos: fact(4000, "real", `${W("Woolly_mammoth")}; Vartanyan, Garutt y Sher 1993, «Holocene dwarf mammoths from Wrangel Island in the Siberian Arctic», Nature 362: 337–340`),
  osas: fact("la mayor densidad de guaridas de osa polar del mundo", "real", W("Wrangel_Island")),
  bueyes: fact(1975, "real", `${W("Wrangel_Island")}: bueyes almizcleros traídos en 1975, de 20 a ~1 000`),
  renos: fact(1950, "real", `${W("Wrangel_Island")}: renos domésticos traídos en los años 1950, asilvestrados (~1 000)`),
  lemmings: fact("lemmings de collar y de Siberia", "real", `${W("Wrangel_Island")}; ${W("Northern_collared_lemming")} (la población de Wrangel, antes D. vinogradovi)`),
  /** The scene's piece of the island: ours (the real island is ~140 × 80 km). */
  trozo: fact("un trozo de tundra de 15 × 15 km en el sur de la isla, con su costa", "ficcion", "nuestro (K5)"),
} as const;

// ── El terreno (pure) ────────────────────────────────────────────────────────────────────────────────────────────────

/** The tundra's piece (m of the scene, centred on 0, 0): the land to `costaZ`, then the shore and the sea. */
export const TUNDRA = {
  half: 7500,
  /** Where the land meets the sea (z, m): the coast runs east–west on the south. */
  costaZ: 5200,
  /** The low hills (m, up to twice this over the sea): Wrangel's southern plain rolls gently up to its mountains in the north. */
  lomas: 22,
  /** The mountains in the north-west (the dens), how high and where (nuestro). */
  montes: { x: -4800, z: -3600, r: 2600, alto: 420 },
} as const;

/** The ground's height (m) at x, z: low rolling hills, the mountains of the dens, the shore going down into the sea. */
export function alturaTundra(x: number, z: number): number {
  const T = TUNDRA;
  let y = T.lomas * (1 + 0.5 * Math.sin(x / 900 + 0.7) * Math.cos(z / 1100) + 0.3 * Math.sin((x + z) / 2300) + 0.2 * Math.cos(x / 410 - z / 530));
  const m = Math.hypot(x - T.montes.x, z - T.montes.z) / T.montes.r;
  if (m < 1) y += T.montes.alto * (0.5 + 0.5 * Math.cos(Math.PI * m));
  // The shore: from 300 m before the coast down to −30 m past it.
  const c = (z - (T.costaZ - 300)) / 600;
  if (c > 0) y = y * Math.max(0, 1 - c) - 30 * Math.min(1, c) * Math.min(1, c);
  return y;
}

/** The sea's surface, m. */
export const MAR_TUNDRA_Y = 0;

// ── Los sitios del Mapa ──────────────────────────────────────────────────────────────────────────────────────────────

export interface SitioTundra {
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  /** Its radius on the plan (m): what the mammoth rounds, if it is inside its round. */
  readonly r: number;
  /** Inside the mammoth's round (it guards it) or outside it (the mountains, the shore). */
  readonly guardado: boolean;
  readonly reality: Reality;
  readonly source: string;
}

/**
 * K5: the lemming's nest under the snow, its womb (real: ADW, «grass nests are placed beneath the snow or inside a snow
 * bank»): a snow bank at ×776 (its snow, ~25 cm real), the nest of grass (~15 cm real) inside at its foot, open on the
 * side of the mammoth's round (where the young comes out). The farthest of what the mammoth rounds: its round passes
 * just outside it, so it is there at every birth.
 */
export const NIDO_LEMMING = {
  x: 0,
  z: -2600,
  /** The snow bank: its radius and height (m: ~0,6 m × 0,25 m real ×776; ours). */
  nieve: { r: 420, alto: 190 },
  /** The nest of grass (m: ~15 cm across ×776). */
  nidoR: 58,
  source: `${ADW_LEM}: nidos de hierba bajo la nieve o dentro de un ventisquero; el tamaño del ventisquero y del nido, nuestro (×776)`,
} as const;

/** The places of the tundra (the Mapa, the catalogue, what the mammoth rounds). */
export function sitiosTundra(): SitioTundra[] {
  return [
    { id: "llegada", nombre: "La llegada a la tundra", desc: "Donde se llega del santuario de hielo, en el llano de la tundra; desde aquí, el Mapa lleva de vuelta", x: -600, z: 300, r: 60, guardado: true, reality: "ficcion", source: "nuestro (K5): el paso entre las dos partes del 1" },
    { id: "nido", nombre: "El nido del lemming bajo la nieve (emblema)", desc: `El vientre del emblema: un ventisquero y, a su pie, el nido de hierba donde se gesta el lemming de collar (19–21 días) y nace; el mamut lo recibe. Real: los lemmings crían bajo la nieve en nidos de hierba`, x: NIDO_LEMMING.x, z: NIDO_LEMMING.z, r: NIDO_LEMMING.nieve.r, guardado: true, reality: "real", source: NIDO_LEMMING.source },
    { id: "bueyes", nombre: "Los bueyes almizcleros", desc: "Una manada en el llano: se traen a Wrangel en 1975 (20) y hoy son ~1 000", x: 1500, z: 600, r: 220, guardado: true, reality: "real", source: WRANGEL.bueyes.source },
    { id: "renos", nombre: "Los renos", desc: "Un rebaño en la tundra: renos domésticos traídos en los años 1950, hoy asilvestrados", x: -1700, z: -400, r: 220, guardado: true, reality: "real", source: WRANGEL.renos.source },
    { id: "zorros", nombre: "Las zorreras del zorro ártico", desc: "Sus madrigueras, cerca del nido de los lemmings: su comida favorita", x: -800, z: -1800, r: 120, guardado: true, reality: "real", source: `${W("Arctic_fox")}; Angerbjörn et al. 1999, J. Anim. Ecol. 68: 34` },
    { id: "osas", nombre: "Las guaridas de las osas polares", desc: "En las laderas nevadas de los montes del noroeste: Wrangel tiene la mayor densidad de guaridas de osa polar del mundo", x: -4600, z: -3300, r: 500, guardado: false, reality: "real", source: WRANGEL.osas.source },
    { id: "morsas", nombre: "La playa de las morsas", desc: "En la costa del sur, una manada de morsas del Pacífico tumbada en la orilla", x: 2600, z: TUNDRA.costaZ + 150, r: 400, guardado: false, reality: "real", source: `${W("Wrangel_Island")}; ${W("Walrus")}` },
    { id: "mamut", nombre: "El guardián: el mamut lanudo", desc: "Ronda la tundra alrededor de todo lo que hay en ella; el último refugio de los mamuts fue Wrangel, hasta hace ~4 000 años", x: 0, z: 3900, r: 300, guardado: false, reality: "ficcion", source: `${WRANGEL.mamutHastaAnos.source}; su talla y que guarde, ficción (D134)` },
  ];
}

// ── El guardián: el mamut lanudo ─────────────────────────────────────────────────────────────────────────────────────

export const MAMUT_REAL = {
  largoM: fact(5.5, "real", `${W("Woolly_mammoth")}: los machos, 2,7–3,5 m a la cruz y 4–8 t (Larramendi 2016)`, "nuestro: ~5,5 m de la frente a la grupa, con la proporción del elefante asiático"),
  alzadaM: fact(3, "real", `${W("Woolly_mammoth")}: los machos, 2,7–3,5 m a la cruz (Larramendi 2016: 2,8–3,15 de media)`),
  /** Its body's breadth (m): ~0,3 of its length (ours, from skeletons). */
  anchoL: fact(0.3, "ficcion", "nuestro: ~1,6 m de ancho, de esqueletos de museo"),
  /** Walking pace of an elephant (m/s). */
  pasoMs: fact(1.4, "real", "Hutchinson et al. 2006, «Locomotion in Asian and African elephants», J. Exp. Biol. 209: 3812–3827 (andan cómodos a ~1–2 m/s)", "nuestro: 1,4 m/s para el mamut"),
  /** Grazing as it goes (m/s). */
  paceMs: fact(0.3, "ficcion", "nuestro: pace andando despacio"),
  zancadaM: fact(2, "real", `${W("Woolly_mammoth")}: una huella de 11 300 años con zancadas de 2 m`),
} as const;

export const ESCALA_MAMUT = escalaProtector(MAMUT_REAL.largoM.value);
/** Its size in the scene (m): head to rump, breadth, its body's middle over the ground, where its feet go. */
export const TALLA_MAMUT = (() => {
  const L = MAMUT_REAL.largoM.value * ESCALA_MAMUT;
  const alzada = MAMUT_REAL.alzadaM.value * ESCALA_MAMUT;
  return {
    largo: L,
    ancho: MAMUT_REAL.anchoL.value * L,
    alzada,
    /** Its trunk's middle over the ground (the chest, ~0,7 of its height at the withers; nuestro). */
    centroY: 0.7 * alzada,
    /** The feet: ahead and behind its middle, and out to each side (L; from its morphology, ours). */
    pies: { delante: 0.22, detras: 0.18, lado: 0.12, r: 0.045 },
    /** The trunk's tip: ahead of its middle and over the ground (L). */
    trompa: { delante: 0.55, alto: 0.05 },
  } as const;
})();

/** Its round and its day (nuestro, K5). */
export const RONDA_MAMUT = {
  margen: 150,
  azInicioDeg: 90,
  rondaS: 900,
  descansoS: 300,
  transicionS: 30,
  source: "nuestro (K5): rodea la tundra andando y, en su descanso, pace andando despacio",
} as const;

/** What it rounds: the places inside its round (the nest of the lemming the farthest). */
export const obstaculosTundra = (): Obstaculo[] => sitiosTundra().filter((s) => s.guardado).map((s) => ({ id: s.id, x: s.x, z: s.z, r: s.r }));

/** The mammoth's round (K5), from what there is in the tundra: if a place is added or moves, the round opens. */
export function rondaMamut(): RondaDragon {
  const R = RONDA_MAMUT;
  const T = TALLA_MAMUT;
  const F = froude(ESCALA_MAMUT);
  // A level round at its middle's height over the ground (the plain's hills are a few metres; it walks over them).
  return planRonda({
    centro: { x: 0, z: 0 },
    obstaculos: obstaculosTundra(),
    techo: T.centroY,
    sobreTecho: 0,
    subeDescanso: 0,
    margen: R.margen,
    largo: T.largo,
    envergadura: T.ancho,
    ancho: T.ancho,
    azInicio: (R.azInicioDeg * Math.PI) / 180,
    velocidad: MAMUT_REAL.pasoMs.value * F.velocidad,
    velocidadDescanso: MAMUT_REAL.paceMs.value * F.velocidad,
    aleteoHz: (MAMUT_REAL.pasoMs.value / MAMUT_REAL.zancadaM.value) * F.frecuencia,
    aleteoAmp: 0,
    diedro: 0,
    aletazos: 1,
    planeoS: 0,
    rondaS: R.rondaS,
    descansoS: R.descansoS,
    transicionS: R.transicionS,
    alabeoMax: 0,
    donde: "de la tundra",
    descansa: "descansa: pace andando despacio por la tundra",
    verbos: { bate: "andando", planea: "andando" },
  });
}

/** A cycle of its guard (s): a lap at its slowest and its whole day (as the guards on a round). */
export const cicloMamut = (R: RondaDragon): number => (2 * Math.PI * R.radio) / R.velocidadDescanso + R.rondaS + R.descansoS;

/**
 * Its body at state `e` (balls): along its trunk at its middle's height (its axis, head ahead), its four feet on the
 * ground stepping (the lateral walk of the elephants: hind and fore of one side, then the other) and its trunk's tip.
 */
export function cuerpoMamut(R: RondaDragon, e: EstadoDragon, t: number): Bola[] {
  const T = TALLA_MAMUT;
  const L = T.largo;
  const out: Bola[] = [];
  const r = T.ancho / 2;
  const at = (a: number, lado: number, y: number, rr: number): Bola => ({ x: e.en.x + e.rumbo.x * a + e.fuera.x * lado, y, z: e.en.z + e.rumbo.z * a + e.fuera.z * lado, r: rr });
  for (let i = 0; i <= 6; i++) out.push(at(L * (0.4 - (0.8 * i) / 6), 0, e.en.y, r));
  // Each foot swings ±a quarter stride ahead and back (scaled), half a step out of phase from side to side.
  const paso = (MAMUT_REAL.zancadaM.value * ESCALA_MAMUT) / 4;
  const fase = 2 * Math.PI * R.aleteoHz * t;
  const amplitud = e.fase === "ronda" ? 1 : 0.3;
  // [along (L), side, phase]: the right hind and fore together, then the left ones (the elephants' lateral walk).
  for (const [a, lado, k] of [[T.pies.delante, 1, 0], [-T.pies.detras, 1, 0.25], [T.pies.delante, -1, 0.5], [-T.pies.detras, -1, 0.75]] as const)
    out.push(at(a * L + paso * Math.sin(fase + 2 * Math.PI * k) * amplitud, lado * T.pies.lado * L, T.pies.r * L, T.pies.r * L));
  out.push(at(T.trompa.delante * L, 0, T.trompa.alto * L, T.pies.r * L * 0.6));
  return out;
}

/** THE MAMMOTH'S GUARD (K5; fauna/application/guardias.ts registers it): round everything of the tundra, at ground level. */
export function guardiaMamut(protector: string): Guardia {
  const R = rondaMamut();
  const cicloS = cicloMamut(R);
  const obs = obstaculosTundra();
  // Outside its round: the mountains and the shore, which it must not walk into either.
  const fuera: Obstaculo[] = sitiosTundra().filter((s) => !s.guardado && s.id !== "mamut").map((s) => ({ id: s.id, x: s.x, z: s.z, r: s.r }));
  return {
    protector,
    donde: "la tundra de Wrangel: el nido del lemming, las manadas, las zorreras y la llegada",
    cicloS,
    cuerpo: (t) => cuerpoMamut(R, estadoDragon(R, t + cicloS), t),
    guarda: obs.map((o): CosaGuardada => ({ id: o.id, c: { x: o.x, y: alturaTundra(o.x, o.z), z: o.z }, r: o.r })),
    cerca: TALLA_MAMUT.largo,
    choca: (b) => [...obs, ...fuera].find((o) => Math.hypot(b.x - o.x, b.z - o.z) < o.r + b.r)?.id,
    // Its line on the ground (its young walks there, under its belly, between its legs).
    linea: (t) => {
      const p = estadoDragon(R, t + cicloS).en;
      return { x: p.x, y: 0, z: p.z };
    },
  };
}

// ── El emblema: el lemming de collar ─────────────────────────────────────────────────────────────────────────────────

export const LEMMING_REAL = {
  largoM: fact(0.14, "real", `${W("Northern_collared_lemming")}: ~14 cm y 1,5 cm de cola, ~40 g; ${ADW_LEM}: 100–157 mm`),
  gestacionD: fact(20, "real", `${ADW_LEM}: 19–21 días (AnAge: 20)`),
  camada: fact(3.4, "real", `${ADW_LEM}: 1–11 crías, 3,4 de media; dos o tres camadas al año`),
  criaG: fact(3.8, "real", `${ADW_LEM}: ~3,8 g al nacer`),
  criaM: fact(0.045, "ficcion", "nuestro: ~4,5 cm la cría de 3,8 g (no se publica su largo)"),
  desteteD: fact(18, "real", `${ADW_LEM}: destete a los 15–20 días`),
  adultoD: fact(30, "real", `${ADW_LEM}: madura hacia el mes (las hembras, a veces antes)`, "nuestro: 30 días hasta la talla de adulto"),
  blanco: fact("el único roedor que se vuelve blanco en invierno", "real", `${W("Dicrostonyx")}: «the only rodents known to do so»`),
  mito: fact("el «suicidio en masa» es un mito: en White Wilderness (Disney, 1958) los empujaron por un barranco", "real", `${W("Lemming")}; ${W("White_Wilderness_(film)")}`),
} as const;

const lineal = (a: number, b: number, u: number): number => a + (b - a) * Math.max(0, Math.min(1, u));
/** How long its young takes to leave the nest (days): a moment (nuestro, as the dove's). */
const SALIR_D = 0.5;
const GEST = LEMMING_REAL.gestacionD.value;
const ADULTO = LEMMING_REAL.adultoD.value;

/** K5: the lemming's womb (D145): gestating in its mother in the nest under the snow; born, it leaves it and grows outside. */
export const VIENTRE_LEMMING: VientreEmblema = {
  santuario: 1,
  emblema: "el lemming de collar",
  vientre: "el nido de hierba bajo la nieve de la tundra (real: ADW; K5, src/s1-tundra.ts)",
  nacer: "el parto: la cría (~3,8 g), ciega y desnuda, nace a los 19–21 días en el nido bajo la nieve (ADW); aquí, como el emblema nace con su protector esperándolo, sale del nido enseguida (D145) hacia el mamut, que la recibe (K2)",
  fin: GEST + SALIR_D + ADULTO + 6,
  en: (k) => {
    const E = ESCALA_EMBLEMA;
    const P = LEMMING_REAL;
    if (k < GEST) return { prenatal: true, lugar: "vientre", largo: lineal(0.004, P.criaM.value, k / GEST) * E };
    if (k < GEST + SALIR_D) return { prenatal: false, lugar: "saliendo", largo: P.criaM.value * E };
    return { prenatal: false, lugar: "fuera", largo: lineal(P.criaM.value, P.largoM.value, (k - GEST - SALIR_D) / ADULTO) * E };
  },
};

/** A phase of the nest the scene shows (as the dove's and the blobfish's). */
export interface FaseLemming extends FaseRango {
  readonly nombre: string;
  readonly lugar: LugarVientre;
  readonly que: string;
  readonly reality: Reality;
  readonly source: string;
}
const fase = (id: string, desde: number, hasta: number, lugar: LugarVientre, nombre: string, que: string, reality: Reality, source: string): FaseLemming => ({ id, desde, hasta, lugar, nombre, que, reality, source });
const mm = (m: number): string => `${Math.round(m * ESCALA_EMBLEMA)} m`;

/** K5: the lemming's phases at ×776 (the embryo in its mother, the pup ~35 m at birth, grown 109 m). */
export const FASES_LEMMING: readonly FaseLemming[] = [
  fase("gesta", 0, GEST - 1, "vientre", "Se gesta bajo la nieve", `Su madre, blanca de invierno, en el nido de hierba al pie del ventisquero: gesta 19–21 días; la cría crece en ella hasta ~${mm(LEMMING_REAL.criaM.value)}`, "real", ADW_LEM),
  fase("parto", GEST - 1, GEST, "vientre", "El parto", "El último día, en el nido: nace la camada (1–11 crías; aquí, la del emblema)", "real", ADW_LEM),
  fase("sale", GEST, GEST + SALIR_D, "saliendo", "Sale hacia el mamut", `La cría (~${mm(LEMMING_REAL.criaM.value)}) sale del nido por su túnel en la nieve hacia el mamut, que la espera (D145, K2: de verdad sigue en el nido hasta el destete)`, "ficcion", "D145 y K2 (Berón 2026-12-14 y 12-15)"),
  fase("crece", GEST + SALIR_D, GEST + SALIR_D + ADULTO, "fuera", "Crece con el mamut", `Bajo el vientre del mamut, entre sus patas, crece hasta los ${mm(LEMMING_REAL.largoM.value)} del adulto en ~${ADULTO} días`, "real", `${LEMMING_REAL.adultoD.source}; con el mamut, ficción (K2)`),
  fase("adulto", GEST + SALIR_D + ADULTO, VIENTRE_LEMMING.fin, "fuera", "Adulto", "Ya adulto, sigue al mamut; la madre vuelve a criar en el nido", "real", LEMMING_REAL.camada.source),
];
/** K5: the pace of its clock in the scene (~80 s a cycle; the birth slow, so it is seen). */
export const RELOJ_LEMMING: readonly TramoReloj[] = [
  { hasta: GEST - 1, diasPorS: 0.8 },
  { hasta: GEST, diasPorS: 0.12 },
  { hasta: GEST + SALIR_D, diasPorS: 0.04 },
  { hasta: VIENTRE_LEMMING.fin, diasPorS: 1.2 },
];
/** When it is born (the clock's k): the scene holds the birth until the mammoth is by the nest (K2). */
export const NACE_LEMMING_K = GEST;

// ── La fauna de base (reglas.md §6.3: al doble, como fuera en el 1) ──────────────────────────────────────────────────

/** Its draw scale outside (D82, D87: at least ×2 their real size, the same as the 1's outside). */
export const FUERA_TUNDRA = 2;

export interface FaunaTundra {
  /** Its id in the morphology library (the 1's species: santuario1*.ts). */
  readonly id: string;
  readonly sitio: string;
  readonly n: number;
  /** Its real length (m: its morphology's). */
  readonly realM: number;
  readonly source: string;
}

/** The species of Wrangel in the scene (all of them real there), by their place; the lemming and the mammoth apart. */
export const FAUNA_TUNDRA: readonly FaunaTundra[] = [
  { id: "buey-almizclero", sitio: "bueyes", n: 8, realM: 2.1, source: WRANGEL.bueyes.source },
  { id: "reno", sitio: "renos", n: 10, realM: 1.9, source: WRANGEL.renos.source },
  { id: "zorro-artico", sitio: "zorros", n: 4, realM: 0.65, source: W("Arctic_fox") },
  { id: "oso-polar", sitio: "osas", n: 3, realM: 2.5, source: WRANGEL.osas.source },
  { id: "morsa", sitio: "morsas", n: 12, realM: 3, source: W("Walrus") },
];
