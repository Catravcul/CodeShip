import { describe, expect, it } from "vitest";
import { HECHIZOS } from "@modules/magia/data/hechizos";
import { CATALOGOS, corto, cuentaPorCatalogo, filaOpciones, grupoDe, pagina, paginar, textoEnergia, type PadHechizo } from "./spell-pad-model";
import { entrar, filaArbol, nodoEn, rutaValida, volver } from "./menu-arbol";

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
    const ids = CATALOGOS.map((f) => f.id);
    for (const x of HECHIZOS) expect(ids).toContain(grupoDe(x));
  });

  it("ningún grupo del catálogo de hoy pasa de 12: con un filtro, todos sus hechizos caben en una pantalla (22 a 375 px)", () => {
    const n = new Map<string, number>();
    for (const x of HECHIZOS) n.set(grupoDe(x), (n.get(grupoDe(x)) ?? 0) + 1);
    for (const [g, c] of n) expect(c, g).toBeLessThanOrEqual(12);
    expect(n.get("estado")).toBe(3);
    expect(n.get("elementos")).toBe(1);
    // T66: cada catálogo cabe en los 10 casilleros de pie sin «Más».
    for (const c of CATALOGOS) expect(pagina(HECHIZOS, c.id, 10, 0).mas, c.id).toBe(false);
  });

  it("T66 (D69): sin «Todos»; los cuatro catálogos siempre, cada uno con cuántos tiene", () => {
    expect(CATALOGOS.map((c) => c.id)).toEqual(["estado", "mundo", "cuerpo", "elementos"]);
    expect([...cuentaPorCatalogo([]).values()]).toEqual([0, 0, 0, 0]);
    const n = cuentaPorCatalogo([h("talla", "talla"), h("fuego", "elemental")]);
    expect(n.get("estado")).toBe(1);
    expect(n.get("mundo")).toBe(0);
  });

  it("pagina cuando no caben: el último sitio pasa a «Más» y las páginas dan la vuelta", () => {
    const muchos = Array.from({ length: 30 }, (_, i) => h(`otro-${i}`, "cuerpo"));
    const p0 = paginar(muchos, 10, 0);
    expect(p0.items).toHaveLength(9);
    expect(p0.mas).toBe(true);
    expect(p0.pages).toBe(4);
    expect(paginar(muchos, 10, 3).items.map((x) => x.id)).toEqual(muchos.slice(27).map((x) => x.id));
    expect(paginar(muchos, 10, 9).page).toBe(3);
    expect(paginar(muchos, 32, 0).mas).toBe(false);
    expect(pagina([...HECHIZOS, ...muchos], "estado", 10, 0).items.map((x) => x.id)).toEqual(["talla", "volar", "cambio-de-forma"]);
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

describe("T56 (D54): la barra de la energía mágica, en palabras", () => {
  it("cuánto hay, cuándo se llena y el ritmo de su cuerpo (comer la acelera)", () => {
    expect(textoEnergia({ fraccion: 0.62, ritmo: 1, llenaEnS: 22.8 })).toEqual({ pct: "62 %", cuando: "llena en 23 s", ritmo: "×1: comer la acelera" });
    expect(textoEnergia({ fraccion: 1, ritmo: 2, llenaEnS: 0 })).toMatchObject({ pct: "100 %", cuando: "llena", ritmo: "bien comida ×2" });
    expect(textoEnergia({ fraccion: 0.1, ritmo: 0.25, llenaEnS: 216 }).ritmo).toBe("con hambre ×0,3: come");
    expect(textoEnergia({ fraccion: 0, ritmo: 0, llenaEnS: Infinity }).cuando).toBe("no se recarga");
  });
});

describe("T66 (D69): el menú árbol (ui/menu-arbol.ts)", () => {
  const arbol = [{ id: "a", hijos: [{ id: "a1" }, { id: "a2", hijos: [{ id: "x" }] }] }, { id: "b" }];
  it("en la raíz muestra sus opciones; dentro, «Volver», la elegida y sus subopciones (las demás se ocultan)", () => {
    expect(filaArbol(arbol, [])).toEqual({ volver: false, actual: undefined, opciones: arbol });
    const f = filaArbol(arbol, ["a"]);
    expect(f.volver).toBe(true);
    expect(f.actual?.id).toBe("a");
    expect(f.opciones.map((o) => o.id)).toEqual(["a1", "a2"]);
    expect(filaArbol(arbol, ["b"]).opciones).toEqual([]);
  });
  it("entra, vuelve y corta una ruta que ya no existe", () => {
    expect(entrar(["a"], "a2")).toEqual(["a", "a2"]);
    expect(volver(["a", "a2"])).toEqual(["a"]);
    expect(volver([])).toEqual([]);
    expect(nodoEn(arbol, ["a", "a2", "x"])?.id).toBe("x");
    expect(nodoEn(arbol, ["z"])).toBeUndefined();
    expect(rutaValida(arbol, ["a", "zz", "x"])).toEqual(["a"]);
  });
});

describe("T78 (D99): las opciones de un hechizo en grupos, un nivel más del menú árbol", () => {
  const ops = [
    { id: "humana", nombre: "Humana", natural: true },
    { id: "abeja", nombre: "Abeja", grupo: "insectos" },
    { id: "orca", nombre: "Orca", grupo: "tierra", actual: true },
    { id: "pulpo", nombre: "Pulpo", grupo: "agua" },
  ];
  const grupos = [
    { id: "insectos", nombre: "Insectos", titulo: "" },
    { id: "tierra", nombre: "Tierra", titulo: "" },
    { id: "agua", nombre: "Agua", titulo: "" },
    { id: "vacio", nombre: "Vacío", titulo: "" },
  ];
  it("sin grupo elegido: las opciones sueltas (la natural) y luego cada grupo con opciones, encendido el que tiene la de ahora", () => {
    const f = filaOpciones(ops, grupos, undefined);
    expect(f.map((x) => (x.k === "grupo" ? `g:${x.g.id}${x.actual ? "*" : ""}` : x.o.id))).toEqual(["humana", "g:insectos", "g:tierra*", "g:agua"]);
  });
  it("dentro de un grupo: solo sus opciones; sin grupos, todas", () => {
    expect(filaOpciones(ops, grupos, "agua").map((x) => (x.k === "opcion" ? x.o.id : ""))).toEqual(["pulpo"]);
    expect(filaOpciones(ops, undefined, undefined)).toHaveLength(4);
    // Un grupo que ya no existe: vuelve al primer nivel.
    expect(filaOpciones(ops, grupos, "nada")).toHaveLength(4);
  });
});
