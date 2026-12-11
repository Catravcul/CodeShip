import { describe, expect, it } from "vitest";
import { HECHIZOS } from "@modules/magia/data/hechizos";
import { FILTROS, corto, filtrosCon, grupoDe, pagina, type PadHechizo } from "./spell-pad-model";

const h = (id: string, tipo?: string, extra: Partial<PadHechizo> = {}): PadHechizo => ({ id, nombre: id, efecto: "", ...(tipo ? { mundo: { tipo } } : {}), ...extra });

describe("los hechizos del mando por grupos (T55, D50: «botones de tipo filtro»)", () => {
  it("pone cada hechizo del catálogo en un grupo, y la talla, volar y la forma en «Estado»", () => {
    expect(grupoDe(h("talla", "talla"))).toBe("estado");
    expect(grupoDe(h("volar", "volar"))).toBe("estado");
    expect(grupoDe(h("forma-humana", "forma"))).toBe("estado");
    // T54 puede marcar un hechizo de estado sin cambiar su tipo.
    expect(grupoDe(h("otro", "cuerpo", { estado: true }))).toBe("estado");
    expect(grupoDe(h("fuego", "elemental"))).toBe("elementos");
    for (const t of ["revelar", "medir", "rumbo"]) expect(grupoDe(h("x", t))).toBe("mundo");
    for (const t of ["cuerpo", "cuidar", "manos"]) expect(grupoDe(h("x", t))).toBe("cuerpo");
    expect(grupoDe(h("sin-efecto"))).toBe("cuerpo");
    const ids = FILTROS.map((f) => f.id);
    for (const x of HECHIZOS) expect(ids).toContain(grupoDe(x));
  });

  it("ningún grupo del catálogo de hoy pasa de 12: con un filtro, todos sus hechizos caben en una pantalla (22 a 375 px)", () => {
    const n = new Map<string, number>();
    for (const x of HECHIZOS) n.set(grupoDe(x), (n.get(grupoDe(x)) ?? 0) + 1);
    for (const [g, c] of n) expect(c, g).toBeLessThanOrEqual(12);
    expect(n.get("estado")).toBe(3);
    expect(n.get("elementos")).toBe(4);
  });

  it("enseña solo los filtros con algún hechizo, «Todos» primero; ninguno con un solo grupo", () => {
    expect(filtrosCon([])).toEqual([]);
    expect(filtrosCon([h("talla", "talla"), h("volar", "volar")])).toEqual([]);
    expect(filtrosCon([h("talla", "talla"), h("fuego", "elemental")])).toEqual(["todos", "estado", "elementos"]);
    expect(filtrosCon(HECHIZOS)).toEqual(["todos", "estado", "mundo", "cuerpo", "elementos"]);
  });

  it("pagina cuando no caben: el último sitio pasa a «Más» y las páginas dan la vuelta", () => {
    const todos = HECHIZOS;
    const p0 = pagina(todos, "todos", 22, 0);
    expect(p0.items).toHaveLength(21);
    expect(p0.mas).toBe(true);
    expect(p0.pages).toBe(2);
    const p1 = pagina(todos, "todos", 22, 1);
    expect(p1.items.map((x) => x.id)).toEqual(todos.slice(21).map((x) => x.id));
    expect(pagina(todos, "todos", 22, 5).page).toBe(1);
    // Con 32 sitios (tumbado) caben todos sin «Más».
    const ancho = pagina(todos, "todos", 32, 0);
    expect(ancho.items).toHaveLength(todos.length);
    expect(ancho.mas).toBe(false);
    // Un filtro: solo los suyos, en el orden del grimorio.
    expect(pagina(todos, "estado", 22, 0).items.map((x) => x.id)).toEqual(["talla", "volar", "cambio-de-forma"]);
  });

  it("acorta el nombre a lo que cabe bajo el icono", () => {
    expect(corto("Talla")).toBe("Talla");
    expect(corto("Lectura del cuerpo")).toBe("Lectura");
    expect(corto("Seis manos")).toBe("Seis manos");
    expect(corto("Aire de las cumbres")).toBe("Aire");
    expect(corto("Viento en los cercos")).toBe("Viento");
    expect(corto("Cambio de forma")).toBe("Forma");
    for (const x of HECHIZOS) expect(corto(x.nombre).length, x.nombre).toBeLessThanOrEqual(12);
  });
});
