import type { PlanoForma, TipoPlano } from "@modules/tasks/application/plano";

/**
 * H7: el plano de un lugar en su fila del Mapa (docs/design/areas.md §H7), un SVG pequeño (64 × 64) de las formas de
 * `tasks/application/plano.ts`, en los colores del pergamino de Tareas: el suelo arena, los muebles de madera, las
 * máquinas teja, el agua azul, las columnas y el tronco pardos, las puertas en verde y lo marcado en dorado.
 */
export const COLOR_PLANO: Readonly<Record<TipoPlano, { fill: string; stroke: string }>> = {
  suelo: { fill: "#f3dfb3", stroke: "#8a5a32" },
  mueble: { fill: "#c69563", stroke: "#6a4424" },
  maquina: { fill: "#b5583a", stroke: "#6e2c18" },
  columna: { fill: "#6b5040", stroke: "#3b2a1e" },
  agua: { fill: "#5fa8d3", stroke: "#1f5a7c" },
  puerta: { fill: "#5fae6a", stroke: "#2c6a36" },
  marca: { fill: "#ffd23f", stroke: "#a0461f" },
};

export function planoSvg(formas: readonly PlanoForma[], titulo: string, generico = false): string {
  const S = 64;
  const n = (v: number) => Math.round(v * S * 10) / 10;
  const shapes = formas
    .map((f) => {
      const c = COLOR_PLANO[f.tipo];
      const sw = f.tipo === "suelo" ? 1.6 : 0.8;
      if (f.redonda) return `<ellipse cx="${n(f.x + f.w / 2)}" cy="${n(f.y + f.h / 2)}" rx="${n(f.w / 2)}" ry="${n(f.h / 2)}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>`;
      return `<rect x="${n(f.x)}" y="${n(f.y)}" width="${n(f.w)}" height="${n(f.h)}" rx="${f.tipo === "suelo" ? 2 : 0.6}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}"/>`;
    })
    .join("");
  const esc = titulo.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  return `<svg class="mw-plano${generico ? " generico" : ""}" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" role="img" aria-label="Plano de ${esc}">${shapes}</svg>`;
}
