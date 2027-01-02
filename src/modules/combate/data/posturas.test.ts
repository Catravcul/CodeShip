import { describe, expect, it } from "vitest";
import { cuerpo, EJES, encaje, moverPunto, PUNTOS, TOLERANCIA_M, type Eje, type Postura } from "../domain/postura";
import { POSTURAS } from "./posturas";
import { ASALTO_2 } from "./ring";

/**
 * What a player does: picks a point, holds an arrow (steps of 2 cm), and lets go when that axis is as near as it gets;
 * point by point, a few rounds. Every silhouette must be reachable this way from the guard (Berón: «que la mecánica es
 * fácil e intuitiva»).
 */
function jugar(desde: Postura, silueta: Postura, rondas = 6): Postura {
  let p = desde;
  const meta = cuerpo(silueta);
  for (let r = 0; r < rondas; r++)
    for (const k of PUNTOS)
      for (const e of EJES[k] as readonly Eje[]) {
        for (let n = 0; n < 60; n++) {
          const ahora = cuerpo(p)[k];
          const d = (e === "x" ? meta[k].x - ahora.x : e === "y" ? meta[k].y - ahora.y : meta[k].z - ahora.z);
          if (Math.abs(d) < 0.02) break;
          const q = moverPunto(p, k, e, Math.sign(d) * 0.02);
          if (cuerpo(q)[k].sub(meta[k]).length() >= ahora.sub(meta[k]).length()) break;
          p = q;
        }
      }
  return p;
}

describe("las posturas del combate (Berón 2026-12-17)", () => {
  it("cada silueta se alcanza desde la guardia moviendo los seis puntos con las flechas", () => {
    for (const t of Object.values(POSTURAS)) {
      const fin = jugar(POSTURAS.guardia.postura, t.postura);
      expect(encaje(fin, t.postura).fuera, t.id).toEqual([]);
    }
  });
  it("subir la mano dobla o estira el codo (los huesos que dependen de ella la siguen)", () => {
    const g = POSTURAS.guardia.postura;
    const arriba = moverPunto(g, "manoD", "z", 0.35);
    expect(cuerpo(arriba).manoD.z).toBeGreaterThan(cuerpo(g).manoD.z + 0.25);
    expect(arriba.elbow[1]).toBeGreaterThan(g.elbow[1]);
  });
  it("bajar la cadera dobla las rodillas y deja los pies donde estaban", () => {
    const g = POSTURAS.guardia.postura;
    const b = moverPunto(g, "pelvis", "y", -0.15);
    expect(b.knee[0]).toBeGreaterThan(g.knee[0]);
    expect(cuerpo(b).pieI.sub(cuerpo(g).pieI).length()).toBeLessThan(0.03);
  });
  it("un eje que el punto no tiene no lo mueve", () => {
    const g = POSTURAS.guardia.postura;
    expect(moverPunto(g, "cabeza", "x", 0.2)).toBe(g);
  });
  it("la guardia no encaja en el escudo; los puntos que faltan se nombran", () => {
    const e = encaje(POSTURAS.guardia.postura, POSTURAS.escudo.postura);
    expect(e.ok).toBe(false);
    expect(e.fuera).toContain("manoI");
    expect(TOLERANCIA_M).toBeGreaterThan(0.05);
  });
  it("cada intercambio del asalto 2 pide una técnica que existe", () => {
    for (const x of ASALTO_2) expect(POSTURAS[x.tecnica]).toBeDefined();
  });
});
