import { describe, expect, it } from "vitest";
import { cicloDragon, estadoDragon, formacionDragon, type DragonCfg } from "./dragon-drones";

const pads = Array.from({ length: 48 }, (_, i) => ({ x: 1300 + (i % 8) * 3, y: 440, z: (Math.floor(i / 8) - 3) * 3 }));
const cfg: DragonCfg = {
  partes: { cabeza: 6, cuerpo: 26, alas: 16 },
  separacion: 5,
  centro: { x: 0, z: 0 },
  radio: 1300,
  azInicio: 0,
  altura: 500,
  ola: { m: 10, largo: 600 },
  vaiven: { m: 4, largo: 120 },
  aleteo: { rad: 0.15, s: 8 },
  velocidad: 9,
  maxH: 10,
  maxV: 6,
  vueloMaxS: 21 * 60,
  showMaxS: 16 * 60,
  recargaS: 3600,
  pads,
};
const d3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

describe("D121 (T94): el dragón de drones del 3, 48 drones de espectáculo reales que dibujan un dragón y rodean el reino", () => {
  it("son 48: cabeza, cuerpo y alas", () => {
    const f = formacionDragon(cfg, 0);
    expect(f.length).toBe(48);
    const n = (p: string) => f.filter((q) => q.parte === p).length;
    expect(n("cabeza") + n("ojo")).toBe(6);
    expect(n("ojo")).toBe(2);
    expect(n("cuerpo")).toBe(26);
    expect(n("ala")).toBe(16);
  });

  it("su ciclo cabe en la batería real: la ronda dentro del tiempo de espectáculo y el vuelo entero con reserva; luego recarga en su hangar", () => {
    const c = cicloDragon(cfg);
    expect(c.rondaS).toBeCloseTo((2 * Math.PI * cfg.radio) / cfg.velocidad, 6);
    expect(c.rondaS).toBeLessThan(cfg.showMaxS);
    expect(c.despegueS + c.rondaS + c.aterrizajeS).toBeLessThan(cfg.vueloMaxS * 0.85);
    expect(c.totalS).toBeCloseTo(c.despegueS + c.rondaS + c.aterrizajeS + cfg.recargaS, 6);
    // t 0 is the start of the round (one sees it flying on coming in).
    expect(estadoDragon(cfg, 0).fase).toBe("ronda");
    expect(estadoDragon(cfg, c.rondaS + 1).fase).toBe("aterriza");
    expect(estadoDragon(cfg, c.rondaS + c.aterrizajeS + 10).fase).toBe("recarga");
    expect(estadoDragon(cfg, c.totalS - 1).fase).toBe("despega");
    expect(estadoDragon(cfg, c.totalS + 1).fase).toBe("ronda");
    // The battery: never under 15 %, full when it takes off again.
    let min = 1;
    for (let t = 0; t < c.totalS; t += 5) min = Math.min(min, estadoDragon(cfg, t).bateria);
    expect(min).toBeGreaterThan(0.15);
    expect(estadoDragon(cfg, c.totalS - c.despegueS - 1).bateria).toBeGreaterThan(0.99);
  });

  it("en la ronda rodea el reino a su radio y su altura, la cabeza delante, sin pasar los límites reales de velocidad del dron (10 m/s en horizontal, 6 en vertical)", () => {
    const c = cicloDragon(cfg);
    const dt = 0.25;
    let prev = formacionDragon(cfg, 0);
    for (let t = dt; t < c.rondaS; t += dt) {
      const f = formacionDragon(cfg, t);
      for (let i = 0; i < 48; i++) {
        const a = prev[i]!;
        const b = f[i]!;
        expect(Math.hypot(b.x - a.x, b.z - a.z) / dt, `h ${i} t ${t}`).toBeLessThan(cfg.maxH + 1e-6);
        expect(Math.abs(b.y - a.y) / dt, `v ${i} t ${t}`).toBeLessThan(cfg.maxV + 1e-6);
        expect(Math.abs(Math.hypot(b.x, b.z) - cfg.radio), `r ${i}`).toBeLessThan(30);
        expect(Math.abs(b.y - cfg.altura), `y ${i}`).toBeLessThan(50);
      }
      prev = f;
    }
    // At a quarter of the round the head is a quarter of the way round, ahead of the body.
    const q = formacionDragon(cfg, c.rondaS / 4);
    const head = q.find((p) => p.parte === "cabeza")!;
    expect(Math.atan2(head.z, head.x)).toBeGreaterThan(Math.PI / 2 - 0.1);
    expect(Math.atan2(head.z, head.x)).toBeLessThan(Math.PI / 2 + 0.2);
  }, 30000); // CI es ~3× más lenta (5 s por defecto)

  it("nunca dos drones a menos de 2 m (la separación de seguridad de un espectáculo; nuestro)", () => {
    const c = cicloDragon(cfg);
    const ts = [0, 3, 100, c.rondaS / 2, c.rondaS + c.aterrizajeS + 5];
    for (let k = 0; k <= 40; k++) ts.push(c.rondaS + (k / 40) * c.aterrizajeS, c.totalS - c.despegueS + (k / 40) * c.despegueS);
    for (const t of ts) {
      const f = formacionDragon(cfg, t);
      for (let i = 0; i < 48; i++) for (let j = i + 1; j < 48; j++) expect(d3(f[i]!, f[j]!), `t ${t}: ${i} ${j}`).toBeGreaterThan(2);
    }
  });

  it("descansa posado, cada dron en su plataforma de carga del hangar; despega y aterriza sin pasar sus límites", () => {
    const c = cicloDragon(cfg);
    const f = formacionDragon(cfg, c.rondaS + c.aterrizajeS + 100);
    for (const q of f) expect(Math.min(...pads.map((p) => d3(q, p)))).toBeLessThan(1e-6);
    expect(new Set(f.map((q) => `${q.x},${q.z}`)).size).toBe(48);
    expect(f.every((q) => !q.encendido)).toBe(true);
    const dt = 0.25;
    for (const [a, b] of [[c.rondaS, c.rondaS + c.aterrizajeS], [c.totalS - c.despegueS, c.totalS]] as const) {
      let prev = formacionDragon(cfg, a);
      for (let t = a + dt; t <= b; t += dt) {
        const g = formacionDragon(cfg, t);
        for (let i = 0; i < 48; i++) {
          expect(Math.hypot(g[i]!.x - prev[i]!.x, g[i]!.z - prev[i]!.z) / dt).toBeLessThan(cfg.maxH + 1e-6);
          expect(Math.abs(g[i]!.y - prev[i]!.y) / dt).toBeLessThan(cfg.maxV + 1e-6);
        }
        prev = g;
      }
    }
  });
});
