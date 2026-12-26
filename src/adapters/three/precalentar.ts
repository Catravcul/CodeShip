import * as THREE from "three";

/**
 * THE HALL'S SHADERS MADE WHILE THE GAME LOADS (T17, docs/design/rendimiento-nave.md): the hall inside the mountain is
 * hidden while she is on the islands, so its 29 shaders were compiled on its first frame there (a stall behind the
 * scene change, longer on a phone's first visit). This compiles them behind the game's loading screen (`compileAsync`:
 * in parallel where the browser has KHR_parallel_shader_compile). A shader is made for the lights that light it (their
 * kinds and number): `lights` are those lit in that place (the islands' lamps are not), so the shaders made now are the
 * very ones it draws with. Nothing is drawn differently.
 */
export function warmUp(renderer: THREE.WebGLRenderer, root: THREE.Object3D, camera: THREE.Camera, lights: readonly THREE.Light[], fog: THREE.Scene["fog"]): Promise<unknown> {
  const lit = new THREE.Scene();
  lit.fog = fog;
  for (const l of lights) lit.add(l.clone());
  return renderer.compileAsync(root, camera, lit).catch(() => undefined);
}
