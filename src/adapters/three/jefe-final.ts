import * as THREE from "three";
import type { JefeFinal } from "@modules/jefes/data/jefes";
import { CALMA_S, EN_PAZ, altoEn, formaDe, pasoForma, suave, type EstadoForma, type FormaJefe } from "@modules/jefes/domain/forma";
import { EspiritusJefe } from "./espiritus";

/**
 * A FINAL BOSS IN THE SCENE, whatever its sanctuary (Berón 2026-12-26: «la forma humana es como se vería en el santuario en
 * tiempos de paz, la forma liberada es más poderosa y solo la usa cuando es necesario»): its two bodies, the light that burns
 * one away from the feet up while the other appears in its place, growing, and the spirits of its animals round it.
 *
 * A body is any Object3D of metres, feet on y = 0, facing +Z, already at its own form's height. The freed one is asked for
 * the first time it is needed: until it arrives the boss stays human.
 */
export interface CuerposJefe {
  readonly humana: THREE.Object3D;
  readonly liberada: () => Promise<THREE.Object3D>;
}

interface Quema {
  readonly uK: THREE.IUniform<number>;
  readonly uBase: THREE.IUniform<number>;
  readonly uAlto: THREE.IUniform<number>;
  readonly uLuz: THREE.IUniform<THREE.Color>;
}

/** `sale`: this body goes as uK grows; otherwise it comes. */
function quemable(m: THREE.Material, q: Quema, sale: boolean): THREE.Material {
  const c = m.clone();
  // (Material.clone leaves these two behind)
  const antes = m.onBeforeCompile;
  const clave = m.customProgramCacheKey();
  c.onBeforeCompile = (s, r) => {
    antes.call(c, s, r);
    Object.assign(s.uniforms, q);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vQuema;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvQuema = (modelMatrix * vec4(transformed, 1.)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        uniform float uK, uBase, uAlto;
        uniform vec3 uLuz;
        varying vec3 vQuema;
        float qh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float qr(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
          return mix(mix(mix(qh(i), qh(i + vec3(1,0,0)), f.x), mix(qh(i + vec3(0,1,0)), qh(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(qh(i + vec3(0,0,1)), qh(i + vec3(1,0,1)), f.x), mix(qh(i + vec3(0,1,1)), qh(i + vec3(1,1,1)), f.x), f.y), f.z); }`,
      )
      .replace(
        "#include <clipping_planes_fragment>",
        /* glsl */ `#include <clipping_planes_fragment>
        vec3 quemaP = vQuema - vec3(0., uBase, 0.);
        // How far the light's edge has passed this point, m: it climbs from the feet to over the head.
        float quema = uK * (uAlto * 1.5) - uAlto * .2 - quemaP.y - (qr(vQuema * 7.) - .5) * uAlto * .22;
        if (${sale ? "quema > 0." : "quema < 0."}) discard;`,
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `#include <opaque_fragment>
        // The light of the spirits round it: with the sun behind, its face and its clothes are still seen.
        gl_FragColor.rgb += diffuseColor.rgb * (.35 + .65 * uLuz) * .55;
        gl_FragColor.rgb += uLuz * exp(-abs(quema) / (uAlto * .022)) * 2.4 * step(.001, uK) * step(uK, .999);`,
      );
  };
  c.customProgramCacheKey = () => `${clave}|quema${sale ? 1 : 0}`;
  return c;
}

function arder(o: THREE.Object3D, q: Quema, sale: boolean): THREE.Material[] {
  const hechos = new Map<THREE.Material, THREE.Material>();
  const de = (m: THREE.Material): THREE.Material => {
    let n = hechos.get(m);
    if (!n) hechos.set(m, (n = quemable(m, q, sale)));
    return n;
  };
  o.traverse((x) => {
    const m = x as THREE.Mesh;
    if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(de) : de(m.material);
  });
  return [...hechos.values()];
}

const REINTENTO_S = 6;
/** How much of each spirit shows with each form: the bust, or nearly the whole animal. */
export const MANIFIESTO: Readonly<Record<FormaJefe, number>> = { humana: 0.42, liberada: 0.8 };

export class JefeFinalVista {
  readonly root = new THREE.Group();
  private readonly humana = new THREE.Group();
  private readonly liberada = new THREE.Group();
  private readonly espiritus: Readonly<Record<FormaJefe, EspiritusJefe>>;
  private readonly q: Quema;
  private e: EstadoForma = EN_PAZ;
  /** How long the calm must last before the human form comes back, s (0: as soon as it is not needed). */
  calmaS = CALMA_S;
  private pedida: "no" | "viene" | "aqui" = "no";
  /** After a failed download, how long until it is asked for again, s. */
  private espera = 0;
  private propios: THREE.Material[] = [];
  private ido = false;

  constructor(readonly jefe: JefeFinal, private readonly cuerpos: CuerposJefe) {
    this.root.name = `jefe:${jefe.id}`;
    this.q = { uK: { value: 0 }, uBase: { value: 0 }, uAlto: { value: jefe.alto.humana }, uLuz: { value: new THREE.Color(jefe.luz.borde) } };
    this.humana.add(cuerpos.humana);
    this.liberada.visible = false;
    const luces = (f: FormaJefe): EspiritusJefe => new EspiritusJefe({ animales: jefe.espiritus[f], luz: jefe.luz, alto: jefe.alto[f], hasta: MANIFIESTO[f] });
    this.espiritus = { humana: luces("humana"), liberada: luces("liberada") };
    this.espiritus.liberada.fuerza = 0;
    this.root.add(this.humana, this.liberada, this.espiritus.humana.root, this.espiritus.liberada.root);
  }

  /** To be called once the human body has its materials (a model that arrives later is dressed then). */
  vestir(): void {
    this.propios.push(...arder(this.humana, this.q, true));
  }

  get forma(): FormaJefe {
    return formaDe(this.e);
  }
  /** 0 human … 1 freed. */
  get mezcla(): number {
    return this.e.mezcla;
  }
  /** Its height now, m: for the name over its head. */
  get alto(): number {
    return altoEn(this.e, this.jefe.alto);
  }

  /** Whether its freed form is here: until then it cannot change. */
  get liberable(): boolean {
    return this.pedida === "aqui";
  }

  /** Fetches its freed form, if it is not here yet (so that it is ready when it is needed). */
  pedir(): void {
    if (this.pedida !== "no" || this.espera > 0) return;
    this.pedida = "viene";
    this.cuerpos.liberada().then(
      (o) => {
        if (this.ido) return;
        this.liberada.add(o);
        this.propios.push(...arder(o, this.q, false));
        this.pedida = "aqui";
      },
      () => {
        this.pedida = "no";
        this.espera = REINTENTO_S;
      },
    );
  }

  /**
   * `necesita`: whether its freed form is needed now (the scene says so: its sanctuary is under attack). `luz`: how much of
   * its spirits is seen, 0 … 1 (from afar, none: they are not drawn).
   */
  frame(dt: number, necesita: boolean, luz = 1): void {
    this.espera = Math.max(0, this.espera - dt);
    if (necesita) this.pedir();
    this.e = pasoForma(this.e, dt, necesita && this.pedida === "aqui", this.calmaS);
    const k = suave(this.e.mezcla);
    const alto = this.alto;
    this.humana.visible = this.e.mezcla < 1;
    this.liberada.visible = this.e.mezcla > 0;
    this.humana.scale.setScalar(alto / this.jefe.alto.humana);
    this.liberada.scale.setScalar(alto / this.jefe.alto.liberada);
    this.q.uK.value = k;
    this.q.uAlto.value = alto;
    this.q.uBase.value = this.root.getWorldPosition(V).y;
    // The spirits thicken in the middle of the change; the freed form's are more of each animal.
    this.espiritus.humana.fuerza = luz * Math.max(0, 1 - 1.6 * k);
    this.espiritus.liberada.fuerza = luz * Math.max(0, 1.6 * k - 0.6) * (1 + 0.6 * Math.sin(Math.PI * k));
    this.espiritus.humana.frame(dt);
    this.espiritus.liberada.frame(dt);
  }

  dispose(): void {
    this.ido = true;
    for (const m of this.propios) m.dispose();
    this.espiritus.humana.dispose();
    this.espiritus.liberada.dispose();
    this.root.removeFromParent();
  }
}

const V = new THREE.Vector3();
