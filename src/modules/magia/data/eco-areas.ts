import type { AreaCatalogo } from "@modules/catalogos/data/en-escena";

/**
 * QUÉ DA ECO EN CADA ÁREA (Berón 2026-12-16: «¿es posible arreglar el hechizo de eco para que funcione en todos
 * lugares/plataformas y criaturas?»). docs/design/grimorio.md §Ecovisión en todas partes; docs/guardas.md.
 *
 * Un registro por área del catálogo (`AREAS_DE_NIVEL`): un área nueva no compila sin su fila. Cada una dice en qué
 * archivo vive su grimorio y qué le da al eco: su suelo (`ecoSuelo` o su `mar`), sus formas sólidas (`ecoFormas`) y
 * sus seres con su cuerpo (`objeto` en `seres`, `ecoSeres` o los rebaños de `ecoCuerpos`). La prueba (`eco-areas.test.ts`)
 * lee cada escena y exige que lo dé de verdad; sin grimorio, la razón que se dice en pantalla.
 */
export type EcoArea =
  | {
      /** El archivo de la escena que construye su entorno del grimorio (desde la raíz del repo). */
      readonly escena: string;
      /** Lo que es su suelo para el eco. */
      readonly suelo: string;
      readonly formas: string;
      /** Los seres que el eco llena de luces, sobre su cuerpo. */
      readonly seres: readonly string[];
      /** Si el eco no se dibuja allí, la razón que se dice al encenderlo (`GrimorioEntorno.sinEco`). */
      readonly sinEco?: string;
    }
  | {
      /** Sin grimorio aún: por qué (se dice en su guía). */
      readonly sinGrimorio: string;
    };

export const ECO_AREAS: Readonly<Record<AreaCatalogo, EcoArea>> = {
  s1: {
    escena: "src/sanctuary-one.ts",
    suelo: "el hielo de los casquetes, el glaciar, la laguna y el mar, los pisos y lo alto de cada cosa (su `mar`)",
    formas: "las paredes de los edificios-árbol y lo construido, y el iceberg a la deriva (`cajasDeEco`)",
    seres: ["las personas sobre su figura", "cada animal de los rebaños sobre su cuerpo (y los cercanos sobre su esqueleto)", "la anaconda", "los cerdos gigantes y las gallinas"],
  },
  "s1-area2": {
    // Su entorno del grimorio (`entornoArea2`) lo arma el 1 con lo que da la sabana (src/s1-segunda-area.ts).
    escena: "src/sanctuary-one.ts",
    suelo: "el terreno tal como se dibuja y el agua del río y las pozas",
    formas: "los kopjes y los árboles",
    seres: ["la fauna de base ×2 sobre su cuerpo", "el protector (el deinoterio)", "el emblema (el pangolín) y su cría"],
  },
  "s2-nave": {
    escena: "src/aerial-sanctuary.ts",
    suelo: "sin suelo: la nave está llena de agua (el eco sale de sus formas)",
    formas: "la pared de la esfera, sus burbujas, las esferas del sistema solar y lo construido (T129)",
    seres: ["los maestros y las entrenadoras", "la fauna abisal", "el kraken, el cangrejo herradura y el que va con el kraken"],
  },
  "s2-fondo": {
    escena: "src/fondo-hadal.ts",
    suelo: "el terreno de la fosa (`alturaFosa`)",
    formas: "—",
    seres: ["los peces del fondo", "el pez borrón y el Ichthyotitan sobre su malla (H6)"],
  },
  "s3-reino": {
    escena: "src/aerial-sanctuary.ts",
    suelo: "las nubes andables, los pisos y las plataformas del reino, lo alto de cada cosa (su `mar`)",
    formas: "lo construido de alrededor: troncos, paredes, molinos (`cajasDeEco`)",
    seres: ["el dragón", "las abejas", "las personas y los maestros", "los animales de los rebaños"],
  },
  "s3-isla": {
    escena: "src/aerial-sanctuary.ts",
    suelo: "el terreno de la isla, sus pisos y el mar (su `mar`)",
    formas: "lo construido de alrededor (`cajasDeEco`)",
    seres: ["el quetzalcoatlus guardián", "la paloma bravía", "los animales de la montaña", "las personas"],
  },
  s6: {
    escena: "src/main.ts",
    suelo: "—",
    formas: "—",
    seres: [],
    sinEco: "en las naves cada sala es su propia escena: sus efectos se dicen, no se dibujan",
  },
  s8: { sinGrimorio: "el Sol aún no tiene grimorio: allí no hay mando de hechizos (santuario-sol.ts)" },
};
