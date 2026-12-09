import { describe, expect, it } from "vitest";
import { buildLayout } from "../data/layout";
import { MAESTROS, TALLA_PUESTO } from "../data/maestros";
import { AULA, AULA_REGLAS, libreEnPiso, sitiosEnAula } from "./sitio-aula";

const L = buildLayout(1);
const ids = MAESTROS.map((m) => m.id);
const S = sitiosEnAula(L, ids);

describe("el piso de clase de los maestros: el aula de la cima de Ciencias (D34, T43)", () => {
  it("el piso de clase existe: el aula del campus, en la cima de Ciencias, nacida del muro", () => {
    const a = L.areas.find((q) => q.id === AULA.area)!;
    expect(a).toBeDefined();
    expect(L.machines.some((m) => m.area === AULA.area && m.id === "aulas-clase")).toBe(true);
    const f = L.areas.find((q) => q.id === AULA.floor)!;
    expect(Math.abs(a.centre.x - f.centre.x)).toBeLessThan(f.half.x);
    expect(Math.abs(a.centre.z - f.centre.z)).toBeLessThan(f.half.z);
  });

  it("un sitio para cada uno de los 17, a talla humana, separados, en el suelo del aula y libres de los muebles", () => {
    expect(S.size).toBe(MAESTROS.length);
    const a = L.areas.find((q) => q.id === AULA.area)!;
    const all = [...S.values()];
    for (const s of all) {
      expect(s.talla).toBe(TALLA_PUESTO);
      expect(s.fuera).toBe(false);
      expect(Math.hypot(s.spot.x - a.centre.x, s.spot.z - a.centre.z)).toBeLessThanOrEqual(AULA_REGLAS.radio);
      expect(L.world.floors.some((f) => Math.abs(f.y - s.spot.y) < 0.3 && s.spot.x > f.x0 && s.spot.x < f.x1 && s.spot.z > f.z0 && s.spot.z < f.z1)).toBe(true);
      expect(libreEnPiso(L, s.spot, s.spot)).toBe(true);
    }
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) expect(Math.hypot(all[i]!.spot.x - all[j]!.spot.x, all[i]!.spot.z - all[j]!.spot.z)).toBeGreaterThanOrEqual(AULA_REGLAS.entre - 1e-6);
  });

  it("entra volando encogido desde fuera del piso y anda por los caminos del piso hasta su sitio sin atravesar nada", () => {
    const f = L.areas.find((q) => q.id === AULA.floor)!;
    for (const [id, s] of S) {
      const e = s.entrada;
      const fuera = Math.abs(e.x - f.centre.x) > f.half.x || Math.abs(e.z - f.centre.z) > f.half.z;
      expect(fuera, id).toBe(true);
      const pts = [e, ...(s.via ?? []), s.spot];
      for (let i = 1; i < pts.length; i++) expect(libreEnPiso(L, pts[i - 1]!, pts[i]!), `${id}: tramo ${i}`).toBe(true);
    }
  });

  it("sin aula (otro trazado), ningún sitio", () => {
    expect(sitiosEnAula({ ...L, areas: L.areas.filter((a) => a.id !== AULA.area) }, ids).size).toBe(0);
  });
});
