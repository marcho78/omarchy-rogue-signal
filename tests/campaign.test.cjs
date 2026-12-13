const run = require("./runtime.cjs"),
  assert = require("node:assert/strict");
function check(src, label) {
  assert.ok(run(src), label);
  console.log("PASS", label);
}
run(`
startRound();
function nearObstacle(p,r){
 return walls.some(a=> (a.y0||0)<p.y+1.6&&a.h>p.y&&Math.abs(p.x-a.x)<a.w*.5+r&&Math.abs(p.z-a.z)<a.d*.5+r)
}
function reach(id){
 const entry=weaponCaches.find(c=>c.id===id&&c.roof===level);
 P.pos.copy(entry.pad.position);updateGear(STEP)
}
`);
check(
  "districts.length===8&&mapLength===320&&total===56&&maxAgents===10",
  "campaign size and agent pool",
);
check(
  "medkits.every(m=>!nearObstacle(m.position,.42))&&weaponCaches.every(c=>!nearObstacle(c.pad.position,.81))",
  "all armor and gear are clear of cover",
);
check(
  "districts.every((d,i)=>d.patrol.every(([x,z])=>!nearObstacle(V(x,0,roofZ(i)+z),.48)))",
  "all spawn points clear",
);
check("queuedSlot=3;updateGear(STEP);slot===0&&inventory[3]===null", "uncollected gear stays locked");
check(
  "reach(1);slot===1&&heldModels[1].visible&&P.ammo===8&&capacity===8&&weaponCaches[0].taken",
  "walk over cache to collect RIFT",
);
check(
  'P.ammo=3;emit("keydown",{code:"Digit1"});updateGear(STEP);_pressed.clear();emit("keyup",{code:"Digit1"});slot===0 && P.ammo===24',
  "number key selects VOLT",
);
check(
  'renderer.domElement.dispatchEvent({type:"wheel",deltaY:1,preventDefault(){}});updateGear(STEP);slot===1&&P.ammo===3',
  "wheel restores each charge count",
);
check(
  "enter(1);reach(2);slot===2&&capacity===16&&inventory[1]===3",
  "pickups carry into subsequent roofs",
);
check(
  "enter(2);reach(3);slot===3&&capacity===6&&inventory.every(n=>n!==null)",
  "all four weapons available",
);
check(
  'finish(false);retryRoof();state==="playing"&&level===2&&P.hp===100&&inventory[3]===null&&slot===2&&inventory[2]===16&&gates.slice(0,2).every(d=>!d.visible)',
  "retry restores roof, cleared gates and entry gear",
);
check(
  "startRound();slot===0&&weaponCaches.every(c=>!c.taken)&&inventory[1]===null",
  "restart resets gear and pickups",
);
// Isolated arrangements on the open starting lane exercise each fictional attack.
run(`
function stage(id){
  startRound();inventory[id]=arsenal[id].cap;equip(id,true);
  P.pitch=0;P.yaw=0;P.pos.set(0,0,11);
  agents.forEach((a,i)=>a.p.set(0,0,7-3*i));
  fire()
}
`);
check(
  "stage(1);shots===1&&hits===1&&P.ammo===7&&agents[0].hp<=0",
  "scatter rays count as one trigger pull",
);
check(
  "stage(2);hits===1&&agents.slice(0,3).every(a=>a.hp<a.max)&&agents[3].hp===100",
  "arc links to two neighbours",
);
check("stage(3);hits===1&&agents.every(a=>a.hp<=0)&&opened", "piercing pulse crosses multiple agents");
check(
  `
startRound();P.pos.set(-.46,0,3.5);
const robot=agents[0];robot.cool=.1;
for(let i=0;i<69;i++)update(STEP);
draw(.016);robot.charging.visible&&!robot.burst.visible
`,
  "agent charge effect precedes release",
);
check(
  `
for(let i=0;i<22&&!rounds.length;i++)update(STEP);
draw(.016);
robot.burst.visible&&threatLight.intensity>0&&rounds[0].from.distanceTo(robot.mount.getWorldPosition(V()))<.001
`,
  "bolt and light start at the animated emitter",
);
check(
  "for(let i=0;i<58;i++)update(STEP);draw(.016);!robot.burst.visible&&!robot.shock.visible&&!robot.vapor.visible",
  "discharge effects finish without lingering",
);
