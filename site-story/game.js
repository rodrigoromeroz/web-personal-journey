// v3 "I find bridges" — motor. Tercera persona, scroll = andar.
// Cada puente es una etapa con su propio decorado (bridges/*.js); el motor pone el personaje,
// los logros, el checkpoint, el HUD y el cambio de ciudad entre etapas.
// Three.js desde CDN (ver importmap en index.html).

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { STAGES, TOTAL_ITEMS, PHOTOS } from "./content.js";
import { RED, AMBER, W, WATER, canvasTex, glowTex, glow, mat, mesh } from "./util.js";
import { sign, checkpointArch, barrier, captions } from "./props.js";
import { makeCharacter } from "./character.js";
import { build as buildIndianapolis } from "./bridges/indianapolis.js";
import { build as buildTriana } from "./bridges/triana.js";
import { build as buildAlamillo } from "./bridges/alamillo.js";
import { build as buildPorto } from "./bridges/porto.js";
import { build as buildRemedios } from "./bridges/remedios.js";
import { build as buildParis } from "./bridges/paris.js";
import { build as buildFinal } from "./bridges/final.js";

// ---------- Etapas construidas ----------
// Cada puente, algo más largo y más alto que el anterior (interés compuesto), pero cortos:
// el trayecto no debe hacerse largo y el personaje no corre. Huecos de 16 m entre puentes.
// (2026-11-30: segunda ronda de recorte; antes 44–74 m con huecos de 22 m.)
const LAYOUT = [
  { x0: 0, L: 36, rise: 0.9, build: buildIndianapolis },
  { x0: 52, L: 40, rise: 1.5, build: buildTriana },
  { x0: 108, L: 44, rise: 2.1, build: buildAlamillo },
  { x0: 168, L: 50, rise: 2.8, build: buildPorto },
  { x0: 234, L: 54, rise: 3.4, build: buildRemedios },
  { x0: 304, L: 60, rise: 4.0, build: buildParis },
  // Tramo final: puente sin terminar. `endAt` = hasta dónde se puede andar (el tablero se acaba).
  { x0: 380, L: 80, rise: 5.0, build: buildFinal, final: true, endAt: 46 },
];
// Una recogida puede agrupar varios logros (`members`); todos cuentan para la mochila, el XP y las luces del final.
const parts = (it) => it.members ?? [it];
const stages = LAYOUT.map((l, i) => ({
  ...l, i, def: STAGES[i], set: new THREE.Group(), cpX: l.x0 + l.L - 5,
  visited: false, items: [], lampXs: [], streaks: [], ring: null, setback: null,
}));
const last = stages[stages.length - 1];
const START = -11, END = last.x0 + (last.endAt ?? last.L + 9);
// Frontera entre ciudades: a mitad de la orilla que separa dos puentes.
const borders = stages.slice(1).map((s, i) => (stages[i].x0 + stages[i].L + s.x0) / 2);
const stageAt = (x) => borders.filter((b) => x >= b).length;
// Ritmo de paso por etapa: mismo paso en todos los puentes; se acorta el trayecto, no se acelera.
const paceOf = () => 1;

function deckY(x) {
  for (const s of stages) if (x > s.x0 && x < s.x0 + s.L) return s.rise * Math.sin((Math.PI * (x - s.x0)) / s.L);
  return 0;
}

const $ = (id) => document.getElementById(id);
const canvas = $("scene");

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
} catch (err) {
  location.replace("../");           // sin WebGL no hay paseo: directo al CV
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x141a3c, 30, 300);
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);

// ---------- Cielo ----------
scene.background = canvasTex(8, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "#04061a");
  gr.addColorStop(0.45, "#0c1236");
  gr.addColorStop(0.62, "#1b2150");
  gr.addColorStop(0.72, "#3a2a55");
  gr.addColorStop(1, "#141a3c");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

const sky = new THREE.Group();      // estrellas y luna acompañan a la cámara
scene.add(sky);
{
  const n = 700, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, e = 0.12 + Math.random() * 1.2, r = 380;
    pos[i * 3] = Math.cos(a) * Math.cos(e) * r + 30;
    pos[i * 3 + 1] = Math.sin(e) * r;
    pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
  stars.frustumCulled = false; sky.add(stars);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 32), new THREE.MeshBasicMaterial({ color: 0xfff3d6, fog: false }));
  moon.position.set(78, 70, -230); sky.add(moon);
  const halo = glow(0xfff0c8, 90, 0.35); halo.material.fog = false; halo.position.copy(moon.position); sky.add(halo);
}

// ---------- Luces ----------
const hemi = new THREE.HemisphereLight(0x6f86d6, 0x1a1426, 1.25);
scene.add(hemi);
const NIGHT = new THREE.Color(0x141a3c), DAWN = new THREE.Color(0x5a3f66);

const moonLight = new THREE.DirectionalLight(0xa9bcff, 1.7);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
moonLight.shadow.camera.left = -16; moonLight.shadow.camera.right = 16;
moonLight.shadow.camera.top = 14; moonLight.shadow.camera.bottom = -14;
moonLight.shadow.camera.near = 1; moonLight.shadow.camera.far = 70;
moonLight.shadow.bias = -0.0004; moonLight.shadow.normalBias = 0.03;
moonLight.shadow.radius = 5;
scene.add(moonLight, moonLight.target);

const keyLight = new THREE.PointLight(0xffd9a0, 26, 16, 1.8);     // acompaña al personaje
const rimLight = new THREE.PointLight(0x7fa0ff, 18, 14, 1.8);
scene.add(keyLight, rimLight);

// Grupo fijo de luces de farola: se reparten por las farolas de la etapa activa
// (así el número de luces no cambia y no hay que recompilar materiales al cambiar de ciudad).
const lampLights = Array.from({ length: 7 }, () => {
  const l = new THREE.PointLight(0xffc56e, 0, 15, 1.9); scene.add(l); return l;
});
function assignLampLights(st) {
  lampLights.forEach((l, i) => {
    const x = st.lampXs[i];
    if (x === undefined) { l.intensity = 0; return; }
    l.intensity = 34; l.position.set(x, deckY(x) + 3.4, -W / 2 + 0.6);
  });
}

// ---------- Agua y orillas ----------
{
  const water = mesh(new THREE.PlaneGeometry(900, 500), new THREE.MeshStandardMaterial({ color: 0x0a1433, roughness: 0.22, metalness: 0.1 }), { cast: false });
  water.rotation.x = -Math.PI / 2; water.position.set(100, WATER, -60);
  scene.add(water);

  const grass = mat(0x1d3a3a, { roughness: 0.95 });
  const pathMat = mat(0x8e8474, { roughness: 0.9 });
  const edges = [-140, ...stages.flatMap((s) => [s.x0 + 0.4, s.x0 + s.L - 0.4]), END + 150];
  for (let i = 0; i < edges.length; i += 2) {
    const x0 = edges[i], w = edges[i + 1] - x0;
    const bank = mesh(new RoundedBoxGeometry(w, 9, 300, 3, 0.6), grass, { cast: false });
    bank.position.set(x0 + w / 2, -4.5, -60); scene.add(bank);
    const path = mesh(new THREE.BoxGeometry(w - 1.2, 0.06, W - 0.6), pathMat, { cast: false });
    path.position.set(x0 + w / 2, 0.01, 0); scene.add(path);
  }
}

// ---------- Objetos recogibles ----------
function makeItemMesh(item) {
  const g = new THREE.Group();
  const col = new THREE.Color(item.color);
  const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.45 });
  const dark = mat(0x1a1c2c, { roughness: 0.5 });
  const pale = new THREE.MeshStandardMaterial({ color: 0xfff7e6, emissive: 0xfff7e6, emissiveIntensity: 0.5 });
  const add = (geo, material = m) => { const o = new THREE.Mesh(geo, material); g.add(o); return o; };
  if (item.icon === "book") {
    add(new RoundedBoxGeometry(0.42, 0.54, 0.12, 3, 0.03));
    add(new THREE.BoxGeometry(0.36, 0.48, 0.13), pale).position.x = 0.03;
  } else if (item.icon === "globe") {
    add(new THREE.SphereGeometry(0.27, 20, 16));
    add(new THREE.TorusGeometry(0.36, 0.022, 8, 32), pale).rotation.x = Math.PI / 2.4;
  } else if (item.icon === "ball") {
    add(new THREE.SphereGeometry(0.27, 24, 18));
    const pts = new THREE.IcosahedronGeometry(0.262, 0).getAttribute("position");
    for (let i = 0; i < pts.count; i++) {
      const p = add(new THREE.SphereGeometry(0.085, 5, 4), dark);
      p.position.fromBufferAttribute(pts, i); p.lookAt(0, 0, 0); p.scale.z = 0.25;
    }
  } else if (item.icon === "medal") {
    const disc = add(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 28)); disc.rotation.x = Math.PI / 2; disc.position.y = -0.1;
    const inner = add(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 5), pale); inner.rotation.x = Math.PI / 2; inner.position.y = -0.1;
    add(new THREE.BoxGeometry(0.16, 0.3, 0.03), new THREE.MeshStandardMaterial({ color: RED, emissive: RED, emissiveIntensity: 0.5 })).position.y = 0.24;
  } else if (item.icon === "spark") {
    for (const r of [0, Math.PI / 2]) { const s = add(new THREE.OctahedronGeometry(0.2)); s.scale.set(0.45, 1.9, 0.45); s.rotation.z = r; }
    add(new THREE.SphereGeometry(0.12, 12, 10), pale);
  } else if (item.icon === "trophy") {
    add(new THREE.CylinderGeometry(0.25, 0.12, 0.3, 20)).position.y = 0.12;
    add(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 8)).position.y = -0.12;
    add(new THREE.CylinderGeometry(0.15, 0.17, 0.07, 16)).position.y = -0.24;
    for (const s of [-1, 1]) { const h = add(new THREE.TorusGeometry(0.1, 0.025, 6, 12, Math.PI)); h.position.set(s * 0.24, 0.14, 0); h.rotation.z = -s * Math.PI / 2; }
  } else if (item.icon === "blocks") {
    add(new RoundedBoxGeometry(0.3, 0.5, 0.26, 3, 0.03)).position.set(-0.1, -0.05, 0);
    add(new RoundedBoxGeometry(0.24, 0.3, 0.24, 3, 0.03), pale).position.set(0.17, -0.15, 0);
    add(new THREE.ConeGeometry(0.2, 0.16, 4)).position.set(-0.1, 0.28, 0);
  } else {      // gear
    add(new THREE.TorusGeometry(0.2, 0.075, 10, 24));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, tooth = add(new THREE.BoxGeometry(0.09, 0.1, 0.13));
      tooth.position.set(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0); tooth.rotation.z = a + Math.PI / 2;
    }
  }
  g.add(glow(col, 1.9, 0.5));
  return g;
}

// ---------- Construcción de las etapas ----------
await (document.fonts?.ready ?? Promise.resolve());       // los carteles se pintan con las tipografías

for (const st of stages) {
  scene.add(st.set);
  const built = st.build({ set: st.set, x0: st.x0, L: st.L, deckY });
  st.lampXs = built.lampXs; st.streaks = built.streaks; st.update = built.update;
  if (!st.final) st.ring = checkpointArch(st.set, st.cpX, deckY(st.cpX));

  const next = STAGES[st.i + 1];
  if (next) sign(st.set, st.x0 + st.L + 5, -3.3, next.place
    ? ["NEXT BRIDGE", next.bridge.replace(" Bridge", ""), `${next.place.split(",")[0].toUpperCase()} · ${next.years.slice(0, 4)}`]
    : ["NEXT BRIDGE", "?", "STILL TO FIND"], { rot: -0.3, accent: "#ff8a5c" });
  if (st === last && !st.final) barrier(st.set, END + 2);

  st.items = st.def.items.map((item, i) => {
    const x = st.x0 + item.at * st.L, m = makeItemMesh(item);
    m.position.set(x, deckY(x) + 1.25, 0);
    st.set.add(m);
    return { ...item, x, st, i, mesh: m, state: "idle", t: 0, from: new THREE.Vector3() };
  });
}
const allItems = stages.flatMap((s) => s.items);

// Tropiezos: un obstáculo roto en el camino (p. ej. la red social de Boom que duró seis meses).
for (const st of stages) {
  const sb = st.def.setback;
  if (!sb) continue;
  const x = st.x0 + sb.at * st.L, g = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0x2a2f48, roughness: 0.4, emissive: 0xff3b30, emissiveIntensity: 0.35 });
  const phone = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.74, 0.07, 4, 0.03), shell); g.add(phone);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.6), new THREE.MeshBasicMaterial({ color: 0xff5a4a })); screen.position.z = 0.04; g.add(screen);
  for (const [a, b, r] of [[0.02, 0.1, 0.7], [-0.06, -0.12, -0.5], [0.08, -0.05, 1.9]]) {       // grietas
    const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.36), new THREE.MeshBasicMaterial({ color: 0x1a1c2c })); crack.position.set(a, b, 0.045); crack.rotation.z = r; g.add(crack);
  }
  g.add(glow(0xff3b30, 1.8, 0.45));
  g.position.set(x, deckY(x) + 0.5, 0); g.rotation.set(-0.5, 0.6, 0.3);
  st.set.add(g);
  st.setback = { ...sb, x, mesh: g, hit: false };
}

// Obstáculos: vallas que se saltan y barras bajo las que hay que agacharse, para que el paseo no sea todo recto.
// Uno por puente (Rodrigo, 6 dic 2026), en el hueco más ancho entre logros, tropiezo y checkpoint; el tramo final no lleva. Si no la pasas bien, te caes y sigues.
// En el paseo automático el personaje las pasa solo.
const ageAt = (st, x) => st.def.ageFrom + (st.def.ageTo - st.def.ageFrom) * THREE.MathUtils.smoothstep(x, st.x0, st.x0 + st.L);
for (const st of stages) {
  st.obs = [];
  if (st.final) continue;
  const busy = [st.x0 + 2, ...st.items.map((i) => i.x), ...(st.setback ? [st.setback.x] : []), st.cpX - 3].sort((a, b) => a - b);
  const gaps = busy.slice(1).map((b, i) => ({ x: (busy[i] + b) / 2, w: b - busy[i] })).filter((g) => g.w >= 3.6);
  const spots = gaps.sort((a, b) => b.w - a.w).slice(0, 1).map((g) => g.x).sort((a, b) => a - b);
  spots.forEach((x, k) => {
    const type = (st.i + k) % 2 ? "duck" : "jump", y = deckY(x), g = new THREE.Group();
    g.position.set(x, y, 0);
    // Bien visibles de lejos: piezas gruesas con luz propia, halo, franja en el suelo y un cartel flotante que dice qué hacer.
    const col = type === "jump" ? 0xffd23f : 0x4fd8ff;                  // amarillo = saltar, azul = agacharse (el rojo es de las barandillas)
    const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.0, roughness: 0.4 });
    const post = mat(0x1a1c2c, { roughness: 0.6 });
    let top;
    if (type === "jump") {
      for (const z of [-1.0, 1.0]) { const p = mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.62, 10), post); p.position.set(0, 0.31, z); g.add(p); }
      const bar = mesh(new RoundedBoxGeometry(0.14, 0.2, 2.2, 2, 0.05), m); bar.position.y = 0.58; g.add(bar);
      const low = mesh(new RoundedBoxGeometry(0.1, 0.12, 2.0, 2, 0.04), m); low.position.y = 0.28; g.add(low);
      const gl = glow(col, 3.2, 0.55); gl.position.y = 0.5; g.add(gl);
      top = 1.9;
    } else {
      const sy = 0.7 + (0.3 * (ageAt(st, x) - 15)) / 7, H = 1.62 * sy;      // a la altura del personaje a esa edad: de pie no pasa
      for (const z of [-1.15, 1.15]) { const p = mesh(new THREE.CylinderGeometry(0.08, 0.09, H + 0.45, 10), post); p.position.set(0, (H + 0.45) / 2, z); g.add(p); }
      const beam = mesh(new RoundedBoxGeometry(0.22, 0.34, 2.45, 2, 0.06), m); beam.position.y = H + 0.17; g.add(beam);
      const gl = glow(col, 3.6, 0.55); gl.position.y = H + 0.17; g.add(gl);
      top = H + 1.25;
    }
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 2.3), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55 }));
    strip.rotation.x = -Math.PI / 2; strip.position.y = 0.05; g.add(strip);
    const hex = "#" + col.toString(16).padStart(6, "0");
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, map: canvasTex(256, 128, (c, w, h) => {
      c.fillStyle = "rgba(18,18,17,0.88)"; c.beginPath(); c.roundRect(6, 14, w - 12, h - 28, 46); c.fill();
      c.lineWidth = 6; c.strokeStyle = hex; c.stroke();
      c.fillStyle = hex; c.font = '600 46px "IBM Plex Mono", monospace'; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(type === "jump" ? "↑ JUMP" : "↓ DUCK", w / 2, h / 2 + 3);
    }) }));
    label.scale.set(1.9, 0.95, 1); label.position.set(x, y + top, 0); st.set.add(label);   // fuera del grupo: no se tumba con la valla
    st.set.add(g);
    st.obs.push({ type, x, mesh: g, down: false, label, top: y + top });
  });
}
const hinted = { jump: false, duck: false };

// ---------- Personaje ----------
const hero = makeCharacter();
scene.add(hero.root);

// ---------- HUD ----------
const ICONS = {
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>',
  ball: '<circle cx="12" cy="12" r="8.5"/><path d="m12 8 3.5 2.6-1.3 4.1H9.8l-1.3-4.1L12 8zM12 3.5V8M20 10.2l-4.5.4M17 19l-2.8-4.3M7 19l2.8-4.3M4 10.2l4.5.4"/>',
  medal: '<circle cx="12" cy="15" r="5.5"/><path d="M8.5 3h7l-2 6.5h-3L8.5 3z"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2"/>',
  spark: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8.5 20h7"/>',
  blocks: '<path d="M4 20V10h7v10M11 20V4h9v16M3 20h18M14 8h3M14 12h3M14 16h3M6.5 13.5h2"/>',
};
const svg = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.spark}</svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tint = (c) => (c === "#ffffff" ? "#dfe6ff" : c);

// Huecos de imagen: si el archivo está en PHOTOS se pinta; si no, queda el recuadro (visible solo en local).
if (["localhost", "127.0.0.1"].includes(location.hostname)) document.body.classList.add("show-slots");
const photoOf = (name) => (PHOTOS.includes(name) ? `assets/story/${name}` : null);
const stagePhoto = (d) => `${d.n}-${d.id}.jpg`;
function fillSlot(el, name) {
  el.dataset.img = `assets/story/${name}`;
  const src = photoOf(name);
  el.innerHTML = src ? `<img src="${esc(src)}" alt="">` : "";
}

const slotsEl = $("inv-slots");
const bridgesEl = $("bridges");
STAGES.forEach((s, i) => {                       // minimapa: los puentes construidos son botones para saltar a ellos
  const n = document.createElement("button");
  n.type = "button"; n.className = "node";
  n.innerHTML = `<span><b>${esc(s.n)}</b><em> ${esc(s.short)}</em></span><div class="bar"><i></i></div>`;
  if (stages[i]) { n.title = `Go to bridge ${s.n} · ${s.title}`; n.addEventListener("click", () => jumpTo(i)); }
  else { n.disabled = true; n.title = `${s.title} · under construction`; }
  bridgesEl.appendChild(n);
});
const nodes = [...bridgesEl.children];

// Curva de interés compuesto.
const curveY = (u) => 40 - 36 * ((Math.exp(3.2 * u) - 1) / (Math.exp(3.2) - 1));
const curvePath = (to) => {
  let d = "";
  for (let i = 0; i <= 40; i++) { const u = (to * i) / 40; d += `${i ? "L" : "M"}${(4 + u * 152).toFixed(1)} ${curveY(u).toFixed(1)}`; }
  return d;
};
$("xp-track").setAttribute("d", curvePath(1));
let cur = -1, collected = 0, xpShown = 100;
const xpFor = (n) => Math.round(100 * Math.pow(1.12, n));
const doneIn = (st) => st.items.filter((i) => i.state === "done").length;
function drawXP() {
  const u = collected / TOTAL_ITEMS;
  $("xp-fill").setAttribute("d", curvePath(Math.max(u, 0.001)));
  $("xp-dot").setAttribute("cx", 4 + u * 152); $("xp-dot").setAttribute("cy", curveY(u));
  $("inv-count").textContent = doneIn(stages[cur]);
}

// Tarjeta grande al recoger un logro (con imagen si el objeto trae `image`).
let pickupTimer;
function showPickup(it) {
  const inFlight = (list) => list.filter((o) => o.state === "pop" || o.state === "fly");
  const n = doneIn(it.st) + inFlight(it.st.items).length;
  const total = collected + inFlight(allItems).reduce((a, o) => a + parts(o).length, 0), w = parts(it).length;
  const el = $("pickup");
  el.style.setProperty("--c", tint(it.color));
  const img = it.image || photoOf(`${it.id}.jpg`);
  $("pickup-art").innerHTML = img ? `<img src="${esc(img)}" alt="">` : svg(it.icon);
  $("pickup-art").title = img ? "" : `assets/story/${it.id}.jpg`;
  $("pickup-kind").textContent = `${it.kind} · ${n} of ${it.st.items.length}`;
  $("pickup-label").textContent = it.label;
  $("pickup-note").textContent = it.note;
  $("pickup-list").innerHTML = it.members ? it.members.map((m) => `<li><b>${esc(m.label)}</b> · ${esc(m.note)}</li>`).join("") : "";
  $("pickup-xp").textContent = `Compound XP ${xpFor(total - w)} → ${xpFor(total)}`;
  el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
  clearTimeout(pickupTimer); pickupTimer = setTimeout(() => el.classList.remove("show"), innerWidth <= 820 ? 2800 : it.members ? 6000 : 4200);   // en móvil se va antes
}

let toastTimer;
function toast(html) {
  const t = $("toast"); t.innerHTML = html; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

// Al entrar en una etapa: decorado, luces, mochila del puente, tarjetas.
function enterStage(i) {
  cur = i;
  const st = stages[i], d = st.def;
  stages.forEach((s) => (s.set.visible = s === st));
  assignLampLights(st);

  slotsEl.innerHTML = "";
  st.items.forEach((it) => {
    const el = document.createElement("div");
    el.className = "slot" + (it.state === "done" ? " got" : "");
    el.style.setProperty("--c", tint(it.color)); el.title = it.label; el.innerHTML = svg(it.icon);
    slotsEl.appendChild(el);
  });
  $("inv-total").textContent = st.items.length;
  drawXP();

  const all = d.items.flatMap(parts);
  const kinds = [...new Set(all.map((x) => x.kind))].map((k) => { const n = all.filter((x) => x.kind === k).length; return `${n} ${k.toLowerCase()}${n > 1 ? "s" : ""}`; });
  $("teaser-eyebrow").textContent = `Bridge ${d.n} · ${d.years}`;
  $("teaser-title").textContent = d.title;
  $("teaser-org").textContent = d.place;
  $("teaser-text").textContent = d.teaser;
  $("teaser-count").textContent = `${all.length} to find · ${kinds.join(" · ")}`;

  $("card-eyebrow").textContent = `Checkpoint ${d.n} · ${d.years}`;
  $("card-title").textContent = d.title;
  $("card-org").textContent = `${d.org} · ${d.place}`;
  fillSlot($("card-photo"), stagePhoto(d));
  $("card-bullets").innerHTML = d.bullets.map((b) => `<li>${esc(b)}</li>`).join("");
  $("card-learning").textContent = d.learning;
  $("card").hidden = !st.visited;        // fija desde el checkpoint hasta el siguiente puente

  $("status-stage").textContent = `Bridge ${d.n}`;
  if (started) history.replaceState(null, "", `#bridge-${i + 1}`);     // enlace directo al puente en el que estás
  nodes.forEach((n, k) => n.classList.toggle("active", k === i));
}

if (STAGES[stages.length]) {
  const next = STAGES[stages.length];
  $("endcard-eyebrow").textContent = `Bridge ${last.def.n} crossed`;
  $("endcard-title").textContent = next.place ? `Next: ${next.bridge}, ${next.place.split(",")[0]}` : next.title;
  $("endcard-org").textContent = next.place ? `${next.years} · ${next.title} · under construction` : "Under construction";
}

const drawer = $("drawer");
function openDrawer() {
  const d = stages[cur].def;
  $("drawer-body").innerHTML = `
    <p class="eyebrow">Bridge ${esc(d.n)} · ${esc(d.years)}</p>
    <h2>${esc(d.title)}</h2>
    <p class="card-org">${esc(d.org)} · ${esc(d.place)}</p>
    <figure class="img-slot" id="drawer-photo"></figure>
    <ul>${d.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
    <h3>What compounded</h3>
    <p class="quote">${esc(d.learning)}</p>
    <h3>In the backpack</h3>
    <div class="rows">${d.items.flatMap(parts).map((it) => `<div class="row"><span>${esc(it.kind)}</span><span>${esc(it.label)}</span></div>`).join("")}</div>
    <h3>The bridge</h3>
    <div class="rows"><div class="row"><span>Crossing</span><span>${esc(d.bridge)} · ${esc(d.bridgeNote)}</span></div></div>`;
  fillSlot($("drawer-photo"), stagePhoto(d));
  drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
}
function closeDrawer() { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); bagOpen = false; }

// Mochila: al pulsarla se abre una vista con lo recogido hasta ahora, por puentes, y el personaje se para (Rodrigo, 6 dic 2026).
let bagOpen = false;
function openBag() {
  if (!started) return;
  const groups = stages.map((st) => ({ d: st.def, got: st.items.filter((i) => i.state === "done") })).filter((g) => g.got.length);
  $("drawer-body").innerHTML = `
    <p class="eyebrow">Backpack · ${collected} of ${TOTAL_ITEMS}</p>
    <h2>What I've picked up so far</h2>
    <p class="card-org">Compound XP ${xpFor(collected)}</p>
    ${groups.length ? groups.map((g) => `
    <h3>Bridge ${esc(g.d.n)} · ${esc(g.d.title)}</h3>
    <div class="rows">${g.got.flatMap(parts).map((it) => `<div class="row"><span>${esc(it.kind)}</span><span>${esc(it.label)}${it.note ? `<i> · ${esc(it.note)}</i>` : ""}</span></div>`).join("")}</div>`).join("")
    : `<p class="bag-empty">Nothing yet. Keep walking: what you find on the bridges ends up here.</p>`}`;
  bagOpen = true; setAuto(false); targetX = charX; keys.clear();
  drawer.scrollTop = 0;
  drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
}
$("inventory").addEventListener("click", openBag);
$("inventory").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); openBag(); } });
$("card-more").addEventListener("click", openDrawer);
$("drawer-close").addEventListener("click", closeDrawer);

// Controles de prototipo: previsualizar el crecimiento y el tropiezo.
let ageOverride = null;
$("proto-age").addEventListener("input", (e) => { ageOverride = Number(e.target.value); $("proto-age-val").textContent = ageOverride; });
$("proto-age").addEventListener("dblclick", () => { ageOverride = null; $("proto-age-val").textContent = "auto"; $("proto-age").value = 15; });
$("finale-again").addEventListener("click", () => jumpTo(0));

// Pantalla previa: "Walk my story" arranca el recorrido; "Read the CV" va a cv.html. cv.html enlaza de vuelta con #walk.
let started = false;
function start() {
  if (started) return;
  started = true;
  document.body.classList.remove("prestart");
  $("intro").classList.add("gone");
  toast(matchMedia("(pointer: coarse)").matches
    ? "<b>Swipe sideways</b> to walk · <b>tap</b> to jump · <b>swipe down</b> to duck"
    : "<b>Scroll</b>, hold <b>→</b> or swipe to walk · <b>↑</b> jump · <b>↓</b> duck");
}
$("start-story").addEventListener("click", start);
// Compartir desde la pantalla final: hoja nativa en móvil, copiar enlace en escritorio.
$("finale-share").addEventListener("click", async () => {
  const url = location.origin + location.pathname;
  const data = { title: document.title, text: "I find bridges. The interest compounds.", url };
  try {
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(url); toast("<b>Link copied</b>"); }
  } catch { /* el usuario canceló */ }
});

// ---------- Pasos de todo el mundo ----------
// Cada pisada del personaje suma a un contador común (D1 en Cloudflare, vía /api/steps). Se envían en lotes;
// si el servidor no responde (o en local sin él), el contador simplemente no se enseña.
const stepsEl = $("steps"), stepsVal = $("steps-value");
let stepsServer = null, stepsPending = 0, stepsSending = 0, stepAcc = 0;
const drawSteps = () => {
  if (stepsServer === null) return;
  stepsVal.textContent = (stepsServer + stepsPending + stepsSending).toLocaleString("en-US");
  stepsEl.hidden = false;
};
function countSteps(phase) {
  stepAcc += phase;
  if (stepAcc < Math.PI) return;
  const n = Math.floor(stepAcc / Math.PI); stepAcc -= n * Math.PI; stepsPending += n; drawSteps();
}
async function sendSteps(leaving = false) {
  if (stepsSending || stepsPending < 1) return;
  stepsSending = Math.min(stepsPending, 300); stepsPending -= stepsSending;
  try {
    const r = await fetch("/api/steps", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ steps: stepsSending }), keepalive: leaving });
    if (!r.ok) throw 0;
    stepsServer = (await r.json()).total - 0; stepsSending = 0;
  } catch { stepsPending += stepsSending; stepsSending = 0; }      // se reintenta en el siguiente envío
  drawSteps();
}
fetch("/api/steps").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && Number.isFinite(d.total)) { stepsServer = d.total; drawSteps(); } }).catch(() => {});
setInterval(() => sendSteps(), 10000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") sendSteps(true); });
window.addEventListener("pagehide", () => sendSteps(true));

// ---------- Entrada: scroll = andar ----------
let charX = START + 3, targetX = charX, speed = 0;
const keys = new Set();
const clampTarget = () => { targetX = THREE.MathUtils.clamp(targetX, Math.max(START, charX - 14), Math.min(END, charX + 14)); };

window.addEventListener("wheel", (e) => {
  if (e.target instanceof Node && drawer.contains(e.target)) return;
  e.preventDefault();
  setAuto(false);
  const unit = e.deltaMode === 1 ? 16 : 1;
  const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  targetX += d * unit * 0.014 * paceOf(cur); clampTarget();
}, { passive: false });

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDrawer();
  if (e.target instanceof HTMLInputElement) return;
  // Andar: ← → (o A / D). Saltar: espacio, ↑ o W. Agacharse: ↓ o S, mantenido.
  if (["ArrowRight", "ArrowLeft", "d", "a"].includes(e.key)) { setAuto(false); keys.add(e.key); e.preventDefault(); }
  else if ([" ", "ArrowUp", "w"].includes(e.key)) { e.preventDefault(); if (!e.repeat && started && !(e.target instanceof HTMLButtonElement)) hero.jump(); }
  else if (["ArrowDown", "s"].includes(e.key)) { keys.add(e.key); e.preventDefault(); }
});
window.addEventListener("keyup", (e) => keys.delete(e.key));

// Botones de avanzar y retroceder: se mantienen pulsados para andar.
for (const [id, key] of [["pad-back", "pad-"], ["pad-fwd", "pad+"]]) {
  const b = $(id);
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); setAuto(false); keys.add(key); try { b.setPointerCapture(e.pointerId); } catch {} });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, () => keys.delete(key));
  b.addEventListener("contextmenu", (e) => e.preventDefault());
}

// Botones de saltar, agacharse (mantenido) y caerse.
$("pad-jump").addEventListener("pointerdown", (e) => { e.preventDefault(); if (started) hero.jump(); });
{
  const b = $("pad-duck");
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); keys.add("pad-duck"); duckUntil = performance.now() + 1400; try { b.setPointerCapture(e.pointerId); } catch {} });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, () => keys.delete("pad-duck"));
}
$("pad-fall").addEventListener("click", () => { if (started) hero.stumble(); });
for (const id of ["pad-jump", "pad-duck", "pad-fall"]) $(id).addEventListener("contextmenu", (e) => e.preventDefault());

// Paseo automático: anda solo, a paso tranquilo para que dé tiempo a leer; se para un momento en cada
// checkpoint y se desactiva en cuanto el usuario toma el control (scroll, teclas, botones, arrastre) o llega al final.
let auto = false, autoHold = 0;
function setAuto(on) {
  if (auto === on) return;
  auto = on; autoHold = 0;
  $("pad-auto").setAttribute("aria-pressed", String(on));
}
$("pad-auto").addEventListener("click", () => setAuto(!auto));

// Salto a un puente concreto: fundido, teletransporte al arranque del puente y vuelta.
let jump = null;
function jumpTo(i) {
  if (jump || !stages[i]) return;
  const d = stages[i].def;
  jump = { i, t: 0, done: false, label: `${d.years.slice(0, 4)} · ${d.place.split(",")[0]}` };
  closeDrawer();
}
window.addEventListener("blur", () => keys.clear());

// Gestos sobre la escena (móvil): deslizar de lado = andar; toque corto o deslizar hacia arriba = saltar;
// deslizar hacia abajo = agacharse un momento (no hace falta mantener). Así se puede andar con un dedo y saltar con otro.
const COARSE = matchMedia("(pointer: coarse)").matches;
let duckUntil = 0;
const duckTap = () => { duckUntil = performance.now() + 1400; };
const touches = new Map();
canvas.addEventListener("touchstart", (e) => {
  for (const t of e.changedTouches) touches.set(t.identifier, { x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, t0: performance.now(), walked: false });
}, { passive: true });
canvas.addEventListener("touchmove", (e) => {
  for (const t of e.changedTouches) {
    const p = touches.get(t.identifier);
    if (!p) continue;
    const dx = p.x - t.clientX;
    const horizontal = Math.abs(t.clientX - p.x0) > Math.abs(t.clientY - p.y0);
    if (horizontal && Math.abs(t.clientX - p.x0) > 8) { p.walked = true; setAuto(false); targetX += dx * 0.045 * paceOf(cur); clampTarget(); }
    p.x = t.clientX; p.y = t.clientY;
  }
}, { passive: true });
canvas.addEventListener("touchend", (e) => {
  for (const t of e.changedTouches) {
    const p = touches.get(t.identifier);
    touches.delete(t.identifier);
    if (!p || p.walked || !started) continue;
    const dx = t.clientX - p.x0, dy = t.clientY - p.y0, quick = performance.now() - p.t0 < 350;
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && quick) hero.jump();          // toque
    else if (dy < -30 && Math.abs(dy) > Math.abs(dx)) hero.jump();              // deslizar hacia arriba
    else if (dy > 30 && Math.abs(dy) > Math.abs(dx)) duckTap();                 // deslizar hacia abajo
  }
});
canvas.addEventListener("touchcancel", (e) => { for (const t of e.changedTouches) touches.delete(t.identifier); });

// ---------- Postproceso ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.7, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

let portrait = false;
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  composer.setSize(w, h);
  camera.aspect = w / h;
  portrait = w / h < 0.9;
  camera.fov = portrait ? 52 : 40;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

// ---------- Efectos: chispas y onda ----------
const fx = [];
let flash = 0;
function burst(pos, color, n = 46, power = 3.4) {
  const p = new Float32Array(n * 3), v = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p.set([pos.x, pos.y, pos.z], i * 3);
    const a = Math.random() * Math.PI * 2, e = Math.random() * Math.PI * 0.5, sp = power * (0.35 + Math.random());
    v.set([Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + 1.2, Math.sin(a) * Math.cos(e) * sp], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ map: glowTex, color, size: 0.34, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, m); pts.frustumCulled = false; scene.add(pts);
  let life = 0;
  fx.push((dt) => {
    life += dt;
    for (let i = 0; i < n; i++) {
      v[i * 3 + 1] -= 6.5 * dt;
      p[i * 3] += v[i * 3] * dt; p[i * 3 + 1] += v[i * 3 + 1] * dt; p[i * 3 + 2] += v[i * 3 + 2] * dt;
    }
    geo.attributes.position.needsUpdate = true;
    m.opacity = Math.max(0, 1 - life * life);
    if (life >= 1) { scene.remove(pts); geo.dispose(); m.dispose(); return false; }
    return true;
  });
}
function shockwave(x, y, color) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const r = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 48), m);
  r.rotation.x = -Math.PI / 2; r.position.set(x, y + 0.06, 0); scene.add(r);
  let life = 0;
  fx.push((dt) => {
    life += dt / 0.8;
    r.scale.setScalar(1 + life * 4.5); m.opacity = 0.9 * (1 - life);
    if (life >= 1) { scene.remove(r); r.geometry.dispose(); m.dispose(); return false; }
    return true;
  });
}

hero.onLand = () => burst(new THREE.Vector3(charX, deckY(charX) + 0.05, 0), 0xb9b0a2, 12, 1.0);
hero.onImpact = () => burst(new THREE.Vector3(charX + (hero.facing ? -0.9 : 0.9), deckY(charX) + 0.1, 0), 0xb9b0a2, 26, 1.5);

function collect(it) {
  it.state = "pop"; it.t = 0;
  flash = 1;
  shockwave(it.x, deckY(it.x), it.color);
  showPickup(it);
}

const tmp = new THREE.Vector3();
function landed(it) {
  it.st.set.remove(it.mesh);
  it.state = "done";
  for (let k = 0; k < parts(it).length; k++) { hero.addCharm(it.color); doneColors.push(it.color); }
  collected += parts(it).length;
  drawXP();
  if (it.st === stages[cur]) {
    const slot = slotsEl.children[it.i];
    slot.classList.add("got", "pop"); setTimeout(() => slot.classList.remove("pop"), 320);
  }
  hero.packWorld(tmp);
  burst(tmp, it.color);
  hero.hop();
  flash = Math.max(flash, 0.7);
}

// ---------- Bucle ----------
const clock = new THREE.Clock();
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
let camReady = false, introGone = false, ended = false, closeup = false, finaleOn = false;
const doneColors = [];
const fadeEl = $("fade"), fadeText = $("fade-text");

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;

  // Movimiento.
  let dir = 0;
  if (keys.has("ArrowRight") || keys.has("d") || keys.has("pad+")) dir += 1;
  if (keys.has("ArrowLeft") || keys.has("a") || keys.has("pad-")) dir -= 1;
  const prevX = charX;
  // Saltar y agacharse llevan el paso puesto: sin tocar nada más, salta hacia delante y anda agachado.
  const duckHeld = keys.has("ArrowDown") || keys.has("s") || keys.has("pad-duck") || performance.now() < duckUntil;
  if (!dir && started && !jump && (hero.airborne || duckHeld)) dir = (hero.facing ? -1 : 1) * (hero.airborne ? 0.5 : 0.55);
  if (jump) {
    jump.t += dt / 0.4;
    if (!jump.done && jump.t >= 1) {
      jump.done = true;
      charX = targetX = stages[jump.i].x0 - 5; speed = 0; dir = 0; camReady = false; hero.facing = 0; hero.root.rotation.y = 0;
    }
    if (jump.t >= 2) jump = null;
  }
  const pace = paceOf(cur);
  if (auto && !dir && !jump) {
    if (charX >= END - 0.05) setAuto(false);
    else if (autoHold > 0) autoHold -= dt;
    else dir = 0.25;
  }
  if (dir) targetX = THREE.MathUtils.clamp(charX + dir * 4 * pace, START, END);     // mantener pulsado = paso ligero
  if (hero.stumbling) { targetX = charX; speed = 0; }
  if (!started || bagOpen) { targetX = charX; dir = 0; }           // hasta que elige recorrer la historia, no se anda; con la mochila abierta, parado

  const dx = targetX - charX;
  const maxSpeed = (3.2 + Math.min(Math.abs(dx), 8) * 0.75) * pace;
  const want = (Math.abs(dx) < 0.02 ? 0 : Math.sign(dx) * Math.min(maxSpeed, Math.abs(dx) * 4)) * (duckHeld ? 0.6 : 1);   // agachado anda más despacio
  speed = THREE.MathUtils.lerp(speed, want, 1 - Math.pow(0.0005, dt));
  const step = speed * dt;
  charX = THREE.MathUtils.clamp(charX + step, START, END);
  hero.phase += (Math.abs(step) * 3.4) / Math.sqrt(pace);       // zancada más larga a medida que crece
  if (!jump) countSteps((Math.abs(step) * 3.4) / Math.sqrt(pace));
  if (Math.abs(speed) > 0.3) hero.facing = speed > 0 ? 0 : Math.PI;
  hero.root.rotation.y = THREE.MathUtils.lerp(hero.root.rotation.y, hero.facing, 1 - Math.pow(0.001, dt));
  const y = deckY(charX);
  hero.root.position.set(charX, y, 0);
  // Obstáculos de la etapa: saltar las vallas y agacharse bajo las barras; si no, caída.
  let duck = duckHeld;
  for (const ob of stages[Math.max(cur, 0)].obs) {
    const d = ob.x - charX, ahead = (speed >= 0 ? 1 : -1) * d;      // > 0: lo tiene por delante
    if (ob.type === "jump") ob.mesh.rotation.z = THREE.MathUtils.lerp(ob.mesh.rotation.z, ob.down ? -1.35 : 0, 1 - Math.pow(0.002, dt));
    ob.label.position.y = ob.top + Math.sin(t * 2.4) * 0.09;        // el cartel flota
    if (ob.down) { if (Math.abs(d) > 2.5) ob.down = false; continue; }
    if (auto) {                                                     // en automático las pasa solo
      if (ob.type === "jump" && ahead > 0 && ahead < 0.95) hero.jump();
      if (ob.type === "duck" && Math.abs(d) < 1.3) duck = true;
    } else if (started && !hinted[ob.type] && ahead > 0 && ahead < 6) {
      hinted[ob.type] = true;
      toast(ob.type === "jump" ? (COARSE ? "<b>Jump</b> · tap the screen" : "<b>Jump</b> · space or ↑") : (COARSE ? "<b>Duck</b> · swipe down" : "<b>Duck</b> · hold ↓"));
    }
    // Cruzarlo andando; un salto de puente (teletransporte) no cuenta como haberlo atravesado.
    const crossed = (prevX - ob.x) * (charX - ob.x) <= 0 && prevX !== charX && Math.abs(charX - prevX) < 1.5 && !jump;
    if (crossed && !hero.stumbling) {                              // solo cuenta el instante en que la cruza
      const ok = ob.type === "jump" ? hero.height > 0.2 : hero.ducked;
      if (!ok) {
        ob.down = true;
        burst(new THREE.Vector3(ob.x, deckY(ob.x) + 0.6, 0), ob.type === "jump" ? 0xffd23f : 0x4fd8ff, 26, 2.2);
        hero.stumble();
      }
    }
  }
  hero.crouch = duck;
  hero.update(dt, speed, t);

  // Etapa activa y fundido entre ciudades.
  const si = stageAt(charX);
  if (si !== cur) enterStage(si);
  const st = stages[cur], d = st.def;
  let fade = 0;
  borders.forEach((b, k) => {
    const f = THREE.MathUtils.clamp(1 - Math.abs(charX - b) / 5, 0, 1);
    if (f > fade) { fade = f; const nd = stages[k + 1].def; fadeText.textContent = `${nd.years.slice(0, 4)} · ${nd.place.split(",")[0]}`; }
  });
  if (jump) { const jf = jump.t < 1 ? jump.t : 2 - jump.t; if (jf > fade) { fade = jf; fadeText.textContent = jump.label; } }
  fadeEl.style.opacity = fade * fade * (3 - 2 * fade);

  // Edad: crece al cruzar cada puente; el control de prototipo manda si se usa.
  const autoAge = d.ageFrom + (d.ageTo - d.ageFrom) * THREE.MathUtils.smoothstep(charX, st.x0, st.x0 + st.L);
  const age = ageOverride ?? autoAge;
  if (Math.abs(age - hero.age) > 0.001) hero.setAge(THREE.MathUtils.lerp(hero.age, age, 0.12));
  $("status-age").textContent = Math.floor(age + 0.02);

  // Objetos.
  for (const it of allItems) {
    if (it.state === "idle") {
      if (it.st !== st) continue;
      it.mesh.position.y = deckY(it.x) + 1.25 + Math.sin(t * 2 + it.i) * 0.09;
      it.mesh.rotation.y = t * 1.2 + it.i;
      if (Math.abs(charX - it.x) < 0.7) collect(it);
    } else if (it.state === "pop") {                    // se hincha y sube antes de volar a la mochila
      it.t = Math.min(1, it.t + dt / 0.38);
      const k = 1 - Math.pow(1 - it.t, 3);
      it.mesh.position.y = deckY(it.x) + 1.25 + k * 0.8;
      it.mesh.scale.setScalar(1 + 0.9 * k);
      it.mesh.rotation.y += dt * 14;
      if (it.t >= 1) { it.state = "fly"; it.t = 0; it.from.copy(it.mesh.position); }
    } else if (it.state === "fly") {
      it.t = Math.min(1, it.t + dt / 0.55);
      const k = it.t * it.t * (3 - 2 * it.t);
      hero.packWorld(tmp);
      it.mesh.position.lerpVectors(it.from, tmp, k);
      it.mesh.position.y += Math.sin(k * Math.PI) * 0.7;
      it.mesh.scale.setScalar(1.9 * (1 - 0.86 * k));
      it.mesh.rotation.y += dt * 10;
      if (it.t >= 1) landed(it);
    }
  }

  const xpTarget = xpFor(collected);
  if (xpShown !== xpTarget) { xpShown += Math.sign(xpTarget - xpShown) * Math.max(1, Math.round(Math.abs(xpTarget - xpShown) * 0.15)); $("xp-value").textContent = xpShown; }

  // Tropiezo.
  const sb = st.setback;
  if (sb && !sb.hit && Math.abs(charX - sb.x) < 0.6 && speed > 0) {
    sb.hit = true; st.set.remove(sb.mesh);
    burst(new THREE.Vector3(sb.x, deckY(sb.x) + 0.5, 0), 0xff5a4a, 40, 2.6);
    hero.stumble();
    const el = $("pickup");
    el.style.setProperty("--c", "#ff6a5c");
    $("pickup-art").innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M13 3l-2 5 3 3-3 4 2 6"/></svg>';
    $("pickup-kind").textContent = "Setback";
    $("pickup-label").textContent = sb.label;
    $("pickup-note").textContent = sb.note;
    $("pickup-list").innerHTML = "";
    $("pickup-xp").textContent = "";
    el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
    clearTimeout(pickupTimer); pickupTimer = setTimeout(() => el.classList.remove("show"), 4600);
  }

  // Checkpoint al final del puente.
  const pulse = 0.5 + 0.5 * Math.sin(t * 3);
  if (st.ring) {
    st.ring.material.opacity = st.visited ? 0.25 : 0.45 + 0.45 * pulse;
    st.ring.scale.setScalar(1 + (st.visited ? 0 : 0.06 * pulse));
  }
  if (st.ring && Math.abs(charX - st.cpX) < 2.6 && !st.visited) {
    st.visited = true; $("card").hidden = false;
    autoHold = 2.4;                                    // en automático, pausa para leer la tarjeta
    toast(`<b>Checkpoint ${esc(d.n)}</b> <i>· ${esc(d.org)}</i>`);
    burst(new THREE.Vector3(st.cpX, deckY(st.cpX) + 2.4, 0), AMBER, 70, 4.2);
    flash = 1;
  }
  const teaserOn = charX > st.x0 - 6.4 && charX < st.x0 + 6 && !st.visited;
  if ($("teaser").hidden === teaserOn) $("teaser").hidden = !teaserOn;

  // Efectos.
  for (let i = fx.length - 1; i >= 0; i--) if (!fx[i](dt)) fx.splice(i, 1);
  flash = Math.max(0, flash - dt * 2.2);
  keyLight.intensity = 26 + flash * 70;
  bloom.strength = 0.55 + flash * 0.45;

  // Portada, estado y final.
  $("status-line").textContent = charX > st.x0 && charX < st.x0 + st.L ? d.bridge : `${d.place.split(",")[0]} · ${d.years.slice(0, 4)}`;
  stages.forEach((s) => (nodes[s.i].querySelector("i").style.width = `${THREE.MathUtils.clamp((charX - s.x0) / s.L, 0, 1) * 100}%`));
  const atEnd = !last.final && charX > last.x0 + last.L + 3;
  if (atEnd !== ended) { ended = atEnd; $("endcard").hidden = !atEnd; }

  st.streaks.forEach((s, i) => (s.material.opacity = 0.24 + 0.08 * Math.sin(t * 1.7 + i * 1.3)));

  // Luces y cielo que siguen al personaje.
  const fwd = hero.facing ? -1 : 1;                       // la luz principal va siempre por delante de la cara
  keyLight.position.set(charX + fwd * 1.8, y + 2.6, 4.2);
  rimLight.position.set(charX - fwd * 2.5, y + 2.4, -2.6);
  moonLight.position.set(charX - 9, 22, 14);
  moonLight.target.position.set(charX + 2, 0, 0);
  sky.position.x = charX * 0.9;

  // Cámara en tercera persona: detrás y a un lado.
  const off = closeup ? [2.6, 1.5, 3.4] : portrait ? [-4.2, 3.6, 13.5] : [-5.2, 3.3, 9.6];
  camPos.set(charX + off[0], y * 0.6 + off[1], off[2]);
  camLook.set(charX + (closeup ? 0 : portrait ? 0.8 : 2.4), y * 0.6 + (closeup ? 0.95 : 1.25), 0);
  // Final: la cámara se adelanta, se aleja y mira atrás, hacia la torre y la curva encendida.
  const fin = st.final ? THREE.MathUtils.smoothstep(charX, st.x0 + 30, END - 0.4) : 0;
  if (fin > 0) {
    const e = st.x0 + st.endAt + 2;
    camPos.lerp(tmp.set(e + (portrait ? 10 : 26), y + (portrait ? 10 : 8), portrait ? 62 : 40), fin);
    camLook.lerp(tmp.set(st.x0 + (portrait ? 30 : 16), portrait ? 20 : 22, 0), fin);
  }
  st.update?.({ charX, t, fin, colors: doneColors });
  // Los cartelitos de los monumentos se apagan mientras hay un aviso en pantalla: caen a la misma altura y se pisaban.
  const capTo = $("toast").classList.contains("show") ? 0 : 1;
  for (const c of captions) c.material.opacity += (capTo - c.material.opacity) * Math.min(1, dt * 8);
  scene.fog.near = st.final ? 12 : 30; scene.fog.far = st.final ? 105 : 300;      // el último puente, entre niebla
  scene.fog.color.copy(NIGHT).lerp(DAWN, fin);
  hemi.intensity = 1.25 + fin * 0.9;
  const showFinale = fin > 0.93;
  if (showFinale !== finaleOn) {
    finaleOn = showFinale;
    document.body.classList.toggle("finale", finaleOn);
    $("finale").setAttribute("aria-hidden", String(!finaleOn));
    if (finaleOn) {
      const falls = stages.filter((s) => s.setback?.hit).length;
    }
  }

  if (!camReady) { camera.position.copy(camPos); camera.userData.look = camLook.clone(); camReady = true; }
  const ck = 1 - Math.pow(0.02, dt);
  camera.position.lerp(camPos, ck);
  camera.userData.look.lerp(camLook, ck);
  camera.lookAt(camera.userData.look);

  composer.render();
  requestAnimationFrame(frame);
}

// Ganchos para revisar el prototipo desde la consola.
window.__game = {
  captions: () => captions.filter((s) => s.parent.visible).map((s) => {       // dónde cae cada cartel en pantalla (0..1; fuera = no se ve)
    const p = s.getWorldPosition(new THREE.Vector3()).project(camera);
    return { text: s.userData.text, x: +((p.x + 1) / 2).toFixed(2), y: +((1 - p.y) / 2).toFixed(2), behind: p.z > 1 };
  }),
  closeup: (on = true) => { closeup = on; },
  walkTo: (x) => { targetX = THREE.MathUtils.clamp(x, START, END); charX = THREE.MathUtils.clamp(x - Math.sign(x - charX) * 2, START, END); camReady = false; },
  state: () => ({ charX, collected, age: hero.age, stage: cur, speed, height: hero.height, ducked: hero.ducked, stumbling: hero.stumbling }),
  obstacles: () => stages.flatMap((s) => s.obs.map((o) => ({ stage: s.i, type: o.type, x: +o.x.toFixed(1), down: o.down }))),
  jump: () => hero.jump(), duckTap: () => duckTap(), duck: (on = true) => { on ? keys.add("pad-duck") : keys.delete("pad-duck"); },
  collectAll: () => { for (const it of allItems) if (it.state === "idle") landed(it); for (const s of stages) if (!s.final) s.visited = true; },   // para probar la pantalla final
};

// Enlaces directos: #walk entra andando; #bridge-N salta al puente N.
{
  const m = location.hash.match(/^#bridge-(\d)$/);
  if (location.hash === "#walk") {
    // Pantalla de entrada: la frase se queda unos segundos (o hasta que tocan) y luego empieza el paseo.
    const el = $("opening");
    let done = false;
    const go = () => {
      if (done) return; done = true;
      start(); el.classList.add("gone");
      setTimeout(() => document.documentElement.classList.remove("opening"), 950);
    };
    setTimeout(go, Math.max(1500, 6500 - performance.now()));
    el.addEventListener("pointerdown", go);
    window.addEventListener("keydown", go, { once: true });
  }
  else if (m && stages[m[1] - 1]) { start(); if (m[1] > 1) { const st = stages[m[1] - 1]; charX = targetX = st.x0 - 5; camReady = false; } }
}

enterStage(stageAt(charX));
$("loading").classList.add("done");
setTimeout(() => $("loading").remove(), 700);
requestAnimationFrame(frame);
