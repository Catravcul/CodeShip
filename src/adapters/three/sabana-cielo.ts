import * as THREE from "three";

/**
 * EL CIELO DE LA SABANA: una bóveda que va con la cámara. Abajo, el color de la calima (el mismo de la niebla: las
 * montañas lejanas se funden con el horizonte); arriba, el azul; alrededor del sol, su resplandor, y el disco, más grande
 * y rojo cuanto más bajo. Las estrellas y la luna las pone DayNight encima. De aquí salen también los dos colores que
 * refleja el agua.
 */
const NOCHE = new THREE.Color(0x03060f);
const DIA = new THREE.Color(0x3f7fd2);
const OCASO = new THREE.Color(0x2c3f78);
const SOL_BAJO = new THREE.Color(0xff5a1e);
const SOL_ALTO = new THREE.Color(0xfff3da);

export class CieloSabana {
  readonly mesh: THREE.Mesh;
  readonly horizonte = new THREE.Color();
  readonly cenit = new THREE.Color();
  readonly solColor = new THREE.Color();
  private readonly mat: THREE.ShaderMaterial;

  constructor(radio = 15000) {
    this.mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
      fog: false,
      uniforms: { uHorizonte: { value: this.horizonte }, uCenit: { value: this.cenit }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolColor: { value: this.solColor }, uBrillo: { value: 1 }, uDisco: { value: 0.017 } },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uHorizonte;
        uniform vec3 uCenit;
        uniform vec3 uSol;
        uniform vec3 uSolColor;
        uniform float uBrillo;
        uniform float uDisco;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = max(d.y, 0.0);
          vec3 c = mix(uHorizonte, uCenit, pow(h, 0.42));
          float s = max(dot(d, uSol), 0.0);
          // Its glow in the haze: wide and faint, and tighter about it; stronger near the horizon.
          float bajo = 1.0 - smoothstep(0.0, 0.35, h);
          c += uSolColor * uBrillo * (pow(s, 5.0) * 0.1 * (0.4 + bajo) + pow(s, 48.0) * 0.3);
          float ang = acos(min(s, 1.0));
          c = mix(c, min(uSolColor * 2.6, vec3(1.0)), smoothstep(uDisco, uDisco * 0.82, ang) * step(-0.02, d.y) * min(1.0, uBrillo * 4.0));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), this.mat);
    this.mesh.scale.setScalar(radio);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -20;
    this.mesh.name = "sabana-cielo";
  }

  /** `altura`: the sun's elevation, degrees; `dia`: 0 night … 1 day; `niebla`: the haze's colour now (the horizon's). */
  frame(cam: THREE.Vector3, sol: { x: number; y: number; z: number }, altura: number, dia: number, niebla: THREE.Color): void {
    this.mesh.position.copy(cam);
    this.horizonte.copy(niebla);
    const ocaso = Math.max(0, 1 - Math.abs(altura - 1) / 12);
    this.cenit.copy(NOCHE).lerp(DIA, dia).lerp(OCASO, ocaso * 0.5 * dia);
    const t = Math.min(1, Math.max(0, altura / 22));
    this.solColor.copy(SOL_BAJO).lerp(SOL_ALTO, t * t * (3 - 2 * t));
    const u = this.mat.uniforms;
    (u.uSol!.value as THREE.Vector3).set(sol.x, sol.y, sol.z);
    u.uBrillo!.value = Math.min(1, Math.max(0, (altura + 6) / 10));
    // Big on the horizon, as the eye sees it (and the photos of the savanna show it).
    u.uDisco!.value = 0.016 + 0.016 * (1 - t);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mat.dispose();
  }
}
