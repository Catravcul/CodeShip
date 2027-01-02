import { describe, expect, it } from "vitest";
import { corners } from "@modules/nubes-abierto/domain/modelo.test-util";
import { giroDe } from "@modules/nubes-abierto/data/nubes-abierto";
import { Solidos } from "@modules/nubes-abierto/domain/solidos";
import { APEADEROS, COMANDANTE_TIERRA, NODOS_TIERRA, POZAS_ISLA, SUELO_ISLA } from "../data/earth-medium";
import { agua, altura, alturaIsla } from "../domain/terreno";
import { ENLAGUNA, HORARIO_S, LINEAS, NAVE_S, TURISTAS_TIERRA, apeadero, dondeVa, type QuienVa } from "./transporte";
import { POR_PARADA, Turistas } from "@modules/transporte/application/turistas";

const QUIENES = Object.keys(LINEAS) as QuienVa[];
describe("la Terminal de Vuelo de earth medio y sus vehículos (Berón 2027-01-02)", () => {
  it("cada uno acaba su ronda antes de empezar otra, y no da saltos ni al empezarla", () => {
    for (const q of QUIENES) {
      const ws = LINEAS[q];
      expect(ws.at(-1)!.desde + ws.at(-1)!.dura, q).toBeLessThan(ws[0]!.desde + HORARIO_S);
      ws.slice(1).forEach((w, i) => expect(w.desde).toBeGreaterThanOrEqual(ws[i]!.desde + ws[i]!.dura));
      for (let t = 0; t < HORARIO_S * 2; t += 0.1) {
        const [a, b] = [dondeVa(q, t), dondeVa(q, t + 0.1)];
        if (!a || !b) continue;
        expect(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), `${q} a los ${t.toFixed(1)} s`).toBeLessThan(6.2);
        expect(Math.abs(Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw))), `giro de ${q} a los ${t.toFixed(1)} s`).toBeLessThan(0.25);
      }
    }
  });
  it("con la nave en la pista, el bus, la ambulancia y los bomberos la esperan en la Terminal", () => {
    const t = NAVE_S.sale - 1;
    for (const q of ["bus", "ambulancia", "bomberos"] as const) {
      const [p, a] = [dondeVa(q, t)!, apeadero(`terminal-${q}`)];
      expect(Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z), q).toBeLessThan(0.01);
      expect(p.vuela).toBe(false);
    }
    expect(dondeVa("nave", t)!.vuela).toBe(false);
    expect(dondeVa("nave", HORARIO_S - 60)).toBeUndefined();
  });
  it("los turistas suben al bus antes de que salga y a la nave antes de que despegue, y se les ve en las cuatro paradas", () => {
    const g = new Turistas(TURISTAS_TIERRA);
    const { bus } = TURISTAS_TIERRA;
    expect(g.suben).toBeLessThan(bus[0]!.sale);
    expect(g.embarcan).toBeLessThan(NAVE_S.sale);
    expect(bus.slice(1, -1)).toHaveLength(4);
    for (const e of bus.slice(1, -1)) {
      const p = dondeVa("bus", (e.llega + e.sale) / 2)!;
      expect(Math.hypot(p.x - e.parada.x, p.z - e.parada.z), e.parada.id).toBeLessThan(0.01);
      expect(Array.from({ length: g.cuantos }, (_, j) => g.en(j, e.sale + 5)).filter((w) => w && Math.hypot(w.x - e.parada.x, w.z - e.parada.z) < 5)).toHaveLength(POR_PARADA);
    }
  });
  it("ningún vehículo pasa por donde está otro", () => {
    for (let t = 0; t < HORARIO_S; t += 0.25) {
      const en = QUIENES.flatMap((q) => dondeVa(q, t) ?? []);
      en.forEach((a, i) => en.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), `a los ${t} s`).toBeGreaterThan(8)));
    }
  });
  it("los bomberos llenan el depósito en la gran laguna, flotando donde hay fondo", () => {
    expect(Array.from({ length: HORARIO_S }, (_, t) => dondeVa("bomberos", t)!).some((p) => p.flota)).toBe(true);
    const y = altura(ENLAGUNA.x, ENLAGUNA.z);
    expect(agua(ENLAGUNA.x, ENLAGUNA.z, y)! - y).toBeGreaterThan(2);
  });
  it("ninguno roza al Comandante de la Tierra colosal", () => {
    for (const q of QUIENES) for (let t = 0; t < HORARIO_S; t += 0.5) {
      const p = dondeVa(q, t);
      if (p) expect(Math.hypot(p.x - COMANDANTE_TIERRA.x, p.z - COMANDANTE_TIERRA.z), `${q} a los ${t} s`).toBeGreaterThan(COMANDANTE_TIERRA.r + 10);
    }
  });
  const POSES = QUIENES.flatMap((q) => Array.from({ length: HORARIO_S * 4 }, (_, i) => ({ q, t: i / 4, p: dondeVa(q, i / 4) })));
  for (const n of NODOS_TIERRA.filter((q) => q.id !== "terminal"))
    it(`${n.nombre}: nadie atraviesa su edificio y se para en suelo libre`, () => {
      const s = new Solidos(corners(`tierra-${n.id}`, ["", "-vidrio", "-mini", "-tela"].map((k) => `tierra-${n.id}${k}`), "tierra"), undefined, 92);
      const mal = new Set<string>();
      const q = APEADEROS[n.id];
      if (q) {
        for (let k = 0; k < 24; k++) {
          const t = s.tramos(q.x + Math.cos(k * 0.262) * q.r, q.z + Math.sin(k * 0.262) * q.r);
          if (!t.length || Math.abs(t.at(-1)! - q.y) > 0.4) mal.add(`su sitio: ${t.at(-1)}`);
        }
        const { parada, plaza } = SUELO_ISLA[n.id]!;
        if (Math.hypot(q.x - parada.x, q.z - parada.z) < q.r + 4) mal.add("en la parada de las alfombras");
        if (plaza && Math.hypot(q.x - plaza.x, q.z - plaza.z) < 4.5 + plaza.r) mal.add("en la plaza");
        const w = POZAS_ISLA[n.id];
        if (w && Math.hypot((q.x - w.x) / (w.rx * 1.2 + 4), (q.z - w.z) / (w.rz * 1.2 + 4)) < 1) mal.add("en la poza");
      }
      const [c, e, suelo] = [Math.cos(giroDe(n)), Math.sin(giroDe(n)), alturaIsla(n)];
      for (const { q: quien, t, p } of POSES) {
        if (!p?.vuela) continue;
        const [a, b] = [p.x - n.x, p.z - n.z];
        if (Math.hypot(a, b) > 95) continue;
        for (const [i, j] of [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]] as const) {
          const v = s.tramos(a * c - b * e + i, a * e + b * c + j);
          for (let k = 0; k < v.length; k += 2) if (v[k]! < p.y - suelo + 4 && v[k + 1]! > p.y - suelo + 0.6) mal.add(`${quien} a los ${t} s, a ${(p.y - suelo).toFixed(0)} m`);
        }
      }
      expect([...mal].slice(0, 6).join("; ")).toBe("");
    });
});
