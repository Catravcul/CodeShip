import { describe, expect, it } from "vitest";
import { FASES_INSECTO, cicloDe, faseDe } from "./insecto-fases";
import { INSECTOS_NAVE } from "./insectos-nave";
import { morfologia } from "./index";
import { pose } from "./gestos";
import { bloquesMundo, marcos } from "./insecto-humano";
import { SPECIES } from "@modules/aerial-sanctuary/data/bioma";
import type { GestoId, Morfologia, Rol, V3 } from "./tipos";

/** T19a: las larvas, pupas y ninfas de los 17 insectos de la nave (insecto-fases.ts). */
const n = (m: Morfologia, rol: Rol): number => m.esqueleto.filter((h) => h.rol === rol).length;
const mundo = (m: Morfologia, g?: GestoId, t = 0.4) => {
  const p = g ? pose(m, g, t) : { giro: {}, escala: {}, cuerpo: { y: 0, pitch: 0, roll: 0 } };
  return bloquesMundo(m.esqueleto, marcos(m.esqueleto, p.giro, p.cuerpo), p.escala);
};
const centro = (m: Morfologia, id: string, g?: GestoId, t?: number): V3 => mundo(m, g, t).find((b) => b.id === id)!.centro;
const larvas = FASES_INSECTO.filter((m) => m.fase!.etapa === "larva");
const pupas = FASES_INSECTO.filter((m) => m.fase!.etapa === "pupa");
const ninfas = FASES_INSECTO.filter((m) => m.fase!.etapa === "ninfa");

describe("el ciclo de cada insecto de la nave", () => {
  it("los de metamorfosis completa tienen larva y pupa; los de incompleta, ninfa (como en bioma.ts)", () => {
    for (const s of SPECIES.filter((x) => x.kind === "animal" && x.shape === "insecto")) {
      const etapas = cicloDe(s.id).map((m) => m.fase!.etapa);
      if ("nymph" in s && s.nymph) expect(etapas, s.id).toEqual(["ninfa"]);
      else if ("pupa" in s && s.pupa) expect(etapas, s.id).toEqual(["larva", "pupa"]);
    }
    expect(larvas.length).toBe(13);
    expect(pupas.length).toBe(13);
    expect(ninfas.length).toBe(4);
  });

  it("ids, plan y desarrollo de cada fase; están en la librería (la galería las enseña)", () => {
    for (const m of FASES_INSECTO) {
      const de = m.fase!.de;
      expect(m.plan, m.id).toBe("insecto-fase");
      expect(m.id, m.id).toBe(m.fase!.etapa === "ninfa" ? `${de}-ninfa` : `${m.fase!.etapa}-${de}`);
      expect(m.fase!.desarrollo, m.id).toBe(m.fase!.etapa === "ninfa" ? "incompleto" : "completo");
      expect(morfologia(m.id), m.id).toBe(m);
      expect(INSECTOS_NAVE.some((a) => a.id === de), m.id).toBe(true);
      expect(faseDe(de, m.fase!.etapa), m.id).toBe(m);
    }
  });

  it("cada una con su largo y sus medidas con fuente: el tipo de larva o pupa, citado", () => {
    for (const m of FASES_INSECTO) {
      const a = INSECTOS_NAVE.find((x) => x.id === m.fase!.de)!;
      expect(m.largo.valor, m.id).toBeGreaterThan(0);
      // La oruga es más larga que el cuerpo de la mariposa, y la larva de Drosophila que la mosca.
      expect(m.largo.valor, m.id).toBeLessThan(a.largo.valor * 2);
      expect(m.largo.fuente.texto.length, m.id).toBeGreaterThan(8);
      expect(m.medidas.length, m.id).toBeGreaterThanOrEqual(4);
      expect(m.medidas[0]!.fuente.etiqueta, m.id).toBe("real");
    }
  });

  it("en el suelo y simétricas", () => {
    for (const m of FASES_INSECTO) {
      const ys = mundo(m).flatMap((b) => b.esquinas.map((e) => e[1]));
      expect(Math.min(...ys), m.id).toBeCloseTo(0, 6);
      const by = new Map(m.esqueleto.map((h) => [h.id, h]));
      for (const h of m.esqueleto.filter((x) => x.lado === 1 && by.get(x.padre ?? "")?.lado !== 0 && !x.id.includes("der"))) expect(h.id, m.id).toContain("der");
      for (const h of m.esqueleto.filter((x) => x.lado === 1)) {
        const o = by.get(h.id.replace(/-der(?=-|$)/g, "-izq"));
        expect(o, `${m.id}: ${h.id}`).toBeDefined();
        expect(o!.tam, `${m.id}: ${h.id}`).toEqual(h.tam);
      }
    }
  });
});

describe("larvas", () => {
  it("cabeza, tórax en tres y abdomen en segmentos, y su boca: mandíbulas o los ganchos de las moscas", () => {
    for (const m of larvas) {
      expect(n(m, "cabeza"), m.id).toBe(1);
      for (const r of ["protorax", "mesotorax", "metatorax"] as const) expect(n(m, r), m.id).toBe(1);
      expect(n(m, "abdomen"), m.id).toBeGreaterThanOrEqual(8);
      expect(n(m, "mandibula-insecto"), m.id).toBe(2);
    }
  });

  it("patas según su tipo: ápodas sin patas; oruga con seis patas y falsas patas; campodeiformes y escarabeiformes, seis patas de cinco segmentos", () => {
    for (const m of larvas) {
      const t = m.fase!.tipo;
      if (t === "ápoda" || t === "acéfala") expect(n(m, "coxa"), m.id).toBe(0);
      else for (const r of ["coxa", "trocanter", "femur", "tibia", "tarso"] as const) expect(n(m, r), `${m.id} ${r}`).toBe(6);
      expect(n(m, "falsa-pata"), m.id).toBe(t === "eruciforme" ? 10 : 0);
    }
    for (const id of ["mosca", "drosophila", "sirfido"]) {
      expect(faseDe(id, "larva")!.fase!.tipo, id).toBe("acéfala");
      expect(faseDe(id, "larva")!.esqueleto.some((h) => h.id === "espiraculo-der"), id).toBe(true);
    }
    for (const id of ["abeja", "abejorro", "avispon", "hormiga"]) expect(faseDe(id, "larva")!.fase!.tipo, id).toBe("ápoda");
    expect(faseDe("mariposa", "larva")!.fase!.tipo).toBe("eruciforme");
    expect(faseDe("pelotero", "larva")!.fase!.tipo).toBe("escarabeiforme");
    for (const id of ["mariquita", "crisopa"]) expect(faseDe(id, "larva")!.fase!.tipo, id).toBe("campodeiforme");
  });

  it("la oruga del Apolo saca el osmeterio solo al alertarse; la crisopa tiene mandíbulas en hoz largas", () => {
    const o = faseDe("mariposa", "larva")!;
    expect(n(o, "osmeterio")).toBe(2);
    expect(pose(o, "alerta", 0.3).escala["osmeterio-der"]![1]).toBe(1);
    expect(pose(o, "calma", 0.3).escala["osmeterio-der"]![1]).toBeLessThan(0.1);
    const c = faseDe("crisopa", "larva")!;
    const mand = c.esqueleto.find((h) => h.id === "mandibula-der")!;
    const cab = c.esqueleto.find((h) => h.id === "cabeza")!;
    expect(mand.tam[2]).toBeGreaterThan(cab.tam[2] * 1.5);
  });

  it("reptan por ondas: cada segmento se alarga y se encoge a destiempo, y las falsas patas se levantan", () => {
    for (const m of larvas) {
      const a = pose(m, "andar", 0.2).escala;
      const zs = m.esqueleto.filter((h) => h.rol === "abdomen").map((h) => a[h.id]?.[2] ?? 1);
      expect(Math.max(...zs) - Math.min(...zs), m.id).toBeGreaterThan(0.05);
    }
    const o = faseDe("mariposa", "larva")!;
    expect(Math.max(...[0.1, 0.4, 0.7].map((t) => pose(o, "andar", t).giro["falsa-pata-2-der"]?.[0] ?? 0))).toBeGreaterThan(0.2);
  });
});

describe("pupas", () => {
  it("exaratas: el cuerpo del adulto con las seis patas de cinco segmentos plegadas debajo y sin alas, solo sus vainas", () => {
    for (const m of pupas.filter((x) => x.fase!.tipo === "exarata")) {
      for (const r of ["coxa", "femur", "tibia", "tarso"] as const) expect(n(m, r), `${m.id} ${r}`).toBe(6);
      expect(n(m, "ala-anterior") + n(m, "ala-posterior") + n(m, "elitro"), m.id).toBe(0);
      expect(n(m, "ojo-compuesto"), m.id).toBe(2);
      // Los tarsos, recogidos bajo el cuerpo: dentro de su ancho.
      const meso = m.esqueleto.find((h) => h.id === "mesotorax")!;
      for (const s of ["izq", "der"]) expect(Math.abs(centro(m, `pata-1-${s}-tarso`)[0]), m.id).toBeLessThan(meso.tam[0] * 0.75);
    }
    for (const id of ["abeja", "abejorro", "avispon", "hormiga", "carronero", "pelotero", "crisopa"]) expect(faseDe(id, "pupa")!.fase!.tipo, id).toBe("exarata");
  });

  it("obtectas sin patas libres, con vainas; coartadas (los puparios de las moscas) rígidas", () => {
    for (const m of pupas.filter((x) => x.fase!.tipo !== "exarata")) {
      expect(n(m, "coxa"), m.id).toBe(0);
      if (m.fase!.tipo === "coartada") {
        expect(m.esqueleto.filter((h) => h.rango).length, m.id).toBe(0);
        expect(m.movimiento.gestos, m.id).toEqual(["calma"]);
      } else expect(m.esqueleto.some((h) => h.id === "vaina-ala-der"), m.id).toBe(true);
    }
    for (const id of ["mosca", "drosophila", "sirfido"]) expect(faseDe(id, "pupa")!.fase!.tipo, id).toBe("coartada");
    expect(faseDe("mariposa", "pupa")!.fase!.tipo).toBe("obtecta");
  });

  it("no comen ni andan; alertas, retuercen el abdomen; el capullo envuelve la pupa", () => {
    for (const m of pupas) {
      expect(m.movimiento.gestos, m.id).not.toContain("comer");
      expect(m.movimiento.gestos, m.id).not.toContain("andar");
    }
    const p = faseDe("abeja", "pupa")!;
    expect(Math.abs(pose(p, "alerta", 0.15).giro["abdomen-3"]?.[1] ?? 0)).toBeGreaterThan(0.05);
    for (const id of ["abejorro", "hormiga", "crisopa", "mariposa"]) {
      const m = faseDe(id, "pupa")!;
      const bs = mundo(m);
      const cap = bs.find((b) => b.id === "capullo")!;
      const cx = (k: number): [number, number] => [Math.min(...cap.esquinas.map((e) => e[k]!)), Math.max(...cap.esquinas.map((e) => e[k]!))];
      for (const b of bs.filter((x) => x.id !== "capullo" && x.vol > 0))
        for (const k of [0, 1, 2]) {
          expect(b.centro[k]!, `${id}: ${b.id}`).toBeGreaterThan(cx(k)[0]);
          expect(b.centro[k]!, `${id}: ${b.id}`).toBeLessThan(cx(k)[1]);
        }
    }
  });
});

describe("ninfas", () => {
  it("como el adulto: seis patas de cinco segmentos, ojos y antenas, sin alas pero con cuatro esbozos", () => {
    for (const m of ninfas) {
      for (const r of ["coxa", "trocanter", "femur", "tibia", "tarso"] as const) expect(n(m, r), `${m.id} ${r}`).toBe(6);
      expect(n(m, "ojo-compuesto"), m.id).toBe(2);
      expect(n(m, "antena"), m.id).toBeGreaterThanOrEqual(2);
      expect(n(m, "ala-anterior") + n(m, "ala-posterior"), m.id).toBe(0);
      expect(m.esqueleto.filter((h) => h.id.startsWith("esbozo-ala")).length, m.id).toBe(4);
      expect(m.movimiento.gestos, m.id).toContain("andar");
    }
    // La de la mantis, con las patas raptoras y el abdomen hacia arriba.
    const mt = faseDe("mantis", "ninfa")!;
    expect(mt.esqueleto.some((h) => h.id === "pata-0-der-espina-1")).toBe(true);
    expect(centro(mt, "abdomen-5")[1]).toBeGreaterThan(centro(mt, "abdomen-0")[1]);
  });

  it("la ninfa de libélula: dispara la máscara al comer y nada a chorro", () => {
    const m = faseDe("libelula", "ninfa")!;
    expect(n(m, "mascara")).toBe(2);
    const t = 1.5; // la máscara, casi del todo fuera (H8: a mitad de la fase «disparar» del modo «mascara», ciclo de 3 s)
    expect(centro(m, "mascara-1", "comer", t)[2]).toBeGreaterThan(centro(m, "mascara-1", "calma", t)[2] + 0.1);
    expect(m.movimiento.gestos).toContain("nadar");
    expect(pose(m, "nadar", 0.3).cuerpo.y).toBeGreaterThan(0.2);
  });
});
