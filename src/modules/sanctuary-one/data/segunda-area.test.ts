import { describe, expect, it } from "vitest";
import { estadoDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { aLaPar } from "@modules/fauna/domain/protector";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { faltasFases, faltasVientre } from "@modules/fauna/domain/vientre";
import { HAMBRE_PRESA, inicio, pasoTrato } from "@modules/fauna/domain/ataque-humano";
import { figuraDeEspecie, morfologia } from "@modules/fauna/data/morfologia";
import { AREA2_S1, TROMPA_BAILE, cicloGigante, cuerpoGigante, trompaAlzada, enCamino, enAgua, guardiaGigante, largoCamino, rondaGigante, tallaGigante } from "./segunda-area";

/** K7 (sustituye a K5): the 1's second area as data, today the Serengeti; any biome put in AREA2_S1 must pass these. */
const B = AREA2_S1;
describe(`K7: la segunda área del 1 (${B.nombre})`, () => {
  it("cada dato con su fuente y su etiqueta; cada sitio, agua y especie, con la suya", () => {
    for (const [k, f] of Object.entries(B.datos)) {
      expect(f.source.length, k).toBeGreaterThan(8);
      expect(["real", "en-desarrollo", "licencia", "ficcion"]).toContain(f.reality);
    }
    for (const s of B.sitios()) expect(s.source.length, s.id).toBeGreaterThan(8);
    for (const a of B.aguas) expect(a.source.length, a.id).toBeGreaterThan(8);
    for (const f of B.fauna) expect(f.source.length, f.id).toBeGreaterThan(8);
  });

  it("el terreno: finito; los sitios de tierra en tierra, los de agua y la fauna de agua en el agua, todos dentro del trozo", () => {
    for (let x = -B.half; x <= B.half; x += 750) for (let z = -B.half; z <= B.half; z += 750) expect(Number.isFinite(B.altura(x, z))).toBe(true);
    const sitios = new Map(B.sitios().map((s) => [s.id, s]));
    for (const s of B.sitios()) expect(Math.max(Math.abs(s.x), Math.abs(s.z)), s.id).toBeLessThan(B.half);
    expect(B.altura(sitios.get(B.llegada)!.x, sitios.get(B.llegada)!.z)).toBeGreaterThan(B.aguaY);
    expect(enAgua(B, B.emblema.nido.x, B.emblema.nido.z)).toBe(false);
    for (const f of B.fauna.filter((q) => q.agua)) expect(enAgua(B, sitios.get(f.sitio)!.x, sitios.get(f.sitio)!.z), f.id).toBe(true);
    for (const a of B.aguas) if (a.tipo === "charca") expect(enAgua(B, a.x, a.z), a.id).toBe(true);
    // The trees and the rocks on land.
    for (const t of B.arboles()) expect(enAgua(B, t.x, t.z)).toBe(false);
    expect(B.arboles().length).toBeGreaterThan(100);
  });

  it("el protector, a la talla de los protectores (D134); el emblema, a la de los emblemas (×776); los dos en la librería", () => {
    expect(aLaPar(tallaGigante(B).largo)).toBe(true);
    expect(figuraDeEspecie(B.protector.personaje.especie)!.largo.valor).toBe(B.protector.real.largoM.value);
    expect(figuraDeEspecie(B.emblema.personaje.especie)!.largo.valor).toBe(B.emblema.largoM.value);
    expect(B.emblema.vientre.en(B.emblema.vientre.fin - 0.01).largo).toBeCloseTo(B.emblema.largoM.value * ESCALA_EMBLEMA, 3);
  });

  it("su vientre cumple la regla (D145) y sus fases lo cubren entero", () => {
    const V = B.emblema.vientre;
    expect(faltasVientre(V)).toEqual([]);
    expect(faltasFases(B.emblema.fases, V.fin)).toEqual([]);
    for (const f of B.emblema.fases) expect(V.en((f.desde + f.hasta) / 2).lugar, f.id).toBe(f.lugar);
  });

  it("su ronda rodea lo que guarda (el vientre, lo más lejano), deja fuera lo de fuera y no choca con nada", () => {
    const R = rondaGigante(B);
    const g = guardiaGigante(B, B.protector.personaje.id);
    const dentro = B.sitios().filter((q) => q.guardado && !q.movil);
    for (const s of dentro) expect(Math.hypot(s.x, s.z) + s.r, s.id).toBeLessThan(R.radio);
    expect(R.ocupado.id).toBe(B.sitios().find((s) => s.x === B.emblema.nido.x && s.z === B.emblema.nido.z)!.id);
    const T = cicloGigante(R);
    for (let i = 0; i < 200; i++) for (const b of g.cuerpo((T * i) / 200)) expect(g.choca(b)).toBeUndefined();
    const c = cuerpoGigante(B, R, estadoDragon(R, 10), 10);
    expect(Math.min(...c.map((b) => b.y))).toBeLessThan(tallaGigante(B).largo * 0.1);
    expect(Math.max(...c.map((b) => b.y))).toBeGreaterThan(tallaGigante(B).centroY * 0.9);
    // Its round stays inside the piece.
    expect(R.radio + tallaGigante(B).largo / 2).toBeLessThan(B.half);
  });

  it("O10: baila mientras ronda: se abre hacia fuera y vuelve, trota y afloja, y a ratos alza la trompa; dentro de su pieza", () => {
    const R = rondaGigante(B);
    const T = tallaGigante(B);
    expect(R.baile, "su ronda, un baile").toBeDefined();
    const rs: number[] = [];
    const vs: number[] = [];
    const alza: number[] = [];
    let lejos = 0;
    let prev = estadoDragon(R, R.transicionS);
    for (let t = R.transicionS + 0.5; t < R.rondaS - R.transicionS; t += 0.5) {
      const e = estadoDragon(R, t);
      rs.push(Math.hypot(e.en.x, e.en.z));
      vs.push(Math.hypot(e.en.x - prev.en.x, e.en.z - prev.en.z) / 0.5);
      alza.push(trompaAlzada(R, e));
      for (const b of cuerpoGigante(B, R, e, t)) lejos = Math.max(lejos, Math.hypot(b.x, b.z) + b.r);
      prev = e;
    }
    expect(Math.max(...rs) - R.radio, "se abre hacia fuera").toBeGreaterThan(0.15 * T.largo);
    expect(Math.max(...vs), "trota").toBeGreaterThan(1.25 * R.velocidad);
    expect(Math.min(...vs), "afloja").toBeLessThan(0.8 * R.velocidad);
    expect(Math.max(...alza), "alza la trompa").toBeCloseTo(1, 2);
    expect(Math.min(...alza)).toBe(0);
    expect(alza.filter((a) => a > 0.5).length / alza.length, "a ratos").toBeLessThan(0.5);
    expect(TROMPA_BAILE.cadaS).toBeGreaterThan(TROMPA_BAILE.dura);
    expect(lejos, "dentro de su pieza").toBeLessThan(B.half);
    // The trunk's tip up with it (its guard's body: its body checks it clear).
    const t0 = Array.from({ length: 400 }, (_, i) => R.transicionS + i).find((t) => trompaAlzada(R, estadoDragon(R, t)) > 0.99)!;
    const arriba = cuerpoGigante(B, R, estadoDragon(R, t0), t0).at(-1)!;
    const t1 = Array.from({ length: 400 }, (_, i) => R.transicionS + i).find((t) => trompaAlzada(R, estadoDragon(R, t)) === 0)!;
    const abajo = cuerpoGigante(B, R, estadoDragon(R, t1), t1).at(-1)!;
    expect(arriba.y - abajo.y).toBeGreaterThan(0.2 * T.largo);
  });

  it("la fauna de base: en la librería, al doble de su tamaño real (reglas.md §6.3), en sitios del Mapa", () => {
    expect(B.fuera).toBeGreaterThanOrEqual(2);
    const ids = new Set(B.sitios().map((s) => s.id));
    for (const f of B.fauna) {
      expect(ids.has(f.sitio), f.id).toBe(true);
      expect(f.n).toBeGreaterThan(0);
      expect(morfologia(f.id)?.largo.valor, f.id).toBe(f.realM);
    }
  });

  it("la migración: un camino cerrado dentro de la ronda, por tierra salvo los cruces, con sus estaciones", () => {
    const M = B.migracion;
    if (!M) return;
    const R = rondaGigante(B);
    expect(largoCamino(M)).toBeGreaterThan(1000);
    const meses = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const e = enCamino(M, i / 200);
      meses.add(e.mes);
      expect(Math.hypot(e.p.x, e.p.z), `${i}`).toBeLessThan(R.radio - tallaGigante(B).ancho);
      expect(Math.hypot(e.rumbo.x, e.rumbo.z)).toBeCloseTo(1, 5);
    }
    expect(meses.size).toBe(M.camino.length);
    for (const f of B.fauna.filter((q) => q.migra)) expect(f.sitio, f.id).toBe("migracion");
    // Berón 2026-12-16 («no veo las marchas»): la marcha se ve como tal, apretada: un animal cada pocos metros.
    for (const f of B.fauna.filter((q) => q.migra)) expect((largoCamino(M) * M.largo) / f.n, f.id).toBeLessThan(20);
  });

  it("los tratos con ella (K4): los que atacan avisan antes, nadie manda a la cama de un golpe, todos con fuente", () => {
    for (const f of B.fauna) {
      const t = B.tratos[f.id];
      expect(t, f.id).toBeDefined();
      expect(B.nombres[f.id], f.id).toBeDefined();
      expect(t!.fuente.length, f.id).toBeGreaterThan(20);
      expect(t!.reality).toBe("real");
      expect(t!.dano.severidad, f.id).toBeLessThan(0.6);
      if (!t!.motivos.length) continue;
      expect(t!.ataqueM, f.id).toBeLessThan(t!.avisoM);
      expect(t!.avisoS, f.id).toBeGreaterThanOrEqual(3);
      const c = { dist: t!.avisoM * 0.9, medio: t!.medios[0]!, vinculo: 0, conCrias: true, hambre: HAMBRE_PRESA, acorralado: true };
      expect(pasoTrato(inicio(t!), t!, c, 0.25).eventos[0]?.tipo, f.id).toBe("aviso");
    }
    // The ones that hurt people in the Serengeti: the lion, the elephant, the buffalo, the hippo, the crocodile.
    for (const id of ["leon", "elefante-africano", "bufalo-cafre", "hipopotamo", "cocodrilo-nilo"]) expect(B.tratos[id]?.motivos.length, id).toBeGreaterThan(0);
    // Only the lion and the crocodile take people as prey.
    expect(Object.entries(B.tratos).filter(([, t]) => t.motivos.includes("presa")).map(([k]) => k).sort()).toEqual(["cocodrilo-nilo", "leon"]);
  });
});
