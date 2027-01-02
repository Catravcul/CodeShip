import { describe, expect, it } from "vitest";
import { encargadoDe, dueloEn, progresoInsectos, pendientes, turnoTexto, papelDe } from "./encargados";
import { ENCARGADOS, encargadoById } from "../data/encargados";

describe("quién lleva cada puesto ahora (T21)", () => {
  it("el encargado de turno: la langosta en la centrífuga por la mañana, el escarabajo pelotero a mediodía; nadie a la hora de comer", () => {
    expect(encargadoDe(5, 9.5)?.id).toBe("saltamontes");
    expect(encargadoDe(5, 15.5)?.id).toBe("saltamontes");
    expect(encargadoDe(5, 12.5)?.id).toBe("pelotero");
    expect(encargadoDe(5, 11.5)).toBeUndefined();
    expect(encargadoDe(5, 8.5)).toBeUndefined();
  });
  it("D1: los puestos rotan cada día; el día 1 la mosca de la fruta lleva la centrífuga de la langosta, y allí se le reta", () => {
    expect(encargadoDe(5, 9.5, 1)?.id).toBe("drosophila");
    expect(encargadoDe(5, 9.5, 17)?.id).toBe("saltamontes");
    expect(dueloEn(5, 9.5, new Set([5]), new Set(), 1)).toMatchObject({ kind: "listo", e: { id: "drosophila" } });
    expect(pendientes(new Set(), 1).find((x) => x.e.id === "drosophila")).toMatchObject({ post: 5 });
    expect(papelDe(encargadoById("abeja")!)).toMatch(/rotan/);
  });
  it("su turno dicho en palabras", () => {
    expect(turnoTexto(encargadoById("saltamontes")!)).toBe("puesto 5 de 9 a 11 y de 15 a 16");
    expect(turnoTexto(encargadoById("hormiga")!)).toBe("puesto 7 de 9 a 11, de 12 a 14 y de 15 a 16");
    expect(turnoTexto(encargadoById("crisopa")!)).toBe("puesto 13 de 9 a 11 y de 15 a 16; puesto 11 de 12 a 14");
  });
  it("su papel en las listas de miembros: animal mágico, encargado bajo la Magnate, con su puesto y su hechizo", () => {
    const p = papelDe(encargadoById("abeja")!);
    expect(p).toMatch(/animal mágico/);
    expect(p).toMatch(/Magnate/);
    expect(p).toMatch(/puesto 8/);
    expect(p).toMatch(/Rumbo de la danza/);
  });
});

describe("superar a los insectos: el duelo amistoso en su puesto (T21)", () => {
  const nada = new Set<number>();
  it("se reta al encargado de turno en su puesto de duelo, si ella ya superó el entrenamiento de ese puesto (el vínculo)", () => {
    expect(dueloEn(5, 9.5, nada, new Set())).toEqual({ kind: "entrena-antes", e: encargadoById("saltamontes") });
    expect(dueloEn(5, 9.5, new Set([5]), new Set())).toEqual({ kind: "listo", e: encargadoById("saltamontes") });
    expect(dueloEn(5, 9.5, new Set([5]), new Set(["saltamontes"]))).toEqual({ kind: "superado", e: encargadoById("saltamontes") });
    expect(dueloEn(5, 11.5, new Set([5]), new Set())).toEqual({ kind: "sin-turno" });
  });
  it("quien lleva dos puestos tiene su duelo en uno: la crisopa en los trajes (13), no en los meteoritos (11)", () => {
    expect(dueloEn(11, 12.5, new Set([11]), new Set())).toEqual({ kind: "en-otro", e: encargadoById("crisopa"), post: 13 });
    expect(dueloEn(13, 9.5, new Set([13]), new Set())).toEqual({ kind: "listo", e: encargadoById("crisopa") });
  });
  it("el progreso: «Insectos superados n/17»; con los 17 se abre el santuario 4 (los colosales no cuentan)", () => {
    expect(progresoInsectos(new Set())).toEqual({ n: 0, de: 17, texto: "Insectos superados 0/17", abierto: false });
    const todos = new Set(ENCARGADOS.map((e) => e.id));
    expect(progresoInsectos(todos)).toEqual({ n: 17, de: 17, texto: "Insectos superados 17/17", abierto: true });
    // El pulpo y la abeja colosal no son de los 17: no cuentan.
    expect(progresoInsectos(new Set(["pulpo", "abeja-colosal"])).n).toBe(0);
  });
  it("los que faltan, con dónde y cuándo examinan", () => {
    const p = pendientes(new Set(["avispon"]));
    expect(p).toHaveLength(16);
    expect(p.find((x) => x.e.id === "avispon")).toBeUndefined();
    expect(p.find((x) => x.e.id === "mantis")).toMatchObject({ post: 9, cuando: "de 9 a 11 y de 15 a 16" });
  });
});
