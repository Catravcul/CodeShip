import { describe, expect, it } from "vitest";
import { buildLayout } from "../data/layout";
import { FORMA_HUMANA } from "../data/maestros";
import { stageFor, STAGED_POSTS } from "../data/stages";
import { sitioDePuesto } from "./sitio-puesto";
import { TALLA_ABEJA_HUMANA, puestoDeAbeja } from "../domain/abeja-miembro";
import { AREAS_NAVE, AREAS_ROTACION } from "../data/areas-nave";
import { INTEGRANTES_NAVE, areaDe, encargadosDelDia, idAbeja } from "./rotacion";
import { libreEnPiso, sitioEnArea } from "./sitio-aula";
import { CARRERA } from "../domain/carrera";
import { ABEJA_VEL, JornadaAbeja, areaDeAbeja, aulaDeAbeja, lejosDe, sitioAbejaEnPuesto, type EstadoAbeja, type MundoAbeja } from "./abeja-jornada";
import type { SitioPuesto } from "./maestros";

const LARGO = 86;
const sitio = (x: number, z: number): SitioPuesto => ({
  spot: { x, y: 14, z: z + 20 },
  yaw: 0,
  entrada: { x, y: 15, z },
  fuera: false,
  via: [
    { x, y: 14, z: z + 16 },
    { x, y: 14, z: z + 18 },
  ],
  talla: TALLA_ABEJA_HUMANA.value,
});
/** Un mundo de prueba: el panal en el centro, su tronco a 300 m, dos puestos y el aula en los muros, una compuerta. */
const mundo = (extra: Partial<MundoAbeja> = {}): MundoAbeja => ({
  largo: LARGO,
  agua: 0,
  centro: { x: 0, z: 0 },
  panal: () => ({ x: 70, y: 90, z: -90, nx: 0, nz: -1, superficie: "panal" }),
  tronco: () => ({ x: 0, y: 60, z: 280, nx: 0, nz: -1, superficie: "tronco" }),
  techo: () => 900,
  bocas: [{ x: 0, y: 12, z: -600 }],
  posts: [1, 2, 6],
  puesto: (post) => (post === 6 ? { ...sitio(500, 500), fuera: true } : sitio(post === 1 ? -400 : 400, 600)),
  area: () => sitio(-600, 0),
  ...extra,
});
const A = { n: 1, nacido: 0 };
/** D45: la hora de la tarde (16 o 17) en que a la abeja 1 le toca el aula el día `dia`. */
const horaDeAula = (dia: number, n = 1): number => [16.5, 17.5].find((h) => areaDe(idAbeja(n), h, dia) === "aula")!;

/** Pasos de `dt` s desde la hora `h0` hasta `h1` (cada hora del santuario dura `segHora` s). */
function corre(J: JornadaAbeja, h0: number, h1: number, dia = 0, dt = 0.25, segHora = 60): EstadoAbeja[] {
  const out: EstadoAbeja[] = [];
  for (let t = 0, h = h0; h < h1; t += dt, h = h0 + t / segHora) out.push(J.paso(dt, A, h, dia));
  return out;
}

describe("la jornada de la abeja hechicera (D34, T44)", () => {
  it("al cargar una partida, ya está donde le toca: en la clase, en su forma humana, en su sitio del aula", () => {
    const J = new JornadaAbeja(mundo());
    const s = J.paso(0.1, A, horaDeAula(0), 0);
    expect(s.forma).toBe("humana");
    expect(s.talla).toBeCloseTo(TALLA_ABEJA_HUMANA.value, 9);
    expect(s.x).toBeCloseTo(-600, 6);
    expect(s.z).toBeCloseTo(20, 6);
    expect(s.label).toMatch(/aula/);
    expect(s.sala).toBe("aula");
  });

  it("de su tronco al puesto: vuela como abeja hasta delante del piso, lanza la forma humana (el hechizo de los maestros) y se hace pequeña, y anda hasta su sitio", () => {
    const J = new JornadaAbeja(mundo());
    J.paso(0.1, A, 8.9, 0);
    const post = puestoDeAbeja(0, 9.2, [1, 2])!;
    const S = sitio(post === 1 ? -400 : 400, 600);
    const xs = corre(J, 9, 10.5);
    // Primero abeja, luego el hechizo, luego humana: nunca vuelve atrás.
    const formas = xs.map((s) => s.forma);
    const i = formas.indexOf("humana");
    expect(i).toBeGreaterThan(0);
    expect(formas.slice(i).every((f) => f === "humana")).toBe(true);
    const conHechizo = xs.filter((s) => s.hechizo);
    expect(conHechizo.length).toBeGreaterThan(0);
    for (const s of conHechizo) expect(s.hechizo!.id).toBe(FORMA_HUMANA.id);
    // Mientras se transforma, encoge de su tamaño al pequeño.
    const tallas = conHechizo.map((s) => s.talla);
    expect(tallas[0]!).toBeGreaterThan(tallas.at(-1)!);
    // Como abeja, a su tamaño; como humana fuera del hechizo, pequeña.
    for (const s of xs) if (!s.hechizo) expect(s.talla).toBeCloseTo(s.forma === "abeja" ? LARGO : TALLA_ABEJA_HUMANA.value, 6);
    // Se hace humana delante del piso (en su entrada), no en medio de la nave.
    const lejos = lejosDe(S, LARGO, 0);
    const primera = xs[i]!;
    expect(Math.hypot(primera.x - S.entrada.x, primera.z - S.entrada.z)).toBeLessThanOrEqual(Math.hypot(lejos.x - S.entrada.x, lejos.z - S.entrada.z) + 1e-6);
    // Llega a su sitio del puesto y lo dice.
    const fin = xs.at(-1)!;
    expect(fin.x).toBeCloseTo(S.spot.x, 6);
    expect(fin.z).toBeCloseTo(S.spot.z, 6);
    expect(fin.post).toBe(post);
    expect(fin.label).toMatch(new RegExp(`puesto ${post}`));
    // Andando dentro del piso.
    expect(xs.some((s) => s.forma === "humana" && s.anda)).toBe(true);
  });

  it("al acabar el bloque sale por donde entró, deshace la forma humana delante del piso y vuelve volando como abeja a su tronco", () => {
    const J = new JornadaAbeja(mundo());
    J.paso(0.1, A, 10.9, 0);
    const xs = corre(J, 11, 11.9);
    const formas = xs.map((s) => s.forma);
    const i = formas.indexOf("abeja");
    expect(i).toBeGreaterThan(0);
    expect(formas.slice(i).every((f) => f === "abeja")).toBe(true);
    // Anda hacia la salida antes del hechizo.
    expect(xs.slice(0, i).some((s) => s.anda)).toBe(true);
    const fin = xs.at(-1)!;
    expect(fin.que).toBe("comer");
    expect(Math.hypot(fin.x - 0, fin.z - 280)).toBeLessThan(1);
    // Agarrada al tronco, cabeza arriba.
    expect(fin.pitch).toBeLessThan(-1.2);
  });

  it("nunca se posa en el suelo como abeja: duerme en su panal y come en su tronco, cabeza arriba", () => {
    const J = new JornadaAbeja(mundo());
    for (const [h, y] of [
      [3, 90],
      [6.5, 60],
      [18.5, 60],
    ] as const) {
      J.saltar();
      const s = J.paso(0.1, A, h, 0);
      expect(s.forma, String(h)).toBe("abeja");
      expect(s.y, String(h)).toBe(y);
      expect(s.pitch, String(h)).toBeCloseTo(-Math.PI / 2, 6);
    }
  });

  it("un puesto fuera de la nave (el glaciar) o sin sitio no la saca: lo cambia por su tronco y lo dice", () => {
    const J = new JornadaAbeja(mundo({ posts: [6], puesto: () => undefined }));
    const s = J.paso(0.1, A, 9.5, 0);
    expect(s.forma).toBe("abeja");
    expect(s.que).toBe("puesto");
    expect(s.label).toMatch(/raíz de su cedro/);
  });

  it("en el aula: un día enseña un hechizo del 3 (señalando), otro escucha como alumna", () => {
    const J = new JornadaAbeja(mundo());
    const a = J.paso(0.1, A, horaDeAula(0), 0);
    J.saltar();
    const b = J.paso(0.1, A, horaDeAula(1), 1);
    expect(a.label).toMatch(/enseña/);
    expect(a.tarea).toBe("senalar");
    expect(b.label).toMatch(/alumna/);
  });

  it("D45, D148: de 16 a 18, el aula una hora (fija: va a clase) y la otra el área que le da su jornada", () => {
    const J = new JornadaAbeja(mundo());
    const vistas = [16.5, 17.5].map((h) => {
      J.saltar();
      return J.paso(0.1, A, h, 0);
    });
    expect(vistas.some((v) => v.sala === "aula")).toBe(true);
    const otra = vistas.find((v) => v.sala === "area");
    if (otra) {
      expect(otra.forma).toBe("humana");
      expect(otra.label).toMatch(/le toca por su jornada/);
      expect(otra.label).toContain(AREAS_NAVE[areaDe(idAbeja(1), [16.5, 17.5][vistas.indexOf(otra)]!, 0)!].nombre);
    }
  });

  it("D47: pequeña, entra a la carrera (la velocidad más alta del juego), no andando", () => {
    expect(ABEJA_VEL.chica.anda).toBe(CARRERA.corre);
    expect(ABEJA_VEL.chica.vuela).toBe(CARRERA.vuela);
  });

  it("vuela a su velocidad y, si el reloj salta, aparece donde le toca", () => {
    const J = new JornadaAbeja(mundo());
    J.colocar(1, { x: 0, y: 60, z: 280, yaw: 0, pitch: -Math.PI / 2 });
    const s = J.paso(0.1, A, 3, 0);
    expect(s.forma).toBe("abeja");
    expect(Math.hypot(s.x, s.z - 280)).toBeLessThan(ABEJA_VEL.vuela * 0.1 + 1e-6);
    J.saltar();
    expect(J.paso(0.1, A, 3, 0).y).toBe(90);
  });
});

describe("sus sitios en la nave de verdad (buildLayout)", () => {
  const L = buildLayout(1);
  const T = TALLA_ABEJA_HUMANA.value;
  const enSuelo = (p: { x: number; y: number; z: number }) => L.world.floors.some((f) => Math.abs(f.y - p.y) < 0.3 && p.x > f.x0 && p.x < f.x1 && p.z > f.z0 && p.z < f.z1);
  const naveles = STAGED_POSTS.filter((p) => {
    const st = stageFor(L, p);
    return st && !sitioDePuesto(L, st).fuera;
  });

  it("en cada puesto de la nave tiene su sitio: en el suelo de la sala, libre, sin pisar a la entrenadora ni al encargado, y llega andando sin atravesar nada", () => {
    expect(naveles.length).toBeGreaterThanOrEqual(8);
    for (const post of naveles) {
      const st = stageFor(L, post)!;
      const s = sitioAbejaEnPuesto(L, st);
      expect(s.talla, String(post)).toBe(T);
      expect(enSuelo(s.spot), `${post}: en el suelo`).toBe(true);
      expect(libreEnPiso(L, s.spot, s.spot, T), `${post}: libre`).toBe(true);
      const t = st.trainer;
      expect(Math.hypot(s.spot.x - t.x, s.spot.z - t.z), `${post}: la entrenadora`).toBeGreaterThanOrEqual(0.7);
      for (const d of [0, 1, 2, 3]) for (const e of encargadosDelDia(d)) if (e.shift.manana === post || e.shift.mediodia === post) {
        const q = sitioDePuesto(L, st, e.id).spot;
        expect(Math.hypot(s.spot.x - q.x, s.spot.z - q.z), `${post}: ${e.id}`).toBeGreaterThanOrEqual(0.7);
      }
      const pts = [s.entrada, ...(s.via ?? []), s.spot];
      for (let i = 2; i < pts.length; i++) expect(libreEnPiso(L, pts[i - 1]!, pts[i]!, T), `${post}: tramo ${i}`).toBe(true);
    }
  });

  it("en cada área tiene su sitio, aparte de los que van allí a la vez (D148: el hueco de su jornada), a su talla", () => {
    for (const a of AREAS_ROTACION) {
      const s = areaDeAbeja(L, 1, a, [7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18].find((x) => areaDe(idAbeja(1), x, 0) === a) ?? 16, 0) ?? areaDeAbeja(L, 1, a, 16, 1)!;
      expect(s, a).toBeDefined();
      expect(s.talla).toBe(T);
      expect(enSuelo(s.spot), a).toBe(true);
      const h = [7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18].find((x) => areaDe(idAbeja(1), x, 0) === a);
      if (h === undefined) continue;
      for (const id of INTEGRANTES_NAVE) if (id !== idAbeja(1) && areaDe(id, h, 0) === a) {
        const q = sitioEnArea(L, id, a, h, 0)!;
        expect(Math.hypot(s.spot.x - q.spot.x, s.spot.z - q.spot.z), `${a} ${id}`).toBeGreaterThan(1);
      }
    }
    expect(aulaDeAbeja(L, 2, horaDeAula(0, 2), 0)).toBeDefined();
  });

  it("delante de cada piso se transforma en el aire, sin meterse en él (su cuerpo de abeja, fuera del piso)", () => {
    const sits = [...naveles.map((p) => sitioAbejaEnPuesto(L, stageFor(L, p)!)), aulaDeAbeja(L, 1, horaDeAula(0), 0)!];
    for (const s of sits) {
      const l = lejosDe(s, LARGO, 0);
      const e = s.entrada;
      const v = s.via![0]!;
      // Más lejos del borde del piso que su entrada, al menos media abeja.
      expect(Math.hypot(l.x - v.x, l.z - v.z)).toBeGreaterThanOrEqual(Math.hypot(e.x - v.x, e.z - v.z) + 0.5 * LARGO - 1e-6);
    }
  });
});
