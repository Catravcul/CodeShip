import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { vidriera } from "./vidriera";
import { enPlano, enTramo, type Hueco, type InteriorEdificio, type Punto, type SalaEnPlano, type Tramo } from "@modules/lengai/domain/interior-edificio";

/**
 * THE CORRIDORS between a building's rooms (Berón 2026-12-26: «caminos abiertos hacia las demás salas»): covered wooden
 * walkways, their boards, their parapets, a rib every couple of metres with its lantern and a roof of slats, shut at the
 * sides with tinted glass (Berón 2026-12-27: «cristales tinteados para no ver el exterior y los pasillos no deberían tener
 * huecos»; vidriera.ts); and a gallery, the same, wider. At each doorway, a frame, and a door that is only shut
 * while its room is not here yet. All of it from the plan (interior-edificio.ts): few meshes, one per material.
 */
const GROSOR = 0.14;
/** Past the width walked, where its walls stand, m. */
const HOLGURA = 0.24;
const PRETIL = 0.95;
const COSTILLA = 2.4;

interface Muestra extends Punto {
  /** Unit, along it; and the metres from its start. */
  readonly dx: number;
  readonly dy: number;
  readonly s: number;
}
function muestras(eje: readonly Punto[], cada: number): Muestra[] {
  const largos = eje.slice(1).map((b, i) => Math.hypot(b.x - eje[i]!.x, b.y - eje[i]!.y));
  const total = largos.reduce((a, b) => a + b, 0);
  const n = Math.max(1, Math.round(total / cada));
  const en = (s: number): Punto => {
    let i = 0;
    while (i < largos.length - 1 && s > largos[i]!) s -= largos[i++]!;
    const k = Math.min(1, s / (largos[i]! || 1));
    return { x: eje[i]!.x + (eje[i + 1]!.x - eje[i]!.x) * k, y: eje[i]!.y + (eje[i + 1]!.y - eje[i]!.y) * k };
  };
  return Array.from({ length: n + 1 }, (_, i): Muestra => {
    const s = (total * i) / n;
    const [a, b] = [en(Math.max(0, s - 0.15)), en(Math.min(total, s + 0.15))];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { ...en(s), dx: (b.x - a.x) / l, dy: (b.y - a.y) / l, s };
  });
}

/** Boxes and strips gathered by material, in the scene's axes. */
class Montaje {
  private readonly de = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(mat: THREE.Material, g: THREE.BufferGeometry): void {
    (this.de.get(mat) ?? this.de.set(mat, []).get(mat)!).push(g.index ? g.toNonIndexed() : g);
  }
  /** A box between two points of the plan (its length), `ancho` across and from z0 up to z1. */
  tabla(mat: THREE.Material, a: Punto, b: Punto, ancho: number, z0: number, z1: number): void {
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    if (l < 0.01) return;
    this.caja(mat, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, Math.atan2(b.y - a.y, b.x - a.x), l, ancho, z0, z1);
  }
  caja(mat: THREE.Material, c: Punto, giro: number, largo: number, ancho: number, z0: number, z1: number): void {
    const g = new THREE.BoxGeometry(largo, z1 - z0, ancho);
    // Boards run along their length: a picture's width every 1.6 m.
    const [uv, p, nn] = [g.getAttribute("uv"), g.getAttribute("position"), g.getAttribute("normal")];
    for (let i = 0; i < uv.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      if (Math.abs(nn.getY(i)) > 0.5) uv.setXY(i, z / 1.6, x / 1.6);
      else if (Math.abs(nn.getZ(i)) > 0.5) uv.setXY(i, z1 - z0 > largo ? x / 1.6 : y / 1.6, z1 - z0 > largo ? y / 1.6 : x / 1.6);
      else uv.setXY(i, z / 1.6, y / 1.6);
    }
    g.rotateY(giro).translate(c.x, (z0 + z1) / 2, -c.y);
    this.add(mat, g);
  }
  hecho(): THREE.Group {
    const r = new THREE.Group();
    for (const [mat, gs] of this.de) {
      const m = new THREE.Mesh(mergeGeometries(gs), mat);
      for (const g of gs) g.dispose();
      m.name = `pasillo-${mat.name}`;
      r.add(m);
    }
    return r;
  }
}

/** The wood of each building's walkways. */
const TONO: Readonly<Record<string, number>> = { "SAB-002": 0xfff4e4, "SAB-003": 0xffe6c0, "SAB-004": 0xe8b48c, "SAB-005": 0xffffff, "SAB-006": 0xffe0a4 };

export class PasillosInterior {
  readonly g = new THREE.Group();
  private readonly puertas = new Map<string, THREE.Object3D[]>();
  private readonly luz = new THREE.MeshStandardMaterial({ name: "farol", color: 0xffe2ae, emissive: 0xffb860, emissiveIntensity: 1.4 });
  private readonly cristal = vidriera();
  private readonly materiales: THREE.Material[] = [this.luz];
  private readonly texturas: THREE.Texture[] = [];

  constructor(e: InteriorEdificio) {
    const foto = (nombre: string): THREE.Texture => {
      const t = typeof document === "undefined" ? new THREE.Texture() : new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}modelos/${nombre}`);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = THREE.SRGBColorSpace;
      this.texturas.push(t);
      return t;
    };
    const veta = foto("pasillo-madera.webp");
    const madera = (name: string, k: number): THREE.MeshStandardMaterial => {
      const m = new THREE.MeshStandardMaterial({ name, map: veta, color: new THREE.Color(TONO[e.id] ?? 0xffffff).multiplyScalar(k), roughness: 0.75 });
      this.materiales.push(m);
      return m;
    };
    const [suelo, viga, techo] = [madera("tablas", 1), madera("vigas", 0.72), madera("techo", 0.86)];
    const hiedra = new THREE.MeshStandardMaterial({ name: "hiedra", map: foto("sab-002/hiedra.png"), color: 0x9fc46a, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
    this.materiales.push(hiedra);
    this.materiales.push(this.cristal);
    const M = new Montaje();
    e.tramos.forEach((t, i) => this.tramo(M, e, t, i, { suelo, viga, techo, hiedra }));
    for (const s of e.salas) for (const h of s.huecos) this.puerta(M, s, h, viga, suelo);
    for (const t of e.tramos)
      for (const fin of [0, 1] as const) {
        const p = fin ? t.eje.at(-1)! : t.eje[0]!;
        if (!t.extremos[fin] && !e.tramos.some((q) => q !== t && enTramo(q, p.x, p.y, -0.3))) this.testero(M, t, fin, viga);
      }
    this.rotulos(e);
    if (e.vestibulo) {
      // The street door, shut: the way out is the ring before it.
      const v = e.tramos[1]!;
      const b = v.eje.at(-1)!;
      M.tabla(viga, { x: b.x - v.medio - HOLGURA, y: b.y - 1.5 }, { x: b.x + v.medio + HOLGURA, y: b.y - 1.5 }, 0.12, 0, v.alto);
      for (const lado of [-1, 1]) {
        M.tabla(suelo, { x: b.x + lado * 0.03, y: b.y - 1.4 }, { x: b.x + lado * 1.25, y: b.y - 1.4 }, 0.1, 0.02, 2.5);
        M.caja(this.luz, { x: b.x + lado * 0.16, y: b.y - 1.32 }, 0, 0.06, 0.06, 1, 1.35);
        M.caja(this.luz, { x: b.x + lado * 1.42, y: b.y - 1.3 }, 0, 0.14, 0.14, 1.9, 2.2);
      }
    }
    this.g.add(M.hecho());
    this.g.name = "pasillos";
  }

  private tramo(M: Montaje, e: InteriorEdificio, t: Tramo, n: number, m: Readonly<Record<"suelo" | "viga" | "techo" | "hiedra", THREE.Material>>): void {
    const ancho = t.medio + HOLGURA;
    const otros = e.tramos.filter((q) => q !== t);
    const ms = muestras(t.eje, 0.4);
    const total = ms.at(-1)!.s;
    // In a room, its own floor and walls: the corridor begins in the thickness of the wall.
    const [desde, hasta] = [t.extremos[0]?.hueco.muro ?? 0, total - (t.extremos[1]?.hueco.muro ?? 0)];
    // Within the wall it is a passage with whole sides.
    const cerrado = (s: number): boolean => (!!t.extremos[0] && s < t.extremos[0].hueco.fuera + 0.2) || (!!t.extremos[1] && s > total - t.extremos[1].hueco.fuera - 0.2);
    const lado = (p: Muestra, k: number): Punto => ({ x: p.x - p.dy * k, y: p.y + p.dx * k });
    /** Where another stretch passes, no wall of this one; the later of two gives way to the earlier's floor. */
    const libre = (p: Punto): boolean => !otros.some((q) => enTramo(q, p.x, p.y, HOLGURA - 0.02));
    const alto = n * 0.002;
    let sig = desde + 0.1;
    for (let i = 1; i < ms.length; i++) {
      const [a, b] = [ms[i - 1]!, ms[i]!];
      if (b.s <= desde - 0.25 || a.s >= hasta + 0.25) continue;
      const dentroDeOtro = otros.some((q) => q.medio > t.medio && enTramo(q, a.x, a.y) && enTramo(q, b.x, b.y));
      if (!dentroDeOtro) {
        // The boards: slabs a little longer than their step, so that none gaps on the outer side of a bend.
        const l = Math.hypot(b.x - a.x, b.y - a.y);
        const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const giro = Math.atan2(b.y - a.y, b.x - a.x);
        M.caja(m.suelo, c, giro, l + 0.1, ancho * 2, -0.22, 0.012 + alto + (i % 2) * 0.001);
        // The roof: three planes of slats, over it.
        const cumbre = t.alto + 0.35 + (i % 2) * 0.004;
        const alero = t.alto - 0.35;
        for (const [k0, k1, z0, z1] of [[-ancho - 0.25, -ancho * 0.45, alero, cumbre], [ancho * 0.45, ancho + 0.25, cumbre, alero], [-ancho * 0.45, ancho * 0.45, cumbre, cumbre]] as const) {
          const w = Math.hypot(k1 - k0, z1 - z0);
          const g = new THREE.BoxGeometry(l + 0.1, 0.07, w);
          const uv = g.getAttribute("uv");
          for (let u = 0; u < uv.count; u++) uv.setXY(u, uv.getX(u) * 0.25, uv.getY(u) * (w / 1.6));
          g.rotateX(Math.atan2(z1 - z0, k1 - k0));
          g.translate(0, (z0 + z1) / 2, -(k0 + k1) / 2);
          g.rotateY(giro).translate(c.x, 0, -c.y);
          M.add(m.techo, g);
        }
      }
      for (const k of [-1, 1]) {
        const [p, q] = [lado(a, k * ancho), lado(b, k * ancho)];
        if (!libre(p) || !libre(q)) {
          // Over the mouth of a lower corridor, down to its roof.
          const boca = Math.min(...otros.filter((o) => enTramo(o, p.x, p.y, HOLGURA) || enTramo(o, q.x, q.y, HOLGURA)).map((o) => o.alto));
          if (boca < t.alto - 0.1) M.tabla(m.viga, p, q, GROSOR, boca - 0.42, t.alto - 0.34);
          // A post where the wall breaks off, over the seam between the two.
          if (libre(p) !== libre(q)) M.caja(m.viga, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, Math.atan2(q.y - p.y, q.x - p.x), 0.5, 0.36, 0, t.alto - 0.34);
          continue;
        }
        if (cerrado((a.s + b.s) / 2)) M.tabla(m.suelo, p, q, GROSOR, 0, t.alto - 0.3);
        else {
          M.tabla(m.suelo, p, q, GROSOR * 0.7, 0, PRETIL - 0.06);
          M.tabla(m.viga, p, q, GROSOR * 1.5, PRETIL - 0.06, PRETIL + 0.02);
          M.tabla(this.cristal, p, q, GROSOR * 0.4, PRETIL, t.alto - 0.5);
          M.tabla(m.viga, p, q, GROSOR * 1.3, t.alto - 0.52, t.alto - 0.34);
        }
      }
      if (b.s < sig || b.s > hasta - 0.1) continue;
      sig = b.s + COSTILLA;
      // A rib: a post at each side and its braces under the roof, a lantern on one, leaves on the other.
      const giro = Math.atan2(b.dy, b.dx);
      for (const k of [-1, 1]) {
        const p = lado(b, k * ancho);
        if (!libre(p)) continue;
        M.caja(m.viga, p, giro, 0.2, 0.2, 0, t.alto - 0.3);
        const br = new THREE.BoxGeometry(0.12, 0.12, 0.95).rotateX(k * 0.8).translate(0, t.alto - 0.55, -k * (ancho - 0.34));
        M.add(m.viga, br.rotateY(giro).translate(b.x, 0, -b.y));
        const alero = lado(b, k * (ancho - 0.2));
        const par = (Math.round(b.s / COSTILLA) + (k > 0 ? 1 : 0)) % 2 === 0;
        if (par) M.caja(this.luz, alero, giro, 0.16, 0.16, 1.85, 2.13);
        else if (!cerrado(b.s))
          for (let q = 0; q < 3; q++) {
            const w = 0.9 + 0.2 * q;
            const pl = new THREE.PlaneGeometry(w, w).rotateY(giro + (q - 1) * 0.5).translate(lado(b, k * (ancho + 0.02)).x + b.dx * (q - 1) * 0.35, t.alto - 0.65 - 0.12 * q, -(lado(b, k * (ancho + 0.02)).y + b.dy * (q - 1) * 0.35));
            M.add(m.hiedra, pl);
          }
      }
    }
  }

  /** The blind end of a stretch, shut from side to side and up to its roof. */
  private testero(M: Montaje, t: Tramo, fin: 0 | 1, viga: THREE.Material): void {
    const ms = muestras(t.eje, 0.4);
    const p = ms.at(-fin)!;
    const k = t.medio + HOLGURA;
    const [a, b] = [{ x: p.x - p.dy * k, y: p.y + p.dx * k }, { x: p.x + p.dy * k, y: p.y - p.dx * k }];
    M.tabla(viga, a, b, GROSOR, 0, PRETIL);
    M.tabla(this.cristal, a, b, GROSOR * 0.5, PRETIL, t.alto - 0.4);
    M.tabla(viga, a, b, GROSOR, t.alto - 0.4, t.alto + 0.4);
  }

  /** A doorway: its frame, in the wall's thickness, and its two leaves, shut only while the room is not here. */
  private puerta(M: Montaje, s: SalaEnPlano, h: Hueco, viga: THREE.Material, hoja: THREE.Material): void {
    const giro = Math.atan2(h.dir.y, h.dir.x) + s.giro;
    const en = (d: number, k: number): Punto => enPlano(s, { x: h.desde.x + h.dir.x * d - h.dir.y * k, y: h.desde.y + h.dir.y * d + h.dir.x * k });
    const p0 = h.muro - 0.28;
    for (const k of [-1, 1]) M.caja(viga, en(p0, k * 1.4), giro, 0.5, 0.26, 0, 2.62);
    M.caja(viga, en(p0, 0), giro, 0.52, 3.1, 2.38, Math.min(2.74, s.sala.alto));
    for (const k of [-1, 1]) {
      const c = en(p0, k * 1.08);
      M.add(viga, new THREE.BoxGeometry(0.4, 0.14, 0.75).rotateX(k * 0.75).rotateY(giro).translate(c.x, 2.27, -c.y));
    }
    const H = new Montaje();
    for (const k of [-1, 1]) {
      H.caja(hoja, en(h.muro + 0.1, k * 0.65), giro, 0.09, 1.26, 0.02, 2.46);
      H.caja(this.luz, en(h.muro + 0.17, k * 0.14), giro, 0.05, 0.05, 1, 1.3);
    }
    const g = H.hecho();
    this.g.add(g);
    (this.puertas.get(s.sala.id) ?? this.puertas.set(s.sala.id, []).get(s.sala.id)!).push(g);
  }

  /** Over each doorway, where it leads: on the corridor's side the room's name; on the room's, what is at the other end. */
  private rotulos(e: InteriorEdificio): void {
    const placas: { readonly texto: string; readonly s: SalaEnPlano; readonly h: Hueco; readonly dentro: boolean }[] = [];
    for (const t of e.tramos)
      t.extremos.forEach((x, i) => {
        if (!x) return;
        const otra = t.extremos[1 - i];
        const s = e.sala(x.sala)!;
        placas.push({ texto: s.sala.nombre, s, h: x.hueco, dentro: false }, { texto: otra ? e.sala(otra.sala)!.sala.nombre : "La galería y la salida", s, h: x.hueco, dentro: true });
      });
    if (typeof document === "undefined") return;
    const [W, H, COLS] = [512, 64, 2];
    const filas = Math.ceil(placas.length / COLS);
    const c = Object.assign(document.createElement("canvas"), { width: W * COLS, height: H * filas });
    const q = c.getContext("2d")!;
    q.textAlign = "center";
    q.textBaseline = "middle";
    const gs = placas.map(({ texto, s, h, dentro }, i) => {
      const [x, y] = [(i % COLS) * W, Math.floor(i / COLS) * H];
      q.fillStyle = "#4a2c14";
      q.fillRect(x, y, W, H);
      q.strokeStyle = "#e2b866";
      q.lineWidth = 4;
      q.strokeRect(x + 5, y + 5, W - 10, H - 10);
      q.fillStyle = "#ffe9bd";
      q.font = "600 34px Georgia, serif";
      q.fillText(texto, x + W / 2, y + H / 2 + 2, W - 40);
      const g = new THREE.PlaneGeometry(2.4, 0.3);
      const uv = g.getAttribute("uv");
      for (let k = 0; k < uv.count; k++) uv.setXY(k, (x + uv.getX(k) * W) / c.width, 1 - (y + (1 - uv.getY(k)) * H) / c.height);
      // Its face looks at whoever comes: out along the way for the corridor's, back into the room for the other.
      const giro = Math.atan2(h.dir.y, h.dir.x) + s.giro + (dentro ? Math.PI : 0);
      const d = h.muro - 0.28 + (dentro ? -0.29 : 0.29);
      const p = enPlano(s, { x: h.desde.x + h.dir.x * d, y: h.desde.y + h.dir.y * d });
      return g.rotateY(giro + Math.PI / 2).translate(p.x, Math.min(2.56, s.sala.alto - 0.17), -p.y);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ name: "rotulo", map: tex });
    this.texturas.push(tex);
    this.materiales.push(mat);
    this.g.add(new THREE.Mesh(mergeGeometries(gs), mat));
    for (const g of gs) g.dispose();
  }

  /** Opens or shuts the doors of a room. */
  abrir(sala: string, abierta: boolean): void {
    for (const p of this.puertas.get(sala) ?? []) p.visible = !abierta;
  }

  frame(dia: number): void {
    this.luz.emissiveIntensity = 1.7 - 0.7 * dia;
    this.cristal.color.setScalar(0.35 + 0.65 * dia);
  }

  quitar(): void {
    this.g.removeFromParent();
    this.g.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    for (const m of this.materiales) m.dispose();
    for (const t of this.texturas) t.dispose();
  }
}
