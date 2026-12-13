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
  `deployMap(8);P.pos.z===realmSpawnZ(level)&&(!world.visible)&&!sky.visible&&agents[0].boss&&agents[0].o.crown&&agents[1].o.skin`,
  "frontier art and characters replace the city",
);
check(
  `frontier.every(d=>d.cover.length>=16&&d.cores.length>=3&&d.vents.length>=2&&[...d.patrol,...d.nodes,...d.cores,...d.vents,...d.aid,...d.drops,...(d.laptop?[d.laptop]:[])].every(([x,z])=>!d.cover.some(([a,b,w,l])=>Math.abs(a-x)<w*.5+.48&&Math.abs(b-z)<l*.5+.48)))`,
  "all spawns, objectives, EMP cores, vents and pickups clear cover",
);
check(
  `frontier.every(d=>d.patrol.every((p,i)=>d.patrol.every((q,j)=>i===j||Math.hypot(p[0]-q[0],p[1]-q[1])>=9)))`,
  "robots spawn well separated across pockets",
);
check(
  `const boss=agents[0];impact(boss,boss.p,false,200);boss.hp===boss.max&&!opened&&shielded()`,
  "relay pylons protect the Exile",
);
check(
  `const rune=activeRealm().runes[0];const from=V(rune.x,1.65,rune.z+4);hitRealmProp(from,V(0,0,-1),10,95);!rune.base.visible`,
  "shield pylons can be destroyed by shooting from range",
);
check(
  `const core=activeRealm().cores[0];const bot=agents[1];bot.p.set(core.x+3,0,core.z);const prevHp=bot.hp;hitRealmProp(V(core.x,1,core.z+3),V(0,0,-1),10,60);!core.active&&bot.hp<prevHp&&bot.frozen>2`,
  "shooting an EMP core blasts and stuns nearby bots",
);
check(
  `deployMap(8);const vent=activeRealm().vents[0];P.pos.set(vent.x,0,vent.z);tickMany(1);P.vy>8`,
  "boost vents launch the player vertically",
);
check(
  `deployMap(8);press("KeyQ");tickMany(18);const dashZ=P.pos.z;P.vel.set(0,0,0);press("KeyQ");tickMany(1);dashZ===P.pos.z&&dashCD>2.8&&dashZ<realmSpawnZ(level)-4`,
  "smooth phase dash moves the player once per cooldown",
);
check(
  `P.pos.set(0,0,roofZ(level)+19.5);press("KeyQ");dashCD=0;tickMany(18);P.pos.z>=roofZ(level)+17.84`,
  "dash stops cleanly at solid cover",
);
check(
  `deployMap(8);P.pos.set(-17,0,roofZ(level)+12);press('KeyG');tickMany(80);field.visible&&stasisCD>8&&agents.some(a=>a.frozen>0)`,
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
  "walking through the three spore cores breaks Mother Bloom's shield",
);
check(
  `deployMap(10);P.pos.set(0,0,roofZ(level)-15);press("KeyX");tickMany(1);!computerOpen&&!opened`,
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
P.pos.set(0,0,roofZ(level)-19);press("KeyX");tickMany(1);computerOpen&&tiles.length===6&&bombTime===48`,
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
stepHazards(solar.delay+(rangeFrom(solar.root.position,P.pos)-1)/11);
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
 for(let i=0;i<120*340&&state==="playing";i++){
   _held.clear();trigger=false;
   if(computerOpen){solve();continue;}
   if(last!==level){path=[];last=level;}
   if(slot!==0)queuedSlot=0;
   const active=agents.filter(a=>a.hp>0&&(!a.boss||!shielded())).sort((a,b)=>a.p.distanceTo(P.pos)-b.p.distanceTo(P.pos));
   const target=active.find(a=>a.seen);
   if(target){
     const aimH=target.archetype==="humanoid"||target.archetype==="monolith"?1.77:1.34;
     const dir=target.p.clone().add(V(0,(aimH+target.spine.position.y)*target.o.scale.y,0)).sub(eyes()).normalize();
     P.yaw=Math.atan2(-dir.x,-dir.z);P.pitch=Math.asin(dir.y)-kick*.018;
     trigger=true;path=[];
     if(stasisCD<=0)press("KeyG");
   }else{
     const waypoint=realmGoal();
     const dest=opened?V(0,0,gateZ-.3):waypoint?V(waypoint.x,waypoint.y||0,waypoint.z):active[0]?.p;
     if(!dest)throw Error("missing objective");
     const id=Math.round(dest.x)+"/"+Math.round(dest.y)+"/"+Math.round(dest.z);
     if(waypoint&&rangeFrom(dest,P.pos)<2.6&&Math.abs(P.pos.y-dest.y)<2.1)press("KeyX");
     if(!path.length||id!==goalID||i%240===0){path=route(dest);goalID=id;}
     if(path.length){
        const v=path[0].clone().sub(P.pos);P.yaw=Math.atan2(-v.x,-v.z);P.pitch=0;
        if(Math.hypot(v.x,v.z)<.48&&Math.abs(v.y)<.58)path.shift();else {_held.add("KeyW");_held.add("ShiftLeft");}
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
check(
  `returnToMenu();press("KeyC");draw(.016);panel==="maps"&&selectedMap===COMMUNITY&&level===12&&targetCount()===communityCount&&mapButtons.length===10&&communityPrints.length===24&&["NIXFRED","SMFWORKS.COM","MYOWNDATACENTER","OMA LAUNCHER","CHRONARA.IO","SUNDAY BUILDERS CLUB","WIREDDIFFERENTLY.DEV","LEE SHAND","@DHH","@APIRATEMOO","@TIMSONNER","@SIMONSCHUBERT","@NCFRONTIERSMAN","@SUBLIMECODER","@CALLEDTOCNSTRCT","@MICHAELGANNOTTI","@JASONA","@DUGS","@JAMESTERVIT","@DEVSEC_AI","@COMPILETHINGS","AGENTIC RABBIT","@MARK_K","MARK KRETSCHMANN","AI BREAKING NEWS","JOIN OMARCHY X CHAT"].every(k=>communityPrints.some(p=>(p.tag+" "+p.line1+" "+p.line2+" "+p.sub).includes(k)))`,
  "Chapter III Community Frontier exposes all 9 worlds and every community/builder poster",
);
check(
  `zones[14].name === "My Own Datacenter" &&
    communityPrints.some(p => p.line1 + " " + p.line2 === zones[14].name.toUpperCase() &&
      p.sub === "MYOWNDATACENTER.COM") &&
    worldDesktops.cryo.apps.some(app => app[4].startsWith("myowndatacenter.com\\n"))`,
  "My Own Datacenter has the correct map name, billboard and laptop credit",
);
check(
  `returnToMenu();$("chapterThree").click();selectMap(12);$("mapDeploy").click();draw(.016);
const mine=activeRealm().mines[0];const mineBot=agents[1];mineBot.p.set(mine.x+2,0,mine.z);const prevMineHp=mineBot.hp;
hitRealmProp(V(mine.x,0.35,mine.z+3),V(0,0,-1),10,40);!mine.active&&mineBot.hp<prevMineHp`,
  "shooting a proximity blast mine damages nearby enemies",
);
check(
  `returnToMenu();$("chapterThree").click();selectMap(12);$("mapDeploy").click();draw(.016);
const bombVictim=agents[1];bombVictim.p.set(P.pos.x,0,P.pos.z-6);P.yaw=0;P.pitch=0;const bombHp0=bombVictim.hp;
press("KeyV");tickMany(80);bombCD>5&&bombVictim.hp<bombHp0`,
  "frag bomb (V) blasts enemies in range",
);
check(
  `returnToMenu();$("chapterThree").click();selectMap(15);$("mapDeploy").click();draw(.016);
const ring=activeRealm().rings[0];P.pos.set(ring.x,2.2,ring.z);tickMany(2);worldGrav<10&&worldBoost>5&&worldSpeedMul>1.4`,
  "Oma Sky-Deck has low gravity and aerial Hyperlaunch speed rings",
);
check(
  `returnToMenu();$("chapterThree").click();selectMap(16);$("mapDeploy").click();draw(.016);
const w0=activeRealm().warps[0],w1=activeRealm().warps[1];P.pos.set(w0.x,0,w0.z);tickMany(1);Math.hypot(P.pos.x-w1.x,P.pos.z-w1.z)<1&&worldSlowMo>2`,
  "Chronara Quantum Vault teleports across Q-Gates and triggers slow-mo arbitrage",
);
check(
  `returnToMenu();$("chapterThree").click();selectMap(17);$("mapDeploy").click();draw(.016);
const n0=activeRealm().runes[0];P.pos.set(n0.x,n0.y||0,n0.z);tickMany(1);
const c0=activeRealm().cafes[0];P.pos.set(c0.x,0,c0.z);tickMany(1);activeRealm().turrets.some(t=>t.active)&&worldBoost>8`,
  "Sunday Builders Club compiles friendly CRT turrets and brews Espresso flow boosts",
);
check(
  `returnToMenu();$("chapterThree").click();selectMap(18);$("mapDeploy").click();draw(.016);
const l0=activeRealm().lasers[0];hitRealmProp(V(l0.ex,1.55,l0.ez+3),V(0,0,-1),10,50);!l0.active`,
  "Red Team Fortress laser tripwire emitters can be short-circuited by shooting",
);
check(
  `returnToMenu();$("chapterThree").click();selectMap(19);$("mapDeploy").click();draw(.016);
P.pos.set(0,0,roofZ(level));tickMany(1);const slip=worldSpeedMul;
dashCD=3;P.hp=70;const bay=activeRealm().pitBay;P.pos.set(bay.x,0,bay.z);tickMany(1);slip>1.4&&dashCD===0&&P.hp===95`,
  "DHH Omarchy Circuit provides Le Mans slipstream turbo and an instant Pit-Stop bay",
);
check(
  `const bosses=[];for(let id=12;id<=20;id++){returnToMenu();$("chapterThree").click();selectMap(id);$("mapDeploy").click();draw(.016);bosses.push(agents[0].archetype);}
new Set(bosses).size===9&&bosses.every(a=>a.startsWith("boss_"))&&activeRealm().movers.length>=2&&activeRealm().targets.length>=2`,
  "all 9 Chapter III worlds have distinct non-humanoid 3D bosses, moving obstacles and interactive targets",
);
check(
  `returnToMenu();$("chapterThree").click();selectMap(12);$("mapDeploy").click();draw(.016);
const jm=activeRealm().targets[0];hitRealmProp(V(jm.x,jm.y+1.65,jm.z+3),V(0,0,-1),10,50);!jm.active&&worldBoost>7`,
  "interactive world targets (NIX FM Jammer) trigger global EMP and overclock when shot",
);
check(
  `returnToMenu();$("chapterThree").click();selectMap(16);$("mapDeploy").click();draw(.016);
startHazard(agents[0]);const sweep=hazard.type;disposeHazard();
returnToMenu();$("chapterThree").click();selectMap(19);$("mapDeploy").click();draw(.016);
startHazard(agents[0]);const blitz=hazard.type;disposeHazard();
sweep===4&&blitz===5`,
  "Chapter III bosses execute bespoke special attacks (sweeping beam & turbo blitz charge)",
);
check(
  `returnToMenu();$("chapterThree").click();$("mapDeploy").click();playFrontier();state==="won"&&level===20&&down===communityCount&&best===score`,
  "Chapter III full campaign clears all nine community worlds and Omarchy Hyprland laptops",
);
for (let d = 0; d < 4; d++) {
  for (let i = 8; i < 21; i++) {
    check(
      `returnToMenu();selectDifficulty(${d});$(${i >= 12 ? '"chapterThree"' : '"newChapter"'}).click();selectMap(${i});$("mapDeploy").click();draw(.016);playFrontier();difficultyIndex===${d}&&state==="won"&&level===${i}&&down===spawns[level].length&&best===score`,
      "standalone extraction on " +
        run("sectors[" + i + "]") +
        " / " +
        run("difficulties[" + d + "].name"),
    );
  }
}
