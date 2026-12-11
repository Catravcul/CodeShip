import { describe, expect, it } from "vitest";
import { MORFOLOGIAS, morfologia } from "./index";
import { pose } from "./gestos";
import { FAUNA_ABISAL } from "./santuario2";
import { FORMA_HUMANA_S2 } from "./criatura-humana";
import { apoyo, bloquesMundo, centroDeMasa, estatura, marcos } from "./insecto-humano";
import { poseTarea } from "./insecto-humano-tareas";
import type { Rol } from "./tipos";

/** T64 (D68): los maestros y la fauna abisal del santuario 2, y la forma humana de los maestros. */
const n = (id: string, rol: Rol): number => morfologia(id)!.esqueleto.filter((h) => h.rol === rol).length;

describe("los del santuario 2 en la librería (T64)", () => {
  it("los maestros (pulpo, hydra, tardígrado, hallucigenia) y la fauna abisal tienen su morfología", () => {
    for (const id of ["pulpo", "hydra", "tardigrado", "hallucigenia", ...FAUNA_ABISAL]) expect(morfologia(id), id).toBeDefined();
    expect(MORFOLOGIAS.filter((m) => m.santuario === 2).length).toBeGreaterThanOrEqual(7); // con el pulpo (D66)
  });

  it("su anatomía real: 4 pares de patas del tardígrado, 7 de la hallucigenia y del isópodo, 7 pares de espinas, tentáculos de la hydra", () => {
    const pares = (id: string): number => morfologia(id)!.esqueleto.filter((h) => /^pata-\d+-(izq|der)-0$/.test(h.id)).length / 2;
    expect(pares("tardigrado")).toBe(4);
    expect(pares("hallucigenia")).toBe(7);
    expect(pares("isopodo-gigante")).toBe(7);
    expect(n("hallucigenia", "espina")).toBe(14);
    expect(n("hallucigenia", "tentaculo") / 3).toBe(6 / 2 + 3);
    expect(morfologia("hydra")!.esqueleto.filter((h) => /^tentaculo-\d+$/.test(h.id)).length).toBe(6);
    expect(n("hydra", "ojo")).toBe(0);
    expect(n("tardigrado", "garra")).toBe(16);
    expect(n("rape-abisal", "esca")).toBe(1);
    expect(morfologia("calamar-vampiro")!.esqueleto.some((h) => h.id.startsWith("filamento-der"))).toBe(true);
  });

  it("andan con las patas a contratiempo de su pareja, y los peces nadan con la cola", () => {
    for (const id of ["tardigrado", "hallucigenia", "isopodo-gigante"]) {
      const p = pose(morfologia(id)!, "andar", 0.4);
      const d = p.giro["pata-1-der-0"]![0];
      const i = p.giro["pata-1-izq-0"]![0];
      expect(Math.sign(d), id).toBe(-Math.sign(i));
    }
    const amp = Math.max(...[0, 0.3, 0.7, 1.1].map((t) => Math.abs(pose(morfologia("rape-abisal")!, "nadar", t).giro["aleta-caudal"]?.[1] ?? 0)));
    expect(amp).toBeGreaterThan(0.2);
  });
});

describe("su forma humana (D68): como los insecto-humanos, de pie y con sus rasgos", () => {
  it("cada maestro de pie sobre sus pies, con el centro de masa sobre ellos, y con sus rasgos", () => {
    for (const [id, m] of Object.entries(FORMA_HUMANA_S2)) {
      expect(m.plan, id).toBe("insecto-humano");
      const bs = bloquesMundo(m.esqueleto, marcos(m.esqueleto));
      const pl = apoyo(bs);
      const cm = centroDeMasa(bs);
      expect(pl.ids.every((b) => /pata-2-|una/.test(b)), `${id}: ${pl.ids.join(",")}`).toBe(true);
      expect(cm[2], id).toBeGreaterThan(pl.z[0] - 0.05);
      expect(cm[2], id).toBeLessThan(pl.z[1] + 0.05);
      expect(estatura(m), id).toBeGreaterThan(0.5);
    }
    const tiene = (id: string, re: RegExp): boolean => FORMA_HUMANA_S2[id]!.esqueleto.some((h) => re.test(h.id));
    expect(tiene("pulpo", /^manto$/) && tiene("pulpo", /^brazo-espalda/)).toBe(true);
    expect(tiene("hydra", /^tentaculo-5-t/) && !tiene("hydra", /^ojo/)).toBe(true);
    expect(tiene("tardigrado", /^pata-trasera/) && tiene("tardigrado", /^estilete/)).toBe(true);
    expect(FORMA_HUMANA_S2["hallucigenia"]!.esqueleto.filter((h) => h.rol === "espina").length).toBe(14);
  });

  it("hacen las tareas de los maestros del 3 (el yoga, comer, señalar) sin errores", () => {
    for (const m of Object.values(FORMA_HUMANA_S2))
      for (const t of ["tadasana", "virabhadrasana-1", "balasana", "sentado-comer", "senalar", "andar-erguido", "dormir"] as const) {
        const p = poseTarea(m, t, 3);
        for (const d of Object.values(p.giro)) expect(d.every(Number.isFinite), `${m.id} ${t}`).toBe(true);
      }
  });
});
