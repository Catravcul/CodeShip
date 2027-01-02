import { describe, expect, it } from "vitest";
import { FORMAS, FORMAS_ALADAS, GRUPOS_FORMA, SIN_FORMA, formasDelGrupo, nombreDeForma, nombreLargoDeForma } from "./formas";
import { DEL_CRETACICO, DEL_OASIS, GUARDADAS_POLO_IDS, MORFOLOGIAS, RETIRADAS_S3, SOLO_INSIGNIA, morfologia } from "@modules/fauna/data/morfologia";
import { corto } from "../../../ui/spell-pad-model";
import { pose } from "@modules/fauna/data/morfologia/gestos";

describe("T54: las formas del cambio de forma", () => {
  it("la humana primero y los 17 insectos de la nave, cada uno en la librería de morfología", () => {
    expect(FORMAS[0]).toMatchObject({ id: "humana", clase: "humana" });
    const insectos = FORMAS.filter((f) => f.clase === "insecto");
    expect(insectos.length).toBe(17);
    for (const f of insectos) expect(morfologia(f.id)?.plan, f.id).toBe("insecto");
    expect(new Set(FORMAS.map((f) => f.id)).size).toBe(FORMAS.length);
  });
});

describe("T78 (D99): el cambio de forma con todos los animales nuevos, sacados de la librería de morfología", () => {
  it("ninguna especie con morfología queda fuera: o es una forma, o está en SIN_FORMA con su porqué", () => {
    const ids = new Set(FORMAS.map((f) => f.id));
    for (const m of MORFOLOGIAS) {
      const fuera = SIN_FORMA(m);
      expect(ids.has(m.id) || !!fuera, `${m.id} (${m.nombre}) no es una forma y no dice por qué`).toBe(true);
      if (fuera) expect(ids.has(m.id), `${m.id} está fuera (${fuera}) y sin embargo es una forma`).toBe(false);
    }
  });

  it("solo quedan fuera las larvas, pupas y ninfas (no son adultos), las hembras de una especie que ya está y las del Karakórum retiradas de la isla (T81) , las del polo guardadas (K8) la mariposa de la seda, las que solo son insignia y las del oasis subterráneo y de Hell Creek (aún solo en las guerras)", () => {
    const fuera = MORFOLOGIAS.filter((m) => SIN_FORMA(m));
    for (const m of fuera) expect(m.plan === "insecto-fase" || m.id === "bombyx" || SOLO_INSIGNIA.has(m.id) || DEL_OASIS.has(m.id) || DEL_CRETACICO.has(m.id) || m.id.endsWith("-hembra") || RETIRADAS_S3.has(m.id) || GUARDADAS_POLO_IDS.has(m.id), m.id).toBe(true);
    for (const id of ["foca", "pinguino", "petrel-niveo", "delfin"]) expect(SIN_FORMA(morfologia(id)!), id).toMatch(/Ártico/);
    for (const id of ["foca-anillada", "beluga", "gaviota-marfil", "arao"]) expect(SIN_FORMA(morfologia(id)!), id).toBeUndefined();
    for (const id of ["ibice", "leopardo", "quebrantahuesos"]) expect(SIN_FORMA(morfologia(id)!), id).toMatch(/Karakórum/);
    for (const m of fuera.filter((x) => x.id.endsWith("-hembra"))) expect(morfologia(m.id.replace(/-hembra$/, "")), m.id).toBeDefined();
  });

  it("están los maestros del 1, del 2 y del 3, la fauna abisal del 2, los poderosos del 1 y el cerdo", () => {
    const ids = new Set(FORMAS.map((f) => f.id));
    for (const id of ["gallina", "vaca", "oveja", "beagle", "macaco", "cerdo", "orca", "morsa", "oso-polar", "lobo-artico", "ballena", "anaconda", "pulpo", "hydra", "tardigrado", "hallucigenia", "celacanto", "nautilo", "rape-abisal", "calamar-vampiro", "tiburon-duende", "abeja", "mantis", "tortuga", "iguana-marina", "piquero", "fragata", "gavilan"])
      expect(ids.has(id), id).toBe(true);
  });

  it("cada forma (salvo la humana) va en un grupo; los grupos, en el orden del selector, sin vacíos", () => {
    for (const f of FORMAS.slice(1)) expect(GRUPOS_FORMA.map((g) => g.id), f.id).toContain(f.grupo);
    for (const g of GRUPOS_FORMA) expect(formasDelGrupo(g.id).length, g.id).toBeGreaterThan(0);
    expect(formasDelGrupo("insectos").every((f) => f.clase === "insecto")).toBe(true);
    expect(formasDelGrupo("agua").map((f) => f.id)).toContain("pulpo");
    // T81: las Alturas son la fauna de Galápagos de la isla y, desde el 2027-01-01, los insectos prehistóricos de las nubes (las aves vuelan con sus alas: T79).
    expect(formasDelGrupo("alturas").map((f) => f.id).sort()).toEqual(["arthropleura", "cucuve", "dragon", "fragata", "gavilan", "hibbertopterus", "iguana-marina", "iguana-terrestre", "lagartija", "mazothairos", "meganeura", "myriacantherpestes", "pinzon", "piquero", "pulmonoscorpius", "tortuga"]);
  });

  it("el nombre bajo el icono (corto) se lee entero y no se repite dentro de su grupo", () => {
    for (const g of GRUPOS_FORMA) {
      const vistos = new Map<string, string>();
      for (const f of formasDelGrupo(g.id)) {
        const c = corto(f.nombre);
        expect(c.length, `${f.id}: «${c}»`).toBeLessThanOrEqual(11);
        expect(vistos.get(c), `${f.id} y ${vistos.get(c)} se ven igual: «${c}»`).toBeUndefined();
        vistos.set(c, f.id);
      }
    }
  });

  it("su nombre sale de la librería (sin el paréntesis) y se busca por id", () => {
    expect(nombreDeForma("pulpo")).toBe("Pulpo");
    expect(nombreLargoDeForma("somniosus")).toBe("Tiburón de Groenlandia");
    expect(nombreDeForma("somniosus")).not.toMatch(/\(/);
    expect(nombreDeForma("nadie")).toBe("nadie");
  });

  it("cada forma se anima con lo que hace ella (andar, volar, nadar, calma) sin romperse", () => {
    for (const f of FORMAS.slice(1)) {
      const m = morfologia(f.id)!;
      for (const g of ["andar", "volar", "nadar", "calma"] as const) {
        const p = pose(m, g, 0.7);
        expect(Number.isFinite(p.cuerpo.y), `${f.id} ${g}`).toBe(true);
      }
    }
  });

  it("T85 (D109): las formas aladas (las que vuelan con sus alas: para los viajes de las hechiceras) salen de los datos", () => {
    expect(FORMAS_ALADAS).toContain("abeja");
    expect(FORMAS_ALADAS).toContain("libelula");
    expect(FORMAS_ALADAS).not.toContain("hormiga");
    expect(FORMAS_ALADAS).not.toContain("lobo-artico");
    for (const id of FORMAS_ALADAS) expect(FORMAS.some((f) => f.id === id), id).toBe(true);
  });
});
