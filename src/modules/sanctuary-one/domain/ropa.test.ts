import { describe, expect, it } from "vitest";
import { BUCEO, NUCLEAR, greekOutfit, workOutfit } from "./ropa";

describe("la ropa: la del trabajo de cada piso y la de cada época (Berón 2026-11-24)", () => {
  it("cada oficio con su ropa", () => {
    expect(workOutfit("hospital")?.hat?.kind).toBe("quirofano");
    expect(workOutfit("restaurante")?.hat?.kind).toBe("cocinero");
    expect(workOutfit("laboratorios")?.coat).toBeDefined();
    expect(workOutfit("construccion")?.hat?.kind).toBe("casco");
    expect(workOutfit("gimnasio")?.shorts).toBe(true);
    expect(workOutfit("habitaciones-1")).toBeUndefined();
    // the modelled uniforms of Berón's sheets
    expect(workOutfit("hospital")?.uniforme).toBe("quirofano");
    expect(workOutfit("laboratorios")?.uniforme).toBe("medico");
    expect(workOutfit("restaurante")?.uniforme).toBe("cocina");
    expect(workOutfit("construccion")?.uniforme).toBe("obra");
    expect(workOutfit("gimnasio")?.uniforme).toBe("entrenamiento");
    expect(workOutfit("hospital-urgencias")?.uniforme).toBe("sanitario");
    expect(workOutfit("hospital-quirofanos")?.uniforme).toBe("quirofano");
    expect(workOutfit("mecanica-garaje")?.uniforme).toBe("mecanico");
    expect(workOutfit("garaje-submarino")?.uniforme).toBe("mecanico");
    expect(workOutfit("taller-paneles")?.uniforme).toBe("electricista");
    expect(workOutfit("campos-huerto")?.uniforme).toBe("huerto");
    // the v2 sheets: médico y veterinario, informática, guardias y cuidadores
    expect(workOutfit("hospital-veterinario")?.uniforme).toBe("medico");
    expect(workOutfit("biologia-cultivo")?.uniforme).toBe("medico");
    expect(workOutfit("informatica")?.uniforme).toBe("informatica");
    expect(workOutfit("guardia")?.uniforme).toBe("guardias");
    expect(workOutfit("asambleas-guardia")?.uniforme).toBe("guardias");
    // in the restaurant some cook and some wait at table, always the same ones
    const roles = new Set(["Karen", "Goluis", "Alicita", "Gohageneis", "Andrea"].map((n) => workOutfit("restaurante", n)?.uniforme));
    expect(roles).toEqual(new Set(["cocina", "camarero"]));
    expect(workOutfit("restaurante", "Karen")).toBe(workOutfit("restaurante", "Karen"));
    // the wetsuit, for swimming up the water trunks
    expect(BUCEO.uniforme).toBe("buceo");
  });

  it("la planta nuclear junto a la nave del fondo marino tiene su traje (PER-001.10)", () => {
    expect(NUCLEAR.uniforme).toBe("nuclear");
    expect(workOutfit("planta-nuclear")).toBe(NUCLEAR);
    expect(workOutfit("central-nuclear")).toBe(NUCLEAR);
    expect(workOutfit("planta-atomica")).toBe(NUCLEAR);
  });
  it("en la Atenas de Platón, quitón y manto; para ejercitarse, la exomis", () => {
    expect(greekOutfit({ feminine: true }).robe?.long).toBe(true);
    expect(greekOutfit({ what: "ejercicio" }).label).toMatch(/Exomis/);
    expect(greekOutfit({}).cloak).toBeDefined();
  });
});
