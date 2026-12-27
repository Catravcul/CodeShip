// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { JEFES } from "@modules/jefes/data/jefes";
import { modeloDePersona } from "./persona-modelo";
import { CUERPO_EL, CUERPO_ELLA, CUERPO_NUBES_EL, CUERPO_NUBES_ELLA } from "./wendigo";

describe("los modelos de los jefes finales", () => {
  // Sin su glb, un espíritu no sale y nadie avisa (espiritus.ts sigue con los demás).
  it.each([...new Set(JEFES.flatMap((j) => [...j.espiritus.humana, ...j.espiritus.liberada]))])("el espíritu %s tiene su modelo", (id) => {
    expect(existsSync(`public/modelos/espiritus/${id}.glb`)).toBe(true);
  });

  // Sin el modelo de una de sus formas, el jefe se queda en la figura de cubos o no se libera nunca.
  it.each(JEFES.flatMap((j) => (j.figuras ? [j.figuras.humana, ...(j.figuras.liberada ? [j.figuras.liberada] : [])] : [])))("«%s» tiene su modelo de persona", (nombre) => {
    const id = modeloDePersona(nombre);
    expect(id).toBeDefined();
    expect(existsSync(`public/modelos/personas/${id}.glb`)).toBe(true);
  });

  // The Wendigos' freed forms are beasts on their own bones: without its pieces, one stays as the code draws it (he) or is never freed (she).
  it.each([CUERPO_EL, CUERPO_ELLA, CUERPO_NUBES_EL, CUERPO_NUBES_ELLA])("la bestia $modelo tiene sus piezas", (c) => {
    expect(existsSync(`public/modelos/${c.modelo}.glb`)).toBe(true);
  });
});
