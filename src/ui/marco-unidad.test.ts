// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ABOMINACIONES } from "@modules/macrocosmos/data/abominaciones";
import { CATASTROFES } from "@modules/macrocosmos/data/catastrofe";
import { HUMANOS_HEROE, NEVAEH, SOLO_FOTO } from "@modules/macrocosmos/data/heroes";
import { QUIMERAS } from "@modules/macrocosmos/data/quimeras";
import { SANTUARIOS_GUERRA, santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { TITANES } from "@modules/macrocosmos/data/titanes";
import { Partida, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";
import { ROSTROS } from "../adapters/three/bustos";
import { BESTIAS_GUERRA } from "../adapters/three/guerra-completos";
import { modeloDePersona } from "../adapters/three/persona-modelo";
import { CATALOGO_GUARDIANES } from "../guardianes-catalogo";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { htmlMarco, htmlMirado, retratadoAnimal, retratadoDe, type Retratado } from "./marco-unidad";

const partida = (s: string) => new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i} <b>`, santuario: s, ia: false, heroe: "domenica" })), conJefes: true });
const hayCara = (q: Retratado): boolean => {
  switch (q.tipo) {
    case "persona": return !!modeloDePersona(q.nombre);
    case "foto": return !modeloDePersona(q.id) && existsSync(`public/portada/cara-${q.id}.webp`);
    case "maestro": case "animal": return !!figuraDeEspecie(q.especie);
    case "criatura": return !!ROSTROS[q.id];
    case "guardian": return CATALOGO_GUARDIANES.some((e) => e.escenario === q.escenario && e.parte === "guardianes" && !e.id.startsWith("catastrofe-"));
    case "catastrofe": return CATASTROFES.some((c) => c.escenario === q.escenario);
    case "liberado": return !!BESTIAS_GUERRA[q.modelo];
    case "receta": return true;
  }
};

it("quien no tiene modelo entero sale con su foto, y solo ellos", () => {
  expect(HUMANOS_HEROE.map((h) => h.id).filter((id) => !modeloDePersona(id))).toEqual(SOLO_FOTO);
});

describe("el marco de una unidad (Berón 2026-12-30 17:05)", () => {
  it.each(SANTUARIOS_GUERRA.map((s) => s.escenario))("en %s, cada unidad y cada animal tiene su cara", (s) => {
    const p = partida(s);
    const b = p.bandos[0]!;
    const base = p.unidades.find((u) => u.bando === 0 && !u.heroe)!;
    const otra = (mas: Partial<UnidadGuerra>) => ({ ...base, ...mas }) as UnidadGuerra;
    const jefe = { clase: 5, secundario: { id: "x", experiencia: 0, formadas: [], cola: [] } } as unknown as Partial<UnidadGuerra>;
    const todas = [
      ...p.unidades, ...[2, 3].flatMap((c) => Array.from({ length: 6 }, (_, i) => otra({ id: 100 + i, clase: c as 2 | 3, jefe: i }))),
      otra({ clase: 4, jefe: 0 }), otra({ clase: 4, jefe: 1, forma: "gigante" }), otra({ clase: 4, jefe: 1, forma: "catastrofe" }),
      // (Nobody plays level 5 with a side whose final bosses are not chosen yet.)
      ...(santuarioGuerra(s)!.jefes ?? []).flatMap((_, i) => [otra({ ...jefe, jefe: i }), otra({ ...jefe, jefe: i, liberado: true })]),
    ];
    for (const u of todas) expect(hayCara(retratadoDe(p, u, [])), JSON.stringify(retratadoDe(p, u, []))).toBe(true);
    expect(modeloDePersona(NEVAEH.id)).toBeDefined();
    for (const a of p.fauna.animales) expect(hayCara(retratadoAnimal(a)), a.especie).toBe(true);
    expect(b.santuario).toBe(s);
  });
  it("cada quimera, cada abominación y cada titán con mapa de guerra dice dónde está su cara, y tiene su foto mientras llega", () => {
    for (const q of [...QUIMERAS, ...ABOMINACIONES, ...TITANES]) if (SANTUARIOS_GUERRA.some((s) => s.escenario === q.escenario)) {
      expect(ROSTROS[q.id], q.id).toBeDefined();
      expect(existsSync(`public/portada/guardian-${q.id}.webp`), q.id).toBe(true);
    }
    for (const s of SANTUARIOS_GUERRA) expect(existsSync(`public/portada/guardian-catastrofe-${s.escenario}.webp`)).toBe(true);
  });
  it("una quimera enseña a la persona hasta que se libera; un maestro transformado, a su animal (Berón 2027-01-01)", () => {
    const p = partida("sabana");
    const q = p.fauna.animales.find((a) => a.grande === "quimera")!;
    expect(retratadoAnimal(q)).toEqual({ tipo: "criatura", id: q.especie, humana: true });
    expect(retratadoAnimal({ ...q, duelo: { liberado: true } as NonNullable<typeof q.duelo> })).toEqual({ tipo: "criatura", id: q.especie });
    const m = { ...p.unidades.find((u) => !u.heroe)!, clase: 2, especie: "leon" } as UnidadGuerra;
    expect(retratadoDe(p, m, []).tipo).toBe("maestro");
    expect(retratadoDe(p, { ...m, animal: true }, [])).toEqual({ tipo: "animal", especie: "leon" });
  });
  it("de un rival enseña el suyo, sin nada que mandar; los nombres no meten HTML", () => {
    const p = partida("sabana");
    const u = p.unidades.find((x) => x.bando === 1 && x.heroe)!;
    const html = htmlMirado(p, { u }, ["#111111", "#222222"], []);
    expect(html).toContain("--bando:#222222");
    expect(html).toContain("B1 &lt;b&gt;");
    expect(html).not.toMatch(/data-(rol|hechizo)=|data-a="(casa|despedir)"/);
    expect(html).toContain('data-a="cerrar"');
  });
  it("enseña los hechizos pasivos con que nació cada uno, con lo que alcanzan: los de un héroe y una abominación, y ninguno en un animal (Berón 2027-01-01)", () => {
    const p = partida("sabana");
    const de = (q: Parameters<typeof htmlMirado>[1]) => htmlMirado(p, q, ["#111111", "#222222"], []);
    const abominacion = p.fauna.animales.find((a) => a.grande === "abominacion")!;
    for (const html of [de({ u: p.unidades.find((x) => x.bando === 1 && x.heroe)! }), de({ a: abominacion })]) {
      expect(html).toContain("<span>Onda de impacto</span>");
      expect(html).toContain("<span>Protección</span>");
    }
    expect(de({ a: p.fauna.animales.find((a) => !a.grande)! })).not.toContain("Onda de impacto");
  });
  it("bajo el agua solo el guerrero sale con el traje de nado: los demás llevan su uniforme en la burbuja", () => {
    const p = partida("fondo");
    const u = p.unidades.find((x) => x.clase === 1 && !x.heroe && p.terreno.bajoAgua(x.x, x.z)) ?? p.unidades.find((x) => !x.heroe)!;
    p.terreno.bajoAgua = () => true;
    expect(retratadoDe(p, { ...u, profesion: "guerrero" }, [])).toMatchObject({ agua: true });
    expect(retratadoDe(p, { ...u, profesion: "medico" }, [])).toMatchObject({ agua: false });
  });
  it("de varios, no da los números de uno solo", () => {
    const m = { nombre: "3 elegidos", sub: "", nivel: 1, color: "#fff", retratado: { tipo: "animal", especie: "leon" } as const };
    expect(htmlMarco(m)).toContain('data-p="stats"');
    expect(htmlMarco({ ...m, varios: true })).not.toContain('data-p="stats"');
  });
});
