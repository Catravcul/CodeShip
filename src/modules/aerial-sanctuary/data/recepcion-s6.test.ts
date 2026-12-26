import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { AIRE_REINO, DISTANCIA_STARSHIP_M, DRAGON_EN_EL_REINO_MS, FLUJO, FRENADO_REINO, PISOS_TORRE, RECEPCION, RETOS_RECEPCION } from "./recepcion-s6";
import { PISOS_LANZACOHETES } from "./lanzacohetes";
import { CENTRO_NUBES, MOLINOS_REINO, SITIO_LIBRE_T107, centroEstructura, sitioMolino } from "./pisos-nube";
import { FLOOR_PLANS } from "@modules/sanctuary-one/data/floors";
import { model } from "@modules/sanctuary-one/data/catalog";
import { MIN_SCORE, realism } from "@modules/sanctuary-one/data/realismo";
import { retoWord } from "@modules/chores/domain/palabra";
import { procedureReto } from "@modules/sanctuary-one/application/challenges";

const N = buildLayout(1.5, "nubes");

describe("la recepción del 6 en el reino (D140, T107)", () => {
  it("lo que faltaba, con sus números: a 40 km ni un paracaídas ni una caída frenada por el aire llegan; la torre sí", () => {
    expect(AIRE_REINO).toBeLessThan(RECEPCION.densidadMarte.value);
    expect(DRAGON_EN_EL_REINO_MS).toBeGreaterThan(100);
    expect(FRENADO_REINO.vTerminal).toBeGreaterThan(900);
    expect(DISTANCIA_STARSHIP_M).toBeGreaterThan(2000);
    expect(RECEPCION.torreM.value).toBe(146);
  });
  it("el flujo en los dos sentidos, cada paso con su etiqueta", () => {
    expect(FLUJO.filter((f) => f.sentido === "subida").length).toBeGreaterThanOrEqual(6);
    expect(FLUJO.filter((f) => f.sentido === "bajada").length).toBeGreaterThanOrEqual(5);
    for (const f of FLUJO) expect(["real", "en-desarrollo", "ficcion", "nuestro"]).toContain(f.etiqueta);
  });
  it("D139: los pisos nuevos, en el lanzacohetes (los dos libres de la 39A y los cuatro de la torre de la Starship), ninguno vacío", () => {
    const names = PISOS_LANZACOHETES.flat().map((f) => f.name);
    expect(names.some((n) => /Piso libre/.test(n))).toBe(false);
    expect(names).toEqual(expect.arrayContaining(["Sala de integración de cargas", "Almacén de recepción"]));
    const P = N.recepcion!;
    expect(P.arbol.towers).toHaveLength(2);
    expect(P.arbol.towers.flatMap((t) => t.floors.map((f) => f.name))).toEqual(PISOS_TORRE.flat().map((f) => f.name));
    for (const f of [...PISOS_LANZACOHETES.flat(), ...PISOS_TORRE.flat()]) if (f.furnish) expect(FLOOR_PLANS.has(f.furnish), f.furnish).toBe(true);
    // Every floor of the kingdom on a molino or the launch pad: the tower's are the launch pad's.
    for (const t of N.hollow.s1.towers) expect(MOLINOS_REINO.some((m) => m.id === t.id), t.id).toBe(true);
  }, 30000);
  it("su equipo pasa la revisión de realismo (80 puntos, nada en el aire)", () => {
    const ids = new Set(["integracion-cargas", "almacen-recepcion", "control-captura", "muestras-s6", "taller-naves-s6", "fab-estructuras", "fab-motores", "fab-compuestos", "fab-ait"].flatMap((f) => FLOOR_PLANS.get(f)!.items.map((i) => i.model)));
    const low = [...ids].map((id) => ({ id, r: realism(model(id)) })).filter(({ r }) => r.score < MIN_SCORE || r.floating > 0);
    expect(low.map(({ id, r }) => `${id} (${r.score}: ${r.notes.join(", ")})`)).toEqual([]);
    expect(ids.has("rec-dragon-carga") && ids.has("rec-guantera-n2") && ids.has("rec-raptor-soporte")).toBe(true);
    // D160 (T123): the factory's real equipment.
    for (const id of ["fab-horno-vim", "fab-anillo-starship", "fab-impresora-metal", "fab-autoclave", "fab-camara-tvac", "fab-mesa-vibracion"]) expect(ids.has(id), id).toBe(true);
  });
  it("la torre de la Starship, fuera de la isla (D144: sus columnas suben del mar), a más de 300 m de todo edificio-árbol y de las otras estructuras", () => {
    const c = centroEstructura("recepcion");
    // D144 (T109): out of T107's room (inside it, its columns came up from the island's slope), on the structures' ring.
    expect(Math.hypot(c.x - SITIO_LIBRE_T107.x, c.z - SITIO_LIBRE_T107.z)).toBeGreaterThan(SITIO_LIBRE_T107.r);
    const lc = N.lanzacohetes!.cohete;
    expect(Math.hypot(lc.x - c.x, lc.z - c.z)).toBeGreaterThan(300);
    for (const m of MOLINOS_REINO) {
      const s = sitioMolino(m.id);
      expect(Math.hypot(s.x - c.x, s.z - c.z), m.id).toBeGreaterThan(300 + 80);
    }
    for (const e of N.nubes!.estructuras) if (e.id !== "recepcion" && e.id !== "pista") expect(Math.hypot(e.x - c.x, e.z - c.z), e.id).toBeGreaterThan(300);
    expect(Math.hypot(c.x - CENTRO_NUBES.x, c.z - CENTRO_NUBES.z)).toBeGreaterThan(300);
    const P = N.recepcion!;
    expect(P.cubiertaY).toBe(N.lanzacohetes!.cubiertaY);
    expect(N.props.some((p) => p.kind === "starship-torre" && p.size?.y === 146)).toBe(true);
    expect(N.props.some((p) => p.kind === "starship-pila") && N.props.some((p) => p.kind === "starship-nave")).toBe(true);
  }, 30000);
  it("en el Mapa, con su «Ir», y sus retos con el botón naranja (una palabra cada uno)", () => {
    const a = N.areas.find((q) => q.id === "recepcion:cubierta")!;
    expect(a.label).toMatch(/torre de la Starship/);
    expect(N.graph.points.some((p) => p.id === a.point && p.fly)).toBe(true);
    for (const id of ["recepcion-captura", "recepcion-losetas", "recepcion-lanzar", "recepcion-integracion", "recepcion-almacen"]) {
      const m = N.machines.find((q) => q.id === id);
      expect(m?.reto, id).toBe(id);
      expect(RETOS_RECEPCION[id], id).toBeDefined();
    }
    const words = Object.values(RETOS_RECEPCION).map((q) => retoWord({ ...procedureReto(q).chore, ...procedureReto(q) }));
    for (const w of words) expect(w).not.toBe("Reto");
    expect(new Set(words).size).toBe(words.length);
  }, 30000);
});
