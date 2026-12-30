import { describe, expect, it } from "vitest";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { edificiosPolares, SITIOS_POLARES } from "../data/polares";
import { respiraderos } from "./habitats";
import { bordeAlkefjellet, cresta, enCharca, lugar } from "./hielo";
import { hogaresPolo } from "./hogares";
import { ARBOL_CARNIVORO, CELDAS_POLARES, COLONIA_ADELIA, COLONIA_EMPERADOR, FAMILIAS_RESERVAS, PENDIENTES_MATRIZ, POSADERO_PETREL, VENTISQUERO_SILVESTRE, celdaEn, celdaPolar, nidosAdelia, type CeldaId } from "./reservas-polares";

const lejos = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);
const EP = edificiosPolares();

describe("las reservas de la matriz de hábitats (cast-love/earth/ice, Matriz-habitats-y-especies_v01)", () => {
  it("son las celdas de la matriz y de la zonificación v04, cada una con sus especies", () => {
    expect(CELDAS_POLARES.map((c) => c.id).sort()).toEqual((["A1a", "A1b", "A1c", "A2", "M1", "M2", "M3", "T1", "T2", "W1"] satisfies CeldaId[]).sort());
    const de = (id: CeldaId): string => celdaPolar(id).especies.join(", ").toLowerCase();
    expect(de("M1")).toContain("ballena jorobada");
    expect(de("M2")).toContain("foca de weddell");
    expect(de("M3")).toContain("morsa");
    expect(de("T1")).toContain("buey almizclero");
    expect(de("A1b")).toContain("adelia");
    expect(de("A1c")).toContain("emperador");
    expect(de("W1")).toContain("árbol carnívoro de hielo");
    expect(de("W1")).toContain("arañas de las nieves");
    for (const c of CELDAS_POLARES) {
      expect(c.rasgos.length, c.id).toBeGreaterThan(20);
      expect(c.regla.length, c.id).toBeGreaterThan(20);
    }
  });

  it("las reservadas (T1, T2, M2, M3, A1 y W1: regla 1) no tienen dentro edificio, claro, muelle ni estación; el estrecho y los icebergs de visita no se reservan", () => {
    const reservadas = CELDAS_POLARES.filter((c) => c.reservada).map((c) => c.id).sort();
    expect(reservadas).toEqual(["A1a", "A1b", "A1c", "M2", "M3", "T1", "T2", "W1"]);
    for (const c of CELDAS_POLARES.filter((q) => q.reservada)) {
      for (const cl of EP.claros) expect(lejos(c, cl), `${c.id} y un claro`).toBeGreaterThan(c.r + cl.r);
      for (const e of EP.estaciones) expect(lejos(c, e), `${c.id} y ${e.id}`).toBeGreaterThan(c.r);
    }
  });

  it("lo que la matriz deja pendiente no tiene celda: pulpo, lemming, búho nival, foca leopardo y bosque de algas", () => {
    expect(PENDIENTES_MATRIZ.map((p) => p.que).sort()).toEqual(["bosque de algas australes", "búho nival", "foca leopardo", "lemming", "pulpo"]);
    const todo = CELDAS_POLARES.flatMap((c) => c.especies).join(" ").toLowerCase();
    for (const p of PENDIENTES_MATRIZ) expect(todo, p.que).not.toContain(p.que);
  });

  it("la celda de un punto es la más pequeña que lo tiene: en la colonia de Adelia, A1b y no la playa de las morsas", () => {
    expect(celdaEn(COLONIA_ADELIA.x, COLONIA_ADELIA.z)?.id).toBe("A1b");
    expect(celdaEn(COLONIA_EMPERADOR.x, COLONIA_EMPERADOR.z)?.id).toBe("A1c");
    expect(celdaEn(ARBOL_CARNIVORO.x, ARBOL_CARNIVORO.z)?.id).toBe("W1");
    expect(celdaEn(SITIOS_POLARES[0]!.x, SITIOS_POLARES[0]!.z)?.reservada ?? false).toBe(false);
  });
});

describe("lo nuevo se puede visitar", () => {
  it("cada familia, cada nido y la celda del árbol quedan dentro de la calma del polo (más allá, la ventisca empuja de vuelta)", () => {
    const calma = (q: { x: number; z: number }, r = 0): boolean => Math.hypot(q.x - LIMITE_POLO.centro.x, q.z - LIMITE_POLO.centro.z) + r < LIMITE_POLO.radioCalma - 15;
    for (const f of FAMILIAS_RESERVAS) expect(calma(f, 9), f.especie).toBe(true);
    for (const n of nidosAdelia()) expect(calma(n, n.r)).toBe(true);
    expect(calma(ARBOL_CARNIVORO, ARBOL_CARNIVORO.r)).toBe(true);
    expect(calma(COLONIA_EMPERADOR, COLONIA_EMPERADOR.r)).toBe(true);
    expect(calma(POSADERO_PETREL, POSADERO_PETREL.r)).toBe(true);
  });

  it("el ventisquero del casquete no pisa una charca, ni la celda del árbol, ni el posadero", () => {
    const V = VENTISQUERO_SILVESTRE;
    for (let a = 0; a < 16; a++)
      for (const k of [0, 0.5, 1]) {
        const [x, z] = [V.x + Math.cos(a * 0.3927) * V.largo * k, V.z + Math.sin(a * 0.3927) * V.ancho * k];
        expect(lugar(x, z)).toBe("banquisa");
        expect(enCharca(x, z)).toBe(false);
      }
    expect(lejos(V, ARBOL_CARNIVORO)).toBeGreaterThan(ARBOL_CARNIVORO.r + V.largo);
    expect(lejos(V, POSADERO_PETREL)).toBeGreaterThan(POSADERO_PETREL.r + V.largo);
    expect(lejos(V, celdaPolar("W1"))).toBeLessThan(celdaPolar("W1").r);
  });

  it("la celda del árbol, el posadero y la colonia del emperador están sobre hielo fijo y fuera de las charcas de deshielo del verano", () => {
    for (const [c, radios] of [[ARBOL_CARNIVORO, [0, 8, 16, ARBOL_CARNIVORO.r]], [POSADERO_PETREL, [0, POSADERO_PETREL.r]], [COLONIA_EMPERADOR, [0, 6, COLONIA_EMPERADOR.r]]] as const)
      for (let a = 0; a < 16; a++)
        for (const r of radios) {
          const [x, z] = [c.x + Math.cos(a * 0.3927) * r, c.z + Math.sin(a * 0.3927) * r];
          expect(lugar(x, z)).toBe("banquisa");
          expect(enCharca(x, z)).toBe(false);
        }
  });
});

describe("las dos colonias de pingüinos, cada una en la suya (A1: «ocupan colonias distintas»)", () => {
  it("Adelia: en la grava de Torellneset, lejos del descansadero de las morsas y del acantilado, con sus nidos de guijarros en anillo sin pisarse", () => {
    const nidos = nidosAdelia();
    expect(lugar(COLONIA_ADELIA.x, COLONIA_ADELIA.z)).toBe("playa");
    expect(nidos.length).toBeGreaterThanOrEqual(9);
    for (const n of nidos) expect(lugar(n.x, n.z), `nido ${n.x.toFixed(0)},${n.z.toFixed(0)}`).toBe("playa");
    for (const [i, a] of nidos.entries()) for (const b of nidos.slice(i + 1)) expect(lejos(a, b)).toBeGreaterThan(a.r + b.r);
    const morsas = hogaresPolo().find((h) => h.especie === "morsa")!;
    const playa = morsas.fuera.find((f) => f.modo === "cerca")! as { x: number; z: number };
    expect(lejos(COLONIA_ADELIA, playa)).toBeGreaterThan(150);
    expect(bordeAlkefjellet(COLONIA_ADELIA.z) - COLONIA_ADELIA.x).toBeLessThan(0); // (east of the cliff's foot line: not Alkefjellet)
    expect(lejos(COLONIA_ADELIA, celdaPolar("A1a"))).toBeGreaterThan(600);
  });

  it("emperador: en hielo fijo (no en un témpano), al abrigo de una cresta, sin nidos, lejos de los respiraderos y de la grava", () => {
    for (let a = 0; a < 8; a++) expect(lugar(COLONIA_EMPERADOR.x + Math.cos(a * 0.785) * COLONIA_EMPERADOR.r, COLONIA_EMPERADOR.z + Math.sin(a * 0.785) * COLONIA_EMPERADOR.r)).toBe("banquisa");
    let abrigo = 0;
    for (let a = 0; a < 16; a++) for (const r of [16, 20, 24, 28]) abrigo = Math.max(abrigo, cresta(COLONIA_EMPERADOR.x + Math.cos(a * 0.3927) * r, COLONIA_EMPERADOR.z + Math.sin(a * 0.3927) * r));
    expect(abrigo).toBeGreaterThan(0.8);
    for (const h of respiraderos()) expect(lejos(COLONIA_EMPERADOR, h)).toBeGreaterThan(40);
    expect(lejos(COLONIA_EMPERADOR, COLONIA_ADELIA)).toBeGreaterThan(300);
    expect(COLONIA_EMPERADOR.nidos).toBe(0);
  });

  it("una familia por especie, como en el polo: Adelia con sus dos pollos, el emperador con el suyo sobre los pies del padre", () => {
    const de = (especie: string) => FAMILIAS_RESERVAS.find((f) => f.especie === especie)!;
    expect(FAMILIAS_RESERVAS.map((f) => f.especie).sort()).toEqual(["abeja-nieves", "arana-nieves", "petrel-niveo", "pinguino", "pinguino-emperador"]);
    expect(new Set(FAMILIAS_RESERVAS.map((f) => f.especie)).size).toBe(FAMILIAS_RESERVAS.length);
    expect(de("pinguino").miembros.map((m) => m.rol)).toEqual(["madre", "padre", "pollo", "pollo"]);
    expect(de("pinguino").celda).toBe("A1b");
    expect(de("pinguino").procede).toBe("antártico");
    expect(de("pinguino-emperador").miembros.map((m) => m.rol)).toEqual(["padre", "madre", "pollo"]);
    expect(de("pinguino-emperador").celda).toBe("A1c");
    for (const f of FAMILIAS_RESERVAS) {
      expect(f.fuente.length, f.especie).toBeGreaterThan(20);
      expect(lejos(f, celdaPolar(f.celda)), f.especie).toBeLessThan(celdaPolar(f.celda).r);
      for (const m of f.miembros) expect(m.escala).toBeGreaterThan(0);
    }
    // No kind of the polo's own families is doubled here.
    for (const h of hogaresPolo()) expect(FAMILIAS_RESERVAS.some((f) => f.especie === h.especie), h.especie).toBe(false);
  });
});

describe("el hielo silvestre (W1) y la celda del árbol carnívoro", () => {
  it("en hielo fijo apartado del núcleo: lejos de todo edificio, sin torres ni estaciones", () => {
    const w = celdaPolar("W1");
    expect(lugar(w.x, w.z)).toBe("banquisa");
    for (const s of SITIOS_POLARES) expect(lejos(w, s), s.id).toBeGreaterThan(300);
  });

  it("el árbol, sus abejas y sus arañas, en su propia celda: dentro de W1, aislada de los hogares y los respiraderos de los demás", () => {
    const w = celdaPolar("W1");
    expect(lejos(ARBOL_CARNIVORO, w) + ARBOL_CARNIVORO.r).toBeLessThan(w.r);
    for (const h of hogaresPolo()) expect(lejos(ARBOL_CARNIVORO, h), h.especie).toBeGreaterThan(150);
    for (const h of respiraderos()) expect(lejos(ARBOL_CARNIVORO, h)).toBeGreaterThan(150);
    for (const f of FAMILIAS_RESERVAS.filter((q) => q.especie === "abeja-nieves" || q.especie === "arana-nieves")) {
      expect(lejos(f, ARBOL_CARNIVORO), f.especie).toBeLessThan(ARBOL_CARNIVORO.r);
      expect(f.procede).toBe("ficción");
    }
    // The petrels' perch is in W1 but outside the tree's cell.
    expect(lejos(POSADERO_PETREL, ARBOL_CARNIVORO)).toBeGreaterThan(ARBOL_CARNIVORO.r + POSADERO_PETREL.r);
    expect(lejos(POSADERO_PETREL, w)).toBeLessThan(w.r);
  });
});
