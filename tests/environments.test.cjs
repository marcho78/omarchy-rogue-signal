const assert = require("node:assert/strict");
const test = require("node:test");
const run = require("./runtime.cjs");

test("each map configures its own light, weather and reflections across quality presets", () => {
  const styles = new Set();
  const art = new Set();
  for (let id = 0; id < 21; id++) {
    const view = run(`(() => {
      loadMission(${id});
      startRound();
      const floor = chapter() ? activeRealm().ground : deck;
      const simple = [];
      for (const mode of ["Fast", "High", "Ultra"]) {
        setQuality(mode);
        draw(.016);
        renderGame();
        simple.push(floor.material.uniforms.simple.value);
      }
      return {
        name: sectors[level], rain: rain.visible, simple, gloss: lightRig.gloss,
        skyColor: hemisphere.color.getHex(),
        fog: scene.fog.color.getHex(),
        sun: sun.color.getHex(),
        image: thumbnails[level],
        realms: realms.filter(r => r.root.visible).length,
        active: !chapter() || activeRealm().ready
      };
    })()`);
    const key = [view.skyColor, view.fog, view.sun].join("/");
    assert.ok(!styles.has(key), view.name);
    styles.add(key);
    assert.ok(view.image.startsWith("data:image/jpeg;base64,") && !art.has(view.image), view.name);
    art.add(view.image);
    assert.deepEqual(Array.from(view.simple), [true, !view.gloss, !view.gloss], view.name);
    assert.equal(view.rain, [0, 7, 8].includes(id), view.name);
    assert.equal(view.realms, id >= 8 ? 1 : 0);
    assert.ok(view.active);
  }
  assert.ok(
    run(
      "loadMission(0);startRound();draw(.016);lightRig===streetLights&&sky.visible&&rain.visible&&roofUniforms.roofId.value===0",
    ),
  );
});

test("community patrols keep their bosses, machines and walking androids on repeat visits", () => {
  const totals = {};
  for (let id = 12; id <= 20; id++) {
    const result = run(`(() => {
      loadMission(${id});startRound();draw(.016);
      const expected = worldEnemyTypes[region().kind];
      const models = agents.slice(1).map(a => a.o);
      const roster = agents.slice(1).map(a => a.archetype);
      for (let i = 0; i < 36; i++) update(STEP);
      const walking = agents.slice(1).filter(a => a.archetype === "humanoid");
      const nearby = walking.some(a => a.seen && a.p.distanceTo(P.pos) < 20);
      const rigged = walking.every(a => a.gait.legs.length === 2);
      const count = region().patrol.length;
      const boss = agents[0].archetype;
      loadMission(8);loadMission(${id});startRound();draw(.016);
      return {
        roster, expected, count, boss, rigged, nearby,
        reused: models.every((model,i) => agents[i+1].o === model)
      };
    })()`);
    assert.equal(result.roster.length + 1, result.count);
    assert.deepEqual(Array.from(result.roster), Array.from(result.expected));
    assert.match(result.boss, /^boss_/);
    assert.ok(result.rigged && result.nearby && result.reused, "Map " + id);
    for (const type of result.roster) totals[type] = (totals[type] || 0) + 1;
  }
  assert.deepEqual(totals, {
    humanoid: 30,
    drone: 5,
    spider: 4,
    turretpod: 2,
    skiff: 4,
    swarmer: 2,
    monolith: 3,
  });
});
