import { GROUPS, plan, split } from "@modules/fauna/domain/population";
import { BELUGAS, NESTS, SPECIES_MODEL, STAFF } from "@modules/sanctuary-one/data/site";
import { ANIMALS_PER_PERSON_S1 } from "@modules/sanctuary-one/data/layout";
import { AREA2_S1, radioGrupoArea } from "@modules/sanctuary-one/data/segunda-area";
import { ROUTINES } from "@modules/aerial-sanctuary/data/bioma-rutinas";

/** Un grupo tal como lo pone su escena: de qué especie, cuántos (crías incluidas) y en qué radio andan juntos (m). */
export interface GrupoEnEscena {
  readonly especie: string;
  readonly n: number;
  readonly radio: number;
  readonly donde: string;
  /** Un grupo fuera de lo común a propósito, con su porqué (el lobo solitario, T22). */
  readonly aparte?: string;
}

/**
 * N2: los grupos del 1, fuera, como los pone `layout.ts`: cada nido es un grupo (su parte del plan, `split` entre los
 * nidos de su especie, o su número propio, el lobo solitario), con las crías junto a sus madres (`lifeOf`); la colonia
 * de gaviotas marfil y las manadas de belugas.
 */
export function gruposS1Fuera(k = ANIMALS_PER_PERSON_S1): GrupoEnEscena[] {
  const counts = plan(STAFF.length + 1, k);
  const usados = new Map<string, number>();
  const out: GrupoEnEscena[] = [];
  for (const n of NESTS) {
    const gi = usados.get(n.species) ?? 0;
    if (n.fijo === undefined) usados.set(n.species, gi + 1);
    const qty = n.fijo ?? split(counts.get(n.species) ?? 0, GROUPS[n.species] ?? 1)[gi] ?? 0;
    const aparte = n.fijo !== undefined ? "T22: el que deja su grupo y anda solo hasta formar el suyo (el lobo solitario: Mech y Boitani 2003)" : undefined;
    if (qty > 0) out.push({ especie: SPECIES_MODEL[n.species]!, n: qty, radio: n.radius, donde: `nido ${gi + 1} (${Math.round(n.x)}, ${Math.round(n.z)})`, ...(aparte ? { aparte } : {}) });
  }
  const gaviotas = counts.get("IvoryGull") ?? 0;
  if (gaviotas) out.push({ especie: "gaviota-marfil", n: gaviotas, radio: 10, donde: "la colonia del nunatak" });
  for (const b of BELUGAS) out.push({ especie: "beluga", n: b.n, radio: 30, donde: b.name });
  return out;
}

/**
 * N2: los grupos de la sabana, como los pone `s1-segunda-area.ts` (`poblar`): los de cada especie, en su sitio (cada uno
 * da vueltas por su círculo dentro de él); los de la migración, en su marcha.
 */
export function gruposSabana(): GrupoEnEscena[] {
  const sitios = new Map(AREA2_S1.sitios().map((s) => [s.id, s]));
  return AREA2_S1.fauna.map((f) => {
    const s = sitios.get(f.sitio)!;
    return { especie: f.id, n: f.n, radio: f.migra ? (AREA2_S1.migracion?.ancho ?? 0) / 2 : radioGrupoArea(AREA2_S1, f, s), donde: f.migra ? "la gran migración" : f.sitio };
  });
}

/** N2: en el 3, ¿anda la especie con los suyos (su rutina sigue el centro del grupo, `herd`)? */
export const enGrupoS3 = (especie: string): boolean => !!ROUTINES[especie]?.herd;
