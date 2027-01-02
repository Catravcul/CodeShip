import { describe, expect, it } from "vitest";
import { TRATOS_S1 } from "./tratos-humano";
import { TRAITS } from "./rasgos";
import { HAMBRE_PRESA, inicio, pasoTrato } from "@modules/fauna/domain/ataque-humano";

const especies = Object.keys(TRAITS).filter((s) => s !== "Humano");

describe("cómo trata a una persona cada animal del santuario 1 (K4)", () => {
  it("cada especie de la fauna tiene su trato, con fuente y etiqueta", () => {
    for (const s of especies) {
      const t = TRATOS_S1[s];
      expect(t, s).toBeDefined();
      expect(t!.fuente.length, s).toBeGreaterThan(20);
      expect(t!.reality, s).toBe("real");
      if (t!.motivos.length) {
        expect(t!.aviso, s).not.toBe("");
        expect(t!.ataque, s).not.toBe("");
        expect(t!.ataqueM, s).toBeLessThan(t!.avisoM);
      }
    }
  });

  it("la mayoría no ataca sin motivo, y solo el oso polar caza personas", () => {
    expect(especies.filter((s) => TRATOS_S1[s]!.motivos.length === 0).length).toBeGreaterThanOrEqual(5);
    expect(especies.filter((s) => TRATOS_S1[s]!.motivos.includes("presa"))).toEqual(["Bear"]);
  });

  it("todos los que atacan avisan antes: quieta en el borde de su aviso, hay segundos para irse", () => {
    for (const s of especies) {
      const t = TRATOS_S1[s]!;
      if (!t.motivos.length) continue;
      const c = { dist: t.avisoM * 0.9, medio: t.medios[0]!, vinculo: 0, conCrias: true, hambre: HAMBRE_PRESA };
      const r = pasoTrato(inicio(t), t, c, 0.25);
      expect(r.eventos[0]?.tipo, s).toBe("aviso");
      expect(t.avisoS, s).toBeGreaterThanOrEqual(3);
    }
  });

  it("ningún golpe manda a la cama de una vez (sin gore: un golpe o una herida que se cura)", () => {
    for (const s of especies) expect(TRATOS_S1[s]!.dano.severidad, s).toBeLessThan(0.6);
  });
});
