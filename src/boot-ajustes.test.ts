import { describe, expect, it } from "vitest";

/**
 * Revisión O11 (2026-12-16, en el navegador): la portada cambia ajustes («Fondo iluminado», el grimorio magnate) y
 * «Continuar» devuelve los de la partida guardada a localStorage ANTES de cargar la escena; el almacén de ajustes
 * (`ui/settings-store.ts`) los lee una sola vez, al evaluarse. Si boot.ts lo importa de forma estática (lo hizo
 * `ui/lugar-inicio.ts`), se lee antes de la portada y la escena no ve lo elegido. Esta guarda recorre las importaciones
 * estáticas de boot.ts y exige que no llegue a él.
 */
const FUENTES = import.meta.glob<string>(["/src/**/*.ts", "!/src/**/*.test.ts"], { query: "?raw", import: "default", eager: true });
const ALIAS: Record<string, string> = { "@core": "/src/core", "@modules": "/src/modules" };

/** «/a/b/../c» → «/a/c». */
function normal(p: string): string {
  const out: string[] = [];
  for (const s of p.split("/")) {
    if (s === "..") out.pop();
    else if (s !== "." && s !== "") out.push(s);
  }
  return `/${out.join("/")}`;
}

function archivo(desde: string, spec: string): string | undefined {
  let base: string | undefined;
  if (spec.startsWith(".")) base = normal(`${desde.slice(0, desde.lastIndexOf("/"))}/${spec}`);
  else for (const [a, d] of Object.entries(ALIAS)) if (spec === a || spec.startsWith(`${a}/`)) base = d + spec.slice(a.length);
  if (!base) return undefined;
  return [base, `${base}.ts`, `${base}/index.ts`].find((f) => f in FUENTES);
}

function estaticas(f: string): string[] {
  const src = FUENTES[f] ?? "";
  const specs = [...src.matchAll(/^\s*(?:import|export)\s+(?!type\b)[^;]*?\sfrom\s+"([^"]+)"/gms), ...src.matchAll(/^\s*import\s+"([^"]+)"/gm)].map((m) => m[1]!);
  return specs.map((s) => archivo(f, s)).filter((x): x is string => !!x);
}

describe("Revisión O11: la portada no lee los ajustes antes de tiempo", () => {
  it("boot.ts no importa (ni a través de otros) ui/settings-store.ts de forma estática", () => {
    const meta = "/src/ui/settings-store.ts";
    const inicio = "/src/boot.ts";
    expect(FUENTES[inicio], "boot.ts").toBeDefined();
    const visto = new Map<string, string>([[inicio, ""]]);
    const cola = [inicio];
    while (cola.length) {
      const f = cola.shift()!;
      for (const g of estaticas(f))
        if (!visto.has(g)) {
          visto.set(g, f);
          cola.push(g);
        }
    }
    expect(visto.size, "recorre las importaciones de boot.ts").toBeGreaterThan(5);
    const camino: string[] = [];
    for (let f: string | undefined = visto.has(meta) ? meta : undefined; f; f = visto.get(f) || undefined) camino.unshift(f);
    expect(camino, "boot.ts → … → settings-store.ts").toEqual([]);
  });
});
