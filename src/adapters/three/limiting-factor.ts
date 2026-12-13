import * as THREE from "three";
import { LIMITING_FACTOR as LF } from "@modules/aerial-sanctuary/data/fondo-hadal";

/**
 * EL DSV LIMITING FACTOR (Triton 36000/2; D123, T96), dibujado de sus medidas reales (data/fondo-hadal.ts, Wikipedia
 * «DSV Limiting Factor»): 4,6 m de ancho (su eje largo va de lado: los ojos de buey miran por el lado corto), 1,9 m de
 * fondo y 3,7 m de alto; la esfera de titanio de 1,5 m por dentro abajo y delante con sus tres ojos de buey y uno debajo,
 * el carenado blanco de espuma sintáctica encima, los propulsores en grupos a cada extremo, los patines, el brazo
 * manipulador a estribor y los diez focos LED. Mira hacia −z. Los colores del carenado y los detalles, nuestros.
 */
export interface LimitingFactorModel {
  readonly group: THREE.Group;
  /** Los focos (conos de luz que dispersa el agua): se apagan con `luces(false)`. */
  luces(on: boolean): void;
}

export function limitingFactor(conLuces = false): LimitingFactorModel {
  const g = new THREE.Group();
  g.name = "limiting-factor";
  const blanco = new THREE.MeshStandardMaterial({ color: 0xeef0ec, roughness: 0.7 });
  const titanio = new THREE.MeshStandardMaterial({ color: 0x8c9096, metalness: 0.7, roughness: 0.35 });
  const negro = new THREE.MeshStandardMaterial({ color: 0x14181c, metalness: 0.2, roughness: 0.3 });
  const naranja = new THREE.MeshStandardMaterial({ color: 0xe07a20, roughness: 0.6 });
  const led = new THREE.MeshBasicMaterial({ color: 0xfff6e0 });
  const w = LF.largo;
  const d = LF.ancho;
  const h = LF.alto;
  // El carenado: un bloque alto y redondeado por arriba (espuma sintáctica), sobre la esfera.
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, h * 0.62, d * 0.9), blanco);
  cuerpo.position.set(0, h * 0.62, 0.05);
  g.add(cuerpo);
  const lomo = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.45, d * 0.45, w * 0.72, 16, 1, false, 0, Math.PI), blanco);
  lomo.rotation.z = Math.PI / 2;
  lomo.position.set(0, h * 0.93, 0.05);
  g.add(lomo);
  // Una franja naranja de cada lado (para verlo de lejos).
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, d * 0.92), naranja);
    f.position.set((s * w * 0.72) / 2, h * 0.75, 0.05);
    g.add(f);
  }
  // La esfera de titanio de los dos tripulantes, abajo y delante, con sus ojos de buey.
  const R = LF.esferaR + 0.09;
  const esfera = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 16), titanio);
  esfera.position.set(0, R + 0.35, -d * 0.18);
  g.add(esfera);
  for (const a of [-0.55, 0, 0.55]) {
    const ojo = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), negro);
    const dir = new THREE.Vector3(Math.sin(a), 0.05, -Math.cos(a)).normalize();
    ojo.position.copy(esfera.position).addScaledVector(dir, R + 0.01);
    ojo.lookAt(ojo.position.clone().add(dir));
    g.add(ojo);
  }
  // Los grupos de propulsores, a cada extremo del eje largo.
  for (const s of [-1, 1]) {
    for (const y of [0.6, 1.6, 2.6]) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 12, 1, true), negro);
      t.rotation.z = Math.PI / 2;
      t.position.set(s * (w / 2 - 0.25), y, 0);
      g.add(t);
    }
    const marco = new THREE.Mesh(new THREE.BoxGeometry(0.08, h * 0.8, 0.12), titanio);
    marco.position.set(s * (w / 2 - 0.5), h * 0.45, 0);
    g.add(marco);
  }
  // Los patines.
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.1, 0.14), titanio);
    p.position.set(0, 0.05, s * d * 0.4);
    g.add(p);
    for (const x of [-1.2, 1.2]) {
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.08), titanio);
      pata.position.set(x, 0.25, s * d * 0.4);
      g.add(pata);
    }
  }
  // El brazo manipulador a estribor (su derecha: mirando a −z, +x).
  const brazo = new THREE.Group();
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.7), titanio);
  b1.position.z = -0.35;
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), titanio);
  b2.position.set(0, -0.25, -0.7);
  brazo.add(b1, b2);
  brazo.position.set(0.9, 0.9, -d * 0.4);
  g.add(brazo);
  // Los diez focos LED en una barra delante y arriba, y en los costados.
  const focos: THREE.SpotLight[] = [];
  const conos: THREE.Mesh[] = [];
  const posFocos: [number, number][] = [[-1.4, 1.2], [-0.7, 1.3], [0, 1.35], [0.7, 1.3], [1.4, 1.2], [-1.6, 2.4], [-0.8, 2.5], [0, 2.55], [0.8, 2.5], [1.6, 2.4]];
  for (const [x, y] of posFocos) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.06), led);
    p.position.set(x, y, -d * 0.48);
    g.add(p);
  }
  if (conLuces) {
    // Dos grupos de luz (los diez paneles, juntos): conos hacia delante y abajo, que el agua apaga a ~40 m.
    for (const x of [-1, 1]) {
      const l = new THREE.SpotLight(0xe8f2ff, 200, 60, 0.42, 0.5, 1.5);
      l.position.set(x * 1.1, 1.8, -d * 0.5);
      l.target.position.set(x * 5, -12, -30);
      g.add(l, l.target);
      focos.push(l);
      // El cono que se ve en el agua: la luz que dispersan las partículas (aditivo, más tenue lejos).
      const largo = 34;
      const geo = new THREE.ConeGeometry(Math.tan(0.42) * largo, largo, 24, 1, true);
      geo.translate(0, -largo / 2, 0);
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { largo: { value: largo } },
        vertexShader: "varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform float largo; varying float vY; void main(){ float k = clamp(1.0 + vY / largo, 0.0, 1.0); gl_FragColor = vec4(0.55, 0.7, 0.85, 0.11 * k * k); }",
      });
      const cono = new THREE.Mesh(geo, mat);
      cono.position.copy(l.position);
      cono.lookAt(l.target.position);
      cono.rotateX(-Math.PI / 2);
      cono.renderOrder = 5;
      g.add(cono);
      conos.push(cono);
    }
  }
  return {
    group: g,
    luces(on: boolean) {
      for (const l of focos) l.visible = on;
      for (const c of conos) c.visible = on;
    },
  };
}
