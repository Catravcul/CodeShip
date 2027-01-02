import { nivel, type Nivel } from "../data/ejercito";
import { HUELLA_M, HUMANOS, NATALES, PROTECCION_S, type Natal } from "../data/natales";
import { TITAN, vecesTitan, type Ser } from "../data/neutrales";
import { ABOMINACION } from "../data/grupos-fauna";
import { QUIMERA } from "../data/quimeras";
import { altoDe } from "../data/partida";

/** Who may carry them: one of an army (`clase`, the line it was born in), or one of the map's beings. */
export interface DeEjercito {
  readonly clase: Nivel;
  readonly nivel: Nivel;
  readonly heroe?: unknown;
  readonly secundario?: unknown;
  /** A catastrophe's: its blow reaches as far as the shape it has says (data/catastrofe.ts), in place of these. */
  readonly forma?: unknown;
}
export interface DelMapa {
  readonly especie: string;
  readonly nivel: number;
  readonly grande?: Ser;
  readonly cria?: boolean;
  /** How many levels over its kind's usual it was born with (a harder map's). */
  readonly mas?: number;
}
export type Nacido = DeEjercito | DelMapa;

const NACE_SER: Readonly<Record<Ser, number>> = { quimera: QUIMERA.nivel, abominacion: ABOMINACION.nivel, titan: TITAN.nivel };
const deEjercito = (q: Nacido): q is DeEjercito => "clase" in q;
/** The level it was born with; a hero or a Wendigo, as the highest. */
const nacio = (q: Nacido): number => (deEjercito(q) ? (q.forma ? 0 : q.heroe || q.secundario ? Infinity : q.clase) : q.cria ? 0 : (q.grande ? NACE_SER[q.grande] : 1) + (q.mas ?? 0));

/** For how many people there is room in its version of that spell; 0, it has none. Both go by the same versions. */
export function humanosDe(q: Nacido, cual: Natal): number {
  const n = nacio(q);
  return n < NATALES[cual].desde ? 0 : Math.min(HUMANOS.tope, HUMANOS.base * 2 ** (n - NATALES.impacto.desde));
}
/** How far round that spell of its reaches at its level (m): a disc with the room of so many people of that same level. */
export function radioNatal(q: Nacido, cual: Natal): number {
  return (HUELLA_M * altoDe(q.nivel) * Math.sqrt(humanosDe(q, cual))) / altoDe(1);
}
/** What its protection spends per second on each rival round it. */
export function gastaNatal(q: Nacido): number {
  if (!humanosDe(q, "proteccion")) return 0;
  return !deEjercito(q) && q.grande === "titan" ? TITAN.desgasteS * vecesTitan(q.nivel) : nivel(q.nivel as Nivel).energia * PROTECCION_S;
}

/** One of them, to be read: with its version and how far it reaches now. */
export interface NatalLeido {
  readonly id: string;
  readonly nombre: string;
  readonly icono: string;
  readonly color: number;
  readonly da: string;
}
export function natalesDe(q: Nacido): readonly NatalLeido[] {
  return (Object.keys(NATALES) as Natal[]).flatMap((cual) => {
    const n = humanosDe(q, cual);
    if (!n) return [];
    const { id, nombre, icono, color } = NATALES[cual];
    const donde = `${Math.round(radioNatal(q, cual))} m, sitio para ${n} humanos de su nivel juntos`;
    const da = cual === "impacto" ? `Pasivo. Sus golpes alcanzan también a los rivales de alrededor (${donde})` : `Pasivo. Quita ${Math.round(gastaNatal(q) * 10) / 10} de energía por segundo a cada rival que le rodee (${donde}), y se suma a sus golpes`.replace(/(\d)\.(\d)/, "$1,$2");
    return [{ id, nombre, icono, color, da }];
  });
}
