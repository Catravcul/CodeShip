import { afterEach, describe, expect, it } from "vitest";
import type { PersonajeGuardado } from "../domain/guardados";
import { conNombre, fijarJugadora, nombreJugadora } from "./jugadora";

const con = (nombre: string) => fijarJugadora({ id: "p", nombre } as PersonajeGuardado);

describe("the name of whom is played", () => {
  afterEach(() => fijarJugadora(undefined));

  it("leaves the texts as written when Doménica is played", () => {
    expect(nombreJugadora()).toBe("Doménica");
    expect(conNombre("¡Doménica! Ven.")).toBe("¡Doménica! Ven.");
  });
  it("puts the character's name everywhere it says Doménica", () => {
    con("Bruno");
    expect(conNombre("Doménica: hola, Doménica.")).toBe("Bruno: hola, Bruno.");
    expect(conNombre("on('domenica-cerca')")).toBe("on('domenica-cerca')");
  });
  it("takes the name literally, and naming twice changes nothing", () => {
    con("$& y $1");
    expect(conNombre("Doménica")).toBe("$& y $1");
    con("Doménica II");
    expect(conNombre(conNombre("Hola, Doménica"))).toBe("Hola, Doménica");
  });
  it("speaks to anybody: the phrases in the feminine are said another way, only to an own character", () => {
    expect(conNombre("Querida Doménica:")).toBe("Querida Doménica:");
    con("Bruno");
    expect(conNombre("Querida Doménica:")).toBe("Hola, Bruno:");
    expect(conNombre("Bienvenida al grupo, Doménica.")).toBe("Te damos la bienvenida al grupo, Bruno.");
    expect(conNombre("Ya estás acoplada a la ISS")).toBe("Ya tienes hecho el acople con la ISS");
    con("Doménica II");
    expect(conNombre("Eres Doménica, una ofanim.")).toBe("Eres Doménica, del pueblo ofanim.");
  });
});
