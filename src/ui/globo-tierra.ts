import type { MapView } from "./map-window-model";

const VERTICE = `attribute vec2 p; varying vec2 q; void main() { q = p; gl_Position = vec4(p, 0.0, 1.0); }`;
/**
 * One square, one sphere: each pixel is taken back to its latitude and longitude, undoing `orbitProjector`
 * (map-window-model.ts), and lit a little from the upper left, with the blue air at the rim.
 */
const FRAGMENTO = `precision highp float;
varying vec2 q; uniform sampler2D mapa; uniform vec4 giro; uniform float px;
void main() {
  float r = length(q);
  float borde = 1.0 - smoothstep(1.0 - px, 1.0, r);
  if (borde <= 0.0) discard;
  float d = sqrt(max(0.0, 1.0 - r * r));
  float zr = d * giro.w - q.y * giro.z;
  vec3 v = vec3(q.x * giro.y + zr * giro.x, q.y * giro.w + d * giro.z, zr * giro.y - q.x * giro.x);
  vec2 uv = vec2(atan(-v.z, v.x) / 6.2831853 + 0.5, 0.5 - asin(clamp(v.y, -1.0, 1.0)) / 3.1415927);
  vec3 c = pow(texture2D(mapa, uv).rgb, vec3(0.74)) * 1.08 + vec3(0.0, 0.015, 0.045);
  float luz = 0.62 + 0.5 * max(0.0, dot(vec3(q, d), normalize(vec3(-0.45, 0.5, 0.8))));
  float aire = pow(1.0 - d, 3.0);
  gl_FragColor = vec4(mix(c * luz, vec3(0.35, 0.72, 1.0), aire * 0.8) * borde, borde);
}`;

/**
 * LA TIERRA DEL MAPAMUNDI (start-screen.ts; Berón 2026-12-26, docs/design/referencias/menus/mapa-del-mundo.jpg): la
 * esfera con la imagen real de la NASA (Blue Marble, dominio público), en WebGL sin Three.js, que esta página no carga.
 * Se pinta en su propio lienzo y se copia al del mapa. Mientras la imagen no ha llegado, o sin WebGL, `pintar` devuelve
 * `false` y el mapa dibuja su silueta de siempre.
 */
export class GloboTierra {
  private readonly lienzo = document.createElement("canvas");
  private readonly gl: WebGLRenderingContext | null;
  private readonly giro: WebGLUniformLocation | null = null;
  private readonly px: WebGLUniformLocation | null = null;
  private lista = false;

  constructor(imagen: { readonly avif: string; readonly webp: string }, alCargar: () => void) {
    const gl = (this.gl = this.lienzo.getContext("webgl", { premultipliedAlpha: true, preserveDrawingBuffer: true }));
    if (!gl) return;
    const programa = gl.createProgram()!;
    for (const [tipo, texto] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, texto);
      gl.compileShader(s);
      gl.attachShader(programa, s);
    }
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return;
    gl.useProgram(programa);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(programa, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    this.giro = gl.getUniformLocation(programa, "giro");
    this.px = gl.getUniformLocation(programa, "px");
    const img = new Image();
    img.onload = () => {
      if (gl.isContextLost()) return;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      // No mipmaps: they would draw a seam at the 180° meridian.
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      this.lista = true;
      alCargar();
    };
    // A browser without AVIF asks for the other.
    img.onerror = () => {
      img.onerror = null;
      img.src = imagen.webp;
    };
    img.src = imagen.avif;
  }

  /** Paints the globe on `g`, its centre at (cx, cy) with radius `R` (CSS px); says whether it could. */
  pintar(g: CanvasRenderingContext2D, cx: number, cy: number, R: number, view: Pick<MapView, "yaw" | "elevation">): boolean {
    const gl = this.gl;
    if (!gl || !this.lista || gl.isContextLost()) return false;
    const lado = Math.min(1600, Math.max(2, Math.round(2 * R * Math.min(window.devicePixelRatio || 1, 2))));
    if (this.lienzo.width !== lado) this.lienzo.width = this.lienzo.height = lado;
    gl.viewport(0, 0, lado, lado);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(this.giro, Math.sin(view.yaw), Math.cos(view.yaw), Math.sin(view.elevation), Math.cos(view.elevation));
    gl.uniform1f(this.px, 3 / lado);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    g.drawImage(this.lienzo, cx - R, cy - R, 2 * R, 2 * R);
    return true;
  }

  /** Frees its context: the game that starts needs its own. */
  cerrar(): void {
    this.lista = false;
    this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
