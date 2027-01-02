import { jefesDe } from "@modules/jefes/data/jefes";
import { sitiosJefesReino } from "./jefes-reino";
import { floorAt as sueloEn } from "../domain/walk";
import { N_MOLINOS, N_MOLINOS_ENERGIA, POTENCIA_MOLINO_KW, buildMolinos } from "./molinos-arbol";
import { HIDRAULICA, PELTON, buildHidraulica } from "./hidraulica-s3";
import { ARBOLES_COLOSALES } from "@modules/aerial-sanctuary/data/arboles-colosales";
import { describe, expect, it } from "vitest";
import { buildLayout } from "./layout";
import { FLUJO } from "./recepcion-s6";
import { rutaDelEncargo } from "../domain/fabrica";
import { GIANT, HOLLOW, NAVE, RHOMBUS, floorAt, isHallLake, SPECIAL_FLOOR, SALAS_ESPECIAL_S3, TRAINING_TOWERS, ceilingAt, colossalTrees, MARCO, hollowPlan, specialFloorPlan } from "./montana";
import { CEDRO, CEDRO_PARED, blockCorners } from "./arboles-colosales";
import { ESFERAS_PISO, radioCubierta } from "./pisos-esfera";
import { CENTRO_NUBES, MOLINOS_REINO, RING_MOLINOS_M, cimaDeNube } from "./pisos-nube";
import { roomSize } from "./layout";
import { BIOME_ISLAND, CORE_DEF, MOUNTAIN, gates } from "./bioma-island";
import { keptClear } from "../domain/mountain";
import { TOWERS } from "@modules/sanctuary-one/data/site";
import { CAMPUS_IN_S1, CAMPUS_RETOS } from "./campus";
import { PUPA_AREA, PUPA_POINT, esferaAbeja, reposoDeAbeja } from "./pupa-abeja";
import { DRAGON_CFG, DRONES_EN_ESCENA, padsDragon } from "./dragon-drones";
import { formacionDragon } from "../domain/dragon-drones";
import { DRAGON_AREA, TALLA_DRAGON, rondaDragon } from "./dragon";
import { QUETZAL_AREA, TALLA_QUETZAL } from "./quetzalcoatlus";
import { PALOMA_AREA } from "./emblemas-segunda-parte";
import { aLaPar } from "@modules/fauna/domain/protector";
import { morfologia } from "@modules/fauna/data/morfologia";
import { PLANTA_S2 } from "./fondo-marino";
import { NUBE_ABEJA } from "./pisos-nube";
import { TARIMA } from "./fixtures";
import { AULA, asientosEnComedor, huecosEnArea, sitiosEnAula } from "../application/sitio-aula";
import { PUESTOS_DEL_PERMISO } from "@modules/saves/domain/permiso-cohete";
import { postsOf } from "../application/initiation";
import { AREAS_NAVE, AREAS_ROTACION, COMEDOR_NAVE, QUE_EN_AREA } from "./areas-nave";
import { shortestWay } from "../domain/route";
import { LAKE_LARVAE, LARVAS_EN_LA_NAVE, naveLake } from "./larvas-lago";
import { larvaHome } from "../domain/larvas-lago";
import { INSECT_LENGTH, INSECT_SCALE, NAVE_SEASON, airBiome, carbonBiome, naveBiome, naveVida } from "./bioma";
import { CRIADERO, ATTRACTANTS } from "./criadero";
import { REAL_BIOME } from "./bioma-real";
import { CROWDS } from "./bioma-crowd";
import { EMBLEMA_S2_AREA, KRAKEN_AREA } from "./emblema-s2";
import { EMBLEMA_S2, FORMA_HUMANA, JORNADA_MAESTRO, MAESTROS, MAESTROS_S2, maestroDeLeccion, maestrosPlan } from "./maestros";
import { encargadosDelDia, entrenadorasDelDia } from "../application/rotacion";
import { CLASE, profesoresDelDia } from "../application/clase-elementales";
import { CATEGORIA_ENCARGADO, ENCARGADOS, encargadosDePuesto } from "./encargados";
import { DUELOS_INSECTOS } from "./duelos-insectos";
import { CAPA_ISLA, LLEGADA, REINO, RETIRADO_S3, areaRetirada, mundoDeZona, zonaDeArea } from "./reino-nubes";
import { UMBRAL_ZONAS, fondoReino, umbralBajada } from "../domain/umbral-zonas";
import { POSTS } from "../application/initiation";
import { INSECTOS_A_SUPERAR } from "@modules/saves/domain/aerial-state";
import { FORMA_ABEJA, HECHIZOS_ABEJA, JORNADA_ABEJA, NIVEL_ABEJA } from "../domain/abeja-miembro";
import { aulaDeAbeja } from "../application/abeja-jornada";
import { NAVE_TREES, branchPerches } from "./plantas-nave";
import { HALL_RING, carbonHallGeo, hallGeo } from "../application/biome-life";
import { TRAINERS } from "./trainers";
import { GEARS } from "../domain/gears";
import { PEOPLE_CATEGORY } from "@modules/tasks/application/areas";
import { RETO_COMPOUNDS } from "./retos-trazos";
import { CENSUS_BOARD } from "./campus-fixtures";
import { STORY_ROUTE } from "@modules/story/data/ruta";
import { FLY_GEARS, VUELO } from "../domain/vuelo-libre";
import { CULTURES, MURAL_FRAME, MURAL_PLANETS, MURAL_SCENES, OLYMPIANS, SUN_STORIES } from "./muros-nave";
import { AGUJERO_NEGRO, AGUJERO_NEGRO_VELO, CUERPOS, ESCALA, MOVIMIENTO, NACIMIENTO_EMBLEMA_S2, SOL, alcanceSistema, miradorDe, orbitaAlrededorDelSol, sistemaSolarEn } from "./centro-galactico";
import { ESFERA } from "./esfera";
import { CONSTELLATIONS } from "./constelaciones";
import { DOME, GALAXY_ON_SKY, SGR_A, SKY, domePoint, domePointAbajo, galaxyDome, milkyWay } from "./cielo-nave";

/**
 * THE INVENTORY OF SANCTUARY 3 (docs/design/santuario3-estructura.md; Berón 2026-11-28: «utilízalo para detallar en docs
 * la estructura de sanctuary3 así evitamos que se pierdan features cuando se hagan cambios como acaba de pasar»). One
 * check for each key element of the canonical document: if a change loses one, this fails and says which. When an
 * element is retired on purpose (Berón asked), its check changes here and in the document, in the same commit.
 */
/**
 * D61, D62 (2026-12-11): the hall inside the mountain, with its floors in glass spheres, goes to sanctuary 2 (`L`, «nave»:
 * its checks stay here until T61 moves them); sanctuary 3 is over the clouds (`N`, «nubes»): its floors each on its own
 * cloud, no hall, no gates.
 */
const L = buildLayout(1);
const plan = hollowPlan(L);
const N = buildLayout(1, "nubes");
const area = (id: string) => L.areas.find((a) => a.id === id);
const inHall = (x: number, z: number) => Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z)) < NAVE.half;

describe("Inventario del santuario 3 (santuario3-estructura.md)", () => {
  it("§1 Fuera: la Isla de las alturas con su fauna y flora reales al doble (D87), y el helipuerto en la explanada de la cara sur (donde estaba la compuerta sur; de allí se despega a las nubes, D62)", () => {
    expect(N.islands.find((i) => i.id === "bioma")?.name).toBe("Isla de las alturas");
    expect(N.hollow.heli).toEqual(plan.heli);
    expect(N.graph.points.find((p) => p.id === "entrenamiento:despegue")?.fly).toBeTruthy();
    expect(L.islands.find((i) => i.id === "bioma")?.name).toBe("Isla de las alturas");
    const ids = REAL_BIOME.species.map((s) => s.id);
    for (const id of ["tortuga", "iguana-terrestre", "iguana-marina", "piquero", "fragata", "gavilan", "opuntia", "scalesia", "palo-santo"]) expect(ids, id).toContain(id); // T81: Galápagos
    expect(REAL_BIOME.drawScale ?? 1).toBe(2); // D87: fuera, al doble
    expect(inHall(plan.heli.x, plan.heli.z)).toBe(false);
    // Where she starts, no plants nor stones (Berón 2026-12-07: «veo muchas piedras y hierba»).
    expect(keptClear(MOUNTAIN.value, plan.heli.x - BIOME_ISLAND.centre.value.x, plan.heli.z - BIOME_ISLAND.centre.value.z)).toBe(true);
  });

  it("§2 Compuertas: retiradas del 3 (D62: «quitamos el interior de la montaña»): ni compuertas, ni portales, ni túneles; siguen en la nave, que pasa al 2 (D61): tres en la cara sur, a ras del suelo en su portal, cada una con su túnel (sin muelle: D14)", () => {
    expect(N.hollow.gates).toHaveLength(0);
    expect(N.blocks.some((q) => q.look === "portal-compuerta" || q.look === "compuerta" || q.look === "hormigon-tunel")).toBe(false);
    expect(N.areas.some((a) => a.id.includes(":compuerta-"))).toBe(false);
    expect(N.hollow.entradas.some((e) => e.kind === "tunel")).toBe(false);
    expect(plan.gates.map((g) => g.id).sort()).toEqual(gates().map((g) => g.id).sort());
    expect(plan.gates.length).toBe(3);
    expect(MOUNTAIN.value.core?.portals?.length).toBe(3);
    for (const g of plan.gates) {
      expect(Math.max(Math.abs(g.in.x - HOLLOW.x), Math.abs(g.in.z - HOLLOW.z)), g.id).toBeLessThan(NAVE.sceneHalf);
      expect(area(`entrenamiento:compuerta-${g.id}:tunel`), g.id).toBeDefined();
      expect(L.blocks.some((q) => q.look === "portal-compuerta" && q.x0 < g.out.x && q.x1 > g.out.x), g.id).toBe(true);
      expect(inHall(g.out.x, g.out.z), g.id).toBe(false);
      expect(plan.entradas.some((s) => s.id === `entrenamiento:compuerta-${g.id}:tunel` && s.kind === "tunel"), g.id).toBe(true);
    }
  });

  it("§3 La nave: otra escena, una esfera (D36) llena de agua transparente de polo a polo (D23, D60) con burbujas de aire traspasables en cada piso y en cada cuerpo del sistema solar (D59, D60), sin isla (D18); toda ella es el espacio: en el centro el Sol (D78), el mayor a la ley de los planetas en una nave ×3 (D146), y a su alrededor los planetas en sus burbujas, cada uno en su órbita anidada, quieto, sin estatuas ni terrazas (D126); los pisos del santuario repartidos entre el Sol y todos los planetas, uno sobre otro (D79, D108, D126, D147); Sagitario A* en el polo de abajo, opuesto a la Vía Láctea (D78), transparente, con el sitio limpio donde nacerá el emblema del 2 (D126, D130); arriba, de fondo, la Vía Láctea con las constelaciones", () => {
    // D36 «¿puedes cambiar el rombo a una esfera?»: as high and as deep as the rhombus' points (1025 m), round the lake's
    // middle; D146 (T110): ×3 (3 075 m) for the Sun at its scale (data/tallas-nave.ts ESCALA_NAVE, one parameter).
    expect(ceilingAt(HOLLOW.x, HOLLOW.z)).toBe(NAVE.apexY);
    expect(NAVE.apexY).toBe(NAVE.r);
    expect(NAVE.r).toBe(RHOMBUS.point * ESCALA.nave.factor);
    expect(NAVE.nadirY).toBe(-NAVE.apexY);
    expect(floorAt(HOLLOW.x, HOLLOW.z)).toBe(NAVE.nadirY);
    expect(ceilingAt(HOLLOW.x + 600, HOLLOW.z + 300)).toBeCloseTo(Math.sqrt(NAVE.r ** 2 - 600 ** 2 - 300 ** 2), 6);
    // D23 «agua transparente», D60 «vas a llenar la nave de agua»: the whole sphere, with a bubble of air per floor.
    expect(L.world.waters.find((w) => w.id === "lago-montana")).toMatchObject({ yTop: NAVE.apexY, yBottom: NAVE.nadirY, ball: { r: NAVE.r - 0.5 } });
    // D95 (T76), D108: the floors in the solar system's spheres breathe their air (none has a bubble of its own).
    expect(L.world.waters.find((w) => w.id === "lago-montana")!.air).toHaveLength(L.hollow.esferas.filter((e) => e.def.esfera === undefined).length);
    // D18 «quita la isla»: no island nor grass; D34 (T43) «no recuerdo haber pedido que den clases en una tarima de la
    // isla»: no deck either: under the comb, only the lake (§11).
    expect(area("entrenamiento:isla")).toBeUndefined();
    expect(L.blocks.some((k) => (k.look === "hierba" || k.look === "tierra") && inHall(k.x0, k.z0))).toBe(false);
    expect(area("entrenamiento:centro")).toBeUndefined();
    // D17, D31: Sagittarius A* at the apex, facing the Sun at the lower point.
    expect(SGR_A).toMatchObject({ x: HOLLOW.x, y: NAVE.apexY, z: HOLLOW.z });
    // D2 (2026-12-08) «La pirámide del santuario 3 es el espacio»: no panels; the murals of seven cultures, round as
    // planets, orbit the apex, where the Sun's mural is (Christ healing people); the Milky Way, centred on the Sun, with
    // Sagittarius A* towards the north face; the walls' foot and the lake's bed, space too.
    expect(Object.keys(CULTURES).sort()).toEqual(["ajanta", "dunhuang", "egipcio", "griego", "maya", "song", "teotihuacan"]);
    expect(MURAL_PLANETS.map((p) => p.id)).toEqual(["mercurio", "venus", "tierra", "marte", "jupiter", "saturno", "urano", "neptuno"]);
    const shown = MURAL_PLANETS.flatMap((p) => p.scenes);
    for (const s of MURAL_SCENES) expect(shown, s.id).toContain(s.id);
    expect(MURAL_PLANETS.find((p) => p.kind === "egipcio")!.scenes.length).toBeGreaterThanOrEqual(12);
    const gods = MURAL_SCENES.flatMap((s) => s.figures).filter((f) => OLYMPIANS.some((o) => o.id === f));
    expect(gods.length).toBe(OLYMPIANS.length);
    // D78 (T68): Sagittarius A* at the lower pole (opposite the Milky Way overhead); the Sun in the middle, still, and the
    // planets round it in their bubbles.
    expect(AGUJERO_NEGRO.centro.y).toBeLessThan(ESFERA.centre.y - 0.75 * ESFERA.r);
    expect(AGUJERO_NEGRO.source).toMatch(/Event Horizon Telescope/);
    expect(CUERPOS.map((c) => c.id)).toEqual(["sol", ...MURAL_PLANETS.map((p) => p.id)]);
    expect(sistemaSolarEn(123)[0]!.centro).toEqual(ESFERA.centre);
    expect(CUERPOS.filter((c) => c.diaDias < 0).map((c) => c.id)).toEqual(["venus", "urano"]);
    // D78: the spheres much bigger (T58: the Sun's 21,9 m, Jupiter's 42,5 m); D108 (T83): the Sun ¼ of T68's and the
    // planets three times; D126 (T98): each planet on its orbit, the whole system inside the ship with room to spare;
    // one turn for all (MOVIMIENTO). D146 (T110): one law for all, the Sun too (3,1 Jupiters), the orbits nested.
    expect(SOL.radio / CUERPOS.find((c) => c.id === "jupiter")!.radio).toBeCloseTo(Math.sqrt(109.2 / 11.21), 6);
    expect(CUERPOS.filter((c) => c.radio > SOL.radio)).toEqual([]);
    expect(ESCALA.cabe).toBe(true);
    expect(alcanceSistema()).toBeLessThan(ESFERA.r - ESCALA.margenPared);
    for (const c of CUERPOS.slice(1)) expect(c.orbita!.a + c.radio, c.id).toBeLessThan(ESFERA.r - ESCALA.margenPared);
    // D8 (T131): they all turn as one, a turn in 6 h (the walking goes with them: domain/marco-giro.ts).
    expect(MOVIMIENTO.vueltaHoras).toBe(6);
    expect(sistemaSolarEn(3600)).not.toEqual(sistemaSolarEn(0));
    // D126: no statues nor terraces (the bubbles stay), each seen whole from its front viewpoint; the black hole see-through
    // with the birthplace of the 2's emblem clean inside it (D130).
    expect(L.world.floors.some((f) => f.area.includes(":terraza-"))).toBe(false);
    for (const c of CUERPOS) expect(miradorDe(c.id, 0).d, c.id).toBeGreaterThan(c.radio);
    expect(AGUJERO_NEGRO_VELO.opacidad).toBeLessThanOrEqual(0.3);
    expect(NACIMIENTO_EMBLEMA_S2.radio).toBeLessThan(AGUJERO_NEGRO.sombra);
    // T101 (D129, D130): the 2's emblem (the horseshoe crab, born in the black hole, whose lookout is inside it: one
    // enters to see it) and its protector (the kraken), each with its entry in the Mapa; in the 3's sky, neither.
    const emb = L.areas.find((a) => a.id === EMBLEMA_S2_AREA)!;
    const kra = L.areas.find((a) => a.id === KRAKEN_AREA)!;
    expect(emb.label).toMatch(/cangrejo herradura/);
    expect(kra.label).toMatch(/kraken/);
    const mir = L.graph.points.find((q) => q.id === emb.point)!;
    expect(Math.hypot(mir.x - AGUJERO_NEGRO.centro.x, mir.y - AGUJERO_NEGRO.centro.y, mir.z - AGUJERO_NEGRO.centro.z)).toBeLessThan(NACIMIENTO_EMBLEMA_S2.radio);
    expect(N.areas.some((a) => a.id === EMBLEMA_S2_AREA || a.id === KRAKEN_AREA)).toBe(false);
    // D79, D108, D126: every floor in a sphere of the solar system (the Sun and the four giants), none in its own
    // sphere, nor almost all in one; none lost (the 17 floors, the 3 big ones, the crown, the special floor, the plant).
    expect(L.hollow.esferas.every((e) => e.def.esfera !== undefined)).toBe(true);
    expect(L.hollow.esferas.length).toBe(21);
    // D147 (T110): in all nine bodies, two or three each.
    expect(new Set(L.hollow.esferas.map((e) => e.def.esfera))).toEqual(new Set(CUERPOS.map((c) => c.id)));
    for (const c of CUERPOS) expect(L.hollow.esferas.filter((e) => e.def.esfera === c.id).length, c.id).toBeGreaterThanOrEqual(2);
    expect(L.hollow.esferas.filter((e) => e.def.esfera === "sol").length).toBe(3);
    expect(SUN_STORIES.map((s) => s.id)).toEqual(["betesda", "samaritano", "zaqueo", "adultera", "sembrador"]);
    // D31: one neutral stone (the murals' frame); D15: the planets to scale (Mercury small by Jupiter), the Sun out of
    // the rule; D17: their orbits as threads; the real constellations round Sagittarius A*'s place on the map.
    expect(MURAL_FRAME.hex).toMatch(/^#[0-9a-f]{6}$/);
    const r = (id: string) => CUERPOS.find((c) => c.id === id)!.radio;
    // (D146: Mercury at the 58 m its two floors need.)
    expect(r("mercurio") / r("jupiter")).toBeLessThan(0.3);
    expect(CUERPOS.find((c) => c.id === "saturno")!.sx).toBeGreaterThan(1);
    expect(SUN_STORIES[0]!.title).toMatch(/Cristo/);
    expect(orbitaAlrededorDelSol(CUERPOS[1]!, 8)).toHaveLength(8);
    expect(CONSTELLATIONS.map((c) => c.id)).toEqual(expect.arrayContaining(["sagitario", "escorpio", "ofiuco"]));
    const mw = milkyWay();
    expect(mw.sgrA).toMatchObject({ x: 0, y: 0 });
    expect(mw.arms.some((a) => a.id === "orion")).toBe(true);
    expect(Math.hypot(galaxyDome(mw.sgrA).x, galaxyDome(mw.sgrA).y)).toBeLessThan(1e-9);
    expect(SKY.fromY).toBe(NAVE.waistY);
    // D63 (T59): the Milky Way wraps the whole sphere: its chart to the equator, its mirror under it (joined there).
    expect(DOME.thetaMaxDeg).toBe(90);
    expect(GALAXY_ON_SKY.rimDeg).toBeGreaterThan(82);
    const eq = { x: HOLLOW.x + NAVE.r, y: NAVE.waistY, z: HOLLOW.z };
    expect(domePointAbajo(eq)).toEqual(domePoint(eq));
  });

  it("§4 Edificios: los del santuario 1 y los dos de entrenamiento, sin árbol-edificio ni nada en el lago (sin raíz a flote ni estación: D42, T51); los árboles colosales, cedros del Líbano de bloques girados que nacen de la pared a igual distancia (D44: un marco), con sus pisos de ramas sin hojas ni flores; sus pisos y su cima, cada uno en su esfera de cristal alrededor del centro (D43)", () => {
    for (const t of TOWERS) expect(plan.s1.towers.some((q) => q.id === t.id), t.id).toBe(true);
    for (const t of TRAINING_TOWERS) expect(plan.s1.towers.some((q) => q.id === t.id), t.id).toBe(true);
    for (const t of plan.s1.towers) expect(t.column, t.id).toBeDefined();
    // D44 (2026-12-10): «árboles colosales que nazcan de las paredes… al compartir una distancia igual… como un marco».
    // D56 (2026-12-11): «también se pueden quitar momentáneamente los árboles colosales» (ARBOLES_COLOSALES.activos).
    const trees = colossalTrees();
    if (!ARBOLES_COLOSALES.activos) expect(trees).toEqual([]);
    else expect(trees.length).toBeGreaterThanOrEqual(CEDRO_PARED.value.count - 6);
    for (const g of trees) {
      expect(Math.hypot(g.foot.x - HOLLOW.x, g.foot.y - NAVE.waistY, g.foot.z - HOLLOW.z), g.id).toBeCloseTo(NAVE.r, 6);
      for (const b of g.wood) for (const p of blockCorners(b)) expect(Math.hypot(p.x - HOLLOW.x, p.y - NAVE.waistY, p.z - HOLLOW.z), `${g.id} ${b.chain}`).toBeGreaterThan(MARCO.core - 30);
      expect(new Set(g.wood.filter((b) => b.kind === "brazo").map((b) => b.chain.split("-")[1])).size, g.id).toBeGreaterThanOrEqual(2);
      // D32 (2026-12-09) «quítalas, pues cubren mucho la vista… muchas ramas»: no foliage; fine twigs instead.
      expect("leaves" in g, g.id).toBe(false);
    }
    if (trees.length) expect(trees.reduce((n, g) => n + g.wood.filter((b) => b.kind === "ramilla").length, 0)).toBeGreaterThan(trees.reduce((n, g) => n + g.wood.filter((b) => b.kind === "rama").length, 0) * 0.8);
    expect(plan.s1.towers.some((t) => t.cima)).toBe(true);
    // No floor of sanctuary 1 lost: every one of them, in its glass sphere (D43, T51: no longer on the walls).
    for (const t of TOWERS) {
      const here = plan.s1.towers.find((q) => q.id === t.id)!;
      expect(here.floors.length, t.id).toBe(t.floors.length);
      t.floors.forEach((_, i) => expect(plan.esferas.some((e) => e.def.tower === t.id && e.def.piso === i), `${t.id} ${i}`).toBe(true));
      if (t.cima) expect(plan.esferas.some((e) => e.def.tower === t.id && e.def.cima), t.id).toBe(true);
    }
    // And (D65, T65) the 2's plant of self-sufficiency in a bubble of its own (data/fondo-marino.ts).
    expect(plan.esferas.length).toBe(ESFERAS_PISO.length + 1);
    expect(plan.esferas.some((e) => e.def.id === PLANTA_S2.def.id)).toBe(true);
    expect(N.hollow.esferas.some((e) => e.def.id === PLANTA_S2.def.id)).toBe(false);
  });

  it("§4b D62, D73–D76: el 3 sobre las nubes: cada piso (los del santuario 1, la cima de Ciencias y el piso especial) sobre su propia nube, en una corona alrededor de la cumbre, sin esfera, cristal ni losa; los edificios-árbol desmontados, y lo que estaba sobre el mar (casquetes, muelle, plataforma, pista) sobre nubes, colosales las grandes; el mar, de agua", () => {
    // 2026-12-11 07:29 (D73) «las nubes deben estar todas alrededor de la punta de la montaña»; (D74) «los edificio-árbol se
    // supone que se desmontan, y sus pisos que no estén vacíos pasan a nubes… la pista de aterrizaje también… a una nube»;
    // (D76) «el agua que rodeaba la isla se convirtió en nubes… debe volver a ser agua».
    // D139 (T106, 2026-12-14 «todos los pisos deben distribuirse en edificios-árbol que también sean molinos o que sea el
    // lanza cohetes»): no floor floats alone any more: each is on a molino-árbol's trunk, round the summit (§15).
    for (const e of N.hollow.esferas) expect(Math.abs(Math.hypot(e.burbuja.c.x - CENTRO_NUBES.x, e.burbuja.c.z - CENTRO_NUBES.z) - RING_MOLINOS_M), e.def.id).toBeLessThan(120);
    for (const e of N.hollow.esferas) expect(MOLINOS_REINO.some((m) => m.id === e.def.tower) || e.def.especial, e.def.id).toBe(true);
    expect(N.lifts).toHaveLength(0);
    expect(N.props.some((q) => q.kind === "tree" || q.kind === "lift-shaft")).toBe(false);
    // D139: the two controls left their clouds for the launch pad's column and the Campos molino.
    // D140 (T107): and the Starship tower's, the reception of the 6.
    // D144 (T109): the launch pad and the Starship tower on no cloud: their columns come up from the sea (columnas-reino.test.ts).
    expect(N.nubes!.estructuras.map((e) => e.id).sort()).toEqual(["lanzadera", "muelle", "parque", "pista"]);
    expect(N.world.waters.find((w) => w.id === "mar")).toBeDefined();
    const P = N.hollow;
    expect(P.escena).toBe("nubes");
    for (const t of TOWERS) {
      t.floors.forEach((_, i) => expect(P.esferas.some((e) => e.def.tower === t.id && e.def.piso === i), `${t.id} ${i}`).toBe(true));
      if (t.cima) expect(P.esferas.some((e) => e.def.tower === t.id && e.def.cima), t.id).toBe(true);
    }
    expect(P.esferas.some((e) => e.def.especial)).toBe(true);
    // The 20 of the campus (the 18 of sanctuary 1, the crown, the special floor) and the 6 upkeep floors of molinos 1 and 2.
    expect(P.esferas.length).toBe(26);
    for (const e of P.esferas) {
      expect(inHall(e.burbuja.c.x, e.burbuja.c.z), e.def.id).toBe(false);
      expect(e.suelo, e.def.id).toBeGreaterThan(300);
      // D139: on its molino, no deck round it (its landing is on the floor itself).
      expect(N.world.floors.some((f) => f.id.startsWith(`${e.def.id}:cubierta-`)), e.def.id).toBe(false);
      const r = N.graph.points.find((q) => q.id === `${e.def.id}:rellano`)!;
      expect(N.world.floors.some((f) => (f.area === e.def.id || f.area.startsWith(`${e.def.id}`) || (e.def.especial && f.area === SPECIAL_FLOOR.id)) && Math.abs(f.y - r.y) < 0.05 && r.x >= f.x0 && r.x <= f.x1 && r.z >= f.z0 && r.z <= f.z1) || e.def.especial, e.def.id).toBe(true);
    }
    expect(N.world.waters.some((w) => isHallLake(w.id))).toBe(false);
    expect(N.areas.some((a) => a.id === "entrenamiento:montana" || a.id === "entrenamiento:lago")).toBe(false);
    expect(N.areas.find((a) => a.id === "entrenamiento:nubes")).toBeDefined();
    // The special floor's rooms at its cloud's height; the campus's services on their floors.
    const sf = P.esferas.find((e) => e.def.especial)!;
    // T91 (D119): in the 3 only the suit-up room stays; the cuartel's rooms are the 2's (its «nave» keeps them).
    for (const id of SPECIAL_FLOOR.cols.flat(2)) expect(N.areas.find((a) => a.id === `entrenamiento:${id}`)?.floorY, id).toBe(SALAS_ESPECIAL_S3.includes(id) ? sf.suelo : undefined);
    expect(N.machines.filter((m) => m.post !== undefined && m.post >= 1 && m.post <= 10 && m.area.startsWith("entrenamiento:")).map((m) => `${m.id}@${m.area}`), "ningún puesto del cuartel en el 3").toEqual([]);
    for (const id of Object.keys(CAMPUS_IN_S1)) expect(N.areas.find((a) => a.id === `entrenamiento:${id}`), id).toBeDefined();
    // From the islands (the helipad's apron) one flies to every floor's landing and back (Áreas «Ir»).
    for (const e of P.entradas) expect(shortestWay(N.graph, "entrenamiento:helipuerto:centro", e.point), e.id).toBeDefined();
    // D105 (T84) «los anillos de pisos del 3 pasan a ser nubes»: the cloud tops' outline (data/pisos-nube.ts cimaDeNube)
    // stays for the structures' clouds; the floors have none since D139.
    const d = cimaDeNube({ x: 0, z: 0 }, 50, 0).map((p) => Math.hypot(p.x, p.z));
    expect(Math.min(...d)).toBeGreaterThanOrEqual(50 - 1e-6);
  });

  it("§5 Pisos: las salas de entrenamiento en su piso especial lleno, el criadero en el piso de cría del santuario 1 y los servicios del campus en sus pisos", () => {
    for (const id of ["nbl", "svmf", "centrifuga", "supervivencia", "gimnasio", "trajes", "simulador-dragon", "simulador-lm", "robotica", "control", "medico", "crianza"]) expect(area(`entrenamiento:${id}`), id).toBeDefined();
    // The special floor: its own platform, all the training rooms on it, full (rooms over two thirds of it).
    expect(area(SPECIAL_FLOOR.id)).toBeDefined();
    // D119 (T95): in the ship (the 2) it is the Cuartel de entrenamiento, with post 6 in the ship's water beside it.
    expect(area(SPECIAL_FLOOR.id)?.label).toContain("Cuartel de entrenamiento");
    expect(area("cuartel:agua-nave")).toBeDefined();
    expect(L.machines.find((m) => m.id === "nbl-agua")?.post).toBe(6);
    for (const id of SPECIAL_FLOOR.cols.flat(2)) expect(area(`entrenamiento:${id}`)?.floorY, id).toBe(SPECIAL_FLOOR.y);
    const sp = specialFloorPlan(SPECIAL_FLOOR, (id) => roomSize(id, 1));
    expect(sp.roomArea / sp.pieces.reduce((a, q) => a + (q.x1 - q.x0) * (q.z1 - q.z0), 0)).toBeGreaterThan(0.66);
    // No partitions nor doors between the areas of a floor: low steps instead (Berón 2026-11-28).
    expect(L.fixtures.some((f) => /^Tarima/.test(f.name ?? ""))).toBe(true);
    expect(L.fixtures.filter((f) => /^(Tabique|Pared de la sala)/.test(f.name ?? "")).length).toBe(0);
    // The breeding: on sanctuary 1's cría floor, its pieces adapted to the giant insects (Berón 2026-11-28); none at the middle.
    expect(area("entrenamiento:crianza")?.tower?.id).toBe("servicios");
    const cr = plan.s1.instances.filter((i) => i.area === CRIADERO.area);
    for (const m of Object.values(CRIADERO.swaps)) expect(cr.some((i) => i.model === m), m).toBe(true);
    for (const m of Object.keys(CRIADERO.swaps)) expect(cr.some((i) => i.model === m), m).toBe(false);
    for (const id of ["crianza-concentrado", "crianza-educar", "crianza-moscas", "crianza-colmena"]) expect(L.machines.find((m) => m.id === id)?.area, id).toBe("entrenamiento:crianza");
    for (const s of airBiome(4).species) if (s.kind === "animal") expect(ATTRACTANTS.value[s.id], s.id).toBeDefined();
    for (const id of Object.keys(CAMPUS_IN_S1)) expect(area(`entrenamiento:${id}`), id).toBeDefined();
    expect(Object.keys(CAMPUS_RETOS).length).toBeGreaterThan(0);
    expect(plan.s1.instances.some((f) => f.name === CENSUS_BOARD && f.area === CRIADERO.area && inHall(f.x, f.z)), "el tablón del censo en el criadero").toBe(true);
  });

  it("§6 Volar en vez de alfombras (D42): sin estaciones (ni las raíces a flote de T52); de cada rellano de esfera y borde de túnel se vuela a cualquier otro, entrando y saliendo por las puertas", () => {
    expect(plan.s1.carpets.length).toBe(0);
    expect(plan.s1.instances.some((i) => i.model === "estacion-alfombras" || i.model === "res-alfombras")).toBe(false);
    expect(L.graph.points.some((p) => p.carpet)).toBe(false);
    for (const g of plan.gates) expect(plan.entradas.some((s) => s.id === `entrenamiento:compuerta-${g.id}:tunel` && s.kind === "tunel"), g.id).toBe(true);
    for (const t of plan.s1.towers) expect(L.areas.some((a) => a.id === `entrenamiento:${t.id}:pie`), t.id).toBe(false);
    for (const e of plan.esferas) expect(plan.entradas.some((s) => s.esfera === e.def.id && s.kind !== "anillo"), e.def.id).toBe(true);
    const links = new Set(L.graph.links.map(([a, b]) => `${a}|${b}`));
    for (const a of plan.entradas) for (const b of plan.entradas) if (a !== b) expect(links.has(`${a.point}|${b.point}`) || links.has(`${b.point}|${a.point}`), `${a.id} → ${b.id}`).toBe(true);
  });

  it("§7 La abeja: los insectos gigantes son del aire (D64): nace en su esfera blanquecina transparente (D120, ya no en una nube), junto a la cima de Ciencias, con la boca de su celda hacia ella; reposa y duerme agarrada a la esfera; en la nave (el 2) ya no está", () => {
    // 2026-12-11 (D64) «los insectos gigantes pertenecen al aire por lo cual se quedan en sanctuary3»; 2026-12-12 (D120) «la abeja nace en una esfera blanquecina transparente».
    const P = N.hollow.pupa;
    expect(P.panal).toBeUndefined();
    expect(P.cell.cuna?.tipo).toBe("esfera");
    expect(Math.hypot(P.cell.x - NUBE_ABEJA.x, P.cell.z - NUBE_ABEJA.z)).toBeLessThan(esferaAbeja().r);
    expect(reposoDeAbeja(P.cell, 1).superficie).toBe("esfera");
    const p = N.areas.find((a) => a.id === PUPA_AREA)!;
    expect(Math.hypot(p.centre.x - NUBE_ABEJA.x, p.centre.z - NUBE_ABEJA.z)).toBeLessThan(1);
    expect(p.point).toBe(PUPA_POINT);
    expect(shortestWay(N.graph, "entrenamiento:despegue", PUPA_POINT)).toBeDefined();
    expect(N.hollow.obstaculos.some((o) => o.id === "esfera-abeja")).toBe(true);
    // In the ship (sanctuary 2): nothing of her (no area, no lookout).
    expect(area(PUPA_AREA)).toBeUndefined();
    expect(area(`${PUPA_AREA}-jardin`)).toBeUndefined();
    expect(L.graph.points.some((q) => q.id === PUPA_POINT)).toBe(false);
    expect(L.world.floors.some((f) => f.area === PUPA_AREA)).toBe(false);
  });

  it("§7b La abeja nace hechicera de nivel 3 (D34): sabe los hechizos del 3 sin lecciones; en las clases y los pisos, en su forma humana (1,85 m, D41), con su sitio en el aula", () => {
    // 2026-12-09 (D34): «la abeja ya nace como una hechicera nivel 3… puede transformarse en su forma humana pequeña y
    // entrar en las clases y demás pisos, y cumple una jornada; no hace falta que nadie le enseñe».
    expect(NIVEL_ABEJA).toBe(3);
    expect(HECHIZOS_ABEJA.map((h) => h.id)).toContain(FORMA_HUMANA.id);
    // T56 (D53): the minimum of spells, merged by shared base (10 in the 3, each with its options).
    expect(HECHIZOS_ABEJA.length).toBeGreaterThanOrEqual(10);
    const humana = JORNADA_ABEJA.filter((t) => FORMA_ABEJA[t.que] === "humana").map((t) => t.que);
    expect(new Set(humana)).toEqual(new Set(["puesto", "clase"]));
    expect(aulaDeAbeja(L, 1, 16, 0)).toBeDefined();
    for (const m of MAESTROS) for (const l of m.lecciones) expect(l).not.toMatch(/^abe-/);
  });

  it("§8 El lago: los datos de sus larvas (4 especies reales con su ciclo) siguen, en el fondo bajo el agua; desde D7 no se dibujan (§11)", () => {
    expect(LAKE_LARVAE.map((s) => s.id).sort()).toEqual(["efimera", "libelula", "quironomido", "tricoptero"].sort());
    const lake = naveLake(plan.pupa, plan.trees, []);
    const lago = L.world.waters.find((w) => w.id === "lago-montana")!;
    for (const s of LAKE_LARVAE)
      for (let i = 0; i < s.drawn; i++) {
        const h = larvaHome(s, i, lake, s.size.z * INSECT_SCALE.value);
        expect(inHall(h.x, h.z), `${s.id} ${i}`).toBe(true);
        // (The solar system's spheres and their floors, D95, D108, high over the bottom, are not a floor over it.)
        expect(L.world.floors.some((f) => f.y < lake.floorY + 100 && h.x > f.x0 && h.x < f.x1 && h.z > f.z0 && h.z < f.z1 && f.y > lake.floorY), `${s.id} ${i} bajo un suelo`).toBe(false);
        expect(lake.floorY).toBeGreaterThan(lago.yBottom);
      }
  });

  it("§9 Plantas: ninguna en la nave; la flora del Carbonífero, en espera de Berón (D33: «hasta próximo aviso»), solo sus datos; los insectos se posan y anidan en las ramas de los árboles colosales", () => {
    // D33 (2026-12-09): «no vamos a incorporar la flora carbonífera hasta próximo aviso»: its species wait in the data, not
    // in the scene, its forest nor the hall's census (src/s3-biome.ts; PX-51).
    expect(NAVE_TREES.length).toBe(5);
    expect(L.areas.some((a) => a.id === "entrenamiento:bosque-carbonifero")).toBe(false);
    // 2026-12-07: «tendrán suficiente área en sus ramas para todos los insectos (posarse, hacer nidos)»; sin árboles (D56), ninguna.
    if (!ARBOLES_COLOSALES.activos) return expect(branchPerches()).toEqual([]);
    const perches = branchPerches();
    expect(perches.length).toBeGreaterThanOrEqual(4 * 100);
    // On the trees over the lake (D44: those under it are in the water).
    expect(new Set(perches.map((p) => p.tree)).size).toBeGreaterThanOrEqual(colossalTrees().filter((g) => g.foot.y > 400).length);
    expect(colossalTrees().reduce((n, g) => n + g.nests.length, 0)).toBeGreaterThanOrEqual(4 * CEDRO.tiers.value * 2);
  });

  it("§10 Fauna dentro: los insectos gigantes de Gilgit-Baltistán ×400 desde su largo real, en la estación de la nave, y sus colonias", () => {
    expect(airBiome(4).species.filter((s) => s.kind === "animal").length).toBeGreaterThanOrEqual(10);
    expect(airBiome(4).drawScale).toBe(INSECT_SCALE.value);
    expect(INSECT_SCALE.value).toBe(400);
    for (const s of airBiome(4).species) if (s.kind === "animal") expect(s.size.z, s.id).toBeCloseTo(INSECT_LENGTH[s.id]!.value, 6);
    for (const id of ["mosca", "cucaracha"]) expect(airBiome(4).species.some((s) => s.id === id), id).toBe(true);
    expect(naveBiome(4).startDayOfYear).toBe((airBiome(4).startDayOfYear + NAVE_SEASON.value) % 365);
    expect(CROWDS.length).toBeGreaterThan(0);
    // Framed round the middle, where the island was (no island since D18; not drawn since D7), never along the walls
    // (Berón 2026-11-28: «haz puesto fauna en el anillo del borde de la piramide y es incorrecto»).
    for (const geo of [hallGeo(), carbonHallGeo()])
      for (const z of ["estepa", "rio", "pradera", "nieves", "bosque-carbonifero"])
        for (let seed = 0; seed < 20; seed++) {
          const h = geo.home(z, seed);
          expect(Math.hypot(h.x - HOLLOW.x, h.z - HOLLOW.z), `${z} ${seed}`).toBeLessThanOrEqual(HALL_RING.outer);
          expect(geo.isSea(h.x, h.z), `${z} ${seed}`).toBe(false);
        }
  });

  it("§10b Los maestros: los insectos gigantes son insecto-humanos artificiales con su jornada; duermen en su cama de la Residencia (D98) y lo demás lo hacen en los pisos humanos a talla humana (D46), el yoga, el entreno y la clase por la rotación de las áreas (D45), sin escuela en el centro (D34)", () => {
    // 2026-12-07: «son artificiales con inteligencia humana, ya saben lo que se le enseñará al pulpo, y son los maestros».
    expect(MAESTROS.length).toBe(airBiome(1).species.filter((s) => s.kind === "animal").length);
    for (const m of MAESTROS) for (const l of m.lecciones) expect(maestroDeLeccion(l)?.id, l).toBe(m.id);
    // D64 (T64, 2026-12-11): «los insectos gigantes pertenecen al aire por lo cual se quedan en sanctuary3»: el 3 tiene
    // sus 17 insectos; el 2 (la nave de agua), sus criaturas acuáticas (docs/design/maestros-s2.md), ningún insecto.
    expect(maestrosPlan(3).puestos.map((p) => p.def.id)).toEqual(MAESTROS.map((m) => m.id));
    expect(maestrosPlan(2).puestos.some((p) => MAESTROS.some((m) => m.id === p.def.id))).toBe(false);
    // D86 (T72, 2026-12-11): «los maestros del santuario 2 ~14–17»: 15 acuáticos, abisales, extintos y microscópicos.
    // T101 (D130): y detrás, el emblema del 2 en su forma humana (el cangrejo herradura: no es maestro).
    expect(maestrosPlan(2).puestos.map((p) => p.def.id)).toEqual([...MAESTROS_S2.map((m) => m.id), EMBLEMA_S2.id]);
    // T75 (D94): «deben seguir una temática»: 14, la vida que vence a la muerte (los demás, «Retirado»).
    expect(MAESTROS_S2.length).toBe(14);
    for (const id of ["turritopsis", "coscinasterias", "pulpo", "hydra", "tardigrado", "hallucigenia"]) expect(MAESTROS_S2.some((m) => m.id === id), id).toBe(true);
    for (const id of ["anomalocaris", "opabinia", "paramecio", "xenofioforo", "sifonoforo", "kiwa", "riftia"]) expect(MAESTROS_S2.some((m) => m.id === id), id).toBe(false);
    for (const q of ["dormir", "desayuno", "area", "clase", "comida", "descanso", "cena", "libre"]) expect(JORNADA_MAESTRO.some((t) => t.que === q), q).toBe(true);
    // D34 (2026-12-09) «se supone que ya tenemos un piso de clase»: their classes in the campus's classroom, at human size.
    expect(area("entrenamiento:maestros")).toBeUndefined();
    expect(area(AULA.area)).toBeDefined();
    expect(sitiosEnAula(L, MAESTROS.map((m) => m.id)).size).toBe(MAESTROS.length);
    // D45 (2026-12-10) «en lugar de ser horas estáticas para todo el mundo se pueden juntar a la rotación de tareas»: the
    // yoga room, the gym, the calisthenics and the classroom, each with its capacity; D46 «usan las mismas construcciones
    // humanas»: those floors and the restaurant, by their ids.
    expect(new Set(Object.values(QUE_EN_AREA))).toEqual(new Set(["yoga", "entrenar", "clase"]));
    for (const a of AREAS_ROTACION) {
      expect(area(AREAS_NAVE[a].area), a).toBeDefined();
      expect(huecosEnArea(L, a).length, a).toBe(AREAS_NAVE[a].aforo);
    }
    expect(asientosEnComedor(L).length).toBe(COMEDOR_NAVE.aforo);
    for (const q of ["desayuno", "comida", "cena"]) expect(JORNADA_MAESTRO.find((t) => t.que === q)?.label, q).toMatch(/comedor/);
    // T77 (D98): duermen en su cama de la Residencia, no en las ramas ni los rellanos.
    expect(JORNADA_MAESTRO.find((t) => t.que === "dormir")?.label).toMatch(/cama de la Residencia/);
  });

  it("§10c Los encargados: los insectos gigantes dirigen los puestos del entrenamiento y hay que superarlos en un duelo amistoso para el santuario 4", () => {
    // 2026-12-07 14:57: «ellos son los encargados del sanctuary3 solo por debajo de la magnate… los humanos deben superar
    // a los insectos gigantes… animales mágicos… humanos/hechiceros/miembros-del-sanctuary».
    expect(ENCARGADOS.map((e) => e.id).sort()).toEqual(MAESTROS.map((m) => m.id).sort());
    for (const p of POSTS) expect(encargadosDePuesto(p.n).length, `puesto ${p.n}`).toBeGreaterThan(0);
    expect(JORNADA_MAESTRO.some((t) => t.que === "puesto")).toBe(true);
    expect(CATEGORIA_ENCARGADO.porEncima).toBe("la Magnate");
    // 16:30: «en el duelo el jugador debe poder bloquear, esquivar y recibir los ataques/hechizos y responder de forma amigable».
    expect(DUELOS_INSECTOS.length).toBe(ENCARGADOS.length);
    expect(INSECTOS_A_SUPERAR).toBe(ENCARGADOS.length);
  });

  it("§10d D7 y D1: fuera de la montaña son insectos (tiempo libre, clase de elementales sobre el mar) y todos hacen todo", () => {
    // 2026-12-08 D7: «tienen forma humana por un hechizo que desactivan al salir de la montaña… en su tiempo libre salen a
    // volar, explorar y jugar con los animales… con los recién llegados… a enseñarles hechizos en el aire, sobre el mar».
    expect(FORMA_HUMANA.realidad).toBe("ficcion");
    expect(JORNADA_MAESTRO.find((t) => t.que === "libre")?.label).toMatch(/fuera de la montaña/);
    expect(CLASE.desde).toBe(16);
    expect(new Set(profesoresDelDia(0).map((p) => p.elemento))).toEqual(new Set(["fuego", "agua", "aire", "tierra"]));
    // D1: «todos los integrantes saben hacer todo… también enseñar hechizos. Los puestos rotan».
    expect(profesoresDelDia(0).some((p) => p.quien.tipo === "humano")).toBe(true);
    expect(encargadosDelDia(1)[0]!.shift).not.toEqual(encargadosDelDia(0)[0]!.shift);
    expect(entrenadorasDelDia(1)[0]!.shift).not.toEqual(entrenadorasDelDia(0)[0]!.shift);
  });

  it("§11 Retirado a petición de Berón: la isla central y los muelles de los túneles (D18, D14), la Starship, el andén de los muros, el muelle de la pupa, las ramas de los árboles colosales, la residencia del muro, el criadero de la isla, los gigantes del Carbonífero, los discos del cielo, los paneles con respiraderos (sobre las pinturas y, con D2, entre ellas), los murales rectangulares y su greca, las ventanas de los cuatro sistemas, el fondo de arena, la celda colgada de la punta y (D7) los insectos de la nave que no son maestros y las larvas del lago", () => {
    // 2026-12-07 13:15: the discs («se ven aislados») and the vent panels over the murals («se quitarán») give way to one
    // sky (the walls' panels stop at SKY.fromY: adapters/three/s3-mountain.test.ts); the cell leaves the apex.
    expect("disc" in SKY).toBe(false);
    // D2 (2026-12-08) «Quita las paredes con respiraderos que hay entre los murales… El suelo de la pirámide también es
    // espacio»: no panels at all (the sky from the walls' foot), no registers nor cornice, no systems' windows (the
    // planets' murals are the solar system now), no sand on the lake's bed (adapters/three/s3-mountain.test.ts).
    expect(SKY.fromY).toBe(NAVE.waistY);
    expect("window" in SKY).toBe(false);
    expect(plan.pupa.cell.midY).toBeLessThan(NAVE.apexY - 300);
    expect(L.areas.some((a) => /starship/i.test(a.id))).toBe(false);
    // 2026-11-28: «he visto que quedó en anillos de tierra en el borde la pirámide, quitarlo».
    expect(L.world.floors.some((f) => f.area === "entrenamiento:orilla")).toBe(false);
    // 2026-11-28: «se supone que eso ya no debe existir… en la isla montar el contenedor de la abeja».
    expect(L.graph.points.some((q) => q.id.startsWith(`${PUPA_AREA}:muelle`))).toBe(false);
    // 2026-11-28: «los árboles colosales no tiene eso y nacen de la tierra bajo todo el agua».
    expect(L.world.waters.some((w) => /:rama/.test(w.area) && inHall(w.x0, w.z0))).toBe(false);
    expect(L.areas.some((a) => a.id.includes(":punta-") && inHall(a.centre.x, a.centre.z))).toBe(false);
    // 2026-11-28: «la residencia anclada en la pared se puede quitar».
    expect(area("entrenamiento:residencia")?.desc ?? "").not.toMatch(/muro norte/);
    // 2026-11-28 «solo deberíamos tener el de sanctuary1» and «no es necesario traer los del carbonífero».
    expect(L.world.floors.some((f) => f.area.startsWith("entrenamiento:crianza") && Math.hypot((f.x0 + f.x1) / 2 - HOLLOW.x, (f.z0 + f.z1) / 2 - HOLLOW.z) < 300)).toBe(false);
    // 2026-12-09 D18 «quita la isla» and D14 «se deben quitar los puentes»: no island, no grass nor plants in the hall, no
    // docks out of the tunnels; D17: Sagittarius A* leaves the north face for the lower point (cielo-nave.test.ts).
    expect(L.world.floors.some((f) => (f.area === "entrenamiento:isla" && inHall(f.x0, f.z0)) || /^entrenamiento:compuerta-[^:]+:muelle$/.test(f.area))).toBe(false);
    expect(L.areas.some((a) => a.id === "entrenamiento:isla" || /^entrenamiento:compuerta-[^:]+:muelle$/.test(a.id))).toBe(false);
    expect(L.blocks.some((k) => k.look === "muelle-compuerta" || (k.look === "hierba" && inHall(k.x0, k.z0)))).toBe(false);
    for (const id of ["arthropleura", "mazothairos", "meganeura", "meganeuropsis"]) expect(carbonBiome(4).species.some((s) => s.id === id), id).toBe(false);
    // 2026-12-08 D7: «en el santuario 3 solo existen los insectos gigantes maestros»: ni la cadena de insectos de la nave
    // ni las larvas del lago (quedan sus plantas).
    expect(naveVida(4).species.filter((s) => s.kind !== "planta")).toEqual([]);
    expect(naveVida(4).species.length).toBeGreaterThan(0);
    expect(LARVAS_EN_LA_NAVE).toBe(false);
    // 2026-12-09 D34 «no recuerdo haber pedido que den clases en una tarima de la isla»: no deck at the middle, nor its
    // station, its boards, the bee's perch nor the maestros' school.
    for (const id of ["entrenamiento:centro", `${PUPA_AREA}-jardin`, "entrenamiento:maestros"]) expect(area(id), id).toBeUndefined();
    expect(plan.entradas.some((s) => s.id === "entrenamiento:centro")).toBe(false);
    // (D147, T110: the middle is the Sun's, 627 m, with its floors: the special floor's pool is there; none outside it.)
    expect(L.world.floors.some((f) => inHall(f.x0, f.z0) && Math.hypot((f.x0 + f.x1) / 2 - HOLLOW.x, f.y, (f.z0 + f.z1) / 2 - HOLLOW.z) > SOL.radio && Math.hypot((f.x0 + f.x1) / 2 - HOLLOW.x, (f.z0 + f.z1) / 2 - HOLLOW.z) < 250 && Math.abs(f.y) < 5)).toBe(false);
    // 2026-12-07: «residuos de los árboles-edificio como una plataforma base, una fila inicial de agua y los generadores de oxígeno».
    for (const t of plan.s1.towers) {
      expect(L.world.waters.some((w) => w.id === `${t.id}-tronco`), t.id).toBe(false);
      expect(t.frame.length, t.id).toBe(0);
    }
    expect(L.world.floors.some((f) => /^base:/.test(f.area) || /:pie$/.test(f.area) && f.x1 - f.x0 > 12)).toBe(false);
    expect(plan.s1.walls.length).toBe(0);
    // (The 2's plant has its own spirulina harps: D65.)
    for (const m of ["fotobio-modulo", "fotobio-columna", "fotobio-cuadro", "marco-puerta-tronco", "estacion-mascaras"]) expect(plan.s1.instances.some((i) => i.model === m && i.area !== PLANTA_S2.def.id), m).toBe(false);
  });

  it("§12 Personas y retos: las entrenadoras y cada reto trazado como compuesto", () => {
    expect(TRAINERS.length).toBeGreaterThanOrEqual(15);
    expect(RETO_COMPOUNDS.length).toBeGreaterThan(10);
    // They are on the map's «Personajes» chip (ronda 5).
    expect(PEOPLE_CATEGORY).toBe("Personajes");
    // D119 (T95): the cuartel's ten posts give the permit for the 3's rocket; the 3 keeps the suit-up and the launch.
    expect(PUESTOS_DEL_PERMISO).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(postsOf(3)).toContain(13);
  });

  it("§12 Historia: Doménica pasa directo del santuario 3 al 6 y se despide de Kushal, que sigue al 4", () => {
    expect(STORY_ROUTE.domenica).toEqual([3, 6]);
    expect(STORY_ROUTE.farewells).toContainEqual({ who: "Kushal", to: 4 });
  });

  it("§13 Volar (el hechizo, sin cambio de gravedad: D40), y la residencia en el piso de los castillos nacido del muro: su base, su plaza y sus camas", () => {
    expect(VUELO.flyMs).toBeGreaterThan(0);
    // Its flying gears (◀ ▶ in the air, shown over the moving stick).
    expect(FLY_GEARS).toEqual([1, 3, 6, 9]);
    // The same gears when running (ronda 5): one ladder for both.
    expect(GEARS).toBe(FLY_GEARS);
    // The crown of the castles, whole (its slab is a floor of its whole square: the plaza) and born from a wall.
    const cima = plan.s1.towers.find((t) => t.cima)!.cima!;
    const H = cima.rect.x1 - cima.rect.x0;
    expect(L.world.floors.some((f) => f.area === cima.area && f.y === cima.y && f.x1 - f.x0 >= H - 0.01 && f.z1 - f.z0 >= H - 0.01)).toBe(true);
    expect(cima.castles.length).toBe(4);
    // She sleeps (+8 h) in a free aposento of it, and the sleep routine is there too.
    expect(CAMPUS_IN_S1.residencia?.area).toBe("ciencias:cima");
    const bed = L.machines.find((m) => m.id === "residencia-cama");
    expect(bed?.kind).toBe("cama");
    expect(bed?.seat).toBeDefined();
    expect(Math.abs(bed!.y - cima.y)).toBeLessThan(0.1);
    expect(L.machines.find((m) => m.id === "residencia-sueno")?.reto).toBe("sueno");
    expect(plan.entradas.some((s) => s.area === "ciencias:cima" && s.kind === "cima")).toBe(true);
  });

  it("§14 D110–D113, D118, D119 (T88, T89, T93): el 3 en dos escenas, el reino de las nubes (40 km: pisos, abeja, estructuras; los pisos en su madera) y la isla (montaña, despegue, glaciar); el mar de nubes es la puerta (D156: volando, bajo todo piso o sobre todo lo de la isla); sin helipuertos, alfombras, pista ni Il-76", () => {
    // Berón 2026-12-12: «el reino de las nubes (arriba: los pisos y el nacimiento de la abeja) y la isla bajo las nubes… Dos escenas».
    const N = buildLayout(1.5, "nubes");
    const suelo = (x: number, z: number) => N.world.grounds?.map((g) => g.heightAt(x, z)).find((y) => y !== undefined);
    const zona = new Map(N.areas.map((a) => [a.id, zonaDeArea(a, suelo)]));
    for (const id of ["ciencias:cima", "astronautas:piso-especial", "entrenamiento:pupa", "lanzadera:casquete", "plataforma:cubierta"]) expect(zona.get(id), id).toBe("reino");
    for (const id of ["entrenamiento:despegue", "bioma:estacion", "glaciar:campamento"]) expect(zona.get(id), id).toBe("isla");
    expect(REINO.alturaM.value).toBe(40000);
    expect(REINO.marNubesM.value).toBe(12000);
    expect(CAPA_ISLA.base).toBeGreaterThan(520 + 600);
    expect(N.graph.points.some((q) => q.id === LLEGADA.reino) && N.graph.points.some((q) => q.id === LLEGADA.isla)).toBe(true);
    // In the kingdom, the void under it; on the island, the sea and the mountain.
    const reino = mundoDeZona(N.world, "reino", (a) => zona.get(a), suelo);
    expect(reino.floors.some((f) => f.area === "reino:vacio")).toBe(true);
    // D156 (T118): no automatic fall: flying under every floor the door is offered; the void's floor, UMBRAL_ZONAS.fondoM under it.
    expect(reino.floors.find((f) => f.area === "reino:vacio")?.y).toBe(fondoReino(umbralBajada(reino)));
    expect(UMBRAL_ZONAS.fondoM).toBeGreaterThan(0);
    expect(reino.grounds).toBeUndefined();
    // D118, D119 (T93): no helipad, carpet dock, runway nor Il-76 in the 3 (post 6 stays as data, inert: T95 takes it to the 2).
    for (const id of ["glaciar:pista", "entrenamiento:helipuerto", "glaciar:helipuerto", "muelle:muelle"]) expect(areaRetirada(id), id).toBe(true);
    expect(RETIRADO_S3.props).toEqual(expect.arrayContaining(["il76", "helideck", "carpet-pad", "nav-machine"]));
    expect(RETIRADO_S3.inertes).toContain("glaciar-avion");
  });

  it("§17 El protector del 3 (D134, D135, T104): el dragón realista, tan largo como la anaconda, rodea el reino sin tocar nada; su ficha en el Mapa; los drones, fase 2", () => {
    // Berón 2026-12-14 (D135): «primero crear un dragón realista y su migración a drones se vuelve fase 2»; D134: «a la par con la anaconda».
    const a = N.areas.find((q) => q.id === DRAGON_AREA)!;
    expect(a.label).toBe("El dragón (protector)");
    expect(aLaPar(TALLA_DRAGON.largo)).toBe(true);
    expect(morfologia("dragon")?.santuario).toBe(3);
    // D149 (T114): «el dragón debe representar al aire y nubes… también resalta que es eléctrico»: de nube, con rayos.
    expect(morfologia("dragon")?.aspecto).toBe("nube-electrica");
    expect(a.desc).toMatch(/nube/);
    expect(a.desc).toMatch(/rayos/);
    const R = rondaDragon(N, buildMolinos("reino", 1.5));
    expect(R.radio - TALLA_DRAGON.envergadura / 2).toBeGreaterThan(R.ocupado.r);
    // Phase 2: the drones' code stays (their 48 and their pads), not their hangar in the kingdom.
    expect(DRONES_EN_ESCENA).toBe(false);
    expect(formacionDragon(DRAGON_CFG, 0).length).toBe(48);
    expect(padsDragon().length).toBe(48);
    expect(N.areas.some((q) => q.id === "dragon:hangar")).toBe(false);
    // Only in the 3's kingdom: the 2's ship has none.
    expect(area(DRAGON_AREA)).toBeUndefined();
  });

  it("§17b D163 (B1, B2): la isla, la segunda parte del 3, con su emblema (la paloma bravía) y su guardián (el Quetzalcoatlus)", () => {
    // Berón 2026-12-14 21:44: «cada sanctuary tendrá 2 partes… un emblema y un guardián en cada parte».
    const q = N.areas.find((a) => a.id === QUETZAL_AREA)!;
    const p = N.areas.find((a) => a.id === PALOMA_AREA)!;
    expect(q.label).toBe("El Quetzalcoatlus (guardián)");
    expect(p.label).toBe("La paloma bravía (emblema de la isla)");
    expect(aLaPar(TALLA_QUETZAL.largo)).toBe(true);
    expect(area(QUETZAL_AREA)).toBeUndefined();
    expect(area(PALOMA_AREA)).toBeUndefined();
  });

  it("§16 D116 (T91): el lanzacohetes del reino, un edificio-árbol de agua con la 39A a escala real, y del cuartel en el 3 solo el gimnasio y los trajes (D119)", () => {
    // Berón 2026-12-12: «la plataforma también es un edificio-árbol con relleno de agua… despegar desde 40 km sale del 99 % de la atmósfera».
    const N = buildLayout(1.5, "nubes");
    const P = N.lanzacohetes!;
    expect(P.arbol.towers.length).toBe(2);
    expect(P.arbol.towers.every((t) => t.frame.length > 0 && t.tips.length >= 2)).toBe(true);
    // D139 (T106): a tree-building full of floors: the mission control, the rocket factory, the garage, the workshop and two free (T107).
    expect(P.arbol.towers.flatMap((t) => t.floors.map((f) => f.name))).toEqual(expect.arrayContaining(["Control de misión", "Fábrica de cohetes", "Garaje de la lanzadera", "Taller de la lanzadera"]));
    expect(N.machines.find((m) => m.id === "lanzadera-control")?.area).toMatch(/^lanzacohetes-columna-/);
    expect(N.areas.some((a) => a.id === "lanzacohetes-columna-1:piso-1" && N.graph.points.some((q) => q.id === a.point && q.fly))).toBe(true);
    expect(N.world.waters.some((w) => w.area === "lanzacohetes-columna-1:tronco")).toBe(true);
    expect(N.props.find((q) => q.kind === "falcon9")!.y).toBe(P.cohete.y);
    expect(N.props.find((q) => q.kind === "crew-tower")!.size?.y).toBeCloseTo(105.8, 1);
    expect(N.areas.some((a) => a.id === "plataforma:trinchera")).toBe(true);
    expect(N.machines.some((m) => m.id === "plataforma-acceso" && m.y === P.cubiertaY)).toBe(true);
    // The cuartel's rooms are the 2's: in the 3 only the gym and the suit-up room of the special floor.
    expect(SALAS_ESPECIAL_S3).toEqual(["gimnasio", "trajes"]);
    expect(N.areas.some((a) => a.id === "entrenamiento:nbl")).toBe(false);
    expect(buildLayout(1.5).areas.some((a) => a.id === "entrenamiento:nbl")).toBe(true);
  }, 30000); // CI es ~3× más lenta (5 s por defecto)

  it("§18 D140 (T107): la recepción del 6, parte del lanzacohetes: la sala de integración y el almacén en la 39A, y la torre de la Starship con sus pisos, en el Mapa y con sus retos", () => {
    // Berón 2026-12-14: «investiga si nos falta una fábrica en el reino de las nubes realista o si nos falta otra lanzadera o una estación para recibir los componentes que sanctuary6 envíe del espacio».
    const N = buildLayout(1.5, "nubes");
    const names = N.lanzacohetes!.arbol.towers.flatMap((t) => t.floors.map((f) => f.name));
    expect(names).toEqual(expect.arrayContaining(["Sala de integración de cargas", "Almacén de recepción"]));
    const R = N.recepcion!;
    // D160 (T123): a level more on each column, the factory's four floors.
    expect(R.arbol.towers.flatMap((t) => t.floors.map((f) => f.name))).toEqual(["Control de captura", "Garaje del submarino de carga", "Fábrica · fundición y estructuras", "Fábrica · motores", "Sala de muestras del 6", "Taller de naves del 6", "Fábrica · compuestos de carbono", "Fábrica · integración y pruebas"]);
    expect(N.areas.some((a) => a.id === "recepcion:cubierta" && a.island === "plataforma")).toBe(true);
    expect(N.props.find((p) => p.kind === "starship-torre")?.size?.y).toBe(146);
    for (const id of ["recepcion-captura", "recepcion-losetas", "recepcion-lanzar", "recepcion-integracion", "recepcion-almacen"]) expect(N.machines.find((m) => m.id === id)?.kind, id).toBe("servicio");
  }, 30000);

  it("§18b D160 (T123): la fábrica de piezas, componentes y naves del 6, en el reino junto al lanzacohetes (no en la Tierra ni en el 1): sus cuatro pisos en la torre de la Starship, cada uno con su reto, en el Mapa, y cada pedido del 6 pasa por ella", () => {
    // Berón 2026-12-14: «…se hacen en sanctuary3 para aprovechar las instalaciones de cohetes y hacer envíos y recibos directos».
    const N = buildLayout(1.5, "nubes");
    const pisos = N.areas.filter((a) => a.id.startsWith("torre-starship-columna") && /Fábrica · /.test(a.label));
    expect(pisos).toHaveLength(4);
    for (const id of ["fabrica-fundir", "fabrica-soldar", "fabrica-imprimir", "fabrica-curar", "fabrica-pruebas"]) {
      const m = N.machines.find((q) => q.id === id);
      expect(m?.reto, id).toBe(id);
      expect(pisos.some((a) => a.id === m!.area), id).toBe(true);
    }
    expect(FLUJO.some((f) => f.donde === "Tierra")).toBe(false);
    expect(rutaDelEncargo("nave", "torre").map((e) => e.piso)).toContain("fab-ait");
  }, 30000);

  it("§15 D115, D117 (T90, T92): los molinos-árbol (edificios-árbol del 1 con la hélice del Dongfang en una cara, en la corriente en chorro) sustituyen a los E-33, y la hidráulica recoge en la isla el agua que cae de las nubes", () => {
    // Berón 2026-12-12: «los molinos pasan a ser edificios-árbol colosales… la hélice ocupa una cara» (D115).
    const N = buildLayout(1.5, "nubes");
    expect(N.props.some((p) => p.kind === "turbine")).toBe(false);
    expect(N_MOLINOS).toBeGreaterThanOrEqual(N_MOLINOS_ENERGIA);
    const isla = buildMolinos("isla", 1.5);
    const reino = buildMolinos("reino", 1.5);
    expect(isla.mecanismos).toHaveLength(N_MOLINOS);
    for (const m of isla.mecanismos) expect(m.rotorR * 2).toBeGreaterThanOrEqual(310);
    for (const t of isla.torres.towers) expect(t.column).toBeGreaterThan(CAPA_ISLA.cima);
    // The two of T90 keep their three upkeep floors each (mecánica, obra, garaje del submarino), now in the layout.
    expect(N.world.floors.filter((f) => /^molino-\d:piso-\d+$/.test(f.id))).toHaveLength(6);
    // D139 (T106): every molino shows its rotor in the kingdom, on its west face (out of the membrane), and is in the Mapa.
    expect(reino.mecanismos).toHaveLength(N_MOLINOS);
    for (const m of reino.mecanismos) {
      expect(m.hub.x).toBeLessThan(m.tronco.x - m.tronco.half);
      expect(N.areas.find((a) => a.id === `molino:${m.id}`)?.label, m.id).toMatch(/^Molino-árbol/);
    }
    // Every floor of the kingdom is on a molino or the launch pad: no tree-building without a rotor.
    for (const t of N.hollow.s1.towers) expect(MOLINOS_REINO.some((m) => m.id === t.id), t.id).toBe(true);
    expect(POTENCIA_MOLINO_KW).toBe(26000);
    // D117: the catch structure with its Peltons (Bieudron's head).
    const h = buildHidraulica(1.5);
    expect(h.torre.towers).toHaveLength(1);
    expect(PELTON.saltoBrutoM.value).toBe(1883);
    expect(HIDRAULICA.caidaDesde).toBe(CAPA_ISLA.base);
    // T108 (D138): on the island, each molino's column and the waterfall's tower and powerhouse are in the Mapa too.
    for (const m of isla.mecanismos) expect(N.areas.some((a) => a.id === `isla-molino:${m.id}`), m.id).toBe(true);
    for (const id of ["hidraulica:vaso", "hidraulica:casa"]) expect(N.areas.some((a) => a.id === id), id).toBe(true);
  });
  it("§21 Los dos jefes finales del reino (LS1): un hombre y una mujer, en la cima de Ciencias, por donde llega", () => {
    const N = buildLayout(1.5, "nubes");
    const p = N.graph.points.find((q) => q.id === LLEGADA.reino)!;
    expect(jefesDe("reino").map((j) => j.sexo).sort()).toEqual(["hombre", "mujer"]);
    for (const s of sitiosJefesReino(p)) expect(sueloEn(N.world, s.x, s.y, s.z)?.area).toBe("ciencias:cima");
  });
});
