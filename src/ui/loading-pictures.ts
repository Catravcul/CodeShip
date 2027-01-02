import type { LevelId } from "@modules/levels/data/levels";
import type { DestinoCompuerta } from "@modules/aerial-sanctuary/data/compuertas";
import type { Guardian } from "./loading-guardians";

/**
 * The covers (loading screens), ONE PER AREA of each sanctuary (Berón 2026-11-24 and 11-25: «una pantalla de carga… como
 * regla todos los sanctuarys deben ser equivalentes», reglas.md §5.3; 2026-12-15 05:35, A7: «actualizar las imágenes
 * para que representen mejor a los sanctuarys, imagen por área de sanctuary»). Plain SVG in one style (a 360 × 300
 * scene, flat colours and gradients, a few slow animations in loading-screen.css): it is up before any of the game's
 * code arrives. Each area has the guardian of its part (D163, docs/design/emblemas-y-protectores.md), drawn in the
 * margin round the picture (ui/loading-guardians.ts).
 *
 * `PORTADAS` has a key for every level (a new level id does not compile without one) and every playable level has at
 * least one area, every area its drawing and its guardian (loading-pictures.test.ts).
 */
export interface Portada {
  /** The area's id: the S3 zone (`reino`, `isla`), the S2 gate's scene (`nave`, `planta`, `fondo`), … */
  readonly area: string;
  /** The area's name, under the sanctuary's on the cover. */
  readonly nombre: string;
  /** The guardian of the area's part, drawn round the picture (undefined: the 6 has none yet). */
  readonly guardian: Guardian | undefined;
  readonly svg: string;
}

/** The sanctuary's title on its covers. */
export const TITULO: Readonly<Record<LevelId, string>> = {
  terrestre: "Santuario 1 · Terrestre",
  marino: "Santuario 2 · Marino",
  aereo: "Santuario 3 · Aéreo",
  subterraneo: "Santuario 4 · Subterráneo",
  nucleo: "Santuario 5 · Núcleo",
  espacio: "Santuario 6 · Espacio",
  sol: "Santuario 8 · El Sol",
};

const r1 = (v: number) => Math.round(v * 10) / 10;
/** `n` scattered points (a fixed pattern: the drawing is the same every time). */
const puntos = (n: number, w: number, h: number, a = 137, b = 71, x0 = 0, y0 = 0) => Array.from({ length: n }, (_, i) => ({ x: x0 + ((i * a + 17) % w), y: y0 + ((i * b + 11) % h), i }));
const estrellas = (n: number, h: number, a = 137, b = 53) => `<g fill="#e8f1f7" opacity="0.8">${puntos(n, 360, h, a, b).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${p.i % 4 ? 0.6 : 1.2}"/>`).join("")}</g>`;

/** A cloud: a few puffs, `k` its size. */
function cloud(x: number, y: number, k: number): string {
  return [[0, 0, 14], [-14, 4, 10], [14, 4, 11], [4, -8, 10]].map(([dx, dy, r]) => `<circle cx="${r1(x + dx! * k)}" cy="${r1(y + dy! * k)}" r="${r1(r! * k)}"/>`).join("");
}

/**
 * A tree-building of the 1 (edificios-y-pisos.md, molinos-arbol.md «El edificio»): its trunk of water in acrylic with
 * its current, the wooden frame round it, the floors in a pinwheel (glass on top of each slab), the branches to the
 * fruit trees at the tips. `k` its width, `crown` whether it ends in its crown (in the 3 the columns go on up).
 */
function arbol(x: number, base: number, h: number, floors: readonly string[], k = 1, crown = true, freeSide = false): string {
  const tw = 12 * k;
  const step = h / (floors.length + 1);
  let s = `<rect x="${r1(x - tw / 2)}" y="${r1(base - h)}" width="${r1(tw)}" height="${r1(h)}" fill="#3f9fd0" opacity="0.75"/>`;
  s += `<rect class="ld-corriente" x="${r1(x - tw * 0.15)}" y="${r1(base - h)}" width="${r1(tw * 0.3)}" height="${r1(h)}" fill="#bfe9ff" opacity="0.5"/>`;
  s += `<path d="M${r1(x - tw / 2 - 1.5 * k)} ${r1(base)} V${r1(base - h)} M${r1(x + tw / 2 + 1.5 * k)} ${r1(base)} V${r1(base - h)}" stroke="#7a5230" stroke-width="${r1(2 * k)}"/>`;
  for (let y = base - 8 * k; y > base - h; y -= 10 * k) s += `<path d="M${r1(x - tw / 2 - 1.5 * k)} ${r1(y)} L${r1(x + tw / 2 + 1.5 * k)} ${r1(y - 8 * k)}" stroke="#7a5230" stroke-width="${r1(0.8 * k)}" opacity="0.8"/>`;
  floors.forEach((c, i) => {
    const y = base - step * (i + 1);
    const lado = freeSide ? 1 : i % 2 ? 1 : -1;
    const w = (24 + (i % 3) * 4) * k;
    const x0 = lado < 0 ? x - tw / 2 - w : x + tw / 2;
    s += `<rect x="${r1(x0)}" y="${r1(y - 9 * k)}" width="${r1(w)}" height="${r1(9 * k)}" fill="#cfe6f2" opacity="0.3"/><rect x="${r1(x0)}" y="${r1(y)}" width="${r1(w)}" height="${r1(3 * k)}" fill="${c}"/><path d="M${r1(lado < 0 ? x0 : x0 + w)} ${r1(y + 3 * k)} L${r1(lado < 0 ? x - tw / 2 : x + tw / 2)} ${r1(y + 10 * k)}" stroke="#7a5230" stroke-width="${r1(1 * k)}"/>`;
    for (let j = 1; j < 4; j++) s += `<circle cx="${r1(x0 + (w * j) / 4)}" cy="${r1(y - 4 * k)}" r="${r1(1 * k)}" fill="#ffe8a8" opacity="0.8"/>`;
  });
  // The branches to the fruit trees at the tips (orange and red fruit).
  for (const [dy, l] of [[0.3, -1], [0.62, 1], [0.85, -1]] as const) {
    const y = base - h * dy;
    const xt = x + l * 26 * k;
    s += `<path d="M${r1(x)} ${r1(y)} Q${r1(x + l * 14 * k)} ${r1(y - 4 * k)} ${r1(xt)} ${r1(y - 9 * k)}" stroke="#6a4424" stroke-width="${r1(1.6 * k)}" fill="none"/><circle cx="${r1(xt)}" cy="${r1(y - 12 * k)}" r="${r1(6 * k)}" fill="#4f8f4a"/><circle cx="${r1(xt - 2 * k)}" cy="${r1(y - 13 * k)}" r="${r1(1.1 * k)}" fill="#e8742a"/><circle cx="${r1(xt + 2.4 * k)}" cy="${r1(y - 10 * k)}" r="${r1(1.1 * k)}" fill="#d23a2a"/>`;
  }
  if (crown) s += `<ellipse cx="${x}" cy="${r1(base - h - 6 * k)}" rx="${r1(22 * k)}" ry="${r1(12 * k)}" fill="#3f7a4a"/><ellipse cx="${r1(x - 8 * k)}" cy="${r1(base - h - 12 * k)}" rx="${r1(11 * k)}" ry="${r1(8 * k)}" fill="#4f8f5a"/>`;
  return `<g>${s}</g>`;
}

/**
 * SANCTUARY 1, the ice sanctuary of Cold Sanctuary (santuario1.md): the polar night with its aurora, the two ice caps and
 * the sea between them, the tree-buildings (trunks of water, floors, fruit trees), the water globe on its nozzle with the
 * pig's foetus inside (the womb, D145), the giant pig on the land cap (the emblem), a flying carpet. One area: its two
 * parts are not defined yet (pendientes.md B6).
 */


/**
 * SANCTUARY 2 · THE SHIP (santuario2.md): a section of the seabed at the trench (7 434 m): the ship, a sphere dug under
 * the bottom and full of water; its upper gate to the bottom, the plant's gate on the east wall; the Sun and the planets
 * (still, at the middle) with their floors in bubbles of air; the transparent black hole with the horseshoe crab's egg
 * (the emblem's womb); the kraken, a giant octopus, holding on to the dome with its arms along the wall; Doménica swimming.
 */
/** The kraken inside the ship: its mantle on the dome (off the axis, over the floors) and its arms along the wall. */
const KX = 118;
const KY = 100;
function krakenBrazos(): string {
  const R = 106;
  const a0 = Math.atan2(KY - 182, KX - 180);
  return Array.from({ length: 8 }, (_, k) => {
    const lado = k % 2 ? 1 : -1;
    const largo = (0.45 + 0.09 * (k >> 1)) * lado;
    const rr = R - 2 - (k >> 1) * 3;
    const pts = Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      const a = a0 + largo * t + 0.04 * Math.sin(t * 9 + k);
      const r = rr - 6 * Math.sin(t * Math.PI * 2 + k);
      return `${i ? "L" : "M"}${r1(180 + r * Math.cos(a))} ${r1(182 + r * Math.sin(a))}`;
    }).join(" ");
    return `<path d="${pts}" stroke-width="${r1(5.5 - (k >> 1) * 0.9)}"/>`;
  }).join("");
}

const S2_NAVE = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 2, la nave: una esfera excavada bajo el fondo de la fosa y llena de agua, el Sol y los planetas con sus pisos, el agujero negro transparente con el huevo del cangrejo herradura, el kraken agarrado a la cúpula y las dos compuertas">
  <defs>
    <linearGradient id="ld2n-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02060e"/><stop offset="1" stop-color="#061a2a"/></linearGradient>
    <linearGradient id="ld2n-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4038"/><stop offset="1" stop-color="#231e1a"/></linearGradient>
    <radialGradient id="ld2n-water" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stop-color="#5fc3d6"/><stop offset="0.7" stop-color="#1f7f9c"/><stop offset="1" stop-color="#0c3a52"/></radialGradient>
    <radialGradient id="ld2n-air" cx="0.38" cy="0.32" r="0.7"><stop offset="0" stop-color="#ffffff" stop-opacity="0.08"/><stop offset="0.8" stop-color="#d8f2ff" stop-opacity="0.18"/><stop offset="1" stop-color="#f4fbff" stop-opacity="0.85"/></radialGradient>
    <radialGradient id="ld2n-sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff3b8"/><stop offset="0.6" stop-color="#ffc04a"/><stop offset="1" stop-color="#ff8a2e"/></radialGradient>
    <radialGradient id="ld2n-hole" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#05060a" stop-opacity="0.15"/><stop offset="0.75" stop-color="#05060a" stop-opacity="0.45"/><stop offset="1" stop-color="#05060a" stop-opacity="0.9"/></radialGradient>
  </defs>
  <!-- The trench's water over the bottom, its marine snow. -->
  <rect width="360" height="300" fill="url(#ld2n-deep)"/>
  <g class="ld-nieve" fill="#cfe0e8" opacity="0.5">${puntos(16, 360, 52, 83, 29).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="0.8"/>`).join("")}</g>
  <!-- The bottom and the rock the ship is dug in. -->
  <path d="M0 58 Q60 50 120 56 T240 54 T360 58 L360 300 L0 300 Z" fill="url(#ld2n-rock)"/>
  <path d="M0 58 Q60 50 120 56 T240 54 T360 58" stroke="#7a6a58" stroke-width="3" fill="none"/>
  <g stroke="#1a1612" stroke-width="1" opacity="0.6"><path d="M10 120 l30 8 M300 100 l40 -6 M20 250 l26 -10 M320 260 l30 8 M60 290 l40 -4"/></g>
  <!-- The upper gate: its shaft from the dome to the bottom, the steel hatch with its yellow ring. -->
  <rect x="172" y="44" width="16" height="28" fill="#0c3a52"/>
  <ellipse cx="180" cy="56" rx="14" ry="4" fill="#5a6168" stroke="#f2c230" stroke-width="2"/>
  <!-- The ship: the sphere of water. -->
  <circle cx="180" cy="182" r="112" fill="url(#ld2n-water)"/>
  <circle cx="180" cy="182" r="112" fill="none" stroke="#9fe3f0" stroke-opacity="0.45" stroke-width="2.5"/>
  <!-- The kraken holding on to the dome, off the axis: its mantle and arms along the wall. -->
  <g class="ld2-kraken">
    <g fill="none" stroke="#5e6f7c" stroke-linecap="round">${krakenBrazos()}</g>
    <ellipse cx="${KX}" cy="${KY}" rx="24" ry="16" transform="rotate(-35 ${KX} ${KY})" fill="#5e6f7c" stroke="#00000055" stroke-width="1.5"/><ellipse cx="${KX - 6}" cy="${KY - 6}" rx="9" ry="6" transform="rotate(-35 ${KX - 6} ${KY - 6})" fill="#8796a2" opacity="0.5"/>
    <circle cx="${KX + 12}" cy="${KY + 9}" r="3.2" fill="#e8901c"/><circle cx="${KX - 2}" cy="${KY + 15}" r="2.8" fill="#e8901c"/>
  </g>
  <!-- The orbits (still), the Sun at the middle, the planets with their floors in bubbles of air. -->
  <g fill="none" stroke="#bfefff" stroke-opacity="0.22"><ellipse cx="180" cy="196" rx="44" ry="14"/><ellipse cx="180" cy="196" rx="70" ry="22"/><ellipse cx="180" cy="196" rx="94" ry="30"/></g>
  <circle cx="180" cy="196" r="20" fill="url(#ld2n-sun)"/><circle class="ld2-glow" cx="180" cy="196" r="26" fill="#ffd27a" opacity="0.25"/>
  ${[[138, 205, 7, "#6f9fd8"], [246, 186, 9, "#d8a46a"], [112, 184, 6, "#c86a4a"], [268, 214, 11, "#e0c890"]].map(([x, y, r, c], i) => `<g class="ld3-bee" style="animation-delay:${i * 0.45}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><rect x="${(x as number) - 3}" y="${(y as number) - (r as number) - 4}" width="6" height="4" fill="#e6e0d0"/><circle cx="${x}" cy="${y}" r="${(r as number) + 6}" fill="url(#ld2n-air)"/></g>`).join("")}
  <!-- The transparent black hole: the horseshoe crab's womb (its green egg inside). -->
  <circle cx="226" cy="252" r="20" fill="url(#ld2n-hole)" stroke="#ffb070" stroke-opacity="0.6" stroke-width="1.2"/>
  <g class="ld-egg"><circle cx="226" cy="252" r="5" fill="#7fc04a"/><circle cx="223" cy="250" r="1.4" fill="#d8f0a0"/></g>
  <!-- The plant's gate on the east wall: steel, its yellow ring, its red wheel and the magenta trefoil. -->
  <circle cx="290" cy="182" r="9" fill="#5a6168" stroke="#f2c230" stroke-width="2.5"/><circle cx="290" cy="182" r="3.5" fill="none" stroke="#c0392b" stroke-width="1.5"/>
  <g transform="translate(304 168)" fill="#d23ab0"><circle r="1.4"/>${[0, 120, 240].map((a) => `<path d="M0 0 L${r1(6 * Math.cos(((a - 90) * Math.PI) / 180 - 0.5))} ${r1(6 * Math.sin(((a - 90) * Math.PI) / 180 - 0.5))} A6 6 0 0 1 ${r1(6 * Math.cos(((a - 90) * Math.PI) / 180 + 0.5))} ${r1(6 * Math.sin(((a - 90) * Math.PI) / 180 + 0.5))} Z"/>`).join("")}</g>
  <!-- Doménica swimming, bubbles rising. -->
  <g class="ld3-dragonfly"><ellipse cx="150" cy="252" rx="10" ry="3" fill="#f0c8a0" transform="rotate(-24 150 252)"/><circle cx="160" cy="246" r="2.8" fill="#5a3a2a"/><path d="M141 257 l-7 3 M142 254 l-8 -1" stroke="#2f4f8f" stroke-width="2"/></g>
  <g class="ld2-burbujas" fill="none" stroke="#e8fbff" stroke-opacity="0.8">${puntos(12, 180, 150, 53, 89, 90, 110).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${1 + (p.i % 3)}"/>`).join("")}</g>
</svg>`;

/**
 * SANCTUARY 2 · THE NUCLEAR PLANT (planta-nuclear.md): through ≥ 60 m of rock, its caverns of 46 × 30 m under the vaults of
 * sprayed concrete and bolts; the TRIGA's pool with the blue Cherenkov light round its core; the transfer beam; the
 * Foucault pendulum swinging; the lock's gate with its yellow ring; the workers in their helmets; the trefoil.
 */
const S2_PLANTA = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 2, la planta nuclear: la caverna bajo la roca con su bóveda de hormigón y bulones, la piscina del reactor con la luz azul de Cherenkov, el péndulo de Foucault, la viga sobre la piscina y los trabajadores">
  <defs>
    <linearGradient id="ld2p-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a342e"/><stop offset="1" stop-color="#1c1814"/></linearGradient>
    <linearGradient id="ld2p-hall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8f94"/><stop offset="1" stop-color="#5a5f64"/></linearGradient>
    <radialGradient id="ld2p-cherenkov" cx="0.5" cy="0.8" r="0.7"><stop offset="0" stop-color="#bfe8ff"/><stop offset="0.35" stop-color="#3f9cff"/><stop offset="1" stop-color="#0a2a6a"/></radialGradient>
  </defs>
  <rect width="360" height="300" fill="url(#ld2p-rock)"/>
  <g stroke="#120e0a" stroke-width="1.2" opacity="0.7" fill="none"><path d="M0 30 l50 10 l40 -6 M260 20 l50 14 l50 -4 M10 70 l30 -12 M320 64 l30 10"/></g>
  <!-- The cavern: walls and its vault of sprayed concrete with its bolts. -->
  <path d="M30 300 L30 110 Q30 40 180 34 Q330 40 330 110 L330 300 Z" fill="url(#ld2p-hall)"/>
  <path d="M30 110 Q30 40 180 34 Q330 40 330 110" stroke="#6a6f74" stroke-width="6" fill="none"/>
  <g fill="#3a3f44">${Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (0.08 + (0.84 * i) / 12); return `<circle cx="${r1(180 - 140 * Math.cos(a))}" cy="${r1(112 - 70 * Math.sin(a))}" r="1.6"/>`; }).join("")}</g>
  <!-- The caverns on the gallery's far side: arches into the rock. -->
  ${[70, 130, 230, 290].map((x) => `<path d="M${x - 18} 200 L${x - 18} 168 Q${x} 150 ${x + 18} 168 L${x + 18} 200 Z" fill="#40454a"/><rect x="${x - 10}" y="176" width="20" height="24" fill="#ffe08a" opacity="0.25"/>`).join("")}
  <!-- The transfer beam over the pool, its crane. -->
  <rect x="60" y="120" width="240" height="8" fill="#c8a232"/><path d="M60 128 l8 10 M300 128 l-8 10" stroke="#8a6a1a" stroke-width="3"/>
  <rect x="214" y="128" width="12" height="8" fill="#e0b838"/><path d="M220 136 V176" stroke="#2a2a2a" stroke-width="1.4"/><path d="M215 176 h10 l-5 6 z" fill="#2a2a2a"/>
  <!-- The Foucault pendulum, from the vault. -->
  <g class="ld2p-pendulo"><path d="M150 40 V196" stroke="#d8d0b8" stroke-width="1"/><circle cx="150" cy="200" r="7" fill="#c89a3a" stroke="#7a5a1a"/></g>
  <ellipse cx="150" cy="214" rx="22" ry="4" fill="none" stroke="#d8d0b8" stroke-opacity="0.5"/>
  <!-- The floor and the TRIGA's pool, its core glowing blue (Cherenkov). -->
  <rect x="30" y="206" width="300" height="94" fill="#4a4f54"/>
  <path d="M190 224 L320 224 L330 300 L180 300 Z" fill="#2a3a4a"/>
  <path class="ld2p-cherenkov" d="M196 228 L316 228 L324 296 L188 296 Z" fill="url(#ld2p-cherenkov)"/>
  <g fill="#1a2a3a">${[238, 250, 262, 274].map((x) => `<rect x="${x}" y="262" width="7" height="30"/>`).join("")}</g>
  <path d="M196 228 L316 228" stroke="#bfe8ff" stroke-width="1.5" opacity="0.7"/>
  <!-- The lock's gate, its yellow ring and red wheel. -->
  <circle cx="64" cy="246" r="20" fill="#5a6168" stroke="#f2c230" stroke-width="4"/><circle cx="64" cy="246" r="7" fill="none" stroke="#c0392b" stroke-width="2.5"/><path d="M57 246 h14 M64 239 v14" stroke="#c0392b" stroke-width="2"/>
  <!-- The trefoil on the wall. -->
  <g transform="translate(120 228)"><circle r="11" fill="#f2c230"/><g fill="#d23ab0"><circle r="2"/>${[0, 120, 240].map((a) => `<path d="M0 0 L${r1(9 * Math.cos(((a - 90) * Math.PI) / 180 - 0.5))} ${r1(9 * Math.sin(((a - 90) * Math.PI) / 180 - 0.5))} A9 9 0 0 1 ${r1(9 * Math.cos(((a - 90) * Math.PI) / 180 + 0.5))} ${r1(9 * Math.sin(((a - 90) * Math.PI) / 180 + 0.5))} Z"/>`).join("")}</g></g>
  <!-- Two workers in their helmets. -->
  ${[[148, 268, "#f2c230"], [170, 272, "#ffffff"]].map(([x, y, c]) => `<g><rect x="${(x as number) - 3}" y="${(y as number) - 12}" width="6" height="12" rx="2" fill="#e8742a"/><circle cx="${x}" cy="${(y as number) - 15}" r="3" fill="#f0c8a0"/><path d="M${(x as number) - 3.5} ${(y as number) - 16} a3.5 3 0 0 1 7 0 z" fill="${c}"/><rect x="${(x as number) - 3}" y="${y}" width="2" height="7" fill="#2a3a5a"/><rect x="${(x as number) + 1}" y="${y}" width="2" height="7" fill="#2a3a5a"/></g>`).join("")}
  <!-- Lamps along the vault. -->
  <g fill="#fff2c8">${[80, 130, 230, 280].map((x) => `<rect x="${x - 6}" y="${x < 180 ? 60 + (130 - x) * 0.2 : 60 + (x - 230) * 0.2}" width="12" height="3" rx="1"/>`).join("")}</g>
</svg>`;

/**
 * SANCTUARY 2 · THE BOTTOM OF THE TRENCH (santuario2.md «El fondo de la fosa»): 7 434 m, the Factorian Deep: the dark, the
 * marine snow, the trench's walls; the ship's upper gate on the bottom; the blobfish (the emblem of the bottom) and the
 * amphipods; the adult horseshoe crab lying there; Doménica swimming with the light of her eyes; and, far, the outline
 * of the Ichthyotitan in the plankton it lights.
 */
const S2_FONDO = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 2, el fondo de la fosa a 7 434 m: la oscuridad y la nieve marina, la compuerta de la nave en el fondo, el pez borrón y los anfípodos, el cangrejo herradura adulto, Doménica nadando con la luz de sus ojos y el contorno del Ichthyotitan en el plancton que enciende">
  <defs>
    <linearGradient id="ld2f-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#010309"/><stop offset="1" stop-color="#06182a"/></linearGradient>
    <linearGradient id="ld2f-luz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6d0" stop-opacity="0.55"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></linearGradient>
    <radialGradient id="ld2f-gate" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#9fe3f0" stop-opacity="0.9"/><stop offset="1" stop-color="#1f7f9c" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="360" height="300" fill="url(#ld2f-deep)"/>
  <!-- The Ichthyotitan far off, seen only by the plankton it lights. -->
  <g class="ld2f-plancton" fill="#5fe0ff">${Array.from({ length: 46 }, (_, i) => { const t = i / 45; const x = 40 + 280 * t; const y = 92 - 26 * Math.sin(Math.PI * t) + (i % 2 ? 1 : -1) * 13 * Math.sin(Math.PI * Math.min(1, t * 1.25)); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${i % 3 ? 0.9 : 1.5}" opacity="${0.4 + (i % 4) * 0.15}"/>`; }).join("")}<path d="M36 90 l-12 -14 M36 90 l-12 12" stroke="#5fe0ff" stroke-opacity="0.5" fill="none"/></g>
  <!-- The trench's walls and its bottom of ooze. -->
  <path d="M0 120 L40 150 L60 200 L80 250 L0 260 Z" fill="#141a20"/><path d="M360 110 L330 160 L300 220 L290 252 L360 262 Z" fill="#141a20"/>
  <path d="M0 252 Q90 238 180 246 T360 250 L360 300 L0 300 Z" fill="#2a2a26"/>
  <path d="M0 252 Q90 238 180 246 T360 250" stroke="#4a463c" stroke-width="2" fill="none"/>
  <!-- The ship's upper gate on the bottom, its light. -->
  <ellipse cx="96" cy="250" rx="30" ry="12" fill="url(#ld2f-gate)"/><ellipse cx="96" cy="250" rx="15" ry="4.5" fill="#5a6168" stroke="#f2c230" stroke-width="2"/>
  <!-- The adult horseshoe crab lying on the bottom. -->
  <g><path d="M226 262 Q236 232 270 230 Q304 232 312 262 Z" fill="#6a5434" stroke="#3a2c18" stroke-width="1.5"/><path d="M269 230 V262 M246 252 Q270 244 294 252" stroke="#3a2c18" stroke-width="1" fill="none"/><circle cx="252" cy="244" r="1.6" fill="#1a1208"/><circle cx="288" cy="244" r="1.6" fill="#1a1208"/><path d="M269 262 L274 286" stroke="#5a4628" stroke-width="2.4"/></g>
  <!-- The blobfish (the emblem of the bottom), pink and soft, and amphipods. -->
  <g><path d="M150 266 q-4 -16 12 -18 q16 2 14 16 q14 2 22 -4 l-2 10 q-10 -2 -20 0 q-14 6 -26 -4 Z" fill="#e8a8a8"/><circle cx="156" cy="256" r="1.6" fill="#2a1a1a"/><circle cx="166" cy="256" r="1.6" fill="#2a1a1a"/><path d="M154 264 q6 -4 12 0" stroke="#c07a7a" stroke-width="1.2" fill="none"/><path d="M158 258 q2 6 2 8" stroke="#d08888" stroke-width="2" fill="none"/></g>
  <g fill="#e8dcc8" opacity="0.8">${[[120, 272], [208, 276], [330, 276], [60, 278]].map(([x, y]) => `<path d="M${x} ${y} q5 -5 10 0 q-5 2 -10 0 Z"/><path d="M${x! + 10} ${y} l3 -2 M${x! + 10} ${y} l3 1" stroke="#e8dcc8" stroke-width="0.6"/>`).join("")}</g>
  <!-- Doménica swimming, the light of her eyes (two cones, D10). -->
  <g class="ld3-dragonfly">
    <path d="M200 166 L320 140 L330 196 Z" fill="url(#ld2f-luz)"/>
    <ellipse cx="186" cy="172" rx="12" ry="3.4" fill="#f0c8a0" transform="rotate(-12 186 172)"/><circle cx="198" cy="168" r="3" fill="#5a3a2a"/><path d="M175 175 l-8 3 M176 172 l-9 -1" stroke="#2f4f8f" stroke-width="2"/>
  </g>
  <!-- The marine snow falling. -->
  <g class="ld-nieve" fill="#cfe0e8" opacity="0.55">${puntos(30, 360, 240, 97, 61).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${p.i % 3 ? 0.7 : 1.1}"/>`).join("")}</g>
  <text x="10" y="290" font-family="ui-monospace, monospace" font-size="10" fill="#7fb0c8" opacity="0.8">7 434 m</text>
</svg>`;

/**
 * A wind-tree of the 3's kingdom (molinos-arbol.md): the 1's building with its rotor on the free face (three blades of
 * 310 m on its hub, turning slowly), its column going down without end into the sea of clouds.
 */
function molino(x: number, top: number, base: number, k: number, floors: readonly string[], delay: number): string {
  const hubY = top + (base - top) * 0.32;
  const hubX = x - 18 * k;
  const R = 34 * k;
  const aspas = [0, 120, 240].map((a) => `<path d="M0 0 L${r1(-2.4 * k)} ${r1(-R * 0.2)} L${r1(-1 * k)} ${r1(-R)} L${r1(1.4 * k)} ${r1(-R * 0.25)} Z" fill="#eef2f4" transform="rotate(${a})"/>`).join("");
  return `<g>${arbol(x, base, base - top, floors, k, false, true)}<path d="M${r1(x - 6 * k)} ${r1(hubY)} H${r1(hubX)}" stroke="#bcc4ca" stroke-width="${r1(3 * k)}"/><g transform="translate(${r1(hubX)} ${r1(hubY)})"><g class="ld3-rotor" style="animation-delay:-${delay}s">${aspas}</g><circle r="${r1(3.2 * k)}" fill="#d8dee2" stroke="#8a949c" stroke-width="${r1(0.8 * k)}"/></g></g>`;
}

/**
 * SANCTUARY 3 · THE KINGDOM OF THE CLOUDS (santuario3-estructura.md, molinos-arbol.md, pupa-abeja.md, recepcion-s6.md):
 * ~40 km up, the sky almost black over the thin blue of the horizon, the sea of clouds below; the ring of the 7
 * wind-trees with their rotors, their columns going down into the clouds; the launch tower with the Starship; the bee's
 * whitish sphere with the bee holding on to it; a flying carpet.
 */
const S3_REINO = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 3, el reino de las nubes a 40 km: el cielo casi negro sobre el mar de nubes, los siete molinos-árbol con sus rotores y pisos, la esfera blanquecina con la abeja agarrada, la torre del lanzacohetes con la Starship y una alfombra voladora">
  <defs>
    <linearGradient id="ld3r-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03050f"/><stop offset="0.45" stop-color="#14204a"/><stop offset="0.68" stop-color="#3f7fc8"/><stop offset="0.78" stop-color="#bfe0f8"/></linearGradient>
    <linearGradient id="ld3r-clouds" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4e8"/><stop offset="1" stop-color="#c8d4e2"/></linearGradient>
    <radialGradient id="ld3r-sphere" cx="0.4" cy="0.35" r="0.65"><stop offset="0" stop-color="#ffffff" stop-opacity="0.75"/><stop offset="1" stop-color="#e8eef4" stop-opacity="0.35"/></radialGradient>
    <radialGradient id="ld3r-sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fffbe8" stop-opacity="0.6"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient>
    <linearGradient id="ld3r-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e767e"/><stop offset="0.5" stop-color="#eef1f4"/><stop offset="1" stop-color="#8a939c"/></linearGradient>
  </defs>
  <rect width="360" height="300" fill="url(#ld3r-sky)"/>
  ${estrellas(30, 110, 131, 47)}
  <circle cx="300" cy="42" r="22" fill="url(#ld3r-sun)"/><circle cx="300" cy="42" r="8" fill="#fffbe8"/>
  <!-- The far wind-trees of the ring, small and pale. -->
  <g opacity="0.55">${molino(36, 128, 232, 0.42, ["#c9b38f", "#8fa7c9"], 1)}${molino(96, 120, 232, 0.5, ["#c98a5a", "#a7c98f"], 2.5)}${molino(330, 126, 232, 0.44, ["#9f8fc9", "#c9c98f"], 4)}</g>
  <!-- The sea of clouds, far horizon. -->
  <path d="M0 214 q20 -10 40 -2 q20 -12 44 -2 q22 -10 44 0 q22 -12 46 -2 q22 -10 46 0 q22 -12 46 -2 q22 -10 46 0 q24 -8 48 0 L360 300 L0 300 Z" fill="url(#ld3r-clouds)" opacity="0.85"/>
  <!-- The near wind-trees: their floors, rotors and branches; their columns down into the clouds. -->
  ${molino(70, 74, 300, 0.95, ["#c98a5a", "#8fb3c9", "#d9c38f", "#a7c98f", "#c98fa7"], 0)}
  ${molino(250, 92, 300, 0.8, ["#9f8fc9", "#c9a78f", "#8fc9b8", "#b3c98f"], 3)}
  <!-- The launch tower: its tower with the arms, the Super Heavy and the Starship. -->
  <g><rect x="312" y="96" width="8" height="204" fill="#3a3f46"/>${Array.from({ length: 12 }, (_, i) => `<path d="M312 ${100 + i * 16} l8 8 M320 ${100 + i * 16} l-8 8" stroke="#6a727a" stroke-width="0.8"/>`).join("")}<rect x="300" y="138" width="14" height="3" fill="#3a3f46"/><path d="M290 236 L290 140 Q290 110 296 98 Q302 110 302 140 L302 236 Z" fill="url(#ld3r-steel)"/><path d="M290 176 L302 176" stroke="#5a626a" stroke-width="1"/><path d="M290 236 l-4 8 h20 l-4 -8 Z" fill="#4a4f57"/></g>
  <!-- The bee's sphere in the middle of the ring: whitish, translucent, its wax cell inside, the bee holding on outside. -->
  <circle cx="160" cy="150" r="40" fill="url(#ld3r-sphere)" stroke="#ffffff" stroke-opacity="0.6"/>
  <path d="M152 168 L152 140 L160 134 L168 140 L168 168 Z" fill="#f2c868" opacity="0.55" stroke="#a07a28" stroke-width="1"/>
  <g class="ld3-bee"><g transform="translate(192 124) rotate(40)"><ellipse rx="5" ry="9" fill="#e8b030"/><path d="M-5 -2 h10 M-5 3 h10" stroke="#3a2a10" stroke-width="2"/><circle cy="-10" r="3.6" fill="#3a2a10"/><ellipse cx="-7" cy="-3" rx="6" ry="3" fill="#e8f4ff" opacity="0.75"/><ellipse cx="7" cy="-3" rx="6" ry="3" fill="#e8f4ff" opacity="0.75"/></g></g>
  <!-- Near clouds drifting, a flying carpet. -->
  <g class="ld3-cloud ld3-cloud-near" fill="#ffffff" opacity="0.92">${cloud(30, 268, 1.6)}${cloud(170, 282, 1.8)}${cloud(330, 274, 1.4)}</g>
  <g class="ld-carpet"><path d="M0 0 l26 0 l-3 4 l-26 0 z" fill="#c84f4f"/><path d="M-3 4 l26 0" stroke="#f2c96a" stroke-width="1" stroke-dasharray="2 2"/><circle cx="9" cy="-4" r="2.6" fill="#2f7f8f"/><rect x="7" y="-2" width="4" height="3" fill="#2f7f8f"/></g>
</svg>`;

/**
 * SANCTUARY 3 · THE ISLAND (santuario3-estructura.md, molinos-arbol.md, bioma-s3.md): the Galápagos island at sea level
 * under the cloud cover: the columns of the wind-trees rising from the sea into the clouds with their fruit branches,
 * the water falling from the kingdom into its tower; the volcanic island with its prickly pears and a marine iguana; the
 * rock dove (the emblem of the island) flying.
 */
const S3_ISLA = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 3, la isla de Galápagos bajo las nubes: las columnas de los molinos que suben del mar a las nubes, el agua que cae del reino a su torre, la isla volcánica con sus cactus y una iguana marina, y la paloma bravía volando">
  <defs>
    <linearGradient id="ld3i-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f8c98"/><stop offset="1" stop-color="#d8e2e8"/></linearGradient>
    <linearGradient id="ld3i-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8fa8"/><stop offset="1" stop-color="#0f4a68"/></linearGradient>
    <linearGradient id="ld3i-rock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4440"/><stop offset="1" stop-color="#221e1c"/></linearGradient>
  </defs>
  <rect width="360" height="300" fill="url(#ld3i-sky)"/>
  <!-- The columns rising from the sea into the cloud cover (far ones pale). -->
  ${[[30, 0.5, 0.45], [128, 0.45, 0.4], [332, 0.55, 0.5]].map(([x, k, o]) => `<g opacity="${o}">${arbol(x!, 196, 200, [], k!, false)}</g>`).join("")}
  ${arbol(84, 210, 214, [], 0.95, false)}
  ${arbol(282, 206, 210, [], 0.85, false)}
  <!-- The water falling from the kingdom into its tower. -->
  <path class="ld3i-caida" d="M210 0 L222 0 L224 170 L208 170 Z" fill="#cfeaf6" opacity="0.65"/>
  <rect x="204" y="166" width="24" height="34" fill="#6a7278"/><rect x="200" y="162" width="32" height="6" fill="#4a5258"/><path d="M206 190 h20" stroke="#a8b4bc"/>
  <!-- The cloud cover overhead (its underside). -->
  <path d="M0 0 H360 V40 q-20 12 -40 4 q-20 14 -44 4 q-22 12 -44 2 q-22 14 -46 2 q-22 12 -46 2 q-22 14 -46 2 q-24 12 -48 4 q-22 12 -46 0 Z" fill="#9aa6b0"/>
  <path class="ld3-cloud" d="M0 0 H360 V26 q-24 10 -48 2 q-24 12 -48 2 q-24 12 -48 2 q-24 12 -48 2 q-24 12 -48 2 q-24 12 -48 2 q-24 10 -48 2 q-12 6 -24 0 Z" fill="#b8c2ca"/>
  <!-- The sea, the volcanic island: its shield of basalt, the green highland. -->
  <path d="M0 214 L360 210 L360 300 L0 300 Z" fill="url(#ld3i-sea)"/>
  <path class="ld-wave" d="M0 226 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#bfe9f4" stroke-width="1.2" fill="none" opacity="0.6"/>
  <path d="M96 252 Q150 170 196 166 Q240 170 300 250 Q200 262 96 252 Z" fill="url(#ld3i-rock)"/>
  <path d="M158 190 Q196 160 236 192 Q196 182 158 190 Z" fill="#5f8a46"/>
  <path d="M188 168 l8 -4 l8 4" stroke="#2a2420" stroke-width="2" fill="none"/>
  <!-- Prickly pears (Opuntia) on the shore. -->
  ${[[132, 236, 1], [262, 232, 0.85], [150, 226, 0.7]].map(([x, y, k]) => `<g fill="#4f8a3a"><rect x="${r1(x! - 2 * k!)}" y="${r1(y! - 16 * k!)}" width="${r1(4 * k!)}" height="${r1(16 * k!)}" fill="#7a6a4a"/><ellipse cx="${x}" cy="${r1(y! - 20 * k!)}" rx="${r1(5 * k!)}" ry="${r1(7 * k!)}"/><ellipse cx="${r1(x! - 7 * k!)}" cy="${r1(y! - 26 * k!)}" rx="${r1(4 * k!)}" ry="${r1(6 * k!)}" transform="rotate(-25 ${r1(x! - 7 * k!)} ${r1(y! - 26 * k!)})"/><ellipse cx="${r1(x! + 7 * k!)}" cy="${r1(y! - 28 * k!)}" rx="${r1(4 * k!)}" ry="${r1(6 * k!)}" transform="rotate(25 ${r1(x! + 7 * k!)} ${r1(y! - 28 * k!)})"/><circle cx="${r1(x! + 8 * k!)}" cy="${r1(y! - 34 * k!)}" r="${r1(1.5 * k!)}" fill="#f2c230"/></g>`).join("")}
  <!-- A marine iguana on the rocks of the shore. -->
  <g fill="#2a2a2e"><path d="M222 246 q10 -6 22 -2 q8 2 14 -2 l-2 4 q-6 4 -14 2 q-10 -2 -20 4 Z"/><path d="M226 243 l2 -3 l2 3 l2 -3 l2 3 l2 -3 l2 3" stroke="#6a6a6e" stroke-width="0.8" fill="none"/><circle cx="225" cy="245" r="0.8" fill="#c8b48e"/></g>
  <!-- The rock dove flying: grey-blue, iridescent green neck, black bars. -->
  <g class="ld3-butterfly"><g transform="translate(150 96)"><ellipse rx="11" ry="5" fill="#8a96a8"/><circle cx="11" cy="-3" r="4.4" fill="#8a96a8"/><path d="M7 -2 q4 4 8 0" stroke="#3a9a6a" stroke-width="2.4" fill="none"/><path d="M15 -3 l4 1 l-4 1" fill="#c8a0a0"/><circle cx="12" cy="-4" r="0.9" fill="#d23a2a"/><path d="M-4 -2 L-14 -22 L4 -4 Z" fill="#9aa6b6"/><path d="M-9 -12 l6 3 M-11 -16 l6 3" stroke="#2a2a2e" stroke-width="1.6"/><path d="M-10 0 l-8 -3 l0 6 Z" fill="#5a6270"/></g></g>
  <!-- A frigate bird far off. -->
  <path d="M296 120 q8 -6 14 0 q6 -6 14 0" stroke="#2a2a2e" stroke-width="1.6" fill="none"/>
</svg>`;

/** SANCTUARY 6, space: the Starship, the ISS, an asteroid and the stars, over the Earth's limb. */
const S6 = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 6: la Starship, la Estación Espacial Internacional y un asteroide entre las estrellas, sobre el borde de la Tierra">
  <defs>
    <linearGradient id="ld6-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02040c"/><stop offset="1" stop-color="#0b1838"/></linearGradient>
    <radialGradient id="ld6-earth" cx="0.4" cy="0.2" r="0.8"><stop offset="0" stop-color="#4fa8e0"/><stop offset="0.6" stop-color="#1d5a9a"/><stop offset="1" stop-color="#0a2a50"/></radialGradient>
    <linearGradient id="ld6-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e6670"/><stop offset="0.45" stop-color="#e6ebf0"/><stop offset="1" stop-color="#8a939c"/></linearGradient>
    <radialGradient id="ld6-rock" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#8f8070"/><stop offset="1" stop-color="#3a322a"/></radialGradient>
  </defs>
  <rect width="360" height="300" fill="url(#ld6-sky)"/>
  <g fill="#e8f1f7">${Array.from({ length: 46 }, (_, i) => `<circle class="${i % 5 ? "" : "ld6-star"}" style="animation-delay:${(i % 7) * 0.3}s" cx="${(i * 131 + 17) % 360}" cy="${(i * 67 + 11) % 230}" r="${i % 6 ? 0.7 : 1.4}"/>`).join("")}</g>
  <!-- The Earth's limb and its thin atmosphere. -->
  <circle cx="180" cy="760" r="520" fill="url(#ld6-earth)"/>
  <circle cx="180" cy="760" r="524" fill="none" stroke="#8fd6ff" stroke-opacity="0.45" stroke-width="5"/>
  <path d="M40 268 q30 -8 60 -4 q-20 8 -60 4 Z M220 254 q40 -6 70 2 q-30 6 -70 -2 Z" fill="#e8f4ff" opacity="0.35"/>
  <!-- The ISS: the truss, its four pairs of solar wings, the modules and the radiators. -->
  <g class="ld6-iss"><g transform="translate(262 62) rotate(-8)">
    <rect x="-56" y="-2" width="112" height="4" fill="#c9ced4"/>
    ${[-50, -36, 36, 50].map((x) => `<rect x="${x - 5}" y="-34" width="10" height="30" fill="#b8862e" stroke="#6a4a1a" stroke-width="0.6"/><rect x="${x - 5}" y="4" width="10" height="30" fill="#b8862e" stroke="#6a4a1a" stroke-width="0.6"/>`).join("")}
    <rect x="-16" y="-5" width="32" height="10" rx="4" fill="#dfe3e8"/><rect x="-6" y="5" width="12" height="16" rx="4" fill="#cfd4da"/><rect x="-4" y="-20" width="8" height="15" rx="3" fill="#cfd4da"/>
    <rect x="-24" y="6" width="6" height="14" fill="#f4f6f8"/><rect x="18" y="6" width="6" height="14" fill="#f4f6f8"/>
  </g></g>
  <!-- The asteroid, slowly turning. -->
  <g class="ld6-rock"><path d="M268 186 q14 -20 36 -14 q22 2 26 22 q6 20 -12 32 q-18 12 -36 2 q-22 -8 -20 -24 q0 -10 6 -18 Z" fill="url(#ld6-rock)"/><circle cx="290" cy="192" r="5" fill="#2e2822" opacity="0.6"/><circle cx="310" cy="212" r="3.4" fill="#2e2822" opacity="0.6"/><circle cx="282" cy="214" r="2.6" fill="#2e2822" opacity="0.5"/></g>
  <!-- The Starship: steel, black tiles on its windward side, its flaps and its engines. -->
  <g class="ld6-ship"><g transform="translate(96 150) rotate(-24)">
    <path d="M-12 70 L-12 -40 Q-12 -76 0 -92 Q12 -76 12 -40 L12 70 Z" fill="url(#ld6-steel)"/>
    <path d="M-12 70 L-12 -40 Q-12 -76 0 -92 L-3 -88 Q-7 -70 -7 -40 L-7 70 Z" fill="#1c1f24"/>
    <path d="M-12 -46 L-22 -30 L-12 -28 Z M12 -46 L22 -30 L12 -28 Z" fill="#2a2e34"/>
    <path d="M-12 46 L-26 70 L-12 70 Z M12 46 L26 70 L12 70 Z" fill="#2a2e34"/>
    <path d="M-8 70 L-10 78 L-4 78 L-3 70 M3 70 L4 78 L10 78 L8 70" fill="#4a4f57"/>
    <path class="ld6-flame" d="M-8 78 Q-6 96 0 104 Q6 96 8 78 Z" fill="#7fdcff" opacity="0.55"/>
  </g></g>
</svg>`;

/** The 8 (D167): the photosphere's curved limb with its granules and a sunspot, plasma buildings and an ofan. */
const S8_OJO = (cx: number, cy: number, r: number, iris: string) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff8ee" opacity="0.85"/><circle cx="${cx}" cy="${cy}" r="${r1(r * 0.72)}" fill="${iris}" opacity="0.9"/><circle cx="${cx}" cy="${cy}" r="${r1(r * 0.4)}" fill="#000"/>`;
/** A ring of the ofan (a gyroscope's gimbal, not an atom's orbit): `rx`, `ry` its ellipse, eyes on both faces. */
const S8_ANILLO = (rx: number, ry: number, rot: number, cls: string) => `<g class="${cls}"><g transform="rotate(${rot} 252 116)"><ellipse cx="252" cy="116" rx="${rx}" ry="${ry}" fill="none" stroke="#e2b24e" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return S8_OJO(r1(252 + Math.cos(a) * rx), r1(116 + Math.sin(a) * ry), 3.4, i % 2 ? "#ffb03a" : "#46d0c0");
}).join("")}</g></g>`;
const S8 = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 8: la fotosfera del Sol con sus gránulos y una mancha, edificios de plasma en arcos y un ofan, un ojo central rodeado de anillos de ojos">
  <defs>
    <linearGradient id="ld8-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14030a"/><stop offset="0.7" stop-color="#4a0f0a"/><stop offset="1" stop-color="#b8401a"/></linearGradient>
    <radialGradient id="ld8-foto" cx="0.5" cy="0" r="0.6"><stop offset="0" stop-color="#fff2b0"/><stop offset="0.5" stop-color="#ffb43a"/><stop offset="1" stop-color="#c85a10"/></radialGradient>
    <pattern id="ld8-gran" width="37" height="17" patternUnits="userSpaceOnUse"><rect width="37" height="17" fill="#c8601a"/><path d="M1 4 q4 -4 9 -1 q2 4 -3 6 q-6 1 -6 -5 Z M12 2 q6 -2 8 2 q-1 5 -6 4 q-4 -2 -2 -6 Z M23 3 q5 -3 9 0 q1 4 -4 5 q-6 0 -5 -5 Z M4 11 q5 -2 8 1 q0 4 -5 4 q-5 -1 -3 -5 Z M15 10 q4 -3 9 0 q1 5 -4 5 q-6 0 -5 -5 Z M27 10 q5 -1 8 2 q-2 4 -6 3 q-4 -2 -2 -5 Z" fill="#ffcf62"/></pattern>
  </defs>
  <rect width="360" height="300" fill="url(#ld8-sky)"/>
  <g fill="#ffe8d0">${puntos(30, 360, 120, 131, 59).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${p.i % 5 ? 0.5 : 1}" opacity="0.5"/>`).join("")}</g>
  <!-- The photosphere's limb: granules, the red chromosphere over it. -->
  <circle cx="180" cy="1060" r="866" fill="none" stroke="#ff3a2a" stroke-opacity="0.5" stroke-width="10"/>
  <circle cx="180" cy="1060" r="860" fill="url(#ld8-foto)"/>
  <circle cx="180" cy="1060" r="860" fill="url(#ld8-gran)" opacity="0.55"/>
  <!-- The big sunspot: umbra and penumbra (where the mission goes down, T126). -->
  <ellipse cx="96" cy="250" rx="46" ry="11" fill="#7a3410" opacity="0.9"/><ellipse cx="96" cy="250" rx="20" ry="5" fill="#2a0c04"/>
  <!-- Plasma buildings: loops of magnetic field holding plasma, like prominences. -->
  <g class="ld8-prom" fill="none" stroke-linecap="round">
    <path d="M30 222 C 40 60, 150 60, 160 214" stroke="#ff4a6a" stroke-width="8" opacity="0.75"/>
    <path d="M44 220 C 54 84, 138 84, 148 213" stroke="#ff8a7a" stroke-width="3" opacity="0.8"/>
    <path d="M276 214 C 282 150, 344 150, 352 216" stroke="#ff5a5a" stroke-width="6" opacity="0.7"/>
    <path d="M300 210 C 296 140, 340 160, 330 214" stroke="#ff9a8a" stroke-width="3" opacity="0.7"/>
  </g>
  <!-- An ofan: the central eye (no eyelid) and its interlocked rings full of eyes (no wings). -->
  <circle cx="252" cy="116" r="40" fill="#ffd080" opacity="0.12"/>
  ${S8_ANILLO(54, 54, 0, "ld8-ring")}${S8_ANILLO(46, 13, 8, "ld8-ring ld8-ring2")}${S8_ANILLO(12, 38, -10, "ld8-ring ld8-ring3")}
  ${S8_OJO(252, 116, 15, "#b49cff")}
</svg>`;

/**
 * The 1's savanna, the new design (SAB-MAP-001, Berón 2026-12-25; modules/sabana): the mesas, the cordillera with its
 * waterfall, the central lake and the first tree-building. It took the place of the Serengeti's cover.
 */
const S1_SABANA = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 1, la Sabana: las mesetas escalonadas a la izquierda, la cordillera a la derecha con la cascada que salta de su valle colgado, el lago central con el río que le llega, la llanura dorada con acacias de copa plana y un baobab, y los tres árboles vivos del primer edificio-árbol">
  <defs>
    <linearGradient id="ld1m-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f79b8"/><stop offset="0.62" stop-color="#b9cfe0"/><stop offset="1" stop-color="#e9dcc0"/></linearGradient>
    <linearGradient id="ld1m-llano" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ae62"/><stop offset="1" stop-color="#8f7a3a"/></linearGradient>
    <linearGradient id="ld1m-lago" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc0d6"/><stop offset="1" stop-color="#3f6f8c"/></linearGradient>
  </defs>
  <rect width="360" height="300" fill="url(#ld1m-cielo)"/>
  <g fill="#ffffff" opacity="0.9"><ellipse cx="74" cy="46" rx="30" ry="7"/><ellipse cx="92" cy="40" rx="18" ry="7"/><ellipse cx="270" cy="30" rx="24" ry="6"/><ellipse cx="286" cy="26" rx="14" ry="5"/><ellipse cx="180" cy="66" rx="16" ry="4"/></g>
  <path d="M190 150 L226 112 L246 124 L270 92 L296 110 L318 84 L360 104 L360 160 L190 160 Z" fill="#8d9a94"/>
  <path d="M214 150 L240 128 L262 134 L286 112 L312 122 L360 116 L360 160 L214 160 Z" fill="#6f8a5c"/>
  <path d="M286 126 L312 126 L314 152 L284 152 Z" fill="#8a7460"/>
  <path d="M297 126 L301 126 L302 154 L296 154 Z" fill="#f4f8fa"/>
  <path d="M0 150 L0 112 L58 112 L62 122 L96 122 L100 134 L128 134 L134 150 Z" fill="#a98c68"/>
  <path d="M0 116 L58 116 M0 126 L96 126 M0 138 L128 138" stroke="#7d6549" stroke-width="2" fill="none"/>
  <rect y="148" width="360" height="152" fill="url(#ld1m-llano)"/>
  <path d="M96 176 C120 164 196 160 250 168 C292 174 300 190 262 198 C214 208 128 206 100 196 C84 190 82 182 96 176 Z" fill="#7b6a4a"/>
  <path d="M104 178 C126 168 194 165 244 171 C280 176 286 188 256 194 C212 202 134 201 108 193 C94 188 92 182 104 178 Z" fill="url(#ld1m-lago)"/>
  <path d="M299 154 C296 164 282 166 268 172" stroke="#9fc0d6" stroke-width="2.4" fill="none"/>
  <path d="M112 150 C104 160 116 166 106 178" stroke="#9fc0d6" stroke-width="2.4" fill="none"/>
  <g transform="translate(168 150)"><path d="M-9 0 L-8 -12 M0 0 L0 -18 M9 0 L8 -13" stroke="#5a4634" stroke-width="2.6" fill="none"/><ellipse cx="-9" cy="-15" rx="8" ry="5" fill="#4f6a2c"/><ellipse cx="0" cy="-22" rx="10" ry="6" fill="#58742f"/><ellipse cx="9" cy="-16" rx="8" ry="5" fill="#4a6429"/></g>
  <g transform="translate(52 236) scale(1.5)"><path d="M0 0 L-1 -14 M-1 -9 L-8 -16 M-1 -10 L7 -17" stroke="#4a3a28" stroke-width="1.6" fill="none"/><ellipse cx="-1" cy="-18" rx="15" ry="3.6" fill="#55662c"/><ellipse cx="-9" cy="-17" rx="7" ry="2.6" fill="#62732f"/><ellipse cx="8" cy="-18.5" rx="8" ry="2.8" fill="#4a5a27"/></g><g transform="translate(310 226) scale(1.25)"><path d="M0 0 L-1 -14 M-1 -9 L-8 -16 M-1 -10 L7 -17" stroke="#4a3a28" stroke-width="1.6" fill="none"/><ellipse cx="-1" cy="-18" rx="15" ry="3.6" fill="#55662c"/><ellipse cx="-9" cy="-17" rx="7" ry="2.6" fill="#62732f"/><ellipse cx="8" cy="-18.5" rx="8" ry="2.8" fill="#4a5a27"/></g><g transform="translate(228 218) scale(0.8)"><path d="M0 0 L-1 -14 M-1 -9 L-8 -16 M-1 -10 L7 -17" stroke="#4a3a28" stroke-width="1.6" fill="none"/><ellipse cx="-1" cy="-18" rx="15" ry="3.6" fill="#55662c"/><ellipse cx="-9" cy="-17" rx="7" ry="2.6" fill="#62732f"/><ellipse cx="8" cy="-18.5" rx="8" ry="2.8" fill="#4a5a27"/></g><g transform="translate(138 222) scale(0.7)"><path d="M0 0 L-1 -14 M-1 -9 L-8 -16 M-1 -10 L7 -17" stroke="#4a3a28" stroke-width="1.6" fill="none"/><ellipse cx="-1" cy="-18" rx="15" ry="3.6" fill="#55662c"/><ellipse cx="-9" cy="-17" rx="7" ry="2.6" fill="#62732f"/><ellipse cx="8" cy="-18.5" rx="8" ry="2.8" fill="#4a5a27"/></g><g transform="translate(332 196) scale(0.55)"><path d="M0 0 L-1 -14 M-1 -9 L-8 -16 M-1 -10 L7 -17" stroke="#4a3a28" stroke-width="1.6" fill="none"/><ellipse cx="-1" cy="-18" rx="15" ry="3.6" fill="#55662c"/><ellipse cx="-9" cy="-17" rx="7" ry="2.6" fill="#62732f"/><ellipse cx="8" cy="-18.5" rx="8" ry="2.8" fill="#4a5a27"/></g><g transform="translate(30 196) scale(0.5)"><path d="M0 0 L-1 -14 M-1 -9 L-8 -16 M-1 -10 L7 -17" stroke="#4a3a28" stroke-width="1.6" fill="none"/><ellipse cx="-1" cy="-18" rx="15" ry="3.6" fill="#55662c"/><ellipse cx="-9" cy="-17" rx="7" ry="2.6" fill="#62732f"/><ellipse cx="8" cy="-18.5" rx="8" ry="2.8" fill="#4a5a27"/></g>
  <g transform="translate(266 262)"><path d="M-8 0 L-6 -24 L6 -24 L8 0 Z" fill="#8c7d70"/><path d="M-5 -24 L-14 -36 M0 -24 L0 -40 M5 -24 L14 -35" stroke="#8c7d70" stroke-width="2.6" fill="none"/><ellipse cx="-14" cy="-38" rx="7" ry="3" fill="#66783a"/><ellipse cx="0" cy="-42" rx="8" ry="3.4" fill="#66783a"/><ellipse cx="14" cy="-37" rx="7" ry="3" fill="#66783a"/></g>
  <g stroke="#a58a44" stroke-width="1.2" opacity="0.7"><path d="M12 290 l3 -12 M20 292 l-2 -11 M88 288 l3 -12 M150 294 l-3 -12 M158 292 l3 -10 M214 288 l2 -11 M318 292 l-3 -12 M342 288 l3 -11"/></g>
</svg>`;

/** Berón 2026-12-17: the 1's selva, the Mamirauá várzea (modules/selva/data/mamiraua.ts). */
const S1_SELVA = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 1, la selva amazónica de Mamirauá: la neblina entre árboles altos con lianas, una sumaúma emergente, el río de aguas color café con leche en curva, el lago oscuro con victorias regias de borde rojizo y la anaconda nadando con el lomo fuera">
  <defs>
    <linearGradient id="ld1v-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8efe6"/><stop offset="1" stop-color="#b9cbb8"/></linearGradient>
    <linearGradient id="ld1v-rio" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a7650"/><stop offset="1" stop-color="#7a5a3a"/></linearGradient>
  </defs>
  <rect width="360" height="300" fill="url(#ld1v-sky)"/>
  <circle cx="290" cy="40" r="22" fill="#fff6d0" opacity="0.95"/>
  <g fill="#7f9a7c" opacity="0.55">${[20, 70, 120, 170, 230, 280, 330].map((x, i) => `<ellipse cx="${x}" cy="${110 - (i % 3) * 6}" rx="34" ry="22"/>`).join("")}</g>
  <!-- The emergent ceiba over the canopy. -->
  <rect x="200" y="58" width="6" height="90" fill="#7a6c58"/><ellipse cx="203" cy="56" rx="48" ry="12" fill="#3b6b2a"/>
  <g fill="#2e5c22">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<ellipse cx="${10 + i * 44}" cy="${132 + (i % 2) * 8}" rx="30" ry="20"/>`).join("")}</g>
  <!-- Trunks with the flood mark, and lianas. -->
  <g>${[30, 95, 150, 260, 320].map((x) => `<rect x="${x}" y="140" width="5" height="60" fill="#6e6252"/><rect x="${x}" y="176" width="5" height="24" fill="#4a3d2c"/><path d="M${x + 8} 128 q 6 30 -2 60" stroke="#4b4a2a" stroke-width="1.2" fill="none"/>`).join("")}</g>
  <!-- The white-water channel. -->
  <path d="M0 214 C 70 196, 140 236, 220 214 C 280 198, 320 222, 360 208 L360 232 C 320 246, 280 226, 220 238 C 140 258, 70 222, 0 238 Z" fill="url(#ld1v-rio)"/>
  <!-- The dark lake with the giant waterlilies and the anaconda. -->
  <path d="M0 250 C 90 240, 270 240, 360 252 L360 300 L0 300 Z" fill="#26291a"/>
  <g>${[[40, 268, 16], [90, 282, 12], [150, 266, 18], [300, 276, 15], [250, 290, 11]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r! * 0.32}" fill="#4e7a2a" stroke="#8a3b2a" stroke-width="1.6"/>`).join("")}</g>
  <path d="M170 288 q 14 -10 28 0 t 28 0 t 28 0" stroke="#3a4a1e" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g fill="#1a1a10">${[180, 196, 212, 228, 244].map((x, i) => `<circle cx="${x}" cy="${287 - (i % 2) * 4}" r="1.6"/>`).join("")}</g>
  <ellipse cx="258" cy="288" rx="6" ry="3.5" fill="#3a4a1e"/><circle cx="260" cy="286.5" r="1" fill="#e8d040"/>
</svg>`;

/** Earth medio (src/earth-medium.ts): an island on its trees with its petal towers, the way under it, the fern plain and the banded badlands. */
const S1_EARTH_MEDIUM = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 1, earth medio: el Cretácico de Hell Creek al amanecer, con las lomas de capas de colores, el río entre helechos en flor, las coníferas oscuras y una isla de tierra sostenida por árboles enormes con las torres de pétalos blancos de un edificio encima">
  <defs>
    <linearGradient id="em-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb0cf"/><stop offset="1" stop-color="#f3ead2"/></linearGradient>
    <linearGradient id="em-rio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0dc"/><stop offset="1" stop-color="#3f8f96"/></linearGradient>
  </defs>
  <rect width="360" height="300" fill="url(#em-cielo)"/>
  <circle cx="60" cy="46" r="18" fill="#fff4cf"/>
  <path d="M0 150 Q 60 128 120 142 T 240 134 T 360 146 V190 H0 Z" fill="#8fa99a" opacity="0.7"/>
  <g>${["#cdb592", "#a98d72", "#d9c8a8", "#8a6f62", "#b99a78"].map((c, i) => `<path d="M${14 + i * 3} ${150 + i * 8} L${36 + i} ${146 + i * 8} L${52} ${152 + i * 8} L${78} ${144 + i * 8} L${104 - i} ${150 + i * 8} L${126 + i * 4} ${158 + i * 8} V${170 + i * 8} H${8 + i * 2} Z" fill="${c}"/>`).join("")}</g>
  <path d="M0 190 Q 90 178 180 188 T 360 184 V300 H0 Z" fill="#8ea648"/>
  <path d="M150 188 Q 120 206 150 224 T 130 300 H 214 Q 236 250 196 226 T 172 188 Z" fill="url(#em-rio)"/>
  <g fill="#6b4c34">${[[232, 12], [268, 15], [306, 12], [334, 9]].map(([x, w]) => `<path d="M${x! - w! * 0.9} 232 Q ${x! - w! * 0.35} 200 ${x! - w! * 0.4} 150 L${x! - w!} 128 H${x! + w!} L${x! + w! * 0.4} 150 Q ${x! + w! * 0.35} 200 ${x! + w! * 0.9} 232 Z"/>`).join("")}</g>
  <path d="M206 122 Q 280 112 354 122 Q 346 142 280 144 Q 216 142 206 122 Z" fill="#7a5a3a"/>
  <ellipse cx="280" cy="121" rx="74" ry="8" fill="#7fa043"/>
  <g fill="#f4efe2" stroke="#a87c4a" stroke-width="1.4">${[[280, 20, 96], [250, 14, 60], [311, 14, 64]].map(([x, w, h]) => [-1, 1, 0].map((k) => `<path d="M${x! + k * w! * 0.5} 121 Q ${x! + k * w! * 0.5 - w! * 0.75} ${121 - h! * 0.4} ${x! + k * 3} ${121 - h! * (k ? 0.82 : 1)} Q ${x! + k * w! * 0.5 + w! * 0.75} ${121 - h! * 0.4} ${x! + k * w! * 0.5} 121 Z"/>`).join("")).join("")}</g>
  <g>${[[12, 262, 96], [36, 246, 78], [66, 238, 56], [94, 230, 40], [352, 268, 84]].map(([x, y, h]) => `<path d="M${x! - 1.5} ${y} h3 v${-h!} h-3 Z" fill="#4d3a28"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${x} ${y! - h! * (1.02 - i * 0.03) + i * h! * 0.12} l${h! * (0.07 + i * 0.035)} ${h! * 0.2} h${-h! * (0.14 + i * 0.07)} Z" fill="${i % 2 ? "#2c4f2a" : "#3a6233"}"/>`).join("")}`).join("")}</g>
  <g fill="none" stroke-linecap="round" stroke-width="2.4">${Array.from({ length: 13 }, (_, i) => [8 + i * 28, 290 - ((i * 37) % 16)] as const).filter(([x]) => x < 126 || x > 224).map(([x, y], i) => [-2, -1, 0, 1, 2].map((k) => `<path d="M${x} ${y} q ${k * 5} -16 ${k * 11} ${-12 + Math.abs(k) * 5}" stroke="${i % 2 ? "#5d8a35" : "#759f3d"}"/>`).join("")).join("")}</g>
  <g fill="#dd86ac">${[[52, 276], [112, 268], [238, 274], [290, 262], [330, 282]].map(([x, y]) => [0, 1, 2, 3].map((k) => `<circle cx="${x! + (k % 2)}" cy="${y! - k * 4}" r="${2.6 - k * 0.45}"/>`).join("")).join("")}</g>
</svg>`;

/** Berón 2026-12-17: the Casa Santuario (src/casa-santuario.ts): the glass tower with its gardened terraces. */
const S8_CASA = `
<svg viewBox="0 0 360 300" role="img" aria-label="La Casa Santuario: una torre de cristal de diez plantas (el ring en su sótano) con terrazas voladas llenas de plantas y árboles, núcleo de piedra, cubierta con toldo y paneles, sobre una plaza con árboles">
  <rect width="360" height="300" fill="#cfe4f2"/>
  <g fill="#9ab49a">${Array.from({ length: 16 }, (_, i) => `<circle cx="${i * 24}" cy="${262 - (i % 3) * 6}" r="${18 + (i % 4) * 4}"/>`).join("")}</g>
  <rect y="268" width="360" height="32" fill="#d8d2c6"/>
  <rect x="96" y="40" width="20" height="228" fill="#e8e0d2"/>
  ${Array.from({ length: 9 }, (_, n) => {
    const y = 244 - n * 24;
    return `<rect x="116" y="${y}" width="148" height="20" fill="#5f7a88"/><rect x="122" y="${y + 12}" width="136" height="6" fill="#f0d8a8" opacity="0.7"/><rect x="${n ? 104 : 116}" y="${y + 20}" width="${n ? 172 : 148}" height="4" fill="#f4f4f2"/>${n ? Array.from({ length: 12 }, (_, i) => `<circle cx="${106 + i * 15}" cy="${y + 18}" r="${4 + ((i + n) % 3)}" fill="${["#3f7a3a", "#5b8f45", "#2f5f33"][(i + n) % 3]}"/>`).join("") : ""}`;
  }).join("")}
  <rect x="104" y="36" width="172" height="4" fill="#f4f4f2"/>
  <polygon points="130,36 190,36 186,24 134,24" fill="#f4f1ea"/>
  <g fill="#1d2f4a">${[0, 1, 2].map((i) => `<rect x="${206 + i * 22}" y="28" width="18" height="8"/>`).join("")}</g>
  <rect x="182" y="252" width="16" height="16" fill="#1e2420"/>
</svg>`;

/** Berón 2026-12-18: the pole of the dragon (src/polo.ts `dragon`): the strait with a tree-building in its clearing, its floors in glass, and the ice dragon flying over. */
const S1_POLO_DRAGON = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 1, el polo del dragón: el estrecho de Hinlopen con un edificio-árbol en un claro del agua, sus pisos cerrados en cristal con puertas y alfombras, icebergs azules y el dragón de hielo blanco y azul volando por encima con su aliento de escarcha">
  <defs>
    <linearGradient id="pd-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c8fc0"/><stop offset="0.7" stop-color="#bcd7ea"/><stop offset="1" stop-color="#e9c9b0"/></linearGradient>
    <linearGradient id="pd-mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d5a7a"/><stop offset="1" stop-color="#08263a"/></linearGradient>
    <linearGradient id="pd-hielo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f9fc"/><stop offset="1" stop-color="#5fb4dc"/></linearGradient>
  </defs>
  <rect width="360" height="300" fill="url(#pd-cielo)"/>
  <path d="M0 175 L40 150 L95 150 L118 175 Z" fill="#2a3442"/><path d="M40 150 L95 150 L100 156 L36 156 Z" fill="#eef3f7"/>
  <path d="M250 175 L290 152 L360 152 L360 175 Z" fill="#2a3442"/>
  <rect y="175" width="360" height="125" fill="url(#pd-mar)"/>
  <path d="M262 205 L292 140 L306 166 L326 158 L344 205 Z" fill="url(#pd-hielo)"/>
  <g transform="translate(150 0)">
    <rect x="-26" y="208" width="52" height="7" fill="#15171b"/><rect x="-24" y="204" width="48" height="4" fill="#2a2d33"/>
    <rect x="-9" y="70" width="18" height="138" fill="#2f7fa6" opacity="0.85"/><rect x="-9" y="70" width="18" height="138" fill="none" stroke="#5a3c25" stroke-width="2.5"/>
    <ellipse cx="0" cy="64" rx="34" ry="14" fill="#5f8a4a"/><ellipse cx="-12" cy="58" rx="16" ry="9" fill="#7aa35c"/>
    ${[[9, 150, 48, 20], [-57, 120, 48, 20], [9, 92, 44, 18]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d6f1ff" fill-opacity="0.35" stroke="#3b2a1e" stroke-width="1.6"/><rect x="${x}" y="${y! + h! - 3}" width="${w}" height="3" fill="#6b4526"/><rect x="${x! + (x! > 0 ? w! - 1.5 : -0.5)}" y="${y! + 5}" width="2" height="${h! - 8}" fill="#9fe6ff"/>`).join("")}
    <rect x="60" y="164" width="9" height="2.5" fill="#9a3b3b"/>
  </g>
  <g fill="#f4f8fb">${[[20, 240, 70, 10], [220, 236, 60, 8], [270, 262, 80, 12]].map(([x, y, w, h]) => `<path d="M${x} ${y} l${w! * 0.2} -${h} l${w! * 0.7} 0 l${w! * 0.1} ${h} Z"/>`).join("")}</g>
  <g transform="translate(232 56)">
    <path d="M0 0 L-40 -34 L-58 -6 L-34 2 Z" fill="#5aa2d6" fill-opacity="0.75" stroke="#e6f4fb" stroke-width="1.5"/>
    <path d="M-62 14 Q -30 2 0 6 Q 26 6 44 -4 L 50 0 Q 30 14 0 14 Q -30 16 -62 14 Z" fill="#d8eaf4"/>
    <path d="M44 -4 L60 -8 L62 -2 L48 2 Z" fill="#d8eaf4"/><circle cx="52" cy="-5" r="1.5" fill="#7ff8ff"/>
    <path d="M44 -6 L34 -16 L40 -6 M40 -5 L28 -12 L36 -4" stroke="#bfe8ff" stroke-width="1.6" fill="none"/>
    <g fill="#9ff4ff" opacity="0.6"><circle cx="68" cy="-3" r="2.5"/><circle cx="75" cy="-2" r="3.5"/><circle cx="84" cy="0" r="4.5"/></g>
  </g>
</svg>`;

/** Berón 2026-12-30 and the plates of cast-love/earth/ice: the Terreno Polar (docs/design/terreno-polar.md): the Polar Training Centre afloat in the strait. */
const S1_TERRENO_POLAR = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 1, el Terreno Polar: en el estrecho de Hinlopen flota el Centro de Entrenamiento Polar, una torre de galerías de cristal alrededor de su tronco de mar, con sus placas solares, sus flores, el arcoíris de su energía y su muelle; al fondo otra torre con sus estandartes azules, icebergs, y el dragón de hielo en el cielo">
  <defs>
    <linearGradient id="tp-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f86bd"/><stop offset="0.72" stop-color="#c2dbec"/><stop offset="1" stop-color="#f0d2ba"/></linearGradient>
    <linearGradient id="tp-mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f6488"/><stop offset="1" stop-color="#072438"/></linearGradient>
    <linearGradient id="tp-tronco" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c86be"/><stop offset="0.5" stop-color="#5fe2f8"/><stop offset="1" stop-color="#0c86be"/></linearGradient>
    <linearGradient id="tp-hielo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f9fc"/><stop offset="1" stop-color="#5fb4dc"/></linearGradient>
  </defs>
  <rect width="360" height="300" fill="url(#tp-cielo)"/>
  <path d="M0 196 L34 172 L92 170 L120 196 Z" fill="#2a3442"/><path d="M34 172 L92 170 L98 177 L28 178 Z" fill="#eef3f7"/>
  <path d="M262 196 L300 174 L360 172 L360 196 Z" fill="#2a3442"/>
  <rect y="196" width="360" height="104" fill="url(#tp-mar)"/>
  <path d="M286 214 L308 160 L320 182 L336 176 L350 214 Z" fill="url(#tp-hielo)"/>
  <g transform="translate(58 0)">
    <rect x="-3" y="112" width="6" height="88" fill="url(#tp-tronco)"/><ellipse cx="0" cy="202" rx="20" ry="4" fill="#59627a"/>
    <ellipse cx="0" cy="110" rx="15" ry="7" fill="#bfe6f7" stroke="#e6b13a" stroke-width="1.2"/>
    ${[[-14, 128], [14, 140], [-12, 158], [13, 172]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="3" fill="#eef2fc"/><ellipse cx="${x}" cy="${y! - 3}" rx="8" ry="3.4" fill="#6fa81e"/>`).join("")}
    <path d="M-24 118 l5 0 l0 62 l-2.5 -4 l-2.5 4 Z M19 118 l5 0 l0 62 l-2.5 -4 l-2.5 4 Z" fill="#0f4a86" stroke="#e6b13a" stroke-width="0.6"/>
  </g>
  <g transform="translate(196 0)">
    <path d="M-66 214 L-60 200 L60 200 L66 214 Q0 224 -66 214 Z" fill="#6e7a90"/><rect x="-58" y="197" width="116" height="4" fill="#9aa6bc"/>
    ${[-44, -22, 22, 44].map((x) => `<rect x="${x - 4}" y="204" width="8" height="4" rx="1" fill="#ffc23e"/>`).join("")}
    <path d="M60 214 l16 8 l14 0 l0 3 l-34 0 Z" fill="#c8a070"/>
    <rect x="-13" y="52" width="26" height="148" fill="url(#tp-tronco)"/>
    ${[78, 104, 130, 156, 182].map((y) => `<rect x="-13" y="${y}" width="26" height="1.2" fill="#d6ffff"/>`).join("")}
    <rect x="-18" y="46" width="36" height="8" rx="2" fill="#eef2fc"/><rect x="-6" y="40" width="12" height="5" fill="#ffc247"/>
    <path d="M-20 54 L-20 200 M20 54 L20 200" stroke="#b4bac6" stroke-width="5"/>
    ${[["#ff5fa8", -24.5], ["#ffe24a", -23], ["#59e08a", -21.5], ["#3fc8f4", 21.5], ["#8f6bff", 23], ["#ff9a3c", 24.5]].map(([c, x]) => `<path d="M${x} 62 L${x} 198" stroke="${c}" stroke-width="1.4"/>`).join("")}
    ${[[-98, 66, 74], [28, 84, 72], [-96, 122, 72], [26, 150, 74]].map(([x, y, w]) => `<path d="M${x! + w! / 2} ${y! + 30} L${x! < 0 ? -18 : 18} ${y! + 62}" stroke="#d0deff" stroke-width="5"/><rect x="${x}" y="${y! + 26}" width="${w}" height="5" rx="2" fill="#f0f4ff"/><rect x="${x! + 2}" y="${y! + 4}" width="${w! - 4}" height="22" fill="#a8d8ff" fill-opacity="0.55" stroke="#566a84" stroke-width="1"/>${[1, 2, 3, 4, 5].map((i) => `<path d="M${x! + 2 + ((w! - 4) * i) / 6} ${y! + 4} l0 22" stroke="#566a84" stroke-width="0.7"/>`).join("")}<rect x="${x}" y="${y}" width="${w}" height="5" rx="2" fill="#f0f4ff"/><path d="M${x! + 6} ${y} l${w! * 0.36} -9 l${w! * 0.36} 0 l${w! * 0.12} 9 Z" fill="#17306e" stroke="#e9e6dd" stroke-width="0.8"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${x! + 6 + i * ((w! - 12) / 4)}" cy="${y! + 26}" r="2.6" fill="${i % 2 ? "#f1ecdd" : "#7a42cc"}"/>`).join("")}`).join("")}
    <ellipse cx="0" cy="118" rx="44" ry="9" fill="#f0f4ff"/><rect x="-42" y="104" width="84" height="14" fill="#ffdc9c" fill-opacity="0.7" stroke="#566a84" stroke-width="1"/><ellipse cx="0" cy="104" rx="42" ry="7" fill="#d8f0ff" stroke="#9aa3ac" stroke-width="1"/>
    <circle cx="30" cy="108" r="10" fill="#a8d0f8" fill-opacity="0.5" stroke="#f0fbff" stroke-width="0.8"/><path d="M24 109 q6 -6 13 -1 q-6 5 -13 1 Z" fill="#ff9ad0"/>
    <rect x="-9" y="176" width="18" height="24" fill="#2fb8d8" stroke="#ffc040" stroke-width="2"/>
  </g>
  <g fill="#f4f8fb">${[[14, 250, 70, 10], [128, 268, 60, 8], [262, 256, 84, 12]].map(([x, y, w, h]) => `<path d="M${x} ${y} l${w! * 0.2} -${h} l${w! * 0.7} 0 l${w! * 0.1} ${h} Z"/>`).join("")}</g>
  <g transform="translate(296 44) scale(0.62)">
    <path d="M0 0 L-40 -34 L-58 -6 L-34 2 Z" fill="#5aa2d6" fill-opacity="0.75" stroke="#e6f4fb" stroke-width="1.5"/>
    <path d="M-62 14 Q -30 2 0 6 Q 26 6 44 -4 L 50 0 Q 30 14 0 14 Q -30 16 -62 14 Z" fill="#d8eaf4"/>
    <path d="M44 -4 L60 -8 L62 -2 L48 2 Z" fill="#d8eaf4"/><circle cx="52" cy="-5" r="1.5" fill="#7ff8ff"/>
  </g>
</svg>`;

/** Berón 2026-12-28 and his plates: the underground oasis (src/oasis.ts): the violet tree over the lake, the two colossals, the hot terraces and the buildings on the wall. */
const S4_OASIS = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 4, el oasis subterráneo: una caverna inmensa con un gran árbol violeta que alumbra un lago turquesa, a la izquierda el colosal de fuego con sus terrazas de agua caliente, a la derecha el colosal de agua con sus hojas de cascada, y edificios con luz ámbar agarrados a la pared">
  <defs>
    <radialGradient id="oa-aire" cx="0.5" cy="0.38" r="0.75"><stop offset="0" stop-color="#6a4fb8"/><stop offset="0.45" stop-color="#2c2a68"/><stop offset="1" stop-color="#0e1030"/></radialGradient>
    <linearGradient id="oa-lago" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fe0dc"/><stop offset="1" stop-color="#0e5f7e"/></linearGradient>
    <linearGradient id="oa-fuego" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb45a"/><stop offset="1" stop-color="#a8432e"/></linearGradient>
    <linearGradient id="oa-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f4ff"/><stop offset="1" stop-color="#2f78b8"/></linearGradient>
  </defs>
  <rect width="360" height="300" fill="url(#oa-aire)"/>
  <path d="M0 0 H360 V44 ${Array.from({ length: 19 }, (_, i) => `L${350 - i * 19} ${i % 2 ? 26 + (i % 5) * 3 : 48 + (i % 4) * 11}`).join(" ")} L0 40 Z" fill="#14153a"/>
  <path d="M0 40 Q 26 110 10 196 L0 200 Z" fill="#191a44"/><path d="M360 30 Q 316 90 330 210 L360 214 Z" fill="#2a2350"/>
  <g>${[[326, 86, 17], [338, 122, 20], [322, 154, 15]].map(([x, y, r]) => `<path d="M${x! - r!} ${y} q${r} ${r! * 1.1} ${r! * 2} 0 Z" fill="#d8894a"/><path d="M${x! - r!} ${y} q${r} ${-r! * 1.3} ${r! * 2} 0 Z" fill="#8a5fd0"/><g fill="#ffe2a0">${[-0.5, 0, 0.5].map((k) => `<rect x="${x! + r! * k - 1.5}" y="${y! + 2}" width="3" height="5" rx="1.5"/>`).join("")}</g>`).join("")}</g>
  <path d="M96 190 Q 180 158 264 190 L264 206 L96 206 Z" fill="#2b2a56"/>
  <g transform="translate(180 0)">
    <path d="M-15 188 Q -5 150 -10 106 L10 106 Q 6 150 16 188 Z" fill="#6a56a0"/><path d="M-6 130 Q -34 118 -48 96 M6 126 Q 34 114 50 92 M0 120 Q -8 96 -18 80 M2 118 Q 12 92 22 78" stroke="#6a56a0" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g fill="#a978f0">${[[-52, 88, 24], [-22, 70, 28], [14, 64, 30], [48, 84, 26], [0, 88, 30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r! * 0.58}"/>`).join("")}</g>
    <g fill="#e0c2ff" opacity="0.8">${[[-56, 82, 12], [-24, 62, 15], [16, 56, 16], [52, 78, 12]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r! * 0.45}"/>`).join("")}</g>
    <g stroke="#cfa8ff" stroke-width="1.2" opacity="0.8">${Array.from({ length: 15 }, (_, i) => `<path d="M${-70 + i * 10} ${92 + (i % 3) * 4} v${10 + (i * 7) % 16}"/>`).join("")}</g>
    <path d="M-30 186 v18 M28 186 v18 M-42 189 v15" stroke="#bff4ff" stroke-width="4" opacity="0.85"/>
  </g>
  <rect y="202" width="360" height="98" fill="url(#oa-lago)"/>
  <ellipse cx="180" cy="214" rx="58" ry="7" fill="#c79cff" opacity="0.45"/>
  <path d="M34 214 Q 44 150 54 108 L70 108 Q 78 160 98 214 Z" fill="url(#oa-fuego)"/>
  <g fill="#ff9a4a" stroke="#ffd28a" stroke-width="1.2">${[[-36, -20], [-20, -42], [4, -50], [26, -38], [40, -14]].map(([x, y]) => `<path d="M62 112 Q${62 + x! * 0.2} ${112 + y! * 0.9} ${62 + x!} ${112 + y!} Q${62 + x! * 0.9} ${112 + y! * 0.3} 62 118 Z"/>`).join("")}</g>
  <path d="M61 116 Q 58 160 64 212" stroke="#ffe39a" stroke-width="4" fill="none"/>
  <g fill="#ffcf8a" stroke="#fff1d0" stroke-width="1.5">${[[66, 220, 34], [92, 234, 32], [118, 249, 28]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r! * 0.24}"/>`).join("")}</g>
  <path d="M256 216 Q 268 160 274 118 L288 118 Q 294 162 312 216 Z" fill="url(#oa-agua)"/>
  <g fill="#8fdcf6" stroke="#eafcff" stroke-width="1.2">${[[-38, 4], [-30, -20], [-4, -34], [26, -22], [38, 2]].map(([x, y]) => `<path d="M281 120 Q${281 + x! * 0.5} ${120 + y! - 14} ${281 + x!} ${120 + y! + 8} Q${281 + x! * 0.6} ${120 + y! + 8} 281 128 Z"/>`).join("")}</g>
  <g stroke="#c8f6ff" stroke-width="3" opacity="0.8">${[[243, 132], [252, 108], [307, 106], [319, 130]].map(([x, y]) => `<path d="M${x} ${y} V214"/>`).join("")}</g>
  <path d="M0 276 Q 90 252 170 276 T360 270 V300 H0 Z" fill="#232a4e"/>
  <g>${[[34, 274, 15, "#ff9a5a"], [70, 281, 10, "#c07af0"], [300, 272, 15, "#58c8f0"], [336, 280, 11, "#b06af0"]].map(([x, y, r, c]) => `<path d="M${+x! - 2} ${y} h4 v${-(r as number)} h-4 Z" fill="#cdb8e8"/><path d="M${(x as number) - (r as number)} ${(y as number) - (r as number)} q${r} ${-(r as number)} ${(r as number) * 2} 0 Z" fill="${c}"/>`).join("")}</g>
  <g fill="#7ff4e8">${Array.from({ length: 14 }, (_, i) => `<circle cx="${110 + ((i * 53) % 180)}" cy="${250 + ((i * 17) % 34)}" r="1.6"/>`).join("")}</g>
</svg>`;

/** The clouds of cast-love/air/clouds: the land with its plateau and its lagoon, an island with its building, and the mantas that hold them up. */
const S3_NUBES = `
<svg viewBox="0 0 360 300" role="img" aria-label="El santuario 3, las nubes: un territorio que flota sobre un mar de nubes, con su meseta, su bosque y su laguna que cae al vacío, una isla con su edificio de velas solares y, debajo de cada uno, la manta de gas que lo sostiene">
  <defs>
    <linearGradient id="nu-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7fd6"/><stop offset="0.7" stop-color="#bcd8f2"/><stop offset="1" stop-color="#f4f8fd"/></linearGradient>
    <linearGradient id="nu-roca" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5835f"/><stop offset="1" stop-color="#6c5a56"/></linearGradient>
    <linearGradient id="nu-gas" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9a6f2"/><stop offset="0.5" stop-color="#a9dcf6"/><stop offset="1" stop-color="#b9a6f2"/></linearGradient>
  </defs>
  <rect width="360" height="300" fill="url(#nu-cielo)"/>
  <circle cx="300" cy="44" r="16" fill="#fff6d8"/>
  <g fill="#fff" opacity="0.85">${[[40, 60, 34], [84, 70, 24], [330, 110, 30], [292, 120, 20]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r! * 0.36}"/>`).join("")}</g>
  <path d="M6 214 Q 60 226 110 222 Q 160 218 214 208 Q 176 250 118 250 Q 52 250 6 214 Z" fill="url(#nu-gas)" stroke="#ffe39a" stroke-width="2.5" opacity="0.9"/>
  <path d="M22 158 L44 190 L62 184 L84 214 L104 196 L124 224 L144 194 L166 202 L186 176 L204 156 Z" fill="url(#nu-roca)"/>
  <path d="M16 156 Q 30 146 60 148 L 66 128 L 96 126 L 102 112 L 140 110 L 150 132 L 168 134 L 176 148 Q 200 148 210 156 Q 180 168 112 168 Q 44 168 16 156 Z" fill="#7fb043"/>
  <g fill="#8f8a8e"><path d="M66 128 h30 v9 h-32 Z"/><path d="M102 112 h38 l4 10 h-44 Z"/></g>
  <path d="M120 122 V152" stroke="#eafcff" stroke-width="3.5"/>
  <ellipse cx="128" cy="157" rx="30" ry="5" fill="#3fb4c8"/>
  <path d="M150 160 Q 158 164 158 226" stroke="#eafcff" stroke-width="4" fill="none" opacity="0.9"/>
  <g>${[[30, 148, 9], [44, 145, 11], [58, 148, 9], [182, 148, 8], [194, 150, 6]].map(([x, y, r], i) => `<path d="M${x! - 1} ${y} h2 v${-r!} h-2 Z" fill="#6b5238"/><ellipse cx="${x}" cy="${y! - r!}" rx="${r}" ry="${r! * 0.5}" fill="${i === 3 ? "#b57be0" : "#3f7a2c"}"/>`).join("")}</g>
  <path d="M226 184 Q 262 196 288 194 Q 320 192 350 180 Q 326 214 288 214 Q 248 214 226 184 Z" fill="url(#nu-gas)" stroke="#ffe39a" stroke-width="2" opacity="0.9"/>
  <path d="M238 156 L254 174 L268 170 L286 190 L302 170 L320 174 L338 156 Z" fill="url(#nu-roca)"/>
  <ellipse cx="288" cy="155" rx="52" ry="8" fill="#6fa83a"/>
  <ellipse cx="314" cy="157" rx="17" ry="3.6" fill="#2f9fc4"/>
  <path d="M328 158 Q 334 164 334 214" stroke="#eafcff" stroke-width="3" fill="none"/>
  <g fill="#f4ecdd" stroke="#d9a441" stroke-width="1.2"><path d="M252 152 q0 -14 24 -14 q24 0 24 14 Z"/><path d="M258 134 q16 -9 36 0 v4 h-36 Z"/><path d="M262 116 q14 -8 30 0 v4 h-30 Z"/><path d="M271 152 Q 268 110 276 82 Q 284 110 281 152 Z"/></g>
  <g fill="#2f4f9e" stroke="#e9c46a" stroke-width="1"><path d="M276 92 Q 290 72 306 74 Q 300 92 278 98 Z"/><path d="M275 92 Q 262 74 246 78 Q 252 94 274 98 Z"/></g>
  <path d="M314 156 Q 306 142 314 132 Q 322 142 314 156 Z" fill="#a8ecff" stroke="#fff" stroke-width="1"/>
  <g fill="#fff">${[[30, 282, 60], [110, 290, 70], [200, 280, 64], [290, 288, 74], [350, 280, 40]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r! * 0.34}"/>`).join("")}</g>
</svg>`;

/**
 * Every level's covers, one per area, the first where a new game starts (undefined areas: the level does not start
 * yet). S1 the ice sanctuary and its savanna (the new design, SAB-MAP-001); S2 the ship, the plant (behind its gate, part of the
 * ship's part: the kraken, ours) and the bottom; S3 the kingdom and the island; S4 its oasis; S6 one (no guardian yet).
 */
export const PORTADAS: Readonly<Record<LevelId, readonly Portada[]>> = {
  terrestre: [
    { area: "polo-dragon", nombre: "El polo del dragón de hielo", guardian: "dragon-hielo", svg: S1_POLO_DRAGON },
    { area: "terreno-polar", nombre: "El Terreno Polar", guardian: "dragon-hielo", svg: S1_TERRENO_POLAR },
    { area: "sabana", nombre: "La Sabana (Santuario 01)", guardian: "deinoterio", svg: S1_SABANA },
    { area: "selva", nombre: "La selva amazónica (Mamirauá)", guardian: "anaconda", svg: S1_SELVA },
    // (The anaconda, the selva's, whose place it takes, until the Commander of Earth is drawn.)
    { area: "earth-medium", nombre: "Earth medio (el Cretácico)", guardian: "anaconda", svg: S1_EARTH_MEDIUM },
  ],
  marino: [
    { area: "nave", nombre: "La nave", guardian: "kraken", svg: S2_NAVE },
    { area: "planta", nombre: "La planta nuclear", guardian: "kraken", svg: S2_PLANTA },
    { area: "fondo", nombre: "El fondo de la fosa", guardian: "ichthyotitan", svg: S2_FONDO },
  ],
  aereo: [
    { area: "reino", nombre: "El reino de las nubes", guardian: "dragon", svg: S3_REINO },
    { area: "isla", nombre: "La isla", guardian: "quetzalcoatlus", svg: S3_ISLA },
    { area: "nubes", nombre: "Las nubes", guardian: "dragon", svg: S3_NUBES },
  ],
  subterraneo: [{ area: "oasis", nombre: "El oasis", guardian: "dragon-oasis", svg: S4_OASIS }],
  nucleo: [],
  espacio: [{ area: "espacio", nombre: "La órbita", guardian: undefined, svg: S6 }],
  // D167: its protector is not defined yet (pendientes.md I7, for Berón).
  sol: [
    { area: "fotosfera", nombre: "La fotosfera", guardian: undefined, svg: S8 },
    { area: "ring", nombre: "La Casa Santuario", guardian: undefined, svg: S8_CASA },
  ],
};

/** The 2's area behind each gate (data/compuertas.ts): a new gate does not compile without its cover. */
export const DESTINOS_COMPUERTA_AREA: Readonly<Record<DestinoCompuerta, string>> = { "planta-nuclear": "planta", "fondo-hadal": "fondo" };

/** The cover of a level's area (its first area if `area` is not one of them); undefined if the level has none. */
export function portadaDe(level: LevelId, area?: string): Portada | undefined {
  const ps = PORTADAS[level];
  return ps.find((p) => p.area === area) ?? ps[0];
}
