import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { HOLLOW, NAVE, hollowPlan } from "./montana";
import { AUTOSUSTENTO_S2, BALANCE_S2, ENTRADA_S2, FONDO_MARINO, PASO_ARRIBA, largoEsclusaArriba, pasoArriba, radioPozoArriba, PLANTA_S2, RETOS_S2, SIN_ANIMALES_DE_GRANJA, cotasS2, geotermiaC, piezasPlanta } from "./fondo-marino";
import { ESCLUSA_S2, FUERA_DE_LA_ESCLUSA, bocaDelPozo, compuertasAbiertas, enElPozo, enViaje, largoPozo, plantaEnMundo, viajeEsclusa } from "./planta-s2";
import { COMPUERTAS_S2, dondeCompuerta } from "./compuertas";
import { NACIMIENTO_EMBLEMA_S2 } from "./agujero-negro";
import { retoWord } from "@modules/chores/domain/palabra";
import { shortestWay } from "../domain/route";

const L = buildLayout(1);
const plan = hollowPlan(L);
const N = buildLayout(1, "nubes");

describe("D65 (T65): el santuario 2 está bajo el fondo marino y se sostiene solo (santuario2.md «Fondo marino y autosustento»)", () => {
  it("D123 (T96): es una excavación bajo el fondo más hondo del océano Austral, la Factorian Deep (7 434 m), con 60 m de roca encima como el SFR de Forsmark", () => {
    const K = cotasS2();
    expect(FONDO_MARINO.marM.value).toBe(7434);
    expect(FONDO_MARINO.marM.reality).toBe("real");
    expect(FONDO_MARINO.marM.source).toMatch(/Factorian Deep/);
    expect(FONDO_MARINO.marM.source).toMatch(/Limiting Factor/);
    expect(FONDO_MARINO.marCsM.value).toBe(500);
    expect(FONDO_MARINO.rocaEncimaM.source).toMatch(/Forsmark/);
    expect(K.fondo).toBe(-7434);
    // D146 (T110): 60 m of rock at least, more while the upper lock holds the leaving crab (its chamber and 12 m over it).
    expect(FONDO_MARINO.rocaEncimaM.value).toBeGreaterThanOrEqual(60);
    expect(FONDO_MARINO.rocaEncimaM.value).toBeCloseTo(Math.max(60, 5 + largoEsclusaArriba() + 12), 9);
    expect(largoEsclusaArriba(false) + 17).toBeLessThanOrEqual(60);
    expect(K.cima).toBe(-7434 - FONDO_MARINO.rocaEncimaM.value);
    expect(K.base).toBe(K.cima - 2 * NAVE.r);
    expect(K.presionCimaBar).toBeCloseTo(1 + -K.cima / 10, 6);
    expect(FONDO_MARINO.aguaFondoC).toBeLessThan(0);
    // El submarino que baja tanto: el Limiting Factor (el Triton 3300 no pasa de 1 000 m).
    expect(AUTOSUSTENTO_S2.find((s) => s.id === "s2-esclusa")!.que).toMatch(/Limiting Factor/);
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
    expect(geotermiaC(0)).toBeCloseTo(-0.05, 6);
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
    // D95 (T76), D126 (T98): in the Sun, on its own glass, it breathes the Sun's air (no bubble of its own).
    expect(bub.def.esfera).toBe("sol");
    expect(L.hollow.aire.some((a) => Math.hypot(a.x - bub.burbuja.c.x, a.y - bub.burbuja.c.y, a.z - bub.burbuja.c.z) < 1e-6)).toBe(false);
  });

  it("sus máquinas tienen su reto (los de la ISS y los del santuario 1, los mismos) y salen en Áreas con la planta", () => {
    const ms = L.machines.filter((m) => m.area.startsWith("autosustento:") && m.kind === "servicio");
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

  it("D124 (T96): la entrada es la compuerta de arriba, en la punta de la esfera (donde estaba Sagitario A*); se vuela a su esclusa, donde espera el submarino", () => {
    const E = { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r };
    const m = bocaDelPozo(E, 0);
    expect(Math.hypot(m.x - E.x, m.y - E.y, m.z - E.z)).toBeCloseTo(NAVE.r, 6);
    expect(m.x).toBeCloseTo(E.x, 6);
    expect(m.z).toBeCloseTo(E.z, 6);
    expect(m.y).toBeCloseTo(E.y + E.r, 6);
    const c = COMPUERTAS_S2.find((q) => q.destino === "fondo-hadal")!;
    const d = dondeCompuerta(E, c);
    expect(Math.hypot(d.x - m.x, d.y - m.y, d.z - m.z)).toBeLessThan(1e-6);
    const e = plan.entradas.find((q) => q.id === "autosustento:esclusa")!;
    expect(e).toBeDefined();
    expect(shortestWay(L.graph, "entrenamiento:piso-1:rellano", e.point)).toBeDefined();
    // T80: el submarino se dibuja aparte (sube y baja por el pozo); su amarre, en el agua de la nave, y su máquina allí.
    const amarre = enElPozo(E, -ENTRADA_S2.submarinoDentro);
    expect(Math.hypot(amarre.x - E.x, amarre.y - E.y, amarre.z - E.z)).toBeLessThan(NAVE.r);
    const sub = L.machines.find((q) => q.kind === "submarino")!;
    expect(sub.area).toBe("autosustento:esclusa");
    expect(shortestWay(L.graph, "entrenamiento:piso-1:rellano", sub.point)).toBeDefined();
  });

  it("D103, D124: la esclusa de la compuerta de arriba, sin túnel: del amarre a la cámara, el cambio de agua y la compuerta exterior al fondo de la fosa (otra escena), y vuelta", () => {
    const E = { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r };
    // La roca: 60 m sobre la cima de la esfera.
    expect(enElPozo(E, largoPozo(E)).y).toBeCloseTo(E.y + E.r + FONDO_MARINO.rocaEncimaM.value, 6);
    const up = viajeEsclusa(E);
    expect(up[0]!.desde).toBe(-ENTRADA_S2.submarinoDentro);
    expect(up.some((q) => q.desde === q.hasta && /cambia el agua/.test(q.label))).toBe(true);
    // Sin túnel: acaba justo pasada la compuerta exterior, no sube los 60 m de roca.
    expect(up.at(-1)!.hasta).toBe(FUERA_DE_LA_ESCLUSA);
    expect(FUERA_DE_LA_ESCLUSA).toBeLessThan(largoPozo(E));
    expect(up.at(-1)!.label).toMatch(/fosa de las Sandwich del Sur/);
    // Sube sin saltos: cada tramo empieza donde acaba el anterior.
    for (let i = 1; i < up.length; i++) expect(up[i]!.desde).toBe(up[i - 1]!.hasta);
    const total = up.reduce((a, q) => a + q.s, 0);
    expect(enViaje(up, total + 1).fin).toBe(true);
    expect(enViaje(up, 0).k).toBe(-ENTRADA_S2.submarinoDentro);
    // Las dos compuertas nunca abiertas a la vez, y cerradas mientras se cambia el agua.
    for (let t = 0; t < total; t += 0.25) {
      const v = enViaje(up, t);
      const c = compuertasAbiertas(v.k, /cambia el agua/.test(v.label));
      expect(c.interior && c.exterior, `t=${t}`).toBe(false);
      if (/cambia el agua/.test(v.label)) expect(c.interior || c.exterior).toBe(false);
    }
    const down = viajeEsclusa(E, false);
    expect(down[0]!.desde).toBeCloseTo(up.at(-1)!.hasta, 6);
    expect(down.at(-1)!.hasta).toBe(-ENTRADA_S2.submarinoDentro);
  });
});

describe("D146 (T110): la compuerta de arriba, a la medida de lo que sale", () => {
  it("el pozo deja pasar al submarino y, si sale (T111 decide), al cangrejo herradura al salir del agujero negro; la cámara lo guarda entero entre las dos compuertas", () => {
    const P = PASO_ARRIBA;
    // The submarine alone: T80's 9 m, its section's diagonal with room.
    expect(radioPozoArriba(false)).toBe(P.radioMin);
    expect(pasoArriba(false).quien).toMatch(/Limiting Factor/);
    expect(radioPozoArriba(false)).toBeGreaterThan(Math.hypot(P.submarino.ancho, P.submarino.alto) / 2 + 2);
    // The crab: its last phase in the cradle (~143 m at ×776), head first; its section and its margin all round.
    const c = pasoArriba(true);
    expect(c.quien).toMatch(/cangrejo/);
    expect(c.largo).toBeGreaterThan(100);
    expect(c.largo).toBeLessThanOrEqual(2 * NACIMIENTO_EMBLEMA_S2.radio);
    expect(radioPozoArriba(true)).toBeCloseTo(c.diagonal / 2 + P.margen, 9);
    expect(ENTRADA_S2.pozoR).toBe(radioPozoArriba(P.cangrejoSale));
    expect(ENTRADA_S2.rocaR).toBeGreaterThan(ENTRADA_S2.pozoR + 50);
    // The lock chamber: what passes, whole, between its two gates (never open at once).
    const camara = ESCLUSA_S2.compuertaExterior - ESCLUSA_S2.compuertaInterior;
    expect(camara).toBeGreaterThanOrEqual(pasoArriba().largo + 2 * P.margen - 1e-9);
    expect(camara).toBeGreaterThanOrEqual(19);
    expect(ESCLUSA_S2.camara).toBeGreaterThan(ESCLUSA_S2.compuertaInterior);
    expect(ESCLUSA_S2.camara).toBeLessThan(ESCLUSA_S2.compuertaExterior);
    // The leaves as thick as Panama's rolling gates for their span (57,6 × 10 m).
    expect(ESCLUSA_S2.hojaGrosor / (2 * ENTRADA_S2.pozoR)).toBeCloseTo(10 / 57.6, 6);
  });
});
