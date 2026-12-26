import type { Traits } from "@modules/fauna/domain/predation";
import type { EthoAct, SpeciesEthogram } from "@modules/fauna/domain/ethogram";

/**
 * How the island's REAL animals behave (outside: data/bioma-real.ts, Galápagos since T81; the giant insects' are
 * data/bioma-conducta.ts) (fauna's Ecosystem: who hunts whom by stats, who flees, the habits of each, the courtships and
 * the contests). Diets and the facts in the words are real, with their source; the speeds and the 0–1 stats (strength,
 * armour, agility, weapon) are ours unless the source gives them, set so the stats give the real relations: the
 * Galápagos hawk takes lava lizards, finches and the young of the iguanas and the tortoise (it drops from the air onto
 * the ground: medium «ambos»); the frigatebird takes booby chicks and marine iguana hatchlings; nobody takes a grown
 * tortoise or iguana (they have no native predators as adults). Prey is told apart by stage (docs/design/fauna.md).
 */
const WIKI = (p: string) => `Wikipedia, ${p}`;
const t = (o: Omit<Traits, "armour" | "agility" | "packFactor" | "hungerPerDay"> & Partial<Pick<Traits, "armour" | "agility" | "packFactor" | "hungerPerDay">>): Traits => ({ armour: 0.1, agility: 0.5, packFactor: 0, hungerPerDay: 1, ...o });

export const REAL_TRAITS: Readonly<Record<string, Traits & { readonly source: string }>> = {
  tortuga: { ...t({ massKg: 110, strength: 0.5, armour: 0.95, agility: 0.05, armament: 0.05, diet: "herbivoro", medium: "tierra", runMs: 0.3, senseM: 15, huntSuccess: 0, rangeM: 0, eats: [] }), source: `${WIKI("Galápagos tortoise")} (se mete en el caparazón: de adulta no tiene depredadores nativos; anda a ~0,3 km/h)` },
  "iguana-terrestre": { ...t({ massKg: 6, strength: 0.25, armour: 0.3, agility: 0.35, armament: 0.2, diet: "herbivoro", medium: "tierra", runMs: 3, senseM: 25, huntSuccess: 0, rangeM: 0, eats: [] }), source: `${WIKI("Galápagos land iguana")} (los adultos no tienen depredadores nativos; huye a su madriguera); velocidad nuestra` },
  "iguana-marina": { ...t({ massKg: 1.2, strength: 0.15, armour: 0.25, agility: 0.35, armament: 0.1, diet: "herbivoro", medium: "ambos", runMs: 2.5, senseM: 20, huntSuccess: 0, rangeM: 0, eats: [] }), source: `${WIKI("Marine iguana")} (nada con la cola y bucea a pastar algas; en tierra es lenta); velocidad nuestra` },
  lagartija: { ...t({ massKg: 0.015, strength: 0.02, agility: 0.9, armament: 0.01, diet: "carnivoro", medium: "tierra", runMs: 3, senseM: 10, huntSuccess: 0, rangeM: 0, eats: [] }), source: `${WIKI("Microlophus")} (corre entre las piedras a por los insectos); velocidad nuestra` },
  pinzon: { ...t({ massKg: 0.02, strength: 0.02, agility: 0.85, armament: 0.01, diet: "herbivoro", medium: "aire", runMs: 10, senseM: 20, huntSuccess: 0, rangeM: 0, eats: [] }), source: `${WIKI("Medium ground finch")} (come en el suelo y vuela a los arbustos)` },
  cucuve: { ...t({ massKg: 0.05, strength: 0.04, agility: 0.8, armament: 0.03, diet: "omnivoro", medium: "aire", runMs: 9, senseM: 20, huntSuccess: 0, rangeM: 0, eats: [] }), source: `${WIKI("Galápagos mockingbird")} (corre por el suelo; curioso, se acerca a la gente)` },
  piquero: { ...t({ massKg: 1.6, strength: 0.15, agility: 0.7, armament: 0.15, diet: "carnivoro", medium: "aire", runMs: 15, senseM: 60, huntSuccess: 0, rangeM: 0, eats: [] }), source: `${WIKI("Blue-footed booby")} (pesca en picado en el mar; en tierra, poco miedo a la gente)` },
  fragata: { ...t({ massKg: 1.4, strength: 0.25, agility: 0.95, armament: 0.3, diet: "carnivoro", medium: "ambos", runMs: 18, senseM: 200, huntSuccess: 0.2, rangeM: 800, eats: ["piquero:cria", "iguana-marina:cria"] }), source: `${WIKI("Magnificent frigatebird")} (persigue a otras aves en el aire y toma pollos y crías de la playa); éxito: nuestro` },
  gavilan: { ...t({ massKg: 1.2, strength: 0.35, agility: 0.85, armament: 0.5, diet: "carnivoro", medium: "ambos", runMs: 22, senseM: 250, huntSuccess: 0.3, rangeM: 1500, eats: ["lagartija", "lagartija:joven", "lagartija:cria", "pinzon", "pinzon:joven", "pinzon:cria", "iguana-terrestre:cria", "iguana-marina:cria", "tortuga:cria", "cucuve:cria", "piquero:cria"] }), source: `${WIKI("Galápagos hawk")} (lagartijas, iguanas jóvenes, crías de tortuga y pollos; caza desde una percha o planeando); éxito: nuestro` },
  Humano: { ...t({ massKg: 60, strength: 0.4, armament: 0.15, diet: "omnivoro", medium: "ambos", runMs: 6.5, senseM: 0, huntSuccess: 0, rangeM: 0 }), source: "Doménica (sprint de 6,5 m/s)" },
};

const NAME: Readonly<Record<string, [string, string, string]>> = {
  tortuga: ["una tortuga gigante", "una cría de tortuga gigante", "una tortuga gigante joven"],
  "iguana-terrestre": ["una iguana terrestre", "una cría de iguana terrestre", "una iguana terrestre joven"],
  "iguana-marina": ["una iguana marina", "una cría de iguana marina", "una iguana marina joven"],
  lagartija: ["una lagartija de lava", "una cría de lagartija de lava", "una lagartija de lava joven"],
  pinzon: ["un pinzón terrestre", "un pollo de pinzón", "un pinzón joven"],
  cucuve: ["un cucuve", "un pollo de cucuve", "un cucuve joven"],
  piquero: ["un piquero de patas azules", "un pollo de piquero", "un piquero joven"],
  fragata: ["una fragata", "un pollo de fragata", "una fragata joven"],
  gavilan: ["un gavilán de Galápagos", "un pollo de gavilán", "un gavilán joven"],
  Humano: ["Doménica", "Doménica", "Doménica"],
};
export const REAL_NAMES: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(NAME).flatMap(([k, [a, c, j]]) => [[k, a], [`${k}:cria`, c], [`${k}:joven`, j]]));

/** Each species' courtship, in words (its real display), where the source describes it. */
export const REAL_COURTSHIPS: Readonly<Record<string, string>> = {
  tortuga: "el macho sigue a la hembra, le golpea el caparazón con el suyo y la monta bramando (Wikipedia, Galápagos tortoise)",
  "iguana-terrestre": "el macho cabecea ante la hembra en su territorio (Wikipedia, Galápagos land iguana)",
  "iguana-marina": "el macho cabecea ante las hembras de su territorio en la lava (Wikipedia, Marine iguana)",
  piquero: "el macho le enseña las patas azules levantándolas por turnos y apunta al cielo con el pico, las alas abiertas (Wikipedia, Blue-footed booby)",
  fragata: "el macho infla su saco rojo de la garganta y tiembla con las alas abiertas y la cabeza atrás (Wikipedia, Magnificent frigatebird)",
  gavilan: "una hembra y varios machos crían juntos (poliandria cooperativa: Wikipedia, Galápagos hawk)",
};

/** Each species' contest between males in the breeding season (fauna `Rivalries`), only where it is documented. */
export const REAL_RIVALRIES: Readonly<Record<string, string>> = {
  tortuga: "dos machos se alzan sobre las patas y estiran el cuello con la boca abierta: gana el que llega más alto (Wikipedia, Galápagos tortoise)",
  "iguana-terrestre": "los machos cabecean y se empujan con la cabeza por su territorio (Wikipedia, Galápagos land iguana)",
  "iguana-marina": "los machos cabecean y se empujan cabeza contra cabeza por su sitio en la lava (Wikipedia, Marine iguana)",
  lagartija: "los machos hacen flexiones en las rocas y se persiguen por su territorio (Wikipedia, Microlophus)",
};

const a = (verb: string, mode: EthoAct["mode"], weight: number, seconds: number, source: string): EthoAct => ({ verb, mode, weight, seconds, source });
const FOLLOW = (src: string) => a("sigue a su madre", "seguir", 1, 60, src);
const ALONE = (verb: string, src: string) => a(verb, "quieto", 1, 40, src);
const NESTLING = (src: string) => a("espera en el nido a que le traigan comida", "quieto", 1, 60, src);

/** What each does when it is calm (Cold Sanctuary's Ethogram, for these species from their sources). */
export const REAL_ETHOGRAMS: Readonly<Record<string, SpeciesEthogram>> = {
  tortuga: { acts: [a("pace hierba y juncias", "pacer", 0.6, 40, "Wikipedia, Galápagos tortoise"), a("se baña en una poza de barro", "quieto", 0.4, 50, "Wikipedia, Galápagos tortoise")], young: ALONE("se esconde entre la hierba (las crías se valen solas)", "Wikipedia, Galápagos tortoise") },
  "iguana-terrestre": { acts: [a("come pencas de Opuntia caídas", "pacer", 0.5, 30, "Wikipedia, Galápagos land iguana"), a("toma el sol en una roca", "quieto", 0.5, 40, "Wikipedia, Galápagos land iguana")], young: ALONE("se esconde en una grieta (las crías se valen solas)", "Wikipedia, Galápagos land iguana") },
  "iguana-marina": { acts: [a("toma el sol en la lava negra, apiñada con otras", "apinarse", 0.6, 40, "Wikipedia, Marine iguana"), a("pasta algas en las rocas de la orilla", "pacer", 0.4, 30, "Wikipedia, Marine iguana")], young: ALONE("se esconde entre las rocas (las crías se valen solas)", "Wikipedia, Marine iguana") },
  lagartija: { acts: [a("hace flexiones en una roca", "quieto", 0.4, 15, "Wikipedia, Microlophus"), a("corre a por un insecto", "pasear", 0.6, 12, "Wikipedia, Microlophus")], young: ALONE("se esconde bajo una piedra", "Wikipedia, Microlophus") },
  pinzon: { acts: [a("parte semillas en el suelo", "pacer", 0.7, 20, "Wikipedia, Medium ground finch"), a("canta posado en un arbusto", "quieto", 0.3, 15, "Wikipedia, Medium ground finch")], young: NESTLING("Wikipedia, Medium ground finch") },
  cucuve: { acts: [a("corre por el suelo buscando insectos", "pasear", 0.6, 20, "Wikipedia, Galápagos mockingbird"), a("canta desde lo alto de un arbusto", "quieto", 0.4, 15, "Wikipedia, Galápagos mockingbird")], young: NESTLING("Wikipedia, Galápagos mockingbird") },
  piquero: { acts: [a("bate las alas en el sitio para ejercitarlas", "quieto", 0.5, 30, "Wikipedia, Blue-footed booby"), a("descansa en la colonia", "quieto", 0.5, 40, "Wikipedia, Blue-footed booby")], young: NESTLING("Wikipedia, Blue-footed booby") },
  fragata: { acts: [a("espera en el manglar a que le traigan comida (los padres la alimentan hasta un año)", "quieto", 0.7, 50, "Wikipedia, Magnificent frigatebird"), a("descansa en el manglar", "quieto", 0.3, 40, "Wikipedia, Magnificent frigatebird")], young: NESTLING("Wikipedia, Magnificent frigatebird") },
  gavilan: { acts: [a("busca saltamontes andando entre las piedras", "pasear", 0.5, 40, "Wikipedia, Galápagos hawk"), a("otea desde una roca alta", "quieto", 0.5, 30, "Wikipedia, Galápagos hawk")], young: NESTLING("Wikipedia, Galápagos hawk") },
};
