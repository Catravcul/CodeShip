import { describe, expect, it } from "vitest";
import { CERDO } from "@modules/fauna/data/morfologia/cerdo";
import { cerdoAt, GESTACION_DIAS, RECIEN_NACIDO_M, SACO, STAGES } from "./cerdo";
import { esqueletoFeto, fetoForma, formaCria, HILO_BOLA, kRepaso, lineasRepaso, NEONATO, poseFeto, radioVista, REPASO_S, rutaHilo, SEGUNDOS_POR_ESTADIO } from "./cerdo-feto";
import { HILO_MAX_M } from "./cerdo-concepto";
import { ESCALA_EMBLEMA } from "./emblema";

const hueso = (esq: ReturnType<typeof esqueletoFeto>, id: string) => esq.find((h) => h.id === id)!;

describe("D104: el feto del cerdo con sus proporciones de cada día", () => {
  it("D127: a término es un lechón recién nacido, no un cerdo adulto pequeño; de mayor, el de la librería", () => {
    expect(fetoForma(GESTACION_DIAS)).toEqual(NEONATO);
    const l = esqueletoFeto(CERDO.esqueleto, NEONATO);
    const a = CERDO.esqueleto;
    // Cabeza grande, hocico corto, ojos grandes, patas largas y finas, tronco delgado, orejas pequeñas, cola sin rizo.
    expect(hueso(l, "craneo").tam[0]).toBeGreaterThan(hueso(a, "craneo").tam[0] * 1.2);
    expect(hueso(l, "hocico").tam[2] / hueso(l, "craneo").tam[2]).toBeLessThan(hueso(a, "hocico").tam[2] / hueso(a, "craneo").tam[2]);
    expect(hueso(l, "ojo-izq").tam[1] / hueso(l, "craneo").tam[1]).toBeGreaterThan(hueso(a, "ojo-izq").tam[1] / hueso(a, "craneo").tam[1]);
    expect(hueso(l, "humero-izq").tam[1]).toBeGreaterThan(hueso(a, "humero-izq").tam[1] * 1.08);
    expect(hueso(l, "humero-izq").tam[0] / hueso(l, "humero-izq").tam[1]).toBeLessThan(hueso(a, "humero-izq").tam[0] / hueso(a, "humero-izq").tam[1]);
    expect(hueso(l, "columna-0").tam[0]).toBeLessThan(hueso(a, "columna-0").tam[0] * 0.85);
    expect(hueso(l, "oreja-izq").tam[1] / hueso(l, "craneo").tam[1]).toBeLessThan(hueso(a, "oreja-izq").tam[1] / hueso(a, "craneo").tam[1]);
    expect(hueso(l, "rizo").tam[1]).toBeLessThan(hueso(a, "rizo").tam[1] * 0.3);
    // El cuerpo sube con sus patas largas; los hombros siguen pegados al tronco más delgado.
    expect(hueso(l, "columna-0").en[1]).toBeGreaterThan(hueso(a, "columna-0").en[1]);
    expect(Math.abs(hueso(l, "escapula-izq").en[0])).toBeLessThan(Math.abs(hueso(a, "escapula-izq").en[0]));
    // Nace con los ojos abiertos; los párpados, cerrados a mitad de la gestación.
    expect(NEONATO.parpados).toBe(0);
    expect(fetoForma(60).parpados).toBe(1);
    // Crece hasta el cerdo de la librería.
    expect(esqueletoFeto(CERDO.esqueleto, formaCria(1))).toEqual(CERDO.esqueleto);
    expect(formaCria(0).cabeza).toBe(NEONATO.cabeza);
    expect(formaCria(0).flexion).toBe(0);
  });

  it("la cabeza del embrión es enorme (casi la mitad de su largo) y se va quedando en su sitio", () => {
    let prev = Infinity;
    for (let d = 22; d <= 114; d += 4) {
      const c = fetoForma(d).cabeza;
      expect(c).toBeLessThanOrEqual(prev);
      prev = c;
    }
    expect(fetoForma(22).cabeza).toBeGreaterThan(1.6);
    expect(hueso(esqueletoFeto(CERDO.esqueleto, fetoForma(25)), "craneo").tam[0]).toBeGreaterThan(hueso(CERDO.esqueleto, "craneo").tam[0] * 1.5);
  });

  it("los rasgos llegan en su orden real: esbozos de patas (18), hocico y orejas, pezuñas (~50), cerdas (~75)", () => {
    const f21 = fetoForma(22);
    expect(f21.patas).toBeLessThan(0.45);
    expect(fetoForma(50).patas).toBe(NEONATO.patas);
    expect(fetoForma(35).pezunas).toBe(0);
    expect(fetoForma(55).pezunas).toBe(1);
    expect(fetoForma(105).cerdas).toBe(NEONATO.cerdas);
    expect(fetoForma(60).cerdas).toBe(0);
    expect(fetoForma(25).orejas).toBeLessThan(fetoForma(55).orejas);
    // Un esbozo de pata es corto: el húmero del día 21, menos de la mitad del del lechón.
    expect(hueso(esqueletoFeto(CERDO.esqueleto, f21), "humero-izq").tam[1]).toBeLessThan(hueso(CERDO.esqueleto, "humero-izq").tam[1] * 0.5);
    // Sin pezuñas ni cerdas todavía (bloques casi nulos, nunca cero: three no escala a 0).
    const pez = hueso(esqueletoFeto(CERDO.esqueleto, fetoForma(30)), "pezuna-mano-izq-0").tam;
    expect(Math.max(...pez)).toBeLessThan(0.002);
    expect(Math.min(...pez)).toBeGreaterThan(0);
  });

  it("enroscado en C: muy curvado de embrión, menos a término; las patas recogidas", () => {
    const p21 = poseFeto(fetoForma(22));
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

  it("la cámara se acerca a lo pequeño: el cigoto de cerca (12 cm a esta escala), el hilo entero, el lechón entero", () => {
    const r0 = radioVista(cerdoAt(0));
    const r1 = radioVista(cerdoAt(0.999));
    expect(r0).toBeLessThan(0.2);
    expect(r0).toBeGreaterThan(0.05);
    expect(radioVista(cerdoAt(12.5 / GESTACION_DIAS))).toBeGreaterThan(40);
    expect(radioVista(cerdoAt(16 / GESTACION_DIAS))).toBeLessThan(5);
    expect(r1).toBeGreaterThanOrEqual(RECIEN_NACIDO_M * 0.5);
    expect(r1).toBeLessThanOrEqual(SACO.largo);
  });
});

describe("D127: el hilo de un metro, plegado en su bolsa", () => {
  it("mide su metro real a esta escala y cabe en la bolsa", () => {
    const r = rutaHilo();
    let l = 0;
    for (let i = 1; i < r.length; i++) l += Math.hypot(r[i]![0] - r[i - 1]![0], r[i]![1] - r[i - 1]![1], r[i]![2] - r[i - 1]![2]);
    expect(l / (HILO_MAX_M * ESCALA_EMBLEMA)).toBeCloseTo(1, 2);
    for (const p of r) expect(Math.hypot(...p)).toBeLessThanOrEqual(HILO_BOLA * SACO.ancho * 1.001);
  });
});
