import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";
import { SABANA_SERENGETI } from "@modules/sanctuary-one/data/sabana-serengeti";

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const ADW = (p: string): string => `Animal Diversity Web, https://animaldiversity.org/accounts/${p}/`;

export interface FaunaSabMap {
  readonly id: string;
  readonly nombre: string;
  /** Feminine article in Spanish (una cebra, una jirafa…). */
  readonly una: boolean;
  /** Where it moves: on the ground, or in the water too (the hippo by day). */
  readonly medio: "tierra" | "anfibio";
  readonly fuente: string;
}

/**
 * LA FAUNA DE LA SABANA NUEVA (SAB-MAP-001, hábitats FAU-001 … 022). De las especies del dossier, las que la librería
 * tiene en detalle: las diez de la sabana recreada y el cocodrilo del Nilo (fauna/data/morfologia/santuario1-sabana.ts)
 * y, desde SM4b, las que se van añadiendo para ella (fauna/data/morfologia/sabana-map.ts y sabana-map-2.ts): el
 * facóquero, el rinoceronte negro y el avestruz; el leopardo, el licaón y el babuino. Las demás (aves, reptiles,
 * anfibios, insectos y fauna acuática) esperan su ficha (docs/pendientes.md SM4b): la guarda de fauna no deja poner un
 * animal sin forma ni conducta.
 */
export const FAUNA_SAB_MAP: readonly FaunaSabMap[] = [
  { id: "leon", nombre: "León", una: false, medio: "tierra", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Lion; Africa Dream Safaris, «Gol Kopjes» (en el Serengeti este, a ~30 min de Naabi Hill: islas de granito en llanuras planas enriquecidas por la ceniza volcánica; la manada de leones de Gol usa uno de los kopjes como guarida; muchos guepardos en la estación de lluvias; la migración, de noviembre a febrero), https://africadreamsafaris.com/region/gol-kopjes; Wikipedia, https://en.wikipedia.org/wiki/Serengeti (los kopjes: granito precámbrico que asoma en la llanura de ceniza)" },
  { id: "guepardo", nombre: "Guepardo", una: false, medio: "tierra", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Cheetah; Wikipedia, https://en.wikipedia.org/wiki/Macrotermes (los termiteros de Macrotermes: montículos de 1–3 m de alto y varios m de ancho; los guepardos los usan de atalaya); Caro 1994, «Cheetahs of the Serengeti Plains» (las madres esconden las crías en hierba alta o en kopjes las primeras ~8 semanas y cambian de escondite cada pocos días)" },
  { id: "hiena-manchada", nombre: "Hiena manchada", una: true, medio: "tierra", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Spotted_hyena (madriguera comunal: varias bocas de antiguas madrigueras de oricteropo o facóquero ampliadas, túneles demasiado estrechos para los adultos de otros animales; las crías se quedan en ella hasta ~8 meses); Kruuk 1972, «The Spotted Hyena» (Serengeti y Ngorongoro)" },
  { id: "elefante-africano", nombre: "Elefante africano", una: false, medio: "tierra", fuente: "Wikipedia, https://en.wikipedia.org/wiki/African_bush_elephant; Wikipedia, https://en.wikipedia.org/wiki/Waterhole (las charcas de la sabana: se llenan en las lluvias, se encogen en la seca y en ellas beben todos al atardecer); Key Biodiversity Areas, «Lake Natron and Engaruka basin» (6994): https://www.keybiodiversityareas.org/site/factsheet/6994" },
  { id: "jirafa", nombre: "Jirafa masái", una: true, medio: "tierra", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Masai_giraffe; Wikipedia, https://en.wikipedia.org/wiki/Vachellia_tortilis (la acacia de parasol: copa plana de hasta 20 m de ancho, 4–20 m de alta, espinas rectas y ganchudas; las jirafas comen sus hojas); Wikipedia, https://en.wikipedia.org/wiki/Acacia_drepanolobium (la acacia silbadora de las zonas con suelo negro)" },
  { id: "nu", nombre: "Ñu azul", una: false, medio: "tierra", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Blue_wildebeest; Wikipedia, https://en.wikipedia.org/wiki/Serengeti (las llanuras de hierba corta del sureste, sobre la ceniza del Ngorongoro y del Lengai: donde los ñus paren de enero a marzo); Estes 2014, «The Serengeti's Big Cats» y «The Gnu's World» (la parición: el 80 % en 2–3 semanas de febrero)" },
  { id: "cebra", nombre: "Cebra de llanura", una: true, medio: "tierra", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Plains_zebra" },
  { id: "gacela-thomson", nombre: "Gacela de Thomson", una: true, medio: "tierra", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Thomson%27s_gazelle; Wikipedia, https://en.wikipedia.org/wiki/Serengeti (las llanuras de hierba corta del sureste, sobre la ceniza del Ngorongoro y del Lengai: donde los ñus paren de enero a marzo); Estes 2014, «The Serengeti's Big Cats» y «The Gnu's World» (la parición: el 80 % en 2–3 semanas de febrero)" },
  { id: "bufalo-cafre", nombre: "Búfalo cafre", una: false, medio: "tierra", fuente: "Wikipedia, https://en.wikipedia.org/wiki/African_buffalo" },
  { id: "hipopotamo", nombre: "Hipopótamo", una: false, medio: "anfibio", fuente: "Wikipedia, https://en.wikipedia.org/wiki/Hippopotamus; Wikipedia, https://en.wikipedia.org/wiki/Waterhole (las charcas de la sabana: se llenan en las lluvias, se encogen en la seca y en ellas beben todos al atardecer); Key Biodiversity Areas, «Lake Natron and Engaruka basin» (6994): https://www.keybiodiversityareas.org/site/factsheet/6994" },
  { id: "cocodrilo-nilo", nombre: "Cocodrilo del Nilo", una: false, medio: "anfibio", fuente: W("Nile_crocodile") },
  { id: "rinoceronte-negro", nombre: "Rinoceronte negro", una: false, medio: "tierra", fuente: `${ADW("Diceros_bicornis")}; ${W("Black_rhinoceros")}` },
  { id: "facoquero", nombre: "Facóquero", una: false, medio: "tierra", fuente: `${ADW("Phacochoerus_africanus")}; ${W("Common_warthog")}` },
  { id: "avestruz", nombre: "Avestruz", una: false, medio: "tierra", fuente: `${ADW("Struthio_camelus")}; ${W("Common_ostrich")}` },
  { id: "leopardo-africano", nombre: "Leopardo", una: false, medio: "tierra", fuente: `${ADW("Panthera_pardus")}; ${W("Leopard")}` },
  { id: "licaon", nombre: "Licaón", una: false, medio: "tierra", fuente: `${ADW("Lycaon_pictus")}; ${W("African_wild_dog")}` },
  { id: "babuino", nombre: "Babuino", una: false, medio: "tierra", fuente: `${ADW("Papio_anubis")}; ${W("Olive_baboon")}` },
];

/**
 * How the kinds this savanna adds treat a person (real, with source; the distances, licence as in the Serengeti's). The
 * warthog flees; only the sow with piglets, or one cornered, charges. The black rhino sees poorly and charges at what
 * it cannot make out, often to stop short. The ostrich keeps away and runs; cornered, or the cock with his chicks, it
 * kicks forward. The leopard avoids people and turns on one only when threatened (here: cornered, or by its cubs). The
 * wild dog withdraws; its rare attacks are of one cornered or defending its den. The baboon is not timid: it lets her
 * near, warns with a yawn that shows its canines and bites if she keeps crowding it.
 */
const TRATOS_PROPIOS: Readonly<Record<string, TratoHumano>> = {
  facoquero: {
    sinMotivo: "huye", motivos: ["crias", "acorralado"], medios: ["tierra"], avisoM: 15, ataqueM: 5, avisoS: 3, cargaMs: 13, faroles: 1,
    aviso: "gruñe, eriza la crin y baja la cabeza con los colmillos hacia ti", ataque: "carga y te golpea con los colmillos de abajo arriba", dano: { kind: "herida", severidad: 0.35 },
    acoso: { golpes: 2, cadenciaS: 2, como: "te da otra cabezada con los colmillos", despues: "se-marcha" },
    fuente: `${W("Common_warthog")} (su defensa es huir, a 48 km/h; la madre defiende a sus crías cargando, y llega a herir a depredadores grandes); ${ADW("Phacochoerus_africanus")} («injures humans»; evita a las personas); distancias, licencia`, reality: "real",
  },
  avestruz: {
    sinMotivo: "huye", motivos: ["crias", "acorralado"], medios: ["tierra"], avisoM: 20, ataqueM: 6, avisoS: 3, cargaMs: 15, faroles: 1,
    aviso: "abre las alas, alza la cola y viene hacia ti a zancadas", ataque: "te da una patada hacia delante con la uña del dedo grande", dano: { kind: "herida", severidad: 0.6 },
    acoso: { golpes: 2, cadenciaS: 2, como: "te cocea otra vez", despues: "se-marcha" },
    fuente: `${W("Common_ostrich")} («Common ostriches typically avoid humans in the wild»; «very aggressive when threatened, especially if cornered»; «slashing kicks with their powerful feet»; «Their legs can only kick forward»; dos o tres ataques graves al año en la zona de Oudtshoorn, donde se crían); ${ADW("Struthio_camelus")} («if cornered they can deliver a powerful blow with their legs»); distancias, licencia`, reality: "real",
  },
  "leopardo-africano": {
    sinMotivo: "huye", motivos: ["crias", "acorralado"], medios: ["tierra"], avisoM: 25, ataqueM: 8, avisoS: 4, cargaMs: 16, faroles: 1,
    aviso: "gruñe y bufa con las orejas pegadas y enseña los colmillos", ataque: "salta sobre ti y te muerde buscando el cuello", dano: { kind: "herida", severidad: 0.55, mordedura: true },
    acoso: { golpes: 3, cadenciaS: 2, como: "te sujeta y te muerde otra vez", despues: "se-marcha" },
    fuente: `${W("Leopard_attack")} («While leopards generally avoid humans»; «leopards typically bite their prey's throat or the nape of the neck»); ${W("Leopard")} («may be emboldened to attack people or other animals when threatened»; «They can run at over 58 km/h»); ${ADW("Panthera_pardus")} («growling, roaring, and spitting when aggravated»); que la amenaza sea verse acorralado o con los cachorros cerca, y las distancias, licencia`, reality: "real",
  },
  licaon: {
    sinMotivo: "huye", motivos: ["crias", "acorralado"], medios: ["tierra"], avisoM: 15, ataqueM: 5, avisoS: 4, cargaMs: 18, faroles: 1,
    aviso: "gruñe con la cabeza baja y las orejas pegadas, delante de su madriguera", ataque: "se lanza y te muerde la pierna", dano: { kind: "herida", severidad: 0.35, mordedura: true },
    acoso: { golpes: 2, cadenciaS: 2, como: "te muerde otra vez", despues: "se-marcha" },
    fuente: `IFAW, https://www.ifaw.org/animals/african-wild-dogs (ante la gente se retira; sus ataques, raros, son de un animal acorralado, provocado o que defiende su madriguera o su presa); National Geographic 2012, https://www.nationalgeographic.com/animals/article/121105-african-wild-dogs-pittsburgh-zoo-animals-science (los investigadores de campo: en libertad nunca los han amenazado); ${W("African_wild_dog")} (66 km/h; ni esta ni Animal Diversity Web recogen ataques a personas); distancias, licencia`, reality: "real",
  },
  babuino: {
    sinMotivo: "tolera", motivos: ["invadido", "acorralado"], medios: ["tierra"], avisoM: 8, ataqueM: 3, avisoS: 4, cargaMs: 11, faroles: 2,
    aviso: "te mira fijo y bosteza despacio, enseñando los colmillos", ataque: "carga y te muerde con los colmillos", dano: { kind: "herida", severidad: 0.45, mordedura: true },
    acoso: { golpes: 2, cadenciaS: 2, como: "te muerde otra vez", despues: "se-marcha" },
    fuente: `${ADW("Papio_anubis")} («can attack and injure humans if provoked»; «not particularly timid of humans»; «Canine tooth display through a tension yawn»; «Males have large canine teeth»); distancias, velocidad y amagos, licencia`, reality: "real",
  },
  "rinoceronte-negro": {
    sinMotivo: "huye", motivos: ["invadido", "crias"], medios: ["tierra"], avisoM: 30, ataqueM: 12, avisoS: 4, cargaMs: 15, faroles: 2,
    aviso: "resopla, levanta la cola y gira las orejas hacia ti", ataque: "carga con el cuerno por delante y te voltea", dano: { kind: "herida", severidad: 0.7 },
    carino: "ramonea a tu lado sin levantar la cabeza",
    acoso: { golpes: 2, cadenciaS: 3, como: "da la vuelta y te embiste otra vez", despues: "se-marcha" },
    fuente: `${ADW("Diceros_bicornis")} (ve a 25–30 m; asustado suele huir y luego vuelve con cargas de curiosidad: «many charges by black rhinos towards humans and their vehicles turn into innocent advances, some may cause injury or death»); ${W("Black_rhinoceros")} (55 km/h); distancias, licencia`, reality: "real",
  },
};

/** How each treats a person: the Serengeti's same dealings for its same animals (never copies), and this savanna's own. */
export const TRATOS_SAB_MAP: Readonly<Record<string, TratoHumano>> = Object.fromEntries(
  FAUNA_SAB_MAP.flatMap((f) => {
    const t = SABANA_SERENGETI.tratos[f.id] ?? TRATOS_PROPIOS[f.id];
    return t ? [[f.id, t]] : [];
  }),
);

export const nombreFauna = (especie: string): string => FAUNA_SAB_MAP.find((f) => f.id === especie)?.nombre ?? especie;
