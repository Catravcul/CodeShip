import * as THREE from "three";
import { LAGUNA, RIOS, type Rio } from "@modules/nubes-abierto/data/nubes-abierto";
import { ruido, suave } from "@modules/oasis/domain/caverna";
import { Malla, agua, hacia, mezcla, orilla, vientre } from "@modules/nubes-abierto/domain/terreno";
import { detalle } from "./detalle-mundo";
import { CALIMA, DENSIDAD, RELOJ, SOL, materialSuelo, tramaRuido } from "./nubes-abierto-luz";

/**
 * EL TERRITORIO DE LAS NUBES DIBUJADO (docs/design/nubes-abierto.md; lámina de Terreno v01 de air/clouds): su suelo con el
 * color de cada hábitat, la roca que cuelga debajo, la laguna, los ríos y los saltos que caen al vacío. La misma malla que
 * se dibuja es la que se pisa (domain/terreno.ts `Malla`).
 */
const c3 = (h: number): THREE.Color => new THREE.Color(h);
const HIERBA = c3(0x7da23a);
const HIERBA_SECA = c3(0xb4b552);
const MUSGO = c3(0x3f6a2a);
const MUSGO_CLARO = c3(0x5f8a35);
const ORILLA = c3(0x6f8a48);
const ARENA = c3(0xb5a27c);
const FONDO = c3(0x4f6a58);
const ROCA = c3(0x8f8a8e);
const ROCA_OSCURA = c3(0x827a80);
const TIERRA = c3(0x9a7350);
/** The rock that hangs: warm, as in the plates, and its hollows. */
const COLGANTE = c3(0xc0a58c);
const COLGANTE_OSCURA = c3(0x84706a);
const FLORES = [c3(0xb07ad8), c3(0xd9a0e0), c3(0xe8cf5a), c3(0xf1eef6)] as const;

/** Where flowers grow thick: which colour (0–3) and how much, 0–1. */
export function manchaDeFlor(x: number, z: number): { readonly cual: number; readonly k: number } {
  const v = ruido(x / 52 + 20, z / 52 + 4);
  return { cual: Math.floor(ruido(x / 130 + 8, z / 130 + 31) * 3.999), k: suave(0.55, 0.72, v) };
}

export function sombraDelSol(m: Pick<Malla, "x" | "y" | "z" | "suelo">): Float32Array {
  // How much sun reaches each corner: a walk towards the sun over the mesh itself.
  const s = new Float32Array(m.x.length);
  if (!detalle().sombras) return s.fill(1);
  const llano = Math.hypot(SOL.x, SOL.z);
  const [dx, dz, sube] = [SOL.x / llano, SOL.z / llano, SOL.y / llano];
  for (let k = 0; k < s.length; k++) {
    let luz = 1;
    for (let d = 9; d < 190 && luz > 0; d *= 1.28) {
      const h = m.suelo(m.x[k]! + dx * d, m.z[k]! + dz * d);
      if (h === undefined) break;
      luz = Math.min(luz, 1 - (h - (m.y[k]! + 1 + d * sube)) / (2 + d * 0.06));
    }
    s[k] = Math.max(0, Math.min(1, luz));
  }
  return s;
}

/** The ground's colour (before the sun), by its habitat, its slope and its wetness. */
function color(x: number, y: number, z: number, ny: number, o: THREE.Color): THREE.Color {
  const m = mezcla(x, z);
  const v = ruido(x / 26, z / 26);
  const q = new THREE.Color();
  o.copy(HIERBA).lerp(HIERBA_SECA, 0.75 * suave(0.35, 0.8, ruido(x / 90 + 2, z / 90)));
  o.lerp(q.copy(MUSGO).lerp(MUSGO_CLARO, v), m.bosque);
  o.lerp(q.copy(HIERBA).lerp(MUSGO_CLARO, 0.6), 0.7 * m.meseta);
  o.lerp(q.copy(MUSGO_CLARO).lerp(ORILLA, v), 0.8 * m.humedal);
  const flor = manchaDeFlor(x, z);
  const abierto = Math.max(m.pradera, m.meseta * 1.1, m.humedal * 0.5);
  o.lerp(FLORES[flor.cual]!, 0.5 * flor.k * Math.min(1, abierto));
  // Rock where it is steep.
  const roca = suave(0.86, 0.66, ny + 0.12 * (v - 0.5));
  const estrato = 0.5 + 0.5 * Math.sin(y * 0.42 + 5 * ruido(x / 60, z / 60));
  o.lerp(q.copy(ROCA).lerp(ROCA_OSCURA, 0.55 * estrato + 0.3 * v), roca);
  const w = agua(x, z, y);
  const e = orilla(x, z);
  if (w !== undefined) o.copy(ARENA).lerp(FONDO, suave(0.2, 3, w - y));
  else if (e < 1.09) o.lerp(ARENA, 0.6 * (1 - suave(1.01, 1.09, e)));
  return o;
}

export interface TerritorioVista {
  readonly root: THREE.Group;
  readonly malla: Malla;
  /** Darkens the ground under a crown: done before it is drawn the first time. */
  sombrea(x: number, z: number, r: number, k: number): void;
}

export function territorio(): TerritorioVista {
  const root = new THREE.Group();
  root.name = "territorio";
  const malla = new Malla(288);
  const n = malla.n;
  const total = (n + 1) ** 2;
  const pos = new Float32Array(total * 3);
  for (let k = 0; k < total; k++) pos.set([malla.x[k]!, malla.y[k]!, malla.z[k]!], k * 3);
  const idx = new Uint32Array(n * n * 6);
  for (let j = 0, w = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * (n + 1) + i;
      // (The same diagonal as `Malla.suelo`; x to the east and z to the south: this winding looks up.)
      idx.set([k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2], w);
      w += 6;
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const sol = sombraDelSol(malla);
  const col = new Float32Array(total * 3);
  const o = new THREE.Color();
  for (let k = 0; k < total; k++) {
    color(malla.x[k]!, malla.y[k]!, malla.z[k]!, nor.getY(k), o);
    // (Only what faces the sun can lose it: a wall turned away is already without its light.)
    const cara = Math.max(0, nor.getX(k) * SOL.x + nor.getY(k) * SOL.y + nor.getZ(k) * SOL.z);
    const falta = (1 - sol[k]!) * Math.min(1, cara * 1.3);
    const l = 1 - 0.5 * falta;
    col.set([o.r * l, o.g * l, o.b * (l + 0.06 * falta)], k * 3);
  }
  const ac = new THREE.BufferAttribute(col, 3);
  g.setAttribute("color", ac);
  const suelo = new THREE.Mesh(g, materialSuelo());
  suelo.name = "suelo";
  root.add(suelo, roca(malla), aguas(malla), saltos());

  // To find the corners near a point: the corners in squares of 20 m.
  const cubos = new Map<string, number[]>();
  for (let k = 0; k < total; k++) {
    const c = `${Math.floor(malla.x[k]! / 20)},${Math.floor(malla.z[k]! / 20)}`;
    const l = cubos.get(c);
    if (l) l.push(k);
    else cubos.set(c, [k]);
  }
  return {
    root,
    malla,
    sombrea(x, z, r, fuerza) {
      if (!detalle().sombras) return;
      for (let i = Math.floor((x - r) / 20); i <= Math.floor((x + r) / 20); i++)
        for (let j = Math.floor((z - r) / 20); j <= Math.floor((z + r) / 20); j++)
          for (const k of cubos.get(`${i},${j}`) ?? []) {
            const q = 1 - fuerza * (1 - suave(0.35, 1, Math.hypot(malla.x[k]! - x, malla.z[k]! - z) / r));
            col[k * 3] = Math.max(0.018, col[k * 3]! * q);
            col[k * 3 + 1] = Math.max(0.03, col[k * 3 + 1]! * q);
            col[k * 3 + 2] = Math.max(0.018, col[k * 3 + 2]! * q);
          }
      ac.needsUpdate = true;
    },
  };
}

/** The rock under the ground: earth and roots at the rim, bands of stone down to the points. */
function roca(malla: Malla): THREE.Mesh {
  const paso = 2;
  const n = malla.n / paso;
  const pos: number[] = [];
  const col: number[] = [];
  const o = new THREE.Color();
  const en = (i: number, j: number): number => j * paso * (malla.n + 1) + i * paso;
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const k = en(i, j);
      const [x, z] = [malla.x[k]!, malla.z[k]!];
      const borde = i === 0 || j === 0 || i === n || j === n;
      // (On the edge it is sewn to the ground's own corners.)
      const y = borde ? malla.y[k]! : Math.min(malla.y[k]! - 4, vientre(x, z));
      pos.push(x, y, z);
      const d = suave(0.985, 0.9, hacia(x, z));
      o.copy(TIERRA).lerp(COLGANTE_OSCURA, d).lerp(COLGANTE, suave(0.3, 0.75, ruido(x / 30, y / 12)) * d);
      if (borde) o.copy(MUSGO_CLARO).multiplyScalar(0.8);
      // (Lit from under by the clouds: lighter than a shadow would be.)
      o.multiplyScalar(1.15 - 0.2 * suave(-60, -250, y));
      col.push(o.r, o.g, o.b);
    }
  const idx: number[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * (n + 1) + i;
      idx.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, materialSuelo());
  m.name = "roca";
  return m;
}

/** Living water: its depth in `hondo`, how steep it runs in `cae` (white where it falls), its way along in `curso`. */
export function materialAgua(calima: number = CALIMA, densidad = DENSIDAD): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { t: RELOJ, trama: { value: tramaRuido() }, sol: { value: SOL }, calima: { value: new THREE.Color(calima) }, densidad: { value: densidad } },
    transparent: true,
    side: THREE.DoubleSide,
    vertexShader: `attribute float hondo; attribute float cae; attribute vec2 curso; varying float vH; varying float vC; varying vec2 vS; varying vec3 vP;
      void main(){ vH = hondo; vC = cae; vS = curso; vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform float t; uniform sampler2D trama; uniform vec3 sol; uniform vec3 calima; uniform float densidad; varying float vH; varying float vC; varying vec2 vS; varying vec3 vP;
      void main(){
        // (Still water from under it is the diver's: bajo-agua.ts draws its top.)
        if (vS.y <= 0.0 && cameraPosition.y < vP.y) discard;
        vec2 a = vP.xz * 0.045; vec2 c = vec2(vS.x * 0.11, vS.y * 0.035 - t * 0.16);
        float corre = step(0.001, vS.y);
        vec3 n1 = texture2D(trama, mix(a + vec2(t * 0.011, t * 0.007), c, corre)).rgb;
        vec3 n2 = texture2D(trama, mix(a * 2.3 - vec2(t * 0.009, t * 0.013), c * 2.1, corre)).rgb;
        vec3 v = normalize(cameraPosition - vP); float d = length(cameraPosition - vP);
        vec2 o = (vec2(n1.r + n2.g, n1.b + n2.r) - 1.0) * 0.34 / (1.0 + d * 0.004);
        vec3 n = normalize(vec3(o.x, 1.0, o.y));
        float f = 0.04 + 0.8 * pow(1.0 - max(0.0, dot(n, v)), 4.0);
        vec3 somera = vec3(0.16, 0.62, 0.62), honda = vec3(0.02, 0.24, 0.42);
        vec3 k = mix(somera, honda, smoothstep(0.3, 5.5, vH));
        vec3 r = reflect(-v, n);
        vec3 cielo = mix(vec3(0.72, 0.85, 0.96), vec3(0.24, 0.5, 0.86), smoothstep(0.0, 0.7, r.y));
        k = mix(k, cielo, f);
        k += vec3(1.0, 0.95, 0.8) * pow(max(0.0, dot(r, sol)), 260.0) * 1.6;
        float blanca = clamp(vC * (0.45 + 1.1 * n1.b) + corre * 0.3 * smoothstep(0.62, 0.8, n2.r), 0.0, 1.0);
        blanca = max(blanca, 0.55 * (1.0 - smoothstep(0.03, 0.35, vH)) * smoothstep(0.35, 0.6, n1.r));
        k = mix(k, vec3(0.93, 0.98, 1.0), blanca);
        float op = mix(0.55, 0.93, smoothstep(0.0, 2.4, vH)); op = max(op, max(f, blanca * 0.95));
        k = mix(calima, k, exp(-densidad * densidad * d * d));
        gl_FragColor = vec4(k, op);
        #include <colorspace_fragment>
      }`,
  });
}

function aguas(malla: Malla): THREE.Mesh {
  const pos: number[] = [];
  const hondo: number[] = [];
  const cae: number[] = [];
  const curso: number[] = [];
  const idx: number[] = [];
  const pon = (x: number, y: number, z: number, h: number, c: number, sx: number, sy: number): number => {
    pos.push(x, y, z);
    hondo.push(h);
    cae.push(c);
    curso.push(sx, sy);
    return pos.length / 3 - 1;
  };
  // The lagoon: a grid over its two ellipses.
  const P = 9;
  const fila = new Map<string, number>();
  const [x0, x1, z0, z1] = [-120, 450, 290, 550];
  for (let i = 0; i <= (x1 - x0) / P; i++)
    for (let j = 0; j <= (z1 - z0) / P; j++) {
      const [x, z] = [x0 + i * P, z0 + j * P];
      if (orilla(x, z) < 1.16) fila.set(`${i},${j}`, pon(x, 0, z, Math.max(0, -(malla.suelo(x, z) ?? 0)), 0, 0, 0));
    }
  for (const k of fila.keys()) {
    const [i, j] = k.split(",").map(Number) as [number, number];
    const q = [fila.get(k), fila.get(`${i},${j + 1}`), fila.get(`${i + 1},${j}`), fila.get(`${i + 1},${j + 1}`)];
    if (q.every((w) => w !== undefined)) idx.push(q[0]!, q[1]!, q[2]!, q[2]!, q[1]!, q[3]!);
  }
  for (const r of RIOS) cinta(r, pon, idx);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("hondo", new THREE.Float32BufferAttribute(hondo, 1));
  g.setAttribute("cae", new THREE.Float32BufferAttribute(cae, 1));
  g.setAttribute("curso", new THREE.Float32BufferAttribute(curso, 2));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, materialAgua());
  m.name = "agua";
  m.renderOrder = 1;
  return m;
}

/** A river's ribbon along its points, in steps of ~6 m, to where the land ends. */
function cinta(r: Rio, pon: (x: number, y: number, z: number, h: number, c: number, sx: number, sy: number) => number, idx: number[]): void {
  const ps: { x: number; y: number; z: number; s: number; c: number }[] = [];
  let s = 1;
  for (let i = 1; i < r.p.length; i++) {
    const [ax, az, ay] = r.p[i - 1]!;
    const [bx, bz, by] = r.p[i]!;
    const largo = Math.hypot(bx - ax, bz - az);
    const pasos = Math.max(2, Math.round(Math.hypot(largo, by - ay) / 6));
    const c = suave(0.25, 1.1, (ay - by) / largo);
    for (let k = i === 1 ? 0 : 1; k <= pasos; k++) {
      const t = k / pasos;
      ps.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, z: az + (bz - az) * t, s: s + Math.hypot(largo, by - ay) * t, c });
    }
    s += Math.hypot(largo, by - ay);
  }
  let antes: number[] | undefined;
  ps.forEach((p, i) => {
    if (hacia(p.x, p.z) > 1.004) return void (antes = undefined);
    const a = ps[Math.max(0, i - 1)]!;
    const b = ps[Math.min(ps.length - 1, i + 1)]!;
    const l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const [nx, nz] = [-(b.z - a.z) / l, (b.x - a.x) / l];
    const fila = [-1.2, -0.5, 0.5, 1.2].map((k) => pon(p.x + nx * r.medio * k, p.y + 0.06 + p.c * 1.1, p.z + nz * r.medio * k, Math.abs(k) > 1 ? 0.15 : 1.4, p.c, k * r.medio, p.s));
    if (antes) for (let k = 0; k < 3; k++) idx.push(antes[k]!, fila[k]!, antes[k + 1]!, antes[k + 1]!, fila[k]!, fila[k + 1]!);
    antes = fila;
  });
}

/** Where a river leaves the land. */
function salida(r: Rio): { readonly x: number; readonly y: number; readonly z: number; readonly a: number } | undefined {
  for (let i = 1; i < r.p.length; i++) {
    const [ax, az, ay] = r.p[i - 1]!;
    const [bx, bz, by] = r.p[i]!;
    for (let t = 0; t <= 1; t += 0.02) {
      const [x, z] = [ax + (bx - ax) * t, az + (bz - az) * t];
      if (hacia(x, z) >= 1) return { x, y: ay + (by - ay) * t, z, a: Math.atan2(bz - az, bx - ax) };
    }
  }
  return undefined;
}

/** A sheet of water falling into the void, thinning to mist: `a`, the way it leaves. */
export function salto(x: number, y: number, z: number, a: number, medio: number, alto: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const N = 14;
  const [cx, cz] = [Math.cos(a), Math.sin(a)];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const fuera = 9 * Math.sqrt(t) * (1 + medio / 14);
    const w = medio * (0.95 + 0.7 * t);
    for (const [k, bulto] of [[-1, 0], [-0.4, 1], [0.4, 1], [1, 0]] as const) {
      const f = fuera + bulto * medio * 0.28;
      pos.push(x + cx * f - cz * w * k, y - alto * t ** 1.35 + 0.1, z + cz * f + cx * w * k);
      uv.push((k * w) / 14, t);
    }
    if (i) for (let k = 0; k < 3; k++) idx.push((i - 1) * 4 + k, i * 4 + k, (i - 1) * 4 + k + 1, (i - 1) * 4 + k + 1, i * 4 + k, i * 4 + k + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
let deSalto: THREE.ShaderMaterial | undefined;
export const materialSalto = (): THREE.ShaderMaterial =>
  (deSalto ??= new THREE.ShaderMaterial({
    uniforms: { t: RELOJ, trama: { value: tramaRuido() } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float t; uniform sampler2D trama; varying vec2 vU;
      void main(){
        float a = texture2D(trama, vec2(vU.x * 1.3, vU.y * 0.55 - t * 0.34)).b; float b = texture2D(trama, vec2(vU.x * 2.9 + 0.3, vU.y * 0.9 - t * 0.52)).r;
        float k = smoothstep(0.25, 0.75, a * 0.6 + b * 0.55);
        float op = (0.5 + 0.5 * k) * (1.0 - smoothstep(0.35, 1.0, vU.y)) + 0.0;
        gl_FragColor = vec4(mix(vec3(0.5, 0.78, 0.92), vec3(0.97, 0.99, 1.0), k), op);
        #include <colorspace_fragment>
      }`,
  }));

function saltos(): THREE.Group {
  const g = new THREE.Group();
  g.name = "saltos";
  for (const r of RIOS) {
    const s = salida(r);
    if (!s) continue;
    const m = new THREE.Mesh(salto(s.x, s.y, s.z, s.a, r.medio, 230), materialSalto());
    m.renderOrder = 3;
    g.add(m);
  }
  return g;
}
export const LAGUNA_CENTRO = LAGUNA.partes[0];
