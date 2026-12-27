import { describe, expect, it } from "vitest";
import { ASANAS, ASANA_SEQUENCES } from "@modules/body/data/asanas";
import { EXERCISE_MOTIONS } from "@modules/body/data/exercise-motions";
import { POSTURAS } from "@modules/combate/data/posturas";
import { MOTIONS } from "@modules/sanctuary-one/data/animaciones";
import { UNIFORMES } from "@modules/sanctuary-one/domain/ropa";
import { JEFES } from "@modules/jefes/data/jefes";
import { STAFF } from "@modules/sanctuary-one/data/site";
import { figuraWendigo } from "../../guardianes-catalogo";
import { CubeFigure, POSES } from "./interior/figure";
import { PERSONAS_MODELADAS, modeloDePersona } from "./persona-modelo";
import { ANIMACIONES, PERSONAS_CATALOGO, ROPAS } from "./personas-animaciones";

/** El catálogo de humanos no deja fuera nada del juego: personas, modelos, animaciones y uniformes. */
describe("catálogo de humanos", () => {
  it("tiene a Doménica y a todo el personal del santuario 1", () => {
    const nombres = PERSONAS_CATALOGO.map((p) => p.nombre);
    expect(nombres[0]).toBe("Doménica");
    for (const n of STAFF) expect(nombres).toContain(n);
  });

  it("enseña cada modelo de Blender en alguien, aquí o en el catálogo de los Wendigos", () => {
    const wendigos = JEFES.flatMap((j) => (["humana", "liberada"] as const).map((f) => figuraWendigo(j, f))).map((n) => n && modeloDePersona(n));
    const con = new Set([...PERSONAS_CATALOGO.map((p) => p.modelo), ...wendigos].filter(Boolean));
    for (const id of PERSONAS_MODELADAS) expect(con, id).toContain(id);
  });

  it("tiene cada animación del juego", () => {
    const ids = new Set(ANIMACIONES.map((a) => a.id));
    expect(ANIMACIONES.length).toBe(ids.size);
    for (const k of Object.keys(POSES)) if (k !== "stand") expect(ids).toContain(`pose:${k}`);
    for (const a of ASANAS) expect(ids).toContain(`asana:${a.id}`);
    for (const m of EXERCISE_MOTIONS) expect(ids).toContain(`ejercicio:${m.id}`);
    for (const k of Object.keys(MOTIONS)) expect(ids).toContain(`mov:${k}`);
    for (const k of Object.keys(POSTURAS)) expect(ids).toContain(`combate:${k}`);
    for (const s of ASANA_SEQUENCES) expect(ids).toContain(`conducta:yoga:${s.id}`);
    for (const k of ["andar", "correr", "saltar", "nadar", "volar"]) expect(ids).toContain(k);
  });

  it("viste cada uniforme con el traje de su sitio de trabajo", () => {
    for (const u of UNIFORMES) expect(ROPAS.find((r) => r.id === u)?.outfit?.uniforme, u).toBe(u);
  });

  it("mueve la figura en cada animación sin romperla", () => {
    const f = new CubeFigure();
    for (const a of ANIMACIONES) {
      f.pose("stand");
      a.empezar?.(f);
      for (let i = 0; i < 20; i++) {
        const t = i * 0.37;
        a.paso?.(f, t);
        f.update(1 / 30, a.k ?? 3);
        const l = a.lugar?.(t);
        if (l) for (const v of [l.x, l.y, l.z, l.rumbo]) expect(Number.isFinite(v), a.id).toBe(true);
      }
      f.root.updateMatrixWorld(true);
      const e = f.root.matrixWorld.elements;
      expect(e.every(Number.isFinite), a.id).toBe(true);
    }
  });
});
