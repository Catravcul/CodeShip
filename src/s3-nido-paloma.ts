import * as THREE from "three";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { CuerpoEsculpido } from "./adapters/three/esculpido";
import { PALOMA_BRAVIA } from "@modules/fauna/data/morfologia/guardianes";
import { ESCULTURA_PALOMA, GIROS_PALOMA_POSADA, conGiros } from "@modules/fauna/data/morfologia/esculturas";
import { pose } from "@modules/fauna/data/morfologia/gestos";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { faseEn, kDeReloj } from "@modules/fauna/domain/vientre";
import { FASES_PALOMA, NIDO_PALOMA, PALOMA_REAL, RELOJ_PALOMA, pichonPaloma, type FaseNido } from "@modules/aerial-sanctuary/data/emblemas-segunda-parte";

/**
 * T128 (B1): EL VIENTRE DE LA PALOMA BRAVÍA, el nido de una cornisa de la isla (data/emblemas-segunda-parte.ts): un risco
 * de basalto en la orilla, junto a la paloma adulta, con un hueco (el vientre) a la altura de su repisa; en el hueco, el
 * nido de ramitas con el huevo (~30 m, ×776). Con su reloj (`RELOJ_PALOMA`): el huevo; la grieta del picado; nace y sale
 * del nido a la repisa; crece fuera (con plumón amarillo, luego con el plumaje de la bravía) hasta 256 m; y vuela.
 */
const BASALTO = 0x4a4846;
/** The squab's down (nuestro: a sparse yellow down over its pink skin) and, half grown, its first plumage. */
const ESCULTURA_PICHON = {
  ...ESCULTURA_PALOMA,
  id: "pichon-paloma",
  materiales: {
    ...ESCULTURA_PALOMA.materiales,
    plumas: { color: 0xe4cf8a, vientre: 0xe8b8a8, rugosidad: 0.95, textura: "plumas" as const },
    cuello: { color: 0xe0c890, rugosidad: 0.95, textura: "plumas" as const },
    cabeza: { color: 0xdcaa9c, rugosidad: 0.9 },
    ala: { color: 0xdcc488, rugosidad: 0.95, textura: "plumas" as const },
    cola: { color: 0xdcc488, rugosidad: 0.95, textura: "plumas" as const, dobleCara: true },
    patas: { color: 0xd88a80, rugosidad: 0.7 },
  },
};

/** A rough rock block: a box whose vertices are jittered (nuestro). */
function roca(w: number, h: number, d: number, semilla: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d, 6, 4, 6);
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = Math.min(w, h, d) * 0.06;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const r = Math.sin(x * 0.031 + semilla) * Math.cos(z * 0.027 + y * 0.019 + semilla * 2);
    p.setXYZ(i, x + r * n, y + Math.sin(x * 0.02 + z * 0.03 + semilla) * n * 0.6, z + r * n * 0.8);
  }
  g.computeVertexNormals();
  return g;
}

export class NidoPaloma {
  readonly root = new THREE.Group();
  fase: FaseNido = FASES_PALOMA[0]!;
  k = 0;
  private readonly huevo: THREE.Mesh;
  private readonly grieta: THREE.Group;
  private readonly cascaras: THREE.Group;
  private readonly pichon: { f: FiguraMorfologica; cuerpo: CuerpoEsculpido };
  private readonly joven: { f: FiguraMorfologica; cuerpo: CuerpoEsculpido };
  /** Where the nest and the ledge's front are (local, m). */
  private readonly enNido: THREE.Vector3;
  private readonly enRepisa: THREE.Vector3;

  /** At `base` (the crag's foot, its front toward `rumbo`). */
  constructor(base: THREE.Vector3, rumbo: number) {
    const N = NIDO_PALOMA;
    this.root.name = "nido-paloma";
    this.root.position.copy(base);
    this.root.rotation.y = rumbo;
    const mat = new THREE.MeshStandardMaterial({ color: BASALTO, roughness: 1, flatShading: true });
    const W = N.roca.ancho;
    const F = N.roca.fondo;
    const H = N.roca.alto;
    const y0 = N.repisa.alto;
    const nW = N.nicho.ancho;
    const pilar = (W - nW) / 2;
    const add = (g: THREE.BufferGeometry, x: number, y: number, z: number, nombre: string): void => {
      const m = new THREE.Mesh(g, mat);
      m.position.set(x, y, z);
      m.name = nombre;
      m.receiveShadow = true;
      this.root.add(m);
    };
    // The crag's foot (to the ledge's height, sunk a little into the ground), its sides, its back and its roof over the hollow.
    add(roca(W, y0 + 40, F, 1), 0, (y0 - 40) / 2, 0, "cornisa-pie");
    for (const s of [-1, 1]) add(roca(pilar, H - y0, F, 2 + s), s * (nW / 2 + pilar / 2), y0 + (H - y0) / 2, 0, "cornisa-lado");
    add(roca(nW, N.nicho.alto, F - N.nicho.fondo, 5), 0, y0 + N.nicho.alto / 2, -N.nicho.fondo / 2, "cornisa-fondo");
    add(roca(nW + 20, H - y0 - N.nicho.alto, F, 6), 0, y0 + N.nicho.alto + (H - y0 - N.nicho.alto) / 2, 0, "cornisa-techo");
    // The ledge: a slab sticking out in front of the hollow, level with its floor.
    add(roca(N.repisa.ancho, 36, N.repisa.fondo, 7), 0, y0 - 18, F / 2 + N.repisa.fondo / 2 - 4, "cornisa-repisa");
    this.enNido = new THREE.Vector3(0, y0, F / 2 - N.nicho.fondo / 2);
    this.enRepisa = new THREE.Vector3(0, y0, F / 2 + N.repisa.fondo * 0.45);
    // The nest of twigs: a ring of crossed twigs round a shallow cup.
    const nido = new THREE.Group();
    nido.name = "nido-paloma-ramitas";
    nido.position.copy(this.enNido);
    const rama = new THREE.CylinderGeometry(1.6, 2, N.nidoR * 0.9, 5);
    rama.rotateZ(Math.PI / 2);
    const ramas = new THREE.InstancedMesh(rama, new THREE.MeshStandardMaterial({ color: 0x8a6a44, roughness: 1 }), 140);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < 140; i++) {
      const a = i * 2.39996;
      const r = N.nidoR * (0.45 + 0.5 * ((i * 0.618) % 1));
      q.setFromEuler(new THREE.Euler(0.25 * Math.sin(i * 1.3), a + Math.PI / 2 + 0.6 * Math.sin(i * 2.1), 0.15 * Math.cos(i * 0.7)));
      m4.compose(new THREE.Vector3(Math.cos(a) * r, 3 + 9 * ((i * 0.37) % 1) * (r / N.nidoR), Math.sin(a) * r), q, new THREE.Vector3(1, 1, 1));
      ramas.setMatrixAt(i, m4);
    }
    nido.add(ramas);
    const copa = new THREE.Mesh(new THREE.CircleGeometry(N.nidoR * 0.6, 24), new THREE.MeshStandardMaterial({ color: 0x6a5236, roughness: 1 }));
    copa.rotation.x = -Math.PI / 2;
    copa.position.y = 2.5;
    nido.add(copa);
    this.root.add(nido);
    // The egg (39 × 29 mm, ×776), white, lying in the nest; its crack when it pips; the two halves after hatching.
    const largoH = PALOMA_REAL.huevoM.value * ESCALA_EMBLEMA;
    const anchoH = largoH * (29 / 39);
    const blanco = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.55 });
    this.huevo = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), blanco);
    this.huevo.scale.set(anchoH, anchoH, largoH);
    this.huevo.position.copy(this.enNido).add(new THREE.Vector3(0, 4 + anchoH / 2, 0));
    this.huevo.name = "nido-paloma-huevo";
    this.root.add(this.huevo);
    this.grieta = new THREE.Group();
    const negro = new THREE.MeshBasicMaterial({ color: 0x2a2620 });
    for (let i = 0; i < 7; i++) {
      const g = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.11), negro);
      const a = -0.9 + i * 0.3;
      g.position.set(0.5 * Math.cos(a), 0.5 * Math.sin(a) * 0.98, 0.18 + (i % 2 ? 0.05 : -0.05));
      g.rotation.set(0, (i % 2 ? 1 : -1) * 0.6, a);
      this.grieta.add(g);
    }
    this.grieta.visible = false;
    this.huevo.add(this.grieta);
    this.cascaras = new THREE.Group();
    for (const s of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.55, side: THREE.DoubleSide }));
      c.scale.set(anchoH, anchoH * 0.9, largoH * 0.55);
      c.rotation.set(s > 0 ? Math.PI : 0.4, 0, s * 0.3);
      c.position.set(s * largoH * 0.45, 6 + (s > 0 ? anchoH * 0.45 : 0), s * 6);
      this.cascaras.add(c);
    }
    this.cascaras.position.copy(this.enNido);
    this.cascaras.visible = false;
    this.root.add(this.cascaras);
    // The squab (its down) and, half grown, the young dove (its plumage).
    const figura = (esc: typeof ESCULTURA_PALOMA, nombre: string): { f: FiguraMorfologica; cuerpo: CuerpoEsculpido } => {
      const f = new FiguraMorfologica(PALOMA_BRAVIA, { escala: ESCALA_EMBLEMA });
      f.root.name = nombre;
      f.root.visible = false;
      for (const m of f.mallas) m.castShadow = false;
      this.root.add(f.root);
      return { f, cuerpo: new CuerpoEsculpido(f, esc) };
    };
    this.pichon = figura(ESCULTURA_PICHON, "nido-paloma-pichon");
    this.joven = figura(ESCULTURA_PALOMA, "nido-paloma-joven");
  }

  update(t: number): void {
    this.k = kDeReloj(RELOJ_PALOMA, t);
    const { fase, u } = faseEn(FASES_PALOMA, this.k);
    this.fase = fase;
    const enHuevo = fase.lugar === "vientre";
    this.huevo.visible = enHuevo;
    this.grieta.visible = fase.id === "picado";
    // It rocks a little while the squab pips (nuestro).
    this.huevo.rotation.z = fase.id === "picado" ? 0.12 * Math.sin(t * 7) * u : 0;
    this.cascaras.visible = fase.id === "nace" || (fase.id === "pichon" && u < 0.15);
    const p = pichonPaloma(this.k);
    const adulto = PALOMA_BRAVIA.largo.valor * ESCALA_EMBLEMA;
    // The down until it is half grown; then its plumage.
    const plumado = p.largo > 0.55 * adulto;
    for (const [fig, ve] of [[this.pichon, p.visible && !plumado], [this.joven, p.visible && plumado]] as const) {
      fig.f.root.visible = ve;
      if (!ve) continue;
      // Its root's scale is its length in m (FiguraMorfologica).
      fig.f.root.scale.setScalar(p.largo);
      const at = this.enNido.clone().lerp(this.enRepisa, p.camino);
      // Flying off: up and out over the shore.
      at.y += p.vuelo * 420;
      at.z += p.vuelo * 700;
      fig.f.root.position.copy(at);
      fig.f.root.rotation.y = 0;
      if (p.vuelo > 0) fig.f.animar("volar", t);
      else if (fase.id === "nace") fig.f.animar("andar", t, 0.6);
      else fig.f.aplicar(conGiros(pose(PALOMA_BRAVIA, "calma", t), GIROS_PALOMA_POSADA), t);
      fig.cuerpo.update();
    }
  }
}
