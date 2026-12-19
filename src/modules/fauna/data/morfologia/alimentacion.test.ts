import { describe, expect, it } from "vitest";
import { MODOS_ALIMENTACION, faseComer } from "@modules/fauna/domain/alimentacion";
import { MORFOLOGIAS, morfologia } from "./index";
import { ALIMENTACION } from "./alimentacion";
import { pose, type Pose } from "./gestos";
import type { Morfologia } from "./tipos";

/** El ciclo de comer de la especie, muestreado. */
const ciclo = (m: Morfologia, n = 60): { t: number; p: Pose }[] => {
  const c = MODOS_ALIMENTACION[ALIMENTACION[m.id]!.modo].ciclo;
  return [...Array(n)].map((_, i) => {
    const t = (i / n) * c;
    return { t, p: pose(m, "comer", t) };
  });
};
const g = (p: Pose, id: string, k: number): number => p.giro[id]?.[k] ?? 0;

describe("H8: cada especie de la galería come como en la realidad (docs/design/morfologia.md §Cómo come cada uno)", () => {
  it("toda especie de la librería tiene su modo de alimentación con su dieta y su fuente, y la tabla no tiene sobrantes", () => {
    const ids = new Set(MORFOLOGIAS.map((m) => m.id));
    for (const id of ids) {
      expect(ALIMENTACION[id], id).toBeDefined();
      expect(ALIMENTACION[id]!.dieta.length, id).toBeGreaterThan(3);
      expect(ALIMENTACION[id]!.fuente.texto.length, id).toBeGreaterThan(3);
    }
    for (const id of Object.keys(ALIMENTACION)) expect(ids.has(id), id).toBe(true);
  });

  it("no come solo la pupa (no tiene el gesto); todas las demás tienen «Comer» en la galería", () => {
    for (const m of MORFOLOGIAS) expect(m.movimiento.gestos.includes("comer"), m.id).toBe(ALIMENTACION[m.id]!.modo !== "ayuno");
  });

  it("al comer se ve su comida y el cuerpo se mueve a lo largo del ciclo", () => {
    for (const m of MORFOLOGIAS) {
      if (ALIMENTACION[m.id]!.modo === "ayuno") continue;
      const cs = ciclo(m, 40);
      // Se ve lo que come (salvo el gusano de tubo, que no tiene boca: lo alimentan sus bacterias).
      if (MODOS_ALIMENTACION[ALIMENTACION[m.id]!.modo].comida)
        expect(
          cs.some((c) => (c.p.comida?.length ?? 0) > 0),
          `${m.id}: comida`,
        ).toBe(true);
      const firma = (p: Pose): string => JSON.stringify([p.giro, p.cuerpo, p.comida?.map((c) => c.en)]);
      expect(new Set(cs.map((c) => firma(c.p))).size, `${m.id}: se mueve`).toBeGreaterThan(5);
      for (const c of cs) for (const k of c.p.comida ?? []) expect(m.esqueleto.some((h) => h.id === k.hueso) || k.hueso === "suelo", `${m.id}: ${k.hueso}`).toBe(true);
    }
  });

  it("la anaconda golpea, se enrolla en la presa, la traga con la boca desencajada y el bulto baja por el cuerpo", () => {
    const m = morfologia("anaconda")!;
    const cs = ciclo(m, 280);
    const fase = (t: number): string => faseComer("constrictor", t)!.id;
    // Desencaja la boca mucho más que al morder (más de 70°).
    expect(Math.max(...cs.filter((c) => fase(c.t) === "tragar").map((c) => g(c.p, "mandibula", 0)))).toBeGreaterThan(1.2);
    // Enrollada: los tramos de delante dan al menos una vuelta.
    const vuelta = (p: Pose): number => [...Array(20)].reduce((s, _, j) => s + Math.abs(g(p, `columna-${j}`, 1)), 0);
    expect(Math.max(...cs.filter((c) => fase(c.t) === "enrollar").map((c) => vuelta(c.p)))).toBeGreaterThan(Math.PI * 2 * 0.9);
    // El bulto: algún tramo engorda más de ×1,5, y el más gordo va hacia atrás con el tiempo.
    const gordo = (p: Pose): number => {
      let mejor = -1;
      let k = 1.2;
      for (const [id, e] of Object.entries(p.escala)) {
        const j = /^(columna|cola)-(\d+)$/.exec(id);
        if (j && e[0] > k) {
          k = e[0];
          mejor = Number(j[2]);
        }
      }
      return mejor;
    };
    const tras = cs.filter((c) => fase(c.t) === "reposo").map((c) => gordo(c.p));
    expect(Math.max(...cs.map((c) => Math.max(...Object.values(c.p.escala).map((e) => e[0]))))).toBeGreaterThan(1.5);
    expect(tras.at(-1)!).toBeGreaterThan(tras[0]! + 5);
    // La presa: delante al acechar, dentro de la boca al tragar.
    const presa = (t: number): number => cs.find((c) => Math.abs(c.t - t) < 0.06)!.p.comida![0]!.en[2];
    expect(presa(0.5)).toBeGreaterThan(presa(MODOS_ALIMENTACION.constrictor.ciclo * 0.7));
  });

  it("los rumiantes bajan la cabeza a la hierba y mastican de lado; las aves picotean y alzan la cabeza", () => {
    for (const id of ["vaca", "reno", "ibice"]) {
      const cs = ciclo(morfologia(id)!, 120);
      expect(Math.max(...cs.map((c) => g(c.p, "cuello", 0))), id).toBeGreaterThan(0.6);
      expect(Math.max(...cs.map((c) => Math.abs(g(c.p, "mandibula", 1)))), `${id}: mastica de lado`).toBeGreaterThan(0.1);
    }
    for (const id of ["gallina", "pinzon", "paloma"]) {
      const cuello = ciclo(morfologia(id)!, 120).map((c) => g(c.p, "cuello", 0));
      expect(Math.max(...cuello) - Math.min(...cuello), id).toBeGreaterThan(0.6);
    }
  });

  it("los insectos mueven sus piezas bucales: mandíbulas, glosa, espiritrompa o labelo", () => {
    const pieza = (id: string, hueso: string): number => {
      const xs = ciclo(morfologia(id)!, 60).map((c) => Math.abs(g(c.p, hueso, 0)) + Math.abs(g(c.p, hueso, 1)) + Math.abs(g(c.p, hueso, 2)));
      return Math.max(...xs) - Math.min(...xs);
    };
    expect(pieza("saltamontes", "mandibula-der")).toBeGreaterThan(0.2);
    expect(pieza("mariposa", "proboscide-1")).toBeGreaterThan(0.5);
    expect(pieza("mosca", "labelo")).toBeGreaterThan(0.2);
    expect(pieza("mantis", "pata-0-der-tibia")).toBeGreaterThan(0.4);
  });
});
