import { ESCALA_DRAGON, RONDA_DRAGON, TALLA_DRAGON, VUELO_REAL } from "@modules/aerial-sanctuary/data/dragon";
import { baileDe, froude, planRonda, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { LIMITE_POLO } from "@modules/protecciones/data/protecciones";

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
