import type * as THREE from "three";

/**
 * WARMING A PLACE BEFORE SHE GOES IN (T17, docs/design/rendimiento-nave.md): the hall inside the mountain is hidden
 * while she is on the islands, so its shaders were compiled and its textures uploaded on its first frame, a stall of
 * seconds behind the loading screen. Once the game is drawn, this compiles them in the background
 * (`compileAsync`, with KHR_parallel_shader_compile where there is one) and then uploads its textures one at a time,
 * a few frames apart, so going in only shows the place. Nothing is drawn differently.
 */
export function warmUp(renderer: THREE.WebGLRenderer, root: THREE.Object3D, camera: THREE.Camera, scene: THREE.Scene, gapMs = 120): void {
  const textures = new Set<THREE.Texture>();
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    for (const mat of m ? (Array.isArray(m) ? m : [m]) : [])
      for (const v of Object.values(mat)) if (v && (v as THREE.Texture).isTexture) textures.add(v as THREE.Texture);
  });
  const queue = [...textures];
  const next = () => {
    const t = queue.shift();
    if (!t) return;
    renderer.initTexture(t);
    setTimeout(next, gapMs);
  };
  renderer
    .compileAsync(root, camera, scene)
    .catch(() => undefined)
    .then(() => setTimeout(next, gapMs));
}
