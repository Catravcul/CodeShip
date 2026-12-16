import type { Reality } from "@core/reality";
import { allocate, type PopulationTable, type Trophic } from "@modules/fauna/domain/population";
import type { Traits } from "@modules/fauna/domain/predation";
import { fact, type Fact } from "./sources";
import { FONDO_MARINO, FUENTES_S2, RESIDENTES_S2, presionBar } from "./fondo-marino";
import { ABISALES_POR_PERSONA, FUERA_S2 } from "./fauna-s2";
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
  /**
   * O6 (Berón 2026-12-16 17:37: «las fosas termales y volcán están hechas a escala?»): un campo de chimeneas negras como
   * el E2 de la dorsal de Escocia del Este, la fuente de verdad de esta región (Rogers et al. 2012: chimeneas de hasta
   * 15 m, humo negro a 353 °C), alrededor de una torre de 40 m como Godzilla (licencia: la mayor que se ha visto, en el
   * Pacífico; `CHIMENEAS_HADAL`). La primera, la torre (el sitio del Mapa). Antes: tres de 14, 9 y 6 m.
   */
  chimeneas: [
    { x: 150, z: 62, alto: 40 },
    { x: 168, z: 80, alto: 15 },
    { x: 138, z: 88, alto: 12 },
    { x: 180, z: 56, alto: 11 },
    { x: 128, z: 66, alto: 9 },
    { x: 158, z: 102, alto: 8 },
    { x: 188, z: 92, alto: 6 },
    { x: 122, z: 98, alto: 5 },
    { x: 172, z: 38, alto: 3 },
    { x: 140, z: 42, alto: 2 },
  ],
  /**
   * O6: el volcán, a la escala del cono resurgente de la caldera Kemp, el volcán submarino de este mismo arco con fuentes
   * hidrotermales (~250 m de alto y ~1 km de ancho: `VOLCAN_SUBMARINO.tamano`), alzado desde el fondo de la cuenca
   * (`base`, m) en su extremo oeste, contra la pared del arco. Antes: 90 m de alto y 240 de ancho, en la pared.
   */
  volcan: { x: -560, z: -260, alto: 250, r: 500, base: 0 },
  /**
   * La carroña que cae (un pez muerto): donde se juntan los carroñeros. J1 (D170: «la fauna visible»): delante de la
   * compuerta (a 30 m, donde se mira al salir), junto al módulo de cebo que la alumbra (`MODULO_CEBO`).
   */
  carrona: { x: 0, z: 30 },
  reality: "ficcion" as Reality,
  source: `nuestro (D123): el sitio; ${FUENTES_S2.factorian}; ${JAMIESON}; chimeneas: Rogers et al. 2012, PLoS Biology 10: e1001234 (dorsal de Escocia del Este); volcán: ${W("South_Sandwich_Islands")} (arco volcánico, Protector Shoal 1962)`,
} as const;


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
  /** O6: su tamaño, el del cono resurgente de la caldera Kemp (arco de las Sandwich del Sur; real). */
  tamano: fact({ altoM: 250, anchoM: 1000 }, "real", "Kürzinger et al. 2023, «Seafloor investigations of the Kemp Caldera, the southernmost arc caldera», Geochemistry, Geophysics, Geosystems; Wikipedia, https://en.wikipedia.org/wiki/Kemp_Caldera (caldera de 8,6 × 6,5 km en el arco de las Sandwich del Sur, con un cono resurgente de ~1 km de ancho y ~250 m de alto y fumarolas blancas de 103–202 °C)"),
  /** O6: que entre en erupción como West Mata es licencia (Kemp tiene fumarolas, no lava): lo real es de otro arco. */
  erupcion: { reality: "licencia" as Reality, source: "la erupción, como West Mata (Resing et al. 2011, arco de Tonga); el cono, Kemp (este arco)" },
  almohadillas: { reality: "real" as Reality, source: "Resing et al. 2011, Nature Geoscience 4: 799–806 (West Mata: almohadillas de boninita al rojo, explosiones de gas y lava); Wikipedia, https://en.wikipedia.org/wiki/Pillow_lava" },
  pomez: { reality: "real" as Reality, source: "Carey et al. 2018, Science Advances 4: e1701121 (Havre 2012: pómez y derrubios en las laderas de un volcán submarino); Wikipedia, https://en.wikipedia.org/wiki/Pumice" },
  columna: { reality: "real" as Reality, source: "Resing et al. 2011 (columnas de burbujas y de ceniza sobre la boca de West Mata, filmadas por el Jason); NOAA Ocean Explorer, West Mata 2009" },
  /** Las almohadas del cono y de las coladas; las burbujas y la ceniza de la columna (nuestro: lo que cabe en un móvil). */
  nAlmohadas: 1400,
  nPomez: 420,
  nBurbujas: 420,
  nCeniza: 620,
  /** Lo que sube la columna sobre la boca (m; nuestro). */
  columnaM: 260,
} as const;

/**
 * O6: el campo de chimeneas (`FOSA.chimeneas`) y lo que vive en él, con su fuente. Lo de esta región es la dorsal de
 * Escocia del Este (E2 y E9, 2 400–2 600 m: Rogers et al. 2012); el sitio a 7 434 m, nuestro.
 */
export const CHIMENEAS_HADAL = {
  /** Las chimeneas negras de E2, de hasta 15 m, con su humo negro a 352,6 °C (E9: 382,8 °C). */
  alturaE2: fact(15, "real", "Rogers et al. 2012, «The discovery of new deep-sea hydrothermal vent communities in the Southern Ocean», PLoS Biology 10: e1001234 (E2: chimeneas de hasta 15 m que echan humo negro a 352,6 °C; E9, 382,8 °C)"),
  /** La torre del campo: como Godzilla, la mayor chimenea vista (40 m antes de caer en 1996), en el Pacífico: licencia. */
  torre: fact(40, "licencia", "Wikipedia, https://en.wikipedia.org/wiki/Hydrothermal_vent (Godzilla, frente a Oregón, llegó a 40 m antes de caer en 1996; algunas chimeneas pasan de 60 m); en esta región, licencia"),
  /** El humo negro: los sulfuros que precipitan al tocar el agua fría; sube como un penacho (nuestro: lo que se dibuja). */
  humo: fact(60, "real", "Rogers et al. 2012 (fluido claro que se vuelve humo negro al tocar el agua a ~0 °C); Wikipedia, https://en.wikipedia.org/wiki/Hydrothermal_vent; lo que sube el penacho dibujado (60 m), nuestro"),
  /** Los tapetes de bacterias: un halo alrededor de la zona activa y sobre la roca de su borde (real, E2). */
  tapetes: fact("halo de tapetes blancos alrededor de cada chimenea activa", "real", "Rogers et al. 2012 (tapetes de microbios en halo alrededor de la zona activa de E2 y sobre la roca de su borde)"),
  /** Gusanos tubícolas: no hay en estas fuentes (real): no se ponen. */
  gusanosTubicolas: fact(0, "real", "Rogers et al. 2012: en la dorsal de Escocia del Este no hay gusanos tubícolas siboglínidos, ni alvinélidos, mejillones batimodiolinos ni gambas alvinocarídidas; mandan el cangrejo yeti Kiwa (600 por m²), lapas peltospíridas y percebes Vulcanolepas"),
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
    { id: "chimeneas", nombre: "Las chimeneas hidrotermales", que: `Un campo de ${FOSA.chimeneas.length} chimeneas negras como las de la dorsal de Escocia del Este (de 2 a ${CHIMENEAS_HADAL.alturaE2.value} m, real) alrededor de una torre de ${CHIMENEAS_HADAL.torre.value} m como Godzilla (licencia): humo negro de sulfuros, un brillo rojo débil en la boca (White et al. 2002) y un halo de tapetes de bacterias; sin gusanos tubícolas (no los hay en estas fuentes)`, x: ch.x, z: ch.z, r: 12, reality: "real" },
    { id: "volcan", nombre: "El volcán submarino", que: "Al oeste, contra la pared del arco, del tamaño del cono de la caldera Kemp de este arco (~250 m de alto y ~1 km de ancho); en erupción como West Mata (licencia): un cono de lava almohadillada, una colada al rojo vivo que se apaga en el agua, piedra pómez y derrubios en su falda y una columna de burbujas y ceniza sobre la boca (el arco de las Sandwich del Sur es volcánico)", x: FOSA.volcan.x, z: FOSA.volcan.z, r: FOSA.volcan.r, reality: "real" },
    { id: "carrona", nombre: "La carroña y la fauna hadal", que: `Un pez muerto en el sedimento delante de la compuerta, donde acuden los carroñeros, alumbrado por el módulo de cebo de la expedición; la fauna de esta fosa (Jamieson et al. 2021): ${fauna}`, x: FOSA.carrona.x, z: FOSA.carrona.z, r: 12, reality: "real" },
    { id: "borron", nombre: "El emblema del fondo: el pez borrón", que: "Psychrolutes marcidus, a la escala de los emblemas (30 cm reales: ~233 m): nace aquí, de su esfera translúcida sobre el sedimento (O3), y desde entonces va con el Ichthyotitan, jugando a su lado, junto a su cabeza (O1, O16); «Ir» lleva a donde nada ahora. Su agua de verdad está a 600–1 200 m (aquí, licencia); «el animal más feo» solo fuera de ella, cuando su carne gelatinosa se deshace sin la presión; amenazado por la pesca de arrastre", x: BORRON_FONDO.x, z: BORRON_FONDO.z, r: BORRON_FONDO.r, reality: "ficcion" },
    { id: "guardian", nombre: "El guardián: el Ichthyotitan", que: "Ichthyotitan severnensis, el mayor reptil marino conocido (~25 m), a la talla de los protectores: ronda la cuenca muy por encima de las paredes, guardando al emblema; en la oscuridad se le ve por el plancton que enciende al rozarlo. Ronda dentro del sitio que se nada: el Mapa te lleva bajo su vientre, donde esté, para tocarlo", x: GUARDIAN_HADAL.x, z: GUARDIAN_HADAL.z, r: GUARDIAN_HADAL.r, reality: "ficcion" },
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
  /** K10: dónde vive (ids de `CASAS_HADAL`, los sitios del Mapa y los suyos); sin ellas, como en J1 (la carroña o la compuerta). */
  readonly casas?: readonly CasaHadal[];
  /** K10: el color de su luz, si da luz (se dibuja: un destello que se enciende al rozarlo). */
  readonly brilla?: number;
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
  { id: "elpidia", nombre: "una holoturia Elpidia", nivel: "presa", peso: 3, modo: "fondo", largo: fact(0.06, "real", `${W("Elpidia")}: de 2 a 6 cm; ${JAMIESON}`), masaKg: 0.01, fuerza: 0.02, coraza: 0.1, armas: 0, crucero: 0.08, carrera: 0.15, come: ["nieve"], hambre: 1, racionKg: 0.0005, dieta: "traga el sedimento con la nieve marina fresca que se junta en las cuencas del eje (Jamieson et al. 2021)", luz: "no da luz (supuesto: no se ha visto en Elpidia)", casas: ["compuerta", "xenofioforos", "chimeneas", "volcan", "borron", "compuerta"] },
  { id: "hirondellea-dubia", nombre: "un anfípodo Hirondellea", nivel: "presa", peso: 4, modo: "nada", largo: fact(0.03, "real", `Dahl 1959 (la especie; GBIF https://gbif.org/species/5864208); el largo, ~3 cm, supuesto del género (Hirondellea gigas, hasta ~4,5 cm: ${W("Hirondellea_gigas")}); ${JAMIESON}`), masaKg: 0.0005, fuerza: 0.03, coraza: 0.2, armas: 0, crucero: 0.8, carrera: 3, come: ["carrona"], hambre: 1, racionKg: 0.0001, dieta: "carroñero: llega en enjambres de cientos a la carroña en minutos (Jamieson et al. 2021)", luz: "no da luz (real: los anfípodos carroñeros no son luminosos)", casas: ["carrona", "compuerta", "chimeneas", "volcan", "borron", "compuerta"] },
  { id: "eurythenes-andhakarae", nombre: "un anfípodo gigante Eurythenes", nivel: "meso", peso: 1, modo: "nada", largo: fact(0.1, "real", `d'Udekem d'Acoz y Havermans 2015 (la especie; GBIF https://gbif.org/species/127691975); el largo, 10 cm, supuesto del género (Eurythenes, de 4 a 15 cm: ${W("Eurythenes")}); ${JAMIESON}`), masaKg: 0.01, fuerza: 0.1, coraza: 0.3, armas: 0.3, crucero: 0.6, carrera: 2, acierto: 0.3, caza: ["hirondellea-dubia", "elpidia"], come: ["carrona"], hambre: 0.5, racionKg: 0.001, dieta: "carroñero y cazador: en las trampas los anfípodos grandes se comen a los pequeños y a los animales lentos (supuesto: depredador oportunista)", luz: "no da luz (real)", casas: ["carrona", "chimeneas", "volcan", "borron", "compuerta"] },
  { id: "pez-caracol-hadal", nombre: "un pez caracol hadal", nivel: "apice", peso: 0.5, modo: "nada", largo: fact(0.25, "real", `${JAMIESON} (tres especies de Liparidae aún sin nombre); el largo, el de su pariente de las Marianas, Pseudoliparis swirei, hasta 29 cm (Gerringer et al. 2017, Zootaxa 4358: 161–177)`), masaKg: 0.16, fuerza: 0.2, coraza: 0, armas: 0.4, crucero: 0.3, carrera: 1.2, acierto: 0.5, caza: ["hirondellea-dubia", "eurythenes-andhakarae"], hambre: 0.4, racionKg: 0.003, dieta: "caza anfípodos aspirándolos con la boca: el depredador de arriba del fondo hadal (Linley et al. 2016, Deep-Sea Research I 114: 99–110; Gerringer et al. 2017)", luz: "no da luz (real)", casas: ["carrona", "chimeneas", "volcan", "borron", "compuerta"] },
  // K10 (Berón 2026-12-16: «un fondo marino cuidado por los miembros del santuario… más riqueza de flora y fauna de lo normal»):
  // más especies, las de esta fosa (Bathycallisoma, ofiuras) y, como licencia del fondo cuidado, de su profundidad o su región.
  { id: "bathycallisoma-schellenbergi", nombre: "un anfípodo Bathycallisoma", nivel: "presa", peso: 3, modo: "nada", largo: fact(0.025, "real", `${JAMIESON}; el largo, ~2,5 cm, supuesto de su familia (Scopelocheiridae)`), masaKg: 0.0004, fuerza: 0.03, coraza: 0.2, armas: 0, crucero: 0.8, carrera: 3, come: ["carrona"], hambre: 1, racionKg: 0.0001, dieta: "carroñero: llega con los demás anfípodos a la carroña (Jamieson et al. 2021)", luz: "no da luz (real: los anfípodos carroñeros no son luminosos)", casas: ["carrona", "compuerta"] },
  { id: "ofiura-hadal", nombre: "una ofiura hadal", nivel: "presa", peso: 3, modo: "fondo", largo: fact(0.12, "real", `${JAMIESON} (ofiuras en las cuencas del eje); ~12 cm de brazo a brazo, supuesto (${W("Brittle_star")})`), masaKg: 0.01, fuerza: 0.02, coraza: 0.3, armas: 0, crucero: 0.15, carrera: 0.4, come: ["nieve", "carrona"], hambre: 1, racionKg: 0.0004, dieta: "recoge con los brazos la nieve marina del sedimento y restos de carroña", luz: "licencia: muchas ofiuras dan luz verde al tocarlas (Mallefet et al. 2004); la hadal, no medida", brilla: 0x50ffa0, casas: ["compuerta", "xenofioforos", "carrona", "chimeneas", "borron"] },
  { id: "enypniastes", nombre: "una holoturia nadadora Enypniastes", nivel: "presa", peso: 1.5, modo: "nada", largo: fact(0.25, "licencia", `${W("Enypniastes")} (hasta ~25 cm, del océano Austral; vive de ~500 a más de 5 000 m: aquí, a 8 000 m, licencia del fondo cuidado)`), masaKg: 0.1, fuerza: 0.02, coraza: 0.05, armas: 0, crucero: 0.12, carrera: 0.4, come: ["nieve"], hambre: 1, racionKg: 0.002, dieta: "nada a un metro del fondo, se posa y traga la capa de arriba del sedimento", luz: "da luz (real): su piel brilla en azul verdoso al tocarla, y la suelta pegada al atacante (Wikipedia, Enypniastes)", brilla: 0x60e0ff, casas: ["compuerta", "xenofioforos", "chimeneas", "volcan", "borron"] },
  { id: "macellicephala", nombre: "un poliqueto de escamas Macellicephala", nivel: "meso", peso: 1, modo: "fondo", largo: fact(0.05, "licencia", `~5 cm, del género (${W("Polynoidae")}); los polinoides viven en todas las fosas (Jamieson 2015, The Hadal Zone)`), masaKg: 0.002, fuerza: 0.05, coraza: 0.3, armas: 0.3, crucero: 0.3, carrera: 1, acierto: 0.3, caza: ["bathycallisoma-schellenbergi", "hirondellea-dubia"], come: ["carrona"], hambre: 0.6, racionKg: 0.0003, dieta: "caza animales pequeños sacando de golpe la faringe con mandíbulas, y come carroña (Wikipedia, Polynoidae)", luz: "licencia: las escamas de muchos polinoides dan destellos (Wikipedia, Polynoidae); la de esta, no medida", brilla: 0x80c8ff, casas: ["carrona", "compuerta", "xenofioforos"] },
  { id: "bassozetus", nombre: "un pez cusk Bassozetus", nivel: "apice", peso: 0.5, modo: "nada", largo: fact(0.35, "licencia", `${W("Bassozetus")} (de 20 a 60 cm); los ofídidos llegan a lo hadal (Linley et al. 2016, Deep-Sea Research I 114: 99–110; Abyssobrotula galatheae, 8 370 m en Puerto Rico); en esta fosa no se filmó: licencia del fondo cuidado`), masaKg: 0.3, fuerza: 0.25, coraza: 0, armas: 0.4, crucero: 0.25, carrera: 1, acierto: 0.45, caza: ["ofiura-hadal", "bathycallisoma-schellenbergi", "macellicephala", "enypniastes"], hambre: 0.4, racionKg: 0.004, dieta: "caza lo que vive sobre el sedimento: gusanos, crustáceos y equinodermos pequeños (Wikipedia, Cusk-eel)", luz: "no da luz (real)", casas: ["compuerta", "carrona", "chimeneas", "volcan", "borron"] },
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

/**
 * La regla de animales por persona (reglas.md §6.2) en el fondo: el fondo no tiene residentes propios; lo cuidan los 12
 * residentes del 2 (K10: sus personas son las de la nave, `RESIDENTES_S2`), × K (el mismo ajuste) y × el fondo cuidado.
 */
export const PERSONAS_FONDO = { value: RESIDENTES_S2.value, reality: "ficcion" as Reality, source: "K10 (nuestro): el fondo no tiene residentes; lo cuidan los 12 residentes del 2 (RESIDENTES_S2)" } as const;
/**
 * K10 (Berón 2026-12-16: «al ser un fondo marino cuidado por los miembros del santuario imagino que podría tener más
 * riqueza de flora y fauna de lo normal»): el fondo cuidado lleva el triple de K × personas (licencia: un santuario).
 */
export const CUIDADO_FONDO = fact(3, "licencia", "Berón 2026-12-16 (K10): el fondo, cuidado por los miembros del santuario, más rico que el natural; el ×3, nuestro");
export const HADAL_POPULATION: PopulationTable = {
  perHuman: Object.fromEntries(ESPECIES_HADAL.map((e) => [e.id, e.peso])),
  level: Object.fromEntries(ESPECIES_HADAL.map((e) => [e.id, e.nivel])),
};
export function faunaHadalPlan(k = ABISALES_POR_PERSONA.value, personas = PERSONAS_FONDO.value, cuidado = CUIDADO_FONDO.value): Map<string, number> {
  return allocate(Math.max(0, Math.round(k * personas * cuidado)), ESPECIES_HADAL.map((e) => e.id), HADAL_POPULATION).counts;
}

// ── K10: dónde vive cada uno y el bosque del fondo (las especies fijas) ─────────────────────────────────────────────

/** Los sitios donde vive la fauna: los del Mapa (`sitiosFondo`) con fauna, y la roca (las paredes y los derrubios). */
export type CasaHadal = "compuerta" | "carrona" | "xenofioforos" | "chimeneas" | "volcan" | "borron" | "pared-exterior" | "pared-interior" | "derrubios";
/**
 * Su centro y su radio (m, en el plano; nuestro). La compuerta: alrededor de su boca (donde sale ella). El volcán y el
 * pez borrón, a su pie (el volcán sube por la pared; el borrón flota sobre el sedimento). Las paredes: la banda baja de
 * cada una (las paredes «más someras» de la escena, del pie a unos 110 m de subida).
 */
export const CASAS_HADAL: Readonly<Record<CasaHadal, { readonly x: number; readonly z: number; readonly r: number }>> = {
  compuerta: { x: FOSA.compuerta.x, z: FOSA.compuerta.z, r: 30 },
  carrona: { x: FOSA.carrona.x, z: FOSA.carrona.z, r: 14 },
  xenofioforos: { x: -25, z: 18, r: 30 },
  // O6: entre las chimeneas, del lado por donde se llega; el volcán, en su falda baja, donde el «Ir» la deja.
  chimeneas: { x: FOSA.chimeneas[0].x - 10, z: FOSA.chimeneas[0].z, r: 30 },
  volcan: { x: -120, z: -52, r: 30 },
  borron: { x: BORRON_FONDO.x - BORRON_FONDO.r - 9, z: BORRON_FONDO.z + 12, r: 28 },
  "pared-exterior": { x: 0, z: FOSA.fondoHalfZ + 60, r: 60 },
  "pared-interior": { x: 0, z: -FOSA.fondoHalfZ - 60, r: 60 },
  derrubios: { x: 150, z: -125, r: 30 },
};
/** Lo que se deja libre (m, en el plano): la boca de la compuerta y sus hojas, la carroña, el módulo de cebo, el submarino amarrado, las chimeneas y la boca del volcán. */
export const LIBRES_FONDO: readonly { readonly x: number; readonly z: number; readonly r: number }[] = [
  { x: FOSA.compuerta.x, z: FOSA.compuerta.z, r: FOSA.compuerta.r + 3 },
  { x: FOSA.carrona.x, z: FOSA.carrona.z, r: 4 },
  { x: FOSA.carrona.x + 5, z: FOSA.carrona.z + 4, r: 3 },
  { x: FOSA.compuerta.x + FOSA.compuerta.r + 6, z: FOSA.compuerta.z, r: 7 },
  // Las dos hojas de la compuerta, abiertas a los lados (domain/terreno-fosa.ts COMPUERTA_LOSA: 1,9 radios): nada encima.
  ...[-1, 1].map((s) => ({ x: FOSA.compuerta.x + s * FOSA.compuerta.r * 1.9, z: FOSA.compuerta.z, r: FOSA.compuerta.r + 0.5 })),
  // Las chimeneas (su montículo y su tapete) y la boca del volcán.
  ...FOSA.chimeneas.map((c) => ({ x: c.x, z: c.z, r: 4 + c.alto * 0.3 })),
  { x: FOSA.volcan.x, z: FOSA.volcan.z, r: 20 },
];

/** Una especie fija (sésil): vive clavada en el sedimento o pegada a la roca; se dibuja quieta. */
export interface FijoHadal {
  readonly id: string;
  readonly nombre: string;
  readonly largo: Fact<number>;
  /** Sobre qué vive: el sedimento blando o la roca (paredes, derrubios, la falda del volcán, las chimeneas). */
  readonly suelo: "sedimento" | "roca";
  /** Cuántos en cada sitio (licencia: el fondo cuidado). */
  readonly n: Readonly<Partial<Record<CasaHadal, number>>>;
  readonly dieta: string;
  readonly luz: string;
  readonly brilla?: number;
}

/**
 * K10: EL BOSQUE DEL FONDO: los animales fijos que hacen de «flora» donde no hay plantas (sin luz no hay fotosíntesis):
 * esponjas de vidrio, lirios de mar y plumas de mar en el sedimento; corales negros y bambú en la roca. Cuántos, nuestro
 * (licencia del fondo cuidado: más que en una fosa salvaje); la forma y la vida, reales (santuario2-hadal-rico.ts).
 */
export const FIJOS_HADAL: readonly FijoHadal[] = [
  { id: "hyalonema", nombre: "una esponja de vidrio Hyalonema", largo: fact(0.5, "licencia", `${W("Hyalonema")} (el cuerpo sobre su manojo de espículas, hasta medio metro); las esponjas de vidrio pasan de 6 000 m: aquí, licencia`), suelo: "sedimento", n: { compuerta: 10, xenofioforos: 6, borron: 4, chimeneas: 4 }, dieta: "filtra bacterias y nieve marina fina", luz: "no da luz (real)" },
  { id: "bathycrinus", nombre: "un lirio de mar Bathycrinus", largo: fact(0.4, "real", `${W("Bathycrinus")} (crinoideos con tallo de las fosas, hasta más de 9 000 m); ~40 cm, supuesto`), suelo: "sedimento", n: { compuerta: 12, xenofioforos: 8, carrona: 4, volcan: 6 }, dieta: "atrapa la nieve marina con sus brazos en abanico", luz: "no da luz (real)" },
  { id: "umbellula", nombre: "una pluma de mar Umbellula", largo: fact(1.2, "licencia", `${W("Umbellula")} (de los mares de la Antártida, a más de 6 000 m: aquí, licencia); 1,2 m, supuesto`), suelo: "sedimento", n: { compuerta: 8, xenofioforos: 4, borron: 4, chimeneas: 3, volcan: 3 }, dieta: "sus pólipos atrapan animales pequeños y nieve marina", luz: "da luz (real): las plumas de mar dan luz azul verdosa al tocarlas (Johnsen et al. 2012)", brilla: 0x70e8ff },
  { id: "bathypathes", nombre: "un coral negro Bathypathes", largo: fact(0.8, "licencia", `${W("Antipatharia")} (los corales negros llegan a ~8 600 m); 80 cm, supuesto; en esta fosa, licencia`), suelo: "roca", n: { derrubios: 8, "pared-exterior": 10, "pared-interior": 8, chimeneas: 4, volcan: 4 }, dieta: "sus pólipos atrapan plancton y nieve marina", luz: "no da luz (supuesto)" },
  { id: "keratoisis", nombre: "un coral bambú Keratoisis", largo: fact(1, "licencia", `${W("Isididae")} (corales bambú de los montes submarinos del océano Austral); 1 m, supuesto; en esta fosa, licencia`), suelo: "roca", n: { derrubios: 6, "pared-exterior": 10, "pared-interior": 8, volcan: 4, chimeneas: 3 }, dieta: "sus pólipos atrapan plancton y nieve marina", luz: "da luz (real): los corales del fondo como él dan luz azul verdosa al tocarlos (Johnsen et al. 2012)", brilla: 0x50f0c8 },
];
export const fijoHadal = (id: string): FijoHadal | undefined => FIJOS_HADAL.find((f) => f.id === id);
export const nFijoHadal = (f: FijoHadal): number => Object.values(f.n).reduce((a: number, b) => a + (b ?? 0), 0);

/**
 * LA FLORA DEL FONDO (Berón 2026-12-16 13:31: «la regla de doble tamaño también se debe aplicar a la flora»): sin luz no
 * hay plantas; lo que hace de flora sobre el sedimento son los xenofióforos (protistas gigantes) y el bosque fijo
 * (animales sésiles, `FIJOS_HADAL`). Los xenofióforos, al doble como la flora del 2 (`FUERA_S2.flora`).
 */
export const FLORA_HADAL = [{ id: "xenofioforos", nombre: "los xenofióforos", largo: XENOFIOFOROS.tamM }] as const;
export const esFloraHadal = (id: string): boolean => FLORA_HADAL.some((f) => f.id === id);

/**
 * O5 (Berón 2026-12-16 17:37: «sigo sin ver fauna o quizás es muy pequeña para que la vea… Estoy en modo iluminado»): la
 * fauna que se mueve medía de 2,5 a 35 cm reales (al doble, de 5 a 70 cm) y la cámara va 5 m detrás de ella: a 10–20 m
 * un anfípodo eran 2–3 px. Cada animal que se mueve se dibuja a su doble **más** esta talla (nunca menos de 0,8 m; los
 * grandes, más grandes que los pequeños). La biología (masas, raciones) sigue la real: solo crecen el dibujo y las
 * distancias que trae (reglas.md §6.3: «al menos ×2, sin tope»).
 */
export const TALLA_VISIBLE_HADAL = fact(0.8, "licencia", "Berón 2026-12-16 17:37 (O5): la fauna del fondo, visible desde la cámara (a 15 m, 0,8 m son ~40 px en un iPhone 13); el sumando, nuestro");

/** Al doble (reglas.md §6.3), sin tope (D175): la fauna (más la talla visible, O5), el bosque fijo y la flora. */
export const escalaHadal = (id: string): number => {
  const e = especieHadal(id);
  if (e) return FUERA_S2.animales + TALLA_VISIBLE_HADAL.value / e.largo.value;
  return fijoHadal(id) ? FUERA_S2.animales : esFloraHadal(id) ? FUERA_S2.flora : 1;
};
export const largoDibujoHadal = (id: string): number => (especieHadal(id)?.largo.value ?? fijoHadal(id)?.largo.value ?? FLORA_HADAL.find((f) => f.id === id)?.largo.value ?? 0) * escalaHadal(id);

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
