import { describe, expect, it } from "vitest";
import { Partida } from "./partida";
import { asientosDe, limiteDe, tierrasDe } from "./plazas";
import { ingreso, manutencion, poblacion } from "./ejercito";
import { Rival } from "./rival";

const guerra = (santuarios: readonly string[], plazas?: number, ia = false) =>
  new Partida({ ...(plazas ? { plazas } : {}), bandos: santuarios.map((s) => ({ nombre: s, santuario: s, ia })), conJefes: true });

/** Berón 2027-01-01: «el limite de comida debe ser 100 en partidas de 8 con mapa de 8, el limite de unidades es por mapa y se distribuye en los sanctuarys… dos jugadores lo pueden seleccionar y tendrían límite de 400 cada uno». */
describe("para cuántos es el mapa, aparte de cuántos juegan", () => {
  it("el límite es del mapa y se reparte: 8 en el de 8, 100 cada uno; 2, 400", () => {
    expect([limiteDe(8, 8), limiteDe(8, 2), limiteDe(8, 4), limiteDe(8, 3), limiteDe(2, 2)]).toEqual([100, 400, 200, 266, 100]);
    expect(guerra(["sabana", "fondo"], 8).limite).toBe(400);
    expect(guerra(["sabana", "fondo"]).limite).toBe(100);
  });
  it("nunca es para menos de los que juegan", () => {
    const p = guerra(["sabana", "fondo", "oasis"], 2);
    expect([p.terreno.n, p.limite]).toEqual([3, 100]);
  });
  it("el límite manda sobre los edificios, y la manutención va por la parte que se usa", () => {
    const con = (limite: number) => ({ recursos: { biomasa: 0, materiaTecnica: 0, energia: 0, alimentos: 0, conocimiento: 0 }, grado: 1 as const, edificios: Array.from({ length: 30 }, () => "residencias"), tropas: { 1: 80 }, limite });
    expect([poblacion(con(100)).tope, poblacion(con(400)).tope]).toEqual([100, 360]);
    expect([manutencion(50), manutencion(51), manutencion(76), manutencion(200, 400), manutencion(201, 400)]).toEqual([1, 0.7, 0.45, 1, 0.7]);
    expect(ingreso(con(400)).energia).toBeGreaterThanOrEqual(ingreso(con(100)).energia);
  });
  it("los que juegan se reparten alrededor, y cada tierra libre es como la del vecino más cercano", () => {
    expect([asientosDe(2, 8), asientosDe(3, 8), asientosDe(8, 8)]).toEqual([[0, 4], [0, 2, 5], [0, 1, 2, 3, 4, 5, 6, 7]]);
    expect(tierrasDe(["a", "b"], 8)).toEqual(["a", "a", "a", "b", "b", "b", "b", "a"]);
    for (let n = 2; n <= 8; n++) for (let m = n; m <= 8; m++) expect(new Set(asientosDe(n, m)).size).toBe(n);
  });
  it("cada bando tiene su base, sus animales y su titán en su tierra; en las libres no hay nadie", () => {
    const p = guerra(["sabana", "fondo"], 6);
    expect(p.terreno.bases.length).toBe(6);
    for (const b of p.bandos) {
      expect(p.terreno.dueno(b.x, b.z)).toBe(b.lado);
      expect(p.terreno.bajoAgua(b.x, b.z)).toBe(b.santuario === "fondo");
      expect(p.titanes!.todos[b.id]!.a.manada.casa.lado).toBe(b.lado);
      expect(p.fauna.manadas.some((m) => m.casa.lado === b.lado)).toBe(true);
    }
    const libres = p.terreno.bases.filter((_, i) => !p.bandos.some((b) => b.lado === i));
    for (const q of libres) expect(p.edificios.some((e) => Math.hypot(e.x - q.x, e.z - q.z) < 76)).toBe(false);
    // Nobody is told of what is born on nobody's land as if it were theirs.
    p.avanza(0.1);
    for (const s of p.sucesos) if (s.tipo === "nace") expect(s.bando === -1 || !!p.bandos[s.bando]).toBe(true);
  });
  it("la máquina juega en un mapa más grande", () => {
    const p = guerra(["sabana", "polo-dragon"], 5, true);
    const antes = p.edificios.length;
    const rivales = p.bandos.map((b) => new Rival(p, b, 0));
    for (let t = 0; t < 150; t += 0.5) (p.avanza(0.5), rivales.forEach((r) => r.piensa()));
    expect(p.edificios.length).toBeGreaterThan(antes);
  });
  it("los packs de un titán salen de la tierra de su santuario, no de otra con su número; las libres se quedan en casa", () => {
    const p = guerra(["sabana", "oasis"], 8);
    const { packs, todos } = p.titanes!;
    for (const t of todos) packs.junta(Object.assign(t, { asaltos: 1 }), todos);
    for (const b of p.bandos) {
      const van = packs.de(b.id);
      expect(van.length).toBeGreaterThan(0);
      expect(new Set(van.map((a) => a.manada.casa.lado))).toEqual(new Set([b.lado]));
    }
  });
  it("y aprovecha su límite: acabado su plan, hace sitio para más gente", () => {
    const p = new Partida({ plazas: 8, bandos: [{ nombre: "a", santuario: "sabana", ia: false }, { nombre: "b", santuario: "polo-dragon", ia: true }], conJefes: true });
    p.trampa(p.bandos[0]!, "invencible", true);
    const [, b] = p.bandos;
    const r = new Rival(p, b!, 0);
    while (p.tiempo < 1300) (p.avanza(0.5), r.piensa());
    expect(p.gente(b!).tope).toBeGreaterThan(150);
  }, 120_000);
});
