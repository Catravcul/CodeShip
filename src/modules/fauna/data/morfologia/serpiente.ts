import { TRAMOS, TRAMOS_COLA } from "./anaconda";
import type { GestoId, V3 } from "./tipos";
import type { AccionExtra } from "./conductas";

/**
 * LOS GESTOS Y LAS ACCIONES DE LA SERPIENTE (T38, D22: la anaconda en la galería). Su esqueleto (`anaconda.ts`) es la
 * cabeza (la raíz) y una cadena de tramos de columna y cola: cada tramo gira sobre el anterior, así que el giro de un
 * tramo es la CURVATURA del cuerpo en ese punto.
 *
 * Real (ADW, Eunectes murinus; Gray 1946 para la ondulación lateral): nada y repta por ondulación lateral, una onda que
 * corre de la cabeza a la cola y crece hacia atrás (la cabeza va recta); acecha con la cabeza alzada y saca la lengua
 * para oler; muerde, se enrolla en la presa y aprieta (constricción); en reposo, enroscada; a la defensiva se hace una
 * bola con la cabeza dentro o alzada, la boca abierta y bufando. No tiene párpados: duerme con los ojos abiertos tras la
 * escama transparente que los cubre (la «brille»).
 */
export interface PoseSerpiente {
  readonly giro: Record<string, [number, number, number]>;
  readonly escala: Record<string, V3>;
  readonly cuerpo: { y: number; pitch: number; roll: number };
}

const TAU = Math.PI * 2;
export const tramoId = (j: number): string => `${j >= TRAMOS - TRAMOS_COLA ? "cola" : "columna"}-${j}`;

/** Ondulación lateral: curvatura `amp` (rad por tramo, crece hacia la cola), `hz` ondas por segundo, `ondas` a lo largo. */
function ondula(giro: PoseSerpiente["giro"], t: number, amp: number, hz: number, ondas = 1.3, desde = 0): void {
  for (let j = desde; j < TRAMOS; j++) {
    const k = 0.55 + 0.45 * (j / TRAMOS);
    giro[tramoId(j)] = [0, amp * k * Math.sin(TAU * (hz * t - (ondas * j) / TRAMOS)), 0];
  }
}

/**
 * Enroscada en espiral: `vueltas` vueltas desde el tramo `desde` (los de antes, rectos), la primera vuelta ancha y las
 * de dentro más cerradas (la curvatura crece hacia la cola), cada vuelta algo más baja que la anterior (`sube`): la
 * cabeza queda encima, como reposa una serpiente.
 */
function enrosca(giro: PoseSerpiente["giro"], vueltas: number, desde = 0, sube = 0.03): void {
  const n = TRAMOS - desde;
  // Curvature grows linearly from 1 to 2.5 times the first: its sum over the coil is the turns asked.
  const media = (1 + 2.5) / 2;
  const g0 = (TAU * vueltas) / (n * media);
  for (let j = desde; j < TRAMOS; j++) giro[tramoId(j)] = [-sube, g0 * (1 + 1.5 * ((j - desde) / Math.max(1, n - 1))), 0];
}

const vacia = (): PoseSerpiente => ({ giro: {}, escala: {}, cuerpo: { y: 0, pitch: 0, roll: 0 } });

/** La lengua bífida que entra y sale (huele): se alarga del todo cada medio segundo. */
function lengua(p: PoseSerpiente, t: number): void {
  const k = Math.max(0, Math.sin(TAU * 2 * t));
  p.escala["lengua"] = [1, 1, 1 + 2.2 * k];
  p.giro["lengua"] = [0.25 * Math.sin(TAU * 6 * t) * k, 0, 0];
}

/** Alza la cabeza `alto` rad y deja el resto del cuerpo tendido (los primeros tramos devuelven el cabeceo). */
function alzaCabeza(p: PoseSerpiente, alto: number, tramos = 3): void {
  p.cuerpo.pitch = -alto;
  for (let j = 0; j < tramos; j++) {
    const c = p.giro[tramoId(j)] ?? [0, 0, 0];
    p.giro[tramoId(j)] = [c[0] + alto / tramos, c[1], c[2]];
  }
}

/** Los gestos de la librería: nadar y andar (reptar) ondulando, comer, alerta y calma. */
export function gestoSerpiente(g: GestoId, t: number, hz = 0.25): PoseSerpiente {
  const p = vacia();
  switch (g) {
    case "nadar":
      ondula(p.giro, t, 0.2, hz * 2);
      break;
    case "comer":
      // Traga la presa entera, cabeza primero: la boca muy abierta, la mandíbula que «camina» sobre ella.
      p.giro["mandibula"] = [0.3 + 0.2 * Math.sin(TAU * 0.6 * t), 0, 0];
      ondula(p.giro, t, 0.06, 0.15, 0.8, 4);
      break;
    case "alerta":
      ondula(p.giro, 0.3, 0.1, 0, 1);
      alzaCabeza(p, 0.45);
      lengua(p, t);
      break;
    case "calma":
      enrosca(p.giro, 1.6, 2);
      p.giro["mandibula"] = [0, 0, 0];
      break;
    default:
      // Andar, correr, trepar: reptar ondulando, más despacio que al nadar.
      ondula(p.giro, t, 0.16, hz * 1.4);
      break;
  }
  return p;
}

/** Las acciones de las conductas (conductas-poses.ts) para una serpiente. */
export function accionSerpiente(a: AccionExtra, t: number): PoseSerpiente {
  switch (a) {
    case "dormir":
    case "tumbado":
    case "incubar":
    case "quieto":
      // Enroscada y quieta; sin párpados, los ojos abiertos.
      return gestoSerpiente("calma", t);
    case "luchar": {
      // Constricción (o la bola de apareamiento): se enrolla apretada desde el cuello, vuelta sobre vuelta.
      const p = vacia();
      enrosca(p.giro, 2.2, 3, 0.1);
      p.giro["mandibula"] = [0.15, 0, 0];
      return p;
    }
    case "morder":
    case "abalanzarse":
    case "embestir": {
      // Se carga en S con la cabeza alzada y lanza el mordisco: el cuello se estira y la boca se abre.
      const p = vacia();
      const f = (t % 2) / 2;
      const s = f < 0.75 ? 1 : 1 - (f - 0.75) / 0.25;
      for (let j = 1; j < 7; j++) p.giro[tramoId(j)] = [0, (j % 2 ? 1 : -1) * 0.7 * s, 0];
      ondula(p.giro, 0, 0.08, 0, 1, 7);
      alzaCabeza(p, 0.3 * s);
      p.giro["mandibula"] = [f < 0.75 ? 0.05 : 0.5, 0, 0];
      return p;
    }
    case "amenaza":
    case "escupir": {
      // A la defensiva: enroscada en bola, la cabeza alzada y la boca abierta, bufando.
      const p = vacia();
      enrosca(p.giro, 1.8, 4, 0.06);
      alzaCabeza(p, 0.5, 4);
      p.giro["mandibula"] = [0.35 + 0.05 * Math.sin(TAU * 3 * t), 0, 0];
      return p;
    }
    case "excavar": {
      // Se entierra en el barro: ondula despacio con la cabeza baja.
      const p = gestoSerpiente("andar", t * 0.5);
      p.cuerpo.pitch = 0.15;
      return p;
    }
    case "poner": {
      // El parto: tendida, la cola se arquea y se mueve despacio.
      const p = vacia();
      ondula(p.giro, t, 0.08, 0.1, 0.8);
      for (let j = TRAMOS - 10; j < TRAMOS; j++) p.giro[tramoId(j)] = [-0.05 * Math.sin(TAU * 0.3 * t), p.giro[tramoId(j)]![1] + 0.12, 0];
      return p;
    }
    case "saltar":
    case "coletazo":
      return gestoSerpiente("nadar", t);
    case "erguido":
    case "vibrar":
      return gestoSerpiente("alerta", t);
    default:
      return gestoSerpiente("calma", t);
  }
}
