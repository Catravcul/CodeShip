// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ASIENTOS_MATRIZ, CAMAS_MATRIZ } from "../data/matriz-plano";
import { EDIFICIO_CONVIVENCIA } from "./convivencia";
import { EDIFICIO_MATRIZ } from "./matriz";
import { EDIFICIO_RESIDENCIAS } from "./residencias";
import { PUERTAS_SALAS, SALAS_INTERIORES, SALAS_INTERIOR_SAB002, SALAS_INTERIOR_SAB006, camaraEnSala, deSala, dentroDeSala, enSala, libreEnSala, llegadaPor, pasoEn, pasosDe, puertaCerca, salaInterior, sueloSala, techoSala } from "./salas-interiores";

describe("las salas interiores, escena aparte", () => {
  it("tiene las ocho de las Residencias y las quince del Centro de Convivencia, cada una con su modelo", () => {
    expect(SALAS_INTERIORES.filter((s) => s.id.startsWith("residencias:")).map((s) => s.id.slice(12))).toEqual(["vivienda", "dormitorio", "cocina", "salon", "bano", "comedor", "huerto", "crianza"]);
    expect(SALAS_INTERIORES.filter((s) => s.id.startsWith("convivencia:"))).toHaveLength(15);
    expect(new Set(SALAS_INTERIORES.map((s) => s.id)).size).toBe(SALAS_INTERIORES.length);
    for (const s of SALAS_INTERIORES) expect(existsSync(`public/modelos/${s.glb}.glb.gz`), s.glb).toBe(true);
  });

  it("las once salas de SAB-006: cada una con su modelo, se llega a un sitio libre junto a su puerta del sur, el árbol del medio y los muebles paran, y se anda por ella", () => {
    expect(SALAS_INTERIOR_SAB006.map((s) => s.id)).toEqual(["escuela", "preparacion", "procesamiento", "laboratorio", "camara", "conservacion", "almacen", "comedor", "distribucion", "invernadero", "cocina"].map((id) => `sab-006:${id}`));
    for (const s of SALAS_INTERIOR_SAB006) {
      expect(existsSync(`public/modelos/${s.glb}.glb.gz`), s.glb).toBe(true);
      expect(libreEnSala(s, s.llegada.x, s.llegada.y, 0.2), s.id).toBe(true);
      expect(s.llegada.y, s.id).toBeLessThan(-8); // by the south door
      expect(libreEnSala(s, 0, 0), s.id).toBe(false); // the trunk (the kitchen's column)
      expect(techoSala(s, 0, 9), s.id).toBeGreaterThan(2.1);
      expect(salaInterior(s.id), s.id).toBeUndefined(); // not in lengai's savanna: that one does not change
      // Its furniture, read off its model (Berón 2026-12-25: entering the dining hall, the camera stood on a table).
      expect(s.obstaculos.length, s.id).toBeGreaterThan(900);
      // And from where she arrives she walks a good part of it, between the furniture (a step at a time).
      const PASO = 0.3;
      const vistos = new Set<string>(["0,0"]);
      const cola: [number, number][] = [[0, 0]];
      for (let k = 0; k < cola.length; k++) {
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const i = cola[k]![0] + di;
          const j = cola[k]![1] + dj;
          if (vistos.has(`${i},${j}`) || !libreEnSala(s, s.llegada.x + i * PASO, s.llegada.y + j * PASO, 0.1)) continue;
          vistos.add(`${i},${j}`);
          cola.push([i, j]);
        }
      }
      expect(vistos.size * PASO * PASO, s.id).toBeGreaterThan(60); // m² of its 400
    }
  });

  // Berón 2026-12-25: «dentro del edificio veo el botón de salir siempre en lugar de mostrarse solo en el punto de salida».
  it("cada sala tiene un solo punto de salida, donde se llega si no declara otro, y el botón solo se ofrece en sus puntos", () => {
    for (const s of [...SALAS_INTERIORES, ...SALAS_INTERIOR_SAB002, ...SALAS_INTERIOR_SAB006]) {
      const salidas = pasosDe(s).filter((p) => !p.a);
      expect(salidas, s.id).toHaveLength(1);
      expect(pasoEn(s, s.llegada.x, s.llegada.y, sueloSala(s, s.llegada.x, s.llegada.y, 0) ?? 0), s.id).toBe(salidas[0]); // she arrives on it: she can always turn back
      // Away from its points, no button.
      expect(pasoEn(s, s.llegada.x + 400, s.llegada.y), s.id).toBeUndefined();
      expect(pasoEn(s, salidas[0]!.x + salidas[0]!.r + 0.1, salidas[0]!.y), s.id).not.toBe(salidas[0]);
    }
    // In a room of several levels, not on a gallery over the point (its light is on the floor below).
    const galeria = { ...SALAS_INTERIORES[0]!, forma: { tipo: "redonda" as const, r: 10 }, piso: (_x: number, _y: number, pies: number) => (pies > 2 ? 3.2 : 0) };
    expect(pasoEn(galeria, galeria.llegada.x, galeria.llegada.y, 0)).toBeDefined();
    expect(pasoEn(galeria, galeria.llegada.x, galeria.llegada.y, 3.2)).toBeUndefined();
    const residencia = SALAS_INTERIORES[0]!;
    expect(pasosDe(residencia)[0]).toMatchObject({ x: residencia.llegada.x, y: residencia.llegada.y });
    expect(llegadaPor(residencia, "otra")).toEqual(residencia.llegada); // no door to it: where one always arrives
  });

  // Berón 2026-12-25: «me ha llevado a un piso, y no veo forma de moverme de ese piso a los demás».
  it("las salas de SAB-006 comunican entre sí por sus puertas, ida y vuelta, y de cualquiera se llega a todas", () => {
    const de = new Map(SALAS_INTERIOR_SAB006.map((s) => [s.id, s]));
    for (const s of SALAS_INTERIOR_SAB006) {
      const pasos = pasosDe(s).filter((p) => p.a);
      expect(pasos.length, s.id).toBeGreaterThan(0);
      expect(new Set(pasos.map((p) => p.a)).size, s.id).toBe(pasos.length);
      for (const p of pasos) {
        const otra = de.get(p.a!);
        expect(otra, `${s.id} → ${p.a}`).toBeDefined();
        expect(pasosDe(otra!).some((q) => q.a === s.id), `${p.a} → ${s.id}`).toBe(true);
        // Passing, she appears before the door back, a step into the room, looking at its middle; the button is there.
        const l = llegadaPor(otra!, s.id);
        expect(pasoEn(otra!, l.x, l.y)?.a, `${s.id} → ${p.a}`).toBe(s.id);
        expect(libreEnSala(otra!, l.x, l.y, 0.3), `${s.id} → ${p.a}`).toBe(true);
        expect(l.mira).toEqual({ x: 0, y: 0 });
      }
      // The points do not overlap: at each, one button.
      for (const p of pasosDe(s)) for (const q of pasosDe(s)) if (p !== q) expect(Math.hypot(p.x - q.x, p.y - q.y), s.id).toBeGreaterThan(p.r + q.r);
    }
    const vistas = new Set([SALAS_INTERIOR_SAB006[0]!.id]);
    const cola = [SALAS_INTERIOR_SAB006[0]!];
    for (const s of cola)
      for (const p of pasosDe(s)) {
        if (!p.a || vistas.has(p.a)) continue;
        vistas.add(p.a);
        cola.push(de.get(p.a)!);
      }
    expect(vistas.size).toBe(11);
  });

  // Berón 2026-12-25: «debería ser posible que 3 personas puedan pasar juntas por entre los muebles de la sala y también
  // por las puertas». Three abreast: a body 2 m across (1 m clear on every side of its middle).
  it("en las once salas de SAB-006 tres personas juntas van de la salida a todas las puertas y recorren casi todo el suelo", () => {
    const PASO = 0.3;
    for (const s of SALAS_INTERIOR_SAB006) {
      const r = s.forma.tipo === "redonda" ? s.forma.r : 0;
      const n = Math.ceil((2 * r) / PASO);
      const en = (v: number): number => Math.floor((v + r) / PASO);
      const medio = (i: number): number => (i + 0.5) * PASO - r;
      // How clear each cell's middle is: to the wall and to the nearest thing that stops her (as `libreEnSala` reads
      // them, each obstacle spread over the cells round it: asking it cell by cell takes half a minute).
      const claro = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) claro[j * n + i] = r - Math.hypot(medio(i), medio(j));
      for (const o of s.obstaculos) {
        const k = Math.ceil((o.r + 1.3) / PASO);
        for (let j = Math.max(0, en(o.y) - k); j <= Math.min(n - 1, en(o.y) + k); j++)
          for (let i = Math.max(0, en(o.x) - k); i <= Math.min(n - 1, en(o.x) + k); i++) claro[j * n + i] = Math.min(claro[j * n + i]!, Math.hypot(medio(i) - o.x, medio(j) - o.y) - o.r);
      }
      for (const [x, y] of [[0, 0], [s.llegada.x, s.llegada.y], [3, 7], [-8, 2]] as const) expect(claro[en(y) * n + en(x)]! >= 1, s.id).toBe(libreEnSala(s, medio(en(x)), medio(en(y)), 1));
      const cabe = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < n && j < n && claro[j * n + i]! >= 1.0;
      const salida = pasosDe(s).find((p) => !p.a)!;
      const visto = new Uint8Array(n * n);
      const cola: [number, number][] = [[en(salida.x), en(salida.y)]];
      expect(cabe(cola[0]![0], cola[0]![1]), s.id).toBe(true);
      visto[cola[0]![1] * n + cola[0]![0]] = 1;
      for (let k = 0; k < cola.length; k++)
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const i = cola[k]![0] + di;
          const j = cola[k]![1] + dj;
          if (!cabe(i, j) || visto[j * n + i]) continue;
          visto[j * n + i] = 1;
          cola.push([i, j]);
        }
      for (const p of pasosDe(s)) expect(visto[en(p.y) * n + en(p.x)], `${s.id} → ${p.a ?? "salida"}`).toBe(1);
      // What one person alone walks (0,35 m clear), and how much of it the three cover walking by (within 0,65 m).
      let una = 0;
      let cubren = 0;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          if (claro[j * n + i]! < 0.35) continue;
          una++;
          let cerca = false;
          for (let dj = -2; dj <= 2 && !cerca; dj++) for (let di = -2; di <= 2 && !cerca; di++) cerca = i + di >= 0 && j + dj >= 0 && i + di < n && j + dj < n && visto[(j + dj) * n + i + di] === 1;
          if (cerca) cubren++;
        }
      expect(cubren / una, s.id).toBeGreaterThan(0.85);
    }
  });

  it("las cinco salas de SAB-002 comunican entre sí por sus puertas, ida y vuelta, y de cualquiera se llega a todas", () => {
    const de = new Map(SALAS_INTERIOR_SAB002.map((s) => [s.id, s]));
    for (const s of SALAS_INTERIOR_SAB002) {
      const pasos = pasosDe(s).filter((p) => p.a);
      expect(pasos.length, s.id).toBeGreaterThan(0);
      for (const p of pasos) {
        const otra = de.get(p.a!);
        expect(otra, `${s.id} → ${p.a}`).toBeDefined();
        expect(pasosDe(otra!).some((q) => q.a === s.id), `${p.a} → ${s.id}`).toBe(true);
        const l = llegadaPor(otra!, s.id);
        expect(pasoEn(otra!, l.x, l.y)?.a, `${s.id} → ${p.a}`).toBe(s.id);
        expect(sueloSala(otra!, l.x, l.y, 0), `${s.id} → ${p.a}`).toBe(0);
      }
      for (const p of pasosDe(s)) for (const q of pasosDe(s)) if (p !== q) expect(Math.hypot(p.x - q.x, p.y - q.y), s.id).toBeGreaterThan(p.r + q.r);
    }
    const vistas = new Set([SALAS_INTERIOR_SAB002[0]!.id]);
    const cola = [SALAS_INTERIOR_SAB002[0]!];
    for (const s of cola)
      for (const p of pasosDe(s)) {
        if (!p.a || vistas.has(p.a)) continue;
        vistas.add(p.a);
        cola.push(de.get(p.a)!);
      }
    expect(vistas.size).toBe(5);
  });

  // §2.15: three abreast (a body 2 m across) from the way out to every door, between the furniture its plan reads.
  it("en las cinco salas de SAB-002 tres personas juntas van de la salida a todas las puertas", () => {
    const PASO = 0.25;
    for (const s of SALAS_INTERIOR_SAB002) {
      const r = s.forma.tipo === "redonda" ? s.forma.r : 0;
      const n = Math.ceil((2 * r) / PASO);
      const en = (v: number): number => Math.floor((v + r) / PASO);
      const medio = (i: number): number => (i + 0.5) * PASO - r;
      const llano = new Uint8Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) llano[j * n + i] = Math.hypot(medio(i), medio(j)) < r - 0.3 && sueloSala(s, medio(i), medio(j), 0) === 0 ? 1 : 0;
      const k = Math.ceil(1 / PASO);
      const cabe = (i: number, j: number): boolean => {
        for (let dj = -k; dj <= k; dj++)
          for (let di = -k; di <= k; di++) {
            if (Math.hypot(di, dj) * PASO > 1) continue;
            const u = i + di;
            const v = j + dj;
            if (u < 0 || v < 0 || u >= n || v >= n || !llano[v * n + u]) return false;
          }
        return true;
      };
      const salida = pasosDe(s).find((p) => !p.a)!;
      const visto = new Uint8Array(n * n);
      const cola: [number, number][] = [[en(salida.x), en(salida.y)]];
      expect(cabe(cola[0]![0], cola[0]![1]), s.id).toBe(true);
      visto[cola[0]![1] * n + cola[0]![0]] = 1;
      for (let q = 0; q < cola.length; q++)
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const i = cola[q]![0] + di;
          const j = cola[q]![1] + dj;
          if (i < 0 || j < 0 || i >= n || j >= n || visto[j * n + i] || !cabe(i, j)) continue;
          visto[j * n + i] = 1;
          cola.push([i, j]);
        }
      for (const p of pasosDe(s)) expect(visto[en(p.y) * n + en(p.x)], `${s.id} → ${p.a ?? "salida"}`).toBe(1);
    }
  });

  it("se llega a un sitio libre del suelo, mirando dentro de la sala", () => {
    for (const s of SALAS_INTERIORES) {
      expect(libreEnSala(s, s.llegada.x, s.llegada.y, 0.2), s.id).toBe(true);
      expect(Math.hypot(s.llegada.mira.x - s.llegada.x, s.llegada.mira.y - s.llegada.y), s.id).toBeGreaterThan(1);
    }
  });

  it("las paredes y los muebles paran; el suelo está a 0", () => {
    const comedor = salaInterior("residencias:comedor")!;
    expect(sueloSala(comedor, 0, -7)).toBe(0);
    expect(sueloSala(comedor, 0, 0)).toBeUndefined(); // the bar round the tree of water
    expect(sueloSala(comedor, 0, -9.5)).toBeUndefined(); // the glass
    const pintura = salaInterior("convivencia:S04-R01")!;
    expect(sueloSala(pintura, 7.2, 0)).toBe(0); // the neck to the door
    expect(sueloSala(pintura, 7.2, 2)).toBeUndefined();
    expect(sueloSala(pintura, 0, 4.2)).toBeUndefined();
  });

  it("en las salas del Centro de Convivencia y las de las Residencias los muebles paran, pero desde la puerta se llega al fondo", () => {
    for (const s of SALAS_INTERIORES.filter((q) => q.id.startsWith("convivencia:") || (q.id.startsWith("residencias:") && q.id !== "residencias:comedor"))) {
      expect(s.obstaculos.length, s.id).toBeGreaterThan(20);
      const paso = 0.25;
      const libre = (i: number, j: number) => libreEnSala(s, i * paso, j * paso, 0.05);
      const clave = (i: number, j: number) => `${i},${j}`;
      let total = 0;
      for (let i = -30; i <= 40; i++) for (let j = -20; j <= 20; j++) if (libre(i, j)) total++;
      const inicio: [number, number] = [Math.round(s.llegada.x / paso), Math.round(s.llegada.y / paso)];
      const visto = new Set([clave(...inicio)]);
      const cola = [inicio];
      while (cola.length) {
        const [i, j] = cola.pop()!;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const k = clave(i + di, j + dj);
          if (!visto.has(k) && libre(i + di, j + dj)) {
            visto.add(k);
            cola.push([i + di, j + dj]);
          }
        }
      }
      // the full rooms (dining, tasting) leave pockets between chairs: enough that most of the floor and the far end are reached
      expect(visto.size / total, s.id).toBeGreaterThan(0.35);
      // and the far side: past the middle, away from the door
      const lejos = Math.max(...[...visto].map((k) => { const [i, j] = k.split(",").map(Number); return -((i! * paso - s.llegada.x) * s.llegada.x + (j! * paso - s.llegada.y) * s.llegada.y) / Math.hypot(s.llegada.x, s.llegada.y); }));
      expect(lejos, s.id).toBeGreaterThan(Math.hypot(s.llegada.x, s.llegada.y) + (s.id.startsWith("convivencia:") ? 3.5 : 1.5));
    }
  });

  it("la cúpula baja hacia la pared; la cámara se queda dentro", () => {
    const d = salaInterior("residencias:huerto")!;
    expect(techoSala(d, 0, 0)).toBeCloseTo(8.4, 5);
    expect(techoSala(d, 7.6, 0)).toBeLessThan(3.5);
    const c = camaraEnSala(d, { x: 0, y: -6, z: 1.6 }, { x: 0, y: -10, z: 2.4 });
    expect(Math.hypot(c.x, c.y)).toBeLessThanOrEqual(7.6);
    expect(c.z).toBeLessThan(techoSala(d, c.x, c.y));
  });

  it("cada sala tiene su puerta fuera, en un suelo que se pisa", () => {
    for (const s of SALAS_INTERIORES) expect(PUERTAS_SALAS.some((p) => p.sala === s.id), s.id).toBe(true);
    expect(PUERTAS_SALAS.filter((p) => p.sala === "residencias:dormitorio" || p.sala === "residencias:vivienda")).toHaveLength(18);
    for (const p of PUERTAS_SALAS) {
      const e = p.sala.startsWith("residencias:") ? EDIFICIO_RESIDENCIAS : p.sala.startsWith("matriz:") ? EDIFICIO_MATRIZ : EDIFICIO_CONVIVENCIA;
      const h = e.piso(p.x, p.z, p.y);
      expect(typeof h === "number" && Math.abs(h - p.y) < 0.3, `${p.sala} ${p.x.toFixed(1)},${p.z.toFixed(1)}`).toBe(true);
      // Where she stands on leaving, the button offers that room again.
      expect(puertaCerca(p.x, p.z, p.y)?.sala, p.sala).toBe(p.sala);
    }
  });

  it("en el llano no hay puerta", () => {
    expect(puertaCerca(-120, -40, 0)).toBeUndefined();
    const v = PUERTAS_SALAS[0]!;
    expect(puertaCerca(v.cx, v.cz, v.y - 8)).toBeUndefined(); // the deck under it
  });

  it("las nueve salas de cristal de la Matriz, cortadas de su modelo: sus galerías y escaleras se pisan, y la gente de su jornada se ve dentro", () => {
    const m = SALAS_INTERIORES.filter((s) => s.id.startsWith("matriz:"));
    expect(m.map((s) => s.id.slice(7)).sort()).toEqual(["A-biblioteca", "A-control", "A-este", "A-n4", "A-oeste", "B-n2", "B-n3", "C-n2", "C-n3"]);
    const salon = salaInterior("matriz:A-n4")!;
    // The hall's gallery, 11 m over its floor (S06), is stepped on from its stair, not from the floor under it.
    const gal = EDIFICIO_MATRIZ.plano.pisos.find((p) => p.id === "A-n4-galeria")!;
    const g = { x: Math.cos(1.0) * 20, y: Math.sin(1.0) * 20 };
    expect(sueloSala(salon, g.x, g.y, 0)).toBe(0);
    expect(sueloSala(salon, g.x, g.y, gal.z - 83.05)).toBeCloseTo(gal.z - 83.05, 1);
    // Down the well of the stair from the ring below is not this room: a wall.
    const c = EDIFICIO_MATRIZ.plano.caracoles!.find((q) => q.id === "A-n4")!;
    const r = (c.r0 + c.r1) / 2;
    expect(sueloSala(salon, c.bx + Math.cos(c.fin - 0.5) * r, c.by + Math.sin(c.fin - 0.5) * r, 0)).toBeUndefined();
    // The exterior's points and the room's, one way and back; who stands in it is inside it.
    for (const s of m) {
      const o = s.origen!;
      const q = EDIFICIO_MATRIZ.aEscena(o.bx + 2, o.by + 3);
      const p = enSala(s, q.x, o.z + 1, q.z)!;
      const k = o.ancha ?? 1; // (a hall drawn wider than its pod: its people, that much farther from its middle)
      expect([p.x, p.y, p.z].map((v) => +v.toFixed(6))).toEqual([2 * k, 1, -3 * k]);
      const b = deSala(s, p.x, p.y, p.z)!;
      expect(Math.hypot(b.x - q.x, b.z - q.z) + Math.abs(b.y - o.z - 1)).toBeLessThan(1e-9);
      expect(dentroDeSala(s, p), s.id).toBe(true);
      expect(dentroDeSala(s, { ...p, y: -20 }), s.id).toBe(false);
    }
    // The hanging pods' rooms are wide halls apart: a flat floor, their furniture as obstacles, their people farther out.
    for (const id of ["matriz:B-n2", "matriz:C-n2"]) {
      const s = m.find((x) => x.id === id)!;
      expect(s.piso, id).toBeUndefined();
      expect(s.origen!.ancha, id).toBeGreaterThan(1);
      expect(s.obstaculos.length, id).toBeGreaterThan(20);
      // The pod's beds and chairs are the hall's: from where one gets on each, moved to the hall, nothing stops her.
      for (const c of [...CAMAS_MATRIZ, ...ASIENTOS_MATRIZ].filter((x) => `matriz:${x.piso}` === id)) {
        const q = EDIFICIO_MATRIZ.aEscena(c.ax, c.ay);
        const p = enSala(s, q.x, c.z, q.z)!;
        expect(libreEnSala(s, p.x, -p.z), `${id} ${c.bx},${c.by}`).toBe(true);
      }
    }
  });
});
