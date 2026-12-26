import { describe, expect, it } from "vitest";
import type { Accion } from "@modules/duelo-amistoso/domain/duelo";
import { DueloGrupo } from "@modules/duelo-amistoso/domain/grupo";
import { buildS1Layout } from "../data/layout";
import { JEFE_S1, PODEROSOS, poderosoById, poderosoDe } from "../data/poderosos";
import { TRAITS } from "../data/rasgos";
import { ETHOGRAMS } from "../data/etograma";
import { NESTS } from "../data/site";
import { morfologia } from "@modules/fauna/data/morfologia";
import { cuidar, dueloDe, puertaTexto, progresoPoderosos, puedeJugar, trasDuelo, VINCULO_JUEGO, type Situacion } from "./poderosos";

const libre: Situacion = { superados: new Set(), vinculo: 0, nadando: false, haciendo: { verb: "descansa en su guarida de nieve" } };
const P = (id: string) => poderosoById(id)!;

describe("los poderosos del santuario 1 (T22; Cold Sanctuary progresion-santuarios.md §5)", () => {
  it("seis retos, de menos a más poderoso por los números: el individuo de Cold Sanctuary con sus aliados (Berón 18:02, 18:31)", () => {
    expect(PODEROSOS.map((p) => p.id)).toEqual(["lobo-solitario", "oso-polar", "morsa", "ballena", "lobos", "orcas"]);
    // El individuo: los de Cold Sanctuary (s1n1); el lobo, inferido.
    expect(Object.fromEntries(PODEROSOS.map((p) => [p.id, p.individuo.poder]))).toMatchObject({ "oso-polar": 1.93, morsa: 2.13, ballena: 2.37, orcas: 2.24 });
    expect(P("lobos").individuo.poder).toBeLessThan(1.93);
    expect(P("lobos").individuo.fuente).toMatch(/inferido/);
    // Solos, su poder: el lobo solitario, el más débil; la ballena, solitaria (no ataca en grupo). En grupo, sumado con
    // sus aliados × packFactor: las orcas y los lobos cazan coordinados.
    expect(P("lobo-solitario").poder).toBe(P("lobos").individuo.poder);
    expect(P("lobo-solitario").grupo).toBeUndefined();
    expect(P("ballena").grupo).toBeUndefined();
    expect(P("oso-polar").poder).toBe(1.93);
    expect(P("ballena").poder).toBe(2.37);
    expect(P("lobos").poder).toBeGreaterThan(P("ballena").poder);
    expect(P("orcas").poder).toBeGreaterThan(P("lobos").poder);
    const poder = PODEROSOS.map((p) => p.poder);
    expect([...poder].sort((a, b) => a - b)).toEqual(poder);
    expect(JEFE_S1).toBe("orcas");
    // Los grupos, de su tamaño real y con fuente.
    expect(P("orcas").grupo).toMatchObject({ n: 5 });
    expect(P("lobos").grupo).toMatchObject({ n: 6 });
    for (const p of PODEROSOS.filter((q) => q.grupo)) expect(p.grupo!.fuente, p.id).toMatch(/\d{4}/);
  });

  it("con «Animales por persona» por defecto (5) las manadas tienen su tamaño real; el lobo solitario vive aparte", () => {
    const L = buildS1Layout();
    const lobos = L.instances.filter((x) => x.model === "lobo-artico");
    const solo = lobos.filter((x) => poderosoDe("Wolf", x.wander) === P("lobo-solitario"));
    expect(solo.length).toBe(1);
    expect(lobos.length - 1).toBe(P("lobos").grupo!.n);
    expect(L.instances.filter((x) => x.model === "orca").length).toBe(P("orcas").grupo!.n);
    // Con el ajuste de antes (4) la manada es menor, pero las orcas guardan su grupo mínimo.
    const L4 = buildS1Layout(1, undefined, undefined, { animalsPerPerson: 4 });
    expect(L4.instances.filter((x) => x.model === "lobo-artico").length - 1).toBeLessThan(6);
    expect(L4.instances.filter((x) => x.model === "orca").length).toBe(5);
  });

  it("cada uno vive en el santuario, tiene su esqueleto, sus rasgos y su etograma, y sus relajos existen en él", () => {
    for (const p of PODEROSOS) {
      expect(NESTS.some((n) => n.species === p.especie), p.id).toBe(true);
      expect(TRAITS[p.especie], p.id).toBeDefined();
      expect(morfologia(p.morf), p.id).toBeDefined();
      const acts = ETHOGRAMS[p.especie]!.acts.map((a) => a.verb);
      for (const r of p.relajado) expect(acts.some((v) => v.startsWith(r)), `${p.id}: ${r}`).toBe(true);
    }
  });

  it("sus ataques reales, con fuente; su premio comestible real y lo que le gusta, con su etiqueta", () => {
    const nombres = (id: string) => P(id).duelo.ataques.map((a) => a.nombre).join(" ");
    expect(nombres("oso-polar")).toMatch(/Zarpazo/);
    expect(nombres("oso-polar")).toMatch(/Embestida/);
    expect(nombres("morsa")).toMatch(/Colmillazo/);
    expect(nombres("morsa")).toMatch(/peso/);
    expect(nombres("lobo-solitario")).toMatch(/Mordisco/);
    expect(nombres("lobo-solitario")).not.toMatch(/tropel/);
    expect(nombres("orcas")).toMatch(/cola/);
    expect(nombres("orcas")).toMatch(/Embestida/);
    expect(nombres("orcas")).toMatch(/ola/);
    expect(nombres("ballena")).toMatch(/Aletazo pectoral/);
    expect(nombres("ballena")).toMatch(/cola/);
    expect(nombres("ballena")).toMatch(/salto/);
    expect(nombres("lobos")).toMatch(/Mordisco/);
    expect(nombres("lobos")).toMatch(/tropel/);
    // Los que cazan coordinados atacan a la vez (la ola, el tropel); las ballenas, cada una por su cuenta.
    expect(P("orcas").duelo.ataques.some((a) => a.coordinado)).toBe(true);
    expect(P("lobos").duelo.ataques.some((a) => a.coordinado)).toBe(true);
    expect(P("ballena").duelo.ataques.some((a) => a.coordinado)).toBe(false);
    expect(P("oso-polar").premio.que).toMatch(/foca|pescado/);
    expect(P("morsa").premio.que).toMatch(/almejas/);
    expect(P("orcas").premio.que).toMatch(/peces/);
    expect(P("ballena").premio.que).toMatch(/kril/);
    expect(P("lobos").premio.que).toMatch(/carne/);
    for (const p of PODEROSOS) {
      expect(p.fuenteAtaques.length, p.id).toBeGreaterThan(20);
      expect(p.premio.fuente).toMatch(/\d{4}|https:/);
      expect(p.gusta.fuente).toMatch(/\d{4}/);
      expect(p.duelo.gusta).toBe(p.gusta.respuesta);
      expect(["real", "licencia"]).toContain(p.gusta.reality);
      // Algo que solo se esquiva o se recibe (todo su peso), y algo que se bloquea.
      expect(p.duelo.ataques.some((a) => a.bloqueable === false), p.id).toBe(true);
      expect(p.duelo.ataques.some((a) => a.bloqueable !== false), p.id).toBe(true);
    }
    // La fuerza enorme de la ballena: su golpe más fuerte es el mayor de todos.
    const max = (id: string) => Math.max(...P(id).duelo.ataques.map((a) => a.fuerza));
    expect(max("ballena")).toBeGreaterThan(Math.max(max("oso-polar"), max("morsa"), max("orcas"), max("lobos")));
  });

  it("los lobos en la tundra, el oso en el hielo, la morsa en la costa, la ballena y las orcas en el agua (ella nadando)", () => {
    expect(puedeJugar(P("lobo-solitario"), { ...libre, haciendo: { verb: "descansa junto a la madriguera" } })).toMatchObject({ kind: "listo" });
    expect(puedeJugar(P("oso-polar"), { ...libre, superados: new Set(["lobo-solitario"]) })).toMatchObject({ kind: "listo" });
    const tras = (n: number) => ({ ...libre, superados: new Set(PODEROSOS.slice(0, n).map((p) => p.id)) });
    expect(puedeJugar(P("oso-polar"), { ...tras(1), nadando: true })).toMatchObject({ kind: "medio" });
    expect(puedeJugar(P("morsa"), { ...tras(2), haciendo: { verb: "descansa apiñada" } })).toMatchObject({ kind: "listo" });
    expect(puedeJugar(P("morsa"), { ...tras(2), nadando: true, haciendo: { verb: "descansa apiñada" } })).toMatchObject({ kind: "listo" });
    expect(puedeJugar(P("ballena"), { ...tras(3), haciendo: { verb: "nada despacio y sale a respirar" } })).toMatchObject({ kind: "medio" });
    expect(puedeJugar(P("ballena"), { ...tras(3), nadando: true, haciendo: { verb: "nada despacio y sale a respirar" } })).toMatchObject({ kind: "listo" });
    expect(puedeJugar(P("lobos"), { ...tras(4), haciendo: { verb: "descansa junto a la madriguera" } })).toMatchObject({ kind: "listo" });
    expect(puedeJugar(P("lobos"), { ...tras(4), nadando: true, haciendo: { verb: "descansa junto a la madriguera" } })).toMatchObject({ kind: "medio" });
    expect(puedeJugar(P("orcas"), { ...tras(5), nadando: true, haciendo: { verb: "descansa en superficie" } })).toMatchObject({ kind: "listo" });
  });

  it("de menos a más poderoso: cada uno acepta cuando ya superaste al anterior", () => {
    expect(puedeJugar(P("oso-polar"), libre)).toMatchObject({ kind: "antes", falta: { id: "lobo-solitario" } });
    expect(puedeJugar(P("morsa"), { ...libre, superados: new Set(["lobo-solitario"]), haciendo: { verb: "descansa apiñada" } })).toMatchObject({ kind: "antes", falta: { id: "oso-polar" } });
    expect(puedeJugar(P("orcas"), { ...libre, nadando: true, superados: new Set(["lobo-solitario", "oso-polar", "morsa", "ballena"]) })).toMatchObject({ kind: "antes", falta: { id: "lobos" } });
    expect(puedeJugar(P("oso-polar"), { ...libre, superados: new Set(["oso-polar"]) })).toMatchObject({ kind: "superado" });
    expect(puertaTexto(P("morsa"), puedeJugar(P("morsa"), { ...libre, superados: new Set(["lobo-solitario"]), haciendo: { verb: "descansa" } }))).toMatch(/supera antes al oso polar/);
  });

  it("la dinámica desbloqueable: relajado o con vínculo suficiente acepta; si no, va a lo suyo; un salvaje cazando sigue su naturaleza", () => {
    const oso = P("oso-polar");
    const libre0 = libre;
    const libre1 = { ...libre0, superados: new Set(["lobo-solitario"]) };
    expect(puedeJugar(oso, { ...libre1, haciendo: { verb: "recorre su territorio" } })).toMatchObject({ kind: "a-lo-suyo" });
    expect(puedeJugar(oso, { ...libre1, vinculo: VINCULO_JUEGO, haciendo: { verb: "recorre su territorio" } })).toMatchObject({ kind: "listo", por: "vinculo" });
    expect(puedeJugar(oso, libre1)).toMatchObject({ kind: "listo", por: "relajado" });
    // Cazando o huyendo, ni con vínculo.
    expect(puedeJugar(oso, { ...libre1, vinculo: 1, haciendo: { doing: "cazar", verb: "caza una foca" } })).toMatchObject({ kind: "salvaje" });
    expect(puedeJugar(oso, { ...libre1, vinculo: 1, haciendo: { doing: "devorar", verb: "devora una foca" } })).toMatchObject({ kind: "salvaje" });
    // Descansar es relajarse, diga lo que diga su hábito.
    expect(puedeJugar(oso, { ...libre1, haciendo: { doing: "descansar", verb: "recorre su territorio" } })).toMatchObject({ kind: "listo" });
  });

  it("cuidarle (su premio fuera del duelo) sube el vínculo hasta que acepta jugar; el duelo lo deja como acabó", () => {
    let v = 0;
    v = cuidar(v);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(VINCULO_JUEGO);
    v = cuidar(v);
    expect(v).toBeGreaterThanOrEqual(VINCULO_JUEGO);
    expect(cuidar(cuidar(cuidar(v)))).toBeLessThanOrEqual(1);
    expect(trasDuelo("vinculada", 0)).toBe(1);
    expect(trasDuelo("cansada", 0.2)).toBeGreaterThan(0.2);
    expect(trasDuelo("frustrada", 0.5)).toBeLessThan(0.5);
    expect(trasDuelo("agotada", 0.5)).toBe(0.5);
  });

  it("«Poderosos superados n/6»; superar a la manada de orcas, la más poderosa (la última), abre el santuario 2", () => {
    expect(progresoPoderosos(new Set())).toMatchObject({ n: 0, de: 6, texto: "Poderosos superados 0/6", abierto: false, siguiente: { id: "lobo-solitario" } });
    expect(progresoPoderosos(new Set(["lobo-solitario", "oso-polar", "morsa", "ballena", "lobos"]))).toMatchObject({ n: 5, abierto: false, siguiente: { id: "orcas" } });
    const todo = progresoPoderosos(new Set(PODEROSOS.map((p) => p.id)));
    expect(todo).toMatchObject({ n: 6, texto: "Poderosos superados 6/6", abierto: true, abre: 2 });
    expect(todo.siguiente).toBeUndefined();
    // Ids que no son poderosos no cuentan.
    expect(progresoPoderosos(new Set(["mantis"])).n).toBe(0);
  });

  it("en grupo entran todos: cada uno con parte de la tensión, más despacio, por los dos lados", () => {
    expect(dueloDe(P("oso-polar")).miembros).toEqual([P("oso-polar").duelo]);
    const g = dueloDe(P("orcas"));
    expect(g.miembros.length).toBe(5);
    expect(g.miembros[0]!.tension).toBeLessThan(P("orcas").duelo.tension);
    expect(g.miembros[0]!.ritmo).toBeGreaterThan(P("orcas").duelo.ritmo);
    expect(g.miembros[1]!.ataques[0]!.lado).not.toBe(g.miembros[0]!.ataques[0]!.lado);
    expect(dueloDe(P("orcas"), 4).miembros.length).toBe(4);
  });

  it("cada duelo se puede ganar jugando bien (defensa a tiempo, recibir alguno, cariño entre ataques) y no solo tapeando", () => {
    for (const p of PODEROSOS) {
      const juega = (bien: boolean) => {
        const d = new DueloGrupo(dueloDe(p));
        const cariño: Accion[] = ["caricia", "juego", "alabar", "premio", "broma"];
        let k = 0;
        let n = 0;
        let i = 0;
        for (; i < 20000 && !d.resultado; i++) {
          d.tick(0.05);
          const at = d.ataque;
          if (at && at.queda < at.def.aviso * 0.5) {
            if (!bien) d.actuar("bloquear");
            else if ((n++ % 4 === 3 || d.estado.frustracion > 0.5) && d.estado.frustracion > 0.25 && !at.def.coordinado) d.actuar("recibir");
            else d.actuar(at.def.lado === "izquierda" ? "esquivar-derecha" : at.def.lado === "derecha" ? "esquivar-izquierda" : at.def.bloqueable === false ? "esquivar-izquierda" : "bloquear");
          } else if (bien && i % 20 === 0) d.actuar(cariño[k++ % cariño.length]!);
        }
        return { d, s: i * 0.05 };
      };
      const bien = juega(true);
      expect(`${bien.d.resultado} ${bien.s.toFixed(0)} ${JSON.stringify(bien.d.estado)}`, p.id).toMatch(/^vinculada/);
      // Entre unos veinte segundos (el lobo solitario) y unos tres minutos (las manadas) de juego.
      expect(bien.s, p.id).toBeGreaterThan(20);
      expect(bien.s, p.id).toBeLessThan(200);
      expect(juega(false).d.resultado, p.id).not.toBe("vinculada");
    }
  });
});

describe("la partida y el santuario 1 dicen lo mismo del más poderoso", () => {
  it("JEFE_TERRESTRE (saves) es JEFE_S1 (data)", async () => {
    const { JEFE_TERRESTRE } = await import("@modules/saves/domain/terrestre-state");
    expect(JEFE_TERRESTRE).toBe(JEFE_S1);
  });
});
