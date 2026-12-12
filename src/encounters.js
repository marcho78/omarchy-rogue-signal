// Code ghosts share the articulated skeleton, but their surface is a scrolling
// field of individual zeroes and ones. Keep the normal rig materials untouched.
function dataSkin(tint, seed) {
  return new T.ShaderMaterial({
    uniforms: { tint: u(C(tint)), clock: tick, seed: u(seed), frost: u(0) },
    vertexShader: `varying vec3 n; varying vec3 eye;
    void main(){n=normalMatrix*normal;vec4 mv=modelViewMatrix*vec4(position,1.);eye=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying vec3 n,eye;uniform vec3 tint;uniform float clock,seed,frost;
    float hash(vec2 v){return fract(sin(dot(v,vec2(12.87,47.36)))*12479.53);}
    void main(){
      float rim=1.-abs(dot(normalize(n),normalize(eye)));
      vec2 p=gl_FragCoord.xy/vec2(6.,9.);
      p.y+=clock*(1.3+hash(vec2(floor(p.x),seed))*4.);
      vec2 v=abs(fract(p)-.5);
      float bit=hash(floor(p)+seed);
      float zero=abs(length(v*vec2(1.28,.95))-.326);
      float one=max(v.x,v.y-.29);
      float digit=1.-smoothstep(.052,.105,bit>.49?one:zero);
      vec3 c=mix(tint,vec3(.04,1.3,2.),frost);
      gl_FragColor=vec4(vec3(.009,.011,.025)+c*(.045+1.64*rim*rim+digit*(.38+1.54*bit)+frost*.58),1.);
    }`,
  });
}
function makeCrown(o, j, m) {
  const halo = group(o.getObjectByName("spine"), 0, 1.69, -0.32);
  if (j === 0) {
    hoop(halo, m, 0, 0, 0, 0.75, 0.031);
    hoop(halo, white, 0, 0, 0, 0.84, 0.013);
    for (let k = 0; k < 25; k++) {
      const a = (k * TAU) / 25;
      mesh(
        halo,
        gemGeo,
        k % 2 ? m : ember,
        Math.sin(a) * 0.98,
        Math.cos(a) * 0.98,
        0,
        0.055,
        k % 2 ? 0.33 : 0.19,
        0.066,
      ).rotation.z = -a;
    }
  }
  for (const s of [-1, 1]) {
    if (j === 1) {
      for (let k = 0; k < 5; k++) {
        const a = V(s * (0.18 + 0.13 * k), 0.15 * k, 0);
        const tip = a.clone().add(V(0.14 * s, 0.2, 0.04));
        rod(halo, m, a, tip, 0.053);
        rod(halo, m, a, tip.clone().add(V(0.16 * s, -0.17, 0)), 0.026);
        orb(halo, ruby, tip.x, tip.y, 0, 0.074);
        mesh(halo, gemGeo, m, s * (0.41 + 0.16 * k), -0.24, 0.13, 0.12, 0.38, 0.18).rotation.z =
          -s * (0.45 + 0.23 * k);
      }
    } else if (j === 2) {
      for (let k = 0; k < 5; k++) {
        mesh(
          halo,
          gemGeo,
          k % 2 ? blue : m,
          s * (0.47 + 0.17 * k),
          0.29 - k * 0.14,
          0,
          0.095,
          0.85,
          0.15,
        ).rotation.z = -s * (0.46 + k * 0.37);
        const a = V(s * (0.31 + 0.11 * k), -0.32, 0.054),
          b = V(s * (0.7 + 0.16 * k), -0.67 - 0.09 * k, -0.2);
        rod(halo, m, a, b, 0.021);
        rod(halo, blue, b, b.clone().add(V(-0.1 * s, -0.32, 0.27)), 0.021);
      }
    } else if (j === 3) {
      for (let k = 0; k < 4; k++) {
        const q = group(halo, s * 0.54, -0.14, 0);
        q.rotation.z = -s * (0.61 + 0.5 * k);
        mesh(q, gemGeo, k % 2 ? m : ruby, 0, 0.73, 0, 0.1, 0.95, 0.18);
        mesh(q, gemGeo, white, 0.11, 0.78, 0, 0.018, 1, 0.02);
      }
      for (let k = -2; k < 3; k++)
        mesh(halo, gemGeo, m, k * 0.115, 0.38, 0.24, 0.07, 0.32 - 0.051 * Math.abs(k), 0.08);
    }
  }
  bake(halo, false);
  return halo;
}
const ghosts = [],
  sovereigns = [];
function realmAgent(i) {
  const j = relativeZone(level),
    list = i ? ghosts : sovereigns,
    k = i || j;
  if (!list[k]) {
    const o = agentBlueprints[i ? 0 : 1].clone();
    scene.add(o);
    registerEcho(o);
    const skin = dataSkin(i ? (i % 3 === 0 ? 0xff2648 : 0x17dfff) : region().color, 31 + i);
    o.traverse((part) => {
      if (part.isMesh && part.material.isMeshStandardMaterial) part.material = skin;
    });
    const rune = group(o.getObjectByName("spine"), 0, 1.38, 0.23);
    glyph(rune, i ? ruby : white, 0, 0, 0, 0.22);
    if (!i) {
      o.crown = makeCrown(o, j, activeRealm().shine);
      const glass = flat(region().color, 2, {
        transparent: true,
        opacity: 0.19,
        wireframe: true,
        depthWrite: false,
      });
      o.aegis = mesh(o, new T.IcosahedronGeometry(1, 1), glass, 0, 1.04, 0, 1.05, 1.36, 1.05);
    } else if (i % 3 === 0) {
      for (const s of [-1, 1])
        mesh(rune, gemGeo, ruby, s * 0.42, 0.14, -0.23, 0.12, 0.41, 0.15).rotation.z = -0.52 * s;
    }
    o.skin = skin;
    list[k] = o;
    pool[i].push(o);
  }
  return list[k];
}
function animateAdversaries(t) {
  for (const a of agents) {
    a.o.skin.uniforms.frost.value = a.frozen > 0 ? 1 : 0;
    if (a.boss) {
      a.o.aegis.visible = shielded();
      a.o.aegis.rotation.y = t * 0.7;
      a.o.crown.rotation.z = relativeZone(level) === 0 ? t * 0.35 : Math.sin(t * 2) * 0.068;
    }
  }
}
let dashCD, stasisCD, orbAge, fieldTime, shockTimer, shockSerial, hazard, projectile, field;
const dangerGlass = flat(0xff303d, 1.86, {
  depthWrite: false,
  transparent: true,
  opacity: 0.26,
  side: T.DoubleSide,
});
const stasisGlass = flat(0x23eaff, 1.7, {
  depthWrite: false,
  transparent: true,
  opacity: 0.12,
  side: T.DoubleSide,
});
function resetEncounter() {
  resetDesktop();
  resetPrisms();
  if (hazard) disposeHazard();
  if (!projectile) {
    projectile = group(scene);
    orb(projectile, ice, 0, 0, 0, 0.155);
    glow(projectile, cyan, 0, 0, 0, 1.45);
    field = group(scene);
    orb(field, stasisGlass, 0, 0, 0, 1);
    for (const k of [0, 0.35, 0.65]) disc(field, ice, 0, k, 0, Math.sqrt(1 - k * k), 0.005);
  }
  projectile.visible = field.visible = false;
  dashCD = stasisCD = orbAge = fieldTime = shockSerial = 0;
  shockTimer = 4.5;
}
const shielded = () => activeRealm().runes.some((a) => a.base.visible);
const nodeName = () => ["SUN DIAL", "SPORE", "", "MIRROR"][relativeZone(level)];
const nodeTip = () => (relativeZone(level) === 1 ? "WALK THROUGH SPORES" : "[X] ACTIVATE " + nodeName());
const rangeTo = (x, z) => Math.hypot(P.pos.x - x, P.pos.z - z);
function realmGoal() {
  if (bombTime > 0)
    return { x: region().laptop[0], z: roofZ(level) + region().laptop[1], label: "LAPTOP" };
  let best,
    dist = Infinity;
  for (const a of activeRealm().runes) {
    const d = rangeTo(a.x, a.z);
    if (a.base.visible && d < dist) {
      best = a;
      dist = d;
    }
  }
  if (best) return { x: best.x, z: best.z, label: dist < 2.6 ? nodeTip() : nodeName() };
  return null;
}
function activateNodes() {
  for (const a of activeRealm().runes) {
    if (!a.base.visible || rangeTo(a.x, a.z) > 2.6) continue;
    if (region().kind !== "bloom" && !wasPressed("interact")) continue;
    a.base.visible = false;
    sound(375, 0.46, "sine", 1340, 0.2);
    sparks(V(a.x, 1.5, a.z), 24, ice);
    score += 175;
    P.hp = Math.min(100, P.hp + 12);
    announce(shielded() ? nodeName() + "   /   SYNCED" : "BOSS SHIELD DOWN", 1.45);
  }
}
const stasisDir = V();
function useAbilities(dt, moveVec) {
  dashCD -= dt;
  stasisCD -= dt;
  if (dashCD <= 0 && wasPressed("dash")) {
    const dir = moveVec.lengthSq()
      ? moveVec.clone().normalize()
      : V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
    const start = eyes();
    for (let i = 0; i < 24; i++) move(P.pos, dir.x * 0.19, dir.z * 0.19, 0.35);
    dashCD = 3.2;
    P.safe = Math.max(0.35, P.safe);
    P.vel.set(0, 0, 0);
    sound(590, 0.22, "triangle", 57, 0.16);
    noise(0.18, 0.15, 1520);
    for (const s of [-1, 1])
      streakFX(
        start.clone().add(V(s * 0.5, -0.44, 0)),
        eyes().add(V(s * 0.5, -0.44, 0)),
        ice,
        0.018,
        0.18,
      );
  }
  if (!opened && !bombTime && stasisCD <= 0 && wasPressed("stasis")) {
    stasisCD = 9;
    orbAge = 0;
    projectile.visible = true;
    projectile.position.copy(eyes());
    stasisDir.copy(forward()).multiplyScalar(16);
    stasisDir.y += 2.6;
    sound(105, 0.28, "triangle", 840);
  }
  if (projectile.visible) {
    orbAge += dt;
    const p = projectile.position,
      delta = stasisDir.clone().multiplyScalar(dt),
      dist = delta.length();
    stasisDir.y -= dt * 12;
    const blocked = wallRay(p, delta.normalize(), dist + 0.01) <= dist;
    if (!blocked) p.addScaledVector(delta, dist);
    if (blocked || orbAge > 0.87 || agents.some((a) => a.hp > 0 && rangeFrom(a.p, p) < 1.25)) {
      projectile.visible = false;
      field.visible = true;
      fieldTime = 3.4;
      field.position.copy(p);
      field.position.y = 0.1;
      sparks(p, 34, ice, 1.65);
      sound(1060, 0.82, "sine", 64, 0.23);
      noise(0.33, 0.19, 1500);
    }
  }
  if (field.visible) {
    fieldTime -= dt;
    const radius = 5.95 * clamp((3.4 - fieldTime) * 4) * clamp(fieldTime * 3);
    field.scale.setScalar(radius);
    for (const a of agents) if (a.hp > 0 && rangeFrom(a.p, field.position) < radius) a.frozen = 0.27;
    if (fieldTime <= 0) field.visible = false;
  }
}
function rangeFrom(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
// Each boss advertises its next spatial hazard before it can cost armor.
function disposeHazard() {
  hazard.root.removeFromParent();
  hazard.root.traverse((o) => {
    if (o.geometry?.type === "TorusGeometry") o.geometry.dispose();
  });
  hazard = null;
}
function startHazard(boss) {
  const j = relativeZone(level),
    type = j === 3 ? shockSerial++ % 3 : j;
  const root = group(scene),
    danger = group(root),
    tell = group(root);
  const h = (hazard = {
    root,
    danger,
    tell,
    type,
    time: 0,
    delay: 1.6 * difficulty().delay,
    hit: false,
  });
  let message;
  if (type === 0) {
    root.position.copy(boss.p);
    disc(tell, ruby, 0, 0.08, 0, 2, 0.055);
    disc(danger, hot, 0, 0.2, 0, 1, 0.008);
    disc(danger, ruby, 0, 0.39, 0, 1, 0.005);
    message = "SOLAR WAVE   /   JUMP OR DASH";
  } else if (type === 1) {
    root.position.copy(P.pos);
    root.position.y = 0;
    disc(tell, ruby, 0, 0.08, 0, 4, 0.071);
    cyl(tell, dangerGlass, 0, 0.04, 0, 4, 0.07, "y", 48);
    cyl(danger, dangerGlass, 0, 3, 0, 4, 6, "y", 48);
    for (let i = 0; i < 18; i++)
      box(
        danger,
        ruby,
        Math.cos((i * TAU) / 18) * 4,
        1.5,
        Math.sin((i * TAU) / 18) * 4,
        0.054,
        3,
        0.054,
      );
    message = "SPORE SURGE   /   LEAVE THE CIRCLE";
  } else {
    root.position.set(P.pos.x, 0, roofZ(level));
    for (let i = -5; i <= 5; i++) {
      if (Math.abs(i * 8 + P.pos.x) > 23) continue;
      for (const s of [-1, 1]) box(tell, ruby, i * 8 + s * 1.68, 0.12, 0, 0.068, 0.14, 40);
      box(tell, dangerGlass, i * 8, 0.04, 0, 3.36, 0.06, 40);
      box(danger, dangerGlass, i * 8, 2, 0, 3.36, 4, 40);
    }
    message = "TIDAL RIFT   /   LEAVE RED LANES";
  }
  danger.visible = false;
  announce(message, h.delay);
  sound(180, 0.42, "triangle", 710, 0.17);
}
function stepHazards(dt) {
  const boss = agents[0];
  if (boss.hp <= 0) {
    if (hazard) disposeHazard();
    return;
  }
  if (!hazard) {
    if (boss.frozen <= 0) shockTimer -= dt;
    if (shockTimer <= 0) startHazard(boss);
    return;
  }
  const h = hazard;
  h.time += dt;
  const t = h.time - h.delay;
  if (t < 0) {
    h.tell.position.y = 0.06 + 0.052 * Math.sin(15 * t);
    return;
  }
  if (!h.danger.visible) sound(128, 0.48, "sawtooth", 35, 0.18);
  h.danger.visible = true;
  const r = 1 + t * 10,
    dist = rangeFrom(h.root.position, P.pos);
  if (h.type === 0) {
    h.danger.scale.set(r, 1, r);
    h.tell.visible = false;
  }
  const caught =
    h.type === 0
      ? Math.abs(r - dist) < 0.58 && P.pos.y < 0.38
      : h.type === 1
        ? dist < 4
        : Math.abs((P.pos.x - h.root.position.x) / 8 - Math.round((P.pos.x - h.root.position.x) / 8)) <
          0.21;
  if (caught && !h.hit) {
    h.hit = true;
    if (P.safe <= 0) {
      damage = 1;
      P.hp = Math.max(0, P.hp - difficulty().wardenDamage);
      P.safe = 0.45;
      sound(110, 0.31, "triangle", 27, 0.25);
      noise(0.28, 0.25, 930);
    }
  }
  if (t > (h.type === 0 ? 4.6 : 0.52)) {
    disposeHazard();
    shockTimer = (boss.hp < boss.max * 0.5 ? 2.3 : 4.2) * difficulty().delay;
  }
}
function openPortal() {
  opened = true;
  bombTime = 0;
  announce(extractionRoof() ? "FRACTURE STABLE   /   EXTRACT" : "PORTAL ONLINE", 2.4);
  sound(350, 0.73, "triangle", 1260, 0.2);
}
function clearRealm() {
  if (hazard) disposeHazard();
  projectile.visible = field.visible = false;
  for (const r of rounds) r.o.removeFromParent();
  rounds.length = 0;
  resetPrisms();
  if (region().laptop) {
    bombTime = region().seconds * (difficultyIndex === 0 ? 1.5 : difficultyIndex === 3 ? 0.8 : 1);
    announce("LOGIC BOMB   /   FIND THE LAPTOP", 2.4);
    sound(705, 0.5, "triangle", 186);
  } else openPortal();
}
function stepRealm(dt, v) {
  useAbilities(dt, v);
  if (bombTime > 0) {
    if (wasPressed("interact") && laptopDistance() < 3.2) {
      openDesktop();
      return true;
    }
    tickDesktop(dt);
    return state !== "playing";
  }
  activateNodes();
  stepHazards(dt);
  stepPrisms(dt);
  return false;
}
function protocolHUD() {
  const show = chapter() && state === "playing" && !computerOpen;
  $("protocolHud").hidden = !show;
  $("desktop").hidden = !computerOpen;
  if (!show) return;
  const b = agents[0],
    d = region(),
    count = activeRealm().runes.filter((a) => a.base.visible).length;
  const bound = shielded();
  $("bossBar").hidden = b.hp <= 0;
  $("bossName").textContent = d.boss;
  $("bossState").textContent = bound
    ? "Shielded"
    : b.frozen > 0
      ? "Stasis"
      : b.hp < b.max * 0.5
        ? "Phase II"
        : "Phase I";
  $("bossBody").style.width = 100 * clamp(b.hp / b.max) + "%";
  $("bossBody").style.background = bound ? "#71ebff" : d.color;
  $("order").textContent = bound
    ? nodeTip() + "   ·   " + (d.nodes.length - count) + " / " + d.nodes.length
    : b.hp > 0
      ? "DEFEAT " + d.boss.toUpperCase()
      : "";
  $("prismStatus").hidden = prismClock <= 0;
  $("prismStatus").textContent = "◇ PRISM   " + Math.ceil(prismClock) + "s";
  $("abilityG").textContent =
    opened || bombTime ? "OFF" : stasisCD <= 0 ? "STASIS" : Math.ceil(stasisCD) + "s";
  $("abilityQ").textContent = dashCD <= 0 ? "DASH" : Math.ceil(dashCD) + "s";
  $("abilityG").style.color = stasisCD <= 0 ? "#90fff0" : "#ffc678";
  $("abilityQ").style.color = dashCD <= 0 ? "#90fff0" : "#ffc678";
  $("bombAlert").hidden = !(bombTime > 0);
  $("bombAlert").textContent = "LOGIC BOMB   /   " + clockText(Math.ceil(bombTime));
  if (bombTime > 0) {
    if (laptopDistance() < 3.2) $("marker").style.display = "none";
    $("task").textContent = "Defuse the logic bomb";
    $("hint").textContent = laptopDistance() < 3.2 ? "[X]   OPEN OMARCHY" : "REACH THE LAPTOP";
  } else if (opened && !extractionRoof()) $("task").textContent = "Enter the portal";
}

// Red Siphons repair a wounded boss. Interrupt the tether with stasis or
// recover the fallen Siphon's prism to turn it into a temporary companion.
const prismDrops = [],
  prismMat = flat(0xff8ceb, 3.4);
let prismClock = 0,
  prismPulse = 0,
  prismBuddy;
function newPrism(parent) {
  const q = group(parent);
  mesh(q, gemGeo, prismMat, 0, 0, 0, 0.17, 0.41, 0.17);
  hoop(q, white, 0, 0, 0, 0.35, 0.018).rotation.y = 0.6;
  hoop(q, prismMat, 0, 0, 0, 0.35, 0.018).rotation.y = -0.6;
  glow(q, 0xff40ce, 0, 0, 0, 1.73, 1.73, 1.3);
  return q;
}
function resetPrisms() {
  if (!prismBuddy) {
    prismBuddy = newPrism(scene);
    for (let i = 0; i < 2; i++) {
      const q = group(scene);
      newPrism(q);
      disc(q, prismMat, 0, -0.77, 0, 0.73, 0.025);
      stencil(q, prismMat, "PRISM", 0, 0.69, 0, 0.19);
      prismDrops.push(q);
    }
  }
  prismClock = prismPulse = 0;
  prismBuddy.visible = false;
  for (const q of prismDrops) q.visible = false;
}
function dropPrism(a) {
  const q = prismDrops.find((b) => !b.visible);
  if (!q) return;
  q.visible = true;
  q.position.copy(a.p);
  q.position.y = 0.87;
  announce("PRISM DROPPED   /   WALK OVER TO BIND", 1.65);
}
function stepPrisms(dt) {
  const b = agents[0];
  for (const a of agents)
    if (a.siphon && a.hp > 0 && a.frozen <= 0 && b.hp > 0 && b.hp < b.max && rangeFrom(a.p, b.p) < 18) {
      a.linkTimer -= dt;
      if (a.linkTimer <= 0) {
        a.linkTimer = 1.25;
        const start = a.p.clone().add(V(0, 1.65, 0)),
          end = b.p.clone().add(V(0, 2.55, 0));
        const dist = end.distanceTo(start);
        if (wallRay(start, end.clone().sub(start).normalize(), dist) >= dist - 0.01) {
          b.hp = Math.min(b.max, b.hp + 20);
          streakFX(start, end, ruby, 0.034, 0.43);
          sparks(end, 5, ruby, 0.68);
        }
      }
    }
  for (const q of prismDrops) {
    if (!q.visible) continue;
    q.rotation.y = Math.atan2(P.pos.x - q.position.x, P.pos.z - q.position.z);
    q.children[0].rotation.y = elapsed * 2;
    if (rangeFrom(q.position, P.pos) < 1.65) {
      q.visible = false;
      prismClock += 12;
      prismPulse = 0;
      announce("PRISM BOUND   /   AUTO PULSE", 1.45);
      sound(415, 0.38, "sine", 1380);
    }
  }
  prismClock = Math.max(0, prismClock - dt);
  prismBuddy.visible = prismClock > 0;
  if (!prismBuddy.visible) return;
  const p = prismBuddy.position;
  p.copy(P.pos).add(
    V(-0.74, 1.43 + Math.sin(elapsed * 4) * 0.063, -1.1).applyAxisAngle(V(0, 1, 0), P.yaw),
  );
  prismBuddy.rotation.y = elapsed * 2;
  prismBuddy.scale.setScalar(0.32);
  prismPulse -= dt;
  if (prismPulse > 0) return;
  let victim,
    goal,
    range = 15;
  for (const a of agents) {
    if (a.hp <= 0 || (a.boss && shielded())) continue;
    const to = a.p.clone().add(V(0, 1.26 * a.o.scale.y, 0)),
      dist = p.distanceTo(to);
    if (dist < range && wallRay(p, to.clone().sub(p).normalize(), dist) >= dist - 0.01) {
      victim = a;
      goal = to;
      range = dist;
    }
  }
  if (victim) {
    prismPulse = 0.77;
    streakFX(p, goal, prismMat, 0.02, 0.17);
    sound(1230, 0.19, "triangle", 320, 0.075);
    impact(victim, goal, false, 42);
  } else prismPulse = 0.12;
}
