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

const COME = new Set(["libar", "comer", "pastar", "devorar", "pacer"]);
const ALERTA = new Set(["vigilar", "acecho", "rivalizar", "cortejar", "huir", "cazar"]);
/** T19b: en el aire, planear (térmica, patrulla) o cernirse; en tierra, correr (huir, cazar) o trepar. */
const PLANEA = new Set(["termica", "patrulla", "planear"]);
const CORRE = new Set(["huir", "cazar", "correr"]);

export function gestoDeConducta(c: Conducta): Gesto {
  if (c.vuela) return c.haciendo === "cernerse" ? "cernirse" : c.planea || (c.haciendo && PLANEA.has(c.haciendo)) ? "planear" : "volar";
  if (c.mueve) return c.nada ? "nadar" : c.haciendo && CORRE.has(c.haciendo) ? "correr" : c.haciendo === "trepar" ? "trepar" : "andar";
  if (c.haciendo === "trepar") return "trepar";
  if (c.haciendo && COME.has(c.haciendo)) return "comer";
  if (c.haciendo && ALERTA.has(c.haciendo)) return "alerta";
  return "calma";
}
