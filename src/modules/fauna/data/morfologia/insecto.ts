import { LADO, type Dato, type Hueso, type Medida, type Morfologia, type Movimiento, type Rol, type V3 } from "./tipos";

/**
 * EL CUERPO DE UN INSECTO, de sus medidas (docs/design/morfologia.md; plantilla de Cold Sanctuary
 * `docs/sistemas/insect-morphology.md` e `InsectMorphology.cs`). Cabeza con dos ojos compuestos, ocelos, antenas por
 * artejos y piezas bucales de su tipo; tórax en tres segmentos (protórax, mesotórax, metatórax), cada uno con su par de
 * patas de cinco segmentos (coxa, trocánter, fémur, tibia, tarso); alas en el meso y el metatórax (o élitros, o
 * halterios); abdomen en segmentos, cada uno articulado con el anterior para que respire, se curve y pique.
 *
 * Todo en fracciones del largo L. Cada segmento de pata baja por su −y local y se abre hacia fuera girando en z; las
 * antenas y el eje del cuerpo van por +z (delante) o −z (detrás); las alas salen por ±x. La raíz es el mesotórax.
 */

export interface Bloque {
  /** Largo (z), ancho (x), alto (y). */
  readonly l: number;
  readonly w: number;
  readonly h: number;
}

/** Coxa, trocánter, fémur, tibia, tarso. */
export type Pata = readonly [number, number, number, number, number];

export type TipoAntena = "acodada" | "filiforme" | "setacea" | "maza" | "aristada" | "laminada";
export type TipoBoca = "masticadora" | "lamedora" | "esponja" | "picadora" | "espiritrompa";
export type TipoAlas = "membranosas" | "dipteras" | "elitros" | "tegminas" | "escamosas" | "ninguna";
/** Cómo descansan las alas: sobre el lomo, en tejado, abiertas (libélulas) o juntas hacia arriba (mariposas). */
export type Reposo = "lomo" | "tejado" | "abiertas" | "arriba";

export interface Adorno {
  readonly id: string;
  /** El hueso del que cuelga; «{l}» se cambia por el lado si es `espejo`. */
  readonly padre: string;
  readonly en: V3;
  readonly tam: V3;
  readonly color: string;
  /** Uno a cada lado: x se refleja e «{l}» toma izq / der. */
  readonly espejo?: boolean;
}

export interface InsectoSpec {
  readonly id: string;
  readonly nombre: string;
  readonly latin: string;
  readonly orden: string;
  readonly largo: Dato<number>;
  readonly cabeza: Bloque;
  /** La cabeza mira abajo (hipognata, rad) o al frente. */
  readonly cabezaInclina?: number;
  readonly protorax: Bloque;
  /** El protórax se alza (la mantis, rad). */
  readonly protoraxAlza?: number;
  readonly mesotorax: Bloque;
  readonly metatorax: Bloque;
  readonly abdomen: Bloque & { readonly segmentos: number; readonly afinado: number; readonly curva?: number; /** La cintura (pecíolo) del primer segmento: su ancho relativo. */ readonly cintura?: number };
  /** Segmentos del abdomen con el color «bandas» (los demás, «abdomen»). */
  readonly bandas?: readonly number[];
  /** Ojos: fracción del ancho de la cabeza; holópticos (se tocan arriba). */
  readonly ojos: { readonly tam: number; readonly holopticos?: boolean };
  readonly ocelos: boolean;
  readonly antena: { readonly tipo: TipoAntena; readonly largo: number; readonly artejos: number; readonly grosor?: number };
  readonly boca: TipoBoca;
  /** Largo de la probóscide o de la glosa (L). */
  readonly bocaLargo?: number;
  readonly patas: readonly [Pata, Pata, Pata];
  readonly grosorPata: number;
  readonly tarsomeros: number;
  readonly raptoras?: boolean;
  readonly saltadoras?: boolean;
  /** La cesta de polen en la tibia trasera (abejas). */
  readonly corbicula?: boolean;
  readonly alas: {
    readonly tipo: TipoAlas;
    /** Largo y cuerda (L). */
    readonly anterior?: readonly [number, number];
    readonly posterior?: readonly [number, number];
    readonly reposo?: Reposo;
  };
  readonly cercos?: number;
  readonly aguijon?: number;
  /** El escudo del pronoto que tapa la cabeza (cucarachas). */
  readonly pronoto?: boolean;
  /** La barba (mystax) de las moscas ladronas. */
  readonly barba?: boolean;
  readonly adornos?: readonly Adorno[];
  readonly paleta: Readonly<Record<string, number>>;
  readonly movimiento: Movimiento;
  readonly medidas: readonly Medida[];
}

type R = readonly [V3, V3];
/** Rango del lado derecho reflejado al izquierdo: y y z cambian de signo. */
export function espejo(r: R, s: -1 | 1): R {
  if (s > 0) return r;
  const [a, b] = r;
  return [
    [a[0], -b[1], -b[2]],
    [b[0], -a[1], -a[2]],
  ];
}
const rg = (min: V3, max: V3): R => [min, max];

export function insecto(sp: InsectoSpec): Morfologia {
  const hs: Hueso[] = [];
  const add = (h: Omit<Hueso, "lado" | "reposo" | "centro"> & Partial<Pick<Hueso, "lado" | "reposo" | "centro">>): void => {
    hs.push({ lado: 0, reposo: [0, 0, 0], centro: [0, 0, 0], ...h });
  };
  const { cabeza: C, protorax: P, mesotorax: M, metatorax: T, abdomen: A } = sp;

  // ── Las patas: ángulos de reposo desde la vertical (hacia fuera) de cada segmento, y la altura del cuerpo. ──
  const ang = (par: number): { c: number; f: number; s: number } => {
    if (sp.raptoras && par === 0) return { c: 0.5, f: 2.6, s: 0 };
    if (sp.saltadoras && par === 2) return { c: 0.8, f: 2.3, s: 1.3 };
    return { c: 0.9, f: 1.85, s: 1.25 };
  };
  // La caída de una pata con la tibia a `t` rad de la vertical.
  const caida = (par: number, t: number): number => {
    const [cx, tr, fe, ti, ta] = sp.patas[par]!;
    const a = ang(par);
    return (cx + tr) * Math.cos(a.c) + fe * Math.cos(a.f) + ti * Math.cos(t) + ta * Math.cos(a.s);
  };
  const yCoxa = (seg: Bloque): number => -seg.h * 0.42;
  const y0 = caida(1, 0.3) - yCoxa(M);
  const zc = 0.5 - C.l - P.l - M.l / 2;

  // ── El eje: mesotórax (raíz), protórax y cabeza delante; metatórax y abdomen detrás. ──
  add({ id: "mesotorax", padre: null, rol: "mesotorax", en: [0, y0, zc], tam: [M.w, M.h, M.l], color: "torax", rango: rg([-0.15, -0.1, -0.08], [0.15, 0.1, 0.08]) });
  add({ id: "protorax", padre: "mesotorax", rol: "protorax", en: [0, 0, M.l / 2], reposo: [-(sp.protoraxAlza ?? 0), 0, 0], centro: [0, 0, P.l / 2], tam: [P.w, P.h, P.l], color: "torax", rango: rg([-0.3, -0.25, -0.1], [0.3, 0.25, 0.1]) });
  add({ id: "cabeza", padre: "protorax", rol: "cabeza", en: [0, 0, P.l], reposo: [(sp.cabezaInclina ?? 0.15) + (sp.protoraxAlza ?? 0), 0, 0], centro: [0, -C.h * 0.05, C.l / 2], tam: [C.w, C.h, C.l], color: "cabeza", rango: rg([-0.45, -0.6, -0.25], [0.5, 0.6, 0.25]) });
  add({ id: "metatorax", padre: "mesotorax", rol: "metatorax", en: [0, 0, -M.l / 2], centro: [0, 0, -T.l / 2], tam: [T.w, T.h, T.l], color: "torax", rango: rg([-0.1, -0.05, -0.05], [0.1, 0.05, 0.05]) });
  // El abdomen, segmento a segmento: ensancha y luego se afina.
  const n = A.segmentos;
  const sl = A.l / n;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const k = (0.78 + 0.32 * Math.sin(Math.PI * Math.min(1, u * 1.4))) * (1 - A.afinado * u * u) * (i === 0 && A.cintura ? A.cintura : 1);
    add({
      id: `abdomen-${i}`,
      padre: i ? `abdomen-${i - 1}` : "metatorax",
      rol: "abdomen",
      indice: i,
      en: [0, i ? 0 : T.h * 0.05, i ? -sl : -T.l],
      reposo: [-(A.curva ?? 0), 0, 0],
      centro: [0, 0, -sl / 2],
      tam: [A.w * k, A.h * k, sl * 1.04],
      color: sp.bandas?.includes(i) ? "bandas" : "abdomen",
      rango: rg([-0.3, -0.18, -0.1], [0.3, 0.18, 0.1]),
    });
  }
  const punta = `abdomen-${n - 1}`;

  // ── La cara: ojos compuestos, ocelos, antenas y boca. ──
  const eo = sp.ojos.tam;
  for (const s of [-1, 1] as const) {
    const hol = sp.ojos.holopticos;
    add({
      id: `ojo-${LADO(s)}`, padre: "cabeza", rol: "ojo-compuesto", lado: s,
      en: [s * C.w * (hol ? 0.26 : 0.4), C.h * (hol ? 0.2 : 0.08), C.l * 0.55],
      tam: [C.w * (hol ? 0.5 : 0.34) * eo, C.h * (hol ? 0.8 : 0.66) * eo, C.l * (hol ? 0.85 : 0.7) * eo],
      color: "ojos",
    });
  }
  if (sp.ocelos)
    for (const [i, x, z] of [[0, 0, 0.7], [1, -0.12, 0.5], [2, 0.12, 0.5]] as const)
      add({ id: `ocelo-${i}`, padre: "cabeza", rol: "ocelo", en: [x * C.w, C.h * 0.5, z * C.l], tam: [C.w * 0.08, C.h * 0.06, C.w * 0.08], color: "ocelos" });
  antenas(sp, add);
  boca(sp, add);
  // El escudo del pronoto (cucarachas): tapa la cabeza desde arriba, con su borde claro.
  if (sp.pronoto) {
    add({ id: "pronoto", padre: "protorax", rol: "pronoto", en: [0, P.h * 0.5, 0], centro: [0, 0, P.l * 0.55], tam: [P.w * 1.15, P.h * 0.25, P.l * 1.2 + C.l * 0.4], color: "pronoto" });
    add({ id: "pronoto-centro", padre: "pronoto", rol: "adorno", en: [0, P.h * 0.08, P.l * 0.5], tam: [P.w * 0.6, P.h * 0.15, P.l * 0.8], color: "torax" });
  }

  // ── Las patas: un par en cada segmento del tórax. ──
  const segPar = [["protorax", P, P.l * 0.55], ["mesotorax", M, 0], ["metatorax", T, -T.l * 0.5]] as const;
  const yProt = [-0.55, -0.08, 0.6];
  segPar.forEach(([seg, B, z], par) => {
    const [cx, tr, fe, ti, ta] = sp.patas[par]!;
    const a = ang(par);
    const raptora = sp.raptoras && par === 0;
    const salta = sp.saltadoras && par === 2;
    // La tibia se inclina lo justo para que el tarso toque el suelo (salvo las raptoras, en alto).
    const yc = y0 + yCoxa(B);
    const resto = (cx + tr) * Math.cos(a.c) + fe * Math.cos(a.f) + ta * Math.cos(a.s);
    const t = raptora ? a.f - 2.75 : Math.acos(Math.max(-1, Math.min(1, (yc - resto) / ti)));
    const g = sp.grosorPata;
    for (const s of [-1, 1] as const) {
      const id = `pata-${par}-${LADO(s)}`;
      add({ id: `${id}-coxa`, padre: seg, rol: "coxa", lado: s, indice: par, en: [s * B.w * 0.32, yCoxa(B), z], reposo: [0, s * (raptora ? -1.1 : salta ? 1.2 : yProt[par]!), s * a.c], centro: [0, -cx / 2, 0], tam: [g * 1.5, cx, g * 1.5], color: "patas", rango: espejo(rg([-0.3, -0.7, -0.4], [0.3, 0.7, 0.5]), s) });
      add({ id: `${id}-trocanter`, padre: `${id}-coxa`, rol: "trocanter", lado: s, indice: par, en: [0, -cx, 0], centro: [0, -tr / 2, 0], tam: [g * 1.2, tr, g * 1.2], color: "patas" });
      add({ id: `${id}-femur`, padre: `${id}-trocanter`, rol: "femur", lado: s, indice: par, en: [0, -tr, 0], reposo: [0, 0, s * (a.f - a.c)], centro: [0, -fe / 2, 0], tam: [g * (salta ? 3 : raptora ? 1.8 : 1.25), fe, g * (salta ? 2.2 : raptora ? 2.2 : 1.25)], color: salta ? "femur" : "patas", rango: espejo(rg([-0.2, -0.2, -0.5], [0.2, 0.2, 0.6]), s) });
      add({
        id: `${id}-tibia`, padre: `${id}-femur`, rol: "tibia", lado: s, indice: par, en: [0, -fe, 0], reposo: [0, 0, s * (t - a.f)], centro: [0, -ti / 2, 0],
        tam: [g * (sp.corbicula && par === 2 ? 2.6 : 0.95), ti, g * (sp.corbicula && par === 2 ? 1.6 : 0.95)], color: "patas",
        // La tibia raptora se abre como una navaja; la saltadora se extiende de golpe.
        rango: espejo(raptora ? rg([-0.2, -0.1, -0.2], [0.2, 0.1, 1.9]) : salta ? rg([-0.1, -0.1, -0.3], [0.1, 0.1, 1.8]) : rg([-0.15, -0.1, -0.45], [0.15, 0.1, 0.45]), s),
      });
      add({ id: `${id}-tarso`, padre: `${id}-tibia`, rol: "tarso", lado: s, indice: par, en: [0, -ti, 0], reposo: [0, 0, s * (a.s - t)], centro: [0, -ta / 2, 0], tam: [g * 0.7, ta, g * 0.7], color: "tarsos", rango: espejo(rg([-0.2, -0.1, -0.5], [0.2, 0.1, 0.5]), s) });
      // Las uñas del pretarso, al final del tarso.
      add({ id: `${id}-unas`, padre: `${id}-tarso`, rol: "adorno", lado: s, indice: par, en: [0, -ta, 0], centro: [0, -g * 0.3, 0], tam: [g * 1.1, g * 0.6, g * 0.5], color: "ojos" });
      // Las espinas de la tibia raptora.
      if (raptora) for (const k of [0.25, 0.5, 0.75]) add({ id: `${id}-espina-${k * 4}`, padre: `${id}-femur`, rol: "adorno", lado: s, indice: par, en: [0, -fe * k, g * 0.9], centro: [0, 0, g * 0.35], tam: [g * 0.4, g * 0.4, g * 0.8], color: "tarsos" });
    }
  });

  // ── Alas, élitros y halterios. ──
  alas(sp, add);

  // ── Lo de la punta: cercos, aguijón. ──
  const ultimo = hs.find((h) => h.id === punta)!;
  const lp = ultimo.tam[2];
  if (sp.cercos)
    for (const s of [-1, 1] as const)
      add({ id: `cerco-${LADO(s)}`, padre: punta, rol: "cerco", lado: s, en: [s * ultimo.tam[0] * 0.3, ultimo.tam[1] * 0.1, -lp], reposo: [-0.15, s * 0.3, 0], centro: [0, 0, -sp.cercos / 2], tam: [sp.grosorPata * 0.8, sp.grosorPata * 0.8, sp.cercos], color: "patas", rango: espejo(rg([-0.3, -0.3, 0], [0.3, 0.3, 0]), s) });
  if (sp.aguijon)
    add({ id: "aguijon", padre: punta, rol: "aguijon", en: [0, 0, -lp], reposo: [0.2, 0, 0], centro: [0, 0, -sp.aguijon / 2], tam: [sp.grosorPata * 0.5, sp.grosorPata * 0.5, sp.aguijon], color: "ojos", rango: rg([-0.2, 0, 0], [0.8, 0, 0]) });

  // ── Adornos de la especie (bandas del tórax, manchas, estigmas de las alas…). ──
  for (const a of sp.adornos ?? [])
    for (const s of a.espejo ? ([-1, 1] as const) : ([0] as const)) {
      const lado = s === 0 ? 0 : s;
      add({ id: s === 0 ? a.id : `${a.id}-${LADO(s)}`, padre: s === 0 ? a.padre : a.padre.replace("{l}", LADO(s)), rol: "adorno", lado, en: [s === 0 ? a.en[0] : s * Math.abs(a.en[0]), a.en[1], a.en[2]], tam: a.tam, color: a.color });
    }

  return {
    id: sp.id,
    nombre: sp.nombre,
    latin: sp.latin,
    santuario: 3,
    donde: "nave",
    plan: "insecto",
    largo: sp.largo,
    esqueleto: hs,
    paleta: {
      tarsos: sp.paleta.patas!, femur: sp.paleta.patas!, bandas: sp.paleta.abdomen!, ocelos: sp.paleta.ojos!, cabeza: sp.paleta.torax!, antenas: sp.paleta.patas!,
      boca: sp.paleta.patas!, mandibulas: sp.paleta.patas!, halterios: 0xd8d0b0, barba: 0xe8d8a0, alas: 0xdfe8ee, tegminas: sp.paleta.torax!, "alas-escamas": 0xf2f0e8, elitros: sp.paleta.torax!, pronoto: sp.paleta.torax!,
      ...sp.paleta,
    },
    movimiento: sp.movimiento,
    medidas: sp.medidas,
  };
}

type Add = (h: Omit<Hueso, "lado" | "reposo" | "centro"> & Partial<Pick<Hueso, "lado" | "reposo" | "centro">>) => void;

/** Antenas por artejos: escapo (el que gira), y su flagelo según el tipo. */
function antenas(sp: InsectoSpec, add: Add): void {
  const { cabeza: C, antena: a } = sp;
  const g = a.grosor ?? sp.grosorPata * 0.6;
  for (const s of [-1, 1] as const) {
    const base = `antena-${LADO(s)}`;
    const L = a.largo;
    const rango = espejo(rg([-0.6, -0.5, 0], [0.6, 0.5, 0]), s);
    // [largo, caída (rad), grosor] de cada tramo tras el escapo.
    let tramos: [number, number, number][];
    let escapo: number;
    let alza = 0.55;
    let abre = 0.35;
    switch (a.tipo) {
      case "acodada":
        // El escapo largo y el funículo acodado a ~90°.
        escapo = L * 0.38;
        tramos = [[L * 0.3, 1.45, g], [L * 0.32, 0.15, g]];
        alza = 0.7;
        break;
      case "maza":
        escapo = L * 0.15;
        tramos = [[L * 0.35, 0.1, g * 0.8], [L * 0.3, 0.1, g * 0.8], [L * 0.2, 0.05, g * 2.4]];
        break;
      case "laminada":
        escapo = L * 0.3;
        tramos = [[L * 0.4, 0.4, g], [L * 0.3, 0, g * 2.6]];
        alza = 0.2;
        abre = 0.6;
        break;
      case "aristada":
        // Mosca: escapo, pedicelo, el primer flagelómero ancho y la arista (una cerda larga).
        escapo = L * 0.2;
        tramos = [[L * 0.2, 0.9, g * 1.2], [L * 0.3, 0.2, g * 2], [L * 0.3, -0.6, g * 0.35]];
        alza = 0.3;
        abre = 0.25;
        break;
      case "setacea":
        escapo = L * 0.3;
        tramos = [[L * 0.3, 0.1, g * 0.8], [L * 0.4, 0.1, g * 0.4]];
        alza = 0.25;
        abre = 0.5;
        break;
      default:
        // Filiforme: escapo y un flagelo que cae en curva suave.
        escapo = L * 0.08;
        tramos = [[L * 0.3, 0.15, g], [L * 0.32, 0.2, g * 0.8], [L * 0.3, 0.25, g * 0.6]];
    }
    add({ id: base, padre: "cabeza", rol: "antena", lado: s, en: [s * C.w * 0.18, C.h * 0.3, C.l * 0.9], reposo: [-alza, s * abre, 0], centro: [0, 0, escapo / 2], tam: [g, g, escapo], color: "antenas", rango });
    let prev = base;
    let largo = escapo;
    tramos.forEach(([l, caida, gr], i) => {
      const id = `${base}-${i + 1}`;
      add({ id, padre: prev, rol: "antena", lado: s, en: [0, 0, largo], reposo: [caida, 0, 0], centro: [0, 0, l / 2], tam: [gr, gr, l], color: "antenas", rango: rg([-0.3, -0.2, 0], [0.3, 0.2, 0]) });
      prev = id;
      largo = l;
    });
  }
}

/** Las piezas bucales de su tipo (Snodgrass 1935, «Principles of Insect Morphology»). */
function boca(sp: InsectoSpec, add: Add): void {
  const C = sp.cabeza;
  const g = sp.grosorPata;
  const yb = -C.h * 0.42;
  const zb = C.l * 0.85;
  const bl = sp.bocaLargo ?? C.l * 0.4;
  const palpos = (largo: number, caida: number): void => {
    for (const s of [-1, 1] as const)
      add({ id: `palpo-${LADO(s)}`, padre: "cabeza", rol: "palpo", lado: s, en: [s * C.w * 0.2, yb, zb * 0.9], reposo: [caida, s * 0.25, 0], centro: [0, 0, largo / 2], tam: [g * 0.6, g * 0.6, largo], color: "boca", rango: espejo(rg([-0.4, -0.2, 0], [0.4, 0.2, 0]), s) });
  };
  const mandibulas = (largo: number, ancho: number): void => {
    for (const s of [-1, 1] as const)
      add({ id: `mandibula-${LADO(s)}`, padre: "cabeza", rol: "mandibula-insecto", lado: s, en: [s * C.w * 0.22, yb * 0.8, zb], reposo: [0.3, -s * 0.35, 0], centro: [0, 0, largo / 2], tam: [ancho, ancho * 0.7, largo], color: "mandibulas", rango: espejo(rg([0, -0.1, 0], [0, 0.8, 0]), s) });
  };
  switch (sp.boca) {
    case "masticadora":
      add({ id: "labro", padre: "cabeza", rol: "labro", en: [0, yb * 0.6, zb], centro: [0, -C.h * 0.08, C.l * 0.06], tam: [C.w * 0.4, C.h * 0.16, C.l * 0.12], color: "boca" });
      mandibulas(C.l * 0.35, C.w * 0.16);
      palpos(C.l * 0.4, 0.9);
      break;
    case "lamedora":
      // Abejas: mandíbulas pequeñas y la glosa (lengua) plegada bajo la cabeza, que se despliega para libar.
      mandibulas(C.l * 0.22, C.w * 0.12);
      add({ id: "proboscide", padre: "cabeza", rol: "proboscide", en: [0, yb, zb * 0.8], reposo: [2.3, 0, 0], centro: [0, 0, bl * 0.25], tam: [g * 1.1, g * 0.9, bl * 0.5], color: "boca", rango: rg([-1.8, 0, 0], [0.2, 0, 0]) });
      add({ id: "proboscide-1", padre: "proboscide", rol: "proboscide", en: [0, 0, bl * 0.5], reposo: [0.4, 0, 0], centro: [0, 0, bl * 0.25], tam: [g * 0.7, g * 0.6, bl * 0.5], color: "boca", rango: rg([-0.5, 0, 0], [0.3, 0, 0]) });
      palpos(C.l * 0.3, 1.5);
      break;
    case "esponja":
      // Moscas: la probóscide con su labelo, la «esponja» que lame.
      add({ id: "proboscide", padre: "cabeza", rol: "proboscide", en: [0, yb, zb * 0.7], reposo: [0.9, 0, 0], centro: [0, 0, bl * 0.3], tam: [g * 1.6, g * 1.4, bl * 0.6], color: "boca", rango: rg([-0.8, 0, 0], [0.5, 0, 0]) });
      add({ id: "labelo", padre: "proboscide", rol: "proboscide", en: [0, 0, bl * 0.6], reposo: [0.6, 0, 0], centro: [0, 0, bl * 0.18], tam: [C.w * 0.3, g * 1.2, bl * 0.36], color: "boca", rango: rg([-0.5, 0, 0], [0.5, 0, 0]) });
      palpos(C.l * 0.2, 0.8);
      break;
    case "picadora":
      // Moscas ladronas: una probóscide corta y dura, al frente, para clavar.
      add({ id: "proboscide", padre: "cabeza", rol: "proboscide", en: [0, yb * 0.7, zb], reposo: [0.25, 0, 0], centro: [0, 0, bl / 2], tam: [g * 1.2, g * 1.2, bl], color: "boca", rango: rg([-0.3, 0, 0], [0.4, 0, 0]) });
      palpos(C.l * 0.2, 0.7);
      break;
    case "espiritrompa": {
      // Mariposas: la espiritrompa enrollada bajo la cabeza, que se desenrolla para libar; y los palpos labiales.
      const k = 4;
      let prev = "cabeza";
      for (let i = 0; i < k; i++) {
        const id = i ? `proboscide-${i}` : "proboscide";
        add({ id, padre: prev, rol: "proboscide", en: i ? [0, 0, bl / k] : [0, yb, zb * 0.85], reposo: [i ? 1.25 : 0.6, 0, 0], centro: [0, 0, bl / k / 2], tam: [g * 0.6, g * 0.6, bl / k], color: "boca", rango: rg([-1.4, 0, 0], [0.2, 0, 0]) });
        prev = id;
      }
      palpos(C.l * 0.5, -0.2);
      break;
    }
  }
  if (sp.barba) add({ id: "barba", padre: "cabeza", rol: "barba", en: [0, -C.h * 0.1, C.l * 0.95], centro: [0, 0, C.l * 0.06], tam: [C.w * 0.45, C.h * 0.35, C.l * 0.14], color: "barba" });
}

function alas(sp: InsectoSpec, add: Add): void {
  const { mesotorax: M, metatorax: T, alas: a } = sp;
  if (a.tipo === "ninguna") return;
  const grosor = 0.006;
  const reposo = a.reposo ?? "lomo";
  // [y, z] de reposo del lado derecho: atrás sobre el lomo, en tejado, abiertas o juntas hacia arriba.
  const rp: Record<Reposo, [number, number]> = { lomo: [1.35, 0], tejado: [1.4, -0.45], abiertas: [0.05, 0], arriba: [0, 1.45] };
  const [ry, rz] = rp[reposo];
  const ala = (id: string, rol: Rol, padre: string, en: V3, [l, c]: readonly [number, number], color: string, s: -1 | 1, extra: Partial<Hueso> = {}): void =>
    add({
      id, padre, rol, lado: s, en, reposo: [0, s * ry, s * rz], centro: [s * l / 2, 0, -c * 0.3], tam: [l, grosor, c], color, translucido: color === "alas",
      // Se extienden desde su reposo y baten en z.
      rango: espejo(rg([-0.3, -ry - 0.2, -rz - 1.35], [0.3, 0.3, Math.max(0.3, 1.35 - rz)]), s),
      ...extra,
    });
  for (const s of [-1, 1] as const) {
    const ladoId = LADO(s);
    if (a.tipo === "elitros") {
      // Élitros: las alas delanteras duras que cubren el abdomen; las traseras, plegadas debajo.
      const [el, ew] = a.anterior!;
      add({ id: `elitro-${ladoId}`, padre: "mesotorax", rol: "elitro", lado: s, en: [s * M.w * 0.02, Math.max(M.h * 0.42, sp.abdomen.h * 0.5), -M.l * 0.3], centro: [s * ew / 2, 0, -el / 2], tam: [ew, sp.abdomen.h * 0.35, el], color: "elitros", rango: espejo(rg([-0.1, -0.6, 0], [0.1, 0, 1]), s) });
      ala(`ala-posterior-${ladoId}`, "ala-posterior", "metatorax", [s * T.w * 0.3, T.h * 0.4, -T.l * 0.3], a.posterior!, "alas", s, { plegado: 0.3 });
      continue;
    }
    const color = a.tipo === "tegminas" ? "tegminas" : a.tipo === "escamosas" ? "alas-escamas" : "alas";
    ala(`ala-anterior-${ladoId}`, "ala-anterior", "mesotorax", [s * M.w * 0.38, M.h * 0.42, M.l * 0.1], a.anterior!, color, s);
    if (a.tipo === "dipteras") {
      // Los halterios: el segundo par, convertido en mazas que baten a contratiempo (giróscopos).
      add({ id: `halterio-${ladoId}`, padre: "metatorax", rol: "halterio", lado: s, en: [s * T.w * 0.42, T.h * 0.3, -T.l * 0.3], reposo: [0, s * 0.6, 0], centro: [s * T.w * 0.25, 0, 0], tam: [T.w * 0.5, sp.grosorPata * 0.5, sp.grosorPata * 0.5], color: "patas", rango: espejo(rg([0, 0, -1], [0, 0, 1]), s) });
      add({ id: `halterio-${ladoId}-maza`, padre: `halterio-${ladoId}`, rol: "adorno", lado: s, en: [s * T.w * 0.5, 0, 0], tam: [sp.grosorPata * 1.5, sp.grosorPata * 1.5, sp.grosorPata * 1.5], color: "halterios" });
    } else {
      ala(`ala-posterior-${ladoId}`, "ala-posterior", "metatorax", [s * T.w * 0.38, T.h * 0.4, -T.l * 0.1], a.posterior!, a.tipo === "tegminas" ? "alas" : color, s);
    }
  }
}
