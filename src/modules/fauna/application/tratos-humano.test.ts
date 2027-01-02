import { describe, expect, it } from "vitest";
import { TratosHumano, alcanzaEnAltura, definido, type AnimalCerca } from "./tratos-humano";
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

describe("el ataque sigue en la escena (2026-12-16)", () => {
  const OSO: TratoHumano = { ...OSA, acoso: { golpes: 3, cadenciaS: 1, como: "te muerde el cuello", despues: "vigila", vigilaS: 10 } };
  it("hambriento y encima de ella: la sujeta (la escena lo pega a ella), la esquina dice que se defienda y cada mordisco va a su salud", () => {
    const t = new TratosHumano({ Bear: OSO }, { Bear: "un oso polar" });
    const golpes: string[] = [];
    let atacando = false;
    let texto = "";
    for (let k = 0; k < 40; k++) {
      const r = t.paso(0.25, { ...ELLA, x: k * 0.01 }, [osa({ x: 2, conCrias: false, hambre: 0.9 })]);
      golpes.push(...r.golpes.map((g) => g.causa));
      const a = r.acciones.get(7);
      if (a?.fase === "ataca") {
        atacando = true;
        texto = r.aviso ?? "";
        expect(a.haciendo).toBe("atacar-humano");
      }
    }
    expect(atacando).toBe(true);
    expect(texto).toMatch(/Defiéndete/);
    expect(golpes.filter((g) => g.includes("te muerde el cuello")).length).toBeGreaterThanOrEqual(2);
  });
  it("si se defiende con un hechizo, la suelta", () => {
    const t = new TratosHumano({ Bear: OSO }, { Bear: "un oso polar" });
    const msgs: string[] = [];
    for (let k = 0; k < 40; k++) msgs.push(...t.paso(0.25, { ...ELLA, x: k * 0.01, seDefiende: k > 6 }, [osa({ x: 2, conCrias: false, hambre: 0.9 })]).mensajes);
    expect(msgs.some((m) => m.startsWith("Le plantas cara"))).toBe(true);
  });
});

describe("alcanzaEnAltura: volando fuera de su alcance no la atacan (Berón 2026-12-17 16:18)", () => {
  const oso = { animalY: 0, largoM: 4.8, animalVuela: false, escala: 2 };
  it("un oso no alcanza a quien vuela por encima de lo que se alza", () => {
    expect(alcanzaEnAltura({ ...oso, ellaY: 8, ellaVuela: true })).toBe(false);
    expect(alcanzaEnAltura({ ...oso, ellaY: 3, ellaVuela: true })).toBe(true);
    // Flying far below it (under a ledge), it does not reach down either.
    expect(alcanzaEnAltura({ ...oso, animalY: 40, ellaY: 10, ellaVuela: true })).toBe(false);
  });
  it("a pie, la banda de siempre; un ave que vuela la alcanza en el aire", () => {
    expect(alcanzaEnAltura({ ...oso, ellaY: 8, ellaVuela: false })).toBe(true);
    expect(alcanzaEnAltura({ ...oso, ellaY: 30, ellaVuela: false })).toBe(false);
    expect(alcanzaEnAltura({ animalY: 20, largoM: 1, animalVuela: true, escala: 2, ellaY: 22, ellaVuela: true })).toBe(true);
  });
});
