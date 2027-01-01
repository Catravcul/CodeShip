import { NUEVA_RAZA, nivel, type Rol } from "../data/ejercito";
import { OFICIOS } from "../data/partida";
import { ROL, ROLES } from "../data/roles";

/**
 * The roles' rules (data/roles.ts): the level of each, what it gives at that level, how the help of several adds up, and
 * who takes which when they rotate. Pure: the match (partida.ts) says who is near whom.
 */
export interface ConRol {
  /** The role it does now. */
  profesion: Rol;
  /** What it has learnt of each (data/roles.ts `ROL.niveles`). */
  readonly roles: Partial<Record<Rol, number>>;
  /** It changes role each working day; false, it stays in the one it was given. */
  rota: boolean;
  /** Seconds it has been in this role. */
  jornada: number;
  /** When it last did its role's work, and when it was last helped by each (s of the match). */
  trabajo?: number;
  ayudada?: Partial<Record<Rol, number>>;
  /** Of the new race (data/ejercito.ts `NUEVA_RAZA`). */
  raza?: true;
}

/** All it takes to know any role at that level from the start. */
export const sabiendo = (n: number): Partial<Record<Rol, number>> => Object.fromEntries(ROLES.map((r) => [r, ROL.niveles[n - 1]!])) as Record<Rol, number>;

export const nivelDe = (experiencia: number): number => Math.max(1, ROL.niveles.filter((pide) => experiencia >= pide).length);
export const nivelRol = (u: Pick<ConRol, "profesion" | "roles">, rol: Rol = u.profesion): number => nivelDe(u.roles[rol] ?? 0);

/** How far it is to that role's next level (0–1; 1 at the top). */
export function avanceRol(u: Pick<ConRol, "profesion" | "roles">, rol: Rol = u.profesion): number {
  const n = nivelRol(u, rol);
  const [de, a] = [ROL.niveles[n - 1]!, (ROL.niveles as readonly number[])[n]];
  return a === undefined ? 1 : ((u.roles[rol] ?? 0) - de) / (a - de);
}

/** What a role gives at that level, in times the first's. */
export const pesoRol = (n: number): number => 1 + ROL.porNivel * (n - 1);

/** The help of several of one role round someone, together, in times one's of the first level (0: nobody). */
export function suma(niveles: readonly number[]): number {
  const total = [...niveles].sort((a, b) => b - a).reduce((s, n, i) => s + pesoRol(n) * ROL.otro ** i, 0);
  return Math.min(ROL.suma, total);
}

/** What each role does, with that help (`s`: `suma` round someone, or `pesoRol` of one alone). */
export const fuerzaCon = (s: number): number => 1 + OFICIOS.estratega.fuerza * s;
export const defensaCon = (s: number): number => 1 - OFICIOS.estratega.defensa * s;
export const curaCon = (s: number, lleno: number): number => (OFICIOS.medico.energiaS + OFICIOS.medico.parteS * lleno) * s;
export const reposoCon = (s: number): number => Math.max(OFICIOS.medico.reposoMinimo, 1 - OFICIOS.medico.reposo * s);
/** The scout's and the warrior's own pace, the scout's sight, the fighters' own blow, and the share of each blow the warrior feels (1: whoever is of another role). */
export const pasoPropio = (u: ConRol): number => (u.profesion === "explorador" || u.profesion === "guerrero" ? 1 + OFICIOS[u.profesion].paso * pesoRol(nivelRol(u)) : 1);
export const vistaPropia = (u: ConRol): number => (u.profesion === "explorador" ? 1 + OFICIOS.explorador.vista * pesoRol(nivelRol(u)) : 1);
export const golpePropio = (u: ConRol): number => (u.raza ? NUEVA_RAZA.fuerza : 1) * (u.profesion === "guerrero" ? 1 + OFICIOS.guerrero.fuerza * pesoRol(nivelRol(u)) : u.profesion === "adepto" ? 1 + OFICIOS.adepto.golpe * (nivelRol(u) - 1) : 1);
export const aguantePropio = (u: ConRol): number => (u.profesion === "guerrero" ? 1 - OFICIOS.guerrero.aguanta * pesoRol(nivelRol(u)) : 1);

const coma = (n: number): string => String(Math.round(n * 10) / 10).replace(".", ",");
const mas = (k: number): string => `${Math.round((k - 1) * 100)} %`;
const menos = (k: number): string => `${Math.round((1 - k) * 100)} %`;
/** What one of that role gives at that level, in words with its numbers. */
export function queDa(rol: Rol, n: number): string {
  const u: ConRol = { profesion: rol, roles: sabiendo(n), rota: false, jornada: 0 };
  const s = pesoRol(n);
  switch (rol) {
    case "guerrero": return `Golpea un ${mas(golpePropio(u))} más fuerte, siente un ${menos(aguantePropio(u))} menos cada golpe y anda un ${mas(pasoPropio(u))} más rápido. Pelea de cerca`;
    case "adepto": return `Golpea de lejos${n > 1 ? `, un ${mas(golpePropio(u))} más fuerte` : ""}${n >= OFICIOS.adepto.esfera ? ", y lanza la esfera de tu santuario" : `. En el nivel de rol ${OFICIOS.adepto.esfera} aprende la esfera de tu santuario`}`;
    case "medico": return `Da ${coma(curaCon(s, nivel(1).energia))} de energía por segundo a cada uno de los cercanos (más a los grandes), y los rendidos a su lado descansan un ${menos(reposoCon(s))} menos`;
    case "estratega": return `Los cercanos golpean un ${mas(fuerzaCon(s))} más fuerte y sienten un ${menos(defensaCon(s))} menos cada golpe`;
    case "explorador": return `Anda un ${mas(pasoPropio(u))} más rápido y ve un ${mas(vistaPropia(u))} más lejos`;
  }
}

/**
 * The role someone takes next as they rotate, or as they arrive (`de`: the one they leave): the one their side is
 * shortest of for `ROL.reparto`, never the same again; of several as short, the one they know least.
 */
export function siguienteRol(otros: readonly { readonly profesion: Rol }[], roles: Partial<Record<Rol, number>>, de?: Rol): Rol {
  // As seats are shared out by votes (Sainte-Laguë): also few people get a sensible mix.
  const falta = (r: Rol) => ROL.reparto[r] / (2 * otros.filter((o) => o.profesion === r).length + 1);
  return [...ROLES].filter((r) => r !== de).sort((a, b) => falta(b) - falta(a) || (roles[a] ?? 0) - (roles[b] ?? 0) || ROL.reparto[b] - ROL.reparto[a])[0]!;
}
