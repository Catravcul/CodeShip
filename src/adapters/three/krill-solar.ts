import * as THREE from "three";
import { MINI_M, minisEn, type MiniAhora, type Servido } from "@modules/polo/domain/comandante-solar";
import { CORAZON_KRILL, krill } from "./solar-formas";
import { materialLuz } from "./solar-luz";

/**
 * LOS COMANDANTES SOLARES MINI (docs/design/comandante-solar.md): krill de luz que salen del colosal, vuelan hasta cada
 * edificio-árbol, dan vueltas a su alrededor dándole su energía y vuelven por más. Dónde va cada uno, en
 * polo/domain/comandante-solar.ts `minisEn`.
 */
/** Its body waves, its legs row one after another, its feelers trail. */
const NADA = /* glsl */ `
  float f = uT * 5.0 + vI * 40.0;
  if (aParte.x > 1.5 && aParte.x < 2.5) {
    float k = smoothstep(-0.06, -0.24, p.y);
    p.z += 0.03 * k * sin(f - aParte.y * 0.85);
    p.y += 0.01 * k * cos(f - aParte.y * 0.85);
  }
  if (aParte.x > 2.5 && aParte.x < 3.5) p.y += 0.02 * uv.y * uv.y * sin(f * 0.35 - uv.y * 5.0 + aParte.y);
  float atras = max(0.0, 0.05 - p.z);
  p.y += 0.07 * atras * atras * sin(f * 0.5 - atras * 4.0);`;
/** Clear shells of rainbow edged in white light, with its heart of gold shining through. */
const PINTA = /* glsl */ `
  float borde = pow(1.0 - cara, 1.7);
  float n = ruidoL(vP * vec3(9.0, 16.0, 9.0) + vec3(0.0, uT * 0.15, vI * 9.0));
  vec3 iris = mix(nacar(0.62 + vP.z * 1.1 + vP.y * 1.9 + n * 0.45 + vI + uT * 0.03), vec3(1.0), 0.24);
  float blanco = 0.0;
  if (vParte.x < 0.5) {
    // Mostly clear, its rainbow in long flames along it, each a colour into the next.
    float llama = smoothstep(0.42, 0.85, ruidoL(vec3(vUv.x * 7.0, vP.z * 8.0 + vP.y * 13.0, vParte.y * 3.1 + uT * 0.12)));
    float dorso = smoothstep(0.5, 1.0, cos(vUv.x * 6.2832));
    c = mix(vec3(0.76, 0.77, 0.90), iris, 0.15 + 0.85 * llama);
    a = 0.16 + 0.60 * llama + 0.35 * borde + 0.2 * dorso;
    // The white line where each ring ends, and round its outline.
    blanco = (vParte.y < 7.5 ? smoothstep(vParte.y < 0.5 ? 0.975 : 0.93, vParte.y < 0.5 ? 0.99 : 0.975, vUv.y) : 0.0) + 0.95 * smoothstep(0.42, 0.8, borde);
    // Its belly, gold.
    float vientre = smoothstep(0.35, 0.95, -cos(vUv.x * 6.2832));
    c = mix(c, vec3(1.0, 0.80, 0.42), 0.75 * vientre);
    a = max(a, 0.75 * vientre);
    // Its heart, seen through it from wherever: white in its middle, gold about it, its rays; and the clear round that holds it.
    float late = 0.94 + 0.06 * sin(uT * 2.0 + vI * 20.0);
    if (vParte.y < 0.5) blanco += 0.55 * exp(-pow((luz - 0.098) / 0.0028, 2.0));
    float g = late * exp(-luz * luz * 210.0);
    c = mix(c, vec3(1.0, 0.77, 0.30), min(1.0, 1.25 * g));
    a = max(a, min(1.0, 1.5 * g));
    blanco *= 1.0 - 0.6 * g;
    float rayo = ruidoL(vec3(normalize(cross(normalize(vV), vH) + 1e-5) * 5.0 + 9.0));
    c = mix(c, vec3(1.0, 0.98, 0.84), min(1.0, late * (1.35 * exp(-luz * luz * 1500.0) + 0.7 * smoothstep(0.45, 0.8, rayo) * exp(-luz * luz * 260.0))));
  } else if (vParte.x < 1.5) {
    c = mix(vec3(1.0, 0.72, 0.2), vec3(1.0, 0.97, 0.78), smoothstep(0.35, 0.8, cara));
    blanco = 0.9 * smoothstep(0.55, 0.9, borde);
  } else if (vParte.x < 2.5) {
    c = mix(mix(vec3(0.80, 0.64, 1.0), iris, 0.6), vec3(1.0, 0.84, 0.42), smoothstep(0.6, 0.95, vUv.y));
    blanco = 0.95 * smoothstep(0.16, 0.5, borde) + 0.7 * exp(-pow((vUv.y - 0.36) / 0.035, 2.0));
    a = 0.94;
  } else if (vParte.x < 3.5) {
    c = mix(mix(vec3(1.0, 0.86, 0.5), iris, 0.5), vec3(0.72, 0.58, 1.0), vUv.y);
    blanco = 0.25 + 0.6 * smoothstep(0.25, 0.6, borde);
    a = 0.95 - 0.35 * vUv.y;
  } else {
    c = mix(mix(mix(vec3(0.60, 0.58, 1.0), vec3(1.0, 0.60, 0.90), smoothstep(0.1, 0.6, vUv.y)), nacar(0.2 + vUv.x * 0.6 + n * 0.5), 0.38), vec3(1.0, 0.86, 0.45), smoothstep(0.55, 0.9, vUv.y));
    c = mix(c, vec3(1.0), 0.18);
    float orilla = abs(vUv.x * 2.0 - 1.0);
    blanco = smoothstep(0.70, 0.92, orilla) + smoothstep(0.955, 0.985, vUv.y);
    a = 0.35 + 0.45 * smoothstep(0.25, 0.7, ruidoL(vP * 14.0));
  }
  c = mix(c, vec3(1.0, 0.985, 0.92), clamp(blanco, 0.0, 1.0) * 0.9);
  a = max(a, clamp(blanco, 0.0, 1.0));`;

/** Each instance's own turn, for what moves about (`materialLuz` `fase`). */
const conFase = (g: THREE.BufferGeometry, n: number): THREE.InstancedBufferAttribute => {
  const f = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
  for (let i = 0; i < n; i++) f.setX(i, (i * 0.618) % 1);
  g.setAttribute("aFase", f);
  return f;
};
/** Its material: its geometry needs `aFase`, each one's turn (0 … 1). */
export const materialKrill = (uT: THREE.IUniform<number>): THREE.ShaderMaterial => materialLuz({ uT, mueve: NADA, pinta: PINTA, corazon: CORAZON_KRILL, fase: true, transparente: true, escribe: true });

/** A soft round light, facing the camera (instanced: its size is its matrix's). */
export function destello(uT: THREE.IUniform<number>, cuantos: number, color: string, fuerza: number, fase = false): THREE.InstancedMesh {
  const m = materialLuz({
    uT,
    fase,
    parte: false,
    transparente: true,
    suma: true,
    pinta: `float r = length(vUv - 0.5) * 2.0; float g = max(0.0, 1.0 - r); c = ${color}; a = ${fuerza.toFixed(3)} * g * g * (0.9 + 0.1 * sin(uT * 2.0 + vI * 30.0));`,
  });
  // (turned to the camera whatever its instance's turn; what its height has over its width brings it that much nearer,
  // on the same line of sight, so that what it lights does not cut it)
  m.vertexShader = m.vertexShader.replace("vec4 mvPosition = modelViewMatrix * q;", "vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0); float ancho = length(instanceMatrix[0].xyz); mvPosition.xy += position.xy * ancho; mvPosition.xyz *= 1.0 - min(0.9, max(0.0, length(instanceMatrix[1].xyz) - ancho - 0.001) / length(mvPosition.xyz));");
  const i = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m, cuantos);
  i.frustumCulled = false;
  i.renderOrder = 6;
  return i;
}

/** How many sparks of its light are on their way from each mini to its building. */
const CHISPAS = 9;
/** From how near a mini is drawn whole, m. */
const CERCA_M = 70;
const CHISPA_S = 2.6;
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _e = new THREE.Euler();

export class MinisSolares {
  readonly root = new THREE.Group();
  ahora: readonly MiniAhora[] = [];
  /** Near, whole; from afar, a light one (`CERCA_M`). */
  private readonly cuerpos: THREE.InstancedMesh;
  private readonly lejos: THREE.InstancedMesh;
  private readonly fases: readonly [THREE.InstancedBufferAttribute, THREE.InstancedBufferAttribute];
  private readonly halos: THREE.InstancedMesh;
  private readonly chispas: THREE.InstancedMesh;

  constructor(
    private readonly sitios: readonly Servido[],
    private readonly uT: THREE.IUniform<number>,
  ) {
    this.root.name = "minis-solares";
    const n = minisEn(0, sitios).length;
    const m = materialKrill(uT);
    this.cuerpos = new THREE.InstancedMesh(krill(), m, n);
    this.lejos = new THREE.InstancedMesh(krill(false), m, n);
    this.fases = [this.cuerpos, this.lejos].map((c) => conFase(c.geometry, n)) as [THREE.InstancedBufferAttribute, THREE.InstancedBufferAttribute];
    for (const c of [this.cuerpos, this.lejos]) {
      c.frustumCulled = false;
      c.renderOrder = 5;
    }
    this.halos = destello(uT, n, "vec3(1.0, 0.80, 0.45)", 0.5, true);
    this.chispas = destello(uT, n * CHISPAS, "vec3(1.0, 0.86, 0.5)", 1, true);
    conFase(this.halos.geometry, n);
    conFase(this.chispas.geometry, n * CHISPAS);
    this.root.add(this.cuerpos, this.lejos, this.halos, this.chispas);
  }

  frame(t: number, cam: { readonly x: number; readonly y: number; readonly z: number }): void {
    this.uT.value = t;
    this.cuerpos.count = this.lejos.count = 0;
    this.ahora = minisEn(t, this.sitios);
    this.ahora.forEach((a, i) => {
      _q.setFromEuler(_e.set(-a.pitch, a.yaw, 0, "YXZ"));
      const k = Math.max(0.001, a.k) * MINI_M;
      const cerca = Math.hypot(a.x - cam.x, a.y - cam.y, a.z - cam.z) < CERCA_M;
      const cual = cerca ? this.cuerpos : this.lejos;
      this.fases[cerca ? 0 : 1].setX(cual.count, (i * 0.618) % 1);
      cual.setMatrixAt(cual.count++, _m.compose(_v.set(a.x, a.y, a.z), _q, _s.set(k, k, k)));
      this.halos.setMatrixAt(i, _m.makeScale(k * 1.5, k * 1.5, k * 1.5).setPosition(a.x, a.y, a.z));
      // Its light, in sparks that go in to the trunk of its tree, sinking a little.
      const s = this.sitios[a.a]!;
      for (let j = 0; j < CHISPAS; j++) {
        const u = (t / CHISPA_S + j / CHISPAS + i * 0.37) % 1;
        const r = a.da * 1.5 * Math.sin(Math.PI * u) + 0.0001;
        const giro = 1.4 * Math.sin(u * 7 + j * 2);
        _v.set(a.x + (s.x - a.x) * u * 0.92, a.y - 5 * u + giro, a.z + (s.z - a.z) * u * 0.92);
        this.chispas.setMatrixAt(i * CHISPAS + j, _m.makeScale(r, r, r).setPosition(_v));
      }
    });
    for (const m of [this.cuerpos, this.lejos, this.halos, this.chispas]) m.instanceMatrix.needsUpdate = true;
    for (const f of this.fases) f.needsUpdate = true;
  }
}
