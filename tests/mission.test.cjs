const assert = require("node:assert/strict");
const run = require("./runtime.cjs");
function check(script, label) {
  assert.ok(run(script), label);
  console.log("PASS", label);
}
run(`
  const hold=(code)=>emit('keydown',{code}),release=code=>emit('keyup',{code});
  const tap=code=>{hold(code);release(code);frame()};
  function step(count){for(let i=0;i<count&&state==='playing';i++){update(STEP);_pressed.clear();_stepPressed.clear();_clicks.clear();_stepClicks.clear()}}
  draw(.016);renderGame()
`);
check('state==="title"&&hero.visible', "title loads");
check('tap("Slash");state==="help"', "help");
check('tap("Enter");state==="title"', "back");
check('tap("Space");state==="playing"&&level===0&&agents.length===4', "deploy");
check('tap("KeyP");state==="paused"', "pause");
check('tap("KeyP");state==="playing"', "resume");
check('tap("KeyM");_muted', "mute");
check('hold("KeyW");step(55);release("KeyW");P.pos.z<11', "forward");
check('hold("Space");step(18);release("Space");P.pos.y>0', "jump");
check("step(100);P.pos.y===0", "land");
check('hold("KeyC");step(44);release("KeyC");P.ads>.95', "aim");
check('hold("KeyE");step(1);release("KeyE");scanCD>9&&scanTime>4', "scan");
check('hold("KeyF");step(44);release("KeyF");P.ammo===20', "fire");
check('hold("KeyR");step(185);release("KeyR");P.ammo===24', "recharge");
check(
  "startRound();const testPos=V(-5,0,10);for(let i=0;i<120;i++)move(testPos,0,-.1,.35);testPos.z>=8.34",
  "cargo collision",
);
check(
  "const gatePos=V(0,0,12);for(let i=0;i<500;i++)move(gatePos,0,-.1,.35);gatePos.z>=gateAt(0)+1",
  "gate collision",
);
check('step(120*60);state==="over"&&P.hp===0', "idle player defeated");
check('tap("Enter");state==="playing"&&P.hp===100&&P.ammo===24&&down===0', "restart");
// A test player chooses a route on a one-metre grid and sends movement,
// aim and fire inputs. World positions, damage, gates and scoring are untouched.
run(`
  function route(goal){
    const z0=roofZ(level),first=[Math.round(P.pos.x),Math.round(P.pos.z-z0),null];
    const queue=[first],seen=new Set(),nearby=walls.filter(w=>Math.abs(w.z-z0)<24);
    let best=first,dist=Infinity;
    for(let i=0;i<queue.length;i++){
      const node=queue[i],[x,z]=node;
      const d=Math.hypot(x-goal.x,z+z0-goal.z);
      if(d<dist){dist=d;best=node}
      if(d<.78)break;
      for(const [dx,dz] of [[0,-1],[1,0],[-1,0],[0,1]]){
        const a=x+dx,b=z+dz,id=a+b*64;
        if(Math.abs(a)>21||b>22||b< -20||seen.has(id))continue;
        seen.add(id);
        if(!nearby.some(w=>Math.abs(a-w.x)<w.w/2+.45&&Math.abs(b+z0-w.z)<w.d/2+.45))
          queue.push([a,b,node]);
      }
    }
    const path=[];while(best[2]){path.push(V(best[0],0,best[1]+z0));best=best[2]}
    return path.reverse();
  }
  function play(){
    let path=[],wasOpen=false;
    for(let i=0;i<120*240&&state==='playing';i++){
      _held.clear();trigger=false;
      if(slot!==0)queuedSlot=0;
      const active=agents.filter(a=>a.hp>0).sort((a,b)=>a.p.distanceTo(P.pos)-b.p.distanceTo(P.pos));
      const target=active.find(a=>a.seen);
      if(target){
        const dir=target.p.clone().add(V(0,(1.77+target.spine.position.y)*target.o.scale.y,0)).sub(eyes()).normalize();
        P.yaw=Math.atan2(-dir.x,-dir.z);P.pitch=Math.asin(dir.y)-kick*.018;
        trigger=true;path=[];
      }else{
        if(!path.length||wasOpen!==opened||i%240===0)path=route(opened?V(0,0,gateZ-1):active[0].p);
        if(path.length){
          let v=path[0].clone().sub(P.pos);
          P.yaw=Math.atan2(-v.x,-v.z);P.pitch=0;
          if(v.length()<.47)path.shift();
          else _held.add('KeyW');
        }
      }
      wasOpen=opened;update(STEP);
      if(!(i%60))draw(1/60);
    }
    console.log({state,level,down,score,hits,shots,elapsed,pos:P.pos});
    _held.clear();trigger=false;
  }
  play()
`);
check(
  'state==="won"&&down===56&&level===lastRoof&&best>0&&saved.get("best",null)===best',
  "full route, extraction and high score",
);
check(
  'tap("Space");state==="playing"&&score===0&&down===0&&level===0&&gates.every(g=>g.visible)&&best>0',
  "replay",
);

check("P.hp=38;P.pos.set(-12,0,9);step(1);P.hp===78&&!medkits[0].visible", "pickup restores armor once");
check(
  "startRound(); _held.clear();locked=true;emit('mousemove',{movementX:80,movementY:22});P.yaw<0&&P.pitch<-.039",
  "mouse movement",
);
check("emit('blur',{});state==='paused'&&!trigger&&!scope", "focus loss pauses and clears input");
check("tap('KeyP');P.pos.z===12&&state==='playing'", "resume from focus loss");
check(
  "quality='Fast';resized();draw(.016);renderGame();deck.material.uniforms.simple.value",
  "fast rendering path",
);
check(
  "quality='Ultra';resized();draw(.016);renderGame();!deck.material.uniforms.simple.value",
  "ultra rendering path",
);

// Browser mouse chords generate mousedown for each press and pointerdown only for the first.
run(`
  function pressMouse(button,buttons){
    renderer.domElement.dispatchEvent({type:'mousedown',button,buttons});
  }
  const releaseMouse=(button,buttons)=>emit('mouseup',{button,buttons});
  _held.clear();startRound();locked=true;
  pressMouse(2,2);step(42);
`);
check("scope && P.ads>.99 && shots===0", "hold secondary to aim");
check(
  "pressMouse(0,3);step(28);shots===3 && scope && trigger && P.ads>.99",
  "sustained fire while scoped",
);
check(
  "releaseMouse(0,2);step(28);shots===3 && scope && !trigger && P.ads>.99",
  "stop firing without leaving scope",
);
check(
  "pressMouse(0,3);releaseMouse(0,2);step(2);shots===4 && scope && !trigger",
  "short click between updates registers once",
);
check("releaseMouse(2,0);step(40);!scope && !trigger && P.ads<.01", "both buttons released");
check(
  "pressMouse(0,1);step(2);pressMouse(2,3);step(42);shots>6 && P.ads>.99",
  "aim during continuous fire",
);
check(
  "releaseMouse(2,1);step(35);shots>8 && trigger && !scope",
  "leave scope without interrupting fire",
);
check('emit("blur",{});!scope&&!trigger&&state==="paused"', "focus loss ends mouse chord");
check(
  `
  startRound(); locked=true;pressMouse(2,2);step(48);
  const aimPoint=agents[0].p.clone().add(V(0,1.35,0)).sub(eyes()).normalize();
  P.yaw=Math.atan2(-aimPoint.x,-aimPoint.z);P.pitch=Math.asin(aimPoint.y);
  pressMouse(0,3);step(1);
  P.ads>.99 && hits===1 && agents[0].hp<agents[0].max && P.ammo===23
`,
  "scoped shot registers damage at the reticle",
);
check(
  `
  releaseMouse(0,2);releaseMouse(2,0);
  enter(1);
  const corner=V(-2.8,0,-40.48);
  move(corner,.02,.01,.48,true);
  Math.abs(corner.x+2.78)<1e-6&&corner.z===-40.48
`,
  "glancing contact does not teleport an agent across a crate",
);

for (let d = 0; d < 4; d++) {
  for (let i = 0; i < 8; i++) {
    check(
      `returnToMenu();$("openMaps").click();mapButtons[${i + 1}].click();$("mapSettings").click();
       difficultyButtons[${d}].click();$("done").click();tap("Enter");play();
       state==="won"&&level===${i}&&down===spawns[level].length&&best===score`,
      "route and extraction on roof " + (i + 1) + " / " + run(`difficulties[${d}].name`),
    );
  }
}

check(
  `document.querySelectorAll("[data-home]")[1].click();$("deploy").click();
   state==="playing"&&level===0&&!singleRoof()&&targetCount()===56&&difficultyIndex===3&&down===0&&score===0`,
  "Play campaign after finishing Kernel Spire alone starts a fresh run at Relay Nine",
);
check(
  'play();state==="won"&&level===lastRoof&&down===56&&saved.get("best:-1:3",null)===score',
  "full campaign progresses across all eight rooftops after single-map play",
);
