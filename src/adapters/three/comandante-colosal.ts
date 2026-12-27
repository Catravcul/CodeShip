import * as THREE from "three";
import { COLOSAL, LECHO, NUCLEO, VIENTRES_MENORES, VIENTRE_MAYOR, crearMadera, type Madera } from "@modules/sabana/domain/comandante-colosal";
import { descomprimir } from "./centro-entrenamiento";
import { descargar } from "./descarga";

/**
 * EL COMANDANTE DEL AGUA COLOSAL (BIO-001-A), dibujado: 150 m de árbol sobre su lago, hecho por código desde las láminas
 * de Berón (tools/blender/comandante_colosal.py → public/modelos/comandante/). Su madera, en tres niveles de detalle; sus
 * hojas, flores, capullos y frutos-río, por instancias, con detalle solo las que se tienen cerca. Los frutos vierten el
 * agua que hace el lago, los canales laten, y bajo el agua quedan el núcleo y los filamentos que lo unen al lecho.
 */
const CARPETA = `${import.meta.env.BASE_URL}modelos/comandante/`;
/** Until how far from its axis each level of the wood is drawn, and a leaf or a flower whole, m. */
export const NIVELES_COLOSAL = { madera: [170, 520], pieza: 42, menudo: 900 } as const;

interface DocMalla {
  readonly n: number;
  readonly t: number;
  readonly centro: readonly [number, number, number];
  readonly esc: number;
  readonly uv: number;
  readonly color: number;
  readonly p: number;
  readonly u: number;
  readonly nn: number;
  readonly c: number;
  readonly i: number;
  readonly i32: boolean;
}
type Partes = Readonly<Record<string, DocMalla>>;
interface Documento {
  readonly madera: readonly Partes[];
  readonly piezas: Readonly<Record<string, readonly [Partes, Partes]>>;
  readonly puestas: Readonly<Record<string, readonly (readonly number[])[]>>;
  readonly madera_solida: readonly (readonly number[])[];
  readonly rios: readonly (readonly [number, number, number, number])[];
}

interface Puestas {
  readonly pieza: string;
  readonly matrices: readonly THREE.Matrix4[];
  readonly en: readonly THREE.Vector3[];
  /** Near and far: the meshes of each, that share their matrices. */
  readonly niveles: readonly [readonly THREE.InstancedMesh[], readonly THREE.InstancedMesh[]];
}

/** What sways: the leaves most, by how far each point is from its stalk. */
const MECE: Readonly<Record<string, number>> = { hoja: 0.035, petalo: 0.012, verde: 0.012, ascua: 0.012 };

const RUIDO_GLSL = /* glsl */ `
float cHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float cRuido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(cHash(i), cHash(i + vec2(1.0, 0.0)), f.x), mix(cHash(i + vec2(0.0, 1.0)), cHash(i + vec2(1.0, 1.0)), f.x), f.y);
}`;

export class ComandanteColosal {
  /** Its own space: metres, +y up, its portal of roots towards +z, y = 0 the water's top. */
  readonly root = new THREE.Group();
  /** Its wood, to walk on and to bump into: undefined until its file is here. */
  madera: Madera | undefined;
  cargado = false;
  readonly listo: Promise<void>;
  private readonly uT = { value: 0 };
  private readonly uDia = { value: 1 };
  private readonly niveles: THREE.Group[] = [];
  private readonly puestas: Puestas[] = [];
  private readonly mats = new Map<string, THREE.MeshStandardMaterial>();
  private readonly ultima = new THREE.Vector3(Infinity, 0, 0);

  constructor() {
    this.root.name = "comandante-colosal";
    this.root.position.set(COLOSAL.x, COLOSAL.y, COLOSAL.z);
    this.listo = this.traer().catch((err: unknown) => console.warn("comandante colosal: no se pudo cargar", err));
  }

  private async traer(): Promise<void> {
    const [doc, bin] = await Promise.all([
      descargar(`${CARPETA}comandante.json`, (d) => JSON.parse(new TextDecoder().decode(d)) as Documento),
      descargar(`${CARPETA}comandante.bin.gz`, (d) => descomprimir(d)),
    ]);
    doc.madera.forEach((partes, l) => {
      const g = new THREE.Group();
      g.name = `comandante-madera-${l}`;
      g.visible = l === 2;
      for (const [k, m] of Object.entries(partes)) {
        const malla = new THREE.Mesh(this.geometria(bin, m, false), this.material(k));
        malla.name = `comandante-${k}-${l}`;
        malla.position.set(...m.centro);
        malla.scale.setScalar(m.esc);
        g.add(malla);
      }
      this.niveles.push(g);
      this.root.add(g);
    });
    for (const [pieza, dos] of Object.entries(doc.piezas)) this.sembrar(pieza, dos, doc.puestas[pieza] ?? [], bin);
    this.madera = crearMadera(doc.madera_solida);
    this.root.add(this.cascadas(doc.rios), this.nucleo());
    this.cargado = true;
  }

  private geometria(bin: ArrayBuffer, m: DocMalla, enMetros: boolean): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    const p = new Int16Array(bin, m.p, m.n * 4);
    if (enMetros) {
      const f = new Float32Array(m.n * 3);
      for (let i = 0; i < m.n; i++) for (let k = 0; k < 3; k++) f[i * 3 + k] = p[i * 4 + k]! * m.esc + m.centro[k]!;
      g.setAttribute("position", new THREE.BufferAttribute(f, 3));
    } else g.setAttribute("position", new THREE.BufferAttribute(p, 4));
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(bin, m.nn, m.n * 4), 4, true));
    const u = new Int16Array(bin, m.u, m.n * 2);
    g.setAttribute("uv", new THREE.BufferAttribute(Float32Array.from(u, (v) => v * m.uv), 2));
    const c = new Uint8Array(bin, m.c, m.n * 4);
    if (m.color === 1) g.setAttribute("color", new THREE.BufferAttribute(c, 4, true));
    else {
      const f = new Float32Array(m.n * 3);
      for (let i = 0; i < m.n; i++) for (let k = 0; k < 3; k++) f[i * 3 + k] = (c[i * 4 + k]! / 255) * m.color;
      g.setAttribute("color", new THREE.BufferAttribute(f, 3));
    }
    g.setIndex(new THREE.BufferAttribute(m.i32 ? new Uint32Array(bin, m.i, m.t * 3) : new Uint16Array(bin, m.i, m.t * 3), 1));
    // (the colours' and the places' fourth number is only padding)
    if (m.color === 1) for (let i = 3; i < c.length; i += 4) c[i] = 255;
    return g;
  }

  private foto(nombre: string, color: boolean): THREE.Texture {
    const t = new THREE.TextureLoader().load(`${CARPETA}${nombre}.webp`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  private material(k: string): THREE.MeshStandardMaterial {
    let m = this.mats.get(k);
    if (m) return m;
    const doble = { side: THREE.DoubleSide };
    const con = (nombre: string, normal = true): THREE.MeshStandardMaterialParameters => ({ map: this.foto(nombre, true), ...(normal ? { normalMap: this.foto(`${nombre}-normal`, false) } : {}) });
    const def: Readonly<Record<string, () => THREE.MeshStandardMaterialParameters>> = {
      corteza: () => ({ ...con("corteza"), roughness: 0.85 }),
      mancha: () => ({ ...con("mancha"), roughness: 0.55 }),
      hoja: () => ({ ...con("hoja"), roughness: 0.42, ...doble }),
      petalo: () => ({ ...con("petalo", false), roughness: 0.45, emissive: 0x3a2f2a, ...doble }),
      ascua: () => ({ color: 0x332200, emissive: 0xffc24a, emissiveIntensity: 1.3 }),
      verde: () => ({ roughness: 0.65, ...doble }),
      oro: () => ({ roughness: 0.4, metalness: 0.35 }),
      vidrio: () => ({ roughness: 0.06, transparent: true, opacity: 0.42, depthWrite: false, emissive: 0x0b4a44, ...doble }),
      aguafruto: () => ({ roughness: 0.15, emissive: 0x16b8ac, emissiveIntensity: 0.55 }),
      canal: () => ({ color: 0x0c6f74, emissive: 0x18d6da, emissiveIntensity: 0.9, vertexColors: false }),
    };
    m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...def[k]!() });
    m.name = `comandante-${k}`;
    if (k === "hoja") {
      // Black leaves are only black: a little of their own picture given back, so that their folds and gold veins are read in the shade.
      m.emissiveMap = m.map;
      m.emissive.set(0xb9b0d0);
      m.emissiveIntensity = 0.3;
    }
    const mece = MECE[k];
    if (mece !== undefined || k === "canal") {
      m.onBeforeCompile = (s) => {
        s.uniforms.uTc = this.uT;
        if (mece !== undefined)
          s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTc;").replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
            #ifdef USE_INSTANCING
            { float fase = dot(instanceMatrix[3].xyz, vec3(0.13, 0.21, 0.17));
              transformed.y += dot(position, position) * ${mece.toFixed(3)} * (sin(uTc * 1.1 + fase) + 0.5 * sin(uTc * 2.7 + fase * 2.3)); }
            #endif`,
          );
        else {
          // The sap: a pulse that climbs from the lake to the crown.
          s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vAlto;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlto = (modelMatrix * vec4(position, 1.0)).y;");
          s.fragmentShader = s.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform float uTc;\nvarying float vAlto;")
            .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 0.55 + 0.75 * pow(0.5 + 0.5 * sin(vAlto * 0.11 - uTc * 1.3), 4.0);");
        }
      };
      m.customProgramCacheKey = () => `comandante-${k}`;
    }
    this.mats.set(k, m);
    return m;
  }

  private sembrar(pieza: string, dos: readonly [Partes, Partes], filas: readonly (readonly number[])[], bin: ArrayBuffer): void {
    const en: THREE.Vector3[] = [];
    const matrices = filas.map((f) => {
      const [x, y, z, ax, ay, az, bx, by, bz, s] = f as [number, number, number, number, number, number, number, number, number, number];
      const frente = new THREE.Vector3(ax, ay, az).normalize();
      const arriba = new THREE.Vector3(bx, by, bz).normalize();
      const p = new THREE.Vector3(x, y, z);
      en.push(p);
      // The piece's own axes: its front +x, its top +y (the tool's +z), the third one theirs.
      return new THREE.Matrix4().makeBasis(frente, arriba, new THREE.Vector3().crossVectors(frente, arriba)).scale(new THREE.Vector3(s, s, s)).setPosition(p);
    });
    const niveles = dos.map((partes, l) => {
      const comun = new THREE.InstancedBufferAttribute(new Float32Array(matrices.length * 16), 16);
      comun.setUsage(THREE.DynamicDrawUsage);
      return Object.entries(partes).map(([k, m]) => {
        const malla = new THREE.InstancedMesh(this.geometria(bin, m, true), this.material(k), matrices.length);
        malla.instanceMatrix = comun;
        malla.count = 0;
        malla.frustumCulled = false;
        malla.name = `comandante-${pieza}-${k}-${l}`;
        // Its glass, over the water's sheet (which does not write its depth).
        if (k === "vidrio") malla.renderOrder = 4;
        this.root.add(malla);
        return malla;
      });
    }) as unknown as Puestas["niveles"];
    this.puestas.push({ pieza, matrices, en, niveles });
  }

  /** The river-fruits' water: from each one's point down to the first wood under it, or to the lake. */
  private cascadas(rios: Documento["rios"]): THREE.Mesh {
    const pos: number[] = [];
    const uv: number[] = [];
    const fase: number[] = [];
    const idx: number[] = [];
    rios.forEach(([x, y, z, r], n) => {
      const alto = y - r * 1.42;
      const g = this.madera!.pisa(x, alto - 2, z);
      const pie = typeof g === "number" ? Math.max(0, g) : 0;
      const L = alto - pie;
      const FILAS = Math.max(4, Math.ceil(L / 5));
      const LADOS = 7;
      const base = pos.length / 3;
      for (let i = 0; i <= FILAS; i++) {
        const t = i / FILAS;
        // Thin as it leaves the point, opening as it falls; at its foot it breaks.
        const q = r * (0.05 + 0.10 * Math.sqrt(t) + (t > 0.94 ? 0.16 : 0));
        for (let k = 0; k <= LADOS; k++) {
          const a = (k / LADOS) * Math.PI * 2;
          pos.push(x + Math.cos(a) * q, alto - L * t, z + Math.sin(a) * q);
          uv.push(k / LADOS, L * t);
          fase.push(n * 7.3, t);
          if (i < FILAS && k < LADOS) {
            const o = base + i * (LADOS + 1) + k;
            idx.push(o, o + 1, o + LADOS + 2, o, o + LADOS + 2, o + LADOS + 1);
          }
        }
      }
      // The ring of foam where it lands.
      const o = pos.length / 3;
      pos.push(x, pie + 0.12, z);
      uv.push(0, 0);
      fase.push(n * 7.3, 2);
      for (let k = 0; k <= 20; k++) {
        const a = (k / 20) * Math.PI * 2;
        pos.push(x + Math.cos(a) * r * 1.3, pie + 0.12, z + Math.sin(a) * r * 1.3);
        uv.push(k / 20, 1);
        fase.push(n * 7.3, 2);
        if (k < 20) idx.push(o, o + 1 + k, o + 2 + k);
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute("aFase", new THREE.Float32BufferAttribute(fase, 2));
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uTc: this.uT, uDia: this.uDia },
      vertexShader: /* glsl */ `
        attribute vec2 aFase;
        varying vec2 vUv;
        varying vec2 vFase;
        void main() { vUv = uv; vFase = aFase; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uTc;
        uniform float uDia;
        varying vec2 vUv;
        varying vec2 vFase;
        ${RUIDO_GLSL}
        void main() {
          float a;
          if (vFase.y > 1.5) {
            float anillo = 0.5 + 0.5 * sin(vUv.y * 16.0 - uTc * 5.0 + vFase.x);
            a = (1.0 - vUv.y) * (0.35 + 0.45 * anillo);
          } else {
            float n = cRuido(vec2(vUv.x * 9.0 + vFase.x, vUv.y * 0.35 - uTc * 5.0)) * 0.6 + cRuido(vec2(vUv.x * 21.0, vUv.y * 0.9 - uTc * 8.0)) * 0.4;
            a = smoothstep(0.18, 0.75, n) * mix(0.9, 0.45, vFase.y);
          }
          vec3 c = mix(vec3(0.35, 0.92, 0.88), vec3(0.93, 1.0, 1.0), a) * (0.35 + 0.65 * uDia);
          gl_FragColor = vec4(c, a * 0.8);
          #include <colorspace_fragment>
        }`,
    });
    const m = new THREE.Mesh(geo, mat);
    m.name = "comandante-cascadas";
    m.frustumCulled = false;
    m.renderOrder = 5;
    return m;
  }

  /** The atomic core, black and whole, and its cyan filaments: down to the wombs and out over the bed. */
  private nucleo(): THREE.Group {
    const g = new THREE.Group();
    g.name = "comandante-nucleo";
    const geo = new THREE.SphereGeometry(NUCLEO.r, 48, 32);
    const mancha = this.material("mancha");
    const mat = new THREE.MeshStandardMaterial({ map: mancha.map, normalMap: mancha.normalMap, roughness: 0.35, color: 0xb8bcc8, emissive: 0x0a5a62, emissiveIntensity: 0.35 });
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 1.5);
    const bola = new THREE.Mesh(geo, mat);
    bola.name = "comandante-nucleo-bola";
    bola.position.set(NUCLEO.x, NUCLEO.y, NUCLEO.z);
    g.add(bola);
    // The filaments (canon: the core's network over the lake's bed).
    const pos: number[] = [];
    const s: number[] = [];
    const idx: number[] = [];
    const hilo = (pts: THREE.Vector3[], r: number): void => {
      const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 7, r, 4, false);
      const b = pos.length / 3;
      const p = t.attributes.position as THREE.BufferAttribute;
      const u = t.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        pos.push(p.getX(i), p.getY(i), p.getZ(i));
        s.push(u.getX(i));
      }
      const x = t.index!;
      for (let i = 0; i < x.count; i++) idx.push(b + x.getX(i));
      t.dispose();
    };
    const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      hilo([V(Math.sin(a) * 4.5, NUCLEO.y - 5.2, Math.cos(a) * 4.5), V(Math.sin(a) * 5.2, -21, Math.cos(a) * 5.2), V(Math.sin(a + 0.3) * 3, VIENTRE_MAYOR.y + VIENTRE_MAYOR.r * 0.95, Math.cos(a + 0.3) * 3)], 0.12);
    }
    for (const v of VIENTRES_MENORES) hilo([V(v.x * 0.22, NUCLEO.y - 3, v.z * 0.22), V(v.x * 0.6, NUCLEO.y - 1.5, v.z * 0.6), V(v.x * 0.92, v.y + v.r * 1.3, v.z * 0.92), V(v.x, v.y + v.r * 0.98, v.z)], 0.11);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2 * Math.sin(i * 5);
      const pts = [V(Math.sin(a) * 9, -44, Math.cos(a) * 9)];
      for (let k = 1; k <= 7; k++) {
        const b = a + 0.16 * Math.sin(k * 1.7 + i * 2.1);
        const r = 9 + k * (7 + 3 * ((i * 7) % 5) * 0.4);
        pts.push(V(Math.sin(b) * r, LECHO + 0.4 + 0.3 * Math.sin(k * 2 + i), Math.cos(b) * r));
      }
      hilo(pts, 0.16);
    }
    const hilos = new THREE.BufferGeometry();
    hilos.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    hilos.setAttribute("aS", new THREE.Float32BufferAttribute(s, 1));
    hilos.setIndex(idx);
    const m = new THREE.Mesh(
      hilos,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTc: this.uT },
        vertexShader: "attribute float aS; varying float vS; varying float vD; void main() { vS = aS; vec4 q = modelViewMatrix * vec4(position, 1.0); vD = -q.z; gl_Position = projectionMatrix * q; }",
        fragmentShader: "uniform float uTc; varying float vS; varying float vD; void main() { float p = pow(0.5 + 0.5 * sin(vS * 14.0 - uTc * 2.2), 6.0); gl_FragColor = vec4(vec3(0.12, 0.85, 0.95) * (0.35 + 1.1 * p) * exp(-vD * 0.012), 1.0); }",
      }),
    );
    m.name = "comandante-filamentos";
    g.add(m);
    return g;
  }

  /** Each frame: `cam`, the camera in the world; `dia`: 0 night … 1 day. */
  frame(t: number, cam: THREE.Vector3, dia: number): void {
    if (!this.cargado) return;
    this.uT.value = t;
    this.uDia.value = dia;
    const x = cam.x - COLOSAL.x;
    const y = cam.y - COLOSAL.y;
    const z = cam.z - COLOSAL.z;
    const lejos = Math.hypot(x, z, Math.max(0, y - 140, -y - 45));
    const l = lejos < NIVELES_COLOSAL.madera[0] ? 0 : lejos < NIVELES_COLOSAL.madera[1] ? 1 : 2;
    this.niveles.forEach((g, i) => (g.visible = i === l));
    // Which leaves and flowers are near: looked up again when the camera has moved a few steps.
    if (Math.hypot(x - this.ultima.x, y - this.ultima.y, z - this.ultima.z) < 4) return;
    this.ultima.set(x, y, z);
    const r2 = NIVELES_COLOSAL.pieza ** 2;
    for (const p of this.puestas) {
      // (from afar the green tufts and the buds are under a pixel)
      const nada = lejos > NIVELES_COLOSAL.menudo && (p.pieza === "mata" || p.pieza === "capullo");
      const n = [0, 0];
      const a = p.niveles.map((ms) => ms[0]!.instanceMatrix);
      if (!nada)
        p.matrices.forEach((m, i) => {
          const q = p.en[i]!;
          const cual = (q.x - x) ** 2 + (q.y - y) ** 2 + (q.z - z) ** 2 < r2 * (p.pieza === "fruto" ? 9 : 1) ? 0 : 1;
          m.toArray(a[cual]!.array, 16 * n[cual]!++);
        });
      p.niveles.forEach((ms, k) => {
        a[k]!.needsUpdate = true;
        for (const m of ms) {
          m.count = n[k]!;
          m.visible = n[k]! > 0;
        }
      });
    }
  }
}
