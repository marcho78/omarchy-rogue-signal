const pool = [],
  agents = [],
  effects = [],
  rounds = [],
  marks = [];
const aimRay = new T.Ray(),
  ball = new T.Sphere(),
  hitbox = new T.Box3(),
  tmp = V();
const total = districts.reduce((n, d) => n + d.patrol.length, 0),
  eye = 1.61;
let P,
  level,
  elapsed,
  opened,
  gateZ,
  down,
  hits,
  shots,
  combo,
  streak,
  bonus,
  timer,
  kick,
  damage,
  hitTime,
  headHit,
  killTime,
  scanTime,
  scanCD,
  flash,
  walk,
  bob,
  run,
  footstep,
  lastKill;
let trigger = false,
  scope = false,
  locked = false,
  turn = 0;
function build() {
  scene.add(threatLight);
  city();
  buildFrontier();
  viewModel();
  buildCaches();
  initUI();
  for (let i = 0; i < maxAgents; i++) {
    const pair = agentBlueprints.map((b) => {
      let a = b.clone();
      a.visible = false;
      scene.add(a);
      return a;
    });
    pool.push(pair);
    pair.forEach(registerEcho);
  }
  // Allow links to the chapter briefing without deploying or changing saved maps.
  if (launchParam("chapter") === "2") $("newChapter").click();
}
function reset() {
  if (FIXED_SEED) _seed = Number(launchParam("seed")) >>> 0;
  for (let a of [...effects, ...rounds]) a.o.removeFromParent();
  effects.length = rounds.length = 0;
  P = {
    pos: V(0, 0, singleRoof() ? roofZ(selectedMap) + 15 : 12),
    vel: V(),
    vy: 0,
    pitch: -0.039,
    yaw: 0,
    hp: 100,
    ammo: capacity,
    reload: 0,
    fire: 0,
    ads: 0,
    safe: 0,
  };
  score =
    elapsed =
    down =
    hits =
    shots =
    combo =
    streak =
    bonus =
    timer =
    kick =
    damage =
    hitTime =
    killTime =
    scanTime =
    scanCD =
    flash =
    walk =
    bob =
    run =
    footstep =
    shake =
      0;
  lastKill = -10;
  trigger = scope = false;
  turn = 0;
  pulseRadius.value = -100;
  for (let m of medkits) {
    const inCity = m.position.z > roofZ(lastRoof) - halfDepth;
    m.visible = singleRoof()
      ? Math.abs(m.position.z - roofZ(selectedMap)) < halfDepth
      : inCity === (selectedMap === CAMPAIGN);
  }
  gates.forEach((d) => {
    d.visible = true;
    d.position.y = 0;
  });
  exitRing.visible = false;
  resetGear();
  enter(singleRoof() ? selectedMap : selectedMap === PROTOCOL ? districts.length : 0);
  announce("", 0);
}
let checkpoint;
function retryRoof() {
  if (state !== "over" || !checkpoint || singleRoof() || !level) return;
  const savedRoof = checkpoint;
  capture();
  reset();
  P.pos.set(0, 0, roofZ(savedRoof.index) + 15);
  inventory = savedRoof.gear.map((owned, i) => (owned ? arsenal[i].cap : null));
  equip(savedRoof.slot, true);
  for (let i = 0; i < savedRoof.index; i++) gates[i].visible = false;
  medkits.forEach((m) => {
    if (m.position.z > roofZ(savedRoof.index) + halfDepth) m.visible = false;
  });
  ({ down, score, elapsed, shots, hits, streak } = savedRoof);
  enter(savedRoof.index);
  _held.clear();
  _stepClicks.clear();
  _stepPressed.clear();
  show("playing");
}
function enter(index) {
  checkpoint = {
    index,
    gear: inventory.map((n) => n !== null),
    slot,
    down,
    score,
    elapsed,
    shots,
    hits,
    streak,
  };
  level = index;
  opened = false;
  gateZ = chapter() ? portalZ(level) : gateAt(level);
  enterRealm();
  exitRing.position.z = gateZ + 0.3;
  agents.length = 0;
  for (let pair of pool) for (let a of pair) a.visible = false;
  spawns[level].forEach(([x, z, heavy = 0], i) => {
    z += roofZ(level);
    const o = chapter() ? realmAgent(i) : pool[i][heavy];
    o.visible = true;
    o.position.set(x, 0, z);
    o.rotation.set(0, 0, 0);
    const hp = chapter()
      ? heavy
        ? [570, 710, 840, 1050][relativeZone(level)]
        : i % 3 === 0
          ? 155
          : 92
      : heavy
        ? 205
        : 100;
    o.scale.setScalar(chapter() ? (heavy ? 1.92 : i % 3 === 0 ? 1.22 : 1) : heavy ? 1.105 : 1);
    agents.push({
      o,
      p: o.position,
      hp,
      max: hp,
      heavy,
      boss: chapter() && !!heavy,
      siphon: chapter() && i > 0 && i % 3 === 0,
      linkTimer: 0.65,
      frozen: 0,
      home: V(x, 0, z),
      head: o.getObjectByName("head"),
      spine: o.getObjectByName("spine"),
      arm: o.getObjectByName("arm-1"),
      off: o.getObjectByName("arm1"),
      phase: random() * TAU,
      wake: false,
      cool: (1.15 + random() * 1.4) * difficulty().delay,
      charge: 0,
      flinch: 0,
      dead: 0,
      seen: false,
      id: i,
      dir: i % 2 ? 1 : -1,
    });
    bindDischarge(agents.at(-1));
    prepareGait(agents.at(-1));
  });
  if (level && level !== districts.length && !singleRoof()) {
    gates[level - 1].visible = false;
    P.hp = Math.min(100, P.hp + 25);
    announce(
      mapNumber(chapter() ? relativeZone(level) : level) + "   /   " + sectors[level].toUpperCase(),
      2.2,
    );
    sound(185, 0.38, "triangle", 740);
  }
}
function announce(text, duration = 1.75) {
  $("notice").textContent = text;
  timer = duration;
}
function wallRay(from, dir, max = 100) {
  aimRay.set(from, dir);
  for (let a of walls) {
    hitbox.min.set(a.x - a.w * 0.5, 0, a.z - a.d * 0.5);
    hitbox.max.set(a.x + a.w * 0.5, a.h, a.z + a.d * 0.5);
    if (aimRay.intersectBox(hitbox, tmp)) max = Math.min(max, tmp.distanceTo(from));
  }
  if (dir.y < 0) max = Math.min(max, -from.y / dir.y);
  if (dir.z < 0 && !opened && from.z > gateZ) max = Math.min(max, (gateZ - from.z) / dir.z);
  return max;
}
function move(pos, dx, dz, r, isAI = false) {
  // Snapping to a face can round a coordinate a few ulps inside the box.
  // Leave that contact out of the orthogonal pass to avoid sideways teleports.
  const inside = (v, center, span) => Math.abs(v - center) < span * 0.5 + r - 1e-7;
  const lastX = pos.x,
    lastZ = pos.z;
  const front = gateZ + (isAI ? 2 : opened ? -1.43 : 1.21),
    back = isAI
      ? gateZ + roofDepth - 6
      : roofZ(chapter() ? level : singleRoof() ? selectedMap : 0) + halfDepth - 0.56;
  pos.x = clamp(pos.x + dx, -halfWidth + 0.52, halfWidth - 0.52);
  for (const a of walls)
    if (inside(pos.z, a.z, a.d) && inside(pos.x, a.x, a.w))
      pos.x = a.x + (lastX > a.x ? 1 : -1) * (a.w * 0.5 + r);
  pos.z = clamp(pos.z + dz, front, back);
  for (const a of walls)
    if (inside(pos.z, a.z, a.d) && inside(pos.x, a.x, a.w))
      pos.z = a.z + (lastZ > a.z ? 1 : -1) * (a.d * 0.5 + r);
}
function eyes() {
  return V(P.pos.x, eye + P.pos.y, P.pos.z);
}
function forward() {
  return V(0, 0, -1).applyEuler(new T.Euler(P.pitch + kick * 0.018, P.yaw, 0, "YXZ"));
}
function streakFX(a, b, m, r, duration) {
  const o = rod(scene, m, a, b, r, 5);
  o.castShadow = false;
  effects.push({ o, t: duration, life: duration });
}
function sparks(point, amount, m = ember, power = 1) {
  for (let i = 0; i < amount; i++) {
    let vel = V(random() - 0.5, random() - 0.17, random() - 0.5).multiplyScalar(
      (2 + random() * 5) * power,
    );
    let o = box(scene, i % 3 ? m : white, ...point.toArray(), 0.018, 0.018, 0.04 + random() * 0.13);
    o.lookAt(point.clone().add(vel));
    let life = 0.1 + random() * 0.32;
    effects.push({ o, vel, t: life, life });
  }
  const o = glow(scene, m === ice ? cyan : orange, ...point.toArray(), 1.9 * power, 1.9 * power, 2.3);
  effects.push({ o, t: 0.17, life: 0.17 });
}
function reload() {
  if (P.reload > 0 || P.ammo === capacity) return;
  P.reload = cycle;
  noise(0.14, 0.32, 3300);
  sound(129, 0.12, "triangle", 48);
}
function terminate(a, head) {
  down++;
  if (a.siphon) dropPrism(a);
  combo = elapsed - lastKill < 4.25 ? combo + 1 : 1;
  streak = Math.max(streak, combo);
  lastKill = elapsed;
  bonus = (a.heavy ? 250 : 125) + (head ? 75 : 0) + Math.min(combo - 1, 4) * 50;
  score += bonus;
  killTime = 1;
  headHit = head;
  sparks(a.p.clone().add(V(0, 1.3, 0)), 26, ember, 1.42);
  noise(0.52, 0.53, 693);
  sound(149, 0.42, "sine", 22, 0.35);
  sound(head ? 1290 : 890, 0.22, "sine", head ? 2050 : 1250, 0.092);
  if (agents.every((b) => b.hp <= 0)) {
    if (chapter()) {
      clearRealm();
      return;
    }
    opened = true;
    exitRing.visible = extractionRoof();
    announce(extractionRoof() ? "ROOF SECURE   /   EXTRACT" : "ROOF SECURE   /   GATE OPEN", 2.3);
    sound(360, 0.7, "triangle", 740, 0.18);
  }
}
function contacts(origin, dir) {
  const range = wallRay(origin, dir),
    list = [];
  for (const a of agents) {
    if (a.hp <= 0) continue;
    let nearest = range,
      head = false;
    const scale = a.o.scale.y;
    for (const [h, r] of [
      [1.78, 0.265],
      [1.36, 0.404],
      [0.95, 0.33],
      [0.56, 0.32],
      [0.232, 0.29],
    ]) {
      ball.center.copy(a.p);
      ball.center.y = (h + (h > 0.9 ? a.spine.position.y : 0)) * scale;
      ball.radius = r * scale;
      if (aimRay.intersectSphere(ball, tmp)) {
        const distance = tmp.distanceTo(origin);
        if (distance < nearest) {
          nearest = distance;
          head = h > 1.6;
        }
      }
    }
    if (nearest < range) list.push({ a, distance: nearest, head });
  }
  list.sort((a, b) => a.distance - b.distance);
  return { range, list };
}
function impact(a, point, head, amount) {
  if (a.boss && shielded()) {
    sparks(point, 4, ice, 0.8);
    if (timer < 0.3) announce("SHIELDED   /   " + nodeTip(), 1.35);
    return;
  }
  headHit = head;
  hitTime = 0.16;
  a.hp -= amount * (a.frozen > 0 ? 1.4 : 1);
  a.flinch = 1;
  a.wake = true;
  if (a.hp <= 0) terminate(a, head);
  else sparks(point, slot === 1 ? 3 : 8, arsenal[slot].beam, 0.9);
}
function arcTargets(first, point) {
  const seen = new Set([first]);
  for (let hop = 0; hop < 2; hop++) {
    let next = null,
      best = 9;
    for (const b of agents) {
      if (seen.has(b) || b.hp <= 0) continue;
      const v = b.p
          .clone()
          .add(V(0, 1.28, 0))
          .sub(point),
        d = v.length();
      if (d < best && wallRay(point, v.normalize(), d) >= d - 0.001) {
        best = d;
        next = b;
      }
    }
    if (!next) break;
    seen.add(next);
    const end = next.p.clone().add(V(0, 1.28, 0)),
      start = point;
    for (let j = 1; j <= 7; j++) {
      const p = start.clone().lerp(end, j / 7);
      if (j < 7) p.add(V(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(0.51));
      streakFX(point, p, arsenal[2].beam, 0.026, 0.17);
      point = p;
    }
    impact(next, end, false, hop ? 27 : 39);
  }
}
function fire() {
  if (P.reload > 0 || P.fire > 0) return;
  if (!P.ammo) {
    reload();
    return;
  }
  const w = arsenal[slot],
    from = eyes(),
    axis = forward();
  P.ammo--;
  shots++;
  P.fire = w.delay;
  const start = from
    .clone()
    .addScaledVector(axis, 0.94)
    .add(V(Math.cos(P.yaw) * 0.19 * (1 - P.ads), -0.153, -Math.sin(P.yaw) * 0.19 * (1 - P.ads)));
  const count = slot === 1 ? 7 : 1;
  let connected = false;
  for (let i = 0; i < count; i++) {
    const theta = (i * TAU) / 6,
      dir = axis.clone();
    if (i) {
      const spread = 0.052 - 0.021 * P.ads;
      dir
        .add(
          V(
            Math.cos(theta) * Math.cos(P.yaw),
            Math.sin(theta),
            -Math.cos(theta) * Math.sin(P.yaw),
          ).multiplyScalar(spread),
        )
        .normalize();
    }
    const { range, list } = contacts(from, dir);
    const length = slot === 3 ? range : (list[0]?.distance ?? range);
    const point = from.clone().addScaledVector(dir, length);
    if (!list.length && range < 65) sparks(point, i ? 1 : 4, w.beam, 0.58);
    for (const { a, distance, head } of list) {
      connected = true;
      const contact = from.clone().addScaledVector(dir, distance);
      impact(a, contact, head, head ? w.critical : w.damage);
      if (slot === 2) arcTargets(a, contact);
      if (slot !== 3) break;
    }
    streakFX(
      start,
      point,
      w.beam,
      slot === 3 ? 0.039 : slot === 1 ? 0.008 : 0.012,
      slot === 3 ? 0.135 : 0.056,
    );
  }
  if (connected) {
    hits++;
    sound(730, 0.093, "triangle", 1780, 0.13);
  }
  kick = Math.min(1.8, kick + w.kick);
  flash = 0.066;
  if (cameraShake) shake = 0.035 * w.kick;
  playPulse();
  if (slot === 1) sound(105, 0.34, "triangle", 26, 0.34);
  if (slot === 2) sound(1470, 0.22, "sawtooth", 230, 0.096);
  if (slot === 3) {
    sound(1710, 0.55, "sine", 100, 0.24);
    noise(0.38, 0.26, 2600);
  }
}
function incoming(a) {
  const from = a.mount.getWorldPosition(V()),
    dir = eyes().sub(from);
  const len = dir.length();
  dir.normalize();
  const speed =
    ((a.heavy ? 16 : 12.5) + (chapter() ? relativeZone(level) + 3 : level) * 0.25) * difficulty().speed;
  const o = group(scene, ...from.toArray());
  o.lookAt(from.clone().add(dir));
  boltVisual(o, a.heavy);
  a.firedAgo = 0;
  playAgentReport(a, from);
  sparks(from, a.heavy ? 9 : 5, flareEdge, 0.47);
  rounds.push({
    o,
    from,
    dir,
    left: wallRay(from, dir, 52),
    speed,
    hp: a.heavy ? difficulty().wardenDamage : difficulty().damage,
    src: a.p.clone(),
  });
}
function updateAgent(a, dt) {
  a.firedAgo += dt;
  let release = false;
  if (a.hp <= 0) {
    a.dead += dt;
    a.o.rotation.x = -Math.min(1.52, a.dead * 3.4);
    a.p.y = Math.min(0.15, a.dead * 0.36) - Math.max(0, a.dead - 1.3) * 1.83;
    if (a.dead > 1.66) a.o.visible = false;
    return;
  }
  if (a.frozen > 0) {
    a.frozen -= dt;
    a.charge = 0;
    a.cool = Math.max(0.55, a.cool);
    return;
  }
  const to = P.pos.clone().sub(a.p);
  to.y = 0;
  let dist = to.length();
  to.normalize();
  const origin = a.p.clone().add(V(0, 1.52 * a.o.scale.y, 0)),
    ray = eyes().sub(origin),
    len = ray.length();
  ray.normalize();
  a.seen = dist < 41 && wallRay(origin, ray, len + 0.1) >= len - 0.1;
  if ((a.seen && (dist < 19 + level * 2 || elapsed > 4)) || scanTime > 0) a.wake = true;
  a.flinch = Math.max(0, a.flinch - dt * 7);
  const t = elapsed + a.phase;
  let travel = V();
  if (a.wake && a.seen) {
    // Commit to a short move, settle, then reassess instead of orbiting the player.
    a.moveTime -= dt;
    if (a.moveTime <= 0) {
      a.moveTime = 1.45 + random() * 1.22;
      a.dir = random() < 0.68 ? -a.dir : a.dir;
      const range = a.siphon ? 13 : a.heavy ? 7 : 9;
      const close = clamp(dist - range, -2.35, 3.6);
      const side = a.dir * (1.1 + random() * 1.65);
      a.destination.copy(a.p).addScaledVector(to, close);
      a.destination.x += to.z * side;
      a.destination.z -= to.x * side;
    }
    travel.copy(a.destination).sub(a.p);
    if (travel.lengthSq() < 0.04) travel.set(0, 0, 0);
    else travel.multiplyScalar(1.65);
    a.cool -= dt;
    if (a.cool <= 0 && a.charge <= 0) a.charge = 0.53;
    if (a.charge > 0) {
      travel.set(0, 0, 0);
      a.charge -= dt;
      if (a.charge <= 0) {
        release = true;
        a.cool =
          (1.61 + random() * 1.5 - (chapter() ? relativeZone(level) : level) * 0.05) *
          difficulty().delay;
      }
    }
  } else {
    a.charge = 0;
    a.moveTime = 0;
    if (a.wake) {
      travel.copy(to);
      // Skirt the closest blocked edge, then return to pursuit.
      for (let b of walls) {
        const dx = a.p.x - b.x,
          dz = a.p.z - b.z;
        if (Math.abs(dx) < b.w / 2 + 0.84 && Math.abs(dz) < b.d / 2 + 0.84) {
          if (Math.abs(dx) > b.w / 2 && dx * to.x < 0)
            travel.set(0.04 * Math.sign(dx), 0, Math.sign(dz) || a.dir);
          else if (dz * to.z < 0) travel.set(Math.sign(dx) || a.dir, 0, 0.04 * Math.sign(dz));
        }
      }
    } else
      travel
        .copy(a.home)
        .add(V(Math.cos(t * 0.58) * 3, 0, Math.sin(t * 0.58) * 2))
        .sub(a.p)
        .multiplyScalar(0.7);
  }
  for (let b of agents)
    if (b !== a && b.hp > 0 && a.p.distanceToSquared(b.p) < 1.6)
      travel.add(a.p.clone().sub(b.p).multiplyScalar(2));
  const speed = (a.heavy ? 1.36 : 2.08) * (0.91 + level * 0.029) * (1 - 0.62 * a.flinch);
  travel.clampLength(0, 1).multiplyScalar(speed);
  const v = a.gait.velocity;
  v.lerp(travel, 1 - Math.exp(-dt * (a.charge > 0 ? 15 : a.heavy ? 5.8 : 8.4)));
  // Brake if a turn leaves the supporting leg near full extension.
  for (const foot of a.gait.legs) {
    if (foot === a.gait.swing) continue;
    const offset = foot.ground.clone().sub(a.p);
    if (offset.dot(v) < 0) v.multiplyScalar(clamp((0.57 - offset.length() / a.o.scale.x) / 0.105));
  }
  const x = a.p.x,
    z = a.p.z;
  move(a.p, v.x * dt, v.z * dt, 0.48, true);
  // Resolve the stride from actual displacement so a blocked agent stops walking.
  v.set((a.p.x - x) / dt, 0, (a.p.z - z) / dt);
  animateGait(a, dt, Math.atan2(to.x, to.z));
  const impulse = Math.sin(PI * clamp(a.firedAgo / 0.185));
  a.arm.position.z = -0.127 * impulse;
  a.arm.rotation.x -= 0.122 * impulse;
  a.spine.rotation.x -= 0.037 * impulse;
  if (release) incoming(a);
}
function finish(won) {
  $("retryLabel").textContent = chapter() ? "Retry world" : "Retry roof";
  $("nextChapter").hidden = !(won && selectedMap === CAMPAIGN);
  $("retry").hidden = won || level === 0 || singleRoof();
  $("again").classList.toggle("primary", $("retry").hidden);
  if (won) {
    const timeBudget = singleRoof() ? 12 + targetCount() * 5 : 380;
    score += Math.floor(P.hp * 4 + Math.max(0, timeBudget - elapsed) * 2);
    sound(418, 0.95, "triangle", 1240, 0.23);
  } else sound(174, 1.15, "sawtooth", 24, 0.15);
  endRound(won, {
    title: chapter()
      ? won
        ? singleRoof()
          ? "WORLD SECURED"
          : "NULL PROTOCOL CLEARED"
        : logicExpired
          ? "LOGIC BOMB EXPIRED"
          : "SIGNAL LOST"
      : won
        ? singleRoof()
          ? "ROOF SECURED"
          : "SIGNAL RESTORED"
        : "SIGNAL LOST",
    detail:
      down +
      " / " +
      targetCount() +
      " agents  ·  " +
      Math.round((hits * 100) / Math.max(1, shots)) +
      "% accuracy  ·  " +
      clockText(elapsed) +
      "  ·  " +
      formatScore(score) +
      " pts",
  });
}
function update(dt) {
  elapsed += dt;
  if (computerOpen) {
    tickDesktop(dt);
    return;
  }
  timer -= dt;
  killTime -= dt;
  hitTime -= dt;
  scanTime -= dt;
  scanCD -= dt;
  flash -= dt;
  P.fire -= dt;
  P.safe -= dt;
  kick *= Math.exp(-dt * 12);
  damage = Math.max(0, damage - dt * 1.8);
  if (wasPressed("scan") && scanCD <= 0) {
    scanCD = 10;
    scanTime = 4.5;
    scanOrigin.value.copy(P.pos);
    sound(210, 0.83, "sine", 1550, 0.125);
    noise(0.68, 0.19, 1980);
  }
  pulseRadius.value = scanTime > 0 ? (4.5 - scanTime) * 32 : -100;
  updateGear(dt);
  if (wasPressed("reload")) reload();
  if (P.reload > 0) {
    let last = P.reload;
    P.reload = Math.max(0, last - dt);
    if (last > 0.46 && P.reload <= 0.46) {
      noise(0.147, 0.3, 2500);
      sound(83, 0.1, "triangle", 174);
    }
    if (!P.reload) {
      P.ammo = capacity;
      noise(0.1, 0.19, 4140);
      sound(430, 0.13, "sine", 770, 0.047);
    }
  }
  const aiming = (scope || isHeld("aim")) && !P.reload;
  P.ads = damp(P.ads, +aiming, 15, dt);
  P.yaw += (+isHeld("lookL") - +isHeld("lookR")) * dt * (aiming ? 1.1 : 2.38);
  P.pitch = clamp(P.pitch + (isHeld("lookUp") - isHeld("lookDown")) * dt * 1.36, -1.37, 1.37);
  let x = isHeld("right") - isHeld("left"),
    z = isHeld("down") - isHeld("up");
  const running = isHeld("sprint") && !aiming && z < 0 && !trigger && !isHeld("fire");
  let moveVec = V(x, 0, z)
    .normalize()
    .applyAxisAngle(V(0, 1, 0), P.yaw)
    .multiplyScalar(running ? 8.24 : aiming ? 2.61 : 5.2);
  P.vel.lerp(moveVec, 1 - Math.exp(-dt * 15));
  move(P.pos, P.vel.x * dt, P.vel.z * dt, 0.35);
  for (let a of agents)
    if (a.hp > 0) {
      let v = P.pos.clone().sub(a.p);
      v.y = 0;
      let d = v.length();
      if (d < 0.93) {
        v.normalize().multiplyScalar(0.93 - d);
        move(P.pos, v.x, v.z, 0.35);
      }
    }
  if (wasPressed("action") && P.pos.y === 0) {
    P.vy = 4.55;
    sound(82, 0.15, "sine", 46, 0.068);
  }
  P.vy -= dt * 14;
  P.pos.y = Math.max(0, P.pos.y + P.vy * dt);
  if (P.pos.y === 0) P.vy = 0;
  const speed = P.vel.length();
  walk += speed * dt * 2.1;
  bob = damp(bob, P.pos.y ? 0 : clamp(speed / 5), 10, dt);
  run = damp(run, +running, 10, dt);
  footstep -= dt;
  if (bob > 0.34 && footstep < 0) {
    footstep = running ? 0.295 : 0.411;
    noise(0.121, 0.13, 820);
    sound(78, 0.12, "sine", 38, 0.118);
  }
  if (chapter() && stepRealm(dt, moveVec)) return;
  if (trigger || wasClicked() || isHeld("fire")) fire();
  if (!P.ammo && P.fire < -0.067) reload();
  for (const a of agents) updateAgent(a, dt);
  for (const k of medkits)
    if (k.visible && P.hp < 100 && Math.hypot(k.position.x - P.pos.x, k.position.z - P.pos.z) < 1.22) {
      k.visible = false;
      const restore = Math.min(40, 100 - P.hp);
      P.hp += restore;
      sound(438, 0.27, "triangle", 1050);
      announce("ARMOR   +" + restore, 1.04);
    }
  for (let i = rounds.length - 1; i >= 0; i--) {
    let r = rounds[i],
      v = dt * r.speed;
    r.left -= v;
    r.o.position.addScaledVector(r.dir, v);
    const p = r.o.position;
    if (
      r.left > 0 &&
      Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 0.396 &&
      p.y > P.pos.y &&
      p.y < P.pos.y + 1.86
    ) {
      r.left = 0;
      if (P.safe <= 0) {
        P.hp = Math.max(0, P.hp - r.hp);
        damage = 1;
        P.safe = 0.35;
        if (cameraShake) shake = 0.104;
        $("incoming").style.transform =
          "rotate(" + (Math.atan2(r.src.x - P.pos.x, P.pos.z - r.src.z) + P.yaw) + "rad)";
        noise(0.33, 0.33, 950);
        sound(132, 0.28, "sine", 38, 0.45);
      }
    }
    if (r.left <= 0) {
      sparks(p, 4, ember, 0.52);
      r.o.removeFromParent();
      rounds.splice(i, 1);
    }
  }
  for (let i = effects.length - 1; i >= 0; i--) {
    const f = effects[i];
    f.t -= dt;
    if (f.vel) {
      f.vel.y -= 14 * dt;
      f.o.position.addScaledVector(f.vel, dt);
    }
    if (f.t <= 0) {
      f.o.removeFromParent();
      effects.splice(i, 1);
    }
  }
  if (P.hp <= 0) {
    finish(false);
    return;
  }
  if (opened) {
    const gate = gates[level];
    gate.position.y += dt * 6;
    if (gate.position.y > 4.5) gate.visible = false;
    if (P.pos.z < gateZ + 0.62 && Math.abs(P.pos.x) < 3) {
      if (extractionRoof()) {
        finish(true);
        return;
      }
      enter(level + 1);
    }
  }
}
