import * as THREE from "three";
import { celdasBarrera, radioEmpuje, radioLanza, radioTopeBarrera, type BarreraEsferica } from "@modules/protecciones/domain/barrera-esferica";

/**
 * LA BARRERA ESFÉRICA DEL FONDO, DIBUJADA (O13; Berón 2026-12-16 21:07: «dichos límites se verían parecido al cielo de
 * sanctuary3 pero más animado, como si estuviera lleno de nubes que chocan y fusionan entre sí… también ocultaría lo que
 * hay al otro lado»). Tres esferas concéntricas vistas desde dentro, cada una un solo `ShaderMaterial` (tres llamadas de
 * dibujo, sin texturas ni partículas en la CPU):
 *
 * - **el velo** (en medio del aviso) y **la masa** (en la expulsión): agua turbia translúcida, a jirones;
 * - **la pared** (justo fuera de la capa que lanza): opaca, así que lo de detrás no se ve.
 *
 * En las tres, masas de sedimento que bullen (ruido fbm) llevadas por **el mismo flujo que empuja**
 * (`domain/barrera-esferica.ts`: las celdas que derivan, crecen y cambian de signo, cuyos uniformes se ponen cada
 * fotograma), con el truco del mapa de flujo de dos fases; donde dos celdas que giran al revés se encuentran (el frente),
 * el agua se revuelve y se enciende de plancton (bioluminiscencia, real); y hebras de sedimento que corren con el agua.
 * Sin niebla: se ve desde cualquier sitio del fondo, tenue de lejos, más viva cuanto más cerca (`cerca`, la mecida).
 */
const MAX_CELDAS = 12;
/** Lo cerca (m) desde donde se dibujan el velo y la masa. */
const VER_CAPA_M = 600;

const VERT = /* glsl */ `
varying vec3 vPos;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPos = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
precision highp float;
varying vec3 vPos;
uniform vec3 uCentro;
uniform float uT;
uniform vec4 uCeldas[${MAX_CELDAS}];
uniform int uN;
uniform float uKappa;
uniform float uEscalaFlujo;
uniform float uOpac;
uniform float uCerca;
uniform float uSemilla;
uniform vec3 uPolvo;
uniform vec3 uChispa;

float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++) { s += a * noise(p); p = p * 2.07 + 3.1; a *= 0.5; } return s; }
float th(float x) { float e = exp(-2.0 * abs(x)); return sign(x) * (1.0 - e) / (1.0 + e); }

void main() {
  vec3 n = normalize(vPos - uCentro);
  // The same flow that pushes her (domain/barrera-esferica.ts flujoYFrente).
  vec3 u = vec3(0.0);
  float psi = 0.0;
  float suma = 0.0;
  for (int k = 0; k < ${MAX_CELDAS}; k++) {
    if (k >= uN) break;
    vec4 c = uCeldas[k];
    float e = exp(uKappa * (dot(n, c.xyz) - 1.0));
    psi += c.w * e;
    suma += abs(c.w) * e;
    u += c.w * e * cross(n, c.xyz);
  }
  float m = length(u);
  u *= m > 1e-6 ? th(m / uEscalaFlujo) / m : 0.0;
  // Two-phase flow map: the billows carried along u, re-seeded every period without a visible jump (bounded: no shear
  // piling up with time).
  float per = 7.0;
  float f1 = fract(uT / per);
  float f2 = fract(uT / per + 0.5);
  float w = abs(1.0 - 2.0 * f1);
  vec3 p = n * 6.0 + uSemilla;
  float lleva = 0.9 + 0.6 * uCerca;
  float dens = mix(fbm(p - u * f1 * lleva), fbm(p - u * f2 * lleva + 11.3), w);
  // Near it (only then: it costs), finer billows so the water close by is not a smooth sheet.
  if (uCerca > 0.02) {
    vec3 pf = n * 55.0 + uSemilla;
    float fino = mix(fbm(pf - u * f1 * 6.0), fbm(pf - u * f2 * 6.0 + 4.2), w);
    dens = mix(dens, dens * 0.55 + fino * 0.55, min(1.0, uCerca * 2.0));
  }
  // Big slow masses that drift with the cells; the fronts between cells of opposite sign churn.
  float masa = fbm(n * 2.0 + uSemilla * 0.3 + u * 0.35 + vec3(0.0, uT * 0.003, 0.0));
  float frente = exp(-psi * psi * 40.0) * smoothstep(0.05, 0.4, suma);
  float nube = smoothstep(0.3, 0.78, dens * 0.6 + masa * 0.55 + frente * 0.15 - 0.05);
  // Lit from inside (the sanctuary's glow): the edges of each billow lighter than its core (a cloud's rim).
  float borde = smoothstep(0.35, 0.6, dens) - smoothstep(0.6, 0.85, dens);
  // Streaks of sediment running with the water (same two phases).
  vec3 q = n * 45.0 + uSemilla;
  float hebra = mix(noise(q - u * f1 * 4.0), noise(q - u * f2 * 4.0 + 5.1), w);
  hebra = pow(hebra, 8.0) * (0.2 + m);
  // Plankton lit at the fronts, flickering.
  float pc = noise(n * 90.0 + uSemilla);
  float chispa = frente * pow(pc, 8.0) * (0.5 + 0.5 * sin(uT * 3.0 + pc * 40.0)) * 4.0;
  float luz = 0.22 + 0.12 * uCerca;
  vec3 col = vec3(0.003, 0.005, 0.007) + uPolvo * luz * (nube + 0.8 * borde);
  col += uPolvo * hebra * (0.25 + 0.4 * uCerca);
  col += uChispa * (frente * 0.03 + chispa * 0.3) * (0.6 + 0.8 * uCerca);
  float a = uOpac >= 1.0 ? 1.0 : uOpac * nube * (0.6 + 0.4 * uCerca);
  gl_FragColor = vec4(col, a);
}`;

export class BarreraVista {
  readonly root = new THREE.Group();
  private readonly mats: THREE.ShaderMaterial[] = [];
  private readonly celdas: THREE.Vector4[] = Array.from({ length: MAX_CELDAS }, () => new THREE.Vector4());

  constructor(
    private readonly B: BarreraEsferica,
    paleta: { readonly polvo: readonly [number, number, number]; readonly chispa: readonly [number, number, number] },
  ) {
    this.root.name = "fondo-barrera";
    // Each cell's raw flow at its fastest ring (as domain/barrera-esferica.ts `escala`).
    const k = B.kappa;
    const c = (Math.sqrt(1 + 4 * k * k) - 1) / (2 * k);
    const escala = Math.exp(k * (c - 1)) * Math.sqrt(1 - c * c);
    // The wall just outside the shell that flings (she never gets past that), the veil and the mass inside it.
    const capas = [
      { id: "pared", r: radioTopeBarrera(B) + 30, opac: 1, side: THREE.BackSide },
      { id: "masa", r: radioLanza(B) - 0.35 * B.bandaEmpuje, opac: 0.75, side: THREE.DoubleSide },
      { id: "velo", r: radioEmpuje(B) - 0.5 * B.bandaAviso, opac: 0.4, side: THREE.DoubleSide },
    ] as const;
    capas.forEach((q, i) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        side: q.side,
        transparent: q.opac < 1,
        depthWrite: q.opac >= 1,
        fog: false,
        uniforms: {
          uCentro: { value: new THREE.Vector3(B.centro.x, B.centro.y, B.centro.z) },
          uT: { value: 0 },
          uCeldas: { value: this.celdas },
          uN: { value: Math.min(MAX_CELDAS, B.celdas) },
          uKappa: { value: B.kappa },
          uEscalaFlujo: { value: escala },
          uOpac: { value: q.opac },
          uCerca: { value: 0 },
          uSemilla: { value: 5.3 * i },
          uPolvo: { value: new THREE.Color(...paleta.polvo) },
          uChispa: { value: new THREE.Color(...paleta.chispa) },
        },
      });
      const g = new THREE.SphereGeometry(q.r, 96, 64);
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(B.centro.x, B.centro.y, B.centro.z);
      mesh.name = `fondo-barrera-${q.id}`;
      mesh.frustumCulled = false;
      // The opaque wall first, then the mass, then the veil (the nearest translucent one last).
      mesh.renderOrder = i - 10;
      this.mats.push(m);
      this.root.add(mesh);
    });
  }

  /** Lo que necesita la cámara para ver la pared desde el otro lado de la esfera (m). */
  get alcance(): number {
    return 2 * (radioTopeBarrera(this.B) + 60);
  }

  /**
   * Un fotograma: el reloj de las masas de agua (el de la barrera en vivo), lo cerca que está (la mecida, 0–1) y dónde
   * está ella: el velo y la masa solo se dibujan a menos de `VER_CAPA_M` de ellos (de lejos, la pared ya lo dice todo y
   * así cada píxel se pinta una vez).
   */
  update(t: number, cerca: number, yo: { x: number; y: number; z: number }): void {
    const d = Math.hypot(yo.x - this.B.centro.x, yo.y - this.B.centro.y, yo.z - this.B.centro.z);
    for (const m of this.root.children) if (m.name !== "fondo-barrera-pared") m.visible = Math.abs(d - (m as THREE.Mesh).geometry.boundingSphere!.radius) < VER_CAPA_M;
    celdasBarrera(this.B, t).forEach((c, i) => {
      if (i < MAX_CELDAS) this.celdas[i]!.set(c.x, c.y, c.z, c.s);
    });
    for (const m of this.mats) {
      m.uniforms.uT!.value = t;
      m.uniforms.uCerca!.value = cerca;
    }
  }

  dispose(): void {
    this.root.removeFromParent();
    this.root.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    for (const m of this.mats) m.dispose();
  }
}
