import { describe, expect, it } from "vitest";
import { Partida, vivencia } from "@modules/macrocosmos/domain/partida";
import { formacionDe } from "@modules/macrocosmos/data/heroes";
import { htmlFormacion, vanJuntos } from "./heroe-guerra";

describe("la lista de formaciones (Berón 2027-01-01: «como la de roles… en su fila la siguiente formación disponible y el botón de compra»)", () => {
  const nueva = () => {
    const p = new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false, heroe: "domenica" })), conJefes: true });
    const b = p.bandos[0]!;
    const e = p.edificios.find((x) => x.bando === 0 && x.tipo === "principal")!;
    Object.assign(b.recursos, { energia: 1e4, alimentos: 1e4 });
    return { p, b, e, heroe: p.unidades.find((u) => u.bando === 0 && u.heroe)!, html: () => htmlFormacion(p, b, undefined, e.id, () => "") };
  };
  const filas = (html: string) => [...html.matchAll(/data-fila="(\d+)"/g)].map((m) => Number(m[1]));
  const suya = (html: string, id: number) => html.slice(html.indexOf(`data-fila="${id}"`)).split("data-fila")[1]!;

  it("una fila por cada uno del santuario, trabaje donde trabaje, con su compra y su salida siempre en su sitio", () => {
    const { p, b, e, heroe, html } = nueva();
    const antes = filas(html());
    expect([...antes].sort()).toEqual(p.unidades.filter((u) => u.bando === 0).map((u) => u.id).sort());
    expect(antes[0]).toBe(heroe.id);
    expect(suya(html(), heroe.id)).toContain(`data-deja="${heroe.id}" disabled`);
    p.formar(b, e.id, "acogida", heroe);
    expect(filas(html())).toEqual(antes);
    expect(suya(html(), heroe.id)).toContain(`data-deja="${heroe.id}" aria`);
  });
  it("al comprar pasa a la siguiente; si se deja, vuelve la misma, en el mismo orden", () => {
    const { p, b, heroe } = nueva();
    b.grado = 3;
    // (With room to learn them all without going up a level, which would open the first ones again.)
    vivencia(heroe)!.experiencia = -100;
    const e = p.edificios.find((x) => x.bando === 0 && x.tipo === "principal")!;
    const sale = () => p.siguienteFormacion(b, e.id, heroe)?.actividad.id;
    const todas = formacionDe("principal").map((a) => a.id);
    const vistas = todas.map(() => {
      const q = sale()!;
      expect(p.formar(b, e.id, q, heroe).ok).toBe(true);
      return q;
    });
    expect(vistas).toEqual(todas);
    p.dejaFormarse(b, heroe);
    expect([sale(), b.recursos.energia]).toEqual([todas[0], 1e4]);
  });
  it("pedida una que lo sube de nivel, las de ese edificio se pueden encolar otra vez", () => {
    const { p, b, e, heroe } = nueva();
    vivencia(heroe)!.experiencia = 89;
    p.formar(b, e.id, "acogida", heroe);
    expect(p.siguienteFormacion(b, e.id, heroe)).toMatchObject({ actividad: { id: "acogida" }, permiso: { ok: true } });
    p.formar(b, e.id, "acogida", heroe);
    for (let t = 0; t < 60; t += 0.5) p.avanza(0.5);
    expect([heroe.nivel, vivencia(heroe)!.experiencia, vivencia(heroe)!.formadas]).toEqual([2, 129, ["acogida"]]);
  });
  it("a los de un grupo, a la vez: los libres, hasta donde llega lo que hay", () => {
    const { p, b, e } = nueva();
    const us = p.unidades.filter((u) => u.bando === 0 && !u.heroe);
    const { van, precio } = vanJuntos(p, b, us, e.id);
    expect(van).toEqual(us.filter((u) => u.plantilla === undefined));
    b.recursos.energia = precio.energia! - 1;
    expect(vanJuntos(p, b, us, e.id).van).toHaveLength(van.length - 1);
  });
  it("el precio de un grupo es lo que de verdad cuesta, aunque quien enseñaba vaya también", () => {
    const { p, b, e } = nueva();
    const us = p.unidades.filter((u) => u.bando === 0 && !u.heroe && u.plantilla === undefined);
    vivencia(us[0]!)!.experiencia = 220;
    us[0]!.nivel = 3;
    const { van, precio } = vanJuntos(p, b, us, e.id);
    for (const u of van) expect(p.formar(b, e.id, p.siguienteFormacion(b, e.id, u)!.actividad.id, u).ok).toBe(true);
    expect([1e4 - b.recursos.energia, 1e4 - b.recursos.alimentos]).toEqual([precio.energia, precio.alimentos]);
  });
  it("con la población llena, quien dejó su puesto para formarse no se queda fuera: sigue, y vuelve a él", () => {
    const { p, b, e } = nueva();
    const u = p.unidades.find((x) => x.bando === 0 && x.trabaja !== undefined)!;
    const { trabaja } = u;
    const antes = p.gente(b).usado;
    p.formar(b, e.id, "acogida", u);
    expect(p.gente(b).usado).toBe(antes);
    const gente = p.gente.bind(p);
    p.gente = (x) => ({ ...gente(x), tope: gente(x).usado });
    p.mandar(b, [u.id], { x: 0, z: 0 });
    for (let t = 0; t < 90 && u.trabaja === undefined; t += 0.5) p.avanza(0.5);
    expect(u.trabaja).toBe(trabaja);
  });
  it("quien trabaja dentro de un edificio sale a formarse y vuelve después a su puesto", () => {
    const { p, b, e } = nueva();
    const u = p.unidades.find((x) => x.bando === 0 && x.trabaja !== undefined)!;
    const { trabaja } = u;
    expect(p.formar(b, e.id, "acogida", u).ok).toBe(true);
    expect(u.trabaja).toBeUndefined();
    for (let t = 0; t < 90 && u.trabaja === undefined; t += 0.5) p.avanza(0.5);
    expect([u.trabaja, vivencia(u)!.formadas]).toEqual([trabaja, ["acogida"]]);
  });
});
