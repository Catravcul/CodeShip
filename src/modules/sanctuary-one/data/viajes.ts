import { hash01 } from "@modules/fauna/domain/roam";
import type { Defensas } from "@modules/fauna/domain/defensa";
import { viaje, type Horario, type ModoTramo, type PuntoViaje, type Respiracion, type Velocidades, type Viaje } from "../domain/viajes";
import { ANILLO_ANACONDA, BASE, WATER_Y, onLand, orillas } from "./site";
import { TRUNK_ROOT_Y, type Instance, type TowerShape } from "./layout";
import { TRUNK_HALF, fitsTrunk, swimmer } from "./paso";
import { model } from "./catalog";
import { landscape } from "./paisaje";
import { VARADO, tabularBerg, toWorld, type BergPose } from "./iceberg";

/**
 * THE JOURNEYS OF SANCTUARY 1'S ANIMALS (T28; Berón 2026-12-08, D6 and D10; docs/design/fauna.md §Viajes). The data,
 * each with its source and label (real or supuesto), and the ways (domain/viajes.ts moves along them):
 *
 * - The marine ones (T41, Berón 2026-12-09, D29: «quitases a los animales marinos del globo de agua y en su lugar se
 *   paseen por las orillas de los casquetes e islas y que suban por el edificio-casa para llegar a la cima bajo el agua,
 *   donde se colocaría su mejor comida») live by the caps' inner shores, never in the globe. Their journey: along the
 *   inner shore, out through an open channel between the caps, along the outer shore, under a tree's base, up its
 *   trunk's water to its top under the water, where their best food is (real for each species), and back the same
 *   way: diving and coming up to breathe as their species does (at the top, in the hand of air under the roof), and the
 *   ones that do, jumping (never under a roof).
 * - The land ones walk across their cap, the island and the next caps (swimming the channels, as all of them really
 *   can), swim to a tree-building's base, swim up its trunk of water (ficción: the sanctuary's magic water, as the
 *   people and the penguins do) and come out on its top, where their favourite food is left for them (real for each
 *   species), eat, and go home the same way. The ivory gulls fly there (K8: the snow petrels until then).
 * - The grounded iceberg's guillemots (K8; its Adélies until then) go down its ramp, dive off the ice foot, swim a loop
 *   and come back up; its ringed seals in the water haul out on the foot to rest and slide back.
 *
 * K8 (Berón 2026-12-16): the polar area is Arctic. The entries of the ones kept for a future biome (fauna/data/
 * morfologia/guardadas-polo.ts: the Weddell seal, the penguins, the snow petrel, the bottlenose dolphin) stay here with
 * their sources, unused, and their Arctic pairs have theirs.
 */
const ADW = (sp: string) => `Animal Diversity Web, ${sp}, https://animaldiversity.org/accounts/${sp.replace(/ /g, "_")}/`;
const STELLWAGEN = "NOAA Stellwagen Bank NMS, «Whale behaviors», https://stellwagen.noaa.gov/visit/whalewatching/whale-behaviors.html";

// ——— Breathing ———

export interface BuceoEspecie extends Respiracion {
  /** Cruising speed, m/s. */
  readonly crucero: number;
  /** How deep it cruises, m under the surface. */
  readonly hondoM: number;
  /** How high its jump takes its body's middle over the surface, in its lengths. */
  readonly saltoL: number;
  readonly fuente: string;
}

/** By the catalogue's model (the dolphins have no life cycle). */
export const BUCEO: Readonly<Record<string, BuceoEspecie>> = {
  ballena: { buceoS: 300, superficieS: 45, saltaCada: 3, saltoS: 3, crucero: 2, hondoM: 8, saltoL: 0.35, fuente: `real: «most deep feeding dives last four to six minutes», salta (breach) y golpea con la cola y las aletas (${STELLWAGEN}); crucero ~7 km/h (${ADW("Megaptera novaeangliae")}). Supuesto: 45 s de soplos entre inmersiones y un salto de cada tres salidas` },
  orca: { buceoS: 50, superficieS: 3, saltaCada: 5, saltoS: 3, crucero: 2.8, hondoM: 6, saltoL: 0.4, fuente: "real: «most dives lasted less than a minute» y «only take one breath between each dive» (McRae et al. 2024, J Exp Biol; Smithsonian Magazine, 2024-05); saltan (Wikipedia, Orca). Supuesto: un salto de cada cinco salidas, crucero 10 km/h" },
  morsa: { buceoS: 280, superficieS: 90, saltaCada: 0, saltoS: 3, crucero: 1.8, hondoM: 12, saltoL: 0, fuente: "real: inmersiones de 2,7 a 7,2 min con 1–2 min en superficie entre ellas (Jay et al. 2001, USGS, «Summer diving behavior of male walruses in Bristol Bay, Alaska»); no salta" },
  // K8: the Arctic pairs.
  "foca-anillada": { buceoS: 300, superficieS: 60, saltaCada: 0, saltoS: 3, crucero: 1.4, hondoM: 8, saltoL: 0, fuente: "real: inmersiones de unos 2–10 min y hasta ~40 min (NOAA Fisheries, «Ringed seal»: https://www.fisheries.noaa.gov/species/ringed-seal); no salta. Supuesto: 5 min en sus viajes" },
  beluga: { buceoS: 120, superficieS: 10, saltaCada: 0, saltoS: 3, crucero: 2.5, hondoM: 5, saltoL: 0, fuente: "real: inmersiones de unos pocos minutos y hasta ~25 min; rara vez salta (NOAA Fisheries, «Beluga whale»: https://www.fisheries.noaa.gov/species/beluga-whale). Supuesto: 2 min en sus viajes" },
  arao: { buceoS: 90, superficieS: 30, saltaCada: 0, saltoS: 1.5, crucero: 1.8, hondoM: 4, saltoL: 0, fuente: "real: inmersiones de 1–4 min (Gaston & Hipfner 2000, The Birds of North America 497); no salta del agua como el pingüino. Supuesto: 1,5 min en sus viajes" },
};

/** K8: how the marine ones kept for a future biome (guardadas-polo.ts) breathe and dive, with its source. */
export const BUCEO_GUARDADAS: Readonly<Record<string, BuceoEspecie>> = {
  delfin: { buceoS: 25, superficieS: 2, saltaCada: 3, saltoS: 3, crucero: 3, hondoM: 4, saltoL: 0.6, fuente: "supuesto: inmersiones cortas de unos 20–40 s cuando viajan y saltos frecuentes al nadar rápido (Wikipedia, Common bottlenose dolphin)" },
  foca: { buceoS: 600, superficieS: 90, saltaCada: 0, saltoS: 3, crucero: 1.5, hondoM: 10, saltoL: 0, fuente: `real: aguanta hasta 45 min bajo el agua (Australian Antarctic Division, «Weddell seal»); no salta. Supuesto: inmersiones de 10 min en sus viajes` },
  pinguino: { buceoS: 70, superficieS: 8, saltaCada: 2, saltoS: 1.5, crucero: 2.2, hondoM: 3, saltoL: 1.5, fuente: `real: nada a 8 km/h (${ADW("Pygoscelis adeliae")}) y salta fuera del agua al viajar rápido («porpoising»: Ainley 2002, The Adélie Penguin). Supuesto: inmersiones de ~1 min` },
  "pinguino-emperador": { buceoS: 240, superficieS: 30, saltaCada: 0, saltoS: 1.5, crucero: 2.7, hondoM: 6, saltoL: 0, fuente: `real: nada a 9,7 km/h (${ADW("Aptenodytes forsteri")}); supuesto: inmersiones de 4 min en sus viajes (bucea hasta más de 20 min)` },
};

// ——— Land journeys and favourite food ———

export interface ComidaFavorita {
  /** «liquen de reno (Cladonia)». */
  readonly que: string;
  /** The catalogue's model of the food left at the top (models/paisaje.ts). */
  readonly modelo: string;
  readonly fuente: string;
}

/** Each land species' favourite food (Berón: «donde se les deja comida especial que es su favorita»), real. */
export const COMIDA_FAVORITA: Readonly<Record<string, ComidaFavorita>> = {
  Bear: { que: "grasa de foca", modelo: "comida-grasa-foca", fuente: "real: de una foca come ante todo la grasa y la piel, lo más energético (Stirling & McEwan 1975, Can J Zool 53:1021)" },
  Reindeer: { que: "liquen de reno (Cladonia)", modelo: "comida-liquen", fuente: "real: en invierno el liquen es la mayor parte de su dieta (Heggberget et al. 2002, Rangifer 22:13)" },
  MuskOx: { que: "hojas de sauce ártico y juncias", modelo: "comida-sauce", fuente: `real: juncias, hierbas y sauces (${ADW("Ovibos moschatus")}; Tener 1965, Muskoxen in Canada)` },
  ArcticHare: { que: "ramas de sauce ártico", modelo: "comida-sauce", fuente: `real: ramonea sobre todo sauce ártico, Salix arctica (${ADW("Lepus arcticus")}; Klein & Bay 1994)` },
  ArcticFox: { que: "lemmings", modelo: "comida-lemmings", fuente: "real: su presa principal (Angerbjörn et al. 1999, J Anim Ecol 68:34)" },
  Wolf: { que: "carne de buey almizclero", modelo: "comida-carne", fuente: "real: los lobos árticos de Ellesmere viven de bueyes almizcleros y liebres (Mech 1995, Arctic 48:329)" },
  // K8: the Arctic pairs.
  Murre: { que: "bacalao polar", modelo: "comida-bacalao-polar", fuente: "real: Boreogadus saida, su presa principal en el Alto Ártico (Gaston & Hipfner 2000, The Birds of North America 497)" },
  IvoryGull: { que: "bacalao polar", modelo: "comida-bacalao-polar", fuente: "real: peces pequeños, sobre todo bacalao polar, y carroña (Mallory et al. 2008, Ivory Gull, The Birds of North America)" },
};

/** K8: the favourite food of the land ones kept for a future biome (guardadas-polo.ts), with its source. */
export const COMIDA_FAVORITA_GUARDADAS: Readonly<Record<string, ComidaFavorita>> = {
  Penguin: { que: "kril antártico", modelo: "comida-kril", fuente: `real: Euphausia superba, la base de su dieta (Ainley 2002, The Adélie Penguin; ${ADW("Pygoscelis adeliae")})` },
  EmperorPenguin: { que: "peces de plata antárticos", modelo: "comida-pescado", fuente: "real: Pleuragramma antarcticum, su presa principal (Cherel & Kooyman 1998, Mar Biol 130:335)" },
  SnowPetrel: { que: "kril antártico", modelo: "comida-kril", fuente: "real: kril y peces del borde del hielo (Ainley et al. 1984, AOU Ornithol Monogr 32)" },
};

/** How fast each goes on its journey, m/s: walking, swimming, swimming up the trunk, flying. */
export const VELOCIDADES: Readonly<Record<string, Velocidades & { readonly fuente: string }>> = {
  Bear: { andar: 1.5, nadar: 1.8, subir: 1.2, volar: 0, fuente: `real: camina a ~5,5 km/h y nada a ~6,5 km/h (${ADW("Ursus maritimus")})` },
  Reindeer: { andar: 1.3, nadar: 1.5, subir: 1, volar: 0, fuente: `supuesto: paso de marcha de ~5 km/h; nada bien y cruza ríos y brazos de mar (${ADW("Rangifer tarandus")})` },
  MuskOx: { andar: 1, nadar: 0.8, subir: 0.6, volar: 0, fuente: `supuesto: paso tranquilo; nada si hace falta (${ADW("Ovibos moschatus")})` },
  ArcticHare: { andar: 1.6, nadar: 0.6, subir: 0.5, volar: 0, fuente: `supuesto: avanza a saltos cortos; puede nadar (${ADW("Lepus arcticus")})` },
  ArcticFox: { andar: 1.3, nadar: 0.8, subir: 0.6, volar: 0, fuente: `supuesto: trote; nada (${ADW("Vulpes lagopus")})` },
  Wolf: { andar: 2, nadar: 1, subir: 0.8, volar: 0, fuente: "real: viajan al trote, ~8 km/h, en fila india (Mech 1970, The Wolf); nadan" },
  Penguin: { andar: 0.6, nadar: 2.2, subir: 1.5, volar: 0, fuente: `real: nada a 8 km/h; en tierra anda o se desliza (${ADW("Pygoscelis adeliae")})` },
  EmperorPenguin: { andar: 0.5, nadar: 2.7, subir: 1.6, volar: 0, fuente: `real: nada a 9,7 km/h; marcha en fila (${ADW("Aptenodytes forsteri")})` },
  SnowPetrel: { andar: 0.4, nadar: 0.5, subir: 0.5, volar: 11, fuente: "supuesto: vuelo de crucero ~40 km/h" },
  Murre: { andar: 0.4, nadar: 1.8, subir: 1.2, volar: 0, fuente: "real: anda torpe y nada y bucea muy bien (Gaston & Hipfner 2000); supuesto: de su colonia a la cima va nadando y subiendo por el tronco, como los demás" },
  IvoryGull: { andar: 0.6, nadar: 0.5, subir: 0.5, volar: 10, fuente: "supuesto: vuelo de crucero ~35 km/h (Mallory et al. 2008: vuelo ligero, de charrán)" },
};

/** How often a family goes, how long it eats up there: once a sanctuary day (an hour), eating four minutes (ours). */
export const HORARIO_TIERRA = { cadaS: 3600, estanciaS: 240 } as const;
/** The marine ones go once a sanctuary day too (ours: «de vez en cuando»), and eat four minutes at the top (ours). */
export const HORARIO_MAR = { cadaS: 3600, estanciaS: 240 } as const;
/** The grounded iceberg's Adélies dive every quarter of an hour; its seals rest five minutes on the foot (ours). */
export const HORARIO_ICEBERG = { cadaS: 900, estanciaS: 300 } as const;

// ——— The marine ones: the shores and the top under the water (T41, D29) ———

/**
 * Each marine species' best food, left at the top of the trees under the water (Berón: «la cima bajo el agua, donde se
 * colocaría su mejor comida»), real; by the catalogue's model, as `BUCEO`. Heaps of the catalogue (models/paisaje.ts,
 * group `comida-favorita`), like the land ones' (T28).
 */
export const COMIDA_MARINA: Readonly<Record<string, ComidaFavorita>> = {
  // K8: the Arctic ones; the humpback's and the orca's, those of their Arctic populations.
  ballena: { que: "kril ártico (Thysanoessa) y capelanes", modelo: "comida-kril-artico", fuente: "real: en el oeste de Groenlandia las jorobadas se juntan donde hay kril (Thysanoessa) y capelán (Laidre et al. 2010, «Spatial associations between large baleen whales and their prey in West Greenland», Mar Ecol Prog Ser 402:269)" },
  orca: { que: "grasa de foca", modelo: "comida-grasa-foca", fuente: "real: en el Ártico canadiense las orcas cazan focas, narvales, belugas y ballenas de Groenlandia (Higdon et al. 2012, «Killer whales in the Canadian Arctic: distribution, prey items, group sizes and seasonality», Mar Mamm Sci 28:E93)" },
  "foca-anillada": { que: "bacalao polar", modelo: "comida-banco-bacalao", fuente: "real: Boreogadus saida, su presa principal (Siegstad et al. 1998, «Diet of the ringed seal in Greenland», NAMMCO Sci Publ 1:229)" },
  beluga: { que: "bacalao polar", modelo: "comida-banco-bacalao", fuente: "real: el bacalao polar y las gambas, su comida en el oeste de Groenlandia (Heide-Jørgensen & Teilmann 1994, Meddr Grønland Biosci 39:195)" },
  morsa: { que: "almejas", modelo: "comida-almejas", fuente: "real: come sobre todo almejas del fondo (Mya, Serripes, Macoma) y les sorbe el pie y los sifones (Fay 1982, North American Fauna 74)" },
};
/** K8: the best food of the marine ones in the Antarctic area (kept with its source, for a future biome: guardadas-polo.ts). */
export const COMIDA_MARINA_ANTARTICA: Readonly<Record<string, ComidaFavorita>> = {
  ballena: { que: "kril antártico", modelo: "comida-kril-enjambre", fuente: "real: las jorobadas del Antártico comen casi solo kril, Euphausia superba, y se juntan donde hay enjambres enormes (Nowacek et al. 2011, «Super-aggregations of krill and humpback whales in Wilhelmina Bay», PLoS ONE 6:e19173)" },
  orca: { que: "austromerluza antártica", modelo: "comida-austromerluza", fuente: "real: las orcas del tipo C del Antártico comen peces, sobre todo austromerluza antártica, Dissostichus mawsoni (Pitman & Ensor 2003, «Three forms of killer whales in Antarctic waters», J Cetacean Res Manage 5:131)" },
  delfin: { que: "peces y calamares", modelo: "comida-calamar", fuente: `real: el delfín mular come sobre todo peces y también calamares (${ADW("Tursiops truncatus")})` },
  foca: { que: "peces de plata antárticos", modelo: "comida-banco-plata", fuente: "real: el pez de plata, Pleuragramma antarcticum, es su presa principal en verano (Plötz 1986, «Summer diet of Weddell seals in the eastern and southern Weddell Sea», Polar Biol 6:97)" },
};

/**
 * How far off the ice each one swims along the shores, m (ours: the small ones close in, the big ones further out,
 * where it is deeper; the whales and the orcas never closer than a body length and a half).
 */
export const ORILLA_M: Readonly<Record<string, number>> = { ballena: 24, orca: 16, beluga: 14, "foca-anillada": 6, morsa: 6, delfin: 12, foca: 6 };

/**
 * The top under the water (T41): a tree's trunk is water up to half a metre under its roof (layout.ts: `trunkTop`), so
 * its top is a room of water 30 m across under the roof (and the crown, where there is one). The food hangs `comida` m
 * under the surface; the feeding zone is the top `honda` m; they breathe at the surface, in the hand of air under the
 * roof (real: a whale breathes with only its blowhole out). Ours.
 */
export const CIMA_AGUA = { bajoTecho: 0.5, comida: 7, honda: 14 } as const;

/** The water's surface at a tree's top (its trunk's water's top). */
export const superficieCima = (t: TowerShape): number => (t.column ?? t.rootHeight) - CIMA_AGUA.bajoTecho;

/**
 * Where a marine species eats at a tree's top: its own spot in the top's water, by its place among the tree's marine
 * visitors (`n`), as far out as its body (`largo`, m) lets it stay inside the trunk. Its food hangs right under it.
 */
export function sitioCimaMar(t: TowerShape, i: number, n: number, largo: number): { x: number; y: number; z: number } {
  const r = n > 1 ? Math.max(0, Math.min(6, t.trunkHalf - 1 - largo / 2)) : 0;
  const a = Math.PI / 4 + (i * 2 * Math.PI) / Math.max(1, n);
  return { x: t.x + Math.cos(a) * r, y: superficieCima(t) - CIMA_AGUA.comida, z: t.z + Math.sin(a) * r };
}

// ——— Mothers defend their young (D10) ———

/** Each species' mothers, as the real ones (fauna/domain/defensa.ts); with the gallery's behaviour that shows it. */
export const DEFENSAS_S1: Defensas = {
  Bear: { verb: "se planta delante de sus oseznos, baja la cabeza y bufa", cria: "se esconde detrás de su madre", alcanceM: 40, contraObservador: true, contraMachos: true },
  MuskOx: { verb: "forma el círculo con la manada, los cuernos hacia fuera y los terneros dentro", cria: "se mete en el círculo, pegado a su madre", alcanceM: 70, enGrupo: true, contraObservador: true },
  Walrus: { verb: "abraza a su cría y planta cara con los colmillos", cria: "se agarra a su madre", alcanceM: 40, contraObservador: true },
  Whale: { verb: "se pone entre su ballenato y el peligro y da coletazos", cria: "se pega al costado de su madre", alcanceM: 90 },
  Penguin: { verb: "defiende a su pollo a picotazos y aletazos", cria: "se esconde bajo su padre", alcanceM: 12, contraObservador: true },
  EmperorPenguin: { verb: "guarda a su pollo sobre las patas, bajo el pliegue del vientre", cria: "se mete bajo el pliegue de su madre", alcanceM: 12, contraObservador: true },
  ArcticFox: { verb: "ladra la alarma y se pone delante de sus cachorros", cria: "corre a la madriguera, detrás de su madre", alcanceM: 30, contraObservador: true },
  Wolf: { verb: "gruñe enseñando los dientes delante de sus lobeznos", cria: "se esconde detrás de su madre", alcanceM: 30, contraObservador: true },
  SnowPetrel: { verb: "escupe aceite a quien se acerca a su pollo", cria: "se agacha en la grieta", alcanceM: 6, contraObservador: true },
  // K8: the ivory gull's (the guillemot does not defend its egg: it leaves the ledge or stays put).
  IvoryGull: { verb: "chilla y se tira en picado contra quien se acerca a su nido", cria: "se agacha en el nido", alcanceM: 20, contraObservador: true },
};

/** Where each comes from (real), and the gallery's behaviour of it (fauna/data/morfologia, especie:conducta). */
export const DEFENSAS_FUENTES: Readonly<Record<string, { readonly fuente: string; readonly conducta: string }>> = {
  Bear: { fuente: "real: los machos pueden matar a las crías; la madre se planta, bufa y ataca (Wikipedia, Polar bear; Polar Bears International)", conducta: "oso-polar:defensa" },
  MuskOx: { fuente: "real: ante los lobos los adultos forman un círculo con los terneros dentro (Tener 1965; ADW Ovibos moschatus)", conducta: "buey-almizclero:circulo" },
  Walrus: { fuente: "real: la madre protege a la cría con el cuerpo y los colmillos, y se la lleva al agua (Fay 1982, North American Fauna 74)", conducta: "morsa:defensa-oso" },
  Whale: { fuente: "real: las madres protegen a sus crías de las orcas y las jorobadas acuden a coletazos (Pitman et al. 2017, Mar Mamm Sci 33:7)", conducta: "ballena:defensa" },
  Penguin: { fuente: "real: los adultos defienden a los pollos del págalo (Ainley 2002, The Adélie Penguin)", conducta: "pinguino:guarderia" },
  EmperorPenguin: { fuente: "real: el pollo pequeño vive sobre las patas del padre o la madre, bajo el pliegue (Jouventin 1975)", conducta: "pinguino-emperador:incubar-pies" },
  ArcticFox: { fuente: "real: los padres dan la alarma y los cachorros se meten en la madriguera (Audet et al. 2002, Mammalian Species 713)", conducta: "zorro-artico:defensa" },
  Wolf: { fuente: "real: la manada defiende la guarida de los lobeznos (Mech 1970, The Wolf)", conducta: "lobo-artico:defensa" },
  SnowPetrel: { fuente: "real: escupe aceite del estómago a quien se acerca al nido (Australian Antarctic Division, «Snow petrel»)", conducta: "petrel-niveo:aceite" },
  IvoryGull: { fuente: "real: ataca en picado a los zorros y a la gente que se acercan a la colonia (Mallory et al. 2008, Ivory Gull, The Birds of North America)", conducta: "gaviota-marfil:defensa" },
};
/**
 * The Arctic hare's mother does not defend her leverets (real: they lie hidden alone and she comes to suckle them once a
 * day, Aniskowicz et al. 1990); the reindeer's flee in a herd with their calves (gallery `reno:defensa-lobos`), which
 * the ecosystem's fleeing already does; the seals and the orcas have nothing that threatens their young here.
 */
export const SIN_DEFENSA = ["ArcticHare", "Reindeer", "Seal", "Orca", "RingedSeal", "Murre"] as const;

// ——— The ways ———

const land = onLand;
const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
const norm = (d: number) => ((d % 360) + 360) % 360;
/** Signed shortest turn from a to b, degrees. */
const turn = (a: number, b: number) => ((b - a + 540) % 360) - 180;

/** The channels between the caps open to the ring (no ice and no land from the centre out to it), their middle angles, degrees. */
export const CANALES: readonly number[] = (() => {
  const free: number[] = [];
  for (let a = 0; a < 360; a += 1) {
    const r = rad(a);
    let ok = true;
    for (let d = 0; d <= ANILLO_ANACONDA.r; d += 2) if (land(ANILLO_ANACONDA.x + d * Math.cos(r), ANILLO_ANACONDA.z + d * Math.sin(r))) ok = false;
    if (ok) free.push(a);
  }
  const groups: number[][] = [];
  for (const a of free) {
    const g = groups[groups.length - 1];
    if (g && a - g[g.length - 1]! <= 1) g.push(a);
    else groups.push([a]);
  }
  return groups.map((g) => (g[0]! + g[g.length - 1]!) / 2);
})();

/** The nearest channel to an angle, degrees. */
const canalDe = (a: number) => CANALES.reduce((b, c) => (Math.abs(turn(a, c)) < Math.abs(turn(a, b)) ? c : b), CANALES[0] ?? 0);

/** The shores every half degree, worked out once (site.ts orillas). */
const ORILLAS = new Map<number, ReturnType<typeof orillas>>();
const orillasA = (a: number) => {
  const k = norm(Math.round(a * 2) / 2);
  if (!ORILLAS.has(k)) ORILLAS.set(k, orillas(k));
  return ORILLAS.get(k);
};

/**
 * The shore line at angle `a` (degrees): `off` m off the inner shore (inside) or off the outer one (outside), keeping
 * clear of the shore's bumps two degrees either side; undefined over a channel.
 */
function orillaEn(a: number, off: number, fuera: boolean): number | undefined {
  let r: number | undefined;
  for (let d = -2; d <= 2; d += 0.5) {
    const o = orillasA(a + d);
    if (o) r = r === undefined ? (fuera ? o.fuera : o.dentro) : fuera ? Math.max(r, o.fuera) : Math.min(r, o.dentro);
  }
  return r === undefined ? undefined : fuera ? r + off : r - off;
}

/**
 * A marine family's way to a tree's top (T41, D29): from its home by the inner shore along it (a body's length off the
 * ice, `off`) round to the open channel nearest the tree, out along the channel, along the outer shore to the tree's
 * angle, out to its base, down under its hull to its trunk's root, up the trunk's water and to its spot at the top under
 * the water (`comer`). Over a channel's mouth it keeps its line across. Under way it cruises `hondo` m deep; the
 * breathing brings it up (domain/viajes.ts respirar). `alto`: its body's height, to pass under the hull.
 */
export function rutaOrillas(home: { x: number; y: number; z: number }, t: TowerShape, comer: { x: number; y: number; z: number }, off: number, hondo: number, alto: number, sube = true): PuntoViaje[] {
  const y = WATER_Y - hondo;
  const pts: PuntoViaje[] = [{ ...home }];
  const a0 = norm(deg(Math.atan2(home.z, home.x)));
  const aT = anguloDe(t);
  const c = canalDe(aT);
  const nadar = (r: number, a: number): PuntoViaje => ({ x: Math.cos(rad(a)) * r, y, z: Math.sin(rad(a)) * r, modo: "nadar" });
  // Along the inner shore to the channel, the short way round.
  const giro = turn(a0, c);
  let lastR = Math.hypot(home.x, home.z);
  for (let k = 1; k <= Math.ceil(Math.abs(giro)); k++) {
    const a = a0 + Math.sign(giro) * Math.min(Math.abs(giro), k);
    lastR = orillaEn(a, off, false) ?? lastR;
    pts.push(nadar(lastR, a));
  }
  // Out along the channel to the outer shores' line.
  const fueraDe = (a: number) => orillaEn(a, off, true);
  const lado = Math.sign(turn(c, aT)) || 1;
  let r1 = fueraDe(c + lado * 6) ?? fueraDe(c - lado * 6) ?? ANILLO_ANACONDA.r - ANILLO_ANACONDA.ancho / 2;
  for (let r = lastR + 4; r < r1; r += 4) pts.push(nadar(r, c));
  pts.push(nadar(r1, c));
  // Along the outer shore to the tree's angle.
  const ida = turn(c, aT);
  for (let k = 1; k <= Math.ceil(Math.abs(ida)); k++) {
    const a = c + Math.sign(ida) * Math.min(Math.abs(ida), k);
    r1 = fueraDe(a) ?? r1;
    pts.push(nadar(r1, a));
  }
  // Out to its base, down under the hull, to the trunk's axis and up its water to the top.
  const last = pts[pts.length - 1]!;
  const H = (t.base.x1 - t.base.x0) / 2;
  const dx = t.x - last.x;
  const dz = t.z - last.z;
  const d = Math.hypot(dx, dz);
  const borde = Math.max(0, d - H * Math.SQRT2 - 6);
  const n = Math.max(1, Math.ceil(borde / 8));
  for (let k = 1; k <= n; k++) pts.push({ x: last.x + (dx * borde * k) / (n * d), y, z: last.z + (dz * borde * k) / (n * d), modo: "nadar" });
  // Too big for the trunk (D175; K3: only if no tree's trunk holds it): it waits there, by the base, in the sea.
  if (!sube) return pts;
  const bajo = Math.min(TRUNK_ROOT_Y + 2, -BASE.hull - alto / 2 - 2);
  const p = pts[pts.length - 1]!;
  pts.push({ x: p.x, y: bajo, z: p.z, modo: "subir" });
  pts.push({ x: t.x, y: bajo, z: t.z, modo: "subir" });
  pts.push({ x: t.x, y: comer.y - 3, z: t.z, modo: "subir" });
  pts.push({ ...comer, modo: "subir" });
  return pts;
}

/** The middle of the caps' land and ice across the ring at angle `a` (degrees), or undefined over open water. */
function medioTierra(a: number): number | undefined {
  let lo = -1;
  let hi = -1;
  for (let d = 100; d <= 300; d += 2) {
    if (land(Math.cos(rad(a)) * d, Math.sin(rad(a)) * d)) {
      if (lo < 0) lo = d;
      hi = d;
    }
  }
  return lo < 0 ? undefined : (lo + hi) / 2;
}

/** A tree's angle round the centre, degrees. */
const anguloDe = (t: { x: number; z: number }) => norm(deg(Math.atan2(t.z, t.x)));

/**
 * The trees a land family goes to, in turns: the ones about 70° round the ring from its nest (a walk across its cap and
 * the next ones), the nearest first; never the one right by its nest (it would not cross any cap).
 */
export function torresDe(nest: { x: number; z: number }, towers: readonly { readonly id: string; readonly x: number; readonly z: number }[]): string[] {
  const a = anguloDe(nest);
  return [...towers]
    .map((t) => ({ id: t.id, d: Math.abs(turn(a, anguloDe(t))) }))
    .filter((t) => t.d > 30)
    .sort((p, q) => Math.abs(p.d - 70) - Math.abs(q.d - 70))
    .slice(0, 2)
    .map((t) => t.id);
}

/** Where a species eats on a tree's top: its own spot on the roof round the trunk, by its place in the tree's list. */
export function sitioCima(t: TowerShape, i: number, n: number): { x: number; y: number; z: number } {
  const a = Math.PI / 4 + (i * 2 * Math.PI) / Math.max(1, n);
  return { x: t.x + Math.cos(a) * 9, y: t.rootHeight, z: t.z + Math.sin(a) * 9 };
}

/**
 * A land family's way to a tree's top: from its nest along the middle of the caps and the island (swimming where the
 * ring crosses a channel), out to the tree's base, in through its ground door, up its trunk's water and out on its top
 * to its food. Flying ones go straight there, over the caps.
 */
export function rutaTierra(nest: { x: number; z: number }, t: TowerShape, comer: { x: number; y: number; z: number }, vuela: boolean): PuntoViaje[] {
  const pts: PuntoViaje[] = [{ x: nest.x, y: 0, z: nest.z }];
  if (vuela) {
    const alto = t.rootHeight + 12;
    pts.push({ x: nest.x, y: 25, z: nest.z, modo: "volar" }, { x: (nest.x + comer.x) / 2, y: alto, z: (nest.z + comer.z) / 2, modo: "volar" }, { ...comer, y: comer.y + 6, modo: "volar" }, { ...comer, modo: "volar" });
    return pts;
  }
  const a0 = anguloDe(nest);
  const a1 = anguloDe(t);
  const dir = Math.sign(turn(a0, a1)) || 1;
  const steps = Math.ceil(Math.abs(turn(a0, a1)) / 2);
  let lastR = Math.hypot(nest.x, nest.z);
  for (let k = 1; k <= steps; k++) {
    const a = a0 + dir * Math.min(Math.abs(turn(a0, a1)), k * 2);
    const m = medioTierra(a);
    const r = m ?? lastR;
    lastR = r;
    const x = Math.cos(rad(a)) * r;
    const z = Math.sin(rad(a)) * r;
    const sobre = land(x, z);
    pts.push({ x, y: sobre ? 0 : WATER_Y, z, modo: sobre ? "andar" : "nadar" });
  }
  // Out to the tree's base: across the shore and the sea to its ground door.
  const last = pts[pts.length - 1]!;
  const door = t.ground.out;
  const n = Math.max(1, Math.ceil(Math.hypot(door.x - last.x, door.z - last.z) / 8));
  for (let k = 1; k <= n; k++) {
    const x = last.x + ((door.x - last.x) * k) / n;
    const z = last.z + ((door.z - last.z) * k) / n;
    const base = k === n;
    const sobre = base || land(x, z);
    pts.push({ x, y: sobre ? 0 : WATER_Y, z, modo: sobre ? "andar" : "nadar" });
  }
  // In through the door, down into the trunk's water, up it and out on the top.
  pts.push({ x: t.ground.inner.x, y: WATER_Y - 1, z: t.ground.inner.z, modo: "nadar" });
  pts.push({ x: t.x, y: WATER_Y - 1, z: t.z, modo: "nadar" });
  pts.push({ x: t.x, y: t.rootHeight - 1.5, z: t.z, modo: "subir" });
  pts.push({ x: (t.x + comer.x) / 2, y: t.rootHeight, z: (t.z + comer.z) / 2, modo: "subir" });
  pts.push({ ...comer, modo: "andar" });
  return pts;
}

/** The grounded iceberg where it lies (paisaje.ts). */
export function varadoPose(): BergPose | undefined {
  const it = landscape().find((q) => q.model === VARADO.id);
  return it && { x: it.x, z: it.z, rot: it.rot };
}

/**
 * An Adélie's dive off the grounded iceberg: from its colony on the top down the snow ramp to the ice foot, off its edge
 * into the sea, a loop out and back, out onto the foot again with a hop and up the ramp home (real: Adélies go down to
 * the edge in groups and leap in, and leap out onto the ice: gallery `pinguino:borde-hielo`).
 */
export function rutaIcebergPinguino(home: { x: number; y: number; z: number }, at: BergPose, lado: number): PuntoViaje[] {
  const g = tabularBerg(VARADO);
  const top = WATER_Y + VARADO.freeboard;
  const foot = WATER_Y + 0.25;
  const w = (x: number, z: number, y: number, modo: ModoTramo): PuntoViaje => ({ ...toWorld({ x, z }, at), y, modo });
  const edge = -VARADO.length / 2;
  const zs = g.rampZ + lado * 4;
  return [
    { ...home },
    w(g.rampX1 + 3, zs, top, "andar"),
    w(g.rampX0, zs, foot, "andar"),
    w(edge + 1, zs, foot, "andar"),
    w(edge - 6, zs, WATER_Y - 1, "nadar"),
    w(edge - 30, g.rampZ + lado * 28, WATER_Y - 2, "nadar"),
    w(edge - 48, g.rampZ, WATER_Y - 2, "nadar"),
    w(edge - 30, g.rampZ - lado * 28, WATER_Y - 2, "nadar"),
    w(edge - 4, zs - lado * 8, WATER_Y - 0.5, "nadar"),
    w(edge + 1, zs - lado * 8, foot, "andar"),
    w(g.rampX0, zs, foot, "andar"),
    w(g.rampX1 + 3, zs, top, "andar"),
    { ...home, modo: "andar" },
  ];
}

/** A Weddell seal off the grounded iceberg hauls out on its ice foot to rest (real: they rest on ice beside the water). */
export function rutaIcebergFoca(home: { x: number; y: number; z: number }, at: BergPose, i: number): PuntoViaje[] {
  const g = tabularBerg(VARADO);
  const edge = -VARADO.length / 2;
  const z = g.rampZ - 20 - i * 6;
  return [{ ...home }, { ...toWorld({ x: edge - 3, z }, at), y: WATER_Y - 0.3, modo: "nadar" }, { ...toWorld({ x: edge + 5, z }, at), y: WATER_Y + 0.25, modo: "andar" }];
}

// ——— Every animal's journeys ———

export interface PlanViaje {
  readonly tipo: "mar" | "tierra" | "iceberg";
  /** Its ways: it takes them in turns, one each journey. */
  readonly rutas: readonly Viaje[];
  /** Where each way ends (its tree's name), for the words. */
  readonly destinos: readonly string[];
  readonly horario: Horario;
  /** Seconds behind its family's leader. */
  readonly retraso: number;
  /** Its place in the family's file (0 the leader): where it stands round the food. */
  readonly puesto: number;
  readonly buceo?: BuceoEspecie;
  readonly comida?: ComidaFavorita;
  /** T41, the marine ones: the water's surface at the top of each way's tree, where they come up to breathe. */
  readonly superficie?: readonly number[];
  /** T41: each way's tree's trunk axis (how far round the food the family fits). */
  readonly ejes?: readonly { readonly x: number; readonly z: number; readonly half: number }[];
}

/** The food left on each tree's top: one heap per species that goes there, at its spot. */
export function comederos(towers: readonly TowerShape[], animals: readonly Instance[]): { readonly model: string; readonly x: number; readonly y: number; readonly z: number; readonly rot: number; readonly name: string; readonly area: string }[] {
  const visitas = visitantes(towers, animals);
  const marinos = visitantesMar(towers, animals);
  const out: { model: string; x: number; y: number; z: number; rot: number; name: string; area: string }[] = [];
  for (const t of towers) {
    const sp = visitas.get(t.id) ?? [];
    sp.forEach((s, i) => {
      const c = COMIDA_FAVORITA[s]!;
      const p = sitioCima(t, i, sp.length);
      out.push({ model: c.modelo, ...p, rot: i, name: `Comida favorita: ${c.que}`, area: `${t.id}:techo` });
    });
    // T41: the marine ones' best food, hanging in the water at the top, right under where each eats.
    const mar = marinos.get(t.id) ?? [];
    mar.forEach((m, i) => {
      const c = COMIDA_MARINA[m]!;
      const k = escalaMar(m, animals);
      const p = sitioCimaMar(t, i, mar.length, largoMar(m) * k);
      // Under its belly: its body's half height and half a metre more, the heap's height under that.
      const y = p.y - (model(m).size.y * k) / 2 - 0.5 - model(c.modelo).size.y;
      out.push({ model: c.modelo, x: p.x, y, z: p.z, rot: i, name: `Mejor comida de ${model(m).label.toLowerCase()}: ${c.que}`, area: `${t.id}:tronco` });
    });
  }
  return out;
}

/** The longest grown body of a marine species, m (the catalogue's model: the families' adults are its size). */
const largoMar = (m: string) => model(m).size.z;
/** D82: the scale of its grown ones in the sanctuary (the outdoor rule doubles them: overrides.ts `fuera`). */
const escalaMar = (m: string, list: readonly Instance[]): number => Math.max(1, ...list.filter((i) => i.model === m).map((i) => i.scale ?? 1));

/**
 * Whether a marine species' grown body fits up a trunk's water of half side `half` with room to cross another (paso.ts
 * `fitsTrunk`: its length across with 2 m (PASSAGE.beside) at each end, two side by side with that room). D175 (Berón
 * 2026-12-15: ×2 «sin tope de 20 m»): the humpback whale swims with 30 m and does not fit the ordinary 30 m trunks; K3:
 * it fits the crown's tree's (34 m), and goes up that one.
 */
export const cabeEnTronco = (m: string, animals: readonly Instance[], half = TRUNK_HALF): boolean => fitsTrunk(swimmer(model(m), escalaMar(m, animals)), half);

/**
 * The trees a marine family goes to: those about 70° round from its home (`torresDe`) when it fits their trunks; one
 * too big for the ordinary ones (the whale, K3) goes to the trees whose trunk holds it (the crown's), the nearest
 * round first; if none does, to the usual ones, and it waits by their base (D175).
 */
function torresMar(m: string, home: { x: number; z: number }, towers: readonly TowerShape[], animals: readonly Instance[]): string[] {
  const ids = torresDe(home, towers);
  const byId = new Map(towers.map((t) => [t.id, t]));
  if (ids.every((id) => cabeEnTronco(m, animals, byId.get(id)!.trunkHalf))) return ids;
  const a = anguloDe(home);
  const caben = towers.filter((t) => cabeEnTronco(m, animals, t.trunkHalf)).sort((p, q) => Math.abs(turn(a, anguloDe(p))) - Math.abs(turn(a, anguloDe(q))));
  return caben.length ? caben.slice(0, 2).map((t) => t.id) : ids;
}

/** The marine families: by model, home and area (the dolphins' pods too), not the grounded iceberg's. */
function familiasMar(animals: readonly Instance[]): Map<string, Instance[]> {
  const mar = new Map<string, Instance[]>();
  for (const it of animals) {
    if (!it.wander || it.wander.climb || !COMIDA_MARINA[it.model] || it.area !== "mar" || /iceberg/.test(it.name ?? "")) continue;
    const k = `${it.model}|${it.wander.x.toFixed(1)}|${it.wander.z.toFixed(1)}`;
    mar.set(k, [...(mar.get(k) ?? []), it]);
  }
  return mar;
}

/** Each tree's visiting marine species, in a fixed order. */
function visitantesMar(towers: readonly TowerShape[], animals: readonly Instance[]): Map<string, string[]> {
  const v = new Map<string, string[]>();
  for (const [k, xs] of familiasMar(animals)) {
    const byId = new Map(towers.map((t) => [t.id, t]));
    for (const id of torresMar(xs[0]!.model, xs[0]!.wander!, towers, animals)) {
      if (!cabeEnTronco(xs[0]!.model, animals, byId.get(id)!.trunkHalf)) continue;
      const list = v.get(id) ?? [];
      const m = k.split("|")[0]!;
      if (!list.includes(m)) v.set(id, [...list, m]);
    }
  }
  for (const list of v.values()) list.sort();
  return v;
}

/** The land families: by species and nest (the centre of their territory). */
function familiasTierra(animals: readonly Instance[]): Map<string, Instance[]> {
  const fam = new Map<string, Instance[]>();
  for (const it of animals) {
    if (!it.life || !it.wander || it.wander.climb || it.area !== "fauna" || !COMIDA_FAVORITA[it.life.species]) continue;
    const k = `${it.life.species}|${it.wander.x.toFixed(1)}|${it.wander.z.toFixed(1)}`;
    fam.set(k, [...(fam.get(k) ?? []), it]);
  }
  return fam;
}

/** Each tree's visiting species, in a fixed order. */
function visitantes(towers: readonly TowerShape[], animals: readonly Instance[]): Map<string, string[]> {
  const v = new Map<string, string[]>();
  for (const [k, xs] of familiasTierra(animals)) {
    const w = xs[0]!.wander!;
    for (const id of torresDe(w, towers)) {
      const list = v.get(id) ?? [];
      const sp = k.split("|")[0]!;
      if (!list.includes(sp)) v.set(id, [...list, sp]);
    }
  }
  for (const list of v.values()) list.sort();
  return v;
}

/** Everyone's journeys, by instance: the marine families, the land families and the grounded iceberg's dwellers. */
export function planViajes(instances: readonly Instance[], towers: readonly TowerShape[]): Map<Instance, PlanViaje> {
  const plan = new Map<Instance, PlanViaje>();
  const byId = new Map(towers.map((t) => [t.id, t]));
  const visitas = visitantes(towers, instances);
  // The land families.
  for (const [k, xs] of familiasTierra(instances)) {
    const sp = k.split("|")[0]!;
    const w = xs[0]!.wander!;
    const v = VELOCIDADES[sp]!;
    const ids = torresDe(w, towers);
    const rutas = ids.map((id) => {
      const t = byId.get(id)!;
      const list = visitas.get(id)!;
      return viaje(rutaTierra(w, t, sitioCima(t, list.indexOf(sp), list.length), v.volar > 0), v);
    });
    const largo = Math.max(...rutas.map((r) => r.duracion));
    const horario = { cadaS: Math.max(HORARIO_TIERRA.cadaS, 2 * largo + HORARIO_TIERRA.estanciaS + 120), estanciaS: HORARIO_TIERRA.estanciaS, vuelve: true, desfaseS: Math.floor(hash01(Math.round(w.x * 7 + w.z), 3) * HORARIO_TIERRA.cadaS) };
    // The adults first (the leader, the mothers), then the young each right behind; a body and a half apart.
    const orden = [...xs].sort((a, b) => (a.life!.mother === undefined ? 0 : 1) - (b.life!.mother === undefined ? 0 : 1));
    orden.forEach((it, i) => plan.set(it, { tipo: "tierra", rutas, destinos: ids.map((id) => byId.get(id)!.building), horario, retraso: (i * 3) / Math.max(0.3, v.andar), puesto: i, comida: COMIDA_FAVORITA[sp]! }));
  }
  // The marine families (and the dolphins' pods, T41): by the shores to two trees' tops under the water, in turns.
  const visitasMar = visitantesMar(towers, instances);
  for (const [k, xs] of familiasMar(instances)) {
    const m = xs[0]!.model;
    const b = BUCEO[m]!;
    const w = xs[0]!.wander!;
    const seed = Math.round(Math.abs(w.x * 13 + w.z * 7)) + k.length;
    const home = { x: w.x, y: WATER_Y - b.hondoM, z: w.z };
    const ids = torresMar(m, w, towers, instances);
    const k0 = escalaMar(m, instances);
    const d = { z: model(m).size.z * k0, y: model(m).size.y * k0 };
    const rutas = ids.map((id) => {
      const t = byId.get(id)!;
      const list = visitasMar.get(id) ?? [];
      return viaje(rutaOrillas(home, t, sitioCimaMar(t, list.indexOf(m), list.length, d.z), ORILLA_M[m] ?? 10, b.hondoM, d.y, cabeEnTronco(m, instances, t.trunkHalf)), { andar: b.crucero, nadar: b.crucero, subir: b.crucero, volar: b.crucero });
    });
    const largo = Math.max(...rutas.map((r) => r.duracion));
    const horario = { cadaS: Math.max(HORARIO_MAR.cadaS, 2 * largo + HORARIO_MAR.estanciaS + 120), estanciaS: HORARIO_MAR.estanciaS, vuelve: true, desfaseS: Math.floor(hash01(seed, 2) * HORARIO_MAR.cadaS) };
    const orden = [...xs].sort((a, c) => (a.life?.mother === undefined ? 0 : 1) - (c.life?.mother === undefined ? 0 : 1));
    const superficie = ids.map((id) => superficieCima(byId.get(id)!));
    const ejes = ids.map((id) => ({ x: byId.get(id)!.x, z: byId.get(id)!.z, half: byId.get(id)!.trunkHalf }));
    orden.forEach((it, i) => plan.set(it, { tipo: "mar", rutas, destinos: ids.map((id) => byId.get(id)!.building), horario, retraso: (i * 8) / b.crucero, puesto: i, buceo: b, comida: COMIDA_MARINA[m]!, superficie, ejes }));
  }
  // The grounded iceberg: its guillemots (K8; the Adélies until then) dive in threes, its ringed seals in the water haul out.
  const at = varadoPose();
  if (at) {
    let n = 0;
    let s = 0;
    for (const it of instances) {
      if (!it.wander || !/iceberg varado/.test(it.name ?? "")) continue;
      const home = { x: it.wander.x, y: it.y, z: it.wander.z };
      if (it.model === "arao") {
        const grupo = Math.floor(n / 3);
        const r = viaje(rutaIcebergPinguino(home, at, grupo % 2 ? 1 : -1), { andar: 0.6, nadar: 2.2, subir: 1, volar: 0 });
        plan.set(it, { tipo: "iceberg", rutas: [r], destinos: ["el mar junto al iceberg"], horario: { cadaS: Math.max(HORARIO_ICEBERG.cadaS, r.duracion + 120), estanciaS: 0, vuelve: false, desfaseS: grupo * 211 }, retraso: (n % 3) * 4, puesto: n % 3, buceo: BUCEO.arao! });
        n++;
      } else if (it.model === "foca-anillada" && it.area === "mar") {
        const r = viaje(rutaIcebergFoca(home, at, s), { andar: 0.4, nadar: 1.2, subir: 1, volar: 0 });
        plan.set(it, { tipo: "iceberg", rutas: [r], destinos: ["el pie de hielo del iceberg"], horario: { cadaS: HORARIO_ICEBERG.cadaS, estanciaS: HORARIO_ICEBERG.estanciaS, vuelve: true, desfaseS: 120 + s * 300 }, retraso: 0, puesto: 0 });
        s++;
      }
    }
  }
  return plan;
}
