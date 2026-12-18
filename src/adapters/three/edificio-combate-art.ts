import * as THREE from "three";
import { OCTAGONO } from "@modules/combate/data/ring";

/**
 * EL EDIFICIO DEL RING, POR COMPARTIMENTOS (Berón 2026-12-17: «en codeship he visto que pasas de un compartimento a otro
 * y así cada escena es detallada y eficiente… el ring ya se creará así, será parte de un edificio, un compartimento será
 * el ring y otro será el restaurante al que se accede por una puerta»). Each compartment is drawn on its own and only
 * the one she is in is in the scene (src/edificio-combate.ts swaps them at the door).
 *
 * The arena after Berón's picture: the Octagon at real size (modules/combate/data/ring.ts), black posts and top padding,
 * black vinyl chain-link, the canvas with its logo (ours), steps to the gate, the judges' tables at the apron, a medical
 * stretcher, barriers, the stands full, the lighting truss and two big screens. The restaurant after his second picture:
 * the kitchen-bar in the middle (a rounded marble counter on a fluted wood front, blue velvet stools, a hanging brass and
 * glass rack with tube lights under a dark ceiling island with its cove light), round tables with white cloths and
 * velvet armchairs, arched black steel windows, wood shelving with porcelain, herringbone floor with a marble band and
 * brass inlay. Its kitchen inside the counter is ours, with real equipment (docs/design/ring-combate.md).
 */

const std = (color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
function bx(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  g.position.set(x, y, z);
  return g;
}
function cyl(rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 16): THREE.Mesh {
  const g = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  g.position.set(x, y, z);
  return g;
}

function lienzo(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// --- The Octagon's geometry ---------------------------------------------------------------------------------------
/** Half the width across flats (the apothem), m. */
export const APOTEMA = OCTAGONO.anchoM / 2;
/** The apron round the fence, m (ours: the photo's walkway). */
export const DELANTAL = 1.1;
export const LONA_Y = OCTAGONO.plataformaM;
/** «Octagon distance»: the apothem of the octagon through (x, z), flats facing the axes and the diagonals. */
export function octa(x: number, z: number): number {
  let m = 0;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    m = Math.max(m, x * Math.cos(a) + z * Math.sin(a));
  }
  return m;
}
/** The gate: the side facing −Z (toward the steps); its opening half width, m. */
export const PUERTA_MEDIA = 0.55;
export const ESCALERA = { x0: -0.8, x1: 0.8, z1: -(APOTEMA + DELANTAL), z0: -(APOTEMA + DELANTAL) - 1.6, peldanos: 4 } as const;

/**
 * The arena hall: x, z −26..26, 16 m high (Berón 2026-12-17: the stands were the wrong way round and hid the door): the
 * floor round the cage, the stands on the four sides rising outward, the concourse behind them and, on the east wall, the
 * restaurant's door, reached from the floor by the aisle (vomitorio) through the east stand.
 */
export const ARENA = { x0: -26, x1: 26, z0: -26, z1: 26, alto: 16, puerta: { x: 26, z: 0 } } as const;
export const MESAS_JUECES = [-3.2, 3.2].map((x) => ({ x, z: ESCALERA.z1 - 1.2, w: 2.6, d: 0.8 }));
/** The tiers: rows rising 0,45 m every 0,8 m from 10 m out, on the four sides; the aisle to the door cuts the east one. */
export const GRADAS = { desde: 10, filas: 10, fondo: 0.8, sube: 0.45, pasillo: 1.4 } as const;
/** Where the stands end (the concourse starts), m from the centre. */
export const GRADAS_FIN = GRADAS.desde + GRADAS.filas * GRADAS.fondo;
/** The stands' top under a point (undefined: not on them); the aisle and the floor are 0. */
export function alturaGradas(x: number, z: number): number | undefined {
  const d = Math.max(Math.abs(x), Math.abs(z));
  if (d < GRADAS.desde || d >= GRADAS_FIN) return undefined;
  if (x > 0 && Math.abs(z) < GRADAS.pasillo && x >= Math.abs(z)) return 0;
  return (Math.floor((d - GRADAS.desde) / GRADAS.fondo) + 1) * GRADAS.sube;
}

export function arena(): THREE.Group {
  const g = new THREE.Group();
  g.name = "arena";
  const negro = std(0x111214, { roughness: 0.6 });
  const W = ARENA.x1 - ARENA.x0;
  // Hall: dark floor, walls, ceiling.
  g.add(bx(W, 0.1, W, std(0x2a2b2e), 0, -0.05, 0));
  const pared = std(0x24252c);
  g.add(bx(W, ARENA.alto, 0.3, pared, 0, ARENA.alto / 2, ARENA.z0), bx(W, ARENA.alto, 0.3, pared, 0, ARENA.alto / 2, ARENA.z1));
  g.add(bx(0.3, ARENA.alto, W, pared, ARENA.x0, ARENA.alto / 2, 0));
  // East wall with the restaurant's door gap.
  const pz = ARENA.puerta.z;
  g.add(bx(0.3, ARENA.alto, pz - 0.8 - ARENA.z0, pared, ARENA.x1, ARENA.alto / 2, (ARENA.z0 + pz - 0.8) / 2));
  g.add(bx(0.3, ARENA.alto, ARENA.z1 - pz - 0.8, pared, ARENA.x1, ARENA.alto / 2, (ARENA.z1 + pz + 0.8) / 2));
  g.add(bx(0.3, ARENA.alto - 2.3, 1.6, pared, ARENA.x1, 2.3 + (ARENA.alto - 2.3) / 2, pz));
  // The door's frame, lit, and its sign over it («RESTAURANTE»).
  const marco = std(0xc9a25a, { metalness: 0.7, roughness: 0.3, emissive: 0x3a2a10, emissiveIntensity: 0.6 });
  g.add(bx(0.4, 0.1, 1.8, marco, ARENA.x1 - 0.05, 2.35, pz), bx(0.4, 2.35, 0.1, marco, ARENA.x1 - 0.05, 1.17, pz - 0.85), bx(0.4, 2.35, 0.1, marco, ARENA.x1 - 0.05, 1.17, pz + 0.85));
  const letrero = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.7),
    new THREE.MeshBasicMaterial({
      map: lienzo(512, 112, (c, w, h) => {
        c.fillStyle = "#14110c";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#f3d38a";
        c.font = "bold 64px Georgia, serif";
        c.textAlign = "center";
        c.fillText("RESTAURANTE", w / 2, h / 2 + 22);
      }),
    }),
  );
  letrero.position.set(ARENA.x1 - 0.2, 3.1, pz);
  letrero.rotation.y = -Math.PI / 2;
  g.add(letrero);
  // The concourse's wall lights (a ring of sconces) and its light.
  const aplique = new THREE.MeshBasicMaterial({ color: 0xffe2b0 });
  for (let k = -4; k <= 4; k++) {
    const t = k * 5.5;
    for (const [x, z, ry] of [
      [ARENA.x0 + 0.2, t, Math.PI / 2],
      [ARENA.x1 - 0.2, t, -Math.PI / 2],
      [t, ARENA.z0 + 0.2, 0],
      [t, ARENA.z1 - 0.2, Math.PI],
    ] as const) {
      if (x === ARENA.x1 - 0.2 && Math.abs(t) < 2) continue;
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), aplique);
      a.position.set(x, 2.6, z);
      a.rotation.y = ry;
      g.add(a);
    }
  }
  for (const [x, z] of [
    [22, 0],
    [-22, 0],
    [0, 22],
    [0, -22],
  ] as const) {
    const l = new THREE.PointLight(0xffe2b0, 40, 18, 1.6);
    l.position.set(x, 3.5, z);
    g.add(l);
  }
  g.add(bx(W, 0.3, W, std(0x0c0c10), 0, ARENA.alto, 0));

  // Platform (an octagon prism), skirt with the logo strip, canvas.
  const r = (a: number) => a / Math.cos(Math.PI / 8);
  const prism = (ap: number, h: number, m: THREE.Material, y: number) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r(ap), r(ap), h, 8), m);
    c.rotation.y = Math.PI / 8;
    c.position.y = y;
    return c;
  };
  g.add(prism(APOTEMA + DELANTAL, LONA_Y, negro, LONA_Y / 2));
  const logo = lienzo(1024, 1024, (c, w, h) => {
    c.fillStyle = "#1d1f24";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#2c2f36";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(w / 2, h / 2, w * 0.18, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = "#e9e9ef";
    c.font = "bold 92px system-ui, sans-serif";
    c.textAlign = "center";
    c.fillText("SANTUARIO", w / 2, h / 2 - 8);
    c.font = "bold 64px system-ui, sans-serif";
    c.fillStyle = "#c8202d";
    c.fillText("FIGHT", w / 2, h / 2 + 64);
  });
  const lona = new THREE.Mesh(new THREE.CircleGeometry(r(APOTEMA + DELANTAL), 8), std(0xffffff, { map: logo, roughness: 0.9 }));
  lona.rotation.set(-Math.PI / 2, 0, Math.PI / 8);
  lona.position.y = LONA_Y + 0.01;
  g.add(lona);

  // Fence: 8 posts with padding, chain-link panels (black vinyl), top padding; the gate at −Z.
  const malla = lienzo(128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = "#0d0d0f";
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(0, h / 2);
    c.lineTo(w / 2, 0);
    c.lineTo(w, h / 2);
    c.lineTo(w / 2, h);
    c.closePath();
    c.stroke();
  });
  malla.wrapS = malla.wrapT = THREE.RepeatWrapping;
  const lado = 2 * APOTEMA * Math.tan(Math.PI / 8);
  malla.repeat.set(lado / 0.09, OCTAGONO.vallaM / 0.09);
  const mallaMat = new THREE.MeshStandardMaterial({ map: malla, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.4 });
  const acolchado = std(0x0b0b0c, { roughness: 0.5 });
  const rojo = std(0xb3121d, { roughness: 0.55 });
  const blanco = std(0xe8e8ea, { roughness: 0.55 });
  const marca = (txt: string, fondo: string) =>
    lienzo(64, 512, (c, w, h) => {
      c.fillStyle = fondo;
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(w / 2, h / 2);
      c.rotate(-Math.PI / 2);
      c.fillStyle = fondo === "#e8e8ea" ? "#111" : "#fff";
      c.font = "bold 40px system-ui, sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(txt, 0, 0);
      c.restore();
    });
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4 + Math.PI / 8;
    const pr = r(APOTEMA);
    const px = Math.cos(a) * pr;
    const pz = Math.sin(a) * pr;
    const post = cyl(0.06, 0.06, OCTAGONO.vallaM + 0.2, negro, px, LONA_Y + (OCTAGONO.vallaM + 0.2) / 2, pz, 10);
    g.add(post);
    // Post padding: alternating red and white with the logo, as in the photo.
    const pad = bx(0.26, OCTAGONO.vallaM - 0.1, 0.16, k % 2 ? rojo : blanco, px * 0.985, LONA_Y + OCTAGONO.vallaM / 2, pz * 0.985);
    pad.rotation.y = -a;
    pad.material = std(0xffffff, { map: marca("SANTUARIO", k % 2 ? "#b3121d" : "#e8e8ea"), roughness: 0.55 });
    g.add(pad);
    // Panel between this post and the next (the gate's panel, k = 5: the side facing −Z, stands open).
    const mid = a + Math.PI / 8;
    const cx = Math.cos(mid) * APOTEMA;
    const cz = Math.sin(mid) * APOTEMA;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(lado, OCTAGONO.vallaM), mallaMat);
    panel.position.set(cx, LONA_Y + OCTAGONO.vallaM / 2, cz);
    panel.rotation.y = -mid + Math.PI / 2;
    const puerta = Math.abs(Math.sin(mid) + 1) < 1e-6;
    if (puerta) {
      // The gate: a narrower leaf hinged at one side, open outward.
      panel.scale.x = (PUERTA_MEDIA * 2) / lado;
      const hinge = new THREE.Group();
      hinge.position.set(-PUERTA_MEDIA, LONA_Y, cz);
      panel.position.set(PUERTA_MEDIA, OCTAGONO.vallaM / 2, 0);
      panel.rotation.y = 0;
      hinge.add(panel);
      hinge.rotation.y = 1.2;
      hinge.name = "puerta-jaula";
      g.add(hinge);
      // The two short fixed panels each side of the gate.
      for (const s of [-1, 1]) {
        const w = lado / 2 - PUERTA_MEDIA;
        const p = new THREE.Mesh(new THREE.PlaneGeometry(w, OCTAGONO.vallaM), mallaMat);
        p.position.set(s * (PUERTA_MEDIA + w / 2), LONA_Y + OCTAGONO.vallaM / 2, cz);
        g.add(p);
      }
    } else g.add(panel);
    // Top padding along the panel.
    const top = bx(lado, 0.14, 0.14, acolchado, cx, LONA_Y + OCTAGONO.vallaM + 0.02, cz);
    top.rotation.y = -mid + Math.PI / 2;
    g.add(top);
  }

  // Steps up to the gate.
  const { x0, x1, z0, z1, peldanos } = ESCALERA;
  const gris = std(0x8d8f94, { roughness: 0.85 });
  for (let i = 0; i < peldanos; i++) {
    const h = (LONA_Y / peldanos) * (i + 1);
    const d = (z1 - z0) / peldanos;
    g.add(bx(x1 - x0, h, d, gris, 0, h / 2, z0 + d * (peldanos - 1 - i) + d / 2));
  }

  // Judges' tables (black cloth, laptops, water bottles) and chairs.
  for (const m of MESAS_JUECES) {
    g.add(bx(m.w, 0.75, m.d, negro, m.x, 0.375, m.z));
    for (let j = 0; j < 2; j++) {
      const lx = m.x - 0.6 + j * 1.2;
      const base = bx(0.34, 0.02, 0.24, std(0x2b2d33, { metalness: 0.6 }), lx, 0.76, m.z);
      const pant = bx(0.34, 0.22, 0.015, std(0x0c1830, { emissive: 0x1a3a70, emissiveIntensity: 0.5 }), lx, 0.88, m.z + 0.12);
      pant.rotation.x = -0.25;
      g.add(base, pant);
      g.add(cyl(0.035, 0.035, 0.22, new THREE.MeshStandardMaterial({ color: 0x9fd6ff, transparent: true, opacity: 0.55 }), lx + 0.3, 0.86, m.z - 0.15, 10));
      g.add(chair(negro, lx, m.z - 0.75, 0));
    }
  }
  // The medical stretcher (orange), by the steps.
  const camilla = new THREE.Group();
  camilla.add(bx(0.6, 0.12, 2.0, std(0xe8611a, { roughness: 0.5 }), 0, 0.85, 0));
  camilla.add(bx(0.62, 0.05, 2.02, std(0x9a9da3, { metalness: 0.7 }), 0, 0.76, 0));
  for (const sx of [-0.25, 0.25]) for (const sz of [-0.85, 0.85]) camilla.add(cyl(0.02, 0.02, 0.74, std(0x9a9da3, { metalness: 0.7 }), sx, 0.38, sz, 6));
  camilla.position.set(4.6, 0, ESCALERA.z0 - 1.5);
  camilla.rotation.y = 0.5;
  g.add(camilla);
  // Barriers (metal crowd barriers) in a ring round the floor.
  const valla = std(0xb8bcc4, { metalness: 0.8, roughness: 0.35 });
  const BR = APOTEMA + DELANTAL + 3.4;
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2;
    if (Math.abs(a - (Math.PI * 3) / 2) < 0.35 || a < 0.2 || a > Math.PI * 2 - 0.2) continue; // the walkways: to the steps, to the aisle
    const v = new THREE.Group();
    v.add(bx(1.0, 0.03, 0.03, valla, 0, 1.05, 0), bx(1.0, 0.03, 0.03, valla, 0, 0.25, 0));
    for (let i = 0; i < 9; i++) v.add(bx(0.015, 0.8, 0.015, valla, -0.45 + i * 0.11, 0.65, 0));
    v.position.set(Math.cos(a) * BR, 0, Math.sin(a) * BR);
    v.rotation.y = -a + Math.PI / 2;
    g.add(v);
  }

  // The stands: tiers on the four sides, full; a crowd as instanced figures.
  g.add(gradas());
  // Lighting truss over the cage with its spots, and the two screens.
  g.add(armadura());
  for (const s of [-1, 1]) {
    const pantalla = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 5),
      new THREE.MeshBasicMaterial({
        map: lienzo(512, 288, (c, w, h) => {
          const gr = c.createLinearGradient(0, 0, w, h);
          gr.addColorStop(0, "#300509");
          gr.addColorStop(1, "#0b0b10");
          c.fillStyle = gr;
          c.fillRect(0, 0, w, h);
          c.fillStyle = "#fff";
          c.font = "bold 56px system-ui, sans-serif";
          c.textAlign = "center";
          c.fillText("SANTUARIO", w / 2, h / 2 - 4);
          c.fillStyle = "#e0202d";
          c.font = "bold 40px system-ui, sans-serif";
          c.fillText("FIGHT NIGHT", w / 2, h / 2 + 46);
        }),
      }),
    );
    pantalla.position.set(s * 12, 10.5, ARENA.z1 - 0.3);
    pantalla.rotation.y = Math.PI;
    g.add(pantalla);
  }

  // Light: dim hall, hard white light on the cage.
  g.add(new THREE.HemisphereLight(0x8090b0, 0x101014, 0.35));
  const foco = new THREE.SpotLight(0xffffff, 900, 30, 0.55, 0.4, 1.5);
  foco.position.set(0, 12, 0);
  foco.target.position.set(0, LONA_Y, 0);
  g.add(foco, foco.target);
  const relleno = new THREE.PointLight(0xffe6c8, 60, 40, 1.6);
  relleno.position.set(0, 9, -9);
  g.add(relleno);
  return g;
}

function chair(m: THREE.Material, x: number, z: number, rotY: number): THREE.Group {
  const c = new THREE.Group();
  c.add(bx(0.45, 0.05, 0.45, m, 0, 0.45, 0), bx(0.45, 0.45, 0.05, m, 0, 0.7, -0.2));
  for (const sx of [-0.2, 0.2]) for (const sz of [-0.2, 0.2]) c.add(bx(0.03, 0.45, 0.03, m, sx, 0.225, sz));
  c.position.set(x, 0, z);
  c.rotation.y = rotY;
  return c;
}

/** The stands: each row a band round the four sides (wider as it rises, as in an arena), cut by the east aisle; full of people. */
function gradas(): THREE.Group {
  const g = new THREE.Group();
  const hormigon = std(0x4a4d55, { roughness: 0.9 });
  const borde = std(0x8a8e98, { roughness: 0.6 });
  const butaca = std(0x7a1f24, { roughness: 0.7 });
  const people: THREE.Matrix4[] = [];
  const colors: THREE.Color[] = [];
  const pal = [0x1b1d22, 0x2d3748, 0x7a1f1f, 0xe5e5e5, 0x30486b, 0x5b4636, 0x14532d, 0x3f3f46, 0xa16207];
  const skin = [0xe0b48c, 0xc68e62, 0x8d5a3b, 0xf1c9a5, 0x6b4430];
  const P = GRADAS.pasillo;
  for (let side = 0; side < 4; side++) {
    const rot = (side * Math.PI) / 2;
    for (let i = 0; i < GRADAS.filas; i++) {
      const d = GRADAS.desde + i * GRADAS.fondo;
      const h = (i + 1) * GRADAS.sube;
      const largo = 2 * (d + GRADAS.fondo);
      // Side 3 (rot 3π/2) is the one at +X (local −Z turns to +X, local x to z): its aisle splits the row in two.
      const trozos: [number, number][] = side === 3 ? [[-largo / 2, -P], [P, largo / 2]] : [[-largo / 2, largo / 2]];
      for (const [a, b] of trozos) {
        const holder = new THREE.Group();
        holder.add(bx(b - a, h, GRADAS.fondo, hormigon, (a + b) / 2, h / 2, -d - GRADAS.fondo / 2));
        holder.add(bx(b - a, 0.04, 0.06, borde, (a + b) / 2, h + 0.02, -d - 0.03));
        holder.rotation.y = rot;
        g.add(holder);
      }
      // People: one every 0,55 m, sitting, facing the cage (the sanctuary's own people sit in the front rows: escena).
      for (let x = -largo / 2 + 1; x < largo / 2 - 1; x += 0.55) {
        if (side === 3 && Math.abs(x) < P + 0.3) continue;
        if (i < 2 && Math.abs(x) < 7) continue;
        if ((Math.floor(x * 3.1) + i * 7 + side * 3) % 5 === 0) {
          // An empty seat.
          const m = new THREE.Matrix4().makeRotationY(rot).setPosition(new THREE.Vector3(x, h + 0.2, -d - GRADAS.fondo / 2).applyAxisAngle(THREE.Object3D.DEFAULT_UP, rot));
          const s = bx(0.45, 0.4, 0.45, butaca, 0, 0, 0);
          s.applyMatrix4(m);
          g.add(s);
          continue;
        }
        const m = new THREE.Matrix4();
        const p = new THREE.Vector3(x, h + 0.55, -d - GRADAS.fondo / 2).applyAxisAngle(THREE.Object3D.DEFAULT_UP, rot);
        m.makeRotationY(rot);
        m.setPosition(p);
        people.push(m);
        colors.push(new THREE.Color(pal[(Math.floor(x * 7) + i * 3 + side) % pal.length]!));
      }
    }
  }
  const body = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 1.1, 0.28), new THREE.MeshStandardMaterial({ roughness: 0.9 }), people.length);
  const head = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.24, 0.22), new THREE.MeshStandardMaterial({ roughness: 0.8 }), people.length);
  people.forEach((m, i) => {
    body.setMatrixAt(i, m);
    body.setColorAt(i, colors[i]!);
    const hm = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.68, 0));
    head.setMatrixAt(i, hm);
    head.setColorAt(i, new THREE.Color(skin[i % skin.length]!));
  });
  g.add(body, head);
  return g;
}

/** A square box truss over the cage at 11 m with par cans pointing down. */
function armadura(): THREE.Group {
  const g = new THREE.Group();
  const al = std(0xc9ccd2, { metalness: 0.85, roughness: 0.3 });
  const S = 8;
  for (const [x, z, rot] of [
    [0, -S, 0],
    [0, S, 0],
    [-S, 0, Math.PI / 2],
    [S, 0, Math.PI / 2],
  ] as const) {
    const t = new THREE.Group();
    for (const dy of [0, 0.4]) for (const dz of [-0.2, 0.2]) t.add(cyl(0.025, 0.025, 2 * S, al, 0, dy, dz, 6).rotateZ(Math.PI / 2));
    for (let i = -S; i <= S; i += 0.8) t.add(bx(0.02, 0.4, 0.4, al, i, 0.2, 0));
    // Lights hanging from it, looking at the cage.
    for (let i = -S + 1; i < S; i += 1.6) {
      const l = cyl(0.12, 0.09, 0.3, std(0x111111), i, -0.2, 0, 10);
      t.add(l);
      const lente = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      lente.position.set(i, -0.36, 0);
      lente.rotation.x = Math.PI / 2;
      t.add(lente);
    }
    t.position.set(x, 11, z);
    t.rotation.y = rot;
    g.add(t);
  }
  return g;
}

// --- The restaurant --------------------------------------------------------------------------------------------------
/** Room x −12..12, z −9..9, 4,2 m high; its door on the west wall (to the arena). The kitchen-bar in the middle. */
export const SALA = { x0: -12, x1: 12, z0: -9, z1: 9, alto: 4.2, puerta: { x: -12, z: 0 } } as const;
/** The counter's outer half sizes and its band (the bar top), m; the kitchen inside; its staff gap at +X. */
export const ISLA = { hx: 4.4, hz: 2.6, banda: 0.75, esquina: 1.0, hueco: { z0: -0.5, z1: 0.5 } } as const;
export const MESAS = [
  [-8.5, -6], [-8.5, 6], [-5.5, -6.8], [-5.5, 6.8], [-2, -7], [-2, 7], [2, -7], [2, 7], [5.5, -6.8], [5.5, 6.8], [8.8, -5.8], [8.8, 5.8], [9.6, -2.2], [9.6, 2.2],
] as const;

/** Is (x, z) inside the counter's rounded rectangle grown by `m`? */
export function enIsla(x: number, z: number, m = 0): boolean {
  const hx = ISLA.hx + m;
  const hz = ISLA.hz + m;
  const rr = ISLA.esquina + m;
  const qx = Math.abs(x) - (hx - rr);
  const qz = Math.abs(z) - (hz - rr);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - rr < 0;
}

function isla2d(hx: number, hz: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-hx + r, -hz);
  s.lineTo(hx - r, -hz);
  s.quadraticCurveTo(hx, -hz, hx, -hz + r);
  s.lineTo(hx, hz - r);
  s.quadraticCurveTo(hx, hz, hx - r, hz);
  s.lineTo(-hx + r, hz);
  s.quadraticCurveTo(-hx, hz, -hx, hz - r);
  s.lineTo(-hx, -hz + r);
  s.quadraticCurveTo(-hx, -hz, -hx + r, -hz);
  return s;
}

function anillo(hx: number, hz: number, r: number, banda: number, h: number, m: THREE.Material, y: number): THREE.Mesh {
  const s = isla2d(hx, hz, r);
  s.holes.push(isla2d(hx - banda, hz - banda, Math.max(0.05, r - banda)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.y = y;
  return mesh;
}

/** `ventanales`: drawn inside the Casa Santuario's first floor (Berón 2026-12-18): no walls, ceiling or arched windows of
 * its own (the building's glass facades and ceiling stand round it), no shelving against the glass, no ambient light. */
export function restaurante(o: { readonly ventanales?: boolean } = {}): THREE.Group {
  const g = new THREE.Group();
  g.name = "restaurante";
  const W = SALA.x1 - SALA.x0;
  const D = SALA.z1 - SALA.z0;
  // Floor: herringbone oak, with the marble band and brass inlay round the island.
  const espiga = lienzo(512, 512, (c, w, h) => {
    c.fillStyle = "#8a6a48";
    c.fillRect(0, 0, w, h);
    const L = 96;
    const T = 24;
    for (let y = -L; y < h + L; y += T)
      for (let x = -L; x < w + L; x += 2 * T) {
        for (const s of [1, -1]) {
          c.save();
          c.translate(x + (s > 0 ? 0 : T), y);
          c.rotate((s * Math.PI) / 4);
          const tone = 120 + ((x * 7 + y * 13) % 40);
          c.fillStyle = `rgb(${tone + 30},${tone},${tone - 40})`;
          c.fillRect(0, 0, L, T - 2);
          c.restore();
        }
      }
  });
  espiga.wrapS = espiga.wrapT = THREE.RepeatWrapping;
  espiga.repeat.set(W / 3, D / 3);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0xffffff, { map: espiga, roughness: 0.55 }));
  suelo.rotation.x = -Math.PI / 2;
  g.add(suelo);
  const marmol = std(0xf1ede4, { roughness: 0.25 });
  const laton = std(0xb08a4a, { metalness: 0.9, roughness: 0.3 });
  const banda = new THREE.Mesh(new THREE.ShapeGeometry((() => {
    const s = isla2d(ISLA.hx + 1.6, ISLA.hz + 1.6, ISLA.esquina + 1.6);
    s.holes.push(isla2d(ISLA.hx, ISLA.hz, ISLA.esquina));
    return s;
  })(), 12), marmol);
  banda.rotation.x = -Math.PI / 2;
  banda.position.y = 0.005;
  g.add(banda);
  for (const m of [1.55, 0.9]) {
    const l = anillo(ISLA.hx + m + 0.02, ISLA.hz + m + 0.02, ISLA.esquina + m, 0.03, 0.004, laton, 0.006);
    g.add(l);
  }
  // Walls (cream plaster), ceiling with the dark island and cove light.
  const yeso = std(0xefe6d6, { roughness: 0.9 });
  if (!o.ventanales) g.add(bx(W, SALA.alto, 0.2, yeso, 0, SALA.alto / 2, SALA.z0), bx(W, SALA.alto, 0.2, yeso, 0, SALA.alto / 2, SALA.z1), bx(0.2, SALA.alto, D, yeso, SALA.x1, SALA.alto / 2, 0));
  if (!o.ventanales) g.add(bx(0.2, SALA.alto, D / 2 - 0.8, yeso, SALA.x0, SALA.alto / 2, -(D / 4 + 0.4)), bx(0.2, SALA.alto, D / 2 - 0.8, yeso, SALA.x0, SALA.alto / 2, D / 4 + 0.4), bx(0.2, SALA.alto - 2.3, 1.6, yeso, SALA.x0, 2.3 + (SALA.alto - 2.3) / 2, 0));
  if (!o.ventanales) g.add(bx(W, 0.2, D, yeso, 0, SALA.alto, 0));
  const techoIsla = anillo(ISLA.hx + 0.6, ISLA.hz + 0.6, ISLA.esquina + 0.6, ISLA.hx + 0.6, 0.35, std(0x1c2233, { roughness: 0.6 }), SALA.alto - 0.55);
  g.add(techoIsla);
  g.add(anillo(ISLA.hx + 0.62, ISLA.hz + 0.62, ISLA.esquina + 0.62, 0.04, 0.35, laton, SALA.alto - 0.55));
  const cove = anillo(ISLA.hx + 0.9, ISLA.hz + 0.9, ISLA.esquina + 0.9, 0.12, 0.02, new THREE.MeshBasicMaterial({ color: 0xfff1d0 }), SALA.alto - 0.08);
  g.add(cove);
  // The extraction hood over the cooking line, inside the ceiling island (stainless).
  const inox = std(0xc9ccd0, { metalness: 0.85, roughness: 0.3 });
  g.add(bx(4.2, 0.35, 1.4, inox, 0, SALA.alto - 0.75, 0));

  // The counter: fluted oak front, brass kick, marble top with a rounded edge.
  const roble = std(0xc9a27a, { roughness: 0.6 });
  const estriado = lienzo(256, 64, (c, w, h) => {
    for (let x = 0; x < w; x += 8) {
      const gr = c.createLinearGradient(x, 0, x + 8, 0);
      gr.addColorStop(0, "#a98157");
      gr.addColorStop(0.5, "#e2c39a");
      gr.addColorStop(1, "#a98157");
      c.fillStyle = gr;
      c.fillRect(x, 0, 8, h);
    }
  });
  estriado.wrapS = THREE.RepeatWrapping;
  estriado.repeat.set(20, 1);
  g.add(anillo(ISLA.hx - 0.05, ISLA.hz - 0.05, ISLA.esquina - 0.05, ISLA.banda - 0.1, 1.0, std(0xffffff, { map: estriado, roughness: 0.6 }), 0.12));
  g.add(anillo(ISLA.hx - 0.02, ISLA.hz - 0.02, ISLA.esquina - 0.02, ISLA.banda - 0.1, 0.12, laton, 0));
  g.add(anillo(ISLA.hx + 0.08, ISLA.hz + 0.08, ISLA.esquina + 0.08, ISLA.banda + 0.05, 0.06, marmol, 1.12));
  g.add(anillo(ISLA.hx + 0.1, ISLA.hz + 0.1, ISLA.esquina + 0.1, 0.04, 0.03, laton, 1.1));

  // The kitchen inside (ours, real equipment): the cooking line with induction and a plancha under the hood, a combi
  // oven, a salamander, refrigerated drawers, prep counter, sink, the pass with heat lamps toward the counter.
  const cocina = new THREE.Group();
  cocina.add(bx(3.6, 0.9, 0.8, inox, 0, 0.45, 0));
  for (let i = 0; i < 4; i++) cocina.add(bx(0.55, 0.01, 0.55, std(0x0b0b0d, { roughness: 0.15 }), -1.4 + i * 0.6, 0.905, 0));
  cocina.add(bx(0.9, 0.02, 0.7, std(0x55585c, { metalness: 0.9, roughness: 0.4 }), 1.3, 0.91, 0));
  cocina.add(bx(0.9, 0.5, 0.45, inox, -1.3, 1.5, 0.15));
  cocina.add(bx(0.95, 1.6, 0.9, inox, -2.3, 0.8, 0.2), bx(0.6, 0.45, 0.02, std(0x111418, { emissive: 0x331100, emissiveIntensity: 0.4 }), -2.3, 1.0, 0.66));
  // Pots and pans on the line.
  for (const [x, r, h] of [[-1.4, 0.16, 0.18], [-0.8, 0.13, 0.12], [-0.2, 0.18, 0.08]] as const) cocina.add(cyl(r, r, h, inox, x, 0.92 + h / 2, 0, 16));
  // Back counters along the inner band: prep and drawers, a sink.
  const bajo = std(0xb8bcc2, { metalness: 0.8, roughness: 0.35 });
  for (const s of [-1, 1]) {
    cocina.add(bx(5.4, 0.9, 0.6, bajo, 0, 0.45, s * (ISLA.hz - ISLA.banda - 0.45)));
    for (let i = 0; i < 6; i++) cocina.add(bx(0.8, 0.02, 0.02, std(0x333333), -2.2 + i * 0.88, 0.6, s * (ISLA.hz - ISLA.banda - 0.45) - s * 0.31));
  }
  cocina.add(bx(0.6, 0.2, 0.45, std(0x8a8e94, { metalness: 0.9, roughness: 0.2 }), 2.0, 0.85, -(ISLA.hz - ISLA.banda - 0.45)));
  // Heat lamps over the pass.
  for (let i = 0; i < 3; i++) {
    const l = cyl(0.08, 0.12, 0.15, laton, -1 + i, 2.05, ISLA.hz - ISLA.banda - 0.45, 12);
    cocina.add(l, cyl(0.004, 0.004, 1.9, std(0x222222), -1 + i, 3.0, ISLA.hz - ISLA.banda - 0.45, 4));
  }
  g.add(cocina);

  // The hanging rack: brass poles from the ceiling island, two glass shelves full of glasses and decanters, tube lights.
  const vidrio = new THREE.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1 });
  const rack = new THREE.Group();
  const RX = ISLA.hx - 0.4;
  const RZ = ISLA.hz - 0.4;
  for (const y of [2.05, 2.6]) {
    rack.add(anillo(RX, RZ, Math.max(0.1, ISLA.esquina - 0.4), 0.35, 0.02, vidrio, y));
    rack.add(anillo(RX + 0.02, RZ + 0.02, Math.max(0.1, ISLA.esquina - 0.38), 0.03, 0.04, laton, y - 0.01));
  }
  for (let k = 0; k < 16; k++) {
    const t = k / 16;
    const per = 2 * (2 * RX + 2 * RZ);
    let d = t * per;
    let x: number;
    let z: number;
    if (d < 2 * RX) [x, z] = [-RX + d, -RZ];
    else if ((d -= 2 * RX) < 2 * RZ) [x, z] = [RX, -RZ + d];
    else if ((d -= 2 * RZ) < 2 * RX) [x, z] = [RX - d, RZ];
    else [x, z] = [-RX, RZ - (d - 2 * RX)];
    rack.add(cyl(0.012, 0.012, SALA.alto - 0.55 - 1.9, laton, x, 1.9 + (SALA.alto - 0.55 - 1.9) / 2, z, 6));
  }
  // Glasses and bottles on the shelves.
  for (let k = 0; k < 70; k++) {
    const a = (k / 70) * Math.PI * 2;
    const x = Math.cos(a) * (RX - 0.15);
    const z = Math.sin(a) * (RZ - 0.15);
    const y = k % 2 ? 2.07 : 2.62;
    if (k % 7 === 0) rack.add(cyl(0.04, 0.045, 0.3, std(k % 3 ? 0x2d5a2a : 0x6b2b12, { roughness: 0.2, transparent: true, opacity: 0.85 }), x, y + 0.15, z, 8));
    else rack.add(cyl(0.035, 0.025, 0.12, vidrio, x, y + 0.06, z, 8));
  }
  // The tube lights at the four corners.
  for (const [x, z] of [[-RX, -RZ], [RX, -RZ], [RX, RZ], [-RX, RZ]] as const) rack.add(cyl(0.06, 0.06, 1.3, new THREE.MeshBasicMaterial({ color: 0xffe9b8 }), x, 2.4, z, 12));
  g.add(rack);

  // Bar stools: blue velvet with studs, black legs, round the counter (60 cm apart).
  const terciopelo = std(0x1f2f6b, { roughness: 0.95 });
  const pata = std(0x111111);
  const taburetes = new THREE.Group();
  const per = (n: number) => n;
  for (const s of [-1, 1]) {
    for (let x = -ISLA.hx + 1.1; x <= ISLA.hx - 1.1; x += per(0.62)) taburetes.add(taburete(terciopelo, pata, x, s * (ISLA.hz + 0.55), s > 0 ? Math.PI : 0));
    for (let z = -ISLA.hz + 1.1; z <= ISLA.hz - 1.1; z += 0.62) if (s < 0) taburetes.add(taburete(terciopelo, pata, s * (ISLA.hx + 0.55), z, Math.PI / 2));
  }
  g.add(taburetes);

  // Dining: round tables with white cloths, set; velvet armchairs (terracotta and green).
  const mantel = std(0xfafafa, { roughness: 0.95 });
  const sillas = [std(0xb4532a, { roughness: 0.95 }), std(0x2f4a3a, { roughness: 0.95 })];
  MESAS.forEach(([x, z], i) => {
    const t = new THREE.Group();
    t.add(cyl(0.48, 0.52, 0.72, mantel, 0, 0.36, 0, 24));
    t.add(cyl(0.49, 0.49, 0.03, mantel, 0, 0.735, 0, 24));
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.4;
      t.add(cyl(0.13, 0.13, 0.015, std(0xffffff, { roughness: 0.3 }), Math.cos(a) * 0.3, 0.76, Math.sin(a) * 0.3, 18));
      t.add(cyl(0.035, 0.012, 0.1, vidrio, Math.cos(a) * 0.36 + 0.1, 0.85, Math.sin(a) * 0.36, 10));
      t.add(cyl(0.004, 0.004, 0.08, vidrio, Math.cos(a) * 0.36 + 0.1, 0.78, Math.sin(a) * 0.36, 4));
      const sl = sillon(sillas[(i + k) % 2]!, Math.cos(a) * 0.85, Math.sin(a) * 0.85);
      sl.rotation.y = -a - Math.PI / 2;
      t.add(sl);
    }
    t.position.set(x, 0, z);
    g.add(t);
  });
  // Pendant lamps: navy cones over the tables of the window side, glass globes over the rest.
  MESAS.forEach(([x, z], i) => {
    const cable = cyl(0.004, 0.004, 1.6, pata, x, SALA.alto - 0.8, z, 4);
    const pant = i % 2 ? cyl(0.06, 0.3, 0.16, std(0x1f2f6b, { roughness: 0.7 }), x, SALA.alto - 1.68, z, 18) : new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.6, emissive: 0xffe0a0, emissiveIntensity: 0.6 }));
    if (!(pant instanceof THREE.Mesh && pant.geometry instanceof THREE.CylinderGeometry)) pant.position.set(x, SALA.alto - 1.7, z);
    g.add(cable, pant);
  });
  // Arched windows of black steel on the south wall.
  const acero = std(0x1a1a1a, { metalness: 0.5, roughness: 0.4 });
  for (let i = 0; i < (o.ventanales ? 0 : 4); i++) {
    const x = -7.5 + i * 5;
    const w = new THREE.Group();
    w.add(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ color: 0xd8e4ea })).translateY(1.9));
    const arco = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0xd8e4ea }));
    arco.position.y = 3.2;
    w.add(arco);
    for (const dx of [-0.75, -0.25, 0.25, 0.75]) w.add(bx(0.04, 2.6, 0.04, acero, dx, 1.9, 0.01));
    for (const dy of [0.6, 1.5, 2.4, 3.2]) w.add(bx(1.5, 0.04, 0.04, acero, 0, dy, 0.01));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.025, 6, 24, Math.PI), acero);
    ring.position.y = 3.2;
    w.add(ring);
    w.position.set(x, 0, SALA.z1 - 0.12);
    w.rotation.y = Math.PI;
    g.add(w);
  }
  // Wood shelving with blue-and-white porcelain on the north wall.
  const estante = new THREE.Group();
  const madera = std(0xd8b98d, { roughness: 0.7 });
  for (let i = 0; i < (o.ventanales ? 0 : 6); i++) {
    const x = -9 + i * 3.6;
    for (const y of [0.9, 1.6, 2.3, 3.0]) estante.add(bx(3.2, 0.04, 0.4, madera, x, y, SALA.z0 + 0.3));
    for (const dx of [-1.6, 1.6]) estante.add(bx(0.05, 3.2, 0.4, madera, x + dx, 1.9, SALA.z0 + 0.3));
    for (let k = 0; k < 6; k++) {
      const y = [0.9, 1.6, 2.3, 3.0][k % 4]!;
      const v = cyl(0.08, 0.1, 0.3, std(0xf4f6fb, { roughness: 0.3 }), x - 1.2 + k * 0.48, y + 0.17, SALA.z0 + 0.3, 14);
      estante.add(v, cyl(0.081, 0.101, 0.08, std(0x243e8a, { roughness: 0.3 }), x - 1.2 + k * 0.48, y + 0.17, SALA.z0 + 0.3, 14));
    }
  }
  g.add(estante);
  // Two olive trees in pots.
  for (const [x, z] of [[10.8, -7.8], [10.8, 7.8]] as const) {
    g.add(cyl(0.3, 0.25, 0.5, std(0xd9cdb8), x, 0.25, z, 14), cyl(0.04, 0.05, 1.2, std(0x5b4636), x, 1.1, z, 6));
    const copa = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), std(0x5f7d4a, { roughness: 0.9 }));
    copa.position.set(x, 1.9, z);
    copa.scale.y = 1.2;
    g.add(copa);
  }
  // Light: warm, soft.
  if (!o.ventanales) g.add(new THREE.HemisphereLight(0xfff3e0, 0x6b5a48, 0.9));
  const c1 = new THREE.PointLight(0xffe2b0, 25, 14, 1.4);
  c1.position.set(0, 3.4, 0);
  const c2 = new THREE.PointLight(0xffe2b0, 18, 14, 1.4);
  c2.position.set(-7, 3.3, 0);
  const c3 = new THREE.PointLight(0xffe2b0, 18, 14, 1.4);
  c3.position.set(7.5, 3.3, 0);
  g.add(c1, c2, c3);
  return g;
}

function taburete(seat: THREE.Material, leg: THREE.Material, x: number, z: number, rotY: number): THREE.Group {
  const t = new THREE.Group();
  t.add(bx(0.46, 0.1, 0.44, seat, 0, 0.78, 0), bx(0.46, 0.38, 0.08, seat, 0, 1.0, -0.2));
  for (const sx of [-0.19, 0.19]) for (const sz of [-0.18, 0.18]) t.add(bx(0.035, 0.75, 0.035, leg, sx, 0.375, sz));
  t.add(bx(0.4, 0.02, 0.02, leg, 0, 0.3, 0.18));
  t.position.set(x, 0, z);
  t.rotation.y = rotY;
  return t;
}

function sillon(m: THREE.Material, x: number, z: number): THREE.Group {
  const s = new THREE.Group();
  s.add(bx(0.6, 0.14, 0.55, m, 0, 0.45, 0), bx(0.62, 0.5, 0.14, m, 0, 0.75, -0.24));
  for (const sx of [-0.29, 0.29]) s.add(bx(0.08, 0.28, 0.5, m, sx, 0.62, -0.02));
  for (const sx of [-0.25, 0.25]) for (const sz of [-0.22, 0.22]) s.add(bx(0.04, 0.38, 0.04, std(0x2a1e15), sx, 0.19, sz));
  s.position.set(x, 0, z);
  return s;
}
