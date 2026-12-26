import { ESCENARIOS } from "@modules/levels/data/escenarios";
import { ELEMENTOS, elementoDe } from "@modules/levels/data/elementos";
import { SANTUARIOS_GUERRA, santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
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

/** A biome's colour on the preview: its own, else its element's (ours, to tell them apart). */
const COLOR_ESCENARIO: Readonly<Record<string, string>> = { sabana: "#c2a15b", selva: "#6e9a61", "polo-dragon": "#8fb4d9", nave: "#2f6f86", planta: "#7a7f86", fondo: "#23485a", reino: "#d9e6f0", isla: "#8fb07a", espacio: "#3c4170", fotosfera: "#f2a73b", ring: "#b08a6e" };
const COLOR_ELEMENTO: Readonly<Record<string, string>> = { tierra: "#a7b86a", agua: "#4d8c9a", aire: "#b9d6e8", fuego: "#c8643c", nucleo: "#e0a040", espacio: "#5a5f8a", sol: "#f2c14e" };

interface Bando {
  readonly id: number;
  nombre: string;
  tipo: "humano" | "ia";
  escenario: string;
  color: string;
}

/** Whoever plays a room: the sides in order, the person's first. */
export type SalaGuerra = readonly { readonly nombre: string; readonly escenario: string; readonly color: string; readonly ia: boolean }[];

/** Why this room cannot start yet; none when it can. */
export function faltaSala(bandos: readonly { readonly nombre: string; readonly tipo: "humano" | "ia"; readonly escenario: string }[]): string | undefined {
  const sin = bandos.find((b) => !santuarioGuerra(b.escenario));
  if (sin) return `«${ESCENARIOS.find((e) => e.id === sin.escenario)?.nombre ?? sin.escenario}» aún no tiene su versión de guerra: elige ${SANTUARIOS_GUERRA.map((s) => `«${ESCENARIOS.find((e) => e.id === s.escenario)!.nombre}»`).join(" o ")}`;
  const humanos = bandos.filter((b) => b.tipo === "humano").length;
  if (humanos !== 1) return humanos ? "Por ahora juega una persona contra la IA: pon a las demás como inteligencia artificial" : "Falta quien juegue: pon a un participante como «Persona»";
  return undefined;
}

/**
 * LA PÁGINA DE GUERRAS (Berón 2026-12-26: la portada lleva a «guerras»; la plantilla de Berón, tools/civilizacion/, y
 * docs/design/plantilla-civilizacion.md «Guerras»). Se prepara la sala: de 2 a 8 bandos, humanos o IA, cada uno con su
 * nombre, el santuario (escenario) del que viene y su color; la vista previa junta los biomas de los elegidos, como hará
 * el mapa de la guerra (sin editor de mapas). El objetivo es el del macrocosmos: derribar el edificio principal rival.
 * «Crear sala» empieza la guerra (src/guerra.ts); si aún no se puede, sale apagado con su porqué (`faltaSala`).
 */
export class Guerras {
  readonly el: HTMLElement;
  private bandos: Bando[] = [
    { id: 1, nombre: "Jugador 1", tipo: "humano", escenario: "sabana", color: "oro" },
    { id: 2, nombre: "Rival IA", tipo: "ia", escenario: "polo-dragon", color: "violeta" },
  ];
  private siguiente = 3;
  private aviso = "";

  constructor(
    root: HTMLElement,
    private readonly volver: () => void,
    private readonly crear: (sala: SalaGuerra) => void,
  ) {
    this.el = document.createElement("div");
    this.el.className = "pg-pagina guerras hidden";
    this.el.setAttribute("role", "dialog");
    this.el.setAttribute("aria-label", "Guerras: preparar la sala");
    root.appendChild(this.el);
    this.el.addEventListener("click", (e) => this.clic(e.target as HTMLElement));
    this.el.addEventListener("change", (e) => this.cambio(e.target as HTMLElement));
    this.el.addEventListener("input", (e) => {
      const t = e.target as HTMLInputElement;
      if (t.dataset.campo !== "nombre") return;
      const b = this.bando(t);
      if (b) b.nombre = t.value;
    });
  }

  get visible(): boolean {
    return !this.el.classList.contains("hidden");
  }

  open(): void {
    this.render();
    this.el.classList.remove("hidden");
    document.body.classList.add("in-start");
    this.el.scrollTop = 0;
  }

  hide(): void {
    this.el.classList.add("hidden");
  }

  /** A line under «Crear sala» (a war that could not load). */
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

  private render(): void {
    const opciones = (sel: string) =>
      ELEMENTOS.map((el) => {
        const es = ESCENARIOS.filter((e) => (el.niveles as readonly string[]).includes(e.nivel));
        return es.length ? `<optgroup label="${esc(el.nombre)}">${es.map((e) => `<option value="${e.id}"${e.id === sel ? " selected" : ""}>${esc(e.nombre)}</option>`).join("")}</optgroup>` : "";
      }).join("");
    const fila = (b: Bando, i: number) => {
      const color = PALETA.find((p) => p.id === b.color) ?? PALETA[0];
      const usados = new Set(this.bandos.filter((x) => x.id !== b.id).map((x) => x.color));
      return `<article class="gr-bando" data-bando="${b.id}" style="--bando:${color.color}">
        <span class="gr-sello" aria-hidden="true">${i + 1}</span>
        <label class="gr-campo"><small>Participante ${i + 1}</small><input data-campo="nombre" value="${esc(b.nombre)}" maxlength="20" aria-label="Nombre del participante ${i + 1}" /></label>
        <label class="gr-campo"><small>Quién juega</small><select data-campo="tipo" aria-label="Quién juega el bando ${i + 1}"><option value="humano"${b.tipo === "humano" ? " selected" : ""}>Persona</option><option value="ia"${b.tipo === "ia" ? " selected" : ""}>Inteligencia artificial</option></select></label>
        <label class="gr-campo gr-ancho"><small>Santuario</small><select data-campo="escenario" aria-label="Santuario del participante ${i + 1}">${opciones(b.escenario)}</select></label>
        <div class="gr-paleta" role="group" aria-label="Color del participante ${i + 1}">${PALETA.map((p) => `<button class="gr-color" data-color="${p.id}" style="--muestra:${p.color}" aria-label="Color ${p.nombre}" aria-pressed="${p.id === b.color}"${usados.has(p.id) ? " disabled" : ""}></button>`).join("")}</div>
        ${this.bandos.length > 2 ? `<button class="gr-quitar" data-quitar="${b.id}" aria-label="Quitar al participante ${i + 1}">Quitar</button>` : ""}
      </article>`;
    };
    const biomas = [...new Set(this.bandos.map((b) => b.escenario))].map((id) => ESCENARIOS.find((e) => e.id === id)!).filter(Boolean);
    const colores = biomas.map((e) => COLOR_ESCENARIO[e.id] ?? COLOR_ELEMENTO[elementoDe(e.nivel)?.id ?? "tierra"]!);
    const franjas = colores.map((c, i) => `${c} ${(i / colores.length) * 100}% ${((i + 1) / colores.length) * 100}%`).join(", ");
    const falta = faltaSala(this.bandos);
    const nota = falta ?? this.aviso;
    const humanos = this.bandos.filter((b) => b.tipo === "humano").length;
    this.el.innerHTML = `
      <header class="pg-cabeza"><button class="pg-volver" data-volver aria-label="Volver a la portada">← Portada</button><span class="pg-marca"><b>CODESHIP</b><small>GUERRAS</small></span></header>
      <div class="pg-contenido">
        <section class="pg-encabezado"><p class="pg-ceja">MACROCOSMOS · ESCARAMUZA</p><h1>Prepara la <em>contienda.</em></h1><p>Cada bando trae su santuario; el campo de batalla junta sus biomas solo. Una guerra amistosa: con hechizos se deja al rival sin energía y se derriban sus edificios.</p></section>
        <section aria-labelledby="gr-bandos-t">
          <h2 class="pg-seccion" id="gr-bandos-t"><span class="pg-ceja">01</span> Participantes <small class="pg-ayuda">${this.bandos.length} / 8</small></h2>
          <div class="gr-bandos">${this.bandos.map(fila).join("")}</div>
          <button class="gr-anadir" data-anadir${this.bandos.length >= 8 ? " disabled" : ""}>${this.bandos.length >= 8 ? "Máximo de 8 participantes" : "+ Añadir participante"}</button>
        </section>
        <section aria-labelledby="gr-campo-t">
          <h2 class="pg-seccion" id="gr-campo-t"><span class="pg-ceja">02</span> Campo de batalla <small class="pg-ayuda">automático</small></h2>
          <div class="gr-mapa" style="background:linear-gradient(132deg, ${franjas})" role="img" aria-label="Vista previa: ${esc(biomas.map((e) => e.nombre).join(", "))}">${this.bandos.slice(0, 8).map((b, i) => `<span class="gr-marca" style="--bando:${PALETA.find((p) => p.id === b.color)?.color ?? "#fff"};--i:${i};--n:${this.bandos.length}">${i + 1}</span>`).join("")}</div>
          <p class="pg-ayuda">${biomas.length} ${biomas.length === 1 ? "bioma" : "biomas"}: ${esc(biomas.map((e) => e.nombre).join(" + "))}. El mapa nace de los santuarios elegidos; no hay editor de mapas.</p>
        </section>
        <section class="gr-reglas">
          <p><small class="pg-ceja">OBJETIVO</small> Derribar el edificio principal rival</p>
          <p><small class="pg-ceja">FORMATO</small> Escaramuza, todos contra todos · ${humanos} ${humanos === 1 ? "persona" : "personas"}</p>
          <button class="pg-primario" data-crear${falta ? " disabled" : ""}>Crear sala</button>
          ${nota ? `<i class="pg-candado" role="status"><b aria-hidden="true">⊘</b> ${esc(nota)}</i>` : ""}
        </section>
      </div>`;
  }

  private clic(t: HTMLElement): void {
    if (t.closest("[data-volver]")) return this.volver();
    const b = t.closest<HTMLButtonElement>("button");
    if (!b || b.disabled) return;
    if (b.dataset.crear !== undefined) {
      const sala = [...this.bandos].sort((x, y) => Number(x.tipo === "ia") - Number(y.tipo === "ia"));
      return this.crear(sala.map((x) => ({ nombre: x.nombre.trim() || `Participante ${x.id}`, escenario: x.escenario, color: PALETA.find((p) => p.id === x.color)!.color, ia: x.tipo === "ia" })));
    }
    if (b.dataset.anadir !== undefined && this.bandos.length < 8) {
      const usados = new Set(this.bandos.map((x) => x.color));
      const color = PALETA.find((p) => !usados.has(p.id))!.id;
      const escenario = SANTUARIOS_GUERRA[this.bandos.length % SANTUARIOS_GUERRA.length]!.escenario;
      this.bandos.push({ id: this.siguiente++, nombre: `Rival IA ${this.bandos.length}`, tipo: "ia", escenario, color });
    } else if (b.dataset.quitar && this.bandos.length > 2) this.bandos = this.bandos.filter((x) => x.id !== Number(b.dataset.quitar));
    else if (b.dataset.color) {
      const x = this.bando(b);
      if (x) x.color = b.dataset.color;
    } else return;
    this.render();
  }

  private cambio(t: HTMLElement): void {
    const s = t as HTMLSelectElement;
    const b = this.bando(s);
    if (!b) return;
    if (s.dataset.campo === "tipo") b.tipo = s.value === "ia" ? "ia" : "humano";
    else if (s.dataset.campo === "escenario") b.escenario = s.value;
    else return;
    this.render();
  }
}
