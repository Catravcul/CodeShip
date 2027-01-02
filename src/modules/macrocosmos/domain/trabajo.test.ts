import { describe, expect, it } from "vitest";
import { EDIFICIOS, rinde } from "../data/ejercito";
import { ATENCION, PARA_SIN_NADIE, PASO_MAXIMO, TRABAJO, conPuestos } from "../data/trabajo";
import { ingreso, type Bando } from "./ejercito";
import { atencionDe, atendido, automatico, pesoTrabajo, puestosDe, rendimiento } from "./trabajo";

describe("el trabajo dentro de los edificios (Berón 2026-12-30 17:05)", () => {
  it("trabajan dentro los edificios que producen un recurso; un comandante colosal no es un puesto de trabajo", () => {
    for (const e of EDIFICIOS) expect(conPuestos(e.id), e.id).toBe(!!e.produce && !e.nucleo);
    expect(conPuestos("invernadero")).toBe(true);
    expect(conPuestos("campos")).toBe(true);
    expect(conPuestos("taller")).toBe(true);
    expect(conPuestos("residencias")).toBe(false);
    expect(conPuestos("comandante-fuego")).toBe(false);
  });

  it("cada paso tiene sus puestos, más en cada ampliación; en el último no hay ninguno: todo está automatizado", () => {
    expect(puestosDe("invernadero", 1)).toBe(TRABAJO.puestos[0]);
    expect(puestosDe("invernadero", 2)).toBe(TRABAJO.puestos[1]);
    expect(TRABAJO.puestos[1]).toBeGreaterThan(TRABAJO.puestos[0]);
    expect(TRABAJO.puestos).toHaveLength(PASO_MAXIMO - 1);
    expect(automatico(PASO_MAXIMO)).toBe(true);
    expect(puestosDe("invernadero", PASO_MAXIMO)).toBe(0);
  });

  it("los demás edificios tienen un puesto, el de quien lo atiende, hasta que funcionan solos (Berón 2026-12-31 14:03)", () => {
    for (const e of EDIFICIOS) {
      expect(puestosDe(e.id, 1), e.id).toBe(conPuestos(e.id) ? TRABAJO.puestos[0] : TRABAJO.encargados);
      expect(puestosDe(e.id, PASO_MAXIMO), e.id).toBe(0);
    }
    expect(TRABAJO.encargados).toBe(1);
    expect(puestosDe("principal", 2)).toBe(1);
    expect(puestosDe("comandante", 1)).toBe(1);
    expect(puestosDe("no-existe", 1)).toBe(0);
    // Attended: someone inside, or grown to run by itself.
    expect(atendido(1, 0)).toBe(false);
    expect(atendido(1, 1)).toBe(true);
    expect(atendido(2, 0)).toBe(false);
    expect(atendido(PASO_MAXIMO, 0)).toBe(true);
    // What whoever attends each one does: every building has something to attend. Its classes do not stop with nobody.
    expect(PARA_SIN_NADIE).toEqual(["investiga", "llama gente", "recibe los vuelos"]);
    for (const e of EDIFICIOS) expect(atencionDe(e.id).length, e.id).toBeGreaterThan(0);
    expect(atencionDe("principal")).toEqual(ATENCION.filter((x) => x !== "recibe los vuelos"));
    expect(atencionDe("terminal")).toEqual(["recibe los vuelos"]);
    expect(atencionDe("gimnasio")).toEqual(["investiga", "da clases"]);
    expect(atencionDe("comandante")).toContain("llama gente");
    expect(atencionDe("residencias")).not.toContain("llama gente");
  });

  it("sin nadie dentro no produce; con todos los puestos llenos da lo de su paso; quien sobra no cuenta", () => {
    expect(rendimiento("invernadero", 1, [])).toBe(0);
    expect(rendimiento("invernadero", 1, [1])).toBeCloseTo(0.5);
    expect(rendimiento("invernadero", 1, [1, 1])).toBe(1);
    expect(rendimiento("invernadero", 1, [1, 1, 1])).toBe(1);
    expect(rendimiento("invernadero", 2, [1, 1])).toBeCloseTo(2 / 3);
    expect(rendimiento("invernadero", 2, [1, 1, 1])).toBe(1);
  });

  it("la producción crece con el nivel de quien trabaja", () => {
    expect(pesoTrabajo(1)).toBe(1);
    expect(pesoTrabajo(3)).toBeGreaterThan(pesoTrabajo(2));
    expect(rendimiento("taller", 1, [2, 1])).toBeGreaterThan(rendimiento("taller", 1, [1, 1]));
    expect(rendimiento("taller", 1, [4])).toBeCloseTo(pesoTrabajo(4) / 2);
  });

  it("en el último paso rinde como con todos los puestos llenos, sin gente; y donde nadie trabaja, siempre todo", () => {
    expect(rendimiento("invernadero", PASO_MAXIMO, [])).toBe(1);
    expect(rendimiento("residencias", 1, [])).toBe(1);
    expect(rendimiento("comandante-fuego", 1, [])).toBe(1);
  });

  it("el ingreso de un bando sale de lo que rinde cada edificio con su gente", () => {
    const base: Bando = { recursos: { biomasa: 0, materiaTecnica: 0, energia: 0, alimentos: 0, conocimiento: 0 }, grado: 1, edificios: ["principal", "invernadero", "taller"], tropas: {} };
    const lleno = ingreso(base);
    // (No word about work: as it was, every building at its full.)
    expect(lleno.energia).toBeGreaterThan(0);
    expect(ingreso({ ...base, trabajo: [1, 0, 0] })).toMatchObject({ energia: 0, materiaTecnica: 0 });
    const medio = ingreso({ ...base, trabajo: [1, 0.5, 1] });
    expect(medio.energia).toBeCloseTo(lleno.energia / 2);
    expect(medio.materiaTecnica).toBeCloseTo(lleno.materiaTecnica);
    // Grown to its last step and automated: what that step gives, with nobody.
    const grande = ingreso({ ...base, pasos: [1, PASO_MAXIMO, 1], trabajo: [1, rendimiento("invernadero", PASO_MAXIMO, []), 0] });
    expect(grande.energia).toBeCloseTo(lleno.energia * rinde(PASO_MAXIMO));
  });
});
