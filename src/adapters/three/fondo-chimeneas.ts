import * as THREE from "three";

/**
 * O6 (Berón 2026-12-16 17:37: «las fosas termales y volcán están hechas a escala?»): el campo de chimeneas negras del
 * fondo, a la escala de las reales (data/fondo-hadal.ts `FOSA.chimeneas`, `CHIMENEAS_HADAL`): como las de E2 en la dorsal
 * de Escocia del Este (hasta 15 m; Rogers et al. 2012) alrededor de una torre de 40 m como Godzilla (licencia).
 *
 * Cada chimenea: una torre de sulfuros que se estrecha hacia arriba, con repisas (los «flanges» bajo los que se junta
 * el fluido caliente) y vetas ocres de óxido; en la boca, el brillo rojo débil (White et al. 2002) y **el humo negro**
 * (sulfuros que precipitan al tocar el agua fría), un penacho que sube y se abre; a su pie, un montículo de derrubios de
 * sulfuro y el **halo de tapetes de bacterias** (blanco y amarillento). Sin gusanos tubícolas: no los hay en estas
 * fuentes (Rogers et al. 2012). Tres llamadas de dibujo más el humo (una).
 */
export interface ChimeneaDef {
  readonly x: number;
  readonly z: number;
  readonly alto: number;
}

/** Lo que sube el penacho que se dibuja (m) y cuántas motas de humo por metro de chimenea. */
const PENACHO_M = 60;
const HUMO_POR_M = 26;

const h = (i: number, k: number): number => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/** El radio de la base y de la boca de una chimenea de `alto` m (nuestro: las reales, de 1 a ~4 m de ancho abajo). */
export const radiosChimenea = (alto: number): { base: number; boca: number } => ({ base: 0.7 + 0.07 * alto, boca: 0.3 + 0.012 * alto });

export class CampoChimeneas {
  readonly root = new THREE.Group();
  /** Las luces de las bocas (solo las tres más altas: las demás, su brillo sin luz). */
  readonly luces: THREE.PointLight[] = [];
  private readonly humo: THREE.Points;
  private readonly hpos: Float32Array;
  private readonly hcol: Float32Array;
  private readonly fuentes: { x: number; y: number; z: number; alto: number; n0: number; n: number }[] = [];

  constructor(chimeneas: readonly ChimeneaDef[], suelo: (x: number, z: number) => number, humoMat: THREE.PointsMaterial) {
    this.root.name = "fosa-chimeneas";
    const sulfuro = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.95, flatShading: true });
    const tapete = new THREE.MeshStandardMaterial({ color: 0xe8e2c8, roughness: 1, transparent: true, opacity: 0.92, depthWrite: false });
    const boca = new THREE.MeshBasicMaterial({ color: 0x7a1c06, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const torres: THREE.BufferGeometry[] = [];
    const tapetes: THREE.BufferGeometry[] = [];
    const rocas: THREE.Matrix4[] = [];
    let nh = 0;
    const altas = [...chimeneas].sort((a, b) => b.alto - a.alto).slice(0, 3);
    chimeneas.forEach((c, k) => {
      const y0 = suelo(c.x, c.z);
      const R = radiosChimenea(c.alto);
      // The tower: a lathe profile narrowing upwards with a flange (a ledge) every ~6 m, a little crooked.
      const perfil: THREE.Vector2[] = [];
      const pisos = Math.max(3, Math.round(c.alto / 1.5));
      for (let i = 0; i <= pisos; i++) {
        const u = i / pisos;
        const r = R.base + (R.boca - R.base) * Math.pow(u, 0.8);
        // A flange now and then (uneven, not every chimney the same), the rest knobbly sulfide.
        const repisa = c.alto > 5 && (i + k) % 5 === 2 ? 1.25 + 0.35 * h(k * 31 + i, 1) : 1;
        perfil.push(new THREE.Vector2(r * repisa * (0.8 + 0.4 * h(k * 31 + i, 2)), u * c.alto));
      }
      perfil.push(new THREE.Vector2(R.boca * 0.6, c.alto));
      const g = new THREE.LatheGeometry(perfil, 11);
      // Colour: black sulfide with ochre and rust streaks (oxidised iron), whiter near the base where the mats climb.
      const p = g.attributes.position as THREE.BufferAttribute;
      const col = new Float32Array(p.count * 3);
      const tmp = new THREE.Color();
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) / c.alto;
        const veta = h(Math.round(Math.atan2(p.getZ(i), p.getX(i)) * 3) + k * 7, 3);
        if (y < 0.12 && veta > 0.5) tmp.setHSL(0.13, 0.25, 0.55);
        else if (veta > 0.72) tmp.setHSL(0.07, 0.65, 0.22 + 0.1 * y);
        else tmp.setHSL(0.08, 0.12, 0.07 + 0.05 * veta);
        col.set([tmp.r, tmp.g, tmp.b], i * 3);
      }
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      g.rotateZ(0.04 * (h(k, 4) - 0.5));
      g.translate(c.x, y0 - 0.3, c.z);
      torres.push(g);
      // The glow at the mouth: faint thermal red (White et al. 2002).
      const b = new THREE.Mesh(new THREE.SphereGeometry(R.boca * 1.4, 10, 8), boca);
      b.position.set(c.x, y0 + c.alto + 0.2, c.z);
      this.root.add(b);
      if (altas.includes(c)) {
        const l = new THREE.PointLight(0xff3a10, 0.8 + c.alto / 40, 10 + c.alto * 0.4, 2);
        l.position.copy(b.position);
        l.userData.base = l.intensity;
        this.root.add(l);
        this.luces.push(l);
      }
      // The mats: a halo round each active chimney (Rogers et al. 2012), wider for the taller ones.
      const t = new THREE.CircleGeometry(3 + c.alto * 0.35, 20);
      t.rotateX(-Math.PI / 2);
      t.translate(c.x, y0 + 0.08 + 0.01 * k, c.z);
      tapetes.push(t);
      // The sulfide rubble at its foot (fallen pieces of chimney).
      for (let i = 0; i < 4 + Math.round(c.alto / 3); i++) {
        const a = 2 * Math.PI * h(k * 13 + i, 5);
        const rr = R.base + 0.5 + (1.5 + c.alto * 0.12) * h(k * 13 + i, 6);
        const s = 0.3 + (0.3 + c.alto * 0.03) * h(k * 13 + i, 7);
        const x = c.x + Math.cos(a) * rr;
        const z = c.z + Math.sin(a) * rr;
        rocas.push(new THREE.Matrix4().compose(new THREE.Vector3(x, suelo(x, z) + s * 0.25, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 1.3, 0)), new THREE.Vector3(s * 1.3, s * 0.7, s)));
      }
      const n = Math.round(HUMO_POR_M * Math.sqrt(c.alto) * 4);
      this.fuentes.push({ x: c.x, y: y0 + c.alto + 0.3, z: c.z, alto: c.alto, n0: nh, n });
      nh += n;
    });
    const unir = (gs: THREE.BufferGeometry[]): THREE.BufferGeometry => {
      const pos: number[] = [];
      const col: number[] = [];
      const nor: number[] = [];
      for (const g of gs) {
        const ng = g.index ? g.toNonIndexed() : g;
        ng.computeVertexNormals();
        pos.push(...(ng.attributes.position!.array as Float32Array));
        nor.push(...(ng.attributes.normal!.array as Float32Array));
        if (ng.attributes.color) col.push(...(ng.attributes.color.array as Float32Array));
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
      if (col.length) out.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      return out;
    };
    const torre = new THREE.Mesh(unir(torres), sulfuro);
    torre.name = "chimeneas-torres";
    const mats = new THREE.Mesh(unir(tapetes), tapete);
    mats.name = "chimeneas-tapetes";
    const rm = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x2a221c, roughness: 1, flatShading: true }), rocas.length);
    rocas.forEach((m, i) => rm.setMatrixAt(i, m));
    rm.name = "chimeneas-derrubios";
    this.root.add(torre, mats, rm);
    // The black smoke: one Points for every mouth.
    this.hpos = new Float32Array(nh * 3);
    this.hcol = new Float32Array(nh * 3);
    const gh = new THREE.BufferGeometry();
    gh.setAttribute("position", new THREE.BufferAttribute(this.hpos, 3));
    gh.setAttribute("color", new THREE.BufferAttribute(this.hcol, 3));
    this.humo = new THREE.Points(gh, humoMat);
    this.humo.name = "chimeneas-humo";
    this.humo.frustumCulled = false;
    this.root.add(this.humo);
    this.update(0);
  }

  /**
   * El humo en el segundo t: sale de la boca deprisa (~1 m/s; el fluido real, a metros por segundo), se frena y se abre
   * en penacho al subir, deriva con la corriente del fondo y se aclara (los sulfuros se dispersan). Rojo de la boca
   * abajo; negro y luego gris arriba.
   */
  update(t: number): void {
    for (const f of this.fuentes) {
      const H = Math.min(PENACHO_M, 12 + f.alto * 1.2);
      for (let j = 0; j < f.n; j++) {
        const i = f.n0 + j;
        const s = i * 7 + 3;
        const vida = (h(s, 1) + (t * (0.05 + 0.03 * h(s, 2))) / (H / 40)) % 1;
        const y = H * Math.pow(vida, 0.7);
        const abre = 0.3 + y * (0.18 + 0.1 * h(s, 3));
        const a = 2 * Math.PI * h(s, 4) + t * 0.3;
        const deriva = 0.12 * y;
        this.hpos.set([f.x + Math.cos(a) * abre + deriva, f.y + y, f.z + Math.sin(a) * abre + deriva * 0.4], i * 3);
        const rojo = Math.max(0, 1 - y / 2.5);
        const g = 0.03 + 0.13 * vida;
        this.hcol.set([g + 0.35 * rojo, g + 0.05 * rojo, g], i * 3);
      }
    }
    this.humo.geometry.getAttribute("position").needsUpdate = true;
    this.humo.geometry.getAttribute("color").needsUpdate = true;
  }
}
