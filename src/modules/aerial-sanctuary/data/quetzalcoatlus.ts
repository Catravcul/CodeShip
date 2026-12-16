import { fact } from "./sources";
import type { Molinos } from "./molinos-arbol";
import { CAPA_ISLA, LLEGADA } from "./reino-nubes";
import { CENTRO_NUBES } from "./pisos-nube";
import type { FichaBuilder } from "./dragon";
import type { Solid, Water } from "../domain/walk";
import { escalaProtector } from "@modules/fauna/domain/protector";
import { LARGO_QUETZAL_L, QUETZALCOATLUS } from "@modules/fauna/data/morfologia/guardianes";
import { baileDe, RHO_MAR, aleteoPennycuick, areaAlar, cargaAlar, froude, planRonda, velocidadMinima, type Obstaculo, type RondaDragon } from "../domain/dragon";

/**
 * B2 (D163; Berón 2026-12-14 21:44: «cada sanctuary tendrá 2 partes… un emblema y un guardián en cada parte»): EL
 * GUARDIÁN DE LA ISLA DEL 3, el pterosaurio Quetzalcoatlus northropi tal cual (el mayor volador que ha existido; el
 * dragón del reino usa su cuerpo con rasgos de dragón: aquí va sin ellos). A la talla de los protectores (D134: tan
 * largo como la anaconda del 1), ronda bajo las nubes de la isla alrededor de las columnas de los molinos-árbol, entre la
 * franja de las aves y el techo de nubes: ninguna ave llega a una columna sin cruzar su ronda (lo que tenía D143 para el
 * dragón, que subió al reino en D152). Docs: docs/design/emblemas-y-protectores.md §Dos partes por santuario.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const Q = W("Quetzalcoatlus");

/** The pterosaur at its real size. */
export const QUETZAL_REAL = {
  largoM: fact(QUETZALCOATLUS.largo.valor * LARGO_QUETZAL_L, "real", `${Q}: Paul 2022 da ~3,5 m de pico a cola a Q. lawsoni (4,5–5 m de alas); Q. northropi tiene 10–11 m de alas`, "nuestro: ~7,5 m, Q. lawsoni por 2,2 (la razón de sus alas)"),
  masaKg: fact(250, "real", `${Q}: 200–250 kg (Paul 2002), la mayoría de las estimaciones desde 2000; Padian et al. 2021, ~150 kg`),
  envergaduraM: fact(10.5, "real", `${Q}: 10–11 m (Witton et al. 2010; Padian et al. 2021; Paul 2022)`),
  aspecto: fact(8.1, "real", `${Q}: alargamiento de los azdárquidos ~8,1, como las cigüeñas y los planeadores de térmicas`),
  clMax: fact(1.6, "real", "coeficiente de sustentación máximo de un ala de ave o de murciélago, ~1,5–1,8 (Pennycuick 2008, «Modelling the Flying Bird»)", "nuestro: 1,6"),
  crucero: fact(1.5, "real", `Pennycuick 2008; ${Q}: hasta 130 km/h (Habib y Witton 2010)`, "nuestro: 1,5 veces la mínima"),
} as const;

/** Wing area (m²), loading (N/m²), slowest and cruising speeds (m/s) and wingbeat (Hz), at its real size. */
export const VUELO_QUETZAL = (() => {
  const S = areaAlar(QUETZAL_REAL.envergaduraM.value, QUETZAL_REAL.aspecto.value);
  const carga = cargaAlar(QUETZAL_REAL.masaKg.value, S);
  const vMin = velocidadMinima(carga, RHO_MAR, QUETZAL_REAL.clMax.value);
  return { area: S, carga, vMin, crucero: vMin * QUETZAL_REAL.crucero.value, aleteoHz: aleteoPennycuick(QUETZAL_REAL.masaKg.value, QUETZAL_REAL.envergaduraM.value, S) };
})();

/** Its scale: the protectors' rule (D134). */
export const ESCALA_QUETZAL = escalaProtector(QUETZAL_REAL.largoM.value);
export const TALLA_QUETZAL = {
  largo: QUETZAL_REAL.largoM.value * ESCALA_QUETZAL,
  envergadura: QUETZAL_REAL.envergaduraM.value * ESCALA_QUETZAL,
  /** The body's width at the chest (its morphology: 0,06 L). */
  ancho: 0.06 * QUETZALCOATLUS.largo.valor * ESCALA_QUETZAL,
} as const;

/**
 * Its round on the island (nuestro, as D143 had it for the dragon): round the columns, at half the island's sky (600 m
 * of the scene, 5,4 km at the island's 1:9 heights), over the birds' band (the great frigatebird climbs to ~4 km) and
 * under the clouds. The sky is low for its 4,9 km of wings, so it beats shallow and turns nearly flat: its wingtips
 * never reach the clouds nor the sea.
 */
export const RONDA_ISLA = {
  altura: 600,
  subeDescanso: 80,
  margen: 250,
  azInicioDeg: 210,
  aletazos: 3,
  planeoS: 50,
  rondaS: 480,
  descansoS: 240,
  transicionS: 45,
  aleteoAmp: 0.08,
  diedro: 0.04,
  alabeoMax: 0.08,
  descanso: 0.8,
  aveMasAltaM: fact(4000, "real", "Weimerskirch, Bishop, Jeanniard-du-Dot, Prudor y Sachs 2016, «Frigate birds track atmospheric conditions over months-long transoceanic flights», Science 353 (6294): 74–78: la fragata grande sube dentro de los cúmulos hasta ~4 000 m"),
  source: "nuestro (D163, B2): la ronda en la isla, alrededor de las columnas, entre la franja de las aves y las nubes",
} as const;

/** What it goes round on the island: the molinos' columns (and the kingdom's, from the sea), their rotors and towers. */
export function obstaculosIsla(M: Molinos, otros: readonly { readonly world: { readonly waters: readonly Water[]; readonly solids: readonly Solid[] } }[] = []): Obstaculo[] {
  const out: Obstaculo[] = [];
  const caja = (id: string, r: { x0: number; x1: number; z0: number; z1: number }) => out.push({ id, x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, r: Math.hypot(r.x1 - r.x0, r.z1 - r.z0) / 2 });
  for (const T of [M.torres, ...otros]) {
    for (const q of T.world.waters) caja(q.area, q);
    for (const q of T.world.solids) caja("sólido", q);
  }
  for (const m of M.mecanismos) out.push({ id: `${m.id}:rotor`, x: m.hub.x, z: m.hub.z, r: m.rotorR });
  return out;
}

/** Its round on the island (B2): round the columns, at half the island's sky, clear of all (the molinos as built). */
export function rondaQuetzal(M: Molinos): RondaDragon {
  const R = RONDA_ISLA;
  const F = froude(ESCALA_QUETZAL);
  const v = VUELO_QUETZAL.crucero * F.velocidad;
  return planRonda({
    centro: CENTRO_NUBES,
    obstaculos: obstaculosIsla(M),
    techo: R.altura,
    sobreTecho: 0,
    subeDescanso: R.subeDescanso,
    margen: R.margen,
    largo: TALLA_QUETZAL.largo,
    envergadura: TALLA_QUETZAL.envergadura,
    ancho: TALLA_QUETZAL.ancho,
    azInicio: (R.azInicioDeg * Math.PI) / 180,
    velocidad: v,
    velocidadDescanso: v * R.descanso,
    aleteoHz: VUELO_QUETZAL.aleteoHz * F.frecuencia,
    aleteoAmp: R.aleteoAmp,
    diedro: R.diedro,
    aletazos: R.aletazos,
    planeoS: R.planeoS,
    rondaS: R.rondaS,
    descansoS: R.descansoS,
    transicionS: R.transicionS,
    alabeoMax: R.alabeoMax,
    // O2/O10: its guard, a dance (domain/dragon.ts BaileRonda): its waves only down (its banked wingtip all but touches
    // the clouds), no rolls, and its pace in bursts.
    baile: baileDe(TALLA_QUETZAL.largo, { alto: 0.06 * TALLA_QUETZAL.largo, olaSolo: "abajo", giros: 0 }),
    donde: "de las columnas de los molinos",
  });
}

/** Its card's id in the Map (on the island). */
export const QUETZAL_AREA = "isla:quetzalcoatlus";

const n0 = (v: number): string => Math.round(v).toLocaleString("es-ES");
const n1 = (v: number): string => v.toFixed(1).replace(".", ",");

/** Its card in the Map: «El Quetzalcoatlus (guardián)», with its «Ir» to the island's start (from where its round shows). */
export function fichaQuetzal(b: FichaBuilder): void {
  const p = b.points.find((q) => q.id === LLEGADA.isla);
  if (!p) return;
  const D = QUETZAL_REAL;
  const V = VUELO_QUETZAL;
  const F = froude(ESCALA_QUETZAL);
  b.area({
    id: QUETZAL_AREA,
    island: "entrenamiento",
    label: "El Quetzalcoatlus (guardián)",
    desc:
      `El guardián de la isla del 3 (D163: cada santuario, dos partes, cada una con su emblema y su guardián; el reino tiene al dragón). Quetzalcoatlus northropi, un pterosaurio azdárquido del Cretácico final (~68–66 millones de años, Texas): el mayor animal que ha volado, ${n1(D.envergaduraM.value)} m de alas y ~${D.masaKg.value} kg, pico de ~2,5 m sin dientes y cuello de ~3 m; volaba alternando aletazos y planeos y cazaba a pie como una cigüeña gigante. ` +
      `A la talla de los protectores (como la anaconda del 1): ${n0(TALLA_QUETZAL.largo)} m de pico a cola y ${n0(TALLA_QUETZAL.envergadura)} m de alas (×${n0(ESCALA_QUETZAL)}). ` +
      `${n1(V.area)} m² de ala (${n0(V.carga)} N/m²): vuela desde ${n1(V.vMin)} m/s, crucero a ${n1(V.crucero)} m/s y ${n1(V.aleteoHz)} aletazos por segundo; a su tamaño (Froude), ${n0(V.crucero * F.velocidad)} m/s y un aletazo cada ${n0(1 / (V.aleteoHz * F.frecuencia))} s. ` +
      `Rodea las columnas de los molinos-árbol por fuera, a media altura del cielo de la isla (${n0(RONDA_ISLA.altura)} m, ~${n1((RONDA_ISLA.altura * CAPA_ISLA.escala) / 1000)} km), sobre la franja de las aves (la fragata sube hasta ~${n1(RONDA_ISLA.aveMasAltaM.value / 1000)} km) y bajo las nubes: ninguna ave llega a una columna sin cruzar su ronda. ` +
      `El animal y su vuelo, reales; su talla y que guarde, ficción`,
    reality: "ficcion",
    centre: { x: p.x, y: p.y + 4, z: p.z },
    half: { x: 40, y: 4, z: 40 },
    point: p.id,
    floorY: p.y,
  });
}
