import { describe, expect, it } from "vitest";
import { edificio } from "../data/ejercito";
import { SANTUARIOS_GUERRA, TIERRAS_ANTERIORES, casaJefe, colosalesDe, comandanteDe, esDeAgua, jefesDe, mismosMinis, origenDe, rindeColosal, santuarioGuerra, traeClave } from "../data/santuarios-guerra";
import { Partida } from "./partida";
import { Rival } from "./rival";

const TODOS = [...SANTUARIOS_GUERRA, ...TIERRAS_ANTERIORES].map((s) => s.escenario);
const guerra = (santuarios: readonly string[], tierra?: string, ia = false) =>
  new Partida({ bandos: santuarios.map((s) => ({ nombre: s, santuario: s, ...(tierra ? { tierra } : {}), ia })), conJefes: true });

/** Berón 2026-12-30: «se pueden enfrentar dos santuarios de tierra en un mapa de agua o en uno de aire… el santuario se adapta y pasa a tener el colosal que corresponda al mapa, también los mini». */
describe("el mapa de la guerra, elegido aparte de los santuarios", () => {
  it("sin elegirlo, cada bando lucha en su tierra, como siempre", () => {
    for (const b of guerra(["sabana", "fondo"]).bandos) expect(b.tierra).toBe(b.santuario);
  });
  it.each(TODOS)("en %s, todos tienen sus colosales, sus puntos clave, sus animales y su medio", (mapa) => {
    const p = guerra(["sabana", "polo-dragon", "oasis"], mapa);
    for (const b of p.bandos) {
      const colosales = p.edificios.filter((e) => e.bando === b.id && edificio(e.tipo)!.nucleo).map((e) => e.tipo);
      expect(colosales).toEqual(colosalesDe(mapa));
      for (const c of colosales) expect(origenDe(b, c)).toBe(mapa);
      expect(origenDe(b, "principal")).toBe(b.santuario);
      expect(p.comoBando(b).solar).toEqual(rindeColosal(mapa));
    }
    // One land, one medium: no barrier; and the middle is of that land too.
    expect(p.terreno.barrera).toBe(false);
    for (const q of p.terreno.puntos) {
      expect(p.santuarioClave(q.x, q.z)).toBe(mapa);
      expect(p.traeEn(q.x, q.z)).toEqual(traeClave(mapa));
    }
    const suyas = new Set(santuarioGuerra(mapa)!.habitats.flatMap((h) => h.fauna.map((f) => f.especie)));
    for (const a of p.fauna.animales) if (!a.grande) expect(suyas).toContain(a.especie);
  });
  it.each(TODOS)("en %s, la burbuja la lleva el edificio ajeno al medio, ya desde su base; el colosal, que es del mapa, nunca", (mapa) => {
    const p = guerra(["sabana", "fondo"], mapa);
    for (const e of p.edificios) {
      const s = p.bandos[e.bando]!.santuario;
      const ajeno = !edificio(e.tipo)!.nucleo && esDeAgua(santuarioGuerra(s)!) !== esDeAgua(santuarioGuerra(mapa)!);
      expect(p.burbuja(e), `${s}: ${e.tipo}`).toBe(ajeno ? (s === "fondo" ? "agua" : "aire") : undefined);
    }
  });
  it("los minis de un edificio cambian solo si los del mapa son otros", () => {
    expect(mismosMinis("sabana", "karakorum")).toBe(true);
    for (const s of ["polo-dragon", "fondo", "oasis", "reino"]) expect(mismosMinis("sabana", s), s).toBe(false);
    for (const s of TODOS) expect(mismosMinis(s, s)).toBe(true);
    expect(comandanteDe("fondo").mini).toBe("abismo-mini");
  });
  it("los jefes que nacen de un colosal nacen del que haya: con dos, cada uno del suyo; con uno, los dos de él", () => {
    expect([0, 1].map((j) => casaJefe({ santuario: "oasis", tierra: "oasis" }, j))).toEqual(["comandante", "comandante-fuego"]);
    expect([0, 1].map((j) => casaJefe({ santuario: "oasis", tierra: "sabana" }, j))).toEqual(["comandante", "comandante"]);
    expect(casaJefe({ santuario: "sabana", tierra: "oasis" }, 0)).toBeUndefined();
    // …and each building's sheet says so (`jefesDe`), whoever's map it is.
    const cuantos = (santuario: string, tierra: string) => ["principal", "comandante", "comandante-fuego"].map((t) => jefesDe({ santuario, tierra }, t).length);
    expect(cuantos("oasis", "oasis")).toEqual([0, 1, 1]);
    expect(cuantos("oasis", "sabana")).toEqual([0, 2, 0]);
    expect(cuantos("sabana", "oasis")).toEqual([2, 0, 0]);
  });
  it("la máquina juega en un mapa ajeno: levanta y recluta", () => {
    const p = guerra(["sabana", "reino"], "fondo", true);
    const antes = p.edificios.length;
    const rivales = p.bandos.map((b) => new Rival(p, b, 0));
    for (let t = 0; t < 180; t += 0.5) {
      p.avanza(0.5);
      for (const r of rivales) r.piensa();
    }
    for (const b of p.bandos) expect(p.edificios.filter((e) => e.bando === b.id).length).toBeGreaterThan(antes / 2);
  });
});
