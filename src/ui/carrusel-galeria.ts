/**
 * THE GALLERIES' NAME STRIP (Berón 2026-12-25: «las galerías deben permitirme navegar rápidamente de uno a otro, puede ser
 * con un carrusel horizontal al pie de página con nombres de los integrantes»). Common to the animals' (morfologia-galeria),
 * the humans' (personas-galeria) and the buildings' (edificios-galeria) galleries: every member's name in one row along the
 * bottom of the screen that slides with the finger; a tap goes straight to that one, and the current one stays centred.
 *
 * It sets `--carrusel-alto` on the page (its height in px), so a gallery's own bottom rows sit just over it:
 * `bottom: calc(var(--carrusel-alto, 0px) + 8px)`.
 */
export interface CarruselGaleria {
  readonly el: HTMLElement;
  /** Marks the current one (and slides it into the middle). */
  marcar(i: number): void;
  /** New names (a filter changed the list); `i` the current one. */
  poner(nombres: readonly string[], i: number): void;
}

const CSS = `
.cg-pie{position:fixed;left:0;right:0;bottom:0;z-index:4;background:#0b1117e8;border-top:1px solid #ffffff18;padding:6px 8px calc(6px + env(safe-area-inset-bottom))}
.cg-fila{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}
.cg-fila::-webkit-scrollbar{display:none}
.cg-fila button{flex:0 0 auto;scroll-snap-align:center;min-height:40px;max-width:200px;padding:0 12px;border-radius:20px;border:1px solid #ffffff28;background:#16202b;color:#eef2f5;font-size:14px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cg-fila button.on{background:#e8a33a;color:#1a1a1a;border-color:#e8a33a;font-weight:600}
`;

export function carruselGaleria(nombres: readonly string[], actual: number, elegir: (i: number) => void): CarruselGaleria {
  if (!document.getElementById("cg-css")) {
    const css = Object.assign(document.createElement("style"), { id: "cg-css", textContent: CSS });
    document.head.appendChild(css);
  }
  const el = document.createElement("nav");
  el.className = "cg-pie";
  el.ariaLabel = "Ir a otro";
  const fila = document.createElement("div");
  fila.className = "cg-fila";
  el.appendChild(fila);
  document.body.appendChild(el);
  let botones: HTMLButtonElement[] = [];
  let cur = -1;
  const alto = (): void => document.documentElement.style.setProperty("--carrusel-alto", `${Math.round(el.getBoundingClientRect().height)}px`);

  const marcar = (i: number): void => {
    botones[cur]?.classList.remove("on");
    cur = i;
    const b = botones[i];
    if (!b) return;
    b.classList.add("on");
    // Centred in the row without moving the page.
    fila.scrollTo({ left: b.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  };
  const poner = (ns: readonly string[], i: number): void => {
    fila.innerHTML = "";
    cur = -1;
    botones = ns.map((n, k) => {
      const b = Object.assign(document.createElement("button"), { textContent: n, title: n });
      b.onclick = () => elegir(k);
      fila.appendChild(b);
      return b;
    });
    marcar(i);
    alto();
  };
  poner(nombres, actual);
  addEventListener("resize", alto);
  return { el, marcar, poner };
}
