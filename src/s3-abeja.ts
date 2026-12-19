import { JUNTO_M } from "@modules/tasks/application/seguir";
import * as THREE from "three";
import { FORMA_HUMANA_EMBLEMAS } from "@modules/fauna/domain/emblema";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { PUPA_AREA, PUPA_POINT, esferaAbeja, pupaOfArea, reposoDeAbeja, rodeoPanal, suenoEnPanal, type PupaPlan } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { AGUJERO_NEGRO } from "@modules/aerial-sanctuary/data/centro-galactico";
import { BEE_LIFE, advanceBee, beeLanded, nextBeeEggIn } from "@modules/aerial-sanctuary/domain/abeja";
import { ritmoCine } from "@modules/cinematicas/domain/orbita";
import { Cine } from "./ui/cinematica";
import { HECHIZOS_ABEJA, NIVEL_ABEJA, TALLA_ABEJA_HUMANA, etapaAbeja, troncoDeReposo, vivaAbeja, type AbejaMiembro } from "@modules/aerial-sanctuary/domain/abeja-miembro";
import { JornadaAbeja, areaDeAbeja, camaDeAbeja, comedorDeAbeja, sitioAbejaEnPuesto, type EstadoAbeja } from "@modules/aerial-sanctuary/application/abeja-jornada";
import { diaDelReloj } from "@modules/aerial-sanctuary/application/rotacion";
import type { SitioPuesto } from "@modules/aerial-sanctuary/application/maestros";
import { sitioDePuesto } from "@modules/aerial-sanctuary/application/sitio-puesto";
import { STAGED_POSTS, stageFor } from "@modules/aerial-sanctuary/data/stages";
import { obstaculosVuelo, ceilingAt, colossalTrees } from "@modules/aerial-sanctuary/data/montana";
import { caminoDeVuelo } from "@modules/aerial-sanctuary/domain/vuelo-esferas";
import { poseEnPosadero, type PosaderoVertical } from "@modules/fauna/domain/posadero";
import type { Chore } from "@modules/chores/domain/chore";
import { BeePupaView } from "./adapters/three/s3-bee-pupa";
import { AbejasVivas } from "./adapters/three/s3-abeja";
import { spellIcon } from "./ui/spell-icons";

/** The middle of the face she leaves by: her comb's (its cells' mouths: the south one), or her cell's in the black hole (D55). */
const caraDelPanal = (P: PupaPlan) => (P.panal ? { x: P.panal.x, z: P.panal.caja.z0 } : { x: P.cell.x, z: P.cell.z - P.cell.h });
import { settings } from "./ui/settings-store";

type OpenChallenge = (chore: Chore, beat: (index: number, part: number) => void, done: (ok: boolean) => void) => void;

/** What sanctuary 3 saves of its bees (saves/domain/aerial-state.ts): the cell's clock and the members born of it. */
export interface AbejaState {
  readonly abejaK?: number;
  readonly abejas?: readonly AbejaMiembro[];
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/**
 * Sanctuary 3's giant bee (docs/design/pupa-abeja.md; Berón 2026-12-07: «la abeja gigante debe seguir la lógica del
 * pulpo»), wired with one line each into aerial-sanctuary.ts: the comb floating at the hall's middle, 90 m over the
 * lake (T25, D3, D13), and its brood cell's clock (domain/abeja.ts, drawn by s3-bee-pupa.ts); each bee born of it, once
 * landed on her trunk, a member of the sanctuary. D34 (T44, Berón 2026-12-09): she is born a sorceress of level 3, knowing
 * every task and every spell of sanctuary 3 (domain/abeja-miembro.ts), with no lessons: from her first day she does a
 * member's jornada (application/abeja-jornada.ts), in her human form (1,85 m like the maestros, D41) in the posts and the classroom. Near her, the
 * orange button shows her card: what she is doing and her grimorio.
 */
export class S3Abeja {
  readonly cellView: BeePupaView;
  readonly vivas: AbejasVivas;
  readonly jornada: JornadaAbeja;
  readonly plan: PupaPlan;
  /** Her lookout (the Map's «Ir» to her area leaves her there: on the crown of Ciencias, 400 m from her cloud, D64). */
  private readonly mirador: { readonly x: number; readonly z: number } | undefined;
  /** The brood cell's clock: 0 laid … 1 emerging … landed on her trunk (domain/abeja.ts BEE_LIFE). */
  k = 0;
  abejas: readonly AbejaMiembro[] = [];
  private readonly tag: HTMLElement;
  private readonly card: HTMLElement;
  private cardKey = "";
  private say?: (text: string, seconds?: number) => void;
  private near?: { s: EstadoAbeja; a: AbejaMiembro; d: number };
  private now = 0;

  constructor(hall: THREE.Object3D, ui: HTMLElement, L: S3Layout) {
    this.plan = pupaOfArea(L.areas.find((a) => a.id === PUPA_AREA)!);
    this.mirador = L.graph.points.find((q) => q.id === PUPA_POINT);
    const P = this.plan;
    // T38 (D20), T52 (D44): she rests clinging, head up, to the long root a cedar of the wall sends down it into the lake
    // (the wall's bark nearest her comb's face), never on the ground; she sleeps on her comb (T25: data/pupa-abeja.ts
    // suenoEnPanal; domain/abeja-miembro.ts troncoDeReposo). D55, D56 (T57): with neither, she rests and sleeps on the
    // hall's wall over the lake (data/pupa-abeja.ts paredDeReposo), and is born of the black hole.
    let tronco: PosaderoVertical | undefined | null = null;
    const suTronco = () => (tronco === null ? (tronco = troncoDeReposo(colossalTrees(), caraDelPanal(P), P.galleryY, P.cell.beeLength)) : tronco);
    // T35 (no island, D18): born, she flies out of her cell, round her comb, to that trunk (T25).
    this.cellView = new BeePupaView(this.plan, () => {
      const t = suTronco();
      return t ? poseEnPosadero(t) : undefined;
    });
    hall.add(this.cellView.root);
    // Her places in the posts (the hall's: the glacier's are out of it) and in the classroom (D34, T44).
    const puestos = new Map<number, SitioPuesto | undefined>();
    const puesto = (post: number) => {
      if (!puestos.has(post)) {
        const st = stageFor(L, post);
        puestos.set(post, st ? sitioAbejaEnPuesto(L, st) : undefined);
      }
      return puestos.get(post);
    };
    const posts = STAGED_POSTS.filter((p) => {
      const st = stageFor(L, p);
      return !!st && !sitioDePuesto(L, st).fuera;
    });
    const largo = P.cell.beeLength;
    // D64 (T65), D120 (T94): in sanctuary 3 she lives by her sphere: she keeps watch over it and carries to the take-off.
    const nube = P.cell.cuna?.tipo === "esfera";
    const esfera = esferaAbeja(P.cell.beeLength);
    const despegue = L.hollow.entradas.filter((e) => e.kind === "despegue").map((e) => ({ x: e.x, y: e.y + largo, z: e.z }));
    this.jornada = new JornadaAbeja({
      largo,
      agua: P.galleryY,
      centro: { x: P.x, z: P.z },
      panal: (n) => (P.panal ? suenoEnPanal(P.panal, n) : reposoDeAbeja(P.cell, n)),
      tronco: suTronco,
      techo: nube ? () => esfera.y + esfera.r + 3 * largo + 40 : ceilingAt,
      bocas: nube ? despegue : L.hollow.gates.map((g) => g.in),
      posts,
      puesto,
      area: (n, a, h, d) => areaDeAbeja(L, n, a, h, d),
      // T77 (D98): duerme en su cama de la Residencia y come en el comedor, en su forma humana.
      cama: (n) => camaDeAbeja(L, n),
      comedor: (n) => comedorDeAbeja(L, n),
      ...(P.panal ? { rodeo: (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => rodeoPanal(P.panal!, a, b, 0.6 * largo) } : {}),
      // D59 (T60): straight through the floors' bubbles of air, in and out anywhere (round the black hole only).
      vuelo: (a, b) => caminoDeVuelo(a, b, obstaculosVuelo(L), L.hollow.recinto),
    });
    this.vivas = new AbejasVivas();
    hall.add(this.vivas.root);
    this.tag = document.createElement("div");
    this.tag.className = "s3-pupa-etapa hud-aviso hidden";
    this.tag.setAttribute("role", "status");
    ui.appendChild(this.tag);
    // Her card (the orange button shows it near her: ui/machine-panel.ts), with her grimorio.
    this.card = document.createElement("div");
    this.card.className = "cab-machine s3-abeja-card hidden";
    this.card.setAttribute("role", "region");
    this.card.setAttribute("aria-label", "La abeja hechicera");
    ui.appendChild(this.card);
  }

  /**
   * O1 (Berón 2026-12-16: «en la isla y reino de nubes tampoco he visto a los emblemas viajar junto al guardián»): where
   * the `i`-th living bee goes now, in her guardian's wake (the scene says it: fauna/application/guardias.ts
   * `enLaEstela`, on the dragon's clock); without it, her jornada.
   */
  guia?: (i: number, largo: number) => { readonly x: number; readonly y: number; readonly z: number; readonly rumbo: number; readonly cabeceo: number } | undefined;
  /** T66: where each living bee is (the last frame), for the cinematic's camera once she has landed. */
  /** O16: the bee she follows from «Personajes» (its number), set by the scene each frame. */
  sigueA: number | undefined;
  private ultimos: { n: number; x: number; y: number; z: number }[] = [];
  /** O16: her sphere, where the next bee grows (in the kingdom: the Mapa's emblem before any is born), if she has one. */
  get esferaCuna(): { readonly x: number; readonly y: number; readonly z: number; readonly r: number } | undefined {
    return this.plan.cell.cuna?.tipo === "esfera" ? esferaAbeja(this.plan.cell.beeLength) : undefined;
  }
  /** D153 (T116): where each living bee is now (the Mapa's «Personajes»). */
  get dondeAbejas(): readonly { readonly n: number; readonly x: number; readonly y: number; readonly z: number }[] {
    return this.ultimos;
  }
  private readonly cineV = new THREE.Vector3();
  /** T66: may a cinematic start now (not in a challenge; the scene says)? */
  cineLibre: () => boolean = () => true;

  /** T66 (D72): the camera follows her out of the cell, round her comb, to her trunk; «Saltar» lands her at once. */
  private cine(): void {
    const L = this.plan.cell.beeLength;
    Cine.reproducir({
      id: "abeja-nace",
      radioM: Math.max(2, L),
      foco: () => {
        if (this.k < BEE_LIFE.landed) return this.cellView.dondeAbeja(this.cineV);
        const u = this.ultimos.find((q) => q.n === this.abejas.length) ?? this.ultimos[this.ultimos.length - 1];
        return u ? { x: u.x, y: u.y, z: u.z } : undefined;
      },
      fin: () => this.k >= BEE_LIFE.landed,
      alSaltar: () => {
        this.k = Math.max(this.k, BEE_LIFE.landed - 1e-6);
      },
    });
  }

  wire(_open: OpenChallenge, say: (text: string, seconds?: number) => void): void {
    this.say = say;
  }

  restore(s: AbejaState | undefined): void {
    if (typeof s?.abejaK === "number") this.k = s.abejaK;
    // Saves from before D34 carry lessons: dropped (she is born knowing all).
    this.abejas = (s?.abejas ?? []).map((a) => ({ n: a.n, nacido: a.nacido }));
    this.jornada.saltar();
  }
  snapshot(): AbejaState {
    return { abejaK: this.k, abejas: this.abejas };
  }

  /** The clock jumped (sleep, a test's hour): each bee already where her day puts her. */
  saltar(): void {
    this.jornada.saltar();
  }

  /** Each frame: `days` of the sanctuary (fractional), its hour, where she is and the camera. */
  update(dt: number, days: number, hour: number, body: { x: number; y: number; z: number; area: string }, camera: THREE.Camera): void {
    this.now = days;
    const minutes = Number(settings.value.abejaMinutes);
    const before = this.k;
    this.k = advanceBee(this.k, dt, minutes);
    // T66 (D72): her emerging is a unique event: a camera cinematic from her cell to her trunk (the clock sped up to fit).
    // Only where her comb is drawn (T61/T62: inside the ship's scene, not over the clouds).
    if (before < 1 && this.k >= 1 && this.cineLibre() && this.cellView.dondeAbeja(this.cineV)) this.cine();
    if (Cine.activa("abeja-nace") && this.k >= 1 && this.k < BEE_LIFE.landed && dt > 0)
      this.k = Math.min(BEE_LIFE.landed, before + ritmoCine(BEE_LIFE.landed - before, Cine.quedanS - 1, (this.k - before) / dt) * dt);
    // Landed on her trunk: a new member of the sanctuary, born a sorceress of level 3 (D34).
    if (beeLanded(before, this.k)) {
      const n = this.abejas.length + 1;
      this.abejas = [...this.abejas, { n, nacido: days }];
      const t = troncoDeReposo(colossalTrees(), caraDelPanal(this.plan), this.plan.galleryY, this.plan.cell.beeLength) ?? (this.plan.panal ? undefined : reposoDeAbeja(this.plan.cell, 1));
      if (t) this.jornada.colocar(n, poseEnPosadero(t));
      const de = this.plan.panal ? "ha salido de su celda del panal y ha volado a agarrarse a la raíz de un cedro de la pared" : this.plan.cell.cuna?.tipo === "esfera" ? "ha salido de su celda, ha atravesado su esfera blanquecina y se ha agarrado a ella por fuera" : "ha salido del agujero negro y ha volado a agarrarse a la pared de la nave, sobre el lago";
      this.say?.(`Ha nacido la abeja gigante n.º ${n}: ${de}. Nace hechicera de nivel ${NIVEL_ABEJA}: sabe todas las tareas y los ${HECHIZOS_ABEJA.length} hechizos enteros (con todas sus opciones), ${FORMA_HUMANA_EMBLEMAS ? "y desde hoy cumple su jornada; en las clases y los pisos, en su forma humana, alta como los maestros" : "y va con el dragón, su guardián, jugando a su lado, junto a su cabeza"}`, 9);
    }
    const t = performance.now() / 1000;
    const look = this.cellView.update(this.k, t);
    const alive = this.abejas.filter((a) => vivaAbeja(a, days));
    for (const a of this.abejas) if (!alive.includes(a)) this.jornada.quitar(a.n);
    const dia = diaDelReloj(days);
    // O4 (FORMA_HUMANA_EMBLEMAS off): no jornada nor human form; O1: each in her guardian's wake (the dragon's), playing, one behind another.
    const largo = this.plan.cell.beeLength;
    const estados = alive.map((a, i): EstadoAbeja => {
      const w = FORMA_HUMANA_EMBLEMAS ? undefined : this.guia?.(i, largo);
      if (!w) return this.jornada.paso(dt, a, hour, dia);
      return { n: a.n, x: w.x, y: w.y, z: w.z, yaw: w.rumbo, pitch: -w.cabeceo, forma: "abeja", talla: largo, que: "bailar", label: "juega con el dragón, a su lado, en su guardia de las hélices", vuela: true, anda: false, tarea: "volar" };
    });
    this.vivas.update(t, estados);
    const antes = this.ultimos;
    this.ultimos = estados.map((s, i) => ({ n: alive[i]!.n, x: s.x, y: s.y, z: s.z }));
    // The bee she is near (as a bee, within her length and a half; small and human, within 5 m), if any. Flying by the
    // dragon at hundreds of m/s she moves several lengths a frame: near where she is or where she was a frame ago
    // (PX-51: following her, she was always a frame ahead).
    let near: { s: EstadoAbeja; a: AbejaMiembro; d: number } | undefined;
    estados.forEach((s, i) => {
      const b = antes.find((u) => u.n === alive[i]!.n);
      const d = Math.min(Math.hypot(s.x - body.x, s.y - body.y, s.z - body.z), b ? Math.hypot(b.x - body.x, b.y - body.y, b.z - body.z) : Infinity);
      // O16: also where «Personajes» leaves her, beside the bee (`JUNTO_M`), so her card opens while she follows her.
      const cerca = s.forma === "humana" ? 5 : Math.max(1.5 * this.plan.cell.beeLength, this.plan.cell.beeLength / 2 + 2 * JUNTO_M);
      // O16: the bee she follows from «Personajes» counts as near (beside her, with her guardian in view: PX-51).
      if ((d < cerca || this.sigueA === alive[i]!.n) && (!near || d < near.d)) near = { s, a: alive[i]!, d };
    });
    this.near = near;
    // Under the comb or near it: the brood cell's stage and the bee by her.
    const P = this.plan;
    const g = P.gallery;
    // At her lookout too: its ground is the crown's (body.area «ciencias:cima»), and the label was missing there (PX-51).
    const m = this.mirador;
    const by = body.area === PUPA_AREA || (!!m && Math.hypot(body.x - m.x, body.z - m.z) < 12) || (body.x > g.x0 - 12 && body.x < g.x1 + 12 && body.z > g.z0 - 12 && body.z < g.z1 + 12);
    const C = camera.position;
    const B = P.panal?.caja;
    const A = AGUJERO_NEGRO;
    const cuna = P.cell.cuna;
    const enNube = cuna?.tipo === "esfera";
    const alcance = enNube ? esferaAbeja(P.cell.beeLength).r : A.alcance;
    const underCell = B
      ? Math.hypot(Math.max(B.x0 - C.x, 0, C.x - B.x1), Math.max(B.y0 - C.y, 0, C.y - B.y1), Math.max(B.z0 - C.z, 0, C.z - B.z1)) < 2 * P.cell.beeLength
      : Math.hypot(C.x - (cuna ?? A.centro).x, C.y - (cuna ?? A.centro).y, C.z - (cuna ?? A.centro).z) < alcance + 2 * P.cell.beeLength;
    const wait = nextBeeEggIn(this.k, minutes);
    const donde = B ? `Celda de la abeja, en su panal a ${Math.round(P.cell.midY)} m` : enNube ? "La abeja, en su esfera" : "La abeja, dentro del agujero negro";
    const otra = B ? "Celda de la abeja · vacía: otro huevo" : enNube ? "Su esfera · otra abeja nacerá" : "El agujero negro · otra abeja nacerá";
    const cell = by || underCell ? (wait !== undefined ? `${otra} en ${Math.ceil(wait / 60)} min` : `${donde} · ${look.stage.label}`) : "";
    const text = [cell, near ? this.line(near.a, near.s) : ""].filter(Boolean).join(" · ");
    if (this.tag.textContent !== text) this.tag.textContent = text;
    this.tag.classList.toggle("hidden", !text);
    this.paintCard();
  }

  private line(a: AbejaMiembro, s: EstadoAbeja): string {
    return `Abeja n.º ${a.n}, hechicera de nivel ${NIVEL_ABEJA}: ${etapaAbeja(a, this.now).label.split(" (")[0]} · ${this.dice(s.label)}`;
  }

  /**
   * What she does, said where she is: the day's labels (domain/abeja-miembro.ts JORNADA_ABEJA) speak of the ship's wall;
   * by her sphere (D120; her cloud, D64, until then) they say her sphere.
   */
  private dice(label: string): string {
    if (this.plan.cell.cuna?.tipo !== "esfera") return label;
    return label
      .replace(/la pared de la nave/g, "su esfera")
      .replace(/su sitio de la pared/g, "su sitio en la esfera")
      .replace(/, sobre el lago/g, "")
      .replace(/vigila la nave/g, "vigila su esfera")
      .replace(/bajo el techo/g, "sobre ella")
      .replace(/las bocas de los túneles/g, "el despegue de la montaña");
  }

  /** Near a bee: her card (who she is, what she does and her grimorio), shown by the orange button. */
  private paintCard(): void {
    const c = this.near;
    this.card.classList.toggle("hidden", !c);
    if (!c) {
      this.cardKey = "";
      return;
    }
    const key = `${c.a.n}|${c.s.label}|${c.s.forma}`;
    if (key === this.cardKey) return;
    this.cardKey = key;
    const forma = c.s.forma === "humana" ? `en su forma humana (${String(TALLA_ABEJA_HUMANA.value).replace(".", ",")} m)` : `en su forma de abeja (${Math.round(this.plan.cell.beeLength)} m)`;
    const hs = HECHIZOS_ABEJA.map((h) => `<li data-hechizo="${h.id}" title="${esc(h.efecto)}"><span class="ab-ico">${spellIcon(h.id, false)}</span><span>${esc(h.nombre)}</span></li>`).join("");
    this.card.innerHTML =
      `<div class="cm-head"><b>Abeja n.º ${c.a.n} · hechicera de nivel ${NIVEL_ABEJA}</b><small>${esc(etapaAbeja(c.a, this.now).label.split(" (")[0] ?? "")} · ${forma}</small></div>` +
      `<p class="cm-who">Ahora ${esc(this.dice(c.s.label))}.</p>` +
      `<p class="cm-who">Nació sabiendo todas las tareas del santuario 3 (sus ${STAGED_POSTS.length} puestos: cada día lleva otros) y todos sus hechizos, sin lecciones.</p>` +
      `<h4 class="ab-h">Su grimorio: los ${HECHIZOS_ABEJA.length} hechizos, enteros (todas sus opciones)</h4><ul class="ab-grimorio">${hs}</ul>`;
  }

  /** The orange button is the machines' panel's (her card); nothing else to offer. */
  offer(): boolean {
    return false;
  }
}
