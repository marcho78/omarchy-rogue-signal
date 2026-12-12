const assert = require("node:assert/strict");
const key = (name) => "omarchy-game:omarchy-rogue:" + name;
global.gameStorage = { [key("best")]: "9750" };
function loadGame() {
  delete require.cache[require.resolve("./runtime.cjs")];
  return require("./runtime.cjs");
}
let run = loadGame();
function check(code, label) {
  assert.ok(run(code), label);
  console.log("PASS", label);
}
run(`
  function tap(code,target){
    emit("keydown",{code,target});emit("keyup",{code,target});frame()
  }
  const selected = (buttons)=> buttons.findIndex(b=>b.getAttribute("aria-pressed")==="true");
  function defeat(){
    score=450;P.hp=0;update(STEP);draw(.016)
  }
`);
check(
  '!singleRoof()&&difficulty().name==="Normal"&&best===9750&&mapButtons.length===9&&difficultyButtons.length===4',
  "existing best belongs to Normal campaign",
);
check(
  'tap("KeyL");panel==="maps"&&$("maps").classList.contains("show")&&!$("title").classList.contains("show")&&Object.keys(thumbnails).length===zones.length',
  "Maps replaces the home menu with embedded screenshots for every map",
);
check(
  'tap("ArrowUp");selectedMap===7&&level===7&&hero.visible===false&&world.visible&&!rig.visible&&best===null&&selected(mapButtons)===8',
  "previous map wraps to a live preview of Kernel Spire",
);
check(
  'tap("ArrowDown");selectedMap===CAMPAIGN&&hero.visible&&best===9750',
  "next map wraps back to campaign",
);
check(
  'tap("Enter",mapButtons[5]);state==="title"&&panel==="maps"&&selectedMap===4&&level===4',
  "keyboard activation of focused map does not deploy",
);
check(
  'tap("KeyO");panel==="settings"&&!$("maps").classList.contains("show")&&!$("gameplayOptions").hidden&&$("displayOptions").hidden',
  "settings from Maps opens Gameplay",
);
check(
  "difficultyButtons[0].click();difficultyIndex===0&&best===null&&selected(difficultyButtons)===0",
  "Easy selects its own record",
);
check("difficultyButtons[3].click();difficultyIndex===3", "Nightmare is available");
check(
  'difficultyButtons[2].click();tap("Escape");panel==="maps"&&state==="title"&&$("mapDifficulty").textContent==="Hard"',
  "Escape returns to Maps and keeps difficulty",
);
check(
  'mapButtons[3].click();draw(.016);selectedMap===2&&level===2&&difficulty().name==="Hard"&&$("mapName").textContent==="Lantern Market"&&$("mapInfo").textContent.includes("Paper Suns")',
  "button selections update the map and track labels",
);
check(
  '$("mapsBack").click();draw(.016);!panel&&$("title").classList.contains("show")&&hero.visible&&$("runSummary").textContent==="CAMPAIGN  /  HARD"&&saved.get("map",null)===2',
  "back from Maps restores campaign on the title and remembers the map in the browser",
);
check(
  '$("deploy").click();frame();state==="playing"&&level===0&&!singleRoof()&&!extractionRoof()&&P.pos.z===12&&$("count").textContent==="0 / 56 DOWN"&&$("trackName").textContent.includes("Night Shift")',
  "Play campaign starts on Relay Nine after browsing Lantern Market",
);
check(
  'tap("KeyP");document.querySelectorAll("[data-home]")[0].click();$("openMaps").click();level===2&&selected(mapButtons)===3&&difficultyIndex===2',
  "Maps remembers the previous rooftop after playing campaign",
);
check(
  '$("mapDeploy").click();frame();!panel&&state==="playing"&&level===2&&medkits.filter(m=>m.visible).length===2&&agents.length===6&&$("count").textContent==="0 / 6 DOWN"&&$("trackName").textContent.includes("Paper Suns")',
  "Maps Deploy still launches the selected rooftop with its own HUD, song and supplies",
);
check(
  "const backTest=P.pos.clone();move(backTest,0,100,.35);backTest.z<roofZ(2)+halfDepth&&gates[1].visible",
  "cannot walk back into another map",
);
check(
  'tap("KeyP");tap("ArrowLeft");tap("ArrowDown");state==="paused"&&selectedMap===2&&difficultyIndex===2&&$("pauseSetup").textContent.includes("HARD")',
  "pause preserves selections",
);
check(
  'const pausedAt=elapsed;$("pauseSettings").click();difficultyButtons[0].click();frame();difficultyIndex===2&&elapsed===pausedAt&&difficultyButtons.every(b=>b.disabled)',
  "settings freeze the mission and lock its difficulty",
);
check(
  'tap("ArrowRight");settingsTab==="display"&&$("gameplayOptions").hidden&&!$("displayOptions").hidden',
  "keyboard changes the settings category",
);
check(
  'presetButtons[0].click();$("fov").value="81";$("fov").oninput();$("cameraShake").click();frame();quality==="Fast"&&camera.fov===81&&!cameraShake',
  "display settings apply to the current view",
);
check(
  '$("done").click();!panel&&state==="paused"&&$("paused").classList.contains("show")&&elapsed===pausedAt',
  "Done returns to the paused game",
);
check(
  'tap("KeyP");defeat();tap("KeyT");state==="over"&&$("retry").hidden&&best===450&&$("over-detail").textContent.includes("0 / 6")',
  "standalone defeat and score use only the selected map",
);
check(
  'tap("Enter");level===2&&state==="playing"&&P.hp===100&&score===0&&difficultyIndex===2&&best===450',
  "restart resets the same mission",
);
check(
  'defeat();$("reportMaps").click();panel==="maps"&&state==="title"&&$("mapBest").textContent==="450"&&!$("over").classList.contains("show")',
  "mission report opens Maps with the latest record",
);
check(
  'tap("Escape");$("menuBest").textContent==="—"&&scoreKey()==="best:-1:2"&&level===0',
  "return to main menu shows the campaign record for the chosen difficulty",
);
check(
  'tap("Enter");state==="playing"&&!singleRoof()&&level===0&&targetCount()===56&&difficultyIndex===2',
  "keyboard Play campaign after a single-map report starts the full run",
);
check(
  'returnToMenu();$("openMaps").click();$("mapBest").textContent==="450"&&selected(mapButtons)===3&&selected(difficultyButtons)===2',
  "return to Maps shows the latest rooftop record",
);
check('mapButtons[2].click();best===null&&scoreKey()!=="best"', "other map has a separate record");
check(
  'mapButtons[3].click();$("mapSettings").click();difficultyButtons[1].click();$("done").click();best===null',
  "other difficulty has a separate record",
);
check(
  'mapButtons[0].click();best===9750&&targetCount()===56&&$("mapName").textContent==="Full campaign"',
  "campaign retains the original personal best",
);
check(
  'mapButtons[3].click();tap("Escape");$("openSettings").click();difficultyButtons[2].click();$("sensitivity").value="1.35";$("sensitivity").oninput();$("invert").click();sensitivity===1.35&&invertLook',
  "main menu settings and mouse preferences",
);
check(
  '$("audioTab").click();$("effects").value="43";$("effects").oninput();$("musicVolume").value="56";$("musicVolume").oninput();$("music").click();!musicEnabled&&$("listen").disabled&&effectsVolume===43&&musicVolume===56',
  "separate sound and music controls",
);
run = loadGame();
check(
  '!singleRoof()&&difficultyIndex===2&&level===0&&best===null&&state==="title"&&saved.get("map",null)===2',
  "a saved single map never becomes the default campaign after reloading",
);
check(
  '$("openMaps").click();selectedMap===2&&level===2&&best===450&&mapButtons[3].getAttribute("aria-pressed")==="true"',
  "reopening Maps after reload restores the saved selection and personal best",
);
check(
  `
if(sensitivity!==1.35||!invertLook||quality!=="Fast"||fieldOfView!==81||cameraShake||effectsVolume!==43||musicVolume!==56||musicEnabled)throw Error("missing preferences");
$("mapSettings").click();$("displayTab").click();$("restore").click();
quality==="High"&&cameraShake&&fieldOfView===68&&sensitivity===1.35&&musicVolume===56&&best===450
`,
  "preferences survive reload and reset only affects the visible tab",
);
check(
  `
const results=difficulties.map((d,i)=>{
  returnToMenu();$("openMaps").click();selectDifficulty(i);$("mapDeploy").click();
  const light=agents.find(a=>!a.heavy), heavy=agents.find(a=>a.heavy);
  incoming(light);incoming(heavy);
  return [rounds[0].hp,rounds[1].hp,rounds[0].speed,light.cool];
});
results.every(([light,heavy,speed,delay],i)=>
  i===0||(light>results[i-1][0]&&heavy>results[i-1][1]&&speed>results[i-1][2]&&delay<results[i-1][3]))&&
  results[1][0]===11&&results[1][1]===18&&results[1][2]===13
`,
  "difficulty changes damage, projectile speed and attack timing while preserving Normal",
);
check(
  `returnToMenu();$("openMaps").click();$("campaign").click();$("mapDeploy").click();enter(1);finish(false);retryRoof();
  level===1&&state==="playing"&&difficultyIndex===3&&targetCount()===56&&gates[0].visible===false`,
  "campaign retries retain difficulty and progress",
);
global.gameStorage[key("map")] = String(run("zones.length"));
global.gameStorage[key("difficulty")] = "1.5";
run = loadGame();
check(
  '$("openMaps").click();!singleRoof()&&difficultyIndex===1&&level===0&&best===9750',
  "invalid settings recover to Normal campaign",
);
check(
  `mapButtons[6].click();$("mapDeploy").click();pauseGame();document.querySelectorAll("[data-home]")[0].click();
   $("deploy").click();state==="playing"&&!singleRoof()&&level===0&&best===9750&&targetCount()===56`,
  "Play campaign after abandoning Pulse Garden restores the original campaign score",
);
