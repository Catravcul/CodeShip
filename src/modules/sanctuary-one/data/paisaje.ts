import { LOBES, TOWERS, isCoast, isGlacier, lobeAt, onLand } from "./site";
import { DERIVA, VARADO, bergAt, clearRadius } from "./iceberg";

/**
 * The landscape of sanctuary 1, placed on the plan (y = 0 on the ice; icebergs on the water): Cold Sanctuary's wild
 * caps (WildCaps.cs WildLobe: in each «Bosque» lobe a pressure ridge with its snowdrift, a rock outcrop with its wind
 * scour and lichen, and a haul-out on the shore), the glacier tongue where the land island was (K6, `glacier`), the
 * ice-free coast at its two sides (K8, `coast`), and the two tabular icebergs (data/iceberg.ts).
 * Deterministic (a fixed seed per lobe), and clear of the trunks' feet (36 m, TrunkMargin).
 */
export interface LandItem {
  readonly model: string;
  readonly x: number;
  readonly z: number;
  readonly rot: number;
  readonly name?: string;
  /** On the water (icebergs). */
  readonly sea?: boolean;
}

const TRUNK_MARGIN = 36;
/** Where the wind blows to (Cold Sanctuary's NuclearSiteRule.PrevailingWindTo is a katabatic; ours: from the south-west). */
const LEE = { x: 0.8, z: 0.6 };

function rng(seed: number): (a: number, b: number) => number {
  let s = seed >>> 0;
  return (a, b) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return a + ((s >>> 8) / 0x1000000) * (b - a);
  };
}

const nearTrunk = (x: number, z: number) => TOWERS.some((t) => Math.hypot(x - t.x, z - t.z) < TRUNK_MARGIN);
/** Inside another lobe (overlapping caps: drawn once). */
const inOther = (l: { x: number; z: number }, x: number, z: number) => LOBES.some((q) => q !== l && q.r > 0 && q.name < (l as { name?: string }).name! && Math.hypot(x - q.x, z - q.z) < q.r);
const onLobe = (l: { x: number; z: number; r: number }, x: number, z: number, margin: number) => Math.hypot(x - l.x, z - l.z) < l.r - margin;

/** A free spot of the lobe (WildSpot): 12 angles from `angle`, at `radius` from its centre. */
function spot(l: { x: number; z: number; r: number }, angle: number, radius: number, half: number): { x: number; z: number } | undefined {
  for (let k = 0; k < 12; k++) {
    const a = ((angle + k * 30) * Math.PI) / 180;
    const x = l.x + Math.sin(a) * radius;
    const z = l.z + Math.cos(a) * radius;
    if (onLobe(l, x, z, half) && !nearTrunk(x, z)) return { x, z };
  }
  return undefined;
}

export function landscape(): LandItem[] {
  const out: LandItem[] = [];
  const along = { x: -LEE.z, z: LEE.x };
  const alongYaw = Math.atan2(along.x, along.z);
  LOBES.forEach((l, index) => {
    if (l.r <= 0) return;
    const R = rng(4001 + index * 37);
    const a0 = index * 73;
    if (l.name.includes("Bosque_")) {
      const ridge = spot(l, a0, l.r * 0.45, 9);
      if (ridge) {
        for (let i = 0; i < 12; i++) {
          const o = -11 + i * 2, j = R(-0.8, 0.8);
          out.push({ model: "cresta-presion", x: ridge.x + along.x * o + LEE.x * j, z: ridge.z + along.z * o + LEE.z * j, rot: alongYaw + R(-0.5, 0.5), ...(i === 0 ? { name: "Cresta de presión" } : {}) });
        }
        out.push({ model: "ventisquero", x: ridge.x + LEE.x * 5, z: ridge.z + LEE.z * 5, rot: alongYaw, name: "Ventisquero (guarida de la osa)" });
      }
      const rock = spot(l, a0 + 130, l.r * 0.35, 7);
      if (rock) {
        out.push({ model: "roca-nunatak-alta", x: rock.x, z: rock.z, rot: R(0, 1.5), name: "Nunatak: nidos y posadero de la gaviota marfil" });
        for (let i = 1; i < 6; i++) {
          const a = (i * 72 * Math.PI) / 180, r = R(2.6, 4);
          out.push({ model: "roca-nunatak", x: rock.x + Math.sin(a) * r, z: rock.z + Math.cos(a) * r, rot: R(0, 1.5) });
        }
        out.push({ model: "liquen-viento", x: rock.x - LEE.x * 7, z: rock.z - LEE.z * 7, rot: Math.atan2(LEE.x, LEE.z), name: "Hueco de viento con liquen" });
      }
      // The haul-out, on the shore facing the sea (the lobe's edge away from the sanctuary's centre).
      const out0 = Math.atan2(l.x, l.z);
      const hx = l.x + Math.sin(out0) * (l.r - 4), hz = l.z + Math.cos(out0) * (l.r - 4);
      if (!nearTrunk(hx, hz)) out.push({ model: "descansadero", x: hx, z: hz, rot: out0 + Math.PI / 2, name: "Descansadero (foca y morsa)" });
    }
    if (isGlacier(l)) glacier(out, l, R);
    if (isCoast(l)) coast(out, l, R);
  });
  // Every ice cap's surface (docs/design/santuario1.md §Casquetes): sastrugi along the wind every ~12 m (the glacier's
  // snow too), a few hummocks near the edge where the floe was pressed (sea ice only), and on the fast ice that touches
  // the glacier tongue the tide crack between them.
  LOBES.forEach((l, index) => {
    // K8: the coast is land (its snow melts in summer): no sastrugi, hummocks or cracks of its own.
    if (l.r <= 0 || isCoast(l)) return;
    const R = rng(9100 + index * 53);
    // K6: on the glacier and its fast ice (the island's room until then) every 24 m, within the scene's budget.
    const step = isGlacier(l) || l.name.startsWith("Sur:") ? 24 : 12;
    for (let gx = -l.r; gx <= l.r; gx += step)
      for (let gz = -l.r; gz <= l.r; gz += step) {
        const x = l.x + gx + R(-4, 4), z = l.z + gz + R(-4, 4);
        if (!onLobe(l, x, z, 3) || nearTrunk(x, z) || inOther(l, x, z) || onCoast(x, z)) continue;
        out.push({ model: "sastrugi", x, z, rot: alongYaw + Math.PI / 2 + R(-0.2, 0.2) });
      }
    if (isGlacier(l)) return;
    const n = Math.max(2, Math.round(l.r / 9));
    for (let i = 0; i < n; i++) {
      const a = R(0, Math.PI * 2), r = l.r - R(4, 7);
      const x = l.x + Math.sin(a) * r, z = l.z + Math.cos(a) * r;
      if (nearTrunk(x, z) || inOther(l, x, z)) continue;
      out.push({ model: "hummock", x, z, rot: R(0, 3), ...(i === 0 ? { name: "Montículos de hielo (hummocks)" } : {}) });
    }
    for (const q of LOBES) {
      if (q.r <= 0 || !(isGlacier(q) || isCoast(q))) continue;
      const d = Math.hypot(q.x - l.x, q.z - l.z);
      if (d > l.r + q.r - 2) continue;
      // Where the two touch: the crack runs along the shore, 6 m out on the ice.
      const ux = (q.x - l.x) / d, uz = (q.z - l.z) / d;
      const at = Math.max(0, (d - q.r) - 6);
      const x = l.x + ux * Math.min(at, l.r - 4), z = l.z + uz * Math.min(at, l.r - 4);
      if (!nearTrunk(x, z)) out.push({ model: "grieta-marea", x, z, rot: Math.atan2(ux, uz) + Math.PI / 2, name: isCoast(q) ? "Grieta de marea junto a la costa (respiradero de las focas anilladas)" : "Grieta de marea junto a la lengua (respiradero de las focas anilladas)" });
    }
  });
  // The two tabular icebergs (data/iceberg.ts, D9): out beyond the trees and the caps, their ice foot towards them.
  const v = bergAt(VARADO, VARADO_DEG);
  out.push({ model: VARADO.id, x: v.x, z: v.z, rot: v.rot, name: VARADO.name, sea: true });
  out.push({ model: DERIVA.id, x: DRIFT.a.x, z: DRIFT.a.z, rot: DRIFT.rot, name: DERIVA.name, sea: true });
  return out;
}

/** On the coast's land: the ground there is the coast's (where it overlaps the glacier, the glacier's: site.ts `lobeAt`). */
const onCoast = (x: number, z: number): boolean => {
  const l = lobeAt(x, z);
  return !!l && isCoast(l);
};

/**
 * K8 (Berón 2026-12-16: «renos, bueyes y liebres sobre un glaciar no es real»): the ice-free land at the sides of the
 * fjord, like the coast of Ellesmere across Nares Strait (Quttinirpaaq: Lake Hazen, Fort Conger), a polar oasis: moss
 * and lichen cushions with dwarf willow, mountain avens and purple saxifrage, and sedge meadows with cotton grass and
 * ponds where the snow melts (Parks Canada, Quttinirpaaq National Park; Edlund & Alt 1989, Arctic 42:3). Where and how
 * many: ours (the same as the island's tundra had until K6); only on its land, not under the glacier.
 */
function coast(out: LandItem[], l: { name: string; x: number; z: number; r: number }, R: (a: number, b: number) => number): void {
  const n = Math.round(l.r / 3);
  for (let i = 0; i < n; i++) {
    const a = R(0, Math.PI * 2), r = l.r * Math.sqrt(R(0.02, 0.85));
    const x = l.x + Math.sin(a) * r, z = l.z + Math.cos(a) * r;
    if (nearTrunk(x, z) || !onCoast(x, z)) continue;
    const kind = i % 6;
    if (kind === 5) {
      out.push({ model: "tundra-charca", x, z, rot: R(0, 3), name: "Charca de tundra" });
      for (let c = 0; c < 4; c++) {
        const ax = x + R(-3.5, 3.5), az = z + R(-2.8, 2.8);
        if (onCoast(ax, az)) out.push({ model: "tundra-algodon", x: ax, z: az, rot: 0, name: "Algodón ártico" });
      }
    } else {
      out.push({ model: "tundra-musgo", x, z, rot: R(0, 3) });
      // K9: the arctic poppy too (where the mountain avens were one in three).
      const planta = kind === 1 || kind === 3 ? "tundra-sauce" : kind === 4 ? "tundra-saxifraga" : kind === 2 ? "tundra-amapola" : "tundra-dryas";
      const px = x + R(-1, 1), pz = z + R(-1, 1);
      if (onCoast(px, pz)) out.push({ model: planta, x: px, z: pz, rot: R(0, 3), name: NOMBRE_PLANTA[planta] });
    }
  }
  coastDetail(out, l, R);
}

const NOMBRE_PLANTA: Readonly<Record<string, string>> = { "tundra-sauce": "Sauce ártico", "tundra-saxifraga": "Saxífraga púrpura", "tundra-amapola": "Amapola ártica", "tundra-dryas": "Dríada de hoja entera" };

/**
 * K9 (Berón 2026-12-16 04:17: «el ártico… a detalle»): what else the coast of a High Arctic fjord has (models/artico.ts,
 * each with its source): erratic boulders crusted with lichens, frost polygons on the flats, scree under the slopes
 * («Ladera», «Lomas») and a braided meltwater stream across the delta down to the sea. Where and how many: ours.
 */
function coastDetail(out: LandItem[], l: { name: string; x: number; z: number; r: number }, R: (a: number, b: number) => number): void {
  const part = l.name.split(":")[1]!;
  const at = (a: number, f: number) => ({ x: l.x + Math.sin(a) * l.r * f, z: l.z + Math.cos(a) * l.r * f });
  const ok = (p: { x: number; z: number }) => onCoast(p.x, p.z) && !nearTrunk(p.x, p.z);
  for (let k = 0; k < 3; k++) {
    const p = at(R(0, Math.PI * 2), R(0.2, 0.75));
    if (ok(p)) out.push({ model: "roca-liquen", x: p.x, z: p.z, rot: R(0, 3), name: "Bloque errático con líquenes (Xanthoria y Rhizocarpon)" });
  }
  const pol = at(R(0, Math.PI * 2), R(0.1, 0.5));
  if (ok(pol)) out.push({ model: "suelo-poligonal", x: pol.x, z: pol.z, rot: R(0, 3), name: "Suelo poligonal (cuñas de hielo en el permafrost)" });
  // The scree under the slope: on the lobe's side away from the sea (the sanctuary's middle), facing it.
  const d = Math.hypot(l.x, l.z) || 1;
  const fuera = Math.atan2(l.x / d, l.z / d);
  if (part === "Ladera" || part === "Lomas") {
    for (const da of [-0.5, 0.5]) {
      const p = at(fuera + da, 0.6);
      if (ok(p)) out.push({ model: "canchal", x: p.x, z: p.z, rot: fuera + da + Math.PI, name: "Canchal al pie de la ladera" });
    }
  }
  // The delta's braided stream: from the lobe's back down to its shore facing the middle sea, in reaches along the slope.
  if (part === "Delta") {
    for (let k = -2; k <= 2; k++) {
      const p = { x: l.x - (l.x / d) * k * 17, z: l.z - (l.z / d) * k * 17 };
      if (ok(p)) out.push({ model: "rio-fusion", x: p.x, z: p.z, rot: fuera + R(-0.15, 0.15), ...(k === 0 ? { name: "Río trenzado de deshielo que baja al mar" } : {}) });
    }
  }
}

/**
 * K6 (Berón 2026-12-15 22:47: «de sanctuary1 se retiraría la isla y en su lugar lo ideal sería recrear glaciares o
 * casquetes… lo más realista posible»): the tongue of an outlet glacier where Cold Sanctuary's land island was
 * (docs/design/santuario1.md «El área polar»). K8: the Petermann Glacier's floating tongue (north-west Greenland, Nares
 * Strait; ~48 km long since 2012: Münchow et al. 2014, J Glaciol 60:489), between the ice-free coasts of its fjord.
 * It flows in from outside the map (the ice sheet) towards the middle sea, the summer's open water, and on each lobe it
 * has what a real one has: its calving front of seracs facing the polynya
 * with the bergy bits and growlers it has shed, transverse crevasses where it stretches, a medial moraine where two
 * streams join, a nunatak upstream and, downwind of it, the blue ice the wind scours bare. Where and how many: ours.
 */
function glacier(out: LandItem[], l: { name: string; x: number; z: number; r: number }, R: (a: number, b: number) => number): void {
  const part = l.name.split(":")[1]!;
  const d = Math.hypot(l.x, l.z) || 1;
  // The flow: towards the sanctuary's middle (the polynya), from the ice sheet outside.
  const ux = -l.x / d, uz = -l.z / d;
  const flowYaw = Math.atan2(ux, uz);
  const across = flowYaw + Math.PI / 2;
  const free = (x: number, z: number, m: number) => onLobe(l, x, z, m) && !nearTrunk(x, z);
  // Transverse crevasses, across the flow (where the ice stretches; more on «Grietas»), in short echelons.
  const nc = Math.round(l.r / (part === "Grietas" ? 7 : 16));
  for (let i = 0; i < nc; i++) {
    const a = R(0, Math.PI * 2), r = l.r * Math.sqrt(R(0.05, 0.7));
    const x = l.x + Math.sin(a) * r, z = l.z + Math.cos(a) * r;
    for (let k = 0; k < 3; k++) {
      const gx = x + ux * k * 6, gz = z + uz * k * 6;
      if (free(gx, gz, 8)) out.push({ model: "grieta-glaciar", x: gx, z: gz, rot: across + R(-0.15, 0.15), ...(i === 0 && k === 0 ? { name: "Grietas transversales del glaciar" } : {}) });
    }
  }
  // The calving front: where the tongue ends on the water facing the polynya, a row of seracs, and in the water off it
  // what it has shed (bergy bits and growlers).
  for (let k = -3; k <= 3; k++) {
    const a = flowYaw + k * 0.16;
    const ex = l.x + Math.sin(a) * (l.r - 5), ez = l.z + Math.cos(a) * (l.r - 5);
    // Only on the real shore facing the middle: the water just beyond, and towards the middle, not another lobe.
    const ed = Math.hypot(ex, ez);
    if (onLand(l.x + Math.sin(a) * (l.r + 6), l.z + Math.cos(a) * (l.r + 6)) || onLand((ex * (ed - 12)) / ed, (ez * (ed - 12)) / ed) || !free(ex, ez, 2)) continue;
    out.push({ model: "serac", x: ex, z: ez, rot: a + R(-0.3, 0.3), ...(k === 0 ? { name: "Frente del glaciar: seracs que se desprenden" } : {}) });
    const off = R(12, 40);
    const wx = l.x + Math.sin(a) * (l.r + off), wz = l.z + Math.cos(a) * (l.r + off);
    if (!onLand(wx, wz)) out.push({ model: k % 3 === 0 ? "bergy-bit" : "growler", x: wx, z: wz, rot: R(0, 3), sea: true, ...(k === 0 ? { name: "Témpanos desprendidos del frente (bergy bits y growlers)" } : {}) });
  }
  // The medial moraine: where two streams of ice join, their side moraines run on down the middle together.
  if (part === "Morrena") {
    for (let k = -4; k <= 4; k++) {
      const x = l.x + ux * k * 7 + Math.sin(across) * R(-1, 1), z = l.z + uz * k * 7 + Math.cos(across) * R(-1, 1);
      if (free(x, z, 4)) out.push({ model: "morrena-central", x, z, rot: flowYaw + R(-0.2, 0.2), ...(k === 0 ? { name: "Morrena central" } : {}) });
    }
  }
  // K9: Petermann's summer meltwater on the tongue (Macdonald et al. 2018): rivers along the flow in reaches, and lakes.
  const hielo = (x: number, z: number, m: number) => free(x, z, m) && !onCoast(x, z);
  if (part !== "Frente") {
    for (const off of [-0.35, 0.3]) {
      const c = { x: l.x + Math.sin(across) * l.r * off, z: l.z + Math.cos(across) * l.r * off };
      for (let k = -1; k <= 1; k++) {
        const x = c.x + ux * k * 21, z = c.z + uz * k * 21;
        if (hielo(x, z, 12)) out.push({ model: "rio-supraglacial", x, z, rot: flowYaw + R(-0.08, 0.08), ...(k === 0 && off < 0 ? { name: "Río de fusión sobre la lengua del glaciar" } : {}) });
      }
    }
    const lago = { x: l.x + ux * l.r * 0.3 + Math.sin(across) * R(-8, 8), z: l.z + uz * l.r * 0.3 + Math.cos(across) * R(-8, 8) };
    if (hielo(lago.x, lago.z, 12)) out.push({ model: "lago-supraglacial", x: lago.x, z: lago.z, rot: R(0, 3), name: "Lago de fusión sobre la lengua" });
  } else {
    // A rift right across the front: where the next ice island will break off.
    for (const k of [-1, 1]) {
      const x = l.x - ux * l.r * 0.25 + Math.sin(across) * k * 20, z = l.z - uz * l.r * 0.25 + Math.cos(across) * k * 20;
      if (hielo(x, z, 6)) out.push({ model: "grieta-rift", x, z, rot: across, ...(k < 0 ? { name: "Rift: aquí se desprenderá la próxima isla de hielo" } : {}) });
    }
  }
  // Lateral moraines where the tongue runs along the coast: on the ice, just off the coast's ground.
  for (const q of LOBES) {
    if (q.r <= 0 || !isCoast(q)) continue;
    const dq = Math.hypot(q.x - l.x, q.z - l.z);
    if (dq > l.r + q.r - 4) continue;
    const vx = (q.x - l.x) / dq, vz = (q.z - l.z) / dq;
    for (const t of [-14, 0, 14]) {
      const e = Math.max(0, Math.min(l.r - 6, dq - q.r - 4));
      const x = l.x + vx * e - vz * t, z = l.z + vz * e + vx * t;
      if (hielo(x, z, 3)) out.push({ model: "morrena-lateral", x, z, rot: Math.atan2(-vz, vx) + R(-0.2, 0.2), ...(t === 0 ? { name: "Morrena lateral junto a la costa" } : {}) });
    }
  }
  // Upstream, the nunatak (the peak of a mountain buried by the ice) and, downwind of it, the blue ice.
  // K8: on the tongue's main lobe (the lobes that had them until then are the coast now).
  if (part === "Lengua") {
    const p = { x: l.x - ux * l.r * 0.35, z: l.z - uz * l.r * 0.35 };
    if (free(p.x, p.z, 10)) out.push({ model: "nunatak-glaciar", x: p.x, z: p.z, rot: R(0, 3), name: "Nunatak: la cima de un monte que asoma del hielo (nidos de la gaviota marfil)" });
    const bx = p.x + LEE.x * 18, bz = p.z + LEE.z * 18;
    if (free(bx, bz, 10)) out.push({ model: "hielo-azul", x: bx, z: bz, rot: Math.atan2(LEE.x, LEE.z), name: "Hielo azul (el viento catabático barre la nieve)" });
  }
}

/** Where the grounded one stands (Cold Sanctuary's Iceberg_varado at (−500, −500): south-west). */
const VARADO_DEG = 225;

/**
 * The drifting iceberg's path (Icebergs.cs driftA (540, 200) → driftB (520, −260), east of the sanctuary): from 19° to
 * −26°, far enough out that the straight path between them (its chord) stays clear of every trunk and cap. Relative to
 * the trees and the caps (iceberg.ts clearRadius), so when the island and the caps move (T27) it follows them.
 */
export const DRIFT = (() => {
  const half = (19 + 26) / 2;
  const r = clearRadius(DERIVA) / Math.cos((half * Math.PI) / 180);
  const a = bergAt(DERIVA, 19, r);
  const b = bergAt(DERIVA, -26, r);
  return { a: { x: a.x, z: a.z }, b: { x: b.x, z: b.z }, rot: a.rot } as const;
})();
