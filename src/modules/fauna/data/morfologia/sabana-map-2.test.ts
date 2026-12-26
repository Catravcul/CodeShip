import { describe, expect, it } from "vitest";
import { morfologia } from "./index";
import { ALIMENTACION } from "./alimentacion";
import { pose } from "./gestos";
import { bloquesMundo, marcos, suelo, type BloqueMundo } from "./insecto-humano";
import { FAUNA_SABANA_MAP_MORF_2 } from "./sabana-map-2";
import type { GestoId, Morfologia } from "./tipos";

/**
 * SM4b, segunda tanda: el leopardo africano, el licaón y el babuino oliva (sabana-map-2.ts), medidos sobre su esqueleto
 * puesto en pie: del tamaño real de sus fuentes y con lo que distingue a cada uno (las rosetas y la cola larga, los
 * parches distintos en cada costado y las orejas enormes, la melena del macho y la cola «rota»).
 */
const m = (id: string): Morfologia => {
  const x = morfologia(id);
  if (!x) throw new Error(`falta ${id}`);
  return x;
};
const bloques = (x: Morfologia, g: GestoId, t = 0.7): BloqueMundo[] => {
  const p = pose(x, g, t);
  return bloquesMundo(x.esqueleto, marcos(x.esqueleto, p.giro, p.cuerpo), p.escala);
};
const de = (bs: readonly BloqueMundo[], id: string): BloqueMundo => {
  const b = bs.find((q) => q.id === id);
  if (!b) throw new Error(`falta el hueso ${id}`);
  return b;
};
const alto = (b: BloqueMundo): number => Math.max(...b.esquinas.map((e) => e[1]));
const bajo = (b: BloqueMundo): number => Math.min(...b.esquinas.map((e) => e[1]));
const hueso = (x: Morfologia, id: string) => x.esqueleto.find((h) => h.id === id);
/** Its height at the shoulder (m): the top of the thorax block, standing. */
const cruz = (x: Morfologia): number => alto(de(bloques(x, "calma"), "columna-0")) * x.largo.valor;
/** The tail's length (m): its segments, end to end. */
const cola = (x: Morfologia): number => x.esqueleto.filter((h) => h.rol === "cola").reduce((s, h) => s + h.tam[2], 0) * x.largo.valor;

describe("SM4b: el leopardo, el licaón y el babuino de la sabana nueva", () => {
  it("todos, de pie en calma sobre el suelo: ni hundidos ni en el aire", () => {
    for (const x of FAUNA_SABANA_MAP_MORF_2) expect(Math.abs(suelo(bloques(x, "calma"))), x.id).toBeLessThan(0.04);
  });

  it("todos, de pie también al andar, al correr y al comer", () => {
    for (const x of FAUNA_SABANA_MAP_MORF_2)
      for (const g of ["andar", "correr", "comer", "alerta"] as const)
        for (const t of [0, 0.4, 1.1, 2.3]) expect(suelo(bloques(x, g, t)), `${x.id} ${g} ${t}`).toBeGreaterThan(-0.08);
  });

  describe("el leopardo africano", () => {
    const x = m("leopardo-africano");
    it("mide a la cruz 60–70 cm y su cola, 66–102 cm: más de la mitad de su cuerpo", () => {
      expect(cruz(x)).toBeGreaterThan(0.6);
      expect(cruz(x)).toBeLessThan(0.7);
      expect(cola(x)).toBeGreaterThan(0.66);
      expect(cola(x)).toBeLessThan(1.02);
      expect(cola(x)).toBeGreaterThan(x.largo.valor / 2);
    });
    it("lleva rosetas (el cerco oscuro con su centro tostado) en los dos costados, del hombro a la grupa", () => {
      for (const l of ["izq", "der"]) {
        const cercos = x.esqueleto.filter((h) => h.color === "rosetas" && h.id.startsWith("roseta") && h.id.endsWith(l) && !h.id.includes("centro"));
        const centros = x.esqueleto.filter((h) => h.color === "roseta-centro" && h.id.endsWith(l));
        expect(cercos.length, l).toBeGreaterThanOrEqual(20);
        expect(centros.length, l).toBe(cercos.length);
        expect(new Set(cercos.map((h) => h.padre))).toEqual(new Set(["columna-0", "columna-1", "pelvis"]));
      }
      // The centre, lighter than its ring and darker than the coat.
      expect(x.paleta["roseta-centro"]).not.toBe(x.paleta.pelo);
    });
    it("la punta de la cola es blanca por debajo y el dorso de las orejas lleva su mancha blanca", () => {
      expect(hueso(x, "cola-blanca")?.padre).toBe("cola-5");
      expect(hueso(x, "cola-blanca")!.en[1]).toBeLessThan(0);
      for (const l of ["izq", "der"]) expect(hueso(x, `oreja-blanca-${l}`)?.color, l).toBe("blanco");
    });
    it("la cola cuelga y se curva hacia arriba en la punta, sin tocar el suelo", () => {
      const bs = bloques(x, "calma");
      expect(alto(de(bs, "cola-2"))).toBeLessThan(alto(de(bs, "pelvis")));
      for (let i = 0; i < 6; i++) expect(bajo(de(bs, `cola-${i}`)), `cola-${i}`).toBeGreaterThan(0.02);
    });
    it("come desgarrando su presa, como los demás grandes gatos", () => {
      expect(ALIMENTACION["leopardo-africano"]!.modo).toBe("desgarrar-presa");
    });
  });

  describe("el licaón", () => {
    const x = m("licaon");
    it("mide a la cruz 60–75 cm y su cola, 29–41 cm", () => {
      expect(cruz(x)).toBeGreaterThan(0.6);
      expect(cruz(x)).toBeLessThan(0.75);
      expect(cola(x)).toBeGreaterThan(0.29);
      expect(cola(x)).toBeLessThan(0.41);
    });
    it("cada costado lleva sus parches, distintos de los del otro", () => {
      const lado = (s: number) => x.esqueleto.filter((h) => (h.color === "ocre" || h.color === "blanco") && ["columna-0", "columna-1", "pelvis"].includes(h.padre ?? "") && Math.sign(h.en[0]) === s).map((h) => `${h.padre} ${h.color} ${h.en[1]} ${h.en[2]} ${h.tam[1]} ${h.tam[2]}`).sort();
      expect(lado(-1).length).toBeGreaterThanOrEqual(4);
      expect(lado(1).length).toBeGreaterThanOrEqual(4);
      expect(lado(-1)).not.toEqual(lado(1));
      for (const p of lado(-1)) expect(lado(1)).not.toContain(p);
    });
    it("el hocico es negro; la cola, parda en la base, negra en medio y blanca en la punta", () => {
      expect(x.paleta.hocico).toBe(x.paleta.negro);
      expect(hueso(x, "cola-0")!.color).toBe("pelo");
      expect(hueso(x, "cola-negra")?.padre).toBe("cola-1");
      expect(hueso(x, "cola-blanca")?.padre).toBe("cola-2");
    });
    it("las orejas, enormes: más de la mitad del alto del cráneo y casi tan anchas como altas", () => {
      const o = hueso(x, "oreja-der")!;
      const k = hueso(x, "craneo")!;
      expect(o.tam[1]).toBeGreaterThan(k.tam[1] * 0.6);
      expect(o.tam[0] / o.tam[1]).toBeGreaterThan(0.75);
    });
    it("patas largas para su cuerpo: más alto a la cruz que dos tercios de su largo", () => {
      expect(cruz(x)).toBeGreaterThan(x.largo.valor * 0.66);
    });
  });

  describe("el babuino oliva", () => {
    const macho = m("babuino");
    const hembra = m("babuino-hembra");
    it("el macho mide 76 cm y unos 70 cm a la cruz; la hembra, 60 cm y unos 55 cm", () => {
      expect(macho.largo.valor).toBe(0.76);
      expect(hembra.largo.valor).toBe(0.6);
      expect(cruz(macho)).toBeGreaterThan(0.64);
      expect(cruz(macho)).toBeLessThan(0.76);
      expect(cruz(hembra)).toBeGreaterThan(0.5);
      expect(cruz(hembra)).toBeLessThan(0.6);
    });
    it("solo el macho lleva melena y colmillos largos", () => {
      for (const id of ["melena", "melena-cuello", "melena-mejilla-der", "colmillo-izq"]) {
        expect(hueso(macho, id), id).toBeDefined();
        expect(hueso(hembra, id), id).toBeUndefined();
      }
    });
    it("los dos, con la cara y las callosidades de las nalgas sin pelo y oscuras", () => {
      for (const x of [macho, hembra]) {
        expect(hueso(x, "cara")?.color).toBe("piel");
        for (const l of ["izq", "der"]) expect(hueso(x, `callosidad-${l}`)?.color).toBe("piel");
        expect(x.paleta.piel).toBe(0x2e2a28);
      }
    });
    it("la cola «rota»: el primer tramo sube y el resto cae; mide 38–58 cm", () => {
      for (const x of [macho, hembra]) {
        const bs = bloques(x, "calma");
        expect(alto(de(bs, "cola-0")), x.id).toBeGreaterThan(alto(de(bs, "pelvis")));
        expect(bajo(de(bs, "cola-3")), x.id).toBeLessThan(bajo(de(bs, "cola-0")));
        expect(bajo(de(bs, "cola-3")), x.id).toBeGreaterThan(0.02);
      }
      expect(cola(macho)).toBeGreaterThan(0.38);
      expect(cola(macho)).toBeLessThan(0.58);
    });
    it("el hocico, largo como el de un perro: casi tanto como el cráneo", () => {
      expect(hueso(macho, "hocico")!.tam[2] / hueso(macho, "craneo")!.tam[2]).toBeGreaterThan(0.7);
    });
    it("comen sentados, llevándose la comida a la boca con las manos", () => {
      expect(ALIMENTACION.babuino!.modo).toBe("comer-con-manos");
      expect(ALIMENTACION["babuino-hembra"]!.modo).toBe("comer-con-manos");
    });
  });
});
