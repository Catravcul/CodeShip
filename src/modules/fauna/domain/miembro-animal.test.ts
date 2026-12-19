import { describe, expect, it } from "vitest";
import { aprender, edad, etapaEn, sabeTodo, siguienteLeccion, tamanoEn, tramoEn, tramoMiembro, turnoEn, vivoEn, type MiembroAnimal, type Tramo } from "./miembro-animal";

const ETAPAS = [
  { desde: 0, label: "Cría" },
  { desde: 10, label: "Joven" },
  { desde: 30, label: "Adulta" },
];
const L = [{ id: "a" }, { id: "b" }];
const BEBE: readonly Tramo<"dormir" | "aprender">[] = [
  { desde: 0, que: "dormir", label: "Duerme" },
  { desde: 8, que: "aprender", label: "Aprende" },
  { desde: 20, que: "dormir", label: "Duerme" },
];
const JORNADA: readonly Tramo<"dormir" | "trabajar">[] = [
  { desde: 0, que: "dormir", label: "Duerme" },
  { desde: 6, que: "trabajar", label: "Trabaja" },
  { desde: 18, que: "dormir", label: "Duerme" },
];
const m: MiembroAnimal = { n: 2, nacido: 5.25, lecciones: [] };

describe("un animal miembro del santuario (lo común del pulpo y la abeja)", () => {
  it("su edad, su etapa de vida, su tamaño y cuánto vive, en días del santuario", () => {
    expect(edad(m, 4)).toBe(0);
    expect(edad(m, 6.25)).toBeCloseTo(1);
    expect(etapaEn(ETAPAS, m, 6).label).toBe("Cría");
    expect(etapaEn(ETAPAS, m, 5.25 + 12).label).toBe("Joven");
    expect(etapaEn(ETAPAS, m, 5.25 + 40).label).toBe("Adulta");
    // Grows by a share until a day, then stays; an insect, out of its last moult, does not grow (share 0).
    expect(tamanoEn(m, 5.25, 30, 0.5)).toBe(1);
    expect(tamanoEn(m, 5.25 + 15, 30, 0.5)).toBeCloseTo(1.25);
    expect(tamanoEn(m, 5.25 + 99, 30, 0.5)).toBeCloseTo(1.5);
    expect(tamanoEn(m, 5.25 + 99, 30, 0)).toBe(1);
    expect(vivoEn(m, 5.25 + 49, 50)).toBe(true);
    expect(vivoEn(m, 5.25 + 50, 50)).toBe(false);
  });

  it("aprende lección a lección, en orden", () => {
    expect(siguienteLeccion(m, L)?.id).toBe("a");
    expect(aprender(m, L, "b")).toBe(m);
    const sabe = aprender(aprender(m, L, "a"), L, "b");
    expect(sabe.lecciones).toEqual(["a", "b"]);
    expect(siguienteLeccion(sabe, L)).toBeUndefined();
    expect(sabeTodo(sabe, L)).toBe(true);
    expect(sabeTodo(m, L)).toBe(false);
  });

  it("su día: el de cría mientras aprende, su jornada cuando sabe todo; las horas dan la vuelta", () => {
    expect(tramoEn(JORNADA, 7).que).toBe("trabajar");
    expect(tramoEn(JORNADA, 24 + 7).que).toBe("trabajar");
    expect(tramoEn(JORNADA, -1).que).toBe("dormir");
    expect(tramoMiembro(m, L, BEBE, JORNADA, 10).que).toBe("aprender");
    expect(tramoMiembro({ ...m, lecciones: ["a", "b"] }, L, BEBE, JORNADA, 10).que).toBe("trabajar");
  });

  it("las horas de un tramo se reparten entre n sitios por turnos", () => {
    expect([6, 9, 12, 15, 17.99].map((h) => turnoEn(h, 6, 18, 4))).toEqual([0, 1, 2, 3, 3]);
    expect(turnoEn(2, 6, 18, 4)).toBe(0);
    expect(turnoEn(20, 6, 18, 4)).toBe(3);
  });
});
