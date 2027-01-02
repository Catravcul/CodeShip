import * as THREE from "three";
import { ARMADURA_KRAKEN, BRAZOS_KRAKEN, CORAZONES_KRAKEN, PIEZAS_BRAZO, TALLA_KRAKEN, krakenEnRonda, miradaKraken, placasArmadura, type Elipsoide, type KrakenEnNave, type P3, type RondaKraken, type TareaKraken } from "@modules/aerial-sanctuary/domain/kraken";
import { KRAKEN } from "@modules/fauna/data/morfologia/santuario2-protector";
import { repartir } from "./adapters/three/poder-guardian";
import { CaraExpresiva } from "./adapters/three/cara-expresiva";

/**
 * THE KRAKEN DRAWN IN THE SHIP OF THE 2 (T115, D150; D164–D166, T124; docs/design/emblemas-y-protectores.md): a giant
 * octopus swimming its round through the whole ship as a real one jets (Berón 2026-12-16; before, D171, face first): its
 * mantle first, swelling as it fills and shrinking as it jets from its siphon (the jet seen as a plume), its fourteen arms
 * together trailing behind in its wake, and its eyes looking where it goes, past its mantle. Its body and arms come
 * every frame from domain/kraken.ts `krakenEnRonda` (the same shape the tests check against the ship): its huge mantle and
 * head as ellipsoids of rough grey-blue skin, its amber eyes glowing, no mouth (D164: its arms, thick and long, close over
 * its head's base, with the web between them), and its arms as tubes along their joints with two rows of pale suckers on
 * their inner side. D165: its muscle marked on the skin (the arms' longitudinal, transverse and oblique fibres; the
 * mantle's circular ones), the nerve cord of each arm with a ganglion per sucker glowing through its skin, and its three
 * hearts beating in its mantle, glowing through it (their glow drawn on the skin between them and the eye). Its skin
 * changes colour with what it does (Hanlon 2007). Phase 2 (D151): its armour plates, only with `ARMADURA_KRAKEN.activa`.
 */
const RADIAL = 12;
/** Rings per arm: its joints and a ring between each two. */
const ANILLOS = 2 * PIEZAS_BRAZO + 1;
/** Its skin's colour by task (ours, from the octopus' displays: Hanlon 2007). */
const PIEL: Record<TareaKraken, { color: number; bump: number }> = {
  guarda: { color: 0x8c9399, bump: 2.2 },
  recibe: { color: 0xc2c8cc, bump: 1.1 },
  ronda: { color: 0x959ca2, bump: 2 },
  acecha: { color: 0x50565c, bump: 3.6 },
};
/** The nerves' and the hearts' glow (ours, D165). */
const NERVIO = 0x6fe4ff;
const CORAZON = 0xff3b4a;

const lienzo = (w: number, h: number): { c: HTMLCanvasElement; g: CanvasRenderingContext2D } | null => {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  return g ? { c, g } : null;
};
const tex = (c: HTMLCanvasElement, srgb = true): THREE.CanvasTexture => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/**
 * Its skin with its muscle (ours, D165, on the real arrangement: Kier and Stella 2007): mottled grey with pale bumps
 * (papillae) over bands of fibres. `brazo`: along the arm (v), the longitudinal fibres; across (u), the transverse ones;
 * and the oblique ones in two helices. The mantle: the circular fibres round its long axis.
 */
function texturaMusculo(brazo: boolean): THREE.CanvasTexture | null {
  const L = lienzo(256, 256);
  if (!L) return null;
  const { c, g } = L;
  g.fillStyle = "#b4bcc4";
  g.fillRect(0, 0, 256, 256);
  let s = brazo ? 11 : 7;
  const rnd = (): number => ((s = (s * 16807) % 2147483647) / 2147483647);
  const banda = (x0: number, y0: number, x1: number, y1: number, w: number, a: number): void => {
    g.strokeStyle = `rgba(60,68,80,${a})`;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  };
  if (brazo) {
    // Longitudinal (along v), transverse (along u), oblique both ways (wrapping).
    for (let x = 0; x < 256; x += 16) banda(x + 4, 0, x + 4, 256, 5, 0.32);
    for (let y = 0; y < 256; y += 22) banda(0, y, 256, y, 4, 0.22);
    for (let k = -256; k < 512; k += 36) {
      banda(k, 0, k + 256, 256, 2.5, 0.2);
      banda(k + 256, 0, k, 256, 2.5, 0.2);
    }
  } else {
    // The mantle's circular fibres (constant v rings round its long axis) and the radial ones between them.
    for (let y = 0; y < 256; y += 8) banda(0, y + (y % 16 ? 2 : 0), 256, y, 2.5, 0.14);
    for (let x = 0; x < 256; x += 32) banda(x, 0, x, 256, 1.2, 0.08);
  }
  for (let i = 0; i < 70; i++) {
    g.fillStyle = `rgba(70,80,92,${0.15 + rnd() * 0.25})`;
    g.beginPath();
    g.ellipse(rnd() * 256, rnd() * 256, 6 + rnd() * 18, 5 + rnd() * 12, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(235,240,245,${0.25 + rnd() * 0.4})`;
    g.beginPath();
    g.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 2, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
}

/**
 * The nerve cord and its ganglia, one period a piece (ours, D165): the cord's line down the arm and a ganglion over each
 * of its two suckers, glowing; on the inner side (u 0, where they are) and on the outer one (u 0,5: seen through the skin).
 */
function texturaNervios(): THREE.CanvasTexture | null {
  // 512 px round the arm (~750 m at its root) by 64 along a piece (~72 m): about the same metres a pixel both ways.
  const L = lienzo(512, 64);
  if (!L) return null;
  const { c, g } = L;
  g.fillStyle = "#000";
  g.fillRect(0, 0, 512, 64);
  for (const u of [0, 256, 512]) {
    const cord = g.createLinearGradient(u - 6, 0, u + 6, 0);
    cord.addColorStop(0, "rgba(255,255,255,0)");
    cord.addColorStop(0.5, "rgba(255,255,255,0.75)");
    cord.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = cord;
    g.fillRect(u - 6, 0, 12, 64);
    for (const v of [16, 48]) {
      const r = g.createRadialGradient(u, v, 0, u, v, 13);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(0.5, "rgba(255,255,255,0.8)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.beginPath();
      g.arc(u, v, 13, 0, Math.PI * 2);
      g.fill();
    }
  }
  return tex(c, false);
}

/** A soft round glow (the hearts seen through the skin). */
function texturaBrillo(): THREE.CanvasTexture | null {
  const L = lienzo(64, 64);
  if (!L) return null;
  const { c, g } = L;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.35, "rgba(255,255,255,0.6)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const v3 = (p: P3, out = new THREE.Vector3()): THREE.Vector3 => out.set(p.x, p.y, p.z);

export class KrakenS2 {
  /** In the world's frame (its round is in world metres). */
  readonly root = new THREE.Group();
  private readonly piel: THREE.MeshStandardMaterial;
  /** O14: its face. */
  readonly cara: CaraExpresiva;
  private readonly pielBrazo: THREE.MeshStandardMaterial;
  private readonly manto: THREE.Mesh;
  private readonly cabeza: THREE.Mesh;
  private readonly corona: THREE.Mesh;
  private readonly sifon: THREE.Mesh;
  /** Its jet: a faint plume of water from its siphon while its mantle contracts. */
  private readonly chorro: THREE.Mesh;
  private readonly chorroMat: THREE.MeshBasicMaterial;
  private fuerza = 0;
  private readonly brazos: THREE.Mesh[] = [];
  private readonly ventosas: THREE.InstancedMesh;
  private readonly ojos: THREE.Group[] = [];
  private readonly ojoMat: THREE.MeshStandardMaterial;
  private readonly corazones: { readonly m: THREE.Mesh; readonly brillo: THREE.Sprite; readonly fase: number }[] = [];
  private readonly placas?: THREE.InstancedMesh;
  private readonly color = new THREE.Color();
  private K: KrakenEnNave;
  private vivo = 0.35;

  constructor(private readonly R: RondaKraken, s0: number) {
    this.root.name = "kraken";
    this.K = krakenEnRonda(R, s0, 0, this.vivo);
    const tm = texturaMusculo(false);
    if (tm) tm.repeat.set(4, 3);
    const tb = texturaMusculo(true);
    if (tb) tb.repeat.set(1, 0.5);
    const tn = texturaNervios();
    // D2 (pendientes.md: «la luz azul de la nave tiñe al kraken de verde»): its materials keep their own colours (fog off).
    this.piel = new THREE.MeshStandardMaterial({ fog: false, color: KRAKEN.paleta.piel, roughness: 0.78, metalness: 0.05, ...(tm ? { map: tm, bumpMap: tm, bumpScale: PIEL.guarda.bump } : {}) });
    this.pielBrazo = new THREE.MeshStandardMaterial({ fog: false, color: KRAKEN.paleta.piel, roughness: 0.72, metalness: 0.05, emissive: NERVIO, emissiveIntensity: 1.1, ...(tb ? { map: tb, bumpMap: tb, bumpScale: PIEL.guarda.bump } : {}), ...(tn ? { emissiveMap: tn } : {}) });
    this.manto = this.elipsoide(64, 44);
    this.cabeza = this.elipsoide(48, 32);
    // The crown at the head's base, where the arms meet: the web between them, closed (no mouth nor beak, D164).
    this.corona = this.elipsoide(32, 16);
    // Its eyes: amber, glowing (Berón's picture), each with its slit pupil and a fold of skin over it.
    this.ojoMat = new THREE.MeshStandardMaterial({ fog: false, color: KRAKEN.paleta.ojo, emissive: 0xd85800, emissiveIntensity: 1.5, roughness: 0.25 });
    const pupila = new THREE.MeshStandardMaterial({ fog: false, color: KRAKEN.paleta.pupila, roughness: 0.4 });
    const r = this.K.ojoR;
    const marcos = new Map<string, THREE.Object3D>();
    for (let i = 0; i < 2; i++) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), this.ojoMat));
      const pu = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), pupila);
      pu.scale.set(r * 0.62, r * 0.16, r * 0.12);
      pu.position.set(0, 0, r * 0.96);
      g.add(pu);
      const parpado = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), this.piel);
      parpado.scale.set(r * 1.18, r * 1.18, r * 0.9);
      parpado.rotation.x = -0.35;
      g.add(parpado);
      this.ojos.push(g);
      this.root.add(g);
      // O14: its face's frame on the eye: its +x out where the eye looks (the faces' convention, cara-expresiva.ts).
      const marco = new THREE.Object3D();
      marco.rotation.y = -Math.PI / 2;
      g.add(marco);
      marcos.set(`ojo-${i}`, marco);
    }
    // O14: its face (fauna/domain/expresion.ts): only its eyes (no mouth to see, D164): lids that blink, smiling eyes.
    this.cara = new CaraExpresiva((id) => marcos.get(id), { ojos: [0, 1].map((i) => ({ hueso: `ojo-${i}`, lado: 1 as const, r: [r, r, r] as const })) }, { largoM: TALLA_KRAKEN.total, piel: KRAKEN.paleta.piel ?? 0x506070, linea: 0xffd890, brillo: 0xd88a30 });
    // Its siphon: a short tube on its belly where head and mantle meet, pointing back along its arms (it jets that way).
    this.sifon = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1, 2, 18, 1, true), this.piel);
    this.root.add(this.sifon);
    // (Fading along it: bright at the siphon, nothing at its end.)
    const gl = lienzo(4, 64);
    let alfa: THREE.CanvasTexture | undefined;
    if (gl) {
      const gr = gl.g.createLinearGradient(0, 0, 0, 64);
      // The siphon end samples the canvas's top row (uv.y = 1 with flipY): white there, clear at the far end.
      gr.addColorStop(0, "#fff");
      gr.addColorStop(1, "#000");
      gl.g.fillStyle = gr;
      gl.g.fillRect(0, 0, 4, 64);
      alfa = new THREE.CanvasTexture(gl.c);
    }
    this.chorroMat = new THREE.MeshBasicMaterial({ fog: false, color: 0xcfe8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, ...(alfa ? { alphaMap: alfa } : {}) });
    // (A cone from its tip, at the siphon, widening along the jet: +y of the geometry.)
    const cono = new THREE.ConeGeometry(1, 1, 20, 1, true);
    cono.rotateX(Math.PI);
    cono.translate(0, 0.5, 0);
    this.chorro = new THREE.Mesh(cono, this.chorroMat);
    this.chorro.name = "kraken-chorro";
    this.chorro.frustumCulled = false;
    this.root.add(this.chorro);
    // Its three hearts (D165): red, beating, inside its mantle; their glow on the skin towards whoever looks.
    const bt = texturaBrillo();
    const corMat = new THREE.MeshStandardMaterial({ fog: false, color: CORAZON, emissive: CORAZON, emissiveIntensity: 2 });
    for (const [i, c] of this.K.corazones.entries()) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), corMat);
      m.name = `kraken-corazon-${c.id}`;
      const brillo = new THREE.Sprite(new THREE.SpriteMaterial({ fog: false, color: CORAZON, map: bt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      brillo.name = `kraken-latido-${c.id}`;
      // The branchial hearts beat a moment before the systemic one (Wells 1979).
      this.corazones.push({ m, brillo, fase: i < 2 ? 0 : 0.18 });
      this.root.add(m, brillo);
    }
    // The arms: a tube each, rebuilt in place every frame.
    for (let k = 0; k < BRAZOS_KRAKEN; k++) {
      const g = new THREE.BufferGeometry();
      const n = ANILLOS * (RADIAL + 1);
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const uv = new Float32Array(n * 2);
      const idx: number[] = [];
      for (let i = 0; i < ANILLOS; i++)
        for (let j = 0; j <= RADIAL; j++) {
          // u round it (0: its inner side, the suckers), v one a piece (the nerves' period).
          uv[2 * (i * (RADIAL + 1) + j)] = j / RADIAL;
          uv[2 * (i * (RADIAL + 1) + j) + 1] = i / 2;
          if (i + 1 < ANILLOS && j < RADIAL) {
            const a = i * (RADIAL + 1) + j;
            const b = a + RADIAL + 1;
            idx.push(a, b, a + 1, b, b + 1, a + 1);
          }
        }
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      g.setIndex(idx);
      const m = new THREE.Mesh(g, this.pielBrazo);
      m.frustumCulled = false;
      m.name = `kraken-brazo-${k}`;
      this.brazos.push(m);
      this.root.add(m);
    }
    const disco = new THREE.TorusGeometry(1, 0.42, 8, 16);
    this.ventosas = new THREE.InstancedMesh(disco, new THREE.MeshStandardMaterial({ fog: false, color: KRAKEN.paleta.ventosa, roughness: 0.55 }), BRAZOS_KRAKEN * PIEZAS_BRAZO * 2);
    this.ventosas.frustumCulled = false;
    this.root.add(this.ventosas);
    // Phase 2 (D151): its armour plates, only when turned on.
    if (ARMADURA_KRAKEN.activa) {
      this.placas = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshStandardMaterial({ fog: false, color: 0x6a6f74, roughness: 0.45, metalness: 0.6 }), ARMADURA_KRAKEN.filas * ARMADURA_KRAKEN.porFila);
      this.root.add(this.placas);
    }
    this.pinta(0, false, undefined);
  }

  private elipsoide(w: number, h: number): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, w, h), this.piel);
    m.matrixAutoUpdate = false;
    m.frustumCulled = false;
    this.root.add(m);
    return m;
  }
  private pon(m: THREE.Mesh, e: Elipsoide, k: readonly [number, number, number] = [1, 1, 1]): void {
    m.matrix.makeBasis(v3(e.ejes[0]), v3(e.ejes[1]), v3(e.ejes[2])).scale(this.s.set(e.semi[0] * k[0], e.semi[1] * k[1], e.semi[2] * k[2])).setPosition(e.c.x, e.c.y, e.c.z);
    m.matrixWorldNeedsUpdate = true;
  }

  /** Each frame: where it is on its round (`s`, m), its arms, its skin, its breath, its siphon and its hearts. */
  update(dt: number, t: number, s: number, que: TareaKraken, vivo: number, chorro: boolean, ojo?: THREE.Vector3): void {
    this.vivo += (vivo - this.vivo) * Math.min(1, dt * 0.5);
    this.K = krakenEnRonda(this.R, s, t, this.vivo);
    const P = PIEL[que];
    this.piel.color.lerp(this.color.setHex(P.color), Math.min(1, dt * 0.6));
    this.pielBrazo.color.copy(this.piel.color);
    this.piel.bumpScale += (P.bump - this.piel.bumpScale) * Math.min(1, dt * 0.6);
    this.pielBrazo.bumpScale = this.piel.bumpScale;
    this.ojoMat.emissiveIntensity = que === "acecha" ? 0.9 : 1.5;
    // Its nerves glow brighter while it moves (its arms at work), dimmer lying in wait.
    this.pielBrazo.emissiveIntensity = (que === "acecha" ? 0.6 : 1.1) * (0.85 + 0.15 * Math.sin(t * 2.3));
    // Its jet's plume: up while it jets, fading as it glides.
    this.fuerza += ((chorro ? 1 : 0) - this.fuerza) * Math.min(1, dt * (chorro ? 6 : 2));
    this.pinta(t, chorro, ojo);
    this.cara.update(t, que === "acecha" ? "calma" : que === "ronda" ? "juego" : "alegria", dt);
  }

  private readonly a = new THREE.Vector3();
  private readonly b = new THREE.Vector3();
  private readonly p = new THREE.Vector3();
  private readonly T = new THREE.Vector3();
  private readonly N = new THREE.Vector3();
  private readonly B = new THREE.Vector3();
  private readonly f = new THREE.Vector3();
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly s = new THREE.Vector3();
  private readonly w = new THREE.Vector3();

  private pinta(t: number, chorro: boolean, ojo: THREE.Vector3 | undefined): void {
    const K = this.K;
    // Its mantle swells as it fills and shrinks as it jets (domain/kraken.ts pulsoKraken: already in K.manto).
    this.pon(this.manto, K.manto);
    this.pon(this.cabeza, K.cabeza);
    const h = K.cabeza;
    this.pon(this.corona, { c: K.corona, ejes: h.ejes, semi: [h.semi[0] * 0.97, TALLA_KRAKEN.brazo.grosor * 0.35, h.semi[2] * 0.97] });
    // Its eyes look ahead, where it swims, past its mantle (miradaKraken).
    const [, , ez] = h.ejes;
    const mira = miradaKraken(K);
    K.ojos.forEach((o, i) => {
      const P = v3(o, this.p);
      const fuera = v3(mira[i]!, this.f).clone();
      const ancho = v3(ez, this.w).projectOnPlane(fuera).normalize();
      const g = this.ojos[i]!;
      g.position.copy(P);
      g.quaternion.setFromRotationMatrix(this.m.makeBasis(ancho, this.s.crossVectors(fuera, ancho), fuera));
    });
    // Its siphon, on its belly where head and mantle meet, pointing where it jets (K.sifon: back along its arms; in a
    // bend, turned out of it).
    const M = K.manto;
    const sp = v3(M.c, this.p).addScaledVector(v3(M.ejes[1], this.w), -M.semi[1] * 0.75).addScaledVector(v3(M.ejes[2], this.w), -M.semi[2] * 0.7);
    this.sifon.position.copy(sp);
    this.sifon.quaternion.setFromUnitVectors(this.f.set(0, 1, 0), v3(K.sifon, this.w));
    const gs = TALLA_KRAKEN.brazo.grosor * (chorro ? 0.6 : 0.42 + 0.02 * Math.sin(t * 0.6));
    this.sifon.scale.setScalar(gs);
    // Its jet: a plume from the siphon's mouth, a mantle long, while it jets.
    this.chorro.visible = this.fuerza > 0.02;
    if (this.chorro.visible) {
      this.chorro.position.copy(sp).addScaledVector(v3(K.sifon, this.w), gs);
      this.chorro.quaternion.copy(this.sifon.quaternion);
      const largo = TALLA_KRAKEN.manto.largo * (0.4 + 0.8 * this.fuerza);
      this.chorro.scale.set(gs * 1.6, largo, gs * 1.6);
      this.chorroMat.opacity = 0.35 * this.fuerza;
    }
    // Its hearts beat (Wells 1979: ~45 a minute) and their glow shows on the skin between them and the eye.
    const hz = CORAZONES_KRAKEN.latidosMin.value / 60;
    K.corazones.forEach((h0, i) => {
      const H = this.corazones[i]!;
      const u = (t * hz + H.fase) % 1;
      const latido = u < 0.2 ? Math.sin((Math.PI * u) / 0.2) : 0;
      H.m.position.set(h0.c.x, h0.c.y, h0.c.z);
      H.m.scale.setScalar(h0.r * (1 + 0.25 * latido));
      const piel = this.pielHacia(M, h0.c, ojo);
      H.brillo.position.copy(piel);
      H.brillo.scale.setScalar(h0.r * (3.2 + 1.4 * latido));
      H.brillo.material.opacity = 0.55 + 0.45 * latido;
    });
    if (this.placas) placasArmadura(K).forEach((p, i) => this.placas!.setMatrixAt(i, this.m.compose(v3(p.c, this.p), this.q.setFromUnitVectors(this.f.set(0, 0, 1), v3(p.n, this.w)), this.s.set(...p.semi))));
    this.pintaBrazos();
  }

  /** Where the line from `c` (inside the ellipsoid) to the eye leaves its skin (a hair out); its belly if no eye. */
  private pielHacia(e: Elipsoide, c: P3, ojo: THREE.Vector3 | undefined): THREE.Vector3 {
    const ax = e.ejes;
    const loc = (x: number, y: number, z: number): [number, number, number] => [0, 1, 2].map((k) => (x * ax[k]!.x + y * ax[k]!.y + z * ax[k]!.z) / e.semi[k]!) as [number, number, number];
    const o = loc(c.x - e.c.x, c.y - e.c.y, c.z - e.c.z);
    const dw = ojo ? { x: ojo.x - c.x, y: ojo.y - c.y, z: ojo.z - c.z } : { x: -ax[2].x, y: -ax[2].y, z: -ax[2].z };
    const d = loc(dw.x, dw.y, dw.z);
    const A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
    const Bq = 2 * (o[0] * d[0] + o[1] * d[1] + o[2] * d[2]);
    const C = o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - 1.02 * 1.02;
    const k = A > 0 && C < 0 ? (-Bq + Math.sqrt(Bq * Bq - 4 * A * C)) / (2 * A) : 0;
    return this.N.set(c.x + dw.x * k, c.y + dw.y * k, c.z + dw.z * k);
  }

  /** Lays each arm's tube along its joints (a ring at each joint and one between, Catmull-Rom) and its suckers. */
  private pintaBrazos(): void {
    const K = this.K;
    let n = 0;
    const z = new THREE.Vector3(0, 0, 1);
    K.brazos.forEach((J, k) => {
      const g = this.brazos[k]!.geometry;
      const pos = g.getAttribute("position") as THREE.BufferAttribute;
      const nor = g.getAttribute("normal") as THREE.BufferAttribute;
      const pt = (i: number, out: THREE.Vector3): THREE.Vector3 => v3(J[Math.max(0, Math.min(J.length - 1, i))]!, out);
      const ult = J.length - 1;
      for (let r = 0; r < ANILLOS; r++) {
        const i = r >> 1;
        const mid = r & 1;
        if (!mid) pt(i, this.p);
        else {
          // Catmull-Rom halfway between joints i and i + 1.
          const p0 = pt(i - 1, new THREE.Vector3());
          const p1 = pt(i, new THREE.Vector3());
          const p2 = pt(i + 1, new THREE.Vector3());
          const p3 = pt(i + 2, new THREE.Vector3());
          this.p.copy(p1).add(p2).multiplyScalar(9 / 16).sub(p0.add(p3).multiplyScalar(1 / 16));
        }
        pt(Math.min(ult, i + 1), this.b);
        pt(Math.min(ult - 1, i - 1 + mid), this.a);
        this.T.copy(this.b).sub(this.a).normalize();
        v3(K.oral[k]![Math.min(ult, i)]!, this.f);
        // N: its inner side (the suckers), square to the arm; B: across it.
        this.N.copy(this.f).addScaledVector(this.T, -this.f.dot(this.T)).normalize();
        // (B = N × T: the tube's faces turned outwards.)
        this.B.crossVectors(this.N, this.T).normalize();
        const s = r / (ANILLOS - 1);
        const gi = K.grosor[Math.min(PIEZAS_BRAZO - 1, i)]!;
        // Muscle (D165): each piece bulges a little between its joints.
        const rad = r === ANILLOS - 1 ? gi * 0.18 : (gi / 2) * (1 + 0.07 * mid) * (1 - 0.15 * s);
        for (let j = 0; j <= RADIAL; j++) {
          const th = (j / RADIAL) * Math.PI * 2;
          const cx = Math.cos(th);
          const sy = Math.sin(th);
          // A little flat on its inner side, where its suckers are.
          const fl = cx > 0 ? 0.85 : 1;
          const ox = this.N.x * cx * fl + this.B.x * sy;
          const oy = this.N.y * cx * fl + this.B.y * sy;
          const oz = this.N.z * cx * fl + this.B.z * sy;
          const v = r * (RADIAL + 1) + j;
          pos.setXYZ(v, this.p.x + ox * rad, this.p.y + oy * rad, this.p.z + oz * rad);
          nor.setXYZ(v, this.N.x * cx + this.B.x * sy, this.N.y * cx + this.B.y * sy, this.N.z * cx + this.B.z * sy);
        }
        // Two suckers a piece, in two rows on its inner side.
        if (mid && i < PIEZAS_BRAZO) {
          for (const lado of [-1, 1]) {
            const sr = rad * 0.3;
            this.s.copy(this.N).addScaledVector(this.B, lado * 0.45).normalize();
            const at = this.w.copy(this.p).addScaledVector(this.T, lado * gi * 0.2).addScaledVector(this.s, rad * 0.86);
            this.q.setFromUnitVectors(z, this.s);
            this.m.compose(at, this.q, this.a.set(sr, sr, sr * 1.3));
            this.ventosas.setMatrixAt(n++, this.m);
          }
        }
      }
      pos.needsUpdate = true;
      nor.needsUpdate = true;
      g.computeBoundingSphere();
    });
    this.ventosas.count = n;
    this.ventosas.instanceMatrix.needsUpdate = true;
    if (this.placas) this.placas.instanceMatrix.needsUpdate = true;
  }

  /** The line of its body, from its mantle's tip to its arms', for its power (adapters/three/poder-guardian.ts). */
  espina(out: THREE.Vector3[]): boolean {
    const { manto: M, cabeza, corona, brazos } = this.K;
    const punta = (k: number): THREE.Vector3 => v3(M.c, new THREE.Vector3()).addScaledVector(v3(M.ejes[1], this.w), k * M.semi[1]);
    const brazo = (f: number): THREE.Vector3 => brazos.reduce((s, J) => s.add(v3(J[Math.round(f * (J.length - 1))]!, this.w)), new THREE.Vector3()).divideScalar(brazos.length);
    repartir([punta(1), punta(0), v3(cabeza.c, new THREE.Vector3()), v3(corona, new THREE.Vector3()), brazo(0.25), brazo(0.5), brazo(0.75), brazo(1)], out);
    return true;
  }

  /** Its head's middle now (the live checks), in the world. */
  cabezaEn(out: THREE.Vector3): THREE.Vector3 {
    return v3(this.K.cabeza.c, out);
  }
}
