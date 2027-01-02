// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { normaliza } from "@modules/personajes/domain/receta";
import { ABOMINACIONES } from "./abominaciones";
import { FORMAS_HUMANAS, formaHumana } from "./formas-humanas";
import { QUIMERAS } from "./quimeras";
import { TITANES } from "./titanes";

const DE: Readonly<Record<string, readonly string[]>> = Object.fromEntries([
  ...[...QUIMERAS, ...ABOMINACIONES].map((q) => [q.id, q.mezcla.map((m) => m.especie)]),
  ...TITANES.map((t) => [t.id, t.rasgos.map((r) => r.rasgo)]),
]);

describe("la forma humana de quimeras, abominaciones y titanes (Berón 2027-01-01)", () => {
  it("la tienen todas, y nadie más", () => {
    expect(FORMAS_HUMANAS.map((f) => f.id).sort()).toEqual(Object.keys(DE).sort());
  });
  it.each(Object.keys(DE))("%s: un distintivo de cada cosa de la que está hecha, y ninguno de fuera", (id) => {
    const { distintivos } = formaHumana(id)!;
    const suyos = new Set(distintivos.map((d) => d.de));
    for (const x of DE[id]!) expect(suyos, x).toContain(x);
    // (A titan, also of its world itself.)
    const astro = TITANES.find((t) => t.id === id)?.astro;
    for (const x of suyos) expect([...DE[id]!, astro]).toContain(x);
    expect(new Set(distintivos.map((d) => d.tipo)).size).toBe(distintivos.length);
  });
  it("cada una tiene su modelo ligero y su cara; las de la fosa, también nadando", () => {
    for (const { id } of FORMAS_HUMANAS)
      for (const x of [`modelos/guerra/${id}-humano.glb.gz`, `portada/cara-${id}.webp`, ...(id.endsWith("-fondo") ? [`modelos/guerra/${id}-humano-agua.glb.gz`] : [])]) expect(existsSync(`public/${x}`), x).toBe(true);
  });
  it("cada receta es de las que se pueden construir, y no hay dos iguales", () => {
    for (const f of FORMAS_HUMANAS) expect(normaliza({ ...f.receta }), f.id).toMatchObject(f.receta);
    expect(new Set(FORMAS_HUMANAS.map((f) => JSON.stringify(f.receta))).size).toBe(FORMAS_HUMANAS.length);
  });
});
