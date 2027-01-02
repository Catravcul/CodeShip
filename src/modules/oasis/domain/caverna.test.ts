import { describe, expect, it } from "vitest";
import { ARBOL, CAVERNA, COLOSALES, EDIFICIOS, ISLAS, MESETA, MIRADOR, POZAS } from "../data/oasis";
import { agua, buceo, orilla, pozaEn, radioPared, sitioEdificio, suelo, techo } from "./caverna";

describe("la caverna del oasis", () => {
  it("el lago se bucea: hondo en medio, con sus islas secas y su orilla llana", () => {
    expect(agua(60, 60)).toBe(0);
    expect(suelo(60, 60)!).toBeLessThan(-10);
    expect(buceo(60, 60)).toBe(true);
    for (const i of ISLAS) expect(suelo(i.x, i.z)!, `${i.x}`).toBeGreaterThan(2);
    // Out of the water on foot along most of its shore (the rest, cliffs and terraces).
    let llana = 0;
    let toda = 0;
    for (let a = 0; a < 6.28; a += 0.02) {
      let r = 30;
      while (r < 560 && orilla(60 + Math.cos(a) * r, 40 + Math.sin(a) * r) < 1) r += 1;
      toda++;
      if (suelo(60 + Math.cos(a) * (r + 3), 40 + Math.sin(a) * (r + 3))! < 2.5) llana++;
    }
    expect(llana / toda).toBeGreaterThan(0.5);
  });
  it("las terrazas bajan del colosal de fuego al lago, cada una con su agua para vadear y su borde por encima", () => {
    const bajan = POZAS.filter((p) => p.id !== "poza-cascada");
    for (let i = 1; i < bajan.length; i++) expect(bajan[i]!.alto).toBeLessThan(bajan[i - 1]!.alto);
    for (const p of POZAS) {
      const w = agua(p.x, p.z)!;
      expect(w, p.id).toBeLessThan(p.alto);
      expect(w - suelo(p.x, p.z)!, p.id).toBeGreaterThan(0.4);
      expect(w - suelo(p.x, p.z)!, p.id).toBeLessThan(1.1);
      expect(buceo(p.x, p.z), p.id).toBe(false);
    }
  });
  it("de cada poza se sale andando, hacia cualquier lado: ningún escalón de más de 0,45 m", () => {
    for (const p of POZAS)
      for (let a = 0; a < 6.28; a += 0.2) {
        let y = suelo(p.x, p.z)!;
        for (let r = 0.1; r < p.r * 1.1 + 2; r += 0.1) {
          const g = suelo(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r)!;
          expect(g - y, `${p.id} a ${a.toFixed(1)}, ${r.toFixed(1)} m`).toBeLessThan(0.45);
          y = g;
        }
      }
  });
  it("cada sitio está en seco, dentro de la pared y bajo el techo", () => {
    for (const [id, x, z] of [["mirador", MIRADOR.x, MIRADOR.z], ["árbol", ARBOL.x, ARBOL.z], ["meseta", MESETA.x, MESETA.z], ["colosal de fuego", COLOSALES[0].x, COLOSALES[0].z]] as const) {
      expect(suelo(x, z), id).toBeDefined();
      expect(agua(x, z), id).toBeUndefined();
    }
    expect(suelo(MIRADOR.x, MIRADOR.z)!).toBeGreaterThan(20);
    expect(suelo(ARBOL.x, ARBOL.z)! + ARBOL.alto).toBeLessThan(techo(ARBOL.x, ARBOL.z) - 30);
    for (const c of COLOSALES) expect(Math.max(0, suelo(c.x, c.z)!) + c.alto, c.id).toBeLessThan(techo(c.x, c.z));
  });
  it("el techo queda siempre muy por encima del suelo, y más allá de la pared no hay suelo", () => {
    for (let a = 0; a < 6.28; a += 0.1) {
      const R = radioPared(a);
      expect(suelo(Math.cos(a) * (R + 5), Math.sin(a) * (R + 5))).toBeUndefined();
      expect(R).toBeGreaterThan(480);
      expect(R).toBeLessThan(CAVERNA.radio + 45);
      for (let r = 0; r < R - 5; r += 20) {
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        expect(techo(x, z) - suelo(x, z)!, `${x},${z}`).toBeGreaterThan(35);
      }
    }
  });
  it("los edificios se agarran a la pared del este sin pisarse", () => {
    const s = EDIFICIOS.map((e) => ({ ...sitioEdificio(e), e }));
    for (const p of s) {
      expect(suelo(p.x, p.z), p.e.id).toBeDefined();
      expect(p.y + p.e.talla, p.e.id).toBeLessThan(techo(p.x, p.z) + 12);
      for (const q of s) if (q !== p) expect(Math.hypot(p.x - q.x, p.z - q.z), `${p.e.id} y ${q.e.id}`).toBeGreaterThan(0.62 * (p.e.talla + q.e.talla));
    }
  });
});
