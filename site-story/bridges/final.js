// Tramo 07 · "What's the next bridge?" — un gran puente colgante rojo entre la niebla, a medio construir.
// Recuerda al Golden Gate sin serlo del todo.
// El cable que sube a la torre dibuja la curva del interés compuesto y se va encendiendo con una luz
// por cada logro recogido en todo el juego. El tablero se acaba; una luz (la IA) empieza a tender el siguiente tramo.
import * as THREE from "three";
import { W, RED, glow, mat, mesh } from "../util.js";
import { railing } from "../props.js";

export function build({ set, x0, L, deckY }) {
  const EDGE = 48;                                   // hasta aquí hay tablero
  const xe = x0 + EDGE, TOWER = x0 + 22, TOP = 46, CZ = 4.4;
  const red = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.55, metalness: 0.2, emissive: RED, emissiveIntensity: 0.16 });
  const nearLeg = red.clone(); nearLeg.transparent = true;     // la pata del lado de la cámara se aclara al pasar junto a ella
  const dark = mat(0x2c3040, { roughness: 0.8 });
  const strut = (a, b, r, m = red) => {
    const len = a.distanceTo(b);
    const o = mesh(new THREE.CylinderGeometry(r, r, len, 5), m, { receive: false });
    o.position.copy(a).add(b).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    set.add(o); return o;
  };

  // Tablero hasta el borde, con celosía roja debajo y vigas que salen hasta los cables.
  const s = new THREE.Shape();
  s.moveTo(x0 - 1, 0);
  for (let x = x0; x <= xe; x += 1) s.lineTo(x, deckY(x));
  for (let x = xe; x >= x0; x -= 1) s.lineTo(x, deckY(x) - 0.45);
  s.lineTo(x0 - 1, -0.45); s.closePath();
  const slab = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false });
  slab.translate(0, 0, -W / 2);
  set.add(mesh(slab, dark));
  for (const z of [-(W / 2 - 0.05), W / 2 - 0.05]) {
    for (let x = x0; x < xe; x += 2) {
      const a = new THREE.Vector3(x, deckY(x) - 0.45, z), b = new THREE.Vector3(x + 2, deckY(x + 2) - 0.45, z);
      const lo = new THREE.Vector3(x + 1, (a.y + b.y) / 2 - 1.5, z);
      strut(a, lo, 0.07); strut(lo, b, 0.07);
      if (x + 2 < xe) strut(lo, new THREE.Vector3(x + 3, (deckY(x + 2) + deckY(x + 4)) / 2 - 1.95, z), 0.08);
    }
  }
  for (let x = x0 + 2; x <= xe; x += 3) {
    const beam = mesh(new THREE.BoxGeometry(0.22, 0.26, CZ * 2), red); beam.position.set(x, deckY(x) - 0.5, 0); set.add(beam);
  }
  for (let i = 0; i < 11; i++) {                       // armaduras al aire en el borde
    const z = -W / 2 + 0.25 + (i * (W - 0.5)) / 10, len = 0.5 + ((i * 7) % 5) * 0.28;
    strut(new THREE.Vector3(xe, deckY(xe) - 0.22, z), new THREE.Vector3(xe + len, deckY(xe) - 0.22 + (((i * 3) % 4) - 1.5) * 0.12, z + (((i * 5) % 3) - 1) * 0.08), 0.025, dark);
  }
  railing(set, x0, EDGE, deckY);

  // Torres: dos patas escalonadas con riostras, una cerca y otra perdida en la niebla.
  const tower = (tx) => {
    for (const side of [-1, 1]) {
      let y = -8;
      for (const [w, h] of [[2.6, 26], [2.1, 16], [1.6, 12]]) {
        const leg = mesh(new THREE.BoxGeometry(w, h, w), side === 1 && tx === TOWER ? nearLeg : red, { cast: false }); leg.position.set(tx, y + h / 2, side * CZ); set.add(leg); y += h;
      }
    }
    for (const [y, h] of [[15, 2.4], [26, 2], [36, 1.8], [45, 1.6]]) {
      const brace = mesh(new THREE.BoxGeometry(1.5, h, CZ * 2), red, { cast: false }); brace.position.set(tx, y, 0); set.add(brace);
    }
    const beacon = glow(0xff5a4a, 4, 0.9); beacon.position.set(tx, TOP + 2, 0); set.add(beacon);
  };
  tower(TOWER); tower(x0 + 120);

  // Cables. El tramo de anclaje → torre es la curva del interés compuesto.
  const A0 = x0 - 14;
  const backstay = (x) => { const u = (x - A0) / (TOWER - A0); return 1.5 + (TOP - 1.5) * ((Math.exp(3.2 * u) - 1) / (Math.exp(3.2) - 1)); };
  const mainSpan = (x) => 13 + 33 * Math.pow((x - (x0 + 71)) / 49, 2);
  const cableY = (x) => (x <= TOWER ? backstay(x) : mainSpan(x));
  for (const z of [-CZ, CZ]) {
    const pts = [];
    // En el lado de la cámara el cable arranca ya en alto: el tramo bajo taparía al personaje.
    for (let x = A0; x <= x0 + 120; x += 2) if (z < 0 || cableY(x) > 9) pts.push(new THREE.Vector3(x, cableY(x), z));
    set.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.26, 6), red, { cast: false }));
    for (let x = x0 + 2; x <= x0 + 74; x += 3) {         // péndolas: hasta el tablero donde lo hay; después cuelgan sueltas
      const top = cableY(x);
      const bottom = x <= xe ? deckY(x) - 0.4 : top - (4 + ((x * 7) % 9));
      if (top - bottom > 0.5) strut(new THREE.Vector3(x, top, z), new THREE.Vector3(x, bottom, z), 0.035);
    }
  }

  // Una luz por logro, a lo largo de la curva.
  const lights = [];
  const lightAt = (i, n) => { const x = A0 + ((TOWER - A0) * (i + 0.5)) / n; return [x, backstay(x)]; };

  // La IA: una luz que empieza a tender el siguiente tramo.
  const orb = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), new THREE.MeshBasicMaterial({ color: 0xeafcff })); orb.add(core);
  const orbGlow = glow(0x8fe9ff, 5, 0.9); orbGlow.material.fog = false; orb.add(orbGlow);
  const rings = [0, 1].map((k) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.55 + k * 0.2, 0.018, 6, 40), new THREE.MeshBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0.8 })); orb.add(r); return r; });
  orb.position.set(xe + 2, deckY(xe) + 1.7, 0); orb.visible = false; set.add(orb);
  const planks = [];
  for (let k = 0; k < 12; k++) {
    const x = xe + 0.9 + k * 1.7;
    const m = new THREE.MeshBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, W), m); p.position.set(x, deckY(x) - 0.04, 0); set.add(p); planks.push(p);
  }

  // Primera luz del día, por delante.
  const dawn = glow(0xff9a5c, 300, 0); dawn.material.fog = false; dawn.position.set(x0 + 190, -6, -120); set.add(dawn);

  function update({ charX, t, fin, colors }) {
    const n = Math.max(colors.length, 1);
    colors.forEach((c, i) => {
      if (!lights[i]) {
        const g = new THREE.Group();
        for (const z of [-CZ, CZ]) { const sp = glow(c, 2.4, 0.95); sp.material.fog = false; sp.position.z = z; g.add(sp); }
        set.add(g); lights[i] = g;
      }
      const [x, y] = lightAt(i, n);
      lights[i].position.set(x, y, 0);
      const on = charX > x0 - 9 + (34 * i) / n;         // se encienden a tu paso, de la primera a la última
      lights[i].visible = on;
      lights[i].scale.setScalar(1 + 0.12 * Math.sin(t * 2.2 + i));
    });
    orb.visible = charX > x0 + 33;
    orb.position.y = deckY(xe) + 1.7 + Math.sin(t * 1.6) * 0.18;
    orb.position.x = xe + 2 + fin * 14;                 // la luz avanza sobre el vacío…
    rings[0].rotation.set(t * 0.9, t * 0.6, 0); rings[1].rotation.set(t * 0.5, 0, t * 0.8);
    planks.forEach((p, k) => {                          // …y va dejando tablero detrás
      const a = THREE.MathUtils.clamp(fin * planks.length * 0.8 - k * 0.7, 0, 1);
      p.material.opacity = a * (0.55 + 0.2 * Math.sin(t * 3 - k * 0.6));
    });
    dawn.material.opacity = fin * 0.55;
    nearLeg.opacity = fin > 0 ? 1 : THREE.MathUtils.clamp((Math.abs(charX - TOWER) - 2) / 8, 0.14, 1);
  }

  return { lampXs: [4, 12, 20, 28, 36, 44].map((d) => x0 + d), streaks: [], update };
}
