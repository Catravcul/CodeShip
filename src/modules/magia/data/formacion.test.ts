import { describe, expect, it } from "vitest";
import { HECHIZOS } from "./hechizos";
import { REQUISITO, nodosDeFormacion, quienEnsena } from "./formacion";
import { estadoDe, tablaDeFormacion } from "../domain/formacion";
import { claveOpcion, Grimorio } from "../domain/grimorio";

const fam = (h: { mundo?: { tipo: string }; estado?: boolean }) => (h.estado ? "estado" : h.mundo?.tipo === "elemental" ? "elementos" : ["revelar", "medir", "rumbo"].includes(h.mundo?.tipo ?? "") ? "mundo" : "cuerpo");

describe("T78 (D102): el árbol de la formación con los hechizos del juego", () => {
  const nodos = nodosDeFormacion(fam);

  it("están todos los hechizos y todas sus opciones; las raíces son Talla, Rastrear, Impulso y Cuidar", () => {
    const ids = new Set(nodos.map((n) => n.id));
    for (const h of HECHIZOS) {
      expect(ids.has(h.id), h.id).toBe(true);
      for (const o of h.opciones ?? []) expect(ids.has(claveOpcion(h.id, o.id)), `${h.id}:${o.id}`).toBe(true);
    }
    expect(nodos.filter((n) => !n.padre).map((n) => n.id)).toEqual(["talla", "rastrear", "impulso", "cuidar"]);
    expect(nodos.find((n) => n.id === "volar")!.padre).toBe("impulso");
    for (const [h, p] of Object.entries(REQUISITO)) expect(nodos.find((n) => n.id === h)?.padre, h).toBe(p);
  });

  it("Rastrear: una rama por lo que marca, de más cerca a más lejos; cada opción dice claro qué hace", () => {
    const eco = nodos.find((n) => n.id === "rastrear:eco")!;
    expect(eco.que).toMatch(/haz de luz a todos los seres a menos de 150 m/);
    expect(eco.nota).toBe("todos · 150 m");
    const lectura = nodos.find((n) => n.id === "rastrear:lectura")!;
    expect(lectura.padre).toBe("rastrear");
    expect(nodos.find((n) => n.id === "rastrear:cuerda")!.padre).toBe("rastrear:lectura");
    for (const n of nodos.filter((x) => x.id.startsWith("rastrear:"))) expect(n.que, n.id).toMatch(/^Marca con un haz de luz/);
  });

  it("cada cosa que se aprende de alguien dice de quién: la morsa, la orca, la vaca, el pulpo, la mantis…", () => {
    expect(nodos.find((n) => n.id === "rastrear:bigotes")!.ensena).toMatch(/morsa.*santuario 1.*duelo/);
    expect(nodos.find((n) => n.id === "cuidar:amiga")!.ensena).toMatch(/vaca.*santuario 1/);
    expect(nodos.find((n) => n.id === "impulso:chorro")!.ensena).toMatch(/pulpo.*santuario 2/);
    expect(nodos.find((n) => n.id === "rastrear:raptor")!.ensena).toMatch(/mantis.*santuario 3/);
    for (const n of nodos.filter((x) => x.id.includes(":") && !x.id.startsWith("talla:") && !x.id.startsWith("cambio-de-forma:"))) expect(n.ensena, n.id).toBeTruthy();
    for (const h of HECHIZOS) expect(nodos.find((n) => n.id === h.id)!.ensena, h.id).toBeTruthy();
    expect(quienEnsena("nadie")).toBeUndefined();
  });

  it("con lo que sabe: lo que tiene, lo que tiene al alcance y lo que queda lejos", () => {
    const g = new Grimorio(HECHIZOS, { conocidos: ["talla", "rastrear:lectura"] });
    const e = (id: string) => estadoDe(nodos.find((n) => n.id === id)!, nodos, (k) => g.conoce(k));
    expect(e("talla")).toBe("tienes");
    expect(e("talla:gigante")).toBe("tienes");
    expect(e("cambio-de-forma")).toBe("al-alcance");
    expect(e("rastrear:lectura")).toBe("tienes");
    expect(e("rastrear:cuerda")).toBe("al-alcance");
    expect(e("aire-de-las-cumbres")).toBe("lejos");
  });

  it("la tabla periódica de los hechizos: cuatro bloques (Estado, Mundo, Cuerpo, Elementos), ninguna casilla repetida", () => {
    const t = tablaDeFormacion(nodos, ["estado", "mundo", "cuerpo", "elementos"]);
    expect(t.casillas).toHaveLength(nodos.length);
    const k = t.casillas.map((c) => `${c.col},${c.fila}`);
    expect(new Set(k).size).toBe(k.length);
    expect(t.cols).toBeLessThanOrEqual(24);
    expect(t.filas).toBeLessThanOrEqual(10);
  });
});
