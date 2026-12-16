import * as THREE from "three";

/** T117 (D158): un disco suave (el centro opaco, el borde transparente): cada punto se ve redondo, no un cuadrado. */
let disco: THREE.CanvasTexture | undefined;
function texturaDisco(): THREE.CanvasTexture {
  if (disco) return disco;
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(255,255,255,0.85)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  disco = new THREE.CanvasTexture(c);
  return disco;
}
/**
 * T117 (D158): las motas (el plancton, la nieve marina) como puntos redondos con atenuación por distancia
 * (`sizeAttenuation`: `size` en metros) y, cerca de la cámara, nunca más de `maxPx` píxeles.
 */
export function puntosRedondos(o: THREE.PointsMaterialParameters, maxPx: number): THREE.PointsMaterial {
  const m = new THREE.PointsMaterial({ ...o, map: texturaDisco(), transparent: true, depthWrite: false, sizeAttenuation: true, alphaTest: 0.02 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.maxPx = { value: maxPx };
    sh.vertexShader = sh.vertexShader.replace("uniform float size;", "uniform float size;\nuniform float maxPx;").replace("#include <fog_vertex>", "#include <fog_vertex>\n\tgl_PointSize = min(gl_PointSize, maxPx);");
  };
  return m;
}
