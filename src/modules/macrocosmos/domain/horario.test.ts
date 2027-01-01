import { describe, expect, it } from "vitest";
import { HORARIO } from "../data/horario";
import { descansado, diceHoras, horasNuevas, mitadCansada, pasaHoras, reparte, turnoDe, turnoTras } from "./horario";

const H = HORARIO.horaS;
describe("las horas de la jornada (Berón 2027-01-01)", () => {
  it("no se descansa hasta cumplir las horas acordadas; descansadas las suyas, los dos contadores empiezan de cero", () => {
    const h = horasNuevas();
    const visto: string[] = [];
    for (let i = 0; i < HORARIO.diaH; i++) visto.push(turnoDe(h)), pasaHoras(h, H, true);
    const veces = (t: string) => visto.filter((x) => x === t).length;
    expect([veces("trabajo"), veces("estudio"), veces("libre")]).toEqual([HORARIO.trabajoH, HORARIO.estudioH, HORARIO.libreH]);
    expect(HORARIO.trabajoH + HORARIO.estudioH + HORARIO.libreH).toBe(HORARIO.diaH);
    expect(h).toEqual(horasNuevas());
  });
  it("en su tiempo libre, lo que pasa a las órdenes de alguien no es descanso", () => {
    const h = horasNuevas(14, 3);
    pasaHoras(h, 2 * H, false);
    expect(h.libre).toBe(3);
  });
  it("dos turnos cubren el día entero", () => {
    expect(HORARIO.trabajoH * HORARIO.turnos).toBeGreaterThanOrEqual(HORARIO.diaH);
    const de = Array.from({ length: 12 }, (_, i) => reparte(i) * HORARIO.diaH).sort((x, y) => x - y);
    for (let i = 1; i < de.length; i++) expect(de[i]! - de[i - 1]!).toBeLessThan(5);
  });
  it("tras un ataque descansa primero la mitad que lleva más sin descansar, de cada edificio la suya, y luego la otra", () => {
    const u = (id: number, despierto: number, grupo?: number) => ({ id, horas: { ...horasNuevas(), despierto }, ...(grupo ? { grupo } : {}) });
    const primero = mitadCansada([u(1, 5), u(2, 20), u(3, 40, 9), u(4, 30, 9), u(5, 1), u(6, 8)]);
    expect([...primero].sort()).toEqual([2, 3, 6]);
    const d = { desde: 100, primero };
    const dia = HORARIO.diaH * H;
    expect([turnoTras(d, 2, 101), turnoTras(d, 1, 101)]).toEqual(["libre", "trabajo"]);
    expect([turnoTras(d, 2, 101 + dia), turnoTras(d, 1, 101 + dia)]).toEqual(["trabajo", "libre"]);
    expect(turnoTras(d, 2, 101 + 2 * dia)).toBeUndefined();
    expect(descansado(d, 100 + dia / 2)).toBeCloseTo(HORARIO.libreH / 2);
  });
  it("lo dice en horas", () => {
    expect(diceHoras(horasNuevas(5.6), "trabajo", false)).toBe("Jornada 5 de 14 h");
    expect(diceHoras(horasNuevas(14, 3.2), "libre", false)).toBe("Libre 3 de 10 h");
  });
});
