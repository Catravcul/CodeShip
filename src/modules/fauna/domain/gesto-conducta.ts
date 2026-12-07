/**
 * EL GESTO DE LO QUE HACE (T9b, docs/design/morfologia.md §En las escenas): la figura de la librería de morfología hace
 * su gesto (andar, volar, nadar, comer, alerta, calma: `fauna/data/morfologia/gestos.ts`) según lo que el animal hace
 * ahora: su rutina (`aerial-sanctuary/data/bioma-rutinas.ts`: libar, vigilar, posado…), lo que decide en la cadena
 * (`fauna/application/ecosystem.ts`: huir, devorar, cortejar…) o su hábito en calma (`ethogram.ts`: pacer, quieto…).
 * Si la especie no tiene ese gesto, la librería hace el más cercano (`gestoDe`: la ballena «anda» nadando).
 */
export type Gesto = "andar" | "volar" | "nadar" | "comer" | "alerta" | "calma";

export interface Conducta {
  readonly vuela?: boolean;
  readonly nada?: boolean;
  readonly mueve: boolean;
  /** La estancia de su rutina, la intención de la cadena o el modo de su hábito. */
  readonly haciendo?: string;
}

const COME = new Set(["libar", "comer", "pastar", "devorar", "pacer"]);
const ALERTA = new Set(["vigilar", "acecho", "rivalizar", "cortejar", "huir", "cazar"]);

export function gestoDeConducta(c: Conducta): Gesto {
  if (c.vuela) return "volar";
  if (c.mueve) return c.nada ? "nadar" : "andar";
  if (c.haciendo && COME.has(c.haciendo)) return "comer";
  if (c.haciendo && ALERTA.has(c.haciendo)) return "alerta";
  return "calma";
}
