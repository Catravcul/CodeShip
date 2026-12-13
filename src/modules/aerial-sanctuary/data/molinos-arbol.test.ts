import { describe, expect, it } from "vitest";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import { buildLayout } from "./layout";
import { CAPA_ISLA } from "./reino-nubes";
import { CARA_HELICE, CHORRO, DEMANDA_S3_KW, ESCALA_MOLINO, MOLINO, N_MOLINOS, POTENCIA_A_40KM_KW, POTENCIA_BAJA_KW, POTENCIA_MEDIANA_KW, POTENCIA_MOLINO_KW, RHO_CHORRO, SITIOS_MOLINO, VIENTO_NOMINAL_CHORRO, buildMolinos, molinoSpecs } from "./molinos-arbol";
import { CAUDAL_TOTAL, CHORRO_PELTON_MS, HIDRAULICA, HORAS_DE_RESERVA, KW_CENTRAL, KWH_BAJAR_M3, KWH_SUBIR_M3, PELTON } from "./hidraulica-s3";

describe("los molinos-árbol (T90, D115)", () => {
  it("el rotor es el Dongfang de 26 MW (310 m, palas de 153 m) y en el chorro (10 km, ISA) llega a su generador", () => {
    expect(MOLINO.rotor.value.rotorM).toBeGreaterThanOrEqual(310);
    expect(MOLINO.palaM.value).toBe(153);
    expect(CHORRO.alturaM.value).toBe(10000);
    expect(RHO_CHORRO).toBeCloseTo(0.4135, 3);
    expect(POTENCIA_MOLINO_KW).toBe(26000);
    expect(VIENTO_NOMINAL_CHORRO).toBeLessThan(CHORRO.vientoMs.value);
    // Even in the low 5 % over Japan it gives most of it; at 40 km, the same wind gives little.
    expect(POTENCIA_MEDIANA_KW).toBe(26000);
    expect(POTENCIA_BAJA_KW).toBeGreaterThan(15000);
    expect(POTENCIA_A_40KM_KW).toBeLessThan(0.08 * 26000);
  });
  it("cuántos: los que pide la demanda del 3 (~1 MW) más uno de reserva", () => {
    expect(DEMANDA_S3_KW.value).toBeGreaterThan(500);
    expect(N_MOLINOS).toBe(2);
    expect(molinoSpecs("reino")).toHaveLength(N_MOLINOS);
  });
  it("sobre el mar, lejos de la isla y a más de 7 rotores entre sí", () => {
    const N = buildLayout(1.5, "nubes");
    const suelo = (x: number, z: number) => N.world.grounds?.map((g) => g.heightAt(x, z)).find((y) => y !== undefined);
    for (const m of buildMolinos("isla", 1.5).mecanismos) {
      expect(suelo(m.tronco.x, m.tronco.z), m.id).toBeUndefined();
      for (const dz of [-m.rotorR, 0, m.rotorR]) expect(suelo(m.hub.x, m.hub.z + dz), m.id).toBeUndefined();
    }
    const [a, b] = SITIOS_MOLINO;
    expect(Math.hypot(a!.x - b!.x, a!.z - b!.z)).toBeGreaterThan(7 * MOLINO.rotor.value.rotorM);
  });
  it("en la isla: su base en el mar, la columna sube y se pierde en las nubes, y la hélice entera bajo su base", () => {
    const M = buildMolinos("isla", 1.5);
    for (const t of M.torres.towers) expect(t.column).toBeGreaterThan(CAPA_ISLA.cima);
    expect(M.torres.world.floors.some((f) => f.area.startsWith("base:") && f.y === 0)).toBe(true);
    for (const m of M.mecanismos) {
      expect(m.hub.y + m.rotorR).toBeLessThan(CAPA_ISLA.base);
      expect(m.hub.y - m.rotorR).toBeGreaterThan(300);
      // The rotor turns in front of its own face (the west), clear of the trunk.
      expect(m.hub.x).toBeLessThan(m.tronco.x - m.tronco.half);
    }
    // Hub at 1:9: 9,2 km, in the band of 8–10 km.
    expect(ESCALA_MOLINO.hubIsla * CAPA_ISLA.escala).toBeGreaterThan(8000);
    expect(M.torres.world.floors.filter((f) => f.area.includes(":piso-"))).toHaveLength(0);
  });
  it("en el reino: su parte alta con sus pisos en las otras tres caras, nada bajo el corte, la cara de la hélice libre", () => {
    const M = buildMolinos("reino", 1.5);
    const pisos = M.torres.world.floors.filter((f) => /:piso-\d+$/.test(f.area) && f.id === f.area);
    expect(pisos).toHaveLength(3 * N_MOLINOS);
    expect(Math.min(...M.torres.world.floors.map((f) => f.y))).toBeGreaterThanOrEqual(ESCALA_MOLINO.corteReino);
    expect(M.torres.world.floors.some((f) => f.area.startsWith("base:"))).toBe(false);
    expect(CARA_HELICE).toBe(3);
    for (const t of M.torres.towers)
      for (const f of t.floors) expect(f.rect.x1, `${t.id} ${f.name}`).toBeGreaterThan(t.x - TRUNK_HALF - 1);
    expect(M.torres.instances.length).toBeGreaterThan(20);
  });
});

describe("la hidráulica (T92, D117)", () => {
  it("las Pelton con el salto de Bieudron, una por molino, y sus chorros de ~191 m/s", () => {
    expect(PELTON.saltoBrutoM.value).toBe(1883);
    expect(PELTON.unidades.value).toBe(N_MOLINOS);
    expect(KW_CENTRAL).toBeCloseTo(N_MOLINOS * 26000, 0);
    expect(CAUDAL_TOTAL).toBeGreaterThan(2.5);
    expect(CAUDAL_TOTAL).toBeLessThan(4);
    expect(CHORRO_PELTON_MS).toBeCloseTo(191.5, 0);
  });
  it("el vaso a 1 883 m a la escala 1:9 de la isla, la caída desde la base de las nubes; como almacén, de sobra", () => {
    expect(HIDRAULICA.vasoY).toBe(209);
    expect(HIDRAULICA.caidaDesde).toBe(CAPA_ISLA.base);
    expect(HORAS_DE_RESERVA).toBeGreaterThan(24 * 365);
    // Free fall loses the most: lifting to 40 km costs ~24 times what the basin's head gives back.
    expect(KWH_SUBIR_M3 / KWH_BAJAR_M3).toBeGreaterThan(20);
  });
});

describe("la estructura de recogida (T92)", () => {
  it("en el mar, con su torre-tronco hasta el vaso, el borde del vaso y la casa de máquinas para pisar", async () => {
    const { buildHidraulica } = await import("./hidraulica-s3");
    const N = buildLayout(1.5, "nubes");
    const suelo = (x: number, z: number) => N.world.grounds?.map((g) => g.heightAt(x, z)).find((y) => y !== undefined);
    expect(suelo(HIDRAULICA.x, HIDRAULICA.z)).toBeUndefined();
    expect(suelo(HIDRAULICA.x + HIDRAULICA.casa.dx, HIDRAULICA.z)).toBeUndefined();
    const h = buildHidraulica(1.5);
    expect(h.torre.towers[0]!.column).toBe(HIDRAULICA.vasoY);
    expect(h.suelos.filter((f) => f.area === "hidraulica:vaso").every((f) => f.y === HIDRAULICA.vasoY)).toBe(true);
    expect(h.suelos.some((f) => f.area === "hidraulica:casa")).toBe(true);
  });
});
