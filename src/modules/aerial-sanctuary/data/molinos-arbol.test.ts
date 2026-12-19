import { describe, expect, it } from "vitest";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import { buildLayout } from "./layout";
import { CAPA_ISLA } from "./reino-nubes";
import { CARA_HELICE, CHORRO, DEMANDA_S3_KW, ESCALA_MOLINO, MOLINO, N_MOLINOS, N_MOLINOS_ENERGIA, POTENCIA_A_40KM_KW, POTENCIA_BAJA_KW, POTENCIA_MEDIANA_KW, POTENCIA_MOLINO_KW, POTENCIA_REINO_KW, POTENCIA_REINO_QBO_KW, POTENCIA_REINO_VORTICE_KW, RHO_CHORRO, RHO_REINO, ROTOR_26MW_REINO_M, VIENTO_NOMINAL_REINO, VIENTO_NOMINAL_CHORRO, buildMolinos, molinoSpecs } from "./molinos-arbol";
import { MOLINOS_REINO, sitioMolino } from "./pisos-nube";
import { DRAGON } from "./dragon-drones";
import { CENTRO_NUBES } from "./pisos-nube";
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
  it("cuántos: la energía pide 2 (la demanda del 3, ~1 MW, más uno de reserva); los edificios, 7 (D139: los 5 del santuario 1 y los 2 de T90)", () => {
    expect(DEMANDA_S3_KW.value).toBeGreaterThan(500);
    expect(N_MOLINOS_ENERGIA).toBe(2);
    expect(N_MOLINOS).toBe(7);
    expect(molinoSpecs("reino")).toHaveLength(N_MOLINOS);
    expect(molinoSpecs("isla")).toHaveLength(N_MOLINOS);
  });
  it("D139: la hélice del reino, la misma máquina en el aire real de 40 km (0,004 kg/m³) con el viento del ecuador (QBO y semianual)", () => {
    expect(RHO_REINO).toBeCloseTo(0.004, 3);
    // 30 m/s (the SAO's strongest): ~1,9 MW, about twice the 3's demand; 15 m/s (the QBO): ~0,23 MW.
    expect(POTENCIA_REINO_KW).toBeGreaterThan(1800);
    expect(POTENCIA_REINO_KW).toBeLessThan(1950);
    expect(POTENCIA_REINO_KW).toBeGreaterThan(DEMANDA_S3_KW.value);
    expect(POTENCIA_REINO_QBO_KW).toBeLessThan(300);
    expect(POTENCIA_REINO_VORTICE_KW).toBeGreaterThan(14000);
    // For 26 MW it would need ~72 m/s, or a rotor of ~1,2 km: why it stays the 310 m one.
    expect(VIENTO_NOMINAL_REINO).toBeGreaterThan(70);
    expect(ROTOR_26MW_REINO_M).toBeGreaterThan(1100);
  });
  it("D139: cada molino del reino con la hélice en su cara oeste, despejada de sus pisos; dentro de la ronda del dragón", () => {
    const N = buildLayout(1.5, "nubes");
    const R = buildMolinos("reino", 1.5);
    for (const m of R.mecanismos) {
      // The rotor's plane (its disc in y–z, at the hub's x) clear of every floor of the layout by 20 m or more.
      for (const f of N.world.floors.filter((q) => q.y > 300 && Math.abs(q.y - m.hub.y) < m.rotorR && q.z1 > m.hub.z - m.rotorR && q.z0 < m.hub.z + m.rotorR))
        expect(Math.max(f.x0 - m.hub.x, m.hub.x - f.x1), `${m.id} ${f.id}`).toBeGreaterThan(20);
      expect(Math.hypot(m.tronco.x - CENTRO_NUBES.x, m.tronco.z - CENTRO_NUBES.z) + m.rotorR).toBeLessThan(DRAGON.radio);
    }
    // Two rotors never meet: hubs further apart than a rotor.
    for (const a of R.mecanismos) for (const b of R.mecanismos) if (a !== b) expect(Math.hypot(a.hub.x - b.hub.x, a.hub.y - b.hub.y, a.hub.z - b.hub.z)).toBeGreaterThan(2 * a.rotorR);
  });
  it("sobre el mar, lejos de la isla y a más de 7 rotores entre sí", () => {
    const N = buildLayout(1.5, "nubes");
    const suelo = (x: number, z: number) => N.world.grounds?.map((g) => g.heightAt(x, z)).find((y) => y !== undefined);
    for (const m of buildMolinos("isla", 1.5).mecanismos) {
      expect(suelo(m.tronco.x, m.tronco.z), m.id).toBeUndefined();
      for (const dz of [-m.rotorR, 0, m.rotorR]) expect(suelo(m.hub.x, m.hub.z + dz), m.id).toBeUndefined();
    }
    // D139: 26° apart on their ring of 1 km: more than a rotor between trunks.
    const s = MOLINOS_REINO.map((m) => sitioMolino(m.id));
    for (let i = 1; i < s.length; i++) expect(Math.hypot(s[i]!.x - s[i - 1]!.x, s[i]!.z - s[i - 1]!.z)).toBeGreaterThan(1.4 * MOLINO.rotor.value.rotorM);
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
  it("en el reino (D139, en el plano del 3): su parte alta con sus pisos en las otras tres caras, nada bajo el corte, la cara de la hélice libre", () => {
    const T = buildLayout(1.5, "nubes").hollow.s1;
    expect(T.towers).toHaveLength(N_MOLINOS);
    expect(T.world.floors.filter((f) => /^molino-\d:piso-\d+$/.test(f.id))).toHaveLength(6);
    expect(Math.min(...T.world.floors.map((f) => f.y))).toBeGreaterThanOrEqual(ESCALA_MOLINO.corteReino);
    expect(T.world.floors.some((f) => f.area.startsWith("base:"))).toBe(false);
    expect(CARA_HELICE).toBe(3);
    for (const t of T.towers)
      for (const f of t.floors) expect((f.rect.x0 + f.rect.x1) / 2, `${t.id} ${f.name}`).toBeGreaterThan(t.x - TRUNK_HALF - 1);
    expect(T.instances.length).toBeGreaterThan(20);
  });
});

describe("la hidráulica (T92, D117)", () => {
  it("las Pelton con el salto de Bieudron, una por molino de la cuenta de energía, y sus chorros de ~191 m/s", () => {
    expect(PELTON.saltoBrutoM.value).toBe(1883);
    expect(PELTON.unidades.value).toBe(N_MOLINOS_ENERGIA);
    expect(KW_CENTRAL).toBeCloseTo(N_MOLINOS_ENERGIA * 26000, 0);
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
