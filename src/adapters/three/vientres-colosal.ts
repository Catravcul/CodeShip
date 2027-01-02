import * as THREE from "three";
import { figuraDeEspecie } from "@modules/fauna/data/morfologia";
import type { Pose } from "@modules/fauna/data/morfologia/gestos";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";
import type { InsigniaDef } from "@modules/insignias/data/insignias";
import { gestacionEn, type Gestacion, type GestacionAhora } from "@modules/insignias/domain/gestacion";
import { CUNA_LAGO, type Cuna, esferaDe, formaDe, gestaEn, poseEncogida, realDe, salidaDe, tallaVista, type Gesta } from "@modules/sabana/domain/gestacion-lago";
import { blastomeros } from "@modules/sanctuary-one/domain/cerdo-concepto";
import { esqueletoFeto } from "@modules/sanctuary-one/domain/cerdo-feto";
import { fundirFeto } from "./feto-fundido";

/**
 * LAS PROTECCIONES DEL LAGO DEL COMANDANTE: seis esferas transparentes de agua entre las raíces, la mayor bajo el núcleo,
 * y dentro de cada una la insignia que se forma, etapa por etapa: la célula, las que salen de ella, la bola hueca, el
 * embrión curvado con su saco vitelino y su corazón, el feto con su cordón. Qué hay en cada momento lo dice
 * sabana/domain/gestacion-lago.ts; cómo es cada etapa, la gestación real de su especie (insignias/data/gestaciones.ts).
 */
/** Redrawn when it has changed this much (of the screen's clock): a new skin each time costs some milliseconds. */
const PASO_PIEL = 0.012;
/** From how far they are drawn, m. */
const ALCANCE = 170;

/** Forelegs reaching ahead, hind legs thrown back. */
const SALTO: Pose = {
  giro: Object.fromEntries(["izq", "der"].flatMap((l) => [[`humero-${l}`, [-0.95, 0, 0]], [`radio-cubito-${l}`, [-0.25, 0, 0]], [`femur-v-${l}`, [0.95, 0, 0]], [`tibia-v-${l}`, [0.35, 0, 0]]] as const)),
  escala: {},
  cuerpo: { y: 0, pitch: 0, roll: 0 },
};

const MEMBRANA_V = /* glsl */ `
varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vLejos;
uniform float uT; uniform float uOnda;
void main() {
  vec3 p = position * (1.0 + uOnda * (sin(position.y * 5.0 + uT * 0.9) + sin(position.x * 4.0 - uT * 0.7)));
  vP = position;
  vec4 v = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-v.xyz);
  vLejos = -v.z;
  gl_Position = projectionMatrix * v;
}`;
const MEMBRANA_F = /* glsl */ `
varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vLejos;
uniform float uT; uniform vec3 uColor; uniform float uAlfa; uniform float uVenas; uniform float uLuz;
float h(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float r(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
}
void main() {
  float borde = pow(1.0 - abs(dot(normalize(vN), vV)), 2.4);
  float n = r(vP * 3.0 + uT * 0.12);
  // Its vessels, red and fine, that come down from where the cord is fastened (its top).
  float v = abs(r(vP * vec3(6.0, 2.2, 6.0)) - 0.5);
  float vena = smoothstep(0.045, 0.0, v) * smoothstep(-0.55, 0.8, vP.y) * uVenas;
  vec3 irisa = 0.5 + 0.5 * cos(6.2832 * (borde * 0.9 + n * 0.3 + vec3(0.0, 0.33, 0.67)));
  vec3 c = mix(uColor, uColor * 0.6 + irisa * 0.5, 0.35 * borde);
  c = mix(c, vec3(0.75, 0.16, 0.16), vena * 0.8);
  float a = uAlfa * (0.10 + 0.9 * borde + 0.05 * n) + vena * 0.35 * uAlfa;
  gl_FragColor = vec4(c * uLuz, a * exp(-vLejos * 0.008));
}`;

const membrana = (color: number, uT: THREE.IUniform, uLuz: THREE.IUniform, onda: number): THREE.ShaderMaterial =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uT, uLuz, uColor: { value: new THREE.Color(color) }, uAlfa: { value: 1 }, uVenas: { value: 0 }, uOnda: { value: onda } },
    vertexShader: MEMBRANA_V,
    fragmentShader: MEMBRANA_F,
  });

const BOLA = new THREE.SphereGeometry(1, 48, 32);
const CELULA = new THREE.SphereGeometry(1, 20, 14);

/** One young one, with all it has at each stage. Its own space: the womb's radius is 1. */
class Cria {
  readonly root = new THREE.Group();
  private readonly celulas: THREE.InstancedMesh;
  private readonly nucleos: THREE.InstancedMesh;
  private readonly zona: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly cuerpo: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  private readonly vitelo: THREE.Mesh;
  private readonly corazon: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private readonly cordon: THREE.Mesh;
  private hecho = -1;
  private de = "";

  constructor(uT: THREE.IUniform, uLuz: THREE.IUniform) {
    const celula = new THREE.MeshStandardMaterial({ color: 0xf6c9b8, emissive: 0xd06a58, emissiveIntensity: 0.28, roughness: 0.3, transparent: true, opacity: 0.62, depthWrite: false });
    this.celulas = new THREE.InstancedMesh(CELULA, celula, 128);
    this.nucleos = new THREE.InstancedMesh(CELULA, new THREE.MeshStandardMaterial({ color: 0x8c2f4a, emissive: 0x6a1c34, emissiveIntensity: 0.5, roughness: 0.5 }), 128);
    this.zona = new THREE.Mesh(BOLA, membrana(0xffe2c4, uT, uLuz, 0.004));
    this.cuerpo = new THREE.Mesh(new THREE.BufferGeometry(), this.piel());
    this.vitelo = new THREE.Mesh(BOLA, new THREE.MeshStandardMaterial({ color: 0xf2b84a, emissive: 0xb86a12, emissiveIntensity: 0.35, roughness: 0.4, transparent: true, opacity: 0.8 }));
    this.corazon = new THREE.Mesh(CELULA, new THREE.MeshBasicMaterial({ color: 0xff3a2e, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    this.cordon = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0xd9a3a0, emissive: 0x7a2a30, emissiveIntensity: 0.4, roughness: 0.4 }));
    for (const m of [this.celulas, this.nucleos]) m.frustumCulled = false;
    this.root.add(this.nucleos, this.celulas, this.zona, this.cuerpo, this.vitelo, this.corazon, this.cordon);
    for (const [m, o] of [[this.celulas, 9], [this.zona, 10], [this.vitelo, 9], [this.corazon, 11]] as const) m.renderOrder = o;
  }

  /** Thin young skin: light comes through its edges, red. */
  private piel(): THREE.MeshStandardMaterial {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, emissive: 0xffffff, emissiveIntensity: 1 });
    const uFino = { value: 1 };
    m.userData.uFino = uFino;
    m.onBeforeCompile = (s) => {
      s.uniforms.uFino = uFino;
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uFino;").replace(
        "#include <emissivemap_fragment>",
        "totalEmissiveRadiance = vec3(1.0, 0.30, 0.22) * uFino * (0.05 + 0.55 * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0)) + diffuseColor.rgb * 0.10;",
      );
    };
    m.customProgramCacheKey = () => "feto-colosal";
    return m;
  }

  private ponerCelulas(l: readonly { readonly en: readonly [number, number, number]; readonly r: number }[], r: number, nucleo: number): void {
    const M = new THREE.Matrix4();
    l.forEach((c, i) => {
      M.makeScale(c.r * r, c.r * r, c.r * r).setPosition(c.en[0] * r, c.en[1] * r, c.en[2] * r);
      this.celulas.setMatrixAt(i, M);
      M.makeScale(c.r * r * nucleo, c.r * r * nucleo, c.r * r * nucleo).setPosition(c.en[0] * r, c.en[1] * r, c.en[2] * r);
      this.nucleos.setMatrixAt(i, M);
    });
    this.celulas.count = this.nucleos.count = l.length;
    this.celulas.instanceMatrix.needsUpdate = this.nucleos.instanceMatrix.needsUpdate = true;
  }

  /** Whether it has to be made anew for this. */
  toca(especie: string, s: number): boolean {
    return this.de !== especie || Math.abs(s - this.hecho) > PASO_PIEL;
  }

  hacer(m: Morfologia, especie: string, s: number, a: GestacionAhora): void {
    this.de = especie;
    this.hecho = s;
    const R = tallaVista(a.largo);
    const id = a.etapa.id;
    const suelta = id === "cigoto" || id === "segmentacion" || id === "blastocisto";
    this.celulas.visible = this.nucleos.visible = this.zona.visible = suelta;
    this.cuerpo.visible = this.cordon.visible = !suelta;
    this.corazon.visible = !suelta && a.etapa.id !== "disco" && a.parecido < 0.6;
    this.vitelo.visible = !suelta && a.vitelo > 0.03;
    if (suelta) {
      this.zona.scale.setScalar(R * 1.12);
      if (id !== "blastocisto") {
        // One cell, two, four… a solid ball of thirty-two.
        const n = id === "cigoto" ? 1 : 2 ** Math.min(5, 1 + Math.floor(a.progreso * 5));
        this.ponerCelulas(blastomeros(n), R, 0.36);
        this.zona.material.uniforms.uAlfa!.value = 1;
      } else {
        // The hollow ball: a skin of cells about its water, and to one side, within, the clump that will be the young one.
        const borde = Array.from({ length: 84 }, (_, i) => {
          const y = 1 - (2 * (i + 0.5)) / 84;
          const q = Math.sqrt(1 - y * y);
          const g = i * Math.PI * (3 - Math.sqrt(5));
          return { en: [Math.cos(g) * q * 0.93, y * 0.93, Math.sin(g) * q * 0.93] as const, r: 0.125 };
        });
        const grumo = blastomeros(18).map((c) => ({ en: [c.en[0] * 0.36, c.en[1] * 0.3 + 0.56, c.en[2] * 0.36] as const, r: 0.13 }));
        this.ponerCelulas([...borde, ...grumo], R * (1 + 0.35 * a.progreso), 0.34);
        // It hatches from its clear coat before it settles.
        this.zona.material.uniforms.uAlfa!.value = Math.max(0, 1 - a.progreso * 1.6);
      }
      return;
    }
    const f = formaDe(m.esqueleto, a);
    this.cuerpo.geometry.dispose();
    const geo = id === "disco" ? this.disco(a.progreso) : fundirFeto(m, esqueletoFeto(m.esqueleto, f), poseEncogida(f), Math.min(1, a.pigmento * 1.05));
    this.cuerpo.geometry = geo;
    this.cuerpo.scale.setScalar(R);
    (this.cuerpo.material.userData.uFino as { value: number }).value = 1 - 0.85 * a.pigmento;
    const o = (geo.userData.ombligo as THREE.Vector3).clone().multiplyScalar(R);
    this.vitelo.scale.setScalar(R * (0.16 + 0.42 * a.vitelo));
    this.vitelo.position.copy(o).add(new THREE.Vector3(0.1, -0.35, 0.25).multiplyScalar(R * (0.6 + a.vitelo * 0.8)));
    this.corazon.position.set(0, R * 0.12, R * 0.22);
    // The cord, from its belly up to where the womb hangs.
    this.cordon.geometry.dispose();
    const alto = new THREE.Vector3(0, 0.96, 0);
    const lado = new THREE.Vector3(Math.max(0.3, R * 0.95), 0.1, 0.25);
    this.cordon.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([o.clone().multiplyScalar(0.7), o.clone().add(new THREE.Vector3(0.12, -0.12, 0.1)), lado, new THREE.Vector3(0.24, 0.62, 0.1), alto]), 40, 0.012 + 0.022 * Math.min(1, R * 1.3), 7);
  }

  /** The embryonic disc: two layers of cells, a little shield that begins to fold along its middle. */
  private disco(k: number): THREE.BufferGeometry {
    const g = new THREE.SphereGeometry(1, 40, 24);
    const p = g.attributes.position as THREE.BufferAttribute;
    const c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const surco = Math.exp(-((x / 0.13) ** 2)) * (1 - z * z) * k;
      const dobla = 0.45 * k * x * x + 0.25 * k * z * z;
      p.setXYZ(i, x * (0.72 - 0.25 * k), y * 0.13 + dobla - (y > 0 ? surco * 0.14 : 0), z);
      c.set([0.93 - 0.2 * surco, 0.62 - 0.2 * surco, 0.52 - 0.18 * surco], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals();
    g.userData.ombligo = new THREE.Vector3(0, -0.1, 0);
    return g;
  }

  frame(t: number, n: number, parecido: number): void {
    // It floats, turning slowly; the older it is, the more it stirs.
    this.root.rotation.set(0.12 * Math.sin(t * 0.31 + n), t * 0.09 + n * 1.3, 0.1 * Math.sin(t * 0.23 + n * 2));
    const patada = Math.max(0, Math.sin(t * 0.7 + n * 3) - 0.92) * 12 * parecido;
    this.root.position.set(0, 0.02 * Math.sin(t * 0.6 + n) + 0.03 * patada, 0);
    // Its heart: two beats and a rest.
    const l = (t * 2.1 + n) % 1;
    const late = Math.exp(-((l - 0.15) ** 2) * 160) + 0.7 * Math.exp(-((l - 0.38) ** 2) * 160);
    this.corazon.scale.setScalar(this.cuerpo.scale.x * (0.07 + 0.03 * late));
    this.corazon.material.opacity = 0.35 + 0.5 * late;
  }
}

/** What each womb is made of. */
interface Vientre {
  readonly g: THREE.Group;
  readonly fuera: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly amnios: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly cria: Cria;
  readonly luz: THREE.Sprite;
}

export interface EnElLago {
  readonly insignia: InsigniaDef;
  readonly gesta: Gesta;
  readonly ahora: GestacionAhora;
  readonly dias: number;
}

export class VientresColosal {
  readonly root = new THREE.Group();
  private readonly uT = { value: 0 };
  private readonly uLuz = { value: 1 };
  private readonly vientres: Vientre[] = [];
  private readonly nacidas = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.Material>>();
  /** The scene dresses what is born with its clouds' shade, as it does its animals. */
  vestir: (o: THREE.Object3D) => void = () => undefined;

  constructor(
    private readonly insignias: readonly (InsigniaDef & { readonly gestacion?: Gestacion })[],
    private readonly cuna: Cuna = CUNA_LAGO,
  ) {
    this.root.name = "vientres-colosal";
    this.root.position.set(cuna.centro.x, cuna.centro.y, cuna.centro.z);
    const halo = typeof document === "undefined" ? null : brillo();
    for (let i = 0; i <= cuna.menores.length; i++) {
      const g = new THREE.Group();
      g.name = `vientre-${i}`;
      const fuera = new THREE.Mesh(BOLA, membrana(0x7fe6ea, this.uT, this.uLuz, 0.006));
      const amnios = new THREE.Mesh(BOLA, membrana(0xffe9c8, this.uT, this.uLuz, 0.012));
      fuera.renderOrder = 13;
      amnios.renderOrder = 12;
      const cria = new Cria(this.uT, this.uLuz);
      const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: 0x4fd8d2, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      luz.scale.setScalar(3);
      luz.renderOrder = 3;
      g.add(luz, cria.root, amnios, fuera);
      this.root.add(g);
      this.vientres.push({ g, fuera, amnios, cria, luz });
    }
  }

  private insignia(g: Gesta): InsigniaDef & { readonly gestacion: Gestacion } {
    return this.insignias[g.orden % this.insignias.length] as InsigniaDef & { readonly gestacion: Gestacion };
  }

  /** What is in each womb at the time `t`. */
  hay(t: number): readonly EnElLago[] {
    return gestaEn(t).map((gesta) => {
      const insignia = this.insignia(gesta);
      const e = insignia.gestacion;
      return { insignia, gesta, dias: e.dias, ahora: gestacionEn(e, realDe(e.etapas.map((q) => q.desde), gesta.s)) };
    });
  }

  /** `bajo`: the camera is under the water. */
  frame(t: number, cam: THREE.Vector3, bajo: boolean, dia: number): void {
    const lejos = Math.hypot(cam.x - this.cuna.centro.x, cam.z - this.cuna.centro.z);
    const nace = gestaEn(t)[0]!.donde === "nace";
    // From over the water they are not seen (it hides its bed), but for the one that comes out of it.
    this.root.visible = lejos < (nace ? 900 : ALCANCE);
    if (!this.root.visible) return;
    this.uT.value = t;
    this.uLuz.value = 0.55 + 0.45 * dia;
    let hecha = false;
    this.hay(t).forEach(({ insignia, gesta, ahora }, i) => {
      const v = this.vientres[i === 0 ? 0 : 1 + gesta.hueco]!;
      const e = esferaDe(gesta, this.cuna);
      const abre = gesta.donde === "nace" ? Math.min(1, gesta.paso * 5) : 0;
      v.g.visible = bajo && abre < 1;
      v.g.position.set(e.x, e.y, e.z);
      // The newest grows its water from nothing.
      const brota = i === 5 ? Math.min(1, gesta.s * 60) : 1;
      v.g.scale.setScalar(e.r * Math.max(0.05, brota) * (1 + 0.012 * Math.sin(t * 0.8 + i)));
      v.fuera.material.uniforms.uAlfa!.value = 0.85 * (1 - abre);
      v.fuera.scale.setScalar(1 + 0.25 * abre);
      const am = Math.min(0.95, tallaVista(ahora.largo) * 1.15 + 0.08);
      v.amnios.visible = ahora.etapa.desde > 0 && !["segmentacion", "blastocisto"].includes(ahora.etapa.id);
      v.amnios.scale.setScalar(am);
      v.amnios.material.uniforms.uAlfa!.value = 0.6 * (1 - abre);
      v.amnios.material.uniforms.uVenas!.value = Math.min(1, ahora.miembros * 1.3);
      v.luz.material.opacity = 0.3 * (1 - abre);
      v.cria.root.visible = abre === 0;
      if (!v.g.visible) return;
      v.cria.frame(t, gesta.orden, ahora.parecido);
      // At most one new skin a frame.
      if (!hecha && v.cria.toca(insignia.especie, gesta.s)) {
        hecha = true;
        v.cria.hacer(figuraDeEspecie(insignia.especie)!, insignia.especie, gesta.s, ahora);
      }
    });
    this.nacer(t);
  }

  /** The newborn: out of its womb, between the roots, up through the lake's top and away to its guardian. */
  private nacer(t: number): void {
    const g = gestaEn(t)[0]!;
    const id = this.insignia(g).especie;
    for (const [k, n] of this.nacidas) n.visible = g.donde === "nace" && k === id;
    if (g.donde !== "nace") return;
    let n = this.nacidas.get(id);
    if (!n) {
      const m = figuraDeEspecie(id)!;
      // As born (big head, short snout, no horn, tusks nor mane yet), stretched as in a leap: it swims, then flies.
      const e = esqueletoFeto(m.esqueleto, { ...formaDe(m.esqueleto, { curvatura: 0, cabeza: 0.28, miembros: 1, parecido: 1 }), flexion: 0, parpados: 0 });
      n = new THREE.Mesh(fundirFeto(m, e, SALTO, 1, 64), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }));
      n.name = `nacida-${id}`;
      n.frustumCulled = false;
      this.vestir(n);
      this.ondular(n.material); // (after: dressing it changes its material for a copy, without its hooks)
      this.root.add(n);
      this.nacidas.set(id, n);
    }
    const p = salidaDe(g.paso, this.cuna);
    const q = salidaDe(Math.min(1, g.paso + 0.01), this.cuna);
    // It does not grow while it leaves (fauna/domain/vientre.ts); over the lake, yes: towards the size of the emblems.
    n.scale.setScalar(this.cuna.mayor.r * tallaVista(1) * (1 + 3 * Math.max(0, g.paso - 0.66)));
    n.position.set(p.x, p.y, p.z);
    const [dx, dy, dz] = [q.x - p.x, q.y - p.y, q.z - p.z];
    if (Math.hypot(dx, dy, dz) > 1e-6) n.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)) * 0.8, Math.atan2(dx, dz), 0, "YXZ");
  }

  /** Its skin, with its body waving as it swims (one skin, no bones: the wave runs from its head to its tail). */
  private ondular(m: THREE.Material): void {
    const antes = m.onBeforeCompile;
    const clave = m.customProgramCacheKey();
    m.onBeforeCompile = (s, r) => {
      antes.call(m, s, r);
      s.uniforms.uTn = this.uT;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTn;").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y += 0.09 * sin(position.z * 2.6 + uTn * 4.5) * (0.35 + abs(position.z));");
    };
    m.customProgramCacheKey = () => `nacida-colosal|${clave}`;
    m.needsUpdate = true;
  }

  /** Where the one being born is (the world), if any is. */
  naciendo(t: number): { readonly insignia: InsigniaDef; readonly x: number; readonly y: number; readonly z: number; readonly paso: number } | undefined {
    const g = gestaEn(t)[0]!;
    if (g.donde !== "nace") return undefined;
    const p = salidaDe(g.paso, this.cuna);
    return { insignia: this.insignia(g), x: this.cuna.centro.x + p.x, y: this.cuna.centro.y + p.y, z: this.cuna.centro.z + p.z, paso: g.paso };
  }
}

function brillo(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,0.55)");
  r.addColorStop(0.5, "rgba(255,255,255,0.18)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
