import { describe, expect, it } from "vitest";
import {
  ADULTA,
  CERCA_GLOBO,
  JORNADA_ANACONDA,
  LOMO,
  REPOSO,
  anchoA,
  aOrilla,
  asomaHasta,
  asomarse,
  entrada,
  escalaAnaconda,
  grosorEn,
  llevar,
  lomoPisos,
  puedeEntrar,
  tamanoAnaconda,
  tramoAnaconda,
  usoGlobo,
  type PulpoCerca,
} from "./anaconda";
import { FreeWalk } from "@modules/aerial-sanctuary/application/free-walk";
import type { Body, WalkWorld } from "@modules/aerial-sanctuary/domain/walk";

/** The grown octopus' head, m (domain/pulpo.ts: its mantle ~161 m long, its head half as wide). */
const CABEZA_PULPO = 0.5 * 160.6;
const ESC = escalaAnaconda(CABEZA_PULPO);
const AGUA = -0.25;

describe("la anaconda del santuario 1, que existe antes que el pulpo (T39, D26 y D27)", () => {
  it("es adulta desde el principio: una anaconda verde real de 4,6 m, a escala", () => {
    const t = tamanoAnaconda(ESC);
    expect(t.real).toBe(ADULTA.largo);
    expect(t.largo).toBeCloseTo(ADULTA.largo * ESC);
    expect(ADULTA.fuente).toMatch(/Wikipedia|Animal Diversity/);
  });

  it("su cabeza, tan grande como la del pulpo o algo más (D26; T40: contra la cabeza de él, no contra su manto)", () => {
    const t = tamanoAnaconda(ESC);
    expect(t.cabezaAncho).toBeGreaterThanOrEqual(CABEZA_PULPO - 1e-9);
    expect(t.cabezaAncho).toBeLessThan(CABEZA_PULPO * 1.1);
    // Real proportions: her head about half as wide as her thickest girth.
    expect(t.cabezaAncho / t.grosor).toBeCloseTo(0.5, 1);
    // ~3,6 km long and ~160 m thick (T39's was 4,5 km and 202 m).
    expect(t.largo).toBeLessThan(3700);
    expect(t.grosor).toBeLessThan(170);
  });

  it("cuánto de ella cabe por un agujero: pasada la cabeza, hasta donde engorda tanto como él", () => {
    const t = tamanoAnaconda(ESC);
    const hueco = 1.3 * t.cabezaAncho;
    const s = asomaHasta(hueco, ESC);
    expect(s).toBeGreaterThan(t.cabezaLargo);
    expect(s).toBeLessThan(t.largo * 0.2);
    expect(grosorEn(s / t.largo) * t.grosor).toBeLessThanOrEqual(hueco + 1e-6);
    expect(asomaHasta(t.grosor * 1.01, ESC)).toBe(t.largo);
  });
});

describe("el globo, de uno en uno (T40, D28: «la regla es que no están al mismo tiempo, uno debe salir para que entre el otro»)", () => {
  it("nadie entra si hay otro: la anaconda, el pulpo dormido y el huevo de pulpo (o su cría saliendo)", () => {
    const vacio = { anaconda: false, pulpo: false, huevo: false };
    for (const q of ["anaconda", "pulpo", "huevo"] as const) expect(puedeEntrar(q, vacio)).toBe(true);
    expect(puedeEntrar("anaconda", { ...vacio, huevo: true })).toBe(false);
    expect(puedeEntrar("anaconda", { ...vacio, pulpo: true })).toBe(false);
    expect(puedeEntrar("pulpo", { ...vacio, anaconda: true })).toBe(false);
    expect(puedeEntrar("pulpo", { ...vacio, huevo: true })).toBe(false);
    expect(puedeEntrar("huevo", { ...vacio, anaconda: true })).toBe(false);
    expect(puedeEntrar("huevo", { ...vacio, pulpo: true })).toBe(false);
    // Each one may stay while it is the only one.
    expect(puedeEntrar("anaconda", { ...vacio, anaconda: true })).toBe(true);
  });

  it("su día y el del pulpo y el huevo, a la vez: tres días seguidos, nunca dos dentro del globo", () => {
    // A small model of the scene (sanctuary-one.ts): the hour, the octopus (asleep in the globe from 20 to 6, it waits
    // under the nozzle if the globe is taken), the egg's clock (3 min of a 60-min day to hatch, then the globe empty an
    // hour; a new egg only goes in when the globe is free) and her (she goes in only if it is free and leaves at once).
    const dt = 1 / 60;
    let ella = false;
    let pulpo = false;
    let huevoK = 0.5;
    let huevos = 0;
    for (let h = 6; h < 6 + 72; h += dt) {
      const hora = h % 24;
      const aDormir = hora >= 20 || hora < 6;
      const huevo = huevoK < 1.1;
      // The octopus comes at 20 (she sees it and leaves); it goes in only when it is free.
      if (aDormir && !pulpo && puedeEntrar("pulpo", { anaconda: ella, pulpo, huevo })) pulpo = true;
      if (!aDormir) pulpo = false;
      const viene: PulpoCerca[] = aDormir ? [{ aDormir: true, dentro: pulpo, distancia: pulpo ? 0 : 100 }] : [];
      const quiere = usoGlobo(hora, viene, huevo) === "globo";
      if (!quiere) ella = false;
      else if (!ella && puedeEntrar("anaconda", { anaconda: ella, pulpo: pulpo || viene.length > 0, huevo })) ella = true;
      // The egg's clock: 3 min to hatch (k 0 → 1), 0,1 to leave, an hour empty; then a new one only into a free globe.
      const sig = huevoK + (dt * 60) / 3 / 60 / 1;
      if (sig > 1 + 0.1 + 20) {
        if (puedeEntrar("huevo", { anaconda: ella, pulpo, huevo: false })) {
          huevoK = 0;
          huevos++;
        }
      } else huevoK = sig;
      const dentro = [ella, pulpo, huevoK < 1.1].filter(Boolean).length;
      expect(dentro, `${hora.toFixed(2)} h: anaconda ${ella}, pulpo ${pulpo}, huevo ${huevoK.toFixed(2)}`).toBeLessThanOrEqual(1);
    }
    expect(huevos).toBeGreaterThan(0);
  });

  it("al ver al pulpo acercarse para dormir, saca la cabeza para que entre; si hay un huevo, no la mete (D27, D28)", () => {
    const viene: PulpoCerca = { aDormir: true, distancia: CERCA_GLOBO * 0.5 };
    const lejos: PulpoCerca = { aDormir: true, distancia: CERCA_GLOBO * 2 };
    const deGuardia: PulpoCerca = { aDormir: false, distancia: 10 };
    expect(usoGlobo(12, [viene])).toBe("nadar");
    expect(usoGlobo(12, [lejos])).toBe("globo");
    expect(usoGlobo(12, [deGuardia])).toBe("globo");
    expect(usoGlobo(12, [], true)).toBe("nadar");
    expect(tramoAnaconda(12, [], true).label).toMatch(/huevo/);
    expect(usoGlobo(6.1, [{ aDormir: false, dentro: true, distancia: 0 }])).toBe("nadar");
  });

  it("de noche duerme con la cabeza apoyada en la orilla de la isla (las anacondas reposan en aguas someras o en la orilla, con la cabeza fuera)", () => {
    expect(usoGlobo(23)).toBe("dormir");
    expect(usoGlobo(3)).toBe("dormir");
    expect(usoGlobo(12)).toBe("globo");
    expect(usoGlobo(19)).toBe("nadar");
    expect(REPOSO.fuente).toMatch(/Rivas|Murphy|Pope/);
    for (const t of JORNADA_ANACONDA) expect(t.label.length).toBeGreaterThan(10);
  });
});

describe("su cabeza en el globo, al frente y a nivel, como una serpiente que baila (T40, D28: «no debe mirar para arriba sino al frente»)", () => {
  const g = { x: 30, z: 20 };
  const ring = { x: 0, z: 0, r: 317 };
  const cabeza = 100;
  const centro = 344;
  const pts = asomarse(0.4, ring, g, AGUA + LOMO, centro, cabeza, 2);

  it("sale del anillo, sube por el eje de la boquilla y acaba a nivel, a la altura del centro, sin saltos", () => {
    expect(Math.hypot(pts[0]!.x - 317 * Math.cos(0.4), pts[0]!.z - 317 * Math.sin(0.4))).toBeLessThan(1e-6);
    for (let i = 1; i < pts.length; i++) expect(Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y, pts[i]!.z - pts[i - 1]!.z)).toBeLessThan(2.01);
    const fin = pts[pts.length - 1]!;
    expect(fin.y).toBeCloseTo(centro, 0);
    // The last head length: level (never looking up).
    const n = Math.ceil(cabeza / 2);
    for (let i = pts.length - n; i < pts.length; i++) expect(Math.abs(pts[i]!.y - pts[i - 1]!.y), String(i)).toBeLessThan(0.05);
    // Nowhere does she rise above the head's height.
    expect(Math.max(...pts.map((p) => p.y))).toBeLessThanOrEqual(centro + 1e-6);
  });

  it("el cuello alzado en S: sube por el eje, se arquea hacia atrás y se dobla hacia delante; la cabeza, cerca del eje", () => {
    const u = { x: (g.x - 317 * Math.cos(0.4)) / Math.hypot(g.x - 317 * Math.cos(0.4), g.z - 317 * Math.sin(0.4)), z: (g.z - 317 * Math.sin(0.4)) / Math.hypot(g.x - 317 * Math.cos(0.4), g.z - 317 * Math.sin(0.4)) };
    const adelante = (p: { x: number; z: number }) => (p.x - g.x) * u.x + (p.z - g.z) * u.z;
    const cuello = pts.filter((p) => p.y > 60 && p.y < centro - 1);
    expect(Math.min(...cuello.map(adelante))).toBeLessThan(-5);
    expect(adelante(pts[pts.length - 1]!)).toBeGreaterThan(cabeza);
    for (const p of pts.filter((q) => q.y > 60)) expect(Math.hypot(p.x - g.x, p.z - g.z)).toBeLessThan(cabeza * 2 + 1);
  });

  it("sale reculando por el mismo camino (entrada, el tramo del anillo a la boquilla, es el de siempre)", () => {
    const e = entrada(0.4, ring, g, AGUA + LOMO, 200, 2, 60);
    expect(e[0]).toEqual(pts[0]);
  });

  it("entra por un canal entre los casquetes: por el radio del anillo hasta dentro, y de ahí a la boquilla", () => {
    const c = asomarse(0.4, ring, g, AGUA + LOMO, centro, cabeza, 2, 60);
    // Along the channel (on the ring's radius at angle 0,4) until 60 m from the centre.
    const enCanal = c.filter((p) => p.y < 1 && Math.hypot(p.x, p.z) > 61);
    expect(enCanal.length).toBeGreaterThan(100);
    for (const p of enCanal) expect(Math.abs(Math.atan2(p.z, p.x) - 0.4)).toBeLessThan(1e-6);
    expect(c[c.length - 1]!.y).toBeCloseTo(centro, 0);
  });
});

describe("dormida, con la cabeza apoyada en la orilla (T40, D28: «¿sobre un iceberg? ¿o sobre la isla?»: la isla)", () => {
  const enTierra = (x: number, z: number) => Math.hypot(x + 200, z + 200) < 80;
  const a = Math.atan2(-200, -200);
  const ring = { x: 0, z: 0, r: 317 };
  const pts = aOrilla(a, ring, enTierra, AGUA + LOMO, 0, 40, 100, 2);

  it("del anillo va a la orilla de la isla y apoya la cabeza en tierra, a nivel, con la barbilla sobre el suelo", () => {
    const fin = pts[pts.length - 1]!;
    expect(enTierra(fin.x, fin.z)).toBe(true);
    // Its back's top over the land: the land's top plus the head's height.
    expect(fin.y).toBeCloseTo(40, 5);
    for (let i = pts.length - 40; i < pts.length; i++) expect(Math.abs(pts[i]!.y - pts[i - 1]!.y)).toBeLessThan(0.05);
    // Behind her head, in the water: her back at the surface.
    expect(pts[0]!.y).toBeCloseTo(AGUA + LOMO);
    for (let i = 1; i < pts.length; i++) expect(Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y, pts[i]!.z - pts[i - 1]!.z)).toBeLessThan(2.01);
  });
});

describe("el cuerpo sumergido, con unos centímetros del lomo fuera: se ve, se pasa por encima y se monta (T40, D30)", () => {
  const t = tamanoAnaconda(ESC);
  /** Her back along a straight stretch of water, every 2 m: the line of the top of her back at LOMO over the water. */
  const recta = (x0: number) => Array.from({ length: 400 }, (_, i) => ({ x: x0 + i * 2, y: AGUA + LOMO, z: 0, s: 600 + i * 2 }));

  it("solo el lomo sobre el agua: 20 cm, una franja de ~11 m de ancho; el resto del cuerpo, bajo el agua", () => {
    expect(LOMO).toBeLessThanOrEqual(0.3);
    const w = anchoA(t.grosor / 2, LOMO);
    expect(w).toBeGreaterThan(8);
    expect(w).toBeLessThan(t.grosor * 0.1);
    // Under the ice's draft (3 m), a little wider; far less than her whole girth.
    expect(anchoA(t.grosor / 2, 3 + LOMO)).toBeLessThan(45);
  });

  it("su lomo es suelo: unas baldosas a la altura de su lomo a lo largo de ella, del ancho de lo que asoma", () => {
    const ps = lomoPisos(recta(0), (s) => (grosorEn(s / t.largo) * t.grosor) / 2, AGUA, LOMO);
    expect(ps.length).toBeGreaterThan(100);
    for (const p of ps) {
      expect(p.y).toBeCloseTo(AGUA + LOMO);
      expect(p.area).toBe("anaconda");
      expect(p.x1 - p.x0).toBeGreaterThan(8);
    }
    // In the globe (her neck up the nozzle) or deeper than the surface: no floor.
    expect(lomoPisos([{ x: 0, y: 100, z: 0, s: 50 }, { x: 0, y: 102, z: 0, s: 52 }], () => 40, AGUA, LOMO)).toEqual([]);
  });

  it("Domenica pasa por encima andando: sale del agua a su lomo, lo cruza y vuelve al agua del otro lado", () => {
    const lomo = recta(-400);
    const world: WalkWorld = {
      floors: lomoPisos(lomo, (s) => (grosorEn(s / t.largo) * t.grosor) / 2, AGUA, LOMO),
      waters: [{ id: "mar", area: "mar", x0: -2000, x1: 2000, z0: -2000, z1: 2000, yBottom: -40, yTop: AGUA }],
      solids: [],
    };
    const walk = new FreeWalk(() => world, { walk: 1.4, swim: 1 });
    let b: Body = { x: 0, y: AGUA - 0.6, z: -20, motion: "agua", area: "mar" };
    let subio = false;
    for (let i = 0; i < 1200; i++) {
      b = walk.carry(1 / 30, b).body;
      b = walk.move(1 / 30, b, { forward: 1, right: 0, yaw: Math.PI, pitch: 0, run: false });
      if (b.motion === "gravedad" && b.area === "anaconda") subio = true;
    }
    expect(subio).toBe(true);
    expect(b.z).toBeGreaterThan(15);
  });

  it("la monta: de pie en su lomo, se mueve con ella (cada punto de su lomo, con el punto de su cuerpo que tiene debajo)", () => {
    const antes = recta(0);
    const despues = antes.map((p) => ({ ...p, x: p.x + 3, z: p.z + 0.5 }));
    const d = llevar({ x: 101, z: 2 }, antes, despues, 10);
    expect(d).toEqual({ x: 3, z: 0.5 });
    // Off her back, nothing carries her.
    expect(llevar({ x: 101, z: 40 }, antes, despues, 10)).toEqual({ x: 0, z: 0 });
  });
});
