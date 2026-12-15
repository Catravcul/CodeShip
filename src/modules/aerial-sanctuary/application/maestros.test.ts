import { ARBOLES_COLOSALES } from "../data/arboles-colosales";
import { miembrosCuadran, planInsecto, planS2 } from "@modules/fauna/data/morfologia/plan-humano";
import { describe, expect, it, vi } from "vitest";
import { Maestros, MAGIA_S, cadaCuantosFotogramas, perchasDe, yogaEn, SERIE_YOGA, type Fuera, type Hace, type SitioPuesto } from "./maestros";
import { EMBLEMA_S2, FORMA_HUMANA, LARGO_TOTAL_S2, MAESTROS, MAESTROS_S2, RETIRADOS_S2, TALLA_PUESTO, factorGigante, maestrosPlan, libreDe, maestroDeLeccion } from "../data/maestros";
import { AREAS_NAVE, QUE_EN_AREA, type AreaRotacion } from "../data/areas-nave";
import { areaDe, companerosEnArea, huecoDe } from "./rotacion";
import { CARRERA } from "../domain/carrera";
import { SPRINT_MS } from "@modules/sanctuary-one/domain/effort";
import { profesoresDelDia, sitioEnClase } from "./clase-elementales";
import { LECCIONES as LECCIONES_PULPO } from "@modules/sanctuary-one/data/pulpo-lecciones";
import { S3_PER_HUMAN } from "../data/bioma";
import { hechizoQueEnsena } from "@modules/magia/data/hechizos";
import { NAVE } from "../data/montana";

// La Vrksasana y las morfologías se calculan una vez (≈ 2 s en total).
vi.setConfig({ testTimeout: 30000 });

const plan = maestrosPlan();
const perchas = perchasDe(plan);
const nuevo = () => new Maestros(plan, perchas);
const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe("los maestros del santuario 3: quiénes son y qué enseñan", () => {
  it("uno por insecto gigante de la nave, cada uno con su materia y su fuente", () => {
    expect(MAESTROS.map((m) => m.id).sort()).toEqual(Object.keys(S3_PER_HUMAN).sort());
    for (const m of MAESTROS) expect(m.porque.length, m.id).toBeGreaterThan(10);
  });

  it("ya saben lo que se le enseña al pulpo: cada lección tiene su maestro; a la abeja, nada (D34: nace sabiéndolo todo)", () => {
    for (const l of LECCIONES_PULPO) expect(maestroDeLeccion(l.id), l.id).toBeDefined();
    for (const m of MAESTROS) for (const l of m.lecciones) expect(l, m.id).toMatch(/^pul-/);
  });
});

describe("sin escuela propia (D34, T43: sin tarima en el centro)", () => {
  it("el plan son los 17 maestros con su tamaño, sin tarima, calles ni muebles", () => {
    expect(plan.puestos.map((p) => p.def.id)).toEqual(MAESTROS.map((m) => m.id));
    for (const p of plan.puestos) {
      expect(p.est, p.def.id).toBeGreaterThan(1);
      expect(Object.keys(p).sort()).toEqual(["def", "escala", "est", "k", "m"]);
    }
    expect("tarima" in plan).toBe(false);
  });

  it("D56 (sin árboles colosales): cada maestro descansa y duerme en un rellano distinto, el más cercano a su lado de la nave", () => {
    const rellanos = Array.from({ length: 20 }, (_, i) => ({ x: 9000 + 600 * Math.cos(i * 0.3), y: 84 + (i % 2) * 160, z: 9000 + 600 * Math.sin(i * 0.3) }));
    const q = perchasDe(plan, rellanos);
    const usados = new Set<string>();
    for (const m of MAESTROS) {
      const r = q.get(m.id)!;
      if (ARBOLES_COLOSALES.activos) continue;
      expect(rellanos.some((s) => s.x === r.rama.x && s.y === r.rama.y && s.z === r.rama.z), m.id).toBe(true);
      expect(r.cama.nido, m.id).toBe(false);
      expect(r.donde, m.id).toMatch(/rellano/);
      usados.add(`${r.rama.x},${r.rama.z}`);
    }
    if (!ARBOLES_COLOSALES.activos) expect(usados.size).toBe(MAESTROS.length);
  });

  it.runIf(ARBOLES_COLOSALES.activos)("cada maestro tiene su rama en un árbol colosal; las sociales, su nido", () => {
    const ramas = new Set<string>();
    for (const m of MAESTROS) {
      const q = perchas.get(m.id)!;
      expect(q.rama.y, m.id).toBeGreaterThan(100);
      ramas.add(`${q.rama.x},${q.rama.z}`);
      expect(q.cama.nido, m.id).toBe(!!m.nido);
    }
    expect(ramas.size).toBe(MAESTROS.length);
  });
});

describe("su jornada", () => {
  const rama = (id: string) => perchas.get(id)!.rama;
  it("a su tamaño nunca andan (no hay escuela): de un sitio a otro vuelan, y llegan en < 1 min", () => {
    for (let day = 0; day < MAESTROS.length; day += 4) {
      for (const [de, a] of [[16.5, 7.1], [7.1, 23], [11.5, 7.1], [3, 9.1], [5.9, 6.1]] as const) {
        const M = nuevo();
        M.paso(0.1, de, day);
        let t = 0;
        let hs = M.paso(0.1, a, day);
        while (t < 60 && hs.some((h) => h.anda || h.vuela)) {
          for (const h of hs) expect(h.anda, `día ${day}, de ${de} a ${a}: ${h.label}`).toBe(false);
          hs = M.paso(0.5, a, day);
          t += 0.5;
        }
        expect(t, `día ${day}, de ${de} a ${a}`).toBeLessThan(60);
      }
    }
  });

  it("de noche duermen en su rama o su nido; sin comedor (otro trazado), comen sentados en su rama", () => {
    const M = nuevo();
    for (const h of M.paso(0.1, 3, 0)) {
      expect(h.tarea, h.id).toBe("dormir");
      expect(h.y, h.id).toBeGreaterThan(100);
    }
    const M2 = nuevo();
    for (const h of M2.paso(0.1, 11.5, 0)) {
      expect(h.tarea).toBe("sentado-comer");
      expect(dist(h, rama(h.id))).toBeLessThan(1e-6);
      expect(h.y, h.id).toBeLessThan(rama(h.id).y);
      expect(h.y, h.id).toBeGreaterThan(rama(h.id).y - M2.puesto(h.id).est);
    }
  });

  it("D46: desayunan, comen y cenan en el comedor (el piso humano), a talla humana, cada uno en su sitio", () => {
    const comedor = (id: string): SitioPuesto => ({ spot: { x: 9200 + MAESTROS.findIndex((q) => q.id === id) * 1.2, y: 20, z: 9600 }, yaw: 0, entrada: { x: 9180, y: 21, z: 9560 }, fuera: false, talla: TALLA_PUESTO });
    for (const hora of [6.5, 11.5, 19.5]) {
      const M = nuevo();
      M.comedorEn = comedor;
      for (const h of M.paso(0.1, hora, 0)) {
        expect(h.tarea, h.id).toBe("sentado-comer");
        expect(dist(h, comedor(h.id).spot), h.id).toBeLessThan(1e-6);
        expect(h.talla, h.id).toBe(TALLA_PUESTO);
        expect(h.label, h.id).toMatch(/comedor/);
        expect(h.forma).toBe("humana");
      }
    }
  });

  // D45: el área de cada uno a esta hora; un sitio de prueba para cada área y cada maestro.
  const AREA_X: Record<AreaRotacion, number> = { yoga: 9600, gimnasio: 9650, calistenia: 9700, aula: 8460 };
  const enArea = (id: string, a: AreaRotacion): SitioPuesto => ({ spot: { x: AREA_X[a] + MAESTROS.findIndex((q) => q.id === id) * 1.2, y: 30, z: 9128 }, yaw: 0, entrada: { x: AREA_X[a], y: 31, z: 9170 }, fuera: false, talla: TALLA_PUESTO });
  it("D45: el yoga, el entreno y la clase ya no son para todos a la vez: cada uno en el área que le da la rotación, a talla humana", () => {
    for (const [hora, dia] of [[7.5, 3], [8.5, 0], [14.5, 1], [18.5, 2], [16.5, 5]] as const) {
      const M = nuevo();
      M.areaEn = enArea;
      const hs = M.paso(0.1, hora, dia);
      const por = new Map<string, number>();
      for (const h of hs) {
        const a = areaDe(h.id, hora, dia)!;
        por.set(a, (por.get(a) ?? 0) + 1);
        expect(dist(h, enArea(h.id, a).spot), `${h.id} ${hora}`).toBeLessThan(1e-6);
        expect(h.talla).toBe(TALLA_PUESTO);
        expect(h.que, h.id).toBe(QUE_EN_AREA[a]);
        expect(h.label).toContain(AREAS_NAVE[a].nombre);
        if (QUE_EN_AREA[a] === "yoga") expect(SERIE_YOGA.map((x) => x.tarea)).toContain(h.tarea);
        else if (QUE_EN_AREA[a] === "entrenar") expect(["coger", "andar-erguido"]).toContain(h.tarea);
        else expect(h.tarea).toBe("senalar");
      }
      // Nunca todos en la misma: al menos tres áreas, y ninguna por encima de su aforo.
      expect(por.size, `${hora}`).toBeGreaterThanOrEqual(3);
      for (const [a, n] of por) expect(n, a).toBeLessThanOrEqual(AREAS_NAVE[a as AreaRotacion].aforo);
    }
    // La serie recorre el upa-yoga y las cuatro asanas.
    expect(yogaEn(5 * 16 + 22 + 1).tarea).toBe("vrksasana");
  });

  it("D45: en la sala de yoga guía quien tiene el primer sitio (la tarima); los demás, en su esterilla, a la vez en la misma postura", () => {
    for (let h = 7; h < 9; h += 1) {
      const M = nuevo();
      M.areaEn = enArea;
      const hs = M.paso(0.1, h + 0.5, 0).filter((q) => q.que === "yoga");
      expect(hs.length).toBeGreaterThan(0);
      expect(new Set(hs.map((q) => q.tarea)).size).toBe(1);
      for (const q of hs) expect(q.label).toMatch(huecoDe(q.id, h + 0.5, 0) === 0 ? /guía el yoga desde la tarima/ : /en su esterilla/);
    }
  });

  it("sin sitios en las áreas (otro trazado), espera en su rama, a su tamaño; T77 (D98): sin hacer el yoga ni entrenar fuera de su área", () => {
    const M = nuevo();
    const h = M.paso(0.1, 8.5, 0).find((q) => q.id === "mantis")!;
    const a = areaDe("mantis", 8.5, 0)!;
    expect(dist(h, rama("mantis"))).toBeLessThan(1e-6);
    expect(h.que).toBe(QUE_EN_AREA[a]);
    expect(h.label).toMatch(/en su rama/);
    if (QUE_EN_AREA[a] !== "clase") expect(h.tarea).toBe("descansar");
  });

  it("del nido (duerme) al desayuno vuela a su rama en arco y se sienta", () => {
    const M = nuevo();
    M.paso(0.1, 5.9, 0);
    let h = M.paso(0.1, 6.01, 0).find((q) => q.id === "abeja")!;
    expect(h.tarea).toBe("volar");
    for (let i = 0; i < 400 && h.tarea !== "sentado-comer"; i++) {
      h = M.paso(0.5, 6.2, 0).find((q) => q.id === "abeja")!;
      expect(h.tarea === "volar" || h.tarea === "sentado-comer").toBe(true);
    }
    expect(h.tarea).toBe("sentado-comer");
  });

  it("D34 (T44): nadie enseña a la abeja", () => {
    const M = nuevo();
    for (const h of M.paso(0.1, 16.5, 0)) expect(h.label, h.id).not.toMatch(/enseña a la abeja|la abeja/);
  });

  it("D46, D47: de su rama a su área: vuela a toda velocidad a la entrada del piso, se encoge allí y entra corriendo a talla humana", () => {
    const M2 = nuevo();
    M2.areaEn = (id, a) => ({ ...enArea(id, a), via: [{ x: AREA_X[a] + 30, y: 30, z: 9160 }] });
    M2.paso(0.1, 5.5, 0);
    const a = areaDe("mantis", 7.01, 0)!;
    const nombre = AREAS_NAVE[a].nombre;
    const vistas: string[] = [];
    let h = M2.paso(0.1, 7.01, 0).find((q) => q.id === "mantis")!;
    let rapido = 0;
    for (let i = 0; i < 4000; i++) {
      const antes = h;
      h = M2.paso(0.05, 7.2, 0).find((q) => q.id === "mantis")!;
      if (vistas.at(-1) !== h.label) vistas.push(h.label);
      // Corriendo dentro del piso: a la velocidad más alta del juego (D47), nunca andando.
      if (h.anda && antes.anda && antes.talla === TALLA_PUESTO) {
        const v = dist(h, antes) / 0.05;
        expect(v).toBeLessThanOrEqual(CARRERA.corre + 1e-6);
        rapido = Math.max(rapido, v);
      }
      if (!h.anda && !h.vuela && dist(h, enArea("mantis", a).spot) < 1e-6) break;
    }
    expect(rapido).toBeGreaterThan(SPRINT_MS * 3);
    expect(vistas.some((l) => l.includes(`vuela a toda velocidad a ${nombre}`))).toBe(true);
    expect(vistas.some((l) => l.includes("se encoge"))).toBe(true);
    expect(vistas.some((l) => l.includes(`entra a la carrera, a talla humana, en ${nombre}`))).toBe(true);
    expect(dist(h, enArea("mantis", a).spot)).toBeLessThan(1e-6);
    expect(h.talla).toBe(TALLA_PUESTO);
  });

});

describe("encargados de los puestos del entrenamiento de astronauta (T21)", () => {
  // Un piso de prueba al norte, a 14 m: cada puesto, una sala; el 6, el 11 y el 12 fuera (el glaciar).
  const FUERA = new Set([6, 11, 12]);
  const sitio = (post: number): SitioPuesto => ({
    spot: { x: 9000 + post * 8, y: 14, z: 8400 },
    yaw: 0,
    entrada: FUERA.has(post) ? { x: 9000, y: 30, z: 8380 } : { x: 9000 + post * 8, y: 18, z: 8420 },
    fuera: FUERA.has(post),
  });
  const conPuestos = () => new Maestros(plan, perchas, 60, sitio);
  it("en sus horas de tareas cada uno está en su puesto, a talla humana; quien no tiene turno, en su área de la rotación (sin sitios, en su rama)", () => {
    const M = conPuestos();
    const hs = M.paso(0.1, 9.5, 0);
    const lang = hs.find((h) => h.id === "saltamontes")!;
    expect(lang.post).toBe(5);
    expect(dist(lang, sitio(5).spot)).toBeLessThan(1e-6);
    expect(lang.talla).toBe(TALLA_PUESTO);
    expect(lang.tarea).toBe("senalar");
    // La mosca solo tiene turno a mediodía: por la mañana prepara sus lecciones.
    const mosca = hs.find((h) => h.id === "mosca")!;
    expect(mosca.post).toBeUndefined();
    expect(dist(mosca, perchas.get("mosca")!.rama)).toBeLessThan(1e-6);
    expect(mosca.que).toBe(QUE_EN_AREA[areaDe("mosca", 9.5, 0)!]);
    // El sírfido dirige el vuelo parabólico en el glaciar: fuera de la nave no se le dibuja.
    expect(hs.find((h) => h.id === "sirfido")!.oculto).toBe(true);
  });
  it("T23: si su jornada cambia a medio entrar o a medio salir, sale a talla humana por donde vino y solo crece en la entrada", () => {
    // Un camino a talla humana con dos esquinas.
    const conVia = (post: number): SitioPuesto => {
      const q = sitio(post);
      return { ...q, via: [{ x: q.spot.x, y: 14, z: 8418 }, { x: q.spot.x + 3, y: 14, z: 8410 }] };
    };
    const M = new Maestros(plan, perchas, 60, conVia);
    const est = M.puesto("saltamontes").est;
    const entrada = conVia(5).entrada;
    const lejos = (h: { x: number; y: number; z: number }) => dist(h, entrada) > 0.5;
    M.paso(0.1, 9.5, 0);
    // Sale a las 11 y, a medio salir, la hora salta a las 9,5 (vuelve a su puesto): termina de salir, crece, y vuelve.
    let h = M.paso(0.1, 11.01, 0).find((q) => q.id === "saltamontes")!;
    // (A la carrera, D47: sale enseguida; cada tramo dura al menos medio segundo.)
    h = M.paso(0.2, 11.02, 0).find((q) => q.id === "saltamontes")!;
    expect(h.label).toMatch(/sale a talla humana/);
    for (let i = 0; i < 600; i++) {
      h = M.paso(0.25, 9.6, 0).find((q) => q.id === "saltamontes")!;
      // Lejos de la entrada (dentro del piso) nunca tiene más que la talla humana.
      if (lejos(h) && dist(h, conVia(5).spot) < 30) expect(h.talla, h.label).toBeLessThanOrEqual(TALLA_PUESTO + 1e-6);
      if (h.label.includes("encargado del puesto")) break;
    }
    expect(h.label).toMatch(/encargado del puesto 5/);
    // Y a medio entrar, la hora salta a la comida: sale por donde vino.
    M.paso(0.1, 11.01, 0);
    for (let i = 0; i < 200 && !h.label.includes("vuela a"); i++) h = M.paso(0.25, 11.05, 0).find((q) => q.id === "saltamontes")!;
    for (let i = 0; i < 2000 && !h.label.includes("entra a la carrera"); i++) h = M.paso(0.05, 9.5, 0).find((q) => q.id === "saltamontes")!;
    expect(h.label).toMatch(/entra a la carrera/);
    for (let i = 0; i < 400; i++) {
      h = M.paso(0.25, 11.1, 0).find((q) => q.id === "saltamontes")!;
      if (lejos(h) && dist(h, conVia(5).spot) < 30) expect(h.talla, h.label).toBeLessThanOrEqual(TALLA_PUESTO + 1e-6);
      if (h.talla >= est - 1e-6 && !lejos(h)) break;
    }
    expect(h.talla).toBeCloseTo(est);
  });

  it("va volando a la entrada del piso, se encoge allí con su hechizo y queda en su sala; al acabar crece y se va", () => {
    const M = conPuestos();
    M.paso(0.1, 8.9, 0);
    let h = M.paso(0.1, 9.01, 0).find((q) => q.id === "saltamontes")!;
    const est = M.puesto("saltamontes").est;
    expect(h.talla).toBe(est);
    const vistas: string[] = [];
    for (let i = 0; i < 2000 && h.tarea !== "senalar"; i++) {
      h = M.paso(0.25, 9.2, 0).find((q) => q.id === "saltamontes")!;
      if (vistas.at(-1) !== h.label) vistas.push(h.label);
      if (h.label.includes("se encoge")) {
        expect(dist(h, sitio(5).entrada)).toBeLessThan(1e-6);
        expect(h.talla).toBeLessThanOrEqual(est + 1e-6);
        expect(h.talla).toBeGreaterThanOrEqual(TALLA_PUESTO - 1e-6);
        expect(h.hechizo?.id).toBe("talla");
      }
    }
    expect(vistas.some((l) => l.includes("vuela a toda velocidad a su puesto 5"))).toBe(true);
    expect(vistas.some((l) => l.includes("se encoge"))).toBe(true);
    // T23: encogido, entra a talla humana por su camino (el sitio de prueba no tiene: derecho a su sitio).
    expect(vistas.some((l) => l.includes("entra a la carrera, a talla humana, en su puesto 5"))).toBe(true);
    expect(h.talla).toBe(TALLA_PUESTO);
    // A la hora de comer: sale a talla humana hasta la entrada, crece allí y vuela a su rama.
    h = M.paso(0.1, 11.01, 0).find((q) => q.id === "saltamontes")!;
    expect(h.label).toMatch(/sale a talla humana/);
    expect(h.talla).toBe(TALLA_PUESTO);
    for (let i = 0; i < 400 && !h.label.includes("recupera su tamaño"); i++) h = M.paso(0.1, 11.02, 0).find((q) => q.id === "saltamontes")!;
    expect(h.label).toMatch(/recupera su tamaño/);
    expect(h.hechizo?.id).toBe("talla");
    expect(dist(h, sitio(5).entrada)).toBeLessThan(1e-6);
    h = M.paso(MAGIA_S + 0.1, 11.05, 0).find((q) => q.id === "saltamontes")!;
    expect(h.tarea).toBe("volar");
    expect(h.talla).toBe(est);
    expect(h.hechizo).toBeUndefined();
  });
});

describe("D7: fuera de la montaña son insectos (tiempo libre y la clase de elementales sobre el mar)", () => {
  // Lo de fuera, de prueba: una compuerta (su boca en la nave al sur, fuera en la cara de la montaña), tres sitios en
  // el suelo (a 100 m), el cielo alrededor de la montaña, un animal y la clase sobre el mar.
  const SALIDA = { dentro: { x: 9000, y: 20, z: 8330 }, fuera: { x: 1610, y: 240, z: 150 } };
  const SITIOS = [{ x: 1300, y: 100, z: 200 }, { x: 1700, y: 100, z: 400 }, { x: 1500, y: 100, z: -100 }];
  const ANIMAL = { x: 1400, y: 100, z: 300 };
  const CLASE_C = { x: 1500, y: 50, z: -900 };
  const fuera = (): Fuera => ({ salidas: [SALIDA], sitios: SITIOS, cielo: { x: 1500, y: 400, z: 200, r: 600 }, suelo: () => 100, animales: () => [ANIMAL], clase: CLASE_C });
  const conFuera = () => new Maestros(plan, perchas, 60, undefined, fuera());
  const de = (hs: readonly Hace[], id: string) => hs.find((h) => h.id === id)!;

  it("sin lo de fuera, su tiempo libre lo pasan en su rama (como antes)", () => {
    for (const h of nuevo().paso(0.1, 20.5, 0)) {
      expect(h.tarea, h.id).toBe("descansar");
      expect(h.fuera).toBe(false);
      expect(h.forma).toBe("humana");
    }
  });

  it("al empezar su tiempo libre vuelan a una compuerta, cruzan el túnel y, fuera, deshacen su forma humana: son insectos", () => {
    const M = conFuera();
    M.paso(0.1, 19.9, 0);
    const vistas: string[] = [];
    let h = de(M.paso(0.1, 20.01, 0), "abeja");
    expect(h.fuera).toBe(false);
    expect(h.forma).toBe("humana");
    let cambio: Hace | undefined;
    for (let i = 0; i < 2000 && !(h.fuera && h.forma === "especie" && !h.hechizo && !h.vuela); i++) {
      h = de(M.paso(0.25, 20.1, 0), "abeja");
      if (vistas.at(-1) !== h.label) vistas.push(h.label);
      if (h.label.includes("cruza el túnel")) expect(h.oculto).toBe(true);
      if (h.hechizo?.id === FORMA_HUMANA.id) {
        // Delante de la compuerta, fuera, a su tamaño.
        expect(dist(h, SALIDA.fuera)).toBeLessThan(1e-6);
        expect(h.fuera).toBe(true);
        expect(h.talla).toBe(M.puesto("abeja").est);
        if (h.hechizo.u >= 0.5) cambio ??= h;
        else expect(h.forma).toBe("humana");
      }
      // Fuera de la montaña y sin el hechizo a medias, siempre insecto.
      if (h.fuera && !h.hechizo && !h.oculto) {
        expect(h.forma, h.label).toBe("especie");
        expect(h.gesto, h.label).toBeDefined();
      }
    }
    expect(vistas.some((l) => l.includes("vuela a una compuerta"))).toBe(true);
    expect(vistas.some((l) => l.includes("deshace su hechizo de forma humana"))).toBe(true);
    expect(cambio?.forma).toBe("especie");
    expect(h.label).toMatch(/tiempo libre fuera de la montaña, en su forma de insecto/);
  });

  it("fuera vuelan alrededor de la montaña, la exploran a pie o juegan con un animal; no todos lo mismo, y cambia cada día", () => {
    const M = conFuera();
    // Ya fuera al empezar (la partida carga a las 20:30).
    let hs = M.paso(0.1, 20.5, 0);
    for (let i = 0; i < 40; i++) hs = M.paso(0.5, 20.5, 0);
    const que = new Set<string>();
    for (const h of hs) {
      expect(h.fuera, h.id).toBe(true);
      expect(h.forma, h.id).toBe("especie");
      const p = M.puesto(h.id);
      if (h.label.includes("vuela alrededor")) {
        que.add("vuela");
        expect(Math.hypot(h.x - 1500, h.z - 200), h.id).toBeLessThanOrEqual(600 + 1);
        expect(h.y, h.id).toBeGreaterThan(380);
        expect(h.gesto).toBe("volar");
      } else if (h.label.includes("explora")) {
        que.add("explora");
        const cerca = Math.min(...SITIOS.map((q) => dist(h, q)));
        if (h.gesto === "andar") {
          expect(h.y).toBeCloseTo(100, 6);
          expect(cerca).toBeLessThanOrEqual(Math.max(3, p.est * 0.8) + 1e-6);
        }
      } else if (h.label.includes("juega")) {
        que.add("juega");
        expect(dist(h, ANIMAL), h.id).toBeLessThanOrEqual(Math.max(4, p.est * 1.2) + 1e-6);
      } else throw new Error(h.label);
    }
    expect([...que].sort()).toEqual(["explora", "juega", "vuela"]);
    expect(libreDe("abeja", 0)).not.toBe(libreDe("abeja", 1));
  });

  it("explorando se mueven: andan en cada sitio y vuelan de uno a otro", () => {
    const M = conFuera();
    const id = MAESTROS.find((m) => libreDe(m.id, 0) === "explora")!.id;
    M.paso(0.1, 20.2, 0);
    const gestos = new Set<string>();
    let a = de(M.paso(0.1, 20.2, 0), id);
    let movido = 0;
    for (let i = 0; i < 200; i++) {
      const b = de(M.paso(0.5, 20.3, 0), id);
      movido += dist(a, b);
      gestos.add(b.gesto ?? "");
      a = b;
    }
    expect(gestos.has("andar")).toBe(true);
    expect(gestos.has("volar")).toBe(true);
    expect(movido).toBeGreaterThan(50);
  });

  it("si el reloj salta (dormir, una prueba), cada uno ya está donde le pone su jornada: fuera, con su forma de insecto", () => {
    const M = conFuera();
    M.paso(0.1, 9.5, 0);
    M.saltar();
    for (const h of M.paso(0.1, 20.5, 0)) {
      expect(h.fuera, h.id).toBe(true);
      expect(h.forma, h.id).toBe("especie");
    }
  });

  it("a las 21:30 vuelven: a la compuerta, recuperan su forma humana con su hechizo, cruzan y descansan en su rama", () => {
    const M = conFuera();
    M.paso(0.1, 21, 0);
    let h = de(M.paso(0.1, 21.51, 0), "mantis");
    const vistas: string[] = [];
    let humana: Hace | undefined;
    for (let i = 0; i < 4000 && h.tarea !== "descansar"; i++) {
      h = de(M.paso(0.25, 21.6, 0), "mantis");
      if (vistas.at(-1) !== h.label) vistas.push(h.label);
      if (h.hechizo?.id === FORMA_HUMANA.id) {
        expect(dist(h, SALIDA.fuera)).toBeLessThan(1e-6);
        if (h.hechizo.u >= 0.5) humana ??= h;
      }
      if (!h.fuera) expect(h.forma, h.label).toBe("humana");
    }
    expect(vistas.some((l) => l.includes("lanza su hechizo de forma humana para entrar"))).toBe(true);
    expect(humana?.forma).toBe("humana");
    expect(h.tarea).toBe("descansar");
    expect(h.fuera).toBe(false);
    expect(dist(h, perchas.get("mantis")!.rama)).toBeLessThan(1e-6);
  });

  it("la clase de elementales: los insectos a quienes toca hoy van a su sitio del corro sobre el mar y lanzan su elemento, por turnos", () => {
    const M = conFuera();
    const profs = profesoresDelDia(0).filter((q) => q.quien.tipo === "insecto");
    expect(profs.length).toBeGreaterThan(0);
    let hs = M.paso(0.1, 16.0, 0);
    // En menos de un minuto (un minuto real es una hora) están todos en su sitio.
    for (let i = 0; i < 240; i++) hs = M.paso(0.25, 16 + (i * 0.25) / 60, 0);
    const lanzados = new Map<string, Set<string>>();
    let t = 16 + (240 * 0.25) / 60;
    for (let i = 0; i < 200; i++) {
      t += 0.1 / 60;
      hs = M.paso(0.1, t, 0);
      for (const h of hs) if (h.lanza) (lanzados.get(h.id) ?? lanzados.set(h.id, new Set()).get(h.id)!).add(h.lanza);
    }
    for (const q of profs) {
      const h = de(hs, q.quien.id);
      expect(h.fuera, h.label).toBe(true);
      expect(h.forma).toBe("especie");
      expect(h.ensena, `${h.id} ${h.label}`).toBe(q.elemento);
      expect(h.slot).toBe(q.slot);
      expect(dist(h, sitioEnClase(CLASE_C, q.slot).at)).toBeLessThan(1);
      expect(h.label).toMatch(/enseña .* a los recién llegados, en el aire sobre el mar/);
      expect([...(lanzados.get(q.quien.id) ?? [])]).toEqual([q.elemento]);
    }
    // Los demás, en la nave: en su pizarra.
    for (const h of hs.filter((x) => !profs.some((q) => q.quien.id === x.id))) {
      expect(h.fuera, h.id).toBe(false);
      expect(h.lanza).toBeUndefined();
    }
  });

  it("D1: los puestos rotan; el día 1 la langosta dirige el puesto de la hormiga (7)", () => {
    const sitio = (post: number): SitioPuesto => ({ spot: { x: 9000 + post * 8, y: 14, z: 8400 }, yaw: 0, entrada: { x: 9000 + post * 8, y: 18, z: 8420 }, fuera: false });
    const M = new Maestros(plan, perchas, 60, sitio);
    expect(de(M.paso(0.1, 9.5, 1), "saltamontes").post).toBe(7);
    expect(de(new Maestros(plan, perchas, 60, sitio).paso(0.1, 9.5, 0), "saltamontes").post).toBe(5);
  });
});

describe("cada cuántos fotogramas se mueven (T32: los lejanos, menos)", () => {
  it("de cerca cada fotograma, a media distancia cada 2, de lejos cada 4", () => {
    expect(cadaCuantosFotogramas(10)).toBe(1);
    expect(cadaCuantosFotogramas(100)).toBe(2);
    expect(cadaCuantosFotogramas(800)).toBe(4);
  });
  it("saltarse fotogramas no les hace perder tiempo: un paso de 4 fotogramas llega a lo mismo que 4 pasos", () => {
    const a = nuevo();
    const b = nuevo();
    a.paso(0.1, 7.9, 0);
    b.paso(0.1, 7.9, 0);
    let ha: Hace[] = [];
    let hb: Hace[] = [];
    for (let i = 0; i < 40; i++) {
      for (let k = 0; k < 4; k++) ha = a.paso(1 / 60, 8.01 + (i * 4 + k) / 3600, 0);
      hb = b.paso(4 / 60, 8.01 + (i * 4 + 3) / 3600, 0);
    }
    for (const h of ha) expect(dist(h, hb.find((q) => q.id === h.id)!), h.id).toBeLessThan(0.05);
  });
});

describe("D62: sobre las nubes (sin cedros), duermen y descansan en la nube de un piso", () => {
  const sitios = Array.from({ length: 20 }, (_, i) => ({ x: 1000 + i * 200, y: 340 + i, z: -1500 }));
  const per = perchasDe(plan, sitios, "en la cima de la nube de un piso");
  it("cada uno su sitio en la cima de una nube, sin nidos colgados; sus rótulos lo dicen", () => {
    const usados = new Set<string>();
    for (const p of plan.puestos) {
      const q = per.get(p.def.id)!;
      expect(sitios).toContainEqual(q.rama);
      expect(q.cama.nido).toBe(false);
      expect(q.donde).toBe("en la cima de la nube de un piso");
      usados.add(`${q.rama.x}`);
    }
    expect(usados.size).toBe(plan.puestos.length);
    const v = new Maestros(plan, per);
    const h = v.paso(0.1, 3, 0);
    expect(h.some((x) => x.label.includes("la nube de un piso"))).toBe(true);
    expect(h.some((x) => x.label.includes("cedro"))).toBe(false);
  });
  it("sin compuertas: las salidas a lo de fuera son un instante delante de una nube", () => {
    const v = new Maestros(plan, per);
    const s = { dentro: { x: 1000, y: 360, z: -1400 }, fuera: { x: 1000, y: 366, z: -1388 }, s: 0.4 };
    v.fuera = { salidas: [s], sitios: [{ x: 1500, y: 100, z: 200 }], cielo: { x: 1500, y: 300, z: 200, r: 400 }, suelo: () => 0, animales: () => [] };
    expect(() => v.paso(0.1, 15, 0)).not.toThrow();
  });
});

describe("T64 (D64, D68): en el santuario 2 los maestros son criaturas acuáticas; los insectos, solo en el 3", () => {
  const plan2 = maestrosPlan(2);
  const perchas2 = perchasDe(plan2);
  it("el 2: el pulpo, la hydra, el tardígrado y la hallucigenia, sin ningún insecto; el 3, sus 17 insectos", () => {
    expect(plan2.nivel).toBe(2);
    // T101 (D130): detrás de los maestros, el emblema del 2 en su forma humana (el cangrejo herradura), que no enseña.
    expect(plan2.puestos.map((p) => p.def.id)).toEqual([...MAESTROS_S2.map((m) => m.id), EMBLEMA_S2.id]);
    expect(plan2.puestos.at(-1)!.def.emblema).toBe(true);
    // T72 (D86): como los 14 del 1 y los 17 del 3; cada uno con su hechizo (una opción, D53) y su forma humana.
    // T75 (D94): 14 con la temática «la vida que vence a la muerte»; los que no encajan, retirados con su motivo.
    expect(MAESTROS_S2.length).toBe(14);
    for (const id of ["hallucigenia", "hydra", "pulpo", "tardigrado", "turritopsis", "coscinasterias", "rotifero", "somniosus", "monorhaphis", "arctica", "lamellibrachia", "alvinella", "nautilo", "celacanto"]) expect(plan2.puestos.map((p) => p.def.id), id).toContain(id);
    for (const id of Object.keys(RETIRADOS_S2)) expect(plan2.puestos.map((p) => p.def.id), id).not.toContain(id);
    // Los fijos de su especie (la esponja de vidrio, el gusano de tubo) no nadan en su tiempo libre: van al fondo.
    for (const id of ["monorhaphis", "lamellibrachia"]) for (const d of [0, 1, 2]) expect(libreDe(id, d), id).toBe("explora");
    for (const m of MAESTROS_S2) expect(hechizoQueEnsena(m.id)?.id, m.id).toBe(m.hechizo);
    expect(new Set(MAESTROS_S2.map((m) => m.hechizo)).size).toBe(MAESTROS_S2.length);
    for (const m of MAESTROS_S2) expect(hechizoQueEnsena(m.id)?.santuario, m.id).toBe(2);
    // T101: el cangrejo herradura ya no es maestro (es el emblema); lo sustituye el gusano de Pompeya.
    expect(MAESTROS_S2.some((m) => m.id === "limulus")).toBe(false);
    for (const p of plan2.puestos) expect(Object.keys(S3_PER_HUMAN), p.def.id).not.toContain(p.def.id);
    expect(maestrosPlan(3).puestos.map((p) => p.def.id)).toEqual(MAESTROS.map((m) => m.id));
    for (const m of MAESTROS_S2) expect(m.porque.length, m.id).toBeGreaterThan(10);
  });

  it("gigantes con la regla de los insectos (×400, entre 1 y 30 m de largo total), al doble (D87: entre 2 y 60 m), y de pie con su forma humana", () => {
    for (const p of plan2.puestos) {
      const total = LARGO_TOTAL_S2[p.def.id]!.value * factorGigante(p.def.id);
      expect(total, p.def.id).toBeGreaterThanOrEqual(2 - 1e-9);
      expect(total, p.def.id).toBeLessThanOrEqual(60 + 1e-9);
      expect(p.m.plan, p.def.id).toBe("insecto-humano");
      expect(p.est, p.def.id).toBeGreaterThan(1);
      expect(p.est, p.def.id).toBeLessThan(70);
    }
    expect(factorGigante("hydra")).toBe(800);
    expect(LARGO_TOTAL_S2["pulpo"]!.value * factorGigante("pulpo")).toBeCloseTo(60, 6);
    // Caben en la esfera de agua de la nave (radio ~1 km) con holgura.
    expect(Math.max(...plan2.puestos.map((p) => LARGO_TOTAL_S2[p.def.id]!.value * factorGigante(p.def.id)))).toBeLessThan(NAVE.r / 10);
  });

  it("D148: su propia jornada aleatoria (no la de los del 3): a una misma hora repartidos por las cuatro áreas, y con otros compañeros al día siguiente", () => {
    for (const d of [0, 1, 2, 3]) for (const h of [7, 9, 12, 15, 18]) {
      const por = new Set(MAESTROS_S2.map((m) => areaDe(m.id, h, d)));
      expect(por.size, `${d} ${h}`).toBe(4);
    }
    // Ningún maestro con los mismos compañeros todos los días, y nunca más de la mitad en la misma área.
    for (const m of MAESTROS_S2) {
      const hoy = companerosEnArea(m.id, 9, 0).join();
      expect([1, 2, 3].some((d) => companerosEnArea(m.id, 9, d).join() !== hoy), m.id).toBe(true);
    }
    for (const h of [7, 9, 12, 15, 18]) for (const a of ["yoga", "gimnasio", "calistenia", "aula"]) expect(MAESTROS_S2.filter((m) => areaDe(m.id, h, 0) === a).length).toBeLessThanOrEqual(7);
  });

  it("su jornada es la de los del 3: en el comedor a talla humana, y su tiempo libre en el agua con la forma de su especie", () => {
    const AGUA: Fuera = { salidas: [{ dentro: { x: 9000, y: 20, z: 8330 }, fuera: { x: 9030, y: 20, z: 8330 } }], sitios: [{ x: 9100, y: -200, z: 8200 }, { x: 8900, y: -200, z: 8400 }], cielo: { x: 9000, y: 0, z: 8300, r: 300 }, suelo: () => -200, animales: () => [{ x: 9050, y: 0, z: 8350 }] };
    const comedor = (id: string): SitioPuesto => ({ spot: { x: 9200 + MAESTROS_S2.findIndex((q) => q.id === id) * 1.2, y: 20, z: 9600 }, yaw: 0, entrada: { x: 9180, y: 21, z: 9560 }, fuera: false, talla: TALLA_PUESTO });
    const M = new Maestros(plan2, perchas2, 60, undefined, AGUA);
    M.comedorEn = comedor;
    for (const h of M.paso(0.1, 11.5, 0)) {
      expect(h.tarea, h.id).toBe("sentado-comer");
      expect(h.talla, h.id).toBe(TALLA_PUESTO);
      expect(h.forma).toBe("humana");
    }
    M.saltar();
    for (const h of M.paso(0.1, 20.5, 0)) {
      expect(h.fuera, h.id).toBe(true);
      expect(h.forma, h.id).toBe("especie");
      expect(h.label, h.id).toMatch(/agua de la nave/);
      expect(h.label, h.id).not.toMatch(/insecto|montaña/);
    }
  });
});

describe("el desalojo al lanzar (T121, D158)", () => {
  it("con su sitio en el refugio, cada maestro va volando allí y se queda en el aire; sin él, vuelve a su jornada", () => {
    const M = nuevo();
    const R = { x: 5000, y: 435, z: 0 };
    let on = true;
    M.refugio = (id) => (on ? { ...R, z: plan.puestos.findIndex((p) => p.def.id === id) * 10 } : undefined);
    let hs = M.paso(0.1, 9.5, 0);
    for (let i = 0; i < 400; i++) hs = M.paso(1, 9.5, 0);
    for (const h of hs) {
      expect(dist(h, R), h.id).toBeLessThan(400);
      expect(h.label).toContain("desalojado");
    }
    on = false;
    for (let i = 0; i < 5; i++) hs = M.paso(1, 9.5, 0);
    expect(hs.some((h) => h.label.includes("desalojado"))).toBe(false);
  });
});

describe("H9: el plan de forma humana de cada maestro del 2 y del 3", () => {
  it("todo maestro (y el emblema del 2) tiene su plan, y sus miembros cuadran", () => {
    for (const m of [...MAESTROS_S2, EMBLEMA_S2]) {
      expect(planS2(m.id), m.id).toBeDefined();
      expect(miembrosCuadran(planS2(m.id)!), m.id).toBe(true);
    }
    for (const m of MAESTROS) expect(miembrosCuadran(planInsecto(m.id)), m.id).toBe(true);
  });
});
