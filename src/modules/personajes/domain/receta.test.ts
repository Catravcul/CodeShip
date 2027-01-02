// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NIVELES } from "@modules/macrocosmos/data/ejercito";
import { UNIFORMES } from "@modules/sanctuary-one/domain/ropa";
import { ROLES } from "@modules/macrocosmos/data/roles";
import { prendaDe } from "@modules/sanctuary-one/domain/ropa";
import { BARBAS, BASES, CEJAS, PELOS, RASGOS, ROPAS, ROPA_OFICIO, SIN_BARBA, SIN_PELO } from "../data/piezas";
import { alAzar, azar, carasDe, normaliza } from "./receta";

describe("la receta de un personaje", () => {
  it("lo que no se conoce vuelve a lo sencillo, y siempre se puede construir", () => {
    const r = normaliza({ base: "hombre", pelo: "melena", tono: "azul", alturaM: 9, rasgos: { labios: 5, inventado: 1, menton: "x" }, barba: "corta" });
    expect(r).toMatchObject({ base: "hombre", pelo: PELOS.hombre[0]!.id, tono: "t3", alturaM: 2, barba: "corta", rasgos: { labios: 1 } });
    expect(Object.keys(r.rasgos)).toEqual(["labios"]);
    expect(normaliza(undefined)).toEqual(normaliza({}));
    expect(normaliza("roto").base).toBe("mujer");
  });
  it("una mujer no lleva barba, y nadie está obligado a llevar pelo", () => {
    expect(normaliza({ base: "mujer", barba: "corta" }).barba).toBe(SIN_BARBA);
    expect(normaliza({ base: "mujer", pelo: SIN_PELO }).pelo).toBe(SIN_PELO);
  });
  it("se guarda y se lee igual", () => {
    const r = alAzar(azar(3));
    expect(normaliza(JSON.parse(JSON.stringify(r)))).toEqual(r);
  });
  it("la misma semilla da la misma gente, y otra, otra", () => {
    expect(alAzar(azar(5))).toEqual(alAzar(azar(5)));
    expect(alAzar(azar(5))).not.toEqual(alAzar(azar(6)));
  });
  it("la tropa de un santuario: mitad y mitad, sin repetir peinado, siempre la misma y distinta de la de otro", () => {
    const c = carasDe("sabana");
    expect(c.filter((r) => r.base === "mujer")).toHaveLength(3);
    expect(new Set(c.map((r) => `${r.base}|${r.pelo}`)).size).toBe(c.length);
    expect(new Set(c.map((r) => r.tono)).size).toBeGreaterThanOrEqual(5);
    expect(carasDe("sabana")).toEqual(c);
    expect(carasDe("polo-dragon")).not.toEqual(c);
  });
});

describe("las piezas y sus archivos", () => {
  const raiz = "public/modelos/";
  const hay = JSON.parse(readFileSync(`${raiz}piezas/piezas.json`, "utf8")) as { bases: Record<string, { rasgos: string[]; pelos: string[]; tintas: string[] }> };
  it.each(BASES.map((b) => b.id))("el catálogo de «%s» es lo que dejó Blender", (b) => {
    const d = hay.bases[b]!;
    expect(d.rasgos).toEqual([...RASGOS]);
    expect(d.pelos).toEqual(PELOS[b].map((p) => p.id));
    for (const c of CEJAS) expect(d.tintas).toContain(`cejas-${c.id}`);
    if (b === "hombre") for (const x of BARBAS) if (x.id !== SIN_BARBA) expect(d.tintas).toContain(`barba-${x.id}`);
    for (const p of PELOS[b]) {
      expect(d.tintas).toContain(`raiz-${p.id}`);
      expect(existsSync(`${raiz}piezas/pelo-${b}-${p.id}.glb`)).toBe(true);
    }
    for (let i = 0; i < Math.ceil(d.tintas.length / 3); i++) expect(existsSync(`${raiz}piezas/tinta-${b}-${i}.webp`)).toBe(true);
    for (const r of ROPAS) expect(existsSync(`${raiz}uniformes/${r.id}-${b}.glb`)).toBe(true);
  });
  it("toda la ropa que hay se puede poner, y cada oficio de nivel 1 tiene la suya", () => {
    expect(ROPAS.map((r) => r.id).sort()).toEqual([...UNIFORMES].sort());
    const oficios = ["guerrero", "adepto", "constructor", "medico", "estratega", "piloto", "explorador"] as const;
    expect(NIVELES.length).toBeGreaterThan(0);
    for (const o of oficios) expect(ROPA_OFICIO[o]).toBeDefined();
    // Each role of the war is told by its uniform: none shares it, and all have their colours for the light models.
    const ropas = ROLES.map((r) => ROPA_OFICIO[r]!);
    expect(new Set(ropas).size).toBe(ROLES.length);
    for (const r of ropas) expect(prendaDe(r), r).toBeDefined();
  });
});
