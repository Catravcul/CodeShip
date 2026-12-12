import { describe, expect, it } from "vitest";
import { DueloAmistoso, type Accion, type CriaturaDuelo } from "./duelo";
import { DueloGrupo, type GrupoDuelo } from "./grupo";

/** Una manada de prueba: tres con un mordisco cada una y una carrera en tropel que se hace todas a la vez. */
const miembro = (i: number): CriaturaDuelo => ({
  id: `lobo-${i}`,
  nombre: `el lobo ${i}`,
  tension: 1,
  ritmo: 4,
  paciencia: 1.2,
  ataques: [
    { id: "mordisco", nombre: "Mordisco", tipo: "golpe", fuerza: 0.06, aviso: 1, lado: i % 2 ? "izquierda" : "derecha" },
    { id: "tropel", nombre: "Carrera en tropel", tipo: "golpe", fuerza: 0.06, aviso: 1.4, lado: "frente", bloqueable: false, coordinado: true },
  ],
});
const manada: GrupoDuelo = { id: "manada", nombre: "la manada", miembros: [miembro(0), miembro(1), miembro(2)] };

function hastaAviso(g: DueloGrupo): void {
  for (let i = 0; i < 400 && !g.ataque && !g.resultado; i++) g.tick(0.05);
}

describe("el duelo amistoso con un grupo (T22; Berón 18:02: la manada entra entera en el juego)", () => {
  it("cada miembro con su ritmo, desfasados: no avisan todos a la vez al empezar", () => {
    const g = new DueloGrupo(manada);
    const primeros: number[] = [];
    for (let i = 0; i < 200 && primeros.length < 3; i++) {
      g.tick(0.05);
      g.miembros.forEach((m, k) => m.ataque && !primeros.includes(k) && primeros.push(k));
      if (g.ataque) g.actuar("recibir");
    }
    expect(primeros.length).toBe(3);
    expect(g.ataques.length).toBeLessThanOrEqual(2);
  });

  it("un ataque coordinado lo hacen todos los libres a la vez; una sola esquiva los esquiva todos (vienen juntos)", () => {
    const g = new DueloGrupo(manada);
    let tropel = false;
    for (let i = 0; i < 2000 && !tropel && !g.resultado; i++) {
      g.tick(0.05);
      if (g.ataque?.def.coordinado) tropel = true;
      else if (g.ataque && g.ataque.queda < 0.3) g.actuar(g.ataque.def.lado === "izquierda" ? "esquivar-derecha" : g.ataque.def.lado === "derecha" ? "esquivar-izquierda" : "esquivar-izquierda");
    }
    expect(tropel).toBe(true);
    expect(g.ataques.length).toBeGreaterThan(1);
    expect(g.ataques.every((a) => a.def.coordinado)).toBe(true);
    const r = g.actuar("esquivar-derecha");
    expect(r.como).toBe("esquivado");
    expect(g.ataques.length).toBe(0);
  });

  it("la energía y los premios son de ella, compartidos: cada golpe de cualquiera la baja", () => {
    const g = new DueloGrupo(manada);
    expect(g.estado.premios).toBe(3 + manada.miembros.length);
    const e0 = g.estado.energia;
    hastaAviso(g);
    g.actuar("recibir");
    hastaAviso(g);
    g.actuar("recibir");
    expect(g.estado.energia).toBeLessThan(e0);
    expect(g.miembros.every((m) => m.estado.energia === g.estado.energia)).toBe(true);
  });

  it("las respuestas amistosas se dirigen a uno u otro (al elegido, o al que menos vínculo tiene)", () => {
    const g = new DueloGrupo(manada);
    g.actuar("caricia", 2);
    expect(g.miembros[2]!.estado.satisfaccion).toBeGreaterThan(0);
    expect(g.miembros[0]!.estado.satisfaccion).toBe(0);
    g.actuar("alabar");
    // Al que menos tenía (el 0 o el 1).
    expect(g.miembros[0]!.estado.satisfaccion + g.miembros[1]!.estado.satisfaccion).toBeGreaterThan(0);
    expect(g.foco).toBeDefined();
  });

  it("el grupo queda vinculado cuando todos lo están; si uno se frustra, se va el juego", () => {
    const g = new DueloGrupo(manada);
    const cariño: Accion[] = ["caricia", "juego", "alabar", "premio", "broma"];
    let k = 0;
    let n = 0;
    for (let i = 0; i < 40000 && !g.resultado; i++) {
      g.tick(0.05);
      const at = g.ataque;
      if (at && at.queda < 0.4) {
        if (n++ % 4 === 3) g.actuar("recibir");
        else g.actuar(at.def.lado === "izquierda" ? "esquivar-derecha" : "esquivar-izquierda");
      } else if (i % 20 === 0) g.actuar(cariño[k++ % cariño.length]!);
    }
    expect(g.resultado).toBe("vinculada");
    expect(g.vinculados).toBe(3);
    // Sin cariño: nunca atinan y se frustran.
    const mal = new DueloGrupo(manada);
    for (let i = 0; i < 40000 && !mal.resultado; i++) {
      mal.tick(0.05);
      if (mal.ataque && mal.ataque.queda < 0.4) mal.actuar(mal.ataque.def.lado === "izquierda" ? "esquivar-derecha" : "esquivar-izquierda");
    }
    expect(mal.resultado).not.toBe("vinculada");
  });

  it("un grupo de uno es el duelo de siempre; y DueloAmistoso solo, como antes", () => {
    const solo = new DueloGrupo({ id: "x", nombre: "x", miembros: [miembro(0)] }, { premios: 3 });
    const d = new DueloAmistoso(miembro(0));
    for (let i = 0; i < 60; i++) {
      solo.tick(0.1);
      d.tick(0.1);
    }
    expect(solo.miembros[0]!.estado).toEqual(d.estado);
  });

  it("es determinista", () => {
    const run = () => {
      const g = new DueloGrupo(manada);
      for (let i = 0; i < 600; i++) {
        g.tick(0.1);
        if (g.ataque && i % 3 === 0) g.actuar("recibir");
        else if (i % 7 === 0) g.actuar("caricia");
      }
      return g.estado;
    };
    expect(run()).toEqual(run());
  });
});

describe("los hechizos con un grupo (T31)", () => {
  it("seis manos (T48, D39): los brazos de luz paran a todos los del grupo", () => {
    const g = new DueloGrupo(manada);
    g.hechizo("manos");
    for (const m of g.miembros) expect(m.estado.magia.manos).toBe(3);
    expect(g.estado.magia.manos).toBe(3);
  });

  it("presagio y escudo valen para todos; el aliento llena la energía compartida", () => {
    const g = new DueloGrupo(manada);
    g.hechizo("presagio");
    g.hechizo("escudo");
    for (const m of g.miembros) expect(m.estado.magia).toMatchObject({ presagio: 3, escudo: 2 });
    hastaAviso(g);
    g.actuar("recibir");
    const e = g.estado.energia;
    g.hechizo("aliento");
    expect(g.estado.energia).toBeGreaterThan(e);
  });

  it("esquiva: el ataque que llega antes; vínculo, al que más lo necesita (o al elegido)", () => {
    const g = new DueloGrupo(manada);
    hastaAviso(g);
    const k = g.ataque!.k;
    g.hechizo("esquiva");
    expect(g.miembros[k]!.ultimo?.como).toBe("esquivado");
    const r = g.hechizo("vinculo", 2);
    expect(r.como).toBe("hechizo");
    expect(g.miembros[2]!.estado.satisfaccion).toBeGreaterThan(0.1);
  });
});
