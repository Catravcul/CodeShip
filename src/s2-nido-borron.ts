import * as THREE from "three";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { CuerpoEsculpido } from "./adapters/three/esculpido";
import { PEZ_BORRON } from "@modules/fauna/data/morfologia/guardianes";
import { ESCULTURA_BORRON } from "@modules/fauna/data/morfologia/esculturas";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { faseEn, kDeReloj } from "@modules/fauna/domain/vientre";
import { BORRON_REAL, FASES_BORRON, NIDO_BORRON, RELOJ_BORRON, larvasBorron, type FaseNido } from "@modules/aerial-sanctuary/data/emblemas-segunda-parte";

/**
 * T128 (B3): EL VIENTRE DEL PEZ BORRÓN, el nido del fondo de la fosa (data/emblemas-segunda-parte.ts): un montón de miles
 * de huevos rosados (~3 m cada uno, ×776) sobre el sedimento, junto al flanco del adulto que lo guarda (como los nidos de
 * Psychrolutes phrictus, Drazen et al. 2003). Con su reloj (`RELOJ_BORRON`): los huevos; eclosionan (palidecen y se
 * mueven); las larvas salen nadando hacia arriba y se dispersan; la del emblema se queda y crece fuera, flotando junto
 * al nido, hasta la talla del adulto. Luego el ciclo vuelve a empezar.
 */
const LARVAS = 36;

export class NidoBorron {
  readonly root = new THREE.Group();
  /** La fase que se ve y el reloj del vientre (para la prueba). */
  fase: FaseNido = FASES_BORRON[0]!;
  k = 0;
  private moviendo = false;
  private readonly huevos: THREE.InstancedMesh;
  private readonly huevoMat: THREE.MeshStandardMaterial;
  private readonly base: THREE.Matrix4[] = [];
  private readonly larvas: THREE.InstancedMesh;
  private readonly larvaMat: THREE.MeshStandardMaterial;
  private readonly cria: { f: FiguraMorfologica; cuerpo: CuerpoEsculpido };
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly e = new THREE.Euler();
  private readonly mz = new THREE.Matrix4();

  constructor(private readonly suelo: (x: number, z: number) => number) {
    const N = NIDO_BORRON;
    this.root.name = "nido-borron";
    this.root.position.set(N.x, suelo(N.x, N.z), N.z);
    // El hoyo en el sedimento, más claro.
    const hoyo = new THREE.Mesh(new THREE.CircleGeometry(N.r * 1.25, 40), new THREE.MeshStandardMaterial({ color: 0x8a8478, roughness: 1 }));
    hoyo.rotation.x = -Math.PI / 2;
    hoyo.position.y = 0.4;
    this.root.add(hoyo);
    // Los huevos, en una cúpula aplastada (la piel del montón: lo de dentro no se ve).
    const rh = N.huevoM / 2;
    this.huevoMat = new THREE.MeshStandardMaterial({ color: 0xf2a6b2, roughness: 0.45, emissive: 0x3a1418, emissiveIntensity: 0.6 });
    this.huevos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(rh, 1), this.huevoMat, N.huevos);
    this.huevos.name = "nido-borron-huevos";
    const oro = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N.huevos; i++) {
      const y = 1 - i / (N.huevos - 1);
      const rr = Math.sqrt(1 - y * y);
      const a = i * oro;
      const j = 1 + 0.04 * Math.sin(i * 12.9898);
      this.v.set(Math.cos(a) * rr * N.r * j, y * N.r * 0.42 + rh, Math.sin(a) * rr * N.r * j);
      this.m.compose(this.v, this.q.identity(), this.s.setScalar(1));
      this.base.push(this.m.clone());
      this.huevos.setMatrixAt(i, this.m);
    }
    this.root.add(this.huevos);
    // Las larvas que salen nadando: renacuajos rosados de ~8 m.
    const largoLarva = BORRON_REAL.larvaM.value * ESCALA_EMBLEMA;
    const g = new THREE.CapsuleGeometry(largoLarva * 0.16, largoLarva * 0.6, 3, 8);
    g.rotateX(Math.PI / 2);
    this.larvaMat = new THREE.MeshStandardMaterial({ color: 0xf0c0c4, roughness: 0.5, transparent: true, emissive: 0x2a1014, emissiveIntensity: 0.8 });
    this.larvas = new THREE.InstancedMesh(g, this.larvaMat, LARVAS);
    this.larvas.name = "nido-borron-larvas";
    this.larvas.visible = false;
    this.root.add(this.larvas);
    // La del emblema: la cría que sale y crece fuera (su figura, esculpida como el adulto).
    const f = new FiguraMorfologica(PEZ_BORRON, { escala: ESCALA_EMBLEMA });
    f.root.name = "nido-borron-cria";
    f.root.visible = false;
    this.cria = { f, cuerpo: new CuerpoEsculpido(f, ESCULTURA_BORRON) };
    this.root.add(f.root);
  }

  /** El objeto del eco (la cría, cuando está fuera). */
  get criaRoot(): THREE.Object3D {
    return this.cria.f.root;
  }

  update(t: number): void {
    const N = NIDO_BORRON;
    this.k = kDeReloj(RELOJ_BORRON, t);
    const { fase, u } = faseEn(FASES_BORRON, this.k);
    this.fase = fase;
    // Los huevos: rosados; al eclosionar palidecen y se mueven; después quedan las cáscaras vacías, que se deshacen.
    const ecl = fase.id === "eclosion";
    const vacio = fase.id === "sale" || fase.id === "crece";
    const deshace = fase.id === "crece" ? Math.min(1, u * 8) : 0;
    this.huevos.visible = deshace < 1;
    this.huevoMat.color.setHex(vacio ? 0xe8dcd8 : ecl ? 0xf2c0c4 : 0xf2a6b2);
    this.huevoMat.opacity = 1 - deshace;
    this.huevoMat.transparent = deshace > 0;
    if (ecl || this.moviendo) {
      for (let i = 0; i < N.huevos; i++) {
        this.m.copy(this.base[i]!);
        if (ecl) this.m.multiply(this.mz.makeRotationZ(0.35 * Math.sin(t * 9 + i * 1.7)));
        this.huevos.setMatrixAt(i, this.m);
      }
      this.huevos.instanceMatrix.needsUpdate = true;
      this.moviendo = ecl;
    }
    // Las larvas: suben del nido y se abren en abanico; se pierden en el agua.
    const lv = larvasBorron(this.k);
    this.larvas.visible = lv.sube > 0 && lv.hermanas > 0;
    if (this.larvas.visible) {
      this.larvaMat.opacity = lv.hermanas;
      for (let i = 0; i < LARVAS; i++) {
        const a = (i / LARVAS) * Math.PI * 2 + 0.3 * Math.sin(i * 3.1);
        const r = (0.3 + 0.7 * ((i * 0.618) % 1)) * N.r * (0.4 + 2.6 * lv.sube);
        const y = N.r * 0.45 + lv.sube * (60 + 90 * ((i * 0.37) % 1)) + 2 * Math.sin(t * 3 + i);
        this.v.set(Math.cos(a) * r, y, Math.sin(a) * r);
        // Nadan hacia fuera y arriba, coleando.
        this.e.set(-0.6, Math.atan2(Math.cos(a), Math.sin(a)) + 0.3 * Math.sin(t * 6 + i), 0, "YXZ");
        this.q.setFromEuler(this.e);
        this.m.compose(this.v, this.q, this.s.setScalar(1));
        this.larvas.setMatrixAt(i, this.m);
      }
      this.larvas.instanceMatrix.needsUpdate = true;
    }
    // La cría del emblema: sale con las demás y se queda, flotando despacio alrededor del nido mientras crece.
    const { f, cuerpo } = this.cria;
    f.root.visible = lv.sube > 0;
    if (!f.root.visible) return;
    const largo = lv.largo;
    // Its root's scale is its length in m (FiguraMorfologica).
    f.root.scale.setScalar(largo);
    const giro = 0.02 * t;
    const radio = N.r + 0.6 * largo + 10;
    const alto = fase.id === "sale" ? N.r * 0.45 + 40 * lv.sube : N.r * 0.45 + 30 + 0.12 * largo;
    const x = Math.cos(giro) * radio * Math.min(1, lv.sube + 0.3);
    const z = Math.sin(giro) * radio * Math.min(1, lv.sube + 0.3);
    f.root.position.set(x, alto + this.suelo(N.x + x, N.z + z) - this.root.position.y, z);
    // Mira hacia donde nada (la tangente del círculo).
    f.root.rotation.y = Math.atan2(-Math.sin(giro), Math.cos(giro));
    f.animar("nadar", t);
    cuerpo.update();
  }
}
