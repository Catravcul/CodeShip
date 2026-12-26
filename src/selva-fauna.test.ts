import { describe, expect, it } from "vitest";
import { FaunaSelva } from "./selva-fauna";
import { SECCIONES, ventana } from "@modules/selva/domain/secciones";
import { FAUNA_SELVA } from "@modules/selva/data/mamiraua";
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
