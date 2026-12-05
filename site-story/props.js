// Piezas comunes a todos los puentes: barandilla roja, farolas, carteles, árboles, arco de checkpoint, valla.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RED, AMBER, W, WATER, canvasTex, glow, mat, mesh } from "./util.js";

export const redMetal = mat(RED, { roughness: 0.45, metalness: 0.25 });
export const iron = mat(0x1c2030, { roughness: 0.5, metalness: 0.4 });

// Barandilla roja a ambos lados, siguiendo la rasante. `lift` = altura del bordillo.
export function railing(group, x0, L, deckY, lift = 0.28) {
  const postGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.85, 8);
  for (const side of [-1, 1]) {
    const z = side * (W / 2 + 0.04);
    for (let x = x0; x <= x0 + L + 0.01; x += 2) {
      const p = mesh(postGeo, redMetal, { receive: false });
      p.position.set(x, deckY(x) + lift + 0.42, z);
      group.add(p);
      if (x < x0 + L - 0.01) {
        const dy = deckY(x + 2) - deckY(x), len = Math.hypot(2, dy);
        for (const h of [0.52, 0.86]) {
          const r = mesh(new THREE.CylinderGeometry(0.035, 0.035, len, 6), redMetal, { receive: false });
          r.rotation.z = Math.atan2(dy, 2) - Math.PI / 2;
          r.position.set(x + 1, deckY(x) + dy / 2 + lift + h, z);
          group.add(r);
        }
      }
    }
  }
}

// Bordillo de piedra a ambos lados.
export function curbs(group, x0, L, deckY, material, { top = 0.28, bottom = 0.25 } = {}) {
  for (const side of [-1, 1]) {
    const s = new THREE.Shape();
    s.moveTo(x0 - 1, deckY(x0 - 1) + top);
    for (let x = x0 - 1; x <= x0 + L + 1; x += 1) s.lineTo(x, deckY(x) + top);
    for (let x = x0 + L + 1; x >= x0 - 1; x -= 1) s.lineTo(x, deckY(x) - bottom);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: false });
    g.translate(0, 0, side * (W / 2 + 0.04) - 0.21);
    group.add(mesh(g, material));
  }
}

const streakTex = canvasTex(32, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "rgba(255,255,255,0.9)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const side = g.createLinearGradient(0, 0, w, 0);
  side.addColorStop(0, "rgba(0,0,0,1)"); side.addColorStop(0.5, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = side; g.fillRect(0, 0, w, h);
});
const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: AMBER, emissiveIntensity: 3.2 });

// Farolas a ambos lados en cada x. Devuelve los reflejos en el agua (para animarlos).
// La luz real la pone el motor con un grupo fijo de luces que se reparte por etapa.
export function lamps(group, xs, deckY, lift = 0.28) {
  const streaks = [];
  for (const x of xs) for (const side of [-1, 1]) {
    const z = side * (W / 2 + 0.04), base = deckY(x) + lift;
    const pole = mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.0, 8), iron, { receive: false });
    pole.position.set(x, base + 1.5, z);
    const collar = mesh(new THREE.SphereGeometry(0.13, 12, 8), iron, { receive: false });
    collar.position.set(x, base + 3.02, z);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), bulbMat);
    bulb.position.set(x, base + 3.3, z);
    const halo = glow(AMBER, 3.2, 0.42); halo.position.copy(bulb.position);
    group.add(pole, collar, bulb, halo);
    if (side === 1) {
      const st = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 13), new THREE.MeshBasicMaterial({
        map: streakTex, color: AMBER, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      st.rotation.x = -Math.PI / 2; st.position.set(x, WATER + 0.03, z + 7.2);
      group.add(st); streaks.push(st);
    }
  }
  return streaks;
}

export function sign(group, x, z, lines, { rot = -0.25, accent = "#e8766b" } = {}) {
  const tex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = "#161514"; g.fillRect(0, 0, w, h);
    g.strokeStyle = accent; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = accent; g.font = "600 30px 'IBM Plex Mono', monospace";
    g.fillText(lines[0], w / 2, 62);
    g.fillStyle = "#ece9e3"; g.font = "400 84px 'Instrument Serif', Georgia, serif";
    g.fillText(lines[1], w / 2, 138);
    g.fillStyle = "rgba(243,236,221,0.7)"; g.font = "500 28px 'IBM Plex Mono', monospace";
    g.fillText(lines[2] || "", w / 2, 206);
  });
  const grp = new THREE.Group();
  for (const dx of [-0.9, 0.9]) {
    const post = mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), iron); post.position.set(dx, 1.3, 0); grp.add(post);
  }
  const board = mesh(new RoundedBoxGeometry(2.6, 1.3, 0.1, 3, 0.05), mat(0x161514));
  board.position.set(0, 2.35, 0); grp.add(board);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.25), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.4 }));
  face.position.set(0, 2.35, 0.056); grp.add(face);
  grp.position.set(x, 0, z); grp.rotation.y = rot;
  group.add(grp);
}

// Cartelito flotante con el nombre de un monumento del paisaje (Rodrigo, 6 dic 2026).
// `size` = alto en unidades de escena: cuanto más lejos el monumento, más grande. Mira siempre a cámara y no le afecta la niebla.
// La cámara corta por arriba los monumentos altos y lejanos: el cartel baja hasta donde sí se ve (queda sobre el cuerpo del monumento).
export const captions = [];
export function caption(group, x, y, z, text, size = 4) {
  size *= 1.25;
  y = Math.min(y, 3 + 0.10 * (Math.abs(z) + 10) - size);       // depthTest off: farolas y casas de delante no lo cortan
  const W = Math.max(190, Math.round(text.length * 27 + 70));
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false, map: canvasTex(W, 96, (g, w, h) => {
    g.fillStyle = "rgba(18,18,17,0.78)"; g.beginPath(); g.roundRect(4, 12, w - 8, h - 30, 27); g.fill();
    g.lineWidth = 3; g.strokeStyle = "rgba(243,236,221,0.55)"; g.stroke();
    g.beginPath(); g.moveTo(w / 2 - 9, h - 19); g.lineTo(w / 2, h - 5); g.lineTo(w / 2 + 9, h - 19); g.closePath(); g.fillStyle = "rgba(243,236,221,0.55)"; g.fill();
    g.fillStyle = "#f3ecdd"; g.font = "500 38px 'IBM Plex Mono', monospace"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text.toUpperCase(), w / 2, 40);
  }) }));
  s.scale.set(size * W / 96, size, 1); s.position.set(x, y + size / 2, z); s.renderOrder = 5; s.userData.text = text;
  group.add(s); captions.push(s);
}

const trunkM = mat(0x2b2030), leafA = mat(0x1f4d48, { roughness: 0.9 }), leafB = mat(0x2b6a58, { roughness: 0.9 });
const orangeM = new THREE.MeshStandardMaterial({ color: 0xff9a2e, emissive: 0xff7a10, emissiveIntensity: 0.6, roughness: 0.5 });

export function tree(group, x, z, s = 1, { oranges = false } = {}) {
  const g = new THREE.Group();
  const tr = mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.2, 8), trunkM); tr.position.y = 1.1; g.add(tr);
  const blobs = oranges ? [[0, 3.0, 0, 1.3]] : [[0, 2.9, 0, 1.25], [0.7, 2.4, 0.3, 0.9], [-0.6, 2.5, -0.2, 0.95], [0.1, 3.7, 0.1, 0.8]];
  blobs.forEach(([a, b, c, r], i) => {
    const f = mesh(new THREE.SphereGeometry(r, 16, 12), i % 2 ? leafB : leafA); f.position.set(a, b, c); g.add(f);
  });
  if (oranges) for (let i = 0; i < 11; i++) {       // naranjo sevillano
    const a = i * 2.4, e = 0.25 + ((i * 37) % 10) / 9;
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), orangeM);
    o.position.set(Math.cos(a) * Math.sin(e) * 1.3, 3.0 + Math.cos(e) * 1.3 - 0.35, Math.sin(a) * Math.sin(e) * 1.3); g.add(o);
  }
  g.position.set(x, 0, z); g.scale.setScalar(s);
  group.add(g);
}

const palmLeaf = mat(0x2a6a4a, { roughness: 0.9 });
export function palm(group, x, y, z, h = 7) {
  const g = new THREE.Group();
  const tr = mesh(new THREE.CylinderGeometry(0.16, 0.26, h, 8), mat(0x4a3a30)); tr.position.y = h / 2; g.add(tr);
  for (let i = 0; i < 8; i++) {
    const holder = new THREE.Group(); holder.position.y = h; holder.rotation.y = (i / 8) * Math.PI * 2;
    const f = mesh(new THREE.SphereGeometry(0.5, 10, 8), palmLeaf); f.scale.set(3.4, 0.22, 0.7); f.position.set(1.3, -0.25, 0); f.rotation.z = -0.5;
    holder.add(f); g.add(holder);
  }
  g.position.set(x, y, z); group.add(g);
}

// Arco rojo con farol y anillo en el suelo: el checkpoint del final de cada puente.
export function checkpointArch(group, x, y) {
  const g = new THREE.Group();
  for (const side of [-1, 1]) {
    const p = mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.7, 12), redMetal); p.position.set(0, 1.85, side * 2.25); g.add(p);
    const foot = mesh(new THREE.SphereGeometry(0.24, 12, 8), redMetal); foot.position.set(0, 0.2, side * 2.25); g.add(foot);
  }
  const arch = mesh(new THREE.TorusGeometry(2.25, 0.11, 10, 40, Math.PI), redMetal);
  arch.rotation.y = Math.PI / 2; arch.position.set(0, 3.7, 0); g.add(arch);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), new THREE.MeshStandardMaterial({ color: 0xfff1c0, emissive: AMBER, emissiveIntensity: 3.5 }));
  lantern.position.set(0, 5.1, 0); g.add(lantern);
  const chain = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 6), iron); chain.position.set(0, 5.65, 0); g.add(chain);
  const lh = glow(AMBER, 5, 0.5); lh.position.copy(lantern.position); g.add(lh);
  const light = new THREE.PointLight(0xffc56e, 40, 16, 1.8); light.position.set(0, 4.9, 0); g.add(light);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.6, 48), new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.05, 0); g.add(ring);
  g.position.set(x, y, 0);
  group.add(g);
  return ring;
}

// Valla de obra: hasta aquí llega lo construido.
export function barrier(group, x) {
  const stripeTex = canvasTex(128, 32, (g, w, h) => {
    g.fillStyle = "#f2c14e"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#161a2a";
    for (let i = -h; i < w; i += 32) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + 16, h); g.lineTo(i + 32, 0); g.lineTo(i + 16, 0); g.fill(); }
  });
  const bar = mesh(new THREE.BoxGeometry(0.12, 0.35, W - 0.4), new THREE.MeshStandardMaterial({ map: stripeTex }));
  bar.position.set(x, 0.95, 0); group.add(bar);
  for (const z of [-2, 2]) {
    const leg = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), iron); leg.position.set(x, 0.6, z); group.add(leg);
    const blink = glow(0xff7a3c, 1.6, 0.9); blink.position.set(x, 1.35, z); group.add(blink);
  }
}
