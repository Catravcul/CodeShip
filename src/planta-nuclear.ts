import { settings } from "./ui/settings-store";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { CompuertaEscenaHost, EscenaCompuerta } from "./compuerta-host";
import type { CompuertaS2 } from "@modules/aerial-sanctuary/data/compuertas";
import { COLUMNA_LADO, EQUIPOS_PN, FOUCAULT_PN, FUENTES_PN, LLEGADA_PN, PENDULO_PN, PISCINA_PN, PLANTA_NUCLEAR, POZO_EVINCI, PUERTAS_PN, RETOS_PN, SALAS_PN, VIGA_TRANSFERENCIA, columnasPN, equipoPN, type EquipoPN, type SalaPN } from "@modules/aerial-sanctuary/data/planta-nuclear";
import { BARRAS_TRIGA, cherenkovBrillo, energiaS2, enLaPlanta, estadoTriga, posicionesArranque, reactividad, type Barras } from "@modules/aerial-sanctuary/domain/planta-nuclear";
import { BALANCE_S2 } from "@modules/aerial-sanctuary/data/fondo-marino";
import { TRAINERS } from "@modules/aerial-sanctuary/data/trainers";
import { namedLook } from "@modules/sanctuary-one/data/looks";
import { NUCLEAR } from "@modules/sanctuary-one/domain/ropa";
import { REALITY_NAME } from "@core/reality";
import { CubeFigure, personFigure } from "./adapters/three/interior/figure";
import { textSign } from "./adapters/three/interior/sign";
import { MAT_PN, caja, cil, modelosPN, type PartesPN } from "./adapters/three/planta-nuclear-modelos";
import { sheetLens } from "./adapters/three/interior/reto-focus";
import { RootMenu } from "./ui/root-menu";

/**
 * THE NUCLEAR PLANT OF SANCTUARY 2 (D125, T97; data/planta-nuclear.ts; docs/design/planta-nuclear.md): the scene behind
 * the ship's second gate, loaded apart (src/compuerta-host.ts). She comes out of the gate's water lock, drained, into
 * the access hall with its radiological control, and walks the caverns dug in the rock: the Central (control room, the
 * eVinci's shaft, power conversion, substation, diesels, dry storage, filtered ventilation, emergency centre) and the
 * Planta Atómica (the TRIGA in its pool with its Cherenkov glow, the cyclotron and its FDG hot cell, the Foucault
 * pendulum). The machines' challenges go on the ship's sheet (host.reto) and are acted out here. Irosene and Lizmibet
 * work there in their hours (domain/planta-nuclear.ts enLaPlanta).
 *
 * Performance: the rock (walls, vaults, columns) is one merged mesh; bolts, lamps, fuel and fins are instanced; the
 * control room's inside is a LOD; only two point lights (the TRIGA's glow and the lock's).
 */
const VEL = 4.2;
const R_CUERPO = 0.35;
const ATRAS = 4.6;
const ARRIBA = 2.3;
/** T119 (D157): her eyes in first person (the ship's view, first by default), m over the floor. */
const OJOS = 1.55;
const CERCA_M = 1.7;

const fmt = (n: number, d = 0): string => n.toLocaleString("es-ES", { maximumFractionDigits: d, minimumFractionDigits: d });
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  /** H5: its top, m (a machine she can fly over); none = up to the rock (walls, columns). */
  h?: number;
}
const dentro = (r: Rect, x: number, z: number, m = 0) => x >= r.x0 + m && x <= r.x1 - m && z >= r.z0 + m && z <= r.z1 - m;
const huella = (e: { x: number; z: number; w: number; d: number }): Rect => ({ x0: e.x - e.w / 2, x1: e.x + e.w / 2, z0: e.z - e.d / 2, z1: e.z + e.d / 2 });
/** The distance from (x, z) to a rectangle (0 inside). */
const aRect = (r: Rect, x: number, z: number) => Math.hypot(Math.max(0, r.x0 - x, x - r.x1), Math.max(0, r.z0 - z, z - r.z1));

export function crearEscena(host: CompuertaEscenaHost, c: CompuertaS2): EscenaCompuerta {
  return new PlantaNuclear(host, c);
}

/** A cavern's vault: across its short side, rising `boveda` over its walls. */
function boveda(s: SalaPN): { R: number; ejeY: number; a: number; largo: number; ejeX: boolean } {
  const ejeX = s.x1 - s.x0 >= s.z1 - s.z0;
  const c = ejeX ? s.z1 - s.z0 : s.x1 - s.x0;
  const b = s.boveda;
  const R = (c * c) / 4 / (2 * b) + b / 2;
  return { R, ejeY: s.alto + b - R, a: Math.asin(c / 2 / R), largo: ejeX ? s.x1 - s.x0 : s.z1 - s.z0, ejeX };
}
/** The roof's height over (x, z) of a cavern. */
/** D4: the lowest a sign of a machine hangs (m): 1,8 m over her eyes. */
const ROTULO_MIN_Y = 3.4;

function techo(s: SalaPN, x: number, z: number): number {
  if (!s.boveda) return s.alto;
  const v = boveda(s);
  const t = v.ejeX ? z - (s.z0 + s.z1) / 2 : x - (s.x0 + s.x1) / 2;
  return v.ejeY + Math.sqrt(Math.max(0, v.R * v.R - t * t));
}

/** Shotcrete: a little bump and a mottled grey (deterministic), so the rock reads as dug and lined. */
function gunitar(g: THREE.BufferGeometry, normal: (i: number) => THREE.Vector3): void {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = Math.sin(x * 1.3 + y * 0.7) * Math.cos(z * 1.1 - y * 0.5) + 0.5 * Math.sin(x * 3.1 + z * 2.7 + y * 1.9);
    const k = normal(i).multiplyScalar(n * 0.06);
    pos.setXYZ(i, x + k.x, y + k.y, z + k.z);
    const s = 0.56 + 0.08 * n + 0.04 * Math.sin(y * 0.9);
    col.set([s * 1.02, s, s * 0.94], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
}

class PlantaNuclear implements EscenaCompuerta {
  readonly scene = new THREE.Scene();
  private readonly suelos: Rect[] = [];
  /** H5: flying: A up (1), X down (−1); her height over the floor, m. */
  private sube = 0;
  private vuelo = 0;
  private readonly solidos: Rect[] = [];
  private readonly partes: PartesPN;
  private readonly yo = personFigure("Doménica");
  private readonly personal = new Map<string, { root: THREE.Group; fig: CubeFigure }>();
  private readonly ui = document.createElement("div");
  private readonly hud = document.createElement("div");
  private readonly toast = document.createElement("div");
  private readonly hoja = document.createElement("div");
  private x: number = LLEGADA_PN.x;
  private z: number = LLEGADA_PN.z;
  /** Where her body faces: (sin, cos) of it on the plan; the camera's yaw looks along (−sin, −cos). */
  private rumbo: number = LLEGADA_PN.yaw + Math.PI;
  private yaw: number = LLEGADA_PN.yaw;
  private pitch = -0.12;
  private fase = 0;
  private t = 0;
  private toastS = 0;
  private cercaKey = "";
  private ruta: { x: number; z: number }[] = [];
  /** The challenge on the sheet now, its machine and where the camera frames it. */
  private reto?: { id: string; e: EquipoPN; mira: THREE.Vector3; desde: THREE.Vector3 };
  // The TRIGA: its rods now and where they go, and its power (a share of 1 MW).
  private barras = [0, 0, 0, 0];
  private barrasA = [0, 0, 0, 0];
  private potencia = 0;
  private potenciaA = 0;
  private pantallaS = 0;
  private ventDp = 0.85;
  private ventPuerta = 0;
  private ventPuertaA = 0;
  private filtroK = 0;
  private filtroA = 0;
  readonly debug: { readonly planta: PlantaNuclear };

  constructor(private readonly host: CompuertaEscenaHost, private readonly c: CompuertaS2) {
    const s = this.scene;
    s.background = new THREE.Color(0x15171a);
    s.fog = new THREE.Fog(0x15171a, 60, 150);
    s.add(new THREE.HemisphereLight(0xf2f4f6, 0x9a948c, 1.5));
    const sol = new THREE.DirectionalLight(0xffffff, 0.55);
    sol.position.set(30, 60, 20);
    s.add(sol);
    s.add(this.roca(), this.esclusa(), this.suelo(), this.barrera(), this.grua(), this.rotulos());
    const m = modelosPN();
    this.partes = m.partes;
    s.add(m.root);
    for (const e of EQUIPOS_PN) if (!e.pasa && e.id !== "piscina-triga") this.solidos.push({ ...huella(e), h: e.h });
    // The pool is solid but for its bridge, which one walks onto (its deck 1 m up: domain of `alturaSuelo`).
    const pis = huella(equipoPN("piscina-triga")!);
    const pu = huella(equipoPN("puente-triga")!);
    this.solidos.push({ ...pis, x1: pu.x0, h: 1.2 }, { ...pis, x0: pu.x1, h: 1.2 });
    this.paredesSalaControl();
    for (const id of ["irosene", "lizmibet"]) this.ponerPersona(id);
    this.yo.root.scale.setScalar(1.6 / 1.6);
    s.add(this.yo.root);
    this.montarUi();
    // T119 (D157) + T117 (D154): the pad from the host: the ship's spells, Misiones and Mapa (inside, to these rooms:
    // `ir`), Vista, Ajustes, the zoom and the gears. Its own guide and plan, on the HUD (and on «+»/«−» with no ship).
    host.mando(this, {
      medio: "suelo",
      // H5 (Berón 2026-12-15: «no he podido subir ni bajar volando dentro de la planta»): A sube y X baja, con el
      // control de la gravedad de la nave, hasta 2 m bajo la bóveda (nuestro).
      moves: [
        { letter: "A", label: "Subir", hold: true, key: "Space", run: (on: boolean) => void (this.sube = on ? 1 : this.sube === 1 ? 0 : this.sube) },
        { letter: "X", label: "Bajar", hold: true, key: "KeyC", run: (on: boolean) => void (this.sube = on ? -1 : this.sube === -1 ? 0 : this.sube) },
      ],
      plus: { label: "Guía", open: () => this.verGuia() },
      areas: () => this.verMapa(),
      paused: () => !!this.reto,
    });
    host.walker.camera = host.camera;
    this.partes.pendulo?.poner(0, 0, 0);
    this.say(`${c.cruzar}. La esclusa se ha vaciado: estás en seco. Coge tu dosímetro en la taquilla.`, 7);
    // T108 (D138): from the ship's Mapa, on to the room she chose (its first piece of equipment).
    const ir = host.destino ? EQUIPOS_PN.find((e) => e.sala === host.destino) : undefined;
    // (Revisión O11: by teleport if it was so when she chose it, as from the world map's «Entrar».)
    if (ir) this.irA(ir, host.salto);
    this.debug = { planta: this };
  }

  // ── The rock: walls, vaults, columns (one merged mesh), bolts and lamps (instanced) ──
  private roca(): THREE.Group {
    const g = new THREE.Group();
    g.name = "pn-roca";
    const geos: THREE.BufferGeometry[] = [];
    const pernos: THREE.Matrix4[] = [];
    const lamparas: THREE.Matrix4[] = [];
    const salas = SALAS_PN.filter((q) => q.id !== "esclusa");
    for (const s of salas) this.suelos.push({ x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1 });
    const T = new THREE.Matrix4();
    const Q = new THREE.Quaternion();
    // A wall run: from (ax, az) to (bx, bz), from y0 to y1, facing `n` (into the room); its bolts every 2 m.
    const muro = (ax: number, az: number, bx: number, bz: number, y0: number, y1: number, nx: number, nz: number, solido: boolean) => {
      const L = Math.hypot(bx - ax, bz - az);
      const h = y1 - y0;
      if (L < 0.01 || h < 0.01) return;
      const geo = new THREE.PlaneGeometry(L, h, Math.max(1, Math.ceil(L)), Math.max(1, Math.ceil(h)));
      geo.rotateY(Math.atan2(nx, nz));
      geo.translate((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2);
      const nn = new THREE.Vector3(nx, 0, nz);
      gunitar(geo, () => nn.clone());
      geos.push(geo);
      Q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nn);
      for (let u = 1; u < L; u += 2)
        for (let v = y0 + 1.5; v < y1 - 0.3; v += 2) pernos.push(T.clone().compose(new THREE.Vector3(ax + ((bx - ax) * u) / L + nx * 0.08, v, az + ((bz - az) * u) / L + nz * 0.08), Q.clone(), new THREE.Vector3(1, 1, 1)));
      if (solido) {
        const t = 0.3;
        this.solidos.push({ x0: Math.min(ax, bx) - (nz ? 0 : t), x1: Math.max(ax, bx) + (nz ? 0 : t), z0: Math.min(az, bz) - (nx ? 0 : t), z1: Math.max(az, bz) + (nx ? 0 : t) });
      }
    };
    salas.forEach((s, si) => {
      const lados: { muro: "n" | "s" | "e" | "o"; a: [number, number]; b: [number, number]; n: [number, number] }[] = [
        { muro: "n", a: [s.x0, s.z1], b: [s.x1, s.z1], n: [0, -1] },
        { muro: "s", a: [s.x0, s.z0], b: [s.x1, s.z0], n: [0, 1] },
        { muro: "e", a: [s.x1, s.z0], b: [s.x1, s.z1], n: [-1, 0] },
        { muro: "o", a: [s.x0, s.z0], b: [s.x0, s.z1], n: [1, 0] },
      ];
      for (const l of lados) {
        const L = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]);
        type Tramo = { t0: number; t1: number; tipo: "muro" | "puerta" | "nada"; alto: number };
        const tramos: Tramo[] = [];
        for (let t = 0; t < L - 1e-6; t += 0.5) {
          const u = Math.min(L, t + 0.5);
          const mx = l.a[0] + ((l.b[0] - l.a[0]) * (t + u)) / 2 / L;
          const mz = l.a[1] + ((l.b[1] - l.a[1]) * (t + u)) / 2 / L;
          const ox = mx - l.n[0] * 0.1;
          const oz = mz - l.n[1] * 0.1;
          const vecina = SALAS_PN.find((q) => q !== s && dentro(q, ox, oz));
          const vi = vecina ? salas.indexOf(vecina) : -1;
          const along = l.muro === "n" || l.muro === "s" ? mx : mz;
          const puerta = PUERTAS_PN.find((p) => {
            const ds = SALAS_PN.find((q) => q.id === p.sala)!;
            const linea = p.muro === "n" ? ds.z1 : p.muro === "s" ? ds.z0 : p.muro === "e" ? ds.x1 : ds.x0;
            const coord = p.muro === "n" || p.muro === "s" ? mz : mx;
            const a2 = p.muro === "n" || p.muro === "s" ? mx : mz;
            return Math.abs(coord - linea) < 0.01 && a2 >= p.desde - 1e-6 && a2 <= p.hasta + 1e-6;
          });
          void along;
          const alto = Math.max(s.alto, vecina && vecina.id !== "esclusa" ? vecina.alto : 0);
          const tipo: Tramo["tipo"] = vi >= 0 && vi < si ? "nada" : puerta ? "puerta" : "muro";
          const prev = tramos.at(-1);
          if (prev && prev.tipo === tipo && prev.alto === alto) prev.t1 = u;
          else tramos.push({ t0: t, t1: u, tipo, alto });
        }
        for (const q of tramos) {
          if (q.tipo === "nada") continue;
          const p = (t: number): [number, number] => [l.a[0] + ((l.b[0] - l.a[0]) * t) / L, l.a[1] + ((l.b[1] - l.a[1]) * t) / L];
          const [ax, az] = p(q.t0);
          const [bx, bz] = p(q.t1);
          if (q.tipo === "muro") muro(ax, az, bx, bz, 0, q.alto, l.n[0], l.n[1], true);
          else muro(ax, az, bx, bz, 6, q.alto, l.n[0], l.n[1], false);
        }
      }
      // The vault, and the segments that close it at its two ends.
      if (s.boveda) {
        const v = boveda(s);
        const geo = new THREE.CylinderGeometry(v.R, v.R, v.largo, 40, Math.ceil(v.largo / 2), true, v.ejeX ? Math.PI / 2 - v.a : Math.PI - v.a, 2 * v.a);
        if (v.ejeX) geo.rotateZ(Math.PI / 2);
        else geo.rotateX(Math.PI / 2);
        const cx = (s.x0 + s.x1) / 2;
        const cz = (s.z0 + s.z1) / 2;
        geo.translate(cx, v.ejeY, cz);
        // Its inside faces the room: flip.
        geo.index && geo.setIndex(Array.from(geo.index.array).reverse());
        const c3 = new THREE.Vector3(cx, v.ejeY, cz);
        const pa = geo.attributes.position as THREE.BufferAttribute;
        gunitar(geo, (i) => {
          const p = new THREE.Vector3().fromBufferAttribute(pa, i).sub(c3);
          if (v.ejeX) p.x = 0;
          else p.z = 0;
          return p.normalize().negate();
        });
        geos.push(geo);
        const span = v.ejeX ? s.z1 - s.z0 : s.x1 - s.x0;
        const sh = new THREE.Shape();
        sh.moveTo(-span / 2, 0);
        sh.absarc(0, s.boveda - v.R, v.R, Math.PI / 2 - v.a, Math.PI / 2 + v.a, false);
        sh.lineTo(-span / 2, 0);
        for (const k of [0, 1]) {
          const sg = new THREE.ShapeGeometry(sh, 16);
          if (v.ejeX) sg.rotateY(k ? -Math.PI / 2 : Math.PI / 2);
          else if (k) sg.rotateY(Math.PI);
          if (v.ejeX) sg.translate(k ? s.x1 : s.x0, s.alto, cz);
          else sg.translate(cx, s.alto, k ? s.z1 : s.z0);
          const nn = v.ejeX ? new THREE.Vector3(k ? -1 : 1, 0, 0) : new THREE.Vector3(0, 0, k ? -1 : 1);
          gunitar(sg, () => nn.clone());
          geos.push(sg.toNonIndexed());
        }
        // Its lamps (LED high bays) on a grid under the vault.
        const nx = Math.max(1, Math.round((s.x1 - s.x0) / 9));
        const nz = Math.max(1, Math.round((s.z1 - s.z0) / 9));
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < nz; j++) {
            const x = s.x0 + ((i + 0.5) * (s.x1 - s.x0)) / nx;
            const z = s.z0 + ((j + 0.5) * (s.z1 - s.z0)) / nz;
            lamparas.push(new THREE.Matrix4().compose(new THREE.Vector3(x, techo(s, x, z) - 0.6, z), new THREE.Quaternion(), new THREE.Vector3(1.4, 0.12, 0.5)));
          }
      }
    });
    // The rock columns (CS §25) and the transfer beam over the TRIGA's pool.
    for (const q of columnasPN()) {
      const s = SALAS_PN.find((x) => x.id === q.sala)!;
      const h = techo(s, q.x, q.z) + 0.3;
      const b = new THREE.BoxGeometry(COLUMNA_LADO, h, COLUMNA_LADO, 4, Math.ceil(h), 4);
      b.translate(q.x, h / 2, q.z);
      const cen = new THREE.Vector3(q.x, 0, q.z);
      const pb = b.attributes.position as THREE.BufferAttribute;
      gunitar(b, (i) => new THREE.Vector3(pb.getX(i) - cen.x, 0, pb.getZ(i) - cen.z).normalize());
      geos.push(b.toNonIndexed());
      this.solidos.push({ x0: q.x - COLUMNA_LADO / 2, x1: q.x + COLUMNA_LADO / 2, z0: q.z - COLUMNA_LADO / 2, z1: q.z + COLUMNA_LADO / 2 });
    }
    const at = SALAS_PN.find((x) => x.id === "atomica")!;
    caja(g, VIGA_TRANSFERENCIA.ala, 1.6, at.z1 - at.z0, MAT_PN.hormigon, VIGA_TRANSFERENCIA.x, at.alto - 1.2, (at.z0 + at.z1) / 2);
    const merged = mergeGeometries(geos.map((q) => (q.index ? q.toNonIndexed() : q)));
    merged.computeVertexNormals();
    const m = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide, flatShading: true }));
    m.name = "pn-gunita";
    g.add(m);
    const pern = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.15, 0.04), MAT_PN.acero, pernos.length);
    pernos.forEach((q, i) => pern.setMatrixAt(i, q));
    pern.name = "pn-bulones";
    g.add(pern);
    const lam = new THREE.InstancedMesh(BOXG, MAT_PN.luz, lamparas.length);
    lamparas.forEach((q, i) => lam.setMatrixAt(i, q));
    g.add(lam);
    // The pendulum's shaft up the rock: its mouth in the vault, dark.
    const cs = SALAS_PN.find((x) => x.id === "ciclotron")!;
    const boca = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), new THREE.MeshBasicMaterial({ color: 0x050505 }));
    boca.rotation.x = Math.PI / 2;
    boca.position.set(PENDULO_PN.x, techo(cs, PENDULO_PN.x, PENDULO_PN.z) - 0.15, PENDULO_PN.z);
    g.add(boca);
    return g;
  }

  /** The floors: each space's, with the holes of the pool, the eVinci's shaft and (none) the pendulum; and the markings. */
  private suelo(): THREE.Group {
    const g = new THREE.Group();
    const color: Record<string, number> = { acceso: 0xbab6ad, galeria: 0x85817a, central: 0x93a096, servicios: 0x93a096, atomica: 0x9aa4ac, ciclotron: 0x9aa4ac };
    for (const s of SALAS_PN) {
      if (s.id === "esclusa") continue;
      const sh = new THREE.Shape();
      sh.moveTo(s.x0, -s.z0);
      sh.lineTo(s.x1, -s.z0);
      sh.lineTo(s.x1, -s.z1);
      sh.lineTo(s.x0, -s.z1);
      sh.lineTo(s.x0, -s.z0);
      if (s.id === "atomica") {
        const P = PLANTA_NUCLEAR.piscina;
        const h = new THREE.Path();
        h.moveTo(PISCINA_PN.x - P.largo / 2, -(PISCINA_PN.z - P.ancho / 2));
        h.lineTo(PISCINA_PN.x - P.largo / 2, -(PISCINA_PN.z + P.ancho / 2));
        h.lineTo(PISCINA_PN.x + P.largo / 2, -(PISCINA_PN.z + P.ancho / 2));
        h.lineTo(PISCINA_PN.x + P.largo / 2, -(PISCINA_PN.z - P.ancho / 2));
        sh.holes.push(h);
      }
      if (s.id === "central") {
        const h = new THREE.Path();
        h.absarc(POZO_EVINCI.x, -POZO_EVINCI.z, POZO_EVINCI.r, 0, Math.PI * 2, true);
        sh.holes.push(h);
      }
      const geo = new THREE.ShapeGeometry(sh, 32);
      geo.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: color[s.id] ?? 0x999999, roughness: 0.55, metalness: 0.05 }));
      m.name = `pn-suelo-${s.id}`;
      g.add(m);
    }
    // Walkway lines along the gallery and the controlled area's border (magenta and yellow, ISO 361) in the access.
    for (const z of [-3.3, 3.3]) caja(g, 99, 0.01, 0.12, MAT_PN.amarillo, 74, 0.005, z);
    caja(g, 0.25, 0.012, 20, MAT_PN.magenta, 13.4, 0.005, 0);
    caja(g, 0.12, 0.012, 20, MAT_PN.amarillo, 13.1, 0.005, 0);
    return g;
  }

  /** The gate's lock: a steel drum along x, its grating, the ship's gate closed behind her and the plant's open. */
  private esclusa(): THREE.Group {
    const g = new THREE.Group();
    g.name = "pn-esclusa";
    const s = SALAS_PN.find((q) => q.id === "esclusa")!;
    const R = 4;
    const Y = 3.2;
    const L = s.x1 - s.x0;
    const geo = new THREE.CylinderGeometry(R, R, L, 40, 4, true);
    geo.rotateZ(Math.PI / 2);
    const tambor = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x6e767d, metalness: 0.5, roughness: 0.5, side: THREE.BackSide }));
    tambor.position.set((s.x0 + s.x1) / 2, Y, 0);
    g.add(tambor);
    // Its ribs and lamps.
    for (let x = s.x0 + 1; x < s.x1; x += 2.5) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(R - 0.1, 0.12, 6, 40), MAT_PN.aceroOscuro);
      rib.rotation.y = Math.PI / 2;
      rib.position.set(x, Y, 0);
      g.add(rib);
      caja(g, 0.8, 0.12, 0.3, MAT_PN.luz, x + 1.2, Y + R - 0.35, 0);
    }
    caja(g, L, 0.1, 4.6, MAT_PN.aceroOscuro, (s.x0 + s.x1) / 2, -0.1, 0);
    // What the water left: puddles on the grating.
    for (const [x, z, r] of [[-9, 0.6, 0.7], [-5, -1.1, 0.5], [-2.5, 0.9, 0.4]] as const) {
      const p = new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshStandardMaterial({ color: 0x3b6f86, transparent: true, opacity: 0.5, roughness: 0.05 }));
      p.rotation.x = -Math.PI / 2;
      p.position.set(x, 0.01, z);
      g.add(p);
    }
    // The ship's gate (closed, its yellow ring and wheel) and the plant's (open: its two leaves slid into the rock).
    const puerta = new THREE.Mesh(new THREE.CircleGeometry(R - 0.05, 40), MAT_PN.acero);
    puerta.rotation.y = Math.PI / 2;
    puerta.position.set(s.x0 + 0.05, Y, 0);
    g.add(puerta);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(R - 0.5, 0.18, 8, 40), MAT_PN.amarillo);
    aro.rotation.y = Math.PI / 2;
    aro.position.set(s.x0 + 0.12, Y, 0);
    g.add(aro);
    const volante = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 6, 24), MAT_PN.rojo);
    volante.rotation.y = Math.PI / 2;
    volante.position.set(s.x0 + 0.35, Y, 0);
    g.add(volante);
    // (The plant's gate, open: its leaves are slid into the rock, out of sight.)
    // The collar where the drum meets the access hall's wall.
    const col = new THREE.Shape();
    col.moveTo(-5, -Y);
    col.lineTo(5, -Y);
    col.lineTo(5, 8 - Y);
    col.lineTo(-5, 8 - Y);
    col.lineTo(-5, -Y);
    const hole = new THREE.Path();
    hole.absarc(0, 0, R, 0, Math.PI * 2, true);
    col.holes.push(hole);
    const cm = new THREE.Mesh(new THREE.ShapeGeometry(col, 32), new THREE.MeshStandardMaterial({ color: 0x9e998f, roughness: 0.95, side: THREE.DoubleSide }));
    cm.rotation.y = Math.PI / 2;
    cm.position.set(s.x1 + 0.02, Y, 0);
    g.add(cm);
    const luz = new THREE.PointLight(0xfff1d0, 8, 18, 1.5);
    luz.position.set(-6, Y + 1.5, 0);
    g.add(luz);
    this.suelos.push({ x0: s.x0 + 0.5, x1: s.x1 + 0.4, z0: -2.1, z1: 2.1 });
    return g;
  }

  /** The controlled area's border in the access: rails, the turnstile gap and the two portals' sides. */
  private barrera(): THREE.Group {
    const g = new THREE.Group();
    const x = 15;
    for (const [z0, z1] of [[-10, -2.85], [2.85, 10]] as const) {
      caja(g, 0.08, 0.06, z1 - z0, MAT_PN.magenta, x, 1.0, (z0 + z1) / 2);
      for (let z = z0; z <= z1 + 0.01; z += 1.2) cil(g, 0.035, 1.05, MAT_PN.aceroOscuro, x, 0, z, 8);
      this.solidos.push({ x0: x - 0.15, x1: x + 0.15, z0, z1 });
    }
    for (const zc of [-2.2, 2.2]) for (const k of [-1, 1]) this.solidos.push({ x0: x - 0.55, x1: x + 0.55, z0: zc + k * 0.65 - 0.12, z1: zc + k * 0.65 + 0.12 });
    // The turnstile in the middle (in): its post and three arms.
    cil(g, 0.12, 1.0, MAT_PN.inox, x, 0, -1.2, 8);
    cil(g, 0.12, 1.0, MAT_PN.inox, x, 0, 1.2, 8);
    caja(g, 0.05, 0.05, 1.0, MAT_PN.inox, x, 0.9, 0);
    const sign = textSign("Zona controlada · ☢ · salida por los portales");
    sign.position.set(x, 3.2, 0);
    sign.scale.multiplyScalar(2.2);
    g.add(sign);
    return g;
  }

  /** The Central's bridge crane (to lift the eVinci's pieces up its shaft): two runway beams, its girder and hook. */
  private grua(): THREE.Group {
    const g = new THREE.Group();
    const s = SALAS_PN.find((q) => q.id === "central")!;
    for (const z of [s.z0 + 0.8, s.z1 - 0.8]) caja(g, s.x1 - s.x0 - 1, 0.6, 0.4, MAT_PN.amarillo, (s.x0 + s.x1) / 2, 10, z);
    caja(g, 0.8, 1.0, s.z1 - s.z0 - 1.6, MAT_PN.amarillo, POZO_EVINCI.x, 9.8, (s.z0 + s.z1) / 2);
    caja(g, 1.6, 0.9, 1.4, MAT_PN.naranja, POZO_EVINCI.x, 8.9, POZO_EVINCI.z);
    cil(g, 0.03, 4.5, MAT_PN.aceroOscuro, POZO_EVINCI.x, 4.4, POZO_EVINCI.z, 8);
    caja(g, 0.5, 0.6, 0.4, MAT_PN.amarillo, POZO_EVINCI.x, 3.8, POZO_EVINCI.z);
    return g;
  }

  /** The spaces' names over their doors and the machines' over them. */
  private rotulos(): THREE.Group {
    const g = new THREE.Group();
    for (const p of PUERTAS_PN) {
      const s = SALAS_PN.find((q) => q.id === p.sala)!;
      if (s.id === "esclusa") continue;
      const sign = textSign(s.nombre);
      sign.scale.multiplyScalar(2.6);
      const c = (p.desde + p.hasta) / 2;
      const off = p.muro === "n" ? 0.6 : -0.6;
      if (p.muro === "n" || p.muro === "s") sign.position.set(c, 6.8, p.muro === "n" ? s.z1 + off : s.z0 + (p.muro === "s" ? -off : off));
      else sign.position.set(p.muro === "e" ? s.x1 - 0.6 : s.x0 + 0.6, 6.8, c);
      g.add(sign);
    }
    for (const e of EQUIPOS_PN) {
      if (e.id === "portal-2" || e.id === "puente-triga") continue;
      const sign = textSign(e.nombre);
      sign.scale.multiplyScalar(1.0);
      // D4 (pendientes.md): over her head (her eyes at ~1,6 m), never in front of them in first person.
      sign.position.set(e.x, Math.max(Math.min(e.h, 4) + 0.9, ROTULO_MIN_Y), e.z);
      g.add(sign);
    }
    return g;
  }

  /** The control room's glass walls are solid, but for its door (2 m, south). */
  private paredesSalaControl(): void {
    const e = equipoPN("sala-control")!;
    const r = huella(e);
    const t = 0.12;
    this.solidos.push({ x0: r.x0, x1: r.x1, z0: r.z1 - t, z1: r.z1 + t }, { x0: r.x0 - t, x1: r.x0 + t, z0: r.z0, z1: r.z1 }, { x0: r.x1 - t, x1: r.x1 + t, z0: r.z0, z1: r.z1 }, { x0: r.x0, x1: e.x - 1, z0: r.z0 - t, z1: r.z0 + t }, { x0: e.x + 1, x1: r.x1, z0: r.z0 - t, z1: r.z0 + t });
    // Its inner furniture (three desks and the supervisor's).
    for (let i = 0; i < 3; i++) this.solidos.push(huella({ x: e.x - 4 + i * 4, z: e.z + 1.2, w: 2.4, d: 1 }));
    this.solidos.push(huella({ x: e.x, z: e.z - 2.5, w: 2, d: 1 }), { x0: r.x0, x1: r.x1, z0: r.z1 - 0.7, z1: r.z1 });
  }

  /** Where one stands to use a piece: on its side towards its cavern's middle, a metre out. */
  frente(e: EquipoPN): { x: number; z: number } {
    const s = SALAS_PN.find((q) => q.id === e.sala)!;
    if (e.id === "sala-control") return { x: e.x, z: e.z + 1.6 };
    if (e.id === "piscina-triga" || e.id === "puente-triga") return { x: PISCINA_PN.x, z: PISCINA_PN.z + PLANTA_NUCLEAR.piscina.ancho / 2 + 1.2 };
    if (e.id.startsWith("portal")) return { x: e.x + 1.4, z: e.z };
    const r = huella(e);
    const cx = s.id === "acceso" ? 8 : (s.x0 + s.x1) / 2;
    const cz = s.id === "acceso" ? 0 : (s.z0 + s.z1) / 2;
    const px = Math.max(r.x0, Math.min(r.x1, cx));
    const pz = Math.max(r.z0, Math.min(r.z1, cz));
    let dx = cx - px;
    let dz = cz - pz;
    if (Math.abs(dx) > Math.abs(dz)) dz = 0;
    else dx = 0;
    const l = Math.hypot(dx, dz) || 1;
    return { x: px + (dx / l) * 1.0, z: pz + (dz / l) * 1.0 };
  }

  private ponerPersona(id: string): void {
    const t = TRAINERS.find((q) => q.id === id)!;
    const fig = new CubeFigure(t.skin, t.clothes, t.hair, t.longHair);
    const own = namedLook(t.name);
    if (own) fig.dress(own);
    // at work in the plant, its suit (PER-001.10): the modelled one on a realistic model, its colours on the older figure
    fig.modelar(t.name);
    fig.wear(NUCLEAR);
    fig.root.scale.setScalar((t.heightM / 1.6) * 0.92);
    const root = new THREE.Group();
    root.add(fig.root);
    const sign = textSign(t.name);
    sign.scale.multiplyScalar(0.8);
    sign.position.y = t.heightM + 0.45;
    root.add(sign);
    root.visible = false;
    this.scene.add(root);
    this.personal.set(id, { root, fig });
  }

  // ── The interface ──
  private montarUi(): void {
    const u = this.ui;
    u.className = "planta-nuclear-ui";
    u.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:5;font:13px system-ui,sans-serif;color:#eef3f6";
    this.hud.style.cssText = "position:absolute;left:10px;top:calc(env(safe-area-inset-top) + 8px);text-shadow:0 1px 2px #000;line-height:1.35;max-width:62%";
    this.toast.style.cssText = "position:absolute;left:50%;top:20%;transform:translateX(-50%);max-width:82%;text-align:center;background:rgba(8,14,18,.78);padding:8px 12px;border-radius:10px;opacity:0;transition:opacity .4s";
    this.hoja.style.cssText = "position:absolute;left:8px;right:8px;top:10%;bottom:30%;overflow:auto;background:rgba(10,14,18,.94);border:1px solid #3a4a54;border-radius:12px;padding:12px;pointer-events:auto;display:none;font-size:12.5px";
    // A5 (Berón 2026-12-14: «botón de guía y mapa ajenos a los controles»): no buttons of its own; its guide is on top of
    // the ship's Mapa («−») and its plan only on «+»/«−» when there is no ship (the tests' double).
    u.append(this.hud, this.toast, this.hoja);
    this.host.root.appendChild(u);
    this.hoja.addEventListener("click", (ev) => {
      const b = (ev.target as HTMLElement).closest<HTMLElement>("[data-ir],[data-cerrar]");
      if (!b) return;
      if (b.dataset.cerrar !== undefined) return void (this.hoja.style.display = "none");
      const e = equipoPN(b.dataset.ir!);
      if (e) {
        this.hoja.style.display = "none";
        this.irA(e);
      }
    });
  }

  /** T117 (D154) for the plant too: the ship's Mapa, inside, takes her to a room (its first piece of equipment). */
  ir(sitio: string): boolean {
    const e = EQUIPOS_PN.find((q) => q.sala === sitio);
    if (!e) return false;
    this.irA(e);
    return true;
  }

  private say(t: string, s = 4): void {
    this.toast.textContent = t;
    this.toast.style.opacity = "1";
    this.toastS = s;
  }

  private abrir(html: string): void {
    const g = this.hoja;
    g.innerHTML = `<button data-cerrar style="float:right;min-width:44px;min-height:44px;background:#26323a;color:#eef;border:0;border-radius:10px">✕</button>${html}`;
    g.style.display = "block";
  }

  /** A5/A6: the plant's guide, on top of the ship's Mapa. */
  guia(): { titulo: string; html: string } {
    const E = energiaS2(BALANCE_S2, PLANTA_NUCLEAR.microrreactorMWe.value * 1000);
    const salas = SALAS_PN.filter((s) => s.id !== "esclusa")
      .map((s) => `<li><b>${esc(s.nombre)}</b> (${s.x1 - s.x0} × ${s.z1 - s.z0} m; ${REALITY_NAME[s.reality]}): ${esc(s.que)}<ul>${EQUIPOS_PN.filter((e) => e.sala === s.id && e.id !== "portal-2").map((e) => `<li>${esc(e.nombre)} <small>(${REALITY_NAME[e.reality]})</small>: ${esc(e.que)}</li>`).join("")}</ul></li>`)
      .join("");
    const ahora = enLaPlanta(this.host.hora());
    const quien = ahora.length ? ahora.map((p) => `${TRAINERS.find((t) => t.id === p.quien)!.name}: ${p.tarea}`).join("; ") : "nadie ahora (trabajan de 9 a 11, de 12 a 14 y de 15 a 16)";
    return { titulo: "la planta nuclear del santuario 2", html: `<p>Cold Sanctuary §25, tras ${PLANTA_NUCLEAR.rocaM.value} m de roca o más.</p>
<p><b>Energía del 2.</b> El microrreactor eVinci da ${fmt(E.daKw)} kWe (en desarrollo). La nave usa ${fmt(E.usaKw)} kW de media: ${E.cargas.map((c) => `${esc(c.nombre)} ${fmt(c.kw)}`).join(", ")}: el ${fmt(E.parte * 100)} %. Sobran ${fmt(E.sobraKw)} kW. El TRIGA (1 MW térmico) no da corriente: es de investigación, isótopos y clases; su calor va al mar.</p>
<p><b>Personal.</b> ${esc(quien)}. Irosene lleva la Planta Atómica (5 h) y Lizmibet la Central (4 h), como en Cold Sanctuary.</p>
<p><b>El péndulo.</b> ${fmt(PLANTA_NUCLEAR.pendulo.largoM)} m: va y viene cada ${fmt(FOUCAULT_PN.periodoS, 1)} s; su plano gira ${fmt(FOUCAULT_PN.gradosPorHora, 1)}°/h al revés que el reloj (vuelta entera en ${fmt(FOUCAULT_PN.horasVuelta, 1)} h).</p>
<ul>${salas}</ul>
<p><small>${Object.values(FUENTES_PN).map(esc).join("<br>")}</small></p>` };
  }

  private verGuia(): void {
    if (this.hoja.style.display === "block") return void (this.hoja.style.display = "none");
    const g = this.guia();
    this.abrir(`<b>${esc(g.titulo)}</b>${g.html}`);
  }

  /** The Mapa: the plan of the caverns, where she is and who works, and «Ir» to each machine. */
  private verMapa(): void {
    if (this.hoja.style.display === "block") return void (this.hoja.style.display = "none");
    const k = 2.6;
    const X = (x: number) => (x + 14) * k;
    const Z = (z: number) => (36 - z) * k;
    const rects = SALAS_PN.map((s) => `<rect x="${X(s.x0)}" y="${Z(s.z1)}" width="${(s.x1 - s.x0) * k}" height="${(s.z1 - s.z0) * k}" fill="#2a343b" stroke="#7d8d96"/><text x="${X(s.x0) + 3}" y="${Z(s.z1) + 11}" fill="#cfe" font-size="9">${esc(s.nombre)}</text>`).join("");
    const eq = EQUIPOS_PN.map((e) => `<rect x="${X(e.x - e.w / 2)}" y="${Z(e.z + e.d / 2)}" width="${e.w * k}" height="${e.d * k}" fill="${e.reto ? "#e8902a" : "#6c7c86"}"/>`).join("");
    const gente = enLaPlanta(this.host.hora())
      .map((p) => {
        const f = this.frente(equipoPN(p.equipo)!);
        return `<circle cx="${X(f.x)}" cy="${Z(f.z)}" r="3.5" fill="#7ad"/>`;
      })
      .join("");
    const lista = EQUIPOS_PN.filter((e) => e.id !== "portal-2" && e.id !== "puente-triga")
      .map((e) => `<li style="margin:4px 0"><button data-ir="${e.id}" style="min-height:44px;min-width:44px;background:#2b3a44;color:#eef;border:0;border-radius:8px;padding:0 10px">Ir</button> ${esc(e.nombre)}${e.reto ? ` <b style="color:#e8902a">· ${esc(RETOS_PN[e.reto]!.palabra ?? "")}</b>` : ""}</li>`)
      .join("");
    this.abrir(`<b>Mapa de la planta nuclear</b><br><svg viewBox="0 0 ${(124 + 16) * k} ${72 * k}" style="width:100%;max-height:45vh">${rects}${eq}${gente}<circle cx="${X(this.x)}" cy="${Z(this.z)}" r="4.5" fill="#ff4"/></svg>
<small>Amarillo: tú · azul: el personal · naranja: máquinas con reto</small><ul style="list-style:none;padding:0">${lista}</ul>`);
  }

  /** Walks her to the piece `e` by the gallery and the doors (stops if she moves). */
  irA(e: EquipoPN, salto: boolean = settings.value.taskTravel === "teletransporte"): void {
    // A4 (Berón 2026-12-14: «se teletransportaban en la entrada»): by teleport, straight in front of it, facing it.
    if (salto) {
      const f = this.frente(e);
      this.x = f.x;
      this.z = f.z;
      this.rumbo = Math.atan2(e.x - f.x, e.z - f.z);
      this.ruta = [];
      this.say(`En: ${e.nombre}`, 2);
      return;
    }
    const nodo = (id: string): { x: number; z: number }[] => {
      if (id === "esclusa") return [{ x: -2, z: 0 }];
      if (id === "acceso") return [{ x: 8, z: 0 }];
      const p = PUERTAS_PN.find((q) => q.sala === id);
      if (!p || id === "galeria") return [];
      const s = SALAS_PN.find((q) => q.id === id)!;
      const c = (p.desde + p.hasta) / 2;
      const cz = (s.z0 + s.z1) / 2;
      return [{ x: c, z: 0 }, { x: c, z: p.muro === "n" ? s.z1 - 3 : s.z0 + 3 }, { x: c, z: cz + (cz > 0 ? -5 : 5) }];
    };
    const aqui = SALAS_PN.find((s) => s.id !== "esclusa" && dentro(s, this.x, this.z))?.id ?? "esclusa";
    const f = this.frente(e);
    const ruta: { x: number; z: number }[] = [];
    if (aqui !== e.sala) {
      ruta.push(...nodo(aqui).reverse());
      if (aqui === "esclusa" || aqui === "acceso" || e.sala === "esclusa" || e.sala === "acceso") ruta.push({ x: 8, z: 0 }, { x: 22, z: 0 });
      ruta.push(...nodo(e.sala));
    } else if (e.sala !== "acceso" && e.sala !== "galeria") ruta.push(nodo(e.sala).at(-1)!);
    const s = SALAS_PN.find((q) => q.id === e.sala)!;
    const lane = ruta.at(-1)?.z ?? this.z;
    if (s.id !== "acceso") ruta.push({ x: f.x, z: lane });
    ruta.push(f);
    this.ruta = ruta;
    this.say(`Hacia: ${e.nombre}`, 2);
  }

  // ── The challenges ──
  private empezarReto(e: EquipoPN): void {
    const q = RETOS_PN[e.reto!]!;
    const f = this.frente(e);
    this.x = f.x;
    this.z = f.z;
    this.rumbo = Math.atan2(e.x - f.x, e.z - f.z);
    const mira = new THREE.Vector3(e.x, Math.min(e.h, 2) * 0.6, e.z);
    const atras = new THREE.Vector3(f.x - e.x, 0, f.z - e.z).normalize();
    const desde = new THREE.Vector3(f.x, 0, f.z).addScaledVector(atras, 2.4).add(new THREE.Vector3(atras.z * 1.1, 1.9, -atras.x * 1.1));
    this.reto = { id: q.id, e, mira, desde };
    this.ruta = [];
    RootMenu.interact(undefined);
    this.cercaKey = "";
    if (q.id === "pn-arranque") {
      this.barrasA = [0, 0, 0, 0];
      this.potenciaA = 0;
    }
    if (q.id === "pn-filtro") this.ventDp = 0.85;
    // The scene drawn above the sheet (reto-focus.ts), as at every challenge.
    sheetLens(this.host.camera, true);
    this.host.reto(q, (i) => this.paso(q.id, i), (ok, texto) => this.fin(q.id, ok, texto));
  }

  /** A step answered right: its animation. */
  paso(id: string, i: number): void {
    this.yo.pose(i % 2 ? "reach" : "write");
    const P = this.partes;
    if (id === "pn-arranque") {
      const pos = posicionesArranque();
      if (i >= 5 && i <= 8) this.barrasA = BARRAS_TRIGA.map((b) => pos[i - 4]![b.id]);
      if (i === 9) this.potenciaA = 1;
      // From the rods on, the camera over the pool, looking down at the core.
      if (i >= 4 && this.reto) {
        this.reto.mira.set(PISCINA_PN.x, -PLANTA_NUCLEAR.piscina.hondo + 0.6, PISCINA_PN.z);
        // From beside the bridge, so the line of sight down to the core passes clear of its deck.
        this.reto.desde.set(PISCINA_PN.x + 3.4, 3.0, PISCINA_PN.z + 1.2);
      }
    } else if (id === "pn-portal" && P.portal) {
      if (i === 0) P.portal.luz("fondo");
      if (i === 1) P.portal.fuente.visible = true;
      if (i === 2) P.portal.luz("alarma");
      if (i === 3) {
        P.portal.fuente.visible = false;
        P.portal.luz("fondo");
      }
      if (i === 4 || i === 5) {
        const e = equipoPN("portal-1")!;
        this.x = e.x;
        this.z = e.z;
        this.rumbo = i === 4 ? -Math.PI / 2 : Math.PI / 2;
        this.yo.pose("shoulders");
      }
      if (i === 6) P.portal.luz("ok");
    } else if (id === "pn-filtro" && P.ventilacion) {
      const V = P.ventilacion;
      if (i === 1) V.tren(false);
      if (i === 3) this.ventPuertaA = 1;
      if (i === 4) {
        this.filtroA = 1;
        V.bolsa.visible = true;
      }
      if (i === 5) {
        this.filtroA = 0;
        V.bolsa.visible = false;
        this.ventPuertaA = 0;
        this.ventDp = 0.2;
      }
      if (i === 6) V.niebla.visible = true;
      if (i === 7) {
        V.niebla.visible = false;
        V.tren(true);
      }
    } else if (id === "pn-fdg" && P.ciclotron) {
      const C = P.ciclotron;
      // The beam at the cyclotron, then the synthesis at the hot cell: the camera goes with it.
      if (this.reto && i === 1) {
        this.reto.mira.set(84, 1.2, -26);
        this.reto.desde.set(88.5, 3.0, -20.5);
      }
      if (this.reto && i === 4) {
        this.reto.mira.set(88.5, 1.2, -30.5);
        this.reto.desde.set(91.5, 2.6, -25.5);
      }
      if (i === 2) C.haz(true);
      if (i === 4) {
        C.haz(false);
        C.linea(1);
      }
      if (i === 5) {
        C.linea(0);
        C.celda(true);
      }
      if (i === 6) {
        C.celda(false);
        C.vial.visible = true;
      }
    }
  }

  fin(id: string, ok: boolean, texto: string): void {
    this.reto = undefined;
    sheetLens(this.host.camera, false);
    this.yo.pose("stand");
    if (id === "pn-arranque" && !ok) {
      // Not finished: SCRAM, all rods in.
      this.barrasA = [0, 0, 0, 0];
      this.potenciaA = 0;
    }
    if (id === "pn-portal") this.partes.portal?.luz("apagado");
    this.say(texto, 5);
  }

  // ── Each frame ──
  frame(dt: number): void {
    this.t += dt;
    const w = this.host.walker;
    const look = w.look(dt);
    const mv = w.move();
    const cam = this.host.camera;
    if (!this.reto) {
      this.yaw += look.yaw;
      this.pitch = Math.max(-0.9, Math.min(0.6, this.pitch + look.pitch));
      let vx = 0;
      let vz = 0;
      // Forward is where the camera looks.
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      if (Math.abs(mv.forward) + Math.abs(mv.right) > 0.05) {
        this.ruta = [];
        const v = VEL * this.host.ritmo("suelo");
        vx = (fx * mv.forward - fz * mv.right) * v;
        vz = (fz * mv.forward + fx * mv.right) * v;
      } else if (this.ruta.length) {
        const p = this.ruta[0]!;
        const dx = p.x - this.x;
        const dz = p.z - this.z;
        const l = Math.hypot(dx, dz);
        if (l < 0.3) this.ruta.shift();
        else {
          vx = (dx / l) * VEL;
          vz = (dz / l) * VEL;
          // Turn the camera behind her as she goes.
          const d = Math.atan2(Math.sin(Math.atan2(-vx, -vz) - this.yaw), Math.cos(Math.atan2(-vx, -vz) - this.yaw));
          this.yaw += d * Math.min(1, dt * 3);
        }
      }
      const auto = this.ruta.length > 0;
      if (vx || vz) {
        this.mover(vx * dt, vz * dt, auto);
        this.rumbo = Math.atan2(vx, vz);
        this.fase += (Math.hypot(vx, vz) * dt) / 0.35;
        this.yo.walk(this.fase, 1);
      } else this.yo.walk(this.fase, 0);
      // H5: up and down, between the floor and 2 m under the vault (5 m/s, more in the gears above).
      if (this.sube) this.vuelo = Math.max(this.encima(), Math.min(this.techoEn(this.x, this.z) - 2 - OJOS - this.alturaSuelo(this.x, this.z), this.vuelo + this.sube * 5 * this.host.ritmo("suelo") * dt));
      const cp = Math.cos(this.pitch);
      const sy = this.alturaSuelo(this.x, this.z) + this.vuelo;
      // T119 (D157): the ship's view: first person (her eyes; her body hidden) or third (behind her).
      const tercera = this.host.terceraPersona();
      this.yo.root.visible = tercera;
      if (tercera) {
        const lb = w.libre(dt, this.pitch, -0.9, 0.6, auto);
        const gy = this.yaw + lb.yaw;
        const gp = this.pitch + lb.pitch;
        const gx = -Math.sin(gy) * Math.cos(gp);
        const gz = -Math.cos(gy) * Math.cos(gp);
        cam.position.set(this.x - gx * ATRAS, sy + ARRIBA + 1.0 - Math.sin(gp) * ATRAS, this.z - gz * ATRAS);
        this.camaraDentro(cam.position);
        cam.lookAt(this.x + gx * 6, sy + 1.2 + Math.sin(gp) * 6, this.z + gz * 6);
      } else {
        cam.position.set(this.x, sy + OJOS, this.z);
        cam.lookAt(this.x + fx * 6 * cp, sy + OJOS + Math.sin(this.pitch) * 6, this.z + fz * 6 * cp);
      }
    } else {
      this.yo.root.visible = true;
      cam.position.lerp(this.reto.desde, Math.min(1, dt * 3));
      cam.lookAt(this.reto.mira);
    }
    this.yo.root.position.set(this.x, this.alturaSuelo(this.x, this.z) + this.vuelo, this.z);
    this.yo.root.rotation.y = this.rumbo;
    this.yo.update(dt, 6);
    this.animar(dt);
    this.gente(dt);
    this.cerca();
    this.pintarHud();
    if (this.toastS > 0) {
      this.toastS -= dt;
      if (this.toastS <= 0) this.toast.style.opacity = "0";
    }
  }

  /** H5: the top of the machine she flies over (she lands on it, never goes into it); 0 over the floor. */
  private encima(): number {
    let h = 0;
    for (const r of this.solidos) if (r.h !== undefined && this.vuelo >= r.h && dentro(r, this.x, this.z, -R_CUERPO)) h = Math.max(h, r.h);
    return h;
  }

  /** H5: the rock over (x, z): the vault of her room (the lock's roof, 8 m). */
  private techoEn(x: number, z: number): number {
    const s = SALAS_PN.find((q) => q.id !== "esclusa" && dentro(q, x, z));
    return s ? techo(s, x, z) : 8;
  }

  /** The floor under (x, z): the TRIGA's bridge deck is 1,1 m up. */
  alturaSuelo(x: number, z: number): number {
    return dentro(huella(equipoPN("puente-triga")!), x, z) ? 1.1 : 0;
  }

  /** She moves by (dx, dz): on the floors, round the solids (each axis on its own, so she slides along a wall). */
  private mover(dx: number, dz: number, auto: boolean): void {
    const libre = (x: number, z: number) => this.suelos.some((r) => dentro(r, x, z, R_CUERPO * 0.5)) && !this.solidos.some((r) => (r.h === undefined || this.vuelo < r.h - 0.05) && x > r.x0 - R_CUERPO && x < r.x1 + R_CUERPO && z > r.z0 - R_CUERPO && z < r.z1 + R_CUERPO);
    if (auto && !libre(this.x + dx, this.z + dz)) {
      // On her way, past a corner: straight on.
      this.x += dx;
      this.z += dz;
      return;
    }
    if (libre(this.x + dx, this.z)) this.x += dx;
    if (libre(this.x, this.z + dz)) this.z += dz;
  }

  /** The camera stays inside the space she is in (never inside the rock). */
  private camaraDentro(p: THREE.Vector3): void {
    const s = SALAS_PN.find((q) => q.id !== "esclusa" && dentro(q, this.x, this.z));
    if (!s) {
      p.x = Math.max(-11.5, Math.min(1.5, p.x));
      p.z = Math.max(-2.5, Math.min(2.5, p.z));
      p.y = Math.max(0.6, Math.min(6, p.y));
      return;
    }
    const m = 0.5;
    if (!dentro(s, p.x, p.z, m)) {
      const otra = SALAS_PN.find((q) => q.id !== "esclusa" && dentro(q, p.x, p.z, m));
      if (!otra) {
        p.x = Math.max(s.x0 + m, Math.min(s.x1 - m, p.x));
        p.z = Math.max(s.z0 + m, Math.min(s.z1 - m, p.z));
      }
    }
    const s2 = SALAS_PN.find((q) => q.id !== "esclusa" && dentro(q, p.x, p.z)) ?? s;
    p.y = Math.max(0.6, Math.min(techo(s2, p.x, p.z) - 0.6, p.y));
  }

  private animar(dt: number): void {
    const P = this.partes;
    const k = 1 - Math.exp(-dt * 1.2);
    for (let i = 0; i < 4; i++) this.barras[i]! += (this.barrasA[i]! - this.barras[i]!) * k;
    this.potencia += (this.potenciaA - this.potencia) * (1 - Math.exp(-dt * 0.6));
    P.triga?.barras(this.barras);
    P.triga?.brillo(cherenkovBrillo(this.potencia));
    this.pantallaS -= dt;
    if (P.consolaTriga && this.pantallaS <= 0) {
      this.pantallaS = 0.25;
      this.pintarConsola();
    }
    this.ventPuerta += (this.ventPuertaA - this.ventPuerta) * k * 2;
    this.filtroK += (this.filtroA - this.filtroK) * k * 2;
    P.ventilacion?.puerta(this.ventPuerta);
    P.ventilacion?.filtro(this.filtroK, this.ventDp < 0.5);
    P.ventilacion?.dp(this.ventDp);
    // The pendulum: its swing (the real period) and its plane, turning with the board clock (13°/h at 60°28′S).
    const ang = ((this.host.hora() * FOUCAULT_PN.gradosPorHora) % 360) * (Math.PI / 180);
    P.pendulo?.poner(ang, (this.t * 2 * Math.PI) / FOUCAULT_PN.periodoS, 0);
  }

  /** The TRIGA's console screen: the rods, its state and power. */
  private pintarConsola(): void {
    const p = this.partes.consolaTriga!;
    const b: Barras = { transitoria: this.barras[0]!, "shim-1": this.barras[1]!, "shim-2": this.barras[2]!, regulacion: this.barras[3]! };
    const rho = reactividad(b);
    const est = estadoTriga(rho);
    const c = p.ctx;
    const W = c.canvas.width;
    const H = c.canvas.height;
    c.fillStyle = "#06141c";
    c.fillRect(0, 0, W, H);
    c.font = "bold 14px monospace";
    BARRAS_TRIGA.forEach((r, i) => {
      const x = 12 + i * 52;
      c.fillStyle = "#24343e";
      c.fillRect(x, 14, 26, 70);
      c.fillStyle = "#3fd07a";
      c.fillRect(x, 14 + 70 * (1 - this.barras[i]!), 26, 70 * this.barras[i]!);
      c.fillStyle = "#cfe";
      c.fillText(["TR", "S1", "S2", "RG"][i]!, x + 2, 98);
      void r;
    });
    c.fillStyle = est.estado === "subcritico" ? "#ffcf5a" : "#7dffb0";
    const potW = est.estado === "subcritico" ? est.potenciaW! : Math.max(1, this.potencia * 1e6);
    c.fillText(est.estado === "subcritico" ? "SUBCRÍTICO" : "CRÍTICO", 230, 30);
    c.fillText(`ρ ${(rho * 100).toFixed(2)} % Δk/k`, 230, 54);
    c.fillText(potW >= 1000 ? `P ${(potW / 1000).toFixed(0)} kW` : `P ${potW.toFixed(2)} W`, 230, 78);
    p.tex.needsUpdate = true;
  }

  /** Irosene and Lizmibet at their machines in their hours (CS jornada), facing them. */
  private gente(dt: number): void {
    const ahora = enLaPlanta(this.host.hora());
    for (const [id, p] of this.personal) {
      const t = ahora.find((q) => q.quien === id);
      p.root.visible = !!t;
      if (!t) continue;
      const e = equipoPN(t.equipo)!;
      const f = this.frente(e);
      const lado = id === "irosene" ? 0.9 : -0.9;
      const busy = this.reto?.e.id === e.id || (Math.hypot(this.x - f.x, this.z - f.z) < 1.2);
      const ox = busy ? lado : 0;
      p.root.position.set(f.x + ox, 0, f.z + (busy ? 0.4 : 0));
      p.root.rotation.y = Math.atan2(e.x - f.x, e.z - f.z);
      p.fig.pose("write");
      p.fig.update(dt, 3);
    }
  }

  /** What is at hand: the orange button (a challenge, a machine's card, or back to the ship). */
  private cerca(): void {
    if (this.reto) return;
    let mejor: { e: EquipoPN; d: number } | undefined;
    for (const e of EQUIPOS_PN) {
      if (e.id === "portal-2" || e.id === "puente-triga") continue;
      const d = e.id === "sala-control" ? Math.hypot(this.x - e.x, this.z - e.z) - 2 : aRect(huella(e), this.x, this.z);
      if (d < CERCA_M && (!mejor || d < mejor.d)) mejor = { e, d };
    }
    const volver = this.x < LLEGADA_PN.x + LLEGADA_PN.volverM - 2;
    const key = volver ? "volver" : (mejor?.e.id ?? "");
    if (key === this.cercaKey) return;
    this.cercaKey = key;
    if (volver) return RootMenu.interact({ icon: "⤓", label: "Compuerta: volver a la nave", word: "Volver", onClick: () => this.host.exit() });
    const e = mejor?.e;
    if (!e) return RootMenu.interact(undefined);
    const q = e.reto ? RETOS_PN[e.reto] : undefined;
    if (q) return RootMenu.interact({ icon: "☢", label: `Reto: ${q.title}`, word: q.palabra!, onClick: () => this.empezarReto(e) });
    RootMenu.interact({ icon: "ℹ", label: e.nombre, word: "Mirar", onClick: () => this.say(`${e.nombre}: ${e.que} (${REALITY_NAME[e.reality]})`, 7) });
  }

  private pintarHud(): void {
    const h = this.host.hora();
    const hh = Math.floor(h % 24);
    const mm = Math.floor((h * 60) % 60);
    const est = estadoTriga(reactividad({ transitoria: this.barras[0]!, "shim-1": this.barras[1]!, "shim-2": this.barras[2]!, regulacion: this.barras[3]! }));
    const triga = this.potencia > 0.02 ? `${fmt(this.potencia * 1000)} kW` : est.estado === "subcritico" ? "parado" : "crítico";
    const sala = SALAS_PN.find((s) => dentro(s, this.x, this.z))?.nombre ?? "";
    const gente = enLaPlanta(h).map((p) => TRAINERS.find((t) => t.id === p.quien)!.name).join(" y ");
    const html = `<b>Planta nuclear · ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}</b><br>${esc(sala)}<br>eVinci ${fmt(PLANTA_NUCLEAR.microrreactorMWe.value)} MWe · TRIGA ${triga}${gente ? `<br>De turno: ${esc(gente)}` : ""}`;
    if (html !== this.hud.innerHTML) this.hud.innerHTML = html;
  }

  dispose(): void {
    if (this.reto) sheetLens(this.host.camera, false);
    RootMenu.interact(undefined);
    this.ui.remove();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mat of mats) {
        (mat as THREE.MeshBasicMaterial).map?.dispose();
        mat.dispose();
      }
    });
  }

  /** For the live tests: puts her at (x, z) looking `yaw`. */
  poner(x: number, z: number, yaw = this.yaw, pitch = this.pitch): void {
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.pitch = pitch;
    this.ruta = [];
  }
  /** For the live tests: the challenge of the piece `id` (its sheet opens). */
  retar(id: string): void {
    const e = equipoPN(id);
    if (e?.reto) this.empezarReto(e);
  }
  /** For the live tests: the reactor at `k` of its power with its rods out to critical. */
  aPotencia(k: number): void {
    const pos = posicionesArranque().at(-1)!;
    this.barrasA = BARRAS_TRIGA.map((b) => pos[b.id]);
    this.barras = [...this.barrasA];
    this.potenciaA = this.potencia = k;
  }
}

const BOXG = new THREE.BoxGeometry(1, 1, 1);
