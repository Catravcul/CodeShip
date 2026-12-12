import { describe, expect, it } from "vitest";
import { duracionViaje, enCamino, enViaje, respirar, viaje, type Respiracion } from "./viajes";

const V = { andar: 1, nadar: 2, subir: 0.5, volar: 10 } as const;
// 100 m walking, 100 m swimming, 50 m up a trunk: 100 + 50 + 100 s.
const camino = viaje(
  [
    { x: 0, y: 0, z: 0 },
    { x: 100, y: 0, z: 0, modo: "andar" },
    { x: 100, y: 0, z: 100, modo: "nadar" },
    { x: 100, y: 50, z: 100, modo: "subir" },
  ],
  V,
);

describe("un viaje por su camino", () => {
  it("cada tramo a la velocidad de cómo se va: andando, nadando o subiendo por el tronco", () => {
    expect(camino.largo).toBeCloseTo(250);
    expect(camino.duracion).toBeCloseTo(250);
    expect(enCamino(camino, 50)).toMatchObject({ x: 50, z: 0, modo: "andar" });
    expect(enCamino(camino, 125)).toMatchObject({ x: 100, z: 50, modo: "nadar" });
    const sube = enCamino(camino, 200);
    expect(sube.y).toBeCloseTo(25);
    expect(sube.modo).toBe("subir");
    // Up the trunk it keeps the heading of the last stretch on the plan (towards +z).
    expect(sube.yaw).toBeCloseTo(0);
  });

  it("sale cada tanto, se queda arriba comiendo y vuelve por el mismo camino; entre viajes está en casa", () => {
    const h = { cadaS: 1000, estanciaS: 120, vuelve: true, desfaseS: 0 };
    expect(duracionViaje(camino, h)).toEqual({ total: 620, cada: 1000 });
    expect(enViaje(camino, h, 10)?.fase).toBe("ida");
    const arriba = enViaje(camino, h, 300)!;
    expect(arriba.fase).toBe("estancia");
    expect(arriba.y).toBeCloseTo(50);
    expect(arriba.moving).toBe(false);
    const vuelta = enViaje(camino, h, 370 + 200)!;
    expect(vuelta.fase).toBe("vuelta");
    expect(vuelta.x).toBeCloseTo(50);
    // Coming back it faces the way it goes (−x).
    expect(Math.cos(vuelta.yaw)).toBeCloseTo(Math.cos(-Math.PI / 2));
    expect(Math.sin(vuelta.yaw)).toBeCloseTo(Math.sin(-Math.PI / 2));
    expect(enViaje(camino, h, 700)).toBeUndefined();
    expect(enViaje(camino, h, 1010)?.fase).toBe("ida");
  });

  it("la familia va en fila: el de detrás sale después, y vuelven en el mismo orden", () => {
    const h = { cadaS: 1000, estanciaS: 120, vuelve: true, desfaseS: 0 };
    const madre = enViaje(camino, h, 60)!;
    const cria = enViaje(camino, h, 60, 6)!;
    expect(cria.x).toBeLessThan(madre.x);
    const m2 = enViaje(camino, h, 450)!;
    const c2 = enViaje(camino, h, 450, 6)!;
    expect(m2.fase).toBe("vuelta");
    expect(c2.fase).toBe("vuelta");
    // On the way back the mother leads: she is further down the trunk.
    expect(c2.y).toBeGreaterThan(m2.y);
  });

  it("si el viaje dura más que su periodo, el periodo se alarga (siempre pasa un minuto en casa)", () => {
    const h = { cadaS: 100, estanciaS: 0, vuelve: false, desfaseS: 0 };
    expect(duracionViaje(camino, h).cada).toBe(310);
    expect(enViaje(camino, h, 255)).toBeUndefined();
    expect(enViaje(camino, h, 311)?.fase).toBe("ida");
  });

  it("un circuito por el mar no tiene vuelta: acaba donde empezó", () => {
    const h = { cadaS: 1000, estanciaS: 500, vuelve: false, desfaseS: 100 };
    expect(enViaje(camino, h, 50)).toBeUndefined();
    expect(enViaje(camino, h, 110)?.fase).toBe("ida");
    expect(enViaje(camino, h, 360)).toBeUndefined();
  });
});

describe("respirar y saltar", () => {
  const ballena: Respiracion = { buceoS: 300, superficieS: 60, saltaCada: 2, saltoS: 3 };

  it("bucea, sube a respirar y vuelve a bajar, cada animal a su compás", () => {
    const fases = new Set<string>();
    let hondoMax = 0;
    for (let t = 0; t < 2000; t += 1) {
      const r = respirar(ballena, t, 11);
      fases.add(r.fase);
      hondoMax = Math.max(hondoMax, r.hondo);
      if (r.fase !== "buceo") expect(r.hondo).toBe(0);
    }
    expect(fases.has("buceo") && fases.has("respira")).toBe(true);
    expect(hondoMax).toBeCloseTo(1);
    // Two animals are not in step.
    const a = Array.from({ length: 50 }, (_, t) => respirar(ballena, t * 7, 1).fase).join();
    const b = Array.from({ length: 50 }, (_, t) => respirar(ballena, t * 7, 2).fase).join();
    expect(a).not.toBe(b);
  });

  it("baja y sube despacio, sin saltos de profundidad", () => {
    let prev = respirar(ballena, 0, 5).hondo;
    for (let t = 0.5; t < 3000; t += 0.5) {
      const h = respirar(ballena, t, 5).hondo;
      expect(Math.abs(h - prev)).toBeLessThan(0.1);
      prev = h;
    }
  });

  it("de vez en cuando salta fuera del agua al acabar de respirar (arco de 0 a 1 y a 0)", () => {
    let saltos = 0;
    let pico = 0;
    for (let t = 0; t < 365 * 40; t += 0.25) {
      const r = respirar(ballena, t, 3);
      if (r.fase === "salta") {
        pico = Math.max(pico, r.salto);
        if (r.en < 0.25) saltos++;
      }
    }
    // About one surfacing in two over forty cycles.
    expect(saltos).toBeGreaterThan(8);
    expect(saltos).toBeLessThan(32);
    expect(pico).toBeGreaterThan(0.95);
  });

  it("la que no salta (foca, morsa) nunca sale del agua", () => {
    const foca: Respiracion = { buceoS: 600, superficieS: 90, saltaCada: 0, saltoS: 3 };
    for (let t = 0; t < 20000; t += 2) expect(respirar(foca, t, 9).fase).not.toBe("salta");
  });
});
