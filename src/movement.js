// Gait planning runs in world space. The hips can advance and turn while
// a supporting boot remains at the position and heading of its last landing.
const legDown = V(0, -1, 0),
  legLength = 0.425;
const angleDelta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function restPoint(a, side, out) {
  const yaw = a.o.rotation.y,
    offset = side * 0.186 * a.o.scale.x;
  return out.set(a.p.x + Math.cos(yaw) * offset, 0, a.p.z - Math.sin(yaw) * offset);
}
function prepareGait(a) {
  const yaw = Math.atan2(P.pos.x - a.p.x, P.pos.z - a.p.z);
  a.o.rotation.y = yaw;
  a.destination = a.p.clone();
  a.moveTime = 0;
  a.spine.rotation.order = "YXZ";
  a.gait = {
    velocity: V(),
    swing: null,
    previous: 0,
    weight: 0,
    armSwing: 0,
    lean: 0,
    look: 0,
    legs: [-1, 1].map((side) => ({
      side,
      thigh: a.o.getObjectByName("thigh" + side),
      shin: a.o.getObjectByName("shin" + side),
      boot: a.o.getObjectByName("boot" + side),
      ground: restPoint(a, side, V()),
      rest: V(),
      start: V(),
      landing: V(),
      yaw: yaw + side * 0.092,
      lift: 0,
      roll: 0,
      progress: 1,
    })),
  };
  animateGait(a, 0, yaw);
}
function planStep(a, dt, speed) {
  const g = a.gait,
    yaw = a.o.rotation.y,
    scale = a.o.scale.x;
  for (const foot of g.legs) restPoint(a, foot.side, foot.rest);
  if (!g.swing) {
    let best = 0,
      choice = null;
    for (const foot of g.legs) {
      const error = foot.ground.distanceTo(foot.rest) / scale;
      const twist = Math.abs(angleDelta(foot.yaw, yaw + foot.side * 0.092));
      if (error < (speed > 0.33 ? 0.054 : 0.092) && twist < 0.36) continue;
      // Prefer the outward foot for the first step of a sidestep.
      const lateral = (g.velocity.x * Math.cos(yaw) - g.velocity.z * Math.sin(yaw)) * foot.side;
      const merit =
        error +
        0.14 * twist +
        (speed < 0.12 ? 0.1 : g.previous === foot.side ? -0.25 : 0.27) +
        lateral * 0.04;
      if (merit > best) {
        choice = foot;
        best = merit;
      }
    }
    if (choice) {
      g.swing = choice;
      choice.progress = 0;
      const lateral = Math.abs(g.velocity.x * Math.cos(yaw) - g.velocity.z * Math.sin(yaw));
      choice.duration = clamp(
        0.29 - speed * 0.04 - 0.055 * lateral + (a.heavy ? 0.018 : 0),
        0.152,
        0.29,
      );
      choice.start.copy(choice.ground);
      choice.startYaw = choice.yaw;
      choice.landing.copy(choice.rest).addScaledVector(g.velocity, choice.duration * 1.43);
      choice.landingYaw = yaw + choice.side * 0.092;
      choice.height = clamp(choice.start.distanceTo(choice.landing) * 0.23, 0.054, 0.174);
    }
  }
  const foot = g.swing;
  if (!foot) return;
  const u = (foot.progress = clamp(foot.progress + dt / foot.duration));
  // Correct a swing early if a turn, a wall or a sudden stop changed the stride.
  if (u < 0.91) {
    const predicted = foot.rest.clone().addScaledVector(g.velocity, foot.duration * (1.43 - u));
    foot.landing.lerp(predicted, 1 - Math.exp(-dt * 33));
    foot.landingYaw += angleDelta(foot.landingYaw, yaw + foot.side * 0.092) * (1 - Math.exp(-dt * 12));
  }
  const curve = u * u * (3 - 2 * u);
  foot.ground.lerpVectors(foot.start, foot.landing, curve);
  // On a side step the trailing boot closes the gap but never passes
  // through the planted one. Only the airborne foot may be corrected.
  const support = g.legs[foot.side === 1 ? 0 : 1];
  const side = V(Math.cos(yaw) * foot.side, 0, -Math.sin(yaw) * foot.side);
  const sep = foot.ground.clone().sub(support.ground).dot(side);
  if (sep < 0.235 * scale) foot.ground.addScaledVector(side, 0.235 * scale - sep);
  foot.yaw = foot.startYaw + angleDelta(foot.startYaw, foot.landingYaw) * curve;
  foot.lift = foot.height * Math.sin(PI * u) ** 1.4;
  foot.roll = Math.sin(TAU * u) * foot.height * 1.19;
  if (u >= 1) {
    foot.lift = foot.roll = 0;
    g.previous = foot.side;
    g.swing = null;
  }
}
// Two equal links put the knee on the perpendicular bisector of hip-to-ankle.
// Bend it toward the toes, with slight turnout to keep the leg clear of armor.
function solveLeg(a, f, pelvisY) {
  const yaw = a.o.rotation.y,
    c = Math.cos(yaw),
    s = Math.sin(yaw),
    scale = a.o.scale.x;
  const dx = (f.ground.x - a.p.x) / scale,
    dz = (f.ground.z - a.p.z) / scale;
  const hip = f.thigh.position.set(f.side * 0.155 + a.spine.position.x, pelvisY, 0);
  const ankle = f.boot.position.set(c * dx - s * dz, 0.091 + f.lift, s * dx + c * dz);
  const facing = angleDelta(yaw, f.yaw);
  f.boot.rotation.set(f.roll, facing, 0, "YXZ");
  const axis = ankle.clone().sub(hip),
    length = axis.length();
  axis.normalize();
  const bend = V(f.side * 0.17 + Math.sin(facing) * 0.36, 0, 1);
  bend.addScaledVector(axis, -bend.dot(axis)).normalize();
  const reach = Math.max(legLength, length * 0.501);
  const knee = f.shin.position
    .lerpVectors(hip, ankle, 0.5)
    .addScaledVector(bend, Math.sqrt(reach * reach - length * length * 0.25));
  f.thigh.quaternion.setFromUnitVectors(legDown, knee.clone().sub(hip).normalize());
  f.shin.quaternion.setFromUnitVectors(legDown, ankle.clone().sub(knee).normalize());
  f.thigh.scale.y = f.shin.scale.y = reach / legLength;
}
function animateGait(a, dt, targetYaw) {
  const g = a.gait,
    velocity = g.velocity,
    speed = velocity.length(),
    engaged = a.wake && a.seen;
  const motion = clamp(speed / 1.94),
    t = elapsed + a.phase;
  const moving = speed > 0.15,
    travelYaw = moving ? Math.atan2(velocity.x, velocity.z) : a.o.rotation.y;
  // The hips turn into the step. When retreating the feet step backwards
  // while the upper body can continue to track the player.
  const relative = angleDelta(targetYaw, travelYaw);
  let wanted = travelYaw;
  if (engaged) {
    const retreat = Math.abs(relative) > PI * 0.66;
    wanted =
      targetYaw +
      (moving
        ? clamp(retreat ? angleDelta(targetYaw + PI, travelYaw) : relative, -1.25, 1.25) *
          clamp(speed / 0.93)
        : 0);
  }
  a.o.rotation.y += clamp(angleDelta(a.o.rotation.y, wanted), -dt * 3.8, dt * 3.8);
  const yaw = a.o.rotation.y;
  planStep(a, dt, speed);
  const foot = g.swing;
  const airborne = foot ? Math.sin(PI * foot.progress) : 0;
  const weight = foot ? -foot.side * airborne : 0;
  g.weight = damp(g.weight, weight, 18, dt);
  const forwardSpeed = velocity.x * Math.sin(yaw) + velocity.z * Math.cos(yaw);
  g.lean = damp(g.lean, clamp(forwardSpeed * 0.055, -0.07, 0.115), 9, dt);
  g.look = damp(g.look, engaged ? clamp(angleDelta(yaw, targetYaw), -1.18, 1.18) : 0, 13, dt);
  const rock = foot ? foot.side * Math.cos(PI * foot.progress) : g.previous ? -g.previous : 0;
  g.armSwing = damp(g.armSwing, rock * motion * (forwardSpeed < -0.1 ? -1 : 1), 15, dt);
  let pelvisY =
    0.897 - 0.051 * motion + 0.031 * airborne * motion - 0.014 * a.flinch + 0.004 * Math.sin(t * 2.9);
  // Drop the hips at full extension instead of stretching the rigid shin.
  for (const f of g.legs) {
    const x = 0.155 * f.side + 0.036 * g.weight;
    const dx = (f.ground.x - a.p.x) / a.o.scale.x - Math.cos(yaw) * x;
    const dz = (f.ground.z - a.p.z) / a.o.scale.x + Math.sin(yaw) * x;
    const limit =
      0.091 + f.lift + Math.sqrt(Math.max(0, (2 * legLength - 0.002) ** 2 - dx * dx - dz * dz));
    pelvisY = Math.min(pelvisY, Math.max(0.71, limit));
  }
  a.spine.position.set(0.036 * g.weight, pelvisY - 0.919, -g.lean * 0.97);
  a.spine.rotation.set(
    g.lean - a.flinch * 0.115,
    g.look * 0.79 + 0.075 * g.armSwing,
    -0.037 * g.weight,
    "YXZ",
  );
  for (const f of g.legs) solveLeg(a, f, pelvisY);
  a.arm.rotation.x = engaged ? -0.29 + 0.049 * g.armSwing : 0.36 * g.armSwing;
  a.off.rotation.x = 0.215 - 0.46 * g.armSwing;
  a.off.rotation.z = 0.104 + 0.072 * motion;
  a.head.rotation.y = engaged ? g.look * 0.21 : Math.sin(t * 1.37) * 0.21;
  a.head.rotation.x = -g.lean * 0.82 + 0.018 * Math.sin(t * 3);
}
