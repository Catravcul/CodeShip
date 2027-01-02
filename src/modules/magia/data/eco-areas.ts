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
    // El polo del dragón, que tomó el sitio del glaciar (2026-12-26); los demás escenarios sueltos del 1, igual.
    escena: "src/escena-suelta.ts",
    suelo: "el hielo, la tierra, los pisos de los edificios-árbol o el agua bajo cada punto (`ecoSuelo`)",
    formas: "las paredes, el cristal y los troncos de los edificios-árbol (`cajasDeEco`)",
    seres: ["las personas sobre su figura", "cada animal sobre su cuerpo", "los maestros", "los lobos invitados"],
  },
  "s1-area2": {
    escena: "src/escena-suelta.ts",
    suelo: "el terreno de la Sabana y el agua de sus ríos y su lago",
    formas: "— (sus salas, cada una en su escena)",
    seres: ["las personas sobre su figura", "la fauna sobre su cuerpo", "los maestros"],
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
  "s1-earth-medium": {
    escena: "src/escena-suelta.ts",
    suelo: "el terreno de la cuenca, sus islas y el agua del río y las lagunas (`ecoSuelo`)",
    formas: "— (sus edificios y sus troncos no se tocan)",
    seres: ["los animales de Hell Creek sobre su cuerpo", "las personas sobre su figura"],
  },
  "s3-nubes": {
    escena: "src/escena-suelta.ts",
    suelo: "el terreno de las nubes, sus islas y el agua de su laguna y sus cauces (`ecoSuelo`)",
    formas: "— (sus edificios y sus troncos no se tocan)",
    seres: ["los insectos prehistóricos sobre su cuerpo", "las personas sobre su figura"],
  },
  s4: {
    escena: "src/escena-suelta.ts",
    suelo: "la roca de la caverna y el agua de su lago y sus pozas (`ecoSuelo`)",
    formas: "— (sus edificios y colosales no se tocan)",
    seres: ["la fauna de la cueva sobre su cuerpo", "sus dos jefes finales"],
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
