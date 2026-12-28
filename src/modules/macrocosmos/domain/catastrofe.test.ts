// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BASE_CATASTROFE, CAMBIO, CATASTROFES, FORMA, extravioDe } from "../data/catastrofe";
import { PROTECCIONES_SANTUARIOS } from "@modules/protecciones/data/protecciones";
import { SOLO_GUERRA } from "@modules/levels/data/escenarios";
import { MAPA } from "../data/mapa";
import { PARTIDA } from "../data/partida";
import { SANTUARIOS_GUERRA } from "../data/santuarios-guerra";
import { cambiaForma, cambiando, enSuBase, formaMejor, llegaDesdeBase, pasaTiempo, puedeCambiar, rumboPerdido, vuelaForma, type Cambiante } from "./catastrofe";

describe("el guardián catástrofe natural y su cambio de forma", () => {
  it("el gigante quita más a quien golpea; la catástrofe cubre más área y quita menos a cada uno", () => {
    expect(FORMA.gigante.fuerza).toBeGreaterThan(1);
    expect(FORMA.catastrofe.fuerza).toBeLessThan(1);
    expect(FORMA.catastrofe.radioM).toBeGreaterThan(FORMA.gigante.radioM * 2);
  });
  it("cambia, tarda, y no vuelve a cambiar hasta recargarse", () => {
    const u: Cambiante = { forma: "gigante" };
    expect(vuelaForma(u)).toBe(false);
    expect(cambiaForma(u)).toBe(true);
    expect(u.forma).toBe("catastrofe");
    expect(vuelaForma(u)).toBe(true);
    expect(cambiando(u)).toBe(true);
    expect(cambiaForma(u)).toBe(false);
    pasaTiempo(u, CAMBIO.duraS);
    expect(cambiando(u)).toBe(false);
    expect(puedeCambiar(u)).toBe(false);
    pasaTiempo(u, CAMBIO.recargaS);
    expect(cambiaForma(u)).toBe(true);
    expect(u.forma).toBe("gigante");
  });
  it("nadie más tiene el hechizo", () => {
    expect(cambiaForma({})).toBe(false);
    expect(vuelaForma({})).toBe(false);
  });
  it("contra uno, o muchos apiñados, conviene el gigante; contra muchos repartidos, y para viajar, la catástrofe", () => {
    expect(formaMejor(1, 1)).toBe("gigante");
    expect(formaMejor(5, 5)).toBe("gigante");
    expect(formaMejor(1, 5)).toBe("catastrofe");
    // Near, but where a giant could not get to them.
    expect(formaMejor(0, 2)).toBe("catastrofe");
    expect(formaMejor(0, 0)).toBe("catastrofe");
  });
  it("cada santuario tiene la suya, con su modelo hecho, y las guerras usan esa", () => {
    expect(new Set(CATASTROFES.map((c) => c.modelo)).size).toBe(CATASTROFES.length);
    for (const c of CATASTROFES) expect(existsSync(`public/modelos/guerra/${c.modelo}.glb.gz`), c.modelo).toBe(true);
    for (const s of SANTUARIOS_GUERRA) expect(s.catastrofe, s.escenario).toMatchObject({ nombre: CATASTROFES.find((c) => c.escenario === s.escenario)?.nombre, modelo: CATASTROFES.find((c) => c.escenario === s.escenario)?.modelo });
  });
  it("cada una es también la que limita el mapa de su mundo abierto, ya hecha", () => {
    for (const c of CATASTROFES) {
      const p = PROTECCIONES_SANTUARIOS.find((x) => x.id === c.limite);
      // One whose open world is still being made has it only as a proposal.
      if (SOLO_GUERRA.some((s) => s.id === c.escenario)) {
        expect(p?.estado, c.escenario).toBe("propuesta");
        continue;
      }
      expect(p?.estado, c.escenario).toBe("hecha");
      expect(!!(p!.limite ?? p!.barrera ?? p!.circulos), c.escenario).toBe(true);
    }
  });
  it("su base es la tierra de los suyos, y de ahí no pasa", () => {
    expect(BASE_CATASTROFE.radioM).toBe(PARTIDA.casaM);
    expect(BASE_CATASTROFE.radioM).toBeLessThan(MAPA.claroBaseM);
    const c = { x: 100, z: -50 };
    expect(enSuBase(c, 110, -50)).toEqual({ x: 110, z: -50 });
    expect(enSuBase(c, 500, -50)).toEqual({ x: 100 + BASE_CATASTROFE.radioM, z: -50 });
    expect(llegaDesdeBase("catastrofe", c, 100 + BASE_CATASTROFE.radioM + 9, -50)).toBe(true);
    expect(llegaDesdeBase("catastrofe", c, 100 + BASE_CATASTROFE.radioM + 30, -50)).toBe(false);
  });
  it("en la niebla se da la vuelta entera donde se está, y un rato se acierta", () => {
    const e = extravioDe("selva")!;
    expect(extravioDe("sabana")).toBeUndefined();
    expect(rumboPerdido(e, 1, 0)).toBe(0);
    let [x, z] = [0, 0];
    for (let t = e.claroS; t < e.vueltaS; t += 0.01) (x += Math.sin(rumboPerdido(e, t, 0)) * 0.01), (z += Math.cos(rumboPerdido(e, t, 0)) * 0.01);
    expect(Math.hypot(x, z)).toBeLessThan(0.05);
  });
});
