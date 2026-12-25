import { SAB_MAP } from "../data/sab-map";
import { CANAL, alturaEn, mascaraEn, pendienteEn, type Horneado } from "./horneado";
import { h01 } from "./ruido";

/**
 * LA FLORA DE LA SABANA (SAB-MAP-001, lámina 03): sabana abierta dorada con acacias y algún baobab, bosque de ribera con
 * higueras y palmeras, vegetación semiárida en las mesetas y de montaña en la cordillera. Cada árbol se siembra una vez,
 * igual siempre (sin azar: un resumen de su celda), donde la máscara de dosel horneada dice que hay arbolado; su especie
 * sale de lo que hay bajo él (humedad, suelo desnudo, altura). Puro.
 *
 * Tallas reales con su fuente; en el juego todo lo vivo va al doble (SAB_MAP.escalaVida), como en los demás santuarios.
 */
export interface Especie {
  readonly id: "acacia" | "ribera" | "palmera" | "baobab" | "euforbia" | "montano" | "arbusto";
  readonly nombre: string;
  /** Height of a grown one, m (real size). */
  readonly alto: readonly [number, number];
  /** Its trunk's radius at the ground over its height (a wall to her); 0: she walks through it. */
  readonly tronco: number;
  readonly fuente: string;
  readonly etiqueta: "real" | "nuestro";
}
export const ESPECIES: readonly Especie[] = [
  { id: "acacia", nombre: "Acacia de copa plana (Vachellia tortilis)", alto: [5, 14], tronco: 0.022, fuente: "World Agroforestry, Useful Trees of Kenya «Acacia tortilis»: lo normal 4–8 m, hasta 20 m en ribera; copa plana en paraguas (https://apps.worldagroforestry.org/usefultrees/pdflib/Acacia_tortilis_KEN.pdf)", etiqueta: "real" },
  { id: "ribera", nombre: "Higuera sicómoro (Ficus sycomorus)", alto: [10, 21], tronco: 0.04, fuente: "World Agroforestry, Agroforestree Database «Ficus sycomorus»: hasta 21 m (máx. 46), de ribera (https://apps.worldagroforestry.org/treedb/AFTPDFS/Ficus_sycomorus.PDF)", etiqueta: "real" },
  { id: "palmera", nombre: "Palmera datilera silvestre (Phoenix reclinata)", alto: [5, 12], tronco: 0.012, fuente: "World Agroforestry, Agroforestree Database «Phoenix reclinata»: 10–12 m, tallos de unos 25 cm (https://apps.worldagroforestry.org/treedb/AFTPDFS/Phoenix_reclinata.PDF)", etiqueta: "real" },
  { id: "baobab", nombre: "Baobab (Adansonia digitata)", alto: [12, 22], tronco: 0.2, fuente: "SANBI PlantZAfrica «Adansonia digitata»: el de Sagole, 22 m de alto y 10,47 m de tronco (https://pza.sanbi.org/node/9652)", etiqueta: "real" },
  { id: "euforbia", nombre: "Euforbia candelabro (Euphorbia ingens)", alto: [6, 10], tronco: 0.03, fuente: "Royal Botanic Gardens Victoria, Horticultural Flora «Euphorbia ingens»: árbol suculento de hasta 10 m con copa en candelabro (https://hortflora.rbg.vic.gov.au/taxon/ad9bb32c-5340-11e7-b82b-005056b0018f)", etiqueta: "real" },
  { id: "montano", nombre: "Árbol del bosque de montaña", alto: [8, 16], tronco: 0.03, fuente: "Nuestro: el arbolado de la cordillera del diseño, sin especie fijada todavía", etiqueta: "nuestro" },
  { id: "arbusto", nombre: "Matorral espinoso", alto: [1.2, 3], tronco: 0, fuente: "Nuestro: el matorral de la sabana abierta y de las mesetas, sin especie fijada todavía", etiqueta: "nuestro" },
];
const N_ACACIA = 0;
const N_RIBERA = 1;
const N_PALMERA = 2;
const N_BAOBAB = 3;
const N_EUFORBIA = 4;
const N_MONTANO = 5;
const N_ARBUSTO = 6;

/**
 * LA HIERBA POR ZONAS: la llanura no es toda igual. Hay rasos de hierba corta, pastada hasta quedar en césped; pasto
 * medio; y manchas de hierba larga (Pennisetum y Themeda) que tras las lluvias llegan al pecho. Cuánto se alza una mata
 * en cada zona, respecto de la mata media (que en el juego, al doble, mide de 0,3 a 1,2 m: la hierba de transición).
 */
export const HIERBA = {
  /** On a short-grass plain (real: under 10 cm). */
  corta: 0.3,
  /** In a long-grass stand after the rains (real: 1,2 m), and in the dry season, grazed and trodden. */
  larga: 1.9,
  largaSeca: 1.45,
  fuente:
    "Watson y Kerfoot 1964, «A short note on the intensity of grazing of the Serengeti plains by plains-game», Z. Säugetierkunde 29: 317–320 (https://archive.org/details/biostor-182413): la hierba corta, pastada, rara vez pasa de 4 pulgadas (10 cm); la de transición, de 2 pies (60 cm); la larga, de Pennisetum mezianum y Themeda triandra, llega a 4 pies (1,2 m) tras las lluvias",
  etiqueta: "real",
  zonas: "Nuestro: dónde cae cada zona (un ruido lento de unos 250 m; más corta en suelo seco y desnudo, más larga en el húmedo)",
} as const;

export interface Arboles {
  readonly n: number;
  readonly x: Float32Array;
  readonly z: Float32Array;
  /** The ground under it, m. */
  readonly y: Float32Array;
  /** Its height in the game (already doubled), m. */
  readonly alto: Float32Array;
  /** Index into ESPECIES. */
  readonly especie: Uint8Array;
  readonly giro: Float32Array;
  /** 0 … 1: its own tint and shape. */
  readonly tono: Float32Array;
  /** They are sorted by subcell (250 m): subcell k holds trees `inicio[k]` … `inicio[k + 1] − 1`. */
  readonly inicio: Uint32Array;
  readonly lado: number;
}

/** One candidate every this many metres each way. */
const PASO = 18;

export function sembrar(h: Horneado, agua: (x: number, z: number, suelo: number) => number | undefined): Arboles {
  const lado = (2 * h.medio) / SAB_MAP.subcelda;
  const margen = 12;
  const n0 = Math.floor((2 * (h.medio - margen)) / PASO);
  const xs: number[] = [];
  const zs: number[] = [];
  const ys: number[] = [];
  const altos: number[] = [];
  const esp: number[] = [];
  const giros: number[] = [];
  const tonos: number[] = [];
  const celdas: number[] = [];
  for (let j = 0; j < n0; j++)
    for (let i = 0; i < n0; i++) {
      const x = -h.medio + margen + (i + 0.1 + 0.8 * h01(i, j, 11)) * PASO;
      const z = -h.medio + margen + (j + 0.1 + 0.8 * h01(i, j, 12)) * PASO;
      const dosel = mascaraEn(h, x, z, CANAL.dosel);
      if (h01(i, j, 13) >= dosel * 1.15) continue;
      if (mascaraEn(h, x, z, CANAL.roca) > 0.6) continue;
      const y = alturaEn(h, x, z);
      if (pendienteEn(h, x, z, 5) > 0.55 || agua(x, z, y) !== undefined) continue;
      const hum = mascaraEn(h, x, z, CANAL.humedad);
      const des = mascaraEn(h, x, z, CANAL.desnudo);
      const r = h01(i, j, 14);
      let e: number;
      if (y > 90 && hum > 0.2) e = N_MONTANO;
      else if (hum > 0.55) e = r < 0.22 ? N_PALMERA : r < 0.8 ? N_RIBERA : N_ACACIA;
      else if (des > 0.3) e = r < 0.45 ? N_EUFORBIA : N_ARBUSTO;
      else e = r < 0.012 ? N_BAOBAB : r < 0.3 ? N_ARBUSTO : N_ACACIA;
      const q = ESPECIES[e]!;
      const t = h01(i, j, 15);
      xs.push(x);
      zs.push(z);
      ys.push(y);
      altos.push((q.alto[0] + (q.alto[1] - q.alto[0]) * Math.pow(t, 1.5)) * SAB_MAP.escalaVida);
      esp.push(e);
      giros.push(h01(i, j, 16) * Math.PI * 2);
      tonos.push(h01(i, j, 17));
      celdas.push(Math.min(lado - 1, Math.floor((z + h.medio) / SAB_MAP.subcelda)) * lado + Math.min(lado - 1, Math.floor((x + h.medio) / SAB_MAP.subcelda)));
    }
  // Sorted by subcell (a counting sort).
  const n = xs.length;
  const inicio = new Uint32Array(lado * lado + 1);
  for (const c of celdas) inicio[c + 1]!++;
  for (let k = 0; k < lado * lado; k++) inicio[k + 1]! += inicio[k]!;
  const pon = inicio.slice(0, lado * lado);
  const out: Arboles = { n, x: new Float32Array(n), z: new Float32Array(n), y: new Float32Array(n), alto: new Float32Array(n), especie: new Uint8Array(n), giro: new Float32Array(n), tono: new Float32Array(n), inicio, lado };
  for (let k = 0; k < n; k++) {
    const d = pon[celdas[k]!]!++;
    out.x[d] = xs[k]!;
    out.z[d] = zs[k]!;
    out.y[d] = ys[k]!;
    out.alto[d] = altos[k]!;
    out.especie[d] = esp[k]!;
    out.giro[d] = giros[k]!;
    out.tono[d] = tonos[k]!;
  }
  return out;
}

/** The subcell of a point, or −1 off the map. */
export function subceldaDe(a: Arboles, x: number, z: number, medio = SAB_MAP.medio): number {
  const c = Math.floor((x + medio) / SAB_MAP.subcelda);
  const f = Math.floor((z + medio) / SAB_MAP.subcelda);
  return c < 0 || f < 0 || c >= a.lado || f >= a.lado ? -1 : f * a.lado + c;
}

/**
 * A trunk stands in the first `m` metres of the way from a point towards another (in a corridor a little wider than
 * she is): looking that way, it would fill the view.
 */
export function tapaVista(a: Arboles, x: number, z: number, hx: number, hz: number, m: number): boolean {
  const d = Math.hypot(hx - x, hz - z) || 1;
  const ux = (hx - x) / d;
  const uz = (hz - z) / d;
  const vistas = new Set<number>();
  for (const s of [0, m / 2, m])
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        const k = subceldaDe(a, x + ux * s + dx * 11, z + uz * s + dz * 11);
        if (k < 0 || vistas.has(k)) continue;
        vistas.add(k);
        for (let i = a.inicio[k]!; i < a.inicio[k + 1]!; i++) {
          const r = ESPECIES[a.especie[i]!]!.tronco * a.alto[i]!;
          if (r <= 0) continue;
          const px = a.x[i]! - x;
          const pz = a.z[i]! - z;
          const t = px * ux + pz * uz;
          if (t > -r && t < m + r && Math.abs(px * uz - pz * ux) < r + 1.2) return true;
        }
      }
  return false;
}

/** A trunk stands at this point (a wall to her): the tree's index, or −1. */
export function troncoEn(a: Arboles, x: number, z: number): number {
  for (let dz = -1; dz <= 1; dz++)
    for (let dx = -1; dx <= 1; dx++) {
      // Only the neighbours she is within a big trunk's reach of.
      const k = subceldaDe(a, x + dx * 11, z + dz * 11);
      if (k < 0 || ((dx !== 0 || dz !== 0) && k === subceldaDe(a, x, z))) continue;
      for (let i = a.inicio[k]!; i < a.inicio[k + 1]!; i++) {
        const r = ESPECIES[a.especie[i]!]!.tronco * a.alto[i]!;
        if (r > 0 && Math.abs(a.x[i]! - x) < r && Math.abs(a.z[i]! - z) < r && Math.hypot(a.x[i]! - x, a.z[i]! - z) < r) return i;
      }
    }
  return -1;
}
