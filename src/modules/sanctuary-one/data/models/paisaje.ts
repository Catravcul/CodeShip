import { C, m, pz, type ModelDef } from "./kit";
import { BERG_FACTS, DERIVA, VARADO, tabularBerg, type BergSpec } from "../iceberg";

/**
 * The landscape models (SampleSceneBuilder.WildCaps.cs, Territorio.cs, Icebergs.cs): what polar fauna really uses on
 * the wild caps (pressure ridge, snowdrift, rock outcrop, wind scour with lichen), the tundra's plants on the land
 * island, and the two tabular icebergs (data/iceberg.ts: real walls, colours, ice foot and ramp; the keel down to the
 * shallow bottom).
 */
const WC = (what: string) => `Cold Sanctuary, Assets/Editor/SampleSceneBuilder.WildCaps.cs ${what}`;
const IB = (what: string) => `Cold Sanctuary, Assets/Editor/SampleSceneBuilder.Icebergs.cs ${what}; ${BERG_FACTS.source}`;
const TU = (what: string) => `Cold Sanctuary, Assets/Editor/SampleSceneBuilder.Territorio.cs ${what} (docs/territorio-polar.md)`;
/**
 * A tabular iceberg (data/iceberg.ts): its parts, and on the grounded one its decks (the ice foot, the ramp's steps and
 * the top) as walk floors, so she and the animals stand on it.
 */
function berg(s: BergSpec, where: string): ModelDef {
  const g = tabularBerg(s);
  const d = pz(s.id, "terreno", "icebergs", `${s.name}: tabular de ${s.length} × ${s.width} m, ${s.freeboard} m fuera del agua, pie de hielo y rampa de nieve`, BERG_FACTS.colors.pared, g.parts, "real", IB(where));
  return s.walkable ? { ...d, decks: g.decks.map((q) => ({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2, w: q.x1 - q.x0, d: q.z1 - q.z0, y: q.y })) } : d;
}

export const PAISAJE_MODELS: readonly ModelDef[] = [
  m("cresta-presion", "naturaleza", "hielo-silvestre", "Placa de una cresta de presión (abrigo del oso y del zorro)", 3, 2, 0.9, 0xb8dbf2, "caja", "real", WC("cresta de presión")),
  { ...m("ventisquero", "naturaleza", "hielo-silvestre", "Ventisquero a sotavento (guarida de la osa)", 8, 0.5, 18, 0xf0f5fa, "caja", "real", WC("ventisquero")), walkThrough: true },
  m("roca-nunatak", "naturaleza", "roca", "Afloramiento de roca (nunatak: nido y posadero del petrel)", 4, 3, 4, 0x5c5754, "caja", "real", WC("afloramiento de roca")),
  m("roca-nunatak-alta", "naturaleza", "roca", "Peña mayor del afloramiento (5 m)", 4.5, 5, 4, 0x5c5754, "caja", "real", WC("afloramiento de roca, la mayor")),
  { ...m("liquen-viento", "naturaleza", "flora-tundra", "Hueco de viento con liquen a la vista", 4, 0.03, 7, 0x9a9a6a, "caja", "real", WC("hueco de viento y liquen")), walkThrough: true },
  { ...m("descansadero", "naturaleza", "hielo-silvestre", "Descansadero de la orilla (foca y morsa)", 9, 0.4, 3.2, 0xf0f5fa, "caja", "real", WC("descansadero")), walkThrough: true },
  { ...m("tundra-musgo", "naturaleza", "flora-tundra", "Colchón de musgo y liquen de la tundra", 3, 0.08, 3, 0x7a8a4a, "caja", "real", TU("tundra")), walkThrough: true },
  { ...m("tundra-sauce", "naturaleza", "flora-tundra", "Sauce ártico (Salix arctica, rastrero)", 1.2, 0.15, 1.2, 0x6a8a3a, "arbol", "real", TU("tundra: Salix arctica")), walkThrough: true },
  { ...m("tundra-dryas", "naturaleza", "flora-tundra", "Dríada de ocho pétalos en flor (Dryas octopetala)", 0.8, 0.12, 0.8, 0xe8e0a0, "arbol", "real", TU("tundra: Dryas octopetala")), walkThrough: true },
  { ...m("tundra-algodon", "naturaleza", "flora-tundra", "Algodón ártico (Eriophorum)", 0.6, 0.3, 0.6, 0xf2f2ea, "arbol", "real", TU("tundra: charcas con Eriophorum")), walkThrough: true },
  { ...m("tundra-charca", "naturaleza", "flora-tundra", "Charca de tundra", 6, 0.02, 4, 0x5a8fae, "cilindro", "real", TU("charcas")), walkThrough: true },
  // The caps' own surface (Berón 2026-11-20: «¿los casquetes son realistas?»), docs/design/santuario1.md §Casquetes: wind-cut
  // snow ridges along the wind (sastrugi, 10–50 cm), hummocks of broken ice on the edges, and the cracks of the shore.
  { ...pz("sastrugi", "naturaleza", "hielo-casquete", "Sastrugi (crestas de nieve talladas por el viento)", 0xf6f9fb, [C(0, 0.1, 0, 0.9, 0.2, 4.2), C(0.1, 0.24, -0.4, 0.55, 0.1, 2.8), C(-0.1, 0.31, -0.8, 0.3, 0.06, 1.4)], "real", "Sastrugi: crestas de 0,1–0,5 m alineadas con el viento dominante (Filhol y Sturm 2015, «Snow bedforms: a review, new data, and a formation model», J. Geophys. Res. Earth Surf.)"), walkThrough: true },
  pz("hummock", "naturaleza", "hielo-casquete", "Montículo de hielo roto (hummock) cubierto de nieve", 0xd4e7f2, [C(0, 0.35, 0, 2.6, 0.7, 2.2, 0xd4e7f2), C(0.3, 0.85, 0.2, 1.4, 0.5, 1.2, 0xc4dff0), C(-0.5, 0.6, -0.5, 1.0, 0.6, 0.9, 0xb8d8ec), C(0.1, 0.72, 0.1, 2.2, 0.06, 1.8, 0xf6f9fb)], "real", "Hummocks: bloques de hielo roto de 0,5–2 m apilados por la presión (WMO Sea-Ice Nomenclature, «hummock»)"),
  { ...m("grieta-marea", "naturaleza", "hielo-casquete", "Grieta de marea (el hielo fijo se rompe donde sube y baja con la marea)", 1.2, 0.02, 14, 0x2e5a6e, "caja", "real", "Tide crack: grieta paralela a la costa del hielo fijo (WMO Sea-Ice Nomenclature, «tide crack»)"), walkThrough: true },
  berg(VARADO, "Iceberg_varado (−500, −500)"),
  berg(DERIVA, "Iceberg_deriva (540, 200) → (520, −260)"),
];
