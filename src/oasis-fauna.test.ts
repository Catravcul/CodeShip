import { describe, expect, it } from "vitest";
import { LEY_ESCENARIOS } from "@modules/levels/data/ley-santuarios";
import { FAUNA_OASIS } from "@modules/oasis/data/fauna";
import { agua, suelo, techo } from "@modules/oasis/domain/caverna";
import { FaunaOasis, altura, habita } from "./oasis-fauna";

describe("la fauna del oasis, en su sitio", () => {
  it("todos los de cada grupo caben en él, y son los de la ley", () => {
    const lista = new FaunaOasis({ say: () => undefined }).lista();
    for (const e of FAUNA_OASIS) expect(lista.filter((a) => a.especie === e.id).length, e.id).toBe(e.grupo * e.sitios.length);
    expect(LEY_ESCENARIOS.find((l) => l.escenario === "oasis")!.especies).toEqual(FAUNA_OASIS.map((e) => e.id));
  });
  it("en dos minutos ninguno sale de lo suyo: los del agua, dentro de ella; los del aire, entre el suelo y la bóveda", () => {
    const f = new FaunaOasis({ say: () => undefined });
    for (let i = 0; i < 240; i++) {
      f.frame(0.5, { x: 1e4, y: 0, z: 1e4, nada: false, volando: false });
      if (i % 8) continue;
      for (const a of f.lista()) {
        const e = FAUNA_OASIS.find((q) => q.id === a.especie)!;
        const p = f.posDe(a.id)!;
        expect(habita(e.medio, p.x, p.z), a.id).toBe(true);
        const [y, w] = [suelo(p.x, p.z)!, agua(p.x, p.z)];
        expect(p.y, a.id).toBeGreaterThanOrEqual(y);
        if (e.medio === "fondo" || e.medio === "agua") expect(p.y, a.id).toBeLessThan(w! - 0.3);
        if (e.medio === "aire") expect(p.y, a.id).toBeLessThan(techo(p.x, p.z) - 10);
      }
    }
  });
  it("su altura no salta de un paso al siguiente", () => {
    for (const e of FAUNA_OASIS) for (const s of e.sitios) expect(Math.abs(altura(e.medio, 0.4, s.x, s.z, 0.5, 0) - altura(e.medio, 0.4, s.x + 0.1, s.z, 0.5, 0)), e.id).toBeLessThan(0.5);
  });
});
