import { describe, expect, it } from "vitest";
import { INTERIORES, SALAS_A_LA_VEZ, enLocal, enPlano, enTramo, type InteriorEdificio } from "./interior-edificio";
import { SALAS_INTERIORES, SALAS_INTERIOR_SAB002, SALAS_INTERIOR_SAB006, sueloSala, techoSala } from "./salas-interiores";

const TODOS = Object.values(INTERIORES);
/** Everywhere she walks from the way in, a short step at a time (longer in the Matriz's wide halls), a little clear round her. */
const pasoDe = (e: InteriorEdificio): number => (e.id === "SAB-003" ? 0.6 : 0.3);
function andado(e: InteriorEdificio, abierta?: (id: string) => boolean): Map<string, { x: number; y: number; h: number }> {
  const PASO = pasoDe(e);
  const pisa = (x: number, y: number, pies: number): number | undefined => {
    const h = e.suelo(x, y, pies, abierta);
    if (h === undefined || Math.abs(h - pies) > 0.6) return undefined;
    for (const [u, v] of [[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]] as const) if (e.suelo(x + u, y + v, pies, abierta) === undefined) return undefined;
    return h;
  };
  const visto = new Map([["0,0,0", { x: e.entrada.x, y: e.entrada.y, h: 0 }]]);
  const cola = [{ i: 0, j: 0, h: 0 }];
  for (const c of cola)
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const [i, j] = [c.i + di, c.j + dj];
      const p = { x: e.entrada.x + i * PASO, y: e.entrada.y + j * PASO };
      if (visto.has(`${i},${j},${Math.round(c.h)}`)) continue;
      const h = pisa(p.x, p.y, c.h);
      if (h === undefined || h > 0.5) continue; // the ground floor is enough: the galleries go up from it
      visto.set(`${i},${j},${Math.round(h)}`, { ...p, h });
      cola.push({ i, j, h });
    }
  return visto;
}

describe("el interior de cada edificio: sus salas unidas por pasillos", () => {
  it("cada edificio con salas tiene el suyo, con todas ellas", () => {
    const salas = [...SALAS_INTERIORES, ...SALAS_INTERIOR_SAB002, ...SALAS_INTERIOR_SAB006].map((s) => s.id).sort();
    expect(TODOS.flatMap((e) => e.salas.map((s) => s.sala.id)).sort()).toEqual(salas);
    for (const e of TODOS) expect(new Set(e.salas.map((s) => s.sala.edificio)).size, e.id).toBe(1);
  });

  // Berón 2026-12-26: «me ha dejado en una sala sin forma de ir a las demás salas… se deben revisar todos los edificios
  // para que sea posible recorrer todas sus salas».
  for (const e of TODOS)
    it(`${e.id}: desde la entrada se llega andando a todas sus salas`, () => {
      const PASO = pasoDe(e);
      const pasos = [...andado(e).values()];
      for (const s of e.salas) {
        const suyos = pasos.filter((p) => e.en(p.x, p.y) === s);
        // Well into it, not only its threshold: a good part of the floor she can stand on.
        let suelo = 0;
        const R = s.fuera;
        for (let x = -R; x <= R; x += PASO) for (let y = -R; y <= R; y += PASO) if (sueloSala(s.sala, x, y, 0) === 0) suelo++;
        expect(suyos.length / suelo, s.sala.id).toBeGreaterThan(0.25);
      }
    });

  it("se entra y se sale por un solo sitio, y lejos de él no hay botón", () => {
    for (const e of TODOS) {
      expect(e.enSalida(e.entrada.x, e.entrada.y), e.id).toBe(true);
      expect(e.suelo(e.entrada.x, e.entrada.y), e.id).toBe(0);
      expect(e.salas.filter((s) => e.enSalida(s.x, s.y)), e.id).toHaveLength(0);
      expect(e.enSalida(e.entrada.x, e.entrada.y, 5), e.id).toBe(false); // on a gallery over it
    }
  });

  it("ninguna sala pisa a otra, y ningún pasillo atraviesa una sala que no une", () => {
    for (const e of TODOS) {
      for (const a of e.salas)
        for (let x = -a.fuera; x <= a.fuera; x += 0.5)
          for (let y = -a.fuera; y <= a.fuera; y += 0.5) {
            if (sueloSala(a.sala, x, y, 0) === undefined) continue;
            const p = enPlano(a, { x, y });
            for (const b of e.salas) if (b !== a) expect(e.en(p.x, p.y) === b, `${a.sala.id} y ${b.sala.id}`).toBe(false);
            for (const t of e.tramos) if (enTramo(t, p.x, p.y) && !t.extremos.some((q) => q?.sala === a.sala.id)) throw new Error(`${e.id}: un pasillo pisa ${a.sala.id}`);
          }
    }
  });

  it("solo están puestas la sala donde está y las contiguas: las que se ven por sus puertas, nunca más de unas pocas", () => {
    for (const e of TODOS) {
      for (const s of e.salas) {
        const c = e.cercanas(s.x, s.y);
        expect(c[0], s.sala.id).toBe(s);
        expect(c.length, s.sala.id).toBeLessThanOrEqual(SALAS_A_LA_VEZ);
        for (const t of e.tramos) {
          const [a, b] = t.extremos;
          const otra = a?.sala === s.sala.id ? b?.sala : b?.sala === s.sala.id ? a?.sala : undefined;
          if (otra) expect(c.some((q) => q.sala.id === otra), `${s.sala.id} → ${otra}`).toBe(true);
        }
      }
      // All along each corridor, the rooms at its ends are on.
      for (const t of e.tramos) for (const p of t.eje) for (const x of t.extremos) if (x && t.extremos[0] && t.extremos[1]) expect(e.cercanas(p.x, p.y).some((s) => s.sala.id === x.sala), `${e.id} ${x.sala}`).toBe(true);
    }
  });

  it("una sala que aún no ha llegado tiene su puerta cerrada: no se entra en ella", () => {
    for (const e of TODOS.filter((q) => q.id !== "SAB-003")) {
      const cerrada = e.salas.find((s) => e.en(e.entrada.x, e.entrada.y) !== s)!;
      const pasos = [...andado(e, (id) => id !== cerrada.sala.id).values()];
      expect(pasos.some((p) => e.en(p.x, p.y) === cerrada), cerrada.sala.id).toBe(false);
    }
  });

  it("si la deja el Mapa en una sala que tarda en llegar, anda por ella, con las puertas cerradas", () => {
    for (const e of TODOS)
      for (const s of e.salas) {
        const l = e.llegada(s.sala.id)!;
        const pisa = (x: number, y: number): boolean => e.suelo(x, y, 0, () => false) !== undefined;
        expect(pisa(l.x, l.y), s.sala.id).toBe(true);
        expect([0, 1, 2, 3].filter((k) => pisa(l.x + 0.4 * Math.cos((k * Math.PI) / 2), l.y + 0.4 * Math.sin((k * Math.PI) / 2))).length, s.sala.id).toBeGreaterThan(1);
        for (const h of s.huecos) {
          const p = enPlano(s, { x: h.desde.x + h.dir.x * h.muro, y: h.desde.y + h.dir.y * h.muro });
          expect(pisa(p.x, p.y), s.sala.id).toBe(false);
        }
      }
  });

  it("volando en un pasillo o en una puerta, hasta su techo, sigue teniendo el suelo debajo: puede bajar y seguir", () => {
    const COLGADA = 1.9; // Paseo: her eyes, 1.6 m up, stop 0.3 m under the ceiling
    for (const e of TODOS)
      for (const t of e.tramos)
        for (let i = 1; i < t.eje.length; i++)
          for (let k = 0; k <= 1; k += 0.1) {
            const [a, b] = [t.eje[i - 1]!, t.eje[i]!];
            const p = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
            expect(e.suelo(p.x, p.y, e.techo(p.x, p.y) - COLGADA), `${e.id} ${p.x.toFixed(1)}, ${p.y.toFixed(1)}`).toBeDefined();
          }
  });

  it("la cámara no sale de los muros ni pasa el techo, en las salas y en los pasillos", () => {
    for (const e of TODOS)
      for (const p of [...e.tramos.flatMap((t) => t.eje), ...e.salas.map((s) => enPlano(s, s.sala.llegada))])
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const c = e.camara({ ...p, z: 1.6 }, { x: p.x + Math.cos(a) * 5, y: p.y + Math.sin(a) * 5, z: 3.4 });
          const en = e.en(c.x, c.y); // (over a doorway, still under its room's ceiling)
          const q = en && enLocal(en, c.x, c.y);
          expect(c.z, e.id).toBeLessThanOrEqual(Math.max(e.techo(c.x, c.y), q ? techoSala(en.sala, q.x, q.y) : 0));
          expect(e.salas.some((s) => { const q = enLocal(s, c.x, c.y); return Math.hypot(q.x, q.y) < s.fuera; }) || e.tramos.some((t) => enTramo(t, c.x, c.y, 0.1)), e.id).toBe(true);
        }
  });
});
