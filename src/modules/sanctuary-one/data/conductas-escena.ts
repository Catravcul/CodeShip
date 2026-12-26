import type { AccionEscena } from "@modules/fauna/domain/gesto-conducta";

/**
 * THE GALLERY'S BEHAVIOURS IN SANCTUARY 1'S SCENE (T28; Berón 2026-12-08, D6: «las escenas usan el catálogo de
 * conductas de la galería, que hay que seguir completando hasta que sean fieles a los animales reales»). For each
 * species (the catalogue's model) and each thing it does in the scene (the ecosystem's intent, its habit or its
 * journey), the action its figure does and the gallery's behaviour (`fauna/data/morfologia/conductas*.ts`) it comes
 * from, so the scene and the gallery show the same, real thing; `conductas-escena.test.ts` checks that the behaviour
 * exists and that its actors do that action.
 */
export interface EnEscena {
  readonly accion: AccionEscena;
  /** «especie:id» of the gallery's behaviour. */
  readonly conducta: string;
}

const e = (accion: AccionEscena, conducta: string): EnEscena => ({ accion, conducta });

export const CONDUCTAS_EN_ESCENA: Readonly<Record<string, Readonly<Record<string, EnEscena>>>> = {
  "oso-polar": { defender: e("amenaza", "oso-polar:defensa"), "atacar-humano": e("luchar", "oso-polar:lucha-juego"), "amenazar-humano": e("amenaza", "oso-polar:defensa"), "jugar-humano": e("luchar", "oso-polar:lucha-juego"), "carino-humano": e("dormir", "oso-polar:dormir"), rivalizar: e("luchar", "oso-polar:lucha-juego"), descansar: e("dormir", "oso-polar:dormir") },
  "buey-almizclero": { defender: e("embestir", "buey-almizclero:circulo"), "atacar-humano": e("embestir", "buey-almizclero:embestida"), "amenazar-humano": e("embestir", "buey-almizclero:circulo"), rivalizar: e("embestir", "buey-almizclero:embestida") },
  reno: { rivalizar: e("embestir", "reno:celo") },
  "liebre-artica": { rivalizar: e("luchar", "liebre-artica:boxeo"), cortejar: e("luchar", "liebre-artica:boxeo") },
  morsa: { defender: e("amenaza", "morsa:defensa-oso"), "atacar-humano": e("embestir", "morsa:pelea-colmillos"), "amenazar-humano": e("amenaza", "morsa:defensa-oso"), rivalizar: e("embestir", "morsa:pelea-colmillos") },
  ballena: { defender: e("coletazo", "ballena:defensa"), "atacar-humano": e("coletazo", "ballena:defensa"), "amenazar-humano": e("coletazo", "ballena:defensa"), "jugar-humano": e("saltar", "ballena:salto"), saltar: e("saltar", "ballena:salto") },
  orca: { saltar: e("saltar", "orca:asomarse"), "jugar-humano": e("saltar", "orca:asomarse") },
  pinguino: { defender: e("amenaza", "pinguino:guarderia"), "atacar-humano": e("amenaza", "pinguino:guarderia"), "amenazar-humano": e("amenaza", "pinguino:guarderia"), cortejar: e("erguido", "pinguino:extasis") },
  "pinguino-emperador": { defender: e("alerta", "pinguino-emperador:incubar-pies") },
  "zorro-artico": { defender: e("amenaza", "zorro-artico:defensa"), descansar: e("dormir", "zorro-artico:dormir"), "carino-humano": e("dormir", "zorro-artico:dormir") },
  "lobo-artico": { defender: e("amenaza", "lobo-artico:defensa"), descansar: e("dormir", "lobo-artico:dormir"), "atacar-humano": e("amenaza", "lobo-artico:defensa"), "amenazar-humano": e("amenaza", "lobo-artico:defensa"), "carino-humano": e("dormir", "lobo-artico:dormir") },
  "petrel-niveo": { defender: e("escupir", "petrel-niveo:aceite"), "atacar-humano": e("escupir", "petrel-niveo:aceite"), "amenazar-humano": e("escupir", "petrel-niveo:aceite"), rivalizar: e("escupir", "petrel-niveo:aceite") },
  foca: { descansar: e("dormir", "foca:dormir"), "carino-humano": e("dormir", "foca:dormir") },
  // K8: the Arctic pairs of the ones kept for a future biome (the entries above for them stay).
  "foca-anillada": { descansar: e("dormir", "foca-anillada:sol"), "carino-humano": e("dormir", "foca-anillada:sol") },
  "gaviota-marfil": { defender: e("amenaza", "gaviota-marfil:defensa"), "atacar-humano": e("amenaza", "gaviota-marfil:defensa"), "amenazar-humano": e("amenaza", "gaviota-marfil:defensa") },
  arao: { descansar: e("dormir", "arao:borde-hielo") },
};

/** Its actions by what it does, for `accionDeConducta`. */
export const accionesDe = (modelo: string): Readonly<Record<string, AccionEscena>> | undefined => {
  const c = CONDUCTAS_EN_ESCENA[modelo];
  return c && Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.accion]));
};
