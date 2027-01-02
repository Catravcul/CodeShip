import { describe, expect, it } from "vitest";
import { AREAS_FAUNA } from "@modules/fauna/application/tallas-base";
import { morfologia } from "@modules/fauna/data/morfologia";
import { conductasDe } from "@modules/fauna/data/morfologia/conductas-catalogo";
import { ESCENARIOS } from "@modules/levels/data/escenarios";
import type { Accion } from "../domain/duelo";
import { DueloGrupo } from "../domain/grupo";
import { EN_MANADA, PROPIO } from "../data/fauna";
import { RETAR_EN } from "../data/retar";
import { aQuienReta, dondeJuega, dueloDeFauna, losQueEntran, retoDeFauna, type Retable } from "./fauna";

/** Every species of every area with fauna, from the lists its scenes use: a new one comes in by itself. */
const ESPECIES = [...new Set(Object.values(AREAS_FAUNA).flatMap((as) => (as ?? []).flatMap((a) => a.especies().filter((e) => e.reino === "animal" && morfologia(e.id)).map((e) => e.id))))];
const reto = (especie: string) => retoDeFauna({ especie, nombre: especie, una: false })!;

function juega(especie: string, n: number, bien: boolean): { resultado: string | undefined; s: number } {
  const d = new DueloGrupo(dueloDeFauna(reto(especie), n));
  const carino: Accion[] = ["caricia", "juego", "alabar", "premio", "broma"];
  let [k, q, i] = [0, 0, 0];
  for (; i < 20000 && !d.resultado; i++) {
    d.tick(0.05);
    const at = d.ataque;
    if (at && at.queda < at.def.aviso * 0.5) {
      if (!bien) d.actuar("bloquear");
      else if ((q++ % 4 === 3 || d.estado.frustracion > 0.5) && d.estado.frustracion > 0.25) d.actuar("recibir");
      else d.actuar(at.def.lado === "izquierda" ? "esquivar-derecha" : "esquivar-izquierda");
    } else if (bien && i % 20 === 0) d.actuar(carino[k++ % carino.length]!);
  }
  return { resultado: d.resultado, s: i * 0.05 };
}

describe("toda la fauna se puede retar (reglas.md §6.7, Berón 2027-01-02)", () => {
  it("cada escenario, también uno nuevo, dice cómo se reta a su fauna, su adaptación o lo que falta", () => {
    expect(Object.keys(RETAR_EN).sort()).toEqual(ESCENARIOS.map((e) => e.id).sort());
  });
  it("lo que falta no crece", () => {
    expect(Object.entries(RETAR_EN).filter(([, e]) => "falta" in e).map(([id]) => id)).toEqual([]);
  });
  it("cada especie tiene su duelo: de tres a cinco ataques distintos, que vienen de más de un lado", () => {
    expect(ESPECIES.length).toBeGreaterThan(90);
    for (const e of ESPECIES) {
      const { ataques } = reto(e).criatura;
      expect(ataques.length, e).toBeGreaterThanOrEqual(3);
      expect(ataques.length, e).toBeLessThanOrEqual(5);
      expect(new Set(ataques.map((a) => a.nombre)).size, e).toBe(ataques.length);
      expect(new Set(ataques.map((a) => a.lado)).size, e).toBeGreaterThan(1);
      expect(reto(e).fuente.length, e).toBeGreaterThan(5);
    }
  });
  it("cada duelo se gana jugando bien, en menos de tres minutos, y no solo bloqueando", () => {
    for (const e of ESPECIES)
      for (const n of new Set([1, reto(e).juntos])) {
        const r = juega(e, n, true);
        expect(r.resultado, `${e} ×${n}`).toBe("vinculada");
        expect(r.s, `${e} ×${n}`).toBeGreaterThan(8);
        expect(r.s, `${e} ×${n}`).toBeLessThan(200);
        expect(juega(e, n, false).resultado, `${e} ×${n}`).not.toBe("vinculada");
      }
  });
  it("los grandes pegan más que los pequeños", () => {
    const f = (e: string) => Math.max(...reto(e).criatura.ataques.map((a) => a.fuerza));
    expect(f("escarabajo-cueva")).toBeLessThan(f("meganeura"));
    expect(f("meganeura")).toBeLessThan(f("leon"));
    expect(f("leon")).toBeLessThan(f("tiranosaurio"));
  });
  it("lo propio de una especie y las manadas son de especies de la librería, y la conducta de cada manada existe", () => {
    for (const e of Object.keys(PROPIO)) expect(morfologia(e), e).toBeDefined();
    for (const [e, m] of Object.entries(EN_MANADA)) expect(conductasDe(e).map((c) => c.nombre), e).toContain(m.conducta);
  });
});

describe("a quién se reta y desde dónde", () => {
  const a = (id: string, x: number, mas: Partial<Retable> = {}): Retable => ({ id, especie: "leon", nombre: "León", una: false, medio: "tierra", grupo: "g", cria: false, largo: 4, x, y: 0, z: 0, ...mas });
  const ella = { x: 0, y: 0, z: 0, nada: false, volando: false };
  it("al mayor más cercano, nunca a una cría", () => {
    expect(aQuienReta(ella, [a("lejos", 7), a("cria", 2, { cria: true }), a("cerca", 5)])?.id).toBe("cerca");
    expect(aQuienReta(ella, [a("lejos", 9)])).toBeUndefined();
  });
  it("al que huye de la gente se le llama desde antes de que huya", () => {
    expect(aQuienReta(ella, [a("arisco", 30)], () => 28)?.id).toBe("arisco");
    expect(aQuienReta(ella, [a("arisco", 250)], () => 300)).toBeUndefined();
  });
  it("con uno de una manada entran los suyos que están cerca, hasta su número", () => {
    const todos = [a("1", 3), a("2", 5), a("3", 9), a("4", 11), a("otro", 4, { grupo: "h" }), a("cria", 4, { cria: true })];
    expect(losQueEntran(todos[0]!, todos, 3).map((q) => q.id)).toEqual(["1", "2", "3"]);
    expect(losQueEntran(todos[0]!, todos, 1).map((q) => q.id)).toEqual(["1"]);
  });
  it("los del agua, nadando; los de tierra y los que vuelan, fuera; los de la orilla, en los dos", () => {
    expect(dondeJuega("la orca", "agua", { nada: false })).toBe("La orca juega en el agua: entra a nadar");
    expect(dondeJuega("el león", "tierra", { nada: true })).toBeDefined();
    for (const nada of [true, false]) {
      expect(dondeJuega("la morsa", "ambos", { nada })).toBeUndefined();
      expect([dondeJuega("x", "agua", { nada }), dondeJuega("x", "tierra", { nada })].filter((q) => q === undefined).length).toBe(1);
    }
  });
});
