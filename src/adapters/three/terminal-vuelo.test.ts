import { describe, expect, it } from "vitest";
import { APEADEROS, NODOS_TIERRA, PISTA, SUELO_ISLA } from "@modules/earth-medium/data/earth-medium";
import { HORARIO, HORARIO_S, LINEAS, dondeVa, type QuienVa } from "@modules/earth-medium/application/transporte";
import { SUBE_TIERRA, paradasTierra } from "@modules/earth-medium/application/alfombras";
import { alturaIsla, altura } from "@modules/earth-medium/domain/terreno";
import { giroDe } from "@modules/nubes-abierto/data/nubes-abierto";
import { rutaAlfombra } from "@modules/nubes-abierto/domain/alfombras";
import { Solidos } from "@modules/nubes-abierto/domain/solidos";
import { terminalTierra } from "./terminal-vuelo";
import { TransporteAbierto } from "./transporte-abierto";

const n = NODOS_TIERRA.find((q) => q.id === "terminal")!;
const g = terminalTierra();
const s = new Solidos(g.attributes.position!.array, undefined, 92);
const [c, e, y0] = [Math.cos(giroDe(n)), Math.sin(giroDe(n)), alturaIsla(n)];
const dentro = (p: { readonly x: number; readonly z: number }) => ({ x: (p.x - n.x) * c - (p.z - n.z) * e, z: (p.x - n.x) * e + (p.z - n.z) * c });

describe("la Terminal de earth medio, provisional", () => {
  it("se sube a la pista andando, y se entra en la sala por su puerta", () => {
    expect(s.suelo(PISTA.x, PISTA.z, 0)).toBeCloseTo(PISTA.y, 1);
    for (let z = 20; z > -28; z -= 0.5) expect(s.suelo(2, z, 0.3), `z ${z}`).not.toBe("pared");
    expect(s.techo(2, -26, 0.3)).toBeGreaterThan(10);
  });
  it("nadie la atraviesa: ni la nave, ni los vehículos, ni las alfombras; y la parada queda libre", () => {
    const mal = new Set<string>();
    const mira = (quien: string, p: { readonly x: number; readonly y: number; readonly z: number }, r: number): void => {
      const q = dentro(p);
      if (Math.hypot(q.x, q.z) > 95) return;
      for (const [i, j] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]] as const) {
        const v = s.tramos(q.x + i, q.z + j);
        for (let k = 0; k < v.length; k += 2) if (v[k]! < p.y - y0 + 4 && v[k + 1]! > p.y - y0 + 0.6) mal.add(`${quien} a ${(p.y - y0).toFixed(0)} m`);
      }
    };
    for (const quien of Object.keys(LINEAS) as QuienVa[]) for (let t = 0; t < HORARIO_S; t += 0.25) {
      const p = dondeVa(quien, t);
      if (p) mira(quien, p, quien === "nave" ? 8 : 3);
    }
    const P = paradasTierra(altura);
    for (const a of P) for (const b of P) if (a !== b) for (const w of rutaAlfombra(a, b, SUBE_TIERRA)) mira(`alfombra ${a.id}–${b.id}`, w, 2);
    const { parada } = SUELO_ISLA.terminal!;
    for (const k of Object.keys(APEADEROS).filter((q) => q.startsWith("terminal-"))) if (Math.hypot(APEADEROS[k]!.x - parada.x, APEADEROS[k]!.z - parada.z) < 12) mal.add(k);
    expect([...mal].slice(0, 6).join("; ")).toBe("");
  });
  it("es ligera, y cuatro mallas bastan para todo lo que se mueve", () => {
    const t = new TransporteAbierto(HORARIO);
    expect(t.root.children).toHaveLength(4);
    const tri = (q: typeof g): number => q.attributes.position!.count / 3;
    const suma = t.root.children.reduce((a, m) => a + tri((m as unknown as { geometry: typeof g }).geometry), 0);
    expect(suma).toBeLessThan(9000);
    expect(tri(g)).toBeLessThan(9000);
  });
  it("no se atraviesa un vehículo parado, y quien queda dentro puede salir", () => {
    const t = new TransporteAbierto(HORARIO);
    t.frame(80, n);
    const p = dondeVa("bus", 80)!;
    const fuera = { x: p.x + 30, z: p.z };
    expect(t.choca(p.x, p.y, p.z, fuera)).toBe(true);
    expect(t.choca(p.x, p.y, p.z, p)).toBe(false);
    expect(t.choca(fuera.x, p.y, fuera.z, fuera)).toBe(false);
    expect(t.choca(p.x, p.y + 20, p.z, fuera)).toBe(false);
  });
});
