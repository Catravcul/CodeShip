import { describe, expect, it } from "vitest";
import {
  ajustesDe,
  alternarTodas,
  claseDe,
  cuidarCuerpo,
  efectoDe,
  eleccionInicial,
  fijarPosicion,
  marcar,
  posicionDe,
  textoValor,
  todasMarcadas,
  valorEnPosicion,
  type CuerpoCuidable,
} from "./ajustes";
import { revelados, type Ser } from "./efectos";
import { escalarElemental, ELEMENTALES } from "./elementales";
import { altoDeTalla, factorDeTalla } from "./talla";
import { ECOVISION, ELEMENTAL, IMPULSO, LUZ, NUTRIR, RASTREAR, CUIDAR, TALLA } from "../data/hechizos";

const ops = (h: typeof RASTREAR, ...ids: string[]) => h.opciones!.filter((o) => ids.includes(o.id));

describe("D107: los hechizos con opciones y ranges (Berón 2026-12-11 18:19)", () => {
  it("Rastrear: un botón por especie que hay alrededor y otro para las personas; el alcance, hasta lo que le enseñaron", () => {
    const a = ajustesDe(RASTREAR, RASTREAR.opciones!, ["Pingüino", "Foca"])!;
    expect(a.opciones.map((o) => o.id)).toEqual(["personas", "animal:Foca", "animal:Pingüino"]);
    expect(a.multiple).toBe(true);
    const alcance = a.rangos.find((r) => r.id === "alcance")!;
    expect(alcance.min).toBe(10);
    expect(alcance.max).toBe(2000);
    // Solo los bigotes de la morsa (animales, 30 m): sin botón de personas y el alcance hasta 30 m.
    const morsa = ajustesDe(RASTREAR, ops(RASTREAR, "bigotes"), ["Pingüino"])!;
    expect(morsa.opciones.map((o) => o.id)).toEqual(["animal:Pingüino"]);
    expect(morsa.rangos[0]!.max).toBe(30);
    // Sin animales en la escena, un solo botón «Animales».
    expect(ajustesDe(RASTREAR, RASTREAR.opciones!, [])!.opciones.map((o) => o.id)).toEqual(["personas", "animales"]);
  });

  it("el efecto escala de verdad con el range: el radio de rastreo es el del range, y solo marca a los elegidos", () => {
    const a = ajustesDe(RASTREAR, RASTREAR.opciones!, ["Pingüino", "Foca"])!;
    let e = eleccionInicial(a);
    e = alternarTodas(a, e); // todas marcadas al empezar → ninguna
    e = marcar(a, e, "animal:Pingüino");
    e = fijarPosicion(a, e, "alcance", 0);
    const cerca = efectoDe(RASTREAR, a, e);
    e = fijarPosicion(a, e, "alcance", 1);
    const lejos = efectoDe(RASTREAR, a, e);
    expect(cerca).toMatchObject({ tipo: "revelar", radioM: 10, filtro: ["animal:Pingüino"] });
    expect(lejos).toMatchObject({ tipo: "revelar", radioM: 2000 });
    const seres: Ser[] = [
      { x: 5, y: 0, z: 0, nombre: "Pingüino", clase: "animal" },
      { x: 50, y: 0, z: 0, nombre: "Pingüino", clase: "animal" },
      { x: 3, y: 0, z: 0, nombre: "Foca", clase: "animal" },
      { x: 2, y: 0, z: 0, nombre: "Ana", clase: "persona" },
    ];
    const o = { x: 0, y: 0, z: 0 };
    if (cerca.tipo !== "revelar" || lejos.tipo !== "revelar") throw new Error();
    expect(revelados(seres, o, cerca.que, cerca.radioM, cerca.filtro).map((s) => s.x)).toEqual([5]);
    expect(revelados(seres, o, lejos.que, lejos.radioM, lejos.filtro).map((s) => s.x)).toEqual([5, 50]);
    expect(claseDe(seres[3]!)).toBe("personas");
  });

  it("«Todas» marca todas y, si ya lo están, las desmarca (toggle); una opción suelta se marca y desmarca", () => {
    const a = ajustesDe(CUIDAR, CUIDAR.opciones!, [])!;
    expect(a.opciones.map((o) => o.id)).toEqual(["calma", "compania", "forma"]);
    let e = eleccionInicial(a);
    expect(todasMarcadas(a, e)).toBe(true);
    e = alternarTodas(a, e);
    expect(e.marcadas).toEqual([]);
    e = marcar(a, e, "calma");
    expect(e.marcadas).toEqual(["calma"]);
    expect(marcar(a, e, "calma").marcadas).toEqual([]);
    e = alternarTodas(a, e);
    expect(todasMarcadas(a, e)).toBe(true);
  });

  it("la posición del range va de extremo a extremo (logarítmica en el alcance y la talla) y se redondea bonito", () => {
    const a = ajustesDe(RASTREAR, RASTREAR.opciones!, [])!;
    const r = a.rangos[0]!;
    expect(valorEnPosicion(r, 0)).toBe(10);
    expect(valorEnPosicion(r, 1)).toBe(2000);
    expect(posicionDe(r, valorEnPosicion(r, 0.5))).toBeCloseTo(0.5, 1);
    expect(valorEnPosicion(r, 0.5)).toBe(140);
    expect(textoValor(r, 2000)).toBe("2 km");
    expect(textoValor(r, 150)).toBe("150 m");
  });

  it("Impulso: correr y nadar, más deprisa cuanto más alto el range", () => {
    const a = ajustesDe(IMPULSO, IMPULSO.opciones!, [])!;
    expect(a.opciones.map((o) => o.id)).toEqual(["correr", "nadar"]);
    let e = eleccionInicial(a);
    e = fijarPosicion(a, e, "intensidad", 1);
    expect(efectoDe(IMPULSO, a, e)).toMatchObject({ tipo: "cuerpo", paso: 1.8, nado: 2 });
    e = fijarPosicion(a, e, "intensidad", 0);
    expect(efectoDe(IMPULSO, a, e)).toMatchObject({ tipo: "cuerpo", paso: 1.1, nado: 1.1 });
    e = marcar(a, e, "nadar");
    const solo = efectoDe(IMPULSO, a, e);
    expect(solo).toMatchObject({ paso: 1.1 });
    expect(solo).not.toHaveProperty("nado");
    // Solo el pato (nado ×1,8): sin correr, y su máximo es el suyo.
    const pato = ajustesDe(IMPULSO, ops(IMPULSO as typeof RASTREAR, "remo"), [])!;
    expect(pato.opciones.map((o) => o.id)).toEqual(["nadar"]);
    expect(pato.rangos[0]!.max).toBe(1.8);
  });

  it("Cuidar y Nutrir llenan cuanto dice el range", () => {
    const cuerpo = (): CuerpoCuidable & { s: number; l: number; f: number; h: number } => ({
      s: 0.8,
      l: 0.6,
      f: 0.2,
      h: 0.1,
      get stress() { return this.s; },
      get loneliness() { return this.l; },
      get fitness() { return this.f; },
      get satiety() { return this.h; },
      calm(x) { this.s = Math.max(0, this.s - x); },
      keepCompany(x) { this.l = Math.max(0, this.l - x); },
      strengthen(x) { this.f = Math.min(1, this.f + x); },
      nourish(x) { this.h = Math.min(1.2, this.h + x); },
    });
    const a = ajustesDe(CUIDAR, CUIDAR.opciones!, [])!;
    let e = fijarPosicion(a, eleccionInicial(a), "intensidad", 0);
    const poco = efectoDe(CUIDAR, a, e);
    e = fijarPosicion(a, e, "intensidad", 1);
    const mucho = efectoDe(CUIDAR, a, e);
    expect(poco).toMatchObject({ tipo: "cuidar", ques: ["calma", "compania", "forma"], cantidad: 0.1 });
    expect(mucho).toMatchObject({ cantidad: 1 });
    const c = cuerpo();
    expect(cuidarCuerpo(c, "calma", 0.3)).toEqual({ antes: 0.8, despues: 0.5 });
    expect(cuidarCuerpo(c, "compania", 0.6)).toEqual({ antes: 0.6, despues: 0 });
    expect(cuidarCuerpo(c, "forma", 0.5).despues).toBeCloseTo(0.7);
    const n = ajustesDe(NUTRIR, [], [])!;
    expect(n.opciones).toEqual([]);
    const en = fijarPosicion(n, eleccionInicial(n), "intensidad", 1);
    expect(efectoDe(NUTRIR, n, en)).toMatchObject({ tipo: "cuidar", que: "hambre", cantidad: 1 });
    expect(cuidarCuerpo(c, "hambre", 0.5).despues).toBeCloseTo(0.6);
  });

  it("Elemental: los elementos que conoce, con intensidad (el tamaño) y alcance", () => {
    const a = ajustesDe(ELEMENTAL, ops(ELEMENTAL as typeof RASTREAR, "fuego", "agua"), [])!;
    expect(a.opciones.map((o) => o.id)).toEqual(["fuego", "agua"]);
    expect(a.rangos.map((r) => r.id)).toEqual(["intensidad", "alcance"]);
    let e = fijarPosicion(a, eleccionInicial(a), "intensidad", 1);
    e = fijarPosicion(a, e, "alcance", 0);
    const ef = efectoDe(ELEMENTAL, a, e);
    expect(ef).toMatchObject({ tipo: "elemental", elementos: ["fuego", "agua"], intensidad: 2, alcanceM: 10 });
    const def = escalarElemental(ELEMENTALES.fuego, { intensidad: 2, alcanceM: 10 });
    expect(def.alcanceM).toBe(10);
    expect(def.radioM).toBeCloseTo(ELEMENTALES.fuego.radioM * 2);
    expect(def.abiertoRadioM).toBeCloseTo(ELEMENTALES.fuego.abiertoRadioM * 2);
  });

  it("Talla: un valor libre con el range (de 7 cm a 28 m); las tallas fijas mueven el range; la humana la cancela", () => {
    const a = ajustesDe(TALLA, [], [])!;
    expect(a.multiple).toBe(false);
    expect(a.opciones.map((o) => o.id)).toEqual(["humana", "insecto", "gigante", "colosal"]);
    let e = marcar(a, eleccionInicial(a), "colosal");
    expect(e.valores.alto).toBe(28);
    e = fijarPosicion(a, e, "alto", 0.5);
    // Al mover el range, ya no es la talla fija.
    expect(e.marcadas).toEqual([]);
    const ef = efectoDe(TALLA, a, e);
    expect(ef.tipo).toBe("talla");
    const alto = e.valores.alto!;
    expect(alto).toBeGreaterThan(1);
    expect(alto).toBeLessThan(2);
    expect(altoDeTalla(String(alto), 1.6)).toBe(alto);
    expect(factorDeTalla(String(alto), 1.6)).toBeCloseTo(alto / 1.6);
    expect(factorDeTalla("gigante", 1.6)).toBeCloseTo(4.4 / 1.6);
    expect(altoDeTalla("99", 1.6)).toBe(28);
  });

  it("la elección de antes se guarda si sigue valiendo (otra escena con otras especies)", () => {
    const a = ajustesDe(RASTREAR, RASTREAR.opciones!, ["Pingüino"])!;
    const e = fijarPosicion(a, marcar(a, alternarTodas(a, eleccionInicial(a)), "animal:Pingüino"), "alcance", 0.2);
    const b = ajustesDe(RASTREAR, RASTREAR.opciones!, ["Foca"])!;
    const e2 = eleccionInicial(b, e);
    expect(e2.marcadas).toEqual([]);
    expect(e2.valores.alcance).toBe(e.valores.alcance);
  });
});

describe("D10 (Berón 2026-12-15): la Luz de los ojos y la Ecovisión, con ranges de intensidad y alcance", () => {
  it("Luz: sin opciones, Intensidad (×1 = los focos del submarino) y Alcance (60 m, el de sus focos); se enciende", () => {
    const a = ajustesDe(LUZ, [])!;
    expect(a.opciones).toEqual([]);
    expect(a.rangos.map((r) => r.id)).toEqual(["intensidad", "alcance"]);
    const [i, al] = a.rangos;
    expect(i).toMatchObject({ defecto: 1, unidad: "x" });
    expect(i!.min).toBeLessThan(1);
    expect(i!.max).toBeGreaterThanOrEqual(2);
    expect(al).toMatchObject({ defecto: 60, unidad: "m" });
    expect(al!.max).toBeGreaterThan(60);
    expect(a.ejecutar).toBe("Encender");
    expect(efectoDe(LUZ, a, eleccionInicial(a))).toEqual({ tipo: "luz", radioM: 60, intensidad: 1 });
    const e = fijarPosicion(a, fijarPosicion(a, eleccionInicial(a), "intensidad", 1), "alcance", 0);
    expect(efectoDe(LUZ, a, e)).toEqual({ tipo: "luz", radioM: al!.min, intensidad: i!.max });
  });

  it("Ecovisión: sin opciones, Alcance (de un delfín a un cachalote) e Intensidad; escala de verdad", () => {
    const a = ajustesDe(ECOVISION, [])!;
    expect(a.opciones).toEqual([]);
    expect(a.rangos.map((r) => r.id)).toEqual(["alcance", "intensidad"]);
    const al = a.rangos[0]!;
    expect(al.min).toBeLessThanOrEqual(30);
    expect(al.max).toBeGreaterThanOrEqual(300);
    expect(al.log).toBe(true);
    expect(a.ejecutar).toBe("Escuchar");
    const e0 = efectoDe(ECOVISION, a, eleccionInicial(a));
    expect(e0).toEqual({ tipo: "eco", alcanceM: al.defecto, intensidad: 1 });
    const e1 = efectoDe(ECOVISION, a, fijarPosicion(a, eleccionInicial(a), "alcance", 1));
    expect(e1.tipo === "eco" && e1.alcanceM).toBe(al.max);
  });
});
