import { describe, expect, it } from "vitest";
import { vivo } from "./machine-panel";

/** A button as the card draws it: what it does, whether it is in the page, whether it is greyed. */
const boton = (act: string, isConnected = true, disabled = false) => ({ dataset: { act } as DOMStringMap, isConnected, disabled }) as unknown as HTMLButtonElement;
const tarjeta = (...bs: HTMLButtonElement[]) => ({ querySelectorAll: () => bs }) as unknown as HTMLElement;

describe("el botón de la elección de reto (PX-47)", () => {
  it("si sigue en la página es el mismo", () => {
    const b = boton("sim:acople");
    expect(vivo(tarjeta(), b)).toBe(b);
  });
  it("si la tarjeta se volvió a dibujar, toca el nuevo que hace lo mismo", () => {
    const nuevo = boton("sim:acople");
    expect(vivo(tarjeta(boton("reto"), nuevo), boton("sim:acople", false))).toBe(nuevo);
  });
  it("no toca uno que ahora está en gris, ni otro distinto", () => {
    expect(vivo(tarjeta(boton("reto", true, true)), boton("reto", false))).toBeUndefined();
    expect(vivo(tarjeta(boton("reto")), boton("sim:acople", false))).toBeUndefined();
  });
});
