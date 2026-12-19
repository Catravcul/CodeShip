import { describe, expect, it } from "vitest";
import { ANIMALES_S1_MAS } from "./santuario1-mas";
import { PENDIENTES, morfologia } from "./index";
import { pose } from "./gestos";
import { bloquesMundo, marcos } from "./insecto-humano";
import type { GestoId, Hueso, Morfologia, Rol, V3 } from "./tipos";

/** T19a: los ocho del santuario 1 que faltaban (santuario1-mas.ts), con los planes nuevos de vertebrado.ts. */
const M = (id: string): Morfologia => morfologia(id)!;
const n = (m: Morfologia, rol: Rol): number => m.esqueleto.filter((h) => h.rol === rol).length;
const mundo = (m: Morfologia, g?: GestoId, t = 0.4) => {
  const p = g ? pose(m, g, t) : { giro: {}, escala: {}, cuerpo: { y: 0, pitch: 0, roll: 0 } };
  const mk = marcos(m.esqueleto, p.giro, p.cuerpo);
  return { mk, bloques: bloquesMundo(m.esqueleto, mk, p.escala) };
};
const bajo = (m: Morfologia, g?: GestoId, t?: number): number => Math.min(...mundo(m, g, t).bloques.flatMap((b) => b.esquinas.map((e) => e[1])));
const centro = (m: Morfologia, id: string, g?: GestoId, t?: number): V3 => mundo(m, g, t).bloques.find((b) => b.id === id)!.centro;
const IDS = ["morsa", "lobo-artico", "zorro-artico", "liebre-artica", "reno", "buey-almizclero", "pinguino", "pinguino-emperador"];

describe("los ocho que faltaban del santuario 1", () => {
  it("están hechos y ya no están pendientes", () => {
    // T38: y el malamute (el adulto de `cachorro-malamute`, del piso de cría).
    expect(ANIMALES_S1_MAS.map((m) => m.id).sort()).toEqual([...IDS, "malamute"].sort());
    for (const id of IDS) {
      expect(morfologia(id), id).toBeDefined();
      expect(PENDIENTES.some((p) => p.id === id), id).toBe(false);
    }
  });

  it("de pie en el suelo: lo más bajo, a ras (sin hundirse ni flotar)", () => {
    for (const m of ANIMALES_S1_MAS) {
      expect(bajo(m), m.id).toBeGreaterThan(-0.012);
      expect(bajo(m), m.id).toBeLessThan(0.02);
    }
  });

  it("simétricos: cada hueso de un lado tiene su reflejo, del mismo tamaño y en el sitio reflejado", () => {
    for (const m of ANIMALES_S1_MAS) {
      const by = new Map(m.esqueleto.map((h) => [h.id, h]));
      for (const h of m.esqueleto.filter((x) => x.lado === 1)) {
        const o = by.get(h.id.replace(/-der(?=-|$)/g, "-izq")) as Hueso;
        expect(o, `${m.id}: ${h.id}`).toBeDefined();
        expect(o.tam, `${m.id}: ${h.id}`).toEqual(h.tam);
        expect(o.en[0], `${m.id}: ${h.id}`).toBeCloseTo(-h.en[0], 9);
        expect(o.en[1], `${m.id}: ${h.id}`).toBeCloseTo(h.en[1], 9);
        expect(o.reposo[1], `${m.id}: ${h.id}`).toBeCloseTo(-h.reposo[1], 9);
      }
      // En pie y en calma, el cuerpo queda en el plano medio (x = 0).
      const xs = mundo(m, "calma", 0.3).bloques.filter((b) => b.vol > 0);
      const v = xs.reduce((s, b) => s + b.vol, 0);
      expect(Math.abs(xs.reduce((s, b) => s + b.centro[0] * b.vol, 0) / v), m.id).toBeLessThan(0.01);
    }
  });

  it("cara completa: ojos con brillo y párpado, mandíbula o pico, y su nariz u orejas si las tiene", () => {
    for (const m of ANIMALES_S1_MAS) {
      expect(n(m, "ojo"), m.id).toBe(2);
      expect(n(m, "pupila"), m.id).toBe(2);
      expect(n(m, "parpado"), m.id).toBe(2);
      expect(n(m, "lengua"), m.id).toBe(1);
    }
    for (const id of ["lobo-artico", "zorro-artico", "liebre-artica", "reno", "buey-almizclero"]) expect(n(M(id), "oreja"), id).toBe(2);
    // La morsa no tiene orejas externas.
    expect(n(M("morsa"), "oreja")).toBe(0);
    for (const id of ["morsa", "lobo-artico", "reno"]) expect(n(M(id), "nariz"), id).toBeGreaterThan(0);
    for (const id of ["pinguino", "pinguino-emperador"]) expect(n(M(id), "pico"), id).toBe(1);
  });

  it("los ungulados pisan sobre pezuñas: dos dedos y dos espolones en cada pata, la caña casi vertical", () => {
    for (const id of ["reno", "buey-almizclero"]) {
      const m = M(id);
      expect(n(m, "pezuna"), id).toBe(8);
      expect(m.esqueleto.filter((h) => h.id.startsWith("espolon")).length, id).toBe(8);
      // Las pezuñas son lo que toca el suelo.
      const { bloques } = mundo(m);
      const min = Math.min(...bloques.flatMap((b) => b.esquinas.map((e) => e[1])));
      const tocan = bloques.filter((b) => b.esquinas.some((e) => e[1] < min + 0.003)).map((b) => b.id);
      expect(tocan.every((t) => t.startsWith("pezuna")), `${id}: ${tocan}`).toBe(true);
    }
  });

  it("cuernos y colmillos: la cornamenta ramificada del reno, los cuernos curvos del buey, los colmillos de la morsa hacia abajo", () => {
    const reno = M("reno");
    expect(n(reno, "cuerno"), "reno").toBeGreaterThanOrEqual(16);
    // La cornamenta sube por encima de la cabeza.
    const cabeza = centro(reno, "craneo");
    expect(centro(reno, "asta-2-der")[1]).toBeGreaterThan(cabeza[1] + 0.15);
    const buey = M("buey-almizclero");
    expect(buey.esqueleto.some((h) => h.id === "bosa")).toBe(true);
    expect(n(buey, "cuerno"), "buey").toBeGreaterThanOrEqual(9);
    // El cuerno baja junto a la cara y la punta vuelve a subir.
    expect(centro(buey, "cuerno-1-der")[1]).toBeLessThan(centro(buey, "craneo")[1]);
    expect(centro(buey, "cuerno-punta-der")[1]).toBeGreaterThan(centro(buey, "cuerno-1-der")[1]);
    const morsa = M("morsa");
    expect(n(morsa, "colmillo")).toBe(2);
    expect(centro(morsa, "colmillo-der")[1]).toBeLessThan(centro(morsa, "craneo")[1] - 0.06);
    expect(morsa.esqueleto.filter((h) => h.id.startsWith("vibrisa")).length).toBeGreaterThanOrEqual(30);
    // Los cuernos no se mueven: no tienen rango.
    for (const m of [reno, buey, morsa]) expect(m.esqueleto.filter((h) => (h.rol === "cuerno" || h.rol === "colmillo") && h.rango).length, m.id).toBe(0);
  });

  it("la morsa gira las aletas traseras bajo el cuerpo para andar a cuatro patas", () => {
    const m = M("morsa");
    const pelvis = centro(m, "pelvis")[2];
    expect(centro(m, "pie-der")[2], "en reposo, atrás").toBeLessThan(pelvis);
    for (const t of [0.2, 0.7, 1.3]) expect(centro(m, "pie-der", "andar", t)[2], `andando, t=${t}`).toBeGreaterThan(pelvis);
    expect(m.movimiento.estilo?.andar).toBe("cuatro-aletas");
  });

  it("la liebre: patas traseras largas, salta (sube y baja) y se yergue sobre las traseras al alertarse", () => {
    const m = M("liebre-artica");
    const largo = (ids: string[]): number => ids.reduce((s, id) => s + m.esqueleto.find((h) => h.id === id)!.tam[1], 0);
    expect(largo(["femur-v-der", "tibia-v-der", "pie-der"])).toBeGreaterThan(1.8 * largo(["humero-der", "radio-cubito-der", "mano-der"]));
    const alturas = [0.05, 0.1, 0.15, 0.25, 0.35].map((t) => pose(m, "andar", t).cuerpo.y);
    expect(Math.max(...alturas)).toBeGreaterThan(0.08);
    expect(Math.min(...alturas)).toBeLessThan(0.02);
    expect(centro(m, "craneo", "alerta")[1]).toBeGreaterThan(centro(m, "craneo")[1] + 0.12);
    expect(bajo(m, "alerta"), "erguida, no se hunde").toBeGreaterThan(-0.06);
  });

  it("el buey almizclero baja los cuernos en alerta; el faldón casi llega al suelo", () => {
    const m = M("buey-almizclero");
    expect(centro(m, "craneo", "alerta")[1]).toBeLessThan(centro(m, "craneo", "calma")[1] - 0.05);
    const falda = mundo(m).bloques.filter((b) => b.id.startsWith("falda"));
    const min = Math.min(...falda.flatMap((b) => b.esquinas.map((e) => e[1])));
    expect(min).toBeGreaterThan(0.01);
    expect(min).toBeLessThan(0.1);
  });

  it("los pingüinos, erguidos: la cabeza sobre el cuerpo, aletas que cuelgan y que reman al nadar tendidos", () => {
    for (const id of ["pinguino", "pinguino-emperador"]) {
      const m = M(id);
      expect(centro(m, "craneo")[1], id).toBeGreaterThan(0.8);
      expect(centro(m, "pelvis")[1], id).toBeLessThan(0.3);
      // La mano de la aleta cuelga por debajo del hombro.
      expect(centro(m, "mano-der")[1], id).toBeLessThan(centro(m, "escapula-der")[1] - 0.15);
      // Al nadar, tendido (cabeza delante) y la aleta bate arriba y abajo.
      expect(pose(m, "nadar", 0.3).cuerpo.pitch, id).toBeGreaterThan(1.2);
      const ys = [0, 0.1, 0.2, 0.3, 0.4].map((t) => centro(m, "mano-der", "nadar", t)[1]);
      expect(Math.max(...ys) - Math.min(...ys), id).toBeGreaterThan(0.1);
      // Andando se bambolea de lado a lado.
      const rolls = [0.05, 0.2, 0.3, 0.45, 0.6].map((t) => pose(m, "andar", t).cuerpo.roll);
      expect(Math.max(...rolls) - Math.min(...rolls), id).toBeGreaterThan(0.1);
      expect(m.movimiento.gestos, id).not.toContain("volar");
    }
  });

  it("cada uno cita al menos tres medidas reales y su largo real", () => {
    for (const m of ANIMALES_S1_MAS) {
      // El malamute: el estándar da su alzada, no su largo (supuesto, de la alzada; sus medidas reales, abajo).
      if (m.id !== "malamute") expect(m.largo.fuente.etiqueta, m.id).toBe("real");
      expect(m.medidas.filter((x) => x.fuente.etiqueta === "real").length, m.id).toBeGreaterThanOrEqual(3);
    }
  });
});
