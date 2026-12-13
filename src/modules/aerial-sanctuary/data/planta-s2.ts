import type { Rect } from "../domain/walk";
import type { WayPoint } from "../domain/route";
import type { Instance } from "@modules/sanctuary-one/data/layout";
import { AUTOSUSTENTO_S2, BALANCE_S2, CONSOLA_PLANTA, ENTRADA_S2, FONDO_MARINO, PLANTA_S2, RESIDENTES_S2, cotasS2, piezasPlanta, presionBar, type PiezaPlanta } from "./fondo-marino";
import { centroEsfera, sueloEsfera } from "./pisos-esfera";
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
  b.machine({ id: "s2-submarino", kind: "submarino", island: "entrenamiento", area: "autosustento:esclusa", label: "Submarino de la esclusa (DSV Limiting Factor)", what: `Sube a bordo: entra en la esclusa de la compuerta de arriba, se cambia el agua y sale al fondo de la fosa de las Sandwich del Sur, a ${FONDO_MARINO.marM.value.toLocaleString("es-ES")} m; la misma compuerta te trae de vuelta`, x: m.x, y: m.y, z: m.z }, pid);
  entradas.push({ id: "autosustento:esclusa", area: "autosustento:esclusa", tower: tower.id, building: tower.label, label: "Esclusa de la nave", kind: "tunel", x: m.x, y: m.y, z: m.z, out: { x: out.x / l, z: out.z / l }, point: pid });
  const K = cotasS2();
  const esclusa = inst.get("s2-esclusa")!;
  b.area({
    id: "autosustento:esclusa",
    island: "entrenamiento",
    label: "Esclusa de la nave: la compuerta de arriba, al fondo de la fosa",
    desc: `${esclusa.que}. La nave es una excavación bajo el fondo de la fosa: el fondo a ${(-K.fondo).toLocaleString("es-ES")} m, ${FONDO_MARINO.rocaEncimaM.value} m de roca, y la esfera de ${(-K.cima).toLocaleString("es-ES")} a ${(-K.base).toLocaleString("es-ES")} m bajo el mar; alrededor de la compuerta se ve la roca excavada`,
    reality: esclusa.reality,
    centre: { x: m.x, y: m.y, z: m.z },
    half: { x: ENTRADA_S2.pozoR, y: ENTRADA_S2.pozoR, z: ENTRADA_S2.pozoR },
    point: pid,
    tower,
  });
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
  /** The lock chamber, between the two gates (the submarine, 4,6 m, fits with room). */
  camara: 14,
  compuertaExterior: 24,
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
