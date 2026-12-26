import type { Level } from "@modules/levels/domain/level";
import { FIRST_LEVEL } from "@modules/levels/data/levels";
import { ESCENARIOS } from "@modules/levels/data/escenarios";
import type { StartChoice, StartSaves } from "./start-screen";
import { barraHtml, cabeceraHtml, conectarMarco, type PaginaMenu } from "./marco";
import { GLIFO } from "./iconos-menu";
import { PORTADAS } from "./loading-pictures";
import { pictureHtml } from "./imagenes-menu";
import "./portada.css";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** «Hace 2 h», «Hace 3 días»; the date itself goes in its title. */
export function hace(iso: string, ahora = Date.now()): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "Fecha desconocida";
  const min = Math.max(0, Math.round((ahora - t) / 60_000));
  if (min < 1) return "Ahora mismo";
  if (min < 60) return `Hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `Hace ${h} h`;
  const d = Math.round(h / 24);
  return `Hace ${d} ${d === 1 ? "día" : "días"}`;
}
const fecha = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

/**
 * The protagonists of a new story, with the epithets of Berón's design (docs/design/referencias/menus/historia.jpg;
 * their pictures, public/portada/). Only Doménica's campaign exists (D168: it starts in the 8, the Sun); the others say
 * so with their lock.
 */
export const PROTAGONISTAS = [
  { id: "domenica", nombre: "Doménica", lema: "La observadora", glifo: GLIFO.ojo, campana: true },
  { id: "kushal", nombre: "Kushal", lema: "El silencioso", glifo: GLIFO.estrella, campana: false },
  { id: "nevaeh", nombre: "Nevaeh", lema: "La magnate", glifo: GLIFO.espiral, campana: false },
] as const;

const SIN_CAMPANA = "Su campaña aún no existe";

/** A kept game's picture: the design's for the earth and the air, the area's own cover (loading-pictures.ts) for the others. */
function miniatura(level: Level | undefined): string {
  const base = `${import.meta.env.BASE_URL}portada/`;
  if (level?.id === "terrestre") return `${base}modo-simulacion.webp`;
  if (level?.id === "aereo") return `${base}mini-aire.webp`;
  if (level?.id === "marino") return `${base}mini-agua.webp`;
  const svg = level && PORTADAS[level.id as keyof typeof PORTADAS]?.[0]?.svg.trim();
  return svg ? `data:image/svg+xml,${encodeURIComponent(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '))}` : `${base}mini-hielo.webp`;
}

/**
 * LA PÁGINA DE HISTORIA (Berón 2026-12-26: «las partidas a la página de historia»; su diseño,
 * docs/design/referencias/menus/historia.jpg; docs/design/portada.md). Se elige protagonista (en escritorio, los tres a
 * la izquierda del cuadro; en el móvil, de uno en uno con flechas) y, debajo, las partidas guardadas de este
 * dispositivo, la más nueva primero, cada una con «Continuar» y «Borrar» (confirmado aquí, nunca `window.confirm`), y las
 * que no se pueden seguir, con su porqué (docs/design/partidas.md). «Nueva Aventura» empieza la de Doménica (en el 8, el
 * Sol, D168), que se guarda sola en la ranura libre sin tocar las guardadas; Kushal y Nevaeh, con su candado hasta que
 * tengan campaña.
 */
export class Historia {
  readonly el: HTMLElement;
  private readonly cuerpo: HTMLElement;
  private elegido: (typeof PROTAGONISTAS)[number]["id"] = "domenica";
  /** The slot whose deletion is being confirmed. */
  private confirmando: string | undefined;

  private readonly cerrarAjustes: () => void;

  constructor(
    root: HTMLElement,
    private readonly levels: readonly Level[],
    private readonly saves: StartSaves,
    private readonly play: (level: Level, choice: StartChoice) => void,
    ir: (p: Exclude<PaginaMenu, "catalogos">) => void,
  ) {
    this.el = document.createElement("div");
    this.el.className = "pg-pagina historia hidden";
    this.el.setAttribute("role", "dialog");
    this.el.setAttribute("aria-label", "Historia: partidas guardadas y protagonistas");
    this.el.innerHTML = `${cabeceraHtml("historia")}<main class="hs-cuerpo"></main>${barraHtml("historia")}`;
    this.cuerpo = this.el.querySelector(".hs-cuerpo")!;
    root.appendChild(this.el);
    this.cerrarAjustes = conectarMarco(this.el, ir);
    this.cuerpo.addEventListener("click", (e) => this.clic(e.target as HTMLElement));
  }

  get visible(): boolean {
    return !this.el.classList.contains("hidden");
  }

  open(): void {
    this.confirmando = undefined;
    this.render();
    this.el.classList.remove("hidden");
    document.body.classList.add("in-start");
    this.el.scrollTop = 0;
  }

  hide(): void {
    this.cerrarAjustes();
    this.el.classList.add("hidden");
  }

  close(): void {
    this.el.remove();
  }

  private nivel(n: number): Level | undefined {
    return this.levels.find((l) => l.number === n);
  }

  private nombreNivel(n: number): string {
    return this.nivel(n)?.name ?? `Santuario ${n}`;
  }

  private render(): void {
    const { slots, problems } = this.saves.list();
    const latest = slots.find((s) => !this.saves.why(s));
    const borrar = (id: string, what: string) => `<button class="hs-borrar" data-del="${esc(id)}" aria-label="Borrar ${esc(what)}">${GLIFO.papelera}<span>Borrar</span></button>`;
    const confirmar = (id: string, what: string) =>
      `<article class="hs-partida confirmando" data-slot="${esc(id)}"><p class="hs-confirmar" role="alert"><b aria-hidden="true">⚠</b> ¿Borrar ${esc(what)}? No se puede deshacer.</p><div class="hs-acciones"><button class="hs-borrar hs-borrar-si" data-del-yes="${esc(id)}" aria-label="Sí, borrar ${esc(what)}">Borrar</button><button class="hs-borrar hs-borrar-no" data-del-no aria-label="No borrar">Cancelar</button></div></article>`;
    const filas = slots.map((s) => {
      const what = `la partida ${s.id}`;
      if (this.confirmando === s.id) return confirmar(s.id, what);
      const why = this.saves.why(s);
      const lock = why ? `<i class="pg-candado"><b aria-hidden="true">⊘</b> ${esc(why)}</i>` : "";
      const nueva = s.id === latest?.id ? ` <em>La más reciente</em>` : "";
      return `<article class="hs-partida${why ? " bloqueada" : ""}" data-slot="${esc(s.id)}"><img class="hs-mini" src="${miniatura(this.nivel(s.level))}" alt="" width="190" height="115" /><div class="hs-info"><b>Partida ${esc(s.id)} · ${esc(this.nombreNivel(s.level))}${nueva}</b><small>Día ${s.boardDay} · ${esc(s.summary.vehicle)} · ${esc(s.summary.place)}</small><span title="Guardada el ${esc(fecha(s.savedAt))}">${esc(hace(s.savedAt))}</span>${lock}</div><div class="hs-acciones"><button class="hs-continuar" data-load="${esc(s.id)}" aria-label="Continuar ${esc(what)}"${why ? " disabled" : ""}><span>Continuar</span>${GLIFO.siguiente}</button>${borrar(s.id, what)}</div></article>`;
    });
    const rotas = problems.map((p) => {
      const what = p.id === "antigua" ? "la partida antigua" : `la partida ${p.id}`;
      if (this.confirmando === p.id) return confirmar(p.id, what);
      return `<article class="hs-partida bloqueada" data-slot="${esc(p.id)}"><div class="hs-info"><b>${p.id === "antigua" ? "Partida antigua" : `Partida ${esc(p.id)}`}${p.level ? ` · ${esc(this.nombreNivel(p.level))}` : ""}</b>${p.savedAt ? `<span title="Guardada el ${esc(fecha(p.savedAt))}">${esc(hace(p.savedAt))}</span>` : ""}<i class="pg-candado"><b aria-hidden="true">⊘</b> ${esc(p.text)}</i></div><div class="hs-acciones">${borrar(p.id, what)}</div></article>`;
    });
    const libre = this.saves.freeSlot();
    const p = PROTAGONISTAS.find((q) => q.id === this.elegido)!;
    const personaje = (q: (typeof PROTAGONISTAS)[number]) => {
      const on = q.id === this.elegido;
      return `<button class="hs-personaje${on ? " on" : ""}" data-personaje="${q.id}" aria-pressed="${on}" aria-label="${esc(q.nombre)}, ${esc(q.lema.toLowerCase())}${q.campana ? "" : ` (${SIN_CAMPANA})`}">${q.glifo}<span><b>${esc(q.nombre)}</b><small>${esc(q.lema)}</small></span>${on ? `<i aria-hidden="true">${GLIFO.siguiente}</i>` : ""}</button>`;
    };
    const ayuda = !p.campana
      ? `⊘ ${SIN_CAMPANA}: por ahora solo se juega la historia de Doménica.`
      : libre
        ? `Se guarda sola en la ranura ${esc(libre)}; las guardadas no se tocan.`
        : "Las ranuras están llenas: esta partida no se guardará (borra una para guardarla).";
    this.cuerpo.innerHTML = `
      <section class="hs-heroe" aria-label="Elige protagonista">
        <div class="hs-fondo">${pictureHtml("historia", 'class="hs-arte" alt="" width="1672" height="941" fetchpriority="high"', "fondo-historia")}</div>
        ${/* Lazy: hidden in the desktop design, it is not downloaded there. */ pictureHtml(`retrato-${p.id}`, `class="hs-retrato" alt="${esc(p.nombre)}" width="460" height="620" loading="lazy"`)}
        <div class="hs-intro"><h1>Historia</h1><p>Elige a tu protagonista y continúa tu aventura en un mundo lleno de misterios y posibilidades.</p></div>
        <div class="hs-personajes" role="group" aria-label="Protagonistas">${PROTAGONISTAS.map(personaje).join("")}</div>
        <button class="hs-flecha hs-antes" data-paso="-1" aria-label="Protagonista anterior">${GLIFO.anterior}</button><button class="hs-flecha hs-despues" data-paso="1" aria-label="Protagonista siguiente">${GLIFO.siguiente}</button>
        <div class="hs-puntos" aria-hidden="true">${PROTAGONISTAS.map((q) => `<i${q.id === p.id ? ' class="on"' : ""}></i>`).join("")}</div>
      </section>
      <section class="hs-guardadas mc-panel" aria-labelledby="hs-guardadas-t">
        <h2 class="pg-seccion" id="hs-guardadas-t">Partidas guardadas</h2>
        <div class="hs-lista">${[...filas, ...rotas].join("") || `<p class="pg-ayuda hs-ninguna">Todavía no hay ninguna partida guardada en este dispositivo.</p>`}</div>
        <div class="hs-barra"><button class="mc-oro hs-crear" data-crear aria-label="Nueva aventura con ${esc(p.nombre)}"${p.campana ? "" : " disabled"}>${GLIFO.brujula}<span>Nueva Aventura</span></button><small class="pg-ayuda">${ayuda}</small></div>
      </section>
      <footer class="pg-pie"><span>Tu historia continúa…</span></footer>`;
  }

  private elegir(id: string | undefined, foco: string): void {
    this.elegido = id as typeof this.elegido;
    this.render();
    this.cuerpo.querySelector<HTMLElement>(foco)?.focus({ preventScroll: true });
  }

  private clic(t: HTMLElement): void {
    const b = t.closest<HTMLButtonElement>("button");
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.personaje) return this.elegir(d.personaje, `[data-personaje="${d.personaje}"]`);
    if (d.paso) {
      const n = PROTAGONISTAS.length;
      const i = PROTAGONISTAS.findIndex((q) => q.id === this.elegido);
      return this.elegir(PROTAGONISTAS[(i + Number(d.paso) + n) % n]!.id, `[data-paso="${d.paso}"]`);
    }
    if (d.load) {
      const slot = this.saves.list().slots.find((s) => s.id === d.load);
      const level = slot && !this.saves.why(slot) ? this.levels.find((l) => l.number === slot.level) : undefined;
      if (slot && level) this.play(level, { kind: "continuar", slot });
      return;
    }
    if (d.crear !== undefined) {
      // D168: Doménica's story starts in the 8, the Sun, at its first escenario.
      const level = this.levels.find((l) => l.id === FIRST_LEVEL);
      const e = ESCENARIOS.find((x) => x.nivel === FIRST_LEVEL);
      if (level) this.play(level, { kind: "nueva", fresh: true, ...(e ? { escenario: e } : {}) });
      return;
    }
    if (d.del) this.confirmando = d.del;
    else if (d.delYes) {
      this.saves.remove(d.delYes);
      this.confirmando = undefined;
    } else if (d.delNo !== undefined) this.confirmando = undefined;
    else return;
    this.render();
    this.cuerpo.querySelector<HTMLElement>(this.confirmando ? "[data-del-no]" : ".hs-crear")?.focus({ preventScroll: true });
  }
}
