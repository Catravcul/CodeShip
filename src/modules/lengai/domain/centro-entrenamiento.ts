/**
 * EL CENTRO DE ENTRENAMIENTO FÍSICO, el primer edificio-árbol de la sabana (Berón 2026-12-18: «vamos a crear el primer
 * edificio-arbol para la sabana, tendrá las áreas de entrenamiento físico, se debe crear a detalle», con sus 18 láminas).
 * Modelado en Blender por código, sección por sección (tools/blender/centro_entrenamiento.py → public/modelos/
 * centro-entrenamiento.glb.gz) y dibujado por adapters/three/centro-entrenamiento.ts. Aquí, dónde está y por dónde se anda:
 * lo que se ve es lo que se pisa. Puro.
 *
 * Las láminas no coinciden en las medidas; mandan las «cotas definitivas» de la 15: pabellón central de 14 m, tres
 * pabellones de 10 m (yoga al norte, gimnasio al oeste, artes marciales al este), puentes de 1,50 m, escalera de 2,40 m,
 * 13,30 m hasta la punta. Sus 8,50 m son del terreno al alero: la plataforma a 4,80 m, 3,70 m libres y 4,80 m de tejado.
 * Bajo la plataforma central, los vestuarios, los aseos, las duchas y la recuperación (lámina 13).
 *
 * El plano del modelo, en metros de Blender: bx al este, by al norte (la escalera baja hacia −by), el origen bajo el
 * centro del pabellón central.
 */
export const LAMINAS_CENTRO = "Berón 2026-12-18: sus láminas «Centro de Entrenamiento Físico» (vistas generales y secciones 01 a 15; la 15, cotas definitivas)";

export const MEDIDAS_CENTRO = { anchoM: 38, fondoM: 32, altoM: 13.3, plataformaM: 4.8, libreM: 3.7, puenteM: 1.5, escaleraM: 2.4 } as const;

/** Where it stands on the plain (its ground flattened), its stair towards where she starts. */
export const CENTRO_EN = { x: -20, z: 30, yaw: -2.18 } as const;
/** The clearing: trodden earth with no grass, trees or stones; the ground is level inside and blends out to `funde`. */
export const CLARO_CENTRO = { r: 24, llano: 28, funde: 46 } as const;

export interface PabellonCentro {
  readonly id: "central" | "yoga" | "gimnasio" | "marciales";
  readonly nombre: string;
  readonly desc: string;
  readonly bx: number;
  readonly by: number;
  readonly r: number;
  /** Its posts: how many, at what radius. */
  readonly postes: number;
  readonly rPostes: number;
}
export const PABELLONES_CENTRO: readonly PabellonCentro[] = [
  { id: "central", nombre: "El pabellón central", desc: "La recepción, con el círculo de salida de los guerreros en la entrada y los puentes a las tres salas", bx: 0, by: 0, r: 7, postes: 8, rPostes: 5.88 },
  { id: "yoga", nombre: "La sala de yoga", desc: "Esterillas y cojines en corro, y el altar con la figura que medita", bx: 0, by: 15, r: 5, postes: 12, rPostes: 4.2 },
  { id: "gimnasio", nombre: "El gimnasio de fuerza", desc: "Barras de dominadas, anillas, pesas de piedra, sacos y bancos inclinados", bx: -14, by: -4.9, r: 5, postes: 12, rPostes: 4.2 },
  { id: "marciales", nombre: "La sala de artes marciales", desc: "El tatami con sus bancos, muñecos de madera, postes de golpeo y sacos", bx: 14, by: -4.9, r: 5, postes: 8, rPostes: 4.2 },
];

/** The decks' boards and the paving under them, over the ground (m). */
const PISO = MEDIDAS_CENTRO.plataformaM + 0.05;
const LOSA = 0.07;
const ESCALERA = { y0: -12, y1: -7, medio: 1.12 } as const;
const PUENTE = { medio: 0.62 } as const;

type Circulo = readonly [bx: number, by: number, r: number];
/** A box: its middle, the plan angle of its long side, half its length and half its depth. */
type Caja = readonly [bx: number, by: number, ang: number, largo: number, fondo: number];

const polar = (r: number, a: number): [number, number] => [r * Math.cos(a), r * Math.sin(a)];
const rango = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const LADOS = [-1, 1] as const;

/** A room's own plan (its way in at −y) turned towards the centre, as the script places it. */
function enSala(p: PabellonCentro, x: number, y: number): [number, number] {
  const a = Math.atan2(-p.by, -p.bx) + Math.PI / 2;
  return [p.bx + x * Math.cos(a) - y * Math.sin(a), p.by + x * Math.sin(a) + y * Math.cos(a)];
}
const giroSala = (p: PabellonCentro): number => Math.atan2(-p.by, -p.bx) + Math.PI / 2;
const [, YOGA, GIMNASIO, MARCIALES] = PABELLONES_CENTRO as readonly [PabellonCentro, PabellonCentro, PabellonCentro, PabellonCentro];

/** What stops her on the ground: the posts on their stones, the trees, the services' furniture, the yard's pieces. */
export const SOLIDOS_SUELO: { readonly circs: readonly Circulo[]; readonly cajas: readonly Caja[] } = {
  circs: [
    ...rango(8).map((i): Circulo => [...polar(6.1, ((i + 0.5) * Math.PI) / 4), 0.8]),
    ...rango(4).map((i): Circulo => [...polar(2.75, ((i + 0.5) * Math.PI) / 2), 0.45]),
    ...[YOGA, GIMNASIO, MARCIALES].map((p): Circulo => [p.bx, p.by, 2.6]),
    ...LADOS.map((s): Circulo => [...polar(8.2, -Math.PI / 2 + s * 1.18), 0.75]),
    ...LADOS.map((s): Circulo => [s * 2.55, -3.2, 1.12]),
    ...LADOS.map((s): Circulo => [s * 1.6, -0.9, 0.5]),
    [0, 2.5, 0.45],
    [3.6, -13, 0.3],
    [5.8, -11.9, 0.65],
    [8, -11.3, 0.4],
    [-3.5, -13.2, 0.55],
    // The boulders (the script's own, over 0,75 m across).
    [-0.42, 18.27, 0.78], [-3.1, 13.86, 0.78], [1.8, 12.23, 0.68], [-16.95, -6.38, 0.63], [-11.9, -7.45, 0.63],
    [-11.98, -2.29, 0.52], [17.23, -5.59, 0.58], [13.95, -1.6, 0.64], [10.79, -5.68, 0.79], [-5.59, -7.83, 0.47],
    [-7.13, -7.5, 0.69], [-7.54, -5.98, 0.61], [-8.23, -4.83, 0.7], [-10.07, -4.15, 0.46], [5.82, -8.15, 0.59],
    [6.79, -7.14, 0.71], [7.62, -6.05, 0.61], [8.57, -5.03, 0.78], [10.53, -4.34, 0.61],
  ],
  cajas: [
    ...LADOS.flatMap((s): Caja[] => {
      const taquillas = Math.PI / 2 - s * 0.62;
      const duchas = -Math.PI / 2 + s * 0.98;
      return [
        [...polar(5.45, taquillas), taquillas + Math.PI / 2, 1.25, 0.32],
        [...polar(5.1, duchas), duchas + Math.PI / 2, 1.6, 0.6],
        [s * 4.9, 1.35, Math.PI / 2, 0.98, 0.62],
        [s * 5.35, -0.75, Math.PI / 2, 0.88, 0.3],
        [s * 2.75, -11.4, 0, 1.2, 0.4],
        [s * 2.6, -9, 0, 0.96, 0.32],
      ];
    }),
    [0, 1.1, 0, 1, 0.36],
  ],
};

/** What stops her up on the decks: the posts, the arched windows between them, the furniture. */
export const SOLIDOS_PISO: { readonly circs: readonly Circulo[]; readonly cajas: readonly Caja[] } = {
  circs: [
    ...PABELLONES_CENTRO.flatMap((p) =>
      rango(p.postes).map((i): Circulo => {
        const a = ((i + 0.5) * 2 * Math.PI) / p.postes + (p.id === "central" ? 0 : giroSala(p));
        const [x, y] = polar(p.rPostes, a);
        return [p.bx + x, p.by + y, p.id === "central" ? 0.28 : 0.22];
      }),
    ),
    ...[3.1, 0.05].map((a): Circulo => [...enSala(GIMNASIO, ...polar(3.6, a)), 0.45]),
    ...[4.05, 5.4].map((a): Circulo => [...enSala(GIMNASIO, ...polar(3.1, a)), 0.5]),
    ...rango(8).map((i): Circulo => [...enSala(MARCIALES, ...polar(3.8, ((i === 6 ? 11.5 : i === 7 ? 6.5 : i + 0.5) * Math.PI) / 6)), 0.35]),
  ],
  cajas: [
    ...[1, 3, 5, 7].map((i): Caja => [...polar(5.43, (i * Math.PI) / 4), (i * Math.PI) / 4 + Math.PI / 2, 1.95, 0.12]),
    ...[1, 3].map((i): Caja => [...polar(4.9, (i * Math.PI) / 4), (i * Math.PI) / 4 + Math.PI / 2, 0.9, 0.22]),
    [0, 3.4, 0, 1.25, 0.38],
    [...enSala(YOGA, 0, 3.6), giroSala(YOGA), 1.3, 0.65],
    [...enSala(GIMNASIO, 0, 3.58), giroSala(GIMNASIO), 0.95, 0.35],
  ],
};

const choca = (s: typeof SOLIDOS_PISO, bx: number, by: number): boolean =>
  s.circs.some(([x, y, r]) => (bx - x) ** 2 + (by - y) ** 2 < r * r) ||
  s.cajas.some(([x, y, a, l, f]) => {
    const dx = bx - x;
    const dy = by - y;
    return Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) < l && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < f;
  });

/** From the scene to the model's plan, and back (glTF puts Blender's y at −z; then the turn about the vertical). */
export function aPlano(x: number, z: number): { bx: number; by: number } {
  const dx = x - CENTRO_EN.x;
  const dz = z - CENTRO_EN.z;
  const c = Math.cos(CENTRO_EN.yaw);
  const s = Math.sin(CENTRO_EN.yaw);
  return { bx: dx * c - dz * s, by: -(dx * s + dz * c) };
}
export function aEscena(bx: number, by: number): { x: number; z: number } {
  const c = Math.cos(CENTRO_EN.yaw);
  const s = Math.sin(CENTRO_EN.yaw);
  return { x: CENTRO_EN.x + bx * c - by * s, z: CENTRO_EN.z - bx * s - by * c };
}

export const enClaro = (x: number, z: number): boolean => Math.hypot(x - CENTRO_EN.x, z - CENTRO_EN.z) < CLARO_CENTRO.r;
/** How much of the plain's swell is left at a point: 0 in the levelled clearing, 1 away from it. */
export function ondulacion(x: number, z: number): number {
  const u = Math.min(1, Math.max(0, (Math.hypot(x - CENTRO_EN.x, z - CENTRO_EN.z) - CLARO_CENTRO.llano) / (CLARO_CENTRO.funde - CLARO_CENTRO.llano)));
  return u * u * (3 - 2 * u);
}

/** On a deck or a bridge (the plan only), `mas` metres further out. */
function enPlataforma(bx: number, by: number, mas = 0): boolean {
  for (const p of PABELLONES_CENTRO) {
    if (Math.hypot(bx - p.bx, by - p.by) < p.r - 0.2 + mas) return true;
    if (p.id === "central") continue;
    const d = Math.hypot(p.bx, p.by);
    const a = (bx * p.bx + by * p.by) / d;
    if (a > 0 && a < d && Math.abs(by * p.bx - bx * p.by) / d < PUENTE.medio + mas) return true;
  }
  return false;
}

/**
 * The floor under her at a point of the scene when her feet are at `y`: its height; «pared», something stops her there;
 * undefined, nothing of the centre (the plain's own ground). With two storeys one over the other, her height says which:
 * the decks if she is up there (or falling onto them), the paving below if not.
 */
export function pisoCentro(x: number, z: number, y: number): number | "pared" | undefined {
  if (Math.hypot(x - CENTRO_EN.x, z - CENTRO_EN.z) > CLARO_CENTRO.r) return undefined;
  const { bx, by } = aPlano(x, z);
  const arriba = y > PISO - 1.6;
  if (enPlataforma(bx, by) && arriba) return y < PISO + 2 && choca(SOLIDOS_PISO, bx, by) ? "pared" : PISO;
  const t = (by - ESCALERA.y0) / (ESCALERA.y1 - ESCALERA.y0);
  const alto = t * PISO;
  if (t >= 0 && by <= -6.8 && y > alto - 0.7) {
    if (Math.abs(bx) < ESCALERA.medio) return Math.min(PISO, alto);
    // Its railing, from the third step up.
    if (Math.abs(bx) < ESCALERA.medio + 0.6 && alto > 0.5 && y < alto + 1.2) return "pared";
  }
  // The decks' and the bridges' railing: at their height she does not step off them (flying over it, she does).
  if (arriba && y < PISO + 0.9 && enPlataforma(bx, by, 0.7)) return "pared";
  if (y < 2.2) {
    // Under the stair, where it is lower than she is.
    if (t >= 0 && t < 0.42 && Math.abs(bx) < ESCALERA.medio + 0.15 && y < alto - 0.7) return "pared";
    if (choca(SOLIDOS_SUELO, bx, by)) return "pared";
  }
  return Math.hypot(bx, by) < 6.7 ? LOSA : undefined;
}

export interface SitioCentro {
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  /** Her feet there, and what she looks at. */
  readonly y: number;
  readonly mira: { readonly x: number; readonly z: number };
}
/** The Mapa's places in it: before the stair, each room by its way in, the changing rooms under the deck. */
export const SITIOS_CENTRO: readonly SitioCentro[] = [
  { id: "centro:entrada", nombre: "El centro de entrenamiento", desc: "El primer edificio-árbol de la sabana: cuatro pabellones sobre troncos, unidos por puentes, con tejados de musgo, a 4,8 m del suelo", ...aEscena(0, -27), y: 0, mira: aEscena(0, 0) },
  { id: "centro:central", nombre: PABELLONES_CENTRO[0]!.nombre, desc: PABELLONES_CENTRO[0]!.desc, ...aEscena(0, -4.2), y: PISO, mira: aEscena(0, 4) },
  ...[YOGA, GIMNASIO, MARCIALES].map((p) => ({ id: `centro:${p.id}`, nombre: p.nombre, desc: p.desc, ...aEscena(...enSala(p, 0, -3.4)), y: PISO, mira: aEscena(p.bx, p.by) })),
  { id: "centro:vestuarios", nombre: "Los vestuarios y la recuperación", desc: "Bajo la plataforma: taquillas, aseos, duchas, baños de contraste, camilla y fuente", ...aEscena(0, 5.6), y: LOSA, mira: aEscena(0, 0) },
];
