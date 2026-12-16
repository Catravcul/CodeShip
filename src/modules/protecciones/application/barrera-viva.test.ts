import { describe, expect, it } from "vitest";
import { BarreraViva } from "./barrera-viva";
import { radialEsfera, radioLanza, radioTopeBarrera, type BarreraEsferica } from "../domain/barrera-esferica";

const B: BarreraEsferica = {
  centro: { x: 0, y: -100, z: 0 },
  radioCalma: 1000,
  bandaAviso: 150,
  bandaEmpuje: 300,
  bandaLanza: 60,
  empujeAvisoMs: 0.6,
  empujeFuerteMs: 15,
  lanzaMs: 20,
  celdas: 9,
  kappa: 5,
  periodoS: 120,
};
const textos = { lado: { 1: "uno", 2: "dos", 3: "tres" } } as const;
const d = (p: { x: number; y: number; z: number }) => radialEsfera(B, p).d;

/** Nada hacia fuera (en diagonal, hacia arriba) a v m/s durante s segundos; devuelve lo que pasó. */
function nadarFuera(v: number, s: number) {
  const b = new BarreraViva(B, textos);
  const dir = { x: 0.6, y: 0.48, z: 0.64 };
  let p = { x: B.centro.x + dir.x * 900, y: B.centro.y + dir.y * 900, z: B.centro.z + dir.z * 900 };
  const avisos: string[] = [];
  let max = 0;
  let lanzada = false;
  let caida = 0;
  for (let t = 0; t < s; t += 0.1) {
    const r = b.paso(0.1, p);
    if (r.aviso) avisos.push(r.aviso);
    if (r.lanzada) lanzada = true;
    const antes = d(p);
    p = b.llevar({ x: p.x + dir.x * v * 0.1, y: p.y + dir.y * v * 0.1, z: p.z + dir.z * v * 0.1 }, r.empuje, 0.1);
    caida = Math.max(caida, antes - d(p));
    max = Math.max(max, d(p));
  }
  return { avisos, max, lanzada, caida, b };
}

describe("O13: la barrera esférica en vivo", () => {
  it("cada zona, su mensaje de la esquina, una vez al entrar", () => {
    const r = nadarFuera(18, 120);
    expect(r.avisos.slice(0, 3)).toEqual(["uno", "dos", "tres"]);
  });

  it("quien no llega a la corriente fuerte se para en la expulsión (lucha y no la vence)", () => {
    const r = nadarFuera(12, 200);
    expect(r.lanzada).toBe(false);
    expect(r.max).toBeLessThan(radioLanza(B));
    expect(r.avisos).toEqual(["uno", "dos"]);
  });

  it("quien la vence llega a la capa de fuera y sale lanzado hacia dentro a gran velocidad, sin pasarla nunca", () => {
    const r = nadarFuera(18, 200);
    expect(r.lanzada).toBe(true);
    expect(r.max).toBeLessThanOrEqual(radioTopeBarrera(B) + 1e-6);
    // In one 0.1 s step she is carried back at least 1.5 m net (≥ 15 m/s faster than she swims out).
    expect(r.caida).toBeGreaterThan(1.5);
  });

  it("el lanzamiento se apaga en unos segundos (el agua lo frena)", () => {
    const b = new BarreraViva(B, textos);
    const fuera = { x: radioLanza(B) + 10, y: B.centro.y, z: 0 };
    b.paso(0.1, fuera);
    const dentro = { x: 500, y: B.centro.y, z: 0 };
    const v0 = Math.hypot(b.paso(0.1, dentro).empuje.x, b.paso(0, dentro).empuje.z);
    expect(v0).toBeGreaterThan(B.lanzaMs * 0.8);
    for (let i = 0; i < 300; i++) b.paso(0.1, dentro);
    const e = b.paso(0.1, dentro).empuje;
    expect(Math.hypot(e.x, e.y, e.z)).toBeLessThan(0.1);
  });

  it("en la calma ni empuja ni mece ni dice nada", () => {
    const b = new BarreraViva(B, textos);
    const r = b.paso(1, { x: 0, y: 0, z: 0 });
    expect(r).toMatchObject({ nivel: 0, mece: 0, lanzada: false });
    expect(r.aviso).toBeUndefined();
    expect(Math.hypot(r.empuje.x, r.empuje.y, r.empuje.z)).toBe(0);
  });
});
