import { describe, expect, it } from "vitest";
import { cabe, HOLGURA, PUERTA_ALTO, tallaParaEntrar, tallaQueCabe, TALLA_HUMANA } from "./talla";

// Un cuerpo de 1 m de alto y 0,5 m de ancho (por metro de alto, 0,5).
const flaco = { ancho: 0.5 };
const ancho = { ancho: 1.4 };
const puerta = { ancho: 2, alto: PUERTA_ALTO.value };

describe("el hechizo de talla: a la medida del área humana", () => {
  it("la talla que cabe la limita lo más estrecho: el ancho de la puerta o su altura, con holgura", () => {
    // Por alto: la puerta de 2,1 m menos la holgura de arriba.
    expect(tallaQueCabe(flaco, { puerta, sala: { alto: 3.4 } })).toBeCloseTo(PUERTA_ALTO.value - HOLGURA.techo);
    // Por ancho: (2 − 2 × 0,15) / 1,4.
    expect(tallaQueCabe(ancho, { puerta, sala: { alto: 3.4 } })).toBeCloseTo((2 - 2 * HOLGURA.lado) / 1.4);
    // Una sala más baja que la puerta (una cámara) manda ella.
    expect(tallaQueCabe(flaco, { puerta, sala: { alto: 1.9 } })).toBeCloseTo(1.9 - HOLGURA.techo);
  });

  it("encoge a la talla humana si cabe; si no, a la que cabe", () => {
    expect(tallaParaEntrar(flaco, { puerta, sala: { alto: 3.4 } })).toBeCloseTo(TALLA_HUMANA.value);
    expect(tallaParaEntrar(ancho, { puerta, sala: { alto: 3.4 } })).toBeCloseTo((2 - 0.3) / 1.4);
    expect(cabe(tallaParaEntrar(ancho, { puerta, sala: { alto: 3.4 } }), ancho, { puerta, sala: { alto: 3.4 } })).toBe(true);
  });

  it("un cuerpo grande no cabe; a su talla encogida, sí", () => {
    const paso = { puerta, sala: { alto: 3.4 } };
    expect(cabe(12, flaco, paso)).toBe(false);
    expect(cabe(TALLA_HUMANA.value, flaco, paso)).toBe(true);
    expect(cabe(2.2, flaco, paso)).toBe(false);
  });

  it("la talla humana es la de una persona alta y cabe por una puerta corriente", () => {
    expect(TALLA_HUMANA.value).toBeGreaterThan(1.7);
    expect(TALLA_HUMANA.value).toBeLessThan(PUERTA_ALTO.value - HOLGURA.techo + 1e-9);
    expect(PUERTA_ALTO.reality).toBe("real");
    expect(TALLA_HUMANA.reality).toBe("ficcion");
  });
});

describe("T56 (D52: «el hechizo de talla también debería ser un selector que permita escoger la talla»)", () => {
  it("las tallas, de insecto a colosal, de la menor a la mayor, cada una con su alto, su fuente y su etiqueta", async () => {
    const { TALLAS } = await import("./talla");
    expect(TALLAS.map((t) => t.id)).toEqual(["insecto", "humana", "gigante", "colosal"]);
    const altos = TALLAS.filter((t) => t.altoM !== undefined).map((t) => t.altoM!);
    expect([...altos].sort((a, b) => a - b)).toEqual(altos);
    // Las del juego: una mantis de verdad (7 cm); una abeja de la nave ×400 (4,4 m); una mantis de la nave ×400 (28 m).
    expect(TALLAS.find((t) => t.id === "insecto")!.altoM).toBeCloseTo(0.07);
    expect(TALLAS.find((t) => t.id === "gigante")!.altoM).toBeCloseTo(4.4);
    expect(TALLAS.find((t) => t.id === "colosal")!.altoM).toBeCloseTo(28);
    for (const t of TALLAS) {
      expect(t.nombre.length, t.id).toBeLessThanOrEqual(9);
      expect(t.fuente.length, t.id).toBeGreaterThan(10);
    }
  });

  it("su factor sobre la estatura de quien la toma; la humana es la suya (1)", async () => {
    const { factorDeTalla } = await import("./talla");
    expect(factorDeTalla("humana", 1.6)).toBe(1);
    expect(factorDeTalla("gigante", 1.6)).toBeCloseTo(4.4 / 1.6);
    expect(factorDeTalla("insecto", 1.6)).toBeCloseTo(0.07 / 1.6);
    expect(factorDeTalla("nada", 1.6)).toBe(1);
  });

  it("el selector marca la suya y la de ahora; elegir la suya cancela el hechizo, otra lo lanza, la misma no hace nada", async () => {
    const { opcionesDeTalla, alElegirTalla } = await import("./talla");
    const o = opcionesDeTalla(undefined, 1.6);
    expect(o.find((x) => x.natural)?.id).toBe("humana");
    expect(o.find((x) => x.actual)?.id).toBe("humana");
    expect(o.find((x) => x.id === "gigante")?.nota).toBe("4,4 m");
    expect(o.find((x) => x.id === "humana")?.nota).toBe("1,6 m");
    const c = opcionesDeTalla("colosal", 1.6);
    expect(c.find((x) => x.actual)?.id).toBe("colosal");
    expect(alElegirTalla("colosal", "humana")).toBe("cancelar");
    expect(alElegirTalla("colosal", "insecto")).toBe("tomar");
    expect(alElegirTalla(undefined, "humana")).toBe("nada");
    expect(alElegirTalla("gigante", "gigante")).toBe("nada");
  });
});
