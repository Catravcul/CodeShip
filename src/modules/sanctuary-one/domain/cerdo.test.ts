import { describe, expect, it } from "vitest";
import { ADULTO_M, advance, cerdoAt, DIA_FETO, ESCALA, faseDe, GESTACION_DIAS, largoFeto, largoReal, LIFE, nextIn, RECIEN_NACIDO_M, RECIEN_NACIDO_REAL, sacoSolid, SACO, STAGES } from "./cerdo";

describe("el cerdo gigante desde el embrión (T63, D67)", () => {
  it("su gestación real: 114 días, sus estadios en orden y el parto al final", () => {
    expect(GESTACION_DIAS).toBe(114);
    for (let i = 1; i < STAGES.length; i++) expect(STAGES[i]!.at).toBeGreaterThan(STAGES[i - 1]!.at);
    expect(STAGES.find((s) => s.at === 1)!.label).toMatch(/Parto/);
  });

  it("nada encoge: el cuerpo crece cada día hasta el tamaño del recién nacido; antes del disco embrionario (13,5) no hay cuerpo", () => {
    expect(largoFeto(10)).toBe(0);
    let prev = 0;
    for (let d = 13.5; d <= 114; d += 0.25) {
      const l = largoFeto(d);
      expect(l).toBeGreaterThanOrEqual(prev);
      prev = l;
    }
    expect(prev).toBe(1);
  });

  it("cabe en su bolsa: el recién nacido, enroscado, es más corto que la bolsa", () => {
    expect(RECIEN_NACIDO_M).toBeLessThan(SACO.largo);
    expect(ADULTO_M).toBeCloseTo(1.6 * ESCALA, 6);
  });

  it("cada cambio es continuo: ningún salto entre dos instantes cercanos", () => {
    for (let x = 0; x < LIFE.gone; x += 0.001) {
      const a = cerdoAt(x);
      const b = cerdoAt(x + 0.001);
      for (const key of ["largo", "palido", "curl", "saco", "sale"] as const) expect(Math.abs(b[key] - a[key]), `${key} en ${x}`).toBeLessThan(0.12);
    }
  });

  it("la bolsa es sólida solo entera; el nido queda vacío una hora real y luego vuelve a empezar", () => {
    expect(sacoSolid(0.5)).toBe(true);
    expect(sacoSolid(1.005)).toBe(false);
    expect(nextIn(0.5, 3)).toBeUndefined();
    expect(nextIn(LIFE.gone, 3)).toBeCloseTo(3600, 0);
    let kk: number = LIFE.gone;
    for (let t = 0; t < 3601; t += 1) kk = advance(kk, 1, 3);
    expect(kk).toBeLessThan(0.01);
  });

  it("D127: sus fases reales con su día: cigoto, 2, 4, 8 células, mórula, blastocisto, eclosión, hilo, implantación, somitas, yemas, feto, parto", () => {
    const dia = (re: RegExp) => STAGES.find((s) => re.test(s.label))!.dia;
    expect(dia(/^Cigoto/)).toBe(0);
    expect(dia(/^2 células/)).toBe(1);
    expect(dia(/^4 células/)).toBe(2);
    expect(dia(/^8 células/)).toBe(3);
    expect(dia(/^Mórula/)).toBe(4);
    expect(dia(/^Blastocisto/)).toBe(5);
    expect(dia(/eclosión/)).toBe(7);
    expect(dia(/hilo de hasta un metro/)).toBe(12);
    expect(dia(/implantación/)).toBe(14);
    expect(dia(/Yemas de los miembros/)).toBe(17);
    expect(dia(/^Feto/)).toBe(32);
    expect(dia(/^Parto/)).toBe(114);
    expect(STAGES.find((s) => s.at === 1)!.label).toMatch(/ojos abiertos/);
  });

  it("D127: lo que se ve en cada fase", () => {
    expect(faseDe(0)).toBe("celulas");
    expect(faseDe(5.5)).toBe("blastocisto");
    expect(faseDe(12)).toBe("hilo");
    expect(faseDe(18)).toBe("embrion");
    expect(faseDe(DIA_FETO + 1)).toBe("feto");
    expect(cerdoAt(1).fase).toBe("lechon");
  });

  it("D127: su largo real (Keibel, Evans y Sack) y el del lechón al nacer", () => {
    expect(largoReal(22)).toBeGreaterThanOrEqual(0.0117);
    expect(largoReal(22)).toBeLessThanOrEqual(0.014);
    expect(largoReal(40)).toBeCloseTo(0.05, 3);
    expect(largoReal(80)).toBeCloseTo(0.21, 3);
    expect(largoReal(114)).toBe(RECIEN_NACIDO_REAL);
    expect(RECIEN_NACIDO_REAL).toBeGreaterThanOrEqual(0.25);
    expect(RECIEN_NACIDO_REAL).toBeLessThanOrEqual(0.3);
  });
});
