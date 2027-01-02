import * as THREE from "three";
import { PUESTOS, dondeEspiritu } from "@modules/jefes/domain/espiritus";
import { descargar, montarGlb } from "./descarga";

/**
 * THE SPIRITS OF A FINAL BOSS (Berón's sheets, 2026-12-26): the animals of its sanctuary, half manifested in light round its
 * body, and the strands of that light that climb and swirl about it. Shared by every sanctuary: it takes a list of animals
 * (public/modelos/espiritus/<id>.glb, tools/blender/espiritus.py) and two colours, the lines' and the inside's.
 *
 * The glb's colours are not colours: red = how far along the body the point is from the head (0…1), so that `hasta` leaves
 * only the bust or the whole animal; green = the lines drawn inside; blue = how near the middle of an eye.
 */
export interface LuzEspiritu {
  readonly borde: number;
  readonly dentro: number;
}

export interface OpcionesEspiritus {
  readonly animales: readonly string[];
  readonly luz: LuzEspiritu;
  /** The boss's height, m. */
  readonly alto: number;
  /** How much of each animal is manifested: about 0.4 the bust, 1 the whole of it. */
  readonly hasta?: number;
  /** How many strands of light round the body. */
  readonly hebras?: number;
}

export const RUIDO = /* glsl */ `
float hh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float rr(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;

/** Light laid over the scene: it adds, and veils a little what is behind, so that it also reads against a bright sky. */
export const VELADO: THREE.ShaderMaterialParameters = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
};

interface Uniformes {
  [k: string]: THREE.IUniform;
  uT: THREE.IUniform<number>;
  uK: THREE.IUniform<number>;
  uBorde: THREE.IUniform<THREE.Color>;
  uDentro: THREE.IUniform<THREE.Color>;
}

/** `fondo`: only its depth, drawn first, so that the light shows the near side alone and not all its layers at once. */
function materialCuerpo(comunes: Uniformes, hasta: number, fase: number, fondo: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...VELADO,
    side: THREE.DoubleSide,
    ...(fondo ? { defines: { FONDO: 1 }, depthWrite: true, colorWrite: false } : {}),
    uniforms: { ...comunes, uHasta: { value: hasta }, uFase: { value: fase } },
    vertexShader: /* glsl */ `
      attribute vec4 color;
      uniform float uT, uHasta, uFase;
      varying vec3 vN, vV, vP, vC;
      ${RUIDO}
      void main() {
        vC = color.rgb; vP = position;
        // What is going out streams back and sways like smoke.
        float s = smoothstep(uHasta - .30, uHasta, color.r);
        vec3 p = position;
        p += s * vec3(sin(uT * 1.1 + p.y * 5. + uFase), .5 * sin(uT * .8 + p.z * 4. + uFase), -.6) * .10;
        vec4 q = modelViewMatrix * vec4(p, 1.);
        vN = normalMatrix * normal; vV = -q.xyz;
        gl_Position = projectionMatrix * q;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uT, uK, uHasta, uFase;
      uniform vec3 uBorde, uDentro;
      varying vec3 vN, vV, vP, vC;
      ${RUIDO}
      void main() {
        float c = abs(dot(normalize(vN), normalize(vV)));
        float n = rr(vP * 7. + vec3(0., -uT * .5, uFase));
        float queda = 1. - smoothstep(uHasta - .26, uHasta, vC.r + (n - .5) * .22);
        #ifdef FONDO
        if (queda < .06) discard;
        gl_FragColor = vec4(0.);
        #else
        // Thin threads of light over the skin, the drawn lines, the outline and a glow that grows towards it.
        // (their width is in the animal's own size: the noise's distance to its middle over how fast it changes)
        float px = length(fwidth(vP));
        float r1 = rr(vP * vec3(8., 5., 3.5) + vec3(uFase, -uT * .3, 0.)) - .5, r2 = rr(vP.zxy * vec3(11., 7., 6.) + vec3(uT * .2, uFase, 3.)) - .5;
        float d1 = abs(r1) * px / max(fwidth(r1), 1e-4), d2 = abs(r2) * px / max(fwidth(r2), 1e-4);
        float hebra = max(smoothstep(.010 + px, .002, d1), .55 * smoothstep(.007 + px, .001, d2)) * smoothstep(.35, .75, n + .18);
        float filo = 1. - smoothstep(.06, .34 + fwidth(c) * 1.5, c), halo = pow(1. - c, 2.);
        // The eye: its light, the dark round it and the lid's line.
        float ojo = smoothstep(.64, .70, vC.b), parpado = smoothstep(.055 + fwidth(vC.b), .02, abs(vC.b - .36)), cuenca = smoothstep(.30, .42, vC.b) * (1. - ojo);
        float linea = max(max(filo, parpado), max(smoothstep(.50, .66 + fwidth(vC.g) * .5, vC.g) * .66, hebra * .22)) * (1. - cuenca * .8 * (1. - parpado));
        float a = queda * uK;
        vec3 col = uDentro * (.05 + .10 * n + .55 * halo) * (1. - cuenca * .6) + uBorde * (linea * .80 + ojo * 1.3);
        gl_FragColor = vec4(col * a, a * min(1., .28 + .5 * linea + ojo));
        #endif
        #include <colorspace_fragment>
      }`,
  });
}

/** Strands: ribbons that face the camera, each a path the vertex shader draws: x along (0…1), y the side, z its number. */
function geometriaHebras(n: number, tramos: number): THREE.BufferGeometry {
  const p: number[] = [];
  const i: number[] = [];
  for (let h = 0; h < n; h++)
    for (let k = 0; k <= tramos; k++) {
      p.push(k / tramos, -1, h, k / tramos, 1, h);
      if (k === tramos) continue;
      const b = 2 * (h * (tramos + 1) + k);
      i.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(i);
  return g;
}

function hebras(comunes: Uniformes, n: number, alto: number): THREE.Mesh {
  const m = new THREE.ShaderMaterial({
    ...VELADO,
    side: THREE.DoubleSide,
    uniforms: { ...comunes, uAlto: { value: alto } },
    vertexShader: /* glsl */ `
      uniform float uT, uAlto;
      varying float vS, vL, vF;
      float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      // Round the body: it is born at the legs, goes out and climbs turning, and ends curling away from the shoulders.
      vec3 donde(float s, float i) {
        float a0 = h1(i) * 6.2832, g = h1(i + 7.) < .5 ? -1. : 1.;
        float y0 = h1(i + 3.) * .55, y1 = y0 + .25 + .38 * h1(i + 5.);
        float a = a0 + g * s * (1.8 + 2.2 * h1(i + 11.)) + .22 * sin(uT * .7 + i + s * 5.);
        float r = .13 + .20 * sin(3.1416 * min(1., s * 1.25)) * (.6 + .7 * h1(i + 13.)) + .16 * s * s * h1(i + 17.);
        r += .030 * sin(s * 17. + uT * 1.7 + i * 3.);
        float y = mix(y0, y1, s) + .028 * sin(s * 12. - uT * 1.3 + i * 5.);
        return vec3(sin(a) * r, y, cos(a) * r - .03) * uAlto;
      }
      void main() {
        float s = position.x, i = position.z;
        vec4 p = modelViewMatrix * vec4(donde(s, i), 1.);
        vec4 q = modelViewMatrix * vec4(donde(s + .012, i), 1.);
        vec2 t = normalize(q.xy - p.xy + 1e-5);
        float w = uAlto * (.0035 + .011 * h1(i + 19.)) * sin(3.1416 * clamp(s * 1.02, 0., 1.)) * (1. + .7 * sin(s * 9. + i + uT));
        p.xy += vec2(-t.y, t.x) * position.y * w;
        vS = s; vL = position.y; vF = h1(i + 23.);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uT, uK;
      uniform vec3 uBorde, uDentro;
      varying float vS, vL, vF;
      void main() {
        float nervio = smoothstep(.45, .0, abs(abs(vL) - .72)) , velo = 1. - vL * vL;
        float corre = .45 + .55 * sin(vS * 9. - uT * (1.2 + vF) + vF * 30.);
        float a = uK * smoothstep(0., .14, vS) * smoothstep(1., .55, vS) * (.35 + .65 * corre);
        vec3 col = uBorde * nervio * .62 + uDentro * velo * .42;
        gl_FragColor = vec4(col * a, a * (.10 + .22 * nervio));
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Mesh(geometriaHebras(n, 44), m);
  o.name = "hebras";
  o.frustumCulled = false;
  return o;
}

function chispas(comunes: Uniformes, n: number, alto: number): THREE.Points {
  const g = new THREE.BufferGeometry();
  const p: number[] = [];
  for (let i = 0; i < n; i++) p.push((i * 0.6180339) % 1, (i * 0.7548777) % 1, (i * 0.5698403) % 1);
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({
    ...VELADO,
    uniforms: { ...comunes, uAlto: { value: alto } },
    vertexShader: /* glsl */ `
      uniform float uT, uAlto;
      varying float vA;
      void main() {
        float k = fract(position.y + uT * (.03 + .05 * position.z));
        float a = position.x * 6.2832 + uT * .15 + k * 1.5, r = .16 + .34 * position.z;
        vec4 q = modelViewMatrix * vec4(vec3(sin(a) * r, k * 1.08, cos(a) * r) * uAlto, 1.);
        vA = sin(3.1416 * k) * (.4 + .6 * sin(uT * 5. + position.x * 90.));
        gl_Position = projectionMatrix * q;
        gl_PointSize = clamp(uAlto * (.004 + .006 * position.x) * projectionMatrix[1][1] * 500. / -q.z, 1., 7.);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK;
      uniform vec3 uBorde;
      varying float vA;
      void main() {
        float a = smoothstep(.5, .1, length(gl_PointCoord - .5)) * max(vA, 0.) * uK;
        gl_FragColor = vec4(uBorde * a, a * .3);
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Points(g, m);
  o.name = "chispas";
  o.frustumCulled = false;
  return o;
}

const cargas = new Map<string, Promise<THREE.BufferGeometry>>();
export const urlEspiritu = (id: string): string => `${import.meta.env.BASE_URL}modelos/espiritus/${id}.glb`;

/** An animal's sculpted light, fetched once and shared. */
export function cargarEspiritu(id: string): Promise<THREE.BufferGeometry> {
  let c = cargas.get(id);
  if (!c) {
    const url = urlEspiritu(id);
    c = descargar(url, async (datos, tex) => {
      const gltf = await montarGlb(datos, tex);
      let g: THREE.BufferGeometry | undefined;
      gltf.scene.traverse((o) => void ((o as THREE.Mesh).isMesh && (g ??= (o as THREE.Mesh).geometry)));
      if (!g?.getAttribute("color")) throw new Error(`${url}: sin malla con color`);
      // (three hands an RGB colour to a vec4 with w = 1)
      return g;
    });
    c.catch(() => cargas.delete(id));
    cargas.set(id, c);
  }
  return c;
}

export class EspiritusJefe {
  readonly root = new THREE.Group();
  private readonly comunes: Uniformes;
  private readonly cuerpos: { readonly g: THREE.Object3D; readonly i: number }[] = [];
  private t = 0;
  /** Resolves when every animal has arrived (or failed). */
  readonly listo: Promise<void>;

  constructor(private readonly o: OpcionesEspiritus) {
    this.root.name = "espiritus";
    this.comunes = { uT: { value: 0 }, uK: { value: 1 }, uBorde: { value: new THREE.Color(o.luz.borde) }, uDentro: { value: new THREE.Color(o.luz.dentro) } };
    this.root.add(hebras(this.comunes, o.hebras ?? 26, o.alto), chispas(this.comunes, 90, o.alto));
    this.listo = Promise.all(
      o.animales.slice(0, PUESTOS.length).map((id, i) =>
        cargarEspiritu(id).then((geo) => {
          const capa = (f: boolean): THREE.Mesh => new THREE.Mesh(geo, materialCuerpo(this.comunes, o.hasta ?? 0.42, i * 2.4, f));
          const g = capa(false), fondo = capa(true);
          g.name = fondo.name = `espiritu-${id}`;
          fondo.renderOrder = 1;
          g.renderOrder = 2;
          g.add(fondo);
          this.cuerpos.push({ g, i });
          this.root.add(g);
          this.poner();
        }, () => undefined),
      ),
    ).then(() => undefined);
  }

  /** How much of the light there is: 0 none … 1 all of it. */
  set fuerza(k: number) {
    this.comunes.uK.value = k;
    this.root.visible = k > 0.004;
  }

  private poner(): void {
    for (const { g, i } of this.cuerpos) {
      const e = dondeEspiritu(PUESTOS[i]!, i, this.t, this.o.alto);
      g.position.set(e.x, e.y, e.z);
      g.rotation.set(0.06 * Math.sin(this.t * 0.7 + i), e.rumbo, 0.05 * Math.sin(this.t * 0.5 + i * 2));
      g.scale.setScalar(e.talla);
    }
  }

  frame(dt: number): void {
    if (!this.root.visible) return;
    this.t += dt;
    this.comunes.uT.value = this.t;
    this.poner();
  }

  /** Frees what is its own (the animals' shapes stay, shared). */
  dispose(): void {
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.material) return;
      (m.material as THREE.Material).dispose();
      if (!o.name.startsWith("espiritu-")) m.geometry.dispose();
    });
    this.root.removeFromParent();
  }
}
