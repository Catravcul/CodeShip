import { TURISMO, ocupado } from "@modules/transporte/data/santuarios";
import { ARBOL, CAVERNA, EDIFICIOS, ISLAS, LAGO, MESETA, MIRADOR, POZAS, REPISAS, SALIENTE, type Poza } from "../data/oasis";

/**
 * LA FORMA DE LA CAVERNA (docs/design/oasis.md), pura: el suelo, el agua, el techo y la pared en cada punto. La misma función
 * dibuja la roca (src/adapters/three/oasis-roca.ts) y sostiene a quien anda. Los sitios: ../data/oasis.ts.
 */
const TAU = Math.PI * 2;

export const suave = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const azar = (i: number, j: number): number => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Smooth value noise, 0–1. */
export function ruido(x: number, z: number): number {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const u = suave(0, 1, x - i);
  const v = suave(0, 1, z - j);
  const a = azar(i, j) + (azar(i + 1, j) - azar(i, j)) * u;
  const b = azar(i, j + 1) + (azar(i + 1, j + 1) - azar(i, j + 1)) * u;
  return a + (b - a) * v;
}

/** The wall's radius at the angle `a` (from the east towards the south): lobed, and in towards the buildings at the east. */
export function radioPared(a: number): number {
  const d = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
  const libre = CAVERNA.radio + 22 * Math.sin(3 * a + 1.1) + 13 * Math.sin(7 * a + 0.4) + 6 * Math.sin(15 * a);
  const k = 1 - suave(SALIENTE.medio, SALIENTE.medio + 0.28, d);
  return libre + (SALIENTE.radio + 5 * Math.sin(9 * a) - libre) * k;
}

/** How far out of the lake a point is: under 1 in it, 1 on its shore. */
export function orilla(x: number, z: number): number {
  let e = Infinity;
  for (const l of LAGO) e = Math.min(e, Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz));
  return e + 0.05 * Math.sin(x * 0.045 + 1.3 * Math.sin(z * 0.03)) + 0.035 * Math.sin(z * 0.06 + 2);
}

/** Its rim is a lobed line, as the travertine grows: its radius towards (x, z). */
export function radioPoza(p: Poza, x: number, z: number): number {
  return bordePoza(p, Math.atan2(z - p.z, x - p.x));
}
export function bordePoza(p: Poza, a: number): number {
  return p.r * (1 + 0.055 * Math.sin(5 * a + p.x) + 0.035 * Math.sin(9 * a + p.z));
}
/** How wide the rim is, inside its line, m. */
const LABIO = 1.4;
/** The pool a point is inside of, if any. */
export function pozaEn(x: number, z: number): Poza | undefined {
  let mejor: Poza | undefined;
  for (const p of POZAS) if (Math.hypot(x - p.x, z - p.z) < radioPoza(p, x, z) - LABIO && (!mejor || p.alto > mejor.alto)) mejor = p;
  return mejor;
}
/** How deep the pools are to wade, and how far under the rim their water stands, m. */
const VADO = 0.75;
const BAJO_BORDE = 0.12;

/** The slope a pool's overflowing water leaves outside its rim: small basins one under another. */
export function falda(p: Poza, fuera: number): number {
  // A curtain of stone right under the rim, then little basins, each 1.8 m under the one before.
  const baja = 3.4 * suave(0, 1.6, fuera) + Math.max(0, fuera - 1.6) * 0.6;
  if (baja < 3.4) return p.alto - baja;
  const q = (baja - 3.4) / 1.8;
  const n = Math.floor(q);
  return p.alto - 3.4 - 1.8 * (n + suave(0.62, 0.95, q - n));
}

/** The rock without the pools. */
function roca(x: number, z: number): number {
  const e = orilla(x, z);
  let y: number;
  if (e < 1) y = -CAVERNA.hondo * suave(0, 0.6, 1 - e) * (0.62 + 0.62 * ruido(x / 23, z / 23)) - 2.4 * suave(0.05, 0.3, 1 - e) * ruido(x / 7, z / 7);
  else {
    const r = Math.hypot(x, z);
    const pared = radioPared(Math.atan2(z, x));
    const lomas = 1.2 + 5 * ruido(x / 60, z / 60) + 1.4 * ruido(x / 17 + 9, z / 17);
    y = (lomas + 24 * suave(pared - 190, pared, r)) * suave(1, 1.22, e);
  }
  for (const i of ISLAS) {
    const d = Math.hypot(x - i.x, z - i.z) / i.r;
    if (d < 2.6) y = Math.max(y, i.alto - (i.alto + 0.4) * d * d);
  }
  const da = Math.hypot(x - ARBOL.x, z - ARBOL.z) + 9 * (ruido(x / 14, z / 14) - 0.5);
  let t = 0;
  for (const s of ARBOL.escalones) t += s.sube * (1 - suave(s.r - 5, s.r + 3, da));
  if (t > 0) y = Math.max(y, y * 0.15 + t);
  const dm = Math.hypot(x - MESETA.x, z - MESETA.z) + 12 * (ruido(x / 18, z / 18) - 0.5);
  if (dm < MESETA.r + 5) y = Math.max(y, (MESETA.alto + 2 * ruido(x / 20, z / 20)) * (1 - suave(MESETA.r - 9, MESETA.r + 5, dm)));
  for (const p of REPISAS) {
    const d = Math.hypot(x - p.x, z - p.z) + 15 * (ruido(x / 16, z / 16) - 0.5);
    if (d < p.r + 4) y = Math.max(y, y * 0.2 + (p.alto + 1.6 * ruido(x / 11, z / 11)) * (0.55 * (1 - suave(p.r - 4, p.r + 4, d)) + 0.45 * (1 - suave(p.r - 20, p.r - 13, d))));
  }
  const dv = Math.hypot(x - MIRADOR.x, z - MIRADOR.z) + 8 * (ruido(x / 12, z / 12) - 0.5);
  // (a cliff over the lake; behind, a slope to walk down)
  const cae = z < MIRADOR.z ? 7 : 34;
  if (dv < MIRADOR.r + cae) y = Math.max(y, MIRADOR.alto * (1 - suave(MIRADOR.r - 6, MIRADOR.r + cae, dv)));
  return y;
}

/** The floor's height at a point, or nothing past the wall. */
export function suelo(x: number, z: number): number | undefined {
  if (Math.hypot(x, z) > radioPared(Math.atan2(z, x)) - 2.5) return undefined;
  return alturaRoca(x, z);
}

/** The rock's height anywhere, the wall not looked at (what draws it goes a little under the wall). */
export function alturaRoca(x: number, z: number): number {
  const dentro = pozaEn(x, z);
  let y = roca(x, z);
  if (dentro) {
    // Its floor comes up to its rim, or to the hill where that is higher: she wades in and out.
    const orla = Math.max(dentro.alto, y);
    y = orla + (dentro.alto - BAJO_BORDE - VADO - orla) * suave(0, 3, radioPoza(dentro, x, z) - LABIO - Math.hypot(x - dentro.x, z - dentro.z));
  }
  for (const p of POZAS) {
    if (p === dentro) continue;
    const d = Math.hypot(x - p.x, z - p.z);
    if (d > p.r + 60) continue;
    const f = d - radioPoza(p, x, z);
    const h = f <= 0 ? p.alto : falda(p, f);
    if (h > y) y = h;
  }
  return y;
}

/** How much of a point is travertine: 1 on a pool's rim, less down the slope its water leaves, 0 away from them. */
export function travertino(x: number, z: number): { readonly borde: number; readonly falda: number } {
  const y = alturaRoca(x, z);
  let borde = 0;
  let baja = 0;
  for (const p of POZAS) {
    const d = Math.hypot(x - p.x, z - p.z);
    if (d > p.r + 40) continue;
    const f = d - radioPoza(p, x, z);
    if (Math.abs(y - p.alto) < 0.6) borde = Math.max(borde, 1 - suave(0.4, 2.4, Math.abs(f + 0.6)));
    if (f > 0 && Math.abs(falda(p, f) - y) < 0.3) baja = Math.max(baja, 1 - suave(18, 40, f));
  }
  return { borde, falda: baja };
}

/** The water's top over a point: the lake's or a pool's. */
export function agua(x: number, z: number): number | undefined {
  const p = pozaEn(x, z);
  const y = alturaRoca(x, z);
  if (p) {
    const w = p.alto - BAJO_BORDE;
    return y < w ? w : undefined;
  }
  return y < 0 ? 0 : undefined;
}
/** Only the lake is deep enough to dive. */
export const buceo = (x: number, z: number): boolean => orilla(x, z) < 1 && !pozaEn(x, z);

/** The vault's height over a point: a dome that comes down to the wall, uneven. */
export function techo(x: number, z: number): number {
  const k = Math.min(1, Math.hypot(x, z) / radioPared(Math.atan2(z, x)));
  const { techoCentro, techoPared } = CAVERNA;
  return techoPared + (techoCentro - techoPared) * Math.sqrt(Math.max(0, 1 - k ** 2.4)) - 16 * ruido(x / 55 + 40, z / 55) * (1 - 0.6 * k);
}

/** Where a building clings: its back to the eastern wall, its front to the lake. */
export function sitioEdificio(e: (typeof EDIFICIOS)[number]): { readonly x: number; readonly y: number; readonly z: number; readonly mira: number } {
  const r = radioPared(e.a) - 0.36 * e.talla;
  const x = Math.cos(e.a) * r;
  const z = Math.sin(e.a) * r;
  return { x, y: e.y, z, mira: Math.atan2(-x, -z) };
}

/** `n` places over the floor, spread evenly (all over it, or in `zonas`), where `vale` says so, never on the terminal nor its stops (the plants, the lamps, the homes). */
export function repartir(n: number, semilla: number, vale: (x: number, z: number, y: number) => boolean, zonas: readonly { readonly x: number; readonly z: number; readonly r: number }[] = [{ x: 0, z: 0, r: CAVERNA.radio }]): { x: number; z: number; y: number; k: number }[] {
  const out: { x: number; z: number; y: number; k: number }[] = [];
  for (let i = 0; out.length < n && i < n * 14; i++) {
    const a = azar(i, semilla) * TAU;
    const zona = zonas[i % zonas.length]!;
    const r = Math.sqrt(azar(semilla, i + 7)) * zona.r;
    const x = zona.x + Math.cos(a) * r;
    const z = zona.z + Math.sin(a) * r;
    const y = suelo(x, z);
    if (y !== undefined && !ocupado(TURISMO.oasis, x, z, 2) && vale(x, z, y)) out.push({ x, z, y, k: azar(i + 3, semilla * 2 + 1) });
  }
  return out;
}
