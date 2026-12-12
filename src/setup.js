const CAMPAIGN = -1;
const difficulties = [
  { name: "Easy", damage: 7, wardenDamage: 11, delay: 1.35, speed: 0.8, hint: "Slower attacks" },
  { name: "Normal", damage: 11, wardenDamage: 18, delay: 1, speed: 1, hint: "Original pace" },
  { name: "Hard", damage: 14, wardenDamage: 23, delay: 0.8, speed: 1.13, hint: "Faster attacks" },
  {
    name: "Nightmare",
    damage: 18,
    wardenDamage: 30,
    delay: 0.67,
    speed: 1.3,
    hint: "Relentless attacks",
  },
];
function savedChoice(key, min, max, fallback) {
  const n = saved.get(key, fallback);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}
// Remember the Maps cursor separately from the mission that Play or Restart will launch.
let lastMap = savedChoice("map", CAMPAIGN, lastRoof, CAMPAIGN);
let selectedMap = CAMPAIGN;
let difficultyIndex = savedChoice("difficulty", 0, difficulties.length - 1, 1);
const difficulty = () => difficulties[difficultyIndex];
const singleRoof = () => selectedMap !== CAMPAIGN;
const extractionRoof = () => singleRoof() || level === lastRoof;
const targetCount = () => (singleRoof() ? spawns[selectedMap].length : total);
const mapNumber = (i) => String(i + 1).padStart(2, "0");
const runName = () => (singleRoof() ? sectors[selectedMap] : "Campaign") + "  /  " + difficulty().name;

// Normal campaign retains the original record. Keep session records even if storage is blocked.
const records = new Map();
function scoreKey() {
  return !singleRoof() && difficultyIndex === 1 ? "best" : "best:" + selectedMap + ":" + difficultyIndex;
}
function saveBest(points) {
  records.set(scoreKey(), points);
  saved.set(scoreKey(), points);
}

const thumbnails = /* @thumbnails */ {};
const mapButtons = [],
  difficultyButtons = [];
let panel = "",
  settingsParent = "";
const browsingMaps = () => panel === "maps" || (panel === "settings" && settingsParent === "maps");

function refreshSetup() {
  const value = records.get(scoreKey()) ?? saved.get(scoreKey(), null);
  best = Number.isFinite(value) && value > 0 ? value : null;
  $("best").textContent =
    $("menuBest").textContent =
    $("mapBest").textContent =
      best === null ? "—" : formatScore(best);
  $("runSummary").textContent =
    $("pauseSetup").textContent =
    $("reportSetup").textContent =
      runName().toUpperCase();
  $("objective").textContent = singleRoof()
    ? "Clear " + sectors[selectedMap] + " and step into the green exit."
    : "Clear each rooftop, pass through its gate and extract at Kernel Spire.";
  const d = districts[selectedMap];
  $("maps").style.setProperty("--signal", d?.color ?? lime);
  $("mapType").textContent = d
    ? "Rooftop  /  " + mapNumber(selectedMap)
    : "Route  /  " + districts.length + " rooftops";
  $("mapName").textContent = d?.name ?? "Full campaign";
  $("mapInfo").textContent = d
    ? "Clear the roof and extract   /   ♫ " + tracks[selectedMap].name
    : "Hunt the rogue agents from Relay Nine to Kernel Spire.";
  $("mapDifficulty").textContent = difficulty().name;
  $("agentCount").textContent = targetCount();
  $("wardenCount").textContent = (d?.patrol ?? spawns.flat()).filter((p) => p[2]).length;
  mapButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === selectedMap + 1)));
  refreshDifficulty();
}

function loadMission(index) {
  selectedMap = index;
  refreshSetup();
  reset();
  if (musicEnabled && !_muted && level !== playingTrack) prepareNextTrack(level);
}

function selectMap(index) {
  if (state !== "title" || panel !== "maps" || index === selectedMap) return;
  lastMap = index;
  saved.set("map", index);
  loadMission(index);
  menuLabels();
  sound(340, 0.09, "sine", 520);
}

function initSetup() {
  $("title").addEventListener("pointermove", (e) => {
    pointer.set((e.clientX * 2) / innerWidth - 1, 1 - (e.clientY * 2) / innerHeight);
  });
  const campaign = $("campaign");
  campaign.onclick = () => selectMap(CAMPAIGN);
  $("campaignInfo").textContent = districts.length + " maps / " + total + " agents";
  mapButtons.push(campaign);
  districts.forEach(({ name, color }, i) => {
    const button = document.createElement("button");
    const number = document.createElement("span");
    const img = document.createElement("img");
    img.alt = "";
    img.src = thumbnails[i];
    number.textContent = mapNumber(i);
    button.style.setProperty("--district", color);
    button.append(img, number, name);
    button.onclick = () => selectMap(i);
    mapButtons.push(button);
    $("mapList").append(button);
  });
  $("openMaps").onclick = () => setPanel("maps");
  $("reportMaps").onclick = () => returnToMenu("maps");
  $("mapsBack").onclick = () => setPanel("");
  $("openSettings").onclick =
    $("pauseSettings").onclick =
    $("mapSettings").onclick =
      () => setPanel("settings");
  $("settingsBack").onclick = $("done").onclick = () => setPanel(settingsParent);
  initSettings();
  refreshSetup();
}

// Panels sit above the title or pause screen. Opening one never advances the simulation.
function setPanel(next, freshRun = false) {
  if (next === "maps" && state !== "title") return;
  if (next === "settings" && panel !== "settings") {
    settingsParent = panel;
    showSettingsTab("gameplay");
    refreshDifficulty();
  }
  panel = next;
  if (panel !== "settings") previewMusic = false;
  if (state === "title") {
    const mission = browsingMaps() ? lastMap : CAMPAIGN;
    if (freshRun || mission !== selectedMap) loadMission(mission);
  }
  for (const name of ["title", "paused", "maps", "settings"]) {
    $(name).classList.toggle("show", name === (panel || state));
  }
  if (panel) $(panel).scrollTop = 0;
  document.activeElement?.blur();
  menuLabels();
  updateMusic();
}
function returnToMenu(destination = "") {
  show("title");
  setPanel(destination, true);
}

function menuKey(e) {
  const code = e.code;
  if (state !== "title" && state !== "paused") return false;
  const activate = code === "Space" || code === "Enter";
  if (activate && e.target?.tagName === "BUTTON") return false;
  if (panel && (code === "Escape" || code === "KeyP")) {
    setPanel(panel === "settings" ? settingsParent : "");
  } else if (code === "KeyO" && panel !== "settings") {
    setPanel("settings");
  } else if (code === "KeyL" && state === "title" && !panel) {
    setPanel("maps");
  } else if (panel === "maps") {
    if (activate) $("mapDeploy").click();
    else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(code)) {
      const delta = code === "ArrowLeft" || code === "ArrowUp" ? -1 : 1;
      const n = mapButtons.length;
      selectMap(((selectedMap + 1 + delta + n) % n) - 1);
      document.activeElement?.blur();
      mapButtons[selectedMap + 1].scrollIntoView?.({ block: "nearest" });
    } else return code === "Slash";
  } else if (panel === "settings") {
    if (code === "ArrowLeft" || code === "ArrowRight") {
      const direction = code === "ArrowRight" ? 1 : -1;
      if (e.target?.tagName === "INPUT") return false;
      showSettingsTab(
        settingsTabs[
          (settingsTabs.indexOf(settingsTab) + direction + settingsTabs.length) % settingsTabs.length
        ],
      );
      document.activeElement?.blur();
    } else if (activate && e.target?.tagName !== "INPUT") setPanel(settingsParent);
    else return code === "Slash" || activate;
  } else if (state === "title" && (code === "ArrowDown" || code === "ArrowUp")) {
    const buttons = ["deploy", "openMaps", "openSettings", "openControls"].map($);
    const current = Math.max(0, buttons.indexOf(e.target));
    buttons[(current + (code === "ArrowDown" ? 1 : buttons.length - 1)) % buttons.length].focus();
  } else return false;
  return true;
}
