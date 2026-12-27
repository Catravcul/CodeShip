/**
 * WHAT EACH SANCTUARY BRINGS TO A WAR (docs/design/macrocosmos.md §7, the canon's D-C4 «cada santuario con su propio
 * catálogo de edificios»): the light model of each building that already exists in its scene (tools/guerra/ligeros.mjs;
 * the others are drawn by code), who its masters, insignia, guardian and final boss are. A new sanctuary is one entry.
 */
export interface SantuarioGuerra {
  readonly escenario: string;
  readonly nombre: string;
  /** Building of the army (`EDIFICIOS` id) → its light model (public/modelos/guerra/<id>.glb.gz). */
  readonly modelos: Readonly<Record<string, string>>;
  /** The masters one sees (level 2, their species), its insignia (3), its guardian (4) and its final boss (5). */
  readonly maestros: readonly string[];
  readonly insignia: { readonly especie: string; readonly nombre: string };
  /** The herds that wander its land (`GRUPOS_REALES`: how many live together), of real length (m). */
  readonly fauna: readonly { readonly especie: string; readonly n: number; readonly largoM: number }[];
  readonly guardian: { readonly nombre: string; readonly modelo: string };
  /** None: still to be designed with Berón (LS1); then nobody plays level 5 in that war. */
  readonly jefe?: { readonly nombre: string; readonly modelo: string };
}

export const SANTUARIOS_GUERRA: readonly SantuarioGuerra[] = [
  {
    escenario: "sabana",
    nombre: "La Sabana",
    // SAB-006 (Alimentación) stands for the fields until SAB-007 has a model; SAB-005 (Convivencia) for the shelter.
    modelos: { principal: "sab-003", residencias: "sab-004", biblioteca: "sab-002", gimnasio: "sab-001", acogida: "sab-005", campos: "sab-006" },
    maestros: ["leon", "elefante-africano", "cebra"],
    insignia: { especie: "pangolin-terrestre", nombre: "El pangolín" },
    fauna: [
      { especie: "nu", n: 11, largoM: 2 },
      { especie: "cebra", n: 6, largoM: 2.3 },
      { especie: "gacela-thomson", n: 7, largoM: 0.95 },
      { especie: "elefante-africano", n: 4, largoM: 6.5 },
      { especie: "jirafa", n: 3, largoM: 4.3 },
      { especie: "avestruz", n: 5, largoM: 2.4 },
      { especie: "facoquero", n: 4, largoM: 1.25 },
    ],
    guardian: { nombre: "El dragón de la sabana", modelo: "dragon" },
  },
  {
    escenario: "polo-dragon",
    nombre: "El Polo del dragón",
    modelos: { principal: "polo-servicios", residencias: "polo-ciencias", taller: "polo-produccion", gimnasio: "polo-entrenamiento", campos: "polo-campos" },
    maestros: ["oso-polar", "zorro-artico", "reno"],
    insignia: { especie: "morsa", nombre: "La morsa" },
    fauna: [
      { especie: "reno", n: 7, largoM: 1.9 },
      { especie: "zorro-artico", n: 3, largoM: 0.6 },
      { especie: "oso-polar", n: 2, largoM: 2.5 },
    ],
    guardian: { nombre: "El dragón de hielo", modelo: "dragon-hielo" },
    jefe: { nombre: "El Wendigo", modelo: "wendigo" },
  },
];

export const santuarioGuerra = (escenario: string): SantuarioGuerra | undefined => SANTUARIOS_GUERRA.find((s) => s.escenario === escenario);
/** Level 5 plays only when every sanctuary in the war has its final boss. */
export const conJefes = (escenarios: readonly string[]): boolean => escenarios.every((e) => !!santuarioGuerra(e)?.jefe);
