import { describe, expect, it } from "vitest";
import { AREAS_NAVE, AREAS_ROTACION, COMEDOR_NAVE, type AreaRotacion } from "../data/areas-nave";
import { MAESTROS } from "../data/maestros";
import { TRAINERS } from "../data/trainers";
import { whereAt } from "../domain/roster";
import { tramoAbeja } from "../domain/abeja-miembro";
import { lugarDeMaestro } from "./maestros";
import { ABEJAS_EN_ROTACION, areaDe, entrenadoraDelDia, idAbeja } from "./rotacion";

/**
 * D45 (Berón 2026-12-10: «de modo que nunca se llenarían»): con la jornada de cada uno (los maestros, las entrenadoras de
 * la isla y las abejas), en ninguna hora de ningún día un área pasa de su aforo, ni el comedor del suyo.
 */
const ISLA = TRAINERS.filter((t) => t.base === "entrenamiento");

function ocupacion(h: number, d: number, elementales: boolean): Map<AreaRotacion | "comedor", number> {
  const n = new Map<AreaRotacion | "comedor", number>();
  const suma = (k: AreaRotacion | "comedor") => n.set(k, (n.get(k) ?? 0) + 1);
  for (const m of MAESTROS) {
    const l = lugarDeMaestro(m.id, h, d, { fuera: true, elementales });
    if (l.en === "area") suma(l.area);
    if (l.en === "comedor") suma("comedor");
  }
  for (const t of ISLA) {
    const w = whereAt(entrenadoraDelDia(t.id, d)!.shift, h, (hh) => areaDe(t.id, hh, d));
    if (w.kind === "area") suma(w.area as AreaRotacion);
    // Comiendo y libres, en el restaurante del campus.
    if (w.kind === "cruce") suma("comedor");
  }
  for (let a = 1; a <= ABEJAS_EN_ROTACION; a++) if (tramoAbeja(h).que === "clase") suma(areaDe(idAbeja(a), h, d)!);
  return n;
}

describe("D45: el aforo de las áreas nunca se supera", () => {
  it("en ninguna hora (cada cuarto de hora) de ningún día (dos vueltas de los 17 turnos) un área ni el comedor pasan de su aforo", () => {
    let maxArea = 0;
    for (let d = 0; d < 34; d++)
      for (let h = 0; h < 24; h += 0.25)
        for (const elementales of [false, true])
          for (const [k, v] of ocupacion(h, d, elementales)) {
            const aforo = k === "comedor" ? COMEDOR_NAVE.aforo : AREAS_NAVE[k].aforo;
            expect(v, `${k} el día ${d} a las ${h}`).toBeLessThanOrEqual(aforo);
            if (k !== "comedor") maxArea = Math.max(maxArea, v);
          }
    // Y nunca todos en la misma (D148: repartidos por su aforo): como mucho la mitad.
    expect(maxArea).toBeLessThanOrEqual(Math.ceil((MAESTROS.length + ISLA.length + ABEJAS_EN_ROTACION) / 2));
  });

  it("lo que antes llenaba el aula (la clase de las 16, todos a la vez) ya va repartido: en el aula, menos de la mitad", () => {
    for (let d = 0; d < 8; d++) {
      const n = ocupacion(16.5, d, false);
      expect(n.get("aula") ?? 0).toBeLessThan((MAESTROS.length + ISLA.length + ABEJAS_EN_ROTACION) / 2);
      expect([...n.keys()].filter((k) => k !== "comedor").length).toBeGreaterThanOrEqual(3);
    }
  });

  it("a las horas de entrenar de la gente (8 y 14) nadie va a la vez a la sala de yoga más de lo que da (8 esterillas y la tarima)", () => {
    for (let d = 0; d < 17; d++) for (const h of [8.5, 14.5]) expect(ocupacion(h, d, false).get("yoga") ?? 0).toBeLessThanOrEqual(9);
  });
});
