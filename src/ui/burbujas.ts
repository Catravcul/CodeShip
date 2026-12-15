import "./burbujas.css";

/**
 * LAS BURBUJAS DE DIÁLOGO DE LOS OFANIM (D167; docs/design/santuario8-sol.md §4): cada una sale de quien habla hacia
 * quien escucha, unida a él por un hilo fino, con su nombre y el hilo de pensamiento que la dice. Un mismo individuo
 * habla a la vez en varias burbujas, todas del color de sus iris: así se ve que es uno solo aunque parezca varios.
 * Un fondo de divs que se reutilizan (nada se crea por fotograma).
 */
export interface BurbujaEnPantalla {
  /** Dónde está quien habla y dónde va la burbuja (su centro, ya repartida con `repartir`), px. */
  readonly desde: { readonly x: number; readonly y: number };
  readonly en: { readonly x: number; readonly y: number };
  readonly voz: string;
  readonly hilo: number;
  readonly texto: string;
  /** Color de sus iris (hex). */
  readonly color: number;
  /** 0–1: las lejanas se ven más tenues. */
  readonly opacidad: number;
}

/** Lo que mide una burbuja (estimado del texto: así la colocación no lee el DOM). */
export function tamanoBurbuja(texto: string): { readonly w: number; readonly h: number } {
  const w = Math.min(ANCHO, Math.max(70, texto.length * 5.8 + 16));
  const lineas = Math.ceil((texto.length * 5.8) / (w - 16));
  return { w, h: 22 + lineas * 13 };
}
const ANCHO = 132;

/**
 * Coloca las burbujas sin que se pisen: cada una sale de quien habla en la dirección de quien escucha (`en` da esa
 * dirección), a `lejos` px, y luego se apartan unas de otras; quedan entre `arriba` y `abajo` (el HUD y el mando).
 * Puro: devuelve los centros (undefined: no cabe).
 */
export function repartir(items: readonly Pick<BurbujaEnPantalla, "desde" | "en" | "texto">[], w: number, arriba: number, abajo: number, lejos = 80): ({ x: number; y: number } | undefined)[] {
  const puestas: { x: number; y: number; w: number; h: number }[] = [];
  const libre = (x: number, y: number, bw: number, bh: number) =>
    x - bw / 2 >= 4 && x + bw / 2 <= w - 4 && y - bh / 2 >= arriba && y + bh / 2 <= abajo && puestas.every((q) => Math.abs(q.x - x) >= (q.w + bw) / 2 + 3 || Math.abs(q.y - y) >= (q.h + bh) / 2 + 3);
  return items.map((it) => {
    const t = tamanoBurbuja(it.texto);
    let dx = it.en.x - it.desde.x, dy = it.en.y - it.desde.y;
    const l = Math.hypot(dx, dy);
    [dx, dy] = l < 1 ? [0, -1] : [dx / l, dy / l];
    const x0 = Math.max(t.w / 2 + 4, Math.min(w - t.w / 2 - 4, it.desde.x + dx * lejos));
    const y0 = Math.max(arriba + t.h / 2, Math.min(abajo - t.h / 2, it.desde.y + dy * lejos * 0.7 - 20));
    // The wanted spot, else the nearest free one round it (a spiral of rings): greedy, in order, never on another.
    let p: { x: number; y: number } | undefined;
    busca: for (let r = 0; r <= 600; r += 10) {
      const n = r === 0 ? 1 : Math.max(8, Math.round(r / 6));
      for (let k = 0; k < n; k++) {
        const a = Math.atan2(dy, dx) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * ((2 * Math.PI) / n);
        const x = x0 + Math.cos(a) * r, y = y0 + Math.sin(a) * r * 0.6;
        if (libre(x, y, t.w, t.h)) {
          p = { x, y };
          break busca;
        }
      }
    }
    // No room left on screen: this one is not shown (the caller puts the first thread of each speaker first).
    if (p) puestas.push({ ...p, w: t.w, h: t.h });
    return p;
  });
}

export class Burbujas {
  private readonly el: HTMLElement;
  private readonly pool: { readonly b: HTMLElement; readonly linea: HTMLElement; readonly nombre: HTMLElement; readonly texto: HTMLElement }[] = [];

  constructor(root: HTMLElement) {
    this.el = document.createElement("div");
    this.el.className = "sol-burbujas";
    this.el.setAttribute("aria-live", "off");
    root.appendChild(this.el);
  }

  /** Where each bubble (its speaker and thread) was drawn last: they glide to their new spot instead of jumping. */
  private readonly antes = new Map<string, { x: number; y: number }>();

  private ultima = 0;

  mostrar(items: readonly BurbujaEnPantalla[]): void {
    const ahora = performance.now();
    // They glide at the same speed whatever the frame rate.
    const k = this.ultima ? 1 - Math.exp(-(ahora - this.ultima) / 90) : 1;
    this.ultima = ahora;
    while (this.pool.length < items.length) {
      const linea = document.createElement("div");
      linea.className = "sol-hilo";
      const b = document.createElement("div");
      b.className = "sol-burbuja";
      const nombre = document.createElement("b");
      const texto = document.createElement("span");
      b.append(nombre, texto);
      this.el.append(linea, b);
      this.pool.push({ b, linea, nombre, texto });
    }
    if (!items.length) this.antes.clear();
    this.pool.forEach((p, i) => {
      const it = items[i];
      p.b.hidden = p.linea.hidden = !it;
      if (!it) return;
      const color = `#${it.color.toString(16).padStart(6, "0")}`;
      const key = `${it.voz}/${it.hilo}`;
      const prev = this.antes.get(key);
      const en = prev ? { x: prev.x + (it.en.x - prev.x) * k, y: prev.y + (it.en.y - prev.y) * k } : { ...it.en };
      this.antes.set(key, en);
      p.b.style.transform = `translate(${Math.round(en.x)}px, ${Math.round(en.y)}px) translate(-50%, -50%)`;
      p.b.style.width = `${tamanoBurbuja(it.texto).w}px`;
      p.b.style.borderColor = color;
      p.b.style.opacity = String(it.opacidad);
      const quien = `${it.voz} · hilo ${it.hilo + 1}`;
      if (p.nombre.textContent !== quien) p.nombre.textContent = quien;
      p.nombre.style.color = color;
      if (p.texto.textContent !== it.texto) p.texto.textContent = it.texto;
      const dx = en.x - it.desde.x, dy = en.y - it.desde.y;
      p.linea.style.width = `${Math.round(Math.hypot(dx, dy))}px`;
      p.linea.style.transform = `translate(${Math.round(it.desde.x)}px, ${Math.round(it.desde.y)}px) rotate(${Math.atan2(dy, dx)}rad)`;
      p.linea.style.background = color;
      p.linea.style.opacity = String(it.opacidad * 0.7);
    });
  }

  set visible(v: boolean) {
    this.el.hidden = !v;
  }
}
