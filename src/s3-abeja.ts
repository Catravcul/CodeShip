import * as THREE from "three";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { PUPA_AREA, pupaOfArea, type PupaPlan } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { advanceBee, beeLanded, nextBeeEggIn } from "@modules/aerial-sanctuary/domain/abeja";
import { maestroDeLeccion } from "@modules/aerial-sanctuary/data/maestros";
import { aprender, etapaAbeja, sabeTodo, siguienteLeccion, tramoAbeja, troncoDeReposo, vivaAbeja, type AbejaMiembro } from "@modules/aerial-sanctuary/domain/abeja-miembro";
import { colossalTrees } from "@modules/aerial-sanctuary/data/montana";
import { poseEnPosadero, type PosaderoVertical } from "@modules/fauna/domain/posadero";
import { LECCIONES_ABEJA, type LeccionAbeja } from "@modules/aerial-sanctuary/data/abeja-lecciones";
import { procedureReto } from "@modules/sanctuary-one/application/challenges";
import type { Chore } from "@modules/chores/domain/chore";
import { BeePupaView } from "./adapters/three/s3-bee-pupa";
import { AbejasVivas } from "./adapters/three/s3-abeja";
import { offerReto } from "./ui/interaction";
import { settings } from "./ui/settings-store";

type OpenChallenge = (chore: Chore, beat: (index: number, part: number) => void, done: (ok: boolean) => void) => void;

/** What sanctuary 3 saves of its bees (saves/domain/aerial-state.ts): the cell's clock and the members born of it. */
export interface AbejaState {
  readonly abejaK?: number;
  readonly abejas?: readonly AbejaMiembro[];
}

/**
 * Sanctuary 3's giant bee (docs/design/pupa-abeja.md; Berón 2026-12-07: «la abeja gigante debe seguir la lógica del
 * pulpo»), wired with one line each into aerial-sanctuary.ts as sanctuary 1 wires its octopus: the cell floating at the
 * pyramid's middle and its clock (domain/abeja.ts, drawn by s3-bee-pupa.ts); each bee born of it, once landed on her perch,
 * a member of the sanctuary (domain/abeja-miembro.ts, drawn by s3-abeja.ts) who learns on her perch with the orange
 * «Enseñar a la abeja…» button (data/abeja-lecciones.ts) and then has her own jornada.
 */
export class S3Abeja {
  readonly cellView: BeePupaView;
  readonly vivas: AbejasVivas;
  readonly plan: PupaPlan;
  /** The cell's clock: 0 laid … 1 emerging … landed on her perch (domain/abeja.ts BEE_LIFE). */
  k = 0;
  abejas: readonly AbejaMiembro[] = [];
  teaching?: { n: number; leccion: LeccionAbeja };
  private readonly tag: HTMLElement;
  private open?: OpenChallenge;
  private say?: (text: string, seconds?: number) => void;
  private near?: { a: AbejaMiembro; d: number };
  private now = 0;
  private hour = 0;

  constructor(hall: THREE.Object3D, ui: HTMLElement, L: S3Layout) {
    this.plan = pupaOfArea(L.areas.find((a) => a.id === PUPA_AREA)!);
    // T38 (D20): she rests clinging to the trunk of the colossal tree nearest the middle, never on the ground (T37 and
    // T25 will give the new trees' trunk and the comb: domain/abeja-miembro.ts troncoDeReposo).
    let tronco: PosaderoVertical | undefined | null = null;
    const P = this.plan;
    const suTronco = () => (tronco === null ? (tronco = troncoDeReposo(colossalTrees(), P, P.galleryY, P.cell.beeLength)) : tronco);
    // T35 (no island, D18): born, she flies down from her cell straight to that trunk.
    this.cellView = new BeePupaView(this.plan, () => {
      const t = suTronco();
      return t ? poseEnPosadero(t) : undefined;
    });
    hall.add(this.cellView.root);
    this.vivas = new AbejasVivas(this.plan, () => L.hollow.trees, () => L.hollow.gates.map((g) => g.in), suTronco);
    hall.add(this.vivas.root);
    this.tag = document.createElement("div");
    this.tag.className = "s3-pupa-etapa hidden";
    this.tag.setAttribute("role", "status");
    ui.appendChild(this.tag);
  }

  wire(open: OpenChallenge, say: (text: string, seconds?: number) => void): void {
    this.open = open;
    this.say = say;
  }

  restore(s: AbejaState | undefined): void {
    if (typeof s?.abejaK === "number") this.k = s.abejaK;
    this.abejas = s?.abejas ?? [];
  }
  snapshot(): AbejaState {
    return { abejaK: this.k, abejas: this.abejas };
  }

  /** Each frame: `days` of the sanctuary (fractional), its hour, where she is and the camera. */
  update(dt: number, days: number, hour: number, body: { x: number; y: number; z: number; area: string }, camera: THREE.Camera): void {
    this.now = days;
    this.hour = hour;
    const minutes = Number(settings.value.abejaMinutes);
    const before = this.k;
    this.k = advanceBee(this.k, dt, minutes);
    // Landed on her perch: a new member of the sanctuary (as the octopus out of its globe).
    if (beeLanded(before, this.k)) {
      const n = this.abejas.length + 1;
      this.abejas = [...this.abejas, { n, nacido: days, lecciones: [] }];
      this.say?.(`Ha nacido la abeja gigante n.º ${n}: ha salido de su celda, que flota en el centro de la pirámide, y ha bajado a agarrarse al tronco de un árbol colosal. Es un bebé: enséñale a hablar, a dibujar y sus tareas de abeja`, 9);
    }
    const t = performance.now() / 1000;
    const look = this.cellView.update(this.k, t);
    const alive = this.abejas.filter((a) => vivaAbeja(a, days));
    this.vivas.update(dt, t, alive, hour, days, this.teaching);
    // The bee she is near (on the perch, or within her length of one), if any.
    this.near = undefined;
    for (const a of alive) {
      const w = this.vivas.donde(a, hour);
      const d = Math.hypot(w.x - body.x, w.y - body.y, w.z - body.z);
      if (d < this.vivas.largo * 1.5 && (!this.near || d < this.near.d)) this.near = { a, d };
    }
    // On the perch or looking up from the island under the cell: the cell's stage and the bee by her.
    const P = this.plan;
    const g = P.gallery;
    const by = body.area === PUPA_AREA || (body.x > g.x0 - 12 && body.x < g.x1 + 12 && body.z > g.z0 - 12 && body.z < g.z1 + 12);
    const C = camera.position;
    const underCell = Math.hypot(C.x - P.cell.x, C.z - P.cell.z) < 3 * P.cell.r && C.y > P.cell.top - 4 * P.cell.h;
    const wait = nextBeeEggIn(this.k, minutes);
    const cell = by || underCell ? (wait !== undefined ? `Celda de la abeja · vacía: otro huevo en ${Math.ceil(wait / 60)} min` : `Celda de la abeja, flotando en el centro de la pirámide · ${look.stage.label}`) : "";
    const text = [cell, this.near ? this.line(this.near.a) : ""].filter(Boolean).join(" · ");
    if (this.tag.textContent !== text) this.tag.textContent = text;
    this.tag.classList.toggle("hidden", !text);
  }

  private line(a: AbejaMiembro): string {
    return `Abeja n.º ${a.n}: ${etapaAbeja(a, this.now).label.split(" (")[0]}, ${a.lecciones.length}/${LECCIONES_ABEJA.length} lecciones · ${tramoAbeja(a, LECCIONES_ABEJA, this.hour).label}`;
  }

  /**
   * The lesson a bee is learning now (the first one alive in her hours of learning, with something left), for the
   * maestros: its maestro goes to teach her at her perch (T11, data/maestros.ts).
   */
  pendiente(): { leccion: string } | undefined {
    for (const a of this.abejas) {
      if (!vivaAbeja(a, this.now) || tramoAbeja(a, LECCIONES_ABEJA, this.hour).que !== "aprender") continue;
      const l = siguienteLeccion(a, LECCIONES_ABEJA);
      if (l) return { leccion: l.id };
    }
    return undefined;
  }

  /** Near a bee awake with something left to learn: the orange «Enseñar a la abeja…» button. True while offered. */
  offer(): boolean {
    const c = this.near;
    if (!c || !this.open || this.teaching || tramoAbeja(c.a, LECCIONES_ABEJA, this.hour).que === "dormir") return false;
    const l = siguienteLeccion(c.a, LECCIONES_ABEJA);
    if (!l) return false;
    // With her maestro of that lesson (T11: the hall's insects are the maestros; data/maestros.ts).
    const m = maestroDeLeccion(l.id);
    offerReto(`Enseñar a la abeja n.º ${c.a.n}: ${l.icon} ${l.procedure.title} (${c.a.lecciones.length + 1} de ${LECCIONES_ABEJA.length})${m ? `, con ${m.nombre}` : ""}`, () => this.teach(c.a.n, l));
    return true;
  }

  /** Opens a lesson's challenge for bee `n` (the button, and the live checks). */
  teach(n: number, l: LeccionAbeja): void {
    if (!this.open) return;
    this.teaching = { n, leccion: l };
    this.open(
      procedureReto(l.procedure).chore,
      () => undefined,
      (ok) => {
        this.teaching = undefined;
        if (!ok) return;
        this.abejas = this.abejas.map((q) => (q.n === n ? aprender(q, LECCIONES_ABEJA, l.id) : q));
        const now = this.abejas.find((q) => q.n === n)!;
        if (sabeTodo(now, LECCIONES_ABEJA)) this.say?.(`La abeja n.º ${n} ya sabe todo lo que le hemos enseñado: desde hoy tiene su propia jornada (vigilar, polinizar los árboles colosales, llevar cargas y bailar para los insectos)`, 9);
      },
    );
  }
}
