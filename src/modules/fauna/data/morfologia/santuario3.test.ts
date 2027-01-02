import { describe, expect, it } from "vitest";
import { MORFOLOGIAS, PENDIENTES, morfologia } from "./index";
import { pose } from "./gestos";
import { bloquesMundo, marcos, suelo, type BloqueMundo } from "./insecto-humano";
import { ENVERGADURA } from "./santuario3-aves";
import type { GestoId, Morfologia, Rol } from "./tipos";
import { KARAKORUM_SPECIES } from "@modules/aerial-sanctuary/data/bioma-karakorum";

/**
 * T19b: los 18 animales del Karakórum que vivieron fuera del santuario 3 hasta T81 (docs/design/morfologia.md §Los animales
 * de fuera del santuario 3); su ficha sigue en bioma-karakorum.ts y su figura en la librería. Los de Galápagos que los
 * sustituyen: aerial-sanctuary/data/bioma-galapagos.test.ts.
 */
const FUERA = KARAKORUM_SPECIES.filter((s) => s.kind === "animal");
const MAMIFEROS = ["ibice", "markhor", "bharal", "marmota", "pika", "ardilla", "zorro", "leopardo"];
const AVES = ["quebrantahuesos", "buitre", "aguila", "cernicalo", "chova", "treparriscos", "perdiz", "paloma", "vencejo", "ansar"];
const CABRAS = ["ibice", "markhor", "bharal"];
const m = (id: string): Morfologia => {
  const x = morfologia(id);
  if (!x) throw new Error(`falta ${id}`);
  return x;
};
const n = (x: Morfologia, rol: Rol): number => x.esqueleto.filter((h) => h.rol === rol).length;
const bloques = (x: Morfologia, g: GestoId, t = 0.7): BloqueMundo[] => {
  const p = pose(x, g, t);
  return bloquesMundo(x.esqueleto, marcos(x.esqueleto, p.giro, p.cuerpo), p.escala);
};
const de = (bs: readonly BloqueMundo[], id: string): BloqueMundo => bs.find((b) => b.id === id)!;
const extension = (bs: readonly BloqueMundo[], k: 0 | 1 | 2): number => {
  const v = bs.flatMap((b) => b.esquinas.map((e) => e[k]));
  return Math.max(...v) - Math.min(...v);
};
const largoDe = (x: Morfologia, rol: Rol): number => x.esqueleto.filter((h) => h.rol === rol && h.lado >= 0).reduce((s, h) => s + h.tam[1], 0);

describe("T19b: los animales de fuera del santuario 3 en la librería", () => {
  it("están los 18 del Karakórum (bioma-karakorum.ts), del santuario 3, con el largo de su figura en la montaña (los machos de las cabras, por su `male`)", () => {
    expect(FUERA.map((s) => s.id).sort()).toEqual([...MAMIFEROS, ...AVES].sort());
    for (const s of FUERA) {
      const x = m(s.id);
      expect(x.santuario, s.id).toBe(3);
      expect(x.plan, s.id).toBe(AVES.includes(s.id) ? "ave" : "cuadrupedo");
      expect(x.largo.valor, s.id).toBeCloseTo(s.size.z * (CABRAS.includes(s.id) ? s.male : 1), 2);
      expect(PENDIENTES.some((p) => p.id === s.id), `${s.id} sigue pendiente`).toBe(false);
    }
    for (const id of CABRAS) expect(m(`${id}-hembra`).largo.valor).toBeCloseTo(FUERA.find((s) => s.id === id)!.size.z, 2);
  });

  it("cada uno lleva al menos tres medidas reales con su cita, y lo supuesto dicho", () => {
    for (const id of [...MAMIFEROS, ...AVES]) {
      const x = m(id);
      expect(x.medidas.filter((q) => q.fuente.etiqueta === "real").length, id).toBeGreaterThanOrEqual(3);
      expect(x.medidas.some((q) => q.fuente.etiqueta === "supuesto"), id).toBe(true);
    }
  });

  it("la cara completa: ojos con párpados, boca con lengua; los mamíferos con orejas y nariz; las aves con pico", () => {
    for (const id of [...MAMIFEROS, ...AVES]) {
      const x = m(id);
      expect(n(x, "ojo"), id).toBe(2);
      expect(n(x, "parpado"), id).toBe(2);
      expect(n(x, "mandibula"), id).toBe(1);
      expect(n(x, "lengua"), id).toBe(1);
      if (MAMIFEROS.includes(id)) {
        expect(n(x, "oreja"), id).toBe(2);
        expect(n(x, "nariz"), id).toBe(1);
      } else expect(n(x, "pico"), id).toBe(1);
    }
  });

  it("de pie en calma, sobre el suelo: lo más bajo a ras (ni hundido ni en el aire)", () => {
    for (const id of [...MAMIFEROS, ...AVES.filter((a) => a !== "vencejo")]) {
      const y = suelo(bloques(m(id), "calma"));
      expect(Math.abs(y), `${id}: ${y.toFixed(3)}`).toBeLessThan(0.04);
    }
  });
});

describe("T19b: los mamíferos", () => {
  it("las cabras llevan sus cuernos por tramos, los del macho mucho mayores que los de la hembra", () => {
    for (const id of CABRAS) {
      const macho = m(id);
      const hembra = m(`${id}-hembra`);
      expect(n(macho, "cuerno"), id).toBeGreaterThanOrEqual(14);
      expect(n(hembra, "cuerno"), id).toBeGreaterThanOrEqual(6);
      expect(largoDe(macho, "cuerno"), id).toBeGreaterThan(2.4 * largoDe(hembra, "cuerno"));
      expect(n(macho, "adorno") > 0 && macho.esqueleto.some((h) => h.id.startsWith("pezuna-mano")), id).toBe(true);
    }
  });

  it("cada cabra con los suyos: el íbice en cimitarra hacia atrás, el markhor en sacacorchos, el bharal hacia los lados", () => {
    const punta = (id: string): { base: number[]; punta: number[] } => {
      const x = m(id);
      const bs = bloques(x, "calma");
      const cs = x.esqueleto.filter((h) => h.rol === "cuerno" && h.lado > 0);
      return { base: [...de(bs, cs[0]!.id).centro], punta: [...de(bs, cs[cs.length - 1]!.id).centro] };
    };
    const ib = punta("ibice");
    expect(ib.punta[2]!).toBeLessThan(ib.base[2]! - 0.15); // la punta muy por detrás de la base
    const bh = punta("bharal");
    expect(bh.punta[0]! - bh.base[0]!).toBeGreaterThan(0.12); // hacia fuera
    // El markhor se tuerce: la torsión de sus tramos pasa de media vuelta, y sube más que se abre.
    const mk = m("markhor").esqueleto.filter((h) => h.rol === "cuerno" && h.lado > 0);
    expect(mk.slice(1).reduce((s, h) => s + Math.abs(h.reposo[1]), 0)).toBeGreaterThan(Math.PI);
    const mp = punta("markhor");
    expect(mp.punta[1]! - mp.base[1]!).toBeGreaterThan(0.35);
  });

  it("las colas reales: la del leopardo y la de la ardilla casi como el cuerpo; la de la marmota del 37–55 %; la del zorro, más de medio cuerpo", () => {
    const cola = (id: string): number => m(id).esqueleto.filter((h) => h.rol === "cola").reduce((s, h) => s + h.tam[2], 0);
    expect(cola("leopardo")).toBeGreaterThan(0.75);
    expect(cola("ardilla")).toBeGreaterThan(0.85);
    expect(cola("marmota")).toBeGreaterThanOrEqual(0.37);
    expect(cola("marmota")).toBeLessThanOrEqual(0.55);
    expect(cola("zorro")).toBeGreaterThan(0.5);
    expect(cola("pika")).toBeLessThan(0.05);
  });

  it("la marmota se yergue en alerta sobre las patas de atrás, con los pies en el suelo", () => {
    const x = m("marmota");
    const al = bloques(x, "alerta");
    const ca = bloques(x, "calma");
    expect(de(al, "craneo").centro[1]).toBeGreaterThan(1.8 * de(ca, "craneo").centro[1]);
    expect(Math.abs(suelo(al))).toBeLessThan(0.03);
  });

  it("la ardilla voladora abre el patagio al planear: horizontal y ancho; en tierra lo lleva plegado al costado", () => {
    const x = m("ardilla");
    expect(n(x, "patagio")).toBe(2);
    const pl = bloques(x, "planear");
    const ca = bloques(x, "calma");
    const ancho = (bs: BloqueMundo[]): number => extension([de(bs, "patagio-izq"), de(bs, "patagio-der")], 0);
    const alto = (bs: BloqueMundo[]): number => extension([de(bs, "patagio-der")], 1);
    expect(ancho(pl)).toBeGreaterThan(ancho(ca) + 0.15);
    expect(alto(pl)).toBeLessThan(0.05);
    expect(alto(ca)).toBeGreaterThan(0.15);
  });

  it("corren: al galope las patas de un par a destiempo; a brincos las traseras juntas", () => {
    for (const id of MAMIFEROS) expect(m(id).movimiento.gestos, id).toContain("correr");
    for (const id of CABRAS) expect(m(id).movimiento.gestos, id).toContain("trepar");
    const x = (id: string, hueso: string, t: number): number => pose(m(id), "correr", t).giro[hueso]?.[0] ?? 0;
    const t = 0.13;
    expect(Math.abs(x("pika", "femur-v-izq", t) - x("pika", "femur-v-der", t))).toBeLessThan(0.15);
    const dif = [0.05, 0.13, 0.2, 0.31].map((s) => Math.abs(x("leopardo", "femur-v-izq", s) - x("leopardo", "femur-v-der", s)));
    expect(Math.max(...dif)).toBeGreaterThan(0.2);
  });
});

describe("T19b: las aves", () => {
  it("diez primarias en cada mano, doce rectrices y los dedos por huesos (cuatro en cada pie)", () => {
    for (const id of AVES) {
      const x = m(id);
      expect(x.esqueleto.filter((h) => h.id.startsWith("primaria-") && h.padre === "mano-der").length, id).toBe(10);
      expect(x.esqueleto.filter((h) => h.id.startsWith("rectriz-")).length, id).toBe(12);
      expect(x.esqueleto.filter((h) => h.rol === "dedo" && h.lado > 0).length, id).toBe(4);
      expect(x.esqueleto.some((h) => h.id === "primarias-der" || h.id === "timoneras" || h.id === "dedos-der"), id).toBe(false);
    }
    expect(m("ansar").esqueleto.some((h) => h.id === "membrana-der")).toBe(true);
  });

  it("con las alas abiertas al planear, la envergadura real (±20 %)", () => {
    for (const id of AVES) {
      const x = m(id);
      const env = extension(bloques(x, "planear"), 0) * x.largo.valor;
      expect(env / ENVERGADURA[id]!, `${id}: ${env.toFixed(2)} m frente a ${ENVERGADURA[id]} m`).toBeGreaterThan(0.8);
      expect(env / ENVERGADURA[id]!, `${id}: ${env.toFixed(2)} m frente a ${ENVERGADURA[id]} m`).toBeLessThan(1.2);
    }
  });

  it("las primarias se abren al volar y se pliegan al posarse; la cola se abre en abanico al planear", () => {
    for (const id of AVES) {
      const x = m(id);
      const abierta = pose(x, "planear", 0.5).giro["primaria-10-der"]?.[1] ?? 0;
      expect(Math.abs(abierta), id).toBeGreaterThan(0.1);
      expect(pose(x, "calma", 0.5).giro["primaria-10-der"], id).toBeUndefined();
      const cola = (g: GestoId): number => extension(["rectriz-6-izq", "rectriz-6-der"].map((r) => de(bloques(x, g), r)), 0);
      expect(cola("planear"), id).toBeGreaterThan(cola("calma") * 1.5);
    }
  });

  it("sus gestos: planean las grandes, el cernícalo se cierne, el treparriscos trepa, la perdiz corre; el vencejo no anda", () => {
    for (const id of ["quebrantahuesos", "buitre", "aguila", "perdiz", "vencejo"]) expect(m(id).movimiento.gestos, id).toContain("planear");
    expect(m("cernicalo").movimiento.gestos).toContain("cernirse");
    expect(m("treparriscos").movimiento.gestos).toContain("trepar");
    expect(m("perdiz").movimiento.gestos).toContain("correr");
    expect(m("vencejo").movimiento.gestos).not.toContain("andar");
    // Al cernirse el cuerpo va inclinado y la cabeza más alta que la cola.
    const c = bloques(m("cernicalo"), "cernirse");
    expect(de(c, "craneo").centro[1]).toBeGreaterThan(de(c, "rectriz-1-der").centro[1] + 0.2);
    // El treparriscos trepa erguido contra la roca.
    const tr = bloques(m("treparriscos"), "trepar");
    expect(de(tr, "craneo").centro[1]).toBeGreaterThan(de(tr, "pelvis").centro[1] + 0.2);
  });

  it("en la galería: todas las del santuario 3 entre las morfologías", () => {
    const ids = new Set(MORFOLOGIAS.map((x) => x.id));
    for (const id of [...MAMIFEROS, ...AVES, ...CABRAS.map((c) => `${c}-hembra`)]) expect(ids.has(id), id).toBe(true);
  });
});
