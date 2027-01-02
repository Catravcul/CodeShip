#!/usr/bin/env node
/**
 * COLOCA LAS SALAS DE UN INTERIOR en un plano común, con un pasillo entre cada dos que comunican
 * (src/modules/lengai/data/interiores-planta.ts). Busca, por recocido simulado, dónde va cada sala y cómo gira para que
 * ninguna pise a otra, ningún pasillo cruce una sala ni otro pasillo, y todos sean cortos y de curva suave (radio > 5 m).
 *
 *   node tools/interiores/planta.mjs sab-002 [semilla] [segundos]
 *
 * Imprime el coste (y qué queda mal: con 0 a la vista, solo cuenta el largo de los pasillos), cada sala con su sitio y su
 * giro, y cada unión con el ángulo de puerta elegido en cada sala. Se prueban varias semillas y se copia la mejor a
 * interiores-planta.ts con la distancia a la que se está ante cada puerta; lo comprueba interior-edificio.test.ts.
 */
const RAD = Math.PI / 180;

/** Por edificio: el radio exterior de cada sala (m) y qué salas se unen, con los ángulos donde su muro admite una puerta. */
const EDIFICIOS = {
  "sab-002": {
    salas: { quimica: 10.8, fisica: 10.8, biologia: 10.8, biblioteca: 10.8, observatorio: 10.4 },
    uniones: [
      ["quimica", [2], "fisica", [-178, -122]],
      ["fisica", [100], "biblioteca", [-4, -106]],
      ["biologia", [3, -90], "biblioteca", [175, -106]],
      ["biologia", [88], "observatorio", [116, -90]],
      ["biblioteca", [124], "observatorio", [4, -90]],
    ],
  },
  "sab-006": (() => {
    const p = {
      comedor: [0, 120], distribucion: [180, 90, 270], preparacion: [60, 120, 180, 270], conservacion: [0, 180, 270],
      cocina: [60, 120, 180, 0, 270], procesamiento: [180, 90, 270], escuela: [60, 120, 0, 270], laboratorio: [60, 0, 270],
      camara: [60, 180, 270], almacen: [120, 270], invernadero: [60, 270],
    };
    const une = [
      ["comedor", "distribucion"], ["distribucion", "preparacion"], ["preparacion", "conservacion"], ["conservacion", "cocina"],
      ["cocina", "procesamiento"], ["procesamiento", "escuela"], ["escuela", "comedor"], ["escuela", "laboratorio"],
      ["laboratorio", "camara"], ["camara", "preparacion"], ["cocina", "almacen"], ["cocina", "invernadero"],
    ];
    const grandes = ["comedor", "camara", "invernadero"];
    return {
      salas: Object.fromEntries(Object.keys(p).map((s) => [s, grandes.includes(s) ? 17.2 : 15.5])),
      uniones: une.map(([a, b]) => [a, p[a], b, p[b]]),
    };
  })(),
  matriz: (() => {
    const este = [0, 10, 20, 60, 70, 180, 190, 200, 340];
    const oeste = [0, 10, 130, 150, 170, 180, 190, 350];
    const control = [150, 160, 220, 230, 330];
    const biblioteca = [100, 120, 150, 170, 250, 310, 320];
    return {
      salas: { "A-n4": 36.3, "A-oeste": 22, "A-este": 22, "A-biblioteca": 24, "A-control": 24, "B-n2": 16.5, "C-n2": 16.5, "B-n3": 27, "C-n3": 27 },
      uniones: [
        ["A-n4", [45], "A-este", este], ["A-n4", [140], "A-oeste", oeste], ["A-este", este, "A-control", control],
        ["A-oeste", oeste, "A-biblioteca", biblioteca], ["A-control", control, "A-biblioteca", biblioteca],
        ["A-este", este, "C-n3", [232, 278]], ["C-n3", [232, 278], "C-n2", [60]],
        ["A-oeste", oeste, "B-n3", [262, 308]], ["B-n3", [262, 308], "B-n2", [90]],
      ],
    };
  })(),
};

const [id, semilla = "1", segundos = "25"] = process.argv.slice(2);
const edificio = EDIFICIOS[id];
if (!edificio) {
  console.error(`Uso: node tools/interiores/planta.mjs <${Object.keys(EDIFICIOS).join("|")}> [semilla] [segundos]`);
  process.exit(1);
}
let azar = Number(semilla);
const rnd = () => (azar = (azar * 1664525 + 1013904223) >>> 0) / 4294967296;

const N = Object.keys(edificio.salas);
const R = N.map((n) => edificio.salas[n]);
const U = edificio.uniones.map(([a, A, b, B]) => ({ a: N.indexOf(a), A, b: N.indexOf(b), B }));

/** Un estado: [x, y, giro°] de cada sala (`p`) y, de cada unión, qué ángulo usa en cada punta (`k`). */
const alAzar = () => ({
  p: N.map(() => [(rnd() - 0.5) * 160, (rnd() - 0.5) * 160, rnd() * 360]),
  k: U.map((u) => [Math.floor(rnd() * u.A.length), Math.floor(rnd() * u.B.length)]),
});
const copia = (s) => ({ p: s.p.map((a) => a.slice()), k: s.k.map((a) => a.slice()) });

/** El pasillo `j`: una curva de Bézier que sale recta de cada puerta. */
function curva(s, j, n = 14) {
  const u = U[j];
  const boca = (i, g) => {
    const [x, y, t] = s.p[i];
    const a = (t + g) * RAD;
    return [x + Math.cos(a) * R[i], y + Math.sin(a) * R[i], Math.cos(a), Math.sin(a)];
  };
  const P = boca(u.a, u.A[s.k[j][0]]);
  const Q = boca(u.b, u.B[s.k[j][1]]);
  const d = Math.max(4, Math.hypot(P[0] - Q[0], P[1] - Q[1])) * 0.42;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const v = 1 - t;
    return [0, 1].map((e) => v ** 3 * P[e] + 3 * v * v * t * (P[e] + P[e + 2] * d) + 3 * v * t * t * (Q[e] + Q[e + 2] * d) + t ** 3 * Q[e]);
  });
}

/** Lo mal que está un estado; en `mal`, si se da, cada falta con su peso. */
function coste(s, mal) {
  let c = 0;
  const falta = (que, v) => {
    if (v <= 0) return;
    c += v;
    if (mal && v > 0.05) mal.push(`${que}: ${v.toFixed(2)}`);
  };
  for (let i = 0; i < N.length; i++)
    for (let j = i + 1; j < N.length; j++) {
      const d = Math.hypot(s.p[i][0] - s.p[j][0], s.p[i][1] - s.p[j][1]) - R[i] - R[j] - 3;
      if (d < 0) falta(`${N[i]} pisa ${N[j]}`, d * d);
    }
  const C = U.map((_, j) => curva(s, j));
  C.forEach((q, j) => {
    let largo = 0;
    for (let i = 1; i < q.length; i++) {
      const l = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      largo += l;
      if (i < 2) continue;
      const a1 = Math.atan2(q[i][1] - q[i - 1][1], q[i][0] - q[i - 1][0]);
      const a0 = Math.atan2(q[i - 1][1] - q[i - 2][1], q[i - 1][0] - q[i - 2][0]);
      let da = Math.abs(a1 - a0);
      if (da > Math.PI) da = 2 * Math.PI - da;
      falta(`curva cerrada en ${j}`, (5 - l / Math.max(da, 1e-3)) * 4);
    }
    if (largo < 7) falta(`pasillo corto ${j}`, (7 - largo) ** 2 * 2);
    falta(`pasillo largo ${j}`, largo - 30);
    c += Math.max(0, largo - 10) * 0.25;
    q.forEach((p, i) => {
      for (let r = 0; r < N.length; r++) {
        const suya = r === U[j].a || r === U[j].b;
        if (suya && (i === 0 || i === q.length - 1)) continue;
        const d = Math.hypot(p[0] - s.p[r][0], p[1] - s.p[r][1]) - R[r] - (suya ? 0.2 : 3);
        if (d < 0) falta(`el pasillo ${j} pisa ${N[r]}`, Math.min(d * d, 60));
      }
    });
    for (let k = j + 1; k < C.length; k++)
      for (const a of q) for (const b of C[k]) falta(`se cruzan ${j} y ${k}`, (5 - Math.hypot(a[0] - b[0], a[1] - b[1])) * 2);
  });
  // Una misma puerta no sirve a dos pasillos.
  const usadas = N.map(() => []);
  U.forEach((u, j) => {
    for (const [r, g] of [[u.a, u.A[s.k[j][0]]], [u.b, u.B[s.k[j][1]]]]) {
      for (const h of usadas[r]) {
        const d = Math.abs(h - g) % 360;
        if (Math.min(d, 360 - d) * RAD * R[r] < 6) falta(`puerta repetida en ${N[r]}`, 40);
      }
      usadas[r].push(g);
    }
  });
  return c;
}

const VUELTAS = 26000;
const fin = Date.now() + Number(segundos) * 1000;
let mejor;
let menor = Infinity;
while (Date.now() < fin) {
  let s = alAzar();
  let c = coste(s);
  for (let i = 0; i < VUELTAS; i++) {
    const w = 1 - i / VUELTAS;
    const temperatura = 60 * w * w + 0.02;
    const o = copia(s);
    const r = rnd();
    if (r < 0.12) {
      const j = Math.floor(rnd() * U.length);
      o.k[j] = [Math.floor(rnd() * U[j].A.length), Math.floor(rnd() * U[j].B.length)];
    } else {
      const sala = o.p[Math.floor(rnd() * N.length)];
      if (r < 0.5) sala[2] += (rnd() - 0.5) * (200 * w + 4);
      else for (const e of [0, 1]) sala[e] += (rnd() - 0.5) * (80 * w * w + 1);
    }
    const d = coste(o);
    if (d < c || rnd() < Math.exp((c - d) / temperatura)) [s, c] = [o, d];
  }
  if (c < menor) [mejor, menor] = [s, c];
}

const mal = [];
coste(mejor, mal);
const [x0, y0] = mejor.p[0];
console.log(`${id}: coste ${menor.toFixed(1)}${mal.length ? `\n  ${mal.join("\n  ")}` : ""}`);
N.forEach((n, i) => {
  const [x, y, giro] = mejor.p[i];
  console.log(`"${n}": { x: ${(x - x0).toFixed(2)}, y: ${(y - y0).toFixed(2)}, giro: ${(((giro % 360) + 360) % 360).toFixed(1)}, fuera: ${R[i]} },`);
});
U.forEach((u, j) => console.log(`["${N[u.a]}", ${u.A[mejor.k[j][0]]}, "${N[u.b]}", ${u.B[mejor.k[j][1]]}]`));
