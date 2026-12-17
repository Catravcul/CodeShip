import * as THREE from "three";
import { GLOBE } from "@modules/sanctuary-one/data/globo";
import { BASE, CAPS_OUT, CAP_RING, LOBES, RECORRIDO_ANACONDA, TOWERS, WATER_Y, isCoast, isGlacier, lobeRadius } from "@modules/sanctuary-one/data/site";
import { CANALES } from "@modules/sanctuary-one/data/viajes";
import { trunkHalfOf } from "@modules/sanctuary-one/data/paso";
import { TRUNK_ROOT_Y } from "@modules/sanctuary-one/data/layout";
import { DRIFT, landscape } from "@modules/sanctuary-one/data/paisaje";
import { DERIVA, VARADO, bergHalf } from "@modules/sanctuary-one/data/iceberg";
import { ML_ADULTO } from "@modules/sanctuary-one/domain/pulpo";
import { BAILE_COBRA, DIBUJO, LOMO, NADA_ANACONDA, aOrilla, alzaAnaconda, anchoA, anilloDesde, ondulaAnaconda, asomarse, bailaCobra, escalaAnaconda, giroDentro, holguraRadio, llevar, lomoPisos, radioLibre, tamanoAnaconda, usoGlobo, type Obstaculo, type P3, type PuntoLomo, type PulpoCerca, type TareaAnaconda } from "@modules/sanctuary-one/domain/anaconda";
import { ANACONDA, CABEZA_ANCHO, esqueletoAnaconda, grosorEn, proporcionesAnaconda } from "@modules/fauna/data/morfologia/anaconda";
import { DIAS, proporciones } from "@modules/fauna/data/morfologia/pulpo";
import { TREE } from "@modules/aerial-sanctuary/data/facts";
import type { Floor } from "@modules/aerial-sanctuary/domain/walk";
import { FiguraMorfologica } from "./morfologia";
import { caraDeFigura, type CaraExpresiva } from "./cara-expresiva";

/**
 * The anaconda of sanctuary 1 (domain/anaconda.ts): there before the octopus, grown up (T39, D26), her head as wide as
 * the grown octopus' head (T40): 3,6 km long and 160 m thick. Her head is the morphology library's (its skull, jaw,
 * eyes, nostrils and stripes); her body, a smooth tube along the way of her head, olive with black blotches and a yellow
 * belly (the library's colours), under the water but for the top of her back (D30: `LOMO`), where one walks and rides.
 *
 * Her day (T40, D28): by day her head in the globe, level, swaying like a dancing snake, when the globe is free (it goes
 * in down the widest channel between the caps and up the nozzle); at dusk she swims round the glacier and the caps; at
 * night she sleeps with her head on the glacier tongue's shore. She backs out of the globe when the octopus comes to sleep or an
 * octopus egg is in it, and out of the shore when she wakes.
 */
/** Her scale: her head as wide as the grown octopus' head (D26, T40). */
const ESCALA = escalaAnaconda(proporciones(DIAS.adulto).cabeza * ML_ADULTO);
/** The same size in the selva (Berón 2026-12-17: the anaconda moves there; src/selva.ts). */
export const ESCALA_ANACONDA = ESCALA;
/** The way's points, m apart. */
const PASO = 2;
/** How fast she swims (domain/anaconda.ts NADA_ANACONDA; also her guard, fauna/application/guardias.ts). */
const NADA = NADA_ANACONDA;
/** Her body's rings, m apart, and the sides of each. */
const ANILLO_M = 8;
const LADOS = 18;
/**
 * Where round her the sides of each ring are, from the top of her back (degrees each way), but for the pair at the
 * waterline (T47: with 16 even sides the strip of her back out of the water, ~11 m wide, was a ridge ~2 m wide, «una
 * línea»; now a side ends at the waterline on each side of it).
 */
const LADO_GRADOS = [22, 45, 70, 95, 120, 145, 165];
const PIEL = new THREE.Color(ANACONDA.paleta["piel"]!);
const MANCHA = new THREE.Color(ANACONDA.paleta["mancha"]!);
const VIENTRE = new THREE.Color(ANACONDA.paleta["vientre"]!);
/** Her way (T47, D37): the circle round the tree-buildings (data/site.ts). */
const RING = RECORRIDO_ANACONDA;
/** O10: how far off her ring (m) her S fades out (into a channel or to the shore), and how much more of her way than her length her body may take up (her S). */
const SALE = 200;
const ATRAS = 1.25;
/** O10: how fast she ducks her raised head as she leaves her ring (s). */
const ZAMBULLE_S = 1;

/**
 * On the glacier tongue or its ice-free coast (K8; K6: the land island until then), where she lays her head at night:
 * she stops at the first shore, ice or rock, and never swims through the coast's ground.
 */
const enGlaciar = (x: number, z: number): boolean => LOBES.some((l, i) => l.r > 0 && (isGlacier(l) || isCoast(l)) && Math.hypot(x - l.x, z - l.z) < lobeRadius(l, i, x, z));
const enHielo = (x: number, z: number): boolean => LOBES.some((l, i) => l.r > 0 && Math.hypot(x - l.x, z - l.z) < lobeRadius(l, i, x, z));
/** Her half-width `hondo` m under the top of her back (her thickest), m. */
const medioA = (hondo: number): number => {
  const t = tamanoAnaconda(ESCALA);
  return anchoA(t.grosor / 2, hondo + LOMO) / 2;
};
/**
 * What stands in her way from her circle in to the caps (T47): each tree's base and trunk (its trunk's water goes down to
 * TRUNK_ROOT_Y) and the two icebergs (their keels; the drifting one all along its way), as circles that take in her
 * half-width at their depth.
 */
const OBSTACULOS: readonly Obstaculo[] = (() => {
  const out: Obstaculo[] = [];
  for (const t of TOWERS) out.push({ x: t.x, z: t.z, r: (trunkHalfOf(t) + TREE.wall.value + BASE.walk) * Math.SQRT2 + medioA(-TRUNK_ROOT_Y) });
  const v = landscape().find((q) => q.model === VARADO.id);
  if (v) out.push({ x: v.x, z: v.z, r: bergHalf(VARADO) + medioA(VARADO.keel) });
  for (let k = 0; k <= 8; k++) out.push({ x: DRIFT.a.x + ((DRIFT.b.x - DRIFT.a.x) * k) / 8, z: DRIFT.a.z + ((DRIFT.b.z - DRIFT.a.z) * k) / 8, r: bergHalf(DERIVA) + medioA(DERIVA.keel) });
  return out;
})();
/** How clear (m) her way in from her circle must be of them. */
const MARGEN = 20;
/**
 * The channel between the caps she goes in by: of those whose way in from her circle is clear of the trees and the
 * icebergs, the widest (its narrowest free width, measured across it).
 */
const CANAL = (() => {
  let best = CANALES[0] ?? 0;
  let ancho = -1;
  for (const c of CANALES) {
    const a = (c * Math.PI) / 180;
    if (holguraRadio(a, RING, CAPS_OUT, OBSTACULOS) < MARGEN) continue;
    let w = Infinity;
    for (let r = 120; r < CAPS_OUT + 20; r += 10) {
      let d = 0;
      while (d < 80 && !enHielo(r * Math.cos(a) - Math.sin(a) * d, r * Math.sin(a) + Math.cos(a) * d)) d += 1;
      let e = 0;
      while (e < 80 && !enHielo(r * Math.cos(a) + Math.sin(a) * e, r * Math.sin(a) - Math.cos(a) * e)) e += 1;
      w = Math.min(w, d + e);
    }
    if (w > ancho) {
      ancho = w;
      best = c;
    }
  }
  return (best * Math.PI) / 180;
})();
/**
 * Where she lays her head at night: on the glacier tongue's shore (K6; the island's until then), in along the clear
 * radius of her circle nearest to its middle
 * (CAP_RING; the tree «produccion» stands right off it).
 */
const GLACIAR = (() => {
  const meta = ((CAP_RING["Glaciar"]?.a ?? 210) * Math.PI) / 180;
  return radioLibre(meta, RING, CAPS_OUT, OBSTACULOS, MARGEN) ?? meta;
})();
/** How far under the floating sphere's bottom her back stays while she waits for the newborn (half a layer), m. */
/**
 * O8: her way in to wait under the water: the way she would rear up by (`asomarse`), but only its level part, along the
 * channel to under the sphere's axis (up to where it starts to rise), going down `hondo` m smoothly over its second half.
 */
function viaSumergida(via: readonly P3[], y: number, hondo: number): P3[] {
  const fin = via.findIndex((q) => q.y > y + 0.5);
  const llano = via.slice(0, fin < 0 ? via.length : fin);
  const n = llano.length;
  return llano.map((q, i) => {
    const u = Math.max(0, Math.min(1, (i / Math.max(1, n - 1) - 0.5) * 2));
    return { ...q, y: q.y - hondo * u * u * (3 - 2 * u) };
  });
}
/** O8: how deep under the water she waits for the newborn piglet (share of her girth her back goes under; nuestro). */
const SUMERGIDA = 0.3;
/** Her head's pitch at most (rad): about level whatever her neck does. */
const CABECEO = 0.3;
/**
 * Where she rears up the nozzle (T47): her back rises EJE m behind its axis, so her body, under her back (her half-width
 * there, 40–66 m), rises on it; and her back turns up from the water with radius CURVA, as wide as the nozzle lets it
 * (her body round it, on the outside of the turn, then turns with ~100 m: it was 24, the same for her back as for her
 * body, which folded there), m.
 */
const EJE = 55;
/** K9: the globe's nozzle (r 113 m) is gone; the same turn up as it let her make (113 − 16 − EJE), m. */
const CURVA = 42;
/** The least radius of her neck's S and its bend to level (her neck, ~45–60 m thick at the half, has its far side ~2 half-thicknesses inside them), m. */
const DOBLEZ = 130;
/** How far in from the ring's centre she leaves the channel's radius for the nozzle (room to turn round for it and up), m. */
const ADENTRO = 200;
/** The radius of her turn in from her circle (T47: twice her thickness, so her body never folds in it), m, and how far before the radius she goes in by she starts it (rad). */
const GIRO = 160;
const ANTES = giroDentro(RING.r, GIRO);

/** The sea's colour (s1-models.ts, the opaque sea of sanctuary 1). */
const MAR = new THREE.Color(0x1d4f6b);
/** The light centre of her flank ocelli (the library's orange, paler: «light-centered», DIBUJO). */
const OCELO = new THREE.Color(ANACONDA.paleta["naranja"]!).lerp(VIENTRE, 0.5);
/** How much water (m along the line of sight) dims her to the sea's colour by 1/e; the film of water right at the top. */
const TURBIDEZ = 45;
const PELICULA = 0.2;

/**
 * Her body (and head) seen through the sea (T47, D37: «sobre el agua se ve su cabeza y una línea que parece representar su
 * cuerpo»): sanctuary 1's sea is opaque, so all one saw of her was the strip of her back out of the water. Seen from
 * above the water, what of her is under it is drawn at the depth where the line of sight meets the surface (just in
 * front of the sea), and the more water there is along that line the more it takes the sea's colour and light (lit as
 * the sea is, from above): the top of her body clear, her flanks fading into the deep. Her pattern (`DIBUJO`, when
 * `largo` is given: her tube) is drawn on her skin: the blotches of her back, the ocelli of her flanks, her yellow belly.
 * From under the water, as anything else.
 */
function bajoElAgua<M extends THREE.MeshLambertMaterial | THREE.MeshStandardMaterial>(mat: M, largo?: number): M {
  const dibujo = largo !== undefined;
  mat.customProgramCacheKey = () => `anaconda-agua-${dibujo ? 1 : 0}-${mat.type}`;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms["uAgua"] = { value: WATER_Y };
    sh.uniforms["uMar"] = { value: MAR };
    sh.uniforms["uPiel"] = { value: PIEL };
    sh.uniforms["uMancha"] = { value: MANCHA };
    sh.uniforms["uVientre"] = { value: VIENTRE };
    sh.uniforms["uOcelo"] = { value: OCELO };
    sh.uniforms["uPaso"] = { value: (largo ?? 1) / DIBUJO.manchas };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vMundo;${dibujo ? "\nattribute vec3 piel;\nvarying vec3 vPiel;" : ""}`)
      .replace("#include <project_vertex>", `#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;${dibujo ? "\nvPiel = piel;" : ""}`);
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vMundo;
uniform float uAgua;
uniform vec3 uMar;
float kAgua = 0.0;
${dibujo ? "varying vec3 vPiel;\nuniform vec3 uPiel; uniform vec3 uMancha; uniform vec3 uVientre; uniform vec3 uOcelo; uniform float uPaso;" : ""}`,
      )
      .replace(
        "#include <logdepthbuf_fragment>",
        `#include <logdepthbuf_fragment>
#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
if (cameraPosition.y > uAgua && vIsPerspective != 0.0) {
  // All of her a hair in front (also what of her is out of the water: else, by the waterline, her deep side seen through
  // the water won over her side just out of it), and what is under the water at the surface, in her own order.
  float w = vFragDepth - 1.0;
  float ws = vMundo.y < uAgua ? w * (cameraPosition.y - uAgua) / (cameraPosition.y - vMundo.y) : w;
  gl_FragDepth = log2(1.0 + max(0.01, ws * (1.0 - 2e-4) - 0.02 + (w - ws) * 4e-6)) * logDepthBufFC * 0.5;
}
#endif`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
${
  dibujo
    ? `{
  vec2 cs = normalize(vPiel.yz + vec2(1e-6));
  float ang = atan(cs.x, cs.y);
  float fila = ang >= 0.0 ? 0.0 : 0.5;
  float u = fract(vPiel.x / uPaso + fila) - 0.5;
  float u2 = fract(vPiel.x / uPaso + fila + 0.5) - 0.5;
  vec3 c = uPiel;
  float a = abs(ang);
  if (a > 2.25) {
    c = uVientre;
    if (length(vec2((a - 2.7) / 0.22, u2 / 0.12)) < 1.0) c = uMancha;
  }
  if (length(vec2((a - 0.34) / 0.42, u / 0.3)) < 1.0) c = uMancha;
  float e = length(vec2((a - 1.5) / 0.3, u2 / 0.19));
  if (e < 1.0) c = e < 0.5 ? uOcelo : uMancha;
  diffuseColor.rgb = c;
}`
    : ""
}
if (cameraPosition.y > uAgua && vMundo.y < uAgua) {
  float t = (cameraPosition.y - uAgua) / (cameraPosition.y - vMundo.y);
  kAgua = ${PELICULA.toFixed(2)} + ${(1 - PELICULA).toFixed(2)} * (1.0 - exp(-length(vMundo - cameraPosition) * (1.0 - t) / ${TURBIDEZ.toFixed(1)}));
  diffuseColor.rgb = mix(diffuseColor.rgb, uMar, kAgua);
}`,
      )
      .replace(
        "#include <fog_fragment>",
        `#ifdef USE_FOG
{
  // Fogged as far as the surface it is seen through, as the sea there (else her deep side showed paler than the sea).
  float fd = vFogDepth;
  if (cameraPosition.y > uAgua && vMundo.y < uAgua) fd *= (cameraPosition.y - uAgua) / (cameraPosition.y - vMundo.y);
  #ifdef FOG_EXP2
  float fogFactor = 1.0 - exp(-fogDensity * fogDensity * fd * fd);
  #else
  float fogFactor = smoothstep(fogNear, fogFar, fd);
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
}
#endif`,
      )
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = normalize(mix(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), kAgua));");
  };
  return mat;
}

type Modo = "anillo" | "entra" | "asomada" | "sale" | "orilla" | "dormida" | "despierta";

const angulo = (p: P3): number => Math.atan2(p.z - RING.z, p.x - RING.x);
/** How far ahead (anticlockwise) angle b is from a, rad [0, 2π). */
const delante = (a: number, b: number): number => (((b - a) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

export class AnacondaVista {
  private readonly fig: FiguraMorfologica;
  /** O14: her face (fauna/domain/expresion.ts): at play dancing on her ring, glad otherwise. */
  private readonly cara: CaraExpresiva;
  private caraT = 0;
  private readonly tubo: THREE.Mesh;
  private readonly pos: Float32Array;
  /** Her head's way: points PASO m apart (the line of the top of her back); her snout at `h` (an index), her body behind it. */
  private camino: P3[] = [];
  private h = 0;
  private modo: Modo = "anillo";
  /** K2: what she went in by the channel for: her head in the globe (no more in her day) or to receive the newborn pig. */
  private por: TareaAnaconda = "globo";
  /** Where she left the ring (the index). */
  private junta = 0;
  /** How far into her cobra dance she is (D83), 0..1. */
  private baile = 0;
  /** O10: how far into raising her head on her ring she is (0..1: she ducks it as she leaves her ring), and its raise now (m). */
  private alzaGanas = 1;
  private alzaAhora = 0;
  /** Her back now and a frame ago (points every PASO m from her snout), for floors and riding. */
  private lomo: PuntoLomo[] = [];
  private lomoAntes: PuntoLomo[] = [];
  /** Her size (m). */
  readonly tam = tamanoAnaconda(ESCALA);
  private readonly hl: number;
  private readonly hh: number;
  private readonly nAnillos: number;
  /** Each ring's sides round her, rad (sin 1 on her back). */
  private readonly th: Float32Array;

  constructor(private readonly root: THREE.Object3D) {
    const p = proporcionesAnaconda(this.tam.real);
    this.hl = p.cabeza * this.tam.largo;
    this.hh = CABEZA_ANCHO * this.tam.grosor * 0.62;
    // Her head: the library's figure, without its body pieces (the tube draws it).
    this.fig = new FiguraMorfologica(ANACONDA);
    this.fig.root.name = "anaconda";
    this.fig.root.rotation.order = "YXZ";
    this.fig.remodelar(esqueletoAnaconda(p));
    for (const m of this.fig.mallas) if (/^(columna|cola|mancha|vientre)-/.test(String(m.userData["hueso"]))) m.visible = false;
    // Her head under the water too, seen through it as her body is (its own materials: the library shares them).
    for (const m of this.fig.mallas) if (m.visible) m.material = bajoElAgua((m.material as THREE.MeshStandardMaterial).clone());
    root.add(this.fig.root);
    this.cara = caraDeFigura(this.fig, { largoM: this.tam.largo });
    // Her body: rings from her nape to her tail.
    this.nAnillos = Math.ceil((this.tam.largo - this.hl) / ANILLO_M) + 1;
    const n = this.nAnillos;
    this.pos = new Float32Array(n * LADOS * 3);
    // Each ring's sides round her (θ, sin θ 1 on her back): the top of her back, the waterline each side of it (her
    // radius less LOMO), the rest (LADO_GRADOS) and her belly.
    this.th = new Float32Array(n * LADOS);
    for (let i = 0; i < n; i++) {
      const r = this.radio(Math.min(this.tam.largo, this.hl + i * ANILLO_M));
      const w = Math.min(15, (Math.acos(Math.max(0, 1 - LOMO / Math.max(r, 0.5))) * 180) / Math.PI);
      const grados = [0, w, -w, ...LADO_GRADOS.flatMap((g) => [g, -g]), 180].map((g) => (((90 + g) % 360) + 360) % 360).sort((a, b) => a - b);
      grados.forEach((g, k) => (this.th[i * LADOS + k] = (g * Math.PI) / 180));
    }
    // Where each vertex is on her skin (m from her snout; round her: cos and sin), for her pattern.
    const piel = new Float32Array(n * LADOS * 3);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < LADOS; k++) {
        const th = this.th[i * LADOS + k]!;
        piel.set([this.hl + i * ANILLO_M, Math.cos(th), Math.sin(th)], (i * LADOS + k) * 3);
      }
    const idx: number[] = [];
    for (let i = 0; i < n - 1; i++)
      for (let k = 0; k < LADOS; k++) {
        const a = i * LADOS + k;
        const b = i * LADOS + ((k + 1) % LADOS);
        idx.push(a, a + LADOS, b, b, a + LADOS, b + LADOS);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute("piel", new THREE.BufferAttribute(piel, 3));
    geo.setIndex(idx);
    this.tubo = new THREE.Mesh(geo, bajoElAgua(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), this.tam.largo));
    this.tubo.name = "anaconda-cuerpo";
    this.tubo.frustumCulled = false;
    root.add(this.tubo);
    // On her ring from the start, her head just past the globe's side.
    // (O10: her way waves, so her body takes up more of it than her length: `ATRAS`.)
    const m = Math.ceil((ATRAS * this.tam.largo) / PASO) + 4;
    const a = Math.atan2(GLOBE.z - RING.z, GLOBE.x - RING.x) + 0.6;
    this.camino = anilloDesde(a - (m * PASO) / RING.r, RING, this.yLomo(), m * PASO + 200, PASO);
    this.h = m;
  }

  /** The figure of her head (for the hooks and the tests). */
  get figura(): FiguraMorfologica {
    return this.fig;
  }
  /** Her snout (the top of her head), world m. */
  get cabeza(): P3 {
    return this.lomo[0] ?? this.punto(0);
  }
  /** O10: how high she has raised her head dancing on her ring now (m; 0, level in the water). */
  get alzada(): number {
    return this.alzaAhora;
  }
  get estado(): Modo {
    return this.modo;
  }
  /** The globe is free of her: her head is not in it nor on its way in or out. */
  get libre(): boolean {
    return this.por !== "globo" || (this.modo !== "entra" && this.modo !== "asomada" && this.modo !== "sale");
  }
  /**
   * K2: where she is on her guard, as its register's clock (fauna/application/guardias.ts: her snout at angle
   * `NADA_ANACONDA · t / r` of her ring), while she swims her ring; undefined elsewhere (in the channel, at the shore).
   */
  get enGuardia(): number | undefined {
    if (this.modo !== "anillo") return undefined;
    const a = ((angulo(this.punto(0)) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    return (a * RING.r) / NADA;
  }
  /** K2: waiting under the floating sphere (K9; the foot of the globe's nozzle until then) for the newborn pig (or on her way there). */
  get recibe(): "va" | "espera" | undefined {
    if (this.por !== "recibe") return undefined;
    return this.modo === "asomada" ? "espera" : this.modo === "entra" ? "va" : undefined;
  }
  /** Her back's line now (points every PASO m from her snout). */
  get lomoAhora(): readonly PuntoLomo[] {
    return this.lomo;
  }

  /** The floors of her back round (x, z) (D30: one walks on it), within `r` m. */
  pisos(x: number, z: number, r = 80): Floor[] {
    const cerca = this.lomo.filter((p) => Math.abs(p.x - x) < r && Math.abs(p.z - z) < r);
    return lomoPisos(cerca, (s) => this.radio(s), WATER_Y, LOMO);
  }
  /** How far she carried what stands on her back at (x, z) since the last frame (D30: one rides her). */
  lleva(x: number, z: number): { x: number; z: number } {
    return llevar({ x, z }, this.lomoAntes, this.lomo, 12);
  }

  /**
   * Each frame: the hour, the octopuses as she sees them, whether an octopus egg is in the globe, the clock (s) and (K2)
   * whether a pig is about to be born or coming down the nozzle (she goes to receive it).
   */
  update(dt: number, t: number, hour: number, pulpos: readonly PulpoCerca[], huevo = false, parto = false): void {
    const tarea = usoGlobo(hour, pulpos, huevo, parto);
    this.mueve(dt, tarea);
    this.baile = this.modo === "asomada" && this.por === "globo" ? Math.min(1, this.baile + dt / BAILE_COBRA.llegada) : Math.max(0, this.baile - dt / BAILE_COBRA.llegada);
    // (Leaving her ring she ducks her raised head back into the water at once: on her way in, only her back shows.)
    this.alzaGanas = this.modo === "anillo" ? Math.min(1, this.alzaGanas + dt / BAILE_COBRA.llegada) : Math.max(0, this.alzaGanas - dt / ZAMBULLE_S);
    this.dibuja(t);
  }

  private yLomo(): number {
    return WATER_Y + LOMO;
  }
  /** Her radius at `s` m from her snout. */
  private radio(s: number): number {
    return (grosorEn(s / this.tam.largo) * this.tam.grosor) / 2;
  }

  private alAnillo(): void {
    const last = this.camino[this.camino.length - 1]!;
    this.camino.push(...anilloDesde(angulo(last), RING, this.yLomo(), 300, PASO).slice(1));
  }

  private mueve(dt: number, tarea: TareaAnaconda): void {
    const v = NADA / PASO;
    const end = this.camino.length - 1;
    switch (this.modo) {
      case "anillo": {
        const aqui = angulo(this.camino[Math.min(end, Math.ceil(this.h))]!);
        const meta = tarea === "globo" || tarea === "recibe" ? CANAL : tarea === "dormir" ? GLACIAR : undefined;
        // At her way's turn (the channel to the globe, or the island at night) she leaves the ring.
        if (meta !== undefined && delante(aqui, meta - ANTES) < (v * dt * PASO * 2) / RING.r + 0.004) {
          this.camino.length = Math.ceil(this.h) + 1;
          this.junta = this.camino.length - 1;
          const a = angulo(this.camino[this.junta]!) + ANTES;
          const alto = GLOBE.centroY + this.hh / 2;
          // O8 (Berón 2026-12-16 17:37: «que la anaconda espere bajo el agua y cuando el lechón caiga le ayude a nadar y salir
          // a la superficie jugando»; before, K11, she reared up under the sphere for it to come down her back): she
          // swims in by the channel to under the sphere's axis and waits there under the water (`SUMERGIDA`), going down
          // little by little along the way in.
          const via =
            tarea === "recibe"
              ? viaSumergida(asomarse(a, RING, GLOBE, this.yLomo(), alto, this.hl, PASO, ADENTRO, CURVA, GIRO, EJE, DOBLEZ), this.yLomo(), SUMERGIDA * this.tam.grosor)
              : tarea !== "dormir"
                ? asomarse(a, RING, GLOBE, this.yLomo(), alto, this.hl, PASO, ADENTRO, CURVA, GIRO, EJE, DOBLEZ)
                : aOrilla(a, RING, enGlaciar, this.yLomo(), 0, this.hh, this.hl, PASO, GIRO);
          this.camino.push(...via.slice(1));
          this.modo = tarea === "dormir" ? "orilla" : "entra";
          this.por = tarea;
          break;
        }
        this.h += v * dt;
        if (this.camino.length - 1 - this.h < 120) this.alAnillo();
        break;
      }
      case "entra":
      case "orilla": {
        const quiere = this.modo === "entra" ? this.por : "dormir";
        if (tarea !== quiere) {
          this.modo = this.modo === "entra" ? "sale" : "despierta";
          break;
        }
        this.h = Math.min(end, this.h + v * 0.6 * dt);
        if (this.h >= end) this.modo = this.modo === "entra" ? "asomada" : "dormida";
        break;
      }
      case "asomada":
      case "dormida":
        if (tarea !== (this.modo === "asomada" ? this.por : "dormir")) this.modo = this.modo === "asomada" ? "sale" : "despierta";
        break;
      case "sale":
      case "despierta":
        // Backing out the way she came; at the ring she swims on.
        this.h -= v * dt;
        if (this.h <= this.junta) {
          this.h = this.junta;
          this.camino.length = this.junta + 1;
          this.alAnillo();
          this.modo = "anillo";
        }
        break;
    }
    // Forget the way far behind her tail.
    const keep = Math.ceil((ATRAS * this.tam.largo) / PASO) + 8;
    const drop = Math.floor(this.h) - keep;
    if (drop > 50 && this.modo === "anillo") {
      this.camino.splice(0, drop);
      this.h -= drop;
      this.junta -= drop;
    }
  }

  /** The point of her way `s` m behind her snout (the way's start if she is longer than it). */
  private punto(s: number): P3 {
    const f = Math.max(0, this.h - s / PASO);
    const i = Math.min(this.camino.length - 2, Math.floor(f));
    const k = f - i;
    const a = this.camino[i]!;
    const b = this.camino[i + 1] ?? a;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
  }

  /**
   * O10 (Berón 2026-12-16 19:18: «el baile es mientras se mueven por el mapa rodeando al santuario»): HER WAY AS SHE
   * DANCES on her ring (domain/anaconda.ts `ondulaAnaconda`, `alzaAnaconda`, as her guard's body): each point of her way
   * on her ring out in her S (fading off it within `SALE` m, where she goes in by a channel or to the shore) and her head
   * raised now and then; her body is measured along this way, so she is as long as ever. Points from her snout back.
   */
  private caminoBailando(): { readonly q: P3[]; readonly acc: number[]; i: number } {
    const R = RING.r;
    const cab = this.punto(0);
    const wCab = angulo(cab) * R;
    const ganas = this.alzaGanas;
    const alza = (s: number): number => ganas * alzaAnaconda(wCab, s, R, this.hl);
    const baila = (p: P3, s: number): P3 => {
      const rho = Math.hypot(p.x - RING.x, p.z - RING.z);
      const k = 1 - Math.min(1, Math.abs(rho - R) / SALE);
      const d = k * k * (3 - 2 * k) * ondulaAnaconda(angulo(p) * R, R);
      const ux = (p.x - RING.x) / (rho || 1);
      const uz = (p.z - RING.z) / (rho || 1);
      return { x: p.x + ux * d, y: p.y + alza(s), z: p.z + uz * d };
    };
    this.alzaAhora = alza(0);
    const q: P3[] = [baila(cab, 0)];
    const acc = [0];
    let s = 0;
    let antes = cab;
    for (let i = Math.min(this.camino.length - 1, Math.floor(this.h)); i >= 0; i--) {
      const p = this.camino[i]!;
      s += Math.hypot(p.x - antes.x, p.y - antes.y, p.z - antes.z);
      antes = p;
      const b = baila(p, s);
      const u = q[q.length - 1]!;
      const l = Math.hypot(b.x - u.x, b.y - u.y, b.z - u.z);
      if (l < 1e-6) continue;
      q.push(b);
      acc.push(acc[acc.length - 1]! + l);
      if (acc[acc.length - 1]! > this.tam.largo + PASO) break;
    }
    return { q, acc, i: 0 };
  }

  /**
   * Her back's line `s` m behind her snout along her way as she dances (`caminoBailando`), and dancing in the globe like
   * a cobra (D28: «como una serpiente que baila»; D83: «debería bailar como una cobra… por sí misma», domain
   * `bailaCobra`): her raised neck sways from side to side, more towards the head, and her head traces an eight. (`via`,
   * her way this frame; asked from her snout back.)
   */
  private lomoEn(s: number, t: number, via: { readonly q: P3[]; readonly acc: number[]; i: number }): P3 {
    const { q, acc } = via;
    // (Walked from where the last one was: her points come from her snout back.)
    let i = acc[via.i]! <= s ? via.i : 0;
    while (i < acc.length - 2 && acc[i + 1]! < s) i++;
    via.i = i;
    const l = acc[i + 1] !== undefined ? acc[i + 1]! - acc[i]! : 0;
    const f = l > 0 ? Math.max(0, Math.min(1, (s - acc[i]!) / l)) : 0;
    const a = q[i]!;
    const b = q[i + 1] ?? a;
    const p = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f };
    if (this.modo !== "asomada" && this.modo !== "entra" && this.modo !== "sale") return p;
    const alto = (p.y - WATER_Y) / (GLOBE.centroY - WATER_Y);
    if (alto <= 0) return p;
    // Across the way she came in (the channel's radius): the same for all her neck (T47: it was square to her way where
    // her way leaned, and to the way she came where it stood upright, so in her S, which leans back and forth, it flipped
    // from one ring to the next and her neck kinked, here and there, now and then).
    const fx = -Math.sin(CANAL);
    const fz = Math.cos(CANAL);
    const c = bailaCobra(t, s, alto, this.hl, this.baile);
    return { x: p.x + fx * c.lado - Math.cos(CANAL) * c.frente, y: p.y + c.arriba, z: p.z + fz * c.lado - Math.sin(CANAL) * c.frente };
  }

  /** Her body along her way: the tube's rings round her back's line, and her head at its front. */
  private dibuja(t: number): void {
    const L = this.tam.largo;
    // Her back's line every PASO m (for the floors and the ride), and the centre of her body under it.
    this.lomoAntes = this.lomo;
    const lomo: PuntoLomo[] = [];
    const via = this.caminoBailando();
    for (let s = 0; s <= L; s += PASO) lomo.push({ ...this.lomoEn(s, t, via), s });
    this.lomo = lomo;
    const at = (s: number): P3 => {
      const i = Math.min(lomo.length - 2, Math.floor(s / PASO));
      const k = s / PASO - i;
      const a = lomo[i]!;
      const b = lomo[i + 1]!;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
    };
    /** Her half-height under her back at s: her head's, blending into her body's behind it. */
    const bajo = (s: number): number => {
      const k = Math.max(0, Math.min(1, (s - this.hl) / (1.5 * this.hl)));
      return this.hh / 2 + (this.radio(s) - this.hh / 2) * k;
    };
    const UP = new THREE.Vector3(0, 1, 0);
    const n = this.nAnillos;
    const sAt = (i: number) => Math.min(L, this.hl + i * ANILLO_M);
    /** Her way's direction at s, towards her head (kept as it was where her way has no length). */
    const tangente = (s: number, out: THREE.Vector3): THREE.Vector3 => {
      const a = at(Math.max(0, s - 2));
      const b = at(Math.min(L, s + 2));
      const v = new THREE.Vector3(a.x - b.x, a.y - b.y, a.z - b.z);
      return v.lengthSq() > 1e-10 ? out.copy(v.normalize()) : out;
    };
    // Each ring's frame (T along her, towards her head; N her back's up; B her side), carried along her from her tail,
    // which always lies level in the water, to her nape: each ring's N is the one before turned only as much as her way
    // turns (T47: it was the world's up wherever she lay level and the ring before's where she rose, and where her neck
    // turned from rising to level the two could face opposite ways: her rings turned half round from one to the next and
    // her body pinched to nothing, so her neck seemed to come and go). Where she lies level it is drawn back to the
    // world's up, so her back stays up all along her 3,6 km.
    const Ts: THREE.Vector3[] = [];
    const Ns: THREE.Vector3[] = [];
    const nivel: number[] = [];
    const T = new THREE.Vector3(1, 0, 0);
    const N = new THREE.Vector3(0, 1, 0);
    for (let i = n - 1; i >= 0; i--) {
      tangente(sAt(i), T);
      const u = UP.clone().addScaledVector(T, -UP.dot(T));
      const lvl = u.length();
      if (i === n - 1 && lvl > 0.1) N.copy(u).normalize();
      N.addScaledVector(T, -N.dot(T));
      if (N.lengthSq() < 1e-8) N.copy(lvl > 0.1 ? u : new THREE.Vector3(T.y, -T.x, 0));
      N.normalize();
      if (lvl > 0.5 && N.dot(u) > 0) N.addScaledVector(u.normalize(), lvl - 0.5).addScaledVector(T, -N.dot(T)).normalize();
      Ts[i] = T.clone();
      Ns[i] = N.clone();
      nivel[i] = Math.min(1, lvl);
    }
    /**
     * Her centre at s (ring i): under the line of her back by her half-height, square to it (her back's up, N), wherever
     * she lies or rears (T47: it was under it by how level she lay, which where her neck bowed or turned up swung her
     * centre to and fro by tens of metres, faster than her body bends: her neck folded; now her body is the same
     * distance from her back all along, and her back rises behind the nozzle's axis so her body rises on it, `EJE`).
     */
    const centro = (s: number, i: number): THREE.Vector3 => {
      const p = at(s);
      return new THREE.Vector3(p.x, p.y, p.z).addScaledVector(Ns[i]!, -bajo(s));
    };
    const pos = this.pos;
    const ry = (s: number) => Math.max(this.radio(s) * 0.2, bajo(s));
    const B = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const s = sAt(i);
      const c = centro(s, i);
      const Ni = Ns[i]!;
      B.crossVectors(Ts[i]!, Ni).normalize();
      const rx = this.radio(s) * (i === n - 1 ? 0.05 : 1);
      // Round where she rises, her head's flatter height only where she lies level.
      const rv = rx + (ry(s) * (i === n - 1 ? 0.05 : 1) - rx) * nivel[i]!;
      for (let k = 0; k < LADOS; k++) {
        const th = this.th[i * LADOS + k]!;
        const x = Math.cos(th) * rx;
        const y = Math.sin(th) * rv;
        const o = (i * LADOS + k) * 3;
        pos[o] = c.x + B.x * x + Ni.x * y;
        pos[o + 1] = c.y + B.y * x + Ni.y * y;
        pos[o + 2] = c.z + B.z * x + Ni.z * y;
      }
    }
    const g = this.tubo.geometry;
    (g.attributes["position"] as THREE.BufferAttribute).needsUpdate = true;
    g.computeVertexNormals();
    // Her head: its root at her nape, looking at her snout, her back up.
    const nuca = centro(this.hl, 0);
    // (Her head is about level always, so the world's up is its up.)
    const arriba = UP;
    const h0 = at(0);
    const hocico = new THREE.Vector3(h0.x, h0.y, h0.z).addScaledVector(Ns[0]!, -bajo(0));
    const z = hocico.clone().sub(nuca);
    if (z.lengthSq() < 1e-9) z.set(0, 0, 1);
    z.normalize();
    // Never looking up or down (D28: «no debe mirar para arriba sino al frente»): rising up the nozzle she holds her head
    // level, as a snake raising its body does, at most CABECEO from the horizontal; ahead, the way she goes (or came).
    const llano = Math.hypot(z.x, z.z);
    // (T47: also in the nozzle, where it used to tilt up to upright to fit; now her neck rears up behind the nozzle's axis
    // (EJE), so her head, level, fits in it; tilting it there, as her neck turned up, put her eyes out of the water.)
    // Below the sphere, level (pitched up, her eyes rose out of the water where her neck turns up).
    const tope = nuca.y < WATER_Y ? 0 : CABECEO;
    if (Math.abs(z.y) > Math.sin(tope) + 1e-9) {
      let hx = z.x;
      let hz = z.z;
      // Rearing up to the globe, ahead is the way in (her neck's S leans back and forth: following it, her head would
      // look back now and then).
      if (llano < 0.05 || this.modo === "entra" || this.modo === "asomada" || this.modo === "sale") {
        hx = GLOBE.x - Math.cos(CANAL) * ADENTRO;
        hz = GLOBE.z - Math.sin(CANAL) * ADENTRO;
      }
      const n = Math.hypot(hx, hz) || 1;
      z.set((hx / n) * Math.cos(tope), Math.sign(z.y) * Math.sin(tope), (hz / n) * Math.cos(tope));
    }
    let x = arriba.clone().cross(z);
    if (x.lengthSq() < 1e-6) x = new THREE.Vector3(1, 0, 0).cross(z);
    x.normalize();
    const y = z.clone().cross(x).normalize();
    const fig = this.fig;
    fig.root.position.copy(nuca);
    fig.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    fig.root.scale.setScalar(L);
    // Her tongue flicks now and then; her jaw stays shut.
    fig.aplicar({ giro: { lengua: [0, 0.2 * Math.sin(t * 9), 0] }, escala: { lengua: [1, 1, Math.sin(t * 0.7) > 0.6 ? 1 : 0.05] }, cuerpo: { y: 0, pitch: 0, roll: 0 } });
    this.cara.update(t, this.modo === "anillo" ? "juego" : "alegria", Math.max(0, t - this.caraT));
    this.caraT = t;
  }
}
