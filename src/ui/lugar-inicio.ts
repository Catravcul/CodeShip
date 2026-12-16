import type { LevelId } from "@modules/levels/data/levels";
import type { LugarInicio } from "@modules/levels/domain/level";
import { settings } from "./settings-store";

/**
 * ENTRAR EN UN LUGAR DESDE EL MAPA DEL MUNDO (Berón 2026-12-16: «al hacer clic muestra las áreas, así es posible entrar
 * directamente en un área desde el principio»). The start screen lists each sanctuary's places (`lugaresDe`, the same
 * functions its scene's Mapa uses) and boot.ts leaves the chosen one here before the scene's import; on its first frame
 * the scene takes her there with its own «Ir» of the Mapa (`entrarEnLugarInicial`), by teleport.
 */
let pendiente: { readonly nivel: LevelId; readonly id: string } | undefined;

/** boot.ts: the place chosen on the world map, before the scene loads. */
export function fijarLugarInicial(nivel: LevelId, id: string): void {
  pendiente = { nivel, id };
}

/** The scene of `nivel`, on its first frame: «Ir» to the chosen place, once, by teleport. */
export function entrarEnLugarInicial(nivel: LevelId, ir: (id: string) => void): void {
  const p = pendiente;
  if (!p || p.nivel !== nivel) return;
  pendiente = undefined;
  settings.deUnSalto(() => ir(p.id));
}

/** The places of a sanctuary to start in (loaded when it is tapped: each one builds its plan). None: it has no places yet. */
export async function lugaresDe(nivel: LevelId): Promise<readonly LugarInicio[]> {
  switch (nivel) {
    case "terrestre": {
      const [{ WORLD_SCALE }, { buildS1Layout }, { lugaresInicioS1 }] = await Promise.all([import("@core/scale"), import("@modules/sanctuary-one/data/layout"), import("@modules/sanctuary-one/application/mapa-s1")]);
      return lugaresInicioS1(buildS1Layout(WORLD_SCALE));
    }
    case "marino":
    case "aereo": {
      const [{ WORLD_SCALE }, { buildLayout }, { inHallScene }, { lugaresInicioS23 }] = await Promise.all([
        import("@core/scale"),
        import("@modules/aerial-sanctuary/data/layout"),
        import("@modules/aerial-sanctuary/data/montana"),
        import("@modules/aerial-sanctuary/application/ligado-s23"),
      ]);
      const L = buildLayout(WORLD_SCALE, nivel === "marino" ? "nave" : "nubes");
      const suelo = (x: number, z: number): number | undefined => {
        for (const g of L.world.grounds ?? []) {
          const y = g.heightAt(x, z);
          if (y !== undefined) return y;
        }
        return undefined;
      };
      return lugaresInicioS23(L, nivel === "marino" ? 2 : 3, inHallScene, suelo);
    }
    case "sol":
      return (await import("@modules/sol/application/mapa-sol")).lugaresInicioSol();
    case "espacio":
      return (await import("@modules/tasks/application/lugares-espacio")).lugaresInicioEspacio();
    default:
      return [];
  }
}
