/**
 * EL GESTO DE LO QUE HACE (T9b, docs/design/morfologia.md §En las escenas): la figura de la librería de morfología hace
 * su gesto (andar, volar, nadar, comer, alerta, calma: `fauna/data/morfologia/gestos.ts`) según lo que el animal hace
 * ahora: su rutina (`aerial-sanctuary/data/bioma-rutinas.ts`: libar, vigilar, posado…), lo que decide en la cadena
 * (`fauna/application/ecosystem.ts`: huir, devorar, cortejar…) o su hábito en calma (`ethogram.ts`: pacer, quieto…).
 * Si la especie no tiene ese gesto, la librería hace el más cercano (`gestoDe`: la ballena «anda» nadando; el abejorro
 * que se «cierne» vuela). T19b: planear, cernirse, correr y trepar.
 */
export type Gesto = "andar" | "volar" | "nadar" | "comer" | "alerta" | "calma" | "correr" | "planear" | "cernirse" | "trepar";

export interface Conducta {
  readonly vuela?: boolean;
  readonly nada?: boolean;
  readonly mueve: boolean;
  /** La estancia de su rutina, la intención de la cadena, el modo de su hábito o su forma de ir («correr», «trepar», «planear»). */
  readonly haciendo?: string;
  /** Su vuelo es planear (las grandes planeadoras, la ardilla voladora). */
  readonly planea?: boolean;
}

const COME = new Set(["libar", "comer", "pastar", "devorar", "pacer", "comer-favorita"]);
const ALERTA = new Set(["vigilar", "acecho", "rivalizar", "cortejar", "huir", "cazar", "defender"]);
/** T19b: en el aire, planear (térmica, patrulla) o cernirse; en tierra, correr (huir, cazar) o trepar. */
const PLANEA = new Set(["termica", "patrulla", "planear"]);
const CORRE = new Set(["huir", "cazar", "correr", "defender", "refugiarse"]);

export function gestoDeConducta(c: Conducta): Gesto {
  if (c.vuela) return c.haciendo === "cernerse" ? "cernirse" : c.planea || (c.haciendo && PLANEA.has(c.haciendo)) ? "planear" : "volar";
  if (c.mueve) return c.nada ? "nadar" : c.haciendo && CORRE.has(c.haciendo) ? "correr" : c.haciendo === "trepar" ? "trepar" : "andar";
  if (c.haciendo === "trepar") return "trepar";
  if (c.haciendo && COME.has(c.haciendo)) return "comer";
  if (c.haciendo && ALERTA.has(c.haciendo)) return "alerta";
  return "calma";
}

/**
 * T28 (Berón 2026-12-08, D6: «las escenas usan el catálogo de conductas de la galería»): lo que hace la figura en la
 * escena puede ser, además de un gesto, una de las acciones de las conductas de la galería
 * (`fauna/data/morfologia/conductas.ts`): la osa que defiende a sus oseznos amenaza (su conducta «Defiende a las
 * crías»), el buey embiste en el círculo, la ballena salta (breaching) o da coletazos, el petrel escupe aceite. Cada
 * santuario dice qué acción hace cada especie para cada cosa (`acciones`); las que no están, el gesto de siempre.
 */
export type AccionEscena = Gesto | "saltar" | "coletazo" | "amenaza" | "embestir" | "erguido" | "luchar" | "escupir" | "incubar" | "dormir" | "abalanzarse" | "acicalar";

export interface ConductaEscena extends Conducta {
  /** Su especie: qué acción de la galería hace para cada cosa (`haciendo`) cuando está en el sitio. */
  readonly acciones?: Readonly<Partial<Record<string, AccionEscena>>>;
}

export function accionDeConducta(c: ConductaEscena): AccionEscena {
  // A jump out of the water is a jump whatever else (it moves along as it jumps).
  if (c.haciendo === "saltar") return "saltar";
  const a = c.haciendo ? c.acciones?.[c.haciendo] : undefined;
  if (a && !c.mueve && !c.vuela) return a;
  return gestoDeConducta(c);
}
