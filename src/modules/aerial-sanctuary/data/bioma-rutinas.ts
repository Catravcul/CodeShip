import { fact } from "./sources";

/**
 * THE DAY OF EACH ANIMAL ON SCREEN (Berón 2026-12-07: «veo a las cabras ir un paso adelante y atrás… a las aves las veo
 * en el suelo aleteando… [los insectos] se quedan en sus sitios… ¿se han creado con sus ciclos de vida y comportamientos
 * a medida?»). Each species lives a routine of BOUTS: it goes somewhere (flying, walking or climbing) and stays there
 * doing one thing (sips nectar on a flower, perches on a plant, grazes, soars in a thermal, hovers, rests), then picks
 * the next by weight; at night (by day, the nocturnal ones) it goes to sleep where its species sleeps. What each does and
 * where is REAL, from the source of its routine; the seconds and metres are ours (licencia, `ROUTINE_TIMES`): a giant
 * bee's minute of foraging is a few seconds on screen. The chain's hunts, flights from danger and courtships (fauna's
 * Ecosystem) still interrupt a routine (application/biome-life.ts).
 */
export const ROUTINE_TIMES = fact(1, "licencia", "nuestro: las duraciones (s) y distancias (m) de cada etapa, comprimidas para que en un minuto de juego se vea el día de cada especie");

/** Where a bout happens: a flower on the ground, a plant's crown (the hall's perches), the ground, the nest, the rock (a ledge, a crag), the air. */
export type Spot = "flor" | "planta" | "suelo" | "nido" | "roca" | "aire" | "colmena";
/**
 * What it does there: still (perched, resting, watching, lying in wait, grooming, sipping, eating), grazing (slow steps
 * forward), climbing (steps on the rock face), hovering, soaring in a thermal (circling up), patrolling a beat, wheeling
 * in a flock.
 */
export type Stay = "posado" | "descansar" | "vigilar" | "acecho" | "acicalarse" | "libar" | "comer" | "pastar" | "trepar" | "cernerse" | "termica" | "patrulla" | "bandada";

export interface Bout {
  readonly stay: Stay;
  readonly at: Spot;
  readonly verb: string;
  /** How long it stays, s (min, max). */
  readonly sec: readonly [number, number];
  /** How often it is chosen among the day's bouts. */
  readonly w: number;
  /** Height over the ground of an aerial stay (hover, thermal, beat, flock), m. */
  readonly alt?: number;
  /** What it does on the way there (by default «vuela…» or «camina…»). */
  readonly go?: string;
}

export interface Routine {
  /** How it travels: flying, walking, or walking and climbing steep rock (the wild goats, the leopard). */
  readonly how: "vuela" | "anda" | "trepa";
  /** How far one trip goes, m (min, max), and how far from home it ranges, m. */
  readonly hop: readonly [number, number];
  readonly range: number;
  readonly day: readonly Bout[];
  /** Where and how it sleeps. */
  readonly night: Bout;
  /** Active at night, asleep by day (the cockroach, the lacewing, the fox); `hidden` by day if it sleeps out of sight. */
  readonly nocturnal?: boolean;
  readonly hiddenByDay?: boolean;
  /** Keeps with its species' herd or flock (the herd's middle wanders its zone; each grazes near it). */
  readonly herd?: boolean;
  readonly source: string;
}

const W = (p: string) => `Wikipedia, ${p}`;
const b = (stay: Stay, at: Spot, verb: string, sec: readonly [number, number], w: number, more: Partial<Pick<Bout, "alt" | "go">> = {}): Bout => ({ stay, at, verb, sec, w, ...more });
const ROOST = (verb = "duerme posado en una planta") => b("descansar", "planta", verb, [60, 120], 1, { go: "vuela a posarse para la noche" });

/** The giant insects of Gilgit-Baltistán inside the pyramid (×400: a bee is 4,4 m, so its hops are tens of metres). */
export const INSECT_ROUTINES: Readonly<Record<string, Routine>> = {
  abeja: {
    how: "vuela", hop: [15, 45], range: 130,
    day: [b("libar", "flor", "liba néctar y recoge polen en una flor", [4, 9], 5, { go: "vuela a otra flor" }), b("posado", "nido", "descarga el néctar en la colmena", [6, 12], 1, { go: "vuelve a la colmena cargada de polen" }), b("acicalarse", "planta", "se limpia el polen con las patas, posada", [5, 9], 1)],
    night: b("descansar", "nido", "pasa la noche dentro de la colmena", [60, 120], 1, { go: "vuelve a la colmena" }),
    source: `${W("Apis cerana")}; ${W("Western honey bee")} (pecoreo: de flor en flor de una especie y vuelta a la colmena; de noche dentro)`,
  },
  abejorro: {
    how: "vuela", hop: [10, 35], range: 110,
    day: [b("libar", "flor", "liba y hace vibrar la flor para soltar el polen", [4, 8], 5, { go: "vuela zumbando a otra flor" }), b("posado", "nido", "deja el polen en su nido", [6, 12], 1, { go: "vuelve al nido" }), b("descansar", "planta", "calienta los músculos del vuelo, posado", [5, 10], 1)],
    night: b("descansar", "nido", "pasa la noche en el nido", [60, 120], 1, { go: "vuelve al nido" }),
    source: `${W("Bumblebee")} (polinización por vibración; vuela con frío calentando sus músculos)`,
  },
  mariposa: {
    how: "vuela", hop: [20, 50], range: 120,
    day: [b("descansar", "suelo", "toma el sol con las alas abiertas sobre una piedra", [8, 16], 3, { go: "planea despacio, cerca del suelo" }), b("libar", "flor", "liba néctar de un cardo", [6, 12], 3, { go: "planea despacio a otra flor" }), b("posado", "planta", "se posa en una planta", [6, 12], 1)],
    night: ROOST("duerme con las alas cerradas en una planta"),
    source: `${W("Parnassius")}; Smith et al. 2007, Holarctic Lepidoptera 11 (vuelo lento y planeado cerca del suelo; se calientan al sol)`,
  },
  saltamontes: {
    how: "anda", hop: [8, 25], range: 70,
    day: [b("comer", "suelo", "come hierba", [8, 15], 4, { go: "salta y vuela un trecho" }), b("descansar", "suelo", "se calienta al sol", [6, 12], 2, { go: "salta y vuela un trecho" })],
    night: b("descansar", "planta", "pasa la noche subido a una planta", [60, 120], 1, { go: "trepa a una planta para la noche" }),
    source: `${W("Migratory locust")}; Mahmood, Abbas y Shah 2004, Pak. J. Zool. 36 (salta con las patas traseras; come gramíneas)`,
  },
  drosophila: {
    how: "vuela", hop: [6, 20], range: 50,
    day: [b("comer", "suelo", "come levaduras de la fruta caída", [5, 10], 4, { go: "vuela a otra fruta" }), b("acicalarse", "planta", "se limpia las alas con las patas", [3, 6], 1), b("posado", "planta", "corteja: el macho vibra un ala", [3, 6], 1)],
    night: ROOST(),
    source: `${W("Drosophila melanogaster")} (vive de las levaduras de la fruta que fermenta; el macho canta vibrando un ala)`,
  },
  mosca: {
    how: "vuela", hop: [8, 25], range: 60,
    day: [b("comer", "suelo", "come con su probóscide esponjosa", [4, 8], 3, { go: "vuela en zigzag a otro sitio" }), b("acicalarse", "planta", "se frota las patas y la cabeza", [3, 6], 2), b("posado", "planta", "se posa al sol", [4, 8], 1)],
    night: ROOST(),
    source: `${W("Housefly")} (aterriza a menudo; se limpia frotando las patas; come líquidos con su probóscide)`,
  },
  cucaracha: {
    how: "anda", hop: [6, 18], range: 60, nocturnal: true,
    day: [b("comer", "suelo", "busca restos y fruta caída con sus antenas", [6, 12], 3, { go: "corre por la hierba" }), b("vigilar", "suelo", "se para y mueve las antenas", [3, 6], 1)],
    night: b("descansar", "planta", "pasa el día escondida al pie de una planta", [60, 120], 1, { go: "corre a esconderse" }),
    source: `${W("American cockroach")} (nocturna; de día se esconde en grietas y a la sombra)`,
  },
  carronero: {
    how: "anda", hop: [8, 20], range: 60,
    day: [b("comer", "suelo", "busca un cadáver por el olor", [6, 12], 3, { go: "camina con las antenas abiertas" }), b("descansar", "suelo", "entierra un cadáver con su pareja", [10, 18], 1)],
    night: b("descansar", "suelo", "descansa enterrado", [60, 120], 1),
    source: `${W("Nicrophorus nepalensis")} (huele un cadáver desde lejos; la pareja lo entierra y cría a sus larvas en él)`,
  },
  pelotero: {
    how: "anda", hop: [4, 12], range: 40,
    day: [b("comer", "suelo", "come dentro de una boñiga", [10, 18], 3, { go: "camina a otra boñiga" }), b("descansar", "suelo", "descansa junto a la boñiga", [6, 10], 1)],
    night: b("descansar", "suelo", "pasa la noche bajo la boñiga", [60, 120], 1),
    source: `${W("Aphodiinae")} (vive y come dentro de la boñiga)`,
  },
  mariquita: {
    how: "vuela", hop: [8, 25], range: 60,
    day: [b("comer", "planta", "caza pulgones por la rama", [8, 14], 4, { go: "vuela a otra planta" }), b("descansar", "planta", "se calienta al sol en una hoja", [5, 9], 1)],
    night: ROOST("duerme bajo una hoja"),
    source: `${W("Coccinella septempunctata")} (adultos y larvas comen pulgones en las plantas)`,
  },
  crisopa: {
    how: "vuela", hop: [8, 25], range: 60, nocturnal: true,
    day: [b("libar", "flor", "come néctar y polen", [5, 10], 3, { go: "revolotea despacio" }), b("comer", "planta", "lame la melaza de los pulgones", [5, 10], 2)],
    night: ROOST("pasa el día quieta bajo una hoja"),
    source: `${W("Chrysoperla carnea")} (el adulto vuela de noche y come néctar, polen y melaza; de día descansa en las hojas)`,
  },
  sirfido: {
    how: "vuela", hop: [10, 35], range: 90,
    day: [b("cernerse", "aire", "se cierne inmóvil en el aire", [3, 7], 3, { alt: 9, go: "sale disparado" }), b("libar", "flor", "come polen de una flor", [4, 8], 3, { go: "vuela a una flor" }), b("descansar", "planta", "toma el sol en una hoja", [4, 8], 1)],
    night: ROOST(),
    source: `${W("Episyrphus balteatus")} (se cierne inmóvil y sale disparado; come polen y néctar)`,
  },
  hormiga: {
    how: "anda", hop: [10, 30], range: 60,
    day: [b("comer", "planta", "ordeña a los pulgones por su melaza", [8, 14], 3, { go: "camina por su sendero" }), b("posado", "nido", "lleva la melaza al hormiguero", [5, 9], 2, { go: "vuelve por su sendero al hormiguero" })],
    night: b("descansar", "nido", "pasa la noche en el hormiguero", [60, 120], 1, { go: "vuelve al hormiguero" }),
    source: `${W("Formica")} (senderos entre el hormiguero y los árboles con pulgones, que ordeñan por su melaza)`,
  },
  asilido: {
    how: "vuela", hop: [10, 30], range: 70,
    day: [b("acecho", "planta", "acecha desde su percha", [5, 10], 4, { go: "sale al vuelo tras un insecto" }), b("acecho", "suelo", "acecha posado en una piedra al sol", [5, 10], 2, { go: "sale al vuelo tras un insecto" })],
    night: ROOST(),
    source: `${W("Asilidae")} (acecha en una percha al sol, caza al vuelo y vuelve a posarse)`,
  },
  libelula: {
    how: "vuela", hop: [40, 90], range: 160,
    day: [b("patrulla", "aire", "patrulla su tramo en vuelo largo y rápido", [12, 24], 5, { alt: 10, go: "vuela rápido a otro tramo" }), b("posado", "planta", "se cuelga de una planta a descansar", [5, 9], 1)],
    night: ROOST("pasa la noche colgada de una planta"),
    source: `${W("Pantala flavescens")} (pasa casi todo el día volando; se cuelga de la vegetación para descansar)`,
  },
  mantis: {
    how: "anda", hop: [6, 15], range: 40,
    day: [b("acecho", "planta", "acecha inmóvil con las patas plegadas", [12, 22], 4, { go: "camina despacio a otra rama" }), b("acicalarse", "planta", "se limpia las patas delanteras", [4, 8], 1)],
    night: b("descansar", "planta", "pasa la noche en su rama", [60, 120], 1),
    source: `${W("European mantis")} (caza al acecho, inmóvil; se balancea como una hoja al moverse)`,
  },
  avispon: {
    how: "vuela", hop: [20, 50], range: 140,
    day: [b("cernerse", "colmena", "se cierne ante una colmena esperando a las abejas", [6, 12], 3, { alt: 8, go: "vuela hacia las colmenas" }), b("comer", "flor", "come néctar y fruta madura", [5, 9], 1, { go: "vuela a una flor" }), b("posado", "nido", "lleva comida a su nido de papel", [5, 10], 1, { go: "vuelve a su nido" })],
    night: b("descansar", "nido", "pasa la noche en su nido de papel", [60, 120], 1, { go: "vuelve a su nido" }),
    source: `${W("Asian hornet")} (caza abejas cerniéndose ante la colmena; lleva la carne a sus larvas)`,
  },
};

/** The mountain's real animals outside, at real size (data/bioma-real.ts): its metres are the mountain's. */
export const REAL_ROUTINES: Readonly<Record<string, Routine>> = {
  ibice: {
    how: "trepa", hop: [15, 40], range: 120, herd: true,
    day: [b("pastar", "suelo", "pace pasto y juncias en la ladera", [20, 40], 5, { go: "sube la ladera con el rebaño" }), b("descansar", "roca", "rumia tumbado en una repisa del cantil", [20, 40], 2, { go: "cruza la pared de repisa en repisa" })],
    night: b("descansar", "roca", "duerme en una repisa del cantil", [60, 120], 1, { go: "sube al cantil para la noche" }),
    source: `${W("Siberian ibex")} (pastan en rebaños por las laderas; descansan y duermen en los cantiles, a salvo)`,
  },
  markhor: {
    how: "trepa", hop: [15, 40], range: 110, herd: true,
    day: [b("pastar", "suelo", "ramonea los arbustos de la garganta", [20, 40], 5, { go: "camina por la pared de la garganta" }), b("descansar", "roca", "rumia a la sombra de una roca", [20, 40], 2, { go: "trepa por la pared de la garganta" })],
    night: b("descansar", "roca", "duerme en un saliente", [60, 120], 1, { go: "sube a un saliente para la noche" }),
    source: `${(`ADW, Capra falconeri`)} (pasta por la mañana y al atardecer; a mediodía descansa en los salientes)`,
  },
  bharal: {
    how: "trepa", hop: [15, 40], range: 120, herd: true,
    day: [b("pastar", "suelo", "pasta en la pradera con su rebaño", [20, 40], 5, { go: "camina con el rebaño a otra hierba" }), b("vigilar", "roca", "se queda inmóvil contra la roca", [10, 20], 2, { go: "sube a la roca" })],
    night: b("descansar", "roca", "duerme en las rocas sobre la pradera", [60, 120], 1, { go: "sube a las rocas para la noche" }),
    source: `${W("Bharal")} (pasta en las praderas junto a los cantiles; inmóvil contra la roca es casi invisible)`,
  },
  marmota: {
    how: "anda", hop: [4, 12], range: 18,
    day: [b("vigilar", "suelo", "vigila erguida junto a su madriguera", [6, 12], 2), b("pastar", "suelo", "pasta cerca de la madriguera", [10, 20], 3, { go: "trota por la pradera" })],
    night: b("descansar", "nido", "duerme en su madriguera", [60, 120], 1, { go: "vuelve corriendo a la madriguera" }),
    source: `${W("Long-tailed marmot")} (no se aleja de su madriguera; una vigila erguida y silba)`,
  },
  pika: {
    how: "anda", hop: [3, 10], range: 15,
    day: [b("comer", "suelo", "lleva hierba a su pila de heno", [5, 10], 3, { go: "corre entre las piedras" }), b("descansar", "roca", "toma el sol en una piedra", [6, 12], 2, { go: "corre entre las piedras" })],
    night: b("descansar", "nido", "duerme entre las grietas de la pedrera", [60, 120], 1),
    source: `${W("Large-eared pika")} (entre las grietas de la pedrera; junta heno para el invierno)`,
  },
  ardilla: {
    how: "anda", hop: [20, 50], range: 60, nocturnal: true, hiddenByDay: true,
    day: [b("comer", "suelo", "come agujas de pino y líquenes", [8, 15], 2, { go: "planea de un pino a otro con la membrana abierta" })],
    night: b("descansar", "nido", "duerme en su cueva del cantil", [60, 120], 1),
    source: `${W("Woolly flying squirrel")} (nocturna: de día duerme en las cuevas del cantil; de noche planea entre los árboles)`,
  },
  zorro: {
    how: "anda", hop: [20, 60], range: 200, nocturnal: true,
    day: [b("acecho", "suelo", "acecha ratones en la estepa y salta sobre ellos", [8, 15], 3, { go: "trota por la estepa" }), b("vigilar", "suelo", "escucha con las orejas tiesas", [5, 10], 1)],
    night: b("descansar", "nido", "duerme en su madriguera", [60, 120], 1, { go: "vuelve a su madriguera" }),
    source: `${W("Red fox")} (caza de noche y al alba; salta sobre los ratones que oye)`,
  },
  leopardo: {
    how: "trepa", hop: [40, 100], range: 300,
    day: [b("vigilar", "roca", "marca las rocas con su olor", [6, 10], 2, { go: "recorre las crestas" }), b("acecho", "roca", "acecha tumbado sobre una roca", [20, 40], 3, { go: "recorre las crestas" })],
    night: b("acecho", "roca", "patrulla de noche por los cantiles", [40, 80], 1, { go: "recorre las crestas de noche" }),
    source: `${W("Snow leopard")}; Jackson et al. 2006, Wildlife Society Bulletin 34 (recorre crestas y cantiles marcando rocas; acecha desde arriba; activo al alba y al anochecer)`,
  },
  quebrantahuesos: {
    how: "vuela", hop: [80, 200], range: 400,
    day: [b("patrulla", "aire", "planea a lo largo de la garganta sin batir las alas", [20, 40], 4, { alt: 60 }), b("posado", "roca", "descansa en una repisa", [15, 30], 2, { go: "baja a posarse en una repisa" })],
    night: b("descansar", "roca", "duerme en su repisa del cantil", [60, 120], 1, { go: "vuela a su repisa" }),
    source: `${W("Bearded vulture")} (planea horas a lo largo de los valles buscando huesos; descansa en repisas)`,
  },
  buitre: {
    how: "vuela", hop: [80, 220], range: 450, herd: true,
    day: [b("termica", "aire", "sube en espiral en una térmica sin batir las alas", [25, 45], 4, { alt: 50, go: "planea a la siguiente térmica" }), b("posado", "roca", "descansa en la repisa de la colonia", [15, 30], 2, { go: "baja a la colonia" })],
    night: b("descansar", "roca", "duerme en la repisa de la colonia", [60, 120], 1, { go: "vuelve a la colonia" }),
    source: `${W("Himalayan vulture")} (sube en las térmicas y planea de una a otra; anida y duerme en colonias en los cantiles)`,
  },
  aguila: {
    how: "vuela", hop: [80, 200], range: 450,
    day: [b("termica", "aire", "da vueltas en la térmica buscando marmotas", [25, 45], 3, { alt: 70, go: "planea sobre la pradera" }), b("vigilar", "roca", "otea desde un risco", [15, 30], 2, { go: "baja a posarse en un risco" })],
    night: b("descansar", "roca", "duerme en su risco", [60, 120], 1, { go: "vuela a su risco" }),
    source: `${W("Golden eagle")} (planea en las térmicas y otea desde los riscos)`,
  },
  cernicalo: {
    how: "vuela", hop: [25, 60], range: 160,
    day: [b("cernerse", "aire", "se cierne contra el viento mirando al suelo", [6, 12], 4, { alt: 14, go: "vuela a otro sitio de caza" }), b("vigilar", "roca", "otea desde una roca", [8, 16], 2, { go: "baja a una roca" })],
    night: b("descansar", "roca", "duerme en una grieta del cantil", [60, 120], 1, { go: "vuela a su grieta" }),
    source: `${W("Common kestrel")} (se cierne contra el viento a 10–20 m y cae sobre los topillos)`,
  },
  chova: {
    how: "vuela", hop: [40, 120], range: 300, herd: true,
    day: [b("bandada", "aire", "vuela en bandada sobre el cantil, acrobática", [12, 22], 3, { alt: 30 }), b("pastar", "suelo", "busca insectos andando por la pradera", [12, 22], 3, { go: "baja con la bandada a la pradera" })],
    night: b("descansar", "roca", "duerme con la bandada en el cantil", [60, 120], 1, { go: "vuelve con la bandada al cantil" }),
    source: `${W("Alpine chough")} (vuela en bandadas acrobáticas; come andando por los prados; duerme en grietas)`,
  },
  treparriscos: {
    how: "trepa", hop: [6, 20], range: 50,
    day: [b("trepar", "roca", "trepa por la pared abriendo las alas rojas", [8, 14], 4, { go: "revolotea a otro tramo de pared" })],
    night: b("descansar", "roca", "duerme en una grieta de la pared", [60, 120], 1),
    source: `${W("Wallcreeper")} (trepa a saltitos por las paredes de roca abriendo las alas; vuelo de mariposa)`,
  },
  perdiz: {
    how: "anda", hop: [10, 30], range: 120, herd: true,
    day: [b("pastar", "suelo", "sube andando la ladera mientras come", [15, 30], 4, { go: "sube andando la ladera" }), b("vigilar", "roca", "llama desde una roca", [6, 12], 1)],
    night: b("descansar", "roca", "duerme en la ladera, entre las rocas", [60, 120], 1),
    source: `${W("Himalayan snowcock")} (sube la ladera andando mientras come y escapa planeando ladera abajo)`,
  },
  paloma: {
    how: "vuela", hop: [40, 120], range: 260, herd: true,
    day: [b("pastar", "suelo", "come semillas en bandada", [12, 22], 3, { go: "vuela en bandada a los campos" }), b("bandada", "aire", "vuela en bandada", [8, 14], 2, { alt: 25 }), b("posado", "roca", "descansa en su grieta del cantil", [10, 20], 1, { go: "vuelve al cantil" })],
    night: b("descansar", "roca", "duerme en su grieta del cantil", [60, 120], 1, { go: "vuelve al cantil" }),
    source: `${W("Snow pigeon")} (come en bandadas en los campos y duerme en los cantiles)`,
  },
  vencejo: {
    how: "vuela", hop: [80, 200], range: 400,
    day: [b("bandada", "aire", "caza insectos en vuelo, en círculos altos", [20, 40], 1, { alt: 45 })],
    night: b("descansar", "roca", "duerme en su grieta del cantil", [60, 120], 1, { go: "vuela a su grieta" }),
    source: `${W("Alpine swift")} (caza insectos al vuelo y pasa casi toda su vida en el aire)`,
  },
  ansar: {
    how: "vuela", hop: [60, 150], range: 300, herd: true,
    day: [b("pastar", "suelo", "pasta en la pradera con la bandada", [15, 30], 3, { go: "vuela en bandada a otra pradera" }), b("bandada", "aire", "vuela en uve con la bandada", [12, 20], 1, { alt: 60 })],
    night: b("descansar", "suelo", "duerme con la bandada", [60, 120], 1),
    source: `${W("Bar-headed goose")} (pasta en las praderas en bandada; vuela en uve)`,
  },
};

/** Every routine (the hall's insects and the mountain's real fauna). */
export const ROUTINES: Readonly<Record<string, Routine>> = { ...INSECT_ROUTINES, ...REAL_ROUTINES };
