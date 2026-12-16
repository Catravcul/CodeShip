import { hash01 } from "@modules/fauna/domain/roam";
import { CASAS_HADAL, FIJOS_HADAL, LIBRES_FONDO, type CasaHadal } from "../data/fondo-hadal";
import { alturaFosa, tipoTerreno } from "../domain/terreno-fosa";

/**
 * K10 (Berón 2026-12-16: «más riqueza de flora y fauna de lo normal»; data/fondo-hadal.ts `CASAS_HADAL`, `FIJOS_HADAL`):
 * dónde vive cada animal del fondo de la fosa. Los que se mueven, repartidos por sus casas (los sitios del Mapa y la
 * compuerta, por donde sale ella); el bosque fijo, cada uno sobre su suelo (las esponjas, los lirios y las plumas de mar
 * en el sedimento de la llanura; los corales en la roca). Puro y siempre igual (la escena y las pruebas ven lo mismo).
 */

/** El orden de las casas (para sembrar distinto en cada una). */
const ORDEN_CASAS = Object.keys(CASAS_HADAL) as CasaHadal[];

const libre = (x: number, z: number, margen = 0): boolean => LIBRES_FONDO.every((l) => Math.hypot(x - l.x, z - l.z) >= l.r + margen);

/** Un punto de la casa `c` para el `i`-ésimo (sembrado), fuera de lo que se deja libre. */
export function puntoEnCasa(c: CasaHadal, s: number): { x: number; z: number } {
  const k = CASAS_HADAL[c];
  for (let t = 0; t < 40; t++) {
    const a = 2 * Math.PI * hash01(s + t * 7919, 3);
    const rho = k.r * Math.sqrt(hash01(s + t * 7919, 6));
    const x = k.x + Math.sin(a) * rho;
    const z = k.z + Math.cos(a) * rho;
    if (libre(x, z, 0.5)) return { x, z };
  }
  return { x: k.x + k.r, z: k.z };
}

export interface FijoColocado {
  readonly id: string;
  readonly casa: CasaHadal;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  /** Su talla (0,7–1,15 del adulto: no todos iguales). */
  readonly talla: number;
}

/** El bosque fijo del fondo: cada especie, cuantos dice `FIJOS_HADAL[].n` en cada casa, sobre su suelo. */
export function colocarFijosHadal(): FijoColocado[] {
  const out: FijoColocado[] = [];
  FIJOS_HADAL.forEach((f, fi) => {
    for (const [casa, n] of Object.entries(f.n) as [CasaHadal, number][]) {
      const k = CASAS_HADAL[casa];
      // Las chimeneas y el volcán son roca (y alrededor, sedimento): ahí vale cualquier suelo.
      const cualquiera = casa === "chimeneas" || casa === "volcan";
      let puestos = 0;
      for (let i = 0; puestos < n && i < 4000; i++) {
        const s = fi * 100003 + i * 31 + ORDEN_CASAS.indexOf(casa) * 7907;
        const a = 2 * Math.PI * hash01(s, 11);
        const rho = k.r * Math.sqrt(hash01(s, 12));
        const x = k.x + Math.sin(a) * rho;
        const z = k.z + Math.cos(a) * rho;
        if (!libre(x, z, 0.5)) continue;
        const t = tipoTerreno(x, z);
        if (f.suelo === "sedimento" && t !== "llanura") continue;
        if (f.suelo === "roca" && !cualquiera && t === "llanura") continue;
        out.push({ id: f.id, casa, x, y: alturaFosa(x, z), z, yaw: 2 * Math.PI * hash01(s, 13), talla: 0.7 + 0.45 * hash01(s, 14) });
        puestos++;
      }
    }
  });
  return out;
}
