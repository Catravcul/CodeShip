/**
 * LO QUE PROMETE CADA PISO (Berón 2026-12-16: «¿Tenemos un guarda que se asegure que cada piso/construcción se haga al
 * detalle?»; reglas.md §2.14, guardas.md): cada piso de todos los santuarios (el 1, la nave y el reino del 3, el
 * lanzacohetes y la torre de la Starship) declara aquí, por su nombre, las piezas que su descripción promete. La guarda
 * (`pisos-al-detalle.test.ts`) parte la descripción en trozos (por comas, puntos y comas y dos puntos; lo que va entre
 * paréntesis no cuenta) y exige que cada trozo tenga su promesa, que cada palabra prometida siga en la descripción y que
 * cada pieza prometida esté en el plano del piso y en la escena, con su fuente y sus 80 puntos de realismo. Lo que un
 * trozo dice y no es una pieza (una fuente, una regla, de dónde viene algo) se declara con `nota` y su porqué.
 *
 * Mantenerla es barato: un piso nuevo, una línea por cada cosa que dice su descripción.
 */
export type Promesa =
  /** `dice` (en su descripción) se cumple con una de estas piezas del catálogo, al menos `n` veces. */
  | { readonly dice: string; readonly piezas: readonly string[]; readonly n?: number }
  /** `dice` no es una pieza: por qué. */
  | { readonly dice: string; readonly nota: string };

const p = (dice: string, ...piezas: string[]): Promesa => ({ dice, piezas });
const n = (cuantas: number, dice: string, pieza: string): Promesa => ({ dice, piezas: [pieza], n: cuantas });
const nota = (dice: string, porque: string): Promesa => ({ dice, nota: porque });

export const PROMESAS: Readonly<Record<string, readonly Promesa[]>> = {
  // ── Santuario 1 (y la nave y el reino del 3, que tienen sus mismos edificios) ──
  Restaurante: [p("cocina abierta", "cocina-puesto"), p("comedor gourmet", "comedor-mesa")],
  Hospital: [p("urgencias", "hospital-triaje"), p("consultas", "hospital-consulta"), p("paritorios", "hospital-paritorio"), n(2, "2 quirófanos", "hospital-quirofano"), p("uci", "hospital-uci"), p("aislamiento", "hospital-aislamiento"), p("camas", "hospital-cama", "hospital-camilla")],
  "Hospital veterinario": [p("animales de todo tamaño", "vet-perrera", "vet-jaulas", "vet-caja-aves"), p("grandes animales", "vet-bascula", "vet-quirofano")],
  "Cría y carne cultivada": [p("recintos de crías", "cria-recinto-oseznos", "cria-recinto-focas"), p("cocina de leche", "cria-cocina-leche"), p("laboratorio de carne", "lab-biorreactor")],
  "Asambleas y guardia": [p("se reúne el santuario", "asamblea-centro", "asamblea-fila-10"), nota("junto a la puerta", "dónde está la guardia, no una pieza"), p("sala de guardia", "guardia-consola")],
  Gimnasio: [p("máquinas de cada tipo", "gym-press-pecho"), p("peso libre", "gym-estante-mancuernas"), p("abdominales", "gym-banco-declinado"), p("spinning", "gym-bici"), p("cardio", "gym-cinta"), nota("en todo el piso", "la regla de distribución (reglas.test.ts y esta guarda)")],
  "Calistenia, parkour y crossfit": [p("barras", "cal-dominadas"), p("anillas", "cal-anillas"), p("muros", "pk-muro-alto"), p("cajones", "pk-cajon"), p("box de crossfit", "cf-rig")],
  Combate: [p("judo", "dojo-tatami-judo"), p("karate", "dojo-tatami"), p("kickboxing", "dojo-ring"), p("mma", "dojo-jaula-mma"), nota("una sala por cuarto", "cómo se reparten, no una pieza")],
  Salas: [p("yoga", "yoga-esterilla"), p("música", "mus-bateria"), p("ballet", "ballet-espejo-barra"), p("sala de bailes", "baile-espejo")],
  Laboratorios: [p("química", "q-campana"), p("biología", "b-cabina")],
  Informática: [p("clúster de ia", "i-gpu-a")],
  "Residencia (cima)": [nota("cuatro castillos", "los dibuja la copa con su ring de almohadas (layout.ts CrownShape), no el plano"), p("el aula", "aula-pupitre"), p("la lectura", "res-banco-lectura"), p("cocina compartida", "cocina-encimera-ingredientes"), p("jardín", "planta-arbolito")],
  Construcción: [p("maquinaria", "cons-miniexcavadora"), p("material", "cons-ladrillos"), p("herramientas", "cons-panel"), p("taller de obra", "cons-banco")],
  "Mecánica y garaje": [p("taller de vehículos", "mec-elevador-tractor"), p("submarino de obra", "sub-obra")],
  "Textil y huerto": [p("telares", "tex-telar-pie"), p("rueca", "tex-rueca"), p("tintes", "tex-tina"), p("costura", "tex-coser"), p("cultivo led", "vf-rack")],
  "Bosque comestible (P1)": [p("dosel", "planta-dosel"), p("árboles bajos", "planta-arbolito"), p("bananos", "planta-banano"), p("trepadoras", "planta-trepadora"), p("hongos", "planta-hongos"), p("herbáceas", "planta-hierba")],
  "Bambusal (P2)": [p("guadua", "planta-bambu"), p("cáñamo", "planta-canamo")],
  Huerto: [p("el huerto", "cultivo-alto", "cultivo-bajo"), nota("una franja de 24 × 9 m", "su medida en el piso 5 del edificio de campos")],
  "Bosque comestible (P6)": [p("árboles del dosel", "planta-dosel")],
  // ── Los molinos del reino del 3 ──
  "Garaje del submarino": [p("submarino de obra", "sub-obra"), nota("tronco de agua", "el tronco es del edificio-árbol")],
  "Mecánica del molino": [nota("el taller de la góndola", "lo que es: sus piezas, no la góndola entera (32 × 14 × 14 m, molinos-arbol.ts ESCALA_MOLINO)"), p("multiplicadora", "mol-multiplicadora"), p("puente grúa", "taller-puente-grua"), p("buje", "mol-buje"), p("rodamiento principal", "mol-rodamiento-principal"), p("rodamiento de pala", "mol-rodamiento-pala"), p("motorreductores de orientación y de paso", "mol-motorreductores")],
  "Obra del molino": [p("maquinaria", "cons-minicargadora", "cons-miniexcavadora"), p("material", "mol-placas-acrilico"), p("herramientas", "cons-panel"), p("la grúa", "cons-grua"), n(2, "placas de acrílico del tronco", "mol-placas-acrilico"), p("plataforma de acceso a las palas", "mol-plataforma-pala"), p("la fibra y la resina", "mol-reparacion-pala")],
  // ── El lanzacohetes (39A) ──
  "Control de misión": [n(12, "doce puestos", "guardia-consola"), p("pantalla de 16 × 5 m", "cr-pantalla-control"), nota("la preparación del lanzamiento", "lo que se hace en él: la máquina «Control de misión de la lanzadera» (aerial-sanctuary/data/layout.ts)"), nota("al lanzar se vacía", "la regla de los 300 m de Cold Sanctuary")],
  "Garaje de la lanzadera": [p("plaza del submarino de obra", "sub-bahia"), nota("sube las etapas por el tronco de agua", "lo que hace el submarino (ficción de Cold Sanctuary)")],
  "Sala de integración de cargas": [nota("como la sspf de kennedy", "su fuente"), p("dragon de carga", "rec-dragon-carga"), p("sala limpia", "rec-sala-limpia"), p("mesa que pesa la carga", "rec-mesa-masas"), p("carro de hipergólicos", "rec-carga-hipergolica"), nota("aquí se meten los pedidos del 6", "lo que se hace en ella: la máquina recepcion-integracion")],
  "Fábrica de cohetes": [p("integración horizontal", "cr-falcon9-etapa1"), nota("como el hangar de spacex", "su fuente (models/cohetes.ts)"), p("primera etapa del falcon 9", "cr-falcon9-etapa1"), p("segunda etapa", "cr-union-etapa2-dragon"), p("crew dragon", "cr-union-etapa2-dragon"), p("puente grúa", "cr-union-etapa2-dragon"), n(3, "plataformas de trabajo", "cr-plataforma-trabajo"), p("herramientas", "mec-banco"), nota("el transportador-erector", "mide lo que el cohete (70 m): no cabe en el piso y espera en la rampa, como en la 39A")],
  "Fábrica del Electron": [p("integración horizontal", "fab-electron-etapa"), nota("como el hangar de rocket lab en el launch complex 1", "su fuente (models/cohetes.ts ELECTRON_HANGAR)"), p("la primera etapa del electron", "fab-electron-etapa"), p("puente grúa", "taller-puente-grua"), p("la segunda en su cuna", "cr-electron-etapa2"), p("la carga útil en su cofia", "cr-electron-cofia"), p("sala limpia", "rec-sala-limpia"), p("plataformas de trabajo", "cr-plataforma-trabajo")],
  "Taller de la lanzadera": [p("taller de vehículos", "mec-elevador-tractor"), p("máquinas", "mec-banco"), p("el tractor en su elevador", "mec-elevador-tractor"), p("la grúa de motores", "mec-grua-motor"), p("el banco", "mec-banco"), p("la soldadura", "mec-soldadura"), p("el compresor", "mec-compresor")],
  "Almacén de recepción": [p("bolsas de carga", "rec-estanteria-ctb"), p("palés", "rec-palet-mbag"), p("congeladores", "rec-congeladores"), p("carretilla", "rec-carretilla"), p("puesto del inventario", "rec-puesto-inventario"), nota("lo que llega y lo que vuelve del 6", "lo que se guarda: los envíos del 6")],
  // ── El árbol del Parque Energético en la nave (nivel 2) ──
  "Control de energía": [p("los puestos del reparto de cargas", "guardia-consola"), p("la pantalla del balance", "guardia-muro-video"), nota("reactor", "lo que muestra la pantalla del balance (y su enlace, un puesto-ordenador)"), nota("sol", "lo que muestra la pantalla del balance"), nota("viento", "lo que muestra la pantalla del balance"), nota("marea", "lo que muestra la pantalla del balance"), p("baterías", "puesto-ordenador"), p("paradas por las aves", "guardia-radar")],
  "Garaje del parque": [p("plaza del submarino de obra", "sub-bahia"), nota("trae las mesas y las palas", "lo que hace el submarino (ficción de Cold Sanctuary)")],
  "Taller de paneles": [p("el taller de los paneles solares", "pv-palet-modulos"), p("simulador solar", "pv-simulador-solar"), n(3, "palés de paneles nuevos", "pv-palet-modulos"), p("inversores", "pv-inversores"), p("baterías de repuesto", "pv-baterias")],
  // ── La torre de la Starship ──
  "Control de captura": [nota("la sala de la torre", "dónde está"), p("muro de vídeo", "guardia-muro-video"), n(7, "dos filas de consolas", "guardia-consola"), p("radio", "guardia-radio"), p("dinámica de vuelo", "puesto-ordenador"), nota("desde aquí se lanza", "lo que se hace en ella")],
  "Garaje del submarino de carga": [p("submarino de obra", "sub-obra")],
  "Fábrica · fundición y estructuras": [p("horno de vacío", "fab-horno-vim"), p("bobinas", "fab-bobina"), p("anillos de 9 m", "fab-anillo-starship"), p("cúpulas", "fab-cupula"), nota("como en la starfactory", "su fuente"), p("soldadora por fricción", "fab-soldadora-fsw"), nota("como la de michoud", "su fuente")],
  "Fábrica · motores": [p("impresoras de metal", "fab-impresora-metal"), p("rutherford", "fab-rutherford"), p("cámaras", "fab-rutherford"), p("inyectores", "fab-rutherford"), p("fresadora de cinco ejes", "fab-fresadora"), p("tomógrafo", "fab-tomografo"), p("raptor", "rec-raptor-soporte")],
  "Sala de muestras del 6": [p("guanteras de nitrógeno seco", "rec-guantera-n2"), nota("como las de bennu", "su fuente"), p("microscopios", "lab-microscopio"), p("congeladores criogénicos", "lab-criogenico"), p("vitrina", "cie-vitrina")],
  "Taller de naves del 6": [nota("lo que vuelve se repara", "lo que se hace en él"), p("motores raptor", "rec-raptor-soporte"), p("plataformas de tijera", "rec-plataforma-tijera"), p("losetas", "rec-losetas")],
  "Fábrica · compuestos de carbono": [p("preimpregnado", "fab-congelador-prepreg"), p("sala limpia", "rec-sala-limpia"), p("robot que pone la fibra", "fab-encintadora"), p("autoclave", "fab-autoclave"), p("ultrasonidos", "fab-ultrasonidos"), p("etapa del electron", "fab-electron-etapa")],
  "Fábrica · integración y pruebas": [nota("como las salas de airbus", "su fuente"), p("naves pequeñas en sus carros", "fab-satelite-carro"), p("sala limpia", "rec-sala-limpia"), p("mesa de masas", "rec-mesa-masas"), p("agitador", "fab-mesa-vibracion"), p("vacío térmico", "fab-camara-tvac"), p("control de producción", "fab-control-produccion")],
};

/**
 * Un plano que amueblan pisos de nombres distintos (el kit de otro piso) solo vale si aquí se dice por qué es el mismo
 * uso. Así la Fábrica de cohetes no vuelve a amueblarse con la obra del santuario 1.
 */
export const COMPARTIDOS: Readonly<Record<string, { readonly pisos: readonly string[]; readonly porque: string }>> = {
  "garaje-submarino": { pisos: ["Garaje del submarino", "Garaje de la lanzadera", "Garaje del submarino de carga"], porque: "los tres son la plaza del submarino de obra de Cold Sanctuary" },
  "garaje-submarino-arbol": { pisos: ["Garaje de la lanzadera", "Garaje del parque"], porque: "los dos son la plaza del submarino de obra, en el piso de 32 m de los árboles de la nave" },
};

/**
 * PISOS AÚN SIN SU DETALLE (como `models/rehechos.ts`): «edificio · piso» y lo que le falta. Vacía desde el 2026-12-16
 * (los 10 que dejó la guarda, rehechos: floors/energia.ts); la guarda falla si entra uno (su tope, 0, está en la prueba).
 */
export const PENDIENTES: Readonly<Record<string, string>> = {};

/**
 * PLANOS CON HUECOS DE MÁS DE 6 m (reglas §2.10), que la guarda sacó a la luz el 2026-12-16 al medir todos los pisos y no
 * solo los del santuario 1: su hueco más grande, en m. Vacía desde el mismo día (los 10, colocados a mano en su 40 × 40);
 * la guarda falla si entra uno (su tope, 0, está en la prueba).
 */
export const HUECOS_PENDIENTES: Readonly<Record<string, number>> = {};
