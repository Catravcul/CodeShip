import * as THREE from "three";
import { ARBOL, LAGO, MESETA, POZAS } from "@modules/oasis/data/oasis";
import { agua, alturaRoca, bordePoza } from "@modules/oasis/domain/caverna";
import { RELOJ, RUIDO_GLSL, texturaHalo } from "./oasis-luz";

/**
 * EL AGUA DEL OASIS: el lago turquesa, las pozas calientes de las terrazas con su vapor y las cascadas de las mesetas.
 * Brilla ella sola (sin luces de tiempo real): cerca se ve el fondo; al ras, espeja la bóveda.
 */
const vertice = /* glsl */ `varying vec3 vM; varying vec2 vUv; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vM = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

export function lagoOasis(): THREE.Mesh {
  // One sheet over the whole lake: where the rock stands higher, the rock hides it.
  const g = new THREE.PlaneGeometry(2.3 * LAGO[0].rx, 470).rotateX(-Math.PI / 2).translate(LAGO[0].x, 0, 5);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uT: RELOJ, uHondo: BAJO_LAGO.color, uDensidad: BAJO_LAGO.densidad, uArbol: { value: new THREE.Vector3(ARBOL.x, 115, ARBOL.z) } },
      vertexShader: vertice,
      fragmentShader: /* glsl */ `
        uniform float uT; uniform vec3 uArbol; uniform vec3 uHondo; uniform float uDensidad; varying vec3 vM; ${RUIDO_GLSL}
        void main() {
          vec3 v = vM - cameraPosition; float l = length(v); v /= l;
          float cerca = exp(-l * 0.006);
          vec2 q = vM.xz;
          float a = oRuido(vec3(q * 0.22 + uT * 0.10, uT * 0.25));
          float b = oRuido(vec3(q * 0.75 - uT * 0.16, uT * 0.4));
          float lejos = 0.12 + 0.88 * exp(-l * 0.005);
          vec3 n = normalize(vec3((a - 0.5) * 0.34 * lejos + (b - 0.5) * 0.3 * cerca, 1.0, (b - 0.5) * 0.34 * lejos + (a - 0.5) * 0.3 * cerca));
          if (cameraPosition.y < 0.0) {
            // From under: rings of cyan, gold and violet light on a dark mirror (the plate of the deep).
            float o = abs(a - b) * 3.2;
            float aro = pow(max(0.0, 1.0 - o), 5.0) + 0.5 * pow(max(0.0, 1.0 - abs(o - 0.9) * 2.4), 6.0);
            vec3 tono = mix(vec3(0.25, 0.95, 0.95), vec3(1.0, 0.75, 0.35), smoothstep(0.55, 0.75, oRuido(vec3(q * 0.03, 1.0))));
            tono = mix(tono, vec3(0.62, 0.42, 1.0), smoothstep(0.6, 0.75, oRuido(vec3(q * 0.035, 7.0))));
            vec3 c = uHondo * 0.75 + vec3(0.03, 0.22, 0.24) * smoothstep(0.1, 0.9, abs(v.y)) + tono * aro * 0.75;
            float ni = 1.0 - exp(-uDensidad * uDensidad * l * l * 0.5);
            gl_FragColor = vec4(mix(c, uHondo, ni), mix(0.8, 1.0, ni));
            #include <colorspace_fragment>
            return;
          }
          float f = pow(1.0 - clamp(abs(dot(v, n)), 0.0, 1.0), 3.0);
          vec3 r = reflect(v, n);
          // What it mirrors: the violet tree, the amber of the eastern wall, the gold of the terraces, the dark vault.
          vec3 haciaArbol = normalize(uArbol - vM);
          vec3 cielo = vec3(0.03, 0.12, 0.22) + vec3(0.48, 0.30, 1.0) * pow(max(0.0, dot(r, haciaArbol)), 7.0) * 1.3
            + vec3(1.0, 0.52, 0.16) * pow(max(0.0, dot(r, normalize(vec3(1.0, 0.18, 0.1)))), 9.0) * 0.8
            + vec3(1.0, 0.58, 0.2) * pow(max(0.0, dot(r, normalize(vec3(-0.9, 0.12, 0.35)))), 12.0) * 0.8;
          vec3 cuerpo = mix(vec3(0.01, 0.36, 0.42), vec3(0.04, 0.62, 0.60), a);
          float chispa = pow(max(0.0, oRuido(vec3(q * 1.6, uT * 0.7)) - 0.72) * 3.4, 3.0) * cerca;
          gl_FragColor = vec4(mix(cuerpo, cielo, 0.10 + 0.55 * f) + vec3(0.6, 0.95, 1.0) * chispa, mix(0.58, 0.94, f));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  m.name = "lago";
  m.renderOrder = 1;
  return m;
}

export function pozasOasis(): THREE.Mesh {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const N = 40;
  for (const p of POZAS) {
    const o = pos.length / 3;
    const y = agua(p.x, p.z) ?? p.alto;
    pos.push(p.x, y, p.z);
    uv.push(0, 0);
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const r = bordePoza(p, a) - 0.7;
      pos.push(p.x + Math.cos(a) * r, y, p.z + Math.sin(a) * r);
      uv.push(1, i / N);
      if (i) idx.push(o, o + i + 1, o + i);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: RELOJ },
      vertexShader: vertice,
      fragmentShader: /* glsl */ `
        uniform float uT; varying vec3 vM; varying vec2 vUv; ${RUIDO_GLSL}
        void main() {
          vec3 v = normalize(vM - cameraPosition);
          float a = oRuido(vec3(vM.xz * 0.5, uT * 0.5)); float b = oRuido(vec3(vM.xz * 1.7 + 4.0, uT * 0.8));
          float f = pow(1.0 - abs(v.y), 3.0);
          // Bluest over its deep middle, milky and gold by the rim where it spills.
          vec3 c = mix(vec3(0.10, 0.66, 0.66), vec3(0.55, 0.90, 0.78), smoothstep(0.55, 0.98, vUv.x) + 0.25 * (a - 0.5));
          c += vec3(1.0, 0.62, 0.2) * smoothstep(0.93, 1.0, vUv.x) * 0.6;
          c += vec3(0.9, 1.0, 0.95) * pow(max(0.0, 1.0 - abs(a - b) * 5.0), 4.0) * 0.16;
          gl_FragColor = vec4(mix(c, vec3(0.30, 0.26, 0.42), f * 0.6), mix(0.66, 0.92, f));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  m.name = "pozas";
  m.renderOrder = 2;
  return m;
}

/** Seen from under it, what the water is there: its colour and how thick (src/oasis.ts sets them as she dives). */
export const BAJO_LAGO = { color: { value: new THREE.Color() }, densidad: { value: 0.01 } };

/** A fall: from its lip down the rock, `ancho` m wide, facing where it goes. */
interface Caida {
  readonly de: readonly [number, number];
  readonly a: readonly [number, number];
  readonly ancho: number;
}
const abajo = (cx: number, cz: number, ang: number, r0: number, r1: number, ancho: number): Caida => ({ de: [cx + Math.cos(ang) * r0, cz + Math.sin(ang) * r0], a: [cx + Math.cos(ang) * r1, cz + Math.sin(ang) * r1], ancho });
const haciaPoza = Math.atan2(-118 - MESETA.z, -200 - MESETA.x);
const S = Math.PI / 2;
export const CAIDAS: readonly Caida[] = [
  abajo(ARBOL.x, ARBOL.z, S - 0.12, 50, 131, 30),
  abajo(ARBOL.x, ARBOL.z, S + 0.42, 54, 129, 15),
  abajo(ARBOL.x, ARBOL.z, S - 0.6, 54, 129, 18),
  abajo(ARBOL.x, ARBOL.z, S + 0.85, 58, 131, 11),
  abajo(MESETA.x, MESETA.z, haciaPoza, 70, 106, 20),
  abajo(MESETA.x, MESETA.z, haciaPoza + 0.5, 74, 104, 8),
];

export function cascadasOasis(): THREE.Group {
  const root = new THREE.Group();
  root.name = "cascadas";
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const espuma: { x: number; y: number; z: number; t: number }[] = [];
  for (const c of CAIDAS) {
    const dx = c.a[0] - c.de[0];
    const dz = c.a[1] - c.de[1];
    const l = Math.hypot(dx, dz);
    const [ux, uz] = [-dz / l, dx / l];
    const n = Math.ceil(l / 1.6);
    const K = 6;
    const o = pos.length / 3;
    let v = 0;
    let antes = 0;
    for (let i = 0; i <= n; i++) {
      const cx = c.de[0] + (dx * i) / n;
      const cz = c.de[1] + (dz * i) / n;
      const yc = Math.max(alturaRoca(cx, cz), agua(cx, cz) ?? -9);
      if (i) v += Math.hypot(l / n, yc - antes);
      if (i && antes - yc > 2.2) espuma.push({ x: cx + dx / l * 2, y: yc + 1, z: cz + dz / l * 2, t: c.ancho });
      antes = yc;
      for (let k = 0; k <= K; k++) {
        const w = (k / K - 0.5) * c.ancho * (0.8 + 0.2 * Math.sin(i * 0.7));
        const x = cx + ux * w;
        const z = cz + uz * w;
        // A little off the rock, so it is a sheet falling and not paint.
        pos.push(x + (dx / l) * 1.1, Math.max(alturaRoca(x, z), agua(x, z) ?? -9, yc - 1.5) + 0.35, z + (dz / l) * 1.1);
        uv.push(k / K, v);
        if (i && k) {
          const a = o + i * (K + 1) + k;
          idx.push(a, a - 1, a - K - 1, a - 1, a - K - 2, a - K - 1);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uT: RELOJ },
      vertexShader: vertice,
      fragmentShader: /* glsl */ `
        uniform float uT; varying vec2 vUv; varying vec3 vM; ${RUIDO_GLSL}
        void main() {
          float h = oRuido(vec3(vUv.x * 14.0, vUv.y * 0.22 - uT * 2.6, 0.0)) * 0.6 + oRuido(vec3(vUv.x * 34.0, vUv.y * 0.6 - uT * 5.2, 3.0)) * 0.4;
          float lado = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
          vec3 c = mix(vec3(0.22, 0.42, 0.85), vec3(0.86, 0.93, 1.0), smoothstep(0.3, 0.75, h));
          gl_FragColor = vec4(c, lado * (0.42 + 0.55 * h));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  m.renderOrder = 2;
  root.add(m, nieblas(espuma, 0xa9c4ff, 0.26, 1.15));
  return root;
}

/** Banks of mist or steam that swell and drift over their place: cards that face her, all in one call. */
export function nieblas(p: readonly { x: number; y: number; z: number; t: number }[], color: number, fuerza: number, sube: number): THREE.Mesh {
  const g = new THREE.InstancedBufferGeometry();
  const cara = new THREE.PlaneGeometry(1, 1);
  g.index = cara.index;
  g.setAttribute("position", cara.attributes.position!);
  g.setAttribute("uv", cara.attributes.uv!);
  const COPIAS = 3;
  const en: number[] = [];
  for (const q of p) for (let i = 0; i < COPIAS; i++) en.push(q.x, q.y, q.z, q.t);
  g.setAttribute("aEn", new THREE.InstancedBufferAttribute(new Float32Array(en), 4));
  g.setAttribute("aFase", new THREE.InstancedBufferAttribute(new Float32Array(p.flatMap((_, k) => Array.from({ length: COPIAS }, (_q, i) => (i + (k * 0.37) % 1) / COPIAS))), 1));
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: RELOJ, uMapa: { value: texturaHalo() }, uColor: { value: new THREE.Color(color) }, uFuerza: { value: fuerza }, uSube: { value: sube } },
      vertexShader: /* glsl */ `
        attribute vec4 aEn; attribute float aFase; uniform float uT; uniform float uSube; varying vec2 vUv; varying float vA;
        void main() {
          vUv = uv; float f = fract(uT * 0.09 + aFase); vA = sin(f * 3.1416);
          vec3 c = aEn.xyz + vec3(sin(aFase * 90.0) * aEn.w * 0.35, f * uSube * aEn.w * 0.5, cos(aFase * 70.0) * aEn.w * 0.35);
          vec4 v = viewMatrix * vec4(c, 1.0);
          v.xy += position.xy * aEn.w * (0.7 + 0.9 * f);
          // (it thins out before she is inside it)
          vA *= smoothstep(1.0, 12.0, -v.z);
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: "uniform sampler2D uMapa; uniform vec3 uColor; uniform float uFuerza; varying vec2 vUv; varying float vA; void main() { gl_FragColor = vec4(uColor, texture2D(uMapa, vUv).a * uFuerza * vA); }",
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 3;
  return m;
}

export const vaporPozas = (): THREE.Mesh => nieblas(POZAS.flatMap((p) => [0, 2.1, 4.2].map((a) => ({ x: p.x + Math.cos(a) * p.r * 0.45, y: p.alto + 1.5, z: p.z + Math.sin(a) * p.r * 0.45, t: p.r * 0.5 }))), 0xffe2b8, 0.13, 1);
