import * as THREE from "three";
import type { FiltroTormenta } from "@modules/protecciones/domain/tormenta-borde";
import type { TormentaVista } from "@modules/protecciones/data/protecciones";

/**
 * LA TORMENTA DEL BORDE EN LA PANTALLA (O17; Berón 2026-12-16 21:41: «mucha nieve a gran velocidad cubriendo toda el
 * área… un filtro de cámara: a medida que se acerca a los límites la pantalla se va llenando de nieve violenta»; su
 * referencia: vetas blancas diagonales, muy deprisa, que apenas dejan ver los árboles). Un solo cuadro a pantalla
 * completa (una llamada de dibujo, sin texturas ni partículas 3D): vetas en tres capas (cerca, gruesas y rápidas; lejos,
 * finas y lentas) que corren hacia donde sopla el viento visto desde la cámara y, cuando le da de cara, salen del centro
 * como al ir contra la ventisca; debajo, el velo del color de la tormenta (la nieve, el polvo del haboob, el aguacero, la
 * nube, el agua turbia) que crece hasta casi taparlo todo. Invisible (y sin coste) en la calma.
 */
const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const FRAG = /* glsl */ `
precision mediump float;
varying vec2 vUv;
uniform float uT;
uniform float uTapa;
uniform vec2 uDir;
uniform float uDeCara;
uniform float uAspect;
uniform float uRapidez;
uniform float uLargo;
uniform vec3 uVetas;
uniform vec3 uVelo;
uniform float uRayo;
uniform float uCual;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// One layer of streaks along u (moving with +u), in lanes across v. Returns 0-1.
float capa(float u, float v, float lanes, float vel, float largo, float dens, float semilla) {
  float lv = v * lanes;
  float col = floor(lv);
  float r = hash(vec2(col, semilla));
  float fv = fract(lv) - 0.5;
  float ancho = 0.08 + 0.14 * r;
  float lane = 1.0 - smoothstep(ancho * 0.2, ancho, abs(fv));
  float su = u / largo - uT * vel * (0.75 + 0.5 * r) + r * 17.0;
  float cell = floor(su);
  float fs = fract(su);
  float hay = step(1.0 - dens, hash(vec2(col, cell + semilla)));
  float forma = smoothstep(0.0, 0.25, fs) * (1.0 - smoothstep(0.55, 0.75, fs));
  return lane * forma * hay;
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float dens = 0.25 + 0.7 * uTapa;
  float vel = uRapidez * (0.6 + 0.8 * uTapa);
  // Across the screen, with the wind.
  vec2 a = uDir;
  vec2 b = vec2(-a.y, a.x);
  float u = dot(p, a);
  float v = dot(p, b);
  float lin = capa(u, v, 14.0, vel * 1.9, uLargo * 1.8, dens * 0.7, 1.0) * 0.9
            + capa(u, v, 55.0, vel * 1.1, uLargo, dens, 2.0) * 0.75
            + capa(u, v, 110.0, vel * 0.7, uLargo * 0.6, dens, 3.0) * 0.5;
  // Head-on (or going away): out of the centre (or into it), in polar lanes.
  float rad = 0.0;
  float k = abs(uDeCara);
  if (k > 0.05) {
    float rr = length(p) + 1e-3;
    float ang = atan(p.y, p.x) / 6.2831853 + 0.5;
    float ur = log(rr) * sign(uDeCara);
    rad = capa(ur, ang, 140.0, vel * 1.4, uLargo * 2.5, dens, 4.0)
        + capa(ur, ang, 260.0, vel, uLargo * 1.6, dens, 5.0) * 0.6;
    // Fewer at the very centre (the eye of the tunnel).
    rad *= smoothstep(0.02, 0.25, rr);
  }
  float vetas = clamp(mix(lin, rad, k * 0.85), 0.0, 1.0) * clamp(uTapa * 1.8, 0.0, 1.0);
  // The veil: grows to almost white-out, with gusts sweeping across it.
  float racha = 0.88 + 0.12 * sin(uT * 1.3 + u * 6.0);
  float velo = clamp(pow(uTapa, 0.9) * 0.98 * racha, 0.0, 0.96);
  vec3 col = mix(uVelo, uVetas, vetas / max(1e-3, vetas + velo));
  float brillo = 0.0;
  if (uRayo > 0.0) {
    // A bolt climbing out of the cloud, broken every so much of the way up, and the glow round it.
    float y = vUv.y * 9.0;
    float x = (hash(vec2(uCual, 3.0)) - 0.5) * uAspect * 0.8 + (mix(hash(vec2(floor(y), uCual)), hash(vec2(floor(y) + 1.0, uCual)), fract(y)) - 0.5) * 0.16;
    float d = abs(p.x - x);
    brillo = uRayo * clamp(uTapa * 1.6, 0.0, 1.0) * (1.0 - smoothstep(0.002, 0.007, d) + 0.35 * exp(-d * 7.0));
    brillo = clamp(brillo, 0.0, 1.0);
    col = mix(col, vec3(0.72, 0.86, 1.0), brillo);
  }
  float alfa = clamp(velo + vetas * 0.85 * (1.0 - velo * 0.5), 0.0, 1.0);
  gl_FragColor = vec4(col, max(alfa, brillo));
  #include <colorspace_fragment>
}`;

/**
 * Su capa: solo la ve la cámara de la escena (que la enciende en `ProteccionEscena.mecer`), no las de los reflejos del
 * agua ni otras que dibujen la escena en una textura.
 */
export const CAPA_TORMENTA = 7;

/** How often there is a bolt, and how long it lasts (s). */
const RAYO = { cadaS: 2.4, duraS: 0.6 } as const;

export class TormentaPantalla {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly u: Record<string, THREE.IUniform>;
  private t = 0;

  constructor(parent: THREE.Object3D, private readonly vista: TormentaVista, nombre: string) {
    this.u = {
      uT: { value: 0 },
      uTapa: { value: 0 },
      uDir: { value: new THREE.Vector2(1, 0) },
      uDeCara: { value: 0 },
      uAspect: { value: 1 },
      uRapidez: { value: vista.rapidez },
      uLargo: { value: vista.largo },
      uRayo: { value: 0 },
      uCual: { value: 0 },
      // The data's colours are as seen (sRGB); the shader works in linear and converts on output.
      uVetas: { value: new THREE.Color().setRGB(...vista.vetas, THREE.SRGBColorSpace) },
      uVelo: { value: new THREE.Color().setRGB(...vista.velo, THREE.SRGBColorSpace) },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, transparent: true, depthTest: false, depthWrite: false, fog: false });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    this.mesh.name = `${nombre}-tormenta`;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10_000;
    this.mesh.visible = false;
    this.mesh.layers.set(CAPA_TORMENTA);
    parent.add(this.mesh);
  }

  /** Lo que tapa ahora y hacia dónde corren sus vetas (`filtroTormenta`), con el ancho/alto de la cámara. */
  update(dt: number, f: FiltroTormenta, aspect: number): void {
    this.t += dt;
    this.mesh.visible = f.tapa > 0.002;
    if (!this.mesh.visible) return;
    this.u.uT!.value = this.t;
    this.u.uTapa!.value = f.tapa;
    if (this.vista.rayos) {
      // One every few seconds, that flares and fades: never a flicker (more than three flashes a second can harm: WCAG 2.3.1).
      const cual = Math.floor(this.t / RAYO.cadaS);
      const s = this.t - cual * RAYO.cadaS;
      this.u.uCual!.value = cual % 97;
      this.u.uRayo!.value = s < RAYO.duraS ? Math.sin((s / RAYO.duraS) ** 0.5 * Math.PI) : 0;
    }
    (this.u.uDir!.value as THREE.Vector2).set(f.dir.x, f.dir.y);
    this.u.uDeCara!.value = f.deCara;
    this.u.uAspect!.value = aspect;
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
