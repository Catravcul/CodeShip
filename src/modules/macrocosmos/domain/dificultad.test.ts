import { describe, expect, it } from "vitest";
import { nivel, type Nivel } from "../data/ejercito";
import { DUELO_FAUNA } from "../data/duelos-fauna";
import { ABOMINACION } from "../data/grupos-fauna";
import { topeFauna } from "../data/hechizos-fauna";
import { TITAN, vecesTitan } from "../data/neutrales";
import { altoDe, largoDe } from "../data/partida";
import { QUIMERA } from "../data/quimeras";
import { DIFICULTADES, SANTUARIOS_GUERRA, dificultadDe, santuarioGuerra, type Dificultad } from "../data/santuarios-guerra";
import { energiaLlena } from "./duelos-fauna";
import { fichaAnimal } from "./ficha";
import { humanosDe } from "./natales";
import { Partida } from "./partida";

/** A war whose first land is as hard as that; the second, easy. */
function en<T>(dificultad: Dificultad, hace: (p: Partida) => T, nacidos = false): T {
  const s = santuarioGuerra("sabana") as { dificultad?: Dificultad };
  const antes = s.dificultad;
  s.dificultad = dificultad;
  try {
    return hace(new Partida({ bandos: ["sabana", "polo-dragon"].map((santuario, i) => ({ nombre: `B${i}`, santuario, ia: false })), conJefes: false, nacidos }));
  } finally {
    if (antes) s.dificultad = antes;
    else delete s.dificultad;
  }
}
const BASE = { animal: 1, quimera: QUIMERA.nivel, abominacion: ABOMINACION.nivel, titan: TITAN.nivel } as const;

describe("los neutrales según lo difícil que es el mapa (Berón 2027-01-01)", () => {
  it("los acantilados son un mapa fácil y el prehistórico, medio; los demás, fáciles mientras no se diga otra cosa", () => {
    expect([dificultadDe("karakorum"), dificultadDe("reino")]).toEqual([DIFICULTADES.facil, DIFICULTADES.medio]);
    for (const s of SANTUARIOS_GUERRA) if (!s.dificultad) expect(dificultadDe(s.escenario)).toBe(DIFICULTADES.facil);
  });
  it.each(["facil", "medio", "dificil"] as const)("%s: nacen con ese nivel de más, y su energía, su golpe y su tamaño son los de ese nivel; la otra tierra sigue la suya", (d) => {
    en(d, (p) => {
      const { niveles: mas } = DIFICULTADES[d];
      for (const a of p.fauna.animales) {
        const suya = a.manada.casa.lado === 0;
        const n = BASE[a.grande ?? "animal"] + (suya ? mas : 0);
        expect([a.nivel, a.mas], a.especie).toEqual([n, suya ? mas : 0]);
        if (a.grande === "titan") continue;
        const { energia } = nivel(n as Nivel);
        expect(energiaLlena(a)).toBe(energia);
        if (a.cria) continue;
        expect(fichaAnimal(p, a).golpe).toBeCloseTo(energia * DUELO_FAUNA.golpe);
        if (!a.grande && a.manada.donde !== "agua") expect(a.campoM).toBeCloseTo(largoDe(n));
      }
    });
  });
  it("sus hechizos pasivos van por el nivel con que nacen: en el difícil, hasta los animales golpean en área", () => {
    const pasivos = (d: Dificultad) => en(d, (p) => (["animal", "quimera", "abominacion", "titan"] as const).map((que) => {
      const a = p.fauna.animales.find((x) => (x.grande ?? "animal") === que && !x.cria && x.manada.casa.lado === 0)!;
      return [humanosDe(a, "impacto"), humanosDe(a, "proteccion")];
    }));
    expect(pasivos("facil")).toEqual([[0, 0], [2, 0], [8, 8], [16, 16]]);
    expect(pasivos("medio")).toEqual([[0, 0], [4, 0], [16, 16], [16, 16]]);
    expect(pasivos("dificil")).toEqual([[2, 0], [8, 8], [16, 16], [16, 16]]);
  });
  it("el titán de un mapa más difícil es más alto, tiene más energía y golpea más", () => {
    const titan = (d: Dificultad) => en(d, (p) => { const { a } = p.titanes!.todos[0]!; return { n: a.nivel, lleno: energiaLlena(a), golpe: fichaAnimal(p, a).golpe, alto: altoDe(a.nivel) }; });
    const [f, m, t] = [titan("facil"), titan("medio"), titan("dificil")];
    expect([f.n, m.n, t.n]).toEqual([10, 11, 12]);
    expect([f.lleno, f.golpe]).toEqual([TITAN.energia, TITAN.fuerza]);
    expect([m.lleno, m.golpe]).toEqual([TITAN.energia * vecesTitan(11), TITAN.fuerza * vecesTitan(11)]);
    for (const k of ["lleno", "golpe", "alto"] as const) expect(f[k] < m[k] && m[k] < t[k], k).toBe(true);
  });
  it("también suben más: su último nivel va por el que nacen, sin pasar del de la gente", () => {
    expect([topeFauna("animal", 0), topeFauna("animal", 1), topeFauna("quimera", 2), topeFauna("abominacion", 2)]).toEqual([5, 6, 7, 8]);
    en("medio", (p) => {
      const a = p.fauna.animales.find((x) => !x.grande && !x.cria && x.manada.casa.lado === 0)!;
      for (let i = 0; i < 10; i++) p.duelos.gana(a, 1e6);
      expect(a.nivel).toBe(6);
    });
  });
});
