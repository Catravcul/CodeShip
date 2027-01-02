import * as THREE from "three";
import type { S3Layout } from "@modules/aerial-sanctuary/data/layout";
import { BIOME_ISLAND } from "@modules/aerial-sanctuary/data/bioma-island";
import { BiomeLife, biomeGeo } from "@modules/aerial-sanctuary/application/biome-life";
import { realBiome } from "@modules/aerial-sanctuary/data/bioma-real";
import { settings } from "./ui/settings-store";
import { census, count, mass, dateLabel, monthOfDay, type CensusRow } from "@modules/aerial-sanctuary/domain/bioma";
import type { BiomeDef, SwarmSpec } from "@modules/aerial-sanctuary/data/bioma";
import { CROWDS } from "@modules/aerial-sanctuary/data/bioma-crowd";
import { crowdCounts, type CrowdCounts } from "@modules/aerial-sanctuary/domain/bioma-crowd";
import { STAGE_LABEL, type Stage } from "@modules/fauna/domain/life-cycle";
import { BiomeScene } from "./adapters/three/s3-biome-models";
import { StepShow } from "./adapters/three/interior/step-show";
import type { CubeFigure } from "./adapters/three/interior/figure";
import type { Chore } from "@modules/chores/domain/chore";
import { fieldAct, fieldJobs, type FieldJob } from "@modules/aerial-sanctuary/application/field-work";
import { focusReto, sheetLens } from "./adapters/three/interior/reto-focus";
import { chooseReto, offerReto } from "./ui/interaction";
import { RetoPicker } from "./ui/reto-picker";
import { NAVE_SEASON } from "@modules/aerial-sanctuary/data/bioma";
import type { AreaDef } from "@modules/aerial-sanctuary/data/layout";
import type { WayPoint } from "@modules/aerial-sanctuary/domain/route";
import { heightAt } from "@modules/aerial-sanctuary/domain/mountain";
import { MOUNTAIN, beltAt } from "@modules/aerial-sanctuary/data/bioma-island";
import { enLosPisos, perchasEnNubes, obstaculosVuelo, inHallScene, inHollow, recintoVuelo } from "@modules/aerial-sanctuary/data/montana";
import { caminoDeVuelo } from "@modules/aerial-sanctuary/domain/vuelo-esferas";
import { CENSUS_BOARD } from "@modules/aerial-sanctuary/data/campus-fixtures";
import { PUPA_AREA, pupaOfArea, type PupaPlan } from "@modules/aerial-sanctuary/data/pupa-abeja";
import { maestrosPlan } from "@modules/aerial-sanctuary/data/maestros";
import { perchasDe } from "@modules/aerial-sanctuary/application/maestros";
import { camasEnResidencia, sitioEnArea, sitioEnComedor } from "@modules/aerial-sanctuary/application/sitio-aula";
import { diaDelReloj } from "@modules/aerial-sanctuary/application/rotacion";
import { S3Maestros } from "./adapters/three/s3-maestros";
import { censoS2, type FaunaAbisal } from "@modules/aerial-sanctuary/application/fauna-abisal";

/** The sheet of a challenge (aerial-sanctuary.ts `openChallenge`): `beat` on each right step, `done` on closing. */
type OpenChallenge = (chore: Chore, beat: (index: number, part: number) => void, done: (ok: boolean) => void) => void;

/**
 * Sanctuary 3's biome (docs/design/bioma-s3.md), wired with one line each into aerial-sanctuary.ts: the island's
 * living food chain (application/biome-life.ts) drawn by s3-biome-models.ts, and the census board of the field station:
 * its card shows only through the orange button when she stands at the board (reglas.md §5.8), like any machine's.
 */
export class S3Biome {
  /** The mountain's real fauna outside, twice its real size (D87; data/bioma-real.ts), drawn with the mountain and its flora. */
  readonly real: BiomeLife;
  readonly view: BiomeScene;
  /** Game days added by the test hook (`skip`) to the board clock. */
  private offset = 0;
  private readonly card: HTMLElement;
  private cardKey = "";
  /** D103 (T80): in the 2, the deep-sea fauna whose census the hall's board shows (aerial-sanctuary.ts sets it). */
  abisal?: FaunaAbisal;
  private readonly board: { x: number; y: number; z: number };
  /** The hall's census board, in the breeding room (data/campus-fixtures.ts CENSUS_BOARD): its floor's height. */
  readonly hallBoard?: { x: number; y: number; z: number };
  /** At a census board: the hut's (the real fauna outside) or the breeding room's (the giant insects inside). */
  near = false;
  at: "" | "fuera" | "nave" = "";
  /** At the hut's field table: the orange «Reto: Mesa de campo» button (ui/interaction.ts, as in sanctuary 1). */
  nearDesk = false;
  private readonly desk: { x: number; y: number; z: number };
  /** The choice between the field jobs (sanctuary 1's picker). */
  readonly picker: RetoPicker;
  private jobs: FieldJob[] = [];
  /** The total the running job asks for (leopards, ibex or nests when she started it). */
  counted?: number;
  private camera?: THREE.PerspectiveCamera;
  private her = { x: 0, y: 0, z: 0, yaw: 0 };
  /** The ships' step player, for the field jobs' steps at the table. */
  readonly steps = new StepShow();
  private open?: OpenChallenge;
  private say?: (text: string, seconds?: number) => void;
  /** The job on the sheet now, and her field notebook (jobs done). */
  working?: string;
  readonly notebook: { when: string; text: string }[] = [];

  /** The bee's comb at the hollow's middle (data/pupa-abeja.ts; the bee and her cell: s3-abeja.ts). */
  readonly pupaAt: PupaPlan | undefined;
  /**
   * The hall's giant insects as MAESTROS (T11, Berón 2026-12-07: «son artificiales con inteligencia humana… son los
   * maestros de sanctuary3»): insect-humans with their jornada (data/maestros.ts). Nothing else lives in the hall: no
   * plants (T35, D18), no Carboniferous flora (D33, Berón 2026-12-09: «no vamos a incorporar la flora carbonífera hasta
   * próximo aviso»: its data waits, data/carbonifero.ts, data/plantas-nave.ts), no larvae (D7).
   */
  readonly maestros: S3Maestros;
  /** The points this adds to the way graph (the forest's: aerial-sanctuary.ts puts them in its map, one line). */
  readonly points: readonly WayPoint[];

  /** `scene`: the islands' root; `hall`: the hall's inside the mountain (aerial-sanctuary.ts draws one at a time). */
  constructor(scene: THREE.Object3D, ui: HTMLElement, private readonly L: S3Layout, hall: THREE.Object3D = scene) {
    // Outside, the island's real fauna and flora (Berón 2026-11-28: «volver a dejar sobre la montaña su flora y fauna real»; Galápagos since T81).
    // D87: under the rule of animals per person (the setting «Animales por persona», as in sanctuary 1) and drawn ×2.
    const real = realBiome(Number(settings.value.animalsPerPerson));
    this.real = new BiomeLife(biomeGeo(L.k), 5, real);
    this.view = new BiomeScene(L.k, real);
    scene.add(this.view.root);
    // The bee's comb: built into the hollow with the campus (data/montana.ts); read here from its area.
    // D64: the bee's (her cloud's) only in sanctuary 3.
    const pupaArea = L.areas.find((a) => a.id === PUPA_AREA);
    this.pupaAt = pupaArea ? pupaOfArea(pupaArea) : undefined;
    // The maestros, sleeping on the colossal trees' branches; they eat, train, do yoga and give class in the human
    // floors, at human size, each hour in the area the rotation gives them (D45, D46, T53: application/sitio-aula.ts);
    // out of the mountain (D7), with the islands. (The bee learns nothing from them: D34, T44.)
    // T64 (D64, D68): in the 2 (the water ship) the maestros are the giant water creatures; the insects, only in the 3.
    const nave = L.hollow.escena === "nave";
    const plan = maestrosPlan(nave ? 2 : 3);
    // D56 (T57): without the colossal trees, each rests and sleeps on a floor's sphere landing.
    // D62: on the clouds, on each floor's cloud's top beside its landing (montana.ts perchasEnNubes).
    const rellanos = L.hollow.entradas.filter((e) => e.esfera && e.kind !== "anillo");
    const perchas = L.hollow.escena === "nubes" ? perchasDe(plan, perchasEnNubes(L), "en la cima de la nube de un piso") : perchasDe(plan, rellanos);
    // T64: in the 2 their «outside» is the ship's water (they swim as their species): drawn with the hall.
    this.maestros = new S3Maestros(hall, ui, plan, perchas, nave ? hall : scene);
    this.maestros.vida.areaEn = (id, a, h, d) => sitioEnArea(L, id, a, h, d);
    this.maestros.vida.comedorEn = (id) => sitioEnComedor(L, id);
    // T77 (D98): duermen a talla humana en las literas de los aposentos de la Residencia, no en rellanos ni nubes.
    const camas = camasEnResidencia(L);
    const orden = plan.puestos.map((p) => p.def.id);
    this.maestros.vida.camaEn = (id) => camas[orden.indexOf(id)];
    // D43 (T51): in and out of the floors' glass spheres by their doors (inside the hall; outside, straight); D62: round
    // the floors' clouds and onto their landings.
    this.maestros.vida.vuelo = (a, b) => (enLosPisos(L, a.x, a.z, a.y) && enLosPisos(L, b.x, b.z, b.y) ? caminoDeVuelo(a, b, obstaculosVuelo(L), recintoVuelo(L)) : [a, b]);
    this.points = [];
    const p = L.graph.points.find((q) => q.id === "bioma:estacion:censo")!;
    this.board = { x: p.x, y: p.y, z: p.z };
    // On the breeding floor (sanctuary 1's cría floor, its board swapped: data/criadero.ts).
    const hb = L.hollow.s1.instances.find((f) => f.name === CENSUS_BOARD);
    if (hb) this.hallBoard = { x: hb.x, y: hb.y, z: hb.z };
    this.card = document.createElement("div");
    this.card.className = "cab-machine s3-censo hidden";
    this.card.setAttribute("role", "region");
    this.card.setAttribute("aria-label", "Censo");
    ui.appendChild(this.card);
    // The field table, against the hut's west wall (adapters' furniture at local (−4,5, 1,5)).
    this.desk = this.view.deskAt;
    scene.add(this.steps.root);
    this.picker = new RetoPicker(ui);
  }

  /** The hall's month (1–12) on its board's calendar (NAVE_SEASON): the 2's deep-sea fauna's rut goes by it (T80). */
  mesNave(): number {
    const st = this.real.state;
    return monthOfDay(st.day, (st.def.startDayOfYear + NAVE_SEASON.value) % 365);
  }

  /** The challenge sheet and the toast of aerial-sanctuary.ts (one line there). */
  wire(open: OpenChallenge, say: (text: string, seconds?: number) => void): void {
    this.open = open;
    this.say = say;
  }

  /** A field job on the sheet, acted out at the table: her notebook, the camera trap, the binoculars, the scope. */
  start(i: number): void {
    const job = this.jobs[i];
    if (!job?.open || !this.open || this.working) return;
    const r = job.reto;
    this.working = r.procedure;
    this.counted = job.total;
    // The shared reto stage (reto-focus.ts): she at the table facing it, the camera past her shoulder in the strip
    // the sheet leaves free.
    if (this.camera) focusReto(this.steps, this.camera, this.her, this.her.yaw, { x: this.desk.x, y: this.desk.y + 0.02, z: this.desk.z, sy: 0.75 });
    this.open(
      r.chore,
      (index, part) => {
        if (part === 0) this.steps.play(fieldAct(r.procedure!, index));
      },
      (ok) => {
        this.steps.clear();
        if (this.camera) sheetLens(this.camera, false);
        this.working = undefined;
        this.cardKey = "";
        if (!ok) return;
        const when = dateLabel(this.real.state.day);
        const n = count(job.total ?? 0);
        const text = r.procedure === "s3-colmenas-cerana" ? `Colmenas revisadas: ${n} colonias de abeja asiática` : r.procedure === "s3-transecto-mariposas" ? `Transecto de mariposas: ${n} apolos del Himalaya` : `Trampas de caída: ${n} escarabajos`;
        this.notebook.unshift({ when, text });
        this.notebook.splice(8);
        this.say?.(`${r.chore.title}: hecho. ${text}`, 5);
      },
    );
  }

  /** While a field job is on the sheet: she and the camera at the table (the step player); false otherwise. */
  frameReto(dt: number, camera: THREE.PerspectiveCamera, rig: THREE.Object3D, fig: CubeFigure): boolean {
    if (!this.steps.framing) return false;
    this.steps.frame(dt, camera, rig, fig);
    return true;
  }

  /**
   * At the table, the orange «Reto: Mesa de campo» button (ui/interaction.ts): it opens the choice of field jobs, the
   * ones out of season greyed with why. True while it is offered (the machines' panel then leaves the button alone).
   */
  offer(): boolean {
    if (!this.nearDesk) return false;
    const st = this.real.state;
    offerReto("Mesa de campo", () =>
      // The jobs as they are now: each asks for the island's total at this moment.
      chooseReto(this.picker, "Mesa de campo", (this.jobs = fieldJobs(st)).map((j, i) => ({ title: j.reto.chore.title, detail: `${j.reto.chore.exercises.length} pasos · ${j.reto.chore.scenario}`, ...(j.open ? {} : { locked: j.why ?? "Fuera de su época" }), run: () => this.start(i) }))),
    );
    return true;
  }

  /** Those someone else draws now (the one in a friendly duel). */
  ocultos: () => ReadonlySet<string> = () => new Set();

  /** Game days of the island now. */
  days(boardDays: number): number {
    return boardDays + this.offset;
  }

  /** Test hook: let `gameDays` pass on the island. */
  skip(gameDays: number): void {
    this.offset += gameDays;
  }

  /** `ojo`: where the maestros are seen from, if not the camera (D8: in the 2, the camera in the turning frame they live in). */
  update(dt: number, boardDays: number, hour: number, body: { x: number; y: number; z: number; area: string }, t: number, camera: THREE.Camera, yaw = 0, ojo?: THREE.Vector3): void {
    if (camera instanceof THREE.PerspectiveCamera) this.camera = camera;
    if (!this.working) this.her = { x: body.x, y: body.y, z: body.z, yaw };
    const onStage = body.area.startsWith("bioma");
    const inside = inHollow(body.x, body.y, body.z);
    const C = BIOME_ISLAND.centre.value;
    const far = Math.hypot(camera.position.x - C.x, camera.position.z - C.z);
    // Only the place she is in is drawn (aerial-sanctuary.ts showPlace): the other's animals are not posed, their chain lives on.
    this.real.tick(dt, this.days(boardDays), t, hour, body, onStage, !inside && far < 1600);
    // The mountain is seen from every island; its life is posed only from nearby (mobile budget): the chain lives on.
    if (!inside && far < 1600) {
      const rows = census(this.real.state);
      const cover: Record<string, number> = {};
      for (const r of rows) if (r.cover !== undefined) cover[r.id] = r.cover;
      const fuera = this.ocultos();
      this.view.update(t, fuera.size ? this.real.poses().map((p) => (fuera.has(String(p.id)) ? { ...p, hidden: true } : p)) : this.real.poses(), cover, undefined, camera.position);
    }
    // The maestros, the hall's only giant insects (D7): their day goes on wherever she is; drawn where she is.
    // The maestros are drawn with the scene she sees: the hall also from its tunnels (not only over its floor).
    // D62: on the clouds there is one scene: the floors' and the islands' maestros are drawn at once.
    const nubes = this.L.hollow.escena === "nubes";
    // T64: in the 2 their water and their bubbles are one scene too.
    this.maestros.update(dt, hour, diaDelReloj(boardDays), ojo ?? camera.position, body, nubes || this.L.hollow.escena === "nave" ? "ambos" : inHallScene(body.x, body.z));
    const by = (q: { x: number; y: number; z: number } | undefined, r: number) => !!q && Math.hypot(body.x - q.x, body.z - q.z) < r && Math.abs(body.y - q.y) < 1;
    // The hall's hangs on the wall over the insectaries: read from a step farther.
    this.at = this.working ? "" : onStage && by(this.board, 2.4) ? "fuera" : (inside || nubes) && by(this.hallBoard, 3.2) ? "nave" : "";
    this.near = !!this.at;
    this.nearDesk = onStage && !this.working && !this.near && Math.hypot(body.x - this.desk.x, body.z - this.desk.z) < 1.9 && Math.abs(body.y - this.desk.y) < 1;
    if (!this.nearDesk && this.picker.isOpen) this.picker.close();
    this.renderCard();
  }

  private renderCard(): void {
    const st = this.real.state;
    const ab = this.abisal && this.at === "nave" ? `|${this.abisal.eventos.length}|${this.abisal.eventos.at(-1)?.texto}|${this.abisal.mes()}` : "";
    const key = this.near ? `${this.at}|${Math.floor(st.day * 2)}|${st.events.length}|${st.events.at(-1)?.text}|${this.notebook.length}${ab}` : "";
    if (key === this.cardKey) return;
    this.cardKey = key;
    this.card.classList.toggle("hidden", !this.near);
    if (!this.near) return;
    const start = st.def.startDayOfYear;
    const events = st.events.slice(-10).reverse().map((e) => ({ when: dateLabel(e.day, start), text: e.text }));
    if (this.at === "fuera") {
      // The hut's board: the mountain's real fauna and flora, at real size; the field table's notebook.
      this.card.innerHTML = censusHtml(st.def, census(st), events, dateLabel(st.day, start), monthOfDay(st.day, start), {}, this.notebook, undefined, LOOK.fuera);
      return;
    }
    // The breeding room's (D7): the maestros, the hall's only giant insects, what each does now; nothing else lives in
    // the hall (no plants since T35; the Carboniferous flora waits, D33). Its date on the hall's own season (NAVE_SEASON).
    const maestros = this.maestros.last.map((h) => ({ id: h.id, text: h.label }));
    const nave = (start + NAVE_SEASON.value) % 365;
    this.card.innerHTML = censusHtml(st.def, [], [], dateLabel(st.day, nave), monthOfDay(st.day, nave), {}, undefined, undefined, { ...LOOK.nave, maestros, ...(this.maestros.plan.nivel === 2 ? { maestrosTitulo: "Los maestros: criaturas acuáticas gigantes con forma humana", title: "Censo del santuario 2", where: "La nave bajo el fondo marino" } : {}), ...(this.abisal ? { extra: abisalHtml(this.abisal) } : {}) });
  }
}

/** How each board says itself: its head, where it is, the titles of its groups. */
export interface CensusLook {
  readonly title: string;
  readonly where: string;
  readonly animals: string;
  readonly small: string;
  readonly plants: string;
  /** D7: the hall's maestros (its only giant insects) and what each does now (the hall's board). */
  readonly maestros?: readonly { id: string; text: string }[];
  /** T64: the board's heading for them (in the 2, the water creatures). */
  readonly maestrosTitulo?: string;
  /** D103 (T80): more of the board, after the maestros (in the 2, its deep-sea fauna). */
  readonly extra?: string;
  /** T81: the season of a month, if not the north's four (Galápagos: the hot season and the garúa). */
  readonly season?: (month: number) => string;
}
export const LOOK = {
  // T81: the island is Galápagos': hot and rainy from January to May, the cool garúa from June to December (bioma-real.ts).
  fuera: { title: "Censo de la isla", where: "Estación de investigación", animals: "Fauna real de Galápagos (a tamaño real)", small: "Insectos y peces", plants: "Plantas, de la costa a la pampa", season: (m: number) => (m <= 5 ? "estación cálida" : "garúa") },
  nave: { title: "Censo de la nave", where: "Criadero de insectos gigantes", animals: "Animales", small: "Los pequeños", plants: "Plantas" },
} as const satisfies Record<string, CensusLook>;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const SEASON = (m: number) => (m >= 12 || m <= 2 ? "invierno" : m <= 5 ? "primavera" : m <= 8 ? "verano" : "otoño");
const STAGES: readonly Stage[] = ["cria", "joven", "adulto", "anciano"];
const NEST_WORD = { colmena: "colmenas", nido: "nidos", hormiguero: "hormigueros" } as const;

/** The census card: each species with its count by stage, what it eats and who eats it, how fed it is; the last events. */
export function censusHtml(def: BiomeDef, rows: readonly CensusRow[], events: readonly { when: string; text: string }[], date: string, month: number, crowds: Readonly<Record<string, CrowdCounts>> = {}, notebook: readonly { when: string; text: string }[] | undefined = [], more?: { title: string; def: BiomeDef; rows: readonly CensusRow[]; chain: readonly string[] }, look: CensusLook = LOOK.nave): string {
  const row = (r: CensusRow) => {
    const s = (def.species.find((x) => x.id === r.id) ?? more?.def.species.find((x) => x.id === r.id))!;
    let n = "";
    if (r.kind === "animal") n = `<b class="cz-n">${r.count}</b> ${STAGES.filter((k) => r.stages[k] > 0).map((k) => `${STAGE_LABEL[k]} ${r.stages[k]}`).join(" · ") || "ninguno ahora"}`;
    else if (r.kind === "banco") {
      // Banks by their weight; how many, and the share of each age, in small print.
      const all = STAGES.reduce((t, k) => t + r.stages[k], 0) || 1;
      const ages = STAGES.filter((k) => r.stages[k] / all >= 0.005).map((k) => `${k === "cria" ? "huevos y crías" : STAGE_LABEL[k]} ${Math.round((r.stages[k] / all) * 100)} %`).join(" · ");
      const many = count(r.count);
      n = `<b class="cz-n">≈ ${mass(r.kg)}</b> <small class="cz-many">≈ ${many} ${/llones$/.test(many) ? "de " : ""}${(s as SwarmSpec).unit ?? "individuos"}${ages ? ` · ${ages}` : ""}</small>`;
    } else n = `<b class="cz-n">${Math.round((r.cover ?? 0) * 100)} %</b> de lo que cabe (${mass(r.kg)})`;
    const fed = r.kind === "planta" ? "" : r.fed < 0.8 ? ` · <b class="cz-hungry" aria-label="pasa hambre">⚠ come el ${Math.round(r.fed * 100)} %</b>` : "";
    const eats = r.eats.length ? `<small>Come: ${esc(r.eats.join(", "))}</small>` : "";
    const by = r.eatenBy.length ? `<small>Lo comen: ${esc(r.eatenBy.join(", "))}</small>` : "";
    const dead = Object.entries(r.deaths).filter(([, v]) => (v ?? 0) >= 1);
    const deaths = r.kind === "animal" && dead.length ? `<small>Muertes: ${dead.map(([c, v]) => `${c === "depredacion" ? "cazados" : c === "sin-madre" ? "crías sin madre" : c} ${Math.round(v!)}`).join(", ")} · nacidos ${r.births}</small>` : "";
    // The crowd each of them stands for (bioma-crowd.ts): what she sees on the mountain, burrows and nests.
    const c = crowds[r.id];
    const per = CROWDS.find((x) => x.species === r.id)?.perAdult;
    const seen = c && per && (c.adults + c.young > 0 || c.asleep) ? `<small class="cz-seen">${c.asleep ? "Pasan el invierno dentro del nido" : `Se ven ≈ ${count(c.adults + c.young)} obreras`} (×${String(per).replace(".", ",")} cada colonia)${c.nests ? ` · ${count(c.nests)} ${NEST_WORD[CROWDS.find((x) => x.species === r.id)?.nest ?? "nido"]}` : ""}</small>` : "";
    return `<li data-especie="${r.id}"><span class="cz-name">${esc(r.name)} <i>${esc(s.latin)}</i></span><span>${n}${fed}${r.note ? ` · ${esc(r.note)}` : ""}</span>${seen}${eats}${by}${deaths}</li>`;
  };
  const group = (title: string, kind: CensusRow["kind"]) => (rows.some((r) => r.kind === kind) ? `<h4>${esc(title)}</h4><ul class="cz-list">${rows.filter((r) => r.kind === kind).map(row).join("")}</ul>` : "");
  // D7: in the hall the only giant insects are the maestros (insect-humans by their spell; out of the mountain, insects).
  const maestros = look.maestros ? `<h4>${look.maestrosTitulo ?? "Los maestros: los únicos insectos gigantes de la nave"} (${look.maestros.length})</h4><ul class="cz-list">${look.maestros.map((m) => `<li data-especie="maestro-${m.id}"><span>${esc(m.text)}</span></li>`).join("")}</ul>` : "";
  return `<div class="cm-head"><b>${esc(look.title)}</b><small>${esc(look.where)} · ${esc(date)} · ${(look.season ?? SEASON)(month)}</small></div>
<div class="cz-body">${look.extra ?? ""}${maestros}${group(look.animals, "animal")}${group(look.small, "banco")}${group(look.plants, "planta")}
${more ? `<h4>${esc(more.title)}</h4><ul class="cz-list">${more.rows.filter((r) => r.kind !== "planta").map(row).join("")}</ul><p class="cz-note"><small>${more.chain.map(esc).join(". ")}.</small></p>` : ""}
${notebook ? `<h4>Cuaderno de campo (la mesa de campo)</h4><ul class="cz-events cz-notebook">${notebook.map((e) => `<li><small>${esc(e.when)}</small> ${esc(e.text)}</li>`).join("") || "<li>Aún nada anotado: las colmenas, el transecto de mariposas y las trampas se hacen en la mesa</li>"}</ul>` : ""}
${look.maestros && !events.length ? "" : `<h4>Últimos sucesos</h4><ul class="cz-events">${events.map((e) => `<li><small>${esc(e.when)}</small> ${esc(e.text)}</li>`).join("") || "<li>Aún nada</li>"}</ul>`}
<p class="cz-note"><small>Un año de la montaña dura 28 días de juego (Cold Sanctuary): cada día de juego son unos 13 días de vida.</small></p></div>`;
}

const NIVEL_S2 = { presa: "Presas: comen las fuentes y la nieve marina", meso: "Cazadores del medio", apice: "El de arriba" } as const;
/**
 * D103 (T80): the 2's deep-sea fauna on the hall's board, as the 3's hut board: each species with how many swim now
 * (the young apart), its rut and its season, the pregnant ones, what it eats and who eats it, how its mothers defend
 * their young; the last events (hunts, matings, births). application/fauna-abisal.ts censoS2.
 */
export function abisalHtml(f: FaunaAbisal): string {
  const filas = censoS2(f);
  const grupo = (nivel: keyof typeof NIVEL_S2) =>
    `<h4>${NIVEL_S2[nivel]}</h4><ul class="cz-list">${filas
      .filter((r) => r.nivel === nivel)
      .map(
        (r) =>
          `<li data-especie="${r.id}"><span class="cz-name">${esc(r.nombre[0]!.toUpperCase() + r.nombre.slice(1))}</span><span><b class="cz-n">${r.vivos}</b>${r.crias ? ` · crías ${r.crias}` : ""}${r.enCelo ? ` · <b class="cz-celo">en celo ${r.enCelo}</b>` : ""}${r.prenadas ? ` · esperan cría ${r.prenadas}` : ""}</span><small>Celo: ${esc(r.epoca)}</small><small>Come: ${esc(r.come.join(", "))}</small>${r.loComen.length ? `<small>Lo comen: ${esc(r.loComen.join(", "))}</small>` : ""}<small>Las madres: ${esc(r.madres)}</small>${r.cazados || r.nacidos ? `<small>Cazados ${r.cazados} · nacidos ${r.nacidos}</small>` : ""}</li>`,
      )
      .join("")}</ul>`;
  const ev = f.eventos.slice(-8).reverse();
  return `<h4>La fauna abisal (${filas.reduce((a, r) => a + r.vivos, 0)}, en los oasis de las fuentes)</h4>${grupo("presa")}${grupo("meso")}${grupo("apice")}<h4>Últimos sucesos del abismo</h4><ul class="cz-events">${ev.map((e) => `<li>${esc(e.texto)}</li>`).join("") || "<li>Aún nada</li>"}</ul>`;
}
