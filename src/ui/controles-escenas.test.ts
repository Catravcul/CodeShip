import { describe, expect, it } from "vitest";

/**
 * LA GUARDA DE LOS CONTROLES (Berón 2026-12-16: «no aparecían las marchas de velocidad… que no apareciera el grimorio ni
 * estas marchas cuando se creó me hace pensar que no hay un guard de los controles»). Cada sitio del juego que pone su
 * mando (`GamePad.use` o el mando de la compuerta, `pad.use`) está aquí con sus **marchas** (L y R, `gearMoves`) y su
 * **grimorio** (`grimorio:`): `true` si los tiene, o el porqué si no (un texto que se lee y se le pregunta a Berón si
 * empieza por «pendiente»). Un sitio nuevo con su mando no pasa sin su fila, y una fila que dice `true` falla si su
 * mando pierde las marchas o el grimorio (como la sabana al crearse, K7).
 */
type Tiene = true | string;
const ESCENAS: Readonly<Record<string, { readonly que: string; readonly marchas: Tiene; readonly grimorio: Tiene }>> = {
  "src/sanctuary-one.ts:\"santuario-1\"": { que: "El santuario 1 (el hielo)", marchas: true, grimorio: true },
  "src/sanctuary-one.ts:\"s1-segunda-area\"": { que: "La segunda área del 1 (la sabana del Serengeti)", marchas: true, grimorio: true },
  "src/aerial-sanctuary.ts:\"santuario-3\"": { que: "El santuario 3 (y el 2, el mismo mando)", marchas: true, grimorio: true },
  "src/compuerta-host.ts:quien": { que: "Lo de tras una compuerta (el fondo de la fosa, la central)", marchas: true, grimorio: "el de la nave: `naveMando` pone los hechizos, Misiones y el Mapa encima del mando de la escena (`mandoDeEscena`, A5)" },
  "src/santuario-sol.ts:\"santuario-8\"": { que: "El santuario 8 (el Sol)", marchas: true, grimorio: "pendiente: vuela con sus marchas; el grimorio aún no va al Sol (¿se lleva?)" },
  "src/aerial-sanctuary.ts:\"duelo-amistoso\"": { que: "El duelo amistoso del 3", marchas: "un duelo por turnos: no se anda", grimorio: "sus hechizos son las cartas del duelo" },
  "src/s1-poderosos.ts:\"duelo-amistoso\"": { que: "El duelo amistoso del 1", marchas: "un duelo por turnos: no se anda", grimorio: "sus hechizos son las cartas del duelo" },
  "src/walk-room.ts:this": { que: "Dentro de la nave", marchas: "0 g: no se corre ni se salta (reglas §2.6)", grimorio: "pendiente: el grimorio no va dentro de la nave (¿se lleva?)" },
  "src/station-interior.ts:this": { que: "Dentro de la estación", marchas: "0 g: no se corre ni se salta (reglas §2.6)", grimorio: "pendiente: el grimorio no va dentro de la estación (¿se lleva?)" },
  "src/microcosmos-academia.ts:this": { que: "El microcosmos (la máquina de simulación)", marchas: "pendiente: anda con B (correr), sin marchas (¿se ponen?)", grimorio: "pendiente: la simulación no lleva el grimorio (¿se lleva?)" },
};

type Fs = { readdirSync(d: string): string[]; readFileSync(p: string, e: string): string; statSync(p: string): { isDirectory(): boolean } };

/** From `src[i]` (an opening bracket) to its closing one, both included. */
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

/** Every pad of the game: its file, who puts it (the second argument) and its setup's text (a named setup, resolved). */
async function mandos(): Promise<Map<string, string>> {
  // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
  const { readdirSync, readFileSync, statSync } = (await import("node:fs")) as Fs;
  const out = new Map<string, string>();
  const ver = (dir: string): void => {
    for (const n of readdirSync(dir)) {
      const p = `${dir}/${n}`;
      if (statSync(p).isDirectory()) ver(p);
      else if (p.endsWith(".ts") && !p.endsWith(".test.ts")) {
        const src = readFileSync(p, "utf8");
        for (const m of src.matchAll(/(?:GamePad|\bpad)\.use\(/g)) {
          const args = bloque(src, m.index! + m[0].length - 1).slice(1, -1);
          const [, quien = "", ...resto] = args.split(",");
          const setup = resto.join(",").trim();
          // A named setup (`padSetup`) or one spread into it (`{ ...escena }`): the text of its declaration.
          const nombres = [/^[A-Za-z_]\w*$/.exec(setup)?.[0], ...[...setup.matchAll(/\.\.\.([A-Za-z_]\w*)\b(?!\()/g)].map((q) => q[1])];
          let texto = setup;
          for (const nombre of nombres) {
            const decl = nombre ? src.indexOf(`const ${nombre}`) : -1;
            if (decl >= 0) texto += bloque(src, src.indexOf("{", src.indexOf("=", decl)));
          }
          const k = `${p}:${quien.trim()}`;
          out.set(k, (out.get(k) ?? "") + texto);
        }
      }
    }
  };
  ver("src");
  return out;
}

describe("la guarda de los controles: cada mando con sus marchas y su grimorio, o el porqué", () => {
  it("cada mando del juego tiene su fila, y no sobra ninguna", async () => {
    const m = await mandos();
    for (const k of m.keys()) expect(ESCENAS[k], `${k}: añade su fila a ESCENAS (marchas y grimorio)`).toBeDefined();
    for (const k of Object.keys(ESCENAS)) expect([...m.keys()], k).toContain(k);
  });

  it("lo que dice que tiene, lo tiene (L y R con `gearMoves`; el grimorio en su mando)", async () => {
    const m = await mandos();
    for (const [k, e] of Object.entries(ESCENAS)) {
      const t = m.get(k) ?? "";
      if (e.marchas === true) expect(t, `${k}: sin marchas`).toContain("gearMoves(");
      if (e.grimorio === true) expect(t, `${k}: sin grimorio`).toMatch(/grimorio: /);
    }
  });

  it("cada falta dice por qué, con palabras", () => {
    for (const [k, e] of Object.entries(ESCENAS)) for (const v of [e.marchas, e.grimorio]) if (v !== true) expect(v.length, k).toBeGreaterThan(15);
  });
});
