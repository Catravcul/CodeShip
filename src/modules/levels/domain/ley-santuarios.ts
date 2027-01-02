/**
 * LA LEY DE LOS SANTUARIOS (Berón 2026-12-26 01:37 y 04:44; docs/canon/decisiones.md): what every sanctuary's escenario
 * must have, and a pure check of what each one still lacks. The data is in data/ley-santuarios.ts.
 *
 * - a guardian at the dragon's level (a dragon, or a creature that counts as one: the kraken, the Ichthyotitan, the
 *   Quetzalcoatlus) and the natural catastrophe that covers the map's limits (both level 4);
 * - its SIX insignias (level 3; Berón 2026-12-27): the animals most harmed by humans in history, that deserve visibility
 *   and justice (insignias/data/insignias.ts);
 * - its TWO final bosses (level 5), a man and a woman (Berón 2026-12-26: «en cada santuario tendremos 2 jefes finales, un
 *   hombre y una mujer»), like the Wendigo of the ice sanctuary;
 * - its masters (level 2): ONE PER SPECIES of the sanctuary's own fauna, animals that gained human intelligence and a
 *   sorcerer's powers, and so can take human form;
 * - ALL the humans we have (Berón 2027-01-01: «se colocan a los humanos que tenemos en todos los santuarios existentes o que
 *   se creen, es regla»; personajes/data/humanos.ts, reglas.md §6.6);
 * - a friendly duel with ANY animal of its fauna (Berón 2027-01-02: «la regla de que toda la fauna se debe poder retar»;
 *   duelo-amistoso/data/retar.ts, reglas.md §6.7).
 */

export interface Insignia {
  readonly id: string;
  readonly especie: string;
  /** How humans exploit it (why it deserves visibility and justice). */
  readonly explotada: string;
}

export interface LeyEscenario {
  /** The escenario id (levels/data/escenarios.ts). */
  readonly escenario: string;
  readonly santuario: number;
  /** Its guardian at the dragon's level, if it has one. */
  readonly guardian?: string;
  /** Its natural catastrophe on the map's limits (the protecciones entry), if built. */
  readonly catastrofe?: string;
  /** The escenario whose six it takes over, when it replaces that one in the open world and both still exist. */
  readonly heredaInsignias?: string;
  readonly insignias: readonly Insignia[];
  /** Its two final bosses, by name (jefes/data/jefes.ts). */
  readonly jefesFinales: { readonly hombre?: string; readonly mujer?: string };
  /** The species of its fauna, from the game's data; undefined while the escenario has no fauna list tied to the law. */
  readonly especies?: readonly string[];
  /** Its masters, by the species they come from. */
  readonly maestros: readonly { readonly especie: string; readonly id: string }[];
  /** Whether all our humans are in it. */
  readonly humanos: boolean;
  /** Whether all its fauna can be challenged. */
  readonly retos: boolean;
  /** What is already known to be missing (the law's debt), so the check does not turn red for it. */
  readonly faltaConocida: readonly string[];
  readonly nota?: string;
}

/** The items of the law, as `falta` names them. */
export const FALTA = {
  guardian: "guardián (dragón)",
  catastrofe: "catástrofe natural en los límites",
  insignias: (faltan: number) => (faltan === 1 ? "1 insignia" : `${faltan} insignias`),
  jefeHombre: "jefe final (hombre)",
  jefeMujer: "jefa final (mujer)",
  especies: "lista de especies de su fauna",
  humanos: "los humanos",
  retos: "poder retar a toda su fauna",
  maestro: (especie: string) => `maestro: ${especie}`,
} as const;

/** How many insignias every escenario has (Berón 2026-12-27). */
export const INSIGNIAS_DE_LEY = 6;

/** What an escenario still lacks to meet the law, in a fixed order. */
export function falta(e: LeyEscenario): readonly string[] {
  const f: string[] = [];
  if (!e.guardian) f.push(FALTA.guardian);
  if (!e.catastrofe) f.push(FALTA.catastrofe);
  if (e.insignias.length < INSIGNIAS_DE_LEY) f.push(FALTA.insignias(INSIGNIAS_DE_LEY - e.insignias.length));
  if (!e.jefesFinales.hombre) f.push(FALTA.jefeHombre);
  if (!e.jefesFinales.mujer) f.push(FALTA.jefeMujer);
  if (!e.humanos) f.push(FALTA.humanos);
  if (!e.retos) f.push(FALTA.retos);
  if (!e.especies) f.push(FALTA.especies);
  else for (const s of e.especies) if (!e.maestros.some((m) => m.especie === s)) f.push(FALTA.maestro(s));
  return f;
}

/** Lacks that are new (not in its known debt): what a change broke. */
export const nuevasFaltas = (e: LeyEscenario): readonly string[] => falta(e).filter((x) => !e.faltaConocida.includes(x) && !(x.startsWith("maestro: ") && e.faltaConocida.includes("maestros")));

/** The report, one line per escenario: what it lacks (or that it meets the law). */
export function informe(ley: readonly LeyEscenario[]): string {
  return ley
    .map((e) => {
      const f = falta(e);
      return `${e.escenario} (S${e.santuario}): ${f.length === 0 ? "cumple la ley" : `falta ${f.join(", ")}`}${e.nota ? ` — ${e.nota}` : ""}`;
    })
    .join("\n");
}

/** The law in two short lines for the player (the sanctuaries' map): what the escenario still lacks and what it has. */
export function resumenLey(e: LeyEscenario): readonly string[] {
  const f = falta(e);
  const especies = new Set(e.especies ?? []);
  const con = new Set(e.maestros.filter((m) => especies.has(m.especie)).map((m) => m.especie)).size;
  const sin = especies.size - con;
  const tiene = [
    e.guardian && "guardián",
    e.catastrofe && "catástrofe en los límites",
    e.insignias.length > 0 && (e.insignias.length === 1 ? "1 insignia" : `${e.insignias.length} insignias`),
    e.jefesFinales.hombre && e.jefesFinales.mujer ? "sus dos jefes finales" : e.jefesFinales.hombre ? "jefe final (hombre)" : e.jefesFinales.mujer && "jefa final (mujer)",
    con > 0 && (sin ? `maestros de ${con} ${con === 1 ? "especie" : "especies"}` : "un maestro por especie"),
    e.humanos && "todos los humanos",
    e.retos && "reto con toda su fauna",
  ].filter((x): x is string => !!x);
  const jefes = (x: string) => x === FALTA.jefeHombre || x === FALTA.jefeMujer;
  const ninguno = f.filter(jefes).length === 2;
  // (with neither, one item: «sus dos jefes finales»)
  const lacks = f.filter((x) => !x.startsWith("maestro: ") && x !== FALTA.especies && !(ninguno && x === FALTA.jefeMujer)).map((x) => (ninguno && x === FALTA.jefeHombre ? "sus dos jefes finales (hombre y mujer)" : x));
  if (sin) lacks.push(`maestros de ${sin} ${sin === 1 ? "especie" : "especies"}`);
  else if (!e.especies) lacks.push("sus maestros, uno por especie");
  // First what is missing: it is what one looks for, and the dialog is small.
  return [lacks.length ? `○ Le falta: ${lacks.join(", ")}.` : "✓ Cumple la ley de los santuarios.", ...(tiene.length ? [`✓ Tiene: ${tiene.join(", ")}.`] : [])];
}
