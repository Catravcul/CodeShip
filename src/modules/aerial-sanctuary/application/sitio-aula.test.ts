import { describe, expect, it } from "vitest";
import { buildLayout } from "../data/layout";
import { MAESTROS, TALLA_PUESTO } from "../data/maestros";
import { AULA, AULA_REGLAS, asientosEnComedor, huecosEnArea, libreEnPiso, sitioEnArea, sitioEnComedor, sitiosEnAula } from "./sitio-aula";
import { AREAS_NAVE, AREAS_ROTACION, COMEDOR_NAVE } from "../data/areas-nave";
import { COMENSALES, INTEGRANTES_NAVE, grupoDe, idAbeja } from "./rotacion";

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

describe("D45, D46: los huecos de las áreas de la rotación y del comedor, en los pisos humanos de la nave", () => {
  for (const k of [1, 1.5]) {
    const LK = k === 1 ? L : buildLayout(k);
    const todas = [...AREAS_ROTACION.map((a) => [a, AREAS_NAVE[a], huecosEnArea(LK, a)] as const), ["comedor", COMEDOR_NAVE, asientosEnComedor(LK)] as const];
    it(`a escala ${k}: cada área da tantos huecos como su aforo (y al menos el mayor grupo de la rotación), en su piso, libres, separados y a los que se llega sin atravesar nada`, () => {
      const grupo = Math.max(...[0, 1, 2, 3].map((g) => INTEGRANTES_NAVE.filter((id) => grupoDe(id) === g).length));
      for (const [a, def, H] of todas) {
        expect(H.length, a).toBe(def.aforo);
        expect(H.length, a).toBeGreaterThanOrEqual(a === "comedor" ? COMENSALES.length : grupo);
        const piso = LK.areas.find((q) => q.id === def.piso)!;
        for (const s of H) {
          expect(s.talla, a).toBe(TALLA_PUESTO);
          expect(Math.abs(s.spot.x - piso.centre.x), a).toBeLessThanOrEqual(piso.half.x + 1);
          expect(Math.abs(s.spot.z - piso.centre.z), a).toBeLessThanOrEqual(piso.half.z + 1);
          expect(LK.world.floors.some((f) => Math.abs(f.y - s.spot.y) < 0.3 && s.spot.x > f.x0 && s.spot.x < f.x1 && s.spot.z > f.z0 && s.spot.z < f.z1), a).toBe(true);
          expect(libreEnPiso(LK, s.spot, s.spot), a).toBe(true);
          const pts = [...(s.via ?? []), s.spot];
          for (let i = 1; i < pts.length; i++) expect(libreEnPiso(LK, pts[i - 1]!, pts[i]!), `${a}: tramo ${i}`).toBe(true);
        }
        for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) expect(Math.hypot(H[i]!.spot.x - H[j]!.spot.x, H[i]!.spot.z - H[j]!.spot.z), a).toBeGreaterThanOrEqual(AULA_REGLAS.entre - 1e-6);
      }
    });
  }
  it("en la sala de yoga cada uno en su esterilla y quien guía en la tarima (8 + 1, lo real)", () => {
    const H = huecosEnArea(L, "yoga");
    const muebles = L.hollow.s1.instances.filter((i) => i.area === AREAS_NAVE.yoga.piso && /yoga-(esterilla|tarima-occidental)/.test(i.model));
    expect(muebles.length).toBe(9);
    for (const s of H) expect(muebles.some((m) => Math.hypot(m.x - s.spot.x, m.z - s.spot.z) < 1.9)).toBe(true);
  });
  it("cada integrante tiene su hueco en cada área (el de su orden en su grupo) y su asiento en el comedor; quien no está, ninguno", () => {
    for (const id of INTEGRANTES_NAVE) for (const a of AREAS_ROTACION) expect(sitioEnArea(L, id, a), `${id} ${a}`).toBeDefined();
    for (const id of COMENSALES) expect(sitioEnComedor(L, id), id).toBeDefined();
    expect(sitioEnArea(L, "nadie", "yoga")).toBeUndefined();
    expect(sitioEnArea(L, idAbeja(1), "aula", 1.5)?.talla).toBe(1.5);
  });
});
