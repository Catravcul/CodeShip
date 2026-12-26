import * as THREE from "three";
import { wrapAround, type Cloud, type Wind } from "@modules/nubes/domain/nubes";
import { ANTARTIDA, cieloAntartida, cieloKarakorum, cieloSobreLasNubes } from "@modules/nubes/data/nubes";
import { BIOME_ISLAND, MOUNTAIN } from "@modules/aerial-sanctuary/data/bioma-island";
import { heightAt } from "@modules/aerial-sanctuary/domain/mountain";

/**
 * THE CLOUDS, DRAWN (D8; docs/design/nubes.md): every puff of a sanctuary's sky is one instance of a single low ellipsoid
 * (an icosphere of 80 triangles), opaque and lit by the scene's own lights (day, dusk and night colour them with no work
 * here), so a whole sky is ONE draw call with no transparency. Their fog reaches further than the ground's
 * (`fogScale`): far clouds melt into the sky's colour at the horizon instead of vanishing where the sea does.
 * A layer that repeats (`wrap`) is moved round the camera by whole tiles and drifts with the wind.
 */
const KIND_COLOR: Readonly<Record<string, number>> = {
  // Altostratus: a grey-blue veil; the rest white (their grey comes from each puff's shade and the light).
  altoestrato: 0xd9dfe8,
};

export interface NubesOptions {
  /** The fog acts at this fraction of the real distance (1: the scene's fog as is). */
  readonly fogScale?: number;
  /**
   * The light a cloud scatters from the whole sky (emissive, times each puff's grey), at full daylight: a cloud is not a
   * stone, its shaded side is still bright. `update`'s `light` (0…1) dims it at night.
   */
  readonly glow?: number;
  /** A layer that repeats every 2·half m round the camera, moved by `drift` (m/s). */
  readonly wrap?: { readonly half: number; readonly drift: Wind };
}

export class Nubes {
  readonly mesh: THREE.InstancedMesh;
  private t = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q: THREE.Quaternion[] = [];
  private readonly s: THREE.Vector3[] = [];
  private readonly p = new THREE.Vector3();
  private readonly mat: THREE.MeshLambertMaterial;

  constructor(
    private readonly clouds: readonly Cloud[],
    private readonly o: NubesOptions = {},
  ) {
    const n = clouds.reduce((k, c) => k + c.puffs.length, 0);
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: o.glow ?? 0.4 });
    this.mat = mat;
    const k = o.fogScale ?? 1;
    mat.onBeforeCompile = (sh) => {
      // The sky's light is greyer under a cloud (each puff's shade), and the fog reaches k times as far.
      sh.fragmentShader = sh.fragmentShader.replace("vec3 totalEmissiveRadiance = emissive;", "vec3 totalEmissiveRadiance = emissive * vColor.rgb;").replace(
        "#include <fog_fragment>",
        `#ifdef USE_FOG
  float fogFactor = smoothstep( fogNear, fogFar, vFogDepth * ${k.toFixed(4)} );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,
      );
    };
    mat.customProgramCacheKey = () => `nubes-${k}`;
    // A low ellipsoid: 14 sides round (its outline from below), 6 rings: 140 triangles.
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 6), mat, n);
    this.mesh.name = "nubes";
    const col = new THREE.Color();
    let i = 0;
    for (const c of clouds) {
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.yaw ?? 0);
      for (const f of c.puffs) {
        this.q.push(q);
        this.s.push(new THREE.Vector3(f.sx, f.sy, f.sz));
        col.setHex(KIND_COLOR[c.kind] ?? 0xffffff).multiplyScalar(f.shade);
        this.mesh.setColorAt(i++, col);
      }
    }
    this.place(0, 0);
    if (o.wrap) this.mesh.frustumCulled = false;
    else this.mesh.computeBoundingSphere();
  }

  /** Each puff where its cloud is now (moved round (cx, cz) by whole tiles when the layer repeats). */
  private place(cx: number, cz: number): void {
    const w = this.o.wrap;
    let i = 0;
    for (const c of this.clouds) {
      const x = w ? wrapAround(c.x + w.drift.x * this.t, cx, w.half) : c.x;
      const z = w ? wrapAround(c.z + w.drift.z * this.t, cz, w.half) : c.z;
      for (const f of c.puffs) {
        this.p.set(x + f.dx, c.y + f.dy, z + f.dz);
        this.mesh.setMatrixAt(i, this.m.compose(this.p, this.q[i]!, this.s[i]!));
        i++;
      }
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  /** A repeating layer follows the camera and drifts; `light` (0…1, the sky's light now) dims their glow at night. */
  update(dt: number, camera: THREE.Camera, light = 1): void {
    this.mat.emissiveIntensity = (this.o.glow ?? 0.4) * light;
    if (!this.o.wrap) return;
    this.t += dt;
    this.place(camera.position.x, camera.position.z);
  }
}

/**
 * Sanctuary 1's sky (Antarctica): stratocumulus and altostratus in a tile that repeats round her and drifts; its fog
 * reaches 3× further than the ground's (the ground's ends at 1.4 km; the clouds melt into the sky by ~4 km).
 */
export const nubesS1 = (): Nubes => new Nubes(cieloAntartida(), { fogScale: 0.33, glow: 0.45, wrap: { half: ANTARTIDA.layers[0]!.half, drift: ANTARTIDA.drift } });

/**
 * Sanctuary 3's sky (the Karakoram): the island mountain's clouds, still, in the world (outside the mountain only); with
 * `sobre` (D62), also the floors' cumulus, the banks round the bases and the sea of clouds' lumps
 * (data/nubes.ts `cieloSobreLasNubes`): the same one draw call.
 */
export function nubesS3(sobre?: Parameters<typeof cieloSobreLasNubes>, karakorum = true): Nubes {
  const C = BIOME_ISLAND.centre.value;
  const m = MOUNTAIN.value;
  const ground = (x: number, z: number) => heightAt(m, x - C.x, z - C.z);
  const peak = { x: C.x + m.peak.x, z: C.z + m.peak.z };
  // D110 (T88): the kingdom of the clouds, at ~40 km, has no Karakoram clouds round a summit (the island's).
  return new Nubes([...(karakorum ? cieloKarakorum({ ...peak, y: ground(peak.x, peak.z) }, ground) : []), ...(sobre ? cieloSobreLasNubes(...sobre) : [])]);
}
