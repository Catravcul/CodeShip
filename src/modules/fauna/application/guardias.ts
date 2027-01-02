import type { LevelId } from "@modules/levels/data/levels";
import type { Personaje } from "@modules/tasks/application/personajes";
import { alCostado, aSuCostado, enEstela, recibe, type Aprendiz, type Bola, type CosaGuardada, type Costado, type Guardia } from "../domain/guardia";
import { ESCALA_EMBLEMA } from "../domain/emblema";
import { EMBLEMA_S1 } from "@modules/sanctuary-one/application/personajes";
import { ADULTO_M as CERDO_ADULTO, RECIEN_NACIDO_M as CERDO_NACE } from "@modules/sanctuary-one/domain/cerdo";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { EMBLEMA_ANIMAL_S2, EMBLEMA_ANIMAL_S3, EMBLEMA_FONDO_S2, EMBLEMA_ISLA_S3 } from "@modules/aerial-sanctuary/application/personajes";
import { LARGO_ABEJA, esferaAbeja } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { BORRON_REAL, NIDO_BORRON, NIDO_PALOMA, PALOMA_REAL } from "@modules/aerial-sanctuary/data/emblemas-segunda-parte";
import { ANCHO_LIMULO, NACIDAS_LIMULO, adultoLimulo } from "@modules/aerial-sanctuary/domain/limulo";
import { lugaresS2 } from "@modules/aerial-sanctuary/data/emblema-s2";
import { alturaFosa } from "@modules/aerial-sanctuary/domain/terreno-fosa";
import { censoS1, EMBLEMA_AREA2_S1, GUARDIANES_S1, GUARDIAN_AREA2_S1, PROTECTOR_S1, GUARDIAN_DE_EMBLEMA_S1, type GuardianS1Id } from "@modules/sanctuary-one/application/personajes";
import { EMBLEMA_SABANA, GUARDIAN_SABANA, censoSabana } from "@modules/sabana/application/personajes";
import { ENCUENTRO_PANGOLIN, TORMENTA_SABANA, rondaDragonSabMap } from "@modules/sabana/domain/guardian";
import { EMBLEMA_POLO, GUARDIAN_POLO, censoPolo } from "@modules/polo/application/personajes";
import { ESFERA_MORSA, MORSA_REAL, dragonHieloEn, rondaDragonPolo } from "@modules/polo/data/dragon-hielo";
import { GUARDIAN_OASIS, censoOasis } from "@modules/oasis/application/personajes";
import { guardiaDragonOasis } from "@modules/oasis/application/guardia";
import { GUARDIAN_TIERRA, censoTierra } from "@modules/earth-medium/application/personajes";
import { FIN_NIEBLA, VUELTA_TIRANO_S, cuerpoTirano } from "@modules/earth-medium/domain/guardian";
import { PANGOLIN_REAL } from "@modules/sanctuary-one/data/sabana-serengeti";
import { CICLO_WENDIGO, huellaWendigo } from "@modules/sanctuary-one/domain/wendigo";
import { AREA2_S1, guardiaGigante, vientreArea } from "@modules/sanctuary-one/data/segunda-area";
import { censoS2, censoS3, GUARDIAN_FONDO_S2, GUARDIAN_ISLA_S3, PROTECTOR_S2, PROTECTOR_S3 } from "@modules/aerial-sanctuary/application/personajes";
import { LOBES, RECORRIDO_ANACONDA, TOWERS, BASE, WATER_Y } from "@modules/sanctuary-one/data/site";
import { trunkHalfOf } from "@modules/sanctuary-one/data/paso";
import { DRIFT, landscape } from "@modules/sanctuary-one/data/paisaje";
import { DERIVA, VARADO, bergHalf } from "@modules/sanctuary-one/data/iceberg";
import { LOMO, NADA_ANACONDA, anilloBailando } from "@modules/sanctuary-one/domain/anaconda";
import { TREE } from "@modules/aerial-sanctuary/data/facts";
import { ESFERA } from "@modules/aerial-sanctuary/data/esfera";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { obstaculosVuelo } from "@modules/aerial-sanctuary/data/montana";
import { COMPUERTAS_S2, dondeCompuerta } from "@modules/aerial-sanctuary/data/compuertas";
import { guardaKraken, libreEnNave, rondaKraken } from "@modules/aerial-sanctuary/data/ronda-kraken";
import { ANACONDA_JUEGO, TALLA_KRAKEN, VEL_KRAKEN, aprendizDelKraken, bolasKraken, enRonda, krakenEnRonda, type KrakenEnNave } from "@modules/aerial-sanctuary/domain/kraken";
import { obstaculosFondo, rondaIchthyotitan } from "@modules/aerial-sanctuary/data/ichthyotitan";
import { obstaculosReino, rondaDragon } from "@modules/aerial-sanctuary/data/dragon";
import { obstaculosIsla, rondaQuetzal } from "@modules/aerial-sanctuary/data/quetzalcoatlus";
import { buildMolinos } from "@modules/aerial-sanctuary/data/molinos-arbol";
import { columnasIsla } from "@modules/aerial-sanctuary/data/columnas-reino";
import { estadoDragon, puntosDragon, type Obstaculo, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";

/**
 * THE REGISTER OF GUARDS (D166, T124; fauna/domain/guardia.ts): one entry per protector of «Personajes», keyed by its row's
 * id, built from what is in its sanctuary (never by hand: if a place moves, the guard is checked against it as it is).
 * `CENSOS` holds every level's «Personajes» (a `LevelId` each: a new sanctuary does not compile without its entry), so
 * the common test (guardias.test.ts) finds every protector, today's and those to come (the 8, the Sun's, T125), and fails
 * if one has no guard.
 */
export const CENSOS: Readonly<Record<LevelId, (() => readonly Personaje[]) | null>> = {
  terrestre: () => [...censoS1(), ...censoSabana(), ...censoPolo(), ...censoTierra()],
  marino: () => censoS2(),
  aereo: () => censoS3(),
  subterraneo: () => censoOasis(),
  nucleo: null,
  espacio: null,
  // The 8 (the Sun, T125) has no protector yet (pendientes I7): its census goes here with the first one.
  sol: null,
};

/** Every protector of every sanctuary's «Personajes». */
export const protectores = (): Personaje[] => Object.values(CENSOS).flatMap((c) => (c ? c() : [])).filter((p) => p.clase === "protector");

/** A guard on a level round (the dragon's planRonda: the dragon, the Quetzalcoatlus, the Ichthyotitan), its things on the plan. */
function guardiaEnRonda(protector: string, donde: string, R: RondaDragon, obs: readonly Obstaculo[], guarda: readonly Obstaculo[]): Guardia {
  // A lap at its slowest, and its whole day.
  const cicloS = (2 * Math.PI * R.radio) / R.velocidadDescanso + R.rondaS + R.descansoS;
  return {
    protector,
    donde,
    cicloS,
    // (On its scene's clock: the scene draws it at `estadoDragon(R, t)`, and its emblem, in its wake, at the same `t`;
    // before t = 0 it was already on its round. Revisión O11: before, a cycle ahead, kilometres from its emblem.)
    cuerpo: (t) => puntosDragon(R, estadoDragon(R, t)).map((p) => ({ ...p, r: 0 })),
    // Each thing it rounds, at its round's height (its round is level: how near, on the plan).
    guarda: guarda.map((o): CosaGuardada => ({ id: o.id, c: { x: o.x, y: R.altura, z: o.z }, r: o.r })),
    cerca: R.largo,
    choca: (b) => obs.find((o) => Math.hypot(b.x - o.x, b.z - o.z) < o.r + b.r)?.id,
    linea: (t) => estadoDragon(R, t).en,
    // O16: its body is a line of points: its young keeps clear of its half width.
    grosor: R.ancho / 2,
  };
}

/** The new savanna's dragon: round its dust storm (sabana/domain/guardian.ts). */
function guardiaDragonSabana(): Guardia {
  const obs = [TORMENTA_SABANA];
  return guardiaEnRonda(GUARDIAN_SABANA.id, "la Sabana, por fuera de su tormenta de polvo", rondaDragonSabMap(), obs, obs);
}

/** The pole's ice dragon: round the ventisca; in its rest it sits on its floe, looking at the pole (polo/data/dragon-hielo.ts). */
function guardiaDragonHielo(): Guardia {
  const R = rondaDragonPolo();
  const obs = [{ id: R.ocupado.id, x: R.centro.x, z: R.centro.z, r: R.ocupado.r }];
  return {
    ...guardiaEnRonda(GUARDIAN_POLO.id, "el polo, por fuera de su ventisca", R, obs, obs),
    cuerpo: (t) => dragonHieloEn(R, t).puntos.map((p) => ({ ...p, r: 0 })),
    linea: (t) => dragonHieloEn(R, t).en,
    rumbo: (t) => {
      const { mira } = dragonHieloEn(R, t);
      return { x: Math.sin(mira), y: 0, z: Math.cos(mira) };
    },
  };
}

/** What the 1's guardian rounds (the caps) and what stands in its sea (the trees' bases, the two icebergs, the caps). */
function marDelS1(): { guarda: CosaGuardada[]; obs: Obstaculo[] } {
  const caps = new Map<string, { x: number; z: number; r: number }[]>();
  for (const l of LOBES) if (l.r > 0) caps.set(l.name.split(":")[0]!, [...(caps.get(l.name.split(":")[0]!) ?? []), l]);
  const guarda: CosaGuardada[] = [...caps].map(([id, ls]) => {
    const c = { x: ls.reduce((s, l) => s + l.x, 0) / ls.length, y: WATER_Y, z: ls.reduce((s, l) => s + l.z, 0) / ls.length };
    return { id: `casquete ${id}`, c, r: Math.max(...ls.map((l) => Math.hypot(l.x - c.x, l.z - c.z) + l.r)) };
  });
  // What stands in the sea (s1-anaconda.ts's OBSTACULOS): the trees' bases and trunks, the icebergs, the caps.
  const obs: Obstaculo[] = [];
  const base = (t: (typeof TOWERS)[number]) => (trunkHalfOf(t) + TREE.wall.value + BASE.walk) * Math.SQRT2;
  for (const t of TOWERS) obs.push({ id: `árbol ${t.id}`, x: t.x, z: t.z, r: base(t) });
  const v = landscape().find((q) => q.model === VARADO.id);
  if (v) obs.push({ id: "iceberg varado", x: v.x, z: v.z, r: bergHalf(VARADO) });
  for (let k = 0; k <= 8; k++) obs.push({ id: "iceberg a la deriva", x: DRIFT.a.x + ((DRIFT.b.x - DRIFT.a.x) * k) / 8, z: DRIFT.a.z + ((DRIFT.b.z - DRIFT.a.z) * k) / 8, r: bergHalf(DERIVA) });
  for (const g of guarda) obs.push({ id: g.id, x: g.c.x, z: g.c.z, r: g.r });
  return { guarda, obs };
}

/** THE ANACONDA (the 1): round the caps, out beyond the tree-buildings and the icebergs (data/site.ts RECORRIDO_ANACONDA), dancing (O10). */
function guardiaAnaconda(): Guardia {
  const ring = RECORRIDO_ANACONDA;
  const T = ANACONDA_JUEGO;
  const y = WATER_Y + LOMO - T.grosor / 2;
  const { guarda, obs } = marDelS1();
  const a0 = 0;
  return {
    protector: GUARDIANES_S1.anaconda.id,
    donde: "los casquetes (alrededor de ellos y de los edificios-árbol)",
    cicloS: (2 * Math.PI * ring.r) / NADA_ANACONDA,
    // O10: her body as she dances on her ring (her S and her head raised now and then; domain/anaconda.ts), as in her scene.
    cuerpo: (t) => {
      const a = a0 + (NADA_ANACONDA * t) / ring.r;
      return anilloBailando(a, ring, y, T.largo, T.grosor / 2, T.cabezaLargo).map((p) => ({ ...p, r: T.grosor / 2 }));
    },
    guarda,
    cerca: T.largo,
    choca: (b) => obs.find((o) => Math.hypot(b.x - o.x, b.z - o.z) < o.r + b.r)?.id,
  };
}

/**
 * R9: THE WENDIGO (the 1): it walks the anaconda's ring (domain/wendigo.ts), its feet's track on the sea its body here
 * (what the pigs follow); it flies too (the magnate grimorio), over the same ring: the guard is its plan.
 */
function guardiaWendigo(): Guardia {
  const { guarda, obs } = marDelS1();
  return {
    protector: GUARDIANES_S1.wendigo.id,
    donde: "los casquetes (alrededor de ellos y de los edificios-árbol), andando por el mar",
    cicloS: CICLO_WENDIGO,
    cuerpo: (t) => huellaWendigo(t),
    guarda,
    cerca: 3000,
    choca: (b) => obs.find((o) => Math.hypot(b.x - o.x, b.z - o.z) < o.r + b.r)?.id,
  };
}
/** R9: the 1's guardians that can receive its emblem (application/personajes.ts `GUARDIAN_DE_EMBLEMA_S1` picks one). */
const GUARDIAS_S1: Readonly<Record<GuardianS1Id, () => Guardia>> = { wendigo: guardiaWendigo, anaconda: guardiaAnaconda };

/** THE COLOSSAL TYRANNOSAUR (earth medio): on foot round the whole sanctuary, past its fog. */
function guardiaTirano(): Guardia {
  return {
    protector: GUARDIAN_TIERRA.id,
    donde: "earth medio entero, por las colinas de fuera de la niebla",
    cicloS: VUELTA_TIRANO_S,
    cuerpo: cuerpoTirano,
    guarda: [{ id: "el santuario", c: { x: 0, y: 0, z: 0 }, r: FIN_NIEBLA }],
    cerca: 3000,
    choca: (b) => (Math.hypot(b.x, b.z) < FIN_NIEBLA + b.r ? "la niebla del borde" : undefined),
  };
}

/** THE KRAKEN (the 2): its round through the whole ship (D166, data/ronda-kraken.ts). */
function guardiaKraken(): Guardia {
  const R = rondaKraken();
  const L = buildLayout(1);
  const tuneles = L.areas.filter((a) => /compuerta-.*:tunel$|^planta-nuclear:compuerta$/.test(a.id));
  const obst = obstaculosVuelo(L);
  const C = ESFERA.centre;
  const puertas = COMPUERTAS_S2.map((g) => ({ id: g.id, ...dondeCompuerta({ ...C, r: ESFERA.r }, g) }));
  return {
    protector: PROTECTOR_S2,
    donde: "toda la nave: el plano de los planetas, las burbujas de pisos, el Sol, las compuertas y la cuna del emblema",
    cicloS: R.largo / VEL_KRAKEN,
    cuerpo: (t) => bolasKraken(krakenEnRonda(R, VEL_KRAKEN * t, t, 1)),
    guarda: guardaKraken(tuneles),
    cerca: TALLA_KRAKEN.total / 4,
    linea: (t) => enRonda(R, VEL_KRAKEN * t).p,
    // K2: its young by its own wake (the scene's, s2-emblema.ts): the adult's, worked out once, for every size.
    estela: (largo, ancho) => (t) => aprendizDelKraken(R, VEL_KRAKEN * t, largo, ancho, TALLA_KRAKEN, { largo: adultoLimulo(), ancho: ANCHO_LIMULO * adultoLimulo() }).bolas,
    choca: (b: Bola) => {
      if (!libreEnNave(b, b.r)) return "la nave (su pared, el Sol y los planetas, el agujero negro o el eje)";
      return obst.find((o) => Math.hypot(b.x - o.c.x, b.y - o.c.y, b.z - o.c.z) < o.r + b.r)?.id ?? puertas.find((g) => Math.hypot(b.x - g.x, b.y - g.y, b.z - g.z) < b.r + 40)?.id ?? tuneles.find((t) => Math.hypot(b.x - t.centre.x, b.y - t.centre.y, b.z - t.centre.z) < b.r + Math.hypot(t.half.x, t.half.y, t.half.z))?.id;
    },
  };
}

/** THE REGISTER: a guard for every protector's row. */
export const GUARDIAS: Readonly<Record<string, () => Guardia>> = {
  [PROTECTOR_S1.id]: GUARDIAS_S1[GUARDIAN_DE_EMBLEMA_S1],
  // K7: the 1's second area (data/segunda-area.ts; today the Serengeti's deinothere), round everything in it.
  [GUARDIAN_AREA2_S1.id]: () => guardiaGigante(AREA2_S1, GUARDIAN_AREA2_S1.id),
  [GUARDIAN_SABANA.id]: guardiaDragonSabana,
  [GUARDIAN_OASIS.id]: guardiaDragonOasis,
  [GUARDIAN_TIERRA.id]: guardiaTirano,
  [GUARDIAN_POLO.id]: guardiaDragonHielo,
  [PROTECTOR_S2]: guardiaKraken,
  [GUARDIAN_FONDO_S2]: () => guardiaEnRonda(GUARDIAN_FONDO_S2, "la cuenca del fondo de la fosa", rondaIchthyotitan(), obstaculosFondo(), obstaculosFondo().filter((o) => o.id !== "cuenca")),
  [PROTECTOR_S3]: () => {
    const L = buildLayout(1.5, "nubes");
    const M = buildMolinos("reino", 1.5);
    return guardiaEnRonda(PROTECTOR_S3, "las hélices de los molinos del reino", rondaDragon(L, M), obstaculosReino(L, M), M.mecanismos.map((m) => ({ id: m.id, x: m.hub.x, z: m.hub.z, r: m.rotorR })));
  },
  [GUARDIAN_ISLA_S3]: () => {
    const M = buildMolinos("isla", 1.5, columnasIsla(1.5));
    const obs = obstaculosIsla(M);
    return guardiaEnRonda(GUARDIAN_ISLA_S3, "las columnas de los molinos de la isla", rondaQuetzal(M), obs, obs);
  },
};

const HECHAS = new Map<string, Guardia>();
/** A protector's guard, built once (it builds its sanctuary's layout: in a scene, once is enough). */
export function guardiaDe(protector: string): Guardia {
  let g = HECHAS.get(protector);
  if (!g) HECHAS.set(protector, (g = GUARDIAS[protector]!()));
  return g;
}

/** Every emblem of every sanctuary's «Personajes» in its animal form: one per area (D172, «por ahora un emblema por área»). */
export const emblemasAdultos = (): Personaje[] => Object.values(CENSOS).flatMap((c) => (c ? c() : [])).filter((p) => p.clase === "emblema" && p.forma === "animal");

type P3 = { readonly x: number; readonly y: number; readonly z: number };
/**
 * K2 (Berón 2026-12-15 16:55; before, D172/J3, only in its free time): THE PAIRS, PROTECTOR AND EMBLEM, OF EACH AREA.
 * Each emblem's protector receives it at its birth by its womb (its first contact: it «le hace de madre») and takes it
 * along on its guard, in its wake, from its newborn size to its adult one. To change a protector or an emblem of an
 * area, change its pair here (K7: the 1's second area may take the anaconda): the common test (guardias.test.ts) reads
 * whatever is here, and fails for an emblem of «Personajes» without its pair.
 */
export interface Pareja {
  /** Its protector's row in «Personajes» (its guard: `GUARDIAS`). */
  readonly protector: string;
  /** Where it leaves its womb when it is born, in its protector's guard's world (m). */
  readonly vientre: () => P3;
  /** Its length at birth and grown (m), and how wide (share of its length; ours). */
  readonly nace: number;
  readonly adulto: number;
  readonly ancho: number;
  /** O2: how far it turns at play round its place in the wake (share of its length; default `JUEGO.radio`; 0, it only follows). */
  readonly juega?: number;
  /** O2: it goes on the ground (it plays to either side, never up). */
  readonly suelo?: boolean;
  /**
   * O16: it goes in its protector's wake (`enEstela`), not at its side: the 1's pigs, in a row behind the anaconda,
   * already ~40–80 m from her skin (and she waits for them under the water: O8).
   */
  readonly enFila?: boolean;
  /** O16: it plays by its protector's first ball, not by the one ahead (the kraken's mantle: its arms sweep all round). */
  readonly porLaPrimera?: boolean;
  /**
   * O16: where by its head it plays (`aSuCostado`, the first clean of its left, right, over, under and ahead, found once
   * here: its scene does not search it; the common test checks it keeps clear and close at every size).
   */
  readonly costado?: Costado;
}

/** The island's dove's nest (data/emblemas-segunda-parte.ts NIDO_PALOMA; as aerial-sanctuary.ts places it): its ledge. */
const nidoPaloma = (): P3 => {
  const p = buildLayout(1.5, "nubes").graph.points.find((q) => q.id === NIDO_PALOMA.punto);
  if (!p) throw new Error(`sin el punto ${NIDO_PALOMA.punto}`);
  return { x: p.x + NIDO_PALOMA.dx, y: p.y + NIDO_PALOMA.repisa.alto, z: p.z + NIDO_PALOMA.dz };
};

/** THE REGISTER OF PAIRS: one per emblem's animal row (the common test fails if one has none). */
export const PAREJAS: Readonly<Record<string, Pareja>> = {
  // The 1: the pig, born in the water globe; it falls to the sea, where its guardian waits for it (R9: the Wendigo,
  // kneeling with its hand under the sphere; `GUARDIAN_DE_EMBLEMA_S1` swaps it back to the anaconda).
  [EMBLEMA_S1.id]: { protector: PROTECTOR_S1.id, vientre: () => ({ x: GLOBE.x, y: WATER_Y, z: GLOBE.z }), nace: CERDO_NACE, adulto: CERDO_ADULTO, ancho: 0.35, juega: 0, enFila: true },
  // K7: the 1's second area: the pangolin, born in its burrow; the deinothere comes by it and takes it along.
  [EMBLEMA_AREA2_S1.id]: { protector: GUARDIAN_AREA2_S1.id, vientre: () => vientreArea(AREA2_S1), nace: AREA2_S1.emblema.criaM.value * ESCALA_EMBLEMA, adulto: AREA2_S1.emblema.largoM.value * ESCALA_EMBLEMA, ancho: 0.4, juega: 0.3, suelo: true, costado: { lado: 1, mas: 0 } },
  // The new savanna: the pangolin, out of its sphere over the dragon's round; it flies by the dragon's head.
  [EMBLEMA_SABANA.id]: { protector: GUARDIAN_SABANA.id, vientre: () => ENCUENTRO_PANGOLIN, nace: PANGOLIN_REAL.criaM.value * ESCALA_EMBLEMA, adulto: PANGOLIN_REAL.largoM.value * ESCALA_EMBLEMA, ancho: 0.4, costado: { lado: -1, mas: 10 } },
  // The pole: the walrus, out of its sphere over the dragon's round; it swims in the air by the ice dragon's head.
  [EMBLEMA_POLO.id]: { protector: GUARDIAN_POLO.id, vientre: () => ESFERA_MORSA, nace: MORSA_REAL.criaM * ESCALA_EMBLEMA, adulto: MORSA_REAL.largoM * ESCALA_EMBLEMA, ancho: 0.4, juega: 0.3, costado: { lado: -1, mas: 10 } },
  // The 2's ship: the horseshoe crab, born in the black hole; the kraken waits by it. O16: it plays ahead of its mantle
  // (the kraken swims mantle first, its arms sweeping behind and round).
  [EMBLEMA_ANIMAL_S2]: { protector: PROTECTOR_S2, vientre: () => lugaresS2().cuna.c, nace: NACIDAS_LIMULO[0]!.real * ESCALA_EMBLEMA, adulto: adultoLimulo(), ancho: ANCHO_LIMULO, juega: 0.08, porLaPrimera: true, costado: { lado: 0, mas: 0 } },
  // The 2's floor: the blobfish, born in its nest on the sediment.
  [EMBLEMA_FONDO_S2]: { protector: GUARDIAN_FONDO_S2, vientre: () => ({ x: NIDO_BORRON.x, y: alturaFosa(NIDO_BORRON.x, NIDO_BORRON.z), z: NIDO_BORRON.z }), nace: BORRON_REAL.larvaM.value * ESCALA_EMBLEMA, adulto: BORRON_REAL.largoM.value * ESCALA_EMBLEMA, ancho: 0.5, costado: { lado: 1, mas: 0 } },
  // The 3's kingdom: the bee, out of its sphere already grown (a bee is born an adult: pupa-abeja.md).
  [EMBLEMA_ANIMAL_S3]: { protector: PROTECTOR_S3, vientre: () => esferaAbeja(), nace: LARGO_ABEJA, adulto: LARGO_ABEJA, ancho: 0.35, costado: { lado: 1, mas: 0 } },
  // The 3's island: the rock dove, born in its nest on a cornice.
  [EMBLEMA_ISLA_S3]: { protector: GUARDIAN_ISLA_S3, vientre: nidoPaloma, nace: PALOMA_REAL.pichonM.value * ESCALA_EMBLEMA, adulto: PALOMA_REAL.largoM.value * ESCALA_EMBLEMA, ancho: 0.4, costado: { lado: 1, mas: 0 } },
};

/** K2: where (when in its guard's cycle) its protector receives it, and how near its womb it comes then. */
export const recepcionDe = (emblema: string): { readonly t: number; readonly d: number } => {
  const e = PAREJAS[emblema]!;
  return recibe(GUARDIAS[e.protector]!(), e.vientre());
};

/**
 * O2 (Berón 2026-12-16 17:37: «juegan con los emblemas cuando se les unen»): AT PLAY. In its protector's wake it does not
 * just trail behind: it corkscrews round its place there (`JUEGO`: a turn every `vueltaS` s, out to `radio` of its own
 * length, to one side and over and under), as a young one plays about its mother; the protector's own dance
 * (aerial-sanctuary/domain/dragon.ts BaileRonda) carries both. Nuestro.
 */
export const JUEGO = { vueltaS: 24, radio: 0.6 } as const;

/** Its body `cuerpo` at play: the whole of it turned `JUEGO.radio × largo` round where it would be, side and up. */
export const jugando = (cuerpo: (t: number) => readonly Bola[], largo: number, radio: number = JUEGO.radio, suelo = false) => (t: number): Bola[] => {
  const B = cuerpo(t);
  if (!radio) return [...B];
  const a = B[0]!;
  const z = B[B.length - 1]!;
  const dx = a.x - z.x;
  const dz = a.z - z.z;
  const h = Math.hypot(dx, dz) || 1;
  const f = (2 * Math.PI * t) / JUEGO.vueltaS;
  const r = radio * largo;
  const ox = (-dz / h) * Math.cos(f) * r;
  const oz = (dx / h) * Math.cos(f) * r;
  const oy = suelo ? 0 : Math.sin(f) * r;
  return B.map((b) => ({ x: b.x + ox, y: b.y + oy, z: b.z + oz, r: b.r }));
};

/** Its round in its protector's wake over its guard's cycle at `largo` m (its protector's own wake, or `enEstela`), at play (O2); `atras` m farther back (K2: one behind another). */
export function aprendizDe(emblema: string, largo: number = PAREJAS[emblema]!.adulto, atras = 0): Aprendiz {
  const e = PAREJAS[emblema]!;
  const g = guardiaDe(e.protector);
  const ancho = e.ancho * largo;
  // (Its play's reach farther back, so turning it still keeps clear of its protector.)
  const juega = e.juega ?? JUEGO.radio;
  // O16 (Berón 2026-12-16 21:41: «los emblemas deben estar CERCA»): at its protector's side, by its head, playing; the
  // pigs alone in its wake (`enFila`).
  if (!e.enFila) {
    const c = aSuCostado(g, largo, ancho, juega * largo, atras, e.suelo, e.porLaPrimera, undefined, e.costado);
    return { emblema, protector: e.protector, largo, cuerpo: jugando(c.cuerpo, largo, juega, e.suelo), costado: c.costado };
  }
  const cuerpo = g.estela && !atras ? g.estela(largo, ancho) : enEstela(g, largo, ancho, undefined, undefined, atras + juega * largo).cuerpo;
  return { emblema, protector: e.protector, largo, cuerpo: jugando(cuerpo, largo, juega, e.suelo) };
}

const ESTELAS = new Map<string, Aprendiz>();
/**
 * O1 (Berón 2026-12-16 17:37: «el emblema del fondo marino no viaja con el guardián… ¿tenemos un guard para asegurar que
 * los emblemas sigan al guardián?»): AN EMBLEM IN ITS SCENE goes by this, the same wake the common test checks
 * (`aprendizDe`), worked out once per size (to 2 % of its length: a growing one steps through them) and kept. The scene
 * test `emblemas-en-escena.test.ts` fails if a scene places an emblem of `PAREJAS` without it.
 */
export function enLaEstela(emblema: string, largo: number = PAREJAS[emblema]!.adulto, atras = 0): Aprendiz {
  const e = PAREJAS[emblema]!;
  const paso = Math.max(1, 0.02 * e.adulto);
  const L = Math.max(e.nace, Math.min(e.adulto, Math.round(largo / paso) * paso));
  const k = `${emblema}|${L}|${Math.round(atras)}`;
  let a = ESTELAS.get(k);
  if (!a) ESTELAS.set(k, (a = aprendizDe(emblema, L, atras)));
  return a;
}

/**
 * O16: the 2's crab of `largo` m by the kraken as its scene has it now (`K`: domain/kraken.ts krakenEnRonda, going to
 * the cradle too), on its pair's side (ahead of its mantle) and off its arms (`alCostado`); head first. The scene
 * (s2-emblema.ts) and the scene test (emblemas-en-escena.test.ts) both go by this.
 */
export function juntoAlKraken(K: KrakenEnNave, largo: number): Bola[] {
  const e = PAREJAS[EMBLEMA_ANIMAL_S2]!;
  const B = bolasKraken(K);
  return alCostado(B[0]!, K.rumbo, B[0]!.r, largo, e.ancho * largo, e.costado ?? { lado: 0, mas: 0 }, (e.juega ?? 0) * largo, 0, 3, undefined, B);
}

/** Where a body of balls (head first) is and where it heads: its middle, its heading on the plan (rad, from +z towards +x) and its pitch (rad, + nose up). */
export function poseDeBolas(B: readonly Bola[]): { readonly x: number; readonly y: number; readonly z: number; readonly rumbo: number; readonly cabeceo: number } {
  const a = B[0]!;
  const z = B[B.length - 1]!;
  const m = B[Math.floor(B.length / 2)]!;
  const dx = a.x - z.x;
  const dy = a.y - z.y;
  const dz = a.z - z.z;
  return { x: m.x, y: m.y, z: m.z, rumbo: Math.atan2(dx, dz), cabeceo: Math.atan2(dy, Math.hypot(dx, dz) || 1) };
}
