import * as THREE from "three";
import { bajaCon, MARGEN_AGUA, RIBERA, type Hidro } from "@modules/sabana/domain/hidro";
import { alturaEn, type Horneado } from "@modules/sabana/domain/horneado";
import type { EstacionSabana } from "@modules/sabana/data/sab-map";
import { glslAltura, type TexturasSabana } from "./sabana-terreno";

/**
 * EL AGUA DE LA SABANA: el lago, los humedales y las charcas (una lámina a su nivel sobre cada uno), los ríos (una cinta
 * que baja con su nivel) y la cascada (una cinta tendida sobre la pared). Todo sale de modules/sabana/domain/hidro.ts, lo
 * mismo que dice dónde se nada. La orilla no se modela: cada punto del agua mira la altura del suelo bajo él (la misma
 * textura que pisa el juego) y, donde el suelo asoma, no se pinta; donde hay poco fondo, se transparenta. Así al bajar el
 * nivel en la estación seca la orilla se retira sola y salen las playas.
 */
/** How far round the waterfall's foot its foam reaches, m. */
export const CASCADA_ESPUMA_M = 16;

export class AguaSabana {
  readonly mesh: THREE.Mesh;
  private readonly mat: THREE.ShaderMaterial;

  constructor(H: Hidro, h: Horneado, t: TexturasSabana, cascada: { readonly labio: readonly [number, number]; readonly poza: readonly [number, number] }) {
    const pos: number[] = [];
    const tipo: number[] = [];
    const baja: number[] = [];
    const cinta: number[] = [];
    const borde: number[] = [];
    const idx: number[] = [];
    const vert = (x: number, y: number, z: number, tp: number, bl: number, br: number, cu: number, cv: number, vel: number, sd: number, alfa: number): number => {
      pos.push(x, y, z);
      tipo.push(tp);
      baja.push(bl, br);
      cinta.push(cu, cv, vel);
      borde.push(sd, alfa);
      return pos.length / 3 - 1;
    };

    // --- The still waters: a sheet at each one's level, over its shape and a margin (the ground hides the rest). ---
    for (const c of H.cuerpos) {
      const g = c.tipo === "lago" ? 32 : 10;
      let x0 = Infinity;
      let x1 = -Infinity;
      let z0 = Infinity;
      let z1 = -Infinity;
      for (const [x, z, r] of c.circulos) {
        x0 = Math.min(x0, x - r);
        x1 = Math.max(x1, x + r);
        z0 = Math.min(z0, z - r);
        z1 = Math.max(z1, z + r);
      }
      const m = 180;
      x0 = Math.floor((x0 - m) / g) * g;
      z0 = Math.floor((z0 - m) / g) * g;
      const nx = Math.ceil((x1 + m - x0) / g);
      const nz = Math.ceil((z1 + m - z0) / g);
      const sd = new Float32Array((nx + 1) * (nz + 1));
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) sd[j * (nx + 1) + i] = H.sdf(c, x0 + i * g, z0 + j * g);
      const ids = new Int32Array((nx + 1) * (nz + 1)).fill(-1);
      const tp = c.tipo === "lago" ? 0 : c.tipo === "humedal" ? 1 : 2;
      const en = (i: number, j: number): number => {
        const k = j * (nx + 1) + i;
        if (ids[k]! < 0) ids[k] = vert(x0 + i * g, c.nivel, z0 + j * g, tp, bajaCon(c), 0, x0 + i * g, z0 + j * g, 0.12, sd[k]!, 1);
        return ids[k]!;
      };
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          const k = j * (nx + 1) + i;
          if (Math.min(sd[k]!, sd[k + 1]!, sd[k + nx + 1]!, sd[k + nx + 2]!) > MARGEN_AGUA) continue;
          const a = en(i, j);
          const b = en(i + 1, j);
          const d = en(i, j + 1);
          const e = en(i + 1, j + 1);
          idx.push(a, d, e, a, e, b);
        }
    }

    // --- The rivers: a ribbon along each, as wide as its water and its banks, going down with its level. ---
    for (const r of H.rios) {
      const n = r.x.length;
      const tp = r.def.estacional ? 4 : 3;
      const br = Math.min(1, r.def.hondo / 2);
      let antes = -1;
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1);
        const b = Math.min(n - 1, i + 1);
        const l = Math.hypot(r.x[b]! - r.x[a]!, r.z[b]! - r.z[a]!) || 1;
        const nxn = -(r.z[b]! - r.z[a]!) / l;
        const nzn = (r.x[b]! - r.x[a]!) / l;
        const w = r.ancho[i]! + RIBERA;
        // Its two ends melt away (into the lake, or at its spring).
        const alfa = Math.min(1, i / 4, (n - 1 - i) / 4);
        const vel = 0.5 + 0.06 * r.def.ancho;
        const p = vert(r.x[i]! + nxn * w, r.nivel[i]!, r.z[i]! + nzn * w, tp, 0, br, w, r.s[i]!, vel, -1, alfa);
        vert(r.x[i]! - nxn * w, r.nivel[i]!, r.z[i]! - nzn * w, tp, 0, br, -w, r.s[i]!, vel, -1, alfa);
        if (antes >= 0) idx.push(antes, antes + 1, p + 1, antes, p + 1, p);
        antes = p;
      }
    }

    // --- The waterfall: laid over the cliff from the lip to the pool. ---
    {
      const [ax, az] = cascada.labio;
      const [bx, bz] = cascada.poza;
      const l = Math.hypot(bx - ax, bz - az);
      const ux = (bx - ax) / l;
      const uz = (bz - az) / l;
      let antes = -1;
      for (let s = -8; s <= l + 6; s += 2) {
        const x = ax + ux * s;
        const z = az + uz * s;
        const w = 3.4 + 1.2 * Math.sin(s * 0.21);
        const alfa = Math.min(1, (s + 8) / 8, (l + 6 - s) / 10);
        const yl = alturaEn(h, x - uz * w, z + ux * w);
        const yr = alturaEn(h, x + uz * w, z - ux * w);
        const yc = alturaEn(h, x, z);
        const p = vert(x - uz * w, Math.max(yl, yc) + 0.5, z + ux * w, 5, 0, 0, w, s, 5, -1, alfa);
        vert(x + uz * w, Math.max(yr, yc) + 0.5, z - ux * w, 5, 0, 0, -w, s, 5, -1, alfa);
        if (antes >= 0) idx.push(antes, antes + 1, p + 1, antes, p + 1, p);
        antes = p;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aTipo", new THREE.Float32BufferAttribute(tipo, 1));
    geo.setAttribute("aBaja", new THREE.Float32BufferAttribute(baja, 2));
    geo.setAttribute("aCinta", new THREE.Float32BufferAttribute(cinta, 3));
    geo.setAttribute("aBorde", new THREE.Float32BufferAttribute(borde, 2));
    geo.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: true,
      side: THREE.DoubleSide,
      uniforms: {
        ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
        uAlt: { value: t.alt },
        uLejos: { value: t.lejos },
        uRuido: { value: t.ruido },
        uT: { value: 0 },
        uBaja: { value: new THREE.Vector2() },
        uCharcas: { value: 1 },
        uSol: { value: new THREE.Vector3(0, 1, 0) },
        uSolColor: { value: new THREE.Color(1, 0.95, 0.85) },
        uHorizonte: { value: new THREE.Color(0xd6c9a9) },
        uCenit: { value: new THREE.Color(0x5d8fc9) },
        uLuz: { value: 1 },
        uSomero: { value: new THREE.Color(0x8a7d55) },
        uHondo: { value: new THREE.Color(0x24484a) },
        uPoza: { value: new THREE.Vector2(cascada.poza[0], cascada.poza[1]) },
      },
      vertexShader: /* glsl */ `
        attribute float aTipo;
        attribute vec2 aBaja;
        attribute vec3 aCinta;
        attribute vec2 aBorde;
        uniform vec2 uBaja;
        uniform float uCharcas;
        varying vec3 vW;
        varying float vTipo;
        varying vec3 vCinta;
        varying vec2 vBorde;
        #include <fog_pars_vertex>
        void main() {
          vec3 p = position;
          p.y -= dot(aBaja, uBaja);
          vW = p;
          vTipo = aTipo;
          vCinta = aCinta;
          vBorde = aBorde;
          vec4 mvPosition = viewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          // The seasonal waters, in the dry season: not there.
          if ((aTipo == 2.0 || aTipo == 4.0) && uCharcas < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${glslAltura(h)}
        uniform sampler2D uRuido;
        uniform float uT;
        uniform vec3 uSol;
        uniform vec3 uSolColor;
        uniform vec3 uHorizonte;
        uniform vec3 uCenit;
        uniform float uLuz;
        uniform vec3 uSomero;
        uniform vec3 uHondo;
        uniform vec2 uPoza;
        varying vec3 vW;
        varying float vTipo;
        varying vec3 vCinta;
        varying vec2 vBorde;
        #include <common>
        #include <fog_pars_fragment>
        void main() {
          vec3 c;
          float a;
          if (vTipo > 4.5) {
            // Falling water: white streaks running down, torn at the edges.
            float lado = abs(vCinta.x) / 4.6;
            float r = texture2D(uRuido, vec2(vCinta.x * 0.11, vCinta.y * 0.035 - uT * 0.55)).r;
            float r2 = texture2D(uRuido, vec2(vCinta.x * 0.31 + 0.3, vCinta.y * 0.09 - uT * 0.9)).g;
            a = smoothstep(1.0, 0.45, lado + (r2 - 0.5) * 0.5) * (0.55 + 0.45 * r) * vBorde.y;
            c = vec3(0.86, 0.9, 0.92) * (0.75 + 0.35 * r2) * uLuz;
          } else {
            float prof = vW.y - sabAltura(vW.xz);
            if (prof <= 0.0 || vBorde.x > ${MARGEN_AGUA.toFixed(1)}) discard;
            vec3 V = normalize(cameraPosition - vW);
            bool corre = vTipo > 2.5;
            vec2 q = corre ? vec2(vCinta.x, vCinta.y - uT * vCinta.z) : vCinta.xy + vec2(uT * vCinta.z, uT * 0.05);
            // Ripples at three sizes, each turned (one noise repeated is seen from the air); the finest only near.
            float dCam = distance(cameraPosition, vW);
            float cerca = 1.0 - smoothstep(50.0, 240.0, dCam);
            // From under it: the bright window right overhead (Snell: 48.6° each side), all about it the lake's own dark.
            if (V.y < 0.0) {
              vec2 o = (texture2D(uRuido, q / 61.0 + uT * 0.004).rg + texture2D(uRuido, q / 17.3 - uT * 0.02).ba - 1.0) * 0.16;
              float arriba = length(vec3(V.x + o.x, 0.0, V.z + o.y));
              float ventana = smoothstep(0.86, 0.6, arriba);
              vec3 agua = mix(vec3(0.04, 0.28, 0.30), vec3(0.09, 0.42, 0.43), clamp(0.5 + 3.0 * o.x, 0.0, 1.0)) * uLuz;
              float chispa = pow(max(dot(normalize(vec3(-V.x + o.x, -V.y, -V.z + o.y)), uSol), 0.0), 60.0);
              gl_FragColor = vec4(mix(agua, mix(mix(uHorizonte, uCenit, 0.35), vec3(0.35, 0.8, 0.8), 0.45) * (0.35 + 0.65 * uLuz), ventana) + uSolColor * chispa * uLuz, 0.94 * vBorde.y);
              #include <colorspace_fragment>
              #include <fog_fragment>
              return;
            }
            // From afar the small ripples are below a pixel (and their repeat would show as a grid): only a broad swell is left.
            float media = 1.0 - 0.9 * smoothstep(140.0, 650.0, dCam);
            vec2 n0 = texture2D(uRuido, mat2(0.94, 0.34, -0.34, 0.94) * q / 523.0 + vec2(uT * 0.0015, 0.0)).ar - 0.5;
            vec2 n1 = texture2D(uRuido, q / 61.0).rg - 0.5;
            vec2 n2 = texture2D(uRuido, mat2(0.8, -0.6, 0.6, 0.8) * q / 17.3 + vec2(0.2, uT * 0.02)).ba - 0.5;
            vec2 n3 = texture2D(uRuido, mat2(0.28, 0.96, -0.96, 0.28) * q / 4.1 - vec2(uT * 0.04, 0.0)).gb - 0.5;
            float riza = corre ? 0.34 : 0.2;
            vec3 N = normalize(vec3((n0.x * 0.5 + (n1.x * 0.7 + n2.x * 0.6) * media + n3.x * 0.55 * cerca) * riza, 1.0, (n0.y * 0.5 + (n1.y * 0.7 + n2.y * 0.6) * media + n3.y * 0.55 * cerca) * riza));
            // Seen along its surface it mirrors the sky, but never as a sheet of milk: the mirror is capped and what it
            // shows is the sky a little above the haze of the horizon.
            float F = min(0.72, 0.03 + 0.97 * pow(1.0 - max(dot(V, N), 0.0), 5.0));
            vec3 R = reflect(-V, N);
            vec3 cielo = mix(uHorizonte, uCenit, 0.3 + 0.7 * pow(clamp(R.y, 0.0, 1.0), 0.5));
            float sol = max(dot(R, uSol), 0.0);
            float brillo = pow(sol, 260.0) * 3.0 + pow(sol, 22.0) * 0.1;
            // Marshes and pans are shallow and murky: their water hides its bed at once, green-brown.
            bool turbia = vTipo > 0.5 && vTipo < 2.5;
            vec3 fondo = (turbia ? mix(vec3(0.16, 0.15, 0.08), vec3(0.07, 0.1, 0.07), smoothstep(0.0, 0.7, prof)) : mix(uSomero, uHondo, smoothstep(0.0, corre ? 2.0 : 3.2, prof))) * uLuz;
            c = mix(fondo, cielo, F) + uSolColor * brillo * uLuz;
            float cubre = turbia ? smoothstep(0.0, 0.1, prof) * (0.8 + 0.18 * smoothstep(0.0, 0.6, prof)) : smoothstep(0.0, 0.2, prof) * (0.5 + 0.47 * smoothstep(0.0, 1.4, prof));
            a = mix(cubre, 1.0, F) * vBorde.y;
            // Where the waterfall lands: churned white, in rings going out and breaking up.
            float dp = distance(vW.xz, uPoza);
            if (dp < ${CASCADA_ESPUMA_M.toFixed(1)}) {
              float e = texture2D(uRuido, vW.xz / 5.0 + vec2(uT * 0.05, -uT * 0.03)).r;
              float cae = smoothstep(${CASCADA_ESPUMA_M.toFixed(1)}, 2.0, dp);
              // Solid white where it lands; farther out, only torn streaks drifting away.
              float espuma = cae * sqrt(cae) * smoothstep(0.5, 0.8, e * 0.8 + 0.2 * sin(dp * 1.3 - uT * 2.2) + 0.6 * smoothstep(7.0, 1.5, dp));
              c = mix(c, vec3(0.88, 0.91, 0.92) * uLuz, espuma * 0.85);
              a = max(a, espuma * 0.85 * vBorde.y);
            }
          }
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.name = "sabana-agua";
    this.mesh.renderOrder = 2;
  }

  estacion(e: EstacionSabana): void {
    (this.mat.uniforms.uBaja!.value as THREE.Vector2).set(e.bajaLago, e.bajaRio);
    this.mat.uniforms.uCharcas!.value = e.charcas ? 1 : 0;
  }

  /** `luz`: 0 night … 1 day; the sky's two colours are what the water mirrors. */
  frame(t: number, sol: { x: number; y: number; z: number }, luz: number, horizonte: THREE.Color, cenit: THREE.Color, solColor: THREE.Color): void {
    const u = this.mat.uniforms;
    u.uT!.value = t;
    (u.uSol!.value as THREE.Vector3).set(sol.x, sol.y, sol.z);
    u.uLuz!.value = 0.08 + 0.92 * luz;
    (u.uHorizonte!.value as THREE.Color).copy(horizonte);
    (u.uCenit!.value as THREE.Color).copy(cenit);
    (u.uSolColor!.value as THREE.Color).copy(solColor);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mat.dispose();
  }
}
