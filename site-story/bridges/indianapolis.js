// Puente 01 · EE. UU. — arcos de piedra inspirados en el Old Washington Street Bridge (White River).
// Fondo: skyline de Indianápolis (Salesforce Tower, monumento a los Soldados y Marineros) y autobús escolar.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { W, canvasTex, glow, mat, mesh } from "../util.js";
import { curbs, railing, lamps, sign, tree, caption } from "../props.js";

export function build({ set, x0, L, deckY }) {
  const stone = mat(0xb3a58f, { roughness: 0.92 });
  const stoneLight = mat(0xcabda6, { roughness: 0.9 });

  // Cuerpo del puente: perfil lateral con cinco arcos, extruido a lo ancho.
  const PIER_W = 1.5, ABUT = 2, ARCH_W = (L - 2 * ABUT - 4 * PIER_W) / 5, pierXs = [];
  const shape = new THREE.Shape();
  shape.moveTo(x0 - 1, -8); shape.lineTo(x0 - 1, 0);
  for (let x = x0; x <= x0 + L; x += 1) shape.lineTo(x, deckY(x));
  shape.lineTo(x0 + L + 1, 0); shape.lineTo(x0 + L + 1, -8); shape.closePath();
  for (let i = 0; i < 5; i++) {
    const a = x0 + ABUT + i * (ARCH_W + PIER_W);
    const hole = new THREE.Path();
    hole.moveTo(a, -7.5); hole.lineTo(a, -3.3);
    hole.absellipse(a + ARCH_W / 2, -3.3, ARCH_W / 2, 2.3, Math.PI, 0, true);
    hole.lineTo(a + ARCH_W, -7.5); hole.closePath();
    shape.holes.push(hole);
    if (i < 4) pierXs.push(a + ARCH_W + PIER_W / 2);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: W, bevelEnabled: false, curveSegments: 28 });
  geo.translate(0, 0, -W / 2);
  set.add(mesh(geo, stone));

  curbs(set, x0, L, deckY, stoneLight);

  for (const px of pierXs) for (const side of [-1, 1]) {      // tajamares
    const c = mesh(new THREE.CylinderGeometry(0.75, 0.9, 6.2, 16), stoneLight);
    c.position.set(px, -4.6, side * W / 2); set.add(c);
    const cap = mesh(new THREE.SphereGeometry(0.75, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), stoneLight);
    cap.position.set(px, -1.5, side * W / 2); set.add(cap);
  }

  railing(set, x0, L, deckY);
  const lampXs = [x0 + 0.6, ...pierXs, x0 + L - 0.6];
  const streaks = lamps(set, lampXs, deckY);

  // Skyline.
  const windowTex = (seed) => canvasTex(64, 128, (g, w, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let y = 4; y < h - 4; y += 8) for (let x = 4; x < w - 4; x += 8) {
      const r = rnd();
      if (r > 0.72) { g.fillStyle = r > 0.9 ? "#bcd4ff" : r > 0.8 ? "#ffd58a" : "#8a6a35"; g.fillRect(x, y, 4, 5); }
    }
  });
  const texes = [windowTex(7), windowTex(91), windowTex(1234)];
  const tower = (x, z, w, h, d, k = 0) => {
    const t = texes[k % 3].clone(); t.needsUpdate = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 12)));
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: 0x0c1230, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.5 }));
    m.position.set(x0 + x, h / 2 - 1, z); set.add(m);
  };
  const Z = -185;
  tower(34, Z, 13, 62, 13, 0); tower(34, Z, 9, 70, 9, 1);        // Salesforce Tower
  for (const dx of [-2.6, 2.6]) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 16, 6), new THREE.MeshStandardMaterial({ color: 0x1a2144 }));
    sp.position.set(x0 + 34 + dx, 77, Z); set.add(sp);
    const beacon = glow(0xff5a4a, 3, 0.9); beacon.position.set(x0 + 34 + dx, 85.2, Z); set.add(beacon);
  }
  const rows = [[-22, 12, 26], [-8, 14, 38], [6, 11, 30], [18, 12, 46], [50, 14, 50], [64, 12, 36], [78, 15, 42], [94, 12, 28], [108, 14, 34], [-38, 14, 22]];
  rows.forEach(([x, w, h], i) => tower(x, Z - 6 + (i % 3) * 5, w, h, 12, i));
  rows.forEach(([x, w, h], i) => tower(x + 7, Z - 26, w * 0.9, h * 0.7 + 8, 12, i + 1));
  const ob = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.8, 26, 4), new THREE.MeshStandardMaterial({ color: 0x2a3160, emissive: 0xffd58a, emissiveIntensity: 0.12 }));
  ob.position.set(x0 + 84, 12, Z + 18); ob.rotation.y = Math.PI / 4; set.add(ob);
  const top = glow(0xffd58a, 6, 0.6); top.position.set(x0 + 84, 26, Z + 18); set.add(top);
  caption(set, x0 + 34, 87, Z, "Salesforce Tower", 6.5);
  caption(set, x0 + 84, 29, Z + 18, "Soldiers' & Sailors' Monument", 4);     // el obelisco se movió a la derecha de la torre (antes en x0 + 12): juntos, los dos carteles se pisaban

  [[-16, -7, 1.3], [-9, -10, 1.1], [-22, -4, 1.5], [-13, -16, 1.6], [-4, -6.5, 0.9], [-28, -11, 1.4],
   [L + 4, -6.5, 1.2], [L + 10, -9, 1.5], [L + 16, -5, 1.1], [L + 7, -15, 1.3]].forEach(([x, z, s]) => tree(set, x0 + x, z, s));

  // Autobús escolar en la orilla de salida.
  const bus = new THREE.Group();
  const yellow = mat(0xf0b429, { roughness: 0.5 });
  const dark = mat(0x161a2a, { roughness: 0.4 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x20305a, emissive: 0xffd58a, emissiveIntensity: 0.35, roughness: 0.2 });
  const body = mesh(new RoundedBoxGeometry(6.2, 2.1, 2.3, 5, 0.35), yellow); body.position.set(0, 1.75, 0);
  const hood = mesh(new RoundedBoxGeometry(1.5, 1.1, 2.1, 5, 0.3), yellow); hood.position.set(3.7, 1.25, 0);
  const stripe = mesh(new THREE.BoxGeometry(6.22, 0.12, 2.32), dark); stripe.position.set(0, 1.35, 0);
  bus.add(body, hood, stripe);
  for (let i = 0; i < 5; i++) {
    const wdw = new THREE.Mesh(new RoundedBoxGeometry(0.85, 0.7, 0.06, 3, 0.1), glass);
    wdw.position.set(-2.3 + i * 1.08, 2.15, 1.16); bus.add(wdw);
  }
  const wind = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.8, 1.9, 3, 0.1), glass); wind.position.set(3.11, 2.15, 0); bus.add(wind);
  for (const [x, z] of [[-1.9, 1.05], [-1.9, -1.05], [2.6, 1.05], [2.6, -1.05]]) {
    const wh = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 20), dark); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.5, z); bus.add(wh);
  }
  for (const z of [-0.7, 0.7]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshStandardMaterial({ color: 0xfff1c0, emissive: 0xfff1c0, emissiveIntensity: 2.5 }));
    hl.position.set(4.46, 1.2, z); bus.add(hl);
  }
  bus.position.set(x0 - 9.5, 0, -5.2); bus.rotation.y = 0.12;
  set.add(bus);

  sign(set, x0 - 1.6, -3.3, ["BRIDGE 01", "Indianapolis", "INDIANA · 2019"]);
  return { lampXs, streaks };
}
