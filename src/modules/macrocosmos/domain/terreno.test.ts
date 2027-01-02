import { describe, expect, it } from "vitest";
import { COMANDANTE, HABITATS, MAPA } from "../data/mapa";
import { RADIO } from "../data/partida";
import { energiaManada, nivelGrupo } from "../data/grupos-fauna";
import { COLOR_NIVEL_FAUNA, MANADA_DESDE, NIVELES_FAUNA, SANTUARIOS_GUERRA, claseFauna } from "../data/santuarios-guerra";
import { ALIMENTACION } from "@modules/fauna/data/morfologia/alimentacion";
import { GRUPOS_REALES } from "@modules/fauna/data/grupos-reales";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import { FaunaCampo } from "./fauna-campo";
import { terrenoDe } from "./partida";
import { AGUA, BOSQUE, LIBRE, MONTANA, SECO, SUBTERRANEO, SUMERGIDO, Terreno, solaresPunto } from "./terreno";

const CUANTOS = [2, 3, 4, 5, 6, 7, 8];
const terrenos = new Map(CUANTOS.map((n) => [n, new Terreno(n)]));
const cada = (f: (t: Terreno, n: number) => void) => terrenos.forEach((t, n) => f(t, n));
const d = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe("el mapa de la guerra (Berón 2026-12-27)", () => {
  it("nadie va recto a la base de otro: hay monte o bosque en medio, y el camino da un rodeo", () => {
    cada((t, n) => t.bases.forEach((b, i) => {
      const otra = t.bases[(i + 1) % n]!;
      expect(t.recto(b.x, b.z, otra.x, otra.z, true), `${n}`).toBe(false);
      const pie = t.distancia(b.x, b.z, otra);
      expect(pie, `${n}`).toBeLessThan(Infinity);
      expect(pie / d(b, otra), `${n}`).toBeGreaterThan(1.05);
    }));
  });
  it("hay más de una vía: cerrado cualquier punto clave, se sigue llegando", () => {
    for (const n of [2, 3, 4, 8]) {
      const t = terrenos.get(n)!;
      for (const p of t.puntos) {
        const sin: Terreno = Object.assign(Object.create(Terreno.prototype), { ...t, celdas: t.celdas.slice(), campos: new Map() });
        for (let j = 0; j < t.lado; j++) for (let i = 0; i < t.lado; i++) if (Math.hypot(t.medio(i) - p.x, t.medio(j) - p.z) < COMANDANTE.claroM) sin.celdas[j * t.lado + i] = MONTANA;
        expect(sin.distancia(t.bases[0]!.x, t.bases[0]!.z, t.bases[1]!), `${n}: ${p.x}, ${p.z}`).toBeLessThan(Infinity);
      }
    }
  }, 20000);
  it("a todo lo abierto se llega andando, y hay montes, bosques y campo de sobra", () => {
    cada((t, n) => {
      const c = t.campoA(t.bases[0]!.x, t.bases[0]!.z);
      const cuenta = [0, 0, 0, 0, 0];
      t.celdas.forEach((v, k) => {
        cuenta[v]!++;
        if (v === LIBRE) expect(c[k]).toBeGreaterThanOrEqual(0);
      });
      const total = (Math.PI * t.radio ** 2) / MAPA.celdaM ** 2;
      expect(cuenta[LIBRE]! / total, `${n}`).toBeGreaterThan(0.3);
      expect(cuenta[LIBRE]! / total, `${n}`).toBeLessThan(0.75);
      expect(cuenta[BOSQUE]! / total, `${n}`).toBeGreaterThan(0.07);
    });
  });
  it("es el mismo para todos: cada bando tiene sus puntos clave igual de lejos", () => {
    cada((t, n) => {
      const cerca = t.bases.map((b, i) => Math.min(...solaresPunto(t.puntos[1 + i]!).map((q) => t.distancia(q.x, q.z, b))));
      expect(Math.max(...cerca) - Math.min(...cerca), `${n}`).toBeLessThan(16);
    });
  });
  it("los puntos clave se reparten: dos en tierra de cada bando, con su claro entero, y el del centro de nadie", () => {
    for (let n = 2; n <= 8; n++) {
      const t = new Terreno(n);
      expect(t.ladoPunto(0), `${n} bandos`).toBeUndefined();
      const suyos = Array<number>(n).fill(0);
      t.puntos.forEach((q, k) => {
        if (!k) return;
        const lado = t.ladoPunto(k)!;
        suyos[lado]!++;
        // The land says the same, at its middle and at its plots (what is drawn and what it brings go by it).
        for (const s of [q, ...solaresPunto(q)]) expect(t.dueno(s.x, s.z), `${n} bandos, punto ${k}`).toBe(lado);
      });
      expect(suyos, `${n} bandos`).toEqual(Array<number>(n).fill(2));
    }
  });
  it("el comandante del agua es mayor que cualquier edificio, y sus solares caben a su alrededor sin pisarse", () => {
    expect(COMANDANTE.radioM).toBeGreaterThan(Math.max(...Object.values(RADIO)));
    const mayor = Math.max(...Object.entries(RADIO).filter(([k]) => k !== "principal").map(([, r]) => r));
    cada((t, n) => {
      const todos = t.puntos.flatMap(solaresPunto);
      todos.forEach((s, i) => {
        expect(t.libre(s.x, s.z)).toBe(true);
        for (const b of t.bases) expect(d(s, b), `${n}`).toBeGreaterThan(MAPA.claroBaseM + mayor);
        for (const o of todos.slice(i + 1)) expect(d(s, o), `${n}`).toBeGreaterThan(mayor * 2 + 2);
      });
    });
  });
});

describe("la tierra de cañones (el reino de las nubes, Berón 2026-12-27: montañosa, pero accesible para todos)", () => {
  it("cierra con roca casi todo lo que era bosque de los suyos, sin tocar por dónde se anda", () => {
    for (const n of [2, 5]) {
      const t = terrenos.get(n)!;
      const c = new Terreno(n, new Set([0]));
      let bosque = 0;
      let roca = 0;
      t.celdas.forEach((v, k) => {
        const [x, z] = [t.medio(k % t.lado), t.medio(Math.floor(k / t.lado))];
        if (v === c.celdas[k]) return void (v === BOSQUE && t.dueno(x, z) === 0 && bosque++);
        expect([v, c.celdas[k]], `${n}`).toEqual([BOSQUE, MONTANA]);
        expect(t.dueno(x, z), `${n}`).toBe(0);
        roca++;
      });
      expect(roca, `${n}`).toBeGreaterThan(bosque * 2);
      expect(bosque, `${n}: quedan pinos`).toBeGreaterThan(0);
    }
  });
});

describe("la barrera natural entre el agua y el aire (Berón 2026-12-27)", () => {
  const casos = [[2, [0]], [2, [1]], [3, [0, 1]], [5, [2]], [8, [0, 1, 4]]] as const;
  it("la tierra de los de agua queda sumergida, con sus bases, sus puntos clave y sus hábitats enteros; la de los demás y el centro, en seco", () => {
    for (const [n, aguas] of casos) {
      const t = new Terreno(n, new Set(), new Set<number>(aguas));
      const mar = new Set<number>(aguas);
      expect(t.barrera).toBe(true);
      t.bases.forEach((b, i) => expect(t.bajoAgua(b.x, b.z), `${n}: base ${i}`).toBe(mar.has(i)));
      t.puntos.forEach((q, k) => {
        for (const s of [q, ...solaresPunto(q)]) expect(t.bajoAgua(s.x, s.z), `${n}: punto ${k}`).toBe(k > 0 && mar.has(t.ladoPunto(k)!));
      });
      t.deHabitat.forEach((v, k) => v && expect(t.mar[k]).toBe(+mar.has(t.habitats[v - 1]!.lado)));
    }
  });
  it("no cambia por dónde se anda, ni lo que se ve: solo el bosque de la frontera es arrecife, y se cruza en los dos sentidos", () => {
    for (const [n, aguas] of casos) {
      const seco = terrenos.get(n)!;
      const t = new Terreno(n, new Set(), new Set<number>(aguas));
      let pasos = 0;
      t.celdas.forEach((v, k) => {
        if (v !== seco.celdas[k]) expect([seco.celdas[k], v], `${n}`).toEqual([BOSQUE, MONTANA]);
        // Right at the border there is no wood, but there is where to go through.
        for (const o of [k + 1, k + t.lado]) if (o % t.lado && o < t.mar.length && t.mar[o] !== t.mar[k]) {
          expect(v, `${n}`).not.toBe(BOSQUE);
          expect(t.celdas[o], `${n}`).not.toBe(BOSQUE);
          if (v === LIBRE && t.celdas[o] === LIBRE) pasos++;
        }
      });
      expect(pasos, `${n}`).toBeGreaterThan(4);
      const [a, b] = [t.bases[aguas[0]]!, t.bases[t.bases.findIndex((_, i) => !(aguas as readonly number[]).includes(i))]!];
      expect(t.distancia(a.x, a.z, b)).toBe(seco.distancia(a.x, a.z, b));
      expect(t.distancia(b.x, b.z, a)).toBe(seco.distancia(b.x, b.z, a));
    }
  });
  it("los animales no la cruzan, tampoco tras quien los reta", () => {
    const t = terrenoDe(["fondo", "sabana"]);
    const fauna = new FaunaCampo(t, ["fondo", "sabana"]);
    for (const m of fauna.manadas) for (const b of t.bases) expect(fauna.pisa(m, b.x, b.z), m.especie).toBe(m.donde !== "agua" && b === t.bases[m.casa.lado]);
  });
  it("entre dos del mismo medio no hay barrera", () => {
    const todo = new Terreno(3, new Set(), new Set([0, 1, 2]));
    expect(todo.barrera).toBe(false);
    expect(todo.mar.every((v) => v === 1)).toBe(true);
    expect(todo.celdas).toEqual(terrenos.get(3)!.celdas);
    const nada = terrenos.get(3)!;
    expect(nada.barrera).toBe(false);
    expect(nada.mar.some((v) => v)).toBe(false);
  });
});

describe("la tierra de los subterráneos (Berón 2026-12-27: «una barrera que cruzar si le toca con un aire o tierra o agua»)", () => {
  /** n, the sides of the water, and those of the underground. */
  const casos = [[2, [], [0]], [2, [0], [1]], [3, [1], [0]], [3, [], [0, 1]], [6, [0, 3], [1, 4]]] as const;
  it("cada tierra tiene su medio, con sus bases, sus puntos clave y sus hábitats enteros; el centro, al aire", () => {
    for (const [n, aguas, cuevas] of casos) {
      const t = new Terreno(n, new Set(), new Set<number>(aguas), new Set<number>(cuevas));
      const medio = (lado: number | undefined) => (lado === undefined ? SECO : (aguas as readonly number[]).includes(lado) ? SUMERGIDO : (cuevas as readonly number[]).includes(lado) ? SUBTERRANEO : SECO);
      expect(t.barrera).toBe(true);
      t.bases.forEach((b, i) => expect(t.bajo(b.x, b.z), `${n}: base ${i}`).toBe(medio(i)));
      t.puntos.forEach((q, k) => {
        for (const s of [q, ...solaresPunto(q)]) expect(t.bajo(s.x, s.z), `${n}: punto ${k}`).toBe(medio(t.ladoPunto(k)));
      });
      t.deHabitat.forEach((v, k) => v && expect(t.mar[k]).toBe(medio(t.habitats[v - 1]!.lado)));
    }
  });
  it("entre dos medios distintos, sean cuales sean, la frontera es roca con pasos, y se anda por donde siempre", () => {
    for (const [n, aguas, cuevas] of casos) {
      const seco = terrenos.get(n) ?? new Terreno(n);
      const t = new Terreno(n, new Set(), new Set<number>(aguas), new Set<number>(cuevas));
      const pasos = new Map<string, number>();
      t.celdas.forEach((v, k) => {
        if (v !== seco.celdas[k]) expect([seco.celdas[k], v], `${n}`).toEqual([BOSQUE, MONTANA]);
        for (const o of [k + 1, k + t.lado]) if (o % t.lado && o < t.mar.length && t.mar[o] !== t.mar[k]) {
          expect(v, `${n}`).not.toBe(BOSQUE);
          expect(t.celdas[o], `${n}`).not.toBe(BOSQUE);
          const par = [t.mar[k], t.mar[o]].sort().join();
          if (v === LIBRE && t.celdas[o] === LIBRE) pasos.set(par, (pasos.get(par) ?? 0) + 1);
        }
      });
      expect(pasos.get([SECO, SUBTERRANEO].join()), `${n}`).toBeGreaterThan(4);
      for (const b of t.bases) expect(t.distancia(b.x, b.z, t.bases[0]!), `${n}`).toBe(seco.distancia(b.x, b.z, seco.bases[0]!));
    }
  });
  it("entre dos subterráneos no hay barrera", () => {
    const t = new Terreno(2, new Set(), new Set(), new Set([0, 1]));
    expect(t.barrera).toBe(false);
    expect(t.mar.every((v) => v === SUBTERRANEO)).toBe(true);
    expect(t.celdas).toEqual(terrenos.get(2)!.celdas);
  });
});

describe("los hábitats de cada mapa (Berón 2026-12-27; reglas.md §6.5)", () => {
  it("cada santuario recrea un hábitat por hueco del mapa, con sus especies en grupos reales", () => {
    for (const s of SANTUARIOS_GUERRA) {
      expect(s.habitats.length, s.escenario).toBe(HABITATS.huecos.length);
      expect(new Set(s.habitats.map((h) => h.id)).size).toBe(s.habitats.length);
      s.habitats.forEach((h, q) => {
        const hueco = HABITATS.huecos[q]!;
        expect(h.fauna.length, h.id).toBeGreaterThan(0);
        expect(h.fuente, h.id).toMatch(/\.md/);
        for (const f of h.fauna) {
          expect(figuraDeEspecie(f.especie), f.especie).toBeDefined();
          const g = GRUPOS_REALES[f.especie]!;
          expect(f.n, f.especie).toBeGreaterThanOrEqual(g.min);
          expect(f.n, f.especie).toBeLessThanOrEqual(g.max);
          expect(f.crias ?? 0, f.especie).toBeLessThan(f.n);
          const n = nivelGrupo(f, energiaManada(f));
          expect(Number.isInteger(n) && n >= 1 && n <= NIVELES_FAUNA, f.especie).toBe(true);
          // Who hunts is who really tears its prey; who goes in a herd, a group of so many grown ones.
          expect(!!f.caza, f.especie).toBe(ALIMENTACION[f.especie]!.modo === "desgarrar-presa");
          expect(claseFauna(f), f.especie).toBe(f.caza ? "caza" : f.n - (f.crias ?? 0) >= MANADA_DESDE ? "manada" : undefined);
          // In the water only where there is water; on a shore only where there is a core.
          if (f.donde === "agua") expect(hueco.nucleo, h.id).toBe("agua");
          if (f.donde === "orilla") expect(hueco.nucleo, h.id).toBeDefined();
          if (f.visita) expect(s.habitats.some((o) => o.id === f.visita && o !== h), `${f.especie} → ${f.visita}`).toBe(true);
        }
      });
    }
  });
  it("el mapa distingue a los que cazan y a los que van en manada, cada uno con el color de su nivel", () => {
    expect(COLOR_NIVEL_FAUNA).toHaveLength(NIVELES_FAUNA);
    expect(new Set(COLOR_NIVEL_FAUNA).size).toBe(NIVELES_FAUNA);
    const clases = (escenario: string) => SANTUARIOS_GUERRA.find((s) => s.escenario === escenario)!.habitats.flatMap((h) => h.fauna.map((f) => [f.especie, claseFauna(f)]));
    // The Pole (Berón: «los osos polares o las morsas»): bears and foxes hunt; seals, reindeer and walruses go in a herd.
    expect(clases("polo-dragon")).toEqual([["foca-anillada", "manada"], ["oso-polar", "caza"], ["reno", "manada"], ["zorro-artico", "caza"], ["oso-polar", "caza"], ["morsa", "manada"], ["reno", "manada"]]);
    expect(clases("sabana").filter(([, c]) => c === "caza").map(([e]) => e)).toEqual(["leon", "guepardo", "leon"]);
    // The young do not make a herd: a mother warthog with her piglets is neither.
    expect(clases("sabana").find(([e]) => e === "facoquero")![1]).toBeUndefined();
    // On the field, each group says its own.
    const t = terrenos.get(2)!;
    const fauna = new FaunaCampo(t, ["polo-dragon", "sabana"]);
    for (const m of fauna.manadas) expect(["caza", "manada", undefined], m.especie).toContain(m.clase);
    const polo = SANTUARIOS_GUERRA.find((s) => s.escenario === "polo-dragon")!;
    const de = (id: string) => t.habitats.find((h) => h.lado === 0 && h.hueco === polo.habitats.findIndex((x) => x.id === id))!;
    expect(fauna.manadas.filter((m) => m.casa === de("respiradero")).map((m) => m.clase)).toEqual(["manada", "caza"]);
  });
  it("en todo mapa, cada bando tiene en su tierra todos los hábitats, enteros, a los que se llega andando", () => {
    cada((t, n) => {
      expect(t.habitats.length, `${n}`).toBe(n * HABITATS.huecos.length);
      const c = t.campoA(t.bases[0]!.x, t.bases[0]!.z);
      t.habitats.forEach((h, q) => {
        const hueco = HABITATS.huecos[h.hueco]!;
        expect(h.radioM, `${n}`).toBeGreaterThanOrEqual(hueco.radioM * 0.7 - 0.01);
        // Its own land, off every base and every key place.
        t.bases.forEach((b, i) => {
          if (i !== h.lado) expect(d(h, b), `${n}`).toBeGreaterThanOrEqual(d(h, t.bases[h.lado]!) - 0.01);
          expect(d(h, b), `${n}`).toBeGreaterThan(MAPA.claroBaseM + MAPA.muroBaseM + h.radioM);
        });
        for (const p of t.puntos) expect(d(h, p), `${n}`).toBeGreaterThan(COMANDANTE.claroM + h.radioM);
        for (const o of t.habitats.slice(q + 1)) expect(d(h, o), `${n}`).toBeGreaterThan(h.radioM + o.radioM);
        // Open ground one walks to, most of it; and its pool or its rock in the middle.
        let suyas = 0;
        let abiertas = 0;
        t.deHabitat.forEach((v, k) => {
          if (v !== q + 1) return;
          suyas++;
          if (t.celdas[k] === LIBRE && c[k]! >= 0) abiertas++;
        });
        expect(suyas * MAPA.celdaM ** 2, `${n}`).toBeGreaterThan(Math.PI * h.radioM ** 2 * 0.7);
        expect(abiertas / suyas, `${n}`).toBeGreaterThan(0.75);
        expect(t.tipo(h.x, h.z), `${n}`).toBe(h.nucleo === "agua" ? AGUA : h.nucleo ? MONTANA : LIBRE);
      });
      // The same for every side.
      for (let q = 0; q < HABITATS.huecos.length; q++) {
        const lejos = t.habitats.filter((h) => h.hueco === q).map((h) => d(h, t.bases[h.lado]!));
        expect(Math.max(...lejos) - Math.min(...lejos), `${n}`).toBeLessThan(0.01);
      }
    });
  });
  it("la guarida de la abominación está cercada: a su alrededor casi todo es bosque o monte, y se entra por su senda (Berón 2026-12-31)", () => {
    cada((t, n) => {
      for (const h of t.habitats.filter((o) => o.nucleo === "guarida")) {
        const borde = Array.from({ length: 72 }, (_, i) => t.tipo(h.x + Math.sin(i / 11.46) * (h.radioM + 8), h.z + Math.cos(i / 11.46) * (h.radioM + 8)));
        const abierto = borde.filter((v) => v === LIBRE).length / borde.length;
        expect(abierto, `${n}`).toBeGreaterThan(0);
        expect(abierto, `${n}`).toBeLessThan(0.45);
      }
    });
  });
  it("se ve por encima del agua de una charca, y no se pisa", () => {
    const t = terrenos.get(2)!;
    const h = t.habitats.find((o) => o.nucleo === "agua")!;
    expect(t.libre(h.x, h.z)).toBe(false);
    expect(t.recto(h.x - h.nucleoM - 6, h.z, h.x + h.nucleoM + 6, h.z)).toBe(false);
    expect(t.recto(h.x - h.nucleoM - 6, h.z, h.x + h.nucleoM + 6, h.z, true)).toBe(true);
  });
  it("cada hábitat está habitado por los suyos, que no salen de su suelo ni hacen caso a nadie", () => {
    for (const n of [2, 5, 8]) {
      const t = terrenos.get(n)!;
      const santuarios = Array.from({ length: n }, (_, i) => SANTUARIOS_GUERRA[i % SANTUARIOS_GUERRA.length]!.escenario);
      const fauna = new FaunaCampo(t, santuarios);
      for (const h of t.habitats) {
        const def = SANTUARIOS_GUERRA.find((s) => s.escenario === santuarios[h.lado])!.habitats[h.hueco]!;
        for (const f of def.fauna) {
          const suyos = fauna.animales.filter((a) => a.manada.casa === h && a.especie === f.especie);
          expect(suyos.length, `${n}: ${def.id} ${f.especie}`).toBe(f.n);
          for (const a of suyos) {
            expect(t.habitatEn(a.x, a.z), `${n}: ${def.id} ${f.especie}`).toBe(h);
            expect(t.tipo(a.x, a.z), `${n}: ${def.id} ${f.especie}`).toBe(f.donde === "agua" ? AGUA : LIBRE);
          }
        }
      }
    }
  });
  it("en todo mapa hay camino de animal entre el hábitat de cada manada viajera y el que visita, sin pisar bases ni solares", () => {
    cada((t, n) => {
      const santuarios = Array.from({ length: n }, (_, i) => SANTUARIOS_GUERRA[i % SANTUARIOS_GUERRA.length]!.escenario);
      // (as the match makes it: the rock of the gorges closes some of the animals' ways)
      t = terrenoDe(santuarios);
      const viajeras = new FaunaCampo(t, santuarios).manadas.filter((m) => m.visita);
      expect(viajeras.length, `${n}`).toBeGreaterThanOrEqual(n * 2);
      for (const m of viajeras) {
        const v = m.visita!;
        const alli = t.pisable(v.x + v.nucleoM + 8, v.z);
        expect(t.habitatEn(alli.x, alli.z), `${n}`).toBe(v);
        const c = t.campoFauna(alli.x, alli.z);
        expect(c[t.celda(m.hogar.x, m.hogar.z)], `${n}: ${m.especie}`).toBeGreaterThan(0);
        for (const b of t.bases) expect(c[t.celda(b.x, b.z + 30)], `${n}`).toBe(-1);
        for (const s of t.puntos.flatMap(solaresPunto)) expect(c[t.celda(s.x, s.z)], `${n}`).toBe(-1);
      }
    });
  }, 20000);
  it.each([2, 7])("con %i bandos, las manadas que van a otro hábitat llegan, se quedan un rato y vuelven al suyo, por donde un animal puede andar", (n) => {
    const t = terrenos.get(n)!;
    const fauna = new FaunaCampo(t, Array.from({ length: n }, (_, i) => SANTUARIOS_GUERRA[i % SANTUARIOS_GUERRA.length]!.escenario));
    const viajeras = fauna.manadas.filter((m) => m.visita);
    expect(viajeras.length).toBeGreaterThan(3);
    const fue = new Set<object>();
    const volvio = new Set<object>();
    for (let i = 0; i < 16000; i++) {
      fauna.avanza(0.1);
      for (const m of viajeras) {
        if (m.viaje === "alli" && t.habitatEn(m.x, m.z) === m.visita) fue.add(m);
        if (fue.has(m) && m.viaje === "casa" && t.habitatEn(m.x, m.z) === m.casa) volvio.add(m);
      }
      if (i % 20 === 0) for (const a of fauna.animales) {
        // Those who never travel never leave their habitat.
        if (!a.manada.visita) expect(t.habitatEn(a.x, a.z), `${a.especie} fuera de su hábitat`).toBe(a.manada.casa);
        const tipo = t.tipo(a.x, a.z);
        expect(a.manada.donde === "agua" ? tipo === AGUA : tipo === LIBRE || tipo === BOSQUE, `${a.especie} en ${tipo}`).toBe(true);
      }
    }
    expect(fue.size).toBe(viajeras.length);
    expect(volvio.size).toBe(viajeras.length);
    // Nobody is left behind on the way.
    for (const a of fauna.animales) if (a.manada.viaje === "casa") expect(d(a, a.manada), a.especie).toBeLessThan(45);
  }, 60000);
});
