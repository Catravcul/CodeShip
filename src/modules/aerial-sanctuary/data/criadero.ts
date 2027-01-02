import { fact } from "./sources";

/**
 * THE BREEDING FLOOR OF THE GIANT INSECTS (Berón 2026-11-28: «sobre la isla he visto un criadero de insectos y también
 * he visto que existe el piso de criadero de sanctuary1, solo deberíamos tener el de sanctuary1 pero con sus contenidos
 * cambiado/adaptado para los insectos gigantes»; docs/design/santuario3-estructura.md §5). The island's own room is
 * retired: the breeding is done on sanctuary 1's cría floor as built in the hall (data/montana.ts), the same plan and
 * code, each piece swapped for its counterpart (sanctuary-one/data/models/criadero-insectos.ts): the giants are drawn
 * to it by the bait each likes, and those that come are taught (von Frisch's sugar-water conditioning).
 */
export const CRIADERO = {
  /** The cría floor of sanctuary 1's Servicios tower (site.ts «Cría y carne cultivada»), as the hall names it. */
  area: "servicios:piso-4",
  /** Sanctuary 1's piece → the insects' (model ids of the shared catalogue). */
  swaps: {
    "cria-recinto-oseznos": "criadero-recinto-fruta",
    "cria-recinto-focas": "criadero-recinto-nectar",
    "cria-recinto-pinguinos": "criadero-recinto-polen",
    "cria-recinto-cachorros": "criadero-recinto-educacion",
    osezno: "drosophila",
    "cria-foca": "mosca",
    "polluelo-pinguino": "mariquita",
    "cachorro-malamute": "abeja",
    "cria-cocina-leche": "criadero-cocina-concentrado",
    "cria-pizarra": "criadero-pizarra",
  } as Readonly<Record<string, string>>,
  /** Renamed pieces of the floor (by their sanctuary 1 name). */
  names: { "Almacén de cría": "Almacén del concentrado: azúcar, miel y tortas de polen" } as Readonly<Record<string, string>>,
} as const;

const W = (page: string) => `https://en.wikipedia.org/wiki/${page}`;

/**
 * WHAT DRAWS EACH GIANT TO THE BREEDING FLOOR (real: what each feeds on as an adult, the baits of beekeepers and of
 * insect traps). Every insect of the hall has one (criadero.test.ts).
 */
export const ATTRACTANTS = fact<Readonly<Record<string, string>>>(
  {
    abeja: "jarabe de azúcar 1:1 (néctar) y tortas de polen",
    abejorro: "jarabe de azúcar (néctar)",
    mariposa: "néctar y fruta madura",
    saltamontes: "hierba fresca",
    drosophila: "fruta que fermenta",
    mosca: "jarabe de azúcar y estiércol",
    cucaracha: "fruta y restos",
    carronero: "carroña",
    pelotero: "estiércol",
    mariquita: "pulgones y polen",
    crisopa: "melaza y polen",
    sirfido: "néctar y polen",
    hormiga: "miel y melaza",
    asilido: "otros insectos (no viene al cebo: se le educa en la percha)",
    libelula: "otros insectos al vuelo (no viene al cebo)",
    mantis: "otros insectos (no viene al cebo)",
    avispon: "miel, fruta y proteína",
  },
  "real",
  `${W("Beekeeping")} (jarabe y tortas de polen); ${W("Fly_trap")} (fruta que fermenta, azúcar); ${W("Asian_hornet")} (trampas de cerveza y azúcar; caza abejas); ${W("Formica")} (melaza de los pulgones); la dieta de cada especie: data/bioma.ts`,
);
