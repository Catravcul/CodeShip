import { describe, expect, it } from "vitest";
import { dondeCerdo, etapa, largoM, sabeTodo, tramoCerdo, vivo, VIDA_DIAS, aprender, siguienteLeccion, type CerdoMiembro } from "./cerdo-miembro";
import { ADULTO_M, RECIEN_NACIDO_M } from "./cerdo";
import { LECCIONES_CERDO, PASOS_LECCIONES_CERDO } from "../data/cerdo-lecciones";
import { PUNTOS } from "../data/bosque-cerdo";
import { MOTIONS, PROCEDURE_STEPS } from "../data/animaciones";
import { procedureReto } from "../application/challenges";
import { onLand } from "../data/site";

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
  it("duerme en el nido; cuando sabe todo tiene su jornada (huertos, bosque, guardia), siempre por tierra", () => {
    expect(tramoCerdo(bebe, LECCIONES_CERDO, 2).que).toBe("dormir");
    expect(tramoCerdo(bebe, LECCIONES_CERDO, 10).que).toBe("aprender");
    expect(tramoCerdo(sabio, LECCIONES_CERDO, 10).que).toBe("arar");
    expect(dondeCerdo(sabio, LECCIONES_CERDO, 2, PUNTOS)).toEqual(PUNTOS.camas[0]);
    for (let h = 0; h < 24; h += 0.25) for (const s of [0, 1, 2]) {
      const p = dondeCerdo(sabio, LECCIONES_CERDO, h, PUNTOS, s);
      expect(onLand(p.x, p.z), `${h} h, ${s}`).toBe(true);
    }
  });
});
