import { describe, expect, it } from "vitest";
import { giroDe } from "@modules/nubes-abierto/data/nubes-abierto";
import { rutaAlfombra } from "@modules/nubes-abierto/domain/alfombras";
import { corners } from "@modules/nubes-abierto/domain/modelo.test-util";
import { Solidos } from "@modules/nubes-abierto/domain/solidos";
import { NODOS_TIERRA, POZAS_ISLA, SUELO_ISLA } from "../data/earth-medium";
import { altura, alturaIsla } from "../domain/terreno";
import { SUBE_TIERRA, paradasTierra } from "./alfombras";

const PARADAS = paradasTierra(altura);
/** Every way, a point each few metres, without its ends. */
const VIAS = PARADAS.flatMap((a) => PARADAS.filter((b) => b !== a).map((b) => {
  const w = rutaAlfombra(a, b, SUBE_TIERRA).slice(1);
  return { par: `${a.id} → ${b.id}`, pts: w.slice(1).flatMap((q, i) => [0, 0.25, 0.5, 0.75].map((f) => ({ x: w[i]!.x + (q.x - w[i]!.x) * f, y: w[i]!.y + (q.y - w[i]!.y) * f, z: w[i]!.z + (q.z - w[i]!.z) * f }))).filter((q) => Math.hypot(q.x - b.x, q.y - b.y, q.z - b.z) > 2) };
}));

describe("las islas de earth medio, con los modelos de las láminas", () => {
  for (const n of NODOS_TIERRA.filter((q) => q.id !== "terminal"))
    it(`${n.nombre}: su parada y su plaza, llanas y libres, y ningún vuelo la toca`, () => {
      const s = new Solidos(corners(`tierra-${n.id}`, [`tierra-${n.id}`, `tierra-${n.id}-vidrio`], "tierra"), undefined, 92);
      const mal = new Set<string>();
      const { parada, plaza } = SUELO_ISLA[n.id]!;
      const llano = (que: string, x: number, y: number, z: number): void => {
        const g = s.suelo(x, z, y + 0.1, 0.5);
        if (typeof g !== "number" || Math.abs(g - y) > (que === "plaza" ? 0.12 : 0.45)) mal.add(`${que} en ${x.toFixed(0)},${z.toFixed(0)}: ${g}`);
      };
      for (const [x, z] of [[0, 0], [3.8, 0], [-3.8, 0], [0, 3.8], [0, -3.8]] as const) llano("parada", parada.x + x, parada.y, parada.z + z);
      if (plaza) for (let k = 0; k < 24; k++) llano("plaza", plaza.x + Math.cos(k * 2.4) * (plaza.r - 0.8) * Math.sqrt(k / 24), plaza.y, plaza.z + Math.sin(k * 2.4) * (plaza.r - 0.8) * Math.sqrt(k / 24));
      // Nobody on the water; and the pool is where the model has it, with a rim she can climb.
      const poza = POZAS_ISLA[n.id];
      if (poza) {
        for (const [que, v] of [["parada", { ...parada, r: 2.5 }], ["plaza", plaza]] as const) if (v && Math.hypot((v.x - poza.x) / (poza.rx * 1.2 + v.r), (v.z - poza.z) / (poza.rz * 1.2 + v.r)) < 1) mal.add(`${que} en la poza`);
        const hoja = s.suelo(poza.x + poza.rx * 0.6, poza.z, poza.y + 0.2);
        if (typeof hoja !== "number" || Math.abs(hoja - poza.y) > 0.16) mal.add(`su agua: ${hoja}`);
        const borde = Array.from({ length: 24 }, (_, k) => s.suelo(poza.x + Math.cos(k * 0.262) * poza.rx * 1.1, poza.z + Math.sin(k * 0.262) * poza.rz * 1.1, poza.y + 1.05));
        if (borde.filter((g) => typeof g === "number" && g - poza.y <= 1.05 && g > poza.y - 0.3).length < 8) mal.add(`su borde: ${borde.join(" ")}`);
      }
      const [c, q, suelo] = [Math.cos(giroDe(n)), Math.sin(giroDe(n)), alturaIsla(n)];
      for (const v of VIAS)
        for (const w of v.pts) {
          const [a, b] = [w.x - n.x, w.z - n.z];
          if (Math.hypot(a, b) > 95) continue;
          const t = s.tramos(a * c - b * q, a * q + b * c);
          for (let k = 0; k < t.length; k += 2) if (t[k]! < w.y - suelo + 2 && t[k + 1]! > w.y - suelo - 0.5) mal.add(`${v.par}: a ${(w.y - suelo).toFixed(0)} m`);
        }
      expect([...mal]).toEqual([]);
    });
});
