import type { GestoId, Hueso, Morfologia, V3 } from "./tipos";

/**
 * LOS GESTOS DEL PLAN «SEGMENTADO» (T64, `santuario2.ts`): la hydra, el tardígrado, la hallucigenia, el isópodo gigante
 * y el rape abisal. Como los demás gestos (`gestos.ts`), funciones puras del tiempo que dan el giro de cada hueso desde
 * su reposo (`gestos.ts` los deja dentro de su rango).
 *
 * Real: los lobópodos y los isópodos andan con una onda metacrónica que corre de atrás adelante, cada pata a
 * contratiempo de su pareja (Manton 1977, «The Arthropoda»); los peces nadan ondulando el cuerpo con la amplitud que
 * crece hacia la cola (Gray 1933); la hydra mece la columna y los tentáculos, y al comer abre la boca y los tentáculos
 * se curvan hacia ella (Loomis 1955). Los ritmos, los de la especie (`movimiento.pasoHz`), ralentizados para verse.
 */
type Put = (id: string, d: V3) => void;
interface Cuerpo {
  y: number;
  pitch: number;
  roll: number;
}

const TAU = Math.PI * 2;

/** El tramo `i` de una cadena de apéndice (`pata-0-der-1` → 1); la base de su cadena (`pata-0-der`). */
const tramo = (id: string): { base: string; i: number } | undefined => {
  const m = /^(.*)-(\d+)$/.exec(id);
  return m ? { base: m[1]!, i: Number(m[2]) } : undefined;
};

export function gestoSegmentado(m: Morfologia, g: GestoId, t: number, put: Put, escala: Record<string, V3>, cuerpo: Cuerpo): void {
  const hz = Math.min(1.2, m.movimiento.pasoHz?.valor ?? 0.6);
  const ph = TAU * hz * t;
  const de = (r: Hueso["rol"]): Hueso[] => m.esqueleto.filter((h) => h.rol === r);
  const segs = de("segmento").filter((h) => h.rango);
  const n = Math.max(1, segs.length);
  // La hydra crece hacia arriba (+y): se mece con x y z; los demás van tendidos (−z): ondulan en y (de lado) y en x.
  const vertical = segs.some((h) => h.indice === 1 && h.en[1] !== 0);
  const patas = de("falsa-pata");
  const tentaculos = de("tentaculo").filter((h) => h.rango);
  const bocas = m.esqueleto.filter((h) => (h.rol === "mandibula" || h.rol === "mandibula-insecto") && h.rango);
  const aletas = de("membrana");
  const cola = de("aleta-caudal");
  const esca = de("esca");
  /** Las patas en onda metacrónica: el primer tramo da el paso (x), el resto acompaña; cada lado a contratiempo. */
  const andar = (amp: number, hzK = 1): void => {
    for (const h of patas) {
      const q = tramo(h.id);
      if (!q) continue;
      const fase = TAU * hz * hzK * t - (h.indice ?? 0) * 0.9 + (h.lado < 0 ? Math.PI : 0);
      put(h.id, q.i === 0 ? [amp * Math.sin(fase), 0, 0.15 * amp * Math.max(0, Math.cos(fase))] : [0.3 * amp * Math.max(0, Math.cos(fase)), 0, 0]);
    }
  };
  /** Los tentáculos se mecen en el agua, la onda corriendo a la punta. */
  const mecer = (amp: number, hzK = 1, curva = 0): void => {
    for (const h of tentaculos) {
      const q = tramo(h.id);
      const i = q?.i ?? 0;
      put(h.id, [curva + amp * Math.sin(TAU * hz * hzK * t - i * 0.7 + (h.indice ?? 0) * 1.3), 0.5 * amp * Math.cos(TAU * hz * hzK * 0.7 * t - i * 0.5 + (h.indice ?? 0)), 0]);
    }
  };
  /** El tronco: una onda de la cabeza a la cola que crece hacia atrás (de lado si va tendido). */
  const ondular = (amp: number, hzK = 1): void => {
    segs.forEach((h, j) => {
      const k = 0.3 + 0.7 * (j / n);
      const s = amp * k * Math.sin(TAU * hz * hzK * t - (1.2 * TAU * j) / n);
      put(h.id, vertical ? [s, 0, 0.6 * amp * k * Math.cos(TAU * hz * hzK * t - j)] : [0.25 * s, s, 0]);
    });
    for (const h of cola) put(h.id, [0, 2.2 * amp * Math.sin(TAU * hz * hzK * t - 1.2 * TAU), 0]);
  };
  const respira = (k: number): void => {
    for (const h of segs) escala[h.id] = [1 + k * Math.sin(ph * 0.5), 1 + k * Math.sin(ph * 0.5), 1];
  };
  const abre = (a: number): void => {
    for (const h of bocas) put(h.id, h.rol === "mandibula-insecto" ? [0, a * (h.lado < 0 ? -1 : 1), 0] : [a, 0, 0]);
  };
  switch (g) {
    case "nadar":
      ondular(vertical ? 0.08 : 0.16, 1.4);
      andar(0.5, 1.6);
      mecer(0.35, 1.2, vertical ? 0 : 0.2);
      for (const h of aletas) put(h.id, [0, 0, 0.45 * Math.sin(ph * 1.5)]);
      cuerpo.y = 0.05 * Math.sin(ph);
      break;
    case "andar":
      andar(0.45);
      ondular(vertical ? 0.15 : 0.05);
      mecer(0.15);
      break;
    case "comer": {
      // La boca se abre y se cierra; los tentáculos se doblan hacia ella.
      const a = Math.max(0, Math.sin(ph * 1.3));
      abre(0.6 * a);
      mecer(0.15, 1, vertical ? 0.4 : 0.3);
      if (!vertical && segs[0]) put(segs[0].id, [0.12, 0, 0]);
      break;
    }
    case "alerta":
      // La cabeza arriba (o la columna estirada), los tentáculos abiertos, la caña adelante.
      if (!vertical && segs[0]) put(segs[0].id, [-0.25, 0, 0]);
      put("cabeza", [-0.2, 0.25 * Math.sin(ph * 0.5), 0]);
      mecer(0.08, 2, -0.35);
      andar(0.1, 0.5);
      for (const h of esca) put(h.id, [0.35 * Math.sin(ph * 2), 0.3 * Math.cos(ph * 1.3), 0]);
      abre(0.1);
      break;
    case "calma":
    default:
      respira(0.04);
      mecer(0.12, 0.6);
      ondular(0.03, 0.5);
      for (const h of esca) put(h.id, [0.15 * Math.sin(ph * 0.7), 0.15 * Math.sin(ph * 0.4), 0]);
      for (const h of aletas) put(h.id, [0, 0, 0.15 * Math.sin(ph)]);
      break;
  }
}
