import { bordeAlkefjellet, cresta, enBanquisa, h01, PEDRERA_M } from "./hielo";

/**
 * DONDE VIVE CADA ANIMAL DEL POLO (Berón 2026-12-17: «por cada animal… buscar… donde suele estar, por ejemplo si necesita
 * una caverna o una superficie alta o un conducto… y luego recrearlas al detalle enriqueciendo el polo»). Sus sitios,
 * reales (fuentes en `data/hinlopen.ts`, `FUENTES_POLO`), al ×2 de fuera como sus animales (§6.3):
 *
 * - **La guarida de parto del oso**: un ventisquero contra la ladera al pie de Alkefjellet, con su túnel y su cámara
 *   (Harington 1968: túnel 1–3 m, cámara ~2 × 1,5 × 1 m; ×2). Se entra a pie. Ocupada en primavera.
 * - **Los respiraderos de la foca anillada** en la banquisa, con su cono de hielo (los abre con las garras), y sus
 *   **guaridas** de nieve sobre ellos, en los ventisqueros de las crestas de presión (Smith y Stirling 1975).
 * - **Las madrigueras del zorro** en la pedrera bajo los araos, con varias bocas y verdor encima (Prestrud 1992).
 * - **Los nidos de la gaviota marfil** en un nunatak, la roca que asoma del casquete (NPI).
 * Puro. Lo que se calcula del suelo, perezoso (este módulo y hielo.ts se importan el uno al otro).
 */
export interface Guarida {
  readonly x: number;
  readonly z: number;
  /** Which way its mouth looks (rad: 0 = +x, east). */
  readonly boca: number;
}

const X2 = 2;

/** The bear's den: in a snowdrift against the talus at the cliff's south end, its mouth to the east (the sea). */
const memo = <T>(f: () => T): (() => T) => {
  let v: T | undefined;
  return () => (v ??= f());
};

export const ventisquero = memo(() => {
  const z = -268;
  // On the talus (land is west of the foot line), its lee face at the shore.
  return { x: bordeAlkefjellet(z) - 12, z, largo: 30, ancho: 14, alto: 7, boca: 0 } as const;
});
export const guaridaOso = memo(() => ({
  /** The chamber's centre (inside the drift's thick part, a few metres in from its face). */
  x: ventisquero().x + 3,
  z: ventisquero().z,
  camaraLargo: 2 * X2,
  camaraAncho: 1.6 * X2,
  camaraAlto: 1.1 * X2,
  tunelLargo: 2.5 * X2,
  tunelAncho: 0.75 * X2,
  tunelAlto: 0.8 * X2,
}));

/** The drift's height over the ground under it (0 off it): a long mound, highest against the slope. */
export function alturaVentisquero(x: number, z: number): number {
  const VENTISQUERO = ventisquero();
  const u = (x - VENTISQUERO.x) / (VENTISQUERO.ancho / 2);
  const v = (z - VENTISQUERO.z) / (VENTISQUERO.largo / 2);
  const r2 = u * u + v * v;
  if (r2 >= 1) return 0;
  // Steeper on its lee (east) face, as drifts are.
  return VENTISQUERO.alto * (1 - r2) ** 0.7 * (u > 0 ? 1 - 0.35 * u : 1);
}

/** Is a point inside the den (its tunnel or its chamber)? Then its floor is the ground and its roof the drift's inside. */
export function enGuaridaOso(x: number, z: number): boolean {
  const G = guaridaOso();
  const dx = x - G.x;
  const dz = z - G.z;
  if ((dx / (G.camaraAncho / 2)) ** 2 + (dz / (G.camaraLargo / 2)) ** 2 <= 1) return true;
  // The tunnel runs east from the chamber to the drift's face.
  return dx >= 0 && dx <= ventisquero().ancho / 2 - 3 + 1.5 && Math.abs(dz) <= G.tunelAncho / 2;
}

/** The den's roof over a point inside it, m over its floor. */
export const techoGuaridaOso = (x: number, z: number): number => {
  const G = guaridaOso();
  return (x - G.x) <= G.camaraAncho / 2 ? G.camaraAlto : G.tunelAlto;
};

/** The ringed seals' breathing holes on the pack: near the ridges (where the drifts are), deterministic. */
export const respiraderos = memo((): readonly Guarida[] => {
  const out: Guarida[] = [];
  for (let i = 0; out.length < 14 && i < 4000; i++) {
    const x = -640 + h01(i, 81) * 560;
    const z = 200 + h01(81, i) * 480;
    const c = cresta(x + 7, z) + cresta(x - 7, z) + cresta(x, z + 7) + cresta(x, z - 7);
    if (c < 0.6 || cresta(x, z) > 0.05 || !enBanquisa(x, z)) continue;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 25)) continue;
    out.push({ x, z, boca: h01(i, 3) * Math.PI * 2 });
  }
  return out;
});
/** A hole's open water radius (real ~0,2–0,3 m, ×2 so a seal at ×2 fits) and its ice cone's, m. */
export const HUECO_M = 0.6;
export const CONO_M = 1.4;

/** The birth lairs: a snow mound (×2) over some of the holes, by the ridge. */
export const guaridasFoca = memo(() => respiraderos().filter((_, i) => i % 3 === 0));
export const LAIR = { radio: 2.6 * X2, alto: 0.7 * X2 } as const;

/** The fox's dens in the talus under the colony: each with several mouths. */
export const madriguerasZorro = memo((): readonly Guarida[] => [-430, -385, -330].map((z) => ({ x: bordeAlkefjellet(z) - PEDRERA_M * 0.5, z, boca: 0 })));

/** The nunatak: a dark rock knob out of the cap behind the front, where the ivory gulls nest. */
export const NUNATAK = { x: 612, z: -105, r: 20, alto: 16 } as const;
export function alturaNunatak(x: number, z: number): number {
  const d = Math.hypot(x - NUNATAK.x, z - NUNATAK.z) / NUNATAK.r;
  if (d >= 1) return 0;
  return NUNATAK.alto * (1 - d * d) ** 0.8 * (0.8 + 0.2 * Math.sin(Math.atan2(z - NUNATAK.z, x - NUNATAK.x) * 5));
}
/** Its nests: on its ledges, facing out. */
export const nidosGaviota = memo((): readonly { x: number; y: number; z: number }[] => Array.from({ length: 7 }, (_, i) => {
  const a = (i / 7) * Math.PI * 2 + 0.3;
  const r = NUNATAK.r * (0.45 + 0.1 * (i % 2));
  const x = NUNATAK.x + Math.cos(a) * r;
  const z = NUNATAK.z + Math.sin(a) * r;
  return { x, y: alturaNunatak(x, z), z };
}));

