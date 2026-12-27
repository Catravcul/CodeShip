import { describe, expect, it } from "vitest";
import { LEY_ESCENARIOS } from "@modules/levels/data/ley-santuarios";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { MAESTROS_SABANA } from "@modules/maestros/data/sabana";
import { MAESTROS_POLO } from "@modules/maestros/data/polo";
import { EDIFICIOS, edificio } from "./ejercito";
import { COMANDANTE } from "./mapa";
import { SANTUARIOS_GUERRA, actividadDe, conJefes, edificioDe, traeClave } from "./santuarios-guerra";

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
  it("el Polo tiene su Comandante Solar y los demás el del Agua, con las mismas reglas salvo lo que da", () => {
    const agua = edificio("comandante")!;
    const sol = edificioDe("comandante", "polo-dragon")!;
    expect(sol.nombre).toBe("Comandante Solar");
    expect(actividadDe("simbiosis", "polo-dragon")!.nombre).toContain("Comandante Solar");
    // The same rules: only its name, its words and what it gives are its own.
    expect({ ...sol, nombre: agua.nombre, da: agua.da, agua: agua.agua }).toEqual(agua);
    // What it gives is worth the same: the water it lacks, in energy, at the price of getting each from its own building.
    const precio = (id: string) => Object.values(edificio(id)!.coste).reduce((s, n) => s + n, 0);
    const porAgua = precio("depuradora") / edificio("depuradora")!.agua!;
    const huerto = edificio("invernadero")!;
    const porEnergia = (precio("invernadero") - huerto.agua! * porAgua) / huerto.produce!.energia!;
    const r = SANTUARIOS_GUERRA.find((s) => s.escenario === "polo-dragon")!.comandante!.rinde;
    expect((r.agua * porAgua + r.energia * r.hasta * porEnergia) / (agua.agua! * porAgua)).toBeCloseTo(1, 1);
    // Its key places too: half the water BIO-001's bring, the other half in energy, and never dry.
    const c = traeClave("polo-dragon");
    expect(traeClave("sabana")).toEqual({ agua: COMANDANTE.agua, energia: 0 });
    expect(c.agua).toBeGreaterThan(0);
    expect(c.energia).toBeGreaterThan(0);
    expect((c.agua * porAgua + c.energia * porEnergia) / (COMANDANTE.agua * porAgua)).toBeCloseTo(1, 1);
    expect(edificioDe("comandante", "sabana")).toBe(agua);
    expect(edificioDe("biblioteca", "polo-dragon")).toBe(edificio("biblioteca"));
    // Drawn by code: it names no light model.
    for (const s of SANTUARIOS_GUERRA) if (s.comandante) expect(s.modelos.comandante, s.escenario).toBeUndefined();
  });
});
