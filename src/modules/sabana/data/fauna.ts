import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";
import { FAUNA_LENGAI, type FaunaLengai } from "@modules/lengai/data/lengai";
import { SABANA_SERENGETI } from "@modules/sanctuary-one/data/sabana-serengeti";

const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const ADW = (p: string): string => `Animal Diversity Web, https://animaldiversity.org/accounts/${p}/`;

/**
 * LA FAUNA DE LA SABANA NUEVA (SAB-MAP-001, hábitats FAU-001 … 022). De las especies del dossier, las que la librería
 * tiene en detalle: las diez de la sabana recreada y el cocodrilo del Nilo (fauna/data/morfologia/santuario1-sabana.ts)
 * y, desde SM4b, las que se van añadiendo para ella (fauna/data/morfologia/sabana-map.ts): el facóquero y el rinoceronte
 * negro. Las demás (leopardos, licaones, avestruces, babuinos, aves, reptiles, anfibios e insectos) esperan su ficha
 * (docs/pendientes.md SM4b): la guarda de fauna no deja poner un animal sin forma ni conducta.
 */
export const FAUNA_SAB_MAP: readonly FaunaLengai[] = [
  ...FAUNA_LENGAI,
  { id: "cocodrilo-nilo", nombre: "Cocodrilo del Nilo", una: false, medio: "anfibio", fuente: W("Nile_crocodile") },
  { id: "rinoceronte-negro", nombre: "Rinoceronte negro", una: false, medio: "tierra", fuente: `${ADW("Diceros_bicornis")}; ${W("Black_rhinoceros")}` },
  { id: "facoquero", nombre: "Facóquero", una: false, medio: "tierra", fuente: `${ADW("Phacochoerus_africanus")}; ${W("Common_warthog")}` },
  { id: "avestruz", nombre: "Avestruz", una: false, medio: "tierra", fuente: `${ADW("Struthio_camelus")}; ${W("Common_ostrich")}` },
];

/**
 * How the kinds this savanna adds treat a person (real, with source; the distances, licence as in the Serengeti's). The
 * warthog flees; only the sow with piglets, or one cornered, charges. The black rhino sees poorly and charges at what
 * it cannot make out, often to stop short. The ostrich keeps away and runs; cornered, or the cock with his chicks, it
 * kicks forward.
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
