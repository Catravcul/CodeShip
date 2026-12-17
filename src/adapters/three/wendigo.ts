import * as THREE from "three";
import { WENDIGO, faseWendigo } from "@modules/sanctuary-one/data/wendigo";

/**
 * THE WENDIGO, the glacier's guardian (modules/sanctuary-one/data/wendigo.ts), sculpted after Berón's picture: a deer's
 * skull (cranium, long muzzle with bared teeth, dark sockets with a cold glint) crowned by wide many-tined antlers; a
 * shaggy black mane over the neck and shoulders; a hunched, emaciated trunk, the ribs and sinews showing through
 * reddish-grey skin; arms longer than its legs with knobbly elbows (a spur), long hands of four hooked fingers; bent
 * digitigrade legs with clawed feet; a ragged olive loincloth; and the tail he asked for, long and thin with a tuft.
 *
 * Built in metres of a 4,6 m creature, then the anaconda's guardian scale (s1-anaconda.ts): 3,6 km tall. Its bones are
 * groups, so it walks (hunched, arms swinging low), flies (the magnate grimorio: body leaning forward, arms back, legs
 * and tail trailing) and breathes. Drawn past the fog, like every guardian.
 */
const tau = Math.PI * 2;

function mat(color: number, o: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8, fog: false, ...o });
}

/** A tapered limb from its joint downward (−y), length l, radii r0 → r1. */
function hueso(l: number, r0: number, r1: number, m: THREE.Material, lados = 10): THREE.Mesh {
  const g = new THREE.CylinderGeometry(r1, r0, l, lados, 4);
  // Gaunt: knobbly ends, a thin shaft.
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / l + 0.5;
    const k = 1 - 0.25 * Math.sin(Math.PI * y);
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  g.translate(0, -l / 2, 0);
  g.computeVertexNormals();
  return new THREE.Mesh(g, m);
}

function tubo(puntos: THREE.Vector3[], r: number, m: THREE.Material, rFin = r * 0.3): THREE.Mesh {
  const curva = new THREE.CatmullRomCurve3(puntos);
  const g = new THREE.TubeGeometry(curva, 16, r, 6, false);
  // Taper toward the tip.
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = 17;
  for (let i = 0; i < p.count; i++) {
    const seg = Math.floor(i / 7) / (n - 1);
    const c = curva.getPointAt(Math.min(1, seg));
    const k = 1 - seg * (1 - rFin / r);
    p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, m);
}

export class Wendigo {
  readonly root = new THREE.Group();
  private readonly cuerpo = new THREE.Group();
  private readonly pelvis = new THREE.Group();
  private readonly torso = new THREE.Group();
  private readonly cuello = new THREE.Group();
  private readonly cabeza = new THREE.Group();
  private readonly mandibula = new THREE.Group();
  private readonly brazos: { hombro: THREE.Group; codo: THREE.Group; mano: THREE.Group; dedos: THREE.Group[] }[] = [];
  private readonly piernas: { cadera: THREE.Group; rodilla: THREE.Group; tobillo: THREE.Group }[] = [];
  private readonly cola: THREE.Group[] = [];
  private t = 0;
  /** Where it is now (its feet), for the scene. */
  readonly pos = new THREE.Vector3();

  constructor(
    /** The anaconda's guardian scale (×). */
    private readonly escala: number,
    private readonly centro = { x: 0, z: 0 },
  ) {
    this.root.name = "wendigo";
    const piel = mat(0x5b4444, { roughness: 0.75 });
    const pielOsc = mat(0x2e2626, { roughness: 0.85 });
    const tendon = mat(0x7a3a36, { roughness: 0.6 });
    const hueso_ = mat(0xe4dccd, { roughness: 0.55 });
    const asta = mat(0x3b2e22, { roughness: 0.7 });
    const pelo = mat(0x181515, { roughness: 1, flatShading: true });
    const tela = mat(0x46432a, { roughness: 1, side: THREE.DoubleSide, flatShading: true });
    const garra = mat(0x1a1612, { roughness: 0.4 });
    const ojo = new THREE.MeshBasicMaterial({ color: 0x9fe6ff, fog: false });

    this.root.add(this.cuerpo);
    this.cuerpo.add(this.pelvis);
    this.pelvis.position.y = 2.15;

    // --- Pelvis, loincloth ---
    const cadera = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), piel);
    cadera.scale.set(1.25, 0.8, 0.8);
    this.pelvis.add(cadera);
    for (let i = 0; i < 11; i++) {
      // Ragged strips hanging from the hips, longer in front (the picture's cloth).
      const a = (i / 11) * tau;
      const largo = 0.45 + 0.35 * Math.max(0, Math.cos(a)) + 0.12 * Math.sin(i * 7.3);
      const g = new THREE.PlaneGeometry(0.16, largo, 1, 3);
      const p = g.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < p.count; k++) if (p.getY(k) < -largo / 2 + 0.01) p.setX(k, p.getX(k) + (k % 2 ? 0.05 : -0.04));
      g.translate(0, -largo / 2, 0);
      const tira = new THREE.Mesh(g, tela);
      tira.position.set(Math.sin(a) * 0.29, 0.05, Math.cos(a) * 0.22);
      tira.rotation.y = a;
      tira.rotation.x = 0.12;
      this.pelvis.add(tira);
    }

    // --- Spine and trunk: hunched forward, ribs showing ---
    this.pelvis.add(this.torso);
    this.torso.rotation.x = 0.55;
    const vientre = hueso(0.5, 0.17, 0.2, piel, 12);
    vientre.rotation.x = Math.PI;
    this.torso.add(vientre);
    const pecho = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), piel);
    pecho.scale.set(1.15, 1.35, 0.85);
    pecho.position.y = 0.72;
    this.torso.add(pecho);
    for (let i = 0; i < 7; i++) {
      // The ribs: thin arcs over the chest, each a little narrower.
      const r = 0.31 - i * 0.012;
      const costilla = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 5, 18, Math.PI * 1.15), tendon);
      costilla.rotation.set(Math.PI / 2 + 0.25, 0, -Math.PI * 0.075 + Math.PI / 2);
      costilla.position.set(0, 0.42 + i * 0.075, 0.03);
      costilla.scale.set(1.15, 0.85, 1);
      this.torso.add(costilla);
    }
    // The shoulder blades and the spine's knobs along its back.
    for (let i = 0; i < 9; i++) {
      const v = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), hueso_);
      v.position.set(0, 0.05 + i * 0.12, -0.2 - 0.06 * Math.sin((i / 8) * Math.PI));
      this.torso.add(v);
    }
    // The mane: black shaggy fur over the neck and shoulders (thin cones, merged).
    const conos: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 140; i++) {
      const a = (i * 2.399) % tau;
      const h = 0.75 + ((i * 0.618) % 1) * 0.55;
      const c = new THREE.ConeGeometry(0.035, 0.32 + ((i * 0.37) % 1) * 0.3, 4);
      c.rotateX(-Math.PI / 2 - 0.6);
      c.rotateY(a);
      c.translate(Math.sin(a) * 0.3, h, Math.cos(a) * 0.2 - 0.05);
      conos.push(c);
    }
    const crin = new THREE.Mesh(mergeAll(conos), pelo);
    this.torso.add(crin);

    // --- Neck, skull, antlers ---
    this.torso.add(this.cuello);
    this.cuello.position.set(0, 1.08, 0.08);
    this.cuello.rotation.x = -0.25;
    const pescuezo = hueso(0.3, 0.09, 0.11, pielOsc);
    pescuezo.rotation.x = Math.PI - 0.4;
    this.cuello.add(pescuezo);
    this.cuello.add(this.cabeza);
    this.cabeza.position.set(0, 0.28, 0.12);
    this.cabeza.rotation.x = -0.25;
    const craneo = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), hueso_);
    craneo.scale.set(1, 0.9, 1.1);
    this.cabeza.add(craneo);
    // The long muzzle, narrowing to the nose (a deer's), with the nasal hollow.
    const hocico = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.11, 0.36, 10), hueso_);
    hocico.rotation.x = Math.PI / 2 + 0.35;
    hocico.position.set(0, -0.07, 0.24);
    this.cabeza.add(hocico);
    const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), pielOsc);
    nariz.position.set(0, -0.12, 0.42);
    this.cabeza.add(nariz);
    for (const s of [-1, 1]) {
      // Sunken black sockets with a pale glint, and the cheekbones.
      const cuenca = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), pielOsc);
      cuenca.position.set(s * 0.085, 0.01, 0.1);
      const brillo = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), ojo);
      brillo.position.set(s * 0.09, 0.01, 0.135);
      const pomulo = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), hueso_);
      pomulo.position.set(s * 0.11, -0.06, 0.08);
      this.cabeza.add(cuenca, brillo, pomulo);
      // The antlers: a long beam sweeping out and up, six tines along it.
      const base = new THREE.Vector3(s * 0.08, 0.11, -0.02);
      const viga = [base, new THREE.Vector3(s * 0.35, 0.3, -0.1), new THREE.Vector3(s * 0.7, 0.42, -0.05), new THREE.Vector3(s * 1.05, 0.62, 0.05), new THREE.Vector3(s * 1.25, 0.9, 0.12)];
      this.cabeza.add(tubo(viga, 0.035, asta, 0.012));
      const curva = new THREE.CatmullRomCurve3(viga);
      for (let k = 0; k < 6; k++) {
        const u = 0.18 + k * 0.14;
        const p0 = curva.getPointAt(u);
        const largo = 0.22 + 0.12 * Math.sin(k * 1.3 + 1);
        const p1 = p0.clone().add(new THREE.Vector3(s * 0.04, largo * 0.7, k % 2 ? 0.08 : -0.06));
        const p2 = p0.clone().add(new THREE.Vector3(s * 0.1, largo, k % 2 ? 0.14 : -0.1));
        this.cabeza.add(tubo([p0, p1, p2], 0.022, asta, 0.006));
      }
      // The small brow tine forward, over the eye.
      const b0 = curva.getPointAt(0.06);
      this.cabeza.add(tubo([b0, b0.clone().add(new THREE.Vector3(s * 0.04, 0.05, 0.12)), b0.clone().add(new THREE.Vector3(s * 0.03, 0.12, 0.2))], 0.018, asta, 0.005));
    }
    // The upper teeth and the open jaw with its teeth (bared, as in the picture).
    const dientes = (g: THREE.Group, y: number, abajo: boolean) => {
      for (let i = 0; i < 10; i++) {
        const s = i % 2 ? 1 : -1;
        const k = Math.floor(i / 2);
        const d = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.06 + (k === 4 ? 0.03 : 0), 5), hueso_);
        d.rotation.x = abajo ? 0 : Math.PI;
        d.position.set(s * (0.035 + 0.008 * (4 - k)), y, 0.18 + k * 0.045);
        g.add(d);
      }
    };
    dientes(this.cabeza, -0.13, false);
    this.cabeza.add(this.mandibula);
    this.mandibula.position.set(0, -0.12, 0.05);
    this.mandibula.rotation.x = 0.35;
    const quijada = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.34), hueso_);
    quijada.position.set(0, -0.03, 0.17);
    this.mandibula.add(quijada);
    dientes(this.mandibula, 0.0, true);
    const lengua = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.2), tendon);
    lengua.position.set(0, 0.0, 0.15);
    this.mandibula.add(lengua);
    // Strands of the mane down the face's sides.
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.25, 4), pelo);
      c.rotation.x = Math.PI;
      c.position.set(s * (0.13 + i * 0.01), -0.12 - i * 0.02, -0.02 + i * 0.03);
      this.cabeza.add(c);
    }

    // --- Arms: longer than the legs, spurs at the elbows, hands of four hooked fingers ---
    for (const s of [-1, 1]) {
      const hombro = new THREE.Group();
      hombro.position.set(s * 0.34, 0.95, 0);
      this.torso.add(hombro);
      const deltoide = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), piel);
      hombro.add(deltoide);
      hombro.add(hueso(0.82, 0.075, 0.05, piel));
      const codo = new THREE.Group();
      codo.position.y = -0.82;
      hombro.add(codo);
      const espolon = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.12, 5), garra);
      espolon.rotation.x = -Math.PI / 2 - 0.4;
      espolon.position.set(0, 0, -0.06);
      codo.add(espolon, new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), pielOsc));
      codo.add(hueso(0.86, 0.05, 0.04, piel));
      // Sinews along the forearm.
      const tend = hueso(0.8, 0.012, 0.01, tendon, 5);
      tend.position.set(s * 0.03, 0, 0.03);
      codo.add(tend);
      const mano = new THREE.Group();
      mano.position.y = -0.86;
      codo.add(mano);
      const palma = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.05), pielOsc);
      palma.position.y = -0.08;
      mano.add(palma);
      const dedos: THREE.Group[] = [];
      for (let k = 0; k < 4; k++) {
        const d = new THREE.Group();
        d.position.set((k - 1.5) * 0.03, -0.16, 0);
        d.rotation.z = (k - 1.5) * 0.1;
        d.add(hueso(0.22, 0.016, 0.012, pielOsc, 6));
        const d2 = new THREE.Group();
        d2.position.y = -0.22;
        d2.rotation.x = 0.5;
        d2.add(hueso(0.16, 0.012, 0.009, pielOsc, 6));
        const g = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.09, 5), garra);
        g.rotation.x = Math.PI + 0.6;
        g.position.set(0, -0.19, 0.02);
        d2.add(g);
        d.add(d2);
        mano.add(d);
        dedos.push(d);
      }
      // The thumb, lower and apart.
      const pulgar = hueso(0.15, 0.015, 0.01, pielOsc, 6);
      pulgar.position.set(-s * 0.06, -0.06, 0.03);
      pulgar.rotation.z = -s * 0.7;
      mano.add(pulgar);
      this.brazos.push({ hombro, codo, mano, dedos });
    }

    // --- Legs: digitigrade (thigh, shin, the long foot bone, toes with claws) ---
    for (const s of [-1, 1]) {
      const cad = new THREE.Group();
      cad.position.set(s * 0.17, -0.05, 0);
      this.pelvis.add(cad);
      cad.add(hueso(0.78, 0.1, 0.06, pielOsc));
      const rodilla = new THREE.Group();
      rodilla.position.y = -0.78;
      cad.add(rodilla);
      rodilla.add(new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), pielOsc));
      rodilla.add(hueso(0.78, 0.06, 0.045, pielOsc));
      const tobillo = new THREE.Group();
      tobillo.position.y = -0.78;
      rodilla.add(tobillo);
      tobillo.add(hueso(0.48, 0.045, 0.035, pielOsc));
      for (let k = 0; k < 3; k++) {
        const dedo = hueso(0.2, 0.025, 0.015, pielOsc, 6);
        dedo.position.set((k - 1) * 0.04, -0.46, 0.02);
        dedo.rotation.x = -Math.PI / 2 + 0.25;
        dedo.rotation.z = (k - 1) * 0.2;
        tobillo.add(dedo);
        const g = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.1, 5), garra);
        g.rotation.x = Math.PI / 2 + 0.6;
        g.position.set((k - 1) * 0.06, -0.5, 0.22);
        tobillo.add(g);
      }
      this.piernas.push({ cadera: cad, rodilla, tobillo });
    }

    // --- The tail Berón asked for: long and thin from the base of the spine, its tip a black tuft ---
    let padre: THREE.Object3D = this.pelvis;
    for (let i = 0; i < 12; i++) {
      const seg = new THREE.Group();
      seg.position.set(0, i ? -0.17 : 0.02, i ? 0 : -0.2);
      if (!i) seg.rotation.x = 2.2;
      seg.add(hueso(0.17, 0.06 - i * 0.0042, 0.056 - i * 0.0042, piel, 8));
      padre.add(seg);
      this.cola.push(seg);
      padre = seg;
    }
    const mechon: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 24; i++) {
      const c = new THREE.ConeGeometry(0.03, 0.3, 4);
      c.translate(0, -0.15, 0);
      c.rotateX(((i % 5) - 2) * 0.18);
      c.rotateZ((Math.floor(i / 5) - 2) * 0.18);
      mechon.push(c);
    }
    const borla = new THREE.Mesh(mergeAll(mechon), pelo);
    borla.position.y = -0.17;
    padre.add(borla);

    this.root.scale.setScalar(escala);
    this.root.traverse((n) => {
      n.frustumCulled = false;
    });
  }

  /** Its round: walking at sea round the sanctuary, then flying over it (the magnate grimorio), and back. */
  frame(dt: number): void {
    this.t += dt;
    const t = this.t;
    const R = WENDIGO.rondaR.value;
    const { fase, k } = faseWendigo(t);
    const alto = (WENDIGO.altoM.value * this.escala) / 4.6;
    // Its pace at its size: a slow giant's walk (one stride every ~7 s), round the ring.
    const zancadaS = 7;
    const v = (alto * 0.45) / zancadaS;
    const ang = (t * v) / R;
    const vuelo = fase === "anda" ? 0 : fase === "despega" ? k : fase === "baja" ? 1 - k : 1;
    const h = vuelo * (WENDIGO.vueloM.value + alto * 0.3);
    this.pos.set(this.centro.x + Math.cos(ang) * R, h, this.centro.z + Math.sin(ang) * R);
    this.root.position.copy(this.pos);
    // Facing along its way (anticlockwise).
    this.root.rotation.y = Math.atan2(-Math.sin(ang), Math.cos(ang));
    const paso = (t / zancadaS) * tau;
    const respira = Math.sin(t * 0.6) * 0.02;
    // Walking: hunched, arms hanging low and swinging; flying: leaning into the flight, arms back, legs trailing.
    this.torso.rotation.x = 0.55 + vuelo * 0.6 + respira;
    this.cuerpo.rotation.x = vuelo * 0.5;
    this.cuello.rotation.x = -0.25 - vuelo * 0.6;
    this.cabeza.rotation.y = Math.sin(t * 0.23) * 0.25;
    this.mandibula.rotation.x = 0.3 + 0.08 * Math.sin(t * 1.3);
    this.pelvis.position.y = 2.15 - (1 - vuelo) * 0.05 * Math.abs(Math.sin(paso));
    this.brazos.forEach((b, i) => {
      const s = i ? 1 : -1;
      const anda = Math.sin(paso + (i ? 0 : Math.PI)) * 0.45;
      b.hombro.rotation.x = (1 - vuelo) * (-0.55 + anda) + vuelo * 1.4;
      b.hombro.rotation.z = s * (0.18 + vuelo * 0.3);
      b.codo.rotation.x = (1 - vuelo) * (-0.5 - 0.2 * Math.max(0, anda)) + vuelo * -0.2;
      b.mano.rotation.x = -0.3;
      b.dedos.forEach((d, j) => (d.rotation.x = 0.4 + 0.15 * Math.sin(t * 0.9 + j)));
    });
    this.piernas.forEach((p, i) => {
      const fase_ = paso + (i ? Math.PI : 0);
      const anda = Math.sin(fase_);
      p.cadera.rotation.x = (1 - vuelo) * (-0.25 - anda * 0.4) + vuelo * 0.5;
      p.rodilla.rotation.x = (1 - vuelo) * (0.75 + Math.max(0, -Math.cos(fase_)) * 0.5) + vuelo * 0.4;
      p.tobillo.rotation.x = (1 - vuelo) * (-0.95 - anda * 0.2) + vuelo * -0.2;
    });
    this.cola.forEach((c, i) => {
      if (i === 0) c.rotation.x = 2.2 - vuelo * 0.6;
      else c.rotation.x = 0.06 + 0.05 * Math.sin(t * 0.8 - i * 0.5);
      c.rotation.z = Math.sin(t * (0.7 + vuelo * 0.8) - i * 0.45) * (0.08 + i * 0.012);
    });
  }
}

function mergeAll(gs: THREE.BufferGeometry[]): THREE.BufferGeometry {
  // Non-indexed concatenation (cones of the same kind).
  const parts = gs.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0;
  for (const g of parts) n += (g.attributes.position as THREE.BufferAttribute).count;
  const pos = new Float32Array(n * 3);
  let o = 0;
  for (const g of parts) {
    const a = g.attributes.position as THREE.BufferAttribute;
    pos.set(a.array as Float32Array, o);
    o += a.count * 3;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}
