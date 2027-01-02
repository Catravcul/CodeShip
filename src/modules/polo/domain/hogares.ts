import { FAUNA_POLO, FUENTES_POLO } from "../data/hinlopen";
import { bordeAlkefjellet, frenteGlaciar, lugar, enBanquisa, tempanos, PEDRERA_M, TORELLNESET, ALTO_ALKEFJELLET, type Lugar } from "./hielo";
import { guaridaOso, guaridasFoca, madriguerasZorro, nidosGaviota, respiraderos, ventisquero } from "./habitats";

/**
 * UNA FAMILIA POR ANIMAL, CADA UNA EN SU HOGAR (Berón 2026-12-17 14:58: «para este escenario prepararemos algo especial,
 * solo una familia por cada animal, pues así cada familia tiene su hogar… una sección de fauna en el mapa para poder viajar
 * al hogar de cada animal… se deben hacer realistas»). Cada especie del polo tiene UNA familia real (quién la forma en su
 * especie y a qué tamaño van las crías) y UN hogar, el sitio donde vive en Hinlopen (fuentes en `FUENTES_POLO`):
 *
 * - oso: la osa con dos oseznos a la puerta de su guarida de parto (habitats.ts);
 * - foca anillada: la madre y su cría en su guarida de nieve sobre un respiradero;
 * - morsa: la hembra con su cría y su hijo de dos años en un témpano frente a Torellneset (las hembras con cría viven en el
 *   hielo a la deriva, no en la playa de los machos; Kovacs 2014);
 * - beluga: madre, cría y joven en la pluma turbia del frente de Bråsvellbreen;
 * - ballena jorobada: la madre con su cría en una mancha de krill del estrecho;
 * - orca: un grupo matrilineal (matriarca, su hijo adulto, su hija y una cría) en el borde de la banquisa;
 * - arao: la pareja con su pollo en su cornisa (un huevo, sin nido);
 * - gaviota marfil: la pareja con su pollo en su nido del nunatak;
 * - zorro ártico: la pareja con tres cachorros en su madriguera de la pedrera;
 * - reno: la hembra con su cría y su añojo en la tundra de musgo de Torellneset.
 * Puro (sin three ni DOM); perezoso porque depende de los témpanos.
 */
export interface Miembro {
  readonly rol: string;
  /** Its size against an adult of its kind (the library's figure ×this). */
  readonly escala: number;
}

/**
 * FASE 2 (Berón 2026-12-17 15:44: «las familias… donde el padre podría estar fuera del hogar, ya sea cerca o sea
 * nómada»). Who of the family lives away from its home, and how: `cerca` (his own spot by it: the ringed seal's male
 * guarding his holes, the walrus bulls on the beach, the reindeer bull at the spit's far end) or `nomada` (a loop he
 * keeps going round: the bear male across the pack and the strait, the beluga males in their own group, the orca father
 * with his mother's pod, the humpback male feeding on his own).
 */
export type ModoFuera = "cerca" | "nomada";
export interface Fuera {
  readonly rol: string;
  readonly escala: number;
  readonly modo: ModoFuera;
  /** Where he is (cerca) or the centre of his loop (nomada). */
  readonly x: number;
  readonly z: number;
  /** His loop's radius (nomada), m; and the minutes one round takes (real time). */
  readonly ruta?: { readonly r: number; readonly vueltaMin: number };
  readonly desc: string;
  /** The others of his group, if he goes with one (the walrus bulls, the beluga males, the orca father's pod). */
  readonly grupo?: readonly Miembro[];
}

/**
 * MANADAS (Berón 2026-12-17 16:32: «sigue con las manadas y el área»). How many families share a home where the kind
 * lives in a group: the walrus females with calves in a herd on the floe, the beluga mothers in a pod at the front, the
 * guillemots in their colony on the ledge, the ivory gulls in a small colony on the nunatak. The bear, the ringed seal,
 * the fox, the reindeer of Svalbard, the humpback and the orca (its pod is already the family) stay one family.
 */
export interface Manada {
  readonly familias: number;
  readonly nombre: string;
  readonly porque: string;
}

/**
 * The SAFETY a kind looks for to choose its home (Berón 16:32: «el radio libre que suelen buscar para tener la seguridad
 * que les lleve a decidir que sea su hogar»): within `m` metres, none of `sinLugares` (where its danger comes from: the
 * land for the walruses, open water for the seal's pup) and no home or route of `lejosDe` (its predators: the male
 * bear for the cubs, the orcas for the belugas and the humpback calf); `altoMinM`, how high over the ground (the
 * guillemots' ledge, out of the fox's reach). Checked in hogares.test.ts.
 */
export interface Seguridad {
  readonly m: number;
  readonly motivo: string;
  readonly sinLugares?: readonly Lugar[];
  readonly lejosDe?: readonly string[];
  readonly altoMinM?: number;
}

/** Where each kind can be, by the kind of place (the fauna's habitats; the area checks). */
export const LUGARES_DE: Readonly<Record<string, readonly Lugar[]>> = {
  "oso-polar": ["pedrera", "banquisa", "tempano", "mar", "playa"],
  "foca-anillada": ["banquisa", "tempano", "mar"],
  morsa: ["tempano", "playa", "mar"],
  beluga: ["mar"],
  ballena: ["mar"],
  orca: ["mar"],
  arao: ["acantilado", "pedrera"],
  "gaviota-marfil": ["glaciar"],
  "zorro-artico": ["pedrera"],
  reno: ["playa"],
};

export interface Hogar {
  readonly especie: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  /** Over a ledge or a nest, its height (the birds). */
  readonly alto?: number;
  readonly miembros: readonly Miembro[];
  /** Who of the family lives away from it (phase 2); none: the father is at home (in `miembros`) or has no part. */
  readonly fuera: readonly Fuera[];
  /** Why the father is where he is (in its kind). */
  readonly padre: string;
  /** The home's area: its radius, m, and the room each member needs in it, m² (×2 like them; ours, from its body and
   * how they lie or move: a check that the home holds its family, hogares.test.ts). */
  readonly areaM: number;
  readonly m2PorMiembro: number;
  readonly manada: Manada;
  readonly seguridad: Seguridad;
  /** How near the Mapa leaves her: a mother with young charges inside her warning distance (the walrus's floe: off it). */
  readonly vistaM: number;
  readonly fuente: string;
}

const memo = <T>(f: () => T): (() => T) => {
  let v: T | undefined;
  return () => (v ??= f());
};

/** The nearest open water from a point with `holgura` m of sea all round (the whales' room). */
export function marAbierto(x: number, z: number, holgura: number): { x: number; z: number } {
  const libre = (px: number, pz: number) => {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      if (lugar(px + Math.cos(a) * holgura, pz + Math.sin(a) * holgura) !== "mar") return false;
    }
    return lugar(px, pz) === "mar";
  };
  for (let r = 0; r < 400; r += 6)
    for (let i = 0; i < Math.max(1, Math.round(r / 3)); i++) {
      const a = (i / Math.max(1, Math.round(r / 3))) * Math.PI * 2;
      const px = x + Math.cos(a) * r;
      const pz = z + Math.sin(a) * r;
      if (libre(px, pz)) return { x: px, z: pz };
    }
  return { x, z };
}

/** The walruses' floe: the biggest floe off Torellneset (out of the pack). */
export const tempanoMorsas = memo(() => {
  const cerca = tempanos().filter((t) => !enBanquisa(t.x, t.z) && Math.hypot(t.x - 380, t.z - 330) < 160);
  return [...cerca].sort((a, b) => b.r - a.r)[0] ?? tempanos()[0]!;
});

/** The guillemots' ledge (a mid-face one at the cliff's north end) and its height. */
export const CORNISA_ARAO = memo(() => {
  const z = -390;
  const alto = Math.min(32, ALTO_ALKEFJELLET - 8);
  return { x: bordeAlkefjellet(z) - PEDRERA_M - (alto - 11) / 16 + 0.5, z, alto };
});

const adulto = (rol: string): Miembro => ({ rol, escala: 1 });

export const hogaresPolo = memo((): readonly Hogar[] => {
  const v = ventisquero();
  const foca = guaridaSegura();
  const morsas = tempanoMorsas();
  const beluga = marAbierto(frenteGlaciar(60) - 70, 60, 18);
  const ballena = marAbierto(-230, -300, 45);
  const orcas = marAbierto(-60, 160, 25);
  const arao = CORNISA_ARAO();
  const nido = nidosGaviota()[0]!;
  const zorro = madriguerasZorro()[1]!;
  const h: Omit<Hogar, "fuera" | "padre" | "areaM" | "m2PorMiembro" | "manada" | "seguridad">[] = [
    { especie: "oso-polar", nombre: "La guarida de la osa", desc: "La osa y sus dos oseznos en su guarida de parto, en el ventisquero al pie de Alkefjellet (se entra por el túnel)", x: v.x + v.ancho / 2 + 1.5, z: guaridaOso().z, miembros: [adulto("madre"), { rol: "osezno", escala: 0.33 }, { rol: "osezna", escala: 0.33 }], vistaM: 70, fuente: FUENTES_POLO.guaridaOso },
    { especie: "foca-anillada", nombre: "La guarida de la foca", desc: "La madre y su cría en su guarida de nieve sobre el respiradero, en la banquisa junto a una cresta", x: foca.x, z: foca.z, miembros: [adulto("madre"), { rol: "cría", escala: 0.45 }], vistaM: 18, fuente: FUENTES_POLO.guaridaFoca },
    { especie: "morsa", nombre: "El témpano de las morsas", desc: "La hembra con su cría y su hijo de dos años en un témpano frente a Torellneset, sobre el banco de almejas", x: morsas.x, z: morsas.z, miembros: [adulto("madre"), { rol: "cría", escala: 0.45 }, { rol: "joven de dos años", escala: 0.7 }], vistaM: morsas.r + 35, fuente: FUENTES_POLO.morsaFamilia },
    { especie: "beluga", nombre: "La pluma del frente", desc: "Madre, cría y joven en el agua turbia que el deshielo saca bajo el frente de Bråsvellbreen", x: beluga.x, z: beluga.z, miembros: [adulto("madre"), { rol: "cría", escala: 0.4 }, { rol: "joven", escala: 0.7 }], vistaM: 25, fuente: FUENTES_POLO.belugaFrente },
    { especie: "ballena", nombre: "La mancha de krill", desc: "La ballena jorobada con su cría, comiendo krill cerca de la superficie en el estrecho", x: ballena.x, z: ballena.z, miembros: [adulto("madre"), { rol: "cría", escala: 0.5 }], vistaM: 45, fuente: FUENTES_POLO.jorobadaKrill },
    { especie: "orca", nombre: "El borde del hielo de las orcas", desc: "La familia de orcas (matriarca, su hijo, su hija y una cría) rondando el borde de la banquisa", x: orcas.x, z: orcas.z, miembros: [adulto("matriarca"), { rol: "hijo adulto", escala: 1.2 }, { rol: "hija, madre de la cría", escala: 0.9 }, { rol: "cría", escala: 0.4 }], vistaM: 30, fuente: FUENTES_POLO.orcaGrupo },
    { especie: "arao", nombre: "La cornisa del arao", desc: "La pareja de araos y su pollo en su cornisa desnuda de Alkefjellet, con su huevo de punta", x: arao.x, z: arao.z, alto: arao.alto, miembros: [adulto("madre"), adulto("padre"), { rol: "pollo", escala: 0.3 }], vistaM: 14, fuente: FUENTES_POLO.araoHuevo },
    { especie: "gaviota-marfil", nombre: "El nido de la gaviota marfil", desc: "La pareja y sus dos pollos en su nido de musgo, en el nunatak que asoma del casquete", x: nido.x, z: nido.z, alto: nido.y, miembros: [adulto("madre"), adulto("padre"), { rol: "pollo", escala: 0.4 }, { rol: "pollo", escala: 0.4 }], vistaM: 14, fuente: FUENTES_POLO.gaviotaNidos },
    { especie: "zorro-artico", nombre: "La madriguera del zorro", desc: "La pareja de zorros y sus cinco cachorros en su madriguera de la pedrera, bajo los araos", x: zorro.x, z: zorro.z, miembros: [adulto("madre"), adulto("padre"), { rol: "cachorro", escala: 0.45 }, { rol: "cachorro", escala: 0.45 }, { rol: "cachorra", escala: 0.45 }, { rol: "cachorra", escala: 0.45 }, { rol: "cachorro", escala: 0.45 }], vistaM: 12, fuente: FUENTES_POLO.zorroMadriguera },
    { especie: "reno", nombre: "La tundra de los renos", desc: "La hembra de reno de Svalbard con su cría y su añojo, pastando la tundra de musgo de Torellneset", x: TORELLNESET.x - 20, z: TORELLNESET.z + 5, miembros: [adulto("madre"), { rol: "cría", escala: 0.5 }, { rol: "añojo", escala: 0.8 }], vistaM: 20, fuente: FUENTES_POLO.renoFamilia },
  ];
  const fuera = FUERA();
  return h.map((q) => ({ ...q, ...fuera[q.especie]! }));
});

/** Phase 2: the fathers away, the area of each home and why (sources: FUENTES_POLO on each home). */
/** The seal's lair: of the snow lairs, the one deepest in the stable pack (farthest from open water and loose floes). */
export const guaridaSegura = memo(() => {
  const libre = (g: { x: number; z: number }) => {
    for (let r = 4; r < 300; r += 4)
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const l = lugar(g.x + Math.cos(a) * r, g.z + Math.sin(a) * r);
        if (l === "mar" || l === "tempano") return r;
      }
    return 300;
  };
  return [...guaridasFoca()].sort((a, b) => libre(b) - libre(a))[0]!;
});

/**
 * CRÍAS (Berón 21:06: «se debe seguir el número medio redondeado de crías que suelen tener»): por parto o puesta,
 * redondeado. Oso polar 2 (camadas de 1 a 3, sobre todo gemelos: Wikipedia, Polar bear); foca anillada, morsa, beluga, jorobada,
 * orca y reno 1; arao 1 huevo; gaviota marfil 2 (pone 1–3, normalmente 2: COSEWIC 2006, Ivory Gull status report);
 * zorro ártico de Svalbard 5 (camadas de 4–7,5 cachorros según el año en Adventdalen y Sassendalen: MOSJ, Arctic fox;
 * la costa de Svalbard, algo menos que las 5,2 de Erkuta: BMC Ecology 2017, doi 10.1186/s12898-017-0142-z). El joven de dos años de la morsa
 * y el añojo del reno son la cría del parto anterior, que sigue con su madre.
 */
const CRIAS_MEDIAS: Readonly<Record<string, number>> = { "oso-polar": 2, "foca-anillada": 1, morsa: 1, beluga: 1, ballena: 1, orca: 1, arao: 1, "gaviota-marfil": 2, "zorro-artico": 5, reno: 1 };
export const criasMedias = (especie: string): number => CRIAS_MEDIAS[especie] ?? 0;

/**
 * Berón 21:03 («algunas familias no tenían padre o no tenían hijo»): in a pack whose males live apart (walruses on the
 * beach, beluga males), the first of the group is the father of family 2, the next of family 3… and the rest, males.
 */
const padresDe = (escalas: readonly number[]): Miembro[] => escalas.map((escala, k) => ({ rol: k < 3 ? `padre (familia ${k + 2})` : "macho", escala }));

const FUERA = memo((): Record<string, Pick<Hogar, "fuera" | "padre" | "areaM" | "m2PorMiembro" | "manada" | "seguridad">> => {
  const foca = guaridaSegura();
  const otro = [...respiraderos()].filter((r) => r !== foca).sort((a, b) => Math.hypot(a.x - foca.x, a.z - foca.z) - Math.hypot(b.x - foca.x, b.z - foca.z))[0]!;
  const t = tempanoMorsas();
  // The walrus bulls' haul-out: the spit's shore nearest the floe.
  let playa: { x: number; z: number } = { x: TORELLNESET.x, z: TORELLNESET.z };
  let mejor = Infinity;
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    for (let r = 20; r < 200; r += 4) {
      const x = TORELLNESET.x + Math.cos(a) * r;
      const z = TORELLNESET.z + Math.sin(a) * r;
      if (lugar(x, z) !== "playa") continue;
      const d = Math.hypot(x - t.x, z - t.z);
      if (d < mejor && lugar(x + Math.cos(a) * 6, z + Math.sin(a) * 6) !== "playa") {
        mejor = d;
        playa = { x, z };
      }
    }
  }
  const ca = Math.cos(TORELLNESET.giro);
  const sa = Math.sin(TORELLNESET.giro);
  return {
    "oso-polar": { padre: "El macho no cría: es nómada, recorre la banquisa y el estrecho cazando focas, y la osa lo evita (puede matar a los oseznos)", fuera: [{ rol: "padre", escala: 1.25, modo: "nomada", x: -120, z: 160, ruta: { r: 300, vueltaMin: 40 }, desc: "Recorre la banquisa y el estrecho, solo" }], areaM: 14, m2PorMiembro: 6, manada: { familias: 1, nombre: "una familia", porque: "El oso polar vive solo: la osa cría sola a sus oseznos dos años y medio" }, seguridad: { m: 150, motivo: "La osa pare en una guarida lejos de los machos, que pueden matar a los oseznos", lejosDe: ["oso-polar"] } },
    "foca-anillada": { padre: "El macho guarda su territorio bajo el hielo, con sus propios respiraderos junto a las hembras (huele a «tiggak» en celo)", fuera: [{ rol: "padre", escala: 1, modo: "cerca", x: otro.x, z: otro.z, desc: "En su respiradero, en su territorio junto al de ella" }], areaM: 8, m2PorMiembro: 3, manada: { familias: 1, nombre: "una familia", porque: "La foca anillada es solitaria: cada hembra tiene sus respiraderos y su guarida" }, seguridad: { m: 60, motivo: "Pare en hielo fijo y estable, lejos del agua abierta y los témpanos que se rompen; la nieve de la guarida esconde a la cría del oso", sinLugares: ["mar", "tempano"] } },
    morsa: { padre: "Los machos adultos descansan en las playas, aparte de las hembras con cría (Kovacs 2014)", fuera: [{ rol: "padre (familia 1)", escala: 1.15, modo: "cerca", x: playa.x, z: playa.z, desc: "Con los machos, en la playa de Torellneset", grupo: padresDe([1.1, 1.05, 1, 1.15, 0.95]) }], areaM: Math.max(6, t.r * 0.9), m2PorMiembro: 14, manada: { familias: 4, nombre: "una manada de hembras con sus crías", porque: "Las hembras con cría van juntas en el hielo a la deriva y se defienden en grupo (Kovacs 2014)" }, seguridad: { m: 30, motivo: "Descansan en un témpano separado de tierra, por donde llega el oso", sinLugares: ["playa", "pedrera"] } },
    beluga: { padre: "Los machos van en su propio grupo, aparte de las madres con cría, más lejos del frente", fuera: [{ rol: "padre (familia 1)", escala: 1.2, modo: "nomada", x: 250, z: 100, ruta: { r: 120, vueltaMin: 12 }, desc: "Con los machos, por el estrecho", grupo: padresDe([1.15, 1.1, 1.2, 1]) }], areaM: 40, m2PorMiembro: 120, manada: { familias: 4, nombre: "una manada de madres con crías y jóvenes", porque: "Las belugas viven en grupos; las madres con cría, juntas junto a los frentes" }, seguridad: { m: 120, motivo: "Se esconden de las orcas en el agua llena de hielo del frente, adonde no entran", lejosDe: ["orca"] } },
    ballena: { padre: "El macho de jorobada no acompaña a la madre: come solo en el estrecho", fuera: [{ rol: "padre", escala: 1, modo: "nomada", x: -200, z: -350, ruta: { r: 160, vueltaMin: 20 }, desc: "Come krill solo, por el norte del estrecho" }], areaM: 60, m2PorMiembro: 900, manada: { familias: 1, nombre: "una familia", porque: "La jorobada va sola o en grupos breves; la madre, con su cría" }, seguridad: { m: 80, motivo: "La madre aparta a la cría de las orcas, que cazan crías de ballena", lejosDe: ["orca"] } },
    orca: { padre: "El padre de la cría vive con el grupo de su propia madre: cruza el estrecho con él", fuera: [{ rol: "padre (de otro grupo)", escala: 1.25, modo: "nomada", x: 100, z: 0, ruta: { r: 160, vueltaMin: 10 }, desc: "Con el grupo de su madre, de paso por el estrecho", grupo: [{ rol: "su madre", escala: 1 }, { rol: "su hermana", escala: 0.9 }] }], areaM: 45, m2PorMiembro: 300, manada: { familias: 1, nombre: "una familia", porque: "Su grupo ya es la familia: la matriarca con sus hijos y nietos" }, seguridad: { m: 0, motivo: "No tiene depredadores: no busca refugio, busca focas en el borde del hielo" } },
    arao: { padre: "Está en casa: la pareja incuba y alimenta por turnos; cuando el pollo salta al mar, el padre lo cría allí", fuera: [], areaM: 14, m2PorMiembro: 0.5, manada: { familias: 12, nombre: "una colonia en la cornisa", porque: "El arao cría en colonias apiñadas: hombro con hombro en las cornisas, más difíciles de atacar para las gaviotas y el zorro" }, seguridad: { m: 0, motivo: "Pone en cornisas altas de la pared, fuera del alcance del zorro", altoMinM: 10 } },
    "gaviota-marfil": { padre: "Está en casa: la pareja se turna en el nido", fuera: [], areaM: 20, m2PorMiembro: 0.8, manada: { familias: 6, nombre: "una pequeña colonia en el nunatak", porque: "La gaviota marfil anida en colonias pequeñas en riscos que asoman del hielo (NPI)" }, seguridad: { m: 120, motivo: "Anida en un risco rodeado de hielo, adonde el zorro no llega desde la tierra", sinLugares: ["pedrera", "playa"] } },
    "zorro-artico": { padre: "Está en casa: el zorro es monógamo y el macho trae comida a la madriguera", fuera: [], areaM: 20, m2PorMiembro: 4, manada: { familias: 1, nombre: "una familia", porque: "El zorro ártico es una pareja con sus cachorros; cada pareja guarda su madriguera" }, seguridad: { m: 60, motivo: "Su madriguera, en la pedrera con varias bocas, lejos de la guarida del oso", lejosDe: ["oso-polar"] } },
    reno: { padre: "El macho pasa el verano aparte, solo o con otros machos; se junta con las hembras en la berrea de otoño", fuera: [{ rol: "padre", escala: 1.15, modo: "cerca", x: TORELLNESET.x + ca * 95, z: TORELLNESET.z + sa * 95, desc: "Pastando solo en la punta de Torellneset" }], areaM: 30, m2PorMiembro: 40, manada: { familias: 1, nombre: "una familia", porque: "El reno de Svalbard va en grupos de 1 a 3: no hay lobos ni manadas como en el continente (NPI)" }, seguridad: { m: 25, motivo: "Sin lobos en Svalbard, se fía de la tundra abierta, donde ve llegar al oso de lejos", sinLugares: ["mar", "pedrera"] } },
  };
});

/** Where a father away is at `tMin` real minutes (a nomad goes round his loop). */
export function dondeFuera(f: Fuera, tMin: number, fase = 0): { x: number; z: number } {
  if (f.modo === "cerca" || !f.ruta) return { x: f.x, z: f.z };
  const a = fase + (tMin / f.ruta.vueltaMin) * Math.PI * 2;
  return { x: f.x + Math.cos(a) * f.ruta.r, z: f.z + Math.sin(a) * f.ruta.r };
}

/**
 * A nomad's place, round what is not sea for him in a scenario (the Terreno Polar's colossal's floe, in the orcas' loop):
 * inside a circle to avoid, out at its edge the way he was from its middle, so he goes round it and takes his loop again.
 */
export function rodear(p: { readonly x: number; readonly z: number }, evita: readonly { readonly x: number; readonly z: number; readonly r: number }[]): { x: number; z: number } {
  for (const c of evita) {
    const d = Math.hypot(p.x - c.x, p.z - c.z);
    if (d >= c.r) continue;
    const [ux, uz] = d > 1e-6 ? [(p.x - c.x) / d, (p.z - c.z) / d] : [1, 0];
    return { x: c.x + ux * c.r, z: c.z + uz * c.r };
  }
  return { x: p.x, z: p.z };
}

/**
 * Where a family that swims a circle of `r` m round `p` swims it in a scenario with these clearings: with its whole
 * circle out of them (a whale does not swim under a building's hull). Out of the one it is in, by the shortest way; in
 * two at once (two buildings whose clearings nearly meet), to the nearer place where their two edges cross that is out
 * of every other.
 */
export function apartar(p: { readonly x: number; readonly z: number }, r: number, evita: readonly { readonly x: number; readonly z: number; readonly r: number }[]): { x: number; z: number } {
  const anchos = evita.map((c) => ({ x: c.x, z: c.z, r: c.r + r }));
  const en = (q: { x: number; z: number }) => anchos.filter((c) => Math.hypot(q.x - c.x, q.z - c.z) < c.r - 1e-6);
  let q = { x: p.x, z: p.z };
  for (let vez = 0; vez < 6; vez++) {
    const [a, otro] = en(q);
    if (!a) return q;
    const solo = rodear(q, [a]);
    const b = otro ?? en(solo)[0];
    if (!b) return solo;
    // where the edges of the two cross (they do: she is in both, or out of one she is in the other)
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    const u = (d * d + a.r * a.r - b.r * b.r) / (2 * d);
    const h = Math.sqrt(Math.max(0, a.r * a.r - u * u)) + 1e-3;
    const [ex, ez] = [(b.x - a.x) / d, (b.z - a.z) / d];
    const cruces = [1, -1].map((k) => ({ x: a.x + ex * u - ez * h * k, z: a.z + ez * u + ex * h * k }));
    cruces.sort((m, n) => en(m).length - en(n).length || Math.hypot(m.x - p.x, m.z - p.z) - Math.hypot(n.x - p.x, n.z - p.z));
    q = cruces[0]!;
  }
  return q;
}

/** Where family `f` of a home's pack lives (0: the home itself): along the ledge, on the next nest, round the floe… */
export function centroFamilia(h: Hogar, f: number): { x: number; z: number; alto?: number } {
  if (f === 0) return { x: h.x, z: h.z, ...(h.alto !== undefined ? { alto: h.alto } : {}) };
  if (h.especie === "arao") {
    // Shoulder to shoulder along the same ledge, both ways from the first pair.
    const z = h.z + (f % 2 ? -1 : 1) * Math.ceil(f / 2) * 2.2;
    const c = CORNISA_ARAO();
    return { x: bordeAlkefjellet(z) - PEDRERA_M - (c.alto - 11) / 16 + 0.5, z, alto: c.alto };
  }
  if (h.especie === "gaviota-marfil") {
    const n = nidosGaviota()[f % nidosGaviota().length]!;
    return { x: n.x, z: n.z, alto: n.y };
  }
  const ok = LUGARES_DE[h.especie] ?? [];
  const r = h.areaM * 0.5;
  for (let k = 0; k < 12; k++) {
    const a = ((f - 1) / Math.max(1, h.manada.familias - 1)) * Math.PI * 2 + k * 0.5;
    const x = h.x + Math.cos(a) * r;
    const z = h.z + Math.sin(a) * r;
    if (ok.includes(lugar(x, z))) return { x, z };
  }
  return { x: h.x, z: h.z };
}

/** The home's usable area, m² (its kind's kinds of place inside `areaM`), and how many it holds at `m2PorMiembro`. */
export function capacidad(h: Hogar): { m2: number; caben: number } {
  const ok = LUGARES_DE[h.especie] ?? [];
  let n = 0;
  let dentro = 0;
  const paso = Math.max(0.5, h.areaM / 12);
  for (let x = -h.areaM; x <= h.areaM; x += paso)
    for (let z = -h.areaM; z <= h.areaM; z += paso) {
      if (x * x + z * z > h.areaM * h.areaM) continue;
      n++;
      if (ok.includes(lugar(h.x + x, h.z + z))) dentro++;
    }
  const m2 = (Math.PI * h.areaM * h.areaM * dentro) / Math.max(1, n);
  return { m2, caben: Math.floor(m2 / h.m2PorMiembro) };
}

export const hogarDe = (especie: string): Hogar | undefined => hogaresPolo().find((h) => h.especie === especie);

/** Every kind of the polo has its home (the guard). */
export const especiesSinHogar = (): string[] => FAUNA_POLO.map((f) => f.id).filter((id) => !hogarDe(id));
