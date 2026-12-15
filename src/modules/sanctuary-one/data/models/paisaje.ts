import { C, m, pz, type ModelDef } from "./kit";
import { BERG_FACTS, DERIVA, VARADO, tabularBerg, type BergSpec } from "../iceberg";

/**
 * The landscape models (SampleSceneBuilder.WildCaps.cs, Territorio.cs, Icebergs.cs): what polar fauna really uses on
 * the wild caps (pressure ridge, snowdrift, rock outcrop, wind scour with lichen), the glacier tongue where the land
 * island was (K6: seracs, crevasses, moraine, nunatak, blue ice, bergy bits and growlers), and the two tabular icebergs (data/iceberg.ts: real walls, colours, ice foot and ramp; the keel down to the
 * shallow bottom).
 */
const WC = (what: string) => `Cold Sanctuary, Assets/Editor/SampleSceneBuilder.WildCaps.cs ${what}`;
const IB = (what: string) => `Cold Sanctuary, Assets/Editor/SampleSceneBuilder.Icebergs.cs ${what}; ${BERG_FACTS.source}`;
/**
 * A tabular iceberg (data/iceberg.ts): its parts, and on the grounded one its decks (the ice foot, the ramp's steps and
 * the top) as walk floors, so she and the animals stand on it.
 */
function berg(s: BergSpec, where: string): ModelDef {
  const g = tabularBerg(s);
  const d = pz(s.id, "terreno", "icebergs", `${s.name}: tabular de ${s.length} × ${s.width} m, ${s.freeboard} m fuera del agua, pie de hielo y rampa de nieve`, BERG_FACTS.colors.pared, g.parts, "real", IB(where));
  return s.walkable ? { ...d, decks: g.decks.map((q) => ({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2, w: q.x1 - q.x0, d: q.z1 - q.z0, y: q.y })) } : d;
}

/**
 * A swarm or a shoal (T41): `n` small bodies of `s` m in a cloud `w` m across and `h` m high (its foot at 0), in the
 * given colours by turns; `y0` lifts it. Deterministic (the golden angle), the same on every load.
 */
function enjambre(w: number, h: number, s: number, colors: readonly number[], n: number, y0 = 0): ReturnType<typeof C>[] {
  return Array.from({ length: n }, (_, i) => {
    const a = i * 2.399963;
    const r = (w / 2 - s) * Math.sqrt((i + 0.5) / n);
    const y = y0 + s / 2 + ((i * 0.618034) % 1) * (h - s);
    return C(Math.cos(a) * r, y, Math.sin(a) * r, s * 1.6, s * 0.6, s, colors[i % colors.length]);
  });
}

export const PAISAJE_MODELS: readonly ModelDef[] = [
  m("cresta-presion", "naturaleza", "hielo-silvestre", "Placa de una cresta de presión (abrigo del oso y del zorro)", 3, 2, 0.9, 0xb8dbf2, "caja", "real", WC("cresta de presión")),
  { ...m("ventisquero", "naturaleza", "hielo-silvestre", "Ventisquero a sotavento (guarida de la osa)", 8, 0.5, 18, 0xf0f5fa, "caja", "real", WC("ventisquero")), walkThrough: true },
  m("roca-nunatak", "naturaleza", "roca", "Afloramiento de roca (nunatak: nido y posadero del petrel)", 4, 3, 4, 0x5c5754, "caja", "real", WC("afloramiento de roca")),
  m("roca-nunatak-alta", "naturaleza", "roca", "Peña mayor del afloramiento (5 m)", 4.5, 5, 4, 0x5c5754, "caja", "real", WC("afloramiento de roca, la mayor")),
  { ...m("liquen-viento", "naturaleza", "flora-tundra", "Hueco de viento con liquen a la vista", 4, 0.03, 7, 0x9a9a6a, "caja", "real", WC("hueco de viento y liquen")), walkThrough: true },
  { ...m("descansadero", "naturaleza", "hielo-silvestre", "Descansadero de la orilla (foca y morsa)", 9, 0.4, 3.2, 0xf0f5fa, "caja", "real", WC("descansadero")), walkThrough: true },
  // The caps' own surface (Berón 2026-11-20: «¿los casquetes son realistas?»), docs/design/santuario1.md §Casquetes: wind-cut
  // snow ridges along the wind (sastrugi, 10–50 cm), hummocks of broken ice on the edges, and the cracks of the shore.
  { ...pz("sastrugi", "naturaleza", "hielo-casquete", "Sastrugi (crestas de nieve talladas por el viento)", 0xf6f9fb, [C(0, 0.1, 0, 0.9, 0.2, 4.2), C(0.1, 0.24, -0.4, 0.55, 0.1, 2.8), C(-0.1, 0.31, -0.8, 0.3, 0.06, 1.4)], "real", "Sastrugi: crestas de 0,1–0,5 m alineadas con el viento dominante (Filhol y Sturm 2015, «Snow bedforms: a review, new data, and a formation model», J. Geophys. Res. Earth Surf.)"), walkThrough: true },
  pz("hummock", "naturaleza", "hielo-casquete", "Montículo de hielo roto (hummock) cubierto de nieve", 0xd4e7f2, [C(0, 0.35, 0, 2.6, 0.7, 2.2, 0xd4e7f2), C(0.3, 0.85, 0.2, 1.4, 0.5, 1.2, 0xc4dff0), C(-0.5, 0.6, -0.5, 1.0, 0.6, 0.9, 0xb8d8ec), C(0.1, 0.72, 0.1, 2.2, 0.06, 1.8, 0xf6f9fb)], "real", "Hummocks: bloques de hielo roto de 0,5–2 m apilados por la presión (WMO Sea-Ice Nomenclature, «hummock»)"),
  { ...m("grieta-marea", "naturaleza", "hielo-casquete", "Grieta de marea (el hielo fijo se rompe donde sube y baja con la marea, junto a la costa o la lengua de un glaciar)", 1.2, 0.02, 14, 0x2e5a6e, "caja", "real", "Tide crack: grieta paralela a la costa del hielo fijo (WMO Sea-Ice Nomenclature, «tide crack»)"), walkThrough: true },
  // K6 (Berón 2026-12-15 22:47: «recrear glaciares… lo más realista posible»): the glacier tongue where the island was
  // (data/paisaje.ts `glacier`; docs/design/santuario1.md «El área polar»). Heights are the real ones of each feature,
  // bar the calving front's: there it is the seracs on the tongue's 25 cm freeboard (simplification: a real tongue's ice
  // cliff stands 10–50 m out of the water).
  pz("serac", "naturaleza", "glaciar", "Seracs del frente del glaciar (bloques de hielo entre grietas que se cruzan)", 0xe4f0f7, [C(0, 2, 0, 4, 4, 3.4, 0xe4f0f7), C(2.6, 1.4, 0.6, 2, 2.8, 2.4, 0xcfe4f0), C(-2.4, 2.8, -0.4, 2.2, 5.6, 2.6, 0xd8eaf4), C(-0.6, 4.1, 0.2, 2.6, 0.3, 2.8, 0xf6f9fb), C(0.4, 0.8, 1.75, 3.2, 1.6, 0.1, 0x7fb3d1)], "real", "Serac: bloque o columna de hielo glaciar entre grietas que se cruzan, en los frentes y las cascadas de hielo (Cuffey y Paterson 2010, The Physics of Glaciers, 4.ª ed., cap. 10; https://en.wikipedia.org/wiki/Serac)"),
  { ...pz("grieta-glaciar", "naturaleza", "glaciar", "Grieta transversal del glaciar (se abre de través al flujo donde el hielo se estira)", 0x2b5d7a, [C(0, 0.01, 0, 1.4, 0.02, 18, 0x1f4a63), C(0.85, 0.02, 0, 0.3, 0.04, 17, 0x8fc3de), C(-0.85, 0.02, 0, 0.3, 0.04, 17, 0x8fc3de)], "real", "Grietas transversales: se abren perpendiculares a la tensión, de través al flujo, donde el glaciar se acelera o se estira (Cuffey y Paterson 2010, The Physics of Glaciers, 4.ª ed., cap. 10; Colgan et al. 2016, Rev. Geophys. 54:119). Que se pise sin caer: simplificación"), walkThrough: true },
  { ...pz("morrena-central", "naturaleza", "glaciar", "Morrena central (franja de rocas que baja por el medio donde se juntan dos corrientes de hielo)", 0x4f4a45, [C(0, 0.15, 0, 3, 0.3, 7, 0x4f4a45), C(0.6, 0.3, -1.5, 1.1, 0.6, 1.2, 0x6a625a), C(-0.7, 0.25, 1.8, 0.9, 0.5, 1, 0x3e3a36), C(0.2, 0.22, 2.6, 0.7, 0.44, 0.8, 0x5c5754)], "real", "Morrena central: las morrenas laterales de dos glaciares que se unen siguen juntas por el medio del flujo (Benn y Evans 2010, Glaciers and Glaciation, 2.ª ed.; https://en.wikipedia.org/wiki/Moraine#Medial_moraine)"), walkThrough: true },
  pz("nunatak-glaciar", "naturaleza", "roca", "Nunatak: la cima de un monte que asoma del glaciar (nido del petrel níveo)", 0x5c5754, [C(0, 3, 0, 16, 6, 13, 0x5c5754), C(1.5, 7.5, -1, 9, 3, 8, 0x4f4a47), C(1, 10, -0.5, 4.5, 2, 4, 0x433f3c), C(-4, 6.2, 2.5, 4, 0.4, 3, 0xf6f9fb), C(5.5, 2.4, 3, 3, 0.5, 4, 0xf6f9fb)], "real", "Nunatak: cima rocosa que sobresale del hielo (https://en.wikipedia.org/wiki/Nunatak); el petrel níveo cría en grietas de nunataks a cientos de km tierra adentro (Australian Antarctic Division, «Snow petrel»)"),
  { ...pz("hielo-azul", "naturaleza", "glaciar", "Hielo azul a sotavento del nunatak (el viento catabático barre la nieve)", 0x7fb8da, [C(0, 0.01, 0, 22, 0.02, 14, 0x7fb8da), C(3, 0.02, 2, 9, 0.02, 5, 0x6aa8cf)], "real", "Áreas de hielo azul: el viento catabático se lleva la nieve y deja el hielo glaciar a la vista, sobre todo a sotavento de los nunataks (Bintanja 1999, Rev. Geophys. 37:337)"), walkThrough: true },
  { ...pz("bergy-bit", "naturaleza", "glaciar", "Bergy bit: témpano desprendido del frente (1–5 m fuera del agua)", 0xe4f0f7, [C(0, 1.25, 0, 7, 2.5, 5.5, 0xe4f0f7), C(1, 2.9, 0.5, 4, 0.8, 3, 0xd2e6f2), C(0, 0.1, 0, 8, 0.2, 6.4, 0x6aa8cf)], "real", "Bergy bit: trozo de hielo glaciar de 1–5 m fuera del agua y 100–300 m² (WMO Sea-Ice Nomenclature, WMO-No. 259)"), walkThrough: true },
  { ...pz("growler", "naturaleza", "glaciar", "Growler: trozo pequeño de hielo glaciar, casi a ras del agua", 0xd2e6f2, [C(0, 0.4, 0, 3, 0.8, 2.4, 0xd2e6f2), C(0.4, 0.85, 0.2, 1.4, 0.3, 1, 0xe4f0f7)], "real", "Growler: menos de 1 m fuera del agua y unos 20 m² (WMO Sea-Ice Nomenclature, WMO-No. 259)"), walkThrough: true },
  // T28 (Berón 2026-12-08, D6): the favourite food left on the trees' tops for each land species (data/viajes.ts
  // COMIDA_FAVORITA, each with its source): small heaps on the roof, walked through.
  { ...pz("comida-grasa-foca", "naturaleza", "comida-favorita", "Grasa de foca: la comida favorita del oso polar", 0xf0e2c0, [C(0, 0.12, 0, 0.9, 0.24, 0.6), C(0.1, 0.27, 0, 0.6, 0.08, 0.45, 0x5d6670)], "real", "Stirling & McEwan 1975, Can J Zool 53:1021: el oso come ante todo la grasa y la piel de la foca"), walkThrough: true },
  { ...pz("comida-liquen", "naturaleza", "comida-favorita", "Liquen de reno (Cladonia): la comida favorita del reno", 0xcfd0a8, [C(0, 0.1, 0, 1.4, 0.2, 1.4), C(0.3, 0.22, 0.2, 0.6, 0.1, 0.6, 0xb8bc8a)], "real", "Heggberget et al. 2002, Rangifer 22:13: el liquen, la mayor parte de su dieta en invierno"), walkThrough: true },
  { ...pz("comida-sauce", "naturaleza", "comida-favorita", "Ramas y hojas de sauce ártico (Salix arctica): la comida favorita de la liebre y el buey almizclero", 0x6a8a3a, [C(0, 0.1, 0, 1.2, 0.2, 0.9), C(0, 0.24, 0, 1.4, 0.06, 0.12, 0x7a5a3a), C(0.2, 0.24, 0.3, 1.1, 0.06, 0.12, 0x7a5a3a)], "real", "ADW Lepus arcticus y Ovibos moschatus; Klein & Bay 1994"), walkThrough: true },
  { ...pz("comida-lemmings", "naturaleza", "comida-favorita", "Lemmings: la comida favorita del zorro ártico", 0x8a6a4a, [C(-0.15, 0.05, 0, 0.12, 0.1, 0.25), C(0.15, 0.05, 0.1, 0.12, 0.1, 0.25), C(0, 0.05, -0.2, 0.12, 0.1, 0.25)], "real", "Angerbjörn et al. 1999, J Anim Ecol 68:34"), walkThrough: true },
  { ...pz("comida-carne", "naturaleza", "comida-favorita", "Carne de buey almizclero: la comida favorita del lobo ártico", 0x9a3a32, [C(0, 0.15, 0, 0.9, 0.3, 0.6), C(0.2, 0.2, 0.1, 0.12, 0.08, 0.7, 0xeee6d8)], "real", "Mech 1995, Arctic 48:329 (lobos de Ellesmere)"), walkThrough: true },
  { ...pz("comida-kril", "naturaleza", "comida-favorita", "Kril antártico en una cubeta de agua: la comida favorita del pingüino de Adelia y del petrel níveo", 0x9fb7c4, [C(0, 0.12, 0, 1.0, 0.24, 1.0), C(0, 0.25, 0, 0.86, 0.03, 0.86, 0xe0704a)], "real", "Ainley 2002, The Adélie Penguin; Ainley et al. 1984 (petrel níveo): Euphausia superba"), walkThrough: true },
  { ...pz("comida-pescado", "naturaleza", "comida-favorita", "Peces de plata antárticos (Pleuragramma): la comida favorita del pingüino emperador", 0x9fb7c4, [C(0, 0.12, 0, 1.0, 0.24, 1.0), C(-0.15, 0.26, 0, 0.12, 0.04, 0.6, 0xc6ced6), C(0.15, 0.26, 0.05, 0.12, 0.04, 0.6, 0xc6ced6)], "real", "Cherel & Kooyman 1998, Mar Biol 130:335"), walkThrough: true },
  // T41 (Berón 2026-12-09, D29): the marine ones' best food, in the water at the top of the trees (data/viajes.ts
  // COMIDA_MARINA, each with its source): swarms, shoals and nets that float in the trees' magic water, swum through.
  { ...pz("comida-kril-enjambre", "naturaleza", "comida-favorita", "Enjambre de kril antártico: la mejor comida de la ballena jorobada", 0xe0704a, enjambre(5, 3, 0.35, [0xe0704a, 0xf08a60, 0xd06040], 18), "real", "Nowacek et al. 2011, PLoS ONE 6:e19173: las jorobadas del Antártico comen casi solo kril (Euphausia superba)"), walkThrough: true },
  { ...pz("comida-austromerluza", "naturaleza", "comida-favorita", "Austromerluzas antárticas en su red: la mejor comida de la orca", 0x4f514c, [C(0, 0.05, 0, 2.4, 0.1, 2.4, 0x8a7a5a), C(-0.6, 0.35, 0, 0.32, 0.4, 1.7), C(0.1, 0.6, 0.3, 0.32, 0.4, 1.6, 0x5a5a52), C(0.7, 0.35, -0.2, 0.3, 0.38, 1.5), C(0, 1.0, -0.4, 0.3, 0.36, 1.5, 0x5a5a52)], "real", "Pitman & Ensor 2003, J Cetacean Res Manage 5:131: las orcas del tipo C comen austromerluza antártica (Dissostichus mawsoni)"), walkThrough: true },
  { ...pz("comida-calamar", "naturaleza", "comida-favorita", "Calamares y peces: la mejor comida del delfín mular", 0xd89a8a, [...enjambre(2.4, 1.6, 0.5, [0xd89a8a, 0xe8b0a0], 8), ...enjambre(2, 1.2, 0.3, [0xc6ced6], 8, 0.4)], "real", "ADW, Tursiops truncatus: come sobre todo peces y también calamares"), walkThrough: true },
  { ...pz("comida-banco-plata", "naturaleza", "comida-favorita", "Banco de peces de plata antárticos (Pleuragramma): la mejor comida de la foca de Weddell", 0xc6ced6, enjambre(2.4, 1.6, 0.25, [0xc6ced6, 0xdfe6ec], 16), "real", "Plötz 1986, Polar Biol 6:97: el pez de plata, su presa principal en verano"), walkThrough: true },
  { ...pz("comida-almejas", "naturaleza", "comida-favorita", "Red de almejas: la mejor comida de la morsa", 0x6a5a40, [C(0, 0.3, 0, 1.4, 0.6, 1.4, 0x6a5a40), C(-0.3, 0.66, -0.3, 0.3, 0.14, 0.22, 0xd8d0b8), C(0.25, 0.66, 0.1, 0.3, 0.14, 0.22, 0xd8d0b8), C(-0.1, 0.66, 0.35, 0.28, 0.14, 0.2, 0xc8c0a8), C(0.35, 0.66, -0.35, 0.28, 0.14, 0.2, 0xc8c0a8)], "real", "Fay 1982, North American Fauna 74: almejas del fondo (Mya, Serripes, Macoma)"), walkThrough: true },
  berg(VARADO, "Iceberg_varado (−500, −500)"),
  berg(DERIVA, "Iceberg_deriva (540, 200) → (520, −260)"),
];
