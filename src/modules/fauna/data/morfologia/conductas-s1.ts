import { actor, cosa, fijo, grupo, momentos, p, type Conducta } from "./conductas";
import { real, supuesto } from "./tipos";

/**
 * LAS CONDUCTAS DE LOS ANIMALES DEL SANTUARIO 1 Y DEL PULPO (T18, docs/design/morfologia.md §Conductas). Medidas en
 * largos del adulto de la especie (el L de su ficha): oso 2,5 m, foca 3 m, orca 8 m, ballena 15 m, delfín 2,8 m,
 * petrel 0,35 m, pulpo 0,25 m de manto.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const PBI = "Polar Bears International, «Life cycle», https://polarbearsinternational.org/polar-bears/life-cycle";
const AAD_FOCA = "Australian Antarctic Division, «Weddell seal», https://www.antarctica.gov.au/about-antarctica/animals/seals/weddell-seal/";
const AAD_PETREL = "Australian Antarctic Division, «Snow petrel», https://www.antarctica.gov.au/about-antarctica/animals/flying-birds/petrels-and-shearwaters/snow-petrel/";
const NOAA = (pg: string): string => `NOAA Fisheries, https://www.fisheries.noaa.gov/species/${pg}`;

// ── Oso polar (L = 2,5 m, un macho; la hembra mide ~0,8 L) ─────────────────────────────────────────────────────────
const HEMBRA = { mide: 0.8, mideFuente: real(`${W("Polar_bear")}: hembras de 1,8–2,0 m, machos de 2,0–2,5 m`) };
const CRIA_OSO = { mide: 0.13, mideFuente: real(`${PBI}: al nacer, algo más de 0,5 kg y 30–35 cm`) };

const OSO: Conducta[] = [
  {
    id: "guarida", especie: "oso-polar", categoria: "nido", nombre: "Cava la guarida",
    describe: "La osa preñada cava en un ventisquero una cueva justo para darse la vuelta; la nieve le cierra la entrada y pasa el invierno dentro sin comer ni beber.",
    fuente: real(PBI), medio: "nieve", duracion: 16,
    reparto: [
      actor("madre", "madre", [p(0, "excavar", [0, 0, 1.1], PI), p(7, "andar", [0, 0, 1.1]), p(10, "tumbado", [0, 0, 0], PI / 2), p(14, "dormir")], HEMBRA),
      cosa("guarida", "nido", "guarida-nieve", 1.3, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.25 }), p(7, undefined, undefined, undefined, { escala: 1 })]),
    ],
    momentos: momentos([[0, "Octubre: cava en un ventisquero"], [7, "Entra: la cueva cabe justo para darse la vuelta"], [10, "La nieve tapa la entrada; no comerá hasta la primavera"]]),
  },
  {
    id: "parto", especie: "oso-polar", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare en la guarida",
    describe: "En diciembre, dentro de la guarida, pare de una a tres crías (lo más común, gemelos), ciegas y de algo más de medio kilo.",
    fuente: real(PBI), medio: "nieve", duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], PI / 2), p(4, "poner"), p(6, "tumbado")], HEMBRA),
      actor("cria-1", "cria", [p(0, "quieto", [0.2, 0, -0.25], 0, { visible: false, escala: 0.8 }), p(4, "mamar", undefined, undefined, { visible: true }), p(8, undefined, [0.18, 0, 0.05], undefined, { escala: 1 })], { ...CRIA_OSO, nombre: "cría recién nacida" }),
      actor("cria-2", "cria", [p(0, "quieto", [0.25, 0, -0.25], 0.4, { visible: false, escala: 0.8 }), p(8, "mamar", undefined, undefined, { visible: true }), p(12, undefined, [0.25, 0, -0.1], undefined, { escala: 1 })], { ...CRIA_OSO, nombre: "su gemela" }),
      cosa("guarida", "nido", "guarida-nieve", 1.3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Diciembre, en la guarida"], [4, "Nace la primera: 30–35 cm, ciega"], [8, "Nace la segunda (gemelos, lo más común)"]]),
  },
  {
    id: "amamantar", especie: "oso-polar", categoria: "crianza", nombre: "Amamanta en la guarida",
    describe: "Tumbada de lado, amamanta a las crías con una leche del 31 % de grasa; crecen dentro de la guarida hasta salir en marzo o abril. Las crías maman al menos 20 meses.",
    fuente: real(PBI), medio: "nieve", duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "tumbado", [0, 0, 0], PI / 2)], HEMBRA),
      actor("cria-1", "cria", [p(0, "mamar", [0.2, 0, 0.05], 0.3, { escala: 1 }), p(10, undefined, [0.28, 0, 0.05], undefined, { escala: 2.2 }), p(11, "dormir")], CRIA_OSO),
      actor("cria-2", "cria", [p(0, "mamar", [0.22, 0, -0.15], -0.2, { escala: 1 }), p(10, undefined, [0.3, 0, -0.25], undefined, { escala: 2.2 }), p(12, "dormir")], CRIA_OSO),
      cosa("guarida", "nido", "guarida-nieve", 1.3, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Enero: crías de medio kilo"], [6, "Leche del 31 % de grasa"], [10, "Marzo: ya pesan 10–15 kg"]]),
  },
  {
    id: "salir", especie: "oso-polar", categoria: "crianza", tambien: ["social"], nombre: "Sale con las crías",
    describe: "En marzo o abril abre la guarida; las crías salen detrás de ella, juegan en la nieve cerca de la entrada unos días y después la siguen al hielo marino. Seguirán con ella dos años y medio.",
    fuente: real(PBI), medio: "nieve", duracion: 16,
    reparto: [
      actor("madre", "madre", [p(0, "excavar", [0, 0, 0.2], 0), p(4, "andar", [0, 0, 0.9]), p(9, "alerta", [0.2, 0, 1.8]), p(12, "andar", [0.6, 0, 2.6], 0.5)], HEMBRA),
      actor("cria-1", "cria", [p(0, "quieto", [0, 0, -0.1], 0, { visible: false }), p(5, "andar", [0, 0, 0.3], 0, { visible: true }), p(9, "luchar", [0.5, 0, 1.4], -1.2), p(12, "andar", [0.6, 0, 2.1], 0.5)], { mide: 0.3, nombre: "cría de 3 meses" }),
      actor("cria-2", "cria", [p(0, "quieto", [0, 0, -0.1], 0, { visible: false }), p(6, "andar", [0, 0, 0.3], 0, { visible: true }), p(9, "luchar", [0.25, 0, 1.4], 1.2), p(12, "andar", [0.3, 0, 2.0], 0.5)], { mide: 0.3, nombre: "cría de 3 meses" }),
      cosa("guarida", "nido", "guarida-nieve", 1.3, fijo([0, 0, -0.5])),
    ],
    momentos: momentos([[0, "Marzo: abre la guarida"], [5, "Las crías salen detrás"], [9, "Juegan junto a la entrada"], [12, "Al hielo marino, a cazar focas"]]),
  },
  {
    id: "caza", especie: "oso-polar", categoria: "caza", tambien: ["crianza", "alimentacion"], nombre: "Acecha en el agujero",
    describe: "Caza al acecho: espera inmóvil horas junto al agujero de respiración de una foca anillada; cuando asoma, la muerde y la saca al hielo. Las crías aprenden mirando. Come sobre todo la grasa.",
    fuente: real(`${W("Polar_bear")}: «still-hunting» en los agujeros de respiración; ${PBI}: la madre enseña a las crías a cazar focas`), medio: "hielo", superficie: 0, duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "alerta", [0, 0, -0.45], 0), p(1, "quieto"), p(7, "morder", [0, 0, -0.3]), p(9.5, "comer", [0, 0, 0.15])], HEMBRA),
      actor("foca", "presa", [p(0, "nadar", [0, -0.6, 0], PI, { pitch: -1.3, visible: true }), p(6.5, undefined, [0, -0.15, 0]), p(7.5, "alerta"), p(8.5, "quieto", [0, 0, 0.35], PI, { pitch: 0 })], { especie: "foca", mide: 0.5, mideFuente: real(`${W("Ringed_seal")}: 1,1–1,6 m`), nombre: "foca anillada (con la figura de la de Weddell)" }),
      cosa("agujero", "nido", "agujero-hielo", 0.3, fijo([0, 0, 0])),
      actor("cria-1", "cria", [p(0, "alerta", [-0.8, 0, -1.0], 0.7)], { mide: 0.5, nombre: "cría de un año" }),
      actor("cria-2", "cria", [p(0, "calma", [-1.0, 0, -0.6], 1.1), p(9.5, "andar", [-0.5, 0, -0.1])], { mide: 0.5, nombre: "cría de un año" }),
    ],
    momentos: momentos([[0, "Espera inmóvil junto al agujero"], [6.5, "La foca sube a respirar"], [7, "¡La muerde y la saca!"], [9.5, "Come sobre todo la grasa"]]),
  },
  {
    id: "lucha-juego", especie: "oso-polar", categoria: "social", nombre: "Luchan jugando",
    describe: "Los machos juegan a pelear: se alzan sobre las patas traseras, se empujan y se muerden sin hacerse daño; en la costa de la bahía de Hudson, en otoño, mientras esperan a que se hiele el mar.",
    fuente: real(`${W("Polar_bear")}: «play-fighting» entre machos, que puede ser práctica para la época de celo`), medio: "nieve", duracion: 12,
    reparto: [
      actor("macho-1", "adulto", [p(0, "andar", [0, 0, -1.4], 0), p(3, "erguido", [0, 0, -0.55]), p(4, "luchar"), p(10, "calma", [0, 0, -0.9])]),
      actor("macho-2", "rival", [p(0, "andar", [0, 0, 1.4], PI), p(3, "erguido", [0, 0, 0.55]), p(4.3, "luchar"), p(10, "dormir", [0.3, 0, 1.0])], { mide: 0.95 }),
    ],
    momentos: momentos([[0, "Otoño, en la costa: esperan el hielo"], [3, "Se alzan y se empujan"], [10, "Sin heridas: es un juego"]]),
  },
  {
    id: "defensa", especie: "oso-polar", categoria: "defensa", tambien: ["crianza"], nombre: "Defiende a las crías",
    describe: "Los machos pueden matar a las crías; la madre se planta delante, baja la cabeza, bufa con la boca abierta y, si el macho insiste, se alza y lo ataca. Las crías se esconden detrás.",
    fuente: real(`${W("Polar_bear")}: infanticidio de los machos; las hembras defienden a sus crías y las evitan`), medio: "hielo", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "alerta", [0, 0, 0], 0), p(3, "amenaza", [0, 0, 0.3]), p(6, "erguido", [0, 0, 0.5]), p(8, "luchar"), p(10, "alerta", [0, 0, 0.3])], HEMBRA),
      actor("macho", "depredador", [p(0, "andar", [0.3, 0, 2.8], PI), p(4, "alerta", [0.2, 0, 1.6]), p(8, "luchar", [0.2, 0, 1.4]), p(9.5, "andar", [0.6, 0, 1.6], 0.3), p(12, undefined, [1.6, 0, 3.4])], { nombre: "macho adulto" }),
      actor("cria-1", "cria", [p(0, "alerta", [0.25, 0, -0.6], 0.3)], { mide: 0.3 }),
      actor("cria-2", "cria", [p(0, "calma", [-0.2, 0, -0.7], -0.2), p(3, "alerta", [-0.1, 0, -0.9])], { mide: 0.3 }),
    ],
    momentos: momentos([[0, "Un macho se acerca"], [3, "La madre baja la cabeza y bufa"], [6, "Se alza y lo ataca"], [9.5, "El macho se va"]]),
  },
  {
    id: "dormir", especie: "oso-polar", categoria: "sueno", nombre: "Duerme en la nieve",
    describe: "Duerme unas 7–8 horas al día, sobre todo de día; con mal tiempo cava un hoyo poco hondo en la nieve y se echa de espaldas al viento, enroscado o tumbado, y deja que la nieve lo cubra.",
    fuente: real(`${W("Polar_bear")}: duerme 7–8 h, más de día; con mal tiempo se refugia en un hoyo en la nieve`), medio: "nieve", duracion: 12,
    reparto: [
      actor("oso", "adulto", [p(0, "excavar", [0, 0, 0], 0), p(4, "dormir")]),
      cosa("hoyo", "nido", "nieve", 1.1, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.3 }), p(4, undefined, undefined, undefined, { escala: 1 })]),
    ],
    momentos: momentos([[0, "Cava un hoyo poco hondo"], [4, "Duerme de espaldas al viento"]]),
  },
];

// ── Foca de Weddell (L = 3 m) ──────────────────────────────────────────────────────────────────────────────────────
const CRIA_FOCA = { mide: 0.45, mideFuente: supuesto(`${AAD_FOCA}: nace con 25–30 kg (el largo, ~1,3 m, es nuestro)`) };
const FOCA: Conducta[] = [
  {
    id: "agujero", especie: "foca", categoria: "nido", tambien: ["defensa"], nombre: "Abre su agujero en el hielo",
    describe: "En invierno raspa el hielo con los caninos y los incisivos, girando la cabeza de lado a lado, para abrir y mantener sus agujeros de respirar. Los dientes se le gastan: sin ellos no puede comer ni respirar bajo el hielo.",
    fuente: real(`${AAD_FOCA}: «use canine and incisor teeth to rasp open new ice»`), medio: "hielo", superficie: 0, duracion: 12,
    reparto: [
      actor("foca", "adulto", [p(0, "nadar", [0, -0.9, -1.0], 0, { pitch: -0.4 }), p(3, "excavar", [0, -0.45, 0], 0, { pitch: -0.5 }), p(9, "alerta", [0, -0.4, 0], 0, { pitch: -1.1 })]),
      cosa("agujero", "nido", "agujero-hielo", 0.2, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.4 }), p(3, undefined, undefined, undefined, { escala: 0.4 }), p(9, undefined, undefined, undefined, { escala: 1 })]),
    ],
    momentos: momentos([[0, "Bajo el hielo, sin aire"], [3, "Raspa el hielo con los dientes"], [9, "Ya respira"]]),
  },
  {
    id: "parto", especie: "foca", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare sobre el hielo",
    describe: "En octubre, las hembras de seis años o más paren una cría al año sobre el hielo firme, junto a su agujero; la cría nace con 25–30 kg.",
    fuente: real(AAD_FOCA), medio: "hielo", duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0, 0], 0.4), p(2, "poner"), p(5, "tumbado")]),
      actor("cria", "cria", [p(0, "quieto", [-0.15, 0, -0.6], 0.4, { visible: false, escala: 0.9 }), p(4, "calma", undefined, undefined, { visible: true }), p(7, "mamar", [0.4, 0, 0.1], -1.3, { escala: 1 })], CRIA_FOCA),
      cosa("agujero", "nido", "agujero-hielo", 0.25, fijo([0.8, 0, 0.9])),
    ],
    momentos: momentos([[0, "Octubre, junto a su agujero"], [4, "Nace la cría: 25–30 kg"], [7, "Mama por primera vez"]]),
  },
  {
    id: "ensenar-nadar", especie: "foca", categoria: "crianza", nombre: "Enseña a nadar a su cría",
    describe: "La madre la amamanta unas seis semanas (la cría llega a 110–140 kg) y desde la primera semana la lleva al agua por el agujero: la cría aprende a nadar y a salir al hielo.",
    fuente: real(AAD_FOCA), medio: "hielo", superficie: 0, duracion: 16,
    reparto: [
      actor("madre", "madre", [p(0, "andar", [0, 0, -0.8], 0), p(3, "nadar", [0, -0.3, 0.1], 0, { pitch: 0.9 }), p(5, undefined, [0, -0.9, 1.0], 0, { pitch: 0 }), p(9, undefined, [0.3, -0.9, -0.6], PI), p(12, "alerta", [0, -0.25, 0.05], 0, { pitch: -0.9 })]),
      actor("cria", "cria", [p(0, "andar", [0.3, 0, -1.3], 0), p(4, "nadar", [0, -0.3, 0.1], 0, { pitch: 0.9 }), p(6, undefined, [0.2, -0.7, 0.9], 0, { pitch: 0 }), p(10, undefined, [0.5, -0.7, -0.4], PI), p(13, "alerta", [0.25, -0.2, 0.1], 0, { pitch: -0.9 })], { mide: 0.55, nombre: "cría de una semana" }),
      cosa("agujero", "nido", "agujero-hielo", 0.35, fijo([0.1, 0, 0.1])),
    ],
    momentos: momentos([[0, "Una semana de edad"], [3, "Al agua por el agujero"], [6, "Aprende a nadar bajo el hielo"], [12, "Y a volver a respirar"]]),
  },
  {
    id: "caza", especie: "foca", categoria: "caza", tambien: ["alimentacion"], nombre: "Caza bajo el hielo",
    describe: "Bucea hasta 45 min y 720 m; bajo el hielo busca peces con la silueta a contraluz y sopla aire en las grietas del hielo para que salgan los peces escondidos.",
    fuente: real(`${AAD_FOCA}: inmersiones de 45 min y 720 m; Davis et al. 1999, Science 283: 993–996, «Hunting behavior of a marine mammal beneath the Antarctic fast ice»`), medio: "bajo-hielo", superficie: 1.6, duracion: 12,
    reparto: [
      actor("foca", "adulto", [p(0, "nadar", [0, 0.4, -2.0], 0), p(4, "alerta", [0, 1.2, -0.3], 0, { pitch: -0.5 }), p(6, "nadar", [0, 1.0, 0.4], 0, { pitch: 0 }), p(8, "morder", [0, 1.15, 0.8]), p(10, "comer")]),
      cosa("burbujas", "otra-especie", "burbujas", 0.25, [p(0, "quieto", [0, 1.45, 0.6], 0, { visible: false }), p(4.5, "latir", undefined, undefined, { visible: true }), p(7, undefined, undefined, undefined, { visible: false })]),
      cosa("pez", "presa", "pez", 0.4, [p(0, "quieto", [0, 1.45, 1.0], PI / 2), p(5.5, "nadar", [0, 1.2, 1.2], PI), p(8, "quieto", [0, 1.15, 1.25], PI, { visible: false })], { nombre: "bacalao antártico (Pagothenia)" }),
    ],
    momentos: momentos([[0, "Bajo el hielo"], [4.5, "Sopla aire en la grieta"], [6, "El pez sale"], [8, "Lo atrapa"]]),
  },
  {
    id: "territorio", especie: "foca", categoria: "social", tambien: ["defensa"], nombre: "Defiende su territorio",
    describe: "En la época de cría los machos defienden bajo el agua territorios alrededor de los agujeros, con llamadas y persecuciones a otros machos; las hembras van a esos agujeros. El apareamiento es bajo el agua.",
    fuente: real(AAD_FOCA), medio: "bajo-hielo", superficie: 1.4, duracion: 12,
    reparto: [
      actor("macho", "adulto", [p(0, "alerta", [0, 0.7, 0], 0), p(3, "nadar", [0, 0.8, 1.2]), p(6, "morder", [0.2, 0.8, 2.0]), p(8, "nadar", [0, 0.7, 0.3], PI), p(11, "calma", [0, 0.7, 0], 0)]),
      actor("intruso", "rival", [p(0, "nadar", [1.5, 0.8, 3.5], -2.3), p(4, undefined, [0.6, 0.8, 2.3]), p(6.5, undefined, [1.5, 0.9, 3.4], 0.6), p(9, undefined, [3, 1, 5], 0.6)], { mide: 0.95 }),
      cosa("agujero", "nido", "agujero-hielo", 0.25, fijo([0, 1.4, 0])),
    ],
    momentos: momentos([[0, "Su agujero, su territorio"], [3, "Persigue al intruso"], [8, "Vuelve a su agujero"]]),
  },
  {
    id: "dormir", especie: "foca", categoria: "sueno", nombre: "Descansa en el hielo",
    describe: "Sale a descansar y a mudar sobre el hielo firme, siempre cerca de su agujero de acceso.",
    fuente: real(AAD_FOCA), medio: "hielo", duracion: 10,
    reparto: [
      actor("foca", "adulto", [p(0, "andar", [0, 0, 0.6], PI), p(3, "dormir", [0, 0, -0.1], PI + 0.3, { roll: 0.3 })]),
      cosa("agujero", "nido", "agujero-hielo", 0.25, fijo([0.2, 0, 1.2])),
    ],
  },
];

// ── Orca (L = 8 m, un macho; las hembras ~0,75 L) ──────────────────────────────────────────────────────────────────
const ORCA_H = { mide: 0.75, mideFuente: real(`${W("Orca")}: hembras de 5–7 m, machos de 6–8 m`) };
const ORCA: Conducta[] = [
  {
    id: "ola", especie: "orca", categoria: "caza", tambien: ["social"], nombre: "Cazan con una ola",
    describe: "En la Antártida, un grupo nada en línea hacia el témpano donde descansa una foca de Weddell; se hunden a la vez y levantan una ola que la barre al agua, donde la atrapan.",
    fuente: real("Pitman y Durban 2012, Marine Mammal Science 28: 16–36 (el «wave-washing» de las orcas tipo B); PBS Nature, «What is wave-washing?», https://www.pbs.org/wnet/nature/what-is-wave-washing-how-killer-whales-hunt-seals/32069"),
    medio: "agua", superficie: 1.0, duracion: 14,
    reparto: [
      ...grupo("orca", "grupo", 4, (i) => [p(0, "nadar", [(i - 1.5) * 0.35, 0.85, -4], 0), p(6, undefined, [(i - 1.5) * 0.3, 0.7, -1.1]), p(7, "coletazo", [(i - 1.5) * 0.3, 0.55, -0.7]), p(9, "nadar", [(i - 1.5) * 0.4, 0.75, 0.6]), p(12, "morder", [(i - 1.5) * 0.3 + 0.2, 0.8, 1.2])], (i) => (i ? ORCA_H : {})),
      cosa("tempano", "otra-especie", "tempano", 0.7, [p(0, "quieto", [0, 1.0, 0.3]), p(8, "ondear", [0, 1.0, 0.45]), p(10, "quieto")]),
      actor("foca", "presa", [p(0, "calma", [0, 1.07, 0.3], 0.8), p(7.5, "alerta"), p(8.5, "nadar", [0.2, 0.95, 0.9], 0.3, { pitch: 0.6 }), p(10, undefined, [0.3, 0.8, 1.3])], { especie: "foca" }),
      cosa("ola", "otra-especie", "ola", 0.9, [p(0, "quieto", [0, 1.0, -1.3], 0, { visible: false }), p(7, "nadar", undefined, undefined, { visible: true }), p(9, undefined, [0, 1.0, 1.0]), p(9.5, undefined, undefined, undefined, { visible: false })]),
    ],
    momentos: momentos([[0, "Ven una foca en un témpano"], [6, "Nadan en línea, se hunden a la vez"], [7, "La ola barre el témpano"], [9, "La foca cae al agua"]]),
  },
  {
    id: "parto", especie: "orca", categoria: "reproduccion", tambien: ["nacimiento", "crianza"], nombre: "Nace la cría",
    describe: "Tras unos 17 meses de gestación nace una cría de unos 2,4 m, de cola; la madre, con otra hembra del grupo, la lleva a la superficie a respirar. En el primer mes ni la madre ni la cría duermen.",
    fuente: real(`${W("Orca")}: gestación de 15–18 meses, cría de ~2,4 m; Lyamin et al. 2005, Nature 435: 1177`), medio: "agua", superficie: 1.0, duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0.6, 0], 0), p(2, "poner"), p(6, "nadar", [0, 0.75, 1.5])], ORCA_H),
      actor("cria", "cria", [p(0, "quieto", [0, 0.58, -0.45], PI, { visible: false }), p(3, "quieto", [0, 0.58, -0.6], PI, { visible: true }), p(4.5, "nadar", [0.15, 0.85, -0.2], 0, { pitch: -0.4 }), p(6, undefined, [0.25, 0.9, 0.3], 0, { pitch: 0 }), p(10, undefined, [0.25, 0.82, 1.6])], { mide: 0.3, mideFuente: real(`${W("Orca")}: 2,4 m al nacer`) }),
      actor("tia", "grupo", [p(0, "alerta", [-0.6, 0.6, 0.2], 0.3), p(5, "nadar", [-0.35, 0.65, 0.1], 0), p(10, undefined, [-0.4, 0.75, 1.5])], { ...ORCA_H, nombre: "otra hembra del grupo" }),
    ],
    momentos: momentos([[0, "17 meses de gestación"], [3, "Nace de cola"], [4.5, "Sube a respirar"], [6, "Nada pegada a su madre"]]),
  },
  {
    id: "compartir", especie: "orca", categoria: "alimentacion", tambien: ["social", "crianza"], nombre: "Comparten la presa",
    describe: "Viven en grupos familiares de madres, hijos y nietos (matrilíneas) que comparten la presa: parten el salmón y lo reparten, sobre todo con las crías. Las abuelas guían al grupo.",
    fuente: real(`Wright et al. 2016, Behavioral Ecology and Sociobiology 70: 1873 (reparto de presas); Brent et al. 2015, Current Biology 25: 746 (las abuelas guían); ${W("Orca")}`), medio: "agua", superficie: 1.0, duracion: 12,
    reparto: [
      actor("abuela", "adulto", [p(0, "nadar", [0, 0.6, -1.4], 0), p(3, "morder", [0, 0.6, -0.3]), p(6, "calma", [0, 0.6, -0.4])], { ...ORCA_H, nombre: "abuela" }),
      actor("madre", "madre", [p(0, "nadar", [0.6, 0.6, -1.6], 0), p(4, "comer", [0.35, 0.65, 0.35], -0.8)], ORCA_H),
      actor("cria", "cria", [p(0, "nadar", [0.9, 0.7, -1.5], 0), p(5, "comer", [-0.3, 0.7, 0.45], 0.9)], { mide: 0.4 }),
      cosa("salmon", "presa", "pez", 0.11, [p(0, "nadar", [0, 0.6, 0.2], PI / 2), p(3, "quieto", [0, 0.62, 0.1]), p(6, undefined, [0, 0.62, 0.15], 0, { escala: 0.6 })], { nombre: "salmón real" }),
    ],
    momentos: momentos([[0, "La familia caza junta"], [3, "La abuela parte el salmón"], [5, "Lo reparten con la cría"]]),
  },
  {
    id: "dormir", especie: "orca", categoria: "sueno", tambien: ["social"], nombre: "Descansan en grupo",
    describe: "Descansan nadando despacio, juntas y en línea, respirando casi a la vez; duermen con medio cerebro: un ojo cerrado y el otro abierto.",
    fuente: real(`${W("Orca")}: descanso en grupo; ${W("Unihemispheric_slow-wave_sleep")}`), medio: "agua", superficie: 1.0, duracion: 12,
    reparto: grupo("orca", "grupo", 4, (i) => [p(0, "dormir", [(i - 1.5) * 0.4, 0.85, -1 + (i % 2) * 0.2], 0), p(12, undefined, [(i - 1.5) * 0.4, 0.85, 0.4 + (i % 2) * 0.2])], (i) => (i === 3 ? { mide: 0.4, nombre: "cría" } : i ? ORCA_H : {})),
  },
  {
    id: "asomarse", especie: "orca", categoria: "social", tambien: ["defensa"], nombre: "Se asoman y saltan",
    describe: "Sacan la cabeza en vertical para mirar alrededor (spyhopping), saltan fuera del agua y golpean con la cola: se comunican y vigilan.",
    fuente: real(W("Orca")), medio: "agua", superficie: 1.0, duracion: 12,
    reparto: [
      actor("orca-1", "adulto", [p(0, "alerta", [0, 0.85, 0], 0), p(6, "nadar", [0, 0.8, 0.8])]),
      actor("orca-2", "grupo", [p(0, "nadar", [1.2, 0.8, -2], 0), p(3, "saltar", [1.2, 0.95, -0.6]), p(6, "nadar", [1.2, 0.8, 0.6])], ORCA_H),
      actor("orca-3", "grupo", [p(0, "nadar", [-1, 0.85, -0.5], 0.2), p(5, "coletazo"), p(9, "nadar", [-0.8, 0.85, 0.8])], ORCA_H),
    ],
  },
];

// ── Ballena jorobada (L = 15 m) ────────────────────────────────────────────────────────────────────────────────────
const BALLENA: Conducta[] = [
  {
    id: "red-burbujas", especie: "ballena", categoria: "caza", tambien: ["alimentacion", "social"], nombre: "Red de burbujas",
    describe: "Un grupo nada en espiral bajo un banco de kril o de peces soltando aire: la cortina de burbujas lo encierra y las ballenas suben juntas por el centro con la boca abierta.",
    fuente: real(`${W("Bubble-net_feeding")}; ${W("Humpback_whale")}`), medio: "agua", superficie: 1.6, duracion: 14,
    reparto: [
      ...grupo("ballena", "grupo", 3, (i) => {
        const a = (k: number): number => (i * 2 * PI) / 3 + k;
        const c = (k: number, r: number, y: number): [number, number, number] => [r * Math.sin(a(k)), y, r * Math.cos(a(k))];
        return [p(0, "nadar", c(0, 0.9, 0.3), a(0) + PI / 2), p(3, undefined, c(1.6, 0.8, 0.45), a(1.6) + PI / 2), p(6, undefined, c(3.2, 0.6, 0.6), a(3.2) + PI / 2), p(8, "comer", c(3.6, 0.18, 0.9), a(3.6), { pitch: -1.2 }), p(11, undefined, c(3.6, 0.18, 1.45)), p(12.5, "nadar", c(3.6, 0.4, 1.2), a(3.6), { pitch: 0 })];
      }, (i) => (i ? { mide: 0.95 } : {})),
      cosa("burbujas", "otra-especie", "burbujas", 1.2, [p(0, "quieto", [0, 0.3, 0], 0, { visible: false }), p(2, "latir", undefined, undefined, { visible: true }), p(8, undefined, [0, 1.0, 0]), p(11, undefined, undefined, undefined, { visible: false })]),
      cosa("kril", "presa", "kril", 0.6, [p(0, "nadar", [0, 1.1, 0]), p(8, undefined, [0, 1.3, 0], 0, { escala: 0.6 }), p(11, undefined, undefined, undefined, { escala: 0.1, visible: false })], { nombre: "banco de kril" }),
    ],
    momentos: momentos([[0, "Bajo el banco de kril"], [2, "Nadan en espiral soltando aire"], [8, "Suben por el centro con la boca abierta"]]),
  },
  {
    id: "madre-cria", especie: "ballena", categoria: "crianza", nombre: "La cría junto a su madre",
    describe: "La cría (4–4,6 m al nacer) nada pegada a su madre, encima o al lado, y mama hasta un año; la madre descansa a poca profundidad mientras la cría sube a respirar.",
    fuente: real(`${W("Humpback_whale")}; ${NOAA("humpback-whale")}`), medio: "agua", superficie: 1.0, duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0.45, 0], 0), p(9, "nadar", [0, 0.5, 0.6])]),
      actor("cria", "cria", [p(0, "nadar", [0.12, 0.72, 0.15], 0), p(3, "alerta", [0.12, 0.92, 0.25], 0, { pitch: -0.3 }), p(5, "mamar", [0.24, 0.33, 0.0], -0.2, { pitch: 0.2 }), p(9, "nadar", [0.12, 0.7, 0.75], 0, { pitch: 0 })], { mide: 0.3, mideFuente: real(`${NOAA("humpback-whale")}: 4–4,6 m al nacer`) }),
    ],
    momentos: momentos([[0, "La madre descansa"], [3, "La cría sube a respirar"], [5, "Mama bajo su madre"]]),
  },
  {
    id: "parto", especie: "ballena", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare en aguas cálidas",
    describe: "Tras unos 11 meses de gestación, en las aguas tropicales donde pasa el invierno, pare una sola cría que sube enseguida a respirar.",
    fuente: real(`${W("Humpback_whale")}: gestación de 11,5 meses, partos en aguas tropicales en invierno`), medio: "agua", superficie: 1.0, duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0.5, 0], 0), p(2, "poner"), p(6, "nadar", [0, 0.55, 0.4])]),
      actor("cria", "cria", [p(0, "quieto", [0, 0.48, -0.4], PI, { visible: false }), p(3, undefined, undefined, undefined, { visible: true }), p(4.5, "nadar", [0.25, 0.92, -0.1], 0, { pitch: -0.5 }), p(7, undefined, [0.32, 0.75, 0.5], 0, { pitch: 0 })], { mide: 0.3 }),
    ],
    momentos: momentos([[0, "Invierno, en aguas tropicales"], [3, "Nace la cría"], [4.5, "Sube a respirar"]]),
  },
  {
    id: "defensa", especie: "ballena", categoria: "defensa", tambien: ["crianza"], nombre: "Defiende a su cría de las orcas",
    describe: "Cuando un grupo de orcas acosa a una madre con su cría, la madre se pone entre ellas y la cría, la sube a su lomo o la arrima a su costado y da coletazos y golpes con las aletas largas; a veces acuden otras jorobadas a ayudar. Las orcas acaban yéndose.",
    fuente: real(`${W("Humpback_whale")}; Pitman et al. 2017, Mar Mamm Sci 33:7 (las jorobadas defienden a las crías de las orcas a coletazos)`), medio: "agua", superficie: 1.0, duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "nadar", [0, 0.55, 0], 0), p(3, "alerta", [0.2, 0.6, 0.3], 0.6), p(5, "coletazo", [0.3, 0.6, 0.4], 2.2), p(9, "coletazo", [0.1, 0.6, 0.5], -2.4), p(12, "nadar", [0, 0.55, 0.6], 0)]),
      actor("cria", "cria", [p(0, "nadar", [0.14, 0.75, 0.1], 0), p(3, undefined, [-0.12, 0.78, 0.15], 0), p(5, "alerta", [-0.2, 0.8, 0.2]), p(12, "nadar", [0.1, 0.76, 0.7], 0)], { mide: 0.3, mideFuente: real(`${NOAA("humpback-whale")}: 4–4,6 m al nacer`) }),
      actor("orca-1", "depredador", [p(0, "nadar", [2.2, 0.75, -0.5], -1.7), p(4, undefined, [0.9, 0.75, 0.3], -1.6), p(7, "alerta", [1.0, 0.75, 0.5]), p(10, "nadar", [2.6, 0.75, 1.2], 1.2), p(14, undefined, [3.6, 0.75, 2.0])], { especie: "orca" }),
      actor("orca-2", "depredador", [p(0, "nadar", [2.4, 0.8, 0.6], -1.9), p(4, undefined, [1.1, 0.8, 1.0], -2.2), p(7, "alerta"), p(10, "nadar", [2.8, 0.8, 1.8], 1.0), p(14, undefined, [3.8, 0.8, 2.6])], { especie: "orca" }),
    ],
    momentos: momentos([[0, "Un grupo de orcas se acerca a la cría"], [3, "La madre se pone entre ellas y su cría"], [5, "Coletazos"], [10, "Las orcas se van"]]),
  },
  {
    id: "salto", especie: "ballena", categoria: "social", nombre: "Salta y golpea con la cola",
    describe: "Saltan casi enteras fuera del agua y caen de lado (breaching), y golpean el agua con la cola o las aletas: son señales que se oyen a kilómetros.",
    fuente: real(W("Humpback_whale")), medio: "agua", superficie: 1.0, duracion: 12,
    reparto: [
      actor("ballena-1", "adulto", [p(0, "nadar", [0, 0.6, -1.2], 0), p(3, "saltar", [0, 0.8, -0.2]), p(6, "nadar", [0, 0.7, 0.6])]),
      actor("ballena-2", "grupo", [p(0, "nadar", [1.2, 0.8, 0.5], PI), p(4, "coletazo", [1.2, 0.75, 0.2]), p(9, "nadar", [1.2, 0.8, -0.4])], { mide: 0.95 }),
    ],
  },
  {
    id: "canto", especie: "ballena", categoria: "social", tambien: ["reproduccion"], nombre: "Cantan y compiten",
    describe: "Los machos cantan canciones largas (hasta 20 min, que se repiten horas); en los grupos competitivos varios machos persiguen a una hembra y se empujan y golpean para ponerse a su lado.",
    fuente: real(`${W("Humpback_whale")}: canto y grupos competitivos`), medio: "agua", superficie: 1.2, duracion: 14,
    reparto: [
      actor("hembra", "pareja", [p(0, "nadar", [0, 0.7, -1.5], 0), p(14, undefined, [0, 0.7, 2.5])], { mide: 1 }),
      ...grupo("macho", "rival", 3, (i) => [p(0, "nadar", [(i - 1) * 0.5, 0.6 + 0.15 * i, -2.6 - i * 0.3], 0), p(6, i === 1 ? "coletazo" : "nadar", [(i - 1) * 0.35, 0.65 + 0.1 * i, -0.4]), p(9, "nadar"), p(14, undefined, [(i - 1) * 0.3, 0.7, 1.2])], () => ({ mide: 0.9 })),
    ],
    momentos: momentos([[0, "Una hembra y sus pretendientes"], [6, "Se empujan y golpean"]]),
  },
  {
    id: "dormir", especie: "ballena", categoria: "sueno", nombre: "Descansa flotando",
    describe: "Descansa quieta en la superficie como un tronco (logging), respirando de vez en cuando.",
    fuente: real(`${W("Humpback_whale")}; ${W("Unihemispheric_slow-wave_sleep")}`), medio: "agua", superficie: 1.0, duracion: 10,
    reparto: [actor("ballena", "adulto", [p(0, "dormir", [0, 0.93, 0], 0.4)])],
  },
];

// ── Delfín mular (L = 2,8 m) ───────────────────────────────────────────────────────────────────────────────────────
const CRIA_DELFIN = { mide: 0.38, mideFuente: real(`${NOAA("common-bottlenose-dolphin")}: 0,8–1,4 m al nacer`) };
const DELFIN: Conducta[] = [
  {
    id: "parto", especie: "delfin", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Nace de cola",
    describe: "Tras 12 meses de gestación la cría nace de cola; la madre, a veces con otra hembra que ayuda, la empuja a la superficie para su primera respiración.",
    fuente: real(`${NOAA("common-bottlenose-dolphin")}; ${W("Common_bottlenose_dolphin")}`), medio: "agua", superficie: 1.0, duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "calma", [0, 0.5, 0], 0), p(1.5, "poner"), p(5, "nadar", [0, 0.7, 0.5])]),
      actor("cria", "cria", [p(0, "quieto", [0, 0.47, -0.55], PI, { visible: false }), p(3, undefined, undefined, undefined, { visible: true }), p(4.5, "nadar", [0.25, 0.95, -0.1], 0, { pitch: -0.6 }), p(7, undefined, [0.3, 0.8, 0.8], 0, { pitch: 0 })], CRIA_DELFIN),
      actor("tia", "grupo", [p(0, "alerta", [-0.8, 0.55, 0], 0.5), p(4, "nadar", [-0.3, 0.6, -0.1]), p(7, undefined, [-0.3, 0.7, 0.8])], { mide: 0.95, nombre: "otra hembra que ayuda" }),
    ],
    momentos: momentos([[0, "12 meses de gestación"], [3, "Nace de cola"], [4.5, "La empujan a respirar"]]),
  },
  {
    id: "estela", especie: "delfin", categoria: "crianza", nombre: "Nada en la estela",
    describe: "La cría nada pegada al costado de la madre (en «escalón»), llevada por el agua que arrastra la madre; mama a ratos durante 1–2 años y aprende a cazar con ella 3–6 años.",
    fuente: real(`${W("Common_bottlenose_dolphin")}; Noren 2008, Journal of Experimental Biology (natación en escalón)`), medio: "agua", superficie: 1.0, duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "nadar", [0, 0.6, -1.5], 0), p(12, undefined, [0, 0.6, 1.5])]),
      actor("cria", "cria", [p(0, "nadar", [0.22, 0.6, -1.4], 0), p(6, "mamar", [0.06, 0.5, -0.1]), p(8, "nadar", [0.22, 0.6, 0.4]), p(12, undefined, [0.22, 0.6, 1.6])], CRIA_DELFIN),
    ],
  },
  {
    id: "dormir", especie: "delfin", categoria: "sueno", nombre: "Duerme con medio cerebro",
    describe: "Duerme con un hemisferio cada vez: cierra el ojo contrario y sigue nadando despacio junto a los suyos, para respirar y vigilar. Madre y cría casi no duermen el primer mes.",
    fuente: real(`${W("Unihemispheric_slow-wave_sleep")}; Lyamin et al. 2005, Nature 435: 1177`), medio: "agua", superficie: 1.0, duracion: 12,
    reparto: grupo("delfin", "grupo", 3, (i) => [p(0, "dormir", [(i - 1) * 0.45, 0.85, -1], 0), p(12, undefined, [(i - 1) * 0.45, 0.85, 0.3])]),
  },
  {
    id: "anillo-barro", especie: "delfin", categoria: "caza", tambien: ["social", "alimentacion"], nombre: "Anillo de barro",
    describe: "En aguas someras de Florida, un delfín nada en círculo batiendo el fondo con la cola: levanta un anillo de barro que encierra a los peces; al saltar para escapar, los otros los atrapan en el aire.",
    fuente: real("Torres y Read 2009, Marine Mammal Science 25: 797–815 («mud-ring feeding»)"), medio: "agua", superficie: 0.7, duracion: 12,
    reparto: [
      actor("batidor", "adulto", [0, 1.5, 3, 4.5, 6, 7.5].map((t, k) => p(t, k === 0 ? "coletazo" : undefined, [1.1 * Math.sin(k * 1.2), 0.2, 1.1 * Math.cos(k * 1.2)], k * 1.2 + PI / 2)).concat([p(8, "nadar")])),
      ...grupo("delfin", "grupo", 2, (i) => [p(0, "alerta", [(i ? 1 : -1) * 0.5, 0.45, 2.0], PI), p(7.5, "comer", [(i ? 1 : -1) * 0.35, 0.65, 1.3], PI, { pitch: -0.6 }), p(10, "nadar", [(i ? 1 : -1) * 0.4, 0.5, 1.6], PI, { pitch: 0 })]),
      cosa("barro", "otra-especie", "barro", 2.3, [p(0, "quieto", [0, 0, 0], 0, { visible: false, escala: 0.6 }), p(1.5, "latir", undefined, undefined, { visible: true }), p(6, undefined, undefined, undefined, { escala: 1 }), p(10, undefined, undefined, undefined, { visible: false })], { nombre: "anillo de barro" }),
      cosa("peces", "presa", "banco-peces", 0.5, [p(0, "nadar", [0, 0.25, 0]), p(7, undefined, [0, 0.6, 1.0]), p(8, undefined, [0, 0.75, 1.3], 0, { visible: false })], { nombre: "mújoles" }),
    ],
    momentos: momentos([[0, "Uno bate el fondo con la cola en círculo"], [6, "El anillo de barro encierra a los peces"], [7.5, "Saltan… y los otros los atrapan"]]),
  },
  {
    id: "juego", especie: "delfin", categoria: "social", nombre: "Juegan y se rozan",
    describe: "Viven en grupos de unos 10–15 que cambian; se rozan con las aletas, nadan sincronizados y saltan juntos: mantienen la amistad, sobre todo entre machos aliados.",
    fuente: real(W("Common_bottlenose_dolphin")), medio: "agua", superficie: 1.0, duracion: 12,
    reparto: [
      actor("delfin-1", "adulto", [p(0, "nadar", [0.2, 0.6, -1.5], 0), p(4, "saltar", [0.2, 0.9, -0.2]), p(7, "nadar", [0.2, 0.6, 1.0])]),
      actor("delfin-2", "grupo", [p(0, "nadar", [-0.2, 0.6, -1.5], 0), p(4, "saltar", [-0.2, 0.9, -0.2]), p(7, "nadar", [-0.2, 0.6, 1.0])]),
      actor("delfin-3", "grupo", [p(0, "calma", [0.9, 0.5, 0.5], -1), p(8, "nadar", [0.4, 0.55, 1.2], 0, { roll: 0.8 })]),
    ],
  },
];

// ── Petrel níveo (L = 0,35 m) ──────────────────────────────────────────────────────────────────────────────────────
const PETREL: Conducta[] = [
  {
    id: "nido", especie: "petrel-niveo", categoria: "nido", tambien: ["social"], nombre: "Nido en una grieta",
    describe: "Anida en colonias en acantilados: en una grieta honda de la roca, bajo un saliente, raspa un hueco y lo forra de piedrecitas. La pareja se acicala junto al nido.",
    fuente: real(AAD_PETREL), medio: "roca", duracion: 12,
    reparto: [
      actor("hembra", "pareja", [p(0, "andar", [0.6, 0, 1.2], PI), p(3, "excavar", [0, 0, 0.1], PI), p(7, "incubar", [0, 0, 0.1], 0.4)]),
      actor("macho", "pareja", [p(0, "volar", [-2, 1.5, 2], 2), p(3, "andar", [-0.5, 0, 0.9], 2.6), p(6, "acicalar", [-0.35, 0, 0.55], 2.4)]),
      cosa("grieta", "nido", "cueva", 1.4, fijo([0, 0, -0.2])),
      cosa("nido", "nido", "nido-piedras", 0.6, [p(0, "quieto", [0, 0, 0.1], 0, { escala: 0.4 }), p(6, undefined, undefined, undefined, { escala: 1 })]),
    ],
    momentos: momentos([[0, "Una grieta bajo un saliente"], [3, "Raspa el hueco y lo forra de piedras"], [6, "La pareja se acicala"]]),
  },
  {
    id: "incubar", especie: "petrel-niveo", categoria: "reproduccion", nombre: "Pone e incuba un huevo",
    describe: "Pone un solo huevo blanco entre finales de noviembre y mediados de diciembre; los dos padres lo incuban por turnos durante 41–49 días.",
    fuente: real(`${AAD_PETREL}; ${W("Snow_petrel")}: incuban los dos padres`), medio: "roca", duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "poner", [0, 0, 0], 0), p(3, "incubar"), p(8, "andar", [0.3, 0, 0.8], 0.5), p(10, "volar", [1.5, 1.4, 2.5])]),
      actor("padre", "padre", [p(0, "volar", [-2.5, 1.6, 2.5], 2.2), p(6, "andar", [-0.5, 0, 0.6], 2.6), p(9, "incubar", [0, 0, 0], 0)]),
      cosa("huevo", "huevo", "huevo", 0.15, [p(0, "quieto", [0, 0.02, -0.05], 0, { visible: false }), p(2, undefined, undefined, undefined, { visible: true })]),
      cosa("grieta", "nido", "cueva", 1.4, fijo([0, 0, -0.3])),
      cosa("nido", "nido", "nido-piedras", 0.6, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Diciembre: un solo huevo"], [3, "Lo incuba 41–49 días…"], [8, "…por turnos con su pareja"]]),
  },
  {
    id: "eclosion", especie: "petrel-niveo", categoria: "nacimiento", tambien: ["crianza"], nombre: "Nace el pollo",
    describe: "El pollo rompe el huevo y sale cubierto de plumón; los padres lo empollan unos 8 días y luego se queda solo en el nido unas 7 semanas más mientras ellos pescan.",
    fuente: real(AAD_PETREL), medio: "roca", duracion: 12,
    reparto: [
      cosa("huevo", "huevo", "huevo", 0.15, [p(0, "latir", [0, 0.02, 0.15]), p(3, "abrir"), p(5, undefined, undefined, undefined, { visible: false })]),
      actor("pollo", "cria", [p(0, "quieto", [0, 0, 0.15], 0, { visible: false, escala: 0.8 }), p(4, "calma", undefined, undefined, { visible: true }), p(7, "alerta", undefined, undefined, { escala: 1 })], { mide: 0.35, nombre: "pollo con plumón" }),
      actor("madre", "madre", [p(0, "alerta", [0.35, 0, -0.2], -0.8), p(8, "incubar", [0, 0, 0.1], 0)]),
      cosa("grieta", "nido", "cueva", 1.4, fijo([0, 0, -0.3])),
      cosa("nido", "nido", "nido-piedras", 0.6, fijo([0, 0, 0.1])),
    ],
  },
  {
    id: "alimentar", especie: "petrel-niveo", categoria: "crianza", tambien: ["alimentacion"], nombre: "Ceba al pollo",
    describe: "Vuelve del mar y regurgita al pollo una papilla de peces, kril y el aceite de su estómago, muy nutritivo.",
    fuente: real(`${W("Procellariiformes")}: el aceite del estómago alimenta a los pollos; ${AAD_PETREL}`), medio: "roca", duracion: 10,
    reparto: [
      actor("padre", "padre", [p(0, "volar", [-2, 1.5, 2], 2.4), p(3, "andar", [-0.3, 0, 0.5], 2.6), p(5, "comer", [-0.15, 0, 0.35], 2.4)]),
      actor("pollo", "cria", [p(0, "calma", [0, 0, 0.1], -0.6), p(4, "mamar")], { mide: 0.7, nombre: "pollo de 4 semanas" }),
      cosa("grieta", "nido", "cueva", 1.4, fijo([0, 0, -0.3])),
      cosa("nido", "nido", "nido-piedras", 0.6, fijo([0, 0, 0.1])),
    ],
  },
  {
    id: "aceite", especie: "petrel-niveo", categoria: "defensa", nombre: "Escupe aceite al págalo",
    describe: "Los págalos les roban huevos y pollos; el petrel les escupe a chorro el aceite del estómago, que apelmaza las plumas del atacante. Hasta los pollos lo hacen.",
    fuente: real(`${W("Snow_petrel")}; ${W("Procellariiformes")}: aceite estomacal como defensa`), medio: "roca", duracion: 10,
    reparto: [
      actor("petrel", "adulto", [p(0, "incubar", [0, 0, 0], 0.6), p(3, "escupir", [0, 0, 0], 0.7), p(7, "alerta")]),
      cosa("pagalo", "depredador", "pagalo", 1.5, [p(0, "nadar", [2.5, 1.5, 3.5], -2.4), p(3, undefined, [1.1, 0.4, 1.4], -2.4), p(5, undefined, [2.8, 1.6, 3.6], 0.7)], { nombre: "págalo antártico (forma propia: alas de dos tramos con la mancha blanca)", mideFuente: real(`${W("South_polar_skua")}: 50–55 cm`) }),
      cosa("chorro", "otra-especie", "aceite", 0.6, [p(0, "quieto", [0.45, 0.15, 0.55], 0.7, { visible: false }), p(3.3, "latir", undefined, undefined, { visible: true }), p(5, undefined, undefined, undefined, { visible: false })]),
      cosa("nido", "nido", "nido-piedras", 0.6, fijo([0, 0, 0])),
    ],
  },
  {
    id: "pescar", especie: "petrel-niveo", categoria: "alimentacion", tambien: ["caza"], nombre: "Pesca entre los témpanos",
    describe: "Vuela bajo sobre el mar helado y se posa o picotea en la superficie, entre los témpanos, para atrapar kril, peces y calamares pequeños.",
    fuente: real(`${AAD_PETREL}; ${W("Snow_petrel")}`), medio: "agua", superficie: 0.5, duracion: 12,
    reparto: [
      actor("petrel", "adulto", [p(0, "volar", [-3, 1.6, -2], 0.9), p(4, undefined, [-0.4, 0.75, 0], 1.2), p(5, "comer", [0, 0.55, 0], 1.4), p(8, "volar", [2, 1.5, 1.5], 1)]),
      cosa("kril", "presa", "kril", 0.6, [p(0, "nadar", [0.1, 0.4, 0]), p(6, undefined, undefined, undefined, { escala: 0.5 })]),
      cosa("tempano-1", "otra-especie", "tempano", 2.5, fijo([-2, 0.5, 1.5])),
      cosa("tempano-2", "otra-especie", "tempano", 1.8, fijo([1.8, 0.5, -1.4])),
    ],
  },
];

// ── Pulpo común (L = 0,25 m, el manto) ─────────────────────────────────────────────────────────────────────────────
const PULPO: Conducta[] = [
  {
    id: "cuidar-huevos", especie: "pulpo", categoria: "crianza", tambien: ["nido"], nombre: "Cuida sus huevos",
    describe: "La hembra cuelga del techo de su cueva cientos de miles de huevos en racimos y los cuida semanas sin salir ni comer: los limpia con las puntas de los brazos y les sopla agua con el sifón. Muere poco después de la eclosión.",
    fuente: real(`${W("Octopus")}; Wang et al. 2018, Journal of Experimental Biology (la glándula óptica y el fin de la madre); JSTOR Daily, «The last vigil of the octopus parent», https://daily.jstor.org/the-last-vigil-of-the-octopus-parent`), medio: "roca", superficie: 7.5, duracion: 14,
    reparto: [
      actor("madre", "madre", [p(0, "incubar", [0, 0.2, -0.2], 0), p(10, "dormir")]),
      cosa("cueva", "nido", "cueva", 7, fijo([0, 0, -0.5])),
      ...[-0.5, 0, 0.5].map((x, i) => cosa(`huevos-${i + 1}`, "huevo", "racimo-huevos", 1.3, [p(0, "ondear", [x, 4.0, 0.2 + (i % 2) * 0.3])])),
    ],
    momentos: momentos([[0, "Cuelga los racimos del techo de la cueva"], [3, "Los limpia y les sopla agua"], [10, "Semanas sin comer"]]),
  },
  {
    id: "eclosion", especie: "pulpo", categoria: "nacimiento", nombre: "Nacen las paralarvas",
    describe: "Al mes (a 19 °C) los huevos se abren y salen paralarvas de unos 2 mm de manto que suben al plancton a chorro; la madre las ayuda a salir soplando.",
    fuente: real(`${W("Octopus")}; pulpo.ts (Deryckere et al. 2020, estadios del embrión)`), medio: "roca", superficie: 7.5, duracion: 12,
    reparto: [
      actor("madre", "madre", [p(0, "incubar", [0, 0.2, -0.2], 0)]),
      cosa("huevos", "huevo", "racimo-huevos", 1.3, [p(0, "ondear", [0, 4.0, 0.4]), p(3, "abrir")]),
      ...grupo("paralarva", "cria", 5, (i) => [p(0, "quieto", [0.1 * (i - 2), 3.0, 0.5], 0, { visible: false }), p(3 + i * 0.5, "nadar", undefined, undefined, { visible: true }), p(10, undefined, [0.8 * (i - 2), 6.6, 2.5 + 0.3 * i])], () => ({ mide: 0.04, nombre: "paralarva (×5 para verse: real 2 mm)" })),
      cosa("cueva", "nido", "cueva", 7, fijo([0, 0, -0.5])),
    ],
  },
  {
    id: "caza", especie: "pulpo", categoria: "caza", tambien: ["alimentacion"], nombre: "Atrapa un cangrejo",
    describe: "Se acerca despacio, salta sobre el cangrejo, lo envuelve con la membrana de los brazos, lo muerde con el pico y le inyecta saliva venenosa; luego lo come en su guarida.",
    fuente: real(`${W("Octopus")}: caza de crustáceos, pico y saliva venenosa`), medio: "roca", superficie: 7.5, duracion: 12,
    reparto: [
      actor("pulpo", "adulto", [p(0, "andar", [0, 0, -1.6], 0), p(4, "alerta", [0, 0, -0.6]), p(5, "nadar", [0, 0.4, 0]), p(6, "comer", [0, 0, 0.1])]),
      cosa("cangrejo", "presa", "cangrejo", 0.5, [p(0, "nadar", [0.2, 0, 0.4], 1.5), p(5, "quieto", [0, 0, 0.3])]),
    ],
    momentos: momentos([[0, "Se acerca despacio"], [5, "Salta y lo envuelve"], [6, "Lo muerde con el pico"]]),
  },
  {
    id: "tinta", especie: "pulpo", categoria: "defensa", nombre: "Tinta y huida",
    describe: "Ante un depredador cambia de color, suelta una nube de tinta que lo confunde y huye a chorro, con los brazos detrás.",
    fuente: real(`${W("Octopus")}: tinta, cambio de color y huida a chorro`), medio: "roca", superficie: 7.5, duracion: 10,
    reparto: [
      actor("pulpo", "adulto", [p(0, "alerta", [0, 0.3, 0], 0), p(3, "amenaza", [0, 0.6, -0.4], 0), p(5, undefined, [0, 1.2, -3])]),
      cosa("morena", "depredador", "morena", 4, [p(0, "nadar", [2.5, 0.5, 3], -2.5), p(3, "quieto", [0.8, 0.4, 1]), p(6, "nadar", [0.5, 0.6, 0.2], PI)], { nombre: "morena mediterránea (forma propia: anguila con su aleta dorsal y la boca abierta)", mideFuente: real(`${W("Mediterranean_moray")}: hasta 1,5 m; aquí 1 m`) }),
      cosa("tinta", "otra-especie", "tinta", 1.6, [p(0, "quieto", [0, 0.5, 0], 0, { visible: false }), p(3, "latir", undefined, undefined, { visible: true, escala: 0.4 }), p(5, undefined, undefined, undefined, { escala: 1.3 }), p(9, undefined, undefined, undefined, { visible: false })]),
    ],
  },
  {
    id: "guarida", especie: "pulpo", categoria: "nido", nombre: "Tapa su guarida",
    describe: "Vive en una guarida entre rocas; acarrea piedras y conchas con los brazos y la membrana para cerrar la entrada, y deja fuera los restos de lo que come.",
    fuente: real(`${W("Octopus")}; Mather 1994, Journal of Zoology 233: 359 (guaridas y su entrada)`), medio: "roca", superficie: 7.5, duracion: 12,
    reparto: [
      actor("pulpo", "adulto", [p(0, "andar", [3, 0, 3], -2.4), p(4, "excavar", [0.8, 0, 2.2], PI), p(7, "andar", [0, 0, 0]), p(9, "dormir", [0, 0, -0.3])]),
      cosa("cueva", "nido", "cueva", 7, fijo([0, 0, -0.5])),
      cosa("piedra", "nido", "nido-piedras", 1.6, [p(0, "quieto", [2.8, 0, 3.4], 0, { escala: 0.4 }), p(4, undefined, [1.0, 0, 2.6], 0, { escala: 0.6 }), p(7, undefined, [0.4, 0, 2.2], 0, { escala: 1 })]),
    ],
  },
  {
    id: "dormir", especie: "pulpo", categoria: "sueno", nombre: "Duerme y sueña",
    describe: "Duerme en su guarida, pálido y quieto, con las pupilas cerradas; cada hora tiene un sueño activo de un minuto en el que cambia de color y mueve los ojos y los brazos.",
    fuente: real("Medeiros et al. 2021, iScience 24: 102223; Pophale et al. 2023, Nature 619: 129 (el sueño activo del pulpo)"), medio: "roca", superficie: 7.5, duracion: 12,
    reparto: [actor("pulpo", "adulto", [p(0, "dormir", [0, 0, -0.2], 0), p(7, "acicalar"), p(9, "dormir")]), cosa("cueva", "nido", "cueva", 7, fijo([0, 0, -0.5]))],
    momentos: momentos([[0, "Sueño tranquilo, pálido"], [7, "Sueño activo: cambia de color"]]),
  },
  {
    id: "aparearse", especie: "pulpo", categoria: "reproduccion", tambien: ["social"], nombre: "Se aparean a distancia",
    describe: "El macho estira hacia la hembra su tercer brazo derecho (el hectocótilo), que lleva el paquete de esperma, y lo deja dentro del manto de ella; a menudo a un brazo de distancia, por si acaso.",
    fuente: real(`${W("Hectocotylus")}; ${W("Octopus")}`), medio: "roca", superficie: 7.5, duracion: 12,
    reparto: [
      actor("hembra", "pareja", [p(0, "calma", [0, 0, 0], 0.6)]),
      actor("macho", "adulto", [p(0, "andar", [5, 0, 3.5], -2.2), p(4, "acicalar", [3.4, 0, 2.3], -2.2)], { mide: 0.9 }),
    ],
  },
];

export const CONDUCTAS_S1: readonly Conducta[] = [...OSO, ...FOCA, ...ORCA, ...BALLENA, ...DELFIN, ...PETREL, ...PULPO];
