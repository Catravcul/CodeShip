import { describe, expect, it } from "vitest";
import { EMPLAZAMIENTOS, ESTACIONES_SABANA, SECTORES, centroSector, sectorDe } from "../data/sab-map";
import { NIVEL_LAGO, RIBERA } from "./hidro";
import { KOPJES, altura, cascada, enCordillera, hidro, mascaras, natural, type Mascaras } from "./relieve";
import { crestas, fbm, h01, ruido } from "./ruido";

describe("el ruido de la sabana", () => {
  it("es el mismo siempre y no se sale de su rango", () => {
    expect(ruido(12.3, -4.5, 7)).toBe(ruido(12.3, -4.5, 7));
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < 4000; i++) {
      const v = fbm(i * 0.173, i * -0.091, 4, 3);
      min = Math.min(min, v);
      max = Math.max(max, v);
      const c = crestas(i * 0.173, i * 0.051, 4, 5);
      expect(c).toBeGreaterThanOrEqual(0);
      expect(c).toBeLessThanOrEqual(1);
      expect(h01(i, -i, 2)).toBeLessThan(1);
    }
    expect(min).toBeGreaterThan(-1.2);
    expect(max).toBeLessThan(1.2);
    expect(max - min).toBeGreaterThan(0.8);
  });
  it("vale 0 en los nudos de la rejilla (ruido de gradiente) y es continuo", () => {
    expect(ruido(3, -8, 1)).toBeCloseTo(0, 10);
    expect(Math.abs(ruido(3.0001, -8, 1) - ruido(3, -8, 1))).toBeLessThan(0.001);
  });
});

describe("los sectores (lámina 09)", () => {
  it("son 64 de 1 km: A–H de oeste a este, 1–8 de norte a sur", () => {
    expect(SECTORES).toHaveLength(64);
    expect(sectorDe(-3999, -3999)).toBe("A1");
    expect(sectorDe(3999, 3999)).toBe("H8");
    expect(sectorDe(-500, -2500)).toBe("D2");
    expect(sectorDe(4001, 0)).toBeUndefined();
    for (const s of SECTORES) {
      const c = centroSector(s);
      expect(sectorDe(c.x, c.z)).toBe(s);
    }
  });
});

describe("el relieve (lámina 07)", () => {
  it("tiene las mesetas al noroeste, la cordillera al noreste y el valle abierto en medio", () => {
    const valle = altura(0, -1500);
    expect(valle).toBeGreaterThan(10);
    expect(valle).toBeLessThan(60);
    // On the big mesa (B2), well above the valley; and its top is nearly flat.
    expect(altura(-2750, -2650) - valle).toBeGreaterThan(50);
    expect(Math.abs(altura(-2750, -2650) - altura(-2650, -2600))).toBeLessThan(8);
    // The cordillera: its spine stands hundreds of metres over the valley.
    let cumbre = 0;
    for (let x = 2000; x <= 4000; x += 100) for (let z = -4000; z <= -1000; z += 100) cumbre = Math.max(cumbre, altura(x, z));
    expect(cumbre).toBeGreaterThan(300);
    expect(enCordillera(2900, -3000)).toBeGreaterThan(0.7);
    expect(enCordillera(-1000, 1000)).toBe(0);
  });
  it("baja hacia el sur: por ahí sale el agua", () => {
    const media = (z: number): number => {
      let t = 0;
      for (let x = -1500; x <= 1500; x += 250) t += natural(x, z);
      return t / 13;
    };
    expect(media(-3500)).toBeGreaterThan(media(3500) + 15);
  });
  it("tiene las colinas de la periferia y los refugios rocosos", () => {
    expect(altura(3100, 3000) - altura(1500, 3000)).toBeGreaterThan(40);
    expect(altura(-3500, 2300) - altura(-2000, 2300)).toBeGreaterThan(30);
    for (const k of KOPJES) expect(altura(k.x, k.z) - altura(k.x + k.r * 2, k.z)).toBeGreaterThan(4);
  });
  it("sigue fuera del mapa sin escalón (lo que se ve en el horizonte)", () => {
    for (const [x, z] of [[4000, 0], [0, 4000], [-4000, -4000], [9000, 2000]] as const) expect(Math.abs(altura(x + 1, z) - altura(x - 1, z))).toBeLessThan(3);
  });
});

describe("el agua (lámina 10)", () => {
  const H = hidro();
  it("el lago central está a su nivel y es hondo en medio", () => {
    expect(H.cuerpos[0]!.nivel).toBe(NIVEL_LAGO);
    const fondo = altura(-350, 550);
    expect(fondo).toBeLessThan(NIVEL_LAGO - 4);
    expect(H.agua(-350, 550, fondo)).toBe(NIVEL_LAGO);
    // In the dry season it stands lower.
    expect(H.agua(-350, 550, fondo, ESTACIONES_SABANA[0])).toBe(NIVEL_LAGO - ESTACIONES_SABANA[0]!.bajaLago);
  });
  it("cada río solo baja, y su cauce queda bajo su agua", () => {
    expect(H.rios.map((r) => r.def.id).sort()).toEqual(["afluente-norte", "arroyo-alto", "arroyo-comandante", "arroyo-este", "cascada", "desague", "principal"]);
    for (const r of H.rios) {
      for (let i = 1; i < r.nivel.length; i++) expect(r.nivel[i]!).toBeLessThanOrEqual(r.nivel[i - 1]!);
      for (let i = 3; i < r.x.length - 3; i += 7) {
        // On the map and out of the lake (where the lake's bed rules); a spring is a trickle at its source.
        if (r.def.manantial && r.s[i]! < 200) continue;
        if (Math.abs(r.x[i]!) > 3900 || Math.abs(r.z[i]!) > 3900 || H.cuerpos.some((c) => H.sdf(c, r.x[i]!, r.z[i]!) < 60)) continue;
        const suelo = altura(r.x[i]!, r.z[i]!);
        expect(suelo, `${r.def.id} a ${Math.round(r.s[i]!)} m`).toBeLessThan(r.nivel[i]! - 0.3);
        expect(H.agua(r.x[i]!, r.z[i]!, suelo), `${r.def.id} a ${Math.round(r.s[i]!)} m`).toBeCloseTo(r.nivel[i]!, 0);
      }
    }
  });
  it("el principal entra por el norte y llega al lago; el desagüe sale por el sur más bajo que el lago", () => {
    const p = H.rios.find((r) => r.def.id === "principal")!;
    expect(p.z[0]!).toBeLessThan(-4000);
    expect(p.nivel[0]!).toBeGreaterThan(NIVEL_LAGO + 10);
    expect(p.nivel[p.nivel.length - 1]!).toBeCloseTo(NIVEL_LAGO, 1);
    const d = H.rios.find((r) => r.def.id === "desague")!;
    expect(d.nivel[0]!).toBe(NIVEL_LAGO);
    expect(d.z[d.z.length - 1]!).toBeGreaterThan(4000);
    expect(d.nivel[d.nivel.length - 1]!).toBeLessThan(NIVEL_LAGO - 8);
  });
  it("el afluente del norte se une al río de la cascada a su mismo nivel", () => {
    const a = H.rios.find((r) => r.def.id === "afluente-norte")!;
    const c = H.rios.find((r) => r.def.id === "cascada")!;
    let cerca = Infinity;
    let niv = 0;
    for (let i = 0; i < c.x.length; i++) {
      const d = Math.hypot(c.x[i]! - a.x[a.x.length - 1]!, c.z[i]! - a.z[a.z.length - 1]!);
      if (d < cerca) {
        cerca = d;
        niv = c.nivel[i]!;
      }
    }
    expect(cerca).toBeLessThan(30);
    expect(a.nivel[a.nivel.length - 1]!).toBeCloseTo(niv, 1);
  });
  it("la cascada cae de verdad: del labio del valle colgado a la poza hay decenas de metros", () => {
    const c = cascada();
    const alto = H.rios.find((r) => r.def.id === "arroyo-alto")!;
    const bajo = H.rios.find((r) => r.def.id === "cascada")!;
    expect(alto.nivel[alto.nivel.length - 1]! - bajo.nivel[0]!).toBeGreaterThan(30);
    expect(Math.hypot(c.labio[0] - c.poza[0], c.labio[1] - c.poza[1])).toBeLessThan(160);
    expect(altura(c.labio[0], c.labio[1]) - altura(c.poza[0], c.poza[1])).toBeGreaterThan(30);
  });
  it("un humedal por el que pasa un arroyo está al nivel del arroyo", () => {
    const a = H.rios.find((r) => r.def.id === "arroyo-este")!;
    for (const id of ["humedal-norte", "humedal-sur"]) {
      const c = H.cuerpos.find((q) => q.id === id)!;
      let cerca = Infinity;
      let niv = 0;
      for (let i = 0; i < a.x.length; i++) {
        const d = Math.hypot(a.x[i]! - c.circulos[0]![0], a.z[i]! - c.circulos[0]![1]);
        if (d < cerca) {
          cerca = d;
          niv = a.nivel[i]!;
        }
      }
      expect(c.nivel, id).toBeCloseTo(niv, 3);
    }
  });
  it("fuera de la ribera no hay agua aunque el suelo esté más bajo que el río", () => {
    const p = H.rios.find((r) => r.def.id === "principal")!;
    const i = Math.floor(p.x.length / 2);
    expect(H.agua(p.x[i]! + p.ancho[i]! + RIBERA + 40, p.z[i]!, p.nivel[i]! - 5)).toBeUndefined();
  });
  it("las charcas de temporada se secan en la seca; los humedales no", () => {
    const charca = H.cuerpos.find((c) => c.id === "charca-llanura")!;
    const [x, z] = charca.circulos[0]!;
    const suelo = altura(x, z);
    expect(H.agua(x, z, suelo, ESTACIONES_SABANA[1])).toBe(charca.nivel);
    expect(H.agua(x, z, suelo, ESTACIONES_SABANA[0])).toBeUndefined();
    const hum = H.cuerpos.find((c) => c.id === "humedal-norte")!;
    const [hx, hz] = hum.circulos[0]!;
    expect(H.agua(hx, hz, altura(hx, hz), ESTACIONES_SABANA[0])).toBeDefined();
  });
});

describe("los emplazamientos (lámina 11)", () => {
  const H = hidro();
  it("cada edificio tiene su claro llano y seco (el Comandante colosal, su lago: comandante-colosal.test.ts)", () => {
    for (const e of EMPLAZAMIENTOS) {
      expect(sectorDe(e.x, e.z)).toBe(e.sector);
      if (e.enLago) continue;
      const c = altura(e.x, e.z);
      expect(H.agua(e.x, e.z, c), e.id).toBeUndefined();
      for (let a = 0; a < 6.28; a += 0.7) {
        const x = e.x + Math.cos(a) * e.claro * 0.95;
        const z = e.z + Math.sin(a) * e.claro * 0.95;
        expect(Math.abs(altura(x, z) - c), e.id).toBeLessThan(0.05);
        expect(H.agua(x, z, altura(x, z)), e.id).toBeUndefined();
      }
      expect(sectorDe(e.x, e.z)).toBe(e.sector);
    }
  });
  it("están separados: nunca dos exteriores pesados cerca a la vez (más de 1 km entre todos)", () => {
    for (const a of EMPLAZAMIENTOS) for (const b of EMPLAZAMIENTOS) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.id}–${b.id}`).toBeGreaterThan(1000);
  });
  it("SAB-002 va en D2, en llano, con la puerta al sur; la Matriz, sobre la meseta", () => {
    const e = EMPLAZAMIENTOS.find((q) => q.id === "SAB-002")!;
    expect([e.x, e.z, e.mira]).toEqual([-500, -2500, 0]);
    const m = EMPLAZAMIENTOS.find((q) => q.id === "SAB-003")!;
    expect(altura(m.x, m.z) - altura(e.x, e.z)).toBeGreaterThan(40);
  });
  it("las alternativas sin decidir quedan guardadas (Matriz en E5, BIO-001 en E2), en seco", () => {
    for (const e of EMPLAZAMIENTOS) {
      if (!e.alternativa) continue;
      expect(sectorDe(e.alternativa.x, e.alternativa.z)).toBe(e.alternativa.sector);
      expect(H.agua(e.alternativa.x, e.alternativa.z, altura(e.alternativa.x, e.alternativa.z)), e.id).toBeUndefined();
    }
    expect(EMPLAZAMIENTOS.filter((e) => e.alternativa).map((e) => e.id)).toEqual(["SAB-003", "BIO-001"]);
  });
});

describe("lo que cubre el suelo", () => {
  const m: Mascaras = { humedad: 0, dosel: 0, desnudo: 0, roca: 0 };
  it("la ribera es húmeda y arbolada; el cauce, desnudo; el claro de un edificio, sin árboles", () => {
    const p = hidro().rios.find((r) => r.def.id === "principal")!;
    const i = Math.floor(p.x.length / 2);
    mascaras(p.x[i]!, p.z[i]!, altura(p.x[i]!, p.z[i]!), 0, m);
    expect(m.desnudo).toBeGreaterThan(0.9);
    expect(m.dosel).toBeLessThan(0.05);
    let arbolada = 0;
    for (let k = 20; k < 60; k += 10) {
      mascaras(p.x[i]! + p.ancho[i]! + k, p.z[i]!, 30, 0, m);
      expect(m.humedad).toBeGreaterThan(0.5);
      arbolada = Math.max(arbolada, m.dosel);
    }
    expect(arbolada).toBeGreaterThan(0.4);
    const e = EMPLAZAMIENTOS[1]!;
    mascaras(e.x + 40, e.z, altura(e.x + 40, e.z), 0, m);
    expect(m.dosel).toBe(0);
  });
  it("la pared de una meseta es roca; su techo, suelo seco", () => {
    mascaras(-2750, -2650, 110, 0.02, m);
    expect(m.desnudo).toBeGreaterThan(0.2);
    mascaras(-2750, -2650, 110, 1.2, m);
    expect(m.roca).toBe(1);
  });
});
