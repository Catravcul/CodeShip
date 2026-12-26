import type { Level } from "@modules/levels/domain/level";
import { FIRST_LEVEL } from "@modules/levels/data/levels";
import { ESCENARIOS } from "@modules/levels/data/escenarios";
import type { StartChoice, StartSaves } from "./start-screen";
import "./portada.css";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const when = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "fecha desconocida" : d.toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

/**
 * The protagonists of a new story (docs/design/plantilla-civilizacion.md «Historia»; their design sheets, received for
 * the template, as small pictures in public/portada/). Only Doménica's campaign exists (D168: it starts in the 8, the
 * Sun); the others say so with their lock.
 */
export const PROTAGONISTAS = [
  { id: "domenica", nombre: "Doménica", alt: "Hoja de diseño de Doménica: cabello púrpura, poncho y faldón tejidos, botas altas", campana: true },
  { id: "kushal", nombre: "Kushal", alt: "Hoja de diseño de Kushal, con gorro rojo", campana: false },
  { id: "nevaeh", nombre: "Nevaeh", alt: "Hoja de diseño de Nevaeh", campana: false },
] as const;

const SIN_CAMPANA = "Su campaña aún no existe";

/**
 * LA PÁGINA DE HISTORIA (Berón 2026-12-26: «las partidas a la página de historia»; la plantilla de Berón,
 * tools/civilizacion/, docs/design/portada.md). Arriba, las partidas guardadas de este dispositivo, la más nueva primero,
 * cada una con «Continuar» y «Borrar» (confirmado aquí, nunca `window.confirm`), y las que no se pueden seguir, con su
 * porqué (antes, el botón del disco bajo el engranaje de la página de santuarios: docs/design/partidas.md). Debajo, la fila
 * de protagonistas para una historia nueva: Doménica empieza la suya (en el 8, el Sol, D168), que se guarda sola en la
 * ranura libre sin tocar las guardadas; Kushal y Nevaeh, con su candado hasta que tengan campaña.
 */
export class Historia {
  readonly el: HTMLElement;
  private elegido: (typeof PROTAGONISTAS)[number]["id"] = "domenica";
  /** The slot whose deletion is being confirmed. */
  private confirmando: string | undefined;

  constructor(
    root: HTMLElement,
    private readonly levels: readonly Level[],
    private readonly saves: StartSaves,
    private readonly play: (level: Level, choice: StartChoice) => void,
    private readonly volver: () => void,
  ) {
    this.el = document.createElement("div");
    this.el.className = "pg-pagina historia hidden";
    this.el.setAttribute("role", "dialog");
    this.el.setAttribute("aria-label", "Historia: partidas guardadas y protagonistas");
    root.appendChild(this.el);
    this.el.addEventListener("click", (e) => this.clic(e.target as HTMLElement));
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
    this.el.classList.add("hidden");
  }

  close(): void {
    this.el.remove();
  }

  private nombreNivel(n: number): string {
    return this.levels.find((l) => l.number === n)?.name ?? `Santuario ${n}`;
  }

  private render(): void {
    const { slots, problems } = this.saves.list();
    const latest = slots.find((s) => !this.saves.why(s));
    const confirmar = (id: string, what: string) =>
      `<article class="hs-partida confirmando" data-slot="${esc(id)}"><p class="hs-confirmar" role="alert"><b aria-hidden="true">⚠</b> ¿Borrar ${esc(what)}? No se puede deshacer.</p><div class="hs-acciones"><button class="hs-borrar hs-borrar-si" data-del-yes="${esc(id)}" aria-label="Sí, borrar ${esc(what)}">Borrar</button><button class="hs-borrar-no" data-del-no aria-label="No borrar">Cancelar</button></div></article>`;
    const filas = slots.map((s) => {
      const what = `la partida ${s.id}`;
      if (this.confirmando === s.id) return confirmar(s.id, what);
      const why = this.saves.why(s);
      const lock = why ? `<i class="pg-candado"><b aria-hidden="true">⊘</b> ${esc(why)}</i>` : "";
      const nueva = s.id === latest?.id ? ` <em>La más reciente</em>` : "";
      return `<article class="hs-partida${why ? " bloqueada" : ""}" data-slot="${esc(s.id)}"><span class="hs-avatar" aria-hidden="true">${s.level}</span><div class="hs-info"><b>Partida ${esc(s.id)} · ${esc(this.nombreNivel(s.level))}${nueva}</b><small>Día ${s.boardDay} · ${esc(s.summary.vehicle)} · ${esc(s.summary.place)}</small><span>Guardada el ${esc(when(s.savedAt))}</span>${lock}</div><div class="hs-acciones"><button class="pg-primario hs-continuar" data-load="${esc(s.id)}" aria-label="Continuar ${esc(what)}"${why ? " disabled" : ""}>Continuar</button><button class="hs-borrar" data-del="${esc(s.id)}" aria-label="Borrar ${esc(what)}">Borrar</button></div></article>`;
    });
    const rotas = problems.map((p) => {
      const what = p.id === "antigua" ? "la partida antigua" : `la partida ${p.id}`;
      if (this.confirmando === p.id) return confirmar(p.id, what);
      return `<article class="hs-partida bloqueada" data-slot="${esc(p.id)}"><span class="hs-avatar" aria-hidden="true">?</span><div class="hs-info"><b>${p.id === "antigua" ? "Partida antigua" : `Partida ${esc(p.id)}`}${p.level ? ` · ${esc(this.nombreNivel(p.level))}` : ""}</b>${p.savedAt ? `<span>Guardada el ${esc(when(p.savedAt))}</span>` : ""}<i class="pg-candado"><b aria-hidden="true">⊘</b> ${esc(p.text)}</i></div><div class="hs-acciones"><button class="hs-borrar" data-del="${esc(p.id)}" aria-label="Borrar ${esc(what)}">Borrar</button></div></article>`;
    });
    const libre = this.saves.freeSlot();
    const p = PROTAGONISTAS.find((q) => q.id === this.elegido)!;
    const base = import.meta.env.BASE_URL;
    const carta = (q: (typeof PROTAGONISTAS)[number], i: number) => {
      const on = q.id === this.elegido;
      return `<button class="hs-personaje${on ? " on" : ""}${q.campana ? "" : " bloqueado"}" data-personaje="${q.id}" aria-pressed="${on}" aria-label="${esc(q.nombre)}${q.campana ? "" : ` (${SIN_CAMPANA})`}"><span class="hs-arte"><img src="${base}portada/${q.id}.jpg" alt="${esc(q.alt)}" loading="lazy" width="640" height="427" /><span class="hs-indice">0${i + 1}</span></span><span class="hs-meta"><b>${esc(q.nombre)}</b><small>${q.campana ? "Empieza en el Sol" : `⊘ ${SIN_CAMPANA}`}</small></span></button>`;
    };
    const ayuda = !p.campana
      ? `${SIN_CAMPANA}: por ahora solo se juega la historia de Doménica.`
      : libre
        ? `Una partida nueva de Doménica, que se guarda sola en la ranura ${esc(libre)}; las guardadas no se tocan.`
        : "Las ranuras están llenas: esta partida no se guardará (borra una para guardarla). Las guardadas no se tocan.";
    this.el.innerHTML = `
      <header class="pg-cabeza"><button class="pg-volver" data-volver aria-label="Volver a la portada">← Portada</button><span class="pg-marca"><b>CODESHIP</b><small>HISTORIA</small></span></header>
      <div class="pg-contenido">
        <section class="pg-encabezado"><p class="pg-ceja">CAMPAÑAS · PARTIDAS GUARDADAS</p><h1>Tu historia <em>continúa.</em></h1><p>Retoma una partida guardada o empieza otra con uno de sus protagonistas.</p></section>
        <section class="hs-guardadas" aria-labelledby="hs-guardadas-t">
          <h2 class="pg-seccion" id="hs-guardadas-t"><span class="pg-ceja">01</span> Partidas guardadas</h2>
          <p class="pg-ayuda">Se guarda sola cada minuto, al llegar a un sitio, al acabar un reto, al despertar y al salir del juego.</p>
          <div class="hs-lista">${[...filas, ...rotas].join("") || `<p class="pg-ayuda hs-ninguna">Todavía no hay ninguna partida guardada en este dispositivo.</p>`}</div>
        </section>
        <section class="hs-nueva" aria-labelledby="hs-nueva-t">
          <h2 class="pg-seccion" id="hs-nueva-t"><span class="pg-ceja">02</span> Elige protagonista <small class="pg-ayuda">desliza →</small></h2>
          <div class="hs-personajes" role="group" aria-label="Protagonistas para una historia nueva">${PROTAGONISTAS.map(carta).join("")}</div>
          <div class="hs-barra"><button class="pg-primario hs-crear" data-crear${p.campana ? "" : " disabled"}>Crear partida con ${esc(p.nombre)}</button><small class="pg-ayuda">${ayuda}</small></div>
        </section>
      </div>`;
  }

  private clic(t: HTMLElement): void {
    if (t.closest("[data-volver]")) return this.volver();
    const per = t.closest<HTMLElement>("[data-personaje]");
    if (per) {
      this.elegido = per.dataset.personaje as typeof this.elegido;
      this.render();
      this.el.querySelector<HTMLElement>(`[data-personaje="${this.elegido}"]`)?.focus({ preventScroll: true });
      return;
    }
    const b = t.closest<HTMLButtonElement>("button");
    if (!b || b.disabled) return;
    const d = b.dataset;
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
    this.el.querySelector<HTMLElement>(this.confirmando ? "[data-del-no]" : ".hs-crear")?.focus({ preventScroll: true });
  }
}
