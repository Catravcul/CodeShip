import { ESCENARIOS } from "@modules/levels/data/escenarios";
import { ELEMENTOS, elementoDe } from "@modules/levels/data/elementos";
import { SANTUARIOS_GUERRA, santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { barraHtml, cabeceraHtml, conectarMarco, type PaginaMenu } from "./marco";
import { GLIFO, GLIFO_ELEMENTO } from "./iconos-menu";
import { pintarMapa, sitioBando } from "./mapa-guerra";
import { pictureHtml } from "./imagenes-menu";
import "./portada.css";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** The palette each side picks a colour from (the template's, tools/civilizacion/main.js). */
export const PALETA = [
  { id: "oro", nombre: "Oro", color: "#e4be64" },
  { id: "azul", nombre: "Azul", color: "#6599d4" },
  { id: "granate", nombre: "Granate", color: "#cf7164" },
  { id: "violeta", nombre: "Violeta", color: "#a77ac3" },
  { id: "verde", nombre: "Verde", color: "#83b888" },
  { id: "marfil", nombre: "Marfil", color: "#d8d4c4" },
  { id: "coral", nombre: "Coral", color: "#dc906c" },
  { id: "cian", nombre: "Cian", color: "#70c2c1" },
] as const;

/** The names and faces a room starts with (the design's); from the fourth on, a side has its element's emblem. */
const CARAS = [
  { id: "domenica", nombre: "Doménica" },
  { id: "kushal", nombre: "Kushal" },
  { id: "nevaeh", nombre: "Nevaeh" },
] as const;
const MAXIMO = 8;
const NOMBRE_SALA = "Batalla de los Santuarios";

interface Bando {
  readonly id: number;
  nombre: string;
  tipo: "humano" | "ia";
  escenario: string;
  color: string;
  /** Its face (`CARAS`), if it has one. */
  readonly cara?: string;
}

/** Whoever plays a room: the sides in order, the person's first. */
export type SalaGuerra = readonly { readonly nombre: string; readonly escenario: string; readonly color: string; readonly ia: boolean }[];

/** Why this room cannot start yet; none when it can. */
export function faltaSala(bandos: readonly { readonly nombre: string; readonly tipo: "humano" | "ia"; readonly escenario: string }[]): string | undefined {
  const sin = bandos.find((b) => !santuarioGuerra(b.escenario));
  if (sin) return `«${ESCENARIOS.find((e) => e.id === sin.escenario)?.nombre ?? sin.escenario}» aún no tiene su versión de guerra: elige ${SANTUARIOS_GUERRA.map((s) => `«${ESCENARIOS.find((e) => e.id === s.escenario)!.nombre}»`).join(" o ")}`;
  const humanos = bandos.filter((b) => b.tipo === "humano").length;
  if (humanos !== 1) return humanos ? "Por ahora juega un humano contra la IA: pon a los demás como «IA»" : "Falta quien juegue: pon a un jugador como «Humano»";
  return undefined;
}

/**
 * LA PÁGINA DE GUERRAS (Berón 2026-12-26; su diseño, docs/design/referencias/menus/guerras.jpg; docs/design/portada.md).
 * Se prepara la partida: su nombre, de 2 a 8 jugadores, humanos o IA, cada uno con su nombre, el santuario (escenario)
 * del que viene y su color; la vista previa dibuja la isla con los biomas de los elegidos (mapa-guerra.ts), como hará el
 * mapa de la guerra (sin editor de mapas). El objetivo es el del macrocosmos: derribar el edificio principal rival.
 * «Crear partida» empieza la guerra (src/guerra.ts); si aún no se puede, sale apagado con su porqué (`faltaSala`).
 */
export class Guerras {
  readonly el: HTMLElement;
  private readonly cuerpo: HTMLElement;
  private sala = NOMBRE_SALA;
  private bandos: Bando[] = [
    { id: 1, nombre: CARAS[0].nombre, tipo: "humano", escenario: "sabana", color: "granate", cara: CARAS[0].id },
    { id: 2, nombre: CARAS[1].nombre, tipo: "ia", escenario: "polo-dragon", color: "azul", cara: CARAS[1].id },
  ];
  private siguiente = 3;
  private aviso = "";
  /** Every unit with its whole model (docs/design/macrocosmos.md §7.2). */
  private completos = false;
  /** The side whose colours are open. */
  private paleta: number | undefined;
  /** The biomes the map was last drawn with: it is only drawn again when they change. */
  private dibujado = "";
  private readonly lienzo = Object.assign(document.createElement("canvas"), { width: 420, height: 420 });

  private readonly cerrarAjustes: () => void;

  constructor(
    root: HTMLElement,
    ir: (p: Exclude<PaginaMenu, "catalogos">) => void,
    private readonly crear: (sala: SalaGuerra, opciones: { readonly completos: boolean }) => void,
    private readonly personaje: () => void,
  ) {
    this.el = document.createElement("div");
    this.el.className = "pg-pagina guerras hidden";
    this.el.setAttribute("role", "dialog");
    this.el.setAttribute("aria-label", "Guerras: preparar la partida");
    this.el.innerHTML = `${cabeceraHtml("guerras")}<main class="gr-cuerpo"></main>${barraHtml("guerras")}`;
    this.cuerpo = this.el.querySelector(".gr-cuerpo")!;
    root.appendChild(this.el);
    this.cerrarAjustes = conectarMarco(this.el, ir);
    this.cuerpo.addEventListener("click", (e) => this.clic(e.target as HTMLElement));
    this.cuerpo.addEventListener("change", (e) => this.cambio(e.target as HTMLElement));
    this.cuerpo.addEventListener("input", (e) => {
      const t = e.target as HTMLInputElement;
      if (t.dataset.campo === "sala") this.sala = t.value;
      if (t.dataset.campo !== "nombre") return;
      const b = this.bando(t);
      if (b) b.nombre = t.value;
    });
  }

  get visible(): boolean {
    return !this.el.classList.contains("hidden");
  }

  open(): void {
    this.aviso = "";
    this.render();
    this.el.classList.remove("hidden");
    document.body.classList.add("in-start");
    this.el.scrollTop = 0;
  }

  hide(): void {
    this.cerrarAjustes();
    this.el.classList.add("hidden");
  }

  /** A line by «Crear partida» (a war that could not load). */
  avisa(texto: string): void {
    this.aviso = texto;
    this.render();
  }

  close(): void {
    this.el.remove();
  }

  private bando(t: HTMLElement): Bando | undefined {
    const id = Number(t.closest<HTMLElement>("[data-bando]")?.dataset.bando);
    return this.bandos.find((b) => b.id === id);
  }

  private tarjeta(b: Bando, i: number): string {
    const color = PALETA.find((p) => p.id === b.color) ?? PALETA[0];
    const usados = new Set(this.bandos.filter((x) => x.id !== b.id).map((x) => x.color));
    const n = i + 1;
    const opciones = ELEMENTOS.map((el) => {
      const es = ESCENARIOS.filter((e) => (el.niveles as readonly string[]).includes(e.nivel));
      return es.length ? `<optgroup label="${esc(el.nombre)}">${es.map((e) => `<option value="${e.id}"${e.id === b.escenario ? " selected" : ""}>${esc(e.nombre.replace(/\s*\(.*\)$/, ""))}</option>`).join("")}</optgroup>` : "";
    }).join("");
    const elemento = elementoDe(ESCENARIOS.find((e) => e.id === b.escenario)?.nivel ?? "")?.id ?? "tierra";
    const cara = b.cara ? `<img src="${import.meta.env.BASE_URL}portada/cara-${b.cara}.webp" alt="" width="200" height="160" />` : GLIFO_ELEMENTO[elemento];
    const abierta = this.paleta === b.id;
    const colores = PALETA.map((p) => `<button class="gr-color" data-color="${p.id}" style="--muestra:${p.color}" aria-label="${p.nombre}" aria-pressed="${p.id === b.color}"${usados.has(p.id) ? " disabled" : ""}></button>`).join("");
    return `<article class="gr-bando" data-bando="${b.id}" style="--bando:${color.color}">
        <h3>${b.tipo === "humano" ? GLIFO.corona : GLIFO.insignia} Jugador ${n}</h3>
        ${this.bandos.length > 2 ? `<button class="gr-quitar" data-quitar="${b.id}" aria-label="Eliminar al jugador ${n}">×</button>` : ""}
        <input class="gr-caja gr-nombre" data-campo="nombre" value="${esc(b.nombre)}" maxlength="20" aria-label="Nombre del jugador ${n}" />
        <button class="gr-tinte" data-paleta aria-expanded="${abierta}" aria-label="Color del jugador ${n}: ${color.nombre}"><i></i></button>
        ${abierta ? `<div class="gr-paleta" role="group" aria-label="Color del jugador ${n}">${colores}</div>` : ""}
        <label class="gr-caja gr-tipo">${b.tipo === "humano" ? GLIFO.persona : GLIFO.robot}<select data-campo="tipo" aria-label="Quién juega el jugador ${n}"><option value="humano"${b.tipo === "humano" ? " selected" : ""}>Humano</option><option value="ia"${b.tipo === "ia" ? " selected" : ""}>IA</option></select></label>
        <label class="gr-caja gr-santuario">${GLIFO_ELEMENTO[elemento]}<select data-campo="escenario" aria-label="Santuario del jugador ${n}">${opciones}</select></label>
        <div class="gr-cara">${cara}</div>
      </article>`;
  }

  private render(): void {
    const n = this.bandos.length;
    const biomas = [...new Set(this.bandos.map((b) => b.escenario))].map((id) => ESCENARIOS.find((e) => e.id === id)!).filter(Boolean);
    const falta = faltaSala(this.bandos);
    const nota = falta ?? this.aviso;
    const lleno = n >= MAXIMO;
    const marca = (b: Bando, i: number) => {
      const s = sitioBando(i, n);
      return `<span class="gr-marca" style="--bando:${PALETA.find((p) => p.id === b.color)?.color ?? "#fff"};left:${50 + s.x * 50}%;top:${50 + s.y * 50}%">${i + 1}</span>`;
    };
    this.cuerpo.innerHTML = `
      <section class="gr-heroe">${pictureHtml("guerras", 'alt="" width="738" height="480"')}<div><h1>Guerras</h1><p>Crea partidas personalizadas y disfruta de la estrategia.</p></div></section>
      <section class="gr-config mc-panel" aria-labelledby="gr-config-t">
        <h2 class="pg-seccion" id="gr-config-t">Configuración de la partida</h2>
        <div class="gr-ajustes">
          <label class="gr-campo gr-c-nombre"><span>Nombre de la partida</span><input class="gr-caja" data-campo="sala" value="${esc(this.sala)}" maxlength="40" /></label>
          <label class="gr-campo"><span>Jugadores</span><span class="gr-caja">${GLIFO.grupo}<select data-campo="cuantos" aria-label="Número de jugadores">${Array.from({ length: MAXIMO - 1 }, (_, i) => `<option${i + 2 === n ? " selected" : ""}>${i + 2}</option>`).join("")}</select></span></label>
          <div class="gr-campo gr-c-mapa"><span>Mapa</span><span class="gr-caja">${GLIFO.mapa}<span>Generado<span class="gr-largo"> automáticamente</span></span></span></div>
        </div>
        <label class="gr-campo gr-modelos"><span>Modelos de las unidades</span><span class="gr-caja">${GLIFO.cubo}<select data-campo="modelos"><option value="ligeros"${this.completos ? "" : " selected"}>Ligeros</option><option value="completos"${this.completos ? " selected" : ""}>Completos, sin optimizar</option></select></span></label>
        ${this.completos ? `<p class="pg-ayuda">Cada unidad con el modelo de su santuario. Pesa mucho: baja varias decenas de MB y puede ir lento con ejércitos grandes, sobre todo en el móvil.</p>` : ""}
        <h2 class="gr-sub">Jugadores</h2>
        <div class="gr-bandos">${this.bandos.map((b, i) => this.tarjeta(b, i)).join("")}${lleno ? "" : `<button class="gr-hueco" data-anadir>${GLIFO.mas}<span>Añadir jugador</span></button>`}</div>
        ${lleno ? `<p class="pg-ayuda">Máximo de 8 jugadores.</p>` : ""}
      </section>
      <section class="gr-previa mc-panel" aria-labelledby="gr-previa-t">
        <h2 class="pg-seccion" id="gr-previa-t">Vista previa del mapa</h2>
        <div class="gr-mapa" role="img" aria-label="Vista previa: ${esc(biomas.map((e) => e.nombre).join(", "))}">${this.bandos.map(marca).join("")}</div>
        <p>Mapa generado según los santuarios participantes</p>
      </section>
      <section class="gr-resumen mc-panel" aria-labelledby="gr-resumen-t">
        <h2 class="pg-seccion" id="gr-resumen-t">Resumen de la partida</h2>
        <ul><li>${GLIFO.grupo}Jugadores: ${n}</li><li>${GLIFO.arbol}Santuarios: ${biomas.length}</li><li>${GLIFO.reloj}Modo: ${this.completos ? "Sin optimizar" : "Estándar"}</li></ul>
        <p class="pg-ayuda">Gana quien derribe el edificio principal rival, todos contra todos.</p>
      </section>
      <section class="gr-personaje mc-panel" aria-labelledby="gr-personaje-t">
        <h2 class="pg-seccion" id="gr-personaje-t">Tu personaje</h2>
        <p class="pg-ayuda">Elige su cara, su cuerpo, su peinado y su ropa.</p>
        <button class="gr-hueco" data-personaje>${GLIFO.persona}<span>Crear personaje</span></button>
      </section>
      <div class="gr-crear">
        ${nota ? `<i class="pg-candado" role="status"><b aria-hidden="true">⊘</b> ${esc(nota)}</i>` : ""}
        <button class="mc-oro" data-crear${falta ? " disabled" : ""}>${GLIFO.espadas}<span>Crear partida</span></button>
      </div>`;
    const mapa = this.bandos.map((b) => b.escenario).join();
    if (mapa !== this.dibujado) {
      pintarMapa(this.lienzo, this.bandos.map((b) => b.escenario));
      this.dibujado = mapa;
    }
    this.cuerpo.querySelector(".gr-mapa")!.prepend(this.lienzo);
  }

  /** Draws again and gives the focus back to what was touched (`selector`). */
  private repinta(selector: string): void {
    this.aviso = "";
    this.render();
    this.cuerpo.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }

  private anadir(): void {
    const usados = new Set(this.bandos.map((x) => x.color));
    const color = PALETA.find((p) => !usados.has(p.id))!.id;
    const escenario = SANTUARIOS_GUERRA[this.bandos.length % SANTUARIOS_GUERRA.length]!.escenario;
    const cara = CARAS.find((c) => !this.bandos.some((b) => b.cara === c.id));
    this.bandos.push({ id: this.siguiente, nombre: cara?.nombre ?? `Rival ${this.bandos.length + 1}`, tipo: "ia", escenario, color, ...(cara ? { cara: cara.id } : {}) });
    this.siguiente++;
  }

  private clic(t: HTMLElement): void {
    const b = t.closest<HTMLButtonElement>("button");
    if (!b || b.disabled) return;
    if (b.dataset.crear !== undefined) {
      const sala = [...this.bandos].sort((x, y) => Number(x.tipo === "ia") - Number(y.tipo === "ia"));
      b.disabled = true;
      b.querySelector("span")!.textContent = `Preparando «${this.sala.trim() || NOMBRE_SALA}»…`;
      return this.crear(sala.map((x) => ({ nombre: x.nombre.trim() || `Jugador ${x.id}`, escenario: x.escenario, color: PALETA.find((p) => p.id === x.color)!.color, ia: x.tipo === "ia" })), { completos: this.completos });
    }
    if (b.dataset.personaje !== undefined) return this.personaje();
    const suyo = this.bando(b);
    if (b.dataset.anadir !== undefined && this.bandos.length < MAXIMO) {
      this.anadir();
      return this.repinta(`[data-bando="${this.siguiente - 1}"] .gr-tinte`);
    }
    if (b.dataset.quitar && this.bandos.length > 2) {
      this.bandos = this.bandos.filter((x) => x.id !== Number(b.dataset.quitar));
      return this.repinta("[data-anadir]");
    }
    if (!suyo) return;
    if (b.dataset.paleta !== undefined) this.paleta = this.paleta === suyo.id ? undefined : suyo.id;
    else if (b.dataset.color) {
      suyo.color = b.dataset.color;
      this.paleta = undefined;
    } else return;
    this.repinta(`[data-bando="${suyo.id}"] .gr-tinte`);
  }

  private cambio(t: HTMLElement): void {
    const s = t as HTMLSelectElement;
    if (s.dataset.campo === "cuantos") {
      const n = Number(s.value);
      while (this.bandos.length < n) this.anadir();
      this.bandos.length = n;
      return this.repinta('[data-campo="cuantos"]');
    }
    if (s.dataset.campo === "modelos") {
      this.completos = s.value === "completos";
      return this.repinta('[data-campo="modelos"]');
    }
    const b = this.bando(s);
    if (!b) return;
    if (s.dataset.campo === "tipo") b.tipo = s.value === "ia" ? "ia" : "humano";
    else if (s.dataset.campo === "escenario") b.escenario = s.value;
    else return;
    this.repinta(`[data-bando="${b.id}"] [data-campo="${s.dataset.campo}"]`);
  }
}
