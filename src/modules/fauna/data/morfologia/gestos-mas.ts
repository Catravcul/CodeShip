import type { GestoId, Hueso, Morfologia, V3 } from "./tipos";
import { bloquesMundo, marcos, suelo } from "./insecto-humano";

/**
 * LOS GESTOS DE T19b (docs/design/morfologia.md §Los animales de fuera del santuario 3): correr (galope o brincos),
 * planear (las alas quietas y extendidas, las primarias abiertas como dedos; la ardilla voladora con el patagio),
 * cernirse (el cernícalo: el cuerpo inclinado, la cabeza quieta, la cola abierta y el aleteo rápido en el sitio) y trepar
 * (el treparriscos por la pared, abriendo las alas; las cabras, ladera arriba). Y lo que añaden a los gestos de siempre
 * (`gestos.ts`): las plumas de vuelo y de la cola se abren al volar y se pliegan al posarse, el patagio se recoge, la
 * marmota se yergue en alerta y el zorro salta sobre el ratón al acecho. Funciones puras del tiempo, como `gestos.ts`.
 */
export const CERCANO: Readonly<Partial<Record<GestoId, GestoId>>> = { correr: "andar", trepar: "andar", planear: "volar", cernirse: "volar" };

type Put = (id: string, d: V3) => void;
export interface Ctx {
  readonly put: Put;
  readonly rol: (r: Hueso["rol"]) => Hueso[];
  readonly escala: Record<string, V3>;
  readonly cuerpo: { y: number; pitch: number; roll: number };
  readonly by: Map<string, Hueso>;
}

const TAU = Math.PI * 2;
const LADOS = ["izq", "der"] as const;
const VUELO = new Set<GestoId>(["volar", "planear", "cernirse"]);
const TAPA: Readonly<Partial<Record<GestoId, number>>> = { correr: 0.9, planear: 1.2, cernirse: 0.7, trepar: 1.1 };
/** Lo que hace en la realidad más rápido de lo que se ve se dibuja a 12 Hz como mucho (como `ritmoVisible`). */
const visible = (hz: number): number => (hz > 20 ? 12 : Math.min(hz, 12) * 0.6);

export function gestosMas(m: Morfologia, g: GestoId, t: number, c: Ctx, base: () => void): void {
  const nuevo = g in TAPA;
  if (!nuevo || (m.plan !== "cuadrupedo" && m.plan !== "ave")) base();
  else {
    // Los párpados como en los demás gestos: cuánto tapan y un parpadeo cada 3,7 s.
    for (const h of c.rol("parpado")) c.escala[h.id] = [1, t % 3.7 > 3.55 ? 4.4 : TAPA[g]!, 1];
    if (m.plan === "ave") {
      if (g === "correr") correrAve(m, t, c);
      else if (g === "trepar") treparAve(m, t, c);
      else if (g === "cernirse") alas(m, t, c, "cernirse");
      else alas(m, t, c, "planear");
    } else if (g === "correr") correr(m, t, c);
    else if (g === "trepar") trepar(m, t, c);
    else if (g === "planear") planearPatagio(m, t, c);
  }
  if (g === "alerta" && m.movimiento.erguido) erguirse(m, t, c);
  if (g === "alerta" && m.movimiento.saltaAlAcecho) abalanzarse(t, c);
  plumas(m, g, t, c);
  for (const h of c.rol("patagio")) c.put(h.id, [0, 0, g === "planear" ? abre(h, 2) : 0]);
}

/** Lo que se abre una pieza (pluma, patagio) desde su reposo: el extremo de su rango en el eje `k` (el de más giro), visto del lado derecho. */
function abre(h: Hueso, k: number): number {
  const a = h.rango?.[0][k] ?? 0;
  const b = h.rango?.[1][k] ?? 0;
  const v = Math.abs(a) > Math.abs(b) ? a : b;
  return h.lado < 0 ? -v : v;
}

/** Las plumas de vuelo (primarias) y las de la cola (rectrices), una a una: abiertas en el aire, plegadas en tierra. */
function plumas(m: Morfologia, g: GestoId, t: number, c: Ctx): void {
  const vuela = VUELO.has(g);
  // El treparriscos abre las alas a golpes mientras trepa (enseña el carmín).
  const golpe = g === "trepar" ? Math.max(0, Math.sin(TAU * 0.7 * t)) ** 2 : 0;
  const prim = vuela ? 1 : golpe;
  const cola = g === "planear" || g === "cernirse" ? 1 : g === "volar" ? 0.55 + 0.25 * Math.sin(TAU * 0.3 * t) : g === "alerta" ? 0.3 : golpe * 0.6;
  for (const h of c.rol("pluma")) {
    const f = h.id.startsWith("rectriz") ? cola : prim;
    if (f > 0) c.put(h.id, [0, abre(h, 1) * f, 0]);
    // T20: lo que se estrecha plegado (las secundarias) recobra su ancho al abrirse.
    if (h.plegado) c.escala[h.id] = [h.plegado + (1 - h.plegado) * f, 1, 1];
  }
  // Las alas en hoz (el vencejo) llevan la mano hacia atrás también al batir.
  const b = m.movimiento.planeo?.barrido ?? 0;
  if (b && vuela) for (const l of LADOS) c.put(`mano-${l}`, [0, b, 0]);
}

/** Las alas extendidas: quietas y con su diedro (planear) o batiendo rápido con el cuerpo inclinado (cernirse). */
function alas(m: Morfologia, t: number, c: Ctx, modo: "planear" | "cernirse"): void {
  const { put, by, cuerpo } = c;
  const mv = m.movimiento;
  const diedro = mv.planeo?.diedro ?? 0.06;
  const hz = visible(mv.aleteoHz?.valor ?? 4);
  const phi = TAU * hz * t;
  const amp = modo === "cernirse" ? Math.min(1, (mv.aleteoAmp?.valor ?? 0.6) * 1.4) : 0;
  for (const l of LADOS) {
    const s = l === "izq" ? -1 : 1;
    const ry = (id: string): number => -by.get(`${id}-${l}`)!.reposo[1] * s;
    put(`humero-${l}`, [0, ry("humero") + 0.1, modo === "planear" ? diedro + 0.03 * Math.sin(TAU * 0.2 * t) : amp * Math.sin(phi)]);
    put(`radio-cubito-${l}`, [0, ry("radio-cubito"), modo === "planear" ? 0 : 0.2 * Math.sin(phi - 0.6)]);
    put(`mano-${l}`, [0, ry("mano"), modo === "planear" ? -diedro * 0.5 : 0.35 * Math.sin(phi - 1)]);
    // Las patas recogidas al planear; colgando un poco al cernirse, listas para caer sobre el topillo.
    put(`femur-v-${l}`, [modo === "planear" ? 0.6 : 0.3, 0, 0]);
    put(`tibia-v-${l}`, [modo === "planear" ? 0.8 : 0.4, 0, 0]);
  }
  if (modo === "planear") {
    // Gobierna con la cola y se ladea despacio en los giros.
    put("cola", [-0.05, 0.12 * Math.sin(TAU * 0.13 * t), 0]);
    put("cuello", [-0.15, 0, 0]);
    put("craneo", [0.1, 0.25 * Math.sin(TAU * 0.09 * t), 0]);
    cuerpo.y = 1.2;
    cuerpo.roll = 0.14 * Math.sin(TAU * 0.07 * t);
  } else {
    // El cernícalo: el cuerpo inclinado, la cola abierta y baja, y la cabeza quieta mirando al suelo.
    cuerpo.pitch = -0.55;
    cuerpo.y = 1.2 + 0.01 * Math.sin(phi);
    put("cola", [-0.25, 0, 0]);
    put("cuello", [0.35, 0, 0]);
    put("craneo", [0.45, 0, 0]);
  }
}

function correrAve(m: Morfologia, t: number, c: Ctx): void {
  // La perdiz nival sube corriendo la ladera: zancadas rápidas, el cuello adelante, las alas algo sueltas.
  const { put, cuerpo } = c;
  const f = Math.min(3, (m.movimiento.pasoHz?.valor ?? 2) * 2);
  const phi = TAU * f * t;
  for (const l of LADOS) {
    const ps = phi + (l === "izq" ? 0 : Math.PI);
    const sube = Math.max(0, Math.cos(ps));
    put(`femur-v-${l}`, [-0.55 * Math.sin(ps), 0, 0]);
    put(`tibia-v-${l}`, [0.6 * sube, 0, 0]);
    put(`pie-${l}`, [-0.45 * sube, 0, 0]);
    put(`humero-${l}`, [0, 0, -0.15]);
  }
  put("cuello", [-0.3, 0, 0]);
  put("cola", [0.15, 0, 0]);
  cuerpo.pitch = 0.12;
  cuerpo.y = 0.02 * Math.abs(Math.sin(phi));
}

function treparAve(m: Morfologia, t: number, c: Ctx): void {
  // El treparriscos sube la pared a saltitos, erguido contra la roca, picando en las grietas y abriendo las alas.
  const { put, by, cuerpo } = c;
  const salto = Math.max(0, Math.sin(TAU * 1.4 * t));
  const golpe = Math.max(0, Math.sin(TAU * 0.7 * t)) ** 2;
  for (const l of LADOS) {
    const s = l === "izq" ? -1 : 1;
    const ry = (id: string): number => -by.get(`${id}-${l}`)!.reposo[1] * s;
    put(`femur-v-${l}`, [-0.5 + 0.3 * salto, 0, 0]);
    put(`tibia-v-${l}`, [0.5 * salto, 0, 0]);
    put(`humero-${l}`, [0, ry("humero") * 0.55 * golpe, 0.35 * golpe]);
    put(`radio-cubito-${l}`, [0, ry("radio-cubito") * 0.5 * golpe, 0]);
    put(`mano-${l}`, [0, ry("mano") * 0.5 * golpe, 0]);
  }
  put("cola", [-0.3, 0, 0]);
  put("cuello", [0.25, 0, 0]);
  put("craneo", [0.35 * Math.max(0, Math.sin(TAU * 0.9 * t + 1)), 0.3 * Math.sin(TAU * 0.4 * t), 0]);
  put("mandibula", [0.15 * Math.max(0, Math.sin(TAU * 1.8 * t)), 0, 0]);
  cuerpo.pitch = -1.05;
  cuerpo.y = 0.28 + 0.08 * salto;
}

/** Las cuatro patas a su fase (0–1 del ciclo), con su amplitud y cuánto suben al avanzar. */
function pasos(c: Ctx, fase: Readonly<Record<string, number>>, f: number, t: number, amp: number, lift: number): void {
  for (const [id, off] of Object.entries(fase)) {
    const phi = TAU * (f * t - off);
    const sube = Math.max(0, Math.cos(phi));
    const l = id.endsWith("izq") ? "izq" : "der";
    c.put(id, [-amp * Math.sin(phi), 0, 0]);
    if (id.startsWith("escapula")) {
      c.put(`radio-cubito-${l}`, [lift * 1.3 * sube, 0, 0]);
      c.put(`mano-${l}`, [lift * 0.7 * sube, 0, 0]);
    } else {
      c.put(`tibia-v-${l}`, [lift * sube, 0, 0]);
      c.put(`pie-${l}`, [lift * 0.6 * sube, 0, 0]);
    }
  }
}

function correr(m: Morfologia, t: number, c: Ctx): void {
  // Galope rotatorio (las delanteras y las traseras a destiempo) o brincos (las traseras juntas, luego las delanteras):
  // la columna se flexiona y se estira con la zancada, el cuerpo vuela entre apoyos, la cola equilibra.
  const brinco = m.movimiento.carrera === "brinco";
  const f = Math.min(3.2, (m.movimiento.pasoHz?.valor ?? 1) * 2.2);
  const fase = brinco ? { "femur-v-izq": 0, "femur-v-der": 0.04, "escapula-izq": 0.5, "escapula-der": 0.54 } : { "femur-v-izq": 0, "femur-v-der": 0.1, "escapula-izq": 0.5, "escapula-der": 0.6 };
  pasos(c, fase, f, t, 0.7, 0.55);
  const phi = TAU * f * t;
  c.put("columna-1", [0.1 * Math.sin(phi), 0, 0]);
  c.put("pelvis", [0.08 * Math.sin(phi - 0.5), 0, 0]);
  c.put("cuello", [-0.25 + 0.1 * Math.sin(phi + 1), 0, 0]);
  for (const h of c.rol("oreja")) c.put(h.id, [0.35, 0, 0]);
  c.rol("cola").forEach((h, i) => c.put(h.id, [i === 0 ? -0.2 : 0.05 * Math.sin(phi - i), 0.1 * Math.sin(phi - i * 0.6), 0]));
  c.cuerpo.y = (brinco ? 0.06 : 0.035) * Math.max(0, Math.sin(phi));
  c.cuerpo.pitch = (brinco ? 0.12 : 0.05) * Math.sin(phi + 0.5);
}

function trepar(m: Morfologia, t: number, c: Ctx): void {
  // Las cabras ladera arriba: paso lento, la pata sube mucho, el cuerpo inclinado hacia arriba, el cuello estirado.
  const f = (m.movimiento.pasoHz?.valor ?? 1) * 0.8;
  pasos(c, { "femur-v-izq": 0, "escapula-izq": 0.25, "femur-v-der": 0.5, "escapula-der": 0.75 }, f, t, 0.4, 0.8);
  c.put("cuello", [-0.15, 0, 0]);
  c.put("craneo", [0.15, 0.2 * Math.sin(TAU * 0.3 * t), 0]);
  c.cuerpo.pitch = -0.22;
  c.cuerpo.y = 0.1;
}

function planearPatagio(m: Morfologia, t: number, c: Ctx): void {
  // La ardilla voladora: las cuatro patas abiertas a los lados tensan el patagio; la cola larga hace de timón.
  for (const l of LADOS) {
    c.put(`escapula-${l}`, [0.45, 0, 1.3]);
    c.put(`humero-${l}`, [-0.5, 0, 0]);
    c.put(`radio-cubito-${l}`, [0.05, 0, 0]);
    c.put(`femur-v-${l}`, [0.35, 0, 1.25]);
    c.put(`tibia-v-${l}`, [-0.3, 0, 0]);
  }
  c.rol("cola").forEach((h, i) => c.put(h.id, [i === 0 ? -0.35 : 0.04 * Math.sin(TAU * 0.4 * t - i), 0.08 * Math.sin(TAU * 0.25 * t - i * 0.5), 0]));
  c.put("cuello", [-0.1, 0, 0]);
  c.cuerpo.y = 1.0;
  c.cuerpo.roll = 0.1 * Math.sin(TAU * 0.15 * t);
}

const ERGUIDA = new Map<string, number>();
function erguirse(m: Morfologia, t: number, c: Ctx): void {
  // La marmota vigila erguida sobre las patas traseras, las manos junto al pecho, y silba.
  const { put, cuerpo } = c;
  cuerpo.pitch = -1.2;
  for (const l of LADOS) {
    put(`escapula-${l}`, [0.75, 0, 0]);
    put(`radio-cubito-${l}`, [-0.8, 0, 0]);
    put(`femur-v-${l}`, [0.15, 0, 0]);
    put(`tibia-v-${l}`, [0.85, 0, 0]);
    put(`pie-${l}`, [-0.9, 0, 0]);
  }
  put("cuello", [0.85, 0, 0]);
  put("craneo", [0.55, 0, 0]);
  put("mandibula", [Math.max(0, Math.sin(TAU * 0.5 * t)) ** 8 * 0.35, 0, 0]);
  for (const h of c.rol("cola")) put(h.id, [-0.3, 0, 0]);
  // De pie sobre los pies: lo más bajo del cuerpo, a ras del suelo (una vez por especie, con la pose quieta).
  let y = ERGUIDA.get(m.id);
  if (y === undefined) {
    const giro: Record<string, V3> = {};
    for (const l of LADOS)
      Object.assign(giro, { [`escapula-${l}`]: [0.75, 0, 0], [`radio-cubito-${l}`]: [-0.8, 0, 0], [`femur-v-${l}`]: [0.15, 0, 0], [`tibia-v-${l}`]: [0.85, 0, 0], [`pie-${l}`]: [-0.9, 0, 0] });
    y = -suelo(bloquesMundo(m.esqueleto, marcos(m.esqueleto, giro, { y: 0, pitch: -1.2, roll: 0 })));
    ERGUIDA.set(m.id, y);
  }
  cuerpo.y = y;
}

function abalanzarse(t: number, c: Ctx): void {
  // El zorro al acecho: escucha, se agacha y salta en arco sobre el ratón, cayendo de morro con las patas delante.
  const u = (t % 4.5) / 4.5;
  if (u < 0.5) return;
  if (u < 0.7) {
    const k = (u - 0.5) / 0.2;
    c.cuerpo.y = -0.04 * k;
    for (const l of LADOS) c.put(`tibia-v-${l}`, [0.4 * k, 0, 0]);
    return;
  }
  const k = (u - 0.7) / 0.3;
  c.cuerpo.y = 0.9 * Math.sin(Math.PI * k);
  c.cuerpo.pitch = -0.6 + 1.5 * k;
  for (const l of LADOS) {
    c.put(`escapula-${l}`, [-0.7, 0, 0]);
    c.put(`femur-v-${l}`, [0.6, 0, 0]);
  }
  for (const h of c.rol("cola")) c.put(h.id, [0.2 * (1 - k), 0, 0]);
}
