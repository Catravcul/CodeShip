import { espejo } from "./insecto";
import { LADO, real, supuesto, type Fuente, type Hueso, type Medida, type Morfologia, type V3 } from "./tipos";

/**
 * PIEZAS PARA LOS ANIMALES DE FUERA DEL SANTUARIO 3 (T19b, docs/design/morfologia.md §Los animales de fuera del
 * santuario 3). Los constructores de `vertebrado.ts` (cuadrúpedo, ave) dan el esqueleto base; aquí se le añade lo propio
 * de cada especie sin tocarlos: cuernos por tramos girados (cimitarra, sacacorchos, hacia los lados), pezuñas partidas,
 * garras, las plumas de vuelo y de la cola una a una (se abren al volar y se pliegan al posarse: `gestos-mas.ts`), los
 * dedos de las aves por huesos (con sus garras o su membrana), el patagio. Convenio de lados como `vertebrado.ts`: se
 * escribe el lado derecho (s = 1) y el izquierdo es su reflejo (x, y los giros en y y z cambian de signo).
 */
export type Nuevo = Omit<Hueso, "lado" | "reposo" | "centro"> & Partial<Pick<Hueso, "lado" | "reposo" | "centro">>;

export interface Ampliacion {
  /** Huesos del constructor que se quitan (sus adornos sustituidos: la cola de una pieza, los dedos de un bloque). */
  readonly quitar?: readonly string[];
  /** Cambios a huesos del constructor (su reposo, su rango, su color, su tamaño). */
  readonly cambiar?: Readonly<Record<string, Partial<Pick<Hueso, "reposo" | "rango" | "color" | "tam" | "en" | "centro">>>>;
  readonly huesos: readonly Nuevo[];
}

export function ampliar(m: Morfologia, a: Ampliacion): Morfologia {
  const fuera = new Set(a.quitar ?? []);
  const base = m.esqueleto.filter((h) => !fuera.has(h.id)).map((h) => (a.cambiar?.[h.id] ? { ...h, ...a.cambiar[h.id] } : h));
  const nuevos = a.huesos.map((h): Hueso => ({ lado: 0, reposo: [0, 0, 0], centro: [0, 0, 0], ...h }));
  return { ...m, esqueleto: [...base, ...nuevos] };
}

const LADOS = [-1, 1] as const;
const R = (min: V3, max: V3): readonly [V3, V3] => [min, max];
const ref = (v: V3, s: -1 | 1): V3 => [s * v[0], v[1], v[2]];
const gir = (v: V3, s: -1 | 1): V3 => [v[0], s * v[1], s * v[2]];

/** Lo mismo a cada lado: `f(s, l)` da los huesos del lado derecho escritos con `s` y el sufijo `l`. */
export const par = (f: (s: -1 | 1, l: string) => Nuevo[]): Nuevo[] => LADOS.flatMap((s) => f(s, LADO(s)));

/** Un adorno a cada lado (x reflejado). `padre` con «{l}» toma el lado. */
export const adornoPar = (id: string, padre: string, en: V3, tam: V3, color: string, reposo: V3 = [0, 0, 0]): Nuevo[] =>
  par((s, l) => [{ id: `${id}-${l}`, padre: padre.replace("{l}", l), rol: "adorno", lado: s, en: ref(en, s), reposo: gir(reposo, s), tam, color }]);

export interface CuernoSpec {
  /** Dónde nace sobre el cráneo (lado derecho, L) y su giro de salida (el eje del cuerno es su +y). */
  readonly en: V3;
  readonly base: V3;
  /** Tramos, su largo (L) y el grosor de la base y la punta (L); `plano` aplasta la sección (el markhor del Astor). */
  readonly tramos: number;
  readonly largo: number;
  readonly grosor: readonly [number, number];
  /** El giro de cada tramo sobre el anterior: la curva (x atrás), la torsión (y) y la apertura (z). */
  readonly curva: V3;
  /** Nudos o crestas en la cara delantera (las del íbice), uno por tramo. */
  readonly nudos?: boolean;
  readonly plano?: number;
  readonly color?: string;
}

/** Los dos cuernos por tramos girados (como la cola de los cetáceos, pero rígidos: sin rango no se mueven). */
export function cuernos(c: CuernoSpec): Nuevo[] {
  const color = c.color ?? "cuerno";
  return par((s, l) => {
    const out: Nuevo[] = [];
    const n = c.tramos;
    const lt = c.largo / n;
    for (let i = 0; i < n; i++) {
      const w = c.grosor[0] + (c.grosor[1] - c.grosor[0]) * (i / Math.max(1, n - 1));
      const id = `cuerno-${i}-${l}`;
      out.push({ id, padre: i ? `cuerno-${i - 1}-${l}` : "craneo", rol: "cuerno", lado: s, indice: i, en: i ? [0, lt, 0] : ref(c.en, s), reposo: gir(i ? c.curva : c.base, s), centro: [0, lt / 2, 0], tam: [w * (c.plano ?? 1), lt * 1.06, w * 1.2 / (c.plano ?? 1)], color });
      if (c.nudos && i < n - 1) out.push({ id: `nudo-${i}-${l}`, padre: id, rol: "adorno", lado: s, en: [0, lt * 0.55, (w * 1.2) / 2], tam: [w * 1.12, lt * 0.22, w * 0.3], color });
    }
    return out;
  });
}

/** Pezuñas partidas (dos dedos) al final de cada mano y cada pie (los ungulados andan sobre ellas). */
export function pezunas(m: { mano: number; pie: number; g: number }): Nuevo[] {
  return ["mano", "pie"].flatMap((hueso) => {
    const l = hueso === "mano" ? m.mano : m.pie;
    return [0, 1].flatMap((k) => adornoPar(`pezuna-${hueso}-${k}`, `${hueso}-{l}`, [(k ? 1 : -1) * m.g * 0.28, -l - m.g * 0.15, m.g * 0.25], [m.g * 0.5, m.g * 0.6, m.g * 1.25], "pezuna"));
  });
}

/** Garras: `n` uñas al final de cada mano (y de cada pie si `pies`). */
export function garras(m: { mano: number; pie: number; g: number; n: number; largo: number; pies?: boolean }): Nuevo[] {
  return (m.pies ? ["mano", "pie"] : ["mano"]).flatMap((hueso) => {
    const l = hueso === "mano" ? m.mano : m.pie;
    return Array.from({ length: m.n }, (_, k) => adornoPar(`garra-${hueso}-${k}`, `${hueso}-{l}`, [(k - (m.n - 1) / 2) * m.g * 0.3, -l - m.g * 0.1, m.g * 0.55], [m.g * 0.16, m.g * 0.18, m.largo], "garras")).flat();
  });
}

/** Bigotes (vibrisas) a los lados del hocico. */
export const bigotes = (hocico: { l: number; w: number; h: number }, n = 3): Nuevo[] =>
  Array.from({ length: n }, (_, i) => adornoPar(`bigote-${i}`, "hocico", [hocico.w * 0.75, -hocico.h * 0.1 - i * hocico.h * 0.12, hocico.l * 0.75], [hocico.w * 0.9, 0.0015, 0.002], "bigotes", [0, -0.25 + i * 0.12, -0.1 + i * 0.1])).flat();

/** La pupila (vertical en el zorro) sobre la cara de fuera del ojo, para los ojos de iris claro. */
export const pupilas = (ojo: number, vertical = false): Nuevo[] => adornoPar("pupila", "ojo-{l}", [ojo * 0.27, 0, ojo * 0.05], vertical ? [ojo * 0.05, ojo * 0.7, ojo * 0.16] : [ojo * 0.05, ojo * 0.45, ojo * 0.45], "pupila");

// ── Aves ──────────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * La forma de la punta del ala: puntiaguda (halcones, vencejo, ánsar: la primaria más larga es de las de fuera),
 * «dedos» (buitres, águila, quebrantahuesos: las de fuera separadas y algo más cortas) o redonda (perdiz, treparriscos).
 */
export type PuntaAla = "punta" | "dedos" | "redonda";

/** El ala plegada lleva las primarias casi paralelas a la mano, hacia atrás sobre el lomo (giro 1,2 rad); al abrirse, en abanico de `abanico[0]` a `abanico[1]`. */
const PLEGADA = 1.2;

/**
 * Las diez primarias una a una, a lo largo de la mano (P1 dentro, P10 fuera), con su largo según la punta del ala y su
 * rango, que es lo que se abren al volar (`gestos-mas.ts` `plumas`). Quita el bloque «primarias» del constructor.
 */
export function primarias(p: { mano: number; cuerda: number; largo: number; punta: PuntaAla; abanico?: readonly [number, number]; color?: string; manchas?: { color: string; desde: number } }): Nuevo[] {
  const n = 10;
  const [a0, a1] = p.abanico ?? [0.25, 1.3];
  const pico = p.punta === "punta" ? 8 : p.punta === "dedos" ? 7 : 6;
  return par((s, l) =>
    Array.from({ length: n }, (_, i) => {
      const k = i <= pico ? 0.55 + 0.45 * (i / pico) : 1 - ((i - pico) / (n - 1 - pico || 1)) * (p.punta === "punta" ? 0.05 : p.punta === "dedos" ? 0.2 : 0.3);
      const len = p.largo * k;
      const a = a0 + (a1 - a0) * (i / (n - 1));
      const w = len * (p.punta === "dedos" && i >= 6 ? 0.11 : 0.17);
      const id = `primaria-${i + 1}-${l}`;
      const pluma: Nuevo = {
        id, padre: `mano-${l}`, rol: "pluma", lado: s, indice: i, en: [s * p.mano * (0.12 + 0.88 * (i / (n - 1))), 0.002 * (i % 2), -p.cuerda * 0.12],
        reposo: [0, -s * PLEGADA, 0], centro: [0, 0, -len / 2], tam: [w, 0.006, len], color: p.color ?? "remeras", rango: espejo(R([0, Math.min(0, PLEGADA - a), 0], [0, Math.max(0, PLEGADA - a), 0]), s),
      };
      const out: Nuevo[] = [pluma];
      if (p.manchas && i >= p.manchas.desde) out.push({ id: `mancha-${i + 1}-${l}`, padre: id, rol: "adorno", lado: s, en: [0, 0.004, -len * 0.45], tam: [w * 0.7, 0.004, len * 0.12], color: p.manchas.color });
      return out;
    }).flat(),
  );
}

/** La cola en abanico: forma de cuña (quebrantahuesos), cuadrada, redonda u horquillada (vencejo). */
export type FormaCola = "cuna" | "cuadrada" | "redonda" | "horquilla";

/** Seis rectrices a cada lado del pigostilo (el final del bloque «cola»): plegadas casi juntas, abiertas al planear. */
export function rectrices(p: { cola: { l: number; w: number }; largo: number; forma: FormaCola; abanico?: number; color?: string; banda?: { color: string; en: number } }): Nuevo[] {
  const n = 6;
  const fan = p.abanico ?? 0.75;
  return par((s, l) =>
    Array.from({ length: n }, (_, j) => {
      const u = (j + 0.5) / n;
      const k = p.forma === "cuna" ? 1 - 0.4 * u : p.forma === "redonda" ? 1 - 0.15 * u * u : p.forma === "horquilla" ? 0.7 + 0.4 * u * u : 1;
      const len = p.largo * k;
      const plegado = 0.03 * u;
      const id = `rectriz-${j + 1}-${l}`;
      const out: Nuevo[] = [
        { id, padre: "cola", rol: "pluma", lado: s, indice: j, en: [s * p.cola.w * 0.42 * u, 0.001 * j, -p.cola.l], reposo: [0, -s * plegado, 0], centro: [0, 0, -len / 2], tam: [(p.cola.w * 1.5) / n + 0.006, 0.006, len], color: p.color ?? "rectrices", rango: espejo(R([0, -(fan * u - plegado), 0], [0, 0, 0]), s) },
      ];
      if (p.banda) out.push({ id: `banda-${j + 1}-${l}`, padre: id, rol: "adorno", lado: s, en: [0, 0.004, -len * p.banda.en], tam: [(p.cola.w * 1.5) / n + 0.008, 0.004, len * 0.16], color: p.banda.color });
      return out;
    }).flat(),
  );
}

/**
 * Los dedos por huesos (quita el bloque «dedos»): tres delante y el pulgar (hallux) detrás, cada uno con su uña o su
 * garra; palmeados (el ánsar) con la membrana entre los de delante; pamprodáctilos (el vencejo) los cuatro delante.
 */
export function dedosAve(p: { tarso: number; g: number; largo: number; garra: number; palmeados?: boolean; pamprodactilo?: boolean }): Nuevo[] {
  return par((s, l) => {
    const out: Nuevo[] = [];
    const delante = p.pamprodactilo ? [-1.5, -0.5, 0.5, 1.5] : [-1, 0, 1];
    delante.forEach((k, i) => {
      const id = `dedo-${i}-${l}`;
      const len = p.largo * (k === 0 ? 1 : 0.8);
      out.push({ id, padre: `pie-${l}`, rol: "dedo", lado: s, indice: i, en: [s * k * p.g * 0.5, -p.tarso + p.g * 0.3, 0], reposo: [-0.05, s * k * 0.38, 0], centro: [0, 0, len / 2], tam: [p.g * 0.75, p.g * 0.55, len], color: "patas" });
      out.push({ id: `una-${i}-${l}`, padre: id, rol: "adorno", lado: s, en: [0, -p.g * 0.1, len], reposo: [0.35, 0, 0], tam: [p.g * 0.45, p.g * 0.45, p.garra], color: "garras" });
    });
    if (!p.pamprodactilo) {
      const id = `hallux-${l}`;
      out.push({ id, padre: `pie-${l}`, rol: "dedo", lado: s, en: [0, -p.tarso + p.g * 0.3, 0], reposo: [0.05, 0, 0], centro: [0, 0, -p.largo * 0.3], tam: [p.g * 0.75, p.g * 0.55, p.largo * 0.6], color: "patas" });
      out.push({ id: `una-hallux-${l}`, padre: id, rol: "adorno", lado: s, en: [0, -p.g * 0.1, -p.largo * 0.6], reposo: [-0.35, 0, 0], tam: [p.g * 0.45, p.g * 0.45, p.garra], color: "garras" });
    }
    if (p.palmeados) out.push({ id: `membrana-${l}`, padre: `pie-${l}`, rol: "adorno", lado: s, en: [0, -p.tarso - p.g * 0.15, p.largo * 0.45], tam: [p.largo * 0.85, p.g * 0.15, p.largo * 0.75], color: "patas" });
    return out;
  });
}

/** Lo que el constructor del ave pone y aquí se sustituye por piezas. */
export const AVE_SUSTITUIDO = ["primarias-izq", "primarias-der", "timoneras", "dedos-izq", "dedos-der"] as const;

// ── Fuentes ───────────────────────────────────────────────────────────────────────────────────────────────────────

export const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
export const ADW = (p: string): string => `Animal Diversity Web, ${p}, https://animaldiversity.org/accounts/${p.replace(" ", "_")}/`;
export const med = (que: string, fuente: Fuente): Medida => ({ que, fuente });
export const PROP = supuesto("nuestro, de fotos y esqueletos: largos relativos de cráneo, columna y extremidades (a afinar con morfometría en la fase 2)");
export const BLOQUES = supuesto("Cold Sanctuary, CubeCreature.cs: la columna en bloques, cada uno de varias vértebras; la cara de cubos (CubeFace.cs)");
export const ALA = real(`${W("Flight_feather")}: diez primarias en la mano, secundarias en el antebrazo; doce rectrices en el pigostilo`);
export const PATA_AVE = real(`${W("Bird_feet_and_legs")}: anisodáctilos (tres dedos delante y el hallux detrás); los vencejos, pamprodáctilos; las anátidas, palmeados`);
export const PATA_UNGULADO = real(`${W("Ungulate")}: andan de puntillas sobre las pezuñas (unguligrados); los bóvidos, con dos dedos (artiodáctilos)`);
export const BOVIDO = real(`${W("Bovidae")}: cuernos de hueso con estuche de queratina, que no se mudan; los machos, mayores`);
export { real, supuesto };
