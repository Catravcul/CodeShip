import type { Pose } from "./gestos";
import { BRAZOS, DEDOS, apoyo, bloquesMundo, centroDeMasa, euler, hueso, marcos, suelo, type BloqueMundo, type R3 } from "./insecto-humano";
import { real, supuesto, type Fuente, type GestoId, type Hueso, type Morfologia, type V3 } from "./tipos";

/**
 * LAS TAREAS DE LOS INSECTO-HUMANOS (docs/design/morfologia.md, «Insecto-humanos»), empezando por las clases de yoga:
 * el upa-yoga de cuello y hombros que ya hace el juego (`sanctuary-one/data/animaciones.ts`, de `UpaYoga.cs` de Cold
 * Sanctuary) y cuatro asanas (Tadasana, Vrksasana, Virabhadrasana I y Balasana); y las básicas de tarea: andar
 * erguido, coger algo del suelo y enseñar señalando. Como los gestos (`gestos.ts`), son funciones puras del tiempo que
 * devuelven una `Pose` con los mismos huesos y rangos; además cada pose se apoya en el suelo y, si se sostiene sobre
 * los pies, se equilibra (el centro de masa sobre la planta) moviendo las caderas y los tobillos.
 *
 * El yoga va por respiraciones, como en Cold Sanctuary (`docs/sistemas/yoga-asanas-spec.md`): Ujjayi, 8 s de
 * inhalación y 8 de exhalación; las asanas se toman en 3 s, se sostienen una respiración entera y se deshacen. Al
 * respirar, el abdomen se hincha y se vacía (los insectos ventilan bombeando el abdomen).
 */

export type TareaId =
  | "cuello-flexion" | "cuello-giro" | "cuello-lado" | "cuello-rueda" | "hombros-rueda"
  | "tadasana" | "vrksasana" | "virabhadrasana-1" | "balasana"
  | "andar-erguido" | "coger" | "senalar";

export interface Tarea {
  readonly id: TareaId;
  readonly nombre: string;
  /** Para un botón. */
  readonly corto: string;
  readonly categoria: "yoga" | "tarea";
  readonly hace: string;
  readonly fuente: Fuente;
  /** Sobre qué se sostiene: los dos pies, uno (el otro arriba) o lo que toque el suelo. */
  readonly apoyo: "dos" | "izq" | "der" | "suelo";
}

const IYENGAR = "Iyengar, B. K. S. (1966) «Light on Yoga»";
const CS = "Cold Sanctuary, docs/sistemas/yoga-asanas-spec.md y UpaYoga.cs";
const T = (id: TareaId, nombre: string, corto: string, categoria: Tarea["categoria"], ap: Tarea["apoyo"], hace: string, fuente: Fuente): Tarea => ({ id, nombre, corto, categoria, apoyo: ap, hace, fuente });

export const TAREAS: readonly Tarea[] = [
  T("cuello-flexion", "Cuello: barbilla al pecho y atrás", "Barbilla", "yoga", "dos", "Exhala con la barbilla al pecho (45°), inhala con la cabeza atrás (35°)", supuesto(`${CS}; animaciones.ts del juego`)),
  T("cuello-giro", "Cuello: la cara a un lado y al otro", "Giro", "yoga", "dos", "Gira la cara 70° a la derecha, al frente y a la izquierda", supuesto(`${CS}; animaciones.ts del juego`)),
  T("cuello-lado", "Cuello: la oreja al hombro", "Oreja", "yoga", "dos", "Inclina la cabeza 40° al hombro derecho, arriba, y al izquierdo; las antenas siguen", supuesto(`${CS}; animaciones.ts del juego`)),
  T("cuello-rueda", "Cuello: círculos", "Círculos", "yoga", "dos", "La cabeza rueda despacio desde la barbilla al pecho", supuesto(`${CS}; animaciones.ts del juego`)),
  T("hombros-rueda", "Hombros: arriba, atrás, abajo, delante", "Hombros", "yoga", "dos", "Los cuatro hombros suben y van atrás al inhalar; bajan y van delante al exhalar", supuesto(`${CS}; animaciones.ts del juego`)),
  T("tadasana", "Tadasana (la montaña)", "Tadasana", "yoga", "dos", "De pie, los pies juntos y el peso en medio de ellos, los cuatro brazos a los lados; respira", real(`${IYENGAR}: Tadasana o Samasthiti`)),
  T("vrksasana", "Vrksasana (el árbol)", "Árbol", "yoga", "izq", "Sobre la pierna izquierda, la planta derecha en el muslo izquierdo y la rodilla afuera; los brazos de arriba sobre la cabeza con las palmas juntas, los de abajo en oración ante el pecho", real(`${IYENGAR}: Vrksasana`)),
  T("virabhadrasana-1", "Virabhadrasana I (el guerrero)", "Guerrero", "yoga", "dos", "La pierna derecha adelante con la rodilla doblada, la izquierda estirada atrás; los brazos de arriba sobre la cabeza, los de abajo abiertos; la mirada arriba", real(`${IYENGAR}: Virabhadrasana I; Cold Sanctuary, docs/sistemas/setup-body-system.md`)),
  T("balasana", "Balasana (el niño)", "Niño", "yoga", "suelo", "De rodillas, sentado sobre los talones, el tronco sobre los muslos y la frente en el suelo; los brazos de arriba estirados delante, los de abajo junto al cuerpo", real("Yoga Journal, «Child's Pose (Balasana)»; Cold Sanctuary, Yoga Namaskar (YogaNamaskar.cs): Balasana al final")),
  T("andar-erguido", "Andar erguido", "Andar", "tarea", "suelo", "Marcha bípeda: las piernas alternas y los cuatro brazos a contratiempo, el tronco gira un poco", supuesto("nuestro, como la marcha humana (≈ 105 pasos/min)")),
  T("coger", "Coger del suelo", "Coger", "tarea", "dos", "Se agacha doblando caderas y rodillas, las manos de abajo cierran los dedos sobre el objeto y lo suben; las de arriba equilibran", supuesto("nuestro")),
  T("senalar", "Enseñar señalando", "Señalar", "tarea", "dos", "Señala con el índice derecho de arriba, mira a la pizarra y a la clase; las manos de abajo explican con las palmas abiertas y las mandíbulas hablan", supuesto("nuestro")),
];

export const TAREA = (id: TareaId): Tarea => TAREAS.find((x) => x.id === id)!;

/** Los gestos de la librería en el insecto-humano. */
export const TAREA_DE_GESTO: Readonly<Record<GestoId, TareaId>> = { andar: "andar-erguido", volar: "andar-erguido", nadar: "andar-erguido", comer: "coger", alerta: "senalar", calma: "tadasana" };

const TAU = Math.PI * 2;
/** Lo que se aparta del suelo lo que no es pie (L). */
const HOLGURA = 0.03;
/** Una fase de la respiración Ujjayi (s): inhala 8, exhala 8. */
export const RESPIRA = 8;
/** Una asana: se toma en 3 s, se sostiene una respiración (16 s) y se deshace en 3. */
export const ASANA = { entra: 3, sostiene: 2 * RESPIRA, sale: 3 };
const CICLO_ASANA = ASANA.entra + ASANA.sostiene + ASANA.sale;

const suave = (u: number): number => {
  const x = Math.max(0, Math.min(1, u));
  return x * x * (3 - 2 * x);
};
/** Cuánto de la asana hay en el instante t (0 de pie, 1 en la postura). */
export function enAsana(t: number): number {
  const u = ((t % CICLO_ASANA) + CICLO_ASANA) % CICLO_ASANA;
  if (u < ASANA.entra) return suave(u / ASANA.entra);
  if (u < ASANA.entra + ASANA.sostiene) return 1;
  return 1 - suave((u - ASANA.entra - ASANA.sostiene) / ASANA.sale);
}

type G = Record<string, [number, number, number]>;

export function poseTarea(m: Morfologia, id: TareaId, t: number): Pose {
  const tarea = TAREA(id);
  const by = new Map(m.esqueleto.map((h) => [h.id, h]));
  const meta: G = {};
  const fijo: G = {};
  const escala: Record<string, V3> = {};
  /** Suma un giro dado para el lado derecho (el izquierdo se refleja). `a` elige si es de la postura o de siempre. */
  const pon = (a: G, id: string, d: V3): void => {
    const h = by.get(id);
    if (!h) return;
    const s = h.lado < 0 ? -1 : 1;
    const c = a[id] ?? [0, 0, 0];
    a[id] = [c[0] + d[0], c[1] + s * d[1], c[2] + s * d[2]];
  };
  const put = (id: string, d: V3): void => pon(meta, id, d);
  const siempre = (id: string, d: V3): void => pon(fijo, id, d);
  const lados = [-1, 1] as const;
  const dedos = (par: number, s: -1 | 1, c: number, indice = c, pulgar = c * 0.6): void => {
    for (let k = 0; k < DEDOS; k++) {
      const cc = k === DEDOS - 1 ? indice : c;
      put(hueso.dedo(par, s, k), [cc, 0, 0]);
      put(hueso.dedo(par, s, k, 2), [cc, 0, 0]);
    }
    put(hueso.pulgar(par, s), [pulgar, 0, -Math.abs(pulgar) * 0.5]);
    put(hueso.pulgar(par, s, 2), [pulgar, 0, 0]);
  };
  const antenas = (x: number, y: number): void => {
    siempre("antena-izq", [x, y, 0]);
    siempre("antena-der", [x, y, 0]);
  };
  // La respiración: el abdomen se hincha al inhalar; el pecho sube un poco.
  const respira = (k = 1): void => {
    const r = Math.sin((TAU * t) / (2 * RESPIRA));
    for (const h of m.esqueleto) if (h.rol === "abdomen") escala[h.id] = [1 + 0.05 * k * r, 1 + 0.05 * k * r, 1];
    siempre("protorax", [-0.04 * k * r, 0, 0]);
  };
  let w = 1;
  /** Ajustes después de componer: igualar la altura de los pies moviendo una cadera. */
  let iguala: { cadera: string; min: number; max: number } | null = null;
  /** Y el giro de los hombros de arriba que lleva las manos al suelo (Balasana). */
  let alcanza: { min: number; max: number } | null = null;

  switch (id) {
    // ── Upa-yoga de cuello y hombros (UpaYoga.cs; animaciones.ts): 45° abajo, 35° atrás, 70° a los lados, 40° de lado. ──
    case "cuello-flexion": {
      const u = (1 - Math.cos((TAU * t) / (2 * RESPIRA))) / 2;
      put("cabeza", [-0.1 + (-0.6 + 1.38 * u), 0, 0]);
      antenas(0.1 * u, 0);
      respira();
      break;
    }
    case "cuello-giro":
      put("cabeza", [-0.1, 1.22 * Math.sin((TAU * t) / (2 * RESPIRA)), 0]);
      respira();
      break;
    case "cuello-lado": {
      const a = 0.7 * Math.sin((TAU * t) / (2 * RESPIRA));
      put("cabeza", [-0.1, 0, a]);
      antenas(0, 0.15 * a);
      respira();
      break;
    }
    case "cuello-rueda": {
      const ph = (TAU * t) / (2 * RESPIRA);
      put("cabeza", [-0.1 + 0.5 * Math.cos(ph), 0, 0.6 * Math.sin(ph)]);
      respira();
      break;
    }
    case "hombros-rueda": {
      const ph = (TAU * t) / (2 * RESPIRA);
      for (const s of lados)
        for (const par of BRAZOS) {
          const d = par === 0 ? 0 : 0.6;
          put(hueso.hombro(par, s), [0.25 * Math.sin(ph - d), 0, -0.12 * (1 + Math.cos(ph - d))]);
        }
      put("cabeza", [-0.1, 0, 0]);
      respira();
      break;
    }
    // ── Asanas (Iyengar 1966). ──
    case "tadasana":
      put("cabeza", [-0.1, 0, 0]);
      for (const s of lados) for (const par of BRAZOS) put(hueso.hombro(par, s), [0, 0, -0.08]);
      antenas(-0.1, 0);
      respira();
      w = enAsana(t);
      break;
    case "vrksasana": {
      // La pierna derecha: abierta a un lado (z), girada afuera (y) y la planta al muslo izquierdo (rodilla doblada).
      // (Buscado con la cinemática: el tobillo junto al muslo izquierdo, a media altura, y la rodilla afuera.)
      put(hueso.cadera(1), [-1.6, 1.3, 1.2]);
      put(hueso.rodilla(1), [1.9, 0, 0]);
      put(hueso.pie(1), [-0.8, 0, 0]);
      // Arriba: los brazos de arriba sobre la cabeza, palmas juntas; los de abajo en oración ante el pecho.
      for (const s of lados) {
        put(hueso.hombro(0, s), [0, -1.25, 2.6]);
        put(hueso.codo(0, s), [0.2, 0, 0]);
        put(hueso.hombro(1, s), [-1.0, -0.6, -0.2]);
        put(hueso.codo(1, s), [-2.1, 0, 0]);
        put(hueso.mano(1, s), [0.3, 0, 0]);
        dedos(0, s, 0.1);
        dedos(1, s, 0.1);
      }
      put("cabeza", [-0.1, 0, 0]);
      antenas(-0.3, 0);
      respira();
      w = enAsana(t);
      break;
    }
    case "virabhadrasana-1": {
      // Delante: el muslo casi horizontal y la tibia vertical; detrás, la pierna estirada (su cadera la ajusta `iguala`).
      put(hueso.cadera(1), [-1.0, 0, 0]);
      put(hueso.rodilla(1), [1.0, 0, 0]);
      // El abdomen y las alas, echados atrás para no tocar el suelo al bajar la cadera.
      for (const h of m.esqueleto) if (h.rol === "abdomen") put(h.id, [h.indice ? 0.15 : 0.5, 0, 0]);
      for (const h of m.esqueleto) if (h.rol === "ala-anterior" || h.rol === "ala-posterior") put(h.id, [0.8, 0, 0]);
      put(hueso.pie(1), [0, 0, 0]);
      put(hueso.cadera(-1), [0.6, 0, 0]);
      put(hueso.rodilla(-1), [-0.1, 0, 0]);
      put("mesotorax", [-0.08, 0, 0]);
      put("protorax", [-0.15, 0, 0]);
      put("cabeza", [-0.45, 0, 0]);
      for (const s of lados) {
        put(hueso.hombro(0, s), [-3.0, -0.4, -0.05]);
        put(hueso.codo(0, s), [0.25, 0, 0]);
        put(hueso.hombro(1, s), [0, 0, 1.5]);
        put(hueso.codo(1, s), [0.25, 0, 0]);
        dedos(0, s, 0.1);
        dedos(1, s, 0.15);
      }
      antenas(-0.35, 0);
      respira();
      w = enAsana(t);
      iguala = { cadera: hueso.cadera(-1), min: 0, max: 1.0 };
      break;
    }
    case "balasana": {
      // El tronco tumbado hacia delante sobre los muslos, la frente en el suelo, de rodillas sobre los talones.
      put("mesotorax", [2.15, 0, 0]);
      put("cabeza", [0.6, 0, 0]);
      for (const s of lados) {
        put(hueso.cadera(s), [-3.0, 0, 0]);
        put(hueso.rodilla(s), [2.22, 0, 0]);
        put(hueso.pie(s), [1.55, 0, 0]);
        put(hueso.hombro(0, s), [-3.15, 0, 0.15]);
        put(hueso.codo(0, s), [0.25, 0, 0]);
        put(hueso.mano(0, s), [-0.4, 0, 0]);
        put(hueso.hombro(1, s), [-0.7, 0, 0.3]);
        put(hueso.codo(1, s), [0.2, 0, 0]);
        dedos(0, s, 0.2);
        dedos(1, s, -0.3);
      }
      for (const h of m.esqueleto) if (h.rol === "abdomen") put(h.id, [h.indice ? -0.05 : -0.5, 0, 0]);
      for (const h of m.esqueleto) if (h.rol === "ala-anterior" || h.rol === "ala-posterior") put(h.id, [-0.3, 0, 0]);
      antenas(0.4, 0);
      respira(1.4);
      w = enAsana(t);
      alcanza = { min: -3.6, max: -1.8 };
      break;
    }
    // ── Las básicas de tarea. ──
    case "andar-erguido": {
      const phi = TAU * (m.movimiento.pasoHz?.valor ?? 0.9) * t;
      for (const s of lados) {
        const ph = phi + (s < 0 ? Math.PI : 0);
        const hip = -0.42 * Math.sin(ph);
        const knee = 0.12 + 0.95 * Math.max(0, Math.cos(ph)) ** 1.5;
        put(hueso.cadera(s), [hip, 0, 0]);
        put(hueso.rodilla(s), [knee, 0, 0]);
        put(hueso.pie(s), [-(hip + knee) * 0.8 + 0.1 * Math.max(0, -Math.cos(ph)), 0, 0]);
        // Los brazos a contratiempo de su pierna; los de abajo, más cortos.
        put(hueso.hombro(0, s), [0.38 * Math.sin(ph), 0, 0]);
        put(hueso.codo(0, s), [-0.35 - 0.2 * Math.max(0, -Math.sin(ph)), 0, 0]);
        put(hueso.hombro(1, s), [0.25 * Math.sin(ph), 0, 0]);
        put(hueso.codo(1, s), [-0.5, 0, 0]);
        dedos(0, s, -0.25);
        dedos(1, s, -0.35);
      }
      put("mesotorax", [0.05, 0.1 * Math.sin(phi), 0]);
      put("cabeza", [-0.1, -0.08 * Math.sin(phi), 0]);
      antenas(-0.1, 0.12 * Math.sin(TAU * 0.9 * t));
      for (const h of m.esqueleto) if (h.rol === "abdomen") put(h.id, [0.04 * Math.sin(2 * phi - (h.indice ?? 0) * 0.5), 0, 0]);
      break;
    }
    case "coger": {
      // 5 s: se agacha (0–1,5), cierra la mano (2), sube con el objeto (2,5–4), lo sostiene y lo suelta (4,8).
      const u = ((t % 5) + 5) % 5;
      const k = u < 1.5 ? suave(u / 1.5) : u < 2.5 ? 1 : u < 4 ? 1 - suave((u - 2.5) / 1.5) : 0;
      const cierra = u > 2 && u < 4.8;
      const inclina = 0.85 * k;
      put("mesotorax", [inclina, 0, 0]);
      put("cabeza", [0.35 * k, 0, 0]);
      for (const s of lados) {
        const hip = -inclina - 0.6 * k;
        const knee = 1.15 * k;
        put(hueso.cadera(s), [hip, 0, 0]);
        put(hueso.rodilla(s), [knee, 0, 0]);
        put(hueso.pie(s), [-(inclina + hip + knee), 0, 0]);
        put(hueso.hombro(1, s), [-0.25 - 0.75 * k, -0.3, -0.05]);
        put(hueso.codo(1, s), [-0.15 - (cierra ? 0.5 * (1 - k) : 0), 0, 0]);
        dedos(1, s, cierra ? -1.35 : 0.15, cierra ? -1.35 : 0.15, cierra ? -0.9 : 0.2);
        put(hueso.hombro(0, s), [0, 0, 0.45 * k]);
        put(hueso.codo(0, s), [-0.5, 0, 0]);
      }
      antenas(0.2 * k, 0);
      break;
    }
    case "senalar": {
      const habla = Math.sin(TAU * 3 * t);
      // El brazo de arriba derecho señala la pizarra con el índice; recorre lo escrito despacio.
      put(hueso.hombro(0, 1), [-1.75 + 0.15 * Math.sin(TAU * 0.2 * t), 0, 0.25 + 0.25 * Math.sin(TAU * 0.1 * t)]);
      put(hueso.codo(0, 1), [0.25, 0, 0]);
      dedos(0, 1, -1.5, 0.05, -0.8);
      // El de arriba izquierdo, en la cadera.
      put(hueso.hombro(0, -1), [0.25, 0, 0.55]);
      put(hueso.codo(0, -1), [-1.7, 0, 0]);
      dedos(0, -1, -0.4);
      // Los de abajo explican con las palmas abiertas, alternando.
      for (const s of lados) {
        const ph = TAU * 0.6 * t + (s < 0 ? Math.PI : 0);
        put(hueso.hombro(1, s), [-0.45 - 0.25 * Math.sin(ph), -0.2, 0.3]);
        put(hueso.codo(1, s), [-1.3 - 0.2 * Math.cos(ph), 0, 0]);
        put(hueso.mano(1, s), [-0.4, 0, 0.2 * Math.sin(ph)]);
        dedos(1, s, 0.15);
      }
      // Mira a la pizarra y a la clase; las mandíbulas (o la probóscide) hablan.
      put("cabeza", [-0.1, 0.1 + 0.35 * Math.sin(TAU * 0.12 * t), 0]);
      for (const h of m.esqueleto) if (h.rol === "mandibula-insecto") siempre(h.id, [0, 0.2 + 0.15 * habla, 0]);
      siempre("proboscide", [0.1 * habla, 0, 0]);
      for (const h of m.esqueleto) if (h.rol === "palpo") siempre(h.id, [0.15 * habla, 0, 0]);
      antenas(-0.3, 0.15 * Math.sin(TAU * 0.5 * t));
      break;
    }
  }

  // La postura según cuánto se ha tomado, más lo de siempre; dentro de los rangos.
  const giro: G = {};
  for (const [k, d] of Object.entries(meta)) giro[k] = [d[0] * w, d[1] * w, d[2] * w];
  for (const [k, d] of Object.entries(fijo)) {
    const c = giro[k] ?? [0, 0, 0];
    giro[k] = [c[0] + d[0], c[1] + d[1], c[2] + d[2]];
  }
  recorta(giro, by);

  const mide = (): BloqueMundo[] => bloquesMundo(m.esqueleto, marcos(m.esqueleto, giro), escala);
  const planta = (bs: readonly BloqueMundo[], s: -1 | 1): BloqueMundo => bs.find((b) => b.id === hueso.pie(s))!;
  const planta1 = planta;
  const bajoPie = (b: BloqueMundo): number => Math.min(...b.esquinas.map((e) => e[1]));
  const largo = ["coxa", "trocanter", "femur", "tibia"].reduce((a, r) => a + (by.get(`pata-2-der-${r}`)?.tam[1] ?? 0), 0);
  const mueve = (id: string, d: V3): void => {
    const c = giro[id] ?? [0, 0, 0];
    giro[id] = [c[0] + d[0], c[1] + d[1], c[2] + d[2]];
    recortaUno(giro, id, by.get(id));
  };

  // Los dos pies a la misma altura: la cadera de atrás se abre lo justo (bisección), con el pie plano.
  if (iguala && w > 0) {
    const { cadera, min, max } = iguala;
    const pie = cadera.replace(/coxa$/, "tarso");
    const base = giro[cadera]?.[0] ?? 0;
    const prueba = (v: number): number => {
      giro[cadera] = [v, giro[cadera]?.[1] ?? 0, giro[cadera]?.[2] ?? 0];
      giro[pie] = [-v, giro[pie]?.[1] ?? 0, giro[pie]?.[2] ?? 0];
      const bs = mide();
      return bajoPie(planta(bs, -1)) - bajoPie(planta(bs, 1));
    };
    // Más abierta, el pie de atrás sube.
    let lo = Math.min(base, min * w), hi = Math.max(min * w, max * w);
    if (prueba(lo) < 0 && prueba(hi) > 0)
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        if (prueba(mid) < 0) lo = mid;
        else hi = mid;
      }
    prueba((lo + hi) / 2);
  }

  // El equilibrio sobre los pies: las caderas llevan los pies bajo el centro de masa; los tobillos dejan el pie plano.
  const sobre = tarea.apoyo === "suelo" ? [] : tarea.apoyo === "dos" ? lados : ([tarea.apoyo === "izq" ? -1 : 1] as const);
  if (sobre.length && !iguala && largo > 0)
    for (let i = 0; i < 8; i++) {
      const bs = mide();
      const cm = centroDeMasa(bs);
      const pies = sobre.map((s) => planta(bs, s));
      const pz = pies.reduce((a, b) => a + b.centro[2], 0) / pies.length;
      const px = pies.reduce((a, b) => a + b.centro[0], 0) / pies.length;
      const dx = Math.asin(Math.max(-0.4, Math.min(0.4, (pz - cm[2]) / largo))) * 0.8;
      const dz = tarea.apoyo === "dos" ? 0 : -Math.asin(Math.max(-0.4, Math.min(0.4, (px - cm[0]) / largo))) * 0.8;
      if (Math.abs(dx) < 1e-4 && Math.abs(dz) < 1e-4) break;
      for (const s of sobre) mueve(hueso.cadera(s), [dx, 0, dz]);
      piesPlanos(m, giro, by, sobre, w);
    }
  else piesPlanos(m, giro, by, sobre, w);

  // De pie, solo los pies tocan el suelo: el abdomen y las alas se echan atrás si bajan hasta él.
  if (sobre.length)
    for (let i = 0; i < 10; i++) {
      const bs = mide();
      const bajo = (re: RegExp): number => Math.min(Infinity, ...bs.filter((b) => re.test(b.id)).flatMap((b) => b.esquinas.map((e) => e[1])));
      const planta = Math.min(...sobre.map((s) => bajoPie(planta1(bs, s))));
      const cola = bajo(/^(abdomen-|cerco|aguijon)/) < planta + HOLGURA;
      const alas = bajo(/^(ala-|elitro)/) < planta + HOLGURA;
      if (!cola && !alas) break;
      for (const h of m.esqueleto) {
        if (cola && h.rol === "abdomen") mueve(h.id, [h.indice ? 0.04 : 0.1, 0, 0]);
        if (alas && (h.rol === "ala-anterior" || h.rol === "ala-posterior" || h.rol === "elitro")) mueve(h.id, [0.15, 0, 0]);
      }
    }

  // Balasana: los brazos de arriba bajan o suben lo justo para que las manos lleguen al suelo con las rodillas.
  if (alcanza && w > 0) {
    const bajo = (bs: readonly BloqueMundo[], re: RegExp): number => Math.min(...bs.filter((b) => re.test(b.id)).flatMap((b) => b.esquinas.map((e) => e[1])));
    const prueba = (x: number): number => {
      for (const s of lados) {
        const id = hueso.hombro(0, s);
        giro[id] = [x, giro[id]?.[1] ?? 0, giro[id]?.[2] ?? 0];
        recortaUno(giro, id, by.get(id));
      }
      const bs = mide();
      return bajo(bs, /^pata-0-/) - bajo(bs, /^pata-2-.*-(tibia|tarso|unas)$/);
    };
    let [lo, hi] = [alcanza.min, alcanza.max];
    const x0 = giro[hueso.hombro(0, 1)]?.[0] ?? 0;
    if (prueba(lo) <= 0) hi = lo;
    else if (prueba(hi) >= 0) lo = hi;
    else
      for (let i = 0; i < 20; i++) {
        const mid = (lo + hi) / 2;
        if (prueba(mid) > 0) lo = mid;
        else hi = mid;
      }
    // Mezclado con la postura según cuánto se ha tomado.
    prueba(x0 + ((lo + hi) / 2 - x0) * w);
  }

  // En el suelo: lo más bajo (los pies, o las rodillas y la frente en Balasana) a ras.
  const y = -suelo(mide());
  return { giro, escala, cuerpo: { y, pitch: 0, roll: 0 } };
}

/** Los pies de apoyo, planos en el suelo: el tobillo gira lo justo para que la planta quede horizontal (sin cambiar
 * hacia dónde apunta el pie), dentro de su rango. `w`: cuánto de la postura hay (de pie, el pie ya está plano). */
function piesPlanos(m: Morfologia, giro: G, by: Map<string, Hueso>, sobre: readonly (-1 | 1)[], w: number): void {
  if (!sobre.length) return;
  const mk = marcos(m.esqueleto, giro);
  for (const s of sobre) {
    const id = hueso.pie(s);
    const h = by.get(id);
    const padre = h?.padre ? mk.get(h.padre) : undefined;
    const pie = mk.get(id);
    if (!h || !padre || !pie) continue;
    // Hacia dónde apunta el pie (su −y local), en horizontal.
    const r = pie.r;
    const psi = Math.atan2(-r[1], -r[7]);
    const deseo = mulT(padre.r, mulR(euler(0, psi, 0), euler(-Math.PI / 2, 0, 0)));
    const e = aEuler(deseo);
    const c = giro[id] ?? [0, 0, 0];
    const plano: [number, number, number] = [e[0] - h.reposo[0], e[1] - h.reposo[1], e[2] - h.reposo[2]];
    giro[id] = [c[0] + (plano[0] - c[0]) * w, c[1] + (plano[1] - c[1]) * w, c[2] + (plano[2] - c[2]) * w];
    recortaUno(giro, id, h);
  }
}
type R = readonly number[];
const mulR = (A: R, B: R): R3 => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => A[i * 3]! * B[j]! + A[i * 3 + 1]! * B[3 + j]! + A[i * 3 + 2]! * B[6 + j]!)) as unknown as R3;
/** Aᵀ·B. */
const mulT = (A: R, B: R): R3 => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => A[i]! * B[j]! + A[3 + i]! * B[3 + j]! + A[6 + i]! * B[6 + j]!)) as unknown as R3;
/** Euler XYZ de una matriz (como `Euler.setFromRotationMatrix` de three.js). */
function aEuler(m: R): V3 {
  const y = Math.asin(Math.max(-1, Math.min(1, m[2]!)));
  if (Math.abs(m[2]!) < 0.9999999) return [Math.atan2(-m[5]!, m[8]!), y, Math.atan2(-m[1]!, m[0]!)];
  return [Math.atan2(m[7]!, m[4]!), y, 0];
}

function recortaUno(giro: G, id: string, h: Hueso | undefined): void {
  const r = h?.rango;
  const d = giro[id];
  if (!d) return;
  if (!r) {
    delete giro[id];
    return;
  }
  for (let k = 0; k < 3; k++) d[k] = Math.max(r[0][k]!, Math.min(r[1][k]!, d[k]!));
}
function recorta(giro: G, by: Map<string, Hueso>): void {
  for (const id of Object.keys(giro)) recortaUno(giro, id, by.get(id));
}

/** Para las pruebas y la galería: el centro de masa y la planta de una pose. */
export function equilibrio(m: Morfologia, p: Pose): { cm: V3; planta: ReturnType<typeof apoyo>; bs: BloqueMundo[] } {
  const bs = bloquesMundo(m.esqueleto, marcos(m.esqueleto, p.giro, p.cuerpo), p.escala);
  return { cm: centroDeMasa(bs), planta: apoyo(bs), bs };
}
