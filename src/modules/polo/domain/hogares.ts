import { FAUNA_POLO, FUENTES_POLO } from "../data/hinlopen";
import { bordeAlkefjellet, frenteGlaciar, lugar, enBanquisa, tempanos, PEDRERA_M, TORELLNESET, ALTO_ALKEFJELLET } from "./hielo";
import { guaridaOso, guaridasFoca, madriguerasZorro, nidosGaviota, ventisquero } from "./habitats";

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

export interface Hogar {
  readonly especie: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  /** Over a ledge or a nest, its height (the birds). */
  readonly alto?: number;
  readonly miembros: readonly Miembro[];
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
  const h: Hogar[] = [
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
  return h;
});

export const hogarDe = (especie: string): Hogar | undefined => hogaresPolo().find((h) => h.especie === especie);

/** Every kind of the polo has its home (the guard). */
export const especiesSinHogar = (): string[] => FAUNA_POLO.map((f) => f.id).filter((id) => !hogarDe(id));
