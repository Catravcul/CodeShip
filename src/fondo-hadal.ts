import { CortejoVista } from "./adapters/three/cortejo-vista";
import { insigniaPorId } from "@modules/insignias/data/insignias";
import { settings } from "./ui/settings-store";
import * as THREE from "three";
import type { CompuertaEscenaHost, EscenaCompuerta } from "./compuerta-host";
import type { CompuertaS2 } from "@modules/aerial-sanctuary/data/compuertas";
import { FaunaHadal } from "@modules/aerial-sanctuary/application/fauna-hadal";
import { CHIMENEAS_HADAL, ESPECIES_HADAL, FIJOS_HADAL, FOSA, MODULO_CEBO, VOLCAN_SUBMARINO, sitiosFondo, type SitioFondo, LIMITING_FACTOR, LUZ_HADAL, RECORD_PEZ, escalaHadal, especieHadal, faunaHadalPlan, fijoHadal, largoDibujoHadal, nFijoHadal } from "@modules/aerial-sanctuary/data/fondo-hadal";
import { colocarFijosHadal, colocarXenofioforos, llegadaFondo, type FijoColocado } from "@modules/aerial-sanctuary/application/fondo-rico";
import { TIPOS_TERRENO, alturaFosa, alturaVolcan, sueloFondo, tipoTerreno, type TipoTerreno } from "@modules/aerial-sanctuary/domain/terreno-fosa";
import { FENOMENOS_BARRERA } from "@modules/aerial-sanctuary/data/limites-fondo";
import { radioTopeBarrera } from "@modules/protecciones/domain/barrera-esferica";
import { vaiven } from "@modules/protecciones/application/proteccion-viva";
import { BarreraViva, type PasoBarrera } from "@modules/protecciones/application/barrera-viva";
import { barreraDe } from "@modules/protecciones/data/protecciones";
import { CorrienteVista } from "./adapters/three/fondo-torbellinos";
import { CAPA_TORMENTA, TormentaPantalla } from "./adapters/three/tormenta-pantalla";
import { filtroTormenta } from "@modules/protecciones/domain/tormenta-borde";
import { BarreraVista } from "./adapters/three/fondo-barrera";
import { puntosRedondos } from "./adapters/three/puntos-redondos";
import { CampoChimeneas } from "./adapters/three/fondo-chimeneas";
import { CAPAS_OLAS, OLAS_INTERNAS, alturaCapa } from "@modules/aerial-sanctuary/domain/olas-internas";
import { presionBar } from "@modules/aerial-sanctuary/data/fondo-marino";
import { morfologia } from "@modules/fauna/data/morfologia";
import { pose } from "@modules/fauna/data/morfologia/gestos";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { PoolMorfologico } from "./adapters/three/morfologia-instancias";
import { limitingFactor } from "./adapters/three/limiting-factor";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { figuraJugadora } from "./adapters/three/jugadora";
import { LuzHechizo } from "./adapters/three/luz-hechizo";
import { EcoVision, type EcoBlanco } from "./adapters/three/eco-vision";
import type { EfectoMundo } from "@modules/magia/domain/efectos";
import { ECOVISION, LUZ } from "@modules/magia/data/hechizos";
import { ECO } from "@modules/magia/domain/eco";
import { peligrosDelAgua } from "@modules/magia/domain/abismo";
import { DuelosFauna, FaunaEnLista, deNombre } from "./duelos-fauna";
import { RootMenu } from "./ui/root-menu";
import { TurismoAbierto } from "./turismo-abierto";
import { TURISMO, ocupado } from "@modules/transporte/data/santuarios";
import { GenteEscena } from "./gente-escena";
import { corrosFondo, pisaFondo } from "@modules/aerial-sanctuary/application/gente";
import { HUMANOS } from "@modules/personajes/data/humanos";
import { poderDeHuesos } from "./adapters/three/poderes-guardianes";
import { IchthyotitanVista } from "./adapters/three/s2-ichthyotitan";
import { bajoElVientre, distanciaAlGuardian, rondaIchthyotitan } from "@modules/aerial-sanctuary/data/ichthyotitan";
import { EMBLEMA_FONDO_S2 } from "@modules/aerial-sanctuary/application/personajes";
import { PAREJAS, enLaEstela, poseDeBolas } from "@modules/fauna/application/guardias";
import { MARGEN_APRENDIZ } from "@modules/fauna/domain/guardia";
import { NidoBorron } from "./s2-nido-borron";
import { Seguimiento } from "@modules/tasks/application/seguir";
import { junto as juntoACompuerta } from "@modules/aerial-sanctuary/domain/boton-compuerta";
import { PEZ_BORRON } from "@modules/fauna/data/morfologia/guardianes";
import { ESCULTURA_BORRON } from "@modules/fauna/data/morfologia/esculturas";
import { CuerpoEsculpido } from "./adapters/three/esculpido";
import { caraDeFigura } from "./adapters/three/cara-expresiva";
import { emocionDeRonda } from "@modules/fauna/domain/expresion";
import { JefesEscena } from "./jefes-escena";
import { CUERPO_MAR_EL, CUERPO_MAR_ELLA, Wendigo } from "./adapters/three/wendigo";
import { ICON } from "./ui/icons";
import { WENDIGO } from "@modules/sanctuary-one/data/wendigo";
import { ZANCADA_HEROE_S } from "@modules/sanctuary-one/domain/wendigo";
import { jefesDe } from "@modules/jefes/data/jefes";
import { JEFES_FONDO, luzJuntoAJefe, sitiosJefesFondo, type SitioJefeFondo } from "@modules/aerial-sanctuary/data/jefes-fondo";
import { LETRAS_NADO_FONDO, NadoFondo } from "@modules/aerial-sanctuary/application/nado-fondo";

/**
 * EL FONDO DE LA FOSA DE LAS SANDWICH DEL SUR (D123, D124, T96; data/fondo-hadal.ts; docs/design/santuario2.md «El fondo
 * de la fosa»): la escena a la que lleva la compuerta de arriba de la nave del 2, cargada aparte (src/compuerta-host.ts).
 * Ella va en el DSV Limiting Factor: «Moverse» lo lleva hacia donde mira, «Mirar» lo gira, A sube y X baja. Oscuridad
 * total; se ve con los dos conos de sus focos (el agua dispersa y apaga su luz), el plancton que se enciende al rozarlo,
 * el brillo débil y rojo de las chimeneas y la lava de un volcán al salir. Sin infrarrojo. La fauna hadal vive con el
 * ecosistema compartido (application/fauna-hadal.ts). Junto a la compuerta, el botón naranja la lleva de vuelta a la nave.
 *
 * T105 (D137): o sale **a nado** (`host.aNado`), con «Abismo» (respira el agua, aguanta los ~744 bar y los −0,05 °C) y
 * «Luz» (D10: dos conos desde sus ojos, como los focos del submarino; y «Ecovisión», ver por eco): el mismo mando (el joystick la lleva hacia donde mira, A sube,
 * X baja) y el submarino amarrado junto a la compuerta; en la esquina, sus hechizos y lo que contrarrestan.
 */
const ATRAS = 14;
const ARRIBA = 8;
/** La cámara, un poco a su derecha: el submarino no tapa lo que alumbra. */
const LADO_CAM = 3.5;
/** T105: nadando, la cámara más cerca (detrás y encima) y su velocidad (nuestro: un buen nadador, ~1,5 m/s, ×2 por el hechizo). */
const ATRAS_NADO = 5;
const ARRIBA_NADO = 1.6;
/** T108: yendo a un sitio del Mapa, a nado, su paso (nuestro: como los vuelos de la nave, deprisa). */
const IR_NADO_MS = 9;
const PLANCTON = 420;
const NIEVE = 900;
const CUBO = 36;
const NUEVAS = 2;
/** K10: la fauna que se mueve se dibuja hasta aquí de la cámara (m, más 40 largos): más lejos, la oscuridad y la niebla la tapan. */
const VER_FAUNA_M = 70;
/** K10: el destello de los que dan luz al rozarlos: a qué distancia de ella (m) y cuánto dura (s). */
const ROCE_M = 7;
const DESTELLO_S = 2.5;
/** K10: los animales más cercanos que se dan a la Ecovisión (pinta 80; el resto, para el emblema y el guardián). */
const ECO_CERCA = 72;
const FPS = 8;
const CICLO = 4;
/** Días de juego por segundo (nuestro: un día cada 40 minutos, como la nave). */
const DIA_POR_S = 1 / 2400;
/** J1: cada capa de las olas internas, una rejilla de partículas de 110 m alrededor de ella (nuestro). */
const OLA_LADO = 56;
const OLA_ANCHO = 110;
/**
 * Las láminas que se dibujan: las tres olas internas (J1). O13: fuera la de la gran ola del borde (desde arriba se veía
 * «un cuadrado de burbujas»): el borde es ahora la barrera esférica.
 */
const CAPAS_VISTAS = CAPAS_OLAS;
/** La meseta de fuera de la fosa: celdas de 40 m alineadas con el borde de la malla fina (nuestro). */
const MESETA_PASO = 40;

/** The middle of a final boss, over the ground, m. */
const ALTO_JEFE_M = 1.2;
/** Where the submarine's headlights point, down from level, rad (adapters/three/limiting-factor.ts: 12 down, 30 ahead). */
const PITCH_FOCOS = -Math.atan2(12, 30);
/** The cold light of a final boss's spirits, before and over him or her. */
function luzJefe(p: SitioJefeFondo): THREE.PointLight {
  const { color, intensidad, alcanceM, altoM } = JEFES_FONDO.luz;
  const l = new THREE.PointLight(color, intensidad, alcanceM, 1.4);
  l.position.set(p.x + 3 * Math.sin(p.yaw), sueloFondo(p.x, p.z) + altoM, p.z + 3 * Math.cos(p.yaw));
  return l;
}

const fmt = (n: number): string => Math.round(n).toLocaleString("es-ES");

/** J1: el color de cada tipo de terreno (nuestro: el sedimento pardo grisáceo, la roca basáltica casi negra). */
const COLOR_TERRENO: Record<TipoTerreno, readonly [number, number, number]> = {
  llanura: [0.3, 0.28, 0.24],
  "pared-escalonada": [0.24, 0.22, 0.19],
  pared: [0.2, 0.19, 0.17],
  derrubios: [0.17, 0.16, 0.15],
  deslizamiento: [0.11, 0.1, 0.1],
  afloramiento: [0.09, 0.09, 0.09],
};

/** Where the adult emblem lies (data/fondo-hadal.ts, T108: also a place of the ship's Mapa). */


export function crearEscena(host: CompuertaEscenaHost, c: CompuertaS2): EscenaCompuerta {
  return new FondoHadal(host, c);
}

/** J1 (T132): el relieve, con los tipos de terreno de una fosa (domain/terreno-fosa.ts); aquí, para quien lo importaba. */
export { alturaFosa };

class FondoHadal implements EscenaCompuerta {
  readonly scene = new THREE.Scene();
  private readonly sub: ReturnType<typeof limitingFactor>;
  /** T105: a nado, ella (la figura de la nave) y la luz de su hechizo. */
  private readonly yo = figuraJugadora();
  /**
   * T117 (D154): su sitio en el agua. La figura escribe su pelvis en `yo.root` cada fotograma (adapters/three/interior/
   * figure.ts), así que se mueve este grupo, no la figura: antes no se movía ni subía.
   */
  private readonly nadadora = new THREE.Group();
  /** D3: swimming the crawl now (with hysteresis), not treading water. */
  private nadando = false;
  /** T117: a nado, la física de nado de la nave (application/nado-fondo.ts). */
  private nado?: NadoFondo;
  private readonly luz: LuzHechizo;
  /** D10: lo que se ve con «Ecovisión»: el fondo y los animales, encendidos por sus ecos. */
  private readonly eco: EcoVision;
  private readonly hechizosEl = document.createElement("div");
  private fase = 0;
  private hechizosKey = "";
  private readonly vida = new FaunaHadal(faunaHadalPlan());
  private readonly pool: PoolMorfologico;
  /** K10: el bosque fijo del fondo (esponjas, lirios y plumas de mar, corales), dibujado una vez. */
  private readonly fijos: readonly FijoColocado[] = colocarFijosHadal();
  private readonly poolFijos: PoolMorfologico;
  /** K10: la luz de los que dan luz (bioluminiscencia real o licencia, data/fondo-hadal.ts `brilla`). */
  private readonly destellos: THREE.Points;
  private readonly destello: Float32Array;
  private readonly luminosos: { readonly fijo?: FijoColocado; readonly especie: string; readonly color: THREE.Color; readonly alto: number }[] = [];
  private readonly morf = new Map<string, Morfologia>();
  private readonly ui = document.createElement("div");
  private readonly hud = document.createElement("div");
  private readonly toast = document.createElement("div");
  private readonly hoja = document.createElement("div");
  private readonly plancton: THREE.Points;
  private readonly brillo: Float32Array;
  private readonly nieve: THREE.Points;
  private readonly lava: THREE.MeshBasicMaterial[] = [];
  private readonly lavaLuz: THREE.PointLight;
  /** J1: la columna del volcán (burbujas y ceniza) y las capas de las olas internas. */
  private burbujas?: THREE.Points;
  private ceniza?: THREE.Points;
  private readonly olas: THREE.Points[] = [];
  /** O7: la corriente de sedimento y plancton alrededor de ella en cuanto la barrera la mece. */
  private corriente!: CorrienteVista;
  /** O17: la turbidez de la barrera en la pantalla (el filtro común de las tormentas del borde). */
  private turbia!: TormentaPantalla;
  /** O13: la barrera esférica, dibujada (la pared de agua turbia que no deja ver lo de detrás). */
  private barreraVista!: BarreraVista;
  /** O13: la barrera en vivo (sus textos, en protecciones/data/protecciones.ts «fondo»): la usa también `NadoFondo`. */
  private readonly barrera = new BarreraViva(barreraDe("fondo").barrera, barreraDe("fondo").textos);
  /** O7: lo que la mece ahora la corriente del borde (0–1, suavizado). */
  private mece = 0;
  private avisoGuardian = false;
  private readonly chimLuz: THREE.PointLight[] = [];
  /** O6: el campo de chimeneas (su humo se mueve en `frame`). */
  private campoChimeneas?: CampoChimeneas;
  private yaw = Math.PI;
  private pitch = -0.15;
  private sube = 0;
  private toastS = 0;
  /** O13: los mensajes de la barrera, en la esquina (palabras sin fondo, como el HUD de la esquina: ui/corner-hud.ts). */
  private readonly esquina = document.createElement("div");
  private esquinaS = 0;
  private t = 0;
  private prev = new THREE.Vector3();
  /** T108 (D138): the place of the ship's Mapa she is going to (until she arrives or takes the stick). */
  private hacia?: SitioFondo;
  /** Every human we have (reglas.md §6.6), where they gather on the trench floor. */
  readonly gente = new GenteEscena({ quienes: HUMANOS, corros: corrosFondo(), pisa: pisaFondo, llega: llegadaFondo() });
  /** B4 (D163): the floor's guardian, Ichthyotitan, rounding the basin high over it (s2-ichthyotitan.ts). */
  readonly guardian = new IchthyotitanVista(rondaIchthyotitan());
  private readonly poder = poderDeHuesos("ichthyotitan", this.guardian.root);
  /**
   * B3 (D163): the floor's emblem, the blobfish, grown up at the emblems' scale (×776: 233 m). O1 (Berón 2026-12-16: «el
   * emblema del fondo marino no viaja con el guardián»): it goes in the Ichthyotitan's wake, playing round it, on the same
   * clock (fauna/application/guardias.ts `enLaEstela`, the wake the common test checks).
   */
  private readonly borron = (() => {
    const f = new FiguraMorfologica(PEZ_BORRON, { escala: ESCALA_EMBLEMA });
    f.root.name = "emblema-pez-borron";
    // B8: sculpted as it is in its water (data/morfologia/esculturas.ts): big head, tadpole body, loose pink-grey skin.
    const cuerpo = new CuerpoEsculpido(f, ESCULTURA_BORRON);
    // O14: its face (fauna/domain/expresion.ts), glowing a little as the guardian's does, at play while it plays.
    const cara = caraDeFigura(f, { largoM: PEZ_BORRON.largo.valor * ESCALA_EMBLEMA, escultura: ESCULTURA_BORRON, mallas: [cuerpo.root], linea: 0xffc8d8, brillo: 0xd07890, semilla: 2.1 });
    let caraT = 0;
    const animar = (t: number): void => {
      const p = poseDeBolas(enLaEstela(EMBLEMA_FONDO_S2).cuerpo(t));
      f.root.position.set(p.x, p.y, p.z);
      f.root.rotation.set(-p.cabeceo, p.rumbo, 0, "YXZ");
      f.animar("nadar", t);
      // Revisión O11: the gesture lifts its body (the gallery's «volar»: 1,2 of its length over the ground); in its wake, the body is the point.
      f.root.position.y = p.y - f.altura;
      cuerpo.update();
      cara.update(t, emocionDeRonda(this.guardian.estado.fase), Math.max(0, t - caraT));
      caraT = t;
    };
    return { f, root: f.root, cuerpo, animar };
  })();
  /** The other five insignias, round the guardian's head (modules/insignias/application/cortejos.ts), glowing as it does. */
  private readonly cortejo = new CortejoVista("fondo", 0.5);
  /**
   * H4 (ajuste «Fondo iluminado», de la portada): luz plena para revisar el fondo; sin ella, la oscuridad real.
   * Cielo + sol y la niebla casi quitada (nuestro: no existe en la fosa).
   */
  private readonly pleno = (() => {
    const g = new THREE.Group();
    g.name = "fondo-iluminado";
    g.add(new THREE.HemisphereLight(0xbfdcff, 0x4a4036, 2.2));
    const sol = new THREE.DirectionalLight(0xffffff, 1.6);
    sol.position.set(300, 800, 200);
    g.add(sol);
    g.visible = false;
    return g;
  })();
  /** T128 (B3): the blobfish's womb, its nest on the floor beside the adult (s2-nido-borron.ts). */
  readonly nidoBorron = new NidoBorron(alturaFosa);
  /** J1: whether the toast explaining the giant crab was shown. */
  readonly debug: { readonly fondo: FondoHadal; readonly vida: FaunaHadal; readonly guardian: IchthyotitanVista; readonly nidoBorron: NidoBorron };

  /** Its two final bosses, a man and a woman (jefes-escena.ts), before the hatch (data/jefes-fondo.ts). */
  readonly jefes = new JefesEscena({
    jefes: jefesDe("fondo"),
    sitio: (i) => sitiosJefesFondo()[i]!,
    libre: () => true,
    suelo: sueloFondo,
    say: (t, s) => this.say(t, s),
    // Freed, beasts on the Wendigo's bones, standing in their place.
    bestia: (j) => {
      const b = new Wendigo(j.alto.liberada / WENDIGO.altoM.value, undefined, () => ({ x: 0, z: 0, rumbo: 0 }), { vueloM: 0, zancadaS: ZANCADA_HEROE_S }, j.sexo === "mujer" ? CUERPO_MAR_ELLA : CUERPO_MAR_EL);
      b.quieta = b.enTierra = true;
      return b;
    },
  });
  /** The terminal, its submarines and the tourists, with their own lights on (turismo-abierto.ts). */
  readonly turismo = new TurismoAbierto(TURISMO.fondo, sueloFondo, { tonos: { claro: 0xe6f2f4, madera: 0x5f7f8a, vidrio: 0x6fd0d8, piedra: 0x7c8a90 }, luz: 0x35505a });
  /** What the orange button offers now: the hatch, one of the bosses, or nothing. */
  private boton = "";

  constructor(private readonly host: CompuertaEscenaHost, private readonly c: CompuertaS2) {
    const s = this.scene;
    this.sub = limitingFactor(!host.aNado);
    s.background = new THREE.Color(0x000000);
    s.fog = new THREE.FogExp2(0x000000, 0.011);
    // Lo poco que se ve sin focos: nada; una luz casi nula para que las siluetas no sean agujeros (nuestro).
    s.add(new THREE.HemisphereLight(0x0a1622, 0x000000, 0.05));
    s.add(this.pleno);
    s.add(this.fondo(), this.meseta(), this.rocas(), this.compuerta(), this.chimeneas(), this.xenofioforos(), this.carrona(), this.moduloCebo());
    s.add(this.guardian.root, this.poder.root, this.borron.root, this.nidoBorron.root, this.cortejo.root);
    s.add(this.jefes.root, ...sitiosJefesFondo().map(luzJefe));
    this.barreraVista = new BarreraVista(this.barrera.barrera, barreraDe("fondo").paleta);
    s.add(this.barreraVista.root);
    {
      // O13: the barrier's wall seen from anywhere inside, even from its far side.
      const R = this.guardian.ronda;
      host.camera.far = Math.max(host.camera.far, R.radio + R.largo + 1000, this.barreraVista.alcance);
      host.camera.updateProjectionMatrix();
    }
    const v = this.volcan();
    s.add(v.g);
    this.lavaLuz = v.luz;
    // Sus luces de navegación: lo justo para ver el casco (nuestro).
    const nav = new THREE.PointLight(0xc8e0ff, 6, 9, 1.5);
    nav.position.set(0, 5, 3);
    this.sub.group.add(nav);
    this.sub.group.position.set(FOSA.compuerta.x, 6, FOSA.compuerta.z + 14);
    this.prev.copy(this.sub.group.position);
    s.add(this.sub.group);
    this.luz = new LuzHechizo(s);
    this.eco = new EcoVision(s, host.renderer.getPixelRatio());
    if (host.aNado) {
      // T105: el submarino, amarrado junto a la compuerta (posado en el sedimento); ella sale nadando de la esclusa.
      this.sub.group.position.set(FOSA.compuerta.x + FOSA.compuerta.r + 6, alturaFosa(FOSA.compuerta.x + FOSA.compuerta.r + 6, FOSA.compuerta.z) + 1.2, FOSA.compuerta.z);
      this.nadadora.name = "nadadora";
      this.nadadora.add(this.yo.root);
      this.nado = new NadoFondo(sueloFondo, llegadaFondo().x, alturaFosa(FOSA.compuerta.x, FOSA.compuerta.z) + 4, llegadaFondo().z, this.yaw, host.marchas, this.barrera);
      this.nadadora.position.set(this.nado.body.x, this.nado.body.y, this.nado.body.z);
      this.prev.copy(this.nadadora.position);
      this.pitch = -0.25;
      s.add(this.nadadora);
    }
    let n = 0;
    let alas = 0;
    const plan = faunaHadalPlan();
    for (const e of ESPECIES_HADAL) {
      const m = morfologia(e.id)!;
      this.morf.set(e.id, m);
      n += m.esqueleto.length * (plan.get(e.id) ?? 0);
      // K10: los bloques translúcidos (los velos de Enypniastes), también a la medida del plan.
      alas += m.esqueleto.filter((h) => h.translucido).length * (plan.get(e.id) ?? 0);
    }
    this.pool = new PoolMorfologico("fauna-hadal", n + 8, alas + 16);
    s.add(this.pool.opacos, this.pool.alas);
    // Every human we have (reglas.md §6.6), sorcerers at ease under the water, by the gate, the xenophyophores and the vents.
    s.add(this.gente.root, this.turismo.root);
    // K10: el bosque fijo, quieto: sus bloques se ponen una vez (dos llamadas de dibujo).
    let nf = 0;
    let af = 0;
    for (const f of FIJOS_HADAL) {
      const m = morfologia(f.id)!;
      this.morf.set(f.id, m);
      nf += m.esqueleto.length * nFijoHadal(f);
      af += m.esqueleto.filter((h) => h.translucido).length * nFijoHadal(f);
    }
    this.poolFijos = new PoolMorfologico("fondo-fijos", nf + 8, af + 8);
    this.poolFijos.empezar(undefined, 0);
    for (const q of this.fijos) {
      const m = this.morf.get(q.id)!;
      this.poolFijos.ponerPose(m, `${q.id}|calma|0`, () => pose(m, "calma", 0), q.x, q.y, q.z, q.yaw, largoDibujoHadal(q.id) * q.talla);
    }
    this.poolFijos.terminar();
    s.add(this.poolFijos.opacos, this.poolFijos.alas);
    // K10: la luz de los animales: un punto por cada uno que da luz, tenue, que se enciende al rozarlo.
    for (const q of this.fijos) {
      const f = fijoHadal(q.id)!;
      if (f.brilla !== undefined) this.luminosos.push({ fijo: q, especie: q.id, color: new THREE.Color(f.brilla), alto: largoDibujoHadal(q.id) * q.talla * 0.9 });
    }
    for (const e of ESPECIES_HADAL) if (e.brilla !== undefined) for (let i = 0; i < (plan.get(e.id) ?? 0); i++) this.luminosos.push({ especie: e.id, color: new THREE.Color(e.brilla), alto: largoDibujoHadal(e.id) * 0.4 });
    const nl = this.luminosos.length;
    const gl = new THREE.BufferGeometry();
    gl.setAttribute("position", new THREE.BufferAttribute(new Float32Array(nl * 3), 3));
    gl.setAttribute("color", new THREE.BufferAttribute(new Float32Array(nl * 3), 3));
    this.destello = new Float32Array(nl);
    this.destellos = new THREE.Points(gl, puntosRedondos({ size: 0.7, vertexColors: true, blending: THREE.AdditiveBlending }, 16 * host.renderer.getPixelRatio()));
    this.destellos.frustumCulled = false;
    this.destellos.name = "fondo-bioluminiscencia";
    s.add(this.destellos);
    // El plancton que se enciende al rozarlo (bioluminiscencia: Martini y Haddock 2017).
    const pp = new Float32Array(PLANCTON * 3);
    for (let i = 0; i < PLANCTON; i++) pp.set([(((i * 0.618034) % 1) - 0.5) * CUBO, ((i * 0.7548777) % 1) * CUBO * 0.6, (((i * 0.5698403) % 1) - 0.5) * CUBO], i * 3);
    this.brillo = new Float32Array(PLANCTON * 3);
    const gp = new THREE.BufferGeometry();
    gp.setAttribute("position", new THREE.BufferAttribute(pp, 3));
    gp.setAttribute("color", new THREE.BufferAttribute(this.brillo, 3));
    // T117 (D158: «se ven como cuadrados grandes cuando la cámara está cerca»): puntos redondos, pequeños y que menguan
    // con la distancia, con un tope de píxeles cerca de la cámara (`puntosRedondos`).
    const dpr = host.renderer.getPixelRatio();
    this.plancton = new THREE.Points(gp, puntosRedondos({ size: 0.03, vertexColors: true, blending: THREE.AdditiveBlending, fog: false }, 5 * dpr));
    this.plancton.frustumCulled = false;
    this.plancton.name = "plancton-luminoso";
    s.add(this.plancton);
    // La nieve marina, que cae despacio (se ve solo cerca, en los focos).
    const np = new Float32Array(NIEVE * 3);
    for (let i = 0; i < NIEVE; i++) np.set([(((i * 0.618034) % 1) - 0.5) * 80, ((i * 0.7548777) % 1) * 40, (((i * 0.5698403) % 1) - 0.5) * 80], i * 3);
    const gn = new THREE.BufferGeometry();
    gn.setAttribute("position", new THREE.BufferAttribute(np, 3));
    this.nieve = new THREE.Points(gn, puntosRedondos({ color: 0xb8c4cc, size: 0.02, opacity: 0.8 }, 3 * dpr));
    this.nieve.frustumCulled = false;
    s.add(this.nieve);
    this.capasOlas(dpr);
    // O7: la corriente alrededor de ella (`estela`) en cuanto la mece. O13: sin las columnas de los torbellinos.
    this.corriente = new CorrienteVista(sueloFondo, puntosRedondos({ size: 0.45, vertexColors: true }, 10 * dpr), barreraDe("fondo").paleta);
    s.add(this.corriente.estela);
    this.turbia = new TormentaPantalla(s, barreraDe("fondo").tormenta, "fondo");
    this.montarUi();
    // T119 (D157) + T117 (D154): one pad from the host for every scene behind a gate: the ship's (the spells, Misiones
    // on «+», the Mapa on «−» with this floor's places), Ajustes, the Vista, the zoom, the gears L/R (the ship's: in the
    // submarine too) and what is from here: A goes up and X down. The guide, in the HUD.
    host.mando(this, {
      medio: "agua",
      moves: [
        { letter: LETRAS_NADO_FONDO[0], label: "Subir", hold: true, key: "Space", run: (on: boolean) => void (this.sube = on ? 1 : this.sube === 1 ? 0 : this.sube) },
        { letter: LETRAS_NADO_FONDO[1], label: "Bajar", hold: true, key: "KeyC", run: (on: boolean) => void (this.sube = on ? -1 : this.sube === -1 ? 0 : this.sube) },
      ],
    });
    // Every animal that swims or walks there, challenged to a friendly duel, swimming (reglas.md §6.7).
    if (host.aNado && host.duelo) this.duelos = this.crearDuelos(host.duelo((t, n) => this.say(t, n)));
    host.walker.camera = host.camera;
    this.say(host.aNado ? `${c.cruzar}, a nado: «Abismo» (pasivo) te deja respirar el agua y aguantar la presión y el frío; tu «Luz» sale de tus ojos y «Ecovisión» ve por eco (en los hechizos, con sus ranges). Nadas como en la nave: A sube, X baja, L y R las marchas; el Mapa, en «−».` : `${c.cruzar}: oscuridad total. Te ven tus focos. A sube, X baja; el Mapa, en «−».`, 7);
    // T108 (D138): from the ship's Mapa, on to the place she chose.
    this.hacia = sitiosFondo().find((q) => q.id === host.destino && q.id !== "compuerta");
    if (host.destino?.startsWith("jefe:")) this.ir(host.destino);
    // Revisión O11: by teleport if it was so when she chose it (the world map's «Entrar»: only for that moment).
    if (this.hacia && !this.teletransporte(host.salto)) this.say(`Hacia: ${this.hacia.nombre}. Toca el joystick para nadar por tu cuenta.`, 5);
    this.debug = { fondo: this, vida: this.vida, guardian: this.guardian, nidoBorron: this.nidoBorron };
  }

  // ── El sitio ──
  private fondo(): THREE.Mesh {
    const W = 2 * (FOSA.fondoHalfX + 360);
    const D = 2 * (FOSA.fondoHalfZ + 440);
    const g = new THREE.PlaneGeometry(W, D, 220, 180);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = alturaFosa(x, z);
      pos.setY(i, y);
      // J1 (T132): el color de su tipo de terreno (domain/terreno-fosa.ts): el sedimento claro del eje y de las terrazas,
      // la roca oscura de los escarpes, la cicatriz y los afloramientos, los derrubios entre los dos.
      const n = 0.85 + 0.15 * Math.sin(x * 0.3 + z * 0.23);
      const c = COLOR_TERRENO[tipoTerreno(x, z)];
      col.set([c[0] * n, c[1] * n, c[2] * n], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
    m.name = "fosa-fondo";
    return m;
  }

  /**
   * Berón 2026-12-16 («no me puedo acercar a tocarlo»): el sitio llega hasta la barrera del borde (O13: su esfera), más allá del
   * guardián. Fuera de la malla fina de la fosa, la meseta que hay sobre sus paredes, en celdas de 40 m (alineadas con
   * el borde de la malla fina) hasta pasado el tope; las de dentro de la malla fina no se ponen.
   */
  private meseta(): THREE.Mesh {
    const hx = FOSA.fondoHalfX + 360;
    const hz = FOSA.fondoHalfZ + 440;
    const R = radioTopeBarrera(this.barrera.barrera) + 120;
    const n = Math.ceil((R + 20) / MESETA_PASO);
    const lado = 2 * n + 1;
    const xs: number[] = [];
    for (let i = -n; i <= n; i++) xs.push(20 + MESETA_PASO * i);
    const pos = new Float32Array(lado * lado * 3);
    const col = new Float32Array(lado * lado * 3);
    for (let a = 0; a < lado; a++)
      for (let b = 0; b < lado; b++) {
        const x = xs[a]!;
        const z = xs[b]!;
        const k = a * lado + b;
        pos.set([x, alturaFosa(x, z), z], k * 3);
        const c = COLOR_TERRENO[tipoTerreno(x, z)];
        const ruido = 0.85 + 0.15 * Math.sin(x * 0.3 + z * 0.23);
        col.set([c[0] * ruido, c[1] * ruido, c[2] * ruido], k * 3);
      }
    const idx: number[] = [];
    for (let a = 0; a < lado - 1; a++)
      for (let b = 0; b < lado - 1; b++) {
        const cx = (xs[a]! + xs[a + 1]!) / 2;
        const cz = (xs[b]! + xs[b + 1]!) / 2;
        if ((Math.abs(cx) < hx && Math.abs(cz) < hz) || Math.hypot(cx, cz) > R) continue;
        const k = a * lado + b;
        idx.push(k, k + 1, k + lado, k + 1, k + lado + 1, k + lado);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }));
    m.name = "fosa-meseta";
    return m;
  }

  /** La compuerta en el sedimento: el aro de acero de la esclusa con sus luces, abierta mientras ella está fuera. */
  private compuerta(): THREE.Group {
    const g = new THREE.Group();
    g.name = "fosa-compuerta";
    const R = FOSA.compuerta.r;
    const hormigon = new THREE.Mesh(new THREE.CylinderGeometry(R + 3, R + 4, 1.2, 40), new THREE.MeshStandardMaterial({ color: 0x77736c, roughness: 0.95 }));
    hormigon.position.y = 0.3;
    g.add(hormigon);
    const pozo = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ color: 0x02080c }));
    pozo.rotation.x = -Math.PI / 2;
    pozo.position.y = 0.92;
    g.add(pozo);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(R + 0.3, 0.4, 10, 48), new THREE.MeshStandardMaterial({ color: 0xe0b020, roughness: 0.6 }));
    aro.rotation.x = Math.PI / 2;
    aro.position.y = 1;
    g.add(aro);
    // Las dos hojas, retiradas a los lados (abierta).
    const acero = new THREE.MeshStandardMaterial({ color: 0x5f666e, metalness: 0.5, roughness: 0.5 });
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.5, 32, 1, false, s < 0 ? 0 : Math.PI, Math.PI), acero);
      h.position.set(s * R * 1.9, 1.1, 0);
      g.add(h);
    }
    const lamp = new THREE.MeshBasicMaterial({ color: 0xffd890 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      // T117: cúpulas pequeñas, no cubos (de cerca, a la altura del aro, se veían como cubos grandes sobre la compuerta).
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), lamp);
      l.position.set(Math.cos(a) * (R + 2.2), 1.1, Math.sin(a) * (R + 2.2));
      g.add(l);
    }
    const luz = new THREE.PointLight(0xffd890, 8, 30, 1.6);
    luz.position.y = 4;
    g.add(luz);
    g.position.set(FOSA.compuerta.x, alturaFosa(FOSA.compuerta.x, FOSA.compuerta.z) - 0.3, FOSA.compuerta.z);
    return g;
  }

  /**
   * Las chimeneas (O6): un campo de chimeneas negras a escala real, con su humo negro, sus repisas, su brillo rojo débil
   * en la boca (White et al. 2002) y el halo de tapetes de bacterias (adapters/three/fondo-chimeneas.ts).
   */
  private chimeneas(): THREE.Group {
    const dpr = this.host.renderer.getPixelRatio();
    this.campoChimeneas = new CampoChimeneas(FOSA.chimeneas, sueloFondo, puntosRedondos({ size: 1.6, vertexColors: true, opacity: 0.8 }, 22 * dpr));
    this.chimLuz.push(...this.campoChimeneas.luces);
    return this.campoChimeneas.root;
  }

  /**
   * J1 (T132, D170): el volcán submarino del arco, como West Mata (data/fondo-hadal.ts `VOLCAN_SUBMARINO`): un cono de
   * lava almohadillada (cientos de almohadas de basalto oscuro), una colada al rojo que baja de la boca por la ladera
   * que mira a la fosa, la boca encendida, piedra pómez clara y derrubios en su falda, y la columna de burbujas y de
   * ceniza que sube de la boca (se mueven en `frame`).
   */
  private volcan(): { g: THREE.Group; luz: THREE.PointLight } {
    const g = new THREE.Group();
    g.name = "fosa-volcan";
    const V = FOSA.volcan;
    const VS = VOLCAN_SUBMARINO;
    // O6: from the basin's floor (`base`), at the size of Kemp's cone (250 m × 1 km).
    const y0 = V.base;
    const cima = y0 + V.alto;
    const h01 = (i: number, k: number): number => {
      const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    // The cone: dark basalt, lumpy (a low cone whose surface is the pillows themselves).
    const cg = new THREE.ConeGeometry(V.r, V.alto, 64, 24, true);
    {
      // Berón 2026-12-16 (nothing buried): its surface is the one the fauna and the forest stand on
      // (domain/terreno-fosa.ts `alturaVolcan`, part of `sueloFondo`); the pillows make it lumpy.
      const p = cg.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const k = 0.999;
        const x = p.getX(i) * k;
        const z = p.getZ(i) * k;
        const y = alturaVolcan(V.x + x, V.z + z);
        p.setXYZ(i, x, (Number.isFinite(y) ? y : y0) - (y0 + V.alto / 2), z);
      }
      cg.computeVertexNormals();
    }
    const basalto = new THREE.MeshStandardMaterial({ color: 0x1d1b1a, emissive: 0x2a0700, roughness: 1, flatShading: true, fog: false });
    const cono = new THREE.Mesh(cg, basalto);
    cono.position.set(V.x, y0 + V.alto / 2, V.z);
    cono.name = "volcan-cono";
    g.add(cono);
    // The pillow lava: squashed rounded pillows all over the cone, in tubes down the slope (Resing et al. 2011).
    const almohada = new THREE.SphereGeometry(1, 9, 6);
    const pm = new THREE.InstancedMesh(almohada, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, emissive: 0x240500 }), VS.nAlmohadas);
    pm.name = "volcan-almohadillas";
    const M = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const col = new THREE.Color();
    for (let i = 0; i < VS.nAlmohadas; i++) {
      const u = 0.05 + 0.93 * h01(i, 1);
      const a = 2 * Math.PI * h01(i, 2);
      const rho = V.r * u + 1.2;
      const y = cima - u * V.alto + 0.6;
      const L = 6 + 7 * h01(i, 3);
      // Each pillow lies down the slope (longer than wide), its skin glassy and cracked.
      e.set(0.4 * (h01(i, 5) - 0.5), -a, Math.atan2(V.alto, V.r));
      q.setFromEuler(e);
      // O6: squashed and half sunk in the slope (pillows lie down, they don't stand).
      M.compose(new THREE.Vector3(V.x + Math.cos(a) * rho, y - 0.9 - L * 0.1, V.z + Math.sin(a) * rho), q, new THREE.Vector3(L, L * 0.42, L * 0.7));
      pm.setMatrixAt(i, M);
      pm.setColorAt(i, col.setHSL(0.06, 0.1, 0.05 + 0.04 * h01(i, 4)));
    }
    g.add(pm);
    // The flow: glowing pillows from the vent down the slope that faces the hatch (O6), cooling to red as they go.
    for (let i = 0; i < 90; i++) {
      const u = i / 90;
      const a = 1.1 + Math.sin(i * 2.3) * 0.12;
      const y = cima - 1 - u * V.alto * 0.75;
      const rho = (V.r * (cima - y)) / V.alto + 1;
      // Sin niebla: su luz se ve de lejos en el agua negra (la del agua la apaga despacio; nuestro, para encontrarlo).
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(0.02 + 0.05 * ((i * 0.37) % 1), 1, 0.45 - 0.25 * u), fog: false });
      this.lava.push(mat);
      const p = new THREE.Mesh(new THREE.SphereGeometry(7 - u * 3.5, 10, 8), mat);
      p.scale.y = 0.55;
      p.position.set(V.x + Math.sin(a) * rho, y, V.z + Math.cos(a) * rho);
      g.add(p);
    }
    // The vent, glowing in its crater.
    const boca = new THREE.Mesh(new THREE.CircleGeometry(12, 24), new THREE.MeshBasicMaterial({ color: 0xff6a18, fog: false }));
    boca.rotation.x = -Math.PI / 2;
    boca.position.set(V.x, cima - 0.5, V.z);
    boca.name = "volcan-boca";
    // (Not in `this.lava`, whose pulse fades the later ones: the vent keeps its bright orange.)
    g.add(boca);
    // Pumice (pale, light, angular) and debris on its skirt (Carey et al. 2018).
    const pom = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), VS.nPomez);
    pom.name = "volcan-pomez";
    for (let i = 0; i < VS.nPomez; i++) {
      const a = 2 * Math.PI * h01(i, 7);
      const rho = V.r * (0.85 + 0.45 * h01(i, 8));
      const x = V.x + Math.cos(a) * rho;
      const z = V.z + Math.sin(a) * rho;
      const sz = 0.8 + 3.5 * h01(i, 9) ** 2;
      e.set(h01(i, 10) * 3, h01(i, 11) * 3, 0);
      M.compose(new THREE.Vector3(x, sueloFondo(x, z) + sz * 0.3, z), q.setFromEuler(e), new THREE.Vector3(sz, sz * 0.7, sz));
      pom.setMatrixAt(i, M);
      pom.setColorAt(i, h01(i, 12) < 0.6 ? col.setHSL(0.1, 0.08, 0.55 + 0.15 * h01(i, 13)) : col.setHSL(0.05, 0.05, 0.12));
    }
    g.add(pom);
    // The column over the vent: gas bubbles rising fast and ash rising slowly and spreading (moved in `frame`).
    const dpr = this.host.renderer.getPixelRatio();
    const burbujas = new Float32Array(VS.nBurbujas * 3);
    const bCol = new Float32Array(VS.nBurbujas * 3);
    for (let i = 0; i < VS.nBurbujas; i++) burbujas.set([V.x, cima + VS.columnaM * h01(i, 14), V.z], i * 3);
    const gb = new THREE.BufferGeometry();
    gb.setAttribute("position", new THREE.BufferAttribute(burbujas, 3));
    gb.setAttribute("color", new THREE.BufferAttribute(bCol, 3));
    this.burbujas = new THREE.Points(gb, puntosRedondos({ size: 0.9, vertexColors: true, blending: THREE.AdditiveBlending, fog: false }, 6 * dpr));
    this.burbujas.name = "volcan-burbujas";
    this.burbujas.frustumCulled = false;
    g.add(this.burbujas);
    const ceniza = new Float32Array(VS.nCeniza * 3);
    const cCol = new Float32Array(VS.nCeniza * 3);
    for (let i = 0; i < VS.nCeniza; i++) ceniza.set([V.x, cima + VS.columnaM * h01(i, 15), V.z], i * 3);
    const gc = new THREE.BufferGeometry();
    gc.setAttribute("position", new THREE.BufferAttribute(ceniza, 3));
    gc.setAttribute("color", new THREE.BufferAttribute(cCol, 3));
    this.ceniza = new THREE.Points(gc, puntosRedondos({ size: 4, vertexColors: true, opacity: 0.85, fog: false }, 14 * dpr));
    this.ceniza.name = "volcan-ceniza";
    this.ceniza.frustumCulled = false;
    g.add(this.ceniza);
    this.columna(0);
    const luz = new THREE.PointLight(0xff3008, 3000, 600, 1.2);
    luz.position.set(V.x, cima + 6, V.z);
    g.add(luz);
    return { g, luz };
  }

  /**
   * J1: la columna del volcán en el segundo t: las burbujas suben deprisa (~2 m/s, oscilando) y se abren poco; la ceniza
   * sube despacio y se abre en penacho, arrastrada por la corriente. Su color, el brillo de la lava desde abajo, que se
   * apaga al subir (nuestro: en la oscuridad solo se ven donde las alumbra la boca).
   */
  private columna(t: number): void {
    const V = FOSA.volcan;
    const VS = VOLCAN_SUBMARINO;
    const cima = V.base + V.alto;
    const H = VS.columnaM;
    for (const [pts, n, vel, abre, brillo] of [
      [this.burbujas, VS.nBurbujas, 2.2, 0.12, [1, 0.62, 0.35]],
      [this.ceniza, VS.nCeniza, 0.7, 0.45, [0.42, 0.2, 0.12]],
    ] as const) {
      if (!pts) continue;
      const p = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
      const c = pts.geometry.getAttribute("color") as THREE.BufferAttribute;
      for (let i = 0; i < n; i++) {
        const f = (i * 0.618034) % 1;
        const h = (f * H + vel * t * (0.8 + 0.4 * ((i * 0.37) % 1))) % H;
        const r = 5 + abre * h * (0.4 + 0.6 * ((i * 0.7548) % 1));
        const a = i * 2.399963 + 0.3 * Math.sin(t * 1.3 + i);
        p.setXYZ(i, V.x + Math.cos(a) * r + 0.18 * h * abre, cima + h, V.z + Math.sin(a) * r);
        const k = Math.exp(-h / (H * 0.35));
        c.setXYZ(i, brillo[0] * k + 0.02, brillo[1] * k + 0.02, brillo[2] * k + 0.02);
      }
      p.needsUpdate = true;
      c.needsUpdate = true;
    }
  }

  /** Los xenofióforos: protistas gigantes, bultos frágiles sobre el sedimento. */
  private xenofioforos(): THREE.InstancedMesh {
    // J1 (D170: visibles) and Berón 2026-12-16: around the hatch, at the double size of the flora or more, each a lumpy
    // dome with its base on the ground (application/fondo-rico.ts `colocarXenofioforos`).
    const xs = colocarXenofioforos();
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb8a88c, roughness: 1, flatShading: true }), xs.length);
    const M = new THREE.Matrix4();
    xs.forEach((q, i) => {
      M.compose(new THREE.Vector3(q.x, q.y, q.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, q.yaw, 0)), new THREE.Vector3(q.tam, q.tam * 1.1, q.tam * 0.85));
      m.setMatrixAt(i, M);
    });
    m.name = "xenofioforos";
    return m;
  }

  /** La carroña que cayó: un pez muerto en el sedimento, donde acuden los anfípodos. */
  /**
   * J1 (T132): los bloques de roca de la lengua de derrubios y de los afloramientos (domain/terreno-fosa.ts): basalto
   * oscuro y anguloso, medio hundido en el sedimento.
   */
  private rocas(): THREE.InstancedMesh {
    const puntos: { x: number; z: number; s: number }[] = [];
    for (let i = 0; puntos.length < 220 && i < 20000; i++) {
      const x = -560 + 1120 * ((i * 0.618034) % 1);
      const z = -420 + 840 * ((i * 0.7548777) % 1);
      const t = tipoTerreno(x, z);
      if (t === "derrubios" || t === "afloramiento" || t === "deslizamiento") if (!ocupado(TURISMO.fondo, x, z, 8)) puntos.push({ x, z, s: (t === "derrubios" ? 1.5 : 3) + 4 * ((i * 0.5698403) % 1) });
    }
    const m = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x1a1918, roughness: 0.95, flatShading: true }), puntos.length);
    const M = new THREE.Matrix4();
    puntos.forEach((p, i) => {
      M.compose(new THREE.Vector3(p.x, alturaFosa(p.x, p.z) + p.s * 0.2, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 1.7, i * 0.3)), new THREE.Vector3(p.s * 1.3, p.s * 0.7, p.s));
      m.setMatrixAt(i, M);
    });
    m.name = "fosa-rocas";
    return m;
  }

  /**
   * J1 (D170: la fauna visible): el módulo de cebo de Five Deeps (data/fondo-hadal.ts `MODULO_CEBO`): un trípode con
   * su flotador amarillo arriba, la cámara y sus focos mirando abajo, y la caja de cebo en el sedimento; su luz alumbra
   * la carroña y los carroñeros que acuden.
   */
  private moduloCebo(): THREE.Group {
    const g = new THREE.Group();
    g.name = "fosa-modulo-cebo";
    const C = MODULO_CEBO;
    const acero = new THREE.MeshStandardMaterial({ color: 0x9aa3ab, metalness: 0.6, roughness: 0.4 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, C.alto * 1.08, 6), acero);
      pata.position.set(Math.cos(a) * 0.55, C.alto / 2, Math.sin(a) * 0.55);
      pata.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
      g.add(pata);
    }
    const flotador = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10), new THREE.MeshStandardMaterial({ color: 0xf0c020, roughness: 0.5 }));
    flotador.position.y = C.alto + 0.3;
    g.add(flotador);
    const camara = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0x30343a, metalness: 0.5, roughness: 0.4 }));
    camara.position.y = C.alto - 0.2;
    g.add(camara);
    const led = new THREE.MeshBasicMaterial({ color: 0xeef4ff });
    for (const sx of [-0.22, 0.22]) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), led);
      l.position.set(sx, C.alto - 0.45, 0);
      g.add(l);
    }
    const caja = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.4), new THREE.MeshStandardMaterial({ color: 0x3a6a8a, roughness: 0.7, wireframe: true }));
    caja.position.y = 0.13;
    g.add(caja);
    const luz = new THREE.PointLight(0xe8f0ff, 40, C.luzM, 1.1);
    luz.position.y = C.alto - 0.5;
    g.add(luz);
    g.position.set(C.x, alturaFosa(C.x, C.z), C.z);
    return g;
  }

  /**
   * J1 (D170): las olas internas (domain/olas-internas.ts): una lámina de partículas por cada límite entre aguas de
   * distinta densidad, alrededor de ella, que sube y baja con la ola (se mueve en `frame`).
   */
  private capasOlas(dpr: number): void {
    for (const c of CAPAS_VISTAS) {
      const lado = OLA_LADO;
      const ancho = OLA_ANCHO;
      const n = lado * lado;
      const paso = ancho / lado;
      const pos = new Float32Array(n * 3);
      const j = (i: number, k: number): number => {
        const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
        return v - Math.floor(v);
      };
      for (let i = 0; i < n; i++) pos.set([((i % lado) + j(i, 1)) * paso - ancho / 2, c.alturaM, (Math.floor(i / lado) + j(i, 2)) * paso - ancho / 2], i * 3);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      // The giant wave of the edge, denser-looking and bluer (Berón 2026-12-16: a natural limit you can see).
      const p = new THREE.Points(g, puntosRedondos({ color: 0xd4dee2, size: 0.3, opacity: 0.85 }, 5 * dpr));
      p.frustumCulled = false;
      p.name = `ola-interna-${c.id}`;
      this.olas.push(p);
      this.scene.add(p);
    }
  }

  /** La carroña que cayó: un pez muerto (J1: con su cola), gris y pálido, de lado en el sedimento. */
  private carrona(): THREE.Group {
    const gr = new THREE.Group();
    const piel = new THREE.MeshStandardMaterial({ color: 0x8c8682, roughness: 0.8 });
    const g = new THREE.CapsuleGeometry(0.5, 2.6, 4, 10);
    g.rotateZ(Math.PI / 2);
    const m = new THREE.Mesh(g, piel);
    m.scale.set(1, 0.7, 0.45);
    gr.add(m);
    const cola = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 3), piel);
    cola.rotation.set(0, 0, Math.PI / 2);
    cola.scale.set(1, 1, 0.2);
    cola.position.x = -2.1;
    gr.add(cola);
    gr.position.set(FOSA.carrona.x, alturaFosa(FOSA.carrona.x, FOSA.carrona.z) + 0.3, FOSA.carrona.z);
    gr.rotation.y = 0.6;
    gr.name = "fosa-carrona";
    return gr;
  }


  // ── La interfaz ──
  private montarUi(): void {
    const u = this.ui;
    u.className = "fondo-hadal-ui";
    u.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:5;font:13px system-ui,sans-serif;color:#cfe6f0";
    this.hud.style.cssText = "position:absolute;left:10px;top:calc(env(safe-area-inset-top) + 8px);text-shadow:0 1px 2px #000;line-height:1.35";
    this.toast.style.cssText = "position:absolute;left:50%;top:22%;transform:translateX(-50%);max-width:80%;text-align:center;background:rgba(0,10,16,.7);padding:8px 12px;border-radius:10px;opacity:0;transition:opacity .4s";
    this.hoja.style.cssText = "position:absolute;left:8px;right:8px;top:12%;bottom:30%;overflow:auto;background:rgba(2,10,16,.92);border:1px solid #2a4654;border-radius:12px;padding:12px;pointer-events:auto;display:none;font-size:12.5px";
    // T105: a nado, en la esquina, sus hechizos y lo que contrarrestan (bajo el HUD).
    this.hechizosEl.className = "fondo-hadal-hechizos";
    this.hechizosEl.style.cssText = "position:absolute;left:10px;top:calc(env(safe-area-inset-top) + 66px);display:flex;flex-direction:column;gap:4px;font-size:12px";
    // A5 (Berón 2026-12-14): no button of its own; its guide is on top of the ship's Mapa («−»).
    this.esquina.className = "fondo-hadal-esquina";
    this.esquina.style.cssText = "position:absolute;left:10px;top:calc(env(safe-area-inset-top) + 124px);max-width:62%;font-size:12px;line-height:1.3;text-shadow:0 1px 2px #000,0 0 6px #000;opacity:0;transition:opacity .4s";
    u.append(this.hud, this.hechizosEl, this.esquina, this.toast, this.hoja);
    this.host.root.appendChild(u);
  }

  /** O13: un mensaje de la barrera en la esquina (sin tarjeta), `s` segundos. */
  private decirEnLaEsquina(t: string, s = 6): void {
    this.esquina.textContent = t;
    this.esquina.style.opacity = "1";
    this.esquinaS = s;
  }

  private say(t: string, s = 4): void {
    this.toast.textContent = t;
    this.toast.style.opacity = "1";
    this.toastS = s;
  }

  /** A5/A6: the trench floor's guide, on top of the ship's Mapa. */
  guia(): { titulo: string; html: string } {
    const L = LUZ_HADAL;
    const fauna = ESPECIES_HADAL.map((e) => `<li><b>${e.nombre.replace(/^una? /, "")}</b> (${e.nivel}): ${e.dieta}. <i>${e.luz}</i></li>`).join("");
    return { titulo: "el fondo de la fosa de las Sandwich del Sur", html: `<p>Factorian Deep, ${fmt(FOSA.profundidad.value)} m, ~${fmt(FOSA.presionBar)} bar, ${FOSA.aguaC.toLocaleString("es-ES")} °C; real.<br>
<small>${FOSA.profundidad.source}</small>
<p><b>La luz.</b> Sin sol: por debajo de ~${fmt(L.sinSol.value)} m no llega. Los focos del Limiting Factor (diez LED de 20 000 lm) hacen conos que el agua dispersa y apaga. El plancton se enciende al rozarlo; las chimeneas brillan rojo, débil; la lava del volcán, al rojo vivo al salir. Sin infrarrojo: el agua lo absorbe.</p>
<p><b>Ver a nado.</b> «Luz» sale de tus ojos: dos conos hacia donde miras, como los focos del submarino (×1, 60 m; ficción); sus ranges, la intensidad y el alcance. «Ecovisión» ve por eco, como el cachalote (su clic, ~${fmt(ECO.cachalote.value)} dB, el sonido más fuerte de un animal) y el delfín (ve una esfera de 7,6 cm a ~${fmt(ECO.delfin.value)} m): el sonido va a ~${fmt(ECO.sonidoAgua.value)} m/s en el agua y vuelve antes de lo cercano; cada pulso enciende el fondo (sus curvas de nivel, cada 10 m) y los animales (ámbar) al volver su eco (real la ecolocalización; ficción el hechizo; nuestro lo que se ve y su lentitud). El calor no sirve: el agua absorbe el infrarrojo en centímetros.</p>
<p><b>La cadena.</b> Todo viene de arriba: la nieve marina y la carroña. Delante de la compuerta, el módulo de cebo de la expedición (como los de Five Deeps, que filmaron esta fauna) alumbra la carroña y los carroñeros que acuden; las holoturias pastan el sedimento alrededor de la compuerta.</p><ul>${fauna}</ul>
<p><b>Sin plantas.</b> Sin luz no hay fotosíntesis: la «flora» del fondo son los tapetes de bacterias de las chimeneas, los xenofióforos (protistas gigantes) sobre el sedimento y el bosque de animales fijos: ${FIJOS_HADAL.map((f) => f.nombre.replace(/^una? /, "")).join(", ")}.</p>
<p><b>Un fondo cuidado.</b> Los residentes del santuario lo cuidan: tiene el triple de fauna que la regla de animales por persona y más especies que una fosa salvaje (las que no se han visto en esta fosa son de su profundidad o del océano Austral: licencia). Los puntos de luz azul verdosa son los animales que dan luz: se encienden al rozarlos.</p>
<p><b>El terreno</b> (real; la forma, nuestra):</p><ul>${TIPOS_TERRENO.map((t) => `<li><b>${t.nombre}</b>: ${t.que}.</li>`).join("")}</ul>
<p><b>Las chimeneas</b>, a escala real: un campo como el E2 de la dorsal de Escocia del Este (chimeneas de 2 a ${CHIMENEAS_HADAL.alturaE2.value} m, humo negro a ~350 °C; real) alrededor de una torre de ${CHIMENEAS_HADAL.torre.value} m como Godzilla (la mayor vista, en el Pacífico: licencia). El humo negro son sulfuros que precipitan al tocar el agua fría; a su pie, derrubios de sulfuro y un halo de tapetes de bacterias. Gusanos tubícolas no hay: en estas fuentes no se han visto (mandan el cangrejo yeti Kiwa, lapas y percebes).</p>
<p><b>El volcán</b>, del tamaño del cono de la caldera Kemp de este mismo arco (~${fmt(VOLCAN_SUBMARINO.tamano.value.altoM)} m de alto y ~${fmt(VOLCAN_SUBMARINO.tamano.value.anchoM)} m de ancho; real), en erupción como West Mata (2009), el primero que se vio en erupción en el fondo (licencia aquí): un cono de lava almohadillada, una colada al rojo, piedra pómez y derrubios en su falda, y sobre la boca una columna de burbujas de gas y de ceniza.</p>
<p><b>Las olas internas.</b> Donde un agua más densa queda bajo otra (aquí, el agua antártica de fondo), su límite ondula: olas lentas de decenas de metros. Se ven en las láminas de partículas (${CAPAS_OLAS.map((c) => `${c.nombre.toLowerCase()}, a ~${fmt(c.alturaM)} m`).join("; ")}) que suben y bajan; de verdad tardan una o dos horas, aquí ${OLAS_INTERNAS.rapidez} veces más deprisa.</p>
<p><b>Hasta dónde se nada: la protección del santuario.</b> Como la nave, el fondo está dentro de una esfera: una barrera de agua turbia, artificial (la protección del santuario 2), hecha de masas de agua que chocan y se funden y cambian hacia dónde empujan. Va en escalada: primero te arrastra débilmente, hacia un lado u otro; luego te expulsa hacia dentro, cada vez más (a tu marcha te paras donde te iguala: se lucha, pero no se gana); y si llegas a su capa de fuera te lanza de vuelta a toda velocidad. No deja ver lo que hay al otro lado, y los animales nunca entran en ella. Todo el guardián ronda dentro, en agua tranquila: el Mapa te lleva bajo su vientre. Lo que imita es real (${FENOMENOS_BARRERA.remolinos.value}; ${FENOMENOS_BARRERA.maelstrom.value}; ${FENOMENOS_BARRERA.turbidez.value}); la esfera y su fuerza, ficción.</p>
<p>Xenofióforos sobre el sedimento: protistas gigantes, no animales, dibujados al doble como toda la flora y la fauna de fuera. El pez más hondo visto: ${fmt(RECORD_PEZ.value)} m (otra fosa).</p>
<p><small>${TIPOS_TERRENO[0]!.source}<br>${CHIMENEAS_HADAL.alturaE2.source}<br>${CHIMENEAS_HADAL.torre.source}<br>${CHIMENEAS_HADAL.gusanosTubicolas.source}<br>${VOLCAN_SUBMARINO.tamano.source}<br>${VOLCAN_SUBMARINO.almohadillas.source}<br>${VOLCAN_SUBMARINO.pomez.source}<br>${OLAS_INTERNAS.source}<br>${MODULO_CEBO.source}<br>${L.chimeneas.source}<br>${L.lava.source}<br>${L.bioluminiscencia.source}<br>${L.infrarrojo.source}<br>${ECO.cachalote.source}<br>${ECO.delfin.source}<br>${ECO.sonidoAgua.source}<br>${FENOMENOS_BARRERA.remolinos.source}<br>${FENOMENOS_BARRERA.maelstrom.source}<br>${FENOMENOS_BARRERA.turbidez.source}<br>${FOSA.source}</small></p>` };
  }


  // ── Cada fotograma ──
  /** How much is left of a light from `ojo`, ahead of her and at `pitch`, for the final bosses in its beam (data/jefes-fondo.ts). */
  private anteJefes(ojo: { readonly x: number; readonly y: number; readonly z: number }, pitch: number): number {
    const cp = Math.cos(pitch);
    return Math.min(
      ...this.jefes.todos.map(({ p, y }) => {
        const [x, h, z] = [p.x - ojo.x, y + ALTO_JEFE_M - ojo.y, p.z - ojo.z];
        const d = Math.hypot(x, h, z) || 1;
        const cos = (-Math.sin(this.yaw) * cp * x + Math.sin(pitch) * h - Math.cos(this.yaw) * cp * z) / d;
        return luzJuntoAJefe(d, Math.acos(Math.max(-1, Math.min(1, cos))));
      }),
    );
  }

  /** H4: con «Fondo iluminado» la fosa se ve entera (luz plena, niebla 20 veces más clara, fondo azul oscuro). */
  private iluminar(on: boolean): void {
    if (this.pleno.visible === on) return;
    this.pleno.visible = on;
    const fog = this.scene.fog as THREE.FogExp2;
    fog.density = on ? 0.0006 : 0.011;
    fog.color.setHex(on ? 0x0b2236 : 0x000000);
    (this.scene.background as THREE.Color).setHex(on ? 0x0b2236 : 0x000000);
  }

  private duelos?: DuelosFauna;
  private retoAhora: ReturnType<DuelosFauna["aqui"]>;
  private readonly retables = new FaunaEnLista(
    () =>
      this.vida.nadadores().map((q) => ({ id: q.id, especie: q.especie, ...deNombre(especieHadal(q.especie)!.nombre), medio: "agua" as const, grupo: q.especie, cria: q.talla < 0.6, largo: largoDibujoHadal(q.especie) * q.talla, x: q.x, y: q.y + sueloFondo(q.x, q.z), z: q.z })),
    () => ESPECIES_HADAL.map((e) => e.id),
  );
  private crearDuelos(deps: ConstructorParameters<typeof DuelosFauna>[3]): DuelosFauna {
    const luz = new THREE.PointLight(0xdfeaff, 0, 30, 1);
    this.scene.add(luz);
    const d = new DuelosFauna(
      this.host.root,
      { fauna: this.retables },
      {
        scene: this.scene,
        rig: this.nadadora,
        avatar: this.yo,
        ella: () => ({ x: this.nadadora.position.x, y: this.nadadora.position.y, z: this.nadadora.position.z, nada: true, bucea: true, volando: false }),
        suelo: (x, z) => sueloFondo(x, z),
        agua: (x, z) => sueloFondo(x, z) + 1000,
        pon: () => {},
        toma: (en, hacia = 0) => {
          this.hacia = undefined;
          this.sube = 0;
          this.yo.root.visible = true;
          // (In the dark of the bottom, a light over the two of them: license, as the spells'.)
          luz.intensity = en ? 12 : 0;
          const p = this.nadadora.position;
          luz.position.set(p.x + Math.sin(hacia), p.y + 2.5, p.z + Math.cos(hacia));
          if (en) this.yaw = hacia + Math.PI;
        },
      },
      deps,
    );
    if (import.meta.env.DEV || new URLSearchParams(location.search).has("prueba")) (window as unknown as { codeshipDuelos: unknown }).codeshipDuelos = d;
    return d;
  }

  frame(dt: number): void {
    const enDuelo = !!this.duelos?.active;
    this.iluminar(settings.value.fondoIluminado);
    this.t += dt;
    const w = this.host.walker;
    const gira = w.look(dt);
    const look = enDuelo ? { yaw: 0, pitch: 0 } : gira;
    this.yaw += look.yaw;
    this.pitch = Math.max(-1.1, Math.min(0.9, this.pitch + look.pitch));
    const mv = enDuelo ? { forward: 0, right: 0 } : w.move();
    // A1, O16 (tasks/application/seguir.ts): with whom she follows (the blobfish, the guardian) until she moves the stick.
    const sigo = this.siguiendo.frame(dt, mv.forward !== 0 || mv.right !== 0 || !!this.sube || enDuelo, this.yoAhora());
    if (sigo?.en) this.poner(sigo.en.x, sigo.en.y, sigo.en.z);
    w.sigue(this.siguiendo.activo);
    const nado = !!this.host.aNado;
    const sub = nado ? this.nadadora : this.sub.group;
    // T119: the submarine at the ship's gears too (a nado, `NadoFondo` takes them itself).
    let v = nado ? IR_NADO_MS : LIMITING_FACTOR.juego * this.host.ritmo("agua");
    // T108: going to a place of the Mapa: she heads to it by herself (×3 while «Ir» lasts: nuestro, like the ship's
    // flights), until she is at its edge or touches the stick.
    let adelante = mv.forward;
    let yendo = false;
    // Berón 2026-12-16 («no me puedo acercar a tocarlo»): the guardian's place is wherever it swims now, under its belly.
    // It swims faster than her «Ir»: she heads for where it will be when she gets there (its round is known).
    // O9: the blobfish goes with the guardian (O1): to where it is now.
    const borron = this.borron.root.position;
    const h: (SitioFondo & { readonly y?: number }) | undefined =
      this.hacia?.id === "guardian"
        ? { ...this.hacia, ...this.alcanceGuardian(sub.position, nado ? IR_NADO_MS : v * 3), r: 6 }
        : this.hacia?.id === "borron"
          ? { ...this.hacia, x: borron.x, y: borron.y, z: borron.z, r: 0.6 * PAREJAS[EMBLEMA_FONDO_S2]!.adulto }
          : this.hacia;
    if (h && (mv.forward || mv.right || this.sube)) this.hacia = undefined;
    else if (h) {
      const dx = h.x - sub.position.x;
      const dz = h.z - sub.position.z;
      const d = Math.hypot(dx, dz);
      if (h.y !== undefined) this.sube = 0;
      if (d < h.r + 4 && (h.y === undefined || Math.abs(h.y - sub.position.y) < 8)) {
        this.hacia = undefined;
        this.say(`En: ${h.nombre}`, 4);
      } else {
        this.yaw = Math.atan2(-dx, -dz);
        adelante = 1;
        yendo = true;
        if (!nado) v *= 3;
      }
    }
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    // O13: what the barrier did this frame (swimming, `NadoFondo` steps it; otherwise, here).
    let prot: PasoBarrera | undefined;
    if (this.nado && !yendo) {
      // T117 (D154): a nado, la física de nado de la nave (mirar arriba o abajo la sube o la baja), A/X en vertical.
      const b = this.nado.paso(dt, { forward: mv.forward, right: mv.right, yaw: this.yaw, pitch: this.pitch, sube: this.sube });
      prot = this.nado.ultimo;
      sub.position.set(b.x, b.y, b.z);
    } else if (this.nado) {
      const p = this.nado.body;
      // Towards the guardian she also rises to its belly (at her pace, as she goes).
      const hy = h?.y;
      const y = hy === undefined ? p.y : p.y + Math.sign(hy - p.y) * Math.min(Math.abs(hy - p.y), v * dt);
      const cerca = h ? Math.hypot(h.x - p.x, h.z - p.z) < h.r + 4 : false;
      const b = this.nado.poner(cerca ? p.x : p.x + fx * v * dt, Math.max(y, sueloFondo(p.x, p.z) + 3), cerca ? p.z : p.z + fz * v * dt);
      sub.position.set(b.x, b.y, b.z);
    } else {
      // Adelante (fx, fz) y a su derecha (−fz, fx).
      sub.position.x += (fx * adelante - fz * mv.right) * v * dt;
      sub.position.z += (fz * adelante + fx * mv.right) * v * dt;
      sub.position.y += this.sube * v * 0.6 * dt;
      if (h?.y !== undefined) sub.position.y += Math.sign(h.y - sub.position.y) * Math.min(Math.abs(h.y - sub.position.y), v * dt);
      // O13: no box: the spherical barrier drags, expels and flings the submarine too.
      prot = this.barrera.paso(dt, sub.position);
      const q = this.barrera.llevar(sub.position, prot.empuje, dt);
      sub.position.set(q.x, Math.max(sueloFondo(q.x, q.z) + 0.2, q.y), q.z);
    }
    prot ??= this.barrera.paso(dt, sub.position);
    // Not through the terminal.
    const f = this.turismo.frena(this.prev, sub.position, nado ? 1 : 0.2);
    if (f.x !== sub.position.x || f.y !== sub.position.y || f.z !== sub.position.z) {
      sub.position.set(f.x, f.y, f.z);
      this.nado?.poner(f.x, f.y, f.z);
    }
    // La figura mira a +z con rumbo 0; el submarino, a −z.
    sub.rotation.y = nado ? this.yaw + Math.PI : this.yaw;
    const vel = sub.position.distanceTo(this.prev) / Math.max(dt, 1e-6);
    this.prev.copy(sub.position);
    if (nado && !enDuelo) {
      // D3 (pendientes.md: «nadando, la figura va casi vertical»): the crawl from 0,3 m/s and treading water only under
      // 0,1 m/s (no flicker between the two, which left her half upright), eased as fast as on board (k 16).
      this.nadando = vel > 0.3 || (this.nadando && vel > 0.1);
      this.fase += dt * (this.nadando ? 3 : 1);
      this.yo.swim(this.fase, this.nadando);
      this.yo.update(dt, 16);
      this.yo.root.visible = !this.primera;
    }
    const activos = this.host.hechizosActivos?.() ?? [];
    // D10 (Berón 2026-12-15): la Luz sale de sus ojos (donde está la cámara en primera persona), dos conos hacia donde
    // mira, con la intensidad y el alcance de sus ranges (los focos del submarino por defecto).
    const luz = activos.find((h) => h.id === LUZ.id)?.efecto;
    const ojos = { x: sub.position.x + fx * 0.4, y: sub.position.y + 0.3, z: sub.position.z + fz * 0.4 };
    this.gente.pasa(dt, this.host.camera.position);
    this.turismo.frame(dt, this.host.camera.position);
    this.luz.update(nado && luz?.tipo === "luz", ojos, this.yaw, this.pitch, luz?.tipo === "luz" ? { intensidad: (luz.intensidad ?? 1) * this.anteJefes(ojos, this.pitch), alcanceM: luz.radioM, verOjos: !this.primera } : {});
    if (!nado) this.sub.atenua(this.anteJefes(ojos, PITCH_FOCOS));
    // D10: la Ecovisión, desde ella (o el submarino): el terreno de la fosa y sus animales.
    const eco = activos.find((h) => h.id === ECOVISION.id)?.efecto;
    this.eco.update(dt, eco?.tipo === "eco", nado ? ojos : sub.position, eco?.tipo === "eco" ? eco : { alcanceM: 150 }, { suelo: alturaFosa, seres: () => this.ecoSeres() });
    this.pintarHechizos(activos);
    // La cámara, detrás y encima (T117: o en sus ojos, con la Vista en primera persona).
    const cam = this.host.camera;
    // In third person, turned round her by the finger on the free part of the screen (Walker.libre).
    const lb = this.primera ? { yaw: 0, pitch: 0 } : w.libre(dt, this.pitch, -1.1, 0.9);
    const gp = this.pitch + lb.pitch;
    const gx = -Math.sin(this.yaw + lb.yaw);
    const gz = -Math.cos(this.yaw + lb.yaw);
    const cp = Math.cos(gp);
    // T119 (D157): the ship's view (first person by default), from her eyes or the submarine's dome.
    if (this.primera) {
      const ojo = nado ? { atras: -0.4, arriba: 0.3 } : { atras: -2.4, arriba: 1.6 };
      cam.position.set(sub.position.x - fx * ojo.atras, sub.position.y + ojo.arriba, sub.position.z - fz * ojo.atras);
    } else {
      const atras = nado ? ATRAS_NADO : ATRAS;
      const lado = nado ? 0.8 : LADO_CAM;
      cam.position.set(sub.position.x - gx * atras * cp - gz * lado, sub.position.y + (nado ? ARRIBA_NADO : ARRIBA) - Math.sin(gp) * atras, sub.position.z - gz * atras * cp + gx * lado);
    }
    cam.position.y = Math.max(cam.position.y, alturaFosa(cam.position.x, cam.position.z) + 0.5);
    const o = this.primera ? cam.position : sub.position;
    cam.lookAt(o.x + gx * 24 * cp, o.y + Math.sin(gp) * 24, o.z + gz * 24 * cp);
    // O7: the edge's current rocks her and the camera, more and more as she goes in (it eases in and out: no jolt).
    // O7b: the same sway as every sanctuary's protection (protecciones/application/proteccion-viva.ts).
    this.mece = prot.mece;
    if (this.mece > 1e-3) {
      const v = vaiven(this.mece, this.t);
      cam.position.x += -fz * v.lado;
      cam.position.z += fx * v.lado;
      cam.position.y += v.arriba;
      cam.rotateZ(v.giro);
    }
    this.duelos?.frame(dt, cam as THREE.PerspectiveCamera, gira);
    if (nado && !enDuelo) this.nadadora.rotation.z = 0.25 * this.mece * Math.sin(this.t * 1.3);
    // El plancton se enciende cerca del submarino cuando se mueve, y se apaga en un segundo.
    const pa = this.plancton.geometry.getAttribute("position") as THREE.BufferAttribute;
    const ca = this.plancton.geometry.getAttribute("color") as THREE.BufferAttribute;
    for (let i = 0; i < PLANCTON; i++) {
      let x = pa.getX(i);
      let y = pa.getY(i);
      let z = pa.getZ(i);
      const h = CUBO / 2;
      if (x - sub.position.x > h) x -= CUBO;
      else if (sub.position.x - x > h) x += CUBO;
      if (z - sub.position.z > h) z -= CUBO;
      else if (sub.position.z - z > h) z += CUBO;
      if (y - sub.position.y > h) y -= CUBO;
      else if (sub.position.y - y > h) y += CUBO;
      pa.setXYZ(i, x, y, z);
      const d = Math.hypot(x - sub.position.x, y - sub.position.y - 1.5, z - sub.position.z);
      let b = this.brillo[i * 3 + 1]! * Math.exp(-dt * 1.6);
      if (d < 5 && vel > 0.5) b = Math.max(b, 1 - d / 5);
      else if ((i * 7919 + Math.floor(this.t * 3)) % 997 === 0) b = Math.max(b, 0.5);
      this.brillo.set([0.15 * b, 0.75 * b, 1.0 * b], i * 3);
    }
    pa.needsUpdate = true;
    ca.needsUpdate = true;
    // La nieve marina cae ~1 m/min… aquí más deprisa para verla, alrededor de ella.
    const na = this.nieve.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < NIEVE; i++) {
      let x = na.getX(i);
      let y = na.getY(i) - dt * 0.15;
      let z = na.getZ(i);
      if (x - sub.position.x > 40) x -= 80;
      else if (sub.position.x - x > 40) x += 80;
      if (z - sub.position.z > 40) z -= 80;
      else if (sub.position.z - z > 40) z += 80;
      if (y < sub.position.y - 20) y += 40;
      else if (y > sub.position.y + 20) y -= 40;
      na.setXYZ(i, x, y, z);
    }
    na.needsUpdate = true;
    // J1: las olas internas: cada lámina, alrededor de ella, a la altura de su límite en ese punto y ese segundo.
    CAPAS_VISTAS.forEach((c, k) => {
      const oa = this.olas[k]!.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < oa.count; i++) {
        let x = oa.getX(i);
        let z = oa.getZ(i);
        if (x - sub.position.x > OLA_ANCHO / 2) x -= OLA_ANCHO;
        else if (sub.position.x - x > OLA_ANCHO / 2) x += OLA_ANCHO;
        if (z - sub.position.z > OLA_ANCHO / 2) z -= OLA_ANCHO;
        else if (sub.position.z - z > OLA_ANCHO / 2) z += OLA_ANCHO;
        // Cada partícula, un poco por encima o por debajo del límite (la capa tiene grosor), y nunca bajo el fondo.
        const y = Math.max(alturaFosa(x, z) + 1, alturaCapa(c, x, z, this.t) + 2.5 * (((i * 0.5698403) % 1) - 0.5));
        oa.setXYZ(i, x, y, z);
      }
      oa.needsUpdate = true;
    });
    this.columna(this.t);
    // La lava late; las chimeneas parpadean apenas.
    const k = 0.75 + 0.25 * Math.sin(this.t * 1.7) * Math.sin(this.t * 0.6 + 1);
    this.lavaLuz.intensity = 120 * k;
    this.lava.forEach((m, i) => m.color.setHSL(0.02 + 0.04 * ((i * 0.37) % 1), 1, (0.34 + 0.16 * Math.sin(this.t * 2 + i)) * (1 - i / 150)));
    this.chimLuz.forEach((l, i) => (l.intensity = (0.8 + 0.2 * Math.sin(this.t * 5 + i * 2)) * ((l.userData.base as number | undefined) ?? 1)));
    this.campoChimeneas?.update(this.t);
    // La fauna.
    this.vida.paso(dt, dt * DIA_POR_S, this.t);
    this.guardian.update(this.t);
    this.poder.acompana(this.t, dt, this.guardian.estado.fase === "descanso");
    // O13: the barrier's wall (its water masses, with the same clock as its push) and the current round her; each zone
    // said once in the corner as she enters it.
    this.barreraVista.update(this.barrera.t, this.mece, sub.position);
    this.corriente.corriente(dt, sub.position, this.mece, prot.empuje);
    // O17: its turbid water closes in on the screen as it rocks her (the same filter as the ring storms).
    const camT = this.host.camera as THREE.PerspectiveCamera;
    camT.layers.enable(CAPA_TORMENTA);
    this.turbia.update(dt, filtroTormenta(0.8 * this.mece, prot.empuje, this.yaw, barreraDe("fondo").tormenta.caida), camT.aspect);
    if (prot.aviso) this.decirEnLaEsquina(prot.aviso, 6);
    const toca = distanciaAlGuardian(this.t, sub.position, this.guardian.ronda) < 6;
    if (toca && !this.avisoGuardian) this.say("Tocas al Ichthyotitan: su piel, fría y lisa, se enciende de plancton azul al rozarla.", 5);
    this.avisoGuardian = toca;
    this.borron.animar(this.t);
    this.cortejo.update(this.t);
    // O1: the young one goes behind the grown one, in a row (K2), both in the guardian's wake.
    this.nidoBorron.update(this.t, PAREJAS[EMBLEMA_FONDO_S2]!.adulto + MARGEN_APRENDIZ);
    this.pool.empezar(cam.position, 0);
    const nadadores = this.vida.nadadores();
    for (const q of nadadores) {
      if (this.retables.ocultos.has(q.id)) continue;
      // K10: solo los que están a la vista (lejos, la oscuridad y la niebla los tapan; así caben los 180).
      if (Math.hypot(q.x - cam.position.x, q.z - cam.position.z) > VER_FAUNA_M + 40 * largoDibujoHadal(q.especie)) continue;
      const m = this.morf.get(q.especie)!;
      const tq = Math.round(((q.tt % CICLO) / CICLO) * FPS * CICLO) / FPS;
      let key = `${q.especie}|${q.gesto}|${tq}`;
      if (!this.pool.tiene(key) && this.pool.nuevas >= NUEVAS) key = `${q.especie}|${q.gesto}|0`;
      const y = q.y + sueloFondo(q.x, q.z);
      this.pool.ponerPose(m, key, () => pose(m, q.gesto, tq), q.x, y, q.z, q.yaw, m.largo.valor * escalaHadal(q.especie) * q.talla);
    }
    this.pool.terminar();
    this.brillar(dt, nadadores, sub.position);
    // El HUD: la profundidad, la presión y la compuerta.
    const prof = FOSA.profundidad.value - sub.position.y;
    const dg = Math.hypot(sub.position.x - FOSA.compuerta.x, sub.position.z - FOSA.compuerta.z);
    this.hud.innerHTML = `<b>Fosa de las Sandwich del Sur</b><br>${fmt(prof)} m · ${fmt(presionBar(prof))} bar · ${FOSA.aguaC.toLocaleString("es-ES")} °C<br>${nado ? "A nado" : "DSV Limiting Factor"} · compuerta a ${fmt(dg)} m`;
    // O16: only within its radius of the hatch's mouth, in 3D (domain/boton-compuerta.ts; before, on the plan and < 30 m up).
    const cerca = juntoACompuerta(sub.position, { x: FOSA.compuerta.x, y: alturaFosa(FOSA.compuerta.x, FOSA.compuerta.z), z: FOSA.compuerta.z });
    // (She swims: she is as near to the bosses as her body is to theirs, not to their feet.)
    const ella = { x: sub.position.x, y: Math.max(sueloFondo(sub.position.x, sub.position.z), sub.position.y - 2), z: sub.position.z };
    this.jefes.frame(dt, ella, false);
    // (Within reach of one of them, never the hatch's, whose button reaches this far too: a second tap would take her out.)
    const jefe = enDuelo ? undefined : this.jefes.aqui(ella);
    const animal = jefe || enDuelo || cerca ? undefined : this.duelos?.aqui(dt);
    this.retoAhora = animal;
    const boton = jefe?.label ?? (enDuelo ? "" : cerca && !this.jefes.junto(ella) ? "compuerta" : (animal?.label ?? ""));
    if (boton !== this.boton) {
      this.boton = boton;
      RootMenu.interact(jefe ? { icon: ICON.eye, label: jefe.label, word: jefe.word, onClick: jefe.run } : animal ? { icon: animal.icon ?? "", label: animal.label, word: animal.word, onClick: () => this.retoAhora?.run() } : boton ? { icon: "⤓", label: nado ? "Compuerta: volver nadando a la nave" : "Compuerta: volver a la nave", word: "Volver", onClick: () => this.host.exit() } : undefined);
    }
    if (this.esquinaS > 0) {
      this.esquinaS -= dt;
      if (this.esquinaS <= 0) this.esquina.style.opacity = "0";
    }
    if (this.toastS > 0) {
      this.toastS -= dt;
      if (this.toastS <= 0) this.toast.style.opacity = "0";
    }
  }

  /**
   * K10: la bioluminiscencia de los animales: cada uno que da luz, un punto tenue que late despacio; si ella pasa a menos
   * de `ROCE_M` (o la estela del submarino), se enciende y se apaga en `DESTELLO_S` (la luz que dan al tocarlos: Johnsen
   * et al. 2012; Wikipedia, Enypniastes). Una llamada de dibujo. Los lejanos también (sin cuerpo dibujado): a oscuras
   * se ve su luz, no su cuerpo; la niebla la apaga con la distancia.
   */
  private brillar(dt: number, nadadores: readonly { readonly especie: string; readonly x: number; readonly y: number; readonly z: number }[], yo: THREE.Vector3): void {
    const pa = this.destellos.geometry.getAttribute("position") as THREE.BufferAttribute;
    const ca = this.destellos.geometry.getAttribute("color") as THREE.BufferAttribute;
    const vivos = new Map<string, { x: number; y: number; z: number }[]>();
    for (const q of nadadores) if (especieHadal(q.especie)?.brilla !== undefined) (vivos.get(q.especie) ?? vivos.set(q.especie, []).get(q.especie)!).push(q);
    const cuenta = new Map<string, number>();
    this.luminosos.forEach((l, i) => {
      let x: number, y: number, z: number;
      if (l.fijo) [x, y, z] = [l.fijo.x, l.fijo.y + l.alto, l.fijo.z];
      else {
        const k = cuenta.get(l.especie) ?? 0;
        cuenta.set(l.especie, k + 1);
        const q = vivos.get(l.especie)?.[k];
        if (!q) {
          pa.setXYZ(i, 0, -1e4, 0);
          return;
        }
        [x, y, z] = [q.x, q.y + sueloFondo(q.x, q.z) + l.alto, q.z];
      }
      pa.setXYZ(i, x, y, z);
      const d = Math.hypot(x - yo.x, y - yo.y, z - yo.z);
      let b = this.destello[i]! - dt / DESTELLO_S;
      if (d < ROCE_M) b = 1;
      this.destello[i] = Math.max(0, b);
      const base = 0.18 + 0.1 * Math.sin(this.t * 0.9 + i * 1.7);
      const v = Math.min(1, base + this.destello[i]!);
      ca.setXYZ(i, l.color.r * v, l.color.g * v, l.color.b * v);
    });
    pa.needsUpdate = true;
    ca.needsUpdate = true;
  }

  /** D10: los animales del fondo para la Ecovisión: dónde están, su largo y hacia dónde apuntan. */
  private ecoSeres(): EcoBlanco[] {
    const vida: EcoBlanco[] = this.vida.nadadores().map((q) => {
      const m = this.morf.get(q.especie)!;
      return { x: q.x, y: q.y + sueloFondo(q.x, q.z), z: q.z, largo: m.largo.valor * escalaHadal(q.especie) * q.talla, yaw: q.yaw };
    });
    // K10: el bosque fijo del fondo, también por su eco.
    for (const q of this.fijos) vida.push({ x: q.x, y: q.y + 0.4 * largoDibujoHadal(q.id) * q.talla, z: q.z, largo: largoDibujoHadal(q.id) * q.talla, yaw: q.yaw });
    // K10: con 180 que se mueven y el bosque fijo hay más de los que la Ecovisión pinta: los más cercanos a ella primero.
    const yo = (this.host.aNado ? this.nadadora : this.sub.group).position;
    vida.sort((a, b) => Math.hypot(a.x - yo.x, a.y - yo.y, a.z - yo.z) - Math.hypot(b.x - yo.x, b.y - yo.y, b.z - yo.z));
    vida.length = Math.min(vida.length, ECO_CERCA);
    // H6 (Berón 2026-12-15: «no he visto que el eco coloque las luces en el emblema ni en el protector»): el pez borrón y el
    // Ichthyotitan, con el eco sobre su cuerpo entero (su malla).
    const p = new THREE.Vector3();
    const ecos: (readonly [THREE.Object3D, number])[] = [[this.borron.root, PEZ_BORRON.largo.valor * ESCALA_EMBLEMA], [this.guardian.root, this.guardian.ronda.largo]];
    // T128: the blobfish's young too (K1: the horseshoe crab is no longer here: it stays in the ship).
    if (this.nidoBorron.criaRoot.visible) ecos.push([this.nidoBorron.criaRoot, Math.max(4, this.nidoBorron.criaRoot.scale.x)]);
    // And the guardian's escort, one by one.
    for (const m of this.cortejo.cuerpos) ecos.push([m, this.cortejo.largoDe(m.name)]);
    for (const [obj, largo] of ecos) {
      obj.getWorldPosition(p);
      vida.push({ x: p.x, y: p.y, z: p.z, largo, objeto: obj });
    }
    return vida;
  }

  /** T105: a nado, sus hechizos activos en la esquina, cada uno con lo que contrarresta (domain/abismo.ts). */
  private pintarHechizos(activos: readonly { readonly id: string; readonly nombre: string; readonly efecto?: EfectoMundo }[]): void {
    const efTxt = (e?: EfectoMundo) => (e?.tipo === "luz" ? `×${(e.intensidad ?? 1).toLocaleString("es-ES")} · ${Math.round(e.radioM)} m` : e?.tipo === "eco" ? `${Math.round(e.alcanceM)} m` : "");
    const key = this.host.aNado ? activos.map((h) => `${h.id}${efTxt(h.efecto)}`).join() : "";
    if (key === this.hechizosKey) return;
    this.hechizosKey = key;
    if (!this.host.aNado) return void (this.hechizosEl.innerHTML = "");
    const peligros = peligrosDelAgua({ profM: FOSA.profundidad.value, aguaC: FOSA.aguaC });
    const luz = activos.find((h) => h.id === LUZ.id);
    const corto: Record<string, string> = { agua: "respiras", presion: `${fmt(FOSA.presionBar)} bar`, frio: `${FOSA.aguaC.toLocaleString("es-ES")} °C`, oscuridad: luz ? `de tus ojos ${efTxt(luz.efecto)}` : "de tus ojos" };
    const chip = (on: boolean, nombre: string, que: string) => `<span style="background:${on ? "rgba(20,60,40,.75)" : "rgba(70,20,20,.75)"};border:1px solid ${on ? "#4fc27a" : "#d05050"};border-radius:8px;padding:2px 7px;width:max-content">${on ? "✓" : "✗"} <b>${nombre}</b> · ${que}</span>`;
    this.hechizosEl.innerHTML = (["abismo", "luz"] as const)
      .map((id) => {
        const h = activos.find((x) => x.id === id);
        const que = peligros.filter((p) => p.hechizo === id).map((p) => corto[p.id]).join(" · ");
        return chip(!!h, h?.nombre ?? (id === "abismo" ? "Abismo" : "Luz"), que);
      })
      .join("");
    // D10: la Ecovisión, solo si está activa (no contrarresta un peligro: es otra manera de ver).
    const eco = activos.find((h) => h.id === ECOVISION.id);
    if (eco) this.hechizosEl.innerHTML += chip(true, eco.nombre, `eco · ${efTxt(eco.efecto)}`);
  }

  dispose(): void {
    this.duelos?.dejar();
    RootMenu.interact(undefined);
    this.host.walker.moveTag(undefined);
    this.host.walker.sigue(false);
    this.luz.dispose();
    this.eco.dispose();
    this.ui.remove();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mat of mats) mat.dispose();
    });
  }

  /** Its terminal and the stops, for the Mapa. */
  sitios() {
    return this.turismo.sitios();
  }
  /** Its people now, for the Mapa. */
  personas() {
    return this.gente.sitios();
  }

  /** T117 (D154): el Mapa, dentro del fondo: hacia uno de sus sitios (la compuerta incluida), como al llegar. */
  ir(sitio: string): boolean {
    this.duelos?.dejar();
    // One of the guardian's escort: beside it, wherever it goes now, and with it until she moves the stick.
    const i = insigniaPorId(sitio);
    const c = this.cortejo.en(sitio);
    if (i && c) {
      this.cortejo.update(this.t);
      const yo = this.yoAhora();
      const r = Math.max(12, 0.9 * this.cortejo.largoDe(sitio));
      const e = Math.hypot(yo.x - c.x, yo.z - c.z) || 1;
      const x = c.x + ((yo.x - c.x) / e) * r;
      const z = c.z + ((yo.z - c.z) / e) * r;
      this.hacia = undefined;
      this.poner(x, c.y, z, Math.atan2(-(c.x - x), -(c.z - z)), 0);
      this.siguiendo.empezar(i.nombre, () => ({ x: c.x, y: c.y, z: c.z }), this.yoAhora());
      this.say(`Junto ${`a ${i.nombre}`.replace(/^a El /, "al ").replace(/^a La /, "a la ")}, que va con el Ichthyotitan: vas a su lado hasta que muevas el joystick`, 5);
      return true;
    }
    const j = this.jefes.anteEl(sitio);
    if (j) {
      // Before one of the final bosses, looking at them.
      this.hacia = undefined;
      this.siguiendo.parar();
      this.poner(j.x, sueloFondo(j.x, j.z) + 1.4, j.z, j.yaw, 0);
      return true;
    }
    const p = this.gente.ante(sitio);
    if (p) {
      this.hacia = undefined;
      this.siguiendo.parar();
      this.poner(p.x, sueloFondo(p.x, p.z) + 1.4, p.z, p.yaw, 0);
      return true;
    }
    const e = this.turismo.ante(sitio);
    if (e) {
      this.hacia = undefined;
      this.siguiendo.parar();
      this.poner(e.x, e.y + 1.6, e.z, Math.atan2(-(e.mira.x - e.x), -(e.mira.z - e.z)), 0);
      return true;
    }
    const q = sitiosFondo().find((x) => x.id === sitio);
    if (!q) return false;
    this.hacia = q;
    // O16: the blobfish and its guardian, always by teleport, and with them until she moves the stick.
    if (!this.teletransporte(settings.value.taskTravel === "teletransporte" || q.id === "borron" || q.id === "guardian")) this.say(`Hacia: ${q.nombre}. Toca el joystick para nadar por tu cuenta.`, 4);
    return true;
  }

  /**
   * A4 (Berón 2026-12-14: «se teletransportaban en la entrada»): by teleport, the Mapa's place is reached at once, at its
   * edge on her side, facing it; otherwise she heads there by herself (`hacia`).
   */
  private teletransporte(salto: boolean = settings.value.taskTravel === "teletransporte"): boolean {
    const q = this.hacia;
    if (!q || !salto) return false;
    const yo = (this.host.aNado ? this.nadadora : this.sub.group).position;
    if (q.id === "guardian") {
      // Berón 2026-12-16: right under its belly, wherever it swims now, looking up at it.
      const p = bajoElVientre(this.t, this.guardian.ronda);
      this.poner(p.x, p.y, p.z, this.yaw, 0.8);
      this.hacia = undefined;
      // O16: under its belly while it swims, until she moves the stick.
      this.siguiendo.empezar(q.nombre, () => bajoElVientre(this.t, this.guardian.ronda), this.yoAhora());
      this.say(`En: ${q.nombre}. Vas bajo su vientre hasta que muevas el joystick; sube un poco y lo tocas.`, 5);
      return true;
    }
    if (q.id === "borron") {
      // O9: beside the blobfish, wherever it swims now with its guardian, looking at it. (Revisión O11: placed first: on
      // arriving, before its first frame, it was still at the origin and she was left far from it.)
      this.borron.animar(this.t);
      const b = this.borron.root.position;
      const r = 0.6 * PAREJAS[EMBLEMA_FONDO_S2]!.adulto;
      const ex = yo.x - b.x;
      const ez = yo.z - b.z;
      const e = Math.hypot(ex, ez) || 1;
      const x = b.x + (ex / e) * r;
      const z = b.z + (ez / e) * r;
      this.poner(x, b.y, z, Math.atan2(-(b.x - x), -(b.z - z)));
      this.hacia = undefined;
      // O16: with it, the same gap, until she moves the stick.
      this.siguiendo.empezar(q.nombre, () => ({ x: this.borron.root.position.x, y: this.borron.root.position.y, z: this.borron.root.position.z }), this.yoAhora());
      this.say(`En: ${q.nombre}, que va con el Ichthyotitan, jugando a su lado: vas con él hasta que muevas el joystick`, 5);
      return true;
    }
    const dx = yo.x - q.x;
    const dz = yo.z - q.z;
    const d = Math.hypot(dx, dz) || 1;
    const x = q.x + (dx / d) * (q.r + 3);
    const z = q.z + (dz / d) * (q.r + 3);
    this.poner(x, yo.y, z, Math.atan2(-(q.x - x), -(q.z - z)));
    this.hacia = undefined;
    this.say(`En: ${q.nombre}`, 4);
    return true;
  }

  /** Where to meet the guardian going at `v` m/s from `yo`: under its belly where it will be on arriving. */
  private alcanceGuardian(yo: THREE.Vector3, v: number): { x: number; y: number; z: number } {
    const R = this.guardian.ronda;
    let p = bajoElVientre(this.t, R);
    for (let k = 0; k < 6; k++) p = bajoElVientre(this.t + Math.hypot(p.x - yo.x, p.y - yo.y, p.z - yo.z) / Math.max(1, v), R);
    return p;
  }

  /** T119 (D157): the ship's Vista (first person by default; Vista on the pad changes it, here and on board). */
  private get primera(): boolean {
    return !this.host.terceraPersona();
  }

  /** Para las pruebas en vivo: pone el submarino (T105: o a ella, a nado) en (x, y, z) mirando `yaw`. */
  /** Where she is now (swimming or in the submarine). */
  private yoAhora(): { x: number; y: number; z: number } {
    const p = (this.host.aNado ? this.nadadora : this.sub.group).position;
    return { x: p.x, y: p.y, z: p.z };
  }
  /** A1, O16: whom she follows now (the Mapa's blobfish or guardian). */
  private readonly siguiendo = new Seguimiento();

  poner(x: number, y: number, z: number, yaw = this.yaw, pitch = this.pitch): void {
    if (this.nado) {
      const b = this.nado.poner(x, y, z);
      [x, y, z] = [b.x, b.y, b.z];
    }
    (this.host.aNado ? this.nadadora : this.sub.group).position.set(x, y, z);
    this.prev.set(x, y, z);
    this.yaw = yaw;
    this.pitch = pitch;
  }
}
