import { conNombre } from "@modules/personajes/application/jugadora";
import * as THREE from "three";

/** A floating label (sprite) with white text on a dark rounded plate, 0.32 m tall. */
export function textSign(texto: string): THREE.Sprite {
  const text = conNombre(texto);
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  const font = "bold 44px system-ui, sans-serif";
  ctx.font = font;
  c.width = Math.ceil(ctx.measureText(text).width) + 48;
  c.height = 72;
  ctx.font = font;
  ctx.fillStyle = "#0b2a36dd";
  ctx.beginPath();
  ctx.roundRect(0, 0, c.width, c.height, 18);
  ctx.fill();
  ctx.fillStyle = "#e6f6ff";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 24, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
  const h = 0.32;
  sprite.scale.set((h * c.width) / c.height, h, 1);
  return sprite;
}

const _p = new THREE.Vector3();
/**
 * T129 (D5 en vivo: el cartel de la planta no se leía de lejos): un cartel que, lejos, crece para no bajar de `minRad`
 * (rad) a la vista: de cerca, su alto de siempre (su escala al llamar); de lejos, unos 20 px de alto en el iPhone (el texto, ~11 px). Nuestro.
 */
export function cartelLegible(sprite: THREE.Sprite, minRad = 0.035): THREE.Sprite {
  const base = sprite.scale.clone();
  // Su escala en el mundo al ponerse en la escena (la de sus padres incluida): se mide en el primer dibujo.
  let padre = 0;
  sprite.frustumCulled = false;
  sprite.onBeforeRender = (_r, _s, camera) => {
    if (!padre) {
      sprite.scale.copy(base);
      sprite.updateMatrixWorld(true);
      padre = new THREE.Vector3().setFromMatrixScale(sprite.matrixWorld).y / base.y;
    }
    const d = camera.getWorldPosition(_p).distanceTo(sprite.getWorldPosition(new THREE.Vector3()));
    const k = Math.max(1, (d * Math.tan(minRad)) / (base.y * padre));
    sprite.scale.set(base.x * k, base.y * k, base.z);
    sprite.updateMatrixWorld(true);
  };
  return sprite;
}
