// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { prendaDe } from "@modules/sanctuary-one/domain/ropa";
import { EDIFICIOS } from "../data/ejercito";
import { HUMANOS_HEROE } from "../data/heroes";
import { CUIDA_ANIMALES, PASOS, ROPA_EDIFICIO, TAREAS } from "../data/jornada-guerra";
import { ROLES } from "../data/roles";
import { SANTUARIOS_GUERRA } from "../data/santuarios-guerra";
import { ROPAS_GUERRA, uniformeDeFaena, type EnFaena, type Quehacer } from "./jornada-guerra";
import { Partida, enCampo } from "./partida";

const quieto = { tipo: "quieto" } as const;
const haciendo = (bloque: Quehacer["bloque"], paso: Quehacer["paso"], mas: Partial<Quehacer> = {}): Quehacer => ({ bloque, paso, sigue: [], destino: { x: 0, z: 0 }, cercaM: 1, queda: 1, lleva: 0, ahi: false, ...mas });
const ropa = (u: Partial<EnFaena>, edificio?: string) => uniformeDeFaena({ profesion: "medico", orden: quieto, ...u }, () => edificio);

describe("cada uno lleva el uniforme de lo que hace (Berón 2027-01-02)", () => {
  it("el de su rol, con sus tareas, sin nada que hacer, mandado a un sitio o en un duelo", () => {
    expect(ROLES.map((profesion) => ropa({ profesion }))).toEqual(["entrenamiento", "informatica", "guardias", "medico", "huerto"]);
    expect(ropa({ quehacer: haciendo("tareas", TAREAS.medico[0]!) })).toBe("medico");
    expect(ropa({ quehacer: haciendo("estudio", PASOS.estudio[0]!) })).toBe("medico");
    expect(ropa({ orden: { tipo: "ir" } })).toBe("medico");
    expect(ropa({ orden: { tipo: "obrar", edificio: 1 }, rival: 3 })).toBe("medico");
  });
  it("en la obra, el de obra; en su puesto o de camino a él, el del edificio; con los animales, el de sus cuidadores", () => {
    expect(ropa({ orden: { tipo: "obrar", edificio: 1 } })).toBe("obra");
    expect(ropa({ acarreo: "vuelta" })).toBe("obra");
    expect(ropa({ orden: { tipo: "trabajar", edificio: 1 } }, "campos")).toBe("cocina");
    expect(ropa({ trabaja: 1 }, "taller")).toBe("mecanico");
    expect(ropa({ orden: { tipo: "alimentar" } })).toBe("guardias");
    for (const paso of CUIDA_ANIMALES) expect(ropa({ profesion: "guerrero", quehacer: haciendo("tareas", paso) })).toBe("guardias");
  });
  it("en su tiempo libre, ninguno: su ropa", () => {
    for (const b of ["comida", "libre", "casa"] as const) expect(ropa({ quehacer: haciendo(b, PASOS[b][0]!) })).toBeUndefined();
  });
  it("todo edificio tiene su uniforme, y en una partida de verdad se ven varios a la vez", () => {
    for (const e of EDIFICIOS) expect(ROPA_EDIFICIO[e.id], e.id).toBeDefined();
    const p = new Partida({ bandos: [0, 1].map((i) => ({ nombre: `B${i}`, santuario: "sabana", ia: false })), conJefes: true });
    const vistos = new Set<string>();
    for (let t = 0; t < 90; t++) {
      p.avanza(1);
      for (const u of p.unidades) if (enCampo(u) && u.clase === 1) vistos.add(uniformeDeFaena(u, (e) => p.blanco(e)?.e?.tipo) ?? "suya");
    }
    expect(vistos.size).toBeGreaterThan(3);
  });
  it("cada uniforme tiene sus cuerpos ligeros, cada santuario sus caras, y cada humano el suyo puesto (tools/guerra/gente.mjs y heroes.mjs ropas)", () => {
    const hay = (id: string) => existsSync(`public/modelos/guerra/${id}.glb.gz`);
    const faltan = [
      ...[...ROPAS_GUERRA, "buceo"].flatMap((r) => ["mujer", "hombre"].map((b) => `gente-${r}-${b}`)),
      ...SANTUARIOS_GUERRA.map((s) => `gente-caras-${s.escenario}`),
      ...HUMANOS_HEROE.flatMap((h) => ROPAS_GUERRA.map((r) => `heroe-${h.id}-${r}`)),
    ].filter((id) => !hay(id));
    expect(faltan).toEqual([]);
    for (const r of ROPAS_GUERRA) expect(prendaDe(r), r).toBeDefined();
  });
});
