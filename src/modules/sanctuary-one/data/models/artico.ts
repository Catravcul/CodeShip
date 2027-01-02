import { C, m, pz, type ModelDef, type Part } from "./kit";

/**
 * K9 (Berón 2026-12-16 04:17: «tenemos más área para que el ártico quede a detalle»): the Arctic of the 1 in detail, in
 * the middle sea the globe left (data/banquisa.ts) and on the Petermann tongue and the Ellesmere coast (data/paisaje.ts):
 * the pack ice of Nares Strait with its first-year and multi-year floes, pressure ridges, leads refrozen as nilas,
 * pancake and brash ice at the polynya's edge; the tongue's meltwater rivers and lakes, its rifts and lateral moraines;
 * the coast's arctic poppies, lichen-crusted boulders, scree, braided meltwater streams and frost polygons. Each with
 * its source, its real size (the floes, small floes of the WMO's classes: 20–100 m), and nothing in the air.
 */
const WMO = "WMO Sea-Ice Nomenclature (WMO-No. 259)";

/** Colours of sea ice (ours, from photos of Nares Strait floes: Kwok 2005; NSIDC «All about sea ice»). */
// Melt ponds turquoise as in the photos (Berón 2026-12-17; NSIDC «melt ponds»: the light that passes the thin ice under them).
const K = { nieve: 0xeef3f6, canto: 0xbcd6e4, hondo: 0x5f9fc0, cresta: 0xd6e8f2, charco: 0x3fc2cf, viejo: 0xe4eef4, azul: 0x62c4d6, nilas: 0x4a6470 } as const;

/**
 * A floe: its plan as overlapping slabs (x, z, w, d), `thick` m of ice with `top` m of it out of the water (a tenth or
 * so: ice ~0,9 of the sea's density) and its snow; its slabs' tops are walk decks (one steps out of a lead onto it).
 * Placed at the water line (layout.ts: sea items at WATER_Y), so y = 0 is the sea.
 */
function floe(id: string, label: string, slabs: readonly (readonly [number, number, number, number])[], thick: number, top: number, extra: readonly Part[], source: string): ModelDef {
  const parts: Part[] = [];
  for (const [x, z, w, d] of slabs) {
    // The ice from its underside to the snow, its edge pale where it rises out of the water; the snow on top.
    parts.push(C(x, (top - thick) / 2, z, w, thick - top, d, K.hondo));
    parts.push(C(x, (top - 0.12) / 2, z, w + 0.04, top - 0.12, d + 0.04, K.canto));
    parts.push(C(x, top - 0.06, z, w, 0.12, d, K.nieve));
  }
  return { ...pz(id, "naturaleza", "banquisa", label, K.nieve, [...parts, ...extra], "real", source), walkThrough: true, decks: slabs.map(([x, z, w, d]) => ({ x, z, w, d, y: top })) };
}

/**
 * A pressure ridge's sail along x at z, `len` m long: two staggered rows of broken blocks (0,3–1 m across, as the ice
 * that broke was thin) piled 0,4–`alto` m over the floe's top (`top`), highest along its crest.
 */
function cresta(x0: number, z: number, len: number, alto: number, top: number): Part[] {
  const out: Part[] = [];
  const n = Math.max(4, Math.round(len / 1.1));
  for (let i = 0; i < n; i++)
    for (const fila of [-1, 1]) {
      const w = 0.8 + 0.5 * ((i * 0.618 + (fila > 0 ? 0.3 : 0)) % 1);
      const h = 0.4 + (alto - 0.4) * (0.5 + 0.5 * Math.sin(i * 1.7 + fila)) * (fila > 0 ? 1 : 0.7);
      out.push(C(x0 + (i + 0.5 + (fila > 0 ? 0.5 : 0)) * (len / (n + 1)), top + h / 2, z + fila * (0.45 + 0.2 * Math.sin(i * 2.3)), w, h, 0.7 + 0.4 * ((i * 0.37) % 1), (i + (fila > 0 ? 1 : 0)) % 3 ? K.cresta : K.canto));
    }
  return out;
}

const FY_SRC = `Hielo de un año (first-year ice: 0,3–2 m, del invierno) y crestas de presión (sail de 1–2 m sobre el témpano): ${WMO}; Timco y Burden 1997, Cold Reg. Sci. Technol. 26:65 (crestas de un año). Charcos de fusión en verano (NSIDC, «All about sea ice: melt ponds»). La banquisa del estrecho de Nares, de hielo de un año y plurianual (Kwok 2005, Geophys. Res. Lett. 32:L24502)`;
const MY_SRC = `Hielo plurianual (multi-year ice: 3 m o más, ha pasado al menos un verano; sus montículos redondeados por el deshielo y sus charcos drenados, azulados): ${WMO}; el estrecho de Nares saca hielo plurianual del mar de Lincoln, la «última zona de hielo» (Kwok 2005, Geophys. Res. Lett. 32:L24502; Moore et al. 2021, Geophys. Res. Lett. 48:e2020GL091741)`;

export const ARTICO_MODELS: readonly ModelDef[] = [
  // The pack ice (data/banquisa.ts). Small floes (20–100 m, WMO).
  floe("banquisa-anual", "Témpano de hielo de un año con su cresta de presión", [[0, 0, 22, 16], [9, 6, 12, 10], [-8, -5, 10, 8]], 1.4, 0.2, [...cresta(-9, 1, 18, 1.5, 0.2), C(5, 0.21, -4, 4, 0.02, 3, K.charco)], FY_SRC),
  floe("banquisa-anual-grande", "Témpano grande de hielo de un año, con su cresta de presión y charcos de fusión", [[0, 0, 40, 26], [-16, 12, 16, 12], [14, -12, 18, 10]], 1.6, 0.22, [...cresta(-18, -3, 36, 1.9, 0.22), C(-6, 0.23, 7, 6, 0.02, 4, K.charco), C(10, 0.23, 6, 4, 0.02, 3, K.charco)], FY_SRC),
  floe("banquisa-placa", "Placa de hielo de un año (ice cake: menos de 20 m)", [[0, 0, 11, 8], [3, 3, 6, 5]], 1.2, 0.18, [C(-2, 0.18 + 0.35, -1, 2.4, 0.7, 1.4, K.cresta), C(-0.4, 0.18 + 0.25, -1.4, 1.4, 0.5, 1.2, K.canto)], FY_SRC),
  floe("banquisa-plurianual", "Témpano de hielo plurianual: montículos viejos y redondeados, charcos azules drenados", [[0, 0, 34, 26], [12, 10, 14, 12], [-12, -9, 12, 10]], 3.2, 0.4, [C(-6, 0.4 + 0.45, 3, 7, 0.9, 5, K.viejo), C(-6, 0.4 + 1.05, 3, 4, 0.3, 3, K.nieve), C(7, 0.4 + 0.35, -5, 6, 0.7, 4, K.viejo), C(4, 0.41, 6, 6, 0.02, 4, K.azul), C(-10, 0.41, -7, 4, 0.02, 3, K.azul)], MY_SRC),
  { ...pz("nilas", "naturaleza", "banquisa", "Nilas: una grieta (lead) helada de nuevo, costra fina y oscura", K.nilas, [C(0, 0.02, 0, 14, 0.04, 5, K.nilas), C(-3, 0.045, 0.8, 5, 0.01, 1.4, 0x5d7884), C(4, 0.045, -0.7, 4, 0.01, 1.2, 0x3e5560)], "real", `Lead: abertura en la banquisa por la que se navega; al helarse, nilas (costra elástica de hasta 10 cm, oscura): ${WMO}`), walkThrough: true },
  { ...pz("hielo-panqueque", "naturaleza", "banquisa", "Hielo en panqueques al borde de la polinia (discos de 0,3–3 m con el borde alzado)", 0xdfe9ee, Array.from({ length: 12 }, (_, i) => {
    const a = i * 2.4;
    const r = 1.2 + 2.6 * Math.sqrt((i + 0.5) / 12);
    const s = 1.1 + 0.9 * ((i * 0.618) % 1);
    return C(Math.cos(a) * r, 0.06, Math.sin(a) * r, s, 0.12, s, i % 3 ? 0xdfe9ee : 0xf4f8fa);
  }), "real", `Pancake ice: discos de 30 cm a 3 m con el borde alzado por los choques, donde el mar está agitado (el borde de una polinia): ${WMO}; la polinia del North Water (Pikialasorsuaq) al sur del estrecho (Barber et al. 2001, Atmos.-Ocean 39:343)`), walkThrough: true },
  { ...pz("hielo-brash", "naturaleza", "banquisa", "Hielo brash: fragmentos de menos de 2 m en una grieta", 0xd2e2ea, Array.from({ length: 10 }, (_, i) => {
    const a = i * 2.4;
    const r = 0.6 + 3 * Math.sqrt((i + 0.5) / 10);
    return C(Math.cos(a) * r, 0.1, Math.sin(a) * r, 0.6 + 0.5 * ((i * 0.37) % 1), 0.2 + 0.15 * (i % 2), 0.5 + 0.6 * ((i * 0.71) % 1), i % 2 ? 0xd2e2ea : 0xb6d0de);
  }), "real", `Brash ice: acumulación de fragmentos de hielo flotante de menos de 2 m, restos de otras formas: ${WMO}`), walkThrough: true },
  // The Petermann tongue (data/paisaje.ts `glacier`).
  { ...pz("rio-supraglacial", "naturaleza", "glaciar", "Río de fusión sobre la lengua del glaciar (corre a lo largo del flujo)", 0x3d8fc4, [C(0, 0.012, 0, 2.6, 0.024, 22, 0x3d8fc4), C(1.6, 0.02, 0, 0.6, 0.04, 22, 0xa8d4ea), C(-1.6, 0.02, 0, 0.6, 0.04, 22, 0xa8d4ea), C(0, 0.026, 0, 0.8, 0.006, 20, 0x2a6e9e)], "real", "Ríos y lagos de fusión de la lengua flotante de Petermann en verano, que corren a lo largo del flujo (Macdonald, Banwell y MacAyeal 2018, Ann. Glaciol. 59(76):56; Rignot y Steffen 2008, Geophys. Res. Lett. 35:L02503)"), walkThrough: true },
  { ...pz("lago-supraglacial", "naturaleza", "glaciar", "Lago de fusión sobre la lengua (turquesa, con su orilla de nieve empapada)", 0x48a6d4, [C(0, 0.012, 0, 18, 0.024, 12, 0x48a6d4), C(0, 0.006, 0, 21, 0.012, 15, 0x8ac6e0), C(2, 0.03, -1, 7, 0.006, 4, 0x2f86bd)], "real", "Lagos supraglaciares de Petermann: se llenan cada verano en la lengua flotante (Macdonald, Banwell y MacAyeal 2018, Ann. Glaciol. 59(76):56)"), walkThrough: true },
  { ...pz("grieta-rift", "naturaleza", "glaciar", "Rift: fractura que cruza la lengua entera antes de que se desprenda una isla de hielo", 0x1a3a50, [C(0, 0.01, 0, 4, 0.02, 40, 0x1a3a50), C(2.4, 0.02, 0, 0.8, 0.04, 40, 0x7fb8da), C(-2.4, 0.02, 0, 0.8, 0.04, 40, 0x7fb8da), C(0.6, 0.015, 8, 2, 0.01, 6, 0x2d5d7a)], "real", "Los rifts de la lengua de Petermann que precedieron a los desprendimientos de 2010 (253 km²) y 2012 (Falkner et al. 2011, Oceanography 24(3):26; Münchow et al. 2014, J. Glaciol. 60:489). Que se pise sin caer: simplificación"), walkThrough: true },
  { ...pz("morrena-lateral", "naturaleza", "glaciar", "Morrena lateral: rocas que el glaciar arrastra por su borde, junto a la costa", 0x5a534c, [C(0, 0.35, 0, 4, 0.7, 10, 0x5a534c), C(0.5, 0.85, -2, 1.6, 0.5, 1.8, 0x6e665c), C(-0.8, 0.8, 2.4, 1.3, 0.4, 1.4, 0x48433e), C(0.9, 0.75, 3.6, 1, 0.4, 1, 0x7a7266)], "real", "Morrena lateral: los derrubios que caen de las laderas del valle y el glaciar lleva por su borde (Benn y Evans 2010, Glaciers and Glaciation, 2.ª ed.; https://en.wikipedia.org/wiki/Moraine#Lateral_moraine)"), walkThrough: true },
  // The Ellesmere coast (data/paisaje.ts `coast`).
  { ...m("tundra-amapola", "naturaleza", "flora-tundra", "Amapola ártica en flor (Papaver radicatum)", 0.5, 0.15, 0.5, 0xf2d23a, "arbol", "real", "Wikipedia, Papaver radicatum (amapola ártica, de 10–15 cm, una de las plantas con flor más al norte: Ellesmere y Groenlandia): https://en.wikipedia.org/wiki/Papaver_radicatum"), walkThrough: true },
  pz("roca-liquen", "naturaleza", "roca", "Bloque errático con líquenes (Xanthoria naranja, Rhizocarpon verde amarillo)", 0x6a6660, [C(0, 0.7, 0, 2.6, 1.4, 2.2, 0x6a6660), C(0.3, 1.55, -0.2, 1.6, 0.3, 1.4, 0x5c5854), C(0.2, 1.71, 0.1, 0.9, 0.02, 0.7, 0xe07a20), C(-1.31, 0.8, 0.3, 0.02, 0.6, 0.8, 0xc8d040), C(0.6, 1.71, -0.5, 0.5, 0.02, 0.4, 0xd8a030)], "real", "Bloques erráticos que dejó el hielo (https://en.wikipedia.org/wiki/Glacial_erratic) cubiertos de líquenes crustáceos: Xanthoria elegans, naranja, donde se posan las aves, y Rhizocarpon geographicum (Parks Canada, Quttinirpaaq, «Plants»: líquenes del desierto polar; https://en.wikipedia.org/wiki/Rhizocarpon_geographicum)"),
  { ...pz("canchal", "naturaleza", "roca", "Canchal: ladera de piedras sueltas que caen de la montaña", 0x7a7368, [C(0, 0.4, 0, 16, 0.8, 9, 0x7a7368), C(0, 1.2, -1.5, 12, 0.8, 6, 0x6c665c), C(0, 2, -2.6, 8, 0.8, 3.8, 0x857d70), C(0.5, 2.6, -3.2, 4, 0.4, 2, 0x5e584f)], "real", "Canchal (scree): conos de derrubios al pie de las laderas por la gelifracción, en las laderas de los fiordos de Ellesmere (French 2007, The Periglacial Environment, 3.ª ed.; https://en.wikipedia.org/wiki/Scree)"), walkThrough: true },
  { ...pz("rio-fusion", "naturaleza", "flora-tundra", "Río trenzado de agua de deshielo entre barras de grava", 0x5a9ec8, [C(0, 0.01, 0, 9, 0.02, 18, 0x8a8270), C(-2.6, 0.022, 0, 1.4, 0.02, 18, 0x5a9ec8), C(0.4, 0.022, -2, 1.1, 0.02, 14, 0x5a9ec8), C(2.8, 0.022, 1, 1, 0.02, 16, 0x6aaed6), C(-0.9, 0.024, 3, 2.4, 0.01, 0.8, 0x5a9ec8)], "real", "Ríos trenzados de deshielo sobre llanuras de grava (sandur) que bajan al mar en verano, como en Ellesmere (https://en.wikipedia.org/wiki/Braided_river; https://en.wikipedia.org/wiki/Outwash_plain)"), walkThrough: true },
  { ...pz("suelo-poligonal", "naturaleza", "flora-tundra", "Suelo poligonal: polígonos de cuñas de hielo en el permafrost", 0x7a8058, [C(0, 0.01, 0, 12, 0.02, 12, 0x5e6048), ...[-4, 0, 4].flatMap((x) => [-4, 0, 4].map((z) => C(x, 0.05, z, 3.4, 0.06, 3.4, (x + z) % 8 ? 0x7a8058 : 0x8a8a60)))], "real", "Suelo poligonal: polígonos de 5–30 m bordeados por cuñas de hielo en el permafrost del Alto Ártico (French 2007, The Periglacial Environment, 3.ª ed.; https://en.wikipedia.org/wiki/Patterned_ground)"), walkThrough: true },
];
