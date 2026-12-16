import { describe, expect, it } from "vitest";
import { HAMBRE_CAZA, inicioCaza, pasoCaza, type Caza, type EstadoCaza, type PresaCerca } from "./caza";

const LEONA: Caza = { presas: ["nu", "cebra"], veM: 300, modo: "acecha", acechoMs: 1, arrancaM: 30, carreraMs: 16, carreraS: 8, exito: 0.3, comeS: 60, descansaS: 30, fuente: "prueba", reality: "real" };
const COCO: Caza = { ...LEONA, modo: "embosca", arrancaM: 5, carreraS: 1 };
const nu = (x: number): PresaCerca => ({ id: 1, especie: "nu", x, z: 0 });

/** Runs the predator after a still prey at `x`; `azar` decides the end. */
function corre(c: Caza, x: number, azar: number, s = 120) {
  let e: EstadoCaza = inicioCaza();
  let p = { x: 0, z: 0 };
  const fases = new Set<string>();
  let mata: number | undefined;
  let falla = false;
  for (let k = 0; k < s / 0.25; k++) {
    const r = pasoCaza(e, c, p, [nu(x)], 0.9, 0.25, azar);
    e = r.estado;
    fases.add(e.fase);
    if (r.hacia && r.speed > 0) {
      const dx = r.hacia.x - p.x;
      const dz = r.hacia.z - p.z;
      const dd = Math.hypot(dx, dz);
      const st = Math.min(dd, r.speed * 0.25);
      if (dd > 0) p = { x: p.x + (dx / dd) * st, z: p.z + (dz / dd) * st };
    }
    mata ??= r.mata;
    falla ||= !!r.falla;
  }
  return { e, fases, mata, falla };
}

describe("cómo caza un depredador a los otros animales (2026-12-16)", () => {
  it("sin hambre no caza", () => {
    expect(pasoCaza(inicioCaza(), LEONA, { x: 0, z: 0 }, [nu(50)], HAMBRE_CAZA - 0.01, 0.25, 0).estado.fase).toBe("busca");
  });
  it("con hambre acecha a su presa, arranca cerca, la derriba (si sale bien) y come", () => {
    const r = corre(LEONA, 100, 0.1);
    expect([...r.fases]).toEqual(expect.arrayContaining(["acecha", "persigue", "come"]));
    expect(r.mata).toBe(1);
  });
  it("la mayoría de las carreras fallan: entonces descansa y vuelve a buscar", () => {
    const r = corre(LEONA, 100, 0.9);
    expect(r.mata).toBeUndefined();
    expect(r.falla).toBe(true);
  });
  it("no caza lo que no es su presa ni lo que no ve", () => {
    expect(pasoCaza(inicioCaza(), LEONA, { x: 0, z: 0 }, [{ id: 2, especie: "elefante", x: 10, z: 0 }], 1, 0.25, 0).estado.fase).toBe("busca");
    expect(pasoCaza(inicioCaza(), LEONA, { x: 0, z: 0 }, [nu(400)], 1, 0.25, 0).estado.fase).toBe("busca");
  });
  it("el emboscado no se mueve hasta que la presa llega cerca", () => {
    const e = pasoCaza(inicioCaza(), COCO, { x: 0, z: 0 }, [nu(50)], 1, 0.25, 0).estado;
    const r = pasoCaza(e, COCO, { x: 0, z: 0 }, [nu(50)], 1, 0.25, 0);
    expect(r.speed).toBe(0);
    expect(pasoCaza(e, COCO, { x: 0, z: 0 }, [nu(4)], 1, 0.25, 0).estado.fase).toBe("persigue");
  });
  it("las distancias y velocidades van con su dibujo (×2)", () => {
    expect(pasoCaza(inicioCaza(), LEONA, { x: 0, z: 0 }, [nu(500)], 1, 0.25, 0, 2).estado.fase).toBe("acecha");
  });
});
