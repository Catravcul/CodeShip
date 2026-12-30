import { buildTowers } from "@modules/sanctuary-one/data/layout";
import type { CarpetStation, CarpetTower } from "@modules/sanctuary-one/data/alfombras";
import type { Floor, Solid, Water } from "@modules/aerial-sanctuary/domain/walk";
import type { ArbolesPolo } from "./arboles-polo";
import { SOLAR } from "../domain/comandante-solar";
import { ICEBERGS, type Iceberg } from "./hinlopen";
import { MEDIDAS_POLARES, type EdificioMedido, type PisoMedido } from "./polares-pisos";

/**
 * LOS EDIFICIOS POLARES EN EL ESTRECHO (el Terreno Polar, docs/design/terreno-polar.md; Berón 2026-12-30: «crearemos una
 * copia del santuario de hielo en el mundo abierto… un plano del mapa y hábitats y posiciones para los edificios»).
 * Los seis de cast-love/earth/ice, torres que flotan alrededor de su tronco de mar, cada una en su nodo del plano
 * maestro v04 (`Terreno-Polar/Implantacion-y-zonificacion-terreno-polar_v04.md`: propuesta, no canon), que está
 * dibujado sobre este mismo marco de Hinlopen (X este, Z sur, ±700 m): cinco nodos son los sitios de los
 * edificios-árbol del polo del dragón (arboles-polo.ts `SITIOS_ARBOLES`) y el sexto, el del Edificio Maestro, es nuevo.
 *
 * Cada edificio es su lámina v01 agrandada entera (Berón 2026-12-30: «las láminas deben coincidir, la idea es que se
 * agrandaba el edificio completo en escala, de modo que habrían crecido los pisos y todo») hasta que su tronco deja
 * 34 m de agua libre (D-TP7): miden de 184 a 412 m de alto y de 200 a 310 m de ancho, y en su nodo no cabe ninguno
 * junto a sus vecinos. Cada uno está lo más cerca de su nodo que cabe (`nodo`: dónde lo pone el plano; nuestro: el
 * plano v04 no los dibuja a esta escala), y cuatro icebergs se apartan, solo aquí (`ICEBERGS_POLARES`).
 *
 * De cada modelo (tools/blender/polar_abierto.py) salen sus pisos medidos (polares-pisos.ts): aquí se ponen en su
 * sitio, girados hacia el Comandante Solar colosal, y se dan como el mundo que el paseo camina (los mismos tipos que los
 * edificios-árbol: terreno-arboles.ts), con su tronco de agua abierto al mar y una estación de alfombras en cada piso
 * con nombre o grande, que es como se sube (los pisos no tienen escaleras entre sí en las láminas).
 */
export interface SitioPolar {
  /** Its id here, and its model's (public/modelos/polar/<modelo>.glb.gz). */
  readonly id: string;
  readonly modelo: string;
  readonly nombre: string;
  /** Where it floats, m: as near its node as it fits at its scale. */
  readonly x: number;
  readonly z: number;
  /** Its node of the master plan v04, m. */
  readonly nodo: { readonly x: number; readonly z: number };
  readonly porque: string;
}

/**
 * The six, each by its node of the master plan v04 (en desarrollo: propuesta de cast-love/earth/ice, no canon). Their
 * places are ours (found with every one's clearing in free water, clear of the colossal's and of the reserved cells,
 * its whole footprint, with what reaches past its decks high up, 10 m from the others' and inside the storm's calm,
 * moving the six as little as that allows: 10 to 120 m).
 */
export const SITIOS_POLARES: readonly SitioPolar[] = [
  { id: "convivencia", modelo: "polar-convivencia", nombre: "Centro de Convivencia Polar", x: 140, z: -40, nodo: { x: 100, z: -40 }, porque: "en medio del estrecho, a mano de todos: el foro, el comedor y los jardines" },
  { id: "entrenamiento", modelo: "polar-entrenamiento", nombre: "Centro de Entrenamiento Polar", x: 360, z: 80, nodo: { x: 300, z: 50 }, porque: "al este del estrecho, frente al casquete, entre los icebergs pequeños" },
  { id: "ciencias", modelo: "polar-ciencias", nombre: "Centro de Ciencias Polar", x: -50, z: -240, nodo: { x: -50, z: -230 }, porque: "al norte, entre el campo de icebergs y la ballena, en agua libre" },
  { id: "cultivo", modelo: "polar-cultivo", nombre: "Centro de Cultivo Polar", x: -280, z: -170, nodo: { x: -260, z: -130 }, porque: "al noroeste, junto al borde de la banquisa y lejos del acantilado" },
  { id: "residencias", modelo: "polar-residencias", nombre: "Residencia Polar", x: 60, z: -470, nodo: { x: -60, z: -470 }, porque: "al norte del todo, en el agua libre antes de la ventisca" },
  { id: "maestro", modelo: "polar-maestro", nombre: "Edificio Maestro Polar (el Atrio de Origen)", x: -250, z: -460, nodo: { x: -300, z: -470 }, porque: "el nodo nuevo del plano v04, al noroeste, en agua libre junto a la residencia" },
];

/**
 * The icebergs of the strait as they are in the Terreno Polar (domain/hielo.ts `ponerIcebergs`): four are moved aside, out
 * of the water its buildings float in (nuestro; in the polo of the dragon and in Hinlopen's they stay where the photos
 * put them). The long sculpted one of the photo was where the Residencia is now: it goes 150 m east, and the two towers
 * make room for it (22 m); the small dome was between the Residencia and Ciencias; the small sculpted one, by the
 * Centro de Entrenamiento.
 */
export const ICEBERGS_APARTADOS: Readonly<Record<string, { readonly x: number; readonly z: number }>> = {
  esculpido: { x: 285, z: -470 },
  torres: { x: 400, z: -430 },
  "domo-1": { x: 80, z: -295 },
  "esculpido-2": { x: 525, z: 145 },
};
export const ICEBERGS_POLARES: readonly Iceberg[] = ICEBERGS.map((b) => ({ ...b, ...ICEBERGS_APARTADOS[b.id] }));

/**
 * The colossal Solar Commander of the study v02 (tools/blender/polar_solar.py), at the plan's node (the Solar's place in
 * the polo of the dragon): on its floe of snow, which is walked on. Its front (the model's +z, where its bell lifts
 * over its core) looks south, to where she comes from.
 */
export const COLOSAL_POLAR = { id: "comandante", modelo: "polar-comandante", nombre: "Comandante Solar colosal", x: SOLAR.x, z: SOLAR.z, area: "comandante:tempano" } as const;

/** Its turn (radians round the vertical, as three.js turns it): its front, the model's +z, looks at the colossal Solar Commander. */
export const giroPolar = (s: { readonly x: number; readonly z: number }): number => Math.atan2(SOLAR.x - s.x, SOLAR.z - s.z);

/**
 * How far its farthest piece reaches from its axis towards (dx, dz) of the strait, m: its footprint with what hangs out
 * over the sea high up (its banners, its solar leaves), by sectors of ten degrees (polares-pisos.ts `sectores`), the
 * widest of the sector and its two neighbours.
 */
export function huellaPolar(s: SitioPolar, dx: number, dz: number): number {
  const m = MEDIDAS_POLARES[s.modelo]!;
  const v = m.sectores;
  if (!v) return m.radio ?? 0;
  const i = Math.floor((((((Math.atan2(dx, dz) - giroPolar(s)) * 180) / Math.PI) % 360) + 360) % 360 / 10) % 36;
  return Math.max(v[i]!, v[(i + 1) % 36]!, v[(i + 35) % 36]!);
}

/** A point of the model, in the strait. */
export function enSitio(s: { readonly x: number; readonly z: number }, x: number, z: number): { readonly x: number; readonly z: number } {
  const g = giroPolar(s);
  return { x: s.x + x * Math.cos(g) + z * Math.sin(g), z: s.z - x * Math.sin(g) + z * Math.cos(g) };
}

/** The strips the walk's floors are made of are this wide, m (a floor is a box: an outline is cut in strips). */
export const TIRA_M = 0.5;
/** A step of its stairs is narrow: finer strips, m. */
const TIRA_PASO_M = 0.2;
/** The clearing round each: its farthest deck (its pontoons) and this margin of water, m (as arboles-polo.ts). */
export const CLARO_MARGEN_M = 8;
/** A deck gets its carpet station if it has a name or is at least this big, m². */
const ESTACION_M2 = 150;
/** How far inside its edge a station's pad is, and how far outside its lane, m. */
const DENTRO_M = 2.6;
const FUERA_M = 5;
/** She needs this much clear over a station's pad, m (two slabs of one deck are 1 to 2 m apart: only the upper one is stood on). */
const CABEZA_M = 2.5;
/** A station's pad and its lane keep this far from the trunk's wall, m. */
const TRONCO_LIBRE_M = 3;
/** The trunk's round water, in strips this wide, m. */
const TIRA_TRONCO_M = 1;
/** The trunk's water goes down to here under the sea, m. */
const FONDO_TRONCO_M = -12;
/** Two stations of a building are never this near (the same pad would open the other's window: alfombras.ts `stationAt`), m. */
const APARTE_M = { alto: 1.3, planta: 9 } as const;
/** The carpets' sky way here: over the highest of the six, m (every station's lane is clear up to it). */
export const CIELO_POLAR_M = Math.ceil(Math.max(...SITIOS_POLARES.map((s) => MEDIDAS_POLARES[s.modelo]!.alto))) + 12;

/**
 * The trunk's water, as cylinders (their radius to the wall's outer face, from where to where, m): its lumen from the sea
 * to its crown, first; where it widens at its foot, wider ones from the sea up to where each narrows; where it widens
 * at its crown, wider ones from where each begins up to its top. She rises in the tallest she is in, up to its top: the
 * lumen's is the crown; at its foot, beside the lumen, the water ends where the trunk narrows to less than where she is.
 */
export function cilindrosTronco(m: EdificioMedido): { readonly r: number; readonly y0: number; readonly y1: number }[] {
  const perfil = m.tronco.perfil ?? [[m.tronco.y0, m.tronco.r + 0.5] as const];
  // (its profile in steps of a metre of radius at least: a step is 34 to 55 boxes)
  const pasos: { y: number; r: number; fino: number }[] = [];
  for (const [y, r] of perfil) {
    const u = pasos[pasos.length - 1];
    if (u && Math.max(u.r, r) - Math.min(u.fino, r) < 1) [u.r, u.fino] = [Math.max(u.r, r), Math.min(u.fino, r)];
    else pasos.push({ y, r, fino: r });
  }
  const fino = pasos.reduce((a, q, i) => (q.r < pasos[a]!.r ? i : a), 0);
  // (The walk takes the first water she is in, terreno-arboles.ts `aguaDeArbol`: the tallest first, so at its foot she
  // rises as far as the trunk is that wide, not only to where its widest step ends.)
  return [
    { r: pasos[fino]!.r, y0: FONDO_TRONCO_M, y1: m.tronco.y1 },
    ...pasos.slice(0, fino).map((q, i) => ({ r: q.r, y0: FONDO_TRONCO_M, y1: pasos[i + 1]!.y })).reverse(),
    ...pasos.slice(fino + 1).map((q) => ({ r: q.r, y0: q.y, y1: m.tronco.y1 })),
  ];
}
/** How wide the trunk is for who is at this height, m: the widest of its waters she would be in there (terreno-arboles.ts `aguaDeArbol`); 0, over or under it. */
export function radioTronco(m: EdificioMedido, y: number): number {
  return Math.max(0, ...cilindrosTronco(m).filter((c) => y > Math.max(c.y0, m.tronco.y0) - 1 && y < c.y1 + 0.5).map((c) => c.r));
}

const area = (b: readonly (readonly [number, number])[]): number => Math.abs(b.reduce((s, [x, z], i) => s + x * b[(i + 1) % b.length]![1] - b[(i + 1) % b.length]![0] * z, 0)) / 2;

/**
 * An outline cut in strips along x: the boxes that cover it. Each strip takes all the outline has between its two sides
 * (its corners there and where it crosses them), so two outlines that touch leave no gap between their boxes (the steps
 * of a stair); what is not convex is taken by its crossings at the strip's middle.
 */
export function tiras(
  b: readonly { readonly x: number; readonly z: number }[],
  ancho = TIRA_M,
  hueco?: { readonly x: number; readonly z: number; readonly r: number },
): { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number }[] {
  const x0 = Math.min(...b.map((p) => p.x));
  const x1 = Math.max(...b.map((p) => p.x));
  const n = Math.max(1, Math.ceil((x1 - x0) / ancho));
  const w = (x1 - x0) / n;
  const cruces = (x: number): number[] => {
    const zs: number[] = [];
    for (let j = 0; j < b.length; j++) {
      const p = b[j]!;
      const q = b[(j + 1) % b.length]!;
      if (p.x <= x !== q.x <= x) zs.push(p.z + ((x - p.x) / (q.x - p.x)) * (q.z - p.z));
    }
    return zs.sort((a, c) => a - c);
  };
  const convexo = new Set(b.map((p, i) => Math.sign(((b[(i + 1) % b.length]!.x - p.x) * (b[(i + 2) % b.length]!.z - b[(i + 1) % b.length]!.z) - (b[(i + 1) % b.length]!.z - p.z) * (b[(i + 2) % b.length]!.x - b[(i + 1) % b.length]!.x)) | 0)).filter((v) => v !== 0)).size < 2;
  const out: { x0: number; x1: number; z0: number; z1: number }[] = [];
  // A box, less what of it is over the hole (D-TP7: a floor round a trunk is a ring; the water goes on through it): the
  // hole's widest chord between the strip's two sides, so no box reaches into its circle.
  const pon = (xa: number, xb: number, za: number, zb: number): void => {
    const dx = hueco ? Math.max(xa - hueco.x, 0, hueco.x - xb) : Infinity;
    if (!hueco || dx >= hueco.r) return void out.push({ x0: xa, x1: xb, z0: za, z1: zb });
    const medio = Math.sqrt(hueco.r * hueco.r - dx * dx);
    for (const [u, v] of [[za, Math.min(zb, hueco.z - medio)], [Math.max(za, hueco.z + medio), zb]] as const) if (v - u > 0.05) out.push({ x0: xa, x1: xb, z0: u, z1: v });
  };
  for (let i = 0; i < n; i++) {
    const [xa, xb] = [x0 + i * w, x0 + (i + 1) * w];
    if (convexo) {
      const zs = [...cruces(xa + 1e-6), ...cruces(xb - 1e-6), ...b.filter((p) => p.x >= xa && p.x <= xb).map((p) => p.z)];
      if (zs.length > 1 && Math.max(...zs) - Math.min(...zs) > 0.05) pon(xa, xb, Math.min(...zs), Math.max(...zs));
    } else {
      const zs = cruces((xa + xb) / 2);
      for (let j = 0; j + 1 < zs.length; j += 2) if (zs[j + 1]! - zs[j]! > 0.05) pon(xa, xb, zs[j]!, zs[j + 1]!);
    }
  }
  return out;
}

const slug = (t: string): string => t.normalize("NFD").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();

export interface EdificiosPolares extends ArbolesPolo {
  /** How high each stands, m (its Solar Commander's mini flies its round up to there). */
  readonly altos: Readonly<Record<string, number>>;
  /** The decks that have a name: the Áreas of the walk. */
  readonly areas: readonly { readonly id: string; readonly label: string; readonly edificio: string }[];
  /** What the carpets go round (alfombras.ts `carpetRoute`): the colossal, a column up to its top. */
  readonly torres: readonly CarpetTower[];
}

/** The colossal's floe, as ice of the strait (domain/hielo.ts `ponerTempano`): its disc of snow, m. */
export function tempanoColosal(): { readonly x: number; readonly z: number; readonly r: number; readonly bordo: number } {
  const t = MEDIDAS_POLARES[COLOSAL_POLAR.modelo]!.pisos[0]!;
  return { x: COLOSAL_POLAR.x, z: COLOSAL_POLAR.z, r: Math.max(...t.borde.map(([x, z]) => Math.hypot(x, z))), bordo: t.y };
}
/**
 * Its body over the floe, in boxes (half its width, from where to where, m): its tentacles with their black leaves (low
 * and high), its bell and its crown.
 * Nothing flies through them (her flight or a carpet); under them, on the snow, she walks among its stalks.
 */
export const CUERPO_COLOSAL_M = [
  // (Measured on the model, 2026-12-30, with the black leaves on its tentacles: they reach 67 m from its axis under
  // 30 m of height and 56 m up to the bell's rim; the boxes are squares a little inside those circles.)
  { medio: 58, y0: 8, y1: 32 },
  { medio: 50, y0: 30, y1: 90 },
  { medio: 45, y0: 88, y1: 120 },
  { medio: 34, y0: 118, y1: 174 },
] as const;

let hechos: EdificiosPolares | undefined;

/** The six in their places (built once). */
export function edificiosPolares(): EdificiosPolares {
  if (hechos) return hechos;
  const floors: Floor[] = [];
  const waters: Water[] = [];
  const solids: Solid[] = [];
  const estaciones: CarpetStation[] = [];
  const areas: { id: string; label: string; edificio: string }[] = [];
  const claros: { x: number; z: number; r: number }[] = [];
  const cajas: { id: string; x0: number; x1: number; z0: number; z1: number }[] = [];
  const altos: Record<string, number> = {};
  for (const s of SITIOS_POLARES) {
    const m: EdificioMedido = MEDIDAS_POLARES[s.modelo]!;
    altos[s.id] = m.alto;
    const bordes = m.pisos.map((p) => p.borde.map(([x, z]) => enSitio(s, x, z)));
    const mios: Floor[] = [];
    const nombres = new Map<string, number>();
    const conEstacion: { p: PisoMedido; b: readonly { x: number; z: number }[]; area: string; label: string }[] = [];
    m.pisos.forEach((p, i) => {
      const b = bordes[i]!;
      const grande = !p.paso && (p.nombre !== "" || area(p.borde) - Math.PI * (p.hueco ?? 0) ** 2 >= ESTACION_M2);
      let label = p.nombre || `Terraza a ${Math.round(p.y)} m`;
      const veces = (nombres.get(label) ?? 0) + 1;
      nombres.set(label, veces);
      if (veces > 1) label = `${label} (${veces})`;
      const id = grande ? `${s.id}:${slug(label)}` : `${s.id}:paso`;
      // Round its trunk a deck is a ring (its hole, with the wall); a terrace that only meets the trunk stops at its water:
      // its outline starts inside the wall, and a strip of boxes would cut the corner into the sea she swims up.
      const agua = Math.max(p.hueco ?? 0, radioTronco(m, p.y));
      tiras(b, p.paso ? TIRA_PASO_M : TIRA_M, agua ? { x: s.x, z: s.z, r: agua } : undefined).forEach((t, j) => mios.push({ id: `${s.id}:${i}:${j}`, ...t, y: p.y, area: id }));
      if (grande) conEstacion.push({ p, b, area: id, label });
    });
    floors.push(...mios);
    // Its trunk of sea, open from under its hull to its crown: she swims up it, as up the tree-buildings'.
    // (Boxes over each of its round waters, in strips, out to its wall's outer face, where its ring decks begin: a deck
    // and the water meet with nothing between them to fall through. A strip reaches at most a metre past the wall.
    // The lumen is first: who is in it is never held by a lower one.)
    cilindrosTronco(m).forEach((c, k) => {
      const n = Math.round((c.r * 2) / TIRA_TRONCO_M);
      for (let j = 0; j < n; j++) {
        const [xa, xb] = [-c.r + (j * 2 * c.r) / n, -c.r + ((j + 1) * 2 * c.r) / n];
        const medio = Math.sqrt(c.r ** 2 - (xa < 0 && xb > 0 ? 0 : Math.min(Math.abs(xa), Math.abs(xb))) ** 2);
        waters.push({ id: `${s.id}-tronco-${k}-${j}`, x0: s.x + xa, x1: s.x + xb, z0: s.z - medio, z1: s.z + medio, yBottom: c.y0, yTop: c.y1, area: `${s.id}:tronco`, open: true });
      }
    });
    // A station on each deck with a name or big enough: its pad inside the edge that is clearest above and farthest out.
    // A station on each deck with a name or big enough, the biggest first: its pad inside an edge with room to stand, its
    // lane outside it and clear up to the sky way (no other deck of the building over it), the farthest out of those.
    const cerca = (f: Floor, x: number, z: number): boolean => x >= f.x0 - 1.5 && x <= f.x1 + 1.5 && z >= f.z0 - 1.5 && z <= f.z1 + 1.5;
    const libreArriba = (x: number, z: number, y: number, hasta: number): boolean => !mios.some((f) => f.y > y + 0.5 && f.y < hasta && cerca(f, x, z));
    const bajo = (x: number, z: number, y: number): number => Math.max(3, ...mios.filter((f) => f.y < y - 0.5 && cerca(f, x, z)).map((f) => f.y + 2.5));
    const suyas: CarpetStation[] = [];
    for (const e of [...conEstacion].sort((p, q) => Number(q.p.nombre !== "") - Number(p.p.nombre !== "") || area(q.p.borde) - area(p.p.borde))) {
      const c = { x: e.b.reduce((t, q) => t + q.x, 0) / e.b.length, z: e.b.reduce((t, q) => t + q.z, 0) / e.b.length };
      let mejor: { pad: { x: number; z: number }; out: { x: number; z: number }; lane: { x: number; z: number }; lejos: number } | undefined;
      e.b.forEach((p, i) => {
        const q = e.b[(i + 1) % e.b.length]!;
        const mid = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 };
        const largo = Math.hypot(q.x - p.x, q.z - p.z);
        if (largo < 1.2) return;
        let n = { x: (q.z - p.z) / largo, z: -(q.x - p.x) / largo };
        if (n.x * (mid.x - c.x) + n.z * (mid.z - c.z) < 0) n = { x: -n.x, z: -n.z };
        const out = Math.abs(n.x) > Math.abs(n.z) ? { x: Math.sign(n.x), z: 0 } : { x: 0, z: Math.sign(n.z) };
        const pad = { x: mid.x - n.x * DENTRO_M, z: mid.z - n.z * DENTRO_M };
        const lane = { x: mid.x + out.x * FUERA_M, z: mid.z + out.z * FUERA_M };
        // (Not an edge that looks into the trunk: over a ring's hole there is no deck, but it is its water, not sky.)
        if ([pad, lane].some((q) => Math.hypot(q.x - s.x, q.z - s.z) < Math.max(radioTronco(m, e.p.y), m.tronco.r) + TRONCO_LIBRE_M)) return;
        if (!libreArriba(pad.x, pad.z, e.p.y, e.p.y + CABEZA_M) || !libreArriba(lane.x, lane.z, e.p.y, Infinity)) return;
        if (suyas.some((o) => Math.abs(o.y - e.p.y) < APARTE_M.alto && Math.hypot(o.x - pad.x, o.z - pad.z) < APARTE_M.planta)) return;
        const lejos = Math.hypot(mid.x - s.x, mid.z - s.z);
        if (!mejor || lejos > mejor.lejos) mejor = { pad, out, lane, lejos };
      });
      if (!mejor) continue;
      const cubierta = e.p.nombre === "Cubierta";
      suyas.push({
        id: `${e.area}:alfombras`, area: e.area, tower: s.id, building: s.nombre, kind: cubierta ? "pie" : "piso", label: e.label,
        x: mejor.pad.x, y: e.p.y, z: mejor.pad.z, out: mejor.out, reach: cubierta ? "santuario" : "edificio",
        lane: { x: mejor.lane.x, z: mejor.lane.z, lo: bajo(mejor.lane.x, mejor.lane.z, e.p.y), hi: CIELO_POLAR_M },
      });
      areas.push({ id: e.area, label: e.label, edificio: s.nombre });
    }
    // Its highest is its crown: from there, as from its deck, the carpets reach the other buildings.
    const cima = suyas.reduce((m, q) => (q.kind === "piso" && (!m || q.y > m.y) ? q : m), undefined as CarpetStation | undefined);
    estaciones.push(...suyas.map((q) => (q === cima ? { ...q, kind: "copa" as const, reach: "santuario" as const } : q)).sort((p, q) => p.y - q.y));
    const todo = bordes.flat();
    claros.push({ x: s.x, z: s.z, r: Math.max(...todo.map((p) => Math.hypot(p.x - s.x, p.z - s.z))) + CLARO_MARGEN_M });
    cajas.push({ id: s.id, x0: Math.min(...todo.map((p) => p.x)) - 2, x1: Math.max(...todo.map((p) => p.x)) + 2, z0: Math.min(...todo.map((p) => p.z)) - 2, z1: Math.max(...todo.map((p) => p.z)) + 2 });
  }
  // The colossal's floe: its snow to walk, its clearing in the sea, and a landing of the carpets at its southern edge
  // (reached from every deck, as a deck is); its body, solid over her head, which the carpets go round as a column.
  {
    const c = COLOSAL_POLAR;
    const t = MEDIDAS_POLARES[c.modelo]!.pisos[0]!;
    const r = tempanoColosal().r;
    const area = c.area;
    CUERPO_COLOSAL_M.forEach((q) => solids.push({ x0: c.x - q.medio, x1: c.x + q.medio, z0: c.z - q.medio, z1: c.z + q.medio, y0: q.y0, y1: q.y1 }));
    tiras(t.borde.map(([x, z]) => ({ x: c.x + x, z: c.z + z })), TIRA_M).forEach((q, j) => floors.push({ id: `${c.id}:0:${j}`, ...q, y: t.y, area }));
    claros.push({ x: c.x, z: c.z, r: r / 0.93 + CLARO_MARGEN_M });
    areas.push({ id: area, label: t.nombre, edificio: c.nombre });
    cajas.push({ id: c.id, x0: c.x - r - 2, x1: c.x + r + 2, z0: c.z - r - 2, z1: c.z + r + 2 }); // (the walk takes its floors inside these)
    estaciones.push({
      id: `${area}:alfombras`, area, tower: c.id, building: c.nombre, kind: "pie", label: t.nombre,
      x: c.x, y: t.y, z: c.z + r - DENTRO_M * 2, out: { x: 0, z: 1 }, reach: "santuario",
      lane: { x: c.x, z: c.z + r + FUERA_M, lo: 3, hi: CIELO_POLAR_M },
    });
  }
  const alto = MEDIDAS_POLARES[COLOSAL_POLAR.modelo]!.alto;
  const torres: CarpetTower[] = [{ id: COLOSAL_POLAR.id, x: COLOSAL_POLAR.x, z: COLOSAL_POLAR.z, rootHeight: alto, column: alto }];
  hechos = { TL: buildTowers([], 1), world: { floors, waters, solids }, cuartos: [], estaciones, claros, cajas, altos, areas, torres };
  return hechos;
}
