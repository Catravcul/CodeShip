import { describe, expect, it } from "vitest";
import { FAUNA_PREHISTORICA } from "@modules/aerial-sanctuary/data/prehistorico";
import { FAUNA_NUBES } from "@modules/nubes-abierto/data/fauna";
import { Troncos, plantado } from "@modules/nubes-abierto/domain/plantado";
import { Malla, agua } from "@modules/nubes-abierto/domain/terreno";
import { FaunaNubes } from "./nubes-fauna";

describe("la fauna de las nubes, en su sitio", () => {
  const malla = new Malla();
  const troncos = new Troncos(plantado());
  const nueva = (): FaunaNubes => new FaunaNubes(malla, (x, z) => troncos.cima(x, z) === undefined, { say: () => undefined });
  it("son los seis insectos prehistóricos, y todos los de cada grupo caben en él", () => {
    expect(FAUNA_NUBES.map((e) => e.id).sort()).toEqual([...FAUNA_PREHISTORICA].sort());
    const lista = nueva().lista();
    for (const e of FAUNA_NUBES) for (const [g] of e.sitios.entries()) expect(lista.filter((a) => a.id.startsWith(`${e.id}:${g}:`)).length, `${e.id} ${g}`).toBe(e.grupo);
  });
  it("en dos minutos ninguno sale de lo suyo: ni los que andan se meten en el agua honda, ni los que vuelan bajan del suelo", () => {
    const f = nueva();
    for (let i = 0; i < 240; i++) {
      f.frame(0.5, { x: 1e4, y: 0, z: 1e4, nada: false, volando: false });
      if (i % 8) continue;
      for (const a of f.lista()) {
        const e = FAUNA_NUBES.find((q) => q.id === a.especie)!;
        const p = f.posDe(a.id)!;
        expect(f.habita(e.medio, p.x, p.z), a.id).toBe(true);
        const y = malla.suelo(p.x, p.z)!;
        if (e.medio === "aire") expect(p.y, a.id).toBeGreaterThan(Math.max(y, agua(p.x, p.z, y) ?? -99) + 1);
        else expect(p.y, a.id).toBeCloseTo(y, 5);
      }
    }
  });
  it("el que vino a ver desde la ventana Fauna no huye de ella; los demás, sí", () => {
    const lejos = (tranquilo: boolean): number => {
      const f = nueva();
      const id = "pulmonoscorpius:2:0";
      if (tranquilo) f.tranquilo = id;
      const p0 = { ...f.posDe(id)! };
      // She keeps 5 m from it, as when she follows it.
      for (let i = 0; i < 600; i++) {
        const p = f.posDe(id)!;
        f.frame(0.05, { x: p.x + 5, y: p.y, z: p.z, nada: false, volando: false });
      }
      return Math.hypot(f.posDe(id)!.x - p0.x, f.posDe(id)!.z - p0.z);
    };
    // (In half a minute of its round, at most 15 m.)
    expect(lejos(true)).toBeLessThanOrEqual(15.1);
    expect(lejos(false)).toBeGreaterThan(20);
  });
});
