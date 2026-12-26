import { actor, cosa, fijo, grupo, momentos, p, type Conducta } from "./conductas";
import { real, supuesto, type V3 } from "./tipos";

/**
 * LAS CONDUCTAS DE LOS MAMÍFEROS DE FUERA DEL SANTUARIO 3 (T20, docs/design/morfologia.md §Conductas): íbice, markhor,
 * bharal, marmota de cola larga, pika orejuda, ardilla voladora lanuda, zorro rojo y leopardo de las nieves. Medidas en
 * largos del adulto de su ficha (`santuario3-mamiferos.ts`): íbice 1,625 m (el macho; la hembra, «ibice-hembra», 0,8 L),
 * markhor 1,73 m, bharal 1,5 m, marmota 0,55 m, pika 0,18 m, ardilla 0,5 m, zorro 0,68 m, leopardo 1,15 m.
 *
 * El RISCO (`risco`, de tamaño M) tiene tres repisas: a 0,35 M de alto (z ≈ +0,1 M), a 0,65 M (z ≈ −0,25 M) y arriba a
 * 1 M (z ≈ −0,5 M); `repisa(M, k)` da su sitio, y las cabras se ponen de lado (rumbo ±π/2) a lo largo de ellas.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const ADW = (pg: string): string => `Animal Diversity Web, https://animaldiversity.org/accounts/${pg}/`;
const SCHALLER = "Schaller 1977, «Mountain Monarchs: Wild Sheep and Goats of the Himalaya» (University of Chicago Press)";
/** El sitio de la repisa k (0, 1, 2) de un risco de tamaño `m` puesto en `en`, desplazado `dx` a lo largo. */
export function repisa(m: number, k: 0 | 1 | 2, dx = 0, en: V3 = [0, 0, 0]): V3 {
  const y = [0.35, 0.65, 1][k]!;
  const z = [0.1, -0.25, -0.5][k]!;
  return [en[0] + dx, en[1] + y * m, en[2] + z * m];
}

// ── Íbice del Himalaya (L = 1,625 m, el macho) ─────────────────────────────────────────────────────────────────────
const HEMBRA_IBICE = { especie: "ibice-hembra" };
const CABRITO_IBICE = { mide: 0.3, nombre: "cabrito", mideFuente: real(`${W("Siberian_ibex")}: nacen con unos 3 kg`) };
const IBICE: Conducta[] = [
  {
    id: "choque", especie: "ibice", categoria: "social", tambien: ["reproduccion"], nombre: "Chocan los cuernos en el celo",
    describe: "En el celo (de finales de octubre a enero) dos machos se encaran, se alzan sobre las patas traseras y se dejan caer para chocar los cuernos con todo su peso; lo repiten hasta que uno se rinde.",
    fuente: real(`${W("Siberian_ibex")}: «rear up on their hind legs and clash their horns together»; celo de finales de octubre a principios de enero`), medio: "roca", duracion: 12,
    reparto: [
      actor("macho-1", "adulto", [p(0, "andar", [0, 0, -1.4], 0), p(2.5, "erguido", [0, 0, -0.75]), p(4, "embestir", [0, 0, -0.55]), p(6, "erguido", [0, 0, -0.75]), p(7.5, "embestir", [0, 0, -0.55]), p(10, "alerta")]),
      actor("macho-2", "rival", [p(0, "andar", [0, 0, 1.4], PI), p(2.5, "erguido", [0, 0, 0.75]), p(4, "embestir", [0, 0, 0.55]), p(6, "erguido", [0, 0, 0.75]), p(7.5, "embestir", [0, 0, 0.55]), p(10, "andar", [1.2, 0, 2], 0.6)], { mide: 0.95 }),
      ...grupo("hembra", "pareja", 2, (i) => [p(0, "comer", [-1.6, 0, -0.5 + i * 0.9], 1.4)], () => HEMBRA_IBICE),
    ],
    momentos: momentos([[0, "Noviembre: el celo"], [2.5, "Se alzan sobre las patas traseras"], [4, "¡Chocan los cuernos!"], [10, "Uno se rinde"]]),
  },
  {
    id: "riscos", especie: "ibice", categoria: "defensa", nombre: "Escapa por riscos imposibles",
    describe: "Ante el leopardo de las nieves o el lobo sube a los riscos más empinados, por repisas de un palmo: sus pezuñas tienen un borde duro y una almohadilla blanda que se agarran a la roca. Allí no lo siguen.",
    fuente: real(`${W("Siberian_ibex")}: terreno alto, empinado y rocoso; depredadores: lobo, cuón, leopardo de las nieves; ${W("Ibex")}: pezuñas que se agarran a la roca`), medio: "roca", duracion: 12,
    reparto: [
      actor("ibice", "adulto", [p(0, "comer", [0, 0, 1.6], PI / 2), p(2, "alerta"), p(3, "correr", repisa(3, 0, -0.4), -PI / 2), p(5, undefined, repisa(3, 1, 0.3), PI / 2), p(7, "alerta", repisa(3, 2, -0.2), PI / 2)]),
      actor("leopardo", "depredador", [p(0, "andar", [-3, 0, 2.6], PI / 2), p(3, "correr", [-1.2, 0, 1.6]), p(6, "alerta", [-0.4, 0, 1.4], -0.6)], { especie: "leopardo" }),
      cosa("risco", "nido", "risco", 3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Pasta al pie del risco"], [2, "¡Un leopardo!"], [3, "Sube por repisas de un palmo"], [7, "Allí no lo sigue"]]),
  },
  {
    id: "parto", especie: "ibice", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare en lo alto",
    describe: "Tras casi seis meses (170–180 días) de gestación, la hembra pare un cabrito, a veces gemelos, en una repisa apartada del risco; el cabrito se pone en pie enseguida.",
    fuente: real(`${W("Siberian_ibex")}: gestación de 170–180 días, una cría (gemelos hasta en el 14 %); ${ADW("Capra_sibirica")}`), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", repisa(2.4, 1), PI / 2), p(2, "poner"), p(6, "calma"), p(8, "comer")], HEMBRA_IBICE),
      actor("cabrito", "cria", [p(0, "quieto", repisa(2.4, 1, -0.55), PI / 2, { visible: false }), p(4, "tumbado", undefined, undefined, { visible: true }), p(7, "alerta"), p(9, "mamar", repisa(2.4, 1, 0.25), -PI / 2)], CABRITO_IBICE),
      cosa("risco", "nido", "risco", 2.4, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Junio, en una repisa apartada"], [4, "Nace el cabrito"], [7, "Se pone en pie"], [9, "Mama"]]),
  },
  {
    id: "cabrito-risco", especie: "ibice", categoria: "crianza", nombre: "El cabrito aprende a trepar",
    describe: "A los pocos días el cabrito ya sigue a su madre por las repisas, saltando de una a otra; juega a trepar y a saltar con los demás cabritos de la manada de hembras.",
    fuente: supuesto(`${ADW("Capra_sibirica")}: las crías siguen pronto a la madre; ${W("Siberian_ibex")}: manadas de hembras y crías fuera del celo; los saltos, de vídeos de cabras monteses`), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "andar", repisa(3, 0, -0.8), PI / 2), p(3, undefined, repisa(3, 0, 0.6)), p(5, "andar", repisa(3, 1, 0.6), -PI / 2), p(8, undefined, repisa(3, 1, -0.6)), p(9, "alerta")], HEMBRA_IBICE),
      actor("cabrito", "cria", [p(0, "andar", repisa(3, 0, -1.3), PI / 2), p(3.5, undefined, repisa(3, 0, 0.3)), p(6, "correr", repisa(3, 1, 0.8), -PI / 2), p(9, "alerta", repisa(3, 1, -0.2))], { ...CABRITO_IBICE, mide: 0.4, nombre: "cabrito de una semana" }),
      cosa("risco", "nido", "risco", 3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Detrás de su madre"], [5, "De repisa en repisa"], [9, "Ya trepa"]]),
  },
  {
    id: "pastar", especie: "ibice", categoria: "alimentacion", tambien: ["social"], nombre: "Pastan al pie de los riscos",
    describe: "En primavera y verano comen sobre todo hierbas y juncias de las praderas junto a los riscos, a los que huyen; en invierno, hierbas altas y ramitas de sauce y enebro. Fuera del celo los machos van en manadas de machos.",
    fuente: real(`${W("Siberian_ibex")}: dieta de hierbas y juncias; manadas de un solo sexo fuera del celo`), medio: "tierra", duracion: 10,
    reparto: [
      ...grupo("macho", "grupo", 3, (i) => [p(0, "comer", [-1 + i * 1.1, 0, 0.5 - (i % 2) * 0.7], 0.5 + i), p(5, i === 1 ? "alerta" : "andar", [-0.8 + i * 1.1, 0, 0.8 - (i % 2) * 0.7]), p(7, "comer")]),
      cosa("hierba", "planta", "hierba", 2, fijo([0, 0, 0.2])),
    ],
    momentos: momentos([[0, "Una manada de machos pasta"], [5, "Uno vigila"]]),
  },
];

// ── Markhor (L = 1,73 m, el macho) ─────────────────────────────────────────────────────────────────────────────────
const HEMBRA_MARKHOR = { especie: "markhor-hembra" };
const CABRITO_MARKHOR = { mide: 0.28, nombre: "cabrito", mideFuente: supuesto("nuestro: unos 50 cm al nacer") };
const MARKHOR: Conducta[] = [
  {
    id: "lucha", especie: "markhor", categoria: "social", tambien: ["reproduccion"], nombre: "Traban los cuernos en espiral",
    describe: "En el celo de invierno los machos se embisten, traban los cuernos en sacacorchos y retuercen el cuello para desequilibrar al otro y tirarlo.",
    fuente: real(`${W("Markhor")}: «males fight by lunging, locking horns and attempting to push each other off balance»`), medio: "roca", duracion: 12,
    reparto: [
      actor("macho-1", "adulto", [p(0, "andar", [0, 0, -1.5], 0), p(2.5, "embestir", [0, 0, -0.6]), p(5, "luchar", [0, 0, -0.65], 0, { roll: 0.25 }), p(8, "embestir", [0, 0, -0.55], 0, { roll: 0 }), p(10, "alerta")]),
      actor("macho-2", "rival", [p(0, "andar", [0, 0, 1.5], PI), p(2.5, "embestir", [0, 0, 0.6]), p(5, "luchar", [0, 0, 0.65], PI, { roll: -0.25 }), p(8, "embestir", [0.3, 0, 0.8], PI, { roll: 0 }), p(10, "andar", [1.4, 0, 2.2], 0.6)], { mide: 0.95 }),
    ],
    momentos: momentos([[0, "Invierno: el celo"], [2.5, "Se embisten"], [5, "Traban los cuernos y retuercen"], [10, "Uno pierde el equilibrio y cede"]]),
  },
  {
    id: "ramoneo", especie: "markhor", categoria: "alimentacion", nombre: "Ramonea de pie",
    describe: "En verano pasta; en invierno ramonea hojas y ramas, y para llegar a las más altas se pone de pie sobre las patas traseras, apoyado en el árbol.",
    fuente: real(`${W("Markhor")}: «turns to browsing in winter, sometimes standing on its hind legs to reach high branches»`), medio: "tierra", duracion: 10,
    reparto: [actor("markhor", "adulto", [p(0, "andar", [0, 0, 1.4], PI), p(3, "erguido", [0, 0, 0.55], PI), p(4, "comer", undefined, undefined, { pitch: -0.9 }), p(8, "erguido")]), cosa("encina", "planta", "arbol", 2.2, fijo([0, 0, -0.1], 0, "ondear"), { nombre: "encina (Quercus ilex)", color: 0x4a6a3a })],
    momentos: momentos([[0, "Invierno: poca hierba"], [3, "Se pone de pie"], [4, "Ramonea las ramas altas"]]),
  },
  {
    id: "parto", especie: "markhor", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Uno o dos cabritos",
    describe: "Tras 135–170 días de gestación la hembra pare uno o dos cabritos, a finales de primavera, junto a los riscos.",
    fuente: real(`${W("Markhor")}: gestación de 135–170 días; «one or two kids», rara vez tres`), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0.5), p(2, "poner"), p(7, "calma")], HEMBRA_MARKHOR),
      ...grupo("cabrito", "cria", 2, (i) => [p(0, "quieto", [-0.2 + i * 0.3, 0, -0.55], 0.5, { visible: false }), p(3 + i * 2.5, "tumbado", undefined, undefined, { visible: true }), p(8 + i, "mamar", [0.25, 0, -0.05 - i * 0.2], -0.6)], () => CABRITO_MARKHOR),
    ],
    momentos: momentos([[0, "Final de la primavera"], [3, "Nace el primero"], [5.5, "Y su gemelo"], [8, "Maman"]]),
  },
  {
    id: "madres-riscos", especie: "markhor", categoria: "crianza", tambien: ["defensa"], nombre: "Las madres, junto a los riscos",
    describe: "En primavera las hembras con cabritos se quedan cerca de los riscos para protegerlos; el águila real llega a cazar cabritos, y al verla se meten bajo la roca.",
    fuente: real(`${W("Markhor")}: «in spring, females stay near cliffs to protect their young»; el águila real caza cabritos`), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "comer", repisa(2.6, 0, -0.5), PI / 2), p(4, "alerta"), p(6, "andar", repisa(2.6, 0, 0.3), PI / 2), p(8, "amenaza")], HEMBRA_MARKHOR),
      actor("cabrito", "cria", [p(0, "andar", repisa(2.6, 0, -1.0), PI / 2), p(5, "correr", repisa(2.6, 0, 0.6)), p(7, "alerta", repisa(2.6, 0, 0.75))], CABRITO_MARKHOR),
      actor("aguila", "depredador", [p(0, "planear", [-3, 4, 2], PI / 2), p(5, "volar", [0, 2.6, 1.2], PI / 2), p(8, "planear", [3, 3.6, 0.5], PI / 2)], { especie: "aguila" }),
      cosa("risco", "nido", "risco", 2.6, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Comen cerca del risco"], [4, "Pasa un águila real"], [6, "El cabrito se arrima a la roca"]]),
  },
  {
    id: "alarma", especie: "markhor", categoria: "defensa", tambien: ["social"], nombre: "El balido de alarma",
    describe: "Tiene la vista y el olfato muy finos; al ver al leopardo, una hembra da la alarma con un balido como el de las cabras domésticas y la manada sube a los riscos.",
    fuente: real(`${W("Markhor")}: vista y olfato agudos; «alarm call closely resembles the bleating of domestic goats»; manadas de unas nueve hembras y crías`), medio: "roca", duracion: 10,
    reparto: [
      actor("hembra", "adulto", [p(0, "comer", [0, 0, 1.4], 0.4), p(2, "alerta"), p(3, "amenaza"), p(4, "correr", repisa(2.8, 1, 0.4), PI / 2)], HEMBRA_MARKHOR),
      ...grupo("manada", "grupo", 3, (i) => [p(0, "comer", [-1 + i * 0.9, 0, 1.8 + (i % 2) * 0.4], i), p(4, "correr", repisa(2.8, i === 2 ? 1 : 0, -0.8 + i * 0.6), PI / 2)], () => HEMBRA_MARKHOR),
      actor("leopardo", "depredador", [p(0, "andar", [-3, 0, 3.4], PI / 2), p(4, "alerta", [-2.2, 0, 3])], { especie: "leopardo" }),
      cosa("risco", "nido", "risco", 2.8, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "La manada de hembras come"], [2, "Una ve al leopardo"], [3, "Bala la alarma"], [4, "Todas al risco"]]),
  },
];

// ── Bharal (L = 1,5 m, el macho) ───────────────────────────────────────────────────────────────────────────────────
const HEMBRA_BHARAL = { especie: "bharal-hembra" };
const BHARAL: Conducta[] = [
  {
    id: "inmovil", especie: "bharal", categoria: "defensa", nombre: "Se queda inmóvil en la roca",
    describe: "Su pelo gris pizarra se confunde con la roca: cuando algo se acerca se queda quieto; si lo descubren, sube a saltos al risco y allí vuelve a quedarse inmóvil, camuflado en la pared.",
    fuente: real(`${W("Bharal")}: «often remains motionless… may scamper up to the precipitous cliffs, where it once again freezes, using camouflage»`), medio: "roca", duracion: 12,
    reparto: [
      actor("bharal", "adulto", [p(0, "comer", [0.4, 0, 1.3], PI / 2), p(2, "quieto"), p(5, "correr", repisa(3, 1, 0.2), -PI / 2), p(7.5, "quieto", repisa(3, 2, -0.3), PI / 2)]),
      actor("leopardo", "depredador", [p(0, "andar", [-3.2, 0, 2.8], PI / 2), p(4, "correr", [-1.5, 0, 1.8]), p(7, "alerta", [-0.6, 0, 1.6], -0.3)], { especie: "leopardo" }),
      cosa("risco", "nido", "risco", 3, fijo([0, 0, 0]), { color: 0x6e6c6a }),
    ],
    momentos: momentos([[0, "Come al pie del risco"], [2, "Algo se mueve: se queda inmóvil"], [5, "Lo han visto: sube al risco"], [7.5, "Y vuelve a quedarse quieto, como una piedra"]]),
  },
  {
    id: "celo", especie: "bharal", categoria: "social", tambien: ["reproduccion"], nombre: "Los machos en el celo",
    describe: "En el celo (de finales de noviembre a mediados de enero) los machos siguen a las hembras, se cierran el paso y, entre ellos, se alzan y chocan los cuernos, más de lado que las cabras.",
    fuente: real(`${W("Bharal")}: celo de finales de noviembre a mediados de enero, «tending, blocking, and coursing»; ${SCHALLER}: choques de cuernos`), medio: "tierra", duracion: 12,
    reparto: [
      actor("macho-1", "adulto", [p(0, "andar", [-1.2, 0, 0.6], PI / 2), p(3, "erguido", [-0.55, 0, 0.6]), p(4.2, "embestir", [-0.4, 0, 0.6]), p(8, "andar", [0.6, 0, -0.6], 2.4)]),
      actor("macho-2", "rival", [p(0, "andar", [1.2, 0, 0.6], -PI / 2), p(3, "erguido", [0.55, 0, 0.6]), p(4.2, "embestir", [0.4, 0, 0.6]), p(8, "correr", [2.6, 0, 2.4], 0.6)], { mide: 0.95 }),
      actor("hembra", "pareja", [p(0, "comer", [0, 0, -1], 0.3)], HEMBRA_BHARAL),
    ],
    momentos: momentos([[0, "Diciembre: dos machos y una hembra"], [3, "Se alzan"], [4.2, "Chocan los cuernos"], [8, "El ganador sigue a la hembra"]]),
  },
  {
    id: "pastar", especie: "bharal", categoria: "alimentacion", tambien: ["social"], nombre: "Pastan en las laderas",
    describe: "Es sobre todo de pasto: come hierbas en las laderas herbosas y, cuando escasean, ramonea hierbas y arbustos; en invierno las manadas se juntan en los valles.",
    fuente: real(`${W("Bharal")}: «mainly a grazer», cambia a hierbas y arbustos; las manadas se juntan en invierno`), medio: "tierra", duracion: 10,
    reparto: [...grupo("bharal", "grupo", 4, (i) => [p(0, "comer", [-1.2 + i * 0.8, 0, (i % 2) * 0.8 - 0.4], 0.6 + i * 0.5), p(6, "andar", [-1 + i * 0.8, 0, (i % 2) * 0.8 - 0.1])], (i) => (i % 2 ? HEMBRA_BHARAL : {})), cosa("hierba", "planta", "hierba", 2.4, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Pastan en la ladera"]]),
  },
  {
    id: "descanso", especie: "bharal", categoria: "sueno", tambien: ["social"], nombre: "Descansan entre comida y comida",
    describe: "Activos todo el día, alternan ratos de comer con ratos echados en la ladera herbosa, rumiando, cerca de los riscos a los que huyen.",
    fuente: real(`${W("Bharal")}: «active throughout the day, alternating between feeding and resting on grassy slopes»`), medio: "tierra", duracion: 10,
    reparto: [...grupo("bharal", "grupo", 4, (i) => [p(0, "comer", [-1 + (i % 2) * 1.6, 0, Math.floor(i / 2) * 1.2 - 0.6], 0.5 + i), p(3 + i * 0.5, "dormir")], (i) => (i % 2 ? HEMBRA_BHARAL : {})), cosa("risco", "nido", "risco", 2.2, fijo([0, 0, -2.4]))],
    momentos: momentos([[0, "Comen"], [3, "Se echan a rumiar"]]),
  },
  {
    id: "cordero", especie: "bharal", categoria: "crianza", tambien: ["nacimiento", "defensa"], nombre: "El cordero bajo el águila",
    describe: "Los corderos nacen a principios del verano, uno por hembra; el zorro y el águila real cazan alguno, así que la madre lo mantiene cerca y lo lleva hacia la roca al ver al águila.",
    fuente: real(`${W("Bharal")}: algunos corderos caen ante zorros o águilas; ${ADW("Pseudois_nayaur")}: una cría, a principios del verano`), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "comer", [0, 0, 0.6], PI), p(4, "alerta"), p(5.5, "andar", [0.3, 0, -1.2], PI)], HEMBRA_BHARAL),
      actor("cordero", "cria", [p(0, "mamar", [0.25, 0, 0.75], PI * 0.8), p(4, "alerta"), p(5.5, "correr", [0.6, 0, -1.2], PI)], { mide: 0.3, nombre: "cordero de dos semanas", mideFuente: supuesto("nuestro: unos 45 cm") }),
      actor("aguila", "depredador", [p(0, "planear", [-3, 3.6, 0], PI / 2), p(6, undefined, [3, 3.2, -0.8]), p(12, undefined, [4, 4, -2])], { especie: "aguila" }),
      cosa("risco", "nido", "risco", 2.2, fijo([0, 0, -2.4])),
    ],
    momentos: momentos([[0, "El cordero mama"], [4, "¡Un águila!"], [5.5, "La madre lo lleva hacia la roca"]]),
  },
];

// ── Marmota de cola larga (L = 0,55 m) ─────────────────────────────────────────────────────────────────────────────
const CRIA_MARMOTA = { mide: 0.4, nombre: "cría de seis semanas", mideFuente: supuesto("nuestro: unos 22 cm al salir de la madriguera") };
const MARMOTA_PAG = W("Long-tailed_marmot");
const MARMOTA: Conducta[] = [
  {
    id: "centinela", especie: "marmota", categoria: "defensa", tambien: ["social"], nombre: "Silba la alarma",
    describe: "Entre bocado y bocado se yergue sobre las patas traseras a vigilar; al ver un águila o un zorro da un silbido de alarma y toda la familia corre a la madriguera. También atiende a las alarmas de las familias vecinas.",
    fuente: real(`${MARMOTA_PAG}: «sometimes stands on its back legs and surveys its surroundings»; alarmas complejas al ver un depredador, y responde a las de grupos vecinos; Blumstein, https://www.marmotburrow.ucla.edu/golden.html`), medio: "tierra", duracion: 12,
    reparto: [
      actor("centinela", "adulto", [p(0, "comer", [0.4, 0, 0.6], 0), p(2, "erguido"), p(5, "amenaza"), p(6, "correr", [0, 0, 0.25], PI), p(7.5, undefined, [0, 0, 0], PI, { visible: false })]),
      ...grupo("familia", "grupo", 2, (i) => [p(0, "comer", [-0.8 + i * 1.6, 0, 1.3], i * 2), p(5.4, "correr", [0, 0, 0.3], PI), p(7, undefined, [0, 0, 0], PI, { visible: false })], () => ({ mide: 0.9 })),
      actor("aguila", "depredador", [p(0, "planear", [-4, 3.6, 2], PI / 2), p(6, "volar", [0, 1.5, 1.2]), p(9, "planear", [4, 3.6, 0])], { especie: "aguila" }),
      cosa("madriguera", "nido", "madriguera", 1.2, fijo([0, 0, -0.4])),
    ],
    momentos: momentos([[0, "La familia come"], [2, "Una se yergue a vigilar"], [5, "¡Silba la alarma!"], [6, "Todas a la madriguera"]]),
  },
  {
    id: "familia", especie: "marmota", categoria: "social", nombre: "Una familia que juega",
    describe: "Viven en familias de una pareja y sus hijos de hasta tres años, que comparten madrigueras; los jóvenes se saludan hocico con hocico y juegan a luchar de pie.",
    fuente: real(`${MARMOTA_PAG}: grupos de una pareja y sus hijos, que no se van antes de los tres años; Blumstein, https://www.marmotburrow.ucla.edu/golden.html; el juego de lucha, ${W("Marmot")}`), medio: "tierra", duracion: 10,
    reparto: [
      actor("joven-1", "grupo", [p(0, "andar", [-0.8, 0, 0], PI / 2), p(2, "erguido", [-0.25, 0, 0]), p(3, "luchar"), p(8, "comer", [-0.5, 0, 0.3])], { mide: 0.8 }),
      actor("joven-2", "grupo", [p(0, "andar", [0.8, 0, 0], -PI / 2), p(2, "erguido", [0.25, 0, 0]), p(3.2, "luchar"), p(8, "comer", [0.6, 0, -0.2])], { mide: 0.75 }),
      actor("madre", "madre", [p(0, "calma", [0, 0, -1], 0.2), p(5, "erguido")]),
      cosa("madriguera", "nido", "madriguera", 1.2, fijo([0, 0, -1.6])),
    ],
    momentos: momentos([[0, "Dos jóvenes se encuentran"], [2, "Se saludan y juegan a luchar"]]),
  },
  {
    id: "hibernar", especie: "marmota", categoria: "sueno", tambien: ["nido", "social"], nombre: "Hibernan juntas",
    describe: "Solo están activas unos cuatro meses y medio al año: de septiembre a abril o mayo hibernan en una cámara de la madriguera, bajo la nieve, la familia junta.",
    fuente: real(`${MARMOTA_PAG}: hibernan de septiembre a abril o mayo en una cámara de la madriguera; Blumstein: «only active about four and a half months each year»`), medio: "nieve", duracion: 12,
    reparto: [
      ...grupo("marmota", "grupo", 4, (i) => [p(0, "andar", [-0.4 + i * 0.3, 0, 1.2], PI), p(3, "dormir", [-0.3 + (i % 2) * 0.35, 0, Math.floor(i / 2) * 0.3], i * 1.3)], (i) => (i === 3 ? { mide: 0.7 } : {})),
      cosa("camara", "nido", "guarida-nieve", 1.4, fijo([0, 0, 0.15]), { nombre: "la cámara de hibernar (en corte)", color: 0x8a7458 }),
      cosa("nieve", "nido", "nieve", 2.4, [p(0, "quieto", [0, 0, 0.15], 0, { escala: 0.3 }), p(10, undefined, undefined, undefined, { escala: 1 })], { nombre: "la nieve del invierno" }),
    ],
    momentos: momentos([[0, "Septiembre: a la cámara"], [3, "Hibernan juntas siete meses"], [8, "La nieve las cubre"]]),
  },
  {
    id: "crias", especie: "marmota", categoria: "crianza", tambien: ["nacimiento"], nombre: "Las crías salen de la madriguera",
    describe: "Tras unas cuatro semanas y media de gestación nacen unas cuatro crías bajo tierra; a las seis semanas salen por primera vez a la luz. Solo una hembra de la familia cría cada año.",
    fuente: real(`${MARMOTA_PAG}: gestación de unas cuatro semanas y media, camada de unas cuatro que sale a las seis semanas; solo una hembra cría`), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "alerta", [0.3, 0, 0.6], 0.3), p(5, "erguido"), p(8, "comer")]),
      ...grupo("cria", "cria", 4, (i) => [p(0, "quieto", [0, 0, -0.1], 0, { visible: false }), p(2 + i, "andar", [0, 0, 0.3], 0, { visible: true }), p(6 + i * 0.5, "comer", [-0.5 + i * 0.35, 0, 0.7 + (i % 2) * 0.3], i)], () => CRIA_MARMOTA),
      cosa("madriguera", "nido", "madriguera", 1.2, fijo([0, 0, -0.4])),
    ],
    momentos: momentos([[0, "Julio: la madre vigila"], [2, "Salen las crías por primera vez"], [6, "Prueban la hierba"]]),
  },
  {
    id: "pastar", especie: "marmota", categoria: "alimentacion", nombre: "Pasta por la mañana",
    describe: "Es de día y sobre todo de mañana: pasa casi la mitad de ese tiempo comiendo hierbas y flores, que pace del suelo o arranca de las plantas altas, para engordar antes de hibernar.",
    fuente: real(`${MARMOTA_PAG}: diurna, más activa por la mañana, ~40 % del tiempo comiendo; pace o arranca las plantas altas`), medio: "flores", duracion: 10,
    reparto: [actor("marmota", "adulto", [p(0, "comer", [0, 0, 0.3], PI), p(4, "erguido"), p(5, "comer", [0.3, 0, 0.1], -2)]), cosa("flor", "planta", "flor", 0.6, fijo([0, 0, -0.2]), { color: 0xd84a8a }), cosa("hierba", "planta", "hierba", 1.2, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Por la mañana, a comer"], [4, "Echa un vistazo"], [5, "Y sigue"]]),
  },
];

// ── Pika orejuda (L = 0,18 m) ──────────────────────────────────────────────────────────────────────────────────────
const PIKA_PAG = W("Large-eared_pika");
const PIKA: Conducta[] = [
  {
    id: "almiar", especie: "pika", categoria: "alimentacion", tambien: ["nido"], nombre: "Hace su almiar de heno",
    describe: "No hiberna: en verano corta hierbas y flores, las lleva en la boca bajo una roca y las apila en un almiar que se seca y le dará de comer todo el invierno.",
    fuente: real(`${PIKA_PAG}: algunas poblaciones hacen «haypiles» de hierbas secas para el invierno; Mongabay 2024, «Himalayan pikas wait for weather cues to make winter plans», https://india.mongabay.com/2024/08/himalayan-pikas-wait-for-weather-cues-to-make-winter-plans/`), medio: "roca", duracion: 14,
    reparto: [
      actor("pika", "adulto", [p(0, "comer", [1.6, 0, 1.2], 0.6), p(2, "correr", [0.3, 0, 0.6], -2.6), p(4, "excavar", [0.2, 0, 0.45], PI), p(5.5, "correr", [1.4, 0, 1.6], 0.6), p(7.5, "comer"), p(9.5, "correr", [0.25, 0, 0.5], -2.6), p(11.5, "excavar")]),
      cosa("tallos", "planta", "flor", 0.9, fijo([1.7, 0, 1.6]), { color: 0xb070c0 }),
      cosa("hierba", "planta", "hierba", 2, fijo([1.6, 0, 1.4])),
      cosa("almiar", "nido", "almiar", 1.2, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.5 }), p(14, undefined, undefined, undefined, { escala: 1 })], { nombre: "el almiar bajo la roca" }),
    ],
    momentos: momentos([[0, "Corta hierbas y flores"], [2, "Las lleva bajo la roca"], [7.5, "Viaje tras viaje"], [11, "El almiar crece: es su comida de invierno"]]),
  },
  {
    id: "alarma", especie: "pika", categoria: "defensa", nombre: "Chilla y se esconde",
    describe: "Al ver un zorro o una comadreja da un chillido agudo de alarma desde una piedra y se mete entre las rocas de la pedrera, donde no cabe el depredador.",
    fuente: supuesto(`por la pika de meseta: Animals 2023, «Alarm Calling in Plateau Pika (Ochotona curzoniae)», https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10093306/; ${PIKA_PAG}: vive en las grietas de las pedreras`), medio: "roca", duracion: 10,
    reparto: [
      actor("pika", "adulto", [p(0, "calma", [0, 0.35, 0.3], 0), p(2, "alerta"), p(3, "amenaza"), p(4.5, "correr", [0, 0.1, -0.3], PI), p(5.5, undefined, [0, 0, -0.6], PI, { visible: false })]),
      actor("zorro", "depredador", [p(0, "andar", [3, 0, 3], -2.4), p(4, "correr", [1, 0, 1.2]), p(6, "alerta", [0.6, 0, 0.8])], { especie: "zorro" }),
      cosa("pedrera", "nido", "risco", 1.2, fijo([0, 0, -0.1]), { nombre: "la pedrera" }),
    ],
    momentos: momentos([[0, "Toma el sol en una piedra"], [2, "Un zorro"], [3, "¡Chilla la alarma!"], [4.5, "Se mete entre las piedras"]]),
  },
  {
    id: "territorio", especie: "pika", categoria: "social", nombre: "Defienden su pedrera",
    describe: "Cada pareja ocupa su trozo de pedrera y no deja entrar a otras: si llega una pika ajena, la persigue entre las piedras hasta echarla.",
    fuente: real(`${PIKA_PAG}: «territorial»; una pareja adulta ocupa una zona propia`), medio: "roca", duracion: 10,
    reparto: [
      actor("pika", "adulto", [p(0, "comer", [0, 0, 0], 0), p(2, "alerta"), p(3, "correr", [0.9, 0, 1.2], 0.6), p(6, "amenaza", [1.5, 0, 1.8]), p(8, "andar", [0.4, 0, 0.3], -2.4)]),
      actor("pareja", "pareja", [p(0, "comer", [-0.6, 0, -0.3], 1)], { mide: 0.95 }),
      actor("intrusa", "rival", [p(0, "andar", [2, 0, 2.4], -2.4), p(3, "alerta", [1.4, 0, 1.8]), p(4, "correr", [3.4, 0, 3.6], 0.7)], { mide: 0.95 }),
      cosa("pedrera", "nido", "risco", 1.2, fijo([-0.5, 0, -0.9])),
    ],
    momentos: momentos([[0, "La pareja come"], [2, "Llega una extraña"], [3, "¡La persigue!"], [8, "Vuelve a su pedrera"]]),
  },
  {
    id: "crias", especie: "pika", categoria: "reproduccion", tambien: ["crianza", "nacimiento"], nombre: "Dos camadas al año",
    describe: "Tras unos 30 días de gestación pare dos o tres crías en una grieta de la pedrera, y suele tener dos camadas cada verano; las crías ya son adultas la temporada siguiente.",
    fuente: real(`${PIKA_PAG}: «usually two litters a year, each with two to three young», gestación de unos 30 días`), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0.4], 0), p(2, "poner"), p(6, "tumbado"), p(10, "alerta")]),
      ...grupo("cria", "cria", 3, (i) => [p(0, "quieto", [-0.1 + i * 0.1, 0, 0.25], 0, { visible: false }), p(3 + i, "calma", undefined, undefined, { visible: true }), p(6.5, "mamar", [0.12, 0, 0.3 + i * 0.07], -1.2)], () => ({ mide: 0.35, nombre: "cría recién nacida", mideFuente: supuesto("nuestro: unos 6 cm") })),
      cosa("grieta", "nido", "risco", 1.2, fijo([0, 0, -0.1])),
    ],
    momentos: momentos([[0, "En una grieta de la pedrera"], [3, "Nacen dos o tres crías"], [6.5, "Maman"]]),
  },
  {
    id: "dormir", especie: "pika", categoria: "sueno", nombre: "Duerme entre las piedras",
    describe: "De día está activa; por la noche y con mal tiempo se refugia en las grietas frescas de la pedrera, hecha una bola, porque se calienta con facilidad y no soporta el calor.",
    fuente: supuesto(`${PIKA_PAG}: diurna, vive en grietas de pedreras; que no aguante el calor, por la pika americana (${W("American_pika")})`), medio: "roca", duracion: 10,
    reparto: [actor("pika", "adulto", [p(0, "andar", [0.6, 0, 0.8], -2.4), p(3, "dormir", [0, 0, 0.35], 0.4)]), cosa("grieta", "nido", "risco", 1.2, fijo([0, 0, -0.1]))],
    momentos: momentos([[0, "Cae la noche"], [3, "Duerme hecha una bola en una grieta"]]),
  },
];

// ── Ardilla voladora lanuda (L = 0,5 m) ────────────────────────────────────────────────────────────────────────────
const ARDILLA_PAG = W("Western_woolly_flying_squirrel");
const ZAHLER = "Zahler y Khan 2003, «Evidence for dietary specialization on pine needles by the woolly flying squirrel (Eupetaurus cinereus)», Journal of Mammalogy 84";
const ARDILLA: Conducta[] = [
  {
    id: "planeo", especie: "ardilla", categoria: "nido", tambien: ["defensa"], nombre: "Planea hasta su cueva",
    describe: "Vive en los bosques de coníferas junto a riscos y cuevas; de noche baja a los pinos a comer y al amanecer vuelve planeando a su cueva en el risco, con la membrana entre las patas abierta.",
    fuente: real(`${ARDILLA_PAG}: «high elevation conifer forests associated with cliffs and caves»; «does glide effectively, like other flying squirrels»`), medio: "roca", duracion: 12,
    reparto: [
      actor("ardilla", "adulto", [p(0, "trepar", [3, 4.2, 2.4], -2.4, { pitch: -1.2 }), p(2, "planear", [2.4, 4.2, 1.9], -2.4, { pitch: 0 }), p(7, undefined, [0.3, 2.6, 0.2], -2.4), p(8, "andar", [0, 2.6, -0.2], PI), p(10, "calma", [0, 2.6, -0.6], PI)]),
      cosa("pino", "planta", "arbol", 5, fijo([3.2, 0, 2.6]), { nombre: "pino azul del Himalaya" }),
      cosa("risco", "nido", "risco", 2.6, fijo([0, 0, 0.6])),
      cosa("cueva", "nido", "cueva", 1, fijo([0, 2.6, -0.8])),
    ],
    momentos: momentos([[0, "Amanece: sube al pino"], [2, "Se lanza y planea"], [7, "Aterriza en el risco"], [10, "A su cueva"]]),
  },
  {
    id: "agujas", especie: "ardilla", categoria: "alimentacion", nombre: "Come agujas de pino",
    describe: "Es de las pocas que vive de agujas de pino: unos animales tan grandes comen una comida tan pobre, lo que explica su vida lenta y escasa.",
    fuente: real(ZAHLER), medio: "roca", duracion: 10,
    reparto: [actor("ardilla", "adulto", [p(0, "trepar", [0.25, 1.2, 0], -PI / 2, { pitch: -1.2 }), p(3, "comer", [0.3, 2.2, 0], -PI / 2, { pitch: 0 })]), cosa("pino", "planta", "arbol", 3, fijo([0, 0, 0], 0, "ondear"), { nombre: "pino azul del Himalaya" })],
    momentos: momentos([[0, "De noche sube al pino"], [3, "Come agujas de pino"]]),
  },
  {
    id: "dormir", especie: "ardilla", categoria: "sueno", nombre: "Duerme de día en la cueva",
    describe: "Es nocturna: pasa el día dormida en grietas y cuevas de los riscos, enroscada en su pelo largo y espeso, que parece lana y la protege del frío.",
    fuente: supuesto(`${ARDILLA_PAG}: riscos y cuevas; pelo «woolly»; que duerma de día en ellos, de los pocos avistamientos (es nocturna como las otras ardillas voladoras)`), medio: "roca", duracion: 10,
    reparto: [actor("ardilla", "adulto", [p(0, "andar", [0.4, 0, 0.6], -2.4), p(3, "dormir", [0, 0, 0], 0.4)]), cosa("cueva", "nido", "cueva", 1.6, fijo([0, 0, -0.2]))],
    momentos: momentos([[0, "Amanece"], [3, "Duerme enroscada en su lana"]]),
  },
  {
    id: "cria", especie: "ardilla", categoria: "crianza", tambien: ["nacimiento"], nombre: "Una cría en la cueva",
    describe: "Se sabe muy poco de cómo cría: como otras ardillas voladoras gigantes, tendría una o dos crías al año en un nido de la cueva, que no salen hasta tener pelo y saber planear.",
    fuente: supuesto(`${W("Petaurista")}: las ardillas voladoras gigantes crían 1–2 crías al año; de la lanuda no hay datos (${ARDILLA_PAG})`), medio: "roca", duracion: 10,
    reparto: [actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], PI / 2)]), actor("cria", "cria", [p(0, "mamar", [0.12, 0, 0.05], 0.4), p(7, "dormir")], { mide: 0.35, nombre: "cría", mideFuente: supuesto("nuestro") }), cosa("cueva", "nido", "cueva", 1.6, fijo([0, 0, -0.2])), cosa("nido", "nido", "nido-hierba", 0.6, fijo([0, 0, 0]), { nombre: "nido de musgo y pelo" })],
    momentos: momentos([[0, "En el fondo de la cueva"], [7, "La cría duerme"]]),
  },
  {
    id: "huida", especie: "ardilla", categoria: "defensa", nombre: "Escapa planeando",
    describe: "Si un zorro la sorprende en el risco no corre: se lanza al vacío y planea lejos, abriendo la membrana entre las patas; la cola espesa le sirve de timón.",
    fuente: supuesto(`${W("Flying_squirrel")}: planean para huir de los depredadores y usan la cola para dirigirse; ${ARDILLA_PAG}`), medio: "roca", duracion: 10,
    reparto: [
      actor("ardilla", "adulto", [p(0, "calma", repisa(2.4, 2), 0), p(2, "alerta"), p(3, "planear", repisa(2.4, 2, 0, [0, 0, 0.5]), 0), p(9, undefined, [0.6, 0.6, 4.6], 0.3)]),
      actor("zorro", "depredador", [p(0, "andar", repisa(2.4, 2, -2), PI / 2), p(3, "correr", repisa(2.4, 2, -0.4)), p(5, "alerta")], { especie: "zorro" }),
      cosa("risco", "nido", "risco", 2.4, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "En lo alto del risco"], [2, "Un zorro"], [3, "Se lanza al vacío y planea"]]),
  },
];

// ── Zorro rojo (L = 0,68 m) ────────────────────────────────────────────────────────────────────────────────────────
const ZORRO_PAG = W("Red_fox");
const CRIA_ZORRO = { mide: 0.35, nombre: "cachorro de un mes", mideFuente: supuesto("nuestro: unos 24 cm") };
const PIKA_PRESA = { especie: "pika", nombre: "pika (su presa en la meseta tibetana)" };
const ZORRO: Conducta[] = [
  {
    id: "salto-raton", especie: "zorro", categoria: "caza", tambien: ["alimentacion"], nombre: "El salto del ratonero",
    describe: "Oye a la presa entre la hierba o bajo la nieve, se acerca despacio y salta en arco para caerle encima con las patas delanteras; acierta más cuando salta hacia el nordeste, quizá guiado por el campo magnético.",
    fuente: real(`Červený et al. 2011, «Directional preference may enhance hunting accuracy in foraging foxes», Biology Letters; ${ZORRO_PAG}: en la meseta tibetana come sobre todo picas`), medio: "tierra", duracion: 10,
    reparto: [
      actor("zorro", "adulto", [p(0, "andar", [0, 0, 1.6], PI), p(2.5, "alerta", [0, 0, 1.2]), p(4.5, "abalanzarse"), p(5.7, undefined, [0, 0, 0.3]), p(6, "morder", [0, 0, 0.3]), p(8, "comer")]),
      actor("pika", "presa", [p(0, "comer", [0, 0, -0.2], 0.6), p(5.5, "quieto", undefined, undefined, { roll: 1.4 })], PIKA_PRESA),
      cosa("hierba", "planta", "hierba", 1.4, fijo([0, 0, -0.1])),
    ],
    momentos: momentos([[0, "Avanza despacio"], [2.5, "La oye entre la hierba"], [4.5, "¡Salta en arco!"], [6, "La atrapa"]]),
  },
  {
    id: "despensa", especie: "zorro", categoria: "alimentacion", nombre: "Esconde la comida que sobra",
    describe: "Lo que no se come lo entierra en hoyos poco hondos repartidos por su territorio, lo tapa empujando la tierra con el hocico y vuelve a buscarlo días después, guiado por la memoria y el olfato.",
    fuente: real(`${ZORRO_PAG}: «caches»: entierra la comida sobrante y la recupera; ${W("Food_storage")}`), medio: "tierra", duracion: 10,
    reparto: [
      actor("zorro", "adulto", [p(0, "andar", [1.2, 0, 1], -2.3), p(2.5, "excavar", [0.3, 0, 0.35], -2.6), p(5, "comer"), p(6, "excavar"), p(8.5, "andar", [-1, 0, -0.8], -2.4)]),
      cosa("presa", "presa", "carrona", 0.18, [p(0, "quieto", [1.05, 0.2, 0.85], 0), p(2.5, undefined, [0.15, 0.02, 0.18]), p(5.5, undefined, [0, 0, 0]), p(6.5, undefined, undefined, undefined, { visible: false })], { nombre: "un topillo" }),
      cosa("hoyo", "nido", "nieve", 0.45, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.4 }), p(7, undefined, undefined, undefined, { escala: 1 })], { color: 0x7a6448, nombre: "el hoyo tapado" }),
    ],
    momentos: momentos([[0, "Le sobra un topillo"], [2.5, "Cava un hoyo poco hondo"], [6, "Lo tapa con el hocico"]]),
  },
  {
    id: "madriguera", especie: "zorro", categoria: "nido", nombre: "Una madriguera prestada",
    describe: "Para criar usa una madriguera, a menudo la de una marmota o un tejón que agranda; la boca, en una ladera con buena vista y bien drenada.",
    fuente: real(`${ZORRO_PAG}: las madrigueras suelen ser de otros animales (marmotas, tejones) que agranda`), medio: "tierra", duracion: 10,
    reparto: [actor("zorra", "adulto", [p(0, "andar", [1.4, 0, 1.4], -2.4), p(3, "excavar", [0, 0, 0.6], PI), p(7, "alerta", [0.2, 0, 0.8], 0.4)]), actor("marmota", "otra-especie", [p(0, "alerta", [-1.8, 0, -1.2], 0.8), p(3, "correr", [-3.2, 0, -2.4], -2.4)], { especie: "marmota" }), cosa("madriguera", "nido", "madriguera", 1.4, fijo([0, 0, 0]))],
    momentos: momentos([[0, "Una madriguera de marmota"], [3, "La agranda para sus crías"]]),
  },
  {
    id: "cachorros", especie: "zorro", categoria: "crianza", tambien: ["social"], nombre: "Ceban a los cachorros",
    describe: "Nacen ciegos en la madriguera, en primavera; a las cuatro semanas salen a jugar a la entrada. El padre y a veces hembras jóvenes de la familia traen comida a la madre y a los cachorros.",
    fuente: real(`${ZORRO_PAG}: camadas de 4–6, salen de la madriguera a las 3–4 semanas; el macho y las «ayudantes» llevan comida`), medio: "tierra", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [-0.3, 0, 1.1], PI / 2), p(7, "alerta")]),
      actor("padre", "padre", [p(0, "andar", [2.2, 0, 2.2], -2.4), p(5, "calma", [1.0, 0, 1.6], -2.4)]),
      ...grupo("cachorro", "cria", 4, (i) => [p(0, "mamar", [-0.1, 0, 0.95 + i * 0.1], -0.8), p(5.5, i < 2 ? "luchar" : "comer", [0.3 + i * 0.2, 0, 1.4 + (i % 2) * 0.2], i * 1.4)], () => CRIA_ZORRO),
      cosa("presa", "presa", "carrona", 0.18, [p(0, "quieto", [2, 0.2, 2.05], 0), p(5, undefined, [0.85, 0, 1.45])], { nombre: "un topillo" }),
      cosa("madriguera", "nido", "madriguera", 1.4, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Abril: los cachorros maman"], [5, "El padre trae comida"], [5.5, "Juegan a la entrada"]]),
  },
  {
    id: "cortejo", especie: "zorro", categoria: "social", tambien: ["reproduccion"], nombre: "El cortejo de invierno",
    describe: "En pleno invierno la pareja se busca con gritos agudos en la noche; se siguen, juegan y se enfrentan de pie con la boca abierta, apoyándose el uno en el otro.",
    fuente: real(`${ZORRO_PAG}: celo en invierno; los gritos de la hembra; los rivales y la pareja se enfrentan de pie con la boca abierta («gape»)`), medio: "nieve", duracion: 10,
    reparto: [
      actor("macho", "adulto", [p(0, "andar", [-1.5, 0, 0], PI / 2), p(3, "erguido", [-0.3, 0, 0]), p(4, "luchar"), p(7, "correr", [1.2, 0, 1.2], 0.8)]),
      actor("hembra", "pareja", [p(0, "amenaza", [0.4, 0, 0], -PI / 2), p(3, "erguido", [0.3, 0, 0]), p(4.2, "luchar"), p(7, "correr", [1.6, 0, 1.6], 0.8)], { mide: 0.9 }),
    ],
    momentos: momentos([[0, "Enero: la llamada"], [3, "Se alzan con la boca abierta"], [7, "Se van juntos"]]),
  },
  {
    id: "dormir", especie: "zorro", categoria: "sueno", nombre: "Duerme al raso",
    describe: "Fuera de la cría casi nunca entra en madrigueras: duerme al raso, enroscado, con la cola espesa sobre el hocico y las patas.",
    fuente: real(`${ZORRO_PAG}: duerme al aire libre, enroscado y tapado con la cola, salvo en la época de cría`), medio: "nieve", duracion: 10,
    reparto: [actor("zorro", "adulto", [p(0, "andar", [0, 0, 1], PI), p(3, "dormir", [0, 0, 0])]), cosa("nieve", "nido", "nieve", 0.9, fijo([0, 0, 0]), { nombre: "el sitio donde se echa" })],
    momentos: momentos([[0, "Busca un sitio al abrigo"], [3, "Duerme tapado con la cola"]]),
  },
];

// ── Leopardo de las nieves (L = 1,15 m) ────────────────────────────────────────────────────────────────────────────
const LEOPARDO_PAG = W("Snow_leopard");
const HEMBRA_LEO = { mide: 0.9, mideFuente: real(`${LEOPARDO_PAG}: las hembras, algo menores (25–40 kg frente a 45–55)`) };
const CACHORRO_LEO = { mide: 0.25, nombre: "cachorro de dos meses", mideFuente: supuesto("nuestro: unos 30 cm a los dos meses") };
const BHARAL_PRESA = { especie: "bharal-hembra", nombre: "hembra de bharal" };
const LEOPARDO: Conducta[] = [
  {
    id: "acecho-ladera", especie: "leopardo", categoria: "caza", nombre: "Caza desde arriba en la ladera",
    describe: "Acecha al bharal desde arriba, pegado a la roca; cuando está cerca, se lanza ladera abajo con saltos de hasta 6 m y lo derriba de un mordisco en el cuello. A veces caen juntos por el barranco.",
    fuente: real(`${LEOPARDO_PAG}: el bharal es su presa principal; acecha desde arriba, persigue ladera abajo, salta hasta 6 m y mata de un mordisco en el cuello`), medio: "roca", duracion: 12,
    reparto: [
      actor("leopardo", "adulto", [p(0, "andar", repisa(3, 2, -1.2), PI / 2), p(2, "alerta", repisa(3, 2, -0.2), PI / 2, { pitch: 0.2 }), p(5, "correr", repisa(3, 1, 0.6), 0.6, { pitch: 0.3 }), p(6.5, undefined, [0.3, 0, 1.6], 0.2, { pitch: 0 }), p(8, "morder", [0.4, 0, 2.2])]),
      actor("bharal", "presa", [p(0, "comer", [0.4, 0, 2.4], 1.4), p(5, "alerta"), p(6, "correr", [0.6, 0, 2.6], 0.8), p(8, "quieto", [0.5, 0, 2.8], 0.8, { roll: 1.4 })], BHARAL_PRESA),
      cosa("risco", "nido", "risco", 3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Acecha desde arriba"], [2, "Pegado a la roca"], [5, "¡Se lanza ladera abajo!"], [8, "La derriba"]]),
  },
  {
    id: "comer", especie: "leopardo", categoria: "alimentacion", nombre: "Come durante días",
    describe: "Arrastra la presa a un sitio resguardado y se queda con ella tres o cuatro días, comiendo poco a poco; un bharal grande le dura casi dos semanas de comida.",
    fuente: real(`${LEOPARDO_PAG}: «may take three or four days to consume»; caza un ungulado grande cada 8–10 días`), medio: "roca", duracion: 12,
    reparto: [actor("leopardo", "adulto", [p(0, "andar", [0, 0, 1.4], PI), p(3, "comer", [0, 0, 0.75], PI), p(8, "tumbado", [0.6, 0, 1.0], PI), p(10, "comer", [0, 0, 0.75], PI)]), actor("bharal", "presa", [p(0, "quieto", [0, 0, 0], PI / 2, { roll: 1.4 })], BHARAL_PRESA), cosa("roca", "nido", "risco", 1.6, fijo([0, 0, -1.4]))],
    momentos: momentos([[0, "La lleva al abrigo de la roca"], [3, "Come"], [8, "Descansa junto a ella"], [10, "Y vuelve a comer"]]),
  },
  {
    id: "cachorros", especie: "leopardo", categoria: "crianza", tambien: ["nacimiento", "nido"], nombre: "Cachorros en la cueva",
    describe: "Tras unos 100 días de gestación la hembra pare 2–3 cachorros en una cueva o grieta forrada con su propio pelo; a los tres meses ya la siguen, y se quedan con ella hasta casi los dos años.",
    fuente: real(`${LEOPARDO_PAG}: gestación de 90–100 días, 2–3 cachorros en una guarida forrada con el pelo de la madre; la siguen a los tres meses y se independizan a los 18–22 meses`), medio: "roca", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], PI / 2), p(7, "calma"), p(9, "andar", [0.6, 0, 1.4], 0.4)], HEMBRA_LEO),
      ...grupo("cachorro", "cria", 3, (i) => [p(0, "mamar", [0.25, 0, -0.15 + i * 0.15], -0.6), p(7, i === 0 ? "luchar" : "alerta", [0.3 + i * 0.2, 0, 0.3 + i * 0.1], i), p(9.5, "andar", [0.4 + i * 0.15, 0, 1.0 - i * 0.12], 0.4)], () => CACHORRO_LEO),
      cosa("cueva", "nido", "cueva", 2, fijo([0, 0, -0.3]), { nombre: "cueva forrada con el pelo de la madre" }),
    ],
    momentos: momentos([[0, "Una cueva forrada de pelo"], [7, "Los cachorros juegan"], [9, "A los tres meses ya la siguen"]]),
  },
  {
    id: "marcar", especie: "leopardo", categoria: "social", nombre: "Mensajes en la roca",
    describe: "Solitario, se comunica con los demás por señales: rasca el suelo y rocía de orina las rocas salientes de los pasos que recorre; otro leopardo, días después, las huele y sabe quién pasó.",
    fuente: real(`${LEOPARDO_PAG}: marca con raspaduras, heces y orina en rocas a lo largo de sus rutas`), medio: "roca", duracion: 12,
    reparto: [
      actor("leopardo", "adulto", [p(0, "andar", [-2.4, 0, 0.6], PI / 2), p(3, "excavar", [-0.6, 0, 0.6]), p(5, "erguido", [-0.4, 0, 0.6], -PI / 2), p(6, "andar", [2.4, 0, 0.8], PI / 2)]),
      actor("otro", "rival", [p(0, "quieto", [-3, 0, 1.6], PI / 2, { visible: false }), p(7, "andar", [-2.4, 0, 1.2], PI / 2, { visible: true }), p(9, "comer", [-0.5, 0, 0.7], PI / 2), p(11, "alerta")], { mide: 0.95, nombre: "otro leopardo, días después" }),
      cosa("roca", "nido", "risco", 1, fijo([0, 0, -0.2]), { nombre: "una roca saliente del paso" }),
    ],
    momentos: momentos([[0, "Recorre su paso"], [3, "Rasca el suelo y marca la roca"], [7, "Días después pasa otro"], [9, "Huele el mensaje"]]),
  },
  {
    id: "cola-manta", especie: "leopardo", categoria: "sueno", nombre: "Se tapa con la cola",
    describe: "Su cola, casi tan larga como el cuerpo y muy peluda, le sirve de equilibrio en las rocas y de bufanda: duerme enroscado con ella sobre la nariz y la boca.",
    fuente: real(`${LEOPARDO_PAG}: la cola larga y gruesa ayuda al equilibrio y le tapa la cara para dormir`), medio: "nieve", duracion: 10,
    reparto: [actor("leopardo", "adulto", [p(0, "andar", [0, 0, 1.2], PI), p(3, "dormir", [0, 0, 0])]), cosa("roca", "nido", "risco", 1.4, fijo([0, 0, -1.2]))],
    momentos: momentos([[0, "Al abrigo de la roca"], [3, "La cola, de bufanda"]]),
  },
];

export const CONDUCTAS_S3_MAMIFEROS: readonly Conducta[] = [...IBICE, ...MARKHOR, ...BHARAL, ...MARMOTA, ...PIKA, ...ARDILLA, ...ZORRO, ...LEOPARDO];
