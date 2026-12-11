import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { HOLLOW, NAVE, hollowPlan } from "./montana";
import { AUTOSUSTENTO_S2, BALANCE_S2, ENTRADA_S2, FONDO_MARINO, PLANTA_S2, RETOS_S2, SIN_ANIMALES_DE_GRANJA, cotasS2, geotermiaC, piezasPlanta } from "./fondo-marino";
import { bocaDelPozo, plantaEnMundo } from "./planta-s2";
import { retoWord } from "@modules/chores/domain/palabra";
import { shortestWay } from "../domain/route";

const L = buildLayout(1);
const plan = hollowPlan(L);
const N = buildLayout(1, "nubes");

describe("D65 (T65): el santuario 2 está bajo el fondo marino y se sostiene solo (santuario2.md «Fondo marino y autosustento»)", () => {
  it("es una excavación bajo el fondo del mar de Cold Sanctuary (500 m), con 60 m de roca encima como el SFR de Forsmark", () => {
    const K = cotasS2();
    expect(FONDO_MARINO.marM.value).toBe(500);
    expect(FONDO_MARINO.marM.source).toMatch(/Cold Sanctuary/);
    expect(FONDO_MARINO.rocaEncimaM.source).toMatch(/Forsmark/);
    expect(K.fondo).toBe(-500);
    expect(K.cima).toBe(-560);
    expect(K.base).toBe(K.cima - 2 * NAVE.r);
    expect(K.presionCimaBar).toBeCloseTo(57, 6);
    // The excavation (2 km) and the bubbles at one atmosphere are fiction, said so.
    expect(FONDO_MARINO.excavacion.reality).toBe("ficcion");
    expect(FONDO_MARINO.burbujas.reality).toBe("ficcion");
  });

  it("cada sistema (aire, CO₂, agua, energía, comida, residuos y el acceso) tiene su fuente y su etiqueta", () => {
    const sistemas = new Set(AUTOSUSTENTO_S2.map((s) => s.sistema));
    for (const k of ["aire", "co2", "agua", "energia", "comida", "residuos", "acceso"] as const) expect(sistemas.has(k), k).toBe(true);
    for (const s of AUTOSUSTENTO_S2) {
      expect(s.source.length, s.id).toBeGreaterThan(20);
      expect(["real", "en-desarrollo", "licencia", "ficcion"]).toContain(s.reality);
      expect(s.que, s.id).not.toMatch(/NaN|undefined/);
    }
    // No animals farmed: plants and spirulina (Cold Sanctuary: «sin hacerles daño»).
    expect(SIN_ANIMALES_DE_GRANJA.source).toMatch(/sin hacerles daño/);
    expect(AUTOSUSTENTO_S2.some((s) => /gallina|pez|peces|acuapon/i.test(s.nombre))).toBe(false);
  });

  it("el balance del día para los 12 residentes cierra: O₂ de plantas, espirulina y electrólisis; el huerto, 23 m² por persona", () => {
    const B = BALANCE_S2;
    expect(B.o2.cultivos + B.o2.espirulina + B.o2.electrolisis).toBeCloseTo(B.o2.necesita, 6);
    expect(B.areaCultivo).toBeGreaterThanOrEqual(12 * 23);
    // The plant has as many LED racks as the balance asks.
    expect(piezasPlanta().filter((p) => p.model === "vf-rack").length).toBe(B.racks);
  });

  it("la geotermia: la roca a ~30 °C por km; pozos bajo la esfera llegan a más de los 74 °C de Chena", () => {
    const bajoFondo = -cotasS2().base - FONDO_MARINO.marM.value;
    expect(geotermiaC(0)).toBeCloseTo(-1.8, 6);
    expect(geotermiaC(bajoFondo + 1500)).toBeGreaterThan(74);
  });

  it("la planta: una burbuja con su piso de 40 × 40 m, sus cosas repartidas (nada a más de 6 m de algo) y separadas", () => {
    const P = plantaEnMundo(HOLLOW.x, HOLLOW.z);
    const h = PLANTA_S2.half;
    for (const p of P.piezas) {
      expect(Math.abs(p.x) + Math.max(p.w, p.d) / 2, p.id).toBeLessThanOrEqual(h + 1e-6);
      expect(Math.abs(p.z) + Math.max(p.w, p.d) / 2, p.id).toBeLessThanOrEqual(h + 1e-6);
    }
    for (let x = -h + 2.5; x <= h - 2.5; x += 1)
      for (let z = -h + 2.5; z <= h - 2.5; z += 1) {
        const d = Math.min(...piezasPlanta().map((p) => Math.hypot(Math.max(Math.abs(x - p.x) - Math.max(p.w, p.d) / 2, 0), Math.max(Math.abs(z - p.z) - Math.max(p.w, p.d) / 2, 0))));
        expect(d, `${x},${z}`).toBeLessThanOrEqual(6);
      }
    const bub = plan.esferas.find((e) => e.def.id === PLANTA_S2.def.id)!;
    expect(bub).toBeDefined();
    expect(bub.label).toBe(PLANTA_S2.label);
    // D95 (T76): in the Sun, on its terrace's glass, it breathes the Sun's air (no bubble of its own).
    expect(bub.def.terraza).toBeDefined();
    expect(L.hollow.aire.some((a) => Math.hypot(a.x - bub.burbuja.c.x, a.y - bub.burbuja.c.y, a.z - bub.burbuja.c.z) < 1e-6)).toBe(false);
  });

  it("sus máquinas tienen su reto (los de la ISS y los del santuario 1, los mismos) y salen en Áreas con la planta", () => {
    const ms = L.machines.filter((m) => m.area.startsWith("autosustento:"));
    const conReto = AUTOSUSTENTO_S2.filter((s) => s.reto && s.donde === "planta");
    expect(ms.map((m) => m.id).sort()).toEqual(conReto.map((s) => s.id).sort());
    for (const m of ms) {
      const r = RETOS_S2[m.reto!]!;
      expect(r, m.id).toBeDefined();
      expect(r.steps.length, m.id).toBeGreaterThan(2);
      expect(r.source.length, m.id).toBeGreaterThan(10);
      expect(retoWord(r), m.id).not.toBe("Reto");
      expect(m.kind).toBe("servicio");
      expect(shortestWay(L.graph, "entrenamiento:piso-1:rellano", m.point), m.id).toBeDefined();
    }
    for (const s of AUTOSUSTENTO_S2) {
      const a = L.areas.find((q) => q.id === `autosustento:${s.id}`);
      if (s.id === "s2-esclusa") continue;
      expect(a, s.id).toBeDefined();
      expect(a!.tower?.id).toBe("autosustento");
    }
    expect(L.areas.find((a) => a.id === PLANTA_S2.def.id)?.tower?.label).toBe(PLANTA_S2.label);
    // Sanctuary 3 (on the clouds) has none of it.
    expect(N.areas.some((a) => a.id.startsWith("autosustento:"))).toBe(false);
    expect(N.machines.some((m) => m.area.startsWith("autosustento:"))).toBe(false);
  });

  it("la entrada: el pozo entra en la esfera cerca de su polo de arriba, por el sur; se vuela a su esclusa, donde espera el submarino", () => {
    const E = { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r };
    const m = bocaDelPozo(E, 0);
    expect(Math.hypot(m.x - E.x, m.y - E.y, m.z - E.z)).toBeCloseTo(NAVE.r, 6);
    expect(m.z).toBeLessThan(HOLLOW.z);
    expect(m.y).toBeGreaterThan(0.85 * NAVE.r);
    const e = plan.entradas.find((q) => q.id === "autosustento:esclusa")!;
    expect(e).toBeDefined();
    expect(shortestWay(L.graph, "entrenamiento:piso-1:rellano", e.point)).toBeDefined();
    const sub = plan.s1.instances.find((i) => i.model === ENTRADA_S2.submarino && i.area === "autosustento:esclusa");
    expect(sub).toBeDefined();
    expect(Math.hypot(sub!.x - E.x, sub!.z - E.z)).toBeLessThan(NAVE.r);
  });
});
