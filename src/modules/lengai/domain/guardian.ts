import { baileDe, froude, planRonda, type Obstaculo, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { LIMITE_LENGAI } from "@modules/protecciones/data/protecciones";
import { ESCALA_DRAGON_SABANA, RONDA_DRAGON_SABANA, TALLA_DRAGON_SABANA, VUELO_DRAGON_SABANA } from "../data/dragon-sabana";

/**
 * LA RONDA DEL DRAGÓN GUARDIÁN DE LA SABANA (Berón 2026-12-18; data/dragon-sabana.ts). Su guardia es un baile (O2/O10,
 * aerial-sanctuary/domain/dragon.ts `BaileRonda`) alrededor de la sabana recreada, por fuera de su tormenta de polvo
 * (protecciones.ts `LIMITE_LENGAI`): el círculo se calcula de la barrera, nunca a mano. Vuela bajo, como en la imagen de
 * Berón, tanto como deja la punta del ala de dentro en lo más hondo de su aletazo y de su alabeo; sus olas solo suben
 * (`olaSolo: "arriba"`) y en las crestas juega: rueda con las alas recogidas o hace la reverencia del perro. Sin toneles
 * con las alas abiertas (una punta de 1,9 km tocaría la llanura). Nuestro (ficción).
 */
export const OBSTACULO_TORMENTA = { id: "la tormenta de polvo", x: LIMITE_LENGAI.centro.x, z: LIMITE_LENGAI.centro.z, r: LIMITE_LENGAI.radioCalma + LIMITE_LENGAI.bandaAviso + LIMITE_LENGAI.bandaLateral } as const;

/** La altura a la que vuela su cuerpo para que la punta del ala de dentro quede `holguraSueloM` sobre el llano. */
export function alturaMinimaAla(): number {
  const R = RONDA_DRAGON_SABANA;
  const media = TALLA_DRAGON_SABANA.envergadura / 2;
  return R.holguraSueloM + media * Math.sin(R.aleteoAmp - R.diedro + R.alabeoMax);
}

/** Su ronda alrededor de `tormenta` (su círculo por fuera), volando por encima de lo más alto que hay debajo (`techo`, m). */
export function rondaDragonSabana(tormenta: Obstaculo = OBSTACULO_TORMENTA, techo = 0): RondaDragon {
  const R = RONDA_DRAGON_SABANA;
  const T = TALLA_DRAGON_SABANA;
  const F = froude(ESCALA_DRAGON_SABANA);
  return planRonda({
    centro: { x: tormenta.x, z: tormenta.z },
    obstaculos: [tormenta],
    techo,
    sobreTecho: alturaMinimaAla(),
    subeDescanso: R.subeDescanso,
    margen: R.margen,
    largo: T.largo,
    envergadura: T.envergadura,
    ancho: T.ancho,
    azInicio: (R.azInicioDeg * Math.PI) / 180,
    velocidad: VUELO_DRAGON_SABANA.crucero * F.velocidad,
    velocidadDescanso: VUELO_DRAGON_SABANA.crucero * F.velocidad * R.descanso,
    aleteoHz: VUELO_DRAGON_SABANA.aleteoHz * F.frecuencia,
    aleteoAmp: R.aleteoAmp,
    diedro: R.diedro,
    aletazos: R.aletazos,
    planeoS: R.planeoS,
    rondaS: R.rondaS,
    descansoS: R.descansoS,
    transicionS: R.transicionS,
    alabeoMax: R.alabeoMax,
    baile: baileDe(T.largo, { alto: 0.12 * T.largo, giros: 0, olaSolo: "arriba", crestas: { giro: true, reverencia: 0.35 } }),
    donde: "de la sabana",
    verbos: { bate: "batiendo sus alas de hoja seca", planea: "planeando a contraluz" },
  });
}
