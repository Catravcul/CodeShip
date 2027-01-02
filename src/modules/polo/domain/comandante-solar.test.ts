import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { arbolesPolo } from "@modules/polo/data/arboles-polo";
import { CUANTAS, esferaDe, gestaEn, gestaJunto, salidaDe, SUBE_S } from "@modules/sabana/domain/gestacion-lago";
import { carpetRoute } from "@modules/sanctuary-one/data/alfombras";
import { along, route } from "@modules/sanctuary-one/domain/motion";
import { altoCampana, CAMPANA, CLARO_SOLAR, CUNA_POLO, FLORES, FONDO, FRESAS, HILOS, minisEn, POR_EDIFICIO, REACTOR, RONDA_MINI, servidos, SOLAR, TENTACULOS, VIENTRE_MAYOR, VIENTRES_MENORES } from "./comandante-solar";
import { abrirClaros, lugar, suelo } from "./hielo";

const AP = arbolesPolo();
const sitios = servidos(AP.cajas, (id) => AP.TL.towers.find((t) => t.id === id)!.rootHeight);

describe("el lugar del Comandante Solar", () => {
  beforeAll(() => abrirClaros([...AP.claros, CLARO_SOLAR]));
  afterAll(() => abrirClaros([]));
  it("mar abierto y hondo bajo toda su campana, lejos de los árboles", () => {
    for (let r = 0; r <= CAMPANA.r; r += 4)
      for (let a = 0; a < Math.PI * 2; a += 0.1) {
        const [x, z] = [SOLAR.x + Math.sin(a) * r, SOLAR.z + Math.cos(a) * r];
        expect(lugar(x, z)).toBe("mar");
        expect(suelo(x, z, { charcasLiquidas: true })).toBe(FONDO);
      }
    for (const c of AP.cajas) expect(Math.hypot(Math.max(c.x0 - SOLAR.x, SOLAR.x - c.x1, 0), Math.max(c.z0 - SOLAR.z, SOLAR.z - c.z1, 0))).toBeGreaterThan(CAMPANA.r + 20);
  });
  it("ninguna alfombra pasa por él", () => {
    const w = { ...AP.world, towers: AP.TL.towers };
    const copas = AP.estaciones.filter((e) => e.kind === "copa");
    for (const a of copas)
      for (const b of copas) {
        if (a === b) continue;
        const r = route(carpetRoute(w, a, b));
        for (let s = 0; s < r.length; s += 4) {
          const p = along(r, s);
          expect(Math.hypot(p.x - SOLAR.x, p.z - SOLAR.z), `${a.id} → ${b.id}`).toBeGreaterThan(CAMPANA.r);
        }
      }
  });
});

describe("la medusa", () => {
  it("bajo la campana, el reactor: solo asoma su parte baja", () => {
    expect(REACTOR.y + REACTOR.r).toBeLessThan(altoCampana(0));
    const asoma = (CAMPANA.borde - 8 - (REACTOR.y - REACTOR.r)) / (2 * REACTOR.r);
    expect(asoma).toBeGreaterThan(0.2);
    expect(asoma).toBeLessThan(0.6);
  });
  it("la campana baja de la cima al borde, y de dentro de ella nacen sus tentáculos", () => {
    expect(altoCampana(0)).toBeCloseTo(CAMPANA.cima, 6);
    expect(altoCampana(CAMPANA.r)).toBeCloseTo(CAMPANA.borde, 6);
    for (const t of TENTACULOS) expect(t.arriba).toBeLessThan(altoCampana(Math.hypot(t.x, t.z)));
  });
  it("los tentáculos llegan a las burbujas: tres a la mayor, uno a cada menor, y el resto al fondo", () => {
    expect(TENTACULOS.filter((t) => t.a === "mayor")).toHaveLength(3);
    for (const t of TENTACULOS.filter((q) => q.a === "mayor")) expect(Math.hypot(t.x, t.abajo - VIENTRE_MAYOR.y, t.z)).toBeCloseTo(VIENTRE_MAYOR.r, 6);
    for (const v of VIENTRES_MENORES) expect(TENTACULOS.some((t) => t.x === v.x && t.z === v.z && Math.abs(t.abajo - v.y - v.r) < 1e-9)).toBe(true);
    for (const t of TENTACULOS.filter((q) => q.a === "fondo")) expect(t.abajo).toBeLessThan(FONDO + 2);
  });
  it("las fresas van a lo largo de los tentáculos, no en las puntas, fuera del agua y sin tocarse", () => {
    expect(FRESAS.length).toBeGreaterThan(40);
    for (const f of FRESAS) {
      expect(f.y - f.r * 1.5).toBeGreaterThan(0);
      expect(f.y + f.r * 4).toBeLessThan(altoCampana(Math.min(CAMPANA.r, Math.hypot(f.x, f.z))));
      expect(TENTACULOS.some((t) => Math.hypot(t.x - f.x, t.z - f.z) < f.r * 1.8)).toBe(true);
      // Small beads of light (Berón 2026-12-27: a third of what they were, 3,7 to 5,4 m of half width).
      expect(f.r).toBeLessThan(1.9);
    }
    FRESAS.forEach((a, i) => FRESAS.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)).toBeGreaterThan(a.r + b.r)));
  });
  it("seis flores sobre la campana, separadas entre sí, mayores que las fresas", () => {
    expect(FLORES).toHaveLength(6);
    FLORES.forEach((a, i) => FLORES.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)).toBeGreaterThan((a.r + b.r) * 1.1)));
    for (const f of FLORES) expect(f.y).toBeGreaterThan(altoCampana(Math.hypot(f.x, f.z)));
    expect(Math.min(...FLORES.map((f) => f.r))).toBeGreaterThan(Math.max(...FRESAS.map((f) => f.r)));
  });
});

describe("las burbujas de las insignias del hielo", () => {
  it("bajo el mar, sobre el fondo y sin tocarse", () => {
    expect(VIENTRES_MENORES).toHaveLength(CUANTAS - 1);
    const l = [VIENTRE_MAYOR, ...VIENTRES_MENORES];
    for (const v of l) {
      expect(v.y + v.r).toBeLessThan(-5);
      expect(v.y - v.r).toBeGreaterThan(FONDO + 1);
    }
    l.forEach((a, i) => l.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)).toBeGreaterThan(a.r + b.r + 1)));
  });
  it("suben a la mayor y nacen saliendo del mar; y se sabe junto a cuál está ella", () => {
    expect(esferaDe(gestaEn(SUBE_S - 1e-6)[0]!, CUNA_POLO).y).toBeCloseTo(VIENTRE_MAYOR.y, 2);
    expect(salidaDe(0, CUNA_POLO).y).toBeCloseTo(VIENTRE_MAYOR.y, 1);
    expect(salidaDe(1, CUNA_POLO).y).toBeGreaterThan(200);
    // Never into the bed, nor through a small womb.
    for (let u = 0; u <= 1; u += 0.01) {
      const p = salidaDe(u, CUNA_POLO);
      expect(p.y).toBeGreaterThan(FONDO + 4);
      for (const v of VIENTRES_MENORES) expect(Math.hypot(p.x - v.x, p.y - v.y, p.z - v.z)).toBeGreaterThan(v.r + 3);
    }
    const g = gestaEn(40);
    expect(gestaJunto(g, SOLAR.x, VIENTRE_MAYOR.y, SOLAR.z + VIENTRE_MAYOR.r + 5, 9, CUNA_POLO)?.donde).toBe("mayor");
    expect(gestaJunto(g, SOLAR.x, 0, SOLAR.z + 90, 9, CUNA_POLO)).toBeUndefined();
  });
});

describe("los mini", () => {
  it("cada edificio tiene los suyos, y le dan su energía la mayor parte de su ronda", () => {
    const l = minisEn(33, sitios);
    expect(l).toHaveLength(sitios.length * POR_EDIFICIO);
    let da = 0;
    let n = 0;
    for (let t = 0; t < RONDA_MINI.s; t += 5)
      for (const m of minisEn(t, sitios)) {
        n++;
        da += m.da > 0.5 ? 1 : 0;
      }
    expect(da / n).toBeGreaterThan(0.6);
  });
  it("vuelan seguidos, sin saltos, sobre el mar y sin entrar en ningún árbol", () => {
    const paso = 0.25;
    let antes = minisEn(0, sitios);
    for (let t = paso; t < RONDA_MINI.s; t += paso) {
      const ahora = minisEn(t, sitios);
      ahora.forEach((m, i) => {
        const a = antes[i]!;
        // (it is born anew when its round starts again: then it is not seen)
        if (m.k > 0.05 && a.k > 0.05) expect(Math.hypot(m.x - a.x, m.y - a.y, m.z - a.z) / paso).toBeLessThan(30);
        expect(m.y).toBeGreaterThan(8);
        for (const c of AP.cajas) expect(m.x > c.x0 && m.x < c.x1 && m.z > c.z0 && m.z < c.z1, `${c.id} a los ${t} s`).toBe(false);
      });
      antes = ahora;
    }
  });
});

describe("los hilos y las fresas", () => {
  it("ningún hilo ni tentáculo atraviesa una fresa, y todos nacen de la campana", () => {
    for (const t of [...TENTACULOS, ...HILOS]) {
      for (const f of FRESAS) expect(Math.hypot(f.x - t.x, f.z - t.z)).toBeGreaterThan(f.r + t.r);
      if (t.a !== "mayor") expect(altoCampana(Math.hypot(t.x, t.z)) - t.arriba).toBeLessThan(8);
    }
  });
});
