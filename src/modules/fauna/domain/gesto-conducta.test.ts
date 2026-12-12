import { describe, expect, it } from "vitest";
import { accionDeConducta, gestoDeConducta } from "./gesto-conducta";

describe("el gesto de la figura sale de lo que hace el animal (T9b, docs/design/morfologia.md §En las escenas)", () => {
  it("en el aire vuela, haga lo que haga; en el agua nada al moverse, y quieta come, vigila o flota en calma", () => {
    expect(gestoDeConducta({ vuela: true, mueve: true, haciendo: "pastar" })).toBe("volar");
    expect(gestoDeConducta({ vuela: true, mueve: false })).toBe("volar");
    expect(gestoDeConducta({ nada: true, mueve: true, haciendo: "huir" })).toBe("nadar");
    expect(gestoDeConducta({ nada: true, mueve: false, haciendo: "devorar" })).toBe("comer");
    expect(gestoDeConducta({ nada: true, mueve: false, haciendo: "descansar" })).toBe("calma");
  });
  it("come cuando liba, pasta, come o devora; si da pasos mientras pasta, anda", () => {
    for (const h of ["libar", "comer", "pastar", "devorar", "pacer"]) expect(gestoDeConducta({ mueve: false, haciendo: h })).toBe("comer");
    expect(gestoDeConducta({ mueve: true, haciendo: "pastar" })).toBe("andar");
  });
  it("alerta cuando vigila, acecha, rivaliza o corteja, o tras huir", () => {
    for (const h of ["vigilar", "acecho", "rivalizar", "cortejar", "huir"]) expect(gestoDeConducta({ mueve: false, haciendo: h })).toBe("alerta");
  });
  it("anda cuando va a algún sitio; en calma cuando descansa, se posa o se acicala", () => {
    expect(gestoDeConducta({ mueve: true, haciendo: "pastar" })).toBe("andar");
    expect(gestoDeConducta({ mueve: true })).toBe("andar");
    for (const h of ["descansar", "posado", "acicalarse", "quieto", undefined]) expect(gestoDeConducta({ mueve: false, haciendo: h })).toBe("calma");
  });
  it("T19b: se cierne en el sitio, planea en las térmicas y al patrullar (o si su vuelo es planear), corre al huir o cazar y trepa por la roca", () => {
    expect(gestoDeConducta({ vuela: true, mueve: true, haciendo: "cernerse" })).toBe("cernirse");
    for (const h of ["termica", "patrulla", "planear"]) expect(gestoDeConducta({ vuela: true, mueve: true, haciendo: h })).toBe("planear");
    expect(gestoDeConducta({ vuela: true, mueve: true, planea: true })).toBe("planear");
    expect(gestoDeConducta({ vuela: true, mueve: true, haciendo: "bandada" })).toBe("volar");
    for (const h of ["huir", "cazar", "correr"]) expect(gestoDeConducta({ mueve: true, haciendo: h })).toBe("correr");
    expect(gestoDeConducta({ mueve: true, haciendo: "trepar" })).toBe("trepar");
    // Parado en la pared sigue agarrado a ella (el treparriscos entre saltito y saltito).
    expect(gestoDeConducta({ mueve: false, haciendo: "trepar" })).toBe("trepar");
    // En el agua no corre: nada.
    expect(gestoDeConducta({ nada: true, mueve: true, haciendo: "huir" })).toBe("nadar");
  });
});

describe("T28: las acciones de la galería en escena (D6, D10)", () => {
  const OSA = { defender: "amenaza", descansar: "dormir" } as const;
  it("si su especie tiene una conducta de la galería para lo que hace, hace su acción (la osa que defiende, amenaza)", () => {
    expect(accionDeConducta({ mueve: false, haciendo: "defender", acciones: OSA })).toBe("amenaza");
    expect(accionDeConducta({ mueve: false, haciendo: "descansar", acciones: OSA })).toBe("dormir");
    // Going there it walks (runs, if it hurries); once there, its action.
    expect(accionDeConducta({ mueve: true, haciendo: "defender", acciones: OSA })).toBe("correr");
    // Without one, the gesture as before.
    expect(accionDeConducta({ mueve: false, haciendo: "defender" })).toBe("alerta");
    expect(accionDeConducta({ mueve: false, haciendo: "pacer", acciones: OSA })).toBe("comer");
  });
  it("salta fuera del agua cuando salta (aunque se mueva), y come arriba su comida favorita", () => {
    expect(accionDeConducta({ nada: true, mueve: true, haciendo: "saltar" })).toBe("saltar");
    expect(accionDeConducta({ mueve: false, haciendo: "comer-favorita" })).toBe("comer");
    // Swimming up a trunk it swims; flying to a tree it flies.
    expect(accionDeConducta({ nada: true, mueve: true, haciendo: "subir" })).toBe("nadar");
    expect(accionDeConducta({ vuela: true, mueve: true, haciendo: "viajar" })).toBe("volar");
  });
  it("la cría que se refugia corre hacia su madre", () => {
    expect(accionDeConducta({ mueve: true, haciendo: "refugiarse" })).toBe("correr");
  });
});
