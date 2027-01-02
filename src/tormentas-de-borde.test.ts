// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PROTECCIONES_SANTUARIOS } from "@modules/protecciones/data/protecciones";
import { AREA2_S1 } from "@modules/sanctuary-one/data/segunda-area";

/**
 * O17 (Berón 2026-12-16 21:41: «quizás todos los escenarios deberían ser así… un filtro de cámara»): cada protección
 * hecha tiene su tormenta en la pantalla, y la escena que la tiene la monta: las de anillo con `ProteccionEscena` (que
 * dibuja `TormentaPantalla`), el fondo del 2 con `TormentaPantalla` directamente (su turbidez). Una protección nueva sin
 * su escena aquí, o una escena que deja de montarla, falla.
 */
const ESCENAS: Readonly<Record<string, { readonly archivo: string; readonly usa: RegExp }>> = {
  sabana: { archivo: "src/s1-segunda-area.ts", usa: /new ProteccionEscena\(B\.id/ },
  reino: { archivo: "src/aerial-sanctuary.ts", usa: /new ProteccionEscena\(ZONA/ },
  isla: { archivo: "src/aerial-sanctuary.ts", usa: /new ProteccionEscena\(ZONA/ },
  "earth-medium": { archivo: "src/earth-medium.ts", usa: /new ProteccionEscena\("earth-medium"/ },
  polo: { archivo: "src/polo.ts", usa: /new ProteccionEscena\("polo"/ },
  "sab-map": { archivo: "src/sabana.ts", usa: /new ProteccionEscena\("sab-map"/ },
  nubes: { archivo: "src/nubes-abierto.ts", usa: /new ProteccionEscena\("nubes"/ },
  oasis: { archivo: "src/oasis.ts", usa: /new ProteccionEscena\("oasis"/ },
  fondo: { archivo: "src/fondo-hadal.ts", usa: /new TormentaPantalla\(s, barreraDe\("fondo"\)\.tormenta/ },
};
const leer = (f: string): string => readFileSync(f, "utf8") as string;

describe("O17: la tormenta del borde, en cada escena con protección", () => {
  // The selva's has no wall to draw: its mist thickens instead (src/selva.ts, bosque-en-circulos.ts).
  const hechas = PROTECCIONES_SANTUARIOS.filter((p) => p.estado === "hecha" && !p.circulos && !p.guardada);

  it("cada protección hecha tiene su vista de tormenta y su escena registrada aquí", () => {
    expect(hechas.filter((p) => !p.tormenta).map((p) => p.id)).toEqual([]);
    expect(hechas.filter((p) => !ESCENAS[p.id]).map((p) => p.id), "protecciones sin escena en src/tormentas-de-borde.test.ts").toEqual([]);
    expect(AREA2_S1.id).toBe("sabana");
  });

  it("la escena común de las de anillo dibuja la tormenta en la pantalla (sin las columnas de antes)", () => {
    const comun = leer("src/adapters/three/proteccion-escena.ts");
    expect(comun).toMatch(/new TormentaPantalla\(/);
    expect(comun).not.toMatch(/TorbellinosVista/);
  });

  for (const [id, e] of Object.entries(ESCENAS))
    it(`${id}: su escena la monta`, () => {
      expect(leer(e.archivo)).toMatch(e.usa);
    });
});
