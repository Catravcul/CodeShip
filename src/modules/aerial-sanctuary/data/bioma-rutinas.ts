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

/** The island's real animals outside (data/bioma-real.ts, Galápagos since T81): its metres are the island's. */
export const REAL_ROUTINES: Readonly<Record<string, Routine>> = {
  tortuga: {
    how: "anda", hop: [6, 18], range: 50,
    day: [b("pastar", "suelo", "pace hierba y juncias en los pastos", [25, 45], 4, { go: "camina despacio hacia otra hierba" }), b("descansar", "suelo", "se baña en una poza de barro", [25, 45], 2, { go: "camina despacio a una poza" }), b("comer", "suelo", "come una penca de Opuntia caída", [15, 25], 1, { go: "camina despacio" })],
    night: b("descansar", "suelo", "duerme metida en el caparazón, medio hundida en el barro", [60, 120], 1),
    source: `${W("Galápagos tortoise")} (pasta despacio, se baña en las pozas de barro y agua de lluvia para refrescarse y librarse de parásitos; duerme medio hundida en el barro o bajo los arbustos); Blake et al. 2013, J. Anim. Ecol. 82`,
  },
  "iguana-terrestre": {
    how: "anda", hop: [8, 25], range: 60,
    day: [b("descansar", "roca", "toma el sol en una roca", [15, 30], 3, { go: "camina a una roca al sol" }), b("comer", "suelo", "come pencas, flores y frutos de Opuntia caídos", [15, 25], 3, { go: "camina a otra Opuntia" }), b("vigilar", "suelo", "cabecea a otro macho de su territorio", [5, 10], 1)],
    night: b("descansar", "nido", "duerme en su madriguera", [60, 120], 1, { go: "vuelve a su madriguera" }),
    source: `${W("Galápagos land iguana")} (toma el sol por la mañana, come Opuntia y se mete en su madriguera de noche para no perder calor)`,
  },
  "iguana-marina": {
    how: "anda", hop: [6, 20], range: 50, herd: true,
    day: [b("descansar", "roca", "toma el sol en la lava negra, apiñada con otras", [20, 40], 4, { go: "camina por la lava con las otras" }), b("comer", "suelo", "pasta algas en las rocas de la orilla", [12, 24], 2, { go: "camina a la orilla" }), b("acicalarse", "roca", "estornuda la sal por la nariz", [4, 8], 1)],
    night: b("descansar", "roca", "duerme apiñada con otras en la lava", [60, 120], 1),
    source: `${W("Marine iguana")} (se calienta al sol en la lava, baja a comer algas con la marea baja y vuelve a calentarse; estornuda la sal; de noche duermen apiñadas)`,
  },
  lagartija: {
    how: "anda", hop: [3, 10], range: 20,
    day: [b("vigilar", "roca", "hace flexiones en una roca para marcar su territorio", [5, 10], 2), b("acecho", "suelo", "acecha insectos y corre a por ellos", [6, 12], 3, { go: "corre a otra piedra" }), b("descansar", "roca", "se calienta al sol", [6, 12], 1, { go: "corre a una piedra al sol" })],
    night: b("descansar", "nido", "duerme bajo una piedra", [60, 120], 1, { go: "corre a esconderse bajo una piedra" }),
    source: `${W("Microlophus")} (los machos hacen flexiones desde las rocas; acechan y corren a por los insectos; duermen bajo las piedras)`,
  },
  pinzon: {
    how: "vuela", hop: [15, 45], range: 120, herd: true,
    day: [b("comer", "suelo", "parte semillas de abrojo con el pico", [10, 20], 4, { go: "vuela en bandada a otro claro" }), b("posado", "planta", "canta posado en un arbusto", [6, 12], 1, { go: "vuela a un arbusto" })],
    night: ROOST("duerme posado en un arbusto"),
    source: `${W("Medium ground finch")} (come semillas en el suelo y canta desde los arbustos); Grant y Grant 2002, Science 296`,
  },
  // N2 (Berón 2026-12-16): the mockingbird, the frigatebird and the hawk live in groups (data/grupos-reales.ts): with theirs.
  cucuve: {
    how: "vuela", hop: [10, 30], range: 90, herd: true,
    day: [b("comer", "suelo", "corre por el suelo buscando insectos", [10, 20], 3, { go: "vuela bajo a otro arbusto" }), b("posado", "planta", "canta desde lo alto de un arbusto", [6, 12], 1), b("comer", "planta", "picotea una flor de Opuntia", [6, 12], 1, { go: "vuela a una Opuntia" })],
    night: ROOST("duerme en un arbusto"),
    source: `${W("Galápagos mockingbird")} (corre por el suelo más que vuela; come insectos y las flores de Opuntia; canta desde lo alto de los arbustos)`,
  },
  piquero: {
    how: "vuela", hop: [40, 120], range: 260, herd: true,
    day: [b("patrulla", "aire", "busca peces volando sobre el agua", [15, 30], 3, { alt: 25 }), b("posado", "suelo", "descansa en la colonia, en el suelo", [15, 30], 2, { go: "baja a la colonia" }), b("vigilar", "suelo", "levanta una pata azul y luego la otra", [6, 12], 1, { go: "baja a la colonia" })],
    night: b("descansar", "suelo", "duerme en la colonia", [60, 120], 1, { go: "vuelve a la colonia" }),
    source: `${W("Blue-footed booby")} (vuela sobre el mar buscando bancos de peces y se lanza en picado; anida en el suelo de la costa; el macho enseña las patas)`,
  },
  fragata: {
    how: "vuela", hop: [80, 200], range: 450, herd: true,
    day: [b("termica", "aire", "planea sin batir las alas sobre la costa", [25, 45], 4, { alt: 60, go: "planea a otra corriente" }), b("patrulla", "aire", "persigue a un piquero para robarle el pescado", [8, 16], 1, { alt: 20 }), b("posado", "planta", "descansa en un manglar", [15, 30], 1, { go: "baja a posarse en un manglar" })],
    night: b("descansar", "planta", "duerme en el manglar", [60, 120], 1, { go: "vuela al manglar" }),
    source: `${W("Magnificent frigatebird")} (pasa días en el aire planeando sin batir las alas; roba la comida a otras aves; duerme y anida en los manglares y arbustos de la costa)`,
  },
  gavilan: {
    how: "vuela", hop: [60, 160], range: 400, herd: true,
    day: [b("termica", "aire", "da vueltas sobre la ladera buscando lagartijas", [20, 40], 3, { alt: 50, go: "planea a otra ladera" }), b("vigilar", "roca", "otea desde una roca alta", [15, 30], 2, { go: "baja a posarse en una roca" })],
    night: b("descansar", "roca", "duerme en su risco", [60, 120], 1, { go: "vuela a su risco" }),
    source: `${W("Galápagos hawk")} (caza desde una percha alta o planeando; poco miedo a la gente)`,
  },
};

/** Every routine (the hall's insects and the mountain's real fauna). */
export const ROUTINES: Readonly<Record<string, Routine>> = { ...INSECT_ROUTINES, ...REAL_ROUTINES };
