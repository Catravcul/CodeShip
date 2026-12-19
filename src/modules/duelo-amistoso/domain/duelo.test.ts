import { describe, expect, it } from "vitest";
import { DueloAmistoso, ACCIONES, type CriaturaDuelo } from "./duelo";

/** Un gatito de prueba: un zarpazo que se bloquea o se esquiva, y un hechizo que solo se esquiva. */
const gatito: CriaturaDuelo = {
  id: "gatito",
  nombre: "el gatito",
  tension: 1,
  ritmo: 3,
  paciencia: 1,
  ataques: [
    { id: "zarpazo", nombre: "Zarpazo", tipo: "golpe", fuerza: 0.1, aviso: 1, lado: "izquierda" },
    { id: "chispa", nombre: "Chispa", tipo: "hechizo", fuerza: 0.12, aviso: 1.2, lado: "derecha" },
  ],
};

/** Corre el reloj hasta el aviso del siguiente ataque. */
function hastaAviso(d: DueloAmistoso): void {
  for (let i = 0; i < 400 && !d.ataque && !d.resultado; i++) d.tick(0.05);
}

describe("el duelo amistoso: jugar como con un gatito (Berón 2026-12-07 16:30)", () => {
  it("la criatura avisa su ataque (su nombre, su lado) y, si no se responde a tiempo, golpea sin control", () => {
    const d = new DueloAmistoso(gatito);
    hastaAviso(d);
    expect(d.ataque?.def.id).toBe("zarpazo");
    expect(d.ataque?.queda).toBeGreaterThan(0);
    const e0 = d.estado.energia;
    for (let i = 0; i < 40 && d.ataque; i++) d.tick(0.05);
    expect(d.ultimo?.como).toBe("sin-respuesta");
    // Sin control: más que su fuerza.
    expect(e0 - d.estado.energia).toBeGreaterThan(gatito.ataques[0]!.fuerza);
  });

  it("bloquear un golpe o esquivarlo hacia el otro lado lo para y descarga su tensión; un hechizo no se bloquea", () => {
    const d = new DueloAmistoso(gatito);
    hastaAviso(d);
    const t0 = d.estado.tension;
    expect(d.actuar("bloquear")).toMatchObject({ como: "bloqueado" });
    expect(d.estado.tension).toBeLessThan(t0);
    hastaAviso(d);
    expect(d.ataque?.def.tipo).toBe("hechizo");
    expect(d.actuar("bloquear")).toMatchObject({ como: "golpe" });
    hastaAviso(d);
    // El zarpazo viene por la izquierda: se esquiva a la derecha.
    expect(d.actuar("esquivar-izquierda")).toMatchObject({ como: "golpe" });
    hastaAviso(d);
    expect(d.actuar("esquivar-izquierda")).toMatchObject({ como: "esquivado" });
  });

  it("si nunca atina se frustra; recibir a propósito le deja atinar (le baja la frustración) a costa de energía", () => {
    const d = new DueloAmistoso(gatito);
    for (let k = 0; k < 4; k++) {
      hastaAviso(d);
      d.actuar(d.ataque!.def.lado === "izquierda" ? "esquivar-derecha" : "esquivar-izquierda");
    }
    const f = d.estado.frustracion;
    expect(f).toBeGreaterThan(0.4);
    hastaAviso(d);
    const e0 = d.estado.energia;
    expect(d.actuar("recibir")).toMatchObject({ como: "recibido" });
    expect(d.estado.frustracion).toBeLessThan(f - 0.2);
    expect(d.estado.energia).toBeLessThan(e0);
    // Recibido a propósito duele menos que sin respuesta.
    expect(e0 - d.estado.energia).toBeLessThan(d.ataque ? 1 : 0.2);
  });

  it("entre ataques se responde con cariño: caricia, juego o broma, alabarla y premios comestibles (contados)", () => {
    const d = new DueloAmistoso(gatito, { premios: 2 });
    expect(ACCIONES.amistosas).toEqual(["caricia", "juego", "broma", "alabar", "premio"]);
    // Sin ataque en curso.
    expect(d.ataque).toBeUndefined();
    const s0 = d.estado.satisfaccion;
    d.actuar("caricia");
    expect(d.estado.satisfaccion).toBeGreaterThan(s0);
    const x0 = d.estado.excitacion;
    d.actuar("juego");
    expect(d.estado.excitacion).toBeGreaterThan(x0);
    expect(d.actuar("premio")).toMatchObject({ como: "premio" });
    expect(d.actuar("premio")).toMatchObject({ como: "premio" });
    expect(d.actuar("premio")).toMatchObject({ como: "sin-premios" });
    expect(d.estado.premios).toBe(0);
  });

  it("repetir la misma respuesta le aburre: cada vez vale menos", () => {
    const d = new DueloAmistoso(gatito);
    const a = d.estado.satisfaccion;
    d.actuar("caricia");
    const b = d.estado.satisfaccion;
    d.actuar("caricia");
    const c = d.estado.satisfaccion;
    expect(c - b).toBeLessThan(b - a);
  });

  it("más excitación descarga más deprisa pero golpea más fuerte (pierde el control de su fuerza)", () => {
    const calma = new DueloAmistoso(gatito);
    const loca = new DueloAmistoso(gatito);
    for (let i = 0; i < 4; i++) loca.actuar("juego");
    hastaAviso(calma);
    hastaAviso(loca);
    const c0 = calma.estado;
    const l0 = loca.estado;
    calma.tick(5);
    loca.tick(5);
    expect(l0.energia - loca.estado.energia).toBeGreaterThan(c0.energia - calma.estado.energia);
  });

  it("se gana cuando la criatura descarga toda su tensión satisfecha y vinculada", () => {
    const d = new DueloAmistoso(gatito, { premios: 3 });
    for (let k = 0; k < 60 && !d.resultado; k++) {
      // Entre ataques, una respuesta amistosa distinta cada vez.
      d.actuar((["caricia", "alabar", "broma", "juego", "premio"] as const)[k % 5]!);
      hastaAviso(d);
      if (!d.ataque) break;
      // Se deja atinar de vez en cuando; si no, se esquiva al otro lado.
      if (d.estado.frustracion > 0.45) d.actuar("recibir");
      else d.actuar(d.ataque.def.lado === "izquierda" ? "esquivar-derecha" : "esquivar-izquierda");
    }
    expect(d.resultado).toBe("vinculada");
    expect(d.estado.tension).toBe(0);
    expect(d.estado.satisfaccion).toBeGreaterThanOrEqual(d.umbral);
  });

  it("se pierde si te agota o si se frustra (se va); se interrumpe si descarga sin vincularse", () => {
    const quieto = new DueloAmistoso(gatito);
    for (let i = 0; i < 4000 && !quieto.resultado; i++) quieto.tick(0.05);
    expect(quieto.resultado).toBe("agotada");

    const frustra = new DueloAmistoso(gatito);
    for (let k = 0; k < 60 && !frustra.resultado; k++) {
      hastaAviso(frustra);
      if (frustra.ataque) frustra.actuar(frustra.ataque.def.tipo === "golpe" ? "bloquear" : frustra.ataque.def.lado === "izquierda" ? "esquivar-derecha" : "esquivar-izquierda");
    }
    expect(frustra.resultado).toBe("frustrada");

    const seca = new DueloAmistoso({ ...gatito, paciencia: 50 });
    for (let k = 0; k < 200 && !seca.resultado; k++) {
      hastaAviso(seca);
      if (seca.ataque) seca.actuar(seca.ataque.def.lado === "izquierda" ? "esquivar-derecha" : "esquivar-izquierda");
    }
    expect(seca.resultado).toBe("cansada");
  });

  it("es determinista: el mismo duelo con las mismas acciones acaba igual", () => {
    const run = () => {
      const d = new DueloAmistoso(gatito, {}, 7);
      for (let i = 0; i < 300; i++) {
        d.tick(0.1);
        if (d.ataque && i % 3 === 0) d.actuar("bloquear");
      }
      return d.estado;
    };
    expect(run()).toEqual(run());
  });
});

describe("ampliaciones para las criaturas poderosas del santuario 1 (T22, opcionales)", () => {
  /** Una osa: un zarpazo que se bloquea y una embestida demasiado pesada para bloquearla (solo se esquiva o se recibe). */
  const osa: CriaturaDuelo = {
    ...gatito,
    id: "osa",
    gusta: "juego",
    premio: "un trozo de foca",
    ataques: [
      { id: "zarpazo", nombre: "Zarpazo", tipo: "golpe", fuerza: 0.1, aviso: 1, lado: "izquierda" },
      { id: "embestida", nombre: "Embestida", tipo: "golpe", fuerza: 0.15, aviso: 1.2, lado: "frente", bloqueable: false },
    ],
  };

  it("un golpe no bloqueable (todo su peso) no se para con bloquear: se esquiva o se recibe", () => {
    const d = new DueloAmistoso(osa);
    hastaAviso(d);
    expect(d.actuar("bloquear")).toMatchObject({ como: "bloqueado" });
    hastaAviso(d);
    expect(d.ataque?.def.id).toBe("embestida");
    expect(d.actuar("bloquear")).toMatchObject({ como: "golpe" });
    hastaAviso(d);
    d.actuar("bloquear");
    hastaAviso(d);
    expect(d.ataque?.def.id).toBe("embestida");
    expect(d.actuar("esquivar-derecha")).toMatchObject({ como: "esquivado" });
  });

  it("lo que más le gusta vale más: la misma respuesta le satisface más que a quien no la prefiere", () => {
    const a = new DueloAmistoso(osa);
    const b = new DueloAmistoso({ ...osa, gusta: undefined });
    a.actuar("juego");
    b.actuar("juego");
    expect(a.estado.satisfaccion).toBeGreaterThan(b.estado.satisfaccion);
    // Las demás, igual.
    const c = new DueloAmistoso(osa);
    const e = new DueloAmistoso({ ...osa, gusta: undefined });
    c.actuar("caricia");
    e.actuar("caricia");
    expect(c.estado.satisfaccion).toBeCloseTo(e.estado.satisfaccion);
  });

  it("sin las ampliaciones todo es como antes (los golpes se bloquean, nada gusta más)", () => {
    expect(new DueloAmistoso(gatito).criatura.gusta).toBeUndefined();
    const d = new DueloAmistoso(gatito);
    hastaAviso(d);
    expect(d.actuar("bloquear")).toMatchObject({ como: "bloqueado" });
  });
});

describe("los hechizos en el duelo (T31, D10: «los hechizos deben tener efecto»)", () => {
  it("presagio: el que carga y los tres siguientes avisan con más tiempo", () => {
    const a = new DueloAmistoso(gatito);
    const b = new DueloAmistoso(gatito);
    hastaAviso(a);
    hastaAviso(b);
    const q = b.ataque!.queda;
    expect(b.hechizo("presagio", "Centinela")).toMatchObject({ como: "hechizo", efecto: "presagio", hechizo: "Centinela" });
    expect(b.ataque!.queda).toBeGreaterThan(q + 0.3);
    expect(b.estado.magia.presagio).toBe(3);
    b.actuar("bloquear");
    a.actuar("bloquear");
    hastaAviso(a);
    hastaAviso(b);
    expect(b.ataque!.queda).toBeGreaterThan(a.ataque!.queda * 1.4);
    expect(b.estado.magia.presagio).toBe(2);
  });

  it("escudo: los dos siguientes golpes que entran hacen mucho menos daño", () => {
    const a = new DueloAmistoso(gatito);
    const b = new DueloAmistoso(gatito);
    b.hechizo("escudo");
    hastaAviso(a);
    hastaAviso(b);
    a.actuar("recibir");
    b.actuar("recibir");
    expect(1 - b.estado.energia).toBeLessThan((1 - a.estado.energia) * 0.5);
    expect(b.estado.magia.escudo).toBe(1);
  });

  it("esquiva: esquiva sola el ataque en el aire, o el siguiente cuando llega sin respuesta", () => {
    const d = new DueloAmistoso(gatito);
    hastaAviso(d);
    expect(d.hechizo("esquiva").como).toBe("hechizo");
    expect(d.ultimo?.como).toBe("esquivado");
    expect(d.ataque).toBeUndefined();
    d.hechizo("esquiva");
    hastaAviso(d);
    for (let i = 0; i < 60 && d.ataque; i++) d.tick(0.05);
    expect(d.ultimo?.como).toBe("esquivado");
  });

  it("calma, vínculo, descarga y aliento: cada uno lo suyo", () => {
    const d = new DueloAmistoso(gatito);
    d.actuar("juego");
    hastaAviso(d);
    d.actuar("esquivar-derecha");
    const s = d.estado;
    d.hechizo("calma");
    expect(d.estado.excitacion).toBeLessThan(s.excitacion);
    expect(d.estado.frustracion).toBeLessThan(s.frustracion + 1e-9);
    d.hechizo("vinculo");
    expect(d.estado.satisfaccion).toBeGreaterThan(s.satisfaccion + 0.1);
    const t = d.estado.tension;
    d.hechizo("descarga");
    expect(d.estado.tension).toBeLessThan(t);
    const e = d.estado.energia;
    d.hechizo("aliento");
    expect(d.estado.energia).toBeGreaterThan(e);
  });

  it("seis manos (D39): los brazos de luz bloquean solos los tres siguientes y a la vez juegan con ella", () => {
    const a = new DueloAmistoso(gatito);
    const d = new DueloAmistoso(gatito);
    expect(d.hechizo("manos", "Seis manos")).toMatchObject({ como: "hechizo", efecto: "manos" });
    expect(d.estado.magia.manos).toBe(3);
    // El zarpazo llega sin respuesta: lo bloquean los brazos, y además juegan (descarga más que bloquear a secas).
    hastaAviso(a);
    hastaAviso(d);
    a.actuar("bloquear");
    for (let i = 0; i < 60 && d.ataque; i++) d.tick(0.05);
    expect(d.ultimo?.como).toBe("bloqueado");
    expect(d.estado.magia.manos).toBe(2);
    expect(d.estado.tension).toBeLessThan(a.estado.tension);
    // Con un ataque en el aire, ella acaricia a la vez: los brazos bloquean el que viene.
    hastaAviso(d);
    expect(d.ataque).toBeDefined();
    expect(d.actuar("caricia").como).toBe("caricia");
    expect(d.ataque).toBeUndefined();
    expect(d.estado.magia.manos).toBe(1);
    // Sin brazos, con un ataque en el aire, no se puede acariciar.
    const b = new DueloAmistoso(gatito);
    hastaAviso(b);
    expect(b.actuar("caricia").como).toBe("ahora-no");
  });

  it("seis manos con un ataque en el aire: lo bloquean ya (el hechizo que solo se esquiva, lo esquivan)", () => {
    const d = new DueloAmistoso(gatito);
    hastaAviso(d);
    d.hechizo("manos");
    expect(d.ultimo?.como).toBe("bloqueado");
    expect(d.ataque).toBeUndefined();
    expect(d.estado.magia.manos).toBe(2);
    hastaAviso(d);
    expect(d.ataque?.def.id).toBe("chispa");
    for (let i = 0; i < 60 && d.ataque; i++) d.tick(0.05);
    expect(d.ultimo?.como).toBe("esquivado");
  });

  it("no se gana solo con hechizos: hace falta jugar (repetidos valen la mitad cada vez)", () => {
    const d = new DueloAmistoso(gatito);
    for (let i = 0; i < 12; i++) d.hechizo("vinculo");
    expect(d.estado.satisfaccion).toBeLessThan(0.5);
    expect(d.resultado).toBeUndefined();
  });
});
