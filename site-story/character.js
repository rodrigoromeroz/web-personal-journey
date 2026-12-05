// Personaje: Rodrigo estilizado, paramétrico por edad (15 → 22), con mochila que se llena.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RED, AMBER, mat, mesh, glow } from "./util.js";

export function makeCharacter() {
  const root = new THREE.Group();      // posición en el mundo
  const body = new THREE.Group();      // escala por edad
  root.add(body);

  const skin = new THREE.MeshStandardMaterial({ color: 0xdca27c, roughness: 0.5, emissive: 0x8a4a2a, emissiveIntensity: 0.42 });   // algo de luz propia: la cara no se queda negra a contraluz
  const tee = mat(0xf2efea, { roughness: 0.85 });
  const pants = mat(0x6f6a66, { roughness: 0.9 });
  const white = mat(0xffffff, { roughness: 0.6 });
  const hairM = mat(0x5a3820, { roughness: 0.5, emissive: 0x2a1408, emissiveIntensity: 0.35 });
  const darkM = mat(0x1a1210, { roughness: 0.4 });
  const packM = mat(RED, { roughness: 0.55 });
  const packTrim = mat(AMBER, { roughness: 0.5 });

  // Referencia (2026-11-30): render tipo Pixar de Rodrigo adolescente. Esbelto, piernas largas,
  // camiseta blanca oversize, vaquero gris, zapatillas blancas, pelo castaño despeinado hacia delante.
  // Piernas (pivote en la cadera). Mira hacia +x; los lados son ±z.
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(0, 0.92, side * 0.1);
    const l = mesh(new THREE.CapsuleGeometry(0.08, 0.64, 6, 14), pants); l.position.y = -0.41; leg.add(l);
    const cuff = mesh(new THREE.CylinderGeometry(0.086, 0.09, 0.07, 14), pants); cuff.position.y = -0.76; leg.add(cuff);
    const shoe = mesh(new RoundedBoxGeometry(0.31, 0.12, 0.15, 5, 0.055), white); shoe.position.set(0.07, -0.835, 0); leg.add(shoe);
    const toe = mesh(new THREE.SphereGeometry(0.075, 14, 10), white); toe.scale.set(1.2, 0.8, 0.98); toe.position.set(0.17, -0.83, 0); leg.add(toe);
    const sole = mesh(new RoundedBoxGeometry(0.33, 0.04, 0.16, 3, 0.018), mat(0xe4ddcf)); sole.position.set(0.075, -0.9, 0); leg.add(sole);
    body.add(leg); legs.push(leg);
  }

  const hips = mesh(new THREE.SphereGeometry(0.17, 16, 12), pants); hips.scale.set(0.85, 0.7, 1.1); hips.position.y = 0.95; body.add(hips);

  // Tronco + cabeza en un grupo para inclinar.
  const upper = new THREE.Group(); upper.position.y = 0.96; body.add(upper);
  const torso = mesh(new THREE.CapsuleGeometry(0.19, 0.3, 8, 18), tee); torso.scale.set(0.8, 1, 1.22); torso.position.y = 0.27; upper.add(torso);
  const hem = mesh(new THREE.CylinderGeometry(0.19, 0.215, 0.3, 20), tee); hem.scale.set(0.8, 1, 1.2); hem.position.y = 0.02; upper.add(hem);   // camiseta larga y suelta

  const arms = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(0, 0.47, side * 0.275);
    const sleeve = mesh(new THREE.CapsuleGeometry(0.078, 0.17, 6, 12), tee); sleeve.position.y = -0.1; arm.add(sleeve);   // manga caída y ancha
    const fore = mesh(new THREE.CapsuleGeometry(0.05, 0.36, 6, 12), skin); fore.position.y = -0.36; arm.add(fore);
    const hand = mesh(new THREE.SphereGeometry(0.058, 12, 10), skin); hand.scale.set(0.8, 1.15, 0.7); hand.position.y = -0.6; arm.add(hand);
    arm.rotation.x = side * -0.12;
    upper.add(arm); arms.push(arm);
  }

  const neck = mesh(new THREE.CylinderGeometry(0.058, 0.07, 0.16, 12), skin); neck.position.y = 0.63; upper.add(neck);

  const head = new THREE.Group(); head.position.y = 0.87; upper.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.2, 28, 22), skin); skull.scale.set(0.97, 1.16, 0.9); skull.position.y = -0.015; head.add(skull);   // una sola pieza: sin costuras en la cara
  const iris = mat(0x5a3418, { roughness: 0.3 });
  for (const side of [-1, 1]) {
    const ear = mesh(new THREE.SphereGeometry(0.045, 10, 8), skin); ear.scale.set(0.55, 1, 0.45); ear.position.set(-0.01, -0.01, side * 0.182); head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), white); eye.scale.set(0.5, 1, 1.1); eye.position.set(0.165, 0.035, side * 0.07); head.add(eye);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), iris); ir.scale.x = 0.5; ir.position.set(0.181, 0.035, side * 0.069); head.add(ir);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), darkM); pupil.position.set(0.19, 0.035, side * 0.069); head.add(pupil);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.07, 4, 8), hairM); brow.rotation.x = Math.PI / 2 + side * 0.2; brow.position.set(0.176, 0.095, side * 0.073); head.add(brow);   // cejas gruesas
  }
  const nose = mesh(new THREE.SphereGeometry(0.03, 10, 8), skin); nose.scale.set(1.1, 1.1, 0.9); nose.position.set(0.2, -0.03, 0); head.add(nose);
  const smileHolder = new THREE.Group(); smileHolder.rotation.y = Math.PI / 2; smileHolder.position.set(0.172, -0.075, 0);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 8, 16, Math.PI * 0.7), white); smile.rotation.z = Math.PI * 1.1; smile.scale.z = 0.6; smileHolder.add(smile);   // sonrisa abierta
  head.add(smileHolder);

  // Pelo: castaño oscuro, con volumen, despeinado y echado hacia delante en mechones.
  const hair = new THREE.Group(); head.add(hair);
  const capHolder = new THREE.Group(); capHolder.rotation.z = 0.34;
  const cap = mesh(new THREE.SphereGeometry(0.212, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), hairM); cap.scale.set(0.99, 1.16, 0.96); cap.position.y = 0.01; capHolder.add(cap);
  hair.add(capHolder);
  // [x, y, z, radio, largo, giro Z (punta arriba/abajo), giro Y (hacia qué lado)]
  const tufts = [
    [-0.15, -0.02, 0, 0.12, 1.0, 1.4, 0], [-0.13, 0.1, 0.07, 0.085, 1.4, 0.7, 0.4], [-0.13, 0.1, -0.07, 0.085, 1.4, 0.7, -0.4],   // nuca
    [-0.04, 0.2, 0.06, 0.075, 1.7, 0.25, 0.3], [-0.04, 0.21, -0.05, 0.075, 1.7, 0.3, -0.25], [-0.07, 0.19, 0, 0.08, 1.6, 0.5, 0],  // coronilla
    [0.06, 0.225, -0.07, 0.066, 1.9, -0.05, -0.35], [0.06, 0.24, 0.0, 0.07, 2.0, 0.12, 0.1], [0.06, 0.225, 0.075, 0.066, 1.9, -0.05, 0.4],   // tupé alto
    [0.02, 0.25, 0.03, 0.055, 1.8, 0.75, 0.8], [0.0, 0.245, -0.05, 0.05, 1.8, 0.9, -0.7], [0.1, 0.25, -0.02, 0.045, 1.7, 0.55, -0.2],        // mechones rebeldes
    [0.13, 0.2, -0.085, 0.055, 1.6, -0.3, -0.35], [0.15, 0.215, -0.03, 0.058, 1.6, -0.2, -0.1], [0.15, 0.215, 0.035, 0.058, 1.6, -0.25, 0.15], [0.13, 0.2, 0.09, 0.055, 1.6, -0.35, 0.4],  // flequillo
    [0.02, 0.1, 0.165, 0.06, 1.7, -0.5, 0.1], [0.02, 0.1, -0.165, 0.06, 1.7, -0.5, -0.1], [-0.07, 0.06, 0.16, 0.07, 1.4, 0.3, 0.2], [-0.07, 0.06, -0.16, 0.07, 1.4, 0.3, -0.2],  // laterales
  ];
  for (const [x, y, z, r, len, rz, ry] of tufts) {
    const holder = new THREE.Group(); holder.position.set(x, y, z); holder.rotation.y = -ry;
    const b = mesh(new THREE.SphereGeometry(r, 12, 10), hairM); b.scale.set(len, 0.8, 0.9); b.rotation.z = rz;
    holder.add(b); hair.add(holder);
  }

  // Mochila (a la espalda, -x).
  const pack = new THREE.Group(); pack.position.set(-0.19, 0.3, 0); upper.add(pack);
  const bag = new THREE.Group(); pack.add(bag);       // se hincha al llenarse
  const sack = mesh(new RoundedBoxGeometry(0.2, 0.44, 0.36, 5, 0.09), packM); sack.position.x = -0.1; bag.add(sack);
  const pocket = mesh(new RoundedBoxGeometry(0.07, 0.2, 0.26, 4, 0.03), packTrim); pocket.position.set(-0.22, -0.08, 0); bag.add(pocket);
  const flap = mesh(new RoundedBoxGeometry(0.22, 0.1, 0.38, 4, 0.045), mat(0x9a2a22)); flap.position.set(-0.1, 0.2, 0); bag.add(flap);
  for (const side of [-1, 1]) {
    const strap = mesh(new THREE.TorusGeometry(0.2, 0.022, 6, 16, Math.PI * 1.05), darkM);
    strap.position.set(0.19, 0.06, side * 0.13); strap.rotation.z = Math.PI * 0.45; strap.scale.set(0.9, 1.15, 1);
    pack.add(strap);
  }
  const charms = new THREE.Group(); charms.position.set(-0.1, 0.25, 0); pack.add(charms);
  const packGlow = glow(AMBER, 0.01, 0.55); packGlow.position.set(-0.1, 0.28, 0); pack.add(packGlow);

  const charmSlots = [[0, 0.03, -0.09], [0.02, 0.05, 0.08], [-0.05, 0.08, 0], [0.05, 0.11, -0.03], [-0.02, 0.13, 0.06]];
  let count = 0, bulge = 0, bulgeTarget = 0;
  let hopT = -1, stumbleT = -1, hit = false;
  let jumpT = -1, jumpH = 0, crouchOn = false, crouchK = 0;
  const ease = (x) => x * x * (3 - 2 * x);

  const api = {
    root, pack, phase: 0, facing: 0, age: 15,
    setAge(age) {
      api.age = age;
      const k = (age - 15) / 7;                      // 0 a los 15, 1 a los 22
      // A los 15: bajito, cabeza grande, hombros estrechos y brazos finos. A los 22: alto y ancho de hombros.
      body.scale.set(0.74 + 0.26 * k, 0.7 + 0.3 * k, 0.72 + 0.28 * k);
      head.scale.setScalar(1.26 - 0.26 * k);
      torso.scale.set(0.8, 1, 0.98 + 0.28 * k);
      hem.scale.set(0.8, 1, 0.98 + 0.24 * k);
      arms.forEach((a, i) => {
        a.position.z = (i ? 1 : -1) * (0.225 + 0.065 * k);
        a.scale.set(0.85 + 0.2 * k, 1, 0.85 + 0.2 * k);
      });
    },
    addCharm(color) {
      const p = charmSlots[count % charmSlots.length];
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2 }));
      c.position.set(...p); charms.add(c);
      count++; bulgeTarget = count;
      packGlow.scale.setScalar(0.35 + Math.min(count, 30) * 0.05);
    },
    packWorld(v) { return charms.getWorldPosition(v); },
    hop() { hopT = 0; },
    // Salto: lo pide el jugador (o el paseo automático) para pasar una valla. Devuelve si ha saltado.
    jump() { if (jumpT >= 0 || stumbleT >= 0) return false; jumpT = 0; return true; },
    get height() { return jumpH; },                  // altura actual del salto, en metros
    get airborne() { return jumpT >= 0; },
    // Agacharse: se mantiene mientras `crouch` sea true; `ducked` dice si ya está lo bastante bajo.
    set crouch(on) { crouchOn = on; },
    get ducked() { return crouchK > 0.55; },
    onLand: null,
    // Tropiezo: cae de bruces, se queda un instante en el suelo, se levanta y sacude la cabeza.
    stumble() { if (stumbleT < 0) { stumbleT = 0; hit = false; } },
    get stumbling() { return stumbleT >= 0; },
    onImpact: null,
    update(dt, speed, t) {
      const moving = Math.abs(speed) > 0.05;
      const amp = Math.min(1, Math.abs(speed) / 3.5);
      const s = Math.sin(api.phase), c = Math.cos(api.phase);
      legs[0].rotation.z = s * 0.62 * amp; legs[1].rotation.z = -s * 0.62 * amp;
      arms[0].rotation.z = -s * 0.5 * amp; arms[1].rotation.z = s * 0.5 * amp;
      body.position.y = moving ? Math.abs(c) * 0.045 * amp : Math.sin(t * 1.8) * 0.006;
      crouchK = THREE.MathUtils.lerp(crouchK, crouchOn && stumbleT < 0 && jumpT < 0 ? 1 : 0, 1 - Math.pow(0.00002, dt));
      upper.rotation.z = THREE.MathUtils.lerp(upper.rotation.z, (moving ? -0.07 * amp : 0) - 0.95 * crouchK, crouchK > 0.02 ? 0.35 : 0.1);
      head.rotation.y = Math.sin(t * 0.6) * 0.12;
      head.rotation.z = 0.55 * crouchK;                  // agachado, sigue mirando al frente
      if (crouchK > 0.01) {                              // piernas abiertas en zancada baja y cadera abajo
        legs[0].rotation.z = legs[0].rotation.z * (1 - 0.6 * crouchK) + 0.85 * crouchK;
        legs[1].rotation.z = legs[1].rotation.z * (1 - 0.6 * crouchK) - 0.8 * crouchK;
        body.position.y -= 0.3 * body.scale.y * crouchK;
      }
      pack.rotation.z = s * 0.03 * amp;
      bulge = THREE.MathUtils.lerp(bulge, bulgeTarget, 1 - Math.pow(0.002, dt));
      bag.scale.set(0.8 + 0.035 * bulge, 0.92 + 0.012 * bulge, 0.92 + 0.014 * bulge);   // pensado para ~30 objetos en todo el juego

      if (hopT >= 0) {                                   // salto de celebración al recoger
        hopT += dt / 0.6;
        const k = Math.sin(Math.min(hopT, 1) * Math.PI);
        body.position.y += k * 0.32;
        arms.forEach((a) => (a.rotation.z = a.rotation.z * (1 - k) - 2.7 * k));
        if (hopT >= 1) hopT = -1;
      }

      if (jumpT >= 0) {                                  // salto: sube y baja en arco, piernas recogidas
        jumpT += dt / 0.78;                              // salto largo: da margen para acertar con la valla
        const k = Math.sin(Math.min(jumpT, 1) * Math.PI);
        jumpH = k * 1.0;
        body.position.y += jumpH;
        legs[0].rotation.z = legs[0].rotation.z * (1 - k) + 0.95 * k;
        legs[1].rotation.z = legs[1].rotation.z * (1 - k) - 0.45 * k;
        arms.forEach((a, i) => (a.rotation.z = a.rotation.z * (1 - k) + (i ? -1.5 : 1.1) * k));
        if (jumpT >= 1) { jumpT = -1; jumpH = 0; api.onLand?.(); }
      }

      if (stumbleT >= 0) {
        jumpT = -1; jumpH = 0;
        stumbleT += dt;
        const T = stumbleT;
        let pitch = 0;
        if (T < 0.36) pitch = -1.5 * Math.pow(T / 0.36, 2);
        else if (T < 1.3) pitch = -1.5;
        else if (T < 2.15) pitch = -1.5 * (1 - ease((T - 1.3) / 0.85));
        const k = -pitch / 1.5;
        body.rotation.z = pitch;
        body.position.y = 0.17 * k + (T > 0.36 && T < 0.6 ? Math.sin(((T - 0.36) / 0.24) * Math.PI) * 0.06 : 0);
        upper.rotation.z = 0;
        legs[0].rotation.z = 0.25 * k; legs[1].rotation.z = -0.1 * k;
        arms.forEach((a, i) => (a.rotation.z = -(2.5 + i * 0.3) * k));
        if (T > 2.15) head.rotation.y = Math.sin((T - 2.15) * 24) * 0.4 * Math.max(0, 1 - (T - 2.15) / 0.5);
        if (!hit && T >= 0.36) { hit = true; api.onImpact?.(); }
        if (T >= 2.7) { stumbleT = -1; body.rotation.z = 0; }
      }
    },
  };
  api.setAge(15);
  return api;
}
