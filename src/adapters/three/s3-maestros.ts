import * as THREE from "three";
import type { EscuelaPlan, Puesto } from "@modules/aerial-sanctuary/data/maestros";
import { Maestros, cadaCuantosFotogramas, type Alumna, type Hace, type Perchas } from "@modules/aerial-sanctuary/application/maestros";
import { poseTarea, type TareaId } from "@modules/fauna/data/morfologia/insecto-humano-tareas";
import { PoolMorfologico } from "./morfologia-instancias";
import { HechizoEfectos } from "./hechizo-efecto";
import { morfologia } from "@modules/fauna/data/morfologia";
import { pose } from "@modules/fauna/data/morfologia/gestos";
import type { Morfologia } from "@modules/fauna/data/morfologia/tipos";

/**
 * LOS MAESTROS Y SU ESCUELA EN LA NAVE (T11, docs/design/maestros-s3.md). La escuela: sus muebles a la medida de cada
 * maestro (esterilla, mesa y taburete con sus patas, pizarra en su caballete, la carga de entrenar) en una sola malla
 * instanciada (una llamada). Los maestros: insecto-humanos con su esqueleto de bloques (morfologia-instancias.ts), en dos
 * mallas instanciadas para todos; cada pose (tarea e instante redondeado) se calcula una vez y se guarda, y a lo sumo
 * `NUEVAS` nuevas por fotograma (los demás repiten la suya: el móvil no se para).
 * D7: fuera de la montaña (su tiempo libre, la clase de elementales sobre el mar) se dibujan con las islas, con la forma
 * de su especie (su morfología de fauna, al mismo tamaño: deshacen su hechizo de forma humana al salir), en otras dos
 * mallas instanciadas. Solo se llena el sitio donde está ella (la nave o las islas: aerial-sanctuary.ts dibuja uno).
 */
const NUEVAS = 3;
/** Fotogramas por segundo de cada tarea (las lentas, menos); andar y volar, por fase de su ciclo (se guardan siempre). */
const FPS: Partial<Record<TareaId, number>> = { "andar-erguido": 16, volar: 12, coger: 8, "sentado-comer": 8, senalar: 6, descansar: 2, dormir: 2 };

export class S3Maestros {
  readonly root = new THREE.Group();
  /** D7: los que están fuera de la montaña, con las islas. */
  readonly rootFuera = new THREE.Group();
  readonly vida: Maestros;
  readonly pool: PoolMorfologico;
  readonly poolFuera: PoolMorfologico;
  /** D7: en este paso un profesor de la clase lanza su elemental (aerial-sanctuary.ts lo dibuja: ElementalesVista). */
  alLanzar?: (h: Hace) => void;
  /** Apagado: no se mueven ni se dibujan (para medir antes y después). */
  on = true;
  /** La lección pendiente de la abeja que aprende (aerial-sanctuary.ts lo engancha a s3-abeja.ts). */
  alumna?: () => Alumna | undefined;
  /** Lo que hizo cada uno en el último fotograma (las pruebas en vivo y la etiqueta). */
  last: Hace[] = [];
  /** El encargado prestado al escenario de un reto (s3-encargado-figura.ts lo dibuja): aquí no se dibuja. */
  prestado: string | undefined;
  /** El efecto de su hechizo de talla al encoger o crecer (T23). */
  readonly efectos: HechizoEfectos;
  readonly efectosFuera: HechizoEfectos;
  private readonly tag: HTMLElement;
  private readonly ultima = new Map<string, string>();
  /** La forma de su especie de cada uno (fuera). */
  private readonly natural = new Map<string, Morfologia>();
  /** T32: los lejanos se mueven cada 2–4 fotogramas (`cadaCuantosFotogramas`): el tiempo que se saltó y la cuenta. */
  private espera = 0;
  private saltados = 0;
  private dt = 0;
  private dentroAntes: boolean | undefined;
  /** Lo más cerca de la cámara que se dibujó uno (m, sin su talla). */
  private cercaCam = 0;

  constructor(parent: THREE.Object3D, ui: HTMLElement, readonly plan: EscuelaPlan, perchas: Map<string, Perchas>, islas: THREE.Object3D = parent) {
    this.root.name = "maestros";
    this.vida = new Maestros(plan, perchas);
    let opacos = 0;
    let alas = 0;
    for (const p of plan.puestos) {
      const n = p.m.esqueleto.filter((h) => h.translucido).length;
      alas += n;
      opacos += p.m.esqueleto.length - n;
    }
    this.pool = new PoolMorfologico("maestros", opacos + 8, alas + 8);
    this.root.add(this.pool.opacos, this.pool.alas, escuela(plan, perchas));
    parent.add(this.root);
    this.efectos = new HechizoEfectos(this.root);
    // Fuera: la forma de su especie (más bloques que la humana no tiene: sin brazos ni manos).
    let nO = 0;
    let nA = 0;
    for (const p of plan.puestos) {
      const m = morfologia(p.def.id)!;
      this.natural.set(p.def.id, m);
      const n = m.esqueleto.filter((h) => h.translucido).length;
      nA += n;
      nO += m.esqueleto.length - n;
    }
    this.poolFuera = new PoolMorfologico("maestros-fuera", Math.max(nO, opacos) + 8, Math.max(nA, alas) + 8);
    this.rootFuera.name = "maestros-fuera";
    this.rootFuera.add(this.poolFuera.opacos, this.poolFuera.alas);
    islas.add(this.rootFuera);
    this.efectosFuera = new HechizoEfectos(this.rootFuera);
    this.tag = document.createElement("div");
    this.tag.className = "s3-pupa-etapa s3-maestro hidden";
    this.tag.setAttribute("role", "status");
    ui.appendChild(this.tag);
  }

  /**
   * Cada fotograma: `dt` s, la hora y el día del santuario, la cámara y dónde está ella; `dentro`: si se dibuja la nave
   * (si no, las islas). Su jornada sigue siempre; solo se dibuja el sitio que se ve.
   */
  update(dt: number, hour: number, day: number, cam: THREE.Vector3, body: { x: number; y: number; z: number }, dentro = true): void {
    this.root.visible = this.on && dentro;
    this.rootFuera.visible = this.on && !dentro;
    if (!this.on) {
      this.tag.classList.add("hidden");
      return;
    }
    // T32: lejos de la cámara, se mueven y se redibujan cada 2–4 fotogramas (entretanto, donde estaban); el siguiente
    // paso lleva el tiempo de los que se saltaron.
    this.dt += dt;
    if (this.dentroAntes === dentro && this.last.length && ++this.saltados < this.espera) return;
    this.dentroAntes = dentro;
    this.saltados = 0;
    dt = this.dt;
    this.dt = 0;
    this.last = this.vida.paso(dt, hour, day, this.alumna?.());
    for (const h of this.last) if (h.lanza) this.alLanzar?.(h);
    const pool = dentro ? this.pool : this.poolFuera;
    const efectos = dentro ? this.efectos : this.efectosFuera;
    pool.empezar(cam, 0);
    efectos.empezar();
    let cerca: { h: Hace; d: number } | undefined;
    this.cercaCam = Infinity;
    for (const h of this.last) {
      // En un puesto fuera de la nave, cruzando un túnel, prestado al reto o en el otro sitio: no se dibuja aquí.
      if (h.oculto || h.id === this.prestado || h.fuera === dentro) continue;
      const p = this.vida.puesto(h.id);
      this.cercaCam = Math.min(this.cercaCam, Math.hypot(h.x - cam.x, h.y - cam.y, h.z - cam.z) - h.talla);
      if (h.forma === "insecto") {
        // Fuera, con la forma de su especie: su gesto natural, a su tamaño.
        const m = this.natural.get(h.id)!;
        const g = h.gesto ?? "volar";
        const ciclo = 2;
        const tq = Math.round(((h.tt % ciclo) / ciclo) * 24) / 12;
        let key = `nat|${h.id}|${g}|${tq}`;
        if (!pool.tiene(key) && pool.nuevas >= NUEVAS) key = this.ultima.get(h.id) ?? key;
        this.ultima.set(h.id, key);
        pool.ponerPose(m, key, () => pose(m, g, tq), h.x, h.y, h.z, h.yaw, p.escala);
        if (h.hechizo) efectos.poner(h.hechizo.id, h, h.talla, h.hechizo.u);
        const d = Math.hypot(h.x - body.x, h.z - body.z, (h.y - body.y) * 0.5);
        if (d < h.talla * 1.5 + 12 && (!cerca || d < cerca.d)) cerca = { h, d };
        continue;
      }
      // A su talla: la suya, o la humana en su puesto (T21, su hechizo).
      const escala = (p.escala * h.talla) / p.est;
      const fps = FPS[h.tarea] ?? 8;
      // Andar y volar se repiten: su fase en el ciclo; lo demás, su instante.
      const ciclo = h.tarea === "andar-erguido" ? 1 / (p.m.movimiento.pasoHz?.valor ?? 0.9) : h.tarea === "volar" ? 4 : 0;
      const tq = ciclo ? Math.round(((h.tt % ciclo) / ciclo) * fps * ciclo) / fps : Math.round(h.tt * fps) / fps;
      let key = `${p.m.id}|${h.tarea}|${tq}`;
      if (!pool.tiene(key) && pool.nuevas >= NUEVAS) key = this.ultima.get(h.id) ?? key;
      this.ultima.set(h.id, key);
      pool.ponerPose(p.m, key, () => poseTarea(p.m, h.tarea, tq), h.x, h.y, h.z, h.yaw, escala);
      if (h.hechizo) efectos.poner(h.hechizo.id, h, h.talla, h.hechizo.u);
      const d = Math.hypot(h.x - body.x, h.z - body.z, (h.y - body.y) * 0.5);
      if (d < h.talla * 1.2 + (h.post !== undefined ? 3 : 8) && (!cerca || d < cerca.d)) cerca = { h, d };
    }
    pool.terminar();
    efectos.terminar();
    this.espera = cadaCuantosFotogramas(this.cercaCam);
    const text = cerca?.h.label ?? "";
    if (this.tag.textContent !== text) this.tag.textContent = text;
    this.tag.classList.toggle("hidden", !text);
  }
}

/** Los muebles de la escuela, a la medida de cada maestro: una malla instanciada con su color por instancia. */
function escuela(P: EscuelaPlan, perchas: Map<string, Perchas>): THREE.InstancedMesh {
  const cajas: { x: number; y: number; z: number; w: number; h: number; d: number; c: number }[] = [];
  const caja = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: number) => cajas.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, w: x1 - x0, h: y1 - y0, d: z1 - z0, c });
  const y = P.y;
  const MADERA = 0x9a6b3f;
  const OSCURA = 0x5b3a22;
  const patas = (r: { x0: number; x1: number; z0: number; z1: number }, alto: number, g: number, c: number) => {
    for (const [px, pz] of [[r.x0, r.z0], [r.x1 - g, r.z0], [r.x0, r.z1 - g], [r.x1 - g, r.z1 - g]]) caja(px!, px! + g, y, y + alto, pz!, pz! + g, c);
  };
  const colores = [0x7a5cc8, 0x3f9b8a, 0xc8655a, 0x5a86c8, 0xc8a23f, 0x8ab85a];
  P.puestos.forEach((p: Puesto, i) => {
    const k = p.k;
    // La esterilla (6 mm a escala, a lo sumo 12 cm), de color.
    const E = p.esterilla;
    caja(E.x0, E.x1, y, y + Math.min(0.12, 0.006 * k + 0.02), E.z0, E.z1, colores[i % colores.length]!);
    // La mesa: su tablero y cuatro patas.
    const M = p.mesa;
    const tab = 0.04 * k;
    caja(M.x0, M.x1, y + M.alto - tab, y + M.alto, M.z0, M.z1, MADERA);
    patas(M, M.alto - tab, 0.05 * k, OSCURA);
    // Un plato con su comida sobre la mesa.
    caja((M.x0 + M.x1) / 2 - 0.12 * k, (M.x0 + M.x1) / 2 + 0.12 * k, y + M.alto, y + M.alto + 0.02 * k, (M.z0 + M.z1) / 2 - 0.12 * k, (M.z0 + M.z1) / 2 + 0.12 * k, 0xf2efe6);
    caja((M.x0 + M.x1) / 2 - 0.07 * k, (M.x0 + M.x1) / 2 + 0.07 * k, y + M.alto + 0.02 * k, y + M.alto + 0.05 * k, (M.z0 + M.z1) / 2 - 0.07 * k, (M.z0 + M.z1) / 2 + 0.07 * k, 0xe0a030);
    // El taburete: su asiento y cuatro patas.
    const T = p.taburete;
    caja(T.x0, T.x1, y + T.alto - 0.04 * k, y + T.alto, T.z0, T.z1, MADERA);
    patas(T, T.alto - 0.04 * k, 0.04 * k, OSCURA);
    // La pizarra en su caballete: el marco, la pizarra verde y dos patas.
    const Z = p.pizarra;
    const w = Z.ancho / 2;
    caja(Z.x - w - 0.04 * k, Z.x + w + 0.04 * k, Z.y0 - 0.04 * k, Z.y0 + Z.alto + 0.04 * k, Z.z, Z.z + Z.grueso, OSCURA);
    caja(Z.x - w, Z.x + w, Z.y0, Z.y0 + Z.alto, Z.z - 0.01 * k, Z.z, 0x2f5a46);
    // Lo escrito: tres renglones de tiza.
    for (let r = 0; r < 3; r++) caja(Z.x - w * 0.8, Z.x + w * (0.2 + 0.2 * r), Z.y0 + Z.alto * (0.7 - 0.2 * r), Z.y0 + Z.alto * (0.7 - 0.2 * r) + 0.02 * k, Z.z - 0.015 * k, Z.z - 0.01 * k, 0xeeeeea);
    for (const sx of [-1, 1]) caja(Z.x + sx * w - 0.03 * k, Z.x + sx * w + 0.03 * k, y, Z.y0, Z.z, Z.z + Z.grueso, OSCURA);
    // La carga de entrenar: una pesa rusa (cuerpo y asa).
    const C = p.carga;
    caja(C.x - C.lado / 2, C.x + C.lado / 2, y, y + C.lado, C.z - C.lado / 2, C.z + C.lado / 2, 0x3a3d42);
    caja(C.x - C.lado * 0.3, C.x + C.lado * 0.3, y + C.lado, y + C.lado * 1.3, C.z - C.lado * 0.08, C.z + C.lado * 0.08, 0x6a6e75);
  });
  // Los nidos de las sociales, colgados bajo su horquilla: un capullo de cera (abejas), de papel (avispón) o de agujas
  // y tierra (hormiga), de su tamaño, donde duermen acurrucadas (application/maestros.ts).
  const NIDO: Record<string, number> = { abeja: 0xd9b25a, abejorro: 0xc9a050, avispon: 0xb8ab94, hormiga: 0x8a6a40 };
  for (const p of P.puestos) {
    const c = perchas.get(p.def.id)?.cama;
    if (!c?.nido) continue;
    const r = p.est * 0.42;
    const col = NIDO[p.def.id] ?? 0xb8ab94;
    // Del techo de la horquilla hacia abajo: anillos que se ensanchan y se cierran.
    const anillos = [0.35, 0.8, 1, 0.95, 0.7, 0.35];
    anillos.forEach((f, j) => {
      const y1 = c.y - (j * p.est * 1.1) / anillos.length;
      const y0 = y1 - (p.est * 1.1) / anillos.length;
      caja(c.x - r * f, c.x + r * f, y0, y1, c.z - r * f, c.z + r * f, j % 2 ? col : new THREE.Color(col).multiplyScalar(0.85).getHex());
    });
  }
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), cajas.length);
  mesh.name = "escuela-maestros";
  const m4 = new THREE.Matrix4();
  const col = new THREE.Color();
  cajas.forEach((b, i) => {
    mesh.setMatrixAt(i, m4.makeScale(b.w, b.h, b.d).setPosition(b.x, b.y, b.z));
    mesh.setColorAt(i, col.setHex(b.c));
  });
  mesh.frustumCulled = false;
  return mesh;
}
