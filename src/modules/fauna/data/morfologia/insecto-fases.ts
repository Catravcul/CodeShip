import { espejo, insecto, type Adorno, type Bloque, type InsectoSpec, type Pata } from "./insecto";
import { SPECS } from "./insectos-nave";
import { bloquesMundo, marcos } from "./insecto-humano";
import { LADO, dato, real, supuesto, type Dato, type Fase, type Fuente, type GestoId, type Hueso, type Medida, type Morfologia, type Movimiento, type V3 } from "./tipos";

/**
 * LAS FASES DE LOS INSECTOS DE LA NAVE (T19a, Berón 2026-12-07 14:09; docs/design/morfologia.md): la larva, la pupa o la
 * ninfa de cada uno de los 17, por segmentos como su adulto, para la metamorfosis (T18, T20) y la galería.
 *
 * - **Metamorfosis completa** (holometábolos: abejas, avispón, hormiga, mariposa, moscas, escarabajos, crisopa): huevo,
 *   LARVA (ápoda, acéfala, eruciforme, escarabeiforme o campodeiforme) y PUPA (exarata, con los apéndices libres plegados;
 *   obtecta, pegados en una sola cubierta; coartada, dentro de la última piel de la larva endurecida, el pupario).
 * - **Metamorfosis incompleta** (hemimetábolos: langosta, cucaracha, mantis, libélula): huevo y NINFAS, que se parecen al
 *   adulto sin alas (con esbozos que crecen en cada muda); la de la libélula vive en el agua y caza con la máscara.
 *
 * Ids como los de `fauna/domain/animal-body.ts`: `larva-<id>`, `pupa-<id>`, `<id>-ninfa`. Las ninfas y las pupas exaratas
 * salen de la ficha de su adulto (`insectos-nave.ts` `SPECS`); las larvas y las otras pupas, de `cuerpo()`: cabeza, tres
 * segmentos del tórax y los del abdomen, con su perfil. Todo, en el suelo (el bloque más bajo a ras).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const SNODGRASS = "Snodgrass 1935, «Principles of Insect Morphology», McGraw-Hill";
const med = (que: string, fuente: Fuente): Medida => ({ que, fuente });
const HOLO = real(`${W("Holometabolism")}: huevo, larva, pupa y adulto; la larva no se parece al adulto`);
const HEMI = real(`${W("Hemimetabolism")}: huevo, ninfas y adulto; la ninfa se parece al adulto, sin alas ni órganos sexuales maduros, y los esbozos de las alas crecen en cada muda`);
const LARVA: Record<string, Fuente> = {
  ápoda: real(`${W("Larva")}: ápodas, «no legs at all and are poorly sclerotized»; «All Apocrita are apodous»`),
  acéfala: real(`${W("Larva")}: ápodas acéfalas, «without head capsule. Found in Cyclorrhapha» (las moscas): ganchos bucales en vez de mandíbulas`),
  eruciforme: real(`${W("Larva")}: eruciformes, «abdominal prolegs, in addition to usual thoracic legs»: las orugas`),
  escarabeiforme: real(`${W("Larva")}: escarabeiformes, «poorly sclerotized… Usually short-legged and inactive burrowing forms»`),
  campodeiforme: real(`${W("Larva")}: campodeiformes, «Usually long-legged predators with prognathous mouthparts» (crisopas, algunos escarabajos)`),
};
const PUPA: Record<string, Fuente> = {
  exarata: real(`${W("Pupa")}: exarata, «appendages are free»: las patas, las antenas y los esbozos de las alas, libres y plegados contra el cuerpo`),
  obtecta: real(`${W("Pupa")}: obtecta, «appendages are attached closely to the body»: una sola cubierta (la crisálida)`),
  coartada: real(`${W("Pupa")}: coartada, «enclosed in a hardened cuticle of the penultimate larval instar called a puparium»`),
};
const QUIETA = real(`${W("Pupa")}: «Pupae are usually immobile»; algunas mueven los segmentos del abdomen para asustar`);
const PROP = supuesto("nuestro, de fotos de la especie o de su familia: largos relativos de cabeza, tórax y abdomen");

const mov = (gestos: Movimiento["gestos"], paso: number, marcha: [string, Fuente], come: [string, Fuente]): Movimiento => ({
  gestos,
  pasoHz: dato(paso, supuesto("nuestro: ondas o pasos por segundo")),
  marcha: dato(marcha[0], marcha[1]),
  come: dato(come[0], come[1]),
});
const LARVA_G = ["andar", "comer", "alerta", "calma"] as const;
const PUPA_G = ["alerta", "calma"] as const;
const adulto = (id: string): InsectoSpec => {
  const a = SPECS.find((s) => s.id === id);
  if (!a) throw new Error(`insecto-fases: no hay adulto ${id}`);
  return a;
};
type R = readonly [V3, V3];
const rg = (min: V3, max: V3): R => [min, max];
type Add = (h: Omit<Hueso, "lado" | "reposo" | "centro"> & Partial<Pick<Hueso, "lado" | "reposo" | "centro">>) => void;

/** Baja (o sube) la raíz para que el bloque más bajo quede a ras del suelo. */
function aSuelo(hs: readonly Hueso[]): Hueso[] {
  const min = Math.min(...bloquesMundo(hs, marcos(hs)).flatMap((b) => b.esquinas.map((e) => e[1])));
  return hs.map((h) => (h.padre === null ? { ...h, en: [h.en[0], h.en[1] - min, h.en[2]] as V3 } : h));
}

function adornar(add: Add, adornos: readonly Adorno[]): void {
  for (const a of adornos)
    for (const s of a.espejo ? ([-1, 1] as const) : ([0] as const))
      add({ id: s === 0 ? a.id : `${a.id}-${LADO(s)}`, padre: s === 0 ? a.padre : a.padre.replace("{l}", LADO(s)), rol: "adorno", lado: s === 0 ? 0 : s, en: [s === 0 ? a.en[0] : s * Math.abs(a.en[0]), a.en[1], a.en[2]], tam: a.tam, color: a.color });
}

// ── El cuerpo por segmentos (larvas, pupas obtectas y puparios) ───────────────────────────────────────────────────

export interface Cuerpo {
  readonly cabeza: Bloque;
  /** Largo de los tres segmentos del tórax juntos (L); el abdomen ocupa el resto. */
  readonly torax: number;
  readonly segmentos: number;
  /** Ancho y alto del segmento más grueso (L). */
  readonly ancho: number;
  readonly alto: number;
  /** Cuánto se afina por delante (el tórax) y por detrás (la punta del abdomen), 0–1. */
  readonly delante: number;
  readonly detras: number;
  /** Curva ventral de cada segmento (rad): la C de las larvas de abeja y de escarabajo. */
  readonly curva?: number;
  /** Cuánto puede girar cada segmento (rad): 0 = rígido (el pupario). */
  readonly flexible: number;
  /** Segmentos del abdomen con el color «bandas». */
  readonly bandas?: readonly number[];
}

/** Las medidas de cada segmento del cuerpo, para colgarle patas, falsas patas o adornos. */
interface Seg {
  readonly id: string;
  readonly w: number;
  readonly h: number;
  readonly l: number;
}

function cuerpo(add: Add, c: Cuerpo, deLado = false, inclina = 0.2): Seg[] {
  const C = c.cabeza;
  const tl = c.torax / 3;
  const al = (1 - C.l - c.torax) / c.segmentos;
  const total = 1 - C.l;
  const perfil = (z: number): number => {
    const u = z / total;
    const a = u < 0.25 ? 1 - c.delante * (1 - u / 0.25) ** 2 : 1;
    const b = u > 0.55 ? 1 - c.detras * ((u - 0.55) / 0.45) ** 2 : 1;
    return a * b;
  };
  const f = c.flexible;
  const r = (k: number): R | undefined => (f > 0 ? rg([-f * k, -f * k, -f * 0.3], [f * k, f * k, f * 0.3]) : undefined);
  const segs: Seg[] = [];
  const zc = 0.5 - C.l - tl * 1.5;
  const k1 = perfil(tl * 1.5);
  add({ id: "mesotorax", padre: null, rol: "mesotorax", en: [0, c.alto / 2, zc], reposo: [0, 0, deLado ? Math.PI / 2 : 0], tam: [c.ancho * k1, c.alto * k1, tl * 1.04], color: "torax", ...(r(0.5) ? { rango: r(0.5)! } : {}) });
  segs.push({ id: "mesotorax", w: c.ancho * k1, h: c.alto * k1, l: tl });
  const k0 = perfil(tl * 0.5);
  add({ id: "protorax", padre: "mesotorax", rol: "protorax", en: [0, 0, tl / 2], reposo: [c.curva ?? 0, 0, 0], centro: [0, 0, tl / 2], tam: [c.ancho * k0, c.alto * k0, tl * 1.04], color: "torax", ...(r(1) ? { rango: r(1)! } : {}) });
  segs.unshift({ id: "protorax", w: c.ancho * k0, h: c.alto * k0, l: tl });
  add({ id: "cabeza", padre: "protorax", rol: "cabeza", en: [0, -c.alto * k0 * 0.08, tl], reposo: [inclina, 0, 0], centro: [0, 0, C.l / 2], tam: [C.w, C.h, C.l], color: "cabeza", ...(f > 0 ? { rango: rg([-0.5, -0.6, -0.2], [0.5, 0.6, 0.2]) } : {}) });
  const k2 = perfil(tl * 2.5);
  add({ id: "metatorax", padre: "mesotorax", rol: "metatorax", en: [0, 0, -tl / 2], reposo: [-(c.curva ?? 0), 0, 0], centro: [0, 0, -tl / 2], tam: [c.ancho * k2, c.alto * k2, tl * 1.04], color: "torax", ...(r(0.5) ? { rango: r(0.5)! } : {}) });
  segs.push({ id: "metatorax", w: c.ancho * k2, h: c.alto * k2, l: tl });
  for (let i = 0; i < c.segmentos; i++) {
    const k = perfil(c.torax + (i + 0.5) * al);
    const id = `abdomen-${i}`;
    add({ id, padre: i ? `abdomen-${i - 1}` : "metatorax", rol: "abdomen", indice: i, en: [0, 0, i ? -al : -tl], reposo: [-(c.curva ?? 0), 0, 0], centro: [0, 0, -al / 2], tam: [c.ancho * k, c.alto * k, al * 1.05], color: c.bandas?.includes(i) ? "bandas" : "abdomen", ...(r(1) ? { rango: r(1)! } : {}) });
    segs.push({ id, w: c.ancho * k, h: c.alto * k, l: al });
  }
  return segs;
}

// ── Larvas ────────────────────────────────────────────────────────────────────────────────────────────────────────

type TipoLarva = "ápoda" | "acéfala" | "eruciforme" | "escarabeiforme" | "campodeiforme";

export interface LarvaSpec {
  readonly de: string;
  /** Si su adulto no es de los de la nave (la mariposa de la seda); si no, el del adulto. */
  readonly latin?: string;
  readonly nombre: string;
  readonly tipo: TipoLarva;
  readonly largo: Dato<number>;
  readonly cuerpo: Cuerpo;
  readonly inclina?: number;
  /** Tumbada de lado (la larva de abeja, enroscada en el fondo de su celda). */
  readonly deLado?: boolean;
  /** Las tres patas del tórax: coxa, trocánter, fémur, tibia y tarso con su uña (tarsúngulo); su grosor. */
  readonly patas?: { readonly l: Pata; readonly g: number };
  /** Los segmentos del abdomen con falsas patas (las orugas: 3.º a 6.º y el anal). */
  readonly falsasPatas?: readonly number[];
  readonly antena?: number;
  readonly mandibula?: { readonly l: number; readonly w: number; /** En hoz, para chupar a la presa (crisopa). */ readonly hoz?: boolean };
  /** Estemas (los ojos simples de la larva) a cada lado. */
  readonly estemas?: number;
  /** El osmeterio de las orugas de los papiliónidos: una horquilla que sale tras la cabeza al asustarse. */
  readonly osmeterio?: boolean;
  /** Los espiráculos de atrás (las larvas de mosca respiran por ellos). */
  readonly espiraculos?: boolean;
  readonly adornos?: readonly Adorno[];
  readonly paleta: Readonly<Record<string, number>>;
  readonly movimiento: Movimiento;
  readonly medidas: readonly Medida[];
}

function fase(de: string, etapa: Fase["etapa"], tipo: string): Fase {
  return { de, etapa, desarrollo: etapa === "ninfa" ? "incompleto" : "completo", tipo };
}

function base(m: Omit<Morfologia, "santuario" | "donde" | "plan">): Morfologia {
  return { ...m, santuario: 3, donde: "nave", plan: "insecto-fase" };
}

export function larva(sp: LarvaSpec): Morfologia {
  const hs: Hueso[] = [];
  const add: Add = (h) => hs.push({ lado: 0, reposo: [0, 0, 0], centro: [0, 0, 0], ...h });
  const segs = cuerpo(add, sp.cuerpo, sp.deLado, sp.inclina ?? 0.25);
  const C = sp.cuerpo.cabeza;
  const seg = (id: string): Seg => segs.find((s) => s.id === id)!;
  for (const s of [-1, 1] as const) {
    const L = LADO(s);
    for (let j = 0; j < (sp.estemas ?? 0); j++)
      add({ id: `estema-${j}-${L}`, padre: "cabeza", rol: "ocelo", lado: s, en: [s * C.w * 0.44, C.h * (0.18 - (j % 2) * 0.14), C.l * (0.75 - Math.floor(j / 2) * 0.13)], tam: [C.w * 0.05, C.h * 0.09, C.l * 0.09], color: "estemas" });
    if (sp.antena)
      add({ id: `antena-${L}`, padre: "cabeza", rol: "antena", lado: s, en: [s * C.w * 0.3, C.h * 0.05, C.l * 0.92], reposo: [-0.2, s * 0.45, 0], centro: [0, 0, sp.antena / 2], tam: [C.w * 0.08, C.w * 0.08, sp.antena], color: "patas", rango: espejo(rg([-0.4, -0.3, 0], [0.4, 0.3, 0]), s) });
    if (sp.tipo === "acéfala")
      // Los ganchos bucales: dos uñas negras que raspan, en la punta de delante.
      add({ id: `gancho-${L}`, padre: "cabeza", rol: "mandibula-insecto", lado: s, en: [s * C.w * 0.12, -C.h * 0.2, C.l * 0.85], reposo: [0.5, 0, 0], centro: [0, 0, C.l * 0.2], tam: [C.w * 0.1, C.w * 0.1, C.l * 0.45], color: "ganchos", rango: espejo(rg([-0.5, 0, 0], [0.6, 0.3, 0]), s) });
    else if (sp.mandibula) {
      const M = sp.mandibula;
      add({ id: `mandibula-${L}`, padre: "cabeza", rol: "mandibula-insecto", lado: s, en: [s * C.w * 0.2, -C.h * 0.25, C.l * 0.92], reposo: [0.15, -s * (M.hoz ? 0.12 : 0.35), 0], centro: [0, 0, M.l / 2], tam: [M.w, M.w * 0.7, M.l], color: "mandibulas", rango: espejo(rg([0, -0.1, 0], [0, 0.7, 0]), s) });
      if (M.hoz) add({ id: `mandibula-${L}-punta`, padre: `mandibula-${L}`, rol: "adorno", lado: s, en: [0, 0, M.l], reposo: [0, -s * 0.9, 0], centro: [0, 0, M.l * 0.18], tam: [M.w * 0.7, M.w * 0.55, M.l * 0.36], color: "mandibulas" });
    }
    if (sp.patas) {
      const [cx, tr, fe, ti, ta] = sp.patas.l;
      const g = sp.patas.g;
      (["protorax", "mesotorax", "metatorax"] as const).forEach((sg, par) => {
        const B = seg(sg);
        const id = `pata-${par}-${L}`;
        add({ id: `${id}-coxa`, padre: sg, rol: "coxa", lado: s, indice: par, en: [s * B.w * 0.3, -B.h * 0.4, 0], reposo: [0, s * (par - 1) * 0.35, s * 0.55], centro: [0, -cx / 2, 0], tam: [g * 1.4, cx, g * 1.4], color: "patas", rango: espejo(rg([-0.3, -0.5, -0.3], [0.3, 0.5, 0.4]), s) });
        add({ id: `${id}-trocanter`, padre: `${id}-coxa`, rol: "trocanter", lado: s, indice: par, en: [0, -cx, 0], centro: [0, -tr / 2, 0], tam: [g * 1.2, tr, g * 1.2], color: "patas" });
        add({ id: `${id}-femur`, padre: `${id}-trocanter`, rol: "femur", lado: s, indice: par, en: [0, -tr, 0], reposo: [0, 0, s * 0.45], centro: [0, -fe / 2, 0], tam: [g * 1.15, fe, g * 1.15], color: "patas", rango: espejo(rg([-0.2, -0.2, -0.4], [0.2, 0.2, 0.5]), s) });
        add({ id: `${id}-tibia`, padre: `${id}-femur`, rol: "tibia", lado: s, indice: par, en: [0, -fe, 0], reposo: [0, 0, -s * 0.55], centro: [0, -ti / 2, 0], tam: [g, ti, g], color: "patas", rango: espejo(rg([-0.15, -0.1, -0.4], [0.15, 0.1, 0.4]), s) });
        add({ id: `${id}-tarso`, padre: `${id}-tibia`, rol: "tarso", lado: s, indice: par, en: [0, -ti, 0], reposo: [0, 0, -s * 0.35], centro: [0, -ta / 2, 0], tam: [g * 0.7, ta, g * 0.7], color: "unas" });
      });
    }
    for (const i of sp.falsasPatas ?? []) {
      const B = seg(`abdomen-${i}`);
      const pl = B.h * 0.32;
      add({ id: `falsa-pata-${i}-${L}`, padre: `abdomen-${i}`, rol: "falsa-pata", lado: s, indice: i, en: [s * B.w * 0.3, -B.h * 0.42, -B.l * 0.5], centro: [0, -pl / 2, 0], tam: [B.w * 0.24, pl, B.l * 0.55], color: "falsas", rango: espejo(rg([-0.3, -0.1, -0.1], [0.6, 0.1, 0.1]), s) });
      // La corona de ganchitos (crochets) de la planta.
      add({ id: `ganchitos-${i}-${L}`, padre: `falsa-pata-${i}-${L}`, rol: "adorno", lado: s, en: [0, -pl, 0], tam: [B.w * 0.26, pl * 0.18, B.l * 0.6], color: "unas" });
    }
    if (sp.osmeterio) {
      const P = seg("protorax");
      add({ id: `osmeterio-${L}`, padre: "protorax", rol: "osmeterio", lado: s, en: [s * P.w * 0.08, P.h * 0.45, P.l * 0.85], reposo: [-0.85, 0, -s * 0.45], centro: [0, P.h * 0.45, 0], tam: [P.w * 0.12, P.h * 0.9, P.w * 0.12], color: "osmeterio" });
    }
  }
  if (sp.tipo !== "acéfala" && sp.mandibula) add({ id: "labro", padre: "cabeza", rol: "labro", en: [0, -C.h * 0.12, C.l * 0.95], tam: [C.w * 0.36, C.h * 0.15, C.l * 0.1], color: "cabeza" });
  if (sp.espiraculos) {
    const n = sp.cuerpo.segmentos - 1;
    const B = seg(`abdomen-${n}`);
    for (const s of [-1, 1] as const) add({ id: `espiraculo-${LADO(s)}`, padre: `abdomen-${n}`, rol: "adorno", lado: s, en: [s * B.w * 0.18, B.h * 0.05, -B.l * 1.02], tam: [B.w * 0.22, B.h * 0.26, B.l * 0.08], color: "espiraculos" });
  }
  adornar(add, sp.adornos ?? []);
  return base({
    id: `larva-${sp.de}`, nombre: sp.nombre, latin: sp.latin ?? adulto(sp.de).latin, largo: sp.largo, esqueleto: aSuelo(hs),
    paleta: { brillo: 0xffffff, estemas: 0x1a1a1a, ganchos: 0x1a1410, mandibulas: 0x6a4a2a, unas: 0x3a2a1a, falsas: sp.paleta.abdomen!, osmeterio: 0xf0a020, espiraculos: 0x5a3a1a, cabeza: sp.paleta.torax!, bandas: sp.paleta.abdomen!, patas: sp.paleta.cabeza ?? sp.paleta.torax!, ...sp.paleta },
    movimiento: sp.movimiento, fase: fase(sp.de, "larva", sp.tipo),
    medidas: [med(`metamorfosis completa: su larva es ${sp.tipo}`, LARVA[sp.tipo]!), med("huevo, larva, pupa y adulto", HOLO), ...sp.medidas],
  });
}

// ── Pupas ─────────────────────────────────────────────────────────────────────────────────────────────────────────

type TipoPupa = "exarata" | "obtecta" | "coartada";

export interface PupaSpec {
  readonly de: string;
  /** Si su adulto no es de los de la nave (la mariposa de la seda); si no, el del adulto. */
  readonly latin?: string;
  readonly nombre: string;
  readonly tipo: TipoPupa;
  readonly largo: Dato<number>;
  /** Obtectas y coartadas: su cuerpo; las exaratas salen del adulto. */
  readonly cuerpo?: Cuerpo;
  /** El capullo de seda (hormigas, crisopas, abejorros, la mariposa): translúcido para ver la pupa dentro. */
  readonly capullo?: { readonly w: number; readonly h: number; readonly l: number };
  readonly adornos?: readonly Adorno[];
  readonly paleta: Readonly<Record<string, number>>;
  readonly movimiento?: Movimiento;
  readonly medidas: readonly Medida[];
}

/** La pupa exarata: el cuerpo del adulto, blanco, con las patas, las antenas y los esbozos de las alas plegados. */
function exarata(sp: PupaSpec, add: Add, hs: Hueso[]): void {
  const a = adulto(sp.de);
  const m = insecto({ ...a, alas: { tipo: "ninguna" }, adornos: [], paleta: { ...a.paleta, ...sp.paleta } });
  for (const h of m.esqueleto) {
    const s = h.lado < 0 ? -1 : 1;
    let reposo = h.reposo;
    // Las patas, recogidas bajo el tórax: la coxa atrás, el fémur adelante, la tibia y el tarso atrás.
    const par = h.indice ?? 0;
    if (h.rol === "coxa") reposo = [0.9 + par * 0.15, 0, s * 0.12];
    else if (h.rol === "trocanter") reposo = [0, 0, 0];
    else if (h.rol === "femur") reposo = [-2.25, 0, -s * 0.15];
    else if (h.rol === "tibia") reposo = [2.55, 0, 0];
    else if (h.rol === "tarso") reposo = [0.35, 0, 0];
    // Las antenas, hacia atrás sobre los ojos y los costados.
    else if (h.rol === "antena") {
      // (y recogidas: la mitad de largas, como enrolladas)
      const k = 0.5;
      hs.push({ ...h, reposo: h.padre === "cabeza" ? [0.5, s * 2.5, 0] : [0.25, 0, 0], en: h.padre === "cabeza" ? h.en : [h.en[0], h.en[1], h.en[2] * k], centro: [h.centro[0], h.centro[1], h.centro[2] * k], tam: [h.tam[0], h.tam[1], h.tam[2] * k] });
      continue;
    }
    // Las piezas bucales y la probóscide, pegadas.
    else if (h.rol === "proboscide" || h.rol === "palpo") reposo = h.padre === "cabeza" ? [2.6, 0, 0] : [0.2, 0, 0];
    hs.push({ ...h, reposo });
  }
  // Los esbozos de las alas: dos vainas a cada lado del tórax, sobre las patas.
  const M = a.mesotorax;
  const T = a.metatorax;
  const la = a.alas.anterior?.[0] ?? 0.3;
  if (a.alas.tipo !== "ninguna")
    for (const s of [-1, 1] as const) {
      add({ id: `vaina-ala-${LADO(s)}`, padre: "mesotorax", rol: "adorno", lado: s, en: [s * M.w * 0.46, M.h * 0.05, -M.l * 0.1], reposo: [-0.5, 0, 0], centro: [0, 0, -la * 0.17], tam: [M.w * 0.08, M.h * 0.65, la * 0.38], color: "vainas" });
      add({ id: `vaina-ala-2-${LADO(s)}`, padre: "metatorax", rol: "adorno", lado: s, en: [s * T.w * 0.46, -T.h * 0.05, -T.l * 0.3], reposo: [-0.5, 0, 0], centro: [0, 0, -la * 0.12], tam: [T.w * 0.07, T.h * 0.5, la * 0.26], color: "vainas" });
    }
}

/** Las vainas de una pupa obtecta: las alas y las patas, pegadas por delante en una sola cubierta. */
function obtecta(add: Add, segs: Seg[], c: Cuerpo): void {
  const M = segs.find((s) => s.id === "mesotorax")!;
  const C = c.cabeza;
  for (const s of [-1, 1] as const) {
    const L = LADO(s);
    add({ id: `vaina-ala-${L}`, padre: "mesotorax", rol: "adorno", lado: s, en: [s * M.w * 0.44, -M.h * 0.08, -M.l * 0.2], reposo: [-0.25, 0, 0], centro: [0, 0, -M.l * 0.8], tam: [M.w * 0.14, M.h * 0.75, M.l * 2.6], color: "vainas" });
    add({ id: `vaina-pata-${L}`, padre: "mesotorax", rol: "adorno", lado: s, en: [s * M.w * 0.16, -M.h * 0.47, M.l * 0.6], centro: [0, 0, -M.l * 0.9], tam: [M.w * 0.14, M.h * 0.1, M.l * 3], color: "vainas" });
    add({ id: `vaina-antena-${L}`, padre: "cabeza", rol: "adorno", lado: s, en: [s * C.w * 0.36, C.h * 0.25, C.l * 0.6], centro: [0, 0, -C.l * 0.9], tam: [C.w * 0.1, C.h * 0.12, C.l * 2.4], color: "vainas" });
    add({ id: `ojo-${L}`, padre: "cabeza", rol: "ojo-compuesto", lado: s, en: [s * C.w * 0.4, C.h * 0.1, C.l * 0.55], tam: [C.w * 0.24, C.h * 0.5, C.l * 0.5], color: "ojos" });
  }
}

export function pupa(sp: PupaSpec): Morfologia {
  const hs: Hueso[] = [];
  const add: Add = (h) => hs.push({ lado: 0, reposo: [0, 0, 0], centro: [0, 0, 0], ...h });
  if (sp.tipo === "exarata") exarata(sp, add, hs);
  else {
    const c = sp.cuerpo!;
    const segs = cuerpo(add, c, false, 0.1);
    if (sp.tipo === "obtecta") obtecta(add, segs, c);
    // El cremáster: la punta con la que se cuelga o se ancla.
    add({ id: "cremaster", padre: `abdomen-${c.segmentos - 1}`, rol: "adorno", en: [0, 0, -segs[segs.length - 1]!.l], tam: [c.ancho * 0.12, c.alto * 0.12, segs[segs.length - 1]!.l * 0.5], color: sp.tipo === "coartada" ? "abdomen" : "cremaster" });
  }
  adornar(add, sp.adornos ?? []);
  if (sp.capullo) {
    // El capullo, centrado en el cuerpo (la raíz está en el mesotórax).
    const r = hs.find((h) => h.padre === null)!;
    add({ id: "capullo", padre: r.id, rol: "capullo", en: [0, 0, -r.en[2]], tam: [sp.capullo.w, sp.capullo.h, sp.capullo.l], color: "capullo", blando: true, translucido: true });
  }
  const quieta = sp.tipo === "coartada";
  return base({
    id: `pupa-${sp.de}`, nombre: sp.nombre, latin: sp.latin ?? adulto(sp.de).latin, largo: sp.largo, esqueleto: aSuelo(hs),
    paleta: { brillo: 0xffffff, vainas: sp.paleta.torax!, cremaster: 0x3a2a1a, cabeza: sp.paleta.torax!, bandas: sp.paleta.abdomen!, ojos: 0x2a1a10, capullo: 0xf4f0e4, ...sp.paleta },
    movimiento: sp.movimiento ?? mov(quieta ? ["calma"] : PUPA_G, 0, ["no anda: no come ni se mueve; si la tocan, retuerce el abdomen", quieta ? PUPA.coartada! : QUIETA], ["no come: vive de lo que comió de larva", QUIETA]),
    fase: fase(sp.de, "pupa", sp.tipo),
    medidas: [med(`pupa ${sp.tipo}`, PUPA[sp.tipo]!), med("huevo, larva, pupa y adulto", HOLO), ...sp.medidas],
  });
}

// ── Ninfas ────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface NinfaSpec {
  readonly de: string;
  readonly nombre: string;
  readonly largo: Dato<number>;
  /** Lo que cambia de la ficha del adulto (proporciones, colores, sin ocelos…). */
  readonly cambios: Partial<InsectoSpec>;
  /** Los esbozos de las alas sobre el lomo: largo y ancho (L). */
  readonly esbozos: readonly [number, number];
  /** La máscara (ninfas de libélula): largo de sus dos tramos (L). */
  readonly mascara?: readonly [number, number];
  readonly movimiento: Movimiento;
  readonly medidas: readonly Medida[];
}

export function ninfa(sp: NinfaSpec): Morfologia {
  const a = adulto(sp.de);
  const s0: InsectoSpec = { ...a, ...sp.cambios, alas: { tipo: "ninguna" }, adornos: sp.cambios.adornos ?? [] };
  const M = s0.mesotorax;
  const T = s0.metatorax;
  const [el, ew] = sp.esbozos;
  const esbozos: Adorno[] = [
    { id: "esbozo-ala", padre: "mesotorax", en: [M.w * 0.26, M.h * 0.5, -M.l * 0.1 - el * 0.3], tam: [ew, M.h * 0.08, el], color: "esbozos", espejo: true },
    { id: "esbozo-ala-2", padre: "metatorax", en: [T.w * 0.28, T.h * 0.46, -T.l * 0.4 - el * 0.3], tam: [ew * 0.9, T.h * 0.08, el * 0.95], color: "esbozos", espejo: true },
  ];
  const m = insecto({ ...s0, adornos: [...s0.adornos!, ...esbozos] });
  const hs = [...m.esqueleto];
  if (sp.mascara) {
    // La máscara: el labio, plegado en Z bajo la cabeza; al cazar se dispara hacia delante (gestos.ts, «comer»).
    const C = s0.cabeza;
    const [m0, m1] = sp.mascara;
    hs.push({ id: "mascara", padre: "cabeza", rol: "mascara", lado: 0, en: [0, -C.h * 0.48, C.l * 0.75], reposo: [2.6, 0, 0], centro: [0, 0, m0 / 2], tam: [C.w * 0.32, C.h * 0.1, m0], color: "mascara", rango: rg([-2.3, 0, 0], [0.1, 0, 0]) });
    hs.push({ id: "mascara-1", padre: "mascara", rol: "mascara", lado: 0, en: [0, 0, m0], reposo: [-2.4, 0, 0], centro: [0, 0, m1 / 2], tam: [C.w * 0.55, C.h * 0.1, m1], color: "mascara", rango: rg([-0.1, 0, 0], [2.3, 0, 0]) });
    for (const s of [-1, 1] as const)
      hs.push({ id: `mascara-palpo-${LADO(s)}`, padre: "mascara-1", rol: "adorno", lado: s, en: [s * C.w * 0.2, 0, m1], reposo: [0, -s * 0.5, 0], centro: [0, 0, m1 * 0.2], tam: [C.w * 0.12, C.h * 0.08, m1 * 0.4], color: "mascara" });
  }
  return base({
    id: `${sp.de}-ninfa`, nombre: sp.nombre, latin: a.latin, largo: sp.largo, esqueleto: aSuelo(hs),
    paleta: { esbozos: m.paleta.torax!, mascara: m.paleta.cabeza!, ...m.paleta },
    movimiento: sp.movimiento, fase: fase(sp.de, "ninfa", "ninfa"),
    medidas: [med("metamorfosis incompleta: la ninfa se parece al adulto, sin alas; los esbozos crecen en cada muda", HEMI), med("seis patas de cinco segmentos, tórax en tres, cabeza con ojos compuestos y antenas", real(SNODGRASS)), ...sp.medidas],
  });
}

// ── Los gestos de larvas y pupas ──────────────────────────────────────────────────────────────────────────────────

const TAU = Math.PI * 2;
type Put = (id: string, d: V3) => void;

/**
 * Larvas: reptan por ONDAS que van de la cola a la cabeza (los segmentos se encogen y se alargan; las falsas patas se
 * levantan al pasar la onda), comen moviendo la cabeza y las mandíbulas o los ganchos, se alertan alzando la parte de
 * delante (la oruga del Apolo saca el osmeterio) y en calma respiran. Pupas: quietas; alertas, retuercen el abdomen.
 */
export function gestoFase(m: Morfologia, g: GestoId, t: number, put: Put, escala: Record<string, V3>, cuerpo: { y: number; pitch: number; roll: number }): void {
  const rol = (r: Hueso["rol"]): Hueso[] => m.esqueleto.filter((h) => h.rol === r);
  const ejes = [...rol("protorax"), ...rol("mesotorax"), ...rol("metatorax"), ...rol("abdomen")];
  const f = m.movimiento.pasoHz?.valor ?? 1;
  for (const h of rol("osmeterio")) escala[h.id] = g === "alerta" ? [1, 1, 1] : [0.05, 0.05, 0.05];
  if (m.fase?.etapa === "pupa") {
    if (g === "alerta") rol("abdomen").forEach((h, i) => put(h.id, [0.05 * Math.sin(TAU * 2.2 * t), 0.22 * Math.sin(TAU * 1.6 * t - i * 0.35), 0]));
    else rol("abdomen").forEach((h) => (escala[h.id] = [1, 1 + 0.01 * Math.sin(TAU * 0.2 * t), 1]));
    return;
  }
  const boca = [...rol("mandibula-insecto")];
  switch (g) {
    case "andar": {
      // La onda: de atrás adelante; cada segmento se alarga y se adelgaza al pasar.
      const n = ejes.length;
      ejes.forEach((h, i) => {
        const ph = TAU * f * t + (i / n) * TAU;
        put(h.id, [0.08 * Math.sin(ph), 0.04 * Math.sin(TAU * f * 0.5 * t), 0]);
        const k = 0.12 * Math.sin(ph);
        escala[h.id] = [1 - k * 0.5, 1 - k * 0.5, 1 + k];
      });
      for (const h of rol("falsa-pata")) put(h.id, [0.5 * Math.max(0, Math.sin(TAU * f * t + ((h.indice ?? 0) / 10) * TAU)), 0, 0]);
      for (const h of rol("coxa")) {
        const par = h.indice ?? 0;
        const ph = TAU * f * t + (par !== 1 === h.lado < 0 ? 0 : Math.PI);
        put(h.id, [0, -0.4 * Math.sin(ph), 0]);
        put(h.id.replace(/-coxa$/, "-femur"), [0, 0, 0.25 * Math.max(0, Math.cos(ph))]);
      }
      put("cabeza", [0.1 * Math.sin(TAU * f * t), 0.15 * Math.sin(TAU * 0.4 * t), 0]);
      break;
    }
    case "comer": {
      // La cabeza baja y barre (la oruga come el borde de la hoja de lado a lado); las mandíbulas o los ganchos muerden.
      put("cabeza", [0.25 + 0.15 * Math.sin(TAU * 1.5 * t), 0.35 * Math.sin(TAU * 0.5 * t), 0]);
      put("protorax", [0.1, 0, 0]);
      const muerde = 0.35 + 0.3 * Math.sin(TAU * 2.5 * t);
      for (const h of boca) put(h.id, h.id.startsWith("gancho") ? [0.5 * Math.sin(TAU * 2 * t), 0, 0] : [0, muerde, 0]);
      for (const h of rol("antena")) put(h.id, [0.2 * Math.sin(TAU * 2 * t), 0, 0]);
      break;
    }
    case "alerta": {
      // Alza la parte de delante y mira; la oruga del Apolo saca el osmeterio.
      put("protorax", [-0.45, 0, 0]);
      put("mesotorax", [-0.2, 0, 0]);
      put("cabeza", [-0.3, 0.4 * Math.sin(TAU * 0.6 * t), 0]);
      for (const h of boca) put(h.id, [0, 0.6, 0]);
      rol("abdomen").forEach((h, i) => put(h.id, [0, 0.06 * Math.sin(TAU * 1.5 * t - i * 0.4), 0]));
      cuerpo.y = 0.01;
      break;
    }
    default: {
      for (const h of ejes) escala[h.id] = [1 + 0.03 * Math.sin(TAU * 0.3 * t), 1 + 0.03 * Math.sin(TAU * 0.3 * t), 1];
      put("cabeza", [0.1, 0.08 * Math.sin(TAU * 0.2 * t), 0]);
      break;
    }
  }
}

// ── Las 13 larvas, las 13 pupas y las 4 ninfas ────────────────────────────────────────────────────────────────────

const L = (de: string, k: number, f: Fuente): Dato<number> => dato(Math.round(adulto(de).largo.valor * k * 10000) / 10000, f);
const ARRASTRA: [string, Fuente] = ["repta por ondas de la cola a la cabeza", real(`${W("Caterpillar")}: avanzan por ondas de contracción de atrás adelante`)];
const CELDA: [string, Fuente] = ["casi no se mueve: gira despacio en su celda", supuesto("nuestro, de vídeos de cría")];
const NODRIZA = (quien: string): [string, Fuente] => [`come lo que le dan ${quien}: abre las mandíbulas y traga`, real(W("Bee_brood"))];
const GRUB = (color: number, cabeza = 0xe8d8a8): Record<string, number> => ({ torax: color, abdomen: color, cabeza, patas: cabeza, mandibulas: 0xa07a3a });

const LARVAS: readonly LarvaSpec[] = [
  {
    de: "abeja", nombre: "Larva de abeja melífera asiática", tipo: "ápoda", deLado: true,
    largo: L("abeja", 1.1, supuesto("nuestro: estirada, algo más larga que la obrera; enroscada llena el fondo de su celda (domain/abeja.ts)")),
    cuerpo: { cabeza: { l: 0.07, w: 0.17, h: 0.17 }, torax: 0.18, segmentos: 10, ancho: 0.3, alto: 0.3, delante: 0.35, detras: 0.5, curva: 0.21, flexible: 0.15 },
    antena: 0.02, mandibula: { l: 0.04, w: 0.03 },
    paleta: GRUB(0xf6f2e4, 0xf0e4c0),
    movimiento: mov(LARVA_G, 0.3, CELDA, NODRIZA("las nodrizas (jalea y luego miel y polen)")),
    medidas: [
      med("blanca nacarada, sin patas ni ojos, enroscada en C en el fondo de la celda; las nodrizas la alimentan y la tapan con cera a los 5–6 días", real(W("Bee_brood"))),
      med("cabeza pequeña con mandíbulas diminutas; 13 segmentos (3 del tórax y 10 del abdomen)", real(SNODGRASS)),
      med("proporciones", PROP),
    ],
  },
  {
    de: "abejorro", nombre: "Larva de abejorro de Gilgit", tipo: "ápoda", deLado: true,
    largo: L("abejorro", 0.9, supuesto("nuestro, de fotos")),
    cuerpo: { cabeza: { l: 0.07, w: 0.16, h: 0.16 }, torax: 0.18, segmentos: 10, ancho: 0.34, alto: 0.32, delante: 0.35, detras: 0.45, curva: 0.2, flexible: 0.15 },
    antena: 0.02, mandibula: { l: 0.04, w: 0.03 },
    paleta: GRUB(0xf2ead6, 0xe8d8b0),
    movimiento: mov(LARVA_G, 0.3, CELDA, NODRIZA("las obreras (polen y néctar), en sus celdas de cera")),
    medidas: [
      med("crece en grupos dentro de celdas de cera, alimentada por la reina y las obreras; al final hila un capullo", real(W("Bumblebee"))),
      med("blanca, sin patas, enroscada en C", real(W("Larva"))),
      med("proporciones", PROP),
    ],
  },
  {
    de: "avispon", nombre: "Larva de avispón asiático", tipo: "ápoda",
    largo: L("avispon", 0.95, supuesto("nuestro, de fotos")),
    cuerpo: { cabeza: { l: 0.08, w: 0.2, h: 0.2 }, torax: 0.2, segmentos: 10, ancho: 0.32, alto: 0.32, delante: 0.3, detras: 0.5, curva: 0.08, flexible: 0.18 },
    antena: 0.02, mandibula: { l: 0.06, w: 0.035 }, estemas: 0,
    paleta: { ...GRUB(0xf4f0e6, 0xd8b860), mandibulas: 0x5a3a1a },
    movimiento: mov(LARVA_G, 0.4, CELDA, ["mastica las bolas de insectos que le traen las obreras; a cambio les da una gota dulce", real(W("Asian_hornet"))]),
    medidas: [
      med("cabeza boca abajo en su celda de papel; cabeza amarilla con mandíbulas pardas fuertes", real(W("Asian_hornet"))),
      med("blanca, sin patas; al final teje la tapa de seda de su celda", real(W("Hornet"))),
      med("proporciones", PROP),
    ],
  },
  {
    de: "hormiga", nombre: "Larva de hormiga de los bosques", tipo: "ápoda",
    largo: L("hormiga", 0.9, supuesto("nuestro, de fotos")),
    cuerpo: { cabeza: { l: 0.06, w: 0.12, h: 0.12 }, torax: 0.16, segmentos: 10, ancho: 0.34, alto: 0.34, delante: 0.6, detras: 0.4, curva: 0.06, flexible: 0.18 },
    inclina: 1.1, antena: 0.015, mandibula: { l: 0.035, w: 0.025 },
    adornos: [0, 1, 2, 3, 4].map((i) => ({ id: `pelo-${i}`, padre: `abdomen-${i * 2}`, en: [0, 0.17, -0.03] as const, tam: [0.2, 0.012, 0.012] as const, color: "pelos" })),
    paleta: { ...GRUB(0xf2ecd8), pelos: 0xd8c8a0 },
    movimiento: mov(LARVA_G, 0.3, CELDA, ["las obreras le dan de comer boca a boca; dobla el «cuello» para alcanzar", real(W("Ant"))]),
    medidas: [
      med("sin patas, con el «cuello» doblado hacia abajo y pelos ganchudos con los que las obreras las cuelgan en montones", real(W("Ant"))),
      med("las obreras las cuidan, las alimentan y las mudan de cámara", real(W("Ant"))),
      med("proporciones", PROP),
    ],
  },
  {
    de: "mariposa", nombre: "Oruga del Apolo del Himalaya", tipo: "eruciforme",
    largo: dato(0.035, supuesto("nuestro: la oruga del Apolo, de unos 5 cm; la del Apolo del Himalaya, menor")),
    cuerpo: { cabeza: { l: 0.06, w: 0.11, h: 0.11 }, torax: 0.16, segmentos: 10, ancho: 0.14, alto: 0.13, delante: 0.25, detras: 0.25, flexible: 0.3 },
    inclina: 0.5, antena: 0.015, mandibula: { l: 0.025, w: 0.02 }, estemas: 6,
    patas: { l: [0.012, 0.006, 0.014, 0.012, 0.01], g: 0.012 }, falsasPatas: [2, 3, 4, 5, 9], osmeterio: true,
    adornos: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ id: `mancha-${i}`, padre: `abdomen-${i}`, en: [0.05, 0.05, -0.04] as const, tam: [0.025, 0.02, 0.022] as const, color: "manchas", espejo: true })),
    paleta: { torax: 0x1a1a1e, abdomen: 0x1a1a1e, cabeza: 0x0e0e10, patas: 0x0e0e10, manchas: 0xe87a20, falsas: 0x2a2a2e, mandibulas: 0x2a2a2a },
    movimiento: mov(LARVA_G, 0.7, ARRASTRA, ["muerde el borde de la hoja de lado a lado; come Sedum y Rhodiola de las pedreras", supuesto("nuestro: las del Apolo comen crasuláceas")]),
    medidas: [
      med("negra y aterciopelada con manchas naranjas en fila a cada lado", real(W("Parnassius_apollo"))),
      med("el osmeterio, una horquilla naranja tras la cabeza que saca al asustarse, olorosa", real(`${W("Osmeterium")}: lo tienen todas las orugas de los papiliónidos`)),
      med("tres pares de patas en el tórax y falsas patas con ganchitos en los segmentos 3.º–6.º y el anal del abdomen; seis estemas a cada lado", real(W("Caterpillar"))),
      med("proporciones", PROP),
    ],
  },
  {
    de: "drosophila", nombre: "Larva de mosca de la fruta", tipo: "acéfala",
    largo: dato(0.0045, supuesto("nuestro: la del tercer estadio, del orden de 4–5 mm")),
    cuerpo: { cabeza: { l: 0.06, w: 0.1, h: 0.1 }, torax: 0.16, segmentos: 9, ancho: 0.2, alto: 0.18, delante: 0.75, detras: 0.25, flexible: 0.3 },
    espiraculos: true,
    adornos: [{ id: "espiraculo-delante", padre: "protorax", en: [0.06, 0.05, 0.02], tam: [0.02, 0.05, 0.02], color: "espiraculos", espejo: true }],
    paleta: { torax: 0xf2eee2, abdomen: 0xeee8d8, cabeza: 0xf2eee2 },
    movimiento: mov(LARVA_G, 1, ARRASTRA, ["raspa la fruta podrida con los ganchos bucales y sorbe las levaduras", real(W("Drosophila_melanogaster"))]),
    medidas: [
      med("tres estadios de larva en unos 4 días; blanca, sin patas ni cabeza", real(W("Drosophila_melanogaster"))),
      med("espiráculos delante y detrás", real(SNODGRASS)),
      med("proporciones", PROP),
    ],
  },
  {
    de: "mosca", nombre: "Larva de mosca común (cresa)", tipo: "acéfala",
    largo: dato(0.009, real(`${W("Housefly")}: las larvas, blanquecinas, de 3–9 mm, más finas por la boca y sin patas`)),
    cuerpo: { cabeza: { l: 0.06, w: 0.1, h: 0.1 }, torax: 0.16, segmentos: 9, ancho: 0.22, alto: 0.2, delante: 0.8, detras: 0.15, flexible: 0.3 },
    espiraculos: true,
    paleta: { torax: 0xf0ebdc, abdomen: 0xece6d4, cabeza: 0xf0ebdc },
    movimiento: mov(LARVA_G, 1, ARRASTRA, ["raspa estiércol y restos con los ganchos y sorbe lo que se deshace", real(W("Housefly"))]),
    medidas: [
      med("más fina por la boca; la parte de atrás, roma, con dos placas de espiráculos", real(W("Housefly"))),
      med("sin cabeza: los ganchos bucales salen de la punta", real(W("Larva"))),
      med("proporciones", PROP),
    ],
  },
  {
    de: "sirfido", nombre: "Larva de sírfido de bandas", tipo: "acéfala",
    largo: dato(0.011, supuesto("nuestro: del orden de 1 cm")),
    cuerpo: { cabeza: { l: 0.05, w: 0.1, h: 0.08 }, torax: 0.16, segmentos: 9, ancho: 0.24, alto: 0.16, delante: 0.8, detras: 0.3, flexible: 0.35 },
    espiraculos: true,
    adornos: [{ id: "raya", padre: "abdomen-3", en: [0, 0.075, 0], tam: [0.04, 0.012, 0.5], color: "raya" }],
    paleta: { torax: 0xb8c890, abdomen: 0xa8c080, cabeza: 0xb8c890, raya: 0xf4f0e0 },
    movimiento: mov(LARVA_G, 0.8, ["repta como una babosa por las hojas, buscando pulgones con la punta", supuesto("nuestro, de fotos")], ["levanta los pulgones con los ganchos y los sorbe", real(W("Episyrphus_balteatus"))]),
    medidas: [
      med("come pulgones: cientos en su vida de larva", real(W("Episyrphus_balteatus"))),
      med("translúcida, verdosa, con una raya clara en el dorso", supuesto("nuestro, de fotos")),
      med("proporciones", PROP),
    ],
  },
  {
    de: "asilido", nombre: "Larva de mosca ladrona", tipo: "ápoda",
    largo: dato(0.022, supuesto("nuestro: del orden de 2 cm")),
    cuerpo: { cabeza: { l: 0.04, w: 0.08, h: 0.07 }, torax: 0.15, segmentos: 9, ancho: 0.13, alto: 0.12, delante: 0.6, detras: 0.55, flexible: 0.3 },
    mandibula: { l: 0.03, w: 0.015 },
    paleta: { torax: 0xf0e8d4, abdomen: 0xece2cc, cabeza: 0x8a6a3a, mandibulas: 0x4a3018 },
    movimiento: mov(LARVA_G, 0.7, ["repta bajo la tierra o en la madera podrida", real(W("Robber_fly"))], ["caza larvas de escarabajo bajo tierra", real(W("Robber_fly"))]),
    medidas: [
      med("larva alargada, cilíndrica, afinada a los dos lados, en el suelo o la madera; depredadora", real(W("Robber_fly"))),
      med("cabeza pequeña, medio metida en el tórax (hemicéfala)", real(W("Larva"))),
      med("proporciones", PROP),
    ],
  },
  {
    de: "carronero", nombre: "Larva de escarabajo enterrador", tipo: "campodeiforme",
    largo: L("carronero", 0.9, supuesto("nuestro, de fotos")),
    cuerpo: { cabeza: { l: 0.07, w: 0.14, h: 0.1 }, torax: 0.2, segmentos: 9, ancho: 0.24, alto: 0.14, delante: 0.25, detras: 0.5, flexible: 0.22 },
    antena: 0.04, mandibula: { l: 0.05, w: 0.025 }, estemas: 1,
    patas: { l: [0.03, 0.012, 0.035, 0.03, 0.02], g: 0.02 },
    adornos: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ id: `placa-${i}`, padre: `abdomen-${i}`, en: [0, 0.07, -0.04] as const, tam: [0.2, 0.012, 0.06] as const, color: "placas" })),
    paleta: { torax: 0xf0e8d4, abdomen: 0xeee4cc, cabeza: 0x8a5a2a, patas: 0xa87a4a, placas: 0xc8a878, mandibulas: 0x3a2410 },
    movimiento: mov(LARVA_G, 1, ["anda con sus patas cortas por la cripta del cadáver", real(W("Nicrophorus"))], ["los padres le regurgitan carne en la boca; luego come del cadáver", real(W("Nicrophorus"))]),
    medidas: [
      med("crece en un cadáver enterrado, cuidada por los dos padres que le dan de comer boca a boca", real(W("Nicrophorus"))),
      med("blanca con placas pardas en el dorso; patas cortas; cabeza parda con mandíbulas", supuesto("nuestro, de fotos")),
      med("proporciones", PROP),
    ],
  },
  {
    de: "pelotero", nombre: "Larva de escarabajo del estiércol", tipo: "escarabeiforme", deLado: true,
    largo: L("pelotero", 1.3, supuesto("nuestro, de fotos")),
    cuerpo: { cabeza: { l: 0.09, w: 0.18, h: 0.16 }, torax: 0.2, segmentos: 9, ancho: 0.28, alto: 0.28, delante: 0.2, detras: 0.15, curva: 0.24, flexible: 0.15 },
    antena: 0.05, mandibula: { l: 0.05, w: 0.03 },
    patas: { l: [0.03, 0.012, 0.04, 0.035, 0.02], g: 0.022 },
    paleta: { torax: 0xf2ecdc, abdomen: 0xe6dcc6, cabeza: 0xb07a3a, patas: 0xc89a5a, mandibulas: 0x3a2410 },
    movimiento: mov(LARVA_G, 0.5, ["casi no anda: se revuelve en el estiércol con las patas cortas", real(W("Larva"))], ["roe el estiércol con las mandíbulas", real(W("Aphodiinae"))]),
    medidas: [
      med("en C, blanda y blanca, con cabeza parda y tres pares de patas cortas: la «gallina ciega» de los escarabajos", real(W("Larva"))),
      med("vive en el estiércol o en el suelo bajo él", real(W("Aphodiinae"))),
      med("proporciones", PROP),
    ],
  },
  {
    de: "mariquita", nombre: "Larva de mariquita de siete puntos", tipo: "campodeiforme",
    largo: dato(0.01, supuesto("nuestro: del orden de 1 cm al final")),
    cuerpo: { cabeza: { l: 0.07, w: 0.12, h: 0.08 }, torax: 0.24, segmentos: 9, ancho: 0.24, alto: 0.12, delante: 0.3, detras: 0.7, flexible: 0.25 },
    antena: 0.04, mandibula: { l: 0.04, w: 0.02 }, estemas: 3,
    patas: { l: [0.04, 0.015, 0.1, 0.09, 0.03], g: 0.02 },
    adornos: [
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ id: `tuberculo-${i}`, padre: `abdomen-${i}`, en: [0.06, 0.06, -0.03] as const, tam: [0.03, 0.025, 0.025] as const, color: i === 0 || i === 3 ? "manchas" : "tuberculos", espejo: true })),
      { id: "mancha-torax", padre: "mesotorax", en: [0.07, 0.06, 0], tam: [0.04, 0.02, 0.05], color: "manchas", espejo: true },
    ],
    paleta: { torax: 0x2a2a34, abdomen: 0x2a2a34, cabeza: 0x1a1a1e, patas: 0x1a1a1e, manchas: 0xe88a2a, tuberculos: 0x14141a },
    movimiento: mov(LARVA_G, 1.4, ["corre por las hojas con sus patas largas", real(W("Larva"))], ["caza pulgones y los mastica", real(W("Coccinella_septempunctata"))]),
    medidas: [
      med("gris oscura con manchas naranjas y tubérculos espinosos: como un caimán diminuto", real(W("Coccinellidae"))),
      med("patas largas, cabeza prognata: corre y caza (campodeiforme)", real(W("Larva"))),
      med("proporciones", PROP),
    ],
  },
  {
    de: "crisopa", nombre: "Larva de crisopa («león de los pulgones»)", tipo: "campodeiforme",
    largo: dato(0.008, supuesto("nuestro: del orden de 8 mm al final")),
    cuerpo: { cabeza: { l: 0.08, w: 0.13, h: 0.07 }, torax: 0.24, segmentos: 9, ancho: 0.22, alto: 0.12, delante: 0.35, detras: 0.75, flexible: 0.25 },
    antena: 0.08, mandibula: { l: 0.16, w: 0.018, hoz: true }, estemas: 3,
    patas: { l: [0.04, 0.015, 0.11, 0.1, 0.03], g: 0.018 },
    adornos: [0, 1, 2, 3, 4, 5, 6].map((i) => ({ id: `tuberculo-${i}`, padre: `abdomen-${i}`, en: [0.07, 0.03, -0.03] as const, tam: [0.03, 0.02, 0.02] as const, color: "tuberculos", espejo: true })),
    paleta: { torax: 0xb8a070, abdomen: 0xa89068, cabeza: 0xc8b080, patas: 0xc8b080, tuberculos: 0x7a6040, mandibulas: 0x8a6a40 },
    movimiento: mov(LARVA_G, 1.2, ["anda deprisa por las hojas buscando pulgones", real(W("Larva"))], ["clava sus mandíbulas en hoz en el pulgón y lo sorbe por ellas", real(W("Chrysopidae"))]),
    medidas: [
      med("mandíbulas largas en hoz, huecas: chupa a la presa por ellas (el «león de los pulgones»)", real(W("Chrysopidae"))),
      med("patas largas y cuerpo afinado atrás, con tubérculos de pelos", real(W("Chrysopidae"))),
      med("proporciones", PROP),
    ],
  },
];

const BLANCA = (ojos: number): Record<string, number> => ({ torax: 0xf4f0e4, cabeza: 0xf4f0e4, abdomen: 0xf0ece0, patas: 0xf0e8d8, tarsos: 0xf0e8d8, femur: 0xf0e8d8, antenas: 0xf0e8d8, boca: 0xece4d4, mandibulas: 0xe8dcc4, bandas: 0xf0ece0, ocelos: 0xe8dcd0, ojos, vainas: 0xf8f4ea });

const PUPAS: readonly PupaSpec[] = [
  {
    de: "abeja", nombre: "Pupa de abeja melífera asiática", tipo: "exarata", largo: L("abeja", 0.95, supuesto("nuestro: casi el largo de la obrera")),
    paleta: BLANCA(0xe8a0b4),
    medidas: [med("blanca, con los ojos que pasan de blancos a rosas, morados y pardos según la edad (aquí, rosas)", real("Jay 1962, Can. J. Zool. 40: 661–672")), med("en su celda tapada con cera, unos 11 días", real(W("Bee_brood")))],
  },
  {
    de: "abejorro", nombre: "Pupa de abejorro de Gilgit", tipo: "exarata", largo: L("abejorro", 0.95, supuesto("nuestro, de fotos")),
    capullo: { w: 0.8, h: 0.85, l: 1.2 },
    paleta: { ...BLANCA(0xc89aa8), capullo: 0xe8dcb4 },
    medidas: [med("dentro del capullo de seda que hiló la larva; los capullos vacíos se usan luego de tarros de miel", real(W("Bumblebee"))), med("proporciones", PROP)],
  },
  {
    de: "avispon", nombre: "Pupa de avispón asiático", tipo: "exarata", largo: L("avispon", 0.95, supuesto("nuestro, de fotos")),
    paleta: BLANCA(0x6a3a2a),
    medidas: [med("en su celda de papel, bajo la tapa de seda que tejió la larva", real(W("Hornet"))), med("los ojos ya oscuros al final", supuesto("nuestro, como las abejas (Jay 1962)"))],
  },
  {
    de: "hormiga", nombre: "Pupa de hormiga de los bosques", tipo: "exarata", largo: L("hormiga", 0.95, supuesto("nuestro, de fotos")),
    capullo: { w: 0.62, h: 0.72, l: 1.2 },
    paleta: { ...BLANCA(0x3a2a20), capullo: 0xd8c098 },
    medidas: [med("las Formica pupan dentro de un capullo de seda (los «huevos de hormiga» que se ven acarrear)", real(W("Formica"))), med("proporciones", PROP)],
  },
  {
    de: "carronero", nombre: "Pupa de escarabajo enterrador", tipo: "exarata", largo: L("carronero", 0.9, supuesto("nuestro, de fotos")),
    paleta: BLANCA(0x8a7a6a),
    medidas: [med("pupa en una cámara de tierra junto a la cripta", real(W("Nicrophorus"))), med("proporciones", PROP)],
  },
  {
    de: "pelotero", nombre: "Pupa de escarabajo del estiércol", tipo: "exarata", largo: L("pelotero", 0.95, supuesto("nuestro, de fotos")),
    paleta: BLANCA(0x9a8a6a),
    medidas: [med("la mayoría de los escarabajos tienen pupa exarata, blanca, en el suelo", real(W("Pupa"))), med("proporciones", PROP)],
  },
  {
    de: "crisopa", nombre: "Pupa de crisopa en su capullo", tipo: "exarata", largo: L("crisopa", 0.55, supuesto("nuestro: plegada dentro de un capullo redondo de unos 4 mm")),
    capullo: { w: 0.85, h: 0.9, l: 1.15 },
    paleta: { ...BLANCA(0x3a8a5a), torax: 0xc8e0a0, abdomen: 0xc0d898, capullo: 0xfaf8f0 },
    medidas: [med("hila un capullo redondo de seda blanca y pupa dentro (Neuroptera: exarata)", real(`${W("Chrysopidae")}; ${W("Pupa")}`)), med("verde pálida, con los ojos ya oscuros", supuesto("nuestro, de fotos"))],
  },
  {
    de: "mariposa", nombre: "Crisálida del Apolo del Himalaya", tipo: "obtecta", largo: dato(0.02, supuesto("nuestro: del orden de 2 cm")),
    cuerpo: { cabeza: { l: 0.1, w: 0.26, h: 0.24 }, torax: 0.26, segmentos: 9, ancho: 0.36, alto: 0.34, delante: 0.2, detras: 0.8, flexible: 0.25 },
    capullo: { w: 0.62, h: 0.56, l: 1.3 },
    paleta: { torax: 0x5a3a2a, abdomen: 0x6a4630, cabeza: 0x5a3a2a, vainas: 0x4a3024, ojos: 0x3a2418, capullo: 0xd8d0c0 },
    medidas: [med("los Apolo pupan en el suelo, entre piedras y hojas, en un capullo flojo de seda", real(W("Parnassius_apollo"))), med("parda, cubierta de un polvo blanco azulado", supuesto("nuestro, de fotos")), med("proporciones", PROP)],
  },
  {
    de: "mariquita", nombre: "Pupa de mariquita de siete puntos", tipo: "obtecta", largo: dato(0.007, supuesto("nuestro: del orden de 7 mm")),
    cuerpo: { cabeza: { l: 0.12, w: 0.36, h: 0.28 }, torax: 0.3, segmentos: 7, ancho: 0.6, alto: 0.46, delante: 0.25, detras: 0.65, flexible: 0.25 },
    adornos: [
      ...[1, 3, 5].map((i) => ({ id: `mancha-${i}`, padre: `abdomen-${i}`, en: [0.14, 0.18, -0.05] as const, tam: [0.1, 0.03, 0.06] as const, color: "manchas", espejo: true })),
      { id: "piel-larva", padre: "abdomen-6", en: [0, -0.02, -0.08], tam: [0.3, 0.16, 0.12], color: "piel" },
    ],
    paleta: { torax: 0xe8842a, abdomen: 0xe88a2e, cabeza: 0xd87a24, vainas: 0xd8782a, ojos: 0x2a1a10, manchas: 0x1a1a1a, piel: 0x2a2a34 },
    medidas: [med("pegada a la hoja por la punta del abdomen, sobre la última piel de la larva", real(W("Coccinellidae"))), med("naranja con manchas negras; levanta la parte de delante si la tocan", supuesto("nuestro, de fotos")), med("tipo de pupa (obtecta)", supuesto("nuestro: la cubierta deja ver las vainas"))],
  },
  {
    de: "asilido", nombre: "Pupa de mosca ladrona", tipo: "obtecta", largo: dato(0.018, supuesto("nuestro, de fotos")),
    cuerpo: { cabeza: { l: 0.1, w: 0.2, h: 0.2 }, torax: 0.22, segmentos: 8, ancho: 0.26, alto: 0.24, delante: 0.2, detras: 0.6, flexible: 0.25 },
    adornos: [
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ id: `espinas-${i}`, padre: `abdomen-${i}`, en: [0, 0.12, -0.03] as const, tam: [0.2, 0.02, 0.012] as const, color: "espinas" })),
      { id: "cuernos-cabeza", padre: "cabeza", en: [0.04, 0.08, 0.1], tam: [0.025, 0.06, 0.025], color: "espinas", espejo: true },
    ],
    paleta: { torax: 0xb89a6a, abdomen: 0xc0a274, cabeza: 0xa88a5a, vainas: 0xa88a5a, ojos: 0x3a2418, espinas: 0x4a3018 },
    medidas: [med("pupa obtecta de los braquíceros, con coronas de espinas en el abdomen y la cabeza: se abre paso hasta la superficie antes de salir", real(W("Pupa"))), med("proporciones", PROP)],
  },
  {
    de: "drosophila", nombre: "Pupario de mosca de la fruta", tipo: "coartada", largo: dato(0.003, supuesto("nuestro: del orden de 3 mm")),
    cuerpo: { cabeza: { l: 0.06, w: 0.14, h: 0.12 }, torax: 0.16, segmentos: 8, ancho: 0.3, alto: 0.26, delante: 0.55, detras: 0.4, flexible: 0 },
    adornos: [{ id: "cuerno-espiracular", padre: "protorax", en: [0.05, 0.1, 0.03], tam: [0.025, 0.08, 0.025], color: "espiraculos", espejo: true }],
    paleta: { torax: 0xb8864a, abdomen: 0xb07e44, cabeza: 0xa87a40, espiraculos: 0x5a3a1a },
    medidas: [med("el pupario: la piel de la última larva, endurecida y parda; los cuernos de los espiráculos de delante", real(W("Drosophila_melanogaster"))), med("proporciones", PROP)],
  },
  {
    de: "mosca", nombre: "Pupario de mosca común", tipo: "coartada", largo: dato(0.0065, supuesto("nuestro: del orden de 6–8 mm")),
    cuerpo: { cabeza: { l: 0.05, w: 0.24, h: 0.24 }, torax: 0.16, segmentos: 8, ancho: 0.38, alto: 0.38, delante: 0.45, detras: 0.3, flexible: 0 },
    paleta: { torax: 0x7a2e1a, abdomen: 0x7a3220, cabeza: 0x6a2a18 },
    medidas: [med("cilíndrico, redondeado en las puntas; pasa de amarillo a rojo, pardo y negro al envejecer", real(W("Housefly"))), med("proporciones", PROP)],
  },
  {
    de: "sirfido", nombre: "Pupario de sírfido de bandas", tipo: "coartada", largo: dato(0.008, supuesto("nuestro, de fotos")),
    cuerpo: { cabeza: { l: 0.06, w: 0.3, h: 0.26 }, torax: 0.22, segmentos: 8, ancho: 0.44, alto: 0.38, delante: 0.1, detras: 0.85, flexible: 0 },
    paleta: { torax: 0xa8986a, abdomen: 0xb0a070, cabeza: 0xa08e60 },
    medidas: [med("en forma de gota, pegado a una hoja o un tallo", supuesto("nuestro, de fotos")), med("proporciones", PROP)],
  },
];

const NINFA_ANDA = (como: string): [string, Fuente] => [como, real(W("Hemimetabolism"))];
const NINFAS: readonly NinfaSpec[] = [
  {
    de: "saltamontes", nombre: "Ninfa de langosta migratoria (saltona)", largo: L("saltamontes", 0.75, supuesto("nuestro: la del quinto estadio, algo menor que el adulto")),
    cambios: {
      cabeza: { l: 0.18, w: 0.17, h: 0.2 }, abdomen: { l: 0.54, w: 0.15, h: 0.16, segmentos: 10, afinado: 0.3 },
      paleta: { torax: 0xe8902a, cabeza: 0xe8902a, abdomen: 0x2a2420, patas: 0xd8a040, femur: 0xe8902a, ojos: 0x2a1a10, rayas: 0x1a1a1a },
      adornos: [
        { id: "raya-pronoto", padre: "protorax", en: [0.05, 0.08, 0.02], tam: [0.025, 0.04, 0.07], color: "rayas", espejo: true },
        { id: "raya-cabeza", padre: "cabeza", en: [0.07, 0.03, 0.09], tam: [0.02, 0.1, 0.04], color: "rayas", espejo: true },
      ],
    },
    esbozos: [0.12, 0.05],
    movimiento: { ...mov(LARVA_G, 2, NINFA_ANDA("anda y salta con las traseras, sin alas; las saltonas gregarias marchan en bandas"), ["come gramíneas", real(W("Migratory_locust"))]) },
    medidas: [
      med("cinco estadios de ninfa sin alas, con esbozos que crecen en cada muda", real(W("Migratory_locust"))),
      med("las gregarias, naranjas y negras; las solitarias, verdes", real(W("Locust"))),
      med("cabeza mayor y abdomen más corto que el adulto", PROP),
    ],
  },
  {
    de: "cucaracha", nombre: "Ninfa de cucaracha americana", largo: L("cucaracha", 0.7, supuesto("nuestro: de las últimas mudas")),
    cambios: {
      abdomen: { l: 0.56, w: 0.42, h: 0.12, segmentos: 8, afinado: 0.45 },
      paleta: { torax: 0x8a4a22, cabeza: 0x6a3418, abdomen: 0x8a4a22, patas: 0x9a5a2a, ojos: 0x1a1a1a, pronoto: 0xa86a3a },
    },
    esbozos: [0.1, 0.12],
    movimiento: mov(LARVA_G, 2, NINFA_ANDA("corre como el adulto, sin alas"), ["busca restos con las antenas y los mastica", real(W("American_cockroach"))]),
    medidas: [
      med("sale de la ooteca ya con forma de cucaracha, pálida, y oscurece; muda muchas veces", real(W("American_cockroach"))),
      med("sin alas: las de las últimas mudas tienen esbozos en el mesotórax y el metatórax", real(W("Hemimetabolism"))),
      med("proporciones", PROP),
    ],
  },
  {
    de: "mantis", nombre: "Ninfa de mantis religiosa", largo: L("mantis", 0.6, supuesto("nuestro: de media edad")),
    cambios: { abdomen: { l: 0.4, w: 0.12, h: 0.1, segmentos: 6, afinado: 0.35, curva: -0.22 } },
    esbozos: [0.08, 0.04],
    movimiento: mov(LARVA_G, 1, NINFA_ANDA("acecha y anda despacio como el adulto, con el abdomen curvado hacia arriba"), ["caza moscas pequeñas con las patas raptoras", real(W("European_mantis"))]),
    medidas: [
      med("las ninfas levantan el abdomen curvado hacia arriba", supuesto("nuestro, de fotos de ninfas de mantis")),
      med("patas raptoras ya formadas: caza desde la primera muda", real(W("European_mantis"))),
      med("proporciones", PROP),
    ],
  },
  {
    de: "libelula", nombre: "Ninfa de libélula migradora (náyade)", largo: dato(0.025, supuesto("la ninfa final, del orden de 25 mm: como en larvas-lago.ts")),
    cambios: {
      cabeza: { l: 0.13, w: 0.3, h: 0.14 }, cabezaInclina: 0.1,
      protorax: { l: 0.06, w: 0.2, h: 0.14 }, mesotorax: { l: 0.12, w: 0.3, h: 0.18 }, metatorax: { l: 0.1, w: 0.32, h: 0.18 },
      abdomen: { l: 0.59, w: 0.38, h: 0.16, segmentos: 10, afinado: 0.75 },
      ojos: { tam: 0.9 }, ocelos: false, antena: { tipo: "setacea", largo: 0.1, artejos: 7 }, boca: "masticadora",
      patas: [[0.04, 0.02, 0.2, 0.2, 0.1], [0.04, 0.02, 0.24, 0.24, 0.1], [0.04, 0.02, 0.3, 0.3, 0.12]], grosorPata: 0.024,
      paleta: { torax: 0x6a6a3a, cabeza: 0x6a6a3a, abdomen: 0x7a7444, patas: 0x5a5a32, ojos: 0x4a3a2a },
      adornos: [0, 1, 2].map((i) => ({ id: `piramide-${i}`, padre: "abdomen-9", en: [(i - 1) * 0.04, 0, -0.07] as const, tam: [0.02, 0.02, 0.07] as const, color: "patas" })),
    },
    esbozos: [0.22, 0.07], mascara: [0.1, 0.11],
    movimiento: mov(["andar", "nadar", "comer", "alerta", "calma"], 1, ["anda por el fondo; huye a chorro, expulsando el agua del recto", real(W("Dragonfly"))], ["dispara la máscara (el labio articulado) y atrapa larvas, renacuajos y alevines", real(W("Dragonfly"))]),
    medidas: [
      med("vive en el agua: la máscara plegada bajo la cabeza que se dispara para cazar", real(W("Dragonfly"))),
      med("respira por branquias en el recto y nada a chorro; muda unas 6–15 veces", real(W("Dragonfly"))),
      med("la ninfa de Pantala crece en 38–65 días en charcas temporales", real(W("Pantala_flavescens"))),
      med("pirámide anal de tres puntas; abdomen ancho y corto; patas largas", supuesto("nuestro, de fotos de ninfas de libelúlidos")),
    ],
  },
];

export const FASES_INSECTO: readonly Morfologia[] = [...LARVAS.map(larva), ...PUPAS.map(pupa), ...NINFAS.map(ninfa)];

/** La morfología de una fase: `faseDe("abeja", "larva")` → `larva-abeja`. */
export function faseDe(de: string, etapa: Fase["etapa"]): Morfologia | undefined {
  return FASES_INSECTO.find((m) => m.fase?.de === de && m.fase.etapa === etapa);
}

/** El ciclo de cada insecto de la nave: las fases que tiene, en orden (el huevo y el adulto, aparte). */
export function cicloDe(de: string): readonly Morfologia[] {
  return (["larva", "pupa", "ninfa"] as const).map((e) => faseDe(de, e)).filter((m): m is Morfologia => !!m);
}
