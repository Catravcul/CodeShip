import type { Hecho, Ligado, TareaLigada } from "@modules/tasks/application/ligado";
import type { S1Layout } from "../data/layout";
import type { Mission } from "../data/misiones";
import type { PasoInicio } from "../data/iniciacion";

/**
 * EL MAPA Y LAS TAREAS DEL 1, SACADOS DE SU PLANO (T113, D141): la escena (src/sanctuary-one.ts) y la prueba
 * `tasks/application/ligado.test.ts` usan estas mismas funciones, así que lo que se añade al plano entra solo en el
 * Mapa, y lo que no casa (una misión o un paso de la iniciación que ya no encuentra su máquina) hace fallar la prueba.
 */

type Area = S1Layout["areas"][number];
type Cosa = S1Layout["instances"][number];

/** Las áreas del Mapa del 1: todas menos los troncos, las puntas de los frutales y el paisaje (no son destinos: T108). */
export const areasDelMapaS1 = (L: Pick<S1Layout, "areas">): Area[] => L.areas.filter((a) => !a.id.endsWith(":tronco") && !a.id.includes(":punta-") && a.id !== "paisaje");

/** Dónde se hace una misión de la jornada: la primera copia de su máquina en su piso (o su anillo). */
export function sitioDeMision(L: Pick<S1Layout, "areas" | "instances">, ms: Pick<Mission, "model" | "floor">): { it: Cosa; i: number; area: Area } | undefined {
  const byId = new Map(L.areas.map((a) => [a.id, a]));
  const i = L.instances.findIndex((q) => q.model === ms.model && (byId.get(q.area)?.furnish === ms.floor || q.area === ms.floor));
  const it = L.instances[i];
  const area = it && byId.get(it.area);
  return it && area ? { it, i, area } : undefined;
}

/** Dónde se hace un paso de la iniciación: la primera cosa de su modelo en el piso de su plano. */
export function sitioDeIniciacion(L: Pick<S1Layout, "areas" | "instances">, q: Pick<PasoInicio, "furnish" | "model">): { area: Area; it: Cosa } | undefined {
  const area = L.areas.find((a) => a.furnish === q.furnish);
  const it = area && L.instances.find((x) => x.area === area.id && x.model === q.model);
  return area && it ? { area, it } : undefined;
}

/**
 * El 1 entero para la prueba de ligado: lo que su escena construye (cada suelo y agua con su área, y cada cosa con reto:
 * `conReto`), su Mapa y sus Tareas (Misiones: la iniciación; Jornada: las misiones del día).
 */
export function ligadoS1(L: S1Layout, pasos: readonly PasoInicio[], misiones: readonly Mission[], conReto: (it: Cosa, i: number) => boolean): Ligado {
  const hechos: Hecho[] = [
    ...L.world.floors.map((f) => ({ que: `suelo ${f.id}`, area: f.area })),
    ...L.world.waters.map((w) => ({ que: `agua ${w.area}`, area: w.area })),
    ...L.instances.flatMap((it, i) => (conReto(it, i) ? [{ que: `cosa con reto ${it.model}`, area: it.area }] : [])),
  ];
  const tareas: TareaLigada[] = [
    ...pasos.map((q) => ({ id: `iniciación ${q.id}`, area: sitioDeIniciacion(L, q)?.area.id })),
    ...misiones.map((ms) => ({ id: `jornada ${ms.id}`, area: sitioDeMision(L, ms)?.area.id })),
  ];
  return { mapa: new Set(areasDelMapaS1(L).map((a) => a.id)), hechos, tareas };
}
