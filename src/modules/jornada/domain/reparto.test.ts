import { describe, expect, it } from "vitest";
import { companerosDe, conDesalojo, jornadaDelDia, partesIguales, plazaDe, type ModeloJornada } from "./reparto";

const AREAS = [
  { id: "yoga", aforo: 9 },
  { id: "gimnasio", aforo: 30 },
  { id: "calistenia", aforo: 20 },
  { id: "aula", aforo: 25 },
];
const gente = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `m${i}` }));
const M: ModeloJornada = { semilla: "prueba", bloques: [7, 8, 9, 10, 12, 13], areas: AREAS, miembros: gente(15) };

describe("el reparto de la jornada (D148)", () => {
  it("es determinista por semilla, día y miembro", () => {
    expect([...jornadaDelDia(M, 3).get(8)!]).toEqual([...jornadaDelDia(M, 3).get(8)!]);
    expect(plazaDe(M, "m4", 8, 3)).toEqual(jornadaDelDia(M, 3).get(8)!.get("m4"));
    const otro = { ...M, semilla: "otra" };
    const dif = M.miembros.some((m) => plazaDe(M, m.id, 8, 3)!.area !== plazaDe(otro, m.id, 8, 3)!.area);
    expect(dif).toBe(true);
  });

  it("cada miembro, en cada bloque, en un sitio y solo uno; nadie pasa del aforo, los huecos no se repiten", () => {
    for (let d = 0; d < 40; d++)
      for (const b of M.bloques) {
        const r = jornadaDelDia(M, d).get(b)!;
        expect(r.size).toBe(M.miembros.length);
        for (const a of AREAS) {
          const en = [...r.values()].filter((p) => p.area === a.id);
          expect(en.length).toBeLessThanOrEqual(a.aforo);
          expect(new Set(en.map((p) => p.hueco)).size).toBe(en.length);
          for (const p of en) expect(p.hueco).toBeLessThan(a.aforo);
        }
      }
  });

  it("las áreas se llenan repartidas: ninguna vacía y ninguna con más de la mitad", () => {
    for (let d = 0; d < 40; d++)
      for (const b of M.bloques) {
        const r = [...jornadaDelDia(M, d).get(b)!.values()];
        for (const a of AREAS) {
          const n = r.filter((p) => p.area === a.id).length;
          expect(n, `${d} ${b} ${a.id}`).toBeGreaterThan(0);
          expect(n).toBeLessThanOrEqual(Math.ceil(M.miembros.length / 2));
        }
      }
  });

  it("T120: las partes iguales: a todas lo mismo y lo que no cabe en una pequeña, a las demás", () => {
    expect(partesIguales([9, 30, 20, 25], 15)).toEqual([3.75, 3.75, 3.75, 3.75]);
    expect(partesIguales([2, 30, 20], 30)).toEqual([2, 14, 14]);
    expect(partesIguales([2, 3], 10)).toEqual([2, 3]);
  });

  it("T120: equilibradas: ningún área pasa de su parte igual más uno (la calistenia ya no se llena a las 9)", () => {
    for (let d = 0; d < 40; d++)
      for (const b of M.bloques) {
        const r = [...jornadaDelDia(M, d).get(b)!.values()];
        for (const a of AREAS) expect(r.filter((p) => p.area === a.id).length, `${d} ${b} ${a.id}`).toBeLessThanOrEqual(Math.ceil(M.miembros.length / AREAS.length) + 1);
      }
  });

  it("mezcla a los compañeros: cambian de un día a otro y nadie va siempre con los mismos", () => {
    for (const m of M.miembros) {
      const hoy = companerosDe(M, m.id, 8, 0);
      const cambia = [1, 2, 3].some((d) => companerosDe(M, m.id, 8, d).join() !== hoy.join());
      expect(cambia, m.id).toBe(true);
    }
    // Ninguna pareja va junta en todos los bloques de 10 días.
    for (const a of M.miembros)
      for (const b of M.miembros) {
        if (a.id >= b.id) continue;
        let juntos = 0;
        let total = 0;
        for (let d = 0; d < 10; d++) for (const h of M.bloques) {
          total++;
          if (plazaDe(M, a.id, h, d)!.area === plazaDe(M, b.id, h, d)!.area) juntos++;
        }
        expect(juntos, `${a.id}-${b.id}`).toBeLessThan(total * 0.6);
      }
  });

  it("varía lo que hace en el día: no repite área mientras le quede otra", () => {
    for (let d = 0; d < 20; d++)
      for (const m of M.miembros) {
        const as = M.bloques.slice(0, 4).map((h) => plazaDe(M, m.id, h, d)!.area);
        expect(new Set(as).size, `${m.id} ${d} ${as}`).toBeGreaterThanOrEqual(3);
      }
  });

  it("respeta lo fijo y lo que cada uno puede hacer", () => {
    const m: ModeloJornada = {
      ...M,
      areas: [...AREAS, { id: "planta", aforo: 2, soloFijo: true }],
      miembros: [...gente(10), { id: "irosene", fijo: () => "planta" }, { id: "pez", puede: ["aula", "yoga"] }, { id: "mosca", fijo: (b) => (b === 9 ? "puesto-3" : undefined) }],
    };
    for (let d = 0; d < 20; d++) {
      expect(plazaDe(m, "irosene", 8, d)).toMatchObject({ area: "planta", fijo: true });
      expect(["aula", "yoga"]).toContain(plazaDe(m, "pez", 8, d)!.area);
      expect(plazaDe(m, "mosca", 9, d)).toMatchObject({ area: "puesto-3", fijo: true });
      expect(plazaDe(m, "mosca", 10, d)!.fijo).toBeFalsy();
      // Nadie más entra en un área que es solo de lo fijo (la planta).
      for (const p of jornadaDelDia(m, d).get(8)!.values()) if (p.area === "planta") expect(p.fijo).toBe(true);
    }
  });

  it("fuera de sus bloques no reparte, y un desconocido no tiene plaza", () => {
    expect(plazaDe(M, "m1", 3, 0)).toBeUndefined();
    expect(plazaDe(M, "nadie", 8, 0)).toBeUndefined();
  });
});

describe("el desalojo (T121, D158: la regla de distancia al lanzar)", () => {
  const conPuesto: ModeloJornada = { ...M, miembros: [...gente(15), { id: "fijo", fijo: () => "puesto-cerca" }, { id: "lejos", fijo: () => "puesto-lejos" }] };
  it("con todo cerrado, todos al refugio (también lo fijo y un miembro nuevo); al acabar, a su sitio de siempre", () => {
    const nuevo: ModeloJornada = { ...conPuesto, miembros: [...conPuesto.miembros, { id: "nuevo" }] };
    const D = conDesalojo(nuevo, { refugio: "refugio", cierra: (a) => a !== "puesto-lejos" });
    for (const b of D.bloques) {
      const r = jornadaDelDia(D, 2).get(b)!;
      expect(r.size).toBe(nuevo.miembros.length);
      for (const [id, p] of r) expect(p.area, id).toBe(id === "lejos" ? "puesto-lejos" : "refugio");
    }
    expect(plazaDe(nuevo, "fijo", 8, 2)!.area).toBe("puesto-cerca");
    expect(AREAS.map((a) => a.id)).toContain(plazaDe(nuevo, "m3", 8, 2)!.area);
  });

  it("con parte cerrado, quien iba a lo abierto sigue repartido allí, y nadie va a lo cerrado", () => {
    const D = conDesalojo(conPuesto, { refugio: "refugio", cierra: (a) => a === "yoga" || a === "puesto-cerca" });
    for (let d = 0; d < 10; d++)
      for (const b of D.bloques) {
        const r = jornadaDelDia(D, d).get(b)!;
        expect([...r.values()].some((p) => p.area === "yoga" || p.area === "puesto-cerca")).toBe(false);
        expect(r.get("fijo")!.area).toBe("refugio");
        expect(["gimnasio", "calistenia", "aula"]).toContain(r.get("m0")!.area);
      }
  });
});

