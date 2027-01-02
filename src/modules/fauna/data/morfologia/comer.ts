import { MODOS_ALIMENTACION, campana, faseComer, suave, type ModoAlimentacion, type TipoComida } from "@modules/fauna/domain/alimentacion";
import { ALIMENTACION } from "./alimentacion";
import { comerSerpiente } from "./comer-serpiente";
import { comerInvertebrado } from "./comer-invertebrados";
import { cuclillas, type Cuclillas } from "./cuclillas";
import type { GestoId, Hueso, Morfologia, V3 } from "./tipos";

/**
 * H8: EL GESTO «COMER» DE CADA ESPECIE, por su modo de alimentación (`fauna/domain/alimentacion.ts`, la tabla en
 * `alimentacion.ts`). `gestos.ts` lo llama al pedir «comer»: cada modo mueve los huesos por sus fases (bajar la cabeza,
 * arrancar, masticar de lado…) y dice qué comida se ve y dónde (`Comida`, que el adaptador dibuja). Lo de los
 * vertebrados está aquí; la serpiente en `comer-serpiente.ts`; insectos y fauna del santuario 2 en
 * `comer-invertebrados.ts`.
 */

/** La comida que se ve: dónde (en el marco de un hueso, o «suelo»: el marco de la figura) y cuánto mide (en L). */
export interface Comida {
  readonly tipo: TipoComida | "bulto";
  readonly hueso: string;
  readonly en: V3;
  readonly tam: number;
  /** Bajada al suelo bajo ese punto (la hierba, la carne que pisa). */
  readonly enSuelo?: boolean;
  /** Hacia dónde mira (rad, alrededor del eje vertical de su marco). */
  readonly rumbo?: number;
}

export interface CtxComer {
  readonly m: Morfologia;
  readonly modo: ModoAlimentacion;
  readonly t: number;
  readonly put: (id: string, d: V3) => void;
  readonly by: Map<string, Hueso>;
  readonly giro: Record<string, [number, number, number]>;
  readonly escala: Record<string, V3>;
  readonly cuerpo: { y: number; pitch: number; roll: number };
  /** El gesto `g` de su plan, como era antes (las piezas bucales de los insectos, el vuelo del ave). */
  readonly base: (g: GestoId) => void;
}

const TAU = Math.PI * 2;
const pulso = (t: number, hz: number): number => Math.max(0, Math.sin(TAU * hz * t));

/** La punta de un hueso en su marco (el bloque crece hacia +z desde la articulación). */
export const punta = (h: Hueso | undefined, mas = 0): V3 => (h ? [h.centro[0], h.centro[1], h.centro[2] + h.tam[2] / 2 + mas] : [0, 0, 0]);

/** El tamaño de la cabeza (para medir la comida). */
export const cabezaDe = (by: Map<string, Hueso>): number => {
  const c = by.get("craneo") ?? by.get("cabeza");
  return c ? Math.max(c.tam[0], c.tam[1], c.tam[2]) : 0.08;
};

/**
 * El gesto de comer de la especie según su modo, o undefined si no tiene modo (se queda el de antes). Devuelve la comida
 * que se ve.
 */
export function poseComer(c: Omit<CtxComer, "modo">): Comida[] | undefined {
  const a = ALIMENTACION[c.m.id];
  if (!a || a.modo === "ayuno") return undefined;
  const ctx: CtxComer = { ...c, modo: a.modo };
  if (c.m.plan === "serpiente") return comerSerpiente(ctx);
  if (["cuadrupedo", "ave", "cetaceo", "pinnipedo"].includes(c.m.plan)) return comerVertebrado(ctx);
  return comerInvertebrado(ctx);
}

const LADOS = ["izq", "der"] as const;

function comerVertebrado(c: CtxComer): Comida[] {
  const { m, t, put, by, escala, cuerpo, modo } = c;
  const f = faseComer(modo, t)!;
  const k = f.k;
  const s = suave(k);
  const H = cabezaDe(by);
  const ave = m.plan === "ave";
  const boca = ave ? "pico" : "mandibula";
  const enBoca = (mas = 0): V3 => punta(by.get(boca), mas);
  const tipo = MODOS_ALIMENTACION[modo].comida!;
  const enLaBoca = (tam = 0.5, mas = 0): Comida => ({
    tipo,
    hueso: boca,
    en: enBoca(mas),
    tam: H * tam,
  });
  const enElSuelo = (tam = 0.9, mas = 0, tp: TipoComida = tipo): Comida => ({
    tipo: tp,
    hueso: boca,
    en: enBoca(mas),
    tam: H * tam,
    enSuelo: true,
  });
  const bajoPie = (tam: number): Comida => ({ tipo, hueso: "pie-der", en: [0, 0, H * 1.8], tam: H * tam, enSuelo: true });
  const muerde = (a: number, hz: number): void => put("mandibula", [a * pulso(t, hz), 0, 0]);
  const cabeza = (cuello: number, craneo: number, yaw = 0, roll = 0): void => {
    put("cuello", [cuello, 0, 0]);
    // Las aves doblan también la segunda mitad del cuello (y se inclinan) para llegar al suelo.
    if (ave && cuello > 0) {
      put("cuello-1", [0.65 * cuello, 0, 0]);
      cuerpo.pitch = Math.max(cuerpo.pitch, 0.3 * cuello);
    }
    put("craneo", [craneo, yaw, roll]);
  };
  // Los párpados: entornados mientras come, con su parpadeo.
  for (const h of m.esqueleto) if (h.rol === "parpado") escala[h.id] = [1, t % 3.7 > 3.55 ? 4.4 : 1.6, 1];
  /**
   * Sentado sobre las traseras (como la liebre al erguirse): las manos libres. El de piernas largas que dobla del todo
   * la cadera (el babuino) se sienta en cuclillas (`cuclillas.ts`): devuelve cómo, para poner sus brazos; si no, nada.
   */
  const sentarse = (k2: number): Cuclillas | undefined => {
    const cuc = cuclillas(m.esqueleto, by, k2);
    if (cuc) {
      cuerpo.pitch = cuc.cuerpo.pitch;
      cuerpo.y = cuc.cuerpo.y;
      for (const [id, g] of Object.entries(cuc.giros)) put(id, [g, 0, 0]);
      return cuc;
    }
    const p = -0.85 * k2;
    const c0 = by.get("columna-0");
    const zPie = (c0?.en[2] ?? 0) - (c0?.tam[2] ?? 0) / 2 - (by.get("columna-1")?.tam[2] ?? 0) - (by.get("pelvis")?.tam[2] ?? 0) * 0.45;
    cuerpo.pitch = p;
    cuerpo.y = zPie * Math.sin(p) * 1 + 0.03 * k2;
    for (const l of LADOS) {
      put(`femur-v-${l}`, [0.55 * k2, 0, 0]);
      put(`tibia-v-${l}`, [-0.5 * k2, 0, 0]);
      put(`pie-${l}`, [0.85 * k2, 0, 0]);
    }
    return undefined;
  };

  /** Dónde pisan sus pies de atrás, a lo largo del cuerpo (z, L): sobre ellos gira al inclinarse sin levantarlos. */
  const zPies = (): number => {
    const z = (id: string): number => by.get(id)?.en[2] ?? 0;
    let zz = z("columna-0") + z("columna-1") + z("pelvis");
    const cadera = by.get("femur-v-der");
    if (!cadera) return zz - (by.get("pelvis")?.tam[2] ?? 0) * 0.45;
    // De la cadera al pie por sus huesos en reposo (cada uno cuelga hacia abajo, girado lo suyo).
    zz += cadera.en[2];
    let giro = by.get("columna-0")?.reposo[0] ?? 0;
    for (const id of ["femur-v-der", "tibia-v-der", "pie-der"]) {
      const h = by.get(id);
      if (!h) break;
      giro += h.reposo[0];
      zz -= h.tam[1] * Math.sin(giro);
    }
    // Las aves, sobre sus dedos: gira sobre el medio de ellos.
    const dedo = m.plan === "ave" ? by.get("dedo-0-der") : undefined;
    return zz + (dedo ? dedo.tam[2] / 2 : 0);
  };
  /** Inclina el cuerpo `a` rad, de cabeza, girando sobre los pies de atrás, que se quedan en el suelo. */
  const inclinar = (a: number): void => {
    cuerpo.pitch = a;
    cuerpo.y = zPies() * Math.sin(a);
  };
  /**
   * De rodillas (el facóquero), `w` de 0 a 1: dobla las manos hacia atrás hasta dejarlas tendidas bajo los antebrazos y
   * apoya las muñecas; la cruz baja lo que medían las manos y sus pezuñas, y el cuerpo se inclina sobre los pies de atrás.
   */
  const arrodillar = (w: number): void => {
    const mano = by.get("mano-der");
    const c0 = by.get("columna-0");
    const hombro = by.get("escapula-der");
    if (!mano || !c0 || !hombro) return;
    // La mano, de casi vertical a tendida hacia atrás (su giro de reposo, el del constructor para los ungulados: −0,08).
    for (const l of LADOS) put(`mano-${l}`, [(Math.PI / 2 + 0.08) * w, 0, 0]);
    const pezuna = m.esqueleto.find((h) => h.padre === "mano-der" && h.rol === "pezuna")?.tam[1] ?? 0;
    const baja = (mano.tam[1] + pezuna - mano.tam[2] * 0.5) * w;
    inclinar(Math.asin(Math.min(0.6, baja / Math.max(0.05, c0.en[2] + hombro.en[2] - zPies()))));
  };
  /**
   * El cuello largo y erguido (el avestruz) hasta el suelo, `w` de 0 a 1: el cuerpo se inclina sobre las patas y el
   * cuello baja en gancho, la mitad de arriba casi a plomo y la cabeza hacia abajo y adelante, hasta donde el pico toca
   * la tierra. Los giros salen de su esqueleto: lo que falta desde su reposo hasta esa postura. `alza`: lo que levanta
   * el pico entre un picotazo y otro (rad).
   */
  const bajarCuello = (w: number, alza = 0): void => {
    const c0 = by.get("columna-0");
    const n0 = by.get("cuello");
    const n1 = by.get("cuello-1");
    const K = by.get("craneo");
    const pico = by.get("pico");
    if (!c0 || !n0 || !n1 || !K || !pico) return;
    const INCLINA = 0.3;
    const A1 = 1.45;
    const AK = 1.15;
    // La base del cuello con el cuerpo inclinado: su altura sobre el suelo.
    const r = c0.reposo[0];
    const by0 = n0.en[1] * Math.cos(r) - n0.en[2] * Math.sin(r) + c0.en[1];
    const bz0 = n0.en[1] * Math.sin(r) + n0.en[2] * Math.cos(r) + c0.en[2];
    const base = by0 * Math.cos(INCLINA) - bz0 * Math.sin(INCLINA) + zPies() * Math.sin(INCLINA);
    // Lo que deben bajar los dos tramos para que el pico, con la cabeza a AK, llegue al suelo.
    const cabezaBaja = (K.tam[2] + pico.tam[2]) * Math.sin(AK) + pico.tam[1] * 0.5;
    const a0 = Math.asin(Math.max(0, Math.min(1, (base - cabezaBaja - n1.tam[2] * Math.sin(A1)) / n0.tam[2])));
    const reposo0 = r + n0.reposo[0];
    put("cuello", [(a0 - INCLINA - reposo0) * w, 0, 0]);
    put("cuello-1", [(A1 - a0 - n1.reposo[0]) * w - 0.3 * alza, 0, 0]);
    put("craneo", [(AK - A1 - K.reposo[0]) * w - 0.45 * alza, 0, 0]);
    inclinar(INCLINA * w);
    // Los dedos siguen planos en el suelo aunque las patas se inclinen con el cuerpo.
    for (const h of m.esqueleto) if (h.rol === "dedo") put(h.id, [-INCLINA * w, 0, 0]);
  };

  switch (modo) {
    // ── Mamíferos de tierra ──────────────────────────────────────────────────────────────────────────────────────
    case "pastar-rumiar": {
      const abajo = f.id === "bajar" ? s : f.id === "arrancar" ? 1 : f.id === "alzar" ? 1 - s : 0;
      cabeza(0.9 * abajo, 0.55 * abajo, f.id === "arrancar" ? 0.12 * Math.sin(TAU * 1.1 * t) : 0);
      cuerpo.pitch = 0.05 * abajo;
      if (f.id === "arrancar") {
        // Muerde la mata y arranca con un tirón de cabeza.
        const tiron = pulso(t, 1.4);
        muerde(0.3, 1.4);
        put("craneo", [-0.25 * tiron * tiron, 0, 0]);
      }
      if (f.id === "rumiar") {
        // Mastica de lado a lado (la mandíbula se mueve en círculo: abre, de lado, cierra).
        const ph = TAU * 1.2 * t;
        put("mandibula", [0.1 + 0.08 * Math.sin(ph), 0.22 * Math.cos(ph), 0]);
        put("cuello", [-0.1, 0, 0]);
        // El bolo sube por el cuello al empezar a rumiar.
        const n = by.get("cuello");
        const sube = Math.min(1, k * 4);
        const out: Comida[] = [
          {
            tipo: "hierba",
            hueso: boca,
            en: enBoca(),
            tam: H * 0.8,
            enSuelo: true,
          },
        ];
        if (n && k < 0.3)
          out.push({
            tipo: "bulto",
            hueso: "cuello",
            en: [0, -n.tam[1] * 0.42, n.tam[2] * (0.1 + 0.85 * sube)],
            tam: n.tam[1] * 0.45,
          });
        return out;
      }
      const out = [enElSuelo(1.1)];
      if (f.id === "alzar") out.push(enLaBoca(0.45));
      return out;
    }
    case "mordisquear": {
      const abajo = f.id === "bajar" ? s : 1;
      cabeza(0.75 * abajo, 0.45 * abajo, 0.08 * Math.sin(TAU * 0.6 * t));
      if (f.id === "mordisquear") {
        muerde(0.2, 4.5);
        escala["nariz"] = [1 + 0.25 * pulso(t, 6), 1 + 0.25 * pulso(t, 6), 1];
        for (const h of m.esqueleto) if (h.rol === "oreja") put(h.id, [0.3, 0, 0]);
      }
      return [
        enElSuelo(0.9),
        {
          tipo,
          hueso: boca,
          en: enBoca(),
          tam: H * 0.45 * (1 - 0.6 * (k % 0.25) * 4),
        },
      ];
    }
    case "roer-con-manos": {
      const sienta = f.id === "sentarse" ? s : 1;
      sentarse(sienta);
      // Las manos suben a la boca y giran la semilla.
      for (const l of LADOS) {
        put(`escapula-${l}`, [0.6 * sienta, 0, 0]);
        put(`radio-cubito-${l}`, [0.85 * sienta, 0, 0]);
        put(`mano-${l}`, [0.3 * sienta + 0.15 * Math.sin(TAU * 1.2 * t), 0, 0]);
      }
      put("cuello", [0.55 * sienta, 0, 0]);
      put("craneo", [0.35 * sienta, 0, 0]);
      if (f.id === "roer") put("mandibula", [0.12 + 0.12 * Math.sin(TAU * 5 * t + 0.7), 0, 0]);
      return [{ ...enLaBoca(0.8, H * 0.3), rumbo: TAU * 0.4 * t }];
    }
    case "comer-con-manos": {
      const cuc = sentarse(1);
      // (El que se yergue de más baja la cabeza otro tanto: mira lo que coge.)
      put("cuello", [0.5 + 0.6 * (cuc?.erguido ?? 0), 0, 0]);
      put("craneo", [0.25 + 0.4 * (cuc?.erguido ?? 0), 0.1 * Math.sin(TAU * 0.4 * t), 0]);
      // Una mano coge del suelo y la lleva a la boca; la otra apoya.
      const lleva = f.id === "coger" ? 0 : f.id === "llevar" ? s : 1;
      if (cuc) {
        for (const [id, g] of Object.entries({ ...cuc.brazo("der", lleva), ...cuc.brazo("izq", 0) })) put(id, [g, 0, 0]);
      } else {
        // (x negativo adelanta la mano: la pata cuelga hacia −y.)
        put("escapula-der", [0.3 - 1.2 * lleva, 0, 0]);
        put("radio-cubito-der", [-0.2 - 0.7 * lleva, 0, 0]);
        put("escapula-izq", [0.3, 0, 0]);
      }
      if (f.id === "masticar") {
        muerde(0.3, 2);
        // Lo que no cabe se guarda en los abazones: se le hinchan las mejillas.
        escala["craneo"] = [1 + 0.15 * s, 1, 1];
        return [enLaBoca(0.7 * (1 - 0.5 * k), H * 0.25)];
      }
      const mano = by.get("mano-der");
      return [
        {
          tipo,
          hueso: "mano-der",
          en: mano ? [mano.centro[0], mano.centro[1] - mano.tam[1] * 0.4, mano.centro[2] + H * 0.2] : [0, 0, 0],
          tam: H * 0.7,
          enSuelo: f.id === "coger",
        },
      ];
    }
    case "desgarrar-presa": {
      // Pisa la presa con una mano, muerde, tira hacia atrás sacudiendo la cabeza y corta de lado con las carniceras.
      put("escapula-der", [-0.35, 0, 0]);
      put("radio-cubito-der", [0.35, 0, 0]);
      if (f.id === "pisar") {
        cabeza(0.85 * s, 0.5 * s);
        put("mandibula", [0.5 * s, 0, 0]);
      } else if (f.id === "tirar") {
        const tiron = pulso(t, 1.3);
        cabeza(0.85 - 0.45 * tiron, 0.5 - 0.3 * tiron, 0.35 * Math.sin(TAU * 2.6 * t) * tiron);
        put("mandibula", [0.12, 0, 0]);
        cuerpo.pitch = -0.06 * tiron;
        return [enElSuelo(1.6), enLaBoca(0.45)];
      } else {
        cabeza(0.55, 0.3, 0.15, 0.28);
        muerde(0.35, 2.2);
        return [enElSuelo(1.6), enLaBoca(0.35 * (1 - k))];
      }
      return [enElSuelo(1.6)];
    }
    case "hozar": {
      if (f.id === "hozar") {
        // El hocico empuja la tierra hacia delante y arriba.
        cabeza(0.9, 0.55 + 0.2 * Math.sin(TAU * 1.6 * t), 0.15 * Math.sin(TAU * 0.5 * t));
        cuerpo.pitch = 0.06 + 0.03 * Math.sin(TAU * 1.6 * t);
        return [enElSuelo(1.2), enElSuelo(0.4, H * 0.3, "raiz")];
      }
      cabeza(0.45, 0.2);
      muerde(0.3, 2);
      return [enElSuelo(1.2), enLaBoca(0.4 * (1 - k))];
    }
    case "pacer-de-rodillas": {
      const w = f.id === "arrodillarse" ? s : f.id === "alzarse" ? 1 - s : 1;
      arrodillar(w);
      // Lo que se mueve dentro de cada fase va con su avance (k), en vueltas enteras: empieza y acaba donde la fase
      // de al lado lo deja, sin saltos.
      if (f.id === "hozar") {
        // De rodillas, avanza el hocico por la tierra y la levanta.
        cabeza(0.5, 0.3 + 0.2 * Math.sin(TAU * 6 * k), 0.15 * Math.sin(TAU * 2 * k));
        return [enElSuelo(1.2), enElSuelo(0.4, H * 0.3, "raiz")];
      }
      if (f.id === "masticar") {
        const alza = campana(k);
        cabeza(0.5 - 0.2 * alza, 0.3 - 0.15 * alza);
        put("mandibula", [0.3 * Math.max(0, Math.sin(TAU * 2 * k)), 0, 0]);
        return [enElSuelo(1.2), enLaBoca(0.4 * (1 - k))];
      }
      cabeza(0.5 * w, 0.3 * w);
      return [enElSuelo(1.2)];
    }
    // ── Reptiles de tierra ───────────────────────────────────────────────────────────────────────────────────────
    case "ramonear-reptil": {
      if (f.id === "estirar") {
        cabeza(-0.2 * s, -0.1 * s);
        put("mandibula", [0.45 * s, 0, 0]);
        return [{ tipo, hueso: boca, en: enBoca(H * 0.35), tam: H * 0.9 }];
      }
      if (f.id === "morder" || f.id === "arrancar") {
        const tir = f.id === "arrancar" ? s : 0;
        cabeza(-0.2 + 0.5 * tir, -0.1 + 0.2 * tir, 0.3 * tir * Math.sin(TAU * 2 * t));
        put("mandibula", [f.id === "morder" ? 0.45 * (1 - s) : 0.05, 0, 0]);
        return [enLaBoca(0.9)];
      }
      // Traga con la cabeza alta, a tirones.
      cabeza(-0.5, -0.35 - 0.15 * pulso(t, 2));
      muerde(0.2, 2);
      return [enLaBoca(0.6 * (1 - s))];
    }
    case "raspar-algas": {
      const in1 = f.id === "inclinar" ? s : f.id === "raspar" ? 1 : 1 - s;
      cabeza(0.75 * in1, 0.45 * in1, 0.3 * in1 * Math.sin(TAU * 1.5 * t), 0.3 * in1);
      if (f.id === "raspar") muerde(0.4, 3);
      return [enElSuelo(1.4)];
    }
    case "lanzar-mordisco": {
      if (f.id === "acechar") {
        cabeza(-0.3, -0.1, 0.3 * Math.sin(TAU * 0.3 * t));
        return [{ tipo, hueso: "suelo", en: [0, H * 0.15, 0.62], tam: H * 0.35 }];
      }
      if (f.id === "lanzar") {
        cabeza(-0.3 + 0.8 * s, -0.1 + 0.3 * s);
        cuerpo.pitch = 0.12 * campana(k);
        put("mandibula", [0.7 * campana(k), 0, 0]);
        return [enLaBoca(0.35)];
      }
      if (f.id === "sacudir") {
        cabeza(0.2, 0, 0.55 * Math.sin(TAU * 4 * t));
        put("mandibula", [0.12, 0, 0]);
        return [enLaBoca(0.35)];
      }
      // Traga a tirones de cabeza (alimentación inercial).
      const ti = pulso(t, 2.5);
      cabeza(-0.35, -0.3 * ti);
      put("mandibula", [0.35 * ti, 0, 0]);
      return [enLaBoca(0.3 * (1 - s), -H * 0.2 * s)];
    }
    // ── Aves ─────────────────────────────────────────────────────────────────────────────────────────────────────
    case "picotear":
    case "escarbar-picotear":
    case "sondear-grietas":
    case "pastar-ave":
    case "picar-tragar-entero": {
      if (f.id === "escarbar") {
        // Rasca hacia atrás con una pata y luego con la otra.
        const l = k < 0.5 ? "der" : "izq";
        const r = pulso(t, 3);
        put(`femur-v-${l}`, [-0.6 * r, 0, 0]);
        put(`tibia-v-${l}`, [0.6 * r, 0, 0]);
        put(`pie-${l}`, [0.8 * r, 0, 0]);
        cabeza(0.35, 0.25, 0.3);
        return [enElSuelo(0.9, H * 0.6, "semilla")];
      }
      if (f.id === "atras") {
        cuerpo.pitch = -0.08 * campana(k);
        cabeza(0.3, 0.3, 0.4);
        return [enElSuelo(0.9, H * 0.6, "semilla")];
      }
      if (f.id === "mirar" || f.id === "mirar2" || f.id === "acechar") {
        // Mira el suelo con un ojo (la cabeza de lado).
        cabeza(0.25, 0.15, 0.45 * Math.sin(TAU * 0.5 * t), 0.25);
        return [enElSuelo(0.8, H * 0.3)];
      }
      if (f.id === "picar" || f.id === "sondear" || f.id === "arrancar" || f.id === "bajar") {
        const p = modo === "pastar-ave" ? 1 : pulso(t, modo === "picar-tragar-entero" ? 1.2 : 3);
        if (modo === "sondear-grietas") {
          // De lado, el pico entra y sale de la grieta.
          cabeza(0.35, 0.1 + 0.4 * p, 0.55, 0.3);
          return [{ tipo, hueso: boca, en: enBoca(), tam: H * 0.3 }];
        }
        cabeza(0.2 + 0.75 * p, 0.2 + 0.45 * p, modo === "pastar-ave" ? 0.25 * Math.sin(TAU * 3 * t) : 0);
        if (modo === "pastar-ave") put("craneo", [-0.2 * pulso(t, 3.5), 0, 0]);
        put("mandibula", [0.12 + 0.25 * (1 - p), 0, 0]);
        cuerpo.pitch = 0.12 * p;
        return [enElSuelo(modo === "pastar-ave" ? 1.6 : 0.8, H * 0.2)];
      }
      // Tragar o alzar: el pico arriba, unos golpes de cabeza.
      cabeza(-0.45 * s, -0.45 * s - 0.15 * pulso(t, 3));
      put("mandibula", [0.1 + 0.25 * pulso(t, 3), 0, 0]);
      if (by.has("garganta")) escala["garganta"] = [1 + 0.4 * campana(k), 1 + 0.4 * campana(k), 1];
      return [enLaBoca(modo === "picar-tragar-entero" ? 0.9 : 0.35, -H * 0.4 * s)];
    }
    case "picotear-erguida": {
      const w = f.id === "bajar" ? s : f.id === "picar" ? 1 : f.id === "alzar" ? 1 - s : 0;
      // Cinco picotazos, y la cabeza que mira a un lado y a otro al tragar: con el avance de su fase (k), en vueltas
      // enteras, para que empiecen y acaben en cero y no haya salto entre una fase y la siguiente.
      const pic = f.id === "picar" ? Math.max(0, Math.sin(TAU * 5 * k)) : 0;
      bajarCuello(w, pic);
      if (f.id === "tragar") {
        // Erguido otra vez: traga, y el bolo baja por el cuello, de la cabeza al cuerpo.
        put("craneo", [-0.12 * campana(k), 0.3 * Math.sin(TAU * k), 0]);
        put("mandibula", [0.2 * campana(Math.min(1, k * 4)), 0, 0]);
        const tramo = k < 0.5 ? "cuello-1" : "cuello";
        const n = by.get(tramo);
        if (!n) return [];
        const baja = k < 0.5 ? k * 2 : (k - 0.5) * 2;
        return [{ tipo: "bulto", hueso: tramo, en: [0, -n.tam[1] * 0.3, n.tam[2] * (1 - baja)], tam: n.tam[1] * 1.3 }];
      }
      put("mandibula", [0.1 * w + 0.3 * pic, 0, 0]);
      const out = [enElSuelo(0.8, H * 0.2)];
      if (f.id === "alzar") out.push(enLaBoca(0.3));
      return out;
    }
    case "filtrar-pato": {
      if (f.id === "chapotear") {
        // El pico en el agua, chasqueando: filtra con las laminillas.
        cabeza(0.6, 0.35, 0.25 * Math.sin(TAU * 1.2 * t));
        put("mandibula", [0.15 * pulso(t, 8), 0, 0]);
        return [enElSuelo(1.4)];
      }
      const v = f.id === "volcar" ? suave(Math.min(1, k * 3)) : 1 - s;
      // Se vuelca: la cabeza abajo, la cola al cielo, las patas remando.
      cuerpo.pitch = 1.25 * v;
      cuerpo.y = 0.15 * v;
      cabeza(0.5 * v, 0.3 * v);
      for (const l of LADOS) put(`pie-${l}`, [0.6 * v * Math.sin(TAU * 2 * t + (l === "izq" ? 0 : Math.PI)), 0, 0]);
      put("cola", [-0.3 * v, 0, 0]);
      put("mandibula", [0.15 * pulso(t, 8), 0, 0]);
      return [enLaBoca(0.6)];
    }
    case "desgarrar-garras": {
      // Pisa la presa con una pata y abre las alas por encima (la cubre); arranca tiras tirando hacia arriba.
      put("femur-v-der", [-0.45, 0, 0]);
      put("tibia-v-der", [0.3, 0, 0]);
      for (const l of LADOS) put(`humero-${l}`, [0, 0, 0.25]);
      if (f.id === "sujetar") {
        cabeza(0.8 * s, 0.5 * s);
        cuerpo.pitch = 0.55 * s;
        put("mandibula", [0.35 * s, 0, 0]);
        return [bajoPie(2.4)];
      }
      if (f.id === "tirar") {
        const tiron = pulso(t, 1.2);
        cabeza(0.85 - 0.6 * tiron, 0.55 - 0.5 * tiron);
        cuerpo.pitch = 0.55 - 0.3 * tiron;
        put("mandibula", [0.08 + 0.3 * (1 - tiron), 0, 0]);
        return [bajoPie(2.4), enLaBoca(0.5 * tiron + 0.05)];
      }
      cabeza(-0.35, -0.4 - 0.15 * pulso(t, 2.5));
      put("mandibula", [0.35 * pulso(t, 2.5), 0, 0]);
      return [bajoPie(2.4), enLaBoca(0.4 * (1 - s), -H * 0.4 * s)];
    }
    case "tragar-huesos": {
      if (f.id === "coger") {
        cabeza(0.85 * s, 0.5 * s);
        put("mandibula", [0.6 * campana(k), 0, 0]);
        return [
          {
            tipo,
            hueso: boca,
            en: enBoca(),
            tam: H * 1.6,
            enSuelo: true,
            rumbo: 1.4,
          },
        ];
      }
      if (f.id === "alzar") {
        cabeza(0.85 - 1.3 * s, 0.5 - 1 * s);
        put("mandibula", [0.5, 0, 0]);
        return [{ tipo, hueso: boca, en: enBoca(), tam: H * 1.6 }];
      }
      if (f.id === "tragar") {
        // Cuello estirado al cielo: el hueso entra entero, a sacudidas.
        cabeza(-0.45, -0.5 - 0.1 * pulso(t, 3));
        put("mandibula", [0.6, 0, 0]);
        if (by.has("garganta")) escala["garganta"] = [1 + 0.6 * s, 1 + 0.6 * s, 1];
        return [
          {
            tipo,
            hueso: boca,
            en: enBoca(-H * 1.5 * s),
            tam: H * 1.6 * (1 - 0.5 * s),
          },
        ];
      }
      cabeza(0.1, 0);
      return [];
    }
    case "zambullida": {
      if (f.id === "cernirse") {
        c.base("volar");
        put("cuello", [0.5, 0, 0]);
        put("craneo", [0.4, 0, 0]);
        cuerpo.pitch = 0.25;
        return [{ tipo, hueso: "suelo", en: [0, 0.02, 0.6], tam: H * 0.8 }];
      }
      if (f.id === "picado") {
        // Pliega las alas y cae de cabeza, como una flecha.
        cuerpo.pitch = 1.35;
        cuerpo.y = 1.2 - 1.1 * s;
        put("cuello", [-0.6, 0, 0]);
        put("craneo", [-0.4, 0, 0]);
        return [{ tipo, hueso: "suelo", en: [0, 0.02, 0.6 * (1 - s)], tam: H * 0.8 }];
      }
      if (f.id === "salir") {
        cuerpo.pitch = -0.5 * (1 - s);
        cuerpo.y = 0.1 + 0.05 * (1 - s);
        cabeza(-0.3, -0.2);
        return [enLaBoca(0.8)];
      }
      cuerpo.y = 0.08;
      cabeza(-0.5, -0.45 - 0.15 * pulso(t, 3));
      put("mandibula", [0.35 * pulso(t, 3), 0, 0]);
      return [enLaBoca(0.8 * (1 - s), -H * 0.6 * s)];
    }
    case "arrebatar-al-vuelo": {
      c.base("volar");
      if (f.id === "volar") {
        put("cuello", [0.25, 0, 0]);
        return [{ tipo, hueso: "suelo", en: [0, 0.02, 0.45], tam: H * 0.8 }];
      }
      if (f.id === "bajar") {
        // Baja sin posarse; el cuello y el pico hasta el agua.
        cuerpo.y = 1.2 - 0.75 * s;
        cuerpo.pitch = 0.3 * s;
        cabeza(0.9 * s, 0.5 * s);
        put("mandibula", [0.5 * s, 0, 0]);
        return [{ tipo, hueso: "suelo", en: [0, 0.02, 0.45], tam: H * 0.8 }];
      }
      if (f.id === "alzar") {
        cuerpo.y = 0.45 + 0.75 * s;
        cuerpo.pitch = 0.3 * (1 - s);
        cabeza(0.9 * (1 - s), 0.5 * (1 - s));
        return [enLaBoca(0.8)];
      }
      cabeza(-0.3, -0.35 - 0.15 * pulso(t, 3));
      put("mandibula", [0.3 * pulso(t, 3), 0, 0]);
      return [enLaBoca(0.8 * (1 - s), -H * 0.6 * s)];
    }
    case "cazar-al-vuelo": {
      c.base("volar");
      const abre = f.id === "boca" ? campana(k) : 0;
      put("mandibula", [0.9 * abre, 0, 0]);
      put("craneo", [-0.2 * abre, 0, 0]);
      // La bola de insectos crece en la garganta.
      const bola = f.id === "volar" ? 0.2 : f.id === "boca" ? 0.2 + 0.5 * k : 0.7;
      if (by.has("garganta")) escala["garganta"] = [1 + bola, 1 + bola, 1];
      const out: Comida[] = [];
      for (let i = 0; i < 4; i++) {
        const z = (((t * 0.9 + i * 0.25) % 1) + 1) % 1;
        out.push({
          tipo,
          hueso: boca,
          en: enBoca(H * (2.4 - 2.4 * z)),
          tam: H * 0.18,
        });
      }
      return f.id === "boca" ? out : out.slice(0, 1);
    }
    case "perseguir-tragar": {
      c.base("nadar");
      if (f.id === "perseguir" || f.id === "nadar")
        return [
          {
            tipo,
            hueso: boca,
            en: enBoca(H * (0.6 + 0.3 * Math.sin(TAU * 0.8 * t))),
            tam: H * 0.7,
          },
        ];
      if (f.id === "lanzar") {
        // Lanza la cabeza y abre el pico.
        put("cuello", [-0.2 * s, 0, 0]);
        put("craneo", [-0.15 * s, 0, 0]);
        put("mandibula", [0.6 * campana(k), 0, 0]);
        return [{ tipo, hueso: boca, en: enBoca(H * 0.6 * (1 - s)), tam: H * 0.7 }];
      }
      // Traga entero: la garganta se hincha.
      if (by.has("garganta")) escala["garganta"] = [1 + 0.5 * campana(k), 1 + 0.5 * campana(k), 1];
      put("craneo", [-0.2 * pulso(t, 3), 0, 0]);
      return [enLaBoca(0.7 * (1 - s), -H * 0.6 * s)];
    }
    // ── Cetáceos y pinnípedos ────────────────────────────────────────────────────────────────────────────────────
    case "embestida-filtrar": {
      c.base("nadar");
      const a = f.id === "abrir" ? s : f.id === "cerrar" ? 1 - s : 0;
      put("mandibula", [1.0 * a, 0, 0]);
      put("craneo", [-0.15 * a, 0, 0]);
      // La garganta: se hincha al abrir y se vacía despacio al filtrar.
      const g = f.id === "abrir" ? s : f.id === "cerrar" ? 1 : f.id === "filtrar" ? 1 - s : 0;
      escala["garganta"] = [1 + 0.5 * g, 1 + 1.6 * g, 1 + 0.2 * g];
      if (f.id === "acelerar") return [{ tipo, hueso: "craneo", en: [0, 0, H * 2.2], tam: H * 1.4 }];
      if (f.id === "abrir")
        return [
          {
            tipo,
            hueso: "craneo",
            en: [0, -H * 0.2, H * (2.2 - 1.6 * s)],
            tam: H * 1.4,
          },
        ];
      return [];
    }
    case "morder-sacudir":
    case "atrapar-tragar": {
      c.base("nadar");
      if (f.id === "acercar")
        return [
          {
            tipo,
            hueso: boca,
            en: enBoca(H * 1.2 * (1 - 0.6 * s)),
            tam: H * 0.9,
            rumbo: Math.PI / 2,
          },
        ];
      if (f.id === "morder" || f.id === "atrapar") {
        put("mandibula", [0.6 * (1 - s), 0, 0]);
        put("craneo", [-0.1, 0, 0]);
        return [
          {
            tipo,
            hueso: boca,
            en: enBoca(H * 0.5 * (1 - s)),
            tam: H * 0.9,
            rumbo: Math.PI / 2,
          },
        ];
      }
      if (f.id === "sacudir") {
        put("craneo", [0, 0.5 * Math.sin(TAU * 3 * t), 0]);
        put("cuello", [0, 0.1 * Math.sin(TAU * 3 * t), 0]);
        cuerpo.roll = 0.15 * Math.sin(TAU * 3 * t);
        put("mandibula", [0.1, 0, 0]);
        return [{ tipo, hueso: boca, en: enBoca(), tam: H * 0.9, rumbo: Math.PI / 2 }];
      }
      if (f.id === "voltear") {
        // Lo suelta un instante y lo coge de cabeza para tragarlo.
        put("mandibula", [0.35 * campana(k), 0, 0]);
        put("craneo", [-0.15, 0, 0.25 * Math.sin(TAU * 2 * t)]);
        return [
          {
            tipo,
            hueso: boca,
            en: enBoca(H * 0.2),
            tam: H * 0.9,
            rumbo: (Math.PI / 2) * (1 - s),
          },
        ];
      }
      put("craneo", [-0.2 - 0.1 * pulso(t, 2.5), 0, 0]);
      put("mandibula", [0.25 * pulso(t, 2.5), 0, 0]);
      return [
        {
          tipo,
          hueso: boca,
          en: enBoca(-H * 0.8 * s),
          tam: H * 0.9 * (1 - 0.6 * s),
        },
      ];
    }
    case "succion-bentica": {
      // La morsa, cabeza abajo en el fondo, barre con los bigotes y chupa la almeja.
      cuerpo.pitch = 0.3;
      cabeza(0.45, 0.6, f.id === "hocicar" ? 0.35 * Math.sin(TAU * 0.8 * t) : 0);
      if (f.id === "hocicar") put("mandibula", [0.08 + 0.06 * Math.sin(TAU * 1.1 * t), 0, 0]);
      if (f.id === "succionar") {
        const ch = pulso(t, 2.5);
        escala["craneo"] = [1 - 0.08 * ch, 1 - 0.05 * ch, 1];
        put("mandibula", [0.06 + 0.12 * ch, 0, 0]);
        return [enElSuelo(0.7, H * 0.15)];
      }
      if (f.id === "escupir") {
        put("mandibula", [0.4 * campana(k), 0, 0]);
        return [
          {
            tipo,
            hueso: boca,
            en: enBoca(H * 0.9 * s),
            tam: H * 0.6,
            enSuelo: true,
          },
        ];
      }
      return [enElSuelo(0.7, H * 0.15)];
    }
    default: {
      // Por si un modo de invertebrado cae en un vertebrado: masticar con la cabeza baja.
      cabeza(0.5, 0.3);
      muerde(0.3, 1.5);
      return [enElSuelo(0.8)];
    }
  }
}
