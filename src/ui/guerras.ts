import { ESCENARIOS, nombreEscenario } from "@modules/levels/data/escenarios";
import { ELEMENTOS, elementoDe } from "@modules/levels/data/elementos";
import { SANTUARIOS_GUERRA, TIERRAS_ANTERIORES, DIFICULTADES, colosalesDe, dificultadDe, edificioDe, santuarioGuerra } from "@modules/macrocosmos/data/santuarios-guerra";
import { PLAZAS_MAXIMO, asientosDe, limiteDe, tierrasDe } from "@modules/macrocosmos/domain/plazas";
import { HUMANOS_HEROE } from "@modules/macrocosmos/data/heroes";
import { PROPIO } from "@modules/personajes/domain/guardados";
import { opcionHeroe, type OpcionHeroe } from "./heroe-guerra";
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

/** Whom a side may take as its hero (Berón 2026-12-27: «podemos ofrecer a todos los humanos que tenemos»): the first ones, by default. */
const HEROES: readonly OpcionHeroe[] = HUMANOS_HEROE.map((h) => opcionHeroe(h.id)!);
const MAXIMO = PLAZAS_MAXIMO;
const NOMBRE_SALA = "Batalla de los Santuarios";

interface Bando {
  readonly id: number;
  nombre: string;
  tipo: "humano" | "ia";
  escenario: string;
  color: string;
  heroe: OpcionHeroe;
  /** Its group's letter, played only when the war is by groups. */
  grupo: string;
}

/** Whoever plays a room: the sides in order, the person's first. */
export type SalaGuerra = readonly { readonly nombre: string; readonly escenario: string; readonly color: string; readonly ia: boolean; readonly heroe: OpcionHeroe; /** Those with the same one are allies; none, everyone against everyone. */ readonly grupo?: number }[];

/** A map's name: its escenario's, or that of a land a sanctuary had before. */
const nombreMapa = (id: string): string => santuarioGuerra(id)?.mapa ?? (santuarioGuerra(id)?.antes ? santuarioGuerra(id)!.nombre : nombreEscenario(id));
/** What fighting on a chosen map changes, told under its selector (macrocosmos.md §7.10). */
export const cuentaMapa = (mapa: string): string =>
  `Todos luchan en «${nombreMapa(mapa)}». Cada santuario conserva sus edificios y su gente; su colosal pasa a ser ${colosalesDe(mapa).map((c) => `el ${edificioDe(c, mapa)!.nombre}`).join(" y ")}, y sus minis, los de este mapa.`;

/** The groups there may be, by their letters: at most as many as sides. */
export const LETRAS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;

/** Halves, in order: the first group takes the odd one. */
export const repartoGrupos = (n: number): readonly string[] => Array.from({ length: n }, (_, i) => (i < Math.ceil(n / 2) ? "A" : "B"));

/** The group with fewest sides of those there are: where one more goes. */
export function grupoMenor(grupos: readonly string[]): string {
  const cuantos = (g: string) => grupos.filter((x) => x === g).length;
  return [...new Set(grupos)].sort((x, y) => cuantos(x) - cuantos(y) || x.localeCompare(y))[0] ?? "A";
}

/** The same groups with the first letters: with fewer sides there are fewer letters, and who goes with whom stays. */
export function primerasLetras(grupos: readonly string[]): readonly string[] {
  const hay = [...new Set(grupos)].sort();
  return grupos.map((g) => LETRAS[hay.indexOf(g)]!);
}

/** The sides as they are set round the map: the person's first, then its allies, and each other group together. */
export function ordenSala<T extends { readonly tipo: "humano" | "ia"; readonly grupo: string }>(bandos: readonly T[], porGrupos: boolean): readonly T[] {
  const mio = bandos.find((b) => b.tipo === "humano")?.grupo;
  const turno = (b: T): number => (b.tipo === "humano" ? 0 : !porGrupos ? 1 : b.grupo === mio ? 1 : 2 + LETRAS.indexOf(b.grupo as (typeof LETRAS)[number]));
  return [...bandos].sort((x, y) => turno(x) - turno(y));
}

/** How hard the map is, by its lands (Berón 2027-01-01): one word if all are alike; if not, which are harder. */
export function cuentaDificultad(tierras: readonly string[]): string {
  const [a, ...otras] = Object.values(DIFICULTADES).map((d) => ({ d, de: [...new Set(tierras)].filter((t) => dificultadDe(t) === d) })).filter((x) => x.de.length);
  const dice = ({ d }: { readonly d: ReturnType<typeof dificultadDe> }) => `${d.nombre.toLowerCase()}${d.niveles ? ` (animales, quimeras, abominaciones y titán nacen ${d.niveles} ${d.niveles === 1 ? "nivel" : "niveles"} por encima)` : ""}`;
  return otras.length ? `según la tierra. ${[a!, ...otras].map((x) => `${x.de.map(nombreMapa).join(", ")}: ${dice(x)}`).join("; ")}` : dice(a!);
}
/** What a map for so many means for each of those who play (macrocosmos.md §7.10b). */
export const cuentaPlazas = (plazas: number, n: number): string =>
  `Cada santuario puede tener hasta ${limiteDe(plazas, n)} de población: las ${limiteDe(plazas, 1)} del mapa, repartidas entre ${n}.${plazas > n ? ` ${plazas - n === 1 ? "Queda una tierra libre" : `Quedan ${plazas - n} tierras libres`}, con sus puntos clave y sus animales.` : ""}`;

/** Why this room cannot start yet; none when it can. */
export function faltaSala(bandos: readonly { readonly nombre: string; readonly tipo: "humano" | "ia"; readonly escenario: string; /** When the war is by groups. */ readonly grupo?: string }[]): string | undefined {
  const sin = bandos.find((b) => !SANTUARIOS_GUERRA.some((s) => s.escenario === b.escenario));
  if (sin) return `«${nombreEscenario(sin.escenario)}» aún no tiene su versión de guerra: elige ${SANTUARIOS_GUERRA.map((s) => `«${nombreEscenario(s.escenario)}»`).join(" o ")}`;
  const humanos = bandos.filter((b) => b.tipo === "humano").length;
  if (humanos !== 1) return humanos ? "Por ahora juega un humano contra la IA: pon a los demás como «IA»" : "Falta quien juegue: pon a un jugador como «Humano»";
  if (bandos.every((b) => b.grupo !== undefined) && new Set(bandos.map((b) => b.grupo)).size < 2) return "Todos están en el mismo grupo: pon a alguien en otro";
  return undefined;
}

/**
 * LA PÁGINA DE GUERRAS (Berón 2026-12-26; su diseño, docs/design/referencias/menus/guerras.jpg; docs/design/portada.md).
 * Se prepara la partida: su nombre, de 2 a 8 jugadores, humanos o IA, cada uno con su nombre, el santuario (escenario)
 * del que viene y su color, y el mapa: el de un santuario o el de todos ellos juntos; la vista previa dibuja la isla con
 * los biomas de los elegidos (mapa-guerra.ts), como hará el mapa de la guerra (sin editor de mapas). Se juega todos contra
 * todos o por grupos de santuarios aliados (macrocosmos.md §7.15). El objetivo es el del macrocosmos: derribar un núcleo rival.
 * «Crear partida» empieza la guerra (src/guerra.ts); si aún no se puede, sale apagado con su porqué (`faltaSala`).
 */
export class Guerras {
  readonly el: HTMLElement;
  private readonly cuerpo: HTMLElement;
  private sala = NOMBRE_SALA;
  private bandos: Bando[] = [
    { id: 1, nombre: HEROES[0]!.nombre, tipo: "humano", escenario: "sabana", color: "granate", heroe: HEROES[0]!, grupo: "A" },
    { id: 2, nombre: HEROES[1]!.nombre, tipo: "ia", escenario: "polo-dragon", color: "azul", heroe: HEROES[1]!, grupo: "B" },
  ];
  private siguiente = 3;
  private aviso = "";
  /** Every unit with its whole model (docs/design/macrocosmos.md §7.4). */
  private completos = false;
  /** The escenario whose land the war is on; none: each side's own (docs/design/macrocosmos.md §7.10). */
  private mapa = "";
  /** How many the map is for, when it is more than play; else, as many as play. */
  private plazas = 0;
  /** Sanctuaries together against others (Berón 2026-12-31), instead of everyone against everyone. */
  private porGrupos = false;
  /** The side whose colours are open, and the one choosing its hero. */
  private paleta: number | undefined;
  private eligiendo: number | undefined;
  /** The side that went to make its hero. */
  private creando: number | undefined;
  /** Heroes besides the sanctuaries' own (those the player made): offered first. */
  propios: () => readonly OpcionHeroe[] = () => [];
  /** The biomes the map was last drawn with: it is only drawn again when they change. */
  private dibujado = "";
  private readonly lienzo = Object.assign(document.createElement("canvas"), { width: 420, height: 420 });

  private readonly cerrarAjustes: () => void;

  constructor(
    root: HTMLElement,
    private readonly ir: (p: Exclude<PaginaMenu, "catalogos">) => void,
    private readonly crear: (sala: SalaGuerra, opciones: { readonly completos: boolean; readonly mapa?: string; readonly plazas?: number }) => void,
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
    this.creando = undefined;
    this.alDia();
    this.render();
    this.el.classList.remove("hidden");
    document.body.classList.add("in-start");
    this.el.scrollTop = 0;
  }

  /** The player's own heroes may have changed, or gone, since they were chosen. */
  private alDia(): void {
    const propios = this.propios();
    for (const b of this.bandos) {
      if (!b.heroe.id.startsWith(PROPIO)) continue;
      const antes = b.heroe;
      b.heroe = propios.find((h) => h.id === antes.id) ?? HEROES.find((h) => !this.bandos.some((x) => x.heroe.id === h.id))!;
      if (b.nombre === antes.nombre) b.nombre = b.heroe.nombre;
    }
  }

  /** The side that went to make a hero, or the person's, takes this one (from the character creator); whoever had it takes theirs. */
  conHeroe(id: string): void {
    const h = [...this.propios(), ...HEROES].find((x) => x.id === id);
    const b = this.bandos.find((x) => x.id === this.creando) ?? this.bandos.find((x) => x.tipo === "humano") ?? this.bandos[0]!;
    if (!h || b.heroe.id === id) return;
    const otro = this.bandos.find((x) => x.heroe.id === id);
    if (otro) this.ponHeroe(otro, b.heroe);
    this.ponHeroe(b, h);
  }

  /** The side goes by its hero's name, unless it was given one. */
  private ponHeroe(b: Bando, h: OpcionHeroe): void {
    if (b.nombre === b.heroe.nombre) b.nombre = h.nombre;
    b.heroe = h;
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
    const cara = (h: OpcionHeroe) => (h.cara ? `<img src="${esc(h.cara)}" alt="" width="200" height="160" loading="lazy" />` : GLIFO.persona);
    const elige = this.eligiendo === b.id;
    const cogidos = new Set(this.bandos.filter((x) => x.id !== b.id).map((x) => x.heroe.id));
    const heroes = () => [...this.propios(), ...HEROES].map((h) => `<button data-heroe="${esc(h.id)}" aria-pressed="${h.id === b.heroe.id}"${cogidos.has(h.id) ? " disabled" : ""}>${cara(h)}<span>${esc(h.nombre)}</span></button>`).join("");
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
        ${this.porGrupos ? `<label class="gr-caja gr-grupo">${GLIFO.grupo}<select data-campo="grupo" aria-label="Grupo del jugador ${n}">${LETRAS.slice(0, this.bandos.length).map((g) => `<option value="${g}"${g === b.grupo ? " selected" : ""}>Grupo ${g}</option>`).join("")}</select></label>` : ""}
        <button class="gr-cara" data-elegir aria-expanded="${elige}" aria-label="Héroe del jugador ${n}: ${esc(b.heroe.nombre)}. Cambiar">${cara(b.heroe)}<span>${esc(b.heroe.nombre)} ▾</span></button>
        ${elige ? `<div class="gr-heroes" role="group" aria-label="Elige el héroe del jugador ${n}"><p>Elige a su héroe: empieza en nivel 1 y sube hasta el 8</p><div>${heroes()}<button data-personaje>${GLIFO.mas}<span>Crear el tuyo</span></button></div></div>` : ""}
      </article>`;
  }

  private render(): void {
    const n = this.bandos.length;
    // As they will be on the map: each group's sides together.
    const orden = ordenSala(this.bandos, this.porGrupos);
    const plazas = Math.max(n, this.plazas);
    const asientos = asientosDe(n, plazas);
    const tierras = tierrasDe(orden.map((b) => this.mapa || b.escenario), plazas);
    const santuarios = new Set(this.bandos.map((b) => b.escenario)).size;
    const biomas = [...new Set(tierras)].map((id) => ESCENARIOS.find((e) => e.id === id)!).filter(Boolean);
    const falta = faltaSala(this.bandos.map(({ grupo, ...b }) => (this.porGrupos ? { ...b, grupo } : b)));
    const grupos = LETRAS.map((g) => ({ g, de: this.bandos.filter((b) => b.grupo === g) })).filter((x) => x.de.length);
    const nota = falta ?? this.aviso;
    const lleno = n >= MAXIMO;
    const marca = (b: Bando, i: number) => {
      const s = sitioBando(asientos[i]!, plazas);
      return `<span class="gr-marca" style="--bando:${PALETA.find((p) => p.id === b.color)?.color ?? "#fff"};left:${50 + s.x * 50}%;top:${50 + s.y * 50}%">${this.porGrupos ? b.grupo : ""}${this.bandos.indexOf(b) + 1}</span>`;
    };
    this.cuerpo.innerHTML = `
      <section class="gr-heroe">${pictureHtml("guerras", 'alt="" width="738" height="480"')}<div><h1>Guerras</h1><p>Crea partidas personalizadas y disfruta de la estrategia.</p></div></section>
      <section class="gr-config mc-panel" aria-labelledby="gr-config-t">
        <h2 class="pg-seccion" id="gr-config-t">Configuración de la partida</h2>
        <div class="gr-ajustes">
          <label class="gr-campo gr-c-nombre"><span>Nombre de la partida</span><input class="gr-caja" data-campo="sala" value="${esc(this.sala)}" maxlength="40" /></label>
          <label class="gr-campo"><span>Jugadores</span><span class="gr-caja">${GLIFO.grupo}<select data-campo="cuantos" aria-label="Número de jugadores">${Array.from({ length: MAXIMO - 1 }, (_, i) => `<option${i + 2 === n ? " selected" : ""}>${i + 2}</option>`).join("")}</select></span></label>
          <label class="gr-campo gr-c-mapa"><span>Mapa</span><span class="gr-caja">${GLIFO.mapa}<select data-campo="mapa"><option value="">Según los santuarios</option>${[...SANTUARIOS_GUERRA, ...TIERRAS_ANTERIORES].map((s) => `<option value="${s.escenario}"${s.escenario === this.mapa ? " selected" : ""}>${esc(nombreMapa(s.escenario))} · ${dificultadDe(s.escenario).nombre}</option>`).join("")}</select></span></label>
          <label class="gr-campo"><span>Mapa para</span><span class="gr-caja"><select data-campo="plazas" aria-label="Para cuántos jugadores es el mapa">${Array.from({ length: PLAZAS_MAXIMO - n + 1 }, (_, i) => `<option${i + n === plazas ? " selected" : ""}>${i + n}</option>`).join("")}</select></span></label>
        </div>
        <p class="pg-ayuda gr-ayuda-mapa">Dificultad: ${esc(cuentaDificultad(tierras))}. ${cuentaPlazas(plazas, n)}</p>
        <label class="gr-campo gr-modelos"><span>Quién contra quién</span><span class="gr-caja">${GLIFO.espadas}<select data-campo="grupos"><option value="">Todos contra todos</option><option value="si"${this.porGrupos ? " selected" : ""}>Por grupos de santuarios</option></select></span></label>
        ${this.porGrupos ? `<p class="pg-ayuda">Los santuarios de un grupo son aliados: ven lo mismo, no se quitan energía y se ayudan. Elige el grupo de cada uno en su ficha.${n === 2 ? " Con dos jugadores hay uno por grupo: añade más." : ""}</p>` : ""}
        ${this.mapa ? `<p class="pg-ayuda gr-ayuda-mapa">${esc(cuentaMapa(this.mapa))}</p>` : ""}
        <label class="gr-campo gr-modelos"><span>Modelos de las unidades</span><span class="gr-caja">${GLIFO.cubo}<select data-campo="modelos"><option value="ligeros"${this.completos ? "" : " selected"}>Ligeros</option><option value="completos"${this.completos ? " selected" : ""}>Completos, sin optimizar</option></select></span></label>
        ${this.completos ? `<p class="pg-ayuda">Cada unidad con el modelo de su santuario. Pesa mucho: baja varias decenas de MB y puede ir lento con ejércitos grandes, sobre todo en el móvil.</p>` : ""}
        <h2 class="gr-sub">Jugadores</h2>
        <div class="gr-bandos">${this.bandos.map((b, i) => this.tarjeta(b, i)).join("")}${lleno ? "" : `<button class="gr-hueco" data-anadir>${GLIFO.mas}<span>Añadir jugador</span></button>`}</div>
        ${lleno ? `<p class="pg-ayuda">Máximo de 8 jugadores.</p>` : ""}
      </section>
      <section class="gr-previa mc-panel" aria-labelledby="gr-previa-t">
        <h2 class="pg-seccion" id="gr-previa-t">Vista previa del mapa</h2>
        <div class="gr-mapa" role="img" aria-label="Vista previa: ${esc(biomas.map((e) => e.nombre).join(", "))}">${orden.map(marca).join("")}</div>
        <p>${this.mapa ? `Todo el mapa es «${esc(nombreMapa(this.mapa))}»` : "Mapa generado según los santuarios participantes"}</p>
      </section>
      <section class="gr-resumen mc-panel" aria-labelledby="gr-resumen-t">
        <h2 class="pg-seccion" id="gr-resumen-t">Resumen de la partida</h2>
        <ul><li>${GLIFO.grupo}Jugadores: ${n}</li><li>${GLIFO.arbol}Santuarios: ${santuarios}</li><li>${GLIFO.mapa}Mapa: ${this.mapa ? esc(nombreMapa(this.mapa)) : "según los santuarios"}, para ${plazas}</li><li>${GLIFO.espadas}Dificultad: ${esc(cuentaDificultad(tierras))}</li><li>${GLIFO.reloj}Modo: ${this.completos ? "Sin optimizar" : "Estándar"}</li></ul>
        ${this.porGrupos ? `<p class="gr-contra">${grupos.map(({ g, de }) => `<span><b>Grupo ${g}</b> ${de.map((b) => esc(b.nombre.trim() || `Jugador ${this.bandos.indexOf(b) + 1}`)).join(", ")}</span>`).join("<i>contra</i>")}</p>` : ""}
        <p class="pg-ayuda">${this.porGrupos ? "Un santuario queda fuera al perder su edificio maestro o un comandante colosal. Gana el grupo que deja fuera a todos los demás." : "Gana quien derribe el edificio maestro rival o un comandante colosal, todos contra todos."}</p>
      </section>
      <div class="gr-crear">
        ${nota ? `<i class="pg-candado" role="status"><b aria-hidden="true">⊘</b> ${esc(nota)}</i>` : ""}
        <button class="mc-oro" data-crear${falta ? " disabled" : ""}>${GLIFO.espadas}<span>Crear partida</span></button>
      </div>`;
    const mapa = tierras.join();
    if (mapa !== this.dibujado) {
      pintarMapa(this.lienzo, tierras);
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
    // (of those with final bosses: one without them would take level 5 from everybody, and that is to be chosen)
    const con = SANTUARIOS_GUERRA.filter((s) => s.jefes);
    const escenario = con[this.bandos.length % con.length]!.escenario;
    const heroe = HEROES.find((h) => !this.bandos.some((b) => b.heroe.id === h.id))!;
    this.bandos.push({ id: this.siguiente, nombre: heroe.nombre, tipo: "ia", escenario, color, heroe, grupo: grupoMenor(this.bandos.map((b) => b.grupo)) });
    this.siguiente++;
  }

  private ajustaGrupos(): void {
    primerasLetras(this.bandos.map((b) => b.grupo)).forEach((g, i) => (this.bandos[i]!.grupo = g));
  }

  private clic(t: HTMLElement): void {
    const b = t.closest<HTMLButtonElement>("button");
    if (!b || b.disabled) return;
    if (b.dataset.crear !== undefined) {
      const sala = ordenSala(this.bandos, this.porGrupos);
      b.disabled = true;
      b.querySelector("span")!.textContent = `Preparando «${this.sala.trim() || NOMBRE_SALA}»…`;
      return this.crear(sala.map((x) => ({ nombre: x.nombre.trim() || `Jugador ${x.id}`, escenario: x.escenario, color: PALETA.find((p) => p.id === x.color)!.color, ia: x.tipo === "ia", heroe: x.heroe, ...(this.porGrupos ? { grupo: LETRAS.indexOf(x.grupo as (typeof LETRAS)[number]) } : {}) })), { completos: this.completos, ...(this.mapa ? { mapa: this.mapa } : {}), ...(this.plazas > this.bandos.length ? { plazas: this.plazas } : {}) });
    }
    if (b.dataset.personaje !== undefined) {
      this.creando = this.bando(b)?.id;
      return this.ir("personaje");
    }
    const suyo = this.bando(b);
    if (b.dataset.anadir !== undefined && this.bandos.length < MAXIMO) {
      this.anadir();
      return this.repinta(`[data-bando="${this.siguiente - 1}"] .gr-tinte`);
    }
    if (b.dataset.quitar && this.bandos.length > 2) {
      this.bandos = this.bandos.filter((x) => x.id !== Number(b.dataset.quitar));
      this.ajustaGrupos();
      return this.repinta("[data-anadir]");
    }
    if (!suyo) return;
    if (b.dataset.elegir !== undefined || b.dataset.heroe) {
      const h = [...this.propios(), ...HEROES].find((x) => x.id === b.dataset.heroe);
      if (h) this.ponHeroe(suyo, h);
      this.eligiendo = this.eligiendo === suyo.id ? undefined : suyo.id;
      this.repinta(`[data-bando="${suyo.id}"] .gr-cara`);
      return this.cuerpo.querySelector(".gr-heroes")?.scrollIntoView({ block: "center" });
    }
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
      this.ajustaGrupos();
      return this.repinta('[data-campo="cuantos"]');
    }
    if (s.dataset.campo === "mapa") {
      this.mapa = s.value;
      return this.repinta('[data-campo="mapa"]');
    }
    if (s.dataset.campo === "plazas") {
      this.plazas = Number(s.value);
      return this.repinta('[data-campo="plazas"]');
    }
    if (s.dataset.campo === "grupos") {
      this.porGrupos = !!s.value;
      // Each time they are asked for, halves to start from.
      if (this.porGrupos) repartoGrupos(this.bandos.length).forEach((g, i) => (this.bandos[i]!.grupo = g));
      return this.repinta('[data-campo="grupos"]');
    }
    if (s.dataset.campo === "modelos") {
      this.completos = s.value === "completos";
      return this.repinta('[data-campo="modelos"]');
    }
    const b = this.bando(s);
    if (!b) return;
    if (s.dataset.campo === "tipo") b.tipo = s.value === "ia" ? "ia" : "humano";
    else if (s.dataset.campo === "escenario") b.escenario = s.value;
    else if (s.dataset.campo === "grupo") b.grupo = s.value;
    else return;
    this.repinta(`[data-bando="${b.id}"] [data-campo="${s.dataset.campo}"]`);
  }
}
