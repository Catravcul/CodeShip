import { CICLO, ejercicioDe, faseDe, gradosDe, nombreCanal, paginasDe, senal, type Orientacion, type SesionSic } from "@modules/sic/domain/sesion";
import { SIC_EJERCICIOS } from "@modules/sic/data/sic-datos";
import "./sic-mandos.css";

/**
 * LA PANTALLA DE LOS MANDOS SIC (docs/design/sic-yoga.md; la lámina YOG-SIC-CONTROLES-01.png de cast-love/earth/ice): en
 * horizontal, cuatro mandos a cada lado y el cuerpo en medio; en vertical, tres a cada lado. Arriba, la página («H03 /
 * 11 · Brazo proximal»), el ejercicio y su fase; abajo, el camino de páginas siempre a la vista, anterior y siguiente, la
 * fase, el ejercicio (su lista: el de ejemplo y los de pie de Mysore), revisar, restablecer y salir. Cada mando lleva un canal: se arrastra su pomo (arriba y abajo, su primer grado; a los lados, el
 * segundo) y un toque sin arrastrar pasa a sus grados siguientes. Arrastrar fuera de los mandos gira la cámara: la
 * cámara y el cuerpo van aparte. Cada lado, además de su color, con su letra y su borde (L liso, R doble, centro a rayas).
 */
export interface OyeSic {
  alSoltar(id: string): void;
  alPlano(id: string): void;
  alPagina(d: number): void;
  alFase(d: number): void;
  /** Another exercise, by its place in `SIC_EJERCICIOS`. */
  alEjercicio(i: number): void;
  alRevisar(): void;
  alRestablecer(): void;
  alSalir(): void;
  alOrbitar(dx: number, dy: number): void;
}

const lado = (id: string): "L" | "R" | "C" => (/\.L(\.|$)/.test(id) ? "L" : /\.R(\.|$)/.test(id) ? "R" : "C");
/** How far the knob goes from its middle, px. */
const RADIO = 16;

export class MandosSic {
  readonly root = document.createElement("div");
  private readonly pagina = document.createElement("span");
  private readonly fase = document.createElement("span");
  private readonly izq = document.createElement("div");
  private readonly der = document.createElement("div");
  private readonly aviso = document.createElement("div");
  private readonly camino = document.createElement("div");
  /** The exercises to choose from (shown by its button). */
  private readonly lista = document.createElement("div");
  private elegido = -1;
  /** The pads held now: where each one's knob is (−1…1: right, up). */
  private readonly tocados = new Map<string, { x: number; y: number }>();
  private pintada = "";
  private planos = "";
  private camino_ = "";
  /** Each pad of the page puts its degrees' text up to date (a change of plane does not make the pads again: the others stay held). */
  private alDia: Array<(s: SesionSic) => void> = [];
  private readonly gira = matchMedia("(orientation: portrait)");

  constructor(private readonly oye: OyeSic) {
    const r = this.root;
    r.className = "sic";
    r.hidden = true;
    const orbita = document.createElement("div");
    orbita.className = "sic-orbita";
    // One finger turns the camera: a second one on the free area is ignored (each move is measured against its own finger).
    let ultimo: { id: number; x: number; y: number } | undefined;
    orbita.addEventListener("pointerdown", (e) => {
      if (ultimo) return;
      orbita.setPointerCapture(e.pointerId);
      ultimo = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    orbita.addEventListener("pointermove", (e) => {
      if (ultimo?.id !== e.pointerId) return;
      oye.alOrbitar(e.clientX - ultimo.x, e.clientY - ultimo.y);
      ultimo = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    for (const fin of ["pointerup", "pointercancel"] as const) orbita.addEventListener(fin, (e) => ultimo?.id === e.pointerId && (ultimo = undefined));
    const cabecera = document.createElement("div");
    cabecera.className = "sic-cabecera";
    this.pagina.className = "sic-pagina";
    this.fase.className = "sic-fase";
    cabecera.append(this.pagina, this.fase);
    this.izq.className = "sic-col sic-izq";
    this.der.className = "sic-col sic-der";
    this.aviso.className = "sic-senal";
    const pie = document.createElement("div");
    pie.className = "sic-pie";
    this.camino.className = "sic-camino";
    const boton = (texto: string, titulo: string, al: () => void, guarda = false): HTMLButtonElement => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = texto;
      b.setAttribute("aria-label", titulo);
      b.addEventListener("click", () => {
        if (!guarda) this.lista.hidden = true; // (any button but the list's own puts the list away)
        al();
      });
      return b;
    };
    this.lista.className = "sic-lista";
    this.lista.hidden = true;
    this.lista.setAttribute("role", "listbox");
    this.lista.setAttribute("aria-label", "Ejercicios");
    SIC_EJERCICIOS.forEach((e, i) => {
      const b = boton("", e.titulo, () => {
        this.lista.hidden = true;
        oye.alEjercicio(i);
      });
      b.setAttribute("role", "option");
      const [nombre, ...resto] = e.titulo.split(" · ");
      const n = document.createElement("b");
      n.textContent = `${i + 1}. ${nombre}`;
      const d = document.createElement("span");
      d.textContent = `${resto.join(" · ")}${resto.length ? " · " : ""}${e.fases.length} fases`;
      b.append(n, d);
      this.lista.append(b);
    });
    pie.append(
      boton("‹", "Página anterior", () => oye.alPagina(-1)),
      this.camino,
      boton("›", "Página siguiente", () => oye.alPagina(1)),
      boton("‹ Fase", "Fase anterior", () => oye.alFase(-1)),
      boton("Fase ›", "Fase siguiente", () => oye.alFase(1)),
      boton("Ejercicio", "Elegir ejercicio", () => (this.lista.hidden = !this.lista.hidden), true),
      boton("Revisar", "Revisar la fase", () => oye.alRevisar()),
      boton("Restablecer", "Restablecer el cuerpo", () => oye.alRestablecer()),
      boton("Salir", "Salir de los mandos del cuerpo", () => oye.alSalir()),
    );
    // (Turning the camera, a pad or any other button puts the list away.)
    orbita.addEventListener("pointerdown", () => (this.lista.hidden = true));
    for (const col of [this.izq, this.der]) col.addEventListener("pointerdown", () => (this.lista.hidden = true), true);
    const abajo = document.createElement("div");
    abajo.className = "sic-abajo";
    abajo.append(this.lista, this.aviso, pie);
    r.append(orbita, cabecera, this.izq, this.der, abajo);
    document.body.append(r);
  }

  get orientacion(): Orientacion {
    return this.gira.matches ? "vertical" : "horizontal";
  }
  get visible(): boolean {
    return !this.root.hidden;
  }
  abrir(): void {
    this.root.hidden = false;
    document.body.classList.add("in-sic");
    this.pintada = this.camino_ = "";
  }
  cerrar(): void {
    this.suelta();
    this.lista.hidden = true;
    document.body.classList.remove("in-sic");
    this.root.hidden = true;
  }
  /** The pads she holds, and where (the session moves their channels each frame). */
  enMano(): ReadonlyMap<string, { readonly x: number; readonly y: number }> {
    return this.tocados;
  }
  /** Every pad let go (a page change, closing): each channel stays where it got to. */
  suelta(): void {
    for (const id of [...this.tocados.keys()]) {
      this.tocados.delete(id);
      this.oye.alSoltar(id);
    }
  }
  /** What is said under the body (the signal, the interpretation). */
  decir(t: string): void {
    this.aviso.textContent = t;
  }

  /** The page's pads and the texts, from the session (the pads are made again only when the page or the screen changes). */
  pintar(s: SesionSic): void {
    const o = this.orientacion;
    const ps = paginasDe(o);
    const i = s.pagina[o];
    const p = ps[i]!;
    const f = faseDe(s);
    const clave = `${o}:${i}:${s.ejercicio}:${s.fase}`;
    const planos = p.canales.map((c) => (c ? (s.plano[c] ?? 0) : "")).join("");
    const camino = `${clave}:${s.movidos.join(",")}`;
    this.pagina.textContent = `${p.id} / ${ps.length} · ${p.nombre}`;
    // (One row: what is cut where it does not fit is the end, so the phase's name goes last — it is also said below on entering it.)
    this.fase.textContent = `${CICLO.indexOf(s.paso) + 1}/${CICLO.length} ${s.paso} · ${ejercicioDe(s).titulo.split(/ · |; | y /)[0]} · Fase ${f.id} · ${f.nombre}`;
    if (s.ejercicio !== this.elegido) {
      this.elegido = s.ejercicio;
      [...this.lista.children].forEach((b, k) => b.setAttribute("aria-selected", String(k === s.ejercicio)));
    }
    if (clave !== this.pintada) {
      this.suelta();
      this.pintada = clave;
      this.planos = planos;
      this.alDia = [];
      // As the document's sheet lays them: the slots go left, right, left, right… down the two sides (so L and R of a joint face each other).
      this.izq.replaceChildren(...p.canales.filter((_, k) => k % 2 === 0).map((c) => this.mando(c, s, f.canales)));
      this.der.replaceChildren(...p.canales.filter((_, k) => k % 2 === 1).map((c) => this.mando(c, s, f.canales)));
    } else if (planos !== this.planos) {
      this.planos = planos;
      for (const pon of this.alDia) pon(s);
    }
    // The trail: where she is, and the pages that still hold channels of the phase she has not moved.
    if (camino === this.camino_) return;
    this.camino_ = camino;
    const n = senal(s);
    this.camino.replaceChildren(
      ...ps.map((q, k) => {
        const punto = document.createElement("i");
        if (k === i) punto.dataset.aqui = "";
        if (q.canales.some((c) => c !== null && n.pendientes.includes(c))) punto.dataset.fase = "";
        return punto;
      }),
    );
    this.camino.setAttribute("aria-label", `Página ${i + 1} de ${ps.length}`);
  }

  private mando(id: string | null, s: SesionSic, deFase: readonly string[]): HTMLDivElement {
    const m = document.createElement("div");
    m.className = "sic-mando";
    if (id === null) {
      m.dataset.vacio = "";
      return m;
    }
    m.dataset.lado = lado(id);
    const pad = document.createElement("div");
    pad.className = "sic-pad";
    const pomo = document.createElement("div");
    pomo.className = "sic-pomo";
    pad.append(pomo);
    const nombre = document.createElement("div");
    nombre.className = "sic-nombre";
    nombre.textContent = `${deFase.includes(id) ? "● " : ""}${nombreCanal(id)}`;
    const g = gradosDe(id);
    const grados = document.createElement("div");
    grados.className = "sic-grados";
    pad.setAttribute("role", "slider");
    const pinta = (q: SesionSic): void => {
      const k = (q.plano[id] ?? 0) * 2;
      grados.textContent = `↕ ${g[k]}${g[k + 1] ? ` · ↔ ${g[k + 1]}` : ""}${g.length > 2 ? ` (${k / 2 + 1}/${Math.ceil(g.length / 2)})` : ""}`;
      pad.setAttribute("aria-label", `${nombreCanal(id)}: ${grados.textContent}`);
    };
    pinta(s);
    this.alDia.push(pinta);
    let inicio: { x: number; y: number; t: number; movido: boolean } | undefined;
    const pon = (e: PointerEvent): void => {
      const r = pad.getBoundingClientRect();
      let x = (e.clientX - (r.left + r.width / 2)) / RADIO;
      let y = -(e.clientY - (r.top + r.height / 2)) / RADIO;
      const d = Math.hypot(x, y);
      if (d > 1) [x, y] = [x / d, y / d];
      if (inicio && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 6) inicio.movido = true;
      // (a touch that has not moved yet is not a push: it may be the tap that changes its degrees)
      this.tocados.set(id, inicio?.movido ? { x, y } : { x: 0, y: 0 });
      pomo.style.transform = inicio?.movido ? `translate(${x * RADIO}px, ${-y * RADIO}px)` : "";
    };
    pad.addEventListener("pointerdown", (e) => {
      pad.setPointerCapture(e.pointerId);
      inicio = { x: e.clientX, y: e.clientY, t: performance.now(), movido: false };
      m.dataset.toca = "";
      this.decir(`${nombreCanal(id)}: ${grados.textContent}${g.length > 2 ? ". Un toque sin arrastrar pasa a sus otros grados" : ""}`);
      pon(e);
    });
    pad.addEventListener("pointermove", (e) => inicio && pon(e));
    const fin = (): void => {
      if (!inicio) return;
      const toque = !inicio.movido && performance.now() - inicio.t < 350;
      inicio = undefined;
      delete m.dataset.toca;
      pomo.style.transform = "";
      if (this.tocados.delete(id)) this.oye.alSoltar(id);
      if (toque && g.length > 2) this.oye.alPlano(id);
    };
    pad.addEventListener("pointerup", fin);
    pad.addEventListener("pointercancel", fin);
    m.append(pad, nombre, grados);
    return m;
  }

  dispose(): void {
    document.body.classList.remove("in-sic");
    this.root.remove();
  }
}
