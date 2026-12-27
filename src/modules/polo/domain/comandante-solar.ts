import type { Esfera } from "@modules/sabana/domain/comandante-colosal";
import type { Cuna } from "@modules/sabana/domain/gestacion-lago";

/**
 * EL COMANDANTE SOLAR DEL POLO (Berón 2026-12-27: «el que sirva al santuario de hielo en lugar del de agua… es como el
 * sol principal del santuario que genera a los mini como extensiones, así que es muy grande y tiene su propio lugar»):
 * una medusa colosal de luz sobre el estrecho. Sus láminas (docs/design/comandante-solar.md): la campana con flores en la
 * cima, de colores de arcoíris; bajo ella el reactor, una esfera negra de la que solo asoma la parte baja; los tentáculos
 * en vertical recta, con las fresas a lo largo, hasta el mar, y por él hasta las burbujas donde se forman las insignias
 * del hielo. Aquí, sus medidas y dónde va cada cosa; el dibujo, en adapters/three/comandante-solar.ts. Metros, y = 0 el
 * mar. Las medidas son nuestras (ficción), con las proporciones de las láminas. Puro.
 */
/** In the open water in the middle of the strait, clear of the trees and of every carpet's way (the test looks). */
export const SOLAR = { x: -50, y: 0, z: 36 } as const;
/** Open water under it: no floe forms there (hielo.ts `abrirClaros`). */
export const CLARO_SOLAR = { x: SOLAR.x, z: SOLAR.z, r: 75 } as const;
/** The bell: how wide, where its hem hangs and where its top is. */
export const CAMPANA = { r: 64, borde: 100, cima: 141 } as const;
/** How far down the cap of the bell's ball reaches (radians): wide and low. */
export const CASQUETE = 1.12;
/** How high the bell's cover is at `q` from its middle: what grows from it starts there. */
export function altoCampana(q: number): number {
  const f = Math.asin(Math.min(1, (q / CAMPANA.r) ** (1 / 0.96)) * Math.sin(CASQUETE));
  return CAMPANA.borde + (CAMPANA.cima - CAMPANA.borde) * ((Math.cos(f) - Math.cos(CASQUETE)) / (1 - Math.cos(CASQUETE))) ** 0.94;
}
/** The reactor, black, up in the bell: only its lower part shows under the hem. */
export const REACTOR: Esfera = { x: 0, y: 96, z: 0, r: 19 };
/** The sea bed under it. */
export const FONDO = -40;

const TAU = Math.PI * 2;
const azar = (n: number): number => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/** The great womb under the middle, and the five about it, each right under a tentacle. */
export const VIENTRE_MAYOR: Esfera = { x: 0, y: -21, z: 0, r: 10 };
export const VIENTRES_MENORES: readonly Esfera[] = [-17, -21, -16, -20, -18].map((y, i) => {
  const a = (i / 5) * TAU + TAU / 20;
  return { x: Math.sin(a) * 27, y, z: Math.cos(a) * 27, r: 5.4 };
});
/** Out between two of the small wombs, up through the top of the sea and away over the ice to its guardian. */
export const CUNA_POLO: Cuna = {
  centro: SOLAR,
  mayor: VIENTRE_MAYOR,
  menores: VIENTRES_MENORES,
  salida: [[0, VIENTRE_MAYOR.y, 0], [-3, -27, 24], [-6, -20, 52], [-10, 8, 84], [-30, 70, 150], [-60, 230, 330]],
};

export interface Tentaculo {
  readonly x: number;
  readonly z: number;
  /** Its thickness (radius). */
  readonly r: number;
  /** Where it leaves the bell, and where it ends under the sea. */
  readonly arriba: number;
  readonly abajo: number;
  /** What it feeds: the great womb (three, straight down from the reactor), a small one, or the sea bed. */
  readonly a: "mayor" | "menor" | "fondo" | "suelto";
}

/** The thick ones, that carry the strawberries and feed the wombs. */
export const TENTACULOS: readonly Tentaculo[] = [
  ...[0, 1, 2].map((i): Tentaculo => {
    const a = (i / 3) * TAU + 0.4;
    const q = 5;
    return { x: Math.sin(a) * q, z: Math.cos(a) * q, r: 0.6, arriba: REACTOR.y - Math.sqrt(REACTOR.r ** 2 - q * q), abajo: VIENTRE_MAYOR.y + Math.sqrt(VIENTRE_MAYOR.r ** 2 - q * q), a: "mayor" };
  }),
  ...VIENTRES_MENORES.map((v): Tentaculo => ({ x: v.x, z: v.z, r: 0.72, arriba: altoCampana(27) - 2.5, abajo: v.y + v.r, a: "menor" })),
  ...Array.from({ length: 8 }, (_, i): Tentaculo => {
    const a = (i / 8) * TAU + TAU / 16;
    return { x: Math.sin(a) * 46, z: Math.cos(a) * 46, r: 0.75, arriba: altoCampana(46) - 7, abajo: FONDO + 1, a: "fondo" };
  }),
];
export interface Fresa {
  /** Its middle. */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Half its width. */
  readonly r: number;
  /** Which way it hangs from its tentacle (radians, from +z to +x). */
  readonly yaw: number;
}
/** What the sway of a thread needs, so that it brushes no strawberry (m). */
const HUELGO = 0.9;
/** How far its middle hangs from its tentacle's, in its half-widths: clear of the tentacle, thick beside it. */
export const CUELGA = 1.72;
/** The strawberries, along the tentacles and not at their tips (Berón), staggered from one tentacle to the next. */
export const FRESAS: readonly Fresa[] = TENTACULOS.flatMap((t, i) => {
  if (t.a === "mayor") return [];
  const n = t.a === "fondo" ? 4 : 3;
  return Array.from({ length: n }, (_, k): Fresa => {
    const fuera = Math.atan2(t.x, t.z);
    const yaw = fuera + (k % 2 ? 1 : -1) * (0.5 + 0.5 * azar(i * 7 + k));
    // (small, «la tercera parte»: Berón 2026-12-27)
    const r = ((t.a === "fondo" ? 4.3 : 3.7) + 1.1 * azar(i * 13 + k * 3)) / 3;
    const y = 14 + ((k + 0.25 + 0.5 * ((i * 0.618) % 1)) / n) * 74;
    return { x: t.x + Math.sin(yaw) * r * CUELGA, y, z: t.z + Math.cos(yaw) * r * CUELGA, r, yaw };
  });
});

/** And the fine ones between them, each where it goes through no strawberry. */
export const HILOS: readonly Tentaculo[] = Array.from({ length: 26 }, (_, i) => {
  const r = 0.2 + 0.12 * azar(i + 40);
  let [x, z, q] = [0, 0, 0];
  for (let k = 0; k < 40; k++) {
    const a = (i * 2.39996 + k * 0.11) % TAU;
    q = 24 + 30 * Math.sqrt(azar(i + k * 31));
    [x, z] = [Math.sin(a) * q, Math.cos(a) * q];
    if (FRESAS.every((f) => Math.hypot(f.x - x, f.z - z) > f.r + r + HUELGO)) break;
  }
  return { x, z, r, arriba: altoCampana(q) - 5.5, abajo: -4 - 22 * azar(i + 80), a: "suelto" };
});

export interface Flor {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
  /** How far it leans outwards, and which way. */
  readonly inclina: number;
  readonly yaw: number;
}
/** One on the top and five about it on the bell's shoulders, apart from each other, to cover it (Berón 2026-12-27). */
export const FLORES: readonly Flor[] = [
  { x: 0, y: CAMPANA.cima + 1.5, z: 0, r: 20, inclina: 0, yaw: 0 },
  ...Array.from({ length: 5 }, (_, i): Flor => {
    const yaw = (i / 5) * TAU;
    return { x: Math.sin(yaw) * 46, y: altoCampana(46) + 4, z: Math.cos(yaw) * 46, r: 18.5, inclina: 0.5, yaw };
  }),
];

// ── Los mini ─────────────────────────────────────────────────────────────────────────────────────────────────────────
/** What a mini serves: a building's middle, how far round it goes and between which heights. */
export interface Servido {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly radio: number;
  readonly bajo: number;
  readonly alto: number;
  /** How far its minis' way from the colossal bows to one side, not to go through another building. */
  readonly desvio: number;
}
/** From how far of the colossal's middle they come out, under its hem. */
const BOCA_M = 40;
/** From how high over the sea they go round a building, and how far they keep from the farthest corner of its branches (m). */
const RONDA_BAJA_M = 14;
const AIRE_M = 6;
type Caja = { readonly id: string; readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };
/** What is served of each tree: round the box of its branches, up to its crown (`copa`, m). */
export function servidos(cajas: readonly Caja[], copa: (id: string) => number): readonly Servido[] {
  const l = cajas.map((c) => ({ id: c.id, x: (c.x0 + c.x1) / 2, z: (c.z0 + c.z1) / 2, radio: Math.hypot(c.x1 - c.x0, c.z1 - c.z0) / 2 + AIRE_M, bajo: RONDA_BAJA_M, alto: copa(c.id), desvio: 0 }));
  // Its way there bows aside, the least that clears the other trees.
  const libre = (s: Servido): boolean =>
    Array.from({ length: 41 }, (_, i) => camino(s, i / 40)).every(([x, z]) => l.every((o) => o.id === s.id || Math.hypot(o.x - x, o.z - z) > o.radio));
  return l.map((s) => ({ ...s, desvio: [0, 60, -60, 120, -120, 180, -180, 240, -240].find((d) => libre({ ...s, desvio: d })) ?? 0 }));
}
/** The way over the sea from the colossal to where a mini joins its round, at the share `k`. */
function camino(s: Servido, k: number): readonly [number, number] {
  const [dx, dz] = [s.x - SOLAR.x, s.z - SOLAR.z];
  const d = Math.hypot(dx, dz);
  const [ux, uz] = [dx / d, dz / d];
  const q = BOCA_M + (d - s.radio - BOCA_M) * k;
  const lado = s.desvio * Math.sin(Math.PI * k);
  return [SOLAR.x + ux * q - uz * lado, SOLAR.z + uz * q + ux * lado];
}
export interface MiniAhora {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly pitch: number;
  /** Grown out of the colossal (0) … whole (1): it is born from it and goes back into it. */
  readonly k: number;
  /** Giving its light to the building (0 … 1). */
  readonly da: number;
  /** Which building it is for. */
  readonly a: number;
}
/** Three for each building, and how long each one's round lasts (s; ours): out, about its building, and back for more light. */
export const POR_EDIFICIO = 3;
export const RONDA_MINI = { s: 240, va: 0.14, vuelve: 0.86 } as const;
const VUELTAS = 3;
/** How far ahead on its round it looks (a share of it): so it turns, never snaps. */
const MIRA = 0.008;
/** How long a mini is (m): the dossier's 3 to 6 m, the size that serves a building. */
export const MINI_M = 6;

const suave = (x: number): number => {
  const q = Math.min(1, Math.max(0, x));
  return q * q * (3 - 2 * q);
};
type P3 = readonly [number, number, number];
/** Where a mini would be at the share `u` of its round (0 … 1). */
function enRonda(i: number, u: number, sitios: readonly Servido[]): P3 {
  const s = sitios[i % sitios.length]!;
  const giro = Math.floor(i / sitios.length) % 2 ? -1 : 1;
  const w = (u - RONDA_MINI.va) / (RONDA_MINI.vuelve - RONDA_MINI.va);
  // Whole turns about its building, from the side of the colossal: it joins and leaves its round at the same place.
  const cara = Math.atan2(SOLAR.x - s.x, SOLAR.z - s.z);
  const a = cara + giro * w * VUELTAS * TAU;
  const alto = (s.bajo + s.alto) / 2 + ((s.alto - s.bajo) / 2) * Math.sin(w * 5 * Math.PI + i);
  if (w >= 0 && w <= 1) return [s.x + Math.sin(a) * s.radio, alto, s.z + Math.cos(a) * s.radio];
  const k = suave(w < 0 ? u / RONDA_MINI.va : (1 - u) / (1 - RONDA_MINI.vuelve));
  const [x, z] = camino(s, k);
  const boca = CAMPANA.borde - 8;
  return [x, boca + (alto - boca) * k, z];
}
/** Each of the minis at the time `t` (s): `POR_EDIFICIO` for each building. */
export function minisEn(t: number, sitios: readonly Servido[]): readonly MiniAhora[] {
  const n = sitios.length * POR_EDIFICIO;
  return Array.from({ length: n }, (_, i) => {
    const u = (((t / RONDA_MINI.s + i / n) % 1) + 1) % 1;
    const p = enRonda(i, u, sitios);
    const q = enRonda(i, Math.min(1, u + MIRA), sitios);
    const o = u + MIRA > 1 ? enRonda(i, u - MIRA, sitios) : undefined;
    const [dx, dy, dz] = o ? [p[0] - o[0], p[1] - o[1], p[2] - o[2]] : [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    return {
      x: p[0], y: p[1], z: p[2],
      yaw: Math.atan2(dx, dz),
      pitch: Math.max(-0.7, Math.min(0.7, Math.atan2(dy, Math.hypot(dx, dz)))),
      k: suave(Math.min(u, 1 - u) / 0.03),
      da: suave((u - RONDA_MINI.va) / 0.03) * suave((RONDA_MINI.vuelve - u) / 0.03),
      a: i % sitios.length,
    };
  });
}
