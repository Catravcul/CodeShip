import type { Ofan, Vec3 } from "./ofan";

/**
 * LA MENTE POR HILOS (D167; docs/design/santuario8-sol.md §4): un ofan piensa varias cosas en paralelo, un hilo por cada
 * anillo de ojos y otro por el ojo central. Cada hilo lleva su tema y su ritmo, y avanza por su cuenta. Al charlar en
 * grupo (`charla`), cada hilo habla con alguien distinto a la vez: todos hablan a la vez y en varias direcciones, como si
 * cada uno fuera varias personas, aunque es un solo individuo (todas sus burbujas llevan su misma voz). Ficción.
 */

export type TemaId = "edificio" | "memoria" | "compasion" | "paciencia" | "amistad" | "autocuidado" | "constancia" | "valor" | "razonamiento" | "acogida";

export interface Hilo {
  readonly indice: number;
  /** Lo que lo sostiene: el ojo central o el anillo `i`. */
  readonly de: "central" | number;
  readonly tema: TemaId;
  /** Segundos que dura cada pensamiento de este hilo. */
  readonly periodo: number;
  readonly fase: number;
}

export interface Mente {
  readonly hilos: readonly Hilo[];
}

/** Una mente para `f`: un hilo por anillo y uno por el ojo central, cada uno con su tema (sin repetir) y su ritmo. */
export function menteDe(f: Ofan, temas: readonly TemaId[], semilla = 0): Mente {
  const n = f.anillos.length + 1;
  return {
    hilos: Array.from({ length: n }, (_, i): Hilo => ({
      indice: i,
      de: i === 0 ? "central" : i - 1,
      tema: temas[(i + semilla) % temas.length]!,
      periodo: 4.5 + ((i * 1.7 + semilla * 0.9) % 3),
      fase: (i * 2.3 + semilla * 1.1) % 5,
    })),
  };
}

/** El número de pensamiento de un hilo en el instante `t`. */
export const pasoHilo = (h: Hilo, t: number): number => Math.floor((t + h.fase) / h.periodo);

/** Lo que piensa cada hilo ahora: todos a la vez, cada uno lo suyo. */
export function pensamientos(m: Mente, t: number, frases: Readonly<Record<TemaId, readonly string[]>>): readonly { readonly hilo: Hilo; readonly texto: string }[] {
  return m.hilos.map((h) => {
    const fs = frases[h.tema];
    return { hilo: h, texto: fs[pasoHilo(h, t) % fs.length] ?? "" };
  });
}

/** Quien charla: su id, dónde está y su mente (`hilos`: cuántos tienen energía ahora, domain/motor.ts). */
export interface Hablante {
  readonly id: string;
  readonly pos: Vec3;
  readonly mente: Mente;
  readonly hilos?: number;
}

/** Una burbuja de diálogo: quién habla (`voz`, siempre el mismo individuo), con qué hilo, a quién y hacia dónde. */
export interface Burbuja {
  readonly voz: string;
  readonly hilo: number;
  /** El id de quien escucha, o «fuera» (piensa en voz alta hacia el entorno). */
  readonly hacia: string;
  /** Hacia dónde sale (unitario, desde el hablante). */
  readonly dir: Vec3;
  readonly texto: string;
  readonly tema: TemaId;
}

const unit = (a: Vec3, b: Vec3): Vec3 => {
  const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
  const l = Math.hypot(d.x, d.y, d.z) || 1;
  return { x: d.x / l, y: d.y / l, z: d.z / l };
};

/**
 * La charla de un grupo en el instante `t`: TODOS hablan a la vez; cada uno con varios hilos (hasta `maxPorVoz`, al
 * menos 2), cada hilo hacia alguien distinto del grupo (y hacia `invitado`, si está cerca: Doménica) y, si le sobran
 * hilos, hacia fuera (desde el centro del grupo hacia él y más allá).
 */
export function charla(grupo: readonly Hablante[], t: number, frases: Readonly<Record<TemaId, readonly string[]>>, invitado?: { readonly id: string; readonly pos: Vec3 }, maxPorVoz = 3): readonly Burbuja[] {
  const c = grupo.reduce((s, h) => ({ x: s.x + h.pos.x / grupo.length, y: s.y + h.pos.y / grupo.length, z: s.z + h.pos.z / grupo.length }), { x: 0, y: 0, z: 0 });
  const out: Burbuja[] = [];
  // Several threads of the group can be on the same theme at once: each says something different.
  const dichas = new Set<string>();
  grupo.forEach((h, rank) => {
    const otros: { readonly id: string; readonly pos: Vec3 }[] = grupo.filter((o) => o.id !== h.id);
    // Each one starts its round with another listener, so every member is spoken to at once.
    const oyentes = [...otros.slice(rank % Math.max(1, otros.length)), ...otros.slice(0, rank % Math.max(1, otros.length))];
    if (invitado) oyentes.unshift(invitado);
    // At least two at once; one at most thinks aloud outwards (the rest go to someone each).
    const vivos = h.mente.hilos.slice(0, Math.min(oyentes.length + 1, Math.max(2, Math.min(h.hilos ?? h.mente.hilos.length, maxPorVoz))));
    vivos.forEach((hilo, j) => {
      const o = oyentes[j];
      const fuera = !o;
      const dir = o ? unit(h.pos, o.pos) : unit(c, h.pos);
      const tema: TemaId = o && invitado && o.id === invitado.id ? "acogida" : hilo.tema;
      const fs = frases[tema];
      let k = pasoHilo(hilo, t) + rank;
      for (let n = 0; n < fs.length && dichas.has(fs[k % fs.length]!); n++) k++;
      const texto = fs[k % fs.length] ?? "";
      dichas.add(texto);
      out.push({ voz: h.id, hilo: hilo.indice, hacia: fuera ? "fuera" : o.id, dir, texto, tema });
    });
  });
  return out;
}
