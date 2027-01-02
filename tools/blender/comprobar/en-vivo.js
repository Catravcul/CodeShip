// Tries poses on a dragon in the running game, before writing any in its code. Paste it whole in the console (or run it
// with the browser pane's JavaScript tool) with the scene open under ?prueba=1. Debug only: nothing here ships.
//   banco.vista({ vuelta: 0, cabeceo: 0.5, escala: 1, pliegue: 1 })   freeze it and look at it (rad; pliegue null: its own)
//   banco.batida()                          freeze it at the top of its beat
//   banco.poner({ muslo_del: [["x", -0.03], ["z", -0.72]] })          try turns (right side; the left is mirrored)
//   banco.resolver([["ala_brazo", [2.15, 3.65, 3.1], [2.35, 1.05, -1.55], "zy", 1.3], …])   find the turns (parents first)
//   banco.donde("ala_mano_der")             where a joint is, in the model's frame (x side, y up, z forward)
//   banco.soltar()                          back to its own flight
// `encuadrar` puts the camera in front of the dragon where it is now; `origen`, the Blender script's ORIGEN (f, u).
window.crearBanco = (d, encuadrar, origen = [2.0, 1.6]) => {
  const proto = Object.getPrototypeOf(d);
  const V = d.root.position.constructor;
  const E = d.root.rotation.constructor;
  const ejes = { x: new V(1, 0, 0), y: new V(0, 1, 0), z: new V(0, 0, 1) };
  const modelo = d.cuerpo.children.find((c) => c.type !== "Mesh" && c.children.length);
  const escala0 = d.root.scale.clone();
  const b = { t: d.ultimo, giros: {}, v: { vuelta: 0, cabeceo: 0, escala: 1, pliegue: null } };
  const local = (n, l) => modelo.worldToLocal(d.huesos.get(n).b.localToWorld(l.clone()));
  const redondo = (v) => v.toArray().map((x) => +x.toFixed(2));
  const fotograma = () => new Promise((r) => setTimeout(r, 400));
  // The angle that shows its tail to the camera: vuelta 0 = from behind, Math.PI = facing you.
  let frente = 0;
  const mirarlo = async () => {
    await fotograma();
    encuadrar();
    await fotograma();
    const c = d.cabezaEn();
    frente = Math.atan2(-c.x, -c.z) + Math.PI;
    await fotograma();
  };

  d.girar = function (n, ...g) {
    const mio = b.giros[n.replace(/_(der|izq)$/, "")];
    if (!mio) return proto.girar.call(d, n, ...g);
    const s = n.endsWith("_izq") ? -1 : 1;
    // About X both sides turn alike; about Y and Z the left is the mirror.
    return proto.girar.call(d, n, ...mio.map(([e, a]) => [ejes[e], e === "x" ? a : s * a]));
  };
  d.update = function (_reloj, sol, ojo) {
    d.root.scale.copy(escala0);
    proto.update.call(d, b.t, sol, ojo);
    if (b.v.pliegue !== null) d.pose(b.t, { ...d.estado, pliegue: b.v.pliegue });
    d.root.quaternion.setFromEuler(new E(b.v.cabeceo, frente + b.v.vuelta, 0, "YXZ"));
    d.root.scale.copy(escala0).multiplyScalar(b.v.escala);
    d.root.updateMatrixWorld(true);
  };

  b.vista = async (v = {}) => { Object.assign(b.v, v); await fotograma(); return { ...b.v }; };
  b.poner = async (g) => { Object.assign(b.giros, g); await fotograma(); return Object.keys(b.giros); };
  b.batida = async () => {
    const T = 1 / d.ronda.aleteoHz;
    let alto = -9;
    let t = b.t;
    for (let q = b.t; q < b.t + 12 * T; q += T / 24) {
      proto.update.call(d, q);
      const e = d.estado;
      if (e.aleteando && e.pliegue === 0 && e.alas > alto) [alto, t] = [e.alas, q];
    }
    b.t = t;
    await mirarlo();
    return { t, alas: alto };
  };
  b.donde = (n) => { d.root.updateMatrixWorld(true); return redondo(local(n, new V())); };
  b.soltar = () => { delete d.girar; delete d.update; d.root.scale.copy(escala0); };
  /**
   * For each [bone, its end at rest (f, u, s of the Blender script), where the end should point (x, y, z of the model's
   * frame), its two axes outermost last, the most it may turn (rad)]: the two angles that aim it there, the smallest
   * that do. In order from the root of the limb to its tip, since each is solved on the pose of the ones before it.
   */
  b.resolver = async (lista) => {
    for (const h of d.huesos.values()) h.b.quaternion.copy(h.q0);
    d.root.updateMatrixWorld(true);
    const puntas = lista.map(([n, [f, u, s]]) => d.huesos.get(n + "_der").b.worldToLocal(modelo.localToWorld(new V(s, u - origen[1], f - origen[0]))));
    const res = {};
    lista.forEach(([n, , meta, ej, tope = 1.1], i) => {
      const hueso = n + "_der";
      const raiz = local(hueso, new V());
      const rumbo = new V(...meta).sub(raiz).normalize();
      const pon = (a) => {
        proto.girar.call(d, hueso, [ejes[ej[0]], a[0]], [ejes[ej[1]], a[1]]);
        d.huesos.get(hueso).b.updateMatrixWorld(true);
      };
      const coste = (a) => {
        pon(a);
        const error = local(hueso, puntas[i]).sub(raiz).normalize().distanceTo(rumbo);
        const pasado = a.reduce((t, x) => t + Math.max(0, Math.abs(x) - tope), 0);
        return error + 0.03 * (Math.abs(a[0]) + Math.abs(a[1])) + 3 * pasado;
      };
      let mejor = [0, 0];
      let c = coste(mejor);
      const prueba = (a) => { const k = coste(a); if (k < c) [c, mejor] = [k, a]; };
      for (let p = -12; p <= 12; p++) for (let q = -12; q <= 12; q++) prueba([p * 0.22, q * 0.22]);
      for (let paso = 0.1; paso > 0.004; paso /= 2)
        for (let k = 0; k < 12; k++) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) prueba([mejor[0] + x * paso, mejor[1] + y * paso]);
      pon(mejor);
      const giro = mejor.map((x) => +x.toFixed(2));
      res[n] = { giros: [[ej[0], giro[0]], [ej[1], giro[1]]], coste: +c.toFixed(2), punta: redondo(local(hueso, puntas[i])) };
      b.giros[n] = res[n].giros;
    });
    await fotograma();
    return res;
  };
  b.listo = mirarlo();
  return b;
};
window.banco = window.crearBanco(window.codeshipPropia.prueba.dragon, () => window.codeshipPropia.ir("guardian"));
