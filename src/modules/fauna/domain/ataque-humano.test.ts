import { describe, expect, it } from "vitest";
import { HAMBRE_PRESA, RETIRADA_S, VINCULO_CARINO, VINCULO_PAZ, agresion, avisoDe, inicio, motivoDe, pasoTrato, textoAviso, type ContextoTrato, type EstadoTrato, type EventoTrato, type TratoHumano } from "./ataque-humano";

const OSA: TratoHumano = {
  sinMotivo: "huye",
  motivos: ["crias", "presa"],
  medios: ["tierra", "agua"],
  avisoM: 100,
  ataqueM: 30,
  avisoS: 8,
  cargaMs: 11,
  faroles: 1,
  aviso: "bufa y baja la cabeza",
  acecho: "te acecha con la cabeza alta",
  ataque: "da un zarpazo",
  dano: { kind: "herida", severidad: 0.5, mordedura: true },
  juego: "se alza para luchar jugando",
  carino: "se tumba a tu lado",
  fuente: "prueba",
  reality: "real",
};
const BUEY: TratoHumano = { ...OSA, motivos: ["invadido"], medios: ["tierra"], avisoM: 50, ataqueM: 20, faroles: 0, juego: undefined, carino: undefined };
const LIEBRE: TratoHumano = { ...OSA, motivos: [], sinMotivo: "huye" };

const ctx = (dist: number, x: Partial<ContextoTrato> = {}): ContextoTrato => ({ dist, medio: "tierra", vinculo: 0, ...x });

/** Runs `s` seconds in steps of 0,25 s with the context `c(time)`. */
function corre(t: TratoHumano, c: (s: number) => ContextoTrato, s: number, e0: EstadoTrato = inicio(t)) {
  let e = e0;
  const ev: EventoTrato[] = [];
  for (let k = 0; k < s / 0.25; k++) {
    const r = pasoTrato(e, t, c(k * 0.25), 0.25);
    e = r.estado;
    ev.push(...r.eventos);
  }
  return { e, ev };
}

describe("cuándo un animal ataca a una persona (K4)", () => {
  it("la mayoría huye: sin motivo no ataca nunca, aunque esté encima", () => {
    const { e, ev } = corre(LIEBRE, () => ctx(2), 60);
    expect(e.fase).toBe("huye");
    expect(ev.some((x) => x.tipo === "golpe" || x.tipo === "aviso")).toBe(false);
  });

  it("la osa sin crías ni hambre no tiene motivo; con crías, sí", () => {
    expect(motivoDe(OSA, ctx(50))).toBeUndefined();
    expect(motivoDe(OSA, ctx(50, { conCrias: true }))).toBe("crias");
    expect(motivoDe(OSA, ctx(50, { hambre: HAMBRE_PRESA - 0.01 }))).toBeUndefined();
    expect(motivoDe(OSA, ctx(50, { hambre: HAMBRE_PRESA }))).toBe("presa");
  });

  it("avisa antes de atacar, y si ella se aleja se calma sin golpe", () => {
    const { e, ev } = corre(OSA, (s) => ctx(s < 3 ? 80 : 200, { conCrias: true }), 6);
    expect(ev[0]).toEqual({ tipo: "aviso", motivo: "crias" });
    expect(ev.some((x) => x.tipo === "se-calma")).toBe(true);
    expect(ev.some((x) => x.tipo === "golpe")).toBe(false);
    expect(e.fase).toBe("calma");
  });

  it("si se queda dentro del aviso, carga; la defensora primero hace un farol, luego golpea y se retira", () => {
    const { ev, e } = corre(OSA, () => ctx(80, { conCrias: true }), 60);
    const tipos = ev.map((x) => x.tipo);
    expect(tipos.indexOf("aviso")).toBeLessThan(tipos.indexOf("farol"));
    expect(tipos.indexOf("farol")).toBeLessThan(tipos.indexOf("golpe"));
    expect(tipos.filter((x) => x === "golpe")).toHaveLength(1);
    expect(e.fase).toBe("retirada");
  });

  it("el depredador no hace faroles", () => {
    const { ev } = corre(OSA, () => ctx(40, { hambre: 0.9 }), 30);
    expect(ev.some((x) => x.tipo === "farol")).toBe(false);
    expect(ev.find((x) => x.tipo === "golpe")).toEqual({ tipo: "golpe", dano: { kind: "herida", severidad: 0.5, mordedura: true } });
  });

  it("más cerca que su distancia de ataque, carga en seguida", () => {
    const { ev } = corre(OSA, () => ctx(10, { hambre: 0.9 }), 2);
    expect(ev.some((x) => x.tipo === "golpe")).toBe(true);
  });

  it("acorralado (invadido): avisa pero solo carga si se le acerca más que su distancia de ataque", () => {
    expect(corre(BUEY, () => ctx(40), 60).ev.some((x) => x.tipo === "golpe")).toBe(false);
    expect(corre(BUEY, () => ctx(15), 10).ev.some((x) => x.tipo === "golpe")).toBe(true);
  });

  it("solo ataca en su medio", () => {
    expect(motivoDe(BUEY, ctx(10, { medio: "agua" }))).toBeUndefined();
  });

  it("tras el golpe se va a lo suyo un rato", () => {
    const r = pasoTrato({ fase: "retirada", t: RETIRADA_S - 0.1, faroles: 0 }, OSA, ctx(10, { hambre: 1 }), 0.25);
    expect(r.estado.fase).toBe("calma");
  });

  it("las distancias crecen con su dibujo (×2)", () => {
    expect(avisoDe(OSA, ctx(0, { escala: 2 }))).toBe(200);
    expect(motivoDe(BUEY, ctx(90, { escala: 2 }))).toBe("invadido");
  });
});

describe("el vínculo (bond de Cold Sanctuary) baja la agresión hasta que no ataca, y luego juega o da cariño", () => {
  it("la agresión baja con el vínculo y es cero desde VINCULO_PAZ", () => {
    expect(agresion(0)).toBe(1);
    expect(agresion(VINCULO_PAZ / 2)).toBeCloseTo(0.5);
    expect(agresion(VINCULO_PAZ)).toBe(0);
  });

  it("con medio vínculo avisa más cerca, aguanta más y golpea más suave", () => {
    const c = ctx(80, { conCrias: true, vinculo: 0.3 });
    expect(avisoDe(OSA, c)).toBeCloseTo(50);
    expect(corre(OSA, () => c, 60).ev.some((x) => x.tipo === "aviso")).toBe(false);
    const g = corre(OSA, () => ({ ...c, dist: 40 }), 60).ev.find((x) => x.tipo === "golpe");
    expect(g && g.tipo === "golpe" && g.dano.severidad).toBeCloseTo(0.38, 2);
  });

  it("con vínculo de paz no ataca ni con hambre ni con crías", () => {
    for (const x of [{ hambre: 1 }, { conCrias: true }]) {
      const { ev } = corre(OSA, () => ctx(5, { vinculo: VINCULO_PAZ, ...x }), 60);
      expect(ev.some((q) => q.tipo === "aviso" || q.tipo === "golpe")).toBe(false);
    }
  });

  it("con vínculo juega cerca de ella; con más, le da cariño; con crías la madre solo la deja estar", () => {
    expect(corre(OSA, () => ctx(10, { vinculo: 0.7 }), 1).e.fase).toBe("juega");
    expect(corre(OSA, () => ctx(10, { vinculo: VINCULO_CARINO }), 1).e.fase).toBe("carino");
    expect(corre(OSA, () => ctx(10, { vinculo: 0.7, conCrias: true }), 1).e.fase).toBe("tolera");
    expect(corre(BUEY, () => ctx(10, { vinculo: 0.95 }), 1).e.fase).toBe("tolera");
  });

  it("si el vínculo sube en plena amenaza, se calma por el vínculo", () => {
    const e: EstadoTrato = { fase: "amenaza", t: 1, motivo: "crias", faroles: 1 };
    const r = pasoTrato(e, OSA, ctx(40, { conCrias: true, vinculo: 0.7 }), 0.25);
    expect(r.eventos).toEqual([{ tipo: "se-calma", porVinculo: true }]);
    expect(r.estado.fase).toBe("tolera");
  });

  it("el aviso en palabras dice qué hacer", () => {
    expect(textoAviso(OSA, "crias", "la osa polar")).toBe("La osa polar bufa y baja la cabeza: defiende a sus crías. Aléjate despacio");
    expect(textoAviso(OSA, "crias", "la osa polar", "con vínculo no te atacaría")).toMatch(/despacio; con vínculo/);
    expect(textoAviso(OSA, "presa", "el oso polar")).toMatch(/acecha.*presa/);
  });
  it("solo golpea al alcanzarla: si ella corre y aún no la alcanza, sigue cargando o se rinde", () => {
    // A charge from 80 m; she runs off at 14 m/s (as far as it keeps up): it never reaches her, so no blow.
    const { ev } = corre(OSA, (s) => ctx(80 + 2 * s, { conCrias: true }), 20);
    expect(ev.some((x) => x.tipo === "golpe")).toBe(false);
  });
  it("no juega ni da cariño donde no puede estar con ella (una orca no sube al hielo)", () => {
    const ORCA: TratoHumano = { ...OSA, medios: ["agua"] };
    const { e } = corre(ORCA, () => ctx(3, { vinculo: 1, medio: "tierra" }), 5);
    expect(["juega", "carino"]).not.toContain(e.fase);
  });
});

describe("el ataque sigue al alcanzarla (2026-12-16: «me atacaron y se fueron, en la vida real sería diferente»)", () => {
  const LEONA: TratoHumano = { ...OSA, motivos: ["presa", "crias"], faroles: 1, acoso: { golpes: 4, cadenciaS: 2, como: "te sujeta por el cuello", despues: "vigila", vigilaS: 20 } };

  it("el depredador no se va tras el primer golpe: sigue mordiendo mientras la tiene", () => {
    const { ev } = corre(LEONA, () => ctx(1, { hambre: 0.9 }), 12);
    const hasta = ev.findIndex((x) => x.tipo === "suelta");
    expect(ev.slice(0, hasta).filter((x) => x.tipo === "golpe")).toHaveLength(4);
    expect(ev[hasta]).toEqual({ tipo: "suelta", por: "harto" });
    expect(ev[hasta + 1]).toEqual({ tipo: "vigila" });
  });

  it("cada golpe de después hace menos daño que el primero", () => {
    const g = corre(LEONA, () => ctx(1, { hambre: 0.9 }), 6).ev.filter((x): x is Extract<EventoTrato, { tipo: "golpe" }> => x.tipo === "golpe");
    expect(g[1]!.dano.severidad).toBeLessThan(g[0]!.dano.severidad);
  });

  it("un depredador suelta a quien le planta cara", () => {
    const { ev, e } = corre(LEONA, (s) => ctx(1, { hambre: 0.9, seDefiende: s > 2.6 }), 4);
    expect(ev).toContainEqual({ tipo: "suelta", por: "defensa" });
    expect(e.fase).toBe("retirada");
  });

  it("la madre deja a quien se queda quieta, y se queda vigilando", () => {
    const { ev, e } = corre(LEONA, () => ctx(1, { conCrias: true, quieta: true }), 30);
    expect(ev.filter((x) => x.tipo === "golpe").length).toBeLessThan(4);
    expect(ev).toContainEqual({ tipo: "suelta", por: "quieta" });
    expect(e.fase === "vigila" || e.fase === "retirada").toBe(true);
  });

  it("si ella se zafa, el depredador con hambre vuelve a cargar; si vuelve a acercarse a la que vigila, carga sin farol", () => {
    const r = pasoTrato({ fase: "ataca", t: 0, motivo: "presa", faroles: 0, golpesDados: 1 }, LEONA, ctx(80, { hambre: 0.9 }), 0.25);
    expect(r.estado.fase).toBe("carga");
    const v = pasoTrato({ fase: "vigila", t: 0, faroles: 0 }, LEONA, ctx(5, { conCrias: true }), 0.25);
    expect(v.estado).toMatchObject({ fase: "carga", faroles: 0 });
  });

  it("sin acoso en sus datos: un golpe y se va (como antes)", () => {
    expect(corre(OSA, () => ctx(10, { hambre: 1 }), 4).ev.filter((x) => x.tipo === "golpe")).toHaveLength(1);
  });

  it("cada especie puede tener su umbral de hambre para cazar personas", () => {
    expect(motivoDe({ ...OSA, hambrePresa: 0.35 }, ctx(50, { hambre: 0.4 }))).toBe("presa");
    expect(motivoDe(OSA, ctx(50, { hambre: 0.4 }))).toBeUndefined();
  });
});
