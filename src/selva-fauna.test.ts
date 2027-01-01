import { describe, expect, it } from "vitest";
import { FaunaSelva } from "./selva-fauna";
import { SECCIONES, seccionDe, ventana } from "@modules/selva/domain/secciones";
import { FAUNA_SELVA } from "@modules/selva/data/mamiraua";
import { animalesSelva } from "@modules/selva/data/cuantos";
import { aguaEn, alturaSuelo } from "@modules/selva/domain/varzea";

/** Berón 2026-12-17: «he visto a un delfín rosa fuera del agua en la orilla realizando una animación de comer». */
describe("la fauna de la selva se queda en su medio", () => {
  const delAgua = new Set(FAUNA_SELVA.filter((f) => f.medio === "agua").map((f) => f.id));
  for (const s of SECCIONES)
    it(`${s.id}: los del río nunca salen a la orilla`, () => {
      const f = new FaunaSelva({ say: () => undefined });
      f.poner(s, ventana(s), { x: s.x, z: s.z });
      const fallos: string[] = [];
      for (let i = 0; i < 300; i++) {
        f.frame(0.1, { x: 9999, y: 0, z: 9999, nada: false, volando: false }, false);
        if (i % 10) continue;
        for (const a of f.seres()) if (delAgua.has(a.especie) && (aguaEn(a.x, a.z) === undefined || alturaSuelo(a.x, a.z) > -1)) fallos.push(`${a.especie} en tierra (${a.x.toFixed(0)}, ${a.z.toFixed(0)}) t=${(i * 0.1).toFixed(0)} s`);
      }
      f.dispose();
      expect(fallos.slice(0, 5), fallos.slice(0, 5).join("\n")).toEqual([]);
    });
});

/** Berón 2027-01-01: «no vi el botón para el mapa de fauna». */
describe("la ventana Fauna de la selva", () => {
  const f = new FaunaSelva({ say: () => undefined });
  const lago = SECCIONES.find((s) => s.id === "lago")!;
  f.poner(lago, ventana(lago), { x: lago.x, z: lago.z });

  it("están todos los animales de las seis secciones, cada uno una vez, y cada especie con su hogar entero", () => {
    const l = f.lista();
    expect(new Set(l.map((a) => a.id)).size).toBe(animalesSelva());
    expect(f.hogares().map((h) => h.especie)).toEqual(FAUNA_SELVA.map((e) => e.id));
    for (const h of f.hogares()) for (const t of [h.nombre, h.desc, h.padre, h.manada.porque, h.seguridad, h.fuente]) expect(t, h.especie).not.toBe("");
  });

  for (const s of SECCIONES)
    it(`${s.id}: al ir allí desde la ventana, cada animal está donde la ventana dice, en su sección`, () => {
      const antes = f.lista().filter((a) => a.id.split(":")[1] === s.id);
      const g = new FaunaSelva({ say: () => undefined });
      g.poner(s, ventana(s));
      for (const a of s === lago ? [] : antes) expect(g.uno(a.id), a.id).toMatchObject({ x: a.x, z: a.z });
      for (const sp of s.fauna) {
        const p = g.uno(`${sp}:${s.id}:0`)!;
        // (The first of a group is a few metres from its middle, which is in the section.)
        expect(Math.min(...[0, 12, 24].flatMap((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (seccionDe(p.x + r * Math.cos(i * 0.785), p.z + r * Math.sin(i * 0.785)) === s ? 0 : 1)))), sp).toBe(0);
      }
      g.dispose();
    });
});
