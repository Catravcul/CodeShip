import type { MaestroSantuario } from "@modules/maestros/domain/maestro";
import { MAESTROS_POLO } from "@modules/maestros/data/polo";
import { MAESTROS_SABANA } from "@modules/maestros/data/sabana";

/**
 * THE MASTERS A WAR CAN DRAW: those of the sanctuaries that already have theirs in their scene, and the kingdom of
 * clouds', which has none yet in its own: animals of the gorge under it (santuarios-guerra.ts `reino`), as a master must
 * be of its sanctuary's fauna (docs/canon/decisiones.md). Their looks in human form, ours.
 */
type MaestroGuerra = Pick<MaestroSantuario, "id" | "humana">;
const MAESTROS_REINO: readonly MaestroGuerra[] = [
  { id: "aguila", humana: { altura: 1.86, piel: 0x6a4a2e, ropa: 0xd8a63a, pantalon: 0x3a2c22 } },
  { id: "leopardo", humana: { altura: 1.78, piel: 0xd8d4cc, ropa: 0x3a5f8a, pantalon: 0x4a4a52 } },
  { id: "ibice", humana: { altura: 1.94, piel: 0x9a7a56, ropa: 0xe9eef4, pantalon: 0x54432f } },
];
export const MAESTROS_GUERRA: readonly MaestroGuerra[] = [...MAESTROS_SABANA, ...MAESTROS_POLO, ...MAESTROS_REINO];
export const maestroGuerra = (id: string): MaestroGuerra => MAESTROS_GUERRA.find((m) => m.id === id)!;
