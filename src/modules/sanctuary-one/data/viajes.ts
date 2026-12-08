import { hash01 } from "@modules/fauna/domain/roam";
import type { Defensas } from "@modules/fauna/domain/defensa";
import { viaje, type Horario, type ModoTramo, type PuntoViaje, type Respiracion, type Velocidades, type Viaje } from "../domain/viajes";
import { ANILLO_ANACONDA, LOBES, WATER_Y, lobeRadius } from "./site";
import { GLOBE } from "./globo";
import { AQUARIUM_AREA, type Instance, type TowerShape } from "./layout";
import { landscape } from "./paisaje";
import { VARADO, tabularBerg, toWorld, type BergPose } from "./iceberg";

/**
 * THE JOURNEYS OF SANCTUARY 1'S ANIMALS (T28; Berón 2026-12-08, D6 and D10; docs/design/fauna.md §Viajes). The data,
 * each with its source and label (real or supuesto), and the ways (domain/viajes.ts moves along them):
 *
 * - The marine ones leave their home (the sea in the middle or the globe, down its nozzle) through an open channel
 *   between the caps, swim a whole lap of the anaconda's ring (`ANILLO_ANACONDA`, 314 m from the centre, ~2 km round)
 *   and come back: diving and coming up to breathe as their species does, and the ones that do, jumping.
 * - The land ones walk across their cap, the island and the next caps (swimming the channels, as all of them really
 *   can), swim to a tree-building's base, swim up its trunk of water (ficción: the sanctuary's magic water, as the
 *   people and the penguins do) and come out on its top, where their favourite food is left for them (real for each
 *   species), eat, and go home the same way. The snow petrels fly there.
 * - The grounded iceberg's Adélies go down its ramp, dive off the ice foot, swim a loop and come back up; its seals in
 *   the water haul out on the foot to rest and slide back.
 */
const ADW = (sp: string) => `Animal Diversity Web, ${sp}, https://animaldiversity.org/accounts/${sp.replace(/ /g, "_")}/`;
const STELLWAGEN = "NOAA Stellwagen Bank NMS, «Whale behaviors», https://stellwagen.noaa.gov/visit/whalewatching/whale-behaviors.html";

// ——— Breathing ———

export interface BuceoEspecie extends Respiracion {
  /** Cruising speed, m/s. */
  readonly crucero: number;
  /** How deep it cruises, m under the surface. */
  readonly hondoM: number;
  /** How high its jump takes its body's middle over the surface, in its lengths. */
  readonly saltoL: number;
  readonly fuente: string;
}

/** By the catalogue's model (the dolphins have no life cycle). */
export const BUCEO: Readonly<Record<string, BuceoEspecie>> = {
  ballena: { buceoS: 300, superficieS: 45, saltaCada: 3, saltoS: 3, crucero: 2, hondoM: 8, saltoL: 0.35, fuente: `real: «most deep feeding dives last four to six minutes», salta (breach) y golpea con la cola y las aletas (${STELLWAGEN}); crucero ~7 km/h (${ADW("Megaptera novaeangliae")}). Supuesto: 45 s de soplos entre inmersiones y un salto de cada tres salidas` },
  orca: { buceoS: 50, superficieS: 3, saltaCada: 5, saltoS: 3, crucero: 2.8, hondoM: 6, saltoL: 0.4, fuente: "real: «most dives lasted less than a minute» y «only take one breath between each dive» (McRae et al. 2024, J Exp Biol; Smithsonian Magazine, 2024-05); saltan (Wikipedia, Orca). Supuesto: un salto de cada cinco salidas, crucero 10 km/h" },
  delfin: { buceoS: 25, superficieS: 2, saltaCada: 3, saltoS: 3, crucero: 3, hondoM: 4, saltoL: 0.6, fuente: "supuesto: inmersiones cortas de unos 20–40 s cuando viajan y saltos frecuentes al nadar rápido (Wikipedia, Common bottlenose dolphin)" },
  foca: { buceoS: 600, superficieS: 90, saltaCada: 0, saltoS: 3, crucero: 1.5, hondoM: 10, saltoL: 0, fuente: `real: aguanta hasta 45 min bajo el agua (Australian Antarctic Division, «Weddell seal»); no salta. Supuesto: inmersiones de 10 min en sus viajes` },
  morsa: { buceoS: 280, superficieS: 90, saltaCada: 0, saltoS: 3, crucero: 1.8, hondoM: 12, saltoL: 0, fuente: "real: inmersiones de 2,7 a 7,2 min con 1–2 min en superficie entre ellas (Jay et al. 2001, USGS, «Summer diving behavior of male walruses in Bristol Bay, Alaska»); no salta" },
  pinguino: { buceoS: 70, superficieS: 8, saltaCada: 2, saltoS: 1.5, crucero: 2.2, hondoM: 3, saltoL: 1.5, fuente: `real: nada a 8 km/h (${ADW("Pygoscelis adeliae")}) y salta fuera del agua al viajar rápido («porpoising»: Ainley 2002, The Adélie Penguin). Supuesto: inmersiones de ~1 min` },
  "pinguino-emperador": { buceoS: 240, superficieS: 30, saltaCada: 0, saltoS: 1.5, crucero: 2.7, hondoM: 6, saltoL: 0, fuente: `real: nada a 9,7 km/h (${ADW("Aptenodytes forsteri")}); supuesto: inmersiones de 4 min en sus viajes (bucea hasta más de 20 min)` },
};

// ——— Land journeys and favourite food ———

export interface ComidaFavorita {
  /** «liquen de reno (Cladonia)». */
  readonly que: string;
  /** The catalogue's model of the food left at the top (models/paisaje.ts). */
  readonly modelo: string;
  readonly fuente: string;
}

/** Each land species' favourite food (Berón: «donde se les deja comida especial que es su favorita»), real. */
export const COMIDA_FAVORITA: Readonly<Record<string, ComidaFavorita>> = {
  Bear: { que: "grasa de foca", modelo: "comida-grasa-foca", fuente: "real: de una foca come ante todo la grasa y la piel, lo más energético (Stirling & McEwan 1975, Can J Zool 53:1021)" },
  Reindeer: { que: "liquen de reno (Cladonia)", modelo: "comida-liquen", fuente: "real: en invierno el liquen es la mayor parte de su dieta (Heggberget et al. 2002, Rangifer 22:13)" },
  MuskOx: { que: "hojas de sauce ártico y juncias", modelo: "comida-sauce", fuente: `real: juncias, hierbas y sauces (${ADW("Ovibos moschatus")}; Tener 1965, Muskoxen in Canada)` },
  ArcticHare: { que: "ramas de sauce ártico", modelo: "comida-sauce", fuente: `real: ramonea sobre todo sauce ártico, Salix arctica (${ADW("Lepus arcticus")}; Klein & Bay 1994)` },
  ArcticFox: { que: "lemmings", modelo: "comida-lemmings", fuente: "real: su presa principal (Angerbjörn et al. 1999, J Anim Ecol 68:34)" },
  Wolf: { que: "carne de buey almizclero", modelo: "comida-carne", fuente: "real: los lobos árticos de Ellesmere viven de bueyes almizcleros y liebres (Mech 1995, Arctic 48:329)" },
  Penguin: { que: "kril antártico", modelo: "comida-kril", fuente: `real: Euphausia superba, la base de su dieta (Ainley 2002, The Adélie Penguin; ${ADW("Pygoscelis adeliae")})` },
  EmperorPenguin: { que: "peces de plata antárticos", modelo: "comida-pescado", fuente: "real: Pleuragramma antarcticum, su presa principal (Cherel & Kooyman 1998, Mar Biol 130:335)" },
  SnowPetrel: { que: "kril antártico", modelo: "comida-kril", fuente: "real: kril y peces del borde del hielo (Ainley et al. 1984, AOU Ornithol Monogr 32)" },
};

/** How fast each goes on its journey, m/s: walking, swimming, swimming up the trunk, flying. */
export const VELOCIDADES: Readonly<Record<string, Velocidades & { readonly fuente: string }>> = {
  Bear: { andar: 1.5, nadar: 1.8, subir: 1.2, volar: 0, fuente: `real: camina a ~5,5 km/h y nada a ~6,5 km/h (${ADW("Ursus maritimus")})` },
  Reindeer: { andar: 1.3, nadar: 1.5, subir: 1, volar: 0, fuente: `supuesto: paso de marcha de ~5 km/h; nada bien y cruza ríos y brazos de mar (${ADW("Rangifer tarandus")})` },
  MuskOx: { andar: 1, nadar: 0.8, subir: 0.6, volar: 0, fuente: `supuesto: paso tranquilo; nada si hace falta (${ADW("Ovibos moschatus")})` },
  ArcticHare: { andar: 1.6, nadar: 0.6, subir: 0.5, volar: 0, fuente: `supuesto: avanza a saltos cortos; puede nadar (${ADW("Lepus arcticus")})` },
  ArcticFox: { andar: 1.3, nadar: 0.8, subir: 0.6, volar: 0, fuente: `supuesto: trote; nada (${ADW("Vulpes lagopus")})` },
  Wolf: { andar: 2, nadar: 1, subir: 0.8, volar: 0, fuente: "real: viajan al trote, ~8 km/h, en fila india (Mech 1970, The Wolf); nadan" },
  Penguin: { andar: 0.6, nadar: 2.2, subir: 1.5, volar: 0, fuente: `real: nada a 8 km/h; en tierra anda o se desliza (${ADW("Pygoscelis adeliae")})` },
  EmperorPenguin: { andar: 0.5, nadar: 2.7, subir: 1.6, volar: 0, fuente: `real: nada a 9,7 km/h; marcha en fila (${ADW("Aptenodytes forsteri")})` },
  SnowPetrel: { andar: 0.4, nadar: 0.5, subir: 0.5, volar: 11, fuente: "supuesto: vuelo de crucero ~40 km/h" },
};

/** How often a family goes, how long it eats up there: once a sanctuary day (an hour), eating four minutes (ours). */
export const HORARIO_TIERRA = { cadaS: 3600, estanciaS: 240 } as const;
/** The marine ones go round once a sanctuary day too (ours: «de vez en cuando»). */
export const HORARIO_MAR = { cadaS: 3600 } as const;
/** The grounded iceberg's Adélies dive every quarter of an hour; its seals rest five minutes on the foot (ours). */
export const HORARIO_ICEBERG = { cadaS: 900, estanciaS: 300 } as const;

// ——— Mothers defend their young (D10) ———

/** Each species' mothers, as the real ones (fauna/domain/defensa.ts); with the gallery's behaviour that shows it. */
export const DEFENSAS_S1: Defensas = {
  Bear: { verb: "se planta delante de sus oseznos, baja la cabeza y bufa", cria: "se esconde detrás de su madre", alcanceM: 40, contraObservador: true, contraMachos: true },
  MuskOx: { verb: "forma el círculo con la manada, los cuernos hacia fuera y los terneros dentro", cria: "se mete en el círculo, pegado a su madre", alcanceM: 70, enGrupo: true, contraObservador: true },
  Walrus: { verb: "abraza a su cría y planta cara con los colmillos", cria: "se agarra a su madre", alcanceM: 40, contraObservador: true },
  Whale: { verb: "se pone entre su ballenato y el peligro y da coletazos", cria: "se pega al costado de su madre", alcanceM: 90 },
  Penguin: { verb: "defiende a su pollo a picotazos y aletazos", cria: "se esconde bajo su padre", alcanceM: 12, contraObservador: true },
  EmperorPenguin: { verb: "guarda a su pollo sobre las patas, bajo el pliegue del vientre", cria: "se mete bajo el pliegue de su madre", alcanceM: 12, contraObservador: true },
  ArcticFox: { verb: "ladra la alarma y se pone delante de sus cachorros", cria: "corre a la madriguera, detrás de su madre", alcanceM: 30, contraObservador: true },
  Wolf: { verb: "gruñe enseñando los dientes delante de sus lobeznos", cria: "se esconde detrás de su madre", alcanceM: 30, contraObservador: true },
  SnowPetrel: { verb: "escupe aceite a quien se acerca a su pollo", cria: "se agacha en la grieta", alcanceM: 6, contraObservador: true },
};

/** Where each comes from (real), and the gallery's behaviour of it (fauna/data/morfologia, especie:conducta). */
export const DEFENSAS_FUENTES: Readonly<Record<string, { readonly fuente: string; readonly conducta: string }>> = {
  Bear: { fuente: "real: los machos pueden matar a las crías; la madre se planta, bufa y ataca (Wikipedia, Polar bear; Polar Bears International)", conducta: "oso-polar:defensa" },
  MuskOx: { fuente: "real: ante los lobos los adultos forman un círculo con los terneros dentro (Tener 1965; ADW Ovibos moschatus)", conducta: "buey-almizclero:circulo" },
  Walrus: { fuente: "real: la madre protege a la cría con el cuerpo y los colmillos, y se la lleva al agua (Fay 1982, North American Fauna 74)", conducta: "morsa:defensa-oso" },
  Whale: { fuente: "real: las madres protegen a sus crías de las orcas y las jorobadas acuden a coletazos (Pitman et al. 2017, Mar Mamm Sci 33:7)", conducta: "ballena:defensa" },
  Penguin: { fuente: "real: los adultos defienden a los pollos del págalo (Ainley 2002, The Adélie Penguin)", conducta: "pinguino:guarderia" },
  EmperorPenguin: { fuente: "real: el pollo pequeño vive sobre las patas del padre o la madre, bajo el pliegue (Jouventin 1975)", conducta: "pinguino-emperador:incubar-pies" },
  ArcticFox: { fuente: "real: los padres dan la alarma y los cachorros se meten en la madriguera (Audet et al. 2002, Mammalian Species 713)", conducta: "zorro-artico:defensa" },
  Wolf: { fuente: "real: la manada defiende la guarida de los lobeznos (Mech 1970, The Wolf)", conducta: "lobo-artico:defensa" },
  SnowPetrel: { fuente: "real: escupe aceite del estómago a quien se acerca al nido (Australian Antarctic Division, «Snow petrel»)", conducta: "petrel-niveo:aceite" },
};
/**
 * The Arctic hare's mother does not defend her leverets (real: they lie hidden alone and she comes to suckle them once a
 * day, Aniskowicz et al. 1990); the reindeer's flee in a herd with their calves (gallery `reno:defensa-lobos`), which
 * the ecosystem's fleeing already does; the seals and the orcas have nothing that threatens their young here.
 */
export const SIN_DEFENSA = ["ArcticHare", "Reindeer", "Seal", "Orca"] as const;

// ——— The ways ———

const land = (x: number, z: number, m = 0) => LOBES.some((l, i) => l.r > 0 && Math.hypot(x - l.x, z - l.z) < lobeRadius(l, i, x, z) + m);
const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
const norm = (d: number) => ((d % 360) + 360) % 360;
/** Signed shortest turn from a to b, degrees. */
const turn = (a: number, b: number) => ((b - a + 540) % 360) - 180;

/** The channels between the caps open to the ring (no ice and no land from the centre out to it), their middle angles, degrees. */
export const CANALES: readonly number[] = (() => {
  const free: number[] = [];
  for (let a = 0; a < 360; a += 1) {
    const r = rad(a);
    let ok = true;
    for (let d = 0; d <= ANILLO_ANACONDA.r; d += 2) if (land(ANILLO_ANACONDA.x + d * Math.cos(r), ANILLO_ANACONDA.z + d * Math.sin(r))) ok = false;
    if (ok) free.push(a);
  }
  const groups: number[][] = [];
  for (const a of free) {
    const g = groups[groups.length - 1];
    if (g && a - g[g.length - 1]! <= 1) g.push(a);
    else groups.push([a]);
  }
  return groups.map((g) => (g[0]! + g[g.length - 1]!) / 2);
})();

/** The nearest channel to an angle, degrees. */
const canalDe = (a: number) => CANALES.reduce((b, c) => (Math.abs(turn(a, c)) < Math.abs(turn(a, b)) ? c : b), CANALES[0] ?? 0);

/**
 * A marine family's loop: from its home (in the sea, or up in the globe, down its nozzle's axis first) out through the
 * nearest channel to the ring, a whole lap round it (one way or the other, by `sentido`), and back home. Under way it
 * cruises `hondo` m deep; the breathing brings it up (domain/viajes.ts respirar).
 */
export function rutaMar(home: { x: number; y: number; z: number }, hondo: number, sentido: 1 | -1, enGlobo: boolean): PuntoViaje[] {
  const R = ANILLO_ANACONDA;
  const y = WATER_Y - hondo;
  const pts: PuntoViaje[] = [{ ...home }];
  const out = enGlobo ? { x: GLOBE.x, z: GLOBE.z } : home;
  if (enGlobo) {
    pts.push({ x: GLOBE.x, y: home.y, z: GLOBE.z, modo: "nadar" });
    pts.push({ x: GLOBE.x, y, z: GLOBE.z, modo: "nadar" });
  }
  const c = canalDe(deg(Math.atan2(out.z - R.z, out.x - R.x)));
  const ray = (r: number, a = c) => ({ x: R.x + r * Math.cos(rad(a)), y, z: R.z + r * Math.sin(rad(a)), modo: "nadar" as ModoTramo });
  // Into the channel where it is still well inside the caps, out along it to the ring.
  pts.push(ray(120), ray(R.r));
  for (let k = 3; k < 360; k += 3) pts.push(ray(R.r, c + sentido * k));
  pts.push(ray(R.r), ray(120));
  if (enGlobo) {
    pts.push({ x: GLOBE.x, y, z: GLOBE.z, modo: "nadar" });
    pts.push({ x: GLOBE.x, y: home.y, z: GLOBE.z, modo: "nadar" });
  }
  pts.push({ ...home, modo: "nadar" });
  return pts;
}

/** The middle of the caps' land and ice across the ring at angle `a` (degrees), or undefined over open water. */
function medioTierra(a: number): number | undefined {
  let lo = -1;
  let hi = -1;
  for (let d = 100; d <= 300; d += 2) {
    if (land(Math.cos(rad(a)) * d, Math.sin(rad(a)) * d)) {
      if (lo < 0) lo = d;
      hi = d;
    }
  }
  return lo < 0 ? undefined : (lo + hi) / 2;
}

/** A tree's angle round the centre, degrees. */
const anguloDe = (t: { x: number; z: number }) => norm(deg(Math.atan2(t.z, t.x)));

/**
 * The trees a land family goes to, in turns: the ones about 70° round the ring from its nest (a walk across its cap and
 * the next ones), the nearest first; never the one right by its nest (it would not cross any cap).
 */
export function torresDe(nest: { x: number; z: number }, towers: readonly { readonly id: string; readonly x: number; readonly z: number }[]): string[] {
  const a = anguloDe(nest);
  return [...towers]
    .map((t) => ({ id: t.id, d: Math.abs(turn(a, anguloDe(t))) }))
    .filter((t) => t.d > 30)
    .sort((p, q) => Math.abs(p.d - 70) - Math.abs(q.d - 70))
    .slice(0, 2)
    .map((t) => t.id);
}

/** Where a species eats on a tree's top: its own spot on the roof round the trunk, by its place in the tree's list. */
export function sitioCima(t: TowerShape, i: number, n: number): { x: number; y: number; z: number } {
  const a = Math.PI / 4 + (i * 2 * Math.PI) / Math.max(1, n);
  return { x: t.x + Math.cos(a) * 9, y: t.rootHeight, z: t.z + Math.sin(a) * 9 };
}

/**
 * A land family's way to a tree's top: from its nest along the middle of the caps and the island (swimming where the
 * ring crosses a channel), out to the tree's base, in through its ground door, up its trunk's water and out on its top
 * to its food. Flying ones go straight there, over the caps.
 */
export function rutaTierra(nest: { x: number; z: number }, t: TowerShape, comer: { x: number; y: number; z: number }, vuela: boolean): PuntoViaje[] {
  const pts: PuntoViaje[] = [{ x: nest.x, y: 0, z: nest.z }];
  if (vuela) {
    const alto = t.rootHeight + 12;
    pts.push({ x: nest.x, y: 25, z: nest.z, modo: "volar" }, { x: (nest.x + comer.x) / 2, y: alto, z: (nest.z + comer.z) / 2, modo: "volar" }, { ...comer, y: comer.y + 6, modo: "volar" }, { ...comer, modo: "volar" });
    return pts;
  }
  const a0 = anguloDe(nest);
  const a1 = anguloDe(t);
  const dir = Math.sign(turn(a0, a1)) || 1;
  const steps = Math.ceil(Math.abs(turn(a0, a1)) / 2);
  let lastR = Math.hypot(nest.x, nest.z);
  for (let k = 1; k <= steps; k++) {
    const a = a0 + dir * Math.min(Math.abs(turn(a0, a1)), k * 2);
    const m = medioTierra(a);
    const r = m ?? lastR;
    lastR = r;
    const x = Math.cos(rad(a)) * r;
    const z = Math.sin(rad(a)) * r;
    const sobre = land(x, z);
    pts.push({ x, y: sobre ? 0 : WATER_Y, z, modo: sobre ? "andar" : "nadar" });
  }
  // Out to the tree's base: across the shore and the sea to its ground door.
  const last = pts[pts.length - 1]!;
  const door = t.ground.out;
  const n = Math.max(1, Math.ceil(Math.hypot(door.x - last.x, door.z - last.z) / 8));
  for (let k = 1; k <= n; k++) {
    const x = last.x + ((door.x - last.x) * k) / n;
    const z = last.z + ((door.z - last.z) * k) / n;
    const base = k === n;
    const sobre = base || land(x, z);
    pts.push({ x, y: sobre ? 0 : WATER_Y, z, modo: sobre ? "andar" : "nadar" });
  }
  // In through the door, down into the trunk's water, up it and out on the top.
  pts.push({ x: t.ground.inner.x, y: WATER_Y - 1, z: t.ground.inner.z, modo: "nadar" });
  pts.push({ x: t.x, y: WATER_Y - 1, z: t.z, modo: "nadar" });
  pts.push({ x: t.x, y: t.rootHeight - 1.5, z: t.z, modo: "subir" });
  pts.push({ x: (t.x + comer.x) / 2, y: t.rootHeight, z: (t.z + comer.z) / 2, modo: "subir" });
  pts.push({ ...comer, modo: "andar" });
  return pts;
}

/** The grounded iceberg where it lies (paisaje.ts). */
export function varadoPose(): BergPose | undefined {
  const it = landscape().find((q) => q.model === VARADO.id);
  return it && { x: it.x, z: it.z, rot: it.rot };
}

/**
 * An Adélie's dive off the grounded iceberg: from its colony on the top down the snow ramp to the ice foot, off its edge
 * into the sea, a loop out and back, out onto the foot again with a hop and up the ramp home (real: Adélies go down to
 * the edge in groups and leap in, and leap out onto the ice: gallery `pinguino:borde-hielo`).
 */
export function rutaIcebergPinguino(home: { x: number; y: number; z: number }, at: BergPose, lado: number): PuntoViaje[] {
  const g = tabularBerg(VARADO);
  const top = WATER_Y + VARADO.freeboard;
  const foot = WATER_Y + 0.25;
  const w = (x: number, z: number, y: number, modo: ModoTramo): PuntoViaje => ({ ...toWorld({ x, z }, at), y, modo });
  const edge = -VARADO.length / 2;
  const zs = g.rampZ + lado * 4;
  return [
    { ...home },
    w(g.rampX1 + 3, zs, top, "andar"),
    w(g.rampX0, zs, foot, "andar"),
    w(edge + 1, zs, foot, "andar"),
    w(edge - 6, zs, WATER_Y - 1, "nadar"),
    w(edge - 30, g.rampZ + lado * 28, WATER_Y - 2, "nadar"),
    w(edge - 48, g.rampZ, WATER_Y - 2, "nadar"),
    w(edge - 30, g.rampZ - lado * 28, WATER_Y - 2, "nadar"),
    w(edge - 4, zs - lado * 8, WATER_Y - 0.5, "nadar"),
    w(edge + 1, zs - lado * 8, foot, "andar"),
    w(g.rampX0, zs, foot, "andar"),
    w(g.rampX1 + 3, zs, top, "andar"),
    { ...home, modo: "andar" },
  ];
}

/** A Weddell seal off the grounded iceberg hauls out on its ice foot to rest (real: they rest on ice beside the water). */
export function rutaIcebergFoca(home: { x: number; y: number; z: number }, at: BergPose, i: number): PuntoViaje[] {
  const g = tabularBerg(VARADO);
  const edge = -VARADO.length / 2;
  const z = g.rampZ - 20 - i * 6;
  return [{ ...home }, { ...toWorld({ x: edge - 3, z }, at), y: WATER_Y - 0.3, modo: "nadar" }, { ...toWorld({ x: edge + 5, z }, at), y: WATER_Y + 0.25, modo: "andar" }];
}

// ——— Every animal's journeys ———

export interface PlanViaje {
  readonly tipo: "mar" | "tierra" | "iceberg";
  /** Its ways: it takes them in turns, one each journey. */
  readonly rutas: readonly Viaje[];
  /** Where each way ends (its tree's name), for the words. */
  readonly destinos: readonly string[];
  readonly horario: Horario;
  /** Seconds behind its family's leader. */
  readonly retraso: number;
  /** Its place in the family's file (0 the leader): where it stands round the food. */
  readonly puesto: number;
  readonly buceo?: BuceoEspecie;
  readonly comida?: ComidaFavorita;
}

/** The food left on each tree's top: one heap per species that goes there, at its spot. */
export function comederos(towers: readonly TowerShape[], animals: readonly Instance[]): { readonly model: string; readonly x: number; readonly y: number; readonly z: number; readonly rot: number; readonly name: string; readonly area: string }[] {
  const visitas = visitantes(towers, animals);
  const out: { model: string; x: number; y: number; z: number; rot: number; name: string; area: string }[] = [];
  for (const t of towers) {
    const sp = visitas.get(t.id) ?? [];
    sp.forEach((s, i) => {
      const c = COMIDA_FAVORITA[s]!;
      const p = sitioCima(t, i, sp.length);
      out.push({ model: c.modelo, ...p, rot: i, name: `Comida favorita: ${c.que}`, area: `${t.id}:techo` });
    });
  }
  return out;
}

/** The land families: by species and nest (the centre of their territory). */
function familiasTierra(animals: readonly Instance[]): Map<string, Instance[]> {
  const fam = new Map<string, Instance[]>();
  for (const it of animals) {
    if (!it.life || !it.wander || it.wander.climb || it.area !== "fauna" || !COMIDA_FAVORITA[it.life.species]) continue;
    const k = `${it.life.species}|${it.wander.x.toFixed(1)}|${it.wander.z.toFixed(1)}`;
    fam.set(k, [...(fam.get(k) ?? []), it]);
  }
  return fam;
}

/** Each tree's visiting species, in a fixed order. */
function visitantes(towers: readonly TowerShape[], animals: readonly Instance[]): Map<string, string[]> {
  const v = new Map<string, string[]>();
  for (const [k, xs] of familiasTierra(animals)) {
    const w = xs[0]!.wander!;
    for (const id of torresDe(w, towers)) {
      const list = v.get(id) ?? [];
      const sp = k.split("|")[0]!;
      if (!list.includes(sp)) v.set(id, [...list, sp]);
    }
  }
  for (const list of v.values()) list.sort();
  return v;
}

/** Everyone's journeys, by instance: the marine families, the land families and the grounded iceberg's dwellers. */
export function planViajes(instances: readonly Instance[], towers: readonly TowerShape[]): Map<Instance, PlanViaje> {
  const plan = new Map<Instance, PlanViaje>();
  const byId = new Map(towers.map((t) => [t.id, t]));
  const visitas = visitantes(towers, instances);
  // The land families.
  for (const [k, xs] of familiasTierra(instances)) {
    const sp = k.split("|")[0]!;
    const w = xs[0]!.wander!;
    const v = VELOCIDADES[sp]!;
    const ids = torresDe(w, towers);
    const rutas = ids.map((id) => {
      const t = byId.get(id)!;
      const list = visitas.get(id)!;
      return viaje(rutaTierra(w, t, sitioCima(t, list.indexOf(sp), list.length), v.volar > 0), v);
    });
    const largo = Math.max(...rutas.map((r) => r.duracion));
    const horario = { cadaS: Math.max(HORARIO_TIERRA.cadaS, 2 * largo + HORARIO_TIERRA.estanciaS + 120), estanciaS: HORARIO_TIERRA.estanciaS, vuelve: true, desfaseS: Math.floor(hash01(Math.round(w.x * 7 + w.z), 3) * HORARIO_TIERRA.cadaS) };
    // The adults first (the leader, the mothers), then the young each right behind; a body and a half apart.
    const orden = [...xs].sort((a, b) => (a.life!.mother === undefined ? 0 : 1) - (b.life!.mother === undefined ? 0 : 1));
    orden.forEach((it, i) => plan.set(it, { tipo: "tierra", rutas, destinos: ids.map((id) => byId.get(id)!.building), horario, retraso: (i * 3) / Math.max(0.3, v.andar), puesto: i, comida: COMIDA_FAVORITA[sp]! }));
  }
  // The marine families (and the dolphins' pods): one loop each, half one way round and half the other.
  const mar = new Map<string, Instance[]>();
  for (const it of instances) {
    if (!it.wander || it.wander.climb || !BUCEO[it.model] || (it.area !== "mar" && it.area !== AQUARIUM_AREA) || /iceberg/.test(it.name ?? "")) continue;
    const k = `${it.model}|${it.wander.x.toFixed(1)}|${it.wander.z.toFixed(1)}|${it.area}`;
    mar.set(k, [...(mar.get(k) ?? []), it]);
  }
  for (const [k, xs] of mar) {
    const b = BUCEO[xs[0]!.model]!;
    const w = xs[0]!.wander!;
    const enGlobo = xs[0]!.area === AQUARIUM_AREA;
    const seed = Math.round(Math.abs(w.x * 13 + w.z * 7)) + k.length;
    const home = { x: w.x, y: enGlobo ? xs[0]!.y : WATER_Y - b.hondoM, z: w.z };
    const r = viaje(rutaMar(home, b.hondoM, hash01(seed, 1) < 0.5 ? 1 : -1, enGlobo), { andar: b.crucero, nadar: b.crucero, subir: b.crucero, volar: b.crucero });
    const horario = { cadaS: Math.max(HORARIO_MAR.cadaS, r.duracion + 120), estanciaS: 0, vuelve: false, desfaseS: Math.floor(hash01(seed, 2) * HORARIO_MAR.cadaS) };
    const orden = [...xs].sort((a, c) => (a.life?.mother === undefined ? 0 : 1) - (c.life?.mother === undefined ? 0 : 1));
    orden.forEach((it, i) => plan.set(it, { tipo: "mar", rutas: [r], destinos: ["el gran círculo"], horario, retraso: (i * 8) / b.crucero, puesto: i, buceo: b }));
  }
  // The grounded iceberg: its Adélies dive in threes, its seals in the water haul out.
  const at = varadoPose();
  if (at) {
    let n = 0;
    let s = 0;
    for (const it of instances) {
      if (!it.wander || !/iceberg varado/.test(it.name ?? "")) continue;
      const home = { x: it.wander.x, y: it.y, z: it.wander.z };
      if (it.model === "pinguino") {
        const grupo = Math.floor(n / 3);
        const r = viaje(rutaIcebergPinguino(home, at, grupo % 2 ? 1 : -1), { andar: 0.6, nadar: 2.2, subir: 1, volar: 0 });
        plan.set(it, { tipo: "iceberg", rutas: [r], destinos: ["el mar junto al iceberg"], horario: { cadaS: Math.max(HORARIO_ICEBERG.cadaS, r.duracion + 120), estanciaS: 0, vuelve: false, desfaseS: grupo * 211 }, retraso: (n % 3) * 4, puesto: n % 3, buceo: BUCEO.pinguino! });
        n++;
      } else if (it.model === "foca" && it.area === "mar") {
        const r = viaje(rutaIcebergFoca(home, at, s), { andar: 0.4, nadar: 1.2, subir: 1, volar: 0 });
        plan.set(it, { tipo: "iceberg", rutas: [r], destinos: ["el pie de hielo del iceberg"], horario: { cadaS: HORARIO_ICEBERG.cadaS, estanciaS: HORARIO_ICEBERG.estanciaS, vuelve: true, desfaseS: 120 + s * 300 }, retraso: 0, puesto: 0 });
        s++;
      }
    }
  }
  return plan;
}
