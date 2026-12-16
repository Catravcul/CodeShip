import type { LugarInicio } from "@modules/levels/domain/level";
import { StationInterior } from "@modules/station/domain/interior";
import { stationInteriorPlan } from "@modules/station/data/interior";
import { startingOutfit } from "@modules/station/data/outfit";
import { starshipInteriorPlan } from "@modules/mothership/data/starship-interior";
import { LANDER_CABIN } from "@modules/lander-cabin/data/cabin";
import { interiorAreas, landerAreas, starshipAreas, type AreaMap } from "./areas";

/** The vehicles of the 6 with a Mapa, in the order the world map lists them. */
export type VehiculoEspacio = "nodriza" | "estacion" | "modulo";
const NOMBRE: Readonly<Record<VehiculoEspacio, string>> = { nodriza: "Starship", estacion: "Estación", modulo: "Módulo lunar" };

/** A place of the 6 is named on the world map as `vehículo|nodo` (the Mapa's node of that vehicle). */
export const idLugarEspacio = (v: VehiculoEspacio, nodo: string): string => `${v}|${nodo}`;
export function lugarEspacio(id: string): { readonly vehiculo: VehiculoEspacio; readonly nodo: string } | undefined {
  const [v, nodo] = id.split("|");
  return (v === "nodriza" || v === "estacion" || v === "modulo") && nodo ? { vehiculo: v, nodo } : undefined;
}

/**
 * The places of the 6 to start in from the world map (Berón 2026-12-16): the same Mapa of each vehicle as src/main.ts
 * draws (`starshipAreas`, `interiorAreas`, `landerAreas`), from the plans at their real size (which places there are
 * does not change with the play scale or the spacing).
 */
export function lugaresInicioEspacio(): LugarInicio[] {
  const outfit = startingOutfit();
  const maps: [VehiculoEspacio, AreaMap][] = [
    ["nodriza", starshipAreas(new StationInterior(starshipInteriorPlan()), () => true)],
    ["estacion", interiorAreas("estacion", new StationInterior(stationInteriorPlan(outfit.layout, outfit)), "estacion", () => true)],
    ["modulo", landerAreas(LANDER_CABIN.stations)],
  ];
  return maps.flatMap(([v, m]) => m.nodes.map((n) => ({ id: idLugarEspacio(v, n.id), label: `${NOMBRE[v]} · ${n.label}`, desc: n.desc ?? "", category: n.category ?? NOMBRE[v] })));
}
