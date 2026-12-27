import * as THREE from "three";
import { materialVidrio } from "./guerra-modelos";

/**
 * THE BLACK HOLE THAT TAKES A BUILDING (Berón 2026-12-27: «debería ser pequeño como un punto… y lo impactante es la
 * animación de como ese punto se traga todo el edificio»; docs/design/macrocosmos.md §7.5). A dot opens over the roof; the
 * building gives off light, leans to it, and is drawn out into turning threads, the roof first and its base last, until
 * nothing is left; then the dot shuts with a flash. All the stretching is done by the graphics card: each corner starts
 * falling the later the farther it is from the dot, so what joins them stretches (as tides do by a real one: «spaghettification»).
 */
/** How long it all takes (s); in parts of it, when the last corner has gone in, and when the dot starts to shut (by then only threads are left, beside it). */
export const TRAGA_S = 3.6;
const TRAGADO = 0.9;
const CIERRA = 0.84;
/** In parts of the whole: when the nearest corner starts to fall, and how long a fall takes. */
const EMPIEZA = 0.09;
const CAE = 0.42;
/** The dot's radius (m) whatever the building's size, how far over the roof it opens, and how many bits of ground go with it. */
const PUNTO_M = 0.8;
const SOBRE_M = 5;
const MIGAS = 110;

type Onda = (x: number, y: number, z: number, r: number, color: THREE.Color) => void;

interface Hoyo {
  readonly uniforms: { readonly hoyoK: { value: number }; readonly hoyoY: { value: number }; readonly hoyoLejos: { value: number } };
  readonly root: THREE.Group;
  readonly edificio: THREE.Mesh;
  /** Its panes, if it has any: they fall with it. */
  readonly vidrio: THREE.Mesh;
  readonly migas: THREE.Mesh;
  readonly punto: THREE.Sprite;
  r: number;
  t: number;
}

const f = (n: number): string => n.toFixed(4);
const LUZ = new THREE.Color(0xfff2c0);
const ASCUA = new THREE.Color(0xffa040);

/** The building's own look (guerra-modelos.ts `materialGuerra`), its corners falling into the dot. */
function material<M extends THREE.Material>(m: M, u: Hoyo["uniforms"]): M {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float hoyoK;\nuniform float hoyoY;\nuniform float hoyoLejos;\nvarying float vCae;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vec3 talla = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
        vec3 q = transformed * talla - vec3(0.0, hoyoY, 0.0);
        // The nearer to the dot, the sooner; in three arms, for the building to come apart as a whirl and not as a cone.
        float lejos = clamp((length(q) - ${f(SOBRE_M)}) / (hoyoLejos - ${f(SOBRE_M)}), 0.0, 1.0);
        float brazo = 0.5 + 0.5 * sin(3.0 * atan(q.z, q.x + 0.0001) + q.y * 0.25);
        float sale = ${f(EMPIEZA)} + ${f(TRAGADO - CAE - EMPIEZA)} * (0.86 * lejos + 0.14 * brazo * lejos);
        float cae = clamp((hoyoK - sale) / ${f(CAE)}, 0.0, 1.0);
        float e = cae * cae * (1.6 - 0.6 * cae);
        // Before it lets go it trembles, and leans up to the dot.
        float tira = smoothstep(0.0, sale, hoyoK) * (1.0 - cae);
        q.xz += 0.22 * tira * vec2(sin(hoyoK * 190.0 + q.y), cos(hoyoK * 170.0 + q.y * 1.3));
        q *= 1.0 - 0.07 * tira * tira;
        float giro = 5.5 * e + 0.12 * tira * tira;
        q.xz = mat2(cos(giro), sin(giro), -sin(giro), cos(giro)) * q.xz * pow(1.0 - e, 1.5);
        q.y *= 1.0 - e;
        transformed = (q + vec3(0.0, hoyoY, 0.0)) / talla;
        vCae = e;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float hoyoK;\nvarying float vCae;")
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>
        // It gives off light, then glows as it falls.
        float brilla = smoothstep(0.0, 0.1, hoyoK) * (1.0 - smoothstep(0.1, 0.35, hoyoK));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.95, 0.78), 0.5 * brilla);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.62, 0.22), 0.75 * smoothstep(0.15, 0.8, vCae));`);
  };
  m.customProgramCacheKey = () => "agujero-guerra";
  return m;
}

/** Bits of ground and rubble round a building of radius 1, under the ground until they are drawn out of it. */
function migas(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const c = new THREE.Color();
  for (let i = 0; i < MIGAS; i++) {
    const a = i * 2.399963;
    const d = 0.35 + 0.95 * Math.sqrt((i + 0.5) / MIGAS);
    const t = 0.03 + 0.035 * ((i * 0.618) % 1);
    c.set([0xcbb592, 0xa98f6c, 0xe9dfca][i % 3]!);
    const v = [[0, 1, 0], [1, 0, 0], [-0.5, 0, 0.87], [-0.5, 0, -0.87]].map(([x, y, z]) => [Math.cos(a) * d + x! * t, (y! - 1.3) * t, Math.sin(a) * d + z! * t]);
    for (const j of [0, 2, 1, 0, 3, 2, 0, 1, 3]) pos.push(...v[j]!), col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** The dot: black, with a thin ring of light and a faint glow round it. */
function dibujo(): THREE.CanvasTexture {
  const c = Object.assign(document.createElement("canvas"), { width: 128, height: 128 });
  const g = c.getContext("2d")!;
  const luz = g.createRadialGradient(64, 64, 26, 64, 64, 64);
  luz.addColorStop(0, "rgba(255,236,190,1)");
  luz.addColorStop(0.16, "rgba(255,170,70,0.75)");
  luz.addColorStop(0.45, "rgba(255,120,40,0.18)");
  luz.addColorStop(1, "rgba(255,120,40,0)");
  g.fillStyle = luz;
  g.fillRect(0, 0, 128, 128);
  g.beginPath();
  g.arc(64, 64, 27, 0, 7);
  g.fillStyle = "#020104";
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** How much wider the picture is than its black dot. */
const HALO = 64 / 27;

export class AgujerosGuerra {
  readonly root = new THREE.Group();
  private readonly suelo = migas();
  private readonly tex = dibujo();
  private activos: Hoyo[] = [];
  /** Those done, kept to be used again (their shader stays ready). */
  private readonly libres: Hoyo[] = [];

  constructor() {
    this.root.name = "agujeros-guerra";
    // One already at its end, for the first frame to make the shader ready: the first building to fall does not stop the game.
    this.traga(this.suelo, { x: 0, z: 0, r: 0.01, crece: 1, sube: 1 }, this.suelo);
    this.activos[0]!.t = TRAGA_S;
  }

  /** The building `g` (of radius `r`, drawn `crece` times as big and `sube` as tall), with its panes `vidrio`, starts being swallowed. */
  traga(g: THREE.BufferGeometry, e: { readonly x: number; readonly z: number; readonly r: number; readonly crece: number; readonly sube: number; readonly y?: number }, vidrio?: THREE.BufferGeometry): void {
    const h = this.libres.pop() ?? this.nuevo();
    g.computeBoundingBox();
    const b = g.boundingBox!;
    const ancho = Math.max(-b.min.x, b.max.x) * e.crece;
    const fondo = Math.max(-b.min.z, b.max.z) * e.crece;
    const y = b.max.y * e.crece * e.sube + SOBRE_M;
    h.edificio.geometry = g;
    h.edificio.scale.set(e.crece, e.crece * e.sube, e.crece);
    h.vidrio.visible = !!vidrio;
    if (vidrio) h.vidrio.geometry = vidrio;
    h.vidrio.scale.copy(h.edificio.scale);
    h.migas.scale.setScalar(e.r);
    h.punto.position.y = y;
    h.uniforms.hoyoY.value = y;
    h.uniforms.hoyoLejos.value = Math.hypot(Math.max(ancho, e.r), y, Math.max(fondo, e.r));
    // (from where it floats, if it does: its bits are then its cloud's)
    h.root.position.set(e.x, e.y ?? 0, e.z);
    h.r = e.r;
    h.t = 0;
    this.root.add(h.root);
    this.activos.push(h);
  }

  private nuevo(): Hoyo {
    const uniforms = { hoyoK: { value: 0 }, hoyoY: { value: 1 }, hoyoLejos: { value: 1 } };
    const m = material(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), uniforms);
    const edificio = new THREE.Mesh(this.suelo, m);
    const vidrio = new THREE.Mesh(this.suelo, material(materialVidrio(), uniforms));
    const suelo = new THREE.Mesh(this.suelo, m);
    // (always seen, even with the building in front)
    const punto = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, depthTest: false, transparent: true, fog: false }));
    punto.renderOrder = 7;
    const root = new THREE.Group().add(edificio, vidrio, suelo, punto);
    root.traverse((o) => (o.frustumCulled = false));
    return { uniforms, root, edificio, vidrio, migas: suelo, punto, r: 1, t: 0 };
  }

  frame(dt: number, onda: Onda): void {
    // (those done go a frame later, once drawn at their end: so the one of the constructor is)
    for (const h of this.activos) if (h.t >= TRAGA_S) h.root.removeFromParent(), this.libres.push(h);
    this.activos = this.activos.filter((h) => h.t < TRAGA_S);
    for (const h of this.activos) {
      h.t += dt;
      const k = Math.min(1, h.t / TRAGA_S);
      h.uniforms.hoyoK.value = k;
      // It opens at once, swells a little with what it eats, and shuts.
      const abre = Math.min(1, k / 0.05);
      const cierra = Math.min(1, Math.max(0, (k - CIERRA) / (1 - CIERRA)));
      const come = k > EMPIEZA && k < CIERRA ? 0.07 * Math.sin(h.t * 34) : 0;
      h.punto.scale.setScalar(Math.max(0.001, 2 * HALO * PUNTO_M * abre * (1 + 0.35 * k + come) * (1 - cierra) ** 2));
      const { x, z } = h.root.position;
      // On the ground, thin rings of light closing in on where it stood; at the end, one that opens from the dot.
      if (!cierra) for (let i = 0; i < 3; i++) onda(x, 0.4, z, h.r * 1.4 * (1 - ((k * 3 + i / 3) % 1)) * (1 - 0.6 * k), ASCUA);
      else if (cierra < 1) onda(x, (h.root.position.y + h.punto.position.y) * (1 - cierra), z, h.r * (0.2 + 1.8 * cierra), LUZ);
    }
  }

  dispose(): void {
    for (const h of [...this.activos, ...this.libres]) (h.edificio.material as THREE.Material).dispose(), (h.vidrio.material as THREE.Material).dispose(), h.punto.material.dispose();
    this.suelo.dispose();
    this.tex.dispose();
  }
}
