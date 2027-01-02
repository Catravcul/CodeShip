import { describe, expect, it } from "vitest";
import { ESCENARIOS } from "@modules/levels/data/escenarios";
import { PROTECCIONES_SANTUARIOS } from "@modules/protecciones/data/protecciones";

/**
 * GUARDA (Berón 2026-12-17 11:25: «se supone que debemos tener uno que pida la creación de la barrera en cada
 * escenario… el área debe estar limitada como una esfera»). Cada escenario del mapa del mundo tiene su protección en
 * `protecciones.ts`: hecha (con su escena que la monta), sin borde abierto (un interior: su porqué) o, solo las que ya
 * esperaban, propuesta. Un escenario nuevo sin la suya hace fallar esta prueba.
 */
const PROTECCION_DE: Readonly<Record<string, string>> = { fotosfera: "sol", "polo-dragon": "polo", "terreno-polar": "polo", sabana: "sab-map" };

/** Las que aún son propuesta (no crece: al hacerla, se borra de aquí). */
const PROPUESTAS_ABIERTAS: ReadonlySet<string> = new Set(["espacio", "fotosfera"]);

/** Dónde se monta cada protección hecha (el texto que lo prueba). */
const MONTADA: Readonly<Record<string, { archivo: string; usa: RegExp }>> = {
  "sab-map": { archivo: "src/sabana.ts", usa: /new ProteccionEscena\("sab-map"/ },
  selva: { archivo: "src/selva.ts", usa: /LIMITE_SELVA/ },
  "earth-medium": { archivo: "src/earth-medium.ts", usa: /new ProteccionEscena\("earth-medium"/ },
  polo: { archivo: "src/polo.ts", usa: /new ProteccionEscena\("polo"/ },
  nubes: { archivo: "src/nubes-abierto.ts", usa: /new ProteccionEscena\("nubes"/ },
  oasis: { archivo: "src/oasis.ts", usa: /new ProteccionEscena\("oasis"/ },
  fondo: { archivo: "src/fondo-hadal.ts", usa: /barreraDe\("fondo"\)/ },
  reino: { archivo: "src/aerial-sanctuary.ts", usa: /new ProteccionEscena\(/ },
  isla: { archivo: "src/aerial-sanctuary.ts", usa: /new ProteccionEscena\(/ },
};

describe("cada escenario tiene su barrera", () => {
  for (const e of ESCENARIOS)
    it(`${e.id}: su protección existe y, si está hecha, su escena la monta`, async () => {
      const id = PROTECCION_DE[e.id] ?? e.id;
      const p = PROTECCIONES_SANTUARIOS.find((q) => q.id === id);
      expect(p, `falta la protección de «${e.id}» en modules/protecciones/data/protecciones.ts`).toBeDefined();
      if (p!.estado === "propuesta") {
        expect(PROPUESTAS_ABIERTAS.has(e.id), `«${e.id}» necesita su barrera hecha, no solo propuesta`).toBe(true);
        return;
      }
      if (p!.estado === "no-hace-falta") {
        expect(p!.porque).toMatch(/no tiene borde abierto/);
        return;
      }
      const m = MONTADA[id];
      expect(m, `falta en MONTADA dónde se monta «${id}»`).toBeDefined();
      // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
      const { readFileSync } = (await import("node:fs")) as { readFileSync(p: string, e: string): string };
      expect(readFileSync(m!.archivo, "utf8")).toMatch(m!.usa);
    });
});
