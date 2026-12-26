// Prints what each escenario still lacks under the law of the sanctuaries (docs/canon/decisiones.md, pendientes LS).
import { LEY_ESCENARIOS } from "../../src/modules/levels/data/ley-santuarios.ts";
import { informe } from "../../src/modules/levels/domain/ley-santuarios.ts";

console.log(informe(LEY_ESCENARIOS));
