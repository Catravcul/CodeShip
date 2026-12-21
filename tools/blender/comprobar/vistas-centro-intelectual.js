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
  biblioteca: P("Biblioteca", "13-biblioteca", [10, 612, 398, 818], [17.6, 24.2, -6], [13.2, 25.2, 1.2], 18),
  observatorio_fuera: P("Observatorio por fuera", "15-observatorio", [5, 47, 708, 349], [2, 41.2, -6], [-14, 42.2, 14], 30),
  observatorio: P("Observatorio", "16-telescopio", [0, 56, 744, 364], [3.4, 40.6, -5.0], [-2.4, 39.4, -6.8], 15),
};
// People in each room, where the sheets draw them: around the room's middle (cx, cy) at deck height z,
// [id, distance, plan angle, facing relative to looking at the middle].
const sala = (cx, cy, z, gente) => gente.map(([id, d, a, g = 0]) => {
  const r = (a * Math.PI) / 180;
  return [id, cx + d * Math.cos(r), cy + d * Math.sin(r), z, a + 180 + g];
});
V.quimica.personas = sala(-22, -9, 11.2, [["lizmibet", 5.4, -51, -99], ["andrea", 6.6, 150, 180], ["karen", 6.6, 172, 180], ["maite", 6.4, 196, 180], ["luciana", 4.1, 120, 0]]);
V.fisica.personas = sala(25, -7, 13.2, [["julian", 3.6, 40, -10], ["neo", 6.6, 80, 180], ["kushal", 6.6, 110, 180], ["malena", 6.7, 135, 180]]);
V.biologia.personas = sala(-19, 3, 22.3, [["luciana", 3.4, 300, 140], ["ivelyna", 6.2, 170, 180], ["amykhuz", 6.4, 145, 180], ["domenica", 6.2, 195, 180]]);
V.biblioteca.personas = sala(17, 5, 22.9, [["andrea", 4.6, 300, 30], ["julian", 4.8, 205, 0], ["nevaeh", 5.3, 160, 0], ["maite", 6.4, 230, 0]]);
V.recepcion.personas = sala(0, 0, 6.5, [["lizmibet", 4.6, 300, 0], ["kushal", 7.0, 250, 0], ["karen", 8.6, 320, 60]]);
V.observatorio.personas = sala(2, 6, 29.1 + 8.2 - 6, []);
window.V = V;
