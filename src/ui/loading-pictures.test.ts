import { describe, expect, it } from "vitest";
import { LEVELS } from "@modules/levels/data/levels";
import { DESTINOS_COMPUERTA_AREA, PORTADAS, TITULO, portadaDe } from "./loading-pictures";

describe("pantallas de carga: todos los santuarios equivalentes (Berón 2026-11-25, reglas.md §5.3)", () => {
  it("cada nivel que se juega tiene su portada, con su número y su nombre", () => {
    for (const l of LEVELS.filter((q) => q.state === "jugable")) {
      expect(PORTADAS[l.id].length, l.id).toBeGreaterThan(0);
      expect(TITULO[l.id]).toContain(String(l.number));
      expect(TITULO[l.id]).toContain(l.name.replace(/^Santuario /, "").slice(0, 4));
    }
  });

  it("A7 (Berón 2026-12-15: «imagen por área de sanctuary»): cada área de cada santuario con su portada y su guardián", () => {
    const areas = (id: keyof typeof PORTADAS) => PORTADAS[id].map((p) => p.area);
    // El 3: sus dos zonas (nivel-escena.ts ZonaEscena); el 2: la nave y la escena tras cada compuerta (data/compuertas.ts).
    expect(areas("aereo")).toEqual(["reino", "isla", "nubes"]);
    expect(areas("marino")).toEqual(["nave", ...Object.values(DESTINOS_COMPUERTA_AREA)]);
    expect(areas("terrestre")).toEqual(["polo-dragon", "terreno-polar", "sabana", "selva", "earth-medium"]);
    expect(portadaDe("terrestre", "selva")!.guardian).toBe("anaconda");
    expect(portadaDe("terrestre", "sabana")!.guardian).toBe("deinoterio");
    expect(portadaDe("aereo", "reino")!.guardian).toBe("dragon");
    expect(portadaDe("aereo", "isla")!.guardian).toBe("quetzalcoatlus");
    expect(portadaDe("aereo", "nubes")!.guardian).toBe("dragon");
    expect(portadaDe("marino", "nave")!.guardian).toBe("kraken");
    expect(portadaDe("marino", "planta")!.guardian).toBe("kraken");
    expect(portadaDe("marino", "fondo")!.guardian).toBe("ichthyotitan");
    // Where a new game of the 1 starts (its initiation): the pole of the dragon.
    expect(portadaDe("terrestre")!.guardian).toBe("dragon-hielo");
    expect(areas("subterraneo")).toEqual(["oasis"]);
    expect(portadaDe("subterraneo")!.guardian).toBe("dragon-oasis");
    expect(areas("sol")).toEqual(["fotosfera", "ring"]);
    // The 6 has no guardian yet, nor the 8 (D167: its protector is Berón's to define, pendientes.md I7).
    for (const l of LEVELS.filter((q) => q.state === "jugable" && q.id !== "espacio" && q.id !== "sol"))
      for (const p of PORTADAS[l.id]) {
        expect(p.guardian, `${l.id}/${p.area}`).toBeDefined();
        expect(p.nombre.length).toBeGreaterThan(3);
      }
    // Un área que no existe: la primera (donde empieza una partida nueva).
    expect(portadaDe("aereo", "nada")!.area).toBe("reino");
  });

  it("cada dibujo es un SVG con nombre accesible y sus ids propios (no choca con los de otro)", () => {
    const ids = new Map<string, string>();
    for (const [level, ps] of Object.entries(PORTADAS))
      for (const p of ps) {
        expect(p.svg).toMatch(/<svg viewBox="0 0 360 300" role="img" aria-label="[^"]{20,}"/);
        expect(p.svg).not.toContain("undefined");
        expect(p.svg).not.toContain("NaN");
        for (const [, id] of p.svg.matchAll(/ id="([^"]+)"/g)) {
          expect(ids.get(id!), `${id} en ${level}/${p.area} y ${ids.get(id!)}`).toBeUndefined();
          ids.set(id!, `${level}/${p.area}`);
        }
      }
  });
});
