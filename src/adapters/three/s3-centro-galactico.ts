import * as THREE from "three";
import { AGUJERO_NEGRO, CUERPOS, SOL_GALACTICO, discoNormal, orbitaAlrededorDelSol, periodo, sistemaSolarEn, solEn, type CuerpoEn } from "@modules/aerial-sanctuary/data/centro-galactico";
import { CULTURES, MURAL_PLANETS } from "@modules/aerial-sanctuary/data/muros-nave";
import { estatuasDe, type Acabado } from "./s3-estatuas";

/**
 * THE GALACTIC CENTRE OF THE HALL (D43, D48, T50; data/centro-galactico.ts, docs/design/montana-hueca.md «El centro
 * galáctico»): Sagittarius A* in the sphere's middle and the solar system of glass spheres going round it, each with its
 * statues, turning and orbiting by the real periods compressed. Cheap: the black hole is three draw calls (its shadow, its
 * ring and glow as the EHT's image, both turned to whoever looks, and its disc), each sphere two or three (its statues in
 * one geometry, its glass with added light: no sorting of transparencies; Saturn its rings), the threads one each, the
 * names one each.
 */

// ─── Sagittarius A* ───

const BILLBOARD_VS = /* glsl */ `
  uniform float size;
  varying vec2 vUv;
  void main() {
    vUv = position.xy;
    vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    mv.xy += position.xy * size;
    gl_Position = projectionMatrix * mv;
  }
`;

/**
 * The shadow: a black ball (from every side a black disc, as the EHT saw it), opaque and writing depth: the disc's far
 * side goes behind it, and the bee developing inside it (D55, T57: data/pupa-abeja.ts celdaEnAgujero) is hidden.
 */
function sombra(): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(AGUJERO_NEGRO.sombra, 48, 24), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
  mesh.name = "sgra-sombra";
  return mesh;
}

/**
 * The photon ring and its glow, as the EHT's image of Sagittarius A* (2022): a bright orange ring just outside the shadow
 * with three brighter knots, slowly going round, and a faint glow out from it. Added light.
 */
function anillo(): THREE.Mesh {
  // How far its glow reaches, in shadows (T50: 5,5 round a shadow of 24 m; 2,6 round D58's 90 m).
  const k = 2.6;
  const m = new THREE.ShaderMaterial({
    uniforms: { size: { value: AGUJERO_NEGRO.sombra * k }, time: { value: 0 } },
    vertexShader: BILLBOARD_VS,
    fragmentShader: /* glsl */ `
      uniform float time;
      varying vec2 vUv;
      void main() {
        float r = length(vUv) * ${k.toFixed(2)};
        if (r < 0.98) discard;
        float a = atan(vUv.y, vUv.x);
        float ring = exp(-pow((r - 1.12) / 0.13, 2.0));
        float knots = 0.65 + 0.55 * pow(0.5 + 0.5 * cos(3.0 * a - time * 0.35), 3.0);
        // Faded to nothing before the quad's edge (no square round it).
        float glow = (0.38 * exp(-(r - 1.0) / 0.6) + 0.1 * exp(-(r - 1.0) / 2.4)) * (1.0 - smoothstep(${(0.55 * k).toFixed(2)}, ${k.toFixed(2)}, r));
        vec3 c = vec3(1.0, 0.62, 0.22) * glow + mix(vec3(1.0, 0.45, 0.1), vec3(1.0, 0.93, 0.72), ring) * ring * knots * 1.6;
        gl_FragColor = vec4(c, 1.0);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
  mesh.name = "sgra-anillo";
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}

/**
 * The accretion disc: from its innermost stable orbit out, white-hot inside and red outside, its gas in spiral streaks
 * going round (faster inside), brighter on the side coming towards whoever looks (Doppler beaming). Added light.
 */
function disco(): THREE.Mesh {
  const A = AGUJERO_NEGRO;
  const geo = new THREE.RingGeometry(A.discoDentro, A.discoFuera, 160, 6);
  const n = discoNormal();
  const m = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, rin: { value: A.discoDentro }, rout: { value: A.discoFuera }, normalW: { value: new THREE.Vector3(n.x, n.y, n.z) } },
    vertexShader: /* glsl */ `
      varying vec2 vP;
      varying vec3 vW;
      varying vec3 vO;
      void main() {
        vP = position.xy;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        vO = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float time;
      uniform float rin;
      uniform float rout;
      uniform vec3 normalW;
      varying vec2 vP;
      varying vec3 vW;
      varying vec3 vO;
      void main() {
        float r = length(vP);
        float t = clamp((r - rin) / (rout - rin), 0.0, 1.0);
        float a = atan(vP.y, vP.x);
        // Keplerian: the angle goes round as r^-1.5 (inner faster); streaks along a spiral.
        float w = time * 0.9 * pow(rin / r, 1.5);
        float s = 0.78 + 0.13 * sin(a * 5.0 + log(r) * 11.0 - w * 5.0) + 0.09 * sin(a * 11.0 - log(r) * 23.0 - w * 11.0);
        vec3 c = mix(vec3(1.0, 0.95, 0.85), vec3(1.0, 0.55, 0.15), smoothstep(0.0, 0.35, t));
        c = mix(c, vec3(0.6, 0.12, 0.03), smoothstep(0.35, 1.0, t));
        float I = (pow(1.0 - t, 2.2) * 1.3 + 0.08 * (1.0 - t)) * s * smoothstep(0.0, 0.03, t);
        // The side coming towards the eye is brighter (beaming): the gas goes round the normal.
        vec3 radial = normalize(vW - vO);
        vec3 vel = normalize(cross(normalW, radial));
        float beam = pow(1.0 + 0.35 * dot(vel, normalize(cameraPosition - vW)), 3.0);
        gl_FragColor = vec4(c * I * beam * 1.25, 1.0);
      }
    `,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(geo, m);
  // The ring lies in its xy plane: turned so its normal (+z) is the disc's.
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(n.x, n.y, n.z));
  mesh.name = "sgra-disco";
  mesh.renderOrder = 1;
  return mesh;
}

// ─── The spheres ───

/** The Sun's soft warm glow round its glass (it is a star), turned to whoever looks: added light. */
function brilloSol(radio: number): THREE.Mesh {
  const k = 3.4;
  const m = new THREE.ShaderMaterial({
    uniforms: { size: { value: radio * k } },
    vertexShader: BILLBOARD_VS,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        float r = length(vUv) * ${k.toFixed(2)};
        float I = 0.32 * exp(-pow((r - 1.0) / 0.22, 2.0)) + 0.2 * exp(-max(r - 1.0, 0.0) / 0.8) * step(0.96, r);
        gl_FragColor = vec4(vec3(1.0, 0.78, 0.42) * I, 1.0);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
  mesh.name = "sol-brillo";
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}

/** The statues lit by the Sun (each planet's day side) or, the Sun's, from within (an even warm light). */
function estatuaMaterial(sol: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { sunPos: { value: new THREE.Vector3() } },
    vertexColors: true,
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vW;
      varying vec3 vC;
      void main() {
        vC = color;
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 sunPos;
      varying vec3 vN;
      varying vec3 vW;
      varying vec3 vC;
      void main() {
        vec3 n = normalize(vN);
        ${sol ? "float l = 0.78 + 0.22 * (0.5 + 0.5 * n.y) + 0.12 * max(dot(n, normalize(cameraPosition - vW)), 0.0);" : "float l = 0.5 + 0.62 * max(dot(n, normalize(sunPos - vW)), 0.0);"}
        gl_FragColor = vec4(pow(vC, vec3(1.0 / 2.2)) * l, 1.0);
      }
    `,
  });
}

/** The glass: its rim bright and its middle clear (Fresnel), added light, so no sorting is needed. */
const GLASS = new THREE.ShaderMaterial({
  uniforms: { tint: { value: new THREE.Color(0xd8e2ec) } },
  vertexShader: /* glsl */ `
    varying vec3 vN;
    varying vec3 vW;
    void main() {
      vN = normalize(mat3(modelMatrix) * normal);
      vec4 w = modelMatrix * vec4(position, 1.0);
      vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 tint;
    varying vec3 vN;
    varying vec3 vW;
    void main() {
      float f = 1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW)));
      gl_FragColor = vec4(tint * (0.03 + 0.85 * pow(f, 2.6)), 1.0);
    }
  `,
  side: THREE.DoubleSide,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const SPHERE = new THREE.SphereGeometry(1, 40, 20);

/** Saturn's rings in its equator (C, B, Cassini's division, A: data/centro-galactico.ts), seen through. */
function anillosSaturno(radio: number, a: { dentro: number; b: number; a: number; fuera: number }): THREE.Mesh {
  const parts: THREE.BufferGeometry[] = [];
  const band = (r0: number, r1: number, inner: number, outer: number) => {
    const g = new THREE.RingGeometry(r0 * radio, r1 * radio, 96, 3);
    const p = g.getAttribute("position");
    const col: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const k = (Math.hypot(p.getX(i), p.getY(i)) / radio - r0) / (r1 - r0);
      const c = new THREE.Color(inner).lerp(new THREE.Color(outer), k);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    parts.push(g);
  };
  const cb = a.dentro + (a.b - a.dentro) * 0.28; // the C ring ends at 92 000 km: 1,527 radii
  band(a.dentro, cb, 0x5a5048, 0x8a7d6a);
  band(cb, a.b, 0xd9c8a4, 0xeadcbc);
  band(a.a, a.fuera, 0xb8aa8c, 0x9a8e76);
  const merged = new THREE.BufferGeometry();
  const pos: number[] = [];
  const col: number[] = [];
  for (const g of parts) {
    const ng = g.toNonIndexed();
    pos.push(...(ng.getAttribute("position").array as Float32Array));
    col.push(...(ng.getAttribute("color").array as Float32Array));
  }
  merged.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  merged.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(merged, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.name = "saturno-anillos";
  return mesh;
}

/** A name under a sphere (a sprite: always facing, its size in m). */
function nombre(texto: string, sub: string, ancho: number): THREE.Sprite | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d");
  if (!g) return null;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineWidth = 7;
  g.strokeStyle = "rgba(5,8,20,0.85)";
  g.font = "600 52px system-ui, sans-serif";
  g.strokeText(texto, 256, 44);
  g.fillStyle = "#fbf7ef";
  g.fillText(texto, 256, 44);
  g.font = "italic 500 30px system-ui, sans-serif";
  g.lineWidth = 5;
  g.strokeText(sub, 256, 98);
  g.fillStyle = "#e8dcc4";
  g.fillText(sub, 256, 98);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(ancho, ancho / 4, 1);
  s.renderOrder = 3;
  return s;
}

/** The orbits' thread: a faint warm grey (added light), as T36's. */
const HILO = new THREE.Color(0.42, 0.38, 0.3);

/** The whole centre: build once, `update` every frame inside the hall. */
export class CentroGalactico {
  readonly root = new THREE.Group();
  /** The game's time of the centre, s (its own clock: the periods of data/centro-galactico.ts). */
  t = 0;
  /** How fast its clock goes (1: the compressed periods; the test hook may change it). */
  ritmo = 1;
  private readonly cuerpos = new Map<string, THREE.Group>();
  private readonly nombres = new Map<string, THREE.Object3D>();
  private readonly mats: THREE.ShaderMaterial[] = [];
  private readonly anillo: THREE.Mesh;
  private readonly disco: THREE.Mesh;
  private readonly orbitas: THREE.LineSegments;
  private readonly camino: THREE.LineSegments;
  private caminoT = -Infinity;
  private readonly acabado: Acabado;

  constructor(opts: { acabado?: Acabado } = {}) {
    this.acabado = opts.acabado ?? "pintado";
    this.root.name = "centro-galactico";
    const C = AGUJERO_NEGRO.centro;
    const bh = new THREE.Group();
    bh.name = "sagitario-a";
    bh.position.set(C.x, C.y, C.z);
    this.anillo = anillo();
    this.disco = disco();
    bh.add(sombra(), this.disco, this.anillo);
    const n = nombre("Sagitario A*", "agujero negro · 4,3 millones de soles", 95);
    if (n) {
      n.position.set(0, -AGUJERO_NEGRO.sombra * 2.2, 0);
      bh.add(n);
    }
    this.root.add(bh);
    // The spheres.
    const matPlaneta = estatuaMaterial(false);
    const matSol = estatuaMaterial(true);
    this.mats.push(matPlaneta, matSol);
    for (const c of CUERPOS) {
      const g = new THREE.Group();
      g.name = `esfera-${c.id}`;
      const st = new THREE.Mesh(estatuasDe(c.id, c.radio, this.acabado), c.id === "sol" ? matSol : matPlaneta);
      st.name = `estatuas-${c.id}`;
      const glass = new THREE.Mesh(SPHERE, GLASS);
      glass.scale.setScalar(c.radio);
      glass.name = `vidrio-${c.id}`;
      glass.renderOrder = 1;
      g.add(st, glass);
      if (c.anillos) g.add(anillosSaturno(c.radio, c.anillos));
      if (c.id === "sol") g.add(brilloSol(c.radio));
      this.cuerpos.set(c.id, g);
      this.root.add(g);
      const planet = MURAL_PLANETS.find((p) => p.id === c.id);
      const label = nombre(c.name, planet ? CULTURES[planet.kind].name : "Jesús de Nazaret", Math.max(14, c.radio * 2.6));
      if (label) {
        label.name = `nombre-${c.id}`;
        this.nombres.set(c.id, label);
        this.root.add(label);
      }
    }
    // The threads: the planets' orbits round the Sun (they go with it), and the Sun's own path round the black hole.
    this.orbitas = this.hilosOrbitas();
    this.camino = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.camino.name = "hilo-camino-del-sol";
    this.camino.frustumCulled = false;
    this.root.add(this.orbitas, this.camino);
    this.update(0);
  }

  private hilosOrbitas(): THREE.LineSegments {
    const pos: number[] = [];
    for (const c of CUERPOS) {
      const pts = orbitaAlrededorDelSol(c, 160);
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]!;
        const b = pts[(i + 1) % pts.length]!;
        pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: HILO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    l.name = "hilos-orbitas";
    return l;
  }

  /** The Sun's path for half a galactic year behind it and ahead (its bob through the lake), fading at both ends. */
  private caminoDelSol(t: number) {
    const P = periodo(SOL_GALACTICO.periodoAños * 365.25);
    const N = 240;
    const pos: number[] = [];
    const col: number[] = [];
    let prev = solEn(t - P * 0.48);
    for (let i = 1; i <= N; i++) {
      const u = -0.48 + (0.96 * i) / N;
      const p = solEn(t + P * u);
      const k = Math.max(0, 1 - Math.abs(u) / 0.48) ** 0.6;
      pos.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
      col.push(HILO.r * k, HILO.g * k, HILO.b * k, HILO.r * k, HILO.g * k, HILO.b * k);
      prev = p;
    }
    const g = this.camino.geometry;
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeBoundingSphere();
  }

  private readonly basis = new THREE.Matrix4();
  private poner(g: THREE.Object3D, b: CuerpoEn) {
    g.position.set(b.centro.x, b.centro.y, b.centro.z);
    const e = b.ejes;
    this.basis.makeBasis(new THREE.Vector3(e.x.x, e.x.y, e.x.z), new THREE.Vector3(e.y.x, e.y.y, e.y.z), new THREE.Vector3(e.z.x, e.z.y, e.z.z));
    g.quaternion.setFromRotationMatrix(this.basis);
  }

  update(dt: number): void {
    this.t += dt * this.ritmo;
    const t = this.t;
    const bodies = sistemaSolarEn(t);
    for (const b of bodies) {
      const g = this.cuerpos.get(b.id)!;
      this.poner(g, b);
      const c = CUERPOS.find((q) => q.id === b.id)!;
      this.nombres.get(b.id)?.position.set(b.centro.x, b.centro.y - c.alcance * (c.anillos ? 0.75 : 1) - Math.max(14, c.radio * 2.6) / 8 - 1, b.centro.z);
    }
    const sol = bodies[0]!.centro;
    for (const m of this.mats) m.uniforms.sunPos!.value.set(sol.x, sol.y, sol.z);
    this.orbitas.position.set(sol.x, sol.y, sol.z);
    (this.anillo.material as THREE.ShaderMaterial).uniforms.time!.value = t;
    (this.disco.material as THREE.ShaderMaterial).uniforms.time!.value = t;
    if (Math.abs(t - this.caminoT) > 1) {
      this.caminoT = t;
      this.caminoDelSol(t);
    }
  }
}
