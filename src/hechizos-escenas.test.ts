import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { Paseo, type Terreno } from "./escena-propia";

/**
 * LA GUARDA DE LOS HECHIZOS EN CADA ESCENARIO (Berón 2026-12-17: «parece que no puedo volar en la selva ni dentro del
 * edificio, se supone que debemos tener un guard que obligue a que los hechizos se implementen y prueben en cada nuevo
 * escenario»). Cada grimorio del juego (`new GrimorioJugadora(` y cada `cambiarEscena(`) recibe un entorno con todo lo
 * que sus hechizos necesitan para verse y moverla:
 * - volar (`volar:`) y hacia dónde mira (`mirada:` y `cuerpoMira:`: la Luz, los brazos de luz) y si es primera persona
 *   (`primera:`);
 * - o, donde la escena no se dibuja con ella dentro, su porqué escrito (`sinVuelo:` y `sinEco:`: el Sol, la ingravidez);
 * - o es el grimorio de un anfitrión de compuertas, cuya escena aplica los hechizos activos ella misma
 *   (`hechizosActivos:` en el mismo archivo; compuerta-host.ts).
 * Un escenario nuevo con su grimorio sin esto no pasa. Y el paseo compartido de los escenarios propios (escena-propia.ts:
 * la selva, el edificio del ring) vuela de verdad: lo prueba la segunda parte.
 */
type Fs = { readdirSync(d: string): string[]; readFileSync(p: string, e: string): string; statSync(p: string): { isDirectory(): boolean } };

function bloque(src: string, i: number): string {
  const abre = src[i]!;
  const cierra = abre === "(" ? ")" : "}";
  let n = 0;
  for (let k = i; k < src.length; k++) {
    if (src[k] === abre) n++;
    else if (src[k] === cierra && --n === 0) return src.slice(i, k + 1);
  }
  return src.slice(i);
}

/** Each grimorio's entorno text: inline, or the declaration of the named one. */
async function entornos(): Promise<{ donde: string; texto: string; archivo: string }[]> {
  // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
  const { readdirSync, readFileSync, statSync } = (await import("node:fs")) as Fs;
  const out: { donde: string; texto: string; archivo: string }[] = [];
  const ver = (dir: string): void => {
    for (const n of readdirSync(dir)) {
      const p = `${dir}/${n}`;
      if (statSync(p).isDirectory()) ver(p);
      else if (p.endsWith(".ts") && !p.endsWith(".test.ts") && !p.endsWith("grimorio-jugadora.ts")) {
        const src = readFileSync(p, "utf8");
        for (const m of src.matchAll(/new GrimorioJugadora\(|\.cambiarEscena\(/g)) {
          const args = bloque(src, m.index! + m[0].length - 1)
            .slice(1, -1)
            .replace(/\/\/[^\n]*/g, "");
          // The second argument: from the first top-level comma.
          let depth = 0;
          let i = 0;
          for (; i < args.length; i++) {
            const c = args[i]!;
            if ("([{".includes(c)) depth++;
            else if (")]}".includes(c)) depth--;
            else if (c === "," && depth === 0) break;
          }
          const resto = args.slice(i + 1).trim();
          const nombre = /^([A-Za-z_]\w*)\b/.exec(resto)?.[1];
          let texto = resto;
          if (nombre && !resto.startsWith("{")) {
            const decl = src.indexOf(`const ${nombre}`);
            const fn = src.indexOf(`function ${nombre}(`);
            if (decl >= 0) texto = bloque(src, src.indexOf("{", src.indexOf("=", decl)));
            else if (fn >= 0) texto = bloque(src, src.indexOf("{", bloque(src, src.indexOf("(", fn)).length + src.indexOf("(", fn)));
          }
          const linea = src.slice(0, m.index).split("\n").length;
          out.push({ donde: `${p}:${linea}`, texto, archivo: src });
        }
      }
    }
  };
  ver("src");
  return out;
}

describe("la guarda de los hechizos: cada escenario con su grimorio entero", () => {
  it("cada grimorio vuela y sabe hacia dónde mira, o dice por qué no se dibuja, o su escena aplica los hechizos", async () => {
    const todos = await entornos();
    expect(todos.length).toBeGreaterThan(4);
    const faltas: string[] = [];
    for (const { donde, texto, archivo } of todos) {
      const entero = ["volar:", "mirada:", "cuerpoMira:", "primera:"].every((k) => texto.includes(k));
      const porque = /sinVuelo:/.test(texto) && /sinEco:/.test(texto);
      const compuerta = /new CompuertaHost\(/.test(archivo) && /hechizosActivos:/.test(archivo) && /libre:/.test(texto);
      if (!entero && !porque && !compuerta) faltas.push(`${donde}: su grimorio no vuela ni sabe hacia dónde mira (volar, mirada, cuerpoMira, primera), ni dice por qué (sinVuelo + sinEco)`);
    }
    expect(faltas).toEqual([]);
  });
});

describe("el paseo de los escenarios propios vuela (selva, edificio del ring)", () => {
  const llano: Terreno = { suelo: () => 0, techo: () => 10 };
  const quieto = { forward: 0, right: 0, yaw: 0, pitch: 0, tercera: false, velocidad: 5 };
  const nuevo = () => new Paseo(new THREE.PerspectiveCamera(), llano);

  it("despega, sube con A hasta bajo el techo y se posa al aterrizar", () => {
    const p = nuevo();
    p.poner(0, 0);
    p.despegar();
    expect(p.volando).toBe(true);
    p.subir = true;
    for (let i = 0; i < 100; i++) p.frame(0.05, quieto);
    expect(p.y).toBeCloseTo(10 - 1.6 - 0.3, 5);
    p.subir = false;
    p.aterrizar();
    for (let i = 0; i < 100; i++) p.frame(0.05, quieto);
    expect(p.volando).toBe(false);
    expect(p.y).toBeCloseTo(0, 2);
  });

  it("en el aire pasa por encima de lo que está más bajo que ella; a pie, no sube más de 0,45 m", () => {
    const muro: Terreno = { suelo: (x) => (x < -2 ? 1 : 0) };
    const p = new Paseo(new THREE.PerspectiveCamera(), muro);
    p.poner(0, 0, Math.PI / 2);
    const avanza = { ...quieto, forward: 1 };
    for (let i = 0; i < 40; i++) p.frame(0.05, avanza);
    expect(p.x).toBeGreaterThan(-2.1);
    p.despegar();
    p.subir = true;
    for (let i = 0; i < 20; i++) p.frame(0.05, quieto);
    p.subir = false;
    for (let i = 0; i < 40; i++) p.frame(0.05, avanza);
    expect(p.x).toBeLessThan(-4);
  });

  it("nadando sale a un borde de hasta 0,8 m sobre el agua (un témpano), no a una pared más alta", () => {
    // Deep water for x > -2, a floe 0,3 m over the water beyond; further on a 3 m wall.
    const mar: Terreno = { suelo: (x) => (x > -2 ? -20 : x > -8 ? 0.3 : 3), agua: () => 0 };
    const p = new Paseo(new THREE.PerspectiveCamera(), mar);
    p.poner(0, 0, Math.PI / 2);
    for (let i = 0; i < 20; i++) p.frame(0.05, quieto);
    expect(p.nada).toBe(true);
    const avanza = { ...quieto, forward: 1 };
    for (let i = 0; i < 40; i++) p.frame(0.05, avanza);
    expect(p.x).toBeLessThan(-2.5);
    expect(p.nada).toBe(false);
    for (let i = 0; i < 60; i++) p.frame(0.05, avanza);
    expect(p.x).toBeGreaterThan(-8.1);
  });

  it("en tercera persona la cámara pide el suelo al terreno con su `this` (una clase, como el polo con árboles)", () => {
    class Losa implements Terreno {
      private readonly alto = 2;
      suelo(): number {
        return this.alto;
      }
    }
    const camara = new THREE.PerspectiveCamera();
    const p = new Paseo(camara, new Losa());
    p.poner(0, 0);
    expect(() => p.frame(0.05, { ...quieto, tercera: true })).not.toThrow();
    expect(camara.position.y).toBeGreaterThanOrEqual(2.3);
  });
});
