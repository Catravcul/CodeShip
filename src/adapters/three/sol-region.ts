import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GRANULO, RADIO_CURVA, caida } from "@modules/sol/data/escena";
import { BUCLES, ESPICULAS, FULGURACION, LINEA_NEUTRA, LLUVIA, MANCHAS, type Mancha } from "@modules/sol/data/region-activa";

/**
 * EL ÁREA DEL SOL A ESCALA REAL (L4; docs/design/santuario8-sol.md §6): la región activa 13664 dibujada a su tamaño,
 * con un metro de la escena por metro real. Todo se dibuja en «coordenadas de dibujo»: las del mundo menos un origen que
 * va con Doménica (`origen`), para que la GPU (floats de 32 bits) no tiemble a 100 000 km del centro.
 *
 * - LA FOTOSFERA, BLANCA (el Sol es blanco; el aire de la Tierra lo amarillea): un disco que sigue a la cámara hasta su
 *   horizonte real, curvado con el radio del Sol. En su shader, la granulación (gránulos de ~1 300 km que nacen, brillan
 *   y se apagan, calles más oscuras y templadas, puntos brillantes en las calles de la región activa), las manchas
 *   (umbra a ~3 700 K, oscura y anaranjada, con sus puntos; penumbra de fibras radiales de ~250 km) y las cintas blancas
 *   de las fulguraciones a los dos lados de la línea neutra del delta.
 * - LAS ESPÍCULAS: miles de chorros finos de la cromosfera (rosados, de hidrógeno) que nacen en los bordes de la red de
 *   supergránulos, suben a 50–150 km/s y se apagan en uno o dos minutos; en la región activa, más bajas. Se calculan en
 *   la GPU alrededor de la cámara.
 * - LOS BUCLES CORONALES: arcos de 10 000 a 100 000 km de una mancha a otra de polaridad contraria, de plasma a 1–3 MK
 *   (los ven los ojos de un ofan; un ojo humano necesitaría ultravioleta), con la LLUVIA CORONAL cayendo por algunos, y
 *   la ARCADA que se enciende sobre la línea neutra tras cada fulguración.
 * - EL CIELO: negro, con el brillo nacarado de la corona y el borde rosado de la cromosfera en el horizonte.
 */

const R = RADIO_CURVA.valor;

const RUIDO = /* glsl */ `
vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float h1(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 13758.37); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y);
}
// Worley: F1, F2 and the nearest cell's id, its point drifting.
vec3 worley(vec2 p, float t) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float d1 = 9.0, d2 = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 o = h2(i + g);
    o = 0.5 + 0.38 * sin(t * 0.35 + 6.2831 * o);
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; id = h1(i + g); } else if (d < d2) d2 = d;
  }
  return vec3(d1, d2, id);
}
// The same Worley, also giving the vector from the nearest cell's point to p (for the domes' slope).
vec3 worleyV(vec2 p, float t, out vec2 nv) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float d1 = 9.0, d2 = 9.0, id = 0.0;
  nv = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 o = h2(i + g);
    o = 0.5 + 0.38 * sin(t * 0.35 + 6.2831 * o);
    vec2 r = f - g - o;
    float d = length(r);
    if (d < d1) { d2 = d1; d1 = d; id = h1(i + g); nv = r; } else if (d < d2) d2 = d;
  }
  return vec3(d1, d2, id);
}
float fbm(vec2 p) {
  float a = 0.5, v = 0.0;
  for (int i = 0; i < 4; i++) { v += a * ruido(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
uniform float uR;
float caida(float d) { return d * d / (uR + sqrt(max(0.0, uR * uR - d * d))); }
`;

const N_MANCHAS = MANCHAS.length;

const FOTO_VERT = /* glsl */ `
${RUIDO}
uniform vec2 uCamXZ;
uniform vec2 uOff;
uniform float uOy;
uniform float uRadio;
varying vec2 vXZ;
varying vec3 vR;
void main() {
  vec2 local = position.xz * uRadio;
  vec2 w = uCamXZ + local;
  vXZ = w;
  vec3 r = vec3(uOff.x + local.x, -caida(length(w)) - uOy, uOff.y + local.y);
  vR = r;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(r, 1.0);
}`;

const FOTO_FRAG = /* glsl */ `
${RUIDO}
uniform float uT;
uniform float uCell;
uniform float uLife;
uniform vec4 uSpots[${N_MANCHAS}];
uniform vec4 uRib;
uniform vec3 uFl;
uniform float uRelieve;
varying vec2 vXZ;
varying vec3 vR;
void main() {
  vec2 p = vXZ / uCell;
  // How many granules one pixel covers: far away the detail fades to its mean (no shimmer, no moiré).
  float px = length(fwidth(p));
  float detail = 1.0 - smoothstep(0.06, 0.45, px);
  vec2 q = p + 0.22 * vec2(sin(p.y * 2.3 + uT * 0.035), cos(p.x * 2.1 - uT * 0.03));
  // Curved, wobbling edges (real granules are not polygons).
  q += 0.3 * detail * (vec2(fbm(p * 1.7 + uT * 0.01), fbm(p * 1.7 + 7.3 - uT * 0.012)) - 0.5);
  vec2 nv;
  vec3 w = worleyV(q, uT * 0.5, nv);
  float age = fract(uT / uLife + w.z);
  float b = 0.93 + 0.07 * sin(age * 3.14159) * (0.7 + 0.3 * w.z);
  float centre = mix(1.0, 0.92, smoothstep(0.0, 0.9, w.x));
  float lw = 0.2 + 0.12 * h1(floor(q * 0.7)) + px;
  float lane = pow(smoothstep(-0.04, lw * 1.4, w.y - w.x + 0.05 * (ruido(q * 9.0 + uT * 0.05) - 0.5)), 0.6);
  vec3 w2 = worley(q * 3.3, uT * 0.8);
  float fine = 0.95 + 0.05 * smoothstep(0.0, 0.3, w2.y - w2.x);
  // The active region's plage: round the spots the lanes carry bright magnetic points.
  float plage = 0.0;
  for (int k = 0; k < ${N_MANCHAS}; k++) plage = max(plage, 1.0 - smoothstep(uSpots[k].w * 1.2, uSpots[k].w * 3.0, length(vXZ - uSpots[k].xy)));
  float bp = (1.0 - lane) * step(0.86, h1(floor(q * 5.0))) * plage * detail;
  float I = mix(0.78, b * centre, lane) * mix(1.0, fine, detail) + 0.15 * bp;
  // Inside each granule the plasma flows out from its centre to its edges (real, ~1–2 km/s): a stirred texture carried
  // outwards. Two phases half a cycle apart, crossfaded, so it flows without ever jumping back (a flow map).
  // Only where it can be seen (the branch spares the far pixels; no derivatives inside it).
  float px2 = 13.0 * px;
  float cercaF = 1.0 - smoothstep(0.05, 0.3, px2);
  if (detail > 0.01) {
    float ph = uT * 0.05 + w.z;
    float fa = fract(ph), fb = fract(ph + 0.5);
    float wa = 1.0 - abs(1.0 - 2.0 * fa);
    vec2 la = q * 4.0 - nv * 2.0 * fa, lb = q * 4.0 - nv * 2.0 * fb + 3.7;
    float ta = fbm(la + 0.8 * vec2(ruido(la * 0.7 + uT * 0.08), ruido(la * 0.7 - uT * 0.06)));
    float tb = fbm(lb + 0.8 * vec2(ruido(lb * 0.7 + uT * 0.08), ruido(lb * 0.7 - uT * 0.06)));
    float tur = mix(tb, ta, wa);
    I *= mix(1.0, 0.88 + 0.22 * tur, detail);
    // Close up, the turbulence of the plasma (licencia: the scale of the eddies is below what telescopes resolve): bright
    // twisting threads that break and re-form, fading as they get smaller than a pixel.
    if (cercaF > 0.01) {
      vec2 fq = q * 13.0 + 1.5 * vec2(tur, ruido(q * 7.0 + uT * 0.1)) + uT * vec2(0.05, -0.04);
      float hilo = pow(1.0 - abs(2.0 * fbm(fq + uT * 0.12) - 1.0), 6.0) * cercaF;
      I += 0.22 * hilo * lane;
      I *= 1.0 - 0.18 * cercaF * smoothstep(0.35, 0.65, ruido(fq * 0.5 - uT * 0.05));
    }
  }
  // RELIEF (licencia in its height): the granules are domes of rising plasma, the lanes sink between them. The plasma
  // shines by itself, so there is no light to cast shade: what shapes it is the real limb darkening, I(mu) = I0 (0.4 +
  // 0.6 mu) (Eddington): a slope seen edge-on shows higher, cooler gas and looks darker and redder.
  // A round dome, h = 1 - (F1 / 0.9)^2: its slope, exactly, from the vector to the granule's centre (no screen
  // derivatives, which come out blocky on some GPUs); flat on top, steepest where it sinks into the lane.
  float x1 = clamp(w.x / 0.9, 0.0, 1.0);
  float dh = 2.0 * x1 / 0.9;
  vec2 grad = -dh * nv / max(w.x, 1e-4) / uCell * uRelieve * detail;
  vec3 nrm = normalize(vec3(-grad.x, 1.0, -grad.y));
  vec3 vista = normalize(cameraPosition - vR);
  float mu = clamp(dot(nrm, vista), 0.0, 1.0);
  float limbo = 0.4 + 0.6 * mu;
  I *= mix(1.0, limbo / (0.4 + 0.6 * clamp(vista.y, 0.0, 1.0)), detail) ;
  // White: the hot granules a touch bluer-white, the cooler lanes a touch warmer (5 772 K is white).
  vec3 c = mix(vec3(1.0, 0.9, 0.78), vec3(1.0, 0.995, 0.985), lane) * I * 0.96;
  // It shines: 5 772 K is blinding white (the screen cannot show more; the lanes keep the warmth).
  c = min(c * 1.12, vec3(1.0));
  c = mix(vec3(0.93, 0.91, 0.88), c, detail);
  // Far off, the whole surface is seen edge-on: the same law darkens and warms it toward the horizon.
  float muG = clamp(vista.y, 0.0, 1.0);
  c *= mix(vec3(1.0, 0.78, 0.55), vec3(1.0), 0.4 + 0.6 * pow(muG, 0.6));
  // Its own glow: the hottest granule tops burn past white.
  c += vec3(0.1, 0.09, 0.07) * lane * (1.0 - smoothstep(0.0, 0.5, w.x)) * detail;
  // The spots: the darkest of them wins.
  float dark = 1.0;
  vec3 spot = c;
  for (int k = 0; k < ${N_MANCHAS}; k++) {
    vec2 d = vXZ - uSpots[k].xy;
    float r = length(d);
    float um = uSpots[k].z, pe = uSpots[k].w;
    if (r < pe * 1.2) {
      float a = atan(d.y, d.x);
      // Ragged edges, as real spots have.
      float edge = pe * (0.92 + 0.08 * ruido(vec2(a * 6.0, float(k))));
      float nf = floor(pe * 6.2831 / 250000.0);
      float fa = 1.0 - smoothstep(0.3, 1.2, fwidth(a * nf));
      float fil = 0.5 + 0.5 * sin(a * nf + sin(a * 23.0) * 2.0 + r / pe * 4.0) * fa;
      float inP = smoothstep(edge, edge * 0.94, r);
      vec3 pen = mix(vec3(0.62, 0.53, 0.43), vec3(0.86, 0.78, 0.66), fil) * 0.9;
      vec3 w3 = worley(vXZ / 400000.0, uT * 0.3);
      vec3 umbra = vec3(0.24, 0.15, 0.08) + vec3(0.3, 0.2, 0.1) * (1.0 - smoothstep(0.0, 0.2, w3.x)) * step(0.85, w3.z);
      float inU = smoothstep(um * (1.05 + 0.08 * ruido(vec2(a * 5.0, 3.0 + float(k)))), um * 0.85, r);
      vec3 cs = mix(mix(c, pen, inP), umbra, inU);
      float dk = 1.0 - 0.35 * inP - 0.5 * inU;
      if (dk < dark) { dark = dk; spot = cs; }
    }
  }
  c = spot;
  // The flare's ribbons: two white bands either side of the delta's neutral line, drawing apart.
  vec2 rel = vXZ - uRib.xy;
  float along = dot(rel, uRib.zw);
  float perp = dot(rel, vec2(-uRib.w, uRib.z));
  float lm = 1.0 - smoothstep(uFl.z * 0.6, uFl.z, abs(along));
  float wR = 350000.0 + 0.08 * uFl.y;
  float kR = (abs(perp) - uFl.y - 200000.0 * sin(along / 2.0e6)) / wR;
  float rib = exp(-kR * kR) * lm * (0.55 + 0.45 * ruido(vec2(along / 9.0e5 + uT * 0.4, sign(perp))));
  c = mix(c, vec3(1.15, 1.15, 1.2), clamp(rib * uFl.x, 0.0, 1.0));
  gl_FragColor = vec4(c, 1.0);
}`;

/**
 * THE PLASMA ABOVE THE SURFACE: thin veils of gas at several heights, each moving on its own, so that flying over them
 * shows depth (parallax) instead of a floor. `uH` is the veil's height over the photosphere (m).
 * - Low, the hot mist of the photosphere's top (additive, white-gold), stirred fast: the surface "boils".
 * - Higher, the chromosphere's fibrils (H-alfa, real: dark threads of cooler gas over the bright disc, and pink ones),
 *   combed along the magnetic field that goes from spot to spot.
 */
const VELO_VERT = /* glsl */ `
${RUIDO}
uniform vec2 uCamXZ;
uniform vec2 uOff;
uniform float uOy;
uniform float uRadio;
uniform float uH;
varying vec2 vXZ;
varying vec3 vR;
varying float vRim;
void main() {
  vRim = length(position.xz);
  vec2 local = position.xz * uRadio;
  vec2 w = uCamXZ + local;
  vXZ = w;
  vec3 r = vec3(uOff.x + local.x, uH - caida(length(w)) - uOy, uOff.y + local.y);
  vR = r;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(r, 1.0);
}`;

const VELO_FRAG = /* glsl */ `
${RUIDO}
uniform float uT;
uniform float uEsc;
uniform float uVel;
uniform float uAlfa;
uniform float uFibras;
uniform vec3 uColA;
uniform vec3 uColB;
uniform float uCerca;
uniform vec4 uSpots[${N_MANCHAS}];
varying vec2 vXZ;
varying vec3 vR;
varying float vRim;
void main() {
  vec2 p = vXZ / uEsc;
  float px = length(fwidth(p));
  float detail = 1.0 - smoothstep(0.08, 0.6, px);
  // The field's direction: radial from the nearest spot (the fibrils comb out of the penumbra), swirled elsewhere.
  vec2 dir = vec2(cos(ruido(p * 0.15) * 6.2831), sin(ruido(p * 0.15) * 6.2831));
  float pull = 0.0;
  for (int k = 0; k < ${N_MANCHAS}; k++) {
    vec2 d = vXZ - uSpots[k].xy;
    float g = 1.0 - smoothstep(uSpots[k].w, uSpots[k].w * 4.0, length(d));
    if (g > pull) {
      pull = g;
      vec2 m = mix(dir, d / max(length(d), 1.0), g);
      float lm = length(m);
      if (lm > 1e-4) dir = m / lm;
    }
  }
  vec2 perp = vec2(-dir.y, dir.x);
  // Stretched along the field when it is a veil of fibrils.
  vec2 q = mix(p, vec2(dot(p, dir) * 0.25, dot(p, perp) * 2.2), uFibras);
  vec2 warp = vec2(fbm(q + uT * uVel * vec2(0.7, -0.4)), fbm(q * 1.3 - uT * uVel * vec2(-0.5, 0.8)));
  float f = fbm(q * 1.7 + 2.5 * warp + uT * uVel * 0.3);
  float m = smoothstep(0.42, 0.78, f);
  // Never a sheet in front of the eyes: it fades when the camera is within its height, and with the distance of a
  // pixel's footprint (the far veils merge into an even glow).
  float a = uAlfa * mix(0.45, m, detail) * uCerca * (1.0 - smoothstep(0.75, 1.0, vRim));
  vec3 c = mix(uColA, uColB, smoothstep(0.5, 0.9, f + 0.15 * warp.x));
  gl_FragColor = vec4(c, a);
}`;

const CIELO_VERT = /* glsl */ `
varying vec3 vD;
void main() {
  vD = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const CIELO_FRAG = /* glsl */ `
uniform float uT;
uniform float uDip;
varying vec3 vD;
void main() {
  vec3 d = normalize(vD);
  float e = d.y + uDip;
  // Black, with the corona's pearly glow over the horizon and the chromosphere's pink rim right on it.
  vec3 c = vec3(0.012, 0.01, 0.016);
  float a = atan(d.z, d.x);
  float s = pow(0.5 + 0.5 * sin(a * 9.0 + sin(a * 3.0 + uT * 0.01) * 2.0), 5.0);
  c += vec3(0.95, 0.9, 0.85) * (0.32 * exp(-max(e, 0.0) * 7.0) + 0.06 * s * exp(-max(e, 0.0) * 3.0));
  c += vec3(1.0, 0.32, 0.42) * 0.55 * exp(-abs(e) * 140.0);
  if (e < 0.0) c = vec3(0.93, 0.91, 0.88);
  gl_FragColor = vec4(c, 1.0);
}`;

const ESPI_VERT = /* glsl */ `
${RUIDO}
attribute vec2 aIdx;
uniform float uT;
uniform vec2 uCell0;
uniform vec2 uOffC;
uniform float uOy;
uniform float uS;
uniform float uMitad;
uniform vec4 uSpots[${N_MANCHAS}];
varying float vA;
varying float vY;
void main() {
  vec2 g = aIdx - uMitad;
  vec2 ij = floor(uCell0 / uS + 0.5) + g;
  float r1 = h1(ij), r2 = h1(ij + 17.3), r3 = h1(ij + 41.7), r4 = h1(ij + 73.1), r5 = h1(ij + 5.9);
  vec2 jit = (h2(ij) - 0.5) * uS;
  vec2 w = uCell0 + g * uS + jit;
  // Only on the supergranules' network (their edges), and not over the spots.
  vec3 ws = worley(w / 3.0e7, 0.0);
  float net = 1.0 - smoothstep(0.0, 0.14, ws.y - ws.x);
  float keep = step(r1, net * 0.95);
  float cerca = 0.0;
  for (int k = 0; k < ${N_MANCHAS}; k++) {
    float d = length(w - uSpots[k].xy);
    if (d < uSpots[k].w * 1.1) keep = 0.0;
    cerca = max(cerca, 1.0 - smoothstep(uSpots[k].w * 1.5, uSpots[k].w * 4.0, d));
  }
  // Each one lives its cycle: shoots up (50–150 km/s), stands, fades.
  float P = mix(40.0, 110.0, r2);
  float ph = fract(uT / P + r3);
  float H = mix(mix(${ESPICULAS.altoKm.valor[0] * 1000}.0, ${ESPICULAS.altoKm.valor[1] * 1000}.0, r4), mix(${ESPICULAS.altoRegionActivaKm.valor[0] * 1000}.0, ${ESPICULAS.altoRegionActivaKm.valor[1] * 1000}.0, r4), cerca);
  float up = smoothstep(0.0, 0.45, ph);
  float fade = 1.0 - smoothstep(0.55, 1.0, ph);
  // Their real width (120–200 km), a little thicker to be seen from far (licencia).
  float ancho = mix(${ESPICULAS.anchoKm.valor[0] * 1000}.0, ${ESPICULAS.anchoKm.valor[1] * 1000}.0, r5) * 1.6;
  vec3 l = position * vec3(ancho, H * up * keep, ancho);
  // Tilted a little, each its own way.
  vec2 tilt = (h2(ij + 3.3) - 0.5) * 0.5;
  l.xz += tilt * l.y;
  vec3 rp = vec3(uOffC.x + g.x * uS + jit.x + l.x, -caida(length(w)) - uOy + l.y, uOffC.y + g.y * uS + jit.y + l.z);
  vA = keep * fade * up;
  vY = position.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(rp, 1.0);
}`;

const ESPI_FRAG = /* glsl */ `
varying float vA;
varying float vY;
void main() {
  if (vA < 0.01) discard;
  float a = vA * (1.0 - 0.7 * vY) * 0.55;
  gl_FragColor = vec4(mix(vec3(1.0, 0.42, 0.5), vec3(1.0, 0.75, 0.78), 1.0 - vY), a);
}`;

const BUCLE_VERT = /* glsl */ `
attribute float aFase;
attribute float aArcada;
varying vec2 vUv;
varying float vF;
varying float vArc;
varying vec3 vN;
varying vec3 vV;
varying float vDist;
void main() {
  vUv = uv;
  vF = aFase;
  vArc = aArcada;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = length(mv.xyz);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const BUCLE_FRAG = /* glsl */ `
uniform float uT;
uniform float uArcada;
varying vec2 vUv;
varying float vF;
varying float vArc;
varying vec3 vN;
varying vec3 vV;
varying float vDist;
void main() {
  // Plasma flowing along the field line, brightest in the middle of the strand and at its feet.
  float flow = 0.65 + 0.2 * sin(vUv.x * 19.0 - uT * 0.5 + vF * 6.28) + 0.15 * sin(vUv.x * 53.0 + uT * 0.9 + vF * 3.0);
  float core = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
  float foot = 1.0 - smoothstep(0.0, 0.1, min(vUv.x, 1.0 - vUv.x));
  // Faint (a human eye would need ultraviolet; an ofan's eyes see them), and gone when she is inside one.
  float b = mix(0.09, 0.9 * uArcada, vArc) * smoothstep(4.0e6, 2.5e7, vDist);
  vec3 c = mix(vec3(1.0, 0.86, 0.55), vec3(1.0, 0.97, 0.9), vArc + 0.4 * foot);
  gl_FragColor = vec4(c * flow * core * b * (1.0 + foot), 1.0);
}`;

/** Un bucle: sus puntos (mundo, m) de un pie al otro, sobre la esfera. */
function curvaBucle(a: { x: number; z: number }, b: { x: number; z: number }, alto: number, lado: number): THREE.Vector3[] {
  const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
  const sx = -dz / l, sz = dx / l;
  return Array.from({ length: 49 }, (_, i) => {
    const s = i / 48;
    const arco = Math.sin(Math.PI * s);
    const x = a.x + dx * s + sx * lado * arco, z = a.z + dz * s + sz * lado * arco;
    return new THREE.Vector3(x, alto * arco - caida(Math.hypot(x, z)), z);
  });
}

/** Un punto pseudoaleatorio fijo (0–1) para `n`. */
const azar = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Un pie al azar dentro de la penumbra de una mancha. */
const pieEn = (m: Mancha, n: number) => {
  const a = azar(n) * Math.PI * 2, r = Math.sqrt(azar(n + 1)) * (m.umbra + (m.penumbra - m.umbra) * 0.6);
  return { x: m.x + Math.cos(a) * r, z: m.z + Math.sin(a) * r };
};

/**
 * Los velos de plasma (licencia en su forma; alturas reales): la bruma caliente del techo de la fotosfera (~100–300 km,
 * donde se forma la luz que vemos) y las fibrillas de la cromosfera (~1 500–3 000 km, H-alfa; FUENTE.fibrillas). El relieve
 * y el oscurecimiento hacia el borde de la fotosfera: FUENTE.relieveGranulos y FUENTE.oscurecimientoBorde.
 */
const VELOS = [
  { h: 120_000, grosor: 100_000, escala: 2_600_000, velocidad: 0.05, alfa: 0.4, fibras: 0, suma: true, colA: [0.55, 0.42, 0.25], colB: [1.0, 0.92, 0.75] },
  { h: 1_800_000, grosor: 900_000, escala: 7_000_000, velocidad: 0.015, alfa: 0.38, fibras: 1, suma: false, colA: [0.32, 0.1, 0.08], colB: [1.0, 0.5, 0.55] },
  { h: 3_500_000, grosor: 1_500_000, escala: 16_000_000, velocidad: 0.008, alfa: 0.18, fibras: 0.6, suma: true, colA: [0.4, 0.12, 0.16], colB: [1.0, 0.55, 0.6] },
] as const;

export class SolRegion {
  readonly root = new THREE.Group();
  private readonly t = { value: 0 };
  private readonly foto: THREE.Mesh;
  private readonly fotoU: Record<string, THREE.IUniform>;
  private readonly velos: { mesh: THREE.Mesh; u: Record<string, THREE.IUniform>; h: number; grosor: number }[] = [];
  private readonly cielo: THREE.Mesh;
  private readonly cieloU: Record<string, THREE.IUniform>;
  private readonly espiculas: THREE.InstancedMesh;
  private readonly espiU: Record<string, THREE.IUniform>;
  private readonly bucles: THREE.Mesh;
  private readonly bucleU: Record<string, THREE.IUniform>;
  private readonly lluvia: THREE.InstancedMesh;
  private readonly curvasLluvia: THREE.CatmullRomCurve3[] = [];
  private readonly ESPI_N = 80;
  private readonly ESPI_S = 1_200_000;
  /** Cuánto lleva la fulguración en curso (0–1 su ciclo) y su brillo. */
  fulguracion = 0;
  private readonly tmp = new THREE.Vector3();
  private readonly mtx = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();

  constructor() {
    const uR = { value: R };
    const spots = { value: MANCHAS.map((m) => new THREE.Vector4(m.x, m.z, m.umbra, m.penumbra)) };
    // The photosphere: a unit disc (finer near its centre), stretched to the horizon each frame.
    const disco = new THREE.BufferGeometry();
    const NA = 160, NR = 110;
    const pos: number[] = [0, 0, 0];
    const idx: number[] = [];
    for (let j = 1; j <= NR; j++) {
      const r = (j / NR) ** 2.2;
      for (let i = 0; i < NA; i++) pos.push(Math.cos((i / NA) * Math.PI * 2) * r, 0, Math.sin((i / NA) * Math.PI * 2) * r);
    }
    for (let i = 0; i < NA; i++) idx.push(0, 1 + ((i + 1) % NA), 1 + i);
    for (let j = 1; j < NR; j++)
      for (let i = 0; i < NA; i++) {
        const a = 1 + (j - 1) * NA + i, b = 1 + (j - 1) * NA + ((i + 1) % NA), c = 1 + j * NA + i, d = 1 + j * NA + ((i + 1) % NA);
        idx.push(a, b, c, b, d, c);
      }
    disco.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    disco.setIndex(idx);
    this.fotoU = {
      uR,
      uT: this.t,
      uCell: { value: GRANULO.anchoM },
      uLife: { value: GRANULO.vidaDibujoS },
      uSpots: spots,
      uCamXZ: { value: new THREE.Vector2() },
      uOff: { value: new THREE.Vector2() },
      uOy: { value: 0 },
      uRadio: { value: 1e7 },
      uRib: { value: new THREE.Vector4(LINEA_NEUTRA.x, LINEA_NEUTRA.z, LINEA_NEUTRA.dir.x, LINEA_NEUTRA.dir.z) },
      uFl: { value: new THREE.Vector3(0, 0, LINEA_NEUTRA.medioLargo) },
      // How high a granule's dome stands over its lanes (m); the real step is ~100–200 km, drawn a little more.
      uRelieve: { value: 120_000 },
    };
    this.foto = new THREE.Mesh(disco, new THREE.ShaderMaterial({ vertexShader: FOTO_VERT, fragmentShader: FOTO_FRAG, uniforms: this.fotoU }));
    this.foto.frustumCulled = false;
    // The veils over the surface (heights and colours in VELOS).
    for (const v of VELOS) {
      const u: Record<string, THREE.IUniform> = {
        uR,
        uT: this.t,
        uSpots: spots,
        uCamXZ: this.fotoU.uCamXZ!,
        uOff: this.fotoU.uOff!,
        uOy: this.fotoU.uOy!,
        uRadio: { value: 1e7 },
        uH: { value: v.h },
        uEsc: { value: v.escala },
        uVel: { value: v.velocidad },
        uAlfa: { value: v.alfa },
        uFibras: { value: v.fibras },
        uColA: { value: new THREE.Color(...v.colA) },
        uColB: { value: new THREE.Color(...v.colB) },
        uCerca: { value: 1 },
      };
      const mesh = new THREE.Mesh(
        disco,
        new THREE.ShaderMaterial({ vertexShader: VELO_VERT, fragmentShader: VELO_FRAG, uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: v.suma ? THREE.AdditiveBlending : THREE.NormalBlending }),
      );
      mesh.frustumCulled = false;
      mesh.renderOrder = 1;
      this.velos.push({ mesh, u, h: v.h, grosor: v.grosor });
    }

    this.cieloU = { uT: this.t, uDip: { value: 0 } };
    this.cielo = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ vertexShader: CIELO_VERT, fragmentShader: CIELO_FRAG, uniforms: this.cieloU, side: THREE.BackSide, depthWrite: false }));
    this.cielo.renderOrder = -10;
    this.cielo.frustumCulled = false;

    // The spicules: a grid of instances round the camera, each placed and animated in the GPU.
    const N = this.ESPI_N;
    const cil = new THREE.CylinderGeometry(0.35, 1, 1, 6, 4, true).translate(0, 0.5, 0);
    const ig = new THREE.InstancedBufferGeometry().copy(cil as unknown as THREE.InstancedBufferGeometry);
    const ids = new Float32Array(N * N * 2);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) ids.set([i, j], (i * N + j) * 2);
    ig.setAttribute("aIdx", new THREE.InstancedBufferAttribute(ids, 2));
    ig.instanceCount = N * N;
    this.espiU = { uR, uT: this.t, uSpots: spots, uCell0: { value: new THREE.Vector2() }, uOffC: { value: new THREE.Vector2() }, uOy: { value: 0 }, uS: { value: this.ESPI_S }, uMitad: { value: N / 2 } };
    this.espiculas = new THREE.InstancedMesh(
      ig,
      new THREE.ShaderMaterial({ vertexShader: ESPI_VERT, fragmentShader: ESPI_FRAG, uniforms: this.espiU, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
      N * N,
    );
    this.espiculas.frustumCulled = false;
    this.espiculas.renderOrder = 3;

    // The coronal loops: from each + spot to the − spots near it; and the flare's arcade over the neutral line.
    const mas = MANCHAS.filter((m) => m.polaridad > 0), menos = MANCHAS.filter((m) => m.polaridad < 0);
    const geos: THREE.BufferGeometry[] = [];
    const maxLargo = BUCLES.largoKm.valor[1] * 1000 * 1.6;
    let n = 0;
    for (const a of mas)
      for (const b of [...menos].sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)).slice(0, 3)) {
        const sep = Math.hypot(b.x - a.x, b.z - a.z);
        if (sep > maxLargo) continue;
        const k = Math.max(2, Math.round(Math.min(a.penumbra, b.penumbra) / 2_500_000));
        for (let j = 0; j < k; j++) {
          n++;
          const pa = pieEn(a, n * 3.1), pb = pieEn(b, n * 5.7);
          const d = Math.hypot(pb.x - pa.x, pb.z - pa.z);
          const curva = curvaBucle(pa, pb, d * (0.35 + 0.25 * azar(n * 1.9)), d * 0.12 * (azar(n * 2.3) - 0.5));
          const tubo = 300_000 + 500_000 * azar(n * 7.7);
          const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curva), 64, tubo, 6, false);
          const c = g.attributes.position!.count;
          g.setAttribute("aFase", new THREE.Float32BufferAttribute(new Array(c).fill(azar(n)), 1));
          g.setAttribute("aArcada", new THREE.Float32BufferAttribute(new Array(c).fill(0), 1));
          geos.push(g);
          if (this.curvasLluvia.length < 10 && j === 0) this.curvasLluvia.push(new THREE.CatmullRomCurve3(curva));
        }
      }
    const L = LINEA_NEUTRA;
    for (let i = 0; i < 16; i++) {
      const s = (i / 15 - 0.5) * 2 * L.medioLargo * 0.7;
      const media = FULGURACION.separacionM * (0.75 + 0.25 * azar(i * 4.4));
      const cx = L.x + L.dir.x * s, cz = L.z + L.dir.z * s;
      const px = -L.dir.z, pz = L.dir.x;
      const curva = curvaBucle({ x: cx - px * media, z: cz - pz * media }, { x: cx + px * media, z: cz + pz * media }, media * 1.1, 0);
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curva), 32, 380_000, 6, false);
      const c = g.attributes.position!.count;
      g.setAttribute("aFase", new THREE.Float32BufferAttribute(new Array(c).fill(azar(i + 90)), 1));
      g.setAttribute("aArcada", new THREE.Float32BufferAttribute(new Array(c).fill(1), 1));
      geos.push(g);
    }
    const todo = mergeGeometries(geos)!;
    for (const g of geos) g.dispose();
    this.bucleU = { uT: this.t, uArcada: { value: 0 } };
    this.bucles = new THREE.Mesh(todo, new THREE.ShaderMaterial({ vertexShader: BUCLE_VERT, fragmentShader: BUCLE_FRAG, uniforms: this.bucleU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    this.bucles.frustumCulled = false;
    this.bucles.renderOrder = 5;

    // The coronal rain: cool drops (pink, hydrogen) sliding down some loops.
    this.lluvia = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff7a92, transparent: true, opacity: 0.9, depthWrite: false }), this.curvasLluvia.length * 6);
    this.lluvia.frustumCulled = false;
    this.lluvia.renderOrder = 6;
    this.root.add(this.cielo, this.foto, ...this.velos.map((v) => v.mesh), this.espiculas, this.bucles, this.lluvia);
  }

  /**
   * Cada fotograma: `t` el reloj, `origen` (mundo, m) el de las coordenadas de dibujo, `cam` la cámara en el mundo (x, z
   * en planta; y, la altura sobre la fotosfera) y `lejos` lo que alcanza a ver la cámara.
   */
  update(t: number, origen: THREE.Vector3, cam: { x: number; h: number; z: number }, camDibujo: THREE.Vector3): void {
    this.t.value = t;
    // The flare: rises fast, its ribbons draw apart, the arcade lights after it.
    const per = FULGURACION.periodoS.valor;
    const f = (t % per) / per;
    this.fulguracion = f;
    const sube = Math.min(1, f / 0.04), baja = Math.max(0, 1 - (f - 0.04) / 0.3);
    const brillo = f < 0.04 ? sube : baja;
    (this.fotoU.uFl!.value as THREE.Vector3).set(brillo, FULGURACION.separacionM * Math.min(1, f / 0.35) * 0.9 + 400_000, LINEA_NEUTRA.medioLargo);
    this.bucleU.uArcada!.value = Math.max(0, Math.min(1, (f - 0.05) / 0.08)) * Math.max(0, 1 - (f - 0.2) / 0.5);

    // The photosphere's disc under the camera, out to its real horizon (and a little past it).
    const alto = Math.max(1000, cam.h);
    const horizonte = Math.sqrt(2 * R * alto + alto * alto);
    this.fotoU.uRadio!.value = Math.min(3e9, horizonte * 1.15 + 5e6);
    (this.fotoU.uCamXZ!.value as THREE.Vector2).set(cam.x, cam.z);
    (this.fotoU.uOff!.value as THREE.Vector2).set(cam.x - origen.x, cam.z - origen.z);
    this.fotoU.uOy!.value = origen.y;
    // A veil fades as the camera crosses it, and from high up (where it would only veil the view).
    const alto0 = 1 - 0.7 * Math.min(1, Math.max(0, (cam.h - 1e7) / 4e7));
    for (const v of this.velos) {
      // Only from above (from below it would be a ceiling with an edge); its disc reaches its own horizon.
      v.mesh.visible = cam.h > v.h;
      const sobre = Math.max(1000, cam.h - v.h);
      v.u.uRadio!.value = Math.min(3e9, Math.sqrt(2 * R * sobre + sobre * sobre) * 1.15 + 5e6);
      v.u.uCerca!.value = Math.min(1, (cam.h - v.h) / v.grosor) * alto0;
    }
    // The sky round the camera; the horizon dips below level by acos(R / (R + h)).
    this.cielo.position.copy(camDibujo);
    this.cielo.scale.setScalar(2e9);
    this.cieloU.uDip!.value = Math.acos(R / (R + alto));
    // The spicules' grid, snapped to its spacing under the camera.
    const S = this.ESPI_S;
    const cx = Math.round(cam.x / S) * S, cz = Math.round(cam.z / S) * S;
    (this.espiU.uCell0!.value as THREE.Vector2).set(cx, cz);
    (this.espiU.uOffC!.value as THREE.Vector2).set(cx - origen.x, cz - origen.z);
    this.espiU.uOy!.value = origen.y;
    this.espiculas.visible = cam.h < 40_000_000;
    // The loops, in world metres, moved by the origin.
    this.bucles.position.set(-origen.x, -origen.y, -origen.z);
    // The rain: each drop slides from the top down one side of its loop (sped up to be seen).
    const v = LLUVIA.velocidadKmS.valor * 1000 * LLUVIA.aceleracionDibujo;
    const dir = new THREE.Vector3();
    this.curvasLluvia.forEach((c, i) => {
      const largo = c.getLength();
      for (let k = 0; k < 6; k++) {
        const s0 = ((t * v) / (largo / 2) + k / 6 + azar(i) ) % 1;
        const lado = k % 2;
        const u = lado ? 0.5 + s0 * 0.48 : 0.5 - s0 * 0.48;
        c.getPointAt(u, this.tmp);
        c.getTangentAt(u, dir);
        this.q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
        const a = LLUVIA.anchoKm.valor * 1000, l = LLUVIA.largoKm.valor * 1000;
        this.tmp.sub(origen);
        // A drop right in front of the eyes would fill the view: hide those closer than 5,000 km.
        const k0 = this.tmp.distanceTo(camDibujo) < 5e6 ? 0 : 1;
        this.mtx.compose(this.tmp, this.q, new THREE.Vector3(a * k0, a * k0, l * k0));
        this.lluvia.setMatrixAt(i * 6 + k, this.mtx);
      }
    });
    this.lluvia.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const v of this.velos) (v.mesh.material as THREE.Material).dispose();
    for (const m of [this.foto, this.cielo, this.espiculas, this.bucles, this.lluvia]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  }
}

/** Un punto del mundo (x, altura, z) en coordenadas de dibujo: sobre la esfera, menos el origen. */
export const aDibujo = (x: number, h: number, z: number, origen: THREE.Vector3, out = new THREE.Vector3()): THREE.Vector3 => out.set(x - origen.x, h - caida(Math.hypot(x, z)) - origen.y, z - origen.z);

/** Un punto del mundo en el mundo dibujado (sin restar origen): su altura, sobre la esfera curva. */
export const enMundo = (x: number, h: number, z: number, out = new THREE.Vector3()): THREE.Vector3 => out.set(x, h - caida(Math.hypot(x, z)), z);

