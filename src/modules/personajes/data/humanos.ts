import { STAFF } from "@modules/sanctuary-one/data/site";

/**
 * EVERY HUMAN WE HAVE, the same in every sanctuary of the open world (reglas.md §6.6; Berón 2027-01-01: «de momento en el
 * mundo abierto no tenemos definido personajes concretos para ningún santuario, de modo que se colocan a los humanos que
 * tenemos en todos los santuarios existentes o que se creen, es regla»). Doménica, whom one plays, apart.
 */
export const HUMANOS: readonly string[] = STAFF;

/** The people of every sanctuary for its «animals per person» (reglas.md §6.2): all of them and Doménica. */
export const PERSONAS_SANTUARIO = HUMANOS.length + 1;

/**
 * WHICH ESCENARIOS HAVE THEM ALL (levels/data/escenarios.ts ids). A new one does not pass `humanos.test.ts` without its row:
 * the code that puts them there, or the adaptation (written in reglas.md §6.6 too), or its known debt.
 */
export const HUMANOS_EN: Readonly<Record<string, { readonly estan: string } | { readonly adaptacion: string } | { readonly falta: string }>> = {
  "polo-dragon": { estan: "src/polo-personas.ts: su jornada en los edificios-árbol" },
  "terreno-polar": { estan: "polo/application/gente-polares.ts: en los seis edificios, el témpano y la banquisa" },
  sabana: { estan: "src/sabana-personas.ts: su jornada en los edificios" },
  selva: { estan: "selva/application/gente.ts: en la restinga, la sumaúma, la playa y el lago" },
  "earth-medium": { estan: "earth-medium/application/gente.ts: en los claros del terreno y las plazas de cuatro edificios" },
  nave: { estan: "las 16 entrenadoras en su jornada (s3-trainers.ts) y, cuando las lleva fuera, en los pisos con los demás (aerial-sanctuary/application/gente.ts)" },
  fondo: { estan: "aerial-sanctuary/application/gente.ts: junto a la compuerta, los xenofióforos y las chimeneas" },
  reino: { estan: "las 16 entrenadoras en su jornada (s3-trainers.ts) y, cuando las lleva fuera, en los pisos con los demás (aerial-sanctuary/application/gente.ts)" },
  isla: { estan: "aerial-sanctuary/application/gente.ts: en la explanada, la estación, la pradera y el glaciar" },
  oasis: { estan: "oasis/application/gente.ts: en el mirador, las repisas, el gran árbol, la meseta y la isla" },
  ring: { estan: "src/edificio-combate.ts: el público de la jaula" },
  nubes: { estan: "nubes-abierto/data/gente.ts y src/nubes-gente.ts: en las plazas de las islas y el campo" },
  planta: { adaptacion: "una instalación por dentro, tras la compuerta de la nave: su personal (PERSONAL_PN), no un santuario" },
  espacio: { adaptacion: "Doménica empieza sola (reglas.md §7.2)" },
  fotosfera: { adaptacion: "en el plasma nadie tiene cuerpo humano: allí todos son ofanim" },
};
/** Whether all of them are in an escenario, or it has its adaptation. */
export const conHumanos = (escenario: string): boolean => {
  const e = HUMANOS_EN[escenario];
  return !!e && !("falta" in e);
};
