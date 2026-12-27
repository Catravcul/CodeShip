import { describe, expect, it } from "vitest";
import { LEY_ESCENARIOS } from "@modules/levels/data/ley-santuarios";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { MAESTROS_SABANA } from "@modules/maestros/data/sabana";
import { MAESTROS_POLO } from "@modules/maestros/data/polo";
import { EDIFICIOS } from "./ejercito";
import { SANTUARIOS_GUERRA, conJefes } from "./santuarios-guerra";

describe("lo que cada santuario lleva a la guerra", () => {
  it.each(SANTUARIOS_GUERRA.map((s) => [s.escenario, s] as const))("%s: sus personajes son los de su ley, y sus edificios, del ejército", async (id, s) => {
    const ley = LEY_ESCENARIOS.find((l) => l.escenario === id)!;
    // Both of its final bosses, the man and the woman, by their law's names.
    if (s.jefes) expect(s.jefes.map((j) => j.nombre).sort()).toEqual(Object.values(ley.jefesFinales).sort());
    expect(!!s.guardian).toBe(!!ley.guardian);
    expect(!!s.catastrofe).toBe(!!ley.catastrofe);
    for (const id of Object.keys(s.modelos)) expect(EDIFICIOS.some((e) => e.id === id), id).toBe(true);
    const maestros = [...MAESTROS_SABANA, ...MAESTROS_POLO].map((m) => m.id);
    for (const m of s.maestros) expect(maestros).toContain(m);
    expect(s.insignias.map((i) => i.id)).toEqual(ley.insignias.map((i) => i.id));
    for (const i of s.insignias) expect(figuraDeEspecie(i.especie), i.id).toBeDefined();
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { existsSync } = (await import("node:fs")) as { existsSync(p: string): boolean };
    for (const m of [...Object.values(s.modelos), s.guardian.modelo, s.catastrofe.modelo, ...(s.jefes ?? []).flatMap((j) => [j.modelo, `${j.modelo}-humano`])]) expect(existsSync(`public/modelos/guerra/${m}.glb.gz`), m).toBe(true);
  });
  it("sin jefe final en alguno, nadie juega el nivel 5", () => {
    expect(conJefes(["polo-dragon", "sabana"])).toBe(true);
    expect(conJefes(["polo-dragon", "selva"])).toBe(false);
  });
});
