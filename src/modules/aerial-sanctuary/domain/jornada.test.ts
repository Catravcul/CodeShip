import { describe, expect, it } from "vitest";
import { BLOQUES_JORNADA, estadoBloque, puestosDeTurno } from "./jornada";
import { dayPart, taskBlock } from "./roster";

describe("la jornada de Doménica (T70)", () => {
  it("sus bloques siguen el día de todos (roster.dayPart) y no dejan huecos de 8 a 24", () => {
    let h = 8;
    for (const b of BLOQUES_JORNADA) {
      expect(b.desde).toBe(h);
      h = b.hasta;
      if (b.que === "tareas") expect(taskBlock(b.desde + 0.5)).toBe(b.turno);
      if (b.que === "entrenamiento" || b.que === "comida") expect(dayPart(b.desde + 0.5)).toBe(b.que);
    }
    expect(h).toBe(24);
  });
  it("los puestos de un turno salen una vez y en orden", () => {
    expect(puestosDeTurno([{ shift: { manana: 4, mediodia: 2 } }, { shift: { manana: 1 } }, { shift: { manana: 4 } }, { shift: {} }], "manana")).toEqual([1, 4]);
  });
  it("cada bloque está hecho, en curso o por venir según la hora", () => {
    const comida = BLOQUES_JORNADA.find((b) => b.que === "comida")!;
    expect([estadoBloque(comida, 10), estadoBloque(comida, 11.5), estadoBloque(comida, 13)]).toEqual(["next", "now", "done"]);
  });
});
