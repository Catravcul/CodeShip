import { describe, expect, it } from "vitest";
import { MODELS } from "./catalog";

/**
 * EL CATÁLOGO LIMPIO (Berón 2026-12-16: «el catálogo debe quedar limpio y detallado»; guardas.md): ningún modelo
 * duplicado y ninguno huérfano. Un modelo que nadie nombra fuera de `models/` (un plano, la escena, otro santuario, un
 * reto) no sale en ninguna escena y sobra. Los que se nombran con su prefijo (`suelo-<piso>`, `maceta-<forma>`,
 * `res-terraza-<forma>`) se dan por nombrados con él.
 */
const FUENTES = import.meta.glob(["/src/**/*.ts", "!/src/modules/sanctuary-one/data/models/**", "!/src/**/*.test.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const PREFIJOS = ["suelo-", "maceta-", "res-terraza-"];

describe("el catálogo de modelos del santuario 1 está limpio (2026-12-16)", () => {
  it("ningún id se repite", () => {
    const ids = MODELS.map((d) => d.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
  it("ningún modelo huérfano: cada uno lo nombra algo fuera de su lista", () => {
    const todo = Object.values(FUENTES).join("\n");
    const huerfanos = MODELS.filter((d) => !todo.includes(`"${d.id}"`) && !todo.includes(`'${d.id}'`) && !todo.includes(`\`${d.id}\``) && !PREFIJOS.some((p) => d.id.startsWith(p)));
    expect(huerfanos.map((d) => d.id)).toEqual([]);
  });
});
