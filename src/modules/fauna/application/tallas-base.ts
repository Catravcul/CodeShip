import type { LevelId } from "@modules/levels/data/levels";
import { MODELS } from "@modules/sanctuary-one/data/catalog";
import { AREA2_S1 } from "@modules/sanctuary-one/data/segunda-area";
import { OVERRIDES, escalaFuera, resolve } from "@modules/sanctuary-one/data/overrides";
import { ESPECIES_S2, FUERA_S2, escalaS2 } from "@modules/aerial-sanctuary/data/fauna-s2";
import { ESPECIES_HADAL, FIJOS_HADAL, FLORA_HADAL, escalaHadal } from "@modules/aerial-sanctuary/data/fondo-hadal";
import { FUERA_S3, REAL_BIOME } from "@modules/aerial-sanctuary/data/bioma-real";
import { FAUNA_OASIS, FUERA_OASIS } from "@modules/oasis/data/fauna";
import { FLORA_PREHISTORICA, FUERA_PREHISTORICO } from "@modules/aerial-sanctuary/data/prehistorico";
import { FLORA_CRETACICA } from "@modules/earth-medium/data/cretacico";
import { FAUNA_TIERRA, FUERA_TIERRA } from "@modules/earth-medium/data/fauna";
import { ES_TIERRA, adultaTierra } from "@modules/earth-medium/domain/plantado";
import { FAUNA_NUBES } from "@modules/nubes-abierto/data/fauna";
import { ES, adulta } from "@modules/nubes-abierto/domain/plantado";
import { FAUNA_POLO, FLORA_POLO, FUERA_POLO } from "@modules/polo/data/hinlopen";
import { ARBOLES, FAUNA_SELVA, FUERA_SELVA } from "@modules/selva/data/mamiraua";
import { bosque } from "@modules/selva/domain/varzea";
import { SAB_MAP } from "@modules/sabana/data/sab-map";
import { FAUNA_SAB_MAP } from "@modules/sabana/data/fauna";
import { ESPECIES as FLORA_SABANA } from "@modules/sabana/domain/flora";
import { ESCALA_FUERA } from "@modules/sabana/domain/habitats";
import { morfologia } from "../data/morfologia";
import type { AnimalSpec } from "@modules/aerial-sanctuary/data/bioma";

/** D173 (reglas.md §6.3, D87): la fauna y la flora de base, al menos el doble de su tamaño real. */
export const DOBLE_MINIMO = 2;

/** Una especie de base de un área: cuántas veces su tamaño real se dibuja (y su largo real, si lo hay). */
export interface TallaBase {
  readonly id: string;
  readonly reino: "animal" | "planta";
  /** Su largo real (m: el mayor de sus lados); las plantas dibujadas a mano del 3 no lo tienen. */
  readonly realM?: number;
  /** Dibujo ÷ real. */
  readonly factor: number;
}

const deMorfologia = (id: string, factor: number): TallaBase => ({ id, reino: "animal", realM: morfologia(id)!.largo.valor, factor });

/** Un área con fauna de base: sus especies, sacadas de las listas que usa su escena (una especie nueva entra sola). */
export interface AreaFauna {
  readonly id: string;
  readonly nombre: string;
  readonly especies: () => readonly TallaBase[];
}

/**
 * EL REGISTRO DE LAS TALLAS DE BASE (D173, D175; T134): cada área de cada santuario con fauna de base (no los
 * protectores, los emblemas ni los maestros, que tienen sus tallas propias), por `LevelId` (un santuario nuevo no
 * compila sin su entrada; `null` mientras no tenga fauna de base). Cada factor sale de la misma función o constante con
 * la que su escena dibuja: si alguien la cambia, o vuelve a poner un tope, la prueba común (tallas-base.test.ts) falla.
 */
export const AREAS_FAUNA: Readonly<Record<LevelId, readonly AreaFauna[] | null>> = {
  terrestre: [
    {
      id: "s1:fuera",
      nombre: "el 1, fuera (el mar, los casquetes, la lengua del glaciar y los icebergs)",
      // layout.ts `place`: fuera, la escala del modelo por `escalaFuera`; cualquier animal del catálogo que salga fuera.
      especies: () =>
        MODELS.filter((d) => d.category === "animal" || OVERRIDES.fuera?.floraModelos?.includes(d.id)).map((d) => ({
          id: d.id,
          reino: d.category === "animal" ? "animal" : "planta",
          realM: Math.max(d.size.x, d.size.y, d.size.z),
          factor: (resolve(d).escala ?? 1) * escalaFuera(d),
        })),
    },
    {
      id: `s1:${AREA2_S1.id}`,
      nombre: `el 1, ${AREA2_S1.nombre.toLowerCase()} (K7: s1-segunda-area.ts)`,
      especies: () => [
        ...AREA2_S1.fauna.map((f): TallaBase => ({ id: f.id, reino: "animal", realM: f.realM, factor: AREA2_S1.fuera })),
        { id: "arboles", reino: "planta", factor: AREA2_S1.fuera },
      ],
    },
    {
      id: "s1:sabana-map",
      nombre: "el 1, la Sabana de hoy (sabana-fauna.ts, sabana/domain/flora.ts)",
      especies: () => [
        ...FAUNA_SAB_MAP.map((f) => deMorfologia(f.id, ESCALA_FUERA)),
        ...FLORA_SABANA.map((f): TallaBase => ({ id: f.id, reino: "planta", realM: f.alto[1], factor: SAB_MAP.escalaVida })),
      ],
    },
    {
      id: "s1:polo",
      nombre: "el 1, el polo del dragón y el Terreno Polar, la misma escena (polo-fauna.ts, polo-arte.ts)",
      especies: () => [
        ...FAUNA_POLO.map((f) => deMorfologia(f.id, FUERA_POLO)),
        ...FLORA_POLO.map((f): TallaBase => ({ id: f.id, reino: "planta", realM: f.altoM, factor: FUERA_POLO })),
      ],
    },
    {
      id: "s1:earth-medium",
      nombre: "el 1, earth medio en mundo abierto (earth-medium-fauna.ts, earth-medium-flora.ts)",
      especies: () => [
        ...FAUNA_TIERRA.map((e): TallaBase => ({ id: e.id, reino: "animal", realM: morfologia(e.id)!.largo.valor, factor: FUERA_TIERRA })),
        ...(Object.entries(ES_TIERRA) as [Parameters<typeof adultaTierra>[0], string][]).map(([porte, id]): TallaBase => {
          const real = FLORA_CRETACICA.find((f) => f.id === id)!.alto.valor;
          return { id, reino: "planta", realM: real, factor: adultaTierra(porte) / real };
        }),
      ],
    },
    {
      id: "s1:selva",
      nombre: "el 1, la selva amazónica (selva-fauna.ts, selva/domain/varzea.ts)",
      especies: () => {
        // (The middle height of each kind in the forest drawn: each tree varies ±20 %.)
        const altos = new Map<string, number[]>();
        for (const t of bosque()) altos.set(t.tipo, [...(altos.get(t.tipo) ?? []), t.alto]);
        return [
          ...FAUNA_SELVA.map((f) => deMorfologia(f.id, FUERA_SELVA)),
          ...(Object.entries(ARBOLES) as [keyof typeof ARBOLES, { readonly altoM: number }][]).map(([id, a]): TallaBase => {
            const v = altos.get(id)!;
            return { id, reino: "planta", realM: a.altoM, factor: Math.round(((Math.min(...v) + Math.max(...v)) / 2 / a.altoM) * 20) / 20 };
          }),
        ];
      },
    },
  ],
  marino: [
    {
      id: "s2:abisal",
      nombre: "el 2, la fauna abisal de la nave (s2-fauna-abisal.ts)",
      especies: () => [
        ...ESPECIES_S2.map((e): TallaBase => ({ id: e.id, reino: "animal", realM: e.largo.value, factor: escalaS2(e.id) })),
        { id: "flora", reino: "planta", factor: FUERA_S2.flora },
      ],
    },
    {
      id: "s2:fondo-fosa",
      nombre: "el 2, el fondo de la fosa (fondo-hadal.ts)",
      especies: () => [
        ...[...ESPECIES_HADAL, ...FIJOS_HADAL].map((e): TallaBase => ({ id: e.id, reino: "animal", realM: e.largo.value, factor: escalaHadal(e.id) })),
        // Berón 2026-12-16: «la regla de doble tamaño también se debe aplicar a la flora» (los xenofióforos).
        ...FLORA_HADAL.map((f): TallaBase => ({ id: f.id, reino: "planta", realM: f.largo.value, factor: escalaHadal(f.id) })),
      ],
    },
  ],
  aereo: [
    {
      id: "s3:isla",
      nombre: "el 3, la Isla de las alturas (Galápagos: s3-biome-models.ts)",
      especies: () =>
        REAL_BIOME.species.flatMap((s): TallaBase[] =>
          s.kind === "animal"
            ? [{ id: s.id, reino: "animal", realM: Math.max((s as AnimalSpec).size.x, (s as AnimalSpec).size.y, (s as AnimalSpec).size.z), factor: REAL_BIOME.drawScale ?? 1 }]
            : s.kind === "planta"
              ? [{ id: s.id, reino: "planta", factor: FUERA_S3.flora }]
              : [],
        ),
    },
    {
      id: "s3:nubes",
      nombre: "el 3, las nubes en mundo abierto (nubes-fauna.ts, nubes-abierto-flora.ts)",
      especies: () => [
        ...FAUNA_NUBES.map((e): TallaBase => ({ id: e.id, reino: "animal", realM: morfologia(e.id)!.largo.valor, factor: FUERA_PREHISTORICO })),
        ...(Object.entries(ES) as [Parameters<typeof adulta>[0], string][]).map(([porte, id]): TallaBase => {
          const real = FLORA_PREHISTORICA.find((f) => f.id === id)!.alto.valor;
          return { id, reino: "planta", realM: real, factor: adulta(porte) / real };
        }),
      ],
    },
  ],
  // La nave del 3 solo tiene sus maestros (D7); el 5, el 6 y el 8 aún no tienen fauna de base: su área va aquí con la primera.
  subterraneo: [
    {
      id: "s4:oasis",
      // (Its plants are fiction, glowing mushrooms of metres and trees of none real: oasis-flora.ts.)
      nombre: "el 4, el oasis subterráneo (oasis-fauna.ts)",
      especies: () => FAUNA_OASIS.map((e): TallaBase => ({ id: e.id, reino: "animal", realM: morfologia(e.id)!.largo.valor, factor: FUERA_OASIS })),
    },
  ],
  nucleo: null,
  espacio: null,
  sol: null,
};

/** Las especies de base de un área. */
export const tallasDe = (a: AreaFauna): readonly TallaBase[] => a.especies();
