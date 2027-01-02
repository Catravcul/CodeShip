// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { ENTRA_M, caminoSalas, llegadaSala, salaEn, salidaDe, type InteriorNubes, type PuestoSala } from "./interiores";
import { corners } from "./modelo.test-util";
import { Solidos } from "./solidos";

interface Santuario {
  /** Its models' folder, and how their names begin. */
  readonly carpeta: string;
  readonly ids: readonly string[];
  readonly interiores: Readonly<Record<string, InteriorNubes>>;
  readonly puestos: Readonly<Record<string, readonly PuestoSala[]>>;
  readonly puertas: Readonly<Record<string, { readonly x: number; readonly z: number }>>;
  /** How many rooms in all. */
  readonly cuantas: number;
}

/** What every sanctuary whose buildings are entered must have: the clouds' and earth medio's. */
export function pruebaInteriores({ carpeta, ids, interiores, puestos, puertas, cuantas }: Santuario): void {
  it("cada edificio tiene su puerta, su modelo y sus salas, sin repetir ninguna", () => {
    expect(Object.keys(interiores).sort()).toEqual([...ids].sort());
    expect(Object.keys(puertas).sort()).toEqual([...ids].sort());
    expect(Object.values(interiores).flatMap((i) => i.salas)).toHaveLength(cuantas);
    for (const [id, i] of Object.entries(interiores)) {
      expect(existsSync(`public/modelos/${carpeta}/sala-${id}.glb.gz`), id).toBe(true);
      expect(new Set(i.salas.map((s) => s.id)).size, id).toBe(i.salas.length);
      expect(i.pozas.length, id).toBeLessThan(2); // an island has one water
      for (const s of i.salas) {
        expect(s.desc, s.id).not.toBe("");
        expect(salaEn(i, s.x, s.z)?.id).toBe(s.id);
        expect(i.puestos.some((p) => p.sala === s.id), `${id}:${s.id}`).toBe(true);
      }
      expect(puestos[id]).toHaveLength(i.puestos.length);
      expect(new Set(puestos[id]!.slice(0, i.salas.length).map((p) => p.sala)).size, id).toBe(i.salas.length);
    }
  });

  it("ante la puerta de cada edificio se puede estar de pie", () => {
    for (const id of ids) {
      const s = new Solidos(corners(`${carpeta}-${id}`, [`${carpeta}-${id}`, `${carpeta}-${id}-vidrio`], carpeta), undefined, 92);
      const p = puertas[id]!;
      for (const [x, z] of [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7]] as const) {
        const g = s.suelo(p.x + x, p.z + z, 1.3, 0.6);
        expect(typeof g === "number" && g > -1 && g < 1.9, `${id} ${x},${z}: ${g}`).toBe(true);
      }
    }
  });

  it("desde la entrada se llega andando a todas las salas y junto a cada puesto", () => {
    const PASO = 0.4;
    for (const [id, i] of Object.entries(interiores)) {
      const s = new Solidos(corners(`sala-${id}`, [`sala-${id}`, `sala-${id}-vidrio`], carpeta), undefined, i.radioM + 4, 0.5);
      const e = { x: 0, z: salidaDe(i).z - ENTRA_M };
      const vistos = new Map<string, number>();
      const cola: [number, number, number][] = [[0, 0, 0]];
      vistos.set("0,0", 0);
      for (let k = 0; k < cola.length; k++) {
        const [a, b, y] = cola[k]!;
        for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const c = `${a + da},${b + db}`;
          if (vistos.has(c)) continue;
          const g = s.suelo(e.x + (a + da) * PASO, e.z + (b + db) * PASO, y, 0.6);
          if (typeof g !== "number") continue;
          vistos.set(c, g);
          cola.push([a + da, b + db, g]);
        }
      }
      const llega = (x: number, z: number, lejos: number): boolean => {
        const n = Math.ceil(lejos / PASO);
        const [a, b] = [Math.round((x - e.x) / PASO), Math.round((z - e.z) / PASO)];
        for (let p = -n; p <= n; p++) for (let q = -n; q <= n; q++) if (Math.hypot(p, q) <= n && vistos.has(`${a + p},${b + q}`)) return true;
        return false;
      };
      const mal: string[] = [];
      for (const r of i.salas) {
        const p = llegadaSala(r);
        if (!llega(p.x, p.z, 0.4)) mal.push(`${id}:${r.id}`);
        if (typeof s.suelo(p.x, p.z, 0.3, 0.6) !== "number") mal.push(`${id}:${r.id} (llegada)`);
      }
      for (const p of i.puestos) if (!llega(p.x, p.z, 1.3)) mal.push(`${id}:${p.sala} puesto ${p.x},${p.z}`);
      // Its people go by the doors: from outside to each door, with nothing in the way.
      for (const r of i.salas) {
        const ps = caminoSalas(i, undefined, i.puestos.find((p) => p.sala === r.id)!).slice(0, -1);
        for (let k = 1; k < ps.length; k++) {
          const [a, b] = [ps[k - 1]!, ps[k]!];
          const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.3);
          for (let j = 0; j <= n; j++) {
            const [x, z] = [a.x + ((b.x - a.x) * j) / n, a.z + ((b.z - a.z) * j) / n];
            if (Math.hypot(x, z) > i.atrioM && z > Math.abs(x)) continue; // (the garden, not in this model)
            if (typeof s.suelo(x, z, 0.1, 0.6) !== "number") mal.push(`${id}:${r.id} camino ${x.toFixed(1)},${z.toFixed(1)}`);
          }
        }
      }
      // In its pool there is nothing at the height of the water but the water (and its lilies).
      for (const q of i.pozas) expect(s.suelo(q.x, q.z, q.y + 0.1, 0.1), id).toBeLessThan(q.y + 0.15);
      expect(mal).toEqual([]);
    }
  });
}
