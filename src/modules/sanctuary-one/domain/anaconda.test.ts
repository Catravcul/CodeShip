import { describe, expect, it } from "vitest";
import {
  ADULTA,
  BAILE_ANACONDA,
  alzaAnaconda,
  anilloBailando,
  ondulaAnaconda,
  CERCA_GLOBO,
  DIBUJO,
  JORNADA_ANACONDA,
  LOMO,
  RECIBE_ANTES_S,
  REPOSO,
  anchoA,
  aOrilla,
  asomaHasta,
  asomarse,
  BAILE_COBRA,
  bailaCobra,
  cabeHolgada,
  entrada,
  giroDentro,
  holguraRadio,
  HOLGURA_COLA,
  radioLibre,
  escalaAnaconda,
  grosorEn,
  llevar,
  lomoPisos,
  puedeEntrar,
  tamanoAnaconda,
  tramoAnaconda,
  usoGlobo,
  vaARecibir,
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

  it("K2 (Berón 2026-12-15 16:55): ya no mete la cabeza en el globo; de día hace su guardia, y cuando va a nacer el lechón va a recibirlo al pie de la boquilla", () => {
    const viene: PulpoCerca = { aDormir: true, distancia: CERCA_GLOBO * 0.5 };
    const lejos: PulpoCerca = { aDormir: true, distancia: CERCA_GLOBO * 2 };
    for (let h = 0; h < 24; h += 0.25) for (const p of [[], [viene], [lejos]]) for (const huevo of [false, true]) expect(usoGlobo(h, p, huevo)).not.toBe("globo");
    expect(usoGlobo(12)).toBe("nadar");
    expect(tramoAnaconda(12).label).toMatch(/guardia/);
    // Its birth near (or the piglet coming out): she goes to receive it, day or night.
    for (const h of [3, 12, 19]) expect(usoGlobo(h, [], true, true)).toBe("recibe");
    expect(tramoAnaconda(3, [], true, true).label).toMatch(/recib/);
    expect(vaARecibir(RECIBE_ANTES_S - 1, false)).toBe(true);
    expect(vaARecibir(RECIBE_ANTES_S + 1, false)).toBe(false);
    expect(vaARecibir(undefined, true)).toBe(true);
    expect(vaARecibir(undefined, false)).toBe(false);
    // Time enough to come round her ring and in by the channel.
    expect(RECIBE_ANTES_S).toBeGreaterThan((2 * Math.PI * 950) / 20);
  });

  it("de noche duerme con la cabeza apoyada en la orilla del glaciar (las anacondas reposan en aguas someras o en la orilla, con la cabeza fuera)", () => {
    expect(usoGlobo(23)).toBe("dormir");
    expect(usoGlobo(3)).toBe("dormir");
    expect(usoGlobo(12)).toBe("nadar");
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

  it("del anillo va a la orilla del glaciar y apoya la cabeza en el hielo, a nivel, con la barbilla sobre el suelo", () => {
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

describe("su recorrido alrededor de los edificios-árbol (T47, D37: «parece que se mordiera la cola… que nade alrededor de los edificios-árbol para que tenga más espacio»)", () => {
  const t = tamanoAnaconda(ESC);

  it("su dibujo es el real (Reptiles of Ecuador: 36–45 manchas dorsales y una fila de ocelos de centro claro en cada flanco)", () => {
    expect(DIBUJO.manchas).toBeGreaterThanOrEqual(36);
    expect(DIBUJO.manchas).toBeLessThanOrEqual(45);
    expect(DIBUJO.fuente).toMatch(/reptilesofecuador/);
  });

  it("su largo cabe holgado en la vuelta: entre su cola y su cabeza queda al menos un 30 % del círculo", () => {
    expect(HOLGURA_COLA).toBeGreaterThanOrEqual(0.3);
    // Her old ring (r 318 m, ~2 km) took 1,8 laps of her: she bit her tail.
    expect(t.largo / (2 * Math.PI * 318)).toBeGreaterThan(1.7);
    expect(cabeHolgada(t.largo, 318)).toBe(false);
    expect(cabeHolgada(t.largo, 880)).toBe(true);
    expect(cabeHolgada(1000, (1000 / (1 - HOLGURA_COLA) / (2 * Math.PI)) * 0.99)).toBe(false);
  });

  it("de su recorrido a la isla o al globo va por un radio libre: la holgura entre su camino y cada obstáculo (círculos)", () => {
    const ring = { x: 0, z: 0, r: 880 };
    const obs = [{ x: 400, z: 0, r: 50 }];
    // Straight through it at angle 0; 100 m to the side at angle asin(100/400).
    expect(holguraRadio(0, ring, 250, obs)).toBeLessThan(0);
    expect(holguraRadio(Math.asin(100 / 400), ring, 250, obs)).toBeCloseTo(50, 1);
    // Only the stretch from `desde` out to the ring counts: an obstacle inside it is no obstacle.
    expect(holguraRadio(0, ring, 500, [{ x: 400, z: 0, r: 50 }])).toBeGreaterThan(49);
    expect(holguraRadio(0, ring, 250, [])).toBe(Infinity);
  });

  it("elige el radio libre más cercano a su meta, con su margen; si no hay ninguno, ninguno", () => {
    const ring = { x: 0, z: 0, r: 880 };
    const obs = [{ x: 400, z: 0, r: 50 }];
    const a = radioLibre(0, ring, 250, obs, 30)!;
    expect(holguraRadio(a, ring, 250, obs)).toBeGreaterThanOrEqual(30);
    expect(Math.abs(a)).toBeLessThan(Math.asin(85 / 400));
    expect(Math.abs(a)).toBeGreaterThan(Math.asin(75 / 400));
    expect(radioLibre(1, ring, 250, obs, 30)).toBeCloseTo(1, 6);
    expect(radioLibre(0, ring, 250, [{ x: 0, z: 0, r: 2000 }], 30)).toBeUndefined();
  });
});

describe("deja su círculo sin esquinas (T47: de lado en su círculo a entrar por un radio había un giro en seco, y su cuerpo de 160 m se doblaba sobre sí)", () => {
  const ring = { x: 0, z: 0, r: 880 };
  const rho = 160;
  const d = giroDentro(ring.r, rho);
  const radioCurva = (pts: readonly { x: number; z: number }[], i: number): number => {
    const a = pts[i - 4]!;
    const b = pts[i]!;
    const c = pts[i + 4]!;
    const ab = Math.hypot(b.x - a.x, b.z - a.z);
    const bc = Math.hypot(c.x - b.x, c.z - b.z);
    const ca = Math.hypot(a.x - c.x, a.z - c.z);
    const cruz = Math.abs((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x));
    return cruz < 1e-9 ? Infinity : (ab * bc * ca) / (2 * cruz);
  };
  const comprueba = (pts: readonly { x: number; y: number; z: number }[], a: number) => {
    // It starts on her circle, where she is when she turns (δ before the radius she goes in by), heading along it.
    expect(Math.hypot(pts[0]!.x - ring.r * Math.cos(a - d), pts[0]!.z - ring.r * Math.sin(a - d))).toBeLessThan(1e-6);
    const t0 = { x: pts[1]!.x - pts[0]!.x, z: pts[1]!.z - pts[0]!.z };
    expect(Math.abs(t0.x * Math.cos(a - d) + t0.z * Math.sin(a - d)) / Math.hypot(t0.x, t0.z)).toBeLessThan(0.05);
    for (let i = 1; i < pts.length; i++) expect(Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y, pts[i]!.z - pts[i - 1]!.z)).toBeLessThan(2.01);
    // Never sharper than the turn's radius while at the surface.
    const llano = pts.filter((p) => p.y < AGUA + LOMO + 0.01);
    for (let i = 4; i < llano.length - 4; i++) expect(radioCurva(llano, i), String(i)).toBeGreaterThan(rho * 0.9);
  };

  it("al globo: un arco de su radio de giro desde su círculo hasta el radio del canal, y por él", () => {
    expect(d).toBeCloseTo(Math.asin(rho / (ring.r - rho)), 9);
    const pts = asomarse(0.4, ring, { x: 0, z: 0 }, AGUA + LOMO, 344, 100, 2, 60, 96, rho);
    comprueba(pts, 0.4);
    expect(pts[pts.length - 1]!.y).toBeCloseTo(344, 0);
  });

  it("también donde el radio del canal tuerce hacia la boquilla (el globo no está justo en el centro de su círculo)", () => {
    const pts = asomarse(0.4, ring, { x: 25, z: -20 }, AGUA + LOMO, 344, 100, 2, 200, 96, rho);
    comprueba(pts, 0.4);
  });

  it("a la orilla del glaciar, igual", () => {
    const enTierra = (x: number, z: number) => Math.hypot(x, z) < 290;
    const pts = aOrilla(0.4, ring, enTierra, AGUA + LOMO, 0, 40, 100, 2, rho);
    comprueba(pts, 0.4);
    const fin = pts[pts.length - 1]!;
    expect(Math.hypot(fin.x, fin.z)).toBeLessThan(290);
  });
});

describe("el cuello nunca se dobla más cerrado que su giro (T47, D37: «a veces su cuello era visible y a veces no»: el arco de la S medía ~31 m de radio y el cuello, ~50 m de grueso, se plegaba)", () => {
  it("en el globo de 560 m, de la superficie a la cabeza: ningún tramo con un radio de curva menor que el giro de abajo o el de la cabeza", () => {
    const curva = 96;
    const cabeza = 100;
    const pts = asomarse(0.4, { x: 0, z: 0, r: 880 }, { x: 0, z: 0 }, AGUA + LOMO, 369, cabeza, 2, curva / 0.8 + 1, curva, 160);
    const subida = pts.filter((p) => p.y > 1);
    let min = Infinity;
    for (let i = 5; i < subida.length - 5; i++) {
      const a = subida[i - 5]!;
      const b = subida[i]!;
      const c = subida[i + 5]!;
      const ab = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      const bc = Math.hypot(c.x - b.x, c.y - b.y, c.z - b.z);
      const ca = Math.hypot(a.x - c.x, a.y - c.y, a.z - c.z);
      const s = (ab + bc + ca) / 2;
      const area = Math.sqrt(Math.max(0, s * (s - ab) * (s - bc) * (s - ca)));
      if (area > 1e-6) min = Math.min(min, (ab * bc * ca) / (4 * area));
    }
    expect(min).toBeGreaterThan(Math.min(curva, cabeza * 0.9) * 0.85);
    // Still an S: it bows back over the nozzle before bending forward.
    const u = (p: { x: number; z: number }) => -(p.x * Math.cos(0.4) + p.z * Math.sin(0.4));
    expect(Math.min(...subida.filter((p) => p.y > 120 && p.y < 300).map(u))).toBeLessThan(-15);
  });
});


describe("baile de cobra en el globo (D83)", () => {
  it("quieta abajo y sin ganas; al subir la cabeza se mece de lado a lado, más hacia la cabeza, en un ocho", () => {
    const cab = 10;
    expect(bailaCobra(1.75, 0, 0, cab, 1).lado).toBe(0);
    expect(bailaCobra(1.75, 0, 1, cab, 0).lado).toBe(0);
    const q = BAILE_COBRA.periodo / 4;
    const derecha = bailaCobra(q, 0, 1, cab, 1);
    const izquierda = bailaCobra(3 * q, 0, 1, cab, 1);
    expect(derecha.lado).toBeCloseTo(BAILE_COBRA.lado * cab, 6);
    expect(izquierda.lado).toBeCloseTo(-BAILE_COBRA.lado * cab, 6);
    expect(Math.abs(bailaCobra(q, 0, 0.5, cab, 1).lado)).toBeLessThan(Math.abs(derecha.lado) / 2);
    // Twice the beat up and forward: a figure of eight.
    expect(bailaCobra(q / 2, 0, 1, cab, 1).arriba).toBeCloseTo(BAILE_COBRA.alza * cab, 6);
    expect(bailaCobra(q / 2, 0, 1, cab, 1).frente).toBeCloseTo(BAILE_COBRA.avance * cab, 6);
  });
  it("el vaivén baja por el cuello: detrás de la cabeza va con retraso", () => {
    const q = BAILE_COBRA.periodo / 4;
    expect(bailaCobra(q, 200, 1, 10, 1).lado).toBeCloseTo(0, 6);
    expect(BAILE_COBRA.fuente).toMatch(/Snake_charming/);
  });
});

/**
 * O10 (Berón 2026-12-16: «sus guardias deberían ser como bailes»; 19:18: «el baile es mientras se mueven por el mapa
 * rodeando al santuario, no es un baile estático»): SHE DANCES AS SHE SWIMS HER RING: her body in a wide S (her way
 * waves outward, never in: inside are the trees and the icebergs) and now and then she raises her head, level.
 */
describe("O10: la anaconda baila mientras recorre su anillo", () => {
  const ring = { x: 0, z: 0, r: 950 };
  const B = BAILE_ANACONDA;
  it("su camino ondula en S hacia fuera, tan ancho como pide, y se cierra en la vuelta", () => {
    const ds: number[] = [];
    for (let w = 0; w < 2 * Math.PI * ring.r; w += 5) ds.push(ondulaAnaconda(w, ring.r));
    expect(Math.min(...ds)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ds)).toBeCloseTo(B.lado, 0);
    expect(ondulaAnaconda(0, ring.r)).toBeCloseTo(ondulaAnaconda(2 * Math.PI * ring.r, ring.r), 6);
    // Its S: several waves a lap.
    let cambios = 0;
    for (let i = 1; i < ds.length; i++) if (ds[i - 1]! < B.lado / 2 !== ds[i]! < B.lado / 2) cambios++;
    expect(cambios).toBeGreaterThanOrEqual(2 * B.ondas - 1);
  });
  it("su cuerpo en el anillo, bailando: en S, sin estirarse de más, y la cabeza alzada a ratos, a nivel", () => {
    const largo = 3600;
    const cab = 100;
    let alzada = 0;
    let quieta = 0;
    for (let k = 0; k < 200; k++) {
      const a = (k / 200) * 2 * Math.PI;
      const P = anilloBailando(a, ring, 0, largo, 4, cab);
      // Tail first, her snout last (as anilloDesde).
      const h = P[P.length - 1]!;
      expect(Math.cos(Math.atan2(h.z, h.x) - a)).toBeGreaterThan(Math.cos(4 / ring.r));
      let l = 0;
      for (let i = 1; i < P.length; i++) l += Math.hypot(P[i]!.x - P[i - 1]!.x, P[i]!.z - P[i - 1]!.z);
      expect(l / largo).toBeLessThan(1.06);
      expect(l / largo).toBeGreaterThan(0.94);
      for (const p of P) expect(Math.hypot(p.x, p.z)).toBeGreaterThanOrEqual(ring.r - 1e-6);
      const y = alzaAnaconda(a * ring.r, 0, ring.r, cab);
      expect(h.y).toBeCloseTo(y, 6);
      // Her head level: its snout and nape as high.
      expect(alzaAnaconda(a * ring.r, cab, ring.r, cab)).toBeCloseTo(y, 6);
      // Her body behind her neck, down in the water.
      expect(alzaAnaconda(a * ring.r, B.cuello * cab + 1, ring.r, cab)).toBe(0);
      if (y > 0.9 * B.alza * cab) alzada++;
      if (y === 0) quieta++;
    }
    expect(alzada, "alza la cabeza").toBeGreaterThan(0);
    expect(quieta, "a ratos").toBeGreaterThan(alzada);
  });
});
