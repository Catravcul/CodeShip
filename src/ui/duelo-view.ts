import "./duelo-amistoso.css";
import { bloqueable, type AtaqueDef, type EstadoDuelo, type Resolucion, type Resultado } from "@modules/duelo-amistoso/domain/duelo";
import { EFECTO_DUELO_TEXTO } from "@modules/magia/domain/efectos";

/**
 * LA PANTALLA DEL DUELO AMISTOSO (docs/design/duelo-amistoso.md), común a todos los santuarios: arriba, con quién se
 * juega y cuatro barras (tu energía, la tensión que le queda, su frustración y el vínculo con su umbral) y los premios;
 * en medio, el aviso del ataque que carga (su nombre, por dónde viene, qué hacer y cuánto queda); al acabar, el
 * resultado. Los botones son los del mando (ui/game-pad.ts: quien abre el duelo lo toma), salvo dos que ya no caben en él
 * (2026-12-16: L y R son las marchas, también en el duelo): «Premio (n)» y, en un grupo, «A quién», aquí bajo las barras
 * (teclas G y Z). Sin estado de juego: lo pinta.
 */
const pct = (v: number) => `${Math.round(Math.max(0, Math.min(1, v)) * 100)}%`;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export const COMO_TEXTO: Readonly<Record<string, string>> = {
  bloqueado: "Bloqueado",
  esquivado: "Esquivado",
  recibido: "Lo recibes a propósito: atina y se alegra",
  golpe: "Te alcanza",
  "sin-respuesta": "Te alcanza sin control",
  caricia: "Una caricia",
  juego: "Le mueves la mano para que la cace",
  broma: "Una broma: se ríe",
  alabar: "Le alabas: «¡qué fuerza, qué puntería!»",
  premio: "Un premio comestible",
  "sin-premios": "No te quedan premios",
  "sin-ataque": "No viene ningún ataque",
  "ahora-no": "Ahora no: ¡viene un ataque!",
  hechizo: "Un hechizo",
};

/** T31: lo último, en palabras (un hechizo, con su nombre y lo que hizo). */
export function ultimoTexto(r: Resolucion): string {
  const h = r.hechizo ? `«${r.hechizo}»` : "tu hechizo";
  if (r.como === "hechizo" && r.efecto) return `Hechizo ${h}: ${EFECTO_DUELO_TEXTO[r.efecto]}`;
  const base = `${r.ataque ? `${r.ataque.nombre}: ` : ""}${COMO_TEXTO[r.como] ?? r.como}`;
  return r.efecto ? `${base} con ${h}` : base;
}

/** T31: los hechizos que duran en el duelo, en una línea (vacía si ninguno). */
export function magiaTexto(s: EstadoDuelo): string {
  const m = s.magia;
  return [m.presagio ? `presagio ${m.presagio}` : "", m.escudo ? `escudo ${m.escudo}` : "", m.esquiva ? "esquiva" : ""].filter(Boolean).join(" · ");
}

const LADO: Readonly<Record<string, string>> = { izquierda: "por tu izquierda", derecha: "por tu derecha", frente: "de frente" };

export class DueloView {
  private readonly hud: HTMLElement;
  /** The bars and the last answer (redrawn when they change). */
  private readonly cuerpo: HTMLElement;
  /** «Premio» and «A quién». */
  private readonly botones: HTMLElement;
  private botonesHtml = "";
  private readonly aviso: HTMLElement;
  private readonly fin: HTMLElement;
  private readonly salir: HTMLButtonElement;
  onSalir: (() => void) | undefined;
  onFin: (() => void) | undefined;
  /** «Premio (n)» (tecla G): darle un premio comestible. */
  onPremio: (() => void) | undefined;
  /** «A quién» (tecla Z), solo en un grupo: a quién va su cariño. */
  onFoco: (() => void) | undefined;

  constructor(root: HTMLElement) {
    this.hud = el(root, "div", "da-hud hidden");
    this.cuerpo = el(this.hud, "div", "da-cuerpo");
    this.cuerpo.setAttribute("role", "status");
    this.botones = el(this.hud, "div", "da-botones");
    this.aviso = el(root, "div", "da-aviso hidden");
    this.aviso.setAttribute("role", "alert");
    this.fin = el(root, "div", "da-fin hidden");
    this.salir = el(root, "button", "da-salir hidden") as HTMLButtonElement;
    this.salir.textContent = "×";
    this.salir.setAttribute("aria-label", "Dejar el duelo");
    this.salir.addEventListener("click", () => this.onSalir?.());
    this.fin.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).closest("button")) this.onFin?.();
    });
    this.hud.addEventListener("click", (e) => {
      const act = (e.target as HTMLElement).closest<HTMLElement>("button[data-act]")?.dataset.act;
      if (act === "premio") this.onPremio?.();
      else if (act === "foco") this.onFoco?.();
    });
    window.addEventListener("keydown", (e) => {
      if (!this.visible || e.repeat || !this.fin.classList.contains("hidden")) return;
      if (e.code === "KeyG") this.onPremio?.();
      else if (e.code === "KeyZ") this.onFoco?.();
    });
  }

  get visible(): boolean {
    return !this.hud.classList.contains("hidden");
  }

  open(): void {
    this.hud.classList.remove("hidden");
    this.salir.classList.remove("hidden");
    this.fin.classList.add("hidden");
    document.body.classList.add("in-duelo-amistoso");
  }

  close(): void {
    for (const e of [this.hud, this.aviso, this.fin, this.salir]) e.classList.add("hidden");
    document.body.classList.remove("in-duelo-amistoso");
  }

  /**
   * Cada fotograma: con quién, su estado, el ataque que carga (y cuánto queda) y lo último que pasó; `foco`, en un grupo,
   * a quién va su cariño (con él sale «A quién»).
   */
  pintar(nombre: string, s: EstadoDuelo, tension0: number, umbral: number, ataque: { def: AtaqueDef; queda: number } | undefined, ultimo: Resolucion | undefined, foco?: string): void {
    const row = (cls: string, label: string, v: number, txt: string, mark?: number) =>
      `<div class="da-row ${cls}"><span>${label}</span><div class="da-bar"><i style="width:${pct(v)}"></i>${mark !== undefined ? `<span class="da-mark" style="left:${pct(mark)}"></span>` : ""}</div><b>${txt}</b></div>`;
    const html =
      `<h3>Duelo amistoso con ${esc(nombre)}</h3>` +
      row("da-energia", "Tu energía", s.energia, pct(s.energia)) +
      row("da-tension", "Su tensión", s.tension / tension0, pct(s.tension / tension0)) +
      row("da-frustra", "Frustración", s.frustracion, pct(s.frustracion)) +
      row("da-vinculo", "Vínculo", s.satisfaccion, pct(s.satisfaccion), umbral) +
      `<div class="da-last">${ultimo ? esc(ultimoTexto(ultimo)) : "Entre ataques: caricia, juego, broma, alabar o un premio; o un hechizo (Grimorio)"}</div>` +
      (magiaTexto(s) ? `<div class="da-magia">✦ ${esc(magiaTexto(s))}</div>` : "");
    if (this.cuerpo.innerHTML !== html) this.cuerpo.innerHTML = html;
    // Its own box, redrawn only when they change (a button redrawn under the finger loses the tap).
    const bot =
      `<button type="button" data-act="premio" <button type="button" data-act="premio" aria-label="Darle un premio comestible (G): te quedan ${s.premios}"${s.premios > 0 ? "" : ' disabled=""'}>Premio (${s.premios})</button>` +
      (foco !== undefined ? `<button type="button" data-act="foco" aria-label="Elegir a quién van tus respuestas amistosas en el grupo (Z): ahora, ${esc(foco)}">A quién: ${esc(foco)}</button>` : "");
    if (this.botonesHtml !== bot) this.botones.innerHTML = this.botonesHtml = bot;
    this.aviso.classList.toggle("hidden", !ataque);
    if (ataque) {
      const a = ataque.def;
      // T22: lo de todo su peso tampoco se bloquea; lo coordinado viene de todos a la vez.
      const juntos = a.coordinado ? "todos a la vez · " : "";
      const que =
        a.tipo === "hechizo"
          ? `Hechizo «${a.nombre}» ${LADO[a.lado]}: ${juntos}solo se esquiva (◀ ▶) o se recibe (A)`
          : !bloqueable(a)
            ? `${a.nombre} ${LADO[a.lado]}: ${juntos}con todo su peso: esquiva (◀ ▶) o recíbelo (A)`
            : `${a.nombre} ${LADO[a.lado]}: ${juntos}bloquea (B), esquiva (◀ ▶) o recíbelo (A)`;
      const h = `<b>${esc(que.split(":")[0]!)}</b><small>${esc(que.split(":").slice(1).join(":").trim())}</small><div class="da-bar"><i style="width:${pct(ataque.queda / a.aviso)}"></i></div>`;
      if (this.aviso.innerHTML !== h) this.aviso.innerHTML = h;
    }
  }

  /** El final: qué pasó y el botón para seguir. */
  acabar(r: Resultado, texto: string): void {
    this.aviso.classList.add("hidden");
    this.salir.classList.add("hidden");
    this.fin.classList.remove("hidden");
    this.fin.dataset.resultado = r;
    this.fin.innerHTML = `<p>${esc(texto)}</p><button type="button">Continuar</button>`;
  }
}

function el(root: HTMLElement, tag: string, cls: string): HTMLElement {
  const e = document.createElement(tag);
  e.className = cls;
  root.appendChild(e);
  return e;
}
