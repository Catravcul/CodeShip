import type { Rect } from "../domain/walk";
import type { WayPoint } from "../domain/route";
import type { Instance } from "@modules/sanctuary-one/data/layout";
import { AUTOSUSTENTO_S2, BALANCE_S2, CONSOLA_PLANTA, ENTRADA_S2, FONDO_MARINO, largoEsclusaArriba, PLANTA_S2, RESIDENTES_S2, cotasS2, piezasPlanta, presionBar, type PiezaPlanta } from "./fondo-marino";
import { centroEsfera, sueloEsfera } from "./pisos-esfera";
import { compuerta, dondeCompuerta } from "./compuertas";
import { SALAS_PN, PLANTA_NUCLEAR } from "./planta-nuclear";
import { sitiosFondo } from "./fondo-hadal";
import { lugaresJefesFondo } from "./jefes-fondo";
import type { EntradaVuelo, HollowBuilder } from "./montana";

/**
 * THE PLANT OF SANCTUARY 2 BUILT INTO THE SHIP (D65, T65; data/fondo-marino.ts): its floor in its bubble, its pieces (sanctuary
 * 1's models as its floors' things, drawn by its scene; the ISS racks, drawn by adapters/three/s2-fondo.ts), its machines
 * with their challenges, its areas in the Map and the entrance's (the shaft from the sea floor, with its water lock).
 */

/** A piece where it stands in the world. */
export interface PiezaEnMundo extends PiezaPlanta {
  readonly wx: number;
  readonly wy: number;
  readonly wz: number;
}

/** The plant's floor's middle and height, and its pieces in the world (the ship's middle at (hx, hz)). */
export function plantaEnMundo(hx: number, hz: number): { readonly c: { readonly x: number; readonly z: number }; readonly y: number; readonly piezas: readonly PiezaEnMundo[] } {
  const c = centroEsfera(PLANTA_S2.def, hx, hz);
  const y = sueloEsfera(PLANTA_S2.def);
  return { c, y, piezas: piezasPlanta().map((p) => ({ ...p, wx: c.x + p.x, wy: y, wz: c.z + p.z })) };
}

/** A piece's footprint on the plan (turned by a quarter or not). */
export function huella(p: PiezaEnMundo): Rect {
  const q = Math.abs(Math.sin(p.rot)) > 0.5;
  const hw = (q ? p.d : p.w) / 2;
  const hd = (q ? p.w : p.d) / 2;
  return { x0: p.wx - hw, x1: p.wx + hw, z0: p.wz - hd, z1: p.wz + hd };
}

/** The sphere: its middle and radius (data/esfera.ts ESFERA; given, so as not to load the hall's data from here). */
export interface EsferaNave {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}

/** Where the entrance's shaft comes into the sphere `E` (D65), and a point `dentro` m inside its mouth, in the water. */
export function bocaDelPozo(E: EsferaNave, dentro = 0): { readonly x: number; readonly y: number; readonly z: number; readonly dir: { readonly x: number; readonly y: number; readonly z: number } } {
  const t = (ENTRADA_S2.polarDeg * Math.PI) / 180;
  const f = (ENTRADA_S2.azDeg * Math.PI) / 180;
  // As data/esfera.ts sphereDir: from the upper pole, and from east (+x) towards north (+z).
  const dir = { x: Math.sin(t) * Math.cos(f), y: Math.cos(t), z: Math.sin(t) * Math.sin(f) };
  const k = E.r - dentro;
  return { x: E.x + dir.x * k, y: E.y + dir.y * k, z: E.z + dir.z * k, dir };
}

export interface PlantaS2 {
  readonly c: { readonly x: number; readonly z: number };
  readonly y: number;
  readonly piezas: readonly PiezaEnMundo[];
  readonly rect: Rect;
}

const NOMBRES: Readonly<Record<string, string>> = {
  "fotobio-1": "Fotobiorreactores de espirulina",
  "fotobio-cuadro": "Cuadro de los fotobiorreactores",
  "vf-rack-1": "Huerto vertical de la nave",
  "vf-dosificador": "Dosificador de la solución nutritiva",
  "compost-1": "Compostadores",
  [CONSOLA_PLANTA.id]: CONSOLA_PLANTA.nombre,
};

/**
 * Builds the plant's floor and its pieces' solids; sanctuary 1's pieces go to its things (`instances`), with the
 * submarine moored under the entrance's shaft, out of its water lock (the sphere `E`).
 */
export function buildPlantaS2(b: HollowBuilder, instances: Instance[], H: { readonly x: number; readonly z: number }, E: EsferaNave): PlantaS2 {
  const P = plantaEnMundo(H.x, H.z);
  const h = PLANTA_S2.half;
  const id = PLANTA_S2.def.id;
  const rect = { x0: P.c.x - h, x1: P.c.x + h, z0: P.c.z - h, z1: P.c.z + h };
  b.floor(id, P.y, rect, `${id}:suelo`);
  // Its deck: steel plates like the special floor's platform.
  b.block("plataforma-especial", { ...rect, y0: P.y - 0.5, y1: P.y - 0.02 }, false);
  for (const p of P.piezas) {
    b.solid({ ...huella(p), y0: P.y, y1: P.y + p.h });
    if (p.model) instances.push({ model: p.model, x: p.wx, y: P.y, z: p.wz, rot: p.rot, area: id, ...(NOMBRES[p.id] ? { name: NOMBRES[p.id]! } : {}) });
  }
  // The submarine (sanctuary 1's, Triton 3300/3) is drawn apart (adapters/three/s2-fondo.ts), as it goes up and down the
  // shaft (D103, T80: `viajeEsclusa`); it waits moored in the water under the shaft's mouth.
  void E;
  return { ...P, rect };
}

/** T97: the place in the water in front of the nuclear plant's gate (a point one flies to). */
export const PUNTO_COMPUERTA_PLANTA = "planta-nuclear:compuerta";
/**
 * T105 (D137: «he volado hasta la compuerta y no he visto la opción de salir al fondo marino»): the gates' machines are
 * reached in 3D from this far (m), swimming or flying: from the gate itself (its machine is 20 m or 32 m in the water in
 * front of it) and all round (nuestro; the other machines need her within ~1 m). T113: measured to the whole stretch from
 * the machine to the gate on the wall (`reachAxis`), so it also shows at the gate and on the rock round it.
 */
export const ALCANCE_COMPUERTA_M = 36;
/** T113: the gate on the wall, the far end of its machine's reach (domain/alcance.ts): its button shows all round it. */
const ejeCompuerta = (p: { readonly x: number; readonly y: number; readonly z: number }) => ({ x: p.x, y: p.y, z: p.z });

type WalkNear = (prefix: string, from: string, to: { x: number; z: number }, endId: string, box: Rect) => string | undefined;

/**
 * The plant in the Map and Áreas (D65): the plant, a machine with its challenge at each system that has one (the ISS's
 * repairs, sanctuary 1's crops and spirulina), and the entrance: the shaft's mouth in the sphere, a place one flies to,
 * with the systems of the rock and of the lock-house on the sea floor.
 */
export function plantaEnAreas(b: HollowBuilder, P: PlantaS2, E: EsferaNave, entradas: EntradaVuelo[], entradaDe: (area: string) => EntradaVuelo | undefined, walkNear: WalkNear, areaBox: (area: string) => Rect | undefined): void {
  const id = PLANTA_S2.def.id;
  const tower = { id: PLANTA_S2.def.tower, label: PLANTA_S2.label };
  const st = entradaDe(id);
  const fbox = areaBox(id);
  if (!st || !fbox) return;
  const B = BALANCE_S2;
  const box = { x0: Math.min(fbox.x0, st.x), x1: Math.max(fbox.x1, st.x), z0: Math.min(fbox.z0, st.z), z1: Math.max(fbox.z1, st.z) };
  b.area({
    id,
    island: "entrenamiento",
    label: PLANTA_S2.label,
    desc: `La burbuja de las máquinas que sostienen la nave bajo el fondo del mar para ${RESIDENTES_S2.value} residentes (Cold Sanctuary, la base habitable): oxígeno (plantas ${String(Math.round(B.o2.cultivos * 10) / 10).replace(".", ",")} kg, espirulina y electrólisis), CO₂, agua al 98 %, huerto de ${Math.round(B.areaCultivo)} m², espirulina y compost; sin granjas de animales`,
    reality: PLANTA_S2.reality,
    centre: { x: P.c.x, y: P.y + 1, z: P.c.z },
    half: { x: PLANTA_S2.half, y: 1, z: PLANTA_S2.half },
    point: st.point,
    floorY: P.y,
    tower,
  });
  const inst = new Map(AUTOSUSTENTO_S2.map((s) => [s.id, s]));
  for (const p of P.piezas) {
    const s = p.maquina ? inst.get(p.maquina) : undefined;
    if (!s) continue;
    const area = `autosustento:${s.id}`;
    const end = walkNear(area, st.point, { x: p.wx, z: p.wz }, `${area}:junto`, box);
    if (!end) continue;
    const e = b.points.find((q) => q.id === end)!;
    if (s.reto) b.machine({ id: s.id, kind: "servicio", island: "entrenamiento", area, label: s.nombre, what: s.que, x: e.x, y: e.y, z: e.z, reto: s.reto }, end);
    b.area({ id: area, island: "entrenamiento", label: s.nombre, desc: s.que, reality: s.reality, centre: { x: p.wx, y: P.y + p.h / 2, z: p.wz }, half: { x: p.w / 2, y: p.h / 2, z: p.d / 2 }, point: end, floorY: P.y, tower });
  }
  // D103 (T80): the console with the live balance, a place of its own in the Map.
  const con = P.piezas.find((p) => p.id === CONSOLA_PLANTA.id);
  const cEnd = con && walkNear("autosustento:consola", st.point, { x: con.wx, z: con.wz }, "autosustento:consola:junto", box);
  if (con && cEnd)
    b.area({ id: "autosustento:consola", island: "entrenamiento", label: CONSOLA_PLANTA.nombre, desc: "Sus pantallas dan el balance de la planta hora a hora: el O₂ que se respira y el que dan las plantas (con los LED encendidos), el electrolizador y el tanque; el agua usada, la recuperada y la desalada; los kW de ahora y los kWh del día", reality: "real", centre: { x: con.wx, y: P.y + 0.65, z: con.wz }, half: { x: 0.9, y: 0.65, z: 0.45 }, point: cEnd, floorY: P.y, tower });
  // The entrance: the shaft's mouth in the sphere (in the water, 20 m in), where one flies to and from.
  const m = bocaDelPozo(E, 20);
  const pid = b.point("autosustento:esclusa", m.x, m.y, m.z);
  const i = b.points.findIndex((q) => q.id === pid);
  (b.points as WayPoint[])[i] = { ...b.points[i]!, fly: "autosustento:esclusa" };
  const out = { x: -m.dir.x, z: -m.dir.z };
  const l = Math.hypot(out.x, out.z) || 1;
  // D103 (T80): the submarine moored there takes her into the lock and up the shaft to the moon pool, and back.
  b.machine({ id: "s2-submarino", kind: "submarino", island: "entrenamiento", area: "autosustento:esclusa", label: "Compuerta de arriba: al fondo de la fosa", what: `Sal nadando al fondo de la fosa de las Sandwich del Sur, a ${FONDO_MARINO.marM.value.toLocaleString("es-ES")} m, con los hechizos «Abismo» (respirar el agua, la presión y el frío) y «Luz», o sube al submarino de la esclusa (el DSV Limiting Factor): la esclusa cambia el agua y la compuerta exterior se abre; la misma compuerta te trae de vuelta`, x: m.x, y: m.y, z: m.z, reachM: ALCANCE_COMPUERTA_M, reachAxis: ejeCompuerta(bocaDelPozo(E, 0)) }, pid);
  entradas.push({ id: "autosustento:esclusa", area: "autosustento:esclusa", tower: tower.id, building: tower.label, label: "Esclusa de la nave", kind: "tunel", x: m.x, y: m.y, z: m.z, out: { x: out.x / l, z: out.z / l }, point: pid });
  const K = cotasS2();
  const esclusa = inst.get("s2-esclusa")!;
  b.area({
    id: "autosustento:esclusa",
    island: "entrenamiento",
    label: "Esclusa de la nave: la compuerta de arriba, al fondo de la fosa",
    desc: `${esclusa.que}. La nave es una excavación bajo el fondo de la fosa: el fondo a ${(-K.fondo).toLocaleString("es-ES")} m, ${FONDO_MARINO.rocaEncimaM.value} m de roca, y la esfera de ${(-K.cima).toLocaleString("es-ES")} a ${(-K.base).toLocaleString("es-ES")} m bajo el mar; alrededor de la compuerta se ve la roca excavada. T105: se sale nadando (con «Abismo» y «Luz») o en el submarino; su botón naranja sale al llegar volando o nadando a menos de ${ALCANCE_COMPUERTA_M} m`,
    reality: esclusa.reality,
    centre: { x: m.x, y: m.y, z: m.z },
    half: { x: ENTRADA_S2.pozoR, y: ENTRADA_S2.pozoR, z: ENTRADA_S2.pozoR },
    point: pid,
    tower,
  });
  // T97 (D125): the second gate, to the nuclear plant, in the wall; one flies to the water in front of it, and its
  // caverns (another scene) are in the Map by it.
  const cp = compuerta("compuerta-planta");
  if (cp) {
    const q = dondeCompuerta(E, cp, 32);
    const gid = b.point(PUNTO_COMPUERTA_PLANTA, q.x, q.y, q.z);
    const gi = b.points.findIndex((p) => p.id === gid);
    (b.points as WayPoint[])[gi] = { ...b.points[gi]!, fly: PUNTO_COMPUERTA_PLANTA };
    const o = { x: -q.dir.x, z: -q.dir.z };
    const ol = Math.hypot(o.x, o.z) || 1;
    b.machine({ id: "s2-compuerta-planta", kind: "compuerta", island: "entrenamiento", area: PUNTO_COMPUERTA_PLANTA, label: cp.nombre, what: `${cp.cruzar}: la esclusa se vacía y se abre en seco; dentro, el microrreactor eVinci de ${PLANTA_NUCLEAR.microrreactorMWe.value} MWe y el TRIGA de ${PLANTA_NUCLEAR.trigaMW.value} MW en su piscina`, x: q.x, y: q.y, z: q.z, reachM: ALCANCE_COMPUERTA_M, reachAxis: ejeCompuerta(dondeCompuerta(E, cp, 0)) }, gid);
    entradas.push({ id: PUNTO_COMPUERTA_PLANTA, area: PUNTO_COMPUERTA_PLANTA, tower: tower.id, building: tower.label, label: cp.nombre, kind: "tunel", x: q.x, y: q.y, z: q.z, out: { x: o.x / ol, z: o.z / ol }, point: gid });
    b.area({ id: PUNTO_COMPUERTA_PLANTA, island: "entrenamiento", label: `${cp.nombre}: la Central y la Planta Atómica`, desc: `${cp.cruzar}. La planta, real y a escala (Cold Sanctuary §25): dos filas de cavernas de 46 × 30 m excavadas en la roca, con ${PLANTA_NUCLEAR.rocaM.value} m de roca o más hasta los pisos y el fondo del mar`, reality: "ficcion", centre: { x: q.x, y: q.y, z: q.z }, half: { x: 6, y: 6, z: 6 }, point: gid, tower });
    // T108 (D138): each room where it is behind the gate (its plan along the gate's way out, past 60 m of rock), so the
    // Mapa draws the plant as it is; «Ir» flies to the gate and walks on to the room through it (aerial-sanctuary.ts).
    const w = dondeCompuerta(E, cp, 0);
    const lejos = PLANTA_NUCLEAR.rocaM.value + 12;
    for (const s of SALAS_PN.filter((x) => x.id !== "esclusa")) {
      const along = lejos + (s.x0 + s.x1) / 2;
      const side = (s.z0 + s.z1) / 2;
      b.area({ id: `planta-nuclear:${s.id}`, island: "entrenamiento", label: `${s.nombre} (planta nuclear)`, desc: `${s.que} (tras la compuerta de la planta: otra escena)`, reality: s.reality, centre: { x: w.x + w.dir.x * along - w.dir.z * side, y: w.y + s.alto / 2, z: w.z + w.dir.z * along + w.dir.x * side }, half: { x: (s.x1 - s.x0) / 2, y: s.alto / 2, z: (s.z1 - s.z0) / 2 }, point: gid, tower });
    }
  }
  // T108 (D138): the trench floor's places (data/fondo-hadal.ts sitiosFondo), over the shaft's top where the floor is:
  // «Ir» flies to the upper gate and goes out through it (swimming or in the submarine) and on to the place.
  const top = enElPozo(E, largoPozo(E));
  for (const s of [...sitiosFondo(), ...lugaresJefesFondo()])
    b.area({ id: `fondo-hadal:${s.id}`, island: "entrenamiento", label: `${s.nombre} (fondo de la fosa)`, desc: `${s.que} (tras la compuerta de arriba: otra escena)`, reality: s.reality, centre: { x: top.x + s.x, y: top.y + 4, z: top.z + s.z }, half: { x: s.r, y: 4, z: s.r }, point: pid, tower });
  // What is in the rock round the sphere and in the lock-house on the sea floor: no walking there (CS §4), its area by the shaft.
  for (const s of AUTOSUSTENTO_S2.filter((q) => q.donde !== "planta" && q.id !== "s2-esclusa"))
    b.area({ id: `autosustento:${s.id}`, island: "entrenamiento", label: s.nombre, desc: `${s.que} (${s.donde === "roca" ? "en la roca, fuera de la esfera: no se entra" : "en la casa de la esclusa, en el fondo del mar"})`, reality: s.reality, centre: { x: m.x, y: m.y, z: m.z }, half: { x: 2, y: 2, z: 2 }, point: pid, tower });
}

/**
 * THE LOCK AND THE SHAFT INSIDE (D103, T80; relevo de T65: «el interior de la esclusa: entrar al pozo y subir al
 * submarino»). Along the shaft's axis (`k` m from its mouth in the sphere, out and up; negative: in the sphere's water):
 * the submarine's mooring, the lock's inner gate at the mouth, the lock chamber where the ship's water is changed for the
 * sea's, its outer gate, the shaft up through the rock and the moon pool of the lock-house on the sea floor. Real, from
 * Aquarius' moon pool and the locks of the ships' docks (ENTRADA_S2.source); the lengths, ours.
 */
export const ESCLUSA_S2 = {
  /** The inner gate (flush with the rock, the painted sky's lining cut there: s2-fondo.ts ROCA + 1). */
  compuertaInterior: 5,
  /**
   * The lock chamber, between the two gates (D146, T110): as long as what must pass and its margin at each end (the crab
   * leaving, ~144 m; at least T80's 19 m for the submarine). The submarine waits in its middle.
   */
  camara: 5 + largoEsclusaArriba() / 2,
  compuertaExterior: 5 + largoEsclusaArriba(),
  /**
   * The gates' leaves (D146): steel, as thick as a share of the opening that the rolling gates of the Panama Canal's new
   * locks have (57,6 m long, 10 m thick: real, ACP 2016), m.
   */
  hojaGrosor: Math.max(0.6, (10 / 57.6) * 2 * ENTRADA_S2.pozoR),
  /** The water's change in the chamber, s of the scene (ours: a few minutes, shortened). */
  cambioAguaS: 6,
  /** Its speed in the lock, m/s (Limiting Factor: 2–3 nudos de lado, ~1,3 m/s; here, quicker to see it all). */
  velocidad: 6,
  /** The lock-house's room over the moon pool: its half side and height, m. */
  casaHalf: 16,
  casaAlto: 8,
} as const;

/** The shaft's length along its axis, from its mouth in the sphere `E` up to the sea floor (60 m of rock over the sphere's top). */
export function largoPozo(E: EsferaNave): number {
  const b = bocaDelPozo(E, 0);
  return (E.y + E.r + FONDO_MARINO.rocaEncimaM.value - b.y) / b.dir.y;
}

/** A point `k` m along the shaft's axis from its mouth (out and up; negative: in the sphere). */
export function enElPozo(E: EsferaNave, k: number): { readonly x: number; readonly y: number; readonly z: number } {
  const b = bocaDelPozo(E, 0);
  return { x: b.x + b.dir.x * k, y: b.y + b.dir.y * k, z: b.z + b.dir.z * k };
}

/** A leg of the ride: from `desde` to `hasta` (k along the axis) in `s` seconds, with what she sees. */
export interface TramoEsclusa {
  readonly desde: number;
  readonly hasta: number;
  readonly s: number;
  readonly label: string;
}

/**
 * Past the outer gate (D124, T96: no tunnel): the submarine goes out this far, m, and there the scene changes to the
 * floor of the trench (src/fondo-hadal.ts, through the gate's host src/compuerta-host.ts); coming back, it starts here.
 */
export const FUERA_DE_LA_ESCLUSA = ESCLUSA_S2.compuertaExterior + 6;

/**
 * The ride in the submarine through the upper gate (D124): out from the mooring to past the outer gate (`subir`: then
 * the trench's scene), or back in from there to the mooring. The two gates never open at once.
 */
export function viajeEsclusa(E: EsferaNave, subir = true): TramoEsclusa[] {
  void E;
  const X = ESCLUSA_S2;
  const v = X.velocidad;
  const amarre = -ENTRADA_S2.submarinoDentro;
  const fuera = FUERA_DE_LA_ESCLUSA;
  const t = (a: number, b: number) => Math.abs(b - a) / v;
  const bar = Math.round(presionBar(FONDO_MARINO.marM.value));
  const up: TramoEsclusa[] = [
    { desde: amarre, hasta: X.camara, s: t(amarre, X.camara), label: "La compuerta de arriba se abre: el submarino entra en la esclusa" },
    { desde: X.camara, hasta: X.camara, s: X.cambioAguaS, label: `Esclusa cerrada: se cambia el agua de la nave por la del mar (${FONDO_MARINO.aguaFondoC.toLocaleString("es-ES")} °C, ~${bar} bar)` },
    { desde: X.camara, hasta: fuera, s: t(X.camara, fuera), label: `Se abre la compuerta exterior: el fondo de la fosa de las Sandwich del Sur, a ${FONDO_MARINO.marM.value.toLocaleString("es-ES")} m` },
  ];
  if (subir) return up;
  return [
    { desde: fuera, hasta: X.camara, s: t(fuera, X.camara), label: "De vuelta por la compuerta exterior: el submarino entra en la esclusa" },
    { desde: X.camara, hasta: X.camara, s: X.cambioAguaS, label: "Esclusa cerrada: se cambia el agua del mar por la de la nave" },
    { desde: X.camara, hasta: amarre, s: t(X.camara, amarre), label: "Se abre la compuerta de arriba: el submarino vuelve a su amarre en la nave" },
  ];
}

/** Where the submarine is `t` s into the ride (k along the axis), the leg's label, and whether it is over. */
export function enViaje(tramos: readonly TramoEsclusa[], t: number): { readonly k: number; readonly label: string; readonly fin: boolean } {
  let r = t;
  for (const q of tramos) {
    if (r <= q.s) return { k: q.desde + (q.hasta - q.desde) * (q.s > 0 ? r / q.s : 1), label: q.label, fin: false };
    r -= q.s;
  }
  const last = tramos.at(-1)!;
  return { k: last.hasta, label: last.label, fin: true };
}

/** Is each gate open with the submarine at `k`? The inner one while it passes the mouth; the outer one, above the chamber. */
export function compuertasAbiertas(k: number, cambiando: boolean): { readonly interior: boolean; readonly exterior: boolean } {
  const X = ESCLUSA_S2;
  return { interior: !cambiando && k < X.camara - 0.5 && k > -ENTRADA_S2.submarinoDentro + 2, exterior: !cambiando && k > X.camara + 0.5 && k < X.compuertaExterior + 8 };
}
