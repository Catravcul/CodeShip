import { describe, expect, it } from "vitest";
import { CompuertaHost, CORRER_X, type CompuertaEscenaHost, type EscenaCompuerta, type ModuloEscena, type PadPort } from "./compuerta-host";
import type { PadSetup } from "./ui/game-pad";
import type { PadKey } from "./ui/action-pad";
import { Marchas } from "@modules/aerial-sanctuary/domain/gears";
import type { DestinoCompuerta } from "@modules/aerial-sanctuary/data/compuertas";

/**
 * T119 (D157; Berón 2026-12-14: «he entrado en la planta nuclear por el mapa primero y luego he salido y entrado por la
 * compuerta y parece que he perdido todos los botones solo dejando los joysticks… se puso en 3ra persona y creo que
 * desapareció la opción de cambio de vista»). Whatever the way in (the Mapa's «Ir», with a `destino`, or the gate itself)
 * and however many times, each scene behind a gate has the whole pad and the view she had.
 */

/** The pad's buttons for a setup, as ui/game-pad.ts `buttons` names them. */
function botones(s: PadSetup): string[] {
  const out = (s.moves ?? []).map((m) => m.letter as string);
  if (s.zoom) out.push("up", "down");
  if (s.plus) out.push("+");
  if (s.areas) out.push("-");
  if (s.view) out.push("capture");
  if (s.home) out.push("home");
  return out.sort();
}
/** Misiones/Guía (+), Mapa (−), Vista (capture), Ajustes (home), zoom, the gears L/R. */
const COMUNES = ["+", "-", "L", "R", "capture", "down", "home", "up"];

function montar(naveMando?: () => PadSetup) {
  let tercera = false;
  let owner: unknown;
  let setup: PadSetup | undefined;
  const pad: PadPort = {
    use: (_r, who, s) => {
      owner = who;
      setup = s;
    },
    release: (who) => {
      if (owner === who) (owner = undefined), (setup = undefined);
    },
  };
  const vistas: boolean[] = [];
  const cambios: (EscenaCompuerta | undefined)[] = [];
  const escena = (moves: string[]): (() => Promise<ModuloEscena>) => async () => ({
    crearEscena(host: CompuertaEscenaHost): EscenaCompuerta {
      const e: EscenaCompuerta = {
        scene: {} as EscenaCompuerta["scene"],
        frame: () => void vistas.push(host.terceraPersona()),
        dispose: () => undefined,
      };
      host.mando(e, { medio: moves.length ? "agua" : "suelo", plus: { label: "Guía", open: () => undefined }, areas: () => undefined, moves: moves.map((letter) => ({ letter: letter as PadKey, label: letter, run: () => undefined })) });
      return e;
    },
  });
  const escenas: Partial<Record<DestinoCompuerta, () => Promise<ModuloEscena>>> = { "planta-nuclear": escena([]), "fondo-hadal": escena(["A", "X"]) };
  const tags: (string | undefined)[] = [];
  const host = new CompuertaHost({
    root: {} as HTMLElement,
    renderer: { render: () => undefined } as unknown as CompuertaEscenaHost["renderer"],
    camera: { up: { set: () => undefined } } as unknown as CompuertaEscenaHost["camera"],
    walker: { holdZoom: () => undefined, moveTag: (t: string | undefined) => void tags.push(t) } as unknown as CompuertaEscenaHost["walker"],
    openSettings: () => undefined,
    hora: () => 10,
    reto: () => undefined,
    pad,
    terceraPersona: () => tercera,
    cambiarVista: () => void (tercera = !tercera),
    marchas: new Marchas(),
    escenas,
    ...(naveMando ? { naveMando } : {}),
    changed: (e) => void cambios.push(e),
    // The ship takes its pad back (aerial-sanctuary.ts `back`).
    back: () => pad.use({} as HTMLElement, "nave", { zoom: () => undefined }),
  });
  return { host, pad: () => ({ owner, setup }), vistas, cambios, tags };
}

describe("CompuertaHost: el mando entero tras cada compuerta (T119, D157)", () => {
  it("entrando por el Mapa o por la compuerta, varias veces y en cualquier orden, la escena tiene todo el mando", async () => {
    const m = montar();
    const vias: [string, { destino?: string }][] = [
      ["compuerta-planta", { destino: "sala-control" }], // por el Mapa
      ["compuerta-planta", {}], // por la compuerta
      ["compuerta-arriba", { destino: "chimeneas" }],
      ["compuerta-planta", {}],
      ["compuerta-arriba", {}],
      ["compuerta-planta", { destino: "triga" }],
    ];
    for (const [id, o] of vias) {
      expect(await m.host.enter(id, o)).toBe(true);
      const { owner, setup } = m.pad();
      expect(owner).toBe(m.host.current);
      expect(botones(setup!)).toEqual(expect.arrayContaining(COMUNES));
      // The ship is told each time, so it puts away what covered the pad (its card, its Mapa, the trip's bar).
      expect(m.cambios.at(-1)).toBe(m.host.current);
      m.host.leave();
      expect(m.pad().owner).toBe("nave");
    }
  });

  it("la vista es la de la nave: primera persona por defecto, y Vista la cambia y se queda al salir y volver", async () => {
    const m = montar();
    await m.host.enter("compuerta-planta", { destino: "acceso" });
    m.host.frame(0.016);
    expect(m.vistas.at(-1)).toBe(false);
    m.pad().setup!.view!();
    m.host.frame(0.016);
    expect(m.vistas.at(-1)).toBe(true);
    m.host.leave();
    await m.host.enter("compuerta-planta");
    m.host.frame(0.016);
    expect(m.vistas.at(-1)).toBe(true);
    expect(botones(m.pad().setup!)).toContain("capture");
  });

  it("las marchas L/R son las de la nave: suben el ritmo y siguen al cambiar de escena", async () => {
    const m = montar();
    await m.host.enter("compuerta-planta");
    const R = m.pad().setup!.moves!.find((x) => x.letter === "R")!;
    R.run(true);
    expect(m.tags.at(-1)).toBe("correr");
    m.host.leave();
    await m.host.enter("compuerta-planta");
    expect(m.tags.at(-1)).toBe("correr");
  });

  it("al cerrar una escena abierta por otra, el mando pasa a la nueva sin quedarse suelto", async () => {
    const m = montar();
    await m.host.enter("compuerta-planta");
    const primera = m.host.current;
    await m.host.enter("compuerta-arriba");
    expect(m.pad().owner).toBe(m.host.current);
    expect(m.pad().owner).not.toBe(primera);
    expect(CORRER_X).toBeGreaterThan(4);
  });

  it("T117 (D154) en el mismo mando: los hechizos, Misiones y el Mapa de la nave en las dos escenas, sin perder lo común ni lo suyo", async () => {
    const misiones = { label: "Misiones", open: () => undefined };
    const mapa = () => undefined;
    const grimorio = {} as NonNullable<PadSetup["grimorio"]>;
    const m = montar(() => ({ grimorio, plus: misiones, areas: mapa, home: () => undefined }));
    for (const id of ["compuerta-planta", "compuerta-arriba"]) {
      await m.host.enter(id, { aNado: id === "compuerta-arriba" });
      const s = m.pad().setup!;
      expect(s.grimorio).toBe(grimorio);
      expect(s.plus).toBe(misiones);
      expect(s.areas).toBe(mapa);
      expect(botones(s)).toEqual(expect.arrayContaining(COMUNES));
      if (id === "compuerta-arriba") expect(botones(s)).toEqual(expect.arrayContaining(["A", "X"]));
      m.host.leave();
      expect(m.pad().owner).toBe("nave");
    }
  });
});
