import { describe, expect, it } from "vitest";
import { TratosHumano, definido, type AnimalCerca } from "./tratos-humano";
import type { TratoHumano } from "../domain/ataque-humano";

const OSA: TratoHumano = {
  sinMotivo: "huye",
  motivos: ["crias", "presa"],
  medios: ["tierra", "agua"],
  avisoM: 100,
  ataqueM: 30,
  avisoS: 4,
  cargaMs: 11,
  faroles: 1,
  aviso: "bufa y baja la cabeza",
  acecho: "te acecha",
  ataque: "te derriba de un zarpazo",
  dano: { kind: "herida", severidad: 0.5, mordedura: true },
  juego: "se alza para luchar jugando",
  carino: "se tumba a tu lado",
  fuente: "prueba",
  reality: "real",
};
const ELLA = { x: 0, z: 0, medio: "tierra" as const };
const osa = (x: Partial<AnimalCerca> = {}): AnimalCerca => ({ id: 7, especie: "Bear", x: 80, z: 0, escala: 1, vinculo: 0, conCrias: true, ...x });

describe("los animales y una persona en la escena (K4)", () => {
  it("el aviso va a la esquina y la madre se planta encarándola", () => {
    const t = new TratosHumano({ Bear: OSA }, { Bear: "una osa polar" });
    const r = t.paso(0.25, ELLA, [osa()]);
    expect(r.aviso).toMatch(/^La osa polar bufa.*crías/);
    expect(r.acciones.get(7)).toMatchObject({ fase: "amenaza", haciendo: "amenazar-humano", speed: 0, encara: { x: 0, z: 0 } });
  });

  it("si no se aleja: un farol, luego el golpe con su causa, que va a su salud", () => {
    const t = new TratosHumano({ Bear: OSA }, { Bear: "una osa polar" });
    const msgs: string[] = [];
    const golpes = [];
    for (let k = 0; k < 200; k++) {
      const r = t.paso(0.25, ELLA, [osa()]);
      msgs.push(...r.mensajes);
      golpes.push(...r.golpes);
      if (r.acciones.get(7)?.fase === "carga") expect(r.acciones.get(7)!.hacia).toBeDefined();
      if (r.golpes.length) break;
    }
    expect(msgs.some((m) => m.includes("farol"))).toBe(true);
    expect(golpes).toHaveLength(1);
    expect(golpes[0]!.causa).toBe("La osa polar te derriba de un zarpazo");
    // After the blow it draws off from her.
    const r = t.paso(0.25, ELLA, [osa({ x: 2 })]);
    expect(r.acciones.get(7)).toMatchObject({ fase: "retirada", haciendo: "retirarse" });
    expect(r.acciones.get(7)!.hacia!.x).toBeGreaterThan(50);
  });

  it("con vínculo viene a jugar a su lado, y con más le da cariño", () => {
    const t = new TratosHumano({ Bear: OSA }, { Bear: "un oso polar" });
    const r = t.paso(0.25, ELLA, [osa({ vinculo: 0.7, conCrias: false, x: 20 })]);
    expect(r.acciones.get(7)).toMatchObject({ fase: "juega", haciendo: "jugar-humano" });
    expect(r.mensajes).toEqual(["El oso polar se alza para luchar jugando"]);
    expect(r.acciones.get(7)!.hacia!.x).toBeCloseTo(3);
    // A big body stops with its snout at her side.
    const g = new TratosHumano({ Bear: OSA }, { Bear: "un oso polar" }).paso(0.25, ELLA, [osa({ vinculo: 0.7, conCrias: false, x: 20, radio: 2.5 })]);
    expect(g.acciones.get(7)!.hacia!.x).toBeCloseTo(5.5);
    const c = new TratosHumano({ Bear: OSA }, { Bear: "un oso polar" }).paso(0.25, ELLA, [osa({ vinculo: 1, conCrias: false, x: 20 })]);
    expect(c.acciones.get(7)).toMatchObject({ fase: "carino", haciendo: "carino-humano" });
  });

  it("la especie sin trato no hace nada; los que salen de su alcance olvidan la amenaza", () => {
    const t = new TratosHumano({ Bear: OSA }, {});
    expect(t.paso(0.25, ELLA, [osa({ especie: "Liebre" })]).acciones.size).toBe(0);
    t.paso(0.25, ELLA, [osa()]);
    expect(t.estado(7)?.fase).toBe("amenaza");
    t.paso(0.25, ELLA, []);
    expect(t.estado(7)).toBeUndefined();
  });

  it("la que no tiene motivo se aparta de ella", () => {
    const r = new TratosHumano({ Bear: OSA }, {}).paso(0.25, ELLA, [osa({ conCrias: false, x: 50 })]);
    expect(r.acciones.get(7)).toMatchObject({ fase: "huye", haciendo: "huir-humano" });
    expect(r.acciones.get(7)!.hacia!.x).toBeGreaterThan(100);
  });

  it("nombres definidos", () => {
    expect(definido("una morsa")).toBe("la morsa");
    expect(definido("un lobo ártico")).toBe("el lobo ártico");
    expect(definido("Doménica")).toBe("Doménica");
  });
});
