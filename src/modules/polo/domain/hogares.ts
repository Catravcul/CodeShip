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
  const foca = guaridasFoca()[0]!;
  const morsas = tempanoMorsas();
  const beluga = marAbierto(frenteGlaciar(60) - 70, 60, 18);
  const ballena = marAbierto(-20, -60, 45);
  const orcas = marAbierto(-60, 160, 25);
  const arao = CORNISA_ARAO();
  const nido = nidosGaviota()[0]!;
  const zorro = madriguerasZorro()[1]!;
  const h: Omit<Hogar, "fuera" | "padre" | "areaM" | "m2PorMiembro">[] = [
    { especie: "oso-polar", nombre: "La guarida de la osa", desc: "La osa y sus dos oseznos en su guarida de parto, en el ventisquero al pie de Alkefjellet (se entra por el túnel)", x: v.x + v.ancho / 2 + 1.5, z: guaridaOso().z, miembros: [adulto("madre"), { rol: "osezno", escala: 0.33 }, { rol: "osezna", escala: 0.33 }], vistaM: 70, fuente: FUENTES_POLO.guaridaOso },
    { especie: "foca-anillada", nombre: "La guarida de la foca", desc: "La madre y su cría en su guarida de nieve sobre el respiradero, en la banquisa junto a una cresta", x: foca.x, z: foca.z, miembros: [adulto("madre"), { rol: "cría", escala: 0.45 }], vistaM: 18, fuente: FUENTES_POLO.guaridaFoca },
    { especie: "morsa", nombre: "El témpano de las morsas", desc: "La hembra con su cría y su hijo de dos años en un témpano frente a Torellneset, sobre el banco de almejas", x: morsas.x, z: morsas.z, miembros: [adulto("madre"), { rol: "cría", escala: 0.45 }, { rol: "joven de dos años", escala: 0.7 }], vistaM: morsas.r + 35, fuente: FUENTES_POLO.morsaFamilia },
    { especie: "beluga", nombre: "La pluma del frente", desc: "Madre, cría y joven en el agua turbia que el deshielo saca bajo el frente de Bråsvellbreen", x: beluga.x, z: beluga.z, miembros: [adulto("madre"), { rol: "cría", escala: 0.4 }, { rol: "joven", escala: 0.7 }], vistaM: 25, fuente: FUENTES_POLO.belugaFrente },
    { especie: "ballena", nombre: "La mancha de krill", desc: "La ballena jorobada con su cría, comiendo krill cerca de la superficie en el estrecho", x: ballena.x, z: ballena.z, miembros: [adulto("madre"), { rol: "cría", escala: 0.5 }], vistaM: 45, fuente: FUENTES_POLO.jorobadaKrill },
    { especie: "orca", nombre: "El borde del hielo de las orcas", desc: "La familia de orcas (matriarca, su hijo, su hija y una cría) rondando el borde de la banquisa", x: orcas.x, z: orcas.z, miembros: [adulto("matriarca"), { rol: "hijo adulto", escala: 1.2 }, { rol: "hija", escala: 0.9 }, { rol: "cría", escala: 0.4 }], vistaM: 30, fuente: FUENTES_POLO.orcaGrupo },
    { especie: "arao", nombre: "La cornisa del arao", desc: "La pareja de araos y su pollo en su cornisa desnuda de Alkefjellet, con su huevo de punta", x: arao.x, z: arao.z, alto: arao.alto, miembros: [adulto("hembra"), adulto("macho"), { rol: "pollo", escala: 0.3 }], vistaM: 14, fuente: FUENTES_POLO.araoHuevo },
    { especie: "gaviota-marfil", nombre: "El nido de la gaviota marfil", desc: "La pareja y su pollo en su nido de musgo, en el nunatak que asoma del casquete", x: nido.x, z: nido.z, alto: nido.y, miembros: [adulto("hembra"), adulto("macho"), { rol: "pollo", escala: 0.4 }], vistaM: 14, fuente: FUENTES_POLO.gaviotaNidos },
    { especie: "zorro-artico", nombre: "La madriguera del zorro", desc: "La pareja de zorros y sus tres cachorros en su madriguera de la pedrera, bajo los araos", x: zorro.x, z: zorro.z, miembros: [adulto("hembra"), adulto("macho"), { rol: "cachorro", escala: 0.45 }, { rol: "cachorro", escala: 0.45 }, { rol: "cachorra", escala: 0.45 }], vistaM: 12, fuente: FUENTES_POLO.zorroMadriguera },
    { especie: "reno", nombre: "La tundra de los renos", desc: "La hembra de reno de Svalbard con su cría y su añojo, pastando la tundra de musgo de Torellneset", x: TORELLNESET.x - 20, z: TORELLNESET.z + 5, miembros: [adulto("madre"), { rol: "cría", escala: 0.5 }, { rol: "añojo", escala: 0.8 }], vistaM: 20, fuente: FUENTES_POLO.renoFamilia },
  ];
  const fuera = FUERA();
  return h.map((q) => ({ ...q, ...fuera[q.especie]! }));
});

/** Phase 2: the fathers away, the area of each home and why (sources: FUENTES_POLO on each home). */
const FUERA = memo((): Record<string, Pick<Hogar, "fuera" | "padre" | "areaM" | "m2PorMiembro">> => {
  const foca = guaridasFoca()[0]!;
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
    "oso-polar": { padre: "El macho no cría: es nómada, recorre la banquisa y el estrecho cazando focas, y la osa lo evita (puede matar a los oseznos)", fuera: [{ rol: "padre", escala: 1.25, modo: "nomada", x: -200, z: 50, ruta: { r: 320, vueltaMin: 40 }, desc: "Recorre la banquisa y el estrecho, solo" }], areaM: 14, m2PorMiembro: 6 },
    "foca-anillada": { padre: "El macho guarda su territorio bajo el hielo, con sus propios respiraderos junto a las hembras (huele a «tiggak» en celo)", fuera: [{ rol: "padre", escala: 1, modo: "cerca", x: otro.x, z: otro.z, desc: "En su respiradero, en su territorio junto al de ella" }], areaM: 8, m2PorMiembro: 3 },
    morsa: { padre: "Los machos adultos descansan en las playas, aparte de las hembras con cría (Kovacs 2014)", fuera: [{ rol: "padre", escala: 1.15, modo: "cerca", x: playa.x, z: playa.z, desc: "Con los machos, en la playa de Torellneset" }], areaM: Math.max(6, t.r * 0.9), m2PorMiembro: 14 },
    beluga: { padre: "Los machos van en su propio grupo, aparte de las madres con cría, más lejos del frente", fuera: [{ rol: "padre", escala: 1.2, modo: "nomada", x: 250, z: 100, ruta: { r: 120, vueltaMin: 12 }, desc: "Con los machos, por el estrecho" }], areaM: 40, m2PorMiembro: 120 },
    ballena: { padre: "El macho de jorobada no acompaña a la madre: come solo en el estrecho", fuera: [{ rol: "un macho", escala: 1, modo: "nomada", x: -200, z: -350, ruta: { r: 160, vueltaMin: 20 }, desc: "Come krill solo, por el norte del estrecho" }], areaM: 60, m2PorMiembro: 900 },
    orca: { padre: "El padre de la cría vive con el grupo de su propia madre: cruza el estrecho con él", fuera: [{ rol: "padre (de otro grupo)", escala: 1.25, modo: "nomada", x: 100, z: 0, ruta: { r: 160, vueltaMin: 10 }, desc: "Con el grupo de su madre, de paso por el estrecho" }], areaM: 45, m2PorMiembro: 300 },
    arao: { padre: "Está en casa: la pareja incuba y alimenta por turnos; cuando el pollo salta al mar, el padre lo cría allí", fuera: [], areaM: 2.2, m2PorMiembro: 0.5 },
    "gaviota-marfil": { padre: "Está en casa: la pareja se turna en el nido", fuera: [], areaM: 3, m2PorMiembro: 0.8 },
    "zorro-artico": { padre: "Está en casa: el zorro es monógamo y el macho trae comida a la madriguera", fuera: [], areaM: 12, m2PorMiembro: 4 },
    reno: { padre: "El macho pasa el verano aparte, solo o con otros machos; se junta con las hembras en la berrea de otoño", fuera: [{ rol: "padre", escala: 1.15, modo: "cerca", x: TORELLNESET.x + ca * 95, z: TORELLNESET.z + sa * 95, desc: "Pastando solo en la punta de Torellneset" }], areaM: 30, m2PorMiembro: 40 },
  };
});

/** Where a father away is at `tMin` real minutes (a nomad goes round his loop). */
export function dondeFuera(f: Fuera, tMin: number, fase = 0): { x: number; z: number } {
  if (f.modo === "cerca" || !f.ruta) return { x: f.x, z: f.z };
  const a = fase + (tMin / f.ruta.vueltaMin) * Math.PI * 2;
  return { x: f.x + Math.cos(a) * f.ruta.r, z: f.z + Math.sin(a) * f.ruta.r };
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
