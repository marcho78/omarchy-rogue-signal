// The first-person view and floating caches share the same procedural models.
const arsenal = [
  {
    name: "VOLT-24",
    style: "Pulse",
    color: cyan,
    cap: 24,
    charge: 1.43,
    delay: 0.106,
    damage: 36,
    critical: 105,
    zoom: 41,
    kick: 0.77,
    beam: ice,
  },
  {
    name: "RIFT-8",
    style: "Scatter",
    color: "#ffab42",
    cap: 8,
    charge: 1.61,
    delay: 0.52,
    damage: 27,
    critical: 39,
    zoom: 49,
    kick: 1.58,
    beam: amber,
  },
  {
    name: "ARC-16",
    style: "Chain",
    color: "#cd83ff",
    cap: 16,
    charge: 1.52,
    delay: 0.22,
    damage: 53,
    critical: 110,
    zoom: 39,
    kick: 0.58,
    beam: flat(0xc05aff, 4),
  },
  {
    name: "HELIX-6",
    style: "Pierce",
    color: "#82ffba",
    cap: 6,
    charge: 1.93,
    delay: 0.73,
    damage: 127,
    critical: 235,
    zoom: 25,
    kick: 1.46,
    beam: flat(0x67ffa8, 3.9),
  },
];
const weaponCaches = [],
  heldModels = [];
let slot = 0,
  capacity = 24,
  cycle = 1.43,
  switchTime = 0,
  inventory = [],
  queuedSlot = -1;
function pickupModel(id) {
  const g = new T.Group(),
    beam = arsenal[id].beam;
  const trim = [null, paint, standard(0x804baf, 0.56, 0.26), ceramic][id];
  const long = id === 3;
  shell(g, obsidian, 0, 0.005, 0.034, 0.182, 0.181, 0.532, 0.04);
  shell(g, trim, 0, 0.05, 0.009, 0.197, 0.077, 0.42, 0.019);
  shell(g, slate, 0, -0.035, -0.385, 0.141, 0.117, long ? 0.86 : 0.38, 0.022);
  shell(g, rubber, 0, -0.157, 0.026, 0.096, 0.248, 0.135, 0.02).rotation.x = -0.2;
  shell(g, carbon, 0, -0.005, 0.36, 0.122, 0.15, 0.242, 0.025);
  for (const side of [-1, 1]) {
    let panel = group(g, side * 0.1, 0.031, 0.033);
    panel.rotation.y = (side * PI) / 2;
    shell(panel, trim, 0, 0, 0, 0.356, 0.128, 0.051, 0.02);
    shell(panel, rubber, 0, 0.006, 0.03, 0.239, 0.057, 0.016, 0.006);
    stencil(panel, arsenal[id].name, ivory, 0.019, 0.008, 0.04, 0.022);
    box(panel, beam, 0, -0.038, 0.029, 0.289, 0.009, 0.008);
    for (let k of [-1, 1]) cyl(panel, steel, 0.147 * k, 0.02, 0.03, 0.01, 0.009, "z", 8);
    for (let j = 0; j < 5; j++) box(panel, steel, 0.14 - j * 0.047, 0.066, 0, 0.023, 0.008, 0.04);
  }
  if (id === 1) {
    for (let s of [-1, 1]) {
      cyl(g, slate, s * 0.073, 0.01, -0.458, 0.081, 0.532, "z");
      for (let j = 0; j < 6; j++)
        cyl(g, j === 4 ? beam : trim, s * 0.073, 0.01, -0.632 + j * 0.074, 0.089, 0.032, "z", 10);
      shell(g, carbon, s * 0.086, 0.163, 0.032, 0.027, 0.126, 0.104, 0.011).rotation.z = -s * 0.26;
      box(g, beam, s * 0.099, 0.219, 0.081, 0.014, 0.021, 0.013);
    }
    shell(g, trim, 0, 0.115, 0.018, 0.183, 0.062, 0.16, 0.009);
    box(g, beam, 0, 0.146, 0.098, 0.021, 0.011, 0.004);
  } else if (id === 2) {
    for (let j = 0; j < 3; j++) {
      const wing = group(g, 0, 0.003, 0);
      wing.rotation.z = (j * TAU) / 3;
      shell(wing, trim, 0, 0.097, -0.405, 0.082, 0.037, 0.482, 0.014);
      box(wing, beam, 0, 0.119, -0.399, 0.019, 0.008, 0.411);
    }
    cyl(g, beam, 0, 0.006, -0.44, 0.048, 0.553, "z", 16);
    for (let j = 0; j < 5; j++)
      cyl(g, j % 2 ? beam : steel, 0, 0.003, -0.48 + j * 0.074, 0.111, 0.012, "z", 16);
    shell(g, carbon, 0, 0.119, 0.028, 0.14, 0.064, 0.116, 0.018);
    for (let j = 0; j < 6; j++) {
      const edge = group(g, 0, 0.209, 0.027);
      edge.rotation.z = ((j + 0.5) * TAU) / 6;
      box(edge, trim, 0, 0.07, 0, 0.092, 0.014, 0.052);
      box(edge, beam, 0, 0.069, 0.028, 0.056, 0.004, 0.005);
    }
  } else {
    cyl(g, steel, 0, 0.027, -0.59, 0.054, 0.926, "z", 16);
    for (let s of [-1, 1]) {
      shell(g, trim, s * 0.062, 0.027, -0.599, 0.041, 0.128, 0.72, 0.016);
      box(g, beam, s * 0.084, 0.043, -0.62, 0.007, 0.013, 0.59);
    }
    shell(g, carbon, 0, 0.111, 0.035, 0.111, 0.083, 0.218, 0.018);
    for (let z of [-0.14, -0.085, 0.141, 0.156]) {
      const hoop = mesh(
        g,
        new T.TorusGeometry(0.078, 0.011, 8, 28),
        z === 0.141 ? beam : trim,
        0,
        0.209,
        z,
      );
      hoop.scale.y = 0.98;
    }
    for (let j = 0; j < 12; j++) {
      const ring = group(g, 0, 0.209, 0.005);
      ring.rotation.z = (j * TAU) / 12;
      box(ring, carbon, 0, 0.08, 0, 0.043, 0.009, 0.28);
      if (j % 3 === 0) box(ring, beam, 0, 0.065, 0.154, 0.003, 0.013, 0.004);
    }
  }
  return bake(g, false);
}
function buildCaches() {
  for (let id = 1; id < arsenal.length; id++) {
    const model = pickupModel(id);
    model.visible = false;
    rig.add(model);
    heldModels.push(model);
  }
  zones.forEach((d, i) =>
    d.drops.forEach(([x, z, id]) => {
      const item = arsenal[id],
        pad = group(scene, x, 0, roofZ(i) + z);
      cyl(pad, slate, 0, 0.052, 0, 0.799, 0.094, "y", 12);
      cyl(pad, item.beam, 0, 0.107, 0, 0.715, 0.037, "y", 12);
      cyl(pad, rubber, 0, 0.129, 0, 0.655, 0.027, "y", 12);
      for (let k = 0; k < 6; k++) {
        const b = group(pad);
        b.rotation.y = (k * TAU) / 6;
        box(b, item.beam, 0, 0.18, 0.711, 0.218, 0.085, 0.061);
      }
      glyph(pad, item.beam, 0, 0.55, 0, 0.24);
      stencil(pad, item.name, item.beam, 0, 1.61, 0, 0.184);
      bake(pad, false);
      glow(pad, item.color, 0, 0.35, 0, 2.32, 1.8, 1.6);
      const hover = heldModels[id].clone();
      hover.visible = true;
      hover.scale.setScalar(1.32);
      pad.add(hover);
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "path");
      dot.setAttribute("d", "M0 -4L4 0L0 4L-4 0Z");
      dot.setAttribute("fill", item.color);
      dot.setAttribute("stroke", "#151621");
      dot.setAttribute("stroke-width", ".65");
      $("blips").append(dot);
      weaponCaches.push({ id, pad, hover, dot, roof: i, taken: false });
    }),
  );
  renderer.domElement.addEventListener(
    "wheel",
    (e) => {
      if (state !== "playing" || computerOpen || !e.deltaY) return;
      e.preventDefault();
      for (let j = 1; j < arsenal.length; j++) {
        const pick = (slot + j * Math.sign(e.deltaY) + arsenal.length) % arsenal.length;
        if (inventory[pick] !== null) {
          queuedSlot = pick;
          break;
        }
      }
    },
    { passive: false },
  );
}
function equip(id, instant = false) {
  if (inventory[id] == null || (id === slot && !instant)) return;
  if (!instant) inventory[slot] = P.ammo;
  slot = id;
  const item = arsenal[id];
  capacity = item.cap;
  cycle = item.charge;
  P.ammo = inventory[slot];
  P.reload = 0;
  switchTime = instant ? 0 : 0.27;
  P.fire = instant ? 0 : Math.max(0.16, P.fire);
  if (!instant) {
    noise(0.14, 0.168, 2180);
    sound(181, 0.168, "triangle", 470, 0.09);
  }
  heldModels.forEach((obj, j) => (obj.visible = j === slot));
  flashLamp.color.set(item.color);
  $("loadout").textContent = item.name + "  /  " + item.style.toUpperCase();
  $("loadout").style.color = item.color;
  for (let j = 0; j < arsenal.length; j++) {
    let badge = $("slot" + j);
    badge.style.color = inventory[j] === null ? "#81849b" : arsenal[j].color;
    badge.style.opacity = inventory[j] === null ? 0.48 : 1;
    badge.classList.toggle("equipped", j === slot);
  }
}
function resetGear() {
  inventory = arsenal.map((item, j) => (j ? null : item.cap));
  queuedSlot = -1;
  equip(0, true);
  weaponCaches.forEach((c) => (c.taken = false));
}
function updateGear(dt) {
  switchTime = Math.max(0, switchTime - dt);
  for (let j = 0; j < arsenal.length; j++) if (wasPressed("slot" + j)) queuedSlot = j;
  if (queuedSlot >= 0) {
    if (inventory[queuedSlot] === null) announce(arsenal[queuedSlot].name + "   /   FIND CACHE", 1);
    else equip(queuedSlot);
    queuedSlot = -1;
  }
  for (const cache of weaponCaches) {
    if (cache.taken || cache.roof !== level) continue;
    const p = cache.pad.position;
    if (Math.hypot(p.x - P.pos.x, p.z - P.pos.z) > 1.48) continue;
    const id = cache.id,
      item = arsenal[id],
      fresh = inventory[id] === null;
    cache.taken = true;
    inventory[id] = item.cap;
    if (slot === id) {
      P.ammo = item.cap;
      P.reload = 0;
    }
    if (fresh) equip(id);
    announce(
      item.name +
        (fresh ? "   /   " + item.style.toUpperCase() + "   [" + (id + 1) + "]" : "   /   CHARGED"),
      2,
    );
    sound(525, 0.39, "triangle", 1510, 0.14);
  }
}
function animateCaches(t, title) {
  const c = Math.cos(P.yaw),
    s = Math.sin(P.yaw);
  for (const cache of weaponCaches) {
    const { pad, dot, hover } = cache;
    const active = (pad.visible = !title && !cache.taken && cache.roof === level);
    dot.style.display = active ? "" : "none";
    if (!active) continue;
    hover.position.y = 1.05 + 0.092 * Math.sin(t * 2.44);
    hover.rotation.y = PI / 2 + 0.48 * Math.sin(t * 1.41);
    hover.rotation.z = 0.064 * Math.sin(t * 2);
    let x = pad.position.x - P.pos.x,
      z = pad.position.z - P.pos.z;
    const f = Math.min(1.51, 41 / Math.max(1, Math.hypot(x, z)));
    dot.setAttribute("transform", "translate(" + f * (c * x - s * z) + " " + f * (c * z + s * x) + ")");
  }
}
