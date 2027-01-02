import { describe, expect, it } from "vitest";
import { ALTURA_VUELO_L, PASO_MAX_HZ, gestoDeForma, morfologiaDeForma, pasoBaseHz, pasoVisibleHz, poseDeForma, seMueve, vueloDe, type EstadoForma } from "./gesto-forma";
import { ritmoVisible } from "./gestos";
import { MORFOLOGIAS, morfologia } from "./index";
import { ESPECIES_FORMA } from "./rasgos-forma";
import { humanoEnForma } from "./humano-en-forma";

const M = (id: string) => morfologia(id)!;
const volando = (en: EstadoForma["en"]): EstadoForma => ({ en, vuela: true, anda: true });
const DOMENICA = { id: "domenica", pelo: 0x9f86d6, piel: 0xf0c4a4, ojos: 0x5a3420, ropa: 0x4f9f3c, peloLargo: true };

describe("T79 (D101): las formas con alas vuelan con las suyas; las demás van quietas en el aire", () => {
  it("de los datos de la morfología: alas en el esqueleto y el gesto de volar o planear de su especie", () => {
    for (const id of ESPECIES_FORMA) expect(vueloDe(M(id)), id).toBe(id === "hormiga" ? "ninguno" : "aleteo");
    // Todas las especies: aleteo si tienen «volar» (o «cernirse») y alas; sin alas nunca vuelan.
    for (const m of MORFOLOGIAS) {
      const v = vueloDe(m);
      if (v === "aleteo") expect(m.movimiento.gestos.some((g) => g === "volar" || g === "cernirse"), m.id).toBe(true);
      if (v === "planeo") expect(m.movimiento.gestos.includes("planear"), m.id).toBe(true);
    }
    // Aves que vuelan, sí; los mamíferos sin alas (el oso), no.
    const aves = MORFOLOGIAS.filter((m) => m.plan === "ave" && m.movimiento.gestos.includes("volar"));
    expect(aves.length).toBeGreaterThan(0);
    for (const a of aves) expect(vueloDe(a), a.id).toBe("aleteo");
    for (const m of MORFOLOGIAS.filter((q) => q.plan === "cuadrupedo" && !q.movimiento.gestos.includes("planear"))) expect(vueloDe(m), m.id).toBe("ninguno");
  });

  it("con «Volar», en el aire Y bajo el agua, la libélula, la abeja y las demás aladas vuelan (antes, bajo el agua, andaban)", () => {
    for (const id of ESPECIES_FORMA) {
      const m = humanoEnForma(M(id), DOMENICA);
      expect(gestoDeForma(m, volando("aire")), id).toBe(id === "hormiga" ? "calma" : "volar");
      expect(gestoDeForma(m, volando("agua")), id).toBe(id === "hormiga" ? "nadar" : "volar");
    }
  });

  it("la hormiga (sin alas) va quieta en el aire con el hechizo, como la figura humana (Berón 2026-12-30: volar no es nadar); bajo el agua sin hechizo nadan todos", () => {
    expect(gestoDeForma(M("hormiga"), volando("aire"))).toBe("calma");
    for (const id of ESPECIES_FORMA) expect(gestoDeForma(M(id), { en: "agua", vuela: false, anda: true }), id).toBe("nadar");
  });

  it("cayendo de un borde, las aladas baten las alas; las demás, nada especial (andan o quietas)", () => {
    expect(gestoDeForma(M("libelula"), { en: "suelo", vuela: false, cae: true, anda: false })).toBe("volar");
    expect(gestoDeForma(M("hormiga"), { en: "suelo", vuela: false, cae: true, anda: false })).toBe("calma");
  });

  it("en el suelo: andar o calma", () => {
    expect(gestoDeForma(M("libelula"), { en: "suelo", vuela: false, anda: true })).toBe("andar");
    expect(gestoDeForma(M("libelula"), { en: "suelo", vuela: false, anda: false })).toBe("calma");
  });

  it("el vuelo de cada especie: la libélula con sus dos pares desfasados, la abeja más rápida que la libélula y la mariposa", () => {
    const lib = M("libelula");
    expect(lib.movimiento.desfaseAlas).toBeGreaterThan(0);
    const p = poseDeForma(lib, "volar", 0.03);
    const ant = p.giro["ala-anterior-der"]![2];
    const pos = p.giro["ala-posterior-der"]![2];
    expect(Math.abs(ant - pos)).toBeGreaterThan(0.1);
    const hz = (id: string) => ritmoVisible(M(id).movimiento.aleteoHz!.valor);
    expect(hz("abeja")).toBeGreaterThan(hz("libelula"));
    expect(hz("libelula")).toBeGreaterThan(hz("mariposa"));
    expect(hz("abeja")).toBeLessThanOrEqual(12.5);
  });

  it("volando, las patas recogidas y el cuerpo tendido, a la altura de su pecho (no 0,7 L por encima como en la galería)", () => {
    for (const id of ["libelula", "abeja", "mosca", "mariposa"]) {
      const m = M(id);
      const v = poseDeForma(m, "volar", 0.2);
      const a = poseDeForma(m, "andar", 0.2);
      // Las patas echadas atrás (coxas), alzadas al vientre (fémures) y con las tibias plegadas hacia dentro, quietas (no
      // andan en el aire).
      const v2 = poseDeForma(m, "volar", 0.45);
      for (const par of [0, 1, 2]) {
        expect(v.giro[`pata-${par}-der-coxa`]![1], `${id} ${par}`).toBeGreaterThan(0.3);
        expect(v.giro[`pata-${par}-der-femur`]![2], `${id} ${par}`).toBeGreaterThan(a.giro[`pata-${par}-der-femur`]?.[2] ?? 0);
        expect(v.giro[`pata-${par}-der-tibia`]![2], `${id} ${par}`).toBeLessThan(0);
        expect(v2.giro[`pata-${par}-der-coxa`]).toEqual(v.giro[`pata-${par}-der-coxa`]);
      }
      expect(Math.abs(v.cuerpo.pitch), id).toBeLessThan(0.3);
      expect(Math.abs(v.cuerpo.y - ALTURA_VUELO_L), id).toBeLessThan(0.08);
    }
  });

  it("la forma de un insecto puede nadar (el gesto se añade sin tocar la especie)", () => {
    const m = M("libelula");
    expect(m.movimiento.gestos.includes("nadar")).toBe(false);
    expect(morfologiaDeForma(m).movimiento.gestos.includes("nadar")).toBe(true);
    const f = morfologiaDeForma(m);
    expect(morfologiaDeForma(f)).toBe(f);
  });
});

describe("T79 (D101): con las marchas, el paso de la forma va al ritmo de lo que avanza, sin saltos", () => {
  it("el paso crece con la rapidez (una zancada de 0,6 largos) y se queda en lo que se ve", () => {
    const lib = M("libelula");
    const base = pasoBaseHz(lib);
    expect(pasoVisibleHz(lib, 0, 1.6)).toBe(base);
    const andar = pasoVisibleHz(lib, 1.3, 1.6);
    const correr = pasoVisibleHz(lib, 6.5, 1.6);
    expect(correr).toBeGreaterThan(andar);
    expect(correr).toBeLessThanOrEqual(PASO_MAX_HZ);
    // x3 y x9 (19,5 y 58 m/s): no más rápido de lo que se ve.
    expect(pasoVisibleHz(lib, 58.5, 1.6)).toBe(PASO_MAX_HZ);
    // Un insecto de paso rápido (la cucaracha, 10 Hz reales → 2,2 dibujados) nunca va más lento que el suyo.
    expect(pasoVisibleHz(M("cucaracha"), 0.2, 1.6)).toBe(pasoBaseHz(M("cucaracha")));
  });

  it("al chocar o en un fotograma lento no salta de andar a quieta y vuelta (histéresis)", () => {
    expect(seMueve(false, 0.4)).toBe(false);
    expect(seMueve(false, 0.6)).toBe(true);
    expect(seMueve(true, 0.3)).toBe(true);
    expect(seMueve(true, 0.1)).toBe(false);
  });
});
