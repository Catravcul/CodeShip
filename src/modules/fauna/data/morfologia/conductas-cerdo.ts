import { actor, cosa, fijo, grupo, momentos, p, type Conducta } from "./conductas";
import { real } from "./tipos";

/**
 * LAS CONDUCTAS DEL CERDO Y DE LAS GALLINAS (T63, D67; reglas.md §1.8: su catálogo propio obligatorio). Medidas en largos
 * del adulto de la especie (`cerdo.ts`): cerdo 1,6 m, gallina 0,45 m. Cada una con su fuente.
 */
const W = (pg: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${pg}`;
const PI = Math.PI;
const JENSEN = "Jensen 1986, «Observations on the maternal behaviour of free-ranging domestic pigs», Applied Animal Behaviour Science 16: 131–142";
const FRASER = "Fraser 1980, «A review of the behavioural mechanism of milk ejection of the domestic pig», Applied Animal Ethology 6: 247–255";
const HELD = "Held, Mendl, Devereux y Byrne 2000, «Social tactics of pigs in a competitive foraging task: the ‘informed forager’ paradigm», Animal Behaviour 59: 569–576";
const BROOM = "Broom, Sena y Moynihan 2009, «Pigs learn what a mirror image represents and use it to obtain information», Animal Behaviour 78: 1037–1041";
const BRACKE = "Bracke 2011, «Review of wallowing in pigs», Applied Animal Behaviour Science 132: 1–13";
const SCHJ = "Schjelderup-Ebbe 1922, «Beiträge zur Sozialpsychologie des Haushuhns», Zeitschrift für Psychologie 88: 225–252 (el orden de picoteo)";
const EVANS = "Evans, Evans y Marler 1993, «On the meaning of alarm calls: functional reference in an avian vocal system», Animal Behaviour 46: 23–38";
const NICOL = "Nicol 2015, «The Behavioural Biology of Chickens», CABI (llamada de comida de la clueca, «tidbitting»)";
const OLSSON = "Olsson y Keeling 2005, «Why in earth? Dustbathing behaviour in jungle and domestic fowl reviewed from a Tinbergian and animal welfare perspective», Applied Animal Behaviour Science 93: 259–282";

// ── Cerdo (L = 1,6 m; la cerda ~0,95 L) ────────────────────────────────────────────────────────────────────────────
const CERDA = { mide: 0.95 };
const LECHON = { mide: 0.18, nombre: "lechón recién nacido", mideFuente: real(`${W("Domestic_pig")}: nacen con ~1,1–1,5 kg, de unos 25–30 cm`) };
const CERDO: Conducta[] = [
  {
    id: "nido", especie: "cerdo", categoria: "nido", nombre: "La cerda hace su nido antes de parir",
    describe: "Uno o dos días antes del parto deja el grupo, busca un sitio al abrigo, escarba un hoyo con el hocico y las patas y lo forra con hierba, ramas y hojas que acarrea con la boca, aunque haya pasado su vida en una granja.",
    fuente: real(`${JENSEN}; ${W("Domestic_pig")}`), medio: "hojarasca", duracion: 14,
    reparto: [
      actor("cerda", "madre", [p(0, "andar", [1.5, 0, 1.4], -2.3), p(3, "excavar", [0.2, 0, 0.3], PI), p(7, "andar", [-1.2, 0, 0.8], -1), p(9, "comer", [-1.3, 0, 0.9]), p(10.5, "andar", [0.1, 0, 0.3], 2.2), p(12.5, "tumbado", [0, 0, 0], 0)], CERDA),
      cosa("nido", "nido", "nido-palos", 1.4, [p(0, "quieto", [0, 0, 0], 0, { escala: 0.4 }), p(7, undefined, undefined, undefined, { escala: 0.7 }), p(12, undefined, undefined, undefined, { escala: 1 })], { nombre: "el nido de hierba y ramas" }),
      cosa("ramas", "planta", "hierba", 0.5, fijo([-1.3, 0, 1.2])),
    ],
    momentos: momentos([[0, "Deja el grupo y busca un sitio"], [3, "Escarba el hoyo"], [7, "Acarrea hierba y ramas"], [12.5, "Se tumba en su nido"]]),
  },
  {
    id: "parto", especie: "cerdo", categoria: "reproduccion", tambien: ["nacimiento"], nombre: "Pare una camada",
    describe: "Tras unos 114 días de gestación pare tumbada de lado de 6 a 12 lechones, uno cada cuarto de hora más o menos; cada uno se pone en pie en minutos y busca solo una teta.",
    fuente: real(`${W("Domestic_pig")}: gestación de ~114 días, camadas de 6–12; ${JENSEN}`), medio: "hojarasca", duracion: 14,
    reparto: [
      actor("cerda", "madre", [p(0, "tumbado", [0, 0, 0], PI / 2, { roll: 1.3 })], CERDA),
      ...grupo("lechon", "cria", 4, (i) => [p(0, "quieto", [-0.1, 0, -0.35], PI / 2, { visible: false }), p(2 + i * 2.5, "tumbado", undefined, undefined, { visible: true }), p(3.5 + i * 2.5, "andar", [-0.25, 0, -0.1 + i * 0.12], 0), p(5 + i * 2.5, "mamar", [-0.2, 0, -0.05 + i * 0.12], -PI / 2)], () => LECHON),
      cosa("nido", "nido", "nido-palos", 1.4, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Tumbada en su nido"], [2, "Nace el primero"], [3.5, "En pie en minutos"], [5, "Busca una teta"]]),
  },
  {
    id: "amamantar", especie: "cerdo", categoria: "crianza", nombre: "Amamanta con gruñidos",
    describe: "Cada 40–60 minutos llama a mamar con gruñidos cada vez más rápidos; los lechones masajean las tetas con el hocico y la leche sale solo unos 20 segundos. Cada lechón mama siempre de la misma teta: el orden de tetas.",
    fuente: real(FRASER), medio: "hojarasca", duracion: 12,
    reparto: [
      actor("cerda", "madre", [p(0, "calma", [0, 0, 0], PI / 2), p(2, "tumbado", undefined, undefined, { roll: 1.3 })], CERDA),
      ...grupo("lechon", "cria", 5, (i) => [p(0, "andar", [-0.9 + i * 0.1, 0, 0.9 - i * 0.3], PI), p(3, "mamar", [-0.22, 0, 0.25 - i * 0.12], -PI / 2)], () => ({ ...LECHON, mide: 0.24, nombre: "lechón de dos semanas" })),
    ],
    momentos: momentos([[0, "Gruñe: hora de mamar"], [3, "Cada uno a su teta"], [7, "La leche, 20 segundos"]]),
  },
  {
    id: "hozar", especie: "cerdo", categoria: "alimentacion", nombre: "Hoza buscando bellotas",
    describe: "Con el disco del hocico, fuerte y sensible, remueve la tierra y la hojarasca buscando raíces, tubérculos, lombrices y, en otoño bajo las encinas y los robles, bellotas: la montanera.",
    fuente: real(`${W("Rooting_(animal_behavior)")}; ${W("Montanera")}`), medio: "hojarasca", duracion: 10,
    reparto: [
      actor("cerdo", "adulto", [p(0, "andar", [0, 0, 1], PI), p(2.5, "excavar", [0, 0, 0.35]), p(6, "comer")]),
      cosa("bellotas", "planta", "fruta", 0.25, [p(0, "quieto", [0, 0, -0.05], 0, { visible: false }), p(4, undefined, undefined, undefined, { visible: true }), p(7, undefined, undefined, undefined, { visible: false })], { nombre: "bellotas", color: 0x7a5a2a }),
      cosa("arbol", "planta", "arbol", 3, fijo([1.6, 0, -1.4]), { nombre: "una encina" }),
    ],
    momentos: momentos([[0, "Bajo las encinas"], [2.5, "Hoza la hojarasca"], [6, "Come las bellotas"]]),
  },
  {
    id: "seguir-al-que-sabe", especie: "cerdo", categoria: "social", nombre: "Sigue al que sabe dónde hay comida",
    describe: "En el experimento del «buscador informado», un cerdo que sabe dónde está la comida es seguido por otro más fuerte que se la quita; el informado aprende a esperar a que el otro se vaya o a ir por otro camino: tácticas sociales que se creían de primates.",
    fuente: real(HELD), medio: "tierra", duracion: 12,
    reparto: [
      actor("informado", "adulto", [p(0, "andar", [0, 0, -1], 0), p(3, "alerta", [0, 0, -0.4]), p(6, "andar", [1.2, 0, 0.6], 0.6), p(9, "comer", [1.3, 0, 1])]),
      actor("otro", "rival", [p(0, "andar", [-0.6, 0, -1.8], 0.2), p(3, "alerta", [-0.5, 0, -0.9]), p(6, "andar", [-1, 0, 0.8], -0.2), p(9, "comer", [-1.1, 0, 1.1])], { mide: 1.05 }),
      cosa("comida", "presa", "fruta", 0.25, fijo([1.3, 0, 1.3]), { nombre: "la comida escondida" }),
    ],
    momentos: momentos([[0, "El informado sabe dónde está"], [3, "El otro lo sigue"], [6, "Se separan: cambia de camino"], [9, "Llega primero"]]),
  },
  {
    id: "espejo", especie: "cerdo", categoria: "alimentacion", tambien: ["social"], nombre: "Usa un espejo para encontrar comida",
    describe: "Tras cinco horas con un espejo, siete de ocho cerdos encontraron en unos segundos un cuenco de comida que solo se veía reflejado, yendo detrás del espejo hacia el sitio real: entienden lo que el espejo representa.",
    fuente: real(BROOM), medio: "tierra", duracion: 12,
    reparto: [
      actor("cerdo", "adulto", [p(0, "alerta", [0, 0, 0], 0), p(3, "andar", [0, 0, 0.3], 0), p(5, "andar", [-0.8, 0, 0.4], -1.6), p(8, "comer", [-1.4, 0, -0.2], -2.6)]),
      cosa("espejo", "nido", "piedra", 0.6, fijo([0, 0, 1]), { nombre: "el espejo", color: 0xc8d4dc }),
      cosa("cuenco", "planta", "fruta", 0.2, fijo([-1.4, 0, -0.5]), { nombre: "el cuenco detrás del muro" }),
    ],
    momentos: momentos([[0, "Ve el cuenco en el espejo"], [5, "Se da la vuelta"], [8, "Lo encuentra en su sitio real"]]),
  },
  {
    id: "barro", especie: "cerdo", categoria: "nido", tambien: ["sueno"], nombre: "Se revuelca en el barro",
    describe: "Casi sin sudor útil, en días de calor busca un revolcadero: se tumba y se revuelca en el barro, que al secarse lo refresca y le protege la piel del sol y de los parásitos; luego descansa.",
    fuente: real(BRACKE), medio: "tierra", duracion: 12,
    reparto: [
      actor("cerdo", "adulto", [p(0, "andar", [0, 0, 1.2], PI), p(3, "tumbado", [0, 0, 0], PI, { roll: 1.4 }), p(5, undefined, undefined, undefined, { roll: -0.3 }), p(7, undefined, undefined, undefined, { roll: 1.4 }), p(9, "dormir", undefined, undefined, { roll: 0.2 })]),
      cosa("revolcadero", "nido", "barro", 1.4, fijo([0, 0, 0])),
    ],
    momentos: momentos([[0, "Hace calor"], [3, "Se revuelca"], [9, "Descansa cubierto de barro"]]),
  },
  {
    id: "defender-lechones", especie: "cerdo", categoria: "defensa", nombre: "La cerda defiende a sus lechones",
    describe: "Si un lechón chilla, la cerda se levanta de golpe, da ladridos de alarma y carga contra lo que lo amenaza; los lechones se esconden detrás de ella o en el nido.",
    fuente: real(`${JENSEN}; ${W("Domestic_pig")}`), medio: "hojarasca", duracion: 10,
    reparto: [
      actor("cerda", "madre", [p(0, "calma", [0, 0, 0], 0), p(2, "alerta"), p(3.5, "embestir", [0, 0, 0.9]), p(7, "alerta", [0, 0, 0.6])], CERDA),
      ...grupo("lechon", "cria", 3, (i) => [p(0, "andar", [0.3 * (i - 1), 0, 1.1], 0), p(2, "correr", [0.25 * (i - 1), 0, -0.6], PI)], () => ({ ...LECHON, mide: 0.24 })),
      actor("zorro", "depredador", [p(0, "andar", [1.6, 0, 2.6], -2.5), p(3.5, "alerta", [0.8, 0, 2]), p(5.5, "correr", [2.4, 0, 3.6], 0.6)], { especie: "zorro-artico" }),
    ],
    momentos: momentos([[0, "Un lechón chilla"], [2, "Ladrido de alarma"], [3.5, "Carga contra el zorro"], [7, "Los lechones, a salvo"]]),
  },
];

// ── Gallina (L = 0,45 m) ───────────────────────────────────────────────────────────────────────────────────────────
const POLLITO = { mide: 0.25, nombre: "pollito", mideFuente: real(`${W("Chicken")}: el pollito sale del huevo a los 21 días, ya con plumón y andando`) };
const GALLINA: Conducta[] = [
  {
    id: "escarbar", especie: "gallina", categoria: "alimentacion", nombre: "Escarba y picotea",
    describe: "Pasa buena parte del día buscando comida: escarba el suelo hacia atrás con una pata y luego con la otra, da un paso atrás y picotea semillas, brotes, lombrices e insectos.",
    fuente: real(`${W("Chicken")}; ${NICOL}`), medio: "hojarasca", duracion: 10,
    reparto: [
      actor("gallina", "adulto", [p(0, "andar", [0, 0, 1], PI), p(2, "excavar", [0, 0, 0.2]), p(5, "comer"), p(7, "excavar"), p(9, "comer")]),
      cosa("bichos", "presa", "pulgones", 0.15, fijo([0, 0, 0]), { nombre: "insectos y lombrices" }),
    ],
    momentos: momentos([[0, "Busca comida"], [2, "Escarba hacia atrás"], [5, "Picotea"]]),
  },
  {
    id: "orden-picoteo", especie: "gallina", categoria: "social", nombre: "El orden de picoteo",
    describe: "En cada grupo hay un orden estable: cada gallina sabe a quién picotea y quién la picotea, y lo recuerda; una vez fijado, casi no hay peleas, y la de arriba come primero.",
    fuente: real(SCHJ), medio: "tierra", duracion: 12,
    reparto: [
      actor("primera", "adulto", [p(0, "andar", [0, 0, -1.2], 0), p(3, "amenaza", [0, 0, -0.3]), p(5, "comer", [0, 0, 0])]),
      actor("segunda", "rival", [p(0, "comer", [0.1, 0, 0.3], PI), p(3, "alerta"), p(4, "andar", [1.2, 0, 1.2], 0.8), p(7, "calma")]),
      actor("tercera", "grupo", [p(0, "comer", [-1, 0, 0.8], 2)]),
      cosa("grano", "planta", "fruta", 0.2, fijo([0, 0, 0.2]), { nombre: "grano", color: 0xd8b860 }),
    ],
    momentos: momentos([[0, "Llega la de arriba"], [3, "Un picotazo de aviso"], [4, "La otra cede el sitio"]]),
  },
  {
    id: "dormir-rama", especie: "gallina", categoria: "sueno", nombre: "Duerme en una rama",
    describe: "Al atardecer sube volando a una rama o una percha alta, como su antepasado el gallo bankiva en los árboles de la selva, y duerme allí, juntas, lejos de los depredadores de suelo.",
    fuente: real(`${W("Red_junglefowl")}; ${W("Chicken")}`), medio: "tronco", duracion: 12,
    reparto: [
      actor("gallina", "adulto", [p(0, "andar", [0, 0, 1], PI), p(3, "volar", [0, 1, 0.3]), p(5, "calma", [0, 2.2, 0]), p(7, "dormir")]),
      actor("otra", "grupo", [p(0, "dormir", [0.5, 2.2, 0], 0)]),
      cosa("rama", "nido", "arbol", 3, fijo([0, 0, -0.4]), { nombre: "el árbol donde duermen" }),
    ],
    momentos: momentos([[0, "Atardece"], [3, "Sube volando a la rama"], [7, "Duerme en alto"]]),
  },
  {
    id: "poner", especie: "gallina", categoria: "reproduccion", tambien: ["nido"], nombre: "Busca nido y pone un huevo",
    describe: "Una hora antes de poner busca un sitio escondido, se acomoda dando vueltas y arrastrando hierba hacia sí, y pone; luego cacarea. Una gallina de puesta pone casi un huevo al día.",
    fuente: real(`${W("Chicken")}; ${NICOL}`), medio: "hojarasca", duracion: 12,
    reparto: [
      actor("gallina", "adulto", [p(0, "andar", [0.8, 0, 1], -2.4), p(3, "incubar", [0, 0, 0]), p(7, "poner"), p(9, "alerta", [0.4, 0, 0.5])]),
      cosa("nido", "nido", "nido-hierba", 0.7, fijo([0, 0, 0])),
      cosa("huevo", "huevo", "huevo", 0.13, [p(0, "quieto", [0, 0.02, 0], 0, { visible: false }), p(8, undefined, undefined, undefined, { visible: true })]),
    ],
    momentos: momentos([[0, "Busca un sitio escondido"], [3, "Se acomoda"], [7, "Pone"], [9, "Cacarea"]]),
  },
  {
    id: "clueca", especie: "gallina", categoria: "crianza", tambien: ["nacimiento"], nombre: "La clueca y sus pollitos",
    describe: "La clueca incuba 21 días; los pollitos nacen con plumón y la siguen enseguida. Les enseña qué comer: cuando encuentra algo bueno lo levanta y lo suelta llamándolos con un cloqueo rápido.",
    fuente: real(`${W("Chicken")}; ${NICOL}`), medio: "hojarasca", duracion: 12,
    reparto: [
      actor("clueca", "madre", [p(0, "andar", [0, 0, 0.8], PI), p(3, "excavar", [0, 0, 0]), p(5, "comer"), p(9, "calma")]),
      ...grupo("pollito", "cria", 4, (i) => [p(0, "andar", [-0.4 + i * 0.25, 0, 1.3], PI), p(5, "comer", [-0.3 + i * 0.2, 0, -0.35], 0)], () => POLLITO),
    ],
    momentos: momentos([[0, "La siguen"], [3, "Encuentra comida"], [5, "Los llama: «tuc-tuc-tuc»"]]),
  },
  {
    id: "alarma", especie: "gallina", categoria: "defensa", nombre: "Dos alarmas distintas",
    describe: "Tienen una llamada para lo que viene por el aire (un grito agudo: las demás se agachan y miran arriba) y otra para lo que viene por el suelo (cacareos: se yerguen y vigilan): sus alarmas nombran al depredador.",
    fuente: real(EVANS), medio: "tierra", duracion: 10,
    reparto: [
      actor("gallina", "adulto", [p(0, "comer", [0, 0, 0]), p(2, "alerta"), p(4, "quieto", [0, -0.05, 0])]),
      actor("otra", "grupo", [p(0, "comer", [0.6, 0, 0.4], 1), p(2.5, "alerta"), p(4, "correr", [1.4, 0, -1], 2.4)]),
      actor("zorro", "depredador", [p(0, "andar", [2.5, 0, 2.5], -2.4), p(3, "alerta", [1.8, 0, 1.8])], { especie: "zorro-artico" }),
    ],
    momentos: momentos([[0, "Comen"], [2, "Alarma de suelo: un zorro"], [4, "Se ponen a salvo"]]),
  },
  {
    id: "bano-arena", especie: "gallina", categoria: "social", tambien: ["nido"], nombre: "Se bañan en tierra",
    describe: "Escarban un hoyo de tierra suelta, se tumban de lado y se echan tierra entre las plumas con las alas y las patas; luego se sacuden. Limpia el plumaje de grasa y parásitos, y se contagia: cuando una se baña, otras se unen.",
    fuente: real(OLSSON), medio: "tierra", duracion: 12,
    reparto: [
      actor("gallina", "adulto", [p(0, "excavar", [0, 0, 0]), p(3, "tumbado", undefined, undefined, { roll: 1.2 }), p(6, "acicalar", undefined, undefined, { roll: 0.4 }), p(9, "vibrar", undefined, undefined, { roll: 0 })]),
      actor("otra", "grupo", [p(0, "andar", [1.2, 0, 1], -2.3), p(4, "tumbado", [0.5, 0, 0.3], 0.5, { roll: 1.2 })]),
      cosa("hoyo", "nido", "barro", 0.8, fijo([0.2, 0, 0.1]), { nombre: "el hoyo de tierra", color: 0x9a7a55 }),
    ],
    momentos: momentos([[0, "Escarba tierra suelta"], [3, "Se echa tierra entre las plumas"], [9, "Se sacude"]]),
  },
];

export const CONDUCTAS_CERDO: readonly Conducta[] = [...CERDO, ...GALLINA];
