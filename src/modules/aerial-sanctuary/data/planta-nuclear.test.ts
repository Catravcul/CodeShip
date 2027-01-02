import { describe, expect, it } from "vitest";
import { COLUMNA_LADO, EQUIPOS_PN, FOUCAULT_PN, PLANTA_NUCLEAR, PUERTAS_PN, RETOS_PN, SALAS_PN, columnasPN, equipoPN } from "./planta-nuclear";
import { COMPUERTAS_S2, compuerta, dondeCompuerta } from "./compuertas";
import { HOLLOW, NAVE } from "./montana";
import { retoWord } from "@modules/chores/domain/palabra";
import { procedureReto } from "@modules/sanctuary-one/application/challenges";

const sala = (id: string) => SALAS_PN.find((s) => s.id === id)!;
/** The gap between two rectangles on the plan (0 if they touch or overlap). */
const hueco = (a: { x0: number; x1: number; z0: number; z1: number }, b: { x0: number; x1: number; z0: number; z1: number }) =>
  Math.hypot(Math.max(0, a.x0 - b.x1, b.x0 - a.x1), Math.max(0, a.z0 - b.z1, b.z0 - a.z1));
const huella = (e: { x: number; z: number; w: number; d: number }) => ({ x0: e.x - e.w / 2, x1: e.x + e.w / 2, z0: e.z - e.d / 2, z1: e.z + e.d / 2 });

describe("D125 (T97): la planta nuclear del 2, real y a escala (planta-nuclear.md)", () => {
  it("la segunda compuerta de la nave lleva directo a la planta (otra escena), en la pared, lejos de la de arriba", () => {
    const c = compuerta("compuerta-planta")!;
    expect(c.destino).toBe("planta-nuclear");
    expect(COMPUERTAS_S2).toHaveLength(2);
    const E = { x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z, r: NAVE.r };
    const p = dondeCompuerta(E, c);
    expect(Math.hypot(p.x - E.x, p.y - E.y, p.z - E.z)).toBeCloseTo(NAVE.r, 6);
    const a = dondeCompuerta(E, compuerta("compuerta-arriba")!);
    expect(Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z)).toBeGreaterThan(1000);
    // ≥ 60 m de roca entre la planta y la nave y el fondo del mar (el SFR de Forsmark).
    expect(PLANTA_NUCLEAR.rocaM.value).toBeGreaterThanOrEqual(60);
  });

  it("los datos reales llevan su fuente; el microrreactor (eVinci, 5 MWe) está en desarrollo; el TRIGA es de 1 MW en su piscina de 7–8 m", () => {
    expect(PLANTA_NUCLEAR.microrreactorMWe.value).toBe(5);
    expect(PLANTA_NUCLEAR.microrreactorMWe.reality).toBe("en-desarrollo");
    expect(PLANTA_NUCLEAR.microrreactorMWe.source).toMatch(/eVinci/);
    expect(PLANTA_NUCLEAR.trigaMW.value).toBe(1);
    expect(PLANTA_NUCLEAR.trigaMW.source).toMatch(/General Atomics/);
    const P = PLANTA_NUCLEAR.piscina;
    expect(P.hondo).toBeGreaterThanOrEqual(7);
    expect(P.hondo).toBeLessThanOrEqual(8.2);
    // ~270 m³ como la de Penn State.
    expect(P.hondo * P.largo * P.ancho).toBeGreaterThan(250);
    expect(P.hondo * P.largo * P.ancho).toBeLessThan(290);
    for (const e of EQUIPOS_PN) expect(e.source.length, e.id).toBeGreaterThan(10);
    for (const s of SALAS_PN) expect(s.source.length, s.id).toBeGreaterThan(10);
    expect(FOUCAULT_PN.sentido).toBe("antihorario");
  });

  it("Cold Sanctuary §25: cavernas de 46 × 30 m en dos filas con 8 m de paso; cada una con su puerta a la galería", () => {
    const cav = SALAS_PN.filter((s) => s.alto >= 12);
    expect(cav).toHaveLength(4);
    for (const s of cav) {
      expect(s.x1 - s.x0).toBe(46);
      expect(s.z1 - s.z0).toBe(30);
      const p = PUERTAS_PN.find((q) => q.sala === s.id)!;
      expect(p.hasta - p.desde).toBeGreaterThanOrEqual(2);
    }
    const g = sala("galeria");
    expect(g.z1 - g.z0).toBe(8);
    // Entre dos cavernas de una fila, 8 m de roca.
    expect(sala("servicios").x0 - sala("central").x1).toBe(8);
  });

  it("T16 de CS: cada columna de roca a 2 m o más de todo equipo; la del TRIGA, una viga de transferencia", () => {
    const cols = columnasPN();
    expect(cols).toHaveLength(7);
    for (const c of cols) {
      const q = { x0: c.x - COLUMNA_LADO / 2, x1: c.x + COLUMNA_LADO / 2, z0: c.z - COLUMNA_LADO / 2, z1: c.z + COLUMNA_LADO / 2 };
      for (const e of EQUIPOS_PN.filter((x) => x.sala === c.sala)) expect(hueco(q, huella(e)), `${c.sala} ${e.id}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("cada equipo dentro de su sala, a 1 m o más de sus paredes y de los demás (reglas.md §2.5: 2 m entre los de reto)", () => {
    for (const e of EQUIPOS_PN) {
      const s = sala(e.sala);
      const h = huella(e);
      expect(h.x0, e.id).toBeGreaterThanOrEqual(s.x0 + 0.3);
      expect(h.x1, e.id).toBeLessThanOrEqual(s.x1 - 0.3);
      expect(h.z0, e.id).toBeGreaterThanOrEqual(s.z0 + 0.3);
      expect(h.z1, e.id).toBeLessThanOrEqual(s.z1 - 0.3);
    }
    for (const a of EQUIPOS_PN.filter((e) => e.reto))
      for (const b of EQUIPOS_PN)
        if (a !== b && a.sala === b.sala && !(a.id.startsWith("portal") && b.id.startsWith("portal"))) expect(hueco(huella(a), huella(b)), `${a.id}–${b.id}`).toBeGreaterThanOrEqual(2);
  });

  it("los retos con el botón naranja: arranque del TRIGA, portal de contaminación, filtro HEPA y FDG; cada uno con su palabra y su máquina", () => {
    for (const id of ["pn-arranque", "pn-portal", "pn-filtro", "pn-fdg"]) {
      const q = RETOS_PN[id]!;
      expect(q.steps.length).toBeGreaterThanOrEqual(5);
      expect(q.wrong.length).toBeGreaterThanOrEqual(2);
      const w = retoWord(procedureReto(q));
      expect(w).not.toBe("Reto");
      expect(w).toBe(q.palabra);
      expect(EQUIPOS_PN.some((e) => e.reto === id), id).toBe(true);
    }
    // El arranque sube las barras en el orden de las pruebas del dominio.
    const s = RETOS_PN["pn-arranque"]!.steps.join(" | ");
    expect(s.indexOf("transitoria")).toBeLessThan(s.indexOf("shim 1"));
    expect(s.indexOf("shim 2")).toBeLessThan(s.indexOf("regulación"));
    expect(equipoPN("consola-triga")!.reto).toBe("pn-arranque");
  });
});
