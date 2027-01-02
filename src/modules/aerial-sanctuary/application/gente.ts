import { LEJOS_DE_JEFE_M, salvo, type Corro, type Pisa } from "@modules/personajes/domain/corros";
import { HUMANOS } from "@modules/personajes/data/humanos";
import type { S3Layout } from "../data/layout";
import type { WalkWorld } from "../domain/walk";
import { FOSA } from "../data/fondo-hadal";
import { sitiosJefesFondo } from "../data/jefes-fondo";
import { sitiosJefesLlegada } from "../data/jefes-llegada";
import { sitiosJefesReino } from "../data/jefes-reino";
import { LLEGADA } from "../data/reino-nubes";
import { TRAINERS } from "../data/trainers";
import { floorAt } from "../domain/walk";
import { sueloFondo } from "../domain/terreno-fosa";

/**
 * THE HUMANS OF SANCTUARIES 2 AND 3 (reglas.md §6.6): the sixteen trainers have their workday (domain/roster.ts) and are
 * here only while it keeps them out of the scene; where everyone else gathers in each part of the day, in each scene: the kingdom, the island, the ship and the trench.
 */
/** Those with no workday of their own in sanctuary 3. */
export const SIN_JORNADA: readonly string[] = HUMANOS.filter((n) => !TRAINERS.some((t) => t.name === n));

export type EscenaS23 = "reino" | "isla" | "nave";

/** A floor, as a place to gather: round its middle. */
function piso(L: S3Layout, area: string, sitio: string, hace: Corro["hace"], r = 17): Corro {
  const a = L.areas.find((q) => q.id === area);
  if (!a) throw new Error(`sin área ${area}`);
  const p = L.graph.points.find((q) => q.id === a.point) ?? a.centre;
  return { id: area, sitio, x: a.centre.x, z: a.centre.z, y: p.y, r, hace };
}

/** The trench floor's: by the gate one comes out of, among the xenophyophores and before the vents. */
export function corrosFondo(): readonly Corro[] {
  const c = FOSA.compuerta;
  return [
      { id: "compuerta", sitio: "el llano de la compuerta del fondo", x: c.x, z: c.z + c.r + 16, r: 24, hace: { dormir: "meditar", desayuno: "comer", entrenamiento: "asana", tareas: "mirar", comida: "comer", libre: "meditar" } },
      { id: "xenofioforos", sitio: "el campo de los xenofióforos", x: c.x - 30, z: c.z + 22, r: 18, hace: { dormir: "dormir", desayuno: "asana", entrenamiento: "fuerza", tareas: "estudiar", comida: "comer", libre: "asana" } },
      { id: "chimeneas", sitio: "el mirador de las chimeneas hidrotermales", x: FOSA.chimeneas[0].x - 46, z: FOSA.chimeneas[0].z - 30, r: 18, hace: { dormir: "dormir", entrenamiento: "lucha", tareas: "mirar", libre: "mirar" } },
  ];
}

/** The ship's, the kingdom's and the island's: on their floors or their ground. */
export function corrosS23(L: S3Layout, e: EscenaS23): readonly Corro[] {
  const punto = (id: string) => L.graph.points.find((p) => p.id === id)!;
  if (e === "isla") {
    const l = punto(LLEGADA.isla);
    const es = punto("bioma:estacion:censo");
    const pr = punto("bioma:sendero-0-7");
    const gl = punto("glaciar:campamento");
    return [
      { id: "despegue", sitio: "la explanada de la cara sur", x: l.x, z: l.z, r: 40, hace: { dormir: "meditar", desayuno: "comer", entrenamiento: "asana", tareas: "mirar", comida: "comer", libre: "meditar" } },
      { id: "estacion", sitio: "la estación de la estepa", x: es.x, z: es.z, r: 34, hace: { dormir: "dormir", desayuno: "comer", entrenamiento: "fuerza", tareas: "estudiar", comida: "comer", libre: "asana" } },
      { id: "pradera", sitio: "la pradera", x: pr.x, z: pr.z, r: 34, hace: { dormir: "dormir", entrenamiento: "lucha", tareas: "mirar", libre: "mirar" } },
      { id: "glaciar", sitio: "el campamento del glaciar", x: gl.x, z: gl.z, y: gl.y, r: 24, hace: { tareas: "estudiar", libre: "mirar" } },
    ];
  }
  return [
    // (Before her eyes where she arrives in the kingdom, looking south.)
    ...(e === "reino" ? [{ id: "ciencias:cima:llegada", sitio: "el jardín de la cima", x: punto(LLEGADA.reino).x - 3, z: punto(LLEGADA.reino).z + 14, y: punto(LLEGADA.reino).y, r: 12, hace: { dormir: "meditar", desayuno: "comer", entrenamiento: "asana", tareas: "estudiar", comida: "comer", libre: "meditar" } } satisfies Corro] : []),
    piso(L, "ciencias:cima", "la cima de Ciencias", { dormir: "dormir", desayuno: "asana", entrenamiento: "asana", tareas: "estudiar", comida: "comer", libre: "meditar" }, 50),
    piso(L, "entrenamiento:piso-1", "el gimnasio", { dormir: "meditar", desayuno: "comer", entrenamiento: "fuerza", tareas: "mirar", comida: "comer", libre: "asana" }),
    piso(L, "entrenamiento:piso-4", "la sala de yoga", { entrenamiento: "asana", libre: "asana" }),
    piso(L, "servicios:piso-1", "el Restaurante", { desayuno: "comer", comida: "comer" }),
    piso(L, "campos:piso-1", "los campos", { tareas: "mirar", libre: "mirar" }),
    piso(L, "produccion:piso-1", "el piso de Producción", { tareas: "estudiar" }),
  ];
}

const LIBRE_M = 0.7;
const plano = (ys: readonly (number | undefined)[], y: number, m: number): boolean => ys.every((h) => h !== undefined && Math.abs(h - y) < m);
const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/** Its final bosses and its carrion, with the scavengers at it: nobody stands on them. */
const sinGente = [...sitiosJefesFondo(), FOSA.carrona];
/** Where one can stand on the trench floor: near flat, clear of those, and not in the gate's mouth nor on its leaves. */
export function pisaFondo(x: number, z: number): number | undefined {
  const y = sueloFondo(x, z);
  if (Math.hypot(x - FOSA.compuerta.x, z - FOSA.compuerta.z) < FOSA.compuerta.r + 5 || sinGente.some((q) => Math.hypot(x - q.x, z - q.z) < LEJOS_DE_JEFE_M)) return undefined;
  return plano(LADOS.map(([a, b]) => sueloFondo(x + a * 1.2, z + b * 1.2)), y, 0.6) ? y : undefined;
}

/** Where one can stand in the other three: on its floor, clear of everything on it, or on near flat ground out of the water; never on its final bosses. */
export function pisaS23(L: S3Layout): Pisa {
  const w = L.world;
  const jefes: readonly { readonly x: number; readonly z: number }[] = L.hollow.escena === "nubes" ? [...sitiosJefesReino(L.graph.points.find((q) => q.id === LLEGADA.reino)!), ...sitiosJefesLlegada(L, "isla")] : sitiosJefesLlegada(L, "nave");
  return jefes.reduce<Pisa>((f, j) => salvo(f, j, LEJOS_DE_JEFE_M), pisaMundo(w));
}
/** The same, with nobody in it. */
export function pisaMundo(w: WalkWorld): Pisa {
  const choca = (x: number, y: number, z: number): boolean => w.solids.some((s) => s.y0 < y + 2 && s.y1 > y + 0.15 && x > s.x0 - LIBRE_M && x < s.x1 + LIBRE_M && z > s.z0 - LIBRE_M && z < s.z1 + LIBRE_M);
  const suelo = (x: number, z: number): number | undefined => {
    for (const g of w.grounds ?? []) {
      const y = g.heightAt(x, z);
      if (y !== undefined) return y;
    }
    return undefined;
  };
  return (x, z, c) => {
    if (c.y !== undefined) {
      const y = floorAt(w, x, c.y + 0.01, z)?.y;
      if (y === undefined || Math.abs(y - c.y) > 0.3 || choca(x, y, z)) return undefined;
      return plano(LADOS.map(([a, b]) => floorAt(w, x + a * LIBRE_M, y + 0.01, z + b * LIBRE_M)?.y), y, 0.05) ? y : undefined;
    }
    const y = suelo(x, z);
    if (y === undefined || choca(x, y, z) || w.waters.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && q.yTop > y && q.yBottom < y + 1)) return undefined;
    return plano(LADOS.map(([a, b]) => suelo(x + a * 1.2, z + b * 1.2)), y, 0.6) ? y : undefined;
  };
}
