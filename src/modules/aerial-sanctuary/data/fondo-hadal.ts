import type { Reality } from "@core/reality";
import { allocate, type PopulationTable, type Trophic } from "@modules/fauna/domain/population";
import type { Traits } from "@modules/fauna/domain/predation";
import { fact, type Fact } from "./sources";
import { FONDO_MARINO, FUENTES_S2, RESIDENTES_S2, presionBar } from "./fondo-marino";
import { ABISALES_POR_PERSONA, FUERA_S2 } from "./fauna-s2";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { BORRON_FONDO } from "./emblemas-segunda-parte";

/**
 * EL FONDO DE LA FOSA DE LAS SANDWICH DEL SUR (D123, D124, T96; Berón 2026-12-12: «recrear el fondo con lo real: la
 * oscuridad, la bioluminiscencia, el brillo de las chimeneas y la lava de un volcán submarino; la fauna hadal real»;
 * docs/design/santuario2.md «El fondo de la fosa»). La escena a la que lleva la compuerta de arriba de la nave del 2
 * (data/compuertas.ts), cargada aparte (src/fondo-hadal.ts).
 *
 * Lo que se ve, con su fuente: oscuridad total (no llega luz del sol pasados ~1 000 m); los focos del submarino, conos
 * de luz que el agua dispersa y apaga en decenas de metros; la luz de los animales; el brillo débil de las chimeneas
 * hidrotermales (White et al. 2002) y el rojo de la lava al salir de un volcán submarino (West Mata 2009, NOAA). Nada de
 * infrarrojo: el agua lo absorbe en milímetros. El fondo es sedimento y las paredes de la fosa suben a los lados.
 */

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const JAMIESON = "Jamieson, Stewart, Weston y Bongiovanni 2021, «Hadal fauna of the South Sandwich Trench, Southern Ocean: baited camera survey from the Five Deeps Expedition», Deep-Sea Research II 194: 104987 (de 6 044 a 8 265 m: tres peces caracol, cuatro anfípodos carroñeros —Eurythenes andhakarae, Hirondellea dubia, Bathycallisoma schellenbergi—, ofiuras y holoturias elpídidas en las cuencas del eje)";

/** Lo que dice de la luz y del sitio, con su etiqueta (para la escena y el doc). */
export const LUZ_HADAL = {
  sinSol: { value: 1000, reality: "real" as Reality, source: `${W("Aphotic_zone")} (por debajo de ~1 000 m no llega la luz del sol)` },
  /** El agua absorbe el infrarrojo en milímetros a centímetros: no se usa para ver. */
  infrarrojo: { reality: "real" as Reality, source: `${W("Electromagnetic_absorption_by_water")} (el infrarrojo cercano se absorbe en centímetros; el azul, el que más llega)` },
  /** Los focos: diez paneles LED de 20 000 lm; en el agua clara se ve a decenas de metros (nuestro: 40 m de alcance). */
  focos: { value: 40, reality: "real" as Reality, source: `${FUENTES_S2.limitingFactor}; el alcance, nuestro (la dispersión del agua y la nieve marina)` },
  chimeneas: { reality: "real" as Reality, source: "White, Chave y Reynolds 2002, Journal of Geophysical Research 107(B1): 2001JB000206 (luz débil en las chimeneas de 350 °C: sobre todo térmica, roja; la ve una cámara a oscuras, el ojo apenas); Van Dover et al. 1989, Nature 337: 458 (la gamba de las fuentes la ve)" },
  lava: { reality: "real" as Reality, source: "Resing et al. 2011, Nature Geoscience 4: 799–806; NOAA Ocean Explorer, West Mata 2009 (lava de bonita al rojo vivo que sale a 1 200 m y se apaga en segundos en el agua: almohadillas y burbujas de gas)" },
  bioluminiscencia: { reality: "real" as Reality, source: "Martini y Haddock 2017, Scientific Reports 7: 45750 (el 76 % de los animales del agua profunda dan luz; en el fondo hadal, sobre todo el plancton que se enciende al rozarlo)" },
} as const;

/**
 * El sitio (nuestro, con lo real): el fondo plano de una cuenca del eje de la fosa (y = 0), alargada a lo largo de x;
 * las paredes suben a los lados (−z, la interior, la del arco, con su volcán y un deslizamiento; +z, la exterior, en
 * escalones: domain/terreno-fosa.ts, J1). Medidas de la escena, m.
 */
export const FOSA = {
  profundidad: FONDO_MARINO.marM,
  presionBar: presionBar(FONDO_MARINO.marM.value),
  aguaC: FONDO_MARINO.aguaFondoC,
  /** La cuenca del eje: media anchura del fondo plano (z) y medio largo (x). */
  fondoHalfZ: 140,
  fondoHalfX: 420,
  /** Lo que suben las paredes a la vista. */
  paredAlto: 260,
  /** La compuerta en el sedimento: donde sale el submarino (el centro). */
  compuerta: { x: 0, z: 0, r: 11 },
  /** Las chimeneas: tres, al este (nuestro de sitio: las fuentes de verdad están en la dorsal de Escocia del Este, Rogers et al. 2012). */
  chimeneas: [
    { x: 150, z: 60, alto: 14 },
    { x: 168, z: 78, alto: 9 },
    { x: 140, z: 88, alto: 6 },
  ],
  /** El volcán, en la pared del arco (nuestro de sitio: el arco de las Sandwich del Sur es volcánico, Protector Shoal 1962). */
  volcan: { x: -230, z: -150, alto: 90, r: 120 },
  /**
   * La carroña que cae (un pez muerto): donde se juntan los carroñeros. J1 (D170: «la fauna visible»): delante de la
   * compuerta (a 30 m, donde se mira al salir), junto al módulo de cebo que la alumbra (`MODULO_CEBO`).
   */
  carrona: { x: 0, z: 30 },
  reality: "ficcion" as Reality,
  source: `nuestro (D123): el sitio; ${FUENTES_S2.factorian}; ${JAMIESON}; chimeneas: Rogers et al. 2012, PLoS Biology 10: e1001234 (dorsal de Escocia del Este); volcán: ${W("South_Sandwich_Islands")} (arco volcánico, Protector Shoal 1962)`,
} as const;

/**
 * Where the adult emblem lies (nuestro). J1 (D170, Berón: «un cubo gigante sobre la compuerta»): it was its 466 m body,
 * drawn as blocks, whose head and flank reached over the hatch; now sculpted (esculturas-limulo.ts) and moved west and
 * onto the outer wall's first terrace: its flank 155 m or more from the hatch, its head ~170 m, clear of the volcano.
 */
export const EMBLEMA_HADAL = { x: -330, z: 160 } as const;

/**
 * J1 (D170): el módulo de cebo de la expedición (real: Five Deeps bajó a esta fosa módulos con cebo, cámaras y luces,
 * los que filmaron su fauna: Jamieson et al. 2021): un trípode con su caja de cebo junto a la carroña, sus focos
 * alumbran a los carroñeros que acuden (si no, en la oscuridad no se verían).
 */
export const MODULO_CEBO = {
  x: FOSA.carrona.x + 5,
  z: FOSA.carrona.z + 4,
  alto: 2.2,
  /** El alcance de su luz en el agua (m; nuestro). */
  luzM: 16,
  reality: "real" as Reality,
  source: `${JAMIESON} (cámaras con cebo en módulos que se dejan caer al fondo y suben solos); la forma y la luz, nuestras`,
} as const;

/**
 * J1 (D170: «el volcán como uno submarino real»): el volcán del arco, como West Mata (Lau, 2009), el primero que se vio
 * entrar en erupción en el fondo: un cono de lava almohadillada (la lava que sale bajo el agua se enfría en «almohadas»),
 * coladas al rojo por una ladera, piedra pómez y derrubios en su falda, y desde la boca una columna de burbujas (gas:
 * vapor, CO₂, SO₂) y de ceniza que sube. Lo real con su fuente; el tamaño y el sitio, nuestros.
 */
export const VOLCAN_SUBMARINO = {
  almohadillas: { reality: "real" as Reality, source: "Resing et al. 2011, Nature Geoscience 4: 799–806 (West Mata: almohadillas de boninita al rojo, explosiones de gas y lava); Wikipedia, https://en.wikipedia.org/wiki/Pillow_lava" },
  pomez: { reality: "real" as Reality, source: "Carey et al. 2018, Science Advances 4: e1701121 (Havre 2012: pómez y derrubios en las laderas de un volcán submarino); Wikipedia, https://en.wikipedia.org/wiki/Pumice" },
  columna: { reality: "real" as Reality, source: "Resing et al. 2011 (columnas de burbujas y de ceniza sobre la boca de West Mata, filmadas por el Jason); NOAA Ocean Explorer, West Mata 2009" },
  /** Las almohadas del cono y de las coladas; las burbujas y la ceniza de la columna (nuestro: lo que cabe en un móvil). */
  nAlmohadas: 420,
  nPomez: 160,
  nBurbujas: 260,
  nCeniza: 340,
  /** Lo que sube la columna sobre la boca (m; nuestro). */
  columnaM: 150,
} as const;

/**
 * B4 (D163): where one looks up at the floor's guardian, the Ichthyotitan (data/ichthyotitan.ts), rounding the basin
 * high over it: the basin's middle, south of the hatch, clear of the rest.
 */
export const GUARDIAN_HADAL = { x: 0, z: -90, r: 40 } as const;

/** A place of the trench floor (T108, D138), for the ship's Mapa: where it is in the scene (m) and what is there. */
export interface SitioFondo {
  readonly id: string;
  readonly nombre: string;
  readonly que: string;
  readonly x: number;
  readonly z: number;
  /** How far round it the place reaches (m): «Ir» stops at its edge. */
  readonly r: number;
  readonly reality: Reality;
}

/**
 * T108 (D138: «tanto los lugares de la planta nuclear como del fondo marino deben aparecer en el mapa de sanctuary2»): the
 * trench floor's places, the same the scene draws (src/fondo-hadal.ts). In the ship's Mapa each is an entry whose «Ir»
 * goes out through the upper gate (swimming, with «Abismo» and «Luz»; or in the submarine) and on to it.
 */
export function sitiosFondo(): readonly SitioFondo[] {
  const ch = FOSA.chimeneas[0];
  const fauna = ESPECIES_HADAL.map((e) => e.nombre.replace(/^una? /, "")).join(", ");
  return [
    { id: "compuerta", nombre: "La compuerta del fondo", que: `La salida de la esclusa de la nave en el sedimento del fondo de la fosa, a ${FONDO_MARINO.marM.value.toLocaleString("es-ES")} m y ~${Math.round(presionBar(FONDO_MARINO.marM.value))} bar: por ella se vuelve a la nave`, x: FOSA.compuerta.x, z: FOSA.compuerta.z, r: FOSA.compuerta.r, reality: "ficcion" },
    { id: "limiting-factor", nombre: "El submarino: el DSV Limiting Factor", que: `El sumergible de la esclusa (${LIMITING_FACTOR.largo.toLocaleString("es-ES")} × ${LIMITING_FACTOR.ancho.toLocaleString("es-ES")} m), el que bajó a esta fosa en 2019: amarrado junto a la compuerta cuando se sale a nado`, x: FOSA.compuerta.x + FOSA.compuerta.r + 6, z: FOSA.compuerta.z, r: 6, reality: "real" },
    { id: "emblema", nombre: "El emblema: el cangrejo herradura adulto", que: "El cangrejo herradura del 2 (Limulus polyphemus), adulto, a la escala de los emblemas, contra la pared exterior: ara el sedimento buscando almejas, las tritura con las patas, se entierra y descansa, para dar la vuelta nada boca arriba por encima de las paredes y, posado boca arriba, se endereza haciendo palanca con el telson (D9). Se gestó en el agujero negro de la nave, creció en su criadero y salió ya crecido por la compuerta. En su tiempo libre (de 20:00 a 21:30) no está aquí: hace la ronda de la nave en la estela del kraken, de aprendiz (D172)", x: EMBLEMA_HADAL.x, z: EMBLEMA_HADAL.z, r: Math.round(0.35 * ESCALA_EMBLEMA), reality: "ficcion" },
    { id: "chimeneas", nombre: "Las chimeneas hidrotermales", que: `${FOSA.chimeneas.length} chimeneas oscuras con su tapete de bacterias y un brillo rojo débil en la boca (White et al. 2002)`, x: ch.x, z: ch.z, r: 12, reality: "real" },
    { id: "volcan", nombre: "El volcán submarino", que: "En la pared del arco, como West Mata: un cono de lava almohadillada, una colada al rojo vivo que se apaga en el agua, piedra pómez y derrubios en su falda y una columna de burbujas y ceniza sobre la boca (el arco de las Sandwich del Sur es volcánico)", x: FOSA.volcan.x, z: FOSA.volcan.z, r: FOSA.volcan.r, reality: "real" },
    { id: "carrona", nombre: "La carroña y la fauna hadal", que: `Un pez muerto en el sedimento delante de la compuerta, donde acuden los carroñeros, alumbrado por el módulo de cebo de la expedición; la fauna de esta fosa (Jamieson et al. 2021): ${fauna}`, x: FOSA.carrona.x, z: FOSA.carrona.z, r: 12, reality: "real" },
    { id: "borron", nombre: "El emblema del fondo: el pez borrón", que: "Psychrolutes marcidus, adulto, a la escala de los emblemas (30 cm reales: ~233 m), flotando sobre el sedimento junto a su nido: miles de huevos rosados (~3 m) de donde salen nadando las larvas y crece fuera la del emblema (T128). Su agua de verdad está a 600–1 200 m (aquí, licencia); «el animal más feo» solo fuera de ella, cuando su carne gelatinosa se deshace sin la presión; amenazado por la pesca de arrastre", x: BORRON_FONDO.x, z: BORRON_FONDO.z, r: BORRON_FONDO.r, reality: "ficcion" },
    { id: "guardian", nombre: "El guardián: el Ichthyotitan", que: "Ichthyotitan severnensis, el mayor reptil marino conocido (~25 m), a la talla de los protectores: ronda la cuenca muy por encima de las paredes, guardando al emblema; en la oscuridad se le ve por el plancton que enciende al rozarlo. Desde aquí, mirando arriba", x: GUARDIAN_HADAL.x, z: GUARDIAN_HADAL.z, r: GUARDIAN_HADAL.r, reality: "ficcion" },
    { id: "xenofioforos", nombre: "El campo de xenofióforos", que: `${XENOFIOFOROS.n} xenofióforos, protistas gigantes de hasta ~${Math.round(XENOFIOFOROS.tamM.value * 100)} cm, bultos frágiles sobre el sedimento alrededor de la compuerta, a la luz de sus lámparas`, x: -25, z: 18, r: 30, reality: "real" },
  ];
}

/** El submarino de la escena (y el de la esclusa): el DSV Limiting Factor, sus medidas reales. */
export const LIMITING_FACTOR = {
  largo: 4.6,
  ancho: 1.9,
  alto: 3.7,
  esferaR: 0.75,
  /** Velocidades reales: 2–3 nudos de lado, 1–2 de subida (m/s). */
  lado: 1.3,
  subida: 0.8,
  /** En el juego, más deprisa para recorrer el sitio (nuestro). */
  juego: 6,
  reality: "real" as Reality,
  source: FUENTES_S2.limitingFactor,
} as const;

// ── La fauna hadal y su cadena (reglas.md §6) ──────────────────────────────────────────────────────────────────────

export type ModoHadal = "nada" | "fondo";
export type AlimentoHadal = "nieve" | "carrona";

export interface EspecieHadal {
  readonly id: string;
  readonly nombre: string;
  readonly nivel: Trophic;
  readonly peso: number;
  readonly modo: ModoHadal;
  readonly largo: Fact<number>;
  readonly masaKg: number;
  readonly fuerza: number;
  readonly coraza: number;
  readonly armas: number;
  /** Largos de su cuerpo por segundo (al doble). */
  readonly crucero: number;
  readonly carrera: number;
  readonly acierto?: number;
  readonly caza?: readonly string[];
  readonly come?: readonly AlimentoHadal[];
  readonly hambre: number;
  readonly racionKg: number;
  readonly dieta: string;
  /** Da luz (bioluminiscencia) o no, con su fuente. */
  readonly luz: string;
}

/**
 * La cadena del fondo hadal (real: Jamieson 2015, «The Hadal Zone», Cambridge University Press; Jamieson et al. 2021):
 * sin luz ni fuentes cerca, todo viene de arriba: la NIEVE MARINA (que se junta en las cuencas del eje, por el embudo de
 * la fosa) y la CARROÑA (peces y calamares muertos que caen). La comen las holoturias (la nieve) y los anfípodos (la
 * carroña); el pez caracol, el de arriba de la cadena hadal, caza anfípodos. Cambio respecto al plan (nuestro, regla
 * §1.6 «especies de una sola región»): la fauna es la que se vio EN ESTA FOSA, no la de las Marianas (Pseudoliparis swirei,
 * Hirondellea gigas) ni la de Kermadec (Alicella gigantea).
 */
export const ESPECIES_HADAL: readonly EspecieHadal[] = [
  { id: "elpidia", nombre: "una holoturia Elpidia", nivel: "presa", peso: 3, modo: "fondo", largo: fact(0.06, "real", `${W("Elpidia")}: de 2 a 6 cm; ${JAMIESON}`), masaKg: 0.01, fuerza: 0.02, coraza: 0.1, armas: 0, crucero: 0.08, carrera: 0.15, come: ["nieve"], hambre: 1, racionKg: 0.0005, dieta: "traga el sedimento con la nieve marina fresca que se junta en las cuencas del eje (Jamieson et al. 2021)", luz: "no da luz (supuesto: no se ha visto en Elpidia)" },
  { id: "hirondellea-dubia", nombre: "un anfípodo Hirondellea", nivel: "presa", peso: 4, modo: "nada", largo: fact(0.03, "real", `Dahl 1959 (la especie; GBIF https://gbif.org/species/5864208); el largo, ~3 cm, supuesto del género (Hirondellea gigas, hasta ~4,5 cm: ${W("Hirondellea_gigas")}); ${JAMIESON}`), masaKg: 0.0005, fuerza: 0.03, coraza: 0.2, armas: 0, crucero: 0.8, carrera: 3, come: ["carrona"], hambre: 1, racionKg: 0.0001, dieta: "carroñero: llega en enjambres de cientos a la carroña en minutos (Jamieson et al. 2021)", luz: "no da luz (real: los anfípodos carroñeros no son luminosos)" },
  { id: "eurythenes-andhakarae", nombre: "un anfípodo gigante Eurythenes", nivel: "meso", peso: 1, modo: "nada", largo: fact(0.1, "real", `d'Udekem d'Acoz y Havermans 2015 (la especie; GBIF https://gbif.org/species/127691975); el largo, 10 cm, supuesto del género (Eurythenes, de 4 a 15 cm: ${W("Eurythenes")}); ${JAMIESON}`), masaKg: 0.01, fuerza: 0.1, coraza: 0.3, armas: 0.3, crucero: 0.6, carrera: 2, acierto: 0.3, caza: ["hirondellea-dubia", "elpidia"], come: ["carrona"], hambre: 0.5, racionKg: 0.001, dieta: "carroñero y cazador: en las trampas los anfípodos grandes se comen a los pequeños y a los animales lentos (supuesto: depredador oportunista)", luz: "no da luz (real)" },
  { id: "pez-caracol-hadal", nombre: "un pez caracol hadal", nivel: "apice", peso: 0.5, modo: "nada", largo: fact(0.25, "real", `${JAMIESON} (tres especies de Liparidae aún sin nombre); el largo, el de su pariente de las Marianas, Pseudoliparis swirei, hasta 29 cm (Gerringer et al. 2017, Zootaxa 4358: 161–177)`), masaKg: 0.16, fuerza: 0.2, coraza: 0, armas: 0.4, crucero: 0.3, carrera: 1.2, acierto: 0.5, caza: ["hirondellea-dubia", "eurythenes-andhakarae"], hambre: 0.4, racionKg: 0.003, dieta: "caza anfípodos aspirándolos con la boca: el depredador de arriba del fondo hadal (Linley et al. 2016, Deep-Sea Research I 114: 99–110; Gerringer et al. 2017)", luz: "no da luz (real)" },
];
export const especieHadal = (id: string): EspecieHadal | undefined => ESPECIES_HADAL.find((e) => e.id === id);

/** El récord de profundidad de un pez, para la ficha (no vive aquí: otra fosa). */
export const RECORD_PEZ = fact(8336, "real", "Universidad de Australia Occidental y Universidad de Ciencia y Tecnología Marinas de Tokio, 2023 (filmado en 2022): un pez caracol, Pseudoliparis belyaevi, a 8 336 m en la fosa de Izu-Ogasawara; https://en.wikipedia.org/wiki/Snailfish");

/**
 * Los xenofióforos: protistas gigantes (foraminíferos, no animales) de hasta 20 cm que viven sobre el sedimento de las
 * fosas y guardan sedimento y vida pequeña en sus «tests»; se dibujan como el tapete del 2 (no entran en la cadena
 * de animales).
 */
export const XENOFIOFOROS = { n: 70, tamM: fact(0.12, "real", `${W("Xenophyophorea")} (hasta 20 cm; los más hondos, a 10 641 m en la fosa de las Marianas: Gooday et al. 2017)`) } as const;

export interface AlimentoHadalDef {
  readonly id: AlimentoHadal;
  readonly nombre: string;
  readonly kg0: number;
  readonly maxKg: number;
  readonly llega: number;
  readonly pierde: number;
  readonly fuente: string;
}
export const ALIMENTOS_HADAL: readonly AlimentoHadalDef[] = [
  { id: "nieve", nombre: "la nieve marina", kg0: 1, maxKg: 4, llega: 0.3, pierde: 0.05, fuente: "real: la fosa hace de embudo y la nieve marina se junta en su eje (Glud et al. 2013, Nature Geoscience 6: 284–288); su ritmo, nuestro" },
  { id: "carrona", nombre: "la carroña que cae", kg0: 0.5, maxKg: 20, llega: 0.4, pierde: 0.2, fuente: "real: los peces y calamares muertos que caen sostienen a los carroñeros hadales (Jamieson 2015); su ritmo, nuestro" },
];

/** La regla de animales por persona (reglas.md §6.2): los 12 residentes del 2 × K (el mismo ajuste). */
export const HADAL_POPULATION: PopulationTable = {
  perHuman: Object.fromEntries(ESPECIES_HADAL.map((e) => [e.id, e.peso])),
  level: Object.fromEntries(ESPECIES_HADAL.map((e) => [e.id, e.nivel])),
};
export function faunaHadalPlan(k = ABISALES_POR_PERSONA.value, personas = RESIDENTES_S2.value): Map<string, number> {
  return allocate(Math.max(0, Math.round(k * personas)), ESPECIES_HADAL.map((e) => e.id), HADAL_POPULATION).counts;
}

/** Al doble (reglas.md §6.3), sin tope (D175). */
export const escalaHadal = (id: string): number => (especieHadal(id) ? FUERA_S2.animales : 1);
export const largoDibujoHadal = (id: string): number => (especieHadal(id)?.largo.value ?? 0) * escalaHadal(id);

export function rasgosHadal(e: EspecieHadal): Traits {
  const L = largoDibujoHadal(e.id);
  return {
    massKg: e.masaKg,
    strength: e.fuerza,
    armour: e.coraza,
    agility: 0.4,
    armament: e.armas,
    packFactor: 0,
    diet: e.caza ? "carnivoro" : "omnivoro",
    medium: "agua",
    runMs: e.carrera * L,
    senseM: 3 + 6 * L,
    huntSuccess: e.acierto ?? 0,
    hungerPerDay: e.hambre,
    rangeM: 300,
    eats: e.caza ?? [],
  };
}
