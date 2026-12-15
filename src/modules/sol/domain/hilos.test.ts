import { describe, expect, it } from "vitest";
import { crearOfan } from "./ofan";
import { charla, menteDe, pensamientos, type Hablante } from "./hilos";
import { FRASES } from "../data/frases";

const ang = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.acos(Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z)));

describe("la mente por hilos (D167): varios pensamientos en paralelo, un hilo por anillo y otro por el ojo central", () => {
  it("un hilo por anillo más el central, cada uno con su tema y su ritmo", () => {
    const f = crearOfan("x", 1, { anillos: 4 });
    const m = menteDe(f, ["edificio", "memoria", "paciencia", "amistad", "valor"]);
    expect(m.hilos.length).toBe(5);
    expect(m.hilos[0]!.de).toBe("central");
    expect(new Set(m.hilos.map((h) => h.tema)).size).toBe(5);
    expect(new Set(m.hilos.map((h) => h.periodo)).size).toBeGreaterThan(1);
  });
  it("todos los hilos piensan a la vez, cada uno lo suyo, y cambian a su ritmo", () => {
    const m = menteDe(crearOfan("x", 1), ["edificio", "memoria", "paciencia", "amistad"]);
    const a = pensamientos(m, 0, FRASES);
    expect(a.length).toBe(4);
    expect(new Set(a.map((p) => p.texto)).size).toBe(4);
    const b = pensamientos(m, 60, FRASES);
    expect(b.some((p, i) => p.texto !== a[i]!.texto)).toBe(true);
  });
});

describe("la charla multidireccional (D167): todos hablan a la vez y en varias direcciones; cada uno es uno solo", () => {
  const grupo: Hablante[] = ["A", "B", "C", "D"].map((id, i) => ({ id, pos: { x: Math.cos(i * 1.57) * 10, y: 0, z: Math.sin(i * 1.57) * 10 }, mente: menteDe(crearOfan(id, 1), ["edificio", "memoria", "paciencia", "amistad"], i) }));
  it("cada uno habla a la vez con 2 o 3 burbujas hacia direcciones distintas, y a todos les habla alguien", () => {
    for (const t of [0, 7, 33]) {
      const bs = charla(grupo, t, FRASES);
      for (const h of grupo) {
        const suyas = bs.filter((b) => b.voz === h.id);
        expect(suyas.length).toBeGreaterThanOrEqual(2);
        expect(suyas.length).toBeLessThanOrEqual(3);
        for (let i = 0; i < suyas.length; i++) for (let j = i + 1; j < suyas.length; j++) expect(ang(suyas[i]!.dir, suyas[j]!.dir)).toBeGreaterThan(0.3);
        expect(new Set(suyas.map((b) => b.hilo)).size).toBe(suyas.length);
        expect(bs.some((b) => b.hacia === h.id)).toBe(true);
      }
      expect(bs.every((b) => b.texto.length > 0 && b.texto.length < 80)).toBe(true);
      // Nobody repeats what another thread is saying at the same moment (while the theme has lines left).
      expect(new Set(bs.map((b) => b.texto)).size).toBe(bs.length);
    }
  });
  it("con dos, el hilo que sobra piensa en voz alta hacia fuera", () => {
    const bs = charla(grupo.slice(0, 2), 0, FRASES);
    expect(bs.filter((b) => b.voz === "A").map((b) => b.hacia)).toEqual(["B", "fuera"]);
  });
  it("si Doménica se acerca, cada uno le dedica un hilo de acogida sin dejar de hablar con los demás", () => {
    const bs = charla(grupo, 0, FRASES, { id: "Doménica", pos: { x: 0, y: 5, z: 30 } });
    for (const h of grupo) {
      const suyas = bs.filter((b) => b.voz === h.id);
      expect(suyas.some((b) => b.hacia === "Doménica" && b.tema === "acogida")).toBe(true);
      expect(suyas.some((b) => b.hacia !== "Doménica")).toBe(true);
    }
  });
  it("con pocos hilos con energía (la umbra) siguen siendo al menos dos", () => {
    const pocos = grupo.map((h) => ({ ...h, hilos: 1 }));
    for (const h of pocos) expect(charla(pocos, 0, FRASES).filter((b) => b.voz === h.id).length).toBe(2);
  });
});
