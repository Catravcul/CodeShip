import { describe, expect, it, vi } from "vitest";
import { Maestros, MAGIA_S, perchasDe, yogaEn, SERIE_YOGA, type SitioPuesto } from "./maestros";
import { ESCUELA, MAESTROS, TALLA_PUESTO, escuelaPlan, guiaDelDia, maestroDeLeccion } from "../data/maestros";
import { pupaPlan, hollowObstacles } from "../data/pupa-abeja";
import { HOLLOW, ISLE } from "../data/montana";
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
  it("una calle por maestro, sin solaparse, con paso libre entre ellas, en la isla y fuera del jardín de la abeja", () => {
    const ps = [...plan.puestos].sort((a, b) => a.calle.x0 - b.calle.x0);
    for (let i = 1; i < ps.length; i++) expect(ps[i]!.calle.x0, ps[i]!.def.id).toBeGreaterThanOrEqual(ps[i - 1]!.calle.x1 - 1e-6);
    const T = plan.tarima;
    expect(T.z0).toBeGreaterThan(pupa.island.z1);
    for (const [x, z] of [[T.x0, T.z0], [T.x1, T.z0], [T.x0, T.z1], [T.x1, T.z1]]) expect(Math.hypot(x! - HOLLOW.x, z! - HOLLOW.z)).toBeLessThan(ISLE.r - 6);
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
