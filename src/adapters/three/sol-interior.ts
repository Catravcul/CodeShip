import * as THREE from "three";

/**
 * EL INTERIOR DEL SOL Y LA LLEGADA A LA TIERRA (T126, D168; docs/design/santuario8-sol.md §9). Lo que se ve al bajar
 * de la fotosfera al centro: el plasma de alrededor cambia de color y de movimiento con la capa (la zona convectiva hierve
 * en columnas que suben y bajan, en la radiativa la luz rebota en zigzag, en el núcleo destella la fusión), dos velos
 * marcan los bordes de las capas (la tacoclina y el borde del núcleo) y abajo del todo está el pozo que parece el
 * universo: un lago cuya superficie es una ventana a un cielo de estrellas, nebulosas y galaxias (ficción nuestra).
 * Coordenadas: x, z en la planta del interior (el eje del descenso en 0, 0) e y = −profundidad (m de escena).
 * Las capas, sus números y la escala: modules/sol/data/capas.ts y data/mision.ts.
 */

const NOISE = /* glsl */ `
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * n3(p); p *= 2.03; a *= 0.5; } return s; }
`;

/** El color del plasma de cada capa: f = fracción del descenso (0 fotosfera, 1 centro); los bordes, a 0,3 y 0,75. */
const CAPA_COLOR = /* glsl */ `
vec3 capaColor(float f) {
  vec3 conv = vec3(1.0, 0.42, 0.12), rad = vec3(1.0, 0.86, 0.55), nuc = vec3(0.92, 0.95, 1.0);
  vec3 c = mix(conv, rad, smoothstep(0.26, 0.34, f));
  return mix(c, nuc, smoothstep(0.71, 0.79, f));
}
`;

const FONDO_VERT = /* glsl */ `
varying vec3 vDir;
void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const FONDO_FRAG = /* glsl */ `
uniform float uT, uF;
varying vec3 vDir;
${NOISE}
${CAPA_COLOR}
void main() {
  vec3 d = normalize(vDir);
  vec3 base = capaColor(uF);
  float conv = 1.0 - smoothstep(0.26, 0.34, uF);
  float nuc = smoothstep(0.71, 0.79, uF);
  // Convective zone: columns of plasma that rise (bright) and sink (dark), stretched up and down.
  float cel = fbm(vec3(d.x * 5.0, d.y * 1.6 - uT * 0.25, d.z * 5.0));
  float colum = fbm(vec3(d.x * 9.0, d.y * 2.5 + uT * 0.4, d.z * 9.0));
  float boil = mix(cel, colum, 0.5);
  // Radiative zone: a fine, even glow that shimmers.
  float brillo = 0.75 + 0.25 * fbm(d * 14.0 + uT * 0.6);
  // Core: white heat that throbs (fusion).
  float late = 0.85 + 0.15 * sin(uT * 3.0 + fbm(d * 4.0) * 6.0);
  float k = mix(brillo, 0.45 + 1.1 * boil, conv);
  k = mix(k, late * 1.15, nuc);
  // Darker below her feet in the convective zone (the plasma sinks there), brighter downwards deeper (the core glows).
  k *= mix(1.0, 0.75 + 0.35 * (-d.y * 0.5 + 0.5), conv) * mix(1.0, 0.9 + 0.25 * (-d.y), smoothstep(0.3, 1.0, uF));
  gl_FragColor = vec4(base * k, 1.0);
}
`;

const PART_VERT = /* glsl */ `
uniform float uT, uCamY, uTotal, uPx;
attribute vec3 aSeed;
varying vec3 vCol;
varying float vA;
${CAPA_COLOR}
float h1(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  float H = 260.0;
  vec2 xz = (aSeed.xz * 2.0 - 1.0) * 170.0;
  float y0 = uCamY + (aSeed.y - 0.5) * H;
  float f = clamp(-y0 / uTotal, 0.0, 1.0);
  float conv = 1.0 - smoothstep(0.26, 0.34, f);
  float nuc = smoothstep(0.71, 0.79, f);
  // Convection: each column rises or sinks (a checkerboard of cells), wrapped round her.
  float lado = sign(sin(xz.x * 0.045) * sin(xz.y * 0.045) + 0.001);
  float y = uCamY + mod((aSeed.y * H) + lado * uT * 14.0 * conv, H) - H * 0.5;
  // Radiation: photons that jump from atom to atom (a zigzag, a new direction a few times a second).
  float paso = floor(uT * 3.0 + aSeed.x * 7.0);
  vec3 zig = vec3(h1(paso + aSeed.z * 91.0), h1(paso * 1.7 + aSeed.x * 37.0), h1(paso * 2.3 + aSeed.y * 53.0)) - 0.5;
  vec3 p = vec3(xz.x, y, xz.y) + zig * 6.0 * (1.0 - conv);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  // Fusion: a flash now and then.
  float fl = pow(max(0.0, sin(uT * 1.3 + aSeed.x * 40.0)), 24.0);
  float tam = mix(mix(1.4, 0.8, 1.0 - conv), 0.6 + 4.0 * fl, nuc);
  gl_PointSize = tam * uPx * 90.0 / max(4.0, -mv.z);
  vCol = mix(capaColor(f) * 1.25, vec3(1.0), 0.35 + 0.5 * nuc * fl);
  vA = mix(0.75, 0.5, 1.0 - conv) * (1.0 - smoothstep(110.0, 160.0, length(mv.xyz)));
}
`;
const PART_FRAG = /* glsl */ `
varying vec3 vCol;
varying float vA;
void main() { float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vCol, vA * (1.0 - r * 2.0)); }
`;

const VELO_VERT = /* glsl */ `
varying vec2 vP;
void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const VELO_FRAG = /* glsl */ `
uniform float uT;
uniform vec3 uC;
varying vec2 vP;
${NOISE}
void main() {
  float r = length(vP);
  float ondas = 0.5 + 0.5 * sin(r * 0.12 - uT * 1.5 + fbm(vec3(vP * 0.02, uT * 0.2)) * 6.0);
  float a = (0.18 + 0.25 * ondas) * (1.0 - smoothstep(150.0, 420.0, r));
  gl_FragColor = vec4(uC, a);
}
`;

/** El lago: su superficie es una ventana; lo que se ve depende de hacia dónde se mira, como un cielo infinito. */
const POZO_VERT = /* glsl */ `
varying vec3 vW;
varying vec2 vP;
void main() { vP = position.xy; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`;
const POZO_FRAG = /* glsl */ `
uniform float uT, uR;
varying vec3 vW;
varying vec2 vP;
${NOISE}
vec3 estrellas(vec3 d, float s, float umbral) {
  vec3 p = d * s; vec3 c = floor(p); vec3 f = fract(p) - 0.5;
  float h = h3(c);
  vec3 o = vec3(h3(c + 7.1), h3(c + 3.3), h3(c + 9.7)) - 0.5;
  float k = smoothstep(0.14, 0.0, length(f - o * 0.6)) * step(umbral, h);
  vec3 col = mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.85, 0.65), h3(c + 1.9));
  return col * k * (0.6 + 0.4 * sin(uT * 2.0 + h * 50.0));
}
float galaxia(vec3 d, vec3 g, float tam, float giro) {
  vec3 u = normalize(cross(g, vec3(0.0, 0.0, 1.0) + g.yzx * 0.3));
  vec3 v = cross(g, u);
  vec2 q = vec2(dot(d, u), dot(d, v)) / tam;
  q = mat2(cos(giro), -sin(giro), sin(giro), cos(giro)) * q;
  q.y *= 1.8;
  float r = length(q);
  if (dot(d, g) < 0.0 || r > 1.4) return 0.0;
  float th = atan(q.y, q.x);
  float brazos = pow(0.5 + 0.5 * cos(2.0 * th - log(r + 0.02) * 4.0 + uT * 0.05), 3.0);
  return exp(-r * 3.0) * (0.35 + brazos) + exp(-r * 22.0) * 1.5;
}
void main() {
  vec3 d = normalize(vW - cameraPosition);
  vec3 col = vec3(0.01, 0.012, 0.04);
  // Nebulae: violet, blue and rose clouds.
  float nb = fbm(d * 3.0 + vec3(0.0, uT * 0.01, 0.0));
  col += vec3(0.45, 0.15, 0.7) * pow(nb, 2.5) * 2.6 + vec3(0.08, 0.3, 0.75) * pow(fbm(d * 5.0 + 4.0), 3.0) * 2.8 + vec3(0.8, 0.25, 0.4) * pow(fbm(d * 2.2 + 9.0), 4.0) * 2.0;
  col += (estrellas(d, 60.0, 0.82) * 1.6 + estrellas(d, 140.0, 0.88) * 1.3 + estrellas(d, 320.0, 0.92)) * 1.4;
  // Galaxies: spirals of all sizes, wherever she looks into the lake.
  col += vec3(1.0, 0.9, 0.75) * galaxia(d, normalize(vec3(0.3, -0.5, 0.8)), 0.26, 0.4) * 1.6;
  col += vec3(0.7, 0.8, 1.0) * galaxia(d, normalize(vec3(-0.7, -0.4, -0.3)), 0.2, 1.9) * 1.4;
  col += vec3(1.0, 0.75, 0.9) * galaxia(d, normalize(vec3(0.6, -0.7, -0.4)), 0.14, 2.7) * 1.3;
  col += vec3(0.9, 0.9, 1.0) * galaxia(d, vec3(0.0, -1.0, 0.0), 0.3, 0.9) * 1.5;
  col += vec3(1.0, 0.85, 0.7) * galaxia(d, normalize(vec3(-0.4, -0.35, 0.85)), 0.1, 2.2) * 1.2;
  col += vec3(0.75, 0.85, 1.0) * galaxia(d, normalize(vec3(0.9, -0.3, 0.2)), 0.12, 0.2) * 1.2;
  // The rim glows: the core's white light where the lake meets the plasma.
  float r = length(vP) / uR;
  col = mix(col, vec3(1.0, 0.95, 0.85), smoothstep(0.86, 1.0, r) * 0.9);
  gl_FragColor = vec4(col, 1.0);
}
`;

export class SolInterior {
  readonly root = new THREE.Group();
  private readonly fondo: THREE.Mesh;
  private readonly t = { value: 0 };
  private readonly f = { value: 0 };
  private readonly camY = { value: 0 };
  private readonly px = { value: 1 };
  /** El destello de la transformación (una esfera de luz sobre el pozo). */
  readonly luz: THREE.Mesh;

  constructor(private readonly totalM: number, readonly pozo: { readonly x: number; readonly z: number; readonly radioM: number }, bordes: readonly { readonly f: number; readonly color: number }[]) {
    this.fondo = new THREE.Mesh(
      new THREE.SphereGeometry(400, 48, 24),
      new THREE.ShaderMaterial({ vertexShader: FONDO_VERT, fragmentShader: FONDO_FRAG, uniforms: { uT: this.t, uF: this.f }, side: THREE.BackSide, depthWrite: false }),
    );
    this.fondo.renderOrder = -10;
    // The particles of the plasma round her (they follow her down).
    const n = 2200;
    const seeds = new Float32Array(n * 3);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 3));
    const part = new THREE.Points(
      g,
      new THREE.ShaderMaterial({ vertexShader: PART_VERT, fragmentShader: PART_FRAG, uniforms: { uT: this.t, uCamY: this.camY, uTotal: { value: totalM }, uPx: this.px }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    part.frustumCulled = false;
    // The veils at the borders of the layers (the tachocline, the core's edge): passing one is crossing into a new layer.
    const velos = bordes.map((b) => {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(420, 64),
        new THREE.ShaderMaterial({ vertexShader: VELO_VERT, fragmentShader: VELO_FRAG, uniforms: { uT: this.t, uC: { value: new THREE.Color(b.color) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = -b.f * totalM;
      m.renderOrder = 2;
      return m;
    });
    // The well: a lake of the universe in the centre, with a rim of white-hot plasma.
    const lago = new THREE.Mesh(new THREE.CircleGeometry(pozo.radioM, 96), new THREE.ShaderMaterial({ vertexShader: POZO_VERT, fragmentShader: POZO_FRAG, uniforms: { uT: this.t, uR: { value: pozo.radioM } } }));
    lago.rotation.x = -Math.PI / 2;
    lago.position.set(pozo.x, -totalM, pozo.z);
    lago.name = "pozo";
    const borde = new THREE.Mesh(new THREE.TorusGeometry(pozo.radioM + 0.8, 1.4, 12, 96), new THREE.MeshBasicMaterial({ color: 0xfff2d6 }));
    borde.rotation.x = -Math.PI / 2;
    borde.position.copy(lago.position);
    this.luz = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.luz.visible = false;
    this.root.add(this.fondo, part, ...velos, lago, borde, this.luz);
    this.root.visible = false;
  }

  /** Cada fotograma: `prof` su profundidad (m de escena) para el color de la capa; la cámara, para el fondo. */
  update(t: number, prof: number, camara: THREE.Vector3, pixelRatio: number): void {
    this.t.value = t;
    this.f.value = Math.max(0, Math.min(1, prof / this.totalM));
    this.camY.value = camara.y;
    this.px.value = pixelRatio;
    this.fondo.position.copy(camara);
  }
}

/**
 * LA LLEGADA A LA TIERRA: PROVISIONAL (D168: el lugar lo decidirá Berón). Un prado bajo un cielo azul, el sol a lo lejos
 * (pequeño: el que acaba de dejar) y un poste con su cartel: «Punto de llegada provisional · por definir (Berón)».
 */
export class TierraProvisional {
  readonly root = new THREE.Group();
  constructor(cartel: string, en: { readonly x: number; readonly z: number; readonly rumbo: number }) {
    const cielo = new THREE.Mesh(
      new THREE.SphereGeometry(900, 32, 16),
      new THREE.ShaderMaterial({
        vertexShader: FONDO_VERT,
        fragmentShader: /* glsl */ `varying vec3 vDir; void main() { float y = normalize(vDir).y; vec3 c = mix(vec3(0.78, 0.86, 0.95), vec3(0.28, 0.52, 0.86), smoothstep(0.0, 0.6, y)); c = mix(c, vec3(0.55, 0.6, 0.5), smoothstep(0.0, -0.05, y)); float s = smoothstep(0.995, 0.999, dot(normalize(vDir), normalize(vec3(0.5, 0.35, -0.8)))); gl_FragColor = vec4(c + vec3(1.0, 0.95, 0.8) * s, 1.0); }`,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    );
    cielo.renderOrder = -10;
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(800, 48), new THREE.MeshLambertMaterial({ color: 0x6f9a4a }));
    suelo.rotation.x = -Math.PI / 2;
    // Some hills round the meadow, so that it reads as a place.
    const colinas = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.3;
      const r = 260 + ((i * 53) % 90);
      const h = new THREE.Mesh(new THREE.SphereGeometry(60 + ((i * 37) % 50), 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: i % 2 ? 0x5d8a40 : 0x527a3a }));
      h.scale.y = 0.45;
      h.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      colinas.add(h);
    }
    // The sign: a post and a board with the words on a canvas.
    const poste = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), new THREE.MeshLambertMaterial({ color: 0x6a4a2a }));
    poste.position.set(0, 1.1, -0.05);
    const lienzo = document.createElement("canvas");
    lienzo.width = 512;
    lienzo.height = 200;
    const g = lienzo.getContext("2d");
    if (g) {
      g.fillStyle = "#f6edd8";
      g.fillRect(0, 0, 512, 200);
      g.strokeStyle = "#6a4a2a";
      g.lineWidth = 10;
      g.strokeRect(5, 5, 502, 190);
      g.fillStyle = "#3a2a1a";
      g.textAlign = "center";
      g.font = "bold 32px sans-serif";
      const [a, b] = cartel.split(" · ");
      g.fillText(a ?? cartel, 256, 85);
      g.font = "34px sans-serif";
      g.fillText(b ?? "", 256, 145);
    }
    const tabla = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.75), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzo) }));
    tabla.position.set(0, 2.1, 0.02);
    const letrero = new THREE.Group();
    letrero.add(poste, tabla);
    letrero.position.set(en.x, 0, en.z);
    letrero.rotation.y = en.rumbo;
    const luz = new THREE.HemisphereLight(0xcfe3ff, 0x4a5a30, 1.6);
    const sol = new THREE.DirectionalLight(0xfff1d8, 2.2);
    sol.position.set(50, 35, -80);
    this.root.add(cielo, suelo, colinas, letrero, luz, sol);
    this.root.visible = false;
  }
  update(camara: THREE.Vector3): void {
    this.root.children[0]!.position.copy(camara);
  }
}
