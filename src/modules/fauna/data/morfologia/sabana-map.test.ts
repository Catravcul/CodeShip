import { describe, expect, it } from "vitest";
import { MODOS_ALIMENTACION, faseComer } from "@modules/fauna/domain/alimentacion";
import { morfologia } from "./index";
import { ALIMENTACION } from "./alimentacion";
import { pose } from "./gestos";
import { bloquesMundo, marcos, suelo, type BloqueMundo } from "./insecto-humano";
import { FAUNA_SABANA_MAP_MORF } from "./sabana-map";
import type { GestoId, Morfologia } from "./tipos";

/**
 * SM4b: las especies que añade la sabana nueva (sabana-map.ts), medidas sobre su esqueleto puesto en pie: del tamaño
 * real de sus fuentes, con lo que las distingue (colmillos, cuernos, dos dedos) y comiendo como comen de verdad (el
 * facóquero, de rodillas; el avestruz, con el pico en el suelo).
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
const largo = (x: Morfologia, ids: readonly string[]): number => ids.reduce((s, id) => s + x.esqueleto.find((h) => h.id === id)!.tam[1], 0) * x.largo.valor;
/** The eating cycle of the species, sampled: its phase and its blocks in the world. */
const comiendo = (x: Morfologia, n = 120): { fase: string; bs: BloqueMundo[] }[] => {
  const modo = ALIMENTACION[x.id]!.modo;
  const ciclo = MODOS_ALIMENTACION[modo].ciclo;
  return [...Array(n)].map((_, i) => {
    const t = (i / n) * ciclo;
    return { fase: faseComer(modo, t)!.id, bs: bloques(x, "comer", t) };
  });
};

describe("SM4b: las especies que añade la sabana nueva", () => {
  it("todas, de pie en calma sobre el suelo: ni hundidas ni en el aire", () => {
    for (const x of FAUNA_SABANA_MAP_MORF) expect(Math.abs(suelo(bloques(x, "calma"))), x.id).toBeLessThan(0.04);
  });

  describe("el facóquero", () => {
    const x = m("facoquero");
    it("mide a la cruz lo que uno de verdad: 63,5–85 cm", () => {
      const cruz = alto(de(bloques(x, "calma"), "columna-0")) * x.largo.valor;
      expect(cruz).toBeGreaterThan(0.635);
      expect(cruz).toBeLessThan(0.85);
    });
    it("dos pares de colmillos: los de arriba, por tramos, mucho más largos que los de abajo (de 25 cm en adelante)", () => {
      const arriba = largo(x, ["colmillo-der", "colmillo-1-der"]);
      const abajo = largo(x, ["canino-der"]);
      expect(arriba).toBeGreaterThan(0.15);
      expect(arriba).toBeLessThan(0.635);
      expect(abajo).toBeLessThan(arriba / 3);
      for (const l of ["izq", "der"]) for (const id of ["colmillo", "colmillo-1", "canino"]) expect(x.esqueleto.some((h) => h.id === `${id}-${l}` && h.rol === "colmillo"), `${id}-${l}`).toBe(true);
    });
    it("la cola cuelga en reposo, la crin va de la nuca al lomo y lleva sus tres pares de verrugas", () => {
      const bs = bloques(x, "calma");
      expect(bajo(de(bs, "cola-2"))).toBeLessThan(bajo(de(bs, "pelvis")));
      for (const id of ["crin-cuello", "crin", "crin-lomo", "verruga-ojo-der", "verruga-hocico-izq", "patilla-der"]) expect(x.esqueleto.some((h) => h.id === id), id).toBe(true);
    });
    it("come de rodillas: apoya las muñecas en el suelo, baja la cruz y llega con el hocico a la tierra, sin levantar los pies de atrás", () => {
      expect(ALIMENTACION.facoquero!.modo).toBe("pacer-de-rodillas");
      const depie = alto(de(bloques(x, "calma"), "columna-0"));
      const abajo = comiendo(x).filter((c) => c.fase === "hozar");
      expect(abajo.length).toBeGreaterThan(10);
      for (const c of abajo) {
        // The wrist (the forearm's lower end) on the ground, the hand folded back under it.
        for (const l of ["izq", "der"]) expect(bajo(de(c.bs, `radio-cubito-${l}`)), `muñeca ${l}`).toBeLessThan(0.035);
        expect(alto(de(c.bs, "columna-0"))).toBeLessThan(depie - 0.06);
        // The hind feet (the lowest of its rear half) stay on the ground.
        expect(Math.abs(Math.min(...c.bs.filter((b) => b.centro[2] < -0.15).map(bajo))), "los pies de atrás").toBeLessThan(0.03);
        expect(suelo(c.bs)).toBeGreaterThan(-0.04);
      }
      const hocico = Math.min(...abajo.map((c) => bajo(de(c.bs, "hocico"))));
      expect(hocico).toBeLessThan(0.05);
      // And it gets up again: at the end of the cycle the withers are back up.
      expect(alto(de(comiendo(x).at(-1)!.bs, "columna-0"))).toBeGreaterThan(depie - 0.03);
    });
  });

  it("los dos modos de comer nuevos no dan saltos: de un instante al siguiente, ningún hueso gira de golpe (tampoco al cambiar de fase ni al repetir el ciclo)", () => {
    for (const id of ["facoquero", "avestruz", "avestruz-hembra"]) {
      const x = m(id);
      const ciclo = MODOS_ALIMENTACION[ALIMENTACION[id]!.modo].ciclo;
      const dt = 1 / 120;
      // Three cycles from an odd start: what runs on the clock instead of on its phase would jump at a different place each time.
      let antes = pose(x, "comer", 0.37);
      for (let t = 0.37 + dt; t < 0.37 + 3 * ciclo; t += dt) {
        const p = pose(x, "comer", t);
        for (const [hueso, g] of Object.entries(p.giro)) {
          const a = antes.giro[hueso] ?? [0, 0, 0];
          for (let i = 0; i < 3; i++) expect(Math.abs(g[i]! - a[i]!), `${id} ${hueso} en t = ${t.toFixed(2)}`).toBeLessThan(0.12);
        }
        expect(Math.abs(p.cuerpo.pitch - antes.cuerpo.pitch), `${id} el cuerpo en t = ${t.toFixed(2)}`).toBeLessThan(0.05);
        antes = p;
      }
    }
  });

  describe("el rinoceronte negro", () => {
    const x = m("rinoceronte-negro");
    it("mide a la cruz 1,4–1,8 m", () => {
      const cruz = alto(de(bloques(x, "calma"), "columna-0")) * x.largo.valor;
      expect(cruz).toBeGreaterThan(1.4);
      expect(cruz).toBeLessThan(1.8);
    });
    it("dos cuernos, uno tras otro: el de delante, de 42 a 128 cm, más largo que el de atrás, de 20 a 50 cm", () => {
      const delante = largo(x, ["cuerno", "cuerno-medio", "cuerno-punta"]);
      const atras = largo(x, ["cuerno-atras", "cuerno-atras-punta"]);
      expect(delante).toBeGreaterThan(0.42);
      expect(delante).toBeLessThan(1.28);
      expect(atras).toBeGreaterThan(0.2);
      expect(atras).toBeLessThan(0.5);
      expect(delante).toBeGreaterThan(atras);
      const bs = bloques(x, "calma");
      expect(de(bs, "cuerno").centro[2]).toBeGreaterThan(de(bs, "cuerno-atras").centro[2]);
      expect(Math.abs(de(bs, "cuerno").centro[0])).toBeLessThan(1e-6);
    });
    it("el labio de arriba, en punta, asoma por delante del hocico", () => {
      const bs = bloques(x, "calma");
      expect(Math.max(...de(bs, "labio").esquinas.map((e) => e[2]))).toBeGreaterThan(Math.max(...de(bs, "hocico").esquinas.map((e) => e[2])));
    });
  });

  describe("el avestruz", () => {
    const macho = m("avestruz");
    const hembra = m("avestruz-hembra");
    const altura = (x: Morfologia): number => Math.max(...bloques(x, "calma").map(alto)) * x.largo.valor;
    it("el macho mide 2,1–2,75 m de alto y la hembra 1,75–1,9 m", () => {
      expect(altura(macho)).toBeGreaterThan(2.1);
      expect(altura(macho)).toBeLessThan(2.75);
      expect(altura(hembra)).toBeGreaterThan(1.75);
      expect(altura(hembra)).toBeLessThan(1.9);
    });
    it("dos dedos en cada pie, el de dentro mayor y con su uña; el tarso, de 39 a 53 cm; el ojo, de unos 5 cm", () => {
      for (const l of ["izq", "der"]) {
        const dedos = macho.esqueleto.filter((h) => h.rol === "dedo" && h.id.endsWith(`-${l}`));
        expect(dedos.length, l).toBe(2);
        expect(dedos[0]!.tam[2]).toBeGreaterThan(dedos[1]!.tam[2] * 1.5);
        expect(macho.esqueleto.some((h) => h.padre === dedos[0]!.id), "la uña del dedo grande").toBe(true);
        expect(macho.esqueleto.some((h) => h.padre === dedos[1]!.id), "el de fuera, sin uña").toBe(false);
      }
      // The inner toe is the big one: nearer the body's midline.
      const bs = bloques(macho, "calma");
      expect(Math.abs(de(bs, "dedo-0-der").centro[0])).toBeLessThan(Math.abs(de(bs, "dedo-1-der").centro[0]));
      expect(largo(macho, ["pie-der"])).toBeGreaterThan(0.39);
      expect(largo(macho, ["pie-der"])).toBeLessThan(0.53);
      const ojo = macho.esqueleto.find((h) => h.id === "ojo-der")!.tam[1] * macho.largo.valor;
      expect(ojo).toBeGreaterThan(0.04);
      expect(ojo).toBeLessThan(0.06);
    });
    it("no vuela: sin gestos de vuelo; corre", () => {
      for (const x of [macho, hembra]) {
        for (const g of ["volar", "planear", "cernirse"] as const) expect(x.movimiento.gestos.includes(g), `${x.id} ${g}`).toBe(false);
        expect(x.movimiento.gestos).toContain("correr");
      }
    });
    it("el cuello, casi vertical en reposo: la cabeza queda muy por encima del lomo", () => {
      const bs = bloques(macho, "calma");
      expect(bajo(de(bs, "craneo")) - alto(de(bs, "columna-0"))).toBeGreaterThan(0.25);
    });
    it("el macho, negro con las plumas de las alas y la cola blancas; la hembra, parda", () => {
      const luz = (c: number): number => ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255);
      expect(luz(macho.paleta.plumas!)).toBeLessThan(120);
      expect(luz(macho.paleta.remeras!)).toBeGreaterThan(600);
      expect(luz(hembra.paleta.plumas!)).toBeGreaterThan(250);
      expect(luz(hembra.paleta.plumas!)).toBeLessThan(500);
    });
    it("al comer llega con el pico al suelo y vuelve a alzar la cabeza, sin levantar los pies", () => {
      for (const x of [macho, hembra]) {
        expect(ALIMENTACION[x.id]!.modo, x.id).toBe("picotear-erguida");
        const cs = comiendo(x);
        const picando = cs.filter((c) => c.fase === "picar");
        expect(picando.length).toBeGreaterThan(10);
        const pico = Math.min(...picando.map((c) => bajo(de(c.bs, "pico"))));
        expect(pico, `${x.id}: el pico`).toBeLessThan(0.04);
        expect(pico, `${x.id}: el pico`).toBeGreaterThan(-0.05);
        for (const c of cs) for (const l of ["izq", "der"]) expect(Math.abs(bajo(de(c.bs, `dedo-0-${l}`))), `${x.id}: el pie ${l} en ${c.fase}`).toBeLessThan(0.03);
        // Swallowing, head up again: as high as at rest (within a head).
        const arriba = Math.max(...cs.filter((c) => c.fase === "tragar").map((c) => alto(de(c.bs, "craneo"))));
        expect(arriba).toBeGreaterThan(0.85);
      }
    });
  });
});
