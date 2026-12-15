import { REALITY_NAME } from "@core/reality";
import type { TipoCatalogo } from "../domain/catalogo";
import { AREA_NOMBRE, type AreaCatalogo } from "./en-escena";
import { CATALOGOS } from "./catalogos";

const TIPO: Readonly<Record<TipoCatalogo, string>> = { especie: "Especies", objeto: "Objetos", sitio: "Sitios", personaje: "Personajes" };
const ORDEN: readonly TipoCatalogo[] = ["especie", "personaje", "sitio", "objeto"];

/** Una celda de tabla: sin saltos ni barras, y corta (la fuente entera vive en los datos). */
const celda = (s: string, max = 220): string => {
  const t = s.replace(/\s+/g, " ").replace(/\|/g, "/").trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
};
const enlace = (u: string): string => (u.startsWith("docs/") ? `[${u.split("/").pop()}](../${u.slice("docs/".length)})` : `<${u}>`);

/** El documento docs/design/catalogos.md, generado de los catálogos (la prueba común lo compara). */
export function documentoCatalogos(): string {
  const out = [
    "# Catálogos de cada santuario",
    "",
    "Berón (2026-12-15, D176): «los catálogos se respetan». Lo que hay en cada santuario y en cada área suya —especies,",
    "personajes, sitios y objetos—, cada uno con su etiqueta (real, en desarrollo, licencia, ficción), su fuente y su enlace.",
    "**Generado** de `src/modules/catalogos/data/catalogos.ts`; no se edita a mano: se regenera con",
    "`CATALOGOS_ESCRIBIR=1 npx vitest run src/modules/catalogos`.",
    "",
    "La prueba común (`src/modules/catalogos/data/catalogos.test.ts`, reglas.md §1.9) compara cada catálogo con lo que su",
    "escena registra, sacado de sus datos (`en-escena.ts`: los mismos registros que lee la escena) y falla si algo sale sin",
    "entrada, si una entrada ya no sale o si le falta fuente, enlace o etiqueta. La fuente y el enlace de una especie salen de",
    "sus propios datos (`fichas.ts`), así que una especie nueva solo necesita su id en el catálogo de su área. Fuera de",
    "estos catálogos: los objetos del 1 (el catálogo de modelos, `MODELS`, con su fuente y etiqueta en cada modelo:",
    "[santuario1.md](santuario1.md) §Catálogo) y el catálogo de adopción del 6 ([catalogo-especies.md](catalogo-especies.md)),",
    "que aquí se cruza por sus especies.",
  ];
  for (const [area, entradas] of Object.entries(CATALOGOS) as [AreaCatalogo, (typeof CATALOGOS)[AreaCatalogo]][]) {
    out.push("", `## ${AREA_NOMBRE[area]} (\`${area}\`, ${entradas.length})`);
    for (const tipo of ORDEN) {
      const es = entradas.filter((e) => e.tipo === tipo);
      if (!es.length) continue;
      out.push("", `### ${TIPO[tipo]} (${es.length})`, "", "| Qué | Etiqueta | Fuente | Enlace |", "| --- | --- | --- | --- |");
      for (const e of es) out.push(`| ${celda(e.nombre, 90)} | ${REALITY_NAME[e.etiqueta]} | ${celda(e.fuente)} | ${enlace(e.enlace)} |`);
    }
  }
  return out.join("\n") + "\n";
}
