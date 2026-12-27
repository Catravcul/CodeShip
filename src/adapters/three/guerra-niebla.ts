import * as THREE from "three";
import { VISION } from "@modules/macrocosmos/data/mapa";
import type { Niebla } from "@modules/macrocosmos/domain/niebla";

/**
 * THE FOG OF WAR, SEEN (docs/design/macrocosmos.md §7.1): how lit each patch of the field is for one side (in sight, known
 * or never seen), as a small picture every material of the war looks itself up in, by where it stands.
 */
/** What is known but out of sight keeps this much light. */
const SABIDO = 0.4;
/** How fast the dark opens or closes (share per second), and how often it is looked at again (s). */
const ABRE_S = 5;
const MIRA_S = 0.12;

export class NieblaVista {
  private readonly luz: Float32Array;
  private readonly meta: Float32Array;
  private readonly datos: Uint8Array<ArrayBuffer>;
  private readonly uniforms: Readonly<Record<string, THREE.IUniform>>;
  private readonly tex: THREE.DataTexture;
  private falta = 0;

  constructor(private readonly n: Niebla, private readonly bando: number) {
    const k = n.lado * n.lado;
    this.luz = new Float32Array(k);
    this.meta = new Float32Array(k);
    this.datos = new Uint8Array(new ArrayBuffer(k));
    this.tex = new THREE.DataTexture(this.datos, n.lado, n.lado, THREE.RedFormat, THREE.UnsignedByteType);
    this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter;
    this.tex.unpackAlignment = 1;
    this.uniforms = { nieblaGuerra: { value: this.tex }, nieblaLadoM: { value: n.lado * VISION.celdaM } };
    this.mira();
    this.luz.set(this.meta);
    this.sube();
  }

  /** Makes a material take the field's light where it stands. */
  viste<M extends THREE.Material>(m: M): M {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.uniforms);
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vSitioGuerra;")
        .replace("#include <project_vertex>", `#include <project_vertex>
          vec4 sitioGuerra = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            sitioGuerra = instanceMatrix * sitioGuerra;
          #endif
          vSitioGuerra = (modelMatrix * sitioGuerra).xz;`);
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vSitioGuerra;\nuniform sampler2D nieblaGuerra;\nuniform float nieblaLadoM;")
        .replace("#include <dithering_fragment>", `#include <dithering_fragment>
          float luzGuerra = texture2D(nieblaGuerra, vSitioGuerra / nieblaLadoM + 0.5).r;
          float gris = dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11));
          gl_FragColor.rgb = mix(vec3(gris) * vec3(0.8, 0.9, 1.05), gl_FragColor.rgb, smoothstep(0.35, 0.9, luzGuerra)) * luzGuerra + vec3(0.02, 0.03, 0.045) * (1.0 - luzGuerra);`);
    };
    m.customProgramCacheKey = () => "niebla-guerra";
    return m;
  }

  /** What each cell should be lit like, softened with its neighbours. */
  private mira(): void {
    const { lado } = this.n;
    const v = this.n.visible[this.bando]!;
    const e = this.n.explorado[this.bando]!;
    const de = (k: number) => (v[k] ? 1 : e[k] ? SABIDO : 0);
    for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) {
      const k = j * lado + i;
      this.meta[k] = i && j && i < lado - 1 && j < lado - 1 ? de(k) * 0.4 + (de(k - 1) + de(k + 1) + de(k - lado) + de(k + lado)) * 0.15 : 0;
    }
  }

  private sube(): void {
    for (let k = 0; k < this.luz.length; k++) this.datos[k] = this.luz[k]! * 255;
    this.tex.needsUpdate = true;
  }

  frame(dt: number): void {
    if ((this.falta -= dt) <= 0) {
      this.falta = MIRA_S;
      this.mira();
    }
    const s = Math.min(1, dt * ABRE_S);
    let cambia = false;
    for (let k = 0; k < this.luz.length; k++) {
      const d = this.meta[k]! - this.luz[k]!;
      if (d === 0) continue;
      cambia = true;
      this.luz[k] = Math.abs(d) < 0.004 ? this.meta[k]! : this.luz[k]! + d * s;
    }
    if (cambia) this.sube();
  }

  dispose(): void {
    this.tex.dispose();
  }
}
