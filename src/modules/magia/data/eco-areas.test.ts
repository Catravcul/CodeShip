// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AREAS_DE_NIVEL } from "@modules/catalogos/data/en-escena";
import { ECO_AREAS } from "./eco-areas";

/**
 * GUARDA (2026-12-16, Berón: «¿es posible arreglar el hechizo de eco para que funcione en todos lugares/plataformas y
 * criaturas?»): toda área del catálogo dice qué da eco y su escena lo da de verdad (suelo o formas, y seres con cuerpo);
 * el grimorio pasa al eco las mallas de los seres. docs/guardas.md.
 */
const fuente = (ruta: string): string => readFileSync(ruta, "utf8") as string;

describe("el eco en todas partes (guarda)", () => {
  const areas = Object.values(AREAS_DE_NIVEL).flat();

  it("cada área de cada nivel tiene su fila en ECO_AREAS", () => {
    for (const a of areas) expect(ECO_AREAS[a], a).toBeDefined();
  });

  it("un área con grimorio da suelo o formas, y seres con su cuerpo", () => {
    for (const a of areas) {
      const e = ECO_AREAS[a];
      if ("sinGrimorio" in e) {
        expect(e.sinGrimorio.length, a).toBeGreaterThan(10);
        continue;
      }
      const src = fuente(e.escena);
      if (e.sinEco) {
        // No se dibuja allí: lo dice en pantalla al encenderla.
        expect(src, a).toContain(`sinEco: "${e.sinEco}"`);
        continue;
      }
      expect(e.seres.length, a).toBeGreaterThan(0);
      // Su suelo: el de su `mar` (los elementales), el suyo propio o el del fondo.
      expect(/\bmar: \(\) =>|ecoSuelo:|suelo: /.test(src), `${a}: suelo`).toBe(true);
      // Sus formas sólidas (lo construido, las rocas, la nave) o, en el fondo, su terreno.
      expect(/ecoFormas: |suelo: alturaFosa/.test(src), `${a}: formas`).toBe(true);
      // Los seres sobre su cuerpo: su malla (`objeto`), los cuerpos de la escena o sus rebaños instanciados.
      expect(/objeto[:,]|ecoSeres: |ecoCuerpos: |seres\(\)/.test(src), `${a}: seres con cuerpo`).toBe(true);
    }
  });

  it("en las escenas del 1 y el 3, los rebaños y los cuerpos grandes; en la sabana, el grimorio de la jugadora", () => {
    const s1 = fuente("src/sanctuary-one.ts");
    expect(s1).toContain("ecoCuerpos: ");
    expect(s1).toContain("ecoSeres: ");
    expect(s1).toMatch(/grimorio\.cambiarEscena\(a2\.scene, entornoArea2\(a2\)\)/);
    expect(s1).toMatch(/GamePad\.use\(root, "s1-segunda-area", \{\s*grimorio: grimorio\.pad\(\)/);
    const s3 = fuente("src/aerial-sanctuary.ts");
    expect(s3).toContain("ecoCuerpos: ");
    expect(s3).toMatch(/ecoSeres: .*dragon\?\.root/);
    const area = fuente("src/s1-segunda-area.ts");
    for (const m of ["seres()", "mar()", "formasEco(", "despegar()", "aterrizar()", "pies()"]) expect(area, m).toContain(m);
  });

  it("el grimorio pasa al eco el cuerpo de cada ser, su suelo (o el de su mar), sus formas y sus rebaños", () => {
    const g = fuente("src/grimorio-jugadora.ts");
    expect(g).toContain("blancoDeSer(q, conCuerpos)");
    expect(g).toContain("alturaEco(mar, x, z, ojos.y)");
    expect(g).toContain("formas: (o: V3, a: number) => this.e.ecoFormas!(o, a)");
    expect(g).toContain("cuerpos: () => this.e.ecoCuerpos!()");
  });
});
