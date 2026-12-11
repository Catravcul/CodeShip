import { describe, expect, it } from "vitest";
import { CERDO } from "@modules/fauna/data/morfologia/cerdo";
import { cerdoAt, GESTACION_DIAS, RECIEN_NACIDO_M, SACO, STAGES } from "./cerdo";
import { esqueletoFeto, fetoForma, kRepaso, lineasRepaso, poseFeto, radioVista, REPASO_S, SEGUNDOS_POR_ESTADIO } from "./cerdo-feto";

const hueso = (esq: ReturnType<typeof esqueletoFeto>, id: string) => esq.find((h) => h.id === id)!;

describe("D104: el feto del cerdo con sus proporciones de cada día", () => {
  it("a término es el lechón: el esqueleto del día 114 es el de la librería, sin cambios", () => {
    expect(esqueletoFeto(CERDO.esqueleto, fetoForma(GESTACION_DIAS))).toEqual(CERDO.esqueleto);
  });

  it("la cabeza del embrión es enorme (casi la mitad de su largo) y se va quedando en su sitio", () => {
    let prev = Infinity;
    for (let d = 18; d <= 114; d += 4) {
      const c = fetoForma(d).cabeza;
      expect(c).toBeLessThanOrEqual(prev);
      prev = c;
    }
    expect(fetoForma(21).cabeza).toBeGreaterThan(1.6);
    expect(hueso(esqueletoFeto(CERDO.esqueleto, fetoForma(25)), "craneo").tam[0]).toBeGreaterThan(hueso(CERDO.esqueleto, "craneo").tam[0] * 1.5);
  });

  it("los rasgos llegan en su orden real: esbozos de patas (18), hocico y orejas, pezuñas (~50), cerdas (~75)", () => {
    const f21 = fetoForma(21);
    expect(f21.patas).toBeLessThan(0.45);
    expect(fetoForma(45).patas).toBe(1);
    expect(fetoForma(35).pezunas).toBe(0);
    expect(fetoForma(55).pezunas).toBe(1);
    expect(fetoForma(60).cerdas).toBe(0);
    expect(fetoForma(105).cerdas).toBe(1);
    expect(fetoForma(25).orejas).toBeLessThan(fetoForma(55).orejas);
    // Un esbozo de pata es corto: el húmero del día 21, menos de la mitad del del lechón.
    expect(hueso(esqueletoFeto(CERDO.esqueleto, f21), "humero-izq").tam[1]).toBeLessThan(hueso(CERDO.esqueleto, "humero-izq").tam[1] * 0.5);
    // Sin pezuñas ni cerdas todavía (bloques casi nulos, nunca cero: three no escala a 0).
    const pez = hueso(esqueletoFeto(CERDO.esqueleto, fetoForma(30)), "pezuna-mano-izq-0").tam;
    expect(Math.max(...pez)).toBeLessThan(0.002);
    expect(Math.min(...pez)).toBeGreaterThan(0);
  });

  it("enroscado en C: muy curvado de embrión, menos a término; las patas recogidas", () => {
    const p21 = poseFeto(fetoForma(21));
    const p110 = poseFeto(fetoForma(110));
    expect(p21.giro.cuello![0]).toBeGreaterThan(p110.giro.cuello![0]);
    expect(p21.giro["columna-1"]![0]).toBeLessThan(0);
    expect(p110.giro["femur-v-izq"]![0]).toBeLessThan(0);
  });
});

describe("D104: la cinemática repasa la gestación antes del parto", () => {
  const prenatales = STAGES.filter((s) => s.at < 1);

  it("empieza en el cigoto, acaba en el parto, nunca va hacia atrás", () => {
    expect(kRepaso(0)).toBe(0);
    expect(kRepaso(REPASO_S)).toBe(1);
    expect(kRepaso(REPASO_S + 5)).toBe(1);
    let prev = 0;
    for (let s = 0; s <= REPASO_S; s += 0.05) {
      const k = kRepaso(s);
      expect(k).toBeGreaterThanOrEqual(prev);
      prev = k;
    }
  });

  it("cada estadio prenatal se ve al menos 2 s (se lee su rótulo)", () => {
    expect(REPASO_S).toBe(prenatales.length * SEGUNDOS_POR_ESTADIO);
    for (const st of prenatales) {
      let n = 0;
      for (let s = 0; s < REPASO_S; s += 0.05) if (cerdoAt(kRepaso(s)).stage === st) n++;
      expect(n * 0.05, st.label).toBeGreaterThanOrEqual(2);
    }
  });

  it("la narradora dice cada estadio cuando se ve, con su día", () => {
    const l = lineasRepaso();
    expect(l).toHaveLength(prenatales.length);
    for (const x of l) {
      expect(cerdoAt(kRepaso(x.en + 0.5)).stage.label).toBe(x.texto.replace(/^Día \d+: /, ""));
    }
  });

  it("la cámara se acerca a lo pequeño: el cigoto de cerca, el lechón entero", () => {
    const r0 = radioVista(cerdoAt(0));
    const r1 = radioVista(cerdoAt(0.999));
    expect(r0).toBeLessThan(r1 / 5);
    expect(r0).toBeGreaterThan(1);
    expect(r1).toBeGreaterThanOrEqual(RECIEN_NACIDO_M * 0.5);
    expect(r1).toBeLessThanOrEqual(SACO.largo);
  });
});
