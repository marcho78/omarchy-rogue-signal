// Short spatial reports for the two android classes. The dry transient, shell
// resonance and returning reflections have different clocks in each voice.
function agentReport(heavy, variation = 0) {
  const { sin, exp, tanh, round } = Math;
  const noise = noiseStream(113901 + variation * 1777 + (heavy ? 117 : 0));
  const dry = new Float32Array(round(shotRate * (heavy ? 0.67 : 0.46)));
  let lo = 0,
    mid = 0,
    prev = 0;
  for (let i = 0; i < dry.length; i++) {
    const t = i / shotRate,
      n = noise();
    lo += 0.029 * (n - lo);
    mid += 0.51 * (n - mid);
    const pop = (n - prev) * 1.74 * exp(-t * 315) + 3.36 * (mid - lo) * exp(-t * 57);
    const chest =
      sin(TAU * ((heavy ? 46 : 82) * t + 2.32 * (1 - exp(-t * 88)))) *
      1.49 *
      exp(-t * (heavy ? 18 : 33));
    const grit = lo * (7.1 * exp(-t * (heavy ? 11 : 17)) + 1.94 * exp(-t * 7));
    const ring =
      (0.41 * sin(TAU * 443 * t + 0.97 * sin(t * 2261)) + 0.22 * sin(TAU * 1127 * t)) * exp(-t * 37);
    const k = t - (heavy ? 0.068 : 0.036);
    const returnHit =
      k < 0
        ? 0
        : (1.7 * (mid - lo) + 0.61 * sin(TAU * (heavy ? 120 : 253) * k)) * exp(-k * (heavy ? 64 : 113));
    dry[i] = tanh(pop + chest + grit + ring + returnHit) * Math.min(1, (dry.length - i - 1) / 600);
    prev = n;
  }
  const output = new Float32Array(dry.length + round(shotRate * 0.29));
  output.set(dry);
  for (const [delay, gain] of [
    [0.043, 0.26],
    [0.108, 0.183],
    [0.197, 0.094],
    [0.269, 0.055],
  ]) {
    let lp = 0;
    const offset = round(shotRate * (delay + variation * 0.0017));
    for (let i = 0; i < dry.length; i++) {
      lp += (dry[i] - lp) * 0.185;
      output[i + offset] += lp * gain;
    }
  }
  for (let i = 0; i < output.length; i++) output[i] = tanh(output[i] * 1.15);
  return output;
}
const reports = new Map();
function spatialCue(from, buffer, level, rate, range) {
  const dx = from.x - P.pos.x,
    dz = from.z - P.pos.z;
  const distance = Math.max(1, Math.hypot(dx, dz));
  const source = _audio.createBufferSource(),
    volume = _audio.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  volume.gain.value = level / Math.sqrt(1 + (distance / range) ** 2);
  let tail = source.connect(volume);
  if (_audio.createStereoPanner) {
    const pan = _audio.createStereoPanner();
    pan.pan.value = 0.88 * clamp((Math.cos(P.yaw) * dx - Math.sin(P.yaw) * dz) / distance, -1, 1);
    tail = tail.connect(pan);
  }
  tail.connect(effectsOutput());
  source.start();
}
function playAgentReport(a, from) {
  if (_muted || _audio?.state !== "running") return;
  const pick = a.id % 3,
    key = pick + a.heavy * 3;
  if (!reports.has(key)) {
    const pcm = agentReport(a.heavy, pick);
    const buffer = _audio.createBuffer(1, pcm.length, shotRate);
    buffer.getChannelData(0).set(pcm);
    reports.set(key, buffer);
  }
  spatialCue(
    from,
    reports.get(key),
    a.heavy ? 0.48 : 0.39,
    (a.heavy ? 0.86 : 1.06) * (0.958 + Math.random() * 0.084),
    15,
  );
}
const flareCore = flat(0xffe9a7, 8.5),
  flareEdge = flat(0xff5109, 5.4);
const threatLight = new T.PointLight(0xff5915, 0, 4.2);
function addDischarge(arm) {
  const mount = group(arm, 0, -0.29, 0.848);
  mount.name = "mount";
  const charging = group(mount);
  charging.name = "charging";
  glow(charging, 0xff6312, 0, 0, 0.03, 1.18, 1.18, 2.8);
  glow(charging, 0xffd675, 0, 0, 0.054, 1.58, 0.062, 1.7);
  const burst = group(mount);
  burst.name = "burst";
  mesh(burst, new T.IcosahedronGeometry(0.133, 1), flareCore, 0, 0, 0.123);
  for (let k = 0; k < 9; k++) {
    const ray = group(burst);
    ray.rotation.z = (k * TAU) / 9;
    const tip = mesh(
      ray,
      new T.ConeGeometry(0.055, 0.44 + rand() * 0.29, 5),
      k % 2 ? flareEdge : flareCore,
      0,
      0.095,
      0.29,
    );
    tip.rotation.x = 0.72 + rand() * 0.53;
  }
  bake(burst, false);
  glow(burst, 0xff4006, 0, 0, 0.24, 2.53, 2.53, 3.8);
  glow(burst, 0xffcd75, 0, 0, 0.27, 3.1, 0.144, 3);
  const shock = mesh(
    mount,
    new T.RingGeometry(0.28, 0.296, 32),
    flat(0xffaa42, 3.7, { side: T.DoubleSide, transparent: true, opacity: 0.7, depthWrite: false }),
    0,
    0,
    0.23,
  );
  shock.name = "shock";
  const vapor = group(mount);
  vapor.name = "vapor";
  glow(vapor, 0xffb182, 0, 0, 0, 1.05, 1.34, 0.32);
  burst.visible = charging.visible = shock.visible = vapor.visible = false;
}
function bindDischarge(a) {
  for (let name of ["mount", "charging", "burst", "shock", "vapor"])
    a[name] = a.arm.getObjectByName(name);
  if (!a.shock.userData.unique) {
    a.shock.material = a.shock.material.clone();
    a.shock.userData.unique = true;
  }
  a.firedAgo = 1;
  a.arm.position.z = 0;
}
function drawDischarges(title) {
  threatLight.intensity = 0;
  if (title) return;
  let nearest = Infinity;
  for (const a of agents) {
    const t = a.firedAgo,
      alive = a.hp > 0;
    a.burst.visible = alive && t < 0.123;
    a.charging.visible = alive && a.charge > 0;
    a.shock.visible = alive && t < 0.165;
    a.vapor.visible = alive && t < 0.355;
    if (a.charging.visible) a.charging.scale.setScalar(0.18 + 0.83 * (1 - a.charge / 0.53) ** 2);
    if (!a.vapor.visible) continue;
    a.burst.scale.setScalar((a.heavy ? 1.42 : 1) * clamp(1 - (t - 0.037) / 0.09));
    a.burst.rotation.z = t * 30;
    a.shock.scale.setScalar(0.32 + t * 9);
    a.shock.material.opacity = 0.66 * clamp(1 - t / 0.165);
    a.vapor.position.set(0.4 * t, 0.83 * t, 0.37 + t);
    a.vapor.scale.setScalar(Math.sin((PI * t) / 0.355) * 1.4);
    const distance = P.pos.distanceTo(a.p);
    if (t < 0.143 && distance < nearest) {
      nearest = distance;
      a.mount.getWorldPosition(threatLight.position);
      threatLight.position.y += 0.21;
      threatLight.intensity = (a.heavy ? 17 : 10) * clamp(1 - t / 0.143);
    }
  }
}
function boltVisual(o, heavy) {
  const size = heavy ? 1.37 : 1;
  o.scale.setScalar(size);
  cyl(o, flareCore, 0, 0, 0, 0.038, 0.32, "z", 6);
  mesh(o, new T.ConeGeometry(0.059, 1.35, 7), hot, 0, 0, -0.72).rotation.x = -PI / 2;
  glow(o, 0xff3611, 0, 0, 0, 1.21, 1.21, 2.8);
  glow(o, 0xffad44, 0, 0, 0.16, 0.49, 0.5, 3.4);
}
