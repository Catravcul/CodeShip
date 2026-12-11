import { describe, expect, it } from "vitest";
import { COLOR, humanoEnForma } from "./humano-en-forma";
import { apoyo, bloquesMundo, marcos, suelo } from "./insecto-humano";
import { gestoDeForma, poseDeForma } from "./gesto-forma";
import { pose } from "./gestos";
import { MORFOLOGIAS, morfologia } from "./index";
import type { RasgosPersona } from "./rasgos-forma";
import type { Hueso, Morfologia } from "./tipos";

const DOMENICA: RasgosPersona = { id: "domenica", pelo: 0x9f86d6, piel: 0xf0c4a4, ojos: 0x5a3420, labios: 0xc46e72, ropa: 0x4f9f3c, pantalon: 0x2c3c58, zapatos: 0x3a3a42, peloLargo: true };
const KUSHAL: RasgosPersona = { id: "kushal", pelo: 0x141414, piel: 0xc8936a, ojos: 0x2a1a10, ropa: 0x1f2a44, pantalon: 0x3d6b3a, zapatos: 0x9a9a9a, peloLargo: false, barba: true, gorro: 0xc0392b, gafas: 0x2a2a2a };
const M = (id: string): Morfologia => morfologia(id)!;
const hijos = (m: Morfologia, padre: string): Hueso[] => m.esqueleto.filter((h) => h.padre === padre);
const deColor = (m: Morfologia, c: string): Hueso[] => m.esqueleto.filter((h) => h.color === c);
const cabezaDe = (m: Morfologia): Hueso => m.esqueleto.find((h) => (h.rol === "cabeza" || h.rol === "craneo") && h.color === COLOR.piel)!;

describe("T85 (D109): un humano transformado sigue siendo humano: su cara, su pelo, su piel, su ropa y sus dedos", () => {
  it("en forma de insecto conserva la cabeza humana (cara y pelo) y tiene 6 extremidades: 4 manos con dedos y 2 pies calzados", () => {
    const m = humanoEnForma(M("abeja"), DOMENICA);
    expect(m.plan).toBe("insecto");
    const cab = cabezaDe(m);
    expect(cab.color).toBe(COLOR.piel);
    const cara = m.esqueleto.filter((h) => h.padre === cab.id);
    expect(cara.filter((h) => h.color === COLOR.pelo).length).toBeGreaterThanOrEqual(3);
    expect(cara.filter((h) => h.color === COLOR.iris).length).toBe(2);
    expect(cara.filter((h) => h.color === COLOR.blancoOjo).length).toBe(2);
    expect(cara.filter((h) => h.color === COLOR.labios).length).toBe(1);
    expect(cara.some((h) => h.id.endsWith("nariz-humana"))).toBe(true);
    // Lo de la cara del insecto se va: ni ojos compuestos, ni mandíbulas, ni probóscide.
    for (const r of ["ojo-compuesto", "ocelo", "mandibula-insecto", "proboscide", "palpo"]) expect(m.esqueleto.some((h) => h.rol === r), r).toBe(false);
    // Seis extremidades (sus patas, con su piel y su ropa): los pares 1 y 2 acaban en mano con cinco dedos; el 3.º, en pie calzado.
    expect(m.esqueleto.filter((h) => h.rol === "coxa").length).toBe(6);
    for (const par of [0, 1]) for (const l of ["izq", "der"]) {
      const mano = `pata-${par}-${l}-tarso`;
      expect(m.esqueleto.find((h) => h.id === mano)!.color, mano).toBe(COLOR.piel);
      expect(hijos(m, mano).filter((h) => h.rol === "dedo").length, mano).toBe(5);
      expect(m.esqueleto.find((h) => h.id === `pata-${par}-${l}-femur`)!.color).toBe(COLOR.mangas);
    }
    for (const l of ["izq", "der"]) {
      expect(m.esqueleto.find((h) => h.id === `pata-2-${l}-tarso`)!.color).toBe(COLOR.zapatos);
      expect(m.esqueleto.find((h) => h.id === `pata-2-${l}-femur`)!.color).toBe(COLOR.piernas);
    }
    // El tórax con su camiseta y el abdomen con su pantalón; sus alas, las de la especie (lo que gana).
    expect(m.esqueleto.find((h) => h.id === "mesotorax")!.color).toBe(COLOR.ropa);
    expect(m.esqueleto.find((h) => h.id === "abdomen-2")!.color).toBe(COLOR.cadera);
    expect(m.esqueleto.filter((h) => h.rol === "ala-anterior" || h.rol === "ala-posterior").length).toBe(4);
    expect(m.paleta[COLOR.piel]).toBe(DOMENICA.piel);
    expect(m.paleta[COLOR.pelo]).toBe(DOMENICA.pelo);
    expect(m.paleta[COLOR.ropa]).toBe(DOMENICA.ropa);
    expect(m.paleta[COLOR.cadera]).toBe(DOMENICA.pantalon);
    expect(m.paleta.alas).toBe(M("abeja").paleta.alas);
  });

  it("la cara mira al frente y está erguida, sea cual sea la postura de la especie", () => {
    for (const id of ["abeja", "libelula", "lobo-artico", "aguila", "ballena", "anaconda", "pulpo"]) {
      const m = humanoEnForma(M(id), DOMENICA);
      const r = marcos(m.esqueleto).get(cabezaDe(m).id)!.r;
      const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      for (let k = 0; k < 9; k++) expect(Math.abs(r[k]! - I[k]!), `${id} ${k}`).toBeLessThan(1e-6);
    }
  });

  it("en forma de cuadrúpedo pone las manos en el suelo, con los dedos apoyados; los pies, calzados", () => {
    for (const id of ["lobo-artico", "oso-polar", "cerdo", "macaco"]) {
      const m = humanoEnForma(M(id), DOMENICA);
      for (const l of ["izq", "der"]) {
        expect(hijos(m, `mano-${l}`).filter((h) => h.rol === "dedo").length, id).toBe(5);
        expect(m.esqueleto.find((h) => h.id === `pie-${l}`)!.color, id).toBe(COLOR.zapatos);
      }
      const bs = bloquesMundo(m.esqueleto, marcos(m.esqueleto));
      expect(Math.abs(suelo(bs)), id).toBeLessThan(1e-6);
      const ap = apoyo(bs, 0.01).ids;
      for (const l of ["izq", "der"]) expect(ap.some((x) => x.startsWith(`mano-${l}-dedo`)), `${id} ${l}: ${ap.join(",")}`).toBe(true);
    }
  });

  it("cada persona con lo suyo: pelo corto sin melena, barba, gafas y gorro", () => {
    const d = humanoEnForma(M("abeja"), DOMENICA);
    const k = humanoEnForma(M("abeja"), KUSHAL);
    expect(d.esqueleto.some((h) => h.id.endsWith("pelo-melena"))).toBe(true);
    expect(k.esqueleto.some((h) => h.id.endsWith("pelo-melena"))).toBe(false);
    expect(k.esqueleto.some((h) => h.id.endsWith("barba-humana"))).toBe(true);
    expect(deColor(k, COLOR.gafas).length).toBeGreaterThanOrEqual(2);
    expect(k.paleta[COLOR.gorro]).toBe(KUSHAL.gorro);
    expect(d.id).toBe("abeja+domenica");
    expect(humanoEnForma(M("abeja"), DOMENICA)).toBe(d);
  });

  it("todas las formas del Cambio de forma: cabeza humana con cara y pelo, manos con dedos donde hay manos, gestos sin romperse y dentro del presupuesto", () => {
    // Las especies que son forma (magia/data/formas.ts `SIN_FORMA`: sin larvas, pupas, ninfas ni hembras repetidas).
    for (const base of MORFOLOGIAS.filter((x) => x.plan !== "insecto-fase" && !x.id.endsWith("-hembra"))) {
      const f = base;
      const m = humanoEnForma(base, DOMENICA);
      expect(m.plan, f.id).toBe(base.plan);
      const cab = cabezaDe(m);
      expect(cab, f.id).toBeTruthy();
      expect(hijos(m, cab.id).some((h) => h.color === COLOR.iris), f.id).toBe(true);
      expect(hijos(m, cab.id).some((h) => h.color === COLOR.pelo), f.id).toBe(true);
      const manos = m.esqueleto.filter((h) => h.rol === "mano" || (h.rol === "tarso" && (h.indice ?? 2) < 2));
      for (const h of manos) expect(hijos(m, h.id).filter((x) => x.rol === "dedo").length, `${f.id} ${h.id}`).toBe(5);
      // ~5 000–7 500 triángulos por persona (personajes.md §Rendimiento): 12 por bloque.
      expect(m.esqueleto.length * 12, f.id).toBeLessThanOrEqual(7500);
      for (const g of m.movimiento.gestos)
        for (const t of [0, 0.37]) {
          const p = pose(m, g, t);
          for (const [id, d] of Object.entries(p.giro)) for (const x of d) expect(Number.isFinite(x), `${f.id} ${g} ${id}`).toBe(true);
          expect(Number.isFinite(p.cuerpo.y), `${f.id} ${g}`).toBe(true);
        }
      for (const h of m.esqueleto) {
        expect(h.padre === null || m.esqueleto.some((x) => x.id === h.padre), `${f.id} ${h.id}`).toBe(true);
        expect(m.paleta[h.color], `${f.id} ${h.id} ${h.color}`).toBeTypeOf("number");
      }
    }
  });

  it("D101 sigue: con «Volar» las aladas vuelan con sus alas (las patas recogidas), y la forma humana no cambia el gesto", () => {
    for (const id of ["abeja", "libelula", "mariposa", "hormiga", "fragata", "lobo-artico"]) {
      const base = M(id);
      const m = humanoEnForma(base, DOMENICA);
      const s = { en: "aire" as const, vuela: true, anda: true };
      expect(gestoDeForma(m, s), id).toBe(gestoDeForma(base, s));
      expect(gestoDeForma(m, { en: "agua", vuela: true, anda: true }), id).toBe(gestoDeForma(base, { en: "agua", vuela: true, anda: true }));
    }
    const lib = humanoEnForma(M("libelula"), DOMENICA);
    const v = poseDeForma(lib, "volar", 0.2);
    expect(v.giro["pata-0-der-coxa"]![1]).toBeGreaterThan(0.3);
    expect(Math.abs(v.giro["ala-anterior-der"]![2] - v.giro["ala-posterior-der"]![2])).toBeGreaterThan(0.1);
  });
});
