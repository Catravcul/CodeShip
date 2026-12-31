import { describe, expect, it } from "vitest";
import { Partida, vivencia } from "@modules/macrocosmos/domain/partida";
import { formacionDe } from "@modules/macrocosmos/data/heroes";
import { alumnosDe, htmlFormacion } from "./heroe-guerra";

describe("la lista de formaciones no salta (Berón 2026-12-30: «es ideal que no existan saltos en el layout»)", () => {
  const p = new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false, heroe: "domenica" })), conJefes: true });
  const b = p.bandos[0]!;
  const e = p.edificios.find((x) => x.bando === 0 && x.tipo === "principal")!;
  const heroe = p.unidades.find((u) => u.bando === 0 && u.heroe)!;
  const html = () => htmlFormacion(p, b, alumnosDe(p, b, undefined), undefined, [{ id: e.id, tipo: e.tipo }], () => "");
  const cartas = () => [...html().matchAll(/data-forma="([^"]+)"/g)].map((m) => m[1]);
  const todas = formacionDe("principal").map((x) => x.id);
  Object.assign(b.recursos, { energia: 1e4, alimentos: 1e4 });

  it("con varios edificios, cada carta dice en cuál se aprende, bajo su nombre", () => {
    const r = p.edificios.find((x) => x.bando === 0 && x.tipo === "residencias") ?? { id: 999, tipo: "residencias" };
    const todo = htmlFormacion(p, b, alumnosDe(p, b, undefined), undefined, [{ id: r.id, tipo: r.tipo, nombre: "Residencias" }, { id: e.id, tipo: e.tipo, nombre: "Maestro" }], () => "");
    expect(todo).toContain(`data-forma="meditacion" data-en="${r.id}"`);
    expect(todo).toContain(`data-forma="acogida" data-en="${e.id}"`);
    expect(todo.indexOf(">Residencias<")).toBeLessThan(todo.indexOf(">Maestro<"));
  });
  it("cada formación sigue en su sitio, pedida o ya hecha, y la salida está siempre", () => {
    expect(cartas()).toEqual(todas);
    expect(html()).toContain('data-a="sacar" disabled');
    expect(p.formar(b, e.id, todas[0]!, heroe).ok).toBe(true);
    expect(cartas()).toEqual(todas);
    expect(html()).toContain('data-a="sacar">');
    for (let t = 0; t < 120 && !vivencia(heroe)!.formadas.length; t += 0.1) p.avanza(0.1);
    expect(vivencia(heroe)!.formadas).toEqual([todas[0]]);
    expect(cartas()).toEqual(todas);
    expect(html()).toContain("Hecha en este nivel");
  });
});
