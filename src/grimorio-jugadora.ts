import * as THREE from "three";
import { Grimorio, NO_SE_PUEDE, avisoSinEnergia, claveOpcion, ritmoDelCuerpo, type Hechizo, type LecturaEnergia, type NoSePuede } from "@modules/magia/domain/grimorio";
import { TALLAS, TALLA_NATURAL, alElegirTalla, altoDeTalla, factorDeTalla, opcionesDeTalla } from "@modules/magia/domain/talla";
import { ajustesDe, alternarTodas, cuidarCuerpo, efectoDe, eleccionInicial, fijarPosicion, marcar, posicionDe, textoValor, todasMarcadas, type Ajustes, type CuerpoCuidable, type Eleccion } from "@modules/magia/domain/ajustes";
import { CAMBIO_DE_FORMA, ECOVISION, HECHIZOS, LUZ, TALLA, VOLAR } from "@modules/magia/data/hechizos";
import { FORMAS, GRUPOS_FORMA, nombreDeForma, nombreLargoDeForma } from "@modules/magia/data/formas";
import { morfologia } from "@modules/fauna/data/morfologia";
import { HUMANA, alElegirForma, opcionesDeForma, type OpcionForma } from "@modules/magia/domain/formas";
import { SPECS } from "@modules/fauna/data/morfologia/insectos-nave";
import { RASGOS_HUMANOS } from "@modules/fauna/data/morfologia/rasgos-forma";
import { jugadoraPropia } from "@modules/personajes/application/jugadora";
import { lookJugadora } from "./adapters/three/jugadora";
import { AIRE_FUENTE, EFECTO_DUELO_TEXTO, EfectosActivos, aireA, revelados, type EfectoDuelo, type EfectoMundo, type Ser } from "@modules/magia/domain/efectos";
import type { Lanzador, Mar } from "@modules/magia/domain/elementales";
import { alPulsarVolar, type AccionVolar } from "@modules/magia/domain/vuelo";
import type { WalkWorld } from "@modules/aerial-sanctuary/domain/walk";
import { HechizoEfectos, colorHechizo } from "./adapters/three/hechizo-efecto";
import { BrazosDeLuz } from "./adapters/three/brazos-de-luz";
import { LuzHechizo } from "./adapters/three/luz-hechizo";
import { blancoDeSer, EcoVision, type EcoBlanco, type SerConCuerpo } from "./adapters/three/eco-vision";
import { alturaEco } from "@modules/magia/domain/eco-escena";
import type { FormaEco, V3 } from "@modules/magia/domain/eco";
import { HechizoMarcas } from "./adapters/three/hechizo-marcas";
import { ElementalesVista } from "./adapters/three/elementales";
import { GamePad, type PadGrimorio } from "./ui/game-pad";
import { marcarActivos, spellIcon } from "./ui/spell-icons";
import type { AjusteToque, PadAjustes, PadOpcion } from "./ui/spell-pad-model";
import { SelectorFormas } from "./ui/selector-formas";
import { FormacionWindow } from "./ui/formacion-window";
import { FormaFigura, rasgosDeLook } from "./adapters/three/forma-figura";

/**
 * EL GRIMORIO DE LA JUGADORA en un santuario (T23 y T31; docs/design/grimorio.md): sus hechizos (magia/domain/grimorio.ts),
 * el mando que los lanza (`pad`, para `GamePad.use`; en el duelo amistoso, `padDuelo`), el efecto de cada uno alrededor
 * de ella mientras dura su animación y **lo que hace** (T31, D10: magia/domain/efectos.ts): revelar a los seres de
 * alrededor con un haz de luz, medir el aire, el rumbo de la danza hacia su misión, cuidar su cuerpo, andar o nadar más
 * deprisa un rato, su **talla** (la que elige, de insecto a colosal, donde cabe, y vuelve a la suya al elegir
 * «Humana» o, sola, al entrar en un área humana), los **elementales** (en cualquier sitio, D38), **volar** (T48,
 * D40: un vuelo sencillo, sin cambio de gravedad) y los **brazos de luz** de «Seis manos» (T48, D39: trepa más alto y
 * más deprisa). Su energía mágica se recupera al ritmo que deja su cuerpo (lo saciada que está). Ficción.
 *
 * T54 (D49): **Volar, Talla y Cambio de forma son hechizos de estado**, sin límite de tiempo: se activan al lanzarlos y
 * se cancelan pulsándolos otra vez (grimorio.ts `alternar`); el grimorio los marca activos (✓ en su nombre y un disco
 * verde en su icono). Volar no se apaga al tocar el suelo ni bajo el agua (vuelo.ts `alPulsarVolar`); T56 (D51): sin ZR,
 * se deja de volar cancelándolo. El Cambio de forma abre un selector (ui/selector-formas.ts) con la humana y los 17
 * insectos de la nave; en forma de insecto conserva su pelo, su cara y su ropa (adapters/three/forma-figura.ts).
 *
 * T56 (D52, D53, D54): la **Talla** abre su selector de tallas (magia/domain/talla.ts `TALLAS`: de insecto a colosal);
 * los hechizos con **opciones** (Rastrear, Impulso, Cuidar, Elemental: magia/data/hechizos.ts) abren el suyo con las que
 * conoce; y la **energía mágica** se lee entera (`pad().recarga`: la barra del mando) y, si falta, el aviso dice cuánto
 * y cómo se recarga.
 */
/** La talla que tomaba antes de T56 (la de los insectos medianos), la de `lanzar("talla")` sin elegir: «Gigante». */
export const TALLA_POR_DEFECTO = "gigante";
/** T54: sus ojos en forma de insecto (de su largo), por los de su forma humana. */
const OJO_INSECTO = 0.5;
/** Su estatura, m: la de la figura de Doménica, o la del personaje propio con el que se juega. */
const ALTO_M = jugadoraPropia()?.receta.alturaM ?? 1.6;

/**
 * Lo que el cuerpo de ella deja hacer a los hechizos de cuidar (crew/domain/crew-member.ts `CrewMember`); T82 (D107):
 * llenar cada necesidad tanto como diga el range (magia/domain/ajustes.ts `cuidarCuerpo`).
 */
export type CuerpoQueCuida = CuerpoCuidable;

export interface GrimorioEntorno {
  /** Lo que dice en pantalla. */
  say(text: string, seconds?: number): void;
  /**
   * ¿Está ahora en un área humana (una sala, un piso), o hay algo encima a menos de `alto` m? Desde el 2026-12-11 no
   * limita la talla (Berón: «ningún hechizo debe tener restricciones»); se guarda para cuando se quiera alguna.
   */
  estrecho(alto: number): boolean;
  /** ¿Puede lanzar ahora (andando, sin reto ni viaje)? */
  libre(): boolean;
  /**
   * T31: los seres de alrededor (integrantes y animales), para los hechizos de revelar. 2026-12-16: con su cuerpo 3D
   * (`objeto`) y su largo real si los tiene, para que el eco caiga sobre ellos (docs/design/grimorio.md §Ecovisión en todas partes).
   */
  seres?(): readonly SerEnEscena[];
  /**
   * D10 (T129): las formas de alrededor que dan eco con la «Ecovisión» (la nave del 2: su pared, burbujas, esferas, pisos);
   * desde el 2026-12-16 en toda escena (las cajas de lo construido a `alcanceM` de `o`: `cajasDeEco`). Una vez por pulso.
   */
  ecoFormas?(o: V3, alcanceM: number): readonly FormaEco[];
  /**
   * 2026-12-16: la altura que devuelve el eco del suelo en (x, z) desde la altura `y` (undefined: nada). Sin él, la del
   * `mar` de la escena (`alturaEco`: su terreno, su hielo, sus pisos y nubes, lo alto de cada cosa y el agua).
   */
  ecoSuelo?(x: number, z: number, y: number): number | undefined;
  /**
   * 2026-12-16: cuerpos que solo ve el eco (no los marca revelar): los colosales, los protectores y emblemas de la escena
   * (`cuerpoDeObjeto` de su raíz); se piden una vez por pulso.
   */
  ecoSeres?(): readonly (SerConCuerpo | undefined)[];
  /** 2026-12-16: las mallas instanciadas que son cuerpos (los rebaños): el eco cae sobre cada copia (`EcoFuentes.cuerpos`). */
  ecoCuerpos?(): readonly THREE.InstancedMesh[];
  /** 2026-12-16: por qué aquí el eco no se ve (las naves del 6: cada sala es su escena); se dice al encenderla. */
  readonly sinEco?: string;
  /** 2026-12-16: sin figura (la sabana, en primera persona), su talla cambia igual: la escena sube sus ojos con `talla`. */
  readonly tallaSinFigura?: boolean;
  /** T31: a dónde va su misión ahora, para el rumbo de la danza. */
  rumbo?(): { readonly x: number; readonly y: number; readonly z: number; readonly nombre: string } | undefined;
  /** T31: su cuerpo, para cuidarlo y para el ritmo de su energía mágica. */
  cuerpo?: CuerpoQueCuida;
  /** T31: la altura del mar aquí (para medir el aire), m. */
  readonly nivelDelMar?: number;
  /**
   * T31: el mundo de la escena para los elementales (su agua y lo sólido): se abren en lo primero que tocan y lo que cae
   * se queda sobre el suelo o el agua. Se lanzan en cualquier sitio (D38); sin él, se abren a su alcance.
   */
  mar?(): Mar | undefined;
  /** T48: hacia dónde mira su cuerpo (adelante (−sin, −cos)), para sus brazos de luz; sin él, la mirada. */
  cuerpoMira?(): number;
  /** T48: ¿está trepando ahora? (sus brazos de luz tiran de ella). */
  trepando?(): boolean;
  /** T31: hacia dónde mira (la cámara): adelante (−sin, −cos) y arriba. */
  mirada?(): { readonly rumbo: number; readonly inclinacion: number };
  /** D10: ¿la vista en primera persona? (sus ojos encendidos de la Luz, entonces, no se dibujan: están en la cámara). */
  primera?(): boolean;
  /**
   * T45 (D35), T48 (D40): volar en la escena (aerial-sanctuary/domain/vuelo-libre.ts). `accion`, lo que haría lanzarlo
   * ahora (magia/domain/vuelo.ts); `hacer`, hacerlo (un texto si no se puede). Sin él, aquí no se vuela (`sinVuelo` dice por qué).
   */
  volar?: { accion(): AccionVolar; hacer(a: AccionVolar): string | undefined };
  readonly sinVuelo?: string;
  /** T45 (D35): ¿el grimorio magnate está puesto (el ajuste de la portada)? Se mira cada fotograma. */
  magnate?(): boolean;
  /**
   * T54 (D49): dónde se dibuja ella (su `rig` y su figura humana de siempre), para el Cambio de forma; sin él, aquí no
   * cambia de forma (las naves: cada sala es su escena).
   */
  figura?: { readonly rig: THREE.Object3D; readonly humana: THREE.Object3D };
  /** T54: dónde está su cuerpo: en el suelo, en el agua o en el aire (el gesto de su forma de insecto). */
  cuerpoEn?(): "suelo" | "agua" | "aire";
  /** T79 (D101): ¿vuela con «Volar» (en el aire o bajo el agua) o cae de un borde? (el gesto de vuelo de su forma). */
  volando?(): boolean;
  cae?(): boolean;
}

/**
 * T54: lo que el mando puede pedir del grimorio además de `PadGrimorio` (para T55, que los pone a mano en el mando;
 * docs/design/grimorio.md §API para el mando): cuáles están activos y, para el Cambio de forma, sus opciones y elegir una.
 */
export interface PadGrimorioEstado extends PadGrimorio {
  estado(id: string): { readonly fraccion: number; readonly falta: number; readonly listo: boolean; readonly activo: boolean };
  /** ¿Es un hechizo de estado (se activa y se cancela)? */
  deEstado(id: string): boolean;
  /** ¿Está activo ahora? */
  activo(id: string): boolean;
  /** Los ids de los activos, en el orden del catálogo. */
  activos(): readonly string[];
  /**
   * Las opciones de un hechizo con selector (el Cambio de forma: sus formas; T56: la Talla, sus tallas; Rastrear,
   * Impulso, Cuidar y Elemental, las que conoce), o undefined si no lo tiene.
   */
  opciones(id: string): readonly PadOpcion[] | undefined;
  /** Elige una opción (una forma, una talla: la natural cancela el hechizo; T56: una opción, la lanza). */
  elegir(id: string, opcion: string): void;
  recarga(): LecturaEnergia;
  coste(id: string): number;
}

const pct = (v: number) => `${Math.round(v * 100)} %`;
const coma = (v: number, d = 0) => v.toFixed(d).replace(".", ",");
const distancia = (d: number) => (d < 1000 ? `${Math.round(d)} m` : `${coma(d / 1000, 1)} km`);

/** 2026-12-16: un ser de la escena para el grimorio: revelar lo marca; el eco cae sobre su cuerpo (`blancoDeSer`). */
export type SerEnEscena = Ser & Omit<SerConCuerpo, "x" | "y" | "z" | "clase">;

export class GrimorioJugadora {
  readonly g: Grimorio;
  readonly efectos: HechizoEfectos;
  /** T31: los efectos que duran (su paso, su nado, lo que revela, el rumbo). */
  readonly activos = new EfectosActivos();
  readonly marcas: HechizoMarcas;
  readonly elementales: ElementalesVista;
  /** T48 (D39): los cuatro brazos de luz de «Seis manos». */
  readonly brazos: BrazosDeLuz;
  /** T105 (D137): la luz de «Luz»; D10: dos conos desde sus ojos mientras está activa. */
  readonly luz: LuzHechizo;
  /** D10: lo que se ve con «Ecovisión» (aquí, los seres de alrededor y las formas de la escena, `ecoFormas`; en el fondo, también el terreno). */
  readonly eco: EcoVision;
  /** T48: en el duelo, sus brazos se adelantan a parar. */
  enDuelo = false;
  /** Su talla ahora (1 la suya; la elegida en el selector, T56) y la que busca. */
  talla = 1;
  private objetivo = 1;
  /** T78 (D100): el cambio de talla, aparte de la animación del hechizo (otro hechizo a la vez no lo deja a medias). */
  private crece: { t: number; dur: number; from: number } | undefined;
  private lanzando: { id: string; t: number; dur: number } | undefined;
  private reloj = 0;
  /** 2026-12-16: cuándo lanzó por última vez algo contra lo de delante (un elemental): planta cara. */
  private defensaT = -1e9;
  private visto: { s: Ser & { d: number }; col: number }[] = [];
  private miraSeres = 0;
  private pies = { x: 0, y: 0, z: 0 };
  /** T54: su forma (la humana o la de un insecto, con sus rasgos) y el selector del Cambio de forma. */
  private formaFig: FormaFigura | undefined;
  private selector: SelectorFormas | undefined;
  private rapidez = 0;
  private readonly esActivo = (id: string) => this.g.activo(id);
  /** T56: la última opción elegida de cada hechizo con opciones (lanzarlo sin elegir, la repite). */
  private readonly ultima = new Map<string, string>();
  /** T82 (D107): lo que eligió en cada hechizo con opciones y ranges (se recuerda al cerrar y abrir el grimorio). */
  private readonly elecciones = new Map<string, Eleccion>();

  /** 2026-12-16: todo lo que dibuja, en un grupo: se muda entero a otra escena (`cambiarEscena`: la sabana del 1). */
  private readonly capa = new THREE.Group();
  private e: GrimorioEntorno;

  constructor(
    scene: THREE.Object3D,
    e: GrimorioEntorno,
    guardado?: unknown,
  ) {
    this.e = e;
    this.g = Grimorio.restore(guardado, HECHIZOS);
    this.g.magnate = e.magnate?.() ?? false;
    this.capa.name = "grimorio-efectos";
    scene.add(this.capa);
    this.efectos = new HechizoEfectos(this.capa);
    this.marcas = new HechizoMarcas(this.capa);
    this.elementales = new ElementalesVista(this.capa);
    this.brazos = new BrazosDeLuz(this.capa, colorHechizo("seis-manos"));
    this.luz = new LuzHechizo(this.capa);
    this.eco = new EcoVision(this.capa);
    if (e.figura) this.formaFig = new FormaFigura(e.figura.rig, e.figura.humana, rasgosDeLook("domenica", lookJugadora()));
  }

  /**
   * 2026-12-16 (Berón: «he ido a la sabana y no podía utilizar hechizos»): el mismo grimorio (lo que sabe, su energía, lo
   * activo) en otra escena con su entorno: sus efectos se dibujan allí. Volver es llamarlo con la escena y el entorno de antes.
   */
  cambiarEscena(scene: THREE.Object3D, e: GrimorioEntorno): void {
    scene.add(this.capa);
    this.e = e;
  }

  /** The same place drawn by another scene (a room entered as a scene apart): the effects go with her, same entorno. */
  enEscena(scene: THREE.Object3D): void {
    if (this.capa.parent !== scene) scene.add(this.capa);
  }

  /** T54: su figura para el Cambio de forma, si la escena de ahora la tiene (la sabana no: va en primera persona). */
  private get fig(): FormaFigura | undefined {
    return this.e.figura ? this.formaFig : undefined;
  }

  /** ¿Puede cambiar de talla aquí? (con su figura, o la escena sube sus ojos: `tallaSinFigura`). */
  private get conTalla(): boolean {
    return !!this.fig || !!this.e.tallaSinFigura;
  }

  /** T54 (D49): ¿el hechizo «Volar» está activo? (vuela, o anda o nada con él: A la vuelve a subir). */
  get vuela(): boolean {
    return this.g.activo(VOLAR.id);
  }

  /** T54: la forma que tiene ahora (`humana`, la suya, o la de un insecto de la nave). */
  get forma(): string {
    return this.g.valor(CAMBIO_DE_FORMA.id) ?? HUMANA;
  }

  /**
   * T54: lo que se baja su vista en la forma que tiene (1 en la humana; un insecto de su largo tiene los ojos a la mitad
   * de su altura): la cámara (primera y tercera persona) mira desde ahí.
   */
  /** T79: el gesto de su forma ahora (prueba en vivo; vacío en la humana). */
  get gestoForma(): string {
    return this.forma === HUMANA ? "" : (this.formaFig?.gesto ?? "");
  }

  get ojo(): number {
    return this.forma === HUMANA ? 1 : OJO_INSECTO;
  }

  /** T56 (D52): la talla que tiene ahora (`humana`, la suya, o la elegida). */
  get tallaElegida(): string {
    return this.g.valor(TALLA.id) ?? TALLA_NATURAL;
  }

  /** T56: lo que crece (o encoge) con la talla elegida. */
  private get factorTalla(): number {
    return factorDeTalla(this.tallaElegida, ALTO_M);
  }

  /** T54: las formas del selector (la humana, la suya, primero), marcada la de ahora. */
  opcionesForma(): OpcionForma[] {
    return opcionesDeForma(HUMANA, this.g.valor(CAMBIO_DE_FORMA.id), FORMAS);
  }

  /** T48 (D39): con «Seis manos», hasta dónde y cuánto más deprisa trepa (para `FreeWalk.startClimb`); sin él, nada. */
  get trepa(): { readonly maxM: number; readonly rapidez: number } | undefined {
    const m = this.activos.manos;
    return m ? { maxM: m.trepaM, rapidez: m.trepaX } : undefined;
  }

  /** T31: lo que se multiplica su paso andando y su nado (para `FreeWalk.move`, `boost`). */
  get paso(): number {
    return this.activos.paso;
  }
  get nado(): number {
    return this.activos.nado;
  }

  /**
   * Lanza un hechizo (desde el mando o una prueba): true si se lanzó. T56: un hechizo con opciones se lanza con una
   * («rastrear:eco», o `opcion`); sin ella, con la última elegida o la primera que conoce. La Talla con una talla
   * (`opcion`); sin ella, activa crece a la de antes («Gigante») y activa la cancela.
   */
  lanzar(id: string, opcion?: string): boolean {
    if (!this.e.libre()) {
      this.e.say("Ahora no puedes lanzar hechizos", 2);
      return false;
    }
    let h = this.g.def(id);
    if (!h) return false;
    // T117 (D155): un pasivo no se lanza: aprendido, ya está activo para siempre.
    if (h.pasivo) {
      if (!this.g.conoce(h.id)) return this.no(h, "no-lo-conoce");
      this.e.say(`«${h.nombre}», pasivo: siempre activo desde que lo aprendiste, sin gastar energía. ${h.efecto.replace(/^pasivo: /, "")}`, 5);
      return true;
    }
    if (h.mundo?.tipo === "talla") return opcion ? this.elegirTalla(opcion) : this.tallaHechizo(h);
    if (h.mundo?.tipo === "forma") return opcion ? this.elegirForma(opcion) : this.abrirFormas(h);
    // T82 (D107): sin una opción de especie, un hechizo con ranges se lanza con lo elegido en ellos.
    if (!opcion && !h.base && this.ajustesDe(h.id)) return this.ejecutar(h.id);
    if (h.opciones && !h.base) {
      const ops = this.g.opcionesConocidas(h.id);
      const o = ops.find((x) => x.id === (opcion ?? this.ultima.get(h!.id))) ?? ops[0];
      if (!o) return this.no(h, "no-lo-conoce");
      h = this.g.def(claveOpcion(h.id, o.id))!;
    }
    if (h.base && h.opcion) this.ultima.set(h.base, h.opcion);
    if (h.mundo?.tipo === "elemental") return this.elemental(h);
    if (h.mundo?.tipo === "volar") return this.volar(h);
    if (h.mundo?.tipo === "abismo" || h.mundo?.tipo === "luz" || h.mundo?.tipo === "eco") return this.deEstado(h);
    const r = this.g.lanzar(h.id);
    if (!r.ok) return this.no(h, r.por);
    this.empezar(h.id, h.duracionS);
    if (h.mundo?.tipo === "manos") this.enDuelo = false;
    this.e.say(this.efectoMundo(h), 5);
    return true;
  }

  /**
   * T82 (D107): los ajustes de un hechizo (sus botones y sus ranges), con los límites de lo que sabe (las maneras de
   * cada especie) y, en Rastrear, un botón por especie de animal de la escena; undefined si no tiene o no lo conoce.
   */
  private ajustesDe(id: string): { readonly h: Hechizo; readonly a: Ajustes } | undefined {
    const h = this.g.def(id);
    if (!h || h.base || !this.g.conoce(h.id)) return undefined;
    if (h.id === TALLA.id && !this.conTalla) return undefined;
    const conocidas = h.opciones ? this.g.opcionesConocidas(h.id) : [];
    const especies = h.mundo?.tipo === "revelar" ? (this.e.seres?.() ?? []).filter((x) => x.clase === "animal").map((x) => x.especie ?? x.nombre) : [];
    const a = ajustesDe(h, conocidas, especies);
    return a ? { h, a } : undefined;
  }

  /**
   * D10: el efecto de un hechizo con lo elegido en sus ranges ahora (la Luz: su intensidad y su alcance; la Ecovisión, su
   * alcance y su intensidad); sin ranges, el suyo. Las escenas lo leen cada fotograma (el fondo de la fosa).
   */
  efectoActivo(id: string): EfectoMundo | undefined {
    const x = this.ajustesDe(id);
    if (!x) return this.g.def(id)?.mundo;
    return efectoDe(x.h, x.a, this.eleccionDe(x.h, x.a));
  }

  /** D10: mueve el range `rango` de un hechizo a la posición `pos` (0–1), como el mando (pruebas en vivo). */
  fijarRango(id: string, rango: string, pos: number): void {
    this.ajustar(id, { k: "rango", v: rango, pos });
  }

  /** T82: lo que eligió en él (la de antes si sigue valiendo; la Talla activa, en el alto que tiene). */
  private eleccionDe(h: Hechizo, a: Ajustes): Eleccion {
    const previa = this.elecciones.get(h.id);
    let e = eleccionInicial(a, previa);
    if (!previa && h.id === TALLA.id && this.g.activo(TALLA.id)) {
      const r = a.rangos[0]!;
      e = fijarPosicion(a, e, r.id, posicionDe(r, altoDeTalla(this.tallaElegida, ALTO_M)));
    }
    this.elecciones.set(h.id, e);
    return e;
  }

  /** T82: lo que enseña el mando de un hechizo con ranges (ui/spell-pad-model.ts `PadAjustes`). */
  private padAjustes(id: string): PadAjustes | undefined {
    const x = this.ajustesDe(id);
    if (!x) return undefined;
    const { h, a } = x;
    const e = this.eleccionDe(h, a);
    const tallaOn = this.g.activo(TALLA.id);
    return {
      opciones: a.opciones.map((o) => ({
        id: o.id,
        nombre: o.nombre,
        ...(o.nota ? { nota: o.nota } : {}),
        on: o.natural ? !tallaOn : e.marcadas.includes(o.id),
        ...(o.natural ? { natural: true } : {}),
        ...(h.id === TALLA.id ? { icon: spellIcon(`talla:${o.id}`, false) } : h.mundo?.tipo === "elemental" ? { icon: spellIcon(`elemental:${o.id}`, false) } : {}),
      })),
      ...(a.multiple ? { todas: { on: todasMarcadas(a, e) } } : {}),
      rangos: a.rangos.map((r) => ({ id: r.id, nombre: r.nombre, pos: posicionDe(r, e.valores[r.id] ?? r.defecto), texto: textoValor(r, e.valores[r.id] ?? r.defecto), min: textoValor(r, r.min), max: textoValor(r, r.max) })),
      ejecutar: { nombre: h.id === TALLA.id && tallaOn ? "Cambiar" : (h.mundo?.tipo === "luz" || h.mundo?.tipo === "eco") && this.g.activo(h.id) ? "Apagar" : a.ejecutar },
    };
  }

  /** T82: un toque en sus ajustes: una opción (la Talla humana la cancela), «Todas» o un range. */
  private ajustar(id: string, t: AjusteToque): PadAjustes | undefined {
    const x = this.ajustesDe(id);
    if (!x) return undefined;
    const { h, a } = x;
    const e = this.eleccionDe(h, a);
    if (t.k === "opcion" && a.opciones.find((o) => o.id === t.v)?.natural) {
      if (h.id === TALLA.id) this.elegirTalla(t.v);
      return this.padAjustes(id);
    }
    this.elecciones.set(h.id, t.k === "todas" ? alternarTodas(a, e) : t.k === "opcion" ? marcar(a, e, t.v) : fijarPosicion(a, e, t.v, t.pos));
    return this.padAjustes(id);
  }

  /**
   * T82 (D107): el botón de ejecución: lo lanza con lo elegido (sus opciones marcadas y el valor de sus ranges); el
   * efecto escala con ellos (magia/domain/ajustes.ts `efectoDe`). True si se lanzó.
   */
  ejecutar(id: string): boolean {
    const x = this.ajustesDe(id);
    if (!x) return this.lanzar(id);
    const { h, a } = x;
    const e = this.eleccionDe(h, a);
    const ef = efectoDe(h, a, e);
    if (ef.tipo === "talla") return this.elegirTalla(e.marcadas[0] ?? String(ef.altoM ?? altoDeTalla(TALLA_POR_DEFECTO, ALTO_M)));
    if (!this.e.libre()) {
      this.e.say("Ahora no puedes lanzar hechizos", 2);
      return false;
    }
    if (a.opciones.length && !e.marcadas.length) {
      this.e.say(`«${h.nombre}»: marca al menos una opción (o «Todas»)`, 2.5);
      return false;
    }
    if (ef.tipo === "elemental") return this.elementales_(h, ef);
    // D10: la Luz y la Ecovisión, de estado: el botón las enciende o las apaga; sus ranges valen al momento (`efectoActivo`).
    if (ef.tipo === "luz" || ef.tipo === "eco") return this.deEstado(h, ef);
    const r = this.g.lanzar(h.id);
    if (!r.ok) return this.no(h, r.por);
    this.empezar(h.id, h.duracionS);
    this.e.say(this.efectoMundo(h, ef), 5);
    return true;
  }

  /** Lo que hace en el mundo (T31) y lo que dice. T82: `m`, el efecto con sus ranges (sin él, el suyo). */
  private efectoMundo(h: Hechizo, m: EfectoMundo | undefined = h.mundo): string {
    const N = `«${h.nombre}»`;
    if (!m) return `${N}: ${h.efecto}`;
    this.activos.poner(h.id, m);
    if (m.tipo === "revelar") {
      this.miraSeres = 0;
      const vs = revelados(this.e.seres?.() ?? [], this.pies, m.que, m.radioM, m.filtro);
      const [uno, varios] = m.que === "personas" ? ["integrante", "integrantes"] : m.que === "animales" ? ["animal", "animales"] : ["ser", "seres"];
      const cerca = vs[0];
      return cerca
        ? `${N}: ${vs.length} ${vs.length === 1 ? uno : varios} a menos de ${distancia(m.radioM)}, marcados con luz ${m.segundos} s; el más cercano, ${cerca.nombre}, a ${distancia(cerca.d)}`
        : `${N}: no hay ${varios} a menos de ${distancia(m.radioM)}`;
    }
    if (m.tipo === "medir") {
      const alt = this.pies.y + ALTO_M - (this.e.nivelDelMar ?? 0);
      const a = aireA(alt);
      return `${N}: a ${Math.round(alt)} m sobre el mar el aire está a ${coma(a.kPa, 1)} kPa: respiras como con un ${coma(a.oxigenoComoMar, 1)} % de oxígeno al nivel del mar (allí, el 20,95 %). Fuente: ${AIRE_FUENTE}`;
    }
    if (m.tipo === "rumbo") {
      const r = this.e.rumbo?.();
      if (!r) return `${N}: ahora no tienes misión a la que ir`;
      return `${N}: ${r.nombre}, a ${distancia(Math.hypot(r.x - this.pies.x, r.z - this.pies.z))}: sigue las chispas (${m.segundos} s)`;
    }
    if (m.tipo === "cuidar") return `${N}: ${this.cuidar(m.ques ?? [m.que], m.cantidad ?? CUIDADO_SIN_RANGE)}`;
    if (m.tipo === "cuerpo") {
      const que = [m.paso ? `andas ×${coma(m.paso, 1)}` : "", m.nado ? `nadas ×${coma(m.nado, 1)}` : ""].filter(Boolean).join(" y ");
      // Los de nadar, en tierra: que sepa que lo notará en el agua (el aro a sus pies dice que lo lleva).
      return `${N}: ${que} durante ${m.segundos} s${!m.paso ? " (se nota en el agua)" : ""}`;
    }
    if (m.tipo === "manos") return `${N}: te salen ${m.brazos} brazos de luz durante ${m.segundos} s: trepas con todos a la vez (hasta ${coma(m.trepaM, 1)} m, ×${coma(m.trepaX)} de rápido; X «Trepar») y en un duelo bloquean solos mientras juegas`;
    return `${N}: ${h.efecto}`;
  }

  /** Cuida su cuerpo (crew-member) y dice cuánto. T82 (D107): cada necesidad marcada, en `cantidad` (su range). */
  private cuidar(ques: readonly EfectoCuida[], cantidad: number): string {
    const c = this.e.cuerpo;
    if (!c) return "aquí no notas nada";
    return ques
      .map((q) => {
        const r = cuidarCuerpo(c, q, cantidad);
        const cambio = `${pct(r.antes)} → ${pct(r.despues)}`;
        return q === "calma" ? `te calmas (estrés ${cambio})` : q === "compania" ? `te sientes acompañada (soledad ${cambio})` : q === "forma" ? `tu cuerpo se fortalece (forma ${cambio})` : `se te quita el hambre (saciedad ${cambio})`;
      })
      .join("; ");
  }

  /**
   * T82 (D107): las esferas elementales marcadas, a la vez (un poco abiertas en abanico), del tamaño y el alcance de sus
   * ranges; se pagan una vez (un hechizo, un enfriamiento).
   */
  private elementales_(h: Hechizo, ef: Extract<EfectoMundo, { tipo: "elemental" }>): boolean {
    const els = ef.elementos?.length ? ef.elementos : [ef.elemento];
    const r = this.g.lanzar(claveOpcion(h.id, els[0]!));
    if (!r.ok) return this.no(h, r.por);
    const mar = this.e.mar?.();
    const base = this.lanzador();
    this.defensaT = this.reloj;
    els.forEach((el, i) => {
      const l = { ...base, rumbo: base.rumbo + (i - (els.length - 1) / 2) * 0.14 };
      this.elementales.lanzar(l, el, { ...(mar ? { mar } : {}), ajuste: { ...(ef.intensidad ? { intensidad: ef.intensidad } : {}), ...(ef.alcanceM ? { alcanceM: ef.alcanceM } : {}) } });
    });
    this.empezar(h.id, h.duracionS);
    const k = ef.intensidad ?? 1;
    this.e.say(`«${h.nombre}»: ${els.map((x) => ELEMENTALES_NOMBRE[x]).join(", ")} ×${coma(k, 1)} de tamaño, hasta ${Math.round(ef.alcanceM ?? 40)} m`, 3);
    return true;
  }

  /**
   * T31: un elemental desde sus manos hacia donde mira, en cualquier sitio (D38: lo del mar es la costumbre de los
   * maestros al enseñarlos, no una regla); se abre en lo primero que toca y lo que cae se queda encima del suelo.
   */
  private elemental(h: Hechizo): boolean {
    if (h.mundo?.tipo !== "elemental") return false;
    const mar = this.e.mar?.();
    const r = this.elementales.lanzar(this.lanzador(), h.mundo.elemento, { ...(mar ? { mar } : {}), grimorio: this.g });
    if (!r.ok) return this.no(h, r.por);
    this.defensaT = this.reloj;
    this.empezar(h.id, h.duracionS);
    this.e.say(`«${h.nombre}»: ${r.vivo.def.como}${r.vivo.choca ? " contra lo que tiene delante" : ""}`, 3);
    return true;
  }

  /** Dice por qué no se puede lanzar (T56, D54: sin energía, cuánta falta y cómo se recarga). */
  private no(h: Hechizo, por: NoSePuede): false {
    this.e.say(`«${h.nombre}»: ${this.porque(h, por)}`, por === "sin-energia" ? 5 : 2.5);
    return false;
  }

  /** Por qué no, en palabras: el enfriamiento con sus segundos; sin energía, el aviso entero (T56, D54). */
  private porque(h: Hechizo, por: NoSePuede): string {
    if (por === "sin-energia") return avisoSinEnergia({ energia: this.g.energia, coste: h.coste, ritmo: this.g.ritmo });
    return `${NO_SE_PUEDE[por]}${por === "enfriandose" ? ` (${Math.ceil(this.g.falta(h.id))} s)` : ""}`;
  }

  /**
   * T45 (D35), T48 (D40), T54 (D49): volar, un hechizo de estado. Activarlo despega (paga su energía y se enfría);
   * mientras está activo, tocar el suelo o el agua no la posa (la escena: `VueloInput.posar` solo al cancelarlo; T56,
   * D51: sin ZR «Al suelo»). Pulsarlo otra vez lo cancela, gratis: si vuela, baja hasta posarse (nunca se queda en el
   * aire sin energía para bajar).
   */
  /**
   * T105 (D137): «Abismo» y «Luz», de estado: lanzarlo lo activa (paga y se enfría) y otra vez lo cancela (gratis).
   */
  private deEstado(h: Hechizo, ef: EfectoMundo | undefined = this.efectoActivo(h.id)): boolean {
    const r = this.g.alternar(h.id);
    if (!r.ok) return this.no(h, r.por);
    this.empezar(h.id, h.duracionS);
    const texto = r.cancelado
      ? h.mundo?.tipo === "luz" || h.mundo?.tipo === "eco" ? "apagada" : "cancelado"
      : ef?.tipo === "abismo"
        ? "respiras el agua y aguantas la presión y el frío del fondo, hasta que lo canceles"
        : ef?.tipo === "luz"
          ? `de tus ojos, dos conos de luz hacia donde miras (×${coma(ef.intensidad ?? 1, 2).replace(/,?0+$/, "")} la de los focos del submarino), hasta ${Math.round(ef.radioM)} m; sus ranges cambian al momento`
          : ef?.tipo === "eco"
            ? `ves por eco hasta ${distancia(ef.alcanceM)}: cada pulso enciende el suelo, lo construido y los seres al volver; sus ranges cambian al momento${this.e.sinEco ? ` (aquí no se ve: ${this.e.sinEco})` : ""}`
            : h.efecto;
    this.e.say(`«${h.nombre}»: ${texto}`, 4);
    this.refrescar();
    return true;
  }

  /**
   * T105 (D137): deja activos los hechizos de estado `ids` (los que ya lo están, igual). Los que no sabe, se los enseñan
   * (`ensenar`, p. ej. los maestros del 2 en la compuerta). Da los que no pudo activar (falta energía, se enfría).
   */
  activarEstados(ids: readonly string[], ensenar = false): string[] {
    const fallan: string[] = [];
    for (const id of ids) {
      if (this.g.activo(id)) continue;
      if (ensenar && !this.g.conoce(id)) this.g.aprender(id);
      const r = this.g.alternar(id);
      if (!r.ok) fallan.push(id);
      else this.empezar(id, r.hechizo.duracionS);
    }
    this.refrescar();
    return fallan;
  }

  private volar(h: Hechizo): boolean {
    const v = this.e.volar;
    if (!v) {
      this.e.say(`«${h.nombre}»: ${this.e.sinVuelo ?? "aquí no se vuela"}`, 3);
      return false;
    }
    const p = alPulsarVolar({ activo: this.g.activo(h.id), volando: v.accion() === "aterrizar" });
    if (p.hechizo === "cancelar") {
      // (Where the scene cannot set her down, she keeps flying and the spell stays.)
      const no = p.escena && v.hacer(p.escena);
      if (no) {
        this.e.say(`«${h.nombre}»: ${no}`, 4);
        return false;
      }
      this.g.cancelar(h.id);
      this.empezar(h.id, h.duracionS);
      this.e.say(p.escena ? `«${h.nombre}»: cancelado; bajas hasta posarte` : `«${h.nombre}»: cancelado; A vuelve a saltar`, 3);
      this.refrescar();
      return true;
    }
    const por = this.g.porQueNo(h.id);
    if (por) return this.no(h, por);
    if (v.accion() === "despegar") {
      const no = v.hacer("despegar");
      if (no) {
        this.e.say(`«${h.nombre}»: ${no}`, 3);
        return false;
      }
    }
    this.g.alternar(h.id);
    this.empezar(h.id, h.duracionS);
    this.e.say(`«${h.nombre}»: activo hasta que lo canceles (púlsalo otra vez en los hechizos: bajas hasta posarte). A sube, X baja y el joystick te lleva; tocar el suelo o el agua no te posa`, 5);
    this.refrescar();
    return true;
  }

  /**
   * T54 (D49): la talla, un hechizo de estado; T56 (D52): sin elegir (una prueba, una tecla), activa la cancela y
   * apagada crece a la de antes («Gigante»). El mando abre su selector (`pad().opciones("talla")`).
   */
  private tallaHechizo(h: Hechizo): boolean {
    return this.elegirTalla(this.g.activo(h.id) ? TALLA_NATURAL : TALLA_POR_DEFECTO);
  }

  /**
   * T56 (D52): elige una talla (del selector del mando o una prueba): la suya («Humana») cancela el hechizo y vuelve a su
   * tamaño; otra lo lanza (paga y se enfría) y crece o encoge hasta ella, donde cabe. Solo cambia de talla de pie en un
   * sitio abierto (no volando, en el agua ni en un área humana, como al crecer antes); crecida en un sitio así, el
   * hechizo la devuelve sola a su tamaño (`frame`). True si cambió.
   */
  elegirTalla(id: string): boolean {
    const h = TALLA;
    // T82 (D107): una talla fija o un alto libre («1.4», el de su range).
    const t = TALLAS.find((x) => x.id === id);
    const libre = !t && altoDeTalla(id, -1) > 0;
    if (!t && !libre) return false;
    const nombreT = t ? `la talla ${t.nombre.toLowerCase()}` : `${metros(altoDeTalla(id, ALTO_M))} de alto`;
    // T78 (D100): sin figura (las naves: cada sala es su escena) no hay talla que cambiar; antes pagaba y no se veía nada.
    if (!this.conTalla) {
      this.e.say(`«${h.nombre}»: aquí tu talla no cambia (en las naves cada sala es su propia escena)`, 3);
      return false;
    }
    const a = alElegirTalla(this.g.valor(h.id), id);
    if (a === "nada") {
      this.e.say(`«${h.nombre}»: ya tienes ${nombreT}`, 2);
      return false;
    }
    if (a === "cancelar") {
      this.g.cancelar(h.id);
      this.crecerA(1, h.duracionS);
      this.empezar(h.id, h.duracionS);
      this.e.say(`«${h.nombre}»: cancelado; vuelves a tu tamaño`, 3);
      this.refrescar();
      return true;
    }
    if (!this.e.libre()) {
      this.e.say("Ahora no puedes lanzar hechizos", 2);
      return false;
    }
    // Berón (2026-12-11): «ningún hechizo debe tener restricciones» (de momento): cambia de talla en cualquier sitio,
    // volando, en el agua o en un área humana (antes solo de pie en un sitio abierto).
    const k = factorDeTalla(id, ALTO_M);
    const r = this.g.alternar(h.id, id);
    if (!r.ok) return this.no(h, r.por);
    this.crecerA(k, h.duracionS);
    this.empezar(h.id, h.duracionS);
    const alto = metros(altoDeTalla(id, ALTO_M));
    this.e.say(`«${h.nombre}»: ${k > 1 ? "creces" : "encoges"} a ${t ? `la talla ${t.nombre.toLowerCase()} (${alto})` : alto} hasta que la canceles (elige «Humana»)`, 4);
    this.refrescar();
    return true;
  }

  /** T54 (D49): el Cambio de forma abre su selector con las formas posibles (la suya, humana, primero). */
  private abrirFormas(h: Hechizo): boolean {
    if (!this.fig) {
      this.e.say(`«${h.nombre}»: aquí tu forma no cambia (${this.e.tallaSinFigura ? "vas en primera persona: no hay figura que cambiar" : "en las naves cada sala es su propia escena"})`, 3);
      return false;
    }
    const sel = (this.selector ??= new SelectorFormas());
    const activo = this.g.activo(h.id);
    sel.abrir(
      h.nombre,
      activo ? `Ahora: ${nombreDeForma(this.forma)}. «Humana» cancela el hechizo y vuelves a tu forma.` : `Tomas la forma elegida y sigues viéndote tú (${RASGOS_HUMANOS.join(", ")}). Sin límite de tiempo: «Humana» lo cancela.`,
      this.opcionesForma(),
      (id) => muestraDeForma(id),
      (id) => void this.elegirForma(id),
    );
    this.e.say(`«${h.nombre}»: elige una forma (arriba)`, 2.5);
    return true;
  }

  /** T54: elige una forma (del selector o del mando, T55): la humana cancela el hechizo. True si cambió. */
  elegirForma(id: string): boolean {
    const h = CAMBIO_DE_FORMA;
    const a = alElegirForma(HUMANA, this.g.valor(h.id), id);
    if (a === "nada") {
      this.e.say(`«${h.nombre}»: ya tienes la forma ${id === HUMANA ? "humana" : `de ${nombreLargoDeForma(id).toLowerCase()}`}`, 2);
      return false;
    }
    if (!this.fig) return false;
    if (a === "cancelar") {
      this.g.cancelar(h.id);
      this.empezar(h.id, h.duracionS);
      this.e.say(`«${h.nombre}»: cancelado; vuelves a tu forma humana`, 3);
      this.refrescar();
      return true;
    }
    if (!this.e.libre()) {
      this.e.say("Ahora no puedes lanzar hechizos", 2);
      return false;
    }
    const r = this.g.alternar(h.id, id);
    if (!r.ok) return this.no(h, r.por);
    this.empezar(h.id, h.duracionS);
    // T85 (D109): en cualquier forma sigue viéndose humana (humano-en-forma.ts).
    const conserva = ` y conservas ${RASGOS_HUMANOS.join(", ")}`;
    this.e.say(`«${h.nombre}»: tomas la forma de ${nombreLargoDeForma(id).toLowerCase()}${conserva}; hasta que la canceles (elige «Humana»)`, 4);
    this.refrescar();
    return true;
  }

  /** T54: un hechizo de estado cambió: el grimorio abierto se vuelve a poner (sus marcas de activo). */
  private refrescar(): void {
    GamePad.refreshGrimorio();
  }

  /** Ella como lanzadora: sus manos (a la altura de los hombros, delante) y hacia donde mira. */
  lanzador(): Lanzador {
    const m = this.e.mirada?.() ?? { rumbo: 0, inclinacion: 0 };
    const k = this.talla;
    // Delante y algo a su derecha, para que se vea nacer por encima de su hombro.
    const fx = -Math.sin(m.rumbo);
    const fz = -Math.cos(m.rumbo);
    return {
      id: "domenica",
      desde: { x: this.pies.x + (fx * 1.2 - fz * 0.7) * k, y: this.pies.y + ALTO_M * 0.9 * k, z: this.pies.z + (fz * 1.2 + fx * 0.7) * k },
      rumbo: m.rumbo,
      inclinacion: Math.max(-0.5, Math.min(0.6, m.inclinacion)),
    };
  }

  /** T78: crece o encoge hasta `k` en `dur` s, desde la talla que tiene ahora (aunque esté a medio cambiar). */
  private crecerA(k: number, dur: number): void {
    this.objetivo = k;
    this.crece = { t: 0, dur, from: this.talla };
  }

  private empezar(id: string, dur: number): void {
    this.lanzando = { id, t: 0, dur };
  }

  /**
   * Lo que el mando necesita (ui/game-pad.ts `PadGrimorio`) y, para T55, lo de los hechizos de estado
   * (`PadGrimorioEstado`). T54: un hechizo de estado activo sale con ✓ en su nombre (el Cambio de forma, con la forma que
   * tiene: «✓ Abeja»), «ACTIVO» al principio de lo que hace y un disco verde en su icono (ui/spell-icons.ts).
   */
  pad(): PadGrimorioEstado {
    const nombreActivo = (h: Hechizo) => (h.id === CAMBIO_DE_FORMA.id ? nombreDeForma(this.forma) : h.id === TALLA.id ? (TALLAS.find((t) => t.id === this.tallaElegida)?.nombre ?? metros(altoDeTalla(this.tallaElegida, ALTO_M))) : h.nombre);
    return {
      conocidos: () => {
        marcarActivos(this.esActivo);
        return this.g.conocidos.map((h) => (h.pasivo ? { ...h, nombre: `✓ ${h.nombre}`, efecto: `PASIVO: siempre activo, no se lanza ni gasta energía. ${h.efecto}` } : this.g.activo(h.id) ? { ...h, nombre: `✓ ${nombreActivo(h)}`, efecto: `ACTIVO: púlsalo para cancelarlo${h.id === CAMBIO_DE_FORMA.id ? " (elige «Humana»)" : h.id === TALLA.id ? " (elige «Humana»: tu talla)" : ""}. ${h.efecto}` } : h));
      },
      estado: (id) => ({ fraccion: this.g.fraccion(id), falta: this.g.falta(id), listo: this.g.activo(id) || !this.g.porQueNo(id), activo: this.g.activo(id) }),
      energia: () => this.g.energia,
      recarga: () => this.g.lectura(),
      coste: (id) => this.g.def(id)?.coste ?? 0,
      lanzar: (id, opcion) => void this.lanzar(id, opcion),
      deEstado: (id) => !!this.g.def(id)?.estado || !!this.g.def(id)?.pasivo,
      activo: (id) => this.g.activo(id),
      activos: () => this.g.activos.map((h) => h.id),
      // T55: el mando abre su propio selector con ellas (con los colores de cada forma); donde la forma no cambia (las
      // naves), ninguna: lanzarlo lo dice. T56: la Talla, sus tallas; los de opciones, las que conoce (con una sola, se
      // lanza sin selector).
      opciones: (id) => this.opcionesPad(id),
      // T82 (D107): los hechizos con opciones y ranges (Rastrear, Impulso, Cuidar, Nutrir, Elemental, Talla).
      ajustes: (id) => this.padAjustes(id),
      ajustar: (id, t) => this.ajustar(id, t),
      ejecutar: (id) => void this.ejecutar(id),
      // T78 (D99): los grupos de las formas (Insectos, Tierra, Agua, Alturas).
      grupos: (id) => (id === CAMBIO_DE_FORMA.id ? GRUPOS_FORMA : undefined),
      // T78 (D102): la ventana de la formación (el árbol de los hechizos), desde la raíz del grimorio.
      formacion: () => void FormacionWindow.abrir((k) => this.g.conoce(k)),
      elegir: (id, opcion) => {
        if (id === CAMBIO_DE_FORMA.id) this.elegirForma(opcion);
        else if (id === TALLA.id) this.elegirTalla(opcion);
        else this.lanzar(id, opcion);
      },
      abierto: (on) =>
        this.e.say(
          on
            ? this.g.magnate
              ? `Grimorio magnate: los ${this.g.conocidos.length} hechizos que existen, a mano; los filtros los agrupan`
              : this.g.conocidos.length
                ? "Hechizos: tus hechizos, a mano («Mover» vuelve a los joysticks)"
                : "Grimorio vacío: aún no conoces hechizos"
            : "Mover: vuelven los joysticks",
          2.5,
        ),
    };
  }

  /**
   * T56: las opciones de un hechizo en el selector del mando: las formas (T54), las tallas (D52) o las que conoce de un
   * hechizo con opciones (D53; con una sola, ninguna: se lanza directamente). Cada opción con su nota (el alcance, el alto).
   */
  private opcionesPad(id: string): readonly PadOpcion[] | undefined {
    // T78 (D99): las formas van en grupos (data/formas.ts `GRUPOS_FORMA`): un nivel más del menú árbol del mando.
    if (id === CAMBIO_DE_FORMA.id) return this.fig ? this.opcionesForma().map((o) => ({ ...o, colores: muestraDeForma(o.id), aria: `Cambio de forma: ${o.etiqueta}${o.clase === "animal" ? ` (${nombreLargoDeForma(o.id)})` : ""}` })) : undefined;
    if (id === TALLA.id && !this.formaFig) return undefined;
    // T82 (D107): los de ranges no abren este selector (sus botones y sus ranges: `padAjustes`).
    if (this.ajustesDe(id)) return undefined;
    if (id === TALLA.id)
      return opcionesDeTalla(this.g.valor(TALLA.id), ALTO_M).map((t) => ({
        id: t.id,
        nombre: t.nombre,
        icon: spellIcon(`talla:${t.id}`, false),
        actual: t.actual,
        natural: t.natural,
        nota: `${t.nota}${t.natural ? " · la tuya" : t.actual ? " · ahora" : ""}`,
        etiqueta: t.etiqueta,
        aria: `Talla: ${t.etiqueta}`,
      }));
    const h = this.g.def(id);
    if (!h?.opciones || h.base) return undefined;
    const ops = this.g.opcionesConocidas(id);
    if (ops.length < 2) return undefined;
    const ultima = this.ultima.get(id);
    // T78 (D102: «en el botón de rastrear se muestran las opciones pero no las consigo entender por el nombre»): las de
    // Rastrear se llaman por lo que marcan (Personas, Animales, Todos) con su alcance debajo, ordenadas así; su nombre
    // de especie («Eco de orca») sigue en lo que se lee y en la Formación.
    const ver = ops.map((o) => {
      const rv = o.mundo?.tipo === "revelar" ? o.mundo : undefined;
      return {
        o,
        orden: rv ? ["personas", "animales", "seres"].indexOf(rv.que) * 1e6 + rv.radioM : 0,
        nombre: rv ? (QUE_MARCA[rv.que] ?? o.corto) : o.corto,
        nota: rv ? alcanceCorto(rv.radioM) : o.nota,
      };
    });
    return ver
      .sort((a, b) => a.orden - b.orden)
      .map(({ o, nombre, nota }) => ({
        id: o.id,
        nombre,
        icon: spellIcon(claveOpcion(id, o.id), false),
        ...(o.id === ultima ? { actual: true } : {}),
        ...(nota ? { nota } : {}),
        aria: `${h.nombre}: ${o.nombre} (${o.nota ?? ""}): ${o.efecto}`,
      }));
  }

  /**
   * T31: el grimorio en el duelo amistoso: el mismo mando, pero cada hechizo hace lo suyo en el duelo (`Hechizo.duelo`,
   * duelo-amistoso/domain/duelo.ts `hechizo`), con su efecto alrededor de ella; lo paga la energía mágica. `aplicar`
   * lo lleva al duelo.
   */
  padDuelo(aplicar: (ef: EfectoDuelo, h: Hechizo) => void): PadGrimorioEstado {
    const pad = this.pad();
    return {
      ...pad,
      lanzar: (id, opcion) => void this.lanzarEnDuelo(opcion ? claveOpcion(id, opcion) : id, aplicar),
      // T82: en el duelo, el botón de ejecución lo lanza en el duelo (sus ranges no cambian lo que hace allí).
      ejecutar: (id) => void this.lanzarEnDuelo(id, aplicar),
      // T56: en el duelo, elegir una opción (el eco, los bigotes…) la lanza en el duelo.
      elegir: (id, opcion) => (this.g.def(id)?.opciones ? void this.lanzarEnDuelo(claveOpcion(id, opcion), aplicar) : pad.elegir(id, opcion)),
      abierto: (on) => this.e.say(on ? "Grimorio: tus hechizos también juegan (ves venir, escudo, esquivar, calma…)" : "Mover: vuelven tus respuestas", 2),
    };
  }

  /** Lanza un hechizo en el duelo: true si se lanzó. */
  lanzarEnDuelo(id: string, aplicar: (ef: EfectoDuelo, h: Hechizo) => void): boolean {
    const d = this.g.def(id);
    if (!d?.duelo) return false;
    const r = this.g.lanzar(id);
    if (!r.ok) return this.no(d, r.por);
    // T56: sin opción, la que el grimorio lanzó (la primera que conoce).
    const h = r.hechizo;
    if (!h.duelo) return false;
    this.empezar(h.id, h.duracionS);
    // T48: «Seis manos» también se ve en el duelo: sus brazos de luz, delante, parando.
    if (h.mundo?.tipo === "manos") {
      this.activos.poner(h.id, h.mundo);
      this.enDuelo = true;
    }
    aplicar(h.duelo, h);
    this.e.say(`«${h.nombre}»: ${EFECTO_DUELO_TEXTO[h.duelo]}`, 3);
    return true;
  }

  /**
   * D10: solo pasa el tiempo (enfriamientos, energía, lo que dura), sin dibujar nada aquí: mientras está en otra escena
   * (el fondo de la fosa, tras una compuerta), para que pueda apagar y volver a encender la Luz allí.
   */
  pasaElTiempo(dt: number): void {
    this.reloj += dt;
    this.g.magnate = this.e.magnate?.() ?? false;
    this.g.tick(dt, this.e.cuerpo ? ritmoDelCuerpo(this.e.cuerpo.satiety) : 1);
    this.activos.tick(dt);
  }

  /** Cada fotograma: pasa el tiempo, anima su talla, el efecto alrededor de ella (sus pies en `p`), lo que revela y los elementales. */
  frame(dt: number, p: { x: number; y: number; z: number }): void {
    this.reloj += dt;
    if (dt > 0) this.rapidez += (Math.hypot(p.x - this.pies.x, p.z - this.pies.z) / dt - this.rapidez) * Math.min(1, dt * 8);
    this.pies = { x: p.x, y: p.y, z: p.z };
    this.g.magnate = this.e.magnate?.() ?? false;
    this.g.tick(dt, this.e.cuerpo ? ritmoDelCuerpo(this.e.cuerpo.satiety) : 1);
    this.activos.tick(dt);
    // Berón (2026-12-11, sin restricciones): la talla ya no se cancela sola al entrar en un área humana o bajo algo. Si el
    // hechizo se apaga por otro lado (una prueba, `cancelar`), vuelve a su tamaño.
    if (this.objetivo !== 1 && !this.g.activo(TALLA.id)) this.crecerA(1, TALLA.duracionS);
    const c = this.crece;
    if (c) {
      c.t += dt;
      const u = Math.min(1, c.t / c.dur);
      this.talla = c.from + (this.objetivo - c.from) * (u * u * (3 - 2 * u));
      if (u >= 1) this.crece = undefined;
    } else this.talla = this.objetivo;
    this.efectos.empezar();
    const l = this.lanzando;
    if (l) {
      l.t += dt;
      const u = Math.min(1, l.t / l.dur);
      this.efectos.poner(l.id, p, ALTO_M * this.talla, u);
      if (u >= 1) this.lanzando = undefined;
    }
    // T48: lo que dura sobre su cuerpo se ve mientras dura (un aro a sus pies); «Seis manos», sus brazos de luz.
    const alto = ALTO_M * this.talla;
    for (const a of this.activos.lista) {
      if (a.id === this.lanzando?.id) continue;
      const def = this.g.def(a.id);
      if (def?.mundo?.tipo === "cuerpo") this.efectos.aura(a.id, p, alto, this.reloj, a.queda);
    }
    this.efectos.terminar();
    const m = this.activos.manos;
    this.brazos.update(!!m, p, this.e.cuerpoMira?.() ?? this.e.mirada?.().rumbo ?? 0, alto, this.reloj, { queda: m?.queda ?? 0, trepando: this.e.trepando?.() ?? false, parando: this.enDuelo });
    this.frameMarcas(dt, p);
    // D10: la Luz, desde sus ojos hacia donde mira (la cámara); la Ecovisión, los seres de alrededor y (T129) las formas de la escena.
    const luzOn = this.g.activo(LUZ.id);
    const mira = this.e.mirada?.() ?? { rumbo: this.e.cuerpoMira?.() ?? 0, inclinacion: 0 };
    if (luzOn) {
      const ef = this.efectoActivo(LUZ.id);
      const cm = this.e.cuerpoMira?.() ?? mira.rumbo;
      const ojos = { x: p.x - Math.sin(cm) * 0.09 * this.talla, y: p.y + alto * 0.93, z: p.z - Math.cos(cm) * 0.09 * this.talla };
      this.luz.update(true, ojos, mira.rumbo, mira.inclinacion, { ...(ef?.tipo === "luz" ? { intensidad: ef.intensidad ?? 1, alcanceM: ef.radioM } : {}), verOjos: !(this.e.primera?.() ?? false), escala: this.talla });
    } else this.luz.update(false, p, 0, 0);
    const ecoOn = this.g.activo(ECOVISION.id);
    const ecoEf = ecoOn ? this.efectoActivo(ECOVISION.id) : undefined;
    // 2026-12-16 (Berón: «que funcione en todos lugares/plataformas y criaturas»): el suelo de la escena (el suyo, o el de su
    // `mar`), sus formas, los seres sobre su cuerpo y los rebaños instanciados; todo se pide solo en cada pulso.
    const ojos = { x: p.x, y: p.y + alto * 0.93, z: p.z };
    let mar: Mar | undefined | null = null;
    const ecoSuelo = this.e.ecoSuelo ? (x: number, z: number) => this.e.ecoSuelo!(x, z, ojos.y) : (x: number, z: number) => {
      if (mar === null) mar = this.e.mar?.();
      return mar ? alturaEco(mar, x, z, ojos.y) : undefined;
    };
    const conCuerpos = !!this.e.ecoCuerpos;
    this.eco.update(dt, ecoOn, ojos, ecoEf?.tipo === "eco" ? ecoEf : { alcanceM: 150 }, {
      ...(this.e.ecoSuelo || this.e.mar ? { suelo: ecoSuelo } : {}),
      seres: () => [...(this.e.seres?.() ?? []), ...(this.e.ecoSeres?.() ?? [])].flatMap((q): EcoBlanco[] => {
        const b = q && blancoDeSer(q, conCuerpos);
        return b ? [b] : [];
      }),
      ...(this.e.ecoFormas ? { formas: (o: V3, a: number) => this.e.ecoFormas!(o, a) } : {}),
      ...(this.e.ecoCuerpos ? { cuerpos: () => this.e.ecoCuerpos!() } : {}),
    });
    this.elementales.update(dt);
    // T54: su forma (la humana o la de un insecto con sus rasgos) y el gesto de lo que hace.
    const f = this.fig;
    if (f) {
      f.poner(this.forma);
      const en = this.e.cuerpoEn?.() ?? "suelo";
      f.update(dt, ALTO_M * this.talla, { en, vuela: this.e.volando?.() ?? en === "aire", cae: this.e.cae?.() ?? false, rapidezMs: this.rapidez });
    }
  }

  /** Lo que revela y el rumbo (los seres se buscan cuatro veces por segundo; las marcas, cada fotograma). */
  private frameMarcas(dt: number, p: { x: number; y: number; z: number }): void {
    this.marcas.empezar();
    const rv = this.activos.revela;
    if (rv.length && this.e.seres && (this.miraSeres -= dt) <= 0) {
      this.miraSeres = 0.25;
      const todos = this.e.seres();
      const vistos = new Map<Ser, { s: Ser & { d: number }; col: number }>();
      for (const r of rv) for (const s of revelados(todos, p, r.que, r.radioM, r.filtro)) if (!vistos.has(s)) vistos.set(s, { s, col: colorHechizo(r.id) });
      this.visto = [...vistos.values()].sort((a, b) => a.s.d - b.s.d);
    }
    if (!rv.length) this.visto = [];
    // A los de su lado (a menos de 2 m) no: su haz le taparía la vista.
    for (const v of this.visto) if (v.s.d > 2) this.marcas.marcar(v.s, v.col, v.s.d, this.reloj);
    const to = this.activos.rumbo ? this.e.rumbo?.() : undefined;
    if (to) this.marcas.rumboA(p, to, this.reloj);
    this.marcas.terminar();
  }

  /**
   * 2026-12-16 (los ataques realistas, fauna/domain/ataque-humano.ts `seDefiende`): ¿ha plantado cara en los últimos
   * `s` segundos (un elemental lanzado contra lo de delante)? Un depredador suelta a la presa que se defiende.
   */
  defendiendo(s = 3): boolean {
    return this.reloj - this.defensaT <= s;
  }

  /** Aprende un hechizo (el que le enseña un insecto al vincularse); true si es nuevo. */
  aprender(id: string): boolean {
    return this.g.aprender(id);
  }

  /** T31, prueba: los seres que marca ahora. */
  get revelando(): readonly { readonly nombre: string; readonly d: number }[] {
    return this.visto.map((v) => ({ nombre: v.s.nombre, d: v.s.d }));
  }
}

/** T82: la necesidad que llena un hechizo de cuidar, y cuánto si no tiene range (los de una especie: «rastrear:eco»). */
type EfectoCuida = Extract<EfectoMundo, { tipo: "cuidar" }>["que"];
const CUIDADO_SIN_RANGE = 0.2;
const ELEMENTALES_NOMBRE: Readonly<Record<string, string>> = { fuego: "fuego", agua: "agua", aire: "aire", tierra: "tierra" };
const metros = (m: number) => (m < 1 ? `${Math.round(m * 100)} cm` : `${(Math.round(m * 10) / 10).toString().replace(".", ",")} m`);

/** T78: lo que marca cada opción de Rastrear, en una palabra (su botón), y su alcance corto. */
const QUE_MARCA: Readonly<Record<string, string>> = { personas: "Personas", animales: "Animales", seres: "Todos" };
const alcanceCorto = (m: number) => (m < 1000 ? `${m}\u00a0m` : `${String(m / 1000).replace(".", ",")}\u00a0km`);

/** T54: los dos colores de cada forma en el selector: los de su especie (la humana, el pelo y la camiseta de ella). */
function muestraDeForma(id: string): readonly [number, number] {
  if (id === HUMANA) return [lookJugadora().hair, lookJugadora().top];
  // T78: las demás especies, los dos primeros colores distintos de su paleta.
  if (!SPECS.some((q) => q.id === id)) {
    const cs = [...new Set(Object.values(morfologia(id)?.paleta ?? {}))];
    return [cs[0] ?? 0x888888, cs[1] ?? cs[0] ?? 0x444444];
  }
  // Los colores propios de la especie (sin los que insecto.ts rellena con los del tórax): sus élitros o sus alas de escamas
  // si los tiene, su abdomen y sus bandas.
  const p = SPECS.find((q) => q.id === id)?.paleta ?? {};
  return [p.elitros ?? p["alas-escamas"] ?? p.abdomen ?? 0x888888, p.bandas ?? p.torax ?? 0x444444];
}

/**
 * T31, T48: el mundo de una escena andable (aerial-sanctuary/domain/walk.ts) para los elementales. Lo sólido de cada
 * punto (suelo, piso, sólido, terreno), lo más alto de ello que empieza a la altura `y` o por debajo (o el fondo,
 * `aguaY − 30`); el agua, donde nada sólido llega a la altura del mar, el mar a `aguaY`. `fuera(x, z)`: lo que no es
 * mar abierto (el interior de una montaña): allí, el agua de sus volúmenes (el lago de la nave).
 */
export function marDeMundo(mundo: (x: number, z: number) => WalkWorld, aguaY: number, fuera?: (x: number, z: number) => boolean): Mar {
  const dentro = (r: { x0: number; x1: number; z0: number; z1: number }, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  const suelo = (x: number, z: number, y?: number): number => {
    const w = mundo(x, z);
    const alto = y ?? Infinity;
    let h = aguaY - 30;
    for (const f of w.floors) if (dentro(f, x, z) && f.y - 0.3 <= alto) h = Math.max(h, f.y);
    for (const s of w.solids) if (dentro(s, x, z) && s.y0 <= alto) h = Math.max(h, s.y1);
    for (const g of w.grounds ?? []) if (dentro(g, x, z)) h = Math.max(h, g.heightAt(x, z) ?? h);
    return h;
  };
  return {
    suelo,
    agua: (x, z) => {
      if (fuera?.(x, z)) {
        let top: number | undefined;
        for (const v of mundo(x, z).waters) if (dentro(v, x, z)) top = Math.max(top ?? -Infinity, v.yTop);
        return top;
      }
      return suelo(x, z) > aguaY - 0.5 ? undefined : aguaY;
    },
  };
}
