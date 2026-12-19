import type { Amistosa, AtaqueDef, CriaturaDuelo, Lado } from "@modules/duelo-amistoso/domain/duelo";
import type { Accion as AccionMorf } from "@modules/fauna/data/morfologia/conductas";
import { effectivePower, predatorPower } from "@modules/fauna/domain/predation";
import type { Reality } from "@core/reality";
import { TRAITS } from "./rasgos";
import { LOBO_SOLITARIO } from "./site";

/**
 * LOS PODEROSOS DEL SANTUARIO 1 (T22; Berón 2026-12-07 17:53: «en el santuario 1 los retos son hacia los más poderosos:
 * el oso, la orca y la ballena»; 18:02: «la orca podría pasar a ser el más fuerte si… entra toda la manada en el juego
 * atacando a la vez… los lobos también atacan en packs»; 18:31: «el más débil es el duelo contra un lobo solitario»;
 * la ballena, solitaria: «se pelean entre sí pero no atacan en grupo»; docs/design/duelo-amistoso.md §Santuario 1).
 * Cold Sanctuary (docs/sistemas/progresion-santuarios.md §5): «un humano sale de su santuario solo cuando su poder supera
 * al animal más poderoso de ese santuario».
 *
 * Seis retos: el lobo solitario, el oso polar, la morsa y la ballena jorobada, solos; la manada de lobos árticos y la
 * manada de orcas, en grupo (`duelo-amistoso/domain/grupo.ts`). **El poder de un reto** es el del individuo (Cold
 * Sanctuary s1n1: ballena 2,37, orca 2,24, morsa 2,13, oso polar 1,93; el lobo no está en esa tabla: se infiere) sumado
 * al de sus aliados como en Cold Sanctuary (`Predation.EffectivePower`, `fauna/domain/predation.ts` `effectivePower`:
 * cada aliado suma su poder × el `packFactor` de su especie, data/rasgos.ts: orca y lobo 0,8, cazan coordinados). Con
 * los números, de menos a más: lobo solitario 1,48, oso 1,93, morsa 2,13, ballena 2,37, manada de lobos (6) 7,4 y
 * manada de orcas (5) 9,41.
 *
 * Los números del duelo son nuestros (licencia de juego): la tensión crece con el poder del individuo; en un grupo, cada
 * miembro lleva parte de ella y ataca más despacio (los ataques del grupo se reparten entre todos).
 */
export type PoderosoId = "lobo-solitario" | "oso-polar" | "morsa" | "ballena" | "lobos" | "orcas";

/** Dónde se juega: en el hielo o la tundra (ella a pie), en la costa (a pie o nadando) o en el agua (ella nadando). */
export type Medio = "hielo" | "tierra" | "costa" | "agua";

export interface Grupo {
  /** Su tamaño real (el de su poder; en el santuario lo da el ajuste «Animales por persona», data/layout.ts). */
  readonly n: number;
  readonly fuente: string;
  /** Cuánto suma cada aliado (el `packFactor` de su especie en data/rasgos.ts) y por qué. */
  readonly coordinacion: number;
  readonly como: string;
}

export interface Poderoso {
  readonly id: PoderosoId;
  /** La especie en la fauna del santuario 1 (data/site.ts NESTS, data/rasgos.ts). */
  readonly especie: string;
  /** Su modelo del catálogo y su esqueleto de la librería de morfología. */
  readonly morf: string;
  readonly nombre: string;
  /** Con artículo: «la manada de orcas». */
  readonly el: string;
  /** El poder de uno (Cold Sanctuary, o inferido) y de dónde sale. */
  readonly individuo: { readonly poder: number; readonly fuente: string; readonly reality: Reality };
  readonly grupo?: Grupo;
  /** El poder del reto: el del individuo con sus aliados (Cold Sanctuary `EffectivePower`). */
  readonly poder: number;
  readonly medio: Medio;
  /** Un individuo en el duelo (en un grupo, cada miembro es este, repartido: application/poderosos.ts `dueloDe`). */
  readonly duelo: CriaturaDuelo;
  /** Su premio comestible: lo que come de verdad. */
  readonly premio: { readonly que: string; readonly fuente: string; readonly reality: Reality };
  /** Lo que más le gusta como respuesta amistosa, por qué y con qué fuente. */
  readonly gusta: { readonly respuesta: Amistosa; readonly por: string; readonly fuente: string; readonly reality: Reality };
  readonly fuenteAtaques: string;
  /** Cuándo está relajado (y acepta jugar sin vínculo): los hábitos de su etograma (data/etograma.ts) que empiezan así. */
  readonly relajado: readonly string[];
  /** Sus gestos de la librería de morfología (conductas-poses.ts): esperando, comiendo el premio y al quedar vinculado. */
  readonly gestos: { readonly espera: AccionMorf; readonly premio: AccionMorf; readonly vinculado: AccionMorf };
  /** Solo el de su nido (el lobo solitario, data/site.ts LOBO_SOLITARIO); sin él, los de su especie fuera de esos nidos. */
  readonly nido?: { readonly x: number; readonly z: number };
}

export const PODER_FUENTE = "Cold Sanctuary, docs/sistemas/progresion-santuarios.md §5 (s1n1: ballena 2,37, orca 2,24, morsa 2,13, oso polar 1,93; `SanctuaryPower`, `Predation.Power`)";

/** El poder de Cold Sanctuary de los que están en su tabla. */
const CS: Readonly<Record<string, number>> = { Whale: 2.37, Orca: 2.24, Walrus: 2.13, Bear: 1.93 };
/**
 * El lobo no está en la tabla de Cold Sanctuary: su poder con nuestra misma fórmula (`predatorPower`, la de
 * `Predation.Power`, con data/rasgos.ts) llevado a su escala por la razón media de los cuatro que sí están.
 */
const ESCALA_CS = Object.entries(CS).reduce((s, [sp, v]) => s + v / predatorPower(TRAITS[sp]!), 0) / Object.keys(CS).length;
const poderUno = (sp: string): number => CS[sp] ?? Math.round(predatorPower(TRAITS[sp]!) * ESCALA_CS * 100) / 100;
/** El de un grupo de `n`: el suyo con `n − 1` aliados de su especie (`effectivePower`), en la escala de Cold Sanctuary. */
const poderGrupo = (sp: string, n: number): number => {
  const t = TRAITS[sp]!;
  const k = effectivePower(t, 1, Array.from({ length: n - 1 }, () => ({ traits: t, scale: 1 }))) / predatorPower(t);
  return Math.round(poderUno(sp) * k * 100) / 100;
};

type G = [id: string, nombre: string, lado: Lado, gesto: AccionMorf, fuerza: number, aviso: number, extra?: { bloqueable?: false; coordinado?: true }];
const golpes = (id: string, gs: readonly G[]): AtaqueDef[] => gs.map(([a, nombre, lado, gesto, fuerza, aviso, x]) => ({ id: `${id}-${a}`, nombre, tipo: "golpe", fuerza, aviso, lado, gesto, ...(x ?? {}) }));
const tension = (poder: number) => Math.round(poder * 0.8 * 100) / 100;
const PESO = { bloqueable: false } as const;
const JUNTOS = { bloqueable: false, coordinado: true } as const;

const oso: Poderoso = {
  id: "oso-polar",
  especie: "Bear",
  morf: "oso-polar",
  nombre: "Oso polar",
  el: "el oso polar",
  individuo: { poder: poderUno("Bear"), fuente: PODER_FUENTE, reality: "licencia" },
  poder: poderUno("Bear"),
  medio: "hielo",
  duelo: {
    id: "oso-polar",
    nombre: "el oso polar",
    tension: tension(1.93),
    ritmo: 2.8,
    paciencia: 1.3,
    gusta: "juego",
    premio: "un trozo de grasa de foca",
    ataques: golpes("oso-polar", [
      ["zarpazo-izq", "Zarpazo", "izquierda", "luchar", 0.12, 1.0],
      ["alza", "Se alza y te empuja", "frente", "erguido", 0.13, 1.2],
      ["zarpazo-der", "Zarpazo", "derecha", "luchar", 0.12, 1.0],
      ["embestida", "Embestida", "frente", "embestir", 0.16, 1.3, PESO],
    ]),
  },
  premio: { que: "grasa de foca o pescado", fuente: "Stirling & Archibald 1977, J Fish Res Board Can 34:1126 (come sobre todo la grasa de la foca anillada); en los zoos, pescado y carne", reality: "real" },
  gusta: { respuesta: "juego", por: "los machos adultos juegan a luchar de pie, con zarpazos suaves, durante horas", fuente: "Latour 1981, Can J Zool 59:1775 (juego social de osos polares machos adultos)", reality: "real" },
  fuenteAtaques: "Latour 1981, Can J Zool 59:1775 (se alzan sobre las patas traseras y se empujan y dan zarpazos jugando); Stirling 1988, Polar Bears (la embestida)",
  relajado: ["descansa", "come"],
  gestos: { espera: "alerta", premio: "comer", vinculado: "tumbado" },
};

const morsa: Poderoso = {
  id: "morsa",
  especie: "Walrus",
  morf: "morsa",
  nombre: "Morsa",
  el: "la morsa",
  individuo: { poder: poderUno("Walrus"), fuente: PODER_FUENTE, reality: "licencia" },
  poder: poderUno("Walrus"),
  medio: "costa",
  duelo: {
    id: "morsa",
    nombre: "la morsa",
    tension: tension(2.13),
    ritmo: 3.4,
    paciencia: 1.4,
    gusta: "caricia",
    premio: "un puñado de almejas",
    ataques: golpes("morsa", [
      ["colmillo-izq", "Colmillazo", "izquierda", "amenaza", 0.14, 1.2],
      ["colmillo-der", "Colmillazo", "derecha", "amenaza", 0.14, 1.2],
      ["peso", "Todo su peso encima", "frente", "embestir", 0.18, 1.5, PESO],
    ]),
  },
  premio: { que: "almejas", fuente: "Fay 1982, North American Fauna 74 (come bivalvos del fondo: succiona las almejas); Sheffield & Grebmeier 2009, Polar Biol 32:1109", reality: "real" },
  gusta: { respuesta: "caricia", por: "descansan apiñadas, piel con piel: buscan el contacto", fuente: "Fay 1982, North American Fauna 74 (descanso en grupos apretados, con contacto corporal)", reality: "real" },
  fuenteAtaques: "Miller 1975, Rapp P-V Réun Cons Int Explor Mer 169:281 (los colmillos en las peleas y las amenazas: golpes hacia abajo); Fay 1982 (desplaza a otras echándoles su peso)",
  relajado: ["descansa"],
  gestos: { espera: "alerta", premio: "comer", vinculado: "tumbado" },
};

const ballena: Poderoso = {
  id: "ballena",
  especie: "Whale",
  morf: "ballena",
  nombre: "Ballena jorobada",
  el: "la ballena jorobada",
  individuo: { poder: poderUno("Whale"), fuente: PODER_FUENTE, reality: "licencia" },
  poder: poderUno("Whale"),
  medio: "agua",
  duelo: {
    id: "ballena",
    nombre: "la ballena jorobada",
    tension: tension(2.37),
    ritmo: 3.6,
    paciencia: 1.6,
    gusta: "alabar",
    premio: "un puñado de kril",
    // Su fuerza enorme: los golpes más fuertes, pero avisa más (es grande y lenta).
    ataques: golpes("ballena", [
      ["aleta-izq", "Aletazo pectoral", "izquierda", "coletazo", 0.2, 1.5],
      ["cola", "Golpe de cola", "frente", "coletazo", 0.22, 1.6, PESO],
      ["aleta-der", "Aletazo pectoral", "derecha", "coletazo", 0.2, 1.5],
      ["salto", "El salto", "frente", "saltar", 0.24, 1.8, PESO],
    ]),
  },
  premio: { que: "kril", fuente: "NOAA Fisheries, Humpback whale (filtra kril y peces pequeños): https://www.fisheries.noaa.gov/species/humpback-whale", reality: "real" },
  gusta: { respuesta: "alabar", por: "le hablas y le cantas: es la gran cantora del mar", fuente: "Payne & McVay 1971, Science 173:585 (el canto de la jorobada); que le guste que le alaben es nuestro", reality: "licencia" },
  fuenteAtaques: "Whitehead 1985, Can J Zool 63:2617 (saltos, golpes de aleta pectoral y de cola); Baker & Herman 1984, Can J Zool 62:1922 (los machos se pelean entre sí con golpes de cola, pero no atacan en grupo)",
  relajado: ["se frota", "nada despacio"],
  gestos: { espera: "nadar", premio: "comer", vinculado: "calma" },
};

const LOBOS: Grupo = {
  n: 6,
  fuente: "Mech & Boitani 2003, Wolves: Behavior, Ecology, and Conservation (las manadas suelen tener de 5 a 8 lobos); Mech 2007, Arctic 60:309 (en Ellesmere el tamaño de la manada cambia cada año con las liebres)",
  coordinacion: TRAITS.Wolf!.packFactor,
  como: "cazan coordinados: rodean al buey almizclero y entran a la vez",
};
const lobos: Poderoso = {
  id: "lobos",
  especie: "Wolf",
  morf: "lobo-artico",
  nombre: "Manada de lobos árticos",
  el: "la manada de lobos árticos",
  individuo: { poder: poderUno("Wolf"), fuente: `inferido: no está en la tabla de Cold Sanctuary; su poder con la fórmula de \`Predation.Power\` (data/rasgos.ts) llevado a esa escala por la razón media de los otros cuatro (${PODER_FUENTE})`, reality: "licencia" },
  grupo: LOBOS,
  poder: poderGrupo("Wolf", LOBOS.n),
  medio: "tierra",
  duelo: {
    id: "lobo",
    nombre: "el lobo ártico",
    tension: tension(poderUno("Wolf")),
    ritmo: 2.6,
    paciencia: 1.2,
    gusta: "juego",
    premio: "un trozo de carne de liebre",
    ataques: golpes("lobo", [
      ["mordisco-izq", "Mordisco de juego", "izquierda", "morder", 0.08, 1.0],
      ["salto", "Se abalanza", "frente", "abalanzarse", 0.09, 1.1],
      ["mordisco-der", "Mordisco al flanco", "derecha", "morder", 0.08, 1.0],
      ["tropel", "Carrera en tropel", "frente", "correr", 0.06, 1.5, JUNTOS],
    ]),
  },
  premio: { que: "carne de liebre o de buey almizclero", fuente: "Mech 1995, Arctic 48:329 (los lobos de Ellesmere comen bueyes almizcleros y liebres árticas)", reality: "real" },
  gusta: { respuesta: "juego", por: "invitan a jugar con la reverencia y se persiguen y muerden jugando", fuente: "Bekoff 1995, Behaviour 132:419 (la reverencia de juego de los cánidos)", reality: "real" },
  fuenteAtaques: "Mech 1995, Arctic 48:329 y Mech & Boitani 2003 (la manada rodea al buey almizclero, carga a la vez y muerde los flancos); Bekoff 1995 (mordiscos de juego)",
  relajado: ["descansa"],
  gestos: { espera: "alerta", premio: "comer", vinculado: "tumbado" },
};

/** El lobo solitario: un joven que dejó su manada; ataca como uno de ella, sin la carrera en tropel (se abalanza con todo su peso). */
const loboSolitario: Poderoso = {
  ...lobos,
  id: "lobo-solitario",
  nombre: "Lobo solitario",
  el: "el lobo solitario",
  grupo: undefined,
  poder: poderUno("Wolf"),
  duelo: { ...lobos.duelo, id: "lobo-solitario", nombre: "el lobo solitario", ataques: lobos.duelo.ataques.filter((a) => !a.coordinado).map((a) => (a.id === "lobo-salto" ? { ...a, nombre: "Se abalanza con todo su peso", bloqueable: false } : a)) },
  fuenteAtaques: `${lobos.fuenteAtaques}; Mech & Boitani 2003, Wolves, cap. 1 (los jóvenes se dispersan y viajan solos hasta fundar su manada)`,
  nido: { x: LOBO_SOLITARIO.x, z: LOBO_SOLITARIO.z },
};

const ORCAS: Grupo = {
  n: 5,
  fuente: "Pitman & Durban 2012, Mar Mamm Sci 28:16 (las orcas de los témpanos antárticos, tipo B, cazan focas en grupo: hasta siete nadan juntas hacia el témpano para levantar la ola); en el Ártico canadiense, grupos de 2 a más de 10 que cazan focas y narvales (Higdon et al. 2012, Mar Mamm Sci 28:E93; K8: el área es ártica); en el santuario, 5 (fauna/domain/population.ts, su grupo mínimo)",
  coordinacion: TRAITS.Orca!.packFactor,
  como: "cazan coordinadas: nadan en fila y levantan la ola a la vez",
};
const orcas: Poderoso = {
  id: "orcas",
  especie: "Orca",
  morf: "orca",
  nombre: "Manada de orcas",
  el: "la manada de orcas",
  individuo: { poder: poderUno("Orca"), fuente: PODER_FUENTE, reality: "licencia" },
  grupo: ORCAS,
  poder: poderGrupo("Orca", ORCAS.n),
  medio: "agua",
  duelo: {
    id: "orca",
    nombre: "la orca",
    tension: tension(2.24),
    ritmo: 2.4,
    paciencia: 1.1,
    gusta: "premio",
    premio: "un pescado",
    ataques: golpes("orca", [
      ["cola", "Golpe de cola", "derecha", "coletazo", 0.12, 1.1],
      ["embestida", "Embestida", "frente", "embestir", 0.13, 1.2],
      ["cola-izq", "Golpe de cola", "izquierda", "coletazo", 0.12, 1.1],
      ["ola", "La ola", "izquierda", "nadar", 0.06, 1.6, JUNTOS],
    ]),
  },
  premio: { que: "peces", fuente: "Ford et al. 1998, Can J Zool 76:1456 (las orcas residentes comen peces, sobre todo salmón)", reality: "real" },
  gusta: { respuesta: "premio", por: "comparten el pescado con su familia: la comida es un regalo", fuente: "Wright et al. 2016, Behav Ecol Sociobiol 70:1513 (las orcas residentes comparten el salmón)", reality: "real" },
  fuenteAtaques: "Similä & Ugarte 1993, Can J Zool 71:1494 (golpes de cola que aturden a los arenques); Pitman & Durban 2012, Mar Mamm Sci 28:16 (la ola: nadan juntas hacia el témpano y lo barren); Ford 2009 (embestidas)",
  relajado: ["descansa"],
  gestos: { espera: "nadar", premio: "comer", vinculado: "calma" },
};

/** De menos a más poderoso (el poder del reto): el orden en que se les supera. */
export const PODEROSOS: readonly Poderoso[] = [loboSolitario, oso, morsa, ballena, lobos, orcas].sort((a, b) => a.poder - b.poder);

/** El más poderoso del santuario 1: superarlo (el último, en orden) abre el santuario siguiente. */
export const JEFE_S1: PoderosoId = PODEROSOS[PODEROSOS.length - 1]!.id;

export const poderosoById = (id: string): Poderoso | undefined => PODEROSOS.find((p) => p.id === id);
/** El reto de un animal: por su especie y su nido (el lobo solitario, en el suyo; los demás lobos, la manada). */
export const poderosoDe = (especie: string, nido?: { readonly x: number; readonly z: number }): Poderoso | undefined => {
  const es = PODEROSOS.filter((p) => p.especie === especie);
  const cerca = (p: Poderoso) => !!p.nido && !!nido && Math.hypot(p.nido.x - nido.x, p.nido.z - nido.z) < 1;
  return es.find(cerca) ?? es.find((p) => !p.nido);
};
