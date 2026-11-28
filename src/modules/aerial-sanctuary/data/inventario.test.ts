import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { CENTRE_FREE_M, HOLLOW, ISLE, ISLE_ROOMS, NAVE, SHORE, SPECIAL_FLOOR, TRAINING_TOWERS, ceilingAt, hollowPlan, specialFloorPlan } from "./montana";
import { WALL_BLOCKS, WALL_CROWNS } from "./pisos-pared";
import { roomSize } from "./layout";
import { CORE_DEF, gates } from "./bioma-island";
import { TOWERS } from "@modules/sanctuary-one/data/site";
import { CAMPUS_IN_S1, CAMPUS_RETOS } from "./campus";
import { PUPA_AREA, PUPA_GARDEN_AREA } from "./pupa-abeja";
import { LAKE_LARVAE, naveLake } from "./larvas-lago";
import { larvaHome } from "../domain/larvas-lago";
import { INSECT_SCALE, airBiome, carbonBiome } from "./bioma";
import { REAL_BIOME } from "./bioma-real";
import { CROWDS } from "./bioma-crowd";
import { NAVE_TREES, PERCH, navePlants, nearestPlant, plantKeepOut } from "./plantas-nave";
import { carbonHallGeo, hallGeo } from "../application/biome-life";
import { TRAINERS } from "./trainers";
import { RETO_COMPOUNDS } from "./retos-trazos";
import { CENSUS_BOARD } from "./campus-fixtures";
import { STORY_ROUTE } from "@modules/story/data/ruta";
import { FLY_GEARS, GRAVITY_CONTROL } from "../domain/gravity-control";
import { ASTEROIDS, CULTURES, MURAL_SCENES, OLYMPIANS, PLANETS, WALL_ART, solarGroup, wallArt, wallRectOf } from "./muros-nave";

/**
 * THE INVENTORY OF SANCTUARY 3 (docs/design/santuario3-estructura.md; Berón 2026-11-28: «utilízalo para detallar en docs
 * la estructura de sanctuary3 así evitamos que se pierdan features cuando se hagan cambios como acaba de pasar»). One
 * check for each key element of the canonical document: if a change loses one, this fails and says which. When an
 * element is retired on purpose (Berón asked), its check changes here and in the document, in the same commit.
 */
const L = buildLayout(1);
const plan = hollowPlan(L);
const area = (id: string) => L.areas.find((a) => a.id === id);
const inHall = (x: number, z: number) => Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z)) < NAVE.half;

describe("Inventario del santuario 3 (santuario3-estructura.md)", () => {
  it("§1 Fuera: la Isla de las alturas con su fauna y flora reales a tamaño real, y el helipuerto ante la compuerta sur", () => {
    expect(L.islands.find((i) => i.id === "bioma")?.name).toBe("Isla de las alturas");
    const ids = REAL_BIOME.species.map((s) => s.id);
    for (const id of ["ibice", "markhor", "bharal", "leopardo", "quebrantahuesos", "marmota", "pika", "pino", "enebro"]) expect(ids, id).toContain(id);
    expect(REAL_BIOME.drawScale ?? 1).toBe(1);
    expect(inHall(plan.heli.x, plan.heli.z)).toBe(false);
  });

  it("§2 Compuertas: tres en la cara sur, cada una con su lado de fuera, su muelle dentro y su estación de alfombras", () => {
    expect(plan.gates.map((g) => g.id).sort()).toEqual(gates().map((g) => g.id).sort());
    expect(plan.gates.length).toBe(3);
    for (const g of plan.gates) {
      expect(inHall(g.in.x, g.in.z), g.id).toBe(true);
      expect(inHall(g.out.x, g.out.z), g.id).toBe(false);
      expect(plan.stations.some((s) => s.id === `entrenamiento:compuerta-${g.id}:muelle:alfombras`), g.id).toBe(true);
    }
  });

  it("§3 La nave: otra escena, excavada 40 m bajo el mar, con techo de pirámide que acaba en punta, paneles grandes, jeroglíficos, olímpicos y el sol", () => {
    expect(NAVE.bottomY).toBe(-40);
    expect(ceilingAt(HOLLOW.x, HOLLOW.z)).toBe(NAVE.apexY);
    expect((NAVE.apexY - NAVE.wallTopY) / NAVE.half).toBeCloseTo(CORE_DEF.height / CORE_DEF.half, 2);
    expect(L.world.waters.find((w) => w.id === "lago-montana")).toMatchObject({ yBottom: -40 });
    expect(L.world.floors.some((f) => f.area === "entrenamiento:orilla" && f.y === SHORE.y)).toBe(true);
    // The island at the middle, round the pupa, at the lake's level.
    expect(area("entrenamiento:isla")).toBeDefined();
    expect(L.world.floors.some((f) => f.area === "entrenamiento:isla" && Math.hypot((f.x0 + f.x1) / 2 - HOLLOW.x, (f.z0 + f.z1) / 2 - HOLLOW.z) > ISLE.r - 20)).toBe(true);
    expect(plan.stations.some((s) => s.id === "entrenamiento:isla:alfombras" && s.reach === "santuario")).toBe(true);
    // The walls: big station panels; murals of seven cultures in three registers; the solar system round the apex.
    expect(WALL_ART.panelM).toBeGreaterThanOrEqual(40);
    expect(WALL_ART.rows.length).toBeGreaterThanOrEqual(3);
    const art = wallArt(wallRectOf(plan.residencia.board));
    expect(Object.keys(CULTURES).sort()).toEqual(["ajanta", "dunhuang", "egipcio", "griego", "inca", "maya", "teotihuacan"]);
    expect(art.plaques.filter((p) => p.kind === "egipcio").length).toBeGreaterThanOrEqual(9);
    const shown = art.plaques.flatMap((p) => p.content);
    for (const s of MURAL_SCENES) expect(shown, s.id).toContain(s.id);
    const gods = MURAL_SCENES.flatMap((s) => s.figures).filter((f) => OLYMPIANS.some((o) => o.id === f));
    expect(gods.length).toBe(OLYMPIANS.length);
    expect(art.cornice.length).toBeGreaterThanOrEqual(4);
    const sol = solarGroup();
    expect(sol.bodies.filter((b) => b.kind === "planeta").length).toBe(PLANETS.length);
    expect(sol.bodies.filter((b) => b.kind === "asteroide").length).toBe(ASTEROIDS.length);
  });

  it("§4 Edificios: los del santuario 1 y los dos de entrenamiento son árboles colosales, columnas hasta el techo; sus pisos y su cima nacen de los muros", () => {
    for (const t of TOWERS) expect(plan.s1.towers.some((q) => q.id === t.id), t.id).toBe(true);
    for (const t of TRAINING_TOWERS) expect(plan.s1.towers.some((q) => q.id === t.id), t.id).toBe(true);
    for (const t of plan.s1.towers) expect(t.column, t.id).toBeDefined();
    expect(plan.s1.towers.some((t) => t.cima)).toBe(true);
    // No floor of sanctuary 1 lost: every one of them, on a wall.
    for (const t of TOWERS) {
      const here = plan.s1.towers.find((q) => q.id === t.id)!;
      expect(here.floors.length, t.id).toBe(t.floors.length);
      expect(WALL_BLOCKS.some((b) => b.tower === t.id), t.id).toBe(true);
      if (t.cima) expect(WALL_CROWNS.some((b) => b.tower === t.id), t.id).toBe(true);
    }
  });

  it("§5 Pisos: las salas de entrenamiento en su piso especial lleno, el criadero en la isla y los servicios del campus en sus pisos", () => {
    for (const id of ["nbl", "svmf", "centrifuga", "supervivencia", "gimnasio", "trajes", "simulador-dragon", "simulador-lm", "robotica", "control", "medico", "crianza"]) expect(area(`entrenamiento:${id}`), id).toBeDefined();
    // The special floor: its own platform, all the training rooms on it, full (rooms over two thirds of it).
    expect(area(SPECIAL_FLOOR.id)).toBeDefined();
    for (const id of SPECIAL_FLOOR.cols.flat(2)) expect(area(`entrenamiento:${id}`)?.floorY, id).toBe(SPECIAL_FLOOR.y);
    const sp = specialFloorPlan(SPECIAL_FLOOR, (id) => roomSize(id, 1));
    expect(sp.roomArea / ((sp.rect.x1 - sp.rect.x0) * (sp.rect.z1 - sp.rect.z0))).toBeGreaterThan(0.66);
    // No partitions nor doors between the areas of a floor: low steps instead (Berón 2026-11-28).
    expect(L.fixtures.some((f) => /^Tarima/.test(f.name ?? ""))).toBe(true);
    expect(L.fixtures.filter((f) => /^(Tabique|Pared de la sala)/.test(f.name ?? "")).length).toBe(0);
    // The breeding room on the island, among the insects.
    for (const r of ISLE_ROOMS) {
      const a = area(`entrenamiento:${r.id}`)!;
      expect(Math.hypot(a.centre.x - HOLLOW.x, a.centre.z - HOLLOW.z), r.id).toBeLessThan(ISLE.r);
    }
    for (const id of Object.keys(CAMPUS_IN_S1)) expect(area(`entrenamiento:${id}`), id).toBeDefined();
    expect(Object.keys(CAMPUS_RETOS).length).toBeGreaterThan(0);
    expect(L.fixtures.some((f) => f.name === CENSUS_BOARD && inHall(f.x, f.z)), "el tablón del censo en el criadero").toBe(true);
  });

  it("§6 Alfombras: estación en el pie de cada edificio y en cada muelle, que vuelan a cualquier edificio", () => {
    for (const t of plan.s1.towers) expect(plan.stations.some((s) => s.tower === t.id && s.kind === "pie" && s.reach === "santuario"), t.id).toBe(true);
    expect(plan.stations.filter((s) => s.kind === "piso").length).toBeGreaterThan(20);
  });

  it("§7 La pupa en el centro libre, con su galería, su muelle y su jardín de tierra con helechos", () => {
    const p = area(PUPA_AREA)!;
    expect(Math.hypot(p.centre.x - HOLLOW.x, p.centre.z - HOLLOW.z)).toBeLessThan(1);
    expect(area(PUPA_GARDEN_AREA)).toBeDefined();
    const I = plan.pupa.island;
    expect(I.x1 - HOLLOW.x).toBeLessThan(CENTRE_FREE_M);
    expect(L.graph.points.some((q) => q.id.startsWith(`${PUPA_AREA}:muelle`))).toBe(true);
  });

  it("§8 El lago tiene sus larvas (4 especies reales con su ciclo), en el fondo bajo el agua, alrededor de la pupa", () => {
    expect(LAKE_LARVAE.map((s) => s.id).sort()).toEqual(["efimera", "libelula", "quironomido", "tricoptero"].sort());
    const keep = plantKeepOut(L.world.floors, plan.pupa.gallery);
    const lake = naveLake(plan.pupa, plan.trees, keep);
    const lago = L.world.waters.find((w) => w.id === "lago-montana")!;
    for (const s of LAKE_LARVAE)
      for (let i = 0; i < s.drawn; i++) {
        const h = larvaHome(s, i, lake, s.size.z * INSECT_SCALE.value);
        expect(inHall(h.x, h.z), `${s.id} ${i}`).toBe(true);
        expect(L.world.floors.some((f) => h.x > f.x0 && h.x < f.x1 && h.z > f.z0 && h.z < f.z1 && f.y > lake.floorY), `${s.id} ${i} bajo un suelo`).toBe(false);
        expect(lake.floorY).toBe(lago.yBottom);
      }
  });

  it("§9 Plantas por toda la nave: cada insecto gigante tiene dónde posarse", () => {
    const plants = navePlants(plan.pupa, plantKeepOut(L.world.floors, plan.pupa.gallery), carbonHallGeo().zone("bosque-carbonifero"));
    for (const t of NAVE_TREES) expect(plants.some((p) => p.species === t), t).toBe(true);
    expect(plants.some((p) => p.where === "jardin" && p.species === "psaronius")).toBe(true);
    for (const z of ["estepa", "rio", "pradera", "nieves"]) {
      const h = hallGeo().home(z, 3);
      expect(nearestPlant(plants, h.x, h.z), z).toBeLessThanOrEqual(PERCH.value.maxM);
    }
    for (const p of plants) expect(Math.hypot(p.x - HOLLOW.x, p.z - HOLLOW.z), p.species).toBeLessThan(ISLE.r);
  });

  it("§10 Fauna dentro: los insectos gigantes de Gilgit-Baltistán ×400, sus colonias y los gigantes del Carbonífero", () => {
    expect(airBiome(4).species.filter((s) => s.kind === "animal").length).toBeGreaterThanOrEqual(10);
    expect(airBiome(4).drawScale).toBe(INSECT_SCALE.value);
    expect(INSECT_SCALE.value).toBe(400);
    expect(carbonBiome(4).species.filter((s) => s.kind === "animal").map((s) => s.id)).toEqual(expect.arrayContaining(["arthropleura", "meganeura", "meganeuropsis"]));
    expect(CROWDS.length).toBeGreaterThan(0);
    // On the island at the middle, never on the quay along the walls (Berón 2026-11-28: «haz puesto fauna en el anillo
    // del borde de la piramide y es incorrecto»).
    for (const geo of [hallGeo(), carbonHallGeo()])
      for (const z of ["estepa", "rio", "pradera", "nieves", "bosque-carbonifero"])
        for (let seed = 0; seed < 20; seed++) {
          const h = geo.home(z, seed);
          expect(Math.hypot(h.x - HOLLOW.x, h.z - HOLLOW.z), `${z} ${seed}`).toBeLessThan(ISLE.r);
          expect(geo.isSea(h.x, h.z), `${z} ${seed}`).toBe(false);
        }
  });

  it("§11 Retirado a petición de Berón: la Starship inundada (2026-11-28, «retira la nodriza»)", () => {
    expect(L.areas.some((a) => /starship/i.test(a.id))).toBe(false);
  });

  it("§12 Personas y retos: las entrenadoras y cada reto trazado como compuesto", () => {
    expect(TRAINERS.length).toBeGreaterThanOrEqual(15);
    expect(RETO_COMPOUNDS.length).toBeGreaterThan(10);
  });

  it("§12 Historia: Doménica pasa directo del santuario 3 al 6 y se despide de Kushal, que sigue al 4", () => {
    expect(STORY_ROUTE.domenica).toEqual([3, 6]);
    expect(STORY_ROUTE.farewells).toContainEqual({ who: "Kushal", to: 4 });
  });

  it("§13 Control gravitatorio y residencia en el muro norte: del suelo al techo, la cama arriba, que se alcanza en 3D", () => {
    expect(GRAVITY_CONTROL.flyMs).toBeGreaterThan(0);
    // Its flying gears (◀ ▶ in the air, shown over the moving stick).
    expect(FLY_GEARS).toEqual([1, 3, 6, 9]);
    const res = plan.residencia;
    expect(res.board.y1).toBeGreaterThan(ceilingAt(HOLLOW.x, HOLLOW.z + NAVE.half - 1) - 1.5);
    expect(res.rooms.length).toBeGreaterThan(40);
    const bed = L.machines.find((m) => m.id === "residencia-cama");
    expect(bed?.area).toBe("entrenamiento:residencia");
    expect(bed?.up && bed.seat?.up).toBeTruthy();
    expect(plan.stations.some((s) => s.tower === "residencia" && s.reach === "santuario")).toBe(true);
    expect(Object.keys(CAMPUS_IN_S1)).not.toContain("residencia");
  });
});
