import { describe, expect, it, vi } from "vitest";
import { Maestros, MAGIA_S, cadaCuantosFotogramas, perchasDe, yogaEn, SERIE_YOGA, type Fuera, type Hace, type SitioPuesto } from "./maestros";
import { ESCUELA, FORMA_HUMANA, MAESTROS, TALLA_PUESTO, escuelaPlan, guiaDelDia, libreDe, maestroDeLeccion } from "../data/maestros";
import { profesoresDelDia, sitioEnClase } from "./clase-elementales";
import { pupaPlan, hollowObstacles } from "../data/pupa-abeja";
import { HOLLOW } from "../data/montana";
import { LECCIONES_ABEJA } from "../data/abeja-lecciones";
import { LECCIONES as LECCIONES_PULPO } from "@modules/sanctuary-one/data/pulpo-lecciones";
import { S3_PER_HUMAN } from "../data/bioma";

// La Vrksasana y las morfologías se calculan una vez (≈ 2 s en total).
vi.setConfig({ testTimeout: 30000 });

const pupa = pupaPlan(hollowObstacles({ floors: [], solids: [] }));
const plan = escuelaPlan(pupa.gallery, pupa.island, pupa.galleryY);
const perchas = perchasDe(plan);
const nuevo = () => new Maestros(plan, perchas);
const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe("los maestros del santuario 3: quiénes son y qué enseñan", () => {
  it("uno por insecto gigante de la nave, cada uno con su materia y su fuente", () => {
    expect(MAESTROS.map((m) => m.id).sort()).toEqual(Object.keys(S3_PER_HUMAN).sort());
    for (const m of MAESTROS) expect(m.porque.length, m.id).toBeGreaterThan(10);
  });

  it("ya saben lo que se le enseña al pulpo y a la abeja: cada lección tiene su maestro", () => {
    for (const l of [...LECCIONES_PULPO, ...LECCIONES_ABEJA]) expect(maestroDeLeccion(l.id), l.id).toBeDefined();
  });
});

describe("la escuela, a su medida", () => {
  it("una calle por maestro, sin solaparse, con paso libre entre ellas, en la tarima del centro (sin isla: D18) y fuera de la de la abeja", () => {
    const ps = [...plan.puestos].sort((a, b) => a.calle.x0 - b.calle.x0);
    for (let i = 1; i < ps.length; i++) expect(ps[i]!.calle.x0, ps[i]!.def.id).toBeGreaterThanOrEqual(ps[i - 1]!.calle.x1 - 1e-6);
    const T = plan.tarima;
    expect(T.z0).toBeGreaterThan(pupa.island.z1);
    for (const [x, z] of [[T.x0, T.z0], [T.x1, T.z0], [T.x0, T.z1], [T.x1, T.z1]]) expect(Math.hypot(x! - HOLLOW.x, z! - HOLLOW.z)).toBeLessThan(220);
    // El pasillo llega del posadero a la escuela y cabe el más ancho.
    expect(plan.pasillo.z0).toBeLessThanOrEqual(pupa.gallery.z1);
    expect(plan.pasillo.z1).toBeGreaterThanOrEqual(T.z0);
    const mayor = Math.max(...plan.puestos.map((p) => p.est));
    expect(plan.pasillo.x1 - plan.pasillo.x0).toBeGreaterThanOrEqual(mayor * ESCUELA.anchoEst);
  });

  it("en cada calle, de sur a norte: esterilla, patio, mesa, taburete y pizarra, a su medida y con sitio para él", () => {
    for (const p of plan.puestos) {
      const w = (r: { x0: number; x1: number }) => r.x1 - r.x0;
      // Todo dentro de su calle.
      for (const r of [p.esterilla, p.mesa, p.taburete]) {
        expect(r.x0, p.def.id).toBeGreaterThanOrEqual(p.calle.x0);
        expect(r.x1, p.def.id).toBeLessThanOrEqual(p.calle.x1);
      }
      // La calle deja paso: su ancho menos la mesa, al menos el paso mínimo.
      expect(w(p.calle) - w(p.mesa), p.def.id).toBeGreaterThanOrEqual(ESCUELA.pasoMin - 1e-6);
      expect(p.esterilla.z1).toBeLessThan(p.patio.z);
      expect(p.patio.z).toBeLessThan(p.mesa.z0);
      expect(p.mesa.z1).toBeLessThanOrEqual(p.taburete.z0);
      expect(p.taburete.z1).toBeLessThan(p.ante.z);
      expect(p.ante.z).toBeLessThan(p.pizarra.z);
      // A su medida: la esterilla mide 1,83 m por cada 1,7 m de estatura; el asiento, como una silla de 45 cm.
      expect((p.esterilla.z1 - p.esterilla.z0) / p.est).toBeCloseTo(1.83 / 1.7, 5);
      expect(p.taburete.alto / p.est, p.def.id).toBeGreaterThan(0.15);
      expect(p.taburete.alto / p.est, p.def.id).toBeLessThan(0.5);
      expect(p.mesa.alto).toBeGreaterThan(p.taburete.alto);
    }
  });

  it("cada maestro tiene su rama en un árbol colosal; las sociales, su nido", () => {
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
  // PX-51 (CI 47889530684): la mosca de la fruta (1,2 m) guiaba el yoga andando a su paso por toda la escuela, medida
  // para la mantis (30 m): tardaba más que la clase entera y de noche aún volaba a su rama. Ningún tramo a pie dura más
  // que un rato; si no, vuela (son insectos).
  it("ninguno anda más de 20 s seguidos hacia su sitio, ni el más pequeño ni el guía del día; volando llega en < 1 min", () => {
    for (let day = 0; day < MAESTROS.length; day++) {
      for (const [de, a] of [[16.5, 7.1], [7.1, 23], [11.5, 7.1], [3, 9.1]] as const) {
        const M = nuevo();
        M.paso(0.1, de, day);
        let t = 0;
        let anda = 0;
        let quien = "";
        const seguidos = new Map<string, number>();
        let hs = M.paso(0.1, a, day);
        while (t < 60 && hs.some((h) => h.anda || h.vuela)) {
          for (const h of hs) {
            const n = h.anda ? (seguidos.get(h.id) ?? 0) + 0.5 : 0;
            seguidos.set(h.id, n);
            if (n > anda) [anda, quien] = [n, h.label];
          }
          hs = M.paso(0.5, a, day);
          t += 0.5;
        }
        expect(anda, `día ${day}, de ${de} a ${a}: ${quien}`).toBeLessThanOrEqual(20);
        expect(t, `día ${day}, de ${de} a ${a}`).toBeLessThan(60);
      }
    }
  });

  it("de noche duermen en su rama o su nido; a la hora de comer, sentados a su mesa", () => {
    const M = nuevo();
    for (const h of M.paso(0.1, 3, 0)) {
      expect(h.tarea, h.id).toBe("dormir");
      expect(h.y, h.id).toBeGreaterThan(100);
    }
    const M2 = nuevo();
    for (const h of M2.paso(0.1, 11.5, 0)) {
      const p = M2.puesto(h.id);
      expect(h.tarea).toBe("sentado-comer");
      expect(dist(h, p.sentado)).toBeLessThan(1e-6);
      expect(h.y).toBeCloseTo(plan.y, 6);
    }
  });

  it("el yoga: todos a la vez en la misma postura, en su esterilla mirando al guía del día, que está delante", () => {
    const M = nuevo();
    const hs = M.paso(0.1, 7.5, 3);
    const guia = guiaDelDia(3).id;
    expect(new Set(hs.map((h) => h.tarea)).size).toBe(1);
    expect(SERIE_YOGA.map((x) => x.tarea)).toContain(hs[0]!.tarea);
    for (const h of hs) {
      if (h.id === guia) {
        expect(dist(h, plan.guia)).toBeLessThan(1e-6);
        continue;
      }
      const E = M.puesto(h.id).esterilla;
      expect(h.x > E.x0 && h.x < E.x1 && h.z > E.z0 && h.z < E.z1, h.id).toBe(true);
      // Miran al sur, al guía y al posadero de la abeja.
      expect(Math.cos(h.yaw)).toBeLessThan(-0.99);
    }
    expect(guiaDelDia(4).id).not.toBe(guia);
    // La serie recorre el upa-yoga y las cuatro asanas.
    expect(yogaEn(5 * 16 + 22 + 1).tarea).toBe("vrksasana");
  });

  it("para cambiar de sitio anda de verdad: avanza lo que da su zancada, y llega", () => {
    const M = nuevo();
    // Del yoga (su esterilla) a entrenar (su patio), por su calle.
    M.paso(0.1, 7.9, 0);
    const a = M.paso(0.1, 8.01, 0).find((h) => h.id === "mantis")!;
    expect(a.tarea).toBe("andar-erguido");
    const b = M.paso(0.2, 8.02, 0).find((h) => h.id === "mantis")!;
    const v = M.vel.get("mantis")!.anda;
    expect(dist(a, b) / 0.2).toBeCloseTo(v, 1);
    let h = b;
    for (let i = 0; i < 200 && h.tarea === "andar-erguido"; i++) h = M.paso(0.5, 8.1, 0).find((q) => q.id === "mantis")!;
    expect(["coger", "virabhadrasana-1"]).toContain(h.tarea);
    expect(dist(h, M.puesto("mantis").patio)).toBeLessThan(1e-6);
  });

  it("de la rama a la escuela vuela en arco y luego anda; a la rama, al revés", () => {
    const M = nuevo();
    // Del nido (duerme) al desayuno: vuela a su patio y anda a su mesa.
    M.paso(0.1, 5.9, 0);
    let h = M.paso(0.1, 6.01, 0).find((q) => q.id === "abeja")!;
    expect(h.tarea).toBe("volar");
    const vistas = new Set<string>();
    for (let i = 0; i < 400 && h.tarea !== "sentado-comer"; i++) {
      h = M.paso(0.5, 6.2, 0).find((q) => q.id === "abeja")!;
      vistas.add(h.tarea);
    }
    expect(vistas.has("andar-erguido")).toBe(true);
    expect(h.tarea).toBe("sentado-comer");
  });

  it("el maestro de la lección pendiente de la abeja va a enseñarle a su posadero en la hora de clase", () => {
    const M = nuevo();
    const hs = M.paso(0.1, 16.5, 0, { leccion: "abe-danza" });
    const a = hs.find((h) => h.id === "abeja")!;
    expect(dist(a, plan.alumna)).toBeLessThan(1e-6);
    expect(a.tarea).toBe("senalar");
    expect(hs.find((h) => h.id === "mantis")!.tarea).toBe("senalar");
    expect(dist(hs.find((h) => h.id === "mantis")!, M.puesto("mantis").ante)).toBeLessThan(1e-6);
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
  it("en sus horas de tareas cada uno está en su puesto, a talla humana; quien no tiene turno, en su pizarra", () => {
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
    expect(dist(mosca, M.puesto("mosca").ante)).toBeLessThan(1e-6);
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
    for (let i = 0; i < 6; i++) h = M.paso(0.5, 11.02, 0).find((q) => q.id === "saltamontes")!;
    expect(h.label).toMatch(/sale de su puesto a talla humana/);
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
    for (let i = 0; i < 2000 && !h.label.includes("entra a talla humana"); i++) h = M.paso(0.25, 9.5, 0).find((q) => q.id === "saltamontes")!;
    expect(h.label).toMatch(/entra a talla humana/);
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
    expect(vistas.some((l) => l.includes("vuela a su puesto 5"))).toBe(true);
    expect(vistas.some((l) => l.includes("se encoge"))).toBe(true);
    // T23: encogido, entra a talla humana por su camino (el sitio de prueba no tiene: derecho a su sitio).
    expect(vistas.some((l) => l.includes("entra a talla humana en su puesto 5"))).toBe(true);
    expect(h.talla).toBe(TALLA_PUESTO);
    // A la hora de comer: sale a talla humana hasta la entrada, crece allí y vuela a la escuela.
    h = M.paso(0.1, 11.01, 0).find((q) => q.id === "saltamontes")!;
    expect(h.label).toMatch(/sale de su puesto a talla humana/);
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
    for (let i = 0; i < 2000 && !(h.fuera && h.forma === "insecto" && !h.hechizo && !h.vuela); i++) {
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
        expect(h.forma, h.label).toBe("insecto");
        expect(h.gesto, h.label).toBeDefined();
      }
    }
    expect(vistas.some((l) => l.includes("vuela a una compuerta"))).toBe(true);
    expect(vistas.some((l) => l.includes("deshace su hechizo de forma humana"))).toBe(true);
    expect(cambio?.forma).toBe("insecto");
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
      expect(h.forma, h.id).toBe("insecto");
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
      expect(h.forma, h.id).toBe("insecto");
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
      expect(h.forma).toBe("insecto");
      expect(h.ensena, `${h.id} ${h.label}`).toBe(q.elemento);
      expect(h.slot).toBe(q.slot);
      expect(dist(h, sitioEnClase(CLASE_C, q.slot).at)).toBeLessThan(1);
      expect(h.label).toMatch(/enseña .* a los recién llegados, en el aire sobre el mar/);
      expect([...(lanzados.get(q.quien.id) ?? [])]).toEqual([q.elemento]);
    }
    // Los demás, en la nave: en su pizarra o con la abeja.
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
