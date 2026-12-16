import { describe, expect, it } from "vitest";

/**
 * LA GUARDA DE LOS CONTROLES (Berón 2026-12-16: «no aparecían las marchas de velocidad… me hace pensar que no hay un
 * guard de los controles»; y 10:31: «los controles son globales (marchas, mapa, tareas, grimorio, etc y futuros controles
 * que se agreguen a menos que se marquen explícitamente como excepción)»). Cada mando del juego (`GamePad.use` o el de
 * la compuerta, `pad.use`) tiene su fila en `ESCENAS`, y en él **todos** los controles globales de `GLOBALES`, salvo los
 * que su fila marque como excepción, con el porqué. Un control global nuevo se añade a `GLOBALES` y entonces lo exige a
 * todos; un mando nuevo no pasa sin su fila; una excepción que ya no hace falta (el mando lo tiene) también falla.
 */
const GLOBALES = {
  zoom: { nombre: "Acercar y Alejar (la cruceta)", en: /\bzoom: / },
  tareas: { nombre: "Tareas o Misiones (+)", en: /\bplus: / },
  mapa: { nombre: "el Mapa (−)", en: /\bareas: / },
  vista: { nombre: "la Vista (captura)", en: /\bview: / },
  ajustes: { nombre: "los Ajustes (inicio)", en: /\bhome: / },
  grimorio: { nombre: "el grimorio (Hechizos)", en: /\bgrimorio: / },
  marchas: { nombre: "las marchas (L y R)", en: /gearMoves\(/ },
} as const;
type Control = keyof typeof GLOBALES;
/** Los que la escena tras una compuerta toma del mando de la nave (`mandoDeEscena`, nado-fondo.ts). */
const DE_LA_NAVE: readonly Control[] = ["grimorio", "tareas", "mapa", "ajustes"];

interface Escena {
  readonly que: string;
  /** Sus controles también vienen de lo que comparte el juego (`GamePad.share` de main.ts: las naves y la estación). */
  readonly compartido?: true;
  /** Los toma del mando de otra escena (la nave del 3 tras sus compuertas): su clave en `ESCENAS`. */
  readonly hereda?: string;
  /** Lo que no tiene a propósito, con el porqué (Berón: «a menos que se marquen explícitamente como excepción»). */
  readonly excepciones?: Partial<Record<Control, string>>;
}
const DUELO = { tareas: "un duelo por turnos ocupa la pantalla: se sale con Cerrar", mapa: "un duelo por turnos: no se va a otro sitio a media partida", vista: "un duelo por turnos: la cámara es la del duelo", ajustes: "un duelo por turnos: los ajustes, al cerrarlo", marchas: "un duelo por turnos: no se anda" } as const;
const ESCENAS: Readonly<Record<string, Escena>> = {
  "src/sanctuary-one.ts:\"santuario-1\"": { que: "El santuario 1 (el hielo)" },
  "src/sanctuary-one.ts:\"s1-segunda-area\"": { que: "La segunda área del 1 (la sabana del Serengeti)", excepciones: { vista: "sin figura suya: la sabana se ve solo en primera persona (su figura no se carga allí)" } },
  "src/aerial-sanctuary.ts:\"santuario-3\"": { que: "El santuario 3 (y el 2, el mismo mando)" },
  "src/compuerta-host.ts:quien": { que: "Lo de tras una compuerta (el fondo de la fosa, la central)", hereda: "src/aerial-sanctuary.ts:\"santuario-3\"" },
  "src/santuario-sol.ts:\"santuario-8\"": { que: "El santuario 8 (el Sol)" },
  "src/aerial-sanctuary.ts:\"duelo-amistoso\"": { que: "El duelo amistoso del 3", excepciones: DUELO },
  "src/s1-poderosos.ts:\"duelo-amistoso\"": { que: "El duelo amistoso del 1", excepciones: DUELO },
  "src/walk-room.ts:this": { que: "Dentro de la nave", compartido: true, excepciones: { marchas: "0 g: no se corre ni se salta, se impulsa con las flechas (reglas §2.6)" } },
  "src/station-interior.ts:this": { que: "Dentro de la estación", compartido: true, excepciones: { marchas: "0 g: no se corre ni se salta, se impulsa con las flechas (reglas §2.6)" } },
  "src/microcosmos-academia.ts:this": { que: "El microcosmos (la máquina de simulación)", excepciones: { mapa: "el Mapa es el del santuario: dentro de la simulación se sale por su portal (sus sitios, en Misiones)" } },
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

describe("la guarda de los controles: cada mando con todos los controles globales, o la excepción con su porqué", () => {
  it("cada mando del juego tiene su fila, y no sobra ninguna", async () => {
    const m = await mandos();
    for (const k of m.keys()) expect(ESCENAS[k], `${k}: añade su fila a ESCENAS`).toBeDefined();
    for (const k of Object.keys(ESCENAS)) expect([...m.keys()], k).toContain(k);
  });

  it("cada mando tiene cada control global, salvo sus excepciones; y ninguna excepción sobra", async () => {
    const m = await mandos();
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { readFileSync } = (await import("node:fs")) as { readFileSync(p: string, e: string): string };
    const main = readFileSync("src/main.ts", "utf8");
    const share = bloque(main, main.indexOf("GamePad.share(") + "GamePad.share".length);
    const faltas: string[] = [];
    for (const [k, e] of Object.entries(ESCENAS)) {
      const propio = m.get(k) ?? "";
      for (const [c, g] of Object.entries(GLOBALES) as [Control, (typeof GLOBALES)[Control]][]) {
        const tiene = g.en.test(propio) || (!!e.compartido && g.en.test(share)) || (!!e.hereda && /mandoDeEscena\(/.test(propio) && DE_LA_NAVE.includes(c) && g.en.test(m.get(e.hereda) ?? ""));
        const porque = e.excepciones?.[c];
        if (porque === undefined && !tiene) faltas.push(`${e.que} (${k}): le falta ${g.nombre}`);
        if (porque !== undefined && tiene) faltas.push(`${e.que}: ya tiene ${g.nombre}; quita su excepción`);
        if (porque !== undefined && (porque.length < 20 || /^pendiente/.test(porque))) faltas.push(`${k}: la excepción de ${c} tiene que decir por qué`);
      }
    }
    expect(faltas).toEqual([]);
  });

  it("lo que comparte el juego (main.ts) lo comparte siempre, sin depender de un ajuste", async () => {
    // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
    const { readFileSync } = (await import("node:fs")) as { readFileSync(p: string, e: string): string };
    const main = readFileSync("src/main.ts", "utf8");
    const share = bloque(main, main.indexOf("GamePad.share(") + "GamePad.share".length);
    expect(share).not.toMatch(/\? \{ grimorio/);
  });
});
