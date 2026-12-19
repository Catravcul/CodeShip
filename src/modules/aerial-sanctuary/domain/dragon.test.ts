import { describe, expect, it } from "vitest";
import { aleteoPennycuick, areaAlar, baileDe, cargaAlar, estadoDragon, froude, planRonda, puntosDragon, radioOcupado, velocidadMinima, type PlanRonda } from "./dragon";

const BASE: PlanRonda = {
  centro: { x: 0, z: 0 },
  obstaculos: [
    { id: "a", x: 500, z: 0, r: 100 },
    { id: "b", x: -900, z: 300, r: 200 },
  ],
  techo: 600,
  sobreTecho: 300,
  subeDescanso: 500,
  margen: 200,
  largo: 3600,
  envergadura: 3900,
  ancho: 280,
  azInicio: 0.5,
  velocidad: 320,
  velocidadDescanso: 256,
  aleteoHz: 0.045,
  aleteoAmp: 0.6,
  diedro: 0.08,
  aletazos: 3,
  planeoS: 40,
  rondaS: 480,
  descansoS: 240,
  transicionS: 45,
  alabeoMax: 0.35,
};

describe("D135 (T104): la biomecánica del dragón y su ronda (puro)", () => {
  it("el ala: área por alargamiento, carga alar, la velocidad mínima", () => {
    expect(areaAlar(12, 8)).toBeCloseTo(18, 9);
    expect(cargaAlar(100, 10, 10)).toBeCloseTo(100, 9);
    // A mute swan-like loading (~200 N/m²) needs ~14 m/s at sea level with CL 1,6.
    expect(velocidadMinima(200)).toBeGreaterThan(13);
    expect(velocidadMinima(200)).toBeLessThan(15);
  });

  it("el aleteo de Pennycuick da lo de las aves reales: una cigüeña blanca (3,4 kg, 2 m, 0,5 m²) ~2,5 Hz", () => {
    const f = aleteoPennycuick(3.4, 2, 0.5);
    expect(f).toBeGreaterThan(1.8);
    expect(f).toBeLessThan(3.2);
    // Bigger, slower.
    expect(aleteoPennycuick(250, 12, 17.8)).toBeLessThan(f);
  });

  it("Froude: k veces más grande, √k más rápido y √k más lento al aletear", () => {
    const F = froude(400);
    expect(F.velocidad).toBeCloseTo(20, 9);
    expect(F.frecuencia).toBeCloseTo(1 / 20, 9);
  });

  it("la ronda se calcula de lo que hay: lo más lejano, más media envergadura, medio cuerpo y el margen", () => {
    const o = radioOcupado(BASE.centro, BASE.obstaculos);
    expect(o.id).toBe("b");
    const r = planRonda(BASE);
    expect(r.radio).toBeCloseTo(o.r + 1950 + 140 + 200, 6);
    expect(r.altura).toBe(900);
    // Something new farther out opens it.
    const r2 = planRonda({ ...BASE, obstaculos: [...BASE.obstaculos, { id: "nuevo", x: 3000, z: 0, r: 300 }] });
    expect(r2.radio).toBeGreaterThan(r.radio + 1500);
    expect(r2.ocupado.id).toBe("nuevo");
  });

  it("su día: ronda (aletazos y planeo) y descanso (planeo, más alto); nada de su cuerpo entra en lo ocupado", () => {
    const r = planRonda(BASE);
    let aletea = 0;
    let planea = 0;
    for (let t = 0; t < 3 * (r.rondaS + r.descansoS); t += 2) {
      const e = estadoDragon(r, t);
      if (e.fase === "ronda") e.aleteando ? aletea++ : planea++;
      else expect(e.aleteando).toBe(false);
      for (const p of puntosDragon(r, e)) expect(Math.hypot(p.x, p.z), `t ${t}`).toBeGreaterThan(r.ocupado.r + r.margen);
      expect(e.en.y).toBeGreaterThanOrEqual(r.altura - 0.03 * r.ancho);
      expect(e.en.y).toBeLessThanOrEqual(r.alturaDescanso + 1e-6);
      expect(e.alabeo).toBeLessThanOrEqual(r.alabeoMax + 1e-9);
    }
    expect(aletea).toBeGreaterThan(0);
    expect(planea).toBeGreaterThan(0);
    expect(estadoDragon(r, r.rondaS + r.descansoS / 2).en.y).toBeCloseTo(r.alturaDescanso, 3);
    expect(estadoDragon(r, 10).fase).toBe("ronda");
    expect(estadoDragon(r, r.rondaS + 10).fase).toBe("descanso");
  });

  it("vuela seguido: su posición no salta (ni al pasar de la ronda al descanso)", () => {
    const r = planRonda(BASE);
    let prev = estadoDragon(r, 0).en;
    for (let t = 0.5; t < 2 * (r.rondaS + r.descansoS); t += 0.5) {
      const e = estadoDragon(r, t).en;
      expect(Math.hypot(e.x - prev.x, e.y - prev.y, e.z - prev.z) / 0.5).toBeLessThan(r.velocidad * 1.3);
      prev = e;
    }
  });

  it("D143 (T109): su ronda dice qué rodea (el reino por defecto; en la isla, las columnas de los molinos)", () => {
    expect(estadoDragon(planRonda(BASE), 1).label).toMatch(/alrededor del reino/);
    const r = planRonda({ ...BASE, donde: "de las columnas de los molinos" });
    expect(r.donde).toBe("de las columnas de los molinos");
    expect(estadoDragon(r, 1).label).toMatch(/^de ronda alrededor de las columnas de los molinos/);
  });

  it("B2, B4: su descanso dice lo suyo (el volador, planea dormido como la fragata; un nadador, otra cosa)", () => {
    const dia = BASE.rondaS + 1;
    expect(estadoDragon(planRonda(BASE), dia).label).toMatch(/fragata/);
    const r = planRonda({ ...BASE, descansa: "descansa: nada despacio, más arriba" });
    expect(estadoDragon(r, dia).label).toBe("descansa: nada despacio, más arriba");
    expect(estadoDragon(planRonda(BASE), 1).label).toMatch(/batiendo las alas/);
    expect(estadoDragon(planRonda({ ...BASE, verbos: { bate: "a coletazos", planea: "deslizándose" } }), 1).label).toMatch(/a coletazos$/);
  });

  it("O10: baila mientras recorre su ronda: olas, barridas hacia fuera y trote (acelera y afloja), sin pararse ni volver atrás", () => {
    const r = planRonda({ ...BASE, baile: baileDe(BASE.largo, { trote: 0.4, troteS: 20 }) });
    const llano = planRonda(BASE);
    const ys: number[] = [];
    const rs: number[] = [];
    const vs: number[] = [];
    let prev = estadoDragon(r, r.transicionS);
    for (let t = r.transicionS + 0.5; t < r.rondaS - r.transicionS; t += 0.5) {
      const e = estadoDragon(r, t);
      ys.push(e.en.y);
      rs.push(Math.hypot(e.en.x - r.centro.x, e.en.z - r.centro.z));
      vs.push(Math.hypot(e.en.x - prev.en.x, e.en.z - prev.en.z) / 0.5);
      // Always on round (anticlockwise): never back.
      expect(e.az).toBeGreaterThan(prev.az);
      prev = e;
    }
    // Waves up and down and sweeps out it plainly shows (most of its height and its reach), never in.
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(1.5 * r.baile!.alto);
    expect(Math.max(...rs) - r.radio).toBeGreaterThan(0.8 * r.baile!.fuera);
    expect(Math.min(...rs)).toBeGreaterThanOrEqual(r.radio - 1e-6);
    // Its pace: bursts and lulls (without trote, even).
    expect(Math.max(...vs)).toBeGreaterThan(1.25 * r.velocidad);
    expect(Math.min(...vs)).toBeLessThan(0.8 * r.velocidad);
    expect(Math.min(...vs)).toBeGreaterThan(0.3 * r.velocidad);
    const v0 = (t: number) => {
      const a = estadoDragon(llano, t).en;
      const b = estadoDragon(llano, t + 0.5).en;
      return Math.hypot(b.x - a.x, b.z - a.z) / 0.5;
    };
    expect(Math.abs(v0(100) - v0(200))).toBeLessThan(0.01 * r.velocidad);
  });

  it("O10: sus olas, si su sitio solo deja un lado, solo hacia arriba o solo hacia abajo de su altura, y tan altas como pide", () => {
    for (const lado of ["arriba", "abajo"] as const) {
      const r = planRonda({ ...BASE, baile: baileDe(BASE.largo, { alto: 400, olaSolo: lado }) });
      const ys: number[] = [];
      for (let t = r.transicionS; t < r.rondaS - r.transicionS; t += 0.5) ys.push(estadoDragon(r, t).en.y - r.altura);
      const ola = 0.02 * r.ancho;
      if (lado === "arriba") {
        expect(Math.min(...ys)).toBeGreaterThan(-ola - 1e-6);
        expect(Math.max(...ys)).toBeGreaterThan(0.9 * 400);
      } else {
        expect(Math.max(...ys)).toBeLessThan(ola + 1e-6);
        expect(Math.min(...ys)).toBeLessThan(-0.9 * 400);
      }
    }
  });
});
