import { describe, expect, it } from "vitest";
import { LEY_ESCENARIOS } from "@modules/levels/data/ley-santuarios";
import { FALTA } from "@modules/levels/domain/ley-santuarios";
import { figuraDeEspecie, morfologia } from "@modules/fauna/data/morfologia";
import { EDIFICIOS, edificio } from "./ejercito";
import { MAESTROS_GUERRA, maestroGuerra } from "./maestros-guerra";
import { COMANDANTE } from "./mapa";
import { comandanteDe, SANTUARIOS_GUERRA, actividadDe, colosalesDe, conJefes, edificioDe, rindeColosal, traeClave, TIERRAS_ANTERIORES, flotaDe, santuarioGuerra, sobreNube } from "./santuarios-guerra";
import { quimeraDe } from "./quimeras";

describe("lo que cada santuario lleva a la guerra", () => {
  it.each(SANTUARIOS_GUERRA.map((s) => [s.escenario, s] as const))("%s: sus personajes son los de su ley, y sus edificios, del ejército", async (id, s) => {
    const ley = LEY_ESCENARIOS.find((l) => l.escenario === id)!;
    // Both of its final bosses, the man and the woman, by their law's names.
    if (s.jefes) expect(s.jefes.map((j) => j.nombre).sort()).toEqual(Object.values(ley.jefesFinales).sort());
    // (Or the war's comes first, and its law still says that its open world lacks it: earth medio.)
    expect(!!s.guardian).toBe(!!ley.guardian || ley.faltaConocida.includes(FALTA.guardian));
    // (its catastrophe closes its open world too)
    expect(!!s.catastrofe).toBe(!!ley.catastrofe);
    for (const id of Object.keys(s.modelos)) expect(EDIFICIOS.some((e) => e.id === id), id).toBe(true);
    const maestros = MAESTROS_GUERRA.map((m) => m.id);
    for (const m of s.maestros) expect(maestros).toContain(m);
    expect(s.insignias.map((i) => i.id)).toEqual(ley.insignias.map((i) => i.id));
    for (const i of s.insignias) expect(figuraDeEspecie(i.especie), i.id).toBeDefined();
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { existsSync } = (await import("node:fs")) as { existsSync(p: string): boolean };
    // Its colossal commanders are cores (nobody builds them), and each final boss's house is a building it starts with.
    for (const c of colosalesDe(s.escenario)) expect(edificio(c)?.nucleo, c).toBe(true);
    for (const j of s.jefes ?? []) if (j.casa) expect(colosalesDe(s.escenario), j.nombre).toContain(j.casa);
    for (const m of [...Object.values(s.modelos), s.guardian.modelo, s.catastrofe.modelo, ...(s.jefes ?? []).flatMap((j) => [j.modelo, `${j.modelo}-humano`, `${j.modelo}-humano-agua`]), ...(s.colosal?.mini ? [s.colosal.mini] : []), ...(s.colosal?.pareja?.minis ?? [])]) expect(existsSync(`public/modelos/guerra/${m}.glb.gz`), m).toBe(true);
  });
  it("de cualquier animal de un mapa puede nacer un maestro: cada especie de cada hábitat tiene su figura humana y su cabeza (Berón 2026-12-30 11:24)", () => {
    const propias = new Set(MAESTROS_GUERRA.map((m) => m.id));
    for (const s of SANTUARIOS_GUERRA)
      for (const e of new Set(s.habitats.flatMap((h) => h.fauna.map((f) => f.especie)))) {
        expect(propias.has(e), `${s.escenario}: ${e} sin figura de maestro (maestros-guerra.ts)`).toBe(true);
        // Its head goes on the human figure: the morphology must have a skull, or a head in one piece.
        expect(morfologia(e)?.esqueleto.some((h) => h.id === "craneo" || h.id === "cabeza"), e).toBe(true);
        const { altura, piel, ropa, pantalon } = maestroGuerra(e).humana;
        expect(altura, e).toBeGreaterThan(1.5);
        expect(altura, e).toBeLessThan(2.1);
        // Told apart at a glance: its clothes are not its skin's colour.
        expect(new Set([piel, ropa, pantalon]).size, e).toBe(3);
      }
    // And one the catalogue does not know yet still has a look, so nothing breaks while its own is missing.
    expect(maestroGuerra("una-especie-nueva")).toMatchObject({ id: "una-especie-nueva", humana: { altura: expect.any(Number) } });
  });
  it("en cada tierra, los puntos clave llevan el comandante de su santuario; en la de nadie, el del Agua", () => {
    expect(comandanteDe("fondo")).toMatchObject({ nombre: "Comandante del Fuego Abisal", mini: "abismo-mini" });
    expect(comandanteDe("polo-dragon").nombre).toBe("Comandante Solar");
    expect(comandanteDe("reino")).toMatchObject({ nombre: "Comandante del Gas", mini: "nubes-mini-gas" });
    // (the water of the clouds it condenses is the same as the tree's)
    expect(traeClave("reino")).toEqual(traeClave("sabana"));
    for (const e of ["sabana", "karakorum", undefined]) expect(comandanteDe(e)).toEqual({ nombre: COMANDANTE.nombre, mini: COMANDANTE.modelo });
  });
  it("el Polo lleva los seis edificios de las láminas de Berón", () => {
    const { modelos } = SANTUARIOS_GUERRA.find((q) => q.escenario === "polo-dragon")!;
    expect(modelos).toMatchObject({ principal: "polo-rts-maestro", residencias: "polo-rts-residencias", gimnasio: "polo-rts-entrenamiento", biblioteca: "polo-rts-ciencias", campos: "polo-rts-cultivo", convivencia: "polo-rts-convivencia" });
  });
  it("sin jefe final en alguno, nadie juega el nivel 5", () => {
    expect(conJefes(["polo-dragon", "sabana"])).toBe(true);
    expect(conJefes(["polo-dragon", "selva"])).toBe(false);
  });
  it("el reino de las nubes: diez islas con su mini de gas, ninguna sobre una nube, y su propio comandante (Berón 2027-01-01)", () => {
    const s = SANTUARIOS_GUERRA.find((q) => q.escenario === "reino")!;
    expect(s.canones).toBeUndefined();
    // Low, so as not to hide the field: well under the shortest building's own height (11 m of radius, 1.75 times as tall).
    expect(s.flotaM).toBeGreaterThan(3);
    expect(s.flotaM).toBeLessThan(10);
    for (const { id, nucleo } of EDIFICIOS.filter((e) => !e.nucleo || e.id === "comandante")) {
      expect(sobreNube(s, id), id).toBe(false);
      // An island is lower than a cloud, and never on the ground; the colossal is, with its lake.
      expect(flotaDe(s, id), id).toBe(nucleo ? 0 : s.flotaIslaM);
    }
    expect(s.flotaIslaM).toBeGreaterThan(0.5);
    expect(s.flotaIslaM).toBeLessThan(s.flotaM!);
    expect(edificioDe("comandante", "reino")).toMatchObject({ nombre: "Comandante del Gas", agua: edificio("comandante")!.agua });
  });
  it("la tierra que tenía antes sigue, como mapa: nadie viene de ella y tiene sus propias criaturas (Berón 2027-01-01)", () => {
    const t = santuarioGuerra("karakorum")!;
    expect(TIERRAS_ANTERIORES).toContain(t);
    expect(SANTUARIOS_GUERRA).not.toContain(t);
    expect(t.canones).toBe(true);
    expect(edificioDe("comandante", "karakorum")).toBe(edificio("comandante"));
    expect(t.habitats).toHaveLength(santuarioGuerra("reino")!.habitats.length);
    for (const a of TIERRAS_ANTERIORES) {
      expect(quimeraDe(a.escenario)).not.toBe(quimeraDe(a.antes!));
      // What its chimera and its abomination are made of lives there too.
      const suyas = a.habitats.flatMap((h) => h.fauna.map((f) => f.especie as string));
      for (const r of quimeraDe(a.escenario)!.mezcla) expect(suyas).toContain(r.especie);
    }
  });
  it("el oasis: dos colosales desde el principio y, en sus puntos clave, una pareja de minis del agua y del fuego (Berón 2026-12-28)", () => {
    expect(colosalesDe("oasis")).toEqual(["comandante", "comandante-fuego"]);
    const minis = [0, 1, 2, 3].map((i) => comandanteDe("oasis", i));
    expect(new Set(minis.map((m) => m.mini)).size).toBe(3);
    expect(minis[3]).toEqual(minis[0]);
    expect(minis[0]!.nombre).toMatch(/Agua y del Fuego/);
    // Between both, they give what BIO-001's alone, at the price of getting each from its own building.
    const precio = (id: string) => Object.values(edificio(id)!.coste).reduce((s, n) => s + n, 0);
    const porAgua = precio("depuradora") / edificio("depuradora")!.agua!;
    const huerto = edificio("invernadero")!;
    const porEnergia = (precio("invernadero") - huerto.agua! * porAgua) / huerto.produce!.energia!;
    const agua = edificioDe("comandante", "oasis")!.agua!;
    expect(rindeColosal("oasis")).toEqual({ agua, energia: 0, hasta: 0 });
    expect((agua * porAgua + edificio("comandante-fuego")!.produce!.energia! * porEnergia) / (edificio("comandante")!.agua! * porAgua)).toBeCloseTo(1, 1);
    expect(traeClave("oasis")).toEqual(traeClave("polo-dragon"));
  });
  it("el Polo tiene su Comandante Solar y los demás el del Agua, con las mismas reglas salvo lo que da", () => {
    const agua = edificio("comandante")!;
    const sol = edificioDe("comandante", "polo-dragon")!;
    expect(sol.nombre).toBe("Comandante Solar");
    expect(actividadDe("simbiosis", "polo-dragon")!.nombre).toContain("Comandante Solar");
    // The same rules: only its name, its words and what it gives are its own.
    expect({ ...sol, nombre: agua.nombre, da: agua.da, agua: agua.agua }).toEqual(agua);
    // What it gives is worth the same: the water it lacks, in energy and in food, at the price of getting each from its own building.
    const precio = (id: string) => Object.values(edificio(id)!.coste).reduce((s, n) => s + n, 0);
    const porAgua = precio("depuradora") / edificio("depuradora")!.agua!;
    const huerto = edificio("invernadero")!;
    const porEnergia = (precio("invernadero") - huerto.agua! * porAgua) / huerto.produce!.energia!;
    const r = SANTUARIOS_GUERRA.find((s) => s.escenario === "polo-dragon")!.comandante!.rinde;
    const campos = edificio("campos")!;
    const porAlimento = (precio("campos") - campos.agua! * porAgua) / (campos.produce!.alimentos! + campos.produce!.biomasa!);
    expect(r.alimentos).toBeGreaterThan(0);
    expect((r.agua * porAgua + r.energia * r.hasta * porEnergia + r.alimentos! * porAlimento) / (agua.agua! * porAgua)).toBeCloseTo(1, 1);
    // Its strawberries never replace the growing centre, which gives more.
    expect(r.alimentos).toBeLessThan(campos.produce!.alimentos!);
    // Its key places too: half the water BIO-001's bring, the other half in energy, and never dry.
    const c = traeClave("polo-dragon");
    expect(traeClave("sabana")).toEqual({ agua: COMANDANTE.agua, energia: 0 });
    expect(c.agua).toBeGreaterThan(0);
    expect(c.energia).toBeGreaterThan(0);
    expect((c.agua * porAgua + c.energia * porEnergia) / (COMANDANTE.agua * porAgua)).toBeCloseTo(1, 1);
    expect(edificioDe("comandante", "sabana")).toBe(agua);
    expect(edificioDe("biblioteca", "polo-dragon")).toBe(edificio("biblioteca"));
    // One of its own rules has a light model of its own too.
    for (const s of SANTUARIOS_GUERRA) if (s.comandante) expect(s.modelos.comandante, s.escenario).toBeDefined();
  });
});
