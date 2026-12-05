// Puente 05 · CoverExperiences — Puente de los Remedios, Sevilla: viga de hormigón de cinco vanos sobre pilas esbeltas.
// Por el camino: la Torre del Oro (cerca) y la Giralda; al llegar a Los Remedios, la portada de la Feria
// encendida y las casetas de rayas. Guirnaldas de farolillos en el puente: es la etapa de ocio nocturno y eventos.
import * as THREE from "three";
import { W, canvasTex, glow, lit, mat, mesh } from "../util.js";
import { curbs, railing, lamps, sign, tree, palm, caption } from "../props.js";
import { torreDelOro, giralda } from "./triana.js";

export function build({ set, x0, L, deckY }) {
  const concrete = mat(0xc4c0b6, { roughness: 0.9 });
  const concreteDark = mat(0xa9a59b, { roughness: 0.92 });
  const SPANS = 5;
  const u = (x) => (x - x0) / L;
  const depth = (x) => 0.6 + 1.0 * Math.pow(Math.abs(Math.cos(Math.PI * SPANS * u(x))), 4);   // canto mayor sobre las pilas

  // Tablero acartelado.
  const s = new THREE.Shape();
  s.moveTo(x0 - 1, 0);
  for (let x = x0; x <= x0 + L; x += 0.5) s.lineTo(x, deckY(x));
  s.lineTo(x0 + L + 1, 0); s.lineTo(x0 + L + 1, -1.6);
  for (let x = x0 + L; x >= x0; x -= 0.5) s.lineTo(x, deckY(x) - depth(x));
  s.lineTo(x0 - 1, -1.6); s.closePath();
  const slab = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false });
  slab.translate(0, 0, -W / 2);
  set.add(mesh(slab, concrete));
  curbs(set, x0, L, deckY, concreteDark);

  // Pilas.
  const pierXs = [1, 2, 3, 4].map((k) => x0 + (L * k) / SPANS);
  for (const px of pierXs) {
    const top = deckY(px) - depth(px), h = top + 8;
    const p = mesh(new THREE.CylinderGeometry(0.75, 1.0, h, 4), concreteDark); p.rotation.y = Math.PI / 4; p.scale.z = (W + 0.4) / 1.5; p.rotation.y = 0;
    p.position.set(px, top - h / 2, 0); set.add(p);
  }

  railing(set, x0, L, deckY);
  const lampXs = [x0 + 0.6, ...pierXs, x0 + L - 0.6, x0 + L / 2];
  const streaks = lamps(set, lampXs, deckY);

  // Guirnaldas de farolillos entre las farolas del lado lejano.
  const posts = [...lampXs].sort((a, b) => a - b);
  const paper = [0xff4b3e, 0xfff1c0, 0x3fae6a, 0xf2c14e].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.75, roughness: 0.6 }));
  const lanternGeo = new THREE.SphereGeometry(0.13, 10, 8);
  let n = 0;
  for (let i = 0; i < posts.length - 1; i++) {
    const a = posts[i], b = posts[i + 1], count = Math.max(4, Math.round((b - a) / 1.3));
    for (let k = 1; k < count; k++) {
      const t = k / count, x = a + (b - a) * t;
      const l = new THREE.Mesh(lanternGeo, paper[n++ % paper.length]); l.scale.y = 1.25;
      l.position.set(x, deckY(x) + 0.28 + 3.0 - 0.9 * 4 * t * (1 - t), -(W / 2 + 0.04)); set.add(l);
    }
  }

  // Fondo: muelle con la Torre del Oro en primer término y la Giralda detrás.
  const quayZ = -62, quayTop = -1.4;
  const quay = mesh(new THREE.BoxGeometry(320, 7, 100), lit(0x6f6857, 0.12), { cast: false });
  quay.position.set(x0 + 60, quayTop - 3.5, quayZ - 50); set.add(quay);
  for (let x = x0 - 60; x <= x0 + 190; x += 13) {
    palm(set, x + 5, quayTop, quayZ - 3, 7 + ((x * 7) % 3));
    const l = glow(0xffc56e, 4.5, 0.5); l.position.set(x, quayTop + 1.2, quayZ + 0.4); set.add(l);
  }
  const fronts = [0xf2ede2, 0xe9dcc0, 0xf2ede2, 0xe3b04b, 0xf2ede2, 0xd9c7a6];
  for (let i = 0; i < 26; i++) {
    const w = 8 + (i % 3) * 2, h = 7 + ((i * 5) % 4) * 1.6;
    const hs = mesh(new THREE.BoxGeometry(w - 0.4, h, 10), lit(fronts[i % fronts.length], 0.2), { cast: false });
    hs.position.set(x0 - 60 + i * 10, quayTop + h / 2, quayZ - 26 - (i % 2) * 3); set.add(hs);
  }
  torreDelOro(set, x0 + 44, quayTop, quayZ - 5, 1.5);
  giralda(set, x0 + 112, quayTop, quayZ - 56, 0.8);
  caption(set, x0 + 44, quayTop + 28, quayZ - 5, "Torre del Oro", 2.9);
  caption(set, x0 + 112, quayTop + 46, quayZ - 56, "La Giralda", 4.6);

  // Los Remedios: portada de la Feria, encendida.
  const portada = canvasTex(1024, 640, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#6f6450";                              // estructura en penumbra: lo que brilla son las bombillas
    g.fillRect(110, 210, 804, 430);                       // cuerpo
    g.fillRect(60, 130, 120, 510); g.fillRect(844, 130, 120, 510);   // torres laterales
    g.fillRect(332, 110, 360, 110);                       // cuerpo central alto
    const tri = (cx, base, top, half) => { g.beginPath(); g.moveTo(cx - half, base); g.lineTo(cx, top); g.lineTo(cx + half, base); g.fill(); };
    tri(120, 130, 40, 60); tri(904, 130, 40, 60); tri(512, 110, 20, 180);
    g.fillStyle = "#8a2a22";                              // bandas rojas
    for (const y of [210, 300, 222]) g.fillRect(110, y, 804, 8);
    g.fillRect(60, 130, 120, 8); g.fillRect(844, 130, 120, 8); g.fillRect(332, 110, 360, 8);
    g.fillStyle = "#235c3b";
    for (let x = 120; x < 914; x += 46) g.fillRect(x, 236, 22, 52);
    const arches = [[512, 330, 150], [240, 400, 90], [784, 400, 90]];
    g.globalCompositeOperation = "destination-out";
    for (const [cx, top, r] of arches) { g.beginPath(); g.moveTo(cx - r, h); g.lineTo(cx - r, top + r); g.arc(cx, top + r, r, Math.PI, 0); g.lineTo(cx + r, h); g.fill(); }
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#fff6cc";                              // bombillas
    const dot = (x, y) => { g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill(); };
    for (const [cx, top, r] of arches) {
      for (let a = Math.PI; a <= Math.PI * 2 + 0.001; a += 0.11) dot(cx + Math.cos(a) * (r + 10), top + r + Math.sin(a) * (r + 10));
      for (let y = top + r; y < h; y += 16) { dot(cx - r - 10, y); dot(cx + r + 10, y); }
    }
    for (let x = 116; x < 914; x += 16) { dot(x, 204); dot(x, 316); }
    for (let x = 66; x < 180; x += 16) { dot(x, 124); dot(x + 784, 124); }
    for (let y = 140; y < h; y += 16) { dot(66, y); dot(174, y); dot(850, y); dot(958, y); }
    for (let x = 338; x < 692; x += 16) dot(x, 104);
    for (let k = 0; k <= 12; k++) { dot(332 + k * 15, 110 - k * 7.5); dot(692 - k * 15, 110 - k * 7.5); dot(60 + k * 5, 130 - k * 7.5); dot(180 - k * 5, 130 - k * 7.5); dot(844 + k * 5, 130 - k * 7.5); dot(964 - k * 5, 130 - k * 7.5); }
  });
  const gate = new THREE.Mesh(new THREE.PlaneGeometry(32, 20), new THREE.MeshBasicMaterial({ map: portada, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }));
  gate.position.set(x0 + L + 22, 10, -24); gate.rotation.y = -0.3; set.add(gate);
  caption(set, x0 + L + 22, 21, -24, "Feria de Abril", 1.7);
  const gateGlow = glow(0xffd58a, 40, 0.14); gateGlow.position.set(x0 + L + 22, 10, -23); set.add(gateGlow);

  // Casetas de rayas.
  const stripes = (a, b) => { const t = canvasTex(64, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 8, 0, 8, 64); } }); return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3, roughness: 0.8 }); };
  const tents = [stripes("#c0362c", "#f4efe6"), stripes("#2f7d4f", "#f4efe6")];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const box = mesh(new THREE.BoxGeometry(3.6, 2.8, 3.4), tents[i % 2]); box.position.y = 1.4; g.add(box);
    const roof = mesh(new THREE.ConeGeometry(2.9, 1.6, 4), tents[i % 2]); roof.rotation.y = Math.PI / 4; roof.position.y = 3.6; g.add(roof);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2), new THREE.MeshBasicMaterial({ color: 0xffd58a })); door.position.set(0, 1.0, 1.71); g.add(door);
    g.position.set(x0 + L + 5 + i * 4.1, 0, -8.5 - (i % 2) * 0.6); set.add(g);
  }

  [[-5, -5.5, 0.9], [-10, -7, 1.0], [-15, -5.5, 0.95]].forEach(([x, z, sc]) => tree(set, x0 + x, z, sc, { oranges: true }));
  sign(set, x0 - 1.6, -3.3, ["BRIDGE 05", "Seville", "LOS REMEDIOS · 2024"]);

  return { lampXs, streaks };
}
