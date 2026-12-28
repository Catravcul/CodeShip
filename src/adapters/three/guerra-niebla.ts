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

/** `marGuerra`: in red, how much each patch lies under water; in green, inside the earth. Under water: less red, a blue of its own, and the light of the plankton that drifts over everything in slow meshes (ours). */
const MAR_CABECERA = "\nuniform sampler2D marGuerra;\nuniform float marLadoM;\nuniform float marT;";
const MAR_TINTE = `vec2 medio = texture2D(marGuerra, vSitioGuerra / marLadoM + 0.5).rg;
          float mar = smoothstep(0.38, 0.62, medio.r);
          float cueva = smoothstep(0.38, 0.62, medio.g);
          vec2 onda = vSitioGuerra * 0.16;
          onda += vec2(sin(onda.y * 1.3 + marT * 0.5), cos(onda.x * 1.1 - marT * 0.4));
          float red = pow(1.0 - abs(sin(onda.x) * cos(onda.y)), 7.0);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.55, 0.86, 1.02) + vec3(0.0, 0.018, 0.04) + red * vec3(0.02, 0.09, 0.11), mar);
          // Inside the earth: dusk, with slow pools of the light of its fungi, turquoise and gold (ours).
          float lumbre = pow(0.5 + 0.5 * sin(vSitioGuerra.x * 0.045 + marT * 0.12) * cos(vSitioGuerra.y * 0.052 - marT * 0.1), 3.0);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * mix(vec3(0.66, 0.6, 0.82), vec3(1.02, 0.9, 0.78), lumbre) + vec3(0.012, 0.004, 0.026), cueva);`;

export class NieblaVista {
  private readonly luz: Float32Array;
  private readonly meta: Float32Array;
  private readonly datos: Uint8Array<ArrayBuffer>;
  private readonly uniforms: Readonly<Record<string, THREE.IUniform>>;
  private readonly tex: THREE.DataTexture;
  private falta = 0;

  /** `mar`: how much each patch lies under water (mar-guerra.ts), where the field has any: all that stands there takes its blue and its moving light. */
  constructor(private readonly n: Niebla, private readonly bando: number, private readonly mar?: { readonly tex: THREE.Texture; readonly ladoM: number }) {
    const k = n.lado * n.lado;
    this.luz = new Float32Array(k);
    this.meta = new Float32Array(k);
    this.datos = new Uint8Array(new ArrayBuffer(k));
    this.tex = new THREE.DataTexture(this.datos, n.lado, n.lado, THREE.RedFormat, THREE.UnsignedByteType);
    this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter;
    this.tex.unpackAlignment = 1;
    this.uniforms = { nieblaGuerra: { value: this.tex }, nieblaLadoM: { value: n.lado * VISION.celdaM }, ...(mar ? { marGuerra: { value: mar.tex }, marLadoM: { value: mar.ladoM }, marT: { value: 0 } } : {}) };
    this.mira();
    this.luz.set(this.meta);
    this.sube();
  }

  /** Makes a material take the field's light where it stands; `brilla`: it gives light of its own, and the water does not turn it blue. */
  viste<M extends THREE.Material>(m: M, brilla = false): M {
    const mar = !!this.mar && !brilla;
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
        .replace("#include <common>", "#include <common>\nvarying vec2 vSitioGuerra;\nuniform sampler2D nieblaGuerra;\nuniform float nieblaLadoM;" + (mar ? MAR_CABECERA : ""))
        .replace("#include <dithering_fragment>", `#include <dithering_fragment>
          ${mar ? MAR_TINTE : ""}
          float luzGuerra = texture2D(nieblaGuerra, vSitioGuerra / nieblaLadoM + 0.5).r;
          float gris = dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11));
          gl_FragColor.rgb = mix(vec3(gris) * vec3(0.8, 0.9, 1.05), gl_FragColor.rgb, smoothstep(0.35, 0.9, luzGuerra)) * luzGuerra + vec3(0.02, 0.03, 0.045) * (1.0 - luzGuerra);`);
    };
    m.customProgramCacheKey = () => (mar ? "niebla-guerra-mar" : "niebla-guerra");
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
    if (this.mar) (this.uniforms.marT!.value as number) += dt;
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
