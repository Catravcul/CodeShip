import { espejo, type Adorno, type Bloque } from "./insecto";
import { LADO, type Dato, type Hueso, type Medida, type Morfologia, type Movimiento, type Plan, type Rol, type V3 } from "./tipos";

/**
 * LOS VERTEBRADOS POR HUESOS (docs/design/morfologia.md; como `CubeCreature.cs` de Cold Sanctuary, un cubo por hueso o
 * grupo de huesos, cada uno en su articulación): cráneo y mandíbula, el cuello, la columna en bloques (torácica y lumbar;
 * cada bloque dice cuántas vértebras junta), la cintura escapular (escápula) con húmero, radio y cúbito y mano, la
 * pélvica con fémur, tibia y pie, la cola en tramos. La cara, de cubos como `CubeFace.cs`: ojos con su brillo, párpados
 * que se cierran para expresar (alerta, calma, parpadeo), orejas, nariz o espiráculo, mandíbula que se abre.
 *
 * Cuatro planes: cetáceo (aletas pectorales con los huesos del brazo, pelvis vestigial, aleta caudal), pinnípedo (aletas
 * delanteras cortas, traseras hacia atrás), cuadrúpedo y ave (alas con húmero, radio y cúbito y mano, y sus plumas).
 * Convenios: las patas bajan por su −y local y se doblan en x (positivo = el pie hacia atrás); las aletas y las alas
 * salen por ±x y baten en z; el eje del cuerpo va por z. La raíz es la columna torácica (`columna-0`).
 */

export interface Base {
  readonly id: string;
  readonly nombre: string;
  readonly latin: string;
  readonly donde: string;
  readonly largo: Dato<number>;
  readonly paleta: Readonly<Record<string, number>>;
  readonly movimiento: Movimiento;
  readonly medidas: readonly Medida[];
  readonly adornos?: readonly Adorno[];
  /** Huesos propios de la especie con su giro (cuernos, cornamenta, colmillos): van antes que los adornos. */
  readonly piezas?: readonly Pieza[];
}

/**
 * Un hueso propio de la especie (T19a): como un adorno, pero girado en su reposo y, si tiene rango, articulado. Se da
 * para el lado derecho; con `espejo`, el izquierdo se refleja (x, y el giro en y y z cambian de signo; «{l}» del padre
 * toma izq / der).
 */
export interface Pieza {
  readonly id: string;
  readonly padre: string;
  readonly rol?: Rol;
  readonly en: V3;
  readonly reposo?: V3;
  readonly centro?: V3;
  readonly tam: V3;
  readonly color: string;
  readonly espejo?: boolean;
  readonly rango?: readonly [V3, V3];
}

/** Un tramo de pieza que sale por su +y (un cuerno, un candil): largo, grosor y su giro desde el anterior. */
export const tramo = (id: string, padre: string, en: V3, reposo: V3, l: number, g: number, color: string, rol: Rol = "cuerno", fondo = g): Pieza => ({
  id, padre, rol, en, reposo, centro: [0, l / 2, 0], tam: [g, l, fondo], color, espejo: true,
});

export interface Cabeza {
  readonly craneo: Bloque;
  readonly mandibula: Bloque;
  /** El ojo (lado del cubo, L) y dónde va sobre el cráneo (fracciones de su tamaño: x, y, z). */
  readonly ojo: number;
  readonly ojoEn: V3;
  readonly orejas?: { readonly tam: V3 };
  /** Hocico (cuadrúpedos, focas): un bloque delante del cráneo, sobre la mandíbula. */
  readonly hocico?: Bloque;
  /** Espiráculos (cetáceos): 1 en los odontocetos, 2 en los misticetos. */
  readonly espiraculos?: 1 | 2;
}

export interface CetaceoSpec extends Base {
  readonly cabeza: Cabeza;
  readonly cuello: Bloque;
  readonly toracica: Bloque;
  readonly lumbar: Bloque;
  readonly caudal: readonly Bloque[];
  readonly aletaCaudal: { readonly envergadura: number; readonly cuerda: number };
  readonly aletaDorsal: { readonly alto: number; readonly largo: number; readonly donde: number };
  /** Húmero, radio y cúbito, mano (largos, L) y la cuerda de la aleta. */
  readonly aletaPectoral: { readonly huesos: readonly [number, number, number]; readonly cuerda: number };
}

export interface PinnipedoSpec extends Base {
  readonly cabeza: Cabeza;
  readonly cuello: Bloque;
  readonly toracica: Bloque;
  readonly lumbar: Bloque;
  readonly pelvis: Bloque;
  readonly cola: number;
  /** Escápula, húmero, radio y cúbito, mano. */
  readonly delanteras: readonly [number, number, number, number];
  /** Fémur, tibia y peroné, pie (la aleta trasera). */
  readonly traseras: readonly [number, number, number];
  readonly grosorAleta: number;
  /** Puede girar las aletas traseras hacia delante, bajo el cuerpo, y andar a cuatro patas (la morsa, los otáridos). */
  readonly giraTraseras?: boolean;
}

export interface CuadrupedoSpec extends Base {
  readonly cabeza: Cabeza;
  readonly cuello: Bloque;
  readonly cuelloAlza: number;
  readonly toracica: Bloque;
  readonly lumbar: Bloque;
  readonly pelvis: Bloque;
  readonly cola: readonly Bloque[];
  readonly delanteras: readonly [number, number, number, number];
  readonly traseras: readonly [number, number, number];
  readonly grosorPata: number;
  /** Plantígrado (oso: la planta entera en el suelo) o digitígrado. */
  readonly plantigrado: boolean;
  /**
   * Ungulado (T19a): anda de puntillas sobre las pezuñas (el reno, el buey almizclero): la mano y el pie casi verticales
   * y, debajo, dos pezuñas (los dedos III y IV) y dos espolones (II y V) detrás. Alto de la pezuña (L).
   */
  readonly pezunas?: { readonly alto: number; readonly ancho: number };
  /**
   * Saltadora (T19a, la liebre): las traseras largas y plegadas en reposo, con el pie entero en el suelo (se sienta sobre
   * él); las delanteras, digitígradas.
   */
  readonly saltadora?: boolean;
  /** El giro de reposo del primer tramo de la cola (rad; + arriba): 0,5 si no se da; el lobo y el zorro, caída. */
  readonly colaReposo?: number;
  /** How much each further joint of the tail lifts (0.2: a mammal's curl); a dinosaur's, straight. */
  readonly colaCurva?: number;
}

export interface AveSpec extends Base {
  readonly cabeza: Cabeza;
  readonly pico: Bloque;
  readonly cuello: readonly [Bloque, Bloque];
  readonly toracica: Bloque;
  readonly lumbar: Bloque;
  readonly pelvis: Bloque;
  readonly cola: Bloque;
  /** Plumas de la cola (largo, ancho). */
  readonly timoneras: readonly [number, number];
  /** Húmero, radio y cúbito, mano (con las primarias) y la cuerda del ala en cada tramo. */
  readonly ala: readonly [number, number, number];
  readonly cuerda: readonly [number, number, number];
  /** Fémur, tibiotarso, tarsometatarso. */
  readonly patas: readonly [number, number, number];
  readonly grosorPata: number;
}

export type Add = (h: Omit<Hueso, "lado" | "reposo" | "centro"> & Partial<Pick<Hueso, "lado" | "reposo" | "centro">>) => void;
export type R = readonly [V3, V3];
export const rg = (min: V3, max: V3): R => [min, max];
/** El ala plegada del ave (rad, alrededor del eje vertical): el húmero atrás, el antebrazo adelante, la mano atrás. */
const ALA_PLEGADA = [1.5, -2.95, 2.85] as const;
/** Lo que giran las secundarias plegadas: lo que el antebrazo plegado apunta hacia delante. */
const SECUNDARIAS_PLEGADAS = -(ALA_PLEGADA[0] + ALA_PLEGADA[1]);

export function lista(): { hs: Hueso[]; add: Add } {
  const hs: Hueso[] = [];
  return { hs, add: (h) => hs.push({ lado: 0, reposo: [0, 0, 0], centro: [0, 0, 0], ...h }) };
}

export function terminar(b: Base, plan: Plan, hs: Hueso[], add: Add, santuario: 1 | 3 = 1): Morfologia {
  for (const p of b.piezas ?? [])
    for (const s of p.espejo ? ([-1, 1] as const) : ([0] as const)) {
      const k = s === 0 ? 1 : s;
      const r = p.reposo ?? [0, 0, 0];
      const c = p.centro ?? [0, 0, 0];
      add({
        id: s === 0 ? p.id : `${p.id}-${LADO(s)}`, padre: s === 0 ? p.padre : p.padre.replace("{l}", LADO(s)), rol: p.rol ?? "adorno", lado: s,
        en: [k * p.en[0], p.en[1], p.en[2]], reposo: [r[0], k * r[1], k * r[2]], centro: [k * c[0], c[1], c[2]], tam: p.tam, color: p.color,
        ...(p.rango ? { rango: s === 0 ? p.rango : espejo(p.rango, s) } : {}),
      });
    }
  for (const a of b.adornos ?? [])
    for (const s of a.espejo ? ([-1, 1] as const) : ([0] as const))
      add({ id: s === 0 ? a.id : `${a.id}-${LADO(s)}`, padre: s === 0 ? a.padre : a.padre.replace("{l}", LADO(s)), rol: "adorno", lado: s === 0 ? 0 : s, en: [s === 0 ? a.en[0] : s * Math.abs(a.en[0]), a.en[1], a.en[2]], tam: a.tam, color: a.color });
  return { id: b.id, nombre: b.nombre, latin: b.latin, santuario, donde: b.donde, plan, largo: b.largo, esqueleto: hs, paleta: { hueso: 0xe8e0d0, brillo: 0xffffff, ...b.paleta }, movimiento: b.movimiento, medidas: b.medidas };
}

/** Cráneo, mandíbula y la cara (ojos con brillo y párpado, orejas, nariz). El cráneo cuelga de `padre` en `en`. */
export function cabeza(add: Add, c: Cabeza, padre: string, en: V3, reposo: V3 = [0, 0, 0], mandibulaRol: Rol = "mandibula"): void {
  const K = c.craneo;
  add({ id: "craneo", padre, rol: "craneo", en, reposo, centro: [0, 0, K.l / 2], tam: [K.w, K.h, K.l], color: "cabeza", rango: rg([-0.6, -0.6, -0.3], [0.7, 0.6, 0.3]) });
  const M = c.mandibula;
  add({ id: "mandibula", padre: "craneo", rol: mandibulaRol, en: [0, -K.h * 0.38, K.l * 0.08], centro: [0, -M.h / 2, M.l / 2], tam: [M.w, M.h, M.l], color: "mandibula", rango: rg([0, -0.25, 0], [1.0, 0.25, 0]) }); // H8: de lado al masticar (rumiantes)
  // La boca por dentro (se ve al abrir) y la lengua.
  add({ id: "boca", padre: "mandibula", rol: "adorno", en: [0, -M.h * 0.1, M.l * 0.45], tam: [M.w * 0.7, M.h * 0.3, M.l * 0.8], color: "boca" });
  add({ id: "lengua", padre: "mandibula", rol: "lengua", en: [0, M.h * 0.05, M.l * 0.35], tam: [M.w * 0.45, M.h * 0.25, M.l * 0.5], color: "lengua" });
  if (c.hocico) {
    const H = c.hocico;
    add({ id: "hocico", padre: "craneo", rol: "adorno", en: [0, -K.h * 0.2, K.l], centro: [0, 0, H.l / 2], tam: [H.w, H.h, H.l], color: "hocico" });
    add({ id: "nariz", padre: "craneo", rol: "nariz", en: [0, -K.h * 0.2 + H.h * 0.35, K.l + H.l], centro: [0, 0, 0], tam: [H.w * 0.55, H.h * 0.35, H.l * 0.12], color: "nariz" });
  }
  if (c.espiraculos) {
    for (let i = 0; i < c.espiraculos; i++) {
      const x = c.espiraculos === 2 ? (i ? 1 : -1) * K.w * 0.06 : 0;
      add({ id: `espiraculo-${i}`, padre: "craneo", rol: "nariz", en: [x, K.h * 0.5, K.l * 0.25], tam: [K.w * 0.05, K.h * 0.04, K.l * 0.08], color: "nariz" });
    }
  }
  const e = c.ojo;
  const [ox, oy, oz] = c.ojoEn;
  for (const s of [-1, 1] as const) {
    const L = LADO(s);
    // El ojo asoma siempre del cráneo (al menos 0,15 de su lado): si queda dentro no se ve (T18, el oso polar).
    const x = s * Math.max((K.w / 2) * ox, K.w / 2 - e * 0.1);
    add({ id: `ojo-${L}`, padre: "craneo", rol: "ojo", lado: s, en: [x, K.h * oy, K.l * oz], tam: [e * 0.5, e, e], color: "ojo" });
    add({ id: `brillo-${L}`, padre: `ojo-${L}`, rol: "pupila", lado: s, en: [s * e * 0.22, e * 0.22, e * 0.2], tam: [e * 0.1, e * 0.25, e * 0.25], color: "brillo" });
    // El párpado: cuelga del borde de arriba del ojo; al crecer en y lo cierra (escala del gesto).
    add({ id: `parpado-${L}`, padre: "craneo", rol: "parpado", lado: s, en: [x + s * e * 0.06, K.h * oy + e * 0.52, K.l * oz], centro: [0, -e * 0.12, 0], tam: [e * 0.5, e * 0.24, e * 1.1], color: "parpado" });
    if (c.orejas) {
      const [ow, oh, od] = c.orejas.tam;
      add({ id: `oreja-${L}`, padre: "craneo", rol: "oreja", lado: s, en: [s * K.w * 0.36, K.h * 0.45, K.l * 0.3], reposo: [-0.1, 0, s * -0.25], centro: [0, oh / 2, 0], tam: [ow, oh, od], color: "cabeza", rango: espejo(rg([-0.5, -0.3, -0.4], [0.7, 0.3, 0.4]), s) });
    }
  }
}

/** Una pata que baja (−y) desde `padre`: sus segmentos con su ángulo absoluto desde la vertical (+ = pie atrás). */
export function pata(add: Add, s: -1 | 1, padre: string, en: V3, huesos: readonly { id: string; rol: Rol; l: number; abs: number; g: number; color: string; plano?: boolean; r?: R }[]): void {
  let prev = padre;
  let prevAbs = 0;
  let prevL = 0;
  huesos.forEach((h, i) => {
    const id = `${h.id}-${LADO(s)}`;
    add({
      id, padre: prev, rol: h.rol, lado: s, en: i ? [0, -prevL, 0] : [en[0] * s, en[1], en[2]], reposo: [h.abs - prevAbs, 0, i ? 0 : s * 0.04],
      centro: h.plano ? [0, -h.l / 2, h.g * 0.1] : [0, -h.l / 2, 0], tam: h.plano ? [h.g * 1.4, h.l, h.g * 0.6] : [h.g, h.l, h.g * 1.05], color: h.color,
      rango: espejo(h.r ?? rg([-0.9, -0.12, -0.25], [0.9, 0.12, 0.25]), s),
    });
    prev = id;
    prevAbs = h.abs;
    prevL = h.l;
  });
}

export const caida = (hs: readonly { l: number; abs: number }[]): number => hs.reduce((y, h) => y + h.l * Math.cos(h.abs), 0);

// ── Cetáceos ──────────────────────────────────────────────────────────────────────────────────────────────────────

export function cetaceo(sp: CetaceoSpec): Morfologia {
  const { hs, add } = lista();
  const { toracica: T, lumbar: U, cuello: N } = sp;
  const K = sp.cabeza.craneo;
  const zc = 0.5 - K.l - N.l - T.l / 2;
  add({ id: "columna-0", padre: null, rol: "columna", indice: 0, en: [0, T.h / 2 + 0.02, zc], tam: [T.w, T.h, T.l], color: "lomo", rango: rg([-0.12, -0.1, -0.1], [0.12, 0.1, 0.1]) });
  add({ id: "vientre-0", padre: "columna-0", rol: "adorno", en: [0, -T.h * 0.3, 0], tam: [T.w * 1.02, T.h * 0.42, T.l * 1.01], color: "vientre" });
  add({ id: "cuello", padre: "columna-0", rol: "cuello", en: [0, T.h * 0.02, T.l / 2], centro: [0, 0, N.l / 2], tam: [N.w, N.h, N.l], color: "lomo", rango: rg([-0.1, -0.1, 0], [0.1, 0.1, 0]) });
  cabeza(add, sp.cabeza, "cuello", [0, 0, N.l]);
  add({ id: "columna-1", padre: "columna-0", rol: "columna", indice: 1, en: [0, 0, -T.l / 2], centro: [0, 0, -U.l / 2], tam: [U.w, U.h, U.l], color: "lomo", rango: rg([-0.25, -0.12, 0], [0.25, 0.12, 0]) });
  add({ id: "vientre-1", padre: "columna-1", rol: "adorno", en: [0, -U.h * 0.3, -U.l / 2], tam: [U.w * 1.02, U.h * 0.4, U.l * 1.01], color: "vientre" });
  // La pelvis vestigial: dos huesecillos sueltos en la musculatura, sin unión a la columna.
  add({ id: "pelvis", padre: "columna-1", rol: "pelvis", en: [0, -U.h * 0.3, -U.l * 0.85], tam: [U.w * 0.12, U.h * 0.04, U.l * 0.12], color: "hueso" });
  let prev = "columna-1";
  let pl = U.l;
  sp.caudal.forEach((B, i) => {
    add({ id: `cola-${i}`, padre: prev, rol: "cola", indice: i, en: [0, 0, -pl], centro: [0, 0, -B.l / 2], tam: [B.w, B.h, B.l], color: "lomo", rango: rg([-0.45, -0.1, 0], [0.45, 0.1, 0]) });
    prev = `cola-${i}`;
    pl = B.l;
  });
  const F = sp.aletaCaudal;
  add({ id: "aleta-caudal", padre: prev, rol: "aleta-caudal", en: [0, 0, -pl], centro: [0, 0, -F.cuerda / 2], tam: [F.envergadura * 0.45, 0.012, F.cuerda], color: "lomo", rango: rg([-0.75, -0.1, 0], [0.75, 0.1, 0]) });
  for (const s of [-1, 1] as const)
    add({ id: `lobulo-${LADO(s)}`, padre: "aleta-caudal", rol: "adorno", lado: s, en: [s * F.envergadura * 0.34, 0, -F.cuerda * 0.75], tam: [F.envergadura * 0.32, 0.011, F.cuerda * 0.7], color: "lomo" });
  const D = sp.aletaDorsal;
  add({ id: "aleta-dorsal", padre: "columna-1", rol: "aleta-dorsal", en: [0, U.h * 0.45, -U.l * D.donde], centro: [0, D.alto / 2, -D.largo * 0.25], tam: [0.012, D.alto, D.largo], color: "lomo" });
  // La aleta dorsal se afina hacia la punta (tres bloques).
  add({ id: "aleta-dorsal-punta", padre: "aleta-dorsal", rol: "adorno", en: [0, D.alto * 0.75, -D.largo * 0.45], tam: [0.011, D.alto * 0.4, D.largo * 0.5], color: "lomo" });
  const [hum, rad, man] = sp.aletaPectoral.huesos;
  const c = sp.aletaPectoral.cuerda;
  for (const s of [-1, 1] as const) {
    const L = LADO(s);
    add({ id: `escapula-${L}`, padre: "columna-0", rol: "escapula", lado: s, en: [s * T.w * 0.3, -T.h * 0.12, T.l * 0.3], tam: [T.w * 0.12, T.h * 0.3, T.l * 0.12], color: "hueso" });
    add({ id: `humero-${L}`, padre: `escapula-${L}`, rol: "humero", lado: s, en: [s * T.w * 0.2, -T.h * 0.15, 0], reposo: [0, s * 0.55, -s * 0.55], centro: [s * hum / 2, 0, 0], tam: [hum, 0.025, c], color: "aleta", rango: espejo(rg([-0.4, -0.45, -0.5], [0.4, 0.45, 0.5]), s) });
    add({ id: `radio-cubito-${L}`, padre: `humero-${L}`, rol: "radio-cubito", lado: s, en: [s * hum, 0, 0], centro: [s * rad / 2, 0, -c * 0.05], tam: [rad, 0.022, c * 0.92], color: "aleta" });
    add({ id: `mano-${L}`, padre: `radio-cubito-${L}`, rol: "mano", lado: s, en: [s * rad, 0, 0], reposo: [0, s * 0.12, 0], centro: [s * man / 2, 0, -c * 0.1], tam: [man, 0.018, c * 0.65], color: "aleta" });
  }
  return terminar(sp, "cetaceo", hs, add);
}

// ── Pinnípedos ────────────────────────────────────────────────────────────────────────────────────────────────────

export function pinnipedo(sp: PinnipedoSpec): Morfologia {
  const { hs, add } = lista();
  const { toracica: T, lumbar: U, cuello: N, pelvis: P } = sp;
  const K = sp.cabeza.craneo;
  const zc = 0.5 - K.l - (sp.cabeza.hocico?.l ?? 0) - N.l * 0.8 - T.l / 2;
  // El vientre en el suelo, o más alto si las aletas delanteras (apoyadas) no caben debajo (la morsa).
  const [e0, h0, r0, m0] = sp.delanteras;
  const apoyo = e0 * Math.cos(0.7) + h0 * Math.cos(1) + r0 * Math.cos(0.9) + m0 * Math.cos(1.5) + sp.grosorAleta * 0.6 + T.h * 0.05;
  add({ id: "columna-0", padre: null, rol: "columna", indice: 0, en: [0, Math.max(T.h / 2, apoyo), zc], tam: [T.w, T.h, T.l], color: "lomo", rango: rg([-0.2, -0.2, -0.1], [0.2, 0.2, 0.1]) });
  add({ id: "vientre-0", padre: "columna-0", rol: "adorno", en: [0, -T.h * 0.32, 0], tam: [T.w * 1.02, T.h * 0.38, T.l * 1.01], color: "vientre" });
  add({ id: "cuello", padre: "columna-0", rol: "cuello", en: [0, T.h * 0.12, T.l / 2], reposo: [-0.35, 0, 0], centro: [0, 0, N.l / 2], tam: [N.w, N.h, N.l], color: "lomo", rango: rg([-0.7, -0.5, -0.1], [0.5, 0.5, 0.1]) });
  cabeza(add, sp.cabeza, "cuello", [0, 0, N.l], [0.35, 0, 0]);
  add({ id: "columna-1", padre: "columna-0", rol: "columna", indice: 1, en: [0, -T.h * 0.04, -T.l / 2], centro: [0, 0, -U.l / 2], tam: [U.w, U.h, U.l], color: "lomo", rango: rg([-0.35, -0.35, -0.1], [0.35, 0.35, 0.1]) });
  add({ id: "vientre-1", padre: "columna-1", rol: "adorno", en: [0, -U.h * 0.32, -U.l / 2], tam: [U.w * 1.02, U.h * 0.36, U.l * 1.01], color: "vientre" });
  add({ id: "pelvis", padre: "columna-1", rol: "pelvis", en: [0, -U.h * 0.05, -U.l], centro: [0, 0, -P.l / 2], tam: [P.w, P.h, P.l], color: "lomo", rango: rg([-0.35, -0.4, 0], [0.35, 0.4, 0]) });
  add({ id: "cola", padre: "pelvis", rol: "cola", en: [0, P.h * 0.1, -P.l], centro: [0, 0, -sp.cola / 2], tam: [P.w * 0.25, P.h * 0.2, sp.cola], color: "lomo", rango: rg([-0.3, -0.3, 0], [0.3, 0.3, 0]) });
  const [esc, hum, rad, man] = sp.delanteras;
  const [fem, tib, pie] = sp.traseras;
  const g = sp.grosorAleta;
  for (const s of [-1, 1] as const) {
    // Aletas delanteras: cortas, hacia abajo y atrás, la mano apoyada en el hielo.
    pata(add, s, "columna-0", [T.w * 0.36, -T.h * 0.05, T.l * 0.25], [
      { id: "escapula", rol: "escapula", l: esc, abs: 0.7, g: g * 1.2, color: "lomo" },
      { id: "humero", rol: "humero", l: hum, abs: 1.0, g: g * 1.1, color: "lomo" },
      { id: "radio-cubito", rol: "radio-cubito", l: rad, abs: 0.9, g, color: "aleta" },
      { id: "mano", rol: "mano", l: man, abs: 1.5, g: g * 1.4, color: "aleta", plano: true },
    ]);
    // Aletas traseras: hacia atrás, en abanico, la planta de una contra la de la otra.
    // La morsa (giraTraseras) las gira hacia delante, bajo el cuerpo, para andar a cuatro patas.
    const gira = (a: number): R | undefined => (sp.giraTraseras ? rg([-a, -0.3, -0.3], [0.9, 0.3, 0.3]) : undefined);
    pata(add, s, "pelvis", [P.w * 0.28, -P.h * 0.1, -P.l * 0.6], [
      { id: "femur-v", rol: "femur-v", l: fem, abs: 0.8, g: g * 1.2, color: "lomo", r: gira(0.8) },
      { id: "tibia-v", rol: "tibia-v", l: tib, abs: 1.45, g, color: "aleta", r: gira(1.3) },
      { id: "pie", rol: "pie", l: pie, abs: 1.55, g: g * 2.2, color: "aleta", plano: true, r: gira(1.3) },
    ]);
  }
  return terminar(sp, "pinnipedo", hs, add);
}

// ── Cuadrúpedos ───────────────────────────────────────────────────────────────────────────────────────────────────

export function cuadrupedo(sp: CuadrupedoSpec): Morfologia {
  const { hs, add } = lista();
  const { toracica: T, lumbar: U, cuello: N, pelvis: P } = sp;
  const K = sp.cabeza.craneo;
  const g = sp.grosorPata;
  const [esc, hum, rad, man] = sp.delanteras;
  const [fem, tib, pie] = sp.traseras;
  const ung = sp.pezunas;
  const del = [
    { id: "escapula", rol: "escapula" as Rol, l: esc, abs: -0.45, g: g * 1.3, color: "pelo" },
    { id: "humero", rol: "humero" as Rol, l: hum, abs: 0.5, g: g * 1.15, color: "pelo" },
    { id: "radio-cubito", rol: "radio-cubito" as Rol, l: rad, abs: -0.05, g, color: "pelo" },
    // La mano: la planta en el suelo (plantígrado), los dedos (digitígrado) o la caña casi vertical sobre la pezuña.
    { id: "mano", rol: "mano" as Rol, l: man, abs: sp.plantigrado ? -1.4 : ung ? -0.08 : -0.3, g: g * (ung ? 0.8 : 1.15), color: "pies", plano: !ung },
  ];
  const hombro = T.h * 0.2;
  // Lo que queda bajo la mano: la pezuña (ungulados) o el grosor de la almohadilla.
  const bajo = ung ? ung.alto : g * 0.4;
  const y0 = caida(del) - hombro + bajo;
  const zc = 0.5 - K.l - (sp.cabeza.hocico?.l ?? 0) - N.l * Math.cos(sp.cuelloAlza) - T.l / 2;
  add({ id: "columna-0", padre: null, rol: "columna", indice: 0, en: [0, y0, zc], tam: [T.w, T.h, T.l], color: "pelo", rango: rg([-0.15, -0.12, -0.08], [0.15, 0.12, 0.08]) });
  add({ id: "cuello", padre: "columna-0", rol: "cuello", en: [0, T.h * 0.15, T.l / 2], reposo: [-sp.cuelloAlza, 0, 0], centro: [0, 0, N.l / 2], tam: [N.w, N.h, N.l], color: "pelo", rango: rg([-0.6, -0.5, -0.1], [0.9, 0.5, 0.1]) });
  cabeza(add, sp.cabeza, "cuello", [0, 0, N.l], [sp.cuelloAlza, 0, 0]);
  add({ id: "columna-1", padre: "columna-0", rol: "columna", indice: 1, en: [0, 0, -T.l / 2], centro: [0, 0, -U.l / 2], tam: [U.w, U.h, U.l], color: "pelo", rango: rg([-0.12, -0.15, -0.06], [0.12, 0.15, 0.06]) });
  add({ id: "pelvis", padre: "columna-1", rol: "pelvis", en: [0, 0, -U.l], centro: [0, 0, -P.l / 2], tam: [P.w, P.h, P.l], color: "pelo", rango: rg([-0.1, -0.12, -0.06], [0.1, 0.12, 0.06]) });
  let prev = "pelvis";
  let pl = P.l;
  sp.cola.forEach((B, i) => {
    add({ id: `cola-${i}`, padre: prev, rol: "cola", indice: i, en: [0, i ? 0 : P.h * 0.2, -pl], reposo: [i ? (sp.colaCurva ?? 0.2) : (sp.colaReposo ?? 0.5), 0, 0], centro: [0, 0, -B.l / 2], tam: [B.w, B.h, B.l], color: "pelo", rango: rg([-0.5, -0.5, 0], [0.4, 0.5, 0]) });
    prev = `cola-${i}`;
    pl = B.l;
  });
  // Las traseras: la tibia se inclina lo justo para que el pie llegue al suelo.
  const cadera = y0 - P.h * 0.05;
  // La liebre se sienta sobre el pie entero, con el muslo hacia delante; el ungulado pisa con la caña casi vertical.
  const pieAbs = sp.plantigrado || sp.saltadora ? -1.5 : ung ? -0.12 : -0.35;
  const femAbs = sp.saltadora ? -1.05 : -0.35;
  const resto = fem * Math.cos(femAbs) + pie * Math.cos(pieAbs) + (sp.saltadora ? g * 0.3 : bajo);
  const tibAbs = Math.acos(Math.max(-1, Math.min(1, (cadera - resto) / tib)));
  for (const s of [-1, 1] as const) {
    pata(add, s, "columna-0", [T.w * 0.4, hombro, T.l * 0.3], del);
    pata(add, s, "pelvis", [P.w * 0.38, -P.h * 0.05, -P.l * 0.45], [
      { id: "femur-v", rol: "femur-v", l: fem, abs: femAbs, g: g * (sp.saltadora ? 1.7 : 1.35), color: "pelo" },
      { id: "tibia-v", rol: "tibia-v", l: tib, abs: tibAbs, g: g * 1.05, color: "pelo", ...(sp.saltadora ? { r: rg([-0.9, -0.12, -0.25], [1.4, 0.12, 0.25]) } : {}) },
      { id: "pie", rol: "pie", l: pie, abs: pieAbs, g: g * (ung ? 0.8 : sp.saltadora ? 1.4 : 1.15), color: "pies", plano: !ung, ...(sp.saltadora ? { r: rg([-0.6, -0.12, -0.25], [1.5, 0.12, 0.25]) } : {}) },
    ]);
    // Las pezuñas: dos dedos (III y IV) que pisan y dos espolones (II y V) detrás, algo más arriba.
    if (ung)
      for (const [p, l, abs] of [["mano", man, -0.08], ["pie", pie, pieAbs]] as const) {
        const id = `${p}-${LADO(s)}`;
        for (const d of [0, 1] as const)
          add({ id: `pezuna-${id}-${d}`, padre: id, rol: "pezuna", lado: s, en: [s * (d ? 1 : -1) * ung.ancho * 0.26, -l, 0], reposo: [-abs, 0, 0], centro: [0, -ung.alto / 2, ung.ancho * 0.12], tam: [ung.ancho * 0.46, ung.alto, ung.ancho * 1.05], color: "pezunas" });
        for (const d of [0, 1] as const)
          add({ id: `espolon-${id}-${d}`, padre: id, rol: "adorno", lado: s, en: [s * (d ? 1 : -1) * ung.ancho * 0.3, -l * 0.86, -ung.ancho * 0.45], tam: [ung.ancho * 0.22, ung.alto * 0.5, ung.ancho * 0.3], color: "pezunas" });
      }
  }
  return terminar(sp, "cuadrupedo", hs, add);
}

// ── Aves ──────────────────────────────────────────────────────────────────────────────────────────────────────────

export function ave(sp: AveSpec): Morfologia {
  const { hs, add } = lista();
  const { toracica: T, lumbar: U, pelvis: P, cola: C } = sp;
  const [N0, N1] = sp.cuello;
  const K = sp.cabeza.craneo;
  const [fem, tib, tar] = sp.patas;
  const g = sp.grosorPata;
  const piernas = [
    { id: "femur-v", rol: "femur-v" as Rol, l: fem, abs: -0.7, g: g * 2.2, color: "plumas" },
    { id: "tibia-v", rol: "tibia-v" as Rol, l: tib, abs: 0.45, g: g * 1.4, color: "patas" },
    { id: "pie", rol: "pie" as Rol, l: tar, abs: -0.1, g, color: "patas" },
  ];
  const y0 = caida(piernas) + T.h * 0.3;
  const zc = 0.5 - K.l - sp.pico.l - N1.l - N0.l * 0.6 - T.l / 2;
  add({ id: "columna-0", padre: null, rol: "columna", indice: 0, en: [0, y0, zc], reposo: [-0.1, 0, 0], tam: [T.w, T.h, T.l], color: "plumas", rango: rg([-0.4, -0.15, -0.15], [0.3, 0.15, 0.15]) });
  add({ id: "pecho", padre: "columna-0", rol: "adorno", en: [0, -T.h * 0.2, T.l * 0.1], tam: [T.w * 0.85, T.h * 0.7, T.l * 0.8], color: "vientre" });
  add({ id: "cuello", padre: "columna-0", rol: "cuello", en: [0, T.h * 0.2, T.l / 2], reposo: [-0.6, 0, 0], centro: [0, 0, N0.l / 2], tam: [N0.w, N0.h, N0.l], color: "plumas", rango: rg([-0.6, -0.6, -0.2], [0.9, 0.6, 0.2]) });
  add({ id: "cuello-1", padre: "cuello", rol: "cuello", en: [0, 0, N0.l], reposo: [0.4, 0, 0], centro: [0, 0, N1.l / 2], tam: [N1.w, N1.h, N1.l], color: "plumas", rango: rg([-0.6, -0.6, -0.2], [0.6, 0.6, 0.2]) });
  cabeza(add, sp.cabeza, "cuello-1", [0, 0, N1.l], [0.2, 0, 0]);
  // El pico: la ranfoteca de arriba fija al cráneo; la de abajo es la mandíbula.
  add({ id: "pico", padre: "craneo", rol: "pico", en: [0, -K.h * 0.1, K.l], centro: [0, 0, sp.pico.l / 2], tam: [sp.pico.w, sp.pico.h, sp.pico.l], color: "pico" });
  add({ id: "pico-gancho", padre: "pico", rol: "adorno", en: [0, -sp.pico.h * 0.4, sp.pico.l * 0.95], tam: [sp.pico.w * 0.7, sp.pico.h * 0.6, sp.pico.l * 0.15], color: "pico" });
  add({ id: "columna-1", padre: "columna-0", rol: "columna", indice: 1, en: [0, 0, -T.l / 2], centro: [0, 0, -U.l / 2], tam: [U.w, U.h, U.l], color: "plumas", rango: rg([-0.1, -0.1, -0.05], [0.1, 0.1, 0.05]) });
  add({ id: "pelvis", padre: "columna-1", rol: "pelvis", en: [0, 0, -U.l], centro: [0, 0, -P.l / 2], tam: [P.w, P.h, P.l], color: "plumas" });
  add({ id: "cola", padre: "pelvis", rol: "cola", en: [0, P.h * 0.15, -P.l], reposo: [0.1, 0, 0], centro: [0, 0, -C.l / 2], tam: [C.w, C.h, C.l], color: "plumas", rango: rg([-0.4, -0.3, -0.2], [0.4, 0.3, 0.2]) });
  add({ id: "timoneras", padre: "cola", rol: "adorno", en: [0, 0, -C.l], centro: [0, 0, -sp.timoneras[0] / 2], tam: [sp.timoneras[1], 0.01, sp.timoneras[0]], color: "plumas" });
  const [hum, rad, man] = sp.ala;
  const [ch, cr, cm] = sp.cuerda;
  for (const s of [-1, 1] as const) {
    const L = LADO(s);
    add({ id: `escapula-${L}`, padre: "columna-0", rol: "escapula", lado: s, en: [s * T.w * 0.3, T.h * 0.3, T.l * 0.25], tam: [T.w * 0.1, T.h * 0.15, T.l * 0.3], color: "plumas" });
    // Plegada: el húmero atrás, el antebrazo adelante y la mano atrás, contra el cuerpo.
    // El antebrazo, más estrecho (T20): plegado apunta adelante y su borde de atrás asomaba del costado; la superficie del
    // ala abierta la dan las secundarias.
    const ala = (id: string, rol: Rol, padre: string, en: V3, l: number, c: number, y: number, extra: R, k = 1): void =>
      add({ id: `${id}-${L}`, padre, rol, lado: s, en, reposo: [0, s * y, 0], centro: [s * l / 2, 0, -c * 0.3 * k], tam: [l, 0.02, c * 0.35 * k], color: "plumas", rango: espejo(extra, s) });
    // T20: plegada más cerrada (antes 1,35, −2,6 y 2,5): el ala queda pegada al costado; los rangos se abren lo mismo.
    ala("humero", "humero", `escapula-${L}`, [s * T.w * 0.1, 0, 0], hum, ch, ALA_PLEGADA[0], rg([-0.3, -1.75, -1.1], [0.3, 0.2, 1.1]));
    ala("radio-cubito", "radio-cubito", `humero-${L}`, [s * hum, 0, 0], rad, cr, ALA_PLEGADA[1], rg([-0.2, -0.1, -0.4], [0.2, 3.05, 0.4]), 0.3);
    ala("mano", "mano", `radio-cubito-${L}`, [s * rad, 0, 0], man, cm, ALA_PLEGADA[2], rg([-0.2, -2.95, -0.5], [0.2, 0.1, 0.5]));
    // Las plumas de vuelo: secundarias en el antebrazo, primarias en la mano.
    add({ id: `cobertoras-${L}`, padre: `humero-${L}`, rol: "adorno", lado: s, en: [s * hum / 2, 0, -ch * 0.5], tam: [hum, 0.012, ch * 0.7], color: "plumas" });
    // T20: las secundarias son una «pluma» con bisagra en el antebrazo: plegadas, giran hacia atrás a lo largo del cuerpo
    // y se estrechan (`plegado`), en vez de asomar del costado como hacían; al volar se abren (`gestos-mas.ts` `plumas`).
    add({ id: `secundarias-${L}`, padre: `radio-cubito-${L}`, rol: "pluma", lado: s, en: [s * rad / 2, 0, -cr * 0.12], reposo: [0, s * SECUNDARIAS_PLEGADAS, 0], centro: [0, 0, -cr * 0.375], tam: [rad, 0.012, cr * 0.75], plegado: 0.3, color: "remeras", rango: espejo(rg([0, -SECUNDARIAS_PLEGADAS, 0], [0, 0, 0]), s) });
    add({ id: `primarias-${L}`, padre: `mano-${L}`, rol: "adorno", lado: s, en: [s * man * 0.55, 0, -cm * 0.4], tam: [man * 1.05, 0.012, cm * 0.7], color: "remeras" });
    pata(add, s, "pelvis", [P.w * 0.3, -P.h * 0.3, -P.l * 0.2], piernas);
    // Los dedos palmeados.
    add({ id: `dedos-${L}`, padre: `pie-${L}`, rol: "adorno", lado: s, en: [0, -tar, tar * 0.3], tam: [g * 3, g * 0.5, tar * 0.7], color: "patas" });
  }
  return terminar(sp, "ave", hs, add);
}

// ── Pingüinos (T19a) ──────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Un pingüino ERGUIDO: el tronco vertical (pecho, vientre y pelvis apilados), la cabeza encima mirando al frente, las
 * alas convertidas en ALETAS rígidas que cuelgan a los lados (húmero, radio y cúbito y mano, planas y sin plumas de
 * vuelo) y reman al nadar; las patas cortas, metidas en el cuerpo, con los pies planos hacia delante; la cola de plumas
 * rígidas que roza el suelo. En los bloques del tronco y el cuello, `l` es el alto (y), `w` el ancho y `h` el fondo (z).
 */
export interface PinguinoSpec extends Base {
  readonly cabeza: Cabeza;
  readonly pico: Bloque;
  readonly cuello: Bloque;
  readonly toracica: Bloque;
  readonly lumbar: Bloque;
  readonly pelvis: Bloque;
  /** Las plumas rígidas de la cola, hacia atrás y abajo. */
  readonly cola: Bloque;
  /** Húmero, radio y cúbito, mano (largos, L), la cuerda de cada tramo y el grosor de la aleta. */
  readonly aleta: readonly [number, number, number];
  readonly cuerda: readonly [number, number, number];
  readonly grosorAleta: number;
  /** Fémur, tibiotarso, tarsometatarso; el largo de los dedos (el pie plano). */
  readonly patas: readonly [number, number, number];
  readonly dedos: number;
  readonly grosorPata: number;
}

export function pinguino(sp: PinguinoSpec): Morfologia {
  const { hs, add } = lista();
  const { toracica: T, lumbar: U, pelvis: P, cola: C, cuello: N } = sp;
  const K = sp.cabeza.craneo;
  const [fem, tib, tar] = sp.patas;
  const g = sp.grosorPata;
  // La pierna: el fémur adelante dentro del cuerpo, el tibiotarso atrás y el tarsometatarso corto casi vertical.
  const piernas = [
    { id: "femur-v", rol: "femur-v" as Rol, l: fem, abs: -0.6, g: g * 2.2, color: "vientre" },
    { id: "tibia-v", rol: "tibia-v" as Rol, l: tib, abs: 0.35, g: g * 1.6, color: "vientre" },
    { id: "pie", rol: "pie" as Rol, l: tar, abs: -0.15, g, color: "patas" },
  ];
  const cadera = caida(piernas) + g * 0.6;
  const yPelvis = cadera + P.l * 0.7;
  const y0 = yPelvis + U.l + T.l / 2;
  add({ id: "columna-0", padre: null, rol: "columna", indice: 0, en: [0, y0, 0], tam: [T.w, T.l, T.h], color: "plumas", rango: rg([-0.3, -0.3, -0.2], [0.3, 0.3, 0.2]) });
  add({ id: "pecho", padre: "columna-0", rol: "adorno", en: [0, 0, T.h * 0.12], tam: [T.w * 0.86, T.l * 1.01, T.h * 0.8], color: "vientre" });
  add({ id: "columna-1", padre: "columna-0", rol: "columna", indice: 1, en: [0, -T.l / 2, 0], centro: [0, -U.l / 2, 0], tam: [U.w, U.l, U.h], color: "plumas", rango: rg([-0.15, -0.15, -0.15], [0.15, 0.15, 0.15]) });
  add({ id: "vientre", padre: "columna-1", rol: "adorno", en: [0, -U.l / 2, U.h * 0.12], tam: [U.w * 0.88, U.l * 1.01, U.h * 0.8], color: "vientre" });
  add({ id: "pelvis", padre: "columna-1", rol: "pelvis", en: [0, -U.l, -U.h * 0.04], centro: [0, -P.l / 2, 0], tam: [P.w, P.l, P.h], color: "plumas" });
  add({ id: "pelvis-vientre", padre: "pelvis", rol: "adorno", en: [0, -P.l / 2, P.h * 0.12], tam: [P.w * 0.86, P.l * 1.01, P.h * 0.8], color: "vientre" });
  add({ id: "cola", padre: "pelvis", rol: "cola", en: [0, -P.l * 0.55, -P.h * 0.45], reposo: [-0.75, 0, 0], centro: [0, 0, -C.l / 2], tam: [C.w, C.h, C.l], color: "plumas", rango: rg([-0.3, -0.3, -0.2], [0.4, 0.3, 0.2]) });
  add({ id: "cuello", padre: "columna-0", rol: "cuello", en: [0, T.l / 2, 0], centro: [0, N.l / 2, 0], tam: [N.w, N.l, N.h], color: "plumas", rango: rg([-0.7, -0.8, -0.2], [0.9, 0.8, 0.2]) });
  add({ id: "garganta", padre: "cuello", rol: "adorno", en: [0, N.l * 0.45, N.h * 0.14], tam: [N.w * 0.84, N.l * 1.02, N.h * 0.78], color: "garganta" });
  cabeza(add, sp.cabeza, "cuello", [0, N.l + K.h * 0.35, -K.l * 0.5]);
  add({ id: "pico", padre: "craneo", rol: "pico", en: [0, -K.h * 0.12, K.l], centro: [0, 0, sp.pico.l / 2], tam: [sp.pico.w, sp.pico.h, sp.pico.l], color: "pico" });
  add({ id: "pico-gancho", padre: "pico", rol: "adorno", en: [0, -sp.pico.h * 0.3, sp.pico.l * 0.95], tam: [sp.pico.w * 0.7, sp.pico.h * 0.5, sp.pico.l * 0.12], color: "pico" });
  const [hum, rad, man] = sp.aleta;
  const ga = sp.grosorAleta;
  for (const s of [-1, 1] as const) {
    const L = LADO(s);
    add({ id: `escapula-${L}`, padre: "columna-0", rol: "escapula", lado: s, en: [s * T.w * 0.42, T.l * 0.32, -T.h * 0.08], tam: [ga * 1.5, T.l * 0.15, T.h * 0.3], color: "plumas" });
    // La aleta cuelga pegada al costado; rema extendiéndose (z) y batiendo (y), como un ala bajo el agua.
    let prev = `escapula-${L}`;
    let prevAbs = 0;
    let prevL = 0;
    ([["humero", hum, 0.1, 0], ["radio-cubito", rad, 0.14, 1], ["mano", man, 0.22, 2]] as const).forEach(([rol, l, abs, i]) => {
      const c = sp.cuerda[i]!;
      add({
        id: `${rol}-${L}`, padre: prev, rol, lado: s, en: i ? [0, -prevL, 0] : [s * ga * 0.8, 0, 0], reposo: [abs - prevAbs, 0, i ? 0 : s * 0.1],
        centro: [0, -l / 2, -c * 0.1], tam: [ga * (1 - i * 0.18), l, c], color: "aleta",
        rango: espejo(i ? rg([-0.3, -0.3, -0.3], [0.3, 0.3, 0.3]) : rg([-1.2, -0.9, -0.3], [1.2, 0.9, 1.6]), s),
      });
      prev = `${rol}-${L}`;
      prevAbs = abs;
      prevL = l;
    });
    add({ id: `aleta-borde-${L}`, padre: `radio-cubito-${L}`, rol: "adorno", lado: s, en: [s * ga * 0.1, -rad * 0.5, -sp.cuerda[1]! * 0.45], tam: [ga * 0.9, rad, sp.cuerda[1]! * 0.25], color: "aleta-dentro" });
    pata(add, s, "pelvis", [P.w * 0.26, -P.l * 0.7, P.h * 0.12], piernas);
    // Los pies planos hacia delante, con tres dedos palmeados y sus uñas.
    add({ id: `dedos-${L}`, padre: `pie-${L}`, rol: "adorno", lado: s, en: [0, -tar, 0], reposo: [0.15, 0, 0], centro: [0, -g * 0.3, sp.dedos * 0.4], tam: [g * 3.2, g * 0.6, sp.dedos], color: "patas" });
    add({ id: `unas-${L}`, padre: `dedos-${L}`, rol: "adorno", lado: s, en: [0, -g * 0.3, sp.dedos * 0.92], tam: [g * 3, g * 0.4, sp.dedos * 0.12], color: "unas" });
  }
  return terminar(sp, "ave", hs, add);
}
