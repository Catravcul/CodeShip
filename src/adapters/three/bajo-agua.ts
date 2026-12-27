import * as THREE from "three";

/**
 * BAJO EL AGUA de un lago o del mar: el aire de la escena se vuelve agua (niebla verdeazul que se oscurece al bajar), motas en
 * suspensión alrededor de quien bucea y haces de luz que caen de la superficie; en el mar, también la superficie vista desde abajo. Nuestro (aspecto).
 */
const CLARO = new THREE.Color(0x2f8f92);
const OSCURO = new THREE.Color(0x0a3a44);
/** How far one sees: the fog's density at the top and at the bottom (1/m). */
const DENSIDAD = [0.011, 0.0155] as const;

export class BajoAgua {
  readonly root = new THREE.Group();
  readonly color = new THREE.Color();
  densidad: number = DENSIDAD[0];
  private readonly motas: THREE.Points;
  private readonly haces: THREE.Mesh;
  private readonly techo: THREE.Mesh | undefined;
  private readonly uDensidad = { value: 0 };
  private readonly uT = { value: 0 };
  private readonly uLuz = { value: 1 };

  /** `claro`, `oscuro`: the water's colour near the top and deep down (a lake's green-blue unless told). */
  constructor(
    cuantas: number,
    private readonly claro = CLARO,
    private readonly oscuro = OSCURO,
    /** Its top seen from below too (where the scene's own water has only an upper face). */
    conTecho = false,
  ) {
    this.root.name = "bajo-agua";
    this.root.visible = false;
    const LADO = 40;
    const p = new Float32Array(cuantas * 3);
    for (let i = 0; i < p.length; i++) p[i] = ((Math.sin(i * 91.7) * 43758.5453) % 1) * LADO;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    this.motas = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uT: this.uT, uCam: { value: new THREE.Vector3() }, uLuz: this.uLuz },
        // A box of motes that goes with her: each wraps round to the other side.
        vertexShader: /* glsl */ `
          uniform float uT; uniform vec3 uCam; varying float vA;
          void main() {
            vec3 q = position + vec3(sin(uT * 0.21 + position.y) * 0.8, uT * 0.12, cos(uT * 0.17 + position.x) * 0.8);
            vec3 d = mod(q - uCam + ${(LADO / 2).toFixed(1)}, ${LADO.toFixed(1)}) - ${(LADO / 2).toFixed(1)};
            vec4 v = viewMatrix * vec4(uCam + d, 1.0);
            float l = length(d);
            vA = smoothstep(${(LADO / 2).toFixed(1)}, 4.0, l) * smoothstep(0.6, 2.0, l);
            gl_PointSize = clamp(70.0 / -v.z, 1.5, 7.0);
            gl_Position = projectionMatrix * v;
          }`,
        fragmentShader: "uniform float uLuz; varying float vA; void main() { float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vec3(0.75, 1.0, 0.95) * (0.3 + 0.7 * uLuz), vA * 0.4 * (1.0 - 2.0 * r)); }",
      }),
    );
    this.motas.frustumCulled = false;
    this.motas.renderOrder = 7;
    // The shafts: tall thin sheets round her, faint, leaning with the light.
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i < 14; i++) {
      const a = i * 2.399;
      const r = 9 + ((i * 37) % 23);
      const w = 1.2 + (i % 4) * 0.7;
      const b = pos.length / 3;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      const [ux, uz] = [-Math.sin(a) * w, Math.cos(a) * w];
      pos.push(x - ux, 0, z - uz, x + ux, 0, z + uz, x - ux * 2 + 6, -34, z - uz * 2 + 3, x + ux * 2 + 6, -34, z + uz * 2 + 3);
      uv.push(0, 0, 1, 0, 0, 1, 1, 1);
      idx.push(b, b + 1, b + 3, b, b + 3, b + 2);
    }
    const h = new THREE.BufferGeometry();
    h.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    h.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    h.setIndex(idx);
    this.haces = new THREE.Mesh(
      h,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uT: this.uT, uLuz: this.uLuz },
        vertexShader: "varying vec2 vUv; varying float vX; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vX = w.x + w.z; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: "uniform float uT; uniform float uLuz; varying vec2 vUv; varying float vX; void main() { float b = sin(vUv.x * 3.1416); float a = b * b * (1.0 - vUv.y) * (0.5 + 0.5 * sin(uT * 0.4 + vX * 0.31)); gl_FragColor = vec4(vec3(0.35, 0.75, 0.7) * uLuz, a * 0.16); }",
      }),
    );
    this.haces.frustumCulled = false;
    this.haces.renderOrder = 6;
    this.root.add(this.motas, this.haces);
    if (conTecho) {
      // Straight up, the sky's light broken by the waves; towards the horizon, a mirror of the deep (Snell's window).
      this.techo = new THREE.Mesh(
        new THREE.CircleGeometry(400, 48).rotateX(Math.PI / 2),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: { uT: this.uT, uLuz: this.uLuz, uColor: { value: this.color }, uDensidad: this.uDensidad },
          vertexShader: "varying vec3 vW; varying vec3 vV; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vV = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }",
          fragmentShader: /* glsl */ `
            uniform float uT; uniform float uLuz; uniform vec3 uColor; uniform float uDensidad; varying vec3 vW; varying vec3 vV;
            float onda(vec2 p) {
              float s = 0.0;
              for (int i = 0; i < 4; i++) { float f = float(i); vec2 d = vec2(cos(f * 1.9 + 0.4), sin(f * 1.9 + 0.4)); s += abs(sin(dot(p, d) * (0.22 + 0.17 * f) + uT * (0.5 + 0.2 * f) + 1.7 * sin(dot(p, d.yx) * 0.11 + uT * 0.2))); }
              return 1.0 - s / 4.0;
            }
            void main() {
              float l = length(vV);
              float arriba = abs(vV.y) / l;
              float red = pow(onda(vW.xz), 3.0) * 2.2;
              float ventana = smoothstep(0.35, 0.8, arriba);
              vec3 c = mix(uColor * 0.9, vec3(0.45, 0.80, 0.90) * uLuz, 0.25 + 0.55 * ventana) + vec3(0.6, 0.85, 0.9) * red * (0.15 + 0.5 * ventana) * (0.15 + 0.85 * uLuz);
              float n = 1.0 - exp(-uDensidad * uDensidad * l * l);
              gl_FragColor = vec4(mix(c, uColor, n), mix(0.62, 1.0, n));
            }`,
        }),
      );
      this.techo.renderOrder = 5;
      this.root.add(this.techo);
    }
  }

  /** `hondo`: how far under the top the camera is, m (not under it: ≤ 0). `luz`: 0 night … 1 day. Whether it is under. */
  frame(t: number, cam: THREE.Vector3, hondo: number, luz: number): boolean {
    this.root.visible = hondo > 0;
    if (hondo <= 0) return false;
    const k = Math.min(1, hondo / 45);
    this.uT.value = t;
    this.uLuz.value = luz;
    this.color.copy(this.claro).lerp(this.oscuro, Math.sqrt(k)).multiplyScalar(0.18 + 0.82 * luz);
    this.densidad = DENSIDAD[0] + (DENSIDAD[1] - DENSIDAD[0]) * k;
    ((this.motas.material as THREE.ShaderMaterial).uniforms.uCam!.value as THREE.Vector3).copy(cam);
    // (they stay put as she moves: every 24 m they are set about her anew)
    this.haces.position.set(Math.round(cam.x / 24) * 24, cam.y + hondo, Math.round(cam.z / 24) * 24);
    this.uDensidad.value = this.densidad;
    this.techo?.position.set(cam.x, cam.y + hondo, cam.z);
    return true;
  }
}
