import type { LevelId } from "@modules/levels/data/levels";
import type { Personaje } from "@modules/tasks/application/personajes";
import { enEstela, franjaLibre, type Aprendiz, type Bola, type CosaGuardada, type Franja, type Guardia } from "../domain/guardia";
import { ESCALA_EMBLEMA } from "../domain/emblema";
import { EMBLEMA_S1 } from "@modules/sanctuary-one/application/personajes";
import { ADULTO_M as CERDO_ADULTO } from "@modules/sanctuary-one/domain/cerdo";
import { JORNADA_CERDO } from "@modules/sanctuary-one/domain/cerdo-miembro";
import { EMBLEMA_ANIMAL_S2, EMBLEMA_ANIMAL_S3, EMBLEMA_FONDO_S2, EMBLEMA_ISLA_S3 } from "@modules/aerial-sanctuary/application/personajes";
import { JORNADA_MAESTRO } from "@modules/aerial-sanctuary/data/maestros";
import { JORNADA_ABEJA } from "@modules/aerial-sanctuary/domain/abeja-miembro";
import { LARGO_ABEJA } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { BORRON_REAL, PALOMA_REAL } from "@modules/aerial-sanctuary/data/emblemas-segunda-parte";
import { adultoLimulo } from "@modules/aerial-sanctuary/domain/limulo";
import { PASO_ARRIBA } from "@modules/aerial-sanctuary/data/fondo-marino";
import { censoS1, PROTECTOR_S1 } from "@modules/sanctuary-one/application/personajes";
import { censoS2, censoS3, GUARDIAN_FONDO_S2, GUARDIAN_ISLA_S3, PROTECTOR_S2, PROTECTOR_S3 } from "@modules/aerial-sanctuary/application/personajes";
import { LOBES, RECORRIDO_ANACONDA, TOWERS, BASE, WATER_Y } from "@modules/sanctuary-one/data/site";
import { trunkHalfOf } from "@modules/sanctuary-one/data/paso";
import { DRIFT, landscape } from "@modules/sanctuary-one/data/paisaje";
import { DERIVA, VARADO, bergHalf } from "@modules/sanctuary-one/data/iceberg";
import { LOMO, NADA_ANACONDA, anilloDesde } from "@modules/sanctuary-one/domain/anaconda";
import { TREE } from "@modules/aerial-sanctuary/data/facts";
import { ESFERA } from "@modules/aerial-sanctuary/data/esfera";
import { buildLayout } from "@modules/aerial-sanctuary/data/layout";
import { obstaculosVuelo } from "@modules/aerial-sanctuary/data/montana";
import { COMPUERTAS_S2, dondeCompuerta } from "@modules/aerial-sanctuary/data/compuertas";
import { guardaKraken, libreEnNave, rondaKraken } from "@modules/aerial-sanctuary/data/ronda-kraken";
import { ANACONDA_JUEGO, TALLA_KRAKEN, VEL_KRAKEN, aprendizDelKraken, bolasKraken, enRonda, krakenEnRonda } from "@modules/aerial-sanctuary/domain/kraken";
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
  terrestre: () => censoS1(),
  marino: () => censoS2(),
  aereo: () => censoS3(),
  subterraneo: null,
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
    // (Its clock from one cycle on: so its line also is where it was a cycle before, which its apprentice follows, D172.)
    cuerpo: (t) => puntosDragon(R, estadoDragon(R, t + cicloS)).map((p) => ({ ...p, r: 0 })),
    // Each thing it rounds, at its round's height (its round is level: how near, on the plan).
    guarda: guarda.map((o): CosaGuardada => ({ id: o.id, c: { x: o.x, y: R.altura, z: o.z }, r: o.r })),
    cerca: R.largo,
    choca: (b) => obs.find((o) => Math.hypot(b.x - o.x, b.z - o.z) < o.r + b.r)?.id,
    linea: (t) => estadoDragon(R, t + cicloS).en,
  };
}

/** THE ANACONDA (the 1): round the caps, out beyond the tree-buildings and the icebergs (data/site.ts RECORRIDO_ANACONDA). */
function guardiaAnaconda(): Guardia {
  const ring = RECORRIDO_ANACONDA;
  const T = ANACONDA_JUEGO;
  const y = WATER_Y + LOMO - T.grosor / 2;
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
  const a0 = 0;
  return {
    protector: PROTECTOR_S1.id,
    donde: "los casquetes (alrededor de ellos y de los edificios-árbol)",
    cicloS: (2 * Math.PI * ring.r) / NADA_ANACONDA,
    cuerpo: (t) => {
      const a = a0 + (NADA_ANACONDA * t) / ring.r;
      return anilloDesde(a - T.largo / ring.r, ring, y, T.largo, T.grosor / 2).map((p) => ({ ...p, r: T.grosor / 2 }));
    },
    guarda,
    cerca: T.largo,
    choca: (b) => obs.find((o) => Math.hypot(b.x - o.x, b.z - o.z) < o.r + b.r)?.id,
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
    choca: (b: Bola) => {
      if (!libreEnNave(b, b.r)) return "la nave (su pared, el Sol y los planetas, el agujero negro o el eje)";
      return obst.find((o) => Math.hypot(b.x - o.c.x, b.y - o.c.y, b.z - o.c.z) < o.r + b.r)?.id ?? puertas.find((g) => Math.hypot(b.x - g.x, b.y - g.y, b.z - g.z) < b.r + 40)?.id ?? tuneles.find((t) => Math.hypot(b.x - t.centre.x, b.y - t.centre.y, b.z - t.centre.z) < b.r + Math.hypot(t.half.x, t.half.y, t.half.z))?.id;
    },
  };
}

/** THE REGISTER: a guard for every protector's row. */
export const GUARDIAS: Readonly<Record<string, () => Guardia>> = {
  [PROTECTOR_S1.id]: guardiaAnaconda,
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

/** Every emblem of every sanctuary's «Personajes» in its animal form: one per area (D172, «por ahora un emblema por área»). */
export const emblemasAdultos = (): Personaje[] => Object.values(CENSOS).flatMap((c) => (c ? c() : [])).filter((p) => p.clase === "emblema" && p.forma === "animal");

/**
 * D172 (T133): AN ADULT EMBLEM'S APPRENTICESHIP. «Emblema adulto» (ours): the emblem in its animal form (its row of
 * clase «emblema», forma «animal») at its adult size; its human form lives its jornada. Its free time is the stretch of
 * that jornada it has to itself (`que`): then its adult body goes round with its protector, in its wake; outside it, its
 * jornada as before.
 */
export interface EntradaAprendiz {
  /** Its protector's row. */
  readonly protector: string;
  /** Its jornada (the stretches of its day) and the stretch that is its free time. */
  readonly jornada: readonly { readonly desde: number; readonly que: string }[];
  readonly libre: string;
  /** Its adult body (m) and how wide (share of its length; ours). */
  readonly largo: number;
  readonly ancho: number;
}

/** THE REGISTER OF APPRENTICES: one per emblem's animal row (the common test fails if one has none). */
export const APRENDICES: Readonly<Record<string, EntradaAprendiz>> = {
  // The 1: the pig; its free time, swimming free in the sea in its giant pig's form (JORNADA_CERDO «nadar», 13–17 h).
  [EMBLEMA_S1.id]: { protector: PROTECTOR_S1.id, jornada: JORNADA_CERDO, libre: "nadar", largo: CERDO_ADULTO, ancho: 0.35 },
  // The 2's ship: the horseshoe crab; its human form lives as the maestros (JORNADA_MAESTRO «libre», 20–21:30 h).
  [EMBLEMA_ANIMAL_S2]: { protector: PROTECTOR_S2, jornada: JORNADA_MAESTRO, libre: "libre", largo: adultoLimulo(), ancho: PASO_ARRIBA.anchoParte },
  // The 2's floor: the blobfish; it has no jornada of its own yet: the maestros' (as the ship's emblem).
  [EMBLEMA_FONDO_S2]: { protector: GUARDIAN_FONDO_S2, jornada: JORNADA_MAESTRO, libre: "libre", largo: BORRON_REAL.largoM.value * ESCALA_EMBLEMA, ancho: 0.5 },
  // The 3's kingdom: the bee; its free time, its rest (JORNADA_ABEJA «descansar», 18–19 h).
  [EMBLEMA_ANIMAL_S3]: { protector: PROTECTOR_S3, jornada: JORNADA_ABEJA, libre: "descansar", largo: LARGO_ABEJA, ancho: 0.35 },
  // The 3's island: the rock dove; no jornada of its own yet: the maestros'.
  [EMBLEMA_ISLA_S3]: { protector: GUARDIAN_ISLA_S3, jornada: JORNADA_MAESTRO, libre: "libre", largo: PALOMA_REAL.largoM.value * ESCALA_EMBLEMA, ancho: 0.4 },
};

/** Its free time (hours), from its jornada. */
export const libreDeAprendiz = (emblema: string): Franja => {
  const e = APRENDICES[emblema]!;
  return franjaLibre(e.jornada, e.libre);
};

/** Its apprentice's round over its protector's guard cycle: the kraken's, on its round (as the scene, s2-emblema.ts); the others', in their wake. */
export function aprendizDe(emblema: string): Aprendiz {
  const e = APRENDICES[emblema]!;
  const ancho = e.ancho * e.largo;
  if (e.protector === PROTECTOR_S2) {
    const R = rondaKraken();
    return { emblema, protector: e.protector, largo: e.largo, cuerpo: (t) => aprendizDelKraken(R, VEL_KRAKEN * t, e.largo, ancho).bolas };
  }
  const g = GUARDIAS[e.protector]!();
  return { emblema, protector: e.protector, largo: e.largo, cuerpo: enEstela(g, e.largo, ancho).cuerpo };
}
