import { describe, expect, it } from "vitest";
import { desalojarS3, desalojadoDe, hayDesalojoS3, ABEJAS_EN_ROTACION, COMENSALES, INTEGRANTES_NAVE, JORNADA_S3, areaDe, asientoDe, companerosEnArea, huecoDe, idAbeja } from "./rotacion";
import { AREAS_NAVE, AREAS_ROTACION, COMEDOR_NAVE, type AreaRotacion } from "../data/areas-nave";
import { diaDelReloj, encargadosDelDia, entrenadorasDelDia, rotar } from "./rotacion";
import { ENCARGADOS } from "../data/encargados";
import { TRAINERS } from "../data/trainers";
import { MAESTROS } from "../data/maestros";
import { POSTS } from "./initiation";
import { START_HOUR, boardHour, trainerFor } from "../domain/roster";

describe("los puestos rotan (D1, Berón 2026-12-08: «los puestos rotan en la jornada normal»)", () => {
  it("el día del reloj cambia a medianoche (una partida empieza a las 9:00 del día 0)", () => {
    expect(diaDelReloj(0)).toBe(0);
    expect(boardHour(14 / 24)).toBeCloseTo(23, 6);
    expect(diaDelReloj(14 / 24)).toBe(0);
    expect(diaDelReloj(15.01 / 24)).toBe(1);
    expect(diaDelReloj((24 - START_HOUR) / 24 + 3)).toBe(4);
  });

  it("el día 0 es el reparto de siempre (T21); cada día cada quien toma el turno del siguiente de su grupo", () => {
    const gente = [
      { id: "a", g: "x", shift: { manana: 1 } },
      { id: "b", g: "x", shift: { mediodia: 2 } },
      { id: "c", g: "y", shift: { manana: 3 } },
      { id: "d", g: "x", shift: { manana: 4, mediodia: 4 } },
      { id: "e", g: "y", shift: { mediodia: 5 } },
    ];
    expect(rotar(gente, 0, (p) => p.g)).toEqual(gente);
    const d1 = rotar(gente, 1, (p) => p.g);
    expect(d1.map((p) => p.id)).toEqual(["a", "b", "c", "d", "e"]);
    expect(d1.find((p) => p.id === "a")!.shift).toEqual({ mediodia: 2 });
    expect(d1.find((p) => p.id === "d")!.shift).toEqual({ manana: 1 });
    // Los del otro grupo rotan entre ellos.
    expect(d1.find((p) => p.id === "c")!.shift).toEqual({ mediodia: 5 });
    // Vuelve al de siempre cuando todos los grupos dan la vuelta (3 y 2: cada 6 días).
    expect(rotar(gente, 6, (p) => p.g)).toEqual(gente);
    expect(rotar(gente, -1, (p) => p.g)).toEqual(rotar(gente, 5, (p) => p.g));
  });

  it("los insectos rotan entre los 17 (vuelan a cualquier puesto, también al glaciar); su duelo va con el turno", () => {
    const hoy = encargadosDelDia(1);
    expect(hoy.map((e) => e.id)).toEqual(ENCARGADOS.map((e) => e.id));
    expect(hoy[0]!.shift).toEqual(ENCARGADOS[1]!.shift);
    expect(hoy[0]!.duelo).toBe(ENCARGADOS[1]!.duelo);
    expect(hoy[0]!.hechizo).toBe(ENCARGADOS[0]!.hechizo);
    // En 17 días cada insecto lleva cada turno una vez.
    for (const e of ENCARGADOS) {
      const turnos = new Set(Array.from({ length: ENCARGADOS.length }, (_, d) => JSON.stringify(encargadosDelDia(d).find((x) => x.id === e.id)!.shift)));
      expect(turnos.size, e.id).toBe(new Set(ENCARGADOS.map((x) => JSON.stringify(x.shift))).size);
    }
  });

  it("las entrenadoras rotan entre las de su base (la isla o el campamento del glaciar): todas son iguales, no ayudantes", () => {
    for (let d = 0; d < 12; d++) {
      const hoy = entrenadorasDelDia(d);
      for (const t of hoy) {
        const sus = TRAINERS.filter((x) => x.base === t.base).map((x) => JSON.stringify(x.shift));
        expect(sus, `${t.id} día ${d}`).toContain(JSON.stringify(t.shift));
      }
    }
    expect(entrenadorasDelDia(1).find((t) => t.id === "karen")!.shift).toEqual(TRAINERS.find((t) => t.id === "julian")!.shift);
  });

  it("cada día, cada puesto con una entrenadora de turno tiene también un insecto, y al revés", () => {
    for (let d = 0; d < 20; d++)
      for (const p of POSTS)
        for (let h = 0; h < 24; h += 0.5) expect(!!trainerFor(encargadosDelDia(d), p.n, h), `día ${d} puesto ${p.n} ${h} h`).toBe(!!trainerFor(entrenadorasDelDia(d), p.n, h));
  });
});

describe("D45 → D148: la jornada diaria aleatoria reparte y mezcla a los integrantes por las áreas", () => {
  it("en el reparto del 3 están los 17 maestros, las entrenadoras de la isla y hasta 4 abejas; los del glaciar no", () => {
    const isla = TRAINERS.filter((t) => t.base === "entrenamiento");
    expect(INTEGRANTES_NAVE.length).toBe(17 + isla.length + ABEJAS_EN_ROTACION);
    expect(new Set(INTEGRANTES_NAVE).size).toBe(INTEGRANTES_NAVE.length);
    expect(JORNADA_S3.miembros.map((m) => m.id)).toEqual([...INTEGRANTES_NAVE]);
    // Los del glaciar entrenan en su campamento: no entran.
    for (const t of TRAINERS.filter((q) => q.base === "glaciar")) expect(areaDe(t.id, 8, 0)).toBeUndefined();
    // D1, todos iguales: a una misma hora hay maestros y personas en varias áreas.
    const en = (h: number) => AREAS_ROTACION.filter((a) => INTEGRANTES_NAVE.some((id) => MAESTROS.some((m) => m.id === id) && areaDe(id, h, 0) === a));
    expect(en(8).length).toBe(4);
  });
  it("en cada hora de cada día ningún área pasa de su aforo, y cada uno con su hueco, sin repetir", () => {
    for (let d = 0; d < 40; d++)
      for (let h = 0; h < 24; h += 0.5) {
        const por = new Map<string, number[]>();
        for (const id of INTEGRANTES_NAVE) {
          const a = areaDe(id, h, d);
          if (!a) continue;
          (por.get(a) ?? por.set(a, []).get(a)!).push(huecoDe(id, h, d)!);
        }
        for (const [a, hs] of por) {
          expect(hs.length, `${a} ${d}/${h}`).toBeLessThanOrEqual(AREAS_NAVE[a as AreaRotacion].aforo);
          expect(new Set(hs).size).toBe(hs.length);
        }
      }
  });
  it("cambia cada hora y cada día (al azar, determinista): en cuatro horas seguidas cada uno pasa por al menos tres áreas (o dos, con un turno en medio)", () => {
    for (const id of INTEGRANTES_NAVE) expect(new Set([7, 8, 9, 10].map((h) => areaDe(id, h, 0)).filter(Boolean)).size, id).toBeGreaterThanOrEqual([7, 8, 9, 10].every((h) => areaDe(id, h, 0)) ? 3 : 2);
    const id = INTEGRANTES_NAVE[0]!;
    expect([1, 2, 3].some((d) => companerosEnArea(id, 8, d).join() !== companerosEnArea(id, 8, 0).join())).toBe(true);
    expect(areaDe(id, 8.9, 0)).toBe(areaDe(id, 8, 0));
    expect(areaDe("nadie", 8, 0)).toBeUndefined();
  });
  it("D1: quien tiene turno en su puesto no entra en el reparto en ese bloque", () => {
    for (let d = 0; d < 17; d++)
      for (const e of encargadosDelDia(d)) if (e.shift.manana !== undefined) expect(areaDe(e.id, 9.5, d), `${e.id} ${d}`).toBeUndefined();
  });
  it("todos los que comen en la nave caben en el comedor a la vez (para 30), cada uno en su sitio", () => {
    expect(COMENSALES.length).toBeLessThanOrEqual(COMEDOR_NAVE.aforo);
    expect(new Set(COMENSALES.map(asientoDe)).size).toBe(COMENSALES.length);
    expect(asientoDe(idAbeja(1))).toBeUndefined();
  });
});

describe("el desalojo del 3 al lanzar (T121, D158), con la jornada compartida", () => {
  it("con el reino dentro de la distancia, todos los integrantes van al refugio, cada uno a su sitio; al acabar, vuelven", () => {
    const antes = INTEGRANTES_NAVE.map((id) => areaDe(id, 9, 3));
    desalojarS3(() => true);
    try {
      expect(hayDesalojoS3()).toBe(true);
      for (const h of [7, 9, 13, 20]) {
        const sitios = INTEGRANTES_NAVE.map((id) => desalojadoDe(id, h, 3));
        expect(sitios.every((s) => s !== undefined)).toBe(true);
        expect(new Set(sitios).size).toBe(sitios.length);
        expect(INTEGRANTES_NAVE.every((id) => areaDe(id, h, 3) === undefined)).toBe(true);
      }
    } finally {
      desalojarS3();
    }
    expect(INTEGRANTES_NAVE.map((id) => areaDe(id, 9, 3))).toEqual(antes);
    expect(desalojadoDe(INTEGRANTES_NAVE[0]!, 9, 3)).toBeUndefined();
  });
});
