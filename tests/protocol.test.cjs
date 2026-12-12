const assert = require("node:assert/strict"),
  run = require("./runtime.cjs");
function check(src, label) {
  assert.ok(run(src), label);
  console.log("PASS", label);
}
run(`
${require("./navigation.cjs")}
function press(code){emit('keydown',{code});emit('keyup',{code})}
function tickMany(steps){
 for(let i=0;i<steps&&state==='playing';i++){
    update(STEP);_pressed.clear();_stepPressed.clear();_clicks.clear();_stepClicks.clear();
 }
}
function deployMap(id){
  returnToMenu();$("newChapter").click();selectMap(id);$("mapDeploy").click();draw(.016);
}
function oddWindow(){
 const wrong=tiles.findIndex((id,i)=>id!==i);
 return [wrong, tiles.indexOf(wrong)];
}
function solve(){
 for(let j=0;j<6&&computerOpen;j++){
    const [a,b]=oddWindow();
    if(j%2){$("app"+a).click();$("app"+b).click();}
    else{press("Digit"+(a+1));press("Digit"+(b+1));}
 }
}
`);
check(
  `press("KeyB");draw(.016);panel==="maps"&&selectedMap===PROTOCOL&&level===8&&targetCount()===26&&!world.visible&&!hero.visible&&mapButtons.length===5&&scoreKey()!=="best"`,
  "Chapter II has its own map browser, campaign and record",
);
check(
  `press("ArrowUp");draw(.016);selectedMap===11&&level===11&&mapButtons[4].mission===11&&$("wardenCount").textContent===1`,
  "chapter arrows wrap to the last world",
);
check(
  `press("KeyB");selectedMap===CAMPAIGN&&mapButtons.length===9&&scoreKey()==="best"`,
  "switch back to the city",
);
check(
  `deployMap(8);P.pos.z===roofZ(level)+15&&(!world.visible)&&!sky.visible&&agents[0].boss&&agents[0].o.crown&&agents[1].o.skin`,
  "frontier art and characters replace the city",
);
check(
  `frontier.every(d=>[...d.patrol,...d.nodes,...d.aid,...d.drops,...(d.laptop?[d.laptop]:[])].every(([x,z])=>!d.cover.some(([a,b,w,l])=>Math.abs(a-x)<w*.5+.48&&Math.abs(b-z)<l*.5+.48)))`,
  "all spawns, objectives and pickups clear cover",
);
check(
  `const boss=agents[0];impact(boss,boss.p,false,200);boss.hp===boss.max&&!opened&&shielded()`,
  "sun dials protect the Exile",
);
check(
  `press("KeyQ");tickMany(1);const dashZ=P.pos.z;press("KeyQ");tickMany(1);dashZ===P.pos.z&&dashCD>3&&dashZ<roofZ(level)+11`,
  "dash moves the player once per cooldown",
);
check(
  `P.pos.set(-7,0,roofZ(level)+12);press("KeyQ");dashCD=0;tickMany(1);P.pos.z>=roofZ(level)+10.84`,
  "dash stops at solid cover",
);
check(
  `P.pos.set(-4,0,roofZ(level)+8);press('KeyG');tickMany(80);field.visible&&stasisCD>8&&agents.some(a=>a.frozen>0)`,
  "stasis grenade temporarily interrupts enemies",
);
check(
  `const redGhost=agents.find(a=>a.siphon);impact(redGhost,redGhost.p,false,999);P.pos.copy(redGhost.p);tickMany(1);prismClock>11&&prismBuddy.visible`,
  "prism pickup binds an autonomous companion",
);
check(
  `deployMap(9);!prismBuddy.visible&&prismClock===0&&activeRealm().runes.every(r=>r.base.visible)&&!field.visible`,
  "new map resets companion and effects",
);
check(
  `for(const n of activeRealm().runes){P.pos.set(n.x,0,n.z);tickMany(1)}!shielded()`,
  "walking through the three spores breaks Mother Bloom's shield",
);
check(
  `deployMap(10);P.pos.set(0,0,roofZ(level)-7);press("KeyX");tickMany(1);!computerOpen&&!opened`,
  "laptop stays sealed until the arena is clear",
);
check(
  `for(const a of agents)impact(a,a.p,false,9999);press("KeyX");tickMany(1);computerOpen&&!opened&&tiles.length===4&&tiles.every((id,i)=>id!==i)&&bombTime===60`,
  "last kill arms the virtual logic bomb and X opens a shuffled desktop",
);
check(
  `const originalTiles=tiles.join();const beforeShots=shots;const beforeSlot=slot;
press("Digit1");press("Digit2");tickMany(120);
tiles.join()!==originalTiles&&shots===beforeShots&&slot===beforeSlot&&bombTime<60`,
  "swaps consume time without leaking game controls",
);
check(
  `const prev=tiles.join();press("Escape");tickMany(1);press("KeyX");tickMany(1);computerOpen&&tiles.join()===prev`,
  "closing the laptop keeps progress",
);
check(
  `emit("blur",{});const leftAtPause=bombTime;tickMany(10);leftAtPause===bombTime&&state==="paused"&&!computerOpen`,
  "focus loss pauses the countdown",
);
check(
  `$("resume").click();press("KeyX");tickMany(1);solve();opened&&!computerOpen&&!bombTime&&state==="playing"`,
  "both mouse and keyboard can solve the puzzle",
);
check(
  `P.pos.set(0,0,gateZ);tickMany(1);state==="won"&&$("nextChapter").hidden`,
  "individual map ends at its portal",
);
check(
  `deployMap(PROTOCOL);enter(11);for(const n of activeRealm().runes){P.pos.set(n.x,0,n.z);press("KeyX");tickMany(1)}
for(const a of agents)impact(a,a.p,false,9999);
P.pos.set(0,0,roofZ(level)-10);press("KeyX");tickMany(1);computerOpen&&tiles.length===6&&bombTime===48`,
  "final world uses a six-window puzzle",
);
check(
  `tickMany(49*120);state==="over"&&logicExpired&&!computerOpen&&!opened`,
  "timeout loses the mission",
);
check(
  `retryRoof();tickMany(1);state==="playing"&&level===11&&!logicExpired&&!computerOpen&&tiles.length===0&&shielded()&&P.hp===100`,
  "checkpoint retry restores a playable world",
);
check(
  `returnToMenu();$("deploy").click();draw(.016);targetCount()===56&&level===0&&world.visible&&sky.visible&&realms.every(r=>!r.root.visible)&&!chapter()`,
  "main Play button remains isolated after a frontier run",
);
check(
  `enter(lastRoof);finish(true);$("nextChapter").click();draw(.016);state==="playing"&&selectedMap===PROTOCOL&&level===8&&targetCount()===26&&score===0`,
  "city victory offers a clean chapter transition",
);
check(
  `startHazard(agents[0]);const solar=hazard;
stepHazards(solar.delay+(rangeFrom(solar.root.position,P.pos)-1)/10);
solar.hit&&P.hp===100`,
  "a dash or spawn grace can absorb a solar wave",
);
check(
  `deployMap(9);startHazard(agents[0]);const spore=hazard;P.safe=0;
stepHazards(spore.delay+.01);stepHazards(.16);
spore.hit&&P.hp===100-difficulty().wardenDamage`,
  "spore surge only damages once",
);
check(
  `deployMap(10);startHazard(agents[0]);const tide=hazard;
P.safe=0;P.pos.x+=4;stepHazards(tide.delay+.01);!tide.hit&&P.hp===100`,
  "safe space between tidal lanes",
);
check(
  `deployMap(11);const rotation=[];for(let j=0;j<4;j++){startHazard(agents[0]);rotation.push(hazard.type);disposeHazard()}
rotation.join()==="0,1,2,0"&&!hazard`,
  "Sovereign cycles all three attack patterns",
);
run('returnToMenu();$("newChapter").click();$("mapDeploy").click()');
// Complete a real run by following objectives and shooting visible enemies.
// Only player inputs are supplied during the run. The last two puzzles use
// the normal key and click handlers. No health, positions or gates are edited.
run(`
function playFrontier(){
 let path=[],goalID='',last=level;
 for(let i=0;i<120*220&&state==="playing";i++){
   _held.clear();trigger=false;
   if(computerOpen){solve();continue;}
   if(last!==level){path=[];last=level;}
   if(slot!==0)queuedSlot=0;
   const active=agents.filter(a=>a.hp>0&&(!a.boss||!shielded())).sort((a,b)=>a.p.distanceTo(P.pos)-b.p.distanceTo(P.pos));
   const target=active.find(a=>a.seen);
   if(target){
     const dir=target.p.clone().add(V(0,(1.77+target.spine.position.y)*target.o.scale.y,0)).sub(eyes()).normalize();
     P.yaw=Math.atan2(-dir.x,-dir.z);P.pitch=Math.asin(dir.y)-kick*.018;
     trigger=true;path=[];
     if(stasisCD<=0)press("KeyG");
   }else{
     const waypoint=realmGoal();
     const dest=opened?V(0,0,gateZ-.3):waypoint?V(waypoint.x,0,waypoint.z):active[0]?.p;
     if(!dest)throw Error("missing objective");
     const id=Math.round(dest.x)+"/"+Math.round(dest.z);
     if(waypoint&&rangeFrom(dest,P.pos)<2.45)press("KeyX");
     if(!path.length||id!==goalID||i%240===0){path=route(dest);goalID=id;}
     if(path.length){
        const v=path[0].clone().sub(P.pos);P.yaw=Math.atan2(-v.x,-v.z);P.pitch=0;
        if(v.length()<.47)path.shift();else {_held.add("KeyW");_held.add("ShiftLeft");}
     }
   }
   tickMany(1);
   if(!(i%60))draw(.016);
 }
 _held.clear();trigger=false;console.log({level,state,elapsed,down,hp:P.hp,pos:P.pos,opened,bombTime});
}
`);
check(
  `playFrontier();state==="won"&&level===11&&down===26&&best===score`,
  "campaign completion through both desktops and four portals on Normal",
);
for (let d = 0; d < 4; d++) {
  for (let i = 8; i < 12; i++) {
    check(
      `returnToMenu();selectDifficulty(${d});deployMap(${i});playFrontier();difficultyIndex===${d}&&state==="won"&&level===${i}&&down===spawns[level].length&&best===score`,
      "standalone extraction on " +
        run("sectors[" + i + "]") +
        " / " +
        run("difficulties[" + d + "].name"),
    );
  }
}
