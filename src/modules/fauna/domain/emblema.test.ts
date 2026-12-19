import { afterEach, describe, expect, it, vi } from "vitest";

/** The emblems' sizes, read from their own modules (loaded afresh, so a mocked factor reaches them). */
async function tallas() {
  const cerdo = await import("@modules/sanctuary-one/domain/cerdo");
  const abeja = await import("@modules/aerial-sanctuary/data/pupa-abeja");
  const limulo = await import("@modules/aerial-sanctuary/domain/limulo");
  return {
    cerdo: cerdo.ESCALA,
    abeja: abeja.celdaPlan("nubes").beeLength / abeja.ABEJA_LARGO_REAL,
    limulo: limulo.adultoLimulo() / limulo.LIMULO.adulta,
    limuloHuevo: limulo.limuloEn(0, 80).largo / limulo.ETAPAS_LIMULO[0]!.real,
  };
}

describe("D128 (T99): un solo factor de escala para los emblemas de todos los santuarios", () => {
  afterEach(() => {
    vi.doUnmock("@modules/fauna/domain/emblema");
    vi.resetModules();
  });

  it("el cerdo (1), la abeja (3) y el cangrejo herradura (2) son ESCALA_EMBLEMA veces su tamaño real", async () => {
    const { ESCALA_EMBLEMA } = await import("./emblema");
    const t = await tallas();
    for (const [k, v] of Object.entries(t)) expect(v, k).toBeCloseTo(ESCALA_EMBLEMA, 6);
  });

  it("cambiar el factor cambia a todos", async () => {
    vi.resetModules();
    vi.doMock("@modules/fauna/domain/emblema", () => ({ ESCALA_EMBLEMA: 500, tallaEmblema: (real: number, escala = 500) => real * escala }));
    const t = await tallas();
    for (const [k, v] of Object.entries(t)) expect(v, k).toBeCloseTo(500, 6);
  });
});
