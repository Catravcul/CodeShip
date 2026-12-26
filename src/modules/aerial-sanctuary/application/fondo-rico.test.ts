import { describe, expect, it } from "vitest";
import { ABISALES_POR_PERSONA } from "../data/fauna-s2";
import { CASAS_HADAL, CUIDADO_FONDO, ESPECIES_HADAL, FIJOS_HADAL, FLORA_HADAL, FOSA, LIBRES_FONDO, PERSONAS_FONDO, TALLA_VISIBLE_HADAL, XENOFIOFOROS, escalaHadal, especieHadal, faunaHadalPlan, largoDibujoHadal, nFijoHadal, sitiosFondo } from "../data/fondo-hadal";
import { sueloFondo, tipoTerreno } from "../domain/terreno-fosa";
import { DOBLE_MINIMO } from "@modules/fauna/application/tallas-base";
import { FaunaHadal } from "./fauna-hadal";
import { apoyoDe, colocarFijosHadal, colocarXenofioforos, llegadaFondo, llegadaSitio } from "./fondo-rico";

/**
 * K10 (Berón 2026-12-16: «¿hay suficiente fauna en el fondo marino? He ido y me parece haber visto solo un animal… al ser
 * un fondo marino cuidado por los miembros del santuario imagino que podría tener más riqueza de flora y fauna de lo
 * normal»): la regla de animales por persona en el fondo, más especies (el fondo cuidado) y que se vean cerca de ella y
 * en los sitios del Mapa.
 */
const sum = (m: ReadonlyMap<string, number>): number => [...m.values()].reduce((a, b) => a + b, 0);

describe("K10: el fondo de la fosa, con la regla de animales por persona y más riqueza (el fondo cuidado)", () => {
  it("§6.2: K × personas (los 12 residentes que lo cuidan) × 3 del fondo cuidado; nunca menos que K × personas", () => {
    expect(PERSONAS_FONDO.value).toBe(12);
    expect(CUIDADO_FONDO.value).toBe(3);
    expect(sum(faunaHadalPlan())).toBe(ABISALES_POR_PERSONA.value * 12 * 3);
    for (const k of [3, 4, 5, 6]) {
      const p = faunaHadalPlan(k);
      expect(sum(p), `k=${k}`).toBe(k * 12 * 3);
      expect(sum(p)).toBeGreaterThanOrEqual(k * PERSONAS_FONDO.value);
      for (const e of ESPECIES_HADAL) expect(p.get(e.id) ?? 0, `k=${k}: ${e.id}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("más riqueza: al menos 9 especies que se mueven y 5 fijas (el bosque del fondo), con fuente; varias dan luz", () => {
    expect(ESPECIES_HADAL.length).toBeGreaterThanOrEqual(9);
    expect(FIJOS_HADAL.length).toBeGreaterThanOrEqual(5);
    for (const f of FIJOS_HADAL) {
      expect(f.largo.source.length, f.id).toBeGreaterThan(20);
      expect(nFijoHadal(f), f.id).toBeGreaterThanOrEqual(10);
    }
    const luz = [...ESPECIES_HADAL, ...FIJOS_HADAL].filter((e) => e.brilla !== undefined);
    expect(luz.length).toBeGreaterThanOrEqual(4);
  });

  it("el bosque fijo: cada uno donde vive (sedimento en la llanura, corales en la roca), ninguno en la boca de la compuerta, la carroña ni el submarino", () => {
    const fijos = colocarFijosHadal();
    for (const f of FIJOS_HADAL) expect(fijos.filter((q) => q.id === f.id).length, f.id).toBe(nFijoHadal(f));
    for (const q of fijos) {
      const f = FIJOS_HADAL.find((x) => x.id === q.id)!;
      const t = tipoTerreno(q.x, q.z);
      if (f.suelo === "sedimento") expect(t, `${q.id} en ${q.casa}`).toBe("llanura");
      else if (q.casa !== "chimeneas" && q.casa !== "volcan") expect(t, `${q.id} en ${q.casa}`).not.toBe("llanura");
      for (const l of LIBRES_FONDO) expect(Math.hypot(q.x - l.x, q.z - l.z), `${q.id} tapa ${l.x},${l.z}`).toBeGreaterThanOrEqual(l.r);
    }
    // Lo mismo cada vez (la escena y las pruebas ven el mismo bosque).
    expect(colocarFijosHadal()).toEqual(fijos);
  });

  it("se ven al salir: a menos de 40 m de la compuerta hay 40 animales o más, de 8 especies o más, y 3 fijos que miden 80 cm o más dibujados", () => {
    const vida = new FaunaHadal(faunaHadalPlan(), 1).nadadores();
    const fijos = colocarFijosHadal();
    const cerca = (x: number, z: number) => Math.hypot(x - FOSA.compuerta.x, z - FOSA.compuerta.z) < 40;
    const a = vida.filter((q) => cerca(q.x, q.z)).map((q) => q.especie);
    const b = fijos.filter((q) => cerca(q.x, q.z));
    expect(a.length + b.length).toBeGreaterThanOrEqual(40);
    expect(new Set([...a, ...b.map((q) => q.id)]).size).toBeGreaterThanOrEqual(8);
    expect(new Set(b.filter((q) => largoDibujoHadal(q.id) >= 0.8).map((q) => q.id)).size).toBeGreaterThanOrEqual(3);
  });

  it("cada sitio del Mapa con fauna tiene la suya: 3 especies o más a su alrededor", () => {
    const vida = new FaunaHadal(faunaHadalPlan(), 1).nadadores();
    const fijos = colocarFijosHadal();
    for (const id of ["carrona", "chimeneas", "volcan", "xenofioforos", "borron"] as const) {
      const c = CASAS_HADAL[id];
      const ids = new Set([...vida.filter((q) => Math.hypot(q.x - c.x, q.z - c.z) < c.r + 10).map((q) => q.especie), ...fijos.filter((q) => q.casa === id).map((q) => q.id)]);
      expect(ids.size, id).toBeGreaterThanOrEqual(3);
      expect(sitiosFondo().some((s) => s.id === id), `${id} en el Mapa`).toBe(true);
    }
  });
});

/**
 * Berón 2026-12-16 13:31: «la regla de doble tamaño también se debe aplicar a la flora, en el fondo marino haz comprobado
 * que la flora y fauna se encuentre sobre» el suelo: al doble o más cada una tal como se dibuja, y cada una posada, ni
 * flotando ni enterrada (en el sedimento, la roca, el cono del volcán o la losa de la compuerta).
 */
describe("la flora y la fauna del fondo: al doble y sobre el suelo", () => {
  const fijos = colocarFijosHadal();
  const xenos = colocarXenofioforos();

  it("al doble o más, tal como se dibujan: la fauna adulta, el bosque fijo (cada uno con su talla) y la flora (los xenofióforos)", () => {
    for (const f of FLORA_HADAL) expect(escalaHadal(f.id), f.id).toBeGreaterThanOrEqual(DOBLE_MINIMO);
    for (const q of fijos) expect(largoDibujoHadal(q.id) * q.talla, `${q.id} en ${q.casa}`).toBeGreaterThanOrEqual(DOBLE_MINIMO * FIJOS_HADAL.find((f) => f.id === q.id)!.largo.value - 1e-9);
    expect(xenos.length).toBeGreaterThan(XENOFIOFOROS.n * 0.7);
    for (const q of xenos) expect(q.tam).toBeGreaterThanOrEqual(DOBLE_MINIMO * XENOFIOFOROS.tamM.value - 1e-9);
    for (const e of ESPECIES_HADAL) expect(largoDibujoHadal(e.id), e.id).toBeGreaterThanOrEqual(DOBLE_MINIMO * e.largo.value - 1e-9);
  });

  it("el bosque fijo, posado: lo más bajo de su figura en lo más bajo bajo su base; nada de él en el aire y clavado poco (como una raíz)", () => {
    for (const q of fijos) {
      const L = largoDibujoHadal(q.id) * q.talla;
      const a = apoyoDe(q.id);
      const fondo = q.y + a.pie * L;
      const bajo: number[] = [sueloFondo(q.x, q.z)];
      for (let k = 0; k < 8; k++) bajo.push(sueloFondo(q.x + Math.cos((k * Math.PI) / 4) * a.huella * L, q.z + Math.sin((k * Math.PI) / 4) * a.huella * L));
      // No side of its base in the air…
      expect(fondo, `${q.id} en ${q.casa}`).toBeLessThanOrEqual(Math.min(...bajo) + 1e-6);
      // …and little of it under the ground (on the steep scarps, the uphill side of its foot, like a root).
      expect(sueloFondo(q.x, q.z) - fondo, `${q.id} en ${q.casa}`).toBeLessThan(0.15 * L);
    }
  });

  it("los del volcán, sobre su cono (no dentro); ninguno en la losa ni en las hojas de la compuerta", () => {
    const V = FOSA.volcan;
    const enCono = fijos.filter((q) => Math.hypot(q.x - V.x, q.z - V.z) < V.r);
    expect(enCono.length).toBeGreaterThan(0);
    for (const q of enCono) expect(q.y + apoyoDe(q.id).pie * largoDibujoHadal(q.id) * q.talla, q.id).toBeGreaterThan(sueloFondo(q.x, q.z) - 0.1 * largoDibujoHadal(q.id) * q.talla - 1e-6);
    const C = FOSA.compuerta;
    for (const q of [...fijos, ...xenos]) {
      expect(Math.hypot(q.x - C.x, q.z - C.z)).toBeGreaterThan(C.r + 3);
      for (const s of [-1, 1]) expect(Math.hypot(q.x - (C.x + s * C.r * 1.9), q.z - C.z)).toBeGreaterThan(C.r);
    }
  });

  it("los xenofióforos (cúpulas): la base en el suelo, ninguno en el aire ni hundido más de un décimo", () => {
    for (const q of xenos) {
      expect(q.y).toBeLessThanOrEqual(sueloFondo(q.x, q.z) + 1e-6);
      expect(sueloFondo(q.x, q.z) - q.y).toBeLessThan(0.1 * q.tam);
      for (const l of LIBRES_FONDO) expect(Math.hypot(q.x - l.x, q.z - l.z)).toBeGreaterThanOrEqual(l.r);
    }
  });

  it("la fauna que se mueve: los del fondo con lo más bajo a ras del suelo; los que nadan, nunca bajo él (un día de vida)", () => {
    const vida = new FaunaHadal(faunaHadalPlan(), 1);
    for (let k = 0; k < 120; k++) {
      vida.paso(0.5, 0.5 / 2400, k * 0.5);
      for (const q of vida.nadadores()) {
        const e = especieHadal(q.especie)!;
        const fondo = q.y + apoyoDe(q.especie).pie * largoDibujoHadal(q.especie) * q.talla;
        if (e.modo === "fondo") expect(Math.abs(fondo), q.id).toBeLessThan(1e-9);
        else expect(fondo, q.id).toBeGreaterThanOrEqual(-1e-9);
      }
    }
  });
});

/**
 * O5 (Berón 2026-12-16 17:37: «sigo sin ver fauna o quizás es muy pequeña para que la vea en el fondo marino? Estoy en
 * modo iluminado»): los animales que se mueven medían de 5 a 70 cm dibujados (de 2,5 a 35 cm reales, al doble) y la
 * cámara va 5 m detrás de ella: a 10–20 m, 2–8 px. Ahora cada uno se dibuja a su doble más la talla visible
 * (`TALLA_VISIBLE_HADAL`, licencia): nunca menos de 0,8 m, y los grandes siguen más grandes que los pequeños.
 */
describe("O5: la fauna del fondo se ve (desde la llegada, la compuerta y los sitios del Mapa)", () => {
  const VISIBLE = TALLA_VISIBLE_HADAL.value;
  const vivos = (seed = 1, segundos = 0): ReturnType<FaunaHadal["nadadores"]>[] => {
    const f = new FaunaHadal(faunaHadalPlan(), seed);
    const out = [f.nadadores()];
    for (let s = 0; s < segundos; s += 0.5) {
      f.paso(0.5, 0.5 / 2400, s);
      if (Math.round(s * 2) % 120 === 119) out.push(f.nadadores());
    }
    return out;
  };
  const visible = (q: { especie: string; talla: number }): boolean => largoDibujoHadal(q.especie) * q.talla >= VISIBLE - 1e-9;

  it("la talla visible: licencia con su porqué; cada especie al doble o más y nunca menos de 0,8 m, en el orden de sus tallas reales", () => {
    expect(TALLA_VISIBLE_HADAL.reality).toBe("licencia");
    expect(VISIBLE).toBeGreaterThanOrEqual(0.8);
    for (const e of ESPECIES_HADAL) {
      expect(largoDibujoHadal(e.id), e.id).toBeGreaterThanOrEqual(VISIBLE);
      expect(largoDibujoHadal(e.id), e.id).toBeGreaterThanOrEqual(DOBLE_MINIMO * e.largo.value);
    }
    const orden = [...ESPECIES_HADAL].sort((a, b) => a.largo.value - b.largo.value);
    for (let i = 1; i < orden.length; i++) expect(largoDibujoHadal(orden[i]!.id)).toBeGreaterThanOrEqual(largoDibujoHadal(orden[i - 1]!.id) - 1e-9);
  });

  it("donde llega ella (sobre la compuerta): 30 animales o más de talla visible a menos de 25 m, de 6 especies o más, en sus primeros diez minutos; y se mueven", () => {
    const llega = llegadaFondo();
    const fotos = vivos(1, 600);
    for (const [k, foto] of fotos.entries()) {
      const cerca = foto.filter((q) => visible(q) && Math.hypot(q.x - llega.x, q.z - llega.z) < 25);
      expect(cerca.length, `foto ${k}`).toBeGreaterThanOrEqual(30);
      expect(new Set(cerca.map((q) => q.especie)).size, `foto ${k}`).toBeGreaterThanOrEqual(6);
    }
    // In 60 s a good part of them has moved more than a body length (swimming or crawling, not standing still).
    const [a, b] = [fotos[0]!, fotos[1]!];
    const movidos = a.filter((q) => Math.hypot(q.x - llega.x, q.z - llega.z) < 25).filter((q) => {
      const r = b.find((o) => o.id === q.id);
      return r && Math.hypot(r.x - q.x, r.z - q.z) > largoDibujoHadal(q.especie);
    });
    expect(movidos.length).toBeGreaterThanOrEqual(10);
  });

  it("en cada sitio del Mapa (donde el «Ir» la deja, viniendo de la compuerta): 10 animales o más de talla visible a menos de 30 m, de 3 especies o más", () => {
    const foto = vivos(1)[0]!;
    for (const s of sitiosFondo()) {
      if (s.id === "guardian") continue;
      const p = llegadaSitio(s);
      const cerca = foto.filter((q) => visible(q) && Math.hypot(q.x - p.x, q.z - p.z) < 30);
      expect(cerca.length, s.id).toBeGreaterThanOrEqual(10);
      expect(new Set(cerca.map((q) => q.especie)).size, s.id).toBeGreaterThanOrEqual(3);
    }
  });
});
