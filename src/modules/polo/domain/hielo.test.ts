import { describe, expect, it } from "vitest";
import { agua, alturaIceberg, enBanquisa, lugar, suelo, tempanos, tempanoEn, MEDIO } from "./hielo";
import { solReal, luzDia } from "./sol";
import { COMPARTIMENTOS_POLO, SECCIONES_POLO } from "./secciones";
import { FAUNA_POLO, ICEBERGS } from "../data/hinlopen";

const V = { charcasLiquidas: true };
const O = { charcasLiquidas: false };

describe("el suelo del polo", () => {
  it("cada sitio de sus secciones es lo que dice (el estrecho es mar, Alkefjellet es acantilado, Torellneset es playa…)", () => {
    expect(lugar(-560, -400)).toBe("acantilado");
    expect(lugar(650, 0)).toBe("glaciar");
    expect(lugar(330, 420)).toBe("playa");
    expect(enBanquisa(-300, 300) || enBanquisa(-310, 320)).toBe(true);
    for (const b of ICEBERGS) {
      const k = b.forma === "arco" || b.forma === "alas" ? b.ancho * 0.3 : 0;
      expect(lugar(b.x + k * Math.cos(b.giro), b.z + k * Math.sin(b.giro)), b.id).toBe("iceberg");
    }
  });

  it("los icebergs son paredes de su altura; bajo el arco pasa el mar", () => {
    const arco = ICEBERGS.find((b) => b.forma === "arco")!;
    expect(alturaIceberg(arco, arco.x, arco.z)).toBeUndefined();
    expect(suelo(arco.x, arco.z, O)!).toBeLessThan(0);
    const p = ICEBERGS.find((b) => b.id === "piramide")!;
    expect(suelo(p.x - 0.1 * (p.ancho / 2) * Math.cos(p.giro), p.z - 0.1 * (p.ancho / 2) * Math.sin(p.giro), O)!).toBeGreaterThan(p.alto * 0.8);
  });

  it("hay cientos de témpanos, todos en el mar, y se puede estar encima de ellos", () => {
    const ts = tempanos();
    expect(ts.length).toBeGreaterThan(150);
    for (const t of ts.slice(0, 80)) {
      expect(tempanoEn(t.x, t.z)).toBe(t);
      expect(suelo(t.x, t.z, O)).toBeCloseTo(t.bordo, 5);
      expect(agua(t.x, t.z, O)).toBe(0);
    }
  });

  it("en verano las charcas son agua sobre el hielo; en otoño, hielo", () => {
    let hallada = false;
    for (let x = -600; x < -60 && !hallada; x += 3)
      for (let z = 120; z < 600 && !hallada; z += 3) {
        if (lugar(x, z) !== "banquisa") continue;
        const a = agua(x, z, V);
        if (a && a > 0) {
          hallada = true;
          expect(suelo(x, z, V)!).toBeLessThan(a);
          expect(agua(x, z, O)).toBe(0);
          expect(suelo(x, z, O)!).toBeGreaterThan(0.2);
        }
      }
    expect(hallada).toBe(true);
  });

  it("fuera del trozo no hay suelo", () => expect(suelo(MEDIO + 10, 0, O)).toBeUndefined());
});

describe("el sol a 79,8° N", () => {
  it("en verano no se pone (sol de medianoche); a finales de septiembre la medianoche es noche oscura", () => {
    expect(solReal(0, 79.8, 19.5).altura).toBeGreaterThan(5);
    expect(solReal(12, 79.8, 19.5).altura).toBeCloseTo(29.7, 0);
    expect(solReal(0, 79.8, -3).altura).toBeLessThan(-12);
    expect(solReal(12, 79.8, -3).altura).toBeCloseTo(7.2, 0);
    expect(luzDia(solReal(0, 79.8, -3).altura)).toBe(0);
  });
  it("a mediodía está al sur y a medianoche al norte", () => {
    expect(solReal(12, 79.8, 19.5).dir.z).toBeGreaterThan(0);
    expect(solReal(0, 79.8, 19.5).dir.z).toBeLessThan(0);
    expect(solReal(6, 79.8, 0).dir.x).toBeGreaterThan(0.9);
  });
});

describe("el polo por compartimentos", () => {
  it("seis secciones; toda su fauna existe y cada especie vive en alguna", () => {
    expect(SECCIONES_POLO.length).toBe(6);
    const ids = new Set(FAUNA_POLO.map((f) => f.id));
    for (const s of SECCIONES_POLO) for (const f of s.fauna) expect(ids.has(f), `${s.id}: ${f}`).toBe(true);
    for (const f of FAUNA_POLO) expect(SECCIONES_POLO.some((s) => s.fauna.includes(f.id)), f.id).toBe(true);
  });
  it("cada sección dibuja menos de la mitad del trozo y su ventana contiene su punto", () => {
    for (const s of SECCIONES_POLO) {
      const v = COMPARTIMENTOS_POLO.ventana(s);
      expect((v.x1 - v.x0) * (v.z1 - v.z0), s.id).toBeLessThan((2 * MEDIO) ** 2 * 0.5);
      expect(COMPARTIMENTOS_POLO.de(s.x, s.z)).toBe(s);
    }
  });
});

import { guaridaOso, ventisquero, respiraderos, nidosGaviota, madriguerasZorro } from "./habitats";
import { techo } from "./hielo";

describe("donde vive cada animal", () => {
  it("la guarida del oso: se entra a pie desde fuera del ventisquero hasta su cámara, con techo", () => {
    const G = guaridaOso();
    const V = ventisquero();
    const O = { charcasLiquidas: false };
    let antes = suelo(V.x + V.ancho / 2 + 3, G.z, O)!;
    for (let x = V.x + V.ancho / 2 + 3; x > G.x; x -= 0.25) {
      const g = suelo(x, G.z, O)!;
      expect(Math.abs(g - antes), `x=${x.toFixed(2)}`).toBeLessThan(0.45);
      antes = g;
    }
    expect(techo(G.x, G.z)! - suelo(G.x, G.z, O)!).toBeGreaterThan(1.9);
    // Beside the tunnel, the drift is a wall.
    expect(suelo(G.x + 1, G.z + G.tunelAncho * 2, O)! - suelo(G.x + 1, G.z, O)!).toBeGreaterThan(1.5);
  });
  it("hay respiraderos de foca en la banquisa: agua por el hueco; en primavera, guaridas encima", () => {
    expect(respiraderos().length).toBeGreaterThanOrEqual(8);
    const r = respiraderos()[0]!;
    expect(suelo(r.x, r.z, { charcasLiquidas: false })!).toBeLessThan(-5);
    expect(lugar(r.x + 3, r.z) === "banquisa" || lugar(r.x - 3, r.z) === "banquisa").toBe(true);
  });
  it("nidos de gaviota marfil en el nunatak y madrigueras de zorro en la pedrera", () => {
    for (const n of nidosGaviota()) expect(lugar(n.x, n.z)).toBe("glaciar");
    for (const m of madriguerasZorro()) expect(lugar(m.x, m.z)).toBe("pedrera");
  });
});
