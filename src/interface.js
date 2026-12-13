const clockText = (t) =>
  String(Math.floor(t / 60)).padStart(2, "0") + "∶" + String(Math.floor(t % 60)).padStart(2, "0");
const pickups = [],
  coreBlips = [];
let sensitivity = clamp(Number(saved.get("sensitivity", 1)) || 1, 0.5, 2),
  lastState = "",
  lastSound,
  freeLook = false,
  dragging = false;
function capture() {
  _unlockSound();
  if (document.pointerLockElement) return;
  try {
    if (!renderer.domElement.requestPointerLock) {
      freeLook = true;
      return;
    }
    renderer.domElement.requestPointerLock()?.catch(() => (freeLook = true));
  } catch {
    freeLook = true;
  }
}
function pauseGame() {
  trigger = scope = false;
  _held.clear();
  if (state === "playing") {
    if (computerOpen) closeDesktop(false);
    show("paused");
    _pressed.delete("Escape");
    _pressed.delete("KeyP");
  }
}
function initUI() {
  initSetup();
  initDesktop();
  menuLabels();
  if (typeof requestIdleCallback === "function")
    requestIdleCallback(() => {
      if (!musicSource && !musicBuffer && musicEnabled && !_muted) {
        preparedTrack = level ?? 0;
        musicBuffer = composeScore(preparedTrack);
      }
      if (!shotBank && !_muted) shotSamples = Array.from({ length: 5 }, (_, i) => pulseSound(i));
    });
  for (const id of ["deploy", "again", "mapDeploy"])
    $(id).onclick = () => {
      capture();
      startRound();
      if (panel) setPanel("");
    };
  $("retry").onclick = retryRoof;
  $("resume").onclick = () => {
    capture();
    show("playing");
  };
  $("back").onclick = () => show(_helpFrom);
  for (const b of document.querySelectorAll("[data-help]"))
    b.onclick = () => {
      _helpFrom = state;
      show("help");
    };
  for (const b of document.querySelectorAll("[data-home]")) b.onclick = () => returnToMenu();
  document.addEventListener("pointerlockerror", () => (freeLook = true));
  document.addEventListener("pointerlockchange", () => {
    const prev = locked;
    locked = document.pointerLockElement === renderer.domElement;
    if (locked) {
      freeLook = false;
      if ((state === "paused" && !wasPressed("pause")) || state === "help") document.exitPointerLock();
    }
    if (prev && !locked && !computerOpen) pauseGame();
  });
  addEventListener("blur", pauseGame);
  addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if ((computerOpen && state === "playing" && desktopKey(e)) || menuKey(e)) {
      e.preventDefault();
      _pressed.delete(e.code);
      _stepPressed.delete(e.code);
      return;
    }
    // The frame binds Enter and Space to deploy. Honor a tab-focused menu button first.
    if (e.target?.tagName === "BUTTON" && ["Space", "Enter"].includes(e.code)) {
      _pressed.delete(e.code);
      _stepPressed.delete(e.code);
      e.target.blur();
      e.target.click();
      return;
    }
    if (state === "over" && e.code === "KeyT") {
      retryRoof();
      return;
    }
    if (e.code === "KeyN" && state !== "help") toggleMusic();
    if (
      (state === "paused" && ["KeyP", "Escape"].includes(e.code)) ||
      (["title", "won", "over"].includes(state) && ["Space", "Enter"].includes(e.code))
    )
      capture();
    if (e.code === "Slash" && state === "playing") {
      _helpFrom = "paused";
      show("help");
      _pressed.delete("Slash");
    }
  });
  renderer.domElement.addEventListener("mousedown", (e) => {
    if (["title", "won", "over"].includes(state) && e.button === 0) {
      capture();
      return;
    }
    if (state !== "playing" || computerOpen) return;
    if (!locked) capture();
    readButtons(e);
  });
  function readButtons(e) {
    trigger = (e.buttons & 1) !== 0;
    scope = (e.buttons & 2) !== 0;
    dragging = trigger || scope;
  }
  addEventListener("mouseup", (e) => {
    if (state === "playing") readButtons(e);
  });
  addEventListener("pointercancel", () => {
    trigger = scope = dragging = false;
  });
  addEventListener("mousemove", (e) => {
    if (computerOpen || state !== "playing" || (!locked && !freeLook && !dragging)) return;
    const s = 0.00204 * sensitivity * (1 - P.ads * 0.52);
    P.yaw -= e.movementX * s;
    P.pitch = clamp(P.pitch - e.movementY * s * (invertLook ? -1 : 1), -1.37, 1.37);
    turn = clamp(turn + e.movementX * 0.00022, -0.028, 0.028);
  });
  for (const m of medkits) {
    let plus = document.createElementNS("http://www.w3.org/2000/svg", "path");
    plus.setAttribute("d", "M-3 0H3 M0 -3V3");
    plus.setAttribute("stroke", lime);
    plus.setAttribute("stroke-width", "1.7");
    $("blips").append(plus);
    pickups.push({ plus, m });
  }
  for (let i = 0; i < 4; i++) {
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    dot.setAttribute("x", "-2.2");
    dot.setAttribute("y", "-2.2");
    dot.setAttribute("width", "4.4");
    dot.setAttribute("height", "4.4");
    dot.setAttribute("fill", "#ff9d42");
    dot.setAttribute("stroke", "#45f2ff");
    dot.setAttribute("stroke-width", "0.9");
    dot.style.display = "none";
    $("blips").append(dot);
    coreBlips.push(dot);
  }
  for (let i = 0; i < maxAgents; i++) {
    const node = document.createElement("div");
    node.className = "enemy";
    $("enemies").append(node);
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("r", "2.5");
    $("blips").append(dot);
    marks.push({ node, dot });
  }
}
function hud() {
  const health = P.hp < 33 ? "#ff5541" : "var(--acid)";
  $("hp").textContent = P.hp;
  $("hp").style.color = health;
  for (const [id, f, c] of [
    ["life", P.hp / 100, health],
    ["energy", 1 - clamp(scanCD / 10), "var(--cyan)"],
    [
      "cells",
      P.reload ? 1 - P.reload / cycle : P.ammo / capacity,
      P.ammo <= Math.ceil(capacity * 0.23) ? orange : "var(--acid)",
    ],
  ]) {
    const a = $(id).firstElementChild;
    a.style.width = 100 * f + "%";
    a.style.background = c;
  }
  $("sector").textContent = chapter()
    ? (singleRoof() ? "" : mapNumber(chapterLocalZone(level)) + "   ") + sectors[level]
    : singleRoof()
      ? sectors[level] + "  /  " + difficulty().name
      : mapNumber(level) + " / " + mapNumber(lastRoof) + "   " + sectors[level];
  $("trackName").textContent = musicEnabled && !_muted ? "♫  " + tracks[level].name : "";
  $("time").textContent = clockText(elapsed);
  const active = agents.filter((a) => a.hp > 0).length;
  $("count").textContent = down + " / " + targetCount() + " DOWN";
  $("task").textContent = opened
    ? extractionRoof()
      ? "Reach extraction"
      : "Pass through gate"
    : active + " rogue" + (active === 1 ? "" : "s") + " left";
  $("ammo").textContent = String(P.ammo).padStart(2, "0");
  $("scan").textContent = scanTime > 0 ? "ACTIVE" : scanCD > 0 ? Math.ceil(scanCD) + "s" : "SCAN";
  $("notice").style.opacity = clamp(timer * 3);
  $("incoming").style.opacity = damage;
  $("kill").style.opacity = clamp(killTime * 2.6);
  $("kill").textContent =
    "+" + bonus + "   /   " + (headHit ? "CRITICAL" : "ROGUE DOWN") + (combo > 1 ? "  ×" + combo : "");
  $("hint").textContent = P.reload
    ? "RECHARGING"
    : P.ammo <= Math.ceil(capacity * 0.23)
      ? "[R]  RECHARGE"
      : !locked && freeLook
        ? "CLICK TO CAPTURE MOUSE   /   ARROWS TO TURN"
        : elapsed < 4.2
          ? "[E] SCAN    ·    ◇ COLLECT GEAR    ·    [1–4] SWITCH"
          : "";
  $("cross").style.transform = "scale(" + (1 + kick * 0.54 + run * 0.4) + ")";
  $("cross").style.opacity = 1 - P.ads;
  $("hit").style.opacity = clamp(hitTime * 10);
  $("hit").style.stroke = headHit ? orange : "#fff";
  let c = Math.cos(P.yaw),
    s = Math.sin(P.yaw);
  const radarScale = chapter() ? 1.04 : 1.51,
    radarMax = chapter() ? 42 : 28;
  for (const { plus, m } of pickups) {
    let v = m.position.clone().sub(P.pos);
    plus.style.display = m.visible && P.hp < 100 && v.length() < radarMax + 1 ? "" : "none";
    plus.setAttribute(
      "transform",
      "translate(" + radarScale * (c * v.x - s * v.z) + " " + radarScale * (c * v.z + s * v.x) + ")",
    );
  }
  const realmCores = chapter() ? activeRealm().cores : [];
  coreBlips.forEach((dot, i) => {
    const core = realmCores[i];
    if (!core || !core.active) {
      dot.style.display = "none";
      return;
    }
    const dx = core.x - P.pos.x,
      dz = core.z - P.pos.z,
      dist = Math.hypot(dx, dz);
    const factor = radarScale * Math.min(1, radarMax / Math.max(1, dist));
    dot.style.display = "";
    dot.setAttribute(
      "transform",
      "translate(" + factor * (c * dx - s * dz) + " " + factor * (c * dz + s * dx) + ") rotate(45)",
    );
  });
  marks.forEach(({ node, dot }, i) => {
    const a = agents[i],
      showMark = a && a.hp > 0;
    node.style.display = "none";
    dot.style.display = "none";
    if (!showMark) return;
    const v = a.p.clone().sub(P.pos);
    let factor = radarScale * Math.min(1, radarMax / Math.max(1, v.length()));
    if (scanTime > 0 || a.seen || active <= 2 || v.length() < (chapter() ? 13 : 9)) {
      dot.style.display = "";
      dot.setAttribute("cx", (c * v.x - s * v.z) * factor);
      dot.setAttribute("cy", (c * v.z + s * v.x) * factor);
      dot.setAttribute("fill", scanTime > 0 ? cyan : "#ff5443");
    }
    if (scanTime <= 0 && !a.seen) return;
    let u = a.p.clone();
    u.y = 2.12 * a.o.scale.y;
    u.project(camera);
    if (u.z > 1 || u.z < 0 || Math.abs(u.x) > 1 || Math.abs(u.y) > 1) return;
    node.style.display = "";
    node.style.left = u.x * 50 + 50 + "%";
    node.style.top = 50 - u.y * 50 + "%";
    node.className = "enemy" + (a.charge > 0 ? " alarm" : "");
    let label =
      a.charge > 0
        ? "⚠"
        : scanTime > 0
          ? (a.heavy ? "WARDEN " : "") + Math.round(v.length()) + " M"
          : a.heavy
            ? "WARDEN"
            : "";
    if (chapter() && a.charge <= 0) {
      if (a.boss) label = shielded() ? "SHIELD" : region().boss.toUpperCase();
      if (a.siphon) label = "SIPHON";
      if (a.frozen > 0) label = "STASIS";
    }
    const tag = label + '<b><i style="width:' + Math.max(0, (a.hp / a.max) * 100) + '%"></i></b>';
    if (node.cache !== tag) {
      node.innerHTML = tag;
      node.cache = tag;
    }
  });
  const goal = opened
    ? { x: 0, z: gateZ, label: extractionRoof() ? "EXIT" : chapter() ? "PORTAL" : "GATE" }
    : chapter()
      ? realmGoal()
      : null;
  $("marker").style.display = goal ? "block" : "none";
  if (goal) {
    let u = V(goal.x, 1.7, goal.z),
      d = rangeTo(goal.x, goal.z);
    u.project(camera);
    let on = u.z < 1 && Math.abs(u.x) < 0.87;
    const right = c * (goal.x - P.pos.x) - s * (goal.z - P.pos.z) > 0;
    $("marker").style.left = (on ? u.x * 50 + 50 : right ? 90 : 10) + "%";
    $("marker").style.top = (on ? clamp(50 - 50 * u.y - 7, 20, 72) : 50) + "%";
    $("marker").textContent =
      (on ? "◇ " : right ? "▶ " : "◀ ") + goal.label + "  " + Math.ceil(d) + " m";
  }
}
function draw(dt) {
  const title = state === "title" || (state === "help" && _helpFrom === "title");
  if (lastSound !== _muted) menuLabels();
  weatherAudio();
  updateMusic();
  if (state !== lastState) {
    $("hud").classList.toggle("show", state === "playing");
    if (state !== "playing") {
      trigger = scope = dragging = false;
      if (document.pointerLockElement) document.exitPointerLock();
    }
    document.body.style.cursor = state === "playing" ? "crosshair" : "default";
    lastState = state;
  }
  if (state === "playing" || title) tick.value += dt;
  const t = tick.value;
  const preview =
    title && (singleRoof() || selectedMap === PROTOCOL || selectedMap === COMMUNITY) && browsingMaps();
  drawDischarges(title);
  if (chapter()) animateRealm(t, dt);
  else {
    blendRooftops(dt);
    animateDistrict(t);
  }
  animateCaches(t, title);
  for (const a of agents) a.o.visible = !title && a.dead < 1.66;
  for (const a of medkits) if (title) a.visible = false;
  hero.visible = haloLight.visible = title && !preview;
  rig.visible = !title;
  world.visible = deck.visible = !chapter() && (!title || preview);
  sky.visible = !chapter();
  rain.visible = chapter() ? region().kind === "undercity" : roofDesigns[districts[level].label].rain;
  deck.material.uniforms.simple.value = !lightRig.gloss || quality === "Fast";
  if (preview) {
    // Frame the selected landmark to the right of the menu as the camera drifts.
    const x = Math.sin(t * 0.17) * (chapter() ? 3.8 : 2.6);
    const height = zones[level].previewHeight ?? 5.25;
    camera.position.set(
      x,
      height + 0.25 * Math.cos(t * 0.26),
      roofZ(level) + (chapter() ? arenaHalfD(level) - 7 : 16),
    );
    camera.rotation.set(
      zones[level].previewPitch ?? -0.03 * height,
      Math.atan2(x, 31) + Math.atan(0.175 * camera.aspect),
      0,
      "YXZ",
    );
    camera.fov = zones[level].previewFov ?? 57;
    sun.position.z = roofZ(level) + lightRig.z;
    sun.target.position.z = roofZ(level);
  } else if (title) {
    camera.position.set(0, 10, 11);
    camera.rotation.set(0.091, -0.036 + Math.sin(t * 0.12) * 0.036, 0);
    camera.fov = 58;
    lens.fov = 47;
    hero.position.set(Math.min(0.51, 0.213 * camera.aspect), -1.657 + 0.006 * Math.sin(t * 1.86), -1.19);
    hero.rotation.set(0.052, -0.76 + 0.043 * Math.sin(t * 0.65), -0.032);
    heroHead.rotation.set(
      0.118 + 0.045 * pointer.y,
      0.19 + 0.14 * pointer.x + 0.064 * Math.sin(t * 0.93),
      -0.055,
    );
    hero.getObjectByName("arm1").rotation.x = 0.4;
    hero.getObjectByName("arm-1").rotation.x = -0.63;
  } else {
    const ads = P.ads,
      rel = Math.sin(PI * clamp(P.reload / cycle)),
      sway = 1 - ads * 0.91;
    const rock = Math.sin(walk) * bob,
      breath = Math.sin(t * 1.63) * 0.0023;
    camera.position.copy(eyes());
    camera.position.y += 0.026 * Math.cos(walk * 2) * bob * sway;
    camera.rotation.set(P.pitch + kick * 0.018, P.yaw, -0.007 * rock * sway - 0.007 * turn, "YXZ");
    camera.fov =
      fieldOfView +
      5 * run +
      (chapter() ? 7 * clamp(dashTime * 8 + ventBoost) : 0) -
      (fieldOfView - arsenal[slot].zoom) * ads;
    lens.fov = 59;
    sun.position.z = P.pos.z + lightRig.z;
    sun.target.position.z = P.pos.z;
    turn = damp(turn, 0, 11, dt);
    rig.position.set(
      (0.224 + 0.011 * rock - turn) * sway - 0.02016 * ads + 0.043 * rel,
      -0.257 +
        0.048 * ads +
        (breath + 0.008 * bob * Math.sin(walk * 2)) * sway -
        0.089 * rel -
        0.126 * Math.sin((PI * switchTime) / 0.27) -
        0.056 * run +
        0.008 * kick,
      -0.702 + 0.158 * ads + 0.049 * kick,
    );
    rig.rotation.set(
      kick * 0.048 - 0.018 * sway + 0.44 * rel - 0.134 * run,
      0.137 * (1 - ads) + run * 0.35 + turn,
      -0.038 * sway - 0.72 * rel - 0.23 * run,
      "YXZ",
    );
    cell.position.y = -0.079 - 0.274 * rel;
    // Keep the centre of the sight readable even during sustained fire.
    flashArt.visible = flash > ads * 0.031;
    flashArt.scale.setScalar(1 - ads * 0.55);
    flashArt.rotation.z = t * 32;
    flashLamp.intensity = clamp(flash * 15) * 1.55;
    showAmmo(P.ammo);
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  lens.aspect = camera.aspect;
  lens.updateProjectionMatrix();
  sky.position.copy(camera.position);
  rain.position.copy(camera.position);
  for (const a of fans) a.rotation.y = t * 3.19;
  for (const a of cars)
    if (state === "playing" || title)
      a.o.position.x = ((a.o.position.x + dt * 11 * a.s + 360) % 240) - 120;
  for (const a of medkits) {
    a.rotation.y = t * 1.67;
    a.position.y = 0.83 + 0.12 * Math.sin(t * 3);
  }
  grade.uniforms.hurt.value = title ? 0 : damage + (P.hp < 27 ? 0.21 + 0.1 * Math.sin(t * 4) : 0);
  grade.uniforms.flash.value = title ? 0 : clamp(flash * 15);
  grade.uniforms.scan.value = title ? 0 : clamp(scanTime - 3.5);
  if (state === "playing") hud();
  protocolHUD();
}

// A filtered stereo bed built once after a user gesture. Its gain follows the
// game state so leaving a round or muting it also silences the background.
let ambience, ambienceEQ;
function weatherAudio() {
  if (!_audio || _audio.state !== "running") return;
  if (!ambience) {
    const ctx = _audio,
      n = Math.floor(ctx.sampleRate * 4);
    const buffer = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const signal = buffer.getChannelData(channel);
      let wind = 0;
      for (let i = 0; i < n; i++) {
        const hiss = Math.random() * 2 - 1;
        wind = wind * 0.984 + hiss * 0.016;
        signal[i] = hiss * 0.069 + wind * 0.89;
      }
    }
    let source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    ambienceEQ = ctx.createBiquadFilter();
    ambienceEQ.type = "lowpass";
    ambienceEQ.frequency.value = 3500;
    ambience = ctx.createGain();
    ambience.gain.value = 0;
    source.connect(ambienceEQ).connect(ambience).connect(effectsOutput());
    source.start();
  }
  const rz = relativeZone(level);
  const freq = chapter()
    ? ([950, 620, 320, 460, 1450, 760, 1850, 1620, 540, 1180, 720, 1340, 420][rz] ?? 950)
    : 3500;
  if (ambienceEQ && ambienceEQ.lastFreq !== freq) {
    ambienceEQ.lastFreq = freq;
    ambienceEQ.frequency.setTargetAtTime(freq, _audio.currentTime, 0.18);
  }
  const volume =
    _muted || state !== "playing"
      ? 0
      : chapter()
        ? ([0.135, 0.095, 0.145, 0.115, 0.15, 0.09, 0.145, 0.115, 0.125, 0.105, 0.135, 0.14, 0.11][rz] ?? 0.12)
        : level === 1
          ? 0.107
          : 0.185;
  if (ambience.lastVolume === volume) return;
  ambience.lastVolume = volume;
  ambience.gain.setTargetAtTime(volume, _audio.currentTime, 0.089);
}
