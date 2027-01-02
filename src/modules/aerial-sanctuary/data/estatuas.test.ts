import { describe, expect, it } from "vitest";
import { ESTATUAS, ancho, bandasDe, muralEnEstatuas } from "./estatuas";
import { MURAL_PLANETS, MURAL_SCENES, SUN_STORIES } from "./muros-nave";

const IDS = ["sol", ...MURAL_PLANETS.map((p) => p.id)];

describe("D77 (T68): cada mural recreado en estatuas, piso por piso, como está pintado", () => {
  it("cada mural tiene sus pisos (bandas) en su orden de arriba abajo, con sus escenas en su orden y de izquierda a derecha", () => {
    for (const id of IDS) {
      const m = muralEnEstatuas(id);
      const { filas } = bandasDe(id);
      expect(m.pisos.map((p) => p.escenas.map((e) => e.id)), id).toEqual(filas);
      // Top first, each under the one before; inside the disc between its caps.
      m.pisos.forEach((p, k) => {
        expect(p.arriba, `${id} ${k}`).toBeGreaterThan(p.abajo);
        expect(p.suelo).toBeGreaterThan(p.abajo);
        expect(p.suelo).toBeLessThan(p.arriba);
        if (k > 0) expect(p.arriba).toBeCloseTo(m.pisos[k - 1]!.abajo, 9);
      });
      expect(m.pisos[0]!.arriba).toBeCloseTo(m.cap, 9);
      expect(m.pisos.at(-1)!.abajo).toBeCloseTo(-m.cap, 9);
    }
    // The planets' scenes: every scene of its culture's list, in its order; the Sun's five stories.
    for (const p of MURAL_PLANETS) expect(muralEnEstatuas(p.id).pisos.flatMap((q) => q.escenas.map((e) => e.id))).toEqual(p.scenes);
    expect(muralEnEstatuas("sol").pisos.flatMap((q) => q.escenas.map((e) => e.id))).toEqual(SUN_STORIES.map((s) => s.id));
  });

  it("cada personaje de cada escena tiene su estatua en su piso y en su orden (los tokens del mural, uno a uno)", () => {
    for (const p of MURAL_PLANETS)
      for (const piso of muralEnEstatuas(p.id).pisos)
        for (const e of piso.escenas) {
          const mine = piso.estatuas.filter((s) => s.escena === e.id);
          const sc = MURAL_SCENES.find((q) => q.id === e.id)!;
          // The Rainbow Bridge is painted by hand (its arch, its crowd, the boat, two stalls), not by its one token.
          if (sc.id === "qm-puente") {
            expect(mine.map((s) => s.token)).toEqual(["puente", ...Array(22).fill("gente"), "barco", "tienda", "tienda"]);
            continue;
          }
          expect(mine.map((s) => s.token), e.id).toEqual(sc.figures);
          // Left to right, as painted, and within its scene's stretch.
          for (let i = 1; i < mine.length; i++) if (sc.figures[i] !== "glifos" && sc.figures[i] !== "mil-budas") expect(mine[i]!.x, e.id).toBeGreaterThan(mine[i - 1]!.x);
          for (const s of mine) {
            expect(s.x, e.id).toBeGreaterThan(e.x0);
            expect(s.x, e.id).toBeLessThan(e.x1);
          }
        }
  });

  it("cada estatua es una figura conocida, de pie en su piso (sus pies sobre su suelo, o en su peana, su árbol, su barca o el puente), dentro del disco", () => {
    for (const id of IDS)
      for (const piso of muralEnEstatuas(id).pisos)
        for (const s of piso.estatuas) {
          expect(ESTATUAS[s.token], `${id} ${s.token}`).toBeDefined();
          expect(ancho(ESTATUAS[s.token]!)).toBeGreaterThan(0);
          expect(s.y, `${id} ${s.token}`).toBeGreaterThan(piso.abajo - 1e-9);
          // (The crowd on the Rainbow Bridge's top pokes out of its band in the painting too: it is clipped there.)
          if (s.apoyo !== "puente") expect(s.y + s.alto, `${id} ${s.token}`).toBeLessThanOrEqual(piso.arriba + 1e-9);
          if (s.apoyo === "suelo") expect(Math.abs(s.y - piso.suelo), `${id} ${s.token}`).toBeLessThan(0.05 * (piso.arriba - piso.abajo));
          if (s.apoyo === "peana") expect(s.y).toBeGreaterThan(piso.suelo);
          expect(Math.abs(s.x), `${id} ${s.token}`).toBeLessThan(1);
        }
  });

  it("el Sol: sus cuatro pisos, sus cinco historias y cada personaje que pintan (Jesús en cada una)", () => {
    const m = muralEnEstatuas("sol");
    expect(m.pisos).toHaveLength(4);
    const de = (h: string) => m.pisos.flatMap((p) => p.estatuas).filter((s) => s.escena === h).map((s) => s.token);
    expect(de("betesda")).toEqual(["ciego", "nino", "madre", "jesus-cura", "camilla", "enfermo", "orante", "curado"]);
    expect(de("samaritano")).toEqual(["herido", "samaritano", "burro", "sacerdote-se-va", "levita-se-va"]);
    expect(de("zaqueo")).toEqual(["vecina", "vecino", "jesus-llama", "monedas", "sicomoro", "zaqueo"]);
    expect(de("adultera")).toEqual(["mujer-cubre", "mujer", "jesus-escribe", "acusador-suelta", "acusador", "acusador-se-va", "acusador-se-va"]);
    expect(de("sembrador")).toEqual(["barca-jesus", "jesus-ensena", "oyenta", "oyente", "oyenta", "oyente", "aves", "sembrador", "trigo"]);
    // Zacchaeus up in his sycamore; the priest and the Levite far up the road (on the painted hill: a plinth).
    const z = m.pisos[1]!.estatuas.find((s) => s.token === "zaqueo")!;
    expect(z.apoyo).toBe("arbol");
    expect(z.y).toBeGreaterThan(m.pisos[1]!.suelo + 0.3 * (m.pisos[1]!.arriba - m.pisos[1]!.abajo));
    expect(m.pisos[1]!.estatuas.find((s) => s.token === "sacerdote-se-va")!.apoyo).toBe("peana");
  });
});
