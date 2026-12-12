import { describe, expect, it, vi } from "vitest";
import { INSECTOS_NAVE } from "./insectos-nave";
import { pose } from "./gestos";
import { BRAZOS, CADERA_HUMANA, DEDOS, GROSOR_PIERNA, apoyo, bloquesMundo, centroDeMasa, estatura, hueso, insectoHumano, marcos } from "./insecto-humano";
import { TAREAS, TAREA_DE_GESTO, asientoDe, enAsana, equilibrio, poseTarea, resolverVrksasana, velocidadAndar, vrksasanaFinal, type TareaId } from "./insecto-humano-tareas";
import { VRKSASANA_RESUELTA } from "./vrksasana-resuelta";
// @ts-expect-error: node's fs, in a test only (the project has no @types/node)
import { writeFileSync } from "node:fs";

declare const process: { env: Record<string, string | undefined> };
import { LADO, type Hueso, type Morfologia, type Rol } from "./tipos";

// La Vrksasana se resuelve una vez por especie (≈ 0,2 s cada una): la primera prueba que la pide paga.
vi.setConfig({ testTimeout: 30000 });
const HUMANOS = INSECTOS_NAVE.map((m) => [m, insectoHumano(m)] as const);
const n = (m: Morfologia, rol: Rol): number => m.esqueleto.filter((h) => h.rol === rol).length;
const de = (m: Morfologia, id: string): Hueso => {
  const h = m.esqueleto.find((x) => x.id === id);
  if (!h) throw new Error(`${m.id}: falta ${id}`);
  return h;
};
const lados = [-1, 1] as const;
/** El centro de masa cae sobre la planta (en x y z, con un margen de 1 cm por cada metro de cuerpo). */
const sobrePlanta = (cm: readonly number[], p: ReturnType<typeof apoyo>, tol = 0.01): boolean =>
  cm[0]! >= p.x[0] - tol && cm[0]! <= p.x[1] + tol && cm[2]! >= p.z[0] - tol && cm[2]! <= p.z[1] + tol;

describe("los insecto-humanos", () => {
  it("cualquier insecto de la librería se convierte; un vertebrado no", () => {
    expect(HUMANOS.length).toBe(INSECTOS_NAVE.length);
    for (const [m, h] of HUMANOS) {
      expect(h.plan).toBe("insecto-humano");
      expect(h.id).toBe(`${m.id}-humano`);
      expect(h.largo.valor).toBe(m.largo.valor);
    }
    expect(() => insectoHumano({ ...INSECTOS_NAVE[0]!, plan: "cuadrupedo" })).toThrow();
  });

  it("cada esqueleto es un árbol con sus colores", () => {
    for (const [, h] of HUMANOS) {
      const visto = new Set<string>();
      expect(h.esqueleto.filter((x) => x.padre === null).length).toBe(1);
      for (const x of h.esqueleto) {
        expect(visto.has(x.id), `${h.id}: ${x.id}`).toBe(false);
        if (x.padre) expect(visto.has(x.padre), `${h.id}: ${x.id} antes que ${x.padre}`).toBe(true);
        visto.add(x.id);
        expect(x.tam.every((v) => v > 0 && Number.isFinite(v)), `${h.id}: ${x.id}`).toBe(true);
        expect(h.paleta[x.color], `${h.id}: ${x.color}`).toBeDefined();
      }
    }
  });

  it("conserva la cabeza: ojos compuestos, antenas, piezas bucales y las alas (plegadas)", () => {
    for (const [m, h] of HUMANOS)
      for (const rol of ["ojo-compuesto", "ocelo", "antena", "mandibula-insecto", "labro", "palpo", "proboscide", "ala-anterior", "ala-posterior", "elitro", "halterio", "abdomen", "cerco", "aguijon"] as const)
        expect(n(h, rol), `${h.id} ${rol}`).toBe(n(m, rol));
  });

  it("dos piernas (el 3.er par, con fémur, tibia y pie de pata) y cuatro brazos con mano de tres dedos y pulgar", () => {
    for (const [m, h] of HUMANOS) {
      for (const s of lados) {
        const L = LADO(s);
        // Piernas: los segmentos de la pata, engrosados y al menos tan largos.
        for (const seg of ["coxa", "trocanter", "femur", "tibia"]) {
          const p = de(h, `pata-2-${L}-${seg}`), o = de(m, `pata-2-${L}-${seg}`);
          expect(p.tam[0], `${h.id} ${seg}`).toBeCloseTo(o.tam[0] * GROSOR_PIERNA, 6);
          expect(p.tam[1] + (seg === "tibia" ? p.tam[2] : 0), `${h.id} ${seg}`).toBeGreaterThanOrEqual(o.tam[1] - 1e-9);
        }
        expect(de(h, hueso.pie(s)).rol).toBe("pie");
        expect(de(h, `pata-2-${L}-unas`).padre).toBe(hueso.pie(s));
        // Brazos: la mano y sus dedos de dos falanges con su uña.
        for (const par of BRAZOS) {
          expect(de(h, hueso.mano(par, s)).rol).toBe("mano");
          for (let k = 0; k < DEDOS; k++) {
            expect(de(h, hueso.dedo(par, s, k, 2)).padre).toBe(hueso.dedo(par, s, k));
            expect(de(h, `${hueso.dedo(par, s, k)}-una`).padre).toBe(hueso.dedo(par, s, k, 2));
          }
          expect(de(h, hueso.pulgar(par, s, 2)).padre).toBe(hueso.pulgar(par, s));
        }
      }
      expect(n(h, "mano"), h.id).toBe(4);
      expect(n(h, "dedo"), h.id).toBe(4 * (DEDOS + 1) * 2);
      expect(n(h, "pie"), h.id).toBe(2);
      // Las piernas, más gruesas que los brazos.
      expect(de(h, "pata-2-der-femur").tam[0]).toBeGreaterThan(de(h, "pata-1-der-femur").tam[0]);
    }
  });

  it("está erguido: el tórax vertical, la cabeza arriba mirando al frente, la cadera a la altura humana o más", () => {
    for (const [, h] of HUMANOS) {
      const mk = marcos(h.esqueleto);
      const meso = mk.get("mesotorax")!.p, pro = mk.get("protorax")!.p, cab = mk.get("cabeza")!;
      const eje = [pro[0] - meso[0], pro[1] - meso[1], pro[2] - meso[2]];
      expect(eje[1]! / Math.hypot(...eje), h.id).toBeGreaterThan(0.99);
      expect(cab.p[1], h.id).toBeGreaterThan(pro[1]);
      // La cara (el +z de la cabeza) mira al frente, algo abajo.
      expect(cab.r[8], h.id).toBeGreaterThan(0.9);
      const H = estatura(h);
      const cadera = mk.get(hueso.cadera(1))!.p[1];
      expect(cadera / H, h.id).toBeGreaterThan(CADERA_HUMANA - 0.08);
      expect(cadera / H, h.id).toBeLessThan(0.8);
    }
  });

  it("de pie, solo los pies tocan el suelo y el centro de masa cae sobre ellos", () => {
    for (const [, h] of HUMANOS) {
      const bs = bloquesMundo(h.esqueleto, marcos(h.esqueleto));
      const p = apoyo(bs);
      expect(Math.abs(Math.min(...bs.flatMap((b) => b.esquinas.map((e) => e[1])))), h.id).toBeLessThan(1e-6);
      for (const id of p.ids) expect(id, h.id).toMatch(/^pata-2-/);
      expect(p.ids.some((id) => id.includes("izq")) && p.ids.some((id) => id.includes("der")), h.id).toBe(true);
      expect(sobrePlanta(centroDeMasa(bs), p), h.id).toBe(true);
    }
  });
});

describe("sus tareas, empezando por las clases de yoga", () => {
  const T = [0.4, 1.3, 2.7, 4.1, 8, 11.5, 15.2];

  it("cada tarea tiene su fuente; el yoga trae el upa-yoga del juego y cuatro asanas", () => {
    const yoga = TAREAS.filter((t) => t.categoria === "yoga").map((t) => t.id);
    for (const id of ["cuello-flexion", "cuello-giro", "cuello-lado", "cuello-rueda", "hombros-rueda", "tadasana", "vrksasana", "virabhadrasana-1", "balasana"]) expect(yoga).toContain(id);
    for (const id of ["andar-erguido", "coger", "senalar"]) expect(TAREAS.find((t) => t.id === id)?.categoria).toBe("tarea");
    for (const t of TAREAS) expect(t.fuente.texto.length, t.id).toBeGreaterThan(5);
  });

  it("ningún giro sale de su rango y todo se apoya en el suelo", () => {
    for (const [, h] of HUMANOS.filter((_, i) => i % 3 === 0))
      for (const t of TAREAS)
        for (const tt of T) {
          const p = poseTarea(h, t.id, tt);
          for (const [id, d] of Object.entries(p.giro)) {
            const r = de(h, id).rango!;
            for (let k = 0; k < 3; k++) {
              expect(d[k]!, `${h.id} ${t.id} ${id}`).toBeGreaterThanOrEqual(r[0][k]! - 1e-9);
              expect(d[k]!, `${h.id} ${t.id} ${id}`).toBeLessThanOrEqual(r[1][k]! + 1e-9);
            }
          }
          const { bs } = equilibrio(h, p);
          expect(Math.abs(Math.min(...bs.flatMap((b) => b.esquinas.map((e) => e[1])))), `${h.id} ${t.id}`).toBeLessThan(1e-6);
        }
  });

  it("en cada asana y tarea de pie, el centro de masa cae sobre lo que apoya", () => {
    for (const [, h] of HUMANOS)
      for (const t of TAREAS.filter((x) => x.apoyo === "dos" || x.apoyo === "izq" || x.apoyo === "der")) {
        const p = poseTarea(h, t.id, 8);
        const { cm, planta } = equilibrio(h, p);
        expect(sobrePlanta(cm, planta, 0.02), `${h.id} ${t.id}: ${cm.map((v) => v.toFixed(2))} sobre x ${planta.x.map((v) => v.toFixed(2))} z ${planta.z.map((v) => v.toFixed(2))}`).toBe(true);
      }
  });

  it("Vrksasana: se sostiene sobre el pie izquierdo, el derecho en alto junto a la pierna izquierda", () => {
    for (const [, h] of HUMANOS) {
      const p = poseTarea(h, "vrksasana", 8);
      const { planta } = equilibrio(h, p);
      for (const id of planta.ids) expect(id, h.id).toMatch(/izq/);
      const mk = marcos(h.esqueleto, p.giro, p.cuerpo);
      const pie = mk.get(hueso.pie(1))!.p, cadera = mk.get(hueso.cadera(-1))!.p;
      expect(pie[1], h.id).toBeGreaterThan(cadera[1] * 0.3);
      expect(pie[0], h.id).toBeLessThan(mk.get(hueso.cadera(1))!.p[0]);
      // Los brazos de arriba, sobre la cabeza.
      for (const s of lados) expect(mk.get(hueso.mano(0, s))!.p[1], h.id).toBeGreaterThan(mk.get("cabeza")!.p[1]);
    }
  });

  it("Virabhadrasana I: un pie delante y otro detrás, los dos en el suelo, y los brazos de arriba sobre la cabeza", () => {
    for (const [, h] of HUMANOS) {
      const p = poseTarea(h, "virabhadrasana-1", 8);
      const mk = marcos(h.esqueleto, p.giro, p.cuerpo);
      const d = mk.get(hueso.pie(1))!.p, i = mk.get(hueso.pie(-1))!.p;
      expect(d[2] - i[2], h.id).toBeGreaterThan(0.3 * estatura(h));
      expect(Math.abs(d[1] - i[1]), h.id).toBeLessThan(0.02);
      for (const s of lados) expect(mk.get(hueso.mano(0, s))!.p[1], h.id).toBeGreaterThan(mk.get("cabeza")!.p[1]);
    }
  });

  it("Balasana: de rodillas, el tronco tumbado delante y las manos en el suelo", () => {
    for (const [, h] of HUMANOS) {
      const p = poseTarea(h, "balasana", 8);
      const { planta } = equilibrio(h, { ...p });
      const toca = apoyo(equilibrio(h, p).bs, 0.06 * estatura(h)).ids;
      expect(toca.some((id) => /^pata-2-.*-(tibia|tarso|unas)$/.test(id)), `${h.id}: ${planta.ids}`).toBe(true);
      expect(toca.some((id) => /^pata-[01]-/.test(id)), h.id).toBe(true);
      const mk = marcos(h.esqueleto, p.giro, p.cuerpo);
      expect(mk.get("cabeza")!.p[1], h.id).toBeLessThan(0.5 * estatura(h));
    }
  });

  it("las asanas se toman, se sostienen una respiración (16 s) y se deshacen", () => {
    expect(enAsana(0)).toBe(0);
    expect(enAsana(8)).toBe(1);
    expect(enAsana(18)).toBe(1);
    expect(enAsana(22)).toBeCloseTo(0, 5);
    const [, h] = HUMANOS[0]!;
    const rodilla = (t: number): number => poseTarea(h, "vrksasana", t).giro[hueso.rodilla(1)]?.[0] ?? 0;
    expect(rodilla(0)).toBeCloseTo(0, 5);
    expect(rodilla(8)).toBeGreaterThan(1.5);
  });

  it("upa-yoga: la barbilla al pecho y atrás, la cara a 70° de cada lado, la oreja al hombro", () => {
    const [, h] = HUMANOS[0]!;
    const cab = (id: TareaId, k: number): number[] => T.concat([0, 4, 8, 12, 16]).map((t) => poseTarea(h, id, t).giro["cabeza"]?.[k] ?? 0);
    expect(Math.max(...cab("cuello-flexion", 0))).toBeGreaterThan(0.6);
    expect(Math.min(...cab("cuello-flexion", 0))).toBeLessThan(-0.6);
    expect(Math.max(...cab("cuello-giro", 1))).toBeGreaterThan(1.1);
    expect(Math.min(...cab("cuello-giro", 1))).toBeLessThan(-1.1);
    expect(Math.max(...cab("cuello-lado", 2))).toBeGreaterThan(0.6);
    // Hombros: los cuatro se mueven.
    const p = poseTarea(h, "hombros-rueda", 4);
    for (const par of BRAZOS) for (const s of lados) expect(Math.abs(p.giro[hueso.hombro(par, s)]?.[0] ?? 0)).toBeGreaterThan(0.1);
  });

  it("andar erguido alterna las piernas y los brazos van a contratiempo", () => {
    for (const [, h] of HUMANOS.slice(0, 4)) {
      const p = poseTarea(h, "andar-erguido", 0.3);
      const d = p.giro[hueso.cadera(1)]![0], i = p.giro[hueso.cadera(-1)]![0];
      expect(Math.sign(d)).toBe(-Math.sign(i));
      expect(Math.sign(p.giro[hueso.hombro(0, 1)]![0])).toBe(-Math.sign(d));
    }
  });

  it("coger cierra los dedos de las manos de abajo al llegar al suelo; señalar estira el índice", () => {
    const [, h] = HUMANOS[0]!;
    const abre = poseTarea(h, "coger", 0.5), cierra = poseTarea(h, "coger", 3);
    expect(cierra.giro[hueso.dedo(1, 1, 0)]![0]).toBeLessThan(-1);
    expect(abre.giro[hueso.dedo(1, 1, 0)]![0]).toBeGreaterThan(0);
    const s = poseTarea(h, "senalar", 2);
    expect(Math.abs(s.giro[hueso.dedo(0, 1, DEDOS - 1)]![0])).toBeLessThan(0.1);
    expect(s.giro[hueso.dedo(0, 1, 0)]![0]).toBeLessThan(-1);
    expect(s.giro[hueso.hombro(0, 1)]![0]).toBeLessThan(-1.4);
  });

  it("los gestos de la librería (pose) hacen sus tareas", () => {
    const [, h] = HUMANOS[0]!;
    for (const [g, t] of Object.entries(TAREA_DE_GESTO)) expect(pose(h, g as keyof typeof TAREA_DE_GESTO, 1.7)).toEqual(poseTarea(h, t, 1.7));
  });

  // T11 (Berón: «la libélula con la cola enroscada, el pie de la Vrksasana que no llega al muslo y la pierna de apoyo
  // inclinada», «andar avanzando de verdad»).
  it("el abdomen largo va recto como una cola, sin enroscarse (la libélula)", () => {
    for (const [, h] of HUMANOS)
      for (const b of h.esqueleto.filter((x) => x.rol === "abdomen" && x.indice)) expect(Math.abs(b.reposo[0]), `${h.id} ${b.id}`).toBeLessThanOrEqual(0.06 + 1e-9);
    const lib = HUMANOS.find(([m]) => m.id === "libelula")![1];
    expect(estatura(lib)).toBeGreaterThan(0.6);
  });

  it("Vrksasana: la planta contra el muslo de apoyo, que queda casi vertical, y el centro de masa sobre su pie", () => {
    for (const [, h] of HUMANOS) {
      const v = vrksasanaFinal(h).error;
      // Los escarabajos y el abejorro, de caderas muy anchas, no llegan del todo y se inclinan más (en T10, hasta 33°).
      expect(v.planta, h.id).toBeLessThan(0.42);
      expect(v.pierna, h.id).toBeLessThan(0.52);
    }
    const buenas = HUMANOS.filter(([, h]) => vrksasanaFinal(h).error.planta < 0.06 && vrksasanaFinal(h).error.cm < 0.01).length;
    expect(buenas).toBeGreaterThanOrEqual(10);
  });

  it("anda avanzando: su velocidad hace que el pie que pisa no resbale (como una persona, 0,5–1 estaturas por segundo)", () => {
    for (const [, h] of HUMANOS) {
      const v = velocidadAndar(h) / estatura(h);
      expect(v, h.id).toBeGreaterThan(0.45);
      expect(v, h.id).toBeLessThan(1.1);
    }
  });

  it("la jornada: sentado con los muslos a la altura de una silla, acurrucado al dormir, las alas abiertas al volar", () => {
    for (const [, h] of HUMANOS.filter((_, i) => i % 2 === 0)) {
      const k = asientoDe(h) / estatura(h);
      expect(k, h.id).toBeGreaterThan(0.15);
      expect(k, h.id).toBeLessThan(0.5);
      // Dormido, la cabeza baja (más que de pie).
      const cab = (p: ReturnType<typeof poseTarea>) => marcos(h.esqueleto, p.giro, p.cuerpo).get("cabeza")!.p[1];
      expect(cab(poseTarea(h, "dormir", 3)), h.id).toBeLessThan(cab(poseTarea(h, "tadasana", 0)) * 0.6);
      // Volando, las alas se separan del cuerpo (giran).
      const alas = h.esqueleto.filter((b) => b.rol === "ala-anterior");
      if (alas.length) expect(Math.abs(poseTarea(h, "volar", 0.3).giro[alas[0]!.id]?.[1] ?? 0), h.id).toBeGreaterThan(0.3);
    }
  });

  it("la Vrksasana guardada (vrksasana-resuelta.ts) es la que resuelve la cinemática hoy", () => {
    const hoy = Object.fromEntries(HUMANOS.map(([, h]) => [h.id, resolverVrksasana(h)]));
    const redondea = (o: unknown): unknown => JSON.parse(JSON.stringify(o, (_k, v: unknown) => (typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v)));
    if (process.env.ESCRIBE_VRKSASANA) writeFileSync(new URL("./vrksasana-resuelta.ts", import.meta.url), `/** Generado por insecto-humano.test.ts (ESCRIBE_VRKSASANA=1): la Vrksasana resuelta de cada insecto-humano de la nave. */\nexport const VRKSASANA_RESUELTA: Readonly<Record<string, unknown>> = ${JSON.stringify(redondea(hoy))};\n`);
    else expect(redondea(VRKSASANA_RESUELTA), "regenera con ESCRIBE_VRKSASANA=1 npx vitest run insecto-humano").toEqual(redondea(hoy));
  });
});
