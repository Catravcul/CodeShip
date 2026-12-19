import { describe, expect, it } from "vitest";
import { FORMA_HUMANA_EMBLEMAS } from "@modules/fauna/domain/emblema";
import { WORLD_SCALE } from "@core/scale";
import { claseDe, faltanEnPersonajes, personajesDe, type Personaje } from "./personajes";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { MAESTROS_S1 } from "@modules/sanctuary-one/data/maestros";
import { personRule } from "@modules/sanctuary-one/data/overrides";
import { buildS1Layout } from "@modules/sanctuary-one/data/layout";
import { JORNADA_S1_ENTRENO } from "@modules/sanctuary-one/data/jornada";
import { censoS1 } from "@modules/sanctuary-one/application/personajes";
import { censoS2, censoS3 } from "@modules/aerial-sanctuary/application/personajes";
import { ABEJAS_EN_ROTACION, JORNADA_S2, JORNADA_S3 } from "@modules/aerial-sanctuary/application/rotacion";
import { TRAINERS } from "@modules/aerial-sanctuary/data/trainers";
import { EMBLEMA_S2, MAESTROS, MAESTROS_S2 } from "@modules/aerial-sanctuary/data/maestros";
import { PERSONAL_PN } from "@modules/aerial-sanctuary/data/planta-nuclear";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { inHallScene } from "@modules/aerial-sanctuary/data/montana";
import { mapaDelNivel } from "@modules/aerial-sanctuary/application/ligado-s23";
import { zonaDeArea } from "@modules/aerial-sanctuary/data/reino-nubes";
import { DRAGON_AREA } from "@modules/aerial-sanctuary/data/dragon";

/**
 * D153 (T116): «PERSONAJES» SINCRONIZADOS EN TODOS LOS SANTUARIOS. Berón 2026-12-14: «además no lo veo en personajes, eso
 * también debería tener su test, para que humanos, maestros, emblemas y protectores siempre se sincronizen no?». El censo
 * de cada santuario sale de sus registros; aquí se comprueba, registro a registro, que nadie queda fuera, que cada
 * santuario de la tabla de emblemas y protectores tiene los suyos y que «Personajes» los pone a todos aunque la escena
 * no sepa dónde está alguno. Las naves (el 6) no tienen más que a Doménica: nada que listar.
 */
const sinTilde = (s: string): string => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const nacidos = Array.from({ length: ABEJAS_EN_ROTACION }, (_, i) => i + 1);
const SANTUARIOS: readonly { readonly n: number; readonly nombre: string; readonly censo: readonly Personaje[]; readonly partes: number; readonly registros: Readonly<Record<string, readonly string[]>> }[] = [
  {
    n: 1,
    nombre: "1 Terrestre",
    censo: censoS1([1, 2]),
    // K7 (B6, B7): the ice sanctuary and its second area (today the Serengeti; data/segunda-area.ts).
    partes: 2,
    registros: {
      "personal (STAFF)": STAFF.filter((q) => !personRule(q).oculto),
      "maestros (MAESTROS_S1)": MAESTROS_S1.map((m) => m.id),
      "la jornada del 1": JORNADA_S1_ENTRENO.miembros.map((m) => m.id).filter((id) => !personRule(id).oculto),
    },
  },
  {
    n: 2,
    nombre: "2 Marino",
    censo: censoS2(),
    partes: 2,
    registros: { "maestros (MAESTROS_S2)": MAESTROS_S2.map((m) => m.id), "el emblema (EMBLEMA_S2)": [EMBLEMA_S2.id], "la planta (PERSONAL_PN)": PERSONAL_PN.quienes, "la jornada del 2": JORNADA_S2.miembros.map((m) => m.id) },
  },
  {
    n: 3,
    nombre: "3 Aéreo (reino e isla)",
    censo: censoS3(nacidos),
    partes: 2,
    registros: { "entrenadoras (TRAINERS)": TRAINERS.map((t) => t.id), "maestros (MAESTROS)": MAESTROS.map((m) => m.id), "la jornada del 3": JORNADA_S3.miembros.map((m) => m.id) },
  },
];

describe("D153 (T116): humanos, maestros, emblemas y protectores, siempre en «Personajes»", () => {
  for (const S of SANTUARIOS) {
    describe(`santuario ${S.nombre}`, () => {
      it("cada miembro de cada registro está en su censo, sin repetir", () => {
        const registro = new Set(S.censo.map((p) => p.registro));
        for (const [que, ids] of Object.entries(S.registros)) for (const id of ids) expect(registro.has(id), `${id} (${que}) no sale en Personajes`).toBe(true);
        const ids = S.censo.map((p) => p.id);
        expect(new Set(ids).size).toBe(ids.length);
      });

      it("tiene su emblema (en forma animal y humana) y un protector por parte (D163: dos partes, un guardián en cada una)", () => {
        expect(S.censo.some((p) => p.clase === "emblema" && p.forma === "animal")).toBe(true);
        // O4 (Berón 2026-12-16): no human form for now (FORMA_HUMANA_EMBLEMAS); with it back, each sanctuary has its emblem's.
        if (FORMA_HUMANA_EMBLEMAS) expect(S.censo.some((p) => p.clase === "emblema" && p.forma === "humana")).toBe(true);
        expect(S.censo.filter((p) => p.clase === "protector").length).toBe(S.partes);
        expect(S.censo.some((p) => p.clase === "humano")).toBe(S.n !== 2 || PERSONAL_PN.quienes.length > 0);
        expect(S.censo.some((p) => p.clase === "maestro")).toBe(true);
      });

      it("«Personajes» los pone a todos, también a quien la escena no sabe situar (en su casa)", () => {
        const filas = personajesDe([...S.censo, S.censo[0]!], () => undefined, () => ({ x: 0, y: 0, z: 0 }));
        expect(faltanEnPersonajes(S.censo, filas)).toEqual([]);
        expect(filas.length).toBe(S.censo.length);
        for (const f of filas) expect(f.desc).toMatch(/Humano|Maestro|Emblema|Protector/);
      });
    });
  }

  it("cada santuario de la tabla de emblemas y protectores (docs) lleva aquí su emblema y su protector", async () => {
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { readFileSync } = (await import("node:fs")) as { readFileSync(p: string, e: string): string };
    const doc = readFileSync("docs/design/emblemas-y-protectores.md", "utf8");
    const filas = doc.split("\n").filter((l: string) => /^\| \d [A-ZÁÉ]/.test(l)).map((l: string) => l.split("|").map((c: string) => sinTilde(c.trim())));
    expect(filas.length).toBeGreaterThanOrEqual(3);
    for (const f of filas) {
      const n = Number(f[1]!.split(" ")[0]);
      const S = SANTUARIOS.find((x) => x.n === n);
      expect(S, `santuario ${n}: su censo de Personajes falta en personajes.test.ts`).toBeDefined();
      const nombre = (p: Personaje) => sinTilde(p.nombre.replace(/^(el|la) | \(.*\)$/gi, ""));
      // D163: every emblem and every protector (one per part) is in its row.
      for (const e of S!.censo.filter((p) => p.clase === "emblema" && p.forma === "animal")) expect(f[2], `santuario ${n}: emblema`).toContain(nombre(e));
      for (const p of S!.censo.filter((q) => q.clase === "protector")) expect(f[4], `santuario ${n}: protector`).toContain(nombre(p));
    }
  });

  it("el 1: cada humano y maestro de su censo tiene su figura en el plano (la escena lo sitúa)", () => {
    const L = buildS1Layout();
    const personas = new Set(L.instances.filter((i) => i.model === "persona" && i.name).map((i) => i.name!));
    for (const p of censoS1().filter((q) => q.clase === "humano")) expect(personas.has(p.id), p.id).toBe(true);
  });

  it("el 2 y el 3: el sitio de cada emblema y protector está en el Mapa de su santuario (y el dragón, en el reino: D152)", () => {
    const nave = buildLayout(WORLD_SCALE, "nave");
    const nubes = buildLayout(WORLD_SCALE, "nubes");
    const m2 = new Set(mapaDelNivel(nave, 2, inHallScene).map((a) => a.id));
    const m3 = new Set(mapaDelNivel(nubes, 3, inHallScene).map((a) => a.id));
    for (const p of censoS2()) if ("area" in p && p.area) expect(m2.has(p.area), `${claseDe(p)} ${p.nombre}: ${p.area}`).toBe(true);
    for (const p of censoS3(nacidos)) if ("area" in p && p.area) expect(m3.has(p.area), `${claseDe(p)} ${p.nombre}: ${p.area}`).toBe(true);
    const suelo = (x: number, z: number) => {
      for (const g of nubes.world.grounds ?? []) {
        const y = g.heightAt(x, z);
        if (y !== undefined) return y;
      }
      return undefined;
    };
    expect(zonaDeArea(nubes.areas.find((a) => a.id === DRAGON_AREA)!, suelo)).toBe("reino");
  }, 60_000);
});

describe("H7: la imagen de cada fila de «Personajes»", () => {
  it("cada humano, su cara; cada maestro, emblema y protector, la figura de su especie en la librería de morfología", async () => {
    const { figuraDeEspecie: morfologia } = await import("@modules/fauna/data/morfologia");
    const { retratoDe } = await import("./personajes");
    const sin: string[] = [];
    for (const s of SANTUARIOS)
      for (const p of s.censo) {
        const r = retratoDe(p);
        if (p.clase === "humano") expect(r.tipo).toBe("humano");
        else if (r.tipo !== "especie" || !r.especies.some((e) => morfologia(e))) sin.push(`${s.nombre}: ${p.nombre} (${p.registro})`);
      }
    expect(sin).toEqual([]);
  });
});
