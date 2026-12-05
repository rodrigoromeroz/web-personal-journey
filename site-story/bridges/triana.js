// Puente 02 · Sputnik — Puente de Triana (Isabel II), Sevilla: tres vanos de hierro con los anillos
// característicos entre el arco y el tablero. Por el camino: Torre del Oro, Giralda y catedral,
// casas de colores de la calle Betis, la Capilla del Carmen, palmeras y naranjos.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { W, glow, lit, mat, mesh } from "../util.js";
import { curbs, railing, lamps, sign, tree, palm, caption } from "../props.js";

const ALBERO = 0xd9b06a;

// Monumentos de Sevilla, reutilizables en los puentes 03 y 05.
export function torreDelOro(group, x, y, z, s = 1) {
  const g = new THREE.Group();
  const gold = lit(ALBERO, 0.42);
  const b1 = mesh(new THREE.CylinderGeometry(3.2, 3.3, 10, 12), gold, { cast: false }); b1.position.y = 5; g.add(b1);
  for (let i = 0; i < 12; i++) {                               // almenas
    const a = (i / 12) * Math.PI * 2;
    const m = mesh(new THREE.BoxGeometry(0.9, 0.8, 0.5), gold, { cast: false });
    m.position.set(Math.cos(a) * 3.05, 10.4, Math.sin(a) * 3.05); m.rotation.y = -a + Math.PI / 2; g.add(m);
  }
  const b2 = mesh(new THREE.CylinderGeometry(1.7, 1.8, 4.6, 12), gold, { cast: false }); b2.position.y = 12.3; g.add(b2);
  const b3 = mesh(new THREE.CylinderGeometry(0.95, 1.0, 2.4, 12), gold, { cast: false }); b3.position.y = 15.8; g.add(b3);
  const dome = mesh(new THREE.SphereGeometry(1.0, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lit(0xf2c14e, 0.8), { cast: false }); dome.position.y = 17; g.add(dome);
  const halo = glow(0xffcf7a, 26, 0.3); halo.position.y = 8; g.add(halo);
  g.position.set(x, y, z); g.scale.setScalar(s); group.add(g);
}

export function giralda(group, x, y, z, s = 1) {
  const g = new THREE.Group();
  const stone = lit(0xd7b98c, 0.38), pale = lit(0xe9dcc0, 0.45);
  const shaft = mesh(new THREE.BoxGeometry(6, 34, 6), stone, { cast: false }); shaft.position.y = 17; g.add(shaft);
  for (let i = 0; i < 4; i++) for (const [dx, dz, ry] of [[0, 3.01, 0], [3.01, 0, Math.PI / 2]]) {   // ventanas geminadas
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), new THREE.MeshBasicMaterial({ color: 0x3a2a1a }));
    w.position.set(dx, 9 + i * 6, dz); w.rotation.y = ry; g.add(w);
  }
  [[5.2, 6, 37], [4, 4.5, 42.2], [2.8, 4, 46.4], [1.7, 3, 49.9]].forEach(([w, h, yy]) => {   // cuerpo de campanas escalonado
    const b = mesh(new THREE.BoxGeometry(w, h, w), pale, { cast: false }); b.position.y = yy; g.add(b);
  });
  const ball = mesh(new THREE.SphereGeometry(0.8, 12, 10), lit(0xf2c14e, 0.9), { cast: false }); ball.position.y = 52; g.add(ball);
  const giraldillo = mesh(new THREE.CylinderGeometry(0.12, 0.2, 3.2, 6), lit(0x8a7a52, 0.5), { cast: false }); giraldillo.position.y = 54; g.add(giraldillo);
  // Catedral: nave larga con pináculos.
  const nave = mesh(new THREE.BoxGeometry(34, 15, 16), stone, { cast: false }); nave.position.set(-20, 7.5, -2); g.add(nave);
  const upper = mesh(new THREE.BoxGeometry(26, 6, 9), stone, { cast: false }); upper.position.set(-20, 18, -2); g.add(upper);
  for (let i = 0; i < 9; i++) {
    const p = mesh(new THREE.ConeGeometry(0.6, 4.5, 4), pale, { cast: false }); p.position.set(-36 + i * 4, 17.2, 6); g.add(p);
  }
  const halo = glow(0xffd9a0, 46, 0.3); halo.position.y = 40; g.add(halo);
  g.position.set(x, y, z); g.scale.setScalar(s); group.add(g);
}

export function build({ set, x0, L, deckY }) {
  const PIER = 3, SPAN = (L - 2 * PIER) / 3;
  const ironM = new THREE.MeshStandardMaterial({ color: 0x61776f, roughness: 0.5, metalness: 0.35, emissive: 0x1c2a26, emissiveIntensity: 0.6 });
  const stoneM = mat(0xb9ab92, { roughness: 0.92 });
  const stoneLight = mat(0xd0c3aa, { roughness: 0.9 });
  const deckBot = (x) => deckY(x) - 0.55;

  // Tablero.
  const s = new THREE.Shape();
  s.moveTo(x0 - 1, 0);
  for (let x = x0; x <= x0 + L; x += 1) s.lineTo(x, deckY(x));
  s.lineTo(x0 + L + 1, 0); s.lineTo(x0 + L + 1, -0.55);
  for (let x = x0 + L; x >= x0; x -= 1) s.lineTo(x, deckBot(x));
  s.lineTo(x0 - 1, -0.55); s.closePath();
  const slab = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false });
  slab.translate(0, 0, -W / 2);
  set.add(mesh(slab, stoneM));
  curbs(set, x0, L, deckY, stoneLight);

  // Pilas de piedra con tajamar redondeado.
  const pierXs = [x0 + SPAN + PIER / 2, x0 + 2 * SPAN + PIER * 1.5];
  for (const px of pierXs) {
    const top = deckBot(px), h = top + 8;
    const p = mesh(new RoundedBoxGeometry(PIER, h, W + 2.6, 5, 1.2), stoneLight); p.position.set(px, top - h / 2, 0); set.add(p);
    const cap = mesh(new THREE.BoxGeometry(PIER + 0.5, 0.35, W + 1.2), stoneM); cap.position.set(px, top - 0.15, 0); set.add(cap);
  }

  // Arcos de hierro y anillos, en las dos caras.
  for (let i = 0; i < 3; i++) {
    const a = x0 + i * (SPAN + PIER), mid = a + SPAN / 2;
    const yS = -3.3, yC = deckBot(mid) - 0.45;
    const archY = (x) => { const u = (x - a) / SPAN; return yS + (yC - yS) * 4 * u * (1 - u); };
    const gap = (x) => deckBot(x) - archY(x) - 0.28;
    for (const z of [-(W / 2 - 0.1), W / 2 - 0.1]) {
      const pts = [];
      for (let k = 0; k <= 24; k++) { const x = a + (SPAN * k) / 24; pts.push(new THREE.Vector3(x, archY(x), z)); }
      set.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.22, 8), ironM));
      let x = a + 0.25;
      for (let n = 0; n < 12; n++) {
        let r = gap(x) / 2;
        for (let k = 0; k < 5; k++) r = gap(x + r) / 2;
        if (r < 0.26 || x + r > mid) break;
        for (const cx of [x + r, 2 * mid - (x + r)]) {
          const ring = mesh(new THREE.TorusGeometry(r - 0.05, 0.075, 8, 28), ironM);
          ring.position.set(cx, archY(cx) + 0.2 + r, z); set.add(ring);
        }
        x += 2 * r;
      }
    }
    for (let k = 1; k < 6; k++) {                               // arriostrado entre las dos caras
      const x = a + (SPAN * k) / 6;
      const bar = mesh(new THREE.CylinderGeometry(0.08, 0.08, W - 0.2, 6), ironM); bar.rotation.x = Math.PI / 2; bar.position.set(x, archY(x), 0); set.add(bar);
    }
  }

  railing(set, x0, L, deckY);
  const lampXs = [x0 + 0.6, x0 + SPAN / 2, pierXs[0], x0 + L / 2, pierXs[1], x0 + L - SPAN / 2, x0 + L - 0.6];
  const streaks = lamps(set, lampXs, deckY);

  // Muelle del fondo (el río gira): paseo, palmeras, caserío blanco, Torre del Oro y Giralda.
  const quayZ = -80, quayTop = -1.4;
  const quay = mesh(new THREE.BoxGeometry(300, 7, 90), lit(0x6f6857, 0.12), { cast: false });
  quay.position.set(x0 + 60, quayTop - 3.5, quayZ - 45); set.add(quay);
  const wallLights = glow(0xffc56e, 1, 0.5);
  for (let x = x0 - 60; x <= x0 + 190; x += 12) {
    palm(set, x + 4, quayTop, quayZ - 3, 7 + ((x * 7) % 3));
    const l = wallLights.clone(); l.scale.setScalar(4.5); l.position.set(x, quayTop + 1.2, quayZ + 0.4); set.add(l);
  }
  const fronts = [0xf2ede2, 0xe9dcc0, 0xf2ede2, 0xe3b04b, 0xf2ede2, 0xd9c7a6];
  for (let i = 0; i < 26; i++) {
    const w = 8 + (i % 3) * 2, h = 7 + ((i * 5) % 4) * 1.6;
    const hs = mesh(new THREE.BoxGeometry(w - 0.4, h, 10), lit(fronts[i % fronts.length], 0.2), { cast: false });
    hs.position.set(x0 - 60 + i * 10, quayTop + h / 2, quayZ - 22 - (i % 2) * 3); set.add(hs);
  }
  torreDelOro(set, x0 + 54, quayTop, quayZ - 6, 1.15);
  giralda(set, x0 + 108, quayTop, quayZ - 44, 1);
  caption(set, x0 + 54, quayTop + 21.5, quayZ - 6, "Torre del Oro", 3.4);
  caption(set, x0 + 108, quayTop + 57, quayZ - 44, "La Giralda", 4.6);

  // Orilla de Triana: casas de colores de la calle Betis, mirando al río.
  const betis = [0xf4efe6, 0xe3b04b, 0xc8553d, 0xf4efe6, 0xe9a3a0, 0x9db4c8, 0xf0d9a0, 0xc8553d, 0xf4efe6, 0xe3b04b, 0x9db4c8, 0xe9a3a0];
  const winM = new THREE.MeshBasicMaterial({ color: 0xffd58a });
  const dimM = new THREE.MeshBasicMaterial({ color: 0x2a2f48 });
  let z = -9;
  betis.forEach((col, i) => {
    const w = 4.4 + (i % 3) * 0.7, h = 8 + ((i * 3) % 4) * 1.1, bx = x0 + L + 9;
    const hs = mesh(new THREE.BoxGeometry(7, h, w - 0.15), lit(col, 0.22)); hs.position.set(bx, h / 2, z - w / 2); set.add(hs);
    const roof = mesh(new THREE.BoxGeometry(7.3, 0.3, w + 0.1), lit(0xa8573a, 0.15)); roof.position.set(bx, h + 0.15, z - w / 2); set.add(roof);
    for (let f = 0; f < 3; f++) for (const dz of [-1, 1]) {      // balcones encendidos o apagados
      const on = (i * 7 + f * 3 + dz) % 3 !== 0;
      const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.3), on ? winM : dimM);
      wn.position.set(bx - 3.51, 2 + f * 2.4, z - w / 2 + dz * w * 0.24); wn.rotation.y = -Math.PI / 2; set.add(wn);
    }
    z -= w;
  });

  // Capilla del Carmen, al pie del puente en el lado de Triana.
  const chapel = new THREE.Group();
  const brick = lit(0xb8663c, 0.3);
  const drum = mesh(new THREE.CylinderGeometry(1.25, 1.35, 4.2, 10), brick); drum.position.y = 2.1; chapel.add(drum);
  const dome = mesh(new THREE.SphereGeometry(1.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lit(0xe0a53c, 0.5)); dome.position.y = 4.2; chapel.add(dome);
  const lantern = mesh(new THREE.CylinderGeometry(0.3, 0.35, 1, 8), brick); lantern.position.y = 5.8; chapel.add(lantern);
  const tip = mesh(new THREE.SphereGeometry(0.34, 10, 8), lit(0x3f7fb5, 0.5)); tip.position.y = 6.45; chapel.add(tip);
  const bell = mesh(new THREE.CylinderGeometry(0.7, 0.75, 6, 8), brick); bell.position.set(1.9, 3, -0.6); chapel.add(bell);
  const bellTop = mesh(new THREE.ConeGeometry(0.85, 1.3, 8), lit(0x3f7fb5, 0.5)); bellTop.position.set(1.9, 6.65, -0.6); chapel.add(bellTop);
  chapel.position.set(x0 + L + 2.6, 0, -4.6); set.add(chapel);
  caption(set, x0 + L + 3.4, 7.6, -4.6, "Capilla del Carmen", 0.55);

  // Orilla de salida: naranjos y cartel.
  [[-5, -5.5, 0.9], [-10, -7, 1.0], [-15, -5.5, 0.95]].forEach(([x, zz, sc]) => tree(set, x0 + x, zz, sc, { oranges: true }));
  [[-17, -12, 1.3], [-12, -15, 1.4]].forEach(([x, zz, sc]) => tree(set, x0 + x, zz, sc));
  palm(set, x0 - 6.5, 0, -9.5, 6.5);
  sign(set, x0 - 1.6, -3.3, ["BRIDGE 02", "Seville", "TRIANA · 2021"]);

  return { lampXs, streaks };
}
