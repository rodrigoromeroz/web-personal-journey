// Puente 03 · Boom Tickets Social — Puente del Alamillo (Calatrava), Sevilla: un solo vano blanco
// colgado de un mástil inclinado con tirantes en arpa. El paseo va por el centro, entre los dos planos de cables.
// Por el camino: Torre Sevilla (el rascacielos de la Cartuja) y, a lo lejos, la Giralda.
import * as THREE from "three";
import { W, glow, lit, mat, mesh } from "../util.js";
import { curbs, railing, lamps, sign, tree, palm, caption } from "../props.js";
import { giralda } from "./triana.js";

export function build({ set, x0, L, deckY }) {
  const white = new THREE.MeshStandardMaterial({ color: 0xd4d8e0, roughness: 0.7, emissive: 0x8f9ac0, emissiveIntensity: 0.1 });
  const cableM = new THREE.MeshStandardMaterial({ color: 0xc9cfdc, roughness: 0.5, emissive: 0x9aa6c8, emissiveIntensity: 0.18 });

  // Tablero: cajón blanco de canto variable, sin pilas (un solo vano).
  const depth = (x) => 0.7 + 1.1 * Math.sin((Math.PI * (x - x0)) / L);
  const s = new THREE.Shape();
  s.moveTo(x0 - 1, 0);
  for (let x = x0; x <= x0 + L; x += 1) s.lineTo(x, deckY(x));
  s.lineTo(x0 + L + 1, 0); s.lineTo(x0 + L + 1, -0.7);
  for (let x = x0 + L; x >= x0; x -= 1) s.lineTo(x, deckY(x) - depth(x));
  s.lineTo(x0 - 1, -0.7); s.closePath();
  const slab = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false });
  slab.translate(0, 0, -W / 2);
  set.add(mesh(slab, white));
  curbs(set, x0, L, deckY, white);
  for (let x = x0 + 4; x < x0 + L; x += 4) {                    // costillas laterales del cajón
    const rib = mesh(new THREE.BoxGeometry(0.22, 0.4, W + 1.0), white); rib.position.set(x, deckY(x) - 0.45, 0); set.add(rib);
  }

  // Mástil inclinado 58°, con el pie abierto en dos patas para que el paseo pase por debajo.
  const ANG = (58 * Math.PI) / 180, H = 36, xb = x0 + L + 2.5;
  const at = (f) => new THREE.Vector3(xb + Math.cos(ANG) * H * f, Math.sin(ANG) * H * f, 0);
  const mast = new THREE.Group();
  const beam = (a, b, r0, r1) => {
    const len = a.distanceTo(b);
    const m = mesh(new THREE.CylinderGeometry(r1, r0, len, 6), white);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    mast.add(m);
  };
  const fork = at(0.24);
  for (const side of [-1, 1]) beam(new THREE.Vector3(xb - 1.5, -0.5, side * 3.3), fork, 1.1, 1.25);
  beam(fork, at(1), 1.5, 0.75);
  set.add(mast);
  const tip = glow(0xff5a4a, 3, 0.9); tip.position.copy(at(1.02)); set.add(tip);
  const wash = glow(0xcfd8ff, 40, 0.1); wash.position.copy(at(0.55)); set.add(wash);

  // Tirantes: 13 pares en arpa, anclados a los bordes del paseo.
  for (let k = 0; k < 13; k++) {
    const top = at(0.3 + (0.68 * k) / 12);
    const ax = x0 + L - 9 - (k * (L - 18)) / 12;
    for (const side of [-1, 1]) {
      const a = new THREE.Vector3(ax, deckY(ax) + 0.3, side * (W / 2 - 0.25));
      const len = a.distanceTo(top);
      const c = mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 5), cableM, { receive: false });
      c.position.copy(a).add(top).multiplyScalar(0.5);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(a).normalize());
      set.add(c);
    }
  }

  railing(set, x0, L, deckY);
  const lampXs = [0, 1, 2, 3, 4, 5, 6].map((k) => x0 + 0.6 + ((L - 1.2) * k) / 6);
  const streaks = lamps(set, lampXs, deckY);

  // Fondo: orilla de la Cartuja con Torre Sevilla, y la Giralda pequeña a lo lejos.
  const quayZ = -84, quayTop = -1.4;
  const quay = mesh(new THREE.BoxGeometry(320, 7, 90), lit(0x5f6a5e, 0.12), { cast: false });
  quay.position.set(x0 + 60, quayTop - 3.5, quayZ - 45); set.add(quay);
  for (let x = x0 - 60; x <= x0 + 200; x += 9) tree(set, x, quayZ - 4 - ((x * 3) % 5), 1.5 + ((x * 7) % 4) * 0.2);
  for (let x = x0 - 50; x <= x0 + 190; x += 26) palm(set, x, quayTop, quayZ - 2, 8);

  // Torre Sevilla: fuste elíptico con lamas horizontales.
  const tower = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(6.2, 7, 62, 28), new THREE.MeshStandardMaterial({ color: 0x7a5a48, roughness: 0.6, emissive: 0xffb070, emissiveIntensity: 0.22 }), { cast: false });
  body.scale.z = 0.72; body.position.y = 31; tower.add(body);
  const slat = new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
  for (let i = 0; i < 20; i++) {
    const r = 7 - (0.8 * i) / 20;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.05, 0.12, 4, 40), slat);
    ring.rotation.x = Math.PI / 2; ring.scale.y = 0.72; ring.position.y = 3 + i * 3; tower.add(ring);
  }
  const crown = glow(0xffc88a, 30, 0.3); crown.position.y = 50; tower.add(crown);
  tower.position.set(x0 + 62, quayTop, quayZ - 26); set.add(tower);

  giralda(set, x0 + 128, quayTop, quayZ - 70, 0.55);
  caption(set, x0 + 62, quayTop + 64, quayZ - 26, "Torre Sevilla", 4.2);
  caption(set, x0 + 128, quayTop + 32, quayZ - 70, "La Giralda", 5.6);

  // Orilla de salida: naranjos y cartel.
  [[-5, -5.5, 0.9], [-10, -7, 1.0]].forEach(([x, z, sc]) => tree(set, x0 + x, z, sc, { oranges: true }));
  sign(set, x0 - 1.6, -3.3, ["BRIDGE 03", "Seville", "ALAMILLO · 2021"]);

  return { lampXs, streaks };
}
