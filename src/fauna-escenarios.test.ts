import { FAUNA_TIERRA, TRATOS_TIERRA } from "@modules/earth-medium/data/fauna";
import { FAUNA_NUBES, TRATOS_NUBES } from "@modules/nubes-abierto/data/fauna";
import { FAUNA_OASIS, TRATOS_OASIS } from "@modules/oasis/data/fauna";
import { describe, expect, it } from "vitest";
import { morfologia } from "@modules/fauna/data/morfologia";
import { conductasDe } from "@modules/fauna/data/morfologia/conductas-catalogo";
import { FAUNA_SELVA } from "@modules/selva/data/mamiraua";
import { TRATOS_SELVA } from "@modules/selva/data/tratos-selva";
import { FAUNA_POLO } from "@modules/polo/data/hinlopen";
import { TRATOS_POLO } from "@modules/polo/data/tratos-polo";
import { AREA2_S1 } from "@modules/sanctuary-one/data/segunda-area";
import { FAUNA_SAB_MAP, TRATOS_SAB_MAP } from "@modules/sabana/data/fauna";
import type { TratoHumano } from "@modules/fauna/domain/ataque-humano";

/**
 * GUARDA (Berón 2026-12-17: «debemos tener guards que obliguen en la creación de animales a que se creen en detalle
 * visualmente y en comportamiento»; la selva tenía su fauna en datos pero no en la escena). Cada escenario con fauna
 * propia declara aquí: sus especies, el archivo de la escena que las pone y sus tratos con las personas. Cada especie:
 * - EN LA ESCENA: el archivo de la escena importa la lista de su fauna (no basta con tenerla en datos);
 * - EN DETALLE VISUAL: su morfología con esqueleto (≥5 huesos), ≥5 medidas con fuente (≥1 real) y paleta;
 * - EN MOVIMIENTO: ≥2 gestos (andar/nadar/volar y otro);
 * - EN COMPORTAMIENTO: ≥5 conductas de ≥4 categorías y su trato con las personas (aunque sea huir o ignorarla).
 * Un escenario nuevo con animales entra en `ESCENARIOS_FAUNA`.
 */
interface FaunaEscenario {
  readonly especies: readonly string[];
  readonly escena: string;
  /** El nombre que la escena debe importar o usar (su lista de fauna). */
  readonly usa: string;
  readonly tratos: Readonly<Record<string, TratoHumano>>;
}

const ESCENARIOS_FAUNA: Readonly<Record<string, FaunaEscenario>> = {
  selva: { especies: FAUNA_SELVA.map((f) => f.id), escena: "src/selva-fauna.ts", usa: "FAUNA_SELVA", tratos: TRATOS_SELVA },
  polo: { especies: FAUNA_POLO.map((f) => f.id), escena: "src/polo-fauna.ts", usa: "FAUNA_POLO", tratos: TRATOS_POLO },
  oasis: { especies: FAUNA_OASIS.map((f) => f.id), escena: "src/oasis-fauna.ts", usa: "FAUNA_OASIS", tratos: TRATOS_OASIS },
  "earth-medium": { especies: FAUNA_TIERRA.map((f) => f.id), escena: "src/earth-medium-fauna.ts", usa: "FAUNA_TIERRA", tratos: TRATOS_TIERRA },
  nubes: { especies: FAUNA_NUBES.map((f) => f.id), escena: "src/nubes-fauna.ts", usa: "FAUNA_NUBES", tratos: TRATOS_NUBES },
  // The new savanna (SAB-MAP-001) is the escenario `sabana` now; the Serengeti's scene is kept, no longer opened.
  sabana: { especies: FAUNA_SAB_MAP.map((f) => f.id), escena: "src/sabana-fauna.ts", usa: "FAUNA_SAB_MAP", tratos: TRATOS_SAB_MAP },
  serengeti: { especies: [...new Set(AREA2_S1.fauna.map((f) => f.id))], escena: "src/s1-segunda-area.ts", usa: "AREA2_S1", tratos: AREA2_S1.tratos },
};

/** Huecos que ya existían cuando nació la guarda (no crece: cada uno se cierra y se borra de aquí). */
const PENDIENTES: ReadonlySet<string> = new Set([]);

const sinComentarios = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

describe("cada animal de cada escenario está en su escena, en detalle y con su conducta", () => {
  for (const [esc, f] of Object.entries(ESCENARIOS_FAUNA)) {
    it(`${esc}: su escena pone su fauna`, async () => {
      // @ts-expect-error: node's fs, in a test only (the project has no @types/node)
      const { readFileSync } = (await import("node:fs")) as { readFileSync(p: string, e: string): string };
      expect(sinComentarios(readFileSync(f.escena, "utf8"))).toContain(f.usa);
      expect(f.especies.length).toBeGreaterThan(0);
    });
    for (const id of f.especies)
      it(`${esc} · ${id}: forma, movimiento, conductas y trato`, () => {
        const fallos: string[] = [];
        const m = morfologia(id);
        if (!m) fallos.push("sin morfología");
        else {
          if (m.esqueleto.length < 5) fallos.push(`esqueleto de ${m.esqueleto.length} huesos`);
          if (m.medidas.length < 5) fallos.push(`${m.medidas.length} medidas`);
          if (!m.medidas.some((x) => x.fuente.etiqueta === "real")) fallos.push("ninguna medida real");
          if (!Object.keys(m.paleta).length) fallos.push("sin paleta");
          if (m.movimiento.gestos.length < 2) fallos.push(`${m.movimiento.gestos.length} gestos`);
        }
        const cs = conductasDe(id);
        if (cs.length < 5 || new Set(cs.map((c) => c.categoria)).size < 4) fallos.push(`conductas: ${cs.length}`);
        if (!f.tratos[id]) fallos.push("sin trato con las personas");
        if (PENDIENTES.has(`${esc}:${id}`)) return;
        expect(fallos, fallos.join(", ")).toEqual([]);
      });
  }
});
