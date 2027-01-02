import * as THREE from "three";
import { ALA_ABIERTA_RAD, indicesMembrana, indicesTubo, membranaEn, rigido, tuboEn, verticesMembrana, verticesTubo, type AlaVisible, type Ancla, type Escultura, type Lamina, type MaterialEscultura, type Membrana, type P3, type Tubo } from "@modules/fauna/domain/escultura";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { poseDeinoterio, posePangolin } from "@modules/fauna/data/morfologia/esculturas-sabana";
import type { GestoId } from "@modules/fauna/data/morfologia/tipos";
import type { FiguraMorfologica } from "./morfologia";

/**
 * B8: UNA FIGURA DE LA LIBRERÍA, ESCULPIDA (domain/escultura.ts; docs/design/emblemas-y-protectores.md §Esculpidos).
 * Su esqueleto de bloques sigue moviéndose con sus gestos, oculto; encima, sus superficies continuas:
 * - los tubos que cruzan varios huesos (el tronco, el cuello, las alas) se rehacen en cada fotograma por sus anclas, en
 *   el marco de la raíz de la figura (sus búferes se reutilizan: solo cambian posiciones y normales);
 * - los de un solo hueso (el cráneo, el pico, las aletas), las láminas (crestas y aletas) y los ojos se hacen una vez y
 *   cuelgan de su hueso;
 * - las membranas (el ala del pterosaurio), por sus dos bordes, cada fotograma.
 * Materiales: los de la escultura, con su textura de piel hecha en un lienzo (picnofibras, piel lisa, plumas, piel
 * suelta, queratina, membrana con sus actinofibrillas) que da color y relieve, el contrasombreado (lomo oscuro, vientre
 * claro) en los colores de los vértices, las barras de un ala o la banda de una cola, y el brillo de película fina del
 * cuello de la paloma (iridiscencia). Opcional: un brillo de contorno (el plancton que enciende el Ichthyotitan).
 */
export interface OpcionesEsculpido {
  /** Cast shadows (no for the giants: a 4 km caster washes the shadow map). */
  readonly sombras?: boolean;
  /** Fogged (default yes). */
  readonly niebla?: boolean;
  /** A rim glow along its silhouette (colour and strength): what lights it in the dark. */
  readonly contorno?: { readonly color: number; readonly fuerza: number };
}

interface TuboVivo {
  readonly t: Tubo;
  readonly geo: THREE.BufferGeometry;
  readonly mesh: THREE.Mesh;
}
interface MembranaViva {
  readonly m: Membrana;
  readonly geo: THREE.BufferGeometry;
  readonly mesh: THREE.Mesh;
}

const ESFERA = new THREE.SphereGeometry(1, 20, 14);
const TEXTURAS = new Map<string, THREE.CanvasTexture | null>();

/** A seeded random (so each skin looks the same every time). */
function azar(semilla: number): () => number {
  let s = semilla;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Its skin's pattern on a canvas (light: it multiplies the material's colour; and the same for its bump). */
function textura(tipo: NonNullable<MaterialEscultura["textura"]>, def: MaterialEscultura): THREE.CanvasTexture | null {
  const k = `${tipo}-${def.bandas?.en.join(",") ?? ""}-${def.punta?.desde ?? ""}-${def.color}`;
  if (TEXTURAS.has(k)) return TEXTURAS.get(k)!;
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  if (!g) return null;
  const r = azar(tipo.length * 7919 + 13);
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 256, 256);
  if (tipo === "picnofibras") {
    // A fine fuzz of short hair-like fibres, lying back along the body (v).
    for (let i = 0; i < 2600; i++) {
      const x = r() * 256;
      const y = r() * 256;
      const v = 150 + r() * 105;
      g.strokeStyle = `rgba(${v},${v},${v - 8},${0.35 + r() * 0.4})`;
      g.lineWidth = 0.6 + r() * 0.8;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 3, y + 4 + r() * 6);
      g.stroke();
    }
  } else if (tipo === "piel-lisa") {
    // Smooth skin: faint mottling and fine wrinkles across.
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(150,160,170,${0.12 + r() * 0.15})`;
      g.beginPath();
      g.ellipse(r() * 256, r() * 256, 8 + r() * 26, 4 + r() * 12, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 220; i++) {
      const y = r() * 256;
      g.strokeStyle = `rgba(120,130,140,${0.1 + r() * 0.12})`;
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(r() * 256, y);
      g.lineTo(r() * 256, y + (r() - 0.5) * 4);
      g.stroke();
    }
  } else if (tipo === "plumas") {
    // Rows of overlapping feather tips (scallops), each a little lighter at its edge.
    for (let y = -8; y < 264; y += 9)
      for (let x = (y / 9) % 2 ? 0 : 6; x < 268; x += 12) {
        const v = 200 + r() * 40;
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.beginPath();
        g.ellipse(x, y, 7, 6, 0, 0, Math.PI);
        g.fill();
        g.strokeStyle = "rgba(120,120,128,0.45)";
        g.lineWidth = 0.8;
        g.beginPath();
        g.ellipse(x, y, 7, 6, 0, 0, Math.PI);
        g.stroke();
      }
  } else if (tipo === "piel-suelta") {
    // Loose jelly skin: soft blotches, folds and tiny pale pores.
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(180,140,140,${0.15 + r() * 0.2})`;
      g.beginPath();
      g.ellipse(r() * 256, r() * 256, 6 + r() * 30, 4 + r() * 18, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(160,120,120,${0.08 + r() * 0.1})`;
      g.lineWidth = 1 + r() * 2;
      g.beginPath();
      const x = r() * 256;
      const y = r() * 256;
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 20 * (r() - 0.5), y + 20, x + 30 * (r() - 0.5), y + 40);
      g.stroke();
    }
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(255,245,240,${0.3 + r() * 0.4})`;
      g.fillRect(r() * 256, r() * 256, 1.5, 1.5);
    }
  } else if (tipo === "queratina") {
    // Horn: long faint streaks along the bill.
    for (let i = 0; i < 160; i++) {
      const x = r() * 256;
      const v = 190 + r() * 60;
      g.strokeStyle = `rgba(${v},${v - 10},${v - 30},0.5)`;
      g.lineWidth = 1 + r() * 2;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + (r() - 0.5) * 6, 256);
      g.stroke();
    }
  } else if (tipo === "membrana") {
    // The actinofibrils: fine stiffening fibres running along the span (u), close together.
    for (let i = 0; i < 90; i++) {
      const y = r() * 256;
      g.strokeStyle = `rgba(110,90,80,${0.25 + r() * 0.25})`;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(90, y + (r() - 0.5) * 10, 170, y + (r() - 0.5) * 10, 256, y + (r() - 0.5) * 8);
      g.stroke();
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(150,110,95,${0.1 + r() * 0.15})`;
      g.beginPath();
      g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 14, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  } else if (tipo === "piel-arrugada") {
    // A proboscidean's hide: deep creases round the body (across its length, v) crossed by a net of fine cracks.
    for (let i = 0; i < 70; i++) {
      const y0 = r() * 256;
      g.strokeStyle = `rgba(95,85,78,${0.1 + r() * 0.16})`;
      g.lineWidth = 0.6 + r() * 1.2;
      g.beginPath();
      g.moveTo(0, y0);
      let x = 0;
      let y = y0;
      while (x < 256) {
        x += 8 + r() * 14;
        y += (r() - 0.5) * 7;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    for (let i = 0; i < 900; i++) {
      const x = r() * 256;
      const y = r() * 256;
      g.strokeStyle = `rgba(120,110,100,${0.08 + r() * 0.14})`;
      g.lineWidth = 0.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 12, y + (r() - 0.5) * 12);
      g.stroke();
    }
    for (let i = 0; i < 50; i++) {
      g.fillStyle = `rgba(140,128,118,${0.1 + r() * 0.15})`;
      g.beginPath();
      g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 16, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  } else if (tipo === "escamas-hielo") {
    // The ice dragon's scales (Berón 2026-12-18, his photo): overlapping rounded scales in staggered rows, frost-white
    // at their edges and ice-blue in their hollows, with glints of frost.
    for (let row = 0, y = -8; y < 270; row++, y += 14) {
      for (let x = row % 2 ? -10 : 0; x < 270; x += 20) {
        const gr = g.createRadialGradient(x, y + 4, 1, x, y + 2, 12);
        gr.addColorStop(0, "rgba(110,165,210,0.45)");
        gr.addColorStop(1, "rgba(255,255,255,0.15)");
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y, 11, 0, Math.PI);
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.8)";
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(x, y, 11, 0.15, Math.PI - 0.15);
        g.stroke();
      }
    }
    for (let i = 0; i < 140; i++) {
      g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`;
      g.fillRect(r() * 256, r() * 256, 1.5, 1.5);
    }
  } else if (tipo === "escamas-patas") {
    // The scutes across a bird's shank.
    for (let y = 0; y < 256; y += 10) {
      g.strokeStyle = "rgba(120,60,60,0.55)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(256, y + 2);
      g.stroke();
    }
  }
  // Its dark wing bars or tail band (across its length, v) and its darker end.
  const col = new THREE.Color(def.color);
  if (def.punta) {
    const p = new THREE.Color(def.punta.color);
    const f = (a: number, b: number) => Math.round(255 * Math.min(1, b / Math.max(a, 0.01)));
    // The canvas' top row is the far end of its length (v = 1: the texture is flipped up).
    const y0 = Math.round((1 - def.punta.desde) * 256);
    const gr = g.createLinearGradient(0, y0 + 12, 0, y0 - 12);
    gr.addColorStop(0, "rgba(255,255,255,0)");
    gr.addColorStop(1, `rgba(${f(col.r, p.r)},${f(col.g, p.g)},${f(col.b, p.b)},1)`);
    g.globalCompositeOperation = "multiply";
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, y0 + 12);
    g.globalCompositeOperation = "source-over";
  }
  if (def.bandas) {
    const b = new THREE.Color(def.bandas.color);
    for (const v of def.bandas.en) {
      const y = (1 - v) * 256;
      const h = def.bandas.ancho * 256;
      g.fillStyle = `rgb(${Math.round(255 * Math.min(1, b.r / Math.max(col.r, 0.01)))},${Math.round(255 * Math.min(1, b.g / Math.max(col.g, 0.01)))},${Math.round(255 * Math.min(1, b.b / Math.max(col.b, 0.01)))})`;
      // A soft-edged bar, a little ragged (the feather tips).
      for (let x = 0; x < 256; x += 4) g.fillRect(x, y - h / 2 + (r() - 0.5) * 3, 4, h + (r() - 0.5) * 3);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  TEXTURAS.set(k, t);
  return t;
}

/** The rim glow: emission along its silhouette (what faces away from the eye). */
function conContorno(m: THREE.MeshStandardMaterial, color: THREE.Color): void {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uContorno = { value: color };
    sh.fragmentShader = sh.fragmentShader
      .replace("void main() {", "uniform vec3 uContorno;\nvoid main() {")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n\tfloat rim = 1.0 - abs(dot(normal, normalize(vViewPosition)));\n\ttotalEmissiveRadiance += uContorno * pow(rim, 3.0);");
  };
  m.customProgramCacheKey = () => "contorno";
}

export class CuerpoEsculpido {
  readonly root = new THREE.Group();
  private readonly tubos: TuboVivo[] = [];
  private readonly membranas: MembranaViva[] = [];
  private readonly mats = new Map<string, THREE.MeshStandardMaterial>();
  private readonly mallasPropias: THREE.Mesh[] = [];
  /** The rim glow's colour now (the scene flares it: the plankton when it beats). */
  readonly contornoColor = new THREE.Color();
  private readonly v = new THREE.Vector3();
  /** Its triangles (for the live checks). */
  triangulos = 0;

  constructor(
    private readonly fig: FiguraMorfologica,
    readonly esc: Escultura,
    private readonly o: OpcionesEsculpido = {},
  ) {
    this.root.name = `escultura-${esc.id}`;
    if (o.contorno) this.contornoColor.set(o.contorno.color).multiplyScalar(o.contorno.fuerza);
    fig.root.add(this.root);
    for (const b of fig.mallas) b.visible = false;
    const grupos = new Map<string, { hueso: string; material: string; geos: THREE.BufferGeometry[] }>();
    for (const p of esc.piezas) {
      if (p.tipo === "tubo") this.tubo(p);
      else if (p.tipo === "membrana") this.membrana(p);
      else if (p.tipo === "lamina" && p.grupo) {
        // Fused with the rest of its group on its bone (the scales): placed in the bone's frame once.
        const k = `${p.grupo}|${p.hueso}|${p.material}`;
        const g = grupos.get(k) ?? { hueso: p.hueso, material: p.material, geos: [] };
        grupos.set(k, g);
        const m = this.laminaMalla(p);
        m.updateMatrix();
        g.geos.push(m.geometry.applyMatrix4(m.matrix));
      } else if (p.tipo === "lamina") this.lamina(p);
      else {
        const s = new THREE.Mesh(ESFERA, this.material(p.material, false));
        s.position.set(...p.en);
        s.scale.set(...p.r);
        this.colgar(s, p.hueso);
        this.triangulos += 2 * 20 * 13;
      }
    }
    for (const [k, g] of grupos) {
      const geo = mergeGeometries(g.geos, false);
      for (const q of g.geos) q.dispose();
      if (!geo) continue;
      const mesh = new THREE.Mesh(geo, this.material(g.material, false));
      mesh.name = k;
      this.triangulos += geo.index ? geo.index.count / 3 : geo.getAttribute("position").count / 3;
      this.colgar(mesh, g.hueso);
    }
    this.update();
  }

  /** Its materials (for the scene to tint: the plankton's flare). */
  material(id: string, vertices: boolean): THREE.MeshStandardMaterial {
    const k = `${id}-${vertices ? 1 : 0}`;
    let m = this.mats.get(k);
    if (m) return m;
    const d = this.esc.materiales[id] ?? { color: 0xff00ff, rugosidad: 0.8 };
    const tex = d.textura ? textura(d.textura, d) : d.bandas || d.punta ? textura("plumas", d) : null;
    const base: THREE.MeshStandardMaterialParameters = {
      color: vertices && d.vientre !== undefined ? 0xffffff : d.color,
      roughness: d.rugosidad,
      metalness: 0,
      vertexColors: vertices && d.vientre !== undefined,
      side: d.dobleCara ? THREE.DoubleSide : THREE.FrontSide,
      fog: this.o.niebla ?? true,
      ...(tex ? { map: tex, bumpMap: tex, bumpScale: 1.2 } : {}),
      ...(d.opacidad !== undefined && d.opacidad < 1 ? { transparent: true, opacity: d.opacidad, depthWrite: d.opacidad > 0.85 } : {}),
      ...(d.brillo ? { emissive: d.color, emissiveIntensity: d.brillo } : {}),
    };
    m = d.iridiscencia ? new THREE.MeshPhysicalMaterial({ ...base, iridescence: d.iridiscencia, iridescenceIOR: 1.4, iridescenceThicknessRange: [300, 560] }) : new THREE.MeshStandardMaterial(base);
    if (this.o.contorno) conContorno(m, this.contornoColor);
    this.mats.set(k, m);
    return m;
  }

  /** Every material it draws with. */
  get materiales(): readonly THREE.MeshStandardMaterial[] {
    return [...this.mats.values()];
  }

  get mallas(): readonly THREE.Mesh[] {
    return this.mallasPropias;
  }

  private colgar(m: THREE.Mesh, hueso: string | null): void {
    m.castShadow = this.o.sombras ?? false;
    m.receiveShadow = false;
    m.frustumCulled = false;
    this.mallasPropias.push(m);
    const n = hueso ? this.fig.nodo(hueso) : undefined;
    (n ?? this.root).add(m);
  }

  private tubo(t: Tubo): void {
    const n = verticesTubo(t);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(2 * n), 2));
    geo.setIndex(indicesTubo(t));
    const d = this.esc.materiales[t.material];
    if (d?.vientre !== undefined) {
      // Countershading round each ring: its colour on top, its belly's underneath.
      const arriba = new THREE.Color(d.color);
      const abajo = new THREE.Color(d.vientre);
      const col = new Float32Array(3 * n);
      const c = new THREE.Color();
      for (let i = 0; i < t.anillos; i++)
        for (let j = 0; j <= t.radial; j++) {
          const s = Math.sin((2 * Math.PI * j) / t.radial);
          c.copy(abajo).lerp(arriba, THREE.MathUtils.smoothstep(s, -0.35, 0.4));
          col.set([c.r, c.g, c.b], 3 * (i * (t.radial + 1) + j));
        }
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    }
    const mesh = new THREE.Mesh(geo, this.material(t.material, true));
    mesh.name = t.id;
    this.triangulos += 2 * (t.anillos - 1) * t.radial;
    if (rigido(t)) {
      this.escribirTubo(t, geo, t.anclas.map((a) => a.en));
      this.colgar(mesh, t.anclas[0]!.hueso);
    } else {
      this.colgar(mesh, null);
      this.tubos.push({ t, geo, mesh });
    }
  }

  private escribirTubo(t: Tubo, geo: THREE.BufferGeometry, camino: readonly P3[]): void {
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const nor = geo.getAttribute("normal") as THREE.BufferAttribute;
    const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
    tuboEn(t, camino, pos.array as Float32Array, nor.array as Float32Array, uv.array as Float32Array);
    pos.needsUpdate = nor.needsUpdate = uv.needsUpdate = true;
    geo.computeBoundingSphere();
  }

  private membrana(m: Membrana): void {
    const n = verticesMembrana(m);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(2 * n), 2));
    geo.setIndex(indicesMembrana(m));
    const mesh = new THREE.Mesh(geo, this.material(m.material, false));
    mesh.name = m.id;
    this.triangulos += 2 * m.columnas * m.filas;
    this.colgar(mesh, null);
    this.membranas.push({ m, geo, mesh });
  }

  private lamina(l: Lamina): void {
    const mesh = this.laminaMalla(l);
    const geo = mesh.geometry;
    this.triangulos += geo.index ? geo.index.count / 3 : geo.getAttribute("position").count / 3;
    this.colgar(mesh, l.hueso);
  }

  /** A plate's mesh, placed in its bone's frame (not hung yet). */
  private laminaMalla(l: Lamina): THREE.Mesh {
    const sh = new THREE.Shape(l.contorno.map(([x, y]) => new THREE.Vector2(x, y)));
    const bisel = l.bisel ?? 2;
    const geo = bisel
      ? new THREE.ExtrudeGeometry(sh, { depth: l.grosor * 0.4, bevelEnabled: true, bevelThickness: l.grosor * 0.3, bevelSize: l.grosor * 0.35, bevelSegments: bisel, curveSegments: 2 })
      : new THREE.ExtrudeGeometry(sh, { depth: l.grosor, bevelEnabled: false, curveSegments: 2 });
    geo.translate(0, 0, bisel ? -l.grosor * 0.2 : -l.grosor / 2);
    // Its uv: along its outline's x (for a tail's band) and across.
    geo.computeBoundingBox();
    const bb = geo.boundingBox!;
    const p = geo.getAttribute("position");
    const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y || 1), (p.getX(i) - bb.min.x) / (bb.max.x - bb.min.x || 1));
    const X = new THREE.Vector3(...l.ejes[0]).normalize();
    const Y = new THREE.Vector3(...l.ejes[1]);
    const Z = new THREE.Vector3().crossVectors(X, Y).normalize();
    Y.crossVectors(Z, X).normalize();
    const mesh = new THREE.Mesh(geo, this.material(l.material, false));
    mesh.name = l.id;
    mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    mesh.position.set(...l.en);
    return mesh;
  }

  /** An anchor's point in the figure's root frame (L), from its bone's matrices up to the root. */
  private punto(a: Ancla): P3 {
    const n = this.fig.nodo(a.hueso);
    this.v.set(...a.en);
    let o: THREE.Object3D | null = n ?? null;
    while (o && o !== this.fig.root) {
      this.v.applyMatrix4(o.matrix);
      o = o.parent;
    }
    return [this.v.x, this.v.y, this.v.z];
  }

  /** After each gesture (FiguraMorfologica.aplicar): the tubes and membranes that span bones follow them. */
  /** The humeri's rest turn (taken at birth, before any gesture), to tell folded wings from spread ones. */
  private humeros?: { n: THREE.Object3D; y: number }[];
  private alasAbiertas(): boolean {
    this.humeros ??= ["humero-izq", "humero-der"].flatMap((id) => {
      const n = this.fig.nodo(id);
      return n ? [{ n, y: n.rotation.y }] : [];
    });
    return this.humeros.some((h) => Math.abs(h.n.rotation.y - h.y) > ALA_ABIERTA_RAD);
  }

  update(): void {
    if (!this.tubos.length && !this.membranas.length) return;
    this.fig.root.traverse((o) => {
      if (o !== this.fig.root) o.updateMatrix();
    });
    const abiertas = this.alasAbiertas();
    const ve = (ala: AlaVisible | undefined): boolean => !ala || (ala === "abierta") === abiertas;
    for (const { t, geo, mesh } of this.tubos) {
      mesh.visible = ve(t.ala);
      if (mesh.visible) this.escribirTubo(t, geo, t.anclas.map((a) => this.punto(a)));
    }
    for (const { m, geo, mesh } of this.membranas) {
      mesh.visible = ve(m.ala);
      if (!mesh.visible) continue;
      const pos = geo.getAttribute("position") as THREE.BufferAttribute;
      const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
      membranaEn(m, m.borde.map((a) => this.punto(a)), m.fuga.map((a) => this.punto(a)), pos.array as Float32Array, uv.array as Float32Array);
      pos.needsUpdate = uv.needsUpdate = true;
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
    }
  }
}

/**
 * A species' gesture in the catalogues. B8: the savanna's guardian and emblem walk their own way (esculturas-sabana.ts):
 * the giant's lateral walk, the pangolin on its hind legs (and standing up to sniff, calm).
 */
export function animarEspecie(fig: FiguraMorfologica, gesto: GestoId, t: number): void {
  if (fig.m.id === "deinoterio" && (gesto === "andar" || gesto === "comer")) fig.aplicar(poseDeinoterio(t * 0.6, t, {}, gesto === "comer" ? 1 : 0), t);
  else if (fig.m.id === "pangolin-terrestre" && (gesto === "andar" || gesto === "calma")) fig.aplicar(posePangolin(gesto === "andar" ? t * 1.4 : 0, t, gesto === "calma" ? 1 : 0), t);
  else fig.animar(gesto, t);
}
