import { describe, expect, it } from "vitest";
import { ESPECIES_FORMA, RASGOS_ESPECIE, RASGOS_HUMANOS, insectoConColoresDe, insectoConRasgosHumanos, insectoEnFormaHumana, rasgosConservados, type RasgosPersona } from "./rasgos-forma";
import { morfologia } from "./index";

const DOMENICA: RasgosPersona = { id: "domenica", pelo: 0x9f86d6, piel: 0xf0c4a4, ojos: 0x5a3420, labios: 0xc46e72, ropa: 0x4f9f3c, peloLargo: true };
const roles = (m: { esqueleto: readonly { rol: string }[] }) => new Set(m.esqueleto.map((h) => h.rol));
const ids = (m: { esqueleto: readonly { id: string }[] }) => new Set(m.esqueleto.map((h) => h.id));

describe("T54 (D49): cada forma conserva rasgos de quien la toma", () => {
  it("se pueden tomar los 17 insectos de la nave (los de los maestros), cada uno con lo que mejor se lee de su especie", () => {
    expect(ESPECIES_FORMA.length).toBe(17);
    for (const e of ESPECIES_FORMA) {
      expect(morfologia(e)?.plan, e).toBe("insecto");
      expect(RASGOS_ESPECIE[e], e).toBeTruthy();
    }
  });

  it("una humana en forma de insecto conserva su pelo, su cara y su ropa; lo demás es de la especie", () => {
    for (const e of ESPECIES_FORMA) {
      const m = insectoConRasgosHumanos(e, DOMENICA);
      const base = morfologia(e)!;
      const hs = ids(m);
      for (const id of ["pelo-casquete", "pelo-melena", "ojo-humano-blanco-izq", "ojo-humano-iris-der", "labios", "pelo-sien-der"]) expect(hs.has(id), `${e}: ${id}`).toBe(true);
      expect(m.paleta.pelo).toBe(DOMENICA.pelo);
      expect(m.paleta.cabeza).toBe(DOMENICA.piel);
      expect(m.paleta.torax).toBe(DOMENICA.ropa);
      // Sigue siendo su insecto: sus antenas, sus ojos compuestos, su abdomen de su color y sus patas.
      expect(roles(m).has("antena") && roles(m).has("ojo-compuesto"), e).toBe(true);
      expect(m.paleta.abdomen).toBe(base.paleta.abdomen);
      expect(m.esqueleto.filter((h) => h.rol === "tarso").length).toBe(6);
      expect(m.plan).toBe("insecto");
      // Los adornos cuelgan de la cabeza (se mueven con ella).
      expect(m.esqueleto.find((h) => h.id === "pelo-casquete")!.padre).toBe("cabeza");
    }
  });

  it("con el pelo corto, sin melena; y se calcula una vez por especie y persona", () => {
    const corto = insectoConRasgosHumanos("abeja", { ...DOMENICA, id: "kushal", peloLargo: false });
    expect(ids(corto).has("pelo-melena")).toBe(false);
    expect(insectoConRasgosHumanos("abeja", DOMENICA)).toBe(insectoConRasgosHumanos("abeja", DOMENICA));
  });

  it("un insecto en forma humana es su insecto-humano: sus antenas, ojos compuestos, alas a la espalda y la paleta de su especie", () => {
    for (const e of ESPECIES_FORMA) {
      const m = insectoEnFormaHumana(e);
      const base = morfologia(e)!;
      expect(m.plan).toBe("insecto-humano");
      expect(m.paleta).toEqual(base.paleta);
      expect(roles(m).has("antena") && roles(m).has("ojo-compuesto"), e).toBe(true);
      const alas = base.esqueleto.filter((h) => /^ala|elitro/.test(h.rol)).length;
      expect(m.esqueleto.filter((h) => /^ala|elitro/.test(h.rol)).length, e).toBe(alas);
    }
  });

  it("un insecto en forma de otro lleva los colores de su cutícula sobre el cuerpo del otro", () => {
    const m = insectoConColoresDe("mantis", "mariquita");
    const mantis = morfologia("mantis")!;
    expect(m.esqueleto.length).toBe(mantis.esqueleto.length);
    expect(m.paleta.torax).toBe(morfologia("mariquita")!.paleta.torax);
    expect(m.paleta.tegminas).toBe(morfologia("mariquita")!.paleta.torax);
  });

  it("lo dice: qué conserva cada uno", () => {
    expect(rasgosConservados({ clase: "humana" }, { clase: "insecto" })).toContain(RASGOS_HUMANOS[0]);
    expect(rasgosConservados({ clase: "insecto", especie: "mariquita" }, { clase: "humana" })).toMatch(/siete puntos/);
    expect(rasgosConservados({ clase: "humana" }, { clase: "humana" })).toBe("");
  });
});
