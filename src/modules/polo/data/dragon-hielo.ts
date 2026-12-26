import { ESCALA_DRAGON, RONDA_DRAGON, TALLA_DRAGON, VUELO_REAL } from "@modules/aerial-sanctuary/data/dragon";
import { baileDe, estadoDragon, froude, haciaPosadero, planRonda, puntosDragon, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";
import { arbolesPolo } from "./arboles-polo";

/**
 * EL DRAGÓN DE HIELO, GUARDIÁN DEL POLO DEL DRAGÓN (Berón 2026-12-18; su cuerpo: fauna/data/morfologia/dragon-hielo.ts).
 * Un guardián (nivel 4 del macrocosmos: dracónico, gigante, docs/design/macrocosmos.md) del tamaño de los protectores
 * (D134: tan largo como la anaconda del 1, ×324, como el dragón del 3) y con el mismo vuelo real escalado (semejanza de
 * Froude). Su guardia es un baile (O2/O10/O14): da la vuelta al polo fuera de la ventisca, con olas, barridos hacia fuera,
 * toneles y acelerones, y descansa planeando dormido como la fragata. Su ronda se calcula (nunca a mano): alrededor del
 * centro del polo, fuera de toda la ventisca (su calma, el aviso y su banda) con media envergadura, medio cuerpo y su
 * margen, y alto sobre los edificios-árbol y el techo de la ventisca. Nuestro (ficción): la ronda y su altura.
 */
export const ESCALA_DRAGON_HIELO = ESCALA_DRAGON;

/** Its round's height over the top of the trees (m): over the ventisca's roof too (nuestro). */
export const SOBRE_ARBOLES_M = 460;

/** The round round the pole (the ventisca whole as the thing it keeps clear of; the trees' top as its floor). */
export function rondaDragonHielo(techoArboles: number): RondaDragon {
  const R = RONDA_DRAGON;
  const F = froude(ESCALA_DRAGON_HIELO);
  const L = LIMITE_POLO;
  return planRonda({
    centro: { x: L.centro.x, z: L.centro.z },
    obstaculos: [{ id: "la ventisca", x: L.centro.x, z: L.centro.z, r: L.radioCalma + L.bandaAviso + L.bandaLateral }],
    techo: techoArboles,
    sobreTecho: SOBRE_ARBOLES_M,
    subeDescanso: R.subeDescanso,
    margen: R.margen,
    largo: TALLA_DRAGON.largo,
    envergadura: TALLA_DRAGON.envergadura,
    ancho: TALLA_DRAGON.ancho,
    azInicio: (R.azInicioDeg * Math.PI) / 180,
    velocidad: VUELO_REAL.crucero * F.velocidad,
    velocidadDescanso: VUELO_REAL.crucero * F.velocidad * R.descanso,
    aleteoHz: VUELO_REAL.aleteoHz * F.frecuencia,
    aleteoAmp: R.aleteoAmp,
    diedro: R.diedro,
    aletazos: R.aletazos,
    planeoS: R.planeoS,
    rondaS: R.rondaS,
    descansoS: R.descansoS,
    transicionS: R.transicionS,
    alabeoMax: R.alabeoMax,
    baile: baileDe(TALLA_DRAGON.largo, { alto: 0.12 * TALLA_DRAGON.largo, olaSolo: "arriba" }),
    donde: "del polo, fuera de la ventisca",
  });
}

/** Su ronda en el polo, sobre los edificios-árbol como están (la escena y su guardia, la misma). */
export const rondaDragonPolo = (): RondaDragon => rondaDragonHielo(Math.max(...arbolesPolo().world.floors.map((f) => f.y)));

/**
 * SU POSADERO (Berón 2026-12-18, «idéntico a la foto»: la foto lo muestra sentado en la nieve): en su descanso deja de
 * planear dormido y baja a sentarse sobre su propio témpano, en su círculo y fuera de la ventisca, mirando al polo que
 * guarda (al sur del centro, por donde se ve desde los edificios-árbol). Baja y vuelve a subir en `bajaS` s. Nuestro.
 */
export const POSADERO_DRAGON_HIELO = {
  az: -Math.PI / 2,
  bajaS: 60,
  label: "descansa sentado en su témpano, fuera de la ventisca, mirando al polo",
} as const;

/** Where it sits (on its round's circle, at the sea's height: its floe floats there) and which way it looks (yaw, rad). */
export function posaderoDragonHielo(r: RondaDragon): { readonly x: number; readonly z: number; readonly mira: number } {
  const a = POSADERO_DRAGON_HIELO.az;
  const x = r.centro.x + r.radio * Math.cos(a);
  const z = r.centro.z + r.radio * Math.sin(a);
  return { x, z, mira: Math.atan2(r.centro.x - x, r.centro.z - z) };
}

/** Its floe's freeboard (m): a thick multi-year floe stands a few metres out of the sea (Timco y Weeks 2010, Cold Reg. Sci. Technol. 60: 107). */
export const TEMPANO_DRAGON_M = 6;

/**
 * SU CUERPO, VUELE O ESTÉ SENTADO, para quien va a su lado (la insignia: fauna/application/guardias.ts). Volando, los
 * puntos del dragón del 3 (`puntosDragon`); sentado, los de su pose de la foto, medidos en su figura (m, respecto a la
 * raíz de sus alas: x a su lado de fuera, y arriba, z adelante), en el mismo orden: del morro a la cola y las dos puntas
 * de ala. dragon-hielo.test.ts (adapters/three) los compara con los del dibujo.
 */
export const ALTO_POSADO_M = 616;
const SENTADO: readonly (readonly [number, number, number])[] = [
  [0, 437, 398], [0, 469, 205], [0, 188, 79], [0, -93, -47], [0, -174, -237], [0, -215, -436], [0, -244, -745],
  [0, -414, -1021], [-29, -578, -1261], [-111, -727, -1479], [-246, -852, -1661], [-429, -942, -1794], [-806, -978, -1860],
  [481, 580, -163], [-481, 580, -163],
];

type P3 = { readonly x: number; readonly y: number; readonly z: number };
export interface DragonHieloEn {
  /** La raíz de sus alas y hacia dónde mira (rad, desde +z hacia +x). */
  readonly en: P3;
  readonly mira: number;
  readonly puntos: readonly P3[];
}
/** Dónde está a la hora `t` de su escena (s), con su bajada al témpano: como lo dibuja `DragonVista`. */
export function dragonHieloEn(r: RondaDragon, t: number): DragonHieloEn {
  const e = estadoDragon(r, t);
  const { w, en, mira } = haciaPosadero(r, t, { ...posaderoDragonHielo(r), y: TEMPANO_DRAGON_M + ALTO_POSADO_M }, POSADERO_DRAGON_HIELO.bajaS);
  if (w <= 0) return { en, mira, puntos: puntosDragon(r, e) };
  const hacia = (a: number, b: number) => a + (b - a) * w;
  const s = Math.sin(mira);
  const c = Math.cos(mira);
  const volando = puntosDragon(r, { ...e, en, rumbo: { x: s, z: c }, fuera: { x: c, z: -s }, cabeceo: e.cabeceo * (1 - w), alabeo: e.alabeo * (1 - w) });
  const puntos = volando.map((v, i) => {
    const [x, y, z] = SENTADO[i]!;
    return { x: hacia(v.x, en.x + x * c + z * s), y: hacia(v.y, en.y + y), z: hacia(v.z, en.z - x * s + z * c) };
  });
  return { en, mira, puntos };
}

/**
 * La esfera donde se gesta la insignia, la morsa (O3: «todos los emblemas nacen de esferas»): flota sobre el lado de
 * dentro de la ronda del dragón, que la tiene al lado al pasar, y por donde ni él ni la morsa la tocan. Nuestra (ficción).
 */
export const ESFERA_MORSA = { x: 0, y: 3600, z: 3500, r: 560 } as const;
/** La morsa: ~1,13 m al nacer (Fay 1982, North American Fauna 74) y ~3 m adulta (fauna/data/morfologia: 2,2–3,5 m). */
export const MORSA_REAL = { criaM: 1.13, largoM: 3 } as const;
