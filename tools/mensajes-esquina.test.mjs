import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * T71 (D84; Berón 2026-12-11: «me he acercado al tardígrado y pulpo y demás maestros y parece que todos me mostraban
 * el mensaje con fondo»): in the sanctuaries 1, 2 and 3 every message is a line of the corner (src/ui/corner-hud.ts):
 * the scene's `.cab-toast` or a standing notice marked `.hud-aviso` (the maestro near her, the pupa's stage, a
 * challenge's step), words with no background under «Magia». Never a card of its own. (Here, not in src: the CSS is
 * read from disk, since Vitest does not load CSS.)
 */
const SRC = join(import.meta.dirname, "..", "src");
const ls = (dir, re) => readdirSync(join(SRC, dir)).filter((f) => re.test(f) && !f.endsWith(".test.ts")).map((f) => (dir === "." ? f : `${dir}/${f}`));
const leer = (f) => readFileSync(join(SRC, f), "utf8");
/** The sanctuaries' scenes and what they draw (1: sanctuary-one; 2 and 3: aerial-sanctuary). */
const ESCENAS = [...ls(".", /^(sanctuary-one|aerial-sanctuary|sanctuary-life|grimorio-jugadora|s1-.*|s3-.*)\.ts$/), ...ls("adapters/three", /^(s1|s2|s3)-.*\.ts$/)];
/** The notices' classes in those scenes. */
const MENSAJES = ["hud-aviso", "s3-caption", "s3-pupa-etapa", "s3-maestro"];

describe("los mensajes de los santuarios, en la esquina sin fondo (T71, D84)", () => {
  it("todo aviso propio de una escena es `.hud-aviso` (salvo el aviso de la escena, `.cab-toast`, y la barra del viaje con su botón Parar)", () => {
    expect(ESCENAS.length).toBeGreaterThan(10);
    const fuera = [];
    for (const f of ESCENAS) {
      const lines = leer(f).split("\n");
      lines.forEach((l, i) => {
        if (!/setAttribute\("role", "status"\)|role="status"/.test(l)) return;
        if (/class="cab-toast"/.test(l) || /^bar\.setAttribute/.test(l.trim())) return;
        // The element whose role it sets: its class, a few lines up, carries hud-aviso.
        if (!/className = "[^"]*\bhud-aviso\b/.test(lines.slice(Math.max(0, i - 3), i + 1).join("\n"))) fuera.push(`${f}:${i + 1}`);
      });
    }
    expect(fuera).toEqual([]);
  });

  it("el maestro cercano (2 y 3), la etapa de la pupa y el paso de un reto son `.hud-aviso`", () => {
    const es = (f, cls) => new RegExp(`className = "${cls}[^"]*\\bhud-aviso\\b`).test(leer(f));
    expect(es("adapters/three/s3-maestros.ts", "s3-pupa-etapa s3-maestro")).toBe(true);
    expect(es("s3-abeja.ts", "s3-pupa-etapa")).toBe(true);
    expect(es("aerial-sanctuary.ts", "s3-caption")).toBe(true);
  });

  it("ninguna regla de CSS les pone fondo, borde ni sombra de caja", () => {
    const malas = [];
    for (const f of ls("ui", /\.css$/)) {
      const css = leer(f).replace(/\/\*[\s\S]*?\*\//g, "");
      for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        const sel = m[1].trim();
        // Only rules that end on one of those notices (not one for the corner that holds them).
        const toca = sel.split(",").some((s) => MENSAJES.some((c) => new RegExp(`\\.${c}(?![\\w-])[^\\s>+~]*\\s*$`).test(s.trim())));
        if (!toca) continue;
        for (const d of m[2].split(";")) {
          const [k = "", v = ""] = d.split(":").map((x) => x.trim());
          const fondo = /^background/.test(k) && !/^none/.test(v);
          const borde = (k === "border" && !/^(0|none)/.test(v)) || (k === "box-shadow" && !/^none/.test(v));
          if (fondo || borde) malas.push(`${f}: ${sel} { ${k}: ${v} }`);
        }
      }
    }
    expect(malas).toEqual([]);
  });
});
