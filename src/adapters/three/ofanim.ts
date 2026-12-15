import * as THREE from "three";
import { anguloAnillo, CAPAS_OJO, ojosDelAnillo, type CapaOjoId, type Ofan } from "@modules/sol/domain/ofan";

/**
 * EL DIBUJO DE LOS OFANIM (D167; docs/design/santuario8-sol.md §2 y §7), todos en un puñado de mallas instanciadas para
 * que vaya bien en el móvil: los anillos (una malla), las tres capas de los ojos centrales (tres mallas) y las tres capas
 * de los ojos de los anillos (tres mallas, una instancia por ojo). Diseño original sobre la forma de la tradición: no
 * copia ninguna obra.
 *
 * Las capas del ojo se leen por translucidez: la blanca deja ver el iris en el centro y brilla en el borde (fresnel); el
 * iris, del color de cada individuo, deja ver el núcleo negro, que se lo traga todo salvo un hilo de luz en su borde
 * (como el anillo de luz de un agujero negro). Los anillos son de oro pálido iluminado desde abajo, por la fotosfera.
 */

const VERT = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
varying vec3 vC;
void main() {
  vec4 p = vec4(position, 1.0);
  vec3 n = normal;
  #ifdef USE_INSTANCING
  p = instanceMatrix * p;
  n = mat3(instanceMatrix) * n;
  #endif
  vec4 mv = modelViewMatrix * p;
  vN = normalize(normalMatrix * n);
  vV = normalize(-mv.xyz);
  #ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
  #else
  vC = vec3(1.0);
  #endif
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uInst;
uniform float uBase;
uniform float uRim;
uniform float uPow;
uniform float uCore;
varying vec3 vN;
varying vec3 vV;
varying vec3 vC;
void main() {
  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPow);
  vec3 c = mix(uColor, vC, uInst);
  if (uCore > 0.5) {
    // The black core: it swallows everything; only a thread of its iris's light bends round its edge.
    gl_FragColor = vec4(c * pow(f, 3.0) * 1.3, 1.0);
    return;
  }
  gl_FragColor = vec4(c * (0.8 + 0.5 * f), clamp(uBase + uRim * f, 0.0, 1.0));
}`;

/** El material de una capa del ojo. */
function materialCapa(capa: CapaOjoId): THREE.ShaderMaterial {
  const u = {
    nucleo: { color: 0xffffff, inst: 1, base: 1, rim: 0, pow: 1, core: 1 },
    iris: { color: 0xffffff, inst: 1, base: 0.42, rim: 0.5, pow: 1.6, core: 0 },
    blanca: { color: 0xfffaf2, inst: 0, base: 0.16, rim: 0.84, pow: 2.2, core: 0 },
  }[capa];
  return new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uColor: { value: new THREE.Color(u.color) }, uInst: { value: u.inst }, uBase: { value: u.base }, uRim: { value: u.rim }, uPow: { value: u.pow }, uCore: { value: u.core } },
    transparent: capa !== "nucleo",
    depthWrite: capa === "nucleo",
  });
}

/** Dónde está cada ofan ahora (en el mundo dibujado) y hacia dónde mira. */
export interface PoseOfan {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rumbo: number;
  /** Su tamaño (1 el suyo): la transformación de Doménica (T126) lo encoge hasta nada. */
  readonly escala?: number;
}

/** El orden de las capas: el núcleo primero (opaco), luego el iris y la blanca por encima. */
const ORDEN: Readonly<Record<CapaOjoId, number>> = { nucleo: 0, iris: 1, blanca: 2 };

export class OfanimVista {
  readonly root = new THREE.Group();
  private readonly anillos: THREE.InstancedMesh;
  private readonly centrales: Record<CapaOjoId, THREE.InstancedMesh>;
  private readonly ojos: Record<CapaOjoId, THREE.InstancedMesh>;
  /** Por ofan: dónde empiezan sus anillos y sus ojos en las mallas, y la postura de reposo de cada anillo. */
  private readonly partes: readonly {
    readonly f: Ofan;
    readonly anillo0: number;
    readonly ojo0: number;
    readonly bases: readonly THREE.Matrix4[];
    readonly ejes: readonly THREE.Vector3[];
    readonly ojosRep: readonly (readonly { readonly p: THREE.Vector3; readonly r: number }[])[];
  }[];
  private readonly ocultos = new Set<number>();
  private readonly m = new THREE.Matrix4();
  private readonly m2 = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();

  constructor(readonly ofanim: readonly Ofan[]) {
    const nAnillos = ofanim.reduce((s, f) => s + f.anillos.length, 0);
    const nOjos = ofanim.reduce((s, f) => s + f.anillos.reduce((k, a) => k + a.ojosPorCara * 2, 0), 0);
    // One torus for every ring (its tube ∝ its radius: about half the domain's ring thickness, `grosor`).
    this.anillos = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.055, 8, 64), new THREE.MeshStandardMaterial({ color: 0xf2c766, metalness: 0.35, roughness: 0.38, emissive: 0x8a4a10, emissiveIntensity: 0.6 }), nAnillos);
    const esfera = (detalle: number) => new THREE.IcosahedronGeometry(1, detalle);
    // The inner layers are seen through the white one: of the central eyes, the white is the finest (light on a phone).
    const capas = (n: number, detalle: number, dentro: number) =>
      Object.fromEntries(
        CAPAS_OJO.map((c) => {
          const mesh = new THREE.InstancedMesh(esfera(c.id === "blanca" ? detalle : dentro), materialCapa(c.id), n);
          mesh.renderOrder = ORDEN[c.id];
          mesh.frustumCulled = false;
          return [c.id, mesh];
        }),
      ) as unknown as Record<CapaOjoId, THREE.InstancedMesh>;
    this.centrales = capas(ofanim.length, 3, 2);
    this.ojos = capas(nOjos, 1, 1);
    this.anillos.frustumCulled = false;
    let a0 = 0;
    let o0 = 0;
    const col = new THREE.Color();
    this.partes = ofanim.map((f, i) => {
      col.setHex(f.iris);
      this.centrales.iris.setColorAt(i, col);
      this.centrales.nucleo.setColorAt(i, col);
      const bases: THREE.Matrix4[] = [];
      const ejes: THREE.Vector3[] = [];
      const ojosRep = f.anillos.map((a) => {
        const n = new THREE.Vector3(a.eje.x, a.eje.y, a.eje.z).normalize();
        // The torus lies in its XY plane: its normal (Z) goes to the ring's axis.
        const u = new THREE.Vector3(Math.abs(n.y) < 0.9 ? 0 : 1, Math.abs(n.y) < 0.9 ? 1 : 0, 0).cross(n).normalize();
        const w = new THREE.Vector3().crossVectors(n, u);
        bases.push(new THREE.Matrix4().makeBasis(u, w, n).scale(new THREE.Vector3(a.radio, a.radio, a.radio)));
        ejes.push(n);
        return ojosDelAnillo(a).map((o) => ({ p: new THREE.Vector3(o.centro.x, o.centro.y, o.centro.z), r: o.radio }));
      });
      for (const rs of ojosRep)
        for (let k = 0; k < rs.length; k++) {
          this.ojos.iris.setColorAt(o0 + k, col);
          this.ojos.nucleo.setColorAt(o0 + k, col);
        }
      const p = { f, anillo0: a0, ojo0: o0, bases, ejes, ojosRep };
      a0 += f.anillos.length;
      o0 += ojosRep.reduce((s, r) => s + r.length, 0);
      return p;
    });
    this.root.add(this.anillos, ...Object.values(this.centrales), ...Object.values(this.ojos));
  }

  /** Oculta (o vuelve a mostrar) al ofan `i` entero (en primera persona, la cámara está en su ojo central). */
  ocultar(i: number, si: boolean): void {
    if (si) this.ocultos.add(i);
    else this.ocultos.delete(i);
  }

  /** Coloca a todos en el instante `t` (s): cada anillo girando sobre su eje, y sus ojos con él. */
  update(t: number, poses: readonly PoseOfan[]): void {
    const { m, m2, q, v, s } = this;
    this.partes.forEach((pt, i) => {
      const pose = poses[i];
      if (!pose) return;
      const oculto = this.ocultos.has(i);
      const mundo = new THREE.Matrix4().makeRotationY(pose.rumbo).setPosition(pose.x, pose.y, pose.z);
      if (oculto) mundo.scale(new THREE.Vector3(0, 0, 0));
      else if (pose.escala !== undefined && pose.escala !== 1) mundo.scale(new THREE.Vector3(pose.escala, pose.escala, pose.escala));
      // The central eye: three concentric spheres.
      const rc = pt.f.ojoCentral.radio;
      for (const c of CAPAS_OJO) {
        const r = oculto ? 0 : rc * c.radio;
        this.centrales[c.id].setMatrixAt(i, m.copy(mundo).multiply(m2.makeScale(r, r, r)));
      }
      pt.bases.forEach((base, k) => {
        q.setFromAxisAngle(pt.ejes[k]!, anguloAnillo(pt.f, k, t));
        const giro = m2.makeRotationFromQuaternion(q);
        const anillo = new THREE.Matrix4().multiplyMatrices(mundo, giro);
        this.anillos.setMatrixAt(pt.anillo0 + k, m.multiplyMatrices(anillo, base));
        const ojos = pt.ojosRep[k]!;
        let idx = pt.ojo0;
        for (let j = 0; j < k; j++) idx += pt.ojosRep[j]!.length;
        for (let e = 0; e < ojos.length; e++) {
          const o = ojos[e]!;
          v.copy(o.p).applyMatrix4(anillo);
          for (const c of CAPAS_OJO) {
            const r = oculto ? 0 : o.r * c.radio;
            s.set(r, r, r);
            this.ojos[c.id].setMatrixAt(idx + e, m.compose(v, q.identity(), s));
          }
        }
      });
    });
    this.anillos.instanceMatrix.needsUpdate = true;
    for (const c of CAPAS_OJO) {
      this.centrales[c.id].instanceMatrix.needsUpdate = true;
      this.ojos[c.id].instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const mesh of [this.anillos, ...Object.values(this.centrales), ...Object.values(this.ojos)]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
  }
}
