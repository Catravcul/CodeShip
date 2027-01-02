import { describe, expect, it } from "vitest";
import { NODOS_TIERRA } from "../data/earth-medium";
import { FLORA_CRETACICA } from "../data/cretacico";
import { ES_TIERRA, TRONCO_TIERRA, adultaTierra, despejado, plantadoTierra } from "./plantado";
import { MallaTierra, agua, altura, hacia, habitatEn } from "./terreno";

describe("lo que crece en earth medio", () => {
  const ps = plantadoTierra();
  const de = (p: string) => ps.filter((q) => q.porte === p);
  it("coníferas sobre todo en el bosque, helechos por toda la llanura, colas de caballo y lotos en el agua", () => {
    const con = de("conifera");
    expect(con.length).toBeGreaterThan(500);
    expect(con.filter((p) => habitatEn(p.x, p.z) === "bosque").length / con.length).toBeGreaterThan(0.85);
    expect(de("mata").filter((p) => habitatEn(p.x, p.z) === "llanura").length).toBeGreaterThan(400);
    expect(de("cola").length).toBeGreaterThan(80);
    expect(de("loto").length).toBeGreaterThan(40);
    for (const p of de("loto")) expect(agua(p.x, p.z)).toBeDefined();
  });
  it("nada con tronco bajo las islas, ni donde se reúne la gente, ni dentro del agua", () => {
    for (const p of ps) if (TRONCO_TIERRA[p.porte] && p.porte !== "lejana") {
      expect(despejado(p.x, p.z)).toBe(false);
      expect(agua(p.x, p.z)).toBeUndefined();
    }
    for (const n of NODOS_TIERRA) expect(ps.some((p) => p.porte === "conifera" && Math.hypot(p.x - n.x, p.z - n.z) < 260), n.id).toBe(true);
  });
  it("el bosque de hoy, fuera del límite; y no más de lo que un móvil dibuja", () => {
    for (const p of de("lejana")) expect(hacia(p.x, p.z)).toBeGreaterThan(1);
    expect(ps.length).toBeLessThan(13000);
  });
  it("cada porte es una planta de Hell Creek, al doble de su alto, y las del suelo están todas", () => {
    for (const [p, id] of Object.entries(ES_TIERRA)) {
      expect(FLORA_CRETACICA.some((f) => f.id === id), id).toBe(true);
      expect(ps.some((q) => q.porte === p), p).toBe(true);
    }
    for (const p of ps) if (ES_TIERRA[p.porte] && p.porte !== "loto") expect(p.t / adultaTierra(p.porte), p.porte).toBeLessThan(1.4);
  });
  it("sobre el terreno que se dibuja, nada queda en el aire ni enterrado", () => {
    const malla = new MallaTierra();
    for (const p of plantadoTierra((x, z) => malla.suelo(x, z) ?? altura(x, z))) if (p.porte === "roca" || p.porte === "mata") expect(Math.abs(p.y - malla.suelo(p.x, p.z)!), `${p.porte} ${p.x} ${p.z}`).toBeLessThan(0.5);
  });
});
