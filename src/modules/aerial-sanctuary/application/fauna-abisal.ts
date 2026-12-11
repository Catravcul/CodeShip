import type { GestoId } from "@modules/fauna/data/morfologia/tipos";

/**
 * LA FAUNA ABISAL DEL SANTUARIO 2 (T64; Berón 2026-12-11, D68: «deben ser acuáticos, quizás abisales; después de todo
 * estamos en el fondo marino e incluso bajo tierra»; docs/design/maestros-s2.md). Especies reales de las profundidades
 * (fauna/data/morfologia/santuario2.ts), nadando en el agua de la esfera de la nave: el calamar vampiro flota y nada a
 * media agua, el rape abisal flota quieto casi siempre con su esca encendida y a ratos nada despacio, y el isópodo
 * gigante anda por el fondo de la esfera. Gigantes ×100 (nuestro: a ×400 como los insectos pasarían de los 30 m de la
 * mantis; a ×100 quedan entre 13 y 36 m, a la talla de los maestros). Sus caminos son nuestros; sus maneras, reales
 * (Pietsch 2009; Seibel et al. 1997; Wikipedia, Bathynomus giganteus). Puro y determinista: la hora y la esfera.
 */
export interface EspecieAbisal {
  readonly especie: string;
  readonly n: number;
  /** Cuántas veces su tamaño real. */
  readonly escala: number;
  /** Nada (a media agua) o anda (por el fondo de la esfera). */
  readonly modo: "nada" | "flota" | "fondo";
  /** Su velocidad (m/s, gigante). */
  readonly vel: number;
}
export const FAUNA_ABISAL_S2: readonly EspecieAbisal[] = [
  { especie: "calamar-vampiro", n: 3, escala: 100, modo: "nada", vel: 4 },
  { especie: "rape-abisal", n: 2, escala: 100, modo: "flota", vel: 1.5 },
  { especie: "isopodo-gigante", n: 3, escala: 100, modo: "fondo", vel: 2 },
];
export const escalaAbisal = (especie: string): number => FAUNA_ABISAL_S2.find((f) => f.especie === especie)?.escala ?? 1;

export interface Nadador {
  readonly id: string;
  readonly especie: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly gesto: GestoId;
  /** Segundos de su gesto (para su ciclo). */
  readonly tt: number;
}

export interface Esfera {
  readonly c: { readonly x: number; readonly y: number; readonly z: number };
  readonly r: number;
}

const h01 = (s: string, k: number): number => {
  let h = 2166136261 ^ k;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10007) / 10007;
};

/** Dónde está cada uno a los `t` s del reloj, en la esfera de agua `E`. */
export function faunaAbisalEn(t: number, E: Esfera): Nadador[] {
  const out: Nadador[] = [];
  for (const f of FAUNA_ABISAL_S2)
    for (let i = 0; i < f.n; i++) {
      const id = `${f.especie}:${i}`;
      const dir = h01(id, 1) < 0.5 ? -1 : 1;
      const a0 = 2 * Math.PI * h01(id, 2);
      if (f.modo === "fondo") {
        // Por el fondo: un círculo alrededor del punto más bajo, pegado a la pared de la esfera.
        const rho = E.r * (0.25 + 0.4 * h01(id, 3));
        const w = (dir * f.vel) / rho;
        const a = a0 + w * t;
        const x = E.c.x + Math.sin(a) * rho;
        const z = E.c.z + Math.cos(a) * rho;
        const y = E.c.y - Math.sqrt(E.r * E.r - rho * rho) * 0.97;
        out.push({ id, especie: f.especie, x, y, z, yaw: Math.atan2(dir * Math.cos(a), -dir * Math.sin(a)), gesto: "andar", tt: t });
        continue;
      }
      // A media agua: un círculo que sube y baja despacio; el rape, casi quieto (flota y a ratos nada).
      const rho = E.r * (0.3 + 0.35 * h01(id, 3));
      const y0 = E.c.y + E.r * (h01(id, 4) - 0.6) * 0.6;
      const nada = f.modo === "nada" || Math.sin(t / 40 + 6 * h01(id, 5)) > 0.6;
      const v = nada ? f.vel : f.vel * 0.3;
      const a = a0 + (dir * v * t) / rho;
      const y = y0 + Math.sin(t / 30 + a0) * E.r * 0.05;
      out.push({ id, especie: f.especie, x: E.c.x + Math.sin(a) * rho, y, z: E.c.z + Math.cos(a) * rho, yaw: Math.atan2(dir * Math.cos(a), -dir * Math.sin(a)), gesto: nada ? "nadar" : "calma", tt: t });
    }
  return out;
}
