import { fact } from "./sources";
import type { AreaDef, S3Layout } from "./layout";
import type { WayPoint } from "../domain/route";
import type { Floor, Solid, Water } from "../domain/walk";
import { CENTRO_NUBES } from "./pisos-nube";
import { mundoDeZona, zonaDeArea, areaRetirada, LLEGADA } from "./reino-nubes";
import { esferaAbeja } from "./pupa-abeja";
import type { Molinos } from "./molinos-arbol";
import { LARGO_PROTECTOR, escalaProtector } from "@modules/fauna/domain/protector";
import { RHO_MAR, aleteoPennycuick, areaAlar, cargaAlar, froude, planRonda, velocidadMinima, type Obstaculo, type RondaDragon } from "../domain/dragon";

/**
 * THE DRAGON, PROTECTOR OF THE 3 (D134, D135, T104; docs/design/dragon.md). A dragon of flesh, scales, horns, four legs
 * and membrane wings, at the protectors' size (the anaconda's, D134), flying round the kingdom of the clouds. The
 * dragon is FICCIÓN (folklore: the four-legged, bat-winged dragon of European heraldry); its body is built as an animal
 * that could fly: the mass, span and wing shape of the largest flier known, the azhdarchid pterosaur Quetzalcoatlus
 * northropi, a flight muscle as big as a flying animal needs to take off, and the wingbeat of its allometry. The drones
 * of T94 (data/dragon-drones.ts) are phase 2: kept, not in the scene.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const Q = W("Quetzalcoatlus");
const WH = "Witton y Habib 2010, «On the size and flight diversity of giant pterosaurs», PLoS ONE 5(11): e13982";

/** The dragon at its real (life) size: the body of a giant pterosaur with a dragon's shape. */
export const DRAGON_REAL = {
  /** Head to tail's tip (m): the neck and head of an azhdarchid (~3 m), a body of ~2 m and a dragon's long tail. */
  largoM: fact(11, "ficcion", `${Q}: cabeza y cuello de más de 3 m; la cola larga del dragón, del folclore (${W("European_dragon")})`, "nuestro: 11 m de cabeza a cola"),
  /** Of it, the head, neck and body (L of its morphology, without the tail). */
  cuerpoM: fact(5, "ficcion", Q, "nuestro: 5 m de hocico a cadera; la cola, 6 m"),
  masaKg: fact(250, "real", `${Q}: 200–250 kg (Paul 2002), el peso de un volador de su tamaño; Henderson 2010, hasta 540 kg`, "el dragón pesa lo del Quetzalcoatlus: el más pesado que se sabe que voló"),
  envergaduraM: fact(12, "real", `${Q}: 10–11 m (Witton et al. 2010; Padian et al. 2021; Paul 2022); ${WH}`, "12 m: un poco más, porque el dragón lleva cuatro patas (nuestro)"),
  aspecto: fact(8.1, "real", `${Q}: alargamiento de los azdárquidos ~8,1, como las cigüeñas y los planeadores de térmicas`),
  /** Flight muscle over body mass: what lets it take off (the pectoral and its keel). */
  musculoVuelo: fact(0.2, "real", "Marden 1987, «Maximum lift production during takeoff in flying animals», J. Exp. Biol. 130: 235–258: hace falta ~16 % de músculo de vuelo para despegar; las aves que mejor vuelan, 20–25 %", "nuestro: 20 % (50 kg), sobre una quilla de esternón"),
  clMax: fact(1.6, "real", "coeficiente de sustentación máximo de un ala de ave o de murciélago, ~1,5–1,8 (Pennycuick 2008, «Modelling the Flying Bird»)", "nuestro: 1,6"),
  /** Cruise: 1,5 times its slowest speed (as birds fly between their minimum-power and best-range speeds: nuestro). */
  crucero: fact(1.5, "real", `Pennycuick 2008: las aves vuelan entre la velocidad de mínima potencia y la de máximo alcance; ${Q}: hasta 130 km/h (Habib y Witton 2010)`, "nuestro: 1,5 veces la mínima"),
  despegue: fact("se lanza con las cuatro patas, como un salto con pértiga", "real", `Habib 2008, «Comparative evidence for quadrupedal launch in pterosaurs», Zitteliana B28: 159–166; ${WH}`),
  folclore: fact("dragón de cuatro patas y alas de murciélago, escamas y cuernos", "ficcion", `${W("European_dragon")}: en la heráldica británica el dragón tiene cuatro patas y alas de murciélago; el de dos, el guiverno (Fox-Davies, «A Complete Guide to Heraldry»)`, "seis miembros: ningún vertebrado los tiene (ficción); el resto, de un volador real"),
} as const;

/** Its wing area (m²), loading (N/m²), slowest and cruising speeds (m/s) and wingbeat (Hz), all at its real size. */
export const VUELO_REAL = (() => {
  const S = areaAlar(DRAGON_REAL.envergaduraM.value, DRAGON_REAL.aspecto.value);
  const carga = cargaAlar(DRAGON_REAL.masaKg.value, S);
  const vMin = velocidadMinima(carga, RHO_MAR, DRAGON_REAL.clMax.value);
  return { area: S, carga, vMin, crucero: vMin * DRAGON_REAL.crucero.value, aleteoHz: aleteoPennycuick(DRAGON_REAL.masaKg.value, DRAGON_REAL.envergaduraM.value, S) };
})();

/** Its scale: the protectors' rule (D134), as long as the anaconda of the 1 from head to tail. */
export const ESCALA_DRAGON = escalaProtector(DRAGON_REAL.largoM.value);
/** Its size in the scene, m. */
export const TALLA_DRAGON = {
  largo: DRAGON_REAL.largoM.value * ESCALA_DRAGON,
  cuerpo: DRAGON_REAL.cuerpoM.value * ESCALA_DRAGON,
  envergadura: DRAGON_REAL.envergaduraM.value * ESCALA_DRAGON,
  /** The body's width at the chest (its morphology: 0,17 L). */
  ancho: 0.17 * DRAGON_REAL.cuerpoM.value * ESCALA_DRAGON,
} as const;

/** Its round and its day (nuestro, D135): where it flies, and for how long it patrols and rests. */
export const RONDA_DRAGON = {
  /** Over the highest thing of the kingdom, m: from the floors it shows against the black sky, a little over the horizon. */
  sobreTecho: 300,
  /** Resting, this much higher. */
  subeDescanso: 500,
  /** Clear of the farthest thing (m), besides its half span. */
  margen: 250,
  /** Where it starts, northeast (degrees). */
  azInicioDeg: 30,
  /** Three beats, then a glide (the flap-gliding of big fliers; the times at its scale). */
  aletazos: 3,
  planeoS: 40,
  /** 8 min of round, 4 resting (the scene's real seconds). */
  rondaS: 480,
  descansoS: 240,
  transicionS: 45,
  /** The beat's half amplitude and the glide's dihedral (rad): of birds and bats in cruise, ~35° (nuestro). */
  aleteoAmp: 0.6,
  diedro: 0.08,
  /** Resting it glides at 0,8 of its cruise (the frigatebird sleeps soaring: Rattenborg et al. 2016). */
  descanso: 0.8,
  alabeoMax: 0.35,
  source: "nuestro (D135): la ronda, su altura y su jornada; el descanso, el de la fragata de Galápagos, que duerme planeando (Rattenborg et al. 2016, «Evidence that birds sleep in mid-flight», Nature Communications 7: 12468)",
} as const;

/**
 * Everything of the kingdom the round must keep clear, as cylinders on the plan (the columns go down into the dark):
 * every floor, water and solid of the kingdom (the campus, the floors' trees, the launcher-tree, the clouds' decks),
 * the molinos-árbol with their rotors, the clouds under the floors, the spheres and the bee's sphere. Read from the
 * layout as it is: if another building comes or grows, the round opens by itself.
 */
export function obstaculosReino(L: S3Layout, molinos?: Molinos): Obstaculo[] {
  const suelo = (x: number, z: number) => {
    for (const g of L.world.grounds ?? []) {
      const y = g.heightAt(x, z);
      if (y !== undefined) return y;
    }
    return undefined;
  };
  const zona = new Map(L.areas.map((a) => [a.id, zonaDeArea(a, suelo)]));
  const W = mundoDeZona(L.world, "reino", (a) => zona.get(a), suelo);
  const out: Obstaculo[] = [];
  const caja = (id: string, r: { x0: number; x1: number; z0: number; z1: number }) => out.push({ id, x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, r: Math.hypot(r.x1 - r.x0, r.z1 - r.z0) / 2 });
  const cajas = (f: readonly Floor[], w: readonly Water[], s: readonly Solid[]) => {
    for (const q of f) if (q.id !== "reino:vacio") caja(q.area, q);
    for (const q of w) caja(q.area, q);
    for (const q of s) caja("sólido", q);
  };
  cajas(W.floors, W.waters, W.solids);
  if (molinos) {
    cajas(molinos.torres.world.floors, molinos.torres.world.waters, molinos.torres.world.solids);
    for (const m of molinos.mecanismos) out.push({ id: `${m.id}:rotor`, x: m.hub.x, z: m.hub.z, r: m.rotorR });
  }
  for (const e of L.nubes?.estructuras ?? []) if (!areaRetirada(`${e.id}:nube`) && !areaRetirada(`${e.island}:${e.id}`)) e.rect ? caja(e.id, e.rect) : out.push({ id: e.id, x: e.x, z: e.z, r: e.r });
  for (const e of L.hollow.esferas) out.push({ id: e.def.id, x: e.burbuja.c.x, z: e.burbuja.c.z, r: e.burbuja.r });
  const a = esferaAbeja();
  out.push({ id: "esfera de la abeja", x: a.x, z: a.z, r: a.r });
  return out;
}

/** The highest thing of the kingdom (m of the scene): floors, waters, solids and the molinos' tops. */
export function techoReino(L: S3Layout, molinos?: Molinos): number {
  let top = 0;
  const ys = (f: readonly Floor[], w: readonly Water[], s: readonly Solid[]) => {
    for (const q of f) if (q.y > 280 && q.id !== "reino:vacio") top = Math.max(top, q.y);
    for (const q of w) if (q.yTop > 280) top = Math.max(top, q.yTop);
    for (const q of s) if (q.y1 > 280) top = Math.max(top, q.y1);
  };
  ys(L.world.floors, L.world.waters, L.world.solids);
  if (molinos) ys(molinos.torres.world.floors, molinos.torres.world.waters, molinos.torres.world.solids);
  return top;
}

/** Its round in this kingdom (the layout and its molinos, as the scene builds them). */
export function rondaDragon(L: S3Layout, molinos?: Molinos): RondaDragon {
  const R = RONDA_DRAGON;
  const F = froude(ESCALA_DRAGON);
  return planRonda({
    centro: CENTRO_NUBES,
    obstaculos: obstaculosReino(L, molinos),
    techo: techoReino(L, molinos),
    sobreTecho: R.sobreTecho,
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
  });
}

export const DRAGON_AREA = "reino:dragon";

/** What the Map card needs of the layout's builder (data/layout.ts). */
export interface FichaBuilder {
  readonly points: readonly WayPoint[];
  area(a: AreaDef): void;
}

const n0 = (v: number): string => Math.round(v).toLocaleString("es-ES");
const n1 = (v: number): string => v.toFixed(1).replace(".", ",");

/**
 * Its card in the Map (D135): «El dragón (protector)». Its «Ir» takes her to the crown of Ciencias, the kingdom's start,
 * where its round is seen all round (it never lands on anything of the kingdom: nothing there could hold it).
 */
export function fichaDragon(b: FichaBuilder): void {
  const p = b.points.find((q) => q.id === LLEGADA.reino);
  if (!p) return;
  const D = DRAGON_REAL;
  const V = VUELO_REAL;
  const F = froude(ESCALA_DRAGON);
  b.area({
    id: DRAGON_AREA,
    island: "entrenamiento",
    label: "El dragón (protector)",
    desc:
      `El protector del santuario 3, como la anaconda del 1 (D134, D135): un dragón de carne, escamas, cuernos, cuatro patas y alas de membrana, ` +
      `tan largo como ella: ${n0(TALLA_DRAGON.largo)} m de cabeza a cola y ${n0(TALLA_DRAGON.envergadura)} m de envergadura (×${n0(ESCALA_DRAGON)}). ` +
      `Su cuerpo es el de un volador posible: ${D.largoM.value} m, ${D.masaKg.value} kg y ${D.envergaduraM.value} m de alas como el Quetzalcoatlus, el mayor que voló; ` +
      `${n1(V.area)} m² de ala (${n0(V.carga)} N/m²), un ${D.musculoVuelo.value * 100} % de músculo de vuelo sobre la quilla; vuela desde ${n1(V.vMin)} m/s y crucero a ${n1(V.crucero)} m/s, ` +
      `${n1(V.aleteoHz)} aletazos por segundo. A su tamaño se mueve como un gigante (semejanza de Froude): ${n0(V.crucero * F.velocidad)} m/s y un aletazo cada ${n0(1 / (V.aleteoHz * F.frecuencia))} s. ` +
      `Ronda el reino aleteando y planeando, lejos de todo, y descansa planeando dormido en lo alto, como la fragata. Que sea un dragón, que proteja y que vuele a 40 km, ficción`,
    reality: "ficcion",
    centre: { x: p.x, y: p.y + 60, z: p.z },
    half: { x: 40, y: 60, z: 40 },
    point: p.id,
    floorY: p.y,
  });
}

/** For the tests: its length is the protectors' (the anaconda's). */
export const LARGO_ANACONDA = LARGO_PROTECTOR;
