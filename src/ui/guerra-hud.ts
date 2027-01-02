import { ABOMINACION, haVencido } from "@modules/macrocosmos/data/grupos-fauna";
import { QUIMERA } from "@modules/macrocosmos/data/quimeras";
import { VirtualStick } from "../adapters/input/stick";
import { DUREZA, EDIFICIOS, EVOLUCION, NIVELES, RECURSOS, combateDe, edificio, esNuevoMaestro, nivel, type Gastable, type Nivel, type Precio, type Recurso, type Rol } from "@modules/macrocosmos/data/ejercito";
import { FORMA_LIBERADA, hechizo } from "@modules/macrocosmos/data/hechizos";
import { investigacion, investigacionesEn, type Investigacion } from "@modules/macrocosmos/data/investigaciones";
import { CATASTROFE, COLOR_NIVEL_FAUNA, dificultadDe, edificioDe, guardianesDe, santuarioGuerra, traeClave } from "@modules/macrocosmos/data/santuarios-guerra";
import { COMANDANTE, MAPA, VISION } from "@modules/macrocosmos/data/mapa";
import { PARTIDA } from "@modules/macrocosmos/data/partida";
import { ALIMENTA, NACEN, TITAN } from "@modules/macrocosmos/data/neutrales";
import { DUELO_FAUNA } from "@modules/macrocosmos/data/duelos-fauna";
import { ROL } from "@modules/macrocosmos/data/roles";
import { NACE } from "@modules/macrocosmos/domain/catastrofe";
import { FORMACION, NEVAEH, formacionEn } from "@modules/macrocosmos/data/heroes";
import { TOPE } from "@modules/macrocosmos/domain/heroe";
import { MARCAS, ampliacion, coste, endurecimiento, reparacion, saberNivel } from "@modules/macrocosmos/domain/ejercito";
import { avanceHeroe, formandose, haciendo, htmlFormacion, htmlHeroe, quienCrece, type OpcionHeroe } from "./heroe-guerra";
import { HORARIO } from "@modules/macrocosmos/data/horario";
import { diceQuehacer } from "@modules/macrocosmos/domain/jornada-guerra";
import { fichaDeQuien, htmlEstados, htmlMarco, htmlMirado, htmlNatales, htmlStats, nombreEspecie, retratadoAnimal, retratadoDe, type Heroes, type Retratado } from "./marco-unidad";
import { cuentaRol, htmlTablero, nombreRol } from "./roles-guerra";
import { juntos, type Animo } from "@modules/macrocosmos/domain/ficha";
import type { Animal } from "@modules/macrocosmos/domain/fauna-campo";
import type { Recuerdo } from "@modules/macrocosmos/domain/niebla";
import { PARA_SIN_NADIE, conPuestos } from "@modules/macrocosmos/data/trabajo";
import { atencionDe, automatico, puestosDe } from "@modules/macrocosmos/domain/trabajo";
import { esAnimal, claseDe, enCampo, esNucleo, seLibera, solidezDe, type BandoGuerra, type EdificioGuerra, type Partida, type Trampa, type UnidadGuerra } from "@modules/macrocosmos/domain/partida";
import { SUMERGIDO } from "@modules/macrocosmos/domain/terreno";
import { SIGNO_PX, aparta } from "./signos-mapa";
import "./guerra.css";

import { RESTAURANTES } from "@modules/macrocosmos/data/despensa";
import { ECONOMIA, SERVICIOS } from "@modules/macrocosmos/data/economia";
import { TERMINAL } from "@modules/macrocosmos/data/turismo";
import { DINERO, conDinero, ponDinero, htmlEconomia, htmlExternos, htmlVisitas } from "./economia-guerra";

/**
 * THE WAR'S CONTROLS (docs/design/macrocosmos.md §7), phone first: what one has, above; the field's map, which takes the
 * camera there; a joystick for the camera (reglas.md §5.7) and its zoom; the troop; and one sheet at the foot with what
 * was asked for: what may be built, a building's own, or those chosen. Every thing one cannot do says why.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** How many cards a list holds: what its tab tells. */
const cartasDe = (html: string): number => html.split('class="gu-carta"').length - 1;

export const RECURSO: Readonly<Record<Recurso, { readonly icono: string; readonly nombre: string }>> = {
  energia: { icono: "⚡", nombre: "Energía" },
  biomasa: { icono: "🌿", nombre: "Biomasa" },
  materiaTecnica: { icono: "🔩", nombre: "Materia técnica" },
  alimentos: { icono: "🍎", nombre: "Alimentos" },
  conocimiento: { icono: "📘", nombre: "Conocimiento" },
};
const ORDEN: readonly Recurso[] = ["energia", "biomasa", "materiaTecnica", "alimentos", "conocimiento"];

/** What a mark of conocimiento unlocks, in words. */
export const desbloquea = (m: (typeof MARCAS)[number], santuario: string): string =>
  [...m.edificios.map((id) => edificioDe(id, santuario)!.nombre), ...m.niveles.map((n) => `${nivel(n).nombre} (nivel ${n})`)].join(" y ");

/** Why not yet, at the foot of a card: what is only short of something to spend comes and goes by the second, so it goes beside the price, where its line already is. */
const esGastable = (m: string): boolean => (RECURSOS as readonly string[]).includes(m) && m !== "conocimiento";
/** What else comes and goes with what one asks for, said short to fit there. */
const CORTO: Readonly<Record<string, string>> = { ocupado: "Ya hay algo en marcha", maximo: "Al máximo", tope: "Ya contigo o en camino", poblacion: "Faltan Residencias", sitio: "No quedan solares", existe: "Ya lo tienes" };
/** The foot of a card: its price and, beside it, how it stands (`va`: under way, or done). */
const pie = (coste: string, falta = "", va = ""): string => `<span class="gu-pie">${coste}${va ? `<i class="gu-va">${va}</i>` : falta ? `<i>⊘ ${esc(falta)}</i>` : ""}</span>`;
/** How long a notice stays (ms), and how many there are at once. */
const AVISO = { ms: 5000, cuantos: 3 } as const;

/** Why something cannot be done now, in words (`saber`: the conocimiento it asks for; `antes`: the research it asks for). */
export function porque(m: string, p: Partida, b: BandoGuerra, saber = 0, antes?: string): string {
  if (m === "conocimiento") return `Se desbloquea con ${saber} de conocimiento (llevas ${Math.floor(b.recursos.conocimiento)})`;
  if ((RECURSOS as readonly string[]).includes(m)) return `Falta ${RECURSO[m as Recurso].nombre.toLowerCase()}`;
  const sinJefe = p.bandos.map((x) => santuarioGuerra(x.santuario)!).find((s) => !s.jefes?.length);
  return (
    {
      existe: "Ya lo tienes",
      sitio: "No quedan solares",
      grado: `Pide subir de grado el edificio principal (ahora, ${b.grado})`,
      edificio: "Falta su edificio",
      poblacion: p.gente(b).tope >= p.limite ? `Tu santuario está lleno: en este mapa, ${p.limite} de población cada uno` : "Falta población: construye Residencias",
      tope: "Ya está contigo o en camino: solo puede haber uno de cada uno",
      maximo: "Al máximo",
      ocupado: "Ya hay algo en marcha aquí",
      nadie: "Nadie lo atiende: mete a alguien a trabajar dentro",
      investigacion: `Antes, la investigación «${investigacion(antes ?? "")?.nombre ?? ""}»`,
      combate: `Antes, la investigación «${investigacion(antes ?? "")?.nombre ?? ""}» del ${edificio(investigacion(antes ?? "")?.edificio ?? "")?.nombre.toLowerCase() ?? "centro de entrenamiento"}`,
      animales: `Antes, enfréntate a los animales del mapa: ${nivel(2).animales} especies (llevas ${b.vencidos.length}). Elige a tu gente y toca a un animal`,
      quimera: "Antes, vence a una quimera del mapa: va con los grupos de señal naranja o roja",
      abominacion: "Antes, vence a una abominación del mapa: va con el grupo de señal morada",
      requiere: `Antes, «${investigacion(antes ?? "")?.nombre ?? ""}»`,
      hecha: "Ya investigada",
      no: "No sabe ese hechizo",
      descansa: "Ahora no puede lanzarlo",
      cansada: "Está sin aliento: gastó su energía y tiene que recuperarla",
      calla: "Está aturdido: no puede lanzar hechizos",
      enfria: "Aún no está listo",
      lejos: "Demasiado lejos: acércalo",
      jefe: `${sinJefe?.nombre ?? "Un santuario"} aún no tiene su jefe final: en esta guerra no juega ninguno`,
    }[m] ?? m
  );
}

const precio = (c: Precio, r: BandoGuerra["recursos"]): string =>
  ORDEN.filter((k): k is Gastable => k !== "conocimiento" && !!c[k]).map((k) => `<span class="gu-precio${r[k] < c[k]! ? " falta" : ""}" title="${RECURSO[k].nombre}">${RECURSO[k].icono}${c[k]}</span>`).join("") || "<span class=\"gu-precio\">Gratis</span>";
/** A price in whole numbers (never less than 1 of what it asks for). */
const redondo = (c: Precio): Precio => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Math.max(1, Math.round(v))]));
const reloj = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export type Hoja = { readonly tipo: "construir" } | { readonly tipo: "edificio"; readonly id: number } | { readonly tipo: "tropa" } | { /** A rival or an animal, looked at (marco-unidad.ts). */ readonly tipo: "mira"; readonly id: number } | { /** The board of roles (roles-guerra.ts). */ readonly tipo: "roles" } | { /** What is trained, all of it; that building's first. */ readonly tipo: "formaciones"; readonly id?: number } | { /** What is bought in that building. */ readonly tipo: "mejoras"; readonly id: number } | { /** The money, the restaurant and the larder (economia-guerra.ts). */ readonly tipo: "economia" } | { readonly tipo: "pausa" } | { readonly tipo: "ayuda" } | { /** Nevaeh, in sight: her lessons. */ readonly tipo: "nevaeh" };

export interface MandoGuerra {
  readonly partida: Partida;
  readonly mio: BandoGuerra;
  readonly colores: readonly string[];
  /** Who one's hero is, if one has any. */
  readonly heroe?: OpcionHeroe;
  elegidas(): readonly UnidadGuerra[];
  /** Each side's hero, as chosen in the room. */
  readonly heroes: Heroes;
  /** Puts in that slot the living face of whoever the frame is about (none: nobody is looked at). */
  retrata(sitio: HTMLElement | undefined, q?: Retratado, animo?: Animo): void;
  /** Starts choosing a plot for this building (or stops, with none). */
  construir(tipo: string | undefined): void;
  /** `jefe`: at level 5, which of its sanctuary's final bosses. */
  reclutar(n: Nivel, jefe?: number): void;
  /** Those of one's own (ids) stay in that role, or rotate each working day (or no longer). */
  ponRol(ids: readonly number[], rol: Rol): void;
  rotar(ids: readonly number[], si: boolean): void;
  /** Chooses that one and takes the camera to them. */
  veA(id: number): void;
  mejorar(): void;
  /** Buys a research of one of its buildings, grows a building a step, or turns one of the tester's tricks. */
  investigar(id: string): void;
  ampliar(id: number): void;
  /** One more level of hardness for that building. */
  endurecer(id: number): void;
  /** The nearest of one's people with nothing to do goes in to work in that building; one of those inside comes out. */
  entrar(id: number): void;
  sacar(id: number): void;
  /** Someone from outside is paid to work at a post of that building; one of them goes. */
  contratar(id: number): void;
  despedirExterno(id: number): void;
  trampa(cual: Trampa, si: boolean): void;
  tropa(): void;
  /** Chooses the hero (or that Wendigo) and takes the camera to them; training, to their building. */
  alHeroe(u?: number): void;
  /** Buys those their next training in that building: one alone, whatever they are at; several, those who are free. */
  formar(id: number, quienes: readonly number[]): void;
  /** That one leaves the training, and what was asked for after it. */
  dejarFormarse(id: number): void;
  /** Sends one more to build or mend that building: the nearest one free. */
  llamar(id: number): void;
  soltar(): void;
  soloNivel(n: Nivel): void;
  /** Those chosen go back to their base and wait there. */
  aCasa(): void;
  /** The catastrophe among those chosen changes shape. */
  forma(): void;
  /** The one chosen casts that spell of its own (data/hechizos.ts): at once round itself, or where the next tap falls. */
  hechizo(id: string): void;
  irA(x: number, z: number): void;
  velocidad(): number;
  cambiaVelocidad(): void;
  otra(): void;
  salir(): void;
  /** Where the camera looks and how much it takes in (m), for the map. */
  mirada(): { readonly x: number; readonly z: number; readonly r: number };
}

/** She keeps her own clothes under water too. */
const NEVAEH_CARA: Retratado = { tipo: "persona", nombre: NEVAEH.id, agua: false };

/** Something under way, in the strip of a sheet. */
const carga = (texto: string, falta: number, k: number, mas = ""): string => `<div class="gu-progreso"><span>${texto}</span><b>${Math.ceil(falta)} s${mas}</b><i style="--k:${k.toFixed(2)}"></i></div>`;

export class GuerraHud {
  readonly el = document.createElement("div");
  /** The joystick's push (−1…1) and the zoom held. */
  /** The camera's stick: the same one as every level's (reglas.md §5.7). */
  private readonly mando: VirtualStick;
  zoom: -1 | 0 | 1 = 0;
  hoja: Hoja | undefined;
  /** The building whose trainings were looked at last. */
  private escuela: number | undefined;
  /** The building a sheet of its own was opened from: closing it goes back there. */
  private vuelve: number | undefined;
  private abierta = "";
  /** The researches this sheet has shown since it was opened, in order: one bought, or finished, stays where it was. */
  private readonly siguen = new Set<string>();
  /** How tall each card has been since then, at that width: none shrinks under a finger. */
  private readonly alturas = new Map<string, number>();
  private ancho = 0;
  /** How far the strip of what is under way was slid, to put it back when the sheet is drawn again. */
  private franja = 0;
  private readonly partes = new Map<string, string>();
  private ultimo = 0;
  private final = false;
  /** The map's own pictures: the land (a dot per cell, drawn once) and the dark over it. */
  private readonly tierra = document.createElement("canvas");
  private readonly sombra = document.createElement("canvas");

  constructor(
    root: HTMLElement,
    private readonly m: MandoGuerra,
  ) {
    this.el.className = "gu-hud";
    this.el.innerHTML = `
      <header class="gu-arriba"><button class="gu-recursos" data-a="economia" data-p="recursos" aria-label="Recursos: ver el dinero, el restaurante y la despensa"></button><div class="gu-estado"><button data-a="roles" data-p="gente" title="Población y roles"></button><button data-a="formaciones">🎓<small>Formar</small></button><button data-a="mejoras">⬆<small>Mejoras</small></button><div data-p="estado"></div></div></header>
      <button class="gu-pausa" data-a="pausa" aria-label="Pausa y ayuda">❚❚</button>
      <canvas class="gu-mapa" width="208" height="208" role="img" aria-label="Mapa: toca para llevar la cámara"></canvas>
      <div class="gu-heroe" data-p="heroe"></div>
      <div class="gu-avisos" role="status" aria-live="polite"></div>
      <div class="gu-pista" data-p="pista"></div>
      <div class="gu-zoom"><button data-zoom="1" aria-label="Acercar">+</button><button data-zoom="-1" aria-label="Alejar">−</button></div>
      <nav class="gu-acciones"><button data-a="tropa">⚔<small>Tropa</small></button><button data-a="construir" class="gu-naranja">🔨<small>Construir</small></button></nav>
      <section class="gu-hoja hidden" data-p="hoja" aria-label="Panel"></section>
      <section class="gu-final hidden" data-p="final" role="dialog" aria-label="Fin de la guerra"></section>`;
    root.appendChild(this.el);
    this.el.addEventListener("click", (e) => this.clic(e.target as HTMLElement));
    this.mapaTocado();
    this.pintaTierra();
    this.mando = new VirtualStick(this.el, "gu-palanca", "");
    // Where the sheet and the end's screen, which come later, cover it.
    this.el.querySelector(".gu-zoom")!.before(this.mando.el);
    this.mando.el.setAttribute("aria-label", "Mover la cámara");
    for (const b of this.el.querySelectorAll<HTMLElement>("[data-zoom]")) {
      b.addEventListener("pointerdown", () => (this.zoom = Number(b.dataset.zoom) as 1 | -1));
      for (const f of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(f, () => (this.zoom = 0));
    }
  }

  abre(h: Hoja | undefined): void {
    this.vuelve = undefined;
    const fila = this.el.querySelector(".gu-hoja .gu-fila:not(.gu-hechizos)");
    if (fila) fila.scrollLeft = 0;
    this.hoja = h;
    this.pinta(true);
  }

  /** The sheet of the trainings of that building; none said, of the one looked at last. */
  private formaciones(id = this.escuela): Hoja {
    this.escuela = id;
    return { tipo: "formaciones", ...(id === undefined ? {} : { id }) };
  }

  private cual(): string {
    return this.hoja ? `${this.hoja.tipo}|${"id" in this.hoja ? this.hoja.id : ""}` : "";
  }
  private estrena(): boolean {
    return this.cual() !== this.abierta;
  }

  /** Every card as tall as it has been: a reason that goes does not pull up those under it. */
  private sostiene(hoja: HTMLElement): void {
    if (this.ancho !== hoja.clientWidth) this.alturas.clear();
    this.ancho = hoja.clientWidth;
    const cartas = [...hoja.querySelectorAll<HTMLElement>(".gu-carta")].map((c) => [c, JSON.stringify(c.dataset), c.getBoundingClientRect().height] as const);
    for (const [c, k, alto] of cartas) {
      const antes = this.alturas.get(k) ?? 0;
      if (antes > alto) c.style.minHeight = `${antes}px`;
      else this.alturas.set(k, alto);
    }
  }

  /** Another sheet starts at its top (the same one, redrawn, stays where the finger left it). */
  private arriba(): void {
    if (this.estrena()) this.el.querySelector(".gu-hoja")!.scrollTop = 0;
    this.abierta = this.cual();
  }

  aviso(texto: string, clase: "bien" | "mal" | "" = "", sitio?: { readonly x: number; readonly z: number }): void {
    const caja = this.el.querySelector<HTMLElement>(".gu-avisos")!;
    const b = document.createElement(sitio ? "button" : "p");
    b.className = `gu-aviso ${clase}`;
    b.dataset.texto = texto;
    b.textContent = texto + (sitio ? " · Ver" : "");
    if (sitio) b.addEventListener("click", () => this.m.irA(sitio.x, sitio.z));
    // None moves another: one that goes leaves its place empty until the next takes it, and the same one again stays put.
    const puestos = [...caja.children] as HTMLElement[];
    caja.append(b);
    const alto = b.offsetHeight;
    const vacio = (x: HTMLElement) => x.classList.contains("ido");
    const igual = puestos.find((x) => x.dataset.texto === texto && !vacio(x));
    const cabe = puestos.find((x) => vacio(x) && x.offsetHeight >= alto);
    const viejo = puestos.length >= AVISO.cuantos ? (puestos.find(vacio) ?? puestos.reduce((x, y) => (Number(y.dataset.t) < Number(x.dataset.t) ? y : x))) : undefined;
    const sitioDe = igual ?? cabe ?? viejo;
    if (sitioDe) {
      // (as tall as the one it takes the place of, with another under it)
      if (sitioDe !== puestos.at(-1)) b.style.minHeight = `${sitioDe.offsetHeight}px`;
      sitioDe.replaceWith(b);
    }
    b.dataset.t = String(performance.now());
    window.setTimeout(() => {
      b.classList.add("ido");
      while (caja.lastElementChild?.classList.contains("ido")) caja.lastElementChild.remove();
    }, AVISO.ms);
  }

  /** Called every frame; draws a few times a second, and only what changed (a button under a finger is not replaced). */
  frame(ahora: number): void {
    if (ahora - this.ultimo < 220) return;
    this.ultimo = ahora;
    this.pinta();
  }

  private pon(p: string, html: string): void {
    if (this.partes.get(p) === html) return;
    this.partes.set(p, html);
    const el = this.el.querySelector<HTMLElement>(`[data-p="${p}"]`)!;
    const y = el.scrollTop;
    if (p === "hoja") this.franja = el.querySelector(".gu-marcha")?.scrollLeft ?? 0;
    const rueda = ".gu-oficios, .gu-fila:not(.gu-hechizos)";
    const x = el.querySelector(rueda)?.scrollLeft ?? 0;
    el.innerHTML = html;
    if (p === "hoja") this.sostiene(el);
    el.scrollTop = y;
    const fila = el.querySelector(rueda);
    if (fila) fila.scrollLeft = x;
    // Its own parts (what runs by the second) are new.
    if (p === "heroe") for (const k of [...this.partes.keys()]) if (k.startsWith("haciendo-")) this.partes.delete(k);
    if (p === "hoja") for (const k of ["estado-edificio", "marcha", "energia", "recarga", "stats", "quehacer", "estados", "se-va", "visitas", "economia"]) this.partes.delete(k);
  }

  private pinta(yaEsta = false): void {
    const { partida: p, mio: b } = this.m;
    if (yaEsta) this.partes.delete("hoja");
    const g = { ...p.gana(b), alimentos: p.ritmoComida(b) };
    this.pon("recursos", ORDEN.map((k) => `<span class="gu-recurso" title="${RECURSO[k].nombre}"><b>${RECURSO[k].icono} ${Math.floor(b.recursos[k])}</b><small>${g[k] < 0 ? "−" : "+"}${Math.abs(Math.round(g[k]))}/min</small></span>`).join("") + this.htmlDinero());
    const gente = p.gente(b);
    // (the board's button apart: the clock would replace it under the finger each second)
    this.pon("gente", `👥 ${gente.usado}/${gente.tope}<small>Roles</small>`);
    this.pon("estado", `<span>Grado ${b.grado}<br>⏱ ${reloj(p.tiempo)}</span><button data-a="velocidad" aria-label="Velocidad: por ${this.m.velocidad()}">×${this.m.velocidad()}</button>`);
    const crecen = p.crecientes(b);
    this.pon("heroe", crecen.map((u) => htmlHeroe(quienCrece(this.m.heroe, b, u), u)).join(""));
    for (const u of crecen) {
      this.pon(`haciendo-${u.id}`, haciendo(u));
      this.el.querySelector<HTMLElement>(`.gu-heroe [data-u="${u.id}"]`)!.style.setProperty("--k", avanceHeroe(u));
    }
    // What was chosen may have gone.
    if (this.hoja?.tipo === "edificio" && !p.sabe(b, this.hoja.id)) this.hoja = undefined;
    if (this.hoja?.tipo === "mejoras") {
      const es = this.suyos();
      const { id } = this.hoja;
      if (!es.some((x) => x.e.id === id)) this.hoja = es[0] && { tipo: "mejoras", id: es[0].e.id };
    }
    const us = this.m.elegidas();
    if (this.hoja?.tipo === "tropa" && !us.length) this.hoja = undefined;
    const mirado = this.mirado();
    if (this.hoja?.tipo === "mira" && !mirado) this.hoja = us.length ? { tipo: "tropa" } : undefined;
    if (this.hoja?.tipo === "nevaeh" && !p.niebla.ve(b.id, p.nevaeh.x, p.nevaeh.z)) this.hoja = undefined;
    const el = this.el.querySelector(".gu-hoja")!;
    el.classList.toggle("hidden", !this.hoja);
    // Those chosen take one line over the controls: the camera and the field stay at hand to send them.
    const barra = this.hoja?.tipo === "tropa" || this.hoja?.tipo === "mira";
    el.classList.toggle("barra", barra);
    el.classList.toggle("alta", this.hoja?.tipo === "roles" || this.hoja?.tipo === "economia" || this.hoja?.tipo === "formaciones" || this.hoja?.tipo === "mejoras");
    this.el.classList.toggle("con-barra", barra);
    this.el.classList.toggle("con-hoja", !!this.hoja && !barra);
    // One with loads and lists keeps its height, whatever it holds: what is over it does not come and go.
    const { hoja } = this;
    el.classList.toggle("fija", hoja?.tipo === "formaciones" || hoja?.tipo === "mejoras" || hoja?.tipo === "economia" || hoja?.tipo === "construir" || hoja?.tipo === "nevaeh" || (hoja?.tipo === "edificio" && p.sabe(b, hoja.id)!.bando === b.id));
    if (this.estrena()) this.siguen.clear(), this.alturas.clear();
    if (this.hoja) this.pon("hoja", this.htmlHoja(this.hoja, us)), ponDinero(el, p, b);
    if (this.hoja?.tipo === "economia") this.pon("economia", htmlEconomia(p, b));
    if (this.hoja?.tipo === "nevaeh") this.pon("se-va", reloj(Math.max(0, p.nevaeh.falta)));
    this.arriba();
    if (this.hoja?.tipo === "tropa") this.vivos(us);
    this.retrata(us, mirado);
    if (this.hoja?.tipo === "edificio" || this.hoja?.tipo === "mejoras") this.marcha(p.sabe(b, this.hoja.id)!);
    if (this.hoja?.tipo === "formaciones") this.enMarcha(formandose(p, b, this.m.heroe).map((f) => carga(f.texto, f.falta, f.k)));
    this.mapa();
  }

  private htmlDinero(): string {
    const { partida: p, mio: b } = this.m;
    const c = p.cuentas(b);
    const va = Math.round(c.entra - c.sale);
    return `<span class="gu-recurso" title="Dinero"><b>${DINERO} ${Math.floor(b.dinero)}</b><small>${va < 0 ? "−" : "+"}${Math.abs(va)}/min</small></span>`;
  }

  /** Who is still to come to one's own land, and when. */
  private htmlFaltan(): string {
    const { partida: p, mio } = this.m;
    const n = p.neutrales.nacen.find((x) => x.lado === mio.lado);
    const t = p.titanes?.todos[mio.id];
    return [n && `En tus tierras, la próxima ${n.cual === "quimera" ? "quimera" : "abominación"} nace en ${reloj(Math.max(0, n.enS - p.tiempo))}.`, t && (t.a.fuera ? `Tu titán llega en ${reloj(Math.max(0, t.falta))}.` : "Tu titán ya está aquí.")].filter(Boolean).join(" ");
  }

  /** The rival or the animal looked at, while it is there and in sight. */
  mirado(): { readonly u?: UnidadGuerra; readonly a?: Animal } | undefined {
    if (this.hoja?.tipo !== "mira") return undefined;
    const { partida: p, mio: b } = this.m;
    const q = p.blanco(this.hoja.id);
    const x = q?.u ?? q?.a;
    if (!q || !x || q.a?.fuera === "lejos" || (q.u && !enCampo(q.u)) || (q.u?.bando !== b.id && !p.niebla.ve(b.id, x.x, x.z))) return undefined;
    return q.u ? { u: q.u } : { a: q.a! };
  }

  /** Its face, its energy and its numbers now. */
  private retrata(us: readonly UnidadGuerra[], mirado: { readonly u?: UnidadGuerra; readonly a?: Animal } | undefined): void {
    const sitio = this.el.querySelector<HTMLElement>(".gu-hoja [data-cara]") ?? undefined;
    if (sitio && this.hoja?.tipo === "nevaeh") return this.m.retrata(sitio, NEVAEH_CARA, "paz");
    const { partida: p, heroes } = this.m;
    const g = this.hoja?.tipo === "tropa" ? juntos(p, us) : undefined;
    const q = mirado ?? (g && { u: g.cara });
    if (!q || !sitio) return this.m.retrata(undefined);
    const f = fichaDeQuien(p, q);
    this.m.retrata(sitio, q.u ? retratadoDe(p, q.u, heroes) : retratadoAnimal(q.a!), f.animo);
    const [energia, lleno] = g ? [g.energia, g.lleno] : [f.energia, f.lleno];
    const vida = this.el.querySelector<HTMLElement>("[data-vida]")!;
    vida.style.setProperty("--k", (energia / lleno).toFixed(3));
    vida.dataset.queda = energia / lleno > 0.55 ? "bien" : energia / lleno > 0.25 ? "justa" : "poca";
    const agotados = g && us.length > 1 ? us.filter((u) => u.cansada).length : 0;
    this.pon("energia", `${Math.ceil(energia)} de ${Math.round(lleno)} de energía${agotados ? ` · ${agotados} sin aliento` : ""}`);
    if (g && us.length > 1) return;
    this.pon("stats", htmlStats(f));
    if (g) this.pon("quehacer", esc([p.diceHoras(g.cara), g.cara.trabaja === undefined ? diceQuehacer(g.cara) : "Trabaja dentro"].filter(Boolean).join(" · ")));
    this.pon("estados", htmlEstados(f));
  }

  /** One line over the controls: what to do now (none: hidden). */
  pista(texto: string, cancelar = false): void {
    this.pon("pista", texto ? `<span>${esc(texto)}</span>${cancelar ? `<button data-a="cancelar">Cancelar</button>` : ""}` : "");
  }

  /** `cargas`: with a strip under it for what is under way, always there (`enMarcha`); a building's, with the place of the button that calls someone to mend it too (seen only when it needs it). */
  private cabeza(titulo: string, sub = "", cargas: "" | "franja" | "edificio" = ""): string {
    return `<header${cargas ? ` class="con-marcha"` : ""}><div><h2>${titulo}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${cargas === "edificio" ? `<button class="gu-llamar" data-a="llamar" title="Va a repararlo el más cercano de los libres" aria-label="Que venga alguien a repararlo">🔧<small>Reparar</small></button>` : ""}<button data-a="cerrar" aria-label="Cerrar">✕</button>${cargas ? `<div class="gu-marcha" data-p="marcha"></div>` : ""}</header>`;
  }

  private htmlHoja(h: Hoja, us: readonly UnidadGuerra[]): string {
    const { partida: p, mio: b } = this.m;
    if (h.tipo === "construir") {
      return `${this.cabeza("Construir", `${p.libres(b).length} solares libres, contando los de los puntos clave donde tienes gente`)}<div class="gu-lista">${EDIFICIOS.filter((e) => !esNucleo(e.id))
        .map((q) => edificioDe(q.id, b.tierra)!)
        .map((e) => {
          const r = p.puedeConstruir(b, e.id);
          const n = p.edificios.filter((x) => x.bando === b.id && x.tipo === e.id).length;
          return `<button class="gu-carta" data-obra="${e.id}"${r.ok ? "" : " disabled"}><b>${esc(e.nombre)}${n ? ` <em>×${n}</em>` : ""}</b><small>${esc(e.da)}</small>${this.pide(precio(e.coste, b.recursos) + conDinero(e.coste), r, e.conocimiento)}</button>`;
        })
        .join("")}</div>`;
    }
    if (h.tipo === "edificio") return this.htmlEdificio(p.sabe(b, h.id)!);
    if (h.tipo === "tropa") return this.htmlTropa(us);
    if (h.tipo === "mira") return htmlMirado(p, this.mirado()!, this.m.colores, this.m.heroes, b.id);
    if (h.tipo === "nevaeh") {
      return `${this.cabeza(NEVAEH.nombre, `Se va a otro escondite en <span data-p="se-va"></span>`)}<div class="gu-nevaeh"><div class="gu-cara" data-cara><img src="${import.meta.env.BASE_URL}portada/cara-${NEVAEH.id}.webp" alt="" /></div><p>No es de ningún bando y su nivel no tiene límite: enseña a cualquiera, hasta el nivel ${TOPE}, y mucho más que un edificio. Si se va antes de acabar, recuperas lo pagado.</p></div>${htmlFormacion(p, b, this.m.heroe, p.nevaeh.id, (c) => precio(c, b.recursos))}`;
    }
    if (h.tipo === "formaciones") return this.htmlHojaFormaciones(h.id);
    if (h.tipo === "mejoras") return this.htmlHojaMejoras(h.id);
    if (h.tipo === "economia") return `${this.cabeza("Economía", "Lo que dejan las visitas y lo que se come")}<div data-p="economia"></div>`;
    if (h.tipo === "roles") return this.cabeza("Roles", "Todos saben hacer de todo") + htmlTablero(p, b, (u) => quienCrece(this.m.heroe, b, u).nombre);
    if (h.tipo === "ayuda" || h.tipo === "pausa") {
      const solo = new Set(p.bandos.map((x) => x.grupo)).size === p.bandos.length;
      const mas = dificultadDe(b.tierra).niveles;
      const conLuz = p.bandos.map((x) => ({ clave: traeClave(x.tierra), quienes: santuarioGuerra(x.tierra)?.comandante ? "los Solares" : "las parejas del oasis" })).filter((c) => c.clave.energia);
      return `${this.cabeza(h.tipo === "pausa" ? "En pausa" : "Cómo se juega", "Guerra amistosa: nadie se hace daño")}${this.htmlGrupos()}<ol class="gu-ayuda">
        <li><b>Construye</b> en los solares de tu santuario: cada edificio da algo. Nada se levanta ni se repara solo: <b>todos saben hacerlo</b>. Con gente elegida, lo hacen ellos, y cuantos más, menos tarda; sin nadie elegido, empieza el más cercano. Para <b>reparar</b>, elige gente y toca el edificio.</li>
        <li><b>Todo cansa</b>: construir, reparar, curar, golpear y lanzar hechizos gastan la energía de quien lo hace; un golpe, también la del rival. Quien la agota no se rinde: se queda sin aliento y descansa un poco antes de seguir. En calma se recupera.</li>
        <li><b>El mapa está a oscuras</b> donde no tienes a nadie: manda a quien esté de explorador 🧭 (o a quien quieras) a mirar. Montañas y bosques cierran el paso y la vista.</li>
        <li><b>Los comandantes</b>, del Agua 💧, del Fuego Abisal 🌋 (bajo el mar), parejas del Agua y del Fuego 💧🔥 (bajo tierra) o Solares 🪼, son los puntos clave: con gente tuya allí se construye a su alrededor, y dan ${COMANDANTE.agua} de agua por minuto${conLuz.length ? ` (${[...new Set(conLuz.map((c) => c.quienes))].join(" y ")}, ${conLuz[0]!.clave.agua} de agua y ${conLuz[0]!.clave.energia * PARTIDA.ritmo} de energía)` : ""}.</li>
        <li><b>Toca un edificio</b> tuyo: del Edificio maestro salen tus <b>residentes</b> (los personajes del mundo abierto, cada uno una sola vez, y gente con nombres de todo el mundo) y de otros, los maestros y las insignias; en «Mejoras» ⬆ están sus salas, ampliarlo y su dureza.</li>
        <li><b>El conocimiento</b> 📘 no se gasta: se compra por paquetes en el Centro de ciencias y, al juntar más, se desbloquean edificios y niveles.</li>
        <li><b>Jornadas por horas</b>: tus residentes y maestros trabajan ${HORARIO.trabajoH} horas, estudian ${HORARIO.estudioH} y tienen ${HORARIO.libreH} libres (un día dura ${(HORARIO.horaS * HORARIO.diaH) / 60} minutos). Cada uno empieza a su hora, así que siempre hay alguien en su puesto: cada puesto tiene su relevo. En su tiempo libre no aceptan trabajo, pero puedes llevarlos a pelear. Trabajar dentro cansa poco a poco. Si <b>atacan tus edificios</b>, las jornadas se pausan y todos están disponibles; pasada la calma, descansa un día la mitad que más lo necesita, al siguiente la otra, y todo sigue donde estaba.</li>
        <li><b>El dinero</b> ${DINERO} lo deja la gente de fuera que se aloja, come, entrena o investiga en tu santuario, si alguien atiende esos edificios. Cada <b>Residencias</b>, con su plaza, trae más visitas a todos los demás. Con un <b>Hospital</b> atendido, cada visita paga además su seguro de vida, y los animales de tu tierra se levantan antes de los duelos. Paga los recursos que te falten para construir, una cuadrilla si no hay nadie libre y a quien cubra un puesto por horas. Si os atacan, las visitas se ponen a salvo.</li>
        <li><b>La Terminal de Vuelo</b> 🛬 trae a los turistas: pasan la revisión y el transporte de las Residencias 🚌 los reparte por el santuario; al Hospital los lleva su ambulancia 🚑. Por ella llega también la gente que contratas y lo que compras: si cae, el santuario vive de lo suyo hasta que la levantes otra vez.</li>
        <li><b>La comida</b>: el Centro de alimentación cosecha cada ingrediente, y el restaurante (en el Edificio maestro y en el Centro de convivencia) cocina solo los platillos que permite la despensa. Todos comen tres veces al día; con hambre, se recuperan más despacio. Toca los recursos, arriba, para verlo.</li>
        <li><b>Roles</b> (arriba, junto a la población 👥): cualquiera puede cubrir cualquier puesto. Tus residentes rotan solos cada jornada; en su tablero decides quién se queda fijo, por ejemplo siempre de médico. El nivel de rol va aparte del general: cuanto más trabaja en algo, más ayuda.</li>
        <li><b>Elige gente</b>: toca a alguien, arrastra un recuadro o pulsa «Tropa». Luego toca el suelo o a un rival.</li>
        <li><b>El marco</b> de quien eliges enseña su cara, su nivel, su energía y sus números: fuerza ⚔, aguante 🛡, alcance 🎯 y paso 👟 (toca uno y te dice qué es). Sin gente elegida, toca a un <b>rival</b> o a un <b>animal</b> para ver el suyo; con gente elegida, mantén el dedo sobre él.</li>
        <li><b>Los animales</b> viven en grupos y no molestan a nadie; con gente elegida, toca a uno para retarlo a un duelo amistoso, y <b>su grupo entero os responde</b>. En el mapa, cada grupo lleva una señal: un triángulo ▲ si caza, un rombo ◆ si va en manada, un punto ● los demás. ${mas ? `Tu tierra es de dificultad <b>${dificultadDe(b.tierra).nombre.toLowerCase()}</b>: todos, y tu titán, nacen ${mas === 1 ? "un nivel" : `${mas} niveles`} por encima.` : ""}</li>
        <li><b>El color de esa señal</b> dice lo difícil que es el grupo: verde y amarillo, solo animales; naranja y rojo, con una <b>quimera</b> (nivel ${QUIMERA.nivel + mas}); morado, con una <b>abominación</b> (nivel ${ABOMINACION.nivel + mas}) y sus quimeras. Hay una por tierra, en su <b>guarida</b>: un claro cercado de bosque, con un aro morado en el mapa. Vencer a una quimera te abre las <b>insignias</b>; a una abominación, los <b>guardianes</b>.</li>
        <li><b>Nevaeh crea</b> a las quimeras, las abominaciones y los titanes durante la partida: las quimeras nacen desde el minuto ${NACEN.quimera.primeraS / 60} y la abominación en el ${NACEN.abominacion.primeraS / 60}, y van andando a su puesto. Mientras falta la abominación, el aro de su guarida sale a trazos. ${this.htmlFaltan()}</li>
        <li><b>Un titán</b> (nivel ${TITAN.nivel + mas}) viene a retar a cada santuario desde el minuto ${TITAN.primeroS / 60}; el tuyo sale siempre en el mapa, en morado con borde dorado. Golpea a tu gente y todos tus edificios, también los núcleos: puede dejarte fuera. Se va cuando se queda sin energía, descansa ${TITAN.descansaS / 60} minutos y vuelve con más compañía: primero con los <b>animales</b> de tus tierras, luego también con las <b>quimeras</b> y después con las <b>abominaciones</b>. Los de un santuario que ya ha perdido se reparten entre los demás titanes. Junta a tu gente en casa: si entre todos le quitáis un tercio de su energía, queda vencido y quienes lo retaron ganan experiencia.</li>
        <li><b>Dar de comer</b>: al ganar un duelo, tu gente alimenta sola a los vencidos si tienes comida, y así se levantan en ${ALIMENTA.descansaS} segundos en vez de ${DUELO_FAUNA.descansaS}. También puedes mandarla tú: elige gente y toca a quien descansa.</li>
        <li><b>Quimeras y abominaciones</b> lanzan hechizos (una quimera, uno; una abominación, tres) y <b>entrenan a su grupo</b>: en paz, los suyos ganan experiencia cada segundo hasta alcanzar su nivel, y se les ve más grandes. Cuanto antes las retes, más fácil es: los animales también ganan experiencia en cada reto, sobre todo si os vencen.</li>
        <li><b>Las quimeras, las abominaciones y los titanes</b> tienen dos formas, como los Wendigos: andan como <b>personas</b>, cada una con sus distintivos, y por debajo de la mitad de su energía <b>se liberan</b>: la recuperan entera y golpean el doble hasta que acaba el reto. Los <b>maestros</b> no: con su Transformación 🐾 solo cambian de aspecto, de persona a su animal y al revés.</li>
        ${this.m.heroe ? `<li><b>${esc(this.m.heroe.nombre)}</b>, tu héroe, empieza como los demás y sube hasta el nivel ${TOPE}, con cuatro hechizos especiales, en el 2, el 4, el 6 y el 8: en «Formar» 🎓 eliges el edificio y compras su siguiente formación, tantas seguidas como quieras.</li>` : ""}
        ${santuarioGuerra(b.santuario)?.jefes?.length ? `<li><b>Los Wendigos</b> son héroes secundarios: llegan en el nivel 1 y suben igual. Tienen tres hechizos especiales: en el 2, en el 3 (su forma liberada) y en el 5. Solo hay uno de cada.</li>` : ""}
        <li><b>Todos los tuyos suben de nivel</b>: fórmalos en «Formar» 🎓, arriba (elige a quién), o rétalos con los animales: vencer a uno da experiencia a todos los que participan, más cuanto más fuerte es. <b>La gente del rival</b> también la da al rendirse. Peleando se llega hasta el nivel ${TOPE - 1}. Cada formación cuesta energía y comida por persona, más cuanto mayor es su nivel, y al subir se pueden repetir todas. Los distinguen sus hechizos especiales: las insignias tienen uno; los guardianes, dos; los Wendigos, tres, y el héroe, cuatro. Los pasivos no se lanzan: actúan solos. Con cada nivel tienen más energía y fuerza, y se les ve más grandes.</li>
        <li><b>Cada formación la da alguien de más nivel</b> que el alumno: quien trabaja en ese edificio o, si no, alguien libre de tu santuario, que va hasta allí. Si no hay nadie, se contrata a <b>Leo</b>, que viene de fuera y es de nivel infinito: cuesta la mitad más, y el triple para llegar al nivel ${TOPE}. Quien enseña también aprende.</li>
        <li><b>Nevaeh</b> tampoco tiene límite y no cobra de más, pero hay que encontrarla: se esconde en el mapa y cada ${NEVAEH.quedaS / 60} minutos se teletransporta a otro escondite. Explora hasta verla (sale con una estrella ✦ en el mapa), tócala y elige a quién enseña.</li>
        <li><b>Quien se queda sin energía</b> se rinde riendo, descansa en casa y vuelve.</li>
        <li><b>Gana</b> quien derriba un núcleo del rival: su edificio maestro o un comandante colosal, que ya están al empezar y nadie construye. Guarda los tuyos. Con el <b>Centro de convivencia</b> ampliado al máximo, el núcleo pasa a ser él, el nuevo maestro, y tu gente se vuelve la nueva raza.${solo ? "" : " Por grupos, gana el que deja fuera a todos los santuarios del otro. Los aliados ven lo mismo que tú, no os quitáis energía y tus médicos y estrategas también los ayudan; cada uno manda a los suyos."}</li></ol>
        ${h.tipo === "pausa" ? this.htmlTrampas() : ""}
        <div class="gu-fila"><button class="gu-si" data-a="cerrar">Seguir</button>${h.tipo === "pausa" ? `<button data-a="salir">Dejar la guerra</button>` : ""}</div>`;
    }
    return "";
  }

  /** The tester's tricks (Berón 2026-12-27): only for one's own side, and only from the pause. */
  private htmlTrampas(): string {
    const { trampas } = this.m.mio;
    const una = (id: Trampa, titulo: string, texto: string) =>
      `<button class="gu-trampa" data-trampa="${id}" role="switch" aria-checked="${trampas[id]}"><b>${titulo}</b><small>${texto}</small></button>`;
    return `<h3 class="gu-titulo">Trampas para probar</h3><div class="gu-trampas">${una("vision", "Ver todo el mapa", "Sin niebla: se ve dónde está cada rival y lo que tiene")}${una("recursos", "Recursos sin límite", "Energía, biomasa, materia técnica, alimentos y dinero siempre llenos")}${una("prisa", "Todo ultrarrápido", `Obras, investigaciones, ampliaciones y reclutas, ${PARTIDA.trampas.prisa} veces más rápido`)}${una("invencible", "Invencibles", "Nada quita energía a tu gente ni solidez a tus edificios; tus golpes siguen valiendo")}</div>`;
  }

  /** The foot of a card with its price and why not yet, if so. */
  private pide(coste: string, r: { readonly ok: boolean; readonly motivo?: string }, saber = 0, antes?: string): string {
    if (r.ok) return pie(coste);
    const { partida: p, mio } = this.m;
    const corto = r.motivo === "poblacion" && p.gente(mio).tope >= p.limite ? "Santuario lleno" : CORTO[r.motivo!];
    const texto = corto ?? porque(r.motivo!, p, mio, saber, antes);
    return corto || esGastable(r.motivo!) ? pie(coste, texto) : `${pie(coste)}<i>⊘ ${esc(texto)}</i>`;
  }

  private htmlEdificio(e: Recuerdo): string {
    const { partida: p, mio: b } = this.m;
    const mio = e.bando === b.id;
    const dueno = p.bandos[e.bando]!;
    const aliado = !mio && p.aliados(e.bando, b.id);
    const cae = p.bandos.some((x) => x !== dueno && x.grupo === dueno.grupo) ? "queda fuera" : "pierde la partida";
    const d = edificioDe(e.tipo, dueno.tierra)!;
    const jefes = (santuarioGuerra(dueno.santuario)?.jefes ?? []).filter((_, i) => p.casa(dueno, 5, "guerrero", i) === e.tipo).map((j) => j.nombre);
    const da = `<p class="gu-texto">${esc(d.da)}${jefes.length ? `. Aquí ${jefes.length > 1 ? "nacen" : "nace"} ${esc(jefes.join(" y "))}, que ${jefes.length > 1 ? "llegan" : "llega"} en el nivel 1 y ${jefes.length > 1 ? "suben" : "sube"} hasta el ${TOPE}` : ""}</p>`;
    const paso = e.paso ?? 1;
    const grande = EVOLUCION.niveles.find((n) => n.nivel === paso)?.nombre;
    let html = this.cabeza(`${esc(d.nombre)}${grande ? ` <em class="gu-paso">${"★".repeat(paso - 1)} ${grande}</em>` : ""}`, `${mio ? "" : `De ${esc(dueno.nombre)}${aliado ? ", de tu grupo" : ""} · `}<span data-p="estado-edificio"></span>`, mio && e.obra >= 1 ? "edificio" : "");
    // A core of the sanctuary (the main building, a colossal commander): there from the start, and the match with it.
    const nuevo = p.nuevoMaestro(e.bando);
    const nucleo = p.esNucleo(e) ? `<p class="gu-texto gu-nucleo">◆ ${esNuevoMaestro(e) ? "Nuevo maestro y núcleo" : "Núcleo"} del santuario: ${mio ? (cae === "queda fuera" ? "si cae, quedas fuera y sigue tu grupo" : "si cae, pierdes la partida") : `si cae, su bando ${cae}`}</p>` : e.tipo === "principal" && nuevo ? `<p class="gu-texto">El núcleo es ahora el Centro de convivencia, el nuevo maestro: de allí sale ${mio ? "tu" : "su"} gente, y si este edificio cae, la partida sigue</p>` : "";
    if (!mio || e.obra < 1) return `${html}${da}${nucleo}${mio ? this.htmlObra(e.id) : ""}`;
    // What it is goes under its lists: what one comes to do is at hand, and nothing over it comes and goes.
    const cuenta = `<div class="gu-cuenta">${nucleo}${da}</div>`;
    // Who works inside it, always there and of one height (ui: nothing over the lists comes and goes).
    html += this.htmlTrabajo(e);
    // Who comes out of here: the levels it trains.
    const s = santuarioGuerra(b.santuario)!;
    // What a master asks for, each with its mark: science, combat and the sanctuary's animals faced.
    const pide = (n: Nivel): string => {
      const v = nivel(n);
      const c = combateDe(n);
      const si = (ok: boolean, t: string) => `<span class="${ok ? "si" : "no"}">${ok ? "✓" : "○"} ${esc(t)}</span>`;
      if (v.vence) return `<small class="gu-pide">${si(haVencido(b.vencidos, v.vence), v.vence === "quimera" ? "Vencer a una quimera del mapa" : "Vencer a una abominación del mapa")}</small>`;
      if (!c.length || !v.investigacion || !v.animales) return "";
      const saber = saberNivel(n);
      // What it will be born of: one of the animals beaten on the map, by chance (domain/partida.ts `especieDeMaestro`).
      const animales = b.vencidos.filter(esAnimal).map((e) => nombreEspecie(e).toLowerCase());
      const nace = animales.length ? `<span class="gu-nace">Nace de uno de los animales que has vencido, al azar: ${esc(animales.join(", "))}</span>` : "";
      return `<small class="gu-pide">${si(b.investigadas.includes(v.investigacion) && b.recursos.conocimiento >= saber, `Ciencia: ${investigacion(v.investigacion)!.nombre} y ${saber} de conocimiento`)}${si(c.some((x) => b.investigadas.includes(x)), `Combate: ${c.map((x) => investigacion(x)!.nombre).join(" o ")}`)}${si(b.vencidos.length >= v.animales, `Animales del mapa: ${Math.min(b.vencidos.length, v.animales)} de ${v.animales} especies`)}${nace}</small>`;
    };
    const carta = (n: Nivel, nombre: string, jefe?: number, nota = "") => {
      const v = nivel(n);
      const r = p.puedeUnirse(b, n, undefined, jefe);
      return `<button class="gu-carta" data-recluta="${n}"${jefe === undefined ? "" : ` data-jefe="${jefe}"`}${r.ok ? "" : " disabled"}><b>Se une: ${esc(nombre)} <em>nivel ${n === 5 ? 1 : n}, sube hasta el ${TOPE}</em></b><small>${nota ? `${esc(nota)} · ` : ""}${Math.round(p.lleno({ bando: b.id, nivel: n === 5 ? 1 : n, ...(n <= 2 && p.nuevoMaestro(b.id) ? { raza: true as const } : {}), ...(n === 4 && jefe === CATASTROFE ? { forma: NACE } : {}) }))} de energía · ${n === 4 && jefe === CATASTROFE ? "defiende tu base, sin salir de ella · " : ""}ocupa ${v.coste.poblacion} · ${PARTIDA.reclutaS[n]} s</small>${pide(n)}${this.pide(precio(coste(p.comoBando(b), n), b.recursos), r, saberNivel(n), !r.ok && r.motivo === "combate" ? combateDe(n)[0] : v.investigacion)}</button>`;
    };
    const gente = [
      // (a final boss, in the building it is born of: the main one, unless its sanctuary says another)
      ...NIVELES.filter((v) => (v.nivel === 5 ? s.jefes?.some((_, i) => p.casa(b, 5, "guerrero", i) === e.tipo) : v.edificio && p.casa(b, v.nivel) === e.tipo)).map((v) => {
        if (v.nivel === 1) return carta(1, "Residente", undefined, "Cubre cualquier puesto: llega al puesto que falte y rota cada jornada, o lo dejas fijo en «Roles»");
        // Its two final bosses, a card each: one chooses whom to call.
        if (v.nivel === 5) return s.jefes!.map((j, i) => (p.casa(b, 5, "guerrero", i) === e.tipo ? carta(5, j.nombre, i) : "")).join("");
        if (v.nivel === 4) return guardianesDe(s).map((g, i) => carta(4, g.nombre, i)).join("");
        if (v.nivel === 3) {
          // Six, in a list (Berón 2026-12-30 14:51: «los insignia deberían aparecer en lista»): a card each, which says what was done to it, and whether it is already this side's (only one of each).
          return s.insignias.map((q, i) => carta(3, q.nombre, i, q.explotada.replace(/^./, (l) => l.toUpperCase()))).join("");
        }
        return carta(2, "Maestro", undefined, `Cubre cualquier puesto, y llega con nivel de rol ${ROL.maestro} en todos`);
      }),
    ];
    const unidades = gente.join("");
    // What is bought here and what is trained here, each in its own sheet (Berón 2026-12-31): the building keeps who joins and the way to them.
    const aprende = formacionEn(e).length;
    html += `<div class="gu-accesos"><button data-a="mejoras">⬆ Mejoras <em>${cartasDe(this.htmlMejoras(e as EdificioGuerra))}</em></button>${aprende ? `<button data-a="formaciones">🎓 Formaciones <em>${aprende}</em></button>` : ""}${RESTAURANTES.includes(e.tipo) ? `<button data-a="economia">🍽️ Restaurante</button>` : ""}</div>`;
    return `${html}${unidades ? `<h3 class="gu-titulo">Unidades</h3>${unidades}` : ""}${cuenta}`;
  }

  /** What is bought in one's building: its sanctuary's grade, its next step, its hardness and its rooms. */
  private htmlMejoras(e: EdificioGuerra): string {
    const { partida: p, mio: b } = this.m;
    const d = edificioDe(e.tipo, b.tierra)!;
    const s = santuarioGuerra(b.santuario)!;
    const paso = e.paso ?? 1;
    let mejoras = "";
    if (e.tipo === "principal") {
      const c = p.precioMejora(b);
      const r = p.puedeMejorar(b);
      mejoras += c
        ? `<button class="gu-carta" data-mejora${r.ok && !b.mejora ? "" : " disabled"}><b>Subir a grado ${b.grado + 1}</b><small>${b.grado === 1 ? "Abre el Hospital, la primera ampliación de los edificios y más investigaciones" : `Abre las insignias y los guardianes de tu ${edificioDe("comandante", b.tierra)!.nombre}, la segunda ampliación y las últimas investigaciones`}</small>${b.mejora ? pie(precio(c, b.recursos), "", "En marcha") : this.pide(precio(c, b.recursos) + conDinero(c), r)}</button>`
        : `<button class="gu-carta hecha" data-mejora disabled><b>Grado ${b.grado}</b>${pie("", "", "✓ Al máximo")}</button>`;
    }
    // One step more: it withstands, gives, houses and waters half as much again.
    const a = ampliacion(e.tipo, paso);
    if (a) {
      const va = !!e.amplia;
      const r = p.puedeAmpliar(b, e.id);
      mejoras += `<h3 class="gu-titulo">Ampliar el edificio</h3><button class="gu-carta" data-amplia="${e.id}"${r.ok && !va ? "" : " disabled"}><b>Ampliar a «${a.nombre}» <em>${"★".repeat(a.paso - 1)}</em></b><small>${esNuevoMaestro({ tipo: e.tipo, paso: a.paso }) ? "Aguanta tanto como el Edificio maestro" : "Aguanta un 50 % más"}${!d.produce ? "" : !conPuestos(e.tipo) ? ", produce un 50 % más" : automatico(a.paso) ? ", produce un 50 % más y queda automatizado: ya no necesita gente dentro" : `, produce hasta un 50 % más, con ${puestosDe(e.tipo, a.paso)} puestos de trabajo`}${d.poblacion ? ", acoge a un 50 % más" : ""}${(d.agua ?? 0) > 0 ? ", da un 50 % más de agua" : ""}${esNuevoMaestro({ tipo: e.tipo, paso: a.paso }) ? ". <b>Pasa a ser el nuevo maestro</b>: es el núcleo en lugar del Edificio maestro, hace todo lo que él hacía, y tus residentes y maestros se vuelven la nueva raza, humana y animal a la vez" : ""} · ${a.s} s</small>${va ? pie(precio(a.coste, b.recursos), "", "En marcha") : this.pide(precio(a.coste, b.recursos) + conDinero(a.coste), r)}</button>`;
    } else if (d.papel !== "principal") mejoras += `<h3 class="gu-titulo">Ampliar el edificio</h3><button class="gu-carta hecha" data-amplia="${e.id}" disabled><b>${esc(d.nombre)} <em>${"★".repeat(paso - 1)}</em></b>${pie("", "", "✓ Al máximo")}</button>`;
    // Harder, apart from its steps: level by level up to the sixth, each as much as the people of that level withstand.
    const dura = endurecimiento(e.tipo, e.dureza);
    if (dura) {
      const va = !!e.endurece;
      const r = p.puedeEndurecer(b, e.id);
      mejoras += `<h3 class="gu-titulo">Dureza del edificio <em>${dura.nivel - 1} de ${DUREZA.tope}</em></h3><button class="gu-carta" data-endurece="${e.id}"${r.ok && !va ? "" : " disabled"}><b>Dureza ${dura.nivel}</b><small>Aguanta ${Math.round(solidezDe({ ...e, dureza: dura.nivel }))} en vez de ${solidezDe(e)}: a la altura de la gente de nivel ${dura.nivel} · ${dura.s} s</small>${va ? pie(precio(dura.coste, b.recursos), "", "En marcha") : this.pide(precio(dura.coste, b.recursos) + conDinero(dura.coste), r)}</button>`;
    } else mejoras += `<h3 class="gu-titulo">Dureza del edificio <em>${DUREZA.tope} de ${DUREZA.tope}</em></h3><button class="gu-carta hecha" data-endurece="${e.id}" disabled><b>Dureza ${DUREZA.tope}</b>${pie("", "", "✓ Al máximo")}</button>`;
    // Its rooms: what was researched, in one line; what may be bought, a card each (of a chain, only its next two).
    const todas = investigacionesEn(e).filter((i) => i.id !== nivel(5).investigacion || s.jefes?.length);
    if (todas.length) {
      const hechas = todas.filter((i) => b.investigadas.includes(i.id));
      const enMarcha = new Set(p.edificios.flatMap((x) => (x.bando === b.id ? [...(x.investiga ? [x.investiga.id] : []), ...x.enCola] : [])));
      const quedan = todas.filter((i) => !hechas.includes(i) && !enMarcha.has(i.id));
      const encadenadas = quedan.filter((i) => i.efecto.conocimiento);
      // Each keeps its place while the sheet is open, bought or done; what they open comes after.
      for (const i of todas) if (enMarcha.has(i.id) || (quedan.includes(i) && (!i.efecto.conocimiento || encadenadas.indexOf(i) < 2))) this.siguen.add(i.id);
      const ver = [...this.siguen].map((id) => todas.find((i) => i.id === id)).filter((i) => !!i);
      const antes = hechas.filter((i) => !this.siguen.has(i.id));
      const yendo = new Set(p.edificios.flatMap((x) => (x.bando === b.id && x.investiga ? [x.investiga.id] : [])));
      const una = (i: Investigacion) => {
        const r = p.puedeInvestigar(b, i.id);
        const va = hechas.includes(i) ? "✓ Investigada" : yendo.has(i.id) ? "Investigándose" : enMarcha.has(i.id) ? "En cola" : "";
        return `<button class="gu-carta${va.startsWith("✓") ? " hecha" : ""}" data-investiga="${i.id}"${r.ok && !va ? "" : " disabled"}><b>${esc(i.nombre)}</b><small>${esc(i.da)} · ${esc(i.sala)} · ${Math.round(i.s * p.factor(b, "investiga"))} s</small>${va ? pie(precio(i.coste, b.recursos), "", va) : this.pide(precio(i.coste, b.recursos), r, 0, i.requiere)}</button>`;
      };
      mejoras += `<h3 class="gu-titulo">${e.tipo === "biblioteca" ? "Paquetes de conocimiento" : "Salas e investigaciones"} <em>${hechas.length} de ${todas.length}</em></h3>`;
      mejoras += ver.map(una).join("");
      if (antes.length) mejoras += `<p class="gu-texto gu-hechas">✓ ${antes.map((i) => esc(i.nombre)).join(" · ")}</p>`;
      if (encadenadas.length > 2) mejoras += `<p class="gu-texto">Y ${encadenadas.length - 2} paquetes más, cada uno tras el anterior.</p>`;
    }
    if (e.tipo === "biblioteca") mejoras += `<h3 class="gu-titulo gu-fin">Lo que abre el conocimiento</h3><ul class="gu-marcas">${MARCAS.map((m) => `<li${b.recursos.conocimiento >= m.saber ? " class=\"ya\"" : ""}><b>${RECURSO.conocimiento.icono} ${m.saber}</b> ${esc(desbloquea(m, b.tierra))}</li>`).join("")}</ul>`;
    return mejoras;
  }

  /** One's finished buildings, each kind numbered where there are several. */
  private suyos(): readonly { readonly e: EdificioGuerra; readonly nombre: string }[] {
    const { partida: p, mio: b } = this.m;
    const es = p.edificios.filter((e) => e.bando === b.id && e.obra >= 1);
    return es.map((e) => {
      const iguales = es.filter((x) => x.tipo === e.tipo);
      return { e, nombre: `${edificioDe(e.tipo, b.tierra)!.nombre}${iguales.length > 1 ? ` ${iguales.indexOf(e) + 1}` : ""}` };
    });
  }

  /** The sheet of the upgrades: a button for each building, and what is bought in the one chosen. */
  private htmlHojaMejoras(id: number): string {
    const es = this.suyos();
    const { e, nombre } = es.find((x) => x.e.id === id)!;
    const va = (x: EdificioGuerra) => !!(x.investiga || x.amplia || x.endurece || (x.tipo === "principal" && this.m.mio.mejora));
    return `${this.cabeza(`Mejoras <em class="gu-paso">${esc(nombre)}</em>`, `<span data-p="estado-edificio"></span>`, "franja")}<div class="gu-oficios" role="group" aria-label="De qué edificio">${es.map((x) => `<button data-edificio="${x.e.id}" aria-pressed="${x.e === e}"${va(x.e) ? " data-va" : ""}>${esc(x.nombre)}</button>`).join("")}</div>${this.htmlMejoras(e)}`;
  }

  /** The sheet of the trainings (Berón 2027-01-01): a button for each building that teaches, and everyone's next one in the one chosen. */
  private htmlHojaFormaciones(id?: number): string {
    const { partida: p, mio: b } = this.m;
    const es = this.suyos().filter((x) => formacionEn(x.e).length);
    const elegido = es.find((x) => x.e.id === id) ?? es[0];
    if (!elegido) return `${this.cabeza("Formaciones", "", "franja")}<p class="gu-texto">Aún no tienes dónde formar a los tuyos</p>`;
    const va = (x: number) => p.unidades.some((u) => u.bando === b.id && p.pendientes(u).some((f) => f.edificio === x));
    const faltan = [...new Set(FORMACION.map((a) => a.edificio))].filter((t) => !es.some((x) => x.e.tipo === t)).map((t) => esc(edificioDe(t, b.tierra)!.nombre));
    return `${this.cabeza("Formaciones", "", "franja")}<div class="gu-oficios" role="group" aria-label="En qué edificio">${es.map((x) => `<button data-edificio="${x.e.id}" aria-pressed="${x === elegido}"${va(x.e.id) ? " data-va" : ""}>${esc(x.nombre)}</button>`).join("")}</div>${htmlFormacion(p, b, this.m.heroe, elegido.e.id, (c) => precio(c, b.recursos))}${faltan.length ? `<p class="gu-texto gu-cuenta">Construye para aprender más: ${faltan.join(" · ")}</p>` : ""}`;
  }

  /**
   * Who works inside one's producer (Berón 2026-12-30 17:05: nothing is made without people inside): its posts, what it
   * yields with them, and the two buttons, in and out. At its last step it runs by itself.
   */
  private htmlTrabajo(e: Recuerdo): string {
    const { partida: p } = this.m;
    const suyo = p.blanco(e.id)?.e;
    if (!suyo) return "";
    const t = p.trabajo(suyo);
    // Its people off duty, who take over from those inside (Berón 2027-01-01): the same line as ever.
    const relevo = p.unidades.filter((u) => u.plantilla === suyo.id && u.trabaja === undefined).length;
    const releva = relevo ? `${relevo === 1 ? "Su relevo descansa" : `Sus ${relevo} relevos descansan`} fuera.` : "";
    // A building that makes no resource has one post: whoever attends it (Berón 2026-12-31 14:03). The same box, the same height.
    if (!conPuestos(e.tipo)) {
      const dentro = t.dentro.length + t.contratados;
      const sobra = t.automatico || t.dentro.length + t.vienen >= t.puestos;
      const hace = atencionDe(e.tipo);
      const para = hace.filter((x) => PARA_SIN_NADIE.includes(x));
      const dice = t.automatico ? `<b>⚙ Funciona solo</b> · ya no pide a nadie dentro` : dentro ? `<b>👷 Atendido</b> · ${hace.join(", ").replace(/, ([^,]*)$/, " y $1")}` : `<b>👷 Nadie dentro</b>${para.length ? " · está parado" : ""}${t.vienen ? " · viene 1" : ""}`;
      const pie = t.automatico
        ? edificio(e.tipo)?.papel === "principal" ? "En su último grado ya no necesita gente dentro." : "Ampliado al máximo: ya no necesita gente dentro."
        : dentro ? releva || "Un puesto: quien lo atiende. Sin relevo." : para.length ? `Sin nadie no ${para.join(" ni ")}.` : "Sin nadie, sus clases las da alguien de fuera.";
      return `<div class="gu-trabajo${t.automatico ? " auto" : dentro ? "" : " vacio"}"><p class="gu-texto">${dice}</p>
      <div class="gu-fila"><button data-entra="${e.id}"${sobra ? " disabled" : ""}>Entra el más cercano</button><button data-sale="${e.id}"${t.dentro.length || relevo ? "" : " disabled"}>Sale uno</button></div>
      <p class="gu-texto">${pie}</p>${htmlExternos(p, suyo)}${SERVICIOS[e.tipo] || e.tipo === TERMINAL.edificio ? `<p class="gu-texto" data-p="visitas"></p>` : ""}</div>`;
    }
    const niveles = t.dentro.some((u) => u.nivel > 1) ? ` (${t.dentro.map((u) => `nivel ${u.nivel}`).join(", ")})` : "";
    const viene = t.vienen ? ` · ${t.vienen > 1 ? `vienen ${t.vienen}` : "viene 1"}` : "";
    const lleno = t.automatico || t.dentro.length + t.vienen >= t.puestos;
    const dentro = t.dentro.length + t.contratados;
    const fuera = t.contratados ? ` · ${t.contratados} de fuera` : "";
    const estado = t.automatico
      ? `<b>⚙ Automatizado</b> · produce al completo sin nadie dentro`
      : `<b>👷 Trabajan ${dentro} de ${t.puestos}</b>${niveles}${fuera} · ${dentro ? `rinde al ${Math.round(t.rinde * 100)} %` : "sin nadie no produce"}${viene}`;
    return `<div class="gu-trabajo${t.automatico ? " auto" : dentro ? "" : " vacio"}"><p class="gu-texto">${estado}</p>
      <div class="gu-fila"><button data-entra="${e.id}"${lleno ? " disabled" : ""}>Entra el más cercano</button><button data-sale="${e.id}"${t.dentro.length || relevo ? "" : " disabled"}>Sale uno</button></div>
      <p class="gu-texto">${t.automatico ? "Ampliado al máximo: ya no necesita gente dentro." : dentro ? `${releva || "O elige gente y tócalo."} A más nivel, más rinde.` : atencionDe(e.tipo).some((x) => PARA_SIN_NADIE.includes(x)) ? `Sin nadie tampoco ${atencionDe(e.tipo).filter((x) => PARA_SIN_NADIE.includes(x)).join(" ni ")}.` : "O elige gente y tócalo. A más nivel, más rinde."}</p>${htmlExternos(p, suyo)}</div>`;
  }

  /** To send one more to put it up. */
  private htmlObra(id: number): string {
    const { partida: p } = this.m;
    const e = p.blanco(id)?.e;
    if (!e || !p.pideManos(e)) return "";
    const n = p.obreros(e).length;
    return `<button class="gu-carta" data-a="llamar"><b>${n ? "Que venga uno más" : "Que venga alguien a construir"}</b><small>Va el más cercano de los libres. O elige a un grupo y toca el edificio: cuantos más, menos tarda, y a cada uno le cuesta energía</small></button>`;
  }

  /** What runs by the second in a building's sheet, apart from its buttons (so none is replaced under a finger). */
  private marcha(e: Recuerdo): void {
    const { mio: b } = this.m;
    if (e.bando !== b.id && !this.m.partida.niebla.ve(b.id, e.x, e.z)) return this.pon("estado-edificio", "como lo viste la última vez");
    // Its own: whether it is being mended, what the rest costs, and how many are at it.
    const p = this.m.partida;
    const mio = e.bando === b.id ? p.blanco(e.id)?.e : undefined;
    const van = mio && p.pideManos(mio) ? p.obreros(mio) : [];
    const estan = van.filter((u) => !u.andando && !u.cansada).length;
    const trabajan = mio?.cuadrilla !== undefined ? ` · la levanta una cuadrilla de fuera (${DINERO}${ECONOMIA.cuadrilla * ECONOMIA.salarioH}/h)` : !van.length ? "" : estan ? ` · ${estan === 1 ? "trabaja 1" : `trabajan ${estan}`}` : van.every((u) => u.cansada) ? " · sin aliento: descansan y siguen" : " · van de camino";
    if (mio && mio.obra >= 1 && (SERVICIOS[mio.tipo] || mio.tipo === TERMINAL.edificio) && this.hoja?.tipo === "edificio") this.pon("visitas", htmlVisitas(p, b, mio));
    const total = solidezDe(e);
    const r = mio ? p.repara(mio) : "no";
    const falta = mio && e.obra >= 1 && e.solidez < total ? `<span class="gu-pie">${precio(redondo(reparacion(e.tipo, (total - e.solidez) / total)), b.recursos)}</span>` : "";
    const estado = r === "si" ? ` · ${falta} · se está reparando${trabajan}` : r === "falta" ? ` · ${falta} · no puede repararse: faltan recursos` : r === "manos" ? ` · ${falta}${trabajan || " · nadie lo repara"}` : falta ? ` · ${falta} · se podrá reparar cuando lo dejen en paz` : "";
    this.pon("estado-edificio", e.obra < 1 ? `En obras: ${Math.round(e.obra * 100)} %${mio ? trabajan || " · parada: nadie trabaja en ella" : ""}` : `Solidez ${Math.ceil(e.solidez)} de ${total}${(e.dureza ?? 1) > 1 ? ` · dureza ${e.dureza}` : ""}${estado}`);
    if (e.bando !== b.id || e.obra < 1) return;
    this.el.querySelector(".gu-llamar")?.classList.toggle("pide", !!mio && p.pideManos(mio));
    const cargas: string[] = [];
    // Nobody inside: what it researches and whoever it calls in wait (Berón 2026-12-31 14:03).
    const para = mio && !p.atiende(mio) ? " · parado: nadie dentro" : "";
    if (this.hoja?.tipo === "edificio") for (const f of formandose(this.m.partida, b, this.m.heroe, e.id)) cargas.push(carga(f.texto, f.falta, f.k));
    const m = b.mejora;
    if (m && e.tipo === "principal") cargas.push(carga("Subiendo de grado", m.falta, 1 - m.falta / m.total));
    const { investiga, amplia, endurece, enCola } = e as EdificioGuerra;
    if (investiga) cargas.push(carga(esc(investigacion(investiga.id)!.nombre), investiga.falta, 1 - investiga.falta / investiga.total, para || (enCola.length ? ` · ${enCola.length} en cola` : "")));
    if (amplia) cargas.push(carga("Ampliando", amplia.falta, 1 - amplia.falta / amplia.total));
    if (endurece) cargas.push(carga("Endureciendo", endurece.falta, 1 - endurece.falta / endurece.total));
    const cola = b.colas.filter((c) => this.m.partida.casa(b, c.nivel, c.profesion, c.jefe) === e.tipo);
    // (the new main building has two lines: its own and the first one's)
    const suya = (c: (typeof cola)[number]) => p.colaDe(b, c.nivel, c.profesion, c.jefe);
    for (const k of new Set(cola.map(suya))) {
      const fila = cola.filter((c) => suya(c) === k);
      cargas.push(carga("En camino", fila[0]!.falta, 1 - fila[0]!.falta / (PARTIDA.reclutaS[fila[0]!.nivel] ?? 1), (p.edificios.some((x) => x.bando === b.id && x.tipo === e.tipo && p.atiende(x)) ? "" : para) || (fila.length > 1 ? ` · ${fila.length - 1} en cola` : "")));
    }
    this.enMarcha(cargas);
  }

  /** What is under way, one line each, side by side: however many there are, the strip keeps its height. */
  private enMarcha(cargas: readonly string[]): void {
    this.pon("marcha", cargas.join("") || `<p>Nada en marcha</p>`);
    if (this.franja) this.el.querySelector(".gu-marcha")!.scrollLeft = this.franja;
    this.franja = 0;
  }

  private htmlTropa(us: readonly UnidadGuerra[]): string {
    const por = NIVELES.map((n) => [n, us.filter((u) => claseDe(u) === n.nivel)] as const).filter(([, l]) => l.length);
    const uno = us.length === 1 ? us[0]! : undefined;
    const { partida: p, mio: b, heroes, colores } = this.m;
    // Of several, the one of the highest line shows their face.
    const u = uno ?? juntos(p, us)!.cara;
    const o = quienCrece(this.m.heroe, b, u);
    const nombre = uno ? `${o.nombre}${uno.especie ? ` (${nombreEspecie(uno.especie).toLowerCase()})` : ""}` : `${us.length} elegidos`;
    const marco = htmlMarco({ nombre, sub: uno ? nombreRol(uno.profesion) : "Toca adónde van", nivel: u.nivel, color: colores[b.id]!, retratado: retratadoDe(p, u, heroes), ...(o.cara ? { cara: o.cara } : {}), ...(uno ? { crece: true } : { varios: true }), mandos: `<button data-a="cerrar" aria-label="Soltar">✕</button><button data-a="casa" aria-label="A casa" title="Vuelven a tu base; pasado un rato siguen con su jornada">🏠<small>A casa</small></button>` });
    const fila = `${this.htmlForma(us)}${por.length > 1 ? por.map(([n, l]) => `<button data-nivel="${n.nivel}">${esc(n.nombre)} <b>${l.length}</b></button>`).join("") : ""}`;
    return `${marco}${this.htmlHechizos(uno)}${fila ? `<div class="gu-fila">${fila}</div>` : ""}`;
  }

  /** The spells of the one chosen, a button each (Berón 2026-12-27: «a los wendigos se les debe mostrar una UI con hechizos»); how long each still cools goes apart (`vivos`). */
  private htmlHechizos(u: UnidadGuerra | undefined): string {
    const natales = u ? htmlNatales(u) : "";
    if (!u || !(u.hechizos.length || natales || seLibera(u))) return "";
    // A final boss's passive spell, last: nobody casts it; lit while it is freed.
    const pasivo = seLibera(u) ? `<button class="gu-hechizo pasivo" data-a="pasivo" title="${esc(FORMA_LIBERADA.da)}" style="--tono:#ff8a5c"><i>${FORMA_LIBERADA.icono}</i><span>${esc(FORMA_LIBERADA.nombre)}</span><b data-p="pasivo"></b></button>` : "";
    return `<div class="gu-fila gu-hechizos" role="group" aria-label="Hechizos">${u.hechizos.map((id) => {
      const h = hechizo(id)!;
      // A passive one is there to be read: a tap tells what it does.
      if (h.donde === "pasivo") return `<button class="gu-hechizo pasivo activo" data-pasivo="${id}" title="${esc(h.da)}" style="--tono:#${h.color.toString(16).padStart(6, "0")}"><i>${h.icono}</i><span>${esc(h.nombre)}</span></button>`;
      return `<button class="gu-hechizo" data-hechizo="${id}" title="${esc(h.da)}" style="--tono:#${h.color.toString(16).padStart(6, "0")}"><i>${h.icono}</i><span>${esc(h.nombre)}</span><b data-p="listo-${id}"></b></button>`;
    }).join("")}${natales}${pasivo}</div>`;
  }

  /** The change of shape of the catastrophe, when it is among those chosen: which one it takes, or how long until it may. */
  private htmlForma(us: readonly UnidadGuerra[]): string {
    const u = us.find((x) => x.forma);
    if (!u) return "";
    const texto = u.forma === "gigante" ? "🌪 Volverse catástrofe" : "🗿 Volverse gigante";
    const que = u.forma === "gigante" ? "Alcanza a todos a su alrededor y es más rápida, pero quita menos a cada uno. No sale de tu base principal" : "Golpea más fuerte, en menos sitio. No sale de tu base principal";
    return `<button class="gu-forma" data-a="forma" title="${que}">${texto} <b data-p="recarga"></b></button>`;
  }

  /** What runs by the second about those chosen, apart from the buttons (so none is replaced under a finger). */
  private vivos(us: readonly UnidadGuerra[]): void {
    if (us.length === 1) for (const id of us[0]!.hechizos.filter((x) => hechizo(x)!.donde !== "pasivo")) {
      const { partida: p, mio: b } = this.m;
      const s = Math.ceil(Math.max(us[0]!.listos[id] ?? 0, us[0]!.conjura) - p.tiempo);
      this.pon(`listo-${id}`, s > 0 ? `${s} s` : "");
      // Cooling, or its price is short: dimmed, and a tap says why.
      const r = p.puedeLanzar(b, us[0]!.id, id);
      this.el.querySelector(`[data-hechizo="${id}"]`)?.classList.toggle("espera", !r.ok && r.motivo !== "lejos");
    }
    if (us.length === 1 && seLibera(us[0]!)) {
      this.pon("pasivo", us[0]!.liberado ? "×2" : "");
      this.el.querySelector('.gu-hechizo[data-a="pasivo"]')?.classList.toggle("activo", !!us[0]!.liberado);
    }
    if (us.length === 1) this.el.querySelector<HTMLElement>("[data-crece]")?.style.setProperty("--k", avanceHeroe(us[0]!));
    const u = us.find((x) => x.forma);
    if (!u) return;
    const s = Math.ceil(u.recarga ?? 0);
    this.pon("recarga", s ? `${s} s` : "");
    this.el.querySelector(".gu-forma")!.classList.toggle("espera", s > 0);
  }

  /** Out, with its group still playing: only the map, the clock and the pause are left. */
  mira(): void {
    this.abre(undefined);
    this.el.classList.add("mirando");
  }

  /** The sides by groups, for the help and the pause; none when everyone goes alone. */
  private htmlGrupos(): string {
    const { partida: p, mio: b, colores } = this.m;
    const grupos = [...new Set([b.grupo, ...p.bandos.map((x) => x.grupo)])];
    if (grupos.length === p.bandos.length) return "";
    const uno = (x: BandoGuerra) => `<b style="--bando:${colores[x.id]}"${x.fuera ? ` class="fuera"` : ""}>${esc(x.nombre)}${x.fuera ? " (fuera)" : ""}</b>`;
    return `<div class="gu-grupos">${grupos.map((g) => `<p>${g === b.grupo ? "Tu grupo" : "Rivales"}: ${p.bandos.filter((x) => x.grupo === g).map(uno).join(" ")}</p>`).join("")}</div>`;
  }

  /** The end: who won, and what each side has to rebuild. */
  acaba(gano: boolean): void {
    if (this.final) return;
    this.final = true;
    const { partida: p, mio: b } = this.m;
    this.abre(undefined);
    const enGrupo = p.bandos.some((x) => x !== b && x.grupo === b.grupo);
    const obras = (x: BandoGuerra) => p.porReconstruir(x);
    const lista = (x: BandoGuerra) =>
      `<li><b style="--bando:${this.m.colores[x.id]}">${esc(x.nombre)}</b> ${obras(x).length ? obras(x).map((o) => esc(edificioDe(o.id, x.tierra)!.nombre)).join(", ") : "nada: todo en pie"}</li>`;
    this.pon("final", `<div><p class="gu-ceja">GUERRA AMISTOSA · ${reloj(p.tiempo)}</p><h2>${gano ? (enGrupo ? "Ha ganado tu grupo" : "Has ganado") : "Esta vez, no"}</h2>
      <p>${gano ? (enGrupo ? "Tu grupo ha dejado fuera a todos los rivales. Nadie se hizo daño: ahora se reconstruye juntos." : "Un agujero negro se llevó un núcleo de cada rival. Nadie se hizo daño: ahora se reconstruye juntos.") : enGrupo ? "Todos los santuarios de tu grupo han quedado fuera. Volvéis a casa a descansar y a reconstruir." : `Un agujero negro se llevó un núcleo de tu santuario. ${esc(b.nombre)} vuelve a casa a descansar y a reconstruir.`}</p>
      <h3>Por reconstruir</h3><ul>${p.bandos.map(lista).join("")}</ul>
      <div class="gu-fila"><button class="gu-si" data-a="otra">Otra guerra igual</button><button data-a="salir">Volver a Guerras</button></div></div>`);
    this.el.querySelector(".gu-final")!.classList.remove("hidden");
  }

  private clic(t: HTMLElement): void {
    const b = t.closest<HTMLButtonElement>("button");
    if (!b || b.disabled) return;
    const { m } = this;
    const d = b.dataset;
    if (d.obra) m.construir(d.obra);
    else if (d.recluta) m.reclutar(Number(d.recluta) as Nivel, d.jefe === undefined ? undefined : Number(d.jefe));
    else if (d.mejora !== undefined) m.mejorar();
    else if (d.investiga) m.investigar(d.investiga);
    else if (d.amplia) m.ampliar(Number(d.amplia));
    else if (d.endurece) m.endurecer(Number(d.endurece));
    else if (d.entra) m.entrar(Number(d.entra));
    else if (d.sale) m.sacar(Number(d.sale));
    else if (d.contrata) m.contratar(Number(d.contrata));
    else if (d.despideExterno) m.despedirExterno(Number(d.despideExterno));
    else if (d.trampa) m.trampa(d.trampa as Trampa, b.getAttribute("aria-checked") !== "true");
    else if (d.rol) m.ponRol(d.us!.split(",").map(Number), d.rol as Rol);
    else if (d.rota) m.rotar(d.us!.split(",").map(Number), d.rota === "si");
    else if (d.que) this.aviso(cuentaRol(d.que as Rol));
    else if (d.ve) m.veA(Number(d.ve));
    else if (d.nivel) m.soloNivel(Number(d.nivel) as Nivel);
    else if (d.a === "construir") {
      m.construir(undefined);
      this.hoja = this.hoja?.tipo === "construir" ? undefined : { tipo: "construir" };
    } else if (d.a === "roles") {
      m.construir(undefined);
      // Nobody chosen: a tap on the field closes the board, and is no order.
      m.soltar();
      this.hoja = this.hoja?.tipo === "roles" ? undefined : { tipo: "roles" };
    } else if (d.a === "economia") {
      const de = this.hoja?.tipo === "edificio" ? this.hoja.id : undefined;
      m.construir(undefined);
      m.soltar();
      const otra = this.hoja?.tipo === "economia";
      this.vuelve = de;
      this.hoja = otra ? undefined : { tipo: "economia" };
    } else if (d.a === "tropa") m.tropa();
    else if (d.a === "heroe") m.alHeroe(Number(d.u));
    else if (d.a === "formaciones" || d.a === "mejoras") {
      const de = this.hoja?.tipo === "edificio" ? this.hoja.id : undefined;
      const [una] = m.elegidas();
      m.construir(undefined);
      m.soltar();
      const otra = this.hoja?.tipo === d.a;
      this.vuelve = de;
      this.hoja = otra ? undefined : d.a === "formaciones" ? this.formaciones(de) : { tipo: "mejoras", id: de ?? this.suyos()[0]?.e.id ?? -1 };
      // Someone was chosen: to their row.
      if (!otra && d.a === "formaciones" && una) {
        this.pinta(true);
        return this.el.querySelector(`[data-fila="${una.id}"]`)?.scrollIntoView({ block: "center" });
      }
    }
    else if (d.edificio) this.hoja = this.hoja?.tipo === "formaciones" ? this.formaciones(Number(d.edificio)) : { tipo: "mejoras", id: Number(d.edificio) };
    else if (d.a === "llamar" && this.hoja?.tipo === "edificio") m.llamar(this.hoja.id);
    else if (d.deja) m.dejarFormarse(Number(d.deja));
    else if (d.forma) m.formar(Number(d.en), d.forma.split(",").map(Number));
    else if (d.a === "casa") m.aCasa();
    else if (d.a === "forma") m.forma();
    else if (d.hechizo) m.hechizo(d.hechizo);
    else if (d.pasivo) {
      const h = hechizo(d.pasivo)!;
      this.aviso(`${h.icono} ${h.nombre}: ${h.da}`);
    }
    else if (d.stat) this.aviso(d.stat);
    else if (d.a === "pasivo") this.aviso(`${FORMA_LIBERADA.icono} ${FORMA_LIBERADA.nombre}: ${FORMA_LIBERADA.da}`);
    else if (d.a === "velocidad") m.cambiaVelocidad();
    else if (d.a === "cancelar") {
      m.construir(undefined);
      // Whoever was chosen still is.
      if (m.elegidas().length) this.hoja = { tipo: "tropa" };
    }
    else if (d.a === "pausa") this.hoja = { tipo: "pausa" };
    else if (d.a === "cerrar") {
      if (this.hoja?.tipo === "tropa") m.soltar();
      // Neither looking at someone else nor closing what there is to build lets go of one's own.
      const de = this.hoja?.tipo === "formaciones" || this.hoja?.tipo === "economia" || this.hoja?.tipo === "mejoras" ? this.vuelve : undefined;
      this.vuelve = undefined;
      this.hoja = de !== undefined ? { tipo: "edificio", id: de } : (this.hoja?.tipo === "mira" || this.hoja?.tipo === "construir") && m.elegidas().length ? { tipo: "tropa" } : undefined;
    } else if (d.a === "otra") m.otra();
    else if (d.a === "salir") m.salir();
    else return;
    this.pinta(true);
  }

  cierra(): void {
    this.mando.dispose();
    this.el.remove();
  }

  get palanca(): { readonly x: number; readonly y: number } {
    return this.mando.value;
  }

  /** A tap or a drag on the round map takes the camera there. */
  private mapaTocado(): void {
    const c = this.el.querySelector<HTMLCanvasElement>(".gu-mapa")!;
    const va = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      const R = this.m.partida.radio;
      this.m.irA(((e.clientX - r.left) / r.width - 0.5) * 2 * R, ((e.clientY - r.top) / r.height - 0.5) * 2 * R);
    };
    c.addEventListener("pointerdown", (e) => (c.setPointerCapture(e.pointerId), va(e)));
    c.addEventListener("pointermove", (e) => e.buttons && va(e));
  }

  private pintaTierra(): void {
    const { terreno: t } = this.m.partida;
    this.tierra.width = this.tierra.height = t.lado;
    const g = this.tierra.getContext("2d")!;
    const img = g.createImageData(t.lado, t.lado);
    const colores = [[150, 134, 88], [92, 84, 80], [62, 88, 44], [70, 160, 205], [58, 120, 150]] as const;
    // (what lies under water, bluer: one sees where the barrier runs)
    t.celdas.forEach((v, i) => {
      const [a, b, c] = colores[v]!;
      img.data.set(t.mar[i] === SUMERGIDO ? [a * 0.3, b * 0.62 + 18, c * 0.6 + 80, 255] : [a, b, c, 255], i * 4);
    });
    g.putImageData(img, 0, 0);
  }

  private pintaSombra(): void {
    const { niebla: n } = this.m.partida;
    const yo = this.m.mio.id;
    this.sombra.width = this.sombra.height = n.lado;
    const g = this.sombra.getContext("2d")!;
    const img = g.createImageData(n.lado, n.lado);
    for (let i = 0; i < n.lado * n.lado; i++) img.data.set([8, 12, 14, n.visible[yo]![i] ? 0 : n.explorado[yo]![i] ? 130 : 255], i * 4);
    g.putImageData(img, 0, 0);
  }

  private mapa(): void {
    const c = this.el.querySelector<HTMLCanvasElement>(".gu-mapa")!;
    const g = c.getContext("2d")!;
    const { partida: p, colores } = this.m;
    const k = c.width / 2 / p.radio;
    const X = (v: number) => c.width / 2 + v * k;
    g.clearRect(0, 0, c.width, c.height);
    g.save();
    g.beginPath();
    g.arc(X(0), X(0), c.width / 2 - 2, 0, 7);
    g.clip();
    const capa = (l: HTMLCanvasElement, celdaM: number) => {
      const w = l.width * celdaM * k;
      g.drawImage(l, X(0) - w / 2, X(0) - w / 2, w, w);
    };
    capa(this.tierra, MAPA.celdaM);
    this.pintaSombra();
    capa(this.sombra, VISION.celdaM);
    g.restore();
    const { niebla } = p;
    const yo = this.m.mio.id;
    for (const q of p.terreno.puntos) if (niebla.conoce(yo, q.x, q.z)) {
      g.fillStyle = "#6fd2f6";
      g.strokeStyle = "#06222e";
      g.beginPath();
      g.arc(X(q.x), X(q.z), 5, 0, 7);
      g.fill();
      g.stroke();
    }
    // The lair of each land's abomination, ringed in its level's purple from the start (Berón 2026-12-31).
    g.strokeStyle = COLOR_NIVEL_FAUNA[ABOMINACION.nivel - 1]!;
    g.lineWidth = 2;
    for (const h of p.terreno.habitats) if (h.nucleo === "guarida") {
      // Paler, and broken, while she is yet to be born.
      const falta = p.neutrales.nacen.some((n) => n.cual === "abominacion" && n.lado === h.lado);
      g.globalAlpha = falta ? 0.55 : 1;
      g.setLineDash(falta ? [4, 4] : []);
      g.beginPath();
      g.arc(X(h.x), X(h.z), 9.5, 0, 7);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.setLineDash([]);
    g.lineWidth = 1;
    // The groups of animals, one sign each and only here (Berón 2026-12-30): the colour of how hard the whole group is, and
    // the shape of who they are, a triangle where they hunt, a diamond where they go in a herd, a dot for the rest. Seen
    // from the start, at home, so one knows where to look; in sight, where they are.
    const signos = p.fauna.manadas.map((m) => ({ m, ...(niebla.ve(yo, m.x, m.z) ? { x: X(m.x), z: X(m.z) } : { x: X(m.hogar.x), z: X(m.hogar.z) }) }));
    aparta(signos, SIGNO_PX);
    for (const { m, x, z } of signos) {
      g.fillStyle = COLOR_NIVEL_FAUNA[m.nivel - 1]!;
      g.strokeStyle = "#10181c";
      g.beginPath();
      if (m.clase === "caza") {
        g.moveTo(x, z - 5.6);
        g.lineTo(x + 5.4, z + 4);
        g.lineTo(x - 5.4, z + 4);
      } else if (m.clase === "manada") {
        g.moveTo(x, z - 5);
        g.lineTo(x + 5, z);
        g.lineTo(x, z + 5);
        g.lineTo(x - 5, z);
      } else g.arc(x, z, 3.6, 0, 7);
      g.closePath();
      g.fill();
      g.stroke();
    }
    const sabidos = [...p.edificios.filter((e) => p.aliados(e.bando, yo) || niebla.ve(yo, e.x, e.z)), ...[...niebla.recuerdos[yo]!.values()].filter((e) => !niebla.ve(yo, e.x, e.z))];
    for (const e of sabidos) {
      g.fillStyle = p.bandos[e.bando]!.fuera ? "#777" : colores[e.bando]!;
      const r = e.tipo === "principal" ? 7 : 3.2;
      g.fillRect(X(e.x) - r, X(e.z) - r, r * 2, r * 2);
    }
    for (const u of p.unidades) {
      if (!enCampo(u) || (u.bando !== yo && !niebla.ve(yo, u.x, u.z))) continue;
      g.fillStyle = colores[u.bando]!;
      g.strokeStyle = u.heroe ? "#ffd257" : u.secundario ? "#e8eef5" : "#0009";
      g.beginPath();
      g.arc(X(u.x), X(u.z), 2.2 + u.nivel * 0.7, 0, 7);
      g.fill();
      g.stroke();
    }
    // The titans in sight, one's own from wherever it comes.
    g.fillStyle = "#e6a8ff";
    g.lineWidth = 2;
    g.fillStyle = "#c77dff";
    for (const b of p.bandos) for (const a of p.titanes?.packs.de(b.id) ?? []) if (b.id === yo || niebla.ve(yo, a.x, a.z)) g.fillRect(X(a.x) - 2, X(a.z) - 2, 4, 4);
    for (const t of p.titanes?.todos ?? []) if (!t.a.fuera && (t.lado === yo || niebla.ve(yo, t.a.x, t.a.z))) {
      const [x, z] = [X(t.a.x), X(t.a.z)];
      g.fillStyle = "#6b2fa0";
      g.strokeStyle = "#ffd257";
      g.beginPath();
      g.arc(x, z, 9, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(x, z, 3, 0, 7);
      g.fill();
    }
    g.lineWidth = 1;
    if (niebla.ve(yo, p.nevaeh.x, p.nevaeh.z)) {
      const [x, z] = [X(p.nevaeh.x), X(p.nevaeh.z)];
      g.fillStyle = "#f3c8ff";
      g.strokeStyle = "#3b1150";
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 3 : 9;
        g.lineTo(x + Math.sin((i * Math.PI) / 4) * r, z - Math.cos((i * Math.PI) / 4) * r);
      }
      g.closePath();
      g.fill();
      g.stroke();
    }
    const v = this.m.mirada();
    g.strokeStyle = "#fff";
    g.lineWidth = 2;
    g.strokeRect(X(v.x) - v.r * k * 0.6, X(v.z) - v.r * k, v.r * k * 1.2, v.r * k * 2);
    g.lineWidth = 1;
  }
}
