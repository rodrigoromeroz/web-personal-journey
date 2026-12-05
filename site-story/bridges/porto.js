// Puente 04 · Boom Tickets SaaS — Ponte Dom Luís I, Oporto: gran arco de hierro en celosía con dos tableros.
// Se cruza por el tablero alto. Por el camino: la Ribeira (casas estrechas de colores en ladera),
// la Torre dos Clérigos, un rabelo con barricas en el Duero y el Mosteiro da Serra do Pilar al llegar a Gaia.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { W, WATER, glow, lit, mat, mesh } from "../util.js";
import { curbs, railing, lamps, sign, tree, caption } from "../props.js";

export function build({ set, x0, L, deckY }) {
  const ironM = new THREE.MeshStandardMaterial({ color: 0x5d6c7c, roughness: 0.5, metalness: 0.35, emissive: 0x1c2634, emissiveIntensity: 0.7 });
  const granite = mat(0xb5ad9e, { roughness: 0.92 });
  const deckBot = (x) => deckY(x) - 0.5;
  const strut = (a, b, r = 0.07) => {
    const len = a.distanceTo(b);
    const m = mesh(new THREE.CylinderGeometry(r, r, len, 5), ironM, { receive: false });
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    set.add(m);
  };

  // Tablero alto.
  // El tablero arranca y acaba justo donde termina la orilla (no 1 m dentro): si se monta sobre ella a la misma altura,
  // las dos superficies parpadean (z-fighting).
  const LAP = 0.15;
  const s = new THREE.Shape();
  s.moveTo(x0 - LAP, 0);
  for (let x = x0; x <= x0 + L; x += 1) s.lineTo(x, deckY(x));
  s.lineTo(x0 + L + LAP, 0); s.lineTo(x0 + L + LAP, -0.5);
  for (let x = x0 + L; x >= x0; x -= 1) s.lineTo(x, deckBot(x));
  s.lineTo(x0 - LAP, -0.5); s.closePath();
  const slab = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false });
  slab.translate(0, 0, -W / 2);
  set.add(mesh(slab, ironM));
  curbs(set, x0, L, deckY, granite);

  // Arco en celosía: dos cordones (más separados en los arranques) unidos en zigzag.
  const mid = x0 + L / 2, yS = -5.6, yC = deckBot(mid) - 0.25;
  const u = (x) => (x - x0) / L;
  const upper = (x) => yS + (yC - yS) * 4 * u(x) * (1 - u(x));
  const lower = (x) => upper(x) - (2.4 - 1.7 * 4 * u(x) * (1 - u(x)));
  const LOWER_DECK = -3.5, N = Math.round(L / 2);
  for (const z of [-(W / 2 - 0.1), W / 2 - 0.1]) {
    for (const f of [upper, lower]) {
      const pts = [];
      for (let k = 0; k <= 30; k++) { const x = x0 + (L * k) / 30; pts.push(new THREE.Vector3(x, f(x), z)); }
      set.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.17, 6), ironM));
    }
    for (let k = 0; k < N; k++) {
      const xa = x0 + (L * k) / N, xb = x0 + (L * (k + 1)) / N;
      strut(new THREE.Vector3(xa, k % 2 ? upper(xa) : lower(xa), z), new THREE.Vector3(xb, k % 2 ? lower(xb) : upper(xb), z));
      if (k % 2 === 0 && k > 0) {
        const top = deckBot(xa), a = upper(xa);
        if (top - a > 0.6) strut(new THREE.Vector3(xa, a, z), new THREE.Vector3(xa, top, z), 0.09);            // montantes hasta el tablero alto
        if (lower(xa) > LOWER_DECK + 0.6) strut(new THREE.Vector3(xa, lower(xa), z), new THREE.Vector3(xa, LOWER_DECK, z), 0.05);   // péndolas del tablero bajo
      }
    }
  }
  for (let k = 1; k < 8; k++) {                                  // arriostrado entre caras
    const x = x0 + (L * k) / 8;
    const bar = mesh(new THREE.CylinderGeometry(0.07, 0.07, W - 0.2, 6), ironM); bar.rotation.x = Math.PI / 2; bar.position.set(x, lower(x), 0); set.add(bar);
  }

  // Tablero bajo, con sus farolillos.
  const low = mesh(new THREE.BoxGeometry(L + 2, 0.4, W - 0.6), ironM); low.position.set(mid, LOWER_DECK, 0); set.add(low);
  for (let x = x0 + 4; x < x0 + L; x += 6) { const l = glow(0xffc56e, 1.8, 0.55); l.position.set(x, LOWER_DECK + 0.9, W / 2 - 0.4); set.add(l); }

  // Pilas de granito en los dos extremos. La cara superior queda 12 cm por debajo de la orilla y del tablero:
  // a la misma altura (y = 0) parpadeaba contra la hierba y asomaba como una losa clara a los lados del paso.
  for (const px of [x0 - 0.2, x0 + L + 0.2]) {
    const p = mesh(new RoundedBoxGeometry(3, 9, W + 2.2, 4, 0.3), granite); p.position.set(px, -4.62, 0); set.add(p);
  }

  railing(set, x0, L, deckY);
  const lampXs = [0, 1, 2, 3, 4, 5, 6].map((k) => x0 + 0.6 + ((L - 1.2) * k) / 6);
  const streaks = lamps(set, lampXs, deckY);

  // Rabelo con barricas en el Duero.
  {
    const boat = new THREE.Group();
    const wood = lit(0x5a3a26, 0.25);
    const hull = mesh(new RoundedBoxGeometry(9, 1.1, 2.2, 4, 0.5), wood, { cast: false }); boat.add(hull);
    for (const sx of [-1, 1]) { const tipM = mesh(new THREE.ConeGeometry(0.75, 3, 8), wood, { cast: false }); tipM.rotation.z = -sx * 1.25; tipM.position.set(sx * 5.3, 0.55, 0); boat.add(tipM); }
    for (let i = 0; i < 5; i++) { const b = mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.3, 12), lit(0x8a5a34, 0.3), { cast: false }); b.rotation.x = Math.PI / 2; b.position.set(-2.6 + i * 1.15, 1.0, 0); boat.add(b); }
    const mastM = mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.5, 6), wood, { cast: false }); mastM.position.set(1.2, 3.6, 0); boat.add(mastM);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.6), new THREE.MeshStandardMaterial({ color: 0xe9dcc0, emissive: 0xe9dcc0, emissiveIntensity: 0.35, side: THREE.DoubleSide })); sail.position.set(1.2, 4.6, 0.05); boat.add(sail);
    const lantern = glow(0xffc56e, 3, 0.7); lantern.position.set(-3.6, 1.6, 0); boat.add(lantern);
    boat.position.set(x0 + L * 0.42, WATER + 0.35, -17); boat.rotation.y = 0.25; set.add(boat);
  }

  // La Ribeira: tres bancales de casas estrechas de colores, en ladera, al otro lado del río.
  const quayZ = -74, quayTop = -1.4;
  const base = mesh(new THREE.BoxGeometry(320, 7, 120), lit(0x5c5648, 0.12), { cast: false });
  base.position.set(x0 + 60, quayTop - 3.5, quayZ - 60); set.add(base);
  const fronts = [0xe3b04b, 0xc8553d, 0x6f9ac8, 0xf2ede2, 0xe9c46a, 0xe9a3a0, 0x7fae8c, 0xd9763f, 0xf2ede2, 0x4f7fae];
  const roofM = lit(0xa8573a, 0.18), winM = new THREE.MeshBasicMaterial({ color: 0xffd58a });
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let r = 0; r < 3; r++) {
    const yb = quayTop + r * 6.5, z = quayZ - 6 - r * 11;
    if (r) { const terr = mesh(new THREE.BoxGeometry(300, 6.5 * r, 14), lit(0x4c463c, 0.1), { cast: false }); terr.position.set(x0 + 60, quayTop + (6.5 * r) / 2, z - 5); set.add(terr); }
    for (let x = x0 - 70; x < x0 + 190;) {
      const w = 3.2 + rnd() * 1.8, h = 7 + rnd() * 5, col = fronts[Math.floor(rnd() * fronts.length)];
      const hs = mesh(new THREE.BoxGeometry(w - 0.12, h, 7), lit(col, 0.24), { cast: false }); hs.position.set(x + w / 2, yb + h / 2, z); set.add(hs);
      const roof = mesh(new THREE.BoxGeometry(w + 0.1, 0.35, 7.3), roofM, { cast: false }); roof.position.set(x + w / 2, yb + h + 0.17, z); set.add(roof);
      for (let f = 0; f < Math.floor(h / 2.6); f++) if (rnd() > 0.45) {
        const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.1), winM); wn.position.set(x + w / 2 + (rnd() - 0.5) * (w - 1.6), yb + 1.6 + f * 2.5, z + 3.52); set.add(wn);
      }
      x += w;
    }
  }

  // Torre dos Clérigos, arriba en la ladera.
  {
    const t = new THREE.Group(), st = lit(0xcfc6b4, 0.4), dark = lit(0x8f8676, 0.3);
    [[6.5, 22, 11], [5.6, 12, 28], [4.4, 9, 38.5], [3.2, 6, 46]].forEach(([w, h, y]) => { const b = mesh(new THREE.BoxGeometry(w, h, w), st, { cast: false }); b.position.y = y; t.add(b); });
    [22.2, 34.2, 43.2].forEach((y, i) => { const c = mesh(new THREE.BoxGeometry(7.4 - i * 1.2, 0.6, 7.4 - i * 1.2), dark, { cast: false }); c.position.y = y; t.add(c); });
    const dome = mesh(new THREE.SphereGeometry(1.7, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), dark, { cast: false }); dome.position.y = 49; t.add(dome);
    const spire = mesh(new THREE.ConeGeometry(0.35, 4, 6), dark, { cast: false }); spire.position.y = 52.5; t.add(spire);
    const clock = new THREE.Mesh(new THREE.CircleGeometry(1.1, 20), new THREE.MeshBasicMaterial({ color: 0xfff1c0 })); clock.position.set(0, 37, 2.21); t.add(clock);
    const halo = glow(0xffd9a0, 40, 0.3); halo.position.y = 34; t.add(halo);
    t.position.set(x0 + L * 0.8, quayTop + 16, quayZ - 46); set.add(t);
    caption(set, x0 + L * 0.8, quayTop + 72, quayZ - 46, "Torre dos Clérigos", 4.6);
  }

  // Gaia: Mosteiro da Serra do Pilar (iglesia circular con cúpula) sobre un alto, al final del puente.
  {
    const g = new THREE.Group(), wh = lit(0xe9e2d2, 0.35);
    const hill = mesh(new THREE.SphereGeometry(13, 20, 12), mat(0x23403c, { roughness: 0.95 }), { cast: false }); hill.scale.y = 0.42; g.add(hill);
    const drum = mesh(new THREE.CylinderGeometry(5, 5.2, 6, 20), wh, { cast: false }); drum.position.y = 8; g.add(drum);
    const dome = mesh(new THREE.SphereGeometry(5.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), lit(0xb9b2a2, 0.3), { cast: false }); dome.position.y = 11; g.add(dome);
    const top = mesh(new THREE.CylinderGeometry(0.7, 0.8, 1.6, 10), wh, { cast: false }); top.position.y = 16.6; g.add(top);
    const halo = glow(0xffe2b0, 26, 0.28); halo.position.y = 10; g.add(halo);
    g.position.set(x0 + L + 24, 0, -40); g.scale.setScalar(0.75); set.add(g);
    caption(set, x0 + L + 24, 14.5, -40, "Serra do Pilar", 2.2);
  }

  [[-6, -6, 1.1], [-12, -9, 1.3], [-16, -5.5, 1.0]].forEach(([x, z, sc]) => tree(set, x0 + x, z, sc));
  sign(set, x0 - 1.6, -3.3, ["BRIDGE 04", "Porto", "DOM LUÍS I · 2022"]);

  return { lampXs, streaks };
}
