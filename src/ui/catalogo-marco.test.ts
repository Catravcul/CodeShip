import { describe, expect, it, vi } from "vitest";
vi.mock("./catalogo-marco.css", () => ({}));
vi.mock("./marco.css", () => ({}));
import { MORFOLOGIAS } from "@modules/fauna/data/morfologia";
import { ESPECIES_CATALOGO } from "@modules/fauna/data/morfologia/catalogo";
import { PERSONAS_CATALOGO } from "../adapters/three/personas-animaciones";
import { CATALOGO_EDIFICIOS } from "../adapters/three/catalogo-edificios";
import { CATALOGO_GUARDIANES } from "../guardianes-catalogo";
import { MODELOS } from "./catalogo-marco";

describe("los catálogos 3D", () => {
  it("dicen cuántos modelos tiene cada uno de verdad", () => {
    expect(MODELOS).toEqual({ animales: ESPECIES_CATALOGO.length, personas: PERSONAS_CATALOGO.length, guardianes: CATALOGO_GUARDIANES.length, edificios: CATALOGO_EDIFICIOS.length });
    expect(ESPECIES_CATALOGO.length).toBeGreaterThan(MORFOLOGIAS.length);
  });
});
