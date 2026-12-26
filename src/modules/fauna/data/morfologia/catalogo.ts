import { MORFOLOGIAS } from "./index";
import { DEINOTERIO, PALOMA_BRAVIA, PANGOLIN, PEZ_BORRON } from "./guardianes";
import type { Morfologia } from "./tipos";

/** Every species of the animals' catalogue (src/morfologia-galeria.ts), by sanctuary and name: the library and the second parts' emblems (T128). */
export const ESPECIES_CATALOGO: readonly Morfologia[] = [...MORFOLOGIAS, PALOMA_BRAVIA, PEZ_BORRON, DEINOTERIO, PANGOLIN].sort((a, b) => a.santuario - b.santuario || a.nombre.localeCompare(b.nombre, "es"));
