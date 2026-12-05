// Puente 06 · HTG — Pont de Bir-Hakeim, París: puente de dos niveles. Se cruza por abajo, entre las dos
// filas de columnas de hierro que sostienen el viaducto del metro, con sus globos de luz.
// Por el camino: la Torre Eiffel iluminada, al lado, y los edificios haussmannianos del muelle.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { W, AMBER, canvasTex, glow, lit, mat, mesh } from "../util.js";
import { curbs, railing, sign, tree, caption } from "../props.js";

function eiffel(group, x, y, z, H = 78) {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.5, emissive: 0xffa53a, emissiveIntensity: 0.7 });
  const half = (yy) => 15.5 * Math.exp(-yy / 17) + 0.55;          // semiancho de la torre a cada altura
  const strut = (a, b, r) => {
    const len = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5), gold);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    g.add(m);
  };
  const corner = (yy, sx, sz) => new THREE.Vector3(sx * half(yy), yy, sz * half(yy));
  const levels = [];
  for (let yy = 0; yy <= H; yy += yy < 30 ? 5 : 6) levels.push(yy);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    for (let i = 0; i < levels.length - 1; i++) strut(corner(levels[i], sx, sz), corner(levels[i + 1], sx, sz), 0.55 - 0.35 * (i / levels.length));
  }
  for (let i = 1; i < levels.length - 1; i++) {                   // celosía en las cuatro caras
    const a = levels[i], b = levels[i + 1];
    for (const [s1, s2] of [[[1, 1], [-1, 1]], [[1, -1], [-1, -1]], [[1, 1], [1, -1]], [[-1, 1], [-1, -1]]]) {
      strut(corner(a, ...s1), corner(b, ...s2), 0.14); strut(corner(a, ...s2), corner(b, ...s1), 0.14);
      strut(corner(a, ...s1), corner(a, ...s2), 0.16);
    }
  }
  for (const [yy, t] of [[14, 1.1], [30, 0.9], [66, 0.7]]) {      // plataformas
    const w = half(yy) * 2 + 1.6;
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, t, w), gold); p.position.y = yy; g.add(p);
  }
  for (const [ax, rot] of [[0, 0], [1, Math.PI / 2]]) for (const s of [-1, 1]) {   // arcos de la base
    const arch = new THREE.Mesh(new THREE.TorusGeometry(half(7) - 0.4, 0.3, 6, 24, Math.PI), gold);
    arch.rotation.y = rot; arch.position.set(ax ? s * half(7) : 0, 4.5, ax ? 0 : s * half(7)); g.add(arch);
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.45, 9, 6), gold); mast.position.y = H + 4.5; g.add(mast);
  const beacon = glow(0xfff3d6, 8, 0.9); beacon.position.y = H + 9; g.add(beacon);
  const halo = glow(0xffb84a, 70, 0.3); halo.position.y = H * 0.45; g.add(halo);
  g.position.set(x, y, z); g.scale.setScalar(0.55); group.add(g);
}

export function build({ set, x0, L, deckY }) {
  const steel = new THREE.MeshStandardMaterial({ color: 0x6f7f78, roughness: 0.5, metalness: 0.3, emissive: 0x1c2826, emissiveIntensity: 0.6 });
  const stoneM = mat(0xc4b9a4, { roughness: 0.92 });
  const stoneLight = mat(0xd6ccb8, { roughness: 0.9 });
  const deckBot = (x) => deckY(x) - 0.55;
  const strut = (a, b, r = 0.07) => {
    const len = a.distanceTo(b);
    const m = mesh(new THREE.CylinderGeometry(r, r, len, 5), steel, { receive: false });
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    set.add(m);
  };

  // Tablero bajo (el que se pisa).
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

  // Tres vanos de acero rebajados sobre dos pilas de piedra.
  const PIER = 3.2, SPAN = (L - 2 * PIER) / 3;
  const pierXs = [x0 + SPAN + PIER / 2, x0 + 2 * SPAN + PIER * 1.5];
  for (const px of pierXs) {
    const top = deckBot(px), h = top + 8;
    const p = mesh(new RoundedBoxGeometry(PIER, h, W + 2.6, 5, 1.1), stoneLight); p.position.set(px, top - h / 2, 0); set.add(p);
  }
  for (let i = 0; i < 3; i++) {
    const a = x0 + i * (SPAN + PIER), mid = a + SPAN / 2, yS = -2.6, yC = deckBot(mid) - 0.35;
    const archY = (x) => { const t = (x - a) / SPAN; return yS + (yC - yS) * 4 * t * (1 - t); };
    for (const z of [-(W / 2 - 0.1), W / 2 - 0.1]) {
      const pts = [];
      for (let k = 0; k <= 20; k++) { const x = a + (SPAN * k) / 20; pts.push(new THREE.Vector3(x, archY(x), z)); }
      set.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.2, 6), steel));
      for (let k = 1; k < 10; k++) { const x = a + (SPAN * k) / 10; if (deckBot(x) - archY(x) > 0.4) strut(new THREE.Vector3(x, archY(x), z), new THREE.Vector3(x, deckBot(x), z), 0.06); }
    }
  }

  // Viaducto del metro, arriba, sobre dos filas de columnas con globos.
  const VH = 6.5, CZ = 2.0;
  const up = new THREE.Shape();
  up.moveTo(x0 - 3, VH - 0.1);
  for (let x = x0 - 3; x <= x0 + L + 3; x += 1) up.lineTo(x, deckY(x) + VH + 0.7);
  for (let x = x0 + L + 3; x >= x0 - 3; x -= 1) up.lineTo(x, deckY(x) + VH);
  up.closePath();
  const viaduct = new THREE.ExtrudeGeometry(up, { depth: CZ * 2 + 0.8, bevelEnabled: false });
  viaduct.translate(0, 0, -(CZ + 0.4));
  set.add(mesh(viaduct, steel));
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: AMBER, emissiveIntensity: 3 });
  const colGeo = new THREE.CylinderGeometry(0.11, 0.15, VH, 10);
  const lampXs = [];
  let n = 0;
  for (let x = x0 - 2; x <= x0 + L + 2.01; x += 3.4, n++) {
    for (const side of [-1, 1]) {
      const base = deckY(x);
      const c = mesh(colGeo, steel, { receive: false }); c.position.set(x, base + VH / 2, side * CZ); set.add(c);
      const cap = mesh(new THREE.CylinderGeometry(0.3, 0.12, 0.5, 10), steel, { receive: false }); cap.position.set(x, base + VH - 0.25, side * CZ); set.add(cap);
      const foot = mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.5, 10), steel, { receive: false }); foot.position.set(x, base + 0.25, side * CZ); set.add(foot);
      if (n % 2 === 0) {                                          // globo de luz, hacia fuera de la columna
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), bulbMat); bulb.position.set(x, base + 3.1, side * (CZ + 0.38)); set.add(bulb);
        const halo = glow(AMBER, 2.6, 0.4); halo.position.copy(bulb.position); set.add(halo);
        strut(new THREE.Vector3(x, base + 2.9, side * CZ), new THREE.Vector3(x, base + 2.9, side * (CZ + 0.38)), 0.03);
      }
    }
    if (n % 3 === 0) lampXs.push(x);
  }
  for (let x = x0; x <= x0 + L; x += 3.4) {                       // travesaños bajo el viaducto
    const bar = mesh(new THREE.BoxGeometry(0.16, 0.3, CZ * 2), steel, { receive: false }); bar.position.set(x - 2 + 2, deckY(x) + VH - 0.15, 0); set.add(bar);
  }

  railing(set, x0, L, deckY);

  // Muelle del Sena con fachadas haussmannianas.
  const quayZ = -78, quayTop = -1.4;
  const quay = mesh(new THREE.BoxGeometry(340, 7, 110), lit(0x6c6a66, 0.12), { cast: false });
  quay.position.set(x0 + 60, quayTop - 3.5, quayZ - 55); set.add(quay);
  const facade = (seed) => canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = "#3a3630"; g.fillRect(0, 0, w, h);
    let sd = seed; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) {
      g.fillStyle = rnd() > 0.5 ? "#ffd58a" : "#1c1a18";
      g.fillRect(6 + c * 15.5, 10 + r * 19, 7, 12);
    }
  });
  const texes = [facade(5), facade(77), facade(431)];
  const roofM = lit(0x4a5360, 0.2);
  let bx = x0 - 70;
  for (let i = 0; bx < x0 + 200; i++) {
    const w = 16 + (i % 3) * 5, h = 17 + (i % 2) * 2.5;
    const t = texes[i % 3];
    const b = mesh(new THREE.BoxGeometry(w - 0.5, h, 12), new THREE.MeshStandardMaterial({ color: 0xd9cdb6, roughness: 0.85, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55 }), { cast: false });
    b.position.set(bx + w / 2, quayTop + h / 2, quayZ - 52); set.add(b);
    const roof = mesh(new THREE.BoxGeometry(w - 1.4, 2.6, 10.6), roofM, { cast: false }); roof.position.set(bx + w / 2, quayTop + h + 1.3, quayZ - 52); set.add(roof);
    bx += w;
  }
  for (let x = x0 - 60; x <= x0 + 190; x += 11) {
    tree(set, x, quayZ - 2.5, 1.5);
    const l = glow(0xffc56e, 4, 0.5); l.position.set(x + 5, quayTop + 1.4, quayZ + 0.4); set.add(l);
  }

  // La torre, sobre el muelle y por delante de las fachadas: a esta distancia y escala cabe entera en el encuadre.
  eiffel(set, x0 + 85, quayTop, -108);
  caption(set, x0 + 85, quayTop + 80, -108, "Eiffel Tower", 4.6);

  [[-5, -5.5, 1.0], [-11, -7.5, 1.2], [-16, -5.5, 1.1]].forEach(([x, z, sc]) => tree(set, x0 + x, z, sc));
  sign(set, x0 - 1.6, -3.3, ["BRIDGE 06", "Paris", "BIR-HAKEIM · 2025"]);

  return { lampXs: lampXs.slice(0, 7), streaks: [] };
}
