import { describe, expect, it } from "vitest";
import { ProteccionViva, vaiven } from "./proteccion-viva";
import { radial, radioTope, radioTorbellinos, alcanceBorde, type LimiteNatural } from "../domain/limite-escalonado";
import { PROTECCIONES_SANTUARIOS, proteccion } from "../data/protecciones";
import { CARRERA } from "@modules/aerial-sanctuary/domain/carrera";
import { TALLA_MAX_M } from "@modules/magia/domain/talla";

const L: LimiteNatural = { centro: { x: 0, z: 0 }, radioCalma: 100, bandaAviso: 50, empujeAvisoMs: 0.5, bandaLateral: 100, techoCalma: 200, bandaTecho: 50, empujeTopeMs: 40, giro: 0.2, pasoTorbellino: 30, anchoTorbellino: 5 };
const textos = { lado: { 1: "aviso", 2: "empuja", 3: "devuelve" }, arriba: { 1: "aviso arriba", 2: "baja", 3: "más arriba no" } } as const;

/** O7b: la protección de cada santuario, en vivo: lo que la empuja, la mece y lo que le dice en la esquina. */
describe("O7b: la protección en vivo (común a todas las escenas)", () => {
  it("cada paso de la escalada se dice una vez al entrar en él; al volver a la calma, se olvida", () => {
    const p = new ProteccionViva(L, textos);
    const dichos: string[] = [];
    for (const x of [50, 120, 130, 160, 200, 230, 160, 120, 50, 120]) {
      const r = p.paso(0.1, { x, y: 0, z: 0 });
      if (r.aviso) dichos.push(r.aviso);
    }
    expect(dichos).toEqual(["aviso", "empuja", "devuelve", "aviso"]);
  });

  it("arriba, sus propios textos", () => {
    const p = new ProteccionViva(L, textos);
    expect(p.paso(0.1, { x: 0, y: 220, z: 0 }).aviso).toBe("aviso arriba");
  });

  it("sin textos de arriba, los de lado", () => {
    const p = new ProteccionViva(L, { lado: textos.lado });
    expect(p.paso(0.1, { x: 0, y: 220, z: 0 }).aviso).toBe("aviso");
  });

  it("la mece poco a poco (sin saltos) y la empuja hacia dentro; empujar la deja dentro del tope", () => {
    const p = new ProteccionViva(L, textos);
    const a = p.paso(0.1, { x: radioTorbellinos(L) + 50, y: 0, z: 0 });
    expect(a.mece).toBeGreaterThan(0);
    expect(a.mece).toBeLessThan(0.2);
    expect(a.empuje.x).toBeLessThan(0);
    for (let i = 0; i < 100; i++) p.paso(0.1, { x: radioTorbellinos(L) + 50, y: 0, z: 0 });
    expect(p.mece).toBeGreaterThan(0.6);
    const q = p.empujar({ x: 10_000, y: 0, z: 0 }, 0.1);
    expect(q.x).toBeLessThanOrEqual(L.radioCalma + L.bandaAviso + L.bandaLateral + 1e-9);
  });

  it("el vaivén de la cámara crece con lo que la mece y es cero en la calma", () => {
    expect(vaiven(0, 3)).toEqual({ lado: 0, arriba: 0, giro: 0 });
    const v = vaiven(1, 1.3);
    expect(Math.abs(v.lado) + Math.abs(v.arriba) + Math.abs(v.giro)).toBeGreaterThan(0);
    expect(Math.abs(vaiven(0.5, 1.3).lado)).toBeCloseTo(Math.abs(v.lado) / 2, 6);
  });

  it("O17: a cualquier marcha (la más rápida del juego con Impulso y talla colosal, y más) nunca llega al límite; se para antes, con rachas y fotogramas largos", () => {
    // The fastest in the game: the top gear (CARRERA) × Impulso's fastest option (×1,8, magia/data/hechizos.ts «carrera»)
    // × the colossal size over a person's 1,6 m (if her stride grew with it); and far beyond, any speed.
    const fastest = Math.max(CARRERA.corre, CARRERA.nada, CARRERA.vuela) * 1.8 * (TALLA_MAX_M / 1.6);
    for (const id of PROTECCIONES_SANTUARIOS.filter((q) => q.limite).map((q) => q.id)) {
      const Lz = proteccion(id).limite;
      for (const v of [1.6, CARRERA.vuela, fastest, 5000]) {
        for (const dt of [1 / 60, 1 / 10]) {
          const p = new ProteccionViva(Lz, proteccion(id).textos);
          // Straight out from the centre along +x (as a scene does: her move, then the push).
          let q = { x: Lz.centro.x + Lz.radioCalma - 10, y: 0, z: Lz.centro.z };
          let max = 0;
          for (let i = 0; i < 60 / dt; i++) {
            const u = radial(Lz, q.x, q.z);
            const dir = u.r > 0 ? { x: u.ux, z: u.uz } : { x: 1, z: 0 };
            q = { ...q, x: q.x + dir.x * v * dt, z: q.z + dir.z * v * dt };
            p.paso(dt, q);
            q = p.empujar(q, dt);
            max = Math.max(max, radial(Lz, q.x, q.z).r);
          }
          expect(max, `${id} v ${v} dt ${dt}`).toBeLessThan(radioTope(Lz));
          if (v === fastest && dt === 1 / 60) expect(alcanceBorde(Lz, v).radio, id).toBeLessThan(radioTope(Lz));
        }
      }
    }
  });

  it("O17: la tormenta de la pantalla entra poco a poco y, al volver a la calma, se va del todo", () => {
    const p = new ProteccionViva(L, textos);
    const fuera = { x: radioTorbellinos(L) + 80, y: 0, z: 0 };
    const a = p.paso(0.05, fuera).tapa;
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(0.3);
    for (let i = 0; i < 100; i++) p.paso(0.05, fuera);
    expect(p.tapa).toBeGreaterThan(0.8);
    let antes = p.tapa;
    for (let i = 0; i < 80; i++) {
      const t = p.paso(0.05, { x: 0, y: 0, z: 0 }).tapa;
      expect(t).toBeLessThanOrEqual(antes);
      antes = t;
    }
    expect(p.tapa).toBe(0);
  });
});
