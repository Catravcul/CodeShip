import { settings } from "./ui/settings-store";
import * as THREE from "three";
import type { CompuertaEscenaHost, EscenaCompuerta } from "./compuerta-host";
import type { CompuertaS2 } from "@modules/aerial-sanctuary/data/compuertas";
import { FaunaHadal } from "@modules/aerial-sanctuary/application/fauna-hadal";
import { EMBLEMA_HADAL, ESPECIES_HADAL, FOSA, sitiosFondo, type SitioFondo, LIMITING_FACTOR, LUZ_HADAL, RECORD_PEZ, XENOFIOFOROS, escalaHadal, faunaHadalPlan } from "@modules/aerial-sanctuary/data/fondo-hadal";
import { presionBar } from "@modules/aerial-sanctuary/data/fondo-marino";
import { morfologia } from "@modules/fauna/data/morfologia";
import { pose } from "@modules/fauna/data/morfologia/gestos";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import { PoolMorfologico } from "./adapters/three/morfologia-instancias";
import { limitingFactor } from "./adapters/three/limiting-factor";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { LIMULO, adultoLimulo } from "@modules/aerial-sanctuary/domain/limulo";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { personFigure } from "./adapters/three/interior/figure";
import { LuzHechizo } from "./adapters/three/luz-hechizo";
import { EcoVision, type EcoBlanco } from "./adapters/three/eco-vision";
import type { EfectoMundo } from "@modules/magia/domain/efectos";
import { ECOVISION, LUZ } from "@modules/magia/data/hechizos";
import { ECO } from "@modules/magia/domain/eco";
import { peligrosDelAgua } from "@modules/magia/domain/abismo";
import { RootMenu } from "./ui/root-menu";
import { IchthyotitanVista } from "./adapters/three/s2-ichthyotitan";
import { rondaIchthyotitan } from "@modules/aerial-sanctuary/data/ichthyotitan";
import { BORRON_FONDO } from "@modules/aerial-sanctuary/data/emblemas-segunda-parte";
import { limuloEn, type EstadoLimuloFondo } from "@modules/aerial-sanctuary/domain/limulo-fondo";
import { NidoBorron } from "./s2-nido-borron";
import { PEZ_BORRON } from "@modules/fauna/data/morfologia/guardianes";
import { ESCULTURA_BORRON } from "@modules/fauna/data/morfologia/esculturas";
import { CuerpoEsculpido } from "./adapters/three/esculpido";
import { LETRAS_NADO_FONDO, NadoFondo, TECHO_FONDO_M } from "@modules/aerial-sanctuary/application/nado-fondo";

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
const VOLVER_M = 22;
/** T105: nadando, la cámara más cerca (detrás y encima) y su velocidad (nuestro: un buen nadador, ~1,5 m/s, ×2 por el hechizo). */
const ATRAS_NADO = 5;
const ARRIBA_NADO = 1.6;
/** T108: yendo a un sitio del Mapa, a nado, su paso (nuestro: como los vuelos de la nave, deprisa). */
const IR_NADO_MS = 9;
const PLANCTON = 420;
const NIEVE = 900;
const CUBO = 36;
const NUEVAS = 2;
const FPS = 8;
const CICLO = 4;
/** Días de juego por segundo (nuestro: un día cada 40 minutos, como la nave). */
const DIA_POR_S = 1 / 2400;

const fmt = (n: number): string => Math.round(n).toLocaleString("es-ES");

/** Where the adult emblem lies (data/fondo-hadal.ts, T108: also a place of the ship's Mapa). */
export { EMBLEMA_HADAL };

export function crearEscena(host: CompuertaEscenaHost, c: CompuertaS2): EscenaCompuerta {
  return new FondoHadal(host, c);
}

/** Una altura suave del fondo y las paredes: el fondo plano de la cuenca y las paredes que suben a los lados. */
export function alturaFosa(x: number, z: number): number {
  const az = Math.abs(z);
  const borde = FOSA.fondoHalfZ;
  const pared = az <= borde ? 0 : Math.min(1, (az - borde) / 420) ** 1.3 * FOSA.paredAlto;
  const ax = Math.abs(x);
  const fin = ax <= FOSA.fondoHalfX ? 0 : Math.min(1, (ax - FOSA.fondoHalfX) / 300) ** 1.5 * FOSA.paredAlto * 0.6;
  const ruido = Math.sin(x * 0.05) * Math.cos(z * 0.07) * 0.6 + Math.sin(x * 0.17 + z * 0.11) * 0.25;
  return pared + fin + ruido * (0.3 + pared / 40);
}

/** T117 (D158): un disco suave (el centro opaco, el borde transparente): cada punto se ve redondo, no un cuadrado. */
let disco: THREE.CanvasTexture | undefined;
function texturaDisco(): THREE.CanvasTexture {
  if (disco) return disco;
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(255,255,255,0.85)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  disco = new THREE.CanvasTexture(c);
  return disco;
}
/**
 * T117 (D158): las motas (el plancton, la nieve marina) como puntos redondos con atenuación por distancia
 * (`sizeAttenuation`: `size` en metros) y, cerca de la cámara, nunca más de `maxPx` píxeles.
 */
export function puntosRedondos(o: THREE.PointsMaterialParameters, maxPx: number): THREE.PointsMaterial {
  const m = new THREE.PointsMaterial({ ...o, map: texturaDisco(), transparent: true, depthWrite: false, sizeAttenuation: true, alphaTest: 0.02 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.maxPx = { value: maxPx };
    sh.vertexShader = sh.vertexShader.replace("uniform float size;", "uniform float size;\nuniform float maxPx;").replace("#include <fog_vertex>", "#include <fog_vertex>\n\tgl_PointSize = min(gl_PointSize, maxPx);");
  };
  return m;
}

class FondoHadal implements EscenaCompuerta {
  readonly scene = new THREE.Scene();
  private readonly sub: ReturnType<typeof limitingFactor>;
  /** T105: a nado, ella (la figura de la nave) y la luz de su hechizo. */
  private readonly yo = personFigure("Doménica");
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
  private readonly chimLuz: THREE.PointLight[] = [];
  private yaw = Math.PI;
  private pitch = -0.15;
  private sube = 0;
  private toastS = 0;
  private t = 0;
  private cerca = false;
  private prev = new THREE.Vector3();
  /** T108 (D138): the place of the ship's Mapa she is going to (until she arrives or takes the stick). */
  private hacia?: SitioFondo;
  /** B4 (D163): the floor's guardian, Ichthyotitan, rounding the basin high over it (s2-ichthyotitan.ts). */
  readonly guardian = new IchthyotitanVista(rondaIchthyotitan());
  /** B3 (D163): the floor's emblem, the blobfish, grown up at the emblems' scale (×776: 233 m), hovering over the sediment. */
  private readonly borron = (() => {
    const f = new FiguraMorfologica(PEZ_BORRON, { escala: ESCALA_EMBLEMA });
    const { x, z } = BORRON_FONDO;
    f.root.position.set(x, alturaFosa(x, z) + 0.05 * PEZ_BORRON.largo.valor * ESCALA_EMBLEMA, z);
    f.root.rotation.y = -Math.PI / 2;
    f.root.name = "emblema-pez-borron";
    // B8: sculpted as it is in its water (data/morfologia/esculturas.ts): big head, tadpole body, loose pink-grey skin.
    const cuerpo = new CuerpoEsculpido(f, ESCULTURA_BORRON);
    return { f, root: f.root, cuerpo, animar: (t: number) => (f.animar("calma", t), cuerpo.update()) };
  })();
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
  /** D9 (T128): the adult horseshoe crab and what it is doing (domain/limulo-fondo.ts). */
  private limulo?: { readonly f: FiguraMorfologica; readonly L: number; readonly alto: number; estado?: EstadoLimuloFondo };
  readonly debug: { readonly fondo: FondoHadal; readonly vida: FaunaHadal; readonly guardian: IchthyotitanVista; readonly nidoBorron: NidoBorron; readonly limulo: () => EstadoLimuloFondo | undefined };

  constructor(private readonly host: CompuertaEscenaHost, private readonly c: CompuertaS2) {
    const s = this.scene;
    this.sub = limitingFactor(!host.aNado);
    s.background = new THREE.Color(0x000000);
    s.fog = new THREE.FogExp2(0x000000, 0.011);
    // Lo poco que se ve sin focos: nada; una luz casi nula para que las siluetas no sean agujeros (nuestro).
    s.add(new THREE.HemisphereLight(0x0a1622, 0x000000, 0.05));
    s.add(this.pleno);
    s.add(this.fondo(), this.compuerta(), this.chimeneas(), this.xenofioforos(), this.carrona(), this.emblema());
    s.add(this.guardian.root, this.borron.root, this.nidoBorron.root);
    {
      const R = this.guardian.ronda;
      host.camera.far = Math.max(host.camera.far, R.radio + R.largo + 1000);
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
      this.nado = new NadoFondo(alturaFosa, FOSA.compuerta.x, alturaFosa(FOSA.compuerta.x, FOSA.compuerta.z) + 4, FOSA.compuerta.z + 6, this.yaw, host.marchas);
      this.nadadora.position.set(this.nado.body.x, this.nado.body.y, this.nado.body.z);
      this.prev.copy(this.nadadora.position);
      this.pitch = -0.25;
      s.add(this.nadadora);
    }
    let n = 0;
    const plan = faunaHadalPlan();
    for (const e of ESPECIES_HADAL) {
      const m = morfologia(e.id)!;
      this.morf.set(e.id, m);
      n += m.esqueleto.length * (plan.get(e.id) ?? 0);
    }
    this.pool = new PoolMorfologico("fauna-hadal", n + 8, 16);
    s.add(this.pool.opacos, this.pool.alas);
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
    host.walker.camera = host.camera;
    this.say(host.aNado ? `${c.cruzar}, a nado: «Abismo» (pasivo) te deja respirar el agua y aguantar la presión y el frío; tu «Luz» sale de tus ojos y «Ecovisión» ve por eco (en los hechizos, con sus ranges). Nadas como en la nave: A sube, X baja, L y R las marchas; el Mapa, en «−».` : `${c.cruzar}: oscuridad total. Te ven tus focos. A sube, X baja; el Mapa, en «−».`, 7);
    // T108 (D138): from the ship's Mapa, on to the place she chose.
    this.hacia = sitiosFondo().find((q) => q.id === host.destino && q.id !== "compuerta");
    if (this.hacia && !this.teletransporte()) this.say(`Hacia: ${this.hacia.nombre}. Toca el joystick para nadar por tu cuenta.`, 5);
    this.debug = { fondo: this, vida: this.vida, guardian: this.guardian, nidoBorron: this.nidoBorron, limulo: () => this.limulo?.estado };
  }

  // ── El sitio ──
  private fondo(): THREE.Mesh {
    const W = 2 * (FOSA.fondoHalfX + 360);
    const D = 2 * (FOSA.fondoHalfZ + 440);
    const g = new THREE.PlaneGeometry(W, D, 220, 120);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = alturaFosa(x, z);
      pos.setY(i, y);
      // Sedimento gris pardo en el fondo; roca oscura en las paredes.
      const k = Math.min(1, y / 30);
      const n = 0.85 + 0.15 * Math.sin(x * 0.3 + z * 0.23);
      col.set([(0.3 - 0.14 * k) * n, (0.28 - 0.13 * k) * n, (0.24 - 0.11 * k) * n], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
    m.name = "fosa-fondo";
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

  /** Las chimeneas: oscuras, con su tapete blanco de bacterias y un brillo rojo débil en la boca (White et al. 2002). */
  private chimeneas(): THREE.Group {
    const g = new THREE.Group();
    g.name = "fosa-chimeneas";
    const roca = new THREE.MeshStandardMaterial({ color: 0x2c2824, roughness: 0.95 });
    const tapete = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 1 });
    const boca = new THREE.MeshBasicMaterial({ color: 0x5a1606, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const humo = new THREE.MeshBasicMaterial({ color: 0x0c0c0c, transparent: true, opacity: 0.45, depthWrite: false });
    for (const ch of FOSA.chimeneas) {
      const y0 = alturaFosa(ch.x, ch.z);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.2, ch.alto, 8), roca);
      m.position.set(ch.x, y0 + ch.alto / 2, ch.z);
      g.add(m);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), boca);
      b.position.set(ch.x, y0 + ch.alto + 0.2, ch.z);
      g.add(b);
      const l = new THREE.PointLight(0xff3a10, 0.8, 9, 2);
      l.position.copy(b.position);
      g.add(l);
      this.chimLuz.push(l);
      const p = new THREE.Mesh(new THREE.ConeGeometry(3, 18, 8, 1, true), humo);
      p.rotation.x = Math.PI;
      p.position.set(ch.x, y0 + ch.alto + 9, ch.z);
      g.add(p);
      const t = new THREE.Mesh(new THREE.CircleGeometry(9, 16), tapete);
      t.rotation.x = -Math.PI / 2;
      t.position.set(ch.x, y0 + 0.15, ch.z);
      g.add(t);
    }
    return g;
  }

  /** El volcán en la pared del arco, con lava al rojo que sale de su boca y se apaga en almohadillas (West Mata 2009). */
  private volcan(): { g: THREE.Group; luz: THREE.PointLight } {
    const g = new THREE.Group();
    g.name = "fosa-volcan";
    const V = FOSA.volcan;
    const y0 = alturaFosa(V.x, V.z) - 10;
    const cono = new THREE.Mesh(new THREE.ConeGeometry(V.r, V.alto, 18, 6, true), new THREE.MeshStandardMaterial({ color: 0x1c1a1a, emissive: 0x1a0400, roughness: 1, flatShading: true, fog: false }));
    cono.position.set(V.x, y0 + V.alto / 2, V.z);
    g.add(cono);
    const cima = y0 + V.alto;
    // La lava: almohadillas que brillan rojas y naranjas en la boca y por la ladera hacia la fosa.
    // Por la ladera que mira a la fosa (+z), como un río de almohadillas.
    for (let i = 0; i < 40; i++) {
      const u = i / 40;
      const a = 0.35 + Math.sin(i * 2.3) * 0.22;
      const y = cima - 1 - u * V.alto * 0.75;
      const rho = (V.r * (cima - y)) / V.alto + 1;
      // Sin niebla: su luz se ve de lejos en el agua negra (la del agua la apaga despacio; nuestro, para encontrarlo).
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(0.02 + 0.05 * ((i * 0.37) % 1), 1, 0.45 - 0.25 * u), fog: false });
      this.lava.push(mat);
      const p = new THREE.Mesh(new THREE.SphereGeometry(3.2 - u * 1.4, 10, 8), mat);
      p.scale.y = 0.55;
      p.position.set(V.x + Math.sin(a) * rho, y, V.z + Math.cos(a) * rho);
      g.add(p);
    }
    const luz = new THREE.PointLight(0xff3008, 3000, 220, 1.2);
    luz.position.set(V.x, cima + 6, V.z);
    g.add(luz);
    return { g, luz };
  }

  /** Los xenofióforos: protistas gigantes, bultos frágiles sobre el sedimento. */
  private xenofioforos(): THREE.InstancedMesh {
    const n = XENOFIOFOROS.n;
    const m = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xb8a88c, roughness: 1, flatShading: true }), n);
    const M = new THREE.Matrix4();
    const s = XENOFIOFOROS.tamM.value * 2;
    for (let i = 0; i < n; i++) {
      const a = i * 2.399963;
      const r = 8 + 110 * Math.sqrt((i * 0.618034) % 1);
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r * 0.8;
      M.compose(new THREE.Vector3(x, alturaFosa(x, z) + s * 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 0.7, 0)), new THREE.Vector3(s, s * 0.6, s));
      m.setMatrixAt(i, M);
    }
    m.name = "xenofioforos";
    return m;
  }

  /** La carroña que cayó: un pez muerto en el sedimento, donde acuden los anfípodos. */
  /**
   * T101 (D130): el emblema del 2, el cangrejo herradura adulto, a la escala común de los emblemas (×776: 466 m), medio
   * enterrado en el sedimento contra la pared del antearco, la cabeza hacia la compuerta (salió por ella de la nave).
   */
  private emblema(): THREE.Object3D {
    const f = new FiguraMorfologica(morfologia("limulus")!);
    const L = adultoLimulo();
    f.root.scale.setScalar(L);
    const x = EMBLEMA_HADAL.x;
    const z = EMBLEMA_HADAL.z;
    f.root.position.set(x, alturaFosa(x, z) - 0.04 * L, z);
    f.root.rotation.order = "YXZ";
    f.root.rotation.y = Math.PI / 2;
    f.aplicar(pose(f.m, "calma", 0));
    f.root.name = "emblema-limulo-adulto";
    // Its height (m), to turn it over about its middle when it swims upside down.
    const alto = new THREE.Box3().setFromObject(f.root).getSize(new THREE.Vector3()).y;
    this.limulo = { f, L, alto };
    this.moverLimulo();
    return f.root;
  }

  /** D9 (T128): the adult ploughs, eats, buries itself, rests, comes out, swims upside down back and rights itself with its telson (domain/limulo-fondo.ts). */
  private moverLimulo(): void {
    const l = this.limulo;
    if (!l) return;
    const e = limuloEn(this.t);
    l.estado = e;
    // Upside down it turns about its middle: lifted by its height as it turns.
    const y = alturaFosa(e.x, e.z) - e.hundido * l.L + e.alto + l.alto * 0.5 * (1 - Math.cos(e.vuelta));
    l.f.root.position.set(e.x, y, e.z);
    l.f.root.rotation.set(0, e.rumbo, e.vuelta);
    l.f.animar(e.gesto, this.t, e.acto === "nadar" ? 1.6 : 1);
  }

  private carrona(): THREE.Mesh {
    const g = new THREE.CapsuleGeometry(0.5, 2.6, 4, 10);
    g.rotateZ(Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x9a8a88, roughness: 0.8 }));
    m.scale.set(1, 0.7, 0.9);
    m.position.set(FOSA.carrona.x, alturaFosa(FOSA.carrona.x, FOSA.carrona.z) + 0.3, FOSA.carrona.z);
    m.name = "fosa-carrona";
    return m;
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
    u.append(this.hud, this.hechizosEl, this.toast, this.hoja);
    this.host.root.appendChild(u);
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
<p><b>La cadena.</b> Todo viene de arriba: la nieve marina y la carroña.</p><ul>${fauna}</ul>
<p><b>El emblema del santuario 2.</b> Contra la pared del antearco, medio enterrado, el cangrejo herradura adulto (${LIMULO.latin}): se gestó en el agujero negro de la nave, creció muda a muda en su criadero del fondo de la nave y salió por esta compuerta ya crecido, como los adultos de verdad dejan sus aguas de cría por mar abierto; aquí mide ${fmt(adultoLimulo())} m (60 cm de verdad, ×${ESCALA_EMBLEMA} como todos los emblemas). Dentro de la nave vive en su forma humana. Su sangre es azul; cada año se sangran ~${fmt(LIMULO.sangradosAlAno)} para el LAL y muere entre el ${Math.round(LIMULO.muerenMin * 100)} y el ${Math.round(LIMULO.muerenMax * 100)} % (ASMFC).</p>
<p>Xenofióforos sobre el sedimento: protistas gigantes, no animales. El pez más hondo visto: ${fmt(RECORD_PEZ.value)} m (otra fosa).</p>
<p><small>${L.chimeneas.source}<br>${L.lava.source}<br>${L.bioluminiscencia.source}<br>${L.infrarrojo.source}<br>${ECO.cachalote.source}<br>${ECO.delfin.source}<br>${ECO.sonidoAgua.source}<br>${FOSA.source}</small></p>` };
  }


  // ── Cada fotograma ──
  /** H4: con «Fondo iluminado» la fosa se ve entera (luz plena, niebla 20 veces más clara, fondo azul oscuro). */
  private iluminar(on: boolean): void {
    if (this.pleno.visible === on) return;
    this.pleno.visible = on;
    const fog = this.scene.fog as THREE.FogExp2;
    fog.density = on ? 0.0006 : 0.011;
    fog.color.setHex(on ? 0x0b2236 : 0x000000);
    (this.scene.background as THREE.Color).setHex(on ? 0x0b2236 : 0x000000);
  }

  frame(dt: number): void {
    this.iluminar(settings.value.fondoIluminado);
    this.t += dt;
    const w = this.host.walker;
    const look = w.look(dt);
    this.yaw += look.yaw;
    this.pitch = Math.max(-1.1, Math.min(0.9, this.pitch + look.pitch));
    const mv = w.move();
    const nado = !!this.host.aNado;
    const sub = nado ? this.nadadora : this.sub.group;
    // T119: the submarine at the ship's gears too (a nado, `NadoFondo` takes them itself).
    let v = nado ? IR_NADO_MS : LIMITING_FACTOR.juego * this.host.ritmo("agua");
    // T108: going to a place of the Mapa: she heads to it by herself (×3 while «Ir» lasts: nuestro, like the ship's
    // flights), until she is at its edge or touches the stick.
    let adelante = mv.forward;
    let yendo = false;
    const h = this.hacia;
    if (h && (mv.forward || mv.right || this.sube)) this.hacia = undefined;
    else if (h) {
      const dx = h.x - sub.position.x;
      const dz = h.z - sub.position.z;
      const d = Math.hypot(dx, dz);
      if (d < h.r + 4) {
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
    if (this.nado && !yendo) {
      // T117 (D154): a nado, la física de nado de la nave (mirar arriba o abajo la sube o la baja), A/X en vertical.
      const b = this.nado.paso(dt, { forward: mv.forward, right: mv.right, yaw: this.yaw, pitch: this.pitch, sube: this.sube });
      sub.position.set(b.x, b.y, b.z);
    } else if (this.nado) {
      const p = this.nado.body;
      const b = this.nado.poner(p.x + fx * v * dt, Math.max(p.y, alturaFosa(p.x, p.z) + 3), p.z + fz * v * dt);
      sub.position.set(b.x, b.y, b.z);
    } else {
      // Adelante (fx, fz) y a su derecha (−fz, fx).
      sub.position.x += (fx * adelante - fz * mv.right) * v * dt;
      sub.position.z += (fz * adelante + fx * mv.right) * v * dt;
      sub.position.y += this.sube * v * 0.6 * dt;
      const lim = { x: FOSA.fondoHalfX + 200, z: FOSA.fondoHalfZ + 200 };
      sub.position.x = Math.max(-lim.x, Math.min(lim.x, sub.position.x));
      sub.position.z = Math.max(-lim.z, Math.min(lim.z, sub.position.z));
      sub.position.y = Math.max(alturaFosa(sub.position.x, sub.position.z) + 0.2, Math.min(TECHO_FONDO_M, sub.position.y));
    }
    // La figura mira a +z con rumbo 0; el submarino, a −z.
    sub.rotation.y = nado ? this.yaw + Math.PI : this.yaw;
    const vel = sub.position.distanceTo(this.prev) / Math.max(dt, 1e-6);
    this.prev.copy(sub.position);
    if (nado) {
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
    this.luz.update(nado && luz?.tipo === "luz", ojos, this.yaw, this.pitch, luz?.tipo === "luz" ? { intensidad: luz.intensidad ?? 1, alcanceM: luz.radioM, verOjos: !this.primera } : {});
    // D10: la Ecovisión, desde ella (o el submarino): el terreno de la fosa y sus animales.
    const eco = activos.find((h) => h.id === ECOVISION.id)?.efecto;
    this.eco.update(dt, eco?.tipo === "eco", nado ? ojos : sub.position, eco?.tipo === "eco" ? eco : { alcanceM: 150 }, { suelo: alturaFosa, seres: () => this.ecoSeres() });
    this.pintarHechizos(activos);
    // La cámara, detrás y encima (T117: o en sus ojos, con la Vista en primera persona).
    const cam = this.host.camera;
    const cp = Math.cos(this.pitch);
    // T119 (D157): the ship's view (first person by default), from her eyes or the submarine's dome.
    if (this.primera) {
      const ojo = nado ? { atras: -0.4, arriba: 0.3 } : { atras: -2.4, arriba: 1.6 };
      cam.position.set(sub.position.x - fx * ojo.atras, sub.position.y + ojo.arriba, sub.position.z - fz * ojo.atras);
    } else {
      const atras = nado ? ATRAS_NADO : ATRAS;
      const lado = nado ? 0.8 : LADO_CAM;
      cam.position.set(sub.position.x - fx * atras * cp - fz * lado, sub.position.y + (nado ? ARRIBA_NADO : ARRIBA) - Math.sin(this.pitch) * atras, sub.position.z - fz * atras * cp + fx * lado);
    }
    cam.position.y = Math.max(cam.position.y, alturaFosa(cam.position.x, cam.position.z) + 0.5);
    const o = this.primera ? cam.position : sub.position;
    cam.lookAt(o.x + fx * 24 * cp, o.y + Math.sin(this.pitch) * 24, o.z + fz * 24 * cp);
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
    // La lava late; las chimeneas parpadean apenas.
    const k = 0.75 + 0.25 * Math.sin(this.t * 1.7) * Math.sin(this.t * 0.6 + 1);
    this.lavaLuz.intensity = 120 * k;
    this.lava.forEach((m, i) => m.color.setHSL(0.02 + 0.04 * ((i * 0.37) % 1), 1, (0.34 + 0.16 * Math.sin(this.t * 2 + i)) * (1 - i / 70)));
    this.chimLuz.forEach((l, i) => (l.intensity = 0.7 + 0.2 * Math.sin(this.t * 5 + i * 2)));
    // La fauna.
    this.vida.paso(dt, dt * DIA_POR_S, this.t);
    this.guardian.update(this.t);
    this.borron.animar(this.t);
    this.nidoBorron.update(this.t);
    this.moverLimulo();
    this.pool.empezar(cam.position, 0);
    for (const q of this.vida.nadadores()) {
      const m = this.morf.get(q.especie)!;
      const tq = Math.round(((q.tt % CICLO) / CICLO) * FPS * CICLO) / FPS;
      let key = `${q.especie}|${q.gesto}|${tq}`;
      if (!this.pool.tiene(key) && this.pool.nuevas >= NUEVAS) key = `${q.especie}|${q.gesto}|0`;
      const y = q.y + alturaFosa(q.x, q.z);
      this.pool.ponerPose(m, key, () => pose(m, q.gesto, tq), q.x, y, q.z, q.yaw, m.largo.valor * escalaHadal(q.especie) * q.talla);
    }
    this.pool.terminar();
    // El HUD: la profundidad, la presión y la compuerta.
    const prof = FOSA.profundidad.value - sub.position.y;
    const dg = Math.hypot(sub.position.x - FOSA.compuerta.x, sub.position.z - FOSA.compuerta.z);
    this.hud.innerHTML = `<b>Fosa de las Sandwich del Sur</b><br>${fmt(prof)} m · ${fmt(presionBar(prof))} bar · ${FOSA.aguaC.toLocaleString("es-ES")} °C<br>${nado ? "A nado" : "DSV Limiting Factor"} · compuerta a ${fmt(dg)} m`;
    const cerca = dg < VOLVER_M && sub.position.y < 30;
    if (cerca !== this.cerca) {
      this.cerca = cerca;
      RootMenu.interact(cerca ? { icon: "⤓", label: nado ? "Compuerta: volver nadando a la nave" : "Compuerta: volver a la nave", word: "Volver", onClick: () => this.host.exit() } : undefined);
    }
    if (this.toastS > 0) {
      this.toastS -= dt;
      if (this.toastS <= 0) this.toast.style.opacity = "0";
    }
  }

  /** D10: los animales del fondo para la Ecovisión: dónde están, su largo y hacia dónde apuntan. */
  private ecoSeres(): EcoBlanco[] {
    const vida: EcoBlanco[] = this.vida.nadadores().map((q) => {
      const m = this.morf.get(q.especie)!;
      return { x: q.x, y: q.y + alturaFosa(q.x, q.z), z: q.z, largo: m.largo.valor * escalaHadal(q.especie) * q.talla, yaw: q.yaw };
    });
    // H6 (Berón 2026-12-15: «no he visto que el eco coloque las luces en el emblema ni en el protector»): el pez borrón y el
    // Ichthyotitan, con el eco sobre su cuerpo entero (su malla).
    const p = new THREE.Vector3();
    const ecos: (readonly [THREE.Object3D, number])[] = [[this.borron.root, PEZ_BORRON.largo.valor * ESCALA_EMBLEMA], [this.guardian.root, this.guardian.ronda.largo]];
    // T128: the horseshoe crab and the blobfish's young too.
    if (this.limulo) ecos.push([this.limulo.f.root, this.limulo.L]);
    if (this.nidoBorron.criaRoot.visible) ecos.push([this.nidoBorron.criaRoot, Math.max(4, this.nidoBorron.criaRoot.scale.x)]);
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
    RootMenu.interact(undefined);
    this.host.walker.moveTag(undefined);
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

  /** T117 (D154): el Mapa, dentro del fondo: hacia uno de sus sitios (la compuerta incluida), como al llegar. */
  ir(sitio: string): boolean {
    const q = sitiosFondo().find((x) => x.id === sitio);
    if (!q) return false;
    this.hacia = q;
    if (!this.teletransporte()) this.say(`Hacia: ${q.nombre}. Toca el joystick para nadar por tu cuenta.`, 4);
    return true;
  }

  /**
   * A4 (Berón 2026-12-14: «se teletransportaban en la entrada»): by teleport, the Mapa's place is reached at once, at its
   * edge on her side, facing it; otherwise she heads there by herself (`hacia`).
   */
  private teletransporte(): boolean {
    const q = this.hacia;
    if (!q || settings.value.taskTravel !== "teletransporte") return false;
    const yo = (this.host.aNado ? this.nadadora : this.sub.group).position;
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

  /** T119 (D157): the ship's Vista (first person by default; Vista on the pad changes it, here and on board). */
  private get primera(): boolean {
    return !this.host.terceraPersona();
  }

  /** Para las pruebas en vivo: pone el submarino (T105: o a ella, a nado) en (x, y, z) mirando `yaw`. */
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
