import * as THREE from "three";
import { Impulsos, type V3 } from "@modules/magia/domain/impulso";
import { VELADO } from "./espiritus";

/**
 * FLYING, SEEN (docs/design/vuelo-impulsos.md; modules/magia/domain/impulso.ts says when each impulse comes and which
 * way): whoever flies does not move a limb. The air's particles in front of them part, go round them and close behind; and
 * each impulse is a ring of energy that opens on the other side of where it pushes. It hangs from the same group as the
 * body, not from it: the body's own turns do not turn the air. Two shaders, five meshes at most, nothing to download.
 */
const HEBRAS = 46;
const TRAMOS = 10;
const ANILLOS = 4;
const VIVE_S = 0.8;
/** Farther than this in a second it did not fly there: it was put there. */
const SALTO_MS = 400;
const COLOR = { aire: 0x9ad2ff, energia: 0x4db8ff, nucleo: 0xffe2a0 } as const;
const PV = "#include <common>\n#include <logdepthbuf_pars_vertex>";
const PF = "#include <common>\n#include <logdepthbuf_pars_fragment>";
/** Right by the lens it is not drawn: in the first person one sees the air go by, not a wall. */
const CERCA = "smoothstep(.3, 1.2, vD)";

/** Strands: x along (0…1), y the side, z which one. */
function hebras(): THREE.BufferGeometry {
  const p: number[] = [];
  const i: number[] = [];
  for (let h = 0; h < HEBRAS; h++)
    for (let k = 0; k <= TRAMOS; k++) {
      p.push(k / TRAMOS, -1, h, k / TRAMOS, 1, h);
      if (k === TRAMOS) continue;
      const b = 2 * (h * (TRAMOS + 1) + k);
      i.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(i);
  return g;
}

const corriente = (u: Record<string, THREE.IUniform>): THREE.ShaderMaterial =>
  new THREE.ShaderMaterial({
    ...VELADO,
    side: THREE.DoubleSide,
    uniforms: u,
    vertexShader: /* glsl */ `
      ${PV}
      uniform vec3 uDir;
      uniform float uAlto, uPaso;
      varying float vS, vL, vA, vD;
      float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      // A line of the air's flow, in heights of the body: s ahead (+) or behind (−) of its middle; it opens before it and closes after.
      vec3 donde(float s, float i, vec3 x, vec3 y) {
        float r0 = .05 + .75 * sqrt(h1(i + 3.)), a = 6.2832 * h1(i + 7.);
        float abre = 1. / (1. + pow(abs(s - .05) / (s > .05 ? .75 : 1.15), 3.));
        float r = sqrt(r0 * r0 + .42 * abre);
        return uDir * s + (x * cos(a) + y * sin(a)) * r;
      }
      void main() {
        float i = position.z, l = h1(i + 11.) < .5 ? .05 : .22 + .4 * h1(i + 13.);
        float u = fract(h1(i + 17.) + uPaso * (.8 + .4 * h1(i + 19.)));
        float s = mix(1.7, -2., u) + position.x * l;
        vec3 x = normalize(cross(uDir, abs(uDir.y) > .85 ? vec3(0., 0., 1.) : vec3(0., 1., 0.))), y = cross(x, uDir);
        vec4 p = modelViewMatrix * vec4(donde(s, i, x, y) * uAlto, 1.), q = modelViewMatrix * vec4(donde(s + .03, i, x, y) * uAlto, 1.);
        vec2 t = normalize(q.xy / -q.z - p.xy / -p.z + 1e-6);
        p.xy += vec2(-t.y, t.x) * position.y * uAlto * (l < .1 ? .009 : .0055) * (.6 + .8 * h1(i + 23.));
        vS = position.x; vL = position.y; vD = -p.z / uAlto;
        vA = smoothstep(0., .14, u) * smoothstep(1., .6, u) * (l < .1 ? .8 : .5);
        gl_Position = projectionMatrix * p;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: /* glsl */ `
      ${PF}
      uniform vec3 uColor;
      uniform float uK;
      varying float vS, vL, vA, vD;
      void main() {
        #include <logdepthbuf_fragment>
        float a = (1. - vL * vL) * sin(3.1416 * clamp(vS, 0., 1.)) * vA * uK * ${CERCA};
        gl_FragColor = vec4(uColor * a * .8, a * .8);
        #include <colorspace_fragment>
      }`,
  });

/** An impulse's ring: a flared band, bright at its rim, with grains that go out with it. */
const anillo = (): THREE.ShaderMaterial =>
  new THREE.ShaderMaterial({
    ...VELADO,
    side: THREE.DoubleSide,
    uniforms: { uEdad: { value: 0 }, uK: { value: 0 }, uAlto: { value: 1 }, uColor: { value: new THREE.Color(COLOR.energia) }, uNucleo: { value: new THREE.Color(COLOR.nucleo) } },
    vertexShader: /* glsl */ `
      ${PV}
      uniform float uAlto;
      varying vec2 vU;
      varying float vD;
      void main() {
        vU = uv;
        vec4 p = modelViewMatrix * vec4(position, 1.);
        vD = -p.z / uAlto;
        gl_Position = projectionMatrix * p;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: /* glsl */ `
      ${PF}
      uniform float uEdad, uK;
      uniform vec3 uColor, uNucleo;
      varying vec2 vU;
      varying float vD;
      float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      void main() {
        #include <logdepthbuf_fragment>
        float filo = smoothstep(.3, .0, abs(vU.y - .82)), cola = smoothstep(0., .8, vU.y) * step(vU.y, .82);
        float c = floor(vU.x * 56.), grano = step(.45, h1(c)) * smoothstep(.5, .1, abs(fract(vU.x * 56.) - .5)) * smoothstep(.2, .0, abs(vU.y - .15 - .6 * h1(c + 5.)));
        float a = uK * pow(1. - uEdad, 1.6) * smoothstep(0., .08, uEdad) * ${CERCA};
        vec3 col = mix(uNucleo, uColor, smoothstep(0., .45, uEdad));
        gl_FragColor = vec4(col * (filo * .5 + cola * .16 + grano * .5) * a, a * (filo * .55 + cola * .2 + grano * .45));
        #include <colorspace_fragment>
      }`,
  });

interface Anillo {
  readonly malla: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly en: THREE.Vector3;
  readonly sale: THREE.Vector3;
  edad: number;
  fuerza: number;
}
const Y = new THREE.Vector3(0, 1, 0);

export class ImpulsoVuelo {
  readonly root = new THREE.Group();
  private readonly motor = new Impulsos();
  private readonly aire: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly u: Record<"uDir" | "uAlto" | "uPaso" | "uK" | "uColor", THREE.IUniform>;
  private readonly anillos: Anillo[] = [];
  private readonly antes = new THREE.Vector3();
  private readonly v = new THREE.Vector3();
  private readonly dir = new THREE.Vector3(0, 1, 0);
  private vuela = false;
  private siguiente = 0;
  /** Impulses given so far (for the live checks). */
  dados = 0;

  constructor() {
    this.root.name = "impulso-vuelo";
    this.u = { uDir: { value: this.dir }, uAlto: { value: 1 }, uPaso: { value: 0 }, uK: { value: 0 }, uColor: { value: new THREE.Color(COLOR.aire) } };
    this.aire = new THREE.Mesh(hebras(), corriente(this.u));
    this.aire.name = "impulso-aire";
    // A band that opens towards where its air goes (its +Y).
    const banda = new THREE.CylinderGeometry(1, 0.62, 0.5, 56, 1, true);
    for (let i = 0; i < ANILLOS; i++) {
      const malla = new THREE.Mesh(banda, anillo());
      malla.name = "impulso-anillo";
      this.anillos.push({ malla, en: new THREE.Vector3(), sale: new THREE.Vector3(), edad: 1, fuerza: 0 });
    }
    for (const m of [this.aire, ...this.anillos.map((a) => a.malla)]) {
      m.frustumCulled = false;
      m.visible = false;
      m.renderOrder = 6;
      this.root.add(m);
    }
  }

  /** The speed it flies at now, m/s, eased (from where it has been). */
  get velocidad(): V3 {
    return this.v;
  }

  /** Each frame, once the body has moved: its feet, in the frame `root` hangs from, or nothing if it does not fly (what it gave dies away). `alto`: its height, m. */
  update(dt: number, pies: V3 | undefined, alto: number): void {
    if (dt <= 0) return;
    const k = this.u.uK;
    if (pies) {
      const { x, z } = pies;
      const y = pies.y + alto * 0.52;
      const d = this.vuela ? Math.hypot(x - this.antes.x, y - this.antes.y, z - this.antes.z) / dt : Infinity;
      const a = 1 - Math.exp(-14 * dt);
      if (d < SALTO_MS) for (const [e, q] of [["x", x], ["y", y], ["z", z]] as const) this.v[e] += ((q - this.antes[e]) / dt - this.v[e]) * a;
      else this.v.set(0, 0, 0);
      this.antes.set(x, y, z);
      this.vuela = true;
      const i = this.motor.paso(dt, this.v);
      if (i) this.abre(i.hacia, i.fuerza, alto);
      const rapidez = this.v.length();
      if (rapidez > 0.3) {
        _v.copy(this.v).divideScalar(rapidez);
        // (Back the way it came there is no turn to ease: halfway the two ends cancel out.)
        if (this.dir.dot(_v) < -0.9) this.dir.copy(_v);
        else this.dir.lerp(_v, a).normalize();
      }
      this.u.uAlto.value = alto;
      // At high speed no faster than the eye can follow.
      this.u.uPaso.value += dt * Math.min(1.9, rapidez / (3.7 * alto));
      k.value += (Math.min(1, Math.max(0, rapidez - 0.6) / (2.5 * alto)) * 0.9 - k.value) * Math.min(1, dt * 5);
    } else {
      if (this.vuela) this.motor.para(), this.v.set(0, 0, 0);
      this.vuela = false;
      k.value *= Math.exp(-6 * dt);
    }
    this.aire.visible = k.value > 0.01;
    this.aire.position.copy(this.antes);
    for (const a of this.anillos) {
      if (a.edad >= 1) continue;
      a.edad = Math.min(1, a.edad + dt / VIVE_S);
      const s = a.malla;
      s.visible = a.edad < 1;
      const abre = 1 - (1 - a.edad) ** 2.2;
      const h = this.u.uAlto.value as number;
      s.scale.setScalar(h * (0.16 + (0.35 + 0.5 * a.fuerza) * abre));
      s.position.copy(a.en).addScaledVector(a.sale, h * (0.5 + 0.9 * abre));
      s.material.uniforms.uEdad!.value = a.edad;
      s.material.uniforms.uAlto!.value = h;
    }
  }

  /** An impulse towards `hacia`: its ring opens behind, and stays where it was given. */
  private abre(hacia: V3, fuerza: number, alto: number): void {
    const a = this.anillos[this.siguiente]!;
    this.siguiente = (this.siguiente + 1) % ANILLOS;
    this.dados++;
    a.en.copy(this.antes);
    a.sale.set(-hacia.x, -hacia.y, -hacia.z);
    a.edad = 0;
    a.fuerza = fuerza;
    this.u.uAlto.value = alto;
    a.malla.quaternion.setFromUnitVectors(Y, a.sale);
    a.malla.material.uniforms.uK!.value = 0.28 + 0.42 * fuerza;
  }

  dispose(): void {
    this.root.removeFromParent();
    this.aire.geometry.dispose();
    this.aire.material.dispose();
    this.anillos[0]!.malla.geometry.dispose();
    for (const a of this.anillos) a.malla.material.dispose();
  }
}
const _v = new THREE.Vector3();
