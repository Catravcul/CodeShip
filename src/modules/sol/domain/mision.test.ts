import { describe, expect, it } from "vitest";
import { avanzar, entraEnPozo, etapaActual, fraccionDescenso, hecha, misionNueva, profMaximaM, profundidadKm, profundidadM, puedeBajar, HOLGURA_POZO_M } from "./mision";
import { DESCENSO, ETAPAS_SOL, LLEGADA_TIERRA, POZO, enProfundidad } from "../data/mision";
import { RADIO_SOL_KM } from "../data/capas";

const E = ETAPAS_SOL;
const R = RADIO_SOL_KM.valor;
const km = (m: number) => profundidadKm(m, DESCENSO);

describe("la primera misión (D168): de la fotosfera al centro del Sol por sus capas", () => {
  it("sus etapas en orden: el punto de descenso, la zona convectiva, la radiativa, el núcleo, el pozo y la Tierra", () => {
    expect(E.map((q) => q.id)).toEqual(["descenso", "convectiva", "radiativa", "nucleo", "pozo", "tierra"]);
    expect(E.filter((q) => q.capa).map((q) => q.capa)).toEqual(["convectiva", "radiativa", "nucleo"]);
    for (const q of E) expect(q.texto.length).toBeGreaterThan(10);
  });
  it("las profundidades son las de NASA: la tacoclina al 70 % del radio (~209 000 km) y el núcleo al 25 % (~522 000 km)", () => {
    const hasta = E.flatMap((q) => (q.condicion.tipo === "profundidad" ? [q.condicion.hastaKm] : []));
    expect(hasta[0]).toBeCloseTo(0.3 * R, 0);
    expect(hasta[1]).toBeCloseTo(0.75 * R, 0);
    expect(hasta[2]).toBeGreaterThan(0.95 * R);
    expect(hasta).toEqual([...hasta].sort((a, b) => a - b));
  });
  it("empieza por llegar al punto de descenso; antes, la fotosfera no se abre", () => {
    let e = misionNueva();
    expect(etapaActual(e, E)!.id).toBe("descenso");
    expect(puedeBajar(e, E)).toBe(false);
    expect(profMaximaM(e, E, DESCENSO)).toBe(0);
    // Bajar sin haber llegado no cuenta (ni se recuerda).
    e = avanzar(e, { profKm: 300_000 }, E);
    expect(e.etapa).toBe(0);
    expect(e.profMaxKm).toBe(0);
    e = avanzar(e, { enDescenso: true }, E);
    expect(etapaActual(e, E)!.id).toBe("convectiva");
    expect(puedeBajar(e, E)).toBe(true);
    expect(profMaximaM(e, E, DESCENSO)).toBe(DESCENSO.totalM - HOLGURA_POZO_M);
  });
  it("avanza con la profundidad, capa tras capa; si baja dos de golpe, pasan las dos; subir no la deshace", () => {
    let e = avanzar(misionNueva(), { enDescenso: true }, E);
    e = avanzar(e, { profKm: 100_000 }, E);
    expect(etapaActual(e, E)!.id).toBe("convectiva");
    e = avanzar(e, { profKm: 0.3 * R + 1 }, E);
    expect(etapaActual(e, E)!.id).toBe("radiativa");
    e = avanzar(e, { profKm: 10 }, E);
    expect(etapaActual(e, E)!.id).toBe("radiativa");
    expect(e.profMaxKm).toBeCloseTo(0.3 * R + 1, 0);
    const golpe = avanzar(avanzar(misionNueva(), { enDescenso: true }, E), { profKm: 0.8 * R }, E);
    expect(etapaActual(golpe, E)!.id).toBe("nucleo");
  });
  it("en el centro, la etapa del pozo: solo entra en su turno, sobre su boca y tocándola", () => {
    let e = avanzar(misionNueva(), { enDescenso: true }, E);
    const fondo = DESCENSO.totalM - HOLGURA_POZO_M;
    // Antes de bajar al centro no entra, aunque esté encima.
    expect(entraEnPozo(e, E, { x: 0, z: 0, profM: fondo }, POZO, DESCENSO)).toBe(false);
    e = avanzar(e, { profKm: km(fondo) }, E);
    expect(etapaActual(e, E)!.id).toBe("pozo");
    expect(entraEnPozo(e, E, { x: 0, z: 0, profM: fondo }, POZO, DESCENSO)).toBe(true);
    expect(entraEnPozo(e, E, { x: POZO.radioM + 1, z: 0, profM: fondo }, POZO, DESCENSO)).toBe(false);
    expect(entraEnPozo(e, E, { x: 0, z: 0, profM: fondo - 10 }, POZO, DESCENSO)).toBe(false);
    e = avanzar(e, { enPozo: true }, E);
    expect(etapaActual(e, E)!.id).toBe("tierra");
    expect(hecha(e, E)).toBe(false);
    e = avanzar(e, { enTierra: true }, E);
    expect(hecha(e, E)).toBe(true);
    expect(etapaActual(e, E)).toBeUndefined();
  });
  it("entrar en el pozo o llegar a la Tierra antes de su turno no cuenta", () => {
    const e = avanzar(misionNueva(), { enDescenso: true, enPozo: true, enTierra: true }, E);
    expect(etapaActual(e, E)!.id).toBe("convectiva");
  });
});

describe("la escala del descenso (licencia) y lo que hay a cada profundidad (NASA)", () => {
  it("720 m de escena son el radio entero: 0 en la fotosfera, R☉ en el centro, y vuelta", () => {
    expect(km(0)).toBe(0);
    expect(km(DESCENSO.totalM)).toBe(R);
    expect(km(-5)).toBe(0);
    expect(km(5000)).toBe(R);
    expect(profundidadM(km(300), DESCENSO)).toBeCloseTo(300, 6);
    expect(DESCENSO.dato.realidad).toBe("licencia");
    expect(fraccionDescenso(R / 2, DESCENSO)).toBe(0.5);
  });
  it("la capa y la temperatura suben al bajar: la convectiva arriba, la radiativa, el núcleo a 15,7 millones de K en el centro", () => {
    expect(enProfundidad(0).capa.id).toBe("fotosfera");
    expect(enProfundidad(1000).capa.id).toBe("convectiva");
    expect(enProfundidad(0.5 * R).capa.id).toBe("radiativa");
    expect(enProfundidad(0.9 * R).capa.id).toBe("nucleo");
    expect(enProfundidad(R).temperaturaK).toBeCloseTo(1.571e7, -3);
    expect(enProfundidad(R).presionBar).toBeCloseTo(2.477e11, -6);
    const ts = [1000, 100_000, 200_000, 300_000, 500_000, 600_000, R].map((k) => enProfundidad(k).temperaturaK);
    expect(ts).toEqual([...ts].sort((a, b) => a - b));
  });
  it("el pozo y la llegada a la Tierra son ficción nuestra; la llegada es despertar en el ring (Berón 2026-12-17)", () => {
    expect(POZO.que.realidad).toBe("ficcion");
    expect(POZO.radioM).toBeGreaterThan(10);
    expect(LLEGADA_TIERRA.etiqueta).toMatch(/sueño/);
    // Berón 2026-12-17: the lake was a dream: she wakes in the ring (the fight building's escenario).
    expect(LLEGADA_TIERRA.siguiente).toBe("ring");
  });
});
