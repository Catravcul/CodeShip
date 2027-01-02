import type { MaestroSantuario } from "@modules/maestros/domain/maestro";
import { MAESTROS_NUBES } from "@modules/maestros/data/nubes";
import { MAESTROS_POLO } from "@modules/maestros/data/polo";
import { MAESTROS_SABANA } from "@modules/maestros/data/sabana";

/**
 * THE MASTERS A WAR CAN DRAW: those of the sanctuaries that already have theirs in their scene, and those of the kingdom
 * of clouds, of the trench's floor and of the underground oasis, which have none yet in theirs: animals of the gorge under the clouds (the open clouds' six are in maestros/data/nubes.ts), of the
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
/**
 * THE REST OF THE ANIMALS OF THE MAPS: in a war a master is born of any animal its side has beaten on the map (Berón
 * 2026-12-30 11:24: «los maestros nacen de los animales vencidos/domesticados, por lo cual son locales y no dependen del
 * santuario»), so every species of every habitat has its look. Their skin, the colour of their fur, their feathers or
 * their shell in the morphology library; their clothes, of another colour their animal has (ours).
 * santuarios-guerra.test.ts asks for one for each species a habitat holds.
 */
const MAESTROS_DEL_MAPA: readonly MaestroGuerra[] = [
  // The gorge under the clouds.
  { id: "ansar", humana: { altura: 1.78, piel: 0xb8b6b0, ropa: 0xf0eee6, pantalon: 0x5a5854 } },
  { id: "paloma", humana: { altura: 1.72, piel: 0x8c8478, ropa: 0xf2f2ee, pantalon: 0x1e1e20 } },
  { id: "marmota", humana: { altura: 1.7, piel: 0xc98a3a, ropa: 0x8a6038, pantalon: 0x5a3e24 } },
  { id: "markhor", humana: { altura: 1.96, piel: 0x8a7a64, ropa: 0xe6dcc8, pantalon: 0x4a3c30 } },
  { id: "buitre", humana: { altura: 1.92, piel: 0xc9b28c, ropa: 0x6a4a34, pantalon: 0x3a2a20 } },
  { id: "bharal", humana: { altura: 1.88, piel: 0x8d8e94, ropa: 0xe4e2dc, pantalon: 0x33343a } },
  { id: "perdiz", humana: { altura: 1.74, piel: 0x8f8a80, ropa: 0xa86a3a, pantalon: 0x4a4038 } },
  // The trench's floor.
  { id: "elpidia", humana: { altura: 1.72, piel: 0xf4c8cc, ropa: 0x9a6a74, pantalon: 0x3a2a3a } },
  { id: "hirondellea-dubia", humana: { altura: 1.76, piel: 0xf2ece2, ropa: 0x2f6f8a, pantalon: 0x1e2e3e } },
  { id: "ofiura-hadal", humana: { altura: 1.82, piel: 0xd8c8b8, ropa: 0x8a6a5a, pantalon: 0x33291f } },
  { id: "enypniastes", humana: { altura: 1.8, piel: 0xd8586a, ropa: 0x60e0ff, pantalon: 0x4a1a2a } },
  { id: "bathycallisoma-schellenbergi", humana: { altura: 1.86, piel: 0xf0dcd4, ropa: 0xc89070, pantalon: 0x3a2e2a } },
  { id: "macellicephala", humana: { altura: 1.78, piel: 0xe0b090, ropa: 0x7a4a3a, pantalon: 0x2e2420 } },
  // The underground oasis.
  { id: "pez-popovo", humana: { altura: 1.74, piel: 0xe4d8d0, ropa: 0x6a8a9a, pantalon: 0x2a2e36 } },
  { id: "gamba-cueva", humana: { altura: 1.76, piel: 0xf6e6e0, ropa: 0xd88a7a, pantalon: 0x4a3a3e } },
  { id: "isopodo-cueva", humana: { altura: 1.8, piel: 0xf0e8da, ropa: 0x8a8478, pantalon: 0x3a362e } },
  { id: "anfipodo-cueva", humana: { altura: 1.72, piel: 0xf4eee4, ropa: 0x5a8a7a, pantalon: 0x2e3a36 } },
  // The flooded forest of the Amazon.
  { id: "pirarucu", humana: { altura: 1.94, piel: 0x6a7468, ropa: 0xb83a2e, pantalon: 0x2c3a34 } },
  { id: "boto", humana: { altura: 1.84, piel: 0xe0a0a4, ropa: 0x8fa0a8, pantalon: 0x5a4a54 } },
  { id: "caiman-negro", humana: { altura: 2, piel: 0x3a4238, ropa: 0xd8cc90, pantalon: 0x1e241e } },
  { id: "capibara", humana: { altura: 1.76, piel: 0x9a6a40, ropa: 0xd8b078, pantalon: 0x4a3424 } },
  { id: "hoatzin", humana: { altura: 1.8, piel: 0x8a4a2a, ropa: 0x4a88c0, pantalon: 0xe0c490 } },
  { id: "uacari-blanco", humana: { altura: 1.7, piel: 0xc8403a, ropa: 0xece4d4, pantalon: 0x6a5a4a } },
  { id: "jaguar", humana: { altura: 1.9, piel: 0xd89a48, ropa: 0x1f1a18, pantalon: 0xf0e2c0 } },
  { id: "charapa", humana: { altura: 1.72, piel: 0x6a6448, ropa: 0xe0c060, pantalon: 0x3a3626 } },
  { id: "anaconda", humana: { altura: 1.96, piel: 0x5a6a38, ropa: 0xd8a830, pantalon: 0x1e2418 } },
  // Hell Creek (earth medio).
  { id: "triceratops", humana: { altura: 2.02, piel: 0x8a7458, ropa: 0xc07a4a, pantalon: 0x54402e } },
  { id: "edmontosaurio", humana: { altura: 1.98, piel: 0xa08050, ropa: 0xb86038, pantalon: 0x4e4032 } },
  { id: "anquilosaurio", humana: { altura: 1.7, piel: 0x7a5e42, ropa: 0xe0cc9c, pantalon: 0x54402c } },
  { id: "paquicefalosaurio", humana: { altura: 1.84, piel: 0x7c7a4a, ropa: 0xc86a3a, pantalon: 0x4a4a2a } },
  { id: "tiranosaurio", humana: { altura: 2.1, piel: 0x8a5a38, ropa: 0xa8442a, pantalon: 0x33201a } },
  { id: "anzu", humana: { altura: 1.9, piel: 0x9a5230, ropa: 0x3a6a9a, pantalon: 0x3c2a24 } },
  { id: "aquerorraptor", humana: { altura: 1.72, piel: 0x8c6a4a, ropa: 0x4a78a0, pantalon: 0x33281f } },
  { id: "ornitomimo", humana: { altura: 1.94, piel: 0xb89a6a, ropa: 0xf4ecd8, pantalon: 0x7a5a38 } },
  { id: "tescelosaurio", humana: { altura: 1.76, piel: 0x6a8a4a, ropa: 0xd8c890, pantalon: 0x34502c } },
  { id: "campsosaurio", humana: { altura: 1.78, piel: 0x5e7050, ropa: 0xd8a020, pantalon: 0x34422e } },
];
export const MAESTROS_GUERRA: readonly MaestroGuerra[] = [...MAESTROS_SABANA, ...MAESTROS_POLO, ...MAESTROS_REINO, ...MAESTROS_NUBES, ...MAESTROS_FONDO, ...MAESTROS_OASIS, ...MAESTROS_DEL_MAPA];
/** A species with no look of its own yet (a habitat's new animal before its entry is written): plain, so it still shows. */
const SIN_FIGURA: MaestroGuerra["humana"] = { altura: 1.8, piel: 0xb89a7a, ropa: 0x8a8f96, pantalon: 0x3a3a3e };
export const maestroGuerra = (id: string): MaestroGuerra => MAESTROS_GUERRA.find((m) => m.id === id) ?? { id, humana: SIN_FIGURA };
