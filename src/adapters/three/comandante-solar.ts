import * as THREE from "three";
import { CAMPANA, FLORES, FRESAS, HILOS, REACTOR, SOLAR, TENTACULOS, type Servido } from "@modules/polo/domain/comandante-solar";
import { MinisSolares, destello } from "./krill-solar";
import { LOBULOS, cubierta, falda, flor, fresa, reactor, tentaculos, velos } from "./solar-formas";
import { materialLuz } from "./solar-luz";

/**
 * EL COMANDANTE SOLAR COLOSAL del Polo (docs/design/comandante-solar.md; medidas en polo/domain/comandante-solar.ts): la
 * medusa de luz que es el sol del santuario. Todo por código y con su propia luz: nada que descargar.
 */
/** The bell: its colours in bands from its top to its hem, pulled into streaks, with white ribs and a white hem. `fuera`: how solid it is. */
const CAMPANA_F = (solida: number, faldon: boolean): string => /* glsl */ `
  float ang = vUv.x * 6.2832;
  float v = vUv.y;
  float hilo = ruidoL(vec3(sin(ang) * 11.0, cos(ang) * 11.0, v * 1.6 - uT * 0.05));
  float hebra = ruidoL(vec3(sin(ang) * 34.0, cos(ang) * 34.0, v * 2.4 + uT * 0.04));
  float nube = ruidoL(vec3(sin(ang) * 2.6, cos(ang) * 2.6, v * 2.2 + uT * 0.06));
  float t = ${faldon ? "0.70 + 0.42 * v" : "pow(v, 1.5) * 1.02"} + (hilo - 0.5) * 0.26 + (nube - 0.5) * 0.22;
  c = arcoiris(t);
  // Light running down it in folds, and its milk between them.
  float pliegue = smoothstep(0.42, 0.85, hebra * 0.55 + hilo * 0.6);
  c = mix(c * 0.86 + 0.05, c * 0.72 + 0.4, pliegue);
  c = mix(c, vec3(0.80, 0.80, 0.98), ${faldon ? "0.34" : "0.10"} * (1.0 - pliegue));
  ${faldon ? "" : "c += vec3(1.0, 0.72, 0.35) * 0.55 * exp(-pow((v - 0.24) / 0.17, 2.0)) * (0.7 + 0.5 * hilo);"}
  // Its ribs: one between each two petals, and finer ones inside.
  float entre = abs(cos(ang * ${(LOBULOS / 2).toFixed(1)}${faldon ? " + 1.5708 + 0.2" : ""}));
  float costilla = smoothstep(0.10, 0.0, entre) * smoothstep(0.12, 0.4, v);
  float fina = smoothstep(0.955, 1.0, abs(cos(ang * ${(LOBULOS * 2.5).toFixed(1)}))) * smoothstep(0.1, 0.5, v) * 0.5;
  float orla = smoothstep(0.962, 0.99, v);
  float filo = smoothstep(0.62, 1.0, 1.0 - cara) * 0.6;
  c = mix(c, vec3(1.0, 0.985, 1.0), clamp(max(max(costilla, fina), max(orla, filo)), 0.0, 1.0) * 0.86);
  // From inside, the light of its reactor.
  if (!gl_FrontFacing) c = mix(c, vec3(1.0, 0.88, 0.72), 0.28);
  a = mix(${solida.toFixed(2)}, ${(solida * 0.62).toFixed(2)}, smoothstep(${faldon ? "0.2" : "0.88"}, 0.97, v));
  a = max(a, max(orla, costilla) * 0.95);`;
/** It breathes: its hem gathers in and opens, slowly, the wave going down it. */
const LATE = /* glsl */ `
  float w = smoothstep(${(CAMPANA.cima - 8).toFixed(1)}, ${(CAMPANA.borde - 6).toFixed(1)}, p.y);
  float l = sin(uT * 0.55 - w * 1.1);
  p.xz *= 1.0 + 0.028 * w * l;
  p.y += 1.1 * w * cos(uT * 0.55 - w * 1.1);`;

/** The flower: pearl and rose, white at the edges of its petals, gold where they are born. */
const FLOR_F = /* glsl */ `
  float u = abs(vUv.x * 2.0 - 1.0);
  float v = vUv.y;
  if (vParte.x < 0.5) {
    float vena = ruidoL(vec3(vUv.x * 16.0, v * 1.8, vI * 20.0));
    c = mix(vec3(0.95, 0.93, 0.99), vec3(0.98, 0.80, 0.94), smoothstep(0.25, 0.95, v) * 0.75);
    c = mix(c, nacar(v * 0.8 + u * 0.35 + vI), 0.20);
    c = mix(c * 0.90, vec3(1.0), 0.35 * smoothstep(0.5, 0.85, vena));
    c = mix(c, vec3(0.72, 0.70, 0.93), 0.45 * (1.0 - cara) * (1.0 - smoothstep(0.7, 1.0, u)));
    // The gold of its heart shines through its petals.
    c = mix(c, vec3(1.0, 0.80, 0.46), 0.95 * (1.0 - smoothstep(0.12, 0.86, v)));
    c += vec3(1.0, 0.80, 0.45) * 0.28 * (1.0 - smoothstep(0.0, 0.5, v));
    float orla = max(smoothstep(0.84, 0.95, u), smoothstep(0.955, 0.985, v));
    c = mix(c, vec3(1.0), orla * 0.9);
  } else if (vParte.x < 1.5) {
    c = mix(vec3(1.0, 0.76, 0.32), vec3(1.0, 0.97, 0.74), smoothstep(0.7, 0.9, v));
  } else if (vParte.x < 2.5) {
    c = mix(vec3(0.86, 0.85, 0.96), vec3(1.0, 0.96, 0.86), smoothstep(0.6, 1.0, max(u, v)));
  } else {
    c = mix(vec3(1.0, 0.82, 0.4), vec3(1.0, 0.99, 0.9), smoothstep(0.2, 0.8, cara)) * (0.96 + 0.06 * sin(uT * 1.3 + vI * 9.0));
  }`;
const FLOR_V = /* glsl */ `if (aParte.x < 0.5) { p.y += 0.035 * uv.y * uv.y * sin(uT * 0.6 + vI * 12.0 + atan(p.x, p.z) * 2.0); }`;

/** The strawberry: red and full of light, its seeds of gold, and its leaves green edged with it. */
const FRESA_F = /* glsl */ `
  vec3 luz = normalize(vec3(-0.35, 0.75, 0.55));
  float dif = 0.5 + 0.5 * dot(normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), luz);
  if (vParte.x < 0.5) {
    float borde = pow(1.0 - cara, 2.2);
    float late = 0.85 + 0.15 * sin(uT * 1.6 + vI * 25.0);
    c = mix(vec3(0.42, 0.0, 0.05), vec3(0.93, 0.07, 0.10), smoothstep(0.1, 0.95, dif));
    c += vec3(1.0, 0.40, 0.14) * (0.62 * borde + 0.05) * late;
    // Its seeds, in rows one between two of the next, each in its dimple.
    float fila = vUv.y * 13.0;
    float n = 17.0;
    vec2 g = vec2(vUv.x * n + 0.5 * mod(floor(fila), 2.0), fila);
    vec2 q = (fract(g) - 0.5) * vec2(6.2832 * sin(vUv.y * 3.1416) / n, 2.5 / 13.0);
    float vale = smoothstep(0.10, 0.2, vUv.y) * smoothstep(0.985, 0.93, vUv.y);
    float hoyo = (1.0 - smoothstep(0.03, 0.075, length(q * vec2(1.0, 0.75)))) * vale;
    float pepita = (1.0 - smoothstep(0.018, 0.03, length(q * vec2(1.35, 0.72)))) * vale;
    c = mix(c, c * 0.66, hoyo);
    c = mix(c, vec3(1.0, 0.86, 0.42) * (0.95 + 0.2 * late), pepita);
    float brillo = pow(max(0.0, dot(normalize(vN), normalize(luz + normalize(vV)))), 40.0);
    c += vec3(1.0, 0.9, 0.85) * 0.55 * brillo;
  } else if (vParte.x < 1.5) {
    float u = abs(vUv.x * 2.0 - 1.0);
    c = mix(vec3(0.10, 0.34, 0.12), vec3(0.44, 0.74, 0.27), dif);
    c = mix(c, vec3(0.86, 1.0, 0.62), 0.55 * smoothstep(0.16, 0.0, u) + 0.5 * smoothstep(0.86, 1.0, u));
  } else {
    c = mix(vec3(0.42, 0.72, 0.34), mix(nacar(vI + vUv.y), vec3(0.93, 0.92, 0.99), 0.5), smoothstep(0.1, 0.5, vUv.y)) * (0.78 + 0.22 * cara);
  }`;

/** The tentacles: clear rods of pearl, white at their edges, with pulses of gold that go down them to the sea. */
const TENTACULO_F = /* glsl */ `
  float y = vUv.y;
  vec3 iris = nacar(y * 0.011 + vParte.y * 0.31 + ruidoL(vec3(vParte.y * 9.0, y * 0.07, uT * 0.1)) * 0.5);
  c = mix(iris, vec3(0.93, 0.92, 0.99), 0.42);
  c = mix(c * (0.80 + 0.2 * cara), vec3(1.0), 0.75 * smoothstep(0.55, 0.85, 1.0 - cara));
  float pulso = pow(0.5 + 0.5 * sin(y * 0.16 + uT * 1.7 + vParte.y * 3.0), 10.0);
  c = mix(c, vec3(1.0, 0.89, 0.58), 0.75 * pulso);
  // Where it meets the sea it burns gold.
  c = mix(c, vec3(1.0, 0.93, 0.68), 0.9 * exp(-abs(y) * 0.28));
  // (it melts into the bell where it is born)
  a = (vParte.x > 0.5 ? 0.96 : 0.8) * smoothstep(0.0, 7.0, vUv.x);`;
/** «En vertical recta»: they only just give, and not at all at their two ends. */
const TENTACULO_V = /* glsl */ `
  float alto = uv.y;
  float k = smoothstep(0.0, 18.0, alto) * smoothstep(${CAMPANA.borde.toFixed(1)}, 78.0, alto);
  p.x += 0.55 * k * sin(uT * 0.45 + alto * 0.055 + aParte.y);
  p.z += 0.55 * k * cos(uT * 0.38 + alto * 0.05 + aParte.y * 1.7);`;

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _v = new THREE.Vector3();
const _e = new THREE.Euler(0, 0, 0, "YXZ");

export class ComandanteSolar {
  readonly root = new THREE.Group();
  readonly minis: MinisSolares | undefined;
  private readonly uT = { value: 0 };
  private readonly uDia = { value: 1 };

  constructor(sitios: readonly Servido[] = []) {
    this.root.name = "comandante-solar";
    const cuerpo = new THREE.Group();
    cuerpo.position.set(SOLAR.x, SOLAR.y, SOLAR.z);
    this.root.add(cuerpo);
    const { uT } = this;

    // The bell: its inside first, then its skirt, then its cover (all three clear, each over what is behind it).
    const tapa = cubierta();
    const pone = (g: THREE.BufferGeometry, m: THREE.ShaderMaterial, orden: number, nombre: string): THREE.Mesh => {
      const o = new THREE.Mesh(g, m);
      o.renderOrder = orden;
      o.name = nombre;
      cuerpo.add(o);
      return o;
    };
    pone(tapa, materialLuz({ uT, mueve: LATE, pinta: CAMPANA_F(1, false), transparente: true, escribe: false, lado: THREE.BackSide }), 2, "campana-dentro");
    pone(falda(), materialLuz({ uT, mueve: LATE, pinta: CAMPANA_F(0.8, true), transparente: true, escribe: false }), 3, "falda");
    pone(tapa, materialLuz({ uT, mueve: LATE, pinta: CAMPANA_F(1, false), transparente: true, escribe: true, lado: THREE.FrontSide }), 4, "campana");

    // The reactor, black, with its lattice of frost and a spark of gold at each of its joints.
    const nucleo = materialLuz({
      uT,
      parte: false,
      cabecera: "varying vec3 vBar; // aBar",
      pinta: /* glsl */ `
        float lado = min(vBar.x, min(vBar.y, vBar.z));
        float nudo = max(vBar.x, max(vBar.y, vBar.z));
        float borde = pow(1.0 - cara, 3.0);
        c = vec3(0.022, 0.020, 0.030) + vec3(0.16, 0.14, 0.24) * borde;
        c += vec3(1.0, 0.62, 0.22) * 0.55 * smoothstep(0.55, 1.0, nudo);
        float hilo = 1.0 - smoothstep(0.022, 0.045, lado);
        c = mix(c, mix(vec3(0.95, 0.90, 0.86), vec3(1.0, 0.86, 0.55), smoothstep(0.7, 1.0, nudo)), hilo * 0.95);
        float chispa = smoothstep(0.86, 0.95, nudo);
        c = mix(c, vec3(1.0, 0.93, 0.70), chispa * (0.9 + 0.1 * sin(uT * 2.2)));`,
    });
    const bola = pone(reactor(), nucleo, 0, "reactor");
    bola.position.set(REACTOR.x, REACTOR.y, REACTOR.z);
    // One of its joints straight down and one to the front, as in the plate.
    bola.rotation.set(1.02, 0, 0);

    pone(tentaculos(TENTACULOS), materialLuz({ uT, mueve: TENTACULO_V, pinta: TENTACULO_F, transparente: true, escribe: true }), 2, "tentaculos");
    pone(tentaculos(HILOS, 5, 4), materialLuz({ uT, mueve: TENTACULO_V, pinta: TENTACULO_F, transparente: true, escribe: true }), 2, "hilos");

    const flores = new THREE.InstancedMesh(flor(), materialLuz({ uT, mueve: FLOR_V, pinta: FLOR_F }), FLORES.length);
    const auroras = new THREE.InstancedMesh(
      velos(),
      materialLuz({
        uT,
        transparente: true,
        uniforms: { uDia: this.uDia },
        cabecera: "uniform float uDia;",
        mueve: "p.x += 0.16 * uv.y * sin(uT * 0.5 + uv.y * 4.0 + aParte.y); p.z += 0.16 * uv.y * cos(uT * 0.43 + uv.y * 3.4 + aParte.y);",
        pinta: /* glsl */ `
          float v = vUv.y;
          float cortina = ruidoL(vec3(vUv.x * 7.0 + vParte.y * 5.0, v * 0.8 - uT * 0.25, uT * 0.12));
          c = nacar(vUv.x * 0.7 + vParte.y * 0.41 + v * 0.3 + 0.05 * uT);
          c = mix(c * c, c, 0.55) + 0.22 * cortina * cortina;
          a = min(0.92, 1.5 * smoothstep(0.24, 0.5, v) * pow(1.0 - v, 0.8) * pow(sin(vUv.x * 3.1416), 1.1) * smoothstep(0.16, 0.62, cortina)) * mix(1.0, 0.88, uDia);`,
      }),
      FLORES.length,
    );
    FLORES.forEach((f, i) => {
      _q.setFromEuler(_e.set(f.inclina, f.yaw, 0));
      flores.setMatrixAt(i, _m.compose(_v.set(f.x, f.y, f.z), _q, _s.set(f.r, f.r, f.r)));
      _q.setFromEuler(_e.set(0, f.yaw + i, 0));
      auroras.setMatrixAt(i, _m.compose(_v, _q, _s.set(f.r, f.r, f.r)));
    });
    flores.name = "flores";
    auroras.name = "auroras";
    auroras.renderOrder = 7;

    const fresas = new THREE.InstancedMesh(fresa(), materialLuz({ uT, pinta: FRESA_F }), FRESAS.length);
    fresas.name = "fresas";
    const halos = destello(uT, FRESAS.length + FLORES.length * 2 + 1, "vec3(1.0, 0.55, 0.32)", 0.3);
    halos.name = "halos";
    FRESAS.forEach((f, i) => {
      _q.setFromEuler(_e.set(0, f.yaw, 0));
      fresas.setMatrixAt(i, _m.compose(_v.set(f.x, f.y, f.z), _q, _s.set(f.r, f.r, f.r)));
      halos.setMatrixAt(i, _m.makeScale(f.r * 4.4, f.r * 4.4, f.r * 4.4).setPosition(f.x, f.y, f.z));
    });
    FLORES.forEach((f, i) => halos.setMatrixAt(FRESAS.length + i, _m.makeScale(f.r * 2.6, f.r * 3.8, f.r * 2.6).setPosition(f.x, f.y + f.r * 0.4, f.z)));
    // (and the white fire of their hearts)
    FLORES.forEach((f, i) => halos.setMatrixAt(FRESAS.length + FLORES.length + i, _m.makeScale(f.r * 1.3, f.r * 1.3, f.r * 1.3).setPosition(f.x, f.y + f.r * 0.32, f.z)));
    // The sun it is: its glow about the whole bell.
    halos.setMatrixAt(FRESAS.length + FLORES.length * 2, _m.makeScale(330, 330, 330).setPosition(0, 122, 0));

    // Where each tentacle goes into the sea, a pool of gold; and the light of the whole bell on the water.
    const charcos = new THREE.InstancedMesh(
      new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2),
      materialLuz({ uT, parte: false, transparente: true, suma: true, mueve: "vI = length(instanceMatrix[1].xyz);", pinta: "float r = length(vP.xz); float g = max(0.0, 1.0 - r); c = mix(vec3(1.0, 0.72, 0.40), vec3(1.0, 0.95, 0.75), g); a = 0.6 * g * g * g + 0.08 * g * (0.5 + 0.5 * sin(r * 16.0 - uT * 2.0)); a *= vI;" }),
      TENTACULOS.length + HILOS.length + 1,
    );
    [...TENTACULOS, ...HILOS].forEach((h, i) => charcos.setMatrixAt(i, _m.makeScale(h.r * 5 + 1, 1, h.r * 5 + 1).setPosition(h.x, 0.12, h.z)));
    charcos.setMatrixAt(TENTACULOS.length + HILOS.length, _m.makeScale(105, 0.25, 105).setPosition(0, 0.1, 0));
    charcos.name = "charcos";
    charcos.renderOrder = 2;
    for (const m of [flores, auroras, fresas, halos, charcos]) m.frustumCulled = false;
    cuerpo.add(flores, auroras, fresas, halos, charcos);
    if (sitios.length) this.root.add((this.minis = new MinisSolares(sitios, uT)).root);
  }

  /** `dia`: 0 night … 1 day (by night its aurora is brighter). `bajo`: the camera is under the sea. */
  frame(t: number, dia: number, cam: { readonly x: number; readonly y: number; readonly z: number }, bajo = false): void {
    this.uT.value = t;
    this.uDia.value = dia;
    this.root.getObjectByName("charcos")!.visible = !bajo;
    this.minis?.frame(t, cam);
  }
}
