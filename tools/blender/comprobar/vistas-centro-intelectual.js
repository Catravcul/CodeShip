// The school's views beside its sheets (docs/design/referencias/centro-intelectual), for visor-edificio.html:
//   ?m=centro-intelectual&viste=centro-entrenamiento&vistas=vistas-centro-intelectual   then   comparar(V.quimica)
// caja: the sheet's crop in pixels at 1536 wide; the camera in the viewer's metres (x east, y up, z south).
const H = "centro-intelectual/";
const fov = (lente, c) => (2 * Math.atan((18 / lente) * ((c[3] - c[1]) / (c[2] - c[0]))) * 180) / Math.PI;
const P = (nombre, hoja, caja, mira, ojo, lente) => ({ nombre, hoja: H + hoja, caja, mira, ojo, fov: fov(lente, caja), nivel: 0 });
const O = (nombre, caja, dir, centro, alto) => ({ nombre, hoja: H + "01-volumetria", caja, orto: { dir, centro, alto }, nivel: 0 });
export const V = {
  general: { nombre: "Vista general", hoja: H + "vista-general-1", caja: [0, 0, 1536, 1024], ojo: [-6, 44, 92], mira: [1, 19, 0], fov: 32, nivel: 0 },
  frontal: O("Alzado frontal", [5, 470, 335, 672], [0, 0, 1], [-2, 23.3, 0], 52),
  derecha: O("Alzado lateral derecho", [335, 470, 570, 672], [1, 0, 0], [-2, 23.3, 0], 52),
  posterior: O("Alzado posterior", [570, 470, 866, 672], [0, 0, -1], [-2, 23.3, 0], 52),
  izquierda: O("Alzado lateral izquierdo", [866, 470, 1095, 672], [-1, 0, 0], [-2, 23.3, 0], 52),
  superior: O("Planta", [28, 758, 318, 968], [0, 1, 0], [0, 0, -3], 60),
  arbol: P("Árbol central", "02-arbol-central", [5, 47, 635, 507], [0, 21, 0], [0, 17, 78], 36),
  rampas: P("Rampas", "07-rampas", [5, 47, 713, 440], [0, 12, 0], [22, 15, 34], 28),
  acceso: P("Acceso desde el suelo", "07-rampas", [5, 465, 381, 699], [-1.5, 3.6, 24.6], [-5, 3.2, 45], 30),
  puentes: P("Puentes", "08-puentes", [5, 47, 824, 349], [0, 14.1, 0], [-6, 20.2, 70], 30),
  recepcion: P("Recepción", "06-recepcion", [182, 48, 706, 390], [0, 8.0, 5], [-10, 12.6, 25], 34),
  quimica: P("Química", "09-quimica", [12, 688, 520, 950], [-22, 12.6, 9], [-15.2, 13.5, 13.6], 19),
  fisica: P("Física e ingeniería", "12-mecanica", [10, 638, 430, 866], [25.5, 14.6, 7], [17.2, 15.6, 9.5], 19),
  biologia: P("Biología", "11-biologia", [711, 56, 1536, 366], [-19, 23.4, -3.4], [-12.4, 25.0, -0.8], 15),
  biblioteca: P("Biblioteca", "13-biblioteca", [10, 612, 398, 818], [17.6, 25.8, -6], [13.2, 25.2, 1.2], 18),
  observatorio_fuera: P("Observatorio por fuera", "15-observatorio", [5, 47, 708, 349], [2, 41.2, -6], [-14, 42.2, 14], 30),
  observatorio: P("Observatorio", "16-telescopio", [0, 56, 744, 364], [3.4, 40.6, -5.0], [-2.4, 39.4, -6.8], 15),
};
// The savanna's people at their places in the school during the day's work (gente-escuela.ts, as the game puts them).
// Those without a Blender model yet (public/modelos/personas) are left out.
import { GENTE } from "./gente-escuela.js";
const MODELO = { jefeconstruccion: "tote" };
const CON_MODELO = new Set("domenica nevaeh kushal linduarda lizmibet tote sadhguru andrea goluis gohageneis irosene panterilia nesvitor amykhuz karen alicita ducristin josedrilo maite shalva adaguchi lale ivelyna malena julian neo gallarle luciana".split(" "));
const gente = (area) => (GENTE[area] ?? []).map(([n, x, y, z, a]) => [MODELO[n.toLowerCase()] ?? n.toLowerCase(), x, y, z, a]).filter(([id]) => CON_MODELO.has(id));
for (const k of ["quimica", "fisica", "biologia", "biblioteca", "observatorio"]) V[k].personas = gente(k);
V.observatorio_fuera.personas = gente("observatorio");
V.observatorio.noche = true;
window.V = V;
