import type { MaestroSantuario } from "@modules/maestros/domain/maestro";
import { MAESTROS_POLO } from "@modules/maestros/data/polo";
import { MAESTROS_SABANA } from "@modules/maestros/data/sabana";

/**
 * THE MASTERS A WAR CAN DRAW: those of the sanctuaries that already have theirs in their scene, and those of the kingdom
 * of clouds, of the trench's floor and of the underground oasis, which have none yet in theirs: animals of the gorge under the clouds, of the
 * trench and of the Dinaric caves (santuarios-guerra.ts `reino`, `fondo`, `oasis`), as a master must be of its sanctuary's fauna (docs/canon/decisiones.md). Their looks in human form, ours.
 */
type MaestroGuerra = Pick<MaestroSantuario, "id" | "humana">;
const MAESTROS_REINO: readonly MaestroGuerra[] = [
  { id: "aguila", humana: { altura: 1.86, piel: 0x6a4a2e, ropa: 0xd8a63a, pantalon: 0x3a2c22 } },
  { id: "leopardo", humana: { altura: 1.78, piel: 0xd8d4cc, ropa: 0x3a5f8a, pantalon: 0x4a4a52 } },
  { id: "ibice", humana: { altura: 1.94, piel: 0x9a7a56, ropa: 0xe9eef4, pantalon: 0x54432f } },
];
const MAESTROS_FONDO: readonly MaestroGuerra[] = [
  { id: "pez-caracol-hadal", humana: { altura: 1.74, piel: 0xe8c4c4, ropa: 0x2f7f9a, pantalon: 0x1f3a4a } },
  { id: "eurythenes-andhakarae", humana: { altura: 1.9, piel: 0xc8553a, ropa: 0x24465e, pantalon: 0x16283a } },
  { id: "bassozetus", humana: { altura: 1.84, piel: 0x8a8078, ropa: 0x5fd0c4, pantalon: 0x2a3a44 } },
];
const MAESTROS_OASIS: readonly MaestroGuerra[] = [
  { id: "proteo", humana: { altura: 1.76, piel: 0xf0c4b4, ropa: 0x37b0ac, pantalon: 0x4a3558 } },
  { id: "murcielago-cueva", humana: { altura: 1.8, piel: 0x8a6248, ropa: 0x7a4fa0, pantalon: 0x33283f } },
  { id: "escarabajo-cueva", humana: { altura: 1.88, piel: 0xb0713c, ropa: 0xe0a83c, pantalon: 0x5a3a2a } },
];
export const MAESTROS_GUERRA: readonly MaestroGuerra[] = [...MAESTROS_SABANA, ...MAESTROS_POLO, ...MAESTROS_REINO, ...MAESTROS_FONDO, ...MAESTROS_OASIS];
export const maestroGuerra = (id: string): MaestroGuerra => MAESTROS_GUERRA.find((m) => m.id === id)!;
