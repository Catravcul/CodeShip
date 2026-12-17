import { LOBES, lobeRadius, onLand } from "./site";
import { CANALES_BANQUISA, POLINIA, aCanal } from "./canales";
import { GLOBE } from "./globo";
import { landscape, type LandItem } from "./paisaje";
import { BERGS, bergHalf } from "./iceberg";
import { tocaMacizo } from "./macizo";

/**
 * THE POLYNYA AND ITS PACK ICE (K9, Berón 2026-12-16 04:17: «tenemos más área para que el ártico quede a detalle»): the
 * middle sea the water globe's foot used to fill (data/globo.ts), as the sea of Nares Strait in summer. In its middle
 * the open water of a polynya (like the North Water, Pikialasorsuaq, at the strait's south end: Barber et al. 2001,
 * Atmos.-Ocean 39:343), where the floating water sphere rests and the whales breathe; its edge of pancake ice; round it
 * the pack ice (banquisa) of small floes, first-year ones with their pressure ridges and melt ponds and multi-year ones
 * come down from the Lincoln Sea (Kwok 2005), with leads between them, some refrozen as nilas, and brash ice; and, next
 * to the fast ice and the shores, the open flaw lead (WMO Sea-Ice Nomenclature). The leads along the channels to the
 * ring stay open: the anaconda comes in by one of them to receive the pig (K2) and the marine ones go out by them to
 * the trees (viajes.ts). Ours: where, how many, how wide (deterministic); the kinds of ice and their sizes, real.
 */
export { CANALES_BANQUISA, aCanal };

export const BANQUISA = {
  /** The polynya's radius round the sphere's axis: its mouth on the sea plus open water round it, m. */
  polinia: POLINIA,
  /** The flaw lead between the pack and the fast ice or the shore, m. */
  lead: 26,
  /** Half the width of the open lead along each channel out to the ring, m: the anaconda's body is 43 m wide at the floes' depth (3 m; site.ts ANILLO_ANACONDA), and 10 m to spare. */
  canal: 32,
  /** The grid the floes are laid on, m (a floe every cell or so: concentration ~6–8/10). */
  paso: 38,
  /** The pack's share of multi-year floes (Nares Strait: Kwok 2005, a mix with first-year ice). */
  plurianual: 0.3,
} as const;

/** The floes' plan radius (their slabs' farthest corner), m: models/artico.ts. */
export const RADIO_TEMPANO: Readonly<Record<string, number>> = { "banquisa-anual": 19, "banquisa-anual-grande": 30, "banquisa-plurianual": 24, "banquisa-placa": 8, nilas: 8, "hielo-panqueque": 5, "hielo-brash": 4.5 };

function rng(seed: number): (a: number, b: number) => number {
  let s = seed >>> 0;
  return (a, b) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return a + ((s >>> 8) / 0x1000000) * (b - a);
  };
}

/** How far (x, z) is from the nearest ice or land (a cap, the glacier, the coast), m, up to `max`. */
export function aOrilla(x: number, z: number, max = 80): number {
  // Only the lobes within reach (a lobe's shore wobbles at most 9% out of its radius: site.ts lobeRadius); same answer as onLand, far cheaper.
  const cerca: number[] = [];
  LOBES.forEach((l, i) => {
    if (l.r > 0 && Math.hypot(x - l.x, z - l.z) < l.r * 1.1 + max + 1) cerca.push(i);
  });
  if (cerca.length === 0) return max;
  const tierra = (px: number, pz: number) => cerca.some((i) => Math.hypot(px - LOBES[i]!.x, pz - LOBES[i]!.z) < lobeRadius(LOBES[i]!, i, px, pz));
  for (let r = 0; r <= max; r += 2)
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8;
      if (tierra(x + Math.cos(a) * r, z + Math.sin(a) * r)) return r;
    }
  return max;
}

/** Whether a floe of radius `r` at (x, z) is in the middle sea's pack: off the polynya, the channels' leads, what already
 * floats there (`libre`) and the flaw lead; the dear check (`aOrilla`, up to ~500 onLand calls) last. */
const enBanda = (x: number, z: number, r: number, libre: (x: number, z: number, r: number) => boolean = () => true): boolean =>
  GLOBE.sea.has(`${Math.floor(x / 16)},${Math.floor(z / 16)}`) && Math.hypot(x - GLOBE.x, z - GLOBE.z) > BANQUISA.polinia + r && aCanal(x, z) > BANQUISA.canal + r && libre(x, z, r) && aOrilla(x, z, BANQUISA.lead + r + 2) > BANQUISA.lead + r;

let cache: readonly LandItem[] | null = null;

/** The ice of the middle sea: floes, nilas, brash and pancakes (sea items: on the water, layout.ts). Deterministic, so
 * worked out once (it costs ~tens of ms at load: buildS1Layout). */
export function banquisa(): LandItem[] {
  if (!cache) cache = hacerBanquisa();
  return cache.map((q) => ({ ...q }));
}

function hacerBanquisa(): LandItem[] {
  const R = rng(7331);
  const out: LandItem[] = [];
  // What already floats there (the glacier front's bergy bits and growlers, the icebergs): the floes keep off it.
  const puestos: { x: number; z: number; r: number }[] = landscape()
    .filter((q) => q.sea)
    .map((q) => ({ x: q.x, z: q.z, r: q.model === "growler" ? 3 : q.model === "bergy-bit" ? 6 : bergHalf(BERGS.find((b) => b.id === q.model) ?? BERGS[0]!) }));
  // The mountains of the middle (macizo.ts, Berón 2026-12-17): no pack ice on them.
  const libre = (x: number, z: number, r: number) => puestos.every((p) => Math.hypot(x - p.x, z - p.z) > p.r + r + 2) && !tocaMacizo(x, z, r);
  const S = BANQUISA.paso;
  const G = 0.75 * S;
  const span = Math.ceil(300 / (0.75 * S));
  for (let i = -span; i <= span; i++)
    for (let j = -span; j <= span; j++) {
      const x = GLOBE.x + i * G + R(-6, 6), z = GLOBE.z + j * G + R(-6, 6);
      const u = R(0, 1);
      // A tenth of the cells, a lead refrozen as nilas; the rest a floe: the kind drawn, or a smaller one where it does not fit.
      const quiere = u < 0.1 ? "nilas" : u < 0.1 + 0.9 * BANQUISA.plurianual ? "banquisa-plurianual" : u < 0.8 ? "banquisa-anual" : "banquisa-anual-grande";
      const cabe = (id: string) => enBanda(x, z, RADIO_TEMPANO[id]!, libre);
      const model = [quiere, ...(quiere === "nilas" ? [] : ["banquisa-plurianual", "banquisa-anual"])].find(cabe);
      if (!model) continue;
      puestos.push({ x, z, r: RADIO_TEMPANO[model]! });
      const nombre = model === "nilas" ? "Nilas: una grieta de la banquisa helada de nuevo" : model === "banquisa-plurianual" ? "Témpano de hielo plurianual (del mar de Lincoln)" : "Témpano de hielo de un año, con su cresta de presión";
      // Turned in right angles only (as the icebergs): their decks are walk floors, boxes square to the map (layout.ts decksOf).
      out.push({ model, x, z, rot: Math.floor(R(0, 4)) * (Math.PI / 2), sea: true, name: nombre });
    }
  // Between them, ice cakes (floes of less than 20 m, WMO) where a floe did not fit: the pack's leads, narrower.
  for (let i = -2 * span; i <= 2 * span; i++)
    for (let j = -2 * span; j <= 2 * span; j++) {
      const x = GLOBE.x + (i * G) / 2 + R(-4, 4), z = GLOBE.z + (j * G) / 2 + R(-4, 4);
      const r = RADIO_TEMPANO["banquisa-placa"]!;
      if (R(0, 1) < 0.15 || !enBanda(x, z, r, libre)) continue;
      puestos.push({ x, z, r });
      out.push({ model: "banquisa-placa", x, z, rot: Math.floor(R(0, 4)) * (Math.PI / 2), sea: true, name: "Placa de hielo de un año (ice cake)" });
    }
  // Brash ice in the leads between the floes: by some of them, where the water is free.
  const tempanos = out.map((q) => ({ x: q.x, z: q.z, r: RADIO_TEMPANO[q.model]! }));
  let nb = 0;
  for (const p of tempanos) {
    if (nb >= 8) break;
    const a = R(0, Math.PI * 2);
    const rb = RADIO_TEMPANO["hielo-brash"]!;
    const x = p.x + Math.cos(a) * (p.r + rb + 3), z = p.z + Math.sin(a) * (p.r + rb + 3);
    if (enBanda(x, z, rb, libre)) {
      puestos.push({ x, z, r: RADIO_TEMPANO["hielo-brash"]! });
      nb++;
      out.push({ model: "hielo-brash", x, z, rot: R(0, 3), sea: true, name: "Hielo brash en una grieta (lead)" });
    }
  }
  // The polynya's edge: pancake ice where the waves of the open water break the new ice, out of the channels' leads.
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2 + R(-0.05, 0.05);
    const r = BANQUISA.polinia - 6;
    const x = GLOBE.x + Math.cos(a) * r, z = GLOBE.z + Math.sin(a) * r;
    if (aCanal(x, z) < BANQUISA.canal || onLand(x, z) || aOrilla(x, z, 20) < 20) continue;
    out.push({ model: "hielo-panqueque", x, z, rot: R(0, 3), sea: true, name: "Hielo en panqueques al borde de la polinia" });
  }
  return out;
}
