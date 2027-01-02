import { COMBATE, EDIFICIOS, NUEVA_RAZA, NUEVO_MAESTRO, aguanta, esNuevoMaestro, haceDe, GASTABLES, NIVELES, OFICIOS_DE_CAMPO, RECURSOS, casaDe, edificio, nivel, rinde, type Grado, type Nivel, type Precio, type Profesion, type Recurso, type Rol } from "../data/ejercito";
import { FORMA_LIBERADA, CONJURO, hechizo, type HechizoGuerra } from "../data/hechizos";
import { investigacion } from "../data/investigaciones";
import { BASE_CATASTROFE, DEFENSA_CATASTROFE, FORMA, extravioDe, type Extravio, type Forma } from "../data/catastrofe";
import { CATASTROFE, casaJefe, colosalesDe, dificultadDe, esDeAgua, esSubterraneo, flotaDe, guardianesDe, origenDe, rindeColosal, santuarioGuerra, traeClave, type SantuarioGuerra, type TraeClave } from "../data/santuarios-guerra";
import { HEROE, NEVAEH, actividad, precioFormacion, formacionEn, type Actividad } from "../data/heroes";
import { COMANDANTE, VISION } from "../data/mapa";
import { AIRE, ANILLOS, CANSA, GRADO_EDIFICIO, OFICIOS, PARTIDA, RADIO, REPETIBLES } from "../data/partida";
import { ROL, ROLES } from "../data/roles";
import { abominacion } from "../data/abominaciones";
import { quimera } from "../data/quimeras";
import { haVencido } from "../data/grupos-fauna";
import { TRABAJO, conPuestos } from "../data/trabajo";
import { COCINA, RESTAURANTES } from "../data/despensa";
import { ECONOMIA, HOSPITAL, PLAZA } from "../data/economia";
import { TERMINAL } from "../data/turismo";
import { animo, cocina, come, cosecha, nuevaDespensa, type Despensa } from "./despensa";
import { pagan, plazasDe, suple } from "./economia";
import { ALIMENTA, PACK, TITAN, comidaDe, vecesTitan, type Ser } from "../data/neutrales";
import { DuelosFauna, energiaLlena } from "./duelos-fauna";
import { atendido, automatico, puestosDe, rendimiento } from "./trabajo";
import { MARCAS, ampliacion, endurecimiento, ataque, coste, desgaste, falta, inclinacion, ingreso, mejora, poblacion, puedeInvestigar, puedeReclutar, reconstruccion, reparacion, reposo, soplo, type Bando, type Factor, type Motivo, type MotivoInvestiga } from "./ejercito";
import { FaunaCampo, type Animal } from "./fauna-campo";
import { NACE, cambiaForma, cambiando, enSuBase, formaMejor, llegaDesdeBase, pasaTiempo, rumboPerdido, vuelaForma, type Cambiante } from "./catastrofe";
import { pasoLiberacion, type EstadoJefe } from "@modules/jefes/domain/liberacion";
import { abriga, callada, embruja, furiaDe, anima, especialesDe, hechizosDeLinea, hechizosDeRol, limpia, pasoDe, sienteDe, type Hechizado, type MotivoHechizo } from "./hechizos";
import { asientosDe, limiteDe, tierrasDe } from "./plazas";
import { TOPE, alAcabar, experienciaDuelo, nivelHeroe, nuevoHeroe, puedeFormarse, trasDuelo, trasFormarse, type Formacion, type Heroe, type MotivoFormacion } from "./heroe";
import { gastaNatal, radioNatal } from "./natales";
import { Nevaeh } from "./nevaeh";
import { Neutrales } from "./neutrales";
import { Titanes, type FaseTitan } from "./titanes";
import { EXTERNO, INSTRUCTOR, precioExterno } from "../data/externos";
import { Censo } from "./residentes";
import { carasDe } from "@modules/personajes/domain/receta";
import { DUELO_FAUNA } from "../data/duelos-fauna";
import { aguantePropio, curaCon, defensaCon, fuerzaCon, golpePropio, nivelRol, pasoPropio, reposoCon, sabiendo, siguienteRol, suma, vistaPropia, type ConRol } from "./roles";
import { CUIDA_ANIMALES, JORNADA_GUERRA, type Bloque, type Lugar, type Paso } from "../data/jornada-guerra";
import { HORARIO } from "../data/horario";
import { descansado, diceHoras, horasNuevas, mitadCansada, pasaHoras, reparte, turnoDe, turnoTras, type Descanso, type Horas, type Turno } from "./horario";
import { bloqueDe, guardiasFuera, pasosDe, type Quehacer } from "./jornada-guerra";
import { Niebla, type Ojo, type Recuerdo } from "./niebla";
import { Terreno, azar, solaresPunto, type Punto } from "./terreno";
import { Turismo } from "./visitas";

/**
 * UNA GUERRA AMISTOSA, PASO A PASO (docs/design/macrocosmos.md §7): the pure simulation of a match of 2 to 8 sides on the
 * army's rules (ejercito.ts): what each side produces, builds, researches and recruits; its people walking, casting spells
 * and giving up (nobody is hurt: they go home to rest and come back); buildings worn down until a black hole takes them.
 * They walk round the mountains and woods of the field (terreno.ts) and each side sees only round its own (niebla.ts).
 * A side is out when one of its cores goes; the last group standing wins (each side is its own, unless they are put together). No drawing, no clock and no chance in here.
 */
export type Orden = { readonly tipo: "quieto" } | { readonly tipo: "ir"; readonly x: number; readonly z: number; /** Where the whole troop goes: one way for all. */ readonly grupo: Punto } | { readonly tipo: "atacar"; readonly a: number } | { /** Beside a building of its side that goes up or is being mended, to work on it (`manosDe`), until it is done. */ readonly tipo: "obrar"; readonly edificio: number } | ({ /** Into a building (or up to Nevaeh) to train. */ readonly tipo: "formarse" } & Formacion) | { /** Into a building that produces, to work there (domain/trabajo.ts). */ readonly tipo: "trabajar"; readonly edificio: number } | { /** Beside a building, giving the training of those inside (`Partida.instructorDe`). */ readonly tipo: "ensenar"; readonly edificio: number } | { /** To someone of the map lying down after a duel, with something to eat (`ALIMENTA`); beside it, since when (s of the match). */ readonly tipo: "alimentar"; readonly a: number; desde?: number };

export interface UnidadGuerra extends Cambiante, Hechizado, ConRol {
  readonly id: number;
  readonly bando: number;
  /** The line of the army it joined as (`NIVELES`), whatever level it has grown to; the hero and a Wendigo arrive at level 1. */
  readonly clase: Nivel;
  /** Its power: everyone grows up to the last of `HEROE.niveles`. What it strikes with, how far and how much it withstands go by it. */
  nivel: Nivel;
  /** A resident's (clase 1) name, nobody else's in the match; and, if they are one of the open world's characters, which (domain/residentes.ts). */
  nombre?: string;
  persona?: string;
  /** A Wendigo's, which of its sanctuary's final bosses it is (data/santuarios-guerra.ts `jefes`); at level 4, which of its guardians (`guardianesDe`); at level 3, which of its six insignias (`insignias`). */
  readonly jefe?: number;
  /** The side's hero, who grows (data/heroes.ts). */
  readonly heroe?: Heroe;
  /**
   * A master's species: the animal it was born of, one of those its side had beaten on the map when it joined
   * (`especieDeMaestro`). None: a master with nothing beaten behind it, drawn as one of its sanctuary's. Of the new race, a resident has one too.
   */
  especie?: string;
  /** A master's, whether it looks like its animal now (its spell, `TRANSFORMACION`): only its looks. */
  animal?: boolean;
  /** What a Wendigo has lived: a secondary hero, it grows too (`HEROE.secundario`). */
  readonly secundario?: Heroe;
  /** What anyone else has lived. */
  readonly miembro?: Heroe;
  /**
   * The building it works inside (its id), if it does (Berón 2026-12-30 17:05: «los edificios necesitarán al menos una
   * persona allí para cualquier desarrollo»): off the field until it comes out (`Partida.trabajar`, `Partida.sacar`).
   */
  trabaja?: number;
  /** The building whose people it is of, at work in it or off duty (Berón 2027-01-01: the posts have their reliefs): not of the troop, and it takes no room of the population. */
  plantilla?: number;
  /** Its hours (domain/horario.ts), and how long it has waited for its relief (s). */
  horas: Horas;
  espera?: number;
  /** What it is at of its working day, with no order to follow (domain/jornada-guerra.ts), how long it has had none (s), and whether it was told to be where it is. */
  quehacer?: Quehacer;
  ocio?: number;
  firme?: boolean;
  /** At work on a building: off for a load of material, or back with it; and how long since the last one (s; −1: on its way with the first). */
  acarreo?: "ida" | "vuelta";
  tanda?: number;
  x: number;
  z: number;
  yaw: number;
  energia: number;
  orden: Orden;
  /** Whom it is busy with now (a unit's or a building's id). */
  rival?: number;
  /** Seconds left of its rest after giving up (0: on the field). */
  descansa: number;
  andando: boolean;
  proximo: number;
  /** Seconds since it last felt a spell. */
  calma: number;
  /** Whoever of the rivals has spent it since it was last at peace: they learn from it if it gives up. */
  retan?: Set<number>;
  /** When it last did something that tires (s of the match), and whether it is worn out: it does nothing of the kind until it gets its breath back (data/partida.ts `CANSA`). */
  faena?: number;
  cansada?: boolean;
  /** The next bend of its way, where that way ends, and when to look for it again (s of the match). */
  via?: { readonly x: number; readonly z: number; readonly a: Punto; readonly hasta: number };
  /**
   * The spells it carries (data/hechizos.ts ids, in its panel's order; whoever grows may be given more), the second of
   * the match each one is ready again, and the second it may cast any.
   */
  hechizos: readonly string[];
  listos: Record<string, number>;
  conjura: number;
}

/** A spell that stays on the field: felt by those inside each time its turn comes, until it ends (s of the match). */
export interface ZonaGuerra {
  readonly hechizo: string;
  /** Whose it is; −1, an animal's (`de`), felt only by those who challenged its group. */
  readonly bando: number;
  readonly de?: Animal;
  readonly x: number;
  readonly z: number;
  /** Who cast it, of its side. */
  readonly quien?: number;
  /** The caster's strongest blow when it cast it. */
  readonly fuerza: number;
  readonly desde: number;
  readonly hasta: number;
  proximo: number;
}

export interface EdificioGuerra {
  readonly id: number;
  readonly bando: number;
  readonly tipo: string;
  readonly x: number;
  readonly z: number;
  /** Its plot (−1: the main building; from `PRIMER_SOLAR_PUNTO` on, those of the key places, everyone's). */
  readonly solar: number;
  solidez: number;
  /** How much of it is up (0–1): under way it neither gives nor trains. */
  obra: number;
  /** Going up with nobody sent to it yet: the first of its side who is free goes (`Partida.llama`). */
  espera?: boolean;
  /** An outside crew raises it, paid until that second of the match: nobody of its side was free (data/economia.ts). */
  cuadrilla?: number;
  /** The outsiders paid to work at its posts, and the seconds left of the hour they were last paid for. */
  contratados: number;
  horaPagada: number;
  /** Its visitors now. */
  visitas: number;
  proximo: number;
  /** Seconds since it last felt a spell (nobody mends it under them). */
  calma: number;
  /** The step it has grown to (1–3, ejercito.ts `EVOLUCION`), and the next one under way. */
  paso: number;
  amplia?: { falta: number; readonly total: number };
  /** Its hardness (1–6, ejercito.ts `DUREZA`), apart from its steps, and the next level under way. */
  dureza: number;
  endurece?: { falta: number; readonly total: number };
  /**
   * The research under way in it (data/investigaciones.ts), one at a time, and those waiting behind it in order (Berón
   * 2026-12-27: «me bloqueaba encolar investigaciones, eso se debe quitar»): paid on asking, lost with the building.
   */
  investiga?: { readonly id: string; falta: number; readonly total: number };
  enCola: string[];
  /** How many of its posts its side wants taken: its people see to it that there is always someone. */
  quiere: number;
  /** How many reliefs have come for its posts. */
  relevos: number;
}

/** The tester's tricks of a side (the pause's sheet; data/partida.ts `PARTIDA.trampas`). */
export type Trampa = "vision" | "recursos" | "prisa" | "invencible";

export interface Recluta {
  readonly nivel: Nivel;
  /** The role it comes for, and stays in; none, it takes the one most needed and rotates. */
  readonly profesion?: Rol;
  readonly jefe?: number;
  falta: number;
}

export interface BandoGuerra {
  readonly id: number;
  readonly nombre: string;
  /** The escenario it comes from: its buildings and its people. */
  readonly santuario: string;
  /** The escenario its land is of: its colossals, their minis, its habitats and what it lies under. Its own, unless the war is on a chosen map. */
  readonly tierra: string;
  /** Which of the map's places is its own (`Terreno.bases`, and `lado` of all there is on that land): a map may have more than those who play. */
  readonly lado: number;
  readonly ia: boolean;
  /** Its group (the first of its sides' id): they share what they see, do each other no harm, help each other and win together. Its own id when it goes alone. */
  readonly grupo: number;
  readonly x: number;
  readonly z: number;
  recursos: Record<Recurso, number>;
  /** What its visitors leave, and its larder (data/economia.ts, data/despensa.ts). */
  dinero: number;
  readonly despensa: Despensa;
  grado: Grado;
  colas: Recluta[];
  /** The main building's next tier under way. */
  mejora?: { falta: number; readonly total: number };
  /** The researches it has done. */
  investigadas: string[];
  /** The species of the field's animals its people have beaten in a friendly duel, in order (duelos-fauna.ts). */
  vencidos: string[];
  trampas: Record<Trampa, boolean>;
  fuera: boolean;
  /** The buildings the black holes took, in order (the rebuilding missions after the war). */
  absorbidos: string[];
  /** When its buildings were last struck (s of the match), until everyone has rested of it; and that rest. */
  ataque?: number;
  descanso?: Descanso;
}

/** What just happened, for the view and the notices (emptied by whoever reads them). */
export type Suceso =
  /** `radio`: the blow lands on all within that of where it falls (from level 4 on). */
  | { readonly tipo: "hechizo"; readonly bando: number; readonly modo: "cuerpo" | "invocacion"; readonly de: readonly [number, number]; readonly a: readonly [number, number]; readonly grande: boolean; readonly radio?: number }
  /** A spell of the catalogue (data/hechizos.ts) cast from there to there (the same place: round its caster). */
  /** A final boss frees itself (its passive spell); or one of Nevaeh's does (`especie`), before the people of that side. */
  | { readonly tipo: "liberado"; readonly especie?: string; readonly bando: number; readonly id: number; readonly x: number; readonly z: number }
  | { readonly tipo: "conjuro"; readonly bando: number; readonly hechizo: string; readonly de: readonly [number, number]; readonly a: readonly [number, number] }
  | { readonly tipo: "rendido" | "vuelve" | "llega"; readonly bando: number; readonly x: number; readonly z: number; readonly nivel: Nivel; readonly jefe?: number }
  | { readonly tipo: "absorbido" | "hecho" | "ampliado" | "endurecido"; readonly bando: number; readonly x: number; readonly z: number; readonly edificio: string }
  | { readonly tipo: "investigada"; readonly bando: number; readonly id: string }
  /** Its living-together centre is its new main building, and its people the new race. Everyone hears of it: its core is another. */
  | { readonly tipo: "fusion"; readonly bando: number; readonly x: number; readonly z: number }
  /** The outsiders at that building leave (`cuantos`): there is no money for another hour; or a crew from outside comes to raise it. */
  | { readonly tipo: "externos-se-van" | "cuadrilla"; readonly bando: number; readonly x: number; readonly z: number; readonly edificio: string; readonly cuantos: number }
  /** An animal gave up a duel and lies down to rest (`primera`: the side had not beaten its species before). */
  | { readonly tipo: "vencido"; readonly bando: number; readonly x: number; readonly z: number; readonly especie: string; readonly primera: boolean }
  /** Someone of its side fed one that lay resting. */
  | { readonly tipo: "alimentado"; readonly bando: number; readonly x: number; readonly z: number; readonly especie: string }
  /** Nevaeh's: born, on their way to their post in that side's land; or that side's titan (domain/titanes.ts). */
  | { readonly tipo: "nace"; readonly bando: number; readonly x: number; readonly z: number; readonly grande: Exclude<Ser, "titan">; readonly especie: string }
  | { readonly tipo: "titan"; readonly bando: number; readonly x: number; readonly z: number; readonly especie: string; readonly fase: FaseTitan }
  /** The animals of a land set out with its titan (domain/packs.ts). */
  | { readonly tipo: "pack"; readonly bando: number; readonly x: number; readonly z: number; readonly cuantos: number }
  /** Anyone's (`id`): a training done (`da`: the experience), or a level more. */
  | { readonly tipo: "formada"; readonly bando: number; readonly id: number; readonly x: number; readonly z: number; readonly actividad: string; readonly da: number }
  | { readonly tipo: "sube"; readonly bando: number; readonly id: number; readonly x: number; readonly z: number; readonly nivel: Nivel }
  /** A training left halfway: whoever gave it is gone, and there is nobody else of more level, nor to pay an outsider with. */
  | { readonly tipo: "sin-instructor"; readonly bando: number; readonly id: number; readonly x: number; readonly z: number }
  /** The side finds Nevaeh (`esta`), or she goes from where it was seeing her. */
  | { readonly tipo: "nevaeh"; readonly bando: number; readonly x: number; readonly z: number; readonly esta: boolean }
  | { readonly tipo: "mejora"; readonly bando: number; readonly n: number }
  /** The conocimiento gathered reached one of its marks (ejercito.ts `MARCAS`). */
  | { readonly tipo: "desbloquea"; readonly bando: number; readonly marca: number }
  | { readonly tipo: "ataque"; readonly bando: number; readonly x: number; readonly z: number }
  /** `por`: the core it lost (the main building, or a colossal commander). */
  | { readonly tipo: "fuera"; readonly bando: number; readonly por: string };

/** A blow: where it falls, how far round it reaches (0: only its target) and what it spends on its target. */
export interface Golpe {
  readonly x: number;
  readonly z: number;
  readonly radioM: number;
  readonly fuerza: number;
  /** Whose it is, to learn from whoever gives up to it. */
  readonly de: number;
}

/** Who may give a training: Nevaeh, one of the side's own, or an outsider to hire. */
export type Instructor = { readonly nevaeh: true; readonly suyo?: undefined; readonly externo?: undefined } | { readonly suyo: UnidadGuerra; readonly nevaeh?: undefined; readonly externo?: undefined } | { readonly externo: typeof EXTERNO; readonly nevaeh?: undefined; readonly suyo?: undefined };

/** What someone has lived (its experience, its training): everyone of a side has it. */
type Creciente = { readonly heroe?: Heroe; readonly secundario?: Heroe; readonly miembro?: Heroe };
export const vivencia = (u: Creciente): Heroe | undefined => u.heroe ?? u.secundario ?? u.miembro;
/** The hero, or a Wendigo: told one by one, they cast at their side's word. */
export const esHeroe = (u: Creciente): boolean => !!(u.heroe ?? u.secundario);
/** Which line of the army it is one of (`NIVELES`), whatever level it has grown to: a Wendigo, always the final bosses'. */
export const claseDe = (u: Pick<UnidadGuerra, "clase">): Nivel => u.clase;

/** The guardians fly, at any level: no mountain stops them; the catastrophe, only while it is a storm. */
export const vuela = (u: Pick<UnidadGuerra, "clase"> & Cambiante): boolean => (u.forma ? vuelaForma(u) : u.clase === 4);

/** Whether someone is on the field: neither resting nor inside a building. */
export const enCampo = (u: UnidadGuerra): boolean => u.descansa === 0 && !vivencia(u)?.dentro && u.trabaja === undefined;
/** Who may work inside a building: the people and the masters; neither the hero nor those of more power (ours). */
export const puedeTrabajar = (u: UnidadGuerra): boolean => claseDe(u) <= 2 && !u.heroe && !u.forma;

export type MotivoObra = "existe" | "sitio" | "grado" | "jefe" | "ocupado" | "maximo" | Recurso;
export type Permiso<M> = { readonly ok: true } | { readonly ok: false; readonly motivo: M };
const SI = { ok: true } as const;
const no = <M>(motivo: M): Permiso<M> => ({ ok: false, motivo });

export interface OpcionesPartida {
  /** How many the map is for (Berón 2027-01-01: «se puede seleccionar el número de jugadores pero es independiente del número de jugadores real»); none, or fewer than play: as many as play. */
  readonly plazas?: number;
  readonly bandos: readonly { readonly nombre: string; readonly santuario: string; /** Whose map it fights on (`BandoGuerra.tierra`); none, its own. */ readonly tierra?: string; readonly ia: boolean; /** Its hero (`HUMANOS_HEROE` id); none, it plays without one. */ readonly heroe?: string; /** Those with the same one are allies; none, it goes alone. */ readonly grupo?: number }[];
  /** Whether level 5 plays: only when every sanctuary in the match has its final boss designed. */
  readonly conJefes: boolean;
  /** The match's number: where Nevaeh hides first, and next. */
  readonly suerte?: number;
  /** Those Nevaeh makes are all born and at their posts from the start, and no titan comes: to look at one of them, or at anything else, in peace. */
  readonly nacidos?: boolean;
}

/** The plots of a side: rings around its main building, turned so none lies in line with the way to the middle. */
export function solaresDe(b: { readonly x: number; readonly z: number }): readonly { readonly x: number; readonly z: number }[] {
  const frente = Math.atan2(-b.z, -b.x);
  return ANILLOS.flatMap(([n, r]) => Array.from({ length: n }, (_, i) => {
    const a = frente + ((i + 0.5) / n) * Math.PI * 2;
    return { x: b.x + Math.cos(a) * r, z: b.z + Math.sin(a) * r };
  }));
}

/**
 * The plots of a side's colossal commanders, which stand from the start (Berón 2026-12-28 04:53: «puedes precolocarlo en
 * un buen lugar para que no desentone con los demás que se vayan colocando»): on the outer ring, behind the main building
 * as the middle of the field sees it. One, right behind it; two, on either side of that plot; and so on outwards.
 */
export function solaresColosales(cuantos: number): readonly number[] {
  const [n] = ANILLOS.at(-1)!;
  const primero = ANILLOS.slice(0, -1).reduce((s, [k]) => s + k, 0);
  // The plot nearest the back: plots sit at (i + 0.5) / n of the turn from the front.
  const detras = Math.round(n / 2 - 0.5);
  const lados = Array.from({ length: Math.floor(cuantos / 2) }, (_, i) => [detras - i - 1, detras + i + 1]).flat();
  return [...(cuantos % 2 ? [detras] : []), ...lados].map((i) => primero + ((i + n) % n)).sort((a, b) => a - b);
}

/** The first plot of the key places: before it, those of one's own base. */
export const PRIMER_SOLAR_PUNTO = ANILLOS.reduce((n, [k]) => n + k, 0);

export const radioDe = (tipo: string): number => RADIO[edificio(tipo)!.papel];
/** The cores a sanctuary begins with: its main building and its colossal commanders (which are its cores now: `Partida.esNucleo`). They stand from the start, nobody builds them, and losing one ends the match for its side. */
export const esNucleo = (tipo: string): boolean => edificio(tipo)?.papel === "principal" || !!edificio(tipo)?.nucleo;
/** Whether that one is a resident, and not the hero, who joins at their level. */
export const esResidente = (u: Pick<UnidadGuerra, "clase" | "heroe">): boolean => u.clase === 1 && !u.heroe;
/** What a building at its step and of its hardness withstands whole: the new main one, no less than the first. */
export const solidezDe = (e: { readonly tipo: string; readonly paso?: number; readonly dureza?: number }): number => (esNuevoMaestro(e) ? Math.max(edificio("principal")!.solidez, edificio(e.tipo)!.solidez * rinde(e.paso)) : edificio(e.tipo)!.solidez * rinde(e.paso)) * aguanta(e.dureza);
/** How many hands one is worth on a building going up or being mended: everyone's, by their level (Berón 2026-12-30 17:05: «todos pueden construir y reparar»). */
export const manosDe = (u: Pick<UnidadGuerra, "nivel">): number => PARTIDA.ayuda[u.nivel - 1]!;
/** Who has the final bosses' passive spell, the freed form (`FORMA_LIBERADA`): the Wendigos grown enough for it, and not the hero. */
export const seLibera = (u: Pick<UnidadGuerra, "nivel" | "secundario">): boolean => !!u.secundario && u.nivel >= HEROE.secundario.libera;

/** Whether no wall hides or keeps from someone: in the air, or as tall as a titan; and how far its body or its walls reach from its middle. */
const enAire = (t: Blanco): boolean => (t.u ? vuela(t.u) : t.a?.grande === "titan");
const cuerpoDe = (t: Blanco): number => (t.e ? radioDe(t.e.tipo) : t.a?.grande === "titan" ? TITAN.cuerpoM : 0);

type Blanco =
  | { readonly u: UnidadGuerra; readonly e?: undefined; readonly a?: undefined }
  | { readonly e: EdificioGuerra; readonly u?: undefined; readonly a?: undefined }
  | { readonly a: Animal; readonly u?: undefined; readonly e?: undefined };

/** A building's place, or where one would go. */
interface Puesto {
  readonly bando: number;
  readonly x: number;
  readonly z: number;
  readonly tipo?: string;
}

/** The field of a war, by its sides' lands: whose land is a gorge, whose lies under water, whose underground. */
export const terrenoDe = (santuarios: readonly string[]): Terreno => {
  const con = (f: (s: SantuarioGuerra) => boolean) => new Set(santuarios.flatMap((s, i) => (f(santuarioGuerra(s)!) ? [i] : [])));
  return new Terreno(santuarios.length, con((s) => !!s.canones), con(esDeAgua), con(esSubterraneo));
};
/** What a building's bubble is full of. */
export type Burbuja = "aire" | "agua";
/** The bubble a building of a sanctuary needs at a point: those of the water, out of it; the others, under it. Those of the underground cling to its rock at home and float on the surface (`agarraEn`). */
export function burbujaEn(t: Terreno, santuario: string, x: number, z: number): Burbuja | undefined {
  const suyo = esDeAgua(santuarioGuerra(santuario)!);
  return suyo === t.bajoAgua(x, z) ? undefined : suyo ? "agua" : "aire";
}

/** Whether a building of a sanctuary clings to the rock at a point: those of the underground, in their own land (Berón 2026-12-28: «si sale a la superficie sus edificaciones flotarían, pues son de agarrarse a paredes y techos»). */
export const agarraEn = (t: Terreno, santuario: string, x: number, z: number): boolean => esSubterraneo(santuarioGuerra(santuario)!) && t.bajoTierra(x, z);
/** How high a building of a sanctuary floats at a point where it needs no bubble (m; 0: it stands on the ground). */
export function flotaEn(t: Terreno, santuario: string, x: number, z: number, tipo?: string): number {
  const s = santuarioGuerra(santuario)!;
  return flotaDe(s, tipo) || (agarraEn(t, santuario, x, z) ? 0 : s.flotaFueraM ?? 0);
}

export class Partida {
  tiempo = 0;
  readonly bandos: BandoGuerra[];
  readonly edificios: EdificioGuerra[] = [];
  readonly unidades: UnidadGuerra[] = [];
  /** The spells that stay on the field. */
  readonly zonas: ZonaGuerra[] = [];
  readonly radio: number;
  /** The mountains, woods and key places, and what each side sees. */
  readonly terreno: Terreno;
  readonly niebla: Niebla;
  /** The escenario each place of the map is of, free or not (`BandoGuerra.lado`), and the most people each side may have on it. */
  readonly tierras: readonly string[];
  readonly limite: number;
  /** The animals of the field, each group in its habitat, and the friendly duels with them. */
  readonly fauna: FaunaCampo;
  readonly duelos: DuelosFauna;
  /** Nobody's, and hidden: she teaches anyone, up to the last level. */
  readonly nevaeh: Nevaeh;
  /** Those of her side: who is to be born and when, and the titans. */
  readonly neutrales: Neutrales;
  readonly titanes: Titanes | undefined;
  /** Who each resident born is. */
  private readonly censo: Censo;
  private readonly solaresPuntos: readonly Punto[];
  /** Each side's tourists on their way, and what takes them (data/turismo.ts). */
  readonly turismo: readonly Turismo[];
  sucesos: Suceso[] = [];
  /** The group left standing (`BandoGuerra.grupo`): a side's own id when it goes alone. */
  ganador: number | undefined;
  readonly conJefes: boolean;
  private siguiente = 1;
  private resto = 0;
  private pasos = 0;
  private readonly avisado = new Map<string, number>();
  private readonly porId = new Map<number, Blanco>();
  /** Where the buildings a black hole took stood: whoever worked inside comes out there. */
  private readonly idos = new Map<number, { readonly x: number; readonly z: number; readonly tipo: string }>();
  /** What each side's researches multiply each thing by, kept until it learns another. */
  private readonly factores = new Map<string, number>();
  /** Those on the field by 24 m cells, made anew each step. */
  /** The rivals' fogs that lead astray, this step. */
  private nieblas: readonly UnidadGuerra[] = [];
  private celdas = new Map<number, UnidadGuerra[]>();
  /** Each side's people (`gentes`). */
  private porBando: UnidadGuerra[][] = [];
  /** The buildings that reach each of those cells, made anew each step too. */
  private muros = new Map<number, EdificioGuerra[]>();

  constructor(o: OpcionesPartida) {
    const plazas = Math.max(o.bandos.length, o.plazas ?? 0);
    const asientos = asientosDe(o.bandos.length, plazas);
    this.tierras = tierrasDe(o.bandos.map((b) => b.tierra ?? b.santuario), plazas);
    this.limite = limiteDe(plazas, o.bandos.length);
    this.terreno = terrenoDe(this.tierras);
    const grupos = o.bandos.map((b, i) => (b.grupo === undefined ? i : o.bandos.findIndex((x) => x.grupo === b.grupo)));
    this.niebla = new Niebla(this.terreno, o.bandos.length, grupos);
    this.solaresPuntos = this.terreno.puntos.flatMap(solaresPunto);
    const { bases } = this.terreno;
    this.conJefes = o.conJefes;
    this.radio = this.terreno.radio;
    this.bandos = o.bandos.map((b, i) => ({ id: i, nombre: b.nombre, santuario: b.santuario, tierra: b.tierra ?? b.santuario, lado: asientos[i]!, ia: b.ia, grupo: grupos[i]!, x: bases[asientos[i]!]!.x, z: bases[asientos[i]!]!.z, recursos: { ...PARTIDA.inicio.recursos }, dinero: ECONOMIA.inicio, despensa: nuevaDespensa(), grado: 1, colas: [], investigadas: [], vencidos: [], trampas: { vision: false, recursos: false, prisa: false, invencible: false }, fuera: false, absorbidos: [] }));
    this.turismo = this.bandos.map(() => new Turismo(this.terreno));
    this.fauna = new FaunaCampo(this.terreno, this.tierras, !!o.nacidos);
    this.duelos = new DuelosFauna(this.fauna, this);
    this.titanes = o.nacidos ? undefined : new Titanes(this.fauna, this.duelos, this.terreno, this.bandos.map((b) => b.santuario), this.anfitrionTitanes(), asientos, asientos.map((i) => dificultadDe(this.tierras[i]!).niveles));
    this.censo = new Censo(o.suerte ?? 0, o.bandos.flatMap((b) => b.heroe ?? []));
    this.neutrales = new Neutrales(this.fauna, (n) => {
      const [a] = n.quienes;
      this.sucesos.push({ tipo: "nace", bando: this.bandos.find((b) => b.lado === n.lado)?.id ?? -1, x: a!.x, z: a!.z, grande: n.cual, especie: a!.especie });
    });
    for (const a of this.fauna.animales) this.porId.set(a.id, { a });
    this.nevaeh = new Nevaeh(this.siguiente++, this.terreno, o.suerte);
    for (const b of this.bandos) {
      PARTIDA.inicio.edificios.forEach((tipo, i) => this.levantar(b, tipo, i - 1, 1));
      const colosales = colosalesDe(b.tierra);
      solaresColosales(colosales.length).forEach((solar, i) => this.levantar(b, colosales[i]!, solar, 1));
      PARTIDA.inicio.gente.forEach((p, i) => this.nace(b, 1, p, i, undefined, undefined, !b.ia));
      const relevos: [number, Partial<UnidadGuerra>][] = [];
      // And someone already at work inside each of its buildings: there is an income to start on, and whoever attends the rest.
      for (const e of this.edificios.filter((x) => x.bando === b.id)) {
        e.quiere = conPuestos(e.tipo) ? TRABAJO.inicio : TRABAJO.encargados;
        e.relevos = e.quiere;
        for (let i = 0; i < e.quiere; i++) {
          // Each with their relief, who comes on duty when they end theirs; no two pairs at the same hour.
          const h = HORARIO.trabajoH - HORARIO.libreH + reparte(e.id + i) * (HORARIO.libreH - 3);
          Object.assign(this.nace(b, 1, undefined, i), { plantilla: e.id, trabaja: e.id, x: e.x, z: e.z, horas: horasNuevas(h) });
          relevos.push([i + e.quiere, { plantilla: e.id, horas: horasNuevas(HORARIO.trabajoH + HORARIO.estudioH, h - (HORARIO.trabajoH - HORARIO.libreH)) }]);
        }
      }
      const heroe = o.bandos[b.id]!.heroe;
      if (heroe) this.nace(b, 1, "guerrero", PARTIDA.inicio.gente.length, undefined, nuevoHeroe(heroe));
      for (const [i, r] of relevos) Object.assign(this.nace(b, 1, undefined, i), r);
    }
    // The characters go round the sanctuaries, one each in turn: none keeps them all for being the first.
    const suyos = this.bandos.map((b) => this.unidades.filter((u) => u.bando === b.id && esResidente(u)));
    for (let i = 0; i < Math.max(...suyos.map((us) => us.length)); i++) for (const us of suyos) if (us[i]) this.bautiza(us[i]!);
    for (const b of this.bandos) this.mira(b);
  }

  /** Gives a resident who they are: the body of the face they are drawn with, if they are no character. */
  private bautiza(u: UnidadGuerra): void {
    const caras = carasDe(this.bandos[u.bando]!.santuario);
    Object.assign(u, this.censo.nace(caras[u.id % caras.length]!.base));
  }

  /** Whether two sides are of the same group (a side, of its own). Nobody's (an animal's, −1) is of none. */
  aliados(a: number, b: number): boolean {
    return a === b || (!!this.bandos[a] && this.bandos[a]!.grupo === this.bandos[b]?.grupo);
  }
  /** Whether any of the side's group still plays: while one does, the war is not over for them. */
  sigue(b: BandoGuerra): boolean {
    return this.bandos.some((o) => o.grupo === b.grupo && !o.fuera);
  }

  /** A side's own people, kept until someone comes or goes: each building asks for them at every step. */
  private gentes(bando: number): readonly UnidadGuerra[] {
    if (!this.porBando.length) {
      this.porBando = this.bandos.map(() => []);
      for (const u of this.unidades) this.porBando[u.bando]!.push(u);
    }
    return this.porBando[bando]!;
  }

  /** Its new main building, if its living-together centre has grown into it (data/ejercito.ts `NUEVO_MAESTRO`). */
  nuevoMaestro(bando: number): EdificioGuerra | undefined {
    return this.edificios.find((e) => e.bando === bando && e.obra >= 1 && esNuevoMaestro(e));
  }
  /** Whether that building is a core of its side now: lost, its side is out. With the new main building, the first one is no longer. */
  esNucleo(e: { readonly bando: number; readonly tipo: string; readonly paso?: number }): boolean {
    return e.tipo === "principal" ? !this.nuevoMaestro(e.bando) : esNuevoMaestro(e) || esNucleo(e.tipo);
  }
  /** The kind of its main building now. */
  private sede(b: BandoGuerra): string {
    return this.nuevoMaestro(b.id) ? NUEVO_MAESTRO.edificio : "principal";
  }
  /** Its finished buildings as the army's rules see them: the first main one gone, the new one does its part too. */
  private tipos(b: BandoGuerra, suyos: readonly EdificioGuerra[]): string[] {
    const t = suyos.map((e) => e.tipo);
    return !t.includes("principal") && this.nuevoMaestro(b.id) ? [...t, "principal"] : t;
  }

  /** The living-together centre, at its last step, takes the main building's place, and its people are the new race. */
  private fusiona(b: BandoGuerra, e: EdificioGuerra): void {
    // As hard as the first one was made: what was paid to harden the core is not lost with its change.
    const primero = this.edificios.find((o) => o.bando === b.id && o.tipo === "principal")?.dureza ?? 1;
    const siguiente = e.endurece && endurecimiento(e.tipo, e.dureza);
    e.dureza = Math.max(e.dureza, primero);
    // (A level under way that it has no room for any more is paid back.)
    if (siguiente && !endurecimiento(e.tipo, e.dureza)) {
      for (const k of GASTABLES) b.recursos[k] += siguiente.coste[k] ?? 0;
      e.endurece = undefined;
    }
    for (const u of this.gentes(b.id)) this.esDeLaRaza(u, b);
    this.sucesos.push({ tipo: "fusion", bando: b.id, x: e.x, z: e.z });
  }
  /** A resident or a master is of the new race from now on: as rested as they were, and with an animal of their own. */
  private esDeLaRaza(u: UnidadGuerra, b: BandoGuerra): void {
    if (claseDe(u) > 2 || u.heroe || u.raza) return;
    const parte = u.energia / this.lleno(u);
    u.raza = true;
    u.energia = parte * this.lleno(u);
    u.especie ??= especieDeMaestro(b.vencidos, u.id);
    this.repasaHechizos(u);
  }

  /** The side as the army's rules see it: its finished buildings and its people (those in a queue already count). */
  comoBando(b: BandoGuerra): Bando {
    const tropas: Partial<Record<Nivel, number>> = {};
    // The hero takes nobody's place: neither population nor a final boss's.
    // A building's people live at their post, off duty too: no room taken of the population, nor upkeep.
    for (const u of this.gentes(b.id)) if (!u.heroe && u.plantilla === undefined) tropas[claseDe(u)] = (tropas[claseDe(u)] ?? 0) + 1;
    for (const c of b.colas) tropas[c.nivel] = (tropas[c.nivel] ?? 0) + 1;
    const suyos = this.edificios.filter((e) => e.bando === b.id && e.obra >= 1);
    return { recursos: b.recursos, grado: b.grado, edificios: this.tipos(b, suyos), pasos: suyos.map((e) => e.paso), trabajo: suyos.map((e) => this.trabajo(e).rinde), tropas, investigadas: b.investigadas, vencidos: b.vencidos.length, grandes: (["quimera", "abominacion"] as const).filter((g) => haVencido(b.vencidos, g)), solar: rindeColosal(b.tierra), limite: this.limite };
  }

  /** What the side's researches multiply that by. */
  factor(b: BandoGuerra, que: Factor): number {
    const k = `${b.id}|${que}`;
    let v = this.factores.get(k);
    if (v === undefined) this.factores.set(k, (v = mejora(b, que)));
    return v;
  }

  /** The energy one of the side has when whole. */
  lleno(u: { readonly bando: number; readonly nivel: Nivel; readonly raza?: true } & Cambiante): number {
    return nivel(u.nivel).energia * (u.raza ? NUEVA_RAZA.energia : 1) * (u.forma ? DEFENSA_CATASTROFE.energia : 1) * this.factor(this.bandos[u.bando]!, "energia");
  }

  /** Where that person is, while they are on the field. */
  donde(id: number): Punto | undefined {
    const u = this.porId.get(id)?.u;
    return u && enCampo(u) ? u : undefined;
  }

  /** An animal's blow on whoever challenged it: play, and no alarm. As anyone's, it reaches round if it was born with that spell (`radioNatal`), but only those of the sides that challenged its group, and no building. */
  responde(id: number, fuerza: number, de: Animal): void {
    const u = this.porId.get(id)?.u;
    if (!u) return;
    const { x, z } = u;
    const radio = radioNatal(de, "impacto");
    const otros = radio ? this.queRetan(de, x, z, radio).filter((o) => o !== u) : [];
    if (radio) this.sucesos.push({ tipo: "hechizo", bando: -1, modo: "cuerpo", de: [de.x, de.z], a: [x, z], grande: true, radio });
    this.sienteAnimal(u, fuerza, de);
    for (const o of otros) this.sienteAnimal(o, fuerza * (de.ataca === undefined ? DUELO_FAUNA.salpica : COMBATE.salpica), de);
  }
  /** Those of the sides that challenged its group within that of a point. */
  private queRetan(de: Animal, x: number, z: number, radioM: number): readonly UnidadGuerra[] {
    const retan = new Set([...de.manada.rivales].map((id) => this.porId.get(id)?.u?.bando));
    return this.cerca(x, z, radioM, (o) => retan.has(o.bando));
  }
  /**
   * The protection of the map's beings that were born with it (domain/natales.ts): whoever is round them feels it without
   * being struck. In a duel, only those who challenged them; of a titan or one of its pack, all its target's people.
   */
  private rodeanAnimales(): void {
    const cada = Math.round(COMBATE.pasivoS / PARTIDA.pasoS);
    for (const a of this.fauna.animales) {
      const d = a.duelo;
      if (!d || d.descansa || (this.pasos - a.id) % cada) continue;
      const fuerza = gastaNatal(a) * COMBATE.pasivoS;
      if (!fuerza) continue;
      const radio = radioNatal(a, "proteccion");
      const t = a.grande === "titan" ? this.titanes?.todos.find((o) => o.a === a) : undefined;
      if (t) {
        if (!a.fuera && t.baja <= 0) for (const o of this.cerca(a.x, a.z, radio, (o) => o.bando === t.lado)) this.siente(o, fuerza, false);
      } else if (a.ataca !== undefined) for (const o of this.cerca(a.x, a.z, radio, (o) => o.bando === a.ataca)) this.sienteAnimal(o, fuerza, a);
      else if (!a.fuera && d.reta !== undefined) for (const o of this.cerca(a.x, a.z, radio, (o) => a.manada.rivales.has(o.id))) this.sienteAnimal(o, fuerza, a);
    }
  }
  /** What an animal's blow or spell spends: if they give up, its group learns from it. */
  private sienteAnimal(u: UnidadGuerra, fuerza: number, de: Animal): void {
    const { nivel: n } = u;
    if (this.siente(u, fuerza, false)) this.duelos.vence(de, experienciaDuelo(nivel(n).energia, 0) * HEROE.duelo.otros);
  }

  /** One of Nevaeh's has freed itself: told to the side of whoever brought it to that. */
  libera(de: Animal, quien: number | undefined): void {
    const bando = (quien === undefined ? undefined : this.porId.get(quien)?.u?.bando) ?? de.ataca;
    if (bando !== undefined) this.seLibera(de, bando);
  }
  private seLibera(de: Animal, bando: number): void {
    this.sucesos.push({ tipo: "liberado", bando, id: de.id, x: de.x, z: de.z, especie: de.especie });
  }

  /** An animal's spell (duelos-fauna.ts): it is felt at once, and one that stays, again each turn of its own. */
  conjura(de: Animal, h: HechizoGuerra, fuerza: number, x: number, z: number): void {
    this.sucesos.push({ tipo: "conjuro", bando: -1, hechizo: h.id, de: [de.x, de.z], a: [x, z] });
    if (h.duraS) this.zonas.push({ hechizo: h.id, bando: -1, de, x, z, fuerza, desde: this.tiempo, hasta: this.tiempo + h.duraS, proximo: this.tiempo + (h.cadaS ?? h.duraS) });
    this.alcanza(de, h, fuerza, x, z);
  }

  /** An animal's spell is felt there by the people of the sides that challenged its group, and by nobody else: it is still a friendly duel, so no building and no alarm. */
  private alcanza(de: Animal, { efecto: ef, radioM }: HechizoGuerra, fuerza: number, x: number, z: number): void {
    if (!radioM || !(ef.fuerza || ef.frena || ef.calla)) return;
    for (const o of this.queRetan(de, x, z, radioM)) {
      embruja(o, ef, this.tiempo);
      if (ef.fuerza) this.sienteAnimal(o, fuerza * ef.fuerza, de);
    }
  }

  blanco(id: number): Blanco | undefined {
    return this.porId.get(id);
  }

  /** What the side makes per minute of the match (nobody on the field adds to it: those who work are inside its buildings). */
  gana(b: BandoGuerra): Record<Recurso, number> {
    const trae = this.traen(b);
    const base = ingreso(this.comoBando(b), trae.agua, trae.energia);
    return Object.fromEntries(RECURSOS.map((k) => [k, base[k] * PARTIDA.ritmo])) as Record<Recurso, number>;
  }

  // ── What a side can ask for ────────────────────────────────────────────────────────────────────────────────────────
  /**
   * The plots it may build on now: those of its base, and those of the key places it sees (someone of its own is there).
   * The living-together centre, only in its base: it will be its core, and home is where the core is.
   */
  libres(b: BandoGuerra, tipo?: string): readonly number[] {
    const usados = new Set(this.edificios.filter((e) => e.bando === b.id || e.solar >= PRIMER_SOLAR_PUNTO).map((e) => e.solar));
    const deCasa = Array.from({ length: PRIMER_SOLAR_PUNTO }, (_, i) => i);
    const dePuntos = tipo === NUEVO_MAESTRO.edificio ? [] : this.solaresPuntos.flatMap((q, i) => (this.niebla.ve(b.id, q.x, q.z) ? [PRIMER_SOLAR_PUNTO + i] : []));
    return [...deCasa, ...dePuntos].filter((i) => !usados.has(i));
  }

  solar(b: BandoGuerra, i: number): Punto {
    return i >= PRIMER_SOLAR_PUNTO ? this.solaresPuntos[i - PRIMER_SOLAR_PUNTO]! : solaresDe(b)[i]!;
  }

  /** The key places (their numbers) where it has a finished building: their commander carries water to it. */
  puntosDe(b: BandoGuerra): readonly number[] {
    return [...new Set(this.edificios.filter((e) => e.bando === b.id && e.obra >= 1 && e.solar >= PRIMER_SOLAR_PUNTO).map((e) => Math.floor((e.solar - PRIMER_SOLAR_PUNTO) / COMANDANTE.solares)))];
  }

  /**
   * The sanctuary whose commander stands at the key place here: that of the side whose land it is (`Terreno.ladoPunto`).
   * The centre is nobody's land: theirs if every side's is of the same sanctuary, and otherwise none (BIO-001's of Water).
   */
  santuarioClave(x: number, z: number): string | undefined {
    const lado = Math.hypot(x, z) < COMANDANTE.claroM ? undefined : this.terreno.dueno(x, z);
    if (lado !== undefined) return this.tierras[lado]!;
    const uno = this.tierras[0]!;
    return this.tierras.every((t) => t === uno) ? uno : undefined;
  }

  /** What the commander of the key place here carries per minute (a Solar one, energy too). */
  traeEn(x: number, z: number): TraeClave {
    return traeClave(this.santuarioClave(x, z));
  }

  /**
   * The bubble a building stands in, where its own people could not otherwise live (Berón 2026-12-27: «los terrestres
   * crearán burbujas y dentro irán sus edificios, los de agua también crearán sus burbujas en la superficie y flotarán»):
   * of air on the seabed, of water on dry land. It comes with the building, free: nobody loses by building abroad.
   */
  /** Whether a building clings to the rock where it stands, and how high it floats if it does not. */
  agarra(e: Puesto): boolean {
    return agarraEn(this.terreno, this.origen(e), e.x, e.z);
  }
  flota(e: Puesto): number {
    return flotaEn(this.terreno, this.origen(e), e.x, e.z, e.tipo);
  }
  burbuja(e: Puesto): Burbuja | undefined {
    return burbujaEn(this.terreno, this.origen(e), e.x, e.z);
  }
  /** Whose what stands there is (`origenDe`); with no kind said, any building its people raise. */
  private origen(e: Puesto): string {
    return origenDe(this.bandos[e.bando]!, e.tipo ?? "");
  }

  /** What the commanders of its key places carry to it per minute, all together. */
  traen(b: BandoGuerra): TraeClave {
    let [agua, energia] = [0, 0];
    for (const i of this.puntosDe(b)) {
      const q = this.terreno.puntos[i]!;
      const c = this.traeEn(q.x, q.z);
      agua += c.agua;
      energia += c.energia;
    }
    return { agua, energia };
  }

  puedeConstruir(b: BandoGuerra, tipo: string): Permiso<MotivoObra> {
    const d = edificio(tipo);
    if (!d || esNucleo(tipo) || (!REPETIBLES.has(tipo) && this.edificios.some((e) => e.bando === b.id && e.tipo === tipo))) return no("existe");
    if (b.grado < (GRADO_EDIFICIO[tipo] ?? 1)) return no("grado");
    if (b.recursos.conocimiento < (d.conocimiento ?? 0)) return no("conocimiento");
    if (!this.libres(b, tipo).length) return no("sitio");
    return this.alcanzaPara(b, d.coste);
  }

  /**
   * Starts a building on that plot (or the first free one). Those told to (`quienes`) raise it, and the more they are the
   * sooner it is up; nobody told, the nearest one goes (Berón 2026-12-30 17:05).
   */
  construir(b: BandoGuerra, tipo: string, solar?: number, quienes: readonly number[] = []): Permiso<MotivoObra> {
    const p = this.puedeConstruir(b, tipo);
    if (!p.ok || b.fuera) return b.fuera ? no("sitio") : p;
    const libres = this.libres(b, tipo);
    if (solar !== undefined && !libres.includes(solar)) return no("sitio");
    this.pagaObra(b, edificio(tipo)!.coste);
    const e = this.levantar(b, tipo, solar ?? libres[0]!, 0);
    this.mandar(b, quienes, { id: e.id });
    if (!this.obreros(e).length && !this.llama(b, e.id)) e.espera = true;
    return SI;
  }

  /** Whether that one may work on that building: anyone, but the catastrophe only within its base. */
  private puedeObrar(u: UnidadGuerra, e: EdificioGuerra): boolean {
    const b = this.bandos[e.bando]!;
    return u.bando === e.bando && (!u.forma || Math.hypot(e.x - b.x, e.z - b.z) <= BASE_CATASTROFE.radioM);
  }

  /** Those sent to work on a building, there already or on their way. */
  obreros(e: EdificioGuerra): readonly UnidadGuerra[] {
    return this.bandos.flatMap((b) => (this.aliados(b.id, e.bando) ? this.gentes(b.id).filter((u) => u.orden.tipo === "obrar" && u.orden.edificio === e.id) : []));
  }

  /**
   * Sends one more to work on that building of its side, if it has work: the nearest by road, of those with nothing else to do; if
   * all are busy, of those on their way somewhere, unless only the idle ones are wanted (`libres`). Nobody leaves for it a
   * fight, another building or their training, the ones in line included.
   */
  llama(b: BandoGuerra, id: number, libres = false): UnidadGuerra | undefined {
    const e = this.porId.get(id)?.e;
    if (!e || e.bando !== b.id || !this.pideManos(e)) return undefined;
    const lejos = (u: UnidadGuerra) => (vuela(u) ? Math.hypot(u.x - e.x, u.z - e.z) : this.terreno.distancia(u.x, u.z, e));
    const [u] = this.unidades
      .filter((u) => enCampo(u) && this.disponible(u) && !u.cansada && u.rival === undefined && (u.orden.tipo === "quieto" || (!libres && u.orden.tipo === "ir")) && !vivencia(u)?.cola.length && this.puedeObrar(u, e))
      .map((u) => ({ u, ocupada: u.orden.tipo !== "quieto", libre: this.turno(u) === "libre", d: lejos(u) }))
      // (In their free time, only if there is nobody else.)
      .sort((x, y) => Number(x.libre) - Number(y.libre) || Number(x.ocupada) - Number(y.ocupada) || x.d - y.d);
    if (u) this.mandar(b, [u.u.id], { id }, true);
    return u?.u;
  }

  /**
   * The building one comes out of: its level's (`casaDe`), unless its sanctuary says where that final boss
   * is born (`casaJefe`: each of its own colossal, where there are two). What came out of the main building, out of the new one once there is.
   */
  casa(b: BandoGuerra, n: Nivel, profesion?: Profesion, jefe?: number): string | undefined {
    const casa = this.colaDe(b, n, profesion, jefe);
    return casa === "principal" ? this.sede(b) : casa;
  }

  /** The line one waits in: its first house's, so that the new main building calls in as many at once as the two it does the part of. */
  colaDe(b: BandoGuerra, n: Nivel, profesion?: Profesion, jefe?: number): string | undefined {
    return (n === 5 && jefe !== undefined ? casaJefe(b, jefe) : undefined) ?? casaDe(n, profesion);
  }

  /** Whether one of that level may join now, each out of its own building (`casa`), for that role (none said, whichever is needed: `reclutar`). */
  puedeUnirse(b: BandoGuerra, n: Nivel, profesion?: Profesion, jefe?: number): Permiso<Motivo | "jefe" | "maximo" | "nadie"> {
    if (n === 5 && (!this.conJefes || (jefe !== undefined && !santuarioGuerra(b.santuario)?.jefes?.[jefe]))) return no("jefe");
    if (n === 3 && jefe !== undefined && !santuarioGuerra(b.santuario)?.insignias[jefe]) return no("jefe");
    // Only one of each insignia, of each guardian and of each Wendigo (Berón 2026-12-27 22:44: «solo se puede crear uno de
    // cada insignia y de igual manera solo se puede crear uno de cada wendigo»): on the field, resting or on its way.
    if ((n === 3 || n === 4 || n === 5) && this.cuantos(b, n, jefe ?? this.jefeQueFalta(b, n)) > 0) return no("tope");
    const suyo = n === 5 ? jefe ?? this.jefeQueFalta(b, 5) : undefined;
    const casa = this.casa(b, n, profesion, suyo);
    const cola = this.colaDe(b, n, profesion, suyo);
    if (b.colas.filter((c) => this.colaDe(b, c.nivel, c.profesion, c.jefe) === cola).length >= PARTIDA.cola) return no("maximo");
    const p = puedeReclutar(this.comoBando(b), n, profesion);
    // Someone has to receive whoever comes (a newcomer's initiation): the building is up and nobody attends it.
    return p.ok && !this.atendida(b, casa) ? no("nadie") : p;
  }

  /** `jefe`: at levels 3, 4 and 5, which of its insignias, guardians or final bosses is called; none said, the one it has fewest of. A final boss arrives at level 1. `profesion`: the role they stay in; none, they rotate. */
  reclutar(b: BandoGuerra, n: Nivel, profesion?: Rol, jefe?: number): Permiso<Motivo | "jefe" | "maximo" | "nadie"> {
    const p = this.puedeUnirse(b, n, profesion, jefe);
    if (!p.ok) return p;
    this.paga(b, coste(this.comoBando(b), n));
    b.colas.push({ nivel: n, ...(profesion ? { profesion } : {}), falta: PARTIDA.reclutaS[n] ?? 0, ...(n === 3 || n === 4 || n === 5 ? { jefe: jefe ?? this.jefeQueFalta(b, n) } : {}) });
    return SI;
  }

  /** How many of that insignia, guardian or final boss it has, those on their way too. */
  cuantos(b: BandoGuerra, n: Nivel, jefe: number): number {
    return this.gentes(b.id).filter((u) => claseDe(u) === n && u.jefe === jefe && !u.heroe).length + b.colas.filter((c) => c.nivel === n && c.jefe === jefe).length;
  }

  /** The one it has fewest of; of several, the first from `desde` on. */
  jefeQueFalta(b: BandoGuerra, n: 3 | 4 | 5, desde = 0): number {
    const s = santuarioGuerra(b.santuario);
    const hay = ((n === 3 ? s?.insignias : n === 4 ? s && guardianesDe(s) : s?.jefes) ?? [0]).map((_, i) => this.cuantos(b, n, i));
    const menos = Math.min(...hay);
    return hay.map((_, i) => (desde + i) % hay.length).find((i) => hay[i] === menos)!;
  }

  /** What the main building's next tier costs; none when it is at the top. */
  precioMejora(b: BandoGuerra): Precio | undefined {
    return b.grado < 3 ? PARTIDA.grados[(b.grado + 1) as 2 | 3].coste : undefined;
  }

  puedeMejorar(b: BandoGuerra): Permiso<MotivoObra> {
    const precio = this.precioMejora(b);
    if (!precio) return no("maximo");
    if (b.mejora) return no("ocupado");
    return this.alcanzaPara(b, precio);
  }

  mejorar(b: BandoGuerra): Permiso<MotivoObra> {
    const p = this.puedeMejorar(b);
    if (!p.ok) return p;
    this.pagaObra(b, this.precioMejora(b)!);
    const total = PARTIDA.grados[(b.grado + 1) as 2 | 3].s;
    b.mejora = { falta: total, total };
    return SI;
  }

  /**
   * Whether that research may be bought now: its building up, the one before it done (or ahead of it in the same line),
   * the tier and the price; not twice, and no more in one building's line than `PARTIDA.cola`.
   */
  puedeInvestigar(b: BandoGuerra, id: string): Permiso<MotivoInvestiga | "ocupado" | "maximo" | "jefe" | "nadie"> {
    if (id === nivel(5).investigacion && !this.conJefes) return no("jefe");
    if (this.edificios.some((e) => e.bando === b.id && (e.investiga?.id === id || e.enCola.includes(id)))) return no("ocupado");
    const e = this.salaPara(b, id);
    const r = puedeInvestigar(this.comoBando(b), id, e ? this.fila(e) : []);
    if (!r.ok) return r;
    if (!e || this.fila(e).length >= PARTIDA.cola) return no("maximo");
    // Someone has to be inside to research (Berón 2026-12-31 14:03).
    return this.atiende(e) ? SI : no("nadie");
  }

  /** What a building has in hand, in order: the research under way and those waiting. */
  private fila(e: EdificioGuerra): readonly string[] {
    return [...(e.investiga ? [e.investiga.id] : []), ...e.enCola];
  }

  /** The building of its own that research would go to: where the one it asks for waits, else the one with the shortest line. */
  private salaPara(b: BandoGuerra, id: string): EdificioGuerra | undefined {
    const i = investigacion(id);
    const suyos = this.edificios.filter((e) => e.bando === b.id && !!i && haceDe(e, i.edificio) && e.obra >= 1);
    // (of two alike, the attended one first)
    return suyos.find((e) => i?.requiere && this.fila(e).includes(i.requiere)) ?? suyos.sort((x, y) => Number(this.atiende(y)) - Number(this.atiende(x)) || this.fila(x).length - this.fila(y).length)[0];
  }

  /** Whether that research would start at once: its building has nothing in hand (the rival does not pay for a line). */
  salaLibre(b: BandoGuerra, id: string): boolean {
    const e = this.salaPara(b, id);
    return !!e && !e.investiga;
  }

  /** Pays for a research: it starts in its building, or waits its turn there (lost, with what it cost, if a black hole takes it meanwhile). */
  investigar(b: BandoGuerra, id: string): Permiso<MotivoInvestiga | "ocupado" | "maximo" | "jefe" | "nadie"> {
    const p = this.puedeInvestigar(b, id);
    if (!p.ok || b.fuera) return b.fuera ? no("edificio") : p;
    this.paga(b, investigacion(id)!.coste);
    const e = this.salaPara(b, id)!;
    if (e.investiga) e.enCola.push(id);
    else this.empieza(b, e, id);
    return SI;
  }

  private empieza(b: BandoGuerra, e: EdificioGuerra, id: string): void {
    const total = investigacion(id)!.s * this.factor(b, "investiga");
    e.investiga = { id, falta: total, total };
  }

  /** Whether that building of its own may grow to its next step now (ejercito.ts `ampliacion`). */
  puedeAmpliar(b: BandoGuerra, id: number): Permiso<"maximo" | "grado" | "ocupado" | Recurso> {
    const e = this.porId.get(id)?.e;
    if (!e || e.bando !== b.id || e.obra < 1 || e.amplia) return no("ocupado");
    const a = ampliacion(e.tipo, e.paso);
    if (!a) return no("maximo");
    if (b.grado < a.grado) return no("grado");
    return this.alcanzaPara(b, a.coste);
  }

  ampliar(b: BandoGuerra, id: number): Permiso<"maximo" | "grado" | "ocupado" | Recurso> {
    const p = this.puedeAmpliar(b, id);
    if (!p.ok || b.fuera) return b.fuera ? no("ocupado") : p;
    const e = this.porId.get(id)!.e!;
    const a = ampliacion(e.tipo, e.paso)!;
    this.pagaObra(b, a.coste);
    e.amplia = { falta: a.s, total: a.s };
    return SI;
  }

  /** Whether that building of its own may be hardened a level now (ejercito.ts `endurecimiento`): its cores too. */
  puedeEndurecer(b: BandoGuerra, id: number): Permiso<"maximo" | "grado" | "ocupado" | Recurso> {
    const e = this.porId.get(id)?.e;
    if (!e || e.bando !== b.id || e.obra < 1 || e.endurece) return no("ocupado");
    const a = endurecimiento(e.tipo, e.dureza);
    if (!a) return no("maximo");
    if (b.grado < a.grado) return no("grado");
    return this.alcanzaPara(b, a.coste);
  }

  endurecer(b: BandoGuerra, id: number): Permiso<"maximo" | "grado" | "ocupado" | Recurso> {
    const p = this.puedeEndurecer(b, id);
    if (!p.ok || b.fuera) return b.fuera ? no("ocupado") : p;
    const e = this.porId.get(id)!.e!;
    const a = endurecimiento(e.tipo, e.dureza)!;
    this.pagaObra(b, a.coste);
    e.endurece = { falta: a.s, total: a.s };
    return SI;
  }

  // ── Work inside the buildings (domain/trabajo.ts) ───────────────────────────────────────────────────────────
  /**
   * Who works inside that building, how many are on their way to it, the outsiders paid to (they count as of the first level), its posts at its step, the share of its yield it
   * gives with them, and whether it runs by itself (its last step).
   */
  trabajo(e: EdificioGuerra): { readonly dentro: readonly UnidadGuerra[]; readonly vienen: number; readonly contratados: number; readonly puestos: number; readonly rinde: number; readonly automatico: boolean } {
    const paso = this.escalon(e);
    const puestos = e.obra >= 1 ? puestosDe(e.tipo, paso) : 0;
    const dentro = puestos ? this.gentes(e.bando).filter((u) => u.trabaja === e.id) : [];
    const vienen = puestos ? this.gentes(e.bando).filter((u) => u.orden.tipo === "trabajar" && u.orden.edificio === e.id).length : 0;
    const contratados = puestos ? e.contratados : 0;
    return { dentro, vienen, contratados, puestos, rinde: rendimiento(e.tipo, e.paso, [...dentro.map((u) => u.nivel), ...Array<number>(contratados).fill(1)]), automatico: automatico(paso) };
  }

  /** The step its posts go by: the main building, which is not enlarged, runs by itself at its side's last tier. */
  private escalon(e: EdificioGuerra): number {
    return edificio(e.tipo)?.papel === "principal" ? this.bandos[e.bando]!.grado : e.paso;
  }

  /**
   * Whether that building is attended (Berón 2026-12-31 14:03: «llamar gente e investigar requieren a alguien»): it is up
   * and someone works inside, or it runs by itself. Unattended it researches nothing and calls nobody in (its classes are
   * given by whoever `instructorDe` finds).
   */
  atiende(e: EdificioGuerra): boolean {
    return e.obra >= 1 && atendido(this.escalon(e), this.gentes(e.bando).filter((u) => u.trabaja === e.id).length + e.contratados);
  }

  /** Whether one of its buildings of that kind is attended. */
  private atendida(b: BandoGuerra, tipo: string | undefined): boolean {
    return this.edificios.some((e) => e.bando === b.id && e.tipo === tipo && this.atiende(e));
  }

  /**
   * Sends those people to work inside that building: as many as it has posts free (those on their way count), the
   * nearest first. Whoever cannot (`puedeTrabajar`), is in their free time or does not fit, is left as they were. Who goes.
   */
  trabajar(b: BandoGuerra, ids: readonly number[], id: number): UnidadGuerra[] {
    const e = this.porId.get(id)?.e;
    if (!e || e.bando !== b.id || e.obra < 1 || b.fuera) return [];
    const t = this.trabajo(e);
    const lejos = (u: UnidadGuerra) => Math.hypot(u.x - e.x, u.z - e.z);
    const van = ids.map((x) => this.porId.get(x)?.u).filter((u): u is UnidadGuerra => !!u && u.bando === b.id && enCampo(u) && this.acepta(u) && u.orden.tipo !== "trabajar")
      .sort((x, y) => lejos(x) - lejos(y) || x.id - y.id).slice(0, Math.max(0, t.puestos - t.dentro.length - t.vienen)); // (an outsider there gives their post up to whoever comes)
    e.quiere = Math.max(Math.min(e.quiere, t.puestos), t.dentro.length + t.vienen + van.length);
    for (const u of van) {
      this.dejaTodo(u);
      u.rival = undefined;
      u.via = undefined;
      u.orden = { tipo: "trabajar", edificio: e.id };
    }
    return van;
  }

  /** The sheet's button: the nearest of its people with nothing else to do goes in to work there. */
  entra(b: BandoGuerra, id: number): Permiso<"edificio" | "automatico" | "lleno" | "nadie"> {
    const e = this.porId.get(id)?.e;
    if (!e || e.bando !== b.id || e.obra < 1) return no("edificio");
    const t = this.trabajo(e);
    if (t.automatico) return no("automatico");
    if (t.dentro.length + t.vienen >= t.puestos) return no("lleno");
    const lejos = (u: UnidadGuerra) => Math.hypot(u.x - e.x, u.z - e.z);
    const [cerca] = this.unidades.filter((u) => u.bando === b.id && enCampo(u) && this.acepta(u) && u.orden.tipo === "quieto" && u.rival === undefined).sort((x, y) => lejos(x) - lejos(y) || x.id - y.id);
    return cerca && this.trabajar(b, [cerca.id], id).length ? SI : no("nadie");
  }

  /**
   * Out of their posts, to the building's side: `cuantos` of those who work there (those of least level first), while
   * there is room for them in the population (a building's people take none); nobody in, of those off duty. They are of
   * the troop again, and that many posts are no longer to be taken. How many came out.
   */
  sacar(b: BandoGuerra, id: number, cuantos = 1): number {
    const e = this.porId.get(id)?.e;
    if (!e || e.bando !== b.id) return 0;
    const { tope, usado } = this.gente(b);
    let cabe = tope - usado;
    const salen = this.gentes(e.bando).filter((u) => u.plantilla === e.id).sort((x, y) => Number(x.trabaja === undefined) - Number(y.trabaja === undefined) || x.nivel - y.nivel || y.id - x.id).filter((u, i, [uno]) => i < cuantos && (u.trabaja === undefined) === (uno!.trabaja === undefined)).filter((u) => (cabe -= nivel(claseDe(u)).coste.poblacion) >= 0);
    salen.forEach((u, i) => {
      if (u.trabaja !== undefined) this.dejaPuesto(u, e, i);
      // (On the way in, it stays out.)
      if (u.orden.tipo === "trabajar") Object.assign(u, { orden: { tipo: "quieto" }, via: undefined });
      u.plantilla = undefined;
    });
    e.quiere = Math.max(0, e.quiere - salen.length);
    return salen.length;
  }

  /** Everyone at work there comes out to defend it, and goes back in once the rivals are gone: they are still its people. */
  defiende(b: BandoGuerra, id: number): void {
    const e = this.porId.get(id)?.e;
    if (e?.bando === b.id) this.trabajo(e).dentro.forEach((u, i) => this.dejaPuesto(u, e, i));
  }

  /** Out by the door, on the side of the field's middle (or where the building was, if it is gone). */
  private dejaPuesto(u: UnidadGuerra, e: { readonly x: number; readonly z: number; readonly tipo: string } | undefined, i = 0): void {
    u.trabaja = u.espera = undefined;
    if (!e) return;
    const a = Math.atan2(-e.z, -e.x) + ((i % 5) - 2) * 0.3;
    const r = radioDe(e.tipo) + 3;
    Object.assign(u, this.terreno.pisable(e.x + Math.cos(a) * r, e.z + Math.sin(a) * r));
  }

  /** On its way to its post: at the door it goes in, if there is still one free. */
  private vaATrabajar(u: UnidadGuerra, o: Extract<Orden, { tipo: "trabajar" }>, dt: number): void {
    const e = this.porId.get(o.edificio)?.e;
    const t = e && this.trabajo(e);
    // (Its posts taken, but for someone who has done their hours: it is their relief.)
    const releva = e && t && t.dentro.length >= Math.min(e.quiere, t.puestos) ? t.dentro.find((d) => this.acaba(d)) : undefined;
    if (!e || !t || (t.dentro.length >= t.puestos && !releva)) return void (u.orden = { tipo: "quieto" });
    if (Math.hypot(e.x - u.x, e.z - u.z) > radioDe(e.tipo) + 4) return this.anda(u, e.x, e.z, dt);
    u.orden = { tipo: "quieto" };
    if (releva) this.dejaPuesto(releva, e);
    // (New there, its day starts now: whoever comes next takes over when it ends.)
    if (u.plantilla !== e.id) Object.assign(u.horas, { trabajo: 0, libre: 0 }), this.traeRelevo(e, u);
    u.trabaja = u.plantilla = e.id;
    if (t.dentro.length - (releva ? 1 : 0) + t.contratados >= t.puestos) e.contratados--;
    Object.assign(u, { x: e.x, z: e.z });
  }

  /**
   * Inside, at its post: its work tires it little by little (Berón 2027-01-01: «los residentes deben ir gastando energía
   * conforme están dentro de los edificios»). Its hours done, or worn, it leaves it to its relief, or empty if nobody comes;
   * out for good when the building is gone, or grown to run by itself.
   */
  private enSuPuesto(u: UnidadGuerra, b: BandoGuerra, dt: number): void {
    const e = this.porId.get(u.trabaja!)?.e;
    if (!e || !puestosDe(e.tipo, this.escalon(e))) return this.dejaPuesto(u, e ?? this.idos.get(u.trabaja!), u.id);
    const lleno = this.lleno(u);
    u.energia = Math.max(lleno * CANSA.suelo, u.energia - ((lleno * HORARIO.cansa) / (HORARIO.trabajoH * HORARIO.horaS)) * dt);
    // (With someone on the way, until they are there.)
    u.espera = !this.acaba(u) ? undefined : this.trabajo(e).vienen ? 0 : (u.espera ?? 0) + dt;
    if ((u.espera ?? 0) > HORARIO.esperaH * HORARIO.horaS) this.dejaPuesto(u, e, u.id);
  }

  /**
   * A post taken for the first time brings its relief: someone of theirs who comes to live there too, at no cost, and takes
   * over when they end their day (ours: nobody pays twice for a post that has to be covered day and night).
   */
  private traeRelevo(e: EdificioGuerra, quien: UnidadGuerra): void {
    if (e.relevos >= Math.min(e.quiere, this.trabajo(e).puestos)) return;
    e.relevos++;
    const b = this.bandos[e.bando]!;
    const r = this.nace(b, 1, undefined, e.relevos);
    // (In the two days of rest after an attack, one each.)
    if (b.descanso && !b.descanso.primero.has(quien.id)) b.descanso.primero.add(r.id);
    Object.assign(r, { plantilla: e.id, horas: horasNuevas(HORARIO.trabajoH + HORARIO.estudioH, HORARIO.libreH - HORARIO.trabajoH) });
  }

  // ── The hours (domain/horario.ts) ─────────────────────────────────────────────────────────────────────────────
  /** What that one is at now. Neither the hero nor those of more power have hours: they are always there. */
  turno(u: UnidadGuerra): Turno {
    const b = this.bandos[u.bando]!;
    if (!puedeTrabajar(u)) return "trabajo";
    if (this.enAlerta(b)) return "alerta";
    return (b.descanso && turnoTras(b.descanso, u.id, this.tiempo)) ?? turnoDe(u.horas);
  }

  /** Whether its buildings have been struck a short while ago: everyone is there for whatever is needed, and the hours wait. */
  enAlerta(b: BandoGuerra): boolean {
    return b.ataque !== undefined && !b.descanso;
  }

  /** Whether that one goes where the troop is sent: a building's people do not, but while their sanctuary is under attack. */
  disponible(u: UnidadGuerra): boolean {
    return u.plantilla === undefined || this.enAlerta(this.bandos[u.bando]!);
  }

  /**
   * A building's people are no troop: they take on nobody of themselves, only whoever strikes them or whom they are told to.
   * (With everyone's reliefs looking for a fight at home, the wars of four went half as long again.)
   */
  private aSalvo(u: UnidadGuerra): boolean {
    return u.plantilla !== undefined && u.orden.tipo === "quieto" && u.calma > PARTIDA.calmaS;
  }

  /** Whether that one takes on a post: of the troop, and not in their free time. */
  private acepta(u: UnidadGuerra): boolean {
    return puedeTrabajar(u) && u.plantilla === undefined && this.turno(u) !== "libre";
  }

  /** Its hours in words, for its frame and the board; none, for those who have none. */
  diceHoras(u: UnidadGuerra): string {
    return puedeTrabajar(u) ? diceHoras(u.horas, this.turno(u), !!this.bandos[u.bando]!.descanso) : "";
  }

  /** Whether that one is to leave its post: its hours there done, or worn. */
  private acaba(u: UnidadGuerra): boolean {
    const t = this.turno(u);
    if (t !== "estudio" && t !== "libre" && u.energia >= this.lleno(u) * HORARIO.sale) return false;
    // (A class goes on to its end.)
    return !this.gentes(u.bando).some((v) => vivencia(v)?.dentro?.maestro === u.id);
  }

  /** The hours of that one go by; under attack they wait, and in the rest after it too. */
  private pasaHoras(u: UnidadGuerra, b: BandoGuerra, dt: number): void {
    const tranquila = u.trabaja === undefined && u.rival === undefined && u.orden.tipo === "quieto";
    if (b.ataque === undefined) pasaHoras(u.horas, dt, tranquila);
    else if (this.turno(u) === "libre" && tranquila) u.horas.despierto = 0;
    else u.horas.despierto += dt / HORARIO.horaS;
  }

  /** Whether rivals its side sees are at the door of that building and it is worn: nobody goes in, and the rival's people come out to defend it. */
  asediado(e: EdificioGuerra): boolean {
    return e.solidez < solidezDe(e) && this.cerca(e.x, e.z, HORARIO.asedioM, (u) => !this.aliados(u.bando, e.bando) && this.niebla.ve(e.bando, u.x, u.z)).length > 0;
  }

  /** The side's hours: the calm after an attack, the two days of rest it brings, and who takes each post. */
  private horario(b: BandoGuerra): void {
    if (this.enAlerta(b) && this.tiempo - b.ataque! > HORARIO.calmaH * HORARIO.horaS) {
      const suyos = this.gentes(b.id).filter(puedeTrabajar);
      b.descanso = { desde: this.tiempo, primero: mitadCansada(suyos.map((u) => ({ id: u.id, horas: u.horas, ...(u.plantilla === undefined ? {} : { grupo: u.plantilla }) }))) };
      // A building's people who went with the troop come home.
      for (const u of suyos) if (u.plantilla !== undefined && enCampo(u) && (u.orden.tipo === "ir" || u.orden.tipo === "atacar")) Object.assign(u, { orden: { tipo: "quieto" }, rival: undefined, via: undefined });
    }
    if (b.descanso && !turnoTras(b.descanso, 0, this.tiempo)) b.descanso = b.ataque = undefined;
    const libre = (u: UnidadGuerra) => enCampo(u) && u.orden.tipo === "quieto" && u.rival === undefined && ["trabajo", "alerta"].includes(this.turno(u)) && u.energia >= this.lleno(u) * HORARIO.entra && !vivencia(u)?.cola.length;
    const suyos = this.gentes(b.id).filter(puedeTrabajar);
    // Of a building that is gone, or runs by itself: of the troop, as there is room for them; the others stay at home meanwhile.
    const { tope, usado } = this.gente(b);
    let cabe = tope - usado;
    for (const u of suyos) if (u.plantilla !== undefined && u.trabaja === undefined) {
      const e = this.porId.get(u.plantilla)?.e;
      if (e && puestosDe(e.tipo, this.escalon(e))) continue;
      const ocupa = nivel(claseDe(u)).coste.poblacion;
      if (cabe >= ocupa) (cabe -= ocupa), (u.plantilla = undefined);
    }
    for (const e of this.edificios) {
      if (e.bando !== b.id || !e.quiere) continue;
      const t = this.trabajo(e);
      let faltan = Math.min(e.quiere, t.puestos - t.contratados) - t.dentro.filter((u) => !this.acaba(u)).length - t.vienen;
      if (faltan <= 0 || this.asediado(e)) continue;
      const lejos = (u: UnidadGuerra) => Math.hypot(u.x - e.x, u.z - e.z);
      const plantilla = suyos.filter((u) => u.plantilla === e.id);
      const van = plantilla.filter(libre).sort((x, y) => x.horas.despierto - y.horas.despierto || x.id - y.id).slice(0, faltan);
      faltan -= van.length;
      // No relief of its own: whoever of its residents is going about the base joins its people. (The rival's thinks for itself.)
      if (faltan > 0 && !b.ia && plantilla.length < e.quiere * HORARIO.turnos) van.push(...suyos.filter((u) => claseDe(u) === 1 && u.quehacer && u.profesion !== "explorador" && this.acepta(u) && libre(u)).sort((x, y) => lejos(x) - lejos(y) || x.id - y.id).slice(0, 1));
      for (const u of van) Object.assign(u, { orden: { tipo: "trabajar", edificio: e.id }, via: undefined });
    }
  }

  // ── Money: outsiders and visitors (data/economia.ts) ────────────────────────────────────────────────────────
  /** Pays an outsider to work at a free post of that building, an hour ahead each time. */
  contratar(b: BandoGuerra, id: number): Permiso<"edificio" | "automatico" | "lleno" | "dinero" | "terminal"> {
    const e = this.porId.get(id)?.e;
    if (!e || e.bando !== b.id || e.obra < 1 || b.fuera) return no("edificio");
    const t = this.trabajo(e);
    if (t.automatico) return no("automatico");
    if (t.dentro.length + t.vienen + t.contratados >= t.puestos) return no("lleno");
    if (!this.terminal(b)) return no("terminal");
    if (b.dinero < ECONOMIA.salarioH) return no("dinero");
    // (Beside others, only what is left of the hour they are paid for: from then on, all at once.)
    if (!e.contratados) e.horaPagada = HORARIO.horaS;
    b.dinero -= (ECONOMIA.salarioH * e.horaPagada) / HORARIO.horaS;
    e.contratados++;
    return SI;
  }

  /** One of the outsiders there goes: no more hours are paid. */
  despedirExterno(b: BandoGuerra, id: number): boolean {
    const e = this.porId.get(id)?.e;
    if (!e || e.bando !== b.id || !e.contratados) return false;
    e.contratados--;
    return true;
  }

  /** Its terminal, if it stands: without it nothing comes from outside, neither people nor what is bought (data/turismo.ts). */
  terminal(b: BandoGuerra): EdificioGuerra | undefined {
    return this.edificios.find((e) => e.bando === b.id && e.tipo === TERMINAL.edificio && e.obra >= 1);
  }

  /** What buying outside what is lacking for that price costs now (0: nothing is lacking; infinite: there is no way for it to come). */
  compra(b: BandoGuerra, p: Precio): number {
    const d = suple(b.recursos, p);
    return d && !this.terminal(b) ? Infinity : d;
  }

  /** The tourists its attended Residencias bring to each of the other buildings (data/economia.ts `PLAZA`). */
  turistas(b: BandoGuerra): number {
    return this.edificios.reduce((s, e) => s + (e.bando === b.id && e.tipo === PLAZA.edificio && this.atiende(e) ? PLAZA.turistas * rinde(e.paso) : 0), 0);
  }

  /** The visitors a building takes now: its step's, those the squares of the Residencias bring and those its side's researches do. */
  plazasVisita(b: BandoGuerra, e: EdificioGuerra, turistas = this.turistas(b)): number {
    const suyas = plazasDe(e.tipo, e.paso);
    return suyas ? Math.round((suyas + (e.tipo === PLAZA.edificio ? 0 : turistas)) * this.factor(b, "visitas")) : 0;
  }

  /** Whether the side has a hospital with someone to attend it (data/economia.ts `HOSPITAL`). */
  hospitalAbierto(b: BandoGuerra): boolean {
    return !b.fuera && this.edificios.some((e) => e.bando === b.id && e.tipo === HOSPITAL.edificio && this.atiende(e));
  }

  /** What each visitor pays of life insurance an hour (0: nobody to give it). */
  seguro(b: BandoGuerra): number {
    return this.hospitalAbierto(b) ? HOSPITAL.seguro * this.factor(b, "seguro") : 0;
  }

  /** Whether what its hospital earns, its patients in, pays an outsider's hour there: it is worth keeping attended. */
  compensaHospital(b: BandoGuerra, e: EdificioGuerra): boolean {
    const otras = this.edificios.reduce((s, x) => s + (x.bando === b.id && x !== e ? x.visitas : 0), 0);
    return e.tipo === HOSPITAL.edificio && (otras + this.plazasVisita(b, e)) * HOSPITAL.seguro * this.factor(b, "seguro") >= ECONOMIA.salarioH;
  }

  /** How many times sooner the animals of that side's land get up from a duel. */
  cuidaAnimales(lado: number): number {
    const b = this.bandos.find((x) => x.lado === lado);
    return b && this.hospitalAbierto(b) ? HOSPITAL.animales / this.factor(b, "reposo") : 1;
  }

  /** What the side's visitors leave and its outsiders are paid, a minute of the match. */
  cuentas(b: BandoGuerra): { readonly entra: number; readonly sale: number; readonly visitas: number; readonly contratados: number } {
    const r = { entra: 0, sale: 0, visitas: 0, contratados: 0 };
    for (const e of this.edificios) if (e.bando === b.id) {
      r.entra += (pagan(e.tipo, e.visitas) * 60) / HORARIO.horaS;
      const n = e.contratados + (e.cuadrilla === undefined ? 0 : ECONOMIA.cuadrilla);
      r.sale += (n * ECONOMIA.salarioH * 60) / HORARIO.horaS;
      r.contratados += n;
      r.visitas += e.visitas;
    }
    r.entra += (r.visitas * this.seguro(b) * 60) / HORARIO.horaS;
    return r;
  }

  /** Whether the sanctuary was struck just now: its visitors are somewhere safe. */
  enPeligro(b: BandoGuerra): boolean {
    // (One going up does not count its calm.)
    return this.edificios.some((e) => e.bando === b.id && e.obra >= 1 && e.calma < ECONOMIA.calmaS);
  }

  private pasoDinero(b: BandoGuerra, dt: number): void {
    const peligro = this.enPeligro(b);
    const seguro = this.seguro(b);
    const turistas = this.turistas(b);
    const suyos = this.edificios.filter((e) => e.bando === b.id && e.obra >= 1);
    // Who has room for how many: nobody attending, or nothing to eat where they come to eat or sleep, none; whoever is over goes.
    const destinos = suyos.map((e) => {
      const plazas = peligro || !this.atiende(e) || (b.recursos.alimentos <= 0 && (e.tipo === "residencias" || RESTAURANTES.includes(e.tipo))) ? 0 : this.plazasVisita(b, e, turistas);
      return { id: e.id, tipo: e.tipo, x: e.x, z: e.z, visitas: Math.min(e.visitas, plazas), plazas };
    });
    const t = this.terminal(b);
    this.turismo[b.id]!.paso({ centro: b, edificios: destinos, peligro, ...(t ? { terminal: { x: t.x, z: t.z, atendida: this.atiende(t), paso: t.paso } } : {}) }, dt);
    suyos.forEach((e, i) => {
      e.visitas = destinos[i]!.visitas;
      b.dinero += ((pagan(e.tipo, e.visitas) + e.visitas * seguro) * dt) / HORARIO.horaS;
      if (!e.contratados) return;
      // Grown to run by itself, it needs them no more.
      if (automatico(this.escalon(e))) e.contratados = 0;
      else if ((e.horaPagada -= dt) <= 0) {
        const siguen = Math.min(e.contratados, Math.floor(b.dinero / ECONOMIA.salarioH));
        if (siguen < e.contratados) this.sucesos.push({ tipo: "externos-se-van", bando: b.id, x: e.x, z: e.z, edificio: e.tipo, cuantos: e.contratados - siguen });
        e.contratados = siguen;
        b.dinero -= siguen * ECONOMIA.salarioH;
        e.horaPagada += HORARIO.horaS;
      }
    });
  }

  /** The harvest (in portions; of them, `fresas` at the colossal's roots) goes to the larder, the restaurants cook with it, and everyone eats. */
  private pasoComida(b: BandoGuerra, raciones: number, fresas: number, dt: number): void {
    const d = b.despensa;
    cosecha(d, raciones, fresas);
    b.recursos.alimentos += cocina(d, b.recursos.alimentos, (this.fogones(b) * dt) / 60);
    b.recursos.alimentos -= come(d, b.recursos.alimentos, this.comensales(b), dt / HORARIO.horaS);
  }

  /** Portions its attended restaurants have time for a minute of the match. */
  private fogones(b: BandoGuerra): number {
    return this.edificios.reduce((s, e) => s + (e.bando === b.id && RESTAURANTES.includes(e.tipo) && this.atiende(e) ? rinde(e.paso) : 0), 0) * COCINA.porMin;
  }

  /** How the portions ready go a minute of the match: what is cooked of the harvest, less what is eaten (with enough ready, only that is cooked). */
  ritmoComida(b: BandoGuerra): number {
    const comen = (this.comensales(b) * COCINA.raciones * 60) / HORARIO.horaS / 24;
    const salen = Math.min(this.gana(b).alimentos, this.fogones(b));
    return (b.recursos.alimentos >= COCINA.listos - 1 ? Math.min(salen, comen) : salen) - comen;
  }

  /** Who eats at the sanctuary: its residents and masters, its heroes, and whoever sleeps in its Residencias (not those at their square for the day; those who come to the restaurant pay for theirs, and eat it too). */
  comensales(b: BandoGuerra): number {
    // (Whoever is off duty from a building eats at home, of their own: each post is one mouth, as ever.)
    return this.unidades.filter((u) => u.bando === b.id && (claseDe(u) <= 2 || esHeroe(u)) && (u.plantilla === undefined || u.trabaja !== undefined)).length + this.edificios.reduce((s, e) => s + (e.bando === b.id && (e.tipo === PLAZA.edificio || RESTAURANTES.includes(e.tipo)) ? Math.ceil(e.visitas * (e.tipo === PLAZA.edificio ? PLAZA.duermen : 1)) : 0), 0);
  }

  /** Nobody of its side is free for a building it asked for: a crew from outside raises it, an hour paid at a time, while there is money. */
  private cuadrilla(e: EdificioGuerra, b: BandoGuerra): boolean {
    if (e.cuadrilla !== undefined && this.tiempo < e.cuadrilla) return true;
    const cuesta = ECONOMIA.cuadrilla * ECONOMIA.salarioH;
    if (!e.espera || this.obreros(e).length || b.dinero < cuesta || !this.terminal(b)) {
      e.cuadrilla = undefined;
      return false;
    }
    if (e.cuadrilla === undefined) this.sucesos.push({ tipo: "cuadrilla", bando: b.id, x: e.x, z: e.z, edificio: e.tipo, cuantos: ECONOMIA.cuadrilla });
    b.dinero -= cuesta;
    e.cuadrilla = this.tiempo + HORARIO.horaS;
    return true;
  }

  /** Turns one of the tester's tricks on or off for a side (the pause's sheet). */
  trampa(b: BandoGuerra, cual: Trampa, si: boolean): void {
    b.trampas[cual] = si;
    if (cual !== "vision") return;
    this.niebla.despeja(b.id, si);
    this.mira(b);
  }

  /** Sends these people of the side there, in a loose group; on a rival (unit or building), at it. */
  mandar(b: BandoGuerra, ids: readonly number[], destino: { readonly x: number; readonly z: number } | { readonly id: number }, aunqueLibre = false): void {
    let us = ids.map((id) => this.porId.get(id)?.u).filter((u): u is UnidadGuerra => !!u && u.bando === b.id && u.descansa === 0 && u.trabaja === undefined && this.disponible(u));
    if ("id" in destino) {
      // What one does not see, one goes to where it was.
      const t = this.porId.get(destino.id);
      const sabe = this.niebla.recuerdos[b.id]!.get(destino.id);
      if (t?.u && !this.niebla.ve(b.id, t.u.x, t.u.z)) return this.mandar(b, ids, { x: t.u.x, z: t.u.z });
      // An ally, or what is an ally's: to its side.
      const amigo = t?.u ?? (t?.e?.bando === b.id ? undefined : t?.e);
      if (amigo && this.aliados(amigo.bando, b.id)) return this.mandar(b, ids, { x: amigo.x, z: amigo.z });
      if (t?.a) {
        // A young one, or one lying down: another of its group; none, or out of sight: to where it is.
        const a = this.duelos.siguiente(t.a);
        // All of them lying down: with something to eat.
        if (!a && t.a.grande !== "titan" && this.niebla.ve(b.id, t.a.x, t.a.z)) {
          // One to each; the rest, there with them.
          const sobran = us.filter((u) => {
            if (u.forma || !this.porAlimentar(u, t.a!)) return true;
            this.dejaTodo(u);
            u.rival = undefined;
            this.daDeComer(u, t.a!);
            return false;
          });
          if (sobran.length < us.length) return sobran.length ? this.mandar(b, sobran.map((u) => u.id), { x: t.a.x, z: t.a.z }) : undefined;
        }
        if (!a || !this.niebla.ve(b.id, a.x, a.z)) return this.mandar(b, ids, { x: t.a.x, z: t.a.z });
        destino = { id: a.id };
      }
      if (!t && sabe) return this.mandar(b, ids, { x: sabe.x, z: sabe.z });
      if (t?.e && t.e.bando === b.id) {
        // One of its own: to work on it while there is something to do; else, beside it.
        const e = t.e;
        // One that produces, whole and with posts free: whoever of them can goes in to work; the rest, beside it.
        const entran = this.pideManos(e) ? [] : this.trabajar(b, us.map((u) => u.id), e.id);
        if (entran.length) us = us.filter((u) => !entran.includes(u));
        // (Nobody takes on work in their free time, unless there is nobody else: `llama`.)
        const manos = this.pideManos(e) ? us.filter((u) => this.puedeObrar(u, e) && (aunqueLibre || this.turno(u) !== "libre")) : [];
        const resto = us.filter((u) => !manos.includes(u));
        if (resto.length) this.mandar(b, resto.map((u) => u.id), { x: e.x, z: e.z });
        for (const u of manos) {
          this.dejaTodo(u);
          u.rival = undefined;
          u.via = undefined;
          u.orden = { tipo: "obrar", edificio: e.id };
          // (A trip for other works is none of these's.)
          u.acarreo = u.tanda = undefined;
        }
        if (manos.length) e.espera = false;
        return;
      }
    } else destino = this.terreno.pisable(destino.x, destino.z);
    // A place inside a building is nobody's to stand on: beside it, on the troop's side.
    let fin = destino;
    if (!("id" in destino)) {
      const e = this.edificios.find((o) => Math.hypot(o.x - destino.x, o.z - destino.z) < radioDe(o.tipo) + 2);
      const u = us[0];
      if (e && u) {
        const d = Math.hypot(u.x - e.x, u.z - e.z) || 1;
        const r = radioDe(e.tipo) + 4;
        fin = { x: e.x + ((u.x - e.x) / d) * r, z: e.z + ((u.z - e.z) / d) * r };
      }
    }
    if (!("id" in fin)) fin = this.terreno.pisable(fin.x, fin.z);
    us.forEach((u, i) => {
      this.dejaTodo(u);
      u.rival = undefined;
      u.via = undefined;
      if ("id" in fin) return void (u.orden = { tipo: "atacar", a: fin.id });
      // A sunflower's spiral: everyone has their place, without a grid.
      const g = i * 2.39996;
      const grupo = { x: fin.x, z: fin.z };
      let q: Punto = grupo;
      // Nearer in where a wall cuts the spiral: from the middle, everyone reaches their place.
      for (let r = 2.6 * Math.sqrt(i); r > 0.5; r /= 2) {
        q = this.fueraDe(this.dentro(fin.x + Math.cos(g) * r, fin.z + Math.sin(g) * r));
        if (vuela(u) || this.terreno.recto(fin.x, fin.z, q.x, q.z)) break;
        q = grupo;
      }
      // The catastrophe, as far that way as its base goes.
      if (u.forma) q = this.alBorde(b, q.x, q.z);
      u.orden = { tipo: "ir", x: q.x, z: q.z, grupo: u.forma ? q : grupo };
      u.firme = true;
    });
  }

  /** The catastrophe's spell: from giant to storm, or back (domain/catastrofe.ts). False when it cannot yet. */
  cambiarForma(b: BandoGuerra, id: number): boolean {
    const u = this.porId.get(id)?.u;
    if (!u || u.bando !== b.id || u.descansa > 0 || u.cansada || !cambiaForma(u)) return false;
    this.cansa(u, CANSA.hechizo);
    u.via = undefined;
    // A giant again over a mountain: down at its foot.
    if (!vuela(u)) Object.assign(u, this.terreno.pisable(u.x, u.z));
    return true;
  }

  /**
   * The shape that would take most energy from the rivals it sees round it. The giant counts whom its fist would fall on: the
   * nearest it could get to on foot from where it stands (or would come down), and those beside them.
   */
  formaQueConviene(u: UnidadGuerra): Forma {
    const r = FORMA.catastrofe.radioM;
    const ve = (o: Punto) => this.niebla.ve(u.bando, o.x, o.z);
    const todos = [
      ...this.cerca(u.x, u.z, r, (o) => !this.aliados(o.bando, u.bando) && ve(o)).map((o) => ({ x: o.x, z: o.z, r: 0 })),
      ...this.edificios.filter((e) => !this.aliados(e.bando, u.bando) && this.enPie(e) && ve(e)).map((e) => ({ x: e.x, z: e.z, r: radioDe(e.tipo) })),
    ].filter((o) => Math.hypot(o.x - u.x, o.z - u.z) - o.r <= r);
    const pie = this.terreno.pisable(u.x, u.z);
    const lejos = (o: (typeof todos)[number]) => Math.hypot(o.x - pie.x, o.z - pie.z) - o.r;
    const [t] = todos.filter((o) => llegaDesdeBase("gigante", this.bandos[u.bando]!, o.x, o.z, o.r) && this.terreno.recto(pie.x, pie.z, o.x, o.z, true)).sort((a, b) => lejos(a) - lejos(b));
    return formaMejor(t ? todos.filter((o) => Math.hypot(o.x - t.x, o.z - t.z) - o.r <= FORMA.gigante.radioM).length : 0, todos.length);
  }

  /**
   * Whether that one of the side may cast that spell of its own now, there (`en`: for those thrown at a place): awake,
   * not silenced, the spell and its caster ready, its price in hand, and the place within its reach.
   */
  puedeLanzar(b: BandoGuerra, id: number, cual: string, en?: Punto): Permiso<MotivoHechizo> {
    const u = this.porId.get(id)?.u;
    const h = hechizo(cual);
    if (!u || !h || u.bando !== b.id || h.donde === "pasivo" || !u.hechizos.includes(cual) || b.fuera) return no("no");
    if (!enCampo(u) || cambiando(u)) return no("descansa");
    if (u.cansada) return no("cansada");
    if (callada(u, this.tiempo)) return no("calla");
    if (this.tiempo < u.conjura || this.tiempo < (u.listos[cual] ?? 0)) return no("enfria");
    const k = falta(b.recursos, h.coste);
    if (k) return no(k);
    if (h.donde === "lugar" && (!en || Math.hypot(en.x - u.x, en.z - u.z) > h.alcanceM! + 1e-6)) return no("lejos");
    return SI;
  }

  /** Casts it: paid, and felt at once where it lands (or round its caster); one that stays is felt again each turn of its own. */
  lanzar(b: BandoGuerra, id: number, cual: string, en?: Punto): Permiso<MotivoHechizo> {
    const p = this.puedeLanzar(b, id, cual, en);
    if (!p.ok) return p;
    const u = this.porId.get(id)!.u!;
    const h = hechizo(cual)!;
    this.paga(b, h.coste);
    u.listos[cual] = this.tiempo + h.enfriaS;
    u.conjura = this.tiempo + CONJURO.entreS;
    const { x, z } = h.donde === "lugar" ? en! : u;
    if (h.donde === "lugar") u.yaw = Math.atan2(x - u.x, z - u.z);
    const fuerza = this.fuerzaDe(u, b);
    this.sucesos.push({ tipo: "conjuro", bando: b.id, hechizo: cual, de: [u.x, u.z], a: [x, z] });
    // (A master changing looks: nothing else of it changes, and it does not tire.)
    if (h.efecto.transforma) u.animal = !u.animal;
    else this.cansa(u, CANSA.hechizo);
    // On itself: what it gets back, and its fury (after this spell's own blow is weighed).
    const lleno = this.lleno(u);
    if (h.efecto.recobra) u.energia = Math.min(lleno, u.energia + lleno * h.efecto.recobra);
    if (h.efecto.furia) u.furia = { hasta: this.tiempo + h.efecto.furia.s, fuerza: h.efecto.furia.fuerza };
    if (h.duraS) this.zonas.push({ hechizo: cual, bando: b.id, quien: u.id, x, z, fuerza, desde: this.tiempo, hasta: this.tiempo + h.duraS, proximo: this.tiempo + (h.cadaS ?? h.duraS) });
    this.surte(b.id, h, fuerza, x, z, u.id, u);
    return SI;
  }

  /** The strongest blow of that unit now: what its spells are measured in. */
  private fuerzaDe(u: UnidadGuerra, b: BandoGuerra): number {
    const bando = this.comoBandoRapido(b);
    return Math.max(ataque(bando, u, "cuerpo").fuerza, ataque(bando, u, "invocacion").fuerza) * furiaDe(u, this.tiempo);
  }

  /**
   * A spell is felt there: by the rivals within its reach (people, and buildings if it spends), and by its side's own
   * (what it gives back, its shelter). `quien`: whose it is. `de`: its caster, who is among its own even when the spell reaches nobody else.
   */
  private surte(bando: number, h: HechizoGuerra, fuerza: number, x: number, z: number, quien: number, de?: UnidadGuerra): void {
    const ef = h.efecto;
    if (ef.cura || ef.abriga || ef.anima) {
      const suyos = h.radioM ? this.cerca(x, z, h.radioM, (o) => this.aliados(o.bando, bando)) : [];
      if (de && !suyos.includes(de)) suyos.push(de);
      for (const o of suyos) {
        const lleno = this.lleno(o);
        if (ef.cura) o.energia = Math.max(o.energia, Math.min(lleno, o.energia + lleno * ef.cura));
        abriga(o, ef, this.tiempo);
        anima(o, ef, this.tiempo);
      }
    }
    if (!h.radioM || !(ef.fuerza || ef.frena || ef.calla)) return;
    for (const o of this.cerca(x, z, h.radioM, (o) => !this.aliados(o.bando, bando))) {
      embruja(o, ef, this.tiempo);
      if (ef.fuerza) this.siente(o, fuerza * ef.fuerza, true, true, quien);
    }
    // And any titan there is within it.
    if (ef.fuerza) for (const { a } of this.titanes?.todos ?? []) if (!a.fuera && Math.hypot(a.x - x, a.z - z) - TITAN.cuerpoM <= h.radioM) de ? this.reta(this.bandos[bando]!, de, a, fuerza * ef.fuerza) : this.titanes!.siente(a, quien, fuerza * ef.fuerza);
    if (ef.fuerza && bando >= 0) for (const a of this.titanes?.packs.todos ?? []) if (Math.hypot(a.x - x, a.z - z) <= h.radioM) {
      if (ef.frena || ef.calla) embruja(a.duelo!, ef, this.tiempo);
      this.vencidos(this.bandos[bando]!, a, this.duelos.siente(a, quien, fuerza * ef.fuerza));
    }
    if (ef.fuerza) this.estalla(bando, { x, z, radioM: h.radioM, fuerza: fuerza * ef.fuerza, de: quien }, undefined, 1, false);
  }

  /**
   * Who casts by itself: the rival's people, and on every side everyone but the hero and the Wendigos (the master sorcerers are
   * too many to tell one by one). A player's final bosses and its hero wait for the word (the panel).
   */
  private solo(u: UnidadGuerra, b: BandoGuerra): boolean {
    return b.ia || !esHeroe(u);
  }

  /** By itself, at its turn: the first of its spells that is ready and has something to do now. */
  private conjuraSolo(u: UnidadGuerra, b: BandoGuerra, t: Blanco | undefined): void {
    const cada = Math.round(CONJURO.piensaS / PARTIDA.pasoS);
    if (!u.hechizos.length || u.cansada || this.pasos % cada !== u.id % cada || !this.solo(u, b)) return;
    for (const id of u.hechizos) {
      const h = hechizo(id)!;
      if (h.donde === "pasivo") continue;
      const ef = h.efecto;
      // (Only for its looks: at its side's word.)
      if (ef.transforma) continue;
      let en: Punto | undefined;
      if (h.donde === "lugar") {
        // At whom it is fighting: a rival, or the wall of a building if the spell wears it.
        const o = t?.u ?? (ef.fuerza ? (t?.e ?? (t?.a && this.asalta(t.a) ? t.a : undefined)) : undefined);
        if (!o) continue;
        const lejos = Math.hypot(o.x - u.x, o.z - u.z);
        const k = t?.e && lejos > 0 ? Math.max(0, lejos - radioDe(t.e.tipo)) / lejos : 1;
        en = { x: u.x + (o.x - u.x) * k, z: u.z + (o.z - u.z) * k };
        if (h.duraS && this.zonas.some((q) => q.hechizo === id && q.bando === b.id && Math.hypot(q.x - en!.x, q.z - en!.z) < h.radioM)) continue;
      } else if (ef.cura) {
        const bajo = (o: UnidadGuerra) => o.energia < this.lleno(o) * CONJURO.curaBajo;
        if (!bajo(u) && !this.cerca(u.x, u.z, h.radioM, (o) => this.aliados(o.bando, b.id)).some(bajo)) continue;
      } else if (ef.fuerza || ef.frena || ef.calla) {
        const alguien = this.cerca(u.x, u.z, h.radioM, (o) => !this.aliados(o.bando, b.id)).length > 0;
        const algo = !!ef.fuerza && this.edificios.some((e) => !this.aliados(e.bando, b.id) && this.enPie(e) && Math.hypot(e.x - u.x, e.z - u.z) - radioDe(e.tipo) <= h.radioM);
        const titan = !!ef.fuerza && !!this.asaltante(b.id, u.x, u.z, h.radioM);
        if (!alguien && !algo && !titan) continue;
      } else if (!t || (t.a && !this.asalta(t.a)) || (ef.recobra && u.energia >= this.lleno(u) * CONJURO.curaBajo)) continue;
      if (this.lanzar(b, u.id, id, en).ok) return;
    }
  }

  /**
   * Calls these people back to their base: they walk to its main building and wait there, whole and ready for the next
   * order. On the side the camera looks from (+z), where the building does not hide them.
   */
  aCasa(b: BandoGuerra, ids: readonly number[]): void {
    this.mandar(b, ids, { x: b.x, z: b.z + RADIO.principal + 7 });
  }

  /** Thanks someone and lets them leave the army for good: their place in the population is free for another. Not `aCasa`. */
  despide(b: BandoGuerra, id: number): void {
    const u = this.porId.get(id)?.u;
    if (!u || u.bando !== b.id || u.heroe) return;
    this.dejaTodo(u);
    this.porId.delete(id);
    this.unidades.splice(this.unidades.indexOf(u), 1);
    this.porBando = [];
  }

  /** The rebuilding missions each side is left with (ejercito.ts `reconstruccion`). */
  porReconstruir(b: BandoGuerra): ReturnType<typeof reconstruccion> {
    return reconstruccion(b.absorbidos);
  }

  // ── The clock ──────────────────────────────────────────────────────────────────────────────────────────────────────
  /** Advances `dt` seconds in fixed steps (a slow frame gives the same match). */
  avanza(dt: number): void {
    this.resto += dt;
    while (this.resto >= PARTIDA.pasoS - 1e-9 && this.ganador === undefined) {
      this.resto -= PARTIDA.pasoS;
      this.paso(PARTIDA.pasoS);
    }
  }

  private paso(dt: number): void {
    this.tiempo += dt;
    this.celdas = new Map();
    for (const u of this.unidades) if (enCampo(u)) {
      const k = this.celda(u.x, u.z);
      const c = this.celdas.get(k);
      if (c) c.push(u);
      else this.celdas.set(k, [u]);
    }
    this.muros = new Map();
    for (const e of this.edificios) {
      const r = radioDe(e.tipo) + AIRE.muro + 4;
      for (let x = Math.floor((e.x - r) / 24); x <= Math.floor((e.x + r) / 24); x++) for (let z = Math.floor((e.z - r) / 24); z <= Math.floor((e.z + r) / 24); z++) {
        const k = x * 4096 + z;
        const c = this.muros.get(k);
        if (c) c.push(e);
        else this.muros.set(k, [e]);
      }
    }
    this.nieblas = this.unidades.filter((u) => u.forma === "catastrofe" && enCampo(u) && !cambiando(u) && extravioDe(this.bandos[u.bando]!.santuario));
    this.pasos++;
    // Each group looks at its own turn, all its sides at once: they share their sight.
    for (const b of this.bandos) if (b.grupo === b.id && (this.pasos + b.id) % VISION.cadaPasos === 0) this.mira(b);
    for (const b of this.bandos) if (!b.fuera) {
      this.economia(b, dt);
      if ((this.pasos + b.id) % Math.round(HORARIO.miraS / PARTIDA.pasoS) === 0) this.horario(b);
    }
    this.fauna.avanza(dt);
    this.neutrales.avanza(this.tiempo, dt);
    this.duelos.avanza(dt);
    this.titanes?.avanza(dt);
    this.rodeanAnimales();
    this.pasoNevaeh(dt);
    for (const e of [...this.edificios]) if (this.enPie(e)) this.pasoEdificio(e, dt);
    for (const u of [...this.unidades]) if (this.porId.has(u.id)) this.pasoUnidad(u, dt);
    this.pasoZonas();
  }

  // ── Nevaeh's side ──────────────────────────────────────────────────────────────────────────────────────────────────
  /** What the titans see of the match, and what they do to it. */
  private anfitrionTitanes(): ConstructorParameters<typeof Titanes>[4] {
    const p = this;
    return {
      get tiempo() { return p.tiempo; },
      casa: (lado) => (p.bandos[lado]!.fuera ? undefined : p.bandos[lado]),
      persona: (lado, x, z, r) => {
        const lejos = (u: UnidadGuerra) => (u.x - x) ** 2 + (u.z - z) ** 2;
        return p.cerca(x, z, r, (u) => u.bando === lado).sort((a, b) => lejos(a) - lejos(b))[0];
      },
      edificio: (lado, x, z) => {
        const lejos = (e: EdificioGuerra) => Math.hypot(e.x - x, e.z - z) - radioDe(e.tipo);
        const [e] = p.edificios.filter((o) => o.bando === lado && Math.hypot(o.x - p.bandos[lado]!.x, o.z - p.bandos[lado]!.z) < PARTIDA.casaM + 20).sort((a, b) => lejos(a) - lejos(b));
        return e && { id: e.id, x: e.x, z: e.z, radioM: radioDe(e.tipo) };
      },
      golpea: (de, lado, x, z, edificio) => {
        const radio = radioNatal(de, "impacto");
        p.sucesos.push({ tipo: "hechizo", bando: -1, modo: "cuerpo", de: [de.x, de.z], a: [x, z], grande: true, radio });
        // (Freed, its blow is worth more.)
        const poder = vecesTitan(de.nivel) * (de.duelo ? furiaDe(de.duelo, p.tiempo) : 1);
        const quien = edificio === undefined ? p.masCerca(x, z, 2, -1, (u) => u.bando === lado) : undefined;
        for (const u of p.cerca(x, z, radio, (o) => o.bando === lado)) p.siente(u, TITAN.fuerza * poder * (u === quien ? 1 : TITAN.salpica), false);
        const e = edificio === undefined ? undefined : p.porId.get(edificio)?.e;
        if (e) p.gasta(e, TITAN.contraEdificio * poder, false);
        // And every other building of the sanctuary round there, as anyone's blow that reaches round.
        for (const o of [...p.edificios]) if (o !== e && o.bando === lado && p.enPie(o) && p.porId.has(o.id) && Math.hypot(o.x - x, o.z - z) - radioDe(o.tipo) <= radio) p.gasta(o, TITAN.contraEdificio * poder * TITAN.salpicaEdificio, false);
      },
      responde: (id, fuerza, de) => p.responde(id, fuerza, de),
      muerde: (de, edificio, fuerza) => {
        const e = p.porId.get(edificio)?.e;
        if (!e) return;
        const radio = radioNatal(de, "impacto");
        const [x, z] = [de.x + Math.sin(de.yaw) * de.campoM * 0.6, de.z + Math.cos(de.yaw) * de.campoM * 0.6];
        p.sucesos.push({ tipo: "hechizo", bando: -1, modo: "cuerpo", de: [de.x, de.z], a: [x, z], grande: radio > 0, ...(radio ? { radio } : {}) });
        p.gasta(e, fuerza, false);
        // And, if its blows reach round, the other buildings and the people near there.
        if (!radio) return;
        for (const o of [...p.edificios]) if (o !== e && o.bando === e.bando && p.enPie(o) && p.porId.has(o.id) && Math.hypot(o.x - x, o.z - z) - radioDe(o.tipo) <= radio) p.gasta(o, fuerza * COMBATE.salpica, false);
        for (const u of p.cerca(x, z, radio, (o) => o.bando === e.bando)) p.sienteAnimal(u, (fuerza / PACK.contraEdificio) * COMBATE.salpica, de);
      },
      pack: (lado, x, z, cuantos) => p.sucesos.push({ tipo: "pack", bando: lado, x, z, cuantos }),
      titan: (de, lado, fase) => {
        p.sucesos.push({ tipo: "titan", bando: lado, x: de.x, z: de.z, especie: de.especie, fase });
        if (fase === "vencido") p.aprenden([...de.manada.rivales], de);
      },
      libera: (de, lado) => p.seLibera(de, lado),
    };
  }

  /** Nevaeh's who are upon a side now: its titan, and those who come with it. */
  asaltan(lado: number): readonly Animal[] {
    const { titanes } = this;
    if (!titanes) return [];
    const titan = titanes.de(lado);
    return titan ? [titan, ...titanes.packs.de(lado)] : titanes.packs.de(lado);
  }

  /** Whether it is one of those who come for a sanctuary, and not one in its habitat. */
  private asalta(a: Animal): boolean {
    return a.grande === "titan" || a.ataca !== undefined;
  }

  /** The nearest of them within that of a point, by its skin. */
  private asaltante(lado: number, x: number, z: number, r: number, vale: (a: Animal) => boolean = () => true): Animal | undefined {
    const lejos = (a: Animal) => Math.hypot(a.x - x, a.z - z) - cuerpoDe({ a });
    return this.asaltan(lado).filter((a) => lejos(a) < r && vale(a)).sort((a, b) => lejos(a) - lejos(b))[0];
  }

  /** A blow of someone's that reaches round falls too on those of Nevaeh's who are upon its side, and on the others of the group it is in a duel with. */
  private alPack(b: BandoGuerra, u: UnidadGuerra, g: Golpe, salvo?: Animal, k: number = COMBATE.salpica): void {
    if (!g.radioM) return;
    const todos = new Set([...this.asaltan(b.id), ...(this.titanes?.packs.todos ?? []), ...(salvo?.manada.grupo ?? [])]);
    for (const a of todos) if (a !== salvo && Math.hypot(a.x - g.x, a.z - g.z) - (a.grande === "titan" ? TITAN.cuerpoM : 0) <= g.radioM) this.reta(b, u, a, g.fuerza * k);
  }

  /** The nearest of a group that lies resting and nobody has fed or is on the way to. */
  private porAlimentar(u: UnidadGuerra, de: Animal): Animal | undefined {
    const van = new Set(this.unidades.flatMap((o) => (o !== u && o.orden.tipo === "alimentar" ? [o.orden.a] : [])));
    const lejos = (a: Animal) => Math.hypot(a.x - u.x, a.z - u.z);
    return de.manada.grupo.filter((a) => a.duelo?.descansa && a.ataca === de.ataca && !a.duelo.comio && !van.has(a.id) && this.bandos[u.bando]!.recursos.alimentos >= comidaDe(energiaLlena(a))).sort((x, y) => lejos(x) - lejos(y))[0];
  }

  /** The duel over, to feed those who gave up (`ALIMENTA`), one after another; none left, or nothing to give them, it stays there. */
  private daDeComer(u: UnidadGuerra, de: Animal): void {
    const a = u.forma || de.grande === "titan" ? undefined : this.porAlimentar(u, de);
    u.via = undefined;
    u.orden = a ? { tipo: "alimentar", a: a.id } : { tipo: "quieto" };
  }

  private alimenta(u: UnidadGuerra, o: Extract<Orden, { tipo: "alimentar" }>, dt: number): void {
    const a = this.porId.get(o.a)?.a;
    if (!a?.duelo?.descansa || a.duelo.comio) return a ? this.daDeComer(u, a) : void (u.orden = { tipo: "quieto" });
    // As near as one gets: one of the water is fed from its shore.
    const q = vuela(u) ? a : this.terreno.pisable(a.x, a.z);
    if (Math.hypot(q.x - u.x, q.z - u.z) > ALIMENTA.cercaM) return (o.desde = undefined), this.anda(u, q.x, q.z, dt);
    u.yaw = Math.atan2(a.x - u.x, a.z - u.z);
    o.desde ??= this.tiempo;
    if (this.tiempo - o.desde < ALIMENTA.s) return;
    const b = this.bandos[u.bando]!;
    const alimentos = comidaDe(energiaLlena(a));
    if (b.recursos.alimentos >= alimentos && this.duelos.come(a)) {
      this.paga(b, { alimentos });
      this.sucesos.push({ tipo: "alimentado", bando: b.id, x: a.x, z: a.z, especie: a.especie });
    }
    this.daDeComer(u, a);
  }

  /** Nevaeh, who is found by whoever sees her and, her time up, goes elsewhere: whoever was learning from her, or on the way, gets back what they paid. */
  private pasoNevaeh(dt: number): void {
    const { nevaeh: n } = this;
    for (const b of this.bandos) if (!n.vista.has(b.id) && !b.fuera && this.niebla.ve(b.id, n.x, n.z)) {
      n.vista.add(b.id);
      this.sucesos.push({ tipo: "nevaeh", bando: b.id, x: n.x, z: n.z, esta: true });
    }
    if (!n.avanza(dt)) return;
    for (const b of this.bandos) if (n.vista.has(b.id) && this.niebla.ve(b.id, n.x, n.z)) this.sucesos.push({ tipo: "nevaeh", bando: b.id, x: n.x, z: n.z, esta: false });
    for (const u of this.unidades) {
      const h = vivencia(u)!;
      const b = this.bandos[u.bando]!;
      if (h.dentro?.edificio === n.id) this.devuelve(b, h.dentro), this.sale(u);
      if (u.orden.tipo === "formarse" && u.orden.edificio === n.id) this.devuelve(b, u.orden), (u.orden = { tipo: "quieto" });
      for (const c of h.cola) if (c.edificio === n.id) this.devuelve(b, c);
      h.cola = h.cola.filter((c) => c.edificio !== n.id);
    }
    n.salta();
  }

  /** What stays on the field is felt again at its turn, and goes when its time is up (or its side is out). */
  private pasoZonas(): void {
    for (const z of this.zonas) {
      // Its turns are the one of its cast and one every `cadaS` while it stays: none on its last instant.
      if (this.tiempo + 1e-9 < z.proximo || z.proximo + 1e-9 >= z.hasta || this.bandos[z.bando]?.fuera) continue;
      const h = hechizo(z.hechizo)!;
      z.proximo += h.cadaS ?? h.duraS ?? 1;
      if (z.de) {
        this.duelos.ampara(z.de, h, z.x, z.z, true);
        this.alcanza(z.de, h, z.fuerza, z.x, z.z);
      } else this.surte(z.bando, h, z.fuerza, z.x, z.z, z.quien!);
    }
    const quedan = this.zonas.filter((z) => this.tiempo + 1e-9 < z.hasta && !this.bandos[z.bando]?.fuera);
    if (quedan.length < this.zonas.length) this.zonas.splice(0, this.zonas.length, ...quedan);
  }

  /** The side's group looks round through its people and its buildings. */
  private mira(b: BandoGuerra): void {
    const ojos: Ojo[] = [];
    for (const u of this.unidades) if (this.aliados(u.bando, b.id) && u.descansa === 0) ojos.push({ x: u.x, z: u.z, r: vuela(u) ? VISION.guardianM : VISION.unidadM * vistaPropia(u), vuela: vuela(u) });
    for (const e of this.edificios) if (this.aliados(e.bando, b.id) && this.enPie(e)) ojos.push({ x: e.x, z: e.z, r: e.tipo === "principal" || esNuevoMaestro(e) ? VISION.principalM : VISION.edificioM, vuela: false });
    this.niebla.mira(b.id, ojos, this.edificios.filter((e) => !this.aliados(e.bando, b.id)), [...this.unidades.filter((u) => !this.aliados(u.bando, b.id) && u.descansa === 0 && vuela(u)), ...(this.titanes?.todos ?? []).flatMap((t) => (t.a.fuera ? [] : [t.a]))]);
  }

  /** A building as this side knows it: as it is (its group's, or in sight), else as it remembers it. */
  sabe(b: BandoGuerra, id: number): EdificioGuerra | Recuerdo | undefined {
    const e = this.porId.get(id)?.e;
    return e && (this.aliados(e.bando, b.id) || this.niebla.ve(b.id, e.x, e.z)) ? e : this.niebla.recuerdos[b.id]!.get(id);
  }

  private economia(b: BandoGuerra, dt: number): void {
    const g = this.gana(b);
    for (const k of GASTABLES) if (k !== "alimentos") b.recursos[k] += (g[k] * dt) / 60;
    this.pasoDinero(b, dt);
    this.pasoComida(b, (g.alimentos * dt) / 60, (this.fresas(b, g.alimentos) * dt) / 60, dt);
    if (b.trampas.recursos) {
      for (const k of GASTABLES) b.recursos[k] = Math.max(b.recursos[k], PARTIDA.trampas.recursos);
      b.dinero = Math.max(b.dinero, PARTIDA.trampas.recursos);
      // And all there is to know, to try any unit at once.
      if (b.recursos.conocimiento < PARTIDA.trampas.recursos) this.aprende(b, PARTIDA.trampas.recursos - b.recursos.conocimiento);
    }
    dt *= this.prisa(b);
    if (b.mejora && (b.mejora.falta -= dt) <= 0) {
      b.grado = (b.grado + 1) as Grado;
      b.mejora = undefined;
      this.sucesos.push({ tipo: "mejora", bando: b.id, n: b.grado });
    }
    // Each building trains its first one in line (the new main one, of its two lines: `colaDe`), while it stands.
    const vistos = new Set<string>();
    for (const c of [...b.colas]) {
      const ed = this.casa(b, c.nivel, c.profesion, c.jefe)!;
      const cola = this.colaDe(b, c.nivel, c.profesion, c.jefe)!;
      if (vistos.has(cola)) continue;
      vistos.add(cola);
      // (and attended: nobody inside to receive them, they wait)
      if (!this.atendida(b, ed)) continue;
      if ((c.falta -= dt) > 0) continue;
      b.colas.splice(b.colas.indexOf(c), 1);
      const u = this.nace(b, c.nivel, c.profesion, this.siguiente, c.jefe);
      if (esResidente(u)) this.bautiza(u);
      this.sucesos.push({ tipo: "llega", bando: b.id, x: u.x, z: u.z, nivel: claseDe(u), ...(u.jefe === undefined ? {} : { jefe: u.jefe }) });
    }
  }

  /** Of the food it makes, what comes from the strawberries of a Solar Commander. */
  private fresas(b: BandoGuerra, total: number): number {
    const suyo = rindeColosal(b.tierra)?.alimentos ?? 0;
    const campos = this.edificios.some((e) => e.bando === b.id && e.tipo === "campos" && e.obra >= 1 && this.trabajo(e).rinde > 0);
    if (!suyo || !total) return 0;
    if (!campos) return total;
    const c = this.comoBando(b);
    const sin = ingreso({ ...c, solar: { ...c.solar!, alimentos: 0 } }, this.traen(b).agua).alimentos * PARTIDA.ritmo;
    return Math.max(0, total - sin);
  }

  /** How many times faster the side's works go (its trick). */
  private prisa(b: BandoGuerra): number {
    return b.trampas.prisa ? PARTIDA.trampas.prisa : 1;
  }

  /** The side gathers that much more conocimiento (it is never spent), and hears of each mark it reaches. */
  private aprende(b: BandoGuerra, mas: number): void {
    const sabia = b.recursos.conocimiento;
    b.recursos.conocimiento += mas;
    MARCAS.forEach((m, marca) => {
      if (sabia < m.saber && b.recursos.conocimiento >= m.saber) this.sucesos.push({ tipo: "desbloquea", bando: b.id, marca });
    });
  }

  /** Those at work on a building now: sent to it, beside it (or bringing it a load) and with breath left. */
  private obrando(e: EdificioGuerra): readonly UnidadGuerra[] {
    return this.obreros(e).filter((u) => enCampo(u) && !u.cansada && !callada(u, this.tiempo) && (u.acarreo ? u.tanda !== -1 && u.rival === undefined : Math.hypot(u.x - e.x, u.z - e.z) <= radioDe(e.tipo) + PARTIDA.ayudaM));
  }

  /** The hands at work on a building (`manosDe`), up to `PARTIDA.manos`. */
  manos(e: EdificioGuerra): number {
    return Math.min(PARTIDA.manos, this.obrando(e).reduce((n, u) => n + manosDe(u), 0) + (e.cuadrilla === undefined ? 0 : ECONOMIA.cuadrilla));
  }

  /** What someone does tires them: that share of their whole energy, never down to giving up (`CANSA`). */
  cansa(u: UnidadGuerra, parte: number): void {
    u.faena = this.tiempo;
    if (this.bandos[u.bando]!.trampas.invencible) return;
    const lleno = this.lleno(u);
    const suelo = lleno * CANSA.suelo;
    if (u.energia > suelo) u.energia = Math.max(suelo, u.energia - lleno * parte);
    if (u.energia <= suelo) u.cansada = true;
  }

  /** Whether a building is being mended now: "no" whole, in works or still under spells; "falta" when its side cannot pay the next bit; "manos" when nobody is at it. */
  repara(e: EdificioGuerra): "si" | "no" | "falta" | "manos" {
    if (e.obra < 1 || e.solidez >= solidezDe(e) || e.calma <= PARTIDA.calmaS) return "no";
    const b = this.bandos[e.bando]!;
    return GASTABLES.some((k) => b.recursos[k] <= 0 && (edificio(e.tipo)!.coste[k] ?? 0) > 0) ? "falta" : this.obrando(e).length ? "si" : "manos";
  }

  private pasoEdificio(e: EdificioGuerra, dt: number): void {
    const b = this.bandos[e.bando]!;
    const total = solidezDe(e);
    const obra = dt * this.prisa(b);
    // Nobody at it, no pace; and whoever is at it tires.
    if (e.obra < 1) this.cuadrilla(e, b);
    const manos = this.pideManos(e) ? this.manos(e) : 0;
    const prisa = manos ? ((1 + manos) / 2) * this.factor(b, "obra") : 0;
    if (e.obra < 1) {
      // (Waiting, it takes nobody from where they were told to go since.)
      if (e.espera && this.pasos % 5 === e.id % 5) this.llama(b, e.id, true);
      if (!manos) return;
      for (const u of this.obrando(e)) this.cansa(u, CANSA.obraS * dt);
      const sube = ((PARTIDA.obraSolidezS * obra) / total) * prisa;
      e.obra = Math.min(1, e.obra + sube);
      e.solidez = Math.min(total, e.solidez + sube * total);
      if (e.obra >= 1) e.cuadrilla = undefined;
      if (e.obra >= 1) this.sucesos.push({ tipo: "hecho", bando: e.bando, x: e.x, z: e.z, edificio: e.tipo });
      return;
    }
    e.calma += dt;
    // Worn and left in peace, those at it mend it, its side paying as it goes; short of that, it waits.
    if (this.repara(e) === "si") {
      // (The harder it is, the more there is to mend: the same share of it a second.)
      const quiere = Math.min(total - e.solidez, PARTIDA.reparaS * aguanta(e.dureza) * obra * prisa);
      // No more than it can pay for now.
      const pide = reparacion(e.tipo, quiere / total);
      const sube = quiere * Math.min(1, ...GASTABLES.map((k) => (pide[k] ? Math.max(0, b.recursos[k]) / pide[k]! : 1)));
      this.paga(b, reparacion(e.tipo, sube / total));
      e.solidez += sube;
      // What could not be paid was not done, and tires nobody.
      if (quiere > 0) for (const u of this.obrando(e)) this.cansa(u, (CANSA.reparaS * dt * sube) / quiere);
    }
    // (Nobody inside, nobody researches: it waits where it was.)
    if (e.investiga && this.atiende(e) && (e.investiga.falta -= obra) <= 0) {
      const { id } = e.investiga;
      e.investiga = undefined;
      b.investigadas.push(id);
      for (const k of [...this.factores.keys()]) if (k.startsWith(`${b.id}|`)) this.factores.delete(k);
      this.aprende(b, investigacion(id)!.efecto.conocimiento ?? 0);
      this.sucesos.push({ tipo: "investigada", bando: b.id, id });
      const sigue = e.enCola.shift();
      if (sigue) this.empieza(b, e, sigue);
    }
    if (e.amplia && (e.amplia.falta -= obra) <= 0) {
      e.amplia = undefined;
      e.paso++;
      this.sucesos.push({ tipo: "ampliado", bando: b.id, x: e.x, z: e.z, edificio: e.tipo });
      if (esNuevoMaestro(e)) this.fusiona(b, e);
      // What it had lost, it has still lost.
      e.solidez += solidezDe(e) - total;
    }
    if (e.endurece && (e.endurece.falta -= obra) <= 0) {
      e.endurece = undefined;
      const antes = solidezDe(e);
      e.dureza++;
      // What it had lost, it has still lost.
      e.solidez += solidezDe(e) - antes;
      this.sucesos.push({ tipo: "endurecido", bando: b.id, x: e.x, z: e.z, edificio: e.tipo });
    }
    const d = PARTIDA.defensas[esNuevoMaestro(e) ? "principal" : e.tipo];
    if (!d || this.tiempo < e.proximo) return;
    const alcance = radioDe(e.tipo) + d.alcanceM;
    const rival = this.masCerca(e.x, e.z, alcance, e.bando, (u) => vuela(u) || this.terreno.recto(e.x, e.z, u.x, u.z, true));
    const titan = rival ? undefined : this.asaltante(e.bando, e.x, e.z, alcance);
    if (titan) {
      e.proximo = this.tiempo + PARTIDA.golpeS;
      this.sucesos.push({ tipo: "hechizo", bando: e.bando, modo: "invocacion", de: [e.x, e.z], a: [titan.x, titan.z], grande: true });
      if (titan.grande === "titan") this.titanes!.siente(titan, undefined, d.fuerza);
      else this.vencidos(b, titan, this.duelos.siente(titan, undefined, d.fuerza));
    }
    if (!rival) return;
    e.proximo = this.tiempo + PARTIDA.golpeS;
    this.sucesos.push({ tipo: "hechizo", bando: e.bando, modo: "invocacion", de: [e.x, e.z], a: [rival.x, rival.z], grande: true });
    this.siente(rival, d.fuerza);
  }

  private pasoUnidad(u: UnidadGuerra, dt: number): void {
    const b = this.bandos[u.bando]!;
    if (puedeTrabajar(u)) this.pasaHoras(u, b, dt);
    // An order, a rest or a post inside comes before the working day.
    if (u.orden.tipo !== "quieto" || !enCampo(u)) {
      u.quehacer = undefined;
      u.ocio = 0;
      if (u.orden.tipo !== "ir" && u.orden.tipo !== "quieto") u.firme = false;
    }
    if (u.orden.tipo !== "obrar") u.acarreo = u.tanda = undefined;
    if (u.descansa > 0) {
      u.firme = false;
      u.descansa = Math.max(0, u.descansa - dt);
      if (u.descansa > 0) return;
      u.energia = this.lleno(u);
      u.cansada = false;
      this.sucesos.push({ tipo: "vuelve", bando: u.bando, x: u.x, z: u.z, nivel: u.nivel });
      return;
    }
    u.calma += dt;
    if (u.retan && u.calma > DUELO_FAUNA.olvidaS) u.retan = undefined;
    u.andando = false;
    const suya = vivencia(u);
    if (suya?.dentro) return this.seForma(u, suya, b, dt);
    if (u.trabaja !== undefined) return this.enSuPuesto(u, b, dt);
    pasaTiempo(u, dt);
    // While it changes shape it does nothing else.
    if (cambiando(u)) return;
    const lleno = this.lleno(u);
    if (u.calma > PARTIDA.calmaS && this.tiempo - (u.faena ?? -99) > PARTIDA.calmaS) u.energia = Math.min(lleno, u.energia + lleno * PARTIDA.recuperaS * this.factor(b, "recupera") * animo(b.despensa) * dt);
    this.liberacion(u);
    // (A medic tired of healing rests, or two of them would heal each other for ever.)
    if (u.energia < lleno && !(u.profesion === "medico" && u.calma > PARTIDA.calmaS)) {
      const s = this.ayuda(u, "medico");
      if (s) u.energia = Math.min(lleno, u.energia + curaCon(s, lleno) * dt);
    }
    if (u.cansada && u.energia >= lleno * CANSA.vuelve) u.cansada = false;
    this.practica(u, b, dt);
    this.rodea(u, b);
    this.pasivos(u, b);
    // Worn out, it takes on nobody until it gets its breath back; what it was told, it goes on with then.
    if (u.cansada) u.rival = undefined;
    if (this.aSalvo(u)) u.rival = undefined;
    const quien = u.cansada || this.aSalvo(u) ? undefined : this.elige(u);
    this.conjuraSolo(u, b, quien);
    if (quien) this.pelea(u, b, quien, dt);
    else if (u.orden.tipo === "ir") {
      const { x, z } = u.orden;
      const { grupo } = u.orden;
      // There; or with the others, its own place behind a corner.
      if (Math.hypot(x - u.x, z - u.z) < 1 || (!vuela(u) && Math.hypot(grupo.x - u.x, grupo.z - u.z) < 3 && !this.terreno.recto(u.x, u.z, x, z))) u.orden = { tipo: "quieto" };
      else this.anda(u, x, z, dt, grupo);
    } else if (u.orden.tipo === "formarse") this.vaAFormarse(u, u.orden, dt);
    else if (u.orden.tipo === "obrar") this.obra(u, u.orden, dt);
    else if (u.orden.tipo === "trabajar") this.vaATrabajar(u, u.orden, dt);
    else if (u.orden.tipo === "alimentar") this.alimenta(u, u.orden, dt);
    else if (u.orden.tipo === "ensenar") this.ensena(u, u.orden, dt);
    else if (suya?.cola.length) this.sigueFormandose(u, suya);
    else if (!u.cansada) this.suJornada(u, b, dt);
    this.aparta(u, quien);
    if (u.forma) Object.assign(u, enSuBase(b, u.x, u.z));
    // Trying to get out of a fog wears one out (last: it may give up here).
    const e = u.andando ? this.extravia(u) : undefined;
    if (e) this.siente(u, lleno * e.cansaS * dt, false, false);
  }

  /** On its way somewhere it takes on only who is on that way: told to leave, it leaves whoever is behind. */
  private alPaso(u: UnidadGuerra, x: number, z: number): boolean {
    const o = u.orden;
    if (o.tipo !== "ir") return true;
    if (vuela(u)) return Math.hypot(x - o.x, z - o.z) < Math.hypot(u.x - o.x, u.z - o.z);
    // Along the road, which may wind away from where it ends.
    return this.terreno.distancia(x, z, o.grupo) < this.terreno.distancia(u.x, u.z, o.grupo);
  }

  /** Whether it can go for someone there without a mountain or a wood between. */
  private alAlcance(u: UnidadGuerra, x: number, z: number, vuelaOtro = false): boolean {
    return vuela(u) || vuelaOtro || this.terreno.recto(u.x, u.z, x, z, true);
  }

  /** Where the catastrophe stops on its way there: in its base, and out of its buildings (further in, where one stands at the edge). */
  private alBorde(b: BandoGuerra, x: number, z: number): Punto {
    const q = enSuBase(b, x, z);
    const ocupado = (p: Punto) => this.edificios.some((e) => Math.hypot(e.x - p.x, e.z - p.z) < radioDe(e.tipo) + 2);
    for (let k = 1; k > 0; k -= 0.04) {
      const p = { x: b.x + (q.x - b.x) * k, z: b.z + (q.z - b.z) * k };
      if (!ocupado(p)) return p;
    }
    return q;
  }

  /** Whether the catastrophe's blow gets to that one from its base, which it does not leave; anyone else goes anywhere. */
  private enSuMano(u: UnidadGuerra, x: number, z: number, r = 0): boolean {
    return !u.forma || llegaDesdeBase(u.forma, this.bandos[u.bando]!, x, z, r);
  }

  /** Whom it takes on: the one it was told to, else the nearest rival in sight (people before buildings). */
  private elige(u: UnidadGuerra): Blanco | undefined {
    // On its way to train, or giving a training, it takes on nobody.
    if (u.orden.tipo === "formarse" || u.orden.tipo === "ensenar" || u.orden.tipo === "trabajar") return undefined;
    if (u.orden.tipo === "atacar") {
      const t = this.porId.get(u.orden.a);
      if (t?.a) return this.eligeAnimal(u, t.a);
      if (t && this.vale(t, u.bando)) {
        const { x, z } = t.u ?? t.e;
        const llega = this.enSuMano(u, x, z, t.e && radioDe(t.e.tipo));
        if (llega && (!t.u || this.niebla.ve(u.bando, x, z))) return t;
        // Lost in the dark: on to where it was last seen. Out of the catastrophe's base: it waits at the edge.
        const q = this.terreno.pisable(x, z);
        const fin = u.forma ? this.alBorde(this.bandos[u.bando]!, q.x, q.z) : q;
        u.orden = { tipo: "ir", ...fin, grupo: fin };
      } else {
        // Gone, but it does not know yet: on to where it stood.
        const r = this.niebla.recuerdos[u.bando]!.get(u.orden.a);
        const q = r && this.terreno.pisable(r.x, r.z);
        const fin = q && u.forma ? this.alBorde(this.bandos[u.bando]!, q.x, q.z) : q;
        u.orden = fin ? { tipo: "ir", ...fin, grupo: fin } : { tipo: "quieto" };
      }
    }
    // Looked for twice a second, each at their own turn.
    const ya = u.rival === undefined ? undefined : this.porId.get(u.rival);
    if (this.pasos % 5 !== u.id % 5) return ya && this.vale(ya, u.bando) ? ya : undefined;
    const vista = PARTIDA.vistaM * vistaPropia(u);
    const persona = this.masCerca(u.x, u.z, vista, u.bando, (o) => this.alPaso(u, o.x, o.z) && this.alAlcance(u, o.x, o.z, vuela(o)) && this.enSuMano(u, o.x, o.z));
    if (persona) return (u.rival = persona.id), { u: persona };
    // The titan that has come for its sanctuary, or one of those with it.
    const titan = this.asaltante(u.bando, u.x, u.z, vista, (a) => this.alPaso(u, a.x, a.z) && this.enSuMano(u, a.x, a.z, cuerpoDe({ a })));
    if (titan) return (u.rival = titan.id), { a: titan };
    let mejor: EdificioGuerra | undefined;
    let dm: number = vista;
    for (const e of this.edificios) {
      if (this.aliados(e.bando, u.bando) || !this.enPie(e) || !this.alPaso(u, e.x, e.z) || !this.enSuMano(u, e.x, e.z, radioDe(e.tipo))) continue;
      const d = Math.hypot(e.x - u.x, e.z - u.z) - radioDe(e.tipo);
      if (d < dm && this.alAlcance(u, e.x, e.z)) (dm = d), (mejor = e);
    }
    u.rival = mejor?.id;
    return mejor && { e: mejor };
  }

  /** The animal it was sent to, then the others of its group, while it sees them; then it stays there. */
  private eligeAnimal(u: UnidadGuerra, de: Animal): Blanco | undefined {
    // A rival at hand is no play: the duel is left for another time.
    if (this.pasos % 5 === u.id % 5 && this.masCerca(u.x, u.z, PARTIDA.vistaM, u.bando, (o) => this.alAlcance(u, o.x, o.z, vuela(o)))) {
      u.orden = { tipo: "quieto" };
      return undefined;
    }
    const a = this.duelos.siguiente(de);
    if (a && this.niebla.ve(u.bando, a.x, a.z)) {
      if (!this.enSuMano(u, a.x, a.z)) return void (u.orden = { tipo: "quieto" });
      if (a !== de) u.orden = { tipo: "atacar", a: a.id };
      // In a wood or behind a wall, where nobody can go: from as near as one gets, it is let be.
      const q = this.terreno.pisable(a.x, a.z);
      if (Math.hypot(q.x - u.x, q.z - u.z) > 2 || this.alAlcance(u, a.x, a.z, enAire({ a }))) return { a };
    }
    // None of them left standing: now they are fed. Out of reach or out of sight, it stays there.
    // (Not with others still upon them: on to whoever is nearest.)
    if (!a && (de.ataca === undefined || !this.asaltan(u.bando).length)) this.daDeComer(u, de);
    else u.orden = { tipo: "quieto" };
    return undefined;
  }

  private vale(t: Blanco, bando: number): boolean {
    if (t.a) return this.duelos.puede(t.a);
    return t.u ? !this.aliados(t.u.bando, bando) && enCampo(t.u) : !this.aliados(t.e.bando, bando) && this.enPie(t.e);
  }

  private pelea(u: UnidadGuerra, b: BandoGuerra, t: Blanco, dt: number): void {
    if (u.forma) return this.peleaCatastrofe(u, b, t, dt);
    const { x, z } = t.u ?? t.e ?? t.a;
    const d = Math.max(0, Math.hypot(x - u.x, z - u.z) - cuerpoDe(t));
    const bando = this.comoBandoRapido(b);
    const cuerpo = ataque(bando, u, "cuerpo");
    const inv = ataque(bando, u, "invocacion");
    // Those of the body go up close, throwing what they can on the way; the others keep their distance.
    const cerca = inclinacion(u).cuerpo >= 0.5;
    const quiere = (cerca ? cuerpo.alcanceM : inv.alcanceM) * 0.9;
    if (d > quiere || !this.alAlcance(u, x, z, enAire(t))) {
      const q = t.a && !vuela(u) ? this.terreno.pisable(x, z) : { x, z };
      this.anda(u, q.x, q.z, dt);
    }
    else u.yaw = Math.atan2(x - u.x, z - u.z);
    if (this.tiempo < u.proximo || callada(u, this.tiempo) || d > inv.alcanceM || !this.alAlcance(u, x, z, enAire(t))) return;
    const modo = d <= cuerpo.alcanceM && cuerpo.fuerza >= inv.fuerza ? "cuerpo" : "invocacion";
    const g = this.golpe(u, modo === "cuerpo" ? cuerpo.fuerza : inv.fuerza, x, z);
    u.proximo = this.tiempo + PARTIDA.golpeS;
    this.cansa(u, CANSA.golpe);
    this.sucesos.push({ tipo: "hechizo", bando: u.bando, modo, de: [u.x, u.z], a: [x, z], grande: u.nivel >= 3, ...(g.radioM ? { radio: g.radioM } : {}) });
    if (t.a) this.reta(b, u, t.a, g.fuerza);
    this.alPack(b, u, g, t.a);
    this.estalla(u.bando, g, t);
  }

  /**
   * The blow of that unit there: how far round it reaches goes by the spell it was born with (`radioNatal`) or its shape (data/catastrofe.ts), and a strategist beside it makes
   * it harder. The one place that says where a blow falls, how wide and how hard.
   */
  private golpe(u: UnidadGuerra, fuerza: number, x: number, z: number): Golpe {
    if (u.profesion === "guerrero" || u.profesion === "adepto") u.trabajo = this.tiempo;
    const f = u.forma && FORMA[u.forma];
    return { x, z, de: u.id, radioM: f ? f.radioM : radioNatal(u, "impacto"), fuerza: fuerza * (f ? f.fuerza * DEFENSA_CATASTROFE.fuerza : 1) * golpePropio(u) * fuerzaCon(this.ayuda(u, "estratega")) * furiaDe(u, this.tiempo) };
  }

  /**
   * A blow lands: whole on its target (`t`, if it has one) and, when it reaches round, a share of it (`salpica`) on every
   * other rival of that side within its radius, people and buildings (these feel `contraEdificio` of it, as ever).
   */
  private estalla(bando: number, g: Golpe, t?: Blanco, salpica: number = COMBATE.salpica, gente = true): void {
    if (t?.u) this.siente(t.u, g.fuerza, true, true, g.de);
    else if (t?.e) this.gasta(t.e, g.fuerza * PARTIDA.contraEdificio);
    if (!g.radioM) return;
    // `gente`: false when only the buildings are left to feel it (a spell has already been felt by the people).
    if (gente) for (const o of this.cerca(g.x, g.z, g.radioM, (o) => !this.aliados(o.bando, bando) && o !== t?.u)) this.siente(o, g.fuerza * salpica, true, true, g.de);
    for (const e of [...this.edificios]) {
      if (this.aliados(e.bando, bando) || e === t?.e || !this.enPie(e) || !this.porId.has(e.id) || Math.hypot(e.x - g.x, e.z - g.z) - radioDe(e.tipo) > g.radioM) continue;
      this.gasta(e, g.fuerza * PARTIDA.contraEdificio * salpica);
    }
  }

  /** The protection it was born with, if any (domain/natales.ts): without striking, it spends the rivals round it, every `pasivoS`, each at its turn; also those of Nevaeh's who are upon its side, and the animals it is in a duel with. */
  private rodea(u: UnidadGuerra, b: BandoGuerra): void {
    const cada = Math.round(COMBATE.pasivoS / PARTIDA.pasoS);
    if (this.pasos % cada !== u.id % cada) return;
    const fuerza = gastaNatal(u) * COMBATE.pasivoS;
    if (!fuerza) return;
    const radio = radioNatal(u, "proteccion");
    for (const o of this.cerca(u.x, u.z, radio, (o) => !this.aliados(o.bando, u.bando))) this.siente(o, fuerza, true, true, u.id);
    const suyos = this.fauna.animales.filter((a) => a.duelo && !a.duelo.descansa && a.ataca === undefined && a.grande !== "titan" && a.duelo.rivales.has(u.id));
    for (const a of [...this.asaltan(u.bando), ...suyos]) if (Math.hypot(a.x - u.x, a.z - u.z) - (a.grande === "titan" ? TITAN.cuerpoM : 0) <= radio) this.reta(b, u, a, fuerza);
  }

  /** Its passive special spells: nobody casts them, they are felt round it all the time, each at its turn (`cadaS`). */
  private pasivos(u: UnidadGuerra, b: BandoGuerra): void {
    for (const id of u.hechizos) {
      const h = hechizo(id)!;
      if (h.donde !== "pasivo") continue;
      const cada = Math.round(h.cadaS! / PARTIDA.pasoS);
      if (this.pasos % cada === u.id % cada) this.surte(b.id, h, h.efecto.fuerza ? this.fuerzaDe(u, b) : 0, u.x, u.z, u.id, u);
    }
  }

  // ── The roles (data/roles.ts) ──────────────────────────────────────────────────────────────────────────────────────
  /** The help of its group's of that role round someone, together (domain/roles.ts `suma`); they learn from giving it. They help others, never themselves. */
  private ayuda(u: UnidadGuerra, rol: "medico" | "estratega"): number {
    const quienes = this.quienesAyudan(u, rol);
    if (!quienes.length) return 0;
    for (const o of quienes) {
      // Healing tires, however many it heals at once.
      if (rol === "medico" && o.trabajo !== this.tiempo) this.cansa(o, CANSA.curaS * PARTIDA.pasoS);
      o.trabajo = this.tiempo;
    }
    (u.ayudada ??= {})[rol] = this.tiempo;
    return suma(quienes.map((o) => nivelRol(o)));
  }

  private quienesAyudan(u: UnidadGuerra, rol: "medico" | "estratega"): UnidadGuerra[] {
    return this.cerca(u.x, u.z, OFICIOS[rol].radioM, (o) => this.aliados(o.bando, u.bando) && o.profesion === rol && o !== u && !(rol === "medico" && o.cansada));
  }
  /** The help it would have now, only looked at: no one learns from it (its frame, domain/ficha.ts). */
  apoyo(u: UnidadGuerra, rol: "medico" | "estratega"): number {
    return suma(this.quienesAyudan(u, rol).map((o) => nivelRol(o)));
  }

  /** Its role, learnt by doing it; and, its working day over and out of the fight, the next one if it rotates. */
  private practica(u: UnidadGuerra, b: BandoGuerra, dt: number): void {
    const rol = u.profesion;
    const antes = nivelRol(u);
    const escuela = OFICIOS_DE_CAMPO.find((o) => o.id === rol)?.edificio;
    const k = this.edificios.some((e) => e.bando === b.id && e.tipo === escuela && e.obra >= 1) ? ROL.escuela : 1;
    u.roles[rol] = (u.roles[rol] ?? 0) + (this.tiempo - (u.trabajo ?? -99) < ROL.sigueS ? ROL.trabajaS : ROL.esperaS) * k * dt;
    if (nivelRol(u) > antes) this.repasaHechizos(u);
    u.jornada += dt;
    if (u.rota && u.jornada >= ROL.jornadaS && u.calma > PARTIDA.calmaS && u.rival === undefined && u.orden.tipo !== "atacar") this.toma(u, siguienteRol(this.companeros(u), u.roles, rol));
  }

  /** The others of its side whom the roles are shared out among (the insignias, the guardians and the final bosses too: Berón 2026-12-31; the hero goes their way). */
  private companeros(u: { readonly bando: number }): readonly UnidadGuerra[] {
    // (A building's people hold none of the field's posts meanwhile, nor does the catastrophe, that never leaves its base.)
    return this.gentes(u.bando).filter((o) => o !== u && !o.heroe && !o.forma && o.plantilla === undefined);
  }

  private toma(u: UnidadGuerra, rol: Rol): void {
    u.jornada = 0;
    if (rol === u.profesion) return;
    u.profesion = rol;
    u.trabajo = undefined;
    this.repasaHechizos(u);
  }

  /** Those of the side stay in that role from now on. */
  ponRol(b: BandoGuerra, ids: readonly number[], rol: Rol): void {
    if (!ROLES.includes(rol)) return;
    for (const u of this.suyas(b, ids)) {
      u.rota = false;
      this.toma(u, rol);
    }
  }

  /** Those of the side rotate from now on, a role each working day; or stay in the one they are at. */
  rotar(b: BandoGuerra, ids: readonly number[], si: boolean): void {
    for (const u of this.suyas(b, ids)) {
      if (si && !u.rota) u.jornada = 0;
      u.rota = si;
    }
  }

  private suyas(b: BandoGuerra, ids: readonly number[]): readonly UnidadGuerra[] {
    return ids.map((id) => this.porId.get(id)?.u).filter((u): u is UnidadGuerra => u?.bando === b.id);
  }

  /** The spells it knows now: its role's, and its own after (the special ones: the last one is the last learnt). */
  private repasaHechizos(u: UnidadGuerra): void {
    const { santuario } = this.bandos[u.bando]!;
    const propios = especialesDe(santuario, u.heroe ? "heroe" : u.clase, u.jefe ?? 0, u.nivel);
    u.hechizos = [...new Set([...hechizosDeRol(santuario, u.profesion, nivelRol(u)), ...hechizosDeLinea(u.heroe ? "heroe" : u.raza ? 2 : u.clase), ...propios])];
  }

  // ── The hero, and the Wendigos behind it ───────────────────────────────────────────────────────────────────────────────────────────────────────
  heroeDe(b: BandoGuerra): UnidadGuerra | undefined {
    return this.unidades.find((u) => u.bando === b.id && u.heroe);
  }

  /** The heroes of the side: its own first, then its Wendigos as they came. */
  crecientes(b: BandoGuerra): readonly UnidadGuerra[] {
    return this.gentes(b.id).filter((u) => esHeroe(u)).sort((x, y) => Number(!!y.heroe) - Number(!!x.heroe));
  }

  /** Where one trains, by its id: a finished building of the side, or Nevaeh while the side sees her. */
  private escuela(b: BandoGuerra, id: number): { readonly tipo: string; readonly paso?: number; readonly x: number; readonly z: number; readonly cercaM: number } | undefined {
    const { nevaeh: n } = this;
    if (id === n.id) return { tipo: NEVAEH.id, x: n.x, z: n.z, cercaM: NEVAEH.cercaM };
    const e = this.porId.get(id)?.e;
    return e && e.bando === b.id && e.obra >= 1 ? { tipo: e.tipo, paso: e.paso, x: e.x, z: e.z, cercaM: radioDe(e.tipo) + 4 } : undefined;
  }

  /** Its trainings under way and those asked for, in order. */
  pendientes(u: UnidadGuerra): readonly Formacion[] {
    const h = vivencia(u)!;
    return [...(h.dentro ? [h.dentro] : []), ...(u.orden.tipo === "formarse" ? [u.orden] : []), ...h.cola];
  }
  /** How it will be once done with all it has asked for: what it asks for next goes by it. */
  previsto(u: UnidadGuerra): ReturnType<typeof alAcabar> {
    return alAcabar(vivencia(u)!, this.pendientes(u));
  }

  /**
   * The next training one may ask for in that building (Berón 2027-01-01: «mostraría en su fila la siguiente formación
   * disponible»): the first in order it has neither done nor asked for, those its sanctuary is not ready for the last. What
   * is left halfway is again one of them, in its place. None: done with them all at its level.
   */
  siguienteFormacion(b: BandoGuerra, id: number, u: UnidadGuerra): { readonly actividad: Actividad; readonly permiso: Permiso<MotivoFormacion> } | undefined {
    const e = this.escuela(b, id);
    const quedan = (e ? formacionEn(e) : []).map((a) => ({ actividad: a, permiso: this.puedeFormarse(b, id, a.id, u) })).filter(({ permiso: p }) => p.ok || (p.motivo !== "hecha" && p.motivo !== "ocupado"));
    return quedan.find(({ permiso: p }) => p.ok || p.motivo !== "grado") ?? quedan[0];
  }

  /** What that training would cost it now in that building (or with Nevaeh): with whom to hire for it, if nobody of its own can give it. */
  precioFormarse(u: UnidadGuerra, que: string, id: number, idos: readonly UnidadGuerra[] = []): Precio {
    return this.presupuesto(u, que, id, idos).precio;
  }
  private presupuesto(u: UnidadGuerra, que: string, id: number, idos: readonly UnidadGuerra[] = []): { readonly precio: Precio; readonly externo?: string } {
    const { nivel: n } = this.previsto(u);
    const p = precioFormacion(actividad(que)!, n);
    const { externo } = this.instructorDe(this.bandos[u.bando]!, id, n, u, idos) ?? {};
    if (!externo) return { precio: p };
    const mas = precioExterno(p, n);
    return { precio: { energia: p.energia! + mas.energia!, alimentos: p.alimentos! + mas.alimentos! }, externo: externo.id };
  }

  /**
   * Who would teach one of that level in that building: someone of more level (Berón 2026-12-31 14:03: «las formaciones son
   * dadas por un instructor de nivel superior, si nadie en el santuario es de nivel superior… pueden contratar a un externo»).
   * First whoever is there already, working inside or teaching; then, of those free at home, the one of least level, so the
   * best are left for the others; else, an outsider to hire. `idos`: those who will be at something else by then.
   */
  instructorDe(b: BandoGuerra, id: number, n: number, alumno?: UnidadGuerra, idos: readonly UnidadGuerra[] = []): Instructor | undefined {
    if (id === this.nevaeh.id) return { nevaeh: true };
    const e = this.escuela(b, id);
    if (!e) return undefined;
    const sabe = this.unidades.filter((u) => u !== alumno && !idos.includes(u) && u.bando === b.id && u.nivel > n && !u.forma);
    // (Whoever is free of their hours, or of another building's people, is not called.)
    const [esta] = sabe.filter((u) => u.trabaja === id || (enCampo(u) && u.orden.tipo === "ensenar" && u.orden.edificio === id)).sort((x, y) => y.nivel - x.nivel || x.id - y.id);
    if (esta) return { suyo: esta };
    const lejos = (u: UnidadGuerra) => Math.hypot(u.x - e.x, u.z - e.z);
    const [libre] = sabe
      // (The rival's heroes have enough to learn themselves.)
      .filter((u) => enCampo(u) && u.plantilla === undefined && this.turno(u) !== "libre" && !(b.ia && esHeroe(u) && u.nivel < TOPE) && !u.cansada && u.orden.tipo === "quieto" && u.rival === undefined && !vivencia(u)!.cola.length && Math.hypot(u.x - b.x, u.z - b.z) < PARTIDA.casaM * 1.5)
      .sort((x, y) => x.nivel - y.nivel || lejos(x) - lejos(y) || x.id - y.id);
    if (libre) return { suyo: libre };
    return { externo: EXTERNO };
  }

  /** Whether that one is still giving the trainings of that building. */
  private sigueEnsenando(m: number | string, edificio: number, n: number): boolean {
    if (typeof m === "string") return m === NEVAEH.id || m === EXTERNO.id;
    const u = this.porId.get(m)?.u;
    return !!u && u.nivel > n && (u.trabaja === edificio || (enCampo(u) && u.orden.tipo === "ensenar" && u.orden.edificio === edificio));
  }

  /** Someone to give that training now, and what it costs in the end: whoever was paid for; else one of its own, who comes; else an outsider, if its side can pay for them. None: nobody. */
  private conInstructor(u: UnidadGuerra, f: Formacion): { readonly maestro: number | string; readonly externo?: string; readonly pagado: Precio } | undefined {
    const b = this.bandos[u.bando]!;
    if (f.externo && this.sigueEnsenando(f.externo, f.edificio, u.nivel)) return { maestro: f.externo, externo: f.externo, pagado: f.pagado };
    const i = this.instructorDe(b, f.edificio, u.nivel, u);
    if (!i) return undefined;
    if (i.nevaeh) return { maestro: NEVAEH.id, pagado: f.pagado };
    if (i.suyo) {
      if (i.suyo.orden.tipo === "quieto" && i.suyo.trabaja === undefined) Object.assign(i.suyo, { orden: { tipo: "ensenar", edificio: f.edificio }, via: undefined });
      return { maestro: i.suyo.id, pagado: f.pagado, ...(f.externo ? { externo: f.externo } : {}) };
    }
    // (Whoever was hired and is not enough any more was paid already.)
    if (f.externo) return { maestro: i.externo.id, externo: i.externo.id, pagado: f.pagado };
    const mas = precioExterno(precioFormacion(actividad(f.actividad)!, u.nivel), u.nivel);
    if (falta(b.recursos, mas)) return undefined;
    this.paga(b, mas);
    return { maestro: i.externo.id, externo: i.externo.id, pagado: { energia: (f.pagado.energia ?? 0) + mas.energia!, alimentos: (f.pagado.alimentos ?? 0) + mas.alimentos! } };
  }

  /** Beside the building while there is anyone inside it teaches; then it is free again. */
  private ensena(u: UnidadGuerra, o: Extract<Orden, { tipo: "ensenar" }>, dt: number): void {
    const e = this.escuela(this.bandos[u.bando]!, o.edificio);
    if (!e || !this.unidades.some((v) => v.bando === u.bando && vivencia(v)?.dentro?.maestro === u.id)) return void (u.orden = { tipo: "quieto" });
    if (Math.hypot(e.x - u.x, e.z - u.z) > e.cercaM) this.anda(u, e.x, e.z, dt);
  }

  /** Whether the side's hero (or that one of its own, whoever it is: Berón 2026-12-30 14:51) may do that training now in that building of its own, or with Nevaeh. */
  puedeFormarse(b: BandoGuerra, id: number, que: string, u = this.heroeDe(b)): Permiso<MotivoFormacion> {
    const h = u && vivencia(u);
    const e = this.escuela(b, id);
    if (!u || !h || u.bando !== b.id || !e) return no("edificio");
    if (e.tipo === NEVAEH.id && !this.niebla.ve(b.id, e.x, e.z)) return no("escondida");
    // The catastrophe never leaves its base.
    if (u.forma && e.tipo !== NEVAEH.id && Math.hypot(e.x - b.x, e.z - b.z) > BASE_CATASTROFE.radioM) return no("edificio");
    const suya = actividad(que)?.edificio;
    const p = puedeFormarse(h, que, suya && haceDe(e, suya) ? suya : e.tipo, b.grado, this.previsto(u));
    if (!p.ok) return p;
    const k = falta(b.recursos, this.precioFormarse(u, que, id));
    return k ? no(k) : SI;
  }

  /** Sends the hero (or that one) into that building to train, and pays for it: now, or once it is done with what it has asked for before (or rested). */
  formar(b: BandoGuerra, id: number, que: string, u = this.heroeDe(b)): Permiso<MotivoFormacion> {
    const p = this.puedeFormarse(b, id, que, u);
    if (!p.ok || !u) return p;
    const h = vivencia(u)!;
    const { precio: pagado, externo } = this.presupuesto(u, que, id);
    this.paga(b, pagado);
    h.cola.push({ edificio: id, actividad: que, pagado, ...(externo ? { externo } : {}) });
    // Whoever works inside a building comes out for it, and goes back to their post afterwards.
    if (u.trabaja !== undefined) this.dejaPuesto(u, this.porId.get(u.trabaja)?.e, u.id);
    // Whatever else it was at, it leaves it for this.
    if (enCampo(u) && u.orden.tipo !== "formarse") this.sigueFormandose(u, h);
    return SI;
  }

  /** What a training that will not be finished cost, back. */
  private devuelve(b: BandoGuerra, f: Formacion): void {
    for (const k of GASTABLES) b.recursos[k] += f.pagado[k] ?? 0;
  }

  /** Out of its training, and nothing left to go on with. */
  dejaFormarse(b: BandoGuerra, u = this.heroeDe(b)): void {
    if (u?.bando === b.id) this.dejaTodo(u);
  }

  /** On to the next training asked for, if its building still stands. */
  private sigueFormandose(u: UnidadGuerra, h: Heroe): void {
    const b = this.bandos[u.bando]!;
    for (let c = h.cola.shift(); c; c = h.cola.shift()) {
      if (!this.escuela(b, c.edificio)) {
        this.devuelve(b, c);
        continue;
      }
      u.rival = undefined;
      u.via = undefined;
      u.orden = { tipo: "formarse", ...c };
      return;
    }
  }

  /** How long that training takes its side's (s). */
  duraFormacion(b: BandoGuerra, a: Actividad): number {
    return a.s * this.factor(b, "formacion");
  }

  private vaAFormarse(u: UnidadGuerra, o: Extract<Orden, { tipo: "formarse" }>, dt: number): void {
    const b = this.bandos[u.bando]!;
    const e = this.escuela(b, o.edificio);
    if (!e) {
      this.devuelve(b, o);
      return void (u.orden = { tipo: "quieto" });
    }
    // (the catastrophe learns from Nevaeh without leaving its base: she comes to it in spirit)
    if (Math.hypot(e.x - u.x, e.z - u.z) > e.cercaM && !(u.forma && e.tipo === NEVAEH.id)) return this.anda(u, e.x, e.z, dt);
    const total = this.duraFormacion(b, actividad(o.actividad)!);
    u.orden = { tipo: "quieto" };
    const con = this.conInstructor(u, o);
    if (!con) return this.sinInstructor(u, o);
    vivencia(u)!.dentro = { edificio: o.edificio, actividad: o.actividad, falta: total, total, ...con };
  }

  /** Nobody to give it: what it cost comes back. */
  private sinInstructor(u: UnidadGuerra, f: Formacion): void {
    this.devuelve(this.bandos[u.bando]!, f);
    this.sucesos.push({ tipo: "sin-instructor", bando: u.bando, id: u.id, x: u.x, z: u.z });
  }

  /** Inside: it trains (and gets its breath back) until it is done, or until a black hole takes the building. */
  private seForma(u: UnidadGuerra, h: Heroe, b: BandoGuerra, dt: number): void {
    const d = h.dentro!;
    const e = this.escuela(b, d.edificio);
    if (!e) return this.devuelve(b, d), this.sale(u);
    const lleno = this.lleno(u);
    u.energia = Math.min(lleno, u.energia + lleno * PARTIDA.recuperaS * this.factor(b, "recupera") * animo(b.despensa) * dt);
    // Whoever gave it gone (called away, or given up), someone else goes on with it.
    if (!this.sigueEnsenando(d.maestro, d.edificio, u.nivel)) {
      const con = this.conInstructor(u, d);
      if (!con) return this.sale(u), this.sinInstructor(u, d);
      h.dentro = { edificio: d.edificio, actividad: d.actividad, falta: d.falta, total: d.total, ...con };
      return;
    }
    // One of its own is on the way: it waits.
    const m = typeof d.maestro === "number" ? this.porId.get(d.maestro)?.u : undefined;
    if (m && m.trabaja === undefined && Math.hypot(m.x - e.x, m.z - e.z) > e.cercaM + 1) return;
    if ((d.falta -= dt * this.prisa(b)) > 0) return;
    h.formadas.push(d.actividad);
    this.sale(u);
    const da = trasFormarse(h.experiencia, d.actividad, h.ritmo) - h.experiencia;
    this.sucesos.push({ tipo: "formada", bando: b.id, id: u.id, x: u.x, z: u.z, actividad: d.actividad, da });
    this.experimenta(u, h, da);
    // Whoever teaches learns too.
    if (m) this.experimenta(m, vivencia(m)!, trasDuelo(vivencia(m)!.experiencia, da * INSTRUCTOR.aprende, 1) - vivencia(m)!.experiencia);
  }

  /** Out of the building it was in, by the door it came in (what it had not finished, it starts again another time). */
  private sale(u: UnidadGuerra): void {
    const h = vivencia(u);
    if (h) h.dentro = undefined;
  }

  /** Out of its training, and what it had asked for after it, forgotten: what it all cost comes back. */
  private dejaTodo(u: UnidadGuerra): void {
    const h = vivencia(u);
    if (!h) return;
    const b = this.bandos[u.bando]!;
    if (h.dentro) this.devuelve(b, h.dentro);
    if (u.orden.tipo === "formarse") this.devuelve(b, u.orden), (u.orden = { tipo: "quieto" });
    for (const c of h.cola) this.devuelve(b, c);
    this.sale(u);
    h.cola = [];
  }

  /** Experience for someone: with a level more, it is whole again, may train at everything again, and those with special spells may know one more. */
  private experimenta(u: UnidadGuerra, h: Heroe, mas: number): void {
    h.experiencia += mas;
    const n = nivelHeroe(h.experiencia);
    if (n <= u.nivel) return;
    u.nivel = n;
    h.formadas = [];
    // Nothing left to learn: what it had asked for comes back.
    if (n >= TOPE) this.dejaTodo(u);
    this.repasaHechizos(u);
    if (u.descansa === 0) u.energia = this.lleno(u);
    this.sucesos.push({ tipo: "sube", bando: u.bando, id: u.id, x: u.x, z: u.z, nivel: n });
  }

  /** One of a side gave up to those: everyone who took part learns from it, as from an animal's, by its level (Berón 2026-12-31 14:03: «la experiencia también dan la gente del rival»). */
  private rinde(nivelSuyo: Nivel, retan: ReadonlySet<number>): void {
    for (const id of retan) {
      const v = this.porId.get(id)?.u;
      const h = v && vivencia(v);
      if (!h) continue;
      const clave = `persona-${nivelSuyo}`;
      const veces = h.duelos.get(clave) ?? 0;
      h.duelos.set(clave, veces + 1);
      this.experimenta(v, h, trasDuelo(h.experiencia, experienciaDuelo(nivel(nivelSuyo).energia, veces), esHeroe(v) ? 1 : HEROE.duelo.otros) - h.experiencia);
    }
  }

  /** A spell on an animal: when it gives up, its species counts for the side. */
  private reta(b: BandoGuerra, u: UnidadGuerra, a: Animal, fuerza: number): void {
    // (A titan is no species of the map: what it teaches is all it leaves, `anfitrionTitanes`.)
    if (a.grande === "titan") return this.titanes?.siente(a, u.id, fuerza);
    this.vencidos(b, a, this.duelos.siente(a, u.id, fuerza));
  }

  /** One of the map's gave up: whoever challenged it learns from it, and its side knows its kind. */
  private vencidos(b: BandoGuerra, a: Animal, retaron: readonly number[] | undefined): void {
    if (!retaron) return;
    this.aprenden(retaron, a);
    const primera = !b.vencidos.includes(a.especie);
    if (primera) b.vencidos.push(a.especie);
    this.sucesos.push({ tipo: "vencido", bando: b.id, x: a.x, z: a.z, especie: a.especie, primera });
  }

  /** Everyone who took part in beating it learns from it. */
  private aprenden(quienes: Iterable<number>, a: Animal): void {
    for (const id of quienes) {
      const v = this.porId.get(id)?.u;
      const h = v && vivencia(v);
      if (!h) continue;
      const veces = h.duelos.get(a.especie) ?? 0;
      h.duelos.set(a.especie, veces + 1);
      this.experimenta(v, h, trasDuelo(h.experiencia, experienciaDuelo(a.duelo?.valia ?? energiaLlena(a), veces), esHeroe(v) ? 1 : HEROE.duelo.otros) - h.experiencia);
    }
  }

  /** The catastrophe's blow, in the shape it has: hard and round whom it strikes, or softer on everyone round itself. */
  private peleaCatastrofe(u: UnidadGuerra, b: BandoGuerra, t: Blanco, dt: number): void {
    const f = FORMA[u.forma!];
    const { x, z } = t.u ?? t.e ?? t.a;
    const lejos = Math.hypot(x - u.x, z - u.z);
    const d = Math.max(0, lejos - cuerpoDe(t));
    const llega = this.alAlcance(u, x, z, enAire(t));
    if (d > f.alcanceM * 0.9 || !llega) this.anda(u, x, z, dt);
    else u.yaw = Math.atan2(x - u.x, z - u.z);
    if (this.tiempo < u.proximo || callada(u, this.tiempo) || d > f.alcanceM || !llega) return;
    const bando = this.comoBandoRapido(b);
    u.proximo = this.tiempo + PARTIDA.golpeS;
    // On a building the fist falls on its wall, not on its middle.
    const k = lejos > 0 ? d / lejos : 0;
    const propio = f.centro === "propio";
    const g = this.golpe(u, Math.max(ataque(bando, u, "cuerpo").fuerza, ataque(bando, u, "invocacion").fuerza), propio ? u.x : u.x + (x - u.x) * k, propio ? u.z : u.z + (z - u.z) * k);
    this.cansa(u, CANSA.golpe);
    this.sucesos.push({ tipo: "hechizo", bando: u.bando, modo: "cuerpo", de: [u.x, u.z], a: [g.x, g.z], grande: true, radio: g.radioM });
    if (t.a) this.reta(b, u, t.a, g.fuerza);
    this.alPack(b, u, g, t.a, propio ? 1 : undefined);
    // The fist, whole on whom it strikes and a share on those beside; the storm, the same on everyone.
    if (propio) this.estalla(u.bando, g, undefined, 1);
    else this.estalla(u.bando, g, t);
  }

  /** `ataque` and `reposo` only ask which buildings stand and what was researched: without counting the people each time. */
  private comoBandoRapido(b: BandoGuerra): Bando {
    return { recursos: b.recursos, grado: b.grado, edificios: this.tipos(b, this.edificios.filter((e) => e.bando === b.id && e.obra >= 1)), tropas: {}, investigadas: b.investigadas };
  }

  /**
   * The final bosses' passive spell (`FORMA_LIBERADA`, the rule of jefes/domain/liberacion.ts): under its limit it frees
   * itself, its energy whole again; it is a man or a woman again once the fight is over and it has recovered (Berón 13:49). Whether it has just freed itself.
   */
  private liberacion(u: UnidadGuerra): boolean {
    if (!seLibera(u)) return false;
    // Its own doings tire it; only a fight frees it.
    if (!u.liberado && u.calma >= FORMA_LIBERADA.calmaS) return false;
    const lleno = this.lleno(u);
    const antes: EstadoJefe = { energia: u.energia >= lleno ? 1 : Math.max(0, u.energia) / lleno, liberado: !!u.liberado };
    const enCombate = u.calma < FORMA_LIBERADA.calmaS || this.tiempo < Math.max(u.proximo, u.conjura) + FORMA_LIBERADA.calmaS;
    const e = pasoLiberacion(antes, { enCombate });
    u.liberado = e.liberado;
    if (!e.liberado || antes.liberado) return false;
    u.energia = lleno;
    // Freed, it stays so at least as long as a calm lasts.
    u.calma = 0;
    this.sucesos.push({ tipo: "liberado", bando: u.bando, id: u.id, x: u.x, z: u.z });
    return true;
  }

  /** A spell on someone: at zero energy they give up laughing and go home to rest. `golpe` false: it is no blow (the fog's tiredness), and no strategist helps against it. `quien`: the rival it comes from. Whether they gave up. */
  private siente(u: UnidadGuerra, fuerza: number, avisa = true, golpe = true, quien?: number): boolean {
    // The tester's trick (Berón 2026-12-30 14:51: «agrega trampa de invencibilidad»): nothing spends its side's people.
    if (this.bandos[u.bando]!.trampas.invencible) return false;
    const r = soplo(u, fuerza * sienteDe(u, this.tiempo) * aguantePropio(u) * (golpe ? defensaCon(this.ayuda(u, "estratega")) : 1));
    u.energia = r.energia;
    u.calma = 0;
    if (quien !== undefined) (u.retan ??= new Set()).add(quien);
    if (avisa) this.avisa(u.bando, u.x, u.z);
    // A final boss brought under its limit frees itself there and then, even by the blow that would have beaten it.
    if (this.liberacion(u) || !r.rendido) return false;
    this.sucesos.push({ tipo: "rendido", bando: u.bando, x: u.x, z: u.z, nivel: u.nivel });
    const b = this.bandos[u.bando]!;
    u.descansa = reposo(this.comoBandoRapido(b), u.nivel) * reposoCon(this.ayuda(u, "medico")) * (1 + this.tiempo / 60 / PARTIDA.cansancioMin);
    // Beaten on its way to train, it goes there once rested.
    if (u.orden.tipo === "formarse") vivencia(u)?.cola.unshift({ edificio: u.orden.edificio, actividad: u.orden.actividad, pagado: u.orden.pagado, ...(u.orden.externo ? { externo: u.orden.externo } : {}) });
    u.orden = { tipo: "quieto" };
    u.rival = undefined;
    u.andando = false;
    if (u.forma) Object.assign(u, { forma: NACE, cambia: 0, recarga: 0 });
    limpia(u);
    Object.assign(u, this.puerta(b, u.heroe ? this.sede(b) : this.casa(b, claseDe(u), u.profesion, u.jefe), u.id));
    const { retan } = u;
    u.retan = undefined;
    if (retan) this.rinde(u.nivel, retan);
    return true;
  }

  private gasta(e: EdificioGuerra, fuerza: number, avisa = true): void {
    // (nor its buildings)
    if (this.bandos[e.bando]!.trampas.invencible) return;
    const r = desgaste(e.solidez, fuerza);
    e.solidez = r.solidez;
    e.calma = 0;
    Object.assign(this.bandos[e.bando]!, { ataque: this.tiempo, descanso: undefined });
    if (avisa) this.avisa(e.bando, e.x, e.z);
    if (!r.absorbido) return;
    const b = this.bandos[e.bando]!;
    this.edificios.splice(this.edificios.indexOf(e), 1);
    this.porId.delete(e.id);
    this.idos.set(e.id, { x: e.x, z: e.z, tipo: e.tipo });
    b.absorbidos.push(e.tipo);
    this.sucesos.push({ tipo: "absorbido", bando: b.id, x: e.x, z: e.z, edificio: e.tipo });
    // Without one of its cores, the side is out.
    if (!this.esNucleo(e)) return;
    b.fuera = true;
    b.colas = [];
    b.mejora = undefined;
    for (const u of this.unidades.filter((v) => v.bando === b.id)) this.porId.delete(u.id);
    this.unidades.splice(0, this.unidades.length, ...this.unidades.filter((v) => v.bando !== b.id));
    this.porBando = [];
    // What it had at the key places goes with it: those plots are everyone's.
    for (const o of this.edificios.filter((v) => v.bando === b.id && v.solar >= PRIMER_SOLAR_PUNTO)) {
      this.porId.delete(o.id);
      this.edificios.splice(this.edificios.indexOf(o), 1);
      this.sucesos.push({ tipo: "absorbido", bando: b.id, x: o.x, z: o.z, edificio: o.tipo });
    }
    this.sucesos.push({ tipo: "fuera", bando: b.id, por: e.tipo });
    const quedan = new Set(this.bandos.filter((x) => !x.fuera).map((x) => x.grupo));
    if (quedan.size === 1) [this.ganador] = quedan;
  }

  /** «They are upon us», at most every 12 s per side and place (its base, each key place, the open field). */
  private avisa(bando: number, x: number, z: number): void {
    const b = this.bandos[bando]!;
    const punto = this.terreno.puntos.findIndex((q) => Math.hypot(q.x - x, q.z - z) < COMANDANTE.claroM);
    const k = `${bando}|${Math.hypot(b.x - x, b.z - z) < PARTIDA.casaM + 20 ? "casa" : punto}`;
    if (this.tiempo - (this.avisado.get(k) ?? -99) < 12) return;
    this.avisado.set(k, this.tiempo);
    this.sucesos.push({ tipo: "ataque", bando, x, z });
  }

  /** Whether a building has work to lend a hand to: going up, or worn. */
  pideManos(e: EdificioGuerra): boolean {
    return e.obra < 1 || e.solidez < solidezDe(e);
  }

  /** Whether that work can go on now, with someone at it: a building worn under spells, or one its side cannot pay for, waits. */
  adelanta(e: EdificioGuerra): boolean {
    return e.obra < 1 || ["si", "manos"].includes(this.repara(e));
  }

  /** Sent to work: to the building's side, and there until it is done (or gone). */
  private obra(u: UnidadGuerra, o: Extract<Orden, { tipo: "obrar" }>, dt: number): void {
    const e = this.porId.get(o.edificio)?.e;
    if (!e || !this.pideManos(e)) {
      u.orden = { tipo: "quieto" };
      u.acarreo = u.tanda = undefined;
      // It goes on to the nearest one going up (nothing is mended but when told).
      const lejos = (x: EdificioGuerra) => Math.hypot(x.x - u.x, x.z - u.z);
      const [otro] = this.edificios.filter((x) => x.obra < 1 && this.puedeObrar(u, x) && lejos(x) < HEROE.obraSigueM).sort((x, y) => lejos(x) - lejos(y));
      if (otro) u.orden = { tipo: "obrar", edificio: otro.id };
      return;
    }
    const d = Math.hypot(e.x - u.x, e.z - u.z);
    // It does not come empty-handed, if the store is more or less on its way.
    if (u.tanda === undefined) {
      const s = this.adelanta(e) && !vuela(u) && !u.forma ? this.almacen(e, u) : undefined;
      const rodeo = s && Math.hypot(s.x - u.x, s.z - u.z) + Math.hypot(e.x - s.x, e.z - s.z) - d;
      u.tanda = -1;
      if (rodeo !== undefined && rodeo < JORNADA_GUERRA.obra.rodeoM) u.acarreo = "ida";
    }
    const de = u.acarreo === "ida" ? this.almacen(e, u) : undefined;
    if (de) {
      if (Math.hypot(de.x - u.x, de.z - u.z) > radioDe(de.tipo) + 4) return this.anda(u, de.x, de.z, dt);
      u.acarreo = "vuelta";
    }
    if (d > radioDe(e.tipo) + PARTIDA.ayudaM / 2) return this.anda(u, e.x, e.z, dt);
    u.yaw = Math.atan2(e.x - u.x, e.z - u.z);
    // There: it puts its load in its place, and works on it a while before going for the next (Berón 2026-12-31).
    if (u.acarreo || u.tanda < 0) (u.acarreo = undefined), (u.tanda = 0);
    u.tanda += dt;
    if (u.tanda >= JORNADA_GUERRA.obra.entreS + (u.id % 4) && !u.cansada && !vuela(u) && !u.forma && this.adelanta(e) && this.almacen(e, u)) u.acarreo = "ida";
  }

  /** Where the material of those works is fetched: a workshop or the main building, whichever is less out of that one's way; none near, they work with what there is. */
  private almacen(e: EdificioGuerra, u: Punto): EdificioGuerra | undefined {
    const lejos = (o: EdificioGuerra) => Math.hypot(o.x - e.x, o.z - e.z);
    const suyos = this.edificios.filter((o) => o !== e && o.bando === e.bando && o.obra >= 1 && (o.tipo === "taller" || haceDe(o, "principal")) && lejos(o) <= JORNADA_GUERRA.obra.lejosM);
    return suyos.sort((x, y) => lejos(x) + Math.hypot(x.x - u.x, x.z - u.z) - lejos(y) - Math.hypot(y.x - u.x, y.z - u.z))[0];
  }

  // ── The working day (domain/jornada-guerra.ts) ──────────────────────────────────────────────────────────────────
  /** With no order to follow, the people and the masters who are at home go about their day; told to stand somewhere, they first stay there a good while. */
  private suJornada(u: UnidadGuerra, b: BandoGuerra, dt: number): void {
    if (!puedeTrabajar(u)) return;
    u.ocio = (u.ocio ?? 0) + dt;
    const enCasa = Math.hypot(u.x - b.x, u.z - b.z) <= PARTIDA.casaM + 8;
    const alarma = this.tiempo - (this.avisado.get(`${b.id}|casa`) ?? -99) < JORNADA_GUERRA.alarmaS;
    if (alarma) {
      // Whoever is out with the animals comes back; at home, everyone stays ready.
      if (u.quehacer && !enCasa) this.anda(u, b.x, b.z, dt);
      else u.quehacer = undefined;
      return;
    }
    let q = u.quehacer;
    if (!q) {
      // (A building's people, home from wherever the attack took them.)
      if (!enCasa && u.plantilla !== undefined) return this.anda(u, b.x, b.z, dt);
      if (!enCasa || u.ocio < (u.firme ? JORNADA_GUERRA.firmeS : JORNADA_GUERRA.ocioS)) return;
      u.firme = false;
      q = u.quehacer = this.siguienteQuehacer(u, b);
      if (!q) return;
    }
    q.lleva += dt;
    // To where the patient is now, who goes on with their day.
    const h = q.paciente === undefined ? undefined : this.porId.get(q.paciente)?.u;
    if (h && h.trabaja === undefined && !vivencia(h)?.dentro && Math.hypot(h.x - b.x, h.z - b.z) <= PARTIDA.casaM + 8) {
      q.destino = { x: h.x, z: h.z };
      if (q.ahi && Math.hypot(h.x - u.x, h.z - u.z) > OFICIOS.medico.radioM * 0.7) return this.anda(u, h.x, h.z, dt), void ((q.queda -= dt) <= 0 && (u.quehacer = this.siguienteQuehacer(u, b)));
    }
    if (!q.ahi) {
      const lejos = Math.hypot(q.destino.x - u.x, q.destino.z - u.z);
      const m = q.manada === undefined ? undefined : this.fauna.manadas[q.manada];
      if (m && lejos < 30) {
        // In sight of its home: to where the herd grazes now.
        q.manada = undefined;
        if (Math.hypot(m.x - u.x, m.z - u.z) < 60) q.destino = this.terreno.pisable(m.x, m.z);
        return;
      } else if (lejos <= q.cercaM) q.ahi = true;
      else if (q.lleva < JORNADA_GUERRA.tardaS) return this.anda(u, q.destino.x, q.destino.z, dt);
    }
    if (q.ahi && (q.queda -= dt) > 0) return;
    u.quehacer = this.siguienteQuehacer(u, b);
  }

  /** The next step of what it is at, or the first of what the time of day asks for (its tasks, if there is nowhere to do that). */
  private siguienteQuehacer(u: UnidadGuerra, b: BandoGuerra): Quehacer | undefined {
    const antes = u.quehacer;
    const toca = bloqueDe(this.turno(u), b.descanso ? descansado(b.descanso, this.tiempo) : u.horas.libre);
    const planes: (readonly [Bloque, readonly Paso[]])[] = antes?.sigue.length && antes.bloque === toca ? [[toca, antes.sigue]] : [];
    // With nowhere to do that, something else of the same hours.
    for (const que of toca === "comida" ? ([toca, "libre"] as const) : [toca]) {
      const pasos = pasosDe(que, u.profesion, que === "tareas" && this.tocaAnimales(u));
      // (Each at their own of what there is to do for fun.)
      const i = que === "libre" ? (u.id + Math.floor(u.horas.despierto)) % pasos.length : 0;
      planes.push([que, [...pasos.slice(i), ...pasos.slice(0, i)]]);
    }
    for (const [bloque, [paso, ...sigue]] of planes) {
      const d = paso && this.lugar(u, b, paso.en);
      if (paso && d) return { bloque, paso, sigue, ...d, queda: paso.s, lleva: 0, ahi: false };
    }
    return undefined;
  }

  /** Whether that warrior goes to the animals now: a few of them at a time, and not twice running. */
  private tocaAnimales(u: UnidadGuerra): boolean {
    if (u.profesion !== "guerrero" || u.energia < this.lleno(u) * 0.8 || CUIDA_ANIMALES.some((p) => p === u.quehacer?.paso)) return false;
    const guerreros = this.gentes(u.bando).filter((o) => o.profesion === "guerrero" && enCampo(o) && puedeTrabajar(o) && this.turno(o) !== "libre");
    const fuera = guerreros.filter((o) => o !== u && o.quehacer && [o.quehacer.paso, ...o.quehacer.sigue].some((p: Paso) => p.en === "manada"));
    return fuera.length < guardiasFuera(guerreros.length);
  }

  /** Where that is for that one now; none, there is no such place. */
  private lugar(u: UnidadGuerra, b: BandoGuerra, en: Lugar): Pick<Quehacer, "destino" | "cercaM" | "manada" | "paciente"> | undefined {
    const J = JORNADA_GUERRA;
    const vuelta = Math.floor(this.tiempo / 7);
    const junto = (e: { readonly x: number; readonly z: number; readonly tipo: string }) => {
      // At its door, on the side of the camera and of whoever comes: each at their own spot.
      const a = Math.PI / 2 + (((u.id * 5) % 9) - 4) * 0.28;
      const r = radioDe(e.tipo) + 3;
      return { destino: this.terreno.pisable(e.x + Math.cos(a) * r, e.z + Math.sin(a) * r), cercaM: 2.5 };
    };
    const alrededor = (r: number, a: number) => ({ destino: this.fueraDe(this.terreno.pisable(b.x + Math.cos(a) * r, b.z + Math.sin(a) * r)), cercaM: 3 });
    if (en === "ronda" || en === "lejos") {
      // On round the base from where it stands: a turn of a sixth at a time, half of them each way.
      const a = Math.atan2(u.z - b.z, u.x - b.x) + (u.id % 2 ? 1 : -1) * (Math.PI / 3);
      return alrededor(en === "ronda" ? J.rondaM : J.lejosM, a);
    }
    if (en === "frente") return alrededor(J.frenteM, Math.atan2(-b.z, -b.x) + (azar(u.id, vuelta) - 0.5) * 1.6);
    if (en === "herido") {
      const [h] = this.unidades
        .filter((o) => o !== u && o.bando === b.id && !vivencia(o)?.dentro && o.trabaja === undefined && (o.descansa > 0 || o.energia < this.lleno(o) * 0.9) && Math.hypot(o.x - b.x, o.z - b.z) <= PARTIDA.casaM)
        .sort((x, y) => x.energia / this.lleno(x) - y.energia / this.lleno(y) || x.id - y.id);
      return h ? { destino: this.fueraDe(this.terreno.pisable(h.x, h.z)), cercaM: 5, paciente: h.id } : this.lugar(u, b, { edificio: ["residencias", "principal"] });
    }
    if (en === "manada") {
      // One of the three nearest herds of its land, those at home and not at a duel; never a lair.
      const suyas = this.fauna.manadas
        .map((m, i) => ({ m, i, d: Math.hypot(m.hogar.x - b.x, m.hogar.z - b.z) }))
        .filter(({ m }) => m.casa.lado === b.lado && m.casa.nucleo !== "guarida" && m.viaje === "casa" && !m.rivales.size)
        .sort((x, y) => x.d - y.d).slice(0, 3);
      const t = suyas[Math.floor(azar(u.id, vuelta) * suyas.length)];
      return t && { destino: this.terreno.pisable(t.m.hogar.x, t.m.hogar.z), cercaM: 7, manada: t.i };
    }
    for (const tipo of en.edificio) {
      const suyos = this.edificios.filter((e) => e.bando === b.id && haceDe(e, tipo) && e.obra >= 1);
      if (suyos.length) return junto(suyos[(u.id + vuelta) % suyos.length]!);
    }
    return undefined;
  }

  /** The rival fog it walks in, if any: what it does to it (data/catastrofe.ts `extravio`). */
  private extravia(u: UnidadGuerra): Extravio | undefined {
    const n = this.nieblas.find((o) => !this.aliados(o.bando, u.bando) && Math.hypot(o.x - u.x, o.z - u.z) <= FORMA.catastrofe.radioM);
    return n && extravioDe(this.bandos[n.bando]!.santuario);
  }

  /** One step towards a place, round what stands between (`grupo`: whose way it shares; none, its own). */
  private anda(u: UnidadGuerra, x: number, z: number, dt: number, grupo: Punto = { x, z }): void {
    // Held where it stands by a spell.
    if (pasoDe(u, this.tiempo) === 0) return;
    let q: Punto = { x, z };
    if (!vuela(u)) {
      // A bend at a time: looked for again on reaching it, if the place moves, and now and then (the others push).
      const v = u.via;
      if (!v || Math.hypot(v.a.x - x, v.a.z - z) > 4 || this.tiempo >= v.hasta || Math.hypot(v.x - u.x, v.z - u.z) < 1.5) {
        const s = this.terreno.recto(u.x, u.z, x, z) ? q : this.terreno.siguiente(u.x, u.z, grupo);
        u.via = { x: s.x, z: s.z, a: q, hasta: this.tiempo + 0.8 + (u.id % 5) * 0.1 };
      }
      q = u.via!;
    }
    const dx = q.x - u.x;
    const dz = q.z - u.z;
    const d = Math.hypot(dx, dz);
    if (d < 1e-6) return;
    const v = PARTIDA.andaMs * pasoDe(u, this.tiempo) * (u.forma ? FORMA[u.forma].paso : 1) * (u.nivel >= 3 ? 1.15 : 1) * pasoPropio(u) * this.factor(this.bandos[u.bando]!, "paso");
    // (Its rounds at home are its day's work, not the scouting one learns from.)
    if (u.profesion === "explorador" && !u.quehacer) u.trabajo = this.tiempo;
    const p = Math.min(d, v * dt);
    const e = this.extravia(u);
    u.yaw = Math.atan2(dx, dz) + (e ? rumboPerdido(e, this.tiempo, u.id) : 0);
    this.mueve(u, u.x + Math.sin(u.yaw) * p, u.z + Math.cos(u.yaw) * p);
    u.andando = true;
  }

  /** Takes it there, or as near as the mountains let it (along their edge); never into them. */
  private mueve(u: UnidadGuerra, x: number, z: number): void {
    const q = this.dentro(x, z);
    if (vuela(u) || this.terreno.libre(q.x, q.z)) return void Object.assign(u, q);
    if (!this.terreno.libre(u.x, u.z)) return void Object.assign(u, this.terreno.pisable(u.x, u.z));
    if (this.terreno.libre(q.x, u.z)) u.x = q.x;
    else if (this.terreno.libre(u.x, q.z)) u.z = q.z;
  }

  /** Out of each other's way, and round the buildings (sliding along their edge, to the side it was heading). */
  private aparta(u: UnidadGuerra, t: Blanco | undefined): void {
    const aire = AIRE.base + u.nivel * AIRE.nivel;
    const antes = { x: u.x, z: u.z };
    for (const o of this.cerca(u.x, u.z, aire, (o) => o !== u)) {
      const dx = u.x - o.x || (u.id - o.id) * 0.01;
      const dz = u.z - o.z;
      const d = Math.hypot(dx, dz) || 0.01;
      const s = ((aire - d) * 0.25) / d;
      u.x += dx * s;
      u.z += dz * s;
    }
    for (const e of this.muros.get(this.celda(u.x, u.z)) ?? []) {
      const r = radioDe(e.tipo) + AIRE.muro;
      const dx = u.x - e.x;
      const dz = u.z - e.z;
      if (dx * dx + dz * dz > r * r) continue;
      const d = Math.hypot(dx, dz) || 0.01;
      if (d >= r || !this.porId.has(e.id)) continue;
      const giro = u.andando && t?.e !== e ? 0.45 * Math.sign(Math.sin(u.yaw) * dz - Math.cos(u.yaw) * dx || 1) : 0;
      const nx = dx / d;
      const nz = dz / d;
      // Tangent to the wall, the way it was already turning.
      u.x = e.x + nx * r - nz * giro * -1;
      u.z = e.z + nz * r + nx * giro * -1;
    }
    if (vuela(u) || this.terreno.libre(u.x, u.z)) return;
    const { x, z } = u;
    Object.assign(u, antes);
    this.mueve(u, x, z);
  }

  // ── Small things ───────────────────────────────────────────────────────────────────────────────────────────────────
  private celda(x: number, z: number): number {
    return Math.floor(x / 24) * 4096 + Math.floor(z / 24);
  }

  private cerca(x: number, z: number, r: number, f: (u: UnidadGuerra) => boolean): UnidadGuerra[] {
    const out: UnidadGuerra[] = [];
    for (let i = Math.floor((x - r) / 24); i <= Math.floor((x + r) / 24); i++)
      for (let j = Math.floor((z - r) / 24); j <= Math.floor((z + r) / 24); j++)
        for (const u of this.celdas.get(i * 4096 + j) ?? []) if (u.descansa === 0 && (u.x - x) ** 2 + (u.z - z) ** 2 <= r * r && f(u) && this.porId.has(u.id)) out.push(u);
    return out;
  }

  private masCerca(x: number, z: number, r: number, bando: number, f: (o: UnidadGuerra) => boolean = () => true): UnidadGuerra | undefined {
    let mejor: UnidadGuerra | undefined;
    let dm = Infinity;
    // (who is farther than the one already found is not even asked: `f` may look for a wall between)
    this.cerca(x, z, r, (u) => {
      const d = (u.x - x) ** 2 + (u.z - z) ** 2;
      if (d < dm && !this.aliados(u.bando, bando) && f(u) && this.porId.has(u.id)) (dm = d), (mejor = u);
      return false;
    });
    return mejor;
  }

  /** A side that is out leaves its buildings standing, out of the game. */
  enPie(e: EdificioGuerra): boolean {
    return !this.bandos[e.bando]!.fuera;
  }

  /** The nearest place outside every building. */
  private fueraDe(q: { x: number; z: number }): { x: number; z: number } {
    for (const e of this.edificios) {
      const d = Math.hypot(q.x - e.x, q.z - e.z) || 0.01;
      const r = radioDe(e.tipo) + AIRE.muro + 0.8;
      if (d < r) return { x: e.x + ((q.x - e.x) / d) * r, z: e.z + ((q.z - e.z) / d) * r };
    }
    return q;
  }

  private dentro(x: number, z: number): { x: number; z: number } {
    const d = Math.hypot(x, z);
    const k = d > this.radio ? this.radio / d : 1;
    return { x: x * k, z: z * k };
  }

  /** Whether it can pay for a building, a step, a level of hardness or a tier: with what it has and, for what it lacks, with money. */
  private alcanzaPara(b: BandoGuerra, p: Precio): Permiso<Recurso> {
    const k = falta(b.recursos, p);
    return k && this.compra(b, p) > b.dinero ? no(k) : SI;
  }

  /** Pays for a work; what it lacks is bought outside (`suple`). */
  private pagaObra(b: BandoGuerra, p: Precio): void {
    b.dinero -= suple(b.recursos, p);
    this.paga(b, Object.fromEntries(GASTABLES.map((k) => [k, Math.min(Math.max(0, b.recursos[k]), p[k] ?? 0)])));
  }

  private paga(b: BandoGuerra, p: Precio): void {
    for (const k of GASTABLES) b.recursos[k] -= p[k] ?? 0;
  }

  private levantar(b: BandoGuerra, tipo: string, solar: number, obra: number): EdificioGuerra {
    const en = solar < 0 ? b : this.solar(b, solar);
    const total = edificio(tipo)!.solidez;
    const e: EdificioGuerra = { id: this.siguiente++, bando: b.id, tipo, solar, x: en.x, z: en.z, solidez: obra >= 1 ? total : total * 0.1, obra, contratados: 0, horaPagada: 0, visitas: 0, proximo: 0, calma: 99, paso: 1, dureza: 1, enCola: [], quiere: 0, relevos: 0 };
    this.edificios.push(e);
    this.porId.set(e.id, { e });
    return e;
  }

  /** In front of the building it comes out of (or the main one), on the side of the field's middle. */
  private puerta(b: BandoGuerra, casa: string | undefined, i: number): { x: number; z: number } {
    const e = this.edificios.find((o) => o.bando === b.id && o.tipo === casa && o.obra >= 1);
    const en = e ?? b;
    const r = (e ? radioDe(e.tipo) : RADIO.principal) + 3;
    const a = Math.atan2(-en.z, -en.x) + ((i % 7) - 3) * 0.22;
    return { x: en.x + Math.cos(a) * r, z: en.z + Math.sin(a) * r };
  }

  private nace(b: BandoGuerra, n: Nivel, para: Rol | undefined, i: number, jefe?: number, heroe?: Heroe, rota = !para): UnidadGuerra {
    const roles = sabiendo(n === 2 ? ROL.maestro : 1);
    const profesion = para ?? siguienteRol(this.companeros({ bando: b.id }), roles);
    const en = this.puerta(b, heroe ? this.sede(b) : this.casa(b, n, profesion, jefe), i);
    const especie = n === 2 && !heroe ? especieDeMaestro(b.vencidos, this.siguiente) : undefined;
    // A Wendigo arrives as anyone does, at the first level, and grows (Berón 2026-12-30).
    const secundario = n === 5 ? nuevoHeroe(santuarioGuerra(b.santuario)?.jefes?.[jefe ?? 0]?.modelo ?? "") : undefined;
    // The others, at the level of their line.
    const miembro = heroe || secundario ? undefined : nuevoHeroe("", HEROE.ritmo, n);
    const u: UnidadGuerra = { id: this.siguiente++, bando: b.id, clase: n, nivel: secundario ? 1 : n, profesion, roles, rota, jornada: 0, horas: horasNuevas(reparte(this.siguiente) * HORARIO.trabajoH * 0.5), ...(especie ? { especie } : {}), ...en, yaw: Math.atan2(-en.x, -en.z), energia: 0, orden: { tipo: "quieto" }, descansa: 0, andando: false, proximo: 0, calma: 99, hechizos: [], listos: {}, conjura: 0, ...(jefe === undefined ? {} : { jefe }), ...(heroe ? { heroe } : {}), ...(secundario ? { secundario } : {}), ...(miembro ? { miembro } : {}), ...(n === 4 && jefe === CATASTROFE ? { forma: NACE } : {}) };
    this.repasaHechizos(u);
    u.energia = this.lleno(u);
    this.unidades.push(u);
    this.porBando = [];
    this.porId.set(u.id, { u });
    if (this.nuevoMaestro(b.id)) this.esDeLaRaza(u, b);
    return u;
  }

  /** The side's population: used (queues too) and cap. */
  gente(b: BandoGuerra): ReturnType<typeof poblacion> {
    return poblacion(this.comoBando(b));
  }
}

/**
 * The species a master is born of (Berón 2026-12-30 11:24: «los maestros nacen de los animales vencidos/domesticados,
 * por lo cual son locales y no dependen del santuario, de momento los maestros nacen random con las especies
 * conquistadas»): one of the animals its side has beaten on the map, whatever their biome, by a chance that repeats
 * (`suerte`, the master's id). A chimera and an abomination are mixes, no species to be born of (ours). None beaten, none.
 */
export function especieDeMaestro(vencidos: readonly string[], suerte: number): string | undefined {
  const animales = vencidos.filter(esAnimal);
  return animales[Math.floor(azar(suerte, animales.length) * animales.length)];
}
/** Whether what a side has beaten is an animal of the map, and not one of its mixes (a chimera, an abomination). */
export const esAnimal = (especie: string): boolean => !quimera(especie) && !abominacion(especie);

/** Every building a side may raise, in the catalogue's order, and every level it may recruit. */
/** What a side may build: not its cores, which stand from the start. */
export const OBRAS = EDIFICIOS.filter((e) => !esNucleo(e.id)).map((e) => e.id);
export const NIVELES_GUERRA = NIVELES.filter((n) => n.edificio).map((n) => n.nivel);
