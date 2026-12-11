import { describe, expect, it } from "vitest";
import { formaCerdo, HECHIZOS_DE_NACIMIENTO, JORNADA_CERDO, DIA_BEBE, nadoGigante, etapa, largoM, sabeTodo, tramoCerdo, vivo, VIDA_DIAS, aprender, siguienteLeccion, type CerdoMiembro } from "./cerdo-miembro";
import { ADULTO_M, RECIEN_NACIDO_M } from "./cerdo";
import { LECCIONES_CERDO, PASOS_LECCIONES_CERDO } from "../data/cerdo-lecciones";
import { MOTIONS, PROCEDURE_STEPS } from "../data/animaciones";
import { procedureReto } from "../application/challenges";

const bebe: CerdoMiembro = { n: 1, nacido: 0, lecciones: [] };
const sabio: CerdoMiembro = { ...bebe, lecciones: LECCIONES_CERDO.map((l) => l.id) };

describe("el cerdo gigante, miembro del santuario (T63, D67)", () => {
  it("su vida de cerdo: lechón, joven, adulto, mayor; vive unos 15 años (no lo matan a los 6 meses)", () => {
    expect(etapa(bebe, 10).label).toMatch(/Lechón/);
    expect(etapa(bebe, 100).label).toMatch(/Joven/);
    expect(etapa(bebe, 400).label).toMatch(/Adulto/);
    expect(vivo(bebe, 180)).toBe(true);
    expect(vivo(bebe, VIDA_DIAS + 1)).toBe(false);
  });
  it("crece sin encoger, del recién nacido al adulto", () => {
    expect(largoM(bebe, 0)).toBeCloseTo(RECIEN_NACIDO_M, 6);
    expect(largoM(bebe, 2000)).toBeCloseTo(ADULTO_M, 6);
    expect(largoM(bebe, 300)).toBeGreaterThan(largoM(bebe, 100));
  });
  it("aprende como un bebé: hablar, dibujar y su entrenamiento, en orden, solo la siguiente", () => {
    const areas = LECCIONES_CERDO.map((l) => l.area);
    expect(areas.indexOf("dibujar")).toBeGreaterThan(areas.lastIndexOf("hablar"));
    expect(areas.indexOf("entrenar")).toBeGreaterThan(areas.lastIndexOf("dibujar"));
    expect(aprender(bebe, LECCIONES_CERDO, "cer-espejo")).toBe(bebe);
    expect(siguienteLeccion(aprender(bebe, LECCIONES_CERDO, "cer-balbuceo"), LECCIONES_CERDO)!.id).toBe("cer-palabras");
    expect(sabeTodo(sabio, LECCIONES_CERDO)).toBe(true);
    for (const l of LECCIONES_CERDO) {
      expect(l.procedure.source.length, l.id).toBeGreaterThan(20);
      expect(PROCEDURE_STEPS[l.id]).toEqual(PASOS_LECCIONES_CERDO[l.id]);
      for (const m of PASOS_LECCIONES_CERDO[l.id]!) expect(Object.keys(MOTIONS)).toContain(m);
      expect(procedureReto(l.procedure).chore.exercises.length).toBe(l.procedure.steps.length);
    }
  });
  it("D93: duerme, come y aprende en forma humana entre la gente; nada en el mar en su forma gigante; nace con sus hechizos", () => {
    expect(tramoCerdo(bebe, LECCIONES_CERDO, 2).que).toBe("dormir");
    expect(tramoCerdo(bebe, LECCIONES_CERDO, 10).que).toBe("aprender");
    expect(tramoCerdo(sabio, LECCIONES_CERDO, 10).que).toBe("guardia");
    for (const t of [...DIA_BEBE, ...JORNADA_CERDO]) {
      const humana = t.que === "dormir" || t.que === "comer" || t.que === "aprender";
      expect(formaCerdo(t.que), t.label).toBe(humana ? "humana" : "gigante");
      expect(t.label).toMatch(humana ? /forma humana/ : /mar/);
    }
    // A baby: still has play at sea every day, and lessons twice.
    expect(DIA_BEBE.filter((t) => t.que === "aprender").length).toBe(2);
    expect(HECHIZOS_DE_NACIMIENTO.map((h) => h.id)).toEqual(["respirar-agua", "cambio-de-forma", "talla"]);
  });
  it("D93: su forma gigante sale de la orilla en línea recta y da la vuelta al santuario a su radio", () => {
    const o = { x: 300, z: 0 };
    expect(nadoGigante(o, 1500, 10, 0)).toMatchObject({ x: 300, z: 0 });
    const fuera = nadoGigante(o, 1500, 10, 60);
    expect(fuera.x).toBeCloseTo(900, 6);
    expect(Math.sin(fuera.yaw)).toBeCloseTo(1, 6);
    for (const tau of [200, 500, 900]) {
      const q = nadoGigante(o, 1500, 10, tau);
      expect(Math.hypot(q.x, q.z)).toBeCloseTo(1500, 6);
    }
    // Anticlockwise (from +x towards +z).
    expect(nadoGigante(o, 1500, 10, 200).z).toBeGreaterThan(0);
  });
});
