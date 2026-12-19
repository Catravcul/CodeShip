import { describe, expect, it } from "vitest";
import { buildLayout } from "../data/layout";
import { s3AreaCategory } from "./area-category";

describe("las categorías de Áreas del santuario 3", () => {
  const L = buildLayout(1);
  it("cada área tiene una, y hay más de una por isla con edificios", () => {
    const cats = new Set(L.areas.map(s3AreaCategory));
    expect([...cats].sort()).toEqual(["Exterior", "Instalaciones", "Pisos", "Troncos"]);
  });
  it("las salas reales de la isla de entrenamiento son Instalaciones; la isla y el helipuerto, Exterior", () => {
    const t = L.areas.filter((a) => a.island === "entrenamiento");
    expect(t.filter((a) => s3AreaCategory(a) === "Instalaciones").length).toBeGreaterThan(5);
    expect(s3AreaCategory(t.find((a) => a.id === "entrenamiento:helipuerto")!)).toBe("Exterior");
  });
  it("dentro de la montaña, las bases y pisos de los edificios son Pisos; las compuertas, sus túneles y el lago, Exterior; las salas, Instalaciones", () => {
    const of = (id: string) => s3AreaCategory(L.areas.find((a) => a.id === id)!);
    expect([of("servicios:piso-2"), of("astronautas:piso-especial")]).toEqual(["Pisos", "Pisos"]);
    expect([of("entrenamiento:compuerta-sur"), of("entrenamiento:compuerta-sur:tunel"), of("entrenamiento:lago")]).toEqual(["Exterior", "Exterior", "Exterior"]);
    expect([of("entrenamiento:residencia"), of("entrenamiento:nbl"), of("entrenamiento:centrifuga")]).toEqual(["Instalaciones", "Instalaciones", "Instalaciones"]);
  });
});

describe("H2: los chips de los lugares de interés (Berón 2026-12-15)", () => {
  it("cada sitio en el grupo de lo que se hace allí", async () => {
    const { chipInteres } = await import("./area-category");
    expect(chipInteres("Restaurante")).toBe("Autocuidado");
    expect(chipInteres("Hospital")).toBe("Autocuidado");
    expect(chipInteres("Residencia de la tripulación")).toBe("Autocuidado");
    expect(chipInteres("Hospital veterinario")).toBe("Producción y talleres");
    expect(chipInteres("Gimnasio")).toBe("Entrenamiento");
    expect(chipInteres("Simulador de Crew Dragon")).toBe("Entrenamiento");
    expect(chipInteres("Biblioteca")).toBe("Estudio y ciencia");
    expect(chipInteres("Fábrica · motores · Torre de la Starship")).toBe("Lanzamiento y fábrica");
    expect(chipInteres("El dragón (protector)")).toBe("Criaturas");
    expect(chipInteres("Huerto")).toBe("Producción y talleres");
    // El 1 (T127): el globo del cerdo, los casquetes y el mar.
    expect(chipInteres("El globo de agua")).toBe("Criaturas");
    expect(chipInteres("Casquete Norte (la aldea)")).toBe("Exterior");
    expect(chipInteres("Isla de tierra: Sur")).toBe("Exterior");
    expect(chipInteres("El mar de las ballenas")).toBe("Exterior");
  });
});
