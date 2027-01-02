import { claveOpcion, variante, type Hechizo, type OpcionHechizo } from "../domain/grimorio";
import type { EfectoDuelo, EfectoMundo } from "../domain/efectos";
import { ELEMENTALES, ELEMENTOS, type Elemento } from "../domain/elementales";

/**
 * LOS HECHIZOS DEL GRIMORIO (T23), comunes a todos los santuarios. FICCIÓN, inspirada en Cold Sanctuary
 * (`docs/sistemas/spell-genesis-and-sanctuary-progression.md`: «todo hechizo es una acción natural llevada a intensidad
 * extrema»): cada hechizo de un insecto es lo que su especie hace de verdad, llevado al extremo (la afinidad real está
 * en `aerial-sanctuary/data/encargados.ts`). Costes y enfriamientos: nuestros (licencia de juego).
 */
const CS = "Cold Sanctuary, docs/sistemas/capabilities-and-embodiment.md (Grimoire) y spell-genesis-and-sanctuary-progression.md";

/** El hechizo de talla: encoger para entrar en un área humana y crecer al salir (domain/talla.ts). */
export const TALLA: Hechizo = {
  id: "talla",
  nombre: "Talla",
  efecto: "cambia de tamaño: los insectos encogen a la talla humana para entrar en un área humana; tú eliges tu talla con su range, a cualquier alto de 7 cm (insecto) a 28 m (colosal), o con un botón de talla fija (Insecto, Gigante, Colosal) que mueve el range; «Tomar» la toma y «Humana» (la tuya) lo cancela",
  coste: 0.25,
  enfriamientoS: 8,
  duracionS: 1.5,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; T21: los encargados del santuario 3 encogen para entrar en sus puestos`,
  mundo: { tipo: "talla" },
  // T54 (D49): de estado, sin límite de tiempo; T56 (D52): su valor es la talla elegida en su selector (domain/talla.ts
  // `TALLAS`); la natural lo cancela.
  estado: true,
  // Crecida aguanta mejor: los golpes apenas le hacen daño.
  duelo: "escudo",
};

/**
 * T45 (Berón 2026-12-09, D35: «Volar es un hechizo… se debe lanzar desde el grimorio»); T48 (2026-12-10, D40: «vamos a
 * quitar el cambio de gravedad, nos quedamos con un volar más normal y fácil de usar»): un vuelo sencillo
 * (magia/domain/vuelo.ts), sin andar por paredes. Lo enseña la recepción del 3 al llegar, con la talla; con el grimorio
 * magnate se tiene en todas partes. Cold Sanctuary: «moverse = piernas o levitación».
 */
export const VOLAR: Hechizo = {
  id: "volar",
  nombre: "Volar",
  efecto: "despegas y vuelas hasta que lo canceles: el joystick te lleva, A sube y X baja (mantener); tocar el suelo o el agua no te posa (bajo el agua sigues volando); para dejar de volar, púlsalo otra vez y bajas hasta posarte",
  coste: 0.15,
  enfriamientoS: 2,
  duracionS: 1,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; capabilities-and-embodiment.md: «moverse = piernas o levitación»; los humanos del santuario 3 vuelan (Berón 2026-11-28); sin cambio de gravedad (D40, 2026-12-10)`,
  mundo: { tipo: "volar" },
  // T54 (D49: «no deja de volar ni aunque toque suelo ni aunque esté bajo el agua… hacer clic de nuevo sobre el hechizo
  // para cancelarlo»): de estado, sin límite de tiempo.
  estado: true,
  // Alzar el vuelo aparta del golpe.
  duelo: "esquiva",
};

/**
 * T44: el hechizo de forma humana (D7, Berón 2026-12-08: los insectos gigantes «tienen forma humana por un hechizo que
 * desactivan al salir de la montaña»); T54 (2026-12-10, D49: «es un cambio a cualquier forma, no solo la humana; al
 * hacerle clic debería servir como un selector, mostrando las formas posibles»): el **Cambio de forma**, de estado. Su
 * valor es la forma tomada (domain/formas.ts, data/formas.ts: la humana y los 17 insectos de la nave); volver a la
 * natural lo cancela. Cada forma conserva rasgos de quien la toma (fauna/data/morfologia/rasgos-forma.ts). Los maestros
 * y la abeja lo usan para entrar en los pisos en forma humana y salir con la de su especie.
 */
export const CAMBIO_DE_FORMA: Hechizo = {
  id: "cambio-de-forma",
  nombre: "Cambio de forma",
  efecto: "tomas otra forma (la humana o la de un insecto de la nave) y conservas rasgos tuyos; elige en el selector, y tu forma natural para volver",
  coste: 0.2,
  enfriamientoS: 6,
  duracionS: 1.5,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; D7 de Berón (2026-12-08): los maestros toman forma humana dentro de la montaña; D34 (2026-12-09): la abeja se transforma en su forma humana; D49 (2026-12-10): un cambio a cualquier forma, conservando rasgos`,
  mundo: { tipo: "forma" },
  estado: true,
  // Cambiar de forma despista al otro.
  duelo: "esquiva",
};
/** T44: el nombre de antes (los maestros y la abeja lo usan para tomar la forma humana y deshacerla, D7). */
export const FORMA_HUMANA = CAMBIO_DE_FORMA;

// T31: lo que hace cada uno (domain/efectos.ts). Los segundos y los multiplicadores, nuestros.
const revelar = (que: "personas" | "animales" | "seres", radioM: number, segundos = 15): EfectoMundo => ({ tipo: "revelar", que, radioM, segundos });
const cuerpo = (paso: number, nado: number, segundos = 20): EfectoMundo => ({ tipo: "cuerpo", ...(paso > 1 ? { paso } : {}), ...(nado > 1 ? { nado } : {}), segundos });

const ESPECIE = "la especie de quien lo enseña (aerial-sanctuary/data/encargados.ts)";
const coma = (v: number) => String(v).replace(".", ",");
const QUE: Readonly<Record<"personas" | "animales" | "seres", string>> = { personas: "integrantes", animales: "animales", seres: "todos" };
/** Su alcance, sin cortarse en dos líneas (espacio duro entre el número y la unidad). */
const alcance = (m: number) => (m < 1000 ? `${m}\u00a0m` : `${coma(m / 1000)}\u00a0km`);

/**
 * Una opción de un hechizo (T56, D53): la de una especie, con su id de cuando era un hechizo suelto (`antes`: las
 * partidas viejas lo aprenden con la opción nueva). Su efecto en el mundo y en el duelo siguen siendo los de su especie.
 */
const op = (id: string, corto: string, antes: string, nombre: string, ensena: string, santuario: number, efecto: string, mundo: EfectoMundo, duelo: EfectoDuelo, especie: string, nota: string): OpcionHechizo => ({
  id,
  nombre,
  corto,
  efecto,
  nota,
  ensena,
  santuario,
  inspiracion: `${CS}; ${especie}`,
  mundo,
  duelo,
  antes,
});
const nRevelar = (m: EfectoMundo) => (m.tipo === "revelar" ? `${QUE[m.que]}\u00a0· ${alcance(m.radioM)}` : "");
const rv = (id: string, corto: string, antes: string, nombre: string, ensena: string, santuario: number, efecto: string, mundo: EfectoMundo, duelo: EfectoDuelo, especie = ESPECIE) =>
  op(id, corto, antes, nombre, ensena, santuario, efecto, mundo, duelo, especie, nRevelar(mundo));
const nCuerpo = (m: EfectoMundo) => (m.tipo === "cuerpo" ? [m.paso ? `anda\u00a0×${coma(m.paso)}` : "", m.nado ? `nada\u00a0×${coma(m.nado)}` : ""].filter(Boolean).join("\u00a0· ") : "");
const cu = (id: string, corto: string, antes: string, nombre: string, ensena: string, efecto: string, mundo: EfectoMundo, duelo: EfectoDuelo) => op(id, corto, antes, nombre, ensena, 3, efecto, mundo, duelo, ESPECIE, nCuerpo(mundo));
const NECESIDAD = { calma: "calma", compania: "compañía", forma: "forma física" } as const;
const ci = (id: string, corto: string, antes: string, nombre: string, ensena: string, efecto: string, que: keyof typeof NECESIDAD, duelo: EfectoDuelo) =>
  op(id, corto, antes, nombre, ensena, 3, efecto, { tipo: "cuidar", que }, duelo, ESPECIE, NECESIDAD[que]);

/**
 * D81: las opciones que enseñan los maestros del santuario 1 (los animales explotados, sanctuary-one/data/maestros.ts):
 * lo que su especie hace de verdad (su fuente, en `especie`), llevado al extremo. Sin un id de antes (son nuevas).
 */
const M1 = "un maestro del santuario 1 (sanctuary-one/data/maestros.ts)";
const m1 = (id: string, corto: string, nombre: string, ensena: string, efecto: string, mundo: EfectoMundo, duelo: EfectoDuelo, especie: string): OpcionHechizo => {
  const nota = mundo.tipo === "revelar" ? nRevelar(mundo) : mundo.tipo === "cuerpo" ? nCuerpo(mundo) : mundo.tipo === "cuidar" ? NECESIDAD[mundo.que as keyof typeof NECESIDAD] : "";
  return { id, nombre, corto, efecto, nota, ensena, santuario: 1, inspiracion: `${CS}; ${M1}: ${especie}`, mundo, duelo };
};
/**
 * T72 (D86): las opciones que enseñan los maestros del santuario 2 (las criaturas acuáticas, aerial-sanctuary/data/
 * maestros.ts `MAESTROS_S2`), como las del 1: lo que su especie hace de verdad, llevado al extremo. D53: ningún hechizo
 * nuevo, una opción de Rastrear, Impulso o Cuidar cada uno.
 */
const M2 = "un maestro del santuario 2 (aerial-sanctuary/data/maestros.ts)";
const m2 = (id: string, corto: string, nombre: string, ensena: string, efecto: string, mundo: EfectoMundo, duelo: EfectoDuelo, especie: string): OpcionHechizo => ({ ...m1(id, corto, nombre, ensena, efecto, mundo, duelo, especie), santuario: 2, inspiracion: `${CS}; ${M2}: ${especie}` });

/**
 * Las opciones que enseñan los maestros de la fauna de cada escenario del 1 (Berón 2026-12-26: uno por especie;
 * modules/maestros/data). D53: ningún hechizo nuevo, una opción cada uno.
 */
const M4 = "un maestro de la fauna del santuario 1 (modules/maestros/data)";
const m4 = (id: string, corto: string, nombre: string, ensena: string, efecto: string, mundo: EfectoMundo, duelo: EfectoDuelo, especie: string): OpcionHechizo => ({ ...m1(id, corto, nombre, ensena, efecto, mundo, duelo, especie), inspiracion: `${CS}; ${M4}: ${especie}` });
/** Los de las nubes, en el santuario 3 (Berón 2027-01-01). */
const m5 = (...a: Parameters<typeof m4>): OpcionHechizo => ({ ...m4(...a), santuario: 3, inspiracion: `${CS}; un maestro de la fauna de las nubes (modules/maestros/data/nubes.ts): ${a[7]}` });
/** Los de earth medio, en el santuario 1 (Berón 2027-01-02). */
const m6 = (...a: Parameters<typeof m4>): OpcionHechizo => ({ ...m4(...a), inspiracion: `${CS}; un maestro de la fauna de earth medio (modules/maestros/data/earth-medium.ts): ${a[7]}` });

/**
 * T56 (Berón 2026-12-11, D53: «parece que algunos hechizos comparten la misma base, como bigotes y eco… ambos son solo
 * para rastrear; es ideal tener el mínimo de hechizos; … que dicho hechizo tenga su selector de radio o filtro o lo
 * necesario para que la orca y la morsa tengan su opción específica, mientras una hechicera puede usar el hechizo en
 * todo su potencial»). **Rastrear**: los diez que revelaban seres alrededor (T31: un haz de luz sobre cada uno), cada
 * uno ahora una opción con su filtro (integrantes, animales o todos) y su alcance. Cada especie enseña la suya; quien
 * lo sabe entero (la abeja hechicera, el grimorio magnate) las tiene todas.
 */
export const RASTREAR: Hechizo = {
  id: "rastrear",
  nombre: "Rastrear",
  efecto: "marca con un haz de luz a los seres de alrededor: un botón por quién (Personas, y cada especie de animal que haya en la escena), «Todas» las marca o desmarca, el range de arriba es el alcance (de 10 m hasta lo que te enseñaron) y «Rastrear» lo lanza; cada especie te enseña su manera (a quién y hasta dónde), y quien lo sabe entero llega a todo",
  coste: 0.3,
  enfriamientoS: 20,
  duracionS: 1.2,
  santuario: 1,
  realidad: "ficcion",
  inspiracion: `${CS}; T56 (D53): los diez sentidos de las especies que rastreaban, en un hechizo`,
  mundo: revelar("seres", 150),
  duelo: "presagio",
  opciones: [
    rv("lectura", "Lectura", "lectura-del-cuerpo", "Lectura del cuerpo", "drosophila", 3, "ve las constantes de quien toca, como un reconocimiento entero de un vistazo", revelar("personas", 40), "presagio"),
    rv("bigotes", "Bigotes", "bigotes-de-morsa", "Bigotes de morsa", "morsa", 1, "palpa en la oscuridad lo que hay en el fondo, cosa por cosa", revelar("animales", 30, 20), "presagio", "la morsa busca las almejas del fondo a ciegas con sus cientos de bigotes (Fay 1982)"),
    rv("raptor", "Raptor", "brazo-raptor", "Brazo raptor", "mantis", 3, "mueve un brazo lejano como el suyo: capturar un Cygnus con Canadarm2", revelar("animales", 60), "descarga"),
    rv("centinela", "Centinela", "centinela", "Centinela", "avispon", 3, "sabe quién llega y si cumple: la recepción y el tribunal", revelar("seres", 80), "presagio"),
    rv("cuerda", "Cuerda", "cuerda-de-hormigas", "Cuerda de hormigas", "hormiga", 3, "une a un equipo para mover juntos algo grande, como los buzos con quien entrena en el traje", revelar("personas", 120), "vinculo"),
    rv("eco", "Eco", "eco-de-orca", "Eco de orca", "orcas", 1, "ve con el eco lo que hay en el agua turbia o bajo el hielo", revelar("seres", 150), "presagio", "las orcas se orientan y cazan con ecolocalización (Ford 2009)"),
    rv("rastro", "Rastro", "rastro", "Rastro del lobo", "lobo-solitario", 1, "sigue el rastro de quien busca aunque haya pasado hace horas", revelar("animales", 300), "presagio", "el lobo sigue rastros de muchos kilómetros con el olfato"),
    rv("aullido", "Aullido", "aullido-de-la-manada", "Aullido de la manada", "lobos", 1, "reúne a su equipo desde lejos y lo mueve a la vez, como uno", revelar("personas", 500), "vinculo", "la manada se reúne aullando y caza coordinada (Mech & Boitani 2003)"),
    rv("olfato", "Olfato", "olfato-del-oso", "Olfato del oso", "oso-polar", 1, "huele lo que se esconde bajo la nieve y el hielo, aunque esté lejos", revelar("animales", 1000), "calma", "el oso polar huele el respiradero de una foca bajo la nieve a más de un kilómetro (Stirling 1988)"),
    rv("canto", "Canto", "canto-lejano", "Canto lejano", "ballena", 1, "habla con quien está muy lejos, a través del agua y del hielo", revelar("personas", 2000), "vinculo", "el canto de la jorobada se oye a decenas de kilómetros (Payne & McVay 1971)"),
    m1("alarma", "Alarma", "Doble alarma", "gallina", "distingue el peligro que viene del cielo del que viene por tierra y lo marca", revelar("seres", 200), "presagio", "la gallina tiene una alarma para las rapaces y otra para los zorros (Evans, Evans y Marler 1993)"),
    m1("caras", "Caras", "Mil caras", "oveja", "reconoce a cada integrante de lejos, aunque lo viera hace años", revelar("personas", 300), "vinculo", "la oveja recuerda 50 caras dos años (Kendrick et al. 2001)"),
    m1("oido", "Oído", "Oído bajo la nieve", "zorro-artico", "oye a los animales escondidos bajo la nieve o la tierra", revelar("animales", 400), "presagio", "el zorro ártico oye a los lemmings bajo la nieve y salta sobre ellos"),
    m1("sabueso", "Sabueso", "Nariz de sabueso", "beagle", "sigue el rastro de una persona hasta donde esté", revelar("personas", 800), "presagio", "el beagle, sabueso de jauría, sigue rastros con la nariz pegada al suelo"),
    m2("vidrio", "Vidrio", "Hilo de vidrio", "monorhaphis", "su luz viaja por un hilo de vidrio hasta los suyos, aunque estén lejos", revelar("personas", 600), "vinculo", "las espículas de las esponjas de vidrio llevan la luz como fibras ópticas (Sundar et al. 2003); la de Monorhaphis mide hasta 3 m y tiene 11 000 años (Jochum et al. 2012)"),
    m2("siglos", "Siglos", "Paciencia de siglos", "somniosus", "nota a los animales en el agua fría y oscura, despacio, sin que lo noten", revelar("animales", 800), "presagio", "el tiburón de Groenlandia, el pez más lento, caza en el agua helada y oscura y vive unos 400 años (Watanabe et al. 2012; Nielsen et al. 2016)"),
    m2("reves", "Revés", "Del derecho y del revés", "hallucigenia", "ve lo que está escondido o al revés de como parece, alrededor", revelar("seres", 120), "presagio", "la hallucigenia se dibujó del revés y con la cabeza en la cola hasta 1991 y 2015 (Ramsköld y Hou 1991; Smith y Caron 2015)"),
    m4("rugido", "Rugido", "Rugido del león", "leon", "su voz llega a todos los integrantes, estén donde estén", revelar("personas", 1500), "vinculo", "el rugido del león se oye a unos 8 km y dice a la manada dónde está cada uno"),
    m4("infrasonido", "Grave", "Voz bajo el oído", "elefante-africano", "habla en un tono tan grave que nadie más lo oye y localiza a los suyos", revelar("personas", 2000), "vinculo", "los elefantes se llaman con infrasonidos que otra familia reconoce a más de 2 km (Payne et al. 1986; McComb et al. 2003)"),
    m4("cuenta", "Cuenta", "Cuenta de voces", "hiena-manchada", "sabe cuántos seres hay alrededor antes de verlos", revelar("seres", 500), "presagio", "la hiena manchada distingue por las voces cuántas extrañas hay antes de acercarse (Benson-Amram et al. 2011)"),
    m4("ondas", "Ondas", "Piel que nota las ondas", "cocodrilo-nilo", "nota a los animales por las ondas que hacen", revelar("animales", 120), "presagio", "los puntos de la piel del cocodrilo notan las ondas más pequeñas del agua (Soares 2002; Leitch y Catania 2012)"),
    m4("atalaya", "Atalaya", "Vista de atalaya", "jirafa", "ve por encima de todo a los seres que andan lejos", revelar("seres", 900), "presagio", "la jirafa ve la llanura desde unos 5 m de alto, y las demás especies se fían de su vigilancia"),
    m4("acecho", "Acecho", "Acecho", "leopardo-africano", "encuentra a los animales cercanos sin que lo noten", revelar("animales", 250), "presagio", "el leopardo se acerca a pocos metros de la presa antes de saltar y sube lo cazado a un árbol"),
    m4("votacion", "Votación", "Votación de estornudos", "licaon", "junta a los integrantes y deciden a la vez", revelar("personas", 400), "vinculo", "los licaones votan con estornudos si salen a cazar (Walker et al. 2017)"),
    m4("trino", "Trino", "Trino de canario", "beluga", "habla con los integrantes a través del hielo", revelar("personas", 900), "vinculo", "la beluga silba y trina tanto que los marineros la llamaban canario del mar"),
    m4("huellas", "Huellas", "Tras las huellas del oso", "gaviota-marfil", "encuentra a los animales lejanos sobre el hielo", revelar("animales", 700), "calma", "la gaviota marfil sigue a los osos polares por el hielo y come lo que dejan"),
    m4("ultravioleta", "Invierno", "Ojos de invierno", "reno", "ve a los animales que la nieve esconde", revelar("animales", 350), "presagio", "el reno ve la luz ultravioleta: en la nieve el liquen y el pelo se le ven oscuros (Hogg et al. 2011)"),
    m5("rastrillo", "Rastrillo", "Rastrillo del barro", "hibbertopterus", "palpa con los brazos y encuentra a los animales escondidos muy cerca", revelar("animales", 90), "presagio", "el Hibbertopterus barría el fondo con sus brazos espinosos para encontrar comida"),
    m5("ojos-de-dia", "Ojos", "Ojos de día", "pulmonoscorpius", "mira un momento, quieta, y ve a los animales de alrededor", revelar("animales", 300), "presagio", "el Pulmonoscorpius tenía los ojos laterales enormes: cazaba de día y con la vista"),
    m6("gran-olfato", "Olfatazo", "Olfato de tiranosaurio", "tiranosaurio", "huele a los animales que aún no se ven", revelar("animales", 800), "presagio", "el hueco del olfato en el cráneo del tiranosaurio es de los mayores de su grupo (Zelenitsky et al. 2009)"),
    m6("ojos-de-corredor", "Corredor", "Ojos de corredor", "ornitomimo", "ve pronto a todos los que andan por lo abierto", revelar("seres", 450), "presagio", "el ornitomimo tenía los ojos grandes y a los lados, y corría en cuanto hacía falta"),
    m6("agua-baja", "Agua baja", "Hocico en el agua baja", "campsosaurio", "espera quieta y nota a los animales muy cercanos", revelar("animales", 70), "calma", "el campsosaurio esperaba a los peces en el agua baja, con la punta del hocico fuera"),
  ],
};

/** T56 (D53): **Impulso**: los seis que la hacían andar o nadar más deprisa un rato (T31, `cuerpo`), uno por especie. */
export const IMPULSO: Hechizo = {
  id: "impulso",
  nombre: "Impulso",
  efecto: "corres o nadas más deprisa 20 s (un aro de su color gira a tus pies): marca Correr, Nadar o «Todas», y el range de arriba es la velocidad (de ×1,1 hasta lo que te enseñaron); «Impulso» lo lanza",
  coste: 0.3,
  enfriamientoS: 20,
  duracionS: 1.2,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; T56 (D53): los seis impulsos de las especies, en un hechizo`,
  mundo: cuerpo(1.4, 1.2),
  duelo: "esquiva",
  opciones: [
    cu("resorte", "Resorte", "resorte", "Resorte", "saltamontes", "aguanta las g apretando el cuerpo como sus patas cargadas", cuerpo(1.6, 1, 15), "esquiva"),
    cu("halterio", "Halterio", "halterio", "Halterio", "mosca", "sabe dónde está arriba aunque no pese nada", cuerpo(1.4, 1.2), "escudo"),
    cu("cercos", "Cercos", "viento-en-los-cercos", "Viento en los cercos", "cucaracha", "nota el viento en altura y sabe cuándo abortar un lanzamiento", cuerpo(1.3, 1), "presagio"),
    cu("ninfa", "Ninfa", "chorro-de-ninfa", "Chorro de ninfa", "libelula", "nada y flota sin cansarse, y sale del agua", cuerpo(1, 2), "esquiva"),
    cu("cernirse", "Cernirse", "cernirse", "Cernirse", "sirfido", "se queda quieta flotando sin peso", cuerpo(1, 1.6), "esquiva"),
    cu("seda", "Seda", "hilo-de-seda", "Hilo de seda", "crisopa", "cose un traje a medida y lo cierra sin fugas", cuerpo(1, 1.5), "calma"),
    m1("risco", "Risco", "Pezuña de risco", "cabra", "sube por las cuestas y las rocas como por un llano", cuerpo(1.6, 1), "esquiva", "la cabra trepa riscos casi verticales y sube a los árboles del argán"),
    m1("remo", "Remo", "Remo palmeado", "pato", "nada empujando con los pies como con remos", cuerpo(1, 1.8), "esquiva", "el pato nada empujando con sus patas palmeadas"),
    m1("carrera", "Carrera", "Carrera del pavo", "pavo", "corre muy deprisa un rato corto", cuerpo(1.8, 1, 15), "esquiva", "el pavo salvaje corre hasta 40 km/h"),
    m1("brinco", "Brinco", "Brinco de alegría", "conejo", "salta y corre en zigzag, contenta", cuerpo(1.7, 1, 12), "esquiva", "el conejo da brincos girando en el aire (el «binky») y huye en zigzag"),
    m1("buceo", "Buceo", "Buceo del visón", "vison", "bucea y nada deprisa", cuerpo(1, 2), "esquiva", "el visón bucea hasta 5 m para pescar (y en las granjas no tiene agua)"),
    m2("chorro", "Chorro", "Chorro del pulpo", "pulpo", "sale disparada en el agua, a chorro", cuerpo(1, 2, 12), "esquiva", "el pulpo nada a chorro expulsando el agua del manto por el sifón (Wells 1978)"),
    m2("flotar", "Flotar", "Flotación del nautilo", "nautilo", "sube y baja en el agua sin esfuerzo, como quien regula su peso", cuerpo(1, 1.5), "escudo", "el nautilo regula su flotación con el gas de las cámaras de su concha (Ward 1987)"),
    m4("lecho", "Lecho", "Galope del lecho", "hipopotamo", "corre por el fondo del agua en vez de nadar", cuerpo(1, 1.7), "escudo", "el hipopótamo no nada: galopa por el fondo del río (Coughlin y Fish 2009)"),
    m4("migracion", "Migración", "Paso de la migración", "nu", "camina ligera durante mucho rato, y cruza los ríos", cuerpo(1.4, 1.3, 40), "aliento", "el ñu del Serengeti da cada año la vuelta entera detrás de la lluvia (Hopcraft et al. 2015)"),
    m4("esprint", "Esprint", "Esprint", "guepardo", "la carrera más rápida, muy corta", cuerpo(1.8, 1, 10), "descarga", "el guepardo corre a más de 90 km/h, pero solo unos segundos (Sharp 1997; Wilson et al. 2013)"),
    m4("rebote", "Rebote", "Rebote", "gacela-thomson", "salta con las cuatro patas a la vez y cambia de rumbo", cuerpo(1.7, 1, 15), "esquiva", "la gacela de Thomson rebota ante los licaones y ellos eligen a las que rebotan menos (FitzGibbon y Fanshawe 1988)"),
    m4("zancada", "Zancada", "Zancada larga", "avestruz", "corre muy deprisa durante un buen rato", cuerpo(1.8, 1, 25), "esquiva", "el avestruz corre a unos 70 km/h y sus tendones le devuelven parte de cada zancada (Rubenson et al. 2011)"),
    m4("respiradero", "Grieta", "Respiradero", "foca-anillada", "nada mucho rato bajo el hielo y siempre sabe volver", cuerpo(1, 1.7, 35), "aliento", "la foca anillada abre y mantiene respiraderos en el hielo con las uñas de las aletas"),
    m4("vuelo-hondo", "Hondo", "Vuelo bajo el agua", "arao", "vuela bajo el agua con las alas", cuerpo(1, 1.9), "esquiva", "el arao de Brünnich bucea a más de 200 m batiendo las alas (Croll et al. 1992)"),
    m5("en-linea", "En línea", "Vuelo en línea", "meganeura", "avanza muy deprisa, todo recto", cuerpo(1.7, 1, 20), "esquiva", "la Meganeura volaba rápido y en línea: sus alas no le dejaban girar en seco"),
    m6("dos-patas", "Dos patas", "Sobre dos patas", "edmontosaurio", "se levanta y corre un buen rato", cuerpo(1.6, 1, 25), "esquiva", "el edmontosaurio andaba a cuatro patas y corría sobre dos"),
    m6("embestida", "Embestida", "Embestida de cúpula", "paquicefalosaurio", "un empujón corto y derecho", cuerpo(1.7, 1, 12), "descarga", "una de cada cinco cúpulas de paquicefalosaurio tiene golpes curados"),
    m6("salto-en-hoz", "Hoz", "Salto de la hoz", "aquerorraptor", "el impulso de un salto, y nada más", cuerpo(1.8, 1, 10), "descarga", "los parientes del aquerorraptor sujetaban a la presa con la garra en hoz"),
  ],
};

/** T56 (D53): **Cuidar**: los cuatro que cuidaban una necesidad de su cuerpo (T31, `cuidar`), uno por especie. */
export const CUIDAR: Hechizo = {
  id: "cuidar",
  nombre: "Cuidar",
  efecto: "llena las necesidades de tu cuerpo que marques (Calma: baja el estrés; Compañía: baja la soledad; Salud: sube la forma física; «Todas» las marca o desmarca) y dice cuánto cambió; el range de arriba es la intensidad, cuánto llena (del 10 al 100 %); «Cuidar» lo lanza",
  coste: 0.3,
  enfriamientoS: 20,
  duracionS: 1.2,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; T56 (D53): los cuidados de las especies, en un hechizo`,
  mundo: { tipo: "cuidar", que: "calma" },
  duelo: "calma",
  opciones: [
    ci("abrigo", "Abrigo", "abrigo-del-grupo", "Abrigo del grupo", "mariquita", "guarda el calor del cuerpo y lo reparte en el refugio", "compania", "calma"),
    ci("pelo", "Pelo", "pelo-de-abejorro", "Pelo de abejorro", "abejorro", "abriga y presuriza: el aire del cuerpo no se escapa", "calma", "escudo"),
    ci("uncion", "Unción", "uncion", "Unción", "carronero", "limpia y cuida, como en la enfermería", "calma", "aliento"),
    ci("fuerza", "Fuerza", "fuerza-de-escarabajo", "Fuerza de escarabajo", "pelotero", "el cuerpo aguanta su peso muchas veces multiplicado", "forma", "escudo"),
    m1("amiga", "Amiga", "Mejor amiga", "vaca", "con una amiga al lado, el pulso y el miedo bajan", { tipo: "cuidar", que: "compania" }, "calma", "la vaca con su compañera preferida tiene menos estrés (McLennan 2013)"),
    m1("empatia", "Empatía", "Empatía", "raton", "siente lo que siente quien está a tu lado", { tipo: "cuidar", que: "compania" }, "vinculo", "el ratón siente el dolor de su compañero (Langford et al. 2006)"),
    m1("risa", "Risa", "Risa de rata", "rata", "una risa que calma y une", { tipo: "cuidar", que: "calma" }, "calma", "la rata ríe con las cosquillas (Panksepp y Burgdorf 2003)"),
    m1("vitamina", "Vitamina", "Vitamina C", "cobaya", "el cuerpo recupera la forma con lo que come", { tipo: "cuidar", que: "forma" }, "aliento", "la cobaya, como nosotros, necesita vitamina C de la comida"),
    m1("acicalar", "Acicalar", "Acicalarse", "macaco", "acicala y calma a quien está a tu lado", { tipo: "cuidar", que: "compania" }, "calma", "los macacos se acicalan horas para hacer amigos y calmarse (Dunbar 1991)"),
    m2("regenerar", "Regenerar", "Regeneración de la hydra", "hydra", "el cuerpo se repara y recupera la forma", { tipo: "cuidar", que: "forma" }, "aliento", "la hydra no envejece y de un trozo vuelve a ser entera (Martínez 1998; Trembley 1744)"),
    m2("tonel", "Tonel", "Tonel del tardígrado", "tardigrado", "aguanta quieta lo que venga: el frío, la sed, el miedo", { tipo: "cuidar", que: "calma" }, "escudo", "el tardígrado seco se hace un tonel y sobrevivió al vacío del espacio (Jönsson et al. 2008)"),
    m2("despertar", "Despertar", "Despertar del rotífero", "rotifero", "vuelve a empezar con fuerzas tras una larga espera", { tipo: "cuidar", que: "forma" }, "aliento", "unos rotíferos despertaron tras 24 000 años en el permafrost (Shmakova et al. 2021)"),
    m2("renacer", "Renacer", "Renacer de la medusa", "turritopsis", "el cuerpo vuelve a empezar, como recién hecho", { tipo: "cuidar", que: "forma" }, "aliento", "la medusa inmortal, herida o vieja, vuelve a ser pólipo, su fase joven (Piraino et al. 1996)"),
    m2("mitad", "Mitad", "Dos mitades", "coscinasterias", "se parte en dos sin perderse: nunca está sola y la compañía la rehace", { tipo: "cuidar", que: "compania" }, "vinculo", "la estrella de mar Coscinasterias se divide en dos y cada mitad rehace sus brazos (Crozier 1920)"),
    m2("concha", "Concha", "Concha cerrada", "arctica", "se guarda a tiempo y descansa: la calma que alarga la vida", { tipo: "cuidar", que: "calma" }, "escudo", "la almeja de Islandia se entierra con el metabolismo casi parado y vive más de 500 años (Strahl et al. 2011; Butler et al. 2013)"),
    m2("raices", "Raíces", "Raíces compartidas", "lamellibrachia", "vive mejor con otros: lo que da, le vuelve como comida", { tipo: "cuidar", que: "compania" }, "vinculo", "el gusano de tubo de las filtraciones frías devuelve sulfato a las bacterias del sedimento, que le hacen sulfuro, y vive siglos (Cordes et al. 2005; Bergquist et al. 2000)"),
    // T101 (D130): el cangrejo herradura pasa a emblema del 2; su sitio de maestro (y de opción), al gusano de Pompeya.
    m2("vellon", "Vellón", "Vellón del gusano de Pompeya", "alvinella", "aguanta quieta el calor y lo áspero, arropada por quien cuida", { tipo: "cuidar", que: "calma" }, "escudo", "el gusano de Pompeya vive con la cola en agua de hasta 50 °C, cubierto de un vellón de bacterias que alimenta con moco (Ravaux et al. 2013; Grzymski et al. 2008)"),
    m2("paciencia", "Paciencia", "Paciencia del celacanto", "celacanto", "vive despacio y en calma, sin prisa", { tipo: "cuidar", que: "calma" }, "calma", "el celacanto vive unos 100 años y su gestación dura cinco (Mahé et al. 2021)"),
    m4("rayas", "Rayas", "Rayas que despistan", "cebra", "las moscas y el agobio no encuentran dónde posarse: baja el estrés", { tipo: "cuidar", que: "calma" }, "escudo", "a los tábanos les cuesta posarse en las rayas de la cebra (Caro et al. 2019)"),
    m4("barro", "Barro", "Baño de barro", "rinoceronte-negro", "refresca y calma, y nada atraviesa la costra", { tipo: "cuidar", que: "calma" }, "escudo", "el rinoceronte se reboza en barro para refrescarse y librarse del sol y de los parásitos"),
    m4("rebano", "Rebaño", "Rebaño que vuelve", "bufalo-cafre", "nadie se queda atrás: baja la soledad", { tipo: "cuidar", que: "compania" }, "escudo", "las búfalas señalan hacia dónde quieren ir y el rebaño sigue a la mayoría (Prins 1996)"),
    m4("madriguera", "Refugio", "De espaldas a la madriguera", "facoquero", "un sitio seguro al que volver: baja el estrés", { tipo: "cuidar", que: "calma" }, "escudo", "el facóquero entra de espaldas en madrigueras ajenas, con los colmillos hacia fuera"),
    m4("amistad", "Amistad", "Amistad larga", "babuino", "una amistad de años: baja la soledad", { tipo: "cuidar", que: "compania" }, "calma", "las crías de las babuinas con más amistades sobreviven más (Silk, Alberts y Altmann 2003)"),
    m5("savia", "Savia", "Sorbo de savia", "mazothairos", "bebe lo justo y recupera las fuerzas", { tipo: "cuidar", que: "forma" }, "aliento", "el orden del Mazothairos clavaba el pico en las plantas y les sorbía el jugo"),
    m5("muda", "Muda", "Muda a salvo", "arthropleura", "se esconde y espera hasta que la piel nueva endurece", { tipo: "cuidar", que: "calma" }, "escudo", "la Arthropleura crecía mudando, quizá dentro de un tronco hueco"),
    m5("nido", "Nido", "Guardia del nido", "myriacantherpestes", "se queda al lado de los suyos sin moverse", { tipo: "cuidar", que: "compania" }, "vinculo", "algunos milpiés de hoy se quedan a guardar el nido de tierra"),
    m6("gola", "Gola", "Detrás de la gola", "triceratops", "alguien grande se pone delante: baja el estrés", { tipo: "cuidar", que: "calma" }, "escudo", "un tricerátops sobrevivió a un tiranosaurio plantándole cara: su cuerno roto está curado"),
    m6("coraza", "Coraza", "Coraza", "anquilosaurio", "respira hondo y recupera las fuerzas bajo la armadura", { tipo: "cuidar", que: "forma" }, "escudo", "al anquilosaurio, echado, por arriba solo se le ve hueso"),
    m6("nidada", "Nidada", "Calor de nidada", "anzu", "abriga a los suyos con los brazos: baja la soledad", { tipo: "cuidar", que: "compania" }, "vinculo", "varios parientes del anzu se fosilizaron sentados sobre sus huevos, con los brazos encima"),
    m6("escondite", "Escondite", "Escondite", "tescelosaurio", "un rincón donde nadie mira: baja el estrés", { tipo: "cuidar", que: "calma" }, "esquiva", "el tescelosaurio, pequeño, vivía junto al río y quizá excavaba"),
  ],
};

/** El hechizo propio de un insecto encargado del santuario 3 que no comparte base con otro (lo enseña al quedar vinculado). */
const I = (ensena: string, id: string, nombre: string, efecto: string, mundo: EfectoMundo, duelo: EfectoDuelo): Hechizo => ({
  id,
  nombre,
  efecto,
  coste: 0.3,
  enfriamientoS: 20,
  duracionS: 1.2,
  ensena,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; ${ESPECIE}`,
  mundo,
  duelo,
});
export const AIRE_DE_LAS_CUMBRES = I("mariposa", "aire-de-las-cumbres", "Aire de las cumbres", "nota la falta de oxígeno antes que el cuerpo, y ve la piedra que no es de allí", { tipo: "medir", que: "aire" }, "aliento");
export const RUMBO_DE_LA_DANZA = I("abeja", "rumbo-de-la-danza", "Rumbo de la danza", "ve el rumbo y la distancia al blanco como en el baile, para acoplar o posarse", { tipo: "rumbo", segundos: 30 }, "presagio");
// T48 (D39: «creo que el hechizo de 6 brazos no ha hecho nada»): antes solo andaba ×1,3, sin verse. El asílido caza en
// vuelo atrapando la presa con sus seis patas a la vez (una cesta de patas): a ella le salen cuatro brazos de luz.
export const SEIS_MANOS = I("asilido", "seis-manos", "Seis manos", "coordina varios mandos a la vez: le salen cuatro brazos de luz que trepan con ella y, en el duelo, bloquean solos mientras ella juega", { tipo: "manos", brazos: 4, trepaM: 5.2, trepaX: 2, segundos: 30 }, "manos");

/**
 * T31: los cuatro elementales (domain/elementales.ts; D7: los maestros los enseñan a los recién llegados en el aire,
 * sobre el mar; D38: se lanzan en cualquier sitio); T56 (D53): un hechizo, **Elemental**, con el elemento en su selector.
 * Sin `ensena`: los enseña cualquier integrante que los sepa (D1), elemento a elemento («elemental:fuego»). En el duelo,
 * cada uno su juego: el fuego, una luz que caza; el agua, la calma; el aire, esquivar; la tierra, un escudo. Ficción.
 */
const DUELO_ELEMENTAL: Readonly<Record<Elemento, EfectoDuelo>> = { fuego: "descarga", agua: "calma", aire: "esquiva", tierra: "escudo" };
export const ELEMENTAL: Hechizo = {
  id: "elemental",
  nombre: "Elemental",
  efecto: "lanza esferas elementales desde tus manos hacia donde miras, en cualquier sitio (los maestros lo enseñan sobre el mar): marca fuego, agua, aire o tierra (o «Todas», a la vez); arriba, dos ranges: la intensidad (su tamaño, ×0,5 a ×2) y el alcance (10 a 90 m); «Lanzar» las lanza",
  coste: 0.35,
  enfriamientoS: 6,
  duracionS: 1,
  santuario: 3,
  realidad: "ficcion",
  inspiracion: `${CS}; magic-metabolism-progression.md (la reserva en julios y elementos); D7 de Berón (2026-12-08)`,
  mundo: { tipo: "elemental", elemento: "fuego" },
  duelo: "descarga",
  opciones: ELEMENTOS.map((e) => ({
    id: e,
    nombre: ELEMENTALES[e].nombre,
    corto: ELEMENTALES[e].nombre,
    efecto: `${ELEMENTALES[e].como}; se lanza en cualquier sitio (los maestros lo enseñan sobre el mar)`,
    nota: `${ELEMENTALES[e].alcanceM}\u00a0m`,
    santuario: 3,
    mundo: { tipo: "elemental" as const, elemento: e },
    duelo: DUELO_ELEMENTAL[e],
    antes: e,
  })),
};

/**
 * T82 (Berón 2026-12-11 18:19, D107: «un hechizo nuevo "Nutrir" que sacia el hambre»): llena la saciedad de su cuerpo
 * tanto como diga su range (domain/ajustes.ts `cuidarCuerpo`). Sin especie que lo enseñe (cualquiera que lo sepa; con el
 * grimorio magnate se tiene). FICCIÓN: Cold Sanctuary llena la reserva mágica comiendo; aquí, al revés, la magia llena
 * el estómago (y con él, la energía mágica se recupera más deprisa: grimorio.ts `ritmoDelCuerpo`).
 */
export const NUTRIR: Hechizo = {
  id: "nutrir",
  nombre: "Nutrir",
  efecto: "sacia tu hambre: el range de arriba es la intensidad, cuánto llena tu saciedad (del 10 al 100 % de un día de comida); «Nutrir» lo lanza. Saciada, tu energía mágica se recupera más deprisa",
  coste: 0.3,
  enfriamientoS: 30,
  duracionS: 1.2,
  santuario: 1,
  realidad: "ficcion",
  inspiracion: `${CS}; magic-metabolism-progression.md (comer llena la reserva); D107 de Berón (2026-12-11)`,
  mundo: { tipo: "cuidar", que: "hambre" },
  duelo: "aliento",
};

/**
 * T105 (Berón 2026-12-14, D137: «los hechizeros tienen hechizos para respirar bajo el agua y soportar la presión de las
 * profundidades de modo que debería poder ir directamente, también tienen el hechizo de hacer luz»). FICCIÓN, contra la
 * física REAL del fondo (domain/abismo.ts `peligrosDelAgua`): sin aire, ~744 bar a 7 434 m, −0,05 °C y oscuridad total.
 * D53 (el mínimo): respirar, la presión y el frío son un solo hechizo, «Abismo» (los tres hacen falta a la vez para
 * salir al fondo; nuestro); la luz, otro, «Luz», que sirve en cualquier sitio oscuro. T117 (D155: «son hechizos
 * pasivos… una vez aprendidos se mantienen indefinidamente»): Abismo es **pasivo** (aprendido, activo para siempre, sin
 * energía); la Luz, **activa**, de estado (se enciende y se apaga). Sin especie que los enseñe: los saben los hechiceros (los maestros del 2 se los enseñan al salir nadando
 * por la compuerta de arriba); con el grimorio magnate se tienen.
 */
export const ABISMO: Hechizo = {
  id: "abismo",
  nombre: "Abismo",
  efecto: "pasivo: desde que lo aprendes, respiras el agua y aguantas la presión y el frío del fondo del mar (en la fosa, ~744 bar y −0,05 °C), siempre: para salir nadando por la compuerta de arriba del santuario 2",
  coste: 0,
  enfriamientoS: 0,
  duracionS: 1.5,
  santuario: 2,
  realidad: "ficcion",
  inspiracion: `${CS}; lo que hacen de verdad los del fondo, llevado al extremo: las branquias sacan el oxígeno del agua; el pez caracol hadal protege sus proteínas de la presión con TMAO (Yancey et al. 2014); los peces antárticos no se congelan gracias a sus glucoproteínas anticongelantes (DeVries 1971); D137 de Berón (2026-12-14)`,
  mundo: { tipo: "abismo" },
  pasivo: true,
  duelo: "escudo",
};
/**
 * D10 (Berón 2026-12-15 00:19: «el fondo marino se veía mejor en el submarino que con el hechizo de luz. Quizás la luz
 * debería provenir de los ojos? Y con la intensidad del submarino? … un hechizo con range para la intensidad y alcance»):
 * la luz sale de **sus ojos**, dos conos hacia donde mira, con los focos del submarino por defecto (×1, 60 m) y sus ranges
 * de Intensidad y Alcance (domain/ajustes.ts; adapters/three/luz-hechizo.ts).
 */
export const LUZ: Hechizo = {
  id: "luz",
  nombre: "Luz",
  efecto: "luz de tus ojos: dos conos hacia donde miras, como los focos del submarino (en el fondo de la fosa, donde no llega el sol), hasta que la apagues; sus ranges, la intensidad (×1, la del submarino) y el alcance (60 m)",
  coste: 0.1,
  enfriamientoS: 4,
  duracionS: 1,
  santuario: 2,
  realidad: "ficcion",
  inspiracion: `${CS}; la bioluminiscencia, llevada al extremo: el 76 % de los animales del agua profunda dan luz (Martini y Haddock 2017), y el pez linterna (Anomalopidae) la lleva bajo los ojos; D137 de Berón (2026-12-14); D10 (2026-12-15): de los ojos, con la intensidad de los focos del DSV Limiting Factor`,
  mundo: { tipo: "luz", radioM: 60, intensidad: 1 },
  estado: true,
  duelo: "presagio",
};

/**
 * D10 (Berón 2026-12-15: «¿quizás hay otras formas de ver en las profundidades? Por detección de calor o de ondas o
 * similar? Y con ello recrear visualmente?»): **Ecovisión**, ver por eco. REAL la ecolocalización (el cachalote, los
 * delfines: domain/eco.ts con sus fuentes); FICCIÓN el hechizo; NUESTRO lo visual: pulsos que, al volver, encienden el
 * fondo y los animales como puntos que se apagan (adapters/three/eco-vision.ts). El calor no sirve: el agua absorbe el
 * infrarrojo. Lo enseñan los hechiceros (los maestros del 2, al salir nadando), con la Luz.
 */
export const ECOVISION: Hechizo = {
  id: "ecovision",
  nombre: "Ecovisión",
  efecto: "ves por eco, como un cachalote o un delfín: pulsos de sonido que, al volver, dibujan el fondo y los animales con puntos que se encienden y se apagan, hasta que la apagues; sus ranges, el alcance (150 m) y la intensidad",
  coste: 0.1,
  enfriamientoS: 4,
  duracionS: 1,
  santuario: 2,
  realidad: "ficcion",
  inspiracion: `${CS}; la ecolocalización, llevada al extremo: el clic del cachalote, ~236 dB (Møhl et al. 2003); el delfín mular ve con su sonar una esfera de 7,62 cm a ~113 m (Au y Snyder 1980); D10 de Berón (2026-12-15)`,
  mundo: { tipo: "eco", alcanceM: 150, intensidad: 1 },
  estado: true,
  // Oír lo que viene: ve el golpe antes de que llegue.
  duelo: "esquiva",
};

/**
 * Todos los hechizos del juego (T56, D53: el mínimo): los de estado (talla, volar, el cambio de forma), los del mundo
 * (rastrear, el aire, el rumbo), los del cuerpo (impulso, seis manos, cuidar) y el elemental. Es el grimorio magnate
 * (D35): un hechizo nuevo se añade aquí y entra solo en él (hechizos.test.ts comprueba que ninguno queda fuera).
 */
export const HECHIZOS: readonly Hechizo[] = [TALLA, VOLAR, CAMBIO_DE_FORMA, RASTREAR, AIRE_DE_LAS_CUMBRES, RUMBO_DE_LA_DANZA, IMPULSO, SEIS_MANOS, CUIDAR, NUTRIR, ELEMENTAL, ABISMO, LUZ, ECOVISION];

/**
 * T56: los hechizos de antes que se fundieron en otro (su id de antes → «hechizo:opción»): la tabla de grimorio.md y las
 * partidas viejas (domain/grimorio.ts `clave`).
 */
export const FUNDIDOS: Readonly<Record<string, string>> = Object.fromEntries(HECHIZOS.flatMap((h) => (h.opciones ?? []).filter((o) => o.antes).map((o) => [o.antes!, claveOpcion(h.id, o.id)])));

/**
 * D35: lo que hace el grimorio magnate, en palabras (corto en la portada; entero en los ajustes generales). Cold
 * Sanctuary: la Magnate «conoce todos los hechizos» (docs/sistemas/jornada-y-rotacion.md).
 */
export const MAGNATE_CORTO = `Como la Magnate: tu grimorio tiene los ${HECHIZOS.length} hechizos que existen, volar incluido, en todos los santuarios y en el espacio`;
export const MAGNATE_TEXT = `Como la Magnate de Cold Sanctuary, que conoce todos los hechizos: tu grimorio tiene los ${HECHIZOS.length} que existen, enteros, con todas sus opciones (la talla, volar, el cambio de forma, rastrear, impulso, cuidar, nutrir, el elemental, abismo, luz, ecovisión y los propios de algunos insectos), en todos los santuarios y en el espacio. Cada uno sigue pidiendo lo suyo: energía y enfriamiento`;

/**
 * El hechizo que enseña un ser (un insecto encargado, un poderoso del 1). T56: si enseña una opción de un hechizo (la
 * orca, el eco de «Rastrear»), esa opción vista como hechizo («rastrear:eco»; domain/grimorio.ts `variante`).
 */
export function hechizoQueEnsena(quien: string): Hechizo | undefined {
  for (const h of HECHIZOS) {
    if (h.ensena === quien) return h;
    const o = h.opciones?.find((x) => x.ensena === quien);
    if (o) return variante(h, o);
  }
  return undefined;
}
