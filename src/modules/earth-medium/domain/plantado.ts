import type { Plantada } from "@modules/nubes-abierto/domain/plantado";
import { ruido } from "@modules/oasis/domain/caverna";
import { FLORA_CRETACICA } from "../data/cretacico";
import { FUERA_TIERRA } from "../data/fauna";
import { CLAROS_TIERRA, COMANDANTE_TIERRA, LAGUNAS, LLEGADA_TIERRA, NODOS_TIERRA, PARADA_LLANURA, TERRENO_TIERRA } from "../data/earth-medium";
import { agua, altura, cauce, hacia, laguna, mezcla } from "./terreno";

/**
 * QUÉ CRECE EN EARTH MEDIO (docs/design/earth-medium.md), una lista determinista de la que salen el dibujo y los troncos que
 * paran el paso. Portes de la flora de Hell Creek que pinta la lámina: coníferas altas, árboles frondosos, magnolias en flor,
 * palmeras de abanico, cícadas, helechos, colas de caballo y hojas flotantes; sin hierba, que en el Cretácico no formaba praderas. Alturas, al doble de las reales.
 */
export type PorteTierra = "conifera" | "lejana" | "paraguas" | "frondoso" | "ginkgo" | "magnolia" | "palma" | "cicada" | "mata" | "cola" | "roca" | "tronco" | "loto";
export type PlantaTierra = Plantada & { readonly porte: PorteTierra };
/** How thick each is at the foot, as a part of its height; what has none stops no one. */
export const TRONCO_TIERRA: Readonly<Partial<Record<PorteTierra, number>>> = { conifera: 0.02, lejana: 0.02, paraguas: 0.018, frondoso: 0.03, ginkgo: 0.03, magnolia: 0.03, palma: 0.05, roca: 0.42 };
/** Which plant of Hell Creek each kind is (data/cretacico.ts). Those outside the edge are of today; the spikes of blossom grow round her (earth-medium-flora.ts). */
export const ES_TIERRA: Readonly<Partial<Record<PorteTierra, string>>> = { conifera: "secuoya-k", paraguas: "araucaria-k", frondoso: "platano-k", ginkgo: "ginkgo-k", magnolia: "magnolia-k", palma: "palmera-k", cicada: "cicada-k", mata: "helecho-k", cola: "cola-de-caballo-k", loto: "hoja-flotante-k" };
/** How tall a grown one stands here, m: twice the real one, as everything that grows outdoors (reglas.md §6.3). */
export const adultaTierra = (p: PorteTierra): number => FUERA_TIERRA * FLORA_CRETACICA.find((f) => f.id === ES_TIERRA[p])!.alto.valor;

const azar = (i: number, j: number, s: number): number => {
  const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** The points of a loose grid of `paso` m, out to `hasta` from the middle. */
function* sueltos(paso: number, semilla: number, hasta: number): Generator<{ x: number; z: number; k: number; q: number }> {
  const n = Math.ceil(hasta / paso);
  for (let i = -n; i < n; i++)
    for (let j = -n; j < n; j++) yield { x: (i + 0.9 * azar(i, j, semilla)) * paso, z: (j + 0.9 * azar(i, j, semilla + 1)) * paso, k: azar(i, j, semilla + 2), q: azar(i, j, semilla + 3) };
}
const cuesta = (x: number, z: number, y: number): number => Math.max(Math.abs(altura(x + 3, z) - y), Math.abs(altura(x, z + 3) - y)) / 3;

/** Left clear of anything with a trunk: below the islands (the fauna's way), round the colossal commander, where people gather and where she arrives. */
export function despejado(x: number, z: number): boolean {
  return (
    NODOS_TIERRA.some((n) => Math.hypot(x - n.x, z - n.z) < 104) ||
    Math.hypot(x - COMANDANTE_TIERRA.x, z - COMANDANTE_TIERRA.z) < 134 ||
    CLAROS_TIERRA.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + 5) ||
    Math.hypot(x - LLEGADA_TIERRA.x, z - LLEGADA_TIERRA.z) < 26 ||
    Math.hypot(x - PARADA_LLANURA.x, z - PARADA_LLANURA.z) < 12
  );
}

/** What grows, on `suelo`: the ground as it is drawn, which cuts the steepest ledges. */
export function plantadoTierra(suelo: (x: number, z: number) => number = altura): readonly PlantaTierra[] {
  const out: PlantaTierra[] = [];
  const borde = TERRENO_TIERRA.lado;
  // The trees: an open forest in the west, thicker along the edge; by the water, the broad ones; few on the plain.
  for (const { x, z, k, q } of sueltos(23, 1, 1100)) {
    const e = hacia(x, z);
    if (e > 0.985 || despejado(x, z)) continue;
    const m = mezcla(x, z);
    const junta = ruido(x / 90 + 40, z / 90);
    const cinta = e > 0.86 ? 0.9 : 0.58 * (0.5 + junta);
    if (q > m.bosque * cinta + m.humedal * 0.34 * junta + m.lomas * 0.05 + m.llanura * (junta > 0.72 ? 0.26 : 0.012)) continue;
    const y = suelo(x, z);
    if (agua(x, z, y) !== undefined || cauce(x, z).fuera < 5 || laguna(x, z).e < 1.12 || cuesta(x, z, y) > 0.6) continue;
    const t = azar(x, z, 9);
    const porte: PorteTierra = m.bosque > 0.5 ? (k < 0.66 ? "conifera" : k < 0.76 ? "paraguas" : k < 0.82 ? "frondoso" : k < 0.86 ? "ginkgo" : k < 0.94 ? "magnolia" : "palma") : k < 0.2 ? "conifera" : k < 0.45 ? "frondoso" : k < 0.74 ? "magnolia" : "palma";
    out.push({ porte, x, y, z, t: adultaTierra(porte) * (porte === "conifera" ? 0.45 + 0.65 * t : 0.65 + 0.45 * t), k });
  }
  // Outside, the hills of today and their own forest: only to be seen.
  for (const { x, z, k, q } of sueltos(46, 30, borde - 20)) {
    if (hacia(x, z) < 1.05 || q > 0.45 + 0.5 * ruido(x / 210, z / 210 + 9) || cauce(x, z).fuera < 16) continue;
    out.push({ porte: "lejana", x, y: suelo(x, z), z, t: 22 + 24 * k, k: q });
  }
  // The ferns: the whole plain in companies, and the forest's floor.
  for (const { x, z, k, q } of sueltos(12, 50, 1100)) {
    if (hacia(x, z) > 0.99) continue;
    const m = mezcla(x, z);
    const junta = ruido(x / 44 + 12, z / 44);
    if (q > m.llanura * (junta > 0.46 ? 0.62 : 0.16) + m.bosque * 0.24 + m.humedal * 0.3 * junta + m.lomas * 0.05) continue;
    const y = suelo(x, z);
    if (agua(x, z, y) !== undefined || cuesta(x, z, y) > 0.7) continue;
    if (CLAROS_TIERRA.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + 2) || Math.hypot(x - LLEGADA_TIERRA.x, z - LLEGADA_TIERRA.z) < 7 || Math.hypot(x - PARADA_LLANURA.x, z - PARADA_LLANURA.z) < 6) continue;
    const cicada = azar(x, z, 6) > 0.94;
    out.push({ porte: cicada ? "cicada" : "mata", x, y: y - 0.12, z, t: cicada ? adultaTierra("cicada") * (0.6 + 0.5 * k) : adultaTierra("mata") * (0.5 + 0.6 * k * k) * (1 + 0.25 * m.bosque), k: azar(x, z, 4) });
  }
  // The horsetails, their feet in the water or by it.
  for (const { x, z, k, q } of sueltos(13, 70, 1000)) {
    const [l, c] = [laguna(x, z).e, cauce(x, z).fuera];
    const cerca = (l > 0.84 && l < 1.3) || (c > -5 && c < 13);
    if (!cerca || q > 0.5 * (0.35 + ruido(x / 50, z / 50 + 3)) || hacia(x, z) > 0.99) continue;
    const y = suelo(x, z);
    const w = agua(x, z, y);
    if ((w !== undefined && w - y > 1.1) || CLAROS_TIERRA.some((d) => Math.hypot(x - d.x, z - d.z) < d.r)) continue;
    out.push({ porte: "cola", x, y: y - 0.1, z, t: adultaTierra("cola") * (0.6 + 0.5 * k * k), k: azar(x, z, 9) });
  }
  // Stones of the badlands, and logs that fell in the forest and by the river.
  for (const { x, z, k, q } of sueltos(29, 90, 1100)) {
    if (hacia(x, z) > 0.97 || despejado(x, z)) continue;
    const m = mezcla(x, z);
    const y = suelo(x, z);
    if (agua(x, z, y) !== undefined) continue;
    if (q < m.lomas * 0.5 + 0.012) out.push({ porte: "roca", x, y: y - 0.3, z, t: 1.2 + 5 * k ** 2.4, k });
    else if (q < 0.1 * m.bosque + 0.14 * m.humedal && cuesta(x, z, y) < 0.16) out.push({ porte: "tronco", x, y: y + 0.1, z, t: 9 + 15 * k, k });
  }
  for (const l of LAGUNAS)
    for (let i = 0; i < 150; i++) {
      const a = azar(i, l.x, 60) * Math.PI * 2;
      const r = Math.sqrt(azar(i, l.x, 61)) * 0.98;
      const [x, z] = [l.x + Math.cos(a) * r * l.rx, l.z + Math.sin(a) * r * l.rz];
      const y = suelo(x, z);
      const w = agua(x, z, y);
      if (w === undefined || w - y < 0.5 || w - y > 4 || ruido(x / 24, z / 24 + 60) < 0.46) continue;
      out.push({ porte: "loto", x, y: w + 0.05, z, t: 1 + 2 * azar(i, 3, 62) ** 2, k: azar(i, 5, 63) });
    }
  return out;
}
